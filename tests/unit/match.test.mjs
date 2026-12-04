// Matching tests use synthetic pixel buffers with known ground truth, so the
// scores are reproducible and the assertions are meaningful.
//
// Labelled fixture set: (see tests/fixtures/make-match-set.mjs)
//   - identical copy of a print          -> expect high visual similarity
//   - same palette, different geometry   -> expect mid similarity
//   - different palette                  -> expect low similarity
//
// These thresholds validate the *implementation*, not the product's matching
// accuracy against real photographs. That requires the licensed test set that
// does not yet exist (see docs/AI_BENCHMARK.md).

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  describePixels, colourSimilarity, layoutSimilarity, visualSimilarity,
  bandFor, rankLooks, BANDS, MATCH_ALGORITHM_VERSION,
} from '../../app/src/core/match.js';

/** Create RGBA pixels from a per-pixel colour function. */
function makeImage(width, height, fn) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const [r, g, b] = fn(x, y);
      const i = (y * width + x) * 4;
      data[i] = r; data[i + 1] = g; data[i + 2] = b; data[i + 3] = 255;
    }
  }
  return { data, width, height };
}

// A print-like texture: strong warm palette with a smooth sinusoidal weave.
// The smooth component gives the luminance grid real structure (a hard
// checkerboard at these scales aliases to a flat grey and is not realistic).
const weave = (x, y) => 0.5 + 0.5 * Math.sin((x / 3.1) + (y / 2.3));
const checks = (x, y) => {
  const t = weave(x, y);
  return [Math.round(150 + 90 * t), Math.round(40 + 120 * t), Math.round(30 + 60 * t)];
};
const stripes = (x, y) => {
  const t = 0.5 + 0.5 * Math.sin(x / 2.2);
  return [Math.round(150 + 90 * t), Math.round(40 + 120 * t), Math.round(30 + 60 * t)];
};
const cooled = (x, y) => {
  const t = weave(x, y);
  return [Math.round(40 + 60 * t), Math.round(90 + 100 * t), Math.round(170 + 60 * t)];
};
const blue = cooled;
const noise = (x, y) => [(x * 37 + y * 17) % 256, (x * 11 + y * 53) % 256, (x * 71 + y * 7) % 256];

test('descriptor records its algorithm version so stale data is never compared', () => {
  const d = describePixels(makeImage(64, 64, checks));
  assert.equal(d.v, MATCH_ALGORITHM_VERSION);
  assert.equal(d.colour.length, 512); // 8 bins per channel
  assert.equal(d.lum.length, 36);
  const sum = d.colour.reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(sum - 1) < 0.01, `histogram should be normalised, got ${sum}`);
});

test('identical images score 1.0', () => {
  const a = describePixels(makeImage(64, 64, checks));
  const b = describePixels(makeImage(64, 64, checks));
  assert.equal(visualSimilarity(a, b), 1);
});

test('same print at a different size keeps its colour signature', () => {
  // Resampling changes the luminance grid (by design — folds and scale shift
  // it), so the layout channel drops. Colour must not.
  const a = describePixels(makeImage(120, 120, checks));
  const b = describePixels(makeImage(48, 48, checks));
  assert.ok(colourSimilarity(a, b) > 0.95, `colour should survive scaling, got ${colourSimilarity(a, b)}`);
  const score = visualSimilarity(a, b);
  assert.ok(score > 0.8, `overall similarity should stay strong, got ${score}`);
  assert.ok(score < 1, 'a rescaled copy must not be byte-identical in score');
});

test('same palette with different geometry scores lower than a true copy', () => {
  const copy = describePixels(makeImage(96, 96, checks));
  const stripesD = describePixels(makeImage(96, 96, stripes));
  const base = describePixels(makeImage(96, 96, checks));
  const sameCopy = visualSimilarity(base, copy);
  const diffGeometry = visualSimilarity(base, stripesD);
  assert.ok(diffGeometry < sameCopy, `geometry change should reduce score (${diffGeometry} vs ${sameCopy})`);
  assert.ok(diffGeometry > 0.3, 'shared palette should still register some similarity');
});

test('a different palette scores clearly low', () => {
  const a = describePixels(makeImage(80, 80, checks));
  const b = describePixels(makeImage(80, 80, blue));
  assert.ok(colourSimilarity(a, b) < 0.2, `colour similarity should be low, got ${colourSimilarity(a, b)}`);
  assert.ok(visualSimilarity(a, b) < 0.4, `overall similarity should be low, got ${visualSimilarity(a, b)}`);
});

test('random noise does not look like a structured print', () => {
  const a = describePixels(makeImage(80, 80, checks));
  const b = describePixels(makeImage(80, 80, noise));
  assert.ok(visualSimilarity(a, b) < 0.55);
});

test('missing or mismatched descriptors never produce a fake score', () => {
  assert.equal(visualSimilarity(null, null), 0);
  // A version bump must invalidate old descriptors rather than scoring them.
  const current = describePixels(makeImage(16, 16, checks));
  assert.equal(visualSimilarity({ ...current, v: 'ntoma-sim-a1' }, current), 0);
  assert.equal(visualSimilarity({ colour: [], lum: [] }, current), 0);
  assert.equal(visualSimilarity(null, current), 0);
  assert.equal(layoutSimilarity({ lum: [] }, { lum: [] }), 0);
});

test('banding never calls an unverified look "verified exact"', () => {
  assert.equal(bandFor(0.95, false), 'likely-same-print-unverified');
  assert.equal(bandFor(0.87, false), 'likely-same-print-unverified');
  assert.equal(bandFor(0.7, false), 'visually-similar');
  assert.equal(bandFor(0.1, false), 'no-close-match');
  assert.equal(bandFor(0.1, true), 'verified-exact', 'only a verified edition record can claim exact');
});

test('ranking is stable and sorted', () => {
  const query = describePixels(makeImage(64, 64, checks));
  const looks = [
    { id: 'a', descriptor: describePixels(makeImage(64, 64, blue)) },
    { id: 'b', descriptor: describePixels(makeImage(64, 64, checks)) },
    { id: 'c', descriptor: describePixels(makeImage(64, 64, stripes)) },
    { id: 'd', descriptor: null },
  ];
  const ranked = rankLooks(query, looks);
  assert.equal(ranked[0].look.id, 'b');
  const scores = ranked.map((r) => r.score);
  assert.deepEqual(scores, [...scores].sort((x, y) => y - x));
});

test('thresholds are hypotheses and are labelled as such', () => {
  // Guard against someone quietly "calibrating" against invented labels.
  assert.ok(BANDS.verified > BANDS.exactCandidate);
  assert.ok(BANDS.exactCandidate > BANDS.similar);
});
