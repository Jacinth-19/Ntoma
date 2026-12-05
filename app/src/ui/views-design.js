// The create flow: style → fabric → model → look.
// One scrollable "Create" workspace with an explicit step rail, so a customer
// can move back and forth without losing anything.

import { esc } from '../core/escaping.js';
import {
  STYLES, OCCASIONS, SLEEVES, NECKLINES, LENGTHS, SILHOUETTES, TOPS, BOTTOMS, DETAILS, VIEWS,
  styleArt, styleById,
} from '../core/styles.js';
import { CHARACTERS, characterImagePath, characterById } from '../core/characters.js';
import { EXTRA_FABRIC_SLOTS } from '../core/design.js';
import { FABRIC_ANALYSIS_DISCLAIMER, PHOTO_CONSENT_TEXT, CHARACTER_CONSENT_TEXT, AI_NOTICE } from '../core/constants.js';
import { recommendStyles, OCCASION_OPTIONS, FABRIC_OPTIONS, STRETCH_OPTIONS, FIT_OPTIONS, GARMENT_OPTIONS, SLEEVE_OPTIONS } from '../core/recommend.js';
import { imageTag } from './dom.js';
import { aiNotice, characterStrip, chips, fabricSlot } from './components.js';

export const CREATE_STEPS = [
  ['style', 'Style'],
  ['fabric', 'Fabric'],
  ['character', 'Model'],
  ['create', 'Preview'],
];

export function stepFor(page) {
  return ['style', 'fabric', 'character', 'create'].includes(page) ? page : 'style';
}

export function stepRail(active) {
  const idx = CREATE_STEPS.findIndex(([key]) => key === active);
  return `<nav class="step-rail" aria-label="Design steps">
    ${CREATE_STEPS.map(
      ([key, label], i) => `
      <button class="step ${key === active ? 'active' : ''} ${i < idx ? 'done' : ''}"
        data-action="nav" data-page="${key}" ${i > idx + 0 ? 'aria-disabled="true" tabindex="-1"' : ''}>
        <span class="step-num">${i < idx ? '✓' : i + 1}</span><span>${label}</span>
      </button>`
    ).join('<span class="step-line" aria-hidden="true"></span>')}
  </nav>`;
}

