import { SHIPBOB_SLA_CLOCKS, AUDIT_RULE_META, THREE_PL_PRESETS, CURRENCY_CONFIGS, MULTI_FILE_CSV_MARKER, SAMPLE_FIXTURES, detectCsvHeaders, checkMetricDimAndSizeTriggers, normalizeMultiCsvToZeroPiiVector, parseXlsxBufferToCsvText, evaluateAuditVector, allocateSkuCogs, buildMerchantCareDisputeCsv, buildClaimsPortalCsv, compileQboJournalCsv, compileXeroManualJournalCsv, compileClause57NoticeMarkdown, serializeAggregatedAuditForAi, compileDisputeXlsxBytes } from "./vendor-core.js";

const appState = {
  billingText: SAMPLE_FIXTURES.billing,
  exportOrdersText: SAMPLE_FIXTURES.exportOrders,
  shopifyOrdersText: SAMPLE_FIXTURES.shopifyOrders,
  shopifyProductsText: SAMPLE_FIXTURES.shopifyProducts,
  isSampleDataset: true,
  presetId: "SHIPBOB",
  cogsBasis: "WEIGHT",
  currency: "USD",
  unitSystem: "imperial",
  calcMetric: false,
  columnMap: {},
  unlockToken: "",
  isUnlocked: false,
  activeBrandSlot: 1,
  userEditedAuditDate: false,
  userEditedStorageCap: false,
  normalized: null,
  auditResult: null,
  cogsResult: null,
  qboExport: null,
  xeroExport: null,
  noticeMd: "",
  cursorIdx: 0,
  activeTab: "audit"
};

let toastTimer = null;
function showToast(msg) {
  const banner = document.getElementById("toastBanner");
  document.getElementById("toastText").textContent = msg;
  banner.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => banner.classList.add("hidden"), 3200);
}

const MAX_CLIENT_CSV_BYTES = 15 * 1024 * 1024;
function readFileAsText(file) {
  return new Promise((resolve, reject) => {
    if (file.size > MAX_CLIENT_CSV_BYTES) {
      showToast("CSV exceeds 15 MB browser safety limit. Split by month and retry.");
      reject(new Error("CSV file exceeds 15 MB limit."));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "");
      if (text.includes("\u0000")) {
        showToast("Binary file detected. Please upload a plain UTF-8 CSV export.");
        reject(new Error("Binary file rejected."));
        return;
      }
      resolve(text);
    };
    reader.onerror = () => reject(new Error("Failed to read CSV file."));
    reader.readAsText(file);
  });
}

function triggerDownload(filename, content, mime = "text/csv;charset=utf-8") {
  const blob = content instanceof Uint8Array
    ? new Blob([content], { type: mime })
    : new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function copyTextSafe(str, label) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(str).then(() => showToast(label)).catch(() => fallbackCopy(str, label));
  } else {
    fallbackCopy(str, label);
  }
}
function fallbackCopy(str, label) {
  const ta = document.createElement("textarea");
  ta.value = str;
  document.body.appendChild(ta);
  ta.select();
  document.execCommand("copy");
  document.body.removeChild(ta);
  showToast(label);
}


