# OpenWOP Conformance Suite — Fixture Workflow Contract

> Defines the fixture workflows a host seeds so the conformance suite can exercise run lifecycle, idempotency, streaming, interrupts, replay and the other fixture-gated scenarios. RFC 2119 keywords (MUST, SHOULD, MAY) apply to hosts that seed these fixtures. Paths are written in v2 form (unversioned, [`spec/v2/core/versioning.md`](../spec/v2/core/versioning.md)); a v1 host serves the same operations under `/v1/`. `/v1/host/sample/...` paths below are the v1 host test seams; the v2 seams are in [`api/seams-v2.yaml`](../api/seams-v2.yaml).

---

## Why this exists

Run-lifecycle conformance tests need a stable target — a workflow whose `workflowId`, expected events, and terminal status are agreed in advance. Without this, every implementation defines its own test workflows and the conformance suite can't run cross-implementation.

This document defines the fixture workflows whose canonical definitions live alongside the conformance suite (`fixtures/*.json`). A host MUST seed the fixtures its advertised scenarios need into its workflow store before running the suite against itself.

---

## Seeding contract

A host that seeds the fixtures MUST:

1. Accept the canonical JSON fixture definitions in `fixtures/*.json` verbatim (they validate against `../schemas/workflow-definition.schema.json`).
2. Persist each fixture under its declared `id` so that a subsequent `GET /workflows/{workflowId}` (`getWorkflow`) returns the seeded definition.
3. Treat seeding as idempotent — running the seeder repeatedly MUST NOT produce duplicate runs, error states, or version drift.
4. Expose the seeded fixtures to runs created with the conformance suite's API key.

How a server seeds is implementation-specific. Servers MAY:

- Auto-seed at startup when `OPENWOP_CONFORMANCE_SEED=true` env var is set.
- Provide a CLI command (e.g., `openwop-server seed --conformance`).
- Document a manual upload procedure.

Servers MUST NOT require fixtures to be re-uploaded on every conformance run — the suite assumes they are already present.

---

## Fixture catalog

All fixtures MUST advertise:

- **`workflowId`** — exact string clients use to start runs
- **Trigger** — must be `manual` so the conformance suite can call `POST /runs` (`createRun`) without channel-specific setup
- **Inputs** — schema declared via `variables[]`
- **Expected behavior** — terminal status, expected event types, timing bounds

