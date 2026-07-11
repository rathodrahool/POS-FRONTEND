---
name: react-coding-standards
description: >
  Coding standards, architecture rules, and best practices for the POS-FRONTEND
  React + TypeScript + Vite + Tailwind CSS project. Follow these rules on every
  file you create or modify. This ensures the codebase is scalable, optimized,
  and bug-free across all team members and AI agents.
---

# React Coding Standards — POS Frontend

## Tech Stack (Non-Negotiable)

| Layer | Technology |
|---|---|
| Language | **TypeScript** (strict mode, no `any`) |
| Framework | **React 19** (functional components only) |
| Build | **Vite 6** |
| Styling | **Tailwind CSS v4** |
| Server State | **TanStack Query (React Query v5)** |
| Global State | **Zustand** |
| Routing | **React Router v7** |
| HTTP Client | **Axios** (configured instance in `src/lib/axios.ts`) |
| Linting | **ESLint (Airbnb config)** + **Prettier** |
| Testing | **React Testing Library** + **Vitest** + **Playwright** (E2E) |

---

## 1. TypeScript Rules

### Always Use Strict TypeScript
- Enable `strict: true` in `tsconfig.json`
- **Never use `any`** — use `unknown` and narrow it, or define a proper type
- **Never use type assertion (`as X`)** unless absolutely unavoidable, and add a comment explaining why
- Use `interface` for object shapes that may be extended; use `type` for unions, intersections, and primitives
- Always type function return values explicitly for exported functions

```typescript
// ✅ Good
interface Product {
  id: string;
  name: string;
  price: number;
}

const getProduct = (id: string): Promise<Product> => {
  return api.get(`/products/${id}`);
};

// ❌ Bad
const getProduct = (id: any) => {
  return api.get(`/products/${id}`) as any;
};
```

### Typing Props
- Always define a `Props` type/interface above the component
- Never use `React.FC` — just type props directly and define return type implicitly

```typescript
// ✅ Good
interface ProductCardProps {
  product: Product;
  onSelect: (id: string) => void;
  isSelected?: boolean;
}

function ProductCard({ product, onSelect, isSelected = false }: ProductCardProps) {
  // ...
}

// ❌ Bad
const ProductCard: React.FC<any> = ({ product, onSelect }) => {
  // ...
};
```

---

## 2. Architecture — Feature-First (Non-Negotiable)

### Folder Structure
```
src/
├── app/                    # App-level: routes, providers, global layout
│   ├── App.tsx
│   ├── router.tsx
│   └── providers.tsx
├── assets/                 # Static: images, fonts, global icons
├── components/             # GLOBAL shared UI components only
│   ├── ui/                 # Primitives: Button, Input, Modal, Badge...
│   └── layout/             # Header, Sidebar, PageWrapper...
├── features/               # Business domain modules (CORE of the app)
│   ├── auth/
│   │   ├── api/            # API calls for this feature only
│   │   ├── components/     # UI components used ONLY in this feature
│   │   ├── hooks/          # Hooks used ONLY in this feature
│   │   ├── store/          # Zustand slice for this feature (if needed)
│   │   ├── types/          # TypeScript types for this feature only
│   │   └── index.ts        # Public API — export ONLY what other features need
│   ├── pos/
│   ├── products/
│   ├── orders/
│   ├── customers/
│   └── reports/
├── hooks/                  # Global custom hooks (used by 2+ features)
├── lib/                    # Pre-configured library instances
│   ├── axios.ts            # Axios instance with interceptors
│   ├── queryClient.ts      # TanStack Query client config
│   └── zustand.ts          # Zustand devtools wrapper
├── types/                  # Global TypeScript types & enums
│   ├── api.types.ts
│   └── common.types.ts
└── utils/                  # Pure global utility functions
    ├── formatPrice.ts
    ├── formatDate.ts
    └── cn.ts               # Tailwind class merging (clsx + twMerge)
```

### Import Rules
- **Always use absolute imports** via `@/` alias (configured in `vite.config.ts` and `tsconfig.json`)
- **Never import from inside another feature's subfolders** — only from its `index.ts`
- Features should be as self-contained as possible

```typescript
// ✅ Good
import { ProductCard } from '@/features/products';
import { Button } from '@/components/ui/Button';
import { formatPrice } from '@/utils/formatPrice';

// ❌ Bad
import { ProductCard } from '../../../features/products/components/ProductCard';
import { useProductStore } from '../../features/products/store/productStore';
```

---

## 3. Component Rules

### Structure of a Component File
Follow this order inside every `.tsx` file:
1. Imports (external → internal → relative)
2. Types / Interfaces
3. Constants (local to this file only)
4. The component function
5. Subcomponents (if small and tightly coupled)
6. Default export at the bottom