function escapeHtml(val) {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isTrustedCheckoutUrl(rawUrl) {
  try {
    const parsed = new URL(String(rawUrl || ""));
    if (parsed.protocol !== "https:") return false;
    const h = parsed.hostname.toLowerCase();
    return h === "whop.com" || h.endsWith(".whop.com");
  } catch (_e) {
    return false;
  }
}

function fmtUsdCents(cents) {
  const cur = (typeof CURRENCY_CONFIGS !== "undefined" && CURRENCY_CONFIGS[appState.currency]) || { symbol: "$", locale: "en-US" };
  return cur.symbol + (Math.round(Number(cents) || 0) / 100).toLocaleString(cur.locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function computeClientVecHash(vector = {}) {
  const txs = Array.isArray(vector.transactions) ? vector.transactions : [];
  const totalCents = txs.reduce((acc, t) => acc + Math.round(Number(t.amount_cents) || 0), 0);
  const firstDate = (txs[0] && (txs[0].invoice_date || txs[0].charge_date)) || "none";
  return `vf_${txs.length}_${totalCents}_${firstDate}`;
}

function getJournalOpts() {
  const val = (id) => {
    const el = document.getElementById(id);
    return el && typeof el.value === "string" ? el.value.trim() : "";
  };
  const auditEl = document.getElementById("auditDateInput");
  const opts = { currency: appState.currency, auditDate: (auditEl && auditEl.value) || "" };
  if (val("qboAcctCogs")) opts.qboFulfillmentAccount = val("qboAcctCogs");
  if (val("qboAcctClaims")) opts.qboClaimsAccount = val("qboAcctClaims");
  if (val("qboAcctClearing")) opts.qboClearingAccount = val("qboAcctClearing");
  if (val("xeroCodeCogs")) opts.coaFulfillment = val("xeroCodeCogs");
  if (val("xeroCodeClaims")) opts.coaClaimsAsset = val("xeroCodeClaims");
  if (val("xeroCodeClearing")) opts.coaClearing = val("xeroCodeClearing");
  if (val("xeroTaxRateInput")) opts.xeroTaxRate = val("xeroTaxRateInput");
  return opts;
}

function formatReasonCurrency(reasonStr) {
  const cur = (typeof CURRENCY_CONFIGS !== "undefined" && CURRENCY_CONFIGS[appState.currency]) || { symbol: "$", locale: "en-US" };
  return String(reasonStr || "")
    .replace(/`/g, "")
    .replace(/\$(\d[\d,]*(?:\.\d{2})?)/g, (match, numStr) => {
      const n = parseFloat(String(numStr).replace(/,/g, ""));
      if (!Number.isFinite(n)) return match;
      const hasDecimals = numStr.includes(".");
      return cur.symbol + n.toLocaleString(cur.locale, {
        minimumFractionDigits: hasDecimals ? 2 : 0,
        maximumFractionDigits: hasDecimals ? 2 : 0
      });
    });
}

function renderInlineNoticeMd(rawText) {
  let html = escapeHtml(rawText || "");
  html = html.replace(/`([^`]+)`/g, '<code class="tabular font-semibold text-[#0B0F17]">$1</code>');
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong class="font-semibold text-[#0B0F17]">$1</strong>');
  html = html.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  return html;
}

function renderNoticeHtml(mdText) {
  const lines = String(mdText || "").split(/\r?\n/);
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trimEnd();
    if (!line.trim()) {
      i += 1;
      continue;
    }
    if (line.startsWith("# ")) {
      out.push(`<h3 class="text-base font-bold text-[#0B0F17] border-b border-[#E4E7EC] pb-2">${renderInlineNoticeMd(line.slice(2))}</h3>`);
      i += 1;
    } else if (line.startsWith("## ")) {
      out.push(`<h4 class="text-sm font-bold text-[#0B0F17] mt-2">${renderInlineNoticeMd(line.slice(3))}</h4>`);
      i += 1;
    } else if (line.startsWith("> ")) {
      out.push(`<div class="rounded-lg border border-[#E4E7EC] bg-[#FAFAFC] p-3 text-xs text-[#475467]">${renderInlineNoticeMd(line.slice(2))}</div>`);
      i += 1;
    } else if (line.startsWith("|")) {
      const tableLines = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        tableLines.push(lines[i].trim());
        i += 1;
      }
      const parseCells = (rowStr) => rowStr.replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
      if (tableLines.length >= 2) {
        const headers = parseCells(tableLines[0]);
        const aligns = parseCells(tableLines[1]);
        const bodyRows = tableLines.slice(2).map(parseCells);
        const ths = headers.map((h, idx) => {
          const isRight = (aligns[idx] || "").endsWith(":");
          return `<th class="py-2 px-3 font-semibold ${isRight ? "text-right" : "text-left"}">${renderInlineNoticeMd(h)}</th>`;
        }).join("");
        const trs = bodyRows.map((cells) => {
          const tds = cells.map((c, idx) => {
            const isRight = (aligns[idx] || "").endsWith(":");
            return `<td class="py-2 px-3 ${isRight ? "text-right tabular" : "text-left"}">${renderInlineNoticeMd(c)}</td>`;
          }).join("");
          return `<tr>${tds}</tr>`;
        }).join("");
        out.push(`<div class="overflow-x-auto border border-[#E4E7EC] rounded-lg mt-2 mb-2"><table class="w-full text-xs"><thead class="bg-[#F2F4F7] text-[#475467] border-b border-[#E4E7EC]"><tr>${ths}</tr></thead><tbody class="divide-y divide-[#E4E7EC]">${trs}</tbody></table></div>`);
      }
    } else if (/^\[LOCKED PREVIEW/i.test(line.trim())) {
      out.push(`<div class="rounded-lg border border-[#E4E7EC] bg-[#FFFAEB] p-3 text-xs font-semibold text-[#B54708]">${renderInlineNoticeMd(line.replace(/^\[|\]$/g, ""))}</div>`);
      i += 1;
    } else {
      out.push(`<p class="text-xs text-[#475467] leading-relaxed">${renderInlineNoticeMd(line)}</p>`);
      i += 1;
    }
  }
  return out.join("");
}

function convertSampleExportOrdersToMetric(imperialCsv) {
  const lines = String(imperialCsv || "").split(/\r?\n/);
  if (lines.length <= 1) return imperialCsv;
  const out = [lines[0]];
  for (let i = 1; i < lines.length; i++) {
    if (!lines[i]) continue;
    const cols = lines[i].split(",");
    if (cols.length >= 17) {
      for (const idx of [13, 14, 15]) {
        const v = Number(cols[idx]);
        if (Number.isFinite(v) && v > 0) cols[idx] = (v * 2.54).toFixed(1);
      }
      const wt = Number(cols[16]);
      if (Number.isFinite(wt) && wt > 0) cols[16] = (wt / 2.20462).toFixed(2);
    }
    out.push(cols.join(","));
  }
  return out.join("\n");
}

function syncCurrencyAndPresetLabels() {
  const cur = (typeof CURRENCY_CONFIGS !== "undefined" && CURRENCY_CONFIGS[appState.currency]) || CURRENCY_CONFIGS.USD;
  const preset = (typeof THREE_PL_PRESETS !== "undefined" && THREE_PL_PRESETS[appState.presetId]) || THREE_PL_PRESETS.SHIPBOB;
  const isShipBob = preset.id === "SHIPBOB";
  const lblPick = document.getElementById("lblOverridePickRate");
  const lblStor = document.getElementById("lblOverrideStorageCap");
  const kpiSla = document.getElementById("kpiSlaLabel");
  const pwCurNote = document.getElementById("pwCurrencyNote");
  if (lblPick) lblPick.textContent = `Extra Pick (${cur.symbol})`;
  if (lblStor) lblStor.textContent = `Storage Cap (${cur.symbol}/mo, MSA, 0=off)`;
  if (kpiSla) kpiSla.textContent = isShipBob ? "Clause 5.7 Filing Window" : "30d Dispute Window";
  if (pwCurNote) {
    if (cur.code !== "USD") {
      pwCurNote.textContent = `Report currency is ${cur.code} (${cur.symbol}); Whop checkout settles in USD ($29 / $99 / $199).`;
      pwCurNote.classList.remove("hidden");
    } else {
      pwCurNote.textContent = "";
      pwCurNote.classList.add("hidden");
    }
  }
}

function buildLockedNoticePreview(summary, brandName, currencyCode, proofRows = [], rowsByIdx = {}) {
  const cur = (typeof CURRENCY_CONFIGS !== "undefined" && CURRENCY_CONFIGS[currencyCode]) || CURRENCY_CONFIGS.USD;
  const prevCur = appState.currency;
  appState.currency = currencyCode || appState.currency;
  const s = summary || {};
  const isShipBob = !s.preset_id || s.preset_id === "SHIPBOB";
  const clauseTitle = s.clause_ref || (isShipBob ? "ShipBob ToS Clause 5.7 & 8.3" : "3PL Service Agreement");
  const feeCents = s.fee_credit_recoverable_cents !== undefined ? s.fee_credit_recoverable_cents : s.total_recoverable_cents;
  const totalFmt = fmtUsdCents(feeCents);
  const cargoCents = Math.max(0, (s.total_recoverable_cents || 0) - (feeCents || 0));
  const flagged = Number(s.flagged_count) || 0;
  const daysLeft = Number(s.min_clause57_days_left) ?? 0;
  const windowLabel = daysLeft > 0
    ? `${daysLeft} days remaining in baseline dispute window`
    : `past 30d baseline window (goodwill reconciliation)`;
  const lines = [
    `# FORMAL BILLING DISPUTE & CREDIT REQUEST NOTICE (PREVIEW)`,
    `**To:** ${s.preset_label || "3PL Fulfillment"} Billing Team`,
    `**From:** ${brandName || "Merchant Account"}`,
    `**Governing Reference:** ${clauseTitle}`,
    `**Invoice Credit Candidates:** **${totalFmt} ${cur.code}** (${flagged} flagged rows${cargoCents > 0 ? `; excludes ${fmtUsdCents(cargoCents)} ${cur.code} Claims Portal cargo value` : ""} · ${windowLabel})`,
    ``
  ];

  if (Array.isArray(proofRows) && proofRows.length > 0) {
    lines.push(
      `## Unmasked Proof Candidates (Top ${proofRows.length} Sample Rows)`,
      `| Shipment / Ref | Rule | Basis | Claim (${cur.code}) |`,
      `| :--- | :--- | :--- | ---: |`
    );
    proofRows.slice(0, 2).forEach((f) => {
      const meta = (rowsByIdx && rowsByIdx[f.row_idx]) || {};
      const ref = meta.shipment_id || (f.ship_slot >= 0 ? `SLOT-${f.ship_slot}` : "FACILITY-POOL");
      const basis = f.is_fee_credit === false ? "Claims Portal (LIT)" : "Billing Credit";
      lines.push(`| ${ref} | \`${f.rule_code}\` | ${basis} | ${fmtUsdCents(f.recoverable_cents)} |`);
    });
    lines.push(``);
  }

  appState.currency = prevCur;
  lines.push(
    `[LOCKED PREVIEW — Unlock Export Pack ($29) to generate the remaining unmasked schedule, rule-by-rule breakdown, and live .xlsx workbook]`
  );
  return lines.join("\n");
}

function syncRateInputsFromPreset(presetId) {
  const preset = (typeof THREE_PL_PRESETS !== "undefined" && THREE_PL_PRESETS[presetId]) || null;
  if (!preset) return;
  const elFree = document.getElementById("overrideFreePicks");
  const elPick = document.getElementById("overridePickRate");
  const elStor = document.getElementById("overrideStorageCap");
  const elDim = document.getElementById("overrideDimDivisor");
  const badge = document.getElementById("presetSourceBadge");
  if (elFree) elFree.value = String(preset.includedFreePicks ?? 4);
  if (elPick) elPick.value = ((preset.extraPickRateCents ?? 35) / 100).toFixed(2);
  if (elStor) elStor.value = String(Math.round((preset.storageMinCapCents ?? 25000) / 100));
  if (elDim) elDim.value = String(preset.dimDivisor ?? 166);
  if (badge) {
    if (preset.rateSource === "published_policy") {
      badge.textContent = "Published ShipBob Policy";
      badge.className = "text-[11px] font-medium px-2 py-0.5 rounded bg-[#ECFDF5] text-[#065F46]";
    } else {
      badge.textContent = "Editable MSA Baseline — verify against your contract";
      badge.className = "text-[11px] font-medium px-2 py-0.5 rounded bg-[#FFFAEB] text-[#B54708]";
    }
  }
}

function trackFunnelEvent(_event, _meta = {}) {
  // 100% Client-Side Guarantee: 0 telemetry bytes fired during audit or tab navigation
}

function switchTab(tabId) {
  trackFunnelEvent("tab_switch", { detail: tabId });
  appState.activeTab = tabId;
  ["audit", "cogs", "calculator", "firm", "notice"].forEach((id) => {
    const el = document.getElementById("tab-" + id);
    if (id === tabId) {
      el.classList.remove("hidden");
      el.classList.remove("view-swap");
      void el.offsetWidth;
      el.classList.add("view-swap");
    } else {
      el.classList.add("hidden");
    }
  });
  document.querySelectorAll("#workspaceNav button").forEach((btn) => {
    const active = btn.getAttribute("data-tab") === tabId;
    btn.className = "tab-btn px-3 py-2 sm:py-1.5 text-xs font-semibold " + (active ? "tab-btn-active" : "tab-btn-idle");
  });
  try {
    if (window.location.hash !== "#" + tabId && window.location.protocol.startsWith("http")) {
      history.replaceState(null, "", "#" + tabId);
    }
  } catch (_h) {}
}

function syncTabFromHash() {
  const hash = (window.location.hash || "").replace(/^#/, "");
  if (["audit", "cogs", "calculator", "firm", "notice"].includes(hash)) {
    switchTab(hash);
  }
}
window.addEventListener("hashchange", syncTabFromHash);
syncTabFromHash();

async function runAuditPipeline() {
  appState.presetId = document.getElementById("presetSelect").value || "SHIPBOB";
  appState.cogsBasis = document.getElementById("cogsBasisSelect").value || "WEIGHT";
  appState.currency = document.getElementById("currencySelect").value || "USD";
  appState.unitSystem = document.getElementById("unitSystemSelect").value || "imperial";
  const brandName = (document.getElementById("checkoutBrandInput").value || "Merchant Account").trim();

  const eoTextForNorm = (appState.isSampleDataset && appState.unitSystem === "metric")
    ? convertSampleExportOrdersToMetric(appState.exportOrdersText)
    : appState.exportOrdersText;

  appState.normalized = normalizeMultiCsvToZeroPiiVector({
    billingCsvText: appState.billingText,
    exportOrdersCsvText: eoTextForNorm,
    shopifyOrdersCsvText: appState.shopifyOrdersText,
    shopifyProductsCsvText: appState.shopifyProductsText,
    columnMap: appState.columnMap,
    unitSystem: appState.unitSystem,
    dateFormat: appState.unitSystem === "metric" ? "DD/MM/YYYY" : "AUTO"
  });

  const droppedCols = appState.normalized.localVault.purgedPiiColumns || [];
  const droppedCount = droppedCols.length;
  document.getElementById("piiStatusPill").textContent = `100% Client-Side · 0 Bytes Sent (${droppedCount} PII Cols Purged)`;

  const auditDateVal = (document.getElementById("auditDateInput") && document.getElementById("auditDateInput").value) || "2026-11-15";
  const elFree = document.getElementById("overrideFreePicks");
  const elPick = document.getElementById("overridePickRate");
  const elStor = document.getElementById("overrideStorageCap");
  const elDim = document.getElementById("overrideDimDivisor");
  const config = {
    presetId: appState.presetId,
    auditDate: auditDateVal,
    cogsBasis: appState.cogsBasis,
    unitSystem: appState.unitSystem,
    ...(elFree && elFree.value.trim() !== "" && Number.isFinite(Number(elFree.value)) ? { includedFreePicks: Number(elFree.value) } : {}),
    ...(elPick && elPick.value.trim() !== "" && Number.isFinite(Number(elPick.value)) ? { extraPickRateCents: Math.round(Number(elPick.value) * 100) } : {}),
    ...(elStor && elStor.value.trim() !== "" && Number.isFinite(Number(elStor.value)) ? { storageMinCapCents: Math.round(Number(elStor.value) * 100) } : {}),
    ...(elDim && elDim.value.trim() !== "" && Number(elDim.value) > 0 ? { dimDivisor: Number(elDim.value) } : {})
  };

  const payloadMetaEl = document.getElementById("sanitizedPayloadMeta");
  const payloadBadgeEl = document.getElementById("payloadInspectorBadge");
  const payloadPreEl = document.getElementById("sanitizedPayloadPreview");
  if (payloadBadgeEl) {
    payloadBadgeEl.textContent = `0 Bytes Transmitted (${droppedCount} PII Cols Purged)`;
  }
  if (payloadMetaEl) {
    payloadMetaEl.textContent = droppedCount > 0
      ? `Processed 100% in browser RAM with 0 bytes network egress. Purged PII columns: ${droppedCols.join(", ")}.`
      : "Processed 100% in browser RAM with 0 bytes network egress.";
  }
  if (payloadPreEl) {
    try {
      const outVec = appState.normalized.outboundZeroPiiVector || {};
      const pools = outVec.cost_pools && typeof outVec.cost_pools === "object" && !Array.isArray(outVec.cost_pools) ? outVec.cost_pools : {};
      payloadPreEl.textContent = JSON.stringify({
        network_egress_bytes: 0,
        execution_mode: "100%_client_side_browser_ram",
        config,
        brand_slot_index: appState.activeBrandSlot || 1,
        notice_opts: { brandName, currency: appState.currency, invoiceIds: appState.normalized.localVault.invoiceIds }, journal_opts: getJournalOpts(),
        vector_counts: {
          transactions: (outVec.transactions || []).length,
          shipments: (outVec.shipments || []).length,
          sku_items: (outVec.sku_items || []).length,
          cost_pools: Object.keys(pools).length
        },
        sample_outbound_rows: {
          transactions: (outVec.transactions || []).slice(0, 2),
          shipments: (outVec.shipments || []).slice(0, 2),
          sku_items: (outVec.sku_items || []).slice(0, 2),
          cost_pools: pools
        }
      }, null, 2);
    } catch (_pe) {}
  }

  // 100% Client-Side Audit & COGS Execution (0 bytes network egress for CSVs, SKU costs, or MSA rates)
  const fullAudit = evaluateAuditVector(appState.normalized.outboundZeroPiiVector, config);
  const fullCogs = allocateSkuCogs(
    appState.normalized.outboundZeroPiiVector.sku_items || [],
    {
      ...(appState.normalized.outboundZeroPiiVector.cost_pools || {}),
      disputedClaimsReceivableCents: fullAudit.summary.fee_credit_recoverable_cents
    },
    appState.cogsBasis
  );
  appState.cogsResult = fullCogs;
  appState.qboExport = appState.isUnlocked ? compileQboJournalCsv(fullCogs, appState.normalized.localVault.skusBySlot, getJournalOpts()) : null;
  appState.xeroExport = appState.isUnlocked ? compileXeroManualJournalCsv(fullCogs, appState.normalized.localVault.skusBySlot, getJournalOpts()) : null;
  const proof = fullAudit.findings.slice(0, SHIPBOB_SLA_CLOCKS.maxFreeProofRows);
  const rest = fullAudit.findings.slice(SHIPBOB_SLA_CLOCKS.maxFreeProofRows);
  appState.noticeMd = appState.isUnlocked
    ? compileClause57NoticeMarkdown(fullAudit, { brandName, currency: appState.currency, invoiceIds: appState.normalized.localVault.invoiceIds })
    : buildLockedNoticePreview(fullAudit.summary, brandName, appState.currency, proof, appState.normalized.localVault.rowsByIdx);

  if (appState.isUnlocked) {
    appState.auditResult = { summary: fullAudit.summary, findings: fullAudit.findings, lockedCount: 0, lockedCents: 0, fullFindings: fullAudit.findings };
  } else {
    appState.auditResult = {
      summary: fullAudit.summary,
      findings: proof,
      lockedCount: rest.length,
      lockedCents: rest.reduce((acc, f) => acc + f.recoverable_cents, 0),
      fullFindings: null
    };
  }

  appState.cursorIdx = 0;
  renderAllViews();
}

function renderAllViews() {
  if (!appState.auditResult || !appState.auditResult.summary || !appState.cogsResult) return;
  syncCurrencyAndPresetLabels();
  const s = appState.auditResult.summary;
  const cogs = appState.cogsResult;

  // Top Economics Ribbon & Paywall counters
  document.getElementById("topNetRecovery").textContent = `${fmtUsdCents(s.total_recoverable_cents)} recoverable`;
  document.getElementById("pwCount").textContent = String(s.flagged_count);
  document.getElementById("pwAmount").textContent = fmtUsdCents(s.total_recoverable_cents);

  // KPI Cards
  document.getElementById("kpiBilled").textContent = fmtUsdCents(s.total_billed_cents);
  document.getElementById("kpiRecoverable").textContent = fmtUsdCents(s.total_recoverable_cents);
  document.getElementById("kpiNetCogs").textContent = fmtUsdCents(cogs.total_net_3pl_cents);
  document.getElementById("kpiSlaDays").textContent = `${s.min_clause57_days_left} days left`;

  // Firm Tab Slot 1 live sync
  document.getElementById("firmSlot1Preset").textContent = s.preset_label || appState.presetId;
  document.getElementById("firmSlot1Billed").textContent = fmtUsdCents(s.total_billed_cents);
  document.getElementById("firmSlot1Rec").textContent = "+" + fmtUsdCents(s.total_recoverable_cents);

  // Unlock badge & export buttons
  const badge = document.getElementById("unlockBadge");
  if (appState.isUnlocked) {
    badge.textContent = "Unlocked — All Exports Active";
    badge.className = "tabular text-[11px] px-2.5 py-0.5 rounded bg-[#ECFDF5] text-[#065F46] font-semibold";
  } else {
    badge.textContent = "Preview Mode (Top 2 Rows Unmasked)";
    badge.className = "tabular text-[11px] px-2.5 py-0.5 rounded bg-[#FEF3F2] text-[#B42318] font-semibold";
  }

  ["downloadXlsxBtn", "downloadQboBtn", "downloadXeroBtn", "downloadDisputeBtn", "downloadClaimsPortalBtn", "downloadNoticeBtn"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.disabled = !appState.isUnlocked;
  });
  const copyAiBtn = document.getElementById("copyAiTotalsBtn");
  if (copyAiBtn) copyAiBtn.disabled = false;

  const variancePct = s.total_billed_cents > 0 ? ((s.total_recoverable_cents / s.total_billed_cents) * 100).toFixed(1) : "0.0";
  document.getElementById("scorecardSummary").textContent =
    `${s.flagged_count} exceptions across 9 rules (${fmtUsdCents(s.total_recoverable_cents)} recoverable · ${variancePct}%)`;

  // Findings Table
  const tbody = document.getElementById("findingsBody");
  tbody.innerHTML = "";
  const visibleRows = appState.auditResult.findings || [];

  visibleRows.forEach((f, idx) => {
    const meta = appState.normalized.localVault.rowsByIdx[f.row_idx] || {};
    const tr = document.createElement("tr");
    const focused = idx === appState.cursorIdx;
    tr.className = "cursor-pointer " + (focused ? "bg-[#ECFDF5]" : "row-interactive");
    tr.tabIndex = 0;
    const rawShipRef = meta.shipment_id || (f.ship_slot >= 0 ? `SLOT-${f.ship_slot}` : "MONTHLY-POOL");
    const safeRule = escapeHtml(f.rule_code);
    tr.setAttribute("aria-label", `Inspect ${escapeHtml(rawShipRef)} ${safeRule}`);
    tr.innerHTML = `
      <td class="py-3 px-3"><span class="px-2 py-0.5 rounded text-[11px] font-semibold ${appState.isUnlocked ? 'bg-[#ECFDF5] text-[#065F46]' : 'bg-[#FFFAEB] text-[#B54708]'}">${appState.isUnlocked ? 'UNLOCKED' : 'PROOF'}</span></td>
      <td class="py-3 px-3 font-semibold text-[#0B0F17]" translate="no">${escapeHtml(rawShipRef)}</td>
      <td class="py-3 px-3"><span class="px-2 py-0.5 rounded bg-[#F2F4F7] text-[11px]" translate="no">${safeRule}</span></td>
      <td class="py-3 px-3 text-right text-[#475467]">${f.is_fee_credit === false ? `${fmtUsdCents(f.billed_cents)} <span class="text-[11px]">(Cargo)</span>` : fmtUsdCents(f.billed_cents)}</td>
      <td class="py-3 px-3 text-right text-[#475467]">${fmtUsdCents(f.expected_cents)}</td>
      <td class="py-3 px-3 text-right font-semibold text-[#B42318]">+${fmtUsdCents(f.recoverable_cents)}</td>
    `;
    tr.addEventListener("click", () => {
      appState.cursorIdx = idx;
      renderAllViews();
    });
    tr.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        appState.cursorIdx = idx;
        renderAllViews();
      }
    });
    tbody.appendChild(tr);
  });

  if (!appState.isUnlocked && appState.auditResult.lockedCount > 0) {
    const lockedTr = document.createElement("tr");
    lockedTr.className = "bg-[#F2F4F7]/70 cursor-pointer";
    lockedTr.innerHTML = `
      <td class="py-3 px-3"><span class="px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-200 text-slate-700">LOCKED</span></td>
      <td class="py-3 px-3 font-semibold text-[#475467]">+${appState.auditResult.lockedCount} additional flagged rows</td>
      <td class="py-3 px-3"><span class="px-2 py-0.5 rounded bg-white text-[11px]">MULTI-RULE</span></td>
      <td class="py-3 px-3 text-right text-[#475467]">—</td>
      <td class="py-3 px-3 text-right text-[#475467]">—</td>
      <td class="py-3 px-3 text-right font-semibold text-[#B42318]">+${fmtUsdCents(appState.auditResult.lockedCents)}</td>
    `;
    lockedTr.tabIndex = 0;
    lockedTr.setAttribute("role", "button");
    lockedTr.setAttribute("aria-label", "Unlock remaining flagged rows");
    lockedTr.addEventListener("click", openPaywall);
    lockedTr.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); openPaywall(); } });
    tbody.appendChild(lockedTr);
  }

  // Inspector Panel
  const cur = visibleRows[appState.cursorIdx] || visibleRows[0];
  if (cur) {
    const excelRow = appState.cursorIdx + 2;
    const ruleInfo = AUDIT_RULE_META[cur.rule_code] || { title: cur.rule_code };
    document.getElementById("inspBadge").textContent = `Excel Row #${excelRow}`;
    document.getElementById("inspRuleTitle").textContent = String(ruleInfo.title || cur.rule_code || "").replace(/`/g, "");
    document.getElementById("inspReason").textContent = formatReasonCurrency(cur.reason);
    document.getElementById("inspFormula").textContent = `=I${excelRow}-J${excelRow}`;
    document.getElementById("inspMath").textContent = cur.is_fee_credit === false
      ? `${fmtUsdCents(cur.billed_cents)} cargo claim value (excluded from 3PL fee GL) = +${fmtUsdCents(cur.recoverable_cents)}`
      : `${fmtUsdCents(cur.billed_cents)} billed - ${fmtUsdCents(cur.expected_cents)} expected = +${fmtUsdCents(cur.recoverable_cents)}`;
  }

  // Accounting Journal Balance Footer & $78.00 LIT Cargo-Claim Bridge
  const cargoClaimCents = Math.max(0, (s.total_recoverable_cents || 0) - (s.fee_credit_recoverable_cents || 0));
  const cargoRows = visibleRows.filter((f) => f.is_fee_credit === false);
  let cargoRef = "";
  let cargoRule = "";
  if (cargoRows.length === 1) {
    const cargoMeta = (appState.normalized && appState.normalized.localVault && appState.normalized.localVault.rowsByIdx && appState.normalized.localVault.rowsByIdx[cargoRows[0].row_idx]) || {};
    cargoRef = cargoMeta.shipment_id || (cargoRows[0].ship_slot >= 0 ? `SLOT-${cargoRows[0].ship_slot}` : "");
    cargoRule = cargoRows[0].rule_code || "";
  }
  const bridgeText = cargoClaimCents > 0
    ? `Claim Bridge: ${fmtUsdCents(s.total_recoverable_cents)} total recoverable claims = ${fmtUsdCents(s.fee_credit_recoverable_cents)} invoice billing overcharges (DR Claims Receivable) + ${fmtUsdCents(cargoClaimCents)}${cargoRef ? " " + cargoRef : ""} lost-in-transit cargo claim (${cargoRule || "STALLED_NCT_LIT"}, tracked outside vendor invoice AP).`
    : "";

  const kpiSubEl = document.getElementById("kpiRecoverableSub");
  if (kpiSubEl) {
    kpiSubEl.textContent = cargoClaimCents > 0
      ? `${fmtUsdCents(s.fee_credit_recoverable_cents)} fee overcharges + ${fmtUsdCents(cargoClaimCents)}${cargoRef ? " " + cargoRef : ""} LIT cargo claim`
      : "100% invoice fee overcharges (DR Claims Receivable)";
  }

  const jFooterEl = document.getElementById("journalBalanceFooter");
  if (jFooterEl) {
    jFooterEl.innerHTML = "";
    const glDiv = document.createElement("div");
    glDiv.textContent = `Balanced GL Proof: DR Landed COGS ${fmtUsdCents(cogs.total_net_3pl_cents)} + DR Claims Receivable ${fmtUsdCents(cogs.disputed_claims_receivable_cents)} = CR AP Clearing ${fmtUsdCents(cogs.gross_ap_clearing_cents)}`;
    jFooterEl.appendChild(glDiv);
    if (bridgeText) {
      const bridgeDiv = document.createElement("div");
      bridgeDiv.className = "mt-1 text-[11px] text-[#475467] font-normal";
      bridgeDiv.textContent = bridgeText;
      jFooterEl.appendChild(bridgeDiv);
    }
  }

  const cogsBridgeEl = document.getElementById("cogsClaimBridgeNote");
  if (cogsBridgeEl) {
    if (bridgeText) {
      cogsBridgeEl.textContent = bridgeText;
      cogsBridgeEl.classList.remove("hidden");
    } else {
      cogsBridgeEl.textContent = "";
      cogsBridgeEl.classList.add("hidden");
    }
  }

  const dimsWarnEl = document.getElementById("cogsMissingDimsBanner");
  if (dimsWarnEl) {
    const missingDims = Boolean(appState.normalized && appState.normalized.localVault && appState.normalized.localVault.missingSkuCubicDims);
    if (missingDims && appState.cogsBasis === "CUBIC") {
      dimsWarnEl.textContent = "Uploaded catalog/billing CSVs lack SKU Length × Width × Height or Cubic dimensions, so Cubic Volume falls back to default estimates. Upload Product Catalog dimensions for true volumetric COGS.";
      dimsWarnEl.classList.remove("hidden");
    } else {
      dimsWarnEl.textContent = "";
      dimsWarnEl.classList.add("hidden");
    }
  }

  // Tab 2: SKU Landed-COGS Table (computed 100% locally in browser RAM)
  document.getElementById("cogsSummaryBadge").textContent =
    `Basis: ${cogs.basis} · ${cogs.total_units} total units · ${fmtUsdCents(cogs.disputed_claims_receivable_cents)} claims excluded from COGS`;
  const cogsBody = document.getElementById("cogsTableBody");
  cogsBody.innerHTML = "";
  const allocsToShow = appState.isUnlocked ? cogs.allocations : (cogs.allocations || []).slice(0, SHIPBOB_SLA_CLOCKS.maxFreeSkuPreviewRows);
  let shownUnits = 0;
  let shownPctTenths = 0;
  let shownCents = 0;
  allocsToShow.forEach((a) => {
    const skuLabel = appState.normalized.localVault.skusBySlot[a.sku_slot] || `SKU-SLOT-${a.sku_slot}`;
    shownUnits += Number(a.units_shipped) || 0;
    shownPctTenths += Math.round((Number(a.weight_share) || 0) * 1000);
    shownCents += Number(a.allocated_3pl_cents) || 0;
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="py-3 px-4 font-semibold text-[#0B0F17]" translate="no">${escapeHtml(skuLabel)}</td>
      <td class="py-3 px-4 text-right">${a.units_shipped}</td>
      <td class="py-3 px-4 text-right">${(a.weight_share * 100).toFixed(1)}%</td>
      <td class="py-3 px-4 text-right font-medium text-[#0B0F17]">${fmtUsdCents(a.allocated_3pl_cents)}</td>
      <td class="py-3 px-4 text-right text-[#065F46] font-semibold">${fmtUsdCents(a.landed_3pl_per_unit_cents)}</td>
      <td class="py-3 px-4 text-right font-semibold text-[#0B0F17]">${fmtUsdCents(a.total_landed_per_unit_cents)}</td>
    `;
    cogsBody.appendChild(tr);
  });

  const hiddenUnits = Math.max(0, (cogs.total_units || 0) - shownUnits);
  const hiddenCents = Math.max(0, (cogs.total_net_3pl_cents || 0) - shownCents);
  const hiddenSkuCount = cogs.locked_sku_count || Math.max(0, (cogs.allocations || []).length - allocsToShow.length) || ((hiddenUnits > 0 || hiddenCents > 0) ? 1 : 0);
  const hiddenPctStr = (Math.max(0, 1000 - shownPctTenths) / 10).toFixed(1);
  if (!appState.isUnlocked && (hiddenSkuCount > 0 || hiddenUnits > 0 || hiddenCents > 0)) {
    const lockedSkuTr = document.createElement("tr");
    lockedSkuTr.className = "bg-[#F2F4F7]/70 cursor-pointer";
    lockedSkuTr.innerHTML = `
      <td class="py-3 px-4 font-semibold text-[#475467]">+${hiddenSkuCount} Remaining SKU${hiddenSkuCount === 1 ? "" : "s"} (Locked Preview)</td>
      <td class="py-3 px-4 text-right text-[#475467]">${hiddenUnits}</td>
      <td class="py-3 px-4 text-right text-[#475467]">${hiddenPctStr}%</td>
      <td class="py-3 px-4 text-right font-medium text-[#475467]">${fmtUsdCents(hiddenCents)}</td>
      <td class="py-3 px-4 text-right text-[#475467]">${hiddenUnits > 0 ? fmtUsdCents(Math.round(hiddenCents / hiddenUnits)) : "—"}</td>
      <td class="py-3 px-4 text-right text-[#065F46] font-semibold">Unlock to view</td>
    `;
    lockedSkuTr.addEventListener("click", openPaywall);
    cogsBody.appendChild(lockedSkuTr);
  }

  const cogsFoot = document.getElementById("cogsTableFoot");
  if (cogsFoot) {
    cogsFoot.innerHTML = `
      <tr>
        <td class="py-3 px-4">Total Reconciled Landed-COGS Pool</td>
        <td class="py-3 px-4 text-right">${cogs.total_units || 0}</td>
        <td class="py-3 px-4 text-right">100.0%</td>
        <td class="py-3 px-4 text-right">${fmtUsdCents(cogs.total_net_3pl_cents)}</td>
        <td class="py-3 px-4 text-right text-[#475467]">—</td>
        <td class="py-3 px-4 text-right text-[#475467]">—</td>
      </tr>
    `;
  }

  // Tab 5: Contractual Dispute Notice (formatted HTML for screen, raw Markdown kept in appState.noticeMd)
  document.getElementById("noticePreviewBox").innerHTML = renderNoticeHtml(appState.noticeMd);

  const statusBanner = document.getElementById("statusBanner");
  if (statusBanner) {
    statusBanner.textContent = `Scored ${s.transaction_count || 0} billing lines & ${s.shipment_count || 0} shipments (${s.flagged_count || 0} variance candidates).`;
  }
  updateDimCalculator();
}

