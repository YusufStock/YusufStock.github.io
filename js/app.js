import { CONFIG } from './config.js';
import { getLang, setLang, t } from './i18n.js';
import { searchAll, ACTIVE, AWAITING_KEYS } from './search.js';
import { wikimedia } from './providers/wikimedia.js';
import { internetArchive } from './providers/archive.js';
import { cardHtml, modalHtml, escapeHtml } from './ui.js';
import { iconSvg } from './icons.js';

const state = {
  lang: getLang(),
  theme: localStorage.getItem(CONFIG.themeKey) || 'light',
  query: '', type: 'all', page: 1, items: [], hasMore: false,
  filters: { type: 'all', provider: 'all', orientation: 'any', license: 'any', sort: 'relevance', duration: 'any', resolution: 'any' },
  searching: false,
};
const byId = new Map();
const $ = (sel) => document.querySelector(sel);

/* ---------- i18n / theme ---------- */
function applyLang() {
  document.documentElement.lang = state.lang;
  document.documentElement.dir = t(state.lang, 'dir');
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(state.lang, el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-ph]').forEach((el) => { el.placeholder = t(state.lang, el.dataset.i18nPh); });
  $('#lang-toggle').textContent = t(state.lang, 'langName');
  renderCategories();
  renderProviderBar();
}
function applyTheme() {
  document.documentElement.dataset.theme = state.theme;
  $('#theme-toggle').textContent = state.theme === 'dark' ? '☀' : '☾';
  $('#theme-toggle').title = t(state.lang, state.theme === 'dark' ? 'lightMode' : 'darkMode');
}

/* ---------- home ---------- */
function renderCategories() {
  const mk = (cats, type) => cats.map((c) =>
    `<button class="chip cat-chip" data-q="${escapeHtml(c.q)}">${iconSvg(c.id)} ${escapeHtml(state.lang === 'ar' ? c.ar : c.en)}</button>`).join('');
  $('#image-cats').innerHTML = mk(CONFIG.categories.image, 'image');
  $('#video-cats').innerHTML = mk(CONFIG.categories.video, 'video');
}
function renderProviderBar() {
  const active = ACTIVE.map((p) => `<span class="provider-pill ok">${p.name} <small>${t(state.lang, 'providerNote')}</small></span>`).join('');
  $('#provider-pills').innerHTML = active;
  if (AWAITING_KEYS.length) {
    $('#awaiting-note').textContent = t(state.lang, 'awaitingKeys');
  }
}
function renderRecent() {
  const recent = JSON.parse(localStorage.getItem(CONFIG.recentSearchesKey) || '[]');
  const box = $('#recent-searches');
  if (!recent.length) { box.innerHTML = ''; box.hidden = true; return; }
  box.hidden = false;
  box.innerHTML = `<span class="recent-label">${t(state.lang, 'recentSearches')}</span>` +
    recent.map((q) => `<button class="chip recent-chip" data-q="${escapeHtml(q)}">${escapeHtml(q)}</button>`).join('') +
    `<button class="chip chip-clear" id="clear-recent">${t(state.lang, 'clear')}</button>`;
}
function pushRecent(q) {
  let recent = JSON.parse(localStorage.getItem(CONFIG.recentSearchesKey) || '[]');
  recent = [q, ...recent.filter((x) => x !== q)].slice(0, 8);
  localStorage.setItem(CONFIG.recentSearchesKey, JSON.stringify(recent));
}

