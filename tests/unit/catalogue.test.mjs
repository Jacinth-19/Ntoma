// Catalogue publication rules. These are the product's core honesty guarantee:
// no look may claim verified rights or a verified exact print match without the
// evidence fields. The SQL constraints enforce the same rules at rest; these
// tests enforce them when building the shipped snapshot.

import test from 'node:test';
import assert from 'node:assert/strict';
import { validateCatalogueLook, isRenderable, publicLook, matchFabric, loadCatalogue } from '../../app/src/core/catalogue.js';
import { describePixels } from '../../app/src/core/match.js';

/** Opaque grey-tinted image with a light gradient so the descriptor is valid. */
function makeOpaqueImage(tone) {
  const size = 64;
  const data = new Uint8ClampedArray(size * size * 4);
  for (let i = 0; i < size * size; i += 1) {
    data[i * 4] = tone;
    data[i * 4 + 1] = tone;
    data[i * 4 + 2] = tone;
    data[i * 4 + 3] = 255;
  }
  return { data, width: size, height: size };
}

const good = {
  id: 'l1',
  title: 'Kaba',
  image: { src: 'https://example.org/a.jpg', alt: 'a kaba' },
  rights: { verified: true, licence: 'CC0', credit: 'Maker', source: 'https://example.org', verifiedAt: '2026-12-01' },
  match: 'designer-submitted',
};

test('a complete rights record validates', () => {
  assert.deepEqual(validateCatalogueLook(good), []);
});

test('missing rights is fatal', () => {
  assert.ok(validateCatalogueLook({ ...good, rights: undefined }).includes('rights not verified'));
  assert.ok(validateCatalogueLook({ ...good, rights: { ...good.rights, verified: false } }).includes('rights not verified'));
});

test('a non-URL source is fatal', () => {
  const errors = validateCatalogueLook({ ...good, rights: { ...good.rights, source: 'instagram' } });
  assert.ok(errors.some((e) => e.includes('rights.source')));
});

test('verified-exact needs an edition and print-level rights', () => {
  const errors = validateCatalogueLook({ ...good, match: 'verified-exact' });
  assert.ok(errors.includes('verified-exact requires editionKey'));
  assert.ok(errors.includes('verified-exact requires print-level rights verification'));

  const ok = validateCatalogueLook({
    ...good,
    match: 'verified-exact',
    editionKey: 'ED-1',
    rights: { ...good.rights, printLevel: true },
  });
  assert.deepEqual(ok, []);
});

test('unrenderable looks are hidden rather than shown broken', () => {
  assert.equal(isRenderable(good), true);
  assert.equal(isRenderable({ ...good, image: {} }), false);
  assert.equal(isRenderable(null), false);
});

test('publicLook never leaks internal fields', () => {
  const p = publicLook({ ...good, submitted_by: 'uuid', internal_notes: 'secret' });
  assert.equal(p.submitted_by, undefined);
  assert.equal(p.internal_notes, undefined);
  assert.equal(p.rights.verified, true);
  assert.ok(p.rights.source.startsWith('https://'));
});

test('loadCatalogue falls back to the snapshot when the live table is empty', async () => {
  const fetchImpl = async () => ({
    ok: true,
    json: async () => ({ looks: [good], blocked: null }),
  });
  const cloud = { enabled: true, listCatalogue: async () => [] };
  const result = await loadCatalogue({ cloud, fetchImpl, staticUrl: 'x' });
  assert.equal(result.source, 'static');
  assert.equal(result.looks.length, 1);
});

test('loadCatalogue prefers live rows when present', async () => {
  const live = { ...good, title: 'Live look' };
  const cloud = { enabled: true, listCatalogue: async () => [live] };
  const fetchImpl = async () => { throw new Error('should not fetch'); };
  const result = await loadCatalogue({ cloud, fetchImpl, staticUrl: 'x' });
  assert.equal(result.source, 'live');
  assert.equal(result.looks[0].title, 'Live look');
});

test('loadCatalogue reports a blocked state instead of throwing', async () => {
  const fetchImpl = async () => ({ ok: false, status: 404 });
  const result = await loadCatalogue({ cloud: null, fetchImpl, staticUrl: 'x' });
  assert.equal(result.source, 'none');
  assert.ok(result.blocked);
  assert.deepEqual(result.looks, []);
});

test('matching with no catalogue says so honestly', async () => {
  const pixelsOf = async () => ({ data: new Uint8ClampedArray(64 * 64 * 4).fill(200), width: 64, height: 64 });
  const result = await matchFabric('data:image/jpeg;base64,AAAA', [], pixelsOf);
  assert.equal(result.status, 'empty');
  assert.match(result.summary, /No catalogue looks are available/i);
});

test('a stored descriptor match still cannot claim verified-exact without rights', async () => {
  const px = (tone) => makeOpaqueImage(tone);
  const descriptor = describePixels(px(120));
  const looks = [{ ...good, descriptor, match: 'designer-submitted' }];
  const result = await matchFabric('data:image/jpeg;base64,AAAA', looks, async () => px(120));
  assert.equal(result.best.band, 'likely-same-print-unverified');
  assert.equal(result.best.bandLabel, 'Likely same print — unverified');
});

test('a verified edition look is labelled verified exact', async () => {
  const px = (tone) => makeOpaqueImage(tone);
  const descriptor = describePixels(px(120));
  const looks = [{
    ...good,
    descriptor,
    match: 'verified-exact',
    editionKey: 'ED-1',
    rights: { ...good.rights, printLevel: true },
  }];
  const result = await matchFabric('data:image/jpeg;base64,AAAA', looks, async () => px(120));
  assert.equal(result.best.band, 'verified-exact');
});
