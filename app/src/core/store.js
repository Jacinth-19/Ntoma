// Tiny observable store. No framework: a single reducer-free object plus
// subscribers keeps the diff small and the runtime cheap on low-end phones.

const listeners = new Set();

export const state = {
  // navigation
  page: 'home',
  history: [],

  // account
  session: null, // { access_token, refresh_token, user:{id,email}, expires_at }
  profile: null, // { id, display_name, ... }
  cloudStatus: 'signed-out', // signed-out | loading | ready | error
  cloudError: '',

  // catalogue / discovery
  catalogue: [],
  catalogueStatus: 'idle', // idle | loading | ready | error | blocked
  catalogueError: '',
  catalogueSource: 'static', // static | live
  feedFilter: { occasion: 'All', garment: 'All', q: '' },
  likeBusy: new Set(),

  // design workspace
  design: null, // created by core/design.js
  designs: [], // saved designs (cloud or local)
  designsStatus: 'idle',
  saveInProgress: false,
  match: null, // last fabric match result

  // transient ui
  toast: null,
  busy: null, // string label while a blocking action runs
  sheet: null, // 'filters' | 'share' | null
};

/** Read the current state (always the live object). */
export function getState() {
  return state;
}

/** Shallow-merge a patch into state and notify subscribers. */
export function setState(patch) {
  let changed = false;
  for (const [k, v] of Object.entries(patch)) {
    if (state[k] !== v) {
      state[k] = v;
      changed = true;
    }
  }
  if (changed) notify();
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

let scheduled = false;
function notify() {
  if (scheduled) return;
  scheduled = true;
  // Coalesce multiple setState calls in the same tick into one render.
  queueMicrotask(() => {
    scheduled = false;
    for (const fn of listeners) {
      try {
        fn(state);
      } catch (err) {
        // A broken subscriber must not take the whole app down.
        console.error('render subscriber failed', err);
      }
    }
  });
}

let toastTimer = null;
/** Show a short-lived inline message (never uses alert()). */
export function toast(message, tone = 'info', ms = 4200) {
  state.toast = { message: String(message), tone, id: Date.now() };
  notify();
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    state.toast = null;
    notify();
  }, ms);
}