/* ---------- routing ---------- */
function route() {
  const hash = location.hash || '#/';
  const m = hash.match(/^#\/search\?(.*)$/);
  if (m) {
    const p = new URLSearchParams(m[1]);
    state.query = p.get('q') || '';
    state.filters.type = p.get('type') || 'all';
    $('#search-input').value = state.query;
    const ri = $('#search-input-results'); if (ri) ri.value = state.query;
    syncTypeTabs();
    showView('results');
    if (state.query) { runSearch(true); } else { runBrowse(); }
  } else {
    showView('home');
    renderRecent();
    loadFeatured();
  }
}

let featuredLoaded = false;
async function loadFeatured() {
  if (featuredLoaded) return;
  featuredLoaded = true;
  const fi = $('#featured-images');
  const fv = $('#featured-videos');
  try {
    const r = await wikimedia.featured({ perPage: 10 });
    r.items.forEach((it) => byId.set(it.id, it));
    fi.innerHTML = r.items.map((it) => cardHtml(it, state.lang)).join('');
  } catch { fi.innerHTML = ''; }
  try {
    const r = await internetArchive.featured({ perPage: 8 });
    r.items.forEach((it) => byId.set(it.id, it));
    fv.innerHTML = r.items.map((it) => cardHtml(it, state.lang)).join('');
  } catch { fv.innerHTML = ''; }
}

// Browse mode: empty query shows featured/live content instead of an empty result.
async function runBrowse() {
  const grid = $('#results-grid');
  const status = $('#results-status');
  grid.innerHTML = '';
  status.innerHTML = `<div class="loading"><span class="spinner"></span>${t(state.lang, 'loading')}</div>`;
  $('#load-more').hidden = true;
  const wantsVideo = state.filters.type === 'video';
  const wantsImage = state.filters.type === 'image';
  let items = [];
  const errors = [];
  if (!wantsVideo) {
    try { items = items.concat((await wikimedia.featured({ perPage: 12 })).items); }
    catch (e) { errors.push('Wikimedia Commons'); }
  }
  if (!wantsImage) {
    try { items = items.concat((await internetArchive.featured({ perPage: 10 })).items); }
    catch (e) { errors.push('Internet Archive'); }
  }
  items.forEach((it) => byId.set(it.id, it));
  state.items = items;
  grid.innerHTML = items.map((it) => cardHtml(it, state.lang)).join('');
  const errNote = errors.length ? ` <span class="warn">(${t(state.lang, 'providerError')}: ${errors.join(', ')})</span>` : '';
  status.innerHTML = `<span>${escapeHtml(t(state.lang, 'featured'))} — ${items.length} ${t(state.lang, 'results')}</span>${errNote}`;
}
function showView(v) {
  $('#view-home').hidden = v !== 'home';
  $('#view-results').hidden = v !== 'results';
}
function goSearch(q, type) {
  if (!q.trim()) return;
  location.hash = `#/search?q=${encodeURIComponent(q.trim())}&type=${type || state.filters.type}`;
}

/* ---------- search ---------- */
async function runSearch(reset) {
  if (state.searching) return;
  state.searching = true;
  if (reset) { state.page = 1; state.items = []; byId.clear(); }
  const grid = $('#results-grid');
  const status = $('#results-status');
  if (reset) {
    grid.innerHTML = Array.from({ length: 8 }, () => '<div class="card skeleton"><div class="sk-media"></div><div class="sk-line"></div><div class="sk-line short"></div></div>').join('');
    status.innerHTML = `<div class="loading"><span class="spinner"></span>${t(state.lang, 'loading')}</div>`;
  }
  try {
    const r = await searchAll({ query: state.query, page: state.page, filters: state.filters });
    state.hasMore = r.hasMore;
    r.items.forEach((it) => byId.set(it.id, it));
    state.items = state.items.concat(r.items);
    if (reset) grid.innerHTML = '';
    grid.insertAdjacentHTML('beforeend', r.items.map((it) => cardHtml(it, state.lang)).join(''));
    const errNote = r.errors.length ? ` <span class="warn">(${t(state.lang, 'providerError')}: ${escapeHtml(r.errors.map((e) => e.provider).join(', '))})</span>` : '';
    status.innerHTML = state.items.length
      ? `<span>${state.items.length}${r.total ? ` / ${r.total}` : ''} ${t(state.lang, 'results')}</span>${errNote}`
      : `<span>${t(state.lang, 'noResults')}</span>${errNote}`;
    $('#load-more').hidden = !state.hasMore;
    if (reset && state.items.length) pushRecent(state.query);
  } catch (e) {
    status.innerHTML = `<span class="warn">${t(state.lang, 'errorGeneric')}</span>`;
  } finally {
    state.searching = false;
  }
}

/* ---------- filters ---------- */
function syncTypeTabs() {
  document.querySelectorAll('.type-tab').forEach((el) => el.classList.toggle('active', el.dataset.type === state.filters.type));
}
function buildFilters() {
  const providers = ['all', ...ACTIVE.map((p) => p.name)];
  $('#filter-provider').innerHTML = providers.map((p) =>
    `<option value="${escapeHtml(p)}" ${state.filters.provider === p ? 'selected' : ''}>${p === 'all' ? t(state.lang, 'allProviders') : escapeHtml(p)}</option>`).join('');
}
function applyFilterUI() {
  $('#filter-orientation').value = state.filters.orientation;
  $('#filter-license').value = state.filters.license;
  $('#filter-sort').value = state.filters.sort;
  $('#filter-provider').value = state.filters.provider;
  $('#filter-duration').value = state.filters.duration;
  $('#filter-resolution').value = state.filters.resolution;
  syncTypeTabs();
}

/* ---------- modal ---------- */
function openModal(it) {
  $('#modal-body').innerHTML = modalHtml(it, state.lang);
  const vid = $('#modal-body video');
  if (vid) vid.addEventListener('error', () => { const n = $('#modal-body .video-note'); if (n) n.hidden = false; }, { once: true });
  $('#modal').showModal();
  const copyBtn = $('#copy-attribution');
  if (copyBtn) copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText($('#attribution-text').textContent);
      copyBtn.textContent = t(state.lang, 'copied');
    } catch { /* clipboard unavailable */ }
  });
}

