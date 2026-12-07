import { fetchJson, classifyLicense } from './http.js';

// Wikimedia Commons API — no key. CORS requires the origin=* query parameter.
const API = 'https://commons.wikimedia.org/w/api.php';
const stripHtml = (s) => (s ? String(s).replace(/<[^>]*>/g, '').trim() : null);

// Browsers (Chrome, Safari) cannot play Ogg Theora originals. Commons publishes
// transcoded WebM/MP4 derivatives for those; prefer a playable one.
function pickPlayable(ii) {
  const mime = ii.mime || '';
  if (/webm|mp4/.test(mime)) return ii.url;
  const d = (ii.derivatives || []).slice().sort((a, b) => (b.width || 0) - (a.width || 0));
  const pick = d.find((x) => /video\/webm/.test(x.type)) || d.find((x) => /video\/mp4/.test(x.type));
  return pick ? pick.src : null;
}

function parseItem(page, type) {
  const ii = (page.imageinfo || page.videoinfo || [])[0];
  if (!ii) return null;
  const em = ii.extmetadata || {};
  const licenseName = stripHtml(em.LicenseShortName && em.LicenseShortName.value);
  const lic = classifyLicense(licenseName, em.LicenseUrl && em.LicenseUrl.value);
  const title = (page.title || '').replace(/^File:/, '');
  return {
    id: `wikimedia:${page.pageid}`,
    provider: 'Wikimedia Commons',
    type,
    title,
    thumb: ii.thumburl || ii.url,
    full: ii.url,
    downloadUrl: ii.url,
    sourcePageUrl: ii.descriptionshorturl || ii.descriptionurl,
    width: ii.width || null,
    height: ii.height || null,
    duration: ii.duration || null,
    filesize: ii.size || null,
    mime: ii.mime || null,
    playUrl: type === 'video' ? pickPlayable(ii) : null,
    creator: stripHtml(em.Artist && em.Artist.value),
    attribution: stripHtml(em.Attribution && em.Attribution.value),
    license: lic,
    date: (em.DateTime && em.DateTime.value) || null,
  };
}

async function searchType({ query, page, perPage, timeoutMs, type }) {
  // gsrsearch in File namespace (6); filetype bitmap for images, video for videos.
  const filetype = type === 'video' ? 'filetype:video' : 'filetype:bitmap';
  const offset = (page - 1) * perPage;
  const params = new URLSearchParams({
    action: 'query', generator: 'search', gsrsearch: `${filetype} ${query}`,
    gsrnamespace: '6', gsrlimit: String(perPage), gsroffset: String(offset),
    prop: 'imageinfo', iiprop: 'url|size|extmetadata|mime',
    iiurlwidth: '400', format: 'json', origin: '*',
  });
  if (type === 'video') { params.set('prop', 'videoinfo'); params.delete('iiprop'); params.delete('iiurlwidth'); params.set('viprop', 'url|size|extmetadata|mime|derivatives'); params.set('viurlwidth', '400'); }
  const data = await fetchJson(`${API}?${params}`, { timeoutMs, headers: { 'User-Agent': 'YusufStock/1.0 (media search aggregator)' } });
  const pages = data.query && data.query.pages ? Object.values(data.query.pages) : [];
  const items = pages.map((p) => parseItem(p, type)).filter(Boolean);
  const total = null; // Commons search does not expose a reliable count here
  const hasMore = Boolean(data.continue && data.continue.gsroffset !== undefined);
  return { items, total, hasMore };
}

async function featured({ perPage = 10, timeoutMs = 12000 }) {
  // Real featured pictures from Wikimedia Commons' official featured category.
  const params = new URLSearchParams({
    action: 'query', generator: 'categorymembers',
    gcmtitle: 'Category:Featured pictures on Wikimedia Commons', gcmtype: 'file',
    gcmlimit: String(perPage), prop: 'imageinfo', iiprop: 'url|size|extmetadata|mime',
    iiurlwidth: '400', format: 'json', origin: '*',
  });
  const data = await fetchJson(`${API}?${params}`, { timeoutMs, headers: { 'User-Agent': 'YusufStock/1.0 (media search aggregator)' } });
  const pages = data.query && data.query.pages ? Object.values(data.query.pages) : [];
  return { items: pages.map((p) => parseItem(p, 'image')).filter(Boolean) };
}

export const wikimedia = {
  id: 'wikimedia',
  name: 'Wikimedia Commons',
  needsKey: false,
  types: ['image', 'video'],
  featured,
  async search(opts) {
    // Combine image and video results; caller may filter by type afterwards.
    const wanted = opts.type && opts.type !== 'all' ? [opts.type] : ['image', 'video'];
    const parts = await Promise.all(wanted.map((t) => searchType({ ...opts, type: t }).catch(() => ({ items: [], total: null, hasMore: false }))));
    return {
      items: parts.flatMap((p) => p.items),
      total: null,
      hasMore: parts.some((p) => p.hasMore),
    };
  },
};
