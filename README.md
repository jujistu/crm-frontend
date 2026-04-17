# EdgeNet CRM Dashboard

A modern internal CRM dashboard built with Next.js, React, and Tailwind CSS. Manage clients and contacts, track upcoming birthdays, and review simple analytics.

## Features

**Core capabilities**

- **Authentication** — Login with JWT; session restored from `localStorage` on reload
- **Client management** — List, search, create, update, and delete clients; assign account managers
- **Contact management** — Contacts per client with optional birthday, email, and phone
- **Birthday tracking** — Dashboard widget for birthdays in the next 30 days
- **Analytics** — Charts and summaries derived from client and contact data
- **Role-based UI** — Admin, Account Manager, and Staff roles (enforced in the UI based on the signed-in user)

## Design

- **Blue-focused theme** — Primary palette aligned with EdgeNet-style branding (`globals.css` design tokens)
- **Responsive layout** — Dashboard shell with sidebar and scrollable main content
- **shadcn/ui-style components** — Radix primitives under `components/ui/` (see `components.json`)

## Tech Stack

| Area | Stack |
|------|--------|
| Framework | [Next.js 16](https://nextjs.org/), React 19, TypeScript |
| Styling | Tailwind CSS 4 (`@import 'tailwindcss'`), `tw-animate-css` |
| Forms | React Hook Form, Zod, `@hookform/resolvers` |
| UI | Radix UI, Lucide icons, Sonner toasts |
| Charts | Recharts |
| Dates | date-fns, react-day-picker |
| Analytics | `@vercel/analytics` (loaded in production only) |
| HTTP | Native `fetch` via `lib/api-client.ts` |

A `ThemeProvider` wrapper (`components/theme-provider.tsx`, `next-themes`) is included for projects that want a theme toggle; the root layout currently uses `AuthProvider` and global CSS tokens only.

## Getting Started

### Prerequisites

- **Node.js** 18+ (22+ matches local `@types/node`)
- **pnpm** (recommended; npm/yarn work if you adjust commands)

### Installation

1. **Get the code**

Clone with Git, or download and unpack the archive. Then open a terminal in the **project root**—the directory that contains `package.json`.

```bash
git clone <repository-url>
```

By default, `git clone` creates a new folder (often named after the repository). Change into that folder, or use your own path if you cloned into one.

2. **Install dependencies**

```bash
pnpm install
```

3. **Environment variables**

Create `.env.local` in the project root:

```env
# Base URL for the backend API (must include the /api prefix your server uses)
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

The client builds request URLs as `` `${NEXT_PUBLIC_API_URL}${endpoint}` `` (for example `/auth/login` → `http://localhost:3001/api/auth/login` when using the value above).

4. **Run the dev server**

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

### Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Next.js development server |
| `pnpm build` | Production build |
| `pnpm start` | Start production server (after `build`) |
| `pnpm lint` | ESLint (`eslint .`) — ensure ESLint is installed/configured in your environment |

## Project Structure

```
├── app/
│   ├── layout.tsx                 # Root layout: fonts, AuthProvider, Toaster, prod Analytics
│   ├── page.tsx                   # Entry / redirect behavior
│   ├── globals.css                # Tailwind 4 + CSS variables (light/dark token sets)
│   ├── login/page.tsx
│   └── dashboard/
│       ├── layout.tsx             # Auth gate + sidebar + header shell
│       ├── page.tsx               # Dashboard home + birthday widget
│       ├── clients/page.tsx
│       ├── contacts/page.tsx
│       └── analytics/page.tsx
│
├── components/
│   ├── dashboard/                 # sidebar, header
│   ├── clients/client-form-modal.tsx
│   ├── contacts/contact-form-modal.tsx
│   ├── common/delete-confirm-dialog.tsx
│   ├── theme-provider.tsx         # next-themes (optional integration)
│   └── ui/                        # Shared UI primitives
│
├── hooks/                         # e.g. use-mobile, toast helpers
├── lib/
│   ├── api-client.ts              # Fetch wrapper, endpoints, 401 handling
│   ├── auth-context.tsx           # Auth state, login/logout, useAuth()
│   └── utils.ts
│
├── public/                        # Icons and static assets
└── components.json                # shadcn/ui configuration
```

## Key modules

### Authentication (`lib/auth-context.tsx`)

- Restores `authToken` and `user` from `localStorage` on load
- `login()` calls the API and persists token + user; tolerates several response shapes (`accessToken`, `access_token`, `token`, nested `user`, etc.)
- `logout()` clears storage and notifies listeners
- `useAuth()` exposes `user`, `isAuthenticated`, `isLoading`, `login`, `logout`
- Dashboard `layout.tsx` redirects unauthenticated users to `/login`

### API client (`lib/api-client.ts`)

- Sends `Authorization: Bearer <token>` when a token exists
- On **401**, clears stored auth and throws `UnauthorizedError`
- Dispatches `AUTH_STATE_CHANGED_EVENT` when auth is cleared so the UI can stay in sync
- `setToken` is a no-op kept for compatibility; the client always reads the token from `localStorage`

**Endpoints used** (paths are relative to `NEXT_PUBLIC_API_URL`):

```
POST   /auth/login

GET    /users?page=&limit=&search=
POST   /users
GET    /users/:id
PATCH  /users/:id
DELETE /users/:id

GET    /clients?page=&limit=&search=
POST   /clients
GET    /clients/:id
PATCH  /clients/:id
DELETE /clients/:id

GET    /clients/:clientId/contacts
POST   /contacts
GET    /contacts/:id
PATCH  /contacts/:id
DELETE /contacts/:id

GET    /activity-logs?page=&limit=&search=
```

The backend is expected to match this contract (for example a NestJS app under the same `/api` prefix).

## Roles (frontend)

| Role | Typical use in UI |
|------|-------------------|
| `ADMIN` | Full management actions |
| `ACCOUNT_MANAGER` | Manage assigned clients and contacts |
| `STAFF` | Read-oriented access where implemented |

Authorization rules are ultimately enforced by the API; the UI mirrors role checks where implemented on each page.

## Birthday tracking

- Optional `birthday` on contacts (create/edit in the contact form)
- Dashboard lists upcoming birthdays within 30 days with client context and “days until” / “Today!” style messaging

## Development notes

1. Add or change API calls in `lib/api-client.ts`
2. Prefer existing `components/ui/*` patterns for new UI
3. Use `useAuth()` for user identity and role checks
4. Surface failures with Sonner (`toast` / `<Toaster />` already in root layout)

## Environment variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Yes (for real data) | API base URL including path prefix (e.g. `http://localhost:3001/api`) |

## Browser support

Current evergreen releases of Chrome, Edge, Firefox, and Safari.

## Security (high level)

- JWT stored in **localStorage**; protect against XSS in any code you ship alongside this app
- API requests use **Bearer** authentication
- Dashboard routes are **client-guarded**; always enforce permissions on the server

## License

Proprietary — EdgeNet Consulting

## Support

For issues or questions, contact the development team.
