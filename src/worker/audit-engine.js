/**
 * FulfillAudit — Deterministic 9-Rule 3PL Overcharge Engine & SKU Landed-COGS Allocator
 * Includes credit auto-netting, 15.01–15.99 oz Residential Surcharge cliff, 2026 AHS/LPS/Peak,
 * Storage Honeycombing ($5 Bin / $10 Shelf / $40 Pallet), WRO/URO receiving fees,
 * Clause 13.1 LIT ($100 non-Economy / $25 Economy), and fee-claim subtraction before SKU COGS.
 */

import {
  DIM_DIVISORS_2026,
  METRIC_DIM_DIVISORS_2026,
  THREE_PL_PRESETS,
  PEAK_WINDOWS_2026,
  SIZE_WEIGHT_THRESHOLDS_2026,
  SHIPBOB_SLA_CLOCKS,
  AUDIT_RULE_META
} from "../shared/constants-2026.js";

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

export function check2026DimAndSizeTriggers(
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


export function checkMetricDimAndSizeTriggers(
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

export function evaluateAuditVector(vector, userConfig = {}) {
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

export function allocateSkuCogs(skuItems, costPools, basis = "WEIGHT") {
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
