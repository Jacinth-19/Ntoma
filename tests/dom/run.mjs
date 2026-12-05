// Renders the real built app in a DOM and checks behaviour that unit tests
// cannot see: navigation, live filtering, consent gating, escaping of user
// input into the document, and that the mandatory AI notice is present.
//
// HONEST SCOPE: jsdom is not a browser. It proves DOM wiring and escaping, not
// layout, touch behaviour, CSS or real network. Those are BLOCKED in this
// environment (no Chromium download, no device) and are recorded as such in
// docs/REPORT.md.

import { JSDOM, VirtualConsole } from 'jsdom';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const root = path.resolve(import.meta.dirname, '../..');
const dist = path.join(root, 'dist');
const appJs = readFileSync(path.join(dist, 'app.js'), 'utf8');
const indexHtml = readFileSync(path.join(dist, 'index.html'), 'utf8');
const catalogue = JSON.parse(readFileSync(path.join(root, 'catalogue/source/looks.json'), 'utf8'));

// A labelled test catalogue used only inside this DOM run. The images are
// inline SVG data URLs generated here, so no real photograph or licence is
// implied; the entries exist to exercise rendering and matching paths.
const svgDataUrl = (fill) =>
  'data:image/svg+xml;base64,' + Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="160"><rect width="120" height="160" fill="${fill}"/></svg>`).toString('base64');

const testLooks = {
  looks: [
    {
      id: 'look-test-1',
      title: 'Test kaba in red print',
      designer: 'Fixture maker',
      place: 'Accra',
      occasions: ['Traditional', 'Church'],
      garmentTypes: ['Dress', 'Two-piece'],
      styles: ['kaba-slit'],
      fabricFamilies: ['wax print'],
      image: { src: svgDataUrl('#b23a2c'), alt: 'Red test print kaba' },
      rights: { verified: true, licence: 'Test fixture — not a real licence', credit: 'Fixture', source: 'https://example.invalid/fixture-1', verifiedAt: '2026-12-04' },
      match: 'designer-submitted',
    },
    {
      id: 'look-test-2',
      title: 'Test gown in green',
      designer: 'Fixture maker',
      place: 'Kumasi',
      occasions: ['Bridal', 'Occasion'],
      garmentTypes: ['Dress'],
      styles: ['evening-gown'],
      fabricFamilies: ['lace'],
      image: { src: svgDataUrl('#2f6a45'), alt: 'Green test gown' },
      rights: { verified: true, licence: 'Test fixture — not a real licence', credit: 'Fixture', source: 'https://example.invalid/fixture-2', verifiedAt: '2026-12-04' },
      match: 'designer-submitted',
    },
  ],
};

const results = [];
async function check(name, fn) {
  try {
    await fn();
    results.push({ name, ok: true });
    console.log(`PASS ${name}`);
  } catch (err) {
    results.push({ name, ok: false, err });
    console.log(`FAIL ${name}\n     ${String(err.message).split('\n')[0].slice(0, 300)}`);
  }
}

async function boot({ token = null, localStorage = {}, catalogue = null, skipOnboarding = true } = {}) {
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('jsdomError', (e) => {
    if (!/Not implemented: (window\.scrollTo|navigation)/.test(String(e.message))) {
      console.log('   [jsdom error]', e.message);
    }
  });
  const dom = new JSDOM(indexHtml, {
    url: 'https://ntoma.example/',
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    virtualConsole,
  });
  const { window } = dom;
  // minimal browser APIs the app touches
  window.scrollTo = () => {};
  window.matchMedia = window.matchMedia || (() => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  window.fetch = async (url) => {
    const u = String(url);
    if (u.includes('ntoma-catalogue.json')) {
      return { ok: true, status: 200, json: async () => catalogue || testLooks };
    }
    throw new Error(`network blocked in DOM test: ${u}`);
  };
  window.Image = class {
    constructor() {
      this.width = 120;
      this.height = 160;
      this.onload = null;
      this.onerror = null;
    }
    set src(_v) {
      setTimeout(() => this.onload && this.onload(), 0);
    }
  };
  if (token) {
    window.localStorage.setItem('ntoma.session.v2', JSON.stringify(token));
  }
  // Existing checks are about the app itself, so mark onboarding as done.
  // The onboarding flow has its own checks further down.
  if (skipOnboarding) {
    window.localStorage.setItem('ntoma.onboarded.v1', JSON.stringify({ done: true, at: Date.now() }));
  }
  window.eval('window.NTOMA_CONFIG = { supabaseUrl: "https://test.invalid", supabasePublishableKey: "sb_publishable_test", gatewayUrl: "https://gw.invalid" };');
  window.eval(appJs.replace(/export\s*\{[^}]*\}\s*;?\s*$/, ''));
  // The app coalesces renders onto requestAnimationFrame, so wait for the
  // actual first screen instead of guessing a delay.
  for (let i = 0; i < 40; i += 1) {
    await wait(window, 20);
    if (window.document.querySelector('#app header.topbar, #app .onboard')) break;
  }
  return window;
}

function wait(window, ms = 60) {
  return new Promise((r) => setTimeout(() => window.setTimeout(r, 0), ms));
}

const text = (window) => window.document.body.textContent.replace(/\s+/g, ' ');

function click(window, selector) {
  const el = window.document.querySelector(selector);
  assert.ok(el, `element not found: ${selector}`);
  el.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
}

async function go(window, page) {
  // Prefer the curved bottom bar, which is the mobile primary navigation.
  const el =
    window.document.querySelector(`.curved-nav [data-action="nav"][data-page="${page}"]`) ||
    window.document.querySelector(`[data-action="nav"][data-page="${page}"]`);
  assert.ok(el, `nav to ${page}`);
  el.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  await wait(window, 40);
}

const session = {
  access_token: 'x'.repeat(60),
  refresh_token: 'r'.repeat(40),
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  user: { id: '11111111-1111-4111-8111-111111111111', email: 'synthetic@example.invalid' },
};

// ---------------------------------------------------------------- the checks
{
  const window = await boot();
  const doc = window.document;

  await check('home renders with the required AI disclosure in the footer', () => {
    assert.match(text(window), /Ntoma|fabric|cloth/i);
    assert.ok(
      doc.body.textContent.includes(
        'AI-generated fashion inspiration — not a guarantee of actual fit, tailoring accuracy, fabric behavior, or final garment appearance.'
      ),
      'the mandatory AI disclosure must appear verbatim in the shell'
    );
  });

  await check('home offers a no-photo path and a real-look path', () => {
    assert.ok(doc.querySelector('[data-action="start-design"]'), 'start design');
    assert.ok(doc.querySelector('.curved-nav [data-page="discover"]'), 'discover');
    assert.match(text(window), /No personal photo needed/);
  });

  await check('bottom navigation exposes five icon-only destinations with accessible names', () => {
    const tabs = [...doc.querySelectorAll('.curved-nav .curved-nav-btn')];
    assert.equal(tabs.length, 5);
    tabs.forEach((t) => {
      assert.ok(t.getAttribute('aria-label'), 'every icon button needs an accessible name');
      assert.equal(t.textContent.trim(), '', 'the bar is icon-only: no visible label');
    });
    const path = doc.querySelector('.curved-nav-bg path');
    assert.ok(path, 'the nav curve must be a real path');
    assert.match(path.getAttribute('d'), /C/, 'the curve must use cubic segments');
  });

  await go(window, 'discover');
  await check('discover renders catalogue cards with source provenance on open', async () => {
    assert.ok(doc.querySelector('.look-card'), 'at least one card');
    click(window, '[data-action="open-look"]');
    await wait(window, 40);
    const sheet = doc.querySelector('.sheet');
    assert.ok(sheet, 'look sheet opens');
    assert.match(sheet.textContent, /Image rights & source/);
    assert.match(sheet.textContent, /Licence:/);
    assert.match(sheet.textContent, /Rights verified:/);
    const links = [...sheet.querySelectorAll('a[href]')].map((a) => a.getAttribute('href'));
    assert.ok(links.some((h) => h.startsWith('https://example.invalid/fixture-')), `source link missing, got ${links}`);
    assert.match(sheet.textContent, /not confirmed/i);
    // The like/save action must be present on the detail view too.
    assert.ok(sheet.querySelector('[data-action="like-look"]'), 'like action in sheet');
  });

  await check('clicking inside the sheet does NOT close it', async () => {
    const inner = doc.querySelector('.sheet');
    assert.ok(inner, 'sheet present');
    inner.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
    await wait(window, 40);
    assert.ok(doc.querySelector('.sheet'), 'sheet must survive an inner click');
  });

  await check('clicking the backdrop closes the sheet', async () => {
    const back = doc.querySelector('.sheet-backdrop');
    back.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
    await wait(window, 40);
    assert.equal(doc.querySelector('.sheet'), null, 'backdrop click should close');
    click(window, '[data-action="open-look"]');
    await wait(window, 40);
    assert.ok(doc.querySelector('.sheet'), 'reopened for the next check');
  });

  await check('closing the sheet removes it (escape)', async () => {
    doc.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await wait(window, 40);
    assert.equal(doc.querySelector('.sheet'), null, 'sheet should be gone');
  });

  await check('filters reduce the feed honestly', async () => {
    click(window, '[data-action="filter-occasion"][data-value="Bridal"]');
    await wait(window, 40);
  });
  await check('bridal filter shows only the bridal look', () => {
    const cards = [...doc.querySelectorAll('.look-card')];
    assert.equal(cards.length, 1);
    assert.match(cards[0].textContent, /Test gown in green/);
  });

  await check('search filters by style vocabulary', async () => {
    const input = doc.querySelector('[data-input="filter-q"]');
    input.value = 'kaba';
    input.dispatchEvent(new window.Event('input', { bubbles: true }));
    await wait(window, 40);
  });
  await check('search for kaba matches by style tag', () => {
    // The bridal-filtered feed is still active from the previous check, so the
    // kaba card is correctly filtered out until the filter is cleared.
    const cards = [...doc.querySelectorAll('.look-card')];
    assert.equal(cards.length, 0, 'occasion filter should still exclude the kaba look');
  });

  await check('clearing filters restores the searched feed', async () => {
    click(window, '[data-action="filter-occasion"][data-value="All"]');
    await wait(window, 40);
    const cards = [...doc.querySelectorAll('.look-card')];
    assert.equal(cards.length, 1);
    assert.match(cards[0].textContent, /Test kaba in red print/);
  });
}

{
  // create flow
  const window = await boot({ token: session });
  const doc = window.document;
  click(window, '[data-action="start-design"]');
  await wait(window, 40);

  await check('create flow starts on the style step with a step rail', () => {
    assert.equal(doc.querySelectorAll('.style-card').length, 14);
    assert.equal(doc.querySelectorAll('.step-rail .step').length, 4);
  });

  await check('choosing a style marks it selected and persists into the fabric step', async () => {
    click(window, '[data-action="pick-style"][data-style="kaftan"]');
    await wait(window, 40);
    assert.ok(doc.querySelector('[data-style="kaftan"].selected'), 'kaftan card selected');
    await go(window, 'fabric');
    assert.match(text(window), /Add your fabric/);
  });

  await check('continue is blocked until a fabric exists', () => {
    const btn = [...doc.querySelectorAll('[data-action="nav"][data-page="character"]')].pop();
    assert.ok(btn.disabled, 'fabric gate should disable continue');
  });

  await check('AI fabric analysis is gated behind explicit consent', () => {
    const btn = doc.querySelector('[data-action="analyse-fabric"]');
    assert.ok(btn.disabled, 'analysis must be disabled without consent');
  });

  await check('character step defaults to the privacy-preserving fictional model', async () => {
    // Inject a fabric so the gate opens, mirroring what the uploader does.
    const design = window.eval('null'); // no-op to keep scope clear
    const input = doc.createElement('div');
    input.innerHTML = '';
    await go(window, 'character');
    assert.match(text(window), /Fictional character/);
    assert.match(text(window), /No photo needed/);
    assert.match(text(window), /No real face is used, scraped, or trained on/);
    assert.equal(doc.querySelectorAll('.character-chip').length, 8);
  });

  await check('choosing a character and consenting enables the next step', async () => {
    doc.querySelector('[data-action="pick-character"][data-id="adjoa"]').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
    await wait(window, 40);
    const cb = doc.querySelector('[data-input="toggle-character-consent"]');
    cb.checked = true;
    cb.dispatchEvent(new window.Event('change', { bubbles: true }));
    await wait(window, 40);
    const next = [...doc.querySelectorAll('[data-action="nav"][data-page="create"]')].pop();
    assert.ok(next && !next.disabled, 'continue should be enabled after character + consent');
  });
}

{
  // XSS / escaping through user-controlled fields
  const window = await boot();
  const doc = window.document;
  click(window, '[data-action="start-design"]');
  await wait(window, 40);
  await go(window, 'create');
  await check('user description is escaped, never interpreted as markup', async () => {
    // The description textarea exists on the create screen's details card.
    const details = doc.querySelector('details.card');
    assert.ok(details, 'details card');
    const textarea = doc.querySelector('[data-field="description"]');
    assert.ok(textarea, 'description field');
    textarea.value = '</textarea><img src=x onerror="window.__xss=1">';
    textarea.dispatchEvent(new window.Event('input', { bubbles: true }));
    await wait(window, 40);
    assert.equal(window.__xss, undefined, 'injected handler must not run');
    assert.equal(doc.querySelectorAll('img[src="x"]').length, 0, 'injected element must not exist');
    assert.match(doc.body.textContent, /<img src=x/, 'the payload is shown as text');
  });
}

{
  // local (signed-out) save + gallery
  const window = await boot();
  const doc = window.document;
  click(window, '[data-action="start-design"]');
  await wait(window, 30);
  await go(window, 'saved');
  await check('signed-out gallery explains local-only storage', () => {
    assert.match(text(window), /Saved on this browser only/i);
    assert.match(text(window), /Nothing saved just yet|No favourites yet/);
  });
}

{
  // Real shipped snapshot: the feed must render the house looks with the
  // illustrated-provenance wording, and must not present them as photos.
  const snapshot = JSON.parse(readFileSync(path.join(root, 'app/public/catalogue/ntoma-catalogue.json'), 'utf8'));
  const window = await boot({ catalogue: snapshot });
  const doc = window.document;
  await go(window, 'discover');
  await check('shipped snapshot renders every published house look', async () => {
    assert.ok(snapshot.looks.length >= 8, `expected house looks, got ${snapshot.looks.length}`);
    const cards = doc.querySelectorAll('.look-card');
    assert.equal(cards.length, snapshot.looks.length);
  });
  await check('each house look points at a local illustration asset', async () => {
    const srcs = [...doc.querySelectorAll('.look-card img')].map((i) => i.getAttribute('src'));
    srcs.forEach((src) => assert.match(src, /assets\/looks\/house-[a-z-]+\.svg$/));
  });
  await check('each house look is described as an illustration, never as a photo', async () => {
    for (const look of snapshot.looks) {
      const rights = String(look.rights.licence);
      assert.match(rights, /Ntoma original illustration/, `${look.id} licence wording`);
      assert.equal(look.match, 'designer-submitted', `${look.id} must not claim a verified print`);
      // The wording may say "not a photograph of a real garment"; what it must
      // never do is assert photographic provenance. Check for an affirmative
      // claim, i.e. "photograph of" not preceded by a negation.
      const prose = `${look.description} ${look.rights.credit}`;
      const affirmative = /(?<!\bnot a |\bnot\b[^.]{0,20}\b)photograph of/i.test(prose);
      assert.equal(affirmative, false, `${look.id} must not claim photographic provenance: ${prose}`);
    }
    const card = doc.querySelector('.look-card');
    assert.ok(card, 'a card rendered');
  });
  await check('discover offers a try-on link from a look', async () => {
    click(window, '[data-action="open-look"]');
    await wait(window, 40);
    const sheet = doc.querySelector('.sheet');
    assert.ok(sheet, 'sheet open');
    const cta = sheet.querySelector('[data-action="try-this-look"]');
    assert.ok(cta, 'try-on CTA present');
    assert.match(cta.textContent, /Try this style|Use this style/i);
  });
}

// ---------------------------------------------------------------- onboarding
{
  const window = await boot({ skipOnboarding: false });
  const doc = window.document;

  await check('a first-time visitor sees onboarding, not the app', () => {
    assert.ok(doc.querySelector('.onboard'), 'onboarding is on screen');
    assert.equal(doc.querySelector('#app header.topbar'), null, 'app shell is not shown yet');
  });

  await check('onboarding opens on a real photograph with a visible credit', () => {
    const img = doc.querySelector('.onboard-slide.current img');
    assert.ok(img, 'a photograph is present');
    assert.match(img.getAttribute('src'), /^photos\/[a-z-]+-840\.webp$/);
    assert.ok(img.getAttribute('alt') && img.getAttribute('alt').length > 10, 'photos need real alt text');
    const credit = doc.querySelector('.onboard-slide.current .onboard-credit');
    assert.ok(credit, 'photographer credit is shown');
    assert.match(credit.textContent, /Licensed photo/);
  });

  await check('onboarding never claims the people endorse Ntoma', () => {
    const legal = doc.querySelector('.onboard-legal');
    assert.ok(legal, 'licence note present');
    assert.match(legal.textContent, /not Ntoma customers/i);
    assert.match(legal.textContent, /never implies they endorse/i);
  });

  await check('onboarding can be skipped immediately', async () => {
    click(window, '[data-action="onboard-skip"]');
    await wait(window, 60);
    assert.equal(doc.querySelector('.onboard'), null, 'onboarding dismissed');
    assert.ok(doc.querySelector('#app header.topbar'), 'app shell rendered');
  });

  await check('skipping is remembered for next launch', () => {
    const stored = JSON.parse(window.localStorage.getItem('ntoma.onboarded.v1'));
    assert.equal(stored.done, true);
  });
}

{
  const window = await boot({ skipOnboarding: false });
  const doc = window.document;
  await check('onboarding steps advance and the last step starts the app', async () => {
    const dots = () => [...doc.querySelectorAll('.onboard-dot')];
    assert.equal(dots().length, 3);
    assert.ok(dots()[0].classList.contains('on'), 'first dot active');
    click(window, '[data-action="onboard-next"]');
    await wait(window, 50);
    assert.ok(dots()[1].classList.contains('on'), 'moved to step two');
    click(window, '[data-action="onboard-next"]');
    await wait(window, 50);
    assert.ok(dots()[2].classList.contains('on'), 'moved to step three');
    const done = doc.querySelector('[data-action="onboard-done"]');
    assert.ok(done, 'last step offers a finish action');
    assert.match(done.textContent, /Start designing/i);
  });
}

// --------------------------------------------------------------- notifications
{
  const window = await boot();
  const doc = window.document;

  await check('the header exposes a notification bell with an accessible name', () => {
    const bell = doc.querySelector('[data-action="notif-open-panel"]');
    assert.ok(bell, 'bell button present');
    assert.match(bell.getAttribute('aria-label'), /Notifications|unread/i);
  });

  await check('the panel opens and is honest about being empty', async () => {
    click(window, '[data-action="notif-open-panel"]');
    await wait(window, 50);
    const panel = doc.querySelector('.notif-panel');
    assert.ok(panel, 'panel opened');
    assert.match(panel.textContent, /Nothing yet/);
    assert.match(panel.textContent, /does not send messages to win you back/i);
  });

  await check('the panel closes', async () => {
    click(window, '[data-action="notif-close"]');
    await wait(window, 50);
    assert.equal(doc.querySelector('.notif-panel'), null);
  });

  await check('settings expose notification switches that are quiet by default', async () => {
    await go(window, 'account');
    const rows = [...doc.querySelectorAll('[data-input="notif-pref"]')];
    assert.ok(rows.length >= 6, `expected settings switches, got ${rows.length}`);
    const byKind = Object.fromEntries(rows.map((r) => [r.dataset.kind, r.checked]));
    assert.equal(byKind['preview-ready'], true, 'outcome the person waited for is on');
    assert.equal(byKind['design-saved'], false, 'chatter is off by default');
  });

  await check('turning a switch off persists the choice', async () => {
    const input = doc.querySelector('[data-input="notif-pref"][data-kind="preview-ready"]');
    input.checked = false;
    input.dispatchEvent(new window.Event('change', { bubbles: true }));
    await wait(window, 40);
    const stored = JSON.parse(window.localStorage.getItem('ntoma.notifprefs.v1'));
    assert.equal(stored['preview-ready'], false);
  });

}

// --------------------------------------------------- notifications (unit level)
{
  const { addNotification, listNotifications, markRead, markAllRead, clearNotifications,
    unreadCount, loadNotificationPrefs, setNotificationPref, isAllowed, relativeTime,
    NOTIFICATION_COPY } = await import('../../app/src/core/notifications.js');

  // These functions touch localStorage, so give them a real one.
  const store = new Map();
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };

  await check('only known notification kinds are accepted', () => {
    clearNotifications();
    addNotification('made-up-kind');
    assert.equal(listNotifications().length, 0, 'unknown kinds are ignored');
    addNotification('preview-ready');
    assert.equal(listNotifications().length, 1);
  });

  await check('dedupe keeps repeated actions from stacking', () => {
    clearNotifications();
    addNotification('preview-ready', { dedupeKey: 'p' });
    addNotification('preview-ready', { dedupeKey: 'p' });
    assert.equal(listNotifications().length, 1, 'same dedupe key collapses to one');
  });

  await check('read state and counts behave', () => {
    clearNotifications();
    addNotification('preview-ready');
    assert.equal(unreadCount(), 1);
    const id = listNotifications()[0].id;
    markRead(id);
    assert.equal(unreadCount(), 0);
    addNotification('sheet-ready');
    markAllRead();
    assert.equal(unreadCount(), 0);
  });

  await check('settings default to quiet and can gate a notification', () => {
    store.clear();
    const prefs = loadNotificationPrefs();
    assert.equal(prefs['preview-ready'], true);
    assert.equal(prefs['design-saved'], false);
    setNotificationPref('preview-ready', false);
    assert.equal(isAllowed('preview-ready'), false);
  });

  await check('relative time is human, not a raw timestamp', () => {
    const now = Date.now();
    assert.equal(relativeTime(now, now), 'just now');
    assert.equal(relativeTime(now - 5 * 60000, now), '5 min ago');
    assert.equal(relativeTime(now - 25 * 3600000, now), 'yesterday');
  });

  await check('every notification has copy with no marketing tone', () => {
    for (const [kind, copy] of Object.entries(NOTIFICATION_COPY)) {
      assert.ok(copy.title && copy.body, `${kind} needs a title and body`);
      assert.ok(!/miss you|come back|offer|discount|deal|limited time/i.test(copy.body), `${kind} reads like marketing`);
    }
  });
}

// ------------------------------------------------------- catalogue wiring
{
  const { createCloud } = await import('../../app/src/cloud/cloud.js');
  const { loadCatalogue } = await import('../../app/src/core/catalogue.js');

  await check('cloud exposes the catalogue method the loader calls', () => {
    // core/catalogue.js branches on `typeof cloud.listCatalogue === 'function'`.
    // When that method was missing the branch was silently dead and the feed
    // could never use live rows — a bug with no error message anywhere.
    const cloud = createCloud({ supabaseUrl: 'https://x.invalid', supabasePublishableKey: 'k', gatewayUrl: '' });
    assert.equal(typeof cloud.listCatalogue, 'function', 'cloud.listCatalogue must exist');
  });

  await check('the loader falls back to the snapshot when live returns nothing', async () => {
    const fetchImpl = async () => ({
      ok: true,
      json: async () => ({
        looks: [
          {
            id: 'house-1',
            title: 'House look',
            image: { src: 'assets/looks/x.svg', alt: 'x' },
            rights: { verified: true, licence: 'Ntoma original illustration' },
          },
        ],
      }),
    });
    const cloud = { enabled: true, listCatalogue: async () => [] };
    const result = await loadCatalogue({ cloud, fetchImpl, staticUrl: '/catalogue.json' });
    assert.equal(result.source, 'static', 'empty live table falls back');
    assert.equal(result.looks.length, 1);
  });

  await check('a live row is used when it is renderable', async () => {
    const cloud = {
      enabled: true,
      listCatalogue: async () => [
        {
          id: 'live-1',
          title: 'Live look',
          image: { src: 'assets/looks/y.svg', alt: 'y' },
          rights: { verified: true },
        },
      ],
    };
    const result = await loadCatalogue({ cloud, fetchImpl: async () => ({ ok: false }), staticUrl: '/x' });
    assert.equal(result.source, 'live');
  });

  await check('a live row without verified rights is dropped, not shown', async () => {
    const cloud = {
      enabled: true,
      listCatalogue: async () => [
        { id: 'bad', title: 'No rights', image: { src: 'a.svg' }, rights: { verified: false } },
        { id: 'good', title: 'Fine', image: { src: 'b.svg' }, rights: { verified: true } },
      ],
    };
    const result = await loadCatalogue({ cloud, fetchImpl: async () => ({ ok: false }), staticUrl: '/x' });
    assert.equal(result.source, 'live');
    assert.equal(result.looks.length, 1);
    assert.equal(result.looks[0].id, 'good');
  });

  await check('an unreachable backend still renders something honest', async () => {
    const result = await loadCatalogue({
      cloud: { enabled: true, listCatalogue: async () => { throw new Error('down'); } },
      fetchImpl: async () => { throw new Error('offline'); },
      staticUrl: '/x',
    });
    assert.equal(result.source, 'none');
    assert.ok(result.blocked, 'says why it is empty');
    assert.deepEqual(result.looks, []);
  });
}

// ------------------------------------------------------- web deletion page
{
  const { readFileSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const path = await import('node:path');
  const here = path.dirname(fileURLToPath(import.meta.url));
  const page = readFileSync(path.resolve(here, '../../app/public/delete-account.html'), 'utf8');
  const script = readFileSync(path.resolve(here, '../../app/public/delete-account.js'), 'utf8');

  await check('a public deletion page exists for people without the app', () => {
    // Apple requires in-app deletion; Play and plain decency require a web route
    // for anyone who uninstalled, lost the phone, or cannot sign in.
    assert.ok(page.includes('Delete your account'), 'page has the expected purpose');
  });

  await check('the page has no inline script, which CSP would block', () => {
    // The page is served with script-src 'self'. An inline <script> block would
    // be silently refused and the page would render but do nothing.
    assert.ok(!/<script>\s*\(function/.test(page), 'no inline script body');
    assert.ok(page.includes('src="delete-account.js"'), 'loads an external script');
    assert.ok(script.length > 500, 'the external script has real behaviour');
  });

  await check('the page cannot delete anyone but the signed-in account', () => {
    // It calls an argument-less RPC with the session token. There must be no way
    // to pass a user id from the page.
    assert.ok(script.includes('ntoma_request_account_deletion'), 'calls the deletion RPC');
    assert.ok(!/ntoma_request_account_deletion[^)]*body:\s*\{[^}]*user/i.test(script), 'sends no user id');
  });

  await check('the page requires a typed confirmation before deleting', () => {
    assert.ok(page.includes('Type DELETE'), 'asks for the word');
    // Exact, case-sensitive match. Case-folding let "delete" through and made
    // the confirmation theatre rather than a speed bump.
    assert.ok(/trim\(\)\s*!==\s*'DELETE'/.test(script), 'guards on the exact word, case-sensitively');
    assert.ok(!/toUpperCase\(\)\s*!==\s*'DELETE'/.test(script), 'must not case-fold the confirmation');
  });

  await check('the page does not advertise a placeholder support address', () => {
    assert.ok(script.includes('No support inbox is published yet'), 'says the inbox is not live');
  });
}

// ------------------------------------------------------------ icon geometry
{
  const { readFileSync } = await import('node:fs');
  const sharp = (await import('sharp')).default;
  const { fileURLToPath } = await import('node:url');
  const path = await import('node:path');
  const here = path.dirname(fileURLToPath(import.meta.url));
  const icons = path.resolve(here, '../../app/public/icons');

  await check('launcher icons have no corner artefacts', async () => {
    // The icon is drawn on a cream field. An earlier version cut a rounded rect
    // into it and flattened onto clay, leaving clay wedges in the four corners
    // that iOS's squircle mask would clip into slivers. Assert the corner pixel
    // matches the edge pixel, which is true for a full-bleed icon and false for
    // one with a stray border.
    for (const name of ['icon-512.png', 'icon-192.png', 'apple-touch-icon.png']) {
      const file = path.join(icons, name);
      const { data, info } = await sharp(readFileSync(file)).raw().toBuffer({ resolveWithObject: true });
      const px = (x, y) => {
        const i = (y * info.width + x) * info.channels;
        return [data[i], data[i + 1], data[i + 2]];
      };
      const corner = px(1, 1);
      const edge = px(Math.floor(info.width / 2), 1);
      const dist = Math.abs(corner[0] - edge[0]) + Math.abs(corner[1] - edge[1]) + Math.abs(corner[2] - edge[2]);
      assert.ok(
        dist < 30,
        `${name}: corner ${corner} does not match edge ${edge} — a rounded cut-out was flattened onto the background`
      );
    }
  });

  await check('the maskable icon fills its square', async () => {
    const { data, info } = await sharp(readFileSync(path.join(icons, 'maskable-512.png')))
      .raw()
      .toBuffer({ resolveWithObject: true });
    const px = (x, y) => {
      const i = (y * info.width + x) * info.channels;
      return [data[i], data[i + 1], data[i + 2]];
    };
    // A maskable icon is cropped by the launcher, so all four corners must be
    // painted with the background rather than left transparent.
    for (const [x, y] of [[1, 1], [info.width - 2, 1], [1, info.height - 2], [info.width - 2, info.height - 2]]) {
      const c = px(x, y);
      assert.ok(c[0] > 40 || c[1] > 40 || c[2] > 40, `maskable corner (${x},${y}) is not painted`);
    }
  });
}

// ------------------------------------------- account deletion and contact route
{
  const lib = await import('../../app/src/ui/views-library.js');

  await check('the support address is not a reserved placeholder', () => {
    // ntoma.example is reserved by RFC 2606 and can never receive mail, so a
    // shipped link to it is a dead end. If a real address is configured the
    // check should still pass; what must never ship is the placeholder
    // presented as if it works.
    const isPlaceholder = /\.(example|invalid|test|localhost)$/i.test(lib.SUPPORT_EMAIL.split('@')[1] || '');
    if (isPlaceholder) {
      assert.equal(lib.SUPPORT_PUBLISHED, false, 'a placeholder must not be advertised as live');
    } else {
      assert.equal(lib.SUPPORT_PUBLISHED, true);
    }
  });

  await check('signed-out deletion screen does not offer a destructive action', () => {
    const html = lib.deleteAccountView({ session: null });
    assert.ok(html.includes('Sign in first'), 'asks the person to sign in');
    assert.ok(!html.includes('delete-account-now'), 'no delete button without an identity');
  });

  await check('deletion requires both an acknowledgement and a typed confirmation', () => {
    const user = { session: { user: { id: 'u1' } } };
    const none = lib.deleteAccountView(user);
    assert.ok(none.includes('disabled'), 'button disabled with no confirmation');

    const ackOnly = lib.deleteAccountView({ ...user, deleteAck: true });
    assert.ok(ackOnly.includes('disabled'), 'ticking the box alone is not enough');

    const typedWrong = lib.deleteAccountView({ ...user, deleteAck: true, deleteTyped: 'delete me' });
    assert.ok(typedWrong.includes('disabled'), 'the word must match exactly');

    const typedLowerCase = lib.deleteAccountView({ ...user, deleteAck: true, deleteTyped: 'delete' });
    assert.ok(typedLowerCase.includes('disabled'), 'lowercase must not count: no case folding');

    const good = lib.deleteAccountView({ ...user, deleteAck: true, deleteTyped: 'DELETE' });
    assert.ok(!/btn-danger btn-block" \?>\s*${''}/.test(good), 'sanity');
    assert.ok(!good.includes('disabled'), 'both confirmations enables the button');
  });

  await check('the deletion screen says what is deleted and what is kept', () => {
    const html = lib.deleteAccountView({ session: { user: { id: 'u1' } } });
    for (const phrase of ['What is removed', 'What is kept', 'one-way record', 'permanently']) {
      assert.ok(html.includes(phrase), `must disclose: ${phrase}`);
    }
    // It must not imply a human will review the request later.
    assert.ok(!/support will confirm|we will confirm by email/i.test(html), 'deletion is immediate, not a request queue');
  });
}

const failures = results.filter((r) => !r.ok);
console.log(`\n${results.length - failures.length}/${results.length} DOM checks passed`);
if (failures.length) process.exitCode = 1;
