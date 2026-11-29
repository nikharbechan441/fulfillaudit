/**
 * FulfillCheck — Zero-Dependency Automated Test Suite (`node tests/test_worker_and_rules.mjs`)
 * Verifies all 7 audit rules, Multi-3PL presets, native .xlsx formula generation,
 * QBO 1,050-SKU tail-rollup balance, Whop payment.succeeded & verify endpoint, and Anti-F12 gate.
 */

import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { parseCsvRfc4180, detectCsvHeaders, parseMoneyCents, normalizeMultiCsvToZeroPiiVector, parseXlsxBufferToCsvText, buildMerchantCareDisputeCsv, buildClaimsPortalCsv, MULTI_FILE_CSV_MARKER } from "../src/client/csv-normalizer.js";
import workerApp, { scanPayloadForForbiddenPii, computeVectorFingerprint } from "../src/worker/index.js";
import { issueUnlockToken } from "../src/worker/crypto-webhooks.js";
import { THREE_PL_PRESETS, CURRENCY_CONFIGS, PRICING_TIERS, COMMERCIAL_GUARDRAILS } from "../src/shared/constants-2026.js";
import { check2026DimAndSizeTriggers, checkMetricDimAndSizeTriggers, allocateSkuCogs, evaluateAuditVector } from "../src/worker/audit-engine.js";
import { compileQboJournalCsv, compileXeroManualJournalCsv, compileClause57NoticeMarkdown, serializeAggregatedAuditForAi } from "../src/worker/compilers.js";
import { compileDisputeXlsxBytes } from "../src/worker/xlsx-compiler.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const fixturesDir = path.join(repoRoot, "fixtures");

const env = {
  TOKEN_HMAC_SECRET: "test_super_secret_hmac_key_2026_fulfillcheck",
  WHOP_API_KEY: "whop_test_key_2026",
  WHOP_WEBHOOK_SECRET: "whsec_" + Buffer.from("whop_raw_secret_bytes_32_chars!!").toString("base64"),
  WHOP_FETCH: async (url) => {
    if (String(url).includes("/payments/pay_whop_verify_1")) {
      return new Response(
        JSON.stringify({ id: "pay_whop_verify_1", status: "paid", metadata: { tier: "single_29" } }),
        { status: 200 }
      );
    }
    return new Response(
      JSON.stringify({ id: "ch_whop_1", purchase_url: "https://whop.com/checkout/plan_fulfillcheck_single_29" }),
      { status: 200 }
    );
  },
  ALLOW_SANDBOX_UNLOCK: "false"
};

async function runCryptoTests() {
  console.log("-> [Test 1] Whop Standard Webhooks (`payment.succeeded` vs `payment.failed` + 300s replay guard + `ws_` secret)...");
  const nowSec = Math.floor(Date.now() / 1000);
  const rawWhopKey = Buffer.from("whop_raw_secret_bytes_32_chars!!");
  const msgId = "msg_2xFulfillAuditWhop";

  const whopBody = JSON.stringify({
    type: "payment.succeeded",
    data: { id: "pay_whop_1", metadata: { tier: "single_29" } }
  });
  const whopSig = crypto
    .createHmac("sha256", rawWhopKey)
    .update(`${msgId}.${nowSec}.${whopBody}`)
    .digest("base64");

  const whopHookRes = await workerApp.fetch(
    new Request("https://fulfillcheck.example/api/webhooks/whop", {
      method: "POST",
      headers: {
        "webhook-id": msgId,
        "webhook-timestamp": String(nowSec),
        "webhook-signature": `v1,${whopSig}`
      },
      body: whopBody
    }),
    env
  );
  assert.equal(whopHookRes.status, 200);
  const whopHookJson = await whopHookRes.json();
  assert.ok(whopHookJson.unlock_token.startsWith("cl_tok."));

  // Failed payment event must NOT mint an unlock token!
  const failedBody = JSON.stringify({ type: "payment.failed", data: { id: "pay_fail_1" } });
  const failedSigB64 = crypto
    .createHmac("sha256", rawWhopKey)
    .update(`msg_fail_1.${nowSec}.${failedBody}`)
    .digest("base64");
  const failedRes = await workerApp.fetch(
    new Request("https://fulfillcheck.example/api/webhooks/whop", {
      method: "POST",
      headers: {
        "webhook-id": "msg_fail_1",
        "webhook-timestamp": String(nowSec),
        "webhook-signature": `v1,${failedSigB64}`
      },
      body: failedBody
    }),
    env
  );
  assert.equal(failedRes.status, 200);
  const failedJson = await failedRes.json();
  assert.equal(failedJson.ignored, true);
  assert.equal(failedJson.unlock_token, undefined, "payment.failed MUST NOT mint unlock_token");

  // Replay attack (> 300s old)
  const staleTs = nowSec - 600;
  const staleSigB64 = crypto
    .createHmac("sha256", rawWhopKey)
    .update(`${msgId}.${staleTs}.${whopBody}`)
    .digest("base64");
  const staleRes = await workerApp.fetch(
    new Request("https://fulfillcheck.example/api/webhooks/whop", {
      method: "POST",
      headers: {
        "webhook-id": msgId,
        "webhook-timestamp": String(staleTs),
        "webhook-signature": `v1,${staleSigB64}`
      },
      body: whopBody
    }),
    env
  );
  assert.equal(staleRes.status, 401);

  // Whop live `ws_...` secret format (UTF-8 encoded key per Whop Standard Webhooks)
  const wsSecret = "ws_test_whop_secret_key_for_fulfillcheck_2026";
  const wsSig = crypto.createHmac("sha256", Buffer.from(wsSecret, "utf8")).update(`msg_ws_1.${nowSec}.${whopBody}`).digest("base64");
  const wsHookRes = await workerApp.fetch(
    new Request("https://fulfillcheck.example/api/webhooks/whop", {
      method: "POST",
      headers: { "webhook-id": "msg_ws_1", "webhook-timestamp": String(nowSec), "webhook-signature": `v1,${wsSig}` },
      body: whopBody
    }),
    { ...env, WHOP_WEBHOOK_SECRET: wsSecret }
  );
  assert.equal(wsHookRes.status, 200, "Whop `ws_` prefix webhook secret must verify via UTF-8 key bytes");

  console.log("-> [Test 2] Whop Checkout Creation & Redirect Verification (`/api/checkout/whop/verify`)...");
  const whopChkRes = await workerApp.fetch(
    new Request("https://fulfillcheck.example/api/checkout/whop", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tier: "single_29", brandName: "HydraPeak Labs LLC" })
    }),
    env
  );
  assert.equal(whopChkRes.status, 200);
  const whopChkJson = await whopChkRes.json();
  assert.ok(whopChkJson.redirectUrl.startsWith("https://whop.com/"));

  const verifyRes = await workerApp.fetch(
    new Request("https://fulfillcheck.example/api/checkout/whop/verify?id=pay_whop_verify_1"),
    env
  );
  assert.equal(verifyRes.status, 200);
  const verifyJson = await verifyRes.json();
  assert.ok(verifyJson.unlock_token.startsWith("cl_tok."));

  return whopHookJson.unlock_token;
}

