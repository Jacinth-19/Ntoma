// Renders the shipped character SVGs and app icons from the same source of
// truth the app uses (app/src/core/characters.js), so the picker and the files
// can never drift apart.
//
//   node scripts/render-assets.mjs
//
// PNG icons require `sharp` (devDependency). If it is missing we still write the
// SVGs and fail loudly for the PNGs rather than shipping silently broken icons.

import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { CHARACTERS, renderCharacterSvg } from '../app/src/core/characters.js';

const root = path.resolve(import.meta.dirname, '..');
const charDir = path.join(root, 'app/public/assets/characters');
const iconDir = path.join(root, 'app/public/icons');

const ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <rect width="512" height="512" rx="112" fill="#8a5536"/>
  <path d="M136 376V136h40l160 176V136h40v240h-40L176 200v176z" fill="#fdfaf4"/>
</svg>`;

const MASKABLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <rect width="512" height="512" fill="#8a5536"/>
  <path d="M186 350V162h30l120 132V162h30v188h-30L216 218v132z" fill="#fdfaf4"/>
</svg>`;

async function main() {
  await mkdir(charDir, { recursive: true });
  await mkdir(iconDir, { recursive: true });

  for (const c of CHARACTERS) {
    const svg = renderCharacterSvg(c);
    await writeFile(path.join(charDir, `${c.id}.svg`), svg, 'utf8');
  }
  await writeFile(path.join(iconDir, '..', 'icon.svg'), ICON_SVG, 'utf8');
  await writeFile(path.join(iconDir, 'maskable.svg'), MASKABLE_SVG, 'utf8');

  // PNGs for the manifest / Play listing.
  let sharp;
  try {
    sharp = (await import('sharp')).default;
  } catch {
    console.error('sharp is not installed: PNG icons were NOT generated. Run `npm install` first.');
    process.exitCode = 1;
    return;
  }
  await sharp(Buffer.from(ICON_SVG)).resize(192, 192).png().toFile(path.join(iconDir, 'icon-192.png'));
  await sharp(Buffer.from(ICON_SVG)).resize(512, 512).png().toFile(path.join(iconDir, 'icon-512.png'));
  await sharp(Buffer.from(MASKABLE_SVG)).resize(512, 512).png().toFile(path.join(iconDir, 'maskable-512.png'));
  // Play Store listing icon (512x512, 32-bit PNG, no alpha)
  await sharp(Buffer.from(ICON_SVG)).resize(512, 512).flatten({ background: '#8a5536' }).png().toFile(path.join(root, 'android/play-icon-512.png'));
  console.log(`rendered ${CHARACTERS.length} characters and app icons`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
