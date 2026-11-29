/**
 * FulfillCheck — Zero-Dependency Native `.xlsx` Dispute Workbook Compiler (OOXML + ZIP STORE + CRC-32)
 * Produces a 2-sheet Excel workbook (`Dispute_Schedule` with live `=I2-J2` & `=SUM(...)` formulas
 * and `Rule_Summary`), working identically in Browser Blobs and Node.js tests.
 */

import { AUDIT_RULE_META, CURRENCY_CONFIGS } from "../shared/constants-2026.js";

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

export function compileDisputeXlsxBytes(auditResult, rowsByIdx = {}, opts = {}) {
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
