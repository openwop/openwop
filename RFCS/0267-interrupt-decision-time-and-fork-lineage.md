# RFC 0267: Interrupt decision time, interrupt node binding, and fork lineage on the snapshot

| Field             | Value                                                           |
| ----------------- | --------------------------------------------------------------- |
| **RFC**           | 0267                                                            |
| **Title**         | Interrupt decision time (`decidedAt`), the envelope `nodeId` on `interrupt.*`, and fork lineage (`forkMode`, `fromSeq`) on the run snapshot |
| **Status**        | `Draft`                                                         |
| **Author(s)**     | David Tufts (@davidscotttufts)                                  |
| **Created**       | 2026-12-06                                                      |
| **Updated**       | 2026-12-06 — filed as `Draft`. The PR carries the proposed schema and prose edits so reviewers read the exact text; the 7-day normative-addition window applies. |
| **Affects**       | `schemas/v2/run-event-payloads.schema.json` `$defs/interruptResolved` (new optional `decidedAt`) · `schemas/v2/run-event.schema.json` `properties.nodeId` (description only) · `schemas/v2/run-snapshot.schema.json` (new optional `forkMode`, `fromSeq`; `dependentRequired` on `parentRunId`) · `spec/v2/core/interrupt.md` §Events, §Approval · `spec/v2/core/runs.md` §Fork · `spec/v2/core/replay.md` §The surface (drops a restated sentence) · `$defs/runRestoredFromSnapshot` (description only) · CHANGELOG. Each core doc's *Sources:* line gains 0267. No capability, facet, endpoint, event type or error code changes. v1 is frozen and not touched. |
| **Compatibility** | `additive` per `COMPATIBILITY.md` §2.4: three optional properties on closed v2 objects and two SHOULDs. No existing requirement is tightened. |
| **Supersedes**    | —                                                               |
| **Superseded by** | —                                                               |

## Summary

An external evaluator reading v2 event logs and snapshots, without access to any host's internals, found three places where the corpus cannot be read on its own. `interrupt.md` §Approval says every resume carries `decidedAt`, but no v2 schema declares it, so the sentence is a requirement nothing can satisfy on a closed object. `interrupt.requested` carries no node binding in its payload, and the envelope `nodeId` that would carry it is optional and undocumented for `interrupt.*`. A forked run's snapshot names its source (`parentRunId`) but not how or where it was forked, which only the one-time `forkRun` `201` response says. This RFC declares `decidedAt` as an optional field on `interrupt.resolved`, adds a SHOULD for the envelope `nodeId` on both `interrupt.*` events, and adds optional `forkMode` and `fromSeq` to the snapshot. Every change is optional, so no host that conforms today stops conforming.

## Motivation

An external evaluator built a consumer that reconstructs approval decisions and fork lineage from a v2 host's event log and `GET /runs/{runId}`. It hit three gaps, each re-verified against `main` for this RFC.

**1. `decidedAt` is required by the prose and absent from every schema.** `spec/v2/core/interrupt.md` §Approval (line 121 before this RFC): *"Every resume carries `decidedAt`."* A search of `schemas/v2/` and `api/v2/` finds no `decidedAt`. The resolve bodies are closed `{ resumeValue }` objects (§Resolve surfaces), `resumeValue` is unconstrained, and `$defs/interruptResolved` is `additionalProperties: false`, so a host that tried to record it on the event would emit an invalid payload. A consumer that wants the decision time has only the envelope `timestamp`, which is the append time. The two differ in two cases that matter:

- a quorum gate, where the deciding vote and the append can be separated by the host's tally; and
- a replay fork, which records the source's `interrupt.resolved` again (interrupt.md §Rejection: "On replay the failure MUST be derived from the recorded `interrupt.resolved`"). The derived event gets the fork's append time, so the original decision time is lost from the fork's log.

**2. `interrupt.requested` has no in-event node binding.** Its payload is `InterruptPayload` verbatim (interrupt.md §Events), a closed object of `kind`, `key`, `resumeSchema`, `timeoutMs`, `data`, with no `nodeId` or `interruptId`. The envelope `nodeId` (`run-event.schema.json`) is optional and its description lists `node.*`, `approval.*` and `clarification.*`, not `interrupt.*`. A consumer that sees an `interrupt.requested` without an envelope `nodeId` must pair it with the preceding `node.suspended`, which is a convention, not a rule. (`interrupt.resolved` is already bound: `$defs/interruptResolved` requires `nodeId` and `interruptId`.)

