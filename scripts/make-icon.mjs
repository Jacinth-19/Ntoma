// Generates the Ntoma app icon and Play Store asset.
//
// The mark is a folded cloth: two woven panels meeting at a seam, in the app's
// clay and gold palette. It reads as fabric at 48 px and needs no letterform,
// which matters because the favicon-sized version is what most people see.
//
//   node scripts/make-icon.mjs

import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');

const CLAY = '#a66d46';
const CLAY_DARK = '#8a5536';
const GOLD = '#d9a94a';
const PAPER = '#fdfaf4';
const INK = '#241a12';

/**
 * The cloth mark: two woven panels of different tone meeting at a gold seam.
 * Contrast between the panels is what makes it read as folded cloth rather than
 * a flat block, so the tones are deliberately far apart.
 */
function markSvg({ inset = 0, background = PAPER, rounded = 0 } = {}) {
  const s = 512;
  const k = 1 - inset * 2;
  const o = (s - s * k) / 2;
  const L = (x) => Math.round(x * k + o);

  const left = `M ${L(104)} ${L(158)} L 250 ${L(158)} L 250 ${L(382)} L ${L(84)} ${L(382)} Z`;
  const right = `M 262 ${L(158)} L ${L(408)} ${L(158)} L ${L(428)} ${L(382)} L 262 ${L(382)} Z`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}">
  <defs>
    <linearGradient id="lo" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#b9794e"/><stop offset="1" stop-color="#8a5536"/>
    </linearGradient>
    <linearGradient id="hi" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#e8cf9d"/><stop offset="1" stop-color="#c8a366"/>
    </linearGradient>
    <pattern id="weaveL" width="22" height="22" patternUnits="userSpaceOnUse">
      <path d="M0 11H22" stroke="#f6e7c6" stroke-opacity="0.20" stroke-width="2.6"/>
      <path d="M11 0V22" stroke="#f6e7c6" stroke-opacity="0.11" stroke-width="2.6"/>
    </pattern>
    <pattern id="weaveR" width="22" height="22" patternUnits="userSpaceOnUse">
      <path d="M0 11H22" stroke="#8a5536" stroke-opacity="0.24" stroke-width="2.6"/>
      <path d="M11 0V22" stroke="#8a5536" stroke-opacity="0.13" stroke-width="2.6"/>
    </pattern>
    <clipPath id="cl"><path d="${left}"/></clipPath>
    <clipPath id="cr"><path d="${right}"/></clipPath>
  </defs>
  ${rounded ? `<rect width="${s}" height="${s}" rx="${rounded}" fill="${background}"/>` : `<rect width="${s}" height="${s}" fill="${background}"/>`}
  <!-- contact shadow so the cloth sits on the background -->
  <ellipse cx="256" cy="${L(392)}" rx="${L(178)}" ry="${L(16)}" fill="#241a12" opacity="0.16"/>
  <!-- darker left fold -->
  <path d="${left}" fill="url(#lo)"/>
  <rect width="${s}" height="${s}" fill="url(#weaveL)" clip-path="url(#cl)"/>
  <!-- lighter right fold catching the light -->
  <path d="${right}" fill="url(#hi)"/>
  <rect width="${s}" height="${s}" fill="url(#weaveR)" clip-path="url(#cr)"/>
  <!-- crisp selvedge along each top edge -->
  <path d="M ${L(104)} ${L(158)} L 250 ${L(158)}" stroke="#fdfaf4" stroke-width="${L(9) - L(0)}" stroke-opacity="0.75" stroke-linecap="round"/>
  <path d="M 262 ${L(158)} L ${L(408)} ${L(158)}" stroke="#fdfaf4" stroke-width="${L(9) - L(0)}" stroke-opacity="0.55" stroke-linecap="round"/>
  <!-- gold seam, the brand accent -->
  <path d="M 256 ${L(150)} L 256 ${L(390)}" stroke="${GOLD}" stroke-width="${L(11) - L(0)}" stroke-linecap="round"/>
  <path d="M 256 ${L(150)} L 256 ${L(390)}" stroke="#7d5a1e" stroke-opacity="0.35" stroke-width="${L(3) - L(0)}" stroke-linecap="round"/>