/* ---------- events ---------- */
function bind() {
  $('#search-form').addEventListener('submit', (e) => { e.preventDefault(); goSearch($('#search-input').value); });
  $('#search-form-results').addEventListener('submit', (e) => { e.preventDefault(); goSearch($('#search-input-results').value); });
  document.body.addEventListener('click', (e) => {
    const chip = e.target.closest('.cat-chip, .recent-chip, .suggest-chip');
    if (chip) { goSearch(chip.dataset.q); return; }
    if (e.target.closest('#clear-recent')) { localStorage.removeItem(CONFIG.recentSearchesKey); renderRecent(); return; }
    const tab = e.target.closest('.type-tab');
    if (tab) { state.filters.type = tab.dataset.type; goSearch(state.query || $('#search-input').value, tab.dataset.type); return; }
    const card = e.target.closest('.card');
    if (card) { const it = byId.get(card.dataset.id); if (it) openModal(it); }
  });
  document.body.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const card = e.target.closest && e.target.closest('.card');
      if (card) { const it = byId.get(card.dataset.id); if (it) openModal(it); }
    }
  });
  $('#lang-toggle').addEventListener('click', () => { state.lang = state.lang === 'ar' ? 'en' : 'ar'; setLang(state.lang); applyLang(); if (!$('#view-results').hidden) { $('#results-grid').innerHTML = ''; state.items = []; byId.clear(); if (state.query) runSearch(true); else runBrowse(); } });
  $('#theme-toggle').addEventListener('click', () => { state.theme = state.theme === 'dark' ? 'light' : 'dark'; localStorage.setItem(CONFIG.themeKey, state.theme); applyTheme(); });
  $('#load-more').addEventListener('click', () => { state.page += 1; runSearch(false); });
  ['orientation', 'license', 'sort', 'provider', 'duration', 'resolution'].forEach((k) => {
    $(`#filter-${k}`).addEventListener('change', (e) => { state.filters[k] = e.target.value; runSearch(true); });
  });
  $('#modal-close').addEventListener('click', () => $('#modal').close());
  $('#modal').addEventListener('click', (e) => { if (e.target === e.currentTarget) e.currentTarget.close(); });
  window.addEventListener('hashchange', route);
}

/* ---------- init ---------- */
function init() {
  // URL overrides (also used for shareable themed links and testing)
  const qp = new URLSearchParams(location.search);
  if (qp.get('theme') === 'dark' || qp.get('theme') === 'light') state.theme = qp.get('theme');
  if (qp.get('lang') === 'ar' || qp.get('lang') === 'en') state.lang = qp.get('lang');
  buildFilters();
  applyLang();
  applyTheme();
  applyFilterUI();
  bind();
  route();
}
document.addEventListener('DOMContentLoaded', init);