**3. Fork lineage is incomplete on the snapshot.** `forkRun`'s `201` is `{ runId, sourceRunId, fromSeq?, mode, status, eventsUrl }` (runs.md §Fork; `api/v2/openapi.yaml` `forkRun`). A fork emits no lineage event. Afterwards the only durable lineage is `RunSnapshot.parentRunId` (`run-snapshot.schema.json`). A consumer that did not make the fork call cannot tell a replay from a branch, or where the fixed history ends. The snapshot is closed, so a host cannot add the fields without making its snapshot invalid.

The spec is the right place because each gap is a statement about the wire that an independent reader needs and no host can fix alone: the closed v2 schemas forbid the fix.

### What the reference app does today (measured 2026-12-06)

Read-only measurement of openwop-app (`main` at `4cf550e3f0`):

- **`decidedAt` is recorded off the wire only.** `host/approvalDecision.ts:313` and `routes/interrupts.ts:894`, `:933` stamp `decidedAt` on the host's internal review-decision ledger (`host/reviewDecisionLedger.ts:74`). No `interrupt.resolved` payload, `node.resumed` payload (the host emits none) or resume route carries it.
- **Every `interrupt.*` emit site sets the envelope `nodeId`:** `executor/executor.ts:3033` (requested), `:2545` and `:3059` (derived replay resolutions), `executor/approvalGateTimeout.ts:127`, `routes/interrupts.ts:1972`, `:2047`, `:2099`, `host/dispatchWaitAll.ts:213`, `features/agent-deployments/service.ts:618`.
- **It already tracks the fork mode** on the run (`run.forkMode`, read at `executor/executor.ts:3052`).

So §B describes what one host already does, and §A and §C give seats to data that host already holds.

## Proposal

### §A — `decidedAt` on `interrupt.resolved`

Add an optional property to `$defs/interruptResolved`:

```diff
         "resumeValue": {},
+        "decidedAt": {
+          "type": "string",
+          "format": "date-time",
+          "description": "RFC 0267 §A — OPTIONAL. The RFC 3339 instant the host accepted the decision that resolved this interrupt: the deciding vote of a quorum, the resume, or the timer firing. … A host SHOULD record it on every approval-kind resolution (interrupt.md §Approval). It is recorded history: replay and `forkRun` MUST copy it verbatim with the rest of the payload and MUST NOT restamp it."
+        },
         "resolvedBy": {
```

Replace the interrupt.md §Approval sentence. The full rules are in the schema description, their normative home, as RFC 0259 did for `resolvedVia`:

```diff
-- Every resume carries `decidedAt`. `decidedBy` MAY be omitted by an authenticated caller, and every consumer MUST treat it as an opaque string.
+- `interrupt.resolved` SHOULD carry `decidedAt`, copied verbatim on replay. `decidedBy` MAY be omitted by an authenticated caller, and every consumer MUST treat it as an opaque string.
```

Normative content:

- **§A.1** A host SHOULD record `decidedAt` on an approval-kind `interrupt.resolved`. It MAY record it on other kinds.
- **§A.2** `decidedAt` is the host's decision time. The resume request is not required to carry it; the field is on the event, not on `resumeValue`.
- **§A.3** Replay and `forkRun` MUST copy a recorded `decidedAt` verbatim and MUST NOT restamp it. This is the same rule `resolvedVia` already has (RFC 0259), and the same rule interrupt.md §Rejection states for the whole recorded resolution.

Why SHOULD, not MUST: the prose said "every resume carries" but no schema let a host comply, so no host can be measured as conforming to it. Turning it into an unconditional MUST would make every current host fail a new scenario on its next certification, which `COMPATIBILITY.md` §2.4 classifies as breaking. The MUST is kept only where it binds nobody today: copying a value no host yet emits.

**Examples.**

- Valid: `{ "nodeId": "gate", "interruptId": "int-1", "kind": "approval", "decision": "granted", "action": "accept", "decidedAt": "2026-12-06T10:15:30.120Z" }`.
- Valid (unchanged): the same without `decidedAt`.
- Invalid: `"decidedAt": "yesterday"` (fails `format: date-time` under a validator that asserts formats), or `"decidedAt": 1733480130` (not a string).

### §B — the envelope `nodeId` on `interrupt.*`

