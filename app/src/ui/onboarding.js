// First-run onboarding: three real-photograph screens, then straight into the app.
//
// Design intent — "simple, and like a person made it":
//  • One idea per screen, no wheels, no badges, no streaks.
//  • Real licensed photographs, not illustrations of people, because this is a
//    fashion product and the first thing a person should feel is the clothes.
//  • Every photo is labelled as licensed inspiration. The Pexels licence
//    forbids implying that the people shown endorse the product, so nothing
//    here presents them as Ntoma customers or models.
//  • Skippable from the first screen. Onboarding must never be a toll gate.
//
// Committed before the app renders, so there is no flash of the wrong screen.

import { esc } from '../core/escaping.js';

export const ONBOARDING_KEY = 'ntoma.onboarded.v1';

/**
 * The opening photograph is baked in rather than fetched, so the very first
 * screen has its image on the first paint. A fetched manifest would leave the
 * hero empty for a network round trip — on a slow phone that is the difference
 * between "beautiful" and "broken". The rest of the credits file still drives
 * anything added later.
 */
const FIRST_PHOTO = {
  id: 'kente-portrait',
  src: 'photos/kente-portrait-840.webp',
  srcset: 'photos/kente-portrait-420.webp 420w, photos/kente-portrait-840.webp 840w',
  placeholder: 'photos/kente-portrait-lqip.webp',
  alt: 'Portrait of a Ghanaian woman in vibrant kente cloth with an afro hairstyle',
  credit: { photographer: 'Pexels contributor' },
};

const SLIDES = [
  {
    photo: 'kente-portrait',
    kicker: 'Welcome to Ntoma',
    title: 'Your cloth. Your story.',
    body: 'Ntoma means cloth. Take a photo of your fabric and see it on a look before you cut.',
  },
  {
    photo: 'yellow-print-dress',
    kicker: 'How it works',
    title: 'Three taps to a look.',
    body: 'Pick a style, add your fabric, choose a model. You get a preview and a tailor sheet you can share.',
  },
  {
    photo: 'blue-headwrap',
    kicker: 'Made for you',
    title: 'No photo of yourself needed.',
    body: 'Start with a fictional model. Add your own photo only if you want to, and only with your consent.',
  },
];

/**
 * Onboarding markup. `photos` is the credits array built by
 * scripts/build-photos.mjs; missing photos fall back to a warm panel rather
 * than a broken image.
 */
export function onboardingView({ step = 0, photos = [] } = {}) {
  const byId = new Map(photos.map((p) => [p.id, p]));
  // Guarantee the first slide can always render.
  if (!byId.has(FIRST_PHOTO.id)) byId.set(FIRST_PHOTO.id, FIRST_PHOTO);
  return `<div class="onboard" role="dialog" aria-modal="true" aria-label="Welcome to Ntoma">
    <div class="onboard-track" style="--step:${step}">
      ${SLIDES.map((s, i) => {
        const p = byId.get(s.photo);
        return `<section class="onboard-slide ${i === step ? 'current' : ''}" aria-hidden="${i === step ? 'false' : 'true'}" ${
          i === step ? '' : 'inert'
        }>
          <div class="onboard-art" style="${p ? `background-image:url(${esc(p.placeholder)})` : ''}">
            ${
              p
                ? `<img src="${esc(p.src)}" srcset="${esc(p.srcset)}" sizes="100vw" alt="${esc(p.alt)}" fetchpriority="${i === 0 ? 'high' : 'low'}" decoding="async" width="840" height="1120">`
                : ''
            }
            <span class="onboard-credit">Licensed photo · ${p ? esc(p.credit.photographer) : 'Ntoma'}</span>
          </div>
          <div class="onboard-copy">
            <p class="onboard-kicker">${esc(s.kicker)}</p>
            <h1 class="onboard-title">${esc(s.title)}</h1>
            <p class="onboard-body">${esc(s.body)}</p>
          </div>
        </section>`;
      }).join('')}
    </div>

    <div class="onboard-foot">
      <div class="onboard-dots" role="tablist" aria-label="Onboarding steps">
        ${SLIDES.map(
          (_, i) =>
            `<button class="onboard-dot ${i === step ? 'on' : ''}" role="tab" aria-selected="${i === step}" aria-label="Step ${i + 1}" data-action="onboard-go" data-step="${i}"></button>`
        ).join('')}
      </div>
      <div class="onboard-actions">
        <button class="btn btn-ghost" data-action="onboard-skip">Skip</button>
        ${
          step < SLIDES.length - 1
            ? `<button class="btn btn-primary" data-action="onboard-next" data-step="${step + 1}">Next</button>`
            : `<button class="btn btn-primary" data-action="onboard-done">Start designing</button>`
        }
      </div>
      <p class="onboard-legal">Photos are licensed stock, not Ntoma customers. Ntoma never implies they endorse it.</p>
    </div>
  </div>`;
}

export const ONBOARDING_STEPS = SLIDES.length;
