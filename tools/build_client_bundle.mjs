/**
 * FulfillAudit — Deterministic 100% Client-Side Bundle & Standalone HTML Builder
 * Zero npm dependencies; writes UTF-8 (no BOM) files cleanly.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");

function stripModuleSyntax(src) {
  return src
    .replace(/^\s*import\s+[\s\S]*?from\s+["'][^"']+["'];?\s*\r?\n?/gm, "")
    .replace(/^export\s+(?=(?:async\s+function|function|const|let|var)\s)/gm, "")
    .trim();
}

const constantsSrc = stripModuleSyntax(fs.readFileSync(path.join(repoRoot, "src/shared/constants-2026.js"), "utf8"));
const normalizerSrc = stripModuleSyntax(fs.readFileSync(path.join(repoRoot, "src/client/csv-normalizer.js"), "utf8"));
const auditEngineRaw = fs.readFileSync(path.join(repoRoot, "src/worker/audit-engine.js"), "utf8");
const auditEngineFullSrc = stripModuleSyntax(auditEngineRaw);
const compilersSrc = stripModuleSyntax(fs.readFileSync(path.join(repoRoot, "src/worker/compilers.js"), "utf8"));
const xlsxSrc = stripModuleSyntax(fs.readFileSync(path.join(repoRoot, "src/worker/xlsx-compiler.js"), "utf8"));

const sampleFixtures = {
  billing: fs.readFileSync(path.join(repoRoot, "fixtures/shipbob_transactions_q4_2026.csv"), "utf8").replace(/\r\n/g, "\n"),
  exportOrders: fs.readFileSync(path.join(repoRoot, "fixtures/shipbob_export_orders_q4_2026.csv"), "utf8").replace(/\r\n/g, "\n"),
  shopifyOrders: fs.readFileSync(path.join(repoRoot, "fixtures/shopify_orders_q4_2026.csv"), "utf8").replace(/\r\n/g, "\n"),
  shopifyProducts: fs.readFileSync(path.join(repoRoot, "fixtures/shopify_products_q4_2026.csv"), "utf8").replace(/\r\n/g, "\n")
};
const sampleFixturesSrc = `const SAMPLE_FIXTURES = ${JSON.stringify(sampleFixtures)};`;

const coreBody = [constantsSrc, normalizerSrc, auditEngineFullSrc, compilersSrc, xlsxSrc, sampleFixturesSrc].join("\n\n");
const exportLine =
  "export { SHIPBOB_SLA_CLOCKS, AUDIT_RULE_META, THREE_PL_PRESETS, CURRENCY_CONFIGS, PEAK_WINDOWS_2026, SIZE_WEIGHT_THRESHOLDS_2026, MULTI_FILE_CSV_MARKER, SAMPLE_FIXTURES, detectCsvHeaders, check2026DimAndSizeTriggers, checkMetricDimAndSizeTriggers, normalizeMultiCsvToZeroPiiVector, parseXlsxBufferToCsvText, evaluateAuditVector, allocateSkuCogs, buildMerchantCareDisputeCsv, buildClaimsPortalCsv, compileQboJournalCsv, compileXeroManualJournalCsv, compileClause57NoticeMarkdown, serializeAggregatedAuditForAi, compileDisputeXlsxBytes };";

const vendorCoreOut =
  "// Auto-bundled 100% client-side engine & single-source sample fixtures for Cloudflare Workers Static Assets (`./src/client`)\n\n" +
  coreBody +
  "\n\n" +
  exportLine +
  "\n";

const vendorCorePath = path.join(repoRoot, "src/client/vendor-core.js");
fs.writeFileSync(vendorCorePath, vendorCoreOut, { encoding: "utf8" });

// Offline single-file standalone preview uses exact same client-side engine
const indexHtml = fs.readFileSync(path.join(repoRoot, "src/client/index.html"), "utf8");
const stylesCss = fs.readFileSync(path.join(repoRoot, "src/client/styles.css"), "utf8").trim();
const appJsRaw = fs.readFileSync(path.join(repoRoot, "src/client/app.js"), "utf8");
const appJsWithoutImports = stripModuleSyntax(appJsRaw);

if (indexHtml.includes("cdn.tailwindcss.com")) {
  throw new Error("Unexpected cdn.tailwindcss.com reference found in src/client/index.html");
}

const styleTagNeedle = '<link rel="stylesheet" href="./styles.css" />';
const scriptTagNeedle = '<script type="module" src="./app.js"></script>';

if (!indexHtml.includes(styleTagNeedle) || !indexHtml.includes(scriptTagNeedle)) {
  throw new Error("Expected stylesheet or module script placeholder missing in src/client/index.html");
}

let standaloneHtml = indexHtml.replace(styleTagNeedle, () => `<style>\n${stylesCss}\n  </style>`);
standaloneHtml = standaloneHtml.replace(
  scriptTagNeedle,
  () => `<script>\n${coreBody}\n\n${appJsWithoutImports}\n  </script>`
);

if (standaloneHtml.includes("cdn.tailwindcss.com")) {
  throw new Error("Standalone HTML still contains cdn.tailwindcss.com");
}

const standalonePath = path.join(repoRoot, "preview/fulfillcheck_standalone.html");
fs.writeFileSync(standalonePath, standaloneHtml, { encoding: "utf8" });

console.log("[Bundle] Built 100% client-side src/client/vendor-core.js and preview/fulfillcheck_standalone.html (UTF-8 no-BOM).");
