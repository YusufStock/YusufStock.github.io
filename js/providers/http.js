// Shared fetch helper: timeout + JSON, works in browser and Node 18+.
export async function fetchJson(url, { timeoutMs = 12000, headers = {} } = {}) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers });
    if (!res.ok) {
      const err = new Error(`HTTP ${res.status}`);
      err.status = res.status;
      throw err;
    }
    return await res.json();
  } finally {
    clearTimeout(t);
  }
}

// License classification. commercial/modify: true | false | null (unknown -> never assume).
export function classifyLicense(code, url) {
  const c = (code || '').toLowerCase().trim();
  const map = {
    'cc0': { name: 'CC0 1.0', commercial: true, modify: true, attributionRequired: false },
    'cc0-1.0': { name: 'CC0 1.0', commercial: true, modify: true, attributionRequired: false },
    'pdm': { name: 'Public Domain Mark', commercial: true, modify: true, attributionRequired: false },
    'public domain': { name: 'Public Domain', commercial: true, modify: true, attributionRequired: false },
    'publicdomain': { name: 'Public Domain', commercial: true, modify: true, attributionRequired: false },
    'by': { name: 'CC BY', commercial: true, modify: true, attributionRequired: true },
    'by-sa': { name: 'CC BY-SA', commercial: true, modify: true, attributionRequired: true },
    'by-nd': { name: 'CC BY-ND', commercial: true, modify: false, attributionRequired: true },
    'by-nc': { name: 'CC BY-NC', commercial: false, modify: true, attributionRequired: true },
    'by-nc-sa': { name: 'CC BY-NC-SA', commercial: false, modify: true, attributionRequired: true },
    'by-nc-nd': { name: 'CC BY-NC-ND', commercial: false, modify: false, attributionRequired: true },
  };
  // Normalize variants like "CC BY 4.0", "CC BY-SA 3.0"
  const stripped = c.replace(/^cc\s+/, '').replace(/[\s-]?(1\.0|2\.0|2\.5|3\.0|4\.0)$/, '').trim();
  const hit = map[c] || map[stripped];
  if (hit) return { ...hit, code: stripped || c, url: url || null, known: true };
  return { name: code || 'Unspecified', code: c || null, url: url || null, known: false, commercial: null, modify: null, attributionRequired: null };
}
