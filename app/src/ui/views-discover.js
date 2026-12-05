// Discover: a visual feed of real outfits with stated provenance, plus the
// fabric → catalogue matching flow.

import { esc } from '../core/escaping.js';
import { styleById } from '../core/styles.js';
import { PRINT_MATCH_DISCLAIMER } from '../core/constants.js';
import { BAND_LABELS } from '../core/match.js';
import { imageTag } from './dom.js';
import { chips, emptyState, skeletonGrid, fabricSlot } from './components.js';
import { feedCard } from './views-home.js';

const OCCASION_FILTERS = ['All', 'Traditional', 'Bridal', 'Church', 'Work', 'Occasion', 'Everyday'];
const GARMENT_FILTERS = ['All', 'Dress', 'Two-piece', 'Top', 'Bottom', 'Outerwear'];

export function discoverView(state) {
  const { looks, source, blocked } = {
    looks: filteredLooks(state),
    source: state.catalogueSource,
    blocked: state.catalogueError,
  };
  return `<main id="main" class="wrap page">
    ${pageHead('Discover', 'Real looks, with their sources', 'Outfits from makers who listed them, and openly licensed cloth photography. Tap any look for its source and licence. Ntoma never hotlinks or hides where an image came from.')}

    <div class="filterbar" role="group" aria-label="Filter looks">
      <div class="filter-scroll">
        ${chips(OCCASION_FILTERS, { active: state.feedFilter.occasion, action: 'filter-occasion' })}
      </div>
      <div class="row-between">
        <label class="field inline">
          <span class="sr-only">Search looks</span>
          <input type="search" placeholder="Search kaba, kente, gown…" value="${esc(state.feedFilter.q)}" data-input="filter-q">
        </label>
        <span class="small muted">${looks.length} look${looks.length === 1 ? '' : 's'}</span>
      </div>
      <div class="filter-scroll">${chips(GARMENT_FILTERS, { active: state.feedFilter.garment, action: 'filter-garment' })}</div>
    </div>

    <div class="match-cta card card-tint">
      <div>
        <h2>Have fabric already?</h2>
        <p>Photograph the cloth and we will compare it with catalogue looks. Only looks with confirmed cloth identity are ever labelled a verified exact match.</p>
      </div>
      <button class="btn btn-primary" data-action="nav" data-page="match">Match my fabric</button>
    </div>

    ${state.catalogueStatus === 'loading' ? skeletonGrid(6) : ''}
    ${state.catalogueStatus === 'ready' && looks.length
      ? `<div class="feed">${looks.map(feedCard).join('')}</div>`
      : ''}
    ${state.catalogueStatus === 'ready' && !looks.length
      ? emptyState({
          icon: '◇',
          title: 'No looks match those filters',
          body: 'Try “All” or clear the search. The catalogue grows as makers publish their own outfits.',
          action: '<button class="btn btn-secondary" data-action="clear-filters">Clear filters</button>',
        })
      : ''}
    ${state.catalogueStatus === 'error'
      ? emptyState({
          icon: '!',
          title: 'The catalogue could not load',
          body: blocked || 'Check your connection and try again.',
          action: '<button class="btn btn-secondary" data-action="reload-catalogue">Try again</button>',
        })
      : ''}

    <p class="source-note">
      ${
        source === 'live'
          ? 'Listings are published by their makers to Ntoma. Rights are declared at upload and can be withdrawn at any time.'
          : source === 'static'
            ? 'Showing the bundled, reviewed snapshot. Publisher-submitted listings appear once the catalogue table is live.'
            : 'Catalogue unavailable.'
      }
      ${blocked ? ` <strong>${esc(blocked)}</strong>` : ''}
    </p>
  </main>`;
}

