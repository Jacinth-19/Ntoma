// Catalogue access + matching orchestration.
//
// Two source modes:
//   'live'   — rows fetched from Supabase `ntoma_catalogue` (RLS: published only)
//   'static' — a bundled, reviewed snapshot (catalogue/ntoma-catalogue.json)
//
// Publication rules (enforced by the database CHECK constraints and by
// tests/unit/catalogue.test.mjs):
//   * a look may only carry `rights_verified = true` with a rights record that
//     has an http(s) source, a named licence and a verification date;
//   * `match` may only be 'verified-exact' when `edition_key` is present and the
//     rights show print-level verification;
//   * looks without a usable image are hidden rather than shown broken.

import { describePixels, rankLooks, BAND_LABELS, BAND_EXPLANATIONS, bandFor } from './match.js';

export const STATIC_CATALOGUE_URL = 'catalogue/ntoma-catalogue.json';

export function isRenderable(look) {
  return Boolean(look?.id && look?.image?.src && look?.rights?.verified === true);
}

export function publicLook(look) {
  return {
    id: look.id,
    title: look.title,
    designer: look.designer || 'Independent maker',
    place: look.place || 'Ghana',
    occasions: look.occasions || [],
    garmentTypes: look.garmentTypes || [],
    styles: look.styles || [],
    fabricFamilies: look.fabricFamilies || [],
    image: { src: look.image.src, alt: look.image.alt || look.title, credit: look.image.credit || '' },
    rights: {
      verified: true,
      licence: look.rights.licence,
      credit: look.rights.credit,
      source: look.rights.source,
      verifiedAt: look.rights.verifiedAt,
      printLevel: !!look.rights.printLevel,
    },
    match: look.match || 'generated-inspiration',
    editionKey: look.editionKey || null,
    colourHint: look.colourHint || null,
    descriptor: look.descriptor || null,
  };
}

export function validateCatalogueLook(look) {
  const errors = [];
  if (!look?.id) errors.push('missing id');
  if (!look?.title) errors.push('missing title');
  if (!look?.image?.src) errors.push('missing image.src');
  if (!look?.rights || look.rights.verified !== true) errors.push('rights not verified');
  if (look?.rights?.verified === true) {
    if (!/^https?:\/\//.test(String(look.rights.source || ''))) errors.push('rights.source must be a URL');
    if (!look.rights.licence) errors.push('rights.licence required');
    if (!look.rights.verifiedAt) errors.push('rights.verifiedAt required');
  }
  if (look?.match === 'verified-exact') {
    if (!look.editionKey) errors.push('verified-exact requires editionKey');
    if (!look.rights?.printLevel) errors.push('verified-exact requires print-level rights verification');
  }
  return errors;
}

/**
 * Load the catalogue, preferring the live table and falling back to the
 * bundled snapshot. Never throws: the feed must always render something honest.
 */
export async function loadCatalogue({ cloud, staticUrl = STATIC_CATALOGUE_URL, fetchImpl = globalThis.fetch } = {}) {
  const loadStatic = async () => {
    const res = await fetchImpl(staticUrl, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`Snapshot unavailable (${res.status}).`);
    const json = await res.json();
    return { looks: (json.looks || []).filter(isRenderable).map(publicLook), source: 'static', blocked: json.blocked || null };
  };
  if (cloud?.enabled && typeof cloud.listCatalogue === 'function') {
    try {
      const rows = await cloud.listCatalogue();
      if (Array.isArray(rows) && rows.length) {
        return { looks: rows.filter(isRenderable).map(publicLook), source: 'live', blocked: null };
      }
    } catch {
      // fall through to snapshot; the UI states which source was used
    }
  }
  try {
    return await loadStatic();
  } catch (err) {
    return { looks: [], source: 'none', blocked: err.message };
  }
}

/**
 * Match a fabric photo against the catalogue.
 * @param {string} fabricDataUrl normalised fabric photo
 * @param {object[]} looks catalogue looks (may include stored descriptors)
 * @param {(src:string)=>Promise<ImageData|null>} pixelsOf image decoder injected
 */
export async function matchFabric(fabricDataUrl, looks, pixelsOf) {
  const fabricPixels = await pixelsOf(fabricDataUrl);
  if (!fabricPixels) {
    return { status: 'error', reason: 'The fabric photo could not be read for matching.', results: [] };
  }
  const descriptor = describePixels(fabricPixels);
  const withDescriptors = [];
  for (const look of looks) {
    let descriptorForLook = look.descriptor || null;
    if (!descriptorForLook && look.image?.src) {
      try {
        const px = await pixelsOf(look.image.src);
        if (px) descriptorForLook = describePixels(px);
      } catch {
        descriptorForLook = null;
      }
    }
    if (descriptorForLook) withDescriptors.push({ ...look, descriptor: descriptorForLook });
  }
  const ranked = rankLooks(descriptor, withDescriptors);
  const results = ranked.map(({ look, score, band }) => ({
    look,
    score: Math.round(score * 1000) / 1000,
    band,
    bandLabel: BAND_LABELS[band],
    bandExplanation: BAND_EXPLANATIONS[band],
  }));
  const best = results[0] || null;
  return {
    status: results.length ? 'ok' : 'empty',
    source: 'visual-similarity',
    algorithm: 'ntoma-sim-a1',
    descriptor,
    results,
    best,
    summary: best ? summaryFor(best) : 'No catalogue looks are available to compare yet.',
    compared: withDescriptors.length,
    skipped: looks.length - withDescriptors.length,
  };
}

function summaryFor(best) {
  if (best.band === 'verified-exact') {
    return 'A catalogue look matches this cloth with verified print identity.';
  }
  if (best.band === 'likely-same-print-unverified') {
    return 'The closest look has similar colours and pattern, but the cloth identity is unverified. Treat it as a lead.';
  }
  if (best.band === 'visually-similar') {
    return 'Nothing is a verified print match. The closest looks are visually similar only.';
  }
  return 'No close match in the current catalogue. You can still use a style idea or generate your own design.';
}

export { BAND_LABELS, BAND_EXPLANATIONS, bandFor };
