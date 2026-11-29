// Auto-bundled 100% client-side engine & single-source sample fixtures for Cloudflare Workers Static Assets (`./src/client`)

/**
 * FulfillCheck — Verified 2026 Multi-3PL, UPS, FedEx, USPS & ERP Constants
 */

const FORBIDDEN_PII_KEYS = Object.freeze([
  "customer_name",
  "customername",
  "email",
  "customer_email",
  "shipping_name",
  "shipping_address1",
  "shipping_address2",
  "shipping_street",
  "shipping_phone",
  "billing_name",
  "billing_address1",
  "phone",
  "recipient_name",
  "recipient_email",
  "nombre",
  "nombre_cliente",
  "direccion",
  "telefone",
  "telefono",
  "cpf",
  "cpf_cliente",
  "cnpj",
  "postcode",
  "postal_code",
  "destinatario",
  "morada",
  "adresse",
  "first_name",
  "last_name",
  "firstname",
  "lastname",
  "billing_address2",
  "billing_street",
  "billing_phone",
  "buyer_name",
  "buyer_email",
  "buyer_phone_number",
  "phone_number",
  "mobile_phone",
  "shipping_company",
  "billing_company",
  "tax_id",
  "ssn",
  "vat_number",
  "ip_address"
]);

const METRIC_DIM_DIVISORS_2026 = Object.freeze({
  METRIC_5000: {
    id: "METRIC_5000",
    label: "DHL / FedEx Intl / UPS Worldwide (cm ÷ 5,000)",
    divisor: 5000
  },
  METRIC_4000: {
    id: "METRIC_4000",
    label: "Australia Post / StarTrack / UK Evri (cm ÷ 4,000)",
    divisor: 4000
  },
  METRIC_6000: {
    id: "METRIC_6000",
    label: "IATA Air Freight / Cross-Border (cm ÷ 6,000)",
    divisor: 6000
  }
});

const CURRENCY_CONFIGS = Object.freeze({
  USD: { code: "USD", symbol: "$", locale: "en-US", xlsxNumFmt: "$#,##0.00" },
  GBP: { code: "GBP", symbol: "£", locale: "en-GB", xlsxNumFmt: "£#,##0.00" },
  EUR: { code: "EUR", symbol: "€", locale: "de-DE", xlsxNumFmt: "€#,##0.00" },
  AUD: { code: "AUD", symbol: "A$", locale: "en-AU", xlsxNumFmt: '"A$"#,##0.00' },
  CAD: { code: "CAD", symbol: "C$", locale: "en-CA", xlsxNumFmt: '"C$"#,##0.00' },
  MXN: { code: "MXN", symbol: "MX$", locale: "es-MX", xlsxNumFmt: '"MX$"#,##0.00' },
  BRL: { code: "BRL", symbol: "R$", locale: "pt-BR", xlsxNumFmt: '"R$"#,##0.00' },
  ZAR: { code: "ZAR", symbol: "R", locale: "en-ZA", xlsxNumFmt: '"R "#,##0.00' }
});

const DIM_DIVISORS_2026 = Object.freeze({
  US_DOMESTIC: {
    id: "US_DOMESTIC",
    label: "US Domestic (÷ 166 over 1,728 in³)",
    divisor: 166,
    minCubicInchesForDim: 1728,
    competitorWrongDivisor: 139
  },
  INTL_CA_UK_EU: {
    id: "INTL_CA_UK_EU",
    label: "US-to-Intl / Canada / UK / EU (÷ 139)",
    divisor: 139,
    minCubicInchesForDim: 0,
    competitorWrongDivisor: null,
    notes: "Standard international commercial divisor"
  },
  AUSTRALIA: {
    id: "AUSTRALIA",
    label: "Australia Domestic (÷ 110)",
    divisor: 110,
    minCubicInchesForDim: 0,
    competitorWrongDivisor: null,
    notes: "Australia domestic cubic divisor"
  }
});

const THREE_PL_PRESETS = Object.freeze({
  SHIPBOB: {
    id: "SHIPBOB",
    label: "ShipBob (US)",
    rateSource: "published_policy",
    defaultCurrency: "USD",
    unitSystem: "imperial",
    dimDivisor: 166,
    minCubicDim: 1728,
    includedFreePicks: 4,
    extraPickRateCents: 35,
    storageMinCapCents: 0,
    accountFeeCapCents: 0,
    vasMonthlyCapCents: 10000,
    clauseRef: "ShipBob ToS Clause 5.7 & Clause 13.1"
  },
  SHIPHERO: {
    id: "SHIPHERO",
    label: "ShipHero Fulfillment",
    rateSource: "editable_msa_template",
    defaultCurrency: "USD",
    unitSystem: "imperial",
    dimDivisor: 139,
    minCubicDim: 0,
    includedFreePicks: 1,
    extraPickRateCents: 40,
    storageMinCapCents: 30000,
    accountFeeCapCents: 19900,
    vasMonthlyCapCents: 10000,
    clauseRef: "ShipHero MSA Billing Reconciliation Clause"
  },
  SHIPMONK: {
    id: "SHIPMONK",
    label: "ShipMonk",
    rateSource: "editable_msa_template",
    defaultCurrency: "USD",
    unitSystem: "imperial",
    dimDivisor: 139,
    minCubicDim: 1728,
    includedFreePicks: 1,
    extraPickRateCents: 50,
    storageMinCapCents: 25000,
    accountFeeCapCents: 0,
    vasMonthlyCapCents: 10000,
    clauseRef: "ShipMonk SLA & Billing Dispute Terms"
  },
  RED_STAG: {
    id: "RED_STAG",
    label: "Red Stag Fulfillment",
    rateSource: "editable_msa_template",
    defaultCurrency: "USD",
    unitSystem: "imperial",
    dimDivisor: 166,
    minCubicDim: 1728,
    includedFreePicks: 1,
    extraPickRateCents: 65,
    storageMinCapCents: 50000,
    accountFeeCapCents: 0,
    vasMonthlyCapCents: 15000,
    clauseRef: "Red Stag Fulfillment Accuracy Guarantee"
  },
  CUSTOM: {
    id: "CUSTOM",
    label: "Custom 3PL Rate Card",
    rateSource: "editable_msa_template",
    defaultCurrency: "USD",
    unitSystem: "imperial",
    dimDivisor: 166,
    minCubicDim: 1728,
    includedFreePicks: 4,
    extraPickRateCents: 35,
    storageMinCapCents: 25000,
    accountFeeCapCents: 0,
    vasMonthlyCapCents: 10000,
    clauseRef: "Contracted 3PL Rate Agreement"
  },
  AMAZON_FBA: {
    id: "AMAZON_FBA",
    label: "Amazon FBA (Global US/UK/EU/CA/AU)",
    rateSource: "editable_msa_template",
    dimDivisor: 139,
    metricDivisor: 5000,
    unitSystem: "imperial",
    defaultCurrency: "USD",
    minCubicDim: 0,
    includedFreePicks: 1,
    extraPickRateCents: 0,
    storageMinCapCents: 0,
    accountFeeCapCents: 3999,
    vasMonthlyCapCents: 10000,
    clauseRef: "Amazon FBA Fee Schedule & Reimbursement Policy"
  },
  WALMART_WFS: {
    id: "WALMART_WFS",
    label: "Walmart WFS (US)",
    rateSource: "editable_msa_template",
    dimDivisor: 139,
    unitSystem: "imperial",
    defaultCurrency: "USD",
    minCubicDim: 0,
    includedFreePicks: 1,
    extraPickRateCents: 0,
    storageMinCapCents: 0,
    accountFeeCapCents: 0,
    vasMonthlyCapCents: 10000,
    clauseRef: "Walmart Fulfillment Services (WFS) Fee Schedule"
  },
  TIKTOK_FBT: {
    id: "TIKTOK_FBT",
    label: "TikTok Shop FBT (US/UK/SEA)",
    rateSource: "editable_msa_template",
    dimDivisor: 166,
    metricDivisor: 5000,
    unitSystem: "imperial",
    defaultCurrency: "USD",
    minCubicDim: 1728,
    includedFreePicks: 2,
    extraPickRateCents: 30,
    storageMinCapCents: 0,
    accountFeeCapCents: 0,
    vasMonthlyCapCents: 10000,
    clauseRef: "Fulfilled by TikTok Shop (FBT) Rate Card"
  },
  MERCADO_LIBRE_FULL: {
    id: "MERCADO_LIBRE_FULL",
    label: "Mercado Libre Full (LATAM)",
    rateSource: "editable_msa_template",
    dimDivisor: 5000,
    metricDivisor: 5000,
    unitSystem: "metric",
    defaultCurrency: "MXN",
    minCubicDim: 0,
    includedFreePicks: 1,
    extraPickRateCents: 0,
    storageMinCapCents: 0,
    accountFeeCapCents: 0,
    vasMonthlyCapCents: 10000,
    clauseRef: "Mercado Envíos Full Billing & Cubic Rules"
  },
  SHOPEE_LAZADA: {
    id: "SHOPEE_LAZADA",
    label: "Shopee / Lazada Fulfilled (APAC)",
    rateSource: "editable_msa_template",
    dimDivisor: 5000,
    metricDivisor: 5000,
    unitSystem: "metric",
    defaultCurrency: "USD",
    minCubicDim: 0,
    includedFreePicks: 1,
    extraPickRateCents: 0,
    storageMinCapCents: 0,
    accountFeeCapCents: 0,
    vasMonthlyCapCents: 5000,
    clauseRef: "Shopee / Lazada Warehouse & Shipping Fee Terms"
  },
  ROYAL_MAIL_EVRI: {
    id: "ROYAL_MAIL_EVRI",
    label: "UK / EU (Royal Mail, Evri & DHL Parcel)",
    rateSource: "editable_msa_template",
    dimDivisor: 5000,
    metricDivisor: 5000,
    unitSystem: "metric",
    defaultCurrency: "GBP",
    minCubicDim: 0,
    includedFreePicks: 2,
    extraPickRateCents: 35,
    storageMinCapCents: 20000,
    accountFeeCapCents: 0,
    vasMonthlyCapCents: 10000,
    clauseRef: "UK/EU Carrier Volumetric (÷5,000) SLA"
  },
  TAKEALOT_ZA: {
    id: "TAKEALOT_ZA",
    label: "Takealot / Bob Go (South Africa)",
    rateSource: "editable_msa_template",
    dimDivisor: 5000,
    metricDivisor: 5000,
    unitSystem: "metric",
    defaultCurrency: "ZAR",
    minCubicDim: 0,
    includedFreePicks: 1,
    extraPickRateCents: 0,
    storageMinCapCents: 0,
    accountFeeCapCents: 40000,
    vasMonthlyCapCents: 10000,
    clauseRef: "SA Courier Volumetric (÷5,000) & Fulfilment Schedule"
  }
});

const PEAK_WINDOWS_2026 = Object.freeze({
  UPS: {
    sizeWindow: { start: "2026-09-27", end: "2027-01-16" },
    resAirWindow: { start: "2026-10-25", end: "2027-01-16" },
    peakOfPeak: { start: "2026-11-22", end: "2026-12-26" }
  },
  FEDEX: {
    sizeWindow: { start: "2026-09-28", end: "2027-01-17" },
    resAirWindow: { start: "2026-10-26", end: "2027-01-17" },
    peakOfPeak: { start: "2026-11-23", end: "2026-12-27" }
  },
  USPS: {
    sizeWindow: { start: "2026-10-04", end: "2027-01-17" },
    resAirWindow: { start: "2026-10-04", end: "2027-01-17" },
    peakOfPeak: { start: "2026-11-22", end: "2026-12-27" }
  }
});

const SIZE_WEIGHT_THRESHOLDS_2026 = Object.freeze({
  AHS: {
    minActualWeightLbs: 50,
    maxLongestSideIn: 48,
    maxSecondSideIn: 30,
    maxLengthPlusGirthIn: 105,
    maxCubicInches: 10368
  },
  LPS: {
    minActualWeightLbsExclusive: 110,
    maxLongestSideIn: 96,
    maxLengthPlusGirthIn: 130,
    maxCubicInches: 17280
  }
});

const SHIPBOB_SLA_CLOCKS = Object.freeze({
  clause57DisputeDays: 30,
  nctMinDaysAfterEdd: 0,
  nctMaxDaysAfterEdd: 30,
  litMinDaysAfterEdd: 7,
  litMaxDaysAfterEdd: 45,
  litUninsuredMaxUsd: 100.00,
  litUninsuredEconomyMaxUsd: 25.00,
  prePickCancelGraceSeconds: 900,
  feeDriftWindowDays: 90,
  maxFreeProofRows: 2,
  maxFreeSkuPreviewRows: 3
});

const PRICING_TIERS = Object.freeze({
  SINGLE_AUDIT: {
    id: "single_29",
    name: "Single-Invoice Dispute Pack",
    usdPrice: 29,
    zarApprox: 525,
    billingCycle: "one-time (100% credited to monthly within 14d)",
    guarantee: "30-Day Export & Audit Guarantee (100% refund of your $29 FulfillAudit fee within 30 days if QBO/Xero journals fail to balance or import from unmodified exports, or the audit flags $0; no 3PL recovery is guaranteed)"
  },
  BRAND_WATCHDOG: {
    id: "brand_99",
    name: "Brand Watchdog & Monthly COGS Close",
    usdPrice: 99,
    zarApprox: 1790,
    billingCycle: "per month (1 brand, unlimited weekly invoices)",
    guarantee: "Apply your $29 audit credit toward Month 1 ($70 today)"
  },
  AGENCY_10: {
    id: "agency_199",
    name: "Fractional CFO / Bookkeeper 10-Brand Pass",
    usdPrice: 199,
    zarApprox: 3590,
    billingCycle: "per month (up to 10 client brands — $19.90/brand)",
    guarantee: "Up to 10 active client brands & 100 monthly QBO/Xero closes ($19.90/brand)"
  }
});

const AUDIT_RULE_META = Object.freeze({
  DUP_FEE: {
    code: "DUP_FEE",
    shortLabel: "Duplicate Fee",
    title: "Duplicate (Shipment ID, Fee Type) Billing",
    clauseRef: "3PL Billing Terms & Clause 5.7 (30-Day Dispute Window)"
  },
  OFF_PEAK: {
    code: "OFF_PEAK",
    shortLabel: "Off-Window Peak",
    title: "Premature / Off-Calendar 2026 Peak Demand Surcharge",
    clauseRef: "2026 UPS/FedEx/USPS Peak Tariff Calendar"
  },
  INVALID_DIM_SURCHARGE: {
    code: "INVALID_DIM_SURCHARGE",
    shortLabel: "Invalid AHS / LPS",
    title: "False AHS / LPS, Double Surcharge, or 15 oz Residential Cliff",
    clauseRef: "2026 Carrier Size/Weight Triggers & CEIL() Cubic Rules"
  },
  PRE_PICK_CANCEL: {
    code: "PRE_PICK_CANCEL",
    shortLabel: "Pre-Pick Cancelled",
    title: "Fulfillment & Surcharges Billed After Pre-Pick Cancellation",
    clauseRef: "Pre-Pick $0 Cancellation Policy"
  },
  EXTRA_PICK_OVERCOUNT: {
    code: "EXTRA_PICK_OVERCOUNT",
    shortLabel: "Pick / Kit Overcount",
    title: "Excess Per-Pick Fee or Pre-Kitted Bundle Pick Overcount",
    clauseRef: "Contracted Free-Pick Allowance & Kitted Bundle Rule"
  },
  STALLED_NCT_LIT: {
    code: "STALLED_NCT_LIT",
    shortLabel: "Unclaimed NCT / LIT",
    title: "Unclaimed No-Carrier-Tracking (NCT) or Lost-in-Transit (LIT)",
    clauseRef: "Clause 13.1 (7–45d LIT $100 Uninsured Post-Settlement Cap / 30d NCT)"
  },
  FEE_DRIFT: {
    code: "FEE_DRIFT",
    shortLabel: "90d Fee Drift",
    title: "90-Day Accessorial Fee Drift & Storage/Account Minimum Creep",
    clauseRef: "Contracted Monthly Storage, Account & VAS Fee Caps"
  },
  STORAGE_HONEYCOMB: {
    code: "STORAGE_HONEYCOMB",
    shortLabel: "Storage Honeycomb",
    title: "Pallet/Shelf Storage Billed on Bin-Eligible Cubic Volume",
    clauseRef: "ShipBob Storage Location Sizing ($5 Bin / $10 Shelf / $40 Pallet)"
  },
  WRO_URO_OVERCHARGE: {
    code: "WRO_URO_OVERCHARGE",
    shortLabel: "Inbound WRO / URO",
    title: "Inbound WRO / URO Fees ($25/d Lack of WRO, $10/d Barcode/Overage, >2h Labor)",
    clauseRef: "ShipBob Inbound WRO/URO Receiving SLA & Hub Fee Schedule"
  }
});

const COMMERCIAL_GUARDRAILS = Object.freeze({
  creditBridgeWindowDays: 14,
  brand99UpgradedFirstMonthUsd: 70,
  brand99UpgradedFirstMonthZarApprox: 1265,
  maxBrandsPerTier: { single_29: 1, brand_99: 1, agency_199: 10 },
  disableBnpl15Pct: true,
  minRecommendedWireBatchUsd: 1000
});

/**
 * FulfillCheck — Browser-Local RFC-4180 CSV Parser, Immediate RAM PII Purger & Vector Normalizer
 * Includes P1/P2 fixes:
 * - Accounting parentheses `($12.50)` parsed as negative cents
 * - Timezone offset preservation (`!/(zZ|[+-]\d{2}:?\d{2})$/`)
 * - Two-pass Shopify `Canceled at` forward-fill before SKU unit aggregation
 * - RFC-4180 quote entry gated on `field.length === 0`
 * - `has_dims: false` flag when `Export Orders` lacks a shipment
 * - `ACCOUNT_FEE`, `STORAGE`, and `VAS_FEE` mapping for Rule 7 (`FEE_DRIFT`)
 */
const MULTI_FILE_CSV_MARKER = "\n__FULFILLAUDIT_NEXT_FILE__\n";

function colLettersToIdx(letters) {
  let idx = 0;
  for (let i = 0; i < letters.length; i++) {
    idx = idx * 26 + (letters.charCodeAt(i) - 64);
  }
  return idx - 1;
}

function decodeXmlEntities(str) {
  return String(str || "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");
}

function readU16LE(u8, o) {
  return u8[o] | (u8[o + 1] << 8);
}

function readU32LE(u8, o) {
  return (u8[o] | (u8[o + 1] << 8) | (u8[o + 2] << 16) | (u8[o + 3] << 24)) >>> 0;
}

async function inflateRawBytes(u8) {
  if (typeof DecompressionStream === "undefined") {
    throw new Error("Browser DecompressionStream is required to read compressed .xlsx files. Export as CSV and retry.");
  }
  const ds = new DecompressionStream("deflate-raw");
  const writer = ds.writable.getWriter();
  writer.write(u8);
  writer.close();
  const ab = await new Response(ds.readable).arrayBuffer();
  return new Uint8Array(ab);
}

async function parseXlsxBufferToCsvText(arrayBuffer) {
  const bytes = new Uint8Array(arrayBuffer);
  let eocdOffset = -1;
  const minOff = Math.max(0, bytes.length - 65557);
  for (let i = bytes.length - 22; i >= minOff; i--) {
    if (bytes[i] === 0x50 && bytes[i + 1] === 0x4b && bytes[i + 2] === 0x05 && bytes[i + 3] === 0x06) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) throw new Error("Invalid .xlsx ZIP archive.");
  const cdOffset = readU32LE(bytes, eocdOffset + 16);
  const totalEntries = readU16LE(bytes, eocdOffset + 10);
  const dec = new TextDecoder("utf-8");
  const files = new Map();
  let off = cdOffset;
  for (let i = 0; i < totalEntries && off + 46 <= bytes.length; i++) {
    if (readU32LE(bytes, off) !== 0x02014b50) break;
    const method = readU16LE(bytes, off + 10);
    const compSize = readU32LE(bytes, off + 20);
    const nameLen = readU16LE(bytes, off + 28);
    const extraLen = readU16LE(bytes, off + 30);
    const commentLen = readU16LE(bytes, off + 32);
    const localOff = readU32LE(bytes, off + 42);
    const fileName = dec.decode(bytes.subarray(off + 46, off + 46 + nameLen));
    if (fileName === "xl/sharedStrings.xml" || /^xl\/worksheets\/sheet\d+\.xml$/i.test(fileName)) {
      const lNameLen = readU16LE(bytes, localOff + 26);
      const lExtraLen = readU16LE(bytes, localOff + 28);
      const dataStart = localOff + 30 + lNameLen + lExtraLen;
      const slice = bytes.subarray(dataStart, dataStart + compSize);
      const rawBytes = method === 8 ? await inflateRawBytes(slice) : slice;
      files.set(fileName, dec.decode(rawBytes));
    }
    off += 46 + nameLen + extraLen + commentLen;
  }

  const sheetKey = files.has("xl/worksheets/sheet1.xml")
    ? "xl/worksheets/sheet1.xml"
    : Array.from(files.keys()).find((k) => k.startsWith("xl/worksheets/sheet"));
  if (!sheetKey) throw new Error("No worksheet found inside .xlsx archive.");

  const sharedStrings = [];
  const sstXml = files.get("xl/sharedStrings.xml") || "";
  if (sstXml) {
    const siRe = /<si\b[^>]*>([\s\S]*?)<\/si>/g;
    let m;
    while ((m = siRe.exec(sstXml))) {
      const tMatches = m[1].matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g);
      let combined = "";
      for (const tm of tMatches) combined += decodeXmlEntities(tm[1]);
      sharedStrings.push(combined);
    }
  }

  const sheetXml = files.get(sheetKey);
  const csvRows = [];
  const rowRe = /<row\b[^>]*>([\s\S]*?)<\/row>/g;
  let rm;
  while ((rm = rowRe.exec(sheetXml))) {
    const rowArr = [];
    const cellRe = /<c\b([^>]*)>([\s\S]*?)<\/c>/g;
    let cm;
    while ((cm = cellRe.exec(rm[1]))) {
      const attrs = cm[1];
      const body = cm[2];
      const refM = /\br="([A-Z]+)\d+"/i.exec(attrs);
      const colIdx = refM ? colLettersToIdx(refM[1].toUpperCase()) : rowArr.length;
      const typeM = /\bt="([^"]+)"/i.exec(attrs);
      const cellType = typeM ? typeM[1] : "";
      let val = "";
      if (cellType === "inlineStr") {
        const tm = /<t\b[^>]*>([\s\S]*?)<\/t>/i.exec(body);
        val = tm ? decodeXmlEntities(tm[1]) : "";
      } else {
        const vm = /<v\b[^>]*>([\s\S]*?)<\/v>/i.exec(body);
        if (vm) {
          val = cellType === "s" ? (sharedStrings[Number(vm[1])] ?? "") : decodeXmlEntities(vm[1]);
        }
      }
      while (rowArr.length <= colIdx) rowArr.push("");
      rowArr[colIdx] = val;
    }
    if (rowArr.some((c) => c !== "")) csvRows.push(rowArr);
  }
  return csvRows.map((r) => r.map((c) => {
    const s = String(c ?? "");
    return (s.includes(",") || s.includes('"') || s.includes("\n")) ? `"${s.replace(/"/g, '""')}"` : s;
  }).join(",")).join("\n");
}

function sniffDelimiter(firstLine) {
  let inQ = false;
  let commas = 0, semis = 0, tabs = 0;
  for (let i = 0; i < firstLine.length; i++) {
    const c = firstLine[i];
    if (c === '"') inQ = !inQ;
    else if (!inQ) {
      if (c === ",") commas++;
      else if (c === ";") semis++;
      else if (c === "\t") tabs++;
    }
  }
  if (semis > commas && semis >= tabs) return ";";
  if (tabs > commas && tabs > semis) return "\t";
  return ",";
}

function parseCsvRfc4180(rawText) {
  const text = String(rawText || "").replace(/^\uFEFF/, "");
  const nlIdx = text.indexOf("\n");
  const firstLine = nlIdx === -1 ? text : text.slice(0, nlIdx);
  const delim = sniffDelimiter(firstLine);
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"' && field.length === 0) {
      inQuotes = true;
    } else if (ch === delim) {
      row.push(field);
      field = "";
    } else if (ch === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (ch !== "\r") {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  if (rows.length === 0) return { headers: [], records: [], purgedPiiColumns: [] };

  const rawHeaders = rows[0].map((h) => h.trim());
  const purgedPiiColumns = [];
  const allowedIndices = [];

  rawHeaders.forEach((h, idx) => {
    const norm = h.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
    if (FORBIDDEN_PII_KEYS.includes(norm)) {
      purgedPiiColumns.push(h);
    } else {
      allowedIndices.push({ idx, header: h, norm });
    }
  });

  const records = [];
  for (let r = 1; r < rows.length; r++) {
    const line = rows[r];
    if (line.length === 1 && line[0].trim() === "") continue;
    const obj = Object.create(null);
    for (const col of allowedIndices) {
      if (col.norm === "__proto__" || col.norm === "constructor" || col.norm === "prototype") continue;
      obj[col.norm] = (line[col.idx] ?? "").trim();
    }
    records.push(obj);
  }

  return {
    headers: allowedIndices.map((c) => c.header),
    records,
    purgedPiiColumns
  };
}


function detectCsvHeaders(rawText) {
  const str = String(rawText || "");
  const nl = str.indexOf("\n");
  const firstLine = nl === -1 ? str : str.slice(0, nl);
  return parseCsvRfc4180(firstLine).headers;
}

function normColKey(k) {
  return String(k || "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
}

function pickCol(row, customKey, aliases = []) {
  if (customKey) {
    const ck = normColKey(customKey);
    if (row[ck] !== undefined && row[ck] !== "") return row[ck];
  }
  for (const a of aliases) {
    if (row[a] !== undefined && row[a] !== "") return row[a];
  }
  return "";
}

function mapFeeTypeToEnum(rawFee, rawInvoiceType = "", rawTxType = "") {
  const f = String(rawFee || "").toLowerCase();
  const inv = String(rawInvoiceType || "").toLowerCase();
  const tx = String(rawTxType || "").toLowerCase();
  if (tx === "credit" || tx === "refund" || inv.includes("credit") || f.includes("credit") || f.includes("reembolso") || f.includes("gutschrift")) return "CREDIT";
  if (f.includes("almacenamiento") || f.includes("armazenagem") || f.includes("lagerung") || f.includes("stockage")) return "STORAGE";
  if (f.includes("preparacion") || f.includes("manuseio") || f.includes("kommissionierung")) return "PER_PICK";
  if (f.includes("ahs peak") || (f.includes("additional handling") && f.includes("peak"))) return "AHS_PEAK";
  if (f.includes("lps peak") || ((f.includes("large package") || f.includes("oversize")) && f.includes("peak"))) return "LPS_PEAK";
  if (f.includes("peak")) return "PEAK_DEMAND";
  if (f.includes("residential surcharge") || f.includes("residential delivery") || f.includes("res surcharge")) return "RESIDENTIAL_SURCHARGE";
  if (f.includes("additional handling") || f === "ahs") return "AHS";
  if (f.includes("large package") || f.includes("oversize") || f === "lps") return "LPS";
  if (f.includes("per pick") || f.includes("extra pick") || f.includes("pick fee")) return "PER_PICK";
  if (f.includes("return fee") || inv.includes("return")) return "RETURN_FEE";
  if (f.includes("lack of wro") || f.includes("barcode") || f.includes("overage") || f.includes("uro") || f.includes("unidentified receiving") || f.includes("dock hold")) return "URO_FEE";
  if (f.includes("wro") || f.includes("receiving") || inv.includes("inbound") || inv.includes("receiving")) return "WRO_RECEIVING";
  if (f.includes("account management") || f.includes("platform fee") || f.includes("monthly minimum") || f.includes("admin fee")) return "ACCOUNT_FEE";
  if (f.includes("storage") || f.includes("warehousing") || f.includes("bin fee") || f.includes("pallet fee") || inv.includes("storage")) return "STORAGE";
  if (f.includes("vas") || f.includes("value added") || f.includes("relabel") || f.includes("address correction") || f.includes("special project")) return "VAS_FEE";
  return "BASE_SHIPPING";
}

function parseTimestampEpochSec(tsStr) {
  if (!tsStr) return null;
  let clean = tsStr.trim();
  if (!clean) return null;
  if (!clean.includes("T") && clean.includes(" ")) {
    clean = clean.replace(" ", "T");
  }
  if (!/([zZ]|[+-]\d{2}:?\d{2})$/.test(clean)) {
    clean += "Z";
  }
  const ms = Date.parse(clean);
  return Number.isFinite(ms) ? Math.floor(ms / 1000) : null;
}

function parseMoneyCents(val) {
  let s = String(val ?? "0").trim();
  if (!s) return 0;
  let isNeg = false;
  if (s.startsWith("(") && s.endsWith(")")) {
    isNeg = true;
    s = s.slice(1, -1);
  }
  if (s.includes("-")) isNeg = true;
  // Strip currency symbols, letters, and whitespace (keeps digits, '.', ',')
  let cleaned = s.replace(/[^0-9.,]/g, "");
  if (!cleaned) return 0;
  const lastComma = cleaned.lastIndexOf(",");
  const lastDot = cleaned.lastIndexOf(".");
  if (lastComma > -1 && lastDot > -1) {
    if (lastComma > lastDot) {
      // EU/BR format: 1.234,56
      cleaned = cleaned.replace(/\./g, "").replace(",", ".");
    } else {
      // US/UK format: 1,234.56
      cleaned = cleaned.replace(/,/g, "");
    }
  } else if (lastComma > -1) {
    const afterComma = cleaned.length - lastComma - 1;
    if (afterComma === 1 || afterComma === 2) {
      cleaned = cleaned.replace(/,/g, ".");
    } else {
      cleaned = cleaned.replace(/,/g, "");
    }
  }
  const num = Number(cleaned);
  if (!Number.isFinite(num)) return 0;
  const MAX_SAFE_CENTS = 100_000_000_000;
  const rawCents = Math.round(num * 100);
  if (!Number.isFinite(rawCents)) return isNeg ? -MAX_SAFE_CENTS : MAX_SAFE_CENTS;
  const clamped = Math.min(MAX_SAFE_CENTS, Math.abs(rawCents));
  return isNeg ? -clamped : clamped;
}

function normalizeDateIso(rawDateStr, dateFormat = "AUTO") {
  const s = String(rawDateStr || "").trim();
  if (!s) return "2026-11-10";
  const isoMatch = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;
  const slashMatch = s.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})/);
  if (slashMatch) {
    const p1 = Number(slashMatch[1]);
    const p2 = Number(slashMatch[2]);
    const yr = slashMatch[3];
    const isDayFirst = dateFormat === "DD/MM/YYYY" || p1 > 12;
    const mm = String(isDayFirst ? p2 : p1).padStart(2, "0");
    const dd = String(isDayFirst ? p1 : p2).padStart(2, "0");
    return `${yr}-${mm}-${dd}`;
  }
  return s.slice(0, 10);
}

function extractWeightLb(row, customWeightKey, eoToLb) {
  if (customWeightKey) {
    const ck = normColKey(customWeightKey);
    if (row[ck] !== undefined && row[ck] !== "") {
      const v = Number(row[ck]) || 0;
      if (/(^|_)oz$|ounce/.test(ck)) return Number((v / 16).toFixed(4));
      if (/(^|_)g$|grams/.test(ck)) return Number(((v / 1000) * 2.20462).toFixed(4));
      return v * eoToLb;
    }
  }
  const directLb = Number(row.actual_weight || row.actual_weight_lb || row.billable_weight_lb || row.weight_lb || 0);
  if (directLb > 0) return directLb * eoToLb;
  const ozVal = Number(row.actual_weight_oz || row.billable_weight_oz || row.weight_oz || 0);
  if (ozVal > 0) return Number((ozVal / 16).toFixed(4));
  const kgVal = Number(row.peso_kg || row.weight_kg || 0);
  if (kgVal > 0) return Number((kgVal * 2.20462).toFixed(4));
  return 0;
}

function parseMultiFileCsv(rawOrArray) {
  const chunks = Array.isArray(rawOrArray)
    ? rawOrArray
    : String(rawOrArray || "").split(MULTI_FILE_CSV_MARKER);
  const headers = [];
  const records = [];
  const purged = [];
  for (const chunk of chunks) {
    if (!chunk || !String(chunk).trim()) continue;
    const p = parseCsvRfc4180(chunk);
    for (const h of p.headers) if (!headers.includes(h)) headers.push(h);
    for (const r of p.records) records.push(r);
    for (const col of p.purgedPiiColumns) if (!purged.includes(col)) purged.push(col);
  }
  return { headers, records, purgedPiiColumns: purged };
}

function normalizeMultiCsvToZeroPiiVector({ billingCsvText, exportOrdersCsvText, shopifyOrdersCsvText, shopifyProductsCsvText, columnMap = {}, unitSystem = "imperial", dateFormat = "AUTO" } = {}) {
  const eoToIn = unitSystem === "metric" ? (1 / 2.54) : 1;
  const eoToLb = unitSystem === "metric" ? 2.20462 : 1;
  const bParsed = parseMultiFileCsv(billingCsvText);
  const eoParsed = parseMultiFileCsv(exportOrdersCsvText);
  const soParsed = parseMultiFileCsv(shopifyOrdersCsvText);
  const spParsed = parseMultiFileCsv(shopifyProductsCsvText);

  const purgedPiiLog = Array.from(new Set([
    ...bParsed.purgedPiiColumns,
    ...eoParsed.purgedPiiColumns,
    ...soParsed.purgedPiiColumns,
    ...spParsed.purgedPiiColumns
  ]));

  // 1. Index Shopify Products by SKU
  const productCatalog = new Map();
  for (const row of spParsed.records) {
    const sku = (row.variant_sku || row.sku || "").trim();
    if (!sku) continue;
    if (!productCatalog.has(sku)) {
      const grams = Number(row.variant_grams) || 0;
      const unitWtLb = grams > 0 ? Number((grams / 453.59237).toFixed(3)) : (Number(row.weight_lb) || 0.75);
      const pLen = Number(row.length_in || row.length || row.item_length || (row.length_cm ? Number(row.length_cm) / 2.54 : 0)) || 0;
      const pWid = Number(row.width_in || row.width || row.item_width || (row.width_cm ? Number(row.width_cm) / 2.54 : 0)) || 0;
      const pHei = Number(row.height_in || row.height || row.item_height || (row.height_cm ? Number(row.height_cm) / 2.54 : 0)) || 0;
      const explicitCubic = Number(row.unit_cubic_in || row.cubic_in || (row.cubic_cm ? Number(row.cubic_cm) / 16.387064 : 0)) || 0;
      const calcCubic = explicitCubic > 0 ? explicitCubic : (pLen > 0 && pWid > 0 && pHei > 0 ? Number((pLen * pWid * pHei).toFixed(1)) : 0);
      productCatalog.set(sku, {
        sku,
        unit_weight_lb: unitWtLb,
        unit_cubic_in: calcCubic > 0 ? calcCubic : 96,
        has_cubic_dims: calcCubic > 0,
        unit_mfg_cost_cents: parseMoneyCents(row.cost_per_item || row.unit_cost || "8.50"),
        unit_price_cents: parseMoneyCents(row.variant_price || row.price || "38.00"),
        is_kitted: String(row.is_kitted || row.tags || "").toLowerCase().includes("kit")
      });
    }
  }

  // 2. Pass 1: Collect Shopify Orders & forward-fill `Canceled at` across all rows of an order
  const shopifyOrderMap = new Map();
  for (const row of soParsed.records) {
    const rawName = (row.name || row.store_order_id || "").trim();
    const orderKey = rawName.replace(/^#/, "");
    if (!orderKey) continue;

    let entry = shopifyOrderMap.get(orderKey);
    if (!entry) {
      entry = {
        store_order_id: orderKey,
        canceled_epoch: null,
        line_items: [],
        total_value_cents: 0,
        any_kitted: false,
        kit_unit_qty: 0
      };
      shopifyOrderMap.set(orderKey, entry);
    }

    const rowCancelEpoch = parseTimestampEpochSec(row.canceled_at || row.cancelled_at);
    if (rowCancelEpoch !== null && entry.canceled_epoch === null) {
      entry.canceled_epoch = rowCancelEpoch;
    }

    const sku = (row.lineitem_sku || row.sku || "").trim();
    const qty = Math.max(1, Number(row.lineitem_quantity || row.quantity || 1));
    const linePriceCents = parseMoneyCents(row.lineitem_price || "34.00");
    const costCents = parseMoneyCents(row.cost_per_item || "9.00");
    entry.total_value_cents += linePriceCents * qty;

    if (sku) {
      const prod = productCatalog.get(sku);
      const isKitSku = (prod && prod.is_kitted) || sku.toLowerCase().includes("kit");
      if (isKitSku) {
        entry.any_kitted = true;
        entry.kit_unit_qty += qty;
      }
      entry.line_items.push({ sku, qty, linePriceCents, costCents, prod });
    }
  }

  // Pass 2: Aggregate non-cancelled SKU units (fixes race when Canceled at appears on row 2)
  const skuUnitsMap = new Map();
  for (const entry of shopifyOrderMap.values()) {
    if (entry.canceled_epoch !== null) continue;
    for (const li of entry.line_items) {
      const prev = skuUnitsMap.get(li.sku) || {
        sku: li.sku,
        units_shipped: 0,
        unit_weight_lb: li.prod ? li.prod.unit_weight_lb : 0.85,
        unit_cubic_in: li.prod ? li.prod.unit_cubic_in : 110,
        has_cubic_dims: Boolean(li.prod && li.prod.has_cubic_dims),
        unit_mfg_cost_cents: li.prod ? li.prod.unit_mfg_cost_cents : li.costCents,
        unit_price_cents: li.prod ? li.prod.unit_price_cents : li.linePriceCents
      };
      prev.units_shipped += li.qty;
      skuUnitsMap.set(li.sku, prev);
    }
  }

  // 3. Deduplicate ShipBob Export Orders by Shipment ID
  const shipmentBySbId = new Map();
  const localShipVault = {};
  let nextShipSlot = 0;

  for (const row of eoParsed.records) {
    const sbId = String(pickCol(row, columnMap.shipmentId, ["shipment_id", "orderid", "amazon_order_id", "pedido_id", "order_id", "offer_id"])).trim();
    if (!sbId) continue;
    const storeOrderId = (row.store_order_id || "").trim().replace(/^#/, "");
    const trackingStr = String(row.tracking_information || row.tracking_number || "");
    const shopifyOrd = shopifyOrderMap.get(storeOrderId);

    let ship = shipmentBySbId.get(sbId);
    if (!ship) {
      const slot = nextShipSlot++;
      const speedRaw = String(row.shipping_method || row.carrier_service || "").toUpperCase();
      const serviceSpeed = speedRaw.includes("OVERNIGHT")
        ? "OVERNIGHT"
        : (speedRaw.includes("2DAY") || speedRaw.includes("EXPEDITED")
          ? "EXPEDITED"
          : (/(ECONOMY|SHIPBOB STANDARD|SMARTPOST|SUREPOST|MAIL INNOVATIONS|DHL ECOMMERCE)/.test(speedRaw) ? "ECONOMY" : "STANDARD"));
      const lIn = (Number(row.length) || 0) * eoToIn;
      const wIn = (Number(row.width) || 0) * eoToIn;
      const hIn = (Number(row.height) || 0) * eoToIn;
      const rowWtLb = extractWeightLb(row, columnMap.weight, eoToLb);

      ship = {
        ship_slot: slot,
        has_dims: lIn > 0 && wIn > 0 && hIn > 0,
        carrier_enum: (row.carrier || "UPS").trim(),
        service_speed: serviceSpeed,
        l_in: lIn,
        w_in: wIn,
        h_in: hIn,
        wt_lb: rowWtLb,
        billable_picks: Number(row.total_item_quantity || row.line_item_qty) || 1,
        is_kitted: Boolean(shopifyOrd && shopifyOrd.any_kitted) || String(row.line_item_name || "").toLowerCase().includes("kit"),
        kit_unit_qty: shopifyOrd && shopifyOrd.kit_unit_qty > 0 ? shopifyOrd.kit_unit_qty : 1,
        picked_epoch: parseTimestampEpochSec(row.picked_timestamp),
        canceled_epoch: shopifyOrd ? shopifyOrd.canceled_epoch : null,
        labeled_date: (row.labeled_timestamp || "").slice(0, 10),
        delivery_date: (row.delivery_date || "").slice(0, 10),
        edd_date: (row.estimated_delivery_date || "").slice(0, 10) || null,
        carrier_scans: row.carrier_scans !== undefined && row.carrier_scans !== ""
          ? Number(row.carrier_scans)
          : (String(row.delivery_status || "").toLowerCase().includes("pre-transit") || String(row.delivery_status || "").toLowerCase().includes("awaiting") ? 0 : 2),
        product_value_cents: shopifyOrd && shopifyOrd.total_value_cents > 0 ? shopifyOrd.total_value_cents : 0,
        has_insurance: String(row.insurance || "").toLowerCase() === "true"
      };
      shipmentBySbId.set(sbId, ship);
      localShipVault[slot] = {
        shipment_id: sbId,
        store_order_id: storeOrderId ? `#${storeOrderId}` : "N/A",
        tracking: trackingStr || "NONE",
        fulfillment_center: row.fulfillment_center || "US-IL-CICERO"
      };
    } else {
      ship.l_in = Math.max(ship.l_in, (Number(row.length) || 0) * eoToIn);
      ship.w_in = Math.max(ship.w_in, (Number(row.width) || 0) * eoToIn);
      ship.h_in = Math.max(ship.h_in, (Number(row.height) || 0) * eoToIn);
      ship.wt_lb = Math.max(ship.wt_lb, extractWeightLb(row, columnMap.weight, eoToLb));
      ship.has_dims = ship.l_in > 0 && ship.w_in > 0 && ship.h_in > 0;
      if (row.total_item_quantity) {
        ship.billable_picks = Math.max(ship.billable_picks, Number(row.total_item_quantity) || 1);
      }
    }
  }

  // 4. Normalize ShipBob Transactions History (17-col) OR Legacy Billing (5-col)
  const transactions = [];
  const localRowVault = {};
  const invoiceIdsSet = new Set();

  const costPools = {
    netBaseShippingCents: 0,
    netExtraPickCents: 0,
    netPeakAndSurchargeCents: 0,
    wroInboundCents: 0,
    storageCents: 0
  };

  const wroSlotByCode = new Map();
  let nextWroSlot = 0;

  bParsed.records.forEach((row, idx) => {
    const rawFee = pickCol(row, columnMap.feeType, ["fee_type", "charge_type", "fee_description", "invoice_type", "tipo_cargo", "fulfillment_fee"]) || "Shipping";
    const rawInvType = row.invoice_type || "";
    const rawTxType = row.transaction_type || "";
    const rawAmtStr = pickCol(row, columnMap.amount, ["amount", "transaction_amount", "credit_amount", "total_amount", "charges", "tarifa_cobrada", "costo_envio", "total_fee", "dc_fee", "fee_amount"]);
    const rawAmountCents = parseMoneyCents(rawAmtStr !== "" ? rawAmtStr : "0");
    const feeEnum = mapFeeTypeToEnum(rawFee, rawInvType, rawTxType);
    const signedAmountCents = feeEnum === "CREDIT" ? -Math.abs(rawAmountCents) : rawAmountCents;

    const sbId = String(pickCol(row, columnMap.shipmentId, ["shipment_id", "order_id", "orderid", "amazon_order_id", "pedido_id", "offer_id"])).trim();
    const storeOrderRaw = (row.store_order_id || "").trim().replace(/^#/, "");
    const invoiceId = (row.invoice_id || "INV-LEGACY").trim();
    if (invoiceId && invoiceId !== "INV-LEGACY") invoiceIdsSet.add(invoiceId);

    const isPoolOnlyFee = feeEnum === "WRO_RECEIVING" || feeEnum === "URO_FEE" || feeEnum === "STORAGE" || feeEnum === "ACCOUNT_FEE" || feeEnum === "VAS_FEE" || (feeEnum === "CREDIT" && !sbId);
    let ship = shipmentBySbId.get(sbId);
    if (!ship && sbId && !isPoolOnlyFee) {
      const slot = nextShipSlot++;
      const shopifyOrd = shopifyOrderMap.get(storeOrderRaw);
      const bLen = Number(pickCol(row, columnMap.length, ["length", "largo_cm", "length_cm"])) || 0;
      const bWid = Number(pickCol(row, columnMap.width, ["width", "ancho_cm", "width_cm"])) || 0;
      const bHei = Number(pickCol(row, columnMap.height, ["height", "alto_cm", "height_cm"])) || 0;
      const bWtLb = extractWeightLb(row, columnMap.weight, unitSystem === "metric" ? 2.20462 : 1);
      const toIn = unitSystem === "metric" ? (1 / 2.54) : 1;
      ship = {
        ship_slot: slot,
        has_dims: bLen > 0 && bWid > 0 && bHei > 0,
        carrier_enum: (row.carrier || "UPS").trim(),
        service_speed: "STANDARD",
        l_in: bLen * toIn,
        w_in: bWid * toIn,
        h_in: bHei * toIn,
        wt_lb: bWtLb,
        billable_picks: 1,
        is_kitted: Boolean(shopifyOrd && shopifyOrd.any_kitted),
        kit_unit_qty: shopifyOrd && shopifyOrd.kit_unit_qty > 0 ? shopifyOrd.kit_unit_qty : 1,
        picked_epoch: null,
        canceled_epoch: shopifyOrd ? shopifyOrd.canceled_epoch : null,
        labeled_date: (row.charge_for_date || row.transaction_date || row.date || "").slice(0, 10),
        delivery_date: "UNKNOWN",
        edd_date: null,
        carrier_scans: 2,
        product_value_cents: 0,
        has_insurance: false
      };
      shipmentBySbId.set(sbId, ship);
      localShipVault[slot] = {
        shipment_id: sbId,
        store_order_id: storeOrderRaw ? `#${storeOrderRaw}` : "N/A",
        tracking: "N/A",
        fulfillment_center: row.fulfillment_center || "US-NATIONAL"
      };
    }

    const rawDate = pickCol(row, columnMap.chargeDate, ["charge_for_date", "charge_date", "transaction_date", "invoice_date", "date", "fecha_cargo", "posted_date"]) || "2026-11-10";
    const chargeDate = normalizeDateIso(rawDate, dateFormat);
    const invoiceDate = normalizeDateIso(row.invoice_date || chargeDate, dateFormat);

    const wroCode = String(row.wro_id || "").trim();
    let wroSlot = -1;
    if (wroCode) {
      if (!wroSlotByCode.has(wroCode)) wroSlotByCode.set(wroCode, nextWroSlot++);
      wroSlot = wroSlotByCode.get(wroCode);
    }
    const receivingHours = Number(row.receiving_hours || row.labor_hours || row.hours) || 0;
    const uroDays = Number(row.hold_days || row.uro_days || row.days_held) || 0;
    const uroRawLower = `${rawFee} ${row.description || ""}`.toLowerCase();
    const uroSubtype = feeEnum === "URO_FEE"
      ? (uroRawLower.includes("lack of wro") ? "LACK_OF_WRO" : ((uroRawLower.includes("barcode") || uroRawLower.includes("overage")) ? "BARCODE_OVERAGE" : ""))
      : "";

    let storageLocType = "";
    let activeCubicIn = 0;
    if (feeEnum === "STORAGE") {
      const locRaw = String(row.location_type || row.storage_type || row.storage_location_type || rawFee || "").toLowerCase();
      storageLocType = locRaw.includes("pallet") ? "PALLET" : (locRaw.includes("shelf") ? "SHELF" : (locRaw.includes("bin") ? "BIN" : ""));
      if (storageLocType === "PALLET" || storageLocType === "SHELF") {
        const directActiveCubic = Number(row.active_cubic_in || row.active_cubic_inches || row.cubic_inches || row.volume_in3 || 0);
        if (directActiveCubic > 0) {
          activeCubicIn = Math.round(directActiveCubic);
        } else {
          const stQty = Math.max(1, Number(row.quantity || row.inventory_qty || row.on_hand_qty || 1));
          const stSku = String(pickCol(row, columnMap.sku, ["sku", "variant_sku", "item_sku"])).trim();
          const stProd = stSku ? productCatalog.get(stSku) : null;
          const rCubic = Number(row.cubic_in || row.unit_cubic_in || 0) || ((Number(row.length || 0) * Number(row.width || 0) * Number(row.height || 0)) || 0);
          const perUnitCubic = (stProd && stProd.has_cubic_dims) ? stProd.unit_cubic_in : (rCubic > 0 ? rCubic : 0);
          if (perUnitCubic > 0) activeCubicIn = Math.round(stQty * perUnitCubic);
        }
      }
    }

    transactions.push({
      row_idx: idx,
      ship_slot: ship ? ship.ship_slot : -1,
      fee_enum: feeEnum,
      tx_type: signedAmountCents < 0 ? "CREDIT" : "CHARGE",
      amount_cents: signedAmountCents,
      charge_date: chargeDate,
      invoice_date: invoiceDate,
      ...(wroSlot >= 0 ? { wro_slot: wroSlot } : {}),
      ...(receivingHours > 0 ? { receiving_hours: receivingHours } : {}),
      ...(uroDays > 0 ? { uro_days: uroDays } : {}),
      ...(uroSubtype ? { uro_subtype: uroSubtype } : {}),
      ...(storageLocType ? { storage_loc_type: storageLocType } : {}),
      ...(activeCubicIn > 0 ? { active_cubic_in: activeCubicIn } : {})
    });

    if (feeEnum === "BASE_SHIPPING" || feeEnum === "CREDIT") costPools.netBaseShippingCents += signedAmountCents;
    else if (feeEnum === "PER_PICK") costPools.netExtraPickCents += signedAmountCents;
    else if (feeEnum === "WRO_RECEIVING" || feeEnum === "URO_FEE") costPools.wroInboundCents += signedAmountCents;
    else if (feeEnum === "STORAGE" || feeEnum === "ACCOUNT_FEE" || feeEnum === "VAS_FEE") costPools.storageCents += signedAmountCents;
    else costPools.netPeakAndSurchargeCents += signedAmountCents;

    const shipMeta = ship ? localShipVault[ship.ship_slot] : null;
    localRowVault[idx] = {
      row_idx: idx,
      invoice_id: invoiceId,
      shipment_id: sbId || (row.wro_id ? `WRO-${row.wro_id}` : "FACILITY-POOL"),
      store_order_id: storeOrderRaw ? `#${storeOrderRaw}` : (shipMeta ? shipMeta.store_order_id : "N/A"),
      tracking: shipMeta ? shipMeta.tracking : "N/A",
      fulfillment_center: row.fulfillment_center || (shipMeta ? shipMeta.fulfillment_center : "US-IL"),
      raw_fee_label: rawFee,
      charge_date: chargeDate,
      invoice_date: invoiceDate
    };
  });

  // 5. Build Zero-PII SKU items vector + local SKU label map (DOM-02: fallback to billing SKU column when Shopify CSV absent)
  if (skuUnitsMap.size === 0) {
    for (const row of bParsed.records) {
      const bSku = String(pickCol(row, columnMap.sku, ["sku", "codigo_sku", "fnsku", "asin", "offer_id", "item_sku"])).trim();
      if (!bSku) continue;
      const prev = skuUnitsMap.get(bSku) || {
        sku: bSku,
        units_shipped: 0,
        unit_weight_lb: 1.0,
        unit_cubic_in: 100,
        unit_mfg_cost_cents: 800,
        unit_price_cents: 3200
      };
      prev.units_shipped += Math.max(1, Number(row.quantity || row.units || 1));
      skuUnitsMap.set(bSku, prev);
    }
  }
  const skuItems = [];
  const localSkuVault = {};
  let skuSlotIdx = 0;
  for (const item of skuUnitsMap.values()) {
    if (item.units_shipped <= 0) continue;
    const slot = skuSlotIdx++;
    skuItems.push({
      sku_slot: slot,
      units_shipped: item.units_shipped,
      unit_weight_lb: item.unit_weight_lb,
      unit_cubic_in: item.unit_cubic_in,
      unit_mfg_cost_cents: item.unit_mfg_cost_cents,
      unit_price_cents: item.unit_price_cents
    });
    localSkuVault[slot] = item.sku;
  }

  const missingSkuCubicDims = skuItems.length > 0 && Array.from(skuUnitsMap.values()).every((u) => !u.has_cubic_dims);

  return {
    outboundZeroPiiVector: {
      transactions,
      shipments: Array.from(shipmentBySbId.values()),
      sku_items: skuItems,
      cost_pools: costPools
    },
    localVault: {
      purgedPiiColumns: purgedPiiLog,
      invoiceIds: Array.from(invoiceIdsSet),
      rowsByIdx: localRowVault,
      shipmentsBySlot: localShipVault,
      skusBySlot: localSkuVault,
      missingSkuCubicDims
    }
  };
}

function serializeSafeCsvRows(rows) {
  return rows
    .map((r) => r.map((c) => {
      let s = String(c ?? "");
      if (/^[=+@\t\r]/.test(s) || (/^-/.test(s) && !/^-\d+(\.\d+)?$/.test(s))) s = "'" + s;
      return (s.includes(",") || s.includes('"') || s.includes("\n") || s.includes("\r")) ? `"${s.replace(/"/g, '""')}"` : s;
    }).join(","))
    .join("\n");
}

function buildMerchantCareDisputeCsv(unlockedFindings, localVault) {
  const headers = [
    "Invoice ID",
    "Invoice Date",
    "Shipment ID",
    "Store Order ID",
    "Tracking Information",
    "Fulfillment Center",
    "Fee Type Billed",
    "Rule Code",
    "Billed USD",
    "Expected USD",
    "Credit Requested USD",
    "Audit Evidence & Contractual Citation"
  ];
  const rows = [headers];

  for (const f of (unlockedFindings || [])) {
    if (f.is_fee_credit === false) continue;
    const meta = (localVault.rowsByIdx && localVault.rowsByIdx[f.row_idx]) || {};
    rows.push([
      meta.invoice_id || "INV-Q4",
      f.invoice_date || meta.charge_date || "",
      meta.shipment_id || (f.ship_slot >= 0 ? `SLOT-${f.ship_slot}` : "MONTHLY-POOL"),
      meta.store_order_id || "N/A",
      meta.tracking || "N/A",
      meta.fulfillment_center || "US",
      meta.raw_fee_label || f.rule_code,
      f.rule_code,
      (f.billed_cents / 100).toFixed(2),
      (f.expected_cents / 100).toFixed(2),
      (f.recoverable_cents / 100).toFixed(2),
      f.reason
    ]);
  }

  return serializeSafeCsvRows(rows);
}

function buildClaimsPortalCsv(unlockedFindings, localVault) {
  const headers = [
    "Shipment ID",
    "Store Order ID",
    "Tracking Information",
    "Fulfillment Center",
    "Claim Type",
    "Filing Window",
    "Invoice Date",
    "EDD Date",
    "Claim Amount",
    "Clause 13.1 & Settlement Notes"
  ];
  const rows = [headers];

  for (const f of (unlockedFindings || [])) {
    if (f.is_fee_credit !== false && f.rule_code !== "STALLED_NCT_LIT") continue;
    const meta = (localVault && localVault.rowsByIdx && localVault.rowsByIdx[f.row_idx]) || {};
    const isLit = f.sub_type === "LIT";
    rows.push([
      meta.shipment_id || (f.ship_slot >= 0 ? `SLOT-${f.ship_slot}` : "SHIPMENT"),
      meta.store_order_id || "N/A",
      meta.tracking || "N/A",
      meta.fulfillment_center || "US",
      isLit ? "Lost-in-Transit Cargo Claim" : (f.sub_type === "NCT" ? "No-Carrier-Tracking Claim" : f.rule_code),
      isLit ? "7-45d post-EDD LIT" : "0-30d post-EDD NCT / Damage Window",
      f.invoice_date || meta.charge_date || "",
      f.edd_date || "",
      (f.recoverable_cents / 100).toFixed(2),
      f.reason || (isLit
        ? "Nov 2026 Clause 13.1: $100 uninsured non-Economy cap ($25 Standard Economy), paid after carrier settlement."
        : "0-30d post-EDD No-Carrier-Tracking fulfillment credit.")
    ]);
  }

  return serializeSafeCsvRows(rows);
}

/**
 * FulfillAudit — Deterministic 9-Rule 3PL Overcharge Engine & SKU Landed-COGS Allocator
 * Includes credit auto-netting, 15.01–15.99 oz Residential Surcharge cliff, 2026 AHS/LPS/Peak,
 * Storage Honeycombing ($5 Bin / $10 Shelf / $40 Pallet), WRO/URO receiving fees,
 * Clause 13.1 LIT ($100 non-Economy / $25 Economy), and fee-claim subtraction before SKU COGS.
 */
function toCanonicalIsoDate(dateStr) {
  if (!dateStr || typeof dateStr !== "string") return "";
  const s = dateStr.trim();
  const isoMatch = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;
  const slashMatch = s.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})/);
  if (slashMatch) {
    const p1 = Number(slashMatch[1]);
    const p2 = Number(slashMatch[2]);
    const isDayFirst = p1 > 12;
    const mm = String(isDayFirst ? p2 : p1).padStart(2, "0");
    const dd = String(isDayFirst ? p1 : p2).padStart(2, "0");
    return `${slashMatch[3]}-${mm}-${dd}`;
  }
  return s.slice(0, 10);
}

function parseIsoDateDays(dateStr) {
  const iso = toCanonicalIsoDate(dateStr);
  if (!iso || iso.length < 10) return null;
  const ms = Date.parse(`${iso}T00:00:00Z`);
  return Number.isFinite(ms) ? Math.floor(ms / 86400000) : null;
}

function addBusinessDaysIso(isoDateStr, bizDays) {
  const clean = (isoDateStr || "").trim().slice(0, 10);
  const startMs = Date.parse(`${clean}T00:00:00Z`);
  if (!Number.isFinite(startMs)) return null;
  const d = new Date(startMs);
  let remaining = bizDays;
  while (remaining > 0) {
    d.setUTCDate(d.getUTCDate() + 1);
    const dow = d.getUTCDay();
    if (dow !== 0 && dow !== 6) remaining--;
  }
  return d.toISOString().slice(0, 10);
}

function check2026DimAndSizeTriggers(
  lengthIn,
  widthIn,
  heightIn,
  actualWeightLbs,
  corridorId = "US_DOMESTIC",
  overrideDivisor = null,
  overrideMinCubic = null
) {
  const cL = Math.ceil(Math.max(0, Number(lengthIn) || 0));
  const cW = Math.ceil(Math.max(0, Number(widthIn) || 0));
  const cH = Math.ceil(Math.max(0, Number(heightIn) || 0));
  const wt = Math.max(0, Number(actualWeightLbs) || 0);

  const sorted = [cL, cW, cH].sort((a, b) => b - a);
  const [d1, d2, d3] = sorted;
  const cubicInches = d1 * d2 * d3;
  const lengthPlusGirth = d1 + 2 * (d2 + d3);

  const corridor = DIM_DIVISORS_2026[corridorId] || DIM_DIVISORS_2026.US_DOMESTIC;
  const activeDivisor = (corridorId === "US_DOMESTIC" && Number(overrideDivisor) > 0)
    ? Number(overrideDivisor)
    : corridor.divisor;
  const activeMinCubic = (corridorId === "US_DOMESTIC" && overrideMinCubic !== null && overrideMinCubic !== undefined)
    ? Number(overrideMinCubic)
    : corridor.minCubicInchesForDim;

  const exemptSub1Lb = corridorId === "US_DOMESTIC" && wt > 0 && wt < 1;
  const dimApplies = cubicInches > activeMinCubic && !exemptSub1Lb;
  const shipbobDimWeight = dimApplies && cubicInches > 0
    ? Math.ceil(cubicInches / activeDivisor)
    : Math.ceil(wt);
  const shipbobBillableLbs = Math.max(Math.ceil(wt), shipbobDimWeight);

  const wrongCarrier139Weight = cubicInches > 0 ? Math.ceil(cubicInches / 139) : Math.ceil(wt);
  const wrong139BillableLbs = Math.max(Math.ceil(wt), wrongCarrier139Weight);

  const ahsCfg = SIZE_WEIGHT_THRESHOLDS_2026.AHS;
  const ahsReasons = [];
  if (wt >= ahsCfg.minActualWeightLbs) ahsReasons.push(`Weight ${wt.toFixed(1)} lbs >= 50 lbs`);
  if (d1 > ahsCfg.maxLongestSideIn) ahsReasons.push(`Longest side ${d1}" > 48"`);
  if (d2 > ahsCfg.maxSecondSideIn) ahsReasons.push(`2nd longest side ${d2}" > 30"`);
  if (lengthPlusGirth > ahsCfg.maxLengthPlusGirthIn) ahsReasons.push(`L+Girth ${lengthPlusGirth}" > 105"`);
  if (cubicInches > ahsCfg.maxCubicInches) ahsReasons.push(`Cubic ${cubicInches.toLocaleString()} in³ > 10,368 in³`);

  const lpsCfg = SIZE_WEIGHT_THRESHOLDS_2026.LPS;
  const lpsReasons = [];
  if (wt > lpsCfg.minActualWeightLbsExclusive) lpsReasons.push(`Weight ${wt.toFixed(1)} lbs > 110 lbs`);
  if (d1 > lpsCfg.maxLongestSideIn) lpsReasons.push(`Longest side ${d1}" > 96"`);
  if (lengthPlusGirth > lpsCfg.maxLengthPlusGirthIn) lpsReasons.push(`L+Girth ${lengthPlusGirth}" > 130"`);
  if (cubicInches > lpsCfg.maxCubicInches) lpsReasons.push(`Cubic ${cubicInches.toLocaleString()} in³ > 17,280 in³`);

  return {
    ceilDims: [d1, d2, d3],
    cubicInches,
    lengthPlusGirth,
    shipbobDimWeight,
    shipbobBillableLbs,
    wrong139BillableLbs,
    overbilledLbsIf139Used: Math.max(0, wrong139BillableLbs - shipbobBillableLbs),
    qualifiesAhs: ahsReasons.length > 0,
    ahsReasons,
    qualifiesLps: lpsReasons.length > 0,
    lpsReasons
  };
}


function checkMetricDimAndSizeTriggers(
  lengthCm,
  widthCm,
  heightCm,
  actualWeightKg,
  divisorId = "METRIC_5000"
) {
  const cL = Math.ceil(Math.max(0, Number(lengthCm) || 0));
  const cW = Math.ceil(Math.max(0, Number(widthCm) || 0));
  const cH = Math.ceil(Math.max(0, Number(heightCm) || 0));
  const wtKg = Math.max(0, Number(actualWeightKg) || 0);
  const cubicCm = cL * cW * cH;
  const cfg = METRIC_DIM_DIVISORS_2026[divisorId] || METRIC_DIM_DIVISORS_2026.METRIC_5000;
  const dimWeightKg = cubicCm > 0 ? Math.ceil(cubicCm / cfg.divisor) : Math.ceil(wtKg);
  const billableKg = Math.max(Math.ceil(wtKg), dimWeightKg);
  const wrong4000Kg = cubicCm > 0 ? Math.max(Math.ceil(wtKg), Math.ceil(cubicCm / 4000)) : Math.ceil(wtKg);
  return {
    ceilDimsCm: [cL, cW, cH],
    cubicCm,
    divisorUsed: cfg.divisor,
    dimWeightKg,
    billableKg,
    wrong4000Kg,
    overbilledKgIf4000Used: Math.max(0, wrong4000Kg - billableKg)
  };
}

function normalizeCarrierEnum(carrierRaw) {
  const u = String(carrierRaw || "").toUpperCase();
  if (u.includes("FEDEX")) return "FEDEX";
  if (u.includes("USPS") || u.includes("POSTAL") || u.includes("GROUND ADVANTAGE")) return "USPS";
  return "UPS";
}

function isPeakFeeInWindow(feeEnum, carrierKey, chargeDateStr) {
  const cal = PEAK_WINDOWS_2026[carrierKey] || PEAK_WINDOWS_2026.UPS;
  const d = toCanonicalIsoDate(chargeDateStr);
  if (!d || d.length < 10) return { inWindow: true, expectedStart: "", expectedEnd: "" };
  const isSizePeak = feeEnum === "AHS_PEAK" || feeEnum === "LPS_PEAK";
  const win = isSizePeak ? cal.sizeWindow : cal.resAirWindow;
  return {
    inWindow: d >= win.start && d <= win.end,
    expectedStart: win.start,
    expectedEnd: win.end
  };
}

function evaluateAuditVector(vector, userConfig = {}) {
  const preset = THREE_PL_PRESETS[userConfig.presetId] || THREE_PL_PRESETS.SHIPBOB;
  const config = {
    presetId: preset.id,
    presetLabel: preset.label,
    clauseRef: preset.clauseRef,
    auditDate: userConfig.auditDate || "2026-11-15",
    includedFreePicks: Number.isFinite(Number(userConfig.includedFreePicks)) ? Number(userConfig.includedFreePicks) : preset.includedFreePicks,
    extraPickRateCents: Number.isFinite(Number(userConfig.extraPickRateCents)) ? Math.round(Number(userConfig.extraPickRateCents)) : preset.extraPickRateCents,
    storageMinCapCents: Number.isFinite(Number(userConfig.storageMinCapCents)) ? Math.round(Number(userConfig.storageMinCapCents)) : preset.storageMinCapCents,
    accountFeeCapCents: Number.isFinite(Number(userConfig.accountFeeCapCents)) ? Math.round(Number(userConfig.accountFeeCapCents)) : preset.accountFeeCapCents,
    vasMonthlyCapCents: Number.isFinite(Number(userConfig.vasMonthlyCapCents)) ? Math.round(Number(userConfig.vasMonthlyCapCents)) : preset.vasMonthlyCapCents,
    dimDivisor: Number(userConfig.dimDivisor) > 0 ? Number(userConfig.dimDivisor) : preset.dimDivisor,
    minCubicDim: Number.isFinite(Number(userConfig.minCubicDim)) ? Number(userConfig.minCubicDim) : preset.minCubicDim,
    corridorId: userConfig.corridorId || "US_DOMESTIC",
    unitSystem: userConfig.unitSystem || preset.unitSystem || "imperial"
  };

  const auditDay = parseIsoDateDays(config.auditDate);
  const txs = Array.isArray(vector.transactions) ? vector.transactions : [];
  const ships = Array.isArray(vector.shipments) ? vector.shipments : [];

  const shipMap = new Map();
  for (const s of ships) shipMap.set(s.ship_slot, s);

  const findings = [];
  let totalBilledCents = 0;
  let earliestInvoiceDay = null;

  const groupByShipFee = new Map();
  const shipSurchargeRows = new Map();
  const shipCreditsCents = new Map();

  for (const tx of txs) {
    const amt = Math.round(Number(tx.amount_cents) || 0);
    totalBilledCents += amt;

    const invDay = parseIsoDateDays(tx.invoice_date || tx.charge_date);
    if (invDay !== null && (earliestInvoiceDay === null || invDay < earliestInvoiceDay)) {
      earliestInvoiceDay = invDay;
    }

    if (tx.ship_slot !== null && tx.ship_slot !== undefined && tx.ship_slot >= 0) {
      if (amt < 0 || tx.fee_enum === "CREDIT") {
        shipCreditsCents.set(tx.ship_slot, (shipCreditsCents.get(tx.ship_slot) || 0) + Math.abs(amt));
      }
      const key = `${tx.ship_slot}::${tx.fee_enum}`;
      if (!groupByShipFee.has(key)) groupByShipFee.set(key, []);
      groupByShipFee.get(key).push(tx);

      if (!shipSurchargeRows.has(tx.ship_slot)) shipSurchargeRows.set(tx.ship_slot, []);
      shipSurchargeRows.get(tx.ship_slot).push(tx);
    }
  }
  totalBilledCents = Math.max(0, totalBilledCents);

  const consumeShipCredit = (shipSlot, rawRecCents) => {
    if (shipSlot === null || shipSlot === undefined || shipSlot < 0) return rawRecCents;
    const avail = shipCreditsCents.get(shipSlot) || 0;
    if (avail <= 0) return rawRecCents;
    const used = Math.min(avail, rawRecCents);
    shipCreditsCents.set(shipSlot, avail - used);
    return rawRecCents - used;
  };

  const withinClause57 = (invDateStr) => {
    const d = parseIsoDateDays(invDateStr);
    if (d === null || auditDay === null) return true;
    return (auditDay - d) <= SHIPBOB_SLA_CLOCKS.clause57DisputeDays;
  };

  // RULE 1: Duplicate (Shipment ID, Fee Type) — auto-net Credits & flag remaining excess rows individually
  const flaggedRowSet = new Set();
  for (const [, rows] of groupByShipFee.entries()) {
    const chargeRows = rows.filter((r) => r.amount_cents > 0 && r.fee_enum !== "CREDIT");
    if (chargeRows.length < 2) continue;
    const netSumCents = rows.reduce((acc, r) => acc + Math.round(Number(r.amount_cents) || 0), 0);
    const singleRefCents = Math.round(Number(chargeRows[0].amount_cents) || 0);
    let remainingExcess = Math.max(0, netSumCents - singleRefCents);
    remainingExcess = consumeShipCredit(chargeRows[0].ship_slot, remainingExcess);
    if (remainingExcess > 0) {
      for (let i = 1; i < chargeRows.length && remainingExcess > 0; i++) {
        const dupRow = chargeRows[i];
        const rowAmt = Math.round(Number(dupRow.amount_cents) || 0);
        const recCents = Math.min(rowAmt, remainingExcess);
        remainingExcess -= recCents;
        findings.push({
          row_idx: dupRow.row_idx,
          ship_slot: dupRow.ship_slot,
          rule_code: "DUP_FEE",
          is_fee_credit: true,
          billed_cents: rowAmt,
          expected_cents: rowAmt - recCents,
          recoverable_cents: recCents,
          within_30d_window: withinClause57(dupRow.invoice_date || dupRow.charge_date),
          invoice_date: dupRow.invoice_date || dupRow.charge_date,
          reason: `Duplicate ${dupRow.fee_enum} charge (${chargeRows.length}x billed across statements with $0 credit offset).`
        });
        flaggedRowSet.add(dupRow.row_idx);
      }
    }
  }

  // RULES 2, 3, 4, 5 across transactions
  for (const tx of txs) {
    if (flaggedRowSet.has(tx.row_idx)) continue;
    const amt = Math.round(Number(tx.amount_cents) || 0);
    if (amt <= 0) continue;

    const ship = shipMap.get(tx.ship_slot);
    const invDate = tx.invoice_date || tx.charge_date;

    // RULE 4: Pre-Pick Cancelled Order Still Billed (including surcharges on that cancelled shipment!)
    if (ship && ["BASE_SHIPPING", "PER_PICK", "PEAK_DEMAND", "AHS", "LPS", "AHS_PEAK", "LPS_PEAK", "RESIDENTIAL_SURCHARGE"].includes(tx.fee_enum)) {
      const hasCancel = Number.isFinite(ship.canceled_epoch) && ship.canceled_epoch > 0;
      if (hasCancel) {
        const pickedMissing = ship.picked_epoch === null || ship.picked_epoch === undefined || ship.picked_epoch <= 0;
        const canceledBeforePick = !pickedMissing && (ship.picked_epoch - ship.canceled_epoch >= SHIPBOB_SLA_CLOCKS.prePickCancelGraceSeconds);
        if (pickedMissing || canceledBeforePick) {
          const recCents = consumeShipCredit(tx.ship_slot, amt);
          if (recCents <= 0) continue;
          const leadMin = pickedMissing ? "never picked" : `${Math.round((ship.picked_epoch - ship.canceled_epoch) / 60)} min prior to pick`;
          findings.push({
            row_idx: tx.row_idx,
            ship_slot: tx.ship_slot,
            rule_code: "PRE_PICK_CANCEL",
            is_fee_credit: true,
            billed_cents: amt,
            expected_cents: amt - recCents,
            recoverable_cents: recCents,
            within_30d_window: withinClause57(invDate),
            invoice_date: invDate,
            reason: `Order cancelled in Shopify (${leadMin}); $0 pre-pick cancellation policy applies to ${tx.fee_enum}.`
          });
          flaggedRowSet.add(tx.row_idx);
          continue;
        }
      }
    }

    // RULE 2: Off-Window 2026 Peak Demand Surcharges
    if (tx.fee_enum === "PEAK_DEMAND" || tx.fee_enum === "AHS_PEAK" || tx.fee_enum === "LPS_PEAK") {
      const carrierKey = normalizeCarrierEnum(ship ? ship.carrier_enum : "UPS");
      const effDate = (ship && ship.labeled_date) ? ship.labeled_date : tx.charge_date;
      const check = isPeakFeeInWindow(tx.fee_enum, carrierKey, effDate);
      if (!check.inWindow) {
        const recCents = consumeShipCredit(tx.ship_slot, amt);
        if (recCents <= 0) continue;
        findings.push({
          row_idx: tx.row_idx,
          ship_slot: tx.ship_slot,
          rule_code: "OFF_PEAK",
          is_fee_credit: true,
          billed_cents: amt,
          expected_cents: amt - recCents,
          recoverable_cents: recCents,
          within_30d_window: withinClause57(invDate),
          invoice_date: invDate,
          reason: `${carrierKey} ${tx.fee_enum} billed on ${effDate}, outside 2026 window (${check.expectedStart} to ${check.expectedEnd}).`
        });
        flaggedRowSet.add(tx.row_idx);
        continue;
      }
    }

    // RULE 3b: 15.01–15.99 oz Residential Surcharge ($2.83) Sub-1 lb Cliff
    if (ship && tx.fee_enum === "RESIDENTIAL_SURCHARGE" && amt > 0 && Number(ship.wt_lb) > 0) {
      const actualOz = Number(ship.wt_lb) * 16;
      if (actualOz > 15.0 && actualOz < 16.0) {
        const recCents = consumeShipCredit(tx.ship_slot, amt);
        if (recCents > 0) {
          findings.push({
            row_idx: tx.row_idx,
            ship_slot: tx.ship_slot,
            rule_code: "INVALID_DIM_SURCHARGE",
            is_fee_credit: true,
            billed_cents: amt,
            expected_cents: amt - recCents,
            recoverable_cents: recCents,
            within_30d_window: withinClause57(invDate),
            invoice_date: invDate,
            reason: `Sub-1 lb Residential Surcharge cliff (${actualOz.toFixed(2)} oz < 16 oz): billed $${(amt / 100).toFixed(2)} residential surcharge on sub-1 lb parcel eligible for $0 USPS Ground Advantage residential delivery.`
          });
          flaggedRowSet.add(tx.row_idx);
          continue;
        }
      }
    }

    // RULE 3: Invalid AHS / LPS Dimensional Trigger OR Double Surcharge (skip if Export Orders dims unavailable)
    if (ship && ship.has_dims !== false && (tx.fee_enum === "AHS" || tx.fee_enum === "LPS")) {
      const dimCheck = check2026DimAndSizeTriggers(
        ship.l_in, ship.w_in, ship.h_in, ship.wt_lb,
        config.corridorId, config.dimDivisor, config.minCubicDim
      );
      const siblingRows = shipSurchargeRows.get(tx.ship_slot) || [];
      const hasPositiveLps = siblingRows.some((r) => r.fee_enum === "LPS" && r.amount_cents > 0);

      if (tx.fee_enum === "AHS" && hasPositiveLps) {
        const recCents = consumeShipCredit(tx.ship_slot, amt);
        if (recCents <= 0) continue;
        findings.push({
          row_idx: tx.row_idx,
          ship_slot: tx.ship_slot,
          rule_code: "INVALID_DIM_SURCHARGE",
          is_fee_credit: true,
          billed_cents: amt,
          expected_cents: amt - recCents,
          recoverable_cents: recCents,
          within_30d_window: withinClause57(invDate),
          invoice_date: invDate,
          reason: `Additional Handling (AHS) double-billed alongside Large Package Surcharge (LPS); AHS is waived when LPS applies.`
        });
        flaggedRowSet.add(tx.row_idx);
        continue;
      }

      if (tx.fee_enum === "AHS" && !dimCheck.qualifiesAhs) {
        const recCents = consumeShipCredit(tx.ship_slot, amt);
        if (recCents <= 0) continue;
        findings.push({
          row_idx: tx.row_idx,
          ship_slot: tx.ship_slot,
          rule_code: "INVALID_DIM_SURCHARGE",
          is_fee_credit: true,
          billed_cents: amt,
          expected_cents: amt - recCents,
          recoverable_cents: recCents,
          within_30d_window: withinClause57(invDate),
          invoice_date: invDate,
          reason: config.unitSystem === "metric"
            ? `Parcel (${dimCheck.ceilDims.map(d => Math.round(d * 2.54)).join("x")} cm, ${(Number(ship.wt_lb) / 2.20462).toFixed(1)} kg) is below carrier volumetric & handling thresholds.`
            : `Parcel (${dimCheck.ceilDims.join("x")}", ${Number(ship.wt_lb).toFixed(1)} lb, ${dimCheck.cubicInches} in³, L+G ${dimCheck.lengthPlusGirth}") is below all 2026 AHS thresholds.`
        });
        flaggedRowSet.add(tx.row_idx);
        continue;
      }

      if (tx.fee_enum === "LPS" && !dimCheck.qualifiesLps) {
        const recCents = consumeShipCredit(tx.ship_slot, amt);
        if (recCents <= 0) continue;
        findings.push({
          row_idx: tx.row_idx,
          ship_slot: tx.ship_slot,
          rule_code: "INVALID_DIM_SURCHARGE",
          is_fee_credit: true,
          billed_cents: amt,
          expected_cents: amt - recCents,
          recoverable_cents: recCents,
          within_30d_window: withinClause57(invDate),
          invoice_date: invDate,
          reason: config.unitSystem === "metric"
            ? `Parcel (${dimCheck.ceilDims.map(d => Math.round(d * 2.54)).join("x")} cm, ${(Number(ship.wt_lb) / 2.20462).toFixed(1)} kg, ${Math.round(dimCheck.cubicInches * 16.387064).toLocaleString()} cm³) is below carrier oversize / LPS thresholds.`
            : `Parcel (${dimCheck.ceilDims.join("x")}", ${Number(ship.wt_lb).toFixed(1)} lb, ${dimCheck.cubicInches} in³, L+G ${dimCheck.lengthPlusGirth}") is below all 2026 LPS thresholds.`
        });
        flaggedRowSet.add(tx.row_idx);
        continue;
      }
    }

    // RULE 5: Extra-Pick & Pre-Kitted Bundle Pick Overcount (1 pick per kit unit ordered)
    if (ship && tx.fee_enum === "PER_PICK") {
      const kitQty = Math.max(1, Math.round(Number(ship.kit_unit_qty) || 1));
      const effectiveUnits = ship.is_kitted ? kitQty : Math.max(1, Math.round(Number(ship.billable_picks) || 1));
      const expectedExtraPicks = Math.max(0, effectiveUnits - config.includedFreePicks);
      const expectedPickCents = expectedExtraPicks * config.extraPickRateCents;
      if (amt > expectedPickCents + 1) {
        const diffCents = consumeShipCredit(tx.ship_slot, amt - expectedPickCents);
        if (diffCents <= 0) continue;
        findings.push({
          row_idx: tx.row_idx,
          ship_slot: tx.ship_slot,
          rule_code: "EXTRA_PICK_OVERCOUNT",
          is_fee_credit: true,
          billed_cents: amt,
          expected_cents: amt - diffCents,
          recoverable_cents: diffCents,
          within_30d_window: withinClause57(invDate),
          invoice_date: invDate,
          reason: ship.is_kitted
            ? `Pre-assembled kitted bundle (${kitQty} kit pick(s)) billed as multi-component picks ($${(amt / 100).toFixed(2)} vs $${(expectedPickCents / 100).toFixed(2)}).`
            : `${effectiveUnits} units with ${config.includedFreePicks} free picks @ $${(config.extraPickRateCents / 100).toFixed(2)} = $${(expectedPickCents / 100).toFixed(2)}, billed $${(amt / 100).toFixed(2)}.`
        });
        flaggedRowSet.add(tx.row_idx);
        continue;
      }
    }
  }

  // RULE 6: EDD-Anchored Unclaimed No-Carrier-Tracking (NCT) & Lost-in-Transit (LIT)
  for (const ship of ships) {
    if (!ship.labeled_date || ship.delivery_date) continue;
    if (Number.isFinite(ship.canceled_epoch) && ship.canceled_epoch > 0) continue;

    const bizDays = ship.service_speed === "OVERNIGHT" ? 2 : (ship.service_speed === "EXPEDITED" ? 3 : 7);
    const eddIso = ship.edd_date || addBusinessDaysIso(ship.labeled_date, bizDays);
    const eddDay = parseIsoDateDays(eddIso);
    if (eddDay === null || auditDay === null) continue;

    const daysPastEdd = auditDay - eddDay;
    if (daysPastEdd < 0) continue;

    const shipRows = shipSurchargeRows.get(ship.ship_slot) || [];
    if (shipRows.some((r) => r.amount_cents < 0)) continue;

    const anchorTx = shipRows.find((r) => r.fee_enum === "BASE_SHIPPING" && r.amount_cents > 0) || shipRows[0];
    if (!anchorTx || flaggedRowSet.has(anchorTx.row_idx)) continue;

    const invDate = anchorTx.invoice_date || anchorTx.charge_date;
    const scans = Number(ship.carrier_scans) || 0;

    if (scans === 0 && daysPastEdd >= SHIPBOB_SLA_CLOCKS.nctMinDaysAfterEdd && daysPastEdd <= SHIPBOB_SLA_CLOCKS.nctMaxDaysAfterEdd) {
      const creditCents = Math.round(Number(anchorTx.amount_cents) || 0);
      if (creditCents > 0) {
        findings.push({
          row_idx: anchorTx.row_idx,
          ship_slot: ship.ship_slot,
          rule_code: "STALLED_NCT_LIT",
          sub_type: "NCT",
          is_fee_credit: true,
          billed_cents: creditCents,
          expected_cents: 0,
          recoverable_cents: creditCents,
          within_30d_window: withinClause57(invDate),
          days_remaining_sla: SHIPBOB_SLA_CLOCKS.nctMaxDaysAfterEdd - daysPastEdd,
          edd_date: eddIso,
          invoice_date: invDate,
          reason: `No Carrier Tracking (0 scans) ${daysPastEdd}d past EDD (${eddIso}); eligible for 100% fulfillment credit within 30d NCT window.`
        });
        flaggedRowSet.add(anchorTx.row_idx);
      }
    } else if (scans > 0 && daysPastEdd >= SHIPBOB_SLA_CLOCKS.litMinDaysAfterEdd && daysPastEdd <= SHIPBOB_SLA_CLOCKS.litMaxDaysAfterEdd) {
      const rawValCents = Number.isFinite(Number(ship.product_value_cents)) ? Math.round(Number(ship.product_value_cents)) : 4500;
      const capUsd = ship.service_speed === "ECONOMY"
        ? (SHIPBOB_SLA_CLOCKS.litUninsuredEconomyMaxUsd || 25.00)
        : SHIPBOB_SLA_CLOCKS.litUninsuredMaxUsd;
      const capCents = Math.round(capUsd * 100);
      const claimCents = ship.has_insurance ? rawValCents : Math.min(rawValCents, capCents);
      if (claimCents > 0) {
        const isShipBob = config.presetId === "SHIPBOB";
        findings.push({
          row_idx: anchorTx.row_idx,
          ship_slot: ship.ship_slot,
          rule_code: "STALLED_NCT_LIT",
          sub_type: "LIT",
          is_fee_credit: false,
          billed_cents: claimCents,
          expected_cents: 0,
          recoverable_cents: claimCents,
          within_30d_window: true,
          days_remaining_sla: SHIPBOB_SLA_CLOCKS.litMaxDaysAfterEdd - daysPastEdd,
          edd_date: eddIso,
          invoice_date: invDate,
          reason: isShipBob
            ? `Lost in Transit (${scans} scan(s), undelivered ${daysPastEdd}d past EDD ${eddIso}; claim value $${(claimCents / 100).toFixed(2)} under Nov 2026 Clause 13.1 $${capUsd} uninsured ${ship.service_speed === "ECONOMY" ? "Economy" : "non-Economy"} cap paid after carrier settlement); file in ShipBob Claims Portal (7–45d post-EDD window, ${SHIPBOB_SLA_CLOCKS.litMaxDaysAfterEdd - daysPastEdd}d left).`
            : `Lost in Transit (${scans} scan(s), undelivered ${daysPastEdd}d past EDD ${eddIso}; declared/capped value $${(claimCents / 100).toFixed(2)}); file in carrier/3PL Claims Portal (${SHIPBOB_SLA_CLOCKS.litMaxDaysAfterEdd - daysPastEdd}d remaining in 45d window).`
        });
        flaggedRowSet.add(anchorTx.row_idx);
      }
    }
  }

  // RULE 8: Storage Honeycombing ($40/mo Pallet or $10/mo Shelf billed on Bin-eligible cubic volume)
  for (const tx of txs) {
    if (flaggedRowSet.has(tx.row_idx) || tx.fee_enum !== "STORAGE") continue;
    const amt = Math.round(Number(tx.amount_cents) || 0);
    const cubic = Number(tx.active_cubic_in) || 0;
    const loc = tx.storage_loc_type || "";
    if (amt <= 0 || !loc || cubic <= 0) continue;

    let expectedCents = 0;
    let idealTier = "";
    if (loc === "PALLET" && cubic <= 1617) {
      expectedCents = Math.round(amt * (5 / 40));
      idealTier = "$5/mo Bin (<=1,617 in³)";
    } else if (loc === "PALLET" && cubic <= 11592) {
      expectedCents = Math.round(amt * (10 / 40));
      idealTier = "$10/mo Shelf (<=11,592 in³)";
    } else if (loc === "SHELF" && cubic <= 1617) {
      expectedCents = Math.round(amt * (5 / 10));
      idealTier = "$5/mo Bin (<=1,617 in³)";
    }
    if (idealTier && amt > expectedCents) {
      const invDate = tx.invoice_date || tx.charge_date;
      findings.push({
        row_idx: tx.row_idx,
        ship_slot: -1,
        rule_code: "STORAGE_HONEYCOMB",
        is_fee_credit: true,
        billed_cents: amt,
        expected_cents: expectedCents,
        recoverable_cents: amt - expectedCents,
        within_30d_window: withinClause57(invDate),
        invoice_date: invDate,
        reason: `Storage Honeycombing: Billed at ${loc} rate for ${cubic.toLocaleString()} in³ on-hand volume; qualifies for ${idealTier}.`
      });
      flaggedRowSet.add(tx.row_idx);
    }
  }

  // RULE 9: Inbound WRO / URO Receiving Overcharges (duplicate Hub WRO, >2h $45/hr overrun, premature URO hold)
  const wroGroups = new Map();
  for (const tx of txs) {
    if (flaggedRowSet.has(tx.row_idx)) continue;
    if (tx.fee_enum === "WRO_RECEIVING" && Number(tx.wro_slot) >= 0) {
      if (!wroGroups.has(tx.wro_slot)) wroGroups.set(tx.wro_slot, []);
      wroGroups.get(tx.wro_slot).push(tx);
    }
  }
  for (const rows of wroGroups.values()) {
    const pos = rows.filter((r) => Math.round(Number(r.amount_cents) || 0) > 0);
    if (pos.length < 2) continue;
    const netSum = rows.reduce((acc, r) => acc + Math.round(Number(r.amount_cents) || 0), 0);
    const firstAmt = Math.round(Number(pos[0].amount_cents) || 0);
    if (netSum > firstAmt) {
      let rem = netSum - firstAmt;
      for (let i = 1; i < pos.length && rem > 0; i++) {
        const dupTx = pos[i];
        const rowAmt = Math.round(Number(dupTx.amount_cents) || 0);
        const recCents = Math.min(rowAmt, rem);
        rem -= recCents;
        const invDate = dupTx.invoice_date || dupTx.charge_date;
        findings.push({
          row_idx: dupTx.row_idx,
          ship_slot: -1,
          rule_code: "WRO_URO_OVERCHARGE",
          is_fee_credit: true,
          billed_cents: rowAmt,
          expected_cents: rowAmt - recCents,
          recoverable_cents: recCents,
          within_30d_window: withinClause57(invDate),
          invoice_date: invDate,
          reason: `Duplicate Hub / Inbound WRO receiving fee (${pos.length}x billed on the same WRO without credit offset).`
        });
        flaggedRowSet.add(dupTx.row_idx);
      }
    }
  }
  for (const tx of txs) {
    if (flaggedRowSet.has(tx.row_idx)) continue;
    const amt = Math.round(Number(tx.amount_cents) || 0);
    if (amt <= 0) continue;
    const invDate = tx.invoice_date || tx.charge_date;
    if (tx.fee_enum === "WRO_RECEIVING" && Number(tx.receiving_hours) > 2) {
      const overrunHrs = Number((Number(tx.receiving_hours) - 2).toFixed(2));
      const overrunCents = Math.min(amt, Math.round(overrunHrs * 4500));
      if (overrunCents > 0) {
        findings.push({
          row_idx: tx.row_idx,
          ship_slot: -1,
          rule_code: "WRO_URO_OVERCHARGE",
          is_fee_credit: true,
          billed_cents: amt,
          expected_cents: amt - overrunCents,
          recoverable_cents: overrunCents,
          within_30d_window: withinClause57(invDate),
          invoice_date: invDate,
          reason: `Inbound WRO receiving labor billed for ${tx.receiving_hours}h (${overrunHrs}h over 2h standard @ $45/hr).`
        });
        flaggedRowSet.add(tx.row_idx);
      }
    } else if (tx.fee_enum === "URO_FEE" && (Number(tx.wro_slot) >= 0 || tx.uro_subtype || (Number(tx.uro_days) > 0 && Number(tx.uro_days) <= 3))) {
      findings.push({
        row_idx: tx.row_idx,
        ship_slot: -1,
        rule_code: "WRO_URO_OVERCHARGE",
        is_fee_credit: true,
        billed_cents: amt,
        expected_cents: 0,
        recoverable_cents: amt,
        within_30d_window: withinClause57(invDate),
        invoice_date: invDate,
        reason: (tx.uro_subtype === "LACK_OF_WRO" || Number(tx.wro_slot) >= 0)
          ? `Unidentified Receiving Order (URO — $25/day Lack of WRO) billed despite valid attached WRO ID.`
          : (tx.uro_subtype === "BARCODE_OVERAGE"
            ? `Inbound URO Barcode / Overage dock hold ($10/day${Number(tx.uro_days) > 0 ? ` x ${tx.uro_days}d` : ""}) billed within intake grace period.`
            : `Premature URO dock hold billed within ${tx.uro_days} day(s) of arrival before standard intake SLA.`)
      });
      flaggedRowSet.add(tx.row_idx);
    }
  }

  // RULE 7: 90-Day Accessorial Fee Drift & Storage/Account Minimum Creep
  const driftBuckets = new Map();
  for (const tx of txs) {
    if (tx.fee_enum !== "STORAGE" && tx.fee_enum !== "ACCOUNT_FEE" && tx.fee_enum !== "VAS_FEE") continue;
    const invDate = tx.invoice_date || tx.charge_date || "";
    const txDay = parseIsoDateDays(invDate);
    if (txDay !== null && auditDay !== null && (auditDay - txDay > SHIPBOB_SLA_CLOCKS.feeDriftWindowDays)) continue;

    const monthKey = invDate.slice(0, 7) || "2026-11";
    const key = `${monthKey}::${tx.fee_enum}`;
    if (!driftBuckets.has(key)) {
      driftBuckets.set(key, { monthKey, feeEnum: tx.fee_enum, netCents: 0, positiveRows: [] });
    }
    const bucket = driftBuckets.get(key);
    const amt = Math.round(Number(tx.amount_cents) || 0);
    bucket.netCents += amt;
    if (amt > 0 && !flaggedRowSet.has(tx.row_idx)) {
      bucket.positiveRows.push(tx);
    }
  }

  for (const bucket of driftBuckets.values()) {
    let capCents = config.vasMonthlyCapCents;
    if (bucket.feeEnum === "STORAGE") capCents = config.storageMinCapCents;
    else if (bucket.feeEnum === "ACCOUNT_FEE") capCents = config.accountFeeCapCents;

    if (capCents > 0 && bucket.netCents > capCents && bucket.positiveRows.length > 0) {
      const excessCents = bucket.netCents - capCents;
      const anchorRow = bucket.positiveRows[bucket.positiveRows.length - 1];
      const invDate = anchorRow.invoice_date || anchorRow.charge_date;
      findings.push({
        row_idx: anchorRow.row_idx,
        ship_slot: -1,
        rule_code: "FEE_DRIFT",
        is_fee_credit: true,
        billed_cents: bucket.netCents,
        expected_cents: capCents,
        recoverable_cents: excessCents,
        within_30d_window: withinClause57(invDate),
        invoice_date: invDate,
        reason: `${bucket.monthKey} ${bucket.feeEnum} totaled $${(bucket.netCents / 100).toFixed(2)} across ${bucket.positiveRows.length} line(s), exceeding $${(capCents / 100).toFixed(2)}/mo contracted cap${bucket.feeEnum === "STORAGE" ? " (custom MSA cap; set Storage Cap = 0 for per-Bin/Shelf/Pallet billing)" : ""}.`
      });
      flaggedRowSet.add(anchorRow.row_idx);
    }
  }

  findings.sort((a, b) => b.recoverable_cents - a.recoverable_cents || a.row_idx - b.row_idx);

  const byRule = {};
  for (const code of Object.keys(AUDIT_RULE_META)) {
    byRule[code] = {
      code,
      shortLabel: AUDIT_RULE_META[code].shortLabel,
      title: AUDIT_RULE_META[code].title,
      count: 0,
      recoverable_cents: 0
    };
  }

  let totalRecoverableCents = 0;
  let feeCreditRecoverableCents = 0;
  let within30dRecoverableCents = 0;

  for (const f of findings) {
    totalRecoverableCents += f.recoverable_cents;
    if (f.is_fee_credit !== false) feeCreditRecoverableCents += f.recoverable_cents;
    if (f.within_30d_window) within30dRecoverableCents += f.recoverable_cents;
    if (byRule[f.rule_code]) {
      byRule[f.rule_code].count += 1;
      byRule[f.rule_code].recoverable_cents += f.recoverable_cents;
    }
  }

  const daysSinceOldestInvoice = (earliestInvoiceDay !== null && auditDay !== null)
    ? Math.max(0, auditDay - earliestInvoiceDay)
    : SHIPBOB_SLA_CLOCKS.clause57DisputeDays;
  const minClause57DaysLeft = Math.max(0, SHIPBOB_SLA_CLOCKS.clause57DisputeDays - daysSinceOldestInvoice);

  return {
    summary: {
      preset_id: config.presetId,
      preset_label: config.presetLabel,
      clause_ref: config.clauseRef,
      audit_date: config.auditDate,
      transaction_count: txs.length,
      shipment_count: ships.length,
      total_billed_cents: totalBilledCents,
      total_recoverable_cents: totalRecoverableCents,
      fee_credit_recoverable_cents: feeCreditRecoverableCents,
      within_30d_recoverable_cents: within30dRecoverableCents,
      error_rate_pct: totalBilledCents > 0 ? Number(((feeCreditRecoverableCents / totalBilledCents) * 100).toFixed(2)) : 0,
      flagged_count: findings.length,
      min_clause57_days_left: minClause57DaysLeft,
      by_rule: byRule
    },
    findings
  };
}

function allocateSkuCogs(skuItems, costPools, basis = "WEIGHT") {
  const items = Array.isArray(skuItems) ? skuItems : [];
  if (items.length === 0) {
    return { basis, total_net_3pl_cents: 0, allocations: [], cost_pools: costPools };
  }

  const grossBase = Math.max(0, Math.round(Number(costPools.netBaseShippingCents) || 0));
  const grossPick = Math.max(0, Math.round(Number(costPools.netExtraPickCents) || 0));
  const grossPeak = Math.max(0, Math.round(Number(costPools.netPeakAndSurchargeCents) || 0));
  const grossWro = Math.max(0, Math.round(Number(costPools.wroInboundCents) || 0));
  const grossStorage = Math.max(0, Math.round(Number(costPools.storageCents) || 0));
  const totalGross3plCents = grossBase + grossPick + grossPeak + grossWro + grossStorage;

  // Subtract verified 3PL fee-credit claims from gross spend so disputed overcharges are never double-counted in COGS!
  const claimsRec = Math.max(0, Math.round(Number(costPools.disputedClaimsReceivableCents) || 0));
  const totalNet3plCents = Math.max(0, totalGross3plCents - claimsRec);
  const grossInvoiceCents = totalNet3plCents + claimsRec;

  const totalUnits = items.reduce((s, it) => s + Math.max(1, Number(it.units_shipped) || 0), 0);
  const weights = items.map((it) => {
    const u = Math.max(1, Number(it.units_shipped) || 0);
    if (basis === "UNITS") return u;
    if (basis === "VOLUME" || basis === "CUBIC") return u * Math.max(1, Number(it.unit_cubic_in) || 64);
    if (basis === "REVENUE") return u * Math.max(1, Number(it.unit_price_cents) || 1000);
    return u * Math.max(0.05, Number(it.unit_weight_lb) || 0.5);
  });
  const sumWeights = weights.reduce((s, w) => s + w, 0) || 1;

  const rawShares = weights.map((w) => (w / sumWeights) * totalNet3plCents);
  const floored = rawShares.map((v) => Math.floor(v));
  let remainder = totalNet3plCents - floored.reduce((s, v) => s + v, 0);
  const orderIdx = rawShares
    .map((v, idx) => ({ idx, frac: v - Math.floor(v) }))
    .sort((a, b) => b.frac - a.frac);
  for (let i = 0; i < remainder; i++) {
    floored[orderIdx[i % orderIdx.length].idx] += 1;
  }

  const naiveFlatPerUnitCents = totalUnits > 0 ? totalNet3plCents / totalUnits : 0;

  const allocations = items.map((it, idx) => {
    const units = Math.max(1, Number(it.units_shipped) || 1);
    const allocCents = floored[idx];
    const landed3plPerUnitCents = allocCents / units;
    const mfgCents = Number(it.unit_mfg_cost_cents) || 0;
    const priceCents = Number(it.unit_price_cents) || 1;
    const trueTotalUnitCogsCents = mfgCents + landed3plPerUnitCents;
    const trueGrossMarginPct = priceCents > 0
      ? Number((((priceCents - trueTotalUnitCogsCents) / priceCents) * 100).toFixed(1))
      : 0;
    const naiveGrossMarginPct = priceCents > 0
      ? Number((((priceCents - (mfgCents + naiveFlatPerUnitCents)) / priceCents) * 100).toFixed(1))
      : 0;

    const landedUnitRounded = Math.round(landed3plPerUnitCents);
    return {
      sku_slot: it.sku_slot,
      units_shipped: units,
      weight_share: weights[idx] / sumWeights,
      allocated_3pl_cents: allocCents,
      landed_3pl_per_unit_cents: landedUnitRounded,
      total_landed_per_unit_cents: mfgCents + landedUnitRounded,
      naive_3pl_per_unit_cents: Math.round(naiveFlatPerUnitCents),
      variance_vs_naive_cents: Math.round(landed3plPerUnitCents - naiveFlatPerUnitCents),
      unit_mfg_cost_cents: mfgCents,
      unit_price_cents: priceCents,
      true_gross_margin_pct: trueGrossMarginPct,
      margin_distortion_bps: Math.round((trueGrossMarginPct - naiveGrossMarginPct) * 100)
    };
  });

  return {
    basis,
    total_units: totalUnits,
    total_net_3pl_cents: totalNet3plCents,
    disputed_claims_receivable_cents: claimsRec,
    gross_ap_clearing_cents: grossInvoiceCents,
    pools: {
      netBaseShippingCents: grossBase,
      netExtraPickCents: grossPick,
      netPeakAndSurchargeCents: grossPeak,
      wroInboundCents: grossWro,
      storageCents: grossStorage
    },
    allocations
  };
}

/**
 * FulfillCheck — Zero-API Accounting Journal & Legal Dispute Notice Compilers
 * Includes P0 QBO 1,000-row tail-rollup protection, P2 CSV formula-injection guard,
 * and Multi-3PL preset branding.
 */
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

function compileQboJournalCsv(cogsData, skuLabelsBySlot = {}, opts = {}) {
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

function compileXeroManualJournalCsv(cogsData, skuLabelsBySlot = {}, opts = {}) {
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

function compileClause57NoticeMarkdown(auditResult, opts = {}) {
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

function serializeAggregatedAuditForAi(dto = {}) {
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

/**
 * FulfillCheck — Zero-Dependency Native `.xlsx` Dispute Workbook Compiler (OOXML + ZIP STORE + CRC-32)
 * Produces a 2-sheet Excel workbook (`Dispute_Schedule` with live `=I2-J2` & `=SUM(...)` formulas
 * and `Rule_Summary`), working identically in Browser Blobs and Node.js tests.
 */
const encoder = new TextEncoder();

// Precompute standard IEEE 802.3 CRC-32 lookup table
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function xmlEscape(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function colLetter(colIdx0) {
  let n = colIdx0 + 1;
  let out = "";
  while (n > 0) {
    const rem = (n - 1) % 26;
    out = String.fromCharCode(65 + rem) + out;
    n = Math.floor((n - 1) / 26);
  }
  return out;
}

function sanitizeExcelText(val) {
  const s = String(val ?? "");
  if (/^[=+@\t\r]/.test(s) || (/^-/.test(s) && !/^-\d+(\.\d+)?$/.test(s))) {
    return "'" + s;
  }
  return s;
}

function inlineStrCell(ref, val, styleId = 0) {
  return `<c r="${ref}" t="inlineStr" s="${styleId}"><is><t>${xmlEscape(sanitizeExcelText(val))}</t></is></c>`;
}

function numCell(ref, numVal, styleId = 2) {
  return `<c r="${ref}" t="n" s="${styleId}"><v>${Number(numVal).toFixed(2)}</v></c>`;
}

function formulaCell(ref, formulaText, cachedVal, styleId = 2) {
  return `<c r="${ref}" t="n" s="${styleId}"><f>${xmlEscape(formulaText)}</f><v>${Number(cachedVal).toFixed(2)}</v></c>`;
}

/**
 * Minimal uncompressed (STORE, method=0) ZIP builder returning Uint8Array
 */
function buildZipStore(files) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const file of files) {
    const nameBytes = encoder.encode(file.name);
    const dataBytes = typeof file.content === "string" ? encoder.encode(file.content) : file.content;
    const crc = crc32(dataBytes);
    const size = dataBytes.length;

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true); // UTF-8 filename flag
    lv.setUint16(8, 0, true); // STORE
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0x5421, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, dataBytes);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x5421, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + dataBytes.length;
  }

  const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
  const endRecord = new Uint8Array(22);
  const ev = new DataView(endRecord.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const totalLen = offset + centralSize + endRecord.length;
  const out = new Uint8Array(totalLen);
  let pos = 0;
  for (const p of localParts) { out.set(p, pos); pos += p.length; }
  for (const p of centralParts) { out.set(p, pos); pos += p.length; }
  out.set(endRecord, pos);
  return out;
}

function compileDisputeXlsxBytes(auditResult, rowsByIdx = {}, opts = {}) {
  const cur = CURRENCY_CONFIGS[opts.currency] || CURRENCY_CONFIGS.USD;
  const findings = auditResult.findings || [];
  const s = auditResult.summary || {};

  const headers = [
    "Invoice ID", "Invoice Date", "Shipment ID", "Store Order ID",
    "Tracking Info", "Fulfillment Center", "Fee Type", "Rule Code",
    `Billed ${cur.code}`, `Expected ${cur.code}`, `Credit Requested ${cur.code}`, "Deterministic Proof"
  ];

  const sheet1Rows = [];
  sheet1Rows.push(
    `<row r="1">${headers.map((h, i) => inlineStrCell(`${colLetter(i)}1`, h, 1)).join("")}</row>`
  );

  let sumBilled = 0;
  let sumExpected = 0;
  let sumRec = 0;

  findings.forEach((f, idx) => {
    const rNum = idx + 2;
    const meta = rowsByIdx[f.row_idx] || {};
    const billed = Number((f.billed_cents / 100).toFixed(2));
    const expected = Number((f.expected_cents / 100).toFixed(2));
    const rec = Number((f.recoverable_cents / 100).toFixed(2));
    sumBilled += billed;
    sumExpected += expected;
    sumRec += rec;

    const cells = [
      inlineStrCell(`A${rNum}`, meta.invoice_id || "INV-Q4", 0),
      inlineStrCell(`B${rNum}`, f.invoice_date || meta.charge_date || "", 0),
      inlineStrCell(`C${rNum}`, meta.shipment_id || (f.ship_slot >= 0 ? `SLOT-${f.ship_slot}` : "MONTHLY-POOL"), 0),
      inlineStrCell(`D${rNum}`, meta.store_order_id || "N/A", 0),
      inlineStrCell(`E${rNum}`, meta.tracking || "N/A", 0),
      inlineStrCell(`F${rNum}`, meta.fulfillment_center || meta.fc || "US", 0),
      inlineStrCell(`G${rNum}`, meta.raw_fee_label || meta.raw_fee || f.rule_code, 0),
      inlineStrCell(`H${rNum}`, f.rule_code, 0),
      numCell(`I${rNum}`, billed, 2),
      numCell(`J${rNum}`, expected, 2),
      formulaCell(`K${rNum}`, `I${rNum}-J${rNum}`, billed - expected, 2),
      inlineStrCell(`L${rNum}`, f.reason || "", 0)
    ];
    sheet1Rows.push(`<row r="${rNum}">${cells.join("")}</row>`);
  });

  if (findings.length === 0) {
    const emptyCells = [
      inlineStrCell("A2", "NO EXCEPTIONS FLAGGED", 0),
      inlineStrCell("B2", s.audit_date || "", 0),
      inlineStrCell("C2", "N/A", 0),
      inlineStrCell("D2", "N/A", 0),
      inlineStrCell("E2", "N/A", 0),
      inlineStrCell("F2", "N/A", 0),
      inlineStrCell("G2", "Clean Statement", 0),
      inlineStrCell("H2", "NONE", 0),
      numCell("I2", 0, 2),
      numCell("J2", 0, 2),
      formulaCell("K2", "I2-J2", 0, 2),
      inlineStrCell("L2", "0 overcharges detected across 7 audit rules.", 0)
    ];
    sheet1Rows.push(`<row r="2">${emptyCells.join("")}</row>`);
  }

  const lastDataRow = Math.max(2, findings.length + 1);
  const totalRowNum = Math.max(3, findings.length + 2);
  const totalCells = [
    inlineStrCell(`A${totalRowNum}`, "TOTAL CREDIT REQUESTED", 1),
    inlineStrCell(`H${totalRowNum}`, `${findings.length} ITEM(S)`, 1),
    formulaCell(`I${totalRowNum}`, `SUM(I2:I${lastDataRow})`, sumBilled, 3),
    formulaCell(`J${totalRowNum}`, `SUM(J2:J${lastDataRow})`, sumExpected, 3),
    formulaCell(`K${totalRowNum}`, `SUM(K2:K${lastDataRow})`, sumRec, 3)
  ];
  sheet1Rows.push(`<row r="${totalRowNum}">${totalCells.join("")}</row>`);

  const sheet1Xml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <cols>
    <col min="1" max="1" width="16" customWidth="1"/>
    <col min="2" max="4" width="14" customWidth="1"/>
    <col min="5" max="5" width="22" customWidth="1"/>
    <col min="6" max="8" width="18" customWidth="1"/>
    <col min="9" max="11" width="15" customWidth="1"/>
    <col min="12" max="12" width="52" customWidth="1"/>
  </cols>
  <sheetData>${sheet1Rows.join("")}</sheetData>
</worksheet>`;

  // Sheet 2: Rule Summary
  const sumHeaders = ["Rule Code", "Exception Category", "Governing Clause", "Count", "Recoverable USD"];
  const sheet2Rows = [
    `<row r="1">${sumHeaders.map((h, i) => inlineStrCell(`${colLetter(i)}1`, h, 1)).join("")}</row>`
  ];
  let s2Idx = 2;
  let totalCount = 0;
  let totalUsd = 0;
  for (const code of Object.keys(AUDIT_RULE_META)) {
    const b = (s.by_rule && s.by_rule[code]) || { count: 0, recoverable_cents: 0 };
    const usd = Number((b.recoverable_cents / 100).toFixed(2));
    totalCount += b.count;
    totalUsd += usd;
    sheet2Rows.push(`<row r="${s2Idx}">${[
      inlineStrCell(`A${s2Idx}`, code, 0),
      inlineStrCell(`B${s2Idx}`, AUDIT_RULE_META[code].title, 0),
      inlineStrCell(`C${s2Idx}`, AUDIT_RULE_META[code].clauseRef, 0),
      `<c r="D${s2Idx}" t="n" s="0"><v>${b.count}</v></c>`,
      numCell(`E${s2Idx}`, usd, 2)
    ].join("")}</row>`);
    s2Idx++;
  }
  sheet2Rows.push(`<row r="${s2Idx}">${[
    inlineStrCell(`A${s2Idx}`, "TOTAL", 1),
    inlineStrCell(`B${s2Idx}`, `${opts.brandName || "Merchant"} (${s.preset_label || "3PL"})`, 1),
    formulaCell(`D${s2Idx}`, `SUM(D2:D${s2Idx - 1})`, totalCount, 1),
    formulaCell(`E${s2Idx}`, `SUM(E2:E${s2Idx - 1})`, totalUsd, 3)
  ].join("")}</row>`);

  const sheet2Xml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <cols>
    <col min="1" max="1" width="22" customWidth="1"/>
    <col min="2" max="3" width="40" customWidth="1"/>
    <col min="4" max="5" width="16" customWidth="1"/>
  </cols>
  <sheetData>${sheet2Rows.join("")}</sheetData>
</worksheet>`;

  const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <numFmts count="1"><numFmt numFmtId="164" formatCode="${xmlEscape(cur.xlsxNumFmt)}"/></numFmts>
  <fonts count="2">
    <font><sz val="11"/><name val="Calibri"/></font>
    <font><b/><sz val="11"/><name val="Calibri"/></font>
  </fonts>
  <fills count="2">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFE2E8F0"/></patternFill></fill>
  </fills>
  <borders count="1"><border/></borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="4">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="1" borderId="0" xfId="0" applyFont="1" applyFill="1"/>
    <xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>
    <xf numFmtId="164" fontId="1" fillId="1" borderId="0" xfId="0" applyFont="1" applyFill="1" applyNumberFormat="1"/>
  </cellXfs>
</styleSheet>`;

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`;

  const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

  const workbookXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="Dispute_Schedule" sheetId="1" r:id="rId1"/>
    <sheet name="Rule_Summary" sheetId="2" r:id="rId2"/>
  </sheets>
</workbook>`;

  const wbRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

  return buildZipStore([
    { name: "[Content_Types].xml", content: contentTypesXml },
    { name: "_rels/.rels", content: rootRelsXml },
    { name: "xl/workbook.xml", content: workbookXml },
    { name: "xl/_rels/workbook.xml.rels", content: wbRelsXml },
    { name: "xl/styles.xml", content: stylesXml },
    { name: "xl/worksheets/sheet1.xml", content: sheet1Xml },
    { name: "xl/worksheets/sheet2.xml", content: sheet2Xml }
  ]);
}

const SAMPLE_FIXTURES = {"billing":"Transaction Date,Charge For Date,Invoice Date,Invoice ID,Invoice Type,Transaction Type,Fee Type,Shipment ID,Store Order ID,WRO ID,Fulfillment Center,Order Type,Location Type,Active Cubic In,Receiving Hours,URO Days,Amount\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88000,10001,,US-IL-CICERO,D2C,,,,,48.50\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88001,10002,,US-PA-BETHLEHEM,D2C,,,,,24.80\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88002,10003,,US-CA-ONTARIO,D2C,,,,,22.50\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Additional Fee,Charge,Per Pick Fee,SB-88002,10003,,US-CA-ONTARIO,D2C,,,,,0.70\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88003,10004,,US-TX-GRAPEVINE,D2C,,,,,39.15\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88004,10005,,US-IL-CICERO,D2C,,,,,25.09\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88005,10006,,US-PA-BETHLEHEM,D2C,,,,,48.50\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88006,10007,,US-CA-ONTARIO,D2C,,,,,24.80\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88007,10008,,US-TX-GRAPEVINE,D2C,,,,,22.50\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Additional Fee,Charge,Per Pick Fee,SB-88007,10008,,US-TX-GRAPEVINE,D2C,,,,,0.70\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88008,10009,,US-IL-CICERO,D2C,,,,,39.15\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88009,10010,,US-PA-BETHLEHEM,D2C,,,,,25.09\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88010,10011,,US-CA-ONTARIO,D2C,,,,,48.50\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88011,10012,,US-TX-GRAPEVINE,D2C,,,,,24.80\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88012,10013,,US-IL-CICERO,D2C,,,,,22.50\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Additional Fee,Charge,Per Pick Fee,SB-88012,10013,,US-IL-CICERO,D2C,,,,,0.70\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88013,10014,,US-PA-BETHLEHEM,D2C,,,,,39.15\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88014,10015,,US-CA-ONTARIO,D2C,,,,,25.09\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88015,10016,,US-TX-GRAPEVINE,D2C,,,,,48.50\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88016,10017,,US-IL-CICERO,D2C,,,,,24.80\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88017,10018,,US-PA-BETHLEHEM,D2C,,,,,22.50\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Additional Fee,Charge,Per Pick Fee,SB-88017,10018,,US-PA-BETHLEHEM,D2C,,,,,0.70\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88018,10019,,US-CA-ONTARIO,D2C,,,,,39.15\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88019,10020,,US-TX-GRAPEVINE,D2C,,,,,25.09\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88020,10021,,US-IL-CICERO,D2C,,,,,48.50\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88021,10022,,US-PA-BETHLEHEM,D2C,,,,,24.80\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88022,10023,,US-CA-ONTARIO,D2C,,,,,22.50\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Additional Fee,Charge,Per Pick Fee,SB-88022,10023,,US-CA-ONTARIO,D2C,,,,,0.70\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88023,10024,,US-TX-GRAPEVINE,D2C,,,,,39.15\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88024,10025,,US-IL-CICERO,D2C,,,,,25.09\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88025,10026,,US-PA-BETHLEHEM,D2C,,,,,48.50\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88026,10027,,US-CA-ONTARIO,D2C,,,,,24.80\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88027,10028,,US-TX-GRAPEVINE,D2C,,,,,22.50\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Additional Fee,Charge,Per Pick Fee,SB-88027,10028,,US-TX-GRAPEVINE,D2C,,,,,0.70\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88028,10029,,US-IL-CICERO,D2C,,,,,39.15\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88029,10030,,US-PA-BETHLEHEM,D2C,,,,,25.09\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88030,10031,,US-CA-ONTARIO,D2C,,,,,48.50\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88031,10032,,US-TX-GRAPEVINE,D2C,,,,,24.80\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88032,10033,,US-IL-CICERO,D2C,,,,,22.50\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Additional Fee,Charge,Per Pick Fee,SB-88032,10033,,US-IL-CICERO,D2C,,,,,0.70\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88033,10034,,US-PA-BETHLEHEM,D2C,,,,,39.15\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88034,10035,,US-CA-ONTARIO,D2C,,,,,25.09\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88035,10036,,US-TX-GRAPEVINE,D2C,,,,,48.50\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88036,10037,,US-IL-CICERO,D2C,,,,,24.80\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88037,10038,,US-PA-BETHLEHEM,D2C,,,,,22.50\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Additional Fee,Charge,Per Pick Fee,SB-88037,10038,,US-PA-BETHLEHEM,D2C,,,,,0.70\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88038,10039,,US-CA-ONTARIO,D2C,,,,,39.15\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88039,10040,,US-TX-GRAPEVINE,D2C,,,,,25.09\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88040,10041,,US-IL-CICERO,D2C,,,,,48.50\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88041,10042,,US-PA-BETHLEHEM,D2C,,,,,24.80\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88042,10043,,US-CA-ONTARIO,D2C,,,,,22.50\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Additional Fee,Charge,Per Pick Fee,SB-88042,10043,,US-CA-ONTARIO,D2C,,,,,0.70\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88043,10044,,US-TX-GRAPEVINE,D2C,,,,,39.15\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88044,10045,,US-IL-CICERO,D2C,,,,,25.09\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88045,10046,,US-PA-BETHLEHEM,D2C,,,,,48.50\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88046,10047,,US-CA-ONTARIO,D2C,,,,,24.80\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88047,10048,,US-TX-GRAPEVINE,D2C,,,,,22.50\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Additional Fee,Charge,Per Pick Fee,SB-88047,10048,,US-TX-GRAPEVINE,D2C,,,,,0.70\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88048,10049,,US-IL-CICERO,D2C,,,,,39.15\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88049,10050,,US-PA-BETHLEHEM,D2C,,,,,25.09\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88050,10051,,US-CA-ONTARIO,D2C,,,,,48.50\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88051,10052,,US-TX-GRAPEVINE,D2C,,,,,24.80\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88052,10053,,US-IL-CICERO,D2C,,,,,22.50\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Additional Fee,Charge,Per Pick Fee,SB-88052,10053,,US-IL-CICERO,D2C,,,,,0.70\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88053,10054,,US-PA-BETHLEHEM,D2C,,,,,39.15\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88054,10055,,US-CA-ONTARIO,D2C,,,,,25.09\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88055,10056,,US-TX-GRAPEVINE,D2C,,,,,48.50\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88056,10057,,US-IL-CICERO,D2C,,,,,24.80\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88057,10058,,US-PA-BETHLEHEM,D2C,,,,,22.50\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Additional Fee,Charge,Per Pick Fee,SB-88057,10058,,US-PA-BETHLEHEM,D2C,,,,,0.70\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88058,10059,,US-CA-ONTARIO,D2C,,,,,39.15\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88059,10060,,US-TX-GRAPEVINE,D2C,,,,,25.09\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88060,10061,,US-IL-CICERO,D2C,,,,,48.50\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88061,10062,,US-PA-BETHLEHEM,D2C,,,,,24.80\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88062,10063,,US-CA-ONTARIO,D2C,,,,,22.50\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Additional Fee,Charge,Per Pick Fee,SB-88062,10063,,US-CA-ONTARIO,D2C,,,,,0.70\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88063,10064,,US-TX-GRAPEVINE,D2C,,,,,39.15\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88064,10065,,US-IL-CICERO,D2C,,,,,25.09\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88065,10066,,US-PA-BETHLEHEM,D2C,,,,,48.50\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88066,10067,,US-CA-ONTARIO,D2C,,,,,24.80\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88067,10068,,US-TX-GRAPEVINE,D2C,,,,,22.50\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Additional Fee,Charge,Per Pick Fee,SB-88067,10068,,US-TX-GRAPEVINE,D2C,,,,,0.70\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88068,10069,,US-IL-CICERO,D2C,,,,,39.15\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88069,10070,,US-PA-BETHLEHEM,D2C,,,,,25.09\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88070,10071,,US-CA-ONTARIO,D2C,,,,,48.50\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88071,10072,,US-TX-GRAPEVINE,D2C,,,,,24.80\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88072,10073,,US-IL-CICERO,D2C,,,,,22.50\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Additional Fee,Charge,Per Pick Fee,SB-88072,10073,,US-IL-CICERO,D2C,,,,,0.70\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88073,10074,,US-PA-BETHLEHEM,D2C,,,,,39.15\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88074,10075,,US-CA-ONTARIO,D2C,,,,,25.09\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88075,10076,,US-TX-GRAPEVINE,D2C,,,,,48.50\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88076,10077,,US-IL-CICERO,D2C,,,,,24.80\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88077,10078,,US-PA-BETHLEHEM,D2C,,,,,22.50\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Additional Fee,Charge,Per Pick Fee,SB-88077,10078,,US-PA-BETHLEHEM,D2C,,,,,0.70\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88078,10079,,US-CA-ONTARIO,D2C,,,,,39.15\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88079,10080,,US-TX-GRAPEVINE,D2C,,,,,25.09\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88080,10081,,US-IL-CICERO,D2C,,,,,48.50\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88081,10082,,US-PA-BETHLEHEM,D2C,,,,,24.80\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88082,10083,,US-CA-ONTARIO,D2C,,,,,22.50\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Additional Fee,Charge,Per Pick Fee,SB-88082,10083,,US-CA-ONTARIO,D2C,,,,,0.70\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88083,10084,,US-TX-GRAPEVINE,D2C,,,,,39.15\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88084,10085,,US-IL-CICERO,D2C,,,,,25.09\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88085,10086,,US-PA-BETHLEHEM,D2C,,,,,48.50\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88086,10087,,US-CA-ONTARIO,D2C,,,,,24.80\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88087,10088,,US-TX-GRAPEVINE,D2C,,,,,22.50\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Additional Fee,Charge,Per Pick Fee,SB-88087,10088,,US-TX-GRAPEVINE,D2C,,,,,0.70\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88088,10089,,US-IL-CICERO,D2C,,,,,39.15\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88089,10090,,US-PA-BETHLEHEM,D2C,,,,,25.09\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88090,10091,,US-CA-ONTARIO,D2C,,,,,48.50\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88091,10092,,US-TX-GRAPEVINE,D2C,,,,,24.80\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88092,10093,,US-IL-CICERO,D2C,,,,,22.50\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Additional Fee,Charge,Per Pick Fee,SB-88092,10093,,US-IL-CICERO,D2C,,,,,0.70\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88093,10094,,US-PA-BETHLEHEM,D2C,,,,,39.15\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88094,10095,,US-CA-ONTARIO,D2C,,,,,25.09\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88095,10096,,US-TX-GRAPEVINE,D2C,,,,,48.50\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88096,10097,,US-IL-CICERO,D2C,,,,,24.80\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88097,10098,,US-PA-BETHLEHEM,D2C,,,,,22.50\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Additional Fee,Charge,Per Pick Fee,SB-88097,10098,,US-PA-BETHLEHEM,D2C,,,,,0.70\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88098,10099,,US-CA-ONTARIO,D2C,,,,,39.15\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88099,10100,,US-TX-GRAPEVINE,D2C,,,,,25.09\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88100,10101,,US-IL-CICERO,D2C,,,,,48.50\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88101,10102,,US-PA-BETHLEHEM,D2C,,,,,24.80\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88102,10103,,US-CA-ONTARIO,D2C,,,,,22.50\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Additional Fee,Charge,Per Pick Fee,SB-88102,10103,,US-CA-ONTARIO,D2C,,,,,0.70\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88103,10104,,US-TX-GRAPEVINE,D2C,,,,,39.15\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88104,10105,,US-IL-CICERO,D2C,,,,,25.09\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88105,10106,,US-PA-BETHLEHEM,D2C,,,,,48.50\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88106,10107,,US-CA-ONTARIO,D2C,,,,,24.80\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88107,10108,,US-TX-GRAPEVINE,D2C,,,,,22.50\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Additional Fee,Charge,Per Pick Fee,SB-88107,10108,,US-TX-GRAPEVINE,D2C,,,,,0.70\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88108,10109,,US-IL-CICERO,D2C,,,,,39.15\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88109,10110,,US-PA-BETHLEHEM,D2C,,,,,25.09\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88110,10111,,US-CA-ONTARIO,D2C,,,,,48.50\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88111,10112,,US-TX-GRAPEVINE,D2C,,,,,24.80\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88112,10113,,US-IL-CICERO,D2C,,,,,22.50\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Additional Fee,Charge,Per Pick Fee,SB-88112,10113,,US-IL-CICERO,D2C,,,,,0.70\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88113,10114,,US-PA-BETHLEHEM,D2C,,,,,39.15\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88114,10115,,US-CA-ONTARIO,D2C,,,,,25.09\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88115,10116,,US-TX-GRAPEVINE,D2C,,,,,48.50\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88116,10117,,US-IL-CICERO,D2C,,,,,24.80\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88117,10118,,US-PA-BETHLEHEM,D2C,,,,,22.50\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Additional Fee,Charge,Per Pick Fee,SB-88117,10118,,US-PA-BETHLEHEM,D2C,,,,,0.70\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88118,10119,,US-CA-ONTARIO,D2C,,,,,39.15\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88119,10120,,US-TX-GRAPEVINE,D2C,,,,,25.09\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88120,10121,,US-IL-CICERO,D2C,,,,,48.50\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88121,10122,,US-PA-BETHLEHEM,D2C,,,,,24.80\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88122,10123,,US-CA-ONTARIO,D2C,,,,,22.50\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Additional Fee,Charge,Per Pick Fee,SB-88122,10123,,US-CA-ONTARIO,D2C,,,,,0.70\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88123,10124,,US-TX-GRAPEVINE,D2C,,,,,39.15\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88124,10125,,US-IL-CICERO,D2C,,,,,25.09\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88125,10126,,US-PA-BETHLEHEM,D2C,,,,,48.50\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88126,10127,,US-CA-ONTARIO,D2C,,,,,24.80\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88127,10128,,US-TX-GRAPEVINE,D2C,,,,,22.50\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Additional Fee,Charge,Per Pick Fee,SB-88127,10128,,US-TX-GRAPEVINE,D2C,,,,,0.70\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88128,10129,,US-IL-CICERO,D2C,,,,,39.15\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88129,10130,,US-PA-BETHLEHEM,D2C,,,,,25.09\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88130,10131,,US-CA-ONTARIO,D2C,,,,,48.50\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88131,10132,,US-TX-GRAPEVINE,D2C,,,,,24.80\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88132,10133,,US-IL-CICERO,D2C,,,,,22.50\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Additional Fee,Charge,Per Pick Fee,SB-88132,10133,,US-IL-CICERO,D2C,,,,,0.70\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88133,10134,,US-PA-BETHLEHEM,D2C,,,,,39.15\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88134,10135,,US-CA-ONTARIO,D2C,,,,,25.09\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88135,10136,,US-TX-GRAPEVINE,D2C,,,,,48.50\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88136,10137,,US-IL-CICERO,D2C,,,,,24.80\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88137,10138,,US-PA-BETHLEHEM,D2C,,,,,22.50\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Additional Fee,Charge,Per Pick Fee,SB-88137,10138,,US-PA-BETHLEHEM,D2C,,,,,0.70\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88138,10139,,US-CA-ONTARIO,D2C,,,,,39.15\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88139,10140,,US-TX-GRAPEVINE,D2C,,,,,25.09\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88140,10141,,US-IL-CICERO,D2C,,,,,48.50\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88141,10142,,US-PA-BETHLEHEM,D2C,,,,,24.80\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88142,10143,,US-CA-ONTARIO,D2C,,,,,22.50\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Additional Fee,Charge,Per Pick Fee,SB-88142,10143,,US-CA-ONTARIO,D2C,,,,,0.70\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88143,10144,,US-TX-GRAPEVINE,D2C,,,,,39.15\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88144,10145,,US-IL-CICERO,D2C,,,,,25.09\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88145,10146,,US-PA-BETHLEHEM,D2C,,,,,48.50\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88146,10147,,US-CA-ONTARIO,D2C,,,,,24.80\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88147,10148,,US-TX-GRAPEVINE,D2C,,,,,22.50\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Additional Fee,Charge,Per Pick Fee,SB-88147,10148,,US-TX-GRAPEVINE,D2C,,,,,0.70\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88148,10149,,US-IL-CICERO,D2C,,,,,39.15\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88149,10150,,US-PA-BETHLEHEM,D2C,,,,,25.09\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88150,10151,,US-CA-ONTARIO,D2C,,,,,48.50\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88151,10152,,US-TX-GRAPEVINE,D2C,,,,,24.80\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88152,10153,,US-IL-CICERO,D2C,,,,,22.50\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Additional Fee,Charge,Per Pick Fee,SB-88152,10153,,US-IL-CICERO,D2C,,,,,0.70\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88153,10154,,US-PA-BETHLEHEM,D2C,,,,,39.15\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88154,10155,,US-CA-ONTARIO,D2C,,,,,25.09\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88155,10156,,US-TX-GRAPEVINE,D2C,,,,,48.50\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88156,10157,,US-IL-CICERO,D2C,,,,,24.80\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88157,10158,,US-PA-BETHLEHEM,D2C,,,,,22.50\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Additional Fee,Charge,Per Pick Fee,SB-88157,10158,,US-PA-BETHLEHEM,D2C,,,,,0.70\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88158,10159,,US-CA-ONTARIO,D2C,,,,,39.15\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88159,10160,,US-TX-GRAPEVINE,D2C,,,,,25.09\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88160,10161,,US-IL-CICERO,D2C,,,,,48.50\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88161,10162,,US-PA-BETHLEHEM,D2C,,,,,24.80\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88162,10163,,US-CA-ONTARIO,D2C,,,,,22.50\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Additional Fee,Charge,Per Pick Fee,SB-88162,10163,,US-CA-ONTARIO,D2C,,,,,0.70\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88163,10164,,US-TX-GRAPEVINE,D2C,,,,,39.15\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88164,10165,,US-IL-CICERO,D2C,,,,,25.09\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88165,10166,,US-PA-BETHLEHEM,D2C,,,,,48.50\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88166,10167,,US-CA-ONTARIO,D2C,,,,,24.80\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88167,10168,,US-TX-GRAPEVINE,D2C,,,,,22.50\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Additional Fee,Charge,Per Pick Fee,SB-88167,10168,,US-TX-GRAPEVINE,D2C,,,,,0.70\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88168,10169,,US-IL-CICERO,D2C,,,,,39.15\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88169,10170,,US-PA-BETHLEHEM,D2C,,,,,25.09\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88170,10171,,US-CA-ONTARIO,D2C,,,,,48.50\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88171,10172,,US-TX-GRAPEVINE,D2C,,,,,24.80\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88172,10173,,US-IL-CICERO,D2C,,,,,22.50\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Additional Fee,Charge,Per Pick Fee,SB-88172,10173,,US-IL-CICERO,D2C,,,,,0.70\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88173,10174,,US-PA-BETHLEHEM,D2C,,,,,39.15\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88174,10175,,US-CA-ONTARIO,D2C,,,,,25.09\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88175,10176,,US-TX-GRAPEVINE,D2C,,,,,48.50\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88176,10177,,US-IL-CICERO,D2C,,,,,24.80\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88177,10178,,US-PA-BETHLEHEM,D2C,,,,,22.50\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Additional Fee,Charge,Per Pick Fee,SB-88177,10178,,US-PA-BETHLEHEM,D2C,,,,,0.70\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88178,10179,,US-CA-ONTARIO,D2C,,,,,39.15\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88179,10180,,US-TX-GRAPEVINE,D2C,,,,,25.09\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88180,10181,,US-IL-CICERO,D2C,,,,,48.50\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88181,10182,,US-PA-BETHLEHEM,D2C,,,,,24.80\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88182,10183,,US-CA-ONTARIO,D2C,,,,,22.50\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Additional Fee,Charge,Per Pick Fee,SB-88182,10183,,US-CA-ONTARIO,D2C,,,,,0.70\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88183,10184,,US-TX-GRAPEVINE,D2C,,,,,39.15\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88184,10185,,US-IL-CICERO,D2C,,,,,25.09\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88185,10186,,US-PA-BETHLEHEM,D2C,,,,,48.50\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88186,10187,,US-CA-ONTARIO,D2C,,,,,24.80\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88187,10188,,US-TX-GRAPEVINE,D2C,,,,,22.50\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Additional Fee,Charge,Per Pick Fee,SB-88187,10188,,US-TX-GRAPEVINE,D2C,,,,,0.70\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88188,10189,,US-IL-CICERO,D2C,,,,,39.15\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88189,10190,,US-PA-BETHLEHEM,D2C,,,,,25.09\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88190,10191,,US-CA-ONTARIO,D2C,,,,,48.50\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88191,10192,,US-TX-GRAPEVINE,D2C,,,,,24.80\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88192,10193,,US-IL-CICERO,D2C,,,,,22.50\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Additional Fee,Charge,Per Pick Fee,SB-88192,10193,,US-IL-CICERO,D2C,,,,,0.70\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88193,10194,,US-PA-BETHLEHEM,D2C,,,,,39.15\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88194,10195,,US-CA-ONTARIO,D2C,,,,,25.09\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88195,10196,,US-TX-GRAPEVINE,D2C,,,,,48.50\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88196,10197,,US-IL-CICERO,D2C,,,,,24.80\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88197,10198,,US-PA-BETHLEHEM,D2C,,,,,22.50\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Additional Fee,Charge,Per Pick Fee,SB-88197,10198,,US-PA-BETHLEHEM,D2C,,,,,0.70\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88198,10199,,US-CA-ONTARIO,D2C,,,,,39.15\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88199,10200,,US-TX-GRAPEVINE,D2C,,,,,25.09\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88200,10201,,US-IL-CICERO,D2C,,,,,48.50\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88201,10202,,US-PA-BETHLEHEM,D2C,,,,,24.80\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88202,10203,,US-CA-ONTARIO,D2C,,,,,22.50\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Additional Fee,Charge,Per Pick Fee,SB-88202,10203,,US-CA-ONTARIO,D2C,,,,,0.70\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88203,10204,,US-TX-GRAPEVINE,D2C,,,,,39.15\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88204,10205,,US-IL-CICERO,D2C,,,,,25.09\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88205,10206,,US-PA-BETHLEHEM,D2C,,,,,48.50\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88206,10207,,US-CA-ONTARIO,D2C,,,,,24.80\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88207,10208,,US-TX-GRAPEVINE,D2C,,,,,22.50\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Additional Fee,Charge,Per Pick Fee,SB-88207,10208,,US-TX-GRAPEVINE,D2C,,,,,0.70\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88208,10209,,US-IL-CICERO,D2C,,,,,39.15\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88209,10210,,US-PA-BETHLEHEM,D2C,,,,,25.09\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88210,10211,,US-CA-ONTARIO,D2C,,,,,48.50\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88211,10212,,US-TX-GRAPEVINE,D2C,,,,,24.80\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88212,10213,,US-IL-CICERO,D2C,,,,,22.50\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Additional Fee,Charge,Per Pick Fee,SB-88212,10213,,US-IL-CICERO,D2C,,,,,0.70\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88213,10214,,US-PA-BETHLEHEM,D2C,,,,,39.15\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88214,10215,,US-CA-ONTARIO,D2C,,,,,25.09\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88215,10216,,US-TX-GRAPEVINE,D2C,,,,,48.50\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88216,10217,,US-IL-CICERO,D2C,,,,,24.80\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88217,10218,,US-PA-BETHLEHEM,D2C,,,,,22.50\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Additional Fee,Charge,Per Pick Fee,SB-88217,10218,,US-PA-BETHLEHEM,D2C,,,,,0.70\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88218,10219,,US-CA-ONTARIO,D2C,,,,,39.15\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88219,10220,,US-TX-GRAPEVINE,D2C,,,,,25.09\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88220,10221,,US-IL-CICERO,D2C,,,,,48.50\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88221,10222,,US-PA-BETHLEHEM,D2C,,,,,24.80\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88222,10223,,US-CA-ONTARIO,D2C,,,,,22.50\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Additional Fee,Charge,Per Pick Fee,SB-88222,10223,,US-CA-ONTARIO,D2C,,,,,0.70\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88223,10224,,US-TX-GRAPEVINE,D2C,,,,,39.15\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88224,10225,,US-IL-CICERO,D2C,,,,,25.09\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88225,10226,,US-PA-BETHLEHEM,D2C,,,,,48.50\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88226,10227,,US-CA-ONTARIO,D2C,,,,,24.80\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88227,10228,,US-TX-GRAPEVINE,D2C,,,,,22.50\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Additional Fee,Charge,Per Pick Fee,SB-88227,10228,,US-TX-GRAPEVINE,D2C,,,,,0.70\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88228,10229,,US-IL-CICERO,D2C,,,,,39.15\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88229,10230,,US-PA-BETHLEHEM,D2C,,,,,25.09\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88230,10231,,US-CA-ONTARIO,D2C,,,,,48.50\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88231,10232,,US-TX-GRAPEVINE,D2C,,,,,24.80\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88232,10233,,US-IL-CICERO,D2C,,,,,22.50\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Additional Fee,Charge,Per Pick Fee,SB-88232,10233,,US-IL-CICERO,D2C,,,,,0.70\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88233,10234,,US-PA-BETHLEHEM,D2C,,,,,39.15\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88234,10235,,US-CA-ONTARIO,D2C,,,,,25.09\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88235,10236,,US-TX-GRAPEVINE,D2C,,,,,48.50\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88236,10237,,US-IL-CICERO,D2C,,,,,24.80\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88237,10238,,US-PA-BETHLEHEM,D2C,,,,,22.50\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Additional Fee,Charge,Per Pick Fee,SB-88237,10238,,US-PA-BETHLEHEM,D2C,,,,,0.70\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88238,10239,,US-CA-ONTARIO,D2C,,,,,39.15\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88239,10240,,US-TX-GRAPEVINE,D2C,,,,,25.09\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88240,10241,,US-IL-CICERO,D2C,,,,,48.50\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88241,10242,,US-PA-BETHLEHEM,D2C,,,,,24.80\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88242,10243,,US-CA-ONTARIO,D2C,,,,,22.50\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Additional Fee,Charge,Per Pick Fee,SB-88242,10243,,US-CA-ONTARIO,D2C,,,,,0.70\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88243,10244,,US-TX-GRAPEVINE,D2C,,,,,39.15\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88244,10245,,US-IL-CICERO,D2C,,,,,25.09\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88245,10246,,US-PA-BETHLEHEM,D2C,,,,,48.50\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88246,10247,,US-CA-ONTARIO,D2C,,,,,24.80\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88247,10248,,US-TX-GRAPEVINE,D2C,,,,,22.50\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Additional Fee,Charge,Per Pick Fee,SB-88247,10248,,US-TX-GRAPEVINE,D2C,,,,,0.70\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88248,10249,,US-IL-CICERO,D2C,,,,,39.15\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88249,10250,,US-PA-BETHLEHEM,D2C,,,,,25.09\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88250,10251,,US-CA-ONTARIO,D2C,,,,,48.50\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88251,10252,,US-TX-GRAPEVINE,D2C,,,,,24.80\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88252,10253,,US-IL-CICERO,D2C,,,,,22.50\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Additional Fee,Charge,Per Pick Fee,SB-88252,10253,,US-IL-CICERO,D2C,,,,,0.70\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88253,10254,,US-PA-BETHLEHEM,D2C,,,,,39.15\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88254,10255,,US-CA-ONTARIO,D2C,,,,,25.09\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88255,10256,,US-TX-GRAPEVINE,D2C,,,,,48.50\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88256,10257,,US-IL-CICERO,D2C,,,,,24.80\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88257,10258,,US-PA-BETHLEHEM,D2C,,,,,22.50\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Additional Fee,Charge,Per Pick Fee,SB-88257,10258,,US-PA-BETHLEHEM,D2C,,,,,0.70\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88258,10259,,US-CA-ONTARIO,D2C,,,,,39.15\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88259,10260,,US-TX-GRAPEVINE,D2C,,,,,25.09\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88260,10261,,US-IL-CICERO,D2C,,,,,48.50\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88261,10262,,US-PA-BETHLEHEM,D2C,,,,,24.80\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88262,10263,,US-CA-ONTARIO,D2C,,,,,22.50\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Additional Fee,Charge,Per Pick Fee,SB-88262,10263,,US-CA-ONTARIO,D2C,,,,,0.70\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88263,10264,,US-TX-GRAPEVINE,D2C,,,,,39.15\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88264,10265,,US-IL-CICERO,D2C,,,,,25.09\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88265,10266,,US-PA-BETHLEHEM,D2C,,,,,48.50\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88266,10267,,US-CA-ONTARIO,D2C,,,,,24.80\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88267,10268,,US-TX-GRAPEVINE,D2C,,,,,22.50\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Additional Fee,Charge,Per Pick Fee,SB-88267,10268,,US-TX-GRAPEVINE,D2C,,,,,0.70\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88268,10269,,US-IL-CICERO,D2C,,,,,39.15\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88269,10270,,US-PA-BETHLEHEM,D2C,,,,,25.09\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88270,10271,,US-CA-ONTARIO,D2C,,,,,48.50\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88271,10272,,US-TX-GRAPEVINE,D2C,,,,,24.80\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88272,10273,,US-IL-CICERO,D2C,,,,,22.50\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Additional Fee,Charge,Per Pick Fee,SB-88272,10273,,US-IL-CICERO,D2C,,,,,0.70\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88273,10274,,US-PA-BETHLEHEM,D2C,,,,,39.15\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88274,10275,,US-CA-ONTARIO,D2C,,,,,25.09\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88275,10276,,US-TX-GRAPEVINE,D2C,,,,,48.50\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88276,10277,,US-IL-CICERO,D2C,,,,,24.80\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88277,10278,,US-PA-BETHLEHEM,D2C,,,,,22.50\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Additional Fee,Charge,Per Pick Fee,SB-88277,10278,,US-PA-BETHLEHEM,D2C,,,,,0.70\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88278,10279,,US-CA-ONTARIO,D2C,,,,,39.15\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88279,10280,,US-TX-GRAPEVINE,D2C,,,,,25.09\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88280,10281,,US-IL-CICERO,D2C,,,,,48.50\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88281,10282,,US-PA-BETHLEHEM,D2C,,,,,24.80\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88282,10283,,US-CA-ONTARIO,D2C,,,,,22.50\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Additional Fee,Charge,Per Pick Fee,SB-88282,10283,,US-CA-ONTARIO,D2C,,,,,0.70\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88283,10284,,US-TX-GRAPEVINE,D2C,,,,,39.15\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88284,10285,,US-IL-CICERO,D2C,,,,,25.09\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88285,10286,,US-PA-BETHLEHEM,D2C,,,,,48.50\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88286,10287,,US-CA-ONTARIO,D2C,,,,,24.80\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88287,10288,,US-TX-GRAPEVINE,D2C,,,,,22.50\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Additional Fee,Charge,Per Pick Fee,SB-88287,10288,,US-TX-GRAPEVINE,D2C,,,,,0.70\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88288,10289,,US-IL-CICERO,D2C,,,,,39.15\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88289,10290,,US-PA-BETHLEHEM,D2C,,,,,25.09\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88290,10291,,US-CA-ONTARIO,D2C,,,,,48.50\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88291,10292,,US-TX-GRAPEVINE,D2C,,,,,24.80\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88292,10293,,US-IL-CICERO,D2C,,,,,22.50\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Additional Fee,Charge,Per Pick Fee,SB-88292,10293,,US-IL-CICERO,D2C,,,,,0.70\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88293,10294,,US-PA-BETHLEHEM,D2C,,,,,39.15\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88294,10295,,US-CA-ONTARIO,D2C,,,,,25.09\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88295,10296,,US-TX-GRAPEVINE,D2C,,,,,48.50\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88296,10297,,US-IL-CICERO,D2C,,,,,24.80\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88297,10298,,US-PA-BETHLEHEM,D2C,,,,,22.50\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Additional Fee,Charge,Per Pick Fee,SB-88297,10298,,US-PA-BETHLEHEM,D2C,,,,,0.70\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88298,10299,,US-CA-ONTARIO,D2C,,,,,39.15\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88299,10300,,US-TX-GRAPEVINE,D2C,,,,,25.09\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88300,10301,,US-IL-CICERO,D2C,,,,,48.50\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88301,10302,,US-PA-BETHLEHEM,D2C,,,,,24.80\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88302,10303,,US-CA-ONTARIO,D2C,,,,,22.50\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Additional Fee,Charge,Per Pick Fee,SB-88302,10303,,US-CA-ONTARIO,D2C,,,,,0.70\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88303,10304,,US-TX-GRAPEVINE,D2C,,,,,39.15\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88304,10305,,US-IL-CICERO,D2C,,,,,25.09\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88305,10306,,US-PA-BETHLEHEM,D2C,,,,,48.50\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88306,10307,,US-CA-ONTARIO,D2C,,,,,24.80\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88307,10308,,US-TX-GRAPEVINE,D2C,,,,,22.50\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Additional Fee,Charge,Per Pick Fee,SB-88307,10308,,US-TX-GRAPEVINE,D2C,,,,,0.70\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88308,10309,,US-IL-CICERO,D2C,,,,,39.15\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88309,10310,,US-PA-BETHLEHEM,D2C,,,,,25.09\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88310,10311,,US-CA-ONTARIO,D2C,,,,,48.50\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88311,10312,,US-TX-GRAPEVINE,D2C,,,,,24.80\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88312,10313,,US-IL-CICERO,D2C,,,,,22.50\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Additional Fee,Charge,Per Pick Fee,SB-88312,10313,,US-IL-CICERO,D2C,,,,,0.70\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88313,10314,,US-PA-BETHLEHEM,D2C,,,,,39.15\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88314,10315,,US-CA-ONTARIO,D2C,,,,,25.09\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88315,10316,,US-TX-GRAPEVINE,D2C,,,,,48.50\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88316,10317,,US-IL-CICERO,D2C,,,,,24.80\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88317,10318,,US-PA-BETHLEHEM,D2C,,,,,22.50\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Additional Fee,Charge,Per Pick Fee,SB-88317,10318,,US-PA-BETHLEHEM,D2C,,,,,0.70\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88318,10319,,US-CA-ONTARIO,D2C,,,,,39.15\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88319,10320,,US-TX-GRAPEVINE,D2C,,,,,25.09\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88320,10321,,US-IL-CICERO,D2C,,,,,48.50\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88321,10322,,US-PA-BETHLEHEM,D2C,,,,,24.80\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88322,10323,,US-CA-ONTARIO,D2C,,,,,22.50\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Additional Fee,Charge,Per Pick Fee,SB-88322,10323,,US-CA-ONTARIO,D2C,,,,,0.70\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88323,10324,,US-TX-GRAPEVINE,D2C,,,,,39.15\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88324,10325,,US-IL-CICERO,D2C,,,,,25.09\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88325,10326,,US-PA-BETHLEHEM,D2C,,,,,48.50\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88326,10327,,US-CA-ONTARIO,D2C,,,,,24.80\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88327,10328,,US-TX-GRAPEVINE,D2C,,,,,22.50\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Additional Fee,Charge,Per Pick Fee,SB-88327,10328,,US-TX-GRAPEVINE,D2C,,,,,0.70\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88328,10329,,US-IL-CICERO,D2C,,,,,39.15\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88329,10330,,US-PA-BETHLEHEM,D2C,,,,,25.09\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88330,10331,,US-CA-ONTARIO,D2C,,,,,48.50\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88331,10332,,US-TX-GRAPEVINE,D2C,,,,,24.80\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88332,10333,,US-IL-CICERO,D2C,,,,,22.50\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Additional Fee,Charge,Per Pick Fee,SB-88332,10333,,US-IL-CICERO,D2C,,,,,0.70\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88333,10334,,US-PA-BETHLEHEM,D2C,,,,,39.15\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88334,10335,,US-CA-ONTARIO,D2C,,,,,25.09\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88335,10336,,US-TX-GRAPEVINE,D2C,,,,,48.50\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88336,10337,,US-IL-CICERO,D2C,,,,,24.80\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88337,10338,,US-PA-BETHLEHEM,D2C,,,,,22.50\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Additional Fee,Charge,Per Pick Fee,SB-88337,10338,,US-PA-BETHLEHEM,D2C,,,,,0.70\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88338,10339,,US-CA-ONTARIO,D2C,,,,,39.15\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88339,10340,,US-TX-GRAPEVINE,D2C,,,,,25.09\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88340,10341,,US-IL-CICERO,D2C,,,,,48.50\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88341,10342,,US-PA-BETHLEHEM,D2C,,,,,24.80\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88342,10343,,US-CA-ONTARIO,D2C,,,,,22.50\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Additional Fee,Charge,Per Pick Fee,SB-88342,10343,,US-CA-ONTARIO,D2C,,,,,0.70\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88343,10344,,US-TX-GRAPEVINE,D2C,,,,,39.15\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88344,10345,,US-IL-CICERO,D2C,,,,,25.09\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88345,10346,,US-PA-BETHLEHEM,D2C,,,,,48.50\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88346,10347,,US-CA-ONTARIO,D2C,,,,,24.80\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88347,10348,,US-TX-GRAPEVINE,D2C,,,,,22.50\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Additional Fee,Charge,Per Pick Fee,SB-88347,10348,,US-TX-GRAPEVINE,D2C,,,,,0.70\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88348,10349,,US-IL-CICERO,D2C,,,,,39.15\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88349,10350,,US-PA-BETHLEHEM,D2C,,,,,25.09\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88350,10351,,US-CA-ONTARIO,D2C,,,,,48.50\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88351,10352,,US-TX-GRAPEVINE,D2C,,,,,24.80\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88352,10353,,US-IL-CICERO,D2C,,,,,22.50\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Additional Fee,Charge,Per Pick Fee,SB-88352,10353,,US-IL-CICERO,D2C,,,,,0.70\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88353,10354,,US-PA-BETHLEHEM,D2C,,,,,39.15\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88354,10355,,US-CA-ONTARIO,D2C,,,,,25.09\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88355,10356,,US-TX-GRAPEVINE,D2C,,,,,48.50\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88356,10357,,US-IL-CICERO,D2C,,,,,24.80\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88357,10358,,US-PA-BETHLEHEM,D2C,,,,,22.50\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Additional Fee,Charge,Per Pick Fee,SB-88357,10358,,US-PA-BETHLEHEM,D2C,,,,,0.70\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88358,10359,,US-CA-ONTARIO,D2C,,,,,39.15\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88359,10360,,US-TX-GRAPEVINE,D2C,,,,,25.09\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88360,10361,,US-IL-CICERO,D2C,,,,,48.50\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88361,10362,,US-PA-BETHLEHEM,D2C,,,,,24.80\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88362,10363,,US-CA-ONTARIO,D2C,,,,,22.50\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Additional Fee,Charge,Per Pick Fee,SB-88362,10363,,US-CA-ONTARIO,D2C,,,,,0.70\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88363,10364,,US-TX-GRAPEVINE,D2C,,,,,39.15\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88364,10365,,US-IL-CICERO,D2C,,,,,25.09\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88365,10366,,US-PA-BETHLEHEM,D2C,,,,,48.50\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88366,10367,,US-CA-ONTARIO,D2C,,,,,24.80\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88367,10368,,US-TX-GRAPEVINE,D2C,,,,,22.50\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Additional Fee,Charge,Per Pick Fee,SB-88367,10368,,US-TX-GRAPEVINE,D2C,,,,,0.70\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88368,10369,,US-IL-CICERO,D2C,,,,,39.15\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88369,10370,,US-PA-BETHLEHEM,D2C,,,,,25.09\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88370,10371,,US-CA-ONTARIO,D2C,,,,,48.50\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88371,10372,,US-TX-GRAPEVINE,D2C,,,,,24.80\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88372,10373,,US-IL-CICERO,D2C,,,,,22.50\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Additional Fee,Charge,Per Pick Fee,SB-88372,10373,,US-IL-CICERO,D2C,,,,,0.70\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88373,10374,,US-PA-BETHLEHEM,D2C,,,,,39.15\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88374,10375,,US-CA-ONTARIO,D2C,,,,,25.09\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88375,10376,,US-TX-GRAPEVINE,D2C,,,,,48.50\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88376,10377,,US-IL-CICERO,D2C,,,,,24.80\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88377,10378,,US-PA-BETHLEHEM,D2C,,,,,22.50\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Additional Fee,Charge,Per Pick Fee,SB-88377,10378,,US-PA-BETHLEHEM,D2C,,,,,0.70\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88378,10379,,US-CA-ONTARIO,D2C,,,,,39.15\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88379,10380,,US-TX-GRAPEVINE,D2C,,,,,25.09\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88380,10381,,US-IL-CICERO,D2C,,,,,48.50\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88381,10382,,US-PA-BETHLEHEM,D2C,,,,,24.80\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88382,10383,,US-CA-ONTARIO,D2C,,,,,22.50\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Additional Fee,Charge,Per Pick Fee,SB-88382,10383,,US-CA-ONTARIO,D2C,,,,,0.70\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88383,10384,,US-TX-GRAPEVINE,D2C,,,,,39.15\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88384,10385,,US-IL-CICERO,D2C,,,,,25.09\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88385,10386,,US-PA-BETHLEHEM,D2C,,,,,48.50\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88386,10387,,US-CA-ONTARIO,D2C,,,,,24.80\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88387,10388,,US-TX-GRAPEVINE,D2C,,,,,22.50\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Additional Fee,Charge,Per Pick Fee,SB-88387,10388,,US-TX-GRAPEVINE,D2C,,,,,0.70\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88388,10389,,US-IL-CICERO,D2C,,,,,39.15\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88389,10390,,US-PA-BETHLEHEM,D2C,,,,,25.09\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88390,10391,,US-CA-ONTARIO,D2C,,,,,48.50\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88391,10392,,US-TX-GRAPEVINE,D2C,,,,,24.80\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88392,10393,,US-IL-CICERO,D2C,,,,,22.50\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Additional Fee,Charge,Per Pick Fee,SB-88392,10393,,US-IL-CICERO,D2C,,,,,0.70\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88393,10394,,US-PA-BETHLEHEM,D2C,,,,,39.15\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88394,10395,,US-CA-ONTARIO,D2C,,,,,25.09\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88395,10396,,US-TX-GRAPEVINE,D2C,,,,,48.50\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88396,10397,,US-IL-CICERO,D2C,,,,,24.80\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88397,10398,,US-PA-BETHLEHEM,D2C,,,,,22.50\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Additional Fee,Charge,Per Pick Fee,SB-88397,10398,,US-PA-BETHLEHEM,D2C,,,,,0.70\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88398,10399,,US-CA-ONTARIO,D2C,,,,,39.15\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88399,10400,,US-TX-GRAPEVINE,D2C,,,,,25.09\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88400,10401,,US-IL-CICERO,D2C,,,,,48.50\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88401,10402,,US-PA-BETHLEHEM,D2C,,,,,24.80\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88402,10403,,US-CA-ONTARIO,D2C,,,,,22.50\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Additional Fee,Charge,Per Pick Fee,SB-88402,10403,,US-CA-ONTARIO,D2C,,,,,0.70\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88403,10404,,US-TX-GRAPEVINE,D2C,,,,,39.15\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88404,10405,,US-IL-CICERO,D2C,,,,,25.09\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88405,10406,,US-PA-BETHLEHEM,D2C,,,,,48.50\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88406,10407,,US-CA-ONTARIO,D2C,,,,,24.80\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88407,10408,,US-TX-GRAPEVINE,D2C,,,,,22.50\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Additional Fee,Charge,Per Pick Fee,SB-88407,10408,,US-TX-GRAPEVINE,D2C,,,,,0.70\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88408,10409,,US-IL-CICERO,D2C,,,,,39.15\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88409,10410,,US-PA-BETHLEHEM,D2C,,,,,25.09\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88410,10411,,US-CA-ONTARIO,D2C,,,,,48.50\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88411,10412,,US-TX-GRAPEVINE,D2C,,,,,24.80\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88412,10413,,US-IL-CICERO,D2C,,,,,22.50\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Additional Fee,Charge,Per Pick Fee,SB-88412,10413,,US-IL-CICERO,D2C,,,,,0.70\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88413,10414,,US-PA-BETHLEHEM,D2C,,,,,39.15\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88414,10415,,US-CA-ONTARIO,D2C,,,,,25.09\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88415,10416,,US-TX-GRAPEVINE,D2C,,,,,48.50\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88416,10417,,US-IL-CICERO,D2C,,,,,24.80\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88417,10418,,US-PA-BETHLEHEM,D2C,,,,,22.50\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Additional Fee,Charge,Per Pick Fee,SB-88417,10418,,US-PA-BETHLEHEM,D2C,,,,,0.70\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88418,10419,,US-CA-ONTARIO,D2C,,,,,39.15\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88419,10420,,US-TX-GRAPEVINE,D2C,,,,,25.09\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88420,10421,,US-IL-CICERO,D2C,,,,,48.50\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88421,10422,,US-PA-BETHLEHEM,D2C,,,,,24.80\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88422,10423,,US-CA-ONTARIO,D2C,,,,,22.50\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Additional Fee,Charge,Per Pick Fee,SB-88422,10423,,US-CA-ONTARIO,D2C,,,,,0.70\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88423,10424,,US-TX-GRAPEVINE,D2C,,,,,39.15\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88424,10425,,US-IL-CICERO,D2C,,,,,25.09\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88425,10426,,US-PA-BETHLEHEM,D2C,,,,,48.50\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88426,10427,,US-CA-ONTARIO,D2C,,,,,24.80\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88427,10428,,US-TX-GRAPEVINE,D2C,,,,,22.50\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Additional Fee,Charge,Per Pick Fee,SB-88427,10428,,US-TX-GRAPEVINE,D2C,,,,,0.70\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88428,10429,,US-IL-CICERO,D2C,,,,,39.15\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88429,10430,,US-PA-BETHLEHEM,D2C,,,,,25.08\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88430,10431,,US-CA-ONTARIO,D2C,,,,,48.50\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88431,10432,,US-TX-GRAPEVINE,D2C,,,,,24.80\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88432,10433,,US-IL-CICERO,D2C,,,,,22.50\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Additional Fee,Charge,Per Pick Fee,SB-88432,10433,,US-IL-CICERO,D2C,,,,,0.70\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88433,10434,,US-PA-BETHLEHEM,D2C,,,,,39.15\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88434,10435,,US-CA-ONTARIO,D2C,,,,,25.08\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88435,10436,,US-TX-GRAPEVINE,D2C,,,,,48.50\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88436,10437,,US-IL-CICERO,D2C,,,,,24.80\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88437,10438,,US-PA-BETHLEHEM,D2C,,,,,22.50\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Additional Fee,Charge,Per Pick Fee,SB-88437,10438,,US-PA-BETHLEHEM,D2C,,,,,0.70\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88438,10439,,US-CA-ONTARIO,D2C,,,,,39.15\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88439,10440,,US-TX-GRAPEVINE,D2C,,,,,25.08\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88440,10441,,US-IL-CICERO,D2C,,,,,48.50\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88441,10442,,US-PA-BETHLEHEM,D2C,,,,,24.80\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88442,10443,,US-CA-ONTARIO,D2C,,,,,22.50\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Additional Fee,Charge,Per Pick Fee,SB-88442,10443,,US-CA-ONTARIO,D2C,,,,,0.70\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88443,10444,,US-TX-GRAPEVINE,D2C,,,,,39.15\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88444,10445,,US-IL-CICERO,D2C,,,,,25.08\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88445,10446,,US-PA-BETHLEHEM,D2C,,,,,48.50\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88446,10447,,US-CA-ONTARIO,D2C,,,,,24.80\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88447,10448,,US-TX-GRAPEVINE,D2C,,,,,22.50\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Additional Fee,Charge,Per Pick Fee,SB-88447,10448,,US-TX-GRAPEVINE,D2C,,,,,0.70\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88448,10449,,US-IL-CICERO,D2C,,,,,39.15\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88449,10450,,US-PA-BETHLEHEM,D2C,,,,,25.08\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88450,10451,,US-CA-ONTARIO,D2C,,,,,48.50\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88451,10452,,US-TX-GRAPEVINE,D2C,,,,,24.80\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88452,10453,,US-IL-CICERO,D2C,,,,,22.50\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Additional Fee,Charge,Per Pick Fee,SB-88452,10453,,US-IL-CICERO,D2C,,,,,0.70\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88453,10454,,US-PA-BETHLEHEM,D2C,,,,,39.15\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88454,10455,,US-CA-ONTARIO,D2C,,,,,25.08\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88455,10456,,US-TX-GRAPEVINE,D2C,,,,,48.50\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88456,10457,,US-IL-CICERO,D2C,,,,,24.80\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88457,10458,,US-PA-BETHLEHEM,D2C,,,,,22.50\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Additional Fee,Charge,Per Pick Fee,SB-88457,10458,,US-PA-BETHLEHEM,D2C,,,,,0.70\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88458,10459,,US-CA-ONTARIO,D2C,,,,,39.15\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88459,10460,,US-TX-GRAPEVINE,D2C,,,,,25.08\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88460,10461,,US-IL-CICERO,D2C,,,,,48.50\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88461,10462,,US-PA-BETHLEHEM,D2C,,,,,24.80\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88462,10463,,US-CA-ONTARIO,D2C,,,,,22.50\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Additional Fee,Charge,Per Pick Fee,SB-88462,10463,,US-CA-ONTARIO,D2C,,,,,0.70\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88463,10464,,US-TX-GRAPEVINE,D2C,,,,,39.15\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88464,10465,,US-IL-CICERO,D2C,,,,,25.08\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88465,10466,,US-PA-BETHLEHEM,D2C,,,,,48.50\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88466,10467,,US-CA-ONTARIO,D2C,,,,,24.80\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88467,10468,,US-TX-GRAPEVINE,D2C,,,,,22.50\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Additional Fee,Charge,Per Pick Fee,SB-88467,10468,,US-TX-GRAPEVINE,D2C,,,,,0.70\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88468,10469,,US-IL-CICERO,D2C,,,,,39.15\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88469,10470,,US-PA-BETHLEHEM,D2C,,,,,25.08\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88470,10471,,US-CA-ONTARIO,D2C,,,,,48.50\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88471,10472,,US-TX-GRAPEVINE,D2C,,,,,24.80\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88472,10473,,US-IL-CICERO,D2C,,,,,22.50\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Additional Fee,Charge,Per Pick Fee,SB-88472,10473,,US-IL-CICERO,D2C,,,,,0.70\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88473,10474,,US-PA-BETHLEHEM,D2C,,,,,39.15\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88474,10475,,US-CA-ONTARIO,D2C,,,,,25.08\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88475,10476,,US-TX-GRAPEVINE,D2C,,,,,48.50\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88476,10477,,US-IL-CICERO,D2C,,,,,24.80\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88477,10478,,US-PA-BETHLEHEM,D2C,,,,,22.50\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Additional Fee,Charge,Per Pick Fee,SB-88477,10478,,US-PA-BETHLEHEM,D2C,,,,,0.70\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88478,10479,,US-CA-ONTARIO,D2C,,,,,39.15\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88479,10480,,US-TX-GRAPEVINE,D2C,,,,,25.08\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88480,10481,,US-IL-CICERO,D2C,,,,,48.50\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88481,10482,,US-PA-BETHLEHEM,D2C,,,,,24.80\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88482,10483,,US-CA-ONTARIO,D2C,,,,,22.50\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Additional Fee,Charge,Per Pick Fee,SB-88482,10483,,US-CA-ONTARIO,D2C,,,,,0.70\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88483,10484,,US-TX-GRAPEVINE,D2C,,,,,39.15\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88484,10485,,US-IL-CICERO,D2C,,,,,25.08\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88485,10486,,US-PA-BETHLEHEM,D2C,,,,,48.50\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88486,10487,,US-CA-ONTARIO,D2C,,,,,24.80\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88487,10488,,US-TX-GRAPEVINE,D2C,,,,,22.50\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Additional Fee,Charge,Per Pick Fee,SB-88487,10488,,US-TX-GRAPEVINE,D2C,,,,,0.70\n2026-11-09,2026-11-09,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88488,10489,,US-IL-CICERO,D2C,,,,,39.15\n2026-11-10,2026-11-10,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88489,10490,,US-PA-BETHLEHEM,D2C,,,,,25.08\n2026-11-11,2026-11-11,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88490,10491,,US-CA-ONTARIO,D2C,,,,,48.50\n2026-11-12,2026-11-12,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88491,10492,,US-TX-GRAPEVINE,D2C,,,,,24.80\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88492,10493,,US-IL-CICERO,D2C,,,,,22.50\n2026-11-01,2026-11-01,2026-11-01,INV-2026-88105,Additional Fee,Charge,Per Pick Fee,SB-88492,10493,,US-IL-CICERO,D2C,,,,,0.70\n2026-11-02,2026-11-02,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88493,10494,,US-PA-BETHLEHEM,D2C,,,,,39.15\n2026-11-03,2026-11-03,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88494,10495,,US-CA-ONTARIO,D2C,,,,,25.08\n2026-11-04,2026-11-04,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88495,10496,,US-TX-GRAPEVINE,D2C,,,,,48.50\n2026-11-05,2026-11-05,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-88496,10497,,US-IL-CICERO,D2C,,,,,24.80\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Shipping,Charge,Shipping,SB-88497,10498,,US-PA-BETHLEHEM,D2C,,,,,22.50\n2026-11-06,2026-11-06,2026-11-04,INV-2026-88410,Additional Fee,Charge,Per Pick Fee,SB-88497,10498,,US-PA-BETHLEHEM,D2C,,,,,0.70\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88690,Shipping,Charge,Shipping,SB-88498,10499,,US-CA-ONTARIO,D2C,,,,,39.15\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-88499,10500,,US-TX-GRAPEVINE,D2C,,,,,25.08\n2026-11-08,2026-11-08,2026-11-08,INV-2026-88690,Warehouse Storage,Charge,Warehousing Fee (Pallet),,,,US-IL-CICERO,D2C,Pallet,48000,,,720.00\n2026-11-08,2026-11-08,2026-11-08,INV-2026-88690,Warehouse Storage,Charge,Warehousing Fee (Shelf),,,,US-PA-BETHLEHEM,D2C,Shelf,8500,,,140.00\n2026-11-08,2026-11-08,2026-11-08,INV-2026-88690,Warehouse Storage,Charge,Warehousing Fee (Bin),,,,US-CA-ONTARIO,D2C,Bin,1450,,,120.00\n2026-11-04,2026-11-04,2026-11-08,INV-2026-88410,Inbound,Charge,WRO Receiving Fee,,,WRO-7601,US-IL-CICERO,D2C,,,1.5,,75.00\n2026-11-05,2026-11-05,2026-11-08,INV-2026-88410,Shipping,Charge,Shipping,SB-88999,10899,,US-IL-CICERO,D2C,,,,,14.80\n2026-11-08,2026-11-05,2026-11-08,INV-2026-88410,Credits,Credit,Credit,SB-88999,10899,,US-IL-CICERO,D2C,,,,,-14.80\n2026-11-06,2026-11-06,2026-11-08,INV-2026-88410,Shipping,Charge,Shipping,SB-90501,10501,,US-IL-CICERO,D2C,,,,,14.80\n2026-11-12,2026-11-06,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-90501,10501,,US-IL-CICERO,D2C,,,,,14.80\n2026-10-19,2026-10-18,2026-10-25,INV-2026-87900,Shipping,Charge,Shipping,SB-90502,10502,,US-PA-BETHLEHEM,D2C,,,,,7.90\n2026-10-19,2026-10-18,2026-10-25,INV-2026-87900,Additional Fee,Charge,Peak Surcharge,SB-90502,10502,,US-PA-BETHLEHEM,D2C,,,,,4.50\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88410,Shipping,Charge,Shipping,SB-90503,10503,,US-CA-ONTARIO,D2C,,,,,9.20\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88410,Additional Fee,Charge,Additional Handling Surcharge,SB-90503,10503,,US-CA-ONTARIO,D2C,,,,,34.50\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88410,Shipping,Charge,Shipping,SB-90504,10504,,US-TX-GRAPEVINE,D2C,,,,,42.00\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88410,Additional Fee,Charge,Large Package Surcharge,SB-90504,10504,,US-TX-GRAPEVINE,D2C,,,,,195.00\n2026-11-07,2026-11-07,2026-11-08,INV-2026-88410,Additional Fee,Charge,Additional Handling Surcharge,SB-90504,10504,,US-TX-GRAPEVINE,D2C,,,,,38.00\n2026-11-08,2026-11-08,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-90505,10505,,US-IL-CICERO,D2C,,,,,11.60\n2026-11-09,2026-11-09,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-90506,10506,,US-IL-CICERO,D2C,,,,,8.95\n2026-11-09,2026-11-09,2026-11-14,INV-2026-88902,Additional Fee,Charge,Per Pick Fee,SB-90506,10506,,US-IL-CICERO,D2C,,,,,3.85\n2026-10-26,2026-10-26,2026-11-01,INV-2026-88105,Shipping,Charge,Shipping,SB-90507,10507,,US-PA-BETHLEHEM,D2C,,,,,9.40\n2026-10-15,2026-10-15,2026-10-25,INV-2026-87900,Shipping,Charge,Shipping,SB-90508,10508,,US-CA-ONTARIO,D2C,,,,,14.25\n2026-11-10,2026-11-10,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-90509,10509,,US-IL-CICERO,D2C,,,,,6.85\n2026-11-10,2026-11-10,2026-11-14,INV-2026-88902,Additional Fee,Charge,Residential Surcharge,SB-90509,10509,,US-IL-CICERO,D2C,,,,,2.83\n2026-11-10,2026-11-10,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-90510,10510,,US-IL-CICERO,D2C,,,,,6.85\n2026-11-10,2026-11-10,2026-11-14,INV-2026-88902,Additional Fee,Charge,Residential Surcharge,SB-90510,10510,,US-IL-CICERO,D2C,,,,,2.83\n2026-11-10,2026-11-10,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-90511,10511,,US-IL-CICERO,D2C,,,,,6.85\n2026-11-10,2026-11-10,2026-11-14,INV-2026-88902,Additional Fee,Charge,Residential Surcharge,SB-90511,10511,,US-IL-CICERO,D2C,,,,,2.83\n2026-11-10,2026-11-10,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-90512,10512,,US-IL-CICERO,D2C,,,,,6.85\n2026-11-10,2026-11-10,2026-11-14,INV-2026-88902,Additional Fee,Charge,Residential Surcharge,SB-90512,10512,,US-IL-CICERO,D2C,,,,,2.83\n2026-11-10,2026-11-10,2026-11-14,INV-2026-88902,Shipping,Charge,Shipping,SB-90513,10513,,US-IL-CICERO,D2C,,,,,6.85\n2026-11-10,2026-11-10,2026-11-14,INV-2026-88902,Additional Fee,Charge,Residential Surcharge,SB-90513,10513,,US-IL-CICERO,D2C,,,,,2.83\n2026-11-08,2026-11-08,2026-11-08,INV-2026-88690,Additional Fee,Charge,Special Project VAS Fee,,,,US-IL-CICERO,D2C,,,,,84.00\n2026-11-14,2026-11-14,2026-11-14,INV-2026-88902,Additional Fee,Charge,Special Project VAS Fee,,,,US-IL-CICERO,D2C,,,,,60.00\n2026-11-08,2026-11-08,2026-11-08,INV-2026-88690,Warehouse Storage,Charge,Warehousing Fee (Pallet),,,,US-IL-CICERO,D2C,Pallet,1400,,,240.00\n2026-11-14,2026-11-14,2026-11-14,INV-2026-88902,Warehouse Storage,Charge,Warehousing Fee (Pallet),,,,US-PA-BETHLEHEM,D2C,Pallet,4560,,,120.00\n2026-11-14,2026-11-14,2026-11-14,INV-2026-88902,Warehouse Storage,Charge,Warehousing Fee (Shelf),,,,US-CA-ONTARIO,D2C,Shelf,1200,,,40.00\n2026-11-09,2026-11-09,2026-11-14,INV-2026-88902,Warehouse Receiving,Charge,URO Fee - Lack of WRO ($25/day x 5d),,,WRO-7712,US-IL-CICERO,D2C,,,,5,125.00\n2026-11-10,2026-11-10,2026-11-14,INV-2026-88902,Warehouse Receiving,Charge,URO Fee - Barcode / Overage ($10/day x 3d),,,,US-PA-BETHLEHEM,D2C,,,,3,30.00\n2026-11-11,2026-11-11,2026-11-14,INV-2026-88902,Warehouse Receiving,Charge,WRO Receiving Fee,,,WRO-7719,US-IL-CICERO,D2C,,,3.0,,115.00\n","exportOrders":"Shipment ID,Store Order ID,Customer Name,Customer Email,Carrier,Shipping Method,Tracking Information,Line Item ShipBob Id,Line Item Name,Line Item Qty,Total Item Quantity,Picked Timestamp,Labeled Timestamp,Length,Width,Height,Actual Weight,Actual Weight (Oz),Fulfillment Center,Delivery Date,Delivery Status,Carrier Scans\nSB-88000,10001,Customer 10001,buyer10001@example.com,UPS,UPS Ground,1Z999AA10123410001,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,16.0,12.0,10.0,24.0,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88001,10002,Customer 10002,buyer10002@example.com,UPS,UPS Ground,1Z999AA10123410002,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,12.0,9.0,6.0,2.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88002,10003,Customer 10003,buyer10003@example.com,UPS,UPS Ground,1Z999AA10123410003,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,14.0,10.0,8.0,5.2,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88003,10004,Customer 10004,buyer10004@example.com,UPS,UPS Ground,1Z999AA10123410004,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,16.0,12.0,10.0,12.5,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88004,10005,Customer 10005,buyer10005@example.com,UPS,UPS Ground,1Z999AA10123410005,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,12.0,10.0,7.0,3.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88005,10006,Customer 10006,buyer10006@example.com,UPS,UPS Ground,1Z999AA10123410006,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,16.0,12.0,10.0,24.0,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88006,10007,Customer 10007,buyer10007@example.com,UPS,UPS Ground,1Z999AA10123410007,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,12.0,9.0,6.0,2.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88007,10008,Customer 10008,buyer10008@example.com,UPS,UPS Ground,1Z999AA10123410008,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,14.0,10.0,8.0,5.2,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88008,10009,Customer 10009,buyer10009@example.com,UPS,UPS Ground,1Z999AA10123410009,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-09T12:00:00Z,2026-11-09T14:00:00Z,16.0,12.0,10.0,12.5,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88009,10010,Customer 10010,buyer10010@example.com,UPS,UPS Ground,1Z999AA10123410010,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-10T12:00:00Z,2026-11-10T14:00:00Z,12.0,10.0,7.0,3.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88010,10011,Customer 10011,buyer10011@example.com,UPS,UPS Ground,1Z999AA10123410011,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-11T12:00:00Z,2026-11-11T14:00:00Z,16.0,12.0,10.0,24.0,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88011,10012,Customer 10012,buyer10012@example.com,UPS,UPS Ground,1Z999AA10123410012,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-12T12:00:00Z,2026-11-12T14:00:00Z,12.0,9.0,6.0,2.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88012,10013,Customer 10013,buyer10013@example.com,UPS,UPS Ground,1Z999AA10123410013,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,14.0,10.0,8.0,5.2,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88013,10014,Customer 10014,buyer10014@example.com,UPS,UPS Ground,1Z999AA10123410014,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,16.0,12.0,10.0,12.5,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88014,10015,Customer 10015,buyer10015@example.com,UPS,UPS Ground,1Z999AA10123410015,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,12.0,10.0,7.0,3.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88015,10016,Customer 10016,buyer10016@example.com,UPS,UPS Ground,1Z999AA10123410016,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,16.0,12.0,10.0,24.0,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88016,10017,Customer 10017,buyer10017@example.com,UPS,UPS Ground,1Z999AA10123410017,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,12.0,9.0,6.0,2.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88017,10018,Customer 10018,buyer10018@example.com,UPS,UPS Ground,1Z999AA10123410018,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,14.0,10.0,8.0,5.2,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88018,10019,Customer 10019,buyer10019@example.com,UPS,UPS Ground,1Z999AA10123410019,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,16.0,12.0,10.0,12.5,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88019,10020,Customer 10020,buyer10020@example.com,UPS,UPS Ground,1Z999AA10123410020,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,12.0,10.0,7.0,3.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88020,10021,Customer 10021,buyer10021@example.com,UPS,UPS Ground,1Z999AA10123410021,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-09T12:00:00Z,2026-11-09T14:00:00Z,16.0,12.0,10.0,24.0,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88021,10022,Customer 10022,buyer10022@example.com,UPS,UPS Ground,1Z999AA10123410022,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-10T12:00:00Z,2026-11-10T14:00:00Z,12.0,9.0,6.0,2.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88022,10023,Customer 10023,buyer10023@example.com,UPS,UPS Ground,1Z999AA10123410023,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-11T12:00:00Z,2026-11-11T14:00:00Z,14.0,10.0,8.0,5.2,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88023,10024,Customer 10024,buyer10024@example.com,UPS,UPS Ground,1Z999AA10123410024,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-12T12:00:00Z,2026-11-12T14:00:00Z,16.0,12.0,10.0,12.5,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88024,10025,Customer 10025,buyer10025@example.com,UPS,UPS Ground,1Z999AA10123410025,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,12.0,10.0,7.0,3.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88025,10026,Customer 10026,buyer10026@example.com,UPS,UPS Ground,1Z999AA10123410026,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,16.0,12.0,10.0,24.0,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88026,10027,Customer 10027,buyer10027@example.com,UPS,UPS Ground,1Z999AA10123410027,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,12.0,9.0,6.0,2.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88027,10028,Customer 10028,buyer10028@example.com,UPS,UPS Ground,1Z999AA10123410028,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,14.0,10.0,8.0,5.2,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88028,10029,Customer 10029,buyer10029@example.com,UPS,UPS Ground,1Z999AA10123410029,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,16.0,12.0,10.0,12.5,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88029,10030,Customer 10030,buyer10030@example.com,UPS,UPS Ground,1Z999AA10123410030,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,12.0,10.0,7.0,3.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88030,10031,Customer 10031,buyer10031@example.com,UPS,UPS Ground,1Z999AA10123410031,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,16.0,12.0,10.0,24.0,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88031,10032,Customer 10032,buyer10032@example.com,UPS,UPS Ground,1Z999AA10123410032,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,12.0,9.0,6.0,2.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88032,10033,Customer 10033,buyer10033@example.com,UPS,UPS Ground,1Z999AA10123410033,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-09T12:00:00Z,2026-11-09T14:00:00Z,14.0,10.0,8.0,5.2,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88033,10034,Customer 10034,buyer10034@example.com,UPS,UPS Ground,1Z999AA10123410034,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-10T12:00:00Z,2026-11-10T14:00:00Z,16.0,12.0,10.0,12.5,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88034,10035,Customer 10035,buyer10035@example.com,UPS,UPS Ground,1Z999AA10123410035,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-11T12:00:00Z,2026-11-11T14:00:00Z,12.0,10.0,7.0,3.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88035,10036,Customer 10036,buyer10036@example.com,UPS,UPS Ground,1Z999AA10123410036,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-12T12:00:00Z,2026-11-12T14:00:00Z,16.0,12.0,10.0,24.0,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88036,10037,Customer 10037,buyer10037@example.com,UPS,UPS Ground,1Z999AA10123410037,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,12.0,9.0,6.0,2.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88037,10038,Customer 10038,buyer10038@example.com,UPS,UPS Ground,1Z999AA10123410038,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,14.0,10.0,8.0,5.2,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88038,10039,Customer 10039,buyer10039@example.com,UPS,UPS Ground,1Z999AA10123410039,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,16.0,12.0,10.0,12.5,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88039,10040,Customer 10040,buyer10040@example.com,UPS,UPS Ground,1Z999AA10123410040,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,12.0,10.0,7.0,3.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88040,10041,Customer 10041,buyer10041@example.com,UPS,UPS Ground,1Z999AA10123410041,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,16.0,12.0,10.0,24.0,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88041,10042,Customer 10042,buyer10042@example.com,UPS,UPS Ground,1Z999AA10123410042,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,12.0,9.0,6.0,2.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88042,10043,Customer 10043,buyer10043@example.com,UPS,UPS Ground,1Z999AA10123410043,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,14.0,10.0,8.0,5.2,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88043,10044,Customer 10044,buyer10044@example.com,UPS,UPS Ground,1Z999AA10123410044,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,16.0,12.0,10.0,12.5,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88044,10045,Customer 10045,buyer10045@example.com,UPS,UPS Ground,1Z999AA10123410045,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-09T12:00:00Z,2026-11-09T14:00:00Z,12.0,10.0,7.0,3.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88045,10046,Customer 10046,buyer10046@example.com,UPS,UPS Ground,1Z999AA10123410046,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-10T12:00:00Z,2026-11-10T14:00:00Z,16.0,12.0,10.0,24.0,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88046,10047,Customer 10047,buyer10047@example.com,UPS,UPS Ground,1Z999AA10123410047,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-11T12:00:00Z,2026-11-11T14:00:00Z,12.0,9.0,6.0,2.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88047,10048,Customer 10048,buyer10048@example.com,UPS,UPS Ground,1Z999AA10123410048,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-12T12:00:00Z,2026-11-12T14:00:00Z,14.0,10.0,8.0,5.2,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88048,10049,Customer 10049,buyer10049@example.com,UPS,UPS Ground,1Z999AA10123410049,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,16.0,12.0,10.0,12.5,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88049,10050,Customer 10050,buyer10050@example.com,UPS,UPS Ground,1Z999AA10123410050,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,12.0,10.0,7.0,3.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88050,10051,Customer 10051,buyer10051@example.com,UPS,UPS Ground,1Z999AA10123410051,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,16.0,12.0,10.0,24.0,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88051,10052,Customer 10052,buyer10052@example.com,UPS,UPS Ground,1Z999AA10123410052,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,12.0,9.0,6.0,2.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88052,10053,Customer 10053,buyer10053@example.com,UPS,UPS Ground,1Z999AA10123410053,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,14.0,10.0,8.0,5.2,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88053,10054,Customer 10054,buyer10054@example.com,UPS,UPS Ground,1Z999AA10123410054,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,16.0,12.0,10.0,12.5,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88054,10055,Customer 10055,buyer10055@example.com,UPS,UPS Ground,1Z999AA10123410055,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,12.0,10.0,7.0,3.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88055,10056,Customer 10056,buyer10056@example.com,UPS,UPS Ground,1Z999AA10123410056,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,16.0,12.0,10.0,24.0,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88056,10057,Customer 10057,buyer10057@example.com,UPS,UPS Ground,1Z999AA10123410057,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-09T12:00:00Z,2026-11-09T14:00:00Z,12.0,9.0,6.0,2.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88057,10058,Customer 10058,buyer10058@example.com,UPS,UPS Ground,1Z999AA10123410058,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-10T12:00:00Z,2026-11-10T14:00:00Z,14.0,10.0,8.0,5.2,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88058,10059,Customer 10059,buyer10059@example.com,UPS,UPS Ground,1Z999AA10123410059,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-11T12:00:00Z,2026-11-11T14:00:00Z,16.0,12.0,10.0,12.5,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88059,10060,Customer 10060,buyer10060@example.com,UPS,UPS Ground,1Z999AA10123410060,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-12T12:00:00Z,2026-11-12T14:00:00Z,12.0,10.0,7.0,3.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88060,10061,Customer 10061,buyer10061@example.com,UPS,UPS Ground,1Z999AA10123410061,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,16.0,12.0,10.0,24.0,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88061,10062,Customer 10062,buyer10062@example.com,UPS,UPS Ground,1Z999AA10123410062,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,12.0,9.0,6.0,2.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88062,10063,Customer 10063,buyer10063@example.com,UPS,UPS Ground,1Z999AA10123410063,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,14.0,10.0,8.0,5.2,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88063,10064,Customer 10064,buyer10064@example.com,UPS,UPS Ground,1Z999AA10123410064,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,16.0,12.0,10.0,12.5,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88064,10065,Customer 10065,buyer10065@example.com,UPS,UPS Ground,1Z999AA10123410065,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,12.0,10.0,7.0,3.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88065,10066,Customer 10066,buyer10066@example.com,UPS,UPS Ground,1Z999AA10123410066,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,16.0,12.0,10.0,24.0,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88066,10067,Customer 10067,buyer10067@example.com,UPS,UPS Ground,1Z999AA10123410067,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,12.0,9.0,6.0,2.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88067,10068,Customer 10068,buyer10068@example.com,UPS,UPS Ground,1Z999AA10123410068,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,14.0,10.0,8.0,5.2,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88068,10069,Customer 10069,buyer10069@example.com,UPS,UPS Ground,1Z999AA10123410069,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-09T12:00:00Z,2026-11-09T14:00:00Z,16.0,12.0,10.0,12.5,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88069,10070,Customer 10070,buyer10070@example.com,UPS,UPS Ground,1Z999AA10123410070,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-10T12:00:00Z,2026-11-10T14:00:00Z,12.0,10.0,7.0,3.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88070,10071,Customer 10071,buyer10071@example.com,UPS,UPS Ground,1Z999AA10123410071,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-11T12:00:00Z,2026-11-11T14:00:00Z,16.0,12.0,10.0,24.0,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88071,10072,Customer 10072,buyer10072@example.com,UPS,UPS Ground,1Z999AA10123410072,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-12T12:00:00Z,2026-11-12T14:00:00Z,12.0,9.0,6.0,2.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88072,10073,Customer 10073,buyer10073@example.com,UPS,UPS Ground,1Z999AA10123410073,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,14.0,10.0,8.0,5.2,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88073,10074,Customer 10074,buyer10074@example.com,UPS,UPS Ground,1Z999AA10123410074,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,16.0,12.0,10.0,12.5,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88074,10075,Customer 10075,buyer10075@example.com,UPS,UPS Ground,1Z999AA10123410075,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,12.0,10.0,7.0,3.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88075,10076,Customer 10076,buyer10076@example.com,UPS,UPS Ground,1Z999AA10123410076,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,16.0,12.0,10.0,24.0,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88076,10077,Customer 10077,buyer10077@example.com,UPS,UPS Ground,1Z999AA10123410077,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,12.0,9.0,6.0,2.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88077,10078,Customer 10078,buyer10078@example.com,UPS,UPS Ground,1Z999AA10123410078,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,14.0,10.0,8.0,5.2,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88078,10079,Customer 10079,buyer10079@example.com,UPS,UPS Ground,1Z999AA10123410079,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,16.0,12.0,10.0,12.5,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88079,10080,Customer 10080,buyer10080@example.com,UPS,UPS Ground,1Z999AA10123410080,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,12.0,10.0,7.0,3.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88080,10081,Customer 10081,buyer10081@example.com,UPS,UPS Ground,1Z999AA10123410081,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-09T12:00:00Z,2026-11-09T14:00:00Z,16.0,12.0,10.0,24.0,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88081,10082,Customer 10082,buyer10082@example.com,UPS,UPS Ground,1Z999AA10123410082,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-10T12:00:00Z,2026-11-10T14:00:00Z,12.0,9.0,6.0,2.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88082,10083,Customer 10083,buyer10083@example.com,UPS,UPS Ground,1Z999AA10123410083,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-11T12:00:00Z,2026-11-11T14:00:00Z,14.0,10.0,8.0,5.2,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88083,10084,Customer 10084,buyer10084@example.com,UPS,UPS Ground,1Z999AA10123410084,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-12T12:00:00Z,2026-11-12T14:00:00Z,16.0,12.0,10.0,12.5,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88084,10085,Customer 10085,buyer10085@example.com,UPS,UPS Ground,1Z999AA10123410085,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,12.0,10.0,7.0,3.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88085,10086,Customer 10086,buyer10086@example.com,UPS,UPS Ground,1Z999AA10123410086,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,16.0,12.0,10.0,24.0,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88086,10087,Customer 10087,buyer10087@example.com,UPS,UPS Ground,1Z999AA10123410087,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,12.0,9.0,6.0,2.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88087,10088,Customer 10088,buyer10088@example.com,UPS,UPS Ground,1Z999AA10123410088,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,14.0,10.0,8.0,5.2,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88088,10089,Customer 10089,buyer10089@example.com,UPS,UPS Ground,1Z999AA10123410089,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,16.0,12.0,10.0,12.5,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88089,10090,Customer 10090,buyer10090@example.com,UPS,UPS Ground,1Z999AA10123410090,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,12.0,10.0,7.0,3.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88090,10091,Customer 10091,buyer10091@example.com,UPS,UPS Ground,1Z999AA10123410091,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,16.0,12.0,10.0,24.0,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88091,10092,Customer 10092,buyer10092@example.com,UPS,UPS Ground,1Z999AA10123410092,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,12.0,9.0,6.0,2.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88092,10093,Customer 10093,buyer10093@example.com,UPS,UPS Ground,1Z999AA10123410093,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-09T12:00:00Z,2026-11-09T14:00:00Z,14.0,10.0,8.0,5.2,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88093,10094,Customer 10094,buyer10094@example.com,UPS,UPS Ground,1Z999AA10123410094,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-10T12:00:00Z,2026-11-10T14:00:00Z,16.0,12.0,10.0,12.5,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88094,10095,Customer 10095,buyer10095@example.com,UPS,UPS Ground,1Z999AA10123410095,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-11T12:00:00Z,2026-11-11T14:00:00Z,12.0,10.0,7.0,3.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88095,10096,Customer 10096,buyer10096@example.com,UPS,UPS Ground,1Z999AA10123410096,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-12T12:00:00Z,2026-11-12T14:00:00Z,16.0,12.0,10.0,24.0,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88096,10097,Customer 10097,buyer10097@example.com,UPS,UPS Ground,1Z999AA10123410097,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,12.0,9.0,6.0,2.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88097,10098,Customer 10098,buyer10098@example.com,UPS,UPS Ground,1Z999AA10123410098,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,14.0,10.0,8.0,5.2,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88098,10099,Customer 10099,buyer10099@example.com,UPS,UPS Ground,1Z999AA10123410099,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,16.0,12.0,10.0,12.5,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88099,10100,Customer 10100,buyer10100@example.com,UPS,UPS Ground,1Z999AA10123410100,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,12.0,10.0,7.0,3.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88100,10101,Customer 10101,buyer10101@example.com,UPS,UPS Ground,1Z999AA10123410101,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,16.0,12.0,10.0,24.0,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88101,10102,Customer 10102,buyer10102@example.com,UPS,UPS Ground,1Z999AA10123410102,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,12.0,9.0,6.0,2.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88102,10103,Customer 10103,buyer10103@example.com,UPS,UPS Ground,1Z999AA10123410103,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,14.0,10.0,8.0,5.2,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88103,10104,Customer 10104,buyer10104@example.com,UPS,UPS Ground,1Z999AA10123410104,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,16.0,12.0,10.0,12.5,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88104,10105,Customer 10105,buyer10105@example.com,UPS,UPS Ground,1Z999AA10123410105,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-09T12:00:00Z,2026-11-09T14:00:00Z,12.0,10.0,7.0,3.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88105,10106,Customer 10106,buyer10106@example.com,UPS,UPS Ground,1Z999AA10123410106,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-10T12:00:00Z,2026-11-10T14:00:00Z,16.0,12.0,10.0,24.0,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88106,10107,Customer 10107,buyer10107@example.com,UPS,UPS Ground,1Z999AA10123410107,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-11T12:00:00Z,2026-11-11T14:00:00Z,12.0,9.0,6.0,2.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88107,10108,Customer 10108,buyer10108@example.com,UPS,UPS Ground,1Z999AA10123410108,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-12T12:00:00Z,2026-11-12T14:00:00Z,14.0,10.0,8.0,5.2,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88108,10109,Customer 10109,buyer10109@example.com,UPS,UPS Ground,1Z999AA10123410109,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,16.0,12.0,10.0,12.5,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88109,10110,Customer 10110,buyer10110@example.com,UPS,UPS Ground,1Z999AA10123410110,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,12.0,10.0,7.0,3.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88110,10111,Customer 10111,buyer10111@example.com,UPS,UPS Ground,1Z999AA10123410111,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,16.0,12.0,10.0,24.0,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88111,10112,Customer 10112,buyer10112@example.com,UPS,UPS Ground,1Z999AA10123410112,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,12.0,9.0,6.0,2.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88112,10113,Customer 10113,buyer10113@example.com,UPS,UPS Ground,1Z999AA10123410113,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,14.0,10.0,8.0,5.2,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88113,10114,Customer 10114,buyer10114@example.com,UPS,UPS Ground,1Z999AA10123410114,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,16.0,12.0,10.0,12.5,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88114,10115,Customer 10115,buyer10115@example.com,UPS,UPS Ground,1Z999AA10123410115,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,12.0,10.0,7.0,3.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88115,10116,Customer 10116,buyer10116@example.com,UPS,UPS Ground,1Z999AA10123410116,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,16.0,12.0,10.0,24.0,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88116,10117,Customer 10117,buyer10117@example.com,UPS,UPS Ground,1Z999AA10123410117,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-09T12:00:00Z,2026-11-09T14:00:00Z,12.0,9.0,6.0,2.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88117,10118,Customer 10118,buyer10118@example.com,UPS,UPS Ground,1Z999AA10123410118,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-10T12:00:00Z,2026-11-10T14:00:00Z,14.0,10.0,8.0,5.2,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88118,10119,Customer 10119,buyer10119@example.com,UPS,UPS Ground,1Z999AA10123410119,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-11T12:00:00Z,2026-11-11T14:00:00Z,16.0,12.0,10.0,12.5,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88119,10120,Customer 10120,buyer10120@example.com,UPS,UPS Ground,1Z999AA10123410120,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-12T12:00:00Z,2026-11-12T14:00:00Z,12.0,10.0,7.0,3.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88120,10121,Customer 10121,buyer10121@example.com,UPS,UPS Ground,1Z999AA10123410121,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,16.0,12.0,10.0,24.0,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88121,10122,Customer 10122,buyer10122@example.com,UPS,UPS Ground,1Z999AA10123410122,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,12.0,9.0,6.0,2.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88122,10123,Customer 10123,buyer10123@example.com,UPS,UPS Ground,1Z999AA10123410123,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,14.0,10.0,8.0,5.2,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88123,10124,Customer 10124,buyer10124@example.com,UPS,UPS Ground,1Z999AA10123410124,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,16.0,12.0,10.0,12.5,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88124,10125,Customer 10125,buyer10125@example.com,UPS,UPS Ground,1Z999AA10123410125,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,12.0,10.0,7.0,3.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88125,10126,Customer 10126,buyer10126@example.com,UPS,UPS Ground,1Z999AA10123410126,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,16.0,12.0,10.0,24.0,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88126,10127,Customer 10127,buyer10127@example.com,UPS,UPS Ground,1Z999AA10123410127,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,12.0,9.0,6.0,2.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88127,10128,Customer 10128,buyer10128@example.com,UPS,UPS Ground,1Z999AA10123410128,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,14.0,10.0,8.0,5.2,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88128,10129,Customer 10129,buyer10129@example.com,UPS,UPS Ground,1Z999AA10123410129,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-09T12:00:00Z,2026-11-09T14:00:00Z,16.0,12.0,10.0,12.5,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88129,10130,Customer 10130,buyer10130@example.com,UPS,UPS Ground,1Z999AA10123410130,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-10T12:00:00Z,2026-11-10T14:00:00Z,12.0,10.0,7.0,3.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88130,10131,Customer 10131,buyer10131@example.com,UPS,UPS Ground,1Z999AA10123410131,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-11T12:00:00Z,2026-11-11T14:00:00Z,16.0,12.0,10.0,24.0,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88131,10132,Customer 10132,buyer10132@example.com,UPS,UPS Ground,1Z999AA10123410132,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-12T12:00:00Z,2026-11-12T14:00:00Z,12.0,9.0,6.0,2.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88132,10133,Customer 10133,buyer10133@example.com,UPS,UPS Ground,1Z999AA10123410133,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,14.0,10.0,8.0,5.2,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88133,10134,Customer 10134,buyer10134@example.com,UPS,UPS Ground,1Z999AA10123410134,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,16.0,12.0,10.0,12.5,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88134,10135,Customer 10135,buyer10135@example.com,UPS,UPS Ground,1Z999AA10123410135,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,12.0,10.0,7.0,3.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88135,10136,Customer 10136,buyer10136@example.com,UPS,UPS Ground,1Z999AA10123410136,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,16.0,12.0,10.0,24.0,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88136,10137,Customer 10137,buyer10137@example.com,UPS,UPS Ground,1Z999AA10123410137,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,12.0,9.0,6.0,2.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88137,10138,Customer 10138,buyer10138@example.com,UPS,UPS Ground,1Z999AA10123410138,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,14.0,10.0,8.0,5.2,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88138,10139,Customer 10139,buyer10139@example.com,UPS,UPS Ground,1Z999AA10123410139,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,16.0,12.0,10.0,12.5,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88139,10140,Customer 10140,buyer10140@example.com,UPS,UPS Ground,1Z999AA10123410140,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,12.0,10.0,7.0,3.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88140,10141,Customer 10141,buyer10141@example.com,UPS,UPS Ground,1Z999AA10123410141,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-09T12:00:00Z,2026-11-09T14:00:00Z,16.0,12.0,10.0,24.0,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88141,10142,Customer 10142,buyer10142@example.com,UPS,UPS Ground,1Z999AA10123410142,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-10T12:00:00Z,2026-11-10T14:00:00Z,12.0,9.0,6.0,2.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88142,10143,Customer 10143,buyer10143@example.com,UPS,UPS Ground,1Z999AA10123410143,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-11T12:00:00Z,2026-11-11T14:00:00Z,14.0,10.0,8.0,5.2,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88143,10144,Customer 10144,buyer10144@example.com,UPS,UPS Ground,1Z999AA10123410144,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-12T12:00:00Z,2026-11-12T14:00:00Z,16.0,12.0,10.0,12.5,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88144,10145,Customer 10145,buyer10145@example.com,UPS,UPS Ground,1Z999AA10123410145,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,12.0,10.0,7.0,3.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88145,10146,Customer 10146,buyer10146@example.com,UPS,UPS Ground,1Z999AA10123410146,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,16.0,12.0,10.0,24.0,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88146,10147,Customer 10147,buyer10147@example.com,UPS,UPS Ground,1Z999AA10123410147,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,12.0,9.0,6.0,2.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88147,10148,Customer 10148,buyer10148@example.com,UPS,UPS Ground,1Z999AA10123410148,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,14.0,10.0,8.0,5.2,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88148,10149,Customer 10149,buyer10149@example.com,UPS,UPS Ground,1Z999AA10123410149,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,16.0,12.0,10.0,12.5,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88149,10150,Customer 10150,buyer10150@example.com,UPS,UPS Ground,1Z999AA10123410150,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,12.0,10.0,7.0,3.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88150,10151,Customer 10151,buyer10151@example.com,UPS,UPS Ground,1Z999AA10123410151,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,16.0,12.0,10.0,24.0,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88151,10152,Customer 10152,buyer10152@example.com,UPS,UPS Ground,1Z999AA10123410152,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,12.0,9.0,6.0,2.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88152,10153,Customer 10153,buyer10153@example.com,UPS,UPS Ground,1Z999AA10123410153,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-09T12:00:00Z,2026-11-09T14:00:00Z,14.0,10.0,8.0,5.2,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88153,10154,Customer 10154,buyer10154@example.com,UPS,UPS Ground,1Z999AA10123410154,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-10T12:00:00Z,2026-11-10T14:00:00Z,16.0,12.0,10.0,12.5,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88154,10155,Customer 10155,buyer10155@example.com,UPS,UPS Ground,1Z999AA10123410155,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-11T12:00:00Z,2026-11-11T14:00:00Z,12.0,10.0,7.0,3.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88155,10156,Customer 10156,buyer10156@example.com,UPS,UPS Ground,1Z999AA10123410156,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-12T12:00:00Z,2026-11-12T14:00:00Z,16.0,12.0,10.0,24.0,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88156,10157,Customer 10157,buyer10157@example.com,UPS,UPS Ground,1Z999AA10123410157,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,12.0,9.0,6.0,2.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88157,10158,Customer 10158,buyer10158@example.com,UPS,UPS Ground,1Z999AA10123410158,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,14.0,10.0,8.0,5.2,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88158,10159,Customer 10159,buyer10159@example.com,UPS,UPS Ground,1Z999AA10123410159,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,16.0,12.0,10.0,12.5,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88159,10160,Customer 10160,buyer10160@example.com,UPS,UPS Ground,1Z999AA10123410160,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,12.0,10.0,7.0,3.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88160,10161,Customer 10161,buyer10161@example.com,UPS,UPS Ground,1Z999AA10123410161,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,16.0,12.0,10.0,24.0,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88161,10162,Customer 10162,buyer10162@example.com,UPS,UPS Ground,1Z999AA10123410162,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,12.0,9.0,6.0,2.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88162,10163,Customer 10163,buyer10163@example.com,UPS,UPS Ground,1Z999AA10123410163,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,14.0,10.0,8.0,5.2,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88163,10164,Customer 10164,buyer10164@example.com,UPS,UPS Ground,1Z999AA10123410164,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,16.0,12.0,10.0,12.5,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88164,10165,Customer 10165,buyer10165@example.com,UPS,UPS Ground,1Z999AA10123410165,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-09T12:00:00Z,2026-11-09T14:00:00Z,12.0,10.0,7.0,3.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88165,10166,Customer 10166,buyer10166@example.com,UPS,UPS Ground,1Z999AA10123410166,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-10T12:00:00Z,2026-11-10T14:00:00Z,16.0,12.0,10.0,24.0,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88166,10167,Customer 10167,buyer10167@example.com,UPS,UPS Ground,1Z999AA10123410167,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-11T12:00:00Z,2026-11-11T14:00:00Z,12.0,9.0,6.0,2.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88167,10168,Customer 10168,buyer10168@example.com,UPS,UPS Ground,1Z999AA10123410168,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-12T12:00:00Z,2026-11-12T14:00:00Z,14.0,10.0,8.0,5.2,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88168,10169,Customer 10169,buyer10169@example.com,UPS,UPS Ground,1Z999AA10123410169,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,16.0,12.0,10.0,12.5,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88169,10170,Customer 10170,buyer10170@example.com,UPS,UPS Ground,1Z999AA10123410170,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,12.0,10.0,7.0,3.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88170,10171,Customer 10171,buyer10171@example.com,UPS,UPS Ground,1Z999AA10123410171,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,16.0,12.0,10.0,24.0,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88171,10172,Customer 10172,buyer10172@example.com,UPS,UPS Ground,1Z999AA10123410172,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,12.0,9.0,6.0,2.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88172,10173,Customer 10173,buyer10173@example.com,UPS,UPS Ground,1Z999AA10123410173,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,14.0,10.0,8.0,5.2,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88173,10174,Customer 10174,buyer10174@example.com,UPS,UPS Ground,1Z999AA10123410174,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,16.0,12.0,10.0,12.5,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88174,10175,Customer 10175,buyer10175@example.com,UPS,UPS Ground,1Z999AA10123410175,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,12.0,10.0,7.0,3.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88175,10176,Customer 10176,buyer10176@example.com,UPS,UPS Ground,1Z999AA10123410176,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,16.0,12.0,10.0,24.0,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88176,10177,Customer 10177,buyer10177@example.com,UPS,UPS Ground,1Z999AA10123410177,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-09T12:00:00Z,2026-11-09T14:00:00Z,12.0,9.0,6.0,2.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88177,10178,Customer 10178,buyer10178@example.com,UPS,UPS Ground,1Z999AA10123410178,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-10T12:00:00Z,2026-11-10T14:00:00Z,14.0,10.0,8.0,5.2,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88178,10179,Customer 10179,buyer10179@example.com,UPS,UPS Ground,1Z999AA10123410179,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-11T12:00:00Z,2026-11-11T14:00:00Z,16.0,12.0,10.0,12.5,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88179,10180,Customer 10180,buyer10180@example.com,UPS,UPS Ground,1Z999AA10123410180,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-12T12:00:00Z,2026-11-12T14:00:00Z,12.0,10.0,7.0,3.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88180,10181,Customer 10181,buyer10181@example.com,UPS,UPS Ground,1Z999AA10123410181,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,16.0,12.0,10.0,24.0,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88181,10182,Customer 10182,buyer10182@example.com,UPS,UPS Ground,1Z999AA10123410182,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,12.0,9.0,6.0,2.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88182,10183,Customer 10183,buyer10183@example.com,UPS,UPS Ground,1Z999AA10123410183,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,14.0,10.0,8.0,5.2,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88183,10184,Customer 10184,buyer10184@example.com,UPS,UPS Ground,1Z999AA10123410184,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,16.0,12.0,10.0,12.5,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88184,10185,Customer 10185,buyer10185@example.com,UPS,UPS Ground,1Z999AA10123410185,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,12.0,10.0,7.0,3.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88185,10186,Customer 10186,buyer10186@example.com,UPS,UPS Ground,1Z999AA10123410186,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,16.0,12.0,10.0,24.0,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88186,10187,Customer 10187,buyer10187@example.com,UPS,UPS Ground,1Z999AA10123410187,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,12.0,9.0,6.0,2.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88187,10188,Customer 10188,buyer10188@example.com,UPS,UPS Ground,1Z999AA10123410188,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,14.0,10.0,8.0,5.2,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88188,10189,Customer 10189,buyer10189@example.com,UPS,UPS Ground,1Z999AA10123410189,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-09T12:00:00Z,2026-11-09T14:00:00Z,16.0,12.0,10.0,12.5,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88189,10190,Customer 10190,buyer10190@example.com,UPS,UPS Ground,1Z999AA10123410190,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-10T12:00:00Z,2026-11-10T14:00:00Z,12.0,10.0,7.0,3.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88190,10191,Customer 10191,buyer10191@example.com,UPS,UPS Ground,1Z999AA10123410191,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-11T12:00:00Z,2026-11-11T14:00:00Z,16.0,12.0,10.0,24.0,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88191,10192,Customer 10192,buyer10192@example.com,UPS,UPS Ground,1Z999AA10123410192,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-12T12:00:00Z,2026-11-12T14:00:00Z,12.0,9.0,6.0,2.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88192,10193,Customer 10193,buyer10193@example.com,UPS,UPS Ground,1Z999AA10123410193,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,14.0,10.0,8.0,5.2,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88193,10194,Customer 10194,buyer10194@example.com,UPS,UPS Ground,1Z999AA10123410194,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,16.0,12.0,10.0,12.5,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88194,10195,Customer 10195,buyer10195@example.com,UPS,UPS Ground,1Z999AA10123410195,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,12.0,10.0,7.0,3.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88195,10196,Customer 10196,buyer10196@example.com,UPS,UPS Ground,1Z999AA10123410196,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,16.0,12.0,10.0,24.0,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88196,10197,Customer 10197,buyer10197@example.com,UPS,UPS Ground,1Z999AA10123410197,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,12.0,9.0,6.0,2.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88197,10198,Customer 10198,buyer10198@example.com,UPS,UPS Ground,1Z999AA10123410198,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,14.0,10.0,8.0,5.2,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88198,10199,Customer 10199,buyer10199@example.com,UPS,UPS Ground,1Z999AA10123410199,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,16.0,12.0,10.0,12.5,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88199,10200,Customer 10200,buyer10200@example.com,UPS,UPS Ground,1Z999AA10123410200,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,12.0,10.0,7.0,3.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88200,10201,Customer 10201,buyer10201@example.com,UPS,UPS Ground,1Z999AA10123410201,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-09T12:00:00Z,2026-11-09T14:00:00Z,16.0,12.0,10.0,24.0,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88201,10202,Customer 10202,buyer10202@example.com,UPS,UPS Ground,1Z999AA10123410202,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-10T12:00:00Z,2026-11-10T14:00:00Z,12.0,9.0,6.0,2.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88202,10203,Customer 10203,buyer10203@example.com,UPS,UPS Ground,1Z999AA10123410203,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-11T12:00:00Z,2026-11-11T14:00:00Z,14.0,10.0,8.0,5.2,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88203,10204,Customer 10204,buyer10204@example.com,UPS,UPS Ground,1Z999AA10123410204,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-12T12:00:00Z,2026-11-12T14:00:00Z,16.0,12.0,10.0,12.5,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88204,10205,Customer 10205,buyer10205@example.com,UPS,UPS Ground,1Z999AA10123410205,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,12.0,10.0,7.0,3.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88205,10206,Customer 10206,buyer10206@example.com,UPS,UPS Ground,1Z999AA10123410206,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,16.0,12.0,10.0,24.0,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88206,10207,Customer 10207,buyer10207@example.com,UPS,UPS Ground,1Z999AA10123410207,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,12.0,9.0,6.0,2.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88207,10208,Customer 10208,buyer10208@example.com,UPS,UPS Ground,1Z999AA10123410208,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,14.0,10.0,8.0,5.2,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88208,10209,Customer 10209,buyer10209@example.com,UPS,UPS Ground,1Z999AA10123410209,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,16.0,12.0,10.0,12.5,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88209,10210,Customer 10210,buyer10210@example.com,UPS,UPS Ground,1Z999AA10123410210,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,12.0,10.0,7.0,3.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88210,10211,Customer 10211,buyer10211@example.com,UPS,UPS Ground,1Z999AA10123410211,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,16.0,12.0,10.0,24.0,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88211,10212,Customer 10212,buyer10212@example.com,UPS,UPS Ground,1Z999AA10123410212,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,12.0,9.0,6.0,2.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88212,10213,Customer 10213,buyer10213@example.com,UPS,UPS Ground,1Z999AA10123410213,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-09T12:00:00Z,2026-11-09T14:00:00Z,14.0,10.0,8.0,5.2,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88213,10214,Customer 10214,buyer10214@example.com,UPS,UPS Ground,1Z999AA10123410214,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-10T12:00:00Z,2026-11-10T14:00:00Z,16.0,12.0,10.0,12.5,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88214,10215,Customer 10215,buyer10215@example.com,UPS,UPS Ground,1Z999AA10123410215,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-11T12:00:00Z,2026-11-11T14:00:00Z,12.0,10.0,7.0,3.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88215,10216,Customer 10216,buyer10216@example.com,UPS,UPS Ground,1Z999AA10123410216,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-12T12:00:00Z,2026-11-12T14:00:00Z,16.0,12.0,10.0,24.0,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88216,10217,Customer 10217,buyer10217@example.com,UPS,UPS Ground,1Z999AA10123410217,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,12.0,9.0,6.0,2.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88217,10218,Customer 10218,buyer10218@example.com,UPS,UPS Ground,1Z999AA10123410218,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,14.0,10.0,8.0,5.2,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88218,10219,Customer 10219,buyer10219@example.com,UPS,UPS Ground,1Z999AA10123410219,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,16.0,12.0,10.0,12.5,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88219,10220,Customer 10220,buyer10220@example.com,UPS,UPS Ground,1Z999AA10123410220,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,12.0,10.0,7.0,3.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88220,10221,Customer 10221,buyer10221@example.com,UPS,UPS Ground,1Z999AA10123410221,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,16.0,12.0,10.0,24.0,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88221,10222,Customer 10222,buyer10222@example.com,UPS,UPS Ground,1Z999AA10123410222,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,12.0,9.0,6.0,2.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88222,10223,Customer 10223,buyer10223@example.com,UPS,UPS Ground,1Z999AA10123410223,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,14.0,10.0,8.0,5.2,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88223,10224,Customer 10224,buyer10224@example.com,UPS,UPS Ground,1Z999AA10123410224,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,16.0,12.0,10.0,12.5,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88224,10225,Customer 10225,buyer10225@example.com,UPS,UPS Ground,1Z999AA10123410225,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-09T12:00:00Z,2026-11-09T14:00:00Z,12.0,10.0,7.0,3.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88225,10226,Customer 10226,buyer10226@example.com,UPS,UPS Ground,1Z999AA10123410226,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-10T12:00:00Z,2026-11-10T14:00:00Z,16.0,12.0,10.0,24.0,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88226,10227,Customer 10227,buyer10227@example.com,UPS,UPS Ground,1Z999AA10123410227,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-11T12:00:00Z,2026-11-11T14:00:00Z,12.0,9.0,6.0,2.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88227,10228,Customer 10228,buyer10228@example.com,UPS,UPS Ground,1Z999AA10123410228,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-12T12:00:00Z,2026-11-12T14:00:00Z,14.0,10.0,8.0,5.2,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88228,10229,Customer 10229,buyer10229@example.com,UPS,UPS Ground,1Z999AA10123410229,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,16.0,12.0,10.0,12.5,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88229,10230,Customer 10230,buyer10230@example.com,UPS,UPS Ground,1Z999AA10123410230,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,12.0,10.0,7.0,3.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88230,10231,Customer 10231,buyer10231@example.com,UPS,UPS Ground,1Z999AA10123410231,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,16.0,12.0,10.0,24.0,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88231,10232,Customer 10232,buyer10232@example.com,UPS,UPS Ground,1Z999AA10123410232,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,12.0,9.0,6.0,2.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88232,10233,Customer 10233,buyer10233@example.com,UPS,UPS Ground,1Z999AA10123410233,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,14.0,10.0,8.0,5.2,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88233,10234,Customer 10234,buyer10234@example.com,UPS,UPS Ground,1Z999AA10123410234,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,16.0,12.0,10.0,12.5,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88234,10235,Customer 10235,buyer10235@example.com,UPS,UPS Ground,1Z999AA10123410235,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,12.0,10.0,7.0,3.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88235,10236,Customer 10236,buyer10236@example.com,UPS,UPS Ground,1Z999AA10123410236,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,16.0,12.0,10.0,24.0,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88236,10237,Customer 10237,buyer10237@example.com,UPS,UPS Ground,1Z999AA10123410237,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-09T12:00:00Z,2026-11-09T14:00:00Z,12.0,9.0,6.0,2.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88237,10238,Customer 10238,buyer10238@example.com,UPS,UPS Ground,1Z999AA10123410238,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-10T12:00:00Z,2026-11-10T14:00:00Z,14.0,10.0,8.0,5.2,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88238,10239,Customer 10239,buyer10239@example.com,UPS,UPS Ground,1Z999AA10123410239,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-11T12:00:00Z,2026-11-11T14:00:00Z,16.0,12.0,10.0,12.5,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88239,10240,Customer 10240,buyer10240@example.com,UPS,UPS Ground,1Z999AA10123410240,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-12T12:00:00Z,2026-11-12T14:00:00Z,12.0,10.0,7.0,3.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88240,10241,Customer 10241,buyer10241@example.com,UPS,UPS Ground,1Z999AA10123410241,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,16.0,12.0,10.0,24.0,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88241,10242,Customer 10242,buyer10242@example.com,UPS,UPS Ground,1Z999AA10123410242,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,12.0,9.0,6.0,2.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88242,10243,Customer 10243,buyer10243@example.com,UPS,UPS Ground,1Z999AA10123410243,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,14.0,10.0,8.0,5.2,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88243,10244,Customer 10244,buyer10244@example.com,UPS,UPS Ground,1Z999AA10123410244,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,16.0,12.0,10.0,12.5,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88244,10245,Customer 10245,buyer10245@example.com,UPS,UPS Ground,1Z999AA10123410245,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,12.0,10.0,7.0,3.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88245,10246,Customer 10246,buyer10246@example.com,UPS,UPS Ground,1Z999AA10123410246,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,16.0,12.0,10.0,24.0,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88246,10247,Customer 10247,buyer10247@example.com,UPS,UPS Ground,1Z999AA10123410247,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,12.0,9.0,6.0,2.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88247,10248,Customer 10248,buyer10248@example.com,UPS,UPS Ground,1Z999AA10123410248,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,14.0,10.0,8.0,5.2,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88248,10249,Customer 10249,buyer10249@example.com,UPS,UPS Ground,1Z999AA10123410249,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-09T12:00:00Z,2026-11-09T14:00:00Z,16.0,12.0,10.0,12.5,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88249,10250,Customer 10250,buyer10250@example.com,UPS,UPS Ground,1Z999AA10123410250,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-10T12:00:00Z,2026-11-10T14:00:00Z,12.0,10.0,7.0,3.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88250,10251,Customer 10251,buyer10251@example.com,UPS,UPS Ground,1Z999AA10123410251,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-11T12:00:00Z,2026-11-11T14:00:00Z,16.0,12.0,10.0,24.0,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88251,10252,Customer 10252,buyer10252@example.com,UPS,UPS Ground,1Z999AA10123410252,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-12T12:00:00Z,2026-11-12T14:00:00Z,12.0,9.0,6.0,2.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88252,10253,Customer 10253,buyer10253@example.com,UPS,UPS Ground,1Z999AA10123410253,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,14.0,10.0,8.0,5.2,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88253,10254,Customer 10254,buyer10254@example.com,UPS,UPS Ground,1Z999AA10123410254,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,16.0,12.0,10.0,12.5,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88254,10255,Customer 10255,buyer10255@example.com,UPS,UPS Ground,1Z999AA10123410255,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,12.0,10.0,7.0,3.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88255,10256,Customer 10256,buyer10256@example.com,UPS,UPS Ground,1Z999AA10123410256,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,16.0,12.0,10.0,24.0,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88256,10257,Customer 10257,buyer10257@example.com,UPS,UPS Ground,1Z999AA10123410257,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,12.0,9.0,6.0,2.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88257,10258,Customer 10258,buyer10258@example.com,UPS,UPS Ground,1Z999AA10123410258,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,14.0,10.0,8.0,5.2,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88258,10259,Customer 10259,buyer10259@example.com,UPS,UPS Ground,1Z999AA10123410259,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,16.0,12.0,10.0,12.5,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88259,10260,Customer 10260,buyer10260@example.com,UPS,UPS Ground,1Z999AA10123410260,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,12.0,10.0,7.0,3.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88260,10261,Customer 10261,buyer10261@example.com,UPS,UPS Ground,1Z999AA10123410261,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-09T12:00:00Z,2026-11-09T14:00:00Z,16.0,12.0,10.0,24.0,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88261,10262,Customer 10262,buyer10262@example.com,UPS,UPS Ground,1Z999AA10123410262,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-10T12:00:00Z,2026-11-10T14:00:00Z,12.0,9.0,6.0,2.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88262,10263,Customer 10263,buyer10263@example.com,UPS,UPS Ground,1Z999AA10123410263,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-11T12:00:00Z,2026-11-11T14:00:00Z,14.0,10.0,8.0,5.2,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88263,10264,Customer 10264,buyer10264@example.com,UPS,UPS Ground,1Z999AA10123410264,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-12T12:00:00Z,2026-11-12T14:00:00Z,16.0,12.0,10.0,12.5,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88264,10265,Customer 10265,buyer10265@example.com,UPS,UPS Ground,1Z999AA10123410265,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,12.0,10.0,7.0,3.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88265,10266,Customer 10266,buyer10266@example.com,UPS,UPS Ground,1Z999AA10123410266,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,16.0,12.0,10.0,24.0,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88266,10267,Customer 10267,buyer10267@example.com,UPS,UPS Ground,1Z999AA10123410267,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,12.0,9.0,6.0,2.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88267,10268,Customer 10268,buyer10268@example.com,UPS,UPS Ground,1Z999AA10123410268,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,14.0,10.0,8.0,5.2,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88268,10269,Customer 10269,buyer10269@example.com,UPS,UPS Ground,1Z999AA10123410269,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,16.0,12.0,10.0,12.5,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88269,10270,Customer 10270,buyer10270@example.com,UPS,UPS Ground,1Z999AA10123410270,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,12.0,10.0,7.0,3.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88270,10271,Customer 10271,buyer10271@example.com,UPS,UPS Ground,1Z999AA10123410271,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,16.0,12.0,10.0,24.0,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88271,10272,Customer 10272,buyer10272@example.com,UPS,UPS Ground,1Z999AA10123410272,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,12.0,9.0,6.0,2.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88272,10273,Customer 10273,buyer10273@example.com,UPS,UPS Ground,1Z999AA10123410273,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-09T12:00:00Z,2026-11-09T14:00:00Z,14.0,10.0,8.0,5.2,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88273,10274,Customer 10274,buyer10274@example.com,UPS,UPS Ground,1Z999AA10123410274,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-10T12:00:00Z,2026-11-10T14:00:00Z,16.0,12.0,10.0,12.5,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88274,10275,Customer 10275,buyer10275@example.com,UPS,UPS Ground,1Z999AA10123410275,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-11T12:00:00Z,2026-11-11T14:00:00Z,12.0,10.0,7.0,3.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88275,10276,Customer 10276,buyer10276@example.com,UPS,UPS Ground,1Z999AA10123410276,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-12T12:00:00Z,2026-11-12T14:00:00Z,16.0,12.0,10.0,24.0,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88276,10277,Customer 10277,buyer10277@example.com,UPS,UPS Ground,1Z999AA10123410277,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,12.0,9.0,6.0,2.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88277,10278,Customer 10278,buyer10278@example.com,UPS,UPS Ground,1Z999AA10123410278,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,14.0,10.0,8.0,5.2,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88278,10279,Customer 10279,buyer10279@example.com,UPS,UPS Ground,1Z999AA10123410279,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,16.0,12.0,10.0,12.5,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88279,10280,Customer 10280,buyer10280@example.com,UPS,UPS Ground,1Z999AA10123410280,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,12.0,10.0,7.0,3.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88280,10281,Customer 10281,buyer10281@example.com,UPS,UPS Ground,1Z999AA10123410281,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,16.0,12.0,10.0,24.0,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88281,10282,Customer 10282,buyer10282@example.com,UPS,UPS Ground,1Z999AA10123410282,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,12.0,9.0,6.0,2.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88282,10283,Customer 10283,buyer10283@example.com,UPS,UPS Ground,1Z999AA10123410283,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,14.0,10.0,8.0,5.2,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88283,10284,Customer 10284,buyer10284@example.com,UPS,UPS Ground,1Z999AA10123410284,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,16.0,12.0,10.0,12.5,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88284,10285,Customer 10285,buyer10285@example.com,UPS,UPS Ground,1Z999AA10123410285,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-09T12:00:00Z,2026-11-09T14:00:00Z,12.0,10.0,7.0,3.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88285,10286,Customer 10286,buyer10286@example.com,UPS,UPS Ground,1Z999AA10123410286,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-10T12:00:00Z,2026-11-10T14:00:00Z,16.0,12.0,10.0,24.0,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88286,10287,Customer 10287,buyer10287@example.com,UPS,UPS Ground,1Z999AA10123410287,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-11T12:00:00Z,2026-11-11T14:00:00Z,12.0,9.0,6.0,2.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88287,10288,Customer 10288,buyer10288@example.com,UPS,UPS Ground,1Z999AA10123410288,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-12T12:00:00Z,2026-11-12T14:00:00Z,14.0,10.0,8.0,5.2,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88288,10289,Customer 10289,buyer10289@example.com,UPS,UPS Ground,1Z999AA10123410289,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,16.0,12.0,10.0,12.5,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88289,10290,Customer 10290,buyer10290@example.com,UPS,UPS Ground,1Z999AA10123410290,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,12.0,10.0,7.0,3.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88290,10291,Customer 10291,buyer10291@example.com,UPS,UPS Ground,1Z999AA10123410291,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,16.0,12.0,10.0,24.0,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88291,10292,Customer 10292,buyer10292@example.com,UPS,UPS Ground,1Z999AA10123410292,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,12.0,9.0,6.0,2.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88292,10293,Customer 10293,buyer10293@example.com,UPS,UPS Ground,1Z999AA10123410293,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,14.0,10.0,8.0,5.2,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88293,10294,Customer 10294,buyer10294@example.com,UPS,UPS Ground,1Z999AA10123410294,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,16.0,12.0,10.0,12.5,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88294,10295,Customer 10295,buyer10295@example.com,UPS,UPS Ground,1Z999AA10123410295,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,12.0,10.0,7.0,3.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88295,10296,Customer 10296,buyer10296@example.com,UPS,UPS Ground,1Z999AA10123410296,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,16.0,12.0,10.0,24.0,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88296,10297,Customer 10297,buyer10297@example.com,UPS,UPS Ground,1Z999AA10123410297,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-09T12:00:00Z,2026-11-09T14:00:00Z,12.0,9.0,6.0,2.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88297,10298,Customer 10298,buyer10298@example.com,UPS,UPS Ground,1Z999AA10123410298,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-10T12:00:00Z,2026-11-10T14:00:00Z,14.0,10.0,8.0,5.2,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88298,10299,Customer 10299,buyer10299@example.com,UPS,UPS Ground,1Z999AA10123410299,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-11T12:00:00Z,2026-11-11T14:00:00Z,16.0,12.0,10.0,12.5,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88299,10300,Customer 10300,buyer10300@example.com,UPS,UPS Ground,1Z999AA10123410300,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-12T12:00:00Z,2026-11-12T14:00:00Z,12.0,10.0,7.0,3.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88300,10301,Customer 10301,buyer10301@example.com,UPS,UPS Ground,1Z999AA10123410301,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,16.0,12.0,10.0,24.0,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88301,10302,Customer 10302,buyer10302@example.com,UPS,UPS Ground,1Z999AA10123410302,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,12.0,9.0,6.0,2.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88302,10303,Customer 10303,buyer10303@example.com,UPS,UPS Ground,1Z999AA10123410303,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,14.0,10.0,8.0,5.2,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88303,10304,Customer 10304,buyer10304@example.com,UPS,UPS Ground,1Z999AA10123410304,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,16.0,12.0,10.0,12.5,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88304,10305,Customer 10305,buyer10305@example.com,UPS,UPS Ground,1Z999AA10123410305,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,12.0,10.0,7.0,3.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88305,10306,Customer 10306,buyer10306@example.com,UPS,UPS Ground,1Z999AA10123410306,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,16.0,12.0,10.0,24.0,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88306,10307,Customer 10307,buyer10307@example.com,UPS,UPS Ground,1Z999AA10123410307,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,12.0,9.0,6.0,2.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88307,10308,Customer 10308,buyer10308@example.com,UPS,UPS Ground,1Z999AA10123410308,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,14.0,10.0,8.0,5.2,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88308,10309,Customer 10309,buyer10309@example.com,UPS,UPS Ground,1Z999AA10123410309,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-09T12:00:00Z,2026-11-09T14:00:00Z,16.0,12.0,10.0,12.5,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88309,10310,Customer 10310,buyer10310@example.com,UPS,UPS Ground,1Z999AA10123410310,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-10T12:00:00Z,2026-11-10T14:00:00Z,12.0,10.0,7.0,3.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88310,10311,Customer 10311,buyer10311@example.com,UPS,UPS Ground,1Z999AA10123410311,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-11T12:00:00Z,2026-11-11T14:00:00Z,16.0,12.0,10.0,24.0,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88311,10312,Customer 10312,buyer10312@example.com,UPS,UPS Ground,1Z999AA10123410312,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-12T12:00:00Z,2026-11-12T14:00:00Z,12.0,9.0,6.0,2.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88312,10313,Customer 10313,buyer10313@example.com,UPS,UPS Ground,1Z999AA10123410313,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,14.0,10.0,8.0,5.2,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88313,10314,Customer 10314,buyer10314@example.com,UPS,UPS Ground,1Z999AA10123410314,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,16.0,12.0,10.0,12.5,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88314,10315,Customer 10315,buyer10315@example.com,UPS,UPS Ground,1Z999AA10123410315,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,12.0,10.0,7.0,3.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88315,10316,Customer 10316,buyer10316@example.com,UPS,UPS Ground,1Z999AA10123410316,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,16.0,12.0,10.0,24.0,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88316,10317,Customer 10317,buyer10317@example.com,UPS,UPS Ground,1Z999AA10123410317,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,12.0,9.0,6.0,2.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88317,10318,Customer 10318,buyer10318@example.com,UPS,UPS Ground,1Z999AA10123410318,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,14.0,10.0,8.0,5.2,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88318,10319,Customer 10319,buyer10319@example.com,UPS,UPS Ground,1Z999AA10123410319,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,16.0,12.0,10.0,12.5,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88319,10320,Customer 10320,buyer10320@example.com,UPS,UPS Ground,1Z999AA10123410320,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,12.0,10.0,7.0,3.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88320,10321,Customer 10321,buyer10321@example.com,UPS,UPS Ground,1Z999AA10123410321,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-09T12:00:00Z,2026-11-09T14:00:00Z,16.0,12.0,10.0,24.0,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88321,10322,Customer 10322,buyer10322@example.com,UPS,UPS Ground,1Z999AA10123410322,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-10T12:00:00Z,2026-11-10T14:00:00Z,12.0,9.0,6.0,2.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88322,10323,Customer 10323,buyer10323@example.com,UPS,UPS Ground,1Z999AA10123410323,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-11T12:00:00Z,2026-11-11T14:00:00Z,14.0,10.0,8.0,5.2,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88323,10324,Customer 10324,buyer10324@example.com,UPS,UPS Ground,1Z999AA10123410324,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-12T12:00:00Z,2026-11-12T14:00:00Z,16.0,12.0,10.0,12.5,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88324,10325,Customer 10325,buyer10325@example.com,UPS,UPS Ground,1Z999AA10123410325,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,12.0,10.0,7.0,3.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88325,10326,Customer 10326,buyer10326@example.com,UPS,UPS Ground,1Z999AA10123410326,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,16.0,12.0,10.0,24.0,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88326,10327,Customer 10327,buyer10327@example.com,UPS,UPS Ground,1Z999AA10123410327,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,12.0,9.0,6.0,2.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88327,10328,Customer 10328,buyer10328@example.com,UPS,UPS Ground,1Z999AA10123410328,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,14.0,10.0,8.0,5.2,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88328,10329,Customer 10329,buyer10329@example.com,UPS,UPS Ground,1Z999AA10123410329,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,16.0,12.0,10.0,12.5,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88329,10330,Customer 10330,buyer10330@example.com,UPS,UPS Ground,1Z999AA10123410330,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,12.0,10.0,7.0,3.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88330,10331,Customer 10331,buyer10331@example.com,UPS,UPS Ground,1Z999AA10123410331,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,16.0,12.0,10.0,24.0,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88331,10332,Customer 10332,buyer10332@example.com,UPS,UPS Ground,1Z999AA10123410332,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,12.0,9.0,6.0,2.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88332,10333,Customer 10333,buyer10333@example.com,UPS,UPS Ground,1Z999AA10123410333,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-09T12:00:00Z,2026-11-09T14:00:00Z,14.0,10.0,8.0,5.2,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88333,10334,Customer 10334,buyer10334@example.com,UPS,UPS Ground,1Z999AA10123410334,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-10T12:00:00Z,2026-11-10T14:00:00Z,16.0,12.0,10.0,12.5,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88334,10335,Customer 10335,buyer10335@example.com,UPS,UPS Ground,1Z999AA10123410335,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-11T12:00:00Z,2026-11-11T14:00:00Z,12.0,10.0,7.0,3.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88335,10336,Customer 10336,buyer10336@example.com,UPS,UPS Ground,1Z999AA10123410336,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-12T12:00:00Z,2026-11-12T14:00:00Z,16.0,12.0,10.0,24.0,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88336,10337,Customer 10337,buyer10337@example.com,UPS,UPS Ground,1Z999AA10123410337,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,12.0,9.0,6.0,2.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88337,10338,Customer 10338,buyer10338@example.com,UPS,UPS Ground,1Z999AA10123410338,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,14.0,10.0,8.0,5.2,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88338,10339,Customer 10339,buyer10339@example.com,UPS,UPS Ground,1Z999AA10123410339,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,16.0,12.0,10.0,12.5,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88339,10340,Customer 10340,buyer10340@example.com,UPS,UPS Ground,1Z999AA10123410340,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,12.0,10.0,7.0,3.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88340,10341,Customer 10341,buyer10341@example.com,UPS,UPS Ground,1Z999AA10123410341,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,16.0,12.0,10.0,24.0,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88341,10342,Customer 10342,buyer10342@example.com,UPS,UPS Ground,1Z999AA10123410342,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,12.0,9.0,6.0,2.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88342,10343,Customer 10343,buyer10343@example.com,UPS,UPS Ground,1Z999AA10123410343,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,14.0,10.0,8.0,5.2,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88343,10344,Customer 10344,buyer10344@example.com,UPS,UPS Ground,1Z999AA10123410344,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,16.0,12.0,10.0,12.5,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88344,10345,Customer 10345,buyer10345@example.com,UPS,UPS Ground,1Z999AA10123410345,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-09T12:00:00Z,2026-11-09T14:00:00Z,12.0,10.0,7.0,3.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88345,10346,Customer 10346,buyer10346@example.com,UPS,UPS Ground,1Z999AA10123410346,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-10T12:00:00Z,2026-11-10T14:00:00Z,16.0,12.0,10.0,24.0,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88346,10347,Customer 10347,buyer10347@example.com,UPS,UPS Ground,1Z999AA10123410347,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-11T12:00:00Z,2026-11-11T14:00:00Z,12.0,9.0,6.0,2.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88347,10348,Customer 10348,buyer10348@example.com,UPS,UPS Ground,1Z999AA10123410348,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-12T12:00:00Z,2026-11-12T14:00:00Z,14.0,10.0,8.0,5.2,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88348,10349,Customer 10349,buyer10349@example.com,UPS,UPS Ground,1Z999AA10123410349,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,16.0,12.0,10.0,12.5,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88349,10350,Customer 10350,buyer10350@example.com,UPS,UPS Ground,1Z999AA10123410350,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,12.0,10.0,7.0,3.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88350,10351,Customer 10351,buyer10351@example.com,UPS,UPS Ground,1Z999AA10123410351,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,16.0,12.0,10.0,24.0,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88351,10352,Customer 10352,buyer10352@example.com,UPS,UPS Ground,1Z999AA10123410352,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,12.0,9.0,6.0,2.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88352,10353,Customer 10353,buyer10353@example.com,UPS,UPS Ground,1Z999AA10123410353,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,14.0,10.0,8.0,5.2,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88353,10354,Customer 10354,buyer10354@example.com,UPS,UPS Ground,1Z999AA10123410354,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,16.0,12.0,10.0,12.5,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88354,10355,Customer 10355,buyer10355@example.com,UPS,UPS Ground,1Z999AA10123410355,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,12.0,10.0,7.0,3.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88355,10356,Customer 10356,buyer10356@example.com,UPS,UPS Ground,1Z999AA10123410356,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,16.0,12.0,10.0,24.0,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88356,10357,Customer 10357,buyer10357@example.com,UPS,UPS Ground,1Z999AA10123410357,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-09T12:00:00Z,2026-11-09T14:00:00Z,12.0,9.0,6.0,2.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88357,10358,Customer 10358,buyer10358@example.com,UPS,UPS Ground,1Z999AA10123410358,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-10T12:00:00Z,2026-11-10T14:00:00Z,14.0,10.0,8.0,5.2,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88358,10359,Customer 10359,buyer10359@example.com,UPS,UPS Ground,1Z999AA10123410359,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-11T12:00:00Z,2026-11-11T14:00:00Z,16.0,12.0,10.0,12.5,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88359,10360,Customer 10360,buyer10360@example.com,UPS,UPS Ground,1Z999AA10123410360,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-12T12:00:00Z,2026-11-12T14:00:00Z,12.0,10.0,7.0,3.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88360,10361,Customer 10361,buyer10361@example.com,UPS,UPS Ground,1Z999AA10123410361,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,16.0,12.0,10.0,24.0,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88361,10362,Customer 10362,buyer10362@example.com,UPS,UPS Ground,1Z999AA10123410362,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,12.0,9.0,6.0,2.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88362,10363,Customer 10363,buyer10363@example.com,UPS,UPS Ground,1Z999AA10123410363,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,14.0,10.0,8.0,5.2,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88363,10364,Customer 10364,buyer10364@example.com,UPS,UPS Ground,1Z999AA10123410364,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,16.0,12.0,10.0,12.5,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88364,10365,Customer 10365,buyer10365@example.com,UPS,UPS Ground,1Z999AA10123410365,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,12.0,10.0,7.0,3.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88365,10366,Customer 10366,buyer10366@example.com,UPS,UPS Ground,1Z999AA10123410366,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,16.0,12.0,10.0,24.0,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88366,10367,Customer 10367,buyer10367@example.com,UPS,UPS Ground,1Z999AA10123410367,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,12.0,9.0,6.0,2.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88367,10368,Customer 10368,buyer10368@example.com,UPS,UPS Ground,1Z999AA10123410368,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,14.0,10.0,8.0,5.2,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88368,10369,Customer 10369,buyer10369@example.com,UPS,UPS Ground,1Z999AA10123410369,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-09T12:00:00Z,2026-11-09T14:00:00Z,16.0,12.0,10.0,12.5,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88369,10370,Customer 10370,buyer10370@example.com,UPS,UPS Ground,1Z999AA10123410370,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-10T12:00:00Z,2026-11-10T14:00:00Z,12.0,10.0,7.0,3.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88370,10371,Customer 10371,buyer10371@example.com,UPS,UPS Ground,1Z999AA10123410371,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-11T12:00:00Z,2026-11-11T14:00:00Z,16.0,12.0,10.0,24.0,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88371,10372,Customer 10372,buyer10372@example.com,UPS,UPS Ground,1Z999AA10123410372,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-12T12:00:00Z,2026-11-12T14:00:00Z,12.0,9.0,6.0,2.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88372,10373,Customer 10373,buyer10373@example.com,UPS,UPS Ground,1Z999AA10123410373,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,14.0,10.0,8.0,5.2,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88373,10374,Customer 10374,buyer10374@example.com,UPS,UPS Ground,1Z999AA10123410374,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,16.0,12.0,10.0,12.5,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88374,10375,Customer 10375,buyer10375@example.com,UPS,UPS Ground,1Z999AA10123410375,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,12.0,10.0,7.0,3.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88375,10376,Customer 10376,buyer10376@example.com,UPS,UPS Ground,1Z999AA10123410376,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,16.0,12.0,10.0,24.0,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88376,10377,Customer 10377,buyer10377@example.com,UPS,UPS Ground,1Z999AA10123410377,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,12.0,9.0,6.0,2.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88377,10378,Customer 10378,buyer10378@example.com,UPS,UPS Ground,1Z999AA10123410378,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,14.0,10.0,8.0,5.2,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88378,10379,Customer 10379,buyer10379@example.com,UPS,UPS Ground,1Z999AA10123410379,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,16.0,12.0,10.0,12.5,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88379,10380,Customer 10380,buyer10380@example.com,UPS,UPS Ground,1Z999AA10123410380,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,12.0,10.0,7.0,3.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88380,10381,Customer 10381,buyer10381@example.com,UPS,UPS Ground,1Z999AA10123410381,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-09T12:00:00Z,2026-11-09T14:00:00Z,16.0,12.0,10.0,24.0,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88381,10382,Customer 10382,buyer10382@example.com,UPS,UPS Ground,1Z999AA10123410382,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-10T12:00:00Z,2026-11-10T14:00:00Z,12.0,9.0,6.0,2.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88382,10383,Customer 10383,buyer10383@example.com,UPS,UPS Ground,1Z999AA10123410383,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-11T12:00:00Z,2026-11-11T14:00:00Z,14.0,10.0,8.0,5.2,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88383,10384,Customer 10384,buyer10384@example.com,UPS,UPS Ground,1Z999AA10123410384,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-12T12:00:00Z,2026-11-12T14:00:00Z,16.0,12.0,10.0,12.5,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88384,10385,Customer 10385,buyer10385@example.com,UPS,UPS Ground,1Z999AA10123410385,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,12.0,10.0,7.0,3.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88385,10386,Customer 10386,buyer10386@example.com,UPS,UPS Ground,1Z999AA10123410386,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,16.0,12.0,10.0,24.0,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88386,10387,Customer 10387,buyer10387@example.com,UPS,UPS Ground,1Z999AA10123410387,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,12.0,9.0,6.0,2.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88387,10388,Customer 10388,buyer10388@example.com,UPS,UPS Ground,1Z999AA10123410388,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,14.0,10.0,8.0,5.2,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88388,10389,Customer 10389,buyer10389@example.com,UPS,UPS Ground,1Z999AA10123410389,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,16.0,12.0,10.0,12.5,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88389,10390,Customer 10390,buyer10390@example.com,UPS,UPS Ground,1Z999AA10123410390,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,12.0,10.0,7.0,3.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88390,10391,Customer 10391,buyer10391@example.com,UPS,UPS Ground,1Z999AA10123410391,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,16.0,12.0,10.0,24.0,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88391,10392,Customer 10392,buyer10392@example.com,UPS,UPS Ground,1Z999AA10123410392,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,12.0,9.0,6.0,2.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88392,10393,Customer 10393,buyer10393@example.com,UPS,UPS Ground,1Z999AA10123410393,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-09T12:00:00Z,2026-11-09T14:00:00Z,14.0,10.0,8.0,5.2,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88393,10394,Customer 10394,buyer10394@example.com,UPS,UPS Ground,1Z999AA10123410394,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-10T12:00:00Z,2026-11-10T14:00:00Z,16.0,12.0,10.0,12.5,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88394,10395,Customer 10395,buyer10395@example.com,UPS,UPS Ground,1Z999AA10123410395,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-11T12:00:00Z,2026-11-11T14:00:00Z,12.0,10.0,7.0,3.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88395,10396,Customer 10396,buyer10396@example.com,UPS,UPS Ground,1Z999AA10123410396,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-12T12:00:00Z,2026-11-12T14:00:00Z,16.0,12.0,10.0,24.0,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88396,10397,Customer 10397,buyer10397@example.com,UPS,UPS Ground,1Z999AA10123410397,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,12.0,9.0,6.0,2.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88397,10398,Customer 10398,buyer10398@example.com,UPS,UPS Ground,1Z999AA10123410398,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,14.0,10.0,8.0,5.2,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88398,10399,Customer 10399,buyer10399@example.com,UPS,UPS Ground,1Z999AA10123410399,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,16.0,12.0,10.0,12.5,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88399,10400,Customer 10400,buyer10400@example.com,UPS,UPS Ground,1Z999AA10123410400,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,12.0,10.0,7.0,3.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88400,10401,Customer 10401,buyer10401@example.com,UPS,UPS Ground,1Z999AA10123410401,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,16.0,12.0,10.0,24.0,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88401,10402,Customer 10402,buyer10402@example.com,UPS,UPS Ground,1Z999AA10123410402,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,12.0,9.0,6.0,2.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88402,10403,Customer 10403,buyer10403@example.com,UPS,UPS Ground,1Z999AA10123410403,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,14.0,10.0,8.0,5.2,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88403,10404,Customer 10404,buyer10404@example.com,UPS,UPS Ground,1Z999AA10123410404,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,16.0,12.0,10.0,12.5,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88404,10405,Customer 10405,buyer10405@example.com,UPS,UPS Ground,1Z999AA10123410405,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-09T12:00:00Z,2026-11-09T14:00:00Z,12.0,10.0,7.0,3.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88405,10406,Customer 10406,buyer10406@example.com,UPS,UPS Ground,1Z999AA10123410406,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-10T12:00:00Z,2026-11-10T14:00:00Z,16.0,12.0,10.0,24.0,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88406,10407,Customer 10407,buyer10407@example.com,UPS,UPS Ground,1Z999AA10123410407,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-11T12:00:00Z,2026-11-11T14:00:00Z,12.0,9.0,6.0,2.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88407,10408,Customer 10408,buyer10408@example.com,UPS,UPS Ground,1Z999AA10123410408,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-12T12:00:00Z,2026-11-12T14:00:00Z,14.0,10.0,8.0,5.2,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88408,10409,Customer 10409,buyer10409@example.com,UPS,UPS Ground,1Z999AA10123410409,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,16.0,12.0,10.0,12.5,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88409,10410,Customer 10410,buyer10410@example.com,UPS,UPS Ground,1Z999AA10123410410,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,12.0,10.0,7.0,3.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88410,10411,Customer 10411,buyer10411@example.com,UPS,UPS Ground,1Z999AA10123410411,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,16.0,12.0,10.0,24.0,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88411,10412,Customer 10412,buyer10412@example.com,UPS,UPS Ground,1Z999AA10123410412,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,12.0,9.0,6.0,2.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88412,10413,Customer 10413,buyer10413@example.com,UPS,UPS Ground,1Z999AA10123410413,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,14.0,10.0,8.0,5.2,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88413,10414,Customer 10414,buyer10414@example.com,UPS,UPS Ground,1Z999AA10123410414,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,16.0,12.0,10.0,12.5,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88414,10415,Customer 10415,buyer10415@example.com,UPS,UPS Ground,1Z999AA10123410415,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,12.0,10.0,7.0,3.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88415,10416,Customer 10416,buyer10416@example.com,UPS,UPS Ground,1Z999AA10123410416,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,16.0,12.0,10.0,24.0,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88416,10417,Customer 10417,buyer10417@example.com,UPS,UPS Ground,1Z999AA10123410417,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-09T12:00:00Z,2026-11-09T14:00:00Z,12.0,9.0,6.0,2.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88417,10418,Customer 10418,buyer10418@example.com,UPS,UPS Ground,1Z999AA10123410418,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-10T12:00:00Z,2026-11-10T14:00:00Z,14.0,10.0,8.0,5.2,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88418,10419,Customer 10419,buyer10419@example.com,UPS,UPS Ground,1Z999AA10123410419,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-11T12:00:00Z,2026-11-11T14:00:00Z,16.0,12.0,10.0,12.5,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88419,10420,Customer 10420,buyer10420@example.com,UPS,UPS Ground,1Z999AA10123410420,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-12T12:00:00Z,2026-11-12T14:00:00Z,12.0,10.0,7.0,3.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88420,10421,Customer 10421,buyer10421@example.com,UPS,UPS Ground,1Z999AA10123410421,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,16.0,12.0,10.0,24.0,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88421,10422,Customer 10422,buyer10422@example.com,UPS,UPS Ground,1Z999AA10123410422,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,12.0,9.0,6.0,2.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88422,10423,Customer 10423,buyer10423@example.com,UPS,UPS Ground,1Z999AA10123410423,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,14.0,10.0,8.0,5.2,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88423,10424,Customer 10424,buyer10424@example.com,UPS,UPS Ground,1Z999AA10123410424,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,16.0,12.0,10.0,12.5,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88424,10425,Customer 10425,buyer10425@example.com,UPS,UPS Ground,1Z999AA10123410425,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,12.0,10.0,7.0,3.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88425,10426,Customer 10426,buyer10426@example.com,UPS,UPS Ground,1Z999AA10123410426,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,16.0,12.0,10.0,24.0,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88426,10427,Customer 10427,buyer10427@example.com,UPS,UPS Ground,1Z999AA10123410427,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,12.0,9.0,6.0,2.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88427,10428,Customer 10428,buyer10428@example.com,UPS,UPS Ground,1Z999AA10123410428,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,14.0,10.0,8.0,5.2,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88428,10429,Customer 10429,buyer10429@example.com,UPS,UPS Ground,1Z999AA10123410429,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-09T12:00:00Z,2026-11-09T14:00:00Z,16.0,12.0,10.0,12.5,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88429,10430,Customer 10430,buyer10430@example.com,UPS,UPS Ground,1Z999AA10123410430,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-10T12:00:00Z,2026-11-10T14:00:00Z,12.0,10.0,7.0,3.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88430,10431,Customer 10431,buyer10431@example.com,UPS,UPS Ground,1Z999AA10123410431,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-11T12:00:00Z,2026-11-11T14:00:00Z,16.0,12.0,10.0,24.0,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88431,10432,Customer 10432,buyer10432@example.com,UPS,UPS Ground,1Z999AA10123410432,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-12T12:00:00Z,2026-11-12T14:00:00Z,12.0,9.0,6.0,2.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88432,10433,Customer 10433,buyer10433@example.com,UPS,UPS Ground,1Z999AA10123410433,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,14.0,10.0,8.0,5.2,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88433,10434,Customer 10434,buyer10434@example.com,UPS,UPS Ground,1Z999AA10123410434,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,16.0,12.0,10.0,12.5,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88434,10435,Customer 10435,buyer10435@example.com,UPS,UPS Ground,1Z999AA10123410435,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,12.0,10.0,7.0,3.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88435,10436,Customer 10436,buyer10436@example.com,UPS,UPS Ground,1Z999AA10123410436,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,16.0,12.0,10.0,24.0,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88436,10437,Customer 10437,buyer10437@example.com,UPS,UPS Ground,1Z999AA10123410437,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,12.0,9.0,6.0,2.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88437,10438,Customer 10438,buyer10438@example.com,UPS,UPS Ground,1Z999AA10123410438,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,14.0,10.0,8.0,5.2,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88438,10439,Customer 10439,buyer10439@example.com,UPS,UPS Ground,1Z999AA10123410439,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,16.0,12.0,10.0,12.5,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88439,10440,Customer 10440,buyer10440@example.com,UPS,UPS Ground,1Z999AA10123410440,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,12.0,10.0,7.0,3.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88440,10441,Customer 10441,buyer10441@example.com,UPS,UPS Ground,1Z999AA10123410441,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-09T12:00:00Z,2026-11-09T14:00:00Z,16.0,12.0,10.0,24.0,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88441,10442,Customer 10442,buyer10442@example.com,UPS,UPS Ground,1Z999AA10123410442,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-10T12:00:00Z,2026-11-10T14:00:00Z,12.0,9.0,6.0,2.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88442,10443,Customer 10443,buyer10443@example.com,UPS,UPS Ground,1Z999AA10123410443,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-11T12:00:00Z,2026-11-11T14:00:00Z,14.0,10.0,8.0,5.2,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88443,10444,Customer 10444,buyer10444@example.com,UPS,UPS Ground,1Z999AA10123410444,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-12T12:00:00Z,2026-11-12T14:00:00Z,16.0,12.0,10.0,12.5,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88444,10445,Customer 10445,buyer10445@example.com,UPS,UPS Ground,1Z999AA10123410445,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,12.0,10.0,7.0,3.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88445,10446,Customer 10446,buyer10446@example.com,UPS,UPS Ground,1Z999AA10123410446,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,16.0,12.0,10.0,24.0,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88446,10447,Customer 10447,buyer10447@example.com,UPS,UPS Ground,1Z999AA10123410447,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,12.0,9.0,6.0,2.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88447,10448,Customer 10448,buyer10448@example.com,UPS,UPS Ground,1Z999AA10123410448,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,14.0,10.0,8.0,5.2,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88448,10449,Customer 10449,buyer10449@example.com,UPS,UPS Ground,1Z999AA10123410449,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,16.0,12.0,10.0,12.5,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88449,10450,Customer 10450,buyer10450@example.com,UPS,UPS Ground,1Z999AA10123410450,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,12.0,10.0,7.0,3.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88450,10451,Customer 10451,buyer10451@example.com,UPS,UPS Ground,1Z999AA10123410451,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,16.0,12.0,10.0,24.0,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88451,10452,Customer 10452,buyer10452@example.com,UPS,UPS Ground,1Z999AA10123410452,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,12.0,9.0,6.0,2.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88452,10453,Customer 10453,buyer10453@example.com,UPS,UPS Ground,1Z999AA10123410453,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-09T12:00:00Z,2026-11-09T14:00:00Z,14.0,10.0,8.0,5.2,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88453,10454,Customer 10454,buyer10454@example.com,UPS,UPS Ground,1Z999AA10123410454,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-10T12:00:00Z,2026-11-10T14:00:00Z,16.0,12.0,10.0,12.5,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88454,10455,Customer 10455,buyer10455@example.com,UPS,UPS Ground,1Z999AA10123410455,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-11T12:00:00Z,2026-11-11T14:00:00Z,12.0,10.0,7.0,3.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88455,10456,Customer 10456,buyer10456@example.com,UPS,UPS Ground,1Z999AA10123410456,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-12T12:00:00Z,2026-11-12T14:00:00Z,16.0,12.0,10.0,24.0,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88456,10457,Customer 10457,buyer10457@example.com,UPS,UPS Ground,1Z999AA10123410457,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,12.0,9.0,6.0,2.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88457,10458,Customer 10458,buyer10458@example.com,UPS,UPS Ground,1Z999AA10123410458,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,14.0,10.0,8.0,5.2,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88458,10459,Customer 10459,buyer10459@example.com,UPS,UPS Ground,1Z999AA10123410459,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,16.0,12.0,10.0,12.5,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88459,10460,Customer 10460,buyer10460@example.com,UPS,UPS Ground,1Z999AA10123410460,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,12.0,10.0,7.0,3.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88460,10461,Customer 10461,buyer10461@example.com,UPS,UPS Ground,1Z999AA10123410461,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,16.0,12.0,10.0,24.0,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88461,10462,Customer 10462,buyer10462@example.com,UPS,UPS Ground,1Z999AA10123410462,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,12.0,9.0,6.0,2.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88462,10463,Customer 10463,buyer10463@example.com,UPS,UPS Ground,1Z999AA10123410463,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,14.0,10.0,8.0,5.2,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88463,10464,Customer 10464,buyer10464@example.com,UPS,UPS Ground,1Z999AA10123410464,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,16.0,12.0,10.0,12.5,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88464,10465,Customer 10465,buyer10465@example.com,UPS,UPS Ground,1Z999AA10123410465,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-09T12:00:00Z,2026-11-09T14:00:00Z,12.0,10.0,7.0,3.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88465,10466,Customer 10466,buyer10466@example.com,UPS,UPS Ground,1Z999AA10123410466,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-10T12:00:00Z,2026-11-10T14:00:00Z,16.0,12.0,10.0,24.0,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88466,10467,Customer 10467,buyer10467@example.com,UPS,UPS Ground,1Z999AA10123410467,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-11T12:00:00Z,2026-11-11T14:00:00Z,12.0,9.0,6.0,2.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88467,10468,Customer 10468,buyer10468@example.com,UPS,UPS Ground,1Z999AA10123410468,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-12T12:00:00Z,2026-11-12T14:00:00Z,14.0,10.0,8.0,5.2,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88468,10469,Customer 10469,buyer10469@example.com,UPS,UPS Ground,1Z999AA10123410469,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,16.0,12.0,10.0,12.5,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88469,10470,Customer 10470,buyer10470@example.com,UPS,UPS Ground,1Z999AA10123410470,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,12.0,10.0,7.0,3.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88470,10471,Customer 10471,buyer10471@example.com,UPS,UPS Ground,1Z999AA10123410471,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,16.0,12.0,10.0,24.0,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88471,10472,Customer 10472,buyer10472@example.com,UPS,UPS Ground,1Z999AA10123410472,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,12.0,9.0,6.0,2.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88472,10473,Customer 10473,buyer10473@example.com,UPS,UPS Ground,1Z999AA10123410473,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,14.0,10.0,8.0,5.2,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88473,10474,Customer 10474,buyer10474@example.com,UPS,UPS Ground,1Z999AA10123410474,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,16.0,12.0,10.0,12.5,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88474,10475,Customer 10475,buyer10475@example.com,UPS,UPS Ground,1Z999AA10123410475,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,12.0,10.0,7.0,3.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88475,10476,Customer 10476,buyer10476@example.com,UPS,UPS Ground,1Z999AA10123410476,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,16.0,12.0,10.0,24.0,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88476,10477,Customer 10477,buyer10477@example.com,UPS,UPS Ground,1Z999AA10123410477,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-09T12:00:00Z,2026-11-09T14:00:00Z,12.0,9.0,6.0,2.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88477,10478,Customer 10478,buyer10478@example.com,UPS,UPS Ground,1Z999AA10123410478,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-10T12:00:00Z,2026-11-10T14:00:00Z,14.0,10.0,8.0,5.2,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88478,10479,Customer 10479,buyer10479@example.com,UPS,UPS Ground,1Z999AA10123410479,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-11T12:00:00Z,2026-11-11T14:00:00Z,16.0,12.0,10.0,12.5,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88479,10480,Customer 10480,buyer10480@example.com,UPS,UPS Ground,1Z999AA10123410480,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-12T12:00:00Z,2026-11-12T14:00:00Z,12.0,10.0,7.0,3.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88480,10481,Customer 10481,buyer10481@example.com,UPS,UPS Ground,1Z999AA10123410481,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,16.0,12.0,10.0,24.0,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88481,10482,Customer 10482,buyer10482@example.com,UPS,UPS Ground,1Z999AA10123410482,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,12.0,9.0,6.0,2.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88482,10483,Customer 10483,buyer10483@example.com,UPS,UPS Ground,1Z999AA10123410483,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,14.0,10.0,8.0,5.2,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88483,10484,Customer 10484,buyer10484@example.com,UPS,UPS Ground,1Z999AA10123410484,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,16.0,12.0,10.0,12.5,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88484,10485,Customer 10485,buyer10485@example.com,UPS,UPS Ground,1Z999AA10123410485,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,12.0,10.0,7.0,3.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88485,10486,Customer 10486,buyer10486@example.com,UPS,UPS Ground,1Z999AA10123410486,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,16.0,12.0,10.0,24.0,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88486,10487,Customer 10487,buyer10487@example.com,UPS,UPS Ground,1Z999AA10123410487,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,12.0,9.0,6.0,2.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88487,10488,Customer 10488,buyer10488@example.com,UPS,UPS Ground,1Z999AA10123410488,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,14.0,10.0,8.0,5.2,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88488,10489,Customer 10489,buyer10489@example.com,UPS,UPS Ground,1Z999AA10123410489,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-09T12:00:00Z,2026-11-09T14:00:00Z,16.0,12.0,10.0,12.5,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88489,10490,Customer 10490,buyer10490@example.com,UPS,UPS Ground,1Z999AA10123410490,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-10T12:00:00Z,2026-11-10T14:00:00Z,12.0,10.0,7.0,3.4,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88490,10491,Customer 10491,buyer10491@example.com,UPS,UPS Ground,1Z999AA10123410491,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-11T12:00:00Z,2026-11-11T14:00:00Z,16.0,12.0,10.0,24.0,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88491,10492,Customer 10492,buyer10492@example.com,UPS,UPS Ground,1Z999AA10123410492,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-12T12:00:00Z,2026-11-12T14:00:00Z,12.0,9.0,6.0,2.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88492,10493,Customer 10493,buyer10493@example.com,UPS,UPS Ground,1Z999AA10123410493,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-01T12:00:00Z,2026-11-01T14:00:00Z,14.0,10.0,8.0,5.2,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88493,10494,Customer 10494,buyer10494@example.com,UPS,UPS Ground,1Z999AA10123410494,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-02T12:00:00Z,2026-11-02T14:00:00Z,16.0,12.0,10.0,12.5,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88494,10495,Customer 10495,buyer10495@example.com,UPS,UPS Ground,1Z999AA10123410495,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-03T12:00:00Z,2026-11-03T14:00:00Z,12.0,10.0,7.0,3.4,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88495,10496,Customer 10496,buyer10496@example.com,UPS,UPS Ground,1Z999AA10123410496,SB-ITEM-1,12-Pack Recovery Case,2,2,2026-11-04T12:00:00Z,2026-11-04T14:00:00Z,16.0,12.0,10.0,24.0,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88496,10497,Customer 10497,buyer10497@example.com,UPS,UPS Ground,1Z999AA10123410497,SB-ITEM-2,HydraPeak Electrolyte Tub,2,2,2026-11-05T12:00:00Z,2026-11-05T14:00:00Z,12.0,9.0,6.0,2.4,,US-IL-CICERO,2026-11-01,Delivered,4\nSB-88497,10498,Customer 10498,buyer10498@example.com,UPS,UPS Ground,1Z999AA10123410498,SB-ITEM-3,Insulated Steel Shaker,6,6,2026-11-06T12:00:00Z,2026-11-06T14:00:00Z,14.0,10.0,8.0,5.2,,US-PA-BETHLEHEM,2026-11-04,Delivered,4\nSB-88498,10499,Customer 10499,buyer10499@example.com,UPS,UPS Ground,1Z999AA10123410499,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-11-07T12:00:00Z,2026-11-07T14:00:00Z,16.0,12.0,10.0,12.5,,US-CA-ONTARIO,2026-11-08,Delivered,4\nSB-88499,10500,Customer 10500,buyer10500@example.com,UPS,UPS Ground,1Z999AA10123410500,SB-ITEM-5,HydraPeak Electrolyte Tub,3,3,2026-11-08T12:00:00Z,2026-11-08T14:00:00Z,12.0,10.0,7.0,3.4,,US-TX-GRAPEVINE,2026-11-14,Delivered,4\nSB-88999,10899,Mia Grant,credited@example.com,UPS,UPS Ground,1Z999AA1088999,SB-ITEM-1,HydraPeak Tub,2,2,2026-11-05T10:00:00Z,2026-11-05T12:00:00Z,12.0,9.0,6.0,2.4,,US-IL-CICERO,2026-11-09,Delivered,4\nSB-90501,10501,Alice Vance,dup@example.com,UPS,UPS Ground,1Z999AA1090501,SB-ITEM-1,HydraPeak Tub,2,2,2026-11-06T13:00:00Z,2026-11-06T15:00:00Z,12.0,10.0,6.0,2.4,,US-IL-CICERO,2026-11-11,Delivered,4\nSB-90502,10502,Bob Stone,offpeak@example.com,UPS,UPS Ground Residential,1Z999AA1090502,SB-ITEM-2,Insulated Steel Shaker,1,1,2026-10-18T11:00:00Z,2026-10-18T13:00:00Z,10.0,8.0,6.0,1.5,,US-PA-BETHLEHEM,2026-10-22,Delivered,4\nSB-90503,10503,Cara Diaz,falseahs@example.com,FedEx,FedEx Ground,0007489990503,SB-ITEM-1,HydraPeak Tub,2,2,2026-11-07T09:00:00Z,2026-11-07T11:30:00Z,14.0,10.0,8.0,4.2,,US-CA-ONTARIO,2026-11-12,Delivered,5\nSB-90504,10504,Dan Park,doublelps@example.com,UPS,UPS Ground,1Z999AA1090504,SB-ITEM-4,12-Pack Recovery Case,3,3,2026-11-07T14:00:00Z,2026-11-07T16:30:00Z,98.0,20.0,18.0,42.0,,US-TX-GRAPEVINE,2026-11-12,Delivered,5\nSB-90505,10505,Eva Lin,cancel@example.com,UPS,UPS Ground,1Z999AA1090505,SB-ITEM-1,HydraPeak Tub,1,2,2026-11-08T12:30:00Z,2026-11-08T14:00:00Z,12.0,9.0,6.0,2.9,,US-IL-CICERO,,Label Created,0\nSB-90505,10505,Eva Lin,cancel@example.com,UPS,UPS Ground,1Z999AA1090505,SB-ITEM-2,Insulated Steel Shaker,1,2,2026-11-08T12:30:00Z,2026-11-08T14:00:00Z,12.0,9.0,6.0,2.9,,US-IL-CICERO,,Label Created,0\nSB-90506,10506,Frank Wu,kit@example.com,USPS,USPS Ground Advantage,940011189922390506,SB-ITEM-3,Pre-Assembled Starter Kit,1,1,2026-11-09T10:00:00Z,2026-11-09T12:00:00Z,13.0,11.0,7.0,2.2,,US-IL-CICERO,2026-11-13,Delivered,4\nSB-90507,10507,Grace Ho,nct@example.com,UPS,UPS Ground,1Z999AA1090507,SB-ITEM-1,HydraPeak Tub,1,1,2026-10-26T09:00:00Z,2026-10-26T11:00:00Z,10.0,8.0,5.0,1.4,,US-PA-BETHLEHEM,,Awaiting Carrier Scan,0\nSB-90508,10508,Hank Cole,lit@example.com,FedEx,FedEx Ground,0007489990508,SB-ITEM-4,12-Pack Recovery Case,1,1,2026-10-15T10:00:00Z,2026-10-15T12:00:00Z,16.0,12.0,10.0,12.5,,US-CA-ONTARIO,,In Transit,2\nSB-90509,10509,Res Customer 0,rescliff0@example.com,USPS,UPS/FedEx Sub-1lb Residential,940011189922390510,SB-ITEM-1,HydraPeak Tub,1,1,2026-11-10T10:00:00Z,2026-11-10T12:00:00Z,9.0,7.0,5.0,,15.2,US-IL-CICERO,2026-11-13,Delivered,4\nSB-90510,10510,Res Customer 1,rescliff1@example.com,USPS,UPS/FedEx Sub-1lb Residential,940011189922390511,SB-ITEM-1,HydraPeak Tub,1,1,2026-11-10T10:00:00Z,2026-11-10T12:00:00Z,9.0,7.0,5.0,,15.4,US-IL-CICERO,2026-11-13,Delivered,4\nSB-90511,10511,Res Customer 2,rescliff2@example.com,USPS,UPS/FedEx Sub-1lb Residential,940011189922390512,SB-ITEM-1,HydraPeak Tub,1,1,2026-11-10T10:00:00Z,2026-11-10T12:00:00Z,9.0,7.0,5.0,,15.5,US-IL-CICERO,2026-11-13,Delivered,4\nSB-90512,10512,Res Customer 3,rescliff3@example.com,USPS,UPS/FedEx Sub-1lb Residential,940011189922390513,SB-ITEM-1,HydraPeak Tub,1,1,2026-11-10T10:00:00Z,2026-11-10T12:00:00Z,9.0,7.0,5.0,,15.7,US-IL-CICERO,2026-11-13,Delivered,4\nSB-90513,10513,Res Customer 4,rescliff4@example.com,USPS,UPS/FedEx Sub-1lb Residential,940011189922390514,SB-ITEM-1,HydraPeak Tub,1,1,2026-11-10T10:00:00Z,2026-11-10T12:00:00Z,9.0,7.0,5.0,,15.8,US-IL-CICERO,2026-11-13,Delivered,4\n","shopifyOrders":"Name,Email,Financial Status,Canceled at,Lineitem quantity,Lineitem SKU,Lineitem price,Shipping Name,Shipping Address1,Shipping Phone\n#10001,buyer10001@example.com,paid,,2,HP-CASE-12,78.00,Customer 10001,10001 Oak Blvd,555-0199\n#10002,buyer10002@example.com,paid,,2,HP-TUB-30,39.00,Customer 10002,10002 Oak Blvd,555-0199\n#10003,buyer10003@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10003,10003 Oak Blvd,555-0199\n#10004,buyer10004@example.com,paid,,1,HP-CASE-12,78.00,Customer 10004,10004 Oak Blvd,555-0199\n#10005,buyer10005@example.com,paid,,3,HP-TUB-30,39.00,Customer 10005,10005 Oak Blvd,555-0199\n#10006,buyer10006@example.com,paid,,2,HP-CASE-12,78.00,Customer 10006,10006 Oak Blvd,555-0199\n#10007,buyer10007@example.com,paid,,2,HP-TUB-30,39.00,Customer 10007,10007 Oak Blvd,555-0199\n#10008,buyer10008@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10008,10008 Oak Blvd,555-0199\n#10009,buyer10009@example.com,paid,,1,HP-CASE-12,78.00,Customer 10009,10009 Oak Blvd,555-0199\n#10010,buyer10010@example.com,paid,,3,HP-TUB-30,39.00,Customer 10010,10010 Oak Blvd,555-0199\n#10011,buyer10011@example.com,paid,,2,HP-CASE-12,78.00,Customer 10011,10011 Oak Blvd,555-0199\n#10012,buyer10012@example.com,paid,,2,HP-TUB-30,39.00,Customer 10012,10012 Oak Blvd,555-0199\n#10013,buyer10013@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10013,10013 Oak Blvd,555-0199\n#10014,buyer10014@example.com,paid,,1,HP-CASE-12,78.00,Customer 10014,10014 Oak Blvd,555-0199\n#10015,buyer10015@example.com,paid,,3,HP-TUB-30,39.00,Customer 10015,10015 Oak Blvd,555-0199\n#10016,buyer10016@example.com,paid,,2,HP-CASE-12,78.00,Customer 10016,10016 Oak Blvd,555-0199\n#10017,buyer10017@example.com,paid,,2,HP-TUB-30,39.00,Customer 10017,10017 Oak Blvd,555-0199\n#10018,buyer10018@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10018,10018 Oak Blvd,555-0199\n#10019,buyer10019@example.com,paid,,1,HP-CASE-12,78.00,Customer 10019,10019 Oak Blvd,555-0199\n#10020,buyer10020@example.com,paid,,3,HP-TUB-30,39.00,Customer 10020,10020 Oak Blvd,555-0199\n#10021,buyer10021@example.com,paid,,2,HP-CASE-12,78.00,Customer 10021,10021 Oak Blvd,555-0199\n#10022,buyer10022@example.com,paid,,2,HP-TUB-30,39.00,Customer 10022,10022 Oak Blvd,555-0199\n#10023,buyer10023@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10023,10023 Oak Blvd,555-0199\n#10024,buyer10024@example.com,paid,,1,HP-CASE-12,78.00,Customer 10024,10024 Oak Blvd,555-0199\n#10025,buyer10025@example.com,paid,,3,HP-TUB-30,39.00,Customer 10025,10025 Oak Blvd,555-0199\n#10026,buyer10026@example.com,paid,,2,HP-CASE-12,78.00,Customer 10026,10026 Oak Blvd,555-0199\n#10027,buyer10027@example.com,paid,,2,HP-TUB-30,39.00,Customer 10027,10027 Oak Blvd,555-0199\n#10028,buyer10028@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10028,10028 Oak Blvd,555-0199\n#10029,buyer10029@example.com,paid,,1,HP-CASE-12,78.00,Customer 10029,10029 Oak Blvd,555-0199\n#10030,buyer10030@example.com,paid,,3,HP-TUB-30,39.00,Customer 10030,10030 Oak Blvd,555-0199\n#10031,buyer10031@example.com,paid,,2,HP-CASE-12,78.00,Customer 10031,10031 Oak Blvd,555-0199\n#10032,buyer10032@example.com,paid,,2,HP-TUB-30,39.00,Customer 10032,10032 Oak Blvd,555-0199\n#10033,buyer10033@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10033,10033 Oak Blvd,555-0199\n#10034,buyer10034@example.com,paid,,1,HP-CASE-12,78.00,Customer 10034,10034 Oak Blvd,555-0199\n#10035,buyer10035@example.com,paid,,3,HP-TUB-30,39.00,Customer 10035,10035 Oak Blvd,555-0199\n#10036,buyer10036@example.com,paid,,2,HP-CASE-12,78.00,Customer 10036,10036 Oak Blvd,555-0199\n#10037,buyer10037@example.com,paid,,2,HP-TUB-30,39.00,Customer 10037,10037 Oak Blvd,555-0199\n#10038,buyer10038@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10038,10038 Oak Blvd,555-0199\n#10039,buyer10039@example.com,paid,,1,HP-CASE-12,78.00,Customer 10039,10039 Oak Blvd,555-0199\n#10040,buyer10040@example.com,paid,,3,HP-TUB-30,39.00,Customer 10040,10040 Oak Blvd,555-0199\n#10041,buyer10041@example.com,paid,,2,HP-CASE-12,78.00,Customer 10041,10041 Oak Blvd,555-0199\n#10042,buyer10042@example.com,paid,,2,HP-TUB-30,39.00,Customer 10042,10042 Oak Blvd,555-0199\n#10043,buyer10043@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10043,10043 Oak Blvd,555-0199\n#10044,buyer10044@example.com,paid,,1,HP-CASE-12,78.00,Customer 10044,10044 Oak Blvd,555-0199\n#10045,buyer10045@example.com,paid,,3,HP-TUB-30,39.00,Customer 10045,10045 Oak Blvd,555-0199\n#10046,buyer10046@example.com,paid,,2,HP-CASE-12,78.00,Customer 10046,10046 Oak Blvd,555-0199\n#10047,buyer10047@example.com,paid,,2,HP-TUB-30,39.00,Customer 10047,10047 Oak Blvd,555-0199\n#10048,buyer10048@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10048,10048 Oak Blvd,555-0199\n#10049,buyer10049@example.com,paid,,1,HP-CASE-12,78.00,Customer 10049,10049 Oak Blvd,555-0199\n#10050,buyer10050@example.com,paid,,3,HP-TUB-30,39.00,Customer 10050,10050 Oak Blvd,555-0199\n#10051,buyer10051@example.com,paid,,2,HP-CASE-12,78.00,Customer 10051,10051 Oak Blvd,555-0199\n#10052,buyer10052@example.com,paid,,2,HP-TUB-30,39.00,Customer 10052,10052 Oak Blvd,555-0199\n#10053,buyer10053@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10053,10053 Oak Blvd,555-0199\n#10054,buyer10054@example.com,paid,,1,HP-CASE-12,78.00,Customer 10054,10054 Oak Blvd,555-0199\n#10055,buyer10055@example.com,paid,,3,HP-TUB-30,39.00,Customer 10055,10055 Oak Blvd,555-0199\n#10056,buyer10056@example.com,paid,,2,HP-CASE-12,78.00,Customer 10056,10056 Oak Blvd,555-0199\n#10057,buyer10057@example.com,paid,,2,HP-TUB-30,39.00,Customer 10057,10057 Oak Blvd,555-0199\n#10058,buyer10058@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10058,10058 Oak Blvd,555-0199\n#10059,buyer10059@example.com,paid,,1,HP-CASE-12,78.00,Customer 10059,10059 Oak Blvd,555-0199\n#10060,buyer10060@example.com,paid,,3,HP-TUB-30,39.00,Customer 10060,10060 Oak Blvd,555-0199\n#10061,buyer10061@example.com,paid,,2,HP-CASE-12,78.00,Customer 10061,10061 Oak Blvd,555-0199\n#10062,buyer10062@example.com,paid,,2,HP-TUB-30,39.00,Customer 10062,10062 Oak Blvd,555-0199\n#10063,buyer10063@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10063,10063 Oak Blvd,555-0199\n#10064,buyer10064@example.com,paid,,1,HP-CASE-12,78.00,Customer 10064,10064 Oak Blvd,555-0199\n#10065,buyer10065@example.com,paid,,3,HP-TUB-30,39.00,Customer 10065,10065 Oak Blvd,555-0199\n#10066,buyer10066@example.com,paid,,2,HP-CASE-12,78.00,Customer 10066,10066 Oak Blvd,555-0199\n#10067,buyer10067@example.com,paid,,2,HP-TUB-30,39.00,Customer 10067,10067 Oak Blvd,555-0199\n#10068,buyer10068@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10068,10068 Oak Blvd,555-0199\n#10069,buyer10069@example.com,paid,,1,HP-CASE-12,78.00,Customer 10069,10069 Oak Blvd,555-0199\n#10070,buyer10070@example.com,paid,,3,HP-TUB-30,39.00,Customer 10070,10070 Oak Blvd,555-0199\n#10071,buyer10071@example.com,paid,,2,HP-CASE-12,78.00,Customer 10071,10071 Oak Blvd,555-0199\n#10072,buyer10072@example.com,paid,,2,HP-TUB-30,39.00,Customer 10072,10072 Oak Blvd,555-0199\n#10073,buyer10073@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10073,10073 Oak Blvd,555-0199\n#10074,buyer10074@example.com,paid,,1,HP-CASE-12,78.00,Customer 10074,10074 Oak Blvd,555-0199\n#10075,buyer10075@example.com,paid,,3,HP-TUB-30,39.00,Customer 10075,10075 Oak Blvd,555-0199\n#10076,buyer10076@example.com,paid,,2,HP-CASE-12,78.00,Customer 10076,10076 Oak Blvd,555-0199\n#10077,buyer10077@example.com,paid,,2,HP-TUB-30,39.00,Customer 10077,10077 Oak Blvd,555-0199\n#10078,buyer10078@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10078,10078 Oak Blvd,555-0199\n#10079,buyer10079@example.com,paid,,1,HP-CASE-12,78.00,Customer 10079,10079 Oak Blvd,555-0199\n#10080,buyer10080@example.com,paid,,3,HP-TUB-30,39.00,Customer 10080,10080 Oak Blvd,555-0199\n#10081,buyer10081@example.com,paid,,2,HP-CASE-12,78.00,Customer 10081,10081 Oak Blvd,555-0199\n#10082,buyer10082@example.com,paid,,2,HP-TUB-30,39.00,Customer 10082,10082 Oak Blvd,555-0199\n#10083,buyer10083@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10083,10083 Oak Blvd,555-0199\n#10084,buyer10084@example.com,paid,,1,HP-CASE-12,78.00,Customer 10084,10084 Oak Blvd,555-0199\n#10085,buyer10085@example.com,paid,,3,HP-TUB-30,39.00,Customer 10085,10085 Oak Blvd,555-0199\n#10086,buyer10086@example.com,paid,,2,HP-CASE-12,78.00,Customer 10086,10086 Oak Blvd,555-0199\n#10087,buyer10087@example.com,paid,,2,HP-TUB-30,39.00,Customer 10087,10087 Oak Blvd,555-0199\n#10088,buyer10088@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10088,10088 Oak Blvd,555-0199\n#10089,buyer10089@example.com,paid,,1,HP-CASE-12,78.00,Customer 10089,10089 Oak Blvd,555-0199\n#10090,buyer10090@example.com,paid,,3,HP-TUB-30,39.00,Customer 10090,10090 Oak Blvd,555-0199\n#10091,buyer10091@example.com,paid,,2,HP-CASE-12,78.00,Customer 10091,10091 Oak Blvd,555-0199\n#10092,buyer10092@example.com,paid,,2,HP-TUB-30,39.00,Customer 10092,10092 Oak Blvd,555-0199\n#10093,buyer10093@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10093,10093 Oak Blvd,555-0199\n#10094,buyer10094@example.com,paid,,1,HP-CASE-12,78.00,Customer 10094,10094 Oak Blvd,555-0199\n#10095,buyer10095@example.com,paid,,3,HP-TUB-30,39.00,Customer 10095,10095 Oak Blvd,555-0199\n#10096,buyer10096@example.com,paid,,2,HP-CASE-12,78.00,Customer 10096,10096 Oak Blvd,555-0199\n#10097,buyer10097@example.com,paid,,2,HP-TUB-30,39.00,Customer 10097,10097 Oak Blvd,555-0199\n#10098,buyer10098@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10098,10098 Oak Blvd,555-0199\n#10099,buyer10099@example.com,paid,,1,HP-CASE-12,78.00,Customer 10099,10099 Oak Blvd,555-0199\n#10100,buyer10100@example.com,paid,,3,HP-TUB-30,39.00,Customer 10100,10100 Oak Blvd,555-0199\n#10101,buyer10101@example.com,paid,,2,HP-CASE-12,78.00,Customer 10101,10101 Oak Blvd,555-0199\n#10102,buyer10102@example.com,paid,,2,HP-TUB-30,39.00,Customer 10102,10102 Oak Blvd,555-0199\n#10103,buyer10103@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10103,10103 Oak Blvd,555-0199\n#10104,buyer10104@example.com,paid,,1,HP-CASE-12,78.00,Customer 10104,10104 Oak Blvd,555-0199\n#10105,buyer10105@example.com,paid,,3,HP-TUB-30,39.00,Customer 10105,10105 Oak Blvd,555-0199\n#10106,buyer10106@example.com,paid,,2,HP-CASE-12,78.00,Customer 10106,10106 Oak Blvd,555-0199\n#10107,buyer10107@example.com,paid,,2,HP-TUB-30,39.00,Customer 10107,10107 Oak Blvd,555-0199\n#10108,buyer10108@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10108,10108 Oak Blvd,555-0199\n#10109,buyer10109@example.com,paid,,1,HP-CASE-12,78.00,Customer 10109,10109 Oak Blvd,555-0199\n#10110,buyer10110@example.com,paid,,3,HP-TUB-30,39.00,Customer 10110,10110 Oak Blvd,555-0199\n#10111,buyer10111@example.com,paid,,2,HP-CASE-12,78.00,Customer 10111,10111 Oak Blvd,555-0199\n#10112,buyer10112@example.com,paid,,2,HP-TUB-30,39.00,Customer 10112,10112 Oak Blvd,555-0199\n#10113,buyer10113@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10113,10113 Oak Blvd,555-0199\n#10114,buyer10114@example.com,paid,,1,HP-CASE-12,78.00,Customer 10114,10114 Oak Blvd,555-0199\n#10115,buyer10115@example.com,paid,,3,HP-TUB-30,39.00,Customer 10115,10115 Oak Blvd,555-0199\n#10116,buyer10116@example.com,paid,,2,HP-CASE-12,78.00,Customer 10116,10116 Oak Blvd,555-0199\n#10117,buyer10117@example.com,paid,,2,HP-TUB-30,39.00,Customer 10117,10117 Oak Blvd,555-0199\n#10118,buyer10118@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10118,10118 Oak Blvd,555-0199\n#10119,buyer10119@example.com,paid,,1,HP-CASE-12,78.00,Customer 10119,10119 Oak Blvd,555-0199\n#10120,buyer10120@example.com,paid,,3,HP-TUB-30,39.00,Customer 10120,10120 Oak Blvd,555-0199\n#10121,buyer10121@example.com,paid,,2,HP-CASE-12,78.00,Customer 10121,10121 Oak Blvd,555-0199\n#10122,buyer10122@example.com,paid,,2,HP-TUB-30,39.00,Customer 10122,10122 Oak Blvd,555-0199\n#10123,buyer10123@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10123,10123 Oak Blvd,555-0199\n#10124,buyer10124@example.com,paid,,1,HP-CASE-12,78.00,Customer 10124,10124 Oak Blvd,555-0199\n#10125,buyer10125@example.com,paid,,3,HP-TUB-30,39.00,Customer 10125,10125 Oak Blvd,555-0199\n#10126,buyer10126@example.com,paid,,2,HP-CASE-12,78.00,Customer 10126,10126 Oak Blvd,555-0199\n#10127,buyer10127@example.com,paid,,2,HP-TUB-30,39.00,Customer 10127,10127 Oak Blvd,555-0199\n#10128,buyer10128@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10128,10128 Oak Blvd,555-0199\n#10129,buyer10129@example.com,paid,,1,HP-CASE-12,78.00,Customer 10129,10129 Oak Blvd,555-0199\n#10130,buyer10130@example.com,paid,,3,HP-TUB-30,39.00,Customer 10130,10130 Oak Blvd,555-0199\n#10131,buyer10131@example.com,paid,,2,HP-CASE-12,78.00,Customer 10131,10131 Oak Blvd,555-0199\n#10132,buyer10132@example.com,paid,,2,HP-TUB-30,39.00,Customer 10132,10132 Oak Blvd,555-0199\n#10133,buyer10133@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10133,10133 Oak Blvd,555-0199\n#10134,buyer10134@example.com,paid,,1,HP-CASE-12,78.00,Customer 10134,10134 Oak Blvd,555-0199\n#10135,buyer10135@example.com,paid,,3,HP-TUB-30,39.00,Customer 10135,10135 Oak Blvd,555-0199\n#10136,buyer10136@example.com,paid,,2,HP-CASE-12,78.00,Customer 10136,10136 Oak Blvd,555-0199\n#10137,buyer10137@example.com,paid,,2,HP-TUB-30,39.00,Customer 10137,10137 Oak Blvd,555-0199\n#10138,buyer10138@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10138,10138 Oak Blvd,555-0199\n#10139,buyer10139@example.com,paid,,1,HP-CASE-12,78.00,Customer 10139,10139 Oak Blvd,555-0199\n#10140,buyer10140@example.com,paid,,3,HP-TUB-30,39.00,Customer 10140,10140 Oak Blvd,555-0199\n#10141,buyer10141@example.com,paid,,2,HP-CASE-12,78.00,Customer 10141,10141 Oak Blvd,555-0199\n#10142,buyer10142@example.com,paid,,2,HP-TUB-30,39.00,Customer 10142,10142 Oak Blvd,555-0199\n#10143,buyer10143@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10143,10143 Oak Blvd,555-0199\n#10144,buyer10144@example.com,paid,,1,HP-CASE-12,78.00,Customer 10144,10144 Oak Blvd,555-0199\n#10145,buyer10145@example.com,paid,,3,HP-TUB-30,39.00,Customer 10145,10145 Oak Blvd,555-0199\n#10146,buyer10146@example.com,paid,,2,HP-CASE-12,78.00,Customer 10146,10146 Oak Blvd,555-0199\n#10147,buyer10147@example.com,paid,,2,HP-TUB-30,39.00,Customer 10147,10147 Oak Blvd,555-0199\n#10148,buyer10148@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10148,10148 Oak Blvd,555-0199\n#10149,buyer10149@example.com,paid,,1,HP-CASE-12,78.00,Customer 10149,10149 Oak Blvd,555-0199\n#10150,buyer10150@example.com,paid,,3,HP-TUB-30,39.00,Customer 10150,10150 Oak Blvd,555-0199\n#10151,buyer10151@example.com,paid,,2,HP-CASE-12,78.00,Customer 10151,10151 Oak Blvd,555-0199\n#10152,buyer10152@example.com,paid,,2,HP-TUB-30,39.00,Customer 10152,10152 Oak Blvd,555-0199\n#10153,buyer10153@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10153,10153 Oak Blvd,555-0199\n#10154,buyer10154@example.com,paid,,1,HP-CASE-12,78.00,Customer 10154,10154 Oak Blvd,555-0199\n#10155,buyer10155@example.com,paid,,3,HP-TUB-30,39.00,Customer 10155,10155 Oak Blvd,555-0199\n#10156,buyer10156@example.com,paid,,2,HP-CASE-12,78.00,Customer 10156,10156 Oak Blvd,555-0199\n#10157,buyer10157@example.com,paid,,2,HP-TUB-30,39.00,Customer 10157,10157 Oak Blvd,555-0199\n#10158,buyer10158@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10158,10158 Oak Blvd,555-0199\n#10159,buyer10159@example.com,paid,,1,HP-CASE-12,78.00,Customer 10159,10159 Oak Blvd,555-0199\n#10160,buyer10160@example.com,paid,,3,HP-TUB-30,39.00,Customer 10160,10160 Oak Blvd,555-0199\n#10161,buyer10161@example.com,paid,,2,HP-CASE-12,78.00,Customer 10161,10161 Oak Blvd,555-0199\n#10162,buyer10162@example.com,paid,,2,HP-TUB-30,39.00,Customer 10162,10162 Oak Blvd,555-0199\n#10163,buyer10163@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10163,10163 Oak Blvd,555-0199\n#10164,buyer10164@example.com,paid,,1,HP-CASE-12,78.00,Customer 10164,10164 Oak Blvd,555-0199\n#10165,buyer10165@example.com,paid,,3,HP-TUB-30,39.00,Customer 10165,10165 Oak Blvd,555-0199\n#10166,buyer10166@example.com,paid,,2,HP-CASE-12,78.00,Customer 10166,10166 Oak Blvd,555-0199\n#10167,buyer10167@example.com,paid,,2,HP-TUB-30,39.00,Customer 10167,10167 Oak Blvd,555-0199\n#10168,buyer10168@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10168,10168 Oak Blvd,555-0199\n#10169,buyer10169@example.com,paid,,1,HP-CASE-12,78.00,Customer 10169,10169 Oak Blvd,555-0199\n#10170,buyer10170@example.com,paid,,3,HP-TUB-30,39.00,Customer 10170,10170 Oak Blvd,555-0199\n#10171,buyer10171@example.com,paid,,2,HP-CASE-12,78.00,Customer 10171,10171 Oak Blvd,555-0199\n#10172,buyer10172@example.com,paid,,2,HP-TUB-30,39.00,Customer 10172,10172 Oak Blvd,555-0199\n#10173,buyer10173@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10173,10173 Oak Blvd,555-0199\n#10174,buyer10174@example.com,paid,,1,HP-CASE-12,78.00,Customer 10174,10174 Oak Blvd,555-0199\n#10175,buyer10175@example.com,paid,,3,HP-TUB-30,39.00,Customer 10175,10175 Oak Blvd,555-0199\n#10176,buyer10176@example.com,paid,,2,HP-CASE-12,78.00,Customer 10176,10176 Oak Blvd,555-0199\n#10177,buyer10177@example.com,paid,,2,HP-TUB-30,39.00,Customer 10177,10177 Oak Blvd,555-0199\n#10178,buyer10178@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10178,10178 Oak Blvd,555-0199\n#10179,buyer10179@example.com,paid,,1,HP-CASE-12,78.00,Customer 10179,10179 Oak Blvd,555-0199\n#10180,buyer10180@example.com,paid,,3,HP-TUB-30,39.00,Customer 10180,10180 Oak Blvd,555-0199\n#10181,buyer10181@example.com,paid,,2,HP-CASE-12,78.00,Customer 10181,10181 Oak Blvd,555-0199\n#10182,buyer10182@example.com,paid,,2,HP-TUB-30,39.00,Customer 10182,10182 Oak Blvd,555-0199\n#10183,buyer10183@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10183,10183 Oak Blvd,555-0199\n#10184,buyer10184@example.com,paid,,1,HP-CASE-12,78.00,Customer 10184,10184 Oak Blvd,555-0199\n#10185,buyer10185@example.com,paid,,3,HP-TUB-30,39.00,Customer 10185,10185 Oak Blvd,555-0199\n#10186,buyer10186@example.com,paid,,2,HP-CASE-12,78.00,Customer 10186,10186 Oak Blvd,555-0199\n#10187,buyer10187@example.com,paid,,2,HP-TUB-30,39.00,Customer 10187,10187 Oak Blvd,555-0199\n#10188,buyer10188@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10188,10188 Oak Blvd,555-0199\n#10189,buyer10189@example.com,paid,,1,HP-CASE-12,78.00,Customer 10189,10189 Oak Blvd,555-0199\n#10190,buyer10190@example.com,paid,,3,HP-TUB-30,39.00,Customer 10190,10190 Oak Blvd,555-0199\n#10191,buyer10191@example.com,paid,,2,HP-CASE-12,78.00,Customer 10191,10191 Oak Blvd,555-0199\n#10192,buyer10192@example.com,paid,,2,HP-TUB-30,39.00,Customer 10192,10192 Oak Blvd,555-0199\n#10193,buyer10193@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10193,10193 Oak Blvd,555-0199\n#10194,buyer10194@example.com,paid,,1,HP-CASE-12,78.00,Customer 10194,10194 Oak Blvd,555-0199\n#10195,buyer10195@example.com,paid,,3,HP-TUB-30,39.00,Customer 10195,10195 Oak Blvd,555-0199\n#10196,buyer10196@example.com,paid,,2,HP-CASE-12,78.00,Customer 10196,10196 Oak Blvd,555-0199\n#10197,buyer10197@example.com,paid,,2,HP-TUB-30,39.00,Customer 10197,10197 Oak Blvd,555-0199\n#10198,buyer10198@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10198,10198 Oak Blvd,555-0199\n#10199,buyer10199@example.com,paid,,1,HP-CASE-12,78.00,Customer 10199,10199 Oak Blvd,555-0199\n#10200,buyer10200@example.com,paid,,3,HP-TUB-30,39.00,Customer 10200,10200 Oak Blvd,555-0199\n#10201,buyer10201@example.com,paid,,2,HP-CASE-12,78.00,Customer 10201,10201 Oak Blvd,555-0199\n#10202,buyer10202@example.com,paid,,2,HP-TUB-30,39.00,Customer 10202,10202 Oak Blvd,555-0199\n#10203,buyer10203@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10203,10203 Oak Blvd,555-0199\n#10204,buyer10204@example.com,paid,,1,HP-CASE-12,78.00,Customer 10204,10204 Oak Blvd,555-0199\n#10205,buyer10205@example.com,paid,,3,HP-TUB-30,39.00,Customer 10205,10205 Oak Blvd,555-0199\n#10206,buyer10206@example.com,paid,,2,HP-CASE-12,78.00,Customer 10206,10206 Oak Blvd,555-0199\n#10207,buyer10207@example.com,paid,,2,HP-TUB-30,39.00,Customer 10207,10207 Oak Blvd,555-0199\n#10208,buyer10208@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10208,10208 Oak Blvd,555-0199\n#10209,buyer10209@example.com,paid,,1,HP-CASE-12,78.00,Customer 10209,10209 Oak Blvd,555-0199\n#10210,buyer10210@example.com,paid,,3,HP-TUB-30,39.00,Customer 10210,10210 Oak Blvd,555-0199\n#10211,buyer10211@example.com,paid,,2,HP-CASE-12,78.00,Customer 10211,10211 Oak Blvd,555-0199\n#10212,buyer10212@example.com,paid,,2,HP-TUB-30,39.00,Customer 10212,10212 Oak Blvd,555-0199\n#10213,buyer10213@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10213,10213 Oak Blvd,555-0199\n#10214,buyer10214@example.com,paid,,1,HP-CASE-12,78.00,Customer 10214,10214 Oak Blvd,555-0199\n#10215,buyer10215@example.com,paid,,3,HP-TUB-30,39.00,Customer 10215,10215 Oak Blvd,555-0199\n#10216,buyer10216@example.com,paid,,2,HP-CASE-12,78.00,Customer 10216,10216 Oak Blvd,555-0199\n#10217,buyer10217@example.com,paid,,2,HP-TUB-30,39.00,Customer 10217,10217 Oak Blvd,555-0199\n#10218,buyer10218@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10218,10218 Oak Blvd,555-0199\n#10219,buyer10219@example.com,paid,,1,HP-CASE-12,78.00,Customer 10219,10219 Oak Blvd,555-0199\n#10220,buyer10220@example.com,paid,,3,HP-TUB-30,39.00,Customer 10220,10220 Oak Blvd,555-0199\n#10221,buyer10221@example.com,paid,,2,HP-CASE-12,78.00,Customer 10221,10221 Oak Blvd,555-0199\n#10222,buyer10222@example.com,paid,,2,HP-TUB-30,39.00,Customer 10222,10222 Oak Blvd,555-0199\n#10223,buyer10223@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10223,10223 Oak Blvd,555-0199\n#10224,buyer10224@example.com,paid,,1,HP-CASE-12,78.00,Customer 10224,10224 Oak Blvd,555-0199\n#10225,buyer10225@example.com,paid,,3,HP-TUB-30,39.00,Customer 10225,10225 Oak Blvd,555-0199\n#10226,buyer10226@example.com,paid,,2,HP-CASE-12,78.00,Customer 10226,10226 Oak Blvd,555-0199\n#10227,buyer10227@example.com,paid,,2,HP-TUB-30,39.00,Customer 10227,10227 Oak Blvd,555-0199\n#10228,buyer10228@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10228,10228 Oak Blvd,555-0199\n#10229,buyer10229@example.com,paid,,1,HP-CASE-12,78.00,Customer 10229,10229 Oak Blvd,555-0199\n#10230,buyer10230@example.com,paid,,3,HP-TUB-30,39.00,Customer 10230,10230 Oak Blvd,555-0199\n#10231,buyer10231@example.com,paid,,2,HP-CASE-12,78.00,Customer 10231,10231 Oak Blvd,555-0199\n#10232,buyer10232@example.com,paid,,2,HP-TUB-30,39.00,Customer 10232,10232 Oak Blvd,555-0199\n#10233,buyer10233@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10233,10233 Oak Blvd,555-0199\n#10234,buyer10234@example.com,paid,,1,HP-CASE-12,78.00,Customer 10234,10234 Oak Blvd,555-0199\n#10235,buyer10235@example.com,paid,,3,HP-TUB-30,39.00,Customer 10235,10235 Oak Blvd,555-0199\n#10236,buyer10236@example.com,paid,,2,HP-CASE-12,78.00,Customer 10236,10236 Oak Blvd,555-0199\n#10237,buyer10237@example.com,paid,,2,HP-TUB-30,39.00,Customer 10237,10237 Oak Blvd,555-0199\n#10238,buyer10238@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10238,10238 Oak Blvd,555-0199\n#10239,buyer10239@example.com,paid,,1,HP-CASE-12,78.00,Customer 10239,10239 Oak Blvd,555-0199\n#10240,buyer10240@example.com,paid,,3,HP-TUB-30,39.00,Customer 10240,10240 Oak Blvd,555-0199\n#10241,buyer10241@example.com,paid,,2,HP-CASE-12,78.00,Customer 10241,10241 Oak Blvd,555-0199\n#10242,buyer10242@example.com,paid,,2,HP-TUB-30,39.00,Customer 10242,10242 Oak Blvd,555-0199\n#10243,buyer10243@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10243,10243 Oak Blvd,555-0199\n#10244,buyer10244@example.com,paid,,1,HP-CASE-12,78.00,Customer 10244,10244 Oak Blvd,555-0199\n#10245,buyer10245@example.com,paid,,3,HP-TUB-30,39.00,Customer 10245,10245 Oak Blvd,555-0199\n#10246,buyer10246@example.com,paid,,2,HP-CASE-12,78.00,Customer 10246,10246 Oak Blvd,555-0199\n#10247,buyer10247@example.com,paid,,2,HP-TUB-30,39.00,Customer 10247,10247 Oak Blvd,555-0199\n#10248,buyer10248@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10248,10248 Oak Blvd,555-0199\n#10249,buyer10249@example.com,paid,,1,HP-CASE-12,78.00,Customer 10249,10249 Oak Blvd,555-0199\n#10250,buyer10250@example.com,paid,,3,HP-TUB-30,39.00,Customer 10250,10250 Oak Blvd,555-0199\n#10251,buyer10251@example.com,paid,,2,HP-CASE-12,78.00,Customer 10251,10251 Oak Blvd,555-0199\n#10252,buyer10252@example.com,paid,,2,HP-TUB-30,39.00,Customer 10252,10252 Oak Blvd,555-0199\n#10253,buyer10253@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10253,10253 Oak Blvd,555-0199\n#10254,buyer10254@example.com,paid,,1,HP-CASE-12,78.00,Customer 10254,10254 Oak Blvd,555-0199\n#10255,buyer10255@example.com,paid,,3,HP-TUB-30,39.00,Customer 10255,10255 Oak Blvd,555-0199\n#10256,buyer10256@example.com,paid,,2,HP-CASE-12,78.00,Customer 10256,10256 Oak Blvd,555-0199\n#10257,buyer10257@example.com,paid,,2,HP-TUB-30,39.00,Customer 10257,10257 Oak Blvd,555-0199\n#10258,buyer10258@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10258,10258 Oak Blvd,555-0199\n#10259,buyer10259@example.com,paid,,1,HP-CASE-12,78.00,Customer 10259,10259 Oak Blvd,555-0199\n#10260,buyer10260@example.com,paid,,3,HP-TUB-30,39.00,Customer 10260,10260 Oak Blvd,555-0199\n#10261,buyer10261@example.com,paid,,2,HP-CASE-12,78.00,Customer 10261,10261 Oak Blvd,555-0199\n#10262,buyer10262@example.com,paid,,2,HP-TUB-30,39.00,Customer 10262,10262 Oak Blvd,555-0199\n#10263,buyer10263@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10263,10263 Oak Blvd,555-0199\n#10264,buyer10264@example.com,paid,,1,HP-CASE-12,78.00,Customer 10264,10264 Oak Blvd,555-0199\n#10265,buyer10265@example.com,paid,,3,HP-TUB-30,39.00,Customer 10265,10265 Oak Blvd,555-0199\n#10266,buyer10266@example.com,paid,,2,HP-CASE-12,78.00,Customer 10266,10266 Oak Blvd,555-0199\n#10267,buyer10267@example.com,paid,,2,HP-TUB-30,39.00,Customer 10267,10267 Oak Blvd,555-0199\n#10268,buyer10268@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10268,10268 Oak Blvd,555-0199\n#10269,buyer10269@example.com,paid,,1,HP-CASE-12,78.00,Customer 10269,10269 Oak Blvd,555-0199\n#10270,buyer10270@example.com,paid,,3,HP-TUB-30,39.00,Customer 10270,10270 Oak Blvd,555-0199\n#10271,buyer10271@example.com,paid,,2,HP-CASE-12,78.00,Customer 10271,10271 Oak Blvd,555-0199\n#10272,buyer10272@example.com,paid,,2,HP-TUB-30,39.00,Customer 10272,10272 Oak Blvd,555-0199\n#10273,buyer10273@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10273,10273 Oak Blvd,555-0199\n#10274,buyer10274@example.com,paid,,1,HP-CASE-12,78.00,Customer 10274,10274 Oak Blvd,555-0199\n#10275,buyer10275@example.com,paid,,3,HP-TUB-30,39.00,Customer 10275,10275 Oak Blvd,555-0199\n#10276,buyer10276@example.com,paid,,2,HP-CASE-12,78.00,Customer 10276,10276 Oak Blvd,555-0199\n#10277,buyer10277@example.com,paid,,2,HP-TUB-30,39.00,Customer 10277,10277 Oak Blvd,555-0199\n#10278,buyer10278@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10278,10278 Oak Blvd,555-0199\n#10279,buyer10279@example.com,paid,,1,HP-CASE-12,78.00,Customer 10279,10279 Oak Blvd,555-0199\n#10280,buyer10280@example.com,paid,,3,HP-TUB-30,39.00,Customer 10280,10280 Oak Blvd,555-0199\n#10281,buyer10281@example.com,paid,,2,HP-CASE-12,78.00,Customer 10281,10281 Oak Blvd,555-0199\n#10282,buyer10282@example.com,paid,,2,HP-TUB-30,39.00,Customer 10282,10282 Oak Blvd,555-0199\n#10283,buyer10283@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10283,10283 Oak Blvd,555-0199\n#10284,buyer10284@example.com,paid,,1,HP-CASE-12,78.00,Customer 10284,10284 Oak Blvd,555-0199\n#10285,buyer10285@example.com,paid,,3,HP-TUB-30,39.00,Customer 10285,10285 Oak Blvd,555-0199\n#10286,buyer10286@example.com,paid,,2,HP-CASE-12,78.00,Customer 10286,10286 Oak Blvd,555-0199\n#10287,buyer10287@example.com,paid,,2,HP-TUB-30,39.00,Customer 10287,10287 Oak Blvd,555-0199\n#10288,buyer10288@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10288,10288 Oak Blvd,555-0199\n#10289,buyer10289@example.com,paid,,1,HP-CASE-12,78.00,Customer 10289,10289 Oak Blvd,555-0199\n#10290,buyer10290@example.com,paid,,3,HP-TUB-30,39.00,Customer 10290,10290 Oak Blvd,555-0199\n#10291,buyer10291@example.com,paid,,2,HP-CASE-12,78.00,Customer 10291,10291 Oak Blvd,555-0199\n#10292,buyer10292@example.com,paid,,2,HP-TUB-30,39.00,Customer 10292,10292 Oak Blvd,555-0199\n#10293,buyer10293@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10293,10293 Oak Blvd,555-0199\n#10294,buyer10294@example.com,paid,,1,HP-CASE-12,78.00,Customer 10294,10294 Oak Blvd,555-0199\n#10295,buyer10295@example.com,paid,,3,HP-TUB-30,39.00,Customer 10295,10295 Oak Blvd,555-0199\n#10296,buyer10296@example.com,paid,,2,HP-CASE-12,78.00,Customer 10296,10296 Oak Blvd,555-0199\n#10297,buyer10297@example.com,paid,,2,HP-TUB-30,39.00,Customer 10297,10297 Oak Blvd,555-0199\n#10298,buyer10298@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10298,10298 Oak Blvd,555-0199\n#10299,buyer10299@example.com,paid,,1,HP-CASE-12,78.00,Customer 10299,10299 Oak Blvd,555-0199\n#10300,buyer10300@example.com,paid,,3,HP-TUB-30,39.00,Customer 10300,10300 Oak Blvd,555-0199\n#10301,buyer10301@example.com,paid,,2,HP-CASE-12,78.00,Customer 10301,10301 Oak Blvd,555-0199\n#10302,buyer10302@example.com,paid,,2,HP-TUB-30,39.00,Customer 10302,10302 Oak Blvd,555-0199\n#10303,buyer10303@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10303,10303 Oak Blvd,555-0199\n#10304,buyer10304@example.com,paid,,1,HP-CASE-12,78.00,Customer 10304,10304 Oak Blvd,555-0199\n#10305,buyer10305@example.com,paid,,3,HP-TUB-30,39.00,Customer 10305,10305 Oak Blvd,555-0199\n#10306,buyer10306@example.com,paid,,2,HP-CASE-12,78.00,Customer 10306,10306 Oak Blvd,555-0199\n#10307,buyer10307@example.com,paid,,2,HP-TUB-30,39.00,Customer 10307,10307 Oak Blvd,555-0199\n#10308,buyer10308@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10308,10308 Oak Blvd,555-0199\n#10309,buyer10309@example.com,paid,,1,HP-CASE-12,78.00,Customer 10309,10309 Oak Blvd,555-0199\n#10310,buyer10310@example.com,paid,,3,HP-TUB-30,39.00,Customer 10310,10310 Oak Blvd,555-0199\n#10311,buyer10311@example.com,paid,,2,HP-CASE-12,78.00,Customer 10311,10311 Oak Blvd,555-0199\n#10312,buyer10312@example.com,paid,,2,HP-TUB-30,39.00,Customer 10312,10312 Oak Blvd,555-0199\n#10313,buyer10313@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10313,10313 Oak Blvd,555-0199\n#10314,buyer10314@example.com,paid,,1,HP-CASE-12,78.00,Customer 10314,10314 Oak Blvd,555-0199\n#10315,buyer10315@example.com,paid,,3,HP-TUB-30,39.00,Customer 10315,10315 Oak Blvd,555-0199\n#10316,buyer10316@example.com,paid,,2,HP-CASE-12,78.00,Customer 10316,10316 Oak Blvd,555-0199\n#10317,buyer10317@example.com,paid,,2,HP-TUB-30,39.00,Customer 10317,10317 Oak Blvd,555-0199\n#10318,buyer10318@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10318,10318 Oak Blvd,555-0199\n#10319,buyer10319@example.com,paid,,1,HP-CASE-12,78.00,Customer 10319,10319 Oak Blvd,555-0199\n#10320,buyer10320@example.com,paid,,3,HP-TUB-30,39.00,Customer 10320,10320 Oak Blvd,555-0199\n#10321,buyer10321@example.com,paid,,2,HP-CASE-12,78.00,Customer 10321,10321 Oak Blvd,555-0199\n#10322,buyer10322@example.com,paid,,2,HP-TUB-30,39.00,Customer 10322,10322 Oak Blvd,555-0199\n#10323,buyer10323@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10323,10323 Oak Blvd,555-0199\n#10324,buyer10324@example.com,paid,,1,HP-CASE-12,78.00,Customer 10324,10324 Oak Blvd,555-0199\n#10325,buyer10325@example.com,paid,,3,HP-TUB-30,39.00,Customer 10325,10325 Oak Blvd,555-0199\n#10326,buyer10326@example.com,paid,,2,HP-CASE-12,78.00,Customer 10326,10326 Oak Blvd,555-0199\n#10327,buyer10327@example.com,paid,,2,HP-TUB-30,39.00,Customer 10327,10327 Oak Blvd,555-0199\n#10328,buyer10328@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10328,10328 Oak Blvd,555-0199\n#10329,buyer10329@example.com,paid,,1,HP-CASE-12,78.00,Customer 10329,10329 Oak Blvd,555-0199\n#10330,buyer10330@example.com,paid,,3,HP-TUB-30,39.00,Customer 10330,10330 Oak Blvd,555-0199\n#10331,buyer10331@example.com,paid,,2,HP-CASE-12,78.00,Customer 10331,10331 Oak Blvd,555-0199\n#10332,buyer10332@example.com,paid,,2,HP-TUB-30,39.00,Customer 10332,10332 Oak Blvd,555-0199\n#10333,buyer10333@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10333,10333 Oak Blvd,555-0199\n#10334,buyer10334@example.com,paid,,1,HP-CASE-12,78.00,Customer 10334,10334 Oak Blvd,555-0199\n#10335,buyer10335@example.com,paid,,3,HP-TUB-30,39.00,Customer 10335,10335 Oak Blvd,555-0199\n#10336,buyer10336@example.com,paid,,2,HP-CASE-12,78.00,Customer 10336,10336 Oak Blvd,555-0199\n#10337,buyer10337@example.com,paid,,2,HP-TUB-30,39.00,Customer 10337,10337 Oak Blvd,555-0199\n#10338,buyer10338@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10338,10338 Oak Blvd,555-0199\n#10339,buyer10339@example.com,paid,,1,HP-CASE-12,78.00,Customer 10339,10339 Oak Blvd,555-0199\n#10340,buyer10340@example.com,paid,,3,HP-TUB-30,39.00,Customer 10340,10340 Oak Blvd,555-0199\n#10341,buyer10341@example.com,paid,,2,HP-CASE-12,78.00,Customer 10341,10341 Oak Blvd,555-0199\n#10342,buyer10342@example.com,paid,,2,HP-TUB-30,39.00,Customer 10342,10342 Oak Blvd,555-0199\n#10343,buyer10343@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10343,10343 Oak Blvd,555-0199\n#10344,buyer10344@example.com,paid,,1,HP-CASE-12,78.00,Customer 10344,10344 Oak Blvd,555-0199\n#10345,buyer10345@example.com,paid,,3,HP-TUB-30,39.00,Customer 10345,10345 Oak Blvd,555-0199\n#10346,buyer10346@example.com,paid,,2,HP-CASE-12,78.00,Customer 10346,10346 Oak Blvd,555-0199\n#10347,buyer10347@example.com,paid,,2,HP-TUB-30,39.00,Customer 10347,10347 Oak Blvd,555-0199\n#10348,buyer10348@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10348,10348 Oak Blvd,555-0199\n#10349,buyer10349@example.com,paid,,1,HP-CASE-12,78.00,Customer 10349,10349 Oak Blvd,555-0199\n#10350,buyer10350@example.com,paid,,3,HP-TUB-30,39.00,Customer 10350,10350 Oak Blvd,555-0199\n#10351,buyer10351@example.com,paid,,2,HP-CASE-12,78.00,Customer 10351,10351 Oak Blvd,555-0199\n#10352,buyer10352@example.com,paid,,2,HP-TUB-30,39.00,Customer 10352,10352 Oak Blvd,555-0199\n#10353,buyer10353@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10353,10353 Oak Blvd,555-0199\n#10354,buyer10354@example.com,paid,,1,HP-CASE-12,78.00,Customer 10354,10354 Oak Blvd,555-0199\n#10355,buyer10355@example.com,paid,,3,HP-TUB-30,39.00,Customer 10355,10355 Oak Blvd,555-0199\n#10356,buyer10356@example.com,paid,,2,HP-CASE-12,78.00,Customer 10356,10356 Oak Blvd,555-0199\n#10357,buyer10357@example.com,paid,,2,HP-TUB-30,39.00,Customer 10357,10357 Oak Blvd,555-0199\n#10358,buyer10358@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10358,10358 Oak Blvd,555-0199\n#10359,buyer10359@example.com,paid,,1,HP-CASE-12,78.00,Customer 10359,10359 Oak Blvd,555-0199\n#10360,buyer10360@example.com,paid,,3,HP-TUB-30,39.00,Customer 10360,10360 Oak Blvd,555-0199\n#10361,buyer10361@example.com,paid,,2,HP-CASE-12,78.00,Customer 10361,10361 Oak Blvd,555-0199\n#10362,buyer10362@example.com,paid,,2,HP-TUB-30,39.00,Customer 10362,10362 Oak Blvd,555-0199\n#10363,buyer10363@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10363,10363 Oak Blvd,555-0199\n#10364,buyer10364@example.com,paid,,1,HP-CASE-12,78.00,Customer 10364,10364 Oak Blvd,555-0199\n#10365,buyer10365@example.com,paid,,3,HP-TUB-30,39.00,Customer 10365,10365 Oak Blvd,555-0199\n#10366,buyer10366@example.com,paid,,2,HP-CASE-12,78.00,Customer 10366,10366 Oak Blvd,555-0199\n#10367,buyer10367@example.com,paid,,2,HP-TUB-30,39.00,Customer 10367,10367 Oak Blvd,555-0199\n#10368,buyer10368@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10368,10368 Oak Blvd,555-0199\n#10369,buyer10369@example.com,paid,,1,HP-CASE-12,78.00,Customer 10369,10369 Oak Blvd,555-0199\n#10370,buyer10370@example.com,paid,,3,HP-TUB-30,39.00,Customer 10370,10370 Oak Blvd,555-0199\n#10371,buyer10371@example.com,paid,,2,HP-CASE-12,78.00,Customer 10371,10371 Oak Blvd,555-0199\n#10372,buyer10372@example.com,paid,,2,HP-TUB-30,39.00,Customer 10372,10372 Oak Blvd,555-0199\n#10373,buyer10373@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10373,10373 Oak Blvd,555-0199\n#10374,buyer10374@example.com,paid,,1,HP-CASE-12,78.00,Customer 10374,10374 Oak Blvd,555-0199\n#10375,buyer10375@example.com,paid,,3,HP-TUB-30,39.00,Customer 10375,10375 Oak Blvd,555-0199\n#10376,buyer10376@example.com,paid,,2,HP-CASE-12,78.00,Customer 10376,10376 Oak Blvd,555-0199\n#10377,buyer10377@example.com,paid,,2,HP-TUB-30,39.00,Customer 10377,10377 Oak Blvd,555-0199\n#10378,buyer10378@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10378,10378 Oak Blvd,555-0199\n#10379,buyer10379@example.com,paid,,1,HP-CASE-12,78.00,Customer 10379,10379 Oak Blvd,555-0199\n#10380,buyer10380@example.com,paid,,3,HP-TUB-30,39.00,Customer 10380,10380 Oak Blvd,555-0199\n#10381,buyer10381@example.com,paid,,2,HP-CASE-12,78.00,Customer 10381,10381 Oak Blvd,555-0199\n#10382,buyer10382@example.com,paid,,2,HP-TUB-30,39.00,Customer 10382,10382 Oak Blvd,555-0199\n#10383,buyer10383@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10383,10383 Oak Blvd,555-0199\n#10384,buyer10384@example.com,paid,,1,HP-CASE-12,78.00,Customer 10384,10384 Oak Blvd,555-0199\n#10385,buyer10385@example.com,paid,,3,HP-TUB-30,39.00,Customer 10385,10385 Oak Blvd,555-0199\n#10386,buyer10386@example.com,paid,,2,HP-CASE-12,78.00,Customer 10386,10386 Oak Blvd,555-0199\n#10387,buyer10387@example.com,paid,,2,HP-TUB-30,39.00,Customer 10387,10387 Oak Blvd,555-0199\n#10388,buyer10388@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10388,10388 Oak Blvd,555-0199\n#10389,buyer10389@example.com,paid,,1,HP-CASE-12,78.00,Customer 10389,10389 Oak Blvd,555-0199\n#10390,buyer10390@example.com,paid,,3,HP-TUB-30,39.00,Customer 10390,10390 Oak Blvd,555-0199\n#10391,buyer10391@example.com,paid,,2,HP-CASE-12,78.00,Customer 10391,10391 Oak Blvd,555-0199\n#10392,buyer10392@example.com,paid,,2,HP-TUB-30,39.00,Customer 10392,10392 Oak Blvd,555-0199\n#10393,buyer10393@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10393,10393 Oak Blvd,555-0199\n#10394,buyer10394@example.com,paid,,1,HP-CASE-12,78.00,Customer 10394,10394 Oak Blvd,555-0199\n#10395,buyer10395@example.com,paid,,3,HP-TUB-30,39.00,Customer 10395,10395 Oak Blvd,555-0199\n#10396,buyer10396@example.com,paid,,2,HP-CASE-12,78.00,Customer 10396,10396 Oak Blvd,555-0199\n#10397,buyer10397@example.com,paid,,2,HP-TUB-30,39.00,Customer 10397,10397 Oak Blvd,555-0199\n#10398,buyer10398@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10398,10398 Oak Blvd,555-0199\n#10399,buyer10399@example.com,paid,,1,HP-CASE-12,78.00,Customer 10399,10399 Oak Blvd,555-0199\n#10400,buyer10400@example.com,paid,,3,HP-TUB-30,39.00,Customer 10400,10400 Oak Blvd,555-0199\n#10401,buyer10401@example.com,paid,,2,HP-CASE-12,78.00,Customer 10401,10401 Oak Blvd,555-0199\n#10402,buyer10402@example.com,paid,,2,HP-TUB-30,39.00,Customer 10402,10402 Oak Blvd,555-0199\n#10403,buyer10403@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10403,10403 Oak Blvd,555-0199\n#10404,buyer10404@example.com,paid,,1,HP-CASE-12,78.00,Customer 10404,10404 Oak Blvd,555-0199\n#10405,buyer10405@example.com,paid,,3,HP-TUB-30,39.00,Customer 10405,10405 Oak Blvd,555-0199\n#10406,buyer10406@example.com,paid,,2,HP-CASE-12,78.00,Customer 10406,10406 Oak Blvd,555-0199\n#10407,buyer10407@example.com,paid,,2,HP-TUB-30,39.00,Customer 10407,10407 Oak Blvd,555-0199\n#10408,buyer10408@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10408,10408 Oak Blvd,555-0199\n#10409,buyer10409@example.com,paid,,1,HP-CASE-12,78.00,Customer 10409,10409 Oak Blvd,555-0199\n#10410,buyer10410@example.com,paid,,3,HP-TUB-30,39.00,Customer 10410,10410 Oak Blvd,555-0199\n#10411,buyer10411@example.com,paid,,2,HP-CASE-12,78.00,Customer 10411,10411 Oak Blvd,555-0199\n#10412,buyer10412@example.com,paid,,2,HP-TUB-30,39.00,Customer 10412,10412 Oak Blvd,555-0199\n#10413,buyer10413@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10413,10413 Oak Blvd,555-0199\n#10414,buyer10414@example.com,paid,,1,HP-CASE-12,78.00,Customer 10414,10414 Oak Blvd,555-0199\n#10415,buyer10415@example.com,paid,,3,HP-TUB-30,39.00,Customer 10415,10415 Oak Blvd,555-0199\n#10416,buyer10416@example.com,paid,,2,HP-CASE-12,78.00,Customer 10416,10416 Oak Blvd,555-0199\n#10417,buyer10417@example.com,paid,,2,HP-TUB-30,39.00,Customer 10417,10417 Oak Blvd,555-0199\n#10418,buyer10418@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10418,10418 Oak Blvd,555-0199\n#10419,buyer10419@example.com,paid,,1,HP-CASE-12,78.00,Customer 10419,10419 Oak Blvd,555-0199\n#10420,buyer10420@example.com,paid,,3,HP-TUB-30,39.00,Customer 10420,10420 Oak Blvd,555-0199\n#10421,buyer10421@example.com,paid,,2,HP-CASE-12,78.00,Customer 10421,10421 Oak Blvd,555-0199\n#10422,buyer10422@example.com,paid,,2,HP-TUB-30,39.00,Customer 10422,10422 Oak Blvd,555-0199\n#10423,buyer10423@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10423,10423 Oak Blvd,555-0199\n#10424,buyer10424@example.com,paid,,1,HP-CASE-12,78.00,Customer 10424,10424 Oak Blvd,555-0199\n#10425,buyer10425@example.com,paid,,3,HP-TUB-30,39.00,Customer 10425,10425 Oak Blvd,555-0199\n#10426,buyer10426@example.com,paid,,2,HP-CASE-12,78.00,Customer 10426,10426 Oak Blvd,555-0199\n#10427,buyer10427@example.com,paid,,2,HP-TUB-30,39.00,Customer 10427,10427 Oak Blvd,555-0199\n#10428,buyer10428@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10428,10428 Oak Blvd,555-0199\n#10429,buyer10429@example.com,paid,,1,HP-CASE-12,78.00,Customer 10429,10429 Oak Blvd,555-0199\n#10430,buyer10430@example.com,paid,,3,HP-TUB-30,39.00,Customer 10430,10430 Oak Blvd,555-0199\n#10431,buyer10431@example.com,paid,,2,HP-CASE-12,78.00,Customer 10431,10431 Oak Blvd,555-0199\n#10432,buyer10432@example.com,paid,,2,HP-TUB-30,39.00,Customer 10432,10432 Oak Blvd,555-0199\n#10433,buyer10433@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10433,10433 Oak Blvd,555-0199\n#10434,buyer10434@example.com,paid,,1,HP-CASE-12,78.00,Customer 10434,10434 Oak Blvd,555-0199\n#10435,buyer10435@example.com,paid,,3,HP-TUB-30,39.00,Customer 10435,10435 Oak Blvd,555-0199\n#10436,buyer10436@example.com,paid,,2,HP-CASE-12,78.00,Customer 10436,10436 Oak Blvd,555-0199\n#10437,buyer10437@example.com,paid,,2,HP-TUB-30,39.00,Customer 10437,10437 Oak Blvd,555-0199\n#10438,buyer10438@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10438,10438 Oak Blvd,555-0199\n#10439,buyer10439@example.com,paid,,1,HP-CASE-12,78.00,Customer 10439,10439 Oak Blvd,555-0199\n#10440,buyer10440@example.com,paid,,3,HP-TUB-30,39.00,Customer 10440,10440 Oak Blvd,555-0199\n#10441,buyer10441@example.com,paid,,2,HP-CASE-12,78.00,Customer 10441,10441 Oak Blvd,555-0199\n#10442,buyer10442@example.com,paid,,2,HP-TUB-30,39.00,Customer 10442,10442 Oak Blvd,555-0199\n#10443,buyer10443@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10443,10443 Oak Blvd,555-0199\n#10444,buyer10444@example.com,paid,,1,HP-CASE-12,78.00,Customer 10444,10444 Oak Blvd,555-0199\n#10445,buyer10445@example.com,paid,,3,HP-TUB-30,39.00,Customer 10445,10445 Oak Blvd,555-0199\n#10446,buyer10446@example.com,paid,,2,HP-CASE-12,78.00,Customer 10446,10446 Oak Blvd,555-0199\n#10447,buyer10447@example.com,paid,,2,HP-TUB-30,39.00,Customer 10447,10447 Oak Blvd,555-0199\n#10448,buyer10448@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10448,10448 Oak Blvd,555-0199\n#10449,buyer10449@example.com,paid,,1,HP-CASE-12,78.00,Customer 10449,10449 Oak Blvd,555-0199\n#10450,buyer10450@example.com,paid,,3,HP-TUB-30,39.00,Customer 10450,10450 Oak Blvd,555-0199\n#10451,buyer10451@example.com,paid,,2,HP-CASE-12,78.00,Customer 10451,10451 Oak Blvd,555-0199\n#10452,buyer10452@example.com,paid,,2,HP-TUB-30,39.00,Customer 10452,10452 Oak Blvd,555-0199\n#10453,buyer10453@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10453,10453 Oak Blvd,555-0199\n#10454,buyer10454@example.com,paid,,1,HP-CASE-12,78.00,Customer 10454,10454 Oak Blvd,555-0199\n#10455,buyer10455@example.com,paid,,3,HP-TUB-30,39.00,Customer 10455,10455 Oak Blvd,555-0199\n#10456,buyer10456@example.com,paid,,2,HP-CASE-12,78.00,Customer 10456,10456 Oak Blvd,555-0199\n#10457,buyer10457@example.com,paid,,2,HP-TUB-30,39.00,Customer 10457,10457 Oak Blvd,555-0199\n#10458,buyer10458@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10458,10458 Oak Blvd,555-0199\n#10459,buyer10459@example.com,paid,,1,HP-CASE-12,78.00,Customer 10459,10459 Oak Blvd,555-0199\n#10460,buyer10460@example.com,paid,,3,HP-TUB-30,39.00,Customer 10460,10460 Oak Blvd,555-0199\n#10461,buyer10461@example.com,paid,,2,HP-CASE-12,78.00,Customer 10461,10461 Oak Blvd,555-0199\n#10462,buyer10462@example.com,paid,,2,HP-TUB-30,39.00,Customer 10462,10462 Oak Blvd,555-0199\n#10463,buyer10463@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10463,10463 Oak Blvd,555-0199\n#10464,buyer10464@example.com,paid,,1,HP-CASE-12,78.00,Customer 10464,10464 Oak Blvd,555-0199\n#10465,buyer10465@example.com,paid,,3,HP-TUB-30,39.00,Customer 10465,10465 Oak Blvd,555-0199\n#10466,buyer10466@example.com,paid,,2,HP-CASE-12,78.00,Customer 10466,10466 Oak Blvd,555-0199\n#10467,buyer10467@example.com,paid,,2,HP-TUB-30,39.00,Customer 10467,10467 Oak Blvd,555-0199\n#10468,buyer10468@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10468,10468 Oak Blvd,555-0199\n#10469,buyer10469@example.com,paid,,1,HP-CASE-12,78.00,Customer 10469,10469 Oak Blvd,555-0199\n#10470,buyer10470@example.com,paid,,3,HP-TUB-30,39.00,Customer 10470,10470 Oak Blvd,555-0199\n#10471,buyer10471@example.com,paid,,2,HP-CASE-12,78.00,Customer 10471,10471 Oak Blvd,555-0199\n#10472,buyer10472@example.com,paid,,2,HP-TUB-30,39.00,Customer 10472,10472 Oak Blvd,555-0199\n#10473,buyer10473@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10473,10473 Oak Blvd,555-0199\n#10474,buyer10474@example.com,paid,,1,HP-CASE-12,78.00,Customer 10474,10474 Oak Blvd,555-0199\n#10475,buyer10475@example.com,paid,,3,HP-TUB-30,39.00,Customer 10475,10475 Oak Blvd,555-0199\n#10476,buyer10476@example.com,paid,,2,HP-CASE-12,78.00,Customer 10476,10476 Oak Blvd,555-0199\n#10477,buyer10477@example.com,paid,,2,HP-TUB-30,39.00,Customer 10477,10477 Oak Blvd,555-0199\n#10478,buyer10478@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10478,10478 Oak Blvd,555-0199\n#10479,buyer10479@example.com,paid,,1,HP-CASE-12,78.00,Customer 10479,10479 Oak Blvd,555-0199\n#10480,buyer10480@example.com,paid,,3,HP-TUB-30,39.00,Customer 10480,10480 Oak Blvd,555-0199\n#10481,buyer10481@example.com,paid,,2,HP-CASE-12,78.00,Customer 10481,10481 Oak Blvd,555-0199\n#10482,buyer10482@example.com,paid,,2,HP-TUB-30,39.00,Customer 10482,10482 Oak Blvd,555-0199\n#10483,buyer10483@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10483,10483 Oak Blvd,555-0199\n#10484,buyer10484@example.com,paid,,1,HP-CASE-12,78.00,Customer 10484,10484 Oak Blvd,555-0199\n#10485,buyer10485@example.com,paid,,3,HP-TUB-30,39.00,Customer 10485,10485 Oak Blvd,555-0199\n#10486,buyer10486@example.com,paid,,2,HP-CASE-12,78.00,Customer 10486,10486 Oak Blvd,555-0199\n#10487,buyer10487@example.com,paid,,2,HP-TUB-30,39.00,Customer 10487,10487 Oak Blvd,555-0199\n#10488,buyer10488@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10488,10488 Oak Blvd,555-0199\n#10489,buyer10489@example.com,paid,,1,HP-CASE-12,78.00,Customer 10489,10489 Oak Blvd,555-0199\n#10490,buyer10490@example.com,paid,,3,HP-TUB-30,39.00,Customer 10490,10490 Oak Blvd,555-0199\n#10491,buyer10491@example.com,paid,,2,HP-CASE-12,78.00,Customer 10491,10491 Oak Blvd,555-0199\n#10492,buyer10492@example.com,paid,,2,HP-TUB-30,39.00,Customer 10492,10492 Oak Blvd,555-0199\n#10493,buyer10493@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10493,10493 Oak Blvd,555-0199\n#10494,buyer10494@example.com,paid,,1,HP-CASE-12,78.00,Customer 10494,10494 Oak Blvd,555-0199\n#10495,buyer10495@example.com,paid,,3,HP-TUB-30,39.00,Customer 10495,10495 Oak Blvd,555-0199\n#10496,buyer10496@example.com,paid,,2,HP-CASE-12,78.00,Customer 10496,10496 Oak Blvd,555-0199\n#10497,buyer10497@example.com,paid,,2,HP-TUB-30,39.00,Customer 10497,10497 Oak Blvd,555-0199\n#10498,buyer10498@example.com,paid,,6,HP-SHAKER-24,28.00,Customer 10498,10498 Oak Blvd,555-0199\n#10499,buyer10499@example.com,paid,,1,HP-CASE-12,78.00,Customer 10499,10499 Oak Blvd,555-0199\n#10500,buyer10500@example.com,paid,,3,HP-TUB-30,39.00,Customer 10500,10500 Oak Blvd,555-0199\n#10899,credited@example.com,paid,,2,HP-TUB-30,39.00,Mia Grant,91 Pine St,555-0188\n#10501,dup@example.com,paid,,2,HP-TUB-30,39.00,Alice Vance,12 Oak St,555-0101\n#10502,offpeak@example.com,paid,,1,HP-SHAKER-24,28.00,Bob Stone,44 Pine Rd,555-0102\n#10503,falseahs@example.com,paid,,2,HP-TUB-30,39.00,Cara Diaz,88 Elm Blvd,555-0103\n#10504,doublelps@example.com,paid,,3,HP-CASE-12,78.00,Dan Park,90 Cedar Ln,555-0104\n#10505,cancel@example.com,refunded,2026-11-08T10:00:00Z,1,HP-TUB-30,39.00,Eva Lin,77 Birch Ct,555-0105\n#10505,,,,1,HP-SHAKER-24,28.00,,,\n#10506,kit@example.com,paid,,1,HP-KIT-START,64.00,Frank Wu,19 Walnut Dr,555-0106\n#10507,nct@example.com,paid,,1,HP-TUB-30,39.00,Grace Ho,51 Spruce Way,555-0107\n#10508,lit@example.com,paid,,1,HP-CASE-12,78.00,Hank Cole,63 Ash Pl,555-0108\n#10509,rescliff0@example.com,paid,,1,HP-TUB-30,39.00,Res Customer 0,10509 Willow Rd,555-0150\n#10510,rescliff1@example.com,paid,,1,HP-TUB-30,39.00,Res Customer 1,10510 Willow Rd,555-0150\n#10511,rescliff2@example.com,paid,,1,HP-TUB-30,39.00,Res Customer 2,10511 Willow Rd,555-0150\n#10512,rescliff3@example.com,paid,,1,HP-TUB-30,39.00,Res Customer 3,10512 Willow Rd,555-0150\n#10513,rescliff4@example.com,paid,,1,HP-TUB-30,39.00,Res Customer 4,10513 Willow Rd,555-0150\n","shopifyProducts":"Handle,Title,Variant SKU,Variant Grams,Cost per item,Variant Price,Tags,Length (in),Width (in),Height (in)\nelectrolyte-tub,HydraPeak Electrolyte Tub,HP-TUB-30,454,7.40,39.00,supplement,5.0,5.0,7.0\nelectrolyte-tub,,,0,,,,,,\nshaker-pro,Insulated Steel Shaker 24oz,HP-SHAKER-24,380,5.80,28.00,gear,4.0,4.0,9.5\nstarter-kit,Pre-Assembled Starter Kit Box,HP-KIT-START,910,12.90,64.00,\"kit,bundle\",10.0,8.0,5.0\nrecovery-case,12-Pack Recovery Drink Case,HP-CASE-12,5443,18.50,78.00,heavy,16.0,12.0,10.0\n"};

export { SHIPBOB_SLA_CLOCKS, AUDIT_RULE_META, THREE_PL_PRESETS, CURRENCY_CONFIGS, PEAK_WINDOWS_2026, SIZE_WEIGHT_THRESHOLDS_2026, MULTI_FILE_CSV_MARKER, SAMPLE_FIXTURES, detectCsvHeaders, check2026DimAndSizeTriggers, checkMetricDimAndSizeTriggers, normalizeMultiCsvToZeroPiiVector, parseXlsxBufferToCsvText, evaluateAuditVector, allocateSkuCogs, buildMerchantCareDisputeCsv, buildClaimsPortalCsv, compileQboJournalCsv, compileXeroManualJournalCsv, compileClause57NoticeMarkdown, serializeAggregatedAuditForAi, compileDisputeXlsxBytes };