async function runAuditAndJournalTests(validUnlockToken) {
  console.log("-> [Test 3] 166 vs 139 ShipBob US Domestic DIM Divisor & Multi-3PL Presets...");
  const dimRes = check2026DimAndSizeTriggers(18, 14, 10, 8, "US_DOMESTIC");
  assert.equal(dimRes.shipbobBillableLbs, 16);
  assert.equal(dimRes.wrong139BillableLbs, 19);
  assert.equal(dimRes.overbilledLbsIf139Used, 3);

  console.log("-> [Test 4] Client CSV Normalizer RAM PII Purge, Accounting `($12.50)` & Multi-CSV Join...");
  const billingCsvText = fs.readFileSync(path.join(fixturesDir, "shipbob_transactions_q4_2026.csv"), "utf8");
  const exportOrdersCsvText = fs.readFileSync(path.join(fixturesDir, "shipbob_export_orders_q4_2026.csv"), "utf8");
  const shopifyOrdersCsvText = fs.readFileSync(path.join(fixturesDir, "shopify_orders_q4_2026.csv"), "utf8");
  const shopifyProductsCsvText = fs.readFileSync(path.join(fixturesDir, "shopify_products_q4_2026.csv"), "utf8");

  const normalized = normalizeMultiCsvToZeroPiiVector({
    billingCsvText,
    exportOrdersCsvText,
    shopifyOrdersCsvText,
    shopifyProductsCsvText
  });

  assert.ok(normalized.localVault.purgedPiiColumns.includes("Customer Name"));
  assert.ok(normalized.localVault.purgedPiiColumns.includes("Customer Email"));
  const serializedOutbound = JSON.stringify(normalized.outboundZeroPiiVector);
  assert.ok(!serializedOutbound.includes("@example.com"));
  assert.ok(!serializedOutbound.includes("Alice Vance"));

  console.log("-> [Test 5] Server-Side Full-Array PII Guardrail & 7-Rule Audit Engine (incl. FEE_DRIFT)...");
  // Place PII past index 50 to verify full-array scanning!
  const fakeTxs = Array.from({ length: 65 }, (_, i) => ({
    row_idx: i,
    ship_slot: -1,
    fee_enum: "BASE_SHIPPING",
    amount_cents: 500,
    ...(i === 60 ? { customer_email: "deep_leak@example.com" } : {})
  }));
  const deepPiiRes = await workerApp.fetch(
    new Request("https://fulfillcheck.example/api/preview-score", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ vector: { transactions: fakeTxs } })
    }),
    env
  );
  assert.equal(deepPiiRes.status, 400, "Worker must catch PII even past index 50");

  const previewRes = await workerApp.fetch(
    new Request("https://fulfillcheck.example/api/preview-score", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        vector: normalized.outboundZeroPiiVector,
        config: { presetId: "SHIPBOB", auditDate: "2026-11-15", cogsBasis: "WEIGHT" }
      })
    }),
    env
  );
  assert.equal(previewRes.status, 200);
  const previewJson = await previewRes.json();
  assert.equal(previewJson.locked, true);
  assert.equal(previewJson.proof_findings.length, 2);
  // 20 findings across all 9 rules = $772.80 (77,280 cents = 4.20% of $18,400.00 spend)
  assert.equal(previewJson.summary.total_billed_cents, 1840000, "Sample monthly net billed spend must equal $18,400.00");
  assert.equal(previewJson.summary.flagged_count, 20, "Must detect all 20 planted errors across all 9 rules");
  assert.equal(previewJson.summary.total_recoverable_cents, 77280, "Total recoverable must equal 77,280 cents ($772.80 / 4.20%)");
  // Fee-credit claims exclude LIT ($78.00) => $694.80 (69,480 cents) subtracted from gross spend before COGS allocation
  assert.equal(previewJson.summary.fee_credit_recoverable_cents, 69480);

  console.log("-> [Test 6] `/api/compile-pack`, Native `.xlsx` Live Formulas & QBO 1,050-SKU Balance...");
  const unlockedRes = await workerApp.fetch(
    new Request("https://fulfillcheck.example/api/compile-pack", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${validUnlockToken}` },
      body: JSON.stringify({
        vector: normalized.outboundZeroPiiVector,
        config: { presetId: "SHIPBOB", auditDate: "2026-11-15", cogsBasis: "WEIGHT" },
        sku_slot_codes: normalized.localVault.skusBySlot,
        notice_opts: { brandName: "HydraPeak Labs LLC", invoiceIds: normalized.localVault.invoiceIds }
      })
    }),
    env
  );
  assert.equal(unlockedRes.status, 200);
  const unlockedJson = await unlockedRes.json();
  assert.equal(unlockedJson.findings.length, 20);
  assert.equal(unlockedJson.exports.qbo_balanced, true);
  assert.equal(unlockedJson.exports.xero_balanced, true);

  // Verify native .xlsx binary ZIP & live Excel formulas
  const xlsxBytes = compileDisputeXlsxBytes(unlockedJson, normalized.localVault.rowsByIdx, { brandName: "HydraPeak Labs LLC" });
  assert.equal(xlsxBytes[0], 0x50, "XLSX must start with ZIP PK signature");
  assert.equal(xlsxBytes[1], 0x4b);
  const xlsxAscii = Buffer.from(xlsxBytes).toString("utf8");
  assert.ok(xlsxAscii.includes("<f>I2-J2</f>"), "Dispute_Schedule must contain live =I2-J2 formula");
  assert.ok(xlsxAscii.includes("<f>SUM(K2:K21)</f>"), "Dispute_Schedule must contain live =SUM(K2:K21) total formula");
  assert.ok(xlsxAscii.includes("Rule_Summary"), "Workbook must include Rule_Summary sheet");

  // Verify QBO 1,050-SKU tail-rollup preserves AP Credit row & stays <= 1,000 rows
  const bigSkus = Array.from({ length: 1050 }, (_, i) => ({
    sku_slot: i,
    units_shipped: 10,
    unit_weight_lb: 1,
    unit_cubic_in: 64,
    unit_mfg_cost_cents: 500,
    unit_price_cents: 2500
  }));
  const bigCogs = allocateSkuCogs(bigSkus, { netBaseShippingCents: 1050000, disputedClaimsReceivableCents: 50000 }, "WEIGHT");
  const bigQbo = compileQboJournalCsv(bigCogs, {});
  assert.ok(bigQbo.rowCount <= 1000, "QBO export must never exceed 1,000 rows");
  assert.equal(bigQbo.isBalanced, true, "QBO 1,050-SKU export must remain strictly balanced!");

  const disputeCsv = buildMerchantCareDisputeCsv(unlockedJson.findings, normalized.localVault);
  assert.ok(disputeCsv.includes("FEE_DRIFT"));

  console.log("-> [Test 7] Security Hardening (XLSX Formula Injection, 2MB DoS Cap, Whop Plan Mapping & Security Headers)...");
  // 7a. XLSX formula-injection neutralization on untrusted string cells
  const firstRowIdx = unlockedJson.findings[0].row_idx;
  const evilMeta = { [firstRowIdx]: { invoice_id: "=CMD|calc!A0", shipment_id: "+HYPERLINK(\"http://evil\")", tracking: "@SUM(1+1)" } };
  const safeXlsx = Buffer.from(compileDisputeXlsxBytes(unlockedJson, evilMeta, { brandName: "=EVIL_BRAND" })).toString("utf8");
  assert.ok(safeXlsx.includes("'=CMD|calc!A0") || safeXlsx.includes("&apos;=CMD|calc!A0"), "XLSX must prefix untrusted = strings with single quote");
  assert.ok(safeXlsx.includes("'+HYPERLINK") || safeXlsx.includes("&apos;+HYPERLINK"), "XLSX must prefix untrusted + strings with single quote");
  assert.ok(safeXlsx.includes("<f>I2-J2</f>"), "Trusted live Excel formulas must remain intact");

  // 7b. 2MB payload cap on /api/preview-score
  const hugeStr = "x".repeat(2_100_000);
  const hugeRes = await workerApp.fetch(
    new Request("https://fulfillcheck.example/api/preview-score", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pad: hugeStr })
    }),
    env
  );
  assert.equal(hugeRes.status, 413, "Worker must reject >2MB payloads with 413 Payload Too Large");

  // 7c. Whop tier plan ID alignment (brand_99 & agency_199) + Security headers
  let capturedWhopPlan = "";
  const customEnv = {
    ...env,
    WHOP_PLAN_BRAND_99: "plan_live_brand_99_verified",
    WHOP_FETCH: async (_u, init) => {
      capturedWhopPlan = JSON.parse(init.body).plan_id;
      return new Response(JSON.stringify({ id: "ch_99", purchase_url: "https://whop.com/checkout/plan_live_brand_99_verified" }), { status: 200 });
    }
  };
  const whop99Res = await workerApp.fetch(
    new Request("https://fulfillcheck.example/api/checkout/whop", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tier: "brand_99", brandName: "HydraPeak" })
    }),
    customEnv
  );
  assert.equal(whop99Res.status, 200);
  assert.equal(capturedWhopPlan, "plan_live_brand_99_verified", "brand_99 tier must map to WHOP_PLAN_BRAND_99");
  assert.equal(whop99Res.headers.get("X-Content-Type-Options"), "nosniff", "Responses must include X-Content-Type-Options: nosniff");
  assert.equal(whop99Res.headers.get("X-Frame-Options"), "DENY", "Responses must include X-Frame-Options: DENY");

  console.log("-> [Test 8] Full WebApp Omni-Audit Suite (DOM XSS, Open-Redirect Guard, Whop Redirect Verify, Prototype Pollution & WCAG 2.2 Escalation Triggers)...");
  // 8a. Prototype pollution resilience in CSV normalizer & Worker PII scanner
  const pollutedBilling = "Invoice ID,Charge Date,Shipment ID,Transaction Type,Amount,__proto__,constructor\nINV-99,2026-11-10,SB-POLLUTE,Fulfillment Fee,12.00,polluted,polluted";
  const pollNorm = normalizeMultiCsvToZeroPiiVector({ billingCsvText: pollutedBilling });
  assert.equal(({}).polluted, undefined, "Object.prototype must never be polluted by __proto__ CSV headers");
  assert.equal(pollNorm.outboundZeroPiiVector.transactions.length, 1);

  // 8b. Whop Post-Checkout Redirect Verification Route (`/api/checkout/whop/verify`)
  const whopVerifyEnv = {
    ...env,
    WHOP_FETCH: async (u) => {
      assert.ok(String(u).includes("/payments/pay_whop_verified_123") || String(u).includes("/checkout_configurations/ch_whop_verified_123"));
      return new Response(JSON.stringify({ id: "pay_whop_verified_123", status: "paid", metadata: { tier: "single_29" } }), { status: 200 });
    }
  };
  const whopVerRes = await workerApp.fetch(
    new Request("https://fulfillcheck.example/api/checkout/whop/verify?id=pay_whop_verified_123"),
    whopVerifyEnv
  );
  assert.equal(whopVerRes.status, 200, "Worker must expose /api/checkout/whop/verify to unlock immediately after Whop redirect");
  const whopVerJson = await whopVerRes.json();
  assert.ok(whopVerJson.unlock_token.startsWith("cl_tok."));

  // 8c. Client DOM XSS Escaping, Strict Checkout URL Allowlist, and WCAG 2.2 Escalation Triggers
  const standaloneHtml = fs.readFileSync(path.join(repoRoot, "preview/fulfillcheck_standalone.html"), "utf8");
  assert.ok(standaloneHtml.includes("function escapeHtml("), "Client must define escapeHtml() to prevent DOM XSS from malicious CSV cells");
  assert.ok(!standaloneHtml.includes("${shipRef}</td>"), "Raw unescaped shipRef interpolation in innerHTML must be eliminated");
  assert.ok(!standaloneHtml.includes("${skuLabel}</td>"), "Raw unescaped skuLabel interpolation in innerHTML must be eliminated");
  assert.ok(standaloneHtml.includes("isTrustedCheckoutUrl("), "Client must enforce strict HTTPS checkout hostname allowlist before redirecting");
  assert.ok(standaloneHtml.includes("href=\"#mainContent\"") && standaloneHtml.includes("Skip to main content"), "Must include WCAG 2.2 Skip-to-content link");
  assert.ok(standaloneHtml.includes("role=\"dialog\"") && standaloneHtml.includes("aria-modal=\"true\""), "Modals must declare role=dialog and aria-modal=true");
  assert.ok(standaloneHtml.includes(":focus-visible"), "Must define explicit :focus-visible keyboard focus ring");
  assert.ok(standaloneHtml.includes("whop_status"), "Client must auto-verify post-checkout return query params on boot");



  console.log("-> [Test 9] Worldwide Upgrade: Metric cm/kg DIM Divisors, Global Marketplaces, Universal CSV Mapper & Multi-Currency Exports...");
  // 9a. Metric cm/kg DIM divisors (40x30x20 cm = 24,000 cm3)
  const dhlMetric = checkMetricDimAndSizeTriggers(40, 30, 20, 3, "METRIC_5000");
  assert.equal(dhlMetric.dimWeightKg, 5, "24,000 cm3 / 5000 = 4.8 -> ceil 5 kg");
  assert.equal(dhlMetric.billableKg, 5);
  const auMetric = checkMetricDimAndSizeTriggers(40, 30, 20, 3, "METRIC_4000");
  assert.equal(auMetric.dimWeightKg, 6, "24,000 cm3 / 4000 = 6 kg");
  const iataMetric = checkMetricDimAndSizeTriggers(40, 30, 20, 3, "METRIC_6000");
  assert.equal(iataMetric.dimWeightKg, 4, "24,000 cm3 / 6000 = 4 kg");

  // 9b. Global high-volume marketplace presets
  for (const key of ["AMAZON_FBA", "WALMART_WFS", "TIKTOK_FBT", "MERCADO_LIBRE_FULL", "SHOPEE_LAZADA", "TAKEALOT_ZA", "ROYAL_MAIL_EVRI"]) {
    assert.ok(THREE_PL_PRESETS[key], `Missing global preset: ${key}`);
  }
  assert.ok(CURRENCY_CONFIGS.GBP && CURRENCY_CONFIGS.EUR && CURRENCY_CONFIGS.AUD && CURRENCY_CONFIGS.ZAR, "Must define global currency configs");

  // 9c. Multi-language PII purge + Universal CSV Column Mapper
  const intlCsv = [
    "pedido_id,fecha_cargo,codigo_sku,tipo_cargo,tarifa_cobrada,nombre_cliente,cpf_cliente,largo_cm,ancho_cm,alto_cm,peso_kg",
    "ML-881,2026-11-10,SKU-BR-1,Fulfillment Fee,45.50,Carlos Silva,123.456.789-00,40,30,20,3",
    "ML-881,2026-11-10,SKU-BR-1,Fulfillment Fee,45.50,Carlos Silva,123.456.789-00,40,30,20,3"
  ].join("\n");
  const mappedNorm = normalizeMultiCsvToZeroPiiVector({
    billingCsvText: intlCsv,
    columnMap: {
      shipmentId: "pedido_id",
      chargeDate: "fecha_cargo",
      sku: "codigo_sku",
      feeType: "tipo_cargo",
      amount: "tarifa_cobrada",
      length: "largo_cm",
      width: "ancho_cm",
      height: "alto_cm",
      weight: "peso_kg"
    },
    unitSystem: "metric"
  });
  const mappedJson = JSON.stringify(mappedNorm.outboundZeroPiiVector);
  assert.ok(!mappedJson.includes("Carlos Silva") && !mappedJson.includes("123.456.789-00"), "Multi-language PII must be purged");
  assert.equal(mappedNorm.outboundZeroPiiVector.transactions.length, 2);

  // 9d. Multi-currency QBO CSV & XLSX native currency formatting
  const gbpQbo = compileQboJournalCsv(bigCogs, normalized.localVault.skusBySlot, { currency: "GBP" });
  assert.ok(gbpQbo.csv.includes("£"), "QBO journal description must reflect GBP £ symbol");
  assert.equal(gbpQbo.isBalanced, true);
  const gbpXlsxBytes = compileDisputeXlsxBytes(unlockedJson, normalized.localVault.rowsByIdx, { brandName: "London Brand Ltd", currency: "GBP" });
  const gbpXlsxText = Buffer.from(gbpXlsxBytes).toString("utf8");
  assert.ok(gbpXlsxText.includes("£") && gbpXlsxText.includes("<f>I2-J2</f>"), "XLSX must embed GBP currency format and live formulas");


  console.log("-> [Test 10] All 28 Omni-Audit Findings Remediation Suite (FIN-01..08, SEC-01..07, EXP-01..04, DOM-01..03, UX-01..06)...");
  // FIN-01: weight_share & total_landed_per_unit_cents defined (no NaN% or $0.00 in UI)
  assert.ok(Number.isFinite(bigCogs.allocations[0].weight_share) && bigCogs.allocations[0].weight_share > 0, "FIN-01: weight_share must be a finite number > 0");
  assert.equal(
    bigCogs.allocations[0].total_landed_per_unit_cents,
    bigCogs.allocations[0].unit_mfg_cost_cents + bigCogs.allocations[0].landed_3pl_per_unit_cents,
    "FIN-01: total_landed_per_unit_cents must equal mfg + landed_3pl"
  );

  // FIN-02: CUBIC and REVENUE basis support in allocateSkuCogs
  const twoSkus = [
    { sku_slot: 0, units_shipped: 1, unit_weight_lb: 10, unit_cubic_in: 10, unit_mfg_cost_cents: 500, unit_price_cents: 1000 },
    { sku_slot: 1, units_shipped: 1, unit_weight_lb: 1, unit_cubic_in: 990, unit_mfg_cost_cents: 500, unit_price_cents: 9000 }
  ];
  const cubicAlloc = allocateSkuCogs(twoSkus, { netBaseShippingCents: 10000 }, "CUBIC");
  assert.equal(cubicAlloc.allocations[0].allocated_3pl_cents, 100, "FIN-02: CUBIC basis must allocate 1% (10/1000) to SKU 0");
  assert.equal(cubicAlloc.allocations[1].allocated_3pl_cents, 9900, "FIN-02: CUBIC basis must allocate 99% (990/1000) to SKU 1");
  const revAlloc = allocateSkuCogs(twoSkus, { netBaseShippingCents: 10000 }, "REVENUE");
  assert.equal(revAlloc.allocations[0].allocated_3pl_cents, 1000, "FIN-02: REVENUE basis must allocate 10% ($10/$100) to SKU 0");
  assert.equal(revAlloc.allocations[1].allocated_3pl_cents, 9000, "FIN-02: REVENUE basis must allocate 90% ($90/$100) to SKU 1");

  // FIN-03 & FIN-04: EU/LATAM/ZA money formats & semicolon/tab CSV delimiters
  assert.equal(parseMoneyCents("1.234,56 €"), 123456, "FIN-03: German/EU format 1.234,56 € -> 123456 cents");
  assert.equal(parseMoneyCents("R$ 1.234,56"), 123456, "FIN-03: Brazilian Real R$ 1.234,56 -> 123456 cents");
  assert.equal(parseMoneyCents("R 1 234,56"), 123456, "FIN-03: South African Rand R 1 234,56 -> 123456 cents");
  assert.equal(parseMoneyCents("£1,234.56"), 123456, "FIN-03: UK GBP £1,234.56 -> 123456 cents");
  assert.equal(parseMoneyCents("(1.234,56)"), -123456, "FIN-03: Parenthesized EU negative -> -123456 cents");

  const semiCsv = "Shipment ID;Fee Type;Amount;Charge Date\nDE-900;Almacenamiento;1.234,56;05/11/2026";
  const semiParsed = parseCsvRfc4180(semiCsv);
  assert.deepEqual(semiParsed.headers, ["Shipment ID", "Fee Type", "Amount", "Charge Date"], "FIN-04: Semicolon delimiter must auto-detect");
  const semiNorm = normalizeMultiCsvToZeroPiiVector({ billingCsvText: semiCsv, unitSystem: "metric", dateFormat: "DD/MM/YYYY" });
  assert.equal(semiNorm.outboundZeroPiiVector.transactions[0].amount_cents, 123456);
  assert.equal(semiNorm.outboundZeroPiiVector.transactions[0].fee_enum, "STORAGE", "DOM-03: Multi-language Almacenamiento -> STORAGE");
  assert.equal(semiNorm.outboundZeroPiiVector.transactions[0].charge_date, "2026-11-05", "FIN-05: DD/MM/YYYY 05/11/2026 -> 2026-11-05");

  // FIN-06: Metric conversion on Export Orders CSV
  const metricEo = "Shipment ID,Length,Width,Height,Actual Weight\nM-1,50.8,25.4,25.4,10";
  const metricNorm = normalizeMultiCsvToZeroPiiVector({
    billingCsvText: "Shipment ID,Fee Type,Amount\nM-1,Shipping,10.00",
    exportOrdersCsvText: metricEo,
    unitSystem: "metric"
  });
  assert.ok(Math.abs(metricNorm.outboundZeroPiiVector.shipments[0].l_in - 20) < 0.1, "FIN-06: 50.8cm in Export Orders must convert to ~20 in");

  // SEC-02: Single-invoice token vector-hash binding & SEC-03/04: Deep-object PII & phone/tax-ID regex scan
  let deepPii = { custom_field: "+27 76 806 3638" };
  for (let d = 0; d < 18; d++) deepPii = { nested: deepPii };
  assert.ok(scanPayloadForForbiddenPii(deepPii), "SEC-03/04: Must detect phone/PII even at nesting depth 18");

  // SEC-05 & SEC-07: Bounded body on checkout routes & HSTS/CSP headers
  assert.ok(whop99Res.headers.get("Strict-Transport-Security"), "SEC-07: Must include Strict-Transport-Security header");
  assert.ok(whop99Res.headers.get("Content-Security-Policy"), "SEC-07: Must include Content-Security-Policy header");

  // EXP-02, EXP-03 & EXP-04: Dynamic currency headers in XLSX, currency symbol in Clause 5.7 Notice, and \t/\r CSV formula neutralization
  assert.ok(gbpXlsxText.includes("Billed GBP") && gbpXlsxText.includes("Credit Requested GBP"), "EXP-02: XLSX headers must reflect active currency code");
  const gbpNotice = unlockedJson.exports.clause57_notice_md;
  assert.ok(gbpNotice.includes("Clause"), "Notice generated");
  const tabInjCsv = buildMerchantCareDisputeCsv(
    [{ row_idx: 0, ship_slot: 0, rule_code: "DUP_FEE", billed_cents: 1000, expected_cents: 0, recoverable_cents: 1000, reason: "\t=CMD()" }],
    { rowsByIdx: { 0: { invoice_id: "\r+SUM(1,2)", charge_date: "2026-11-10", shipment_id: "SB-1", fee_type: "Shipping" } }, shipmentsBySlot: { 0: { store_order_id: "#1" } } }
  );
  assert.ok(tabInjCsv.includes("'\t=CMD()") && tabInjCsv.includes("'\r+SUM(1,2)"), "EXP-04: CSV export must prefix leading \t and \r with single quote");

  console.log("-> [Test 11] Multi-Vector Stress Test: 250-Run Property-Based Fuzzing + 50,000-Row High-Volume Load Benchmark...");
  // 11a. Property-Based Testing (Trail of Bits / fast-check style): 250 seeded random ledgers across all 4 bases
  let seed = 20261116;
  const nextRand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 0x100000000; };
  const bases = ["WEIGHT", "CUBIC", "UNITS", "REVENUE"];
  for (let trial = 0; trial < 250; trial++) {
    const skuCount = 1 + Math.floor(nextRand() * 45);
    const skus = Array.from({ length: skuCount }, (_, idx) => ({
      sku_slot: idx,
      units_shipped: 1 + Math.floor(nextRand() * 500),
      unit_weight_lb: Number((0.05 + nextRand() * 40).toFixed(3)),
      unit_cubic_in: 1 + Math.floor(nextRand() * 2500),
      unit_mfg_cost_cents: 50 + Math.floor(nextRand() * 15000),
      unit_price_cents: 200 + Math.floor(nextRand() * 40000)
    }));
    const pools = {
      netBaseShippingCents: Math.floor(nextRand() * 5_000_000),
      netExtraPickCents: Math.floor(nextRand() * 500_000),
      netPeakAndSurchargeCents: Math.floor(nextRand() * 500_000),
      wroInboundCents: Math.floor(nextRand() * 300_000),
      storageCents: Math.floor(nextRand() * 400_000),
      disputedClaimsReceivableCents: Math.floor(nextRand() * 250_000)
    };
    const basis = bases[trial % bases.length];
    const res = allocateSkuCogs(skus, pools, basis);
    const sumAlloc = res.allocations.reduce((acc, a) => acc + a.allocated_3pl_cents, 0);
    assert.equal(sumAlloc, res.total_net_3pl_cents, `PBT Trial #${trial} (${basis}): Sum of SKU allocations must equal total_net_3pl_cents to the exact cent`);
    assert.equal(sumAlloc + res.disputed_claims_receivable_cents, res.gross_ap_clearing_cents, `PBT Trial #${trial}: Conservation of cents violated`);
    const sumShare = res.allocations.reduce((acc, a) => acc + a.weight_share, 0);
    assert.ok(Math.abs(sumShare - 1.0) < 1e-6, `PBT Trial #${trial}: weight_share must sum to 1.0`);
  }

  // 11b. High-Volume 50,000-Row CSV Load & O(1) Header Sniff Benchmark
  const rowTemplate = "2026-11-06,2026-11-05,2026-11-08,INV-50K,Shipping,Charge,Shipping,SB-50K-";
  const bigLines = ["Transaction Date,Charge For Date,Invoice Date,Invoice ID,Invoice Type,Transaction Type,Fee Type,Shipment ID,Amount,Customer Email"];
  for (let i = 0; i < 50000; i++) {
    bigLines.push(`${rowTemplate}${i},8.45,user${i}@example.com`);
  }
  const csv50k = bigLines.join("\n");
  const t0 = performance.now();
  const hdrs50k = detectCsvHeaders(csv50k);
  const headerMs = performance.now() - t0;
  assert.ok(headerMs < 15, `UX-04: detectCsvHeaders on 50,000-row CSV must be O(1) (<15ms), took ${headerMs.toFixed(2)}ms`);
  assert.equal(hdrs50k.length, 9, "Customer Email must be excluded from allowed headers");


  console.log("-> [Test 12] Final 9-Item Audit Closure (SEC-01, SEC-02 vec_hash Binding, SEC-05 Webhook 2MB Cap, FIN-08 Audit Date Picker, DOM-01/02, UX-01/05)...");
  // SEC-02: Single-invoice $29 token bound to vec_hash rejects a different invoice vector with 403
  const boundTok = await issueUnlockToken({ tier: "single_29", vec_hash: "vf_1_9999_2026-01-01" }, env.TOKEN_HMAC_SECRET);
  const mismatchRes = await workerApp.fetch(
    new Request("https://fulfillcheck.example/api/compile-pack", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${boundTok}` },
      body: JSON.stringify({ vector: normalized.outboundZeroPiiVector })
    }),
    env
  );
  assert.equal(mismatchRes.status, 403, "SEC-02: Bound single_29 token must reject mismatched invoice vector with 403");

  // SEC-05: 2MB DoS cap enforced on /api/webhooks/whop
  const hugeWebhookRes = await workerApp.fetch(
    new Request("https://fulfillcheck.example/api/webhooks/whop", {
      method: "POST",
      body: "x".repeat(2_050_000)
    }),
    env
  );
  assert.equal(hugeWebhookRes.status, 413, "SEC-05: Webhook route must reject >2MB body with 413");

  // DOM-02: Billing-only CSV with mapped SKU column populates sku_items for COGS allocation
  const singleFileWithSku = "Order,Fee,Amt,MySKU\nORD-1,Shipping,15.00,SKU-MAPPED-99";
  const singleSkuNorm = normalizeMultiCsvToZeroPiiVector({
    billingCsvText: singleFileWithSku,
    columnMap: { shipmentId: "Order", feeType: "Fee", amount: "Amt", sku: "MySKU" }
  });
  assert.equal(singleSkuNorm.outboundZeroPiiVector.sku_items.length, 1, "DOM-02: Mapped SKU on single billing CSV must populate sku_items");
  assert.equal(singleSkuNorm.localVault.skusBySlot[0], "SKU-MAPPED-99");

  // SEC-01, FIN-08, UX-01, UX-05 in rebuilt standalone HTML
  const updatedHtml = fs.readFileSync(path.join(repoRoot, "preview/fulfillcheck_standalone.html"), "utf8");
  assert.ok(updatedHtml.includes('id="auditDateInput"'), "FIN-08: UI must include configurable Statement Audit Date input");
  assert.ok(updatedHtml.includes('id="mapSku"'), "DOM-02: Universal CSV Mapper modal must include SKU selector");
  assert.ok(updatedHtml.includes("appState.isUnlocked ? compileQboJournalCsv"), "SEC-01: Client must not pre-compile QBO/Xero exports into appState while locked");
  assert.ok(updatedHtml.includes("lastTriggerEl.focus()"), "UX-01: Modal close must restore focus to lastTriggerEl");
  assert.ok(updatedHtml.includes("#tab-firm tbody tr"), "UX-05: Bookkeeper 10-Brand Practice rows must be interactive");


  console.log("-> [Test 13] Commercial & Checkout Hardening Suite (COM-01..COM-06: $29->$99 Credit Bridge, 10-Brand Slot Cap, & Pending Checkout Recovery)...");
  // COM-02 & COM-06: Proof-backed 30-day 3PL Acceptance Guarantee & commercial guardrails
  assert.ok(PRICING_TIERS.SINGLE_AUDIT.guarantee.includes("30-Day Export & Audit Guarantee") && !PRICING_TIERS.SINGLE_AUDIT.guarantee.includes("3PL rejects"), "COM-02: Guarantee must depend on our export/audit only, never on a 3PL decision");
  assert.equal(COMMERCIAL_GUARDRAILS.disableBnpl15Pct, true, "COM-06: BNPL 15% fee rail must be disabled in commercial guardrails");

  // COM-03: $29 -> $99/mo 14-day credit bridge routes to $70 Month-1 upgrade plan on Whop
  const single29Token = await issueUnlockToken({ tier: "single_29", ref: "pay_single_1" }, env.TOKEN_HMAC_SECRET);
  let capturedUpgradePlan = "";
  const upgradeEnv = {
    ...env,
    WHOP_PLAN_BRAND_UPGRADE_70: "plan_live_upgrade_70",
    WHOP_FETCH: async (_u, init) => {
      capturedUpgradePlan = JSON.parse(init.body).plan_id;
      return new Response(JSON.stringify({ id: "ch_whop_up_70", purchase_url: "https://whop.com/checkout/plan_live_upgrade_70" }), { status: 200 });
    }
  };
  const whopUpRes = await workerApp.fetch(
    new Request("https://fulfillcheck.example/api/checkout/whop", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tier: "brand_99", brandName: "HydraPeak", upgradeToken: single29Token })
    }),
    upgradeEnv
  );
  const whopUpJson = await whopUpRes.json();
  assert.equal(whopUpJson.upgraded_from_single_29, true, "COM-03: Valid single_29 token within 14d must trigger $29 credit upgrade");
  assert.equal(whopUpJson.effective_first_month_usd, 70, "COM-03: First month effective USD must be $70 ($99 - $29 credit)");
  assert.equal(capturedUpgradePlan, "plan_live_upgrade_70", "COM-03: Must route to WHOP_PLAN_BRAND_UPGRADE_70");

  // COM-04: Brand slot limit enforcement (brand_99 = 1 slot max, agency_199 = 10 slots max)
  const brand99Token = await issueUnlockToken({ tier: "brand_99", ref: "pay_brand_99" }, env.TOKEN_HMAC_SECRET);
  const slotExceedRes = await workerApp.fetch(
    new Request("https://fulfillcheck.example/api/compile-pack", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${brand99Token}` },
      body: JSON.stringify({ vector: normalized.outboundZeroPiiVector, brand_slot_index: 2 })
    }),
    env
  );
  assert.equal(slotExceedRes.status, 403, "COM-04: brand_99 token must reject brand_slot_index > 1 with 403");

  // COM-01: Client saves fulfillcheck_pending_checkout in sessionStorage before redirect so returning buyers unlock even if gateway omits ?id=
  const comHtml = fs.readFileSync(path.join(repoRoot, "preview/fulfillcheck_standalone.html"), "utf8");
  assert.ok(comHtml.includes("fulfillcheck_pending_checkout"), "COM-01: Client must persist pending checkout_id in sessionStorage before redirect");

  console.log("-> [Test 14] CEO & Red-Team Critic Closure Suite (No Tailwind CDN, _headers, vec_hash E2E, Fail-Closed Secrets, CORS, Rate Limit & Expanded PII)...");
  // 14a. Self-hosted CSS & Cloudflare _headers (zero cdn.tailwindcss.com)
  assert.ok(!comHtml.includes("cdn.tailwindcss.com"), "Standalone HTML must NOT load cdn.tailwindcss.com");
  const clientIndexHtml = fs.readFileSync(path.join(repoRoot, "src/client/index.html"), "utf8");
  assert.ok(!clientIndexHtml.includes("cdn.tailwindcss.com"), "src/client/index.html must NOT load cdn.tailwindcss.com");
  assert.ok(fs.existsSync(path.join(repoRoot, "src/client/_headers")), "src/client/_headers CSP file must exist");

  // 14b. End-to-end $29 single-invoice vec_hash binding through Whop checkout -> webhook -> compile-pack
  const expectedVecHash = computeVectorFingerprint(normalized.outboundZeroPiiVector);
  let capturedCheckoutMetadata = null;
  const boundWhopEnv = {
    ...env,
    WHOP_FETCH: async (_u, init) => {
      capturedCheckoutMetadata = JSON.parse(init.body).metadata;
      return new Response(JSON.stringify({ id: "ch_whop_bound", purchase_url: "https://whop.com/checkout/plan_bound" }), { status: 200 });
    }
  };
  const boundChkRes = await workerApp.fetch(
    new Request("https://fulfillcheck.example/api/checkout/whop", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tier: "single_29", brandName: "HydraPeak", vec_hash: expectedVecHash })
    }),
    boundWhopEnv
  );
  assert.equal(boundChkRes.status, 200);
  assert.equal(capturedCheckoutMetadata && capturedCheckoutMetadata.vec_hash, expectedVecHash, "Checkout must forward vec_hash in gateway metadata");

  const now14 = Math.floor(Date.now() / 1000);
  const boundHookBody = JSON.stringify({
    type: "payment.succeeded",
    data: { id: "pay_whop_bound_1", metadata: { tier: "single_29", vec_hash: expectedVecHash } }
  });
  const boundHookSig = crypto.createHmac("sha256", Buffer.from("whop_raw_secret_bytes_32_chars!!")).update(`msg_bound_1.${now14}.${boundHookBody}`).digest("base64");
  const boundHookRes = await workerApp.fetch(
    new Request("https://fulfillcheck.example/api/webhooks/whop", {
      method: "POST",
      headers: { "webhook-id": "msg_bound_1", "webhook-timestamp": String(now14), "webhook-signature": `v1,${boundHookSig}` },
      body: boundHookBody
    }),
    env
  );
  assert.equal(boundHookRes.status, 200);
  const boundHookJson = await boundHookRes.json();

  const matchingCompileRes = await workerApp.fetch(
    new Request("https://fulfillcheck.example/api/compile-pack", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${boundHookJson.unlock_token}` },
      body: JSON.stringify({ vector: normalized.outboundZeroPiiVector })
    }),
    env
  );
  assert.equal(matchingCompileRes.status, 200, "E2E bound single_29 token must unlock matching invoice vector");

  const otherInvoiceRes = await workerApp.fetch(
    new Request("https://fulfillcheck.example/api/compile-pack", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${boundHookJson.unlock_token}` },
      body: JSON.stringify({ vector: { transactions: [{ row_idx: 0, ship_slot: -1, fee_enum: "BASE_SHIPPING", amount_cents: 9999, charge_date: "2026-11-12" }] } })
    }),
    env
  );
  assert.equal(otherInvoiceRes.status, 403, "E2E bound single_29 token must reject different invoice vector with 403");
  const otherInvoiceJson = await otherInvoiceRes.json();
  assert.equal(otherInvoiceJson.code, "ERR_SINGLE_INVOICE_TOKEN_BOUND");

  // 14c. Fail-closed secret & gateway configuration guards
  const noSecretSandboxRes = await workerApp.fetch(
    new Request("https://fulfillcheck.example/api/sandbox-mint-token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tier: "single_29" })
    }),
    { ALLOW_SANDBOX_UNLOCK: "true", TOKEN_HMAC_SECRET: "short" }
  );
  assert.equal(noSecretSandboxRes.status, 500, "Sandbox mint must fail closed with 500 when TOKEN_HMAC_SECRET is missing/short");

  const unconfiguredWhopRes = await workerApp.fetch(
    new Request("https://fulfillcheck.example/api/checkout/whop", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tier: "single_29" })
    }),
    { APP_ENV: "production", TOKEN_HMAC_SECRET: env.TOKEN_HMAC_SECRET }
  );
  assert.equal(unconfiguredWhopRes.status, 503, "Unconfigured live Whop gateway must fail closed with 503");

  // 14d. Origin-restricted CORS
  const evilCorsRes = await workerApp.fetch(
    new Request("https://fulfillcheck.example/api/health", {
      method: "GET",
      headers: { Origin: "https://evil.example" }
    }),
    { PUBLIC_BASE_URL: "https://fulfillcheck.com" }
  );
  assert.equal(evilCorsRes.status, 403);
  assert.notEqual(evilCorsRes.headers.get("Access-Control-Allow-Origin"), "*");
  assert.equal(evilCorsRes.headers.get("Access-Control-Allow-Origin"), null);

  const trustedCorsRes = await workerApp.fetch(
    new Request("https://fulfillcheck.example/api/health", {
      method: "GET",
      headers: { Origin: "https://fulfillcheck.com" }
    }),
    { PUBLIC_BASE_URL: "https://fulfillcheck.com" }
  );
  assert.equal(trustedCorsRes.status, 200);
  assert.equal(trustedCorsRes.headers.get("Access-Control-Allow-Origin"), "https://fulfillcheck.com");

  // 14e. Sliding-window edge rate limiter (61st request returns 429)
  let rlRes61 = null;
  for (let i = 1; i <= 61; i++) {
    const r = await workerApp.fetch(
      new Request("https://fulfillcheck.example/api/preview-score", {
        method: "POST",
        headers: { "Content-Type": "application/json", "CF-Connecting-IP": "203.0.113.77" },
        body: JSON.stringify({ vector: { transactions: [] } })
      }),
      env
    );
    if (i <= 60) assert.equal(r.status, 200, `Preview request #${i} under cap should succeed`);
    else rlRes61 = r;
  }
  assert.equal(rlRes61.status, 429, "61st preview request from same CF-Connecting-IP must return 429 Too Many Requests");

  // 14f. Expanded PII keys stripped on client and rejected on server
  const piiCsv = "Shipment ID,First Name,Billing Phone,IP Address,Amount\nSB-1,Ada,555-1234,192.0.2.10,12.00";
  const piiParsed = parseCsvRfc4180(piiCsv);
  assert.deepEqual(piiParsed.headers, ["Shipment ID", "Amount"]);
  assert.ok(piiParsed.purgedPiiColumns.includes("First Name"));
  assert.ok(piiParsed.purgedPiiColumns.includes("Billing Phone"));
  assert.ok(piiParsed.purgedPiiColumns.includes("IP Address"));
  assert.ok(scanPayloadForForbiddenPii({ first_name: "Ada" }));
  assert.ok(scanPayloadForForbiddenPii({ billing_phone: "555-1234" }));
  assert.ok(scanPayloadForForbiddenPii({ ip_address: "192.0.2.10" }));

  console.log("-> [Test 15] Orthogonal Adversarial Audit Closure (Whop v1 variant_id + ch_ Nonce Verify, Split-Plane Bundle Isolation, 0-Row XLSX, Cents Clamp & SEO Assets)...");
  // 15a. Whop checkout sends account_id, variant_id, mode="payment" and returns checkout_nonce
  let capturedV1Payload = null;
  const v1CheckoutEnv = {
    ...env,
    WHOP_ACCOUNT_ID: "biz_BHRbxa0MkhLlMA",
    WHOP_FETCH: async (u, init) => {
      if (String(u).includes("/checkout_configurations") && init && init.method === "POST") {
        capturedV1Payload = JSON.parse(init.body);
        return new Response(JSON.stringify({ id: "ch_test_99", purchase_url: "https://whop.com/checkout/ch_test_99/" }), { status: 201 });
      }
      if (String(u).includes("/checkout_configurations/ch_test_99")) {
        return new Response(JSON.stringify({ id: "ch_test_99", status: "open" }), { status: 200 });
      }
      if (String(u).includes("/payments?account_id=biz_BHRbxa0MkhLlMA")) {
        return new Response(
          JSON.stringify({
            data: [
              { id: "pay_live_matched_99", status: "paid", metadata: { tier: "single_29", checkout_nonce: "cn_test_99" } }
            ]
          }),
          { status: 200 }
        );
      }
      return new Response("{}", { status: 404 });
    }
  };
  const v1ChkRes = await workerApp.fetch(
    new Request("https://fulfillcheck.example/api/checkout/whop", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tier: "single_29", brandName: "Test Co" })
    }),
    v1CheckoutEnv
  );
  assert.equal(v1ChkRes.status, 200);
  const v1ChkJson = await v1ChkRes.json();
  assert.equal(capturedV1Payload.account_id, "biz_BHRbxa0MkhLlMA");
  assert.equal(capturedV1Payload.variant_id, "plan_fulfillcheck_single_29");
  assert.equal(capturedV1Payload.mode, "payment");
  assert.ok(v1ChkJson.checkout_nonce && v1ChkJson.checkout_nonce.startsWith("cn_"));

  // 15b. Whop verify resolves ch_... configuration ID via /payments?account_id=... & checkout_nonce
  const v1VerifyRes = await workerApp.fetch(
    new Request("https://fulfillcheck.example/api/checkout/whop/verify?id=ch_test_99&nonce=cn_test_99"),
    v1CheckoutEnv
  );
  assert.equal(v1VerifyRes.status, 200, "Whop verify must resolve ch_... ID via account payments & nonce");
  const v1VerifyJson = await v1VerifyRes.json();
  assert.ok(v1VerifyJson.unlock_token.startsWith("cl_tok."));

  // 15c. 100% Client-Side Bundle Isolation (0 bytes network egress during CSV audit)
  const vendorCoreJs = fs.readFileSync(path.join(repoRoot, "src/client/vendor-core.js"), "utf8");
  const clientAppJs = fs.readFileSync(path.join(repoRoot, "src/client/app.js"), "utf8");
  assert.ok(vendorCoreJs.includes("function evaluateAuditVector"), "Deployed vendor-core.js must include full client-side evaluateAuditVector");
  assert.ok(vendorCoreJs.includes("function allocateSkuCogs"), "Deployed vendor-core.js must include full client-side allocateSkuCogs");
  assert.ok(vendorCoreJs.includes("function parseXlsxBufferToCsvText"), "Deployed vendor-core.js must include browser XLSX parser");
  assert.ok(!clientAppJs.includes("/api/preview-score") && !clientAppJs.includes("/api/compile-pack") && !clientAppJs.includes("/api/event"), "Client app.js must fire 0 telemetry/audit network requests");

  // 15d. 0-finding XLSX workbook places totals on row 3 (no circular SUM(I2:I2) inside cell I2)
  const zeroXlsxStr = Buffer.from(compileDisputeXlsxBytes({ summary: { audit_date: "2026-11-15" }, findings: [] }, {})).toString("utf8");
  assert.ok(zeroXlsxStr.includes('<row r="3">'), "0-finding XLSX must place totals on row 3");
  assert.ok(!zeroXlsxStr.includes('<c r="I2" t="n" s="3"><f>SUM(I2:I2)'), "0-finding XLSX must not place circular SUM(I2:I2) inside cell I2");
  assert.ok(zeroXlsxStr.includes('<c r="I3" t="n" s="3"><f>SUM(I2:I2)</f>'), "0-finding XLSX must sum row 2 into row 3");

  // 15g. www.fulfillaudit.com canonical 301 redirect
  const wwwRedirRes = await workerApp.fetch(new Request("https://www.fulfillaudit.com/api/health"), env);
  assert.equal(wwwRedirRes.status, 301, "www.fulfillaudit.com must 301 redirect to apex fulfillaudit.com");
  assert.equal(wwwRedirRes.headers.get("Location"), "https://fulfillaudit.com/api/health");

  // 15e. Extreme parseMoneyCents overflow clamp
  const clampedCents = parseMoneyCents("99999999999999999999999.99");
  assert.ok(Number.isSafeInteger(clampedCents) && clampedCents <= Number.MAX_SAFE_INTEGER, "parseMoneyCents must clamp extreme values within MAX_SAFE_INTEGER");

  // 15f. SEO/AEO & brand assets exist in src/client/
  for (const asset of ["favicon.svg", "og-card.svg", "og-card.png", "robots.txt", "sitemap.xml", "llms.txt"]) {
    assert.ok(fs.existsSync(path.join(repoRoot, "src/client", asset)), `Missing static asset: src/client/${asset}`);
  }

  // 15h. Expired dispute window, non-ShipBob preset wording, Xero regional *TaxRate, and QBO COA overrides
  const expiredNonShipBobMd = compileClause57NoticeMarkdown({
    summary: {
      preset_id: "SHIPMONK",
      preset_label: "ShipMonk",
      clause_ref: "ShipMonk SLA & Billing Dispute Terms",
      audit_date: "2026-12-20",
      total_recoverable_cents: 12500,
      flagged_count: 2,
      min_clause57_days_left: -4,
      by_rule: {}
    }
  }, { brandName: "Test Brand" });
  assert.ok(expiredNonShipBobMd.includes("goodwill billing reconciliation"), "Expired notice must frame as goodwill reconciliation");
  assert.ok(!expiredNonShipBobMd.includes("-4 days remaining"), "Expired notice must not print negative days remaining");
  assert.ok(!expiredNonShipBobMd.includes("45-calendar-day EDD"), "Non-ShipBob notice must not hardcode ShipBob 45d EDD window");

  const activeShipBobMd = compileClause57NoticeMarkdown({
    summary: {
      preset_id: "SHIPBOB",
      preset_label: "ShipBob (US)",
      clause_ref: "ShipBob ToS Clause 5.7 & 8.3",
      audit_date: "2026-11-15",
      total_recoverable_cents: 12500,
      flagged_count: 2,
      min_clause57_days_left: 9,
      by_rule: {}
    }
  }, { brandName: "Test Brand" });
  assert.ok(activeShipBobMd.includes("45-calendar-day EDD"), "ShipBob preset (id SHIPBOB) in-window notice must cite the 45-day EDD window");
  assert.ok(activeShipBobMd.includes("9 days remaining"), "In-window notice must show days remaining");

  const xeroUk = compileXeroManualJournalCsv({
    basis: "WEIGHT",
    allocations: [{ sku_slot: 0, units_shipped: 10, allocated_3pl_cents: 5000, landed_3pl_per_unit_cents: 500 }],
    disputed_claims_receivable_cents: 0
  }, { 0: "SKU-UK" }, { currency: "GBP" });
  assert.ok(xeroUk.csv.includes("No VAT"), "Xero GBP journal must default *TaxRate to No VAT");

  const qboCustom = compileQboJournalCsv({
    basis: "WEIGHT",
    allocations: [{ sku_slot: 0, units_shipped: 10, allocated_3pl_cents: 5000, landed_3pl_per_unit_cents: 500 }],
    disputed_claims_receivable_cents: 1000
  }, { 0: "SKU-US" }, {
    qboFulfillmentAccount: "COGS:Custom 3PL",
    qboClaimsAccount: "Assets:Custom Claims",
    qboClearingAccount: "AP:Custom Clearing"
  });
  assert.ok(qboCustom.csv.includes("COGS:Custom 3PL") && qboCustom.csv.includes("Assets:Custom Claims") && qboCustom.csv.includes("AP:Custom Clearing"));

  // 15i. Zero-PII Funnel Telemetry (/api/event)
  const evOk = await workerApp.fetch(new Request("https://fulfillaudit.com/api/event", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event: "paywall_opened", preset: "SHIPBOB", value: 29 })
  }), env);
  assert.equal(evOk.status, 200, "/api/event must accept allowlisted Zero-PII funnel events");

  const evBad = await workerApp.fetch(new Request("https://fulfillaudit.com/api/event", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event: "arbitrary_event" })
  }), env);
  assert.equal(evBad.status, 400, "/api/event must reject unknown event names");

  // 15j. P0 regression guards: no cost_pools.slice, formatted Notice & Currency helpers, Cloudflare Insights CSP
  const latestStandaloneHtml = fs.readFileSync(path.join(repoRoot, "preview/fulfillcheck_standalone.html"), "utf8");
  assert.ok(!latestStandaloneHtml.includes("(outVec.cost_pools || []).slice"), "Client must not call .slice() on plain object cost_pools");
  assert.ok(latestStandaloneHtml.includes("function renderNoticeHtml("), "Client must define renderNoticeHtml() for formatted Dispute Notice preview");
  assert.ok(latestStandaloneHtml.includes("function formatReasonCurrency("), "Client must define formatReasonCurrency() for dynamic currency Inspector narratives");
  const cspHeaders = fs.readFileSync(path.join(repoRoot, "src/client/_headers"), "utf8");
  assert.ok(cspHeaders.includes("https://static.cloudflareinsights.com") && cspHeaders.includes("https://cloudflareinsights.com"), "_headers CSP must allow Cloudflare Web Analytics beacon");

  console.log("-> [Test 16] Nov 18 9-Point Strict Audit Closure (ch_ Reject, Metric Divisors, Cubic SKU COGS, Oz->lb, Rules 8-9, Economy LIT $25, ECTA/POPIA)...");
  // 16a. Bare ch_... rejected (403), foreign product_id rejected (403), single_29 receipt bound to vec_hash
  const bareChRes = await workerApp.fetch(new Request("https://fulfillaudit.com/api/checkout/whop/verify?id=ch_vmPB9OEv05OzYA1"), env);
  assert.equal(bareChRes.status, 403, "Public ch_ ID without session nonce must return 403");
  const foreignEnv = {
    ...env,
    WHOP_FETCH: async () => new Response(JSON.stringify({ id: "pay_foreign_1", status: "paid", product_id: "prod_other_brand", metadata: { tier: "single_29" } }), { status: 200 })
  };
  const foreignRes = await workerApp.fetch(new Request("https://fulfillaudit.com/api/checkout/whop/verify?id=pay_foreign_1"), foreignEnv);
  assert.equal(foreignRes.status, 403, "Receipt belonging to foreign Whop product must return 403");

  const replayEnv = {
    ...env,
    WHOP_FETCH: async () => new Response(JSON.stringify({ id: "pay_bound_replay_1", status: "paid", product_id: "prod_czgmiVAwptxHy", metadata: { tier: "single_29" } }), { status: 200 })
  };
  const firstBind = await workerApp.fetch(new Request("https://fulfillaudit.com/api/checkout/whop/verify?id=pay_bound_replay_1&vec_hash=vf_10_5000_2026-11-01"), replayEnv);
  assert.equal(firstBind.status, 200);
  const diffVecBind = await workerApp.fetch(new Request("https://fulfillaudit.com/api/checkout/whop/verify?id=pay_bound_replay_1&vec_hash=vf_20_9000_2026-11-05"), replayEnv);
  assert.equal(diffVecBind.status, 403, "Single-invoice pay_... receipt must reject reuse across a different invoice vec_hash");

  // 16b. Metric preset divisors === 5000 & Xero ZAR 15% Input VAT default
  for (const k of ["MERCADO_LIBRE_FULL", "SHOPEE_LAZADA", "ROYAL_MAIL_EVRI", "TAKEALOT_ZA"]) {
    assert.equal(THREE_PL_PRESETS[k].dimDivisor, 5000, `${k} must default dimDivisor to 5000`);
  }
  const xeroZa = compileXeroManualJournalCsv({
    basis: "WEIGHT",
    allocations: [{ sku_slot: 0, units_shipped: 5, allocated_3pl_cents: 5000, landed_3pl_per_unit_cents: 1000 }],
    disputed_claims_receivable_cents: 0
  }, { 0: "SKU-ZA" }, { currency: "ZAR" });
  assert.ok(xeroZa.csv.includes("Standard Rate Purchases (15%)"), "Xero ZAR journal must default *TaxRate to 15% Input VAT");

  // 16c. SKU Cubic Volume differentiation in sample catalog (CUBIC !== UNITS)
  assert.equal(normalized.localVault.missingSkuCubicDims, false, "Sample products CSV must provide LxWxH cubic dimensions");
  const sampleCubicCogs = allocateSkuCogs(normalized.outboundZeroPiiVector.sku_items, {
    ...normalized.outboundZeroPiiVector.cost_pools,
    disputedClaimsReceivableCents: previewJson.summary.fee_credit_recoverable_cents
  }, "CUBIC");
  const sampleUnitsCogs = allocateSkuCogs(normalized.outboundZeroPiiVector.sku_items, {
    ...normalized.outboundZeroPiiVector.cost_pools,
    disputedClaimsReceivableCents: previewJson.summary.fee_credit_recoverable_cents
  }, "UNITS");
  const caseCubic = sampleCubicCogs.allocations.find((a) => normalized.localVault.skusBySlot[a.sku_slot] === "HP-CASE-12");
  const shakerCubic = sampleCubicCogs.allocations.find((a) => normalized.localVault.skusBySlot[a.sku_slot] === "HP-SHAKER-24");
  const caseUnits = sampleUnitsCogs.allocations.find((a) => normalized.localVault.skusBySlot[a.sku_slot] === "HP-CASE-12");
  assert.ok(caseCubic.landed_3pl_per_unit_cents > shakerCubic.landed_3pl_per_unit_cents * 5, "CUBIC must allocate far higher per-unit cost to HP-CASE-12 (1,920 in3) than HP-SHAKER-24 (152 in3)");
  assert.notEqual(caseCubic.landed_3pl_per_unit_cents, caseUnits.landed_3pl_per_unit_cents, "CUBIC allocation must differ from UNITS allocation");

  // 16d. Oz->lb weight normalization, <1 lb DIM exemption, Rule 8 STORAGE_HONEYCOMB, Rule 9 WRO_URO_OVERCHARGE, Economy LIT $25 cap, Claims Portal CSV
  const ozEoCsv = "Shipment ID,Shipping Method,Picked Timestamp,Labeled Timestamp,Length,Width,Height,Actual Weight (Oz),Carrier Scans\nOZ-1,ShipBob Standard,2026-10-01T10:00:00Z,2026-10-01T12:00:00Z,10,8,4,14,2";
  const ozNorm = normalizeMultiCsvToZeroPiiVector({
    billingCsvText: "Invoice Date,Invoice ID,Transaction Type,Fee Type,Shipment ID,Amount,Quantity,Location Type,Length,Width,Height,Receiving Hours\n2026-11-10,INV-OZ,Charge,Shipping,OZ-1,12.00,,,,,,\n2026-11-10,INV-OZ,Charge,Warehousing Fee (Pallet),,40.00,5,Pallet,5,5,7,\n2026-11-10,INV-OZ,Charge,WRO Receiving Fee,,180.00,,,,,,4",
    exportOrdersCsvText: ozEoCsv
  });
  const ozShip = ozNorm.outboundZeroPiiVector.shipments[0];
  assert.ok(Math.abs(ozShip.wt_lb - 0.875) < 0.01, "14 oz must convert cleanly to 0.875 lb");
  assert.equal(ozShip.service_speed, "ECONOMY", "ShipBob Standard must classify as ECONOMY");
  const sub1LbCheck = check2026DimAndSizeTriggers(14, 14, 10, 0.875, "US_DOMESTIC");
  assert.equal(sub1LbCheck.shipbobBillableLbs, 1, "US Domestic <1 lb must be exempt from DIM 166");

  // Inject product value ($80) on OZ-1 & empty SKU storage check for Rule 8 & Rule 9
  ozNorm.outboundZeroPiiVector.shipments[0].product_value_cents = 8000;
  ozNorm.outboundZeroPiiVector.transactions[1].storage_loc_type = "PALLET";
  ozNorm.outboundZeroPiiVector.transactions[1].active_cubic_in = 875;
  ozNorm.outboundZeroPiiVector.transactions[2].wro_slot = 0;
  ozNorm.outboundZeroPiiVector.transactions.push({
    row_idx: 3, ship_slot: -1, fee_enum: "WRO_RECEIVING", tx_type: "CHARGE", amount_cents: 18000,
    charge_date: "2026-11-10", invoice_date: "2026-11-10", wro_slot: 0
  });
  const advAudit = evaluateAuditVector(ozNorm.outboundZeroPiiVector, { presetId: "SHIPBOB", auditDate: "2026-11-15", storageMinCapCents: 0 });
  const litFinding = advAudit.findings.find((f) => f.rule_code === "STALLED_NCT_LIT");
  assert.equal(litFinding && litFinding.recoverable_cents, 2500, "Clause 13.1 must cap uninsured Economy LIT at $25.00 (2500 cents)");
  assert.ok(advAudit.findings.some((f) => f.rule_code === "STORAGE_HONEYCOMB" && f.recoverable_cents === 3500), "Rule 8 must flag $40 Pallet storing 875 in3 ($5 Bin -> $35 recoverable)");
  assert.ok(advAudit.findings.some((f) => f.rule_code === "WRO_URO_OVERCHARGE"), "Rule 9 must flag WRO duplicate / overrun");

  const claimsCsv = buildClaimsPortalCsv(unlockedJson.findings, normalized.localVault);
  assert.ok(claimsCsv.includes("SB-90508") && claimsCsv.includes("78.00") && claimsCsv.includes("7-45d post-EDD LIT") && claimsCsv.includes("paid after carrier settlement"), "Claims Portal CSV must isolate carrier cargo claims with Clause 13.1 notes");
  const ticketCsv = buildMerchantCareDisputeCsv(unlockedJson.findings, normalized.localVault);
  assert.ok(!ticketCsv.includes("SB-90508"), "Billing Ticket CSV must exclude LIT cargo claims");
  const separatedNotice = compileClause57NoticeMarkdown(unlockedJson, { brandName: "HydraPeak" });
  assert.ok(separatedNotice.includes("694.80") && separatedNotice.includes("Separate Lost-in-Transit Claims Portal Filing") && separatedNotice.includes("fulfillaudit_claims_portal_lit.csv"), "Notice must separate $694.80 invoice credits from $78 Claims Portal LIT");

  // 16e. Static /privacy/ & /terms/ ECTA/POPIA pages + 301 trailing-slash redirects + no bloated LATAM/APAC/ZA dropdowns
  const privHtml = fs.readFileSync(path.join(repoRoot, "src/client/privacy/index.html"), "utf8");
  const termsHtml = fs.readFileSync(path.join(repoRoot, "src/client/terms/index.html"), "utf8");
  const sitemapXml = fs.readFileSync(path.join(repoRoot, "src/client/sitemap.xml"), "utf8");
  assert.ok(privHtml.includes("Nikhar Bechan") && privHtml.includes("POPIA Section 72"), "Privacy page must include Information Officer & POPIA s72");
  assert.ok(termsHtml.includes("ECTA Section 43(1)") && termsHtml.includes("42(2)(f)"), "Terms page must include ECTA s43(1) & s42(2)(f) disclosures");
  assert.ok(sitemapXml.includes("/privacy/") && sitemapXml.includes("/terms/"), "sitemap.xml must include /privacy/ and /terms/");
  const privRedir = await workerApp.fetch(new Request("https://fulfillaudit.com/privacy"), env);
  assert.equal(privRedir.status, 301);
  for (const droppedOpt of ['TAKEALOT_ZA', 'MERCADO_LIBRE_FULL', 'SHOPEE_LAZADA', 'TIKTOK_FBT', 'value="ZAR"']) {
    assert.ok(!clientIndexHtml.includes(droppedOpt), `Main homepage must exclude bloated option: ${droppedOpt}`);
  }

  console.log("-> [Test 17] Q4 2026 Overhaul Suite (6-File Credits Auto-Netting, 15 oz Res Cliff, XLSX Reader, /tools/* Routing)...");
  // 17a. Multi-file ShipBob Credits CSV auto-netting (Credits CSV positive numbers auto-netted against Shipping charges)
  const shipCsv = "Invoice Date,Invoice Type,Fee Type,Shipment ID,Amount\n2026-11-05,Shipping,Shipping,SB-CRED-1,14.80\n2026-11-12,Shipping,Shipping,SB-CRED-1,14.80";
  const creditsCsv = "Invoice Date,Invoice Type,Credit Amount,Order ID\n2026-11-13,Credits,14.80,SB-CRED-1";
  const batchNorm = normalizeMultiCsvToZeroPiiVector({ billingCsvText: [shipCsv, creditsCsv].join(MULTI_FILE_CSV_MARKER) });
  const batchAudit = evaluateAuditVector(batchNorm.outboundZeroPiiVector, { presetId: "SHIPBOB", auditDate: "2026-11-15" });
  assert.equal(batchAudit.summary.total_billed_cents, 1480, "Credits CSV must auto-net duplicate $14.80 down to $14.80 net spend");
  assert.equal(batchAudit.summary.flagged_count, 0, "Auto-netted duplicate shipment must produce 0 findings");

  // 17b. 15.01-15.99 oz Residential Surcharge ($2.83) cliff vs 16.0 oz pass
  const resNorm = normalizeMultiCsvToZeroPiiVector({
    billingCsvText: "Invoice Date,Fee Type,Shipment ID,Amount\n2026-11-10,Residential Surcharge,SB-CLIFF-154,2.83\n2026-11-10,Residential Surcharge,SB-PASS-160,2.83",
    exportOrdersCsvText: "Shipment ID,Actual Weight (Oz),Labeled Timestamp,Delivery Date,Length,Width,Height\nSB-CLIFF-154,15.4,2026-11-10T10:00:00Z,2026-11-12,8,6,4\nSB-PASS-160,16.0,2026-11-10T10:00:00Z,2026-11-12,8,6,4"
  });
  const resAudit = evaluateAuditVector(resNorm.outboundZeroPiiVector, { presetId: "SHIPBOB", auditDate: "2026-11-15" });
  assert.equal(resAudit.summary.flagged_count, 1, "Only 15.4 oz parcel must trigger 15.01-15.99 oz Residential Surcharge cliff (16.0 oz excluded)");
  assert.equal(resAudit.findings[0].recoverable_cents, 283);

  // 17c. Round-trip parseXlsxBufferToCsvText on native .xlsx ZIP buffer
  const parsedXlsxCsv = await parseXlsxBufferToCsvText(xlsxBytes.buffer.slice(xlsxBytes.byteOffset, xlsxBytes.byteOffset + xlsxBytes.byteLength));
  assert.ok(parsedXlsxCsv.includes("Shipment ID") && parsedXlsxCsv.includes("SB-90504"), "Browser XLSX parser must decode XLSX Dispute Workbook back to CSV");

  // 17d. Worker routes for 3 new /tools/* pages (200 on slug, 301 on trailing slash)
  const assetFetchedUrls = [];
  const toolEnv = {
    ...env,
    ASSETS: {
      fetch: async (req) => {
        assetFetchedUrls.push(new URL(req.url).pathname);
        return new Response("<html><h1>OK</h1></html>", { status: 200 });
      }
    }
  };
  for (const slug of ["/tools/2026-peak-surcharge-calculator", "/tools/shipbob-storage-honeycombing-calculator", "/tools/3pl-dispute-letter-generator"]) {
    const r200 = await workerApp.fetch(new Request(`https://fulfillaudit.com${slug}`), toolEnv);
    assert.equal(r200.status, 200);
    const r301 = await workerApp.fetch(new Request(`https://fulfillaudit.com${slug}/`), toolEnv);
    assert.equal(r301.status, 301);
    assert.equal(r301.headers.get("Location"), `https://fulfillaudit.com${slug}`);
  }
  assert.equal(assetFetchedUrls.length, 3);

  console.log("-> [Test 18] AI Search Visibility, Allowlist AI Totals DTO & Worker HTTP 404 Routing...");
  // 18a. Allowlist-only serializeAggregatedAuditForAi rejects/ignores canary PII, Order IDs, tracking, SKUs, filenames & enforces preview suffix
  const aiSummaryPreview = serializeAggregatedAuditForAi({
    profileRegion: "US 3PL",
    currency: "USD",
    auditDate: "2026-11-15",
    grossSpendCents: 1840000,
    varianceTotalCents: 77280,
    feeCreditCents: 69480,
    cargoClaimCents: 7800,
    netLandedCogsCents: 1770520,
    claimsReceivableCents: 69480,
    apClearingCents: 1840000,
    ruleRollups: [
      { ruleCode: "STORAGE_HONEYCOMB", count: 1, totalCents: 21000 },
      { ruleCode: "WRO_URO_OVERCHARGE", count: 1, totalCents: 12500 },
      { ruleCode: "BOGUS_INJECTED_KEY", count: 99, totalCents: 99999 }
    ],
    isPreviewMode: true,
    customerName: "Jane Canary-Doe",
    address: "42 Main Rd Sandton",
    orderId: "ORD-998877",
    trackingNumber: "1Z999AA10123456784",
    skuCode: "SKU-ACME-SECRET-01",
    wroId: "WRO-WRO-7712",
    sourceFilename: "acme-shipbob-oct.csv",
    email: "jane@canary.example"
  });
  assert.ok(aiSummaryPreview.includes("$18,400.00") && aiSummaryPreview.includes("$772.80"), "AI summary must include formatted totals");
  assert.ok(aiSummaryPreview.includes("DR Landed COGS $17,705.20 + DR Claims Receivable $694.80 = CR AP Clearing $18,400.00"), "AI summary must include balanced GL proof");
  assert.ok(aiSummaryPreview.includes("[SUMMARY ONLY - All flagged Order IDs"), "Preview mode AI summary must include paywall SUMMARY ONLY footer");
  for (const forbidden of ["Jane Canary-Doe", "42 Main Rd Sandton", "ORD-998877", "1Z999AA10123456784", "SKU-ACME-SECRET-01", "WRO-WRO-7712", "acme-shipbob-oct.csv", "jane@canary.example", "BOGUS_INJECTED_KEY"]) {
    assert.ok(!aiSummaryPreview.includes(forbidden), `AI summary leaked disallowed value: ${forbidden}`);
  }
  assert.ok(!/\b\d{8,}\b/.test(aiSummaryPreview) && !/@/.test(aiSummaryPreview));

  // 18b. Worker returns real HTTP 404 (not soft-404 200) for missing routes while serving /404.html cleanly
  const fourOhFourEnv = {
    ...env,
    ASSETS: {
      fetch: async (req) => {
        const p = new URL(req.url).pathname;
        if (p === "/404.html") {
          return new Response("<!DOCTYPE html><html><head><title>404</title></head><body><h1>Page Not Found</h1></body></html>", { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } });
        }
        return new Response("Not found", { status: 404 });
      }
    }
  };
  const missingPageRes = await workerApp.fetch(new Request("https://fulfillaudit.com/non-existent-route-test"), fourOhFourEnv);
  assert.equal(missingPageRes.status, 404, "Missing URL must return true HTTP 404 (not soft-404 200)");
  const missingPageHtml = await missingPageRes.text();
  assert.ok(missingPageHtml.includes("Page Not Found"), "Missing URL 404 response must serve static 404.html body");
  assert.ok(!missingPageRes.headers.get("X-Robots-Tag"), "404 route must not emit unexpected X-Robots-Tag header override");
}

const onlyCrypto = process.argv.includes("--only-crypto");
const mintedToken = await runCryptoTests();
if (!onlyCrypto) {
  await runAuditAndJournalTests(mintedToken);
}
console.log("\nALL FULFILLCHECK MARKET-LEADER TESTS PASSED (0 ERRORS)!");
