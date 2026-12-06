# Deployment Guide

## GitHub Pages (current plan)

1. Create the repository (requires owner's approval and GitHub auth).
2. Push the project to `main`.
3. Settings → Pages → Deploy from a branch → `main` / `/ (root)`.
   `.nojekyll` is included so folders like `assets/` serve correctly.
4. Before go-live, replace the placeholder domain `yusufstock.github.io` in:
   - `index.html` (canonical, og:url)
   - `robots.txt` (Sitemap line)
   - `sitemap.xml` (all URLs)

## Commercial-use note (from YDS)

GitHub Pages' terms restrict using it to run a commercial business or SaaS. YusufStock as a free discovery interface is fine; revisit hosting if commercial services are added.

## Keyed providers later

When Unsplash/Pexels/Pixabay are enabled, deploy the small proxy (Render free tier or similar) and set the proxy base URL in `js/config.js`. Keys live only in the proxy's environment variables.
