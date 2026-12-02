# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev           # Next.js dev server (http://localhost:3000)
npm run build         # Production build
npm run start         # Serve the production build
npm run lint          # ESLint (flat config, eslint-config-next + prettier)
npm run lint:fix
npm run format        # Prettier --write . (includes prettier-plugin-tailwindcss class sorting)
npm run format:check
```

There is no test setup in this repo — no test runner, test files, or test script.

`npx tsc --noEmit` is the way to type-check without a full build.

## Environment

`NEXT_PUBLIC_API_URL` points at the Testora backend REST API and is read in `src/constants/index.ts`
as `API_BASE_URL` (with a hardcoded fallback). Every data call goes through this one base URL; there
are no Next.js route handlers or server actions in the app.

## Architecture

Next.js 16 App Router + React 19 admin dashboard. Everything is client-rendered against an external
REST API; there is no server-side data fetching.

### Route → component indirection

`src/app/**/page.tsx` files are deliberately thin. Almost every one is a two-line server component
that renders a single client component from `src/components/<feature>/`:

```tsx
// src/app/(dashboard)/questions/page.tsx
import QuestionSystemOverviewPage from "@/components/questions/overview/QuestionSystemOverviewPage";
export default function QuestionsPage() {
  return <QuestionSystemOverviewPage />;
}
```

**All real work — state, data fetching, layout, modals — lives in `src/components/`.** When adding a
page, create the `"use client"` component under `src/components/<feature>/` and add a thin `page.tsx`
wrapper. The `src/components/` subfolder tree mirrors the route tree (e.g.
`src/app/(dashboard)/questions/test-archive/create/` ↔ `src/components/questions/test-archive/create/`).

### Route groups and auth

- `(auth)` — login, forgot-password, reset-password, verify-otp. Wrapped in `GuestGuard`, which
  redirects authenticated users to `/dashboard`.
- `(dashboard)` — all admin pages. Wrapped in `AuthGuard` (redirects to `/login` when unauthenticated,
  blocks render while `auth.isLoading`) then `DashboardShell` (sidebar + header chrome).

Auth is **client-side only**: tokens live in `localStorage` (`accessToken` / `refreshToken`) and in the
`auth` Redux slice. There is no middleware and no server-side session check. `ReduxProvider` renders an
`AuthBootstrap` component that rehydrates from `localStorage` on mount and refreshes the user via
`useGetMeQuery`; `auth.isLoading` starts `true` so guards don't flash before hydration finishes.
Logout (in `Sidebar.tsx`) clears storage and does a hard `window.location.href = "/login"` to tear down
all in-flight RTK Query subscriptions.

### Data layer — one RTK Query API

`src/store/apis/baseApi.ts` defines the **single** `createApi` instance. Every feature API file calls
`baseApi.injectEndpoints({...})` — never create a second `createApi`.

- `baseQueryWithReauth` attaches the bearer token from `state.auth.token`, and on a 401 attempts
  `POST /auth/refresh-token` with the stored refresh token, replays the original request on success,
  or dispatches `logout()` and clears storage on failure.
- Cache invalidation uses the `tagTypes` declared in `baseApi.ts` (`Dashboard`, `Users`, `Auth`,
  `Questions`, `AdminOverview`, `Subscriptions`, `Blogs`, `Categories`, `Products`, `Orders`,
  `Content`). **Adding a new feature API means adding its tag to that array first.**
- New API files must be re-exported from `src/store/apis/index.ts`; components import hooks from
  `@/store/apis`, not from the individual files.
- `src/store/index.ts` has a `void [authApi, dashboardApi, ...]` line whose only job is to force the
  injected endpoint modules to be evaluated — if a new API's hooks come back `undefined` at runtime,
  it is probably missing from that side-effect import list.

Backend routes are mostly namespaced under `/admin/...`. Response envelopes are **not uniform** — some
endpoints return `{ data: T }`, some `{ data: { meta, data: T[] } }`, some put `meta` at the top level
(compare `blogApi.ts` with `question.ts`). Always read the existing interface in the API file rather
than assuming the shape; `ApiEnvelope<T>` in `authApi.ts` and the types in `src/types/index.ts` cover
only part of the surface.

Image-bearing mutations (blog, products, questions) send `FormData` rather than JSON.

Use `useAppDispatch` / `useAppSelector` from `@/store/hooks`, not the plain react-redux hooks.

`getErrorMessage(error, fallback)` in `src/store/apis/authApi.ts` is the shared helper for turning an
RTK Query error into a toast string. Errors and successes surface via `sonner` (`toast.success/error`);
the `<Toaster />` lives in the root layout.

### Mock data vs. live API

`src/lib/*-data.ts` are static mock-data / helper modules from the original UI build-out. Several
features are now wired to the real API while others still render from these files. Roughly:

- **Live API**: dashboard, users, premium-users, categories, legal-content, settings, orders, blog
  (partly), questions (mostly).
- **Still mock-backed**: marketplace (nearly all panels), plus assorted question sub-features
  (import field mapping, preview-validation, some test-archive sections) and blog category/preview
  helpers.

Before changing a feature, check whether the component imports from `@/store/apis` or from
`@/lib/*-data` — do not assume. Some files pull constants/option lists from `src/lib/` while fetching
rows from the API; that is intentional.

### UI conventions

- Tailwind CSS v4, configured entirely in `src/app/globals.css` (`@theme inline` + CSS variables).
  There is no `tailwind.config.js`.
- `components.json` points shadcn at `@/components/ui`, but only three files live there
  (`button.tsx`, `sonner.tsx`, `RichTextEditor.tsx`). **The dashboard UI is hand-written Tailwind
  markup, not shadcn primitives** — tables, modals, selects and badges are bespoke per feature. Match
  the surrounding feature's markup rather than introducing a component library mid-file.
- The design uses literal hex brand colors in class names (`#2f86d8` primary blue, `#d8e8f7` sidebar,
  `#f4f8fc` page background) alongside the CSS variables.
- `cn()` from `@/lib/utils` merges class names.
- Charts are Recharts, in `src/components/charts/`.
- `react-quill-new` is wrapped by `@/components/ui/RichTextEditor` with `dynamic(..., { ssr: false })`
  — it breaks under SSR, so always import the wrapper.
- `MathRenderer` / `parseMathSegments` in `src/components/common/` render KaTeX for question text. It
  auto-wraps bare LaTeX commands (e.g. `\frac{7}{12}` with no `$` delimiters), so question content may
  arrive from the backend either delimited or not. `MathToolbar` inserts LaTeX snippets into inputs.
- `react-hook-form` + `zod` are only used on the four `(auth)` pages; dashboard forms use plain
  `useState`.

### Path alias

`@/*` → `./src/*`.

## Notes

- Prettier settings matter for diffs: double quotes, 2 spaces, 100-char width, ES5 trailing commas.
  Run `npm run format` on touched files.
- `next.config.ts` sets `turbopack.root` to the **parent** directory of the project and allows images
  from any remote host.
