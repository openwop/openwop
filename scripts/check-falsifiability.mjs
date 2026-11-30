#!/usr/bin/env node
/**
 * check-falsifiability — RFC 0178 §C.1: the RFC 0167 family's falsifiability
 * tables parse, use the closed verdict vocabulary, justify `unwitnessable`,
 * and name scenario files that exist. Advisory (count only) for other RFCs.
 * Exit 0 on success, 1 on any failure.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
// The closed vocabulary is the CLASS; every class may carry a trailing reason,
// as `unwitnessable` always could. A `seam-gated` row that names the seam it is
// gated on is more useful than a bare token, and refusing the reason pushed
// authors back toward the bare one.
const VERDICT = /^(witnessable(?: — (?:unaided|gated|seam-gated))?(?: \([^)]*\))?(?:[^|]*)|seam-gated[^|]*|claims-check[^|]*|negative-existence[^|]*|unwitnessable[^|]*)$/;
const dir = join(ROOT, 'RFCS'); const failures = []; let family = 0, others = 0;
// RFC 0266 §D (suite 2.50.0): a major-1-only scenario removed with major 1 is
// listed in conformance/major-1-retired.json. A row naming one passes only when
// the RFC records the removal (a dated note citing "RFC 0266 §D"): the row then
// reads as history, its last witness being the register's lastRelease.
const retired = (() => { try { return new Set(JSON.parse(readFileSync(join(ROOT, 'conformance', 'major-1-retired.json'), 'utf8')).files); } catch { return new Set(); } })();
let retiredRows = 0;
for (const f of readdirSync(dir).filter((f) => /^\d{4}-.*\.md$/.test(f) && !f.startsWith('0000'))) {
  const t = readFileSync(join(dir, f), 'utf8'); const rfc = f.slice(0, 4);
  // Strict for every v2-era RFC, not only the RFC 0167 family. The two gates
  // disagreed on scope: `check-accepted-predicate` enforces rule 4 against any
  // RFC >= 0167, while this one validated verdicts only for 0167's children —
  // so RFC 0179 and 0187 had their tables enforced by one gate and unchecked by
  // the other. RFC 0187's was three columns with verdicts outside the closed
  // vocabulary, and nothing said so.
  const isFamily = rfc === '0167' || /Part of:\s*RFC 0167/.test(t) || Number(rfc) >= 167;
  const sec = t.split(/^### Falsifiability[^\n]*$/m)[1];
  if (!sec) { if (isFamily) failures.push(`RFCS/${f}: RFC 0167 family member with no "### Falsifiability" table`); continue; }
  const rows = sec.split(/^## /m)[0].split('\n').filter((l) => l.startsWith('| ') && !/^\| (Requirement|---)/.test(l));
  if (isFamily) family++; else others++;
  for (const r of rows) {
    const cells = r.split('|').slice(1, -1).map((c) => c.trim()); if (cells.length < 4) { if (isFamily) failures.push(`RFCS/${f}: falsifiability row has ${cells.length} cells: ${r.slice(0, 60)}`); continue; }
    const verdict = cells[3].replace(/\*\*/g, '');
    if (isFamily && !VERDICT.test(verdict)) failures.push(`RFCS/${f}: verdict ${JSON.stringify(verdict)} is not in the closed vocabulary`);
    if (isFamily && /^unwitnessable/.test(verdict) && verdict.length < 20) failures.push(`RFCS/${f}: unwitnessable row does not say why`);
    for (const m of r.matchAll(/`([a-z0-9-]+\.test\.ts)`/g)) {
      if (!isFamily || existsSync(join(ROOT, 'conformance', 'src', 'scenarios', m[1])) || existsSync(join(ROOT, 'conformance', 'src', 'coherence', m[1])) || /planned|Phase 3|suite 2\.0\.0/i.test(r)) continue;
      if (retired.has(m[1]) && t.includes('RFC 0266 §D')) { retiredRows++; continue; }
      failures.push(`RFCS/${f}: names ${m[1]}, which does not exist and is not marked planned${retired.has(m[1]) ? ' (it left with major 1 — record that in the RFC with a dated note citing RFC 0266 §D)' : ''}`);
    }
  }
}
if (failures.length > 0) { console.error(`=== check-falsifiability FAILED — ${failures.length} problem(s) ===`); for (const x of failures) console.error(`  ${x}`); process.exit(1); }
console.log(`=== check-falsifiability OK — ${family} RFC 0167-family table(s) parse with closed verdicts; ${others} other RFC(s) carry a table (advisory); ${retiredRows} row reference(s) to a major-1 file removed by RFC 0266 §D, each recorded in its RFC ===`);
