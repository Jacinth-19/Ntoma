<div align="center">

<img src="docs/media/identity.png" alt="The Ntoma mark at launcher sizes, beside the splash screen: a warm clay gradient with a cream cloth mark and the words Ntoma — your cloth, your story." width="820">

# Ntoma

**Your cloth, your story.**

A Ghana-inspired fashion app for women. Put your own fabric on a style, see it
on a body before you cut, and walk into the tailor with a sheet instead of a
description.

[Run it](#run-it-locally) · [What is built](#what-is-built) · [Licences](#licences-and-credits) · [What is not done](#what-is-not-done)

</div>

---

## The idea

Buying fabric in Accra is the easy part. Knowing whether the six yards you just
bought will work as a slit kaba, and being able to explain that to a tailor
without a drawing, is the hard part.

Ntoma closes that gap. You photograph your cloth, pick a silhouette, and the app
builds a preview and a printable tailor sheet. No personal photo is required to
start, and nothing is shared unless you choose to share it.

It is deliberately small. There is one flow, it is short, and every screen
answers a question you would actually ask.

<div align="center">
<img src="docs/media/onboarding-photos.png" alt="Six licensed photographs of women in kente, ankara and headwraps, each labelled with its photographer and Pexels photo ID." width="820">
</div>

**These are real photographs, not AI.** The onboarding uses licensed stock so
the first thing a new person sees is real cloth on real people. They are *not*
Ntoma customers, and nothing in the app implies they endorse it — the Pexels
licence forbids that, and the copy says so outright.

---

## What is built

| | |
|---|---|
| **Onboarding** | Three screens on real licensed photographs. Skippable from the first. Says "no photo of yourself needed" before you have to ask. |
| **Logo and splash** | One mark drawn in code at every size. The splash is static HTML with inlined CSS, so it paints before the bundle is parsed. |
| **Curved navigation** | A real SVG cubic notch, a sliding pill indicator, icons only with `aria-label` for screen readers. |
| **Skeleton and transitions** | Shimmer on every load, a 200 ms transition on every navigation. All of it respects `prefers-reduced-motion`. |
| **Notifications** | In-app only, stored on the device, quiet by default. Nine switches. No push permission is ever requested and there is no marketing. |
| **Boot under a second** | First paint no longer waits on the network. See [performance](docs/PERFORMANCE.md). |
| **14 styles** | Kaba and slit, kaftan, evening gown, smock-inspired, two-piece and more, each with original SVG line art. |
| **Tailor sheet** | A printable PDF with your fabric, the style, measurements and an honest note about what the preview can and cannot promise. |
| **Account deletion** | Real, immediate, self-service, in-app **and** at a public web page (`/delete-account.html`) for anyone who uninstalled or lost their phone. |
| **Quota and admission** | Atomic per-user and global daily limits enforced in Postgres, fail-closed. |
| **Live catalogue** | Reads published rows from `ntoma_catalogue`, falls back to the bundled snapshot if the backend is unreachable. |

<div align="center">
<img src="docs/media/curved-nav.png" alt="Two drawings of the curved nav bar at its real rendered size, showing the concave notch and the sliding pill indicator behind the active icon." width="820">
</div>

### About the curved nav bar

The brief asked for Flutter's `curved_navigation_bar`. **Flutter is not used and
was not added** — shipping a second framework to draw five buttons would be a
straight regression for a mobile-first app.

The behaviour was reproduced instead, in about ninety lines of CSS and one SVG
path: the concave dip, the indicator that slides between destinations with a
spring curve, the active icon lifting into the notch, and no labels anywhere.
The label is carried by `aria-label` so nothing is lost to a screen reader.

The bar is drawn to real geometry rather than eyeballed — 374 × 66 at a 390 px
width, with the pill clearing the bar's top edge by 2 px at every slot. That
detail came from rendering the arithmetic, because the first version had the
indicator breaking the silhouette at the outer slots and it looked like a bug,
because it was one.

---

## Run it locally

```bash
npm install
npm run build      # writes dist/
npm run serve      # http://localhost:8099
```

`dist/` is committed on purpose: it is the deployable artefact, and the service
worker caches from it.

```bash
npm run test:all   # 57 unit + 39 gateway + 45 DOM checks
npm run build:dev  # build without comment stripping
```

To check the boot budget:

```bash
node tests/dom/boot-perf.mjs
```

---

## Licences and credits

### Onboarding photographs — Pexels License

Six photographs, verified **2026-12-04**. The Pexels License permits use on a
website, blog or app, does not require attribution, and allows modification. It
forbids implying that the people shown endorse the product, selling unaltered
copies, and using the imagery as a logo or trademark.

Every credit, source URL and licence record lives in
**[`app/public/photos/credits.json`](app/public/photos/credits.json)**.

| Photo | Photographer | Pexels ID |
|---|---|---|
| `kente-portrait` | Pexels contributor | [36603049](https://www.pexels.com/photo/ghanaian-woman-in-kente-with-chains-art-portrait-36603049/) |
| `purple-print-seated` | Pexels contributor | [33378429](https://www.pexels.com/photo/33378429/) |
| `headwrap-gold` | real gayu | [33968170](https://www.pexels.com/photo/33968170/) |
| `blue-headwrap` | Pexels contributor | [5500457](https://www.pexels.com/photo/5500457/) |
| `yellow-print-dress` | Kweku Ikon | [16136340](https://www.pexels.com/photo/16136340/) |
| `print-low-angle` | Pexels contributor | [20660459](https://www.pexels.com/photo/20660459/) |

**How they are used, and how they are not:**

- Used **only** in onboarding, as inspiration, always captioned "Licensed photo".
- **Never** presented as Ntoma customers, models, or AI output.
- **Never** used to imply endorsement, and the onboarding copy states this.
- **Never** used in the logo, the icon or the splash mark.
- Optimised to WebP at 420 px and 840 px with a blurred placeholder.
  All six together are **408 kB**.

### The rest

| Asset | Licence |
|---|---|
| App icon, favicon, Play Store assets | Original work, drawn by `scripts/make-icon.mjs`. Yours. |
| 14 style illustrations | Original SVG line art in `app/src/core/styles.js`. Yours. |
| 8 catalogue looks | Original SVG illustrations, drawn from the style definitions. Deliberately illustrations, not photography, so the feed demonstrates the product without using anyone else's pictures. |
| Typefaces | System fonts only — SF Pro / Segoe UI / Roboto. Nothing is bundled or downloaded, so there is no font licence to track. |
| Code | All rights reserved — see [LICENSE](LICENSE). Change it before publishing if you want the code to be open source. |

The app ships **no** third-party fonts, no icon packs, no analytics SDKs and no
advertising libraries. The only runtime dependency is the browser.

---

## What is not done

This section exists because a README that only lists wins is not useful.

- **No APK, and this is not a native app.** It is a Progressive Web App —
  installable from the browser. [Capacitor](https://capacitorjs.com) would
  produce an APK, but it would wrap this same web code in a WebView; it would not
  become native. No emulator was available here to test one.
- **No real-device testing.** There is no phone and no browser in this
  environment, so layout is verified by DOM assertions and by rendering the
  actual assets — not by looking at the assembled page on a device.
- **The screenshots above are drawn, not captured.** Playwright is installed but
  its browser download host is unreachable, and sharp's SVG renderer ignores
  `foreignObject`, so HTML cannot be rasterised. Every image is labelled for what
  it is; see [`docs/media/SOURCES.md`](docs/media/SOURCES.md).
- **Worker not deployed from here.** The gateway config is fixed and tested, but
  there is no Cloudflare connector in this session. Add the two repo secrets to
  deploy it.
- **Support email is a placeholder.** `support@ntoma.example` is a reserved
  domain that can never receive mail. The app says so on screen rather than
  pretending otherwise, and a test stops a placeholder being advertised as live.
  **This blocks release.**
- **No push notifications.** By choice: in-app only.
- **No social login.** By choice, and it keeps Guideline 4.8 out of scope.
- **No payments.** Nothing to license yet.
- **Gateway deployment needs two secrets** (`CLOUDFLARE_API_TOKEN`,
  `CLOUDFLARE_ACCOUNT_ID`) that only a repo owner can add, and the Worker needs
  the `Workers AI` binding, which is declared in `wrangler.toml` but only takes
  effect on deploy.
- **No Cloudflare connector exists here**, so the Worker has not been deployed
  from this session. The database side is live and tested; the Worker side is
  tested locally against its own contract suites only.

Deeper detail, including exactly what was proven and how:
[`docs/APP-STORE-READINESS.md`](docs/APP-STORE-READINESS.md) ·
[`docs/PERFORMANCE.md`](docs/PERFORMANCE.md) ·
[`docs/UI-NOTES.md`](docs/UI-NOTES.md) ·
[`docs/REPORT.md`](docs/REPORT.md)

---

## How it is built

Vanilla HTML, CSS and JavaScript. No framework, no bundler config beyond
esbuild, no client-side router library. Views are pure functions of state.

```
app/
  public/          index.html, splash.css, icons/, photos/
  src/
    app.js         boot, routing, actions, state
    core/          styles, design, catalogue, match, recommend,
                   notifications, pdf, export, images, escaping
    ui/            views-home, views-design, views-discover,
                   views-library, components, nav, onboarding
    cloud/         auth + data, gateway client
    styles/        app.css (base), ios.css (design layer)
gateway/           Cloudflare Worker: auth, quota, AI proxy
supabase/          migrations, applied 001–005
scripts/           build, serve, icon, photo pipeline, README media
tests/             unit, gateway contract, DOM
```

**Fenced database writes.** Deleting an account takes an advisory lock on the
storage prefix, so an upload in flight cannot land an object after the drain has
run. The deletion path was tested against a real account holding a real object,
which is how two bugs in it were found.

**Photos never leave the device unless you ask.** Fabric is resized in-browser
and only sent to the gateway when you tap Generate or Analyse.

---

<div align="center">

Built for the woman who already knows exactly what she wants to wear.

</div>
