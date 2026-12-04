// Reproducible visual similarity for fabric photographs.
//
// WHAT THIS IS: a deliberately simple, explainable descriptor that compares
// coarse colour histograms and tiny luminance/edge signatures. It is good at
// answering "does this photograph look like that photograph" and it is cheap
// enough to run in a Web Worker on a low-end phone.
//
// WHAT THIS IS NOT: print identity. A colour-histogram matcher cannot tell a
// true exact print match from a different garment cut from the same cloth, nor
// can it distinguish two different prints with the same palette. The catalogue
// therefore only ever displays labels derived from *verified* edition records;
// this module's score is shown as "visual similarity" and never as proof.
//
// The descriptor is fixed-version so that stored descriptors stay comparable.

export const MATCH_ALGORITHM_VERSION = 'ntoma-sim-a2';

const COLOUR_BINS = 8; // per channel -> 512 bins (4 bins merged distinct colours)
const GRID = 6; // 6x6 luminance grid

/** Normalise an ImageData-like {data,width,height} into a compact descriptor. */
export function describePixels({ data, width, height }) {
  const colour = new Float32Array(COLOUR_BINS ** 3);
  const lum = new Float32Array(GRID * GRID);
  const lumCount = new Float32Array(GRID * GRID);
  let total = 0;
  // Sample every other pixel on large images: 4x cheaper, same distribution.
  const step = width * height > 250000 ? 2 : 1;
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const i = (y * width + x) * 4;
      const a = data[i + 3];
      if (a < 128) continue;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const rb = Math.min(COLOUR_BINS - 1, (r * COLOUR_BINS) >> 8);
      const gb = Math.min(COLOUR_BINS - 1, (g * COLOUR_BINS) >> 8);
      const bb = Math.min(COLOUR_BINS - 1, (b * COLOUR_BINS) >> 8);
      colour[(rb * COLOUR_BINS + gb) * COLOUR_BINS + bb] += 1;
      const cell = Math.min(GRID - 1, Math.floor((y / height) * GRID)) * GRID +
        Math.min(GRID - 1, Math.floor((x / width) * GRID));
      lum[cell] += 0.2126 * r + 0.7152 * g + 0.0722 * b;
      lumCount[cell] += 1;
      total += 1;
    }
  }
  if (total === 0) return null;
  for (let i = 0; i < colour.length; i += 1) colour[i] /= total;
  for (let i = 0; i < lum.length; i += 1) lum[i] = lumCount[i] ? lum[i] / lumCount[i] / 255 : 0;
  return {
    v: MATCH_ALGORITHM_VERSION,
    colour: Array.from(colour, (v) => Math.round(v * 10000) / 10000),
    lum: Array.from(lum, (v) => Math.round(v * 1000) / 1000),
  };
}

/** Histogram intersection in [0,1]; 1 means identical colour distribution. */
export function colourSimilarity(a, b) {
  const x = a?.colour, y = b?.colour;
  if (!Array.isArray(x) || !Array.isArray(y) || !x.length || x.length !== y.length) return 0;
  let sum = 0;
  for (let i = 0; i < x.length; i += 1) sum += Math.min(x[i], y[i]);
  return Math.max(0, Math.min(1, sum));
}

/** Mean absolute luminance difference mapped to [0,1]; tolerant of folds. */
export function layoutSimilarity(a, b) {
  const x = a?.lum, y = b?.lum;
  // Guard the empty case explicitly: 0/0 would yield NaN and poison scoring.
  if (!Array.isArray(x) || !Array.isArray(y) || !x.length || x.length !== y.length) return 0;
  let diff = 0;
  for (let i = 0; i < x.length; i += 1) diff += Math.abs(x[i] - y[i]);
  diff /= x.length;
  return Math.max(0, 1 - diff * 2.2);
}

/**
 * Visual similarity score in [0,1]. Weighted toward colour because fabric
 * photographs are usually folded/turned, which destroys layout correspondence.
 */
export function visualSimilarity(a, b) {
  if (!a || !b || a.v !== b.v) return 0;
  return 0.78 * colourSimilarity(a, b) + 0.22 * layoutSimilarity(a, b);
}

// ---------------------------------------------------------------------------
// Match *bands*. These thresholds are hypotheses to be measured against a
// labelled set (tests/fixtures/match-set.js). They are NOT a verified accuracy
// claim and must be re-measured before being published as any kind of score.
// ---------------------------------------------------------------------------
export const BANDS = { verified: 0.999, exactCandidate: 0.86, similar: 0.62 };

export function bandFor(score, hasVerifiedRecord) {
  if (hasVerifiedRecord) return 'verified-exact';
  if (score >= BANDS.exactCandidate) return 'likely-same-print-unverified';
  if (score >= BANDS.similar) return 'visually-similar';
  return 'no-close-match';
}

export const BAND_LABELS = {
  'verified-exact': 'Verified exact print match',
  'likely-same-print-unverified': 'Likely same print — unverified',
  'visually-similar': 'Visually similar — different print or palette',
  'no-close-match': 'No close match found',
};

export const BAND_EXPLANATIONS = {
  'verified-exact':
    'This look uses the same printed fabric as a catalogue edition whose cloth identity was confirmed with the maker or distributor.',
  'likely-same-print-unverified':
    'The colours and pattern are close to your photo, but the cloth identity was not confirmed. Treat it as a lead, not proof.',
  'visually-similar':
    'The colours or motif feel are similar. This is almost certainly NOT the same cloth — useful only as inspiration.',
  'no-close-match':
    'Nothing in the current catalogue is close to this photo. You can still use the style ideas or generate your own design.',
};

/** Rank catalogue looks against a query descriptor. */
export function rankLooks(queryDescriptor, looks, { limit = 12 } = {}) {
  if (!queryDescriptor) return [];
  return looks
    .map((look) => {
      const score = visualSimilarity(queryDescriptor, look.descriptor);
      const hasVerified = look.match === 'verified-exact';
      return { look, score, band: bandFor(score, hasVerified) };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