```typescript
// 1. Imports
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/Button';
import { formatPrice } from '@/utils/formatPrice';
import { getProduct } from '../api/products.api';

// 2. Types
interface ProductCardProps {
  productId: string;
  onAddToCart: (id: string) => void;
}

// 3. Component
function ProductCard({ productId, onAddToCart }: ProductCardProps) {
  const { data: product, isLoading } = useQuery({
    queryKey: ['product', productId],
    queryFn: () => getProduct(productId),
  });

  if (isLoading) return <div>Loading...</div>;
  if (!product) return null;

  return (
    <div className="rounded-lg border p-4 shadow-sm">
      <h3 className="font-semibold text-gray-900">{product.name}</h3>
      <p className="text-indigo-600">{formatPrice(product.price)}</p>
      <Button onClick={() => onAddToCart(product.id)}>Add to Cart</Button>
    </div>
  );
}

// 4. Default export
export default ProductCard;
```

### Component Size & Splitting
- A component file should **not exceed ~200 lines** (excluding types)
- If it grows beyond that, extract sub-components or custom hooks
- Each component does **one thing** — no "god components"

### JSX Rules
- Always use self-closing tags for elements with no children: `<Input />`
- No anonymous functions directly in JSX event handlers if used in lists (causes re-render issues)
- Conditional rendering: use early returns or ternary for simple cases; extract to a variable for complex logic

```typescript
// ✅ Good — early return
if (isLoading) return <Spinner />;

// ✅ Good — ternary for simple cases
{isOpen ? <Modal /> : null}

// ❌ Bad — complex logic inline
{someCondition && anotherCondition && thirdCondition ? <Component prop={value} /> : <OtherComponent />}
```

---

## 4. Naming Conventions

| Element | Convention | Example |
|---|---|---|
| Components | `PascalCase` | `ProductCard`, `OrderSummary` |
| Component files | `PascalCase.tsx` | `ProductCard.tsx` |
| Hooks | `camelCase` with `use` prefix | `useCart`, `useAuth` |
| Hook files | `camelCase.ts` | `useCart.ts` |
| API functions | `camelCase` with verb | `getProducts`, `createOrder` |
| API files | `camelCase.api.ts` | `products.api.ts` |
| Type files | `camelCase.types.ts` | `product.types.ts` |
| Store files | `camelCase.store.ts` | `cart.store.ts` |
| Utility files | `camelCase.ts` | `formatPrice.ts` |
| Constants | `UPPER_SNAKE_CASE` | `MAX_ITEMS_PER_PAGE` |
| Boolean vars/props | `is/has/can` prefix | `isOpen`, `hasError`, `canEdit` |
| Event handlers | `handle` prefix | `handleSubmit`, `handleClose` |

---

## 5. State Management Rules

### Decision Tree (follow in order)
1. **Component-local state** → `useState` / `useReducer`
2. **Server/async data** → **TanStack Query** (ALWAYS — no `useEffect` for fetching)
3. **Shared UI state** (e.g., sidebar open, theme) → **Context API** (low-frequency updates only)
4. **Complex global client state** (cart, POS session) → **Zustand**

### TanStack Query — Required Patterns
```typescript
// ✅ Correct: All server state goes through TanStack Query
const { data, isLoading, isError } = useQuery({
  queryKey: ['products', filters],   // Include all variables that affect the query
  queryFn: () => getProducts(filters),
  staleTime: 1000 * 60 * 5,         // 5 minutes — set explicitly
});

// ✅ Correct: Mutations with cache invalidation
const { mutate } = useMutation({
  mutationFn: createOrder,
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['orders'] });
  },
});

// ❌ Never do this for server data:
useEffect(() => {
  fetchProducts().then(setProducts);
}, []);
```

### Zustand — Required Patterns
```typescript
// ✅ Good: One store per feature domain, typed, with devtools
import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

interface CartStore {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartStore>()(
  devtools(
    (set) => ({
      items: [],
      addItem: (item) => set((state) => ({ items: [...state.items, item] })),
      removeItem: (id) => set((state) => ({ items: state.items.filter((i) => i.id !== id) })),
      clearCart: () => set({ items: [] }),
    }),
    { name: 'CartStore' }
  )
);
```

---

## 6. Custom Hooks Rules

- Extract **any logic that involves state, effects, or queries** into a custom hook
- Hooks live in `features/[feature]/hooks/` (feature-specific) or `src/hooks/` (global)
- Hook file = one hook per file (match filename to hook name)
- Return objects (not arrays) from hooks with multiple values — easier to destructure and extend

```typescript
// ✅ Good — returns named object
function useProductSearch(initialQuery = '') {
  const [query, setQuery] = useState(initialQuery);

  const { data, isLoading } = useQuery({
    queryKey: ['products', 'search', query],
    queryFn: () => searchProducts(query),
    enabled: query.length > 2,
  });

  return { products: data ?? [], isLoading, query, setQuery };
}

// ❌ Bad — array return gets confusing with many values
function useProductSearch() {
  return [products, isLoading, query, setQuery, error, refetch]; // What order was it?
}
```