// Paywall Modal & Checkout Routing
let lastTriggerEl = null;
const paywallModal = document.getElementById("paywallModal");
function openPaywall() { trackFunnelEvent("paywall_opened"); lastTriggerEl = document.activeElement; paywallModal.classList.remove("hidden"); document.getElementById("closePaywallX").focus(); }
function closePaywall() { paywallModal.classList.add("hidden"); if (lastTriggerEl && typeof lastTriggerEl.focus === "function") lastTriggerEl.focus(); }

document.getElementById("openPaywallTopBtn").addEventListener("click", openPaywall);
document.getElementById("unlockBtn").addEventListener("click", openPaywall);
document.querySelectorAll(".openPaywallTrigger").forEach((b) => b.addEventListener("click", openPaywall));
document.getElementById("closePaywallX").addEventListener("click", closePaywall);
document.getElementById("closePaywallEscape").addEventListener("click", closePaywall);
paywallModal.addEventListener("click", (e) => { if (e.target === paywallModal) closePaywall(); });

async function startCheckout(tier) {
  const brandName = (document.getElementById("checkoutBrandInput").value || "Merchant Account").trim();
  const endpoint = "/api/checkout/whop";
  const vecHash = (tier === "single_29" && appState.normalized)
    ? computeClientVecHash(appState.normalized.outboundZeroPiiVector)
    : undefined;
  if (window.location.protocol.startsWith("http") && !window.location.hostname.includes("googleusercontent")) {
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tier,
          brandName,
          upgradeToken: appState.unlockToken || undefined,
          vec_hash: vecHash
        })
      });
      const data = await res.json();
      if (data && data.ok && data.redirectUrl) {
        if (!isTrustedCheckoutUrl(data.redirectUrl)) {
          showToast("Blocked untrusted checkout redirect host for your security.");
          return;
        }
        try {
          if (data.checkout_id) {
            sessionStorage.setItem("fulfillcheck_pending_checkout", JSON.stringify({ provider: "whop", checkout_id: data.checkout_id, checkout_nonce: data.checkout_nonce || "", tier }));
          }
        } catch (_s) {}
        window.location.href = data.redirectUrl;
        return;
      }
      if (data && data.error) {
        showToast(data.error);
        return;
      }
    } catch (_err) {
      // Fall through to preview notification when not connected to live Worker
    }
  }
  showToast("Deploy Worker with WHOP_API_KEY to open live Whop checkout.");
}

