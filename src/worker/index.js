/**
 * FulfillAudit — Stateless Cloudflare Worker Entry Point (`src/worker/index.js`)
 * Includes all P0/P1 fixes:
 * - Full-array PII scan
 * - Fee-credit subtraction before SKU COGS allocation
 * - Whop v1 Checkout Configurations + Standard Webhooks HMAC verification
 */

import { FORBIDDEN_PII_KEYS, PRICING_TIERS, SHIPBOB_SLA_CLOCKS, COMMERCIAL_GUARDRAILS } from "../shared/constants-2026.js";
import { evaluateAuditVector, allocateSkuCogs } from "./audit-engine.js";
import { compileQboJournalCsv, compileXeroManualJournalCsv, compileClause57NoticeMarkdown } from "./compilers.js";
import { verifyWhopWebhook, issueUnlockToken, verifyUnlockToken } from "./crypto-webhooks.js";

const BASE_CORS_HEADERS = {
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization"
};

const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Strict-Transport-Security": "max-age=63072000; includeSubDomains; preload",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(self)",
  "X-Permitted-Cross-Domain-Policies": "none",
  "Content-Security-Policy": "default-src 'self'; frame-ancestors 'none'"
};

const MAX_JSON_BYTES = 2_000_000;
const RATE_LIMIT_MAP = new Map();
const SEEN_WEBHOOK_IDS = new Map();
const SINGLE_RECEIPT_BINDINGS = new Map();

function markWebhookIdSeen(provider, webhookId) {
  if (!webhookId) return false;
  const now = Date.now();
  if (SEEN_WEBHOOK_IDS.size > 2000) {
    for (const [k, exp] of SEEN_WEBHOOK_IDS.entries()) {
      if (now >= exp) SEEN_WEBHOOK_IDS.delete(k);
    }
  }
  const key = `${provider}::${webhookId}`;
  const exp = SEEN_WEBHOOK_IDS.get(key);
  if (exp && now < exp) return true;
  SEEN_WEBHOOK_IDS.set(key, now + 300_000);
  return false;
}

function buildCorsHeaders(request, env) {
  const origin = (request.headers.get("Origin") || "").trim();
  if (!origin) {
    return { allowed: true, headers: { ...BASE_CORS_HEADERS } };
  }
  const reqOrigin = new URL(request.url).origin;
  const publicBase = (env && env.PUBLIC_BASE_URL ? String(env.PUBLIC_BASE_URL) : "https://fulfillaudit.com").replace(/\/+$/, "");
  const isLocalhost = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
  const isAllowed = origin === reqOrigin || origin === publicBase || isLocalhost;
  if (!isAllowed) {
    return { allowed: false, headers: { "Vary": "Origin", ...BASE_CORS_HEADERS } };
  }
  return {
    allowed: true,
    headers: {
      "Access-Control-Allow-Origin": origin,
      "Vary": "Origin",
      ...BASE_CORS_HEADERS
    }
  };
}

function checkEdgeRateLimit(request, bucketKey, maxReq = 60, windowMs = 60_000) {
  const clientIp = (request.headers.get("CF-Connecting-IP") || "").trim();
  if (!clientIp) return { limited: false };

  const now = Date.now();
  if (RATE_LIMIT_MAP.size > 2000) {
    for (const [k, entry] of RATE_LIMIT_MAP.entries()) {
      if (now >= entry.resetAt) RATE_LIMIT_MAP.delete(k);
    }
  }

  const key = `${bucketKey}::${clientIp}`;
  let entry = RATE_LIMIT_MAP.get(key);
  if (!entry || now >= entry.resetAt) {
    entry = { count: 0, resetAt: now + windowMs };
    RATE_LIMIT_MAP.set(key, entry);
  }
  entry.count += 1;
  if (entry.count > maxReq) {
    const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
    return { limited: true, retryAfterSec };
  }
  return { limited: false };
}

function getValidatedHmacSecret(env) {
  const s = env && env.TOKEN_HMAC_SECRET;
  if (typeof s === "string" && s.length >= 16) return s;
  return null;
}

function sanitizeVecHash(v) {
  if (typeof v === "string" && v.length <= 80 && /^vf_\d+_-?\d+_[\w-]+$/.test(v)) {
    return v;
  }
  return "";
}

