/**
 * The `auditLogIntegrity` family at major 2 (RFC 0224, spec/v2/core/security-defaults.md
 * §Audit-log integrity). Until suite 2.50.0 the file also ran at major 1 against
 * the v1 `openwop-audit-log-integrity` profile (auth-profiles.md v1.1); those legs,
 * and the flat v1 `audit-verify-result.schema.json` read they needed, left with
 * RFC 0266 §D.
 *
 * Verifies that hosts claiming audit-log integrity:
 *   1. Advertise the facets a verifier needs — at major 1
 *      `capabilities.auth.auditLogIntegrity.hashChain: true` plus the key; at
 *      major 2 a record that validates against the generated family schema,
 *      whose `checkpointPublicKey` is an Ed25519 SPKI key.
 *   2. Expose `GET /v1/audit/verify` (major 2: `GET /audit/verify`) which
 *      returns `{chainValid, checkpoints, anomalies}`.
 *   3. Report `chainValid: true` for an unmodified range.
 *   4. Surface at least one signed checkpoint with a non-empty `signature`.
 *   5. List checkpoints ascending, no more than `checkpointIntervalEntries`
 *      apart (RFC 0224 §A.3). A host that omits a checkpoint from the verify
 *      body leaves a gap the advertised cadence forbids.
 *
 * Records `inapplicable` before any assertion when the family is absent —
 * presence of the record is the claim.
 *
 * Tamper detection (mutating an entry then asserting `chainValid: false`)
 * requires admin access to the host's audit store and is NOT exercised
 * by this black-box suite. Hosts SHOULD implement a separate internal
 * test for tamper detection — see auth-profiles.md.
 *
 * @see spec/v2/core/security-defaults.md §"Audit-log integrity"
 */

import { describe, it, expect } from 'vitest';
import { driver } from '../lib/driver.js';
import { req } from '../lib/requirement-ids.js';
import { softSkip } from '../lib/soft-skip.js';
import { v2RefValidator, v2Validator } from '../lib/v2.js';
import { checkpointPublicKey } from '../lib/audit-checkpoint.js';
import { auditClaimName, auditIntegrityAdvert, auditVerifyPath, type AuditIntegrityCaps } from '../lib/auditIntegrity.js';

const CADENCE = 'openwop.requirement.0224.checkpoint-cadence';

/**
 * The gate: the family record or null. A null is recorded `inapplicable` by the
 * caller before any assertion (`unclaimed()`).
 */
async function gate(): Promise<AuditIntegrityCaps | null> {
  return auditIntegrityAdvert();
}

const unclaimed = (): undefined => softSkip('inapplicable', `the host does not claim ${auditClaimName()} at major 2`);

/** audit-verify-result.schema.json (v2), CLOSED: every `additionalProperties: false` is enforced. */
function validateVerifyBody(body: unknown): { ok: boolean; errors: string } {
  return v2Validator('audit-verify-result')(body);
}

describe('audit-log-integrity: profile shape', () => {
  it('host that claims the profile advertises required capability fields', async () => {
    const integrity = await gate();
    if (integrity === null) return unclaimed();

    const shape = v2RefValidator('capabilities.schema.json#/properties/auditLogIntegrity')(integrity);
    expect(shape.ok, req('openwop.it.audit-log-integrity.host-that-claims-the-profile-advertises-required-capability-fields',
      'security-defaults.md §"Audit-log integrity"',
      `the auditLogIntegrity record MUST validate against the generated family schema: ${shape.errors}`,
    )).toBe(true);
    let keyOk = true;
    try { checkpointPublicKey(String(integrity.checkpointPublicKey ?? '')); } catch { keyOk = false; }
    expect(keyOk, req('openwop.it.audit-log-integrity.host-that-claims-the-profile-advertises-required-capability-fields',
      'security-defaults.md §"Audit-log integrity"',
      'auditLogIntegrity.checkpointPublicKey MUST be an Ed25519 SubjectPublicKeyInfo, base64',
    )).toBe(true);
  });
});