export function matchView(state) {
  const d = state.design;
  const m = state.match;
  return `<main id="main" class="wrap page">
    ${pageHead('Fabric match', 'Find looks in the same cloth', 'We compare the photo with catalogue looks using a simple, explainable colour-and-pattern signature. It can be wrong about folds, lighting and scale — so a match is only “verified exact” when the cloth identity itself was confirmed.')}
    <div class="two-col">
      <div>
        ${fabricSlot(d, 'fabric', {
          title: 'Your fabric photo',
          help: 'Lay the cloth flat or hold it evenly lit. Include enough of the repeat pattern to see the motif.',
        })}
        <div class="card">
          <h3>Permission</h3>
          <label class="check">
            <input type="checkbox" data-input="toggle-match-consent" ${d.matchConsent ? 'checked' : ''}>
            <span>I agree to compare this fabric photo with Ntoma's catalogue. The photo is processed in my browser; only a numeric signature is stored with the result.</span>
          </label>
          <button class="btn btn-primary btn-block" data-action="run-match" ${!d.fabric ? 'disabled' : ''} ${!d.matchConsent ? 'disabled' : ''}>
            ${m?.status === 'ok' ? 'Match again' : 'Compare with catalogue'}
          </button>
          <p class="small muted">${esc(PRINT_MATCH_DISCLAIMER)}</p>
        </div>
      </div>
      <div>
        ${matchResults(state)}
      </div>
    </div>
    <div class="sticky-actions">
      <button class="btn btn-secondary" data-action="nav" data-page="discover">Back to discover</button>
      <button class="btn btn-primary" data-action="design-from-fabric">Design my own version</button>
    </div>
  </main>`;
}

function matchResults(state) {
  const m = state.match;
  if (!m) {
    return `<div class="card placeholder-card">
      <h3>No comparison yet</h3>
      <p class="small">Add a fabric photo and agree to the comparison. Results show three honest states:</p>
      <ul class="legend">
        <li><span class="dot dot-verified"></span><strong>Verified exact match</strong> — cloth identity confirmed with the maker/distributor.</li>
        <li><span class="dot dot-unverified"></span><strong>Visually similar — unverified</strong> — looks alike; not proven to be the same cloth.</li>
        <li><span class="dot dot-none"></span><strong>No exact match found</strong> — nothing close in the catalogue.</li>
      </ul>
    </div>`;
  }
  if (m.status === 'error') {
    return `<div class="card notice-card"><h3>Could not compare</h3><p>${esc(m.reason)}</p></div>`;
  }
  const hasExact = m.results.some((r) => r.band === 'verified-exact');
  const similar = m.results.filter((r) => r.band !== 'verified-exact');
  return `<div class="card">
      <div class="match-summary band-${esc(m.best?.band || 'no-close-match')}">
        <strong>${esc(m.best ? BAND_LABELS[m.best.band] : 'No exact match found')}</strong>
        <p>${esc(m.summary)}</p>
      </div>
      ${
        hasExact
          ? `<h3 class="mt">Verified exact matches</h3>
             <div class="result-list">${m.results
               .filter((r) => r.band === 'verified-exact')
               .map(matchRow)
               .join('')}</div>`
          : `<p class="small note-none">No verified exact match was found. The looks below are leads only.</p>`
      }
      ${similar.length && !hasExact ? `<h3 class="mt">Visually similar — unverified</h3><div class="result-list">${similar.map(matchRow).join('')}</div>` : ''}
      <p class="small muted">Compared ${m.compared} look${m.compared === 1 ? '' : 's'}${
        m.skipped ? `; ${m.skipped} had no comparable image` : ''
      }. Signature version ${esc(m.algorithm)}. Similarity is a visual ranking, not a probability that the cloth is identical.</p>
    </div>`;
}

function matchRow(r) {
  return `<div class="result-row">
    ${imageTag(r.look.image.src, r.look.image.alt, { cls: 'result-img' })}
    <div class="result-body">
      <strong>${esc(r.look.title)}</strong>
      <span class="small">${esc(r.look.designer)} · ${esc(r.look.rights.licence)}</span>
      <span class="band-tag band-${esc(r.band)}">${esc(r.bandLabel)}</span>
      <details class="why"><summary>Why this result?</summary><p class="small">${esc(r.bandExplanation)}</p><p class="small">Colour-and-pattern similarity ${(r.score * 100).toFixed(0)}%.</p></details>
      <div class="row-actions">
        <button class="btn btn-secondary btn-sm" data-action="open-look" data-id="${esc(r.look.id)}">See details</button>
        <button class="btn btn-primary btn-sm" data-action="use-look-style" data-id="${esc(r.look.id)}">Design like this</button>
      </div>
    </div>
  </div>`;
}

