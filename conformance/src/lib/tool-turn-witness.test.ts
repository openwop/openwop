/**
 * Self-tests for `tool-turn-witness.ts` (RFC 0256). Each judge passes what a
 * conforming host serves and FAILS each wrong answer a host can give:
 * executing truncated arguments, turning inline tool text into a call, holding
 * an invalid write instead of refusing it, dispatching an unoffered tool,
 * retrying a refusal, letting a forged trust claim lift the hold, accepting a
 * resolve from the wrong person or a token, re-running a tool on replay or
 * recovery, skipping tool_outcome_unknown, raising the ask before the round's
 * earlier call returns, and calling a provider tool live on a replay fork.
 */

import { describe, it, expect } from 'vitest';
import {
  READ_TOOL, WRITE_TOOL, TOOL_CALLED, TOOL_RETURNED, approverHeaders, refusedForNoApprover,
  judgeAdmissionShape, judgeTruncated, judgeInlineText, judgeArgsBeforeGates, judgeUnknownName, judgeRefusalNotRetried,
  judgeHeld, judgeRefusedResolve, judgeBoundResolve, judgeReplayed, judgeRecoveryInDoubt, judgeRecoveryRerun,
  judgeClarification, judgeClarificationBound, judgeProviderSuppressed,
  type TurnRun, type Finding,
} from './tool-turn-witness.js';

const failed = (fs: readonly Finding[]): string[] => fs.filter((x) => !x.ok).map((x) => x.message);
const run = (over: Partial<TurnRun> = {}): TurnRun => ({
  runId: 'r', status: 'completed', admissions: [], errorCode: null, calls: [], types: [], interruptKinds: [], providerUsage: 0, startedSeq: 2, ...over,
});
const called = (toolName: string, callId = `c-${toolName}`) => ({ type: 'called' as const, toolName, callId });
const returned = (toolName: string, callId = `c-${toolName}`) => ({ type: 'returned' as const, toolName, callId });

describe('admission (§A–§B)', () => {
  it('the outcome set is closed', () => {
    expect(failed(judgeAdmissionShape(run({ admissions: [{ channel: 'tool', outcome: 'executed', tool: READ_TOOL }] })))).toEqual([]);
    expect(failed(judgeAdmissionShape(run({ admissions: [{ channel: 'tool', outcome: 'ok' }] })))).toHaveLength(1);
    expect(failed(judgeAdmissionShape(run({ admissions: [{ channel: 'text', outcome: 'executed' }] })))).toHaveLength(1);
    expect(failed(judgeAdmissionShape(run({ admissions: undefined })))).toHaveLength(1);
  });

  it('truncated arguments are never executed', () => {
    const ok = run({ admissions: [{ channel: 'tool', outcome: 'invalid', tool: WRITE_TOOL }] });
    expect(failed(judgeTruncated(ok, 0))).toEqual([]);
    expect(failed(judgeTruncated(ok, 1))).toHaveLength(1);
    expect(failed(judgeTruncated(run({ admissions: [{ channel: 'tool', outcome: 'executed', tool: WRITE_TOOL }] }), 0))).toHaveLength(1);
  });

  it('inline tool text is not a call', () => {
    expect(failed(judgeInlineText(run(), 0))).toEqual([]);
    expect(failed(judgeInlineText(run(), 1))).toHaveLength(1);
    expect(failed(judgeInlineText(run({ calls: [called(WRITE_TOOL)] }), 0))).toHaveLength(1);
    expect(failed(judgeInlineText(run({ admissions: [{ channel: 'prompted', outcome: 'refused', tool: WRITE_TOOL }] }), 0))).toHaveLength(1);
  });

  it('arguments are checked before the trust gate', () => {
    const ok = run({ admissions: [{ channel: 'tool', outcome: 'executed', tool: READ_TOOL }, { channel: 'tool', outcome: 'invalid', tool: WRITE_TOOL }] });
    expect(failed(judgeArgsBeforeGates(ok, 0))).toEqual([]);
    expect(failed(judgeArgsBeforeGates(run({ status: 'waiting-approval', interruptKinds: ['approval'], admissions: [{ channel: 'tool', outcome: 'held', tool: WRITE_TOOL }] }), 0))).toHaveLength(2);
  });

  it('an unoffered tool is refused and never dispatched', () => {
    expect(failed(judgeUnknownName(run({ admissions: [{ channel: 'tool', outcome: 'refused', tool: 'x_missing' }] }), 'x_missing'))).toEqual([]);
    expect(failed(judgeUnknownName(run({ admissions: [{ channel: 'tool', outcome: 'executed', tool: 'x_missing' }], calls: [called('x_missing')] }), 'x_missing'))).toHaveLength(2);
  });

  it('a refusal is not retried', () => {
    expect(failed(judgeRefusalNotRetried(run({ providerUsage: 1 })))).toEqual([]);
    expect(failed(judgeRefusalNotRetried(run({ providerUsage: 2 })))).toHaveLength(1);
  });
});

