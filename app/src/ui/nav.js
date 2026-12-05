// Bottom navigation: a curved bar with icon-only buttons.
//
// ABOUT "FLUTTER'S CURVED NAV BAR"
// This app is vanilla HTML/CSS/JS — there is no Flutter runtime here, and
// adding one would mean shipping a second framework to render five buttons.
// What this file does instead is reproduce the *behaviour and feel* of
// Flutter's curved_navigation_bar package faithfully:
//   • a bar whose top edge dips into a concave notch,
//   • an animated indicator that slides between destinations,
//   • spring-like motion on selection (overshoot, then settle),
//   • icons only, no labels, with the label carried by the accessible name.
// The curve is drawn as a real SVG path so it scales with the bar and is not a
// rounded rectangle pretending to be a curve.

import { esc } from '../core/escaping.js';

const DESTINATIONS = [
  { page: 'home', icon: 'home', label: 'Home' },
  { page: 'discover', icon: 'grid', label: 'Discover' },
  { page: 'create', icon: 'plus', label: 'Create a look', primary: true },
  { page: 'saved', icon: 'heart', label: 'Saved' },
  { page: 'account', icon: 'person', label: 'You' },
];

const CREATE_PAGES = ['style', 'fabric', 'character', 'create', 'compare', 'match'];

const ICONS = {
  home: '<path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6.2h-5V21H5a1 1 0 0 1-1-1z"/>',
  grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
  plus: '<path d="M12 5.5v13M5.5 12h13"/>',
  heart: '<path d="M12 20.3 4.9 13.4A4.6 4.6 0 0 1 11.4 6.8L12 7.4l.6-.6a4.6 4.6 0 0 1 6.5 6.6z"/>',
  person: '<circle cx="12" cy="8" r="3.7"/><path d="M4.8 20.5c0-3.8 3.3-6.2 7.2-6.2s7.2 2.4 7.2 6.2"/>',
};

function icon(name, cls = '') {
  return `<svg class="${cls}" viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor"
    stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`;
}

/** Index of the active destination for the current page, or -1. */
export function activeIndex(page) {
  const direct = DESTINATIONS.findIndex((d) => d.page === page);
  if (direct >= 0) return direct;
  if (CREATE_PAGES.includes(page)) return DESTINATIONS.findIndex((d) => d.page === 'create');
  return -1;
}

export function bottomNav(state) {
  const active = activeIndex(state.page);
  const n = DESTINATIONS.length;
  // Indicator geometry, in percent of the bar width, so it scales on any phone.
  const slot = 100 / n;
  const left = active < 0 ? 0 : active * slot + slot / 2;

  // The notch is drawn in a 0..100 x 0..64 viewBox and stretched with
  // preserveAspectRatio="none" so the curve matches the real bar proportions.
  const curve = `M0,14 C18,14 20,44 50,44 C80,44 82,14 100,14 L100,64 L0,64 Z`;

  return `<nav class="curved-nav" aria-label="Primary" data-active="${active}">
    <svg class="curved-nav-bg" viewBox="0 0 100 64" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="navSheen" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#ffffff" stop-opacity="0.85"/>
          <stop offset="1" stop-color="#ffffff" stop-opacity="1"/>
        </linearGradient>
      </defs>
      <path d="${curve}" fill="url(#navSheen)" stroke="rgba(36,26,18,0.09)" stroke-width="0.4" vector-effect="non-scaling-stroke"/>
    </svg>

    ${
      active >= 0
        ? `<span class="curved-nav-indicator" style="--x:${left}%" aria-hidden="true"></span>`
        : ''
    }

    <div class="curved-nav-slots">
      ${DESTINATIONS.map(
        (d, i) => `<button
          class="curved-nav-btn ${d.primary ? 'is-primary' : ''} ${i === active ? 'is-active' : ''}"
          data-action="nav" data-page="${d.page}"
          aria-label="${esc(d.label)}"
          aria-current="${i === active ? 'page' : 'false'}">
          <span class="curved-nav-icon">${icon(d.icon)}</span>
        </button>`
      ).join('')}
    </div>
  </nav>`;
}

export { DESTINATIONS };