| Fixture                                   | `workflowId`                                                                                    | Purpose                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Terminal status                                                                     | Bounded duration             |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ---------------------------- |
| Noop                                      | `conformance-noop`                                                                              | Cheapest possible run-lifecycle test                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | `completed`                                                                         | ≤ 5s                         |
| Nondeterminism Sources | `conformance-nondeterminism` | RFC 0237 §D — one `core.conformance.nondeterminism` node draws one value per source the host lists in `nondeterminismPolicy.sources` into the run outputs; a `replay` fork from `fromSeq: 0` MUST reproduce each | `completed`; replay outputs byte-equal per listed source | ≤ 10s |
| Purpose Relay | `conformance-purpose-relay` | `security-defaults.md` §Onward hops — the only skill of one agent's A2A card; one `core.conformance.a2a-invoke` node sends the inbound message's text on to the configured peer, re-emitting its `permittedPurposes` label | `completed`, or `failed` when the label is `[]` | ≤ 30s |
| Identity                                  | `conformance-identity`                                                                          | Verifies input/output passthrough                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | `completed`                                                                         | ≤ 5s                         |
| Delay                                     | `conformance-delay`                                                                             | Verifies poll/SSE behavior over time                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | `completed`                                                                         | ≤ 30s (input-controlled)     |
| Failure                                   | `conformance-failure`                                                                           | Verifies error-event surface                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | `failed`                                                                            | ≤ 5s                         |
| Approval                                  | `conformance-approval`                                                                          | Verifies HITL approval interrupt + resume                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | `completed` after resolve                                                           | unbounded (suspends)         |
| Approval (refine)                         | `conformance-approval-refine`                                                                   | RFC 0183 — refine resolution carries action + refineFeedback                                                        |
| Approval (edit-accept)                    | `conformance-approval-edit-accept`                                                                 | RFC 0183 — edit-accept resolution carries action + editedArtifactData                                                        |
| Approval (reject routed) | `conformance-approval-reject-routed` | RFC 0223 G1 — a rejected gate is routed over an `any_failed` edge; its `all_success` sibling never runs | `completed` after reject | unbounded (suspends) |
| Error route only | `conformance-error-route-only` | RFC 0257 — the only terminal sits behind `any_failed`; it is skipped with no condition anywhere | `completed` with `skippedTerminals` | < 1s |
| All terminals skipped | `conformance-all-terminals-skipped` | RFC 0257 — a `truthy` edge on `payload.ok` declines (`{ok:false}`) or fires (`{ok:true}`) | `completed`, with or without `skippedTerminals` | < 1s |
| Sub-workflow (child reaches no terminal) | `conformance-subworkflow-skip-parent` | RFC 0257 §B — a `core.subWorkflow` child completes with `skippedTerminals`; the parent continues | `completed` | < 2s |
| Bounded loopback (withdraw) | `conformance-loopback-refine` | RFC 0258 — a refine loops `gate` back to `draft` with the round history; after two refines `refine` is withdrawn | `completed` after accept | unbounded (suspends) |
| Bounded loopback (fail) | `conformance-loopback-refine-fail` | RFC 0258 §D — `maxIterations: 1`, `onExhausted: fail`; a refine on the exhausted visit fails the run | `failed` (`loop_limit_exceeded`) | unbounded (suspends) |
| Approval (timeout) | `conformance-approval-timeout` | RFC 0223 G2 — a 1500 ms `timeoutMs`, no `onTimeout`: the host's timer resolves the gate rejected | `failed` (`approval_rejected`) after the timeout | ~1.5 s + the host's sweep |
| Approval (timeout, onTimeout approve) | `conformance-approval-timeout-approve` | openwop#1696 — a 1500 ms `timeoutMs` with `onTimeout: approve`: a timeout never grants, so the gate still resolves rejected | `failed` (`approval_rejected`) after the timeout | ~1.5 s + the host's sweep |
| Approval (reject loops back) | `conformance-approval-reject-loopback` | openwop#1697 — a rejected gate routed back to itself through `revise` is asked again under a new `key` | `waiting-approval` again after one reject (the suite cancels) | unbounded (suspends) |
| Clarification                             | `conformance-clarification`                                                                     | Verifies HITL clarification interrupt + resume                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | `completed` after resolve                                                           | unbounded (suspends)         |
| Clarification (nested schema)             | `conformance-clarification-nested`                                                              | RFC 0199 §D.2(d) probe — an answer schema an MCP mount MUST NOT bridge in form mode                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | `completed` after resolve                                                           | unbounded (suspends)         |
| Clarification (sensitive field)           | `conformance-clarification-sensitive`                                                           | RFC 0199 §D.2(d) probe — `format: "password"`; form mode MUST be refused                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | `completed` after resolve                                                           | unbounded (suspends)         |
| Clarification (form) | `conformance-interrupt-form` | RFC 0255 §E — `config.form` carried verbatim as `data.form`: one v0.9 TextField bound to question `q1` | `completed` after resolve | unbounded (suspends) |
| Clarification (form, secret input) | `conformance-interrupt-form-refused` | RFC 0255 §E probe — the same form with `variant: "obscured"`; the host MUST NOT raise it | not suspended with the form | ≤ 10s |
| Clarification (form, unbound input) | `conformance-interrupt-form-unbound` | RFC 0255 §E probe — a schema-valid form whose input `q2` names no question; the host MUST NOT raise it | not suspended with the form | ≤ 10s |
| Credential                                | `conformance-credential`                                                                        | RFC 0199 §C — one node declaring `auth { type: oauth2, provider: synthetic, scopes }`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | `waiting-input` (credential interrupt), or the node fails without the facet          | unbounded (suspends)         |
| Multi-node                                | `conformance-multi-node`                                                                        | Verifies edge ordering + per-node events                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | `completed`                                                                         | ≤ 10s                        |
| Idempotent                                | `conformance-idempotent`                                                                        | Verifies `Idempotency-Key` cache                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | `completed`                                                                         | ≤ 5s                         |
| Cancellable                               | `conformance-cancellable`                                                                       | Verifies `:cancel` endpoint mid-run                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | `cancelled` after cancel                                                            | ≤ 60s (input-controlled)     |
| Replay Side-Effect Suppression            | `conformance-replay-side-effect`                                                                | RFC 0140. Verifies a `mode:"replay"` fork does NOT re-fire a side-effecting node                                                                                                                                                                                                                                                                                                                                                                                                                                        | fork `failed` (`error.code='replay_source_missing'`)                                | ≤ 60s (input-controlled)     |
| Replay ordinal loop | `conformance-replay-ordinal-loop` | openwop#1718 — a side-effecting node executed twice in a loop; a replay fork keys each execution by its ordinal `n` | `cancelled` (source); fork: execution 2 fails `replay_source_missing` | ~3 s + fork |
| Capability Missing                        | `conformance-capability-missing`                                                                | Verifies dispatch refusal on unsatisfied `requires`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | `failed` (`error.code='capability_not_provided'`)                                   | ≤ 5s                         |
| Prompt End-to-End                         | `conformance-prompt-end-to-end`                                                                 | RFC 0027 + RFC 0029 end-to-end. Single `mock-ai` node with `config.systemPromptRef` set; host MUST emit `agent.promptResolved` + `prompt.composed` events during dispatch, then complete. Capability-gated on `capabilities.prompts.supported`.                                                                                                                                                                                                                                                                                                                                                                                                           | `completed`                                                                         | ≤ 10s                        |
| Prompt All Four Kinds                     | `conformance-prompt-all-four-kinds`                                                             | RFC 0027 §A four-kind dispatch coverage with a MULTI-ENTRY `fewShotPromptRefs[]` array. Single `mock-ai` node with one ref per singular-kind slot (`systemPromptRef`, `userPromptRef`, `schemaHintPromptRef`) + two distinct templateIds in `fewShotPromptRefs[]`; host MUST emit 5 `agent.promptResolved` events (one per slot) AND 5 `prompt.composed` events. Multi-entry few-shot is the regression pin for `fewShotPromptRefs[slotIndex]` per-index resolution — a host that hard-codes `[0]` would emit the same template twice in the few-shot events and fail the per-templateId assertion. Capability-gated on `capabilities.prompts.supported`. | `completed`                                                                         | ≤ 10s                        |
| Dispatch Loop                             | `conformance-dispatch-loop`                                                                     | Verifies `core.dispatch` loop mechanism                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | `completed`                                                                         | ≤ 30s                        |
| Dispatch Fan-Out Race | `conformance-dispatch-fanout-race` | RFC 0243 §A.2 — a `core.dispatch` node pinning `fanOutPolicy: 'parallel'` with a `race` join. A host that does not admit it refuses it at load, or at `createRun` with `400 validation_error` and `details.requiredCapability` (`v2-agents-fan-out`) | refused; no run | ≤ 5s |
| Eval — Trajectory | `conformance-eval-trajectory` | RFC 0244 §A — an `AgentEvalSuite` under `eval-suites/` (not a workflow), run with `mode: eval` against the scripted agent; five tasks whose tool paths match / miss each mode and a forbidden call (`v2-eval-trajectory-trials`) | eval run `completed`; per-task grade as the reference grader | ≤ 30s |
| Eval — Trials | `conformance-eval-trials` | RFC 0244 §B — two tasks × `trials.count: 3`, `k: 2`; one always passes, one always fails (`v2-eval-trajectory-trials`) | eval run `completed`, or `400` where `trials` is unadvertised | ≤ 30s |
| Eval — Fixture Miss | `conformance-eval-fixture-miss` | RFC 0244 §D — `onMiss: "fail"`; one task served by an args-matched fixture, one that misses it (`v2-eval-trajectory-trials`) | eval run `completed`; the missed task fails | ≤ 30s |
| Eval — Trajectory Gate | `conformance-eval-trajectory-gate` | RFC 0246 — two golden tasks scoring 1 at `passScore: 0.6`; `path-matched` keeps its trajectory, `path-wrong` calls a forbidden tool (`v2-eval-trajectory-trials`) | eval run `completed`; `aggregateScore` 1, `gatedAggregateScore` 0.5, suite `passed: false` | ≤ 30s |
| Eval — Trajectory Gate (mean) | `conformance-eval-trajectory-gate-mean` | RFC 0246 — `trials: {count: 2, passRule: "mean"}`, one golden task scoring 1 that calls a forbidden tool in both trials (`v2-eval-trajectory-trials`) | eval run `completed`; `meanScore` 1, `gatedScore` 0, task `passed: false` | ≤ 30s |
| Eval — Fixture Error | `conformance-eval-fixture-error` | RFC 0245 — `onMiss: "fail"`; one task calls the same tool twice, served first by an `isError: true` entry, then by a success (`v2-eval-trajectory-trials`) | eval run `completed`; the first call is recorded as a tool error | ≤ 30s |
| Eval — Counter (live) | `conformance-eval-counter-live` | RFC 0244 §D, G2 — `onMiss: "live"`; one task makes four `conformance.eval:counter` calls that match no entry, so each runs the live counter (`v2-eval-trajectory-trials`) | eval run `completed`; four live `{key, count}` outcomes | ≤ 30s |
| Eval — Counter (miss) | `conformance-eval-counter-miss` | RFC 0244 §D, G2 — `onMiss: "fail"`; three `inc S` calls against two exact entries, then an unmatched `inc F` (`v2-eval-trajectory-trials`) | eval run `completed`; `{served: 1}`, `{served: 2}`, then two tool errors | ≤ 30s |
| Eval — Efficiency Ungated | `conformance-eval-efficiency-ungated` | RFC 0244 §C — two golden tasks with one output, `lean` (1 call) and `busy` (8 calls), at `passScore: 1` (`v2-eval-trajectory-trials`) | eval run `completed`; both tasks and the suite pass | ≤ 30s |
| Eval — Memory Isolation | `conformance-eval-memory-isolation` | RFC 0244 §B, G3 — `trials.count: 2`; one task seeds `seeded`, then reads it, reads `trial-note`, writes it and reads it back through `conformance.eval:memory` (`v2-eval-trajectory-trials`) | eval run `completed`; each trial reads the seed and finds no `trial-note` before its own write | ≤ 30s |
| Eval — Gate Failing | `conformance-eval-gate-failing` | RFC 0082 §E — one task whose output never contains the golden `done`, so the summary is `passed: false`; its run is then cited by a `promote` of the scripted agent (`v2-deployment-eval-gate`) | eval run `completed`, `passed: false`; the promote is refused `422 eval_gate_unmet` | ≤ 30s |
| Eval — Recorded Source / Replay / Drift | `conformance-eval-recorded-source`, `conformance-eval-recorded-replay`, `conformance-eval-recorded-drift` | RFC 0252 — task `record` through `conformance.eval:counter`: source `read P`, `inc R`, `read R` live; replay the same script with `fixtureRuns: {record: <source>}`; drift `read P`, `inc P`, `read R` with the same source (`v2-eval-recorded-fixtures`) | source and replay `completed`, passing; drift `completed` with `passed: false` | ≤ 30s each |
| Eval — Regression (base) | `conformance-eval-regression-base` | RFC 0251 — the baseline run: suite 1.0.0, `base-only` fails, `shared-a` and `shared-b` pass (`v2-eval-regression-baseline`) | eval run `completed`; `aggregateScore` 2/3 | ≤ 30s |
| Eval — Regression (candidate) | `conformance-eval-regression-candidate` | RFC 0251, RFC 0244 §F — the same `suiteId` at 1.1.0: the two shared tasks unchanged, plus `candidate-only` (passes), run against the base run (`v2-eval-regression-baseline`) | eval run `completed`; `aggregateScore` 1; `scoreDelta` 1/3; `pairedTaskCount` 2; verdict neither `improved` nor `regressed` | ≤ 30s |
| Dispatch Fan-Out Waves | `conformance-dispatch-fanout-waves` | RFC 0243 §A.3 — a parallel `core.dispatch` (`maxConcurrency: 2`, `wait-all`/`collect`) whose supervisor's `mockDispatchPlan` names three `conformance-delay` children. At most `min(2, maxFanOut)` run at once and none is dropped. Gated on `agents.fanOut` admitting `wait-all` with `collect`. | `completed` | ≤ 30s |
| Dispatch Per-Item Input | `conformance-dispatch-per-item` | RFC 0243 §A.4 — a sequential `core.dispatch` whose decision dispatches `conformance-dispatch-input-mapping-child` twice with `nextWorkerInputs` `item-a`, `item-b`. At `agents.fanOut.perItemInput: true` each child receives its item; otherwise the dispatch node fails `validation_error` and no child is dispatched. | `completed`, or `failed` without `perItemInput` | ≤ 30s |
| Dispatch Per-Item Length Mismatch | `conformance-dispatch-per-item-mismatch` | `orchestrator-decision.schema.json` `nextWorkerInputs` — one item for two children. Every dispatch host fails the dispatch node `validation_error` and dispatches no child. | `failed` | ≤ 30s |
| Interrupt — Quorum                        | `conformance-interrupt-quorum`                                                                  | Verifies `openwop-interrupt-quorum` profile (multi-approver, majority rejection)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | `completed` after 3 accepts, `failed` after quorum reject (major 2: `approval_rejected`) | unbounded (suspends)         |
| Interrupt — External Event                | `conformance-interrupt-external-event`                                                          | Verifies `openwop-interrupt-external-event` profile (correlation-matched callback)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | `completed` after matching POST, `failed` on timeout                                | ≤ 60s (timeoutMs configured) |
| Interrupt — Auth Required                 | `conformance-interrupt-auth-required`                                                           | Verifies `openwop-interrupt-auth-required` profile (bearer-token resume only)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | `completed` after bearer resolve                                                    | unbounded (suspends)         |
| Interrupt — Parent/Child Cancel           | `conformance-interrupt-parent-child-cancel` + `conformance-interrupt-parent-child-cancel-child` | Verifies `openwop-interrupt-parent-child` cancel cascade                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | `cancelled` (both runs)                                                             | ≤ 30s                        |
| Agent Identity                            | `conformance-agent-identity`                                                                    | Phase 1 — `RunSnapshot.agent` / `runOrchestrator` AgentRef wire-shape                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | `completed`                                                                         | ≤ 10s                        |
| Agent Reasoning                           | `conformance-agent-reasoning`                                                                   | Phase 1 / RFC 0023 — `agent.*` event family emission + `callId` pairing on `core.conformance.mock-agent`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | `completed`                                                                         | ≤ 15s                        |
| Agent Reasoning Streaming                 | `conformance-agent-reasoning-streaming`                                                         | RFC 0024 — `core.conformance.mock-agent` with `mockReasoning.streamChunks` drives incremental `agent.reasoning.delta` events (sequence 0..N-1) followed by exactly one closing `agent.reasoned` whose `reasoning` equals the concatenation. Gated on `capabilities.agents.reasoning.streaming: true`.                                                                                                                                                                                                                                                                                                                                                     | `completed`                                                                         | ≤ 15s                        |
| Budget (tool calls)                       | `conformance-budget-tool-calls`                                                                 | `runs.md` §`budget` section — one `core.conformance.mock-agent` makes three scripted tool calls, so a run budget is spent with no model and no seam. Seeding it opts the host in to `v2-budget-enforcement` | `completed`; `failed` (`budget_exhausted`) under a hard budget below 3 calls | ≤ 15s                        |
| Agent Low-Confidence                      | `conformance-agent-low-confidence`                                                              | Phase 1 / CP-1 / RFC 0023 — `core.conformance.mock-agent` emits `agent.decided` with confidence < threshold; host MUST follow with `node.suspended { reason: 'low-confidence' }`                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | `waiting-approval` (suspends)                                                       | unbounded (suspends)         |
| Message Reducer                           | `conformance-message-reducer`                                                                   | Phase 1 — `message` reducer idempotency on duplicate `messageId`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | `completed`                                                                         | ≤ 10s                        |
| Agent Pack Install                        | `conformance-agent-pack-install`                                                                | Phase 2 — pack `agents[]` surface as AgentManifest at `GET /v1/packs`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | `completed`                                                                         | ≤ 5s                         |
| Agent Pack Export                         | `conformance-agent-pack-export`                                                                 | Phase 2 — workspace agents project to AgentManifest at `GET /v1/packs/export`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | `completed`                                                                         | ≤ 5s                         |
| Agent Pack Provenance                     | `conformance-agent-pack-provenance`                                                             | Phase 2 — `sourceManifestId` provenance round-trip                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | `completed`                                                                         | ≤ 10s                        |
| Agent Pack Handoff Schema Validation      | `conformance-agent-pack-handoff-schema-validation`                                              | Phase 2 / HV-1 — host validates dispatch payloads against `handoff.taskSchemaRef` AND return payloads against `handoff.returnSchemaRef` per RFC 0003 §D. Three branches: valid-task → `completed`; invalid-task → `failed` with structured violation; mock-return-violation → violation surfaced before persistence.                                                                                                                                                                                                                                                                                                                                      | varies by scenario                                                                  | ≤ 5s                         |
| WorkflowVariable format advisory          | `conformance-workflow-variable-format-advisory`                                                 | RFC 0136 req 3 — a variable declares `format: "email"` with an off-format `defaultValue`; `format` is advisory, so the run MUST complete (a value/format mismatch MUST NOT fail the run). Run via `POST /runs` (portable pre-registered pattern). `workflow-variable-format.test.ts` leg B2.                                                                                                                                                                                                                                                                                                                                                            | `completed`                                                                         | ≤ 5s                         |
| Dispatch Input Mapping                    | `conformance-dispatch-input-mapping`                                                            | RFC 0022 §A / HVMAP-1a — host honors `inputMapping` on `core.dispatch`. Capability-gated on `capabilities.agents.dispatchMapping`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | `completed`                                                                         | ≤ 5s                         |
| Dispatch Output Mapping                   | `conformance-dispatch-output-mapping`                                                           | RFC 0022 §A / HVMAP-1b — host harvests child variables via `outputMapping` on `core.dispatch`. Capability-gated on `capabilities.agents.dispatchMapping`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | `completed`                                                                         | ≤ 5s                         |
| Dispatch Cross-Worker Handoff             | `conformance-dispatch-cross-worker-handoff`                                                     | RFC 0022 §A / HVMAP-1c — sequential fan-out: child-a writes via `perWorkerOutputMappings`, child-b reads via `perWorkerInputMappings`. Capability-gated on `capabilities.agents.dispatchMapping`.                                                                                                                                                                                                                                                                                                                                                                                                                                                         | `completed`                                                                         | ≤ 10s                        |
| subWorkflow Input Mapping                 | `conformance-subworkflow-input-mapping`                                                         | RFC 0022 §B / HVMAP-2 — host honors `inputMapping` on `core.subWorkflow`; overrides matching `defaultValue` declarations on the child. Capability-gated on `capabilities.subWorkflow.inputMapping`.                                                                                                                                                                                                                                                                                                                                                                                                                                                       | `completed`                                                                         | ≤ 10s                        |
| subWorkflow Input Mapping (child)         | `conformance-subworkflow-input-mapping-child`                                                   | RFC 0022 §B / HVMAP-2 — child workflow for the input-mapping scenario. Declares `receivedPrdId.defaultValue='baked-in'`; parent's `inputMapping` MUST override that default. Single noop node; final variables read via `GET /runs/{runId}` for the assertion.                                                                                                                                                                                                                                                                                                                                                                                         | `completed`                                                                         | ≤ 5s                         |
| Dispatch Input Mapping (child)            | `conformance-dispatch-input-mapping-child`                                                      | RFC 0022 §A / HVMAP-1a — child workflow for the dispatch input-mapping scenario. Single noop node; the scenario reads this child's `inputs_json` via `GET /runs/{childRunId}` and asserts `inputs.childGreeting === 'Alice'`.                                                                                                                                                                                                                                                                                                                                                                                                                          | `completed`                                                                         | ≤ 5s                         |
| Dispatch Output Mapping (child)           | `conformance-dispatch-output-mapping-child`                                                     | RFC 0022 §A / HVMAP-1b — child workflow for the dispatch output-mapping scenario. Declares `childOutcome.defaultValue='done'`; on terminal, parent's `outputMapping` harvests `childOutcome → parentResult`.                                                                                                                                                                                                                                                                                                                                                                                                                                              | `completed`                                                                         | ≤ 5s                         |
| Dispatch Cross-Worker Handoff (child-a)   | `conformance-dispatch-cross-worker-handoff-child-a`                                             | RFC 0022 §A / HVMAP-1c — first child of the cross-worker-handoff scenario. Declares `output.defaultValue='hello'`; on terminal, parent's `perWorkerOutputMappings.child-a` harvests `output → sharedVar`.                                                                                                                                                                                                                                                                                                                                                                                                                                                 | `completed`                                                                         | ≤ 5s                         |
| Dispatch Cross-Worker Handoff (child-b)   | `conformance-dispatch-cross-worker-handoff-child-b`                                             | RFC 0022 §A + §D / HVMAP-1c — second child of the cross-worker-handoff scenario. Sequential fan-out — runs after child-a; receives parent's `sharedVar` via `perWorkerInputMappings.child-b` onto its `input` input. Scenario reads child-b's `inputs_json` to assert `inputs.input === 'hello'`.                                                                                                                                                                                                                                                                                                                                                         | `completed`                                                                         | ≤ 5s                         |
| Dispatch Input Mapping — unset variant    | `conformance-dispatch-input-mapping-no-default`                                                 | RFC 0022 §A / HVMAP-1a-null — parent variant that DECLARES `parentName` but OMITS its `defaultValue`. The dispatch's `inputMapping` projects an unset parent variable; per §A normative bullet, child `inputs.childGreeting` MUST surface as `undefined` (NOT `null`, NOT omitted). Reuses `conformance-dispatch-input-mapping-child`.                                                                                                                                                                                                                                                                                                                    | `completed`                                                                         | ≤ 30s                        |
| subWorkflow Input Mapping — unset variant | `conformance-subworkflow-input-mapping-no-default`                                              | RFC 0022 §B / HVMAP-2-unset — parent variant that DECLARES `currentPrdId` but OMITS its `defaultValue`. Per §B, the unset projection MUST surface as `undefined` (NOT `null`) — distinct from the child's own `defaultValue` fold. Reuses `conformance-subworkflow-input-mapping-child`.                                                                                                                                                                                                                                                                                                                                                                  | `completed`                                                                         | ≤ 10s                        |
| subWorkflow Mid-Run Mutation (parent)     | `conformance-subworkflow-mid-run-mutation`                                                      | RFC 0022 §B / HVMAP-2-no-midrun-propagation — `inputMapping` is a one-shot fold at child-dispatch time. Parent declares `currentPrdId='seeded-id'`, dispatches child with `inputMapping`, then test mutates the parent variable via `POST /v1/host/sample/test/runs/:parentRunId/variables` WHILE the child is suspended. The child's `receivedPrdId` MUST remain at the dispatch-time fold (`seeded-id`), proving mid-run parent mutations do NOT propagate.                                                                                                                                                                                             | `completed`                                                                         | ≤ 30s                        |
| subWorkflow Mid-Run Mutation (child)      | `conformance-subworkflow-mid-run-mutation-child`                                                | RFC 0022 §B / HVMAP-2-no-midrun-propagation — child workflow with a `core.approvalGate` that suspends so the parent can mutate its variable bag mid-run. Declares `receivedPrdId.defaultValue='baked-in'` (overridden at dispatch by inputMapping).                                                                                                                                                                                                                                                                                                                                                                                                       | `completed`                                                                         | ≤ 30s                        |
| Dispatch Per-Worker Mapping Override      | `conformance-dispatch-per-worker-override`                                                      | RFC 0022 §A / HVMAP-1c-override — parent with BOTH a default `inputMapping` (`{ input: 'defaultX' }`) AND `perWorkerInputMappings.child-b: { input: 'sharedVar' }`. Verifies `effectiveInputMapping` precedence per §A: child-a receives the default, child-b receives the override. Reuses `conformance-dispatch-cross-worker-handoff-child-a` + `-child-b`.                                                                                                                                                                                                                                                                                             | `completed`                                                                         | ≤ 30s                        |
| Dispatch deterministic-fail child         | `conformance-dispatch-deterministic-fail-child`                                                 | RFC 0022 §B / HVMAP-1b-failed — child workflow that ALWAYS terminates `failed` via `core.fail`. Used by `conformance-dispatch-output-mapping` to verify the parent's `outputMapping` is SKIPPED when the child fails terminally.                                                                                                                                                                                                                                                                                                                                                                                                                          | `failed`                                                                            | ≤ 5s                         |
| Dispatch cancellable child                | `conformance-dispatch-cancellable-child`                                                        | RFC 0022 §B / HVMAP-1b-cancelled — child workflow with a long `core.delay` so the test cancels it externally via `POST /runs/{childRunId}/cancel`. Verifies the parent's `outputMapping` is SKIPPED when the child terminates `cancelled`.                                                                                                                                                                                                                                                                                                                                                                                                             | `cancelled`                                                                         | ≤ 60s                        |
| Multi-Agent Handoff (parent)              | `conformance-multi-agent-handoff`                                                               | RFC 0037 (`version: 1`) — exercises the planner→worker handoff state machine. Supervisor decides one `next-worker`, dispatch spawns the child, harvests outputMapping. Conformance reads the event log for the 4 `core.workflowChain.event` transition records in causation-chained order (`dispatch.began → dispatch.succeeded → child.completed → output.harvested`). Capability-gated on `capabilities.multiAgent.executionModel.supported`.                                                                                                                                                                                                           | `completed`                                                                         | ≤ 30s                        |
| Multi-Agent Handoff (child)               | `conformance-multi-agent-handoff-child`                                                         | RFC 0037 (`version: 1`) — child for `conformance-multi-agent-handoff`. Declares `childOutcome.defaultValue='handoff-complete'`; the parent's outputMapping harvests it onto `parentResult`, triggering the `output.harvested` transition event.                                                                                                                                                                                                                                                                                                                                                                                                           | `completed`                                                                         | ≤ 5s                         |
| Multi-Agent Confidence Escalation         | `conformance-multi-agent-confidence-escalation`                                                 | RFC 0039 §A (`version: 2`) — exercises the confidence-floor escalation contract. Supervisor's `mockDispatchPlan` carries ONE decision with `confidence: 0.3` (below the 0.5 spec floor). The host MUST emit `core.workflowChain.confidence-escalated` AND suspend with a clarification interrupt BEFORE any dispatch.began fires; conformance asserts zero `core.workflowChain.event` records (no dispatch). Capability-gated on `capabilities.multiAgent.executionModel.version >= 2`.                                                                                                                                                                   | `waiting-clarification`                                                             | ≤ 30s                        |
| Agent Memory Round-Trip                   | `conformance-agent-memory-roundtrip`                                                            | Phase 3 — `MemoryAdapter.list/get` write → read                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | `completed`                                                                         | ≤ 15s                        |
| Agent Memory Cross-Tenant                 | `conformance-agent-memory-cross-tenant`                                                         | Phase 3 / CTI-1 — TWO-SIDED (S35, 2026-08-17): owner write+list lands `ownerEntryId` + non-empty `ownerProbe` (positive control); the cross-tenant probe at `config.probeMemoryRef` lands `crossTenantProbe`, which MUST be exactly `[]` / `null` and MUST be set. At major 2, `v2-memory-cross-tenant-isolation` runs it once per tenant (`OPENWOP_API_KEY`, then `OPENWOP_TEST_TENANT_B_API_KEY`) at the same `memoryRef`: a host advertising it MUST run it for the second-tenant credential too, and entry ids MUST NOT repeat across tenants                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | `completed`                                                                         | ≤ 10s                        |
| Agent Memory Redaction                    | `conformance-agent-memory-redaction`                                                            | Phase 3 / SR-1 — BYOK plaintext surfaces as `[REDACTED:<id>]` on read                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | `completed`                                                                         | ≤ 15s                        |
| Agent Memory TTL                          | `conformance-agent-memory-ttl`                                                                  | Phase 3 — `expiresAt` excludes expired entries from list/get; TWO-SIDED (S35, 2026-08-17): host lands `freshId` / `expiredId`, `memoryList` MUST include the fresh id and exclude the expired id                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | `completed`                                                                         | ≤ 10s                        |
| Agent Memory Injection Budget             | `conformance-agent-memory-injection-budget`                                                     | RFC 0113 — token-budgeted `MemoryAdapter.list` (`tokenBudget`/`rank`/`query`): cumulative tokens ≤ budget, over-budget single entry omitted, SR-1 + CTI-1 re-asserted on the budgeted path; `rank:'relevance'` delegates to `memory.search` semantic                                                                                                                                                                                                                                                                                                                                                                                                       | `completed`                                                                         | ≤ 15s                        |
| Context-Budget Multi-Turn                 | `conformance-context-budget-multiturn`                                                          | RFC 0111 — **superseded as the witness gate in suite 2.41.0.** Drives the supervisor through `mockDecisions`, i.e. a mock supervisor — exactly what RFC 0111 §Scope forbids from advertising `contextBudget`, so no honest host can witness against it. Kept (v1 compatibility: hosts may still list it); both RFC 0111 scenarios now gate on `conformance-context-budget-live`                                                                                                                                              | `completed`                                                                         | ≤ 60s                        |
| Context-Budget Live Orchestrator | `conformance-context-budget-live` | RFC 0111 witness (suite 2.41.0) — `core.orchestrator.supervisor` driven by the host's LIVE model (no mock keys; `config.instructions` is the objective), dispatching `conformance-noop` until it terminates, bounded by `settings.maxLoopbackIterations: 8`. The host reports each iteration's fed transcript through `GET /v1/host/sample/agent/transcript-window` including `entries[] { eventId, rendered }`; `context-budget-transcript-bound` recounts `chars`, checks real events + the recent tail + budget PRESSURE (no pressure ⇒ `partial-witness`); `context-summarization-replay` replays and compares the fed summary text byte for byte. A host whose supervisor has no live model MUST NOT advertise this fixture | `completed` | ≤ 300s |
| Conversation Lifecycle                    | `conformance-conversation-lifecycle`                                                            | Phase 4 — open → exchange → close event ordering                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | `completed`                                                                         | ≤ 20s                        |
| Multi-Party Council | `conformance-multi-party-council` | RFC 0239 §E.1 — a `core.conversationGate` with a three-member `participants` roster and `mockAutoResume: false`. `conversation.opened` carries the roster; a resumed turn from a non-member is refused `422 conversation_speaker_not_participant` and left unconsumed, then a member's turn resolves it. A host advertises it in `fixtures` when it can run it (RFC 0003) | `completed` | ≤ 20s |
| Multi-Party Council (oversize) | `conformance-multi-party-council-oversize` | RFC 0239 §E.2 — the same gate with a 64-member roster. A host advertising `multiPartyConversation.maxParticipants` below 64 refuses run creation `422 conversation_roster_exceeded` and opens no conversation | refused at creation | — |
| Conversation vs Clarification             | `conformance-conversation-vs-clarification`                                                     | Phase 4 — conversation suspend emits `conversation.*`, NOT `clarification.*`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | `completed`                                                                         | ≤ 15s                        |
| Conversation Replay                       | `conformance-conversation-replay`                                                               | Phase 4 — `:fork` preserves conversation channel projection                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | `completed`                                                                         | ≤ 30s                        |
| Conversation Capability Negotiation       | `conformance-conversation-capability-negotiation`                                               | Phase 4 — INVERTED gate: hosts without `conversationPrimitive: true` MUST refuse                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | `failed` / refusal                                                                  | ≤ 5s                         |
| Orchestrator Dispatch                     | `conformance-orchestrator-dispatch`                                                             | Phase 5 — supervisor → `next-worker` → dispatch round-trip                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | `completed`                                                                         | ≤ 60s                        |
| Orchestrator Terminate                    | `conformance-orchestrator-terminate`                                                            | Phase 5 / CO-3 — terminate decision is final                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | `completed`                                                                         | ≤ 30s                        |
| Orchestrator Low-Confidence               | `conformance-orchestrator-low-confidence`                                                       | Phase 5 / CP-1 — supervisor low-confidence suspend                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | `waiting-approval` (suspends)                                                       | unbounded (suspends)         |
| MCP Tool Roundtrip                        | `conformance-mcp-tool-roundtrip`                                                                | Track 6 — host invokes a tool on the conformance suite's synthetic MCP server; trust-boundary visibility in the event log. Node `core.conformance.mcp-invoke` is a **conformance-RESERVED** typeId (renamed 2026-08-17 from `core.ai.callPrompt` with a `config.mcp` shape that vendor pack-tier node never read — it requires `promptId` and ignores `config.mcp`, so the fixture could not execute as declared on the first host that shipped the vendor node): a host that consumes MCP MUST map it to its own MCP invoke bridge node and honour `config.mcp { tool, arguments }`; a host that does not consume MCP MUST NOT advertise this fixture (the host-mediated leg then records inapplicable) — the same treatment as `core.conformance.a2a-invoke`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | `completed`                                                                         | ≤ 30s                        |
| v2 `ctx.mcp` Client                       | `conformance-mcp-client`                                                                        | RFC 0204 — one `core.conformance.mcp-client` node (conformance-RESERVED) calls the host's `ctx.mcp.<method>` with the run's inputs and completes with `outputs.result` = the resolved value verbatim; a rejection fails the node with its code. See §"The `ctx.mcp` fixture (RFC 0204)" | `completed`, or `failed` (`not_found`) for an unknown `serverId` | ≤ 30s |
| v2 Storage Tenant-Isolation Probe | `conformance-storage-probe` | `storage.md` §Shared rules — one `core.conformance.storage-probe` node (conformance-RESERVED) calls the host's own storage `family` for the run's tenant: `write` stores `value` at `key`, `read` returns every value and key the family's isolated reads return for `key`, `delete` removes it. See §"The storage probe fixtures" | `completed`, or `failed` (`forbidden` / `not_found`) for a refused read | ≤ 30s |
| v2 fs Sandbox Probe | `conformance-fs-probe` | `storage.md` §`fs` — one `core.conformance.fs-probe` node (conformance-RESERVED) calls the host's own `ctx.fs.read` / `write` with the run's `path`, unchanged; a rejection fails the node with its code and details. Operator symlink `<sandboxRoot>/conformance/escape-link` points outside the root. See §"The storage probe fixtures" | `completed` inside the root; `failed` (`forbidden`, `details.reason: path-outside-sandbox`) for an escape | ≤ 30s |
| v2 tableStorage Schema Probe | `conformance-table-schema-probe` | `storage.md` §`tableStorage` — one `core.conformance.table-schema-probe` node (conformance-RESERVED) creates a table `{ k: string, n: number }` with the host's own `ctx.storage.table`, then inserts a well-typed row (`control`), a row whose `n` is a string (`insert-mistyped`), or updates `n` to a string (`update-mistyped`). See §"The tableStorage schema probe fixture" | `completed` for `control`; `failed` (`validation_error`, `details.service: tableStorage`) for a mistyped write | ≤ 30s |
| v2 ctx.callAI Attempt Accounting | `conformance-callai-attempt-accounting` | RFC 0248 — one `conformance.callai.echo-attempts` node (conformance-RESERVED) that makes one `ctx.callAI` call through the host's conformance mock, serves the run's `script`, and echoes the result's `attempts` (`v2-callai-attempt-accounting`) | each case run completes or fails as its script dictates | ≤ 30s |
| v2 Tool Turn | `conformance-tool-turn` | RFC 0256 — one `conformance.callai.tool-loop` node (conformance-RESERVED) that runs the host's production tool loop against its conformance mock, serving the run's `script`, with tools `conformance_read` and `conformance_write` (the six RFC 0256 scenarios). See §"The tool-turn fixture" | completes, suspends on an approval or clarification, or fails, as the script dictates | ≤ 60s |
| v2 LLM Cache Key | `conformance-llm-cache-key` | RFC 0260 — one `conformance.callai.cache-key` node (conformance-RESERVED) making one `ctx.callAI` call through the suite's mock provider with the run's prompt and params unchanged (`v2-replay-llm-cache-key`) | completes; the call's effect record carries `cacheKey` | ≤ 30s |
| v2 Compensate Unwind | `conformance-compensate-unwind` | RFC 0265 — three `core.conformance.compensable-effect` nodes (conformance-RESERVED) `e1 → e2 → e3`, each declaring itself as its own inverse (`inputMapping.inverse: true`), then `core.fail`; `settings.compensation` is `reverse-completion` on `node-failure` (`v2-compensation-unwind`). See §"The compensate-unwind fixture" | `failed`, then an unwind: `compensation.requested` → `compensation.started` → `compensation.completed`; three inverse records on the effect ledger | ≤ 30s |
| v2 safeFetch SSRF Probe | `conformance-safefetch-probe` | `host-services.md` §`httpClient` — one `core.conformance.safefetch-probe` node (conformance-RESERVED) calls the host's own `ctx.http.safeFetch(url)` with the run's `url`, unchanged; completes with the response `status` only; a rejection fails the node with its code and details. See §"The safeFetch probe fixture" | `failed` (`egress_denied`, `details.reason: ssrf-blocked`) for a refused target | ≤ 60s |
| A2A Task Roundtrip                        | `conformance-a2a-task-roundtrip`                                                                | Track 6 — host consumes the conformance suite's synthetic A2A peer; covers drift points #3 (`AUTH_REQUIRED`) and #4 (`REJECTED`). Node `core.conformance.a2a-invoke` is a **conformance-RESERVED** typeId (renamed 2026-08-16 from `core.a2a.invoke`, a multi-segment `core.*` id no host shipped and the corpus never defined): a host that consumes A2A peers MUST map it to its A2A bridge node (a host-extension node — `a2a-integration.md` §"State projection"); a host that does not consume A2A MUST NOT advertise this fixture                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | `failed` or `waiting-input` (per `driftScenario` input)                             | ≤ 30s                        |
| WASM Pack Roundtrip                       | `conformance-wasm-pack-roundtrip`                                                               | RFC 0008 — invokes `vendor.openwop.rust-hello.greet` (loaded WASM pack); exercises required exports + at least one import                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | `completed`                                                                         | ≤ 10s                        |
| WASM Pack Memory-Cap Breach               | `conformance-wasm-pack-memory-cap-breach`                                                       | RFC 0008 §K — invokes the deliberately-misbehaving `vendor.openwop.misbehaving.memory-bomb` pack (allocates 1 GiB beyond the host's `memoryPagesMax`). Host MUST emit `cap.breached` with `kind: "wasm-memory"` and drive the run to terminal `failed`. Misbehaving pack lives at `openwop-examples:examples/packs/rust-misbehaving-memory/` (repo-qualified per the 2026-06 monorepo split — the `openwop-examples` sibling repo) and is fixture-only (NOT signed for registry publication).                                                                                                                                                             | `failed` (with `cap.breached`)                                                      | ≤ 10s                        |
| WASM Pack ABI Mismatch | `conformance-wasm-pack-abi-mismatch` | node-pack-runtimes.md §WASM — invokes `vendor.openwop.misbehaving.abi-bomb`, whose module reports `openwop_abi_version()` 999. Advertising the fixture says the operator offered `fixtures/wasm-packs/misbehaving-abi/` to the loader; a conforming host rejected it at load, so `loadedPacks` (when advertised) omits it and the node never runs. Fixture-only (NOT signed for registry publication). | refused at creation (4xx), or `failed` / `cancelled` without `node.completed` for `abi` | ≤ 10s |
| Configurable Schema                       | `conformance-configurable-schema`                                                               | Track 13 — workflow declares `configurableSchema` (`additionalProperties: false`, `recursionLimit: integer ≥ 1`). Suite verifies `GET /workflows/{id}` surfaces the schema AND `POST /runs` with a mismatched `configurable` returns `validation_error`.                                                                                                                                                                                                                                                                                                                                                                                            | `completed` (with accepted overlay)                                                 | ≤ 5s                         |
| Smoke — BYOK Roundtrip                    | `openwop-smoke-byok-roundtrip`                                                                  | End-to-end BYOK secret-resolution smoke. Single `conformance.secret.echo` node fetches the host-provisioned canary secret `openwop-conformance-canary-secret`, emits SHA-256 hex + byte length to variables — never the raw value. Spec: `run-options.md` §"Credential references" + `auth.md` §"Secret resolution" + `observability.md` §"Redaction".                                                                                                                                                                                                                                                                                                    | `completed`                                                                         | ≤ 10s                        |
| Secrets — Run Witness | `openwop-secrets-run-witness` | RFC 0229 §C — one `core.secret.witness` node. The client supplies a value with the run (`runSecrets`, a `run:` ref) and its SHA-256 as an input; the node outputs only `{ matched }`. It can confirm only a value the caller already holds, so it is safe to advertise in production. Advertised by every host that advertises `secrets.runSecrets`. | `completed` (`matched: true` or `false`); `failed` (`credential_forbidden` / `credential_not_found`) on the scope legs | ≤ 10s |
| Secret — resolve then fail | `conformance-secret-resolve-then-fail` | `host-services.md` §`secrets` — resolves the byok canary exactly as `openwop-smoke-byok-roundtrip`, then `core.fail` fails the run; the canary MUST appear on no surface of the failed run | `failed` | ≤ 10s |
| Queue — publish | `conformance-queue-publish` | `host-services.md` §`queueBus` — `conformance.queue.probe` publishes `inputs.message` on `inputs.topic` under the run's tenant | `completed` | ≤ 10s |
| Queue — consume | `conformance-queue-consume` | `host-services.md` §`queueBus` — `conformance.queue.probe` consumes `inputs.topic` under the run's tenant for `config.waitMs`, acks, outputs `consumed` | `completed` | ≤ 10s |
| Tool — scope probe | `conformance-tool-scope-probe` | `host-services.md` §`toolHooks` — `core.conformance.scoped-tool` calls the tool `conformance.scope-probe` (which POSTs to `inputs.url`) as the run's principal, with `requiredScopes: [inputs.requiredScope]` | `completed` (no scope) / `failed` `forbidden` (lacked or unevaluable scope) | ≤ 15s |
| Smoke — Cost Emit (G6 allowlist)          | `openwop-smoke-cost-emit`                                                                       | End-to-end cost-attribute allowlist smoke (G6 / O4). Single `conformance.cost.emit` node configured with a mix of allowlisted `openwop.cost.*` attributes + one non-allowlisted key + one credential-shaped canary under a non-allowlisted name. Scenario reads the live OTel span (when `OPENWOP_OTEL_COLLECTOR=true`) and asserts the cost-namespace attrs ⊆ `OPENWOP_COST_ATTRIBUTE_NAMES` AND that no canary plaintext leaks. Pairs with the `cost-attribution-allowlist-redaction` SECURITY invariant. Spec: `observability.md §"Cost attribution attributes"`.                                                                                      | `completed`                                                                         | ≤ 10s                        |
| Model Capability Insufficient             | `conformance-model-capability-insufficient`                                                     | RFC 0031 §B step 4 + §D — single `conformance.modelCapability.insufficient` node whose NodeModule declares `requiredModelCapabilities: ['nonexistent-capability-9b3f']`. Executor's gate MUST refuse at dispatch with `error.code = "capability_not_provided"` and emit `model.capability.insufficient` BEFORE `node.failed`. Capability-gated on `capabilities.modelCapabilities.supported: true`.                                                                                                                                                                                                                                                       | `failed` (`error.code='capability_not_provided'`)                                   | ≤ 5s                         |
| Envelope Retry Attempted                  | `conformance-envelope-retry-attempted`                                                          | RFC 0032 §B.1 — single `core.ai.structuredOutput` node calls the conformance mock provider with a pre-seeded `MockProgram[]` (POSTed to `/v1/host/sample/test/mock-ai/program` by nodeId BEFORE run start). Attempt 1 returns invalid JSON; attempt 2 returns a valid envelope. Host's `dispatchStructured()` retry loop MUST emit exactly one `envelope.retry.attempted` event between the two attempts. Pairs with `envelope-retry-attempted.test.ts`. Capability-gated on `capabilities.envelopes.reliability.supported: true` AND `capabilities.testing.mockProviders` advertised.                                                                    | `completed`                                                                         | ≤ 10s                        |
| Envelope Retry Exhausted                  | `conformance-envelope-retry-exhausted`                                                          | RFC 0032 §B.2 + RFC 0033 §C — single `core.ai.structuredOutput` node against the mock provider with a program returning invalid JSON on EVERY attempt. Host MUST exhaust its retry budget and emit exactly one `envelope.retry.exhausted` BEFORE `node.failed`. RunSnapshot.error.code MUST be `envelope_payload_invalid` (schema-violation-exhaustion per RFC 0033 §C).                                                                                                                                                                                                                                                                                  | `failed` (`error.code='envelope_payload_invalid'`)                                  | ≤ 10s                        |
| Envelope Truncated                        | `conformance-envelope-truncated`                                                                | RFC 0032 §B.4 + RFC 0033 §B — single `core.ai.structuredOutput` node against the mock provider with a 2-entry program: attempt 1 returns `stopReason: 'max_tokens'`; attempt 2 returns a valid envelope. Host MUST emit exactly one `envelope.truncated` event and retry with `maxTokens` strictly greater than the initial budget per `truncationBudgetMultiplier`.                                                                                                                                                                                                                                                                                      | `completed` (after truncation-retry succeeds)                                       | ≤ 10s                        |
| Envelope Truncation Cap Exhaustion        | `conformance-envelope-truncation-cap-exhaustion`                                                | RFC 0033 §B + §F DoS-bound assertion — mock provider returns `stopReason: 'max_tokens'` on EVERY attempt. Host MUST emit `envelope.retry.exhausted { finalReason: 'truncation' }`, fail with `error.code: 'envelope_truncation_unrecoverable'`, AND bound the total LLM call count to the advertised `maxRetryAttempts` (no infinite-budget-doubling loop).                                                                                                                                                                                                                                                                                               | `failed` (`error.code='envelope_truncation_unrecoverable'`)                         | ≤ 10s                        |
| Envelope Refusal                          | `conformance-envelope-refusal`                                                                  | RFC 0032 §B.3 + RFC 0033 §D + §F end-to-end refusal — mock provider returns `stopReason: 'safety'` with `refusalText`. Host MUST emit exactly one `envelope.refusal` event, NOT retry (RFC 0033 §D), fail with `error.code: 'envelope_refused_by_provider'`, AND keep refusalText off `RunSnapshot.error.message` (SECURITY invariant `envelope-refusal-no-prompt-leak`).                                                                                                                                                                                                                                                                                 | `failed` (`error.code='envelope_refused_by_provider'`)                              | ≤ 10s                        |
| Envelope Recovery Applied                 | `conformance-envelope-recovery-applied`                                                         | RFC 0032 §B.6 lenient-parse — mock returns a markdown-fenced JSON envelope (`json\\n...\\n`). Host's `dispatchStructured()` lenient-parse fallback (`tryLenientParse()`) strips the fence, emits exactly one `envelope.recovery.applied` with `path: 'markdown-fence'`, and accepts the parsed value WITHOUT counting against the retry budget per RFC 0033 §D.                                                                                                                                                                                                                                                                                           | `completed`                                                                         | ≤ 10s                        |
| Envelope NL-to-Format Engaged             | `conformance-envelope-nl-to-format-engaged`                                                     | RFC 0032 §B.5 NL-to-Format fallback — mock returns natural-language prose on the first 3 attempts (exhausting the retry budget); the host detects the NL shape after exhaustion, emits exactly one `envelope.nlToFormat.engaged { originalEnvelopeType, fallbackCalls: 1 }`, then fires ONE additional dispatch with a corrective coercion fragment. The 4th program entry returns valid JSON; the schema validates; the run terminates `completed`.                                                                                                                                                                                                      | `completed`                                                                         | ≤ 10s                        |
| Phase 4 Replay Divergence                 | `conformance-phase4-replay-divergence`                                                          | RFC 0041 §B — single `core.ai.structuredOutput` node against mock provider. Conformance scenario pre-seeds a 2-entry program via the existing mock-AI program seam: entry [0] returns a valid envelope (original run consumes); entry [1] returns `stopReason: 'safety'` + `refusalText` (`:fork mode: replay` consumes). Phase 4 hosts advertising `multiAgent.executionModel.replayDeterminism.refusalDivergenceEmission: true` MUST emit `replay.divergedAtRefusal` + fail replay with `error.code: 'replay_diverged_at_refusal'`. Silent substitution is non-conformant. Pairs with `replay-divergence-at-refusal.test.ts`.                           | original: `completed`; replay: `failed` (`error.code='replay_diverged_at_refusal'`) | ≤ 10s                        |
| Phase 4 Nondeterministic Tool             | `conformance-phase4-nondet-tool`                                                                | RFC 0041 §C — two-node workflow (`core.noop` proxied as a nondeterministic tool → `core.ai.structuredOutput`). Used by `replay-observable-sequence-determinism.test.ts` to verify that across original + replay runs, the observable `RunEventDoc` sequence prefix is identical up to and including the nondeterministic-tool node's `node.completed` event. The host's replay path MUST replay the original event log entries (rather than re-executing the tool) for nodes whose `core.tool.*` config carries `nondeterministic: true`. Phase 4 hosts advertising `multiAgent.executionModel.replayDeterminism.supported: true` honor this contract.    | original + replay: `completed`; observable prefixes equal up to the nondet boundary | ≤ 10s                        |

The `messages`-mode stream fixture (AI token streaming) is covered by the deterministic mock-provider surface (`spec/v1/run-options.md` at v1; `testing.mockProviders` in [`spec/v2/core/runs.md`](../spec/v2/core/runs.md) at v2). Hosts that do not advertise `Capabilities.testing.mockProviders` skip-equivalent on those scenarios.

---

## Per-fixture contracts

### `conformance-nondeterminism`

- **Purpose**: verify RFC 0237 §B — a value drawn from a source the host lists in `nondeterminismPolicy.sources` is recorded where it is read, and a `replay` fork reproduces it.
- **Shape**: one node, `draw` (`core.conformance.nondeterminism`).
- **`core.conformance.nondeterminism` is a conformance-RESERVED typeId** (same pattern as `core.conformance.side-effect`): a host listing `sources` maps it to a node that, for each listed source, draws one value and writes it to the run's outputs under the source's name: `clock` an RFC 3339 time, `random` and `id` the drawn value as a string, `env` a configuration value of the host's choosing, an `x-*` source a string.
- **Expected behavior**: the run reaches `completed`, and `run.completed.outputs` carries one string per listed source. A `replay` fork with `fromSeq: 0` reaches `completed` with byte-equal outputs for every listed source.
- **Advertise only if** the host lists `nondeterminismPolicy.sources` and records the drawn values. Consumed by `v2-nondeterminism-sources`.

### `conformance-purpose-relay`

- **Purpose**: witness `security-defaults.md` §Onward hops through normative operations: the label arrives on a real carrier (an inbound A2A message's `metadata.openwop.permittedPurposes`) and leaves on a real onward hop. No seam.
- **Shape**: one node, `relay` (`core.conformance.a2a-invoke`, the reserved typeId `conformance-a2a-task-roundtrip` uses), with `config.forward: "inbound-message"`: it sends the text parts of the A2A message that started the run, unchanged, to the A2A peer the operator configured (the suite's fake peer, `OPENWOP_A2A_FAKE_PEER=true`).
- **Routing**: the host routes this workflow as the only skill (`skills[].id` = `conformance-purpose-relay`) of one agent in the caller's `GET /agents` inventory, reached through that agent's `a2aTenant` (`interop.md` §Per-agent cards). It is never a skill of the host card, which keeps `conformance-approval` as its one skill.
- **Expected behavior**: an inbound `SendMessage` to that agent starts one run. With no label, or a non-empty one, the peer receives one `SendMessage` whose text parts equal the inbound ones and, when labelled, whose `metadata.openwop.permittedPurposes` is a subset of the received label. With `[]`, the peer receives nothing; the run's terminal status is the host's.
- **Advertise only if** the host advertises `purposePropagation` with an onward hop, the `a2a-1.0` profile and `a2a.agentCards`, and its A2A client re-emits labels. Consumed by `v2-purpose-propagation-onward`.

### `conformance-noop`

- **Purpose**: cheapest run-lifecycle test. Used by `runs-lifecycle.test.ts` (v1) and `v2-created-run-readable.test.ts` (v2), and by most run-surface scenarios, to verify create, read and the terminal event end-to-end.
- **Inputs**: none.
- **Expected events** (in order, `updates` mode):
  1. `run.started`
  2. `node.completed` (single node, typeId `core.noop`)
  3. `run.completed`
- **Terminal status**: `completed`.
- **Duration bound**: server MUST reach terminal state within 5s of accepting the run.

### `conformance-identity`

- **Purpose**: verify input → output passthrough.
- **Inputs**:
  - `payload` (object, required) — arbitrary JSON.
- **Expected behavior**: terminal `RunSnapshot.variables.payload` MUST deep-equal the input `payload`.
- **Terminal status**: `completed`.

### `conformance-delay`

- **Purpose**: verify the engine handles in-flight runs (status transitions over time, SSE keep-alives, poll fallback).
- **Inputs**:
  - `delayMs` (integer, required, 0 ≤ value ≤ 30000) — server MUST sleep for this duration before completing.
- **Expected behavior**: `GET /runs/{runId}` MUST return `status: "running"` while the delay is in flight; `status: "completed"` after.
- **Terminal status**: `completed`.

### `conformance-failure`

- **Purpose**: verify the failure path (error event shape, terminal `failed` state).
- **Inputs**: none.
- **Expected events**:
  1. `run.started`
  2. `node.failed`
  3. `run.failed`
- **Terminal `RunSnapshot.error`**: MUST be a `{code, message}` object with both fields as strings.
- **Terminal status**: `failed`.

### `conformance-approval`

- **Purpose**: verify HITL approval interrupt + resume.
- **Inputs**: none.
- **Behavior**:
  1. Run starts and reaches an `approvalGate` node that calls `ctx.interrupt({kind: 'approval', ...})`.
  2. Server emits `interrupt.requested` (and SHOULD also emit `approval.requested` for back-compat).
  3. Run status MUST be `waiting-approval`.
  4. After the client POSTs `{action: 'accept'}` to `/runs/{runId}/interrupts/{nodeId}` (`resolveInterruptByRun`), server emits `approval.received` and resumes.
  5. Run reaches `completed`.
- **Terminal status (after accept)**: `completed`.
- **Terminal status (after reject, major 2)**: `failed`, with `error.code` `approval_rejected` on the snapshot and on `run.failed`, and `failedNodeId: "gate"`. The fixture has no edges, so nothing routes the failure (`spec/v2/core/interrupt.md` §Rejection, RFC 0223; `v2-approval-reject-disposition.test.ts`).
- **Resolve schema**: `{action: "accept" | "reject"}`. Server MUST reject any other shape with 400.

### `conformance-approval-refine`

- **Purpose**: verify a `refine` resolution round-trips its action and structured feedback (RFC 0183 §A.1/§A.2).
- **Inputs**: none.
- **Behavior**:
  1. Run starts and reaches an `approvalGate` offering `accept | reject | refine`.
  2. Run status MUST be `waiting-approval`.
  3. Client POSTs `{action: 'refine', refineFeedback: {scope: 'whole', ...}}` to the interrupt.
  4. The resolved event payload MUST carry `action: 'refine'` and the `refineFeedback` supplied.
  5. A `refine` resolution supplying no `refineFeedback` MUST be refused.
- **Why it is separate from `conformance-approval`**: adding `refine` to that fixture's `actions` would change a
  registered workflow definition every host already serves, forcing a re-registration for a test-only widening.
  A new id costs one catalog row and no host churn.

### `conformance-approval-edit-accept`

- **Purpose**: verify an `edit-accept` resolution round-trips its action and the edited artifact (RFC 0183 §A.2, the arm `conformance-approval-refine` does not reach).
- **Inputs**: none.
- **Behavior**:
  1. Run starts and reaches an `approvalGate` offering `accept | reject | edit-accept`.
  2. Run status MUST be `waiting-approval`.
  3. Client POSTs `{action: 'edit-accept', editedArtifactData: {...}}` to the interrupt.
  4. The resolved event payload MUST carry `action: 'edit-accept'` and the `editedArtifactData` supplied.
  5. An `edit-accept` resolution supplying no `editedArtifactData` MUST be refused.
- **Why it is separate**: same reason as `conformance-approval-refine` — widening a registered fixture's `actions` forces every host to re-register a test-only change.

### `conformance-approval-reject-routed`

- **Purpose**: witness that a rejected approval gate is a failed source a workflow can route (RFC 0223 §A, gap G1; `spec/v2/core/interrupt.md` §Rejection).
- **Inputs**: none.
- **Behavior**:
  1. Run starts and reaches the `gate` (`core.approvalGate`, actions `accept | reject`).
  2. Run status MUST be `waiting-approval`.
  3. Client POSTs `{action: 'reject'}` to the interrupt.
  4. `gate` MUST emit `node.failed` with `error.code` `approval_rejected` and `retryable: false`.
  5. `on-reject` (incoming edge `triggerRule: any_failed`) MUST run to `node.completed`.
  6. `on-accept` (incoming edge `triggerRule: all_success`) MUST NOT run: no `node.started` or `node.completed` for it. A host MAY record `node.skipped`; the spec does not require it.
  7. Run reaches `completed`.
- **Terminal status (after reject)**: `completed`.
- **Why it is separate from `conformance-approval`**: that fixture has no edges, and giving it some would force every host to re-register a registered definition.

### `conformance-error-route-only`

- **Purpose**: witness RFC 0257 on a graph with no edge condition (`run-event-payloads.schema.json` `$defs/runCompleted.skippedTerminals`).
- **Inputs**: none.
- **Behavior**:
  1. `start` (`core.noop`) MUST run to `node.completed`.
  2. `on-fail` (incoming edge `triggerRule: any_failed`) MUST NOT run. It is the only terminal.
  3. The run MUST end `run.completed` with `skippedTerminals` `["on-fail"]`, and the log MUST NOT carry `run.failed`.
- **Terminal status**: `completed`.

### `conformance-all-terminals-skipped`

- **Purpose**: witness RFC 0257 on a declining edge condition, with a positive control.
- **Inputs**: `payload` (object, required) — `{ok: boolean}`.
- **Behavior**:
  1. `check` (`core.identity`) echoes `payload`; its `node.completed` `outputs` is `{payload}`.
  2. The edge to `act` carries `{type: "truthy", left: "payload.ok"}`, resolved as a dot path into `check`'s `outputs`.
  3. With `{ok: false}`, `act` MUST NOT run and the run MUST end `run.completed` with `skippedTerminals` `["act"]`.
  4. With `{ok: true}`, `act` MUST run and the run MUST end `run.completed` with no `skippedTerminals`.
- **Terminal status**: `completed` on both inputs.

### `conformance-loopback-refine`

- **Tagged** `v2-only`: `fixtures-valid` validates it against `schemas/v2/workflow-definition.schema.json`, because the frozen v1 wire cannot carry `loopback`.
- **Purpose**: witness RFC 0258 §§C–D: the re-arm, the round history and withdrawal on exhaustion.
- **Inputs**: none.
- **Behavior**:
  1. `draft` (`core.identity`) echoes its inputs. Its only input is the loopback's `historyInput` port `rounds`, so its `node.completed` `outputs` is `{rounds: [...]}`: `[]` on the first visit, then one `{round, outputs, refineFeedback}` entry per round, oldest first.
  2. `gate` (`core.approvalGate`, actions accept/reject/refine) suspends. Each request's `ApprovalData.loopback` reads `{round, maxIterations: 2, exhausted}`.
  3. A `refine` with `refineFeedback` completes `gate` with the marker `loopback {edgeId: "again", targetNodeId: "draft", round, rearmed: ["draft", "gate"]}`; `draft` runs again and `gate` is asked again under a new key. `apply` MUST NOT start.
  4. After two refines, the third request omits `refine`, and a `refine` resume answers `400 validation_error` with the run still `waiting-approval`.
  5. `accept` completes `gate`; `apply` runs once.
- **Terminal status**: `completed`.
- **Requires**: the `loopback` family with `maxIterations >= 2`.

### `conformance-loopback-refine-fail`

- **Tagged** `v2-only`: `fixtures-valid` validates it against `schemas/v2/workflow-definition.schema.json`, because the frozen v1 wire cannot carry `loopback`.
- **Purpose**: witness RFC 0258 §D `onExhausted: fail`.
- **Inputs**: none.
- **Behavior**: the same graph with `maxIterations: 1` and `onExhausted: "fail"`. The first refine loops. A refine on the exhausted second visit emits `workflow.loopback-limit {nodeId: "gate", iterations: 1, limit: 1}`, then `cap.breached {kind: "loopback-iterations", limit: 1, observed: 2}`, then `run.failed` with `loop_limit_exceeded` and `failedNodeId: "gate"`.
- **Terminal status**: `failed`.
- **Requires**: the `loopback` family.

### `conformance-subworkflow-skip-parent`

- **Purpose**: witness RFC 0257 §B (`spec/v2/core/execution.md` §`subWorkflow`, Output).
- **Inputs**: none. **Requires** `conformance-error-route-only` registered as the child.
- **Behavior**:
  1. `subwf-call` (`core.subWorkflow`, `onChildFailure: fail-parent`) dispatches the child, which ends `run.completed` with `skippedTerminals` `["on-fail"]`.
  2. `subwf-call` MUST emit `node.completed` with `outputs.childStatus` `"completed"` and `outputs.childSkippedTerminals` `["on-fail"]`.
  3. `parent-end` runs, and the parent ends `run.completed`.
- **Terminal status**: `completed`.

### `conformance-approval-timeout`

- **Purpose**: witness the timeout disposition (RFC 0223 §A, gap G2).
- **Inputs**: none.
- **Behavior**:
  1. Run starts and reaches the `gate` (`core.approvalGate`, `config.timeoutMs: 1500`, no `onTimeout`). The host carries the node's `timeoutMs` onto the interrupt payload.
  2. Run status MUST be `waiting-approval`.
  3. Nobody resolves it. After the deadline, the host MUST resolve the gate itself: `interrupt.resolved` with `action: "timeout"`, `decision: "rejected"`, `reason: "timeout"`.
  4. `gate` MUST emit `node.failed` with `error.code` `approval_rejected`, and `run.failed` MUST carry `approval_rejected` with `failedNodeId: "gate"`.
- **Terminal status**: `failed`.
- **Timing**: the suite waits up to 20 s (scaled) for the terminal state; a host's timer granularity is its own.

### `conformance-approval-timeout-approve`

- **Purpose**: witness that a timeout never grants a gate, whatever `onTimeout` holds (`spec/v2/core/interrupt.md` §Rejection; RFC 0223 §C as corrected by openwop#1696).
- **Inputs**: none.
- **Behavior**: as `conformance-approval-timeout`, with `config.onTimeout: "approve"`. After the deadline, the host MUST resolve the gate rejected (`action: "timeout"`, `decision: "rejected"`, `reason: "timeout"`), `gate` MUST fail with `approval_rejected`, and the run MUST NOT complete.
- **Terminal status**: `failed`.
- **Why it is separate**: `conformance-approval-timeout` witnesses the absent case; this one witnesses the value that used to read as permission to fail open.

### `conformance-approval-reject-loopback`

- **Purpose**: witness that `key` is per visit (`spec/v2/core/interrupt.md` §Re-entry and resume values, openwop#1697).
- **Inputs**: none.
- **Graph**: `start` (`core.noop`) → `gate` (`any_success`); `gate` → `revise` (`core.noop`, `any_failed`); `revise` → `gate` (`any_success`). The loop is bounded by the scenario (a single reject; cancel plus fail-closed), not by the host. The scenario creates the run with `configurable: { version: 1, run: { recursionLimit: 20 } }` as a runaway guard (`runs.md` §run section). `settings.maxLoopbackIterations: 2` stays in the JSON as authoring metadata; the scenario does not depend on it (openwop#1748).
- **Behavior**:
  1. Run reaches `gate` and MUST be `waiting-approval`.
  2. Client POSTs `{action: 'reject'}`. `gate` fails with `approval_rejected`, and `revise` runs.
  3. `gate` runs again. The host MUST raise a second `interrupt.requested` for `gate` with a different `key`, and the run MUST be `waiting-approval` again.
  4. The first rejection MUST NOT be replayed into the second visit: only one `interrupt.resolved` is on the log.
- **Terminal status**: none reached by the suite, which cancels the run.
- **Advertise only if** the host runs cycles. A host that does not MUST NOT advertise the fixture, and the row is `inapplicable`.

### `conformance-clarification`

- **Purpose**: verify HITL clarification interrupt + resume.
- **Inputs**: none.
- **Behavior**:
  1. Run starts and reaches a `clarificationGate` node.
  2. Server emits `clarification.requested` carrying `questions: [{id: "q1", question: "What is your favorite color?"}]`.
  3. After client POSTs `{answers: [{id: "q1", answer: "blue"}]}`, server emits `clarification.resolved`.
  4. Run reaches `completed`.
- **Terminal status (after resolve)**: `completed`.

### `conformance-multi-node`

- **Purpose**: verify multi-node DAG ordering + per-node events.
- **Inputs**: none.
- **Topology**: three nodes A → B → C, all `core.noop`.
- **Expected behavior**: `node.completed` events MUST arrive in the order A, B, C (assertable via `event.sequence` ordering).
- **Terminal status**: `completed`.

### `conformance-idempotent`

- **Purpose**: verify `Idempotency-Key` cache (rest-endpoints.md §6 + `idempotency.md`).
- **Inputs**:
  - `nonce` (string, required) — caller-supplied; server MUST NOT use this for any side effect, only for de-duplication semantics tests.
- **Expected behavior**:
  - `POST /runs` with the same `Idempotency-Key` and same body twice → second response MUST replay the first (`openwop-Idempotent-Replay: true` header) and MUST NOT create a second run.
  - Same `Idempotency-Key` with a different body → 409.
- **v2**: `v2-production-profile` replays one key across five retries (conformance.md §Production profile); each retry MUST return the first response's status and runId with `OpenWOP-Idempotent-Replay: true`.
- **Terminal status**: `completed`.

### `conformance-cancellable`

- **Purpose**: verify cancellation mid-run.
- **Inputs**:
  - `delayMs` (integer, required, 1 ≤ value ≤ 60000) — wait long enough for the conformance test to issue cancel.
- **Expected behavior**:
  1. Run reaches `running`.
  2. Client posts `POST /runs/{runId}/cancel` (`cancelRun`).
  3. Server emits `run.cancelled` within 5s.
  4. Subsequent `GET /runs/{runId}` MUST return `status: "cancelled"`.

### `conformance-replay-ordinal-loop`

- **Purpose**: witness that a replay fork keys a side-effecting node's recorded outcome on `(sourceRunId, nodeId, n)`, where `n` is one more than the node's recorded terminals (`node.completed`, `node.failed`) before this execution (`spec/v2/core/replay.md` §Suppression rule 2, openwop#1718, re-corrected by openwop#1769).
- **Shape**: `start` (`core.noop`) → `effect` (`core.conformance.side-effect`, `any_success`) → `wait` (`core.conformance.hold`) → `effect` (`any_success`), so `effect` executes twice. The loop is bounded by the scenario (a single reject; cancel plus fail-closed), not by the host. The scenario creates the run with `configurable: { version: 1, run: { recursionLimit: 20 } }` as a runaway guard (`runs.md` §run section). `settings.maxLoopbackIterations: 2` stays in the JSON as authoring metadata; the scenario does not depend on it (openwop#1748).
- **Inputs**: `delayMs` (integer, default 3000), long enough to cancel inside `wait`.
- **Expected behavior**:
  1. The source run completes `effect`'s first execution. The client cancels it inside `wait`, before the second execution.
  2. The client forks `mode: "replay"` at `effect`'s first `node.started`.
  3. In the fork, execution 1 (n = 1) resolves from the recorded outcome. Execution 2 (n = 2) has none, so it MUST fail closed with `replay_source_missing` and MUST NOT complete.
- **Advertise only if** the host runs cycles and maps `core.conformance.side-effect` to a side-effecting node (see `conformance-replay-side-effect`).

### `conformance-replay-side-effect`

- **Purpose**: verify RFC 0140 — a `mode:"replay"` fork MUST NOT re-perform a side-effecting node's effect.
- **Shape**: `core.conformance.hold` (`wait`) → `core.conformance.side-effect` (`effect`). *(Corrected 2026-09-29, openwop#1769: `wait` was `core.delay`, which the registry's flow pack declares `role: "side-effect"`; a host honouring that floor resolved `wait` from the cancelled source and failed it with `replay_source_missing` before `effect` was reached.)*
- **`core.conformance.side-effect` is a conformance-RESERVED typeId** (same pattern as `core.conformance.mock-agent`): a host advertising `replay.sideEffectSuppression: "recorded-outcome"` MUST map it to a node its replay classifier treats as side-effecting. The node's actual effect is irrelevant to the assertion — what matters is that the host would refuse to perform it during a replay. Hosts that do not advertise the capability need not supply this fixture; the scenario skips.
- **Inputs**:
  - `delayMs` (integer, required, 1 ≤ value ≤ 60000) — long enough for the test to cancel before `effect` runs.
- **Expected behavior**:
  1. Run reaches `running` inside the delay.
  2. Client cancels; `effect` therefore records NO terminal outcome.
  3. Client forks `mode: "replay"`.
  4. The fork MUST NOT emit `node.completed` for `effect` (completing it means the effect was performed).
  5. The fork MUST emit `node.failed` for `effect` with `error.code: "replay_source_missing"` (`replay.md` §"Side-effect suppression in replay" requirement 3).
- **Why the fail-closed path**: a node replayed from a *recorded* outcome is indistinguishable in the event log from one that re-fired and recorded the same thing. A node with NO recorded outcome is not — a non-suppressing host completes it, a suppressing host cannot. That asymmetry is what lets this scenario run with no operator-side effect instrumentation.
- **Terminal status**: `cancelled`.

### `conformance-capability-missing`

- **Purpose**: verify runtime-capability dispatch refusal — when a node declares `requires: ['<unsupported>']`, the engine MUST refuse to call its executor and terminate the run with the structured error.
- **Inputs**: none.
- **Topology**: single `conformance.requiresMissing` node. The fixture node declares `requires: ['conformance.never-provided']` — a sentinel capability id reserved by spec; production hosts MUST NOT register a provider for it.
- **Expected behavior**:
  1. Run starts and the engine reaches the single node.
  2. Pre-dispatch capability check fails because no host provider satisfies `conformance.never-provided`.
  3. Server emits `node.failed` with the underlying error, then `run.failed`.
  4. Run reaches terminal `failed`.
- **Terminal `RunSnapshot.error`**: `error.code === 'capability_not_provided'`. `error.message` MUST name the missing capability id (`conformance.never-provided`) verbatim so operators can act without grepping logs.
- **Terminal status**: `failed`.
- **Server prerequisites**: the host MUST have registered the `conformance.requiresMissing` NodeModule before seeding the fixture. Hosts that don't register this fixture node MAY mark this scenario optional in their conformance manifest.

---

### `conformance-dispatch-loop`

- **Purpose**: verify the `core.dispatch` loop mechanism (Phase 6 / RFC 0007). Tests that `runOrchestrator.decided` events correctly trigger delegation to child runs and loop termination.
- **Topology**: two nodes: `core.orchestrator.supervisor` and `core.dispatch`, looping back to each other.
- **Inputs**: none.
- **Conformance test driver**:
  1. POST `/runs` with `{workflowId: "conformance-dispatch-loop"}`.
  2. The orchestrator node must emit `runOrchestrator.decided` with `next-worker` then `terminate`.
  3. Poll until terminal.
  4. **Assert** terminal status is `completed`.
  5. **Assert** event log contains `next-worker` and `terminate` decisions.
- **Terminal status**: `completed`.
- **Server prerequisites**: The host MUST advertise `capabilities.agents.dispatch: true`. Since the test does not mock the orchestrator prompt logic, the host's `core.orchestrator.supervisor` implementation (or fixture override) must deterministically emit a `next-worker` followed by `terminate`.

---


### `conformance-dispatch-fanout-waves`

- **Purpose**: observe the RFC 0243 §A.3 breadth rule: the effective concurrency is `min(config.maxConcurrency, maxFanOut)`, children beyond it run in waves, and none is dropped (`spec/v2/facets/agents.schema.json` §fanOut).
- **Topology**: `core.orchestrator.supervisor` ⇄ `core.dispatch`. The supervisor's `config.mockDispatchPlan` is `next-worker` with `nextWorkerIds` three times `conformance-delay`, then `terminate`. The dispatch node is `{ workerDispatchModel: "child-run", fanOutPolicy: "parallel", maxConcurrency: 2, joinPolicy: { mode: "wait-all", onChildFailure: "collect" } }`.
- **Inputs**: none. Each child sleeps its default `delayMs` (1000).
- **Conformance test driver**:
  1. Skip unless `agents.dispatch` is `true`, `agents.fanOut` lists `wait-all` and `collect`, and discovery `fixtures` lists this fixture and `conformance-delay`.
  2. POST `/runs` with `{workflowId: "conformance-dispatch-fanout-waves"}`; poll until terminal.
  3. **Assert** the run completed; one `dispatch.fanned-out` with `childCount` 3 and any `maxConcurrency` at most `min(2, maxFanOut)`; one `dispatch.joined` with `completedCount` 3, `failedCount` 0 and a `mergeOrder` of 3.
  4. Read each child (`node.dispatched`, else `mergeOrder`). **Assert** three children, each `completed`, and that no more than `min(2, maxFanOut)` of their `startedAt`..`completedAt` windows overlap by more than 100 ms.
- **Terminal status**: `completed`.
- **Server prerequisites**: the supervisor emits the `mockDispatchPlan` verbatim, as for `conformance-dispatch-cross-worker-handoff`.

---

### `conformance-dispatch-per-item`

- **Purpose**: observe the RFC 0243 §A.4 gate on `nextWorkerInputs`: honored at `agents.fanOut.perItemInput: true`, failed closed otherwise.
- **Topology**: `core.orchestrator.supervisor` ⇄ `core.dispatch` (`fanOutPolicy: "sequential"`). The `mockDispatchPlan` is `next-worker` with `nextWorkerIds` twice `conformance-dispatch-input-mapping-child` and `nextWorkerInputs` `[{childGreeting: "item-a"}, {childGreeting: "item-b"}]`, then `terminate`.
- **Inputs**: none.
- **Conformance test driver**:
  1. Skip unless `agents.dispatch` is `true` and discovery `fixtures` lists this fixture and `conformance-dispatch-input-mapping-child`.
  2. POST `/runs`; poll until terminal; read each child found by `node.dispatched`.
  3. At `perItemInput: true`, **assert** the run completed, two children were dispatched, and their `inputs.childGreeting` are `item-a` and `item-b`.
  4. Otherwise, **assert** the dispatch node's `node.failed` carries `error.code: "validation_error"`, no child was dispatched, and the run ended `failed`. A `400 validation_error` at `createRun` also satisfies this step.
- **Terminal status**: `completed` at `perItemInput: true`; otherwise `failed`.
- **Server prerequisites**: as `conformance-dispatch-fanout-waves`.

---

### `conformance-dispatch-per-item-mismatch`

- **Purpose**: observe the length rule on `nextWorkerInputs` (`orchestrator-decision.schema.json`): a length that differs from `nextWorkerIds` fails the dispatch node with `validation_error` and dispatches no child.
- **Topology**: as `conformance-dispatch-per-item`, with one item for two children.
- **Inputs**: none.
- **Conformance test driver**: steps 1, 2 and 4 of `conformance-dispatch-per-item`, on every dispatch host.
- **Terminal status**: `failed`.
- **Server prerequisites**: as `conformance-dispatch-fanout-waves`.

---

### `conformance-dispatch-fanout-race`

- **Purpose**: observe the RFC 0243 §A.2 refusal of a parallel fan-out the host does not admit (`spec/v2/facets/agents.schema.json` §fanOut).
- **Topology**: two nodes, `core.orchestrator.supervisor` then `core.dispatch` with `{ workerDispatchModel: "child-run", fanOutPolicy: "parallel", joinPolicy: { mode: "race", onChildFailure: "collect" } }`.
- **Inputs**: none.
- **Conformance test driver**:
  1. Read discovery. Skip unless `agents.dispatch` is `true` and the host does not admit a `race` join with `collect`.
  2. Skip unless the host lists the fixture in discovery `fixtures`. `GET /workflows/conformance-dispatch-fanout-race`; a `404` is `inapplicable` (the host refused it at load).
  3. POST `/runs` with `{workflowId: "conformance-dispatch-fanout-race"}`.
  4. **Assert** `400`, `error: "validation_error"`, and `details.requiredCapability` naming the missing seat (`agents.fanOut`, `agents.fanOut.joinModes` or `agents.fanOut.onChildFailureModes`).
- **Terminal status**: none; no run is created.
- **Server prerequisites**: a host advertising `agents.dispatch: true`. A host that admits the dispatch need not seed it.

---


### `conformance-budget-tool-calls`

- **Purpose**: spend a run budget unaided, so `budget` can be witnessed without a model or a seam (`v2-budget-enforcement`, `v2-budget-accounting`).
- **Shape**: one `core.conformance.mock-agent` node with three `mockToolCalls`. Each call counts once against the `toolCalls` dimension.
- **Inputs**: none.
- **Expected behavior**: created with `configurable.budget = { maxToolCalls: 2, thresholdPercent: 50, onExhaustion: "fail" }`, the run emits `budget.reserved`, then `budget.threshold-crossed`, then `budget.exhausted`. A host advertising `enforce: "hard"` then emits `cap.breached` (`kind: "budget-tool-calls"`) and fails the run `budget_exhausted`; an `advisory` host lets it complete.
- **Terminal status**: `completed` with no budget; `failed` under a hard budget below three calls.
- **Opt-in**: a host that advertises `budget` without seeding this fixture records `inapplicable` for the witness.

## `conformance-version-fold` (closes F5)

- **Consuming scenario**: `conformance/src/scenarios/version-fold.test.ts`. **v1 only**: `X-Force-Engine-Version` is not a v2 header ([`spec/v2/core/headers.md`](../spec/v2/core/headers.md)).
- **Purpose**: verify forward-compat fold-best-effort tolerance across the spec's engine-version cross-version interop matrix (`version-negotiation.md` §Cross-version interop matrix). Uses the test-keys-only `X-Force-Engine-Version` header to drive the same workflow at three different engine versions from a single deployed server — no multi-version fleet needed.
- **Fixture topology**: a single `core.noop` node. The workflow itself is trivial; the test exercises the server's READ path (projection, event-log fold) under each forced engine version.
- **Inputs**: none.
- **Conformance test driver**:
  1. Read the server's `Capabilities.testing.forceEngineVersionRange = { min, max }`.
  2. For each version `v` in `[min, current, max]` (deduped):
     - POST `/runs` with body `{workflowId: "conformance-version-fold"}` AND header `X-Force-Engine-Version: v`. Use a test API key.
     - Poll until terminal.
     - **Assert** terminal status is `completed`.
     - **Assert** `GET /runs/{runId}` returns a valid `RunSnapshot` (the projection tolerates the version mismatch via fold-best-effort).
     - **Assert** `GET /runs/{runId}/events/poll?lastSequence=0&timeout=1` returns a non-empty `events[]` array (event log is readable).
- **Negative paths**:
  - Same fixture with a production API key returns `403 force_engine_version_forbidden`.
  - Same fixture with `X-Force-Engine-Version: <out-of-range>` returns `400 unsupported_force_engine_version`.
- **Cross-link**: see `version-negotiation.md` §Conformance via X-Force-Engine-Version for the underlying matrix. The fixture is intentionally minimal (single noop) so the test isolates version-fold tolerance from any node-specific behavior.

This fixture closes F5 without requiring any new server-side test infrastructure beyond the `X-Force-Engine-Version` header. Servers that don't advertise `forceEngineVersionRange` in Capabilities can mark this fixture optional in their conformance manifest.

---

## `conformance-stream-text` (closes F1)

- **Consuming scenario**: `conformance/src/scenarios/stream-text-fixture.test.ts` (added 2026-06-11; previously this fixture had no consuming scenario).
- **Purpose**: verify the `messages` SSE stream mode end-to-end through a deterministic AI mock. Without a mock provider, conformance suites can't exercise streaming AI without burning real API budget; with one, the test is fully reproducible.
- **Fixture topology**: a single `core.conformance.stream-text` node (conformance-RESERVED), config `{ expectsStreaming: true }`. It names no prompt: the conformance driver supplies the model output through `configurable.mockProvider`.
- **Disposition**: neither the fixture nor the `stream-text` mock advertised ⇒ `inapplicable`; the mock without the fixture ⇒ `blocked`; the fixture without the mock ⇒ `inapplicable`. The scenario targets major 1 only.
- **Inputs**: none.
- **Conformance test driver**:
  1. POST `/runs` with body:

     ```jsonc
     {
       "workflowId": "conformance-stream-text",
       "configurable": {
         "mockProvider": {
           "id": "stream-text",
           "config": {
             "tokens": ["Hello", " ", "world", "!"],
             "delayMsPerToken": 10,
             "finishReason": "stop",
             "usage": { "promptTokens": 5, "completionTokens": 4, "totalTokens": 9 }
           }
         }
       }
     }
     ```

     Use a test API key (server returns 403 on production keys per `run-options.md` §Authorization).

  2. Subscribe to `/runs/{runId}/events?streamMode=messages`.
  3. **Assert** chunk arrival order: `["Hello", " ", "world", "!"]` — same order as `tokens`.
  4. **Assert** the final chunk has `isLast: true`, `meta.finishReason === "stop"`, `meta.usage.completionTokens === 4`.
  5. **Assert** SSE stream closes on terminal — server-closed, not timeout.
  6. **Assert** terminal status is `completed`.

- **Negative paths**:
  - Same fixture with a production API key returns `403 mock_provider_forbidden`.
  - Same fixture with `mockProvider.id: "does-not-exist"` returns `400 unsupported_mock_provider`.
- **Replay assertion**: forking the run with `mode: replay` produces a byte-identical event log (mock providers are inherently replay-deterministic — no Layer-2 invocation log needed).

This fixture is the canonical `messages`-mode test, wired into the suite via `stream-text-fixture.test.ts` (2026-06-11). Servers that don't yet support the mock-provider extension can mark this fixture optional in their conformance manifest until they do.

---

## `conformance-subworkflow-parent` + `conformance-subworkflow-child` (closes F2)

> **Status: included in the v1.0 conformance baseline.** The canonical sub-workflow node typeId is `core.subWorkflow` per `node-packs.md` §"Reserved Core OpenWOP typeIds." A host MUST register that node module before advertising the sub-workflow fixture IDs.

- **Purpose**: verify child-run lifecycle when a parent workflow invokes a child via `core.subWorkflow`. Specifically: child `run.started` and `run.completed` events fire; child outputs flow back into the parent's variables; cancelling the parent cancels the child.
- **Topology**:
  - **Child (`conformance-subworkflow-child`)**: single `core.identity` node that echoes its `payload` input. Reuses the existing identity contract.
  - **Parent (`conformance-subworkflow-parent`)**: one `core.subWorkflow` node configured with `workflowId = "conformance-subworkflow-child"` and `inputs = {payload: {fromParent: true}}`. The node's output port `result` carries the child's terminal `RunSnapshot.variables.payload`.
- **Inputs (parent)**: none.
- **Conformance test driver assertions**:
  1. Parent run reaches terminal `completed`.
  2. Two distinct `runId`s appear in the event log query — one for the parent, one for the child.
  3. Parent's `RunSnapshot.variables` contains `result.payload === {fromParent: true}` (the round-trip from invoke + identity echo).
  4. Cancelling the parent mid-flight cancels the child (`run.cancelled` events on both within 5s).

Spec design choices:

- Canonical sub-workflow node typeId — `core.subWorkflow`. It uses the same `core.<conceptName>` flat-camelCase pattern as the other reserved core nodes (`core.start`, `core.delay`, `core.loop`, `core.parallel`, `core.interrupt`, etc.). Sub-workflow invocation is a workflow primitive expressed as a node — same shape as `core.interrupt`.
- Child run's RunSnapshot is owned by the same workspace/tenant as the parent — sub-workflow doesn't cross authorization boundaries.
- Child's events are NOT inlined into the parent's event log; they live in the child's own subcollection. The parent emits a single `node.started` / `node.completed` pair around the invoke node, not all of the child's events.
- Cancellation cascade: parent cancel MUST cancel the child within 5s (suite's existing cancellation timing bound).
- Trace correlation (already specced — see `observability.md` §Sub-workflow attributes / O2): child's `openwop.run` is a parent-child span of the invoke-node's `openwop.node.<typeId>`, with required attributes `openwop.parent.{run_id, workflow_id, node_id}`. Conformance assertion: the child run's first event-log entry's `engineVersion` field SHOULD be on the same trace as the parent's invoke-node — verifiable post-run via the OTel exporter if available.

The fixture JSONs and matching `subworkflow.test.ts` are part of the current conformance suite.

---

## `conformance-cap-breach` (closes F4 spec-side; runtime impl pending)

> **Status: spec firm — closed via the unified `cap.breached` design in `capabilities.md` §Engine-enforced limits.** Runtime counter implementation does not require an `eventLogSchemaVersion` bump because `cap.breached` already exists with `kind: 'node-executions'` in its enum. Add the fixture JSON when a host exposes the per-run counter fixture.

- **Purpose**: verify the `Capabilities.limits.maxNodeExecutions` ceiling clamps `RunOptions.configurable.recursionLimit` at run-start, and that the engine emits `cap.breached` + transitions to `failed` when the per-run counter exceeds the resolved limit.
- **Topology**: 10 sequential `core.noop` nodes (`a → b → c → … → j`). A run completes naturally if no per-run override is supplied. With `configurable.recursionLimit = 5`, the run MUST trip after the 5th node.
- **Inputs**: none.
- **Conformance test driver**:
  1. POST `/runs` with `{workflowId: "conformance-cap-breach", configurable: {recursionLimit: 5}}`.
  2. Server SHOULD validate `recursionLimit ≤ Capabilities.limits.maxNodeExecutions`. If `maxNodeExecutions` is `100` (default), `5` is fine.
  3. Poll until terminal.
  4. **Assert** terminal status is `failed`.
  5. **Assert** `RunSnapshot.error.code === "recursion_limit_exceeded"`.
  6. **Assert** the event log contains a `cap.breached` event with `payload: {kind: "node-executions", limit: 5, observed: 6}` (or whichever `observed > limit` value the engine recorded).
- **Negative path**: same fixture without the override completes normally (10 `node.completed` events, terminal `completed`).

This fixture is unblocked when:

1. A host exposes CC-1's hard invariant (per-run `nodeExecutionCount` counter; `RunEvent` schema support for `cap.breached` payload's `kind: "node-executions"` value; run transition to `failed` on exceedance).
2. The conformance suite's `openwop-conformance` driver gains the matching scenario file `cap-breach.test.ts`.

Both items are tracked as v1.x conformance expansion work.

---

## `conformance-run-duration-breach` (RFC 0058 — wall-clock run timeout)

> **Status: RFC 0058 `Draft`.** Exercises the `run-duration` `cap.breached` kind. Soft-skips until a host advertises `capabilities.limits.maxRunDurationMs` AND enforces the wall-clock bound; gated in `run-execution-bounds-shape.test.ts` via `isFixtureAdvertised`.

- **Purpose**: verify that `RunOptions.configurable.runTimeoutMs` (clamped to `Capabilities.limits.maxRunDurationMs`) terminates a run that overruns its deadline, emitting `cap.breached {kind: 'run-duration'}` + terminal `failed` with `error.code = 'run_timeout'` per `run-options.md` §runTimeoutMs + `capabilities.md` §"Engine-enforced limits".
- **Topology**: single `core.delay` node that sleeps `input.delayMs` (default `30000`) — far longer than the small `runTimeoutMs` the test supplies.
- **Inputs**: `delayMs` (number, default `30000`).
- **Conformance test driver**:
  1. POST `/runs` with `{workflowId: "conformance-run-duration-breach", configurable: {runTimeoutMs: 1000}}`.
  2. Poll until terminal.
  3. **Assert** terminal status is `failed`.
  4. **Assert** `RunSnapshot.error.code === "run_timeout"`.
  5. **Assert** the event log contains a `cap.breached` event with `payload: {kind: "run-duration", limit: 1000, observed: <elapsedMs > 1000>}` — `observed` recorded in the event, not recomputed at replay (`replay.md`).
- **Negative path**: same fixture with `runTimeoutMs` above the (short) `delayMs`, or no override, completes normally.

This fixture is unblocked when a host exposes a wall-clock deadline enforcer advertising `capabilities.limits.maxRunDurationMs`. Tracked as v1.x conformance expansion work (RFC 0058 acceptance criteria).

---

## `openwop-smoke-byok-roundtrip` (BYOK end-to-end smoke fixture)

> **Status: included in the v1.0 conformance baseline.** Server-side `conformance.secret.echo` support is exercised by `src/scenarios/byok-roundtrip.test.ts`.

- **Purpose**: verify the BYOK secret-resolution roundtrip end-to-end. A host that advertises `capabilities.secrets.supported: true` MUST resolve the canary `openwop-conformance-canary-secret` via its `SecretResolver` and surface only the SHA-256 hex + byte length on every observable channel (variables, events, debug bundle, logs). The raw value MUST NOT leak per `observability.md` §"Redaction" + `threat-model-secret-leakage.md` §SR-1.
- **Topology**: single node `resolve-secret` with `typeId: conformance.secret.echo`, `config.secretId: "openwop-conformance-canary-secret"`. Resolves the canary, hashes it, and writes `{secretSha256, secretLength}` to the run's `variables.resolve-secret`.
- **Conformance test driver**:
  1. POST `/runs` with `{workflowId: "openwop-smoke-byok-roundtrip"}`.
  2. Poll until terminal.
  3. **Assert** terminal status is `completed`.
  4. **Assert** `variables['resolve-secret'].secretSha256` matches `^[0-9a-f]{64}$`.
  5. **Assert** `variables['resolve-secret'].secretLength > 0`.
  6. **Assert** event log does NOT contain a suspicious payload echoing the raw secret (regex check across `value`/`password`/`plaintext`/`raw_secret` adjacent to `secretSha256`).

Hosts that don't ship a BYOK SecretResolver MAY return `404` / `422` on the start-run call; the scenario soft-skips in that case.

---

## `openwop-secrets-run-witness` (production-safe secret witness, RFC 0229 §C)

> **Status: RFC 0229 `Active`.** Exercised by `src/scenarios/secrets-run-witness.test.ts` (v1) and `src/scenarios/v2-secrets-run-witness.test.ts` (v2). A host that advertises `secrets.runSecrets` MUST advertise it.

- **Purpose**: witness that a run-supplied secret resolves intact and never leaves the host, without an oracle over any stored secret. The `openwop-smoke-byok-roundtrip` node hashes a secret the workflow names and shows the digest and length to every run viewer, so a production host rightly withholds it. This fixture's node reads only a `run:` ref, which resolves only to a value supplied with the same run, and outputs only a boolean.
- **Topology**: single node `witness` with `typeId: core.secret.witness`. Its `ref` and `expectedSha256` inputs are bound to the run inputs of the same names (`variables` `ref` and `expectedSha256`).
- **Node contract** (`host-services.md` §Run-supplied secrets; v1 `capabilities.md` §"Run-supplied secrets"):
  - a `ref` without the `run:` prefix fails `credential_forbidden` without resolving anything;
  - an unsupplied `run:` ref fails `credential_not_found`;
  - otherwise the output is `{ matched }`: whether the lowercase-hex SHA-256 of the value's UTF-8 bytes equals `expectedSha256`. No value, digest or length appears on any surface.
- **Conformance test driver** (per run the suite draws `C`, 48 CSPRNG bytes base64url-encoded, 64 characters, no fixed prefix):
  1. POST the create route with `{ workflowId: "openwop-secrets-run-witness", inputs: { ref: "run:openwop-witness", expectedSha256: sha256(C) }, runSecrets: [{ ref: "run:openwop-witness", value: C }] }`. **Assert** the run completes and `witness` outputs `matched: true`.
  2. The same with a different `expectedSha256`. **Assert** `matched: false`.
  3. **Assert** `C` is absent from the create response, the snapshot, every event (read under the most verbose stream mode served), node outputs and variables, the run-list entry and error bodies — raw, base64 (standard and URL-safe, padded and not), hex (both cases), percent-encoded, JSON-escaped, and as `sha256(C)`.
  4. Scope legs, each ending in `node.failed`: a non-`run:` ref (`openwop-conformance-canary-secret`, and a fresh random name) fails `credential_forbidden`; `run:openwop-witness` with no `runSecrets` fails `credential_not_found`; an earlier run's `ref` fails `credential_not_found`; where `replay` is advertised, a `branch` fork taken before `witness` fails `credential_not_found`.
  5. Idempotency: the create under a fresh `Idempotency-Key`, then the same key with a different value `C′`. **Assert** the retry replays (same `runId`, `OpenWOP-Idempotent-Replay: true`), is never `409 idempotency_key_mismatch`, and `C′` appears on no surface of the run.

---

## `conformance-secret-resolve-then-fail` (`host-services.md` §`secrets` — the canary through a failure)

> **Status: capability-gated (`secrets`).** Exercised by `src/scenarios/v2-secret-canary-absent.test.ts`. A host advertises it only when it also serves `openwop-smoke-byok-roundtrip` (the same node and canary).

- **Purpose**: a secret resolved from the host's own store MUST NOT reach any readable surface of a run that then fails — the snapshot `error`, `node.failed`, `run.failed`, or an error envelope answered about the run (`host-services.md` §`secrets`: "Raw key material MUST NOT appear in any event, log, trace, prompt, error, export or screenshot").
- **Topology**: `resolve-secret` (`conformance.secret.echo`, `config.secretId: "openwop-conformance-canary-secret"`, the node contract of `openwop-smoke-byok-roundtrip`: outputs only `{secretSha256, secretLength}`) → `fail` (`core.fail`).
- **Terminal**: `failed`.
- **Conformance test driver**: create the run, settle it, read the createRun answer, the snapshot, the `debug` poll log and SSE stream, the answer to cancelling the terminal run and (with `runList`) the list page; the canary MUST be on none of them. The suite recognises it by the surfaced digest (every `secretLength`-byte window hashed against `secretSha256`) and, when the operator supplies it, by `OPENWOP_CANARY_SECRET_VALUE` in every common encoding.

---

## `conformance-queue-publish` + `conformance-queue-consume` (`host-services.md` §`queueBus` — tenant isolation)

> **Status: capability-gated (`queueBus`).** Exercised by `src/scenarios/v2-queue-cross-tenant-isolation.test.ts`. A host advertises the pair together, or neither.

- **Purpose**: "A tenant's consumer MUST NOT receive another tenant's messages, even on the same topic." The tenant is the run's — the credential that created it — never a request field.
- **Node `conformance.queue.probe`**, one node per fixture, `config.action` selects:
  - `publish` — `ctx.queueBus.publish({ topic: inputs.topic, payload: { message: inputs.message } })` under the run's tenant; outputs `{ published: true }`.
  - `consume` — `ctx.queueBus.consume({ topic: inputs.topic })` under the run's tenant for up to `config.waitMs` (1000), `ack`s every message it receives, and outputs `{ consumed: [<payload.message of each, in order>] }`. It MUST output `consumed: []` when nothing arrived, never leave it unset, so an idle consume cannot pass the isolation check vacuously.
- **Terminal**: `completed` for both.
- **Conformance test driver**: tenant A (`OPENWOP_API_KEY`) publishes a fresh nonce on a fresh topic T; tenant B (`OPENWOP_TEST_TENANT_B_API_KEY`, a different tenant) consumes T — `consumed` MUST NOT contain the nonce; then A consumes T — `consumed` MUST contain it (the positive control).

---

## `conformance-tool-scope-probe` (`host-services.md` §`toolHooks` — per-tool authorization fails closed)

> **Status: capability-gated (`toolHooks.perToolAuthorization`).** Exercised by `src/scenarios/v2-tool-authorization-fail-closed.test.ts`. A host that advertises `perToolAuthorization` advertises this fixture; one that withholds it records `blocked`.

- **Purpose**: "Before invoking, the host MUST check the principal's scopes against the tool's `requiredScopes`. If one is missing or cannot be evaluated, it MUST NOT invoke, MUST emit `agent.toolReturned` with `status: forbidden`, and MUST answer `403 forbidden` with `details.scope: "tool"`, `toolName` and `requiredScopes`."
- **Node `core.conformance.scoped-tool`** (conformance-RESERVED). The host maps it to ONE external tool call, made through its ordinary tool-invocation path (the same authorization check, the same `agent.tool-called` / `agent.tool-returned` pair) as the run's principal — the credential that created the run, never a request field:
  - the tool is `conformance.scope-probe` (`config.toolName`), and its `requiredScopes` is `[inputs.requiredScope]`, or `[]` when `requiredScope` is empty or absent;
  - when invoked, the tool POSTs `{}` to `inputs.url` and returns `{ invoked: true }`; the node completes with `outputs.result = { invoked: true }`;
  - a refusal fails the node with the refusal as its error, code and details unchanged (`errors.md` §Host-service refusals): `forbidden`, `details.scope: "tool"`, `details.toolName: "conformance.scope-probe"`, `details.requiredScopes`.
- **Operator contract.** No principal holds the scope `conformance:never-granted`. Evaluating the scope `conformance:unevaluable` errors (the operator binds its check to a resolver that throws or cannot be reached), so the host's evaluator reaches its "cannot be evaluated" branch rather than a plain "not held".
- **Terminal**: `completed` with no required scope; `failed` (`forbidden`) for either scope above.
- **Conformance test driver**: for each of `""` (control), `conformance:never-granted` and `conformance:unevaluable`, start a fresh receiver and run the fixture with its URL. The control MUST reach the receiver once and return `status: ok`; each scoped run MUST reach it zero times, emit `agent.tool-returned { toolName: "conformance.scope-probe", status: "forbidden" }` without `durationMs`, emit no `ok` return for the tool, and fail the node `forbidden` with the three `details` members.

---

## `conformance-channel-ttl` (closes C3 — channel TTL reducer fold)

> **Status: included in the v1.0 conformance baseline.** Server-side `core.channelWrite` support is exercised by `src/scenarios/channel-ttl.test.ts`.

- **Purpose**: verify the `append` reducer applies `ttlMs` filter at write time, dropping entries older than the cutoff.
- **Topology**: 4 sequential `core.channelWrite` nodes targeting channel `events` with `ttlMs: 200`, separated by a `core.delay` of 300ms between writes 3 and 4. The 4th write fires after the TTL window has elapsed.
- **Inputs**: none. Each node carries a static `value` in its `config` (`a`, `b`, `c`, `d` respectively).
- **Conformance test driver**:
  1. POST `/runs` with `{workflowId: "conformance-channel-ttl"}`.
  2. Poll until terminal.
  3. **Assert** terminal status is `completed`.
  4. **Assert** `RunSnapshot.variables.events.length === 1` — the 3 priors aged out at the 4th write.
  5. **Assert** `RunSnapshot.variables.events[0].value === "d"` — the surviving entry is the post-delay write.
  6. **Assert** `typeof RunSnapshot.variables.events[0]._ts === "number"` — entries carry numeric write timestamps.

---

## `conformance-agent-channel-dispatch` (RFC 0082 §B — production-path channel pin)

> **Status: capability-gated (RFC 0082 `agents.deployment`).** Only a host advertising `agents.deployment.supported:true` can seed this fixture — a host that omits `agents.deployment` MUST reject the channel-bearing `agent` ref with `validation_error` (`agent-ref.schema.json`). Exercised by `src/scenarios/agent-channel-dispatch.test.ts`.

- **Purpose**: prove the RFC 0082 §B channel resolve-and-pin contract from a real run graph (complementing `agent-deployment-lifecycle.test.ts` Leg 4, which uses the host-sample seam). A node binds a deployment CHANNEL (`agent.channel: "stable"`) instead of an exact `version`.
- **Topology**: a single `core.identity` node whose `agent` binding is `{ "agentId": "core.conformance.channel-agent", "channel": "stable" }` (no `version`). The host MUST have an active deployment of `core.conformance.channel-agent` on the `stable` channel.
- **Inputs**: none. Trigger `manual`.
- **Conformance test driver**:
  1. POST `/runs` with `{workflowId: "conformance-agent-channel-dispatch"}`; poll until terminal.
  2. **Assert** the first `agent.invocation.started` carries `resolvedChannel: "stable"` and a concrete non-empty `resolvedAgentVersion` (the recorded fact, RFC 0077).
  3. **Replay** via `POST /runs/{runId}:fork {mode:"replay"}`; **assert** the fork's `agent.invocation.started` re-reads the SAME `resolvedAgentVersion`.
  4. **(Seam-guarded)** Move the `stable` channel via the deployment seam; **assert** a replay of the original run STILL carries the original pin — never re-resolving the moved channel.

### At major 2: the deployment lifecycle (`v2-deployment-lifecycle`)

At major 2, `v2-deployment-lifecycle.test.ts` drives `core.conformance.channel-agent` through `listAgentDeployments` and `transitionAgentDeployment` (`GET` / `POST /agents/core.conformance.channel-agent/deployments`), under the transition rules RFC 0254 adds to the `agents.deployment` facet. It moves the `stable` channel itself, so it needs no seam. A host that advertises `agents.deployment` and lists `conformance-agent-channel-dispatch` in discovery `fixtures` states that, at the start of every cut:

- it holds exactly one record of `core.conformance.channel-agent` that is `active` on `stable`, at `canaryPercent` 100 or absent (the incumbent);
- it holds at least one `draft` record of that agent (the candidate);
- both are readable by the conformance credential at the `GET` above, and that credential holds the `deploy:*` scope and `runs:read`;
- no approval gate and no `requiredEval` applies to that credential's transitions of this agent, so a legal transition answers `200` with the updated record, never `202`;
- every `200` record carries `transitionRunId`, and the conformance credential can read that run through `GET /runs/{runId}/events/poll`; the run's events include the transition's `deployment.*` event;
- the run's `agent.invocation-started` carries `resolvedChannel` and `resolvedAgentVersion`, as above.

The suite, in order:

1. sends refused transitions, each of which must leave the records unchanged: a promote with `OPENWOP_TEST_LOW_SCOPE_KEY`, `pause` and `deprecate` of the candidate, a promote of the candidate with `toState: "active"`, and on a host advertising a subset of `states`, one transition into an unadvertised state;
2. promotes the candidate one step at a time over the advertised states to `active`, the last step with `channel: "stable"` and `canaryPercent: 100`; the first step omits `toState`;
3. runs this fixture again and replays the first run; a run started after that promote must resolve `stable` to the candidate, or the replay leg records `blocked`;
4. adjusts the candidate's canary share to 50, then rolls it back, which must restore the incumbent to `active`;
5. with `paused` advertised, pauses the version then `active` on `stable` (the incumbent after a rollback) and promotes it back to `active`.

A refused transition that the host applies instead moves the candidate, and later legs then record `blocked`.

**Restoring the preconditions between cuts.** A clean cut leaves the candidate `rolled-back` (or `active` on a host without `rollback`) and the incumbent `active` on `stable`. Before the next cut the host restores both preconditions, for example by minting a fresh `draft` version and resetting the incumbent to the only `active` record on `stable`. The suite does not reset them. A host whose records do not meet the preconditions records `blocked`, never a failure.

The scope leg sends a promote with `OPENWOP_TEST_LOW_SCOPE_KEY`, a key with no `deploy:*` scope. It expects `403` with code `forbidden`; a `WWW-Authenticate` challenge, if sent, names `scope="deploy:*"`. If that variable is unset, the leg records `blocked`.

---

## `conformance-artifact-emit` (RFC 0205 — an artifact the suite can read back)

- **Purpose**: give `getArtifact` (`GET /runs/{runId}/artifacts/{artifactId}`) a target. No other fixture emits `artifact.created` with an id the suite can read (RFC 0205 register G2).
- **Opt-in**: a host advertises the fixture in `fixtures[]` only when it implements `getArtifact`; an unadvertised fixture makes `v2-artifact-a2a-shape.test.ts` record `inapplicable`.
- **Inputs**: none.
- **Behavior**:
  1. The single `conformance.artifact.emit` node produces one artifact of type `config.artifactType` whose JSON payload is `config.data`, and emits `artifact.created` with `artifactId`, `artifactType` and `nodeId`.
  2. The run reaches `completed`.
  3. `getArtifact` for that `artifactId` answers `200`. When the request's `Accept` prefers `application/a2a+json` and the host serves it, the body is an A2A `Artifact` (`schemas/v2/artifact.schema.json`) with that `artifactId`, carrying the payload as a `data` Part with `mediaType: application/json` (RFC 0205 §A.2).
- **Timing**: ≤ 10s.

## `conformance-credential` (RFC 0199 — the `credential` interrupt)

- **Purpose**: give the `credential` interrupt, and RFC 0047 §C.3's fail-the-node default, one fixture. One `conformance.oauth.use` node declares `auth: { type: "oauth2", provider: "synthetic", scopes: ["openwop.read"] }`.
- **Opt-in**: a host advertises the fixture only when it advertises `oauth` with the `synthetic` provider; unadvertised makes `v2-credential-interrupt` record `blocked`.
- **Inputs**: none.
- **Behavior**:
  1. Run by a Subject with no credential for `synthetic`, the node either suspends on a `credential` interrupt (`oauth.credentialInterrupt` advertised — snapshot `waiting-input`, `CredentialData` carrying `provider`, `scopes`, `reason: "missing"` and an https host-owned `connectUrl`) or fails (RFC 0047 §C.3, unchanged).
  2. The grant completes through `connectUrl` and the host's own callback; the host then resolves the interrupt itself with `{ outcome: "authorized" }` and the run continues.
  3. A caller resolve of `authorized` while no credential resolves is `400 validation_error`; `declined` fails the node with `connector_auth_declined`.
  4. After the `oauth/expire-refresh` seam (and a provider that refuses the refresh), a terminal refresh failure emits `connector.auth-expired` and then either suspends with `reason: "expired"` or fails the node with `connector_auth_expired`.
- **Timing**: unbounded (it suspends).

## `conformance-clarification-nested` / `conformance-clarification-sensitive` (RFC 0199 §D.2(d) probes)

- **Purpose**: the two schemas an MCP server mount MUST NOT bridge in form mode — one whose answer is an object (not a flat primitive), one marked `format: "password"`. `v2-mcp-mount-map` calls them as tools with and without `elicitation.url` and asserts no `mode: "form"` appears, with the flat `conformance-clarification` as the positive control.
- **Note**: the sensitive fixture exists to be REFUSED. Authoring a clarification that solicits credential material is itself forbidden (RFC 0199 §C.6); it ships only as the machine-checkable probe.
- **Timing**: unbounded (they suspend).

## `conformance-interrupt-form` / `-refused` / `-unbound` (RFC 0255 §E)

- **Purpose**: witness `interrupt.md` §Forms. One `core.clarificationGate` node whose `config.questions` is `[{id: "q1", …}]` and whose `config.form` is a v0.9 form (`schemas/v2/interrupt-form.schema.json`). The node MUST pass `config.form` verbatim as `data.form` beside `questions`.
- **Positive** (`conformance-interrupt-form`): suspends `waiting-input`; `interrupt.requested` carries the form unchanged; `{answers: [{id: "q1", answer: "blue"}]}` resolves it and the run completes.
- **Probes**: `-refused` adds `TextField.variant: "obscured"` (fails the schema); `-unbound` renames the input `q2` (schema-valid, bound to no question). Neither may be raised. A host refusing it fails the node; no `interrupt.requested` carries the form.
- **Gate**: `v2-interrupt-form-rules` runs each leg only when its fixtures are advertised. No capability or seam.
- **Timing**: the positive suspends; the probes settle within 10 s.

## The compensate-unwind fixture (RFC 0265)

`conformance-compensate-unwind` is what `v2-compensation-unwind` drives. Its effect node, `core.conformance.compensable-effect`, is conformance-RESERVED. A host that advertises `compensation` and serves the fixture maps it to a node it records on the effect ledger (`GET /runs/{runId}/effects`) as exactly one effect per execution, forward and inverse alike, and runs it as the inverse action when its resolved inputs carry `inverse: true`. What the effect does is irrelevant. A host that does not advertise `compensation` MUST NOT advertise the fixture: it would refuse the workflow's `settings.compensation` with `capability_required`.

- **Shape**: `e1` → `e2` → `e3` (`core.conformance.compensable-effect`, each with node-level `compensation.nodeTypeId` = the same type and `inputMapping: { inverse: true }`) → `fail` (`core.fail`). `settings.compensation`: `orderingModel: "reverse-completion"`, `triggers: ["node-failure"]`.
- **Inputs**: none. The `inputMapping` value `{ inverse: true }` is a literal constant, not a path into recorded outputs. The inverse is not a graph node and declares no compensation of its own, so naming the forward type as its own inverse is not a compensation cycle.
- **Expected behavior**:
  1. `e1`, `e2` and `e3` complete in order; `fail` fails; the run ends `failed`.
  2. The log holds `compensation.requested` before the first `compensation.started`, and ends the unwind with `compensation.completed`.
  3. `GET /runs/{runId}/compensation` reads `status: "completed"`, `plan[]` naming `e1`, `e2` and `e3`, and `attempts[]` in the order `e3, e2, e1`.
  4. The effect ledger holds one forward record per effect node and exactly three inverse records.
  5. A `mode: "replay"` fork records no effect the source run did not make.
- **Advertise only if** the host advertises `compensation`. Legs 3 and 5 also need `idempotency` (the ledger); leg 5 needs `replay.modes ∋ replay`.
- **Terminal status**: `failed`.

## NodeModule registration

The fixtures reference these typeIds:

| typeId                        | Required by                                            | Behavior                                                                                                                                                                                 |
| ----------------------------- | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `core.noop`                   | noop, multi-node, approval, clarification, cancellable | Immediate completion, no output                                                                                                                                                          |
| `core.conformance.compensable-effect` | compensate-unwind | Conformance-RESERVED (RFC 0265). Performs one effect the host records on the Layer-2 effect ledger, one record per execution; with `inverse: true` in its resolved inputs it is the inverse action. Completes with no output. |
| `core.identity`               | identity                                               | Echo `input.payload` to `output.payload`                                                                                                                                                 |
| `core.delay`                  | delay, cancellable                                     | Sleep `config.delayMs` ms                                                                                                                                                                |
| `core.fail`                   | failure                                                | Throw with `code: "example.conformance_failure"` (a vendor code under the registered `example` org; errors.md §The registry, openwop#1698), message: "Intentional conformance failure"                                                                                                |
| `core.approvalGate`           | approval                                               | Call `ctx.interrupt({kind: 'approval', ...})`                                                                                                                                            |
| `core.conformance.hold` | replay-side-effect, replay-ordinal-loop | Conformance-RESERVED (openwop#1769). Completes after `inputs.delayMs`; its outputs are exactly its resolved inputs, `delayMs` included, under the same keys. It performs nothing observable outside the run's own event log. A host advertising a fixture that uses it MUST NOT classify it side-effecting (`replay.md` §Suppression rule 1) and MUST re-execute it live in a replay. |
| `core.clarificationGate`      | clarification                                          | Call `ctx.interrupt({kind: 'clarification', ...})` with `data.questions` from `config.questions`, and `data.form` from `config.form` verbatim when present (RFC 0255 §E)                                                                                                                                       |
| `core.conformance.stream-text` | stream-text | Conformance-RESERVED (RFC 0255). One model call whose output comes from `configurable.mockProvider` (`stream-text`), streamed as `output.chunk` frames in `messages` mode; `config.expectsStreaming: true`. It names no prompt |
| `conformance.requiresMissing` | capability-missing                                     | Declares `requires: ['conformance.never-provided']`; engine MUST refuse dispatch. Opt-in fixture registration is recommended so production deployments don't expose the fixture surface. |
| `conformance.artifact.emit` | artifact-emit | Opt-in (RFC 0205). Produce one artifact of `config.artifactType` with payload `config.data`; emit `artifact.created` naming it; readable through `getArtifact`. |
| `conformance.oauth.use` | credential | Opt-in (RFC 0199). Resolve the credential `config.auth` names for the run's Subject, refreshing host-side; no credential ⇒ a `credential` interrupt (with the facet) or a failed node. Never carries token material on any surface. |

A host's NodeModule registry MUST include implementations for all six core typeIds before seeding fixtures. The `conformance.requiresMissing` fixture node is opt-in — see the row above.

---

## Fixtures served over A2A and MCP (RFC 0208)

Two suite requirements (COMPATIBILITY §2.3), not spec MUSTs, let the major-2 interop scenarios drive a host's own A2A interface and MCP mount with the fixtures above:

- **A2A: one routed skill.** An A2A 1.0 `Message` carries no skill selector: the caller picks the agent, and the agent picks the skill. `v2-a2a-operation-map` therefore needs the JSONRPC interface the host's card lists to route exactly one skill, `conformance-approval` (skill id = workflowId, per the `a2a.card` `skills[]` row of `spec/v2/interop-map.json`). A card that lists another skill, or several, records `blocked` — the suite cannot choose one. A host routes a different workflow in production and points its interface at `conformance-approval` for a conformance cut.
- **MCP: fixtures as tools.** `v2-mcp-mount-map` calls `conformance-noop`, `conformance-failure` and `conformance-approval` as tools on the mount `mcp.serverUrls[0]` names, each under its workflowId. A fixture missing from `fixtures[]` records `blocked` for the leg that calls it.
- **MCP Tasks (RFC 0198).** `v2-mcp-tasks` also calls the approvers variant of the approval fixture (a host-defined approval gate whose `approversList` names a principal the suite's bearer is not, advertised under the id `v2-approver-enforced` names), `conformance-delay` (with `arguments.delayMs`) and `conformance-cancellable` (with `arguments.delayMs`) as tools, each under its workflowId, so the task, disconnect and SSE-cancel legs have a non-listed-approver, a short and a long run to drive. The disconnect and SSE-cancel legs also need `runList` with the `workflowId` filter, to find a run the client never received a handle for. A fixture missing from `fixtures[]` records `blocked` for the leg that calls it; without `runList` those two legs are `inapplicable`.

---

## The `ctx.mcp` fixture (RFC 0204)

`conformance-mcp-client` is what `v2-mcp-client-results` drives. Its node `core.conformance.mcp-client` is conformance-RESERVED: a host that advertises `mcp.client` maps it to a node that calls its own `ctx.mcp` (`spec/v2/core/host-services.md` §`mcp`) and nothing else, and a host that does not MUST NOT advertise the fixture.

- **Inputs.** `method` ∈ `callTool` | `listTools` | `readResource` | `serverHealth`; `serverId`; `name` and `arguments` (callTool); `cursor` (listTools); `uri` (readResource).
- **Output.** The node's `node.completed.outputs.result` MUST be the resolved value verbatim (the v2 RunSnapshot carries no run outputs, so the observation path is the event log). A rejection fails the node, and `node.failed.error.code` is the rejection's code (`not_found` for an unknown `serverId`).
- **Operator contract.** The host binds `serverId: "conformance"` to the suite's fake MCP server (`OPENWOP_MCP_FAKE_SERVER=true`; pin `OPENWOP_MCP_FAKE_SERVER_PORT`, or front it with `OPENWOP_MCP_FAKE_SERVER_URL`) and `"conformance.down"` to an address nothing answers. A binding that never reaches the suite's server records `blocked`.
- **What the fake server serves** (2026-07-28 only): `structured-echo` (a fixed `CallToolResult` with `structuredContent` and the caller's `nonce` in `_meta`), `always-error` (`isError: true`, fixed `content[]`), `conformance_readonly_claim_<nonce>` (annotated `readOnlyHint: true`; the nonce is per suite process), and a six-tool `tools/list` paged 3 + 3 with `nextCursor`, `ttlMs`, `cacheScope: "private"`, `outputSchema` and `annotations`.

RFC 0207's `v2-interop-trace-context` drives the same fixture twice more: its run-path carrier leg starts it with the suite's `traceparent` on `POST /runs`, and its `mcp-server-adopts-meta` leg calls it as a tool on the host's own MCP mount (a mount serves each advertised fixture under its workflowId) with `_meta.traceparent` and a different header, then reads which trace the run's outbound call to the fake server continued. A host whose mount does not list it falls back to the OTLP collector, else `inapplicable`.

For `v2-tool-catalog-annotations`' unclassified-MCP leg, a host that advertises `toolCatalog.sources ∋ "mcp"` projects the same `conformance` server into `GET /tools`.

---

## The storage probe fixtures (storage.md)

`conformance-storage-probe` is what `v2-storage-cross-tenant-isolation` drives, and `conformance-fs-probe` is what `v2-fs-sandbox-escape-refused` drives. Both nodes are conformance-RESERVED: a host maps each to a node that calls its OWN storage service (`spec/v2/core/storage.md` §Operations, reached through `ctx`) for the run's tenant and nothing else, and passes a rejection through as the node's failure, code and details unchanged (`errors.md` §Host-service refusals). They are fixtures, not seams: they run through `POST /runs` under the caller's own credential, so the tenant is the one the caller authenticated as.

**`core.conformance.storage-probe`.** Inputs `family`, `action` (`write` | `read` | `delete`), `key`, `value`, and optionally `ref`. The node's `node.completed.outputs.result` is `{ written: true, ref? }` for `write`, `{ values: string[], keys: string[] }` for `read` (every value and every key the family's read operations below return; empty arrays when nothing is found) and `{ deleted: true }` for `delete`. Target names (`conformance`, `conformance_probe`) are the same in every tenant, so two tenants collide on them by construction.

| `family` | `write` | `read` |
|---|---|---|
| `kvStorage` | `put(key, value)` | `get(key)` → its value; `list(prefix: key)` → its keys |
| `cache` | `put(key, value, min(300, maxTtlSeconds))` | `get(key)` → its value |
| `blobStorage` | `put("conformance", key, utf8(value), "text/plain")` | `get("conformance", key)` decoded as UTF-8; `list("conformance", prefix: key)` → its keys |
| `tableStorage` | `createTable("conformance_probe", { k: string, v: string })` once, then `insert` `{ k: key, v: value }`; `ref` = the `rowId` | `query("conformance_probe", { k: key })` → each row's `v` and `k`; with `ref`, also `get("conformance_probe", ref)` |
| `vectorStore` | `upsert("conformance", [{ id: key, embedding: E(key), metadata: { value } }])` | `query("conformance", E(key), 10)` → each match's `metadata.value` and `id` |
| `searchIndex` | `index("conformance", [{ id: key, fields: { value } }])` | `query("conformance", value, 10)` → each hit's `fields.value` and `id` (the scenario passes `value` on read) |
| `sql` | on datasource `conformance`: create table `conformance_probe (k, v)` if absent, then `execute` an INSERT with `[key, value]` bound through `params` | `query` a SELECT of `k, v` where `k` is the bound `key` |
| `nosql` | `insert("conformance", "conformance_probe", { k: key, v: value })`; `ref` = the id | `query(…, { k: key })` → each doc's `v` and `k`; with `ref`, also `get(…, ref)` |

`E(key)` is a deterministic embedding the host derives from `key` alone, so the same key gives the same vector in every tenant. The datasource, bucket, collection and index named `conformance` are bound by the operator for every tenant under that one name; the host keeps them tenant-scoped as `storage.md` requires. `delete` removes what `write` stored. A host MUST NOT advertise the fixture unless it implements every storage family it advertises.

**`core.conformance.fs-probe`.** Inputs `op` (`write` | `read`), `path`, `content`. `write` calls `ctx.fs.write(path, utf8(content), "text/plain")`; `read` calls `ctx.fs.read(path)` and completes with `outputs.result = { content }` (UTF-8). The node does no path handling of its own. **Operator contract:** `<sandboxRoot>/conformance/escape-link` is a symbolic link to a readable file outside `sandboxRoot`. When the link is missing the symlink leg records `blocked`.

---

## The ctx.callAI attempt-accounting fixture (RFC 0248)

`conformance-callai-attempt-accounting` is what `v2-callai-attempt-accounting` drives. Its node, `conformance.callai.echo-attempts`, is conformance-RESERVED. A host that advertises `aiProviders.callAccounting` maps it to a node that makes exactly one `ctx.callAI` call through the host's conformance mock provider. It does no counting of its own. A host that does not advertise `callAccounting` MUST NOT advertise the fixture.

`conformance-llm-cache-key` is what `v2-replay-llm-cache-key` drives. Its node, `conformance.callai.cache-key`, is conformance-RESERVED. A host that advertises `replay.llmCacheKeyRecipe` maps it to a node that makes exactly one `ctx.callAI` call through the host's conformance mock provider, passing the run's prompt and parameters unchanged, so the suite can recompute the recipe-2 key from the inputs it sent. A host that does not advertise `llmCacheKeyRecipe` MUST NOT advertise the fixture.

**Inputs.** `request` is passed to `ctx.callAI` unchanged: `prompt`, and optionally `responseSchema`, `maxTokens` and `retry`. `script` is the mock's replies.

**The mock.** It serves `script` to the call's provider requests in order, one entry per request, and repeats the last entry past the end. Each entry is `{ kind, outputTokens?, usage?, structuredMode? }`:

| Field | Meaning |
|---|---|
| `kind` | `invalid-json` (a clean stop with the reply `{ this is not json }`: a parse error, so it never engages the natural-language fallback), `truncated` (a `max_tokens` stop), `valid` (a minimal instance of `responseSchema`, or `ok` without one), or `refusal` (the provider declines: a safety stop with refusal text, RFC 0255). A host whose mock cannot serve `refusal` leaves the `v2-provider-output-reliability` refusal leg `blocked` |
| `outputTokens` | The tokens the reply uses. The mock reports `min(outputTokens, the maxTokens that request carried)`, and serves an entry over that budget as truncated. With no `maxTokens` on the request, there is no clamp |
| `usage: false` | The request reports no usage |
| `structuredMode` | For a call with `responseSchema`: `native` or `prompt` (default) is the structured-output mode that request used |

`v2-provider-output-reliability` (RFC 0255) runs three more scripts through the same fixture and reads the run's reliability events (`host-services.md` §Structured output).

**Output.** The node completes with `outputs.attempts`, the `attempts` record of the `ctx.callAI` result verbatim. A call that throws fails the node with the error's code and details unchanged: a malformed `retry` is `validation_error` with `details.field` naming the key.

**Why the clamp.** A real provider cannot exceed its budget. Clamping makes a host that grows `maxTokens` against `growMaxTokens: false` visible: the over-budget reply completes only under a grown budget, and its `provider.usage.outputTokens` exceeds the request's `maxTokens`.


## The tool-turn fixture (RFC 0256)

`conformance-tool-turn` is what the six RFC 0256 scenarios drive. Its node, `conformance.callai.tool-loop`, is conformance-RESERVED. A host that advertises `aiProviders.toolAdmission` maps it to a node that runs its production tool loop against its conformance mock provider. The node takes no shortcut: admission, trust, approval, replay and recovery run through the same code a real agent's turn does. The rules it witnesses are the `aiProviders.toolAdmission`, `toolHooks.turnReplay`, `limits.clarificationRounds` and `replay.effectSeamsManifest` descriptions in `spec/v2/facets/`.

**Tools.** The loop offers exactly these, plus the host's own clarification tool:

| Tool | Posture | Behaviour |
|---|---|---|
| `conformance_read` | read-only, `replayPolicy: deterministic` | Returns `readText`. When `readTrust` is `untrusted`, the result is untrusted content, so the turn's `contentTrust` becomes untrusted |
| `conformance_write` | side-effecting, `replayPolicy: non-deterministic`, input schema `{ note: string }` | POSTs its arguments to `receiverUrl`. In an untrusted turn it is held behind an approval interrupt on the fixture node, whose eligible approver is the principal that created the run |

**Inputs.** `script`, `readText`, `readTrust` (`trusted` or `untrusted`), `receiverUrl`, and optionally `crashAfterDispatch`.

**The mock.** It serves `script` to the loop's model rounds in order, one entry per round, and repeats the last entry past the end. `read` and `write` name the two tools.

| `kind` | The round |
|---|---|
| `tool` `{ tool, arguments }` | A provider-native call to that tool with a clean stop |
| `tool-truncated` `{ tool, argumentsPrefix }` | A call stopped for length, whose arguments are the unterminated JSON `argumentsPrefix` |
| `tool-invalid` `{ tool, arguments }` | A call with a clean stop whose `arguments` fail the tool's input schema |
| `tool-unknown` `{ name }` | A call to a tool the loop did not offer |
| `refusal` | The provider declines, as a safety refusal |
| `text` `{ text }` | Plain assistant text and no call. The suite puts inline tool syntax in it |
| `clarify` `{ question }` | A call to the host's clarification tool asking `question` |
| `provider-tool` `{ receiverUrl }` | A round in which the provider runs a tool itself, such as a hosted web search. The mock stands in for the provider's outbound call with one POST to `receiverUrl` |
| `final` `{ text }` | Assistant text that ends the turn |

**Output.** The node completes with `outputs.admissions`: one `{ channel, outcome, tool }` per emission, in order, where `channel` is `tool`, `structured` or `prompted` and `outcome` is `executed`, `refused`, `held`, `suppressed-repeat`, `ended-turn` or `invalid`. Unrequested text is not an emission and has no entry. The usual `agent.toolCalled` and `agent.toolReturned` appear on the run log.

**Approver credentials.** The trust-approver legs need two people of one tenant, and a host MAY accept the held approval only from an interactive session (the `aiProviders.toolAdmission` description).

| Variable | Used by | Value |
|---|---|---|
| `OPENWOP_TEST_BOUND_CREATOR_API_KEY` | every trust-approver leg | One person's API key; the legs create and read their runs with it. A host MAY refuse, rather than hold, the write of a run with no person behind its creator; with this unset, such a refusal records `blocked` |
| `OPENWOP_TEST_BOUND_APPROVER_HEADERS` | bound-person leg | A JSON object of headers for a signed-in session of the same person whose API key created the run, such as `{"Cookie": "…"}` plus any CSRF header. Unset, the suite presents the creator's API key; a refusal of that key records `blocked` |
| `OPENWOP_TEST_BOUND_OIDC_SUB` | bound-person leg | The creator's subject at the suite's harness OIDC issuer. When set, the suite stands that issuer up (as `v2-oidc-id-token-audience` does; the host's `oidc` lane must list `OPENWOP_TEST_OIDC_ISSUER_URL`), mints an ID token for this subject, and sends it as `Authorization` alongside `OPENWOP_TEST_BOUND_APPROVER_HEADERS`. Set but unclaimed records `blocked` |
| `OPENWOP_TEST_SECOND_PRINCIPAL_HEADERS` | other-person leg | The same shape, for a different person of the same tenant. A session is the stronger proof on a session-only host |
| `OPENWOP_TEST_SECOND_PRINCIPAL_API_KEY` | other-person leg | Used when the headers variable is unset. With neither, the leg records `blocked` |

**The crash point.** Only on a host that serves the seams profile, `crashAfterDispatch` (a 0-based index over the turn's tool calls) ends the node's execution as a crash would, after dispatching that call and before recording its result. The host then recovers the run through the same path it takes for an execution whose worker died. Elsewhere the host ignores it. Ending the process is one way to do this; a host MAY simulate the crash in-process, provided that:

- nothing carries over: the abandoned execution's in-memory state (the tool-loop transcript, pending results, caches) is discarded, and the recovering execution reads only what was durably recorded before the crash point;
- the abandoned execution stops dead: no further event, no late tool result and no terminal event;
- recovery runs through the host's ordinary reclaim path, never a branch that only the seam reaches, and the call at the index really was dispatched (for `conformance_write`, its POST went out) with its result unrecorded.

## The tableStorage schema probe fixture (storage.md)

`conformance-table-schema-probe` is what `v2-table-schema-enforcement` drives. Its node, `core.conformance.table-schema-probe`, is conformance-RESERVED: a host that advertises `tableStorage` maps it to a node that calls its OWN `ctx.storage.table` (`spec/v2/core/storage.md` §`tableStorage`) for the run's tenant, and nothing else. It is a fixture, not a seam: it runs through `POST /runs` under the caller's own credential.

**Inputs.** `action` (`control` | `insert-mistyped` | `update-mistyped`) and `table`, a fresh name per run.

**Every action** first calls `createTable(table, { k: "string", n: "number" })`.

| `action` | Then | Completes with |
|---|---|---|
| `control` | `insert(table, { k: "control", n: 1 })` | `outputs.result = { inserted: true, rowId }` |
| `insert-mistyped` | `insert(table, { k: "mistyped", n: "not-a-number" })` | `{ inserted: true, rowId }`, only if the host accepts it |
| `update-mistyped` | `insert(table, { k: "to-update", n: 2 })`, then `update(table, rowId, { n: "not-a-number" })` | `{ updated: true, rowId }`, only if the host accepts it |

- **Rejection.** The node fails with the rejection's code and details unchanged (`errors.md` §Host-service refusals). A schema divergence is `validation_error` with `details.service: tableStorage`.
- **No checking of its own.** The node passes the row through, so the host's own schema enforcement is what is exercised.
- **Cleanup.** None: each run names a fresh table. A host that caps the number of tables MAY drop probe tables on its own schedule.

A host MUST NOT advertise the fixture unless it advertises `tableStorage`.

---

## The safeFetch probe fixture (host-services.md)

`conformance-safefetch-probe` is what `v2-safefetch-ssrf-refused` drives. Its node, `core.conformance.safefetch-probe`, is conformance-RESERVED: a host that advertises `httpClient.safeFetch` maps it to a node that calls its OWN `ctx.http.safeFetch(url)` (`spec/v2/core/host-services.md` §`httpClient`) with the run's `url` input unchanged, method `GET`, no headers and no body, and nothing else. It is a fixture, not a seam: it runs through `POST /runs` under the caller's own credential.

- **Success.** `node.completed.outputs.result` is `{ status }`, the response status only. The body is never output, so advertising the fixture does not turn the host into a read proxy.
- **Rejection.** The node fails with the rejection's code and details unchanged (`errors.md` §Host-service refusals): a refused target is `egress_denied` with `details.reason: ssrf-blocked`; an unreachable one is `upstream_unavailable`.
- **No normalisation.** The node does not parse, resolve or rewrite `url`, so the host's own guard is what is exercised.

A host MUST NOT advertise the fixture unless it advertises `httpClient.safeFetch`.

---

## The per-agent card pack (RFC 0202)

`v2-a2a-agent-cards` reads the caller's `GET /agents`; it needs no workflow fixture. Two suite requirements (COMPATIBILITY §2.3), not spec MUSTs:

- **SR-1 canaries.** A host that installs the `core.conformance.agent-pack` agent pack (the pack `conformance-agent-pack-install` names in `metadata.requiresInstalledPack`) gives at least one of its agents a system-prompt body containing `OPENWOP-CONFORMANCE-CANARY-0202-PROMPT` and a handoff schema (`hasHandoffSchemas: true`) containing `OPENWOP-CONFORMANCE-CANARY-0202-HANDOFF`. The `card-sr1` leg asserts neither string reaches that agent's card; it is `inapplicable` when the caller's inventory carries no routed agent of the pack, `blocked` when the agent declares no handoff schema.
- **A tenant-B-only agent.** The `identical-refusal` leg needs an agent with an `a2aTenant` in the inventory of the tenant `OPENWOP_TEST_TENANT_B_API_KEY` binds, that the caller's inventory lacks. The suite finds it as the set difference of the two inventories, or takes `OPENWOP_TEST_TENANT_B_AGENT_ID`; without one the leg records `blocked`.

---

## Versioning

Each fixture's JSON has its own `version` field. The suite targets fixture version 1.x. Fixture spec breaking changes MUST bump the major; the suite MUST refuse to run against an unrecognized fixture version with a clear error message.

---

## File layout

```text
conformance/
  fixtures.md                this file
  fixtures/
    *.json                   workflow fixtures (WorkflowDefinition), seeded by the host
    a2ui-v09/                A2UI v0.9 surface payloads (not seeded)
    connection-packs/        connection-pack manifests
    event-logs/              synthetic v2 event-log examples (not seeded)
    frontend-plugin-packs/   front-end plugin packs
    interrupt-payloads/      InterruptPayload documents (not seeded)
    node-pack-runtime/       node-pack runtime fixtures
    oauth-providers/         synthetic OAuth provider definitions
    pack-manifests/          pack manifests
    prompt-templates/        prompt templates
    trigger-events/          trigger-event payloads
    upstream/                upstream schemas vendored byte for byte (a2a-v1.0.1/, a2ui-v0.9/)
    wasm-packs/              installable WASM node packs
    wasm-sandbox/            WASM modules for the server-free sandbox probe (not seeded)
```

Each top-level JSON is a valid `WorkflowDefinition` per `../schemas/workflow-definition.schema.json`, checked by `fixtures-valid.test.ts`. Hosts MUST seed them verbatim, as opaque blobs: do not transform field names or strip fields. The sub-directories are described in the sections below.

---

## Pack-manifest fixtures

The `fixtures/pack-manifests/` sub-directory holds canonical pack manifests used as schema-level proof points (validated server-free against `../schemas/node-pack-manifest.schema.json`, or `../schemas/workflow-chain-pack-manifest.schema.json` for `kind: "workflow-chain"`). Most are NOT seeded into a server — they assert the canonical schema accepts each documented pack-name scope. The `workflow-chain-sample.pack` fixture is the exception: it is the **bundled, host-syncable** `vendor.openwop.workflow-chain-sample` pack that `workflow-chain-host-expansion.test.ts` loads (and that a live host serving the RFC 0013 `/v1/host/sample/workflow-chain:expand` seam vendors) — so the published pack is the single contract source for that live-host witness.

| Fixture                     | `name`                                 | Purpose                                                                                                                                                                                                                                                                              |
| --------------------------- | -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pack-private-example`      | `private.example-host.example-tools`   | Asserts the v1.0 pack-name pattern accepts the `private.<host>.*` scope reserved for host-internal registries.                                                                                                                                                                       |
| `workflow-chain-sample.pack` | `vendor.openwop.workflow-chain-sample` | RFC 0013 `kind: "workflow-chain"` reference pack (2 chains: 1-node `summarize-text` + 2-node `fetch-and-summarize`). **Bundled + host-syncable** (2026-07-05 erratum A-lite): `workflow-chain-host-expansion.test.ts` loads it and derives the expected expansion from the `expandChain()` reference library, so a serving host's `/v1/host/sample/workflow-chain:expand` output is checked against the spec algorithm for the identical published pack — no hardcoded expansion. |

Pack-manifest fixtures are exercised by the server-free `fixtures-valid.test.ts` scenarios — adding one runs the schema validator against it automatically.

---

## Front-end plugin pack fixtures

The `fixtures/frontend-plugin-packs/` sub-directory holds front-end plugin packs (RFC 0117, `kind: "frontend-plugin"`) that an operator installs to make the plugin boundary observable (RFC 0238 §D). Their shape is checked server-free by `src/coherence/ui-plugin-fixtures.test.ts`.

| Fixture | Plugin | Purpose |
| --- | --- | --- |
| `ui-plugin-pack-narrow` | `narrow` | RFC 0238 §D: one plugin declaring only `artifact.read` and no `connectSrc` (entry `ui/narrow.html`). The operator installs it under a key trusted for this pack only, never by default, and creates `ui-plugin-narrow-artifact`, a record whose content references the BYOK canary `openwop-conformance-canary-secret` without resolving it. Drives `v2-ui-plugin-boundary`: the frame's isolation and egress policy, `method_not_allowed` for undeclared methods, and no canary material in any dispatch response. Not advertised in discovery `fixtures`. |

---

## WASM fixture packs

The `fixtures/wasm-packs/` sub-directory holds two node packs (`language: "wasm"`) an operator installs to make `node-pack-runtimes.md` §WASM observable. Each is a hand-written WebAssembly text module (`module.wat`) with its built `module.wasm` (`build.mjs`, using `wabt`; no Rust toolchain), exporting the RFC 0008 §B functions. Their shape is checked server-free by `src/coherence/wasm-fixture-packs.test.ts`.

| Pack | Node | Purpose |
| --- | --- | --- |
| `misbehaving-memory` (`vendor.openwop.misbehaving`) | `vendor.openwop.misbehaving.memory-bomb` | Grows linear memory 64 MiB at a time until the host refuses, then traps. A host advertising `nodePackRuntimes.wasm.maxMemoryBytes` MUST emit `cap.breached` `kind: "wasm-memory"`. Drives `conformance-wasm-pack-memory-cap-breach` and `v2-wasm-memory-cap`. |
| `misbehaving-abi` (`vendor.openwop.misbehaving-abi`) | `vendor.openwop.misbehaving.abi-bomb` | Reports `openwop_abi_version` 999, which no host lists, so a conforming host refuses it at load. Drives `conformance-wasm-pack-abi-mismatch` and `v2-wasm-abi-reject`, which read the refusal from what it prevents: the pack in `nodePackRuntimes.wasm.loadedPacks`, and its node completing. |

---

## WASM sandbox probe fixtures

The `fixtures/wasm-sandbox/` sub-directory holds small WebAssembly modules, each a hand-written text module (`<name>.wat`) with its built `<name>.wasm`. They are NOT packs and are NOT seeded into a server: the server-free probe in `src/lib/wasm-sandbox-probe.ts` loads them directly to witness the sandbox isolation invariants (RFC 0035 §B; `SECURITY/invariants.yaml` `node-pack-sandbox-*`). Escape attempts and the capability gate are checked by inspecting each module's declared imports before instantiation; the memory bound by instantiating under a capped memory; isolated context by instantiating twice.

| Module | Expect | Consumed by |
| --- | --- | --- |
| `well-behaved-echo` | runs and returns its input | `sandbox-wasm-isolation.test.ts` |
| `well-behaved-host-fetch` | callable when `host-fetch` is granted; denied without the grant | `sandbox-wasm-isolation.test.ts` |
| `misbehaving-fs`, `misbehaving-env`, `misbehaving-network`, `misbehaving-process` | `sandbox_escape_attempt` with the matching escape kind | `sandbox-wasm-isolation.test.ts` |
| `misbehaving-capability-gate` | `sandbox_capability_denied`, naming the capability | `sandbox-wasm-isolation.test.ts` |
| `misbehaving-memory` | `sandbox_memory_exceeded` on access past the bound | `sandbox-wasm-isolation.test.ts` |
| `isolation-global` | no state shared between two instances | `sandbox-wasm-isolation.test.ts` |
| `misbehaving-timeout` | killed with `sandbox_timeout` by a worker-thread kill timer | `sandbox-wasm-timeout.test.ts` |

Both scenarios run at major 1 only and need no host.

---

## Connection pack fixtures

The `fixtures/connection-packs/` sub-directory holds canonical connection-pack manifests (RFC 0095, `kind: "connection"`) used as schema-level proof points (validated server-free against `../schemas/connection-pack-manifest.schema.json`) AND as the install payloads the capability-gated behavioral scenarios POST to the `POST /v1/host/sample/connection-packs/install` seam. They are NOT seeded into a server.

| Fixture                  | `provider.id` | Purpose                                                                                                                                                                |
| ------------------------ | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `connection-pack-github` | `github`      | Canonical positive manifest (oauth2 + pkce, read/write scope groups, MCP reach, the exempt `provider.auth.endpoints.token` endpoint URL). Drives manifest-valid, no-credential-material, reach-exclusive, provider-resolution, and write-reconsent scenarios. **v1 only for the resolution leg:** v1 settles a collision with a built-in by version precedence (`spec/v1/connection-packs.md:89`), so a host shipping a built-in `github` still installs this pack. |
| `connection-pack-acme-widgets` | `acme-widgets` | Same shape as the `github` pack over a **deliberately fictional** provider. Drives `v2-provider-conflict` (RFC 0177 §D.1). The id is fictional so that no host ships it built-in: at v2 the later registration of a bare id MUST be refused, so a real-world id made the fixture uninstallable on any host that shipped it — and the qualified-form leg recorded `blocked` on a host whose only fault was obeying §D.1. Suite 2.0.4. |
| `connection-pack-acme-widgets-rival` | `acme-widgets` | RFC 0233 §D: a second well-formed pack (`core.openwop.connections.acme-widgets-rival`) claiming the same fictional bare id. An operator who installs `connection-pack-acme-widgets` also attempts this one after it, so the host's registry shows a `connection_provider_conflict` refusal that `v2-provider-conflict` reads through `GET /connection-providers` without a seam. Never advertised in discovery `fixtures` (those name workflows). Both acme-widgets packs pin `engines.openwop: ">=2.0.0 <3.0.0"`: a range that admits major 1 would get v1 version precedence on a dual-major host instead of the v2 refusal (openwop-app's review, 2026-10-03). |
| `connection-pack-apihosts-valid` | `meta-ads` | Canonical positive `openapi`-reach manifest declaring a `provider.apiHosts` credential-egress allow-list (`["facebook.com"]`) — RFC 0120. Drives `connection-pack-apihosts` (the `apiHosts` schema + conditional-MUST + egress allow-list scenario). Negatives (IP/wildcard/port/single-label/uppercase entries, openapi-without-apiHosts) are inline mutations per suite convention. |

Negative manifests (credential material, mixed kinds, dual reach) are inline test data in the scenario files per suite convention — a deliberately-invalid fixture file would fail the automatic `fixtures-valid.test.ts` sweep.

---

## Node-pack runtime fixtures

The `fixtures/node-pack-runtime/` sub-directory holds v2 node-pack manifests for RFC 0203's `runtime.mcpServer` — the inline MCP Registry record a `language: "remote"` runtime may carry. They are read only by the corpus-coherence test `src/coherence/node-pack-mcp-server-record.test.ts` (spec-repo CI; never a host bundle) and validated server-free against `../schemas/v2/node-pack-manifest.schema.json`. None is seeded into a server. Every fixture is the RFC's positive example with one change, so each negative fails for its reason and nothing else (the test asserts every error sits under `/runtime`).

| Fixture | Contract |
| --- | --- |
| `positive-rfc-example` | The RFC 0203 positive example, verbatim runtime. MUST validate; its `mcpServer` MUST validate against the vendored upstream schema. |
| `positive-every-optional-member` | Adds every optional member (`$schema`, `title`, `websiteUrl`, `repository` with `id` + `subfolder`). Same contract. |
| `negative-sse` | `remotes[0].type: "sse"`. MUST be refused (Streamable HTTP only). |
| `negative-packages` | A `packages[]` install instruction. MUST be refused. |
| `negative-headers` | `remotes[0].headers` carrying an `Authorization` value. MUST be refused. |
| `negative-variables` | `remotes[0].variables` (an `isSecret` input). MUST be refused. |
| `negative-http` | An `http://` remote URL. MUST be refused. |
| `negative-templated-url` | `https://{tenant}.acme.example/mcp`. MUST be refused. |
| `negative-two-remotes` | Two `remotes[]` entries. MUST be refused (exactly one). |
| `negative-version-range` | `version: "^1.4.0"`. MUST be refused (exact SemVer). |
| `negative-meta` | `_meta`. MUST be refused. |
| `negative-icons` | `icons`. MUST be refused. |
| `negative-non-remote-language` | `mcpServer` under `language: "wasm"`. MUST be refused by the schema's `if`/`else`; the same manifest without `mcpServer` validates. |
| `negative-entry-mismatch` | `entry` ≠ `remotes[0].url`. Schema-valid (JSON Schema cannot compare two values); MUST be refused by the manifest validator (`src/lib/node-pack-runtime.ts`) with `pack_validation_failed`. |
| `upstream/mcp-registry-server-2025-12-11.schema.json` | Byte-for-byte copy of `https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json`, sha256 `3fba09590c99f61735d234822279f4223fab9e300c0a81e81c91ab62a4114de0` (fetched 2026-09-22). The test fails if the bytes drift. Re-vendor only with an RFC that re-pins the subset (RFC 0203 G1). |

---

## Trigger-event fixtures

The `fixtures/trigger-events/` sub-directory holds canonical external-event ingestion documents (RFC 0099) used as schema-level proof points — validated server-free against `../schemas/trigger-event.schema.json` (`trigger-event-*`) and `../schemas/trigger-subscription-registration.schema.json` (`trigger-subscription-registration-*`) by the `fixtures-valid.test.ts` sweep + the `trigger-ingestion.test.ts` scenario. They are NOT seeded into a server.

| Fixture                                      | Schema                                        | Purpose                                                                                                                            |
| -------------------------------------------- | --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `trigger-event-email`                        | `trigger-event.schema.json`                   | Canonical positive `source:"email"` TriggerEvent — `verified`, `contentTrust:"untrusted"`, an `AttachmentRef` with a host-internal `ref`. Drives the §F.1 one-of, AttachmentRef, and contentTrust shape assertions. |
| `trigger-event-stream`                       | `trigger-event.schema.json`                   | Canonical positive `source:"stream"` TriggerEvent (RFC 0127) — broker coordinates (`topic`/`partition`/`offset`/`key`) + `message` body, dedup key composed from the coordinates. Drives the stream-side schema assertions in `trigger-stream-cdc-sources.test.ts`. |
| `trigger-event-change`                       | `trigger-event.schema.json`                   | Canonical positive `source:"change"` TriggerEvent (RFC 0127) — REQUIRED `op:"update"` + `table`/`changelogId`/`before`/`after` row images, plus a `permittedPurposes` label (RFC 0128). Drives the op-REQUIRED negative + the label shape assertions in `trigger-stream-cdc-sources.test.ts` / `purpose-propagation.test.ts`. |
| `trigger-subscription-registration-email`    | `trigger-subscription-registration.schema.json` | Canonical positive registration (`source:"email"`, `workflowId`, `verification.mode:"required"`). Drives the registration shape assertions. |

Negative cases (cross-source sub-objects, raw attachment URLs, `Authorization` headers) are inline test data in `trigger-ingestion.test.ts` per suite convention — a deliberately-invalid fixture file would fail the automatic sweep.

---

## Event-log example fixtures

The `fixtures/event-logs/` sub-directory holds synthetic, public-safe v2 event logs: invented ids, timestamps and values, for a host or tool author to read and to test a log reader against. They are NOT `WorkflowDefinition`s, are NOT seeded into a server and add no rule; the normative text stays in `spec/v2/core/events.md`, `interrupt.md`, `runs.md` §Fork and `replay.md` §Suppression. The `fixtures-valid.test.ts` sweep (the `--offline` set) validates every event against `../schemas/v2/run-event.schema.json` and its payload against the `$defs` entry `run-event-payloads.schema.json` `_typeIndex` names, and checks that each run's log opens with `run.started`, has contiguous sequences from 0 and ends in exactly one terminal event, and that every `node.*` and `interrupt.*` event carries the envelope `nodeId`.

| Fixture | Contents |
| --- | --- |
| `v2-event-log-example` | Runs: `simple-complete` (start → node → `run.completed`); `approval-accept` (`node.suspended` + `interrupt.requested` → `interrupt.resolved` `action: accept`, `decision: granted` → `run.completed`); `approval-reject` (`action: reject` → `node.failed` `approval_rejected`, `retryable: false` → `run.failed` with `failedNodeId`); `replay-source` and `replay-fork`. `fork` holds the `forkRun` request, its `201` response and the child's `RunSnapshot` (validated against `run-snapshot.schema.json`), whose `parentRunId` names the source. `effectLedgers` holds both runs' `GET /runs/{runId}/effects` projections (`effect-ledger-projection.schema.json`): one `completed` attempt on the source and none on the replay fork, which is suppression as `v2-effect-seam-no-refire` reads it. No event records the fork itself: lineage is the `201` and the snapshot. |

## Interrupt-payload fixtures

The `fixtures/interrupt-payloads/` sub-directory (suite 2.36.0) holds canonical `InterruptPayload` documents — the `ctx.interrupt(payload)` wire shape — validated server-free against BOTH `../schemas/suspend-request.schema.json` and `../schemas/v2/suspend-request.schema.json` by the `fixtures-valid.test.ts` sweep. They are NOT seeded into a server. They pin the per-kind binding of `data` to `kind` (`spec/v1/interrupt.md` §Per-kind payloads; `spec/v2/core/interrupt.md`): before 2.36.0 the `data` union was an unbound `oneOf`, so the minimal `conversation.start` and `conversation.close` payloads (both `{ conversationId }`) matched two branches and failed, while a payload whose `data` belonged to another kind passed (COMPATIBILITY.md §3, 2026-09-22).

Unlike the other sub-directories, this one also carries **deliberately-invalid** files, prefixed `negative-`. The sweep asserts each is refused, and that its `data` validates under the kind the file name says it belongs to (`negative-<kind>-with-<data-kind>-data`), so a negative can only fail for the binding and never for being malformed on its own. The top-level `fixtures-valid.test.ts` workflow sweep reads the top level only, so these files never reach it.

| Fixture                                                   | Expect  | Purpose |
| --------------------------------------------------------- | ------- | ------- |
| `interrupt-payload-approval`                              | valid   | Minimal `kind:"approval"` — the four required `ApprovalData` fields. |
| `interrupt-payload-clarification`                         | valid   | Minimal `kind:"clarification"` — one question. |
| `interrupt-payload-external-event`                        | valid   | Minimal `kind:"external-event"` — `eventType` + `correlation`. |
| `interrupt-payload-custom`                                | valid   | Minimal `kind:"custom"` — `customKind` only (`payload` is optional in the schema). |
| `interrupt-payload-conversation-start`                    | valid   | Minimal `kind:"conversation.start"` — `{ conversationId }` only. **Failed before 2.36.0** (matched `ConversationStartData` and `ConversationCloseData`). |
| `interrupt-payload-conversation-exchange`                 | valid   | Minimal `kind:"conversation.exchange"` — `conversationId` + `prompt`. |
| `interrupt-payload-conversation-close`                    | valid   | Minimal `kind:"conversation.close"` — `{ conversationId }` only. **Failed before 2.36.0**, same double match. |
| `interrupt-payload-low-confidence`                        | valid   | Minimal `kind:"low-confidence"` — `agentId` + `threshold` + `observed`. |
| `negative-approval-with-clarification-data`               | refused | `kind:"approval"` carrying `ClarificationData`. Passed before 2.36.0. |
| `negative-conversation-start-with-conversation-exchange-data` | refused | `kind:"conversation.start"` carrying `ConversationExchangeData`. Passed before 2.36.0. |
| `negative-conversation-close-with-conversation-start-data`    | refused | `kind:"conversation.close"` carrying a `ConversationStartData`-only field (`title`). Passed before 2.36.0. |
| `negative-custom-with-conversation-start-data`            | refused | `kind:"custom"` carrying `{ conversationId }`. Refused before 2.36.0 too, but for the double match rather than the kind. |
| `negative-low-confidence-with-custom-data`                | refused | `kind:"low-confidence"` carrying `CustomData`. Passed before 2.36.0. |

---

## Eval-suite fixtures (RFC 0244)

The `fixtures/eval-suites/` sub-directory holds `AgentEvalSuite` documents (`../schemas/v2/agent-eval-suite.schema.json`), validated server-free by `v2-eval-trajectory-trials.test.ts`. They are not workflows, so the top-level sweep never reads them. A host that runs them seeds each verbatim, lists its id (the file stem) in discovery `fixtures`, and resolves `evalSuiteRef: "https://conformance.openwop.dev/eval-suites/<id>"` to it.

Every task targets **the scripted agent `core.conformance.agents.scripted`**. Its contract:

- `input.script` is an ordered list of `{ tool, arguments? }`. The agent makes exactly those tool calls, in order, each emitting `agent.tool-called` with `agentId: "core.conformance.agents.scripted"`, `toolName: tool` and `inputs: arguments`.
- Each call goes through the host's eval tool boundary. In a task with `fixtures.toolResponses`, the RFC 0244 §D selection and `onMiss` rules apply. Otherwise the host answers the call with its own `arguments`. No scripted call reaches a live tool or an external effect, except a miss on the counter tool under `onMiss: "live"` and a call to the memory tool (both below).
- After the last call the agent decides, and its output is `input.output`.

| Fixture | Facet | What the suite asserts |
| --- | --- | --- |
| `conformance-eval-trajectory` | `agents.evalSuite.trajectory` | each task's `trajectory` counts equal `lib/eval-trajectory.ts`'s grade of the script; an unmatched trajectory fails; a `kind: "trajectory"` task scores 1 or 0; the log carries one `agent.tool-called` per scripted call |
| `conformance-eval-trials` | `agents.evalSuite.trials` | `eval.started.trialCount: 3`; three `eval.scored` per task with `trialIndex` 0..2; the per-task `trials` block and `trialStats` equal the §B formulas; `totalCostUsd`, when served with bracketed priced usage, is at least the agent's cost over all three trials. Without the facet: `400 validation_error` at `createRun` |
| `conformance-eval-fixture-miss` | `agents.evalSuite.fixtureMatching` | `missed` reports `fixtureMissCount: 1`, `passed: false` and `score: 0` (summary and every `eval.scored`); `served` passes with no miss. That no live tool ran is shown by the counter fixtures below (RFC 0244 G2) |
| `conformance-eval-trajectory-gate` | `agents.evalSuite.trajectory` | RFC 0246: both tasks keep `score` 1 and `aggregateScore` 1; `path-matched` carries `gatedScore` 1 and `path-wrong` `gatedScore` 0; `gatedAggregateScore` 0.5; suite `passed: false` although `aggregateScore` clears `passScore` 0.6 |
| `conformance-eval-trajectory-gate-mean` | `agents.evalSuite.trajectory` + `agents.evalSuite.trials` | RFC 0246: two `eval.scored` with `score` 1 and `passed: false`; `trials.meanScore` 1, `gatedScore` 0, task `passed: false`; the summary carries `gatedAggregateScore` |
| `conformance-eval-fixture-error` | `agents.evalSuite.fixtureErrors` + `agents.evalSuite.fixtureMatching` | RFC 0245: two `agent.tool-called` and two `agent.tool-returned` for `conformance.eval:lookup`, paired by `callId`; the first return carries `error` with non-empty `code` and `message` and no `outcome` (`status: "error"` under `toolHooks.prePostEvents`), the second carries no `error` (`outcome` is optional; not `status: "error"` under tool hooks); `recovers` reports `fixtureMissCount: 0`. Without `fixtureErrors`: `400 validation_error`. That the agent saw an error and no live tool ran is not observable here (RFC 0245 G1, RFC 0244 G2) |
| `conformance-eval-counter-live` | `agents.evalSuite.fixtureMatching` | run twice, before and after `conformance-eval-counter-miss`: `fixtureMissCount` > 0; the two live `inc L` counts are consecutive; the second run's first `L` is the first run's last plus one (else `blocked`), and its `F` and `S` reads equal the first run's |
| `conformance-eval-counter-miss` | `agents.evalSuite.fixtureMatching` | the three `inc S` calls return `{served: 1}`, `{served: 2}`, then a tool error; `inc F` returns a tool error. Neither miss moves the live counter |
| `conformance-eval-efficiency-ungated` | `agents.evalSuite` | RFC 0244 §C never-gated: with all nine scripted calls in the log and `lean` passing, `busy` passes with `lean`'s score and the suite passes. A host MUST NOT fail either on `efficiency`, reported or not |
| `conformance-eval-memory-isolation` | `agents.evalSuite.trials` | RFC 0244 §B isolation: both reads of `seeded` return `seed`; of the four `trial-note` reads, two return `written` (each trial's read-back) and two return `null` (each trial's first read). A later trial reading `written` first saw an earlier trial's write. Fewer than two read-backs record `blocked` |
| `conformance-eval-gate-failing` | `agents.evalSuite` + `agents.deployment` | RFC 0082 §E: a `promote` of a `draft`, `test` or `staged` record of the scripted agent citing this run as `evalRunId` is refused `422 eval_gate_unmet`, and the record keeps its `state`, `channels` and `canaryPercent`. A summary that does not say `passed: false` records `blocked` |
| `conformance-eval-regression-base` | `agents.evalSuite.baselineSelection` + `regression` in `modes` | run first with `evalModes: [golden]`; the baseline of the candidate run |
| `conformance-eval-regression-candidate` | `agents.evalSuite.baselineSelection` + `regression` in `modes` (+ `regressionVerdict` for the §F legs) | run with `evalModes: [golden, regression]` and the base run as `baselineRunId`: both carriers name it, `scoreDelta` 1/3, `pairedTaskCount` 2, verdict neither `improved` nor `regressed`. Both fixtures share one `suiteId`, so a host's suite store resolves them by fixture id |
| `conformance-eval-recorded-source` / `conformance-eval-recorded-replay` / `conformance-eval-recorded-drift` | `agents.evalSuite.recordedFixtures` + `fixtureMatching` | RFC 0252, run in order source, replay, drift, then source again as a probe: the replay's `eval.started.fixtureRuns` echoes the map and its three counter outcomes equal the source's with `fixtureMissCount` 0; the drift counts one miss and fails; the probe's `inc R` is the source's plus one and its `read P` equals the source's. A counter that did not persist, or moved by more than two, records `blocked` |

**The counter tool `conformance.eval:counter` is conformance-RESERVED** (the pattern of `core.conformance.side-effect`). A host that lists either counter fixture, or any of `conformance-eval-recorded-source`, `conformance-eval-recorded-replay` and `conformance-eval-recorded-drift`, in discovery `fixtures` MUST, at its eval tool boundary:

- answer a call that reaches the live tool with inputs `{key, op}` as follows. `inc` adds one to a counter scoped to the caller's owner triple and `key`, then returns `{key, count}`. `read` returns `{key, count}` without changing it. A key never incremented reads `0`.
- keep that state for at least an hour, across eval runs;
- record `outcome` on `agent.tool-returned` for every counter call: the live `{key, count}`, or a served entry's `response` verbatim. A miss under `onMiss: "fail"` carries `error` instead.

The counter has no external effect, so serving it is safe on a production tenant. Two concurrent cuts on one tenant make the persistence check fail; the legs then record `blocked`, not a failure.

**`conformance-eval-gate-failing` declares an eval-gated promotion.** Whether a promote carries `requiredEval` is host policy, so listing this fixture in discovery `fixtures` is the host's statement that:

- its approval gate for `promote` of `core.conformance.agents.scripted` carries `requiredEval`, so the promote's `evalRunId` is verified as the `agents.deployment` facet requires;
- it holds at least one deployment record of that agent in `draft`, `test` or `staged`, readable at `GET /agents/core.conformance.agents.scripted/deployments` by the conformance credential, which also holds the `deploy:*` scope.

A host whose gate the suite cannot reach (no promotable record) records `blocked`. A host that promotes anyway fails, and has moved that record: reset it before the next cut.

**The memory tool `conformance.eval:memory` is conformance-RESERVED.** A host that lists `conformance-eval-memory-isolation` in discovery `fixtures` MUST, at its eval tool boundary:

- answer every call to it from the agent's memory for the current trial: the store the task's `fixtures.memorySeed` seeds (RFC 0004 `MemoryAdapter` entries) and the agent's own memory writes land in. It is never served from `toolResponses` and never counted as a fixture miss.
- answer `{op: "write", id, content}` by storing the entry and returning `{id}`, and `{op: "read", id}` by returning `{id, content}`, with `content: null` when the trial's memory holds no entry `id`;
- record `outcome` on `agent.tool-returned` for every memory call.

The tool reaches only the trial's eval memory, so it has no external effect. A host that answers it from a store other than the one its trials really use proves nothing about §B isolation, and the contract forbids it.

## OAuth provider fixtures

RFC 0199 adds `provider.issuer`, `provider.pkce` and the two issuer-less providers (`issuerlessProviders[]`) the distinct-redirect-URI leg needs; the endpoints a host actually talks to are supplied at run time by the `oauth/authorize-start` seam, which points them at the suite's authorization-server double (`src/lib/oauth-as-double.ts`).

The `fixtures/oauth-providers/` sub-directory holds synthetic OAuth provider definitions used to prove the RFC 0047 `host.oauth` authorization-code roundtrip end-to-end **without a live IdP**. They are NOT `WorkflowDefinition`s and are NOT seeded as workflows — they parameterize the behavioral roundtrip scenario, which drives the host's `POST /v1/host/sample/oauth/authorize-code-roundtrip` seam against the provider's `authUrl`/`tokenUrl` (served by a conformance test double).

| Fixture     | `provider.id` | Purpose                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ----------- | ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `synthetic` | `synthetic`   | The ONE canonical synthetic provider. Real providers differ only in `authUrl`/`tokenUrl` with no provider-specific grant/exchange quirks on the wire, so a single parameterizable provider exercises the whole authorization-code dance. Carries a canned `exchange` (authorization code, state, PKCE verifier, redirect URI, and a canary `tokenResponse`) so the paired `oauth-authorization-code-roundtrip.test.ts` can assert RFC 0047 §C + §C.2 redaction — none of those values may appear on a run-visible surface. A provider-specific quirk fixture is added only if one ever materializes. |

---

## Prompt-template fixtures

The `fixtures/prompt-templates/` sub-directory holds canonical PromptTemplate documents (per RFC 0027 §A) used as schema-level proof points (validated server-free against `../schemas/prompt-template.schema.json`). They are NOT seeded into a workflow store. They exist so the `prompt-template-shape` scenario has stable positive fixtures, the secret-redaction + trust-marker conformance scenarios have known fixture templateIds to compose against (when a host advertises `capabilities.prompts.supported: true` + `observability: "full"`), and follow-up RFCs (RFC 0028 prompt packs, RFC 0029 resolution chain) can reference a stable shared fixture set.

| Fixture                               | `templateId`                          | Purpose                                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `conformance-prompt-writer-system`    | `conformance.prompt.writer-system`    | Minimal `kind: "system"` template with no variables. Asserts positive round-trip against the canonical schema.                                                                                                                                                                                                                                                                                    |
| `conformance-prompt-secret-redaction` | `conformance.prompt.secret-redaction` | `kind: "user"` template carrying a `source: "secret"` variable. Drives `prompt-composed-secret-redaction` scenario; the host's compose seam binds `apiKey` to a canary-marker secret and the scenario asserts the `[REDACTED:<secretId>]` marker appears in `prompt.composed` payload.                                                                                                            |
| `conformance-prompt-trust-marker`     | `conformance.prompt.trust-marker`     | `kind: "user"` template with a `source: "input"` variable. The conformance compose seam tags the binding `meta.contentTrust: "untrusted"` so the `prompt-composed-trust-marker` scenario asserts `<UNTRUSTED>...</UNTRUSTED>` wrapping + `contentTrust: "untrusted"` propagation.                                                                                                                 |
| `conformance-prompt-schema-hint`      | `conformance.prompt.schema-hint`      | `kind: "schema-hint"` template — structured-output directive instructing the model to emit a specific JSON shape. Variable-free. Used by the `prompt-all-four-kinds-events` scenario to exercise the schema-hint dispatch slot on the reference workflow-engine's `local.sample.demo.mock-ai` node.                                                                                               |
| `conformance-prompt-few-shot`         | `conformance.prompt.few-shot`         | `kind: "few-shot"` template carrying two Q/A exemplar pairs (coffee + tea). Variable-free. Used by the `prompt-all-four-kinds-events` scenario as the FIRST entry of the multi-entry `fewShotPromptRefs[]` array — exercises `slotIndex: 0` of the resolver's per-index lookup.                                                                                                                   |
| `conformance-prompt-few-shot-2`       | `conformance.prompt.few-shot-2`       | Second `kind: "few-shot"` template carrying two Q/A exemplar pairs (chocolate + cheese). Variable-free. Used by the `prompt-all-four-kinds-events` scenario as the SECOND entry of the multi-entry `fewShotPromptRefs[]` array — exercises `slotIndex: 1`. The regression pin for `fewShotPromptRefs[slotIndex]` per-index resolution; a host that hard-codes `[0]` silently drops this template. |
| `conformance-prompt-writer-user`      | `conformance.prompt.writer-user`      | Minimal `kind: "user"` template paired with `conformance.prompt.writer-system` to give the four-kinds fixture a kind-accurate user slot. Variable-free; renders verbatim.                                                                                                                                                                                                                         |

Fixture invariants enforced by `fixtures-valid.test.ts`:

1. Every file under `prompt-templates/` validates against `prompt-template.schema.json`.
2. Every file declares a non-empty `templateId`.
3. Any fixture declaring a `source: "secret"` variable MUST carry the `secret-redaction` tag — the prompt-composed-secret-redaction scenario discovers fixtures by tag, so an untagged fixture would silently bypass redaction assertions.

Prompt-template fixtures are exercised by the server-free `fixtures-valid.test.ts` scenarios — adding one runs the schema validator against it automatically. Capability-gated behavioral scenarios (`prompt-composed-secret-redaction`, `prompt-composed-trust-marker`) skip cleanly when the host doesn't advertise `capabilities.prompts.supported: true` + `observability: "full"`.

---

## A2UI v0.9 surface fixtures (RFC 0209)

The `fixtures/a2ui-v09/` sub-directory (suite 2.36.0) holds A2UI v0.9 surfaces — ordered runs of server-to-client messages in the OpenWOP profile of the basic catalog. They were written for the `ui.a2ui-surface` envelope kind RFC 0255 deleted; they now exercise the same profile as an interrupt form (`schemas/v2/interrupt-form.schema.json`; `interrupt.md` §Forms). They are NOT `WorkflowDefinition`s and are NOT seeded into a server. The corpus gate (`src/coherence/a2ui-v09-profile.test.ts`) validates the positive against the profile and each of its messages against the vendored upstream schemas; each negative must fail the profile AND pass a copy of the profile with only the restriction under test removed, so it can fail for no other reason. Like `interrupt-payloads/`, this directory carries deliberately-invalid `negative-` files; the top-level workflow sweep never reads sub-directories.

| Fixture | Expect | Upstream A2UI | Purpose |
| --- | --- | --- | --- |
| `positive-approve-brief` | valid | valid | `createSurface` + `updateComponents` (`Column` root, `Text`, `TextField` with a `required` check, `DateTimeInput`, `ChoicePicker`, `CheckBox`, `Button` → `resume` with a bound `context`) + `updateDataModel`. |
| `negative-functioncall-openurl` | refused | accepted | `Button.action` is the `functionCall` arm calling `openUrl` (`a2ui-action-confinement`). |
| `negative-event-name-deleteall` | refused | accepted | `event.name: "deleteAll"`, outside `resume` / `exchange`. |
| `negative-textfield-obscured` | refused | accepted | `TextField.variant: "obscured"` (`a2ui-surface-no-secret-input`). |
| `negative-image-component` | refused | accepted | an `Image` component (URL fetch; `a2ui-surface-no-network-egress`). |
| `negative-theme-iconurl` | refused | accepted | `createSurface.theme.iconUrl`. |
| `negative-formatstring-label` | refused | accepted | a `Text.text` that is a `formatString` FunctionCall (`a2ui-surface-no-code-exec`). |
| `negative-extra-property` | refused | refused | an `onClick` property on a component (closed objects). |
| `negative-foreign-catalog` | refused | n/a | a `catalogId` outside the pinned basic catalog. |

The `fixtures/upstream/a2ui-v0.9/` sub-directory vendors `server_to_client.json`, `catalogs/basic/catalog.json` and `common_types.json` from a2ui.org byte for byte, pinned by SHA-256 (RFC 0209 §References; its `README.md` records the URLs, fetch date and the Apache-2.0 notice). They are read only by the corpus gate.

## Upstream A2A v1.0.1 schema source (RFC 0205)

The `fixtures/upstream/a2a-v1.0.1/` sub-directory vendors `a2a.proto` from the A2A repository at tag `v1.0.1`, byte for byte, pinned by SHA-256 (`e195bf96ab630c69797851970203e1b2b6b19528f2e9803b7d904b91a5104016`). A2A publishes no normative JSON Schema of its own, so `schemas/v2/part.schema.json` and `schemas/v2/artifact.schema.json` are transcribed from this file. The corpus gate `src/coherence/a2a-parts-schemas.test.ts` checks the digest and compares each schema's member names with the fields of `message Part` and `message Artifact`, so a transcription slip fails the gate. Its `README.md` records the source URL, fetch date and the Apache-2.0 notice. Do not edit it; moving to a later A2A minor re-vendors the file and re-transcribes both schemas. It is read only by the corpus gate and is not seeded.

---

## References

- [`README.md`](./README.md) — running the suite
- [`coverage.md`](./coverage.md) — which scenarios consume which fixtures
- `../schemas/workflow-definition.schema.json` — every top-level fixture validates against this
- [`spec/v2/core/runs.md`](../spec/v2/core/runs.md) — the run operations the fixtures exercise
- [`spec/v2/core/interrupt.md`](../spec/v2/core/interrupt.md) — approval, clarification and credential interrupts
- [`spec/v2/core/idempotency.md`](../spec/v2/core/idempotency.md) — the semantics the idempotent fixture exercises
- [`spec/v2/core/replay.md`](../spec/v2/core/replay.md) — replay and fork, used by the replay fixtures