document.querySelectorAll(".whopCheckoutBtn").forEach((btn) => {
  btn.addEventListener("click", () => startCheckout(btn.getAttribute("data-tier") || "single_29"));
});

document.getElementById("instantDemoUnlockBtn").addEventListener("click", async () => {
  if (window.location.protocol.startsWith("http") && !window.location.hostname.includes("googleusercontent")) {
    try {
      const vecHash = appState.normalized ? computeClientVecHash(appState.normalized.outboundZeroPiiVector) : undefined;
      const res = await fetch("/api/sandbox-mint-token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tier: "single_29", vec_hash: vecHash })
      });
      const data = await res.json();
      if (res.ok && data && data.unlock_token) {
        appState.unlockToken = data.unlock_token;
        appState.isUnlocked = true;
        try { sessionStorage.setItem("fulfillcheck_unlock_token", data.unlock_token); } catch (_s) {}
        closePaywall();
        await runAuditPipeline();
        showToast("Sandbox unlock token minted and verified.");
        return;
      }
    } catch (_e) {}
    showToast("Sandbox unlock is disabled in production.");
    return;
  }
  appState.isUnlocked = true;
  closePaywall();
  await runAuditPipeline();
  showToast("Unlocked all findings, live .xlsx Dispute Workbook, and balanced QBO/Xero journals.");
});

