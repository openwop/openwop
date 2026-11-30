#!/usr/bin/env node
/**
 * Suite 2.0.0 (RFC 0168 §D.3) — `conformance/scenario-majors.json`: which
 * protocol major(s) each scenario file targets. One package, `--target-major`;
 * the runner passes the selected files to vitest. Generated so the manifest
 * cannot drift from the tree.
 *
 * Suite 2.50.0 (RFC 0266 §D): every file targets [2]. The 440 major-1-only files
 * were removed and are listed in `major-1-retired.json`; the last suite that runs
 * them is that register's `lastRelease`. The fifteen files that targeted [1, 2]
 * (the old BOTH_MAJORS list) keep their names and run at major 2 only. This
 * script also checks the register: a listed file must not exist, and must have
 * targeted only major 1 in the manifest at the register's `lastTag`.
 *   --write / --check
 */
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
const CONF = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(CONF, 'scenario-majors.json');
const RETIRED = join(CONF, 'major-1-retired.json');

/**
 * A third half-requirement, and it fires at the only moment it can be caught.
 *
 * `capabilities.md` line 39: *"`supported` | does not exist; presence of the
 * record is the claim, and a host that does not support a family MUST omit
 * it."* So on a conformant major-2 host that field is absent BY CONSTRUCTION,
 * and a scenario gating on `cap?.supported === true` does not fail there — it
 * reports `inapplicable`, forever, and the family silently stops being tested
 * while looking exactly like a host that does not advertise it.
 *
 * 170 of the 443 major-1-only scenario files gate on a `.supported` seat
 * (`a2a-*`, `agent-*`, the whole `behaviorGate('openwop-…', cap?.supported ===
 * true)` family). Every one is correct TODAY because it only runs at major 1.
 * Promotion is what makes it wrong, so promotion is where the check belongs —
 * it costs two greps and fires exactly when someone is about to create the
 * problem, rather than asking 170 files to be rewritten against a day that may
 * never come.
 *
 * Same shape as the scenario that shipped without a registry row and therefore
 * never ran, arriving through a promotion instead of an omission. Found by the
 * tier-2 host session while checking whether a replay flake could reach its
 * bundles; it could not, and this is what the checking turned up.
 */
const CAPABILITY_SUPPORTED_GATE = /\.supported\s*(?:!==|===|\?|\)|&&|\|\|)|\?\.supported/;
const files = readdirSync(join(CONF, 'src', 'scenarios')).filter((f) => f.endsWith('.test.ts')).sort();
// Until 2.50.0 this checked the BOTH_MAJORS promotions; it now checks every file not
// named `v2-*` (the former promotions and any later one), which is the same set of
// files a promotion would have reached.
for (const name of files.filter((f) => !f.startsWith('v2-'))) {
  const file = join(CONF, 'src', 'scenarios', name);
  const src = readFileSync(file, 'utf8');
  const offending = src
    .split('\n')
    .map((line, i) => [i + 1, line])
    .filter(([, line]) => CAPABILITY_SUPPORTED_GATE.test(line));
  if (offending.length) {
    console.error(
      `generate-scenario-majors: ${name} runs at major 2 but gates on a capability \`.supported\` seat, which capabilities.md line 39 says "does not exist" at major 2 — on every conformant v2 host this records \`inapplicable\` rather than failing, so the family stops being tested and looks like a host that does not advertise it:`,
    );
    for (const [n, line] of offending.slice(0, 5)) console.error(`  ${name}:${n}  ${line.trim().slice(0, 140)}`);
    console.error('  Fix the gate to read presence-of-record (capabilities.md §2).');
    process.exit(1);
  }
}
// RFC 0266 §D — the retirement register.
const retired = JSON.parse(readFileSync(RETIRED, 'utf8'));
let atTag;
try {
  atTag = JSON.parse(execFileSync('git', ['-C', join(CONF, '..'), 'show', `${retired.lastTag}:conformance/scenario-majors.json`], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] })).majors;
} catch (e) {
  console.error(`generate-scenario-majors: cannot read conformance/scenario-majors.json at ${retired.lastTag} (${String(e.message).split('\n')[0]}) — fetch tags and re-run`);
  process.exit(1);
}
const bad = [];
if (retired.count !== retired.files.length) bad.push(`count ${retired.count} != ${retired.files.length} files`);
if (new Set(retired.files).size !== retired.files.length) bad.push('a file is listed twice');
for (const f of retired.files) {
  if (files.includes(f)) bad.push(`${f} is listed as retired but still exists in src/scenarios/`);
  const m = atTag[f];
  if (!m || m.length !== 1 || m[0] !== 1) bad.push(`${f} did not target only major 1 at ${retired.lastTag} (${JSON.stringify(m ?? null)}) — only a major-1-only file can retire with major 1`);
}
// A retired leg must have been published at lastTag, measure the major-1 wire (its
// title says so: a major-1 run, or a 1.x subscriber seen from a major-2 run), and
// sit in a file that still exists (a removed it(), not a removed file).
let regAtTag = [];
try { regAtTag = JSON.parse(execFileSync('git', ['-C', join(CONF, '..'), 'show', `${retired.lastTag}:conformance/requirements.json`], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] })).records; } catch { bad.push(`cannot read conformance/requirements.json at ${retired.lastTag}`); }
for (const id of retired.legs ?? []) {
  const rec = regAtTag.find((r) => r.id === id);
  if (!rec) { bad.push(`legs: ${id} is not a record id at ${retired.lastTag}`); continue; }
  if (!/major-1|\bv1\b|1\.x/i.test(rec.title ?? '')) bad.push(`legs: ${id} (${rec.file}) does not name the major-1 wire in its title — only a major-1 leg retires with major 1`);
  if (!files.includes(rec.file)) bad.push(`legs: ${id} is in ${rec.file}, which no longer exists — list the file in \`files\` instead`);
}
if (bad.length) { console.error(`generate-scenario-majors: major-1-retired.json is wrong:\n  ${bad.slice(0, 20).join('\n  ')}`); process.exit(1); }
const majors = Object.fromEntries(files.map((f) => [f, [2]]));
const doc = { $comment: 'GENERATED by conformance/scripts/generate-scenario-majors.mjs (RFC 0168 §D.3). Do not edit. Since suite 2.50.0 every file targets major 2 (RFC 0266 §D); the removed major-1-only files are listed in major-1-retired.json.', counts: { files: files.length, v1: 0, v2: files.length }, majors };
const render = JSON.stringify(doc, null, 2) + '\n';
if (process.argv.includes('--write')) { writeFileSync(OUT, render); console.log(`wrote scenario-majors.json: ${doc.counts.files} files (v1 ${doc.counts.v1}, v2 ${doc.counts.v2})`); }
else if (!existsSync(OUT) || readFileSync(OUT, 'utf8') !== render) { console.error('scenario-majors.json is stale — run: node conformance/scripts/generate-scenario-majors.mjs --write'); process.exit(1); }
else console.log(`=== scenario-majors OK — ${doc.counts.files} files, all at major 2; ${retired.files.length} major-1-only files retired (last run by ${retired.lastRelease}) ===`);
