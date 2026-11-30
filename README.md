# Veridian One

The Unified AI Operating System for Enterprise Revenue & Operations: a public landing site plus an authenticated mini-ERP + CRM workspace. Built with Next.js 16 (App Router), TypeScript, Tailwind CSS v4, Lucide and Supabase (Postgres, Auth, Realtime via `@supabase/ssr`).

## Setup

1. `npm install`
2. In a fresh Supabase project, run `supabase/schema.sql` in the SQL editor.
   (Upgrading a project created from the original Veridian schema? Run `supabase/migrations/20261130_veridian_one.sql` instead.)
3. Optional one-click demo: generate a password, put it in `supabase/demo_user.sql` in place of `:DEMO_PASSWORD`, run that file, and set `DEMO_EMAIL` / `DEMO_PASSWORD`.
4. `cp .env.example .env.local` and fill in the values.
5. Supabase → Authentication → URL Configuration: add `<site>/auth/confirm` to the redirect URLs (sign-up confirmation and magic links).
6. `npm run dev`

## How it fits together

| Path | Purpose |
| --- | --- |
| `supabase/schema.sql` | Tables, RLS (owner-only workspace rows, write-only leads), Realtime publication, `seed_workspace()` |
| `app/actions/workspace.ts` | Every Server Action: demo requests, deals, tickets, invoices, automations, agents, reset |
| `lib/workspace/server.ts` | Workspace loader and the automation engine (`runAutomations`) |
| `lib/workspace/ai.ts` | Deterministic AI layer: win probability, reply drafts, Co-Pilot answers |
| `lib/workspace/catalog.ts` | Automation triggers/actions and which combinations are valid |
| `components/workspace/` | Shell (9-dot launcher, Ctrl+K, Co-Pilot), six modules, Customer 360 drawer |
| `components/landing/` | Landing sections, mega-menu, pricing calculator, demo modal |
| `proxy.ts` | Session refresh + `/dashboard` gate (Next 16 renamed `middleware.ts` to `proxy.ts`) |

**Seeding.** `/dashboard` calls `seed_workspace()` on every visit; it populates sample data once per user (tracked in `workspace_seeds`). "Reset sample data" in the sidebar clears and regenerates it.

**Mutations.** Client updates are applied optimistically and rolled back if the action fails. Each action returns a patch of every row it changed, including automation side effects, and Realtime streams changes from other tabs or users.

**AI.** Agent drafts, win probabilities and the Co-Pilot are rule-based and computed from live workspace data, so they need no model API key.
