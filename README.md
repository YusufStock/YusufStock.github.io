# YusufStock | يوسف ستوك

محرك بحث موحد للصور والفيديوهات المجانية من مصادر مفتوحة وموثوقة — بواجهة عربية/إنجليزية.
A unified search engine for free images and videos from legitimate open media providers, with a bilingual Arabic/English interface.

## Status | الحالة

**Working now (no API keys required):**
- Openverse — images (public anonymous API)
- Wikimedia Commons — images and videos (public API)
- Internet Archive — videos (public API)

**Awaiting API keys (adapters built, disabled):**
- Unsplash, Pexels, Pixabay — these require secret API keys. Keys must live in a small server-side proxy, never in frontend code or a public repo. See `docs/DEVELOPMENT.md`.

## Features | المزايا

- Unified image and video search across providers / بحث موحد عبر المصادر
- Arabic and English search with curated query expansion / بحث عربي وإنجليزي مع توسيع من قاموس منتقى
- Categories, filters (orientation, license, provider), sorting / تصنيفات وعوامل تصفية وترتيب
- License transparency: name, commercial use, modification, attribution / شفافية التراخيص
- Direct downloads from provider URLs / تحميل مباشر من المصدر
- Dark and light themes, RTL/LTR / وضع داكن وفاتح
- Responsive, mobile-first / متجاوب مع الجوال

## Run locally | التشغيل محليًا

Any static server works:
```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy | النشر

Static site — deployable to GitHub Pages as-is. See `docs/DEPLOYMENT.md`.
Canonical, sitemap, robots and OG URLs are set to the official domain https://yusufstock.github.io.

## License honesty | شفافية التراخيص

License data comes from each provider. The UI never marks an item "free for commercial use" unless the provider's license explicitly allows it. Items with unclear licenses are labeled "check source".
