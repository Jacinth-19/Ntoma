# Catalogue sourcing rules

The discover feed must never imply a real outfit exists unless it does, and must
never use a photograph it has no right to use. These rules are enforced in code
by `validateCatalogueLook()` (`app/src/core/catalogue.js`) and by CHECK
constraints on `ntoma_catalogue`.

## The three matching states

| State | Meaning | What the UI says |
|---|---|---|
| `verified-exact` | The cloth identity is confirmed with the maker or distributor | "Verified exact print match" |
| visually similar | The image scored close, nothing more | "Likely same print — unverified" |
| no match | Nothing in the catalogue is close | "No exact match found" |

`verified-exact` requires **both** an `editionKey` and `rights.printLevel = true`.
Without them the record is rejected at build time, so a scoring bug cannot
upgrade a look to "verified".

Similarity is a ranking, never a probability. The fixture tests pin this: two
textures can look alike and still be different cloth, and the wording says so.

## Publishing a look

Every entry needs:

- `image.src` that the app can actually load;
- `rights.verified = true`;
- `rights.licence` — the actual licence, in words;
- `rights.credit` — who to credit;
- `rights.source` — an `https://` URL a reader can check;
- `rights.verifiedAt` — the date the rights were checked.

Entries that fail any of these are **not published**. `catalogue/build.mjs`
prints how many were rejected and why, and that count goes into the build log.

## What is forbidden

- Scraping Instagram, Pinterest, TikTok or any social platform.
- Using a real person's face without documented consent.
- Copying a designer's photograph and calling it inspiration.
- Inventing a maker, a licence or a source.
- Claiming a verified print match that no maker confirmed.

## The current state

`catalogue/source/looks.json` contains **only Ntoma's own illustrations**
(`catalogue/source/generate-fixtures.mjs`). They are:

- original SVG, generated deterministically in this repository;
- licensed "Ntoma original illustration";
- labelled `designer-submitted`;
- presented as illustrations, explicitly not photographs of real garments.

Real Ghanaian outfits from licensed sources are **not** in the feed, because no
lawful source was reachable from this environment. Adding them requires the
owner to either:

1. license photography directly from makers (with a written record per image), or
2. accept maker submissions through a form that captures the rights declaration
   and the source URL.

Until then the feed is honest about what it contains.

## Adding a real look

1. Get written permission from the rights holder. Record who, when, and the terms.
2. Add the entry to `catalogue/source/looks.json` with the full rights record.
3. Run `npm run catalogue`; it refuses anything incomplete.
4. Look at the result in the app and check the source link resolves.
5. Keep the permission record outside the repository; the repository stores only
   the licence name, credit, source URL and verification date.

## Removal

If a rights holder asks for removal, remove the entry from `looks.json`, rebuild,
and unpublish the row. The app's look sheet tells people to use Support for
exactly this. Removal should happen the same day the request is received.
