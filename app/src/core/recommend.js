// Transparent, rule-based style suggestions.
//
// Deliberately not "AI": no image analysis, no fabric-yield estimate, and every
// suggestion carries the reasons that produced it. The weights are readable so
// they can be reviewed and changed without guesswork.
//
// Indexes refer to STYLES in core/styles.js:
//  0 kaba-slit  1 straight-dress  2 flared-dress  3 classic-shirt
//  4 tailored-trousers  5 two-piece  6 kaftan  7 smock-inspired
//  8 evening-gown  9 matching-set  10 agbada-inspired  11 wrap-skirt-set
// 12 a-line-gown  13 long-shirt

export const OCCASION_OPTIONS = ['Everyday', 'Work', 'Church', 'Wedding', 'Engagement', 'Party'];
export const FABRIC_OPTIONS = ['Not sure', 'Wax print / cotton', 'Kente / woven', 'Lace', 'Stretch fabric', 'Lightweight flowing fabric'];
export const STRETCH_OPTIONS = ['Not sure', 'No stretch', 'Some stretch'];
export const FIT_OPTIONS = ['Regular', 'Loose', 'Fitted'];
export const GARMENT_OPTIONS = ['Any', 'Dress', 'Two-piece', 'Shirt or trousers', 'Flowing outfit'];
export const SLEEVE_OPTIONS = ['Short sleeves', 'Long sleeves', 'Sleeveless', 'Puff sleeves', 'Bell sleeves', 'Cap sleeves', 'Off-shoulder'];

const RULES = [
  { when: (a) => a.garment === 'Dress', add: [[1, 5], [2, 5], [8, 5], [12, 5]], reason: 'Matches your dress preference' },
  { when: (a) => a.garment === 'Two-piece', add: [[0, 5], [5, 5], [9, 5], [11, 5]], reason: 'Matches your two-piece preference' },
  { when: (a) => a.garment === 'Shirt or trousers', add: [[3, 5], [4, 5], [13, 5]], reason: 'Matches your shirt or trousers preference' },
  { when: (a) => a.garment === 'Flowing outfit', add: [[6, 5], [7, 5], [10, 5]], reason: 'Matches your preference for a flowing outfit' },

  { when: (a) => ['Wedding', 'Engagement', 'Party'].includes(a.occasion), add: [[0, 2], [8, 2], [10, 2], [12, 2]], reason: 'A celebration style' },
  { when: (a) => ['Work', 'Everyday'].includes(a.occasion), add: [[1, 2], [3, 2], [4, 2], [6, 2], [9, 2], [13, 2]], reason: 'A versatile style for {occasion}' },
  { when: (a) => a.occasion === 'Church', add: [[0, 2], [1, 2], [2, 2], [11, 2]], reason: 'An option for church' },

  { when: (a) => a.fit === 'Loose', add: [[6, 3], [7, 3], [10, 3], [13, 3]], reason: 'Has a relaxed silhouette' },
  { when: (a) => a.fit === 'Fitted', add: [[0, 2], [1, 2], [8, 2], [11, 2]], reason: 'Can be tailored with a fitted silhouette' },
  { when: (a) => a.fit === 'Regular', add: [[1, 1], [3, 1], [5, 1], [9, 1]], reason: 'Can be tailored to a regular fit' },

  { when: (a) => a.fabric === 'Wax print / cotton', add: [[0, 2], [1, 2], [3, 2], [5, 2], [9, 2], [11, 2]], reason: 'Often considered for wax-print or cotton-inspired designs' },
  { when: (a) => a.fabric === 'Lightweight flowing fabric', add: [[2, 2], [6, 2], [8, 2], [12, 2]], reason: 'A flowing design idea to discuss with your tailor' },
  { when: (a) => a.fabric === 'Kente / woven', add: [[0, 1], [3, 1], [9, 1], [10, 1]], reason: 'A woven-fabric style idea' },
  { when: (a) => a.fabric === 'Lace', add: [[0, 1], [8, 1], [12, 1]], reason: 'A lace occasion-wear idea' },
  { when: (a) => a.fabric === 'Stretch fabric', add: [[1, 1], [5, 1]], reason: 'A style idea for stretch fabric' },
];

export const TAILOR_CAVEATS = {
  noStretchFitted: 'Ask your tailor about ease for non-stretch fabric',
};

/**
 * @param {object} answers {occasion,fabric,stretch,fit,garment}
 * @returns {{i:number, score:number, reasons:string[]}[]} top 3, stable order
 */
export function recommendStyles(answers, styleCount = 14) {
  const a = {
    occasion: 'Everyday',
    fabric: 'Not sure',
    stretch: 'Not sure',
    fit: 'Regular',
    garment: 'Any',
    ...answers,
  };
  const weights = new Array(styleCount).fill(0);
  const reasons = Array.from({ length: styleCount }, () => []);
  for (const rule of RULES) {
    if (!rule.when(a)) continue;
    for (const [i, n] of rule.add) {
      if (i >= styleCount) continue;
      weights[i] += n;
      reasons[i].push(rule.reason.replace('{occasion}', String(a.occasion).toLowerCase()));
    }
  }
  if (a.stretch === 'No stretch' && a.fit === 'Fitted') {
    for (const i of [0, 1, 8, 11]) if (i < styleCount) reasons[i].push(TAILOR_CAVEATS.noStretchFitted);
  }
  return weights
    .map((score, i) => ({ i, score, reasons: reasons[i] }))
    .sort((x, y) => y.score - x.score || x.i - y.i)
    .slice(0, 3)
    .filter((r) => r.score > 0);
}
