# FulfillAudit (FulfillCheck) — Zero-PII 3PL Invoice Auditor & Landed-COGS Subledger

**Live Platform:** [https://fulfillaudit.com](https://fulfillaudit.com)

FulfillAudit is a zero-`node_modules` Cloudflare Workers web application for e-commerce brands, 3PL operations teams, and bookkeepers. It audits Shopify and 3PL/ShipBob shipping invoices against 2026 carrier billing rules in browser RAM—never uploading customer PII—and exports native `.xlsx` claim packs alongside balanced QuickBooks Online and Xero Landed-COGS journals.

---

## Key Engineering Highlights

- **100% Browser-Local Zero-PII Architecture (`src/client/csv-normalizer.js`, `src/shared/constants-2026.js`)**
  - Strips all customer PII (`customer_name`, `email`, `shipping_address*`, `phone`, `tax_id`, etc.) in client memory before any scoring or export step.
  - Enforces server-side PII rejection (`ERR_PII_DETECTED`) if forbidden fields or email patterns appear in API payloads.
- **Deterministic Multi-3PL & 2026 Carrier Rule Engine (`src/shared/`, `tests/test_worker_and_rules.mjs`)**
  - Evaluates 9 deterministic billing & reconciliation rules: US Domestic `÷ 166` vs erroneous `÷ 139` DIM divisor checks, Metric `÷ 5,000` / `÷ 4,000` / `÷ 6,000` divisors, cubic thresholds (`10,368 in³` AHS / `17,280 in³` Oversize), 2026 UPS/FedEx peak surcharge windows, ShipBob `15.01–15.99 oz` residential cliffs, and multi-CSV credit auto-netting.
  - Integer-cent arithmetic benchmarked at 50,000-row volume and 250-run property-based fuzzing.
- **Native OOXML `.xlsx` & Balanced ERP Journals**
  - Zero-dependency `.xlsx` compiler with live Excel formulas, multi-currency formatting (`USD`, `GBP`, `EUR`, `AUD`, `CAD`, `MXN`, `BRL`, `ZAR`), and CWE-1236 formula-injection sanitization.
  - Balanced `Debits === Credits` QuickBooks Online & Xero Landed-COGS + Claims Receivable CSV exports.
- **Hardened Cloudflare Worker & Whop Billing (`src/worker/index.js`, `wrangler.toml`)**
  - Standard Webhooks verification (`ws_` / `whsec_` HMAC-SHA256 with `300s` replay protection), fail-closed secret guards, SSRF/redirect validation, strict CSP/HSTS headers, and Analytics Engine telemetry.

---

## Tech Stack

- **Runtime & Edge:** Cloudflare Workers (`wrangler.toml`), Cloudflare Workers Static Assets (`run_worker_first = ["/*"]`), Analytics Engine
- **Frontend:** Modular Vanilla ES6 (`src/client/`), Custom CSS, zero runtime `node_modules`
- **Payments:** Whop Checkout & Standard Webhooks (`$29` Single Audit w/ `AUDIT29CREDIT`, `$99/mo` Brand, `$199/mo` Agency)
- **Testing:** Built-in Node.js test runner (`18` automated security, billing, math, fuzzing, and Worker test suites)

---

## Local Development & Testing

```bash
# Build client bundle and run all 18 test suites
npm test

# Generate Q4 sample CSV fixtures
npm run fixtures

# Start local Cloudflare Worker dev server
npm run dev
```

*(Production secrets and `.dev.vars` are excluded from version control.)*
