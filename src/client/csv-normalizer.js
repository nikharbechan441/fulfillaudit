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

import { FORBIDDEN_PII_KEYS } from "../shared/constants-2026.js";

export const MULTI_FILE_CSV_MARKER = "\n__FULFILLAUDIT_NEXT_FILE__\n";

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

export async function parseXlsxBufferToCsvText(arrayBuffer) {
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

export function parseCsvRfc4180(rawText) {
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


export function detectCsvHeaders(rawText) {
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

export function parseMoneyCents(val) {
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

export function normalizeDateIso(rawDateStr, dateFormat = "AUTO") {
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

export function normalizeMultiCsvToZeroPiiVector({ billingCsvText, exportOrdersCsvText, shopifyOrdersCsvText, shopifyProductsCsvText, columnMap = {}, unitSystem = "imperial", dateFormat = "AUTO" } = {}) {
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

export function buildMerchantCareDisputeCsv(unlockedFindings, localVault) {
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

export function buildClaimsPortalCsv(unlockedFindings, localVault) {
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
