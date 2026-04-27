# Persona AI — Frontend (Next.js)

Web app to create, configure, edit and deploy Persona AI Agents. It consumes the NestJS backend at [`../backend`](../backend) and is the user-facing piece of the EAFIT × Verana challenge.

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS v4 + [shadcn/ui](https://ui.shadcn.com/) (Base UI primitives)
- `@tanstack/react-query` for server state
- `react-hook-form` + `zod` for forms and validation
- `zustand` for the auth store
- `sonner` for toasts and `lucide-react` for icons

## Requirements

- Node.js 20+
- The backend running locally (default `http://localhost:3000`). See [`../backend/README.md`](../backend/README.md).

## Setup

```bash
cd frontend
npm install
cp .env.example .env.local   # adjust if your backend runs elsewhere
npm run dev
```

The app will be available at **http://localhost:3001** (or another free port — Next will pick one and Postgres on the backend keeps using 3000).

> If you want the frontend on a fixed port: `npm run dev -- -p 3001`.

### Environment variables

| Variable | Purpose | Default |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Base URL of the NestJS backend | `http://localhost:3000` |
| `NEXT_PUBLIC_BASE_DOMAIN` | (Optional) Base domain shown in the wizard preview, mirrors backend `BASE_DOMAIN` | — |

## Scripts

```bash
npm run dev      # development with HMR (Turbopack)
npm run build    # production build
npm start        # run the production build
npm run lint     # eslint
```

## Routes

| Path | Description |
|---|---|
| `/` | Redirects to `/login` or `/bots` based on token presence |
| `/login`, `/register` | Auth forms (JWT stored in `localStorage`) |
| `/bots` | "My AI Bots" dashboard, with status badges and CTA to create |
| `/bots/new` | 4-step wizard: Persona → Service → Prompt + MCPs → Review |
| `/bots/[id]` | Detail with tabs: Overview, Configuration (edit), MCPs, RAG (placeholder), Publish |

The `(app)` route group protects everything inside with [`AuthGuard`](components/auth/auth-guard.tsx) which validates the token against `GET /auth/me` on mount and clears state on 401.

## Architecture

```
app/
  layout.tsx, providers.tsx, page.tsx (redirect)
  login/, register/                  # public pages
  (app)/                             # protected group with header
    bots/page.tsx                    # list
    bots/new/page.tsx                # wizard
    bots/[id]/page.tsx               # detail with tabs
components/
  auth/   # AuthForm, AuthGuard, AppHeader
  bots/   # BotCard, BotWizard, BotEditForm, McpPicker, PublishControls, RagUploader, DeleteBotDialog
  ui/     # shadcn components
  theme-toggle.tsx
hooks/
  use-bots.ts, use-mcp-servers.ts    # react-query hooks
lib/
  api.ts                             # fetch wrapper with Bearer + 401 handling
  auth-store.ts                      # zustand store for token + user
  schemas.ts                         # zod schemas mirroring backend DTOs
  types.ts                           # Bot, User, McpServer
```

## Backend endpoints consumed

| Method | Endpoint | Used in |
|---|---|---|
| `POST` | `/auth/register` | `/register` |
| `POST` | `/auth/login` | `/login` |
| `GET`  | `/auth/me` | `AuthGuard` |
| `POST` | `/auth/logout` | header logout button |
| `GET`  | `/bots` | `/bots` |
| `POST` | `/bots` | wizard |
| `GET`  | `/bots/:id` | detail |
| `PATCH`| `/bots/:id` | edit form |
| `DELETE`| `/bots/:id` | delete dialog |
| `POST` | `/bots/:id/publish` | Publish tab |
| `POST` | `/bots/:id/unpublish` | Publish tab |
| `GET`  | `/mcp/servers` | wizard + edit, MCP picker |

## What's not done yet (next steps)

- **Real Kubernetes deployment** in `backend/src/bots/publish.service.ts` — currently the publish/unpublish endpoints just persist `publicUrl`. The frontend already calls them and surfaces the URL.
- **RAG document upload** — backend endpoint pending; the UI shows a disabled `RagUploader` with the "Coming soon" badge.
- **Functional MCP servers** — the catalog returns stubs; integrations have to be wired in the agent runtime.
- **Dockerfile + GitHub Actions CI/CD** (Step 3.7 bonus).

## Notes

- The auth strategy is **JWT in `localStorage`**. A 401 from any request clears the token and redirects to `/login`.
- The wizard auto-generates the URL slug from the persona name; you can override it in step 4. The slug is locked once the bot is published.
- Dark mode toggle ships in the header and on the auth pages; the choice is saved in `localStorage` and applied before paint via an inline boot script in `app/layout.tsx`.
