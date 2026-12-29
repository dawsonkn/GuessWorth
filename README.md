# GuessWorth

**How out of touch are you?** A daily browser game: seven real items, guess each price, score up to 700.

```
frontend/   React + TypeScript + Vite + Tailwind + Framer Motion
backend/    FastAPI + SQLAlchemy + Alembic + PostgreSQL
.github/    Scheduled content pipeline + tests
```

---

## Quick start (local)

Prerequisites: Python 3.12+, Node 20+, and PostgreSQL (either Homebrew Postgres or Docker).

```bash
# 1. Database (pick one)
docker compose up -d                                  # Docker
#   or with Homebrew Postgres:
psql -d postgres -c "CREATE ROLE guessworth LOGIN PASSWORD 'guessworth_dev'"
psql -d postgres -c "CREATE DATABASE guessworth OWNER guessworth"

# 2. Backend
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env          # then fill SECRET_KEY and ADMIN_API_KEY (see below)
alembic upgrade head
python -m app.jobs.import_items          # load sample items
python -m app.jobs.schedule_daily --days 3
uvicorn app.main:app --reload --port 8000

# 3. Frontend (new terminal)
cd frontend
npm install
npm run dev                    # http://localhost:5173
```

Generate secrets with: `python3 -c "import secrets; print(secrets.token_urlsafe(48))"`

Tests: `cd backend && pytest -q` · Type-check and build: `cd frontend && npm run build`

Admin review page: http://localhost:5173/admin (paste your `ADMIN_API_KEY`).

