# Deployment Guide

## GitHub Pages (current plan)

1. Create the repository (requires owner's approval and GitHub auth).
2. Push the project to `main`.
3. Settings → Pages → Source:
   - **GitHub Actions** (recommended, v0.4.0+): `.github/workflows/deploy.yml` publishes on every push to `main`. The deploy job must declare `environment: github-pages`.
   - or *Deploy from a branch* → `main` / `/ (root)` (works with no workflow; the built-in "pages build and deployment" runs).
4. Canonical, sitemap, robots and OG URLs are already set to https://yusufstock.github.io.

## Service worker
`sw.js` caches only same-origin static files. After a release, bump `VERSION` in `sw.js`; visitors get new files on their next load after the first (stale-while-revalidate).

## Rollback
Release v0.4.0 sits on top of commit `fe9f261` (v0.3.1, the first live deploy). To roll back: `git revert <v0.4.0 commit>` and push, or re-push `fe9f261` content. Local tags: `v0.3.1`, `v0.4.0`.

## Commercial-use note (from YDS)

GitHub Pages' terms restrict using it to run a commercial business or SaaS. YusufStock as a free discovery interface is fine; revisit hosting if commercial services are added.

## Keyed providers later

When Unsplash/Pexels/Pixabay are enabled, deploy the small proxy (Render free tier or similar) and set the proxy base URL in `js/config.js`. Keys live only in the proxy's environment variables.
