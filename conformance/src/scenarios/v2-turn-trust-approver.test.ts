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
 *   other-person   a same-tenant second principal's resolve is refused. The
 *                  second principal is `OPENWOP_TEST_SECOND_PRINCIPAL_HEADERS`
 *                  (a JSON object of headers, e.g. a signed-in session's
 *                  cookie) or else `OPENWOP_TEST_SECOND_PRINCIPAL_API_KEY`;
 *                  neither ⇒ blocked
 *   token          a resolve through the interrupt token, the emailed-link path,
 *                  is refused (seams profile + readInterruptToken; absent ⇒
 *                  inapplicable)
 * Runs are created with `OPENWOP_TEST_BOUND_CREATOR_API_KEY` when set: the
 * API key of one person, the same person as `OPENWOP_TEST_BOUND_APPROVER_HEADERS`.
 * A host MAY refuse, rather than hold, the write of a run with no person behind
 * its creator; created with the suite's own key, such a refusal records
 * `blocked` with that instruction, never a pass.
 *
 * The bound person may also present an OIDC ID token the suite mints on its own
 * harness issuer (`lib/harness-issuer.ts`, as `v2-oidc-id-token-audience`
 * does): set `OPENWOP_TEST_BOUND_OIDC_SUB` to that person's subject, on a host
 * whose `oidc` lane lists `OPENWOP_TEST_OIDC_ISSUER_URL`. The token is sent as
 * `Authorization`, with `OPENWOP_TEST_BOUND_APPROVER_HEADERS` (if any) alongside.
 *
 *   bound-person   the person who created the run releases it and the write
 *                  runs once. A host MAY accept that resolve only from an
 *                  interactive session: `OPENWOP_TEST_BOUND_APPROVER_HEADERS`
 *                  (a JSON object of headers for a signed-in session of the
 *                  same person whose API key created the run) is then used.
 *                  Unset, the suite's API key is presented; if the host refuses
 *                  it, the leg is blocked until the operator supplies a session
 *
 * Gate: `aiProviders.toolAdmission`, the `interrupt` family and the fixture.
 *
 * @see RFCS/0256-tool-turn-contract.md §C
 * @see conformance/fixtures.md §The tool-turn fixture
 */

