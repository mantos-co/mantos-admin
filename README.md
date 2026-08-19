# Mantos — admin panel

Next.js (App Router) internal tool for managing the content shown on the [public site](https://github.com/TJaqui/mantos). Talks directly to the [backend API](https://github.com/TJaqui/mantos-back) from the browser (cookie-based auth), and manages Projects, Team cards, and login accounts.

## Setup

```
cp .env.local.example .env.local   # set NEXT_PUBLIC_API_URL to your backend's URL
npm install
npm run dev
```

Runs on `http://localhost:3001` by default (see `package.json`). Requires the backend API to be running, and its `ADMIN_ORIGIN` env var to match wherever this app is served from (for CORS).

## Permissions

- **Superadmin** — full access: create/edit/delete any project or team card, manage login accounts (`/users`).
- **Team member** — can edit their own team card, and can create/edit/delete only the projects they're credited on. Enforced server-side on every request, not just hidden in this UI.

Accounts are created by a superadmin under `/users`, linked to an existing team card — there's no public signup.

## Structure

- `app/` — `/login`, `/`, `/projects`, `/team`, `/users`, plus `new`/`[id]/edit` routes
- `components/AuthProvider.tsx` — session state (calls `GET /api/auth/me` on load)
- `components/ProtectedShell.tsx` — route guard + sidebar layout, optionally role-gated
- `components/ProjectForm.tsx` / `TeamForm.tsx` — shared create/edit forms
- `lib/api.ts` — typed fetch client (`credentials: 'include'`)
- `lib/permissions.ts` — client-side mirror of the backend's ownership rules, used to show/hide controls

## Deploying

Deploy as a standard Next.js app (e.g. Vercel). Set `NEXT_PUBLIC_API_URL` to the deployed backend's URL, and make sure the backend's `ADMIN_ORIGIN` points back at this app's deployed URL.