async function readBoundedJson(request) {
  const raw = await request.text();
  if (raw.length > MAX_JSON_BYTES) {
    return { ok: false, status: 413, code: "ERR_PAYLOAD_TOO_LARGE", error: "JSON payload exceeds 2MB safety cap." };
  }
  try {
    return { ok: true, body: JSON.parse(raw) };
  } catch {
    return { ok: false, status: 400, code: "ERR_BAD_JSON", error: "Invalid JSON body." };
  }
}

function jsonResponse(body, status = 200, corsHeaders = BASE_CORS_HEADERS, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...SECURITY_HEADERS,
      ...corsHeaders,
      ...extraHeaders
    }
  });
}

export function computeVectorFingerprint(vector = {}) {
  const txs = Array.isArray(vector.transactions) ? vector.transactions : [];
  const totalCents = txs.reduce((acc, t) => acc + Math.round(Number(t.amount_cents) || 0), 0);
  const firstDate = (txs[0] && (txs[0].invoice_date || txs[0].charge_date)) || "none";
  return `vf_${txs.length}_${totalCents}_${firstDate}`;
}

export function scanPayloadForForbiddenPii(node, depth = 0) {
  if (depth > 32) return "JSON nesting depth exceeds security limit (max 32).";
  if (node === null || node === undefined) return null;
  if (Array.isArray(node)) {
    for (let i = 0; i < node.length; i++) {
      const hit = scanPayloadForForbiddenPii(node[i], depth + 1);
      if (hit) return hit;
    }
    return null;
  }
  if (typeof node === "object") {
    for (const [k, v] of Object.entries(node)) {
      const normKey = k.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
      if (FORBIDDEN_PII_KEYS.includes(normKey)) {
        return `Forbidden PII field "${k}" detected in payload.`;
      }
      if (typeof v === "string") {
        if (v.includes("@") && /[^\s@]{1,64}@[^\s@]{1,253}\.[^\s@]{2,63}/.test(v)) {
          return `Email pattern detected in field "${k}". Strip customer PII in browser RAM first.`;
        }
        if (/\+\d{1,3}[\s-]?\d{2,4}[\s-]?\d{3,4}[\s-]?\d{3,4}/.test(v) || /\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/.test(v)) {
          return `Phone or Tax ID PII pattern detected in field "${k}". Strip customer PII in browser RAM first.`;
        }
      }
      const nested = scanPayloadForForbiddenPii(v, depth + 1);
      if (nested) return nested;
    }
  }
  return null;
}

