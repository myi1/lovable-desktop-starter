# AGENTS.md

Guidance for the coding agent (Codex / GPT-5.5) working in this scaffold and any project forked from it.

## Stack

- **Vite 8** + **React 19** + **TypeScript** (strict, `noUncheckedIndexedAccess`, `noImplicitOverride`)
- **Tailwind CSS v4** via `@tailwindcss/vite` — config-in-CSS via `@theme`. There is no `tailwind.config.js`.
- **shadcn/ui** (radix base, Nova preset) — full library pre-installed under `src/components/ui/`
- **React Router v7** (`react-router`, not `react-router-dom`) using `createBrowserRouter` + `RouterProvider`
- **Supabase** (`@supabase/supabase-js`) for auth + data, Google OAuth wired in
- **Vitest** + **@testing-library/react** + **jsdom** for unit tests
- **Playwright** (chromium) for end-to-end tests
- **ESLint** (flat config) + **Prettier** (`semi`, `singleQuote`, `trailingComma: all`, `printWidth: 100`)
- **Bun** is the package manager and runner — use it for everything (`bun install`, `bun add`, `bunx`, `bun run`).

## Directory layout

```
src/
  components/
    ui/                  # shadcn components (do not hand-edit; re-add via shadcn CLI)
    ProtectedRoute.tsx   # wraps routes that require a session
  contexts/
    auth-context.ts      # AuthContext + types (separate file for fast-refresh)
    AuthContext.tsx      # AuthProvider component
  hooks/
    useSupabase.ts       # exports { supabase, useAuth }
    use-mobile.ts        # shadcn helper
  lib/
    supabase.ts          # configured Supabase client (throws if env missing)
    utils.ts             # shadcn cn() helper
  pages/
    Landing.tsx          # / and /login (Google sign-in)
    Dashboard.tsx        # /dashboard (protected)
    Landing.test.tsx     # vitest example
  test/
    setup.ts             # imports @testing-library/jest-dom
  index.css              # Tailwind v4 entrypoint + theme tokens
  main.tsx               # router + providers wired here
e2e/
  landing.spec.ts        # Playwright example
.claude/
  settings.json          # Supabase MCP config (read-only)
```

## How auth works (end-to-end)

1. User lands on `/`. `Landing.tsx` calls `useAuth().signInWithGoogle()`.
2. `signInWithGoogle()` calls `supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin + '/dashboard' } })`. Browser redirects to Google.
3. After consent, Google redirects back to Supabase, which sets the session and bounces the browser to `/dashboard`.
4. `AuthProvider` (in `src/contexts/AuthContext.tsx`) is subscribed to `supabase.auth.onAuthStateChange` and updates context when the session lands.
5. `ProtectedRoute` checks `useAuth()`. While `loading`, it renders a spinner. If `!session`, it `<Navigate to="/" replace />`s. Otherwise it renders children.
6. `Dashboard.tsx` reads `user.email` and offers a Sign Out button that calls `supabase.auth.signOut()`.

## Environment variables

Required in `.env.local` (gitignored). Copy from `.env.example`.

| Var                      | Where to get it                                            |
| ------------------------ | ---------------------------------------------------------- |
| `VITE_SUPABASE_URL`      | Supabase Dashboard → your project → Settings → API → URL   |
| `VITE_SUPABASE_ANON_KEY` | Supabase Dashboard → your project → Settings → API → anon key |

If either is missing at runtime, `src/lib/supabase.ts` throws — that's intentional, it's a real configuration error.

## Enabling Google OAuth in Supabase

1. Google Cloud Console → APIs & Services → Credentials → Create OAuth 2.0 Client ID (Web).
2. Authorized redirect URI: `https://<your-project-ref>.supabase.co/auth/v1/callback`.
3. Copy the Client ID and Client Secret.
4. Supabase Dashboard → Authentication → Providers → Google → enable, paste Client ID + Secret.
5. Supabase Dashboard → Authentication → URL Configuration → add `http://localhost:5173` and any production origins to "Redirect URLs".

## Adding things

### Add a new shadcn component

```bash
bunx shadcn@latest add <name>
```

Files land in `src/components/ui/`. Don't hand-edit them; re-run the command if you need updates.

### Add a new protected route

1. Create `src/pages/Whatever.tsx`.
2. In `src/main.tsx`, add an entry to the `createBrowserRouter` array:
   ```tsx
   {
     path: '/whatever',
     element: (
       <ProtectedRoute>
         <Whatever />
       </ProtectedRoute>
     ),
   },
   ```
3. Link to it with `<Link to="/whatever" />` from `react-router`.

### Tailwind v4 conventions

- Theme tokens live inside `@theme` / `@theme inline` blocks in `src/index.css`. There is no `tailwind.config.js` file — don't create one.
- shadcn's color tokens are defined as CSS custom properties on `:root` and `.dark`, then surfaced to Tailwind via the `@theme inline { --color-*: var(--*); }` block.
- To add a custom color, add `--color-foo: oklch(...)` to `@theme inline` and use `bg-foo`, `text-foo`, etc.

## Commands

| Command             | What it does                              |
| ------------------- | ----------------------------------------- |
| `bun dev`           | Start Vite dev server on `:5173`          |
| `bun run build`     | Type-check + production build             |
| `bun preview`       | Serve the production build                |
| `bun typecheck`     | `tsc -b --noEmit` over the whole project  |
| `bun lint`          | ESLint                                    |
| `bun run format`    | Prettier write                            |
| `bun run format:check` | Prettier check (CI-friendly)           |
| `bun test`          | Vitest run (one-shot)                     |
| `bun run test:watch` | Vitest watch mode                        |
| `bun run test:ui`   | Vitest UI                                 |
| `bun e2e`           | Playwright tests (auto-starts dev server) |

## Supabase MCP server

`.claude/settings.json` ships with the official `@supabase/mcp-server-supabase` MCP server preconfigured for **read-only** mode. Two env vars need to be set in your shell (NOT committed):

| Var                     | What                                                  |
| ----------------------- | ----------------------------------------------------- |
| `SUPABASE_PROJECT_REF`  | The project ref (e.g. `abcdefghijklmno`) from your Supabase dashboard URL |
| `SUPABASE_ACCESS_TOKEN` | Personal access token from Supabase Dashboard → Account → Access Tokens |

The server is invoked via `bunx -y @supabase/mcp-server-supabase@latest --read-only`. Drop the `--read-only` flag in a local override file (gitignored) if you ever need write access for a session — never commit that change.
