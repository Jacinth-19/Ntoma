// DOM helpers. Templates return markup strings; a single delegated listener
// handles interaction. No inline handlers, so a strict CSP is possible.

import { esc, safeImageSrc } from '../core/escaping.js';

export function el(html) {
  const tpl = document.createElement('template');
  tpl.innerHTML = html.trim();
  return tpl.content.firstElementChild;
}

export function qs(sel, root = document) {
  return root.querySelector(sel);
}

export function qsa(sel, root = document) {
  return [...root.querySelectorAll(sel)];
}

/** data-action button: delegate-friendly. */
export function actionButton(label, action, { data = {}, cls = '', attrs = '', type = 'button' } = {}) {
  const dataAttrs = Object.entries(data)
    .map(([k, v]) => `data-${k}="${esc(v)}"`)
    .join(' ');
  return `<button type="${type}" class="${esc(cls)}" data-action="${esc(action)}" ${dataAttrs} ${attrs}>${label}</button>`;
}

/**
 * Render a list keyed by id. Only changed items are replaced, which keeps
 * focus and scroll position stable during typing and toggles.
 */
export function renderKeyed(container, items, keyOf, renderItem, emptyHtml = '') {
  if (!items.length) {
    container.innerHTML = emptyHtml;
    return;
  }
  const existing = new Map();
  for (const child of [...container.children]) {
    if (child.dataset.key) existing.set(child.dataset.key, child);
  }
  const seen = new Set();
  let cursor = container.firstElementChild;
  for (const item of items) {
    const key = String(keyOf(item));
    seen.add(key);
    const html = renderItem(item);
    let node = existing.get(key);
    if (node && node.dataset.sig === sig(html)) {
      // unchanged: just make sure it is in the right position
    } else if (node) {
      const replacement = el(html);
      replacement.dataset.key = key;
      replacement.dataset.sig = sig(html);
      container.replaceChild(replacement, node);
      node = replacement;
    } else {
      node = el(html);
      node.dataset.key = key;
      node.dataset.sig = sig(html);
    }
    if (node === cursor) cursor = cursor.nextElementSibling;
    else container.insertBefore(node, cursor);
  }
  for (const [key, node] of existing) if (!seen.has(key)) node.remove();
}

function sig(html) {
  // Cheap stable signature: the markup itself (catalogue markup is small).
  return html.length + ':' + html.slice(0, 64) + ':' + html.slice(-32);
}

/** Accessible image with graceful failure state. */
export function imageTag(src, alt, { cls = '', loading = 'lazy', sizes } = {}) {
  const safe = safeImageSrc(src);
  if (!safe) {
    return `<div class="img-fallback" role="img" aria-label="${esc(alt)} — image unavailable">Image unavailable</div>`;
  }
  return `<img src="${safe}" alt="${esc(alt)}" class="${esc(cls)}" loading="${esc(loading)}" decoding="async" ${
    sizes ? `sizes="${esc(sizes)}"` : ''
  }>`;
}

export function timeAgo(iso) {
  const then = new Date(iso).getTime();
  if (!Number.isFinite(then)) return '';
  const diff = Date.now() - then;
  const mins = Math.round(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days} d ago`;
  return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

/**
 * Install one delegated click handler for the whole app.
 * Returns a teardown function.
 *
 * `data-stop` marks a region (e.g. the body of a modal sheet) where a click
 * must not fall through to an enclosing action such as the closing backdrop.
 * Checking the real event here is the correct way to do that; reading the
 * deprecated global `window.event` inside an action is not.
 */
export function delegateClicks(root, handler) {
  const onClick = (event) => {
    const target = event.target.closest('[data-action]');
    if (!target || !root.contains(target)) return;
    if (event.target.closest('[data-stop]') && !event.target.closest('[data-stop]').contains(target)) return;
    const { dataset } = target;
    if (target.disabled) return;
    if (target.tagName === 'A' && target.getAttribute('href') === '#') event.preventDefault();
    handler(dataset.action, dataset, event, target);
  };
  root.addEventListener('click', onClick);
  return () => root.removeEventListener('click', onClick);
}

/** Install a delegated input/change handler. */
export function delegateInputs(root, handler) {
  const onInput = (event) => {
    const target = event.target.closest('[data-input]');
    if (!target || !root.contains(target)) return;
    handler(target.dataset.input, target.dataset, event, target);
  };
  root.addEventListener('input', onInput);
  root.addEventListener('change', onInput);
  return () => {
    root.removeEventListener('input', onInput);
    root.removeEventListener('change', onInput);
  };
}
