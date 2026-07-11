# POS Frontend

A modern Point-of-Sale frontend built with:

- ⚡ **Vite 6** — lightning fast build tool
- ⚛️ **React 19** — latest React with concurrent features
- 🔷 **TypeScript** — strict mode, fully typed
- 🎨 **Tailwind CSS v4** — utility-first styling
- 🔄 **TanStack Query** — server state management
- 🐻 **Zustand** — global client state
- 🧪 **Vitest + React Testing Library** — unit/component tests
- 🎭 **Playwright** — end-to-end tests

## Getting Started

```bash
npm install
npm run dev        # Start dev server
npm run typecheck  # Run TypeScript type check
npm run build      # Production build
npm run preview    # Preview production build
```

## Project Structure

```
src/
├── app/           # Routes, providers, global layout
├── assets/        # Static assets
├── components/    # Global shared UI components
│   ├── ui/        # Primitives (Button, Input, Modal...)
│   └── layout/    # Header, Sidebar, PageWrapper...
├── features/      # Feature modules (pos, products, orders, auth...)
├── hooks/         # Global custom hooks
├── lib/           # Pre-configured libraries (axios, queryClient)
├── types/         # Global TypeScript types
└── utils/         # Global utility functions
```

## Code Standards

See `.agent/skills/react-coding-standards/SKILL.md` for full coding standards.
