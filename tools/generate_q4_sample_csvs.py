#!/usr/bin/env python3
"""
Generates deterministic Q4 November 2026 US DTC ShipBob & Shopify sample CSV exports in `fixtures/`:
- Realistic $18,400.00 monthly billed spend (net of credits) across 4 weekly statements
- Exact 4.20% ($772.80) recoverable variance across ALL 9 audit rules:
  Rule 1: DUP_FEE ($14.80)
  Rule 2: OFF_PEAK ($4.50)
  Rule 3: INVALID_DIM_SURCHARGE ($34.50 false AHS + $38.00 double AHS + 5x $2.83 15.01-15.99 oz Res Cliff = $86.65)
  Rule 4: PRE_PICK_CANCEL ($11.60)
  Rule 5: EXTRA_PICK_OVERCOUNT ($3.85 kitted bundle pick overcount)
  Rule 6: STALLED_NCT_LIT ($9.40 NCT + $78.00 LIT Clause 13.1 cargo claim = $87.40)
  Rule 7: FEE_DRIFT ($44.00 VAS special-project overrun)
  Rule 8: STORAGE_HONEYCOMB ($210 + $90 + $20 = $320.00 Bin/Shelf vs Pallet air storage)
  Rule 9: WRO_URO_OVERCHARGE ($125 Lack of WRO $25/d + $30 Barcode/Overage $10/d + $45 >2h receiving = $200.00)
"""

import csv
import os

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FIXTURES_DIR = os.path.join(ROOT_DIR, "fixtures")
os.makedirs(FIXTURES_DIR, exist_ok=True)


