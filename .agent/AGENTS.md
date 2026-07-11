# POS Frontend — Agent Rules

## ⚠️ MANDATORY: Read Before Writing Any Code

Before writing, modifying, or reviewing ANY code in this project, you MUST:

1. Read the full coding standards skill file:
   **`.agent/skills/react-coding-standards/SKILL.md`**

2. Follow **every rule** in that file without exception — architecture, naming, TypeScript, state management, testing, Tailwind, error handling, and the 13-point code review checklist.

This is not optional. No code should be written before reading the skill file.

---

## Project Stack (Quick Reference)

| Layer | Technology |
|---|---|
| Language | TypeScript (strict, no `any`) |
| Framework | React 19 + Vite 6 |
| Styling | Tailwind CSS v4 |
| Server State | TanStack Query v5 |
| Global State | Zustand |
| HTTP | Axios (`src/lib/axios.ts`) |
| Testing | Vitest + React Testing Library + Playwright |

## Architecture

- **Feature-First** folder structure under `src/features/`
- Absolute imports via `@/` alias (e.g. `@/features/pos`, `@/components/ui/Button`)
- All API calls in `features/[feature]/api/` — never inside components
- No `useEffect` for data fetching — use TanStack Query
