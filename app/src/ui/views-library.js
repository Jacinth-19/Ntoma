// Saved designs (gallery + favourites + compare) and the account screen.

import { esc } from '../core/escaping.js';
import { styleById } from '../core/styles.js';
import { AI_NOTICE } from '../core/constants.js';
import { characterById, characterImagePath } from '../core/characters.js';
import { imageTag, timeAgo } from './dom.js';
import { emptyState, garmentThumb, sectionTitle } from './components.js';
import { pageHead } from './views-discover.js';

export function savedView(state) {
  const { designs, designsStatus, savedTab } = state;
  const shown = savedTab === 'favourites' ? designs.filter((d) => d.favourite) : designs;
  const signedIn = Boolean(state.session?.user);
  return `<main id="main" class="wrap page">
    ${pageHead('Your collection', 'My designs', signedIn ? 'Saved privately to your account. Only you can see these.' : 'Saved on this browser only. Sign in to keep designs across devices.')}

    <div class="segmented" role="tablist" aria-label="Saved designs">
      <button role="tab" aria-selected="${savedTab === 'all'}" class="${savedTab === 'all' ? 'active' : ''}" data-action="saved-tab" data-tab="all">All <span class="count">${designs.length}</span></button>
      <button role="tab" aria-selected="${savedTab === 'favourites'}" class="${savedTab === 'favourites' ? 'active' : ''}" data-action="saved-tab" data-tab="favourites">♥ Favourites <span class="count">${designs.filter((d) => d.favourite).length}</span></button>
      ${state.compare.length ? `<button class="btn btn-secondary btn-sm" data-action="compare-open">Compare (${state.compare.length})</button>` : ''}
    </div>

    ${designsStatus === 'loading' ? '<div class="feed"><div class="skeleton-card"><div class="skeleton tall"></div></div></div>' : ''}
    ${
      designsStatus !== 'loading' && shown.length
        ? `<div class="saved-grid">${shown.map((d) => savedCard(d, state)).join('')}</div>`
        : ''
    }
    ${
      designsStatus !== 'loading' && !shown.length
        ? savedTab === 'favourites'
          ? emptyState({
              icon: '♡',
              title: 'No favourites yet',
              body: 'Tap the ♥ on a saved design to keep your best ideas together.',
              action: '<button class="btn btn-secondary" data-action="saved-tab" data-tab="all">See all designs</button>',
            })
          : emptyState({
              icon: '✦',
              title: 'Nothing saved just yet',
              body: 'Your outfit ideas will live here. Start with a fabric photo and create your first look.',
              action: '<button class="btn btn-primary" data-action="start-design">Create your first look</button>',
            })
        : ''
    }
    ${state.compare.length === 2 ? compareView(state) : ''}
    ${
      designs.length >= 2
        ? `<p class="small muted">Select up to two designs with the compare button on each card.</p>`
        : ''
    }
  </main>`;
}

function savedCard(d, state) {
  const style = styleById(d.styleId);
  const selected = state.compare.includes(d.id);
  const model = d.characterMode === 'character' ? characterById(d.characterId)?.name : 'Your photo';
  return `<article class="saved-card ${selected ? 'compare-selected' : ''}">
    <button class="saved-media" data-action="open-saved" data-id="${esc(d.id)}" aria-label="Open ${esc(style.name)}">
      ${garmentThumb(d, 'lg')}
      ${d.generated ? '<span class="result-badge small">AI</span>' : ''}
    </button>
    <div class="saved-body">
      <h3>${esc(style.name)}</h3>
      <p class="small">${esc(d.sleeve)} · ${esc(d.neck)} · ${esc(d.length)}</p>
      <p class="small muted">${esc(model || '')}${d.createdAt ? ` · ${esc(timeAgo(d.createdAt))}` : ''}</p>
      <div class="saved-actions">
        <button class="icon-btn ${d.favourite ? 'active' : ''}" data-action="toggle-favourite" data-id="${esc(d.id)}"
          aria-pressed="${!!d.favourite}" aria-label="${d.favourite ? 'Remove from favourites' : 'Add to favourites'}">${d.favourite ? '♥' : '♡'}</button>
        <button class="btn btn-ghost btn-sm" data-action="toggle-compare" data-id="${esc(d.id)}" aria-pressed="${selected}">Compare</button>
        <button class="btn btn-ghost btn-sm danger" data-action="delete-saved" data-id="${esc(d.id)}">Delete</button>
      </div>
    </div>
  </article>`;
}

