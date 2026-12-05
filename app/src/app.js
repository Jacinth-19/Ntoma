// Ntoma app shell: routing, delegated events, and the actions that touch
// cloud/AI. Views stay pure functions of state; everything side-effecting is
// here so it can be tested and reasoned about in one place.

import { state, setState, subscribe, toast } from './core/store.js';
import { esc } from './core/escaping.js';
import { newDesign, snapshotDesign, ASSET_KEYS } from './core/design.js';
import { STYLES, styleById } from './core/styles.js';
import { DOCUMENT_TITLES } from './core/constants.js';
import { validatePickedFile, fileToDataUrl, normaliseImage, dominantColours, buildFabricAtlas, squareThumb } from './core/images.js';
import { matchFabric } from './core/catalogue.js';
import { loadCatalogue } from './core/catalogue.js';
import { describePixels } from './core/match.js';
import { recommendStyles } from './core/recommend.js';
import { buildTailorSheetPdf, tailorSheetLinesFromDesign } from './core/pdf.js';
import { downloadPreview, downloadTailorSheet, shareDesign, dataUrlToBlob } from './core/export.js';
import { characterById } from './core/characters.js';
import { createCloud, readLocalDesigns, localSaveDesign, localDeleteDesign, localSetFavourite } from './cloud/cloud.js';
import { createApi, friendly } from './cloud/api.js';
import { appHeader, toastView, busyOverlay, footer } from './ui/components.js';
import { bottomNav } from './ui/nav.js';
import { onboardingView, ONBOARDING_KEY, ONBOARDING_STEPS } from './ui/onboarding.js';
import {
  addNotification, listNotifications, unreadCount, markRead, markAllRead, clearNotifications,
  loadNotificationPrefs, setNotificationPref, isAllowed, NOTIFICATION_COPY, NOTIFICATION_PREFS_DEFAULT, relativeTime,
} from './core/notifications.js';
import { delegateClicks, delegateInputs, imageTag } from './ui/dom.js';
import { homeView } from './ui/views-home.js';
import { discoverView, matchView, lookSheet, filteredLooks } from './ui/views-discover.js';
import { styleView, fabricView, characterView, createView, stepRail } from './ui/views-design.js';
import { savedView, accountView, supportView, privacyView, deleteAccountView } from './ui/views-library.js';

const config = window.NTOMA_CONFIG || {};
const cloud = createCloud(config);
const api = createApi({ baseUrl: config.gatewayUrl || '', getToken: () => cloud.accessToken() });

// extra transient state owned by the shell
Object.assign(state, {
  design: newDesign(),
  compare: [],
  savedTab: 'all',
  styleFilter: 'All',
  recommendAnswers: { occasion: 'Everyday', fabric: 'Not sure', stretch: 'Not sure', fit: 'Regular', garment: 'Any', sleeve: 'Short sleeves' },
  suggestions: [],
  helpOpen: false,
  authMode: 'signin',
  // Onboarding and notifications. `onboarding` is decided synchronously in
  // boot() from localStorage so the first paint is already the right screen.
  onboarding: null,      // null = undecided, 0..2 = step, 'done' = finished
  notifOpen: false,
  notifications: [],
  notifPrefs: loadNotificationPrefs(),
  authError: '',
  authNotice: '',
  authBusy: false,
  authEmail: '',
  fabricColours: [],
  deleteAck: false,
  deleteAck: false,
  deleteTyped: '',
  deleteInProgress: false,
  deleteError: '',
  openLookId: null,
});

const app = document.getElementById('app');
let lookCache = new Map();

// ------------------------------------------------------------------ routing
const ROUTES = new Set(['home', 'discover', 'match', 'style', 'fabric', 'character', 'create', 'saved', 'account', 'support', 'privacy', 'delete-account']);

function navigate(page) {
  if (!ROUTES.has(page)) page = 'home';
  setState({
    page,
    openLookId: page === 'discover' ? state.openLookId : null,
    // A notification panel is a layer over the page; navigating dismisses it.
    notifOpen: false,
    toast: page === state.page ? state.toast : null,
  });
  document.title = DOCUMENT_TITLES[page] || 'Ntoma';
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
}

