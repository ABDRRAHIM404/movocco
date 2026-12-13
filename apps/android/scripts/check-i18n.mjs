// EN/FR parity check for src/i18n/strings.ts: same keys both locales,
// same {placeholders} per key. Run: npm run check:i18n
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../src/i18n/strings.ts', import.meta.url), 'utf8');
function parse(start, end) {
  const block = src.slice(src.indexOf(start), end ? src.indexOf(end, src.indexOf(start)) : undefined);
  const out = {};
  for (const m of block.matchAll(/^\s{4}(\w+):\s*'((?:[^'\\]|\\.)*)'/gm)) out[m[1]] = m[2];
  // multi-line values: key on its own line, string on the next
  for (const m of block.matchAll(/^\s{4}(\w+):\s*\n\s*'((?:[^'\\]|\\.)*)'/gm)) out[m[1]] = m[2];
  return out;
}
const en = parse('  en: {', '  fr: {');
const fr = parse('  fr: {');
let fail = 0;
for (const k of Object.keys(en)) if (!(k in fr)) { console.error('missing fr:', k); fail++; }
for (const k of Object.keys(fr)) if (!(k in en)) { console.error('missing en:', k); fail++; }
for (const k of Object.keys(en)) {
  const ph = s => [...s.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort().join(',');
  if (fr[k] && ph(en[k]) !== ph(fr[k])) { console.error('placeholder mismatch:', k); fail++; }
}
console.log(`i18n parity: en=${Object.keys(en).length} fr=${Object.keys(fr).length} ${fail ? 'FAIL' : 'OK'}`);
process.exit(fail ? 1 : 0);