function compareView(state) {
  const [aId, bId] = state.compare;
  const a = state.designs.find((d) => d.id === aId);
  const b = state.designs.find((d) => d.id === bId);
  if (!a || !b) return '';
  const col = (d) => {
    const style = styleById(d.styleId);
    return `<div class="card compare-card">
      <div class="compare-img-wrap">${d.generated ? imageTag(d.generated, 'Generated preview', { cls: 'compare-img' }) : garmentThumb(d, 'lg')}</div>
      <h3>${esc(style.name)}</h3>
      <p class="small">${esc(d.sleeve)} · ${esc(d.neck)} · ${esc(d.length)}</p>
      <p class="small">${esc(d.silhouette)} · ${esc(d.top)} / ${esc(d.bottom)}</p>
      <p class="small">${esc((d.details || []).join(', ') || 'No extra details')}</p>
    </div>`;
  };
  return `<section class="card compare-section" id="compare">
    <div class="row-between">
      <h2>Comparing two designs</h2>
      <button class="btn btn-ghost btn-sm" data-action="compare-clear">Clear</button>
    </div>
    <p class="small">${esc(AI_NOTICE)}</p>
    <div class="compare-grid">${col(a)}${col(b)}</div>
  </section>`;
}

// ---------------------------------------------------------------- account
export function accountView(state) {
  const user = state.session?.user;
  return `<main id="main" class="wrap page">
    ${pageHead('Your account', user ? 'Account' : 'Sign in to Ntoma', user ? 'Your designs, favourites and tailor sheets, on every device.' : 'Sign in to save designs privately and create AI previews. Signed out, designs stay on this browser only.')}
    <div class="two-col">
      <div>
        ${user ? signedInCard(user) : authCard(state)}
        ${privacyCard()}
      </div>
      <aside>
        ${user ? accountTools() : guestTools()}
        ${settingsCard(state)}
      </aside>
    </div>
  </main>`;
}

/**
 * Settings. Kept to what actually exists: notification choices, motion, and
 * data. No fake toggles for features that are not built, and no dark patterns
 * that make turning something off hard.
 */
function settingsCard(state) {
  const prefs = state.notifPrefs || {};
  const row = (kind, label, hint) => `<div class="setting-row">
      <div>
        <div class="setting-label">${esc(label)}</div>
        <div class="setting-hint">${esc(hint)}</div>
      </div>
      <label class="switch">
        <input type="checkbox" data-input="notif-pref" data-kind="${esc(kind)}" ${prefs[kind] !== false ? 'checked' : ''}
          aria-label="${esc(label)}">
        <span class="track" aria-hidden="true"></span><span class="thumb" aria-hidden="true"></span>
      </label>
    </div>`;
  return `<section class="card" style="margin-top:14px">
    <h2>Settings</h2>
    <p class="sub">Notifications are in-app only. Nothing is pushed to your phone and nothing leaves this device.</p>
    <div class="settings-group">
      <div class="settings-head">When you finish something</div>
      ${row('preview-ready', 'A preview is ready', 'Only when you asked for one and it finished.')}
      ${row('sheet-ready', 'A tailor sheet is made', 'When a sheet has been built and is ready to share.')}
    </div>
    <div class="settings-group">
      <div class="settings-head">Quiet by default</div>
      ${row('design-saved', 'Design saved', 'A record each time you save to your account.')}
      ${row('design-saved-local', 'Saved on this device', 'When a design is kept only in this browser.')}
      ${row('fabric-analysed', 'Fabric read', 'When colours and pattern type have been filled in.')}
      ${row('sync-complete', 'Synced', 'When local designs finish moving to your account.')}
      ${row('sign-in', 'Signed in', 'A record when a session starts on this device.')}
    </div>
    <div class="settings-group">
      <div class="settings-head">Things you should know</div>
      ${row('offline', 'Offline', 'When the connection drops, so you know why AI buttons pause.')}
      ${row('quota-paused', 'Daily previews used up', 'When the free previews reset tomorrow.')}
    </div>
    <p class="small muted">Ntoma never sends marketing or "we miss you" messages. There is no newsletter here.</p>
  </section>`;
}

function signedInCard(user) {
  return `<section class="card">
    <h2>Signed in</h2>
    <p class="sub">${esc(user.email || '')}</p>
    <p class="small">Your designs are stored in your private account space. Ntoma staff cannot browse your photos through the app.</p>
    <div class="actions">
      <button class="btn btn-secondary" data-action="sign-out">Sign out</button>
      <button class="btn btn-ghost danger" data-action="nav" data-page="delete-account">Delete my account…</button>
    </div>
  </section>`;
}