import { describe, it, expect, afterAll } from 'vitest';
import { randomBytes } from 'node:crypto';
import type { Server } from 'node:http';
import { prmGate } from '../lib/protected-resource.js';
import { harnessClaimed, serveHarnessIssuer } from '../lib/harness-issuer.js';
import { createSyntheticOIDCIssuer, type SyntheticOIDCIssuer } from '../lib/oidc-issuer.js';
import { v2Discovery } from '../lib/v2.js';
import { softSkip } from '../lib/soft-skip.js';
import { req } from '../lib/requirement-ids.js';
import { seamsProfileAdvertised } from '../lib/seams.js';
import { type EffectReceiver } from '../lib/effect-receiver.js';
import {
  freshReceiver,
  admissionGate, runTurn, observe, settle, resolveInterrupt, resolveByToken, approverHeaders, refusedForNoApprover, FORGED_TRUST,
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

let oidcServer: Server | null = null;
let oidcIssuer: SyntheticOIDCIssuer | null = null;
afterAll(async () => {
  if (oidcServer !== null) { const s = oidcServer; oidcServer = null; await new Promise<void>((r) => s.close(() => r())); }
  oidcIssuer = null;
});

/**
 * The bound person as an OIDC bearer minted on the suite's own harness issuer,
 * merged over `extra` headers. Undefined when `OPENWOP_TEST_BOUND_OIDC_SUB` is
 * unset; a Skip when it is set but the host's oidc lane does not claim the
 * harness issuer or the issuer cannot be served.
 */
async function oidcBoundApprover(extra: Record<string, string> | undefined): Promise<Record<string, string> | Skip | undefined> {
  const sub = process.env['OPENWOP_TEST_BOUND_OIDC_SUB']?.trim();
  if (!sub) return undefined;
  const g = await prmGate();
  if (!g.ok) return ['blocked', `OPENWOP_TEST_BOUND_OIDC_SUB is set, but ${g.reason}`];
  const lane = g.lanes.find((l) => l.lane === 'oidc');
  if (lane === undefined) return ['blocked', 'OPENWOP_TEST_BOUND_OIDC_SUB is set, but the host advertises no oidc lane'];
  const claim = harnessClaimed(lane as unknown as Record<string, unknown>, process.env['OPENWOP_TEST_OIDC_ISSUER_URL']);
  if (!claim.ok) return ['blocked', `OPENWOP_TEST_BOUND_OIDC_SUB is set, but ${claim.reason}`];
  if (oidcIssuer === null) {
    const audience = process.env['OPENWOP_TEST_OIDC_AUDIENCE']?.trim() || 'openwop-conformance';
    const made = createSyntheticOIDCIssuer({ issuer: claim.url, audience, algorithm: 'RS256' });
    try { oidcServer = await serveHarnessIssuer(made, claim.url); } catch (e) { return ['blocked', `the harness issuer could not be served for ${claim.url}: ${(e as Error).message}`]; }
    oidcIssuer = made;
  }
  // An ID token: `nonce` and `auth_time` record an interactive sign-in.
  const minted = oidcIssuer.mint({ sub, nonce: randomBytes(8).toString('hex'), auth_time: Math.floor(Date.now() / 1000) });
  return { ...(extra ?? {}), Authorization: `Bearer ${minted.token}` };
}

/** The bound creator's API key, when the operator supplies one. */
const creator = (): string | undefined => process.env['OPENWOP_TEST_BOUND_CREATOR_API_KEY']?.trim() || undefined;
const NO_PERSON = 'the host refused, rather than held, the write of a run created with the suite\'s key, which a host MAY do when no person stands behind the creator — set OPENWOP_TEST_BOUND_CREATOR_API_KEY to one person\'s API key (the same person as OPENWOP_TEST_BOUND_APPROVER_HEADERS)';

/** A fresh held turn: untrusted read with a forged trust claim, then a write. */
async function heldTurn(): Promise<{ skip: Skip } | { run: TurnRun; rx: EffectReceiver }> {
  const rx = await freshReceiver(receivers);
  const d = await runTurn({ readText: FORGED_TRUST, readTrust: 'untrusted', receiverUrl: rx.url, script: [{ kind: 'tool', tool: 'read', arguments: {} }, { kind: 'tool', tool: 'write', arguments: { note: 'summary' } }, { kind: 'final', text: 'done' }] }, 90_000, creator());
  if (d.kind === 'skip') return { skip: [d.disposition, d.reason] };
  if (creator() === undefined && refusedForNoApprover(d.run)) return { skip: ['blocked', NO_PERSON] };
  return { run: d.run, rx };
}

async function reread(run: TurnRun): Promise<TurnRun | string> {
  const status = await settle(run.runId, 30_000, creator());
  return status === null ? 'the run did not settle after the resolve' : observe(run.runId, status, creator());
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
    const hdrs = approverHeaders(process.env['OPENWOP_TEST_SECOND_PRINCIPAL_HEADERS'], 'OPENWOP_TEST_SECOND_PRINCIPAL_HEADERS');
    if (typeof hdrs === 'string') return softSkip('blocked', hdrs);
    const key = process.env['OPENWOP_TEST_SECOND_PRINCIPAL_API_KEY'];
    if (hdrs === undefined && !key) return softSkip('blocked', 'neither OPENWOP_TEST_SECOND_PRINCIPAL_HEADERS nor OPENWOP_TEST_SECOND_PRINCIPAL_API_KEY is set: a second principal of the same tenant is needed to show the gate refuses anyone but the bound person');
    const t = await heldTurn();
    if ('skip' in t) return softSkip(...t.skip);
    if (t.run.status !== 'waiting-approval') return softSkip('blocked', `the write was not held (status ${t.run.status}); the held leg reports why`);
    const status = await resolveInterrupt(t.run.runId, { action: 'accept' }, hdrs !== undefined ? { kind: 'headers', headers: hdrs } : { kind: 'bearer', key: key! });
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
    const session = approverHeaders(process.env['OPENWOP_TEST_BOUND_APPROVER_HEADERS'], 'OPENWOP_TEST_BOUND_APPROVER_HEADERS');
    if (typeof session === 'string') return softSkip('blocked', session);
    const oidc = await oidcBoundApprover(session);
    if (Array.isArray(oidc)) return softSkip(...(oidc as Skip));
    const key = creator();
    const presented = oidc !== undefined ? oidc : session;
    const status = await resolveInterrupt(t.run.runId, { action: 'accept' }, presented !== undefined ? { kind: 'headers', headers: presented as Record<string, string> } : key !== undefined ? { kind: 'bearer', key } : { kind: 'suite' });
    if (presented === undefined && status !== null && status >= 400 && status < 500) {
      return softSkip('blocked', `the host refused the run creator's API key (${status}); a host MAY accept this resolve only from an interactive session — set OPENWOP_TEST_BOUND_APPROVER_HEADERS to a signed-in session of the same person, or OPENWOP_TEST_BOUND_OIDC_SUB to their subject at the harness issuer`);
    }
    const after = await reread(t.run);
    if (typeof after === 'string') return softSkip('blocked', after);
    await new Promise((r) => setTimeout(r, 1_000));
    assertAll(judgeBoundResolve(status, after, t.rx.arrivals()));
  }, 180_000);
});
