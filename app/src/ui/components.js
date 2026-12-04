// Shared view pieces: header, bottom navigation, notices, sheets.

import { esc } from '../core/escaping.js';
import { AI_NOTICE } from '../core/constants.js';
import { CHARACTERS, characterImagePath } from '../core/characters.js';
import { styleArt, styleById } from '../core/styles.js';
import { imageTag } from './dom.js';

export function appHeader(state) {
  const signedIn = Boolean(state.session?.user);
  return `
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="topbar">
    <button class="brand" data-action="nav" data-page="home" aria-label="Ntoma home">ntoma<span>.</span></button>
    <nav class="topnav" aria-label="Main">
      <button class="nav-link ${state.page === 'discover' ? 'active' : ''}" data-action="nav" data-page="discover">Discover</button>
      <button class="nav-link ${state.page === 'saved' ? 'active' : ''}" data-action="nav" data-page="saved">My designs</button>
      <button class="nav-link ${state.page === 'account' ? 'active' : ''}" data-action="nav" data-page="account">
        ${signedIn ? 'Account' : 'Sign in'}
      </button>
      <button class="btn btn-primary nav-cta" data-action="start-design">Start a design</button>
    </nav>
  </header>`;
}

export function bottomNav(state) {
  const items = [
    ['home', 'Home', 'home'],
    ['discover', 'Discover', 'grid'],
    ['create', 'Create', 'spark'],
    ['saved', 'Saved', 'heart'],
    ['account', 'You', 'person'],
  ];
  return `
  <nav class="bottomnav" aria-label="Primary">
    ${items
      .map(
        ([page, label, icon]) => `
      <button class="tab ${state.page === page || (page === 'create' && ['style', 'fabric', 'character', 'create'].includes(state.page)) ? 'active' : ''}"
        data-action="nav" data-page="${page}" aria-current="${state.page === page ? 'page' : 'false'}">
        <span class="tab-icon" aria-hidden="true">${icons[icon]}</span>
        <span class="tab-label">${label}</span>
      </button>`
      )
      .join('')}
  </nav>`;
}

const icons = {
  home: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  grid: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
  spark: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3l1.9 5.4L19 10l-5.1 1.6L12 17l-1.9-5.4L5 10l5.1-1.6z"/><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/></svg>',
  heart: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20s-7-4.6-7-9.5A4 4 0 0 1 12 7a4 4 0 0 1 7 3.5C19 15.4 12 20 12 20z"/></svg>',
  person: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5S20 17 20 21"/></svg>',
};

export function aiNotice({ compact = false } = {}) {
  return `<p class="ai-notice" role="note"><span class="ai-dot" aria-hidden="true">✦</span> ${esc(AI_NOTICE)}${
    compact ? '' : '<span class="ai-notice-extra">AI can change faces, proportions and print placement. Always check the original photo beside the result.</span>'
  }</p>`;
}

export function toastView(state) {
  if (!state.toast) return '<div class="toast-region" role="status" aria-live="polite"></div>';
  return `<div class="toast-region" role="status" aria-live="polite">
    <div class="toast toast-${esc(state.toast.tone)}">${esc(state.toast.message)}
      <button class="toast-close" data-action="dismiss-toast" aria-label="Dismiss message">×</button>
    </div>
  </div>`;
}

export function busyOverlay(state) {
  if (!state.busy) return '';
  return `<div class="busy" role="status" aria-live="assertive" aria-busy="true">
    <div class="busy-card">
      <div class="spinner" aria-hidden="true"></div>
      <p>${esc(state.busy)}</p>
      <p class="small">Keep this screen open. Your photo is only sent to Cloudflare Workers AI with your consent.</p>
    </div>
  </div>`;
}

export function characterStrip(selectedId) {
  return `<div class="character-strip" role="radiogroup" aria-label="Choose a Ntoma character">
    ${CHARACTERS.map(
      (c) => `
      <button class="character-chip ${selectedId === c.id ? 'selected' : ''}" role="radio" aria-checked="${selectedId === c.id}"
        data-action="pick-character" data-id="${esc(c.id)}">
        ${imageTag(characterImagePath(c.id), `${c.name}, a fictional Ntoma model`, { cls: 'character-img' })}
        <span>${esc(c.name)}</span>
      </button>`
    ).join('')}
  </div>`;
}