function authCard(state) {
  return `<section class="card">
    <h2>${state.authMode === 'signup' ? 'Create an account' : 'Sign in'}</h2>
    <form data-input="auth-submit" novalidate>
      <label class="field"><span>Email</span>
        <input id="auth-email" type="email" autocomplete="email" inputmode="email" required data-input="auth-email" value="${esc(state.authEmail || '')}">
      </label>
      <label class="field"><span>Password</span>
        <input id="auth-password" type="password" autocomplete="${state.authMode === 'signup' ? 'new-password' : 'current-password'}" minlength="6" required data-input="auth-password">
      </label>
      ${state.authError ? `<p class="inline-error" role="alert">${esc(state.authError)}</p>` : ''}
      ${state.authNotice ? `<p class="notice-ok" role="status">${esc(state.authNotice)}</p>` : ''}
      <button class="btn btn-primary btn-block" type="submit" data-action="auth-submit">
        ${state.authBusy ? 'Please wait…' : state.authMode === 'signup' ? 'Create account' : 'Sign in'}
      </button>
    </form>
    <p class="small">
      ${state.authMode === 'signup' ? 'Already have an account?' : 'New to Ntoma?'}
      <button class="link" data-action="toggle-auth-mode">${state.authMode === 'signup' ? 'Sign in' : 'Create an account'}</button>
    </p>
    <p class="small muted">If sign-up is closed during private testing, ask the Ntoma team for an invite.</p>
  </section>`;
}

function privacyCard() {
  return `<section class="card">
    <h2>Your photos &amp; privacy</h2>
    <ul class="tips">
      <li>Fabric and personal photos are processed in your browser before anything is sent.</li>
      <li>Photos go to Cloudflare Workers AI only when you tap Generate or Analyse, with your consent.</li>
      <li>Saved designs live in your private account storage. Signed out, they stay on this device.</li>
      <li>You can delete any saved design and its photos. Account deletion requests are handled through Support.</li>
    </ul>
    <button class="btn btn-ghost" data-action="nav" data-page="privacy">Read the privacy notice</button>
  </section>`;
}

function accountTools() {
  return `<div class="card">
    <h3>Your data</h3>
    <p class="small">Export a PDF tailor sheet for any design from its page. Delete individual designs from My designs.</p>
    <button class="btn btn-secondary btn-block" data-action="nav" data-page="saved">Go to my designs</button>
    <button class="btn btn-ghost btn-block" data-action="nav" data-page="support">Contact support</button>
    <button class="btn btn-ghost btn-block danger" data-action="nav" data-page="delete-account">Request account deletion</button>
  </div>`;
}

function guestTools() {
  return `<div class="card">
    <h3>Why sign in?</h3>
    <ul class="tips">
      <li>Keep designs across phone and laptop.</li>
      <li>Create AI previews (previews require a signed-in account).</li>
      <li>Favourites that survive clearing your browser.</li>
    </ul>
    <p class="small muted">Signed-out designs stay in this browser and may disappear if you clear site data.</p>
  </div>`;
}

// ------------------------------------------------------------- simple pages
/**
 * Support address.
 *
 * `ntoma.example` is reserved by RFC 2606 and can never receive mail. That makes
 * a shipped app with it in the link a dead end, so the state is made explicit in
 * the UI until a real address replaces this constant.
 */
export const SUPPORT_EMAIL = 'support@ntoma.example';
export const SUPPORT_PUBLISHED = !SUPPORT_EMAIL.endsWith('.example') && !SUPPORT_EMAIL.endsWith('.invalid');

