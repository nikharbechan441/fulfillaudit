/**
 * FulfillAudit — Stateless Web Crypto Standard Webhooks Verifier & HMAC Receipt Tokens
 * Supports Whop (`ws_...` and `whsec_<base64>` Standard Webhooks).
 */

const encoder = new TextEncoder();
let cachedSubtle = null;

async function getSubtleCrypto() {
  if (cachedSubtle) return cachedSubtle;
  if (globalThis.crypto && globalThis.crypto.subtle) {
    cachedSubtle = globalThis.crypto.subtle;
    return cachedSubtle;
  }
  const nodeCrypto = await import("node:crypto");
  cachedSubtle = nodeCrypto.webcrypto.subtle;
  return cachedSubtle;
}

function base64ToBytes(b64) {
  const normalized = b64.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (normalized.length % 4)) % 4;
  const padded = normalized + "=".repeat(padLen);
  const bin = atob(padded);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function bytesToBase64(bytes) {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function bytesToBase64Url(bytes) {
  return bytesToBase64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

export function timingSafeEqualStrings(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const aBytes = encoder.encode(a);
  const bBytes = encoder.encode(b);
  const maxLen = Math.max(aBytes.length, bBytes.length, 1);
  let diff = aBytes.length ^ bBytes.length;
  for (let i = 0; i < maxLen; i++) {
    const av = i < aBytes.length ? aBytes[i] : 0;
    const bv = i < bBytes.length ? bBytes[i] : 0;
    diff |= av ^ bv;
  }
  return diff === 0;
}

async function computeHmacBytes(algorithm, rawKeyBytes, messageString) {
  const subtle = await getSubtleCrypto();
  const cryptoKey = await subtle.importKey(
    "raw",
    rawKeyBytes,
    { name: "HMAC", hash: algorithm },
    false,
    ["sign"]
  );
  const sigBuf = await subtle.sign("HMAC", cryptoKey, encoder.encode(messageString));
  return new Uint8Array(sigBuf);
}

/**
 * Verifies Standard Webhooks signature (`HMAC-SHA256`) used by Whop:
 * Headers: webhook-id, webhook-timestamp, webhook-signature ("v1,<base64_sig>")
 * Secret: "ws_..." (UTF-8 key) or "whsec_<base64_encoded_key>"
 */
export async function verifyStandardWebhook(
  rawBody,
  headersObj,
  webhookSecret,
  provider = "whop",
  nowEpochSec = Math.floor(Date.now() / 1000)
) {
  const getHeader = (k) => {
    if (typeof headersObj.get === "function") return headersObj.get(k) || "";
    return headersObj[k] || headersObj[k.toLowerCase()] || "";
  };

  const webhookId = getHeader("webhook-id");
  const webhookTs = getHeader("webhook-timestamp");
  const webhookSigHeader = getHeader("webhook-signature");

  if (!webhookId || !webhookTs || !webhookSigHeader || !webhookSecret) {
    return { valid: false, reason: "MISSING_WEBHOOK_HEADERS_OR_SECRET" };
  }

  const tsNum = Number(webhookTs);
  if (!Number.isFinite(tsNum) || Math.abs(nowEpochSec - tsNum) > 300) {
    return { valid: false, reason: "STALE_WEBHOOK_TIMESTAMP" };
  }

  let keyBytes;
  if (webhookSecret.startsWith("ws_")) {
    keyBytes = encoder.encode(webhookSecret);
  } else {
    const strippedSecret = webhookSecret.startsWith("whsec_")
      ? webhookSecret.slice(6)
      : webhookSecret;

    try {
      keyBytes = base64ToBytes(strippedSecret);
    } catch {
      return { valid: false, reason: "INVALID_BASE64_WEBHOOK_SECRET" };
    }
  }

  const signedContent = `${webhookId}.${webhookTs}.${rawBody}`;
  const macBytes = await computeHmacBytes("SHA-256", keyBytes, signedContent);
  const expectedB64 = bytesToBase64(macBytes);

  const candidates = webhookSigHeader.split(/\s+/).map((s) => s.trim()).filter(Boolean);
  for (const entry of candidates) {
    const commaIdx = entry.indexOf(",");
    if (commaIdx === -1) continue;
    const version = entry.slice(0, commaIdx);
    const sigVal = entry.slice(commaIdx + 1);
    if (version === "v1" && timingSafeEqualStrings(sigVal, expectedB64)) {
      return { valid: true, provider, webhookId };
    }
  }

  return { valid: false, reason: "WEBHOOK_SIGNATURE_MISMATCH" };
}

export async function verifyWhopWebhook(rawBody, headersObj, secret, nowEpochSec) {
  return verifyStandardWebhook(rawBody, headersObj, secret, "whop", nowEpochSec);
}

export async function issueUnlockToken(claims, hmacSecret, ttlSeconds = 86400 * 35) {
  const nowSec = Math.floor(Date.now() / 1000);
  const fullClaims = {
    iss: "fulfillcheck-edge",
    iat: nowSec,
    exp: nowSec + ttlSeconds,
    tier: claims.tier || "single_29",
    ref: claims.ref || "receipt",
    ...claims
  };
  const payloadBytes = encoder.encode(JSON.stringify(fullClaims));
  const payloadB64 = bytesToBase64Url(payloadBytes);
  const sigBytes = await computeHmacBytes("SHA-256", encoder.encode(hmacSecret), `cl_tok.${payloadB64}`);
  const sigB64 = bytesToBase64Url(sigBytes);
  return `cl_tok.${payloadB64}.${sigB64}`;
}

export async function verifyUnlockToken(token, hmacSecret, nowEpochSec = Math.floor(Date.now() / 1000)) {
  if (typeof token !== "string" || !token.startsWith("cl_tok.") || !hmacSecret) {
    return { valid: false, reason: "MALFORMED_TOKEN" };
  }
  const segments = token.split(".");
  if (segments.length !== 3) {
    return { valid: false, reason: "INVALID_TOKEN_SEGMENTS" };
  }
  const [, payloadB64, providedSigB64] = segments;
  const expectedSigBytes = await computeHmacBytes("SHA-256", encoder.encode(hmacSecret), `cl_tok.${payloadB64}`);
  const expectedSigB64 = bytesToBase64Url(expectedSigBytes);

  if (!timingSafeEqualStrings(providedSigB64, expectedSigB64)) {
    return { valid: false, reason: "TOKEN_SIGNATURE_INVALID" };
  }

  try {
    const jsonStr = new TextDecoder().decode(base64ToBytes(payloadB64));
    const claims = JSON.parse(jsonStr);
    if (!claims.exp || nowEpochSec > Number(claims.exp)) {
      return { valid: false, reason: "TOKEN_EXPIRED" };
    }
    return { valid: true, claims };
  } catch {
    return { valid: false, reason: "TOKEN_PAYLOAD_CORRUPT" };
  }
}
