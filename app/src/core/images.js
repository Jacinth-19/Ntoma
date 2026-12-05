// Image intake in the browser.
//
// Honest limits of this module: the browser-side checks below are UX and
// accident prevention, NOT security. The gateway performs the authoritative
// bounded decode. Never treat these checks as a guarantee.

export const MAX_SOURCE_BYTES = 12 * 1024 * 1024; // file picker guard
export const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/**
 * Read the first bytes to confirm the file really is a JPEG/PNG/WebP.
 * Some phones hand over images with an empty or wrong MIME type.
 */
export async function sniffImageType(file) {
  const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (head.length >= 3 && head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) return 'image/jpeg';
  if (head.length >= 8 && head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47) return 'image/png';
  if (
    head.length >= 12 &&
    String.fromCharCode(head[0], head[1], head[2], head[3]) === 'RIFF' &&
    String.fromCharCode(head[8], head[9], head[10], head[11]) === 'WEBP'
  ) return 'image/webp';
  return null;
}

/** Validate a picked file. Returns { ok, reason } — never throws. */
export async function validatePickedFile(file) {
  if (!file) return { ok: false, reason: 'No file was chosen.' };
  if (file.size > MAX_SOURCE_BYTES) {
    return { ok: false, reason: 'That photo is larger than 12 MB. Choose a smaller one.' };
  }
  const type = await sniffImageType(file);
  if (!type) return { ok: false, reason: 'That does not look like a JPG, PNG or WebP photo.' };
  return { ok: true, type };
}

/**
 * Downscale to a bounded JPEG data URL. maxSide defaults to 1200 which keeps
 * a phone screenshot of fabric legible while staying well inside gateway caps.
 */
export function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not read that photo. Try another file.'));
    img.src = src;
  });
}

export async function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read that file.'));
    reader.readAsDataURL(file);
  });
}

export async function normaliseImage(src, { maxSide = 1200, quality = 0.82, background = '#ffffff' } = {}) {
  const img = await loadImageElement(src);
  const scale = Math.min(1, maxSide / Math.max(img.width || 1, img.height || 1));
  const w = Math.max(1, Math.round((img.width || 1) * scale));
  const h = Math.max(1, Math.round((img.height || 1) * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  // Flatten transparency so downstream JPEG encoding never yields black areas.
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);
  return canvas.toDataURL('image/jpeg', quality);
}

/** Crop a centred square (used for thumbnails). */
export async function squareThumb(src, size = 320) {
  const img = await loadImageElement(src);
  const side = Math.min(img.width || 1, img.height || 1);
  const sx = ((img.width || 1) - side) / 2;
  const sy = ((img.height || 1) - side) / 2;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
  return canvas.toDataURL('image/jpeg', 0.8);
}

/**
 * Sample dominant colours from an image by quantising into coarse buckets.
 * This is a *visual aid* only — it is not fabric recognition and must never be
 * presented as identifying a print or fibre.
 */
export async function dominantColours(src, count = 4) {
  const img = await loadImageElement(src);
  const size = 48;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, size, size);
  const { data } = ctx.getImageData(0, 0, size, size);
  const buckets = new Map();
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
    if (a < 128) continue;
    const key = `${r >> 5}-${g >> 5}-${b >> 5}`;
    const entry = buckets.get(key) || { r: 0, g: 0, b: 0, n: 0 };
    entry.r += r; entry.g += g; entry.b += b; entry.n += 1;
    buckets.set(key, entry);
  }
  return [...buckets.values()]
    .sort((x, y) => y.n - x.n)
    .slice(0, count)
    .map((e) => {
      const r = Math.round(e.r / e.n), g = Math.round(e.g / e.n), b = Math.round(e.b / e.n);
      return { r, g, b, hex: rgbToHex(r, g, b), share: e.n / (size * size) };
    });
}

export function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
}

/** Build the labelled multi-fabric atlas the image model receives. */
export async function buildFabricAtlas(design, size = 768) {
  const slots = [
    ['fabric2', design.fabricUse],
    ['fabric3', design.fabricUse3],
    ['fabric4', design.fabricUse4],
  ].filter(([k]) => design[k]);
  if (!slots.length) return null;
  const cell = size / 2;
  const labelH = Math.round(cell * 0.14);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, size, size);
  for (let j = 0; j < slots.length; j += 1) {
    const [key, placement] = slots[j];
    const img = await loadImageElement(design[key]);
    const x = (j % 2) * cell;
    const y = Math.floor(j / 2) * cell;
    const avail = cell - labelH;
    const scale = Math.min(cell / (img.width || 1), avail / (img.height || 1));
    const w = (img.width || 1) * scale;
    const h = (img.height || 1) * scale;
    ctx.drawImage(img, x + (cell - w) / 2, y + (avail - h) / 2, w, h);
    ctx.fillStyle = '#111111';
    ctx.fillRect(x, y + avail, cell, labelH);
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${Math.round(labelH * 0.55)}px system-ui, sans-serif`;
    ctx.textBaseline = 'middle';
    ctx.fillText(String(placement || 'Fabric').slice(0, 24), x + 8, y + avail + labelH / 2, cell - 16);
  }
  return canvas.toDataURL('image/jpeg', 0.85);
}
