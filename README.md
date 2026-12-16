# Signal Radar 📡⚡

![Signal Radar logo](public/logo.svg)

**Centaur trader positioning, in plain language — built for shift workers who check markets after work.**

Built by [@wahyuffeth](https://x.com/wahyuffeth) for the [Centaur Builder Challenge](https://www.centaur.io/campaigns/builder-challenge) ($4,000 USDC, closes Dec 16 23:59 UTC).

## What it does

Most social-trading data is written for full-time traders. Signal Radar translates Centaur's Position Intelligence into five plain-language panels anyone can read in 30 seconds after a factory shift:

| Panel | Centaur endpoint | Plain meaning |
|---|---|---|
| 🔥 Trending positioning | `GET /v2/signals/trending` | Where tracked traders lean hardest |
| 🧠 Smart money vs crowd | `GET /v2/signals/smart-money` | Top traders disagreeing with the crowd |
| ↩️ Crowd fade | `GET /v2/signals/crowd-fade` | Crowded trades to fade |
| 🌱 Early opportunities | `GET /v2/signals/early-opportunities` | Few specialists in, not yet crowded |
| ⚡ Latest trade events | `GET /v2/events` | Fresh opens from tracked traders |

Plus **🔔 My alerts**: pick an asset + direction, get a browser notification when it trends. Rules live in `localStorage`, auto-refresh every 60s.

## Run it (2 minutes)

```bash
# 1. Get a free key: sign up at https://app.centaur.io → Settings → API Keys
# 2. Run (Node 18+, zero dependencies)
CENTAUR_API_KEY=your_key_here node server.js
# 3. Open http://localhost:4173
```

No key yet? It still runs and shows clearly-labelled **DEMO DATA** so reviewers can see the UI; the badge flips to **LIVE CENTAUR DATA** once a key is set.

## Security

- The API key lives only in the server environment (`CENTAUR_API_KEY`), sent as the `x-api-key` header to `https://api.centaur.io/v2`.
- The browser only talks to allowlisted `/api/*` proxy routes — the key never reaches the client or this repo (`.env` is gitignored).
- Read-only: Signal Radar never places trades.

## Stack

Zero-dependency Node.js server + vanilla JS dashboard. One file each, deployable anywhere Node runs (set `PORT` + `CENTAUR_API_KEY`).

## Disclaimer

Not financial advice. DYOR.

## Deploy on Vercel (free, no card)

1. Import this repo at https://vercel.com/new (sign in with GitHub).
2. Framework preset: **Other**. No build command needed.
3. Add Environment Variable `CENTAUR_API_KEY` = your Centaur key (Production).
4. Deploy, then check `/healthz` shows `{"ok":true,"live":true}` and the badge reads **LIVE CENTAUR DATA**.

Static dashboard lives in `public/`; `api/*.js` are serverless proxies holding the key server-side.
