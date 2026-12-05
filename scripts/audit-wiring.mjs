// Static wiring audit.
//
// The app uses event delegation: views emit data-action / data-input
// attributes, and app.js must define a matching handler. If a view emits an
// action no handler defines, the control silently does nothing - the worst kind
// of bug, because it looks fine and only fails when someone taps it.
//
// This cross-references the two sides so that class of bug is caught here
// instead of by a user. Deliberately static: needs no browser.
//
//   node scripts/audit-wiring.mjs

import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const uiDir = path.join(root, 'app/src/ui');
const appJs = readFileSync(path.join(root, 'app/src/app.js'), 'utf8');
const uiFiles = readdirSync(uiDir).filter((f) => f.endsWith('.js'));
const uiSrc = uiFiles.map((f) => readFileSync(path.join(uiDir, f), 'utf8')).join('\n');
const allViewSrc = uiSrc + '\n' + appJs;

/**
 * Keys of an object literal.
 *
 * Brace-depth counting is unreliable here because the values are template
 * literals full of ${...} and inline object literals, so the closing brace gets
 * mis-paired. Instead the object body is read up to the first line that is
 * exactly `};` at the same indentation, and keys are matched at the start of a
 * line — which is how every handler in this file is written.
 */
function objectKeys(src, marker) {
  const lines = src.split('\n');
  const startLine = lines.findIndex((l) => l.startsWith(marker));
  if (startLine < 0) throw new Error('marker not found: ' + marker);
  // The object ends at the first line that is exactly `};` at column zero.
  // Anchoring to column zero matters: the compiler-escaped `};` inside nested
  // callbacks is indented, and matching that truncated the block early and made
  // this audit report false breakage.
  let endLine = -1;
  for (let i = startLine + 1; i < lines.length; i += 1) {
    if (lines[i] === '};') { endLine = i; break; }
  }
  if (endLine < 0) throw new Error('no closing brace for ' + marker);
  const body = lines.slice(startLine + 1, endLine).join('\n');
  const keys = new Set();
  // A handler key is `name(args) {` and must be followed by a body brace, and
  // the entry must close with a comma (or be the last entry, ending in `}`).
  // Without the comma requirement this also matched ordinary statements inside
  // a handler body — `navigate(ds.page);` looked exactly like a key, which is
  // why the first run reported nonsense.
  for (const m of body.matchAll(
    /^[ \t]*(?:async\s+)?(?:'([^']+)'|"([^"]+)"|([A-Za-z_$][\w$]*))\s*\([^)]*\)\s*\{[\s\S]*?\n[ \t]*\}[,;]?[ \t]*$/gm
  )) {
    keys.add(m[1] || m[2] || m[3]);
  }
  return keys;
}

const handlers = objectKeys(appJs, 'const actions = {');
const inputHandlers = objectKeys(appJs, 'const inputs = {');

function collect(attr) {
  const counts = new Map();
  const re = new RegExp(attr + '="([a-zA-Z0-9-]+)"', 'g');
  for (const m of allViewSrc.matchAll(re)) counts.set(m[1], (counts.get(m[1]) || 0) + 1);
  return counts;
}

const usedActions = collect('data-action');
const usedInputs = collect('data-input');

// Shared UI helpers build actions dynamically, e.g. chips(items, {action:'x'}),
// so a literal scan cannot see them. Collect those call sites too, otherwise the
// audit reports healthy wiring as broken.
for (const m of allViewSrc.matchAll(/action:\s*'([a-zA-Z0-9-]+)'/g)) {
  usedActions.set(m[1], (usedActions.get(m[1]) || 0) + 1);
}

let problems = 0;
console.log('handlers: ' + handlers.size + ' actions, ' + inputHandlers.size + ' inputs');
console.log('views emit: ' + usedActions.size + ' distinct data-action, ' + usedInputs.size + ' distinct data-input\n');

const missingActions = [...usedActions.keys()].filter((a) => !handlers.has(a)).sort();
const missingInputs = [...usedInputs.keys()].filter((a) => !inputHandlers.has(a)).sort();

if (missingActions.length) {
  problems += missingActions.length;
  console.log('BROKEN - data-action with no handler (clicking these does nothing):');
  for (const a of missingActions) console.log('  ' + a + '  (' + usedActions.get(a) + 'x)');
} else {
  console.log('OK - every data-action has a handler');
}

if (missingInputs.length) {
  problems += missingInputs.length;
  console.log('\nBROKEN - data-input with no handler (typing into these does nothing):');
  for (const a of missingInputs) console.log('  ' + a + '  (' + usedInputs.get(a) + 'x)');
} else {
  console.log('OK - every data-input has a handler');
}

const unused = [...handlers].filter((h) => !usedActions.has(h)).sort();
if (unused.length) console.log('\nnote: ' + unused.length + ' handlers never referenced (dead code): ' + unused.join(', '));

process.exitCode = problems ? 1 : 0;
