# Veridian

Marketing site, auth and workspace dashboard for Veridian, built with Next.js 16 (App Router), Tailwind CSS v4 and Supabase (`@supabase/ssr`).

## Setup

1. `npm install`
2. Create a Supabase project and run `supabase/schema.sql` in the SQL editor.
3. `cp .env.example .env.local` and fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
4. In Supabase → Authentication → URL Configuration, add `http://localhost:3000/auth/confirm` to the redirect URLs.
5. `npm run dev`

Without keys the site still renders. Sign-in and lead capture show a clear "not configured" message, and `/dashboard` redirects to `/login`.

## Map

| Path | Purpose |
| --- | --- |
| `app/page.tsx` | Landing page; reads the session on the server for the navbar |
| `app/actions/submitDemo.ts` | Server Action: validates (zod) and inserts into `demo_requests` |
| `app/login/` | Email/password sign-in and sign-up (Server Actions) |
| `app/auth/confirm/route.ts` | Email confirmation link handler |
| `app/dashboard/page.tsx` | Protected sample enterprise overview |
| `proxy.ts` + `utils/supabase/proxy.ts` | Session refresh and `/dashboard` gate |
| `utils/supabase/{server,client}.ts` | Supabase clients |
| `components/landing/` | All landing sections, mega-menu, demo modal |
| `lib/content.ts` | Modules and industries shared by nav, grid, tabs and footer |