</svg>`;
}

async function main() {
  const iconsDir = path.join(root, 'app/public/icons');
  const androidDir = path.join(root, 'android');
  await mkdir(iconsDir, { recursive: true });
  await mkdir(androidDir, { recursive: true });

  // CORNER RULE
  // The mark is drawn on a cream field. Earlier this used `rounded: 96` and
  // flattened onto clay, which produced CLAY WEDGES in the four corners sitting
  // on a cream field — visible as dark triangle artefacts on every launcher, and
  // directly in the way of iOS's own squircle mask, which would clip them into
  // slivers. It read as a rendering bug, because it was one.
  //
  // Fix: only images that are *supposed* to have square corners get a rounded
  // rect, and those are drawn with the background filled, not cut out.
  const tasks = [
    // Full-bleed cream square. Platforms apply their own mask (iOS squircle,
    // Android circle/squircle/teardrop), so shipping pre-rounded corners is
    // double-rounding at best and an artefact at worst.
    { file: path.join(iconsDir, 'icon-512.png'), size: 512, svg: markSvg({ background: PAPER }) },
    { file: path.join(iconsDir, 'icon-192.png'), size: 192, svg: markSvg({ background: PAPER }) },
    // Maskable icons must fill the whole square: a launcher crops them to a
    // circle/squircle, so the cloth gets a clay field behind it.
    { file: path.join(iconsDir, 'maskable-512.png'), size: 512, svg: markSvg({ inset: 0.16, background: CLAY }) },
    // Play Store requires a 512x512 32-bit PNG with no transparency and no
    // rounded corners applied by the developer.
    { file: path.join(androidDir, 'play-icon-512.png'), size: 512, svg: markSvg({}) },
    // iOS masks the touch icon itself, so this is the cream square too.
    { file: path.join(iconsDir, 'apple-touch-icon.png'), size: 180, svg: markSvg({ background: PAPER }) },
  ];

  for (const t of tasks) {
    await sharp(Buffer.from(t.svg))
      .resize(t.size, t.size)
      .flatten({ background: PAPER })
      .png({ compressionLevel: 9 })
      .toFile(t.file);
    console.log('wrote', path.relative(root, t.file));
  }

  // Vector favicon, generated from the same mark so the browser tab and the
  // launcher icon are the same artwork rather than two different logos.
  const { writeFile } = await import('node:fs/promises');
  await writeFile(path.join(root, 'app/public/favicon.svg'), markSvg({ rounded: 58 }), 'utf8');
  console.log('wrote app/public/favicon.svg');

  // favicon: 32 px, deliberately simplified so the fold still reads
  await sharp(Buffer.from(markSvg({ rounded: 6, background: PAPER })))
    .resize(32, 32)
    .flatten({ background: CLAY })
    .png()
    .toFile(path.join(iconsDir, 'favicon-32.png'));
  console.log('wrote app/public/icons/favicon-32.png');

  // A wide Play Store feature graphic (1024x500) for the listing.
  const feature = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="500">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#8a5536"/><stop offset="1" stop-color="#3f5d4a"/>
    </linearGradient></defs>
    <rect width="1024" height="500" fill="url(#g)"/>
    <g transform="translate(96,90) scale(0.63)">${markSvg().replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>
    <text x="430" y="238" font-family="Georgia, serif" font-size="86" fill="${PAPER}">Ntoma</text>
    <text x="432" y="292" font-family="Arial, sans-serif" font-size="27" fill="${GOLD}">Ghana-inspired fashion, on your cloth</text>
  </svg>`;
  await sharp(Buffer.from(feature)).png({ compressionLevel: 9 }).toFile(path.join(androidDir, 'play-feature-1024x500.png'));
  console.log('wrote android/play-feature-1024x500.png');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
