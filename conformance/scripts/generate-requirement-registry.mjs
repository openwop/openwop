#!/usr/bin/env node
/**
 * generate-requirement-registry — build `conformance/requirements.json` from
 * the scenario sources (RFC 0148 §A / gap G3; v2 charter Phase 1).
 *
 * One record per `it(` / `test(` in `src/scenarios/*.test.ts`:
 *
 *   {
 *     "id":        "openwop.it.<file-stem>.<title-slug>[~n]",
 *     "file":      "<file>.test.ts",
 *     "line":      <1-based line of the it()>,
 *     "title":     "<literal title, or null when interpolated>",
 *     "explicitId": "<first arg of a req() call inside the body, else a requirement-id const passed to a helper call there, or null>",
 *     "citations": [ { "section": "...", "requirement": "..." } ]   // literal driver.describe() / req() args in the body
 *   }
 *
 * The id grammar and slugging live in `src/lib/requirement-ids.ts` and are
 * re-implemented here in plain JS so the generator has no build step; the lib
 * test pins both to the same fixtures.
 *
 * Interpolated titles (`it(\`...${x}...\`)`) cannot yield a stable id; the
 * record carries `title: null` and `line`, and the per-`it` row at run time is
 * keyed by the RENDERED title — so those rows exist in bundles but map to the
 * registry only by file+line. The count is reported so it can ratchet down.
 *
 * `--check`: regenerate in memory and fail when the committed file differs OR
 * when an id present in the committed file is absent from the regenerated set
 * and has no row in `conformance/requirement-aliases.json` (a reword without
 * an alias orphans every bundle that cited the old id). `--write` rewrites.
 *
 * RFC 0255 §D — the ids that must survive are not only the committed file's:
 * `--write` used to rewrite that file first, after which `--check` compared
 * the tree with itself and a deleted scenario's ids vanished silently. Both
 * modes now also read `requirements.json` at the last published `v2.*` tag,
 * and every id published there (record id or explicit `req()` id) that the
 * sources no longer mint needs an alias row or a TOMBSTONE in
 * `requirement-aliases.json`: `tombstones: { "<id>": "<corrections row id>" }`,
 * naming the `steward-deletion` row in spec/v2/corrections.json that deleted
 * its surface. `--write` refuses, without writing, when one is missing.
 * Seams: OPENWOP_PUBLISHED_REQUIREMENTS_FILE (the published registry, in place
 * of git), OPENWOP_REQUIREMENT_ALIASES_FILE, OPENWOP_V2_CORRECTIONS_FILE.
 */

import ts from 'typescript';
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import { fileAtLastTag } from '../../scripts/lib/published-tree.mjs';

const CONF = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SCENARIOS_DIR = join(CONF, 'src', 'scenarios');
const OUT = join(CONF, 'requirements.json');
const ALIASES = process.env['OPENWOP_REQUIREMENT_ALIASES_FILE'] ?? join(CONF, 'requirement-aliases.json');
const CORRECTIONS = process.env['OPENWOP_V2_CORRECTIONS_FILE'] ?? join(CONF, '..', 'spec', 'v2', 'corrections.json');
// RFC 0266 §D: the major-1-only scenario files removed in 2.50.0. An id minted only
// by one of them is retired with major 1, not orphaned: it stays resolvable in the
// registry of `lastRelease`, the last suite that measures major 1.
const MAJOR1_RETIRED = process.env['OPENWOP_MAJOR1_RETIRED_FILE'] ?? join(CONF, 'major-1-retired.json');

const MAX_SLUG = 80;
function slugTitle(title) {
  const s = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const capped = s.length > MAX_SLUG ? s.slice(0, MAX_SLUG).replace(/-+$/g, '') : s;
  return capped.length > 0 ? capped : 'untitled';
}

function literalText(node) {
  return node !== undefined && (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) ? node.text : null;
}

function isItCall(node) {
  if (!ts.isCallExpression(node)) return false;
  const e = node.expression;
  // it(...), test(...), it.skip(...), it.only(...), it.todo(...), it.each is skipped (generated titles)
  if (ts.isIdentifier(e)) return e.text === 'it' || e.text === 'test';
  if (ts.isPropertyAccessExpression(e) && ts.isIdentifier(e.expression)) {
    return (e.expression.text === 'it' || e.expression.text === 'test') && ['skip', 'only', 'todo', 'skipIf', 'runIf'].includes(e.name.text);
  }
  // it.skipIf(cond)(...) form
  if (ts.isCallExpression(e) && ts.isPropertyAccessExpression(e.expression) && ts.isIdentifier(e.expression.expression)) {
    return e.expression.expression.text === 'it' || e.expression.expression.text === 'test';
  }
  return false;
}

/**
 * Module-level `const NAME = '<literal>'` bindings, so `req(ID, …)` resolves to
 * the same id the runtime uses.
 *
 * Why this exists. `explicitId` is read by src/setup.ts to label a test that
 * NEVER REACHES its `req()` call — a soft-skipped leg. Until this revision the
 * generator only accepted a string literal in argument position, so a file
 * writing the idiomatic `const ID = 'openwop.requirement.…'` recorded
 * `explicitId: null`, and its rows were labelled with the title-derived
 * `openwop.it.<file>.<slug>` instead. The consequence is not cosmetic: the row
 * id then DEPENDED ON THE DISPOSITION. `v2-run-fork-prefix` is in the tree
 * twice over — `openwop.requirement.0170.fork-prefix-boundary` in the reference
 * host's bundle, where the assertion ran and the runtime id was captured, and
 * `openwop.it.v2-run-fork-prefix.a-replay-fork-inherits-exactly-0-fromseq-…` in
 * MyndHyve's, where the leg was `inapplicable`. Same file, same suite, two ids.
 * A verifier asking "does this bundle carry requirement X" got a well-formed
 * NO from a host that simply had not held the profile, which is the null-result
 * failure this corpus keeps meeting. Titles also move; ids must not.
 */
function constStrings(src) {
  const consts = new Map();
  for (const st of src.statements) {
    if (!ts.isVariableStatement(st)) continue;
    for (const d of st.declarationList.declarations) {
      if (ts.isIdentifier(d.name) && d.initializer !== undefined) {
        const text = literalText(d.initializer);
        if (text !== null) consts.set(d.name.text, text);
      }
    }
  }
  return consts;
}

/**
 * `const NAME = '<literal>'` bindings declared INSIDE a test body, layered over
 * the module-level ones. `v2-lane-exp-only-schema`'s gate leg declares its
 * `const ID = 'openwop.requirement.0210.lane-rule-surfaces-agree'` inside the
 * `it()`, so a module-only scan recorded `explicitId: null` and the id was
 * absent from requirements.json while the corpus ledger carried it (ADR 0745
 * corpus defect 4, openwop-app). Same failure as the module-level case above.
 */
/**
 * Module-level id helpers of the one shape the scenarios use,
 * `const R = (slug) => \`openwop.requirement.0260.${slug}\``, so `R('shape')`
 * resolves to `openwop.requirement.0260.shape`. Thirteen files mint their ids
 * this way, and before this a leg that soft-skipped before its first req()
 * recorded `explicitId: null` and fell back to its title-derived id. That is how
 * RFC 0259's `token-ref-opaque` had no row of its own on the reference host
 * (fixed there by literal ids in 2.49.4). Only a one-parameter arrow whose body
 * is a template with that parameter as its one substitution qualifies. A
 * `const id = R('slug')` inside a test body resolves the same way.
 */
function idTemplates(src) {
  const out = new Map();
  for (const st of src.statements) {
    if (!ts.isVariableStatement(st)) continue;
    for (const d of st.declarationList.declarations) {
      const fn = d.initializer;
      if (!ts.isIdentifier(d.name) || fn === undefined || !ts.isArrowFunction(fn) || fn.parameters.length !== 1) continue;
      const param = fn.parameters[0].name;
      const body = fn.body;
      if (!ts.isIdentifier(param) || !ts.isTemplateExpression(body) || body.templateSpans.length !== 1) continue;
      const span = body.templateSpans[0];
      if (!ts.isIdentifier(span.expression) || span.expression.text !== param.text) continue;
      out.set(d.name.text, { head: body.head.text, tail: span.literal.text });
    }
  }
  return out;
}

/** `R('slug')` for a helper `idTemplates` found, else null. */
function templateId(node, templates) {
  if (node === undefined || !ts.isCallExpression(node) || !ts.isIdentifier(node.expression) || node.arguments.length !== 1) return null;
  const t = templates.get(node.expression.text);
  const slug = literalText(node.arguments[0]);
  return t !== undefined && slug !== null ? `${t.head}${slug}${t.tail}` : null;
}

function localConsts(body, consts, templates = new Map()) {
  const out = new Map(consts);
  const visit = (node) => {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer !== undefined
      && ts.isVariableDeclarationList(node.parent) && (node.parent.flags & ts.NodeFlags.Const) !== 0) {
      const text = literalText(node.initializer) ?? templateId(node.initializer, templates);
      if (text !== null) out.set(node.name.text, text);
    }
    ts.forEachChild(node, visit);
  };
  visit(body);
  return out;
}

/**
 * A requirement id passed through a helper counts too. `assert(ID_X, judge(o))`
 * calls `req(id, …)` inside the helper, out of this body's reach, so its records
 * read `explicitId: null` and a soft-skipped row was labelled by its title while
 * an executed row carried ID_X: one leg, two ids, depending on the host (found by
 * openwop-app on `v2-agents-fan-out-waves`, 2026-10-13; seven files had it). A
 * `req()` in the body still wins; otherwise the first const bound to an
 * `openwop.requirement.*` literal passed as a call's first argument is the id.
 */
function collectCitations(body, src, moduleConsts = new Map(), templates = new Map()) {
  const consts = localConsts(body, moduleConsts, templates);
  const fromTemplate = (node) => templateId(node, templates);
  const literalOrConst = (node) => {
    const direct = literalText(node) ?? fromTemplate(node);
    if (direct !== null) return direct;
    return node !== undefined && ts.isIdentifier(node) ? consts.get(node.text) ?? null : null;
  };
  const citations = [];
  let explicitId = null;
  let helperId = null;
  const visit = (node) => {
    if (ts.isCallExpression(node)) {
      const e = node.expression;
      if (ts.isPropertyAccessExpression(e) && e.name.text === 'describe' && e.expression.getText(src).endsWith('driver')) {
        const section = literalText(node.arguments[0]);
        const requirement = literalText(node.arguments[1]);
        if (section !== null && requirement !== null) citations.push({ section, requirement });
        else citations.push({ section: section ?? null, requirement: requirement ?? null, interpolated: true });
      } else if (!(ts.isIdentifier(e) && e.text === 'req') && node.arguments.length > 0 && (ts.isIdentifier(node.arguments[0]) || fromTemplate(node.arguments[0]) !== null)) {
        const id = ts.isIdentifier(node.arguments[0]) ? consts.get(node.arguments[0].text) ?? null : fromTemplate(node.arguments[0]);
        if (id !== null && id.startsWith('openwop.requirement.') && helperId === null) helperId = id;
      }
      if (ts.isIdentifier(e) && e.text === 'req') {
        const id = literalOrConst(node.arguments[0]);
        if (id !== null && explicitId === null) explicitId = id;
        const section = literalOrConst(node.arguments[1]);
        const requirement = literalText(node.arguments[2]);
        citations.push({ section: section ?? null, requirement: requirement ?? null, ...(section === null || requirement === null ? { interpolated: true } : {}) });
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(body);
  return { citations, explicitId: explicitId ?? helperId };
}

export function generate() {
  // Suite 2.0.0: the corpus-coherence scenarios (src/coherence/) are indexed too —
  // their ids feed evidence/corpus-ledger.json (RFC 0168 §D.1).
  const COHERENCE_DIR = join(CONF, 'src', 'coherence');
  const dirs = [SCENARIOS_DIR, ...(existsSync(COHERENCE_DIR) ? [COHERENCE_DIR] : [])];
  const files = dirs.flatMap((d) => readdirSync(d).filter((f) => f.endsWith('.test.ts')).sort().map((f) => ({ file: f, dir: d })));
  const records = [];
  let interpolatedTitles = 0;
  for (const { file, dir } of files) {
    const full = join(dir, file);
    const src = ts.createSourceFile(full, readFileSync(full, 'utf8'), ts.ScriptTarget.Latest, true);
    const stem = file.replace(/\.test\.ts$/, '');
    const consts = constStrings(src);
    const templates = idTemplates(src);
    const seen = new Map();
    const visit = (node) => {
      if (isItCall(node)) {
        const title = literalText(node.arguments[0]);
        const line = src.getLineAndCharacterOfPosition(node.getStart(src)).line + 1;
        const body = node.arguments[1];
        const { citations, explicitId } = body !== undefined ? collectCitations(body, src, consts, templates) : { citations: [], explicitId: null };
        if (title === null) {
          // Suite 2.0.0: an interpolated title with an explicit req() id IS stable — the id is the explicit one.
          if (explicitId === null) interpolatedTitles++;
          records.push({ id: explicitId, file, line, title: null, explicitId, citations });
        } else {
          const base = `openwop.it.${stem}.${slugTitle(title)}`;
          const n = (seen.get(base) ?? 0) + 1;
          seen.set(base, n);
          records.push({ id: n === 1 ? base : `${base}~${n}`, file, line, title, explicitId, citations });
        }
        // do not descend: nested it() inside it() is not a thing we index
        return;
      }
      ts.forEachChild(node, visit);
    };
    visit(src);
  }
  const withId = records.filter((r) => r.id !== null).length;
  return {
    $comment:
      'GENERATED by conformance/scripts/generate-requirement-registry.mjs — do not edit. One record per it()/test() in src/scenarios. ' +
      'Ids: openwop.it.<file-stem>.<title-slug>[~n] (src/lib/requirement-ids.ts). A record with id null has an interpolated title; ' +
      'its run-time row is keyed by the rendered title and maps here by file+line only. Renamed ids need a row in requirement-aliases.json.',
    generatedFrom: 'src/scenarios/*.test.ts',
    counts: { files: files.length, tests: records.length, withStableId: withId, interpolatedTitles, explicitIds: records.filter((r) => r.explicitId !== null).length },
    records,
  };
}

function stable(obj) {
  return JSON.stringify(obj, null, 2) + '\n';
}

const mode = process.argv.includes('--write') ? 'write' : process.argv.includes('--check') ? 'check' : 'report';
const fresh = generate();

/** Every id a record lets a bundle carry. */
const idsOf = (records) => (records ?? []).flatMap((r) => [r.id, r.explicitId].filter((x) => x !== null && x !== undefined));

/**
 * RFC 0266 §D — the ids minted by a scenario file in major-1-retired.json, or
 * named in its `legs` (a major-1 it() removed from a file that stays), and by no
 * current source. A leg retires its record id only, never a shared explicit id. Keyed by the record's file, so a v2 file can never retire an
 * id this way (generate-scenario-majors.mjs checks every listed file was
 * major-1-only at the register's lastTag).
 */
function major1RetiredIds(records, freshIds) {
  if (!existsSync(MAJOR1_RETIRED)) return new Set();
  const reg = JSON.parse(readFileSync(MAJOR1_RETIRED, 'utf8'));
  const files = new Set(reg.files ?? []);
  const legs = new Set(reg.legs ?? []);
  return new Set(records.filter((r) => files.has(r.file) || legs.has(r.id)).flatMap((r) => [r.id, ...(files.has(r.file) ? [r.explicitId] : [])]).filter((x) => x && !freshIds.has(x)));
}

/**
 * RFC 0255 §D — ids published at the last tag or committed now that the
 * sources no longer mint, with neither an alias nor a tombstone. Also checks
 * every tombstone names a steward-deletion row and is not a live id.
 */
function orphanedIds() {
  const problems = [];
  const file = existsSync(ALIASES) ? JSON.parse(readFileSync(ALIASES, 'utf8')) : {};
  const aliases = file.aliases ?? {};
  const tombstones = file.tombstones ?? {};
  const freshIds = new Set(idsOf(fresh.records));
  let published;
  const seam = process.env['OPENWOP_PUBLISHED_REQUIREMENTS_FILE'];
  if (seam) published = { source: seam, records: JSON.parse(readFileSync(seam, 'utf8')).records };
  else {
    try {
      const at = fileAtLastTag(join(CONF, '..'), 'conformance/requirements.json');
      published = { source: at.tag, records: at.text === null ? [] : JSON.parse(at.text).records };
    } catch (e) {
      problems.push(`cannot read conformance/requirements.json at the last published v2.* tag (${e.message.split('\n')[0]}) — without it a deleted id cannot be told from one that never shipped; fetch tags and re-run`);
      return { problems, source: 'unreadable' };
    }
  }
  const committed = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')).records : [];
  const must = new Set([...idsOf(published.records), ...idsOf(committed)]);
  const retired = major1RetiredIds([...published.records, ...committed], freshIds);
  for (const id of must) {
    if (freshIds.has(id) || id in aliases || id in tombstones || retired.has(id)) continue;
    problems.push(`id ${id} was published (${published.source}) or committed and the sources no longer mint it — add an alias row (a reword) or a tombstone naming the steward-deletion row that deleted its surface (requirement-aliases.json \`tombstones\`)`);
  }
  const corrections = existsSync(CORRECTIONS) ? JSON.parse(readFileSync(CORRECTIONS, 'utf8')).rows ?? [] : [];
  const steward = new Set(corrections.filter((c) => c.class === 'steward-deletion').map((c) => c.id));
  for (const [id, row] of Object.entries(tombstones)) {
    if (freshIds.has(id)) problems.push(`tombstone ${id}: the sources still mint this id — a live requirement cannot be tombstoned`);
    if (!steward.has(row)) problems.push(`tombstone ${id} → ${row}: not a steward-deletion row in spec/v2/corrections.json — an id is retired only with the surface its row deleted`);
  }
  return { problems, source: published.source };
}

if (mode === 'write') {
  const { problems } = orphanedIds();
  if (problems.length > 0) {
    console.error(`=== generate-requirement-registry --write REFUSED — ${problems.length} problem(s); conformance/requirements.json not written ===`);
    for (const f of problems) console.error(`  ${f}`);
    process.exit(1);
  }
  writeFileSync(OUT, stable(fresh));
  if (!existsSync(ALIASES)) writeFileSync(ALIASES, stable({ $comment: 'old id → new id. Add a row when a test title is reworded so bundles citing the old id still resolve.', aliases: {} }));
  console.log(`wrote conformance/requirements.json: ${fresh.counts.tests} tests in ${fresh.counts.files} files (${fresh.counts.withStableId} stable ids, ${fresh.counts.interpolatedTitles} interpolated titles, ${fresh.counts.explicitIds} explicit req() ids)`);
} else if (mode === 'check') {
  const failures = [];
  if (!existsSync(OUT)) failures.push('conformance/requirements.json is missing — run generate-requirement-registry.mjs --write');
  else {
    const committed = JSON.parse(readFileSync(OUT, 'utf8'));
    const aliases = existsSync(ALIASES) ? JSON.parse(readFileSync(ALIASES, 'utf8')).aliases ?? {} : {};
    // Every id the suite can put in a bundle: the derived record id AND the
    // explicit `req()` id. Until 2.0.5 this set held only `id`, so an alias
    // pointing at an explicit requirement id failed as "the target does not
    // exist" — while that target is precisely what a bundle row is labelled
    // with when the leg runs. The gate's notion of an existing id excluded the
    // ids the runtime actually emits, which is the same shape as the defect
    // the aliases below were added for.
    const freshIds = new Set(fresh.records.flatMap((r) => [r.id, r.explicitId].filter((x) => x !== null && x !== undefined)));
    const retired = major1RetiredIds(committed.records ?? [], freshIds);
    for (const r of committed.records ?? []) {
      if (r.id !== null && !freshIds.has(r.id) && !(r.id in aliases) && !retired.has(r.id)) {
        failures.push(`id ${r.id} (${r.file}:${r.line}) no longer exists in the sources and has no alias row in requirement-aliases.json — a reworded title orphans bundles that cited it`);
      }
    }
    failures.push(...orphanedIds().problems);
    for (const [oldId, newId] of Object.entries(aliases)) {
      if (!freshIds.has(newId)) failures.push(`alias ${oldId} → ${newId}: the target id does not exist`);
    }
    if (stable(committed) !== stable(fresh)) failures.push('conformance/requirements.json is stale — run generate-requirement-registry.mjs --write (add alias rows for any reworded titles first)');
  }
  if (failures.length > 0) {
    console.error(`=== generate-requirement-registry --check FAILED — ${failures.length} problem(s) ===`);
    for (const f of failures) console.error(`  ${f}`);
    process.exit(1);
  }
  console.log(`=== requirement registry OK — ${fresh.counts.tests} tests / ${fresh.counts.withStableId} stable ids / ${fresh.counts.interpolatedTitles} interpolated titles; every retired id has an alias ===`);
} else {
  console.log(JSON.stringify(fresh.counts, null, 2));
}