// File Input + Drag-and-Drop Handlers
async function loadCsvFilesForRole(role, fileList) {
  const files = Array.from(fileList || []).filter(Boolean);
  if (files.length === 0) return;
  const parts = [];
  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    const isXlsx = /\.xlsx$/i.test(f.name || "");
    const csvChunk = isXlsx
      ? await parseXlsxBufferToCsvText(await f.arrayBuffer())
      : await readFileAsText(f);
    if (csvChunk && csvChunk.trim()) parts.push(csvChunk.trimEnd());
  }
  const text = parts.join(MULTI_FILE_CSV_MARKER) + "\n";
  appState.isSampleDataset = false;
  if (role === "billing") appState.billingText = text;
  else if (role === "exportOrders") appState.exportOrdersText = text;
  else if (role === "shopifyOrders") appState.shopifyOrdersText = text;
  else if (role === "shopifyProducts") appState.shopifyProductsText = text;

  if (!appState.userEditedAuditDate) {
    const auditEl = document.getElementById("auditDateInput");
    if (auditEl) auditEl.value = new Date().toISOString().slice(0, 10);
  }
  if (!appState.userEditedStorageCap && appState.presetId === "SHIPBOB") {
    const storEl = document.getElementById("overrideStorageCap");
    if (storEl && Number(storEl.value) > 0) storEl.value = "0";
  }
  await runAuditPipeline();
  const label = files.length > 1 ? `${files.length} files merged` : files[0].name;
  showToast(`Loaded ${label} locally in browser RAM (0 bytes sent over network).`);
}

document.getElementById("billingFile").addEventListener("change", (e) => loadCsvFilesForRole("billing", e.target.files));
document.getElementById("exportOrdersFile").addEventListener("change", (e) => loadCsvFilesForRole("exportOrders", e.target.files));
document.getElementById("shopifyOrdersFile").addEventListener("change", (e) => loadCsvFilesForRole("shopifyOrders", e.target.files));
document.getElementById("shopifyProductsFile").addEventListener("change", (e) => loadCsvFilesForRole("shopifyProducts", e.target.files));

window.addEventListener("dragover", (e) => e.preventDefault());
window.addEventListener("drop", (e) => e.preventDefault());
document.querySelectorAll(".csv-dropzone").forEach((zone) => {
  const role = zone.getAttribute("data-csv-role");
  zone.addEventListener("dragover", (e) => { e.preventDefault(); zone.classList.add("csv-dropzone-active"); });
  zone.addEventListener("dragleave", () => zone.classList.remove("csv-dropzone-active"));
  zone.addEventListener("drop", async (e) => {
    e.preventDefault();
    zone.classList.remove("csv-dropzone-active");
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await loadCsvFilesForRole(role, e.dataTransfer.files);
    }
  });
});

document.getElementById("runAuditBtn").addEventListener("click", async () => {
  await runAuditPipeline();
  showToast("Completed 9-rule browser-local audit (0 bytes sent).");
});

document.getElementById("presetSelect").addEventListener("change", () => {
  const pid = document.getElementById("presetSelect").value;
  const preset = (typeof THREE_PL_PRESETS !== "undefined" && THREE_PL_PRESETS[pid]) || null;
  const nextCur = (preset && preset.defaultCurrency) || "USD";
  const nextUnit = (preset && preset.unitSystem) || "imperial";
  document.getElementById("currencySelect").value = nextCur;
  document.getElementById("unitSystemSelect").value = nextUnit;
  appState.currency = nextCur;
  appState.unitSystem = nextUnit;
  setCalculatorMode(nextUnit === "metric");
  syncRateInputsFromPreset(pid);
  syncCurrencyAndPresetLabels();
  runAuditPipeline();
});
["overrideFreePicks", "overridePickRate", "overrideStorageCap", "overrideDimDivisor"].forEach((id) => {
  const el = document.getElementById(id);
  if (el) {
    el.addEventListener("change", () => {
      if (id === "overrideStorageCap") appState.userEditedStorageCap = true;
      runAuditPipeline();
    });
  }
});
document.getElementById("currencySelect").addEventListener("change", () => {
  appState.currency = document.getElementById("currencySelect").value || "USD";
  syncCurrencyAndPresetLabels();
  renderAllViews();
  runAuditPipeline();
});
document.getElementById("auditDateInput").addEventListener("change", () => {
  appState.userEditedAuditDate = true;
  runAuditPipeline();
});
// UX-05: Interactive Bookkeeper 10-Brand Practice Table rows + Slot Switcher Bar
let savedFirmSlots = {};
try { savedFirmSlots = JSON.parse(localStorage.getItem("fulfillaudit_firm_slots_v1") || "{}") || {}; } catch (_f) {}
document.querySelectorAll("#tab-firm tbody tr").forEach((tr, rowIdx) => {
  tr.classList.add("cursor-pointer", "row-interactive");
  tr.tabIndex = 0;
  const slotNum = rowIdx + 1;
  if (savedFirmSlots[slotNum] && savedFirmSlots[slotNum].brandName && rowIdx > 0) {
    const cells = tr.querySelectorAll("td");
    if (cells[0]) cells[0].textContent = `0${slotNum} · ${savedFirmSlots[slotNum].brandName}`;
  }
  const activateSlot = () => {
    appState.activeBrandSlot = slotNum;
    const cells = tr.querySelectorAll("td");
    if (cells.length >= 2) {
      const cleanName = cells[0].textContent.replace(/^#?\d+\s*[·—-]\s*/, "").replace(/\s*\(Sample\)$/, "").trim();
      document.getElementById("checkoutBrandInput").value = cleanName;
      const fsSel = document.getElementById("firmSlotSelect");
      const fbIn = document.getElementById("firmBrandNameInput");
      if (fsSel) fsSel.value = String(slotNum);
      if (fbIn) fbIn.value = cleanName;
      savedFirmSlots[slotNum] = { brandName: cleanName, presetId: appState.presetId };
      try { localStorage.setItem("fulfillaudit_firm_slots_v1", JSON.stringify(savedFirmSlots)); } catch (_f) {}
      switchTab("audit");
      runAuditPipeline();
      showToast(`Switched to Client Slot #${slotNum} (${cleanName})`);
    }
  };
  tr.addEventListener("click", activateSlot);
  tr.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); activateSlot(); }
  });
});
const firmSaveSwitchBtn = document.getElementById("firmSaveSwitchBtn");
if (firmSaveSwitchBtn) {
  firmSaveSwitchBtn.addEventListener("click", () => {
    const slotNum = Math.min(10, Math.max(1, Number(document.getElementById("firmSlotSelect").value) || 1));
    const brandName = (document.getElementById("firmBrandNameInput").value || `Client Brand #${slotNum}`).trim();
    appState.activeBrandSlot = slotNum;
    document.getElementById("checkoutBrandInput").value = brandName;
    savedFirmSlots[slotNum] = { brandName, presetId: appState.presetId };
    try { localStorage.setItem("fulfillaudit_firm_slots_v1", JSON.stringify(savedFirmSlots)); } catch (_f) {}
    switchTab("audit");
    runAuditPipeline();
    showToast(`Switched to Client Slot #${slotNum} (${brandName})`);
  });
}
document.getElementById("unitSystemSelect").addEventListener("change", () => {
  const nextUnit = document.getElementById("unitSystemSelect").value || "imperial";
  appState.unitSystem = nextUnit;
  setCalculatorMode(nextUnit === "metric");
  runAuditPipeline();
});