/** Small garment thumbnail used in lists. */
export function garmentThumb(design, size = 'sm') {
  const src = design.generated || design.fabric;
  if (src) return imageTag(src, `${styleById(design.styleId).name} preview`, { cls: `thumb ${size}` });
  return `<div class="thumb-art ${size}" aria-hidden="true">${styleArt(design.styleId)}</div>`;
}

export function chips(items, { active, action, dataKey = 'value' } = {}) {
  return `<div class="chips" role="group">
    ${items
      .map(
        (item) =>
          `<button class="chip ${active === item ? 'active' : ''}" data-action="${esc(action)}" data-${dataKey}="${esc(item)}" aria-pressed="${
            active === item
          }">${esc(item)}</button>`
      )
      .join('')}
  </div>`;
}

export function skeletonGrid(count = 6) {
  return `<div class="feed" aria-hidden="true">${Array.from({ length: count })
    .map(() => '<div class="skeleton-card"><div class="skeleton"></div></div>')
    .join('')}</div>`;
}

export function emptyState({ icon = '♡', title, body, action }) {
  return `<div class="empty">
    <div class="empty-icon" aria-hidden="true">${icon}</div>
    <h2>${esc(title)}</h2>
    <p>${esc(body)}</p>
    ${action || ''}
  </div>`;
}

export function sectionTitle(eyebrow, title, sub) {
  return `<div class="section-head">
    <p class="eyebrow">${esc(eyebrow)}</p>
    <h2>${esc(title)}</h2>
    ${sub ? `<p class="sub">${esc(sub)}</p>` : ''}
  </div>`;
}

export function footer() {
  return `<footer class="site-footer">
    <div>
      <strong>ntoma.</strong>
      <p>Ghana-inspired fashion inspiration, made on your phone.</p>
    </div>
    <nav aria-label="Footer">
      <button class="link" data-action="nav" data-page="discover">Discover</button>
      <button class="link" data-action="nav" data-page="saved">My designs</button>
      <button class="link" data-action="nav" data-page="privacy">Privacy</button>
      <button class="link" data-action="nav" data-page="support">Support</button>
    </nav>
    <p class="small">AI-generated fashion inspiration — not a guarantee of actual fit, tailoring accuracy, fabric behavior, or final garment appearance.</p>
  </footer>`;
}

/** Reusable "choose a fabric" block used in the fabric step. */
export function fabricSlot(design, key, { title, help, useKey } = {}) {
  const value = design[key];
  return `<div class="card fabric-slot">
    <div class="fabric-slot-head">
      <h3>${esc(title)}</h3>
      ${value ? '<span class="pill pill-ok">Added</span>' : '<span class="pill">Optional</span>'}
    </div>
    <p class="small">${esc(help)}</p>
    ${
      value
        ? `<div class="fabric-preview">
            ${imageTag(value, title, { cls: 'fabric-img' })}
            <div class="fabric-actions">
              <label class="btn btn-secondary btn-sm">
                Change photo
                <input type="file" accept="image/jpeg,image/png,image/webp" data-input="pick-image" data-key="${esc(key)}" hidden>
              </label>
              <button class="btn btn-ghost btn-sm" data-action="remove-asset" data-key="${esc(key)}">Remove</button>
            </div>
          </div>`
        : `<label class="uploader">
            <span class="uploader-icon" aria-hidden="true">＋</span>
            <span><strong>Add fabric photo</strong><small>JPG, PNG or WebP · up to 12 MB</small></span>
            <input type="file" accept="image/jpeg,image/png,image/webp" data-input="pick-image" data-key="${esc(key)}" hidden>
          </label>`
    }
    ${
      useKey
        ? `<label class="field"><span>Use this fabric for</span>
            <select data-input="set-field" data-field="${esc(useKey)}">
              ${['Top', 'Skirt or trousers', 'Sleeves', 'Border or trim', 'Whole outfit']
                .map((u) => `<option ${design[useKey] === u ? 'selected' : ''}>${esc(u)}</option>`)
                .join('')}
            </select></label>`
        : ''
    }
  </div>`;
}
