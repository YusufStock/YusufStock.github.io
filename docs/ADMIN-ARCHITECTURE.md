# YusufStock Admin Dashboard — Architecture Proposal (not implemented)

Per the owner's rule: no fake dashboard. This document defines what a real admin
dashboard requires, so it can be approved and built deliberately.

## 1. Why it needs a backend

A static frontend cannot hold credentials or protect admin routes. The dashboard
therefore ships together with the API proxy (the same Render service that would
hold the Unsplash/Pexels/Pixabay keys).

## 2. Components

```
Browser (admin SPA, /admin route)  →  HTTPS  →  Render web service (Node + Express)
                                                 ├── /api/search/*     public proxy (rate-limited, cached)
                                                 ├── /api/admin/*      protected (session cookie, HttpOnly, SameSite)
                                                 │     ├── auth: login/logout (argon2-hashed password, env-seeded)
                                                 │     ├── providers: enable/disable, key status
                                                 │     ├── stats: queries, popular terms, failures
                                                 │     └── cache: inspect/purge
                                                 └── SQLite (Render disk) or free Postgres for stats
```

## 3. Authentication & authorization

- Single admin account at launch: password stored as an argon2/bcrypt hash in an
  environment variable, never in the repo.
- Login issues an HttpOnly + Secure + SameSite session cookie (or signed JWT in a
  cookie). CSRF token for mutating calls. Rate-limited login endpoint.
- Server-side middleware checks the session on every /api/admin/* request.
- No password, hash, session secret, or API key ever reaches frontend files.

## 4. Features mapped to data sources

| Feature | Real data source |
|---|---|
| Provider enable/disable | Runtime config table; search fan-out reads it |
| API key configuration | Keys in env vars; dashboard shows status (configured/valid via test call), never the key |
| Connection status | Periodic lightweight provider ping (e.g. 1-result query) |
| Usage statistics | Request log table: ts, provider, query hash, status, latency |
| Popular queries | Aggregation over the request log |
| Failed requests | Same log, status != 200, provider error class |
| Rate-limit monitoring | Provider rate-limit response headers (Pexels/Pixabay expose them) |
| Cache management | Proxy response cache (in-memory/SQLite), purge endpoint |
| Category management | Categories table overrides config.js defaults |
| Site/SEO settings | Key-value table consumed at build/deploy time |

## 5. Hard requirements before building

1. The Render proxy service approved and created (free tier: spins down after
   15 min idle, ~1 min cold start; paid $7/month removes that — owner decision).
2. A persistent store: Render free Postgres (or SQLite on a persistent disk).
3. Admin password collected via the vault, never via chat.
4. Decision: stats retention period (privacy — no user accounts, queries logged
   without identifiers).

## 6. What exists today without the dashboard

Provider status is already visible to users (per-provider error notes in the UI).
All keyed providers are marked "awaiting configuration" in code and docs.