// Universal CSV Column Mapper Modal
const MAP_FIELDS = [
  ["mapShipmentId", "shipmentId"],
  ["mapFeeType", "feeType"],
  ["mapAmount", "amount"],
  ["mapChargeDate", "chargeDate"],
  ["mapLength", "length"],
  ["mapWidth", "width"],
  ["mapHeight", "height"],
  ["mapWeight", "weight"],
  ["mapSku", "sku"]
];
try {
  const savedMap = localStorage.getItem("fulfillcheck_csv_map_v1");
  if (savedMap) appState.columnMap = JSON.parse(savedMap) || {};
} catch (_e) {}

function openMapperModal() {
  const headers = detectCsvHeaders(appState.billingText);
  MAP_FIELDS.forEach(([elId, key]) => {
    const sel = document.getElementById(elId);
    sel.innerHTML = '<option value="">Auto-detect</option>' + headers.map((h) => `<option value="${escapeHtml(h)}">${escapeHtml(h)}</option>`).join("");
    if (appState.columnMap[key]) sel.value = appState.columnMap[key];
  });
  document.getElementById("mapperModal").classList.remove("hidden");
}
document.getElementById("openMapperBtn").addEventListener("click", openMapperModal);
document.getElementById("closeMapperBtn").addEventListener("click", () => document.getElementById("mapperModal").classList.add("hidden"));
document.getElementById("resetMapperBtn").addEventListener("click", async () => {
  appState.columnMap = {};
  try { localStorage.removeItem("fulfillcheck_csv_map_v1"); } catch (_e) {}
  document.getElementById("mapperModal").classList.add("hidden");
  await runAuditPipeline();
  showToast("Reset custom CSV column mapping to auto-detect.");
});
document.getElementById("saveMapperBtn").addEventListener("click", async () => {
  const nextMap = {};
  MAP_FIELDS.forEach(([elId, key]) => {
    const v = document.getElementById(elId).value;
    if (v) nextMap[key] = v;
  });
  appState.columnMap = nextMap;
  try { localStorage.setItem("fulfillcheck_csv_map_v1", JSON.stringify(nextMap)); } catch (_e) {}
  document.getElementById("mapperModal").classList.add("hidden");
  await runAuditPipeline();
  showToast("Saved custom CSV column mapping locally.");
});

function setCalculatorMode(isMetric) {
  appState.calcMetric = Boolean(isMetric);
  const toggleBtn = document.getElementById("calcUnitToggle");
  if (toggleBtn) toggleBtn.textContent = appState.calcMetric ? "Mode: Metric (cm/kg)" : "Mode: Imperial (in/lb)";
  if (appState.calcMetric) {
    document.getElementById("calcL").value = 40;
    document.getElementById("calcW").value = 30;
    document.getElementById("calcH").value = 20;
    document.getElementById("calcActWt").value = 3;
    const rateEl = document.getElementById("calcRatePerUnit");
    if (rateEl && (rateEl.value === "0.85" || !rateEl.value)) rateEl.value = "1.45";
  } else {
    document.getElementById("calcL").value = 16;
    document.getElementById("calcW").value = 12;
    document.getElementById("calcH").value = 10;
    document.getElementById("calcActWt").value = 6;
    const rateEl = document.getElementById("calcRatePerUnit");
    if (rateEl && (rateEl.value === "1.45" || !rateEl.value)) rateEl.value = "0.85";
  }
  updateDimCalculator();
}

document.getElementById("calcUnitToggle").addEventListener("click", () => {
  setCalculatorMode(!appState.calcMetric);
});

document.getElementById("cogsBasisSelect").addEventListener("change", runAuditPipeline);
document.getElementById("loadSampleBtn").addEventListener("click", async () => {
  trackFunnelEvent("sample_loaded");
  appState.isSampleDataset = true;
  appState.billingText = SAMPLE_FIXTURES.billing;
  appState.exportOrdersText = SAMPLE_FIXTURES.exportOrders;
  appState.shopifyOrdersText = SAMPLE_FIXTURES.shopifyOrders;
  appState.shopifyProductsText = SAMPLE_FIXTURES.shopifyProducts;
  await runAuditPipeline();
  showToast("Restored verified Q4 2026 sample CSV dataset.");
});
document.querySelectorAll(".tplDownloadBtn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const k = btn.getAttribute("data-tpl");
    const content = SAMPLE_FIXTURES[k];
    if (!content) return;
    triggerDownload(`fulfillaudit_template_${k}.csv`, content);
    showToast(`Downloaded sample ${k} CSV template.`);
  });
});