---

## 7. API Layer Rules

- All API calls live in `features/[feature]/api/` or `src/lib/axios.ts` for setup
- **Never call `fetch` or `axios` directly inside a component or hook** — always go through an api module
- Always type both request params and response data

```typescript
// src/features/products/api/products.api.ts
import { api } from '@/lib/axios';
import type { Product, ProductFilters } from '../types/product.types';

export const getProducts = (filters: ProductFilters): Promise<Product[]> =>
  api.get('/products', { params: filters }).then((res) => res.data);

export const createProduct = (data: CreateProductDto): Promise<Product> =>
  api.post('/products', data).then((res) => res.data);
```

---

## 8. Error Handling

- **Never silently swallow errors** — always handle or re-throw
- Use TanStack Query's `isError` + `error` for async errors in UI
- Use `Error Boundary` components to catch rendering errors
- API errors should be normalized in the Axios interceptor — not in each component

```typescript
// ✅ Good — axios interceptor normalizes errors once
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message ?? 'An unexpected error occurred';
    // Log to monitoring service here
    return Promise.reject(new Error(message));
  }
);

// ✅ Good — components use TanStack Query error state
if (isError) return <ErrorMessage message={error.message} />;
```

---

## 9. Performance Rules

- **Profile before optimizing** — don't add `memo`/`useCallback` everywhere
- Use `React.memo` only when a component re-renders unnecessarily due to parent re-renders
- Use `useCallback` only when passing callbacks to memoized children
- Use `useMemo` only for expensive calculations (not trivial ones)
- Code-split routes with `React.lazy` + `Suspense`
- Virtualize lists with 50+ items using `@tanstack/react-virtual`

```typescript
// ✅ Good — lazy loaded routes
const POSPage = React.lazy(() => import('@/features/pos/pages/POSPage'));
const ReportsPage = React.lazy(() => import('@/features/reports/pages/ReportsPage'));
```

---

## 10. Tailwind CSS Rules

- Use the `cn()` utility (clsx + tailwind-merge) for conditional class merging — never string concatenation
- Component-specific Tailwind variants go in the component file — no global CSS for component styles
- Use design tokens (Tailwind config) for colors and spacing — avoid arbitrary values unless necessary
- Sort Tailwind classes using the official Prettier plugin (`prettier-plugin-tailwindcss`)

```typescript
// src/utils/cn.ts
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ✅ Good — using cn()
<div className={cn('rounded-lg p-4', isActive && 'bg-indigo-600 text-white', className)} />

// ❌ Bad — string concatenation
<div className={`rounded-lg p-4 ${isActive ? 'bg-indigo-600 text-white' : ''} ${className}`} />
```

---

## 11. Testing Rules

### What to Test
- **Every custom hook** — test behavior, not implementation
- **Every shared UI component** — test rendering and interactions
- **Feature-critical flows** — E2E with Playwright (checkout, auth, POS session)
- Do **not** test implementation details (internal state, private functions)

### Test File Location
- Unit/component tests: co-located with the file → `ProductCard.test.tsx` next to `ProductCard.tsx`
- E2E tests: `tests/e2e/` at root level

### Testing Patterns
```typescript
// ✅ Good — test behavior, not implementation
import { render, screen, fireEvent } from '@testing-library/react';
import { ProductCard } from './ProductCard';

describe('ProductCard', () => {
  it('calls onAddToCart with the product id when button is clicked', () => {
    const mockOnAddToCart = vi.fn();
    const product = { id: '1', name: 'Test Product', price: 100 };

    render(<ProductCard product={product} onAddToCart={mockOnAddToCart} />);

    fireEvent.click(screen.getByRole('button', { name: /add to cart/i }));

    expect(mockOnAddToCart).toHaveBeenCalledWith('1');
  });
});
```

---

## 12. Code Review Checklist

Before completing any code, verify:

- [ ] No `any` types used
- [ ] All new files follow the feature-first folder structure
- [ ] Imports use `@/` absolutes (no `../../../`)
- [ ] No `useEffect` used for data fetching
- [ ] All server state managed by TanStack Query
- [ ] Zustand used only for global client state
- [ ] Component is under 200 lines
- [ ] Custom hook written for reusable logic
- [ ] API call is in the feature's `api/` folder, not in the component
- [ ] Errors are handled (not silently swallowed)
- [ ] `cn()` used for conditional Tailwind classes
- [ ] Test written for the new component or hook
- [ ] Naming conventions followed (PascalCase components, camelCase hooks, UPPER_SNAKE constants)