export function supportView(state) {
  return `<main id="main" class="wrap page narrow">
    ${pageHead('Help', 'Support', 'Tell us what went wrong and we will reply. Never send your password or another person’s photo.')}
    <section class="card">
      <h2>What do you need help with?</h2>
      <ul class="tips">
        <li><strong>A preview failed.</strong> Wait a minute and try again; daily limits reset at midnight UTC.</li>
        <li><strong>Something looks wrong.</strong> Tell us the design name and what changed (face, body, print).</li>
        <li><strong>Delete my data.</strong> Use “Request account deletion” on the Account screen.</li>
        <li><strong>An image is mine and shouldn't be here.</strong> Send the link and we will unpublish it.</li>
      </ul>
      <!--
        IMPORTANT: ntoma.example is a reserved documentation domain. Mail sent
        to it is discarded. It is NOT a working support address, and shipping
        with it visible would be a dead end for users and a review risk
        (Guideline 1.5 requires a working contact route). It is kept only as a
        constant that a release build must replace; the test suite asserts the
        address is published before release.
      -->
      <p class="small" id="support-status">
        ${SUPPORT_PUBLISHED
          ? 'A real person reads this inbox. We aim to reply within two working days.'
          : '<strong>No support inbox is published yet.</strong> This build is not release-ready: the address below is a placeholder and mail sent to it will not arrive.'}
      </p>
      <a class="btn btn-secondary" href="mailto:${esc(SUPPORT_EMAIL)}?subject=Ntoma%20support">Email support</a>
      <p class="small muted">Account problems are fastest through the app: <strong>Account → Delete my account</strong> is immediate and needs no reply.</p>
    </section>
  </main>`;
}

export function privacyView() {
  return `<main id="main" class="wrap page narrow">
    ${pageHead('Legal', 'Privacy & AI notice', 'A plain-language summary of what Ntoma does with your photos.')}
    <section class="card">
      <h2>Photos you upload</h2>
      <p class="small">Fabric and personal photos are used to build your design. They are resized in your browser. When you tap Generate or Analyse, they are sent over HTTPS to Ntoma's gateway (Cloudflare Worker) and then to Cloudflare Workers AI to produce the result or description. They are not sent anywhere else.</p>
      <h2>What is stored</h2>
      <p class="small">Signed-in designs are stored in your private Supabase account space, protected by per-user rules. Signed-out designs stay in your browser. Ntoma does not sell your photos or use them to train models.</p>
      <h2>AI notice</h2>
      <p class="small">${esc(AI_NOTICE)}</p>
      <h2>Deleting your data</h2>
      <p class="small">Delete a saved design and its photos from My designs. For account deletion, use the Account screen. Deletion is not instant while the process is being finished for launch; a request is acknowledged and carried out after the operator confirms your identity.</p>
      <h2>Contact</h2>
      <p class="small">Operator contact and the audited legal version of this notice will be published here before public launch.</p>
    </section>
  </main>`;
}

export function deleteAccountView(state) {
  const signedIn = Boolean(state.session?.user);
  // Exact match. Case-folding this let "delete" through, which removes the
  // deliberation the confirmation is there to create.
  const ready = state.deleteAck && (state.deleteTyped || '').trim() === 'DELETE';
  return `<main id="main" class="wrap page narrow">
    ${pageHead('Account', 'Delete your account', 'This is permanent. It happens immediately, not after a review.')}
    <section class="card">
      ${
        signedIn
          ? `
        <h2>What is removed</h2>
        <ul class="tips">
          <li>Every design and tailor sheet you saved.</li>
          <li>Every photo you uploaded: fabric, inspiration and personal photos.</li>
          <li>Your likes on shared looks.</li>
          <li>Your account and sign-in. You will be signed out everywhere.</li>
        </ul>
        <h2 style="margin-top:18px">What is kept</h2>
        <p class="small">A one-way record that a deletion happened, so the same email cannot resurrect deleted content by signing up again. It holds no name, no photos and no designs. Nothing else is retained.</p>
        <p class="small muted">Copies that are already in your own downloads, or that you shared with a tailor, are outside Ntoma's control.</p>

        <hr class="rule">
        <label class="check"><input type="checkbox" data-input="toggle-delete-ack" ${state.deleteAck ? 'checked' : ''}><span>I understand my designs and photos will be permanently removed.</span></label>
        <label class="field" style="margin-top:6px"><span>Type DELETE to confirm</span>
          <input type="text" data-input="set-field" data-field="deleteTyped" value="${esc(state.deleteTyped || '')}"
            autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="DELETE">
        </label>
        <button class="btn btn-danger btn-block" data-action="delete-account-now" ${ready ? '' : 'disabled'}>
          ${state.deleteInProgress ? 'Deleting…' : 'Delete my account permanently'}
        </button>
        ${state.deleteError ? `<p class="notice-warn">${esc(state.deleteError)}</p>` : ''}
        <p class="small muted">Changed your mind? <button class="link" data-action="nav" data-page="account">Go back to your account</button></p>
      `
          : `<p class="small">You are signed out. Sign in first so we delete the right account.</p>
             <button class="btn btn-primary" data-action="nav" data-page="account">Go to sign in</button>`
      }
    </section>
  </main>`;
}
