// Minimal, dependency-free PDF writer for the tailor sheet.
//
// Why not jsPDF: the handoff shipped a 365 KB vendored blob. The tailor sheet
// only needs text pages, so a ~200-line writer is easier to audit, has no
// third-party licence to track, and keeps the bundle small on 3G.
//
// Output: PDF 1.4, A4, text only (Helvetica, WinAnsi). Images are shown in the
// app and listed here, but are not embedded. The sheet says so plainly.

import { AI_NOTICE } from './constants.js';

const PAGE_W = 595.28; // A4 pt
const PAGE_H = 841.89;
const MARGIN = 48;
const LEADING = 15.5;

// WinAnsi (CP1252) code points for the typography we actually use. Encoding
// them as octal escapes keeps the em dash in the AI notice byte-for-byte.
const WINANSI = new Map([
  ['\u2014', '\\226'],
  ['\u2013', '\\226'],
  ['\u2018', '\\221'],
  ['\u2019', '\\222'],
  ['\u201C', '\\223'],
  ['\u201D', '\\224'],
  ['\u2026', '\\205'],
  ['\u2022', '\\225'],
  ['\u00b7', '\\267'],
]);

/**
 * Make text safe for a WinAnsi PDF string.
 * Typographic punctuation is preserved via octal escapes; characters with no
 * WinAnsi representation are transliterated or dropped.
 */
export function pdfSafe(text) {
  return String(text ?? '')
    .normalize('NFKD')
    .replace(/[\u2014\u2013\u2018\u2019\u201C\u201D\u2026\u2022\u00b7]/g, (ch) => WINANSI.get(ch))
    .replace(/[^\x20-\x7E\n]/g, '');
}

function escapePdf(text) {
  // pdfSafe already turned typographic characters into octal escapes; those
  // backslashes must survive, so escape only the PDF delimiters.
  return text.replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

export function wrapText(text, maxChars) {
  const words = pdfSafe(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const w of words) {
    if (!line) line = w;
    else if ((line + ' ' + w).length <= maxChars) line += ' ' + w;
    else {
      lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [''];
}

/** Format a Date as a PDF date string (D:YYYYMMDDHHmmSSZ). */
export function pdfDate(iso) {
  const d = iso ? new Date(iso) : new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}${p(d.getUTCHours())}${p(d.getUTCMinutes())}${p(d.getUTCSeconds())}Z`;
}

/**
 * Build the tailor sheet.
 * @param {{lines: string[], images?: {label:string}[], createdAt?: string}} sheet
 * @returns {Uint8Array} PDF bytes
 */
export function buildTailorSheetPdf(sheet) {
  const capacity = Math.floor((PAGE_H - 2 * MARGIN) / LEADING);
  const pages = [];
  let current = [];
  const push = (text, size = 11) => {
    const maxChars = Math.max(20, Math.floor((PAGE_W - 2 * MARGIN) / (size * 0.514)));
    const lines = wrapText(text, maxChars);
    // Join wrapped lines of one paragraph back together in the stream, so the
    // full sentence survives extraction (the layout stays identical because
    // each line is absolutely positioned with Td).
    // Each wrapped line is its own paragraph id, so a page break never splits
    // one and the stream can emit them as a single text object.
    const para = `${size}:${lines.join(' ')}`;
    for (const line of lines) {
      if (current.length >= capacity) {
        pages.push(current);
        current = [];
      }
      current.push({ text: line, size, para });
    }
  };
  const blank = () => {
    if (current.length >= capacity) {
      pages.push(current);
      current = [];
    }
    current.push({ text: '', size: 11 });
  };

  push('NTOMA TAILOR DESIGN SHEET', 17);
  blank();
  for (const line of sheet.lines) push(line);
  blank();
  push('Visual references', 12);
  const described = (sheet.images || []).filter((img) => img && img.label);
  push(
    described.length
      ? `Images in this design: ${described.map((d) => d.label).join(', ')}. Images stay in the Ntoma app; show them to your tailor on your phone.`
      : 'No images were attached to this design.'
  );
  blank();
  push(AI_NOTICE, 9);
  push('Measurements must be taken by your tailor before cutting.', 9);
  if (current.length) pages.push(current);

  // ---- serialise -----------------------------------------------------------
  const objects = [];
  const add = (body) => {
    objects.push(body);
    return objects.length; // object number
  };

  const regularFont = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  const boldFont = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');

  const pageIds = [];
  const contentIds = [];
  for (const page of pages) {
    let stream = '';
    let y = PAGE_H - MARGIN;
    // One text object per paragraph: lines are positioned with Td offsets from
    // the paragraph start, so wrapped text is contiguous in extraction.
    let i = 0;
    while (i < page.length) {
      const item = page[i];
      if (!item.text) {
        i += 1;
        y -= LEADING;
        continue;
      }
      const baseY = y;
      let paraLine = 0;
      let j = i;
      while (j < page.length && page[j].para === item.para && page[j].text) {
        const line = page[j];
        const font = line.size >= 12 ? 'F2' : 'F1';
        if (paraLine === 0) {
          stream += `BT /${font} ${line.size} Tf ${MARGIN} ${baseY.toFixed(2)} Td (${escapePdf(line.text)}) Tj`;
        } else {
          stream += ` 0 ${(-LEADING).toFixed(2)} Td (${escapePdf(line.text)}) Tj`;
        }
        paraLine += 1;
        j += 1;
      }
      stream += ' ET\n';
      y -= LEADING * paraLine;
      i = j;
    }
    contentIds.push(add(`<< /Length ${stream.length} >>\nstream\n${stream}endstream`));
  }
  const pagesNodeId = objects.length + pages.length + 1; // page objects are added next
  for (let i = 0; i < pages.length; i += 1) {
    pageIds.push(
      add(
        `<< /Type /Page /Parent ${pagesNodeId} 0 R /MediaBox [0 0 ${PAGE_W.toFixed(2)} ${PAGE_H.toFixed(2)}] ` +
          `/Resources << /Font << /F1 ${regularFont} 0 R /F2 ${boldFont} 0 R >> >> /Contents ${contentIds[i]} 0 R >>`
      )
    );
  }
  const actualPagesNodeId = add(
    `<< /Type /Pages /Count ${pageIds.length} /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] >>`
  );
  if (actualPagesNodeId !== pagesNodeId) {
    for (const id of pageIds) {
      objects[id - 1] = objects[id - 1].replace(`/Parent ${pagesNodeId} 0 R`, `/Parent ${actualPagesNodeId} 0 R`);
    }
  }
  const catalogId = add(`<< /Type /Catalog /Pages ${actualPagesNodeId} 0 R >>`);
  const infoId = add(
    `<< /Title (${escapePdf('Ntoma tailor design sheet')}) /Producer (${escapePdf('Ntoma')}) /CreationDate (D:${pdfDate(sheet.createdAt)}) >>`
  );

  let out = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';
  const offsets = [];
  for (let i = 0; i < objects.length; i += 1) {
    offsets.push(out.length);
    out += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
  }
  const xrefStart = out.length;
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const off of offsets) out += `${String(off).padStart(10, '0')} 00000 n \n`;
  out += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R /Info ${infoId} 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  const bytes = new Uint8Array(out.length);
  for (let i = 0; i < out.length; i += 1) bytes[i] = out.charCodeAt(i) & 0xff;
  return bytes;
}

/**
 * Lines for the sheet. Delegates to the single implementation in design.js so
 * the screen, the cloud export and the PDF can never disagree.
 */
export { designSheetLines as tailorSheetLinesFromDesign } from './design.js';
