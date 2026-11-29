import { check2026DimAndSizeTriggers } from "/vendor-core.js";

function computePeakEstimate() {
  const carrier = document.getElementById("pkCarrier").value || "UPS";
  const shipDate = (document.getElementById("pkShipDate").value || "2026-11-27").slice(0, 10);
  const unitSystem = document.getElementById("pkUnitSystem").value || "imperial";
  const sym = unitSystem === "metric" ? "£" : "$";
  const lenRaw = Math.max(0.1, Number(document.getElementById("pkLen").value) || 1);
  const widRaw = Math.max(0.1, Number(document.getElementById("pkWid").value) || 1);
  const heiRaw = Math.max(0.1, Number(document.getElementById("pkHei").value) || 1);
  const wtRaw = Math.max(0.1, Number(document.getElementById("pkWt").value) || 0.1);
  const baseRate = Math.max(0, Number(document.getElementById("pkBaseRate").value) || 0);
  const monthlyVol = Math.max(1, Number(document.getElementById("pkMonthlyVol").value) || 1);

  document.getElementById("lblPkLen").textContent = unitSystem === "metric" ? "Length (cm)" : "Length (in)";
  document.getElementById("lblPkWid").textContent = unitSystem === "metric" ? "Width (cm)" : "Width (in)";
  document.getElementById("lblPkHei").textContent = unitSystem === "metric" ? "Height (cm)" : "Height (in)";
  document.getElementById("lblPkWt").textContent = unitSystem === "metric" ? "Actual Wt (kg)" : "Actual Wt (lb)";
  document.getElementById("lblPkBaseRate").textContent = `Base Shipping Rate (${sym})`;

  const lIn = unitSystem === "metric" ? lenRaw / 2.54 : lenRaw;
  const wIn = unitSystem === "metric" ? widRaw / 2.54 : widRaw;
  const hIn = unitSystem === "metric" ? heiRaw / 2.54 : heiRaw;
  const wtLb = unitSystem === "metric" ? wtRaw * 2.20462 : wtRaw;

  const dim = check2026DimAndSizeTriggers(lIn, wIn, hIn, wtLb, "US_DOMESTIC");
  const sorted = dim.ceilDims;
  const overMax = wtLb > 150 || sorted[0] > 108 || dim.lengthPlusGirth > 165;
  const cubicDisplay = unitSystem === "metric"
    ? `${Math.round(lenRaw * widRaw * heiRaw).toLocaleString("en-GB")} cm³`
    : `${dim.cubicInches.toLocaleString("en-US")} in³`;
  document.getElementById("pkCubicOut").textContent = cubicDisplay;

  let sizeLabel = "Standard Parcel";
  if (overMax) sizeLabel = "Over Maximum Limits";
  else if (dim.qualifiesLps) sizeLabel = `${carrier === "FEDEX" ? "Oversize" : "LPS"} (>17,280 in³ / L+G>130")`;
  else if (dim.qualifiesAhs) sizeLabel = "AHS (>10,368 in³ / Physical)";
  document.getElementById("pkSizeTriggerOut").textContent = sizeLabel;

  const lines = [];
  let totalPerParcel = 0;
  let windowStatus = "Off-Window ($0.00)";

  if (carrier === "UPS") {
    const inPop = shipDate >= "2026-11-22" && shipDate <= "2026-12-26";
    const inRes = shipDate >= "2026-10-25" && shipDate <= "2027-01-16";
    const inSize = shipDate >= "2026-09-27" && shipDate <= "2027-01-16";
    windowStatus = inPop ? "UPS Peak-of-Peak (Nov 22–Dec 26)" : (inRes || inSize ? "UPS Shoulder Peak Window" : "Outside UPS Window — Phantom Peak if billed");
    if (inPop || inRes) {
      const g = inPop ? 0.75 : 0.50;
      totalPerParcel += g;
      lines.push(`UPS Peak Ground Demand: ${sym}${g.toFixed(2)}`);
    }
    if (inPop || inSize) {
      if (overMax) {
        const s = inPop ? 590.00 : 495.00;
        totalPerParcel += s;
        lines.push(`UPS Peak Over Max Limits: ${sym}${s.toFixed(2)}`);
      } else if (dim.qualifiesLps) {
        const s = inPop ? 117.50 : 92.50;
        totalPerParcel += s;
        lines.push(`UPS Peak Large Package (LPS — AHS waived): ${sym}${s.toFixed(2)}`);
      } else if (dim.qualifiesAhs) {
        const s = inPop ? 11.90 : 8.25;
        totalPerParcel += s;
        lines.push(`UPS Peak Additional Handling (AHS): ${sym}${s.toFixed(2)}`);
      }
    }
  } else if (carrier === "FEDEX") {
    const inPop = shipDate >= "2026-11-23" && shipDate <= "2026-12-27";
    const inRes = shipDate >= "2026-10-26" && shipDate <= "2027-01-17";
    const inSize = shipDate >= "2026-09-28" && shipDate <= "2027-01-17";
    windowStatus = inPop ? "FedEx Peak-of-Peak (Nov 23–Dec 27)" : (inRes || inSize ? "FedEx Shoulder Peak Window" : "Outside FedEx Window — Phantom Peak if billed");
    if (inPop || inRes) {
      const g = inPop ? 0.80 : 0.50;
      totalPerParcel += g;
      lines.push(`FedEx Peak Ground Demand: ${sym}${g.toFixed(2)}`);
    }
    if (inPop || inSize) {
      if (overMax) {
        const s = inPop ? 580.00 : 485.00;
        totalPerParcel += s;
        lines.push(`FedEx Peak Unauthorized / Over Max: ${sym}${s.toFixed(2)}`);
      } else if (dim.qualifiesLps) {
        const s = inPop ? 117.25 : 92.50;
        totalPerParcel += s;
        lines.push(`FedEx Peak Oversize (2026 17,280 in³ trigger): ${sym}${s.toFixed(2)}`);
      } else if (dim.qualifiesAhs) {
        const s = inPop ? 11.85 : 8.25;
        totalPerParcel += s;
        lines.push(`FedEx Peak AHS (2026 10,368 in³ cubic trigger): ${sym}${s.toFixed(2)}`);
      }
    }
  } else if (carrier === "USPS") {
    const inUsps = shipDate >= "2026-10-04" && shipDate <= "2027-01-17";
    windowStatus = inUsps ? "USPS Window Active (Oct 4–Jan 17)" : "Outside USPS Peak Window — Phantom Peak if billed";
    if (inUsps) {
      const peak6 = baseRate * 0.06;
      const temp8 = baseRate * 0.08;
      totalPerParcel = peak6 + temp8;
      lines.push(`USPS 6% Q4 Peak Surcharge: ${sym}${peak6.toFixed(2)}`);
      lines.push(`USPS 8% Temporary Demand Surcharge: ${sym}${temp8.toFixed(2)}`);
      lines.push(`Combined Stacked Rate (6% + 8% = 14% base; 14.48% compounded): ${sym}${totalPerParcel.toFixed(2)}`);
    }
  } else {
    const inAmz = shipDate >= "2026-10-15" && shipDate <= "2027-01-14";
    windowStatus = inAmz ? "Amazon FBA / Peak Active (Oct 15–Jan 14)" : "Outside Amazon Peak Window";
    if (inAmz) {
      const unitPeak = 0.32;
      const fuel = baseRate * 0.035;
      totalPerParcel = unitPeak + fuel;
      lines.push(`Amazon FBA Peak Fulfillment Fee: +${sym}${unitPeak.toFixed(2)} / unit`);
      lines.push(`Amazon 3.5% Peak Fuel Surcharge: +${sym}${fuel.toFixed(2)}`);
    }
  }

  if (lines.length === 0) {
    lines.push(`Total Active Carrier Peak Surcharge on ${shipDate}: ${sym}0.00`);
  }

  document.getElementById("pkWindowOut").textContent = windowStatus;
  document.getElementById("pkTotalPerParcel").textContent = `${sym}${totalPerParcel.toFixed(2)} / parcel`;
  document.getElementById("pkMonthlyExposure").textContent = `${sym}${(totalPerParcel * monthlyVol).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} / month across ${monthlyVol.toLocaleString("en-US")} parcels`;

  const listEl = document.getElementById("pkBreakdownList");
  listEl.innerHTML = "";
  lines.forEach((txt) => {
    const div = document.createElement("div");
    div.textContent = txt;
    listEl.appendChild(div);
  });
}

["pkCarrier", "pkShipDate", "pkUnitSystem", "pkLen", "pkWid", "pkHei", "pkWt", "pkBaseRate", "pkMonthlyVol"].forEach((id) => {
  const el = document.getElementById(id);
  if (el) {
    el.addEventListener("input", computePeakEstimate);
    el.addEventListener("change", computePeakEstimate);
  }
});
computePeakEstimate();
