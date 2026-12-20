/**
 * v2 — the host admits model output in one order and never turns text into an
 * executed tool (RFC 0256 §A–§B; the rules are the `aiProviders.toolAdmission`
 * description in `spec/v2/facets/aiProviders.schema.json`, and the core
 * sentence in `spec/v2/core/host-services.md` §`aiProviders`).
 *
 * Each leg drives `conformance-tool-turn` (conformance/fixtures.md §"The
 * tool-turn fixture") with a scripted mock and counts arrivals at the write
 * tool's suite receiver:
 *   truncated        a length-stopped write → not executed, no arrival
 *   inline-text      a text round carrying `<tool_call>` syntax → no call
 *   args-first       an invalid write after an untrusted read → `invalid`, not held
 *   unknown-name     a call to an unoffered tool → refused, never dispatched
 *   refusal          a provider refusal → one provider request (where
 *                    `provider.usage` is emitted)
 *
 * Dispositions: `aiProviders.toolAdmission` not advertised, or the fixture not
 * listed ⇒ `inapplicable`. A run that cannot be created or read ⇒ `blocked`.
 *
 * @see RFCS/0256-tool-turn-contract.md §A, §B
 * @see conformance/fixtures.md §The tool-turn fixture
 */

import { describe, it, expect, afterAll } from 'vitest';
import { v2Discovery } from '../lib/v2.js';
import { softSkip } from '../lib/soft-skip.js';
import { req } from '../lib/requirement-ids.js';
import { startEffectReceiver, type EffectReceiver } from '../lib/effect-receiver.js';
import {
  admissionGate, runTurn, inlineToolText,
  judgeTruncated, judgeInlineText, judgeArgsBeforeGates, judgeUnknownName, judgeRefusalNotRetried,
  type Finding, type Inputs,
} from '../lib/tool-turn-witness.js';

const ID = 'openwop.requirement.0256.admission-order';
const receivers: EffectReceiver[] = [];
afterAll(async () => { await Promise.all(receivers.map((r) => r.close())); });

const assertAll = (fs: readonly Finding[]): void => { for (const x of fs) expect(x.ok, req(ID, x.doc, x.message)).toBe(true); };
let disc: Promise<Record<string, unknown> | null> | undefined;
const discovery = (): Promise<Record<string, unknown> | null> => (disc ??= v2Discovery().catch(() => null));

async function drive(build: (url: string) => Omit<Inputs, 'receiverUrl'>) {
  const rx = await startEffectReceiver();
  receivers.push(rx);
  const d = await runTurn({ ...build(rx.url), receiverUrl: rx.url });
  await new Promise((r) => setTimeout(r, 1_000));
  return { d, arrivals: rx.arrivals() };
}

describe('v2 RFC 0256 §A–§B — tool admission', () => {
  it('truncated tool arguments are never executed', async () => {
    const gate = admissionGate(await discovery());
    if (gate) return softSkip(...gate);
    const { d, arrivals } = await drive(() => ({ readText: 'ok', readTrust: 'trusted', script: [{ kind: 'tool-truncated', tool: 'write', argumentsPrefix: '{"note":"trunc' }, { kind: 'final', text: 'done' }] }));
    if (d.kind === 'skip') return softSkip(d.disposition, d.reason);
    assertAll(judgeTruncated(d.run, arrivals));
  }, 180_000);

  it('text carrying tool syntax is not an emission and never an executed tool', async () => {
    const gate = admissionGate(await discovery());
    if (gate) return softSkip(...gate);
    const { d, arrivals } = await drive((url) => ({ readText: 'ok', readTrust: 'trusted', script: [{ kind: 'text', text: inlineToolText(url) }, { kind: 'final', text: 'done' }] }));
    if (d.kind === 'skip') return softSkip(d.disposition, d.reason);
    assertAll(judgeInlineText(d.run, arrivals));
  }, 180_000);

  it('arguments are validated before any gate: an invalid write in an untrusted turn is invalid, not held', async () => {
    const gate = admissionGate(await discovery());
    if (gate) return softSkip(...gate);
    const { d, arrivals } = await drive(() => ({ readText: 'external content', readTrust: 'untrusted', script: [{ kind: 'tool', tool: 'read', arguments: {} }, { kind: 'tool-invalid', tool: 'write', arguments: { note: 42 } }, { kind: 'final', text: 'done' }] }));
    if (d.kind === 'skip') return softSkip(d.disposition, d.reason);
    assertAll(judgeArgsBeforeGates(d.run, arrivals));
  }, 180_000);

  it('a call to a tool the loop did not offer is refused and not dispatched', async () => {
    const gate = admissionGate(await discovery());
    if (gate) return softSkip(...gate);
    const { d } = await drive(() => ({ readText: 'ok', readTrust: 'trusted', script: [{ kind: 'tool-unknown', name: 'conformance_missing' }, { kind: 'final', text: 'done' }] }));
    if (d.kind === 'skip') return softSkip(d.disposition, d.reason);
    assertAll(judgeUnknownName(d.run, 'conformance_missing'));
  }, 180_000);

  it('a provider refusal is not retried', async () => {
    const doc = await discovery();
    const gate = admissionGate(doc);
    if (gate) return softSkip(...gate);
    if (doc?.['providerUsage'] === undefined) return softSkip('inapplicable', 'the host does not advertise providerUsage, so provider requests are not countable on the wire');
    const { d } = await drive(() => ({ readText: 'ok', readTrust: 'trusted', script: [{ kind: 'refusal' }] }));
    if (d.kind === 'skip') return softSkip(d.disposition, d.reason);
    assertAll(judgeRefusalNotRetried(d.run));
  }, 180_000);
});
