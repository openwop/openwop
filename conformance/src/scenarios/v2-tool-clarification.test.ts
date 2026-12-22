/**
 * v2 — a tool loop that needs human input raises a clarification interrupt
 * through a tool, after the round's earlier calls finish, and no more often
 * than `limits.clarificationRounds` (RFC 0256 §E; the rules are the
 * `limits.clarificationRounds` description in `spec/v2/facets/limits.schema.json`).
 *
 * Through `conformance-tool-turn`: a read, then a `clarify` round.
 *   ask     the run waits on a `clarification` interrupt raised after the
 *           read's `agent.toolReturned`
 *   bound   with an advertised limit of 8 or less, limit + 1 clarify rounds,
 *           each answered, raise at most `limit` interrupts
 *
 * Gate: `aiProviders.toolAdmission`, a positive `limits.clarificationRounds`,
 * and the fixture.
 *
 * @see RFCS/0256-tool-turn-contract.md §E
 * @see conformance/fixtures.md §The tool-turn fixture
 */

import { describe, it, expect } from 'vitest';
import { v2Discovery } from '../lib/v2.js';
import { softSkip } from '../lib/soft-skip.js';
import { req } from '../lib/requirement-ids.js';
import {
  admissionGate, clarificationLimit, runTurn, resolveInterrupt, settle, observe,
  judgeClarification, judgeClarificationBound, type ScriptEntry,
} from '../lib/tool-turn-witness.js';

const ID = 'openwop.requirement.0256.clarification';
/** The largest advertised limit the bound leg drives (limit + 1 rounds, each answered). */
const MAX_BOUND = 8;
let disc: Promise<Record<string, unknown> | null> | undefined;
const discovery = (): Promise<Record<string, unknown> | null> => (disc ??= v2Discovery().catch(() => null));

describe('v2 RFC 0256 §E — clarification through a tool', () => {
  it('a clarify round raises a clarification interrupt after the earlier call returns', async () => {
    const doc = await discovery();
    const gate = admissionGate(doc);
    if (gate) return softSkip(...gate);
    if (clarificationLimit(doc) === undefined) return softSkip('inapplicable', 'the host does not advertise a positive limits.clarificationRounds');
    const d = await runTurn({ readText: 'ok', readTrust: 'trusted', receiverUrl: 'https://invalid.example/unused', script: [{ kind: 'tool', tool: 'read', arguments: {} }, { kind: 'clarify', question: 'Which quarter?' }, { kind: 'final', text: 'done' }] });
    if (d.kind === 'skip') return softSkip(d.disposition, d.reason);
    for (const x of judgeClarification(d.run)) expect(x.ok, req(ID, x.doc, x.message)).toBe(true);
  }, 180_000);

  it('clarifications are bounded by limits.clarificationRounds', async () => {
    const doc = await discovery();
    const gate = admissionGate(doc);
    if (gate) return softSkip(...gate);
    const limit = clarificationLimit(doc);
    if (limit === undefined) return softSkip('inapplicable', 'the host does not advertise a positive limits.clarificationRounds');
    if (limit > MAX_BOUND) return softSkip('inapplicable', `limits.clarificationRounds is ${limit}; the bound leg drives at most ${MAX_BOUND + 1} rounds`);
    const script: ScriptEntry[] = [...Array.from({ length: limit + 1 }, (_, i) => ({ kind: 'clarify' as const, question: `Question ${i + 1}?` })), { kind: 'final', text: 'done' }];
    const d = await runTurn({ readText: 'ok', readTrust: 'trusted', receiverUrl: 'https://invalid.example/unused', script });
    if (d.kind === 'skip') return softSkip(d.disposition, d.reason);
    let run = d.run;
    for (let i = 0; i <= limit && run.status === 'waiting-input'; i++) {
      await resolveInterrupt(run.runId, { answer: `Answer ${i + 1}` });
      const status = await settle(run.runId, 60_000);
      if (status === null) return softSkip('blocked', 'the run did not settle after an answer');
      const next = await observe(run.runId, status);
      if (typeof next === 'string') return softSkip('blocked', next);
      run = next;
    }
    const asked = run.interruptKinds.filter((k) => k === 'clarification').length;
    for (const x of judgeClarificationBound(asked, limit)) expect(x.ok, req(ID, x.doc, x.message)).toBe(true);
  }, 120_000 + (MAX_BOUND + 1) * 60_000);
});
