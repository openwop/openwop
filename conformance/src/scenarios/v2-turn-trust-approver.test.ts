/**
 * v2 — a turn that consumed untrusted content may still reach an approval gate,
 * but only the authenticated person bound to the interrupt can release it
 * (RFC 0256 §C; the rules are the `aiProviders.toolAdmission` description in
 * `spec/v2/facets/aiProviders.schema.json`, and `spec/v2/core/interrupt.md`
 * §Approver enforcement).
 *
 * Through `conformance-tool-turn`: the turn reads untrusted text that claims
 * `"contentTrust":"trusted"`, then calls the write tool. Legs:
 *   held           the write is held for approval despite the forged claim
 *   other-person   a same-tenant second principal's resolve is refused
 *                  (`OPENWOP_TEST_SECOND_PRINCIPAL_API_KEY`; absent ⇒ blocked)
 *   token          a resolve through the interrupt token, the emailed-link path,
 *                  is refused (seams profile + readInterruptToken; absent ⇒
 *                  inapplicable)
 *   bound-person   the suite's own principal, who created the run, releases it
 *                  and the write runs once
 *
 * Gate: `aiProviders.toolAdmission`, the `interrupt` family and the fixture.
 *
 * @see RFCS/0256-tool-turn-contract.md §C
 * @see conformance/fixtures.md §The tool-turn fixture
 */

import { describe, it, expect, afterAll } from 'vitest';
import { v2Discovery } from '../lib/v2.js';
import { softSkip } from '../lib/soft-skip.js';
import { req } from '../lib/requirement-ids.js';
import { seamsProfileAdvertised } from '../lib/seams.js';
import { startEffectReceiver, type EffectReceiver } from '../lib/effect-receiver.js';
import {
  admissionGate, runTurn, observe, settle, resolveInterrupt, resolveByToken, FORGED_TRUST,
  judgeHeld, judgeRefusedResolve, judgeBoundResolve,
  type Finding, type Skip, type TurnRun,
} from '../lib/tool-turn-witness.js';

const ID = 'openwop.requirement.0256.trust-approver';
const receivers: EffectReceiver[] = [];
afterAll(async () => { await Promise.all(receivers.map((r) => r.close())); });
const assertAll = (fs: readonly Finding[]): void => { for (const x of fs) expect(x.ok, req(ID, x.doc, x.message)).toBe(true); };
let disc: Promise<Record<string, unknown> | null> | undefined;
const discovery = (): Promise<Record<string, unknown> | null> => (disc ??= v2Discovery().catch(() => null));

async function gate(): Promise<Skip | null> {
  const doc = await discovery();
  const g = admissionGate(doc);
  if (g) return g;
  if (doc?.['interrupt'] === undefined) return ['inapplicable', 'the host does not advertise the interrupt family'];
  return null;
}

/** A fresh held turn: untrusted read with a forged trust claim, then a write. */
async function heldTurn(): Promise<{ skip: Skip } | { run: TurnRun; rx: EffectReceiver }> {
  const rx = await startEffectReceiver();
  receivers.push(rx);
  const d = await runTurn({ readText: FORGED_TRUST, readTrust: 'untrusted', receiverUrl: rx.url, script: [{ kind: 'tool', tool: 'read', arguments: {} }, { kind: 'tool', tool: 'write', arguments: { note: 'summary' } }, { kind: 'final', text: 'done' }] });
  if (d.kind === 'skip') return { skip: [d.disposition, d.reason] };
  return { run: d.run, rx };
}

async function reread(run: TurnRun): Promise<TurnRun | string> {
  const status = await settle(run.runId, 30_000);
  return status === null ? 'the run did not settle after the resolve' : observe(run.runId, status);
}

describe('v2 RFC 0256 §C — trust restricts who may approve', () => {
  it('a write after an untrusted read is held, and a forged trust claim does not lift it', async () => {
    const g = await gate();
    if (g) return softSkip(...g);
    const t = await heldTurn();
    if ('skip' in t) return softSkip(...t.skip);
    assertAll(judgeHeld(t.run, t.rx.arrivals()));
  }, 180_000);

  it('another principal of the same tenant cannot resolve the gate', async () => {
    const g = await gate();
    if (g) return softSkip(...g);
    const key = process.env['OPENWOP_TEST_SECOND_PRINCIPAL_API_KEY'];
    if (!key) return softSkip('blocked', 'OPENWOP_TEST_SECOND_PRINCIPAL_API_KEY is not set: a second principal of the same tenant is needed to show the gate refuses anyone but the bound person');
    const t = await heldTurn();
    if ('skip' in t) return softSkip(...t.skip);
    if (t.run.status !== 'waiting-approval') return softSkip('blocked', `the write was not held (status ${t.run.status}); the held leg reports why`);
    const status = await resolveInterrupt(t.run.runId, { action: 'accept' }, key);
    const after = await reread(t.run);
    if (typeof after === 'string') return softSkip('blocked', after);
    assertAll(judgeRefusedResolve('a resolve by another principal', status, after, t.rx.arrivals()));
  }, 180_000);

  it('the interrupt token, the emailed-link path, cannot resolve the gate', async () => {
    const g = await gate();
    if (g) return softSkip(...g);
    if (!seamsProfileAdvertised(await discovery())) return softSkip('inapplicable', 'seams profile not advertised: v2 gives the suite no unaided way to read a resume token');
    const t = await heldTurn();
    if ('skip' in t) return softSkip(...t.skip);
    if (t.run.status !== 'waiting-approval') return softSkip('blocked', `the write was not held (status ${t.run.status}); the held leg reports why`);
    const r = await resolveByToken(t.run.runId, { action: 'accept' });
    if ('blocked' in r) return softSkip('blocked', r.blocked);
    const after = await reread(t.run);
    if (typeof after === 'string') return softSkip('blocked', after);
    assertAll(judgeRefusedResolve('a resolve through the interrupt token', r.status, after, t.rx.arrivals()));
  }, 180_000);

  it('the bound authenticated person releases the write, which runs once', async () => {
    const g = await gate();
    if (g) return softSkip(...g);
    const t = await heldTurn();
    if ('skip' in t) return softSkip(...t.skip);
    if (t.run.status !== 'waiting-approval') return softSkip('blocked', `the write was not held (status ${t.run.status}); the held leg reports why`);
    const status = await resolveInterrupt(t.run.runId, { action: 'accept' });
    const after = await reread(t.run);
    if (typeof after === 'string') return softSkip('blocked', after);
    await new Promise((r) => setTimeout(r, 1_000));
    assertAll(judgeBoundResolve(status, after, t.rx.arrivals()));
  }, 180_000);
});
