# YusufStock Architecture

## Overview

Static-first architecture (per YDS): a pure HTML/CSS/JS frontend that talks directly to keyless public APIs. No backend is required for the working providers. A small server-side proxy is planned only to enable keyed providers.

```
User browser
  ├── Openverse API      (images; anonymous, rate-limited ~1000/day)
  ├── Wikimedia Commons  (images + videos; CORS via origin=*)
  ├── Internet Archive   (videos; advancedsearch + metadata)
  └── (future) YusufStock proxy → Unsplash / Pexels / Pixabay (keys server-side)
```

## Modules

- `js/config.js` — brand, categories, bilingual expansion dictionary. No secrets.
- `js/i18n.js` — full Arabic/English string table, direction handling.
- `js/search.js` — query normalization, meaning-safe expansion, provider fan-out, dedupe, filters, sorting, graceful provider fallback.
- `js/providers/http.js` — fetch with timeout + license classifier (CC0/PDM/CC BY*/unknown).
- `js/providers/openverse.js|wikimedia.js|archive.js` — active adapters, normalized item model.
- `js/providers/keyed.js` — Unsplash/Pexels/Pixabay adapters, disabled until keys exist server-side.
- `js/ui.js` — card/modal rendering, license badges, formatters.
- `js/app.js` — hash routing (#/ , #/search?q=), state, events, theme/language toggles.

## Normalized item model

Every provider maps results to: `{ id, provider, type, title, thumb, full, downloadUrl, sourcePageUrl, width, height, duration, filesize, creator, creatorUrl, attribution, license: { name, code, url, known, commercial, modify, attributionRequired }, date }`.

## Key decisions

- **No API keys in the frontend.** GitHub Pages cannot protect secrets. Keyed providers stay off until a proxy exists.
- **License conservatism.** `commercial`/`modify` are `true` only when the license explicitly allows; otherwise `null` → UI shows "check source".
- **No blind translation.** Arabic↔English expansion uses a curated dictionary only, preserving meaning. Original query is always preserved and tried first.
- **Downloads are direct provider URLs.** Nothing is proxied or re-hosted; provider download tracking is untouched.
- **Graceful degradation.** Each provider call is isolated; one provider failing does not block the others, and the UI says which provider failed.