No schema shape changes. The envelope `nodeId` description in `run-event.schema.json` adds `interrupt.*` to the node-scoped list and states the SHOULD and the rationale (`InterruptPayload` carries no `nodeId`, so on `interrupt.requested` the envelope is the only in-event binding; without it a reader pairs the event with the preceding `node.suspended`). interrupt.md §Events gains one bullet:

```diff
 - `interrupt.requested` — the payload is the `InterruptPayload` verbatim.
+- Both SHOULD set the envelope `nodeId` to the raising node.
 - `interrupt.resolved` — the closed payload is `interruptResolved`. …
```

**The choice: SHOULD now, not a MUST.** The options were:

1. A MUST. Breaking: a host that omits the envelope `nodeId` today passes every scenario and would fail. The corpus has no measurement of every host's emit sites.
2. A MUST gated by a new facet (for example `interrupt.envelopeNodeId`). Non-breaking, but it adds a capability whose only content is "I fill in an optional field", and a consumer still has to handle the un-advertised case, so it gains nothing over (3).
3. **A SHOULD, with the fallback pairing written down.** Non-breaking, tells a consumer exactly what to do when the field is absent, and costs no surface.

This RFC takes (3). Unresolved question 2 records the path to a MUST at the next major, once more hosts are measured.

### §C — fork lineage on the snapshot

Add two optional properties to `run-snapshot.schema.json`, named after the fork `201`'s `mode` and `fromSeq`, and tie them to `parentRunId`:

```diff
     "parentRunId": { … },
+    "forkMode": {
+      "type": "string",
+      "enum": ["replay", "branch"],
+      "description": "RFC 0267 §C — OPTIONAL. The `mode` of the `forkRun` that created this run … Present only with `parentRunId`. … A host that sets `parentRunId` SHOULD set it."
+    },
+    "fromSeq": {
+      "type": "integer",
+      "minimum": 0,
+      "description": "RFC 0267 §C — OPTIONAL. The effective fork point … a `replay` that omitted `fromSeq` records `0` … Present only with `parentRunId`. A host that sets `parentRunId` SHOULD set it."
+    },
     "inputs": { … }
   },
+  "dependentRequired": {
+    "forkMode": ["parentRunId"],
+    "fromSeq": ["parentRunId"]
+  },
   "additionalProperties": false
```

runs.md §Fork gains one clause. replay.md §The surface drops its restatement of the `fromSeq` rule, which runs.md §Fork owns:

```diff
-… The child's `owner` is copied verbatim from the parent. Determinism, …
+… The child's `owner` is copied verbatim from the parent; its snapshot SHOULD carry `forkMode` and `fromSeq`. Determinism, …
```

```diff
-The request body, `fromSeq` defaults and `201` response are [runs.md §Fork](runs.md). Events with `sequence < fromSeq` are fixed history; events `>= fromSeq` are re-executed.
+The request body, `fromSeq` semantics and `201` response are [runs.md §Fork](runs.md).
```

Normative content:

- **§C.1** A host that sets `parentRunId` SHOULD set `forkMode` and `fromSeq`.
- **§C.2** When set, `forkMode` equals the `201`'s `mode`, and `fromSeq` equals the fork point the host applied (the `201`'s `fromSeq` when echoed; `0` for a `replay` that omitted it, per runs.md §Fork).
- **§C.3** Neither field appears without `parentRunId` (schema-enforced by `dependentRequired`).

**Naming.** `fromSeq` matches the `201` exactly. `forkMode` takes the `201`'s `mode` values but not its name: a root-level snapshot field called `mode` would read as the run's own mode, and the snapshot already has `status`. The reference app's internal field is also `forkMode`.

**Examples.**

- Valid: `{ …, "parentRunId": "run-src", "forkMode": "replay", "fromSeq": 0 }`; `{ …, "parentRunId": "run-src" }` (unchanged).
- Invalid: `{ …, "forkMode": "replay" }` with no `parentRunId` (`dependentRequired`); `"forkMode": "resume"` (enum); `"fromSeq": -1` (minimum).

### The `run.restored-from-snapshot` clarification

`run.restored-from-snapshot` (`$defs/runRestoredFromSnapshot`) is emitted, at a host's option, when an in-flight run is recovered from its own log on a fresh boot. It has been read as a fork marker; it is not one. The `runRestoredFromSnapshot` description now says so, and that a fork emits no lineage event. It adds no requirement.