describe('audit-log-integrity: verify endpoint returns chainValid', () => {
  it('GET /v1/audit/verify on a recent range reports chainValid: true', async () => {
    if ((await gate()) === null) return unclaimed();

    const path = auditVerifyPath(0, 100);
    const verify = await driver.get(path);
    if (verify.status === 404) {
      // Host claims the profile but doesn't expose the endpoint — that's
      // a profile-claim violation. Fail explicitly.
      expect(verify.status, req('openwop.it.audit-log-integrity.get-v1-audit-verify-on-a-recent-range-reports-chainvalid-true', 
        'auth-profiles.md §"Audit-log integrity" §"Verification endpoint"',
        `claiming ${auditClaimName()} REQUIRES exposing GET ${path.split('?')[0]}`,
      )).not.toBe(404);
      return softSkip('blocked', 'precondition not met — `verify.status === 404` returned early (seam, prior step, or fixture unavailable)');
    }
    expect(verify.status).toBe(200);

    const body = verify.json as {
      fromSeq?: number;
      toSeq?: number;
      chainValid?: boolean;
      checkpoints?: Array<{ checkpoint?: string; merkleRoot?: string; signature?: string }>;
      anomalies?: unknown[];
    };

    // unfailable-leg audit wave 2, 2026-09-27: a body that OMITTED
    // `checkpoints` (or sent malformed checkpoint objects) passed — the
    // signature check below ran only `if (Array.isArray(body.checkpoints) &&
    // length > 0)`. The body is now validated against
    // audit-verify-result.schema.json (checkpoints[] + anomalies[] required;
    // each checkpoint needs checkpoint/atSequence/merkleRoot/signature).
    const shape = validateVerifyBody(body);
    expect(shape.ok, req('openwop.it.audit-log-integrity.get-v1-audit-verify-on-a-recent-range-reports-chainvalid-true',
      'audit-verify-result.schema.json',
      `GET ${path.split('?')[0]} MUST return the AuditVerifyResult shape: ${shape.errors}`,
    )).toBe(true);

    expect(body.chainValid, req('openwop.it.audit-log-integrity.get-v1-audit-verify-on-a-recent-range-reports-chainvalid-true', 
      'auth-profiles.md §"Audit-log integrity"',
      'unmodified audit range MUST report chainValid: true',
    )).toBe(true);
    expect(Array.isArray(body.anomalies)).toBe(true);
    expect(body.anomalies?.length ?? -1).toBe(0);

    if (Array.isArray(body.checkpoints) && body.checkpoints.length > 0) {
      const cp = body.checkpoints[0];
      expect(typeof cp.signature, req('openwop.it.audit-log-integrity.get-v1-audit-verify-on-a-recent-range-reports-chainvalid-true', 'auth-profiles.md §"Audit-log integrity"', 'checkpoint signature MUST be a non-empty string')).toBe('string');
      expect((cp.signature ?? '').length).toBeGreaterThan(0);
    }
  });
});

describe('audit-log-integrity: checkpoints at the advertised cadence', () => {
  it('verify lists every checkpoint ascending, no more than checkpointIntervalEntries apart', async () => {
    const integrity = await gate();
    if (integrity === null) return unclaimed();
    const every = integrity.checkpointIntervalEntries;
    if (typeof every !== 'number' || !Number.isInteger(every) || every < 1) {
      // Required at major 2; the shape leg owns that failure.
      return softSkip('blocked', 'checkpointIntervalEntries is not advertised as a positive integer, so no cadence is claimed');
    }
    const verify = await driver.get(auditVerifyPath(0, 1_000_000));
    if (verify.status !== 200) {
      return softSkip('blocked', `the verify endpoint answered ${verify.status}; the verify leg owns that contract`);
    }
    const seqs = (((verify.json as { checkpoints?: Array<{ atSequence?: unknown }> }).checkpoints) ?? []).map((c) => c.atSequence);
    if (seqs.length === 0) {
      return softSkip('inapplicable', 'the host has minted no checkpoint yet, so there is no cadence to observe');
    }
    let prev = 0;
    for (const at of seqs) {
      expect(typeof at === 'number' && Number.isInteger(at), req(CADENCE, 'security-defaults.md §"Audit-log integrity"', 'every checkpoint MUST carry an integer atSequence')).toBe(true);
      const n = at as number;
      expect(n >= prev, req(CADENCE, 'security-defaults.md §"Audit-log integrity"', `checkpoints MUST be listed ascending by atSequence: ${n} follows ${prev}`)).toBe(true);
      expect(n - prev, req(CADENCE, 'security-defaults.md §"Audit-log integrity"',
        `a checkpoint MUST anchor at most checkpointIntervalEntries (${every}) entries: checkpoint at ${n} follows ${prev === 0 ? 'the start of the log' : `the checkpoint at ${prev}`} — a checkpoint is missing from the verify body, or was never minted`,
      )).toBeLessThanOrEqual(every);
      prev = n;
    }
  });
});