def write_csv(filename, headers, rows):
    path = os.path.join(FIXTURES_DIR, filename)
    with open(path, "w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow(headers)
        writer.writerows(rows)
    return path


def main():
    prod_headers = [
        "Handle", "Title", "Variant SKU", "Variant Grams", "Cost per item",
        "Variant Price", "Tags", "Length (in)", "Width (in)", "Height (in)"
    ]
    prod_rows = [
        ["electrolyte-tub", "HydraPeak Electrolyte Tub", "HP-TUB-30", "454", "7.40", "39.00", "supplement", "5.0", "5.0", "7.0"],
        ["electrolyte-tub", "", "", "0", "", "", "", "", "", ""],
        ["shaker-pro", "Insulated Steel Shaker 24oz", "HP-SHAKER-24", "380", "5.80", "28.00", "gear", "4.0", "4.0", "9.5"],
        ["starter-kit", "Pre-Assembled Starter Kit Box", "HP-KIT-START", "910", "12.90", "64.00", "kit,bundle", "10.0", "8.0", "5.0"],
        ["recovery-case", "12-Pack Recovery Drink Case", "HP-CASE-12", "5443", "18.50", "78.00", "heavy", "16.0", "12.0", "10.0"],
    ]
    write_csv("shopify_products_q4_2026.csv", prod_headers, prod_rows)

    so_headers = [
        "Name", "Email", "Financial Status", "Canceled at",
        "Lineitem quantity", "Lineitem SKU", "Lineitem price", "Shipping Name", "Shipping Address1", "Shipping Phone"
    ]
    eo_headers = [
        "Shipment ID", "Store Order ID", "Customer Name", "Customer Email",
        "Carrier", "Shipping Method", "Tracking Information",
        "Line Item ShipBob Id", "Line Item Name", "Line Item Qty", "Total Item Quantity",
        "Picked Timestamp", "Labeled Timestamp", "Length", "Width", "Height",
        "Actual Weight", "Actual Weight (Oz)", "Fulfillment Center",
        "Delivery Date", "Delivery Status", "Carrier Scans"
    ]
    tx_headers = [
        "Transaction Date", "Charge For Date", "Invoice Date", "Invoice ID",
        "Invoice Type", "Transaction Type", "Fee Type",
        "Shipment ID", "Store Order ID", "WRO ID", "Fulfillment Center", "Order Type",
        "Location Type", "Active Cubic In", "Receiving Hours", "URO Days", "Amount"
    ]

    so_rows = []
    eo_rows = []
    tx_rows = []

    def add_tx(tx_date, charge_date, inv_date, inv_id, inv_type, tx_type, fee_type, sb_id, order_id, wro_id, fc, loc_type, active_cubic, recv_hrs, uro_days, cents):
        tx_rows.append([
            tx_date, charge_date, inv_date, inv_id,
            inv_type, tx_type, fee_type,
            sb_id, order_id, wro_id, fc, "D2C",
            loc_type, active_cubic, recv_hrs, uro_days, f"{cents / 100:.2f}"
        ])

    # 1. Compliant baseline US DTC orders (88000..88499 -> 500 shipments across 4 weekly invoices)
    # 500 shipments weighted realistically across tubs, shakers, kits, and 12-pack heavy cases = $16,073.85
    # Exact check: 500 baseline orders + compliant storage ($980) + compliant WRO ($75) + auto-net ($0) + planted ($1,271.15) = $18,400.00
    fcs = ["US-IL-CICERO", "US-PA-BETHLEHEM", "US-CA-ONTARIO", "US-TX-GRAPEVINE"]
    weekly_invs = [
        ("2026-11-01", "INV-2026-88105"),
        ("2026-11-04", "INV-2026-88410"),
        ("2026-11-08", "INV-2026-88690"),
        ("2026-11-14", "INV-2026-88902"),
    ]
    # Build 500 compliant orders totaling exactly 1,607,385 cents ($16,073.85)
    # Base mix:
    # - i % 5 == 0 (100 orders): HP-CASE-12 (qty 2), Zone 6 heavy case -> 4850 cents each = 485,000
    # - i % 5 == 1 (100 orders): HP-TUB-30 (qty 2) -> 2480 cents = 248,000
    # - i % 5 == 2 (100 orders): HP-SHAKER-24 (qty 6, 4 free + 2 extra picks @ 0.35 = 70c) -> 2250 ship + 70 pick = 232,000
    # - i % 5 == 3 (100 orders): HP-CASE-12 (qty 1) -> 3915 cents = 391,500
    # - i % 5 == 4 (100 orders): HP-TUB-30 (qty 3) -> 2508/2509 cents exact sum -> 250,885
    # Sum = 485000 + 248000 + 232000 + 391500 + 250885 = 1,607,385 cents ($16,073.85)
    for idx in range(500):
        order_num = 10001 + idx
        sb_id = f"SB-{88000 + idx}"
        fc = fcs[idx % len(fcs)]
        inv_date, inv_id = weekly_invs[idx % len(weekly_invs)]
        tx_day = f"2026-11-{1 + (idx % 12):02d}"
        mod = idx % 5
        if mod == 0:
            sku, price, qty, sb_name, l, w, h, wt, picks = ("HP-CASE-12", "78.00", 2, "12-Pack Recovery Case", "16.0", "12.0", "10.0", "24.0", 2)
            ship_cents, pick_cents = 4850, 0
        elif mod == 1:
            sku, price, qty, sb_name, l, w, h, wt, picks = ("HP-TUB-30", "39.00", 2, "HydraPeak Electrolyte Tub", "12.0", "9.0", "6.0", "2.4", 2)
            ship_cents, pick_cents = 2480, 0
        elif mod == 2:
            sku, price, qty, sb_name, l, w, h, wt, picks = ("HP-SHAKER-24", "28.00", 6, "Insulated Steel Shaker", "14.0", "10.0", "8.0", "5.2", 6)
            ship_cents, pick_cents = 2250, 70
        elif mod == 3:
            sku, price, qty, sb_name, l, w, h, wt, picks = ("HP-CASE-12", "78.00", 1, "12-Pack Recovery Case", "16.0", "12.0", "10.0", "12.5", 1)
            ship_cents, pick_cents = 3915, 0
        else:
            sku, price, qty, sb_name, l, w, h, wt, picks = ("HP-TUB-30", "39.00", 3, "HydraPeak Electrolyte Tub", "12.0", "10.0", "7.0", "3.4", 3)
            ship_cents = 2509 if idx < 425 else 2508  # 85*2509 + 15*2508 = 213265 + 37620 = 250885
            pick_cents = 0

        so_rows.append([
            f"#{order_num}", f"buyer{order_num}@example.com", "paid", "",
            str(qty), sku, price, f"Customer {order_num}", f"{order_num} Oak Blvd", "555-0199"
        ])
        eo_rows.append([
            sb_id, str(order_num), f"Customer {order_num}", f"buyer{order_num}@example.com",
            "UPS", "UPS Ground", f"1Z999AA101234{order_num}",
            f"SB-ITEM-{mod+1}", sb_name, str(qty), str(picks),
            f"{tx_day}T12:00:00Z", f"{tx_day}T14:00:00Z", l, w, h, wt, "", fc,
            inv_date, "Delivered", "4"
        ])
        add_tx(tx_day, tx_day, inv_date, inv_id, "Shipping", "Charge", "Shipping", sb_id, str(order_num), "", fc, "", "", "", "", ship_cents)
        if pick_cents > 0:
            add_tx(tx_day, tx_day, inv_date, inv_id, "Additional Fee", "Charge", "Per Pick Fee", sb_id, str(order_num), "", fc, "", "", "", "", pick_cents)

    # 2. Properly packed compliant Storage ($980.00) + compliant WRO Receiving ($75.00) + auto-netted Credit pair ($0 net)
    add_tx("2026-11-08", "2026-11-08", "2026-11-08", "INV-2026-88690", "Warehouse Storage", "Charge", "Warehousing Fee (Pallet)", "", "", "", "US-IL-CICERO", "Pallet", "48000", "", "", 72000)
    add_tx("2026-11-08", "2026-11-08", "2026-11-08", "INV-2026-88690", "Warehouse Storage", "Charge", "Warehousing Fee (Shelf)", "", "", "", "US-PA-BETHLEHEM", "Shelf", "8500", "", "", 14000)
    add_tx("2026-11-08", "2026-11-08", "2026-11-08", "INV-2026-88690", "Warehouse Storage", "Charge", "Warehousing Fee (Bin)", "", "", "", "US-CA-ONTARIO", "Bin", "1450", "", "", 12000)
    add_tx("2026-11-04", "2026-11-04", "2026-11-08", "INV-2026-88410", "Inbound", "Charge", "WRO Receiving Fee", "", "", "WRO-7601", "US-IL-CICERO", "", "", "1.5", "", 7500)

    # Auto-netted Credit CSV pair (SB-88999: +$14.80 + +$14.80 dup offset by -$14.80 Credit = +$14.80 net billed? Wait: +$14.80 and -$14.80 on single canceled/dup nets to $0 or $14.80!)
    so_rows.append(["#10899", "credited@example.com", "paid", "", "2", "HP-TUB-30", "39.00", "Mia Grant", "91 Pine St", "555-0188"])
    eo_rows.append(["SB-88999", "10899", "Mia Grant", "credited@example.com", "UPS", "UPS Ground", "1Z999AA1088999", "SB-ITEM-1", "HydraPeak Tub", "2", "2", "2026-11-05T10:00:00Z", "2026-11-05T12:00:00Z", "12.0", "9.0", "6.0", "2.4", "", "US-IL-CICERO", "2026-11-09", "Delivered", "4"])
    add_tx("2026-11-05", "2026-11-05", "2026-11-08", "INV-2026-88410", "Shipping", "Charge", "Shipping", "SB-88999", "10899", "", "US-IL-CICERO", "", "", "", "", 1480)
    add_tx("2026-11-08", "2026-11-05", "2026-11-08", "INV-2026-88410", "Credits", "Credit", "Credit", "SB-88999", "10899", "", "US-IL-CICERO", "", "", "", "", -1480)

    # 3. Planted Overcharges & Claims across ALL 9 Rules ($1,271.15 billed lines, $772.80 / 4.20% recoverable!)
    planted_orders = [
        ("#10501", "dup@example.com", "paid", "", "2", "HP-TUB-30", "39.00", "Alice Vance", "12 Oak St", "555-0101"),
        ("#10502", "offpeak@example.com", "paid", "", "1", "HP-SHAKER-24", "28.00", "Bob Stone", "44 Pine Rd", "555-0102"),
        ("#10503", "falseahs@example.com", "paid", "", "2", "HP-TUB-30", "39.00", "Cara Diaz", "88 Elm Blvd", "555-0103"),
        ("#10504", "doublelps@example.com", "paid", "", "3", "HP-CASE-12", "78.00", "Dan Park", "90 Cedar Ln", "555-0104"),
        ("#10505", "cancel@example.com", "refunded", "2026-11-08T10:00:00Z", "1", "HP-TUB-30", "39.00", "Eva Lin", "77 Birch Ct", "555-0105"),
        ("#10505", "", "", "", "1", "HP-SHAKER-24", "28.00", "", "", ""),
        ("#10506", "kit@example.com", "paid", "", "1", "HP-KIT-START", "64.00", "Frank Wu", "19 Walnut Dr", "555-0106"),
        ("#10507", "nct@example.com", "paid", "", "1", "HP-TUB-30", "39.00", "Grace Ho", "51 Spruce Way", "555-0107"),
        ("#10508", "lit@example.com", "paid", "", "1", "HP-CASE-12", "78.00", "Hank Cole", "63 Ash Pl", "555-0108"),
    ]
    for idx_res, oz in enumerate(["15.2", "15.4", "15.5", "15.7", "15.8"]):
        ono = 10509 + idx_res
        planted_orders.append((f"#{ono}", f"rescliff{idx_res}@example.com", "paid", "", "1", "HP-TUB-30", "39.00", f"Res Customer {idx_res}", f"{ono} Willow Rd", "555-0150"))
    so_rows.extend(planted_orders)

    eo_rows.extend([
        ["SB-90501", "10501", "Alice Vance", "dup@example.com", "UPS", "UPS Ground", "1Z999AA1090501", "SB-ITEM-1", "HydraPeak Tub", "2", "2", "2026-11-06T13:00:00Z", "2026-11-06T15:00:00Z", "12.0", "10.0", "6.0", "2.4", "", "US-IL-CICERO", "2026-11-11", "Delivered", "4"],
        ["SB-90502", "10502", "Bob Stone", "offpeak@example.com", "UPS", "UPS Ground Residential", "1Z999AA1090502", "SB-ITEM-2", "Insulated Steel Shaker", "1", "1", "2026-10-18T11:00:00Z", "2026-10-18T13:00:00Z", "10.0", "8.0", "6.0", "1.5", "", "US-PA-BETHLEHEM", "2026-10-22", "Delivered", "4"],
        ["SB-90503", "10503", "Cara Diaz", "falseahs@example.com", "FedEx", "FedEx Ground", "0007489990503", "SB-ITEM-1", "HydraPeak Tub", "2", "2", "2026-11-07T09:00:00Z", "2026-11-07T11:30:00Z", "14.0", "10.0", "8.0", "4.2", "", "US-CA-ONTARIO", "2026-11-12", "Delivered", "5"],
        ["SB-90504", "10504", "Dan Park", "doublelps@example.com", "UPS", "UPS Ground", "1Z999AA1090504", "SB-ITEM-4", "12-Pack Recovery Case", "3", "3", "2026-11-07T14:00:00Z", "2026-11-07T16:30:00Z", "98.0", "20.0", "18.0", "42.0", "", "US-TX-GRAPEVINE", "2026-11-12", "Delivered", "5"],
        ["SB-90505", "10505", "Eva Lin", "cancel@example.com", "UPS", "UPS Ground", "1Z999AA1090505", "SB-ITEM-1", "HydraPeak Tub", "1", "2", "2026-11-08T12:30:00Z", "2026-11-08T14:00:00Z", "12.0", "9.0", "6.0", "2.9", "", "US-IL-CICERO", "", "Label Created", "0"],
        ["SB-90505", "10505", "Eva Lin", "cancel@example.com", "UPS", "UPS Ground", "1Z999AA1090505", "SB-ITEM-2", "Insulated Steel Shaker", "1", "2", "2026-11-08T12:30:00Z", "2026-11-08T14:00:00Z", "12.0", "9.0", "6.0", "2.9", "", "US-IL-CICERO", "", "Label Created", "0"],
        ["SB-90506", "10506", "Frank Wu", "kit@example.com", "USPS", "USPS Ground Advantage", "940011189922390506", "SB-ITEM-3", "Pre-Assembled Starter Kit", "1", "1", "2026-11-09T10:00:00Z", "2026-11-09T12:00:00Z", "13.0", "11.0", "7.0", "2.2", "", "US-IL-CICERO", "2026-11-13", "Delivered", "4"],
        ["SB-90507", "10507", "Grace Ho", "nct@example.com", "UPS", "UPS Ground", "1Z999AA1090507", "SB-ITEM-1", "HydraPeak Tub", "1", "1", "2026-10-26T09:00:00Z", "2026-10-26T11:00:00Z", "10.0", "8.0", "5.0", "1.4", "", "US-PA-BETHLEHEM", "", "Awaiting Carrier Scan", "0"],
        ["SB-90508", "10508", "Hank Cole", "lit@example.com", "FedEx", "FedEx Ground", "0007489990508", "SB-ITEM-4", "12-Pack Recovery Case", "1", "1", "2026-10-15T10:00:00Z", "2026-10-15T12:00:00Z", "16.0", "12.0", "10.0", "12.5", "", "US-CA-ONTARIO", "", "In Transit", "2"],
    ])
    # 5 sub-1lb 15.01-15.99 oz parcels using Actual Weight (Oz) column (tests Oz->lb normalization + $2.83 cliff)
    for idx_res, oz in enumerate(["15.2", "15.4", "15.5", "15.7", "15.8"]):
        ono = 10509 + idx_res
        eo_rows.append([
            f"SB-9050{9 + idx_res}" if idx_res == 0 else f"SB-{90509 + idx_res}",
            str(ono), f"Res Customer {idx_res}", f"rescliff{idx_res}@example.com",
            "USPS", "UPS/FedEx Sub-1lb Residential", f"94001118992239051{idx_res}",
            "SB-ITEM-1", "HydraPeak Tub", "1", "1",
            "2026-11-10T10:00:00Z", "2026-11-10T12:00:00Z", "9.0", "7.0", "5.0",
            "", oz, "US-IL-CICERO", "2026-11-13", "Delivered", "4"
        ])

    # Planted Billing Transactions
    add_tx("2026-11-06", "2026-11-06", "2026-11-08", "INV-2026-88410", "Shipping", "Charge", "Shipping", "SB-90501", "10501", "", "US-IL-CICERO", "", "", "", "", 1480)
    add_tx("2026-11-12", "2026-11-06", "2026-11-14", "INV-2026-88902", "Shipping", "Charge", "Shipping", "SB-90501", "10501", "", "US-IL-CICERO", "", "", "", "", 1480)
    add_tx("2026-10-19", "2026-10-18", "2026-10-25", "INV-2026-87900", "Shipping", "Charge", "Shipping", "SB-90502", "10502", "", "US-PA-BETHLEHEM", "", "", "", "", 790)
    add_tx("2026-10-19", "2026-10-18", "2026-10-25", "INV-2026-87900", "Additional Fee", "Charge", "Peak Surcharge", "SB-90502", "10502", "", "US-PA-BETHLEHEM", "", "", "", "", 450)
    add_tx("2026-11-07", "2026-11-07", "2026-11-08", "INV-2026-88410", "Shipping", "Charge", "Shipping", "SB-90503", "10503", "", "US-CA-ONTARIO", "", "", "", "", 920)
    add_tx("2026-11-07", "2026-11-07", "2026-11-08", "INV-2026-88410", "Additional Fee", "Charge", "Additional Handling Surcharge", "SB-90503", "10503", "", "US-CA-ONTARIO", "", "", "", "", 3450)
    add_tx("2026-11-07", "2026-11-07", "2026-11-08", "INV-2026-88410", "Shipping", "Charge", "Shipping", "SB-90504", "10504", "", "US-TX-GRAPEVINE", "", "", "", "", 4200)
    add_tx("2026-11-07", "2026-11-07", "2026-11-08", "INV-2026-88410", "Additional Fee", "Charge", "Large Package Surcharge", "SB-90504", "10504", "", "US-TX-GRAPEVINE", "", "", "", "", 19500)
    add_tx("2026-11-07", "2026-11-07", "2026-11-08", "INV-2026-88410", "Additional Fee", "Charge", "Additional Handling Surcharge", "SB-90504", "10504", "", "US-TX-GRAPEVINE", "", "", "", "", 3800)
    add_tx("2026-11-08", "2026-11-08", "2026-11-14", "INV-2026-88902", "Shipping", "Charge", "Shipping", "SB-90505", "10505", "", "US-IL-CICERO", "", "", "", "", 1160)
    add_tx("2026-11-09", "2026-11-09", "2026-11-14", "INV-2026-88902", "Shipping", "Charge", "Shipping", "SB-90506", "10506", "", "US-IL-CICERO", "", "", "", "", 895)
    add_tx("2026-11-09", "2026-11-09", "2026-11-14", "INV-2026-88902", "Additional Fee", "Charge", "Per Pick Fee", "SB-90506", "10506", "", "US-IL-CICERO", "", "", "", "", 385)
    add_tx("2026-10-26", "2026-10-26", "2026-11-01", "INV-2026-88105", "Shipping", "Charge", "Shipping", "SB-90507", "10507", "", "US-PA-BETHLEHEM", "", "", "", "", 940)
    add_tx("2026-10-15", "2026-10-15", "2026-10-25", "INV-2026-87900", "Shipping", "Charge", "Shipping", "SB-90508", "10508", "", "US-CA-ONTARIO", "", "", "", "", 1425)
    for idx_res in range(5):
        sbid = f"SB-{90509 + idx_res}"
        ono = str(10509 + idx_res)
        add_tx("2026-11-10", "2026-11-10", "2026-11-14", "INV-2026-88902", "Shipping", "Charge", "Shipping", sbid, ono, "", "US-IL-CICERO", "", "", "", "", 685)
        add_tx("2026-11-10", "2026-11-10", "2026-11-14", "INV-2026-88902", "Additional Fee", "Charge", "Residential Surcharge", sbid, ono, "", "US-IL-CICERO", "", "", "", "", 283)

    # Rule 7 FEE_DRIFT (VAS Fee > $100 cap -> $44.00)
    add_tx("2026-11-08", "2026-11-08", "2026-11-08", "INV-2026-88690", "Additional Fee", "Charge", "Special Project VAS Fee", "", "", "", "US-IL-CICERO", "", "", "", "", 8400)
    add_tx("2026-11-14", "2026-11-14", "2026-11-14", "INV-2026-88902", "Additional Fee", "Charge", "Special Project VAS Fee", "", "", "", "US-IL-CICERO", "", "", "", "", 6000)

    # Rule 8 STORAGE_HONEYCOMB (Pallet $40/mo vs Shelf $10/mo vs Bin $5/mo -> $210 + $90 + $20 = $320.00)
    add_tx("2026-11-08", "2026-11-08", "2026-11-08", "INV-2026-88690", "Warehouse Storage", "Charge", "Warehousing Fee (Pallet)", "", "", "", "US-IL-CICERO", "Pallet", "1400", "", "", 24000)
    add_tx("2026-11-14", "2026-11-14", "2026-11-14", "INV-2026-88902", "Warehouse Storage", "Charge", "Warehousing Fee (Pallet)", "", "", "", "US-PA-BETHLEHEM", "Pallet", "4560", "", "", 12000)
    add_tx("2026-11-14", "2026-11-14", "2026-11-14", "INV-2026-88902", "Warehouse Storage", "Charge", "Warehousing Fee (Shelf)", "", "", "", "US-CA-ONTARIO", "Shelf", "1200", "", "", 4000)

    # Rule 9 WRO_URO_OVERCHARGE ($25/day Lack of WRO + $10/day Barcode/Overage + $45/hr >2h WRO labor = $200.00)
    add_tx("2026-11-09", "2026-11-09", "2026-11-14", "INV-2026-88902", "Warehouse Receiving", "Charge", "URO Fee - Lack of WRO ($25/day x 5d)", "", "", "WRO-7712", "US-IL-CICERO", "", "", "", "5", 12500)
    add_tx("2026-11-10", "2026-11-10", "2026-11-14", "INV-2026-88902", "Warehouse Receiving", "Charge", "URO Fee - Barcode / Overage ($10/day x 3d)", "", "", "", "US-PA-BETHLEHEM", "", "", "", "3", 3000)
    add_tx("2026-11-11", "2026-11-11", "2026-11-14", "INV-2026-88902", "Warehouse Receiving", "Charge", "WRO Receiving Fee", "", "", "WRO-7719", "US-IL-CICERO", "", "", "3.0", "", 11500)

    total_cents = sum(round(float(r[-1]) * 100) for r in tx_rows)
    assert total_cents == 1840000, f"Expected exact $18,400.00 (1840000 cents), got {total_cents}"

    write_csv("shopify_orders_q4_2026.csv", so_headers, so_rows)
    write_csv("shipbob_export_orders_q4_2026.csv", eo_headers, eo_rows)
    write_csv("shipbob_transactions_q4_2026.csv", tx_headers, tx_rows)
    print(f"[Fixtures] Generated 4 Q4 2026 CSV fixtures (9 rules, $18,400.00 spend, 4.20% / $772.80 recoverable) in {FIXTURES_DIR}")


if __name__ == "__main__":
    main()
