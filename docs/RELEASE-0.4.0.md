# YusufStock v0.4.0 release notes (2026-12-07)

## Added
- Social channels (Facebook, Instagram, TikTok, YouTube, X, Threads, Snapchat) from https://linktr.ee/yusufezzat in footer, About and Contact. WhatsApp number and email are intentionally not published (owner decision). Icons: Simple Icons (CC0), inline SVG.
- PWA service worker + offline page (static shell only; search and external sources untouched).
- favicon.ico.

## Fixed
- Wikimedia Ogg videos now play (WebM transcodes), with an honest fallback if not.
- Mobile header layout across 320-1280px; About page overflow.
- Contact page placeholder removed.
- Actions workflow: added missing `environment: github-pages` (cause of the 'Missing environment' failure).

## Unchanged (passed testing, not modified)
Search engine, providers, filters, modal/license logic, categories, i18n.

## Rollback
See docs/DEPLOYMENT.md.
