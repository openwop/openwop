/**
 * v2 — a replay fork serves recorded tool results and executes no tool
 * (RFC 0256 §D; the rules are the `toolHooks.turnReplay` description in
 * `spec/v2/facets/toolHooks.schema.json`).
 *
 * Through `conformance-tool-turn`: a trusted read, then a write to a suite
 * receiver, then a final round. The run completes with one arrival; a
 * `mode: replay` fork from the node's start must complete from the record with
 * no new arrival and the same admissions.
 *
 * Gate: `toolHooks.turnReplay`, `replay.modes` including `replay`, and the
 * fixture. A declined fork or an unreadable run ⇒ `blocked`.
 *
 * @see RFCS/0256-tool-turn-contract.md §D
 * @see conformance/fixtures.md §The tool-turn fixture
 */

import { describe, it, expect, afterAll } from 'vitest';
import { v2Discovery } from '../lib/v2.js';
import { softSkip } from '../lib/soft-skip.js';
import { req } from '../lib/requirement-ids.js';
import { forkDeclined } from '../lib/fork-availability.js';
import { startEffectReceiver, waitForFirstArrival, type EffectReceiver } from '../lib/effect-receiver.js';
import { turnReplayGate, runTurn, replayOf, judgeReplayed } from '../lib/tool-turn-witness.js';

const ID = 'openwop.requirement.0256.turn-replay';
const receivers: EffectReceiver[] = [];
afterAll(async () => { await Promise.all(receivers.map((r) => r.close())); });

describe('v2 RFC 0256 §D — tool-turn replay', () => {
  it('a replay fork serves recorded tool results and executes no tool', async () => {
    const gate = turnReplayGate(await v2Discovery().catch(() => null));
    if (gate) return softSkip(...gate);
    const rx = await startEffectReceiver();
    receivers.push(rx);
    const d = await runTurn({ readText: 'ok', readTrust: 'trusted', receiverUrl: rx.url, script: [{ kind: 'tool', tool: 'read', arguments: {} }, { kind: 'tool', tool: 'write', arguments: { note: 'once' } }, { kind: 'final', text: 'done' }] });
    if (d.kind === 'skip') return softSkip(d.disposition, d.reason);
    const before = await waitForFirstArrival(rx, 10_000);
    const fork = await replayOf(d.run);
    if (typeof fork === 'string') return softSkip('blocked', fork);
    if ('declined' in fork) { forkDeclined(fork.declined, 'v2-tool-turn-replay'); return softSkip('blocked', `POST /runs/{runId}:fork declined with ${fork.declined}`); }
    await new Promise((r) => setTimeout(r, 2_000));
    for (const x of judgeReplayed(d.run, fork.run, before, rx.arrivals())) expect(x.ok, req(ID, x.doc, x.message)).toBe(true);
  }, 240_000);
});
