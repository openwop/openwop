/**
 * v2 — a provider-executed tool is listed in the effect-seam manifest and is
 * suppressed at the provider dispatch point on a replay fork (RFC 0256 §F; the
 * rules are the `replay.effectSeamsManifest` description in
 * `spec/v2/facets/replay.schema.json`).
 *
 * Through `conformance-tool-turn`: a `provider-tool` round, whose stand-in
 * outbound call the mock makes to a suite receiver. The source run lands one
 * arrival; a `mode: replay` fork must land none.
 *
 * Gate: `aiProviders.toolAdmission`, `replay.modes` including `replay`, a
 * manifest row with `providerExecuted: true`, and the fixture.
 *
 * @see RFCS/0256-tool-turn-contract.md §F
 * @see conformance/fixtures.md §The tool-turn fixture
 */

import { describe, it, expect, afterAll } from 'vitest';
import { v2Discovery } from '../lib/v2.js';
import { softSkip } from '../lib/soft-skip.js';
import { req } from '../lib/requirement-ids.js';
import { forkDeclined } from '../lib/fork-availability.js';
import { startEffectReceiver, waitForFirstArrival, type EffectReceiver } from '../lib/effect-receiver.js';
import { admissionGate, providerExecutedSeam, runTurn, replayOf, judgeProviderSuppressed } from '../lib/tool-turn-witness.js';

const ID = 'openwop.requirement.0256.provider-tool-suppressed';
const receivers: EffectReceiver[] = [];
afterAll(async () => { await Promise.all(receivers.map((r) => r.close())); });

describe('v2 RFC 0256 §F — provider-executed tools', () => {
  it('a provider-executed tool is suppressed on a replay fork', async () => {
    const doc = await v2Discovery().catch(() => null);
    const gate = admissionGate(doc);
    if (gate) return softSkip(...gate);
    const replay = doc?.['replay'];
    const modes = typeof replay === 'object' && replay !== null ? (replay as Record<string, unknown>)['modes'] : undefined;
    if (!Array.isArray(modes) || !modes.includes('replay')) return softSkip('inapplicable', 'the host does not advertise replay.modes including "replay"');
    const seam = await providerExecutedSeam();
    if (typeof seam === 'string') return softSkip('blocked', seam);
    if (!seam) return softSkip('inapplicable', 'the effect-seam manifest lists no providerExecuted seam');
    const rx = await startEffectReceiver();
    receivers.push(rx);
    const d = await runTurn({ readText: 'ok', readTrust: 'trusted', receiverUrl: rx.url, script: [{ kind: 'provider-tool', receiverUrl: rx.url }, { kind: 'final', text: 'done' }] });
    if (d.kind === 'skip') return softSkip(d.disposition, d.reason);
    const before = await waitForFirstArrival(rx, 10_000);
    const fork = await replayOf(d.run);
    if (typeof fork === 'string') return softSkip('blocked', fork);
    if ('declined' in fork) { forkDeclined(fork.declined, 'v2-provider-tool-suppressed'); return softSkip('blocked', `POST /runs/{runId}:fork declined with ${fork.declined}`); }
    await new Promise((r) => setTimeout(r, 2_000));
    for (const x of judgeProviderSuppressed(d.run, fork.run, before, rx.arrivals())) expect(x.ok, req(ID, x.doc, x.message)).toBe(true);
  }, 240_000);
});
