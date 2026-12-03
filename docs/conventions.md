# Conventions

How the Griyaku frontend is organized and the rules everyone follows.
See [stack.md](stack.md) for the libraries used.

---

## TL;DR

- **Organize by feature (domain), not by role.** Each feature lives in `src/features/<feature>/`.
- **Split by role only in `pages/`** (`pages/user/`, `pages/tenant/`). Everything else in a feature is shared by both roles.
- **Access control is done by guards** in `app/router.tsx`, never inside pages.
- **Data flow:** `page → hook → api.ts → apiClient → backend`.
- **Zod for data shapes**, plain TS types for component props.
- **TanStack Query** for server data, **Zustand** for the auth session, `useState` for local state.
- **Features never import from each other.** Shared code goes to `components/shared/` or `lib/`.
- **Limits:** 200 lines per file, 15 lines per function.
- **Every page** handles loading, error, and empty states, and is mobile first.
- **Every list** paginates, filters, and sorts on the server, with state kept in the URL.

---

## Folder tree

```
src/
├── main.tsx
├── index.css
├── app/
│   ├── router.tsx
│   └── providers.tsx
├── layouts/
│   ├── public-layout.tsx
│   ├── auth-layout.tsx
│   └── tenant-layout.tsx
├── guards/
│   ├── role-guard.tsx
│   ├── guest-guard.tsx
│   └── verified-guard.tsx
├── features/
│   └── <feature>/
│       ├── pages/
│       │   ├── user/
│       │   └── tenant/
│       ├── components/
│       ├── hooks/
│       ├── api.ts
│       ├── schemas.ts
│       └── routes.tsx
├── components/
│   ├── ui/
│   └── shared/
├── hooks/
└── lib/
    ├── utils.ts
    ├── env.ts
    ├── api-client.ts
    └── paths.ts
```

---

## Reference

### Root files

#### `src/main.tsx`
- **Purpose:** app entry point.
- **Contains:** mounts `<Providers>` and `<RouterProvider router={router} />`.
- **Avoid:** any app logic or UI.

#### `src/index.css`
- **Purpose:** global styles.
- **Contains:** Tailwind imports, shadcn theme tokens (CSS variables), fonts.
- **Avoid:** component-specific styles. Use Tailwind classes in components instead.

---

### `app/`: application wiring

#### `app/router.tsx`
- **Purpose:** the single route tree.
- **Contains:** imports each feature's route arrays and places them under the right **guard** and **layout**. Also holds the root `errorElement` and the `*` 404 route.
- **Avoid:** page components or path definitions. Those belong to features.
- **Changes when:** a new feature is added (one import plus one spread).

#### `app/providers.tsx`
- **Purpose:** global providers.
- **Contains:** TanStack `QueryClient` (with global error toasts), Sonner `<Toaster />`, future theme provider.
- **Avoid:** feature-specific state.

---

### `layouts/`: page frames

Each layout renders shared chrome plus `<Outlet />`, which is where the child page appears.

| File | Used for |
|---|---|
| `public-layout.tsx` | Navbar + footer. Landing, catalog, property detail, user area. |
| `auth-layout.tsx` | Centered card. Login, register, verify, reset password. |
| `tenant-layout.tsx` | Sidebar dashboard. All `/tenant/*` pages. |

- **Avoid:** data fetching or access checks.

---

### `guards/`: access control

A guard is a wrapper route. It renders `<Outlet />` if allowed, or `<Navigate replace />` if not. Guards are used **only** in `app/router.tsx`.

| File | Allows | Otherwise |
|---|---|---|
| `role-guard.tsx` | Logged-in user with the given `role` (`user` / `tenant`) | Redirect to `/` |
| `guest-guard.tsx` | Logged-out visitors | Redirect to the role's home |
| `verified-guard.tsx` | Verified accounts | Toast + redirect to `/` |

- Read from the auth store (`features/auth/store.ts`).
- Fire toasts in `useEffect`, never during render.
- Place guards **outside** layouts so the wrong layout never flashes.

---

### `features/<feature>/`: business domains

One folder per domain (e.g. `orders`, `reviews`, `reports`, `properties`, `auth`). Create only the parts a feature needs.

#### `pages/`
- **Purpose:** screens mapped to a URL.
- **Structure:** `pages/user/` and `pages/tenant/`, for whichever roles use the feature.
- **Contains:** one file per screen, named `<thing>-page.tsx`, using `export default` (for lazy loading).
- **Must handle:** loading, error, and empty states.
- **Avoid:** raw HTTP calls. Use hooks.

#### `components/`
- **Purpose:** UI used only by this feature.
- **Structure:** root for both roles; `components/user/` or `components/tenant/` for role-only pieces.
- **Avoid:** anything a second feature needs. Move it to `components/shared/`.

#### `hooks/`
- **Purpose:** server state.
- **Contains:** `useQuery` / `useMutation` wrappers named `use-<thing>.ts`, plus a query-key factory (e.g. `orderKeys`).
- **Avoid:** raw HTTP. Call functions from `api.ts`.

#### `api.ts`
- **Purpose:** HTTP calls.
- **Contains:** plain `async` functions using `apiClient` (e.g. `getOrders`, `cancelOrder`). Filters, sorting, and pagination are passed as query `params`.
- **Avoid:** React code. Follow REST naming (`/orders`, not `/getOrders`).

#### `schemas.ts`
- **Purpose:** data shapes and validation.
- **Contains:** Zod schemas plus inferred types (`type Order = z.infer<typeof orderSchema>`), and form schemas.
- **Grows past 200 lines?** Split it into a `schemas/` folder.
- **Avoid:** component prop types.

#### `routes.tsx`
- **Purpose:** this feature's URLs.
- **Contains:** `RouteObject[]` arrays exported per role (e.g. `userOrderRoutes`, `tenantOrderRoutes`), using `lazy` imports.
- **Avoid:** guards and layouts. `app/router.tsx` adds those.

---

### `components/`: shared UI

#### `components/ui/`
- **Purpose:** shadcn primitives (Button, Dialog, …).
- **Added via:** `npx shadcn@latest add <component>`.
- **Avoid:** business logic. Edit only for theme-level changes.

#### `components/shared/`
- **Purpose:** app-wide UI used by 2+ features.
- **Examples:** Navbar, Footer, Pagination, ConfirmDialog, NotFoundPage, ErrorPage.

---

### `hooks/`: shared hooks
- **Purpose:** generic React hooks not tied to a feature.
- **Examples:** `use-debounce.ts`, `use-media-query.ts`.
- **Avoid:** feature query hooks. Those stay in `features/<x>/hooks/`.

---

### `lib/`: non-UI infrastructure

| File | Purpose |
|---|---|
| `utils.ts` | `cn()` helper (clsx + tailwind-merge) |
| `env.ts` | Zod-validated env vars. Use `env.VITE_API_URL`, never `import.meta.env` directly. |
| `api-client.ts` | Shared Axios instance (base URL, timeout; later the auth token and 401 handling) |
| `paths.ts` | *(optional)* URL constants for links and redirects |

- **Avoid:** components or JSX.

---

## Where does it go?

| If it's used by… | Put it in |
|---|---|
| One page only | Inside that page file |
| One role in one feature | `features/<x>/components/<role>/` |
| Both roles in one feature | `features/<x>/components/` |
| Two or more features | `components/shared/` or `lib/` |
| A data shape or form | `features/<x>/schemas.ts` (Zod) |
| Component props | Plain TS type next to the component |

---

## Data flow

```
URL → app/router.tsx → guard → layout → page → hook → api.ts → apiClient → backend
```

| State kind | Tool |
|---|---|
| Server data (orders, properties) | TanStack Query |
| Auth session (user, token, role) | Zustand (`features/auth/store.ts`) |
| Local UI state | `useState` |
| List page / filters / sort | URL search params |

---

## Route tree

```
/                        PublicLayout
├─ /, /properties, /properties/:id                 public
├─ RoleGuard(user)
│  ├─ /profile, /orders, /orders/:id
│  └─ VerifiedGuard → /checkout, /orders/:id/payment
├─ GuestGuard → AuthLayout
│  └─ /login, /register, /tenant/login, /tenant/register
└─ RoleGuard(tenant) → TenantLayout
   └─ /tenant, /tenant/orders, /tenant/reviews, /tenant/reports …
```

---

## Adding a page (checklist)

1. Add or extend the schema in `schemas.ts`.
2. Add the function in `api.ts`.
3. Add the hook in `hooks/`.
4. Create the page in `pages/<role>/` with `export default` and loading, error, and empty states.
5. Register it in the feature's `routes.tsx` using `lazy`.
6. Edit `app/router.tsx` only for a brand-new feature.

---

## Ownership

| Developer A (Feature 1) | Developer B (Feature 2) |
|---|---|
| `auth`, `profile`, `properties`, `categories`, `rooms`, `peak-rates` | `orders` (incl. payments), `reviews`, `reports` |

**Shared (agree before changing):** `app/`, `layouts/`, `guards/`, `components/shared/`, `lib/`, `package.json`.

---

## Rules

| Area | Rule |
|---|---|
| File names | kebab-case (`order-list-page.tsx`) |
| Extensions | `.tsx` only if the file contains JSX, otherwise `.ts` |
| Size | Max **200 lines per file**, **15 lines per function** |
| Imports | Use the `@/` alias. Features never import from other features. |
| Lists | Pagination, filtering, and sorting are server-side, with state in the URL |
| Pages | Handle loading, error, and empty states |
| Layout | Mobile first, responsive on mobile and desktop |
| Destructive actions | Always confirm with a dialog |
| Validation | Client side with Zod; files checked for extension and size |
| Cleanup | No leftover `console.log` or unused code |
| Formatting | Prettier on save; run `npm run lint` and `npm run typecheck` before pushing |
| Teamwork | Small branches, pull `main` often |