function render() {
  const page = state.page;
  let body = '';
  switch (page) {
    case 'discover': body = discoverView(state); break;
    case 'match': body = matchView(state); break;
    case 'style': body = styleView(state); break;
    case 'fabric': body = fabricView(state); break;
    case 'character': body = characterView(state); break;
    case 'create': body = createView(state); break;
    case 'saved': body = savedView(state); break;
    case 'account': body = accountView(state); break;
    case 'support': body = supportView(state); break;
    case 'privacy': body = privacyView(); break;
    case 'delete-account': body = deleteAccountView(state); break;
    default: body = homeView(state);
  }
  const overlay = state.openLookId ? lookSheet(state, lookCache.get(state.openLookId)) : '';

  // Notification panel is a layer above the page but below onboarding.
  const notifLayer = state.notifOpen ? notificationsView(state) : '';

  // Onboarding owns the whole screen until it is finished or skipped.
  if (state.onboarding !== 'done' && state.onboarding !== null) {
    app.innerHTML = onboardingView({ step: state.onboarding || 0, photos: state.onboardingPhotos || [] });
    return;
  }

  app.innerHTML = `<div class="page-enter">${appHeader(state)}${body}${footer()}${overlay}${notifLayer}</div>${toastView(state)}${busyOverlay(state)}${bottomNav(state)}`;
}

// ------------------------------------------------------------- notifications
function notificationsView(state) {
  const items = state.notifications || [];
  const prefs = state.notifPrefs || {};
  const anyOn = Object.values(prefs).some(Boolean);
  return `<div class="notif-panel" role="dialog" aria-modal="true" aria-labelledby="notif-h">
    <div class="notif-head">
      <h2 id="notif-h">Notifications</h2>
      <div class="row-actions">
        ${items.some((n) => !n.read) ? '<button class="btn btn-secondary btn-sm" data-action="notif-read-all">Mark all read</button>' : ''}
        <button class="btn btn-ghost btn-sm" data-action="notif-close">Close</button>
      </div>
    </div>
    <div class="notif-list">
      ${
        items.length
          ? items
              .map((n) => {
                const copy = NOTIFICATION_COPY[n.kind];
                if (!copy) return '';
                return `<button class="notif-item ${n.read ? '' : 'unread'}" data-action="notif-open" data-id="${esc(n.id)}">
                  <span class="notif-dot" aria-hidden="true"></span>
                  <span>
                    <p class="notif-title">${esc(copy.title)}</p>
                    <p class="notif-body">${esc(n.detail || copy.body)}</p>
                    <p class="notif-when">${esc(relativeTime(n.at))}</p>
                  </span>
                </button>`;
              })
              .join('')
          : `<div class="notif-empty">
               <h3>Nothing yet</h3>
               <p class="small">When a preview is ready or a sheet is made, it shows up here. Ntoma does not send messages to win you back.</p>
             </div>`
      }
      ${
        anyOn
          ? ''
          : `<p class="small muted" style="padding:14px 18px">Every notification type is turned off in settings.</p>`
      }
      ${items.length ? '<div style="padding:18px"><button class="btn btn-ghost btn-sm" data-action="notif-clear">Clear all</button></div>' : ''}
    </div>
  </div>`;
}

/** Persist that onboarding is done and render the app behind it. */
function finishOnboarding() {
  try {
    localStorage.setItem(ONBOARDING_KEY, JSON.stringify({ done: true, at: Date.now() }));
  } catch {
    /* private mode: onboarding simply shows again next time */
  }
  setState({ onboarding: 'done' });
}

// Warm the first two photographs while the person reads screen one, so the
// second screen is never a blank panel. Failure is silent by design.
function prefetchOnboardingPhotos(photos) {
  if (typeof Image === 'undefined') return;
  for (const p of photos.slice(0, 2)) {
    try {
      const img = new Image();
      img.decoding = 'async';
      img.src = p.src;
    } catch {
      /* ignore */
    }
  }
}

/** Record a notification only if the person has that type switched on. */
function notify(kind, opts) {
  if (!isAllowed(kind, state.notifPrefs)) return;
  const list = addNotification(kind, opts);
  setState({ notifications: list, unreadCount: unreadCount(list) });
}

