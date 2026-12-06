import { fetchJson, classifyLicense } from './http.js';

// Internet Archive advancedsearch + metadata APIs — no key, CORS enabled.
const SEARCH = 'https://archive.org/advancedsearch.php';
const META = 'https://archive.org/metadata';
const DL = 'https://archive.org/download';

export const internetArchive = {
  id: 'archive',
  name: 'Internet Archive',
  needsKey: false,
  types: ['video'],
  async featured({ perPage = 10, timeoutMs = 12000 } = {}) {
    // Most-downloaded movie items = real popularity signal from the Archive itself.
    const r = await this.search({ query: 'NOT identifier:test*', page: 1, perPage: perPage * 2, timeoutMs });
    const bad = /test|sample|dummy/i;
    r.items = r.items.filter((it) => !bad.test(it.title) && !bad.test(it.id)).slice(0, perPage);
    return r;
  },
  async search({ query, page = 1, perPage = 20, timeoutMs = 12000 }) {
    const params = new URLSearchParams({
      q: `mediatype:movies AND (${query})`,
      'fl[]': ['identifier', 'title', 'licenseurl', 'creator', 'year', 'downloads'],
      rows: String(perPage), page: String(page), output: 'json',
    });
    // URLSearchParams collapses repeated fl[] keys; build manually.
    const qs = `q=${encodeURIComponent(`mediatype:movies AND (${query})`)}` +
      ['identifier', 'title', 'licenseurl', 'creator', 'year', 'downloads'].map((f) => `&fl[]=${f}`).join('') +
      `&rows=${perPage}&page=${page}&output=json&sort[]=downloads desc`;
    const data = await fetchJson(`${SEARCH}?${qs}`, { timeoutMs });
    const docs = (data.response && data.response.docs) || [];
    const items = [];
    // Fetch per-item metadata to find a playable file and thumbnail. Cap to keep requests sane.
    const head = docs.slice(0, perPage);
    await Promise.all(head.map(async (doc) => {
      try {
        const meta = await fetchJson(`${META}/${encodeURIComponent(doc.identifier)}`, { timeoutMs });
        const files = meta.files || [];
        const vid = files.find((f) => /\.(mp4|webm|ogv)$/i.test(f.name) && !/thumbs|_files\.xml/i.test(f.name));
        if (!vid) return; // no directly playable/authorized file -> skip item
        const m = meta.metadata || {};
        const lic = classifyLicense(
          m.licenseurl ? (m.licenseurl.match(/licenses\/([^/]+)\/([^/]+)/) ? `CC ${m.licenseurl.match(/licenses\/([^/]+)\/([^/]+)/)[1].toUpperCase()} ${m.licenseurl.match(/licenses\/([^/]+)\/([^/]+)/)[2]}` : null) : (m.rights || null),
          m.licenseurl || null
        );
        items.push({
          id: `archive:${doc.identifier}`,
          provider: 'Internet Archive',
          type: 'video',
          title: doc.title || doc.identifier,
          thumb: `https://archive.org/services/img/${doc.identifier}`,
          full: `${DL}/${doc.identifier}/${encodeURIComponent(vid.name)}`,
          downloadUrl: `${DL}/${doc.identifier}/${encodeURIComponent(vid.name)}`,
          sourcePageUrl: `https://archive.org/details/${doc.identifier}`,
          width: null, height: null,
          duration: vid.length ? Math.round(Number(vid.length)) : null,
          filesize: vid.size ? Number(vid.size) : null,
          creator: Array.isArray(doc.creator) ? doc.creator.join(', ') : (doc.creator || m.creator || null),
          license: lic,
          date: doc.year ? String(doc.year) : null,
          downloads: doc.downloads || null,
        });
      } catch { /* skip broken item */ }
    }));
    return {
      items,
      total: data.response ? data.response.numFound : null,
      hasMore: page * perPage < ((data.response && data.response.numFound) || 0),
    };
  },
};
