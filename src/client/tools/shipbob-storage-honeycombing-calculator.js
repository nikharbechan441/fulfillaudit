function updateHoneycombCalc() {
  const l = Math.max(0.1, Number(document.getElementById("hcLen").value) || 0.1);
  const w = Math.max(0.1, Number(document.getElementById("hcWid").value) || 0.1);
  const h = Math.max(0.1, Number(document.getElementById("hcHei").value) || 0.1);
  const units = Math.max(1, Number(document.getElementById("hcUnits").value) || 1);
  const locs = Math.max(1, Number(document.getElementById("hcLocations").value) || 1);
  const tier = document.getElementById("hcLocType").value || "PALLET";
  const oz = Math.max(0.1, Number(document.getElementById("hcOz").value) || 0.1);
  const orders = Math.max(0, Number(document.getElementById("hcOrders").value) || 0);

  const cubic = l * w * h * units;
  const locMeta = {
    BIN: { rate: 5, cap: 1617, label: "Bin ($5/mo <= 1,617 in³)" },
    SHELF: { rate: 10, cap: 11592, label: "Shelf ($10/mo <= 11,592 in³)" },
    PALLET: { rate: 40, cap: 76800, label: "Pallet ($40/mo)" }
  };
  const active = locMeta[tier] || locMeta.PALLET;
  const opt = cubic <= 1617 ? locMeta.BIN : (cubic <= 11592 ? locMeta.SHELF : locMeta.PALLET);
  const airPct = Math.max(0, Math.min(99.9, (1 - Math.min(cubic, active.cap) / active.cap) * 100));
  const airWasteMo = Math.max(0, (active.rate - opt.rate) * locs);

  const inCliff = oz > 15.0 && oz < 16.0;
  const cliffMo = inCliff ? orders * 2.83 : 0;
  const totalMo = airWasteMo + cliffMo;
  const totalYr = Math.round(totalMo * 12);

  document.getElementById("hcCubicOut").textContent = `${Math.round(cubic).toLocaleString("en-US")} in³`;
  document.getElementById("hcAirPctOut").textContent = `${airPct.toFixed(1)}% Air`;
  document.getElementById("hcBestTierOut").textContent = opt.label;

  const cliffCard = document.getElementById("hcResCliffCard");
  if (inCliff) {
    cliffCard.className = "rounded-lg border border-[#FECDCA] bg-[#FEF3F2] p-3 text-xs text-[#7A271A]";
    cliffCard.textContent = `15.01–15.99 oz Residential Cliff Alert: ${oz.toFixed(2)} oz sits inside the sub-1 lb $2.83/order residential surcharge trap ($${cliffMo.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}/mo across ${orders} orders).`;
  } else {
    cliffCard.className = "rounded-lg border border-[#065F46] bg-[#ECFDF5] p-3 text-xs text-[#065F46]";
    cliffCard.textContent = `${oz.toFixed(2)} oz is outside the 15.01–15.99 oz Residential Surcharge ($2.83) cliff window ($0.00 cliff leakage).`;
  }

  document.getElementById("hcTotalAnnualOut").textContent = `$${totalYr.toLocaleString("en-US")} / yr`;
  document.getElementById("hcMonthlyBreakdown").textContent = `$${airWasteMo.toFixed(2)}/mo Air Storage + $${cliffMo.toFixed(2)}/mo 15 oz Cliff ($${totalMo.toFixed(2)}/mo total)`;
}

["hcLen", "hcWid", "hcHei", "hcUnits", "hcLocations", "hcLocType", "hcOz", "hcOrders"].forEach((id) => {
  const el = document.getElementById(id);
  if (el) {
    el.addEventListener("input", updateHoneycombCalc);
    el.addEventListener("change", updateHoneycombCalc);
  }
});
updateHoneycombCalc();