// ------------------------------------------------------------------ actions
const actions = {
  nav(ds) {
    navigate(ds.page);
  },
  'start-design'() {
    setState({ design: newDesign({ fabric: state.design.fabric || null }) });
    navigate('style');
  },
  'start-style'(ds) {
    setState({ design: { ...newDesign({ fabric: state.design.fabric || null }), styleId: ds.style } });
    navigate('fabric');
  },
  'pick-style'(ds) {
    const d = { ...state.design, styleId: ds.style };
    if (ds.applySleeve) d.sleeve = ds.applySleeve;
    setState({ design: d });
  },
  'filter-styles'(ds) {
    setState({ styleFilter: ds.value });
  },
  'pick-character'(ds) {
    setState({ design: { ...state.design, characterId: ds.id, characterMode: 'character' } });
  },
  'set-mode'(ds) {
    setState({ design: { ...state.design, characterMode: ds.mode } });
  },
  'remove-asset'(ds) {
    const d = { ...state.design, [ds.key]: null };
    if (ds.key === 'fabric') Object.assign(d, { fabricAnalysis: '', fabricAnalysisStatus: 'idle', fabricColours: [] });
    if (ds.key === 'photo') Object.assign(d, { photoConsent: false, photoConsentAt: null, photoConsentVersion: null });
    setState({ design: d, fabricColours: ds.key === 'fabric' ? [] : state.fabricColours });
  },
  'suggest-styles'() {
    setState({ suggestions: recommendStyles(state.recommendAnswers, STYLES.length) });
  },
  'open-look'(ds) {
    setState({ openLookId: ds.id });
  },
  'close-sheet'() {
    // Backdrop clicks are guarded separately in bindSheetGuards(), which sees
    // the real event; this action only runs for explicit close controls and the
    // Escape key. (It previously consulted the deprecated `window.event`.)
    setState({ openLookId: null });
  },
  'filter-occasion'(ds) {
    setState({ feedFilter: { ...state.feedFilter, occasion: ds.value } });
  },
  'filter-garment'(ds) {
    setState({ feedFilter: { ...state.feedFilter, garment: ds.value } });
  },
  'clear-filters'() {
    setState({ feedFilter: { occasion: 'All', garment: 'All', q: '' } });
  },
  'reload-catalogue'() {
    initCatalogue();
  },
  'like-look'(ds) {
    likeLook(ds.id);
  },
  // Carry a discovery look into the try-on flow: preselect the matching Ntoma
  // style, keep any fabric the person already photographed, and skip straight
  // to the step that still needs input. Nothing about the look is presented as
  // fabric analysis — it only seeds the style preset.
  'try-this-look'(ds) {
    const look = lookCache.get(ds.id);
    const styleId = look?.styles?.[0] || 'kaba-slit';
    const next = { ...newDesign({ fabric: state.design.fabric || null }), styleId, inspiration: look?.image?.src || null };
    setState({ design: next, openLookId: null });
    toast(next.fabric ? 'Style selected. Choose how to model it.' : 'Style selected. Add your fabric photo next.');
    navigate(next.fabric ? 'character' : 'fabric');
  },
  'use-look-style'(ds) {
    const look = lookCache.get(ds.id);
    const styleId = look?.styles?.[0] || 'kaba-slit';
    setState({
      design: { ...newDesign({ fabric: state.design.fabric || null }), styleId, inspiration: look?.image?.src || null },
      openLookId: null,
    });
    navigate('fabric');
  },
  'design-from-fabric'() {
    navigate('style');
  },
  'run-match'() {
    runMatch();
  },
  'dismiss-toast'() {
    setState({ toast: null });
  },

  // ------------------------------------------------------------- onboarding
  'onboard-next'(ds) {
    const step = Math.min(Number(ds.step) || 0, ONBOARDING_STEPS - 1);
    setState({ onboarding: step });
    document.documentElement.style.setProperty('--onboard-step', String(step));
  },
  'onboard-go'(ds) {
    setState({ onboarding: Math.max(0, Math.min(Number(ds.step) || 0, ONBOARDING_STEPS - 1)) });
  },
  'onboard-skip'() {
    finishOnboarding();
  },
  'onboard-done'() {
    finishOnboarding();
  },

  // ----------------------------------------------------------- notifications
  'notif-open-panel'() {
    const list = listNotifications();
    setState({ notifOpen: true, notifications: list, unreadCount: unreadCount(list) });
  },
  'notif-close'() {
    setState({ notifOpen: false });
  },
  'notif-read-all'() {
    const list = markAllRead();
    setState({ notifications: list, unreadCount: 0 });
  },
  'notif-open'(ds) {
    const list = markRead(ds.id);
    setState({ notifications: list, unreadCount: unreadCount(list) });
  },
  'notif-clear'() {
    const list = clearNotifications();
    setState({ notifications: list, unreadCount: 0 });
  },
  'saved-tab'(ds) {
    setState({ savedTab: ds.tab });
  },
  'toggle-favourite'(ds) {
    toggleFavourite(ds.id);
  },
  'toggle-compare'(ds) {
    const id = ds.id;
    let next = [...state.compare];
    if (next.includes(id)) next = next.filter((x) => x !== id);
    else {
      next.push(id);
      if (next.length > 2) next = next.slice(-2);
    }
    setState({ compare: next });
  },
  'compare-open'() {
    document.getElementById('compare')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  },
  'compare-clear'() {
    setState({ compare: [] });
  },
  'delete-saved'(ds) {
    deleteDesign(ds.id);
  },
  'open-saved'(ds) {
    const design = state.designs.find((d) => d.id === ds.id);
    if (!design) return;
    setState({ design: { ...newDesign(), ...design } });
    navigate('create');
  },
  'generate'() {
    generate();
  },
  'analyse-fabric'() {
    analyseFabric();
  },
  'clear-fabric-analysis'() {
    setState({ design: { ...state.design, fabricAnalysis: '' } });
  },
  'download-preview'() {
    run('Preparing your download…', async () => {
      await downloadPreview(state.design);
      toast('Labelled PNG downloaded.', 'ok');
    });
  },
  'share-design'() {
    run(null, async () => {
      const result = await shareDesign(state.design);
      if (result.cancelled) return;
      toast(result.shared ? 'Shared.' : result.reason || 'Sharing is not available here.', result.shared ? 'ok' : 'error');
    });
  },
  'tailor-pdf'() {
    run('Building your tailor sheet…', async () => {
      const d = state.design;
      const bytes = buildTailorSheetPdf({
        lines: tailorSheetLinesFromDesign(d, styleById(d.styleId)),
        images: ASSET_KEYS.filter((k) => d[k]).map((k) => ({ label: assetLabel(k) })),
        createdAt: new Date().toISOString(),
      });
      await downloadTailorSheet(bytes);
      toast('Tailor sheet downloaded.', 'ok');
    });
  },
  'save-design'() {
    saveDesign();
  },
  'toggle-auth-mode'() {
    setState({ authMode: state.authMode === 'signup' ? 'signin' : 'signup', authError: '', authNotice: '' });
  },
  'auth-submit'() {
    submitAuth();
  },
  'sign-out'() {
    doSignOut();
  },
  /**
   * Real account deletion. The previous version set a local flag and showed a
   * toast claiming support would follow up — nothing was deleted and there was
   * no queue for support to work from. Apple rejects that in review, and it was
   * simply untrue. This calls the database function and reports the outcome.
   */
  async 'delete-account-now'() {
    if (state.deleteInProgress) return;
    setState({ deleteInProgress: true, deleteError: '' });
    try {
      const result = await cloud.deleteAccount();
      const removed = Number(result?.designsRemoved || 0);
      notify('account-deleted', { dedupeKey: 'deleted' });
      toast(
        removed > 0 ? `Account and ${removed} design${removed === 1 ? '' : 's'} deleted.` : 'Account deleted.',
        'ok'
      );
      setState({
        session: null,
        user: null,
        designs: [],
        design: newDesign(),
        deleteAck: false,
        deleteTyped: '',
        deleteInProgress: false,
        page: 'home',
      });
      navigate('home');
    } catch (err) {
      setState({
        deleteInProgress: false,
        deleteError: err?.message || 'Could not delete the account. Nothing was changed — please try again.',
      });
    }
  },
};

