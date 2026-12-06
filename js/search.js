import { CONFIG } from './config.js';
import { openverse } from './providers/openverse.js';
import { wikimedia } from './providers/wikimedia.js';
import { internetArchive } from './providers/archive.js';
import { unsplash, pexels, pixabay } from './providers/keyed.js';

export const PROVIDERS = [openverse, wikimedia, internetArchive, unsplash, pexels, pixabay];
export const ACTIVE = PROVIDERS.filter((p) => !p.needsKey);
export const AWAITING_KEYS = PROVIDERS.filter((p) => p.needsKey);

// Arabic normalization: strip diacritics, unify hamza/alef/taa marbuta forms.
const AR_DIACRITICS = /[ً-ْٰـ]/g;
export function normalizeArabic(s) {
  return s.replace(AR_DIACRITICS, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
}
export const hasArabic = (s) => /[؀-ۿ]/.test(s);

// Build query variants: original preserved first, then meaning-safe translations.
// Blind machine translation is never used — only the curated dictionary.
export function expandQuery(raw) {
  const q = raw.trim().replace(/\s+/g, ' ');
  if (!q) return { original: '', variants: [] };
  const variants = [q];
  const tokens = q.toLowerCase().split(' ');
  const dict = CONFIG.dictionary;
  const normalized = normalizeArabic(q);
  // Whole-phrase hit
  for (const [k, vals] of Object.entries(dict)) {
    if (normalizeArabic(k) === normalized || k.toLowerCase() === q.toLowerCase()) {
      vals.forEach((v) => { if (!variants.includes(v)) variants.push(v); });
    }
  }
  // Token-level hits (mixed queries)
  const translated = tokens.map((tok) => {
    const nt = normalizeArabic(tok);
    for (const [k, vals] of Object.entries(dict)) {
      if (normalizeArabic(k) === nt || k.toLowerCase() === tok) return vals[0];
    }
    return null;
  });
  if (translated.some(Boolean)) {
    const joined = tokens.map((tok, i) => translated[i] || tok).join(' ');
    if (!variants.includes(joined)) variants.push(joined);
  }
  return { original: q, variants: variants.slice(0, 3) };
}

const normKey = (it) => `${(it.title || '').toLowerCase().slice(0, 60)}|${it.width || ''}x${it.height || ''}`;

function matchesFilters(it, f) {
  if (f.type && f.type !== 'all' && it.type !== f.type) return false;
  if (f.provider && f.provider !== 'all' && it.provider !== f.provider) return false;
  if (f.orientation && f.orientation !== 'any' && it.width && it.height) {
    const o = it.width > it.height ? 'landscape' : it.width < it.height ? 'portrait' : 'square';
    if (o !== f.orientation) return false;
  }
  if (f.duration && f.duration !== 'any') {
    if (it.type !== 'video' || !it.duration) return false;
    if (f.duration === 'short' && it.duration >= 30) return false;
    if (f.duration === 'medium' && (it.duration < 30 || it.duration > 120)) return false;
    if (f.duration === 'long' && it.duration <= 120) return false;
  }
  if (f.resolution && f.resolution !== 'any') {
    if (!it.width || !it.height) return false;
    const mp = (it.width * it.height) / 1e6;
    const minSide = Math.min(it.width, it.height);
    if (f.resolution === 'hd' && minSide < 720) return false;
    if (f.resolution === '4k' && minSide < 2160) return false;
  }
  if (f.license && f.license !== 'any') {
    const L = it.license || {};
    if (f.license === 'cc0' && !(L.code === 'cc0' || L.code === 'pdm' || /public domain/i.test(L.name || ''))) return false;
    if (f.license === 'cc' && !(L.known && /^by/.test(L.code || ''))) return false;
    if (f.license === 'commercial' && L.commercial !== true) return false;
  }
  return true;
}

function sortItems(items, sort) {
  if (sort === 'newest') return [...items].sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  if (sort === 'resolution') return [...items].sort((a, b) => ((b.width || 0) * (b.height || 0)) - ((a.width || 0) * (a.height || 0)));
  if (sort === 'popular') return [...items].sort((a, b) => (b.downloads || 0) - (a.downloads || 0));
  return items; // relevance = provider order
}

// Unified search across all active providers. Provider failures degrade gracefully.
export async function searchAll({ query, page = 1, perPage = CONFIG.perPage, filters = {}, timeoutMs = CONFIG.requestTimeoutMs }) {
  const { original, variants } = expandQuery(query);
  if (!original) return { items: [], total: 0, hasMore: false, errors: [], usedQueries: [] };

  const targets = ACTIVE.filter((p) => {
    if (filters.provider && filters.provider !== 'all') return p.name === filters.provider;
    return true;
  });

  const errors = [];
  const settled = await Promise.allSettled(
    targets.map((p) => p.search({ query: variants.join(' OR '), page, perPage, type: filters.type || 'all', timeoutMs }))
  );

  let items = [];
  let hasMore = false;
  let total = 0;
  settled.forEach((res, i) => {
    if (res.status === 'fulfilled') {
      items = items.concat(res.value.items);
      hasMore = hasMore || res.value.hasMore;
      if (res.value.total) total += res.value.total;
    } else {
      errors.push({ provider: targets[i].name, message: res.reason && res.reason.message });
    }
  });

  // If Arabic original produced nothing, try English variants individually (meaning-safe).
  if (items.length === 0 && variants.length > 1) {
    for (const v of variants.slice(1)) {
      const retry = await Promise.allSettled(
        targets.map((p) => p.search({ query: v, page, perPage, type: filters.type || 'all', timeoutMs }))
      );
      retry.forEach((res) => {
        if (res.status === 'fulfilled') {
          items = items.concat(res.value.items);
          hasMore = hasMore || res.value.hasMore;
          if (res.value.total) total += res.value.total;
        }
      });
      if (items.length) break;
    }
  }

  // Dedupe by title+dimensions, then filter and sort.
  const seen = new Set();
  items = items.filter((it) => {
    const k = normKey(it);
    if (seen.has(k)) return false;
    seen.add(k);
    return matchesFilters(it, filters);
  });
  items = sortItems(items, filters.sort || 'relevance');
  return { items, total, hasMore, errors, usedQueries: variants };
}
