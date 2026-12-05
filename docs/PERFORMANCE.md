# Performance

## The claim being tested

"Boot in less than one second."

## What was measured, and with what

Measured with `node tests/dom/boot-perf.mjs`, which loads the **real built
bundle** (`dist/app.js`, 114.7 kB) plus the real `dist/index.html` into jsdom,
with all network blocked, and waits until the first screen is in the DOM.

```
Boot timing — jsdom, no network, Node v22.22.3
  bundle: app.js 114.7 kB, app.css 38.7 kB
  runs: 7
  best   56.8 ms
  median 89.1 ms
  mean   92.6 ms
  worst  143.1 ms
  median breakdown: DOM 10.6 ms, exec 0.8 ms, render 67.3 ms
  first screen rendered: yes
```

### What this proves

Script execution and DOM construction are far under one second. The work the
code controls — parsing the HTML, running the bundle, building the first screen
— costs tens of milliseconds, not hundreds.

### What this does NOT prove, stated plainly

- **Not a device measurement.** jsdom is a DOM implementation in Node, not a
  phone browser. It does not paint, does not run a real layout engine, and its
  timings are not a phone's timings. The number above is a budget check on our
  own code, not a time-to-paint figure.
- **No network is simulated.** Time-to-first-byte, TLS setup and mobile latency
  are outside this measurement and are usually the dominant term on 3G.
- **No low-end Android device was available** in this environment, so the
  "under 1 second on a real phone" claim is **NOT TESTED**. It is not asserted
  anywhere in the product or the store copy.

The honest summary: the app's own boot work is small enough that a phone should
be well inside a second, but that has not been measured on a phone.

## What was changed to get there

The most important change was **ordering**, not micro-optimisation.

### 1. Nothing network-bound blocks the first paint

`boot()` used to `await cloud.restore()` and `await initCatalogue()` before
calling `render()`. On a slow or failing network that meant a blank "Loading
Ntoma…" until Supabase answered. Now:

1. render from `localStorage` and memory, immediately;
2. hide the splash;
3. restore the session, fetch the catalogue and load onboarding photos on
   `requestIdleCallback`.

Signed-out visitors never wait for an auth round trip at all.

### 2. The splash is static markup

`#splash` is plain HTML plus an inlined 2.4 kB stylesheet. It paints on the
first frame, before `app.js` is even parsed, and needs no extra request. It
animates only `transform` and `opacity`, so it stays on the compositor.

`hideSplash()` waits for the first screen to be in the DOM, then fades. If the
first paint was faster than 120 ms it holds briefly so the transition reads as
deliberate rather than as a flicker.

### 3. Renders are coalesced

Several `setState()` calls in one task used to rebuild the whole page each time.
`subscribe()` now schedules one `render()` per animation frame. Measured
`innerHTML` writes during boot went from **5 to 3**, and the two remaining are
the genuine first paint and the post-catalogue update.

### 4. Style art is cached and deterministic

`styleArt()` used `Math.random()` in its SVG pattern id. That had two costs:

- identical art produced different markup on every render, so keyed diffing
  could never detect "unchanged";
- the same 14 SVGs were rebuilt and re-parsed on every navigation.

It is now keyed on `(style, colours)` and cached, so a repeat render is a map
lookup (measured at 1.6 µs).

### 5. Skeletons are compositor-only

The skeleton shimmer animated `background-position`, which repaints the whole
card every frame. It is now a pseudo-element animated with `transform`, which
the compositor handles without repainting. Skeletons also now mirror the real
card shape (image block + two text lines) instead of a bare rectangle.

### 6. Onboarding photographs are pre-sized

Each photograph ships at 420 px and 840 px WebP with a 24 px blurred
placeholder used as the background, so the frame is warm before the image
arrives. Total for all six photographs: **408 kB**, and the three used by
onboarding are precached by the service worker.

The opening photograph is hard-coded into the bundle rather than read from a
fetched manifest, so the first onboarding screen never shows an empty frame.

## Regression guard

`tests/dom/boot-perf.mjs` fails the build if the median exceeds 1000 ms in
jsdom, and fails if the first screen never renders. The threshold is
deliberately stricter than the product target, so a real regression is caught
long before a phone would notice it.