function assetLabel(key) {
  return (
    { fabric: 'Main fabric', fabric2: 'Second fabric', fabric3: 'Third fabric', fabric4: 'Fourth fabric', inspiration: 'Style inspiration', garment: 'Finished garment', photo: 'Original photo', generated: 'AI preview' }[key] || key
  );
}

async function run(label, fn) {
  if (label) setState({ busy: label });
  try {
    await fn();
  } catch (err) {
    toast(err.message || 'Something went wrong.', 'error');
  } finally {
    setState({ busy: null });
  }
}

// -------------------------------------------------------------- image intake
async function handlePickImage(key, input) {
  const file = input.files?.[0];
  input.value = '';
  if (!file) return;
  const check = await validatePickedFile(file);
  if (!check.ok) {
    toast(check.reason, 'error');
    return;
  }
  try {
    await run('Preparing your photo…', async () => {
      const raw = await fileToDataUrl(file);
      const normalised = await normaliseImage(raw, { maxSide: 1400, quality: 0.85 });
      const patch = { ...state.design, [key]: normalised };
      if (key === 'fabric') {
        Object.assign(patch, { fabricAnalysis: '', fabricAnalysisStatus: 'idle', fabricAnalysisError: '' });
        const colours = await dominantColours(normalised, 5);
        setState({ design: patch, fabricColours: colours });
      } else if (key === 'photo') {
        Object.assign(patch, { photoConsent: false, photoConsentAt: null });
        setState({ design: patch });
      } else {
        setState({ design: patch });
      }
      if (key === 'fabric') setState({ match: null });
      toast('Photo added.', 'ok', 1800);
    });
  } catch (err) {
    toast(err.message, 'error');
  }
}

async function runMatch() {
  const d = state.design;
  if (!d.fabric) return;
  await run('Comparing your fabric…', async () => {
    const pixelsOf = async (src) => {
      const img = await new Promise((resolve, reject) => {
        const el = new Image();
        el.crossOrigin = 'anonymous';
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('image'));
        el.src = src;
      });
      const canvas = document.createElement('canvas');
      const scale = Math.min(1, 160 / Math.max(img.width, img.height));
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      return ctx.getImageData(0, 0, canvas.width, canvas.height);
    };
    const result = await matchFabric(d.fabric, state.catalogue, pixelsOf);
    setState({ match: result });
  });
}

// ------------------------------------------------------------------- server
async function analyseFabric() {
  const d = state.design;
  if (!d.fabric || !d.fabricAnalysisConsent) return;
  setState({ design: { ...d, fabricAnalysisStatus: 'working', fabricAnalysisError: '' } });
  const analysed = d.fabric;
  try {
    const data = await api.analyseFabric({ fabricDataUrl: analysed, consent: true });
    if (state.design.fabric !== analysed) {
      toast('The fabric photo changed, so the old analysis was discarded.', 'info');
      setState({ design: { ...state.design, fabricAnalysisStatus: 'idle' } });
      return;
    }
    setState({ design: { ...state.design, fabricAnalysis: data.analysis, fabricAnalysisStatus: 'done' } });
  } catch (err) {
    setState({
      design: { ...state.design, fabricAnalysisStatus: 'error', fabricAnalysisError: err.message || friendly(err.code).message },
    });
  }
}

async function generate() {
  const d = state.design;
  if (!cloud.user) {
    toast('Sign in to create AI previews.', 'error');
    navigate('account');
    return;
  }
  if (d.characterMode === 'character' && (!d.characterId || !d.characterConsent)) {
    toast('Choose a character and confirm the checkbox first.', 'error');
    return;
  }
  if (d.characterMode === 'photo' && (!d.photo || !d.photoConsent)) {
    toast('Add your photo and tick the consent box first.', 'error');
    return;
  }
  if (!d.fabric) {
    toast('Add your fabric photo first.', 'error');
    return;
  }
  setState({ design: { ...d, generationStatus: 'working', generationError: '' } });
  try {
    const [fabric, fabric2, inspiration, garment, photo] = await Promise.all([
      normaliseImage(d.fabric, { maxSide: 840 }),
      d.fabric2 ? buildFabricAtlas(d, 840) : null,
      d.inspiration ? normaliseImage(d.inspiration, { maxSide: 720 }) : null,
      d.garment ? normaliseImage(d.garment, { maxSide: 840 }) : null,
      d.characterMode === 'photo' && d.photo ? normaliseImage(d.photo, { maxSide: 840 }) : d.characterId ? await characterToJpeg(d.characterId) : null,
    ]);
    const payload = {
      consent: true,
      photo,
      fabric,
      fabric2,
      inspiration,
      garment,
      style: styleById(d.styleId).name,
      styleId: d.styleId,
      sleeve: d.sleeve,
      neck: d.neck,
      length: d.length,
      silhouette: d.silhouette,
      top: d.top,
      bottom: d.bottom,
      details: d.details,
      description: d.description,
      view: d.view,
      fit: d.fit,
      tryOnMode: d.tryOnMode,
      garmentCategory: d.garmentCategory,
      characterId: d.characterMode === 'character' ? d.characterId : null,
      characterMode: d.characterMode,
      photoConsent: d.characterMode === 'photo' ? { version: 'ntoma-photo-consent-v1', at: d.photoConsentAt } : null,
    };
    const data = await api.generate({ payload });
    setState({
      design: { ...state.design, generated: data.image, generatedAt: new Date().toISOString(), generationStatus: 'done' },
    });
    toast('Preview ready. Check it against the original.', 'ok');
    notify('preview-ready', { dedupeKey: 'preview' });
  } catch (err) {
    setState({
      design: { ...state.design, generationStatus: 'error', generationError: err.message || 'Preview failed.' },
    });
  }
}

const characterJpegCache = new Map();
async function characterToJpeg(characterId) {
  if (characterJpegCache.has(characterId)) return characterJpegCache.get(characterId);
  const src = `assets/characters/${characterId}.svg`;
  const img = await new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Character image unavailable.'));
    el.src = src;
  });
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 1280;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f6efe4';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const scale = Math.min(canvas.width / img.width, canvas.height / img.height);
  const w = img.width * scale;
  const h = img.height * scale;
  ctx.drawImage(img, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
  const jpeg = canvas.toDataURL('image/jpeg', 0.9);
  characterJpegCache.set(characterId, jpeg);
  return jpeg;
}

// ------------------------------------------------------------------ library
async function saveDesign() {
  if (state.saveInProgress) return;
  setState({ saveInProgress: true });
  const design = snapshotDesign(state.design);
  try {
    if (cloud.user) {
      const id = await cloud.saveDesign(design);
      toast('Saved to your account.', 'ok');
      notify('design-saved', { dedupeKey: 'save' });
      await refreshDesigns();
      setState({ design: { ...state.design, id } });
    } else {
      const result = localSaveDesign(design);
      if (result.ok) {
        toast('Saved on this browser. Sign in to keep it across devices.', 'ok');
        notify('design-saved-local', { dedupeKey: 'save-local' });
        setState({ designs: readLocalDesigns() });
      }
    }
  } catch (err) {
    toast(err.message || 'Could not save this design.', 'error');
  } finally {
    setState({ saveInProgress: false });
  }
}

async function refreshDesigns() {
  if (cloud.user) {
    setState({ designsStatus: 'loading' });
    try {
      const designs = await cloud.listDesigns();
      setState({ designs, designsStatus: 'ready' });
    } catch (err) {
      setState({ designsStatus: 'error' });
      toast(err.message, 'error');
    }
  } else {
    setState({ designs: readLocalDesigns(), designsStatus: 'ready' });
  }
}

async function deleteDesign(id) {
  const design = state.designs.find((d) => d.id === id);
  if (!design) return;
  if (!confirm('Delete this design and its photos? This cannot be undone.')) return;
  try {
    if (cloud.user && design.assetPaths) {
      await cloud.deleteDesign(design);
      await refreshDesigns();
    } else {
      localDeleteDesign(id);
      setState({ designs: readLocalDesigns() });
    }
    setState({ compare: state.compare.filter((x) => x !== id) });
    toast('Design deleted.', 'ok');
  } catch (err) {
    toast(err.message, 'error');
  }
}

async function toggleFavourite(id) {
  const design = state.designs.find((d) => d.id === id);
  if (!design) return;
  const next = !design.favourite;
  try {
    if (cloud.user && design.assetPaths) {
      await cloud.setFavourite({ ...design, favourite: next });
    } else {
      localSetFavourite(id, next);
    }
    setState({ designs: state.designs.map((d) => (d.id === id ? { ...d, favourite: next } : d)) });
  } catch (err) {
    toast(err.message, 'error');
  }
}

async function likeLook(id) {
  const look = lookCache.get(id);
  if (!look) return;
  if (!state.session?.user) {
    toast('Sign in to save favourites to your account.', 'info');
    navigate('account');
    return;
  }
  // A like is stored on a small "favourites" design so it survives devices
  // without adding a second table.
  const existing = state.designs.find((d) => d.likedLookIds?.includes(id));
  try {
    if (existing) {
      const likedLookIds = existing.likedLookIds.filter((x) => x !== id);
      await cloud.saveDesign({ ...existing, likedLookIds });
      toast('Removed from favourites.', 'info');
    } else {
      await cloud.saveDesign({
        ...newDesign(),
        styleId: look.styles?.[0] || 'kaba-slit',
        likedLookIds: [id],
        favourite: true,
        notes: `Saved look: ${look.title}`,
      });
      toast('Saved to your favourites.', 'ok');
    }
    await refreshDesigns();
  } catch (err) {
    toast(err.message, 'error');
  }
}

// --------------------------------------------------------------------- auth
async function submitAuth() {
  const email = document.getElementById('auth-email')?.value?.trim() || '';
  const password = document.getElementById('auth-password')?.value || '';
  setState({ authError: '', authNotice: '', authEmail: email });
  if (!email || password.length < 6) {
    setState({ authError: 'Enter an email and a password of at least six characters.' });
    return;
  }
  setState({ authBusy: true });
  try {
    if (state.authMode === 'signup') {
      const { needsConfirmation } = await cloud.signUp(email, password);
      if (needsConfirmation) {
        setState({ authMode: 'signin', authNotice: 'Check your email to confirm your account, then sign in.' });
      } else {
        toast('Account created.', 'ok');
        navigate('saved');
      }
    } else {
      await cloud.signIn(email, password);
      toast('Signed in.', 'ok');
      navigate('saved');
    }
  } catch (err) {
    setState({ authError: err.message || 'Sign-in failed.' });
  } finally {
    setState({ authBusy: false });
  }
}

async function doSignOut() {
  await cloud.signOut();
  setState({ design: newDesign(), designs: readLocalDesigns(), compare: [] });
  navigate('home');
}

// -------------------------------------------------------------------- inputs
const inputs = {
  // Settings switches. Bound through the same delegated handler as every other
  // control, so no inline handlers exist and the CSP can stay strict.
  'notif-pref'(ds, _e, el) {
    const prefs = setNotificationPref(ds.kind, el.checked);
    setState({ notifPrefs: prefs });
    toast(el.checked ? 'On' : 'Off', 'ok');
  },
  'pick-image'(ds, _e, el) {
    handlePickImage(ds.key, el);
  },
  'set-field'(ds, _e, el) {
    // `deleteTyped` belongs to the deletion screen, not to the design being
    // edited, so it is routed explicitly rather than being smeared into state.
    if (ds.field === 'deleteTyped') {
      setState({ deleteTyped: el.value });
      return;
    }
    setState({ design: { ...state.design, [ds.field]: el.value } });
  },
  'set-measurement'(ds, _e, el) {
    setState({ design: { ...state.design, measurements: { ...state.design.measurements, [ds.key]: el.value } } });
  },
  'toggle-detail'(ds, _e, el) {
    const details = new Set(state.design.details || []);
    if (el.checked) details.add(ds.value);
    else details.delete(ds.value);
    setState({ design: { ...state.design, details: [...details] } });
  },
  'set-recommend'(ds, _e, el) {
    setState({ recommendAnswers: { ...state.recommendAnswers, [ds.key]: el.value } });
  },
  'filter-q'(ds, _e, el) {
    setState({ feedFilter: { ...state.feedFilter, q: el.value } });
  },
  'toggle-help'(ds, _e, el) {
    setState({ helpOpen: el.open });
  },
  'toggle-photo-consent'(ds, _e, el) {
    setState({
      design: {
        ...state.design,
        photoConsent: el.checked,
        photoConsentAt: el.checked ? new Date().toISOString() : null,
        photoConsentVersion: el.checked ? 'ntoma-photo-consent-v1' : null,
      },
    });
  },
  'toggle-character-consent'(ds, _e, el) {
    setState({ design: { ...state.design, characterConsent: el.checked } });
  },
  'toggle-fabric-analysis-consent'(ds, _e, el) {
    setState({ design: { ...state.design, fabricAnalysisConsent: el.checked } });
  },
  'toggle-match-consent'(ds, _e, el) {
    setState({ design: { ...state.design, matchConsent: el.checked } });
  },
  'toggle-delete-ack'(ds, _e, el) {
    setState({ deleteAck: el.checked });
  },
  'auth-email'(ds, _e, el) {
    state.authEmail = el.value;
  },
  'auth-password'() {
    /* never persist a password into state */
  },
  'auth-submit'(ds, event) {
    if (event.type === 'submit') {
      event.preventDefault();
      submitAuth();
    }
  },
};

// ------------------------------------------------------------------- bootstrap
async function initCatalogue() {
  setState({ catalogueStatus: 'loading', catalogueError: '' });
  const result = await loadCatalogue({ cloud, staticUrl: 'catalogue/ntoma-catalogue.json' });
  lookCache = new Map(result.looks.map((l) => [l.id, l]));
  setState({
    catalogue: result.looks,
    catalogueSource: result.source,
    catalogueStatus: result.looks.length ? 'ready' : 'error',
    catalogueError: result.blocked || (result.looks.length ? '' : 'The catalogue is empty.'),
  });
}

function bindSheetGuards() {
  document.addEventListener('click', (event) => {
    if (event.target.classList?.contains('sheet-backdrop')) setState({ openLookId: null });
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && state.openLookId) setState({ openLookId: null });
    if (event.key === 'Escape' && state.toast) setState({ toast: null });
  });
}

function bindPopState() {
  window.addEventListener('popstate', () => {
    const page = location.hash.replace('#', '');
    if (ROUTES.has(page)) navigate(page);
  });
}

/**
 * Boot.
 *
 * The order here is the whole reason the app can paint in well under a second.
 * Nothing network-bound is awaited before the first render:
 *
 *   1. environment + photos   (parallel, no dependency)
 *   2. first paint            <- user sees the real first screen here
 *   3. session restore, catalogue, photos settled  (after paint)
 *
 * Previously `cloud.restore()`, `refreshDesigns()` and `initCatalogue()` were
 * all awaited before `render()`, which meant a slow Supabase round trip showed
 * a blank "Loading Ntoma…" for as long as the network took.
 */
