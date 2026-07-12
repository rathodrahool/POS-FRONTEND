import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'

// ── Lazy-loaded page components ────────────────────────────
// Each route is a separate JS chunk — only loaded when visited
const PosPage = lazy(() => import('@/features/pos/pages/PosPage'))
const TablesPage = lazy(() => import('@/features/tables/pages/TablesPage'))
const TableDetailPage = lazy(() => import('@/features/tables/pages/TableDetailPage'))
const MenuPage = lazy(() => import('@/features/menu/pages/MenuPage'))
const CategoriesPage = lazy(() => import('@/features/menu/pages/CategoriesPage'))
const ItemFormPage = lazy(() => import('@/features/menu/pages/ItemFormPage'))
const BillPage = lazy(() => import('@/features/billing/pages/BillPage'))
const PaymentPage = lazy(() => import('@/features/billing/pages/PaymentPage'))
const ReportsPage = lazy(() => import('@/features/reports/pages/ReportsPage'))
const SettingsPage = lazy(() => import('@/features/settings/pages/SettingsPage'))

// ── Page loading fallback ──────────────────────────────────
function PageLoader() {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="h-6 w-6 animate-spin border-[var(--border-width)] border-[var(--color-primary)] border-t-transparent" />
    </div>
  )
}

// ── Router definition ──────────────────────────────────────
export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <Navigate to="/pos" replace /> },
      {
        path: 'pos',
        element: <Suspense fallback={<PageLoader />}><PosPage /></Suspense>,
      },
      {
        path: 'tables',
        element: <Suspense fallback={<PageLoader />}><TablesPage /></Suspense>,
      },
      {
        path: 'tables/:tableId',
        element: <Suspense fallback={<PageLoader />}><TableDetailPage /></Suspense>,
      },
      {
        path: 'menu',
        element: <Suspense fallback={<PageLoader />}><MenuPage /></Suspense>,
      },
      {
        path: 'menu/categories',
        element: <Suspense fallback={<PageLoader />}><CategoriesPage /></Suspense>,
      },
      {
        path: 'menu/items/new',
        element: <Suspense fallback={<PageLoader />}><ItemFormPage /></Suspense>,
      },
      {
        path: 'menu/items/:itemId',
        element: <Suspense fallback={<PageLoader />}><ItemFormPage /></Suspense>,
      },
      {
        path: 'bill/:orderId',
        element: <Suspense fallback={<PageLoader />}><BillPage /></Suspense>,
      },
      {
        path: 'bill/:orderId/pay',
        element: <Suspense fallback={<PageLoader />}><PaymentPage /></Suspense>,
      },
      {
        path: 'reports',
        element: <Suspense fallback={<PageLoader />}><ReportsPage /></Suspense>,
      },
      {
        path: 'settings',
        element: <Suspense fallback={<PageLoader />}><SettingsPage /></Suspense>,
      },
    ],
  },
])