// ---------------------------------------------------------------- style step
export function styleView(state) {
  const d = state.design;
  const rec = state.recommendAnswers || {};
  const suggestions = state.suggestions || [];
  return `<main id="main" class="wrap page">
    ${stepRail('style')}
    <div class="page-head">
      <p class="eyebrow">Step 1 · Style</p>
      <h1>Choose your look</h1>
      <p class="sub">Fourteen Ghana-inspired silhouettes. Pick one, then make it yours.</p>
    </div>

    <section class="card help-panel">
      <details ${state.helpOpen ? 'open' : ''} data-input="toggle-help">
        <summary><span class="help-icon" aria-hidden="true">?</span> Not sure where to start? Help me choose</summary>
        <p class="small">These are starting ideas based on your answers — not an analysis of your fabric photo, and never a promise that you have enough fabric. Confirm with your tailor before cutting.</p>
        <div class="grid-2">
          <label class="field"><span>Occasion</span>
            <select data-input="set-recommend" data-key="occasion">${OCCASION_OPTIONS.map((o) => `<option ${rec.occasion === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>
          </label>
          <label class="field"><span>Fabric type</span>
            <select data-input="set-recommend" data-key="fabric">${FABRIC_OPTIONS.map((o) => `<option ${rec.fabric === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>
          </label>
          <label class="field"><span>Does it stretch?</span>
            <select data-input="set-recommend" data-key="stretch">${STRETCH_OPTIONS.map((o) => `<option ${rec.stretch === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>
          </label>
          <label class="field"><span>Preferred fit</span>
            <select data-input="set-recommend" data-key="fit">${FIT_OPTIONS.map((o) => `<option ${rec.fit === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>
          </label>
          <label class="field"><span>Outfit preference</span>
            <select data-input="set-recommend" data-key="garment">${GARMENT_OPTIONS.map((o) => `<option ${rec.garment === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>
          </label>
          <label class="field"><span>Preferred sleeves</span>
            <select data-input="set-recommend" data-key="sleeve">${SLEEVE_OPTIONS.map((o) => `<option ${rec.sleeve === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>
          </label>
        </div>
        <button class="btn btn-secondary" data-action="suggest-styles">Suggest styles</button>
        ${
          suggestions.length
            ? `<div class="suggestions">${suggestions
                .map(({ i, reasons }) => {
                  const s = STYLES[i];
                  return `<button class="suggestion" data-action="pick-style" data-style="${esc(s.id)}" data-apply-sleeve="${esc(rec.sleeve || '')}">
                    <span class="suggestion-art">${styleArt(s)}</span>
                    <span><strong>${esc(s.name)}</strong><small>${esc(reasons.slice(0, 2).join(' · ') || 'An idea from our collection')}</small></span>
                  </button>`;
                })
                .join('')}</div>`
            : ''
        }
      </details>
    </section>

    <div class="chips" role="group" aria-label="Filter by occasion">
      ${OCASIONS_FILTERS.map(
        (o) => `<button class="chip ${state.styleFilter === o ? 'active' : ''}" data-action="filter-styles" data-value="${esc(o)}">${esc(o)}</button>`
      ).join('')}
    </div>

    <div class="style-grid">
      ${STYLES.filter((s) => state.styleFilter === 'All' || s.tags.includes(state.styleFilter))
        .map((s) => styleCard(s, d.styleId === s.id))
        .join('')}
    </div>

    <div class="sticky-actions">
      <button class="btn btn-ghost" data-action="nav" data-page="home">Cancel</button>
      <button class="btn btn-primary" data-action="nav" data-page="fabric">Next: fabric →</button>
    </div>
  </main>`;
}

const OCASIONS_FILTERS = ['All', 'Traditional', 'Bridal', 'Church', 'Work', 'Occasion', 'Everyday'];

function styleCard(s, selected) {
  return `<button class="style-card ${selected ? 'selected' : ''}" data-action="pick-style" data-style="${esc(s.id)}" aria-pressed="${selected}">
    <span class="style-card-art">${styleArt(s)}</span>
    <span class="style-card-body">
      <strong>${esc(s.name)}</strong>
      <span class="small">${esc(s.blurb)}</span>
      <span class="tag-row">${s.tags.slice(0, 2).map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</span>
    </span>
    ${selected ? '<span class="style-check" aria-hidden="true">✓</span>' : ''}
  </button>`;
}

// --------------------------------------------------------------- fabric step
export function fabricView(state) {
  const d = state.design;
  return `<main id="main" class="wrap page">
    ${stepRail('fabric')}
    <div class="page-head">
      <p class="eyebrow">Step 2 · Fabric</p>
      <h1>Add your fabric</h1>
      <p class="sub">One photo of your main cloth is enough. Lace, lining or trim can be added as extra fabrics and placed on a specific part of the outfit.</p>
    </div>
    <div class="two-col">
      <div>
        ${fabricSlot(d, 'fabric', {
          title: 'Main fabric',
          help: 'Lay it flat and smooth, in daylight if possible. Show enough repeats of the pattern to see the motif.',
        })}
        ${state.fabricColours?.length
          ? `<div class="card">
              <h3>Colours we can see</h3>
              <p class="small">A visual aid from your photo — not fabric identification.</p>
              <div class="swatches">${state.fabricColours
                .map((c) => `<span class="swatch" style="background:${esc(c.hex)}" title="${esc(c.hex)}"><span class="sr-only">${esc(c.hex)}</span></span>`)
                .join('')}</div>
            </div>`
          : ''}
        ${extraFabrics(d)}
      </div>
      <aside>
        ${fabricAnalysisCard(d)}
        <div class="card">
          <h3>Tips for a useful photo</h3>
          <ul class="tips">
            <li>Natural light, no strong filter or shadow.</li>
            <li>Fill the frame with cloth, not the background.</li>
            <li>Include two or three pattern repeats.</li>
            <li>If the cloth is folded, add a second flatter photo later.</li>
          </ul>
        </div>
      </aside>
    </div>
    <div class="sticky-actions">
      <button class="btn btn-secondary" data-action="nav" data-page="style">← Style</button>
      <button class="btn btn-primary" data-action="nav" data-page="character" ${!d.fabric ? 'disabled' : ''}>
        ${d.fabric ? 'Next: model →' : 'Add a fabric photo to continue'}
      </button>
    </div>
  </main>`;
}

function extraFabrics(d) {
  return `<details class="card extras" ${EXTRA_FABRIC_SLOTS.some((s) => d[s.key]) ? 'open' : ''}>
    <summary><h3>Add more fabrics <span class="pill">Optional</span></h3>
      <p class="small">Up to three more: lace, plain fabric, or a contrasting print. Say where each one goes.</p>
    </summary>
    ${EXTRA_FABRIC_SLOTS.map((slot) =>
      fabricSlot(d, slot.key, { title: slot.label, help: slot.help, useKey: slot.useKey })
    ).join('')}
  </details>`;
}

function fabricAnalysisCard(d) {
  return `<div class="card">
    <p class="eyebrow">Optional AI fabric analysis</p>
    <h3>Explore your fabric</h3>
    <p class="small">${esc(FABRIC_ANALYSIS_DISCLAIMER)}</p>
    <label class="check">
      <input type="checkbox" data-input="toggle-fabric-analysis-consent" ${d.fabricAnalysisConsent ? 'checked' : ''}>
      <span>I agree to send this fabric photo to Cloudflare Workers AI for analysis.</span>
    </label>
    <button class="btn btn-secondary btn-block" data-action="analyse-fabric"
      ${!d.fabric ? 'disabled' : ''} ${!d.fabricAnalysisConsent ? 'disabled' : ''}>
      ${d.fabricAnalysisStatus === 'working' ? 'Analysing…' : 'Analyse fabric photo'}
    </button>
    ${
      d.fabricAnalysisStatus === 'error'
        ? `<p class="inline-error" role="alert">${esc(d.fabricAnalysisError || 'Analysis failed.')}</p>`
        : ''
    }
    ${
      d.fabricAnalysis
        ? `<div class="notice"><strong>AI visual observations — please check them</strong><p class="prewrap">${esc(d.fabricAnalysis)}</p>
           <button class="btn btn-ghost btn-sm" data-action="clear-fabric-analysis">Clear</button></div>`
        : ''
    }
  </div>`;
}

// ------------------------------------------------------------ character step
export function characterView(state) {
  const d = state.design;
  const character = characterById(d.characterId);
  return `<main id="main" class="wrap page">
    ${stepRail('character')}
    <div class="page-head">
      <p class="eyebrow">Step 3 · Model</p>
      <h1>Who wears it?</h1>
      <p class="sub">The simplest and most private option is a fictional Ntoma character. Using your own photo is optional and needs your consent every time.</p>
    </div>

    <div class="mode-toggle" role="tablist" aria-label="Model type">
      <button role="tab" class="mode-tab ${d.characterMode === 'character' ? 'active' : ''}" aria-selected="${d.characterMode === 'character'}" data-action="set-mode" data-mode="character">
        Fictional character <span class="pill pill-ok">No photo needed</span>
      </button>
      <button role="tab" class="mode-tab ${d.characterMode === 'photo' ? 'active' : ''}" aria-selected="${d.characterMode === 'photo'}" data-action="set-mode" data-mode="photo">
        My own photo
      </button>
    </div>

    ${
      d.characterMode === 'character'
        ? `<section class="card">
            <h2>Choose a character</h2>
            <p class="small">Eight fictional models with different skin tones and body shapes, drawn for Ntoma. No real face is used, scraped, or trained on.</p>
            ${characterStrip(d.characterId)}
            ${
              character
                ? `<div class="character-detail">
                    ${imageTag(characterImagePath(character.id), `${character.name}, a fictional Ntoma model`, { cls: 'character-hero' })}
                    <div>
                      <h3>${esc(character.name)}</h3>
                      <p class="small">Height: ${esc(character.height)} · Build: ${esc(character.build)}. These proportions are fixed and shown honestly; the preview will not reshape them.</p>
                      <label class="check"><input type="checkbox" data-input="toggle-character-consent" ${d.characterConsent ? 'checked' : ''}><span>${esc(CHARACTER_CONSENT_TEXT)}</span></label>
                    </div>
                  </div>`
                : '<p class="small muted">Pick a character to continue.</p>'
            }
          </section>`
        : photoSection(d)
    }

    <div class="sticky-actions">
      <button class="btn btn-secondary" data-action="nav" data-page="fabric">← Fabric</button>
      <button class="btn btn-primary" data-action="nav" data-page="create"
        ${d.characterMode === 'character' ? (!d.characterId || !d.characterConsent ? 'disabled' : '') : (!d.photo || !d.photoConsent ? 'disabled' : '')}>
        Next: preview →
      </button>
    </div>
  </main>`;
}

function photoSection(d) {
  return `<section class="card">
    <h2>Use your own photo</h2>
    <p class="small">A full-body, front-facing photo in good light works best. You keep control: the preview is generated with your consent and is saved only if you ask.</p>
    <label class="uploader">
      <span class="uploader-icon" aria-hidden="true">♧</span>
      <span><strong>${d.photo ? 'Change photo' : 'Add your photo'}</strong><small>JPG, PNG or WebP · up to 12 MB</small></span>
      <input type="file" accept="image/jpeg,image/png,image/webp" data-input="pick-image" data-key="photo" hidden>
    </label>
    ${d.photo ? `<div class="photo-preview">${imageTag(d.photo, 'Your photo', { cls: 'photo-img' })}<button class="btn btn-ghost btn-sm" data-action="remove-asset" data-key="photo">Remove</button></div>` : ''}
    <div class="consent-box">
      <h3>Before you generate</h3>
      <label class="check">
        <input type="checkbox" data-input="toggle-photo-consent" ${d.photoConsent ? 'checked' : ''}>
        <span>${esc(PHOTO_CONSENT_TEXT)}</span>
      </label>
      ${d.photoConsent ? `<p class="small muted">Consent recorded ${d.photoConsentAt ? new Date(d.photoConsentAt).toLocaleString() : 'now'}. You can withdraw it by removing your photo.</p>` : ''}
    </div>
    <details class="privacy-details">
      <summary>What happens to my photo?</summary>
      <ul class="tips">
        <li>It is resized in your browser, then sent over HTTPS to Ntoma's gateway only when you tap Generate.</li>
        <li>The gateway checks it, strips metadata and passes it to Cloudflare Workers AI to edit.</li>
        <li>Ntoma does not keep the AI provider's copy. Your generated result is stored only if you save it to your account.</li>
        <li>You can delete a saved design, and its photos, from My designs at any time.</li>
      </ul>
    </details>
  </section>`;
}

// -------------------------------------------------------------- create step
export function createView(state) {
  const d = state.design;
  const style = styleById(d.styleId);
  const character = characterById(d.characterId);
  const ready = validate(d);
  return `<main id="main" class="wrap page">
    ${stepRail('create')}
    <div class="page-head">
      <p class="eyebrow">Step 4 · Preview</p>
      <h1>Your look, imagined</h1>
      <p class="sub">Check the choices below, then generate. Nothing is sent until you tap the button.</p>
    </div>
    <div class="create-grid">
      <div class="preview-column">
        <div class="result-box" id="result-box">
          ${resultBox(state, d, style)}
        </div>
        ${generationControls(state, d, ready)}
      </div>
      <aside class="summary-column">
        ${summaryCard(d, style, character)}
        ${detailsCard(d)}
        ${measurementsCard(d)}
      </aside>
    </div>
    <div class="sticky-actions">
      <button class="btn btn-secondary" data-action="nav" data-page="character">← Model</button>
      <button class="btn btn-primary" data-action="generate" ${ready.length || d.generationStatus === 'working' ? 'disabled' : ''}>
        ${d.generationStatus === 'working' ? 'Creating your preview…' : d.generated ? 'Generate again ✨' : 'Generate preview ✨'}
      </button>
    </div>
  </main>`;
}

function validate(d) {
  const problems = [];
  if (!d.fabric) problems.push('Add a fabric photo.');
  if (d.characterMode === 'character' && (!d.characterId || !d.characterConsent)) problems.push('Choose and confirm a character.');
  if (d.characterMode === 'photo' && (!d.photo || !d.photoConsent)) problems.push('Add your photo and confirm consent.');
  return problems;
}

function resultBox(state, d, style) {
  if (d.generationStatus === 'working') {
    return `<div class="generating" role="status" aria-live="polite">
      <div class="spinner" aria-hidden="true"></div>
      <h3>Creating your preview…</h3>
      <p class="small">This usually takes 5–20 seconds. You are limited to a few previews per day.</p>
      <div class="progress-med"><span></span></div>
    </div>`;
  }
  if (d.generated) {
    return `<figure class="result-figure">
      <div class="result-badge">AI-generated</div>
      ${imageTag(d.generated, 'AI-generated preview of your outfit', { cls: 'result-img-lg', loading: 'eager' })}
      <figcaption>${esc(AI_NOTICE)}</figcaption>
    </figure>`;
  }
  return `<div class="sample">
    <div class="sample-art" aria-hidden="true">${styleArt(style)}</div>
    <p class="eyebrow">Style illustration, not a try-on</p>
    <h3>${esc(style.name)}</h3>
    <p class="small">${esc(style.blurb)}</p>
    <p class="small muted">Your AI preview will appear here.</p>
  </div>`;
}

function generationControls(state, d, ready) {
  return `<div class="card gen-controls">
    ${d.generationStatus === 'error' ? `<div class="inline-error" role="alert"><strong>Preview failed.</strong> ${esc(d.generationError)}
      <button class="btn btn-ghost btn-sm" data-action="generate">Try again</button></div>` : ''}
    ${ready.length ? `<p class="small muted">Before generating: ${esc(ready.join(' '))}</p>` : ''}
    <div class="row-between">
      <label class="field inline"><span>View</span>
        <select data-input="set-field" data-field="view">${VIEWS.map((v) => `<option ${d.view === v ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select>
      </label>
      <span class="small muted">Side and back views are AI interpretations and can invent details.</span>
    </div>
    ${d.generated ? compareBlock(d) : ''}
    ${d.generated ? `<div class="result-actions">
      <button class="btn btn-secondary btn-sm" data-action="download-preview">Download labelled PNG</button>
      <button class="btn btn-secondary btn-sm" data-action="share-design">Share</button>
      <button class="btn btn-secondary btn-sm" data-action="tailor-pdf">Tailor sheet PDF</button>
      <button class="btn btn-primary btn-sm" data-action="save-design">Save to my designs</button>
    </div>` : ''}
    <p class="small muted">${esc('Previews are limited per account each day to keep the service fair and affordable. Existing designs are never changed by a failed preview.')}</p>
  </div>`;
}

function compareBlock(d) {
  const original = d.characterMode === 'photo' ? d.photo : characterImagePath(d.characterId);
  return `<div class="compare">
    <h3>Check against the original</h3>
    <p class="small">Compare identity, body shape, pose and the print. AI changes clothes, but it can also change faces and proportions.</p>
    <div class="compare-grid">
      <figure><figcaption>Original</figcaption>${imageTag(original, 'Original source image', { cls: 'compare-img' })}</figure>
      <figure><figcaption>AI preview</figcaption>${imageTag(d.generated, 'AI preview', { cls: 'compare-img' })}</figure>
    </div>
  </div>`;
}

function summaryCard(d, style, character) {
  const model = d.characterMode === 'character' ? character?.name || 'Not chosen' : 'Your photo';
  return `<div class="card">
    <h3>Your design</h3>
    <dl class="summary">
      <div><dt>Style</dt><dd>${esc(style.name)}</dd></div>
      <div><dt>Sleeves</dt><dd>${esc(d.sleeve)}</dd></div>
      <div><dt>Neckline</dt><dd>${esc(d.neck)}</dd></div>
      <div><dt>Length</dt><dd>${esc(d.length)}</dd></div>
      <div><dt>Silhouette</dt><dd>${esc(d.silhouette)}</dd></div>
      <div><dt>Top / bottom</dt><dd>${esc(d.top)} / ${esc(d.bottom)}</dd></div>
      <div><dt>Details</dt><dd>${esc((d.details || []).join(', ') || 'None')}</dd></div>
      <div><dt>Model</dt><dd>${esc(model)}</dd></div>
    </dl>
    <div class="thumb-row">
      ${d.fabric ? `<figure class="thumb-fig">${imageTag(d.fabric, 'Your fabric', { cls: 'thumb' })}<figcaption>Fabric</figcaption></figure>` : ''}
      ${d.characterMode === 'photo' && d.photo ? `<figure class="thumb-fig">${imageTag(d.photo, 'Your photo', { cls: 'thumb' })}<figcaption>You</figcaption></figure>` : ''}
      ${EXTRA_FABRIC_SLOTS.filter((s) => d[s.key])
        .map((s) => `<figure class="thumb-fig">${imageTag(d[s.key], s.label, { cls: 'thumb' })}<figcaption>${esc(s.useKey ? d[s.useKey] : s.label)}</figcaption></figure>`)
        .join('')}
    </div>
    ${aiNotice({ compact: true })}
  </div>`;
}

function detailsCard(d) {
  return `<details class="card">
    <summary><h3>Make it yours</h3><span class="small">Sleeves, neckline, details…</span></summary>
    <div class="grid-2">
      ${selectField('sleeve', 'Sleeves', SLEEVES, d)}
      ${selectField('neck', 'Neckline', NECKLINES, d)}
      ${selectField('length', 'Length', LENGTHS, d)}
      ${selectField('silhouette', 'Silhouette', SILHOUETTES, d)}
      ${selectField('top', 'Top style', TOPS, d)}
      ${selectField('bottom', 'Bottom style', BOTTOMS, d)}
    </div>
    <p class="small">Top and bottom choices matter most for two-piece outfits.</p>
    <fieldset class="detail-checks"><legend>Details</legend>
      ${DETAILS.map((x) => `<label class="check-inline"><input type="checkbox" data-input="toggle-detail" data-value="${esc(x)}" ${(d.details || []).includes(x) ? 'checked' : ''}> ${esc(x)}</label>`).join('')}
    </fieldset>
    <label class="field"><span>Describe your idea</span>
      <textarea maxlength="400" data-input="set-field" data-field="description" placeholder="For example: a fitted midi dress with puff sleeves and a square neckline">${esc(d.description)}</textarea>
    </label>
  </details>`;
}

function measurementsCard(d) {
  const keys = ['Bust / chest', 'Waist', 'Hips', 'Shoulders', 'Garment length'];
  return `<details class="card">
    <summary><h3>Measurements for your tailor</h3><span class="small">Optional</span></summary>
    <p class="small">In centimetres. These go on the tailor sheet and do not make the AI preview a fit simulation.</p>
    <div class="grid-2">
      ${keys
        .map(
          (k) => `<label class="field"><span>${esc(k)}</span>
            <input type="number" min="1" max="300" step="0.1" inputmode="decimal" value="${esc(d.measurements?.[k] || '')}"
              data-input="set-measurement" data-key="${esc(k)}"></label>`
        )
        .join('')}
      ${selectField('fit', 'Fit preference', FIT_OPTIONS, d)}
    </div>
    <label class="field"><span>Notes for your tailor</span>
      <textarea maxlength="400" data-input="set-field" data-field="notes">${esc(d.notes)}</textarea>
    </label>
  </details>`;
}

function selectField(key, label, options, d) {
  return `<label class="field"><span>${esc(label)}</span>
    <select data-input="set-field" data-field="${esc(key)}">
      ${options.map((o) => `<option ${d[key] === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}
    </select></label>`;
}

export function characterPicker(state) {
  return characterStrip(state.design.characterId);
}
