// Downloading and sharing design output.
//
// The disclaimer is part of the exported artefact, not just the screen: the
// brief requires the warning to survive into shared files.

import { AI_NOTICE } from './constants.js';

export function dataUrlToBlob(dataUrl) {
  const [meta, b64] = String(dataUrl).split(',');
  const mime = /data:([^;]+)/.exec(meta)?.[1] || 'application/octet-stream';
  const binary = atob(b64 || '');
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

/**
 * Composite the generated preview with the mandatory AI label so the exported
 * PNG can never circulate as an unlabelled "real" photo.
 */
export async function labelledPreviewPng(design, { maxSide = 1400 } = {}) {
  if (!design.generated) throw new Error('Generate a preview first.');
  const img = await new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Could not read the preview image.'));
    el.src = design.generated;
  });
  const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
  const w = Math.round(img.width * scale);
  const band = Math.max(64, Math.round(w * 0.11));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = img.height * scale + band;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, w, img.height * scale);
  ctx.fillStyle = '#2b2118';
  ctx.fillRect(0, canvas.height - band, w, band);
  ctx.fillStyle = '#f6efe4';
  const fontSize = Math.max(11, Math.round(w * 0.021));
  ctx.font = `600 ${fontSize}px system-ui, sans-serif`;
  const words = (AI_NOTICE + ' ntomafashion.app').split(' ');
  let line = '';
  const lines = [];
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > w - 28) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  const lineH = fontSize * 1.25;
  let y = canvas.height - band + (band - lines.length * lineH) / 2 + fontSize;
  for (const l of lines) {
    ctx.fillText(l, 14, y, w - 28);
    y += lineH;
  }
  return canvas.toDataURL('image/png');
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export async function downloadPreview(design) {
  const png = await labelledPreviewPng(design);
  downloadBlob(dataUrlToBlob(png), `ntoma-preview-${dateStamp()}.png`);
}

export async function downloadTailorSheet(bytes) {
  downloadBlob(new Blob([bytes], { type: 'application/pdf' }), `ntoma-tailor-sheet-${dateStamp()}.pdf`);
}

/**
 * Share files through the OS share sheet when available (WhatsApp, Drive...).
 * Returns { shared: boolean, reason?: string }. Never pretends to have shared.
 */
export async function shareFiles(files, { title, text } = {}) {
  if (!navigator.canShare || !navigator.share) {
    return { shared: false, reason: 'This browser cannot open a share sheet.' };
  }
  if (!navigator.canShare({ files })) {
    return { shared: false, reason: 'This browser cannot share files directly.' };
  }
  try {
    await navigator.share({ title: title || 'Ntoma design', text: text || AI_NOTICE, files });
    return { shared: true };
  } catch (err) {
    if (err.name === 'AbortError') return { shared: false, cancelled: true };
    return { shared: false, reason: 'Sharing failed on this device.' };
  }
}

export async function shareDesign(design) {
  const parts = [];
  if (design.generated) {
    const png = await labelledPreviewPng(design);
    parts.push(new File([dataUrlToBlob(png)], `ntoma-preview-${dateStamp()}.png`, { type: 'image/png' }));
  }
  if (design.fabric) {
    parts.push(new File([dataUrlToBlob(design.fabric)], 'ntoma-fabric.jpg', { type: 'image/jpeg' }));
  }
  if (!parts.length) return { shared: false, reason: 'Nothing to share yet.' };
  return shareFiles(parts, { title: 'My Ntoma look' });
}

export function dateStamp(date = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}${p(date.getMonth() + 1)}${p(date.getDate())}-${p(date.getHours())}${p(date.getMinutes())}`;
}
