import { t } from './i18n.js';

export function escapeHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function fmtBytes(n) {
  if (!n) return null;
  const u = ['B', 'KB', 'MB', 'GB'];
  let i = 0; let v = n;
  while (v >= 1024 && i < u.length - 1) { v /= 1024; i += 1; }
  return `${v.toFixed(v >= 10 ? 0 : 1)} ${u[i]}`;
}

export function fmtDuration(s) {
  if (!s) return null;
  const m = Math.floor(s / 60); const sec = Math.floor(s % 60);
  return `${m}:${String(sec).padStart(2, '0')}`;
}

export function licenseBadge(it, lang) {
  const L = it.license || {};
  const cls = !L.known ? 'lic-unknown' : (L.code === 'cc0' || L.code === 'pdm' || /public domain/i.test(L.name || '')) ? 'lic-free' : (L.commercial === false) ? 'lic-nc' : 'lic-cc';
  return `<span class="lic-badge ${cls}" title="${!L.known ? escapeHtml(t(lang, 'licUnavailable')) : ''}">${escapeHtml(L.name || t(lang, 'unknown'))}</span>`;
}

export function cardHtml(it, lang) {
  const isVideo = it.type === 'video';
  const dur = isVideo && it.duration ? `<span class="card-dur">${fmtDuration(it.duration)}</span>` : '';
  const res = !isVideo && it.width && it.height ? `<span class="card-dur">${it.width}×${it.height}</span>` : '';
  const play = isVideo ? '<span class="card-play" aria-hidden="true">▶</span>' : '';
  return `
  <article class="card" data-id="${escapeHtml(it.id)}" tabindex="0" role="button" aria-label="${escapeHtml(it.title)}">
    <div class="card-media">
      <img loading="lazy" src="${escapeHtml(it.thumb || it.full)}" alt="${escapeHtml(it.title)}" />
      ${play}${dur}${res}
    </div>
    <div class="card-meta">
      <h3 class="card-title">${escapeHtml(it.title)}</h3>
      <div class="card-sub">
        <span class="card-provider">${escapeHtml(it.provider)}</span>
        ${licenseBadge(it, lang)}
      </div>
    </div>
  </article>`;
}

function boolLabel(v, lang) {
  if (v === true) return t(lang, 'allowed');
  if (v === false) return t(lang, 'notAllowed');
  return t(lang, 'unknown');
}

export function modalHtml(it, lang) {
  const isVideo = it.type === 'video';
  const preview = isVideo
    ? `<video controls preload="metadata" poster="${escapeHtml(it.thumb || '')}" src="${escapeHtml(it.playUrl || it.full)}"></video><p class="muted video-note" hidden>${lang === 'ar' ? 'تعذّر تشغيل هذا الفيديو داخل المتصفح (صيغة غير مدعومة). افتح المصدر الأصلي لمشاهدته أو تحميله.' : 'This video cannot play in your browser (unsupported format). Open the original source to watch or download it.'}</p>`
    : `<img src="${escapeHtml(it.full || it.thumb)}" alt="${escapeHtml(it.title)}" />`;
  const dims = it.width && it.height ? `${it.width} × ${it.height}` : null;
  const rows = [
    [t(lang, 'provider'), escapeHtml(it.provider)],
    dims && [t(lang, 'dimensions'), dims],
    it.duration && [t(lang, 'duration'), fmtDuration(it.duration)],
    it.filesize && [t(lang, 'filesize'), fmtBytes(it.filesize)],
    it.creator && [t(lang, 'creator'), it.creatorUrl ? `<a href="${escapeHtml(it.creatorUrl)}" target="_blank" rel="noopener">${escapeHtml(it.creator)}</a>` : escapeHtml(it.creator)],
    it.date && [t(lang, 'date'), escapeHtml(String(it.date).slice(0, 10))],
  ].filter(Boolean).map(([k, v]) => `<div class="drow"><dt>${k}</dt><dd>${v}</dd></div>`).join('');

  const L = it.license || {};
  const licRows = [
    [t(lang, 'licenseInfo'), `${licenseBadge(it, lang)}${L.url ? ` <a href="${escapeHtml(L.url)}" target="_blank" rel="noopener">↗</a>` : ''}`],
    [t(lang, 'commercialUse'), boolLabel(L.commercial, lang)],
    [t(lang, 'modification'), boolLabel(L.modify, lang)],
    [t(lang, 'attribution'), L.attributionRequired === true ? t(lang, 'attributionRequired') : L.attributionRequired === false ? t(lang, 'attributionNotRequired') : t(lang, 'unknown')],
  ].map(([k, v]) => `<div class="drow"><dt>${k}</dt><dd>${v}</dd></div>`).join('');

  const attributionText = it.attribution || [it.title, it.creator && `${t(lang, 'creator')}: ${it.creator}`, L.name, it.sourcePageUrl].filter(Boolean).join(' — ');

  return `
  <div class="modal-grid">
    <div class="modal-preview">${preview}</div>
    <div class="modal-info">
      <h2>${escapeHtml(it.title)}</h2>
      <dl class="dlist">${rows}</dl>
      <h3>${t(lang, 'licenseInfo')}</h3>
      <dl class="dlist">${licRows}</dl>
      <p class="disclaimer">${t(lang, 'licenseDisclaimer')}</p>
      <div class="attribution-box">
        <code id="attribution-text">${escapeHtml(attributionText)}</code>
        <button class="btn btn-ghost" id="copy-attribution">${t(lang, 'copyAttribution')}</button>
      </div>
      <div class="modal-actions">
        <a class="btn btn-primary" href="${escapeHtml(it.downloadUrl)}" download target="_blank" rel="noopener">${t(lang, 'download')}</a>
        <a class="btn btn-ghost" href="${escapeHtml(it.sourcePageUrl)}" target="_blank" rel="noopener">${t(lang, 'openSource')} ↗</a>
      </div>
      <p class="disclaimer">${t(lang, 'downloadNote')}</p>
    </div>
  </div>`;
}