// Export Download Handlers
document.getElementById("downloadXlsxBtn").addEventListener("click", () => {
  if (!appState.isUnlocked || !appState.auditResult) return;
  const brandName = (document.getElementById("checkoutBrandInput").value || "Merchant Account").trim();
  const fullPayload = { summary: appState.auditResult.summary, findings: appState.auditResult.fullFindings || appState.auditResult.findings };
  const bytes = compileDisputeXlsxBytes(fullPayload, appState.normalized.localVault.rowsByIdx, { brandName, currency: appState.currency });
  triggerDownload("fulfillaudit_dispute_workbook.xlsx", bytes, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  showToast("Downloaded native .xlsx Dispute Workbook with live =I2-J2 & =SUM() formulas.");
});

document.getElementById("downloadQboBtn").addEventListener("click", () => {
  if (!appState.isUnlocked || !appState.qboExport) return;
  triggerDownload("fulfillaudit_qbo_journal.csv", appState.qboExport.csv);
  showToast("Downloaded balanced QuickBooks Online Journal CSV.");
});

document.getElementById("downloadXeroBtn").addEventListener("click", () => {
  if (!appState.isUnlocked || !appState.xeroExport) return;
  triggerDownload("fulfillaudit_xero_manual_journal.csv", appState.xeroExport.csv);
  showToast("Downloaded balanced Xero Manual Journal CSV.");
});

document.getElementById("downloadDisputeBtn").addEventListener("click", () => {
  if (!appState.isUnlocked || !appState.auditResult) return;
  const csv = buildMerchantCareDisputeCsv(appState.auditResult.fullFindings || appState.auditResult.findings, appState.normalized.localVault);
  triggerDownload("fulfillaudit_merchant_care_dispute.csv", csv);
  showToast("Downloaded Billing Dispute CSV.");
});

const downloadClaimsPortalBtn = document.getElementById("downloadClaimsPortalBtn");
if (downloadClaimsPortalBtn) {
  downloadClaimsPortalBtn.addEventListener("click", () => {
    if (!appState.isUnlocked || !appState.auditResult) return;
    const csv = buildClaimsPortalCsv(appState.auditResult.fullFindings || appState.auditResult.findings, appState.normalized.localVault);
    triggerDownload("fulfillaudit_claims_portal_lit.csv", csv);
    showToast("Downloaded Lost-in-Transit Claims Portal CSV.");
  });
}

document.getElementById("downloadNoticeBtn").addEventListener("click", () => {
  if (!appState.isUnlocked || !appState.noticeMd) return;
  triggerDownload("fulfillaudit_clause57_credit_notice.md", appState.noticeMd, "text/markdown;charset=utf-8");
  showToast("Downloaded formal Billing Dispute Notice.");
});

document.getElementById("copyNoticeBtn").addEventListener("click", () => {
  if (!appState.isUnlocked) {
    openPaywall();
    return;
  }
  copyTextSafe(appState.noticeMd, "Copied formal dispute notice to clipboard.");
});

function buildAggregatedAuditDto() {
  const s = (appState.auditResult && appState.auditResult.summary) || {};
  const cogs = appState.cogsResult || {};
  const presetId = String(s.preset_id || appState.presetId || "").toUpperCase();
  const profileRegion = (presetId === "UK_3PL" || presetId === "ROYAL_MAIL_EVRI" || appState.unitSystem === "metric")
    ? "UK 3PL"
    : (presetId === "CUSTOM" ? "Custom 3PL" : "US 3PL");
  const ruleRollups = Object.keys(AUDIT_RULE_META).map((code) => {
    const bucket = s.by_rule && s.by_rule[code];
    if (!bucket || !bucket.count || !bucket.recoverable_cents) return null;
    return {
      ruleCode: code,
      count: Number(bucket.count) || 0,
      totalCents: Number(bucket.recoverable_cents) || 0
    };
  }).filter(Boolean);
  return {
    profileRegion,
    currency: appState.currency || "USD",
    auditDate: s.audit_date || "2026-11-15",
    grossSpendCents: Number(s.total_billed_cents) || 0,
    varianceTotalCents: Number(s.total_recoverable_cents) || 0,
    feeCreditCents: Number(s.fee_credit_recoverable_cents) || 0,
    cargoClaimCents: Math.max(0, (Number(s.total_recoverable_cents) || 0) - (Number(s.fee_credit_recoverable_cents) || 0)),
    netLandedCogsCents: Number(cogs.total_net_3pl_cents) || 0,
    claimsReceivableCents: Number(cogs.disputed_claims_receivable_cents) || 0,
    apClearingCents: Number(cogs.gross_ap_clearing_cents) || 0,
    ruleRollups,
    isPreviewMode: !appState.isUnlocked
  };
}

const copyAiTotalsBtn = document.getElementById("copyAiTotalsBtn");
if (copyAiTotalsBtn) {
  copyAiTotalsBtn.addEventListener("click", () => {
    if (!appState.auditResult || !appState.cogsResult) return;
    const summaryText = serializeAggregatedAuditForAi(buildAggregatedAuditDto());
    const toastLabel = appState.isUnlocked
      ? "Copied anonymized executive totals for AI (0 row IDs or PII included)."
      : "Copied executive totals (row-level claim evidence locked) - unlock $29 Dispute Pack for full export.";
    copyTextSafe(summaryText, toastLabel);
  });
}

// Navigation Listeners
document.querySelectorAll("#workspaceNav button").forEach((btn) => {
  btn.addEventListener("click", () => switchTab(btn.getAttribute("data-tab")));
});

// Tab 3: Free 166 vs 139 (Imperial) / 5,000 vs 4,000 (Metric) DIM & Peak Calculator
const PEAK_SURCHARGE_PER_PARCEL = { NONE: 0, DEMAND_STD: 0.75, PEAK_OF_PEAK: 0.80, AHS_PEAK: 11.90, LPS_PEAK: 117.50 };
function updateDimCalculator() {
  const l = Math.max(1, parseFloat(document.getElementById("calcL").value) || 16);
  const w = Math.max(1, parseFloat(document.getElementById("calcW").value) || 12);
  const h = Math.max(1, parseFloat(document.getElementById("calcH").value) || 10);
  const act = Math.max(0.1, parseFloat(document.getElementById("calcActWt").value) || 6);
  const vol = Math.max(10, parseInt(document.getElementById("calcMonthlyVol").value, 10) || 1200);
  const baseCur = (typeof CURRENCY_CONFIGS !== "undefined" && CURRENCY_CONFIGS[appState.currency]) || { symbol: "$", locale: "en-US" };
  const cur = (appState.calcMetric && appState.currency === "USD")
    ? ((typeof CURRENCY_CONFIGS !== "undefined" && CURRENCY_CONFIGS.GBP) || { symbol: "£", locale: "en-GB" })
    : baseCur;
  const unitRate = Math.max(0.01, parseFloat((document.getElementById("calcRatePerUnit") || {}).value) || (appState.calcMetric ? 1.45 : 0.85));
  const peakSel = document.getElementById("calcPeakTierSelect");
  const peakKey = (peakSel && peakSel.value) || "NONE";
  const peakPerParcel = PEAK_SURCHARGE_PER_PARCEL[peakKey] || 0;
  if (peakSel) {
    const tierLabels = {
      NONE: `Off-Peak Base (${cur.symbol}0.00 / parcel)`,
      DEMAND_STD: `UPS Peak-of-Peak Ground (+${cur.symbol}0.75 / parcel)`,
      PEAK_OF_PEAK: `FedEx Peak-of-Peak Ground (+${cur.symbol}0.80 / parcel)`,
      AHS_PEAK: `Peak AHS Demand Surcharge (+${cur.symbol}11.90 / parcel)`,
      LPS_PEAK: `Peak LPS / Oversize Surcharge (+${cur.symbol}117.50 / parcel)`
    };
    Array.from(peakSel.options).forEach((opt) => {
      if (tierLabels[opt.value]) opt.textContent = tierLabels[opt.value];
    });
  }

  const setText = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
  const cubic = Math.round(l * w * h);
  if (appState.calcMetric) {
    setText("calcHeading", "2026 Carrier ÷5,000 vs ÷4,000 Metric DIM & Peak Surcharge Estimator");
    setText("calcSubheading", "Test metric carton dimensions (cm / kg), incremental kg rate, and Peak demand surcharges.");
    setText("lblCalcL", "Length (cm)");
    setText("lblCalcW", "Width (cm)");
    setText("lblCalcH", "Height (cm)");
    setText("lblCalcActWt", "Actual Wt (kg)");
    setText("lblCalcRate", `Incremental Rate (${cur.symbol} / kg)`);
    setText("lblCalcContractCard", "Contract Wt (÷5,000)");
    setText("lblCalcBilledCard", "Billed Wt (÷4,000)");

    const m5000 = checkMetricDimAndSizeTriggers(l, w, h, act, "METRIC_5000");
    const m4000 = checkMetricDimAndSizeTriggers(l, w, h, act, "METRIC_4000");
    const extraKg = Math.max(0, m4000.billableKg - m5000.billableKg);
    const dimMonthly = Math.round(extraKg * unitRate * vol);
    const peakMonthly = Math.round(peakPerParcel * vol);
    const monthlyLoss = dimMonthly + peakMonthly;
    const annualLoss = monthlyLoss * 12;
    setText("calcMonthlyVolLbl", vol.toLocaleString(cur.locale) + " shipments / mo");
    setText("calcWt166", m5000.billableKg + " kg");
    setText("calcWt139", m4000.billableKg + " kg");
    setText("calcCubic", cubic.toLocaleString(cur.locale) + " cm³");
    setText("calcMonthlyBleed", `${cur.symbol}${monthlyLoss.toLocaleString(cur.locale)} / month (${cur.symbol}${dimMonthly.toLocaleString(cur.locale)} volumetric + ${cur.symbol}${peakMonthly.toLocaleString(cur.locale)} Peak @ ${cur.symbol}${unitRate.toFixed(2)}/kg).`);
    setText("calcAnnualBleed", `${cur.symbol}${annualLoss.toLocaleString(cur.locale)} / yr`);
    setText("calcSurchargeTriggerBadge", `Volumetric basis: ${cubic.toLocaleString(cur.locale)} cm³ (÷5,000 = ${m5000.billableKg} kg vs ÷4,000 = ${m4000.billableKg} kg).`);
    return;
  }

  setText("calcHeading", "2026 ShipBob ÷166 vs ÷139 DIM & Peak Surcharge Estimator");
  setText("calcSubheading", "Test any carton dimension, incremental rate, and 2026 Peak tier to quantify dimensional and peak billing leakage.");
  setText("lblCalcL", "Length (in)");
  setText("lblCalcW", "Width (in)");
  setText("lblCalcH", "Height (in)");
  setText("lblCalcActWt", "Actual Wt (lb)");
  setText("lblCalcRate", `Incremental Rate (${cur.symbol} / lb)`);
  setText("lblCalcContractCard", "Contract Wt (÷166)");
  setText("lblCalcBilledCard", "Billed Wt (÷139)");

  const dim166 = cubic > 1728 && act >= 1 ? Math.ceil(cubic / 166) : Math.ceil(act);
  const dim139 = Math.ceil(cubic / 139);
  const bill166 = Math.max(Math.ceil(act), dim166);
  const bill139 = Math.max(Math.ceil(act), dim139);
  const extraLbs = Math.max(0, bill139 - bill166);
  const dimMonthly = Math.round(extraLbs * unitRate * vol);
  const peakMonthly = Math.round(peakPerParcel * vol);
  const monthlyLoss = dimMonthly + peakMonthly;
  const annualLoss = monthlyLoss * 12;

  const sorted = [Math.ceil(l), Math.ceil(w), Math.ceil(h)].sort((a, b) => b - a);
  const lgIn = sorted[0] + 2 * (sorted[1] + sorted[2]);
  const ahsHit = act >= 50 || sorted[0] > 48 || sorted[1] > 30 || lgIn > 105 || cubic > 10368;
  const lpsHit = act > 110 || sorted[0] > 96 || lgIn > 130 || cubic > 17280;

  setText("calcMonthlyVolLbl", vol.toLocaleString(cur.locale) + " shipments / mo");
  setText("calcWt166", bill166 + " lb");
  setText("calcWt139", bill139 + " lb");
  setText("calcCubic", cubic.toLocaleString(cur.locale) + " in³");
  setText("calcMonthlyBleed", `${cur.symbol}${monthlyLoss.toLocaleString(cur.locale)} / month (${cur.symbol}${dimMonthly.toLocaleString(cur.locale)} DIM + ${cur.symbol}${peakMonthly.toLocaleString(cur.locale)} Peak @ ${cur.symbol}${unitRate.toFixed(2)}/lb).`);
  setText("calcAnnualBleed", `${cur.symbol}${annualLoss.toLocaleString(cur.locale)} / yr`);
  setText("calcSurchargeTriggerBadge", `2026 Carrier Surcharge Check: L+G ${lgIn}" · ${lpsHit ? "Triggers LPS Oversize" : (ahsHit ? "Triggers AHS" : "Below 2026 AHS/LPS thresholds")}.`);
}
["calcL", "calcW", "calcH", "calcActWt", "calcMonthlyVol", "calcRatePerUnit", "calcPeakTierSelect"].forEach((id) => {
  const el = document.getElementById(id);
  if (el) el.addEventListener("input", updateDimCalculator);
  if (el && el.tagName === "SELECT") el.addEventListener("change", updateDimCalculator);
});
document.getElementById("calcJumpAuditBtn").addEventListener("click", () => switchTab("audit"));
updateDimCalculator();

// Ctrl+K Command Palette & J/K Keyboard Layer
const cmdModal = document.getElementById("cmdkModal");
const cmdInput = document.getElementById("cmdkInput");
const cmdListEl = document.getElementById("cmdkList");
const cmdActions = [
  { label: "Audit & Triage Workbench", run: () => switchTab("audit") },
  { label: "SKU Landed-COGS Subledger", run: () => switchTab("cogs") },
  { label: "2026 ShipBob 166 vs 139 DIM Calculator", run: () => switchTab("calculator") },
  { label: "Bookkeeper 10-Brand Practice Console ($199/mo)", run: () => switchTab("firm") },
  { label: "Formal Clause 5.7 Credit Demand Notice", run: () => switchTab("notice") },
  { label: "Open Pricing & Export Unlock Modal ($29 / $99 / $199)", run: openPaywall },
  { label: "Re-run 9-Rule Audit on Active CSVs", run: runAuditPipeline }
];

function renderCmdPalette(query = "") {
  const q = query.trim().toLowerCase();
  cmdListEl.innerHTML = "";
  cmdActions.filter((a) => a.label.toLowerCase().includes(q)).forEach((act) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "w-full text-left px-3 py-2 rounded hover:bg-slate-800 text-slate-200 flex justify-between items-center";
    btn.innerHTML = `<span>${escapeHtml(act.label)}</span><span class="text-slate-400">Enter</span>`;
    btn.addEventListener("click", () => { act.run(); cmdModal.classList.add("hidden"); });
    cmdListEl.appendChild(btn);
  });
}

