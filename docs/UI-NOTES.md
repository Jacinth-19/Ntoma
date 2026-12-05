# UI notes

Design decisions that are worth recording because they were judgement calls, not
obvious defaults.

## About "Flutter's curved nav bar"

**This app has no Flutter runtime, and none was added.**

The request was for the look and feel of Flutter's `curved_navigation_bar`
package. The app is vanilla HTML/CSS/JS; introducing Flutter would mean
shipping a second framework — several megabytes of runtime — to render five
buttons. That is a straight regression for a mobile-first product.

So the *behaviour* was reproduced instead, in about 90 lines:

| Flutter package behaviour | What this app does |
|---|---|
| Concave dip in the bar's top edge | A real SVG cubic path, `preserveAspectRatio="none"`, so it scales to any width instead of a rounded rectangle pretending to be a curve |
| Indicator that animates between tabs | A clay disc translated with `left` and a spring-style cubic-bezier |
| Icon lifts into the notch | `transform: translateY(-15px) scale(1.06)` on the active icon |
| Icons only, no labels | Yes — label carried by `aria-label` so screen readers still announce it |
| Raised centre action | The create button is a filled disc |

If this product later moves to Flutter for real Android packaging, the nav
should be rebuilt with the actual package rather than ported from this CSS.

## Curved nav: why icon-only works here

Five icon-only destinations are only acceptable if the icons are unambiguous.
These are a house, a grid, a plus, a heart and a person — the most conventional
set in mobile UI. The bar never shows a label, but every button has an
`aria-label`, and the active button exposes `aria-current="page"`.

The bar floats 8 px off the edge with a safe-area inset, so it clears the home
indicator on notched phones. Content is padded to `88px + safe-area` so nothing
ends up underneath it.

## Onboarding

Three screens, because that is the shortest sequence that answers the three
questions a new person actually has: *what is this*, *how does it work*, *what
will it ask of me*.

- **Real photographs, not illustrations.** This is a fashion product; the first
  thing someone should feel is the clothes.
- **Skippable from screen one.** Onboarding is not a toll gate.
- **The last screen answers the privacy question before it is asked** — "No
  photo of yourself needed."
- **Every photo is credited and labelled as licensed stock.** The Pexels licence
  forbids implying that the people shown endorse the product, so the copy says
  outright that they are not Ntoma customers and that no endorsement is implied.

The photographs are licensed under the Pexels License (verified 2026-12-04).
Attribution is not required by that licence but is given anyway, and the full
record lives in `app/public/photos/credits.json`.

## Notifications

Deliberately quiet, and deliberately local.

- **No push permission is ever requested.** Nothing leaves the device.
- **Two types are on by default**, both outcomes the person waited for: a
  preview finishing, and a tailor sheet being ready.
- **Chatter is off by default**: design saved, fabric read, signed in, synced.
- **No marketing, ever.** There is a test that fails if notification copy starts
  reading like a campaign (`every notification has copy with no marketing tone`).
- **Repeat actions are deduplicated**, so saving twice does not create two
  identical rows.
- The empty state says "Ntoma does not send messages to win you back", which is
  a promise the code actually keeps.

## Motion

- Page transitions: 200 ms rise-and-fade. Fast enough to read as responsiveness
  rather than as a wait.
- The nav indicator uses a spring cubic-bezier `(0.22, 1.4, 0.4, 1)` so it
  slightly overshoots and settles, which is what makes it feel physical.
- **Everything respects `prefers-reduced-motion`**: splash, onboarding slides,
  page transitions, skeletons and the nav indicator all drop to near-zero
  duration.
- No motion carries information. Anything animated also exists in a static
  state.

## Colour and type

Unchanged from the existing system: warm clay palette, Georgia for display
headings, system sans for body. The icon and splash use the same clay family so
the launcher icon, splash, and in-app chrome feel like one product.

The previous icon was a bare letter "N" and the favicon was a *different* mark.
Both now come from `scripts/make-icon.mjs`, which draws a folded-cloth mark:
two woven panels, one darker, meeting at a gold seam.

## Known gaps in this pass

- **No real-device visual QA.** There is no Chromium and no phone in this
  environment, so layout was verified by DOM assertions and by reviewing the
  CSS, not by looking at a rendered screen. Screenshots of the running app are
  worth taking on a real device before release.
- **No dark-mode pass on the new components.** The onboarding and notification
  panels use the light palette only.
- **Landscape** is not specially designed; the app is portrait-first.
