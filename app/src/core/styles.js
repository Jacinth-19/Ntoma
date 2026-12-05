// Ghana-inspired style collection. The *geometry* of each illustration is
// original line art drawn for Ntoma; the accent colours are generic woven-cloth
// inspired tones, not scanned or copied textile designs.
//
// `shape` ids are stable forever (they are persisted in saved designs).

export const GARMENT_SHAPES = {
  kaba: 'M65 30 L48 38 L38 63 L52 68 L57 54 L57 92 L93 92 L93 54 L98 68 L112 63 L102 38 L85 30 Q75 42 65 30 M60 96 L90 96 L98 165 L52 165 Z',
  dress: 'M65 30 L48 38 L38 63 L52 68 L57 54 L55 165 L95 165 L93 54 L98 68 L112 63 L102 38 L85 30 Q75 42 65 30 Z',
  flare: 'M65 30 L48 38 L38 63 L52 68 L57 54 L58 90 L37 165 L113 165 L92 90 L93 54 L98 68 L112 63 L102 38 L85 30 Q75 42 65 30 Z',
  shirt: 'M65 30 L48 38 L38 63 L52 68 L57 54 L57 112 L93 112 L93 54 L98 68 L112 63 L102 38 L85 30 Q75 42 65 30 Z',
  pants: 'M56 31 L94 31 L100 165 L80 165 L75 76 L70 165 L50 165 Z',
  set: 'M65 25 L48 33 L38 58 L52 63 L57 49 L57 75 L93 75 L93 49 L98 63 L112 58 L102 33 L85 25 Q75 37 65 25 M56 82 L94 82 L100 165 L80 165 L75 110 L70 165 L50 165 Z',
  kaftan: 'M65 28 L46 36 L34 62 L49 68 L56 52 L52 165 L98 165 L94 52 L101 68 L116 62 L104 36 L85 28 Q75 40 65 28 Z',
};

// Accent palettes inspired by commonly used Ghanaian cloth colour families.
// Used only to tint original line art.
export const ACCENTS = {
  clay: ['#ead7c0', '#a66d46', '#f4d8a4'],
  sage: ['#e3e9dc', '#5f7351', '#efe4c8'],
  sand: ['#eadfcb', '#9b7b4a', '#f6e8c8'],
  indigo: ['#dde4e6', '#26415a', '#e9c98f'],
  kenteGold: ['#efe3c4', '#b8860b', '#1f5c3a'],
  slate: ['#deded0', '#4b5b52', '#e8d7a8'],
};

/**
 * The 14 styles. `tags` drive occasion filtering; `search` holds extra words
 * people actually type (twist, ankara, boubou...). Keep ids stable.
 */
export const STYLES = [
  { id: 'kaba-slit', name: 'Kaba and slit', blurb: 'A timeless Ghanaian classic: fitted blouse with a long wrap skirt.', shape: 'kaba', accent: 'clay', tags: ['Traditional', 'Bridal', 'Church', 'Occasion'], search: 'kaba slit blouse skirt ankara traditional' },
  { id: 'straight-dress', name: 'Straight dress', blurb: 'Simple and elegant, easy to dress up or down.', shape: 'dress', accent: 'sage', tags: ['Everyday', 'Church', 'Work'], search: 'straight shift sheath office' },
  { id: 'flared-dress', name: 'Flared dress', blurb: 'A little extra movement in the skirt.', shape: 'flare', accent: 'sand', tags: ['Everyday', 'Church', 'Occasion'], search: 'flare a line swing' },
  { id: 'classic-shirt', name: 'Classic shirt', blurb: 'A versatile favourite in your own fabric.', shape: 'shirt', accent: 'slate', tags: ['Work', 'Everyday'], search: 'shirt blouse top button up' },
  { id: 'tailored-trousers', name: 'Tailored trousers', blurb: 'A polished everyday look.', shape: 'pants', accent: 'indigo', tags: ['Work', 'Everyday'], search: 'trousers pants palazzo wide leg' },
  { id: 'two-piece', name: 'Two-piece set', blurb: 'Coordinated top and bottom, made to stand out.', shape: 'set', accent: 'kenteGold', tags: ['Occasion', 'Church', 'Work'], search: 'two piece co ord set matching' },
  { id: 'kaftan', name: 'Kaftan', blurb: 'Flowing and relaxed, beautiful in soft fabric.', shape: 'kaftan', accent: 'sand', tags: ['Everyday', 'Occasion'], search: 'kaftan boubou bubu flowing loose' },
  { id: 'smock-inspired', name: 'Smock-inspired look', blurb: 'Inspired by northern Ghanaian hand-woven cloth and smock silhouettes.', shape: 'shirt', accent: 'sage', tags: ['Everyday', 'Work', 'Occasion'], search: 'smock fugu batakari northern weaving' },
  { id: 'evening-gown', name: 'Evening gown', blurb: 'A dramatic floor-length silhouette for special nights.', shape: 'flare', accent: 'indigo', tags: ['Bridal', 'Occasion'], search: 'gown evening formal red carpet' },
  { id: 'matching-set', name: 'Matching set', blurb: 'Top and bottom cut from the same cloth, worn as a set.', shape: 'set', accent: 'clay', tags: ['Everyday', 'Occasion'], search: 'matching set two piece' },
  { id: 'agbada-inspired', name: 'Agbada-inspired outfit', blurb: 'A flowing, layered formal look.', shape: 'kaftan', accent: 'kenteGold', tags: ['Bridal', 'Occasion'], search: 'agbada boubou layered grand' },
  { id: 'wrap-skirt-set', name: 'Wrap skirt set', blurb: 'A coordinated blouse and wrap skirt.', shape: 'set', accent: 'slate', tags: ['Church', 'Occasion', 'Everyday'], search: 'wrap skirt blouse ankara' },
  { id: 'a-line-gown', name: 'A-line gown', blurb: 'A gently flared silhouette for celebrations.', shape: 'flare', accent: 'sage', tags: ['Bridal', 'Occasion', 'Church'], search: 'a line gown celebration' },
  { id: 'long-shirt', name: 'Traditional long shirt', blurb: 'A long relaxed shirt inspired by local tailoring.', shape: 'shirt', accent: 'clay', tags: ['Work', 'Everyday'], search: 'long shirt tunic dashiki' },
];