## Compatibility

`additive` per `COMPATIBILITY.md` §2.4.

- **§A:** `decidedAt` is a new optional property on a closed object. Existing hosts don't emit it and stay valid. Existing consumers that validate against the new schema accept old events. A consumer pinned to an older closed schema would reject an event that carries it; that is the same accepted risk as RFCs 0183, 0257 and 0259 (risk register R1). The prose change replaces an unsatisfiable sentence with a SHOULD, which relaxes nothing a host could have been measured on: no scenario asserts `decidedAt` (`grep -rn decidedAt conformance/src` is empty on `main`). The one MUST (§A.3) binds only a host that records the field, and none can today.
- **§B:** a SHOULD and a description change. No schema shape changes.
- **§C:** two new optional properties and a `dependentRequired` that constrains only those new properties. A snapshot valid before this RFC is valid after it: it carries neither field, so `dependentRequired` does not fire.
- No endpoint, header, event type, error code, capability or facet changes. Discovery is unchanged.

## Conformance

**Existing coverage.** `v2-interrupt-resolved-via`, `v2-approval-reject-disposition` (its leg 9 forks a rejected gate), `v2-interrupt-resolve-terminal`, `v2-run-fork-ancestry`, `v2-fork-a-v1-run`, `v2-replay-suppression-ordinal`, `v2-event-log-family`. None asserts `decidedAt`, the envelope `nodeId` on `interrupt.*`, or snapshot fork lineage.

**Planned scenarios.** These land when the RFC moves to `Active`, with requirement ids in the `0267.*` namespace:

| Scenario file | Requirement id | Lane | What it observes |
| --- | --- | --- | --- |
| `src/coherence/rfc0267-schema-examples.test.ts` | `0267.schema-examples` | server-free (`--offline`) | §A and §C positive and negative examples above validate or fail against `interruptResolved` and `RunSnapshot`, including the `dependentRequired` refusal. |
| `v2-interrupt-decided-at.test.ts` | `0267.decided-at-shape` | host, approval gate | On a resolved approval: if `decidedAt` is present it is an RFC 3339 date-time and not later than the event's envelope `timestamp`. Absent → `softSkip('inapplicable', …)` for this leg, never a failure (SHOULD). |
| same | `0267.decided-at-resume-not-required` | host, approval gate | A resume whose `resumeValue` carries no `decidedAt` is accepted (not `400`). |
| same | `0267.decided-at-fork-verbatim` | host, `replay` advertised | Replay-fork a run with a resolved approval before `fromSeq`'s cut; when the source's `interrupt.resolved` carries `decidedAt`, the fork's derived `interrupt.resolved` carries the identical string. Source without it → `inapplicable`. |
| `v2-interrupt-envelope-node.test.ts` | `0267.interrupt-envelope-node` | host, approval gate | On `interrupt.requested` and `interrupt.resolved`, an envelope `nodeId`, when present, equals the preceding `node.suspended`'s `nodeId` (and, on `interrupt.resolved`, the payload `nodeId`). Its absence is recorded as an advisory note, not a failure. |
| `v2-fork-snapshot-lineage.test.ts` | `0267.fork-snapshot-lineage` | host, `replay` advertised | After `forkRun` in each advertised mode: the child's `parentRunId` equals the `201`'s `sourceRunId`; when present, `forkMode` equals the `201`'s `mode` and `fromSeq` equals the requested `fromSeq` (or `0` for a `replay` without one). |
| same | `0267.fork-snapshot-root-absent` | host | A root run's snapshot carries neither `forkMode` nor `fromSeq`. |

### Falsifiability

| Requirement | Observable | Who can cause the condition | Verdict |
| --- | --- | --- | --- |
| §A.1 SHOULD record `decidedAt` | the field on `interrupt.resolved` | the suite, unaided (create and resolve a gate) | witnessable; SHOULD, so absence is reported, not failed |
| §A.3 MUST copy `decidedAt` verbatim on replay/fork | the fork's derived `interrupt.resolved` | the suite, unaided, on a host advertising `replay` whose source records the field | witnessable when advertised and recorded; `inapplicable` otherwise |
| §B SHOULD set envelope `nodeId` on `interrupt.*` | the envelope field vs `node.suspended` | the suite, unaided | witnessable; SHOULD |
| §C.1–§C.2 snapshot `forkMode`/`fromSeq` | `GET /runs/{child}` vs the `201` | the suite, unaided, on a host advertising `replay` | witnessable when advertised |
| §C.3 neither without `parentRunId` | schema validation of any snapshot | anyone; server-free | witnessable |

