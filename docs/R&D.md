# Implementation Plan — Modules & Screens

Order below = build sequence (foundation first, then flow order).

---

## 1. Menu Management Module *(build first — foundation for everything else)*

**Screens — all 3 prompted/built in Stitch ✅:**
1. **Menu Overview Screen** *(main hub)* — All categories/items in one scrollable view. Availability Toggle lives inline here (tap, not a separate screen) to minimize clicks.
2. **Add/Edit Item Screen** — Single form covering Item Master (name, price, category) + Item Code Assignment together, since both are always needed at once.
3. **Manage Categories Screen** *(panel, not full page)* — Add/rename/reorder categories. Used less often, so kept lightweight and separate.

**In scope for this sprint:**
- Category Management — groups items into sections (Starters, Main Course, etc.); drives browsing + kitchen routing
- Item Master — core record per item: name, description, base price, category, image (optional); source of truth for all other modules
- Item Code Assignment — unique short code per item (e.g. B04); powers Item Code Entry in Order Taking
- Availability Toggle — real-time in-stock/out-of-stock marking

**Deferred (documented, not built this sprint):**
- Variation & Add-on Configuration
- Pricing Rules (basic per-item price only for now; area-wise/dine-in vs. takeaway pricing deferred)
- Menu Timing / Scheduling
- Combo/Bundle Builder
- Tax Mapping

---

## 2. Order Taking Module

**Screen — prompted/built in Stitch ✅:** Order Taking Screen (single screen, all sub-modules below live on it)

- Order Type Selector — dine-in / takeaway / delivery, decided first; gates which fields appear next
- Item Code Entry *(Core Highlight)* — type a short code, item added instantly, no browsing needed
- Menu Display *(Fallback/Browse Mode)* — visual browse path for when code isn't known
- Variation & Add-on Picker — item-specific customization once added
- Quantity Selector — adjust qty without re-entering code
- Table/Customer Assignment — links order to table or customer/address
- Search/Filter Bar — secondary lookup path
- Order Notes — free-text for edge cases (e.g. "no onions")
- Running Order Preview — live view of everything added, for verification

---

## 3. Cart / Order Summary Module

- Running Cart View
- Edit/Remove Item
- Subtotal Calculation
- Send to Kitchen (KOT Trigger)

---

## 4. Billing Module

**Screen — this sprint (1 only), ✅ prompted (includes inline payment method tracking, see Module 5):**
- **Final Bill Screen** *(main and only screen this sprint)* — itemized bill: items, tax breakdown, discount applied, grand total, plus inline "Mark as Paid via Cash/Card/UPI" row and a "Close Order" action. Bill Generation + Tax Calculation Display live together here.

**In scope this sprint:**
- Bill Generation Screen (folded into Final Bill Screen above)
- Tax Calculation Display (folded into Final Bill Screen above)
- Discount/Coupon Entry — not a separate screen; handled as a lightweight inline popup triggered by the existing "Discount" button in the Order Taking screen's bottom action bar

**Deferred (documented, not built this sprint):**
- Split Bill Screen — dividing one order across multiple people/payments
- Merge Bill Screen — combining multiple tables/orders into a single bill

---

## 5. Payment Module *(simplified — this system does not process real payments, only tracks method used)*

**Screens: 0 — fully absorbed into the Final Bill Screen (Module 4). ✅ Prompted.**

- Payment Method Selector — inline row on Final Bill Screen: tap Cash / Card / UPI to log method, no separate screen
- Mark Order as Paid & Closed — happens instantly on method selection; "Close Order" button stays disabled until a method is picked

**Dropped from scope entirely (not deferred — not needed since there's no real payment processing):**
- Split Payment Across Methods
- Payment Confirmation Screen
- Print/Share Receipt *(can be revisited later if needed)*

---

## 6. Table Status Module *(new — added mid-project, identified as a required gap)*

**Screen — 1 only, ✅ prompted (includes Order Preview popup):**
- **Table Status Screen** *(new home/landing screen)* — full-screen, edge-to-edge grid of table tiles. Free tables: white with black border, table number only. Active tables: filled orange-red, showing table number + running bill total stacked. Entry point for the whole app — reached first, before Order Taking.

**Sub-behavior:**
- Legend row (Active/Free color key) below top bar
- Top bar includes a "TAKEAWAY / DELIVERY" shortcut for non-table orders
- Tapping a FREE tile → opens blank Order Taking Screen, pre-set to that table number
- Tapping an ACTIVE tile → opens an **Order Preview popup** (not a full screen) showing: itemized list of what's actually been ordered (real food items, not just a total) + Subtotal/Tax/Total, with two actions — "EDIT ORDER" (goes to full Order Taking screen, pre-populated) and "VIEW BILL" (goes to Final Bill Screen for that table)

**Scope decision:** deliberately excludes table capacity, occupancy timers, waiter assignment, and reservation status — kept to exactly "see status, tap, see order" per explicit requirement.

---

## 7. Sales Overview Module *(new — added mid-project, identified as a required gap)*

**Screen — 1 only, 🔶 prompted, one follow-up fix pending:**
- **Sales Overview Screen** — reached via a "SALES" button in the Table Status Screen's top bar. Detailed ledger (not a full analytics report): one card per order, showing actual food items ordered (name + qty + price), each order's own total, rolling up to a day total (week view) and a final grand total.

**Structure:**
- Date toggle row: TODAY / THIS WEEK / PICK A DATE (Today selected by default)
- Order cards: header (order #, table/type, time), itemized food list, order total per card
- Week view: cards grouped under day sub-headers, each day followed by a day total row
- ✅ Per-order totals confirmed working in build (see screenshot: #128 $50.50, #127 $18.50, #126 $100.00, including a discount line example)
- 🔶 **Pending fix:** the fixed bottom summary bar (Today's Total / Week Total — grand total across all orders shown) did not render in the first build; follow-up prompt written and ready to apply — sticky bar at the bottom of the viewport, bigger/bolder than any individual order total, showing combined count + grand total, with text changing per active tab (Today's Total / Week Total / [Date]'s Total)

**Scope decision:** explicitly no charts, graphs, or bars — text/table/card based only, per requirement that this stay a lightweight pulse-check, not a full report.