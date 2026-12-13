// Run with: node test/run.cjs
// Loads the same classic scripts the browser loads, then checks the spec's known answers.
'use strict';
const path = require('path');
const src = (f) => require(path.join(__dirname, '..', 'src', f));

src('params.js');
src('engine.js');
src('knownAnswers.js');
src('mock.js');

const FF = globalThis.FF;
const E = FF.engine;

let failures = 0;

console.log('\n=== Known answers (docs/day2/data-and-calc.md §4) ===');
for (const r of FF.knownAnswers.runAll(FF.params)) {
  const mark = r.pass ? 'PASS' : 'FAIL';
  if (!r.pass) failures++;
  console.log(`\n[${mark}] ${r.id} — ${r.title}`);
  for (const c of r.checks) {
    const fmt = (x) => (c.asPct ? (x * 100).toFixed(1) + '%' : c.yen ? '¥' + Math.round(x).toLocaleString('en-US') : (typeof x === 'number' ? x.toFixed(2) : x));
    console.log(`   ${c.pass ? 'ok  ' : 'BAD '} ${c.label}: ${fmt(c.actual)} (expected ${fmt(c.expected)})`);
  }
}

console.log('\n=== 12-week replay / calibration (R1) ===');
const world = FF.mock.buildWorld(FF.params.seed);
const replay = FF.mock.runReplay(world, FF.params);
const r1 = FF.knownAnswers.checkR1(replay);
for (const c of r1.checks) {
  console.log(`   ${c.pass ? 'ok  ' : 'BAD '} ${c.label}: ${(c.actual * 100).toFixed(2)}% (target ${(c.expected * 100).toFixed(1)}% ± ${(c.tol * 100).toFixed(1)})`);
}
if (!r1.pass) failures++;

const t = replay.today;
const f = replay.freshflow;
console.log('\n today      waste %s  markdown %s  GP %s  minutes %s  sellouts %s',
  (t.wasteRate * 100).toFixed(2) + '%', (t.markdownRate * 100).toFixed(2) + '%',
  E.yen(t.grossProfitYen), t.staffMinutesPerDay.toFixed(1), t.soldOutBefore18Days);
console.log(' freshflow  waste %s  markdown %s  GP %s  minutes %s  sellouts %s',
  (f.wasteRate * 100).toFixed(2) + '%', (f.markdownRate * 100).toFixed(2) + '%',
  E.yen(f.grossProfitYen), f.staffMinutesPerDay.toFixed(1), f.soldOutBefore18Days);
console.log(' net (5 stores, 12 weeks): %s   all 85 stores / year: %s', E.yen(replay.netYen), E.yen(replay.annual85));
console.log(' deck formula: %s   annual: %s', E.yen(E.deckValue(FF.params)), E.yen(E.annualFromPilot(E.deckValue(FF.params), FF.params)));

console.log('\n=== Demo state ===');
const demo = FF.mock.buildDemo(world);
console.log(' today %s  tomorrow %s  forecast tomorrow %s  event %s',
  demo.todayLabel, demo.tomorrowLabel, demo.forecastTomorrow, demo.eventTomorrow && demo.eventTomorrow.label);
for (const row of demo.plan) {
  console.log('   %s  avg4=%s usual=%s pre=%s -> %s',
    row.itemId, row.avg4.toFixed(1), row.usual.toFixed(1), row.preorders, row.suggested);
}
console.log(' counts:', demo.counts);

console.log('\n%s', failures === 0 ? 'ALL CHECKS PASS' : `${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
