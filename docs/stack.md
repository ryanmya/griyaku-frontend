# Tech Stack

## Core

| Need          | Tool                                                                  |
| ------------- | --------------------------------------------------------------------- |
| Build tool    | Vite                                                                  |
| Framework     | React + TypeScript                                                    |
| Styling       | Tailwind CSS v4                                                       |
| UI components | shadcn/ui (preset `b1Gf9pBdC`, style `base-mira`, Base UI primitives) |
| Icons         | Hugeicons                                                             |

## Libraries

| Need                    | Tool                        | Notes                                                                 |
| ----------------------- | --------------------------- | --------------------------------------------------------------------- |
| Routing                 | React Router v7 (data mode) | Feature routes composed in `app/router.tsx`; guards as wrapper routes |
| Server state / fetching | TanStack Query              | No `useEffect` fetching                                               |
| HTTP client             | Axios                       | Shared instance in `lib/api-client.ts`; interceptors for token + 401  |
| Forms                   | React Hook Form             | Used with shadcn `Form` components                                    |
| Validation              | Zod + `@hookform/resolvers` | Schemas also provide TS types                                         |
| Client state            | Zustand                     | Only when needed (e.g. auth user, UI state)                           |
| Toasts                  | Sonner                      |                                                                       |

## Tooling

| Need       | Tool                                     |
| ---------- | ---------------------------------------- |
| Linting    | ESLint                                   |
| Formatting | Prettier + `prettier-plugin-tailwindcss` |

## Install

```bash
npm i react-router @tanstack/react-query axios react-hook-form zod @hookform/resolvers zustand sonner
npm i -D prettier prettier-plugin-tailwindcss
```

## Later (optional)

- TanStack Query Devtools
- Vitest + Testing Library
- date-fns

## Folder Structure

```
src/
├── main.tsx
├── App.tsx
├── index.css
├── app/
│   ├── router.tsx           # composes feature routes, layouts, guards
│   └── providers.tsx        # query client, auth, theme, toaster
├── features/
│   └── <feature>/
│       ├── pages/           # index.tsx (list), detail.tsx
│       ├── components/
│       ├── hooks/
│       ├── api.ts
│       ├── types.ts
│       └── routes.tsx
├── routes/
│   ├── protected-route.tsx  # redirect if not logged in
│   ├── guest-route.tsx      # redirect if already logged in
│   └── role-route.tsx       # optional
├── layouts/
│   ├── main-layout.tsx
│   └── auth-layout.tsx
├── components/
│   ├── ui/                  # shadcn
│   └── shared/
├── lib/
│   ├── utils.ts
│   └── api-client.ts
├── hooks/
└── types/
```