export const OCCASIONS = ['All', 'Traditional', 'Bridal', 'Church', 'Work', 'Occasion', 'Everyday'];
export const SLEEVES = ['Short sleeves', 'Long sleeves', 'Sleeveless', 'Puff sleeves', 'Bell sleeves', 'Cap sleeves', 'Off-shoulder'];
export const NECKLINES = ['Round neck', 'V-neck', 'Collared', 'Sweetheart', 'Square', 'High neck', 'One-shoulder'];
export const LENGTHS = ['Mini', 'Knee-length', 'Midi', 'Floor-length'];
export const SILHOUETTES = ['Fitted', 'Loose', 'A-line', 'Mermaid', 'Flared'];
export const TOPS = ['Classic top', 'Kaba', 'Blouse', 'Peplum top', 'Shirt'];
export const BOTTOMS = ['Straight skirt', 'Flared skirt', 'Slit skirt', 'Trousers', 'Wide-leg trousers'];
export const DETAILS = ['Pockets', 'Buttons', 'Zip', 'Belt', 'Pleats', 'Slit', 'Embroidery', 'Frills'];
export const FABRIC_USES = ['Top', 'Skirt or trousers', 'Sleeves', 'Border or trim', 'Whole outfit'];
export const VIEWS = ['Front', 'Side', 'Back', 'Detail', 'Mannequin'];

export function styleById(id) {
  return STYLES.find((s) => s.id === id) || STYLES[0];
}

export function styleIndex(id) {
  const i = STYLES.findIndex((s) => s.id === id);
  return i < 0 ? 0 : i;
}

// Bounded cache for generated style art. Declared before use so the module
// reads top-down; 256 entries is far more than the 14 styles need.
const ART_CACHE = new Map();
const ART_CACHE_MAX = 256;

/**
 * Original SVG line art for a style. `variant` lets callers tint it (e.g. with
 * an extracted fabric colour) without reloading assets.
 */
export function styleArt(style, { accent, fabricColors } = {}) {
  const s = typeof style === 'string' ? styleById(style) : style;
  const palette = ACCENTS[s.accent] || ACCENTS.clay;
  const bg = fabricColors?.[0] || palette[0];
  const fg = fabricColors?.[1] || palette[1];
  const line = fabricColors?.[2] || palette[2];

  // Deterministic id and a small cache. The previous version put Math.random()
  // in the pattern id, which meant (a) identical art produced different markup
  // on every render, so keyed diffing could never see "unchanged", and (b) the
  // same 14 SVGs were rebuilt and re-parsed on every navigation. A cache keyed
  // on the exact inputs makes repeat renders free and keeps the markup stable.
  const cacheKey = `${s.id}|${bg}|${fg}|${line}`;
  const hit = ART_CACHE.get(cacheKey);
  if (hit) return hit;

  const patternId = `pat-${s.id}`;
  const path = GARMENT_SHAPES[s.shape] || GARMENT_SHAPES.dress;
  const svg = `<svg viewBox="0 0 150 190" role="img" aria-label="Illustration of a ${s.name}"><defs>
    <pattern id="${patternId}" width="12" height="12" patternUnits="userSpaceOnUse">
      <rect width="12" height="12" fill="${fg}"/>
      <path d="M0 6L6 0L12 6L6 12Z" fill="none" stroke="${line}" stroke-width="1"/>
      <circle cx="6" cy="6" r="1.4" fill="${line}"/>
    </pattern></defs>
    <rect width="150" height="190" fill="${bg}"/>
    <path d="${path}" fill="url(#${patternId})" stroke="${fg}" stroke-width="1.5"/>
  </svg>`;
  if (ART_CACHE.size >= ART_CACHE_MAX) ART_CACHE.clear();
  ART_CACHE.set(cacheKey, svg);
  return svg;
}


