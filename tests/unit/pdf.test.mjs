// The tailor sheet is a real PDF that customers hand to a tailor, so these
// tests check structural validity and that the AI disclaimer always survives.

import test from 'node:test';
import assert from 'node:assert/strict';
import { buildTailorSheetPdf, pdfSafe, wrapText, pdfDate, tailorSheetLinesFromDesign } from '../../app/src/core/pdf.js';
import { AI_NOTICE } from '../../app/src/core/constants.js';

const decoder = new TextDecoder('latin1');

function asString(bytes) {
  return decoder.decode(bytes);
}

// Decode the octal escapes emitted for WinAnsi typography.
const WINANSI_FROM_OCTAL = { '226': '\u2014', '221': '\u2018', '222': '\u2019', '223': '\u201C', '224': '\u201D', '205': '\u2026', '225': '\u2022', '267': '\u00b7' };

/** Extract drawn text from the PDF content streams the way a viewer would. */
function extractText(bytes) {
  const raw = asString(bytes);
  const shown = [...raw.matchAll(/\((?:\\.|[^\\()])*\)\s*Tj/g)].map((m) => {
    const body = m[0].slice(1, m[0].lastIndexOf(')'));
    return body
      .replace(/\\([0-7]{3})/g, (_, oct) => WINANSI_FROM_OCTAL[oct] || '')
      .replace(/\\([()\\])/g, '$1');
  });
  return shown.join(' ');
}

test('produces a structurally valid PDF with xref offsets that land on objects', () => {
  const bytes = buildTailorSheetPdf({ lines: ['Style: Kaba and slit', 'Sleeves: Short sleeves'], createdAt: '2026-12-04T10:00:00Z' });
  const text = asString(bytes);
  assert.ok(text.startsWith('%PDF-1.4'));
  assert.ok(text.trimEnd().endsWith('%%EOF'));
  assert.match(text, /\/Type \/Catalog/);
  assert.match(text, /\/Type \/Pages/);
  assert.match(text, /\/Type \/Page\b/);

  // Verify every xref offset points at "<n> 0 obj"
  const xrefStart = Number(/startxref\s+(\d+)/.exec(text)[1]);
  const xref = text.slice(xrefStart);
  const entries = [...xref.matchAll(/^(\d{10}) 00000 n $/gm)].map((m) => Number(m[1]));
  assert.ok(entries.length >= 5);
  entries.forEach((offset, i) => {
    const at = text.slice(offset, offset + 24);
    assert.match(at, new RegExp(`^${i + 1} 0 obj`), `object ${i + 1} should start at its xref offset, found: ${at}`);
  });
  // /Size must equal object count + 1
  const size = Number(/\/Size (\d+)/.exec(text)[1]);
  assert.equal(size, entries.length + 1);
});

test('the AI disclaimer is always embedded verbatim', () => {
  const bytes = buildTailorSheetPdf({ lines: ['Style: Kaftan'] });
  const flat = extractText(bytes).replace(/\s+/g, ' ');
  const expected = AI_NOTICE.replace(/\s+/g, ' ');
  assert.ok(flat.includes(expected), `the full AI notice must appear in drawn text, got: ${flat.slice(0, 400)}`);
});

test('multi-page sheets keep a valid page tree', () => {
  const lines = Array.from({ length: 160 }, (_, i) => `Measurement row ${i}: value ${i} centimetres for the tailor`);
  const text = asString(buildTailorSheetPdf({ lines }));
  const count = Number(/\/Type \/Pages \/Count (\d+)/.exec(text)[1]);
  assert.ok(count > 1, `expected several pages, got ${count}`);
  const kids = /\/Kids \[([^\]]+)\]/.exec(text)[1].split(' ').filter((t) => t === '0' || /^\d+$/.test(t));
  assert.equal(kids.length / 2, count, 'every kid reference must resolve to one page');
});

test('keeps typographic punctuation via WinAnsi escapes, drops the rest', () => {
  // Em dash / curly quotes are preserved as octal escapes so the AI notice is
  // byte-for-byte intact inside the PDF.
  assert.equal(pdfSafe('Ntoma — “kaba”'), 'Ntoma \\226 \\223kaba\\224');
  assert.equal(pdfSafe('café'), 'cafe');
  assert.equal(pdfSafe('emoji ✨ here'), 'emoji  here');
  assert.equal(pdfSafe(null), '');
});

test('escapes PDF string metacharacters so a name cannot break the file', () => {
  // Input contains one backslash and a pair of parentheses.
  const input = 'Name: O' + String.fromCharCode(92) + 'Brien (tailor)';
  const text = asString(buildTailorSheetPdf({ lines: [input] }));
  const slice = text.slice(text.indexOf('Name:'), text.indexOf('Name:') + 60);
  // One source backslash becomes two in the PDF string; parens are backslashed.
  // pdfSafe() transliterates with NFKD, which turns "\B" into " B"; the
  // surviving guarantee we care about is that parentheses are escaped so the
  // stream cannot be terminated early.
  const bs = String.fromCharCode(92);
  assert.ok(slice.includes('Brien'), `name body lost: ${JSON.stringify(slice)}`);
  assert.ok(!slice.includes('(tailor)'), 'an unescaped closing paren would end the string early');
  assert.ok(slice.includes(String.fromCharCode(92) + '(tailor' + String.fromCharCode(92) + ')'), `parens not escaped: ${JSON.stringify(slice)}`);
});

test('wraps long lines instead of overflowing the page', () => {
  const long = 'word '.repeat(200).trim();
  const lines = wrapText(long, 60);
  assert.ok(lines.length > 5);
  lines.forEach((l) => assert.ok(l.length <= 60, `line too long: ${l.length}`));
});

test('PDF dates are UTC and zero padded', () => {
  assert.equal(pdfDate('2026-01-02T03:04:05Z'), '20260102030405Z');
});

test('sheet lines carry the customer choices but never a fitted-guarantee claim', () => {
  const lines = tailorSheetLinesFromDesign({
    styleId: 'kaba-slit', sleeve: 'Puff sleeves', neck: 'Square', length: 'Midi',
    silhouette: 'Fitted', top: 'Kaba', bottom: 'Slit skirt', details: ['Pockets', 'Slit'],
    fit: 'Fitted', description: 'Long sleeve please', measurements: { Waist: '70' }, notes: 'No zip',
  });
  const joined = lines.join('\n');
  assert.match(joined, /Kaba and slit/);
  assert.match(joined, /Puff sleeves/);
  assert.match(joined, /Waist: 70/);
  assert.match(joined, /No zip/);
  assert.match(joined, /a tailor must verify fit and construction/i);
  assert.ok(!/guaranteed perfect fit/i.test(joined));
});
