function buildDisputeLetter() {
  const tpl = document.getElementById("dlTemplate").value || "CLAUSE57_FULL";
  const provider = (document.getElementById("dlProvider").value || "ShipBob").trim();
  const brand = (document.getElementById("dlBrand").value || "Merchant Account").trim();
  const invs = (document.getElementById("dlInvoiceIds").value || "INV-2026").trim();
  const refs = (document.getElementById("dlRefs").value || "SB-REF").trim();
  const amt = (document.getElementById("dlAmount").value || "0.00").replace(/[^0-9.,]/g, "") || "0.00";
  const invDate = (document.getElementById("dlInvDate").value || "2026-11-08").trim();

  let subject = "";
  let body = "";

  if (tpl === "LIT_13_1") {
    subject = `[Claims Portal Escalation] Unclaimed LIT / NCT Filings — ${brand} (${refs})`;
    body = [
      `Subject: ${subject}`,
      ``,
      `Hello ${provider} Claims & Merchant Care Team,`,
      ``,
      `We are submitting documented No-Carrier-Tracking (0–30 days post-EDD) and Lost-in-Transit (7–45 days post-EDD) claims for ${brand} covering shipment reference(s): ${refs} (earliest ship/EDD reference: ${invDate}).`,
      ``,
      `Per ${provider} November 2026 Terms of Service Clause 13.1:`,
      `1. Uninsured non-Economy Lost-in-Transit claims filed within 7–45 calendar days past EDD carry a $100.00 maximum reimbursement cap (or $25.00 for Standard Economy) settled following carrier claim resolution.`,
      `2. Stalled labels with zero carrier origin scans inside 30 calendar days past EDD qualify for a full fulfillment & label fee refund under NCT billing rules.`,
      ``,
      `Total Claim Value Submitted: $${amt} USD across ${refs}.`,
      `Attached: Itemized Claims Portal CSV export with Shipment IDs, tracking numbers, invoice dates, and EDD proof.`,
      ``,
      `Please confirm ticket receipt and target settlement date.`,
      ``,
      `Regards,`,
      `${brand} Operations & Finance`
    ].join("\n");
  } else if (tpl === "WRO_URO") {
    subject = `[Clause 5.7 Billing Dispute] WRO / URO Receiving Overcharges — Invoices ${invs}`;
    body = [
      `Subject: ${subject}`,
      ``,
      `Hello ${provider} Merchant Care & Receiving Team,`,
      ``,
      `Pursuant to the 30-calendar-day invoice dispute window (Clause 5.7), ${brand} formally disputes $${amt} USD in inbound receiving and Unidentified Receiving Order (URO) charges on invoice(s) ${invs} (invoice date: ${invDate}) affecting reference(s): ${refs}.`,
      ``,
      `Specifically, our reconciliation identified:`,
      `- $25/day Lack-of-WRO URO dock-hold penalties billed despite a valid, pre-created WRO ID attached in the portal.`,
      `- $10/day Barcode / Overage URO fees billed inside standard inbound receiving grace periods.`,
      `- Excess inbound labor hours billed above the 2-hour standard receiving allowance ($45/hr overrun rate) or duplicate Hub WRO charges without offsetting credit memo.`,
      ``,
      `Please review the attached WRO/ASN documentation and issue a credit memo of $${amt} USD prior to the 30-day deadline.`,
      ``,
      `Regards,`,
      `${brand} Supply Chain & Finance`
    ].join("\n");
  } else if (tpl === "POST_PEAK") {
    subject = `[Clause 5.7 Billing Dispute] Off-Window Peak Surcharges & Invalid AHS/LPS — Invoices ${invs}`;
    body = [
      `Subject: ${subject}`,
      ``,
      `Hello ${provider} Billing & Carrier Audit Team,`,
      ``,
      `Within the 30-day billing dispute window, ${brand} disputes $${amt} USD in off-calendar peak demand and dimensional surcharges on invoice(s) ${invs} (earliest date: ${invDate}) for shipments ${refs}.`,
      ``,
      `Audit basis:`,
      `- Peak Cutoff Violations: 2026 carrier demand surcharges billed outside published effective dates (post-Jan 16 UPS / post-Jan 17 FedEx & USPS cutoffs, or prior to carrier Peak start).`,
      `- Double Surcharges & Dim Divisor: Additional Handling (AHS) stacked on Large Package Surcharge (LPS) shipments (AHS is waived when LPS applies), and cartons below CEIL() AHS/LPS physical or cubic thresholds.`,
      `- Sub-1 lb Residential Surcharge Cliffs (15.01–15.99 oz @ $2.83) on sub-1 lb eligible parcels.`,
      ``,
      `Please issue an invoice credit memo totaling $${amt} USD for the referenced shipment IDs.`,
      ``,
      `Regards,`,
      `${brand} Finance & Operations`
    ].join("\n");
  } else {
    subject = `[Clause 5.7 Billing Dispute Notice] $${amt} USD Credit Request — Invoices ${invs}`;
    body = [
      `Subject: ${subject}`,
      ``,
      `To: ${provider} Billing & Merchant Reconciliation Team`,
      `From: ${brand}`,
      `Earliest Referenced Invoice Date: ${invDate}`,
      `Referenced Invoices: ${invs}`,
      `Affected References: ${refs}`,
      ``,
      `Pursuant to Clause 5.7 (30-calendar-day written billing dispute window), ${brand} hereby preserves its dispute rights and requests an itemized billing credit totaling $${amt} USD covering:`,
      `- Duplicate Shipment ID / Fee Type charges not offset by a Credits statement`,
      `- Off-window 2026 Peak Demand surcharges and invalid / stacked AHS/LPS dimensional fees`,
      `- Sub-1 lb Residential Surcharge ($2.83) cliff charges on 15.01–15.99 oz parcels`,
      `- Storage Honeycombing (Bin <=1,617 in³ / Shelf <=11,592 in³ SKUs billed at Pallet $40/mo)`,
      `- Inbound WRO/URO ($25/d Lack of WRO, $10/d Barcode/Overage) and >2h labor overruns`,
      ``,
      `Any stalled Lost-in-Transit claims are separated from this invoice credit demand and filed concurrently via the Claims Portal under Clause 13.1 (7–45d post-EDD, $100 uninsured post-carrier settlement cap).`,
      ``,
      `Please confirm ticket ID and credit memo posting timeline within 5 business days.`,
      ``,
      `Sincerely,`,
      `${brand} Finance & Operations`
    ].join("\n");
  }

  document.getElementById("dlPreview").value = body;
}

["dlTemplate", "dlProvider", "dlBrand", "dlInvoiceIds", "dlRefs", "dlAmount", "dlInvDate"].forEach((id) => {
  const el = document.getElementById(id);
  if (el) {
    el.addEventListener("input", buildDisputeLetter);
    el.addEventListener("change", buildDisputeLetter);
  }
});

document.getElementById("dlCopyBtn").addEventListener("click", async () => {
  const text = document.getElementById("dlPreview").value;
  try {
    await navigator.clipboard.writeText(text);
    document.getElementById("dlStatus").textContent = "Copied dispute ticket text to clipboard (0 bytes sent).";
  } catch {
    const ta = document.getElementById("dlPreview");
    ta.select();
    document.execCommand("copy");
    document.getElementById("dlStatus").textContent = "Copied dispute ticket text to clipboard.";
  }
});

document.getElementById("dlDownloadBtn").addEventListener("click", () => {
  const text = document.getElementById("dlPreview").value;
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const u = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = u;
  a.download = "fulfillaudit_dispute_letter.txt";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(u);
  document.getElementById("dlStatus").textContent = "Downloaded fulfillaudit_dispute_letter.txt locally.";
});

buildDisputeLetter();
