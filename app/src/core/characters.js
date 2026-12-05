// Ntoma characters are fully synthetic illustrations generated inside this
// project (see assets/characters/SOURCES.md). No real person's face is used,
// scraped, or trained on. Each character is a fictional customer model offered
// as the default, privacy-preserving way to see a design.
//
// The drawing parameters below are the single source of truth: the shipped SVG
// files are rendered from exactly these values by scripts/render-characters.mjs,
// so the picker and the generated files can never drift apart.

export const CHARACTERS = [
  { id: 'adjoa', name: 'Adjoa', skin: '#6b4226', hair: '#1d1410', hairstyle: 'wrap', outfit: '#7c4a2d', height: 'average', build: 'curvy' },
  { id: 'esi', name: 'Esi', skin: '#8d5a3b', hair: '#241a12', hairstyle: 'braids', outfit: '#3f5d4a', height: 'tall', build: 'slim' },
  { id: 'abena', name: 'Abena', skin: '#4a2c1a', hair: '#171008', hairstyle: 'afro', outfit: '#8a5a3c', height: 'average', build: 'full' },
  { id: 'akua', name: 'Akua', skin: '#a5714c', hair: '#2a1b12', hairstyle: 'locs', outfit: '#4a4a6a', height: 'average', build: 'athletic' },
  { id: 'ama', name: 'Ama', skin: '#5c3823', hair: '#20150e', hairstyle: 'wrap', outfit: '#6a4b6e', height: 'petite', build: 'slim' },
  { id: 'yara', name: 'Yara', skin: '#3c2415', hair: '#0f0a06', hairstyle: 'braids', outfit: '#7a3b3b', height: 'tall', build: 'curvy' },
  { id: 'serwaa', name: 'Serwaa', skin: '#9a6644', hair: '#26180f', hairstyle: 'bun', outfit: '#556b4f', height: 'average', build: 'average' },
  { id: 'kofi', name: 'Kofi', skin: '#6f4529', hair: '#191009', hairstyle: 'short', outfit: '#3b4e63', height: 'tall', build: 'athletic' },
];

export function characterById(id) {
  return CHARACTERS.find((c) => c.id === id) || null;
}

export function characterImagePath(id) {
  return `assets/characters/${id}.svg`;
}

// ---------------------------------------------------------------------------
// Original synthetic portrait renderer (used by the build script and tests).
// ---------------------------------------------------------------------------
const HEIGHTS = { petite: 0.94, average: 1, tall: 1.06 };
const BUILDS = {
  slim: { shoulder: 40, waist: 22, hip: 30 },
  athletic: { shoulder: 46, waist: 26, hip: 32 },
  average: { shoulder: 43, waist: 27, hip: 35 },
  curvy: { shoulder: 45, waist: 26, hip: 40 },
  full: { shoulder: 47, waist: 33, hip: 44 },
};

