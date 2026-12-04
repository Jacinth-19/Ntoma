// Home screen. The emotional entry point: an immediately useful feed preview
// plus one obvious path into creating a design from fabric.

import { esc } from '../core/escaping.js';
import { styleArt, styleById } from '../core/styles.js';
import { CHARACTERS, characterImagePath } from '../core/characters.js';
import { imageTag } from './dom.js';

export function homeView(state) {
  const looks = state.catalogue.slice(0, 4);
  return `<main id="main" class="wrap page page-home">
    <section class="hero">
      <div class="hero-copy">
        <p class="eyebrow">Ghana-inspired · made for your phone</p>
        <h1>Your fabric.<br><em>Your story.</em></h1>
        <p class="lead">Upload the cloth you already love. Ntoma puts it on a style you choose — on your own photo or on a fictional Ntoma model — so you can see the idea before you cut.</p>
        <div class="hero-actions">
          <button class="btn btn-primary btn-lg" data-action="start-design">Start with my fabric</button>
          <button class="btn btn-secondary btn-lg" data-action="nav" data-page="discover">Browse real looks</button>
        </div>
        <ul class="hero-points">
          <li><span aria-hidden="true">✓</span> No personal photo needed</li>
          <li><span aria-hidden="true">✓</span> Free to try</li>
          <li><span aria-hidden="true">✓</span> Tailor sheet you can share</li>
        </ul>
      </div>
      <div class="hero-art" aria-hidden="true">
        ${styleArt('kaba-slit', { fabricColors: ['#f1e2cc', '#9b5f38', '#f6d9a4'] })}
        <div class="hero-badge">AI-generated inspiration</div>
      </div>
    </section>

    <section class="how">
      <p class="eyebrow">How it works</p>
      <ol class="steps">
        <li><span class="step-n">1</span><div><strong>Photo your fabric</strong><p>Lay it flat in good light. We read its colours and pattern as a visual hint, never as a fibre or print test.</p></div></li>
        <li><span class="step-n">2</span><div><strong>Choose a look</strong><p>Kaba and slit, straight dress, kaftan and more — then set sleeves, neckline, length and details.</p></div></li>
        <li><span class="step-n">3</span><div><strong>Pick a model</strong><p>Use a fictional Ntoma character (no personal photo leaves your phone) or your own photo with consent.</p></div></li>
        <li><span class="step-n">4</span><div><strong>See &amp; share</strong><p>Download a labelled preview, save it to your private gallery, and give your tailor the PDF sheet.</p></div></li>
      </ol>
    </section>

    <section class="teaser">
      <div class="section-head row">
        <div>
          <p class="eyebrow">Discover</p>
          <h2>Inspiration from real makers</h2>
          <p class="sub">Self-listed looks and verified public-domain cloth photography. Every card states its source.</p>
        </div>
        <button class="btn btn-ghost" data-action="nav" data-page="discover">See all →</button>
      </div>
      ${looks.length ? `<div class="feed feed-home">${looks.map(feedCard).join('')}</div>` : `<div class="card notice-card"><p><strong>The catalogue is still being verified.</strong> Ntoma only shows outfit photographs whose reuse rights and source we can evidence. A designer-uploaded catalogue is built and ready; it fills as makers publish their own looks.</p><button class="btn btn-secondary btn-sm" data-action="nav" data-page="discover">See what's available</button></div>`}
    </section>

    <section class="characters-teaser">
      <div class="section-head">
        <p class="eyebrow">Nobody has to see your photo</p>
        <h2>Choose a Ntoma character</h2>
        <p class="sub">Eight fictional models in a range of skin tones and body shapes, drawn for Ntoma. No real person's face is used or scraped.</p>
      </div>
      <div class="character-row">
        ${CHARACTERS.slice(0, 6)
          .map(
            (c) => `<figure class="character-fig">${imageTag(characterImagePath(c.id), `${c.name}, a fictional Ntoma model`)}<figcaption>${esc(c.name)}</figcaption></figure>`
          )
          .join('')}
      </div>
      <button class="btn btn-primary" data-action="start-design">Design with a character</button>
    </section>

    <section class="styles-teaser">
      <div class="section-head">
        <p class="eyebrow">Ghana-inspired collection</p>
        <h2>14 styles to make your own</h2>
      </div>
      <div class="styles-mini">
        ${['kaba-slit', 'kaftan', 'evening-gown', 'smock-inspired', 'two-piece', 'a-line-gown']
          .map((id) => {
            const s = styleById(id);
            return `<button class="style-mini" data-action="start-style" data-style="${esc(id)}">
              <span class="style-mini-art">${styleArt(s)}</span>
              <strong>${esc(s.name)}</strong>
            </button>`;
          })
          .join('')}
      </div>
    </section>
  </main>`;
}

export function feedCard(look) {
  const badge = look.match === 'verified-exact'
    ? '<span class="badge badge-verified">Verified exact</span>'
    : look.match === 'designer-submitted'
      ? '<span class="badge badge-maker">Maker</span>'
      : look.match === 'verified-open'
        ? '<span class="badge badge-open">Open licence</span>'
        : '<span class="badge">Inspiration</span>';
  return `<article class="look-card">
    <button class="look-image" data-action="open-look" data-id="${esc(look.id)}" aria-label="Open ${esc(look.title)}">
      ${imageTag(look.image.src, look.image.alt, { cls: 'look-img', sizes: '(max-width:640px) 50vw, 260px' })}
      ${badge}
    </button>
    <div class="look-meta">
      <strong>${esc(look.title)}</strong>
      <span>${esc(look.designer)}${look.place ? ` · ${esc(look.place)}` : ''}</span>
      <button class="icon-btn" data-action="like-look" data-id="${esc(look.id)}" aria-label="Like ${esc(look.title)}" aria-pressed="false">♡</button>
    </div>
  </article>`;
}
