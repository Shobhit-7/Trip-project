# Nomichi Trip Desk

A production-ready CRM + travel enquiry management system for Nomichi, a small-group travel company. Travellers browse open trips and submit enquiries on the public site; the admin team manages leads, trips, and follow-ups from a protected panel.

## Stack

- **Next.js** (App Router, JavaScript) + React Server Components
- **Tailwind CSS** for styling
- **Supabase** for Postgres database + email/password auth + Row-Level Security
- **OpenAI** (`gpt-4o-mini`) for the WhatsApp intro generator (server-side only)
- Deployment-ready for **Vercel**

## Features

### Public site (`/`)
- Lists all `OPEN` trips straight from the database
- Trip cards show name, destination, dates, price (incl. GST), description, and seats left
- Enquiry form with validated phone + email, loading, success, and error states
- Submissions insert a lead with status `NEW`
- Clicking "Enquire" on a card scrolls to the form and pre-selects that trip

### Admin panel (`/admin/*`)
- Auth-protected via Supabase Auth + Next.js middleware (login at `/login`)
- **Dashboard** (`/admin`) — total leads, leads-by-status bar chart, leads-per-trip ranking
- **Leads** (`/admin/leads`) — searchable table with filters by trip, status, and owner
- **Lead detail** (`/admin/leads/[id]`) — change status, assign owner, add call notes, view note history, and generate a WhatsApp intro
- **Trips** (`/admin/trips`) — create / edit / delete trips (modal-driven)

### AI assistant
- "Generate WhatsApp intro" button on each lead detail page
- Calls OpenAI server-side only; the API key is never shipped to the browser
- Falls back to a warm template message if `OPENAI_API_KEY` is not configured, so it works in any environment

## Environment variables

Copy `.env.example` to `.env.local` and fill in the values:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>   # optional, server-only
OPENAI_API_KEY=<openai-key>                    # optional, falls back to a template
```

If `SUPABASE_SERVICE_ROLE_KEY` is unset, the app uses the anon client everywhere and relies on RLS:
- public can `SELECT` trips and `INSERT` leads (for enquiries);
- only `authenticated` admins can read/update/delete leads, notes, and trips.

## Database schema

Tables (created via migration, RLS enabled on all):

- `trips(id, name, destination, start_date, end_date, price, total_seats, status, description, created_at)`
  - `status` ∈ `OPEN` / `CLOSED` / `DRAFT`
- `leads(id, name, phone, email, trip_id, group_type, preferred_month, expectations, status, owner_id, created_at)`
  - `status` ∈ `NEW` / `CONTACTED` / `QUALIFIED` / `VIBE_CHECK` / `SENT` / `CONFIRMED` / `NOT_A_FIT`
  - `group_type` ∈ `Solo` / `Couple` / `Friends` / `Family`
- `lead_notes(id, lead_id, note, created_at)`

Only `OPEN` trips appear on the public website.

## Creating your first admin

1. In your Supabase dashboard open **Authentication → Users → Add user**.
2. Create a user with email + password (the panel uses email/password auth).
3. Sign in at `/login` — you'll be redirected to `/admin`.

## Local development

```bash
npm install
npm run dev      # http://localhost:3000
```

## Deployment (Vercel)

1. Push this repository to GitHub.
2. Import the repo on [vercel.com](https://vercel.com).
3. Add the environment variables listed above in the Vercel project settings.
4. Deploy. Vercel auto-detects Next.js and runs `next build`.

## Project structure

```
app/
  admin/
    layout.js              # auth-guarded admin shell
    page.js                # dashboard
    leads/
      page.js              # leads list + filters
      [id]/page.js         # lead detail
    trips/
      page.js              # trip management
  api/
    enquiries/route.js            # public enquiry submission
    trips/route.js                # create trip
    trips/[id]/route.js           # edit / delete trip
    leads/[id]/route.js           # read / update lead
    leads/[id]/notes/route.js     # add call note
    leads/[id]/whatsapp-intro/route.js  # OpenAI intro
  login/page.js            # admin login
  page.js                  # public traveller site
  layout.js                # root layout + fonts
  not-found.js             # 404
  globals.css              # Tailwind + brand tokens
components/
  AdminHeader.js  StatusBadge.js  LoginForm.js
  LeadsFilters.js  LeadDetailClient.js  TripsManager.js
  public/
    TripGrid.js  TripCard.js  EnquiryForm.js
lib/
  constants.js             # statuses, group types, validators, formatters
  supabase-client.js       # browser client
  supabase-server.js       # server client (cookies) + anon client + requireAdmin
  actions.js               # server action: signOut
middleware.js              # protects /admin/*, bounces logged-in users from /login
tailwind.config.js         # Nomichi brand colour ramps
.env.example
```

## Brand palette

| Token   | Hex       |
|---------|-----------|
| Rust    | `#D55D27` |
| Yellow  | `#FFFE00` |
| Ink     | `#1C1B1A` |
| Olive   | `#45471D` |
| Sand    | `#D1B788` |
| Cream   | `#FFFBF5` |
