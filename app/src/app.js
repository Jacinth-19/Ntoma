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
import { appHeader, bottomNav, toastView, busyOverlay, footer } from './ui/components.js';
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
  authError: '',
  authNotice: '',
  authBusy: false,
  authEmail: '',
  fabricColours: [],
  deleteAck: false,
  deleteRequested: false,
  openLookId: null,
});

const app = document.getElementById('app');
let lookCache = new Map();

// ------------------------------------------------------------------ routing
const ROUTES = new Set(['home', 'discover', 'match', 'style', 'fabric', 'character', 'create', 'saved', 'account', 'support', 'privacy', 'delete-account']);

function navigate(page) {
  if (!ROUTES.has(page)) page = 'home';
  setState({ page, openLookId: page === 'discover' ? state.openLookId : null, toast: page === state.page ? state.toast : null });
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
  app.innerHTML = `${appHeader(state)}${body}${footer()}${overlay}${toastView(state)}${busyOverlay(state)}${bottomNav(state)}`;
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
  'request-deletion'() {
    setState({ deleteRequested: true });
    toast('Deletion request recorded. Support will confirm by email.', 'ok');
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
      await refreshDesigns();
      setState({ design: { ...state.design, id } });
    } else {
      const result = localSaveDesign(design);
      if (result.ok) {
        toast('Saved on this browser. Sign in to keep it across devices.', 'ok');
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
  'pick-image'(ds, _e, el) {
    handlePickImage(ds.key, el);
  },
  'set-field'(ds, _e, el) {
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

async function boot() {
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
  subscribe(() => {
    render();
    if (state.page && location.hash !== `#${state.page}`) history.replaceState(null, '', `#${state.page}`);
  });
  bindSheetGuards();
  bindPopState();

  setState({ designsStatus: 'loading' });
  const restored = await cloud.restore().catch(() => null);
  if (restored) {
    await refreshDesigns();
  } else {
    setState({ designs: readLocalDesigns(), designsStatus: 'ready' });
  }
  cloud.onAuthChange(async (session) => {
    if (session) await refreshDesigns();
    else setState({ designs: readLocalDesigns(), designsStatus: 'ready' });
  });
  await initCatalogue();
  render();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();

// Exported for tests and debugging.
export { actions, inputs, navigate, render };
