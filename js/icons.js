// Inline SVG icons (stroke style, Lucide-inspired). No emoji fonts required.
// Each icon: 24x24 viewBox, stroke=currentColor — inherits theme colors.
const wrap = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;

const ICONS = {
  nature: '<path d="M3 20 9 7l4 6 3-7 5 14z"/><circle cx="17.5" cy="5.5" r="1.6"/>',
  technology: '<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  business: '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M9 8V6a3 3 0 0 1 6 0v2M3 13h18"/>',
  people: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.5-6 8-6s8 2 8 6"/>',
  food: '<path d="M6 3v7M3.5 3v4a2.5 2.5 0 0 0 5 0V3M6 13v8"/><path d="M17 3c-2 1-3 3.5-3 6v3h3v9"/>',
  architecture: '<rect x="5" y="3" width="14" height="18"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M3 21h18"/>',
  travel: '<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>',
  animals: '<circle cx="6.5" cy="9" r="1.5"/><circle cx="12" cy="6.5" r="1.5"/><circle cx="17.5" cy="9" r="1.5"/><path d="M12 11.5c-3 0-5.5 2.5-5.5 5 0 1.7 1.6 3 3.4 2.5 1.1-.3 3.1-.3 4.2 0 1.8.5 3.4-.8 3.4-2.5 0-2.5-2.5-5-5.5-5z"/>',
  education: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19a2 2 0 0 1 2-2h13"/>',
  healthcare: '<path d="M12 21C7 16.5 3 13 3 8.8A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 9 2.8c0 4.2-4 7.7-9 12.2z"/>',
  sports: '<circle cx="12" cy="12" r="9"/><path d="M12 3c3 2.5 3 15.5 0 18M3.5 9.5c4 2 13 2 17 0M3.5 14.5c4-2 13-2 17 0"/>',
  cars: '<path d="M4 16v-4l2.2-5.5A2 2 0 0 1 8 5.5h8a2 2 0 0 1 1.8 1L20 12v4"/><path d="M3 16h18"/><circle cx="7.5" cy="17" r="1.8"/><circle cx="16.5" cy="17" r="1.8"/>',
  abstract: '<circle cx="8" cy="8" r="4.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/>',
  religion: '<path d="M4 21v-7c0-4.5 4.5-5 8-10 3.5 5 8 5.5 8 10v7"/><path d="M2 21h20M12 4V1.5"/><path d="M10 21v-3a2 2 0 0 1 4 0v3"/>',
  cities: '<path d="M2 21h20"/><path d="M4 21V9l6-4v16"/><path d="M10 21v-8h6v8"/><path d="M16 21V7l4 2.5V21"/>',
  vaerial: '<circle cx="5" cy="5" r="2"/><circle cx="19" cy="5" r="2"/><rect x="9" y="9" width="6" height="5" rx="1.5"/><path d="M6 6.5 9.5 9M18 6.5 14.5 9M12 14v4M9 19h6"/>',
  vcinematic: '<rect x="3" y="9" width="18" height="11" rx="2"/><path d="M3.5 9 5 4.5l15.5 2.5L20 9.5"/><path d="M8 5.5 10.5 9M13 6.5 15.5 9.5"/>',
  vmotion: '<path d="M2 8c3-3.5 6-3.5 10 0s7 3.5 10 0"/><path d="M2 15c3-3.5 6-3.5 10 0s7 3.5 10 0"/>',
};
// Aliases: video categories reuse their image counterpart's icon
['vnature|nature', 'vbusiness|business', 'vtech|technology', 'vtravel|travel', 'vfood|food', 'vlifestyle|people', 'veducation|education', 'vsports|sports', 'vcity|cities'].forEach((pair) => {
  const [alias, base] = pair.split('|');
  ICONS[alias] = ICONS[base];
});

export function iconSvg(id) {
  const inner = ICONS[id] || ICONS.abstract;
  return wrap(inner);
}