export default {
  async fetch(request, env) {
    const cors = buildCorsHeaders(request, env);
    const reply = (body, status = 200, extraHeaders = {}) => jsonResponse(body, status, cors.headers, extraHeaders);

    if (request.method === "OPTIONS") {
      if (!cors.allowed) {
        return new Response(null, { status: 403, headers: cors.headers });
      }
      return new Response(null, { status: 204, headers: cors.headers });
    }

    const url = new URL(request.url);
    const path = url.pathname;

    if (url.hostname === "www.fulfillaudit.com") {
      return Response.redirect(`https://fulfillaudit.com${url.pathname}${url.search}`, 301);
    }

    if (!cors.allowed && path.startsWith("/api/") && !path.startsWith("/api/webhooks/")) {
      return reply({ ok: false, code: "ERR_CORS_FORBIDDEN", error: "Origin not permitted." }, 403);
    }

    if (path === "/favicon.ico" && request.method === "GET") {
      return new Response(null, {
        status: 302,
        headers: {
          Location: `${url.origin}/favicon.svg`,
          "Cache-Control": "public, max-age=86400",
          ...SECURITY_HEADERS
        }
      });
    }

    const isGetOrHead = request.method === "GET" || request.method === "HEAD";
    const TRAILING_SLASH_ROUTES = new Set([
      "/privacy",
      "/terms",
      "/audit3pl-implentio-alternative",
      "/shipbob-wro-uro-receiving-fees",
      "/shipbob-15-oz-residential-surcharge-cliff",
      "/shipbob-dim-weight-calculator",
      "/shipbob-clause-5-7-dispute",
      "/3pl-landed-cogs-quickbooks-xero"
    ]);
    if (TRAILING_SLASH_ROUTES.has(path) && isGetOrHead) {
      return Response.redirect(`${url.origin}${path}/`, 301);
    }

    const TOOL_ROUTES = new Set([
      "/tools/2026-peak-surcharge-calculator",
      "/tools/shipbob-storage-honeycombing-calculator",
      "/tools/3pl-dispute-letter-generator"
    ]);
    if (TOOL_ROUTES.has(path) && isGetOrHead) {
      if (env && env.ASSETS && typeof env.ASSETS.fetch === "function") {
        return env.ASSETS.fetch(new Request(new URL(`${path}/`, url.origin), request));
      }
    }
    if (path.endsWith("/") && TOOL_ROUTES.has(path.slice(0, -1)) && isGetOrHead) {
      return Response.redirect(`${url.origin}${path.slice(0, -1)}`, 301);
    }

    if (path === "/api/health" && request.method === "GET") {
      return reply({
        ok: true,
        service: "fulfillaudit-edge-gate",
        zero_pii_enforced: true,
        sandbox_unlock_enabled: Boolean(env && env.ALLOW_SANDBOX_UNLOCK === "true"),
        payment_rails: ["whop_native_usd"]
      });
    }

    // 1. Free Split-Plane Preview Endpoint (returns ONLY top 2 proof row_idx!)
    if (path === "/api/preview-score" && request.method === "POST") {
      const rl = checkEdgeRateLimit(request, "preview", 60, 60_000);
      if (rl.limited) {
        return reply(
          { ok: false, code: "ERR_RATE_LIMITED", error: "Too many preview requests. Retry shortly." },
          429,
          { "Retry-After": String(rl.retryAfterSec || 60) }
        );
      }

      const parsed = await readBoundedJson(request);
      if (!parsed.ok) {
        return reply({ ok: false, code: parsed.code, error: parsed.error }, parsed.status);
      }
      const body = parsed.body;

      const piiViolation = scanPayloadForForbiddenPii(body);
      if (piiViolation) {
        return reply({ ok: false, code: "ERR_PII_DETECTED", error: piiViolation }, 400);
      }

      const audit = evaluateAuditVector(body.vector || {}, body.config || {});
      const cogs = allocateSkuCogs(
        (body.vector && body.vector.sku_items) || [],
        {
          ...(body.vector && body.vector.cost_pools ? body.vector.cost_pools : {}),
          disputedClaimsReceivableCents: audit.summary.fee_credit_recoverable_cents
        },
        (body.config && body.config.cogsBasis) || "WEIGHT"
      );

      const proofFindings = audit.findings.slice(0, SHIPBOB_SLA_CLOCKS.maxFreeProofRows);
      const lockedCount = Math.max(0, audit.findings.length - proofFindings.length);
      const lockedRecoverableCents = audit.findings
        .slice(SHIPBOB_SLA_CLOCKS.maxFreeProofRows)
        .reduce((s, f) => s + f.recoverable_cents, 0);

      return reply({
        ok: true,
        locked: true,
        summary: audit.summary,
        proof_findings: proofFindings,
        locked_findings_count: lockedCount,
        locked_recoverable_cents: lockedRecoverableCents,
        cogs_preview: {
          basis: cogs.basis,
          total_units: cogs.total_units,
          total_net_3pl_cents: cogs.total_net_3pl_cents,
          disputed_claims_receivable_cents: cogs.disputed_claims_receivable_cents,
          gross_ap_clearing_cents: cogs.gross_ap_clearing_cents,
          preview_allocations: cogs.allocations.slice(0, SHIPBOB_SLA_CLOCKS.maxFreeSkuPreviewRows),
          locked_sku_count: Math.max(0, cogs.allocations.length - SHIPBOB_SLA_CLOCKS.maxFreeSkuPreviewRows)
        }
      });
    }

    // 2. Paid / Receipt-Gated Full Pack Compiler
    if (path === "/api/compile-pack" && request.method === "POST") {
      const secret = getValidatedHmacSecret(env);
      if (!secret) {
        return reply({ ok: false, error: "Server HMAC secret not configured." }, 500);
      }

      const authHeader = request.headers.get("Authorization") || "";
      const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";

      const tokenCheck = await verifyUnlockToken(token, secret);
      if (!tokenCheck.valid) {
        return reply(
          {
            ok: false,
            code: "ERR_PAYMENT_REQUIRED",
            reason: tokenCheck.reason,
            error: "Valid payment receipt token required to unlock full row indices and ERP journals."
          },
          402
        );
      }

      const parsed = await readBoundedJson(request);
      if (!parsed.ok) {
        return reply({ ok: false, code: parsed.code, error: parsed.error }, parsed.status);
      }
      const body = parsed.body;

      const piiViolation = scanPayloadForForbiddenPii(body);
      if (piiViolation) {
        return reply({ ok: false, code: "ERR_PII_DETECTED", error: piiViolation }, 400);
      }
      const activeTier = (tokenCheck.claims && tokenCheck.claims.tier) || "single_29";
      const maxSlots = COMMERCIAL_GUARDRAILS.maxBrandsPerTier[activeTier] || 1;
      if (Number(body.brand_slot_index) > maxSlots) {
        return reply(
          {
            ok: false,
            code: "ERR_BRAND_SLOT_LIMIT_EXCEEDED",
            error: `Tier ${activeTier} supports up to ${maxSlots} active client brand slot(s). Upgrade to the 10-Brand Pass ($199/mo) for multi-client rosters.`
          },
          403
        );
      }
      const currentVecHash = computeVectorFingerprint(body.vector || {});
      if (
        tokenCheck.claims &&
        tokenCheck.claims.tier === "single_29" &&
        tokenCheck.claims.vec_hash &&
        tokenCheck.claims.vec_hash !== currentVecHash
      ) {
        return reply(
          {
            ok: false,
            code: "ERR_SINGLE_INVOICE_TOKEN_BOUND",
            error: "This $29 Single-Invoice token is bound to a different invoice. Upgrade to Brand Watchdog ($99/mo) for unlimited invoices."
          },
          403
        );
      }

      const audit = evaluateAuditVector(body.vector || {}, body.config || {});
      const cogs = allocateSkuCogs(
        (body.vector && body.vector.sku_items) || [],
        {
          ...(body.vector && body.vector.cost_pools ? body.vector.cost_pools : {}),
          disputedClaimsReceivableCents: audit.summary.fee_credit_recoverable_cents
        },
        (body.config && body.config.cogsBasis) || "WEIGHT"
      );

      const qbo = compileQboJournalCsv(cogs, body.sku_slot_codes || {}, body.journal_opts || {});
      const xero = compileXeroManualJournalCsv(cogs, body.sku_slot_codes || {}, body.journal_opts || {});
      const noticeMd = compileClause57NoticeMarkdown(audit, body.notice_opts || {});

      return reply({
        ok: true,
        locked: false,
        receipt_claims: tokenCheck.claims,
        summary: audit.summary,
        findings: audit.findings,
        cogs_full: cogs,
        exports: {
          qbo_journal_csv: qbo.csv,
          qbo_balanced: qbo.isBalanced,
          xero_manual_journal_csv: xero.csv,
          xero_balanced: xero.isBalanced,
          clause57_notice_md: noticeMd
        }
      });
    }

    // 3. Whop Native USD Checkout Session Creator
    if (path === "/api/checkout/whop" && request.method === "POST") {
      const rl = checkEdgeRateLimit(request, "checkout_whop", 60, 60_000);
      if (rl.limited) {
        return reply(
          { ok: false, code: "ERR_RATE_LIMITED", error: "Too many checkout requests. Retry shortly." },
          429,
          { "Retry-After": String(rl.retryAfterSec || 60) }
        );
      }

      const parsedBody = await readBoundedJson(request);
      if (!parsedBody.ok) return reply({ ok: false, error: parsedBody.error }, parsedBody.status);
      const body = parsedBody.body;
      const tierKey = body.tier || "single_29";
      const tierObj = Object.values(PRICING_TIERS).find((t) => t.id === tierKey) || PRICING_TIERS.SINGLE_AUDIT;
      const whopBase = (env && env.WHOP_API_BASE) || "https://api.whop.com/api/v1";
      const publicBase = (env && env.PUBLIC_BASE_URL) || url.origin;
      const fetchFn = (env && typeof env.WHOP_FETCH === "function") ? env.WHOP_FETCH : fetch;
      let isWhopCreditUpgrade = false;
      const hmacSecret = getValidatedHmacSecret(env);
      if (tierObj.id === "brand_99" && body.upgradeToken && hmacSecret) {
        const upCheck = await verifyUnlockToken(String(body.upgradeToken), hmacSecret);
        const ageDays = upCheck.valid && upCheck.claims && upCheck.claims.iat ? (Math.floor(Date.now() / 1000) - Number(upCheck.claims.iat)) / 86400 : 999;
        if (upCheck.valid && upCheck.claims.tier === "single_29" && ageDays <= COMMERCIAL_GUARDRAILS.creditBridgeWindowDays) {
          isWhopCreditUpgrade = true;
        }
      }
      const planMap = {
        single_29: (env && env.WHOP_PLAN_SINGLE_29) || "plan_fulfillcheck_single_29",
        brand_99: isWhopCreditUpgrade
          ? ((env && env.WHOP_PLAN_BRAND_UPGRADE_70) || "plan_fulfillcheck_brand_upgrade_70")
          : ((env && (env.WHOP_PLAN_BRAND_99 || env.WHOP_PLAN_MONTHLY_99)) || "plan_fulfillcheck_brand_99"),
        agency_199: (env && (env.WHOP_PLAN_AGENCY_199 || env.WHOP_PLAN_BOOKKEEPER_199)) || "plan_fulfillcheck_agency_199"
      };
      const resolvedPlanId = planMap[tierObj.id] || planMap.single_29;

      if (
        (!env || typeof env.WHOP_FETCH !== "function") &&
        (!env || !env.WHOP_API_KEY || (env.APP_ENV === "production" && String(resolvedPlanId).startsWith("plan_fulfillcheck_")))
      ) {
        return reply({ ok: false, code: "ERR_GATEWAY_NOT_CONFIGURED", error: "Whop API key or live plan ID is not configured on this Worker." }, 503);
      }

      const vecHash = tierObj.id === "single_29" ? sanitizeVecHash(body.vec_hash) : "";
      const checkoutNonce = "cn_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 10);
      const whopAccountId = (env && env.WHOP_ACCOUNT_ID) || "biz_BHRbxa0MkhLlMA";
      try {
        const res = await fetchFn(`${whopBase}/checkout_configurations`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${(env && env.WHOP_API_KEY) || ""}`
          },
          body: JSON.stringify({
            account_id: whopAccountId,
            variant_id: resolvedPlanId,
            plan_id: resolvedPlanId,
            mode: "payment",
            redirect_url: `${publicBase}/?whop_status=success&tier=${encodeURIComponent(tierObj.id)}&nonce=${encodeURIComponent(checkoutNonce)}`,
            metadata: {
              tier: tierObj.id,
              brand: String(body.brandName || "Merchant").slice(0, 80),
              checkout_nonce: checkoutNonce,
              ...(vecHash ? { vec_hash: vecHash } : {})
            }
          })
        });
        const data = await res.json();
        let redirectUrl = data.purchase_url || data.redirectUrl;
        if (!res.ok || !redirectUrl) {
          return reply({ ok: false, error: (data.error && data.error.message) || data.message || "Whop checkout creation failed." }, 502);
        }
        if (isWhopCreditUpgrade) {
          const promoCode = (env && env.WHOP_UPGRADE_PROMO_CODE) || "AUDIT29CREDIT";
          redirectUrl += (String(redirectUrl).includes("?") ? "&" : "?") + "d=" + encodeURIComponent(promoCode);
        }
        return reply({ ok: true, provider: "whop", checkout_id: data.id, checkout_nonce: checkoutNonce, redirectUrl, upgraded_from_single_29: isWhopCreditUpgrade, effective_first_month_usd: isWhopCreditUpgrade ? 70 : tierObj.usdPrice });
      } catch {
        return reply({ ok: false, error: "Unable to reach Whop Checkout API." }, 502);
      }
    }

    // 5d. Whop Checkout Redirect Verification -> Exchanges verified paid pay_/mem_ receipt (or session-nonce ch_) for unlock_token
    if (path === "/api/checkout/whop/verify" && request.method === "GET") {
      const secret = getValidatedHmacSecret(env);
      if (!secret) {
        return reply({ ok: false, error: "Server HMAC secret not configured." }, 500);
      }
      const paymentId = (url.searchParams.get("id") || url.searchParams.get("receipt_id") || url.searchParams.get("checkout_id") || "").trim();
      const nonce = (url.searchParams.get("nonce") || "").trim();
      const reqVecHash = sanitizeVecHash(url.searchParams.get("vec_hash"));
      if (!paymentId) {
        return reply({ ok: false, code: "ERR_MISSING_RECEIPT_ID", error: "Missing Whop payment id. Contact support@fulfillaudit.com if payment completed." }, 400);
      }

      const whopBase = (env && env.WHOP_API_BASE) || "https://api.whop.com/api/v1";
      const whopAccountId = (env && env.WHOP_ACCOUNT_ID) || "biz_BHRbxa0MkhLlMA";
      const fetchFn = (env && typeof env.WHOP_FETCH === "function") ? env.WHOP_FETCH : fetch;
      const authHeaders = { Authorization: `Bearer ${(env && env.WHOP_API_KEY) || ""}` };
      const isPaidStatus = (s) => {
        const st = String(s || "").toLowerCase();
        return st === "paid" || st === "succeeded" || st === "completed" || st === "active" || st === "trialing";
      };
      const allowedPlanIds = new Set([
        (env && env.WHOP_PLAN_SINGLE_29) || "plan_fulfillcheck_single_29",
        (env && env.WHOP_PLAN_BRAND_99) || "plan_fulfillcheck_brand_99",
        (env && env.WHOP_PLAN_BRAND_UPGRADE_70) || "plan_fulfillcheck_brand_upgrade_70",
        (env && env.WHOP_PLAN_AGENCY_199) || "plan_fulfillcheck_agency_199",
        "plan_SpbR3biPH9wx8",
        "plan_Tuffmn7QiOxWX",
        "plan_Yx0gqcNzokTJm",
        "plan_8ob5OTlf3OqEh"
      ].filter(Boolean));
      const allowedProductIds = new Set([
        (env && env.WHOP_PRODUCT_ID) || "prod_czgmiVAwptxHy"
      ].filter(Boolean));
      const isWhopRecordForOurProduct = (obj) => {
        if (!obj || typeof obj !== "object") return false;
        const planId = (obj.plan && obj.plan.id) || obj.plan_id || "";
        const prodId = (obj.product && obj.product.id) || obj.product_id || "";
        if (planId && !allowedPlanIds.has(String(planId))) return false;
        if (prodId && !allowedProductIds.has(String(prodId))) return false;
        return true;
      };

      const bindAndMintToken = async (matchedObj, fallbackRef) => {
        const resolvedRef = String((matchedObj && matchedObj.id) || fallbackRef);
        const tier = (matchedObj && matchedObj.metadata && matchedObj.metadata.tier) || "single_29";
        const metaVecHash = sanitizeVecHash(matchedObj && matchedObj.metadata && matchedObj.metadata.vec_hash);
        if (tier === "single_29") {
          const now = Date.now();
          if (SINGLE_RECEIPT_BINDINGS.size > 5000) {
            for (const [k, rec] of SINGLE_RECEIPT_BINDINGS.entries()) {
              if (now - rec.windowStart > 3600_000) SINGLE_RECEIPT_BINDINGS.delete(k);
            }
          }
          const prev = SINGLE_RECEIPT_BINDINGS.get(resolvedRef);
          const boundVecHash = metaVecHash || (prev && prev.vecHash) || reqVecHash;
          if (prev) {
            if (prev.vecHash && reqVecHash && prev.vecHash !== reqVecHash) {
              return reply({
                ok: false,
                code: "ERR_SINGLE_RECEIPT_BOUND",
                error: "This $29 Single-Invoice receipt is already bound to another invoice. Upgrade to Brand Watchdog ($99/mo) for unlimited invoices."
              }, 403);
            }
            if (prev.count >= 5 && now - prev.windowStart < 3600_000) {
              return reply({
                ok: false,
                code: "ERR_RECEIPT_REPLAY_LIMIT",
                error: "Too many restore attempts for this $29 receipt. Retry in 1 hour or email support@fulfillaudit.com."
              }, 429);
            }
            prev.count += 1;
            if (!prev.vecHash && boundVecHash) prev.vecHash = boundVecHash;
          } else {
            SINGLE_RECEIPT_BINDINGS.set(resolvedRef, { vecHash: boundVecHash, count: 1, windowStart: now });
          }
          const unlockToken = await issueUnlockToken(
            { provider: "whop", tier, ref: resolvedRef, ...(boundVecHash ? { vec_hash: boundVecHash } : {}) },
            secret
          );
          return reply({ ok: true, provider: "whop", unlock_token: unlockToken });
        }
        const unlockToken = await issueUnlockToken(
          { provider: "whop", tier, ref: resolvedRef },
          secret
        );
        return reply({ ok: true, provider: "whop", unlock_token: unlockToken });
      };

      try {
        if (paymentId.startsWith("ch_")) {
          if (!/^cn_[A-Za-z0-9_-]{6,80}$/.test(nonce)) {
            return reply({
              ok: false,
              code: "ERR_PUBLIC_CHECKOUT_ID_REJECTED",
              error: "Public checkout IDs (ch_...) cannot unlock exports. Enter your paid Whop receipt ID (pay_... or mem_...) from your confirmation email."
            }, 403);
          }
          const listRes = await fetchFn(`${whopBase}/payments?account_id=${encodeURIComponent(whopAccountId)}`, { headers: authHeaders });
          const listJson = await listRes.json();
          const paymentsList = Array.isArray(listJson && listJson.data) ? listJson.data : [];
          const matched = paymentsList.find((p) => {
            if (!p || !isPaidStatus(p.status)) return false;
            return Boolean(p.metadata && p.metadata.checkout_nonce === nonce);
          });
          if (!matched) {
            return reply({ ok: false, error: "Whop payment is not yet settled. Refresh in a few seconds or enter your pay_... receipt ID." }, 402);
          }
          if (!isWhopRecordForOurProduct(matched)) {
            return reply({ ok: false, code: "ERR_WRONG_WHOP_PRODUCT", error: "Receipt does not belong to FulfillAudit." }, 403);
          }
          return await bindAndMintToken(matched, paymentId);
        }

        if (!/^(pay|mem)_[A-Za-z0-9_-]{4,80}$/.test(paymentId)) {
          return reply({
            ok: false,
            code: "ERR_INVALID_RECEIPT_FORMAT",
            error: "Invalid receipt format. Enter a paid Whop payment ID (pay_...) or membership ID (mem_...) from your receipt."
          }, 400);
        }

        const apiPath = paymentId.startsWith("mem_")
          ? `${whopBase}/memberships/${encodeURIComponent(paymentId)}`
          : `${whopBase}/payments/${encodeURIComponent(paymentId)}`;
        const res = await fetchFn(apiPath, { headers: authHeaders });
        const data = await res.json();
        if (!res.ok || !isPaidStatus(data.status)) {
          return reply({ ok: false, error: "Whop payment is not yet settled or receipt ID was not found. Email support@fulfillaudit.com if charged." }, 402);
        }
        if (!isWhopRecordForOurProduct(data)) {
          return reply({ ok: false, code: "ERR_WRONG_WHOP_PRODUCT", error: "Receipt belongs to a different Whop product or plan." }, 403);
        }
        return await bindAndMintToken(data, paymentId);
      } catch {
        return reply({ ok: false, error: "Unable to reach Whop verification endpoint. Please retry." }, 502);
      }
    }

    // 5c. Whop Standard Webhooks Receiver
    if (path === "/api/webhooks/whop" && request.method === "POST") {
      const secret = getValidatedHmacSecret(env);
      if (!secret) {
        return reply({ ok: false, error: "Server HMAC secret not configured." }, 500);
      }
      const rawBody = await request.text();
      if (rawBody.length > MAX_JSON_BYTES) return reply({ ok: false, error: "Webhook payload exceeds 2MB cap." }, 413);
      const verification = await verifyWhopWebhook(
        rawBody,
        request.headers,
        (env && env.WHOP_WEBHOOK_SECRET) || ""
      );
      if (!verification.valid) {
        return reply({ ok: false, reason: verification.reason }, 401);
      }
      let event;
      try {
        event = JSON.parse(rawBody || "{}");
      } catch {
        return reply({ ok: false, error: "Malformed webhook JSON." }, 400);
      }
      if (event.type !== "payment.succeeded" && event.type !== "membership.activated") {
        return reply({ ok: true, ignored: true, event_type: event.type || "unknown" });
      }
      if (markWebhookIdSeen("whop", verification.webhookId)) {
        return reply({ ok: true, provider: "whop", deduplicated: true });
      }
      const payload = event.data || event.payload || {};
      const tier = (payload.metadata && payload.metadata.tier) || "single_29";
      const vecHash = tier === "single_29" ? sanitizeVecHash(payload.metadata && payload.metadata.vec_hash) : "";
      const ref = payload.id || verification.webhookId;
      const unlockToken = await issueUnlockToken(
        { provider: "whop", tier, ref, ...(vecHash ? { vec_hash: vecHash } : {}) },
        secret
      );
      if (env && env.ANALYTICS && typeof env.ANALYTICS.writeDataPoint === "function") {
        try { env.ANALYTICS.writeDataPoint({ blobs: ["webhook_paid", tier, "whop"], doubles: [1], indexes: ["webhook_paid"] }); } catch (_e) {}
      }
      return reply({ ok: true, provider: "whop", unlock_token: unlockToken });
    }

    // 5e. Zero-PII Funnel Telemetry (Cloudflare Workers Analytics Engine)
    if (path === "/api/event" && request.method === "POST") {
      const parsed = await readBoundedJson(request, 8192);
      if (!parsed.ok) return reply({ ok: false, error: parsed.error }, parsed.status);
      const body = parsed.body || {};
      const ALLOWED_EVENTS = new Set(["tab_switch", "sample_loaded", "csv_uploaded", "paywall_opened", "export_downloaded", "calculator_used", "audit_run"]);
      const eventName = String(body.event || "").trim();
      if (!ALLOWED_EVENTS.has(eventName)) {
        return reply({ ok: false, error: "Invalid funnel event name." }, 400);
      }
      const piiKey = scanPayloadForForbiddenPii(body);
      if (piiKey) {
        return reply({ ok: false, error: "ERR_PII_DETECTED", detail: `Forbidden PII field '${piiKey}' rejected.` }, 400);
      }
      if (env && env.ANALYTICS && typeof env.ANALYTICS.writeDataPoint === "function") {
        try {
          env.ANALYTICS.writeDataPoint({
            blobs: [eventName, String(body.preset || "").slice(0, 32), String(body.tier || "").slice(0, 32), String(body.detail || "").slice(0, 64)],
            doubles: [Number(body.value) || 0, 1],
            indexes: [eventName]
          });
        } catch (_e) {}
      }
      return reply({ ok: true });
    }

    // 6. Dev-Only Sandbox Token Mint (Disabled in production when ALLOW_SANDBOX_UNLOCK !== "true")
    if (path === "/api/sandbox-mint-token" && request.method === "POST") {
      if (!env || env.ALLOW_SANDBOX_UNLOCK !== "true") {
        return reply({ ok: false, error: "Sandbox token minting is disabled in production." }, 403);
      }
      const secret = getValidatedHmacSecret(env);
      if (!secret) {
        return reply({ ok: false, error: "Server HMAC secret not configured." }, 500);
      }
      const parsed = await readBoundedJson(request);
      if (!parsed.ok) return reply({ ok: false, error: parsed.error }, parsed.status);
      const body = parsed.body || {};
      const tier = body.tier || "single_29";
      const vecHash = tier === "single_29" ? sanitizeVecHash(body.vec_hash) : "";
      const token = await issueUnlockToken(
        { provider: body.provider || "whop_dev", tier, ref: `dev_${Date.now()}`, ...(vecHash ? { vec_hash: vecHash } : {}) },
        secret
      );
      return reply({ ok: true, unlock_token: token });
    }

    if (env && env.ASSETS && typeof env.ASSETS.fetch === "function") {
      if (path === "/404.html" && isGetOrHead) {
        const direct404 = await env.ASSETS.fetch(new Request(new URL("/404", url.origin), request));
        if (direct404.ok) return direct404;
      }
      const assetRes = await env.ASSETS.fetch(request);
      if (assetRes.status === 404 && !path.startsWith("/api/") && isGetOrHead && path !== "/404.html") {
        let notFoundRes = await env.ASSETS.fetch(new Request(new URL("/404", url.origin), { method: request.method }));
        if (!notFoundRes.ok) {
          notFoundRes = await env.ASSETS.fetch(new Request(new URL("/404.html", url.origin), { method: request.method }));
        }
        if (notFoundRes.ok) {
          return new Response(request.method === "HEAD" ? null : await notFoundRes.arrayBuffer(), {
            status: 404,
            headers: {
              "Content-Type": "text/html; charset=utf-8",
              "Cache-Control": "no-store",
              ...SECURITY_HEADERS
            }
          });
        }
      }
      return assetRes;
    }

    return reply({ ok: false, error: "Route not found." }, 404);
  }
};