async function boot() {
  const t0 = performance.now();
  delegateClicks(document.body, (action, ds, event, target) => {
    const fn = actions[action];
    if (!fn) return;
    try {
      fn(ds, event, target);
    } catch (err) {
      console.error(action, err);
      toast('Something went wrong. Please try again.', 'error');
    }
  });
  delegateInputs(document.body, (key, ds, event, target) => {
    const fn = inputs[key];
    if (!fn) return;
    try {
      fn(ds, event, target);
    } catch (err) {
      console.error(key, err);
    }
  });
  // Coalesce renders. Several setState calls in one task (quota, status,
  // catalogue) previously each rebuilt the entire page, including every inline
  // SVG. One write per frame is both faster and visually identical.
  let queued = false;
  subscribe(() => {
    if (state.page && location.hash !== `#${state.page}`) history.replaceState(null, '', `#${state.page}`);
    if (queued) return;
    queued = true;
    const flush = () => {
      queued = false;
      render();
    };
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(flush);
    else setTimeout(flush, 16);
  });
  bindSheetGuards();
  bindPopState();

  // ---- synchronous first paint -------------------------------------------
  // Everything needed for the first screen comes from memory or localStorage.
  let onboarded = true;
  try {
    onboarded = Boolean(JSON.parse(localStorage.getItem(ONBOARDING_KEY) || 'null')?.done);
  } catch {
    onboarded = false;
  }
  const localDesigns = readLocalDesigns();
  setState({
    onboarding: onboarded ? 'done' : 0,
    notifications: listNotifications(),
    unreadCount: unreadCount(listNotifications()),
    notifPrefs: loadNotificationPrefs(),
    // Local designs are already on disk; showing them beats a skeleton.
    designs: localDesigns,
    designsStatus: localDesigns.length ? 'ready' : 'loading',
    catalogueStatus: state.catalogueStatus === 'idle' ? 'loading' : state.catalogueStatus,
  });
  render();
  hideSplash(t0);

  // ---- after paint -------------------------------------------------------
  const afterPaint = (fn) => {
    if (typeof requestIdleCallback === 'function') requestIdleCallback(fn, { timeout: 400 });
    else setTimeout(fn, 16);
  };

  afterPaint(async () => {
    // Photos for onboarding, then warm the next two frames.
    try {
      const res = await fetch('photos/credits.json', { cache: 'force-cache' });
      if (res.ok) {
        const data = await res.json();
        const photos = Array.isArray(data?.photos) ? data.photos : [];
        setState({ onboardingPhotos: photos });
        if (state.onboarding !== 'done') prefetchOnboardingPhotos(photos);
        if (state.onboarding !== 'done') render();
      }
    } catch {
      /* onboarding still works with a warm panel instead of a photo */
    }

    // Session restore. A signed-out visitor never waits for this.
    const restored = await cloud.restore().catch(() => null);
    if (restored) {
      await refreshDesigns().catch(() => setState({ designsStatus: 'ready' }));
    } else {
      setState({ designs: readLocalDesigns(), designsStatus: 'ready' });
    }
    cloud.onAuthChange(async (session) => {
      if (session) {
        await refreshDesigns();
        notify('sign-in', { dedupeKey: 'sign-in' });
      } else {
        setState({ designs: readLocalDesigns(), designsStatus: 'ready' });
      }
    });

    await initCatalogue();
    if (state.onboarding === 'done') render();
  });

  // Online/offline is the one notification that is not caused by an action;
  // it exists because the app really does keep working offline and people
  // should know why the AI buttons are paused.
  window.addEventListener('online', () => setState({ online: true }));
  window.addEventListener('offline', () => {
    setState({ online: false });
    notify('offline', { dedupeKey: 'offline' });
  });

  registerServiceWorker();
}

/**
 * Register the offline cache.
 *
 * `dist/sw.js` was generated by the build from the very first version and was
 * never registered, so it never ran. The app advertised an offline cache in its
 * own documentation that did not exist.
 *
 * Deliberately after boot and inside `load`, so a slow or failing registration
 * can never delay the first paint. Registration failures are swallowed: a
 * missing cache degrades the app to online-only, which is exactly how it already
 * behaved, so it is not worth interrupting anyone over.
 */
function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  if (location.protocol === 'file:') return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {
      /* offline caching is an enhancement, not a requirement */
    });
  });
}

/**
 * Remove the splash. Deliberately not instant: the mark fades after the first
 * screen has painted, so there is never a flash of unstyled content between
 * them. If the first paint happened faster than a blink, hold for 120 ms so the
 * transition reads as intentional rather than as a glitch.
 */
function hideSplash(t0) {
  const splash = document.getElementById('splash');
  if (!splash) return;
  const MIN_VISIBLE = 120;
  const wait = Math.max(0, MIN_VISIBLE - (performance.now() - (t0 || 0)));
  const remove = () => {
    splash.classList.add('is-gone');
    setTimeout(() => splash.remove(), 340);
    try {
      performance.mark('ntoma:first-screen');
    } catch {
      /* older webviews */
    }
  };
  if (wait > 0) setTimeout(remove, wait);
  else remove();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();

// Exported for tests and debugging.
export { actions, inputs, navigate, render };
