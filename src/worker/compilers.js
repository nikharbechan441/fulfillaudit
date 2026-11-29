/**
 * FulfillCheck — Zero-API Accounting Journal & Legal Dispute Notice Compilers
 * Includes P0 QBO 1,000-row tail-rollup protection, P2 CSV formula-injection guard,
 * and Multi-3PL preset branding.
 */

import { AUDIT_RULE_META, CURRENCY_CONFIGS } from "../shared/constants-2026.js";

function csvCell(val) {
  let s = String(val ?? "");
  // Neutralize spreadsheet formula injection (=, +, @, or non-numeric -)
  if (/^[=+@\t\r]/.test(s) || (/^-/.test(s) && !/^-\d+(\.\d+)?$/.test(s))) {
    s = "'" + s;
  }
  if (s.includes(",") || s.includes('"') || s.includes("\n") || s.includes("\r")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function centsToDollarsStr(cents) {
  return (Math.round(Number(cents) || 0) / 100).toFixed(2);
}

// Derive journal date (end of the audited month) and journal number from opts.auditDate (YYYY-MM-DD)
function deriveJournalDefaults(opts) {
  const m = /^(\d{4})-(\d{2})-\d{2}$/.exec(String(opts.auditDate || ""));
  if (!m) return { date: "2026-11-30", no: "CL-2026-11" };
  const year = Number(m[1]);
  const month = Number(m[2]);
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return { date: `${m[1]}-${m[2]}-${String(lastDay).padStart(2, "0")}`, no: `CL-${m[1]}-${m[2]}` };
}

function amountStrToCents(s) {
  return Math.round(parseFloat(s || "0") * 100) || 0;
}

export function compileQboJournalCsv(cogsData, skuLabelsBySlot = {}, opts = {}) {
  const cur = CURRENCY_CONFIGS[opts.currency] || CURRENCY_CONFIGS.USD;
  const jd = deriveJournalDefaults(opts);
  const journalNo = opts.journalNo || jd.no;
  const journalDate = opts.journalDate || jd.date;
  const qboFulfillmentAccount = opts.qboFulfillmentAccount || "Cost of Goods Sold:3PL Fulfillment & Freight-Out";
  const qboClaimsAccount = opts.qboClaimsAccount || "Other Current Assets:3PL Billing Claims Receivable";
  const qboClearingAccount = opts.qboClearingAccount || "Accounts Payable:3PL Fulfillment Clearing";
  const rows = [
    ["Journal No.", "Journal Date", "Account Name", "Journal/Description", "Debits", "Credits"]
  ];

  const positiveAllocs = (cogsData.allocations || []).filter((a) => a.allocated_3pl_cents > 0);
  // Reserve space for header (1), Claims Receivable (1), AP Clearing Credit (1) -> max 997 individual SKU lines
  const MAX_INDIVIDUAL_SKU_ROWS = 997;
  let sumDebitCents = 0;

  if (positiveAllocs.length <= MAX_INDIVIDUAL_SKU_ROWS) {
    for (const alloc of positiveAllocs) {
      const skuCode = skuLabelsBySlot[alloc.sku_slot] || `SKU-SLOT-${alloc.sku_slot}`;
      sumDebitCents += alloc.allocated_3pl_cents;
      rows.push([
        journalNo,
        journalDate,
        qboFulfillmentAccount,
        `${skuCode} (${alloc.units_shipped} units @ ${cur.symbol}${centsToDollarsStr(alloc.landed_3pl_per_unit_cents)}/u — ${cogsData.basis} basis)`,
        centsToDollarsStr(alloc.allocated_3pl_cents),
        ""
      ]);
    }
  } else {
    for (let i = 0; i < MAX_INDIVIDUAL_SKU_ROWS - 1; i++) {
      const alloc = positiveAllocs[i];
      const skuCode = skuLabelsBySlot[alloc.sku_slot] || `SKU-SLOT-${alloc.sku_slot}`;
      sumDebitCents += alloc.allocated_3pl_cents;
      rows.push([
        journalNo,
        journalDate,
        qboFulfillmentAccount,
        `${skuCode} (${alloc.units_shipped} units @ ${cur.symbol}${centsToDollarsStr(alloc.landed_3pl_per_unit_cents)}/u — ${cogsData.basis} basis)`,
        centsToDollarsStr(alloc.allocated_3pl_cents),
        ""
      ]);
    }
    let tailCents = 0;
    let tailUnits = 0;
    for (let i = MAX_INDIVIDUAL_SKU_ROWS - 1; i < positiveAllocs.length; i++) {
      tailCents += positiveAllocs[i].allocated_3pl_cents;
      tailUnits += positiveAllocs[i].units_shipped;
    }
    sumDebitCents += tailCents;
    rows.push([
      journalNo,
      journalDate,
      qboFulfillmentAccount,
      `Consolidated Tail SKUs (${positiveAllocs.length - (MAX_INDIVIDUAL_SKU_ROWS - 1)} SKUs, ${tailUnits} units)`,
      centsToDollarsStr(tailCents),
      ""
    ]);
  }

  const claimsCents = Math.round(Number(cogsData.disputed_claims_receivable_cents) || 0);
  if (claimsCents > 0) {
    sumDebitCents += claimsCents;
    rows.push([
      journalNo,
      journalDate,
      qboClaimsAccount,
      "3PL Disputed Overcharges Pending Credit",
      centsToDollarsStr(claimsCents),
      ""
    ]);
  }

  const apCreditCents = sumDebitCents;
  rows.push([
    journalNo,
    journalDate,
    qboClearingAccount,
    `Total Gross 3PL Invoices Reconciled (${journalNo})`,
    "",
    centsToDollarsStr(apCreditCents)
  ]);

  const emittedDebitCents = rows.slice(1).reduce((a, r) => a + amountStrToCents(r[4]), 0);
  const emittedCreditCents = rows.slice(1).reduce((a, r) => a + amountStrToCents(r[5]), 0);

  return {
    csv: rows.map((r) => r.map(csvCell).join(",")).join("\n"),
    rowCount: rows.length,
    sumDebitCents: emittedDebitCents,
    sumCreditCents: emittedCreditCents,
    isBalanced: emittedDebitCents === emittedCreditCents && emittedDebitCents > 0 && rows.length <= 1000
  };
}

export function compileXeroManualJournalCsv(cogsData, skuLabelsBySlot = {}, opts = {}) {
  const cur = CURRENCY_CONFIGS[opts.currency] || CURRENCY_CONFIGS.USD;
  const narration = opts.narration || `Monthly 3PL Landed-COGS & Claims Split (${cur.code})`;
  const journalDate = opts.journalDate || deriveJournalDefaults(opts).date;
  const coaFulfillment = opts.coaFulfillment || "310";
  const coaClaimsAsset = opts.coaClaimsAsset || "625";
  const coaClearing = opts.coaClearing || "805";
  const XERO_DEFAULT_TAX_RATES = {
    USD: "Tax Exempt (0%)",
    CAD: "Tax Exempt (0%)",
    GBP: "No VAT",
    EUR: "No VAT",
    AUD: "BAS Excluded",
    NZD: "No GST",
    ZAR: "Standard Rate Purchases (15%)"
  };
  const xeroTaxRate = opts.xeroTaxRate || XERO_DEFAULT_TAX_RATES[cur.code] || "Tax Exempt (0%)";

  const rows = [
    ["*Narration", "*Date", "Description", "*AccountCode", "*TaxRate", "*Amount", "TrackingName1", "TrackingOption1"]
  ];

  let netSignedCents = 0;

  for (const alloc of (cogsData.allocations || [])) {
    if (alloc.allocated_3pl_cents <= 0) continue;
    const skuCode = skuLabelsBySlot[alloc.sku_slot] || `SKU-SLOT-${alloc.sku_slot}`;
    netSignedCents += alloc.allocated_3pl_cents;
    rows.push([
      narration,
      journalDate,
      `3PL Landed Fulfillment COGS — ${skuCode} (${alloc.units_shipped} units, ${cogsData.basis} basis)`,
      coaFulfillment,
      xeroTaxRate,
      centsToDollarsStr(alloc.allocated_3pl_cents),
      "SKU",
      skuCode
    ]);
  }

  const claimsCents = Math.round(Number(cogsData.disputed_claims_receivable_cents) || 0);
  if (claimsCents > 0) {
    netSignedCents += claimsCents;
    rows.push([
      narration,
      journalDate,
      "Disputed 3PL Overcharges & Stalled Parcel Claims Receivable",
      coaClaimsAsset,
      xeroTaxRate,
      centsToDollarsStr(claimsCents),
      "SKU",
      "CLAIMS-POOL"
    ]);
  }

  const creditCents = -netSignedCents;
  netSignedCents += creditCents;
  rows.push([
    narration,
    journalDate,
    "Gross 3PL Weekly Invoices Clearing",
    coaClearing,
    xeroTaxRate,
    centsToDollarsStr(creditCents),
    "SKU",
    "ALL"
  ]);

  const emittedNetCents = rows.slice(1).reduce((a, r) => a + amountStrToCents(r[5]), 0);
  return {
    csv: rows.map((r) => r.map(csvCell).join(",")).join("\n"),
    rowCount: rows.length,
    netSignedCents: emittedNetCents,
    isBalanced: emittedNetCents === 0 && rows.length > 2
  };
}

export function compileClause57NoticeMarkdown(auditResult, opts = {}) {
  const cur = CURRENCY_CONFIGS[opts.currency] || CURRENCY_CONFIGS.USD;
  const brandName = opts.brandName || "Merchant Account";
  const s = auditResult.summary;
  const providerLabel = s.preset_label || "3PL Fulfillment Provider";
  const clauseRef = s.clause_ref || "3PL Service Agreement Billing Dispute Clause";
  const invoiceList = Array.isArray(opts.invoiceIds) && opts.invoiceIds.length > 0
    ? opts.invoiceIds.join(", ")
    : "Attached Q4 2026 Billing Statement(s)";

  if (!s.flagged_count || s.flagged_count === 0) {
    return [
      `# BILLING AUDIT SUMMARY — NO VARIANCE CANDIDATES FLAGGED`,
      `**Provider:** ${providerLabel}`,
      `**Account:** ${brandName}`,
      `**Audit Date:** ${s.audit_date}`,
      `**Referenced Invoice(s):** ${invoiceList}`,
      ``,
      `No billing exceptions exceeded the selected 3PL policy / MSA rate card thresholds on the referenced statement(s). Your QBO/Xero Landed-COGS journals remain ready for monthly close.`
    ].join("\n");
  }

  const hasFeeSplit = s.fee_credit_recoverable_cents !== undefined && Number(s.total_recoverable_cents) > Number(s.fee_credit_recoverable_cents);
  const invoiceCreditCents = hasFeeSplit ? Number(s.fee_credit_recoverable_cents) : Number(s.total_recoverable_cents);
  const portalCargoCents = hasFeeSplit ? (Number(s.total_recoverable_cents) - Number(s.fee_credit_recoverable_cents)) : 0;
  const isShipBob = !s.preset_id || s.preset_id === "SHIPBOB";

  const lines = [
    `# FORMAL BILLING DISPUTE & CREDIT REQUEST NOTICE`,
    `**To:** ${providerLabel} Billing & Merchant Reconciliation Team`,
    `**From:** ${brandName}`,
    `**Notice Date:** ${s.audit_date}`,
    `**Referenced Invoice(s):** ${invoiceList}`,
    `**Invoice Credit Requested:** **${cur.symbol}${centsToDollarsStr(invoiceCreditCents)} ${cur.code}** (${s.flagged_count} flagged exceptions${portalCargoCents > 0 ? `; excludes ${cur.symbol}${centsToDollarsStr(portalCargoCents)} ${cur.code} Lost-in-Transit cargo claim filed via Claims Portal` : ""})`,
    ``,
    `> *Pre-Dispute Note: Figures below are variance candidates computed from the exports provided and ${providerLabel}'s published policy as configured, not a confirmed overcharge. Window lengths cited are per published terms and may differ under your signed agreement; confirm negotiated rates, fuel caps and multi-box exceptions before submission.*`,
    ``,
    `## 1. ${Number(s.min_clause57_days_left) > 0 ? "Contractual Preservation of Rights" : "Goodwill Billing Reconciliation Request"}`,
    (() => {
      const daysLeft = Number(s.min_clause57_days_left) || 0;
      const totalFmt = `**${cur.symbol}${centsToDollarsStr(invoiceCreditCents)} ${cur.code}**`;
      if (daysLeft > 0) {
        return isShipBob
          ? `Pursuant to **${clauseRef}**, ${brandName} hereby submits timely written notice disputing ${totalFmt} in erroneous fulfillment fees, premature peak demand surcharges, dimensional handling misclassifications, accessorial fee drift, storage honeycombing, and inbound WRO/URO variances within the contractual **30-calendar-day invoice dispute window** (${daysLeft} days remaining on earliest referenced statement) and **45-calendar-day EDD claim window**.`
          : `Pursuant to **${clauseRef}**, ${brandName} hereby submits written notice disputing ${totalFmt} in billing variance candidates (${daysLeft} days remaining against the 30-day baseline benchmark; verify exact notice window in your active 3PL MSA).`;
      }
      return `While the earliest referenced statement is past the 30-calendar-day baseline dispute window (${Math.abs(daysLeft)} day(s) elapsed since window close), ${brandName} respectfully requests an out-of-window goodwill billing reconciliation and credit review under **${clauseRef}** for ${totalFmt} in documented variance candidates.`;
    })(),
    ``,
    `## 2. Summary of Flagged Billing Variance Candidates by Category`,
    `| Rule Code | Variance Candidate Category | Governing Policy / Tariff Rule | Count | Credit Requested (${cur.code}) |`,
    `| :--- | :--- | :--- | ---: | ---: |`
  ];

  for (const code of Object.keys(AUDIT_RULE_META)) {
    const bucket = s.by_rule && s.by_rule[code];
    if (!bucket || bucket.count === 0) continue;
    let bucketCents = bucket.recoverable_cents;
    let bucketCount = bucket.count;
    let categoryTitle = bucket.title;
    if (code === "STALLED_NCT_LIT" && portalCargoCents > 0) {
      bucketCents = Math.max(0, bucket.recoverable_cents - portalCargoCents);
      if (bucketCents === 0 && bucketCount <= 1) continue;
      if (bucketCents > 0) {
        categoryTitle = "Unclaimed No-Carrier-Tracking (NCT) Fulfillment Credits (LIT cargo routed to Claims Portal)";
      }
    }
    const rawRuleClause = (AUDIT_RULE_META[code] && AUDIT_RULE_META[code].clauseRef) || clauseRef;
    const ruleClause = isShipBob
      ? rawRuleClause
      : (/Clause (5\.7|8\.3|13\.1)/i.test(rawRuleClause) ? clauseRef : rawRuleClause);
    lines.push(
      `| \`${code}\` | ${categoryTitle} | ${ruleClause} | ${bucketCount} | ${cur.symbol}${centsToDollarsStr(bucketCents)} |`
    );
  }

  lines.push(
    ``,
    `## 3. Requested Resolution`,
    `Please apply an itemized credit memo totaling **${cur.symbol}${centsToDollarsStr(invoiceCreditCents)} ${cur.code}** to our Merchant Billing Ledger against the attached Excel Dispute Workbook (\`fulfillaudit_dispute_workbook.xlsx\`), which includes live \`=Billed-Expected\` recalculation formulas, exact \`Invoice ID\`, \`Shipment ID\`, \`Tracking Information\`, and exterior dimensions for each line item.`
  );

  if (portalCargoCents > 0) {
    lines.push(
      ``,
      `## 4. Separate Lost-in-Transit Claims Portal Filing`,
      `**${cur.symbol}${centsToDollarsStr(portalCargoCents)} ${cur.code}** in Lost-in-Transit cargo replacement claim(s) is tracked outside vendor invoice billing credits and should be submitted directly in the **${isShipBob ? "ShipBob Claims Portal" : `${providerLabel} Claims Portal`}** using \`fulfillaudit_claims_portal_lit.csv\` (${isShipBob ? "Nov 2026 Clause 13.1 uninsured caps: $100 non-Economy paid after carrier settlement / $25 Standard Economy; 7–45d post-EDD LIT window & 30d NCT/damage window" : "per carrier/3PL lost-in-transit claim terms"}).`
    );
  }

  lines.push(
    ``,
    `Sincerely,`,
    `${brandName} Finance & Operations`
  );

  return lines.join("\n");
}

function fmtAllowlistMoney(cents, cur) {
  const safeCents = Number.isFinite(Number(cents)) ? Math.max(0, Math.round(Number(cents))) : 0;
  return cur.symbol + (safeCents / 100).toLocaleString(cur.locale || "en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

export function serializeAggregatedAuditForAi(dto = {}) {
  const safeDto = dto && typeof dto === "object" ? dto : {};
  const allowedRegions = new Set(["US 3PL", "UK 3PL", "Custom 3PL"]);
  const profileRegion = allowedRegions.has(safeDto.profileRegion) ? safeDto.profileRegion : "US 3PL";
  const curKey = Object.prototype.hasOwnProperty.call(CURRENCY_CONFIGS, safeDto.currency) ? safeDto.currency : "USD";
  const cur = CURRENCY_CONFIGS[curKey] || CURRENCY_CONFIGS.USD;
  const auditDate = /^\d{4}-\d{2}-\d{2}$/.test(String(safeDto.auditDate || ""))
    ? String(safeDto.auditDate)
    : "2026-11-15";

  const clampCents = (v) => (Number.isFinite(Number(v)) ? Math.max(0, Math.round(Number(v))) : 0);
  const grossSpendCents = clampCents(safeDto.grossSpendCents);
  const varianceTotalCents = clampCents(safeDto.varianceTotalCents);
  const feeCreditCents = clampCents(safeDto.feeCreditCents);
  const cargoClaimCents = clampCents(safeDto.cargoClaimCents);
  const netLandedCogsCents = clampCents(safeDto.netLandedCogsCents);
  const claimsReceivableCents = clampCents(safeDto.claimsReceivableCents);
  const apClearingCents = clampCents(safeDto.apClearingCents);
  const variancePct = grossSpendCents > 0 ? ((varianceTotalCents / grossSpendCents) * 100).toFixed(1) : "0.0";

  const lines = [
    "Review these anonymized 3PL invoice audit totals from FulfillAudit (zero customer PII or row IDs included) and help me draft a concise escalation email to my 3PL account manager:",
    "",
    `Profile: ${profileRegion} | Currency: ${cur.code} | Audit As-Of Date: ${auditDate}`,
    `Gross 3PL Spend: ${fmtAllowlistMoney(grossSpendCents, cur)}`,
    `Verified Variance Candidates: ${fmtAllowlistMoney(varianceTotalCents, cur)} (${variancePct}%${cargoClaimCents > 0 ? `; includes ${fmtAllowlistMoney(feeCreditCents, cur)} invoice fee credits + ${fmtAllowlistMoney(cargoClaimCents, cur)} Claims Portal LIT cargo` : ""})`,
    `Net Landed COGS Pool: ${fmtAllowlistMoney(netLandedCogsCents, cur)}`,
    `Balanced GL Proof: DR Landed COGS ${fmtAllowlistMoney(netLandedCogsCents, cur)} + DR Claims Receivable ${fmtAllowlistMoney(claimsReceivableCents, cur)} = CR AP Clearing ${fmtAllowlistMoney(apClearingCents, cur)}`,
    "",
    "Per-Rule Rollups (Aggregated Totals Only):"
  ];

  const rawRollups = Array.isArray(safeDto.ruleRollups) ? safeDto.ruleRollups : [];
  let addedRule = 0;
  for (const r of rawRollups) {
    if (!r || !Object.prototype.hasOwnProperty.call(AUDIT_RULE_META, r.ruleCode)) continue;
    const cnt = clampCents(r.count);
    const totalCents = clampCents(r.totalCents);
    if (cnt <= 0 || totalCents <= 0) continue;
    const cleanTitle = String(AUDIT_RULE_META[r.ruleCode].title || r.ruleCode).replace(/`/g, "");
    lines.push(`- ${cleanTitle}: ${cnt} ${cnt === 1 ? "item" : "items"}, ${fmtAllowlistMoney(totalCents, cur)}`);
    addedRule += 1;
  }
  if (addedRule === 0) {
    lines.push("- No variance exceptions flagged above contracted thresholds.");
  }

  if (safeDto.isPreviewMode !== false) {
    lines.push(
      "",
      "[SUMMARY ONLY - All flagged Order IDs, tracking evidence, .xlsx dispute workbook, and QBO/Xero journals require unlock at fulfillaudit.com]"
    );
  }

  const out = lines.join("\n");
  if (
    /@/.test(out) ||
    /\b\d{8,}\b/.test(out) ||
    /\b1Z[0-9A-Z]{8,}\b/i.test(out) ||
    /[a-z0-9_-]+\.(?:csv|xlsx)\b/i.test(out)
  ) {
    throw new Error("Allowlist serializer blocked disallowed identifier pattern.");
  }
  return out;
}
