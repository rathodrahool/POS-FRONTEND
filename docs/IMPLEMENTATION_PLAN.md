# POS-FRONTEND — Implementation Plan

> **Project:** Rapid Order POS  
> **Stack:** React 19 · TypeScript (strict) · Vite 6 · Tailwind CSS v4 · TanStack Query v5 · Zustand · React Router v7  
> **Design System:** Industrial Brutalism — flat, high-contrast, zero border-radius, Inter font, accent orange-red (#FF3B00)

---

## 📺 Screens (from Stitch)

| # | Screen | Route | Feature |
|---|--------|-------|---------|
| 1 | Order Taking Screen | `/pos` | `features/pos` |
| 2 | Table Status (Live Totals) | `/tables` | `features/tables` |
| 3 | Table Status with Order Preview | `/tables/:tableId` | `features/tables` |
| 4 | Menu Overview Screen | `/menu` | `features/menu` |
| 5 | Manage Categories Panel | `/menu/categories` | `features/menu` |
| 6 | Add/Edit Item Modal | `/menu/items/new` · `/menu/items/:id` | `features/menu` |
| 7 | Final Bill Screen | `/bill/:orderId` | `features/billing` |
| 8 | Final Bill Screen (Payment Logging) | `/bill/:orderId/pay` | `features/billing` |
| 9 | Sales Overview with Fixed Summary Bar | `/reports` | `features/reports` |

---

## 🏗️ Phase 0 — Design Token Foundation

**Goal:** One file to rule all fonts, sizes, spacing, borders, and transitions. No component touches raw values.

### File: `src/styles/tokens.css`

All design decisions live here as CSS Custom Properties:

```css
:root {
  /* ── Typography ── */
  --font-family-base:     'Inter', sans-serif;

  --font-size-xs:         12px;   /* chips, meta */
  --font-size-sm:         14px;   /* label-reg / label-bold */
  --font-size-base:       16px;   /* body-md, button-text */
  --font-size-lg:         18px;   /* body-lg */
  --font-size-xl:         20px;   /* headline-md */
  --font-size-2xl:        24px;   /* headline-lg */
  --font-size-price:      48px;   /* display-price */

  --font-weight-regular:  400;
  --font-weight-bold:     700;

  --line-height-tight:    16px;
  --line-height-normal:   20px;
  --line-height-relaxed:  24px;
  --line-height-loose:    32px;
  --line-height-price:    48px;

  --letter-spacing-price: -0.02em;

  /* ── Spacing ── */
  --spacing-xs:     4px;
  --spacing-sm:     8px;
  --spacing-md:     16px;
  --spacing-lg:     24px;
  --spacing-xl:     32px;
  --spacing-gutter: 2px;
  --spacing-edge:   16px;

  /* ── Borders ── */
  --border-width:         2px;
  --border-width-focus:   4px;
  --border-radius:        0px;   /* Industrial: all sharp corners */

  /* ── Transitions ── */
  --transition-fast:   100ms ease;
  --transition-normal: 200ms ease;
}
```

**Future changes:** edit ONE variable → updates every component automatically.  
**Dark mode / theme override:** add `[data-theme="dark"] { --font-size-base: 15px; }` block, zero component changes.

### File: `tailwind.config.ts`

Tailwind v4 reads the CSS variables via `@theme` directive — keeps Tailwind utilities and raw CSS in sync.

---

## 🧩 Phase 1 — Global Folder Structure

```
src/
├── styles/
│   └── tokens.css              # ← Phase 0: Single source of truth
├── app/
│   ├── App.tsx
│   ├── router.tsx              # React Router v7 routes (lazy-loaded)
│   └── providers.tsx           # QueryClientProvider + Router wrapping
├── components/
│   ├── layout/
│   │   ├── AppShell.tsx        # Wraps all pages (Sidebar + content area)
│   │   ├── Sidebar.tsx         # Nav: ORDERS, TABLES, MENU, STAFF, REPORTS
│   │   └── TopBar.tsx          # Section title + current time
│   └── ui/
│       ├── Button.tsx          # Primary (orange-red), Secondary (black), Ghost
│       ├── TabBar.tsx          # DINE-IN / TAKEAWAY / DELIVERY tabs
│       ├── Badge.tsx           # Status chips: OCCUPIED, FREE, RESERVED
│       ├── Modal.tsx           # Base modal shell (used by Add/Edit Item etc.)
│       ├── QuantityStepper.tsx # [−] [n] [+] component
│       ├── DataTable.tsx       # Row-based table (Bill, Sales Overview)
│       ├── StickyActionBar.tsx # Full-width fixed bottom bar (Send to Kitchen, Pay)
│       ├── StatusTag.tsx       # Table number + order status display
│       ├── PriceDisplay.tsx    # Bold right-aligned price with currency
│       └── EmptyState.tsx      # Empty list/no-data state
├── features/
│   ├── pos/                    # Order Taking Screen
│   ├── tables/                 # Table Status screens
│   ├── menu/                   # Menu Overview + Categories + Add/Edit Item
│   ├── billing/                # Final Bill screens
│   └── reports/                # Sales Overview
├── hooks/
│   └── useDebounce.ts          # Global utility hook (used 2+ features)
├── lib/
│   ├── axios.ts                # Axios instance with interceptors + error normalizer
│   ├── queryClient.ts          # TanStack Query client (staleTime defaults)
│   └── zustand.ts              # Zustand devtools wrapper
├── types/
│   ├── api.types.ts            # Shared API response envelope types
│   └── common.types.ts         # OrderType, TableStatus, PaymentMethod enums
└── utils/
    ├── formatPrice.ts          # ₹1,234.00 formatter
    ├── formatDate.ts           # Date/time formatters
    └── cn.ts                   # clsx + tailwind-merge
```

---

## 🗃️ Phase 2 — State Architecture

### Zustand Stores (global client state)

| Store | File | Manages |
|---|---|---|
| `useCartStore` | `features/pos/store/cart.store.ts` | Active order items, quantities, order type (dine-in/takeaway/delivery) |
| `useTableStore` | `features/tables/store/table.store.ts` | Selected table, table list cache |
| `useSessionStore` | `features/pos/store/session.store.ts` | Current cashier, shift info |

### TanStack Query (server state)

| Hook | Feature | Query Key |
|---|---|---|
| `useProducts(filters)` | pos, menu | `['products', filters]` |
| `useCategories()` | menu | `['categories']` |
| `useOrders()` | tables | `['orders']` |
| `useOrder(id)` | billing | `['orders', id]` |
| `useSalesReport(date)` | reports | `['sales-report', date]` |

### React Router (navigation)

All routes are **lazy-loaded** via `React.lazy()` + `Suspense` for zero bundle bloat at initial load.

---

## 🏗️ Phase 3 — Build Order (Screen by Screen)

### Step 1: Foundation ✦
- [ ] `src/styles/tokens.css` — design tokens
- [ ] `tailwind.config.ts` — wire tokens to Tailwind
- [ ] `src/utils/cn.ts`, `formatPrice.ts`, `formatDate.ts`
- [ ] `src/lib/axios.ts`, `queryClient.ts`, `zustand.ts`
- [ ] `src/types/common.types.ts`, `api.types.ts`
- [ ] `src/app/providers.tsx`, `router.tsx`

### Step 2: Layout Shell ✦
- [ ] `AppShell.tsx` — sidebar + content layout
- [ ] `Sidebar.tsx` — nav with active state via React Router
- [ ] `TopBar.tsx` — title + clock

### Step 3: Primitive UI Components ✦
- [ ] `Button.tsx`
- [ ] `TabBar.tsx`
- [ ] `Badge.tsx`
- [ ] `Modal.tsx`
- [ ] `QuantityStepper.tsx`
- [ ] `DataTable.tsx`
- [ ] `StickyActionBar.tsx`
- [ ] `StatusTag.tsx`
- [ ] `PriceDisplay.tsx`
- [ ] `EmptyState.tsx`

### Step 4: Order Taking Screen (`/pos`) ✦
- [ ] `features/pos/store/cart.store.ts`
- [ ] `features/pos/api/pos.api.ts`
- [ ] `features/pos/types/pos.types.ts`
- [ ] `features/pos/hooks/useCart.ts`
- [ ] `features/pos/components/MenuGrid.tsx`
- [ ] `features/pos/components/MenuItem.tsx`
- [ ] `features/pos/components/OrderPanel.tsx`
- [ ] `features/pos/components/OrderItem.tsx`
- [ ] `features/pos/components/CategoryFilter.tsx`
- [ ] `features/pos/pages/PosPage.tsx`

### Step 5: Table Status Screens (`/tables`, `/tables/:id`) ✦
- [ ] `features/tables/store/table.store.ts`
- [ ] `features/tables/api/tables.api.ts`
- [ ] `features/tables/types/table.types.ts`
- [ ] `features/tables/hooks/useTables.ts`
- [ ] `features/tables/components/TableGrid.tsx`
- [ ] `features/tables/components/TableCard.tsx`
- [ ] `features/tables/components/OrderPreviewPanel.tsx`
- [ ] `features/tables/pages/TablesPage.tsx`
- [ ] `features/tables/pages/TableDetailPage.tsx`

### Step 6: Menu Management (`/menu`, `/menu/categories`, `/menu/items/*`) ✦
- [ ] `features/menu/api/menu.api.ts`
- [ ] `features/menu/types/menu.types.ts`
- [ ] `features/menu/hooks/useMenuItems.ts`
- [ ] `features/menu/hooks/useCategories.ts`
- [ ] `features/menu/components/MenuItemCard.tsx`
- [ ] `features/menu/components/CategoryList.tsx`
- [ ] `features/menu/components/ItemForm.tsx`
- [ ] `features/menu/pages/MenuPage.tsx`
- [ ] `features/menu/pages/CategoriesPage.tsx`
- [ ] `features/menu/pages/ItemFormPage.tsx`

### Step 7: Billing Screens (`/bill/:orderId`, `/bill/:orderId/pay`) ✦
- [ ] `features/billing/api/billing.api.ts`
- [ ] `features/billing/types/billing.types.ts`
- [ ] `features/billing/hooks/useBill.ts`
- [ ] `features/billing/components/BillLineItem.tsx`
- [ ] `features/billing/components/BillTotals.tsx`
- [ ] `features/billing/components/PaymentMethodSelector.tsx`
- [ ] `features/billing/pages/BillPage.tsx`
- [ ] `features/billing/pages/PaymentPage.tsx`

### Step 8: Sales Overview (`/reports`) ✦
- [ ] `features/reports/api/reports.api.ts`
- [ ] `features/reports/types/report.types.ts`
- [ ] `features/reports/hooks/useSalesReport.ts`
- [ ] `features/reports/components/SummaryBar.tsx`
- [ ] `features/reports/components/SalesTable.tsx`
- [ ] `features/reports/pages/ReportsPage.tsx`

---

## 🔌 How Everything Connects

```
User opens /pos
  → AppShell renders Sidebar + content
  → PosPage mounts
  → useProducts() fetches from API via TanStack Query
  → MenuGrid renders items → user clicks → useCartStore.addItem()
  → OrderPanel reads useCartStore.items → shows live total
  → StickyActionBar "SEND TO KITCHEN" → createOrder() mutation
  → React Router pushes to /tables

User opens /tables/:tableId
  → TableDetailPage → useOrder(orderId) fetches order
  → OrderPreviewPanel shows items
  → "Bill" button → navigate to /bill/:orderId

User opens /bill/:orderId/pay
  → PaymentPage → useBill(orderId)
  → PaymentMethodSelector → markAsPaid() mutation
  → On success → invalidate ['orders'] cache → navigate to /tables
```

---

## ⚡ Performance Strategy

| Technique | Applied To |
|---|---|
| `React.lazy()` + `Suspense` | All page-level components in `router.tsx` |
| TanStack Query `staleTime` | `products`: 5min · `categories`: 10min · `sales`: 1min |
| `React.memo` | `MenuItem`, `TableCard`, `BillLineItem` (inside large lists) |
| `@tanstack/react-virtual` | Menu grid (50+ items), Sales table |
| Zustand selectors | `useCartStore(s => s.items)` — no unnecessary re-renders |

---

## 🔮 Future-Proofing

- **New feature** (e.g. Loyalty, KDS) → new folder in `features/` — zero existing code changes
- **Design change** → edit `tokens.css` only
- **API base URL change** → edit `src/lib/axios.ts` only
- **Dark mode** → add `[data-theme="dark"]` block in `tokens.css`
- **New payment method** → add to `PaymentMethod` enum + one UI option in `PaymentMethodSelector`