### Testing tools (local only)
When running `npm run dev` on localhost, a red **Test** button sits in the bottom-left corner:
**Replay today** (erase your guesses), **New items today** (reroll today's 7 items), **Unlimited on/off**
(skip payment), **New player** (fresh stats and streak).

It can't run in production. The panel's code is left out of `npm run build`, and the `/api/dev/*`
routes return 404 unless `ENVIRONMENT=development` **and** the request comes from 127.0.0.1 or ::1.

> The sample items in `backend/app/jobs/data/sample_items.json` have **approximate, unverified prices**. They're for development only. Replace them with sourced prices before launch.

---

## How it works

### Gameplay rules (all enforced on the server)
- Each daily game has 7 items, and everyone gets the same ones. Rollover is midnight in `GAME_TIMEZONE`.
- Each item allows one guess, enforced by a database unique constraint on (user, game, item).
- Scoring: within 2% of the price scores 100. Below that, points fall off linearly to 0 at 100% off, with a 100-point max per item. Tune it in `services/scoring_service.py`.
- Prices are **never** sent until that item has been guessed. Future games can't be read or guessed.
- Share text uses emoji only (🟩🟨🟧🟥), with no prices and no item names.

### Player identity (no account needed)
`POST /api/users/anonymous` returns a random player id plus an HMAC signature made with `SECRET_KEY`. The browser stores that opaque token and sends it as `Authorization: Bearer …`. Changing the id breaks the signature, so a player can't impersonate anyone else. Clearing browser storage starts a new player. Google login (later) can attach to the same `users` row.

### Database schema

| Table | Key columns | Notes |
|---|---|---|
| `users` | id (uuid), is_premium, stripe_customer_id, stripe_checkout_session_id, email | Anonymous by default |
| `items` | id, title, description, category (enum), **price_cents** (bigint), currency, price_verified_at, source_url, image_url, image_credit, fun_fact, difficulty 1-5, status (pending/approved/rejected), **fingerprint** (unique), last_used_on | Money is stored as integer cents. Fingerprint blocks duplicates |
| `games` | id, mode (daily/unlimited), game_date (unique), number, owner_id | Daily games are shared. Unlimited games belong to one player |
| `game_items` | game_id, item_id, position | 7 rows per game |
| `guesses` | id, user_id, game_id, item_id, guess_cents, points | Unique (user_id, game_id, item_id) |

Check constraints guarantee `price_cents > 0`, `guess_cents > 0`, `points` between 0 and 100, and `difficulty` between 1 and 5.

### API

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/api/users/anonymous` | – | Create a player and get a token (rate limited) |
| GET | `/api/users/me` | player | Premium status |
| GET | `/api/users/me/stats` | player | Streaks, average, score distribution |
| GET | `/api/daily` | player | Today's items (no prices) plus your results so far |
| GET | `/api/daily/{id}/summary` | player | Total, rank title, emoji results |
| POST | `/api/guesses` | player | `{game_id, item_id, guess_cents}` returns price, difference, points (rate limited) |
| POST | `/api/unlimited/games` | premium | New random round (never uses today's or future daily items) |
| GET | `/api/unlimited/games/{id}/summary` | premium | Round summary |
| GET | `/api/payments/status` | player | Whether checkout is configured |
| POST | `/api/payments/checkout` | player | Returns a Stripe Checkout URL |
| POST | `/api/payments/webhook` | Stripe signature | Grants premium |
| GET/PATCH | `/api/admin/items` | `X-Admin-Key` | Review, edit, approve, reject items |
| POST | `/api/admin/schedule?days_ahead=14` | `X-Admin-Key` | Schedule future daily games |
| GET | `/api/health` | – | Health check |

Interactive docs are at http://localhost:8000/docs (turned off when `ENVIRONMENT=production`).

### Content pipeline
```
ProductSource (verified price + source URL)  ->  ai_service (copy only, never prices)
      ->  items.status = pending  ->  human approves in /admin  ->  schedule_daily (approved only)
```
- `jobs/import_items.py` loads items from JSON. Use `--pending` for real imports so they go through review.
- `jobs/generate_content.py` is the framework for automated sourcing. Add a `ProductSource` and wire up `ai_service.enrich`.
- `jobs/schedule_daily.py` keeps N days scheduled. It allows at most 2 items per category per day, won't reuse an item within 180 days, orders the day from easy to hard, and exits with an error when content runs low, so CI alerts you.
- `.github/workflows/generate-content.yml` runs all of this daily.

Capacity: each day uses 7 items and the 180-day cooldown means you need about 7 × 180 ≈ **1,260 approved items** for steady state. To launch with around 3 months of runway, aim for about 650.

---

## Security model

- **No secrets in the frontend.** Every `VITE_*` variable ships to browsers, so `frontend/.env` holds only an optional API URL. Stripe, admin, AI and database secrets live in `backend/.env` or your host's secret manager.
- `.env` files are gitignored. Only the `.env.example` files are committed.
- Scoring and answer checks happen on the server. Prices are released per item only after that item's guess is stored.
- Signed player tokens, compared in constant time. The admin key is compared in constant time and is never bundled. The admin types it in, and it lives in `sessionStorage` only.
- Premium is granted **only** by a Stripe webhook whose signature checks out, never by the success redirect.
- Unlimited mode excludes scheduled daily items, so premium players can't learn tomorrow's answers.
- Input validation: guesses must fall between 1 cent and $1B. Image URLs must be https and come from an allow-list.
- Per-IP rate limits on signups, guesses and admin routes. The limiter runs in-process, so add a CDN or WAF limit in production.
- The app fails to start if `SECRET_KEY` is weak, or (in production) if `ADMIN_API_KEY` is weak or CORS allows `*` or `http://` origins.
- Security headers come from the API and from `frontend/public/_headers` (CSP, HSTS, no framing). API docs are off in production, and stack traces are never returned to clients.
- Postgres in Docker binds to `127.0.0.1` only. Dependencies are pinned. Run `pip-audit` and `npm audit` regularly.

---

## Setup checklist: accounts, keys and IDs you need to create

### Now (to develop locally)
1. **Docker Desktop** (optional). This Mac already has Homebrew Postgres 14 running. Docker is only needed if you'd rather use `docker compose`.
2. **Fill in `backend/.env`.** `SECRET_KEY` and `ADMIN_API_KEY` were generated for local use. Use **different** values in production.
3. **Git and GitHub.** Run `git init` inside `GuessWorth/`, check that `git status` doesn't show any `.env` file, then create a **private** GitHub repo. Turn on *Secret scanning* and *Push protection* (Settings → Code security), plus *Dependabot alerts*.

### Before launch
4. **Domain.** Buy `guessworth.com` or similar. Cloudflare Registrar is the cheapest option and includes DNS, a CDN and WAF rate limits.
5. **Production Postgres.** A managed provider such as Neon (free tier) or Supabase. Create a database and a dedicated user, and copy the connection string as `DATABASE_URL`. Use `postgresql+psycopg://...` and add `?sslmode=require`.
6. **Backend host.** Render, Railway or Fly.io (about $0–7/month). Set every variable from `backend/.env.example` in the host's secret settings with `ENVIRONMENT=production`, `CORS_ORIGINS=https://yourdomain.com` and `FRONTEND_URL=https://yourdomain.com`. Start command: `alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port $PORT --proxy-headers --forwarded-allow-ips='*'`. That flag is only safe behind the host's proxy, and it lets rate limiting see real client IPs.
7. **Frontend host.** Cloudflare Pages, Netlify or Vercel (free). Build with `npm run build` and output to `dist`. Add an SPA fallback, plus a rewrite of `/api/*` to your backend URL so everything stays same-origin. If you serve the API from a separate origin instead, set `VITE_API_URL` and add that origin to the CSP `connect-src` in `public/_headers`.
8. **GitHub Actions secrets** (repo → Settings → Environments → `production`): `DATABASE_URL`, `SECRET_KEY`, `ADMIN_API_KEY`, `AI_API_KEY`. Add variables `CORS_ORIGINS` and `AI_MODEL`. Requiring a reviewer on the environment is optional.

### Payments (phase 2)
9. **Stripe account.** Finish business verification. In **test mode** first:
   - Products → create "GuessWorth Unlimited", a one-time **$4.99** price, and copy its **Price ID** (`price_...`) to `STRIPE_PRICE_ID`.
   - Developers → API keys → copy the **Secret key** (`sk_test_...`) to `STRIPE_SECRET_KEY`. **Server only.** The publishable key isn't needed.
   - Developers → Webhooks → add the endpoint `https://api.yourdomain.com/api/payments/webhook` with the event `checkout.session.completed`. Copy the **Signing secret** (`whsec_...`) to `STRIPE_WEBHOOK_SECRET`.
   - Local testing: `stripe listen --forward-to localhost:8000/api/payments/webhook` (Stripe CLI).
   - Later, repeat these steps in **live mode** with live keys.
10. **Legal pages:** Terms, Privacy Policy and a refund policy. Stripe and ad networks require them.

### Ads and analytics
11. **Google AdSense** (or another ad network) needs a live site with real content. You'll get a publisher ID (`ca-pub-...`). It's public, so it's fine in the frontend. You'll also need an `ads.txt` file in `frontend/public/`, and to add the ad domains to the CSP.
12. **Cookie consent / CMP.** Required for personalized ads in the EU, UK and California.
13. **Privacy-friendly analytics** (optional), such as Plausible or Umami, to measure D1 and D7 retention.

### Content automation (phase 3)
14. **AI provider API key** in `AI_API_KEY` (server and GitHub secret only), with the model name in `AI_MODEL`. Set a monthly spend limit in the provider's console.
15. **Product data sources**, each with terms that allow your use: for example retailer affiliate or product APIs, public listings datasets, or Wikimedia Commons and Unsplash for images. Record a `source_url` for every price.

### Auth (phase 5)
16. **Google Cloud project** → OAuth consent screen → OAuth Client ID (Web). The client ID is public. The client secret stays server-only.

---

## Roadmap

| Phase | Scope | Status |
|---|---|---|
| **1. Playable MVP** | Daily game, server-side scoring, reveals, summary, ranks, share, streaks and stats, countdown, admin review, scheduling, seed data, tests | ✅ Built |
| **2. Launch** | ~200+ verified items, deploy, domain, legal pages, analytics, Stripe live, ads | Next |
| **3. Content automation** | ProductSource adapters, AI enrichment, daily pipeline, low-inventory alerts | Framework built |
| **4. Retention** | Historical daily games, achievements, PWA install, reminders | Planned |
| **5. Social** | Google login (syncs stats across devices), friends and global leaderboards, custom challenges | Planned |
| **6. Expansion** | Multiplayer rooms (WebSockets), paid category packs, localized currencies | Planned |

## Open product decisions
- **Reset timezone:** a single global UTC midnight (the current default, simplest) or the player's local midnight (Wordle-style, more complex).
- **Currency and region:** USD and US prices only at launch?
- **Scoring curve:** the linear curve is strict. A log-ratio curve is friendlier when prices span millions.
- **Cross-device stats:** these require login (phase 5). Until then, stats are tied to the browser.
