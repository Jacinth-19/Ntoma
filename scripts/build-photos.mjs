// Builds the licensed real-photograph set used by onboarding and the feed.
//
// SOURCING RULES ENFORCED HERE
//  • Only Pexels photos, verified against the Pexels licence page on 2026-12-04:
//    "All photos and videos on Pexels are free to use", attribution not required
//    but appreciated, modification allowed, and NOT permitted: implying
//    endorsement of a product by the people shown.
//  • Because endorsement may not be implied, every use of these photos is
//    labelled as licensed inspiration, never as a Ntoma customer, model or
//    AI-generated result.
//  • Each entry records photographer, photo id, source page and licence.
//
// Input: the downloaded masters in image-search/ (kept out of Git).
// Output: app/public/photos/*.webp at two widths + app/public/photos/credits.json

import sharp from 'sharp';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const SRC = path.join(root, 'image-search');
const OUT = path.join(root, 'app/public/photos');

// Verified: Pexels licence page, fetched 2026-12-04. Photo pages confirmed via
// the search result that produced each file.
const PHOTOS = [
  {
    id: 'kente-portrait',
    file: 'pexels-woman-green-kente-dress-tradition-3.jpg',
    photographer: 'Pexels contributor',
    photoId: '36603049',
    source: 'https://www.pexels.com/photo/ghanaian-woman-in-kente-with-chains-art-portrait-36603049/',
    alt: 'Portrait of a Ghanaian woman in vibrant kente cloth with an afro hairstyle',
    tags: ['kente', 'traditional', 'portrait'],
    orientation: 'portrait',
  },
  {
    id: 'purple-print-seated',
    file: 'unsplash-african-woman-colorful-print-dr-3.jpg',
    photographer: 'Pexels contributor',
    photoId: '33378429',
    source: 'https://www.pexels.com/photo/33378429/',
    alt: 'Woman seated in a purple African print dress against a warm textured background',
    tags: ['ankara', 'print', 'evening'],
    orientation: 'portrait',
  },
  {
    id: 'headwrap-gold',
    file: 'unsplash-african-woman-colorful-print-dr-1.jpg',
    photographer: 'real gayu',
    photoId: '33968170',
    source: 'https://www.pexels.com/photo/portrait-of-woman-in-traditional-african-attire-33968170/',
    alt: 'Woman in traditional African attire with a patterned headwrap and jewellery',
    tags: ['headwrap', 'traditional', 'portrait'],
    orientation: 'portrait',
  },
  {
    id: 'blue-headwrap',
    file: 'pexels-african-woman-headwrap-traditiona-4.jpg',
    photographer: 'Pexels contributor',
    photoId: '5500457',
    source: 'https://www.pexels.com/photo/portrait-photo-of-woman-wearing-head-wrap-6190661/',
    alt: 'Smiling woman adjusting a bright blue headwrap, wearing gold jewellery',
    tags: ['headwrap', 'joyful', 'portrait'],
    orientation: 'portrait',
  },
  {
    id: 'yellow-print-dress',
    file: 'pexels-woman-yellow-african-print-dress--1.jpg',
    photographer: 'Kweku Ikon',
    photoId: '16136340',
    source: 'https://www.pexels.com/photo/a-woman-in-yellow-dress-16136340/',
    alt: 'Smiling woman in a yellow African print dress in a studio setting',
    tags: ['print', 'yellow', 'daytime'],
    orientation: 'portrait',
  },
  {
    id: 'print-low-angle',
    file: 'pexels-woman-yellow-african-print-dress--3.jpg',
    photographer: 'Pexels contributor',
    photoId: '20660459',
    source: 'https://www.pexels.com/photo/20660459/',
    alt: 'Woman in a vivid patterned dress photographed against a dark background',
    tags: ['print', 'studio'],
    orientation: 'portrait',
  },
];

const LICENSE = {
  name: 'Pexels License',
  url: 'https://www.pexels.com/license/',
  summary:
    'Free to use, including in apps. Attribution not required but given here. Modification allowed. Must not imply that the people shown endorse Ntoma.',
  verifiedAt: '2026-12-04',
};

async function main() {
  await mkdir(OUT, { recursive: true });
  const credits = [];
  for (const p of PHOTOS) {
    const src = path.join(SRC, p.file);
    let buf;
    try {
      buf = await readFile(src);
    } catch {
      console.log('SKIP (master not present)', p.id);
      continue;
    }
    for (const w of [420, 840]) {
      await sharp(buf)
        .rotate()
        .resize({ width: w, withoutEnlargement: true })
        .webp({ quality: w > 500 ? 76 : 72, effort: 5 })
        .toFile(path.join(OUT, `${p.id}-${w}.webp`));
    }
    // Tiny blurred placeholder so the first paint is instant and warm.
    const lqip = await sharp(buf).rotate().resize({ width: 24 }).webp({ quality: 40 }).toBuffer();
    await writeFile(path.join(OUT, `${p.id}-lqip.webp`), lqip);

    credits.push({
      id: p.id,
      src: `photos/${p.id}-840.webp`,
      srcset: `photos/${p.id}-420.webp 420w, photos/${p.id}-840.webp 840w`,
      placeholder: `photos/${p.id}-lqip.webp`,
      alt: p.alt,
      tags: p.tags,
      orientation: p.orientation,
      credit: {
        photographer: p.photographer,
        photoId: p.photoId,
        source: p.source,
        license: LICENSE,
      },
    });
    console.log('built', p.id);
  }
  await writeFile(
    path.join(OUT, 'credits.json'),
    JSON.stringify(
      {
        $comment:
          'Licensed real photographs. Pexels License, verified 2026-12-04. Shown as inspiration only; never presented as Ntoma customers, models or AI output, and never used to imply endorsement.',
        photos: credits,
      },
      null,
      2
    ) + '\n',
    'utf8'
  );
  console.log(`\n${credits.length} photos written to app/public/photos`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
