// Generates the images used in README.md.
//
// Everything here is composed from files that actually ship:
//   • the licensed onboarding photographs in app/public/photos/
//   • the real app icon in app/icons */
//   • SVG re-creations of the splash and the curved nav geometry
//
// WHY THIS EXISTS RATHER THAN SCREENSHOTS
// A true screenshot needs a browser. This environment has Playwright installed
// but cannot download a browser binary (cdn.playwright.dev is blocked; only
// github.com and npm are reachable), and sharp's SVG renderer ignores
// <foreignObject>, so HTML cannot be rasterised either. Rather than fabricate
// screenshots or claim they show the running app, the README uses:
//   • real assets, composited here
//   • vector re-creations of two pieces of chrome, clearly labelled as such
// and the live app is served from the preview instead.
//
//   node scripts/make-readme-media.mjs

import sharp from 'sharp';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const out = path.join(root, 'docs/media');
mkdirSync(out, { recursive: true });

const credits = JSON.parse(readFileSync(path.join(root, 'app/public/photos/credits.json'), 'utf8')).photos;
const font = 'DejaVu Sans, Verdana, Helvetica, Arial, sans-serif';
const serif = 'Georgia, DejaVu Serif, Times New Roman, serif';

const escapeXml = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ---------------------------------------------------------------- 1. onboarding
// Six licensed photographs, as the onboarding carousel presents them.
async function onboardingBoard() {
  const COLS = 3;
  const CW = 260; // cell width
  const CH = 330; // image height
  const GAP = 14;
  const PAD = 28;
  const FOOT = 74;
  const W = PAD * 2 + COLS * CW + (COLS - 1) * GAP;
  const rows = Math.ceil(credits.length / COLS);
  const H = PAD + 78 + rows * (CH + 46) + (rows - 1) * GAP + FOOT;

  const tiles = await Promise.all(
    credits.map(async (p, i) => {
      const col = i % COLS;
      const row = Math.floor(i / COLS);
      const x = PAD + col * (CW + GAP);
      const y = PAD + 78 + row * (CH + 46 + GAP);
      const buf = await sharp(path.join(root, 'app/public', p.src))
        .resize(CW, CH, { fit: 'cover', position: 'attention' })
        .png()
        .toBuffer();
      const src = `data:image/png;base64,${buf.toString('base64')}`;
      const who = p.credit.photographer;
      return `
        <g>
          <image href="${src}" x="${x}" y="${y}" width="${CW}" height="${CH}" preserveAspectRatio="xMidYMid slice"/>
          <rect x="${x}" y="${y}" width="${CW}" height="${CH}" fill="none" stroke="#00000018"/>
          <text x="${x}" y="${y + CH + 21}" font-family="${font}" font-size="13.5" font-weight="600" fill="#241a12">${escapeXml(
            p.tags.slice(0, 2).join(' · ')
          )}</text>
          <text x="${x}" y="${y + CH + 38}" font-family="${font}" font-size="11.5" fill="#6d5b4b">${escapeXml(
            who
          )} · Pexels #${escapeXml(p.credit.photoId)}</text>
        </g>`;
    })
  );

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <rect width="${W}" height="${H}" fill="#fdfaf4"/>
    <text x="${PAD}" y="${PAD + 22}" font-family="${font}" font-size="11.5" font-weight="700" letter-spacing="1.6"
      fill="#a66d46">ONBOARDING · THREE SCREENS</text>
    <text x="${PAD}" y="${PAD + 52}" font-family="${serif}" font-size="27" font-weight="600" fill="#241a12">
      Real cloth, real people.</text>
    <text x="${PAD}" y="${PAD + 70}" font-family="${font}" font-size="12.5" fill="#6d5b4b">
      Licensed photographs, never AI. Not Ntoma customers; no endorsement implied.</text>
    ${tiles.join('')}
    <text x="${PAD}" y="${H - 30}" font-family="${font}" font-size="11" fill="#8a7a6a">
      Six licensed photographs · Pexels License · verified 2026-12-04 · full credits in app/public/photos/credits.json
    </text>
  </svg>`;

  const file = path.join(out, 'onboarding-photos.png');
  await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(file);
  return file;
}

// ------------------------------------------------------------------ 2. identity
// The icon at the sizes it really ships at, plus the splash as it paints.
async function identityBoard() {
  const W = 900;
  const H = 620;
  const icon512 = readFileSync(path.join(root, 'app/public/icons/icon-512.png')).toString('base64');
  const icon180 = readFileSync(path.join(root, 'app/public/icons/apple-touch-icon.png')).toString('base64');
  const icon32 = readFileSync(path.join(root, 'app/public/icons/favicon-32.png')).toString('base64');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs>
      <radialGradient id="splash" cx="50%" cy="0%" r="120%">
        <stop offset="0" stop-color="#b9794e"/><stop offset="0.46" stop-color="#8a5536"/>
        <stop offset="1" stop-color="#6b3f27"/>
      </radialGradient>
      <clipPath id="phone"><rect x="452" y="64" width="264" height="500" rx="34"/></clipPath>
    </defs>
    <rect width="${W}" height="${H}" fill="#fdfaf4"/>

    <text x="44" y="60" font-family="${font}" font-size="11.5" font-weight="700" letter-spacing="1.6"
      fill="#a66d46">IDENTITY</text>
    <text x="44" y="94" font-family="${serif}" font-size="27" font-weight="600" fill="#241a12">Mark and splash</text>

    <!-- icon at three real sizes, sitting on the surfaces it appears on -->
    <text x="44" y="150" font-family="${font}" font-size="12" fill="#6d5b4b">Home screen · 512</text>
    <image href="data:image/png;base64,${icon512}" x="44" y="162" width="120" height="120"/>
    <text x="188" y="150" font-family="${font}" font-size="12" fill="#6d5b4b">iOS · 180</text>
    <image href="data:image/png;base64,${icon180}" x="188" y="162" width="80" height="80"/>
    <text x="292" y="150" font-family="${font}" font-size="12" fill="#6d5b4b">Tab · 32 and 16</text>
    <image href="data:image/png;base64,${icon32}" x="292" y="166" width="32" height="32"/>
    <image href="data:image/png;base64,${icon32}" x="336" y="174" width="16" height="16"/>

    <text x="44" y="330" font-family="${font}" font-size="12.5" fill="#4a3a2c">Two woven panels, one darker,</text>
    <text x="44" y="350" font-family="${font}" font-size="12.5" fill="#4a3a2c">meeting at a gold seam. Drawn in</text>
    <text x="44" y="370" font-family="${font}" font-size="12.5" fill="#4a3a2c">code by scripts/make-icon.mjs, so</text>
    <text x="44" y="390" font-family="${font}" font-size="12.5" fill="#4a3a2c">every size is generated from one</text>
    <text x="44" y="410" font-family="${font}" font-size="12.5" fill="#4a3a2c">source and cannot drift apart.</text>

    <text x="44" y="470" font-family="${font}" font-size="11.5" fill="#8a7a6a">Splash is static HTML plus 2.4 kB of</text>
    <text x="44" y="488" font-family="${font}" font-size="11.5" fill="#8a7a6a">inlined CSS, so it paints before the</text>
    <text x="44" y="506" font-family="${font}" font-size="11.5" fill="#8a7a6a">bundle is even parsed.</text>

    <!-- phone with the splash -->
    <g clip-path="url(#phone)">
      <rect x="452" y="64" width="264" height="500" fill="url(#splash)"/>
      <image href="data:image/png;base64,${icon512}" x="556" y="230" width="56" height="56"/>
      <text x="584" y="322" font-family="${serif}" font-size="23" font-weight="600" fill="#fdfaf4"
        text-anchor="middle">Ntoma</text>
      <text x="584" y="342" font-family="${font}" font-size="8.3" letter-spacing="1.7" fill="#fdfaf4"
        opacity="0.74" text-anchor="middle">YOUR CLOTH, YOUR STORY</text>
    </g>
    <rect x="452" y="64" width="264" height="500" rx="34" fill="none" stroke="#241a12" stroke-width="6"/>
    <rect x="560" y="76" width="48" height="9" rx="4.5" fill="#241a12"/>

    <text x="452" y="592" font-family="${font}" font-size="11" fill="#8a7a6a">
      Splash as painted · 390 × 844 · fades once the first screen exists</text>
  </svg>`;

  const file = path.join(out, 'identity.png');
  await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(file);
  return file;
}

