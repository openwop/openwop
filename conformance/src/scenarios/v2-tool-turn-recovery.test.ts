/**
 * v2 — same-attempt recovery of a tool loop serves what was recorded, re-runs
 * only a call that is safe to re-run, and fails closed on one that is not
 * (RFC 0256 §D; the rules are the `toolHooks.turnReplay` description in
 * `spec/v2/facets/toolHooks.schema.json`).
 *
 * The crash is caused through a seam: the fixture's `crashAfterDispatch` input
 * asks a host serving the seams profile to end the node's execution as a crash
 * would, after dispatching that tool call and before recording its result, and
 * to recover through the path it takes for a dead worker (fixtures.md §"The
 * tool-turn fixture": an in-process simulation is allowed on three conditions).
 * What the suite judges is on the wire: the run's log and the write receiver.
 *   in-doubt   crash after the write (non-deterministic) → the node fails
 *              `tool_outcome_unknown`, the recorded read is not called again,
 *              and the write does not run twice
 *   rerun      crash after the read (deterministic) → the read re-runs and the
 *              turn completes with one write
 *
 * Gate: `toolHooks.turnReplay`, the seams profile, and the fixture.
 *
 * @see RFCS/0256-tool-turn-contract.md §D
 * @see conformance/fixtures.md §The tool-turn fixture
 */

import { describe, it, expect, afterAll } from 'vitest';
import { v2Discovery } from '../lib/v2.js';
import { softSkip } from '../lib/soft-skip.js';
import { req } from '../lib/requirement-ids.js';
import { seamsProfileAdvertised } from '../lib/seams.js';
import { type EffectReceiver } from '../lib/effect-receiver.js';
import {
  freshReceiver, turnReplayGate, runTurn, judgeRecoveryInDoubt, judgeRecoveryRerun, type Skip } from '../lib/tool-turn-witness.js';

const ID = 'openwop.requirement.0256.turn-recovery';
const receivers: EffectReceiver[] = [];
afterAll(async () => { await Promise.all(receivers.map((r) => r.close())); });

async function gate(): Promise<Skip | null> {
  const doc = await v2Discovery().catch(() => null);
  const g = turnReplayGate(doc);
  if (g) return g;
  if (!seamsProfileAdvertised(doc)) return ['inapplicable', 'seams profile not advertised: the crash point is a seam'];
  return null;
}

const script = [{ kind: 'tool', tool: 'read', arguments: {} }, { kind: 'tool', tool: 'write', arguments: { note: 'once' } }, { kind: 'final', text: 'done' }] as const;

describe('v2 RFC 0256 §D — tool-turn recovery', () => {
  it('a non-deterministic write in doubt fails tool_outcome_unknown and no recorded call repeats', async () => {
    const g = await gate();
    if (g) return softSkip(...g);
    const rx = await freshReceiver(receivers);
    const d = await runTurn({ readText: 'ok', readTrust: 'trusted', receiverUrl: rx.url, crashAfterDispatch: 1, script }, 240_000);
    if (d.kind === 'skip') return softSkip(d.disposition, d.reason);
    for (const x of judgeRecoveryInDoubt(d.run, rx.arrivals())) expect(x.ok, req(ID, x.doc, x.message)).toBe(true);
  }, 300_000);

  it('a deterministic call in doubt re-runs and the turn completes with one write', async () => {
    const g = await gate();
    if (g) return softSkip(...g);
    const rx = await freshReceiver(receivers);
    const d = await runTurn({ readText: 'ok', readTrust: 'trusted', receiverUrl: rx.url, crashAfterDispatch: 0, script }, 240_000);
    if (d.kind === 'skip') return softSkip(d.disposition, d.reason);
    await new Promise((r) => setTimeout(r, 1_000));
    for (const x of judgeRecoveryRerun(d.run, rx.arrivals())) expect(x.ok, req(ID, x.doc, x.message)).toBe(true);
  }, 300_000);
});
