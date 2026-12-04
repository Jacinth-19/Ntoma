// Build the bundled catalogue snapshot from a reviewed, human-written source
// file. Nothing is scraped and nothing is generated: every entry must already
// carry a rights record, and the build refuses to emit entries it cannot verify
// as internally consistent.
//
//   node catalogue/build.mjs
//
// Output: app/public/catalogue/ntoma-catalogue.json (served as a static asset)
//         catalogue/REVIEW.md (a human-readable rights table)

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const sourcePath = path.join(root, 'catalogue/source/looks.json');
const outPath = path.join(root, 'app/public/catalogue/ntoma-catalogue.json');
const reviewPath = path.join(root, 'catalogue/REVIEW.md');

function validate(look, i) {
  const errors = [];
  const where = `looks[${i}] ${look?.id || '(no id)'}`;
  if (!look?.id) errors.push(`${where}: id`);
  if (!look?.title) errors.push(`${where}: title`);
  if (!look?.rights) errors.push(`${where}: rights`);
  if (look?.rights) {
    if (!/^https?:\/\//.test(String(look.rights.source || ''))) errors.push(`${where}: rights.source must be a URL`);
    if (!look.rights.licence) errors.push(`${where}: rights.licence`);
    if (!look.rights.credit) errors.push(`${where}: rights.credit`);
    if (!look.rights.verifiedAt) errors.push(`${where}: rights.verifiedAt`);
    if (look.rights.verified !== true) errors.push(`${where}: unpublished (rights not verified)`);
  }
  if (look?.image?.src && !/^(https:\/\/|assets\/)/.test(look.image.src)) {
    errors.push(`${where}: image.src must be https:// or an app asset path`);
  }
  if (look?.match === 'verified-exact' && !look?.editionKey) errors.push(`${where}: verified-exact needs editionKey`);
  return errors;
}

async function main() {
  let source;
  try {
    source = JSON.parse(await readFile(sourcePath, 'utf8'));
  } catch {
    console.log('No catalogue source found; writing an explicitly empty snapshot.');
    source = { looks: [], blockedNote: 'No catalogue entries have been reviewed yet.' };
  }
  const errors = [];
  const looks = [];
  (source.looks || []).forEach((look, i) => {
    const e = validate(look, i);
    if (e.length) errors.push(...e);
    else looks.push(look);
  });
  if (errors.length) {
    console.error('Catalogue validation failed:\n' + errors.map((e) => '  - ' + e).join('\n'));
    process.exitCode = 1;
  }
  const published = source.looks?.length || 0;
  const snapshot = {
    generatedAt: new Date().toISOString(),
    note:
      published === 0
        ? 'The catalogue is empty because no outfit photograph has completed a rights review yet. Ntoma does not show unlicensed images to fill the feed.'
        : 'Only looks with a completed rights review are listed. A "verified-exact" print match additionally requires a recorded cloth edition.',
    blocked:
      published === 0
        ? 'No licensed outfit photography is available yet. Designers can submit their own looks from inside Ntoma; each submission is reviewed before publication.'
        : null,
    looks,
  };
  await mkdir(path.dirname(outPath), { recursive: true });
  await writeFile(outPath, JSON.stringify(snapshot, null, 2), 'utf8');

  const rows = looks
    .map(
      (l) =>
        `| ${l.title} | ${l.designer} | ${l.rights.licence} | ${l.rights.verifiedAt} | ${l.match} | ${l.rights.source} |`
    )
    .join('\n');
  await writeFile(
    reviewPath,
    `# Catalogue rights review

Generated ${new Date().toISOString().slice(0, 10)} by \`node catalogue/build.mjs\`.
This file is derived from \`catalogue/source/looks.json\`; do not edit it by hand.

**Published entries: ${looks.length}**${published !== looks.length ? ` (${published - looks.length} rejected)` : ''}

| Look | Designer | Licence | Rights verified | Match type | Source |
|---|---|---|---|---|---|
${rows || '| _none yet_ | | | | | |'}

## What "verified" means here

- **Rights verified**: a named reviewer checked the source page, confirmed the licence permits
  Ntoma to display the image with attribution, and recorded the date.
- **Verified exact print match**: additionally confirmed that the photographed cloth is a specific,
  documented edition (e.g. a maker's registered design) and that the catalogue entry records that
  edition key. No entry claims this without the key.

## How to add a look

1. Add an entry to \`catalogue/source/looks.json\` with a complete rights record.
2. Run \`node catalogue/build.mjs\`; it refuses entries missing a source, licence, credit or date.
3. Review \`catalogue/REVIEW.md\` and commit both files together.
`
  );
  console.log(`catalogue: ${looks.length} published, ${published - looks.length} rejected`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
