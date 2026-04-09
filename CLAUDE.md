# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm dev       # Start dev server at http://localhost:3000
pnpm build     # Production build
pnpm start     # Start production server
pnpm lint      # Run ESLint
```

Use `pnpm` (lock file is pnpm-lock.yaml). Install with `pnpm install`.

## Architecture

This is a **Next.js 16 (App Router) + TypeScript** retail management prototype with no backend — all data is mock/client-side using `localStorage`.

### Dual-interface layout

| Interface | Routes | Entry |
|-----------|--------|-------|
| Admin dashboard | `/`, `/inventory`, `/sales`, `/customers`, `/reports`, `/imports`, `/settings` | `app/page.tsx` |
| Customer storefront | `/client/*` | `app/client/page.tsx` |

All admin pages wrap in `<DashboardLayout>` ([components/dashboard-layout.tsx](components/dashboard-layout.tsx)), which provides the sidebar navigation.

### Key files

- [lib/auth.ts](lib/auth.ts) — mock authentication service (localStorage). Demo credentials: `john@example.com / password123`, `sarah@example.com / password123`
- [lib/cart.ts](lib/cart.ts) — shopping cart service (localStorage)
- [components/manage-sale-modal.tsx](components/manage-sale-modal.tsx) — largest component; handles sales transactions
- [components/data-tables.tsx](components/data-tables.tsx) — tables for products, orders, customers
- [components/forms.tsx](components/forms.tsx) — form components using React Hook Form + Zod

### UI stack

- **Tailwind CSS v4** — configured via PostCSS (`postcss.config.mjs`); CSS variables for theming in `app/globals.css`
- **shadcn/ui** (new-york style, neutral base) — 27+ components in `components/ui/`; add new ones with `pnpm dlx shadcn@latest add <component>`
- **Lucide React** — icon library
- **Recharts** — charts in `/reports`
- **next-themes** — dark mode via `<ThemeProvider>` in root layout

### Forms & validation

Forms use `react-hook-form` + `zod`. Define a Zod schema, pass it to `zodResolver`, and wire to `useForm`. See [components/forms.tsx](components/forms.tsx) for the pattern.

### Path aliases

`@/*` maps to the project root (e.g., `@/components/ui/button`, `@/lib/utils`).

### TypeScript config

`tsconfig.json` has strict mode on. `next.config.mjs` has `typescript.ignoreBuildErrors: true` and `images.unoptimized: true` — this is intentional for the demo build.
