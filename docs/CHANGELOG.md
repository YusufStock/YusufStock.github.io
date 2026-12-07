# Changelog

## [0.4.0] - 2026-12-07
- Fix: Wikimedia Ogg Theora videos did not play in Chrome/Safari; modal now uses Commons WebM transcodes (videoinfo derivatives) with an honest fallback message and link to source if playback fails.
- Fix: favicon.ico added at the root (was 404) and linked from all pages.
- Fix: contact page placeholder note removed.
- Fix: mobile header (nav clipped / actions wrapping) rebuilt for <=900px; verified 320-1280px, no overflow or overlap on home, results, about, contact. About page logo box-sizing overflow fixed.
- Add: PWA service worker (sw.js) caching the static app shell only, offline.html fallback. Cross-origin requests (all media sources) are never intercepted or cached.
- Fix: GitHub Actions deploy failed with 'Missing environment' (deploy job lacked environment: github-pages). Workflow corrected, least-privilege permissions, concurrency group.
- Add: social links (Facebook, Instagram, TikTok, YouTube, X, Threads, Snapchat) from https://linktr.ee/yusufezzat in footer, About and Contact; official Simple Icons glyphs (CC0), inline SVG. WhatsApp and email intentionally NOT published (owner decision).

## [0.3.1] - 2026-12-07
- Domain prepared for the official URL https://yusufstock.github.io: canonical, og:url, absolute og:image, robots Sitemap, sitemap.xml URLs, manifest start_url/scope. Not yet deployed — pending account creation approval.

## [0.3.0] - 2026-12-07
- Official logo integrated (owner-supplied file, unchanged): transparent PNG extracted via edge flood-fill + black-matte removal — logo-icon, logo-full, 128px header icon, favicon-32, apple-touch-icon, PWA 192/512, og.jpg.
- Brand palette adopted from the logo: blue #0b7ed8, purple #6d3bd8, gradient buttons/tabs, sun accent #fac168; dark and light themes retuned.
- Logo placements: header, footer, favicon, PWA manifest icons, About (full lockup), 404, loading splash.
- Old placeholder SVG logo removed; no stale references.
- URL overrides ?theme=&lang= added for shareable themed links and testing.

## [0.2.1] - 2026-12-07
- Category icons replaced with inline SVG icons (font-independent; emoji rendering issue resolved by construction).
- Admin dashboard architecture proposal added (docs/ADMIN-ARCHITECTURE.md) — not implemented, awaiting approval.

## [0.2.0] - 2026-12-07
- Rebranded to YusufStock (approved by owner): new name, slogans, logo, nav.
- Categories expanded to 15 image + 12 video with icons (adds Cities & Urban Life, Business & Finance, City & Urban Footage...).
- Homepage discover section: live featured images (Wikimedia featured pictures) and popular videos (IA most-downloaded).
- Header nav: Home / Explore Images / Explore Videos / Categories / About; browse mode for empty-query explore.
- New filters: video duration and resolution (client-side, real metadata only); loading skeletons; resolution on cards.
- New pages: About, Licensing guide. SEO keywords meta added (no "royalty-free" claim — licenses vary by item).

## [0.1.0] - 2026-12-07
- Initial MVP: unified bilingual search across Openverse, Wikimedia Commons, Internet Archive.
- Bilingual ar/en UI with RTL/LTR, dark/light themes.
- Categories, filters (type, provider, orientation, license), sorting.
- Media detail modal with license transparency and attribution copy.
- Legal pages: Terms, Privacy, Copyright, Contact, Content Removal.
- SEO: meta, Open Graph, Twitter Card, robots.txt, sitemap.xml, manifest.
- Unsplash/Pexels/Pixabay adapters scaffolded, disabled pending API keys + proxy.
