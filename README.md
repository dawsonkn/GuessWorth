# GuessWorth

**How out of touch are you?** A daily browser game. Everyone gets the same 7 real items, guesses each price, and scores up to 100 points per item (700 total). After the round you see a rank, a shareable emoji grid, your streaks and stats, and a countdown to the next game. A $4.99 one-time purchase unlocks Unlimited mode.

## Architecture

```
frontend/   React + TypeScript + Vite + Tailwind + Framer Motion   (static SPA)
backend/    FastAPI + SQLAlchemy + Alembic + PostgreSQL              (JSON API under /api)
.github/    Daily cron: content pipeline, scheduling, tests
```

- **The server is authoritative.** It does all scoring, and it sends an item's price only after that item's guess is stored. A unique constraint on (user, game, item) enforces one guess per item.
- **Players are anonymous.** Each player gets an HMAC-signed id, sent as a Bearer token, so no account is needed.
- **Content pipeline:**
  1. Items are sourced with a verified price and a source URL.
  2. AI writes the copy only, never prices.
  3. A human approves each item in `/admin`.
  4. `schedule_daily` builds future days: at most 2 items per category, no reuse within 180 days, ordered easy to hard.
- **Payments:** Stripe Checkout. Premium is granted only by the signature-verified webhook.
- **Secrets stay on the server.** The frontend env holds only an optional `VITE_API_URL`.
- **Startup checks:** the app refuses to start with a weak `SECRET_KEY`. In production it also refuses a weak `ADMIN_API_KEY` or insecure CORS settings.

## Running locally

Requires Python 3.12+, Node 20+, and PostgreSQL (local, or `docker compose up -d`).

```bash
# backend
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env            # set SECRET_KEY, ADMIN_API_KEY, DATABASE_URL
alembic upgrade head
python -m app.jobs.import_items # sample data: approximate prices, dev only
python -m app.jobs.schedule_daily --days 3
uvicorn app.main:app --reload --port 8000

# frontend (second terminal)
cd frontend && npm install && npm run dev   # http://localhost:5173
```

Generate a secret with `python3 -c "import secrets; print(secrets.token_urlsafe(48))"`.

**Other commands**
- Tests: `cd backend && pytest -q`
- Production build: `cd frontend && npm run build`
- Admin: open `/admin` and enter your `ADMIN_API_KEY`
- API docs: `:8000/docs` (development only)

**Local testing tools:** in `npm run dev` on localhost, a **Test** button can replay today, reroll today's items, toggle Unlimited, or start a new player. They can't be used in production:
- the panel is not included in production builds
- the `/api/dev/*` routes return 404 unless `ENVIRONMENT=development` and the request comes from your own machine (loopback)



**Future Enhancements / Ideas that I had for this but ultimately did not decide to pursure**

- Changing Hard-Coded Prices to use real-live APIs for prices
- Changing generated images to use Real-Images from source using APIs
- Nightly Job that searches random products, use AI to write copy