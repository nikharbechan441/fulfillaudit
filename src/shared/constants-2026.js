/**
 * FulfillCheck — Verified 2026 Multi-3PL, UPS, FedEx, USPS & ERP Constants
 */

export const FORBIDDEN_PII_KEYS = Object.freeze([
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

export const METRIC_DIM_DIVISORS_2026 = Object.freeze({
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

export const CURRENCY_CONFIGS = Object.freeze({
  USD: { code: "USD", symbol: "$", locale: "en-US", xlsxNumFmt: "$#,##0.00" },
  GBP: { code: "GBP", symbol: "£", locale: "en-GB", xlsxNumFmt: "£#,##0.00" },
  EUR: { code: "EUR", symbol: "€", locale: "de-DE", xlsxNumFmt: "€#,##0.00" },
  AUD: { code: "AUD", symbol: "A$", locale: "en-AU", xlsxNumFmt: '"A$"#,##0.00' },
  CAD: { code: "CAD", symbol: "C$", locale: "en-CA", xlsxNumFmt: '"C$"#,##0.00' },
  MXN: { code: "MXN", symbol: "MX$", locale: "es-MX", xlsxNumFmt: '"MX$"#,##0.00' },
  BRL: { code: "BRL", symbol: "R$", locale: "pt-BR", xlsxNumFmt: '"R$"#,##0.00' },
  ZAR: { code: "ZAR", symbol: "R", locale: "en-ZA", xlsxNumFmt: '"R "#,##0.00' }
});

export const DIM_DIVISORS_2026 = Object.freeze({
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

export const THREE_PL_PRESETS = Object.freeze({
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

export const PEAK_WINDOWS_2026 = Object.freeze({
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

export const SIZE_WEIGHT_THRESHOLDS_2026 = Object.freeze({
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

export const SHIPBOB_SLA_CLOCKS = Object.freeze({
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

export const PRICING_TIERS = Object.freeze({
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

export const AUDIT_RULE_META = Object.freeze({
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

export const COMMERCIAL_GUARDRAILS = Object.freeze({
  creditBridgeWindowDays: 14,
  brand99UpgradedFirstMonthUsd: 70,
  brand99UpgradedFirstMonthZarApprox: 1265,
  maxBrandsPerTier: { single_29: 1, brand_99: 1, agency_199: 10 },
  disableBnpl15Pct: true,
  minRecommendedWireBatchUsd: 1000
});