function hairShapes(style, hair, layer = 'front') {
  if (style === 'afro') {
    return layer === 'back'
      ? `<circle cx="150" cy="76" r="43" fill="${hair}"/><circle cx="121" cy="92" r="25" fill="${hair}"/><circle cx="179" cy="92" r="25" fill="${hair}"/>`
      : `<path d="M150 50 Q124 51 118 72 Q140 60 150 60 Q160 60 182 72 Q176 51 150 50Z" fill="${hair}"/>`;
  }
  if (layer === 'back') return '';
  switch (style) {
    case 'wrap':
      return `<path d="M150 46 Q112 50 108 84 Q106 104 118 112 Q112 74 150 66 Q188 74 182 112 Q194 104 192 84 Q188 50 150 46Z" fill="${hair}"/><path d="M108 84 Q120 62 150 58 Q180 62 192 84 Q196 66 176 54 Q150 40 124 54 Q104 66 108 84Z" fill="${hair}"/>`;
    case 'braids':
      return `<path d="M150 45 Q116 48 110 80 Q108 96 114 108 Q118 74 150 66 Q182 74 186 108 Q192 96 190 80 Q184 48 150 45Z" fill="${hair}"/>
        <path d="M118 92 Q104 140 112 186" stroke="${hair}" stroke-width="7" fill="none" stroke-linecap="round"/>
        <path d="M182 92 Q196 140 188 186" stroke="${hair}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    case 'locs':
      return `<path d="M150 44 Q114 48 110 82 Q108 98 114 110 Q118 74 150 66 Q182 74 186 110 Q192 98 190 82 Q186 48 150 44Z" fill="${hair}"/>
        <path d="M120 96 L114 168 M132 100 L128 174 M168 100 L172 174 M180 96 L186 168" stroke="${hair}" stroke-width="5" stroke-linecap="round"/>`;
    case 'bun':
      return `<circle cx="150" cy="42" r="18" fill="${hair}"/><path d="M150 46 Q114 50 110 84 Q108 100 116 110 Q118 74 150 66 Q182 74 184 110 Q192 100 190 84 Q186 50 150 46Z" fill="${hair}"/>`;
    case 'short':
    default:
      return `<path d="M150 45 Q118 48 112 78 Q110 92 118 100 Q122 70 150 64 Q178 70 182 100 Q190 92 188 78 Q182 48 150 45Z" fill="${hair}"/>`;
  }
}

export function renderCharacterSvg(c) {
  const build = BUILDS[c.build] || BUILDS.average;
  const scale = HEIGHTS[c.height] || 1;
  const cy = 148; // shoulder line
  const waistY = cy + 84;
  const hipY = waistY + 40;
  const hemY = Math.round(366 * scale); // midi-length dress hem
  const footY = Math.round(458 * scale);
  const armX = build.shoulder + 26;
  const legW = build.build === 'slim' ? 15 : 18;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 500" width="300" height="500" role="img" aria-label="Illustration of ${c.name}, a fictional Ntoma model">
  <defs>
    <linearGradient id="bg-${c.id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f8f2e8"/><stop offset="0.6" stop-color="#efe3d1"/><stop offset="1" stop-color="#dfcdb5"/>
    </linearGradient>
    <linearGradient id="dress-${c.id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${c.outfit}"/><stop offset="1" stop-color="${shade(c.outfit, -0.12)}"/>
    </linearGradient>
  </defs>
  <rect width="300" height="500" fill="url(#bg-${c.id})"/>
  <circle cx="252" cy="76" r="58" fill="#ffffff" opacity="0.28"/>
  <ellipse cx="150" cy="486" rx="92" ry="11" fill="#000" opacity="0.08"/>
  <!-- legs and feet, visible below the hem so the figure reads as full-body -->
  <path d="M${150 - legW - 4} ${hemY - 20} L${150 - legW} ${footY} L${150 - 4} ${footY} L${150 - 3} ${hemY - 20}Z" fill="${shade(c.skin, -0.06)}"/>
  <path d="M${150 + 3} ${hemY - 20} L${150 + 4} ${footY} L${150 + legW} ${footY} L${150 + legW + 4} ${hemY - 20}Z" fill="${shade(c.skin, -0.06)}"/>
  <ellipse cx="${150 - legW + 3}" cy="${footY + 3}" rx="15" ry="7" fill="#2f2620"/>
  <ellipse cx="${150 + legW - 3}" cy="${footY + 3}" rx="15" ry="7" fill="#2f2620"/>
  <!-- neck + head -->
  <path d="M140 108 h20 v26 q-10 8 -20 0 z" fill="${shade(c.skin, -0.08)}"/>
  ${hairShapes(c.hairstyle, c.hair, 'back')}
  <ellipse cx="150" cy="84" rx="30" ry="35" fill="${c.skin}"/>
  <ellipse cx="138" cy="92" rx="9" ry="6" fill="${shade(c.skin, 0.08)}" opacity="0.5"/>
  ${hairShapes(c.hairstyle, c.hair)}
  <!-- gentle, neutral facial features; deliberately not photoreal -->
  <ellipse cx="139" cy="83" rx="2.6" ry="3.2" fill="#241609"/><ellipse cx="161" cy="83" rx="2.6" ry="3.2" fill="#241609"/>
  <path d="M131 74 Q137 70 143 73" stroke="#241609" stroke-width="2" fill="none" stroke-linecap="round"/>
  <path d="M157 73 Q163 70 169 74" stroke="#241609" stroke-width="2" fill="none" stroke-linecap="round"/>
  <path d="M146 97 Q150 101 154 97" stroke="${shade(c.skin, -0.35)}" stroke-width="2" fill="none" stroke-linecap="round"/>
  <!-- arms behind the dress -->
  <path d="M${150 - build.shoulder + 4} ${cy + 16} Q${150 - armX - 4} ${cy + 60} ${150 - armX} ${cy + 110} L${150 - armX + 13} ${cy + 112} Q${150 - armX + 12} ${cy + 62} ${150 - build.shoulder + 18} ${cy + 26}Z" fill="${shade(c.skin, -0.06)}"/>
  <path d="M${150 + build.shoulder - 4} ${cy + 16} Q${150 + armX + 4} ${cy + 60} ${150 + armX} ${cy + 110} L${150 + armX - 13} ${cy + 112} Q${150 + armX - 12} ${cy + 62} ${150 + build.shoulder - 18} ${cy + 26}Z" fill="${shade(c.skin, -0.06)}"/>
  <circle cx="${150 - armX + 6}" cy="${cy + 118}" r="9" fill="${c.skin}"/>
  <circle cx="${150 + armX - 6}" cy="${cy + 118}" r="9" fill="${c.skin}"/>
  <!-- dress: shoulders, fitted waist, curving hem -->
  <path d="M150 ${cy - 6}
    Q${150 - build.shoulder} ${cy} ${150 - build.shoulder - 2} ${cy + 20}
    L${150 - build.waist - 2} ${waistY}
    Q${150 - build.hip - 4} ${hipY} ${150 - build.hip - 8} ${hemY - 12}
    Q150 ${hemY + 8} ${150 + build.hip + 8} ${hemY - 12}
    Q${150 + build.hip + 4} ${hipY} ${150 + build.waist + 2} ${waistY}
    L${150 + build.shoulder + 2} ${cy + 20}
    Q${150 + build.shoulder} ${cy} 150 ${cy - 6}Z" fill="url(#dress-${c.id})"/>
  <!-- short sleeves over the arms -->
  <path d="M${150 - build.shoulder + 2} ${cy} Q${150 - build.shoulder - 14} ${cy + 14} ${150 - build.shoulder - 10} ${cy + 40} L${150 - build.shoulder + 14} ${cy + 44} Q${150 - build.shoulder + 8} ${cy + 14} ${150 - build.shoulder + 14} ${cy + 4}Z" fill="${shade(c.outfit, 0.06)}"/>
  <path d="M${150 + build.shoulder - 2} ${cy} Q${150 + build.shoulder + 14} ${cy + 14} ${150 + build.shoulder + 10} ${cy + 40} L${150 + build.shoulder - 14} ${cy + 44} Q${150 + build.shoulder - 8} ${cy + 14} ${150 + build.shoulder - 14} ${cy + 4}Z" fill="${shade(c.outfit, 0.06)}"/>
  <!-- cloth folds and a waist tie: keeps the illustration from looking flat -->
  <path d="M${150 - build.waist} ${waistY + 6} Q150 ${waistY + 16} ${150 + build.waist} ${waistY + 6}" stroke="#00000022" stroke-width="3" fill="none"/>
  <rect x="${150 - build.waist - 4}" y="${waistY - 6}" width="${(build.waist + 4) * 2}" height="9" rx="4.5" fill="#00000018"/>
  <path d="M${150 - 26} ${waistY + 30} Q${150 - 18} ${hemY - 30} ${150 - 30} ${hemY - 4}" stroke="#ffffff26" stroke-width="3" fill="none"/>
  <path d="M${150 + 22} ${waistY + 26} Q${150 + 16} ${hemY - 34} ${150 + 26} ${hemY - 8}" stroke="#00000018" stroke-width="3" fill="none"/>
</svg>`;
}

/** Lighten (positive) or darken (negative) a #rrggbb colour by a ratio. */
export function shade(hex, ratio) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex));
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const target = ratio >= 0 ? 255 : 0;
    return Math.round(v + (target - v) * Math.abs(ratio));
  });
  return `#${ch.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}