/** Detail for one catalogue look, rendered in a modal sheet. */
export function lookSheet(state, look) {
  if (!look) return '';
  const styles = (look.styles || []).map((id) => styleById(id).name).join(', ');
  return `<div class="sheet-backdrop" data-action="close-sheet">
    <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="look-title" data-stop>
      <button class="sheet-close" data-action="close-sheet" aria-label="Close">×</button>
      <div class="sheet-media">${imageTag(look.image.src, look.image.alt, { cls: 'sheet-img', loading: 'eager' })}</div>
      <div class="sheet-body">
        <span class="band-tag band-${esc(look.match)}">${esc(matchBadgeText(look.match))}</span>
        <h2 id="look-title">${esc(look.title)}</h2>
        <p class="sub">${esc(look.designer)}${look.place ? ` · ${esc(look.place)}` : ''}</p>
        ${look.occasions?.length ? `<p class="small">Occasions: ${esc(look.occasions.join(', '))}</p>` : ''}
        ${look.garmentTypes?.length ? `<p class="small">Garment: ${esc(look.garmentTypes.join(', '))}</p>` : ''}
        ${isHouseIllustration(look)
          ? '<p class="small muted">Illustrated house look — drawn by Ntoma, not a photograph of a real garment or a real person.</p>'
          : ''}
        ${styles ? `<p class="small">Ntoma styles: ${esc(styles)}</p>` : ''}
        <div class="rights-box">
          <h3>Image rights &amp; source</h3>
          <p class="small"><strong>Licence:</strong> ${esc(look.rights.licence)}</p>
          <p class="small"><strong>Credit:</strong> ${esc(look.rights.credit)}</p>
          <p class="small"><strong>Source:</strong> <a href="${esc(look.rights.source)}" target="_blank" rel="noopener noreferrer">${esc(shortUrl(look.rights.source))}</a></p>
          ${look.rights.verifiedAt ? `<p class="small"><strong>Rights verified:</strong> ${esc(look.rights.verifiedAt)}</p>` : ''}
          ${
            look.match === 'verified-exact'
              ? '<p class="small"><strong>Print identity:</strong> confirmed against the maker\'s cloth record.</p>'
              : '<p class="small"><strong>Print identity:</strong> not confirmed. This is inspiration, not proof of the same cloth.</p>'
          }
        </div>
        <div class="sheet-actions">
          <button class="btn btn-primary" data-action="try-this-look" data-id="${esc(look.id)}">Try this style on</button>
          <button class="btn btn-secondary" data-action="use-look-style" data-id="${esc(look.id)}">Design a look like this</button>
          <button class="btn btn-secondary" data-action="like-look" data-id="${esc(look.id)}" aria-pressed="${isLiked(state, look.id)}">${
            isLiked(state, look.id) ? '♥ Saved' : '♡ Save to favourites'
          }</button>
        </div>
        <p class="small muted">Ntoma does not host or copy unlicensed photography. If you own an image here and want it removed, use Support and it will be unpublished.</p>
      </div>
    </div>
  </div>`;
}

/** True when a look is one of Ntoma's own original illustrations. */
export function isHouseIllustration(look) {
  return Boolean(look && /Ntoma original illustration/i.test(String(look.rights?.licence || '')));
}

function matchBadgeText(kind) {
  return (
    {
      'verified-exact': 'Verified exact print match',
      'verified-open': 'Openly licensed photograph',
      'designer-submitted': 'Submitted by the maker',
      'generated-inspiration': 'Inspiration',
    }[kind] || 'Inspiration'
  );
}

function shortUrl(url) {
  try {
    const u = new URL(url);
    return `${u.host}${u.pathname === '/' ? '' : u.pathname}`.slice(0, 60);
  } catch {
    return url;
  }
}

export function isLiked(state, id) {
  return state.designs.some((d) => d.likedLookIds?.includes(id));
}

export function pageHead(eyebrow, title, sub) {
  return `<div class="page-head">
    <p class="eyebrow">${esc(eyebrow)}</p>
    <h1>${esc(title)}</h1>
    ${sub ? `<p class="sub">${esc(sub)}</p>` : ''}
  </div>`;
}

export function filteredLooks(state) {
  const { occasion, garment, q } = state.feedFilter;
  const query = q.trim().toLowerCase();
  return state.catalogue.filter((look) => {
    if (occasion !== 'All' && !(look.occasions || []).includes(occasion)) return false;
    if (garment !== 'All' && !(look.garmentTypes || []).includes(garment)) return false;
    if (query) {
      const hay = [look.title, look.designer, ...(look.styles || []), ...(look.fabricFamilies || []), ...(look.occasions || [])]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });
}
