// Security-focused unit tests for the escaping helpers. These matter because
// every dynamic value in the UI flows through them into innerHTML templates.

import test from 'node:test';
import assert from 'node:assert/strict';
import { esc, escAttr, safeImageSrc, cssToken } from '../../app/src/core/escaping.js';

test('esc neutralises every HTML metacharacter', () => {
  assert.equal(esc('<script>alert(1)</script>'), '&lt;script&gt;alert(1)&lt;/script&gt;');
  assert.equal(esc(`"'&`), '&quot;&#39;&amp;');
  assert.equal(esc(null), '');
  assert.equal(esc(undefined), '');
  assert.equal(esc(0), '0');
});

test('esc handles attribute-breaking payloads', () => {
  const payload = `" onmouseover="alert(1)`;
  const out = esc(payload);
  assert.ok(!out.includes('"'), 'no raw double quote may survive');
  assert.ok(out.includes('&quot;'));
});

test('escAttr escapes quotes and backslashes for inline JS strings', () => {
  const out = escAttr(`it's a \\ test`);
  assert.ok(!out.includes("'"), 'no raw single quote may survive');
  assert.ok(out.includes('\\\\'));
});

test('safeImageSrc allows only data:image, blob: and https:', () => {
  assert.ok(safeImageSrc('data:image/png;base64,AAAA'));
  assert.ok(safeImageSrc('https://example.org/a.jpg'));
  assert.ok(safeImageSrc('blob:https://example.org/123'));
  // Attacks
  assert.equal(safeImageSrc('javascript:alert(1)'), '');
  assert.equal(safeImageSrc('data:text/html;base64,AAAA'), '');
  assert.equal(safeImageSrc('http://insecure.example/a.jpg'), '');
  assert.equal(safeImageSrc('data:image/svg+xml;base64,AAAA'), '');
  assert.equal(safeImageSrc('" onerror="alert(1)'), '');
  assert.equal(safeImageSrc(null), '');
});

test('cssToken strips anything outside a safe class token', () => {
  assert.equal(cssToken('band-visually similar'), 'band-visually-similar');
  assert.equal(cssToken('</style><script>'), '--style--script-');
});

test('escaping is idempotent for plain text', () => {
  assert.equal(esc('Ntoma kaba'), 'Ntoma kaba');
  assert.equal(esc(esc('<')), '&amp;lt;');
});