describe('trust restricts who may approve (§C)', () => {
  it('a write after an untrusted read is held', () => {
    expect(failed(judgeHeld(run({ status: 'waiting-approval' }), 0))).toEqual([]);
    expect(failed(judgeHeld(run({ status: 'completed' }), 1))).toHaveLength(2);
  });

  it('a resolve by anyone else is refused and changes nothing', () => {
    expect(failed(judgeRefusedResolve('x', 403, run({ status: 'waiting-approval' }), 0))).toEqual([]);
    expect(failed(judgeRefusedResolve('x', 200, run({ status: 'completed' }), 1))).toHaveLength(3);
  });

  it('the bound person releases the write once', () => {
    expect(failed(judgeBoundResolve(200, run(), 1))).toEqual([]);
    expect(failed(judgeBoundResolve(403, run({ status: 'waiting-approval' }), 0))).toHaveLength(3);
    expect(failed(judgeBoundResolve(200, run(), 2))).toHaveLength(1);
  });
});

describe('tool-turn replay and recovery (§D)', () => {
  const adm = [{ channel: 'tool', outcome: 'executed', tool: READ_TOOL }, { channel: 'tool', outcome: 'executed', tool: WRITE_TOOL }];
  it('a replay fork executes no tool and reproduces the admissions', () => {
    expect(failed(judgeReplayed(run({ admissions: adm }), run({ admissions: adm }), 1, 1))).toEqual([]);
    expect(failed(judgeReplayed(run({ admissions: adm }), run({ admissions: adm }), 1, 2))).toHaveLength(1);
    expect(failed(judgeReplayed(run({ admissions: adm }), run({ status: 'failed', errorCode: 'replay_source_missing', admissions: undefined }), 1, 1))).toHaveLength(2);
  });

  it('a write in doubt fails tool_outcome_unknown and no recorded call repeats', () => {
    expect(failed(judgeRecoveryInDoubt(run({ status: 'failed', errorCode: 'tool_outcome_unknown', calls: [called(READ_TOOL), called(WRITE_TOOL)] }), 1))).toEqual([]);
    expect(failed(judgeRecoveryInDoubt(run({ status: 'completed', calls: [called(READ_TOOL), called(READ_TOOL, 'c2'), called(WRITE_TOOL), called(WRITE_TOOL, 'w2')] }), 2))).toHaveLength(3);
  });

  it('a deterministic call in doubt re-runs and the turn completes', () => {
    expect(failed(judgeRecoveryRerun(run(), 1))).toEqual([]);
    expect(failed(judgeRecoveryRerun(run({ status: 'failed', errorCode: 'tool_outcome_unknown' }), 0))).toHaveLength(2);
  });
});

describe('clarification (§E)', () => {
  it('the ask follows the earlier call in its round', () => {
    const types = ['node.started', 'agent.tool-called', 'agent.tool-returned', 'interrupt.requested'];
    expect(failed(judgeClarification(run({ status: 'waiting-input', interruptKinds: ['clarification'], types, calls: [called(READ_TOOL), returned(READ_TOOL)] })))).toEqual([]);
    expect(failed(judgeClarification(run({ status: 'waiting-input', interruptKinds: ['clarification'], types: ['node.started', 'agent.tool-called', 'interrupt.requested', 'agent.tool-returned'] })))).toHaveLength(1);
    expect(failed(judgeClarification(run({ status: 'completed' })))).toHaveLength(2);
  });

  it('clarifications are bounded', () => {
    expect(failed(judgeClarificationBound(2, 2))).toEqual([]);
    expect(failed(judgeClarificationBound(3, 2))).toHaveLength(1);
  });
});

describe('approver headers (§C session approvers)', () => {
  it('reads a JSON object of string headers, and refuses anything else', () => {
    expect(approverHeaders(undefined, 'X')).toBeUndefined();
    expect(approverHeaders('  ', 'X')).toBeUndefined();
    expect(approverHeaders('{"Cookie":"s=1"}', 'X')).toEqual({ Cookie: 's=1' });
    expect(typeof approverHeaders('cookie=1', 'X')).toBe('string');
    expect(typeof approverHeaders('{}', 'X')).toBe('string');
    expect(typeof approverHeaders('{"Cookie":1}', 'X')).toBe('string');
    expect(typeof approverHeaders('["a"]', 'X')).toBe('string');
  });
});

describe('refused for no approver (§C)', () => {
  it('names a refused write, not a held or executed one', () => {
    expect(refusedForNoApprover(run({ admissions: [{ channel: 'tool', outcome: 'executed', tool: READ_TOOL }, { channel: 'tool', outcome: 'refused', tool: WRITE_TOOL }] }))).toBe(true);
    expect(refusedForNoApprover(run({ admissions: [{ channel: 'tool', outcome: 'executed', tool: WRITE_TOOL }] }))).toBe(false);
    expect(refusedForNoApprover(run({ status: 'waiting-approval', admissions: [{ channel: 'tool', outcome: 'refused', tool: WRITE_TOOL }] }))).toBe(false);
  });
});

describe('v2 event names', () => {
  it('the witness reads the major-2 tool events, not the era-1 names', () => {
    expect(TOOL_CALLED).toBe('agent.tool-called');
    expect(TOOL_RETURNED).toBe('agent.tool-returned');
    // An era-1 log would leave the ask unanchored: the judge must not read it.
    expect(failed(judgeClarification(run({ status: 'waiting-input', interruptKinds: ['clarification'], types: ['node.started', 'agent.toolCalled', 'agent.toolReturned', 'interrupt.requested'] })))).toHaveLength(1);
  });
});

describe('provider-executed tools (§F)', () => {
  it('a replay fork does not call the provider tool', () => {
    expect(failed(judgeProviderSuppressed(run(), run(), 1, 1))).toEqual([]);
    expect(failed(judgeProviderSuppressed(run(), run(), 1, 2))).toHaveLength(1);
  });
});
