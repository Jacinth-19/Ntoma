// The "help me choose" feature is rules-based. Tests pin the behaviour so the
// suggestions stay explainable and never claim fabric analysis.

import test from 'node:test';
import assert from 'node:assert/strict';
import { recommendStyles, TAILOR_CAVEATS } from '../../app/src/core/recommend.js';
import { STYLES } from '../../app/src/core/styles.js';

test('returns at most three suggestions', () => {
  const out = recommendStyles({ garment: 'Dress', occasion: 'Wedding', fit: 'Fitted', fabric: 'Wax print / cotton' }, STYLES.length);
  assert.ok(out.length <= 3);
  assert.ok(out.length > 0);
});

test('results are sorted by score and stable on ties', () => {
  const out = recommendStyles({ garment: 'Any', occasion: 'Everyday', fit: 'Regular', fabric: 'Not sure' }, STYLES.length);
  for (let i = 1; i < out.length; i += 1) {
    assert.ok(out[i - 1].score >= out[i].score);
  }
});

test('a dress preference surfaces dress styles', () => {
  const out = recommendStyles({ garment: 'Dress' }, STYLES.length);
  const names = out.map((r) => STYLES[r.i].name);
  assert.ok(names.some((n) => ['Straight dress', 'Flared dress', 'Evening gown', 'A-line gown'].includes(n)), names.join(','));
});

test('two-piece preference surfaces two-piece styles', () => {
  const out = recommendStyles({ garment: 'Two-piece' }, STYLES.length);
  const names = out.map((r) => STYLES[r.i].name);
  assert.ok(names.some((n) => ['Kaba and slit', 'Two-piece set', 'Matching set', 'Wrap skirt set'].includes(n)), names.join(','));
});

test('every suggestion explains itself', () => {
  const out = recommendStyles({ garment: 'Flowing outfit', occasion: 'Party', fit: 'Loose', fabric: 'Lightweight flowing fabric' }, STYLES.length);
  out.forEach((r) => assert.ok(r.reasons.length > 0, `style ${STYLES[r.i].name} has no reason`));
});

test('no suggestion claims fabric analysis or yardage', () => {
  const out = recommendStyles({ garment: 'Any', fabric: 'Wax print / cotton' }, STYLES.length);
  const blob = JSON.stringify(out).toLowerCase();
  ['yard', 'metre', 'meter', 'analys', 'detected', 'your fabric is'].forEach((word) => {
    assert.ok(!blob.includes(word), `unexpected claim: ${word}`);
  });
});

test('non-stretch fitted fabric adds a tailor caution', () => {
  const out = recommendStyles({ garment: 'Two-piece', fit: 'Fitted', stretch: 'No stretch' }, STYLES.length);
  const reasons = out.flatMap((r) => r.reasons);
  assert.ok(reasons.includes(TAILOR_CAVEATS.noStretchFitted));
});

test('indexes stay inside the style collection even if styles change', () => {
  const out = recommendStyles({ garment: 'Dress' }, 6);
  out.forEach((r) => assert.ok(r.i < 6));
});

test('empty answers still yield a deterministic but honest result', () => {
  const a = recommendStyles({}, STYLES.length);
  const b = recommendStyles({}, STYLES.length);
  assert.deepEqual(a.map((x) => x.i), b.map((x) => x.i));
});
