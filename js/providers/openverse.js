import { fetchJson, classifyLicense } from './http.js';

// Openverse public API — anonymous access, rate-limited (~100/min burst, ~1000/day).
// No key needed. Docs: https://api.openverse.org/v1/
const BASE = 'https://api.openverse.org/v1';

export const openverse = {
  id: 'openverse',
  name: 'Openverse',
  needsKey: false,
  types: ['image'],
  async search({ query, page = 1, perPage = 20, timeoutMs = 12000 }) {
    const url = `${BASE}/images/?q=${encodeURIComponent(query)}&page=${page}&page_size=${perPage}`;
    const data = await fetchJson(url, { timeoutMs, headers: { 'User-Agent': 'YusufStock/1.0 (media search aggregator)' } });
    const items = (data.results || []).map((r) => {
      const lic = classifyLicense(r.license, r.license_url);
      return {
        id: `openverse:${r.id}`,
        provider: 'Openverse',
        type: 'image',
        title: r.title || 'Untitled',
        thumb: r.thumbnail || r.url,
        full: r.url,
        downloadUrl: r.url,
        sourcePageUrl: r.foreign_landing_url,
        width: r.width || null,
        height: r.height || null,
        creator: r.creator || null,
        creatorUrl: r.creator_url || null,
        attribution: r.attribution || null,
        license: lic,
        date: null,
      };
    });
    return { items, total: data.result_count ?? null, hasMore: page < (data.page_count || 1) };
  },
};