## Security considerations

No new data class. `decidedAt` is a timestamp of an event the log already records; `forkMode` and `fromSeq` restate the `201`. None carries a credential or a Subject. The SR-1 redaction and cross-tenant rules are unchanged: a snapshot a caller may read already names `parentRunId`. Threat models consulted: `SECURITY/threat-model-replay.md` (the verbatim-copy rule in §A.3 keeps a fork from rewriting decision history) and `SECURITY/threat-model-interop.md`. No invariant row is added.

## Alternatives considered

1. **Delete the `decidedAt` sentence and rely on the envelope `timestamp`.** Smallest change, but it loses the original decision time on every replay fork, the case an external reader most needs. Rejected.
2. **Put `decidedAt` on `resumeValue` or the resolve body.** The resolve bodies are closed `{ resumeValue }` and `resumeValue` is the node's input; a caller-asserted decision time is not evidence of when the host decided. Rejected; §A.2 says the field is the host's.
3. **A new `run.forked` lineage event.** It would make lineage visible in the log, but it adds an event type every consumer must learn and duplicates what the snapshot can hold. Recorded as unresolved question 3, not proposed.
4. **Envelope `nodeId` as a MUST or a facet-gated MUST.** See §B: breaking, or surface with no gain.
5. **Do nothing.** The corpus keeps a sentence that no host can satisfy and a closed snapshot that forbids lineage a host already has.

## Unresolved questions

1. Should `decidedBy` in the same interrupt.md bullet get the same treatment? It is not declared in v2 either; `resolvedBy` is the v2 seat (`$defs/interruptResolved` `resolvedBy` description). This RFC leaves the sentence as it was; a follow-up could map it to `resolvedBy` explicitly.
2. Should the envelope `nodeId` on `interrupt.*` become a MUST at the next major? Measure the hosts with certified bundles first.
3. Should a fork emit a lineage event (alternative 3)?
4. Should `decidedAt` be a SHOULD on non-approval kinds too (clarification, credential)? §A.1 says MAY for now.

## Implementation notes (non-normative)

- The core-prose budget (RFC 0190 §A, `scripts/check-core-budget.mjs`) was 9 words under its 37,200 cap on `main`. That is why the prose edits are one-liners and the detail lives in schema descriptions; this PR lands at 37,200 / 37,200. A later RFC adding core prose will need to cut elsewhere.
- openwop-app holds `decidedAt` in its review-decision ledger; the natural source for §A is the winning vote's ledger row, or the timer's `resolvedAt` on a timeout. Its derived replay resolutions already copy the source payload (`executor/forkReplayResolutions.ts`), so §A.3 follows once §A.1 is implemented.
- openwop-app already sets the envelope `nodeId` at every `interrupt.*` emit site (§Motivation).
- openwop-app stores `forkMode` on the run; §C needs the effective `fromSeq` stored beside it and both projected onto `GET /runs/{runId}`.

## Acceptance criteria

- [ ] Spec text merged (`interrupt.md`, `runs.md`, `replay.md`).
- [ ] Schemas updated (`run-event-payloads`, `run-event`, `run-snapshot`).
- [ ] The scenarios in §Conformance land in `@openwop/openwop-conformance`.
- [ ] CHANGELOG entry.
- [ ] A host's certified bundle records `0267.decided-at-fork-verbatim` and `0267.fork-snapshot-lineage` `executed-pass`.

## References

- `spec/v2/core/interrupt.md` §Events, §Approval, §Rejection; `spec/v2/core/runs.md` §Fork; `spec/v2/core/replay.md` §The surface.
- `schemas/v2/run-event-payloads.schema.json` `$defs/interruptResolved`, `$defs/runRestoredFromSnapshot`; `schemas/v2/suspend-request.schema.json`; `schemas/v2/run-event.schema.json`; `schemas/v2/run-snapshot.schema.json`; `api/v2/openapi.yaml` `forkRun`.
- RFC 0022 (fork lineage, `parentRunId`), RFC 0183 (`action`/`decision` on `interrupt.resolved`), RFC 0259 (`resolvedVia`, the verbatim-copy precedent).
