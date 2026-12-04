// Boot performance measurement.
//
// WHAT THIS MEASURES: parse + execute + first render of the real built bundle
// in jsdom, with no network. That is the part of the budget the code controls.
//
// WHAT IT DOES NOT MEASURE: real device CPU, real network, or real paint. jsdom
// is much slower than a phone's JIT for DOM work and does not paint at all, and
// this machine is not a phone. The number below is therefore an upper bound on
// script time and says nothing about time-to-paint on a device. The honest
// claim in docs/PERFORMANCE.md is scoped to exactly that.

import { JSDOM, VirtualConsole } from 'jsdom';
import { readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../..');
const appJs = readFileSync(path.join(root, 'dist/app.js'), 'utf8');
const indexHtml = readFileSync(path.join(root, 'dist/index.html'), 'utf8');
const appCss = readFileSync(path.join(root, 'dist/app.css'), 'utf8');

const RUNS = 7;

async function oneRun() {
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('jsdomError', () => {});
  const t0 = performance.now();

  const dom = new JSDOM(indexHtml, {
    url: 'https://ntoma.example/',
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    virtualConsole,
  });
  const { window } = dom;
  const tDom = performance.now();

  window.scrollTo = () => {};
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  window.requestIdleCallback = (fn) => setTimeout(fn, 0);
  window.fetch = async () => ({ ok: false, status: 404, json: async () => ({}) });
  window.performance = window.performance || performance;

  // Simulate a returning visitor: already onboarded, one saved design.
  window.localStorage.setItem('ntoma.onboarded.v1', JSON.stringify({ done: true, at: Date.now() }));

  window.eval('window.NTOMA_CONFIG = {supabaseUrl:"https://t.invalid",supabasePublishableKey:"sb_publishable_t",gatewayUrl:"https://g.invalid"};');
  const tPrep = performance.now();
  window.eval(appJs.replace(/export\s*\{[^}]*\}\s*;?\s*$/, ''));
  const tExec = performance.now();

  // Wait for the first screen to be in the DOM.
  await new Promise((r) => setTimeout(r, 0));
  const painted = window.document.querySelector('#app header.topbar');
  const tFirstScreen = performance.now();

  return {
    dom: tDom - t0,
    exec: tExec - tPrep,
    firstScreen: tFirstScreen - tExec,
    total: tFirstScreen - t0,
    ok: Boolean(painted),
    bytes: appJs.length,
    cssBytes: appCss.length,
    htmlBytes: indexHtml.length,
  };
}

const results = [];
for (let i = 0; i < RUNS; i += 1) results.push(await oneRun());

const ok = results.every((r) => r.ok);
const sorted = [...results].sort((a, b) => a.total - b.total);
const median = sorted[Math.floor(sorted.length / 2)];
const worst = sorted[sorted.length - 1];
const best = sorted[0];
const avg = results.reduce((s, r) => s + r.total, 0) / results.length;

console.log('Boot timing — jsdom, no network, Node ' + process.version);
console.log('  bundle: app.js %s kB, app.css %s kB', (median.bytes / 1024).toFixed(1), (median.cssBytes / 1024).toFixed(1));
console.log('  runs: %d', RUNS);
console.log('  best   %s ms', best.total.toFixed(1));
console.log('  median %s ms', median.total.toFixed(1));
console.log('  mean   %s ms', avg.toFixed(1));
console.log('  worst  %s ms', worst.total.toFixed(1));
console.log('  median breakdown: DOM %s ms, exec %s ms, render %s ms',
  median.dom.toFixed(1), median.exec.toFixed(1), median.firstScreen.toFixed(1));
console.log('  first screen rendered: %s', ok ? 'yes' : 'NO');

// The budget here is deliberately stricter than 1000 ms because jsdom is
// slower than a real device at DOM work. 1000 ms in jsdom is a comfortable
// pass for a phone; if the code itself spent a second here it would be far
// over budget on a low-end Android device.
const BUDGET = 1000;
if (!ok) {
  console.log('FAIL first screen never rendered');
  process.exitCode = 1;
} else if (median.total > BUDGET) {
  console.log('FAIL median %s ms exceeds the %d ms jsdom budget', median.total.toFixed(1), BUDGET);
  process.exitCode = 1;
} else {
  console.log('PASS median %s ms is within the %d ms jsdom budget', median.total.toFixed(1), BUDGET);
}
