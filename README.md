# ColdCraft

Research-first AI cold email copilot for solo founders and solo salespeople.

ColdCraft helps you generate honest, personalized cold emails backed by source-backed research — with quality scores and compliance guardrails. This is **not** a spam automation platform.

## Features

- **Offers** — Define your target persona, pain points, value prop, proof points, and CTA
- **Leads** — Add leads with manual pasted profile text (LinkedIn URL is identifier only — no scraping)
- **Research cards** — AI-generated summary with source-backed claims and confidence scores
- **3 email variants** — Direct pain-based, trigger/research-based, and soft networking
- **Quality scoring** — 100-point rubric with risk flags
- **Test sends** — Send test emails to yourself via Resend (with unsubscribe footer)
- **Apollo enrichment** — Optional lead enrichment when `APOLLO_API_KEY` is configured

## Tech stack

- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS
- Supabase Auth + Postgres with RLS
- Claude API (Anthropic)
- Apollo API (optional)
- Resend (optional)

## Setup

### 1. Clone and install

```bash
cd ColdCraft_Sender
npm install
```

### 2. Configure environment

```bash
cp .env.example .env.local
```

Fill in your environment variables:

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Supabase service role key (for unsubscribe endpoint) |
| `ANTHROPIC_API_KEY` | Yes | Claude API key for email generation |
| `APOLLO_API_KEY` | No | Apollo enrichment (skipped if missing) |
| `RESEND_API_KEY` | No | Required for test email sends |
| `RESEND_FROM_EMAIL` | No | Verified sender email in Resend |
| `APP_URL` | Yes | App URL (e.g. `http://localhost:3000`) |

### 3. Set up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Run the migration in the Supabase SQL editor:

```bash
# Or use Supabase CLI:
supabase db push
```

The migration file is at `supabase/migrations/20240611000001_initial_schema.sql`.

3. Enable Email auth in Supabase Dashboard → Authentication → Providers

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. Seed example data

After signing up, click **Load example offer & lead** on the dashboard, or:

```bash
curl -X POST http://localhost:3000/api/seed \
  -H "Cookie: <your-session-cookie>"
```

## User flow

1. Sign up / sign in at `/login`
2. Create an **Offer** at `/app/offers/new`
3. Add a **Lead** at `/app/leads/new` (paste profile text manually)
4. Open the lead detail page and click **Generate research + emails**
5. Review the research card, source-backed claims, and 3 email variants
6. Copy emails or send a test to yourself (configure sender email in Settings)

## API routes

| Route | Method | Description |
|-------|--------|-------------|
| `/api/generate` | POST | Generate research card + 3 email variants |
| `/api/send` | POST | Send test email via Resend |
| `/api/unsubscribe` | GET | Public unsubscribe endpoint |
| `/api/seed` | POST | Seed example offer and lead |

## Database schema

Tables: `profiles`, `offers`, `leads`, `research_items`, `lead_research_cards`, `email_generations`, `sends`, `unsubscribes`, `api_logs`

All user-owned tables have Row Level Security (RLS) enabled.

## Security

- API keys (Claude, Apollo, Resend) are server-side only
- RLS ensures users can only access their own data
- LinkedIn scraping is disabled by design
- Unsubscribe footer appended to all sent emails
- Sends blocked if recipient is on unsubscribe list

## Domain setup

For production sending, configure SPF, DKIM, and DMARC via Resend. See `/app/settings/domain` for a checklist.

MVP only supports **test sends to yourself** — not mass sending to leads.

## License

Private — MVP build.