function openCmdPalette() {
  cmdModal.classList.remove("hidden");
  cmdInput.value = "";
  renderCmdPalette("");
  setTimeout(() => cmdInput.focus(), 20);
}
document.getElementById("openCmdkBtn").addEventListener("click", openCmdPalette);
document.getElementById("closeCmdkBtn").addEventListener("click", () => cmdModal.classList.add("hidden"));
cmdModal.addEventListener("click", (e) => { if (e.target === cmdModal) cmdModal.classList.add("hidden"); });
cmdInput.addEventListener("input", () => renderCmdPalette(cmdInput.value));

const legalModal = document.getElementById("legalModal");
function openLegalModal() {
  if (!legalModal) return;
  lastTriggerEl = document.activeElement;
  legalModal.classList.remove("hidden");
  const cb = document.getElementById("closeLegalBtn");
  if (cb) cb.focus();
}
function closeLegalModal() {
  if (!legalModal || legalModal.classList.contains("hidden")) return;
  legalModal.classList.add("hidden");
  if (lastTriggerEl && typeof lastTriggerEl.focus === "function") lastTriggerEl.focus();
}
const openLegalBtn = document.getElementById("openLegalBtn");
const closeLegalBtn = document.getElementById("closeLegalBtn");
if (openLegalBtn) openLegalBtn.addEventListener("click", openLegalModal);
if (closeLegalBtn) closeLegalBtn.addEventListener("click", closeLegalModal);
if (legalModal) legalModal.addEventListener("click", (e) => { if (e.target === legalModal) closeLegalModal(); });

const restoreReceiptBtn = document.getElementById("restoreReceiptBtn");
const restoreErrEl = document.getElementById("restoreReceiptError");
function setRestoreError(msg) {
  if (restoreErrEl) {
    if (!msg) {
      restoreErrEl.innerHTML = "";
      restoreErrEl.classList.add("hidden");
    } else {
      restoreErrEl.innerHTML = `${escapeHtml(msg)} Need help? Email <a href="mailto:support@fulfillaudit.com" class="underline font-semibold text-[#B42318]">support@fulfillaudit.com</a> with your Whop email.`;
      restoreErrEl.classList.remove("hidden");
    }
  }
  if (msg) showToast(msg);
}
if (restoreReceiptBtn) {
  restoreReceiptBtn.addEventListener("click", async () => {
    const rid = (document.getElementById("restoreReceiptInput").value || "").trim();
    setRestoreError("");
    if (!rid) {
      setRestoreError("Enter your paid Whop receipt ID (pay_... or mem_...).");
      return;
    }
    if (rid.startsWith("ch_")) {
      setRestoreError("Public checkout IDs (ch_...) cannot unlock exports. Enter the pay_... or mem_... ID from your Whop confirmation email.");
      return;
    }
    if (!/^(pay|mem)_[A-Za-z0-9_-]{4,80}$/.test(rid)) {
      setRestoreError("Invalid format. Enter a Whop receipt ID starting with pay_... or mem_....");
      return;
    }
    restoreReceiptBtn.disabled = true;
    restoreReceiptBtn.textContent = "Verifying...";
    try {
      const vecHash = appState.normalized ? computeClientVecHash(appState.normalized.outboundZeroPiiVector) : "";
      const r = await fetch(`/api/checkout/whop/verify?id=${encodeURIComponent(rid)}${vecHash ? "&vec_hash=" + encodeURIComponent(vecHash) : ""}`);
      const d = await r.json().catch(() => ({}));
      if (r.ok && d && d.ok && d.unlock_token) {
        appState.unlockToken = d.unlock_token;
        appState.isUnlocked = true;
        try {
          localStorage.setItem("fulfillcheck_unlock_token", d.unlock_token);
          sessionStorage.setItem("fulfillcheck_unlock_token", d.unlock_token);
        } catch (_s) {}
        closePaywall();
        await runAuditPipeline();
        showToast("Purchase restored! Full exports unlocked.");
      } else {
        setRestoreError((d && d.error) || `Could not verify receipt ID (HTTP ${r.status}).`);
      }
    } catch (_e) {
      setRestoreError("Unable to reach verification endpoint. Please retry.");
    } finally {
      restoreReceiptBtn.disabled = false;
      restoreReceiptBtn.textContent = "Verify & Unlock";
    }
  });
}

function getActiveOpenModal() {
  for (const id of ["paywallModal", "mapperModal", "cmdkModal", "legalModal"]) {
    const el = document.getElementById(id);
    if (el && !el.classList.contains("hidden")) return el;
  }
  return null;
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Tab") {
    const openModal = getActiveOpenModal();
    if (openModal) {
      const focusables = Array.from(openModal.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])')).filter((el) => el.offsetParent !== null);
      if (focusables.length > 0) {
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
      return;
    }
  }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    cmdModal.classList.contains("hidden") ? openCmdPalette() : cmdModal.classList.add("hidden");
    return;
  }
  if (e.key === "Escape") {
    cmdModal.classList.add("hidden");
    document.getElementById("mapperModal").classList.add("hidden");
    closeLegalModal();
    closePaywall();
    return;
  }
  const tag = (document.activeElement && document.activeElement.tagName) || "";
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
  if (appState.activeTab === "audit" && appState.auditResult && appState.auditResult.findings) {
    const maxIdx = Math.max(0, appState.auditResult.findings.length - 1);
    if (e.key.toLowerCase() === "j") { appState.cursorIdx = Math.min(maxIdx, appState.cursorIdx + 1); renderAllViews(); }
    if (e.key.toLowerCase() === "k") { appState.cursorIdx = Math.max(0, appState.cursorIdx - 1); renderAllViews(); }
  }
});

// Boot initial audit 100% locally in browser RAM (0 network requests on cold boot or audit; only verifies on Whop return redirect)
(async function initFulfillCheck() {
  syncRateInputsFromPreset(document.getElementById("presetSelect").value || "SHIPBOB");
  const demoBtn = document.getElementById("instantDemoUnlockBtn");
  if (demoBtn) demoBtn.classList.add("hidden");

  try {
    const savedTok = localStorage.getItem("fulfillcheck_unlock_token") || sessionStorage.getItem("fulfillcheck_unlock_token");
    if (savedTok && savedTok.startsWith("cl_tok.")) {
      appState.unlockToken = savedTok;
      appState.isUnlocked = true;
    }
    const params = new URLSearchParams(window.location.search);
    let pendingId = "";
    let pendingNonce = (params.get("nonce") || "").trim();
    try {
      const savedPending = JSON.parse(sessionStorage.getItem("fulfillcheck_pending_checkout") || "null");
      if (savedPending && savedPending.checkout_id) pendingId = savedPending.checkout_id;
      if (!pendingNonce && savedPending && savedPending.checkout_nonce) pendingNonce = savedPending.checkout_nonce;
    } catch (_p) {}
    const receiptId = params.get("receipt_id") || params.get("payment_id") || params.get("checkout_id") || params.get("id") || pendingId;
    if (params.get("whop_status") === "success" && receiptId) {
      const verifyUrl = ["", "api", "checkout", "whop", "verify"].join("/") + "?id=" + encodeURIComponent(receiptId) + (pendingNonce ? "&nonce=" + encodeURIComponent(pendingNonce) : "");
      const r = await fetch(verifyUrl);
      const d = await r.json();
      if (d && d.ok && d.unlock_token) {
        appState.unlockToken = d.unlock_token;
        appState.isUnlocked = true;
        try {
          localStorage.setItem("fulfillcheck_unlock_token", d.unlock_token);
          sessionStorage.setItem("fulfillcheck_unlock_token", d.unlock_token);
          window.history.replaceState({}, "", window.location.pathname);
        } catch (_s) {}
        showToast("Whop payment verified! Full Dispute Workbook & ERP journals unlocked.");
      }
    }
  } catch (_e) {
    // Offline or standalone preview
  }
  await runAuditPipeline();
})();
