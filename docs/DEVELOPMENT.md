# Development Guide

## Setup

No build step. Serve the folder with any static server:
```bash
python3 -m http.server 8000
```

## Testing provider adapters headlessly

Adapters are plain ES modules and run in Node 18+:
```bash
node -e "import('./js/search.js').then(m => m.searchAll({query:'طبيعة', perPage:4}).then(r => console.log(r.items.length)))"
```

## Adding a keyed provider (Unsplash example)

1. Build a tiny proxy (e.g. one serverless function or a small Render service) holding `UNSPLASH_ACCESS_KEY` in env vars.
2. Expose `GET /api/unsplash/search?q=&page=` returning the provider's JSON.
3. In `js/providers/keyed.js`, replace the `awaiting()` stub with a real adapter that calls your proxy and maps to the normalized item model (see `wikimedia.js`).
4. Never put the key in this repository. `.gitignore` already excludes `.env`.

## Rate limits (observed 2026-12-07)

- Openverse anonymous: burst 100/min, sustained 1000/day (per response headers).
- Wikimedia Commons: no key; send a descriptive User-Agent (we do).
- Internet Archive: no key.

## Code rules

- Modular ES modules, no framework, no build step.
- Every new provider: normalized item model, timeout handling, honest license mapping.
- No fake data, no nonfunctional buttons.