// ---------------------------------------------------------------- 3. curved nav
// The bar's actual geometry, at the size it renders on a 390px phone.
async function navBoard() {
  const W = 900;
  const H = 360;
  const BAR_W = 374; // 390 - 2 * 8px inset
  const BAR_H = 66;
  const slots = [0, 1, 2, 3, 4].map((i) => ((i + 0.5) / 5) * BAR_W);
  const resting = 33;
  const active = 30;
  const pillTop = 16;
  const pillH = 32;
  const pillW = 52;

  const bar = (activeIndex, dy) => {
    const x0 = (W - BAR_W) / 2;
    let g = `<g transform="translate(${x0},${dy})">`;
    g += `<path d="M0 14 C18 14 20 44 50 44 C80 44 82 14 100 14 L100 64 L0 64 Z"
      fill="#ffffff" stroke="#c9cfd8" stroke-width="0.9" stroke-linejoin="round"
      transform="scale(${BAR_W / 100},${BAR_H / 64})"/>`;
    g += `<rect x="${slots[activeIndex] - pillW / 2}" y="${pillTop}" width="${pillW}" height="${pillH}"
      rx="16" fill="#ead2b0"/>`;
    slots.forEach((x, i) => {
      if (i === 2) {
        g += `<circle cx="${x}" cy="${resting}" r="14" fill="#b9794e"/>`;
        g += `<circle cx="${x}" cy="${resting}" r="5" fill="#fdfaf4"/>`;
      } else {
        const cy = i === activeIndex ? active : resting;
        g += `<circle cx="${x}" cy="${cy}" r="9" fill="${i === activeIndex ? '#8a5536' : '#b9ada0'}"/>`;
      }
    });
    return g + '</g>';
  };

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <rect width="${W}" height="${H}" fill="#eef0f4"/>
    <text x="44" y="46" font-family="${font}" font-size="11.5" font-weight="700" letter-spacing="1.6"
      fill="#a66d46">NAVIGATION</text>
    <text x="44" y="78" font-family="${serif}" font-size="27" font-weight="600" fill="#241a12">
      Curved, icon-only, no labels</text>
    <text x="44" y="100" font-family="${font}" font-size="11.5" fill="#6d5b4b">
      Real cubic path · sliding pill indicator · five 44px targets · each with an aria-label</text>
    ${bar(1, 132)}
    ${bar(4, 226)}
    <text x="44" y="334" font-family="${font}" font-size="10.5" fill="#7b8a9a">
      Drawn to the shipped geometry (374 × 66 at 390px wide); the pill clears the bar's top edge by 2px at every slot.
    </text>
  </svg>`;

  const file = path.join(out, 'curved-nav.png');
  await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(file);
  return file;
}

const made = await Promise.all([onboardingBoard(), identityBoard(), navBoard()]);
for (const f of made) {
  console.log('wrote', path.relative(root, f));
}

// A tiny manifest so the README and the docs agree on what each image is.
writeFileSync(
  path.join(out, 'SOURCES.md'),
  `# Media provenance

Every image in this folder is generated by \`scripts/make-readme-media.mjs\`.
Re-run it with \`node scripts/make-readme-media.mjs\`.

| File | Made from | Honest description |
|---|---|---|
| \`onboarding-photos.png\` | The six licensed photographs that ship in \`app/public/photos/\` | A real composite of the actual onboarding imagery, with each photographer and Pexels photo ID printed under the tile. |
| \`identity.png\` | \`app/public/icons/icon-512.png\`, \`icon-180\`, \`favicon-32\` | The real icon at the sizes it ships at. The splash panel is a vector re-creation of the shipped splash markup, drawn at 390 × 844. |
| \`curved-nav.png\` | The geometry in \`app/src/styles/ios.css\` and \`app/src/ui/nav.js\` | A vector diagram at the bar's real rendered size (374 × 66), not a screenshot. |

## What these are not

They are **not screenshots of the running app.** This environment cannot run a
browser: Playwright is installed but its browser download host is unreachable,
and sharp's SVG renderer ignores \`foreignObject\`, so HTML cannot be rasterised
either. Presenting a drawn mock as a screenshot would be dishonest, so each one
is labelled for what it is, and the running app is served locally instead
(\`npm run serve\`).
`
);
