## [2.51.9] — 2027-01-01 — openwop-app witnesses triggerBridge again

- **No suite change.** openwop-app's certified 2.51.8 production cut is checked in and restores the triggerBridge witness.

## [2.51.8] — 2026-12-31 — RFC 0256 Accepted

- **RFC 0256 is Accepted.** openwop-app's certified 2.51.6 side-revision cut is the witness. No scenario changes.

## [2.51.7] — 2026-12-29 — Registries can publish front-end plugin packs

- **Four corpus legs for the front-end plugin version manifest.** `frontend-plugin-schemas` checks that a signed `frontend-plugin` version manifest validates, that one carrying `runtime` or a non-conforming `uiPlugins[]` entry does not, and that a signed bare manifest validates; `v2-one-signing-scheme` now covers `frontend-plugin-manifest` too. No host scenario changes.

## [2.51.6] — 2026-12-22 — Tool-turn crash point may be simulated

- **`crashAfterDispatch` is defined by what recovery sees, not by a process exit.** `fixtures.md` §"The tool-turn fixture" lets a host end the node's execution in-process on three conditions: the abandoned execution's in-memory state is discarded and recovery reads only the durable record; the abandoned execution emits nothing further; and recovery runs through the host's ordinary dead-worker reclaim path with the indexed call really dispatched. No scenario behaviour changes. Ruled on openwop-app's question.

## [2.51.5] — 2026-12-22 — Clarification bound leg covers limits up to 8

- **The `v2-tool-clarification` bound leg drives limits up to 8.** It answers `limit + 1` clarify rounds and checks that at most `limit` clarification interrupts were raised; before this it capped at 3, so openwop-app's advertised limit of 5 recorded the leg `inapplicable`. The leg's timeout scales with the cap.

## [2.51.4] — 2026-12-22 — OIDC bound approver for trust-approver

- **`v2-turn-trust-approver` can present the bound person as an OIDC bearer.** With `OPENWOP_TEST_BOUND_OIDC_SUB` set and the host's `oidc` lane listing `OPENWOP_TEST_OIDC_ISSUER_URL`, the bound-person leg stands up the suite's harness issuer, mints an ID token (`nonce`, `auth_time`) for that subject and sends it as `Authorization`, merged with `OPENWOP_TEST_BOUND_APPROVER_HEADERS`. The issuer closes after the file, so a single-worker run never holds the port the two OIDC scenarios use. Unset, the leg behaves as in 2.51.3. Reported by openwop-app, whose conformance boot has cookies off.

## [2.51.3] — 2026-12-21 — Trust-approver runs created by a person

- **`v2-turn-trust-approver` creates, reads and approves its runs as one person.** `OPENWOP_TEST_BOUND_CREATOR_API_KEY` is that person's API key (the same person as `OPENWOP_TEST_BOUND_APPROVER_HEADERS`). Created with the suite's own key, a host that refuses the write because no person stands behind the creator records the leg `blocked` with that instruction, not a failure; the rest of the suite keeps its principal. Reported by openwop-app on its phase-2b run.

## [2.51.2] — 2026-12-21 — Session approvers for untrusted tool turns

- **`v2-turn-trust-approver` authenticates approvers as sessions when the operator supplies them.** `OPENWOP_TEST_BOUND_APPROVER_HEADERS` and `OPENWOP_TEST_SECOND_PRINCIPAL_HEADERS` take a JSON object of headers (a session cookie and any CSRF header) sent verbatim with no default credential. Without a session, a host that refuses the run creator's own API key records the bound-person leg `blocked`. API keys and the interrupt token stay in the must-be-refused legs. Contract: `fixtures.md` §"The tool-turn fixture". Ruled on openwop-app's report that it accepts the approval only from a signed-in session.

## [2.51.1] — 2026-12-20 — Tool-turn witness reads v2 event names

- **`lib/tool-turn-witness.ts` maps event names through the major-2 profile.** A v2 run log carries `agent.tool-called` / `agent.tool-returned` (`spec/v2/event-codemap.json`); 2.51.0 matched the era-1 names. The clarification leg could not pass on a conforming host, and the "no call" halves of the inline-text and unknown-name legs passed without looking. A self-test now pins the v2 names. Each leg's effect receiver closes before the next leg opens one, so a pinned receiver port no longer hits `EADDRINUSE`. Reported by openwop-app on its phase-2a run.

## [2.51.0] — 2026-12-20 — The tool-turn contract (RFC 0256)

- **Six RFC 0256 scenarios.** `v2-tool-admission-order`, `v2-turn-trust-approver`, `v2-tool-turn-replay`, `v2-tool-turn-recovery`, `v2-tool-clarification` and `v2-provider-tool-suppressed` drive the new `conformance-tool-turn` fixture. Each is gated on its facet (`aiProviders.toolAdmission`, `toolHooks.turnReplay`, `limits.clarificationRounds`, a `providerExecuted` seam) and is `inapplicable` on a host that advertises none. The judges are in `lib/tool-turn-witness.ts`.

## [2.50.5] — 2026-12-20 — A multi-region host names the deciding region

- No scenario change. The contract adds the optional `OpenWOP-Claim-Region` response header and `idempotency.multiRegion.regions` (RFC 0261 §A.4); the planned `v2-idempotency-multi-region-claim` scenario waits on a host that advertises `multiRegion`.

## [2.50.4] — 2026-12-19 — RFC 0266 Accepted

- **`openwop.requirement.0266.registers-v2`, `.prose-homes` and `.v2-from-v2` are registered.** Six coherence legs in `v2-normative-home-gate.test.ts`: both v2 registers validate against their own schemas and a malformed one is refused; a v1-only document name, or a v1 seed stamp, planted in a v2 schema fails `check-v2-self-contained`. RFC 0266 is Accepted on openwop-app's certified 2.50.3 cut.

## [2.50.3] — 2026-12-19 — RFC 0266 §E.1 has a witness

- **`openwop.requirement.0266.registry-v2-first` is registered.** Two coherence legs in `v2-normative-home-gate.test.ts` run `check-v2-self-contained --registry` on a discovery-document file: a v2-first document passes, and one naming protocol `1.0` or lacking `endpoints.v2` fails. No host scenario changed.

## [2.50.2] — 2026-12-14 — registry-public reads protocol 2.0

- **`registry-public` expects `protocolVersion` `2.0`** in the packs.openwop.dev discovery document (RFC 0266 §E.1). It still expected `1.0`, so the opt-in check (`OPENWOP_TEST_PUBLIC_REGISTRY=true`) and the scheduled Conformance Soak had failed since 2026-11-26.

## [2.50.1] — 2026-12-14 — A synthetic v2 event-log example

- **`fixtures-valid` checks a synthetic v2 event log.** `fixtures/event-logs/v2-event-log-example.json` (invented ids and values) covers a completed run, an approval accepted and rejected, and a replay fork with its effect ledgers. Each event and payload is validated against `schemas/v2`, with sequence, terminal-event, `nodeId` and fork-lineage checks. No rule changes.

## [2.50.0] — 2026-11-29 — The suite measures major 2 only

- **Major-1 scenarios removed (RFC 0266 §D).** 439 major-1-only files (of 679) and 34 helper modules only they used; `major-1-retired.json` lists them. `registry-public` probes packs.openwop.dev, not a host, so it stays. 240 files remain, all at major 2; `OPENWOP_TARGET_MAJOR` unset now means 2.
- **The CLI refuses major 1.** `--target-major 1`, a host that advertises only 1.x, and `--bundle-version 2` (its schema was a flat v1 file) exit 2 naming 2.49.16, the last suite that measures major 1. A dual-stack host whose `preferredVersion` is 1.x is measured at major 2.
- **No suite file reads a flat v1 schema.** `fixtures-valid`, `audit-log-integrity`, `audit-anomaly-shape`, `tool-descriptor-shape`, `tool-catalog-projection`, `tool-catalog-compact-projection`, `v2-webhook-delivery-shape` and the dead-letter judge read `schemas/v2/` through the new `SCHEMAS_V2_DIR`.
- **`fixtures-valid` judges by v2, and found 18 fixtures v2 refused.** Three trigger events took the v2 id grammar and a pack manifest took `kind`. Fourteen workflows carry five suite annotation keys in `metadata`; the keys are named, any new one is refused, and they are stripped before validation.
- **Requirement ids retire with major 1.** The registry generator accepts an id minted only by a file in `major-1-retired.json` (or a listed `legs` id); `scenario-majors.json` checks each listed file targeted only major 1 at `v2.49.16`. Five alias rows into removed files move to `major1RetiredAliases`.

## [2.49.16] — 2026-11-25 — coverage.md names the v2 audit path

- **Docs only.** `coverage.md`'s audit-log integrity rows name `GET /audit/verify` (major 2), with `/v1/audit/verify` kept as the major-1 path. No scenario changed.

## [2.49.15] — 2026-11-25 — Critical security invariants at major 2

- **Five new v2 scenarios.** `v2-webhook-tenant-isolation`, `v2-attribution-host-derived`, `v2-exec-not-protocol-tier`, `v2-connection-pack-manifest-guards` and `v2-runner-frame-credential-free` witness critical `SECURITY/invariants.yaml` rules at major 2; 13 invariants re-point to existing v2 legs that already assert them.

## [2.49.14] — 2026-11-25 — The composed createRun body validates

- **`spec-corpus-validity`.** Two legs: a minimal valid `POST /runs` body passes the composed requestBody schema, and a body with an unknown top-level field fails it. No host-facing scenario change.

## [2.49.13] — 2026-11-25 — No scenario change

- No scenario change. The vendored v2 schemas and API documents lose their v1-derivation markers and headers (RFC 0266 §C).

## [2.49.12] — 2026-11-25 — No scenario change

- No scenario change. Schema descriptions now carry the rules RFC 0266 moved out of frozen v1; the suite's vendored schemas change accordingly.

## [2.49.11] — 2026-11-25 — RFC 0266 §B.1 legs in the normative-home gate

- **`v2-normative-home-gate`.** New legs for `openwop.requirement.0266.no-v1-rule-citation`: `check-v2-self-contained` fails on an unlisted v1 citation in `spec/v2`, `schemas/v2` or `api/v2`, and on a stale allow-list row. No host-facing scenario change.

## [2.49.10] — 2026-11-25 — A host that names no major is measured at major 2

- **`--target-major` fallback.** When a host names no major (no reachable discovery, or neither `preferredVersion` nor `protocolVersions`), the suite now runs major 2 instead of 1. v1 ended on 2026-10-04 (RFC 0234); RFC 0168 §D removes the 1.x target at end of support. Hosts that advertise their versions are measured as before.
- **Registers.** Corpus checks read the RFC 0266 §A v2 registers (`spec/v2/deprecations.json`, `spec/v2/major-1-migrations.json`); no scenario change.

## [2.49.9] — 2026-11-25 — Four legs catch the sabotage they missed

- **`v2-run-list`.** `0182.run-list.filter-exact` creates a `conformance-failure` run after the `conformance-noop` one, so a host that ignores `workflowId` lists it. On a store holding only noop runs the leg could not fail.
- **`v2-mcp-tasks`.** `0198.task-id-is-run-id` refuses a `taskId` that carries a raw `/`. Unprojecting an unprojected id returns it unchanged, so a host returning the raw run id passed.
- **`v2-webhook-durable-delivery`.** `0188.dead-letter-content-free` validates the page against `webhook-dead-letter-page.schema.json`. The key-name check alone passed a record holding the delivered body under another name.
- **`v2-approval-reject-disposition`.** `0223.quorum-reject-fails-run` asserts the gate is still open right after the first reject. A host whose first reject decided the gate answered the second vote 409 and the leg recorded `blocked`.

## [2.49.8] — 2026-11-22 — RFC 0260 Accepted

- No scenario change. The corpus records RFC 0260 Accepted on openwop-app's certified 2.49.7 cut; the packed gap register and status surfaces change.

## [2.49.7] — 2026-11-17 — Five normative-home legs can fail on their own rule

- **`v2-normative-home-gate`.** The RFC 0263 G3 backfill found five legs that stayed green with their rule removed: `0189.home-class`, `0189.content-predicate`, `0191.home-marker` and `0189.deadline-live`, because an earlier rule refused the same fixture, and `0190.budget-denominator`, which read only a summary line. Each sabotage leg now runs on a probe document that passes every other rule, and asserts the reason its own rule prints. The scratch corpus copies `RFCS/`, `deadline-live` admits the undeclared family so only the deadline can exit 1, and the denominator leg compares the measured rows with the RFC 0190 §A set.

## [2.49.6] — 2026-11-16 — Skipped legs keep ids minted by a helper

- **Registry.** `generate-requirement-registry.mjs` resolves ids built by a one-parameter template helper (`const R = (slug) => \`openwop.requirement.NNNN.${slug}\``), whether passed to `req()`, to a helper, or bound to a `const` in the test body. 86 legs in 13 files that had no `explicitId` now carry one, so a leg that soft-skips before its first `req()` records its disposition under its own id (the RFC 0259 leg-4 failure, 2.49.4, in general form). Assertions are unchanged.

## [2.49.5] — 2026-11-16 — No scenario changes

- **Contract only.** The packed `spec/v2/declaration.json` re-derives three adoption values from openwop-app's certified 2.49.1 bundle (RFC 0264). Scenarios are unchanged from 2.49.4. A host that does not advertise `budget` or `production` (gated since 2.49.0) must list `family.budget` / `family.production` in `OPENWOP_OPTED_OUT_PROFILES`.

## [2.49.4] — 2026-11-15 — RFC 0259 legs keep their ids on a skip

- **RFC 0259.** `v2-interrupt-resolved-via` used `R('slug')` to build its ids. `generate-requirement-registry.mjs` resolves only literals and `const`s bound to them, so all seven legs were registered with no `explicitId`. A leg that soft-skipped before its first `req()` (leg 4 on a host that mints no `tokenRef`) then filed under its title-derived id, and no bundle row named `0259.token-ref-opaque`. The ids are now module-level literals; assertions are unchanged.

## [2.49.3] — 2026-11-15 — No scenario changes

- **Contract only.** The packed `spec/v1/gaps.json` closes RFC 0263 G5. The suite's scenarios are unchanged from 2.49.2.

## [2.49.2] — 2026-11-15 — No scenario changes

- **Contract only.** The packed `spec/v2/declaration.json` re-derives `eventLog` adoption as `single-witness` from the reference host's certified 2.49.1 bundle (RFC 0264). The suite's scenarios are unchanged from 2.49.1.

## [2.49.1] — 2026-11-14 — Compare RFC 0258 records structurally

- **RFC 0258.** `lib/bounded-loopback-witness.ts` compared `JSON.stringify` output, so object key order mattered. `0258.approval-data-loopback` and `0258.history-from-log` failed on a host that persists through Postgres `jsonb`, which reorders keys. The judges now use structural equality, where array order still counts, and a self-test runs a key-reordered log through both. Reported by openwop-app-14 and openwop-app-88.

## [2.49.0] — 2026-11-14 — Gated legs for eventLog, budget and production

- **`v2-event-log-family`** (gated on `eventLog`). The era is stamped on runs created by createRun and by forkRun. The poll cursor contract holds at every position of a settled log. Event types are codemap names or registered vendor types.
- **`v2-budget-accounting`** (gated on `budget`).
  - `consumed` is derived from `agent.tool-called`.
  - The reserved limit is the one every accounting event names.
  - `threshold-crossed` is emitted once, at the policy percent.

  The judge is `lib/budget-accounting-witness.ts`, with a sabotage self-test.
- **`v2-production-profile`** (gated on `production`). Five same-key create retries replay without a second run. An expired run answers `404 not_found` or `410 run_expired`; this leg needs the operator.
- **`v2-secrets-run-witness`** gates on the `secrets` record before `secrets.runSecrets`. The verdict is unchanged; the change is so RFC 0264's derivation counts a host that passes.

## [2.48.1] — 2026-11-14 — Fix the telemetry shape leg

- **RFC 0262.** `v2-telemetry-export` (`0262.shape`): the positive records now carry `until`, because the schema requires it while a family is `experimental`. Before this fix the leg failed on every host. Reported by openwop-app-88 and openwop-app-14.

## [2.48.0] — 2026-11-13 — Compensation unwind and derived adoption

- **RFC 0265.** `v2-compensation-unwind`: five host legs gated on `compensation` and the `conformance-compensate-unwind` fixture (legs 3 and 5 also on `idempotency`), reading only the event log, `GET /runs/{runId}/compensation`, `GET /runs/{runId}/effects` and a replay fork. The judges live in `lib/compensation-unwind.ts`, with a self-test that includes sabotage cases.
- **RFC 0264.** `v2-core-adoption-derived` (coherence) drives `scripts/derive-core-adoption.mjs` on fixture trees: a derived value against a hand edit, missing, stale and overdue review rows, and a renewal that only changes the date.

## [2.47.0] — 2026-11-13 — Cache-key recipe 2, telemetry export, sabotage ledger

- **RFC 0260.** `v2-replay-llm-cache-key`: a server-free shape leg, an unaided implies-idempotency leg, and four host legs on `GET /runs/{runId}/effects` (key recorded, parameters in the key, stable, portable), gated on `replay.llmCacheKeyRecipe` and the `conformance-llm-cache-key` fixture. Judges in `lib/llm-cache-key-2.ts`.
- **RFC 0262.** `v2-telemetry-export`: a server-free shape leg and five legs against the suite OTLP collector (run span, node span, `traceparent`, no secret in spans, GenAI attributes), gated on the `telemetry` family.
- **RFC 0263.** `v2-sabotage-ledger` (coherence) drives `check-accepted-predicate` rules 5 and 6 on fixture trees, with positive and negative controls.

## [2.46.44] — 2026-11-08 — Bounded loopback and resolvedVia go Active

- **RFC 0258.** `v2-bounded-loopback`: a server-free shape leg and six host legs (re-arm, history from the log, `ApprovalData.loopback`, withdraw, fail on exhaustion, replay re-arm), gated on the `loopback` family and the `conformance-loopback-refine` / `-fail` fixtures. Judges in `lib/bounded-loopback-witness.ts`.
- **RFC 0259.** `v2-interrupt-resolved-via`: a server-free shape leg and six host legs on the `readInterruptToken` seam, gated on `interrupt.resolvedVia`.

## [2.46.43] — 2026-11-04 — Two RFCs filed as Draft: bounded loopback and resolvedVia

- **No suite change.** RFCs 0258 and 0259 add gap rows, which change the packed `spec/v1/gaps.json` and `CORPUS-STAMP.json`; no scenario, fixture or schema moves.

## [2.46.42] — 2026-11-03 — The fresh chain pack is exact-pinned (RFC 0253)

- **`freshChainPack` pins its node** (`core.noop@1.0.0`). At 2.46.41 it referenced `core.noop` with no version, which `workflow-chain-packs.md` §Exact pins makes a host refuse, so a conforming host failed the chain apply, read-back and conflict legs.
- **`packContentViolations` checks chain pins**, and a self-test fails an unpinned or ranged node reference.

## [2.46.41] — 2026-11-02 — Every terminal skipped ends completed (RFC 0257)

- **New scenario `v2-all-terminals-skipped` (RFC 0257).** `0257.shape` (server-free) and five host legs: a trigger-rule skip, a condition skip with its positive control, a replay fork, and a `core.subWorkflow` parent. Each leg gates on its fixture in `fixtures[]`.
- **New fixtures** `conformance-error-route-only`, `conformance-all-terminals-skipped` and `conformance-subworkflow-skip-parent`, with catalog rows and contracts in `fixtures.md`.
- **Judges** in `lib/skipped-terminals-witness.ts` with five self-tests. Before merge every host leg failed its targeted sabotage on a fake host and passed a conforming one.

## [2.46.40] — 2026-11-01 — No suite change

- **Version only.** Ships with corpus 2.46.40, which closes two gap-register rows; no scenario, fixture or library changed.

## [2.46.39] — 2026-10-31 — Read back an installed pack (RFC 0253)

- **New scenario `v2-proposal-pack-readback` (RFC 0253).** A server-free leg (`0253.shape`) and eleven host legs gated per pack kind on `agents.proposals` with `clientDrafts` and the kind in `artifactKinds` and `readback`: inertness, apply, byte-match, §D refusals, install conflict, cross-tenant reads.
- **Judges** in `lib/proposal-pack-readback-witness.ts` with eight self-tests. A §D refusal at submit counts when nothing installs. Before merge every host leg failed its targeted sabotage on a fake host and passed a conforming one.
- **`v2-unadvertised-operation-not-found`** gains `0253.unadvertised-not-found`: `GET /installed-packs/{packName}` is `404 not_found` when `readback` lists no pack kind.

## [2.46.38] — 2026-10-31 — Last AI Envelope names out of v2 descriptions

- **No suite change.** The cycle carries description-only edits to six v2 schemas and facets, which change the packed `@openwop/spec-artifacts`.

## [2.46.37] — 2026-10-31 — One clarification resume value

- **New scenario `v2-clarification-resume-answers`.** Gated on `conformance-clarification`: the array `{ answers: [{ id: "q1", answer: "blue" }] }` resolves the clarification with a 2xx and the run completes. Before this, only the form row resolved a plain clarification shape at major 2.
- **Fixture text.** `fixtures.md` §conformance-clarification and the fixture's description name the array, not the keyed `{answers: {q1}}`.
- **Coherence.** `v2-retirement-gate` covers the published steward-deletion census: the scan may fall below it, never rise above it, and a new row must match.

## [2.46.36] — 2026-10-31 — The AI Envelope is deleted from v2

- **Envelope scenarios removed (RFC 0255).** Ten major-2 envelope and A2UI files are deleted, and their ids carry tombstones naming `openwop.correction.v2.5`. `v2-structured-output-advertisement` and `v2-limits-clarification-rounds-advertisement` replace the advertisement files they re-point, with alias rows. Major-1 scenarios are unchanged.
- **New scenarios.** `v2-envelope-surfaces-absent` (unaided) refuses a discovery document that still publishes a deleted family or limit. `v2-provider-output-reliability` drives the attempt-accounting fixture through truncation, exhaustion and refusal; the fixture's mock gains a `refusal` script kind.
- **Fixture.** `conformance-stream-text` runs `core.conformance.stream-text` and names no prompt. A host serving the mock without the fixture records `blocked`.
- **New scenario `v2-interrupt-form-rules` (RFC 0255 §E).** Gated on the fixtures `conformance-interrupt-form`, `-refused` and `-unbound`, and inapplicable on a host advertising none of them. It asserts that a form arrives unchanged beside `questions`, that it resolves with `{ answers: [{ id, answer }] }`, and that neither probe is raised with its form. The corpus file `a2ui-v09-profile` gains three `0255.interrupt-form-*` legs.
- **Filings.** The cycle carries the RFC 0255 and 0256 filings and the RFC 0255 §D licence. `requirement-aliases.json` gains a `tombstones` map: an id the sources no longer mint needs an alias or a tombstone naming the `steward-deletion` row that deleted its surface.

## [2.46.35] — 2026-10-29 — MyndHyve's legacy runtime retired

- **Registers.** MyndHyve's legacy `workflow-runtime` (`api.myndhyve.ai`) retired on 2026-10-29; MyndHyve runs on the openwop-app white-label. Register rows that measured the legacy host close or re-gate, so the packed `spec/v1/gaps.json` changes.
- **New scenario `v2-deployment-lifecycle` (RFC 0082 §B, §C, §E, §F).** It drives `core.conformance.channel-agent` through `listAgentDeployments` and `transitionAgentDeployment`, plus runs and a replay of the existing fixture `conformance-agent-channel-dispatch`, with no seam. Fourteen legs:
  - `0082.list-valid`: the list answers 200 and every record validates against `agent-deployment.schema.json`.
  - `0082.pin-recorded`: the run's `agent.invocation-started` carries `resolvedChannel: stable` and a version active on it.
  - `0082.scope-fail-closed`: a promote sent with `OPENWOP_TEST_LOW_SCOPE_KEY` (no `deploy:*`) is refused `403 forbidden` and the record does not move. If the key is unset, the leg records `blocked`.
  - `0082.transition-illegal-refused`: `pause` and `deprecate` of a draft are refused and the record does not move.
  - `0082.state-unadvertised-refused`: an otherwise legal transition into a state missing from `states` is `400 validation_error`.
  - `0082.transition-legal`: the promotion path answers 200 at each step with a valid record in the target state.
  - `0082.replay-pin-reread`: after that promote moves `stable`, a replay of the first run still records its original version.
  - `0082.canary-adjusted` (with `canary`) and `0082.canary-unsupported-refused` (without it): `adjust-canary` to 50.
  - `0082.rollback-pointer` (with `rollback`): the version ends `rolled-back`, and its `rollbackPointer` names the restored version.
- **RFC 0254 rulings.** An illegal edge must be `409 deployment_state_conflict` with `details.state` and `details.transition`. Absent `states` means all seven, so the walk runs. `promote` moves one step over the advertised states, the first without `toState`. A rollback must restore the incumbent.
- **Scope challenge.** `0082.scope-fail-closed` also requires code `forbidden`, and a `WWW-Authenticate` challenge, when sent, must name `scope="deploy:*"`.
- **Four new legs.** `0082.promote-skip-refused`: a draft promoted straight to `active` gets the 409. `0082.resume-from-paused` (with `paused`): pause, then `promote` back to `active`. `0082.transition-run-linked`: every 200 record carries `transitionRunId`.
- **The management run.** `0082.transition-event-recorded`: the `transitionRunId` run's events include the transition's `deployment.*` event, valid against `run-event-payloads`. It is the first behavioural witness of `deployment-event-no-content-leak`.
- **Resume event.** A resume (`promote` of a paused version) must record `deployment.state.changed`; `deployment.promoted` is for forward steps only (RFC 0254 §A).
- **Judges.** They are in `lib/deployment-lifecycle-witness.ts`, with self-tests; every new or tightened leg is sabotage-proved on a scratch host.
- RFC 0253 (`Draft`) adds its gap register, which also lands in the packed `spec/v1/gaps.json`.
- **Host impact:** opt-in. The legs need `agents.deployment` and the fixture listed in `fixtures`. Listing it at major 2 states the `fixtures.md` preconditions: an incumbent `active` on `stable`, a `draft`, no gate, and `runs:read` on the management run. No host advertises the facet, so every leg is `inapplicable`.

## [2.46.34] — 2026-10-27 — RFC 0244 G3 closed

- **No assertion changes.** RFC 0244's G3 closes on openwop-app's certified cut `2c8bc27d6` (`0244.trial-memory-isolated` `executed-pass`), so the packed `spec/v1/gaps.json` changes.

## [2.46.33] — 2026-10-27 — RFC 0252 Accepted

- **Fix `v2-advertised-fixtures-exist` (RFC 0168 §C.3).** It sampled `fixtures[]` by fixed index and sent each id as `POST /runs {workflowId}`. An RFC 0244 eval suite is started as `{mode: "eval", evalSuiteRef}`, so that request is a correct 404. RFC 0252's three suites shifted the indices onto `conformance-eval-counter-miss`, and openwop-app's 2.46.32 cut recorded `0168.advertised-fixtures-exist` `executed-fail`. The sample now skips the suite's own eval-suite fixture ids; the eval scenarios start those.
- **Host impact:** a host listing eval suites no longer fails this leg; a host whose advertised workflow fixture 404s still does.
- RFC 0252's G2 closes on that cut (the six `0252.*` legs `executed-pass`), so the packed `spec/v1/gaps.json` changes.

## [2.46.32] — 2026-10-26 — RFC 0252 Active

- **New scenario `v2-eval-recorded-fixtures` (RFC 0252)** over three fixtures and the counter tool, run in order source, replay (`fixtureRuns: {record: source}`), drift, then the source again as a probe: `0252.shape` (server-free), `source-replayed`, `drift-fails-closed`, `source-refused`, `source-uniform`, `fields-refused`. Judges in `lib/eval-recorded-fixtures-witness.ts` with self-tests.
- **Host impact:** opt-in. The legs need `agents.evalSuite.recordedFixtures`, `fixtureMatching` and the three fixtures listed; no host does yet, so they record `inapplicable`. Listing a recorded fixture opts the host in to the counter-tool contract.
## [2.46.31] — 2026-10-26 — RFC 0251 Accepted

- **No assertion changes.** RFC 0251's G2 closes on openwop-app's certified cut `24b6a05ff` (the five `0251.*` legs and both `0244.regression-*` legs `executed-pass`), so the packed `spec/v1/gaps.json` changes.

## [2.46.30] — 2026-10-26 — RFC 0252 Draft (no assertion changes)

- **No scenario or assertion changes.** RFC 0252 (`Draft`) adds its gap register and RFC 0244's G5 row moves to it, so the packed `spec/v1/gaps.json` changes.
- **Host impact:** none.

## [2.46.29] — 2026-10-26 — RFC 0082 eval-gated promotion at major 2

- **New scenario `v2-deployment-eval-gate` (RFC 0082 §E).** It reads the scripted agent's deployment records and picks a `draft`, `test` or `staged` one. It then runs the new fixture `conformance-eval-gate-failing` (one task that always fails) and promotes that version, citing the failed run as `evalRunId`. `0082.eval-gate-unmet-refused` expects `422 eval_gate_unmet`, and `0082.eval-gate-unmet-unchanged` expects the record's `state`, `channels` and `canaryPercent` to be unchanged. A summary that does not say `passed: false`, or no promotable record, records `blocked`. Judges in `lib/deployment-eval-gate-witness.ts` with self-tests.
- **Host impact:** opt-in. The legs need `agents.deployment`, `agents.evalSuite` and the fixture in discovery `fixtures`. Listing it states that the host's promote of the scripted agent carries `requiredEval` and that it holds a promotable record (contract in `fixtures.md`). No host lists it yet, so the legs record `inapplicable`.

## [2.46.28] — 2026-10-26 — RFC 0244 G2 closed; RFC 0251 and the §F legs

- **New scenario `v2-eval-regression-baseline` (RFC 0251)** over two fixtures sharing one `suiteId` (`conformance-eval-regression-base` / `-candidate`), whose paired scores are equal while the aggregates differ by 1/3: `0251.shape` (server-free), `baseline-echoed`, `baseline-refused`, `baseline-uniform` (needs `OPENWOP_TEST_TENANT_B_API_KEY`, else `blocked`), `fields-refused`, and RFC 0244 §F `0244.regression-paired` and `regression-no-false-verdict`. Judges in `lib/eval-regression-witness.ts`.
- **Host impact:** opt-in. The legs need `agents.evalSuite.baselineSelection` and both fixtures listed; no host does yet, so they record `inapplicable`.
- **RFC 0244's G2 closes** on openwop-app's certified cut `fc9f666ed` (the three counter legs and `0244.efficiency-tool-calls` `executed-pass`), so the packed `spec/v1/gaps.json` changes.

## [2.46.27] — 2026-10-25 — RFC 0244 never-gated and trial-isolation legs

- **New leg `0244.efficiency-never-gated` in `v2-eval-trajectory-trials`**, on the new fixture `conformance-eval-efficiency-ungated`: tasks `lean` (one scripted call) and `busy` (eight) share an output and an expectation, so `busy` must pass with `lean`'s score and the suite must pass at `passScore` 1. `blocked` when the calls never ran or `lean` fails. Judge `judgeNeverGated` in `lib/eval-efficiency-witness.ts`.
- **New leg `0244.trial-memory-isolated` (RFC 0244 G3)**, on the new fixture `conformance-eval-memory-isolation` (`trials.count: 2`, gated on `agents.evalSuite.trials`), through the conformance-reserved memory tool `conformance.eval:memory` (contract in `fixtures.md`). Each trial must read the `memorySeed` entry, and its first read of `trial-note` must find nothing before its own write. Judge in `lib/eval-memory-witness.ts`; a tool whose writes never read back records `blocked`.
- **Host impact:** none until a host lists a new fixture in discovery `fixtures`. Listing the memory fixture opts the host in to the memory-tool contract.

## [2.46.26] — 2026-10-25 — RFC 0244 model-usage and cost legs

- **New leg `0244.efficiency-model-usage` in `v2-eval-trajectory-trials`**, on the existing trajectory and trials runs. Per-task `modelCallCount`, `inputTokens` and `outputTokens`, times the trial count, must sum to the agent's `provider.usage` inside its `agent.invocation.*` brackets (judge and delegate calls excluded); without brackets they must not exceed the run's usage.
- **New leg `0244.cost-every-trial`**, on the trials run: `totalCostUsd` must be at least the agent's priced usage over all trials. Judges in `lib/eval-efficiency-witness.ts`.
- **Host impact:** a run with no model usage, no brackets or unpriced usage records `inapplicable`; one that counts judge calls as the agent's, or prices one trial, fails.

## [2.46.25] — 2026-10-25 — RFC 0244 §C efficiency leg

- **New leg `0244.efficiency-tool-calls` in `v2-eval-trajectory-trials`**, on the existing `conformance-eval-trajectory` run (and the `conformance-eval-trials` run when served), so no extra run. Each task's `efficiency.toolCallCount` must equal its script length, and on the one-trial run the counts must sum to the log's `agent.tool-called` events. Judge in `lib/eval-efficiency-witness.ts`.
- **Host impact:** openwop-app and MyndHyve run it. A host that reports no `efficiency` records `inapplicable`; one that counts judge or other-agent calls fails.
- **Three new §D legs through the reserved counter tool `conformance.eval:counter` (RFC 0244 G2):** `0244.live-miss-counted`, `0244.first-unconsumed` and `0244.miss-no-live-call`. Two new fixtures (`conformance-eval-counter-live`, `-miss`) run as three sequential eval runs. Judges in `lib/eval-counter-witness.ts`. A host opts in by listing both fixtures (contract in `fixtures.md`); no host does yet, so the legs record `inapplicable`.

## [2.46.24] — 2026-10-25 — RFC 0250 Accepted

- **No assertion changes.** RFC 0250's G6 closes on openwop-app's certified cut `f94471e98` (all six `0250.*` legs `executed-pass`), so the packed `spec/v1/gaps.json` changes.

## [2.46.23] — 2026-10-24 — RFC 0250 Active: opt-in host-event replay

- **New scenario `v2-host-event-strict-replay`.** The legs are `0250.shape` (server-free), `resume-backlog`, `ephemeral-not-replayed`, `cursor-refused`, `refusal-uniform` and `legacy-unchanged`. The suite emits durable D1, D2, ephemeral E and durable D3 through the RFC 0241 trigger, then reconnects with `replay=required` from D1 and emits D4 live. Judges are in `lib/host-event-replay-witness.ts`; their self-tests fail each wrong host answer, including a foreign cursor answered differently (an oracle).
- **Gating.** The legs need `hostEvents.replay` and both `host-test.*` types listed. The uniform leg also needs `OPENWOP_TEST_TENANT_B_API_KEY`; if it is unset, the leg records `blocked`.
- **Host impact:** none today. No host advertises `hostEvents.replay`.

## [2.46.22] — 2026-10-24 — RFCs 0249 and 0096 Accepted

- **No assertion changes.** RFC 0249's G1 closes on openwop-app's certified cut `34bfefddc` (all nine `0249.*` legs `executed-pass`), so the packed `spec/v1/gaps.json` changes.

## [2.46.21] — 2026-10-24 — RFC 0249 Active: v2 proposal operations

- **New scenario `v2-proposal-lifecycle`.** One client-submitted `prompt-template` proposal is driven through submit, revise and apply. The legs are `0249.shape` (server-free), `submit-kind-refused`, `draft-inert`, `apply-stale-refused`, `apply-unscoped-refused`, `apply-installs`, `readback-byte-match`, `terminal-refused` and `cross-tenant-not-found`. Judges are in `lib/proposal-lifecycle-witness.ts`, whose self-tests fail each wrong host answer, including a hash passed off as an install.
- **Fix before release (found by openwop-app's pre-release run):** the judges read error codes from a nested `{error: {code}}`. The v2 envelope is flat (`{error: "<code>", message, details?}`), so three legs failed on a correct host. They now use `readErrorCode` and read `details` at the root; self-tests cover the flat form.
- **`0249.unadvertised-not-found`** in `v2-unadvertised-operation-not-found`: `GET /proposals` on a host without `agents.proposals` answers `404 not_found`.
- **Gating.** The host legs need `agents.proposals` with `clientDrafts: true` and `readback` ∋ `prompt-template`, plus `OPENWOP_TEST_LOW_SCOPE_KEY` (read and write, no `proposals:apply`) and `OPENWOP_TEST_TENANT_B_API_KEY`. An unset key records `blocked`.
- **Invariants.** `proposal-inert-until-applied` and `proposal-no-resynthesis` move `seam-gated` → `witnessable-gated`.
- **New top-level name `proposals`** is pinned in `check-manifest-top-level-segments`. No host in INTEROP-MATRIX serves `/proposals` unversioned: openwop-app's proposals are under `/host/openwop-app/`, and MyndHyve's v1 surface was `/v1/host/sample/proposals`.
- **Host impact:** none today. No host advertises `clientDrafts`. MyndHyve advertises `agents.proposals` without it, so its legs are `inapplicable`.

## [2.46.20] — 2026-10-24 — RFC 0081 eval envelope legs; RFC 0249 Draft

- **Two new legs in `v2-eval-trajectory-trials` (RFC 0081 §C)**, on the existing `conformance-eval-trajectory` run, so no extra run: `0081.eval-envelope` (one `eval.started` and one `eval.completed` bracket every `eval.scored`, `eval.completed` precedes `run.completed`, and its counts equal the summary's) and `0081.summary-served` (the served `EvalSummary` validates and its counts match its rows). Judges in `lib/eval-envelope-witness.ts`, whose self-tests fail each wrong host answer. Before this, no v2 leg read `eval.completed`.
- **Host impact:** hosts that advertise `agents.evalSuite.trajectory` and list the fixture (openwop-app, MyndHyve) run both legs. A host that omits `eval.completed` fails `0081.eval-envelope`.
- RFC 0249 (v2 proposal operations and an install read-back for RFC 0096) is filed as `Draft`. Its gap register lands in the packed `spec/v1/gaps.json`, which opened this cycle.

## [2.46.19] — 2026-10-22 — RFC 0248: ctx.callAI attempt accounting and retry policy

- **New scenario `v2-callai-attempt-accounting`** with eight legs: `0248.attempts-count`, `output-tokens-sum`, `usage-incomplete`, `structured-output`, `attempts-replayed`, `max-attempts-cap`, `no-budget-growth` and `retry-malformed-refused`. They are gated on `aiProviders.callAccounting.attempts` / `.retryPolicy` and the fixture.
- **New fixture `conformance-callai-attempt-accounting`.** Its node `conformance.callai.echo-attempts` makes one `ctx.callAI` call through the host's conformance mock, which serves the run's `script`, and echoes `attempts`. The mock clamps reported `outputTokens` to each request's `maxTokens`. No seam is used: the legs read `provider.usage`, `envelope.retry-exhausted` and node outputs. The judges are in `lib/callai-attempts-witness.ts`, and their self-tests fail each wrong host answer.
- **`aiProviders.callAccounting {attempts, retryPolicy}`** is added to the facet, with the RFC 0248 rules in its descriptions.
- **Host impact: none today.** No host advertises `callAccounting` or lists the fixture.

## [2.46.18] — 2026-10-18 — RFC 0245: a success return need not carry outcome

- **`0245.fixture-error-replayed` no longer requires `outcome` on the success return.** `outcome` is optional on `agent.tool-returned`, and RFC 0064 §F lets a host omit it. The leg now asserts that the second return carries no `error` (and no `status: "error"` under tool hooks). This is an erratum from openwop-app's implementation (ADR 0929). No host was judged under 2.46.17.

## [2.46.17] — 2026-10-18 — RFC 0245: a recorded tool error replays as an error

- **New fixture `fixtures/eval-suites/conformance-eval-fixture-error`.** One task calls `conformance.eval:lookup` twice. Its fixtures serve an `isError: true` entry, then a success.
- **New legs in `v2-eval-trajectory-trials`:**
  - `0245.fixture-error-shape` (server-free): an `isError` entry validates, and a string is refused.
  - `0245.fixture-error-replayed`, gated on `fixtureErrors` + `fixtureMatching` and the fixture: the first call's `agent.tool-returned` carries `error {code, message}` and no `outcome` (`status: "error"` under tool hooks), the second carries `outcome`, and `fixtureMissCount` is 0.
  - `0245.unadvertised-refused`: without `fixtureErrors`, the suite is refused with `400 validation_error`.
  The judge is `lib/eval-fixture-error-witness.ts`; its self-tests fail each wrong host answer.
- **Host impact: none today.** No host advertises `fixtureErrors`, so the replay leg records `inapplicable`. The refusal leg binds on a host that lists the fixture and advertises `evalSuite` without the member.

## [2.46.16] — 2026-10-18 — RFC 0228 Accepted: gap G4 closes

- **No assertion changes.** The packed `spec/v1/gaps.json` changes: RFC 0228 G4 (a host witness of `v2-table-schema-enforcement`) closes on openwop-app's certified 2.46.14 production cut (`ddcf7f944`), and RFC 0228 goes `Accepted`.

## [2.46.15] — 2026-10-17 — RFC 0228: gap G7 closes

- **No assertion changes.** The packed `spec/v1/gaps.json` changes: RFC 0228 G7 (MyndHyve's run-creation `validation_error` leg) closes on MyndHyve's certified 2.46.13 cut (`c8d511d84`), which contains myndhyve#597, with a live probe of that build. Every RFC 0228 rename row is now closed.

## [2.46.14] — 2026-10-16 — RFC 0246 Accepted; RFC 0228 gaps G1, G3 and G6 close

- **No assertion changes.** The packed `spec/v1/gaps.json` changes: RFC 0246 G3 closes on MyndHyve's certified 2.46.13 cut (`c8d511d84`), the acceptance witness for `0246.mean-gated` and `0246.suite-gated`.
- Also: RFC 0228 G1 (MyndHyve), G3 and G6 (openwop-app) close, unit-witnessed on certified cuts in `evidence/` that contain the fixes (MyndHyve 2.46.9 `73befc109`; openwop-app 2.46.12 `aee0febbc`). G7 stays open.

## [2.46.13] — 2026-10-16 — RFC 0246: a trajectory-failed trial cannot carry a pass (safety fix)

### Security

- **RFC 0246 (`GHSA-ffx7-pm5h-v6pq`): the eval pass decisions read a gating score.** Three new legs in `v2-eval-trajectory-trials`, judged by the new `lib/eval-gate-witness.ts`:
  - `0246.gated-fields-shape` (server-free): `gatedScore` and `gatedAggregateScore` validate in 0–1.
  - `0246.mean-gated`, on the new `conformance-eval-trajectory-gate-mean` (trajectory + trials): under `passRule: "mean"` a task whose two trials called a forbidden tool keeps `meanScore: 1`, carries `gatedScore: 0` and does not pass.
  - `0246.suite-gated`, on the new `conformance-eval-trajectory-gate` (trajectory): `aggregateScore` 1 clears `passScore` 0.6, `gatedAggregateScore` 0.5 does not, and the suite does not pass.
  - Both host legs also fail a host that zeroes the reported `score` instead (RFC 0246 §C).
- **What a host's next bundle shows:** the fixtures are opt-in through discovery `fixtures`, so a host that does not list them records both host legs `inapplicable`. A host implementing RFC 0244 trajectories that lists them and has not adopted the gate records both `executed-fail`.

## [2.46.12] — 2026-10-16 — RFC 0245 and RFC 0247 Active

- **No assertion changes yet.** RFC 0245 (eval fixtures replay a recorded tool error as an error) is `Active`: the packed v2 `agent-eval-suite` schema gains optional `toolResponses[].isError`, the capability schema gains `agents.evalSuite.fixtureErrors`, and three gap rows change the packed `spec/v1/gaps.json`. The fixture and the two gated legs follow.
- **RFC 0247 `Active`: bounded stream lifetime.** The packed v2 surfaces gain the `resumable` query parameter on `streamRunEvents` and `streamHostEvents`, and the limits facet gains `maxStreamAgeSec`. No new leg (gap G1: a bounded close needs a long-held live run). A host that advertises nothing new, and a consumer that never sends `resumable=true`, see no change.

## [2.46.11] — 2026-10-15 — a shared id reads the same on every run

- **Ledger reader: one requirement id recorded by two scenario files.** Each file runs in its own worker, and `readLedgerFile` kept whichever line came last, so the row's `assertions` and `scenario` belonged to the worker that finished last. openwop-app's `prompts.resolution-precedes-composition` read 9 then 5 assertions on identical results.
  - The least certifiable file still decides the result and keeps its detail, so a failure in either file is never masked (unchanged).
  - New: the files' assertion counts sum, as the in-worker fold already sums legs, and a tie names the first file by name.
  - **What a host's next bundle shows:** rows witnessed by two files carry the summed count and a fixed scenario. No result changes.

## [2.46.10] — 2026-10-14 — RFC 0244 Accepted (provisional)

- **No assertion changes.** RFC 0244 flips to `Accepted` (provisional) on MyndHyve's certified 2.46.9 cut, so the packed `spec/v1/gaps.json` changes (G9, G10 and G11 close).

## [2.46.9] — 2026-10-14 — RFC 0244 §D: a fail-closed trial scores 0

- **`v2-eval-trajectory-trials` `0244.fixture-miss-fails`** also asserts `score: 0` on the missed task's summary entry and on each of its `eval.scored` events (RFC 0244 §D, amended in place). Both implementing hosts converged on the rule: without it, `passRule: "mean"` or the aggregate `passScore` could pass a suite whose trials all failed closed.

## [2.46.8] — 2026-10-14 — RFC 0244: eval trajectories, repeated trials, fail-closed fixture miss

- **New `v2-eval-trajectory-trials`:**
  - Server-free: the RFC 0244 suite, summary and `eval.*` fields validate; the negatives and the content-free negatives (`eval-summary-no-content-leak`) are refused; the three eval-suite fixtures validate.
  - Host legs, each gated on its `agents.evalSuite` member (`trajectory`, `trials`, `fixtureMatching`) and its fixture: `0244.trajectory-graded`, `0244.trials-per-task`, `0244.trial-stats-formula`, `0244.fixture-miss-fails`, and `0244.unadvertised-feature-refused` (a trials suite on a host without `trials` → `400 validation_error`).
- **New `lib/eval-trajectory.ts`:** the reference grader the host legs compare against, with self-tests (the four modes, `forbidden`, `argsMatch`, the mode-independent `matchedCount`, and the §B formulas over a fixed `(n, c, k)` table).
- **New `fixtures/eval-suites/`:** `conformance-eval-trajectory`, `conformance-eval-trials`, `conformance-eval-fixture-miss`. These are `AgentEvalSuite` documents run against the suite-defined scripted agent `core.conformance.agents.scripted` (contract in `fixtures.md`).
- **What a host's next bundle shows:** no host advertises the new members or seeds the fixtures, so every host leg is `inapplicable`. The server-free legs pass everywhere.

## [2.46.7] — 2026-10-14 — one id per leg; RFC 0243 G2 closes

- **RFC 0243 G2 closes.** No assertion changes; the packed `spec/v1/gaps.json` changes. openwop-app's certified 2.46.6 cut (build `44960bca5`) records all three G2 ids `executed-pass`.
- **Registry: a requirement id passed through a helper is registered.** A scenario writing `assert(ID_X, judge(o))`, where the helper calls `req(id, …)`, registered `explicitId: null`. `src/setup.ts` labels a soft-skipped row from `explicitId`, so on a host where the leg was `inapplicable` the row read `openwop.it.<file>.<slug>`, and on a host where it ran, the requirement id. One leg, two ids, depending on the host. Found by openwop-app-8f on `v2-agents-fan-out-waves`.
  - The generator now takes the first `openwop.requirement.*` const passed as a call's first argument when the body has no `req()`. 20 records in 7 files gain their id, and no existing id changes: `v2-agents-fan-out-waves`, `v2-dispatch-loop`, `v2-dispatch-input-mapping`, `v2-subworkflow-input-mapping`, `v2-subworkflow-linkage`, `v2-host-event-delivery`, `v2-safefetch-ssrf-refused`.
  - **What a host's next bundle shows:** those legs' non-executed rows are renamed from `openwop.it.*` to their requirement ids. Executed rows are unchanged. A bundle cut on an older suite lacks rows for the three 2.46.6 ids under `check-cut-gates` Witness, which is the usual currency effect.
  - A self-test pins the registered ids for two of the files.

## [2.46.6] — 2026-10-13 — RFC 0243 G2: fan-out waves and per-item input

- **New `v2-agents-fan-out-waves`** (three ids, legs in `lib/fan-out-witness.ts`). The v1 twins drove a seam v2 does not carry; these run fixtures whose supervisor emits its `mockDispatchPlan`.
  - `0243.max-fan-out-waves`, on `conformance-dispatch-fanout-waves`: three `conformance-delay` children under `maxConcurrency: 2` all complete, `dispatch.fanned-out` and `dispatch.joined` count three, and no more than `min(2, maxFanOut)` child windows overlap by more than 100 ms. Gated on `agents.fanOut` admitting `wait-all` with `collect`.
  - `0243.per-item-input-gated`, on `conformance-dispatch-per-item`: at `agents.fanOut.perItemInput: true` each child receives its own `nextWorkerInputs` item; on any other dispatch host the dispatch node fails `validation_error` and no child is dispatched (a `400 validation_error` at `createRun` also satisfies it).
  - `agents.dispatch-per-item-length-mismatch`, on `conformance-dispatch-per-item-mismatch`: one item for two children fails the dispatch node `validation_error`, no child, on every dispatch host.
- **What a host's next bundle shows:** the fixtures are opt-in through discovery `fixtures`, so a host that does not list them records all three `inapplicable`. A dispatch host that lists the per-item fixtures and drops `nextWorkerInputs` records `executed-fail`.
- `ObservedRun` gains an optional `createBody`; the run-graph double can refuse a create and add snapshot members.

## [2.46.5] — 2026-10-13 — RFC 0243 Accepted; a fan-out prediction corrected

- **No assertion changes.** This cycle opens because RFC 0243's gap G1 closes, which changes the packed `spec/v1/gaps.json`.
- **Correction to the [2.46.4] notes.** They said both fan-out rows are `inapplicable` everywhere. On a host advertising `agents.dispatch: true` that seeds and lists every fixture the package ships, `conformance-dispatch-fanout-race` is listed, so `0243.unadmitted-fan-out-refused` runs. It records `executed-fail` unless the host advertises `agents.fanOut` with the modes it runs or refuses the workflow at `POST /runs` with `400 validation_error` and `details.requiredCapability`. Leaving the fixture out of `fixtures` keeps the row `inapplicable`. The rule did not change; only the prediction was wrong.

# `@openwop/openwop-conformance` Changelog

## [2.46.4] — 2026-10-12 — RFC 0243: parallel fan-out has a v2 seat, and a link key needs both linking lanes

- **`agents.fanOut` (RFC 0243 §A).** An optional facet: presence means the host runs `fanOutPolicy: "parallel"`, with `joinModes`, `onChildFailureModes`, `maxFanOut` and `perItemInput` carrying the v1 `capabilities.dispatch.*` descriptor. The `dispatch-config` and `orchestrator-decision` descriptions now point at it.
- **New `v2-agents-fan-out`:**
  - `0243.fan-out-needs-dispatch` (claims-check, wave 5 of `family-advert-witness.ts`): `agents.fanOut` only beside `agents.dispatch: true`.
  - `0243.unadmitted-fan-out-refused`: on a host with `agents.dispatch: true` that does not admit a `race` join with `collect`, the new fixture `conformance-dispatch-fanout-race`, if advertised and readable, is refused at `POST /runs` with `400 validation_error` and `details.requiredCapability` naming the missing seat. A fixture `getWorkflow` cannot read is `inapplicable`: a refusal at load cannot be told apart from a fixture never seeded.
- **`v2-auth-subject-link-key` gains `0243.subject-link-key-needs-both-lanes` (RFC 0243 §B):** a host advertising `auth.subjectLinkKey` advertises both the `saml` and `scim` lanes.
- **What a host's next bundle shows:** no host advertises `agents.fanOut` or seeds the fixture, so both fan-out rows are `inapplicable` everywhere. openwop-app's live advertisement no longer carries `subjectLinkKey`, so the new auth row is `inapplicable` there; the v2 reference host advertises both lanes with the key and passes.

## [2.46.3] — 2026-10-12 — discovery rules the schema cannot carry

Four rules from openwop-app's v2 discovery review (#4676, ADR 0858, ADR 0812). Each is stated in prose or a schema description, and none can go into the schema within 2.x: a conditional `required` or a narrowed pattern is a major change (COMPATIBILITY.md §2.4). The suite carries them, following RFC 0210 §C; the schema changes are booked for 3.0 (TODO.md).

- **New `v2-multi-agent-advertisement`** (claims-check, wave 4 of `family-advert-witness.ts`):
  - `multiAgent.level3-cross-host-causation`: at `executionModel.version` >= 3 the host advertises `crossHostCausation` with a non-empty `hostId`. The levels are cumulative, so the description's "`version: 3`" now reads "3 or higher".
  - `multiAgent.level4-replay-determinism`: at >= 4, `replayDeterminism` with `refusalDivergenceEmission: true`.
  - `multiAgent.escalation-kind-canonical`: `confidenceEscalationInterruptKind` is `clarification` or `approval`. Level 2 fires one of the two, and the v2 interrupt `kind` is closed, so an `x-host-` value promises an interrupt the payload schema rejects. The description no longer points at `spec/v1/host-extensions.md` or an RFC 0044 §C kind-mapping document.
- **New `v2-auth-subject-link-key`:** a host advertising both the `saml` and `scim` lanes advertises `auth.subjectLinkKey` (`identity.md` §3 now says MUST, as RFC 0164 §A.3 did at v1). Forbidding the key with one lane is a new rule and needs an RFC.
- **Fan-out has no v2 seat.** The `dispatch-config` and `orchestrator-decision` descriptions named `capabilities.dispatch.*` and `POST /v1/workflows`. They now say plainly that a v2 host refuses `fanOutPolicy: "parallel"` and a non-empty `nextWorkerInputs` until a seat is added. That was already the rule, because the seat could not be advertised. `dispatch-config.schema.json` is hand-owned from here. Adding one needs an RFC.
- **What a host's next bundle shows:** MyndHyve advertises `x-host-myndhyve-low-confidence` and will record `escalation-kind-canonical` `executed-fail`. Its committed bundles stay valid measurements at their suite versions (§2.3). openwop-app (level 5) and the v2 reference host pass or are `inapplicable`.

## [2.46.2] — 2026-10-12 — the seams profile is derived from its advert

- **`openwop-conformance-seams-v2` derives from `conformance.seamsProfile`, not from any `conformance` block.** The predicate was the bare `conformance` metadata key, which also carries `certificationBundleUrl` and `mockAgent`. A host that published only a bundle URL claimed the profile, so its claim flapped with whether the URL was set (openwop-app, 7 cuts on 2.45.30 with no host change), and four openwop-app bundles (`openwop-workflow-engine-2.35.1`, `-2.43.0`, `-2.44.0`, `-2.45.28-4683d9f89`) certified it with no seam mounted. A predicate `metadata` entry may now name one member, `key.member` (capabilities.md §7); `v2ProfileIds` and `v2-profiles-derived-only` share one `metadataPresent`.
- **What a host's next bundle shows:** a host with a `conformance` block but no `seamsProfile` no longer lists the profile. `--verify` of the four bundles above now refuses their seams-v2 certification (`profile-not-derivable`, scoped to that profile); their other certifications stand. The v2 reference host and MyndHyve are unaffected.
- **`check-declaration` rule 13:** every predicate entry resolves to a declared family, a kept metadata key, or `key.member` naming a property of that key's generated schema.

## [2.46.1] — 2026-10-11 — the modal webhook receiver closes through a tunnel

- **`startModalReceiver().close()` no longer hangs on a keep-alive socket.** Through a public tunnel the tunnel client holds a keep-alive connection open, and a bare `server.close()` waits for it: the v2 reference host's certified public cut on 2.46.0 recorded `v2-webhook-message-id-stable` `executed-fail` with "Hook timed out in 30000ms" in its `afterEach`, while the host's deliveries were correct (the loopback rehearsal passed the same leg). `close()` now closes idle and then all connections, the idiom `scoped-receiver.ts` already used. No assertion changes.

## [2.46.0] — 2026-10-10 — RFC 0242: a negotiation record says what was asked for, and an inbound negotiation has a home

A minor, not a patch: `host-event.schema.json` gains a cross-file `$ref` to `run-event-payloads.schema.json#/$defs/negotiationDecided` (COMPATIBILITY.md §2.1). A validator that pre-registers a fixed list of peer schemas must register `run-event-payloads.schema.json` before compiling `host-event.schema.json`.

- **`requested` on `negotiation.decided` (RFC 0242 §A).** `v2-negotiation-decided-emitted` gains two legs, `0242.requested.outbound` and `.mcp`: the record's `requested` equals the version the host's client named to the suite's peer, read from what the peer received. A downgrade is now visible as an `accepted` record whose `version` differs from `requested`.
- **New `v2-negotiation-decided-inbound` (RFC 0242 §B).** Gated on an inbound A2A or MCP surface (`a2a.agentCardUrl`, `mcp.serverUrls`, `mcp.serverMount`), with no seam:
  - `0242.inbound.listed`: such a host lists `negotiation.decided` as a durable `hostEvents` type.
  - `0242.inbound.recorded` / `.refused` (and `.mcp`): with `/host/events` open, an authenticated inbound exchange naming `preferredVersion`, then one naming a version below the floor, each leaves a durable, runless `negotiation.decided` host event with the right `outcome` and `requested`.
  - Proven against the v2 reference host with the §B implementation: every leg passes, and every record leg fails when the host drops `requested`. On a host that serves A2A or MCP inbound without listing the type, `listed` fails and the record legs are `inapplicable`, naming it.
- **New lib `negotiation-record.ts`** with self-tests: `askedVersion`, `judgeRequested`, `judgeListed`, `judgeInboundRecord`.
- **What a host's next bundle shows:** a host that serves A2A or MCP inbound records `0242.inbound.listed` `executed-fail` until it lists the type; the v2 reference host and openwop-app follow (RFC 0242 G1). A host that advertises neither surface is unaffected.

## [2.45.30] — 2026-10-09 — the seams profile floor is seam-driven

- **`openwop-conformance-seams-v2` no longer certifies on a host that mounts no seams.** Its predicate is a `conformance` block at the discovery root, deliberately necessary and not sufficient: on a host that does not advertise `conformance.seamsProfile`, every floor leg records `inapplicable`, so the profile is claimed with `witnessCount 0` and not certified. But a floor row is recorded per scenario file, and two floor files had a leg that runs without a seam. openwop-app's production bundle `4683d9f89` (suite 2.45.28) carries a `conformance` block holding only `certificationBundleUrl`, and certified the profile on the facet leg alone.
  - **The facet leg** of `v2-v1-signed-webhook-accepted` (`0176.v1-signed-webhook-accepted.facet`) moves to `v2-webhooks-v1-scheme-listed`.
  - **The ledger-read leg** of `v2-effect-identity-business-key` (`0173.effect-identity-business-key`) moves to `v2-effect-ledger-keying`.
  - Requirement ids are unchanged, and so are the profile's floor files. The floor files keep only their seam-driven legs.
  - **New coherence check** `seams-floor-legs-gated`: every leg of a seams-profile floor file reaches `seamsProfileAdvertised(` or `era2Gate(` before its first assertion. Proven against both files as they were: each fails, naming its seam-free leg.
  - **What a host's next bundle shows:** a host that doesn't advertise the seams profile but ran these legs sees `openwop.floor.v2-effect-identity-business-key` and `openwop.floor.v2-v1-signed-webhook-accepted` go `executed-pass` to `inapplicable`, while both requirement ids keep passing under the new files. On MyndHyve that costs no certification, since it doesn't claim the profile. On openwop-app the profile is claimed and not certified, which is the correct outcome. A seams host is unaffected. Bundles already published verify as before.

## [2.45.29] — 2026-10-08 — purpose labels witnessed without a seam; RFC 0241 Accepted

- **`v2-purpose-propagation-onward` witnesses purpose labels through normative operations.** New fixture `conformance-purpose-relay`: routed as the only skill of one agent's A2A card, it relays an inbound A2A message's text to the suite's fake peer through `core.conformance.a2a-invoke`. The suite labels the inbound message with `metadata.openwop.permittedPurposes`, finds the agent through `GET /agents` and `GetExtendedAgentCard`, and reads the onward label at its peer; a nonce matches each onward message to its inbound one. The §22 seam stays as the fallback, and each note names the path. A host with the fixture advertised but no card routing it, or with the suite's peer not running, records `blocked`. Self-test double: a widened label, a dropped label and a call made under `[]` each fail their leg (`lib/purpose-relay-witness.test.ts`). Proven on a seams-off v2 reference host (openwop-examples #166): both rows `executed-pass`, and each defect `executed-fail`. This replaces the planned RFC 0240: the label already arrives on a real carrier.
- **No scenario change.** RFC 0241 goes `Accepted` on the v2 reference host's certified seams-off cut on 2.45.28; its gaps G1 and G2 close, which changes the packed `spec/v1/gaps.json`.

## [2.45.28] — 2026-10-08 — two more seam-driven legs, and the backoff ratio, on a public seam-free cut

- **Found by the v2 reference host's first public seams-off cut** (2.45.27, RFC 0241's evidence): all seven target rows `executed-pass`, but four other rows kept the bundle from certifying. Neither shows on a loopback cut.
  - **`0199.mcp-url-mode` (`v2-mcp-mount-map`) and `0199.a2a-auth-required` (`v2-a2a-operation-map`):** both mint a fresh Subject through the credential mint seam, without checking for the seams profile, and recorded `blocked` when it was absent. They run only where `oauth.credentialInterrupt` is advertised, which this host does only with an https public base. Now `inapplicable` without the seams profile.
  - **`v2-webhook-durable-delivery`, the exponential-backoff check:** it required the second retry gap to be at least 1.5x the first. Each gap also carries a constant, the receiver round trip a host waits on before scheduling the retry, so the gaps are B + c and 2B + c; through a tunnel (c ≈ 270 ms, base 500 ms) a correct host measured 1.43x. The second gap must now exceed the first by at least a quarter of it.
- Proven on the v2 reference host: seams off with an https base, both 0199 rows `inapplicable`; the backoff leg passes on the host as is, and fails (510 ms after 604 ms) with the backoff made constant.

## [2.45.27] — 2026-10-08 — a seam-free host's seam-driven legs record `inapplicable`, not `blocked`

- **Three scenarios recorded `blocked` on a host without the seams profile**, which denies the bundle certification, where the rest of the suite records a seam-driven leg `inapplicable`. Found by the v2 reference host's first seams-off cut (RFC 0241's evidence): 11 rows `blocked`, all `executed-pass` with the seams profile.
  - **`v2-pack-isolation` (8 rows):** `invoke` recorded `inapplicable`, then each leg added `blocked` (`seam unavailable`), which outranks it. A leg now returns the kind `invoke` recorded; a seams host whose sandbox seam answers 404 is still `blocked`.
  - **`v2-negotiation-authenticated` and `v2-minimum-version-refused`, MCP legs:** `blocked` without the seams profile, where their A2A twins say `inapplicable`. Now `inapplicable`.
  - **`v2-approval-reject-disposition`, the quorum leg:** the resume value's `voter` is a suite convention, not a protocol field, so a seam-free host rightly counts the bearer, and one bearer cannot cause a majority. That is now `inapplicable`; a seams host that ignores `voter` is still `blocked`.
- Proven on the v2 reference host: seams off, the 11 rows `inapplicable` and none `blocked`; seams on, all 28 rows of the four files `executed-pass`; seams on with `voter` ignored, the quorum row `blocked`.

## [2.45.26] — 2026-10-08 — RFC 0236's legs run without the seam (RFC 0241 Active)

- **No scenario change.** RFC 0237 goes `Accepted` on the v2 reference host's certified 2.45.25 cut; its gaps G1 and G2 close, which changes the packed `spec/v1/gaps.json`.
- **`v2-host-event-delivery` causes events through RFC 0241's `POST /host/events/test`** when the host lists the reserved `host-test.durable-triggered` / `host-test.ephemeral-triggered` types, else through the §G seam, so a seam-free production host witnesses all six `openwop.requirement.0236.*` rows. New leg `openwop.requirement.0241.trigger.bound-by-listing`: each listed class is accepted with its reserved type, an unlisted class is `400 validation_error`, and nothing is served (`404`/`405`) when no `host-test.*` type is listed. Proven on a seams-off v2 reference host: all eight rows `executed-pass`; a trigger answering a real type, and a frame reaching a second tenant, each `executed-fail`. The self-test double gains the trigger choice and the binding judge.
- **`v2-host-event-delivery`: `0236.webhook.ephemeral-refused` no longer gates on the seams profile.** It registers a webhook naming an ephemeral type and expects `400 validation_error`; it causes no event, so the §G emit seam was never needed. It now runs on any host advertising `hostEvents` with an ephemeral type, preferring an `example.*` one (a production host's `channel.presence` will do), and records `inapplicable` when none is listed. Proven on a seam-free v2 reference host: `executed-pass`, and `executed-fail` with the refusal removed. The five legs that cause an event use RFC 0241's trigger when the host lists it (next bullet).

## [2.45.25] — 2026-10-07 — `v2-wasm-abi-reject`; the frontend-plugin schema legs leave host bundles

- **New `v2-wasm-abi-reject` (`openwop.requirement.node-pack-runtimes.wasm-abi-reject`).** Gated on `nodePackRuntimes.wasm` and the new operator-installed fixture `conformance-wasm-pack-abi-mismatch`, which invokes `vendor.openwop.misbehaving.abi-bomb` (the `misbehaving-abi` pack, ABI version 999). Loading is not a protocol operation, so the leg reads what a rejection at load prevents: the pack in an advertised `loadedPacks`, and the node completing. The run must be refused at creation (4xx) or end without that node completing; a 401/403/429/5xx is `blocked`. Proof: a 9-case self-test double (`lib/wasm-abi-reject-witness.test.ts`). No RFC was needed: both observations already exist.
- **No scenario change.** RFC 0238 goes `Accepted` on openwop-app's certified 2.45.23 cut; its gaps G1 and G3 close, which changes the packed `spec/v1/gaps.json`.
- **No scenario change.** RFC 0239 goes `Accepted` on the v2 reference host's certified 2.45.23 cut; its gap G1 closes, which changes the packed `spec/v1/gaps.json`.
- **No scenario change (RFC 0238 G3).** The 13 always-on schema legs of `frontend-plugin-packs` read only the corpus, so they move to `src/coherence/frontend-plugin-schemas.test.ts` and leave host bundles; their ids become `openwop.it.frontend-plugin-schemas.*`, which changes the packed `requirements.json`. The host-reading legs stay.

## [2.45.24] — 2026-10-07 — the effect receiver fails fast on a held pinned port; the README index check reads `spec/v2/core`

- **The effect receiver fails fast on a held pinned port.** With `OPENWOP_WEBHOOK_RECEIVER_PORT` pinned to a port another process holds, `startEffectReceiver` attached no `error` handler, so `EADDRINUSE` never settled its `listen` promise and the `0158`/`0194` duplicate-delivery rows hung to their 180 s timeout instead of failing with the cause. It now rejects at once with the bind error, as `scoped-receiver` has since 2.39.3. Self-test: a held port rejects in under 2 s; without the handler the test times out. Reported by MyndHyve (2.45.18 cut, port 8787).
- **No scenario change.** The coherence test `spec-corpus-validity` checks that the root README's document index lists every `spec/v2/core` doc exactly once and that its **Total** matches; it checked `spec/v1`. The two requirement ids are renamed to match, which changes the packed `requirements.json`.
- **Package README and metadata.** The README drops a 107-line block that repeated the dated coverage notes verbatim; the package description names v2; `tsconfig.json` sets `noEmit`, so a bare `tsc -p tsconfig.json` no longer writes `.js` files beside the sources.
- **Package docs rewritten for v2.** The README is the npm page again: install, protocol majors, a coverage summary by area (the dated per-RFC notes stay in this changelog), and a corrected "Resolving the contract" (the contract is the `@openwop/spec-artifacts` peer, not vendored). `coverage.md` leads with v2 coverage by core doc; `fixtures.md` uses v2 paths and catalogs `wasm-sandbox/` and `upstream/a2a-v1.0.1/`.
- **Erratum (packed contract): `provider_policy_denied`'s `details.reason`** is documented as `provider_disabled`, `byok_required`, `byok_required_but_unresolved` or `model_not_allowed`, the spelling the v1 scenario `providerPolicyEnforcement` already expects; the registry said kebab-case.

## [2.45.23] — 2026-10-06 — `0184.mint-no-tilde` also mints under the second-tenant credential; RFC 0237 filed

- **Erratum: `host.announce` is a `ui-plugin/1` request method at v2.** The v2 `ui-plugin-message.schema.json` request enum omitted it, although the manifest `hostApi` enum and the `uiPlugins.hostApi` facet admit it (RFC 0130), so a host advertising it had to refuse it at `dispatchUiPluginRequest`. The schema is now hand-owned (no v1 seed marker). Found by openwop-app (ADR 0840).
- **New `v2-multi-party-council` (RFC 0239).** Gated on `multiPartyConversation` and the advertised `conformance-multi-party-council` fixtures: `conversation.opened` carries the configured roster; resuming the exchange with a non-member `speakerId` is `422 conversation_speaker_not_participant`, unconsumed, and a member's turn then resolves it; with `maxParticipants` below 64 the 64-member oversize fixture is refused at run creation with `422 conversation_roster_exceeded`. Proof: a 9-case self-test double (`lib/council-roster-witness.test.ts`), each defect failing only its leg.
- **WASM fixture packs and `v2-wasm-memory-cap`.** `conformance/fixtures/wasm-packs/` ships two operator-installed node packs written in WebAssembly text (`build.mjs` assembles them with `wabt`, so no Rust toolchain is needed): `misbehaving-memory` grows memory until the host refuses, `misbehaving-abi` reports ABI version 999. New `v2-wasm-memory-cap` (`openwop.requirement.node-pack-runtimes.wasm-memory-cap`) runs `conformance-wasm-pack-memory-cap-breach` and expects `cap.breached` `kind: wasm-memory` and a `failed` run; proven by a 7-case double. `src/coherence/wasm-fixture-packs.test.ts` instantiates both modules and checks their exports, ABI version, pack name and typeId against their v2 manifests. The ABI-rejection leg is not written: rejection at load has no protocol observation path yet.
- **New `v2-ui-plugin-boundary` (RFC 0238).** Gated on `uiPlugins.served` and the operator-installed `ui-plugin-pack-narrow` fixture: the frame's `Content-Security-Policy` sandboxes without `allow-same-origin` and denies egress; the dispatch refuses `artifact.write` and `host.navigate` (undeclared) with `method_not_allowed`, does not execute `host.exec`, and runs `artifact.read`; no response carries canary material. The four `frontend-plugin-*` invariants move from `seam-gated` to `witnessable-gated`. Proof: a 12-case self-test double (`lib/ui-plugin-boundary-witness.test.ts`), each defect failing only its leg. The fixture's shape is a corpus check (`src/coherence/ui-plugin-fixtures.test.ts`).
- **No scenario change.** RFC 0237 (declared nondeterminism names its sources) is filed `Draft`; its gap rows change the packed `spec/v1/gaps.json`.

- **`0184.mint-no-tilde` also mints under `OPENWOP_TEST_TENANT_B_API_KEY`.** A host can bind tenant B to a non-clean tenant, so the leg bites in a production cut without moving the primary key. Asked by openwop-app, whose primary tenant is clean. A refused tenant-B create skips only that half. Proven against a double.

- **New `v2-purpose-propagation-onward` (seam-gated).** The suite hands the host a `permittedPurposes` label through the §22 `invoke` seam (new optional field; the seam is now in `api/seams-v2.yaml`), and its fake A2A peer checks the onward message: re-emitted, never widened, and nothing sent for `[]`. Proven against a double.

- **RFC 0237 Active: new `v2-nondeterminism-sources` (fixture-gated) and the §C legs.** A host listing `nondeterminismPolicy.sources` runs `conformance-nondeterminism` (reserved typeId `core.conformance.nondeterminism`); a `replay` fork from `fromSeq: 0` must reproduce each listed source's output. The two advertisement scenarios fail `declared: false` / `advertised: false`.

## [2.45.22] — 2026-10-06 — an empty `dataResidency.regions` still binds the reject leg; RFC 0236's registers close

- **No scenario change.** RFC 0236 goes `Accepted` on the v2 reference host's certified 2.45.21 cut; its gaps G1 and G2 close, which changes the packed `spec/v1/gaps.json`.

- **`v2-data-residency-admission`: an empty `regions` list no longer skips the reject leg.** A host advertising `dataResidency` with no region honours residency nowhere, so it MUST refuse every constraint. Both legs used to skip on `[]`, so a host that accepted and ignored every constraint passed; a double now fails it. The accept leg stays `inapplicable` there.

## [2.45.21] — 2026-10-05 — `0236.webhook.host-variant` gets its own row

- **`v2-host-event-delivery`: no-fan-out is its own `it`.** A bundle records one requirement id per `it` (the last one asserted), so the webhook `it` that asserted host-variant and then no-fan-out recorded only no-fan-out. Found by the v2 reference host's 2.45.20 loopback rehearsal: five of the six RFC 0236 ids appeared. The new `it` re-runs the same gate, so a host without the families records the same disposition.

## [2.45.20] — 2026-10-05 — host events (RFC 0236 Active); `channelPresence` delivery witnessed through the §13 seam at v2

- **New `v2-channel-presence-delivery` (seam-gated).** `conversation.md` now restates two RFC 0110 rules: a host advertising `channelPresence` MUST emit it, and MUST NOT deliver it to a non-member. Two legs check them through the snapshot seam, asking as the member first so an unwired seam is never read as a refusal.
- **The §13 presence seam exists at v2.** It was never ported to `api/seams-v2.yaml`, so v2 had no way to observe presence. It gains an `observer` field; a non-member observer MUST NOT get `200`.
- **Proof:** against a double, a leak to a non-member fails only the delivery leg, a refused member fails only the emit leg, and an unwired seam records `blocked`. No host advertises `channelPresence` at v2, so no bundle gains a blocked row.

- **New `v2-host-event-delivery` (RFC 0236, seam-gated).** Six requirement ids over `/host/events` and webhooks: the envelope, ephemeral no-resume, ephemeral no-fan-out, ephemeral registration refused, the `{ hostEvent }` body, and tenant isolation (with `OPENWOP_TEST_TENANT_B_API_KEY`; `inapplicable` without it). Judged by `lib/host-event-witness.ts`.
- **Proof:** the judges' self-test convicts each defect; a double with one defect per mode fails exactly that leg; the v2 reference host passes 6/6, and a cross-tenant frame or an accepted ephemeral registration fails only its leg there.

## [2.45.19] — 2026-10-05 — a minted tenant-bound id carries no `~`; RFC 0235's registers close

- **New leg `openwop.requirement.0184.mint-no-tilde`** in `v2-bound-id-path-projection`. RFC 0184 §A.2: a host MUST NOT mint a tenant-bound id containing `~`. Only the run this leg creates is checked, because ids minted earlier MUST still resolve.
- **It bites only under a non-clean tenant.** openwop-app minted `user~3A<hash>/<id>` for personal and org tenants (app ADR 0814). No leg saw it, because the suite's key sat in the clean tenant `default`. On a clean tenant the defect still mints a clean id.
- **RFC 0235 registers closed (packed `spec/v1/gaps.json`).** Gaps G1 (the v2 reference host's byte-exact comparison) and G2 (no certified witness) close on that host's certified 2.45.18 cut. No scenario changes.

## [2.45.18] — 2026-10-04 — `If-None-Match` per RFC 9110 (RFC 0235); corpus-only legs leave the host bundle; `.supported` leaves the v2 schemas

- **Seven `v2-*-static` scenarios move to `src/coherence/`.** They read only the corpus, and `conformance.md` §Two products says such a check MUST NOT appear in a host bundle. The bundle schema now excludes their ids.
- **`v2-envelope-tier-one-subset-static` is split.** The universal-kind walk moves to the corpus gate `v2-envelope-tier-one-universal-static`; the scenario keeps the strict leg, which reads the host's advertised kinds.
- **No `X.supported` in a v2 schema description.** About 38 descriptions across 15 schemas named a `supported` flag that v2 does not have (`capabilities.md` §2: presence is the claim). They now say "advertises `X`". No rule changed.
- **RFC 0235: `If-None-Match` is evaluated as RFC 9110 defines it.** `v2-discovery-etag` and `v2-run-snapshot-etag` gain legs over one shared library (`lib/if-none-match-witness.ts`): a weak tag, a list holding the tag and `*` get `304` while other tags get `200` (`rfc9110-match`); every `304` carries the `ETag` and the `200`'s `Vary` (`304-carries-etag`); `Cache-Control: no-cache` does not suppress evaluation (`no-cache-ignored`); and on the snapshot, `*` or a minted tag on a run id that does not exist gets the unconditional status, never `304` (`only-on-2xx`). Proof: a self-test double turns on one defect at a time (byte-exact, no list, no `*`, strong-only, no `ETag` or `Vary` on the `304`, `no-cache` skipping, always-`304`, `*` before the readability check), and the v2 reference host fails `rfc9110-match` before openwop-examples #152 and passes all ten legs after it. Node's fetch adds `Cache-Control: no-cache` to every conditional request, so a host that skips evaluation on it fails every 304 leg.
- **Comment and citation fixes.** The two 304 scenarios no longer blame the client spelling (the cause was a CDN edge). `otel-emission-grpc` no longer cites RFC 0008, which made the coverage report attribute it to `nodePackRuntimes`.

## [2.45.17] — 2026-10-04 — ETag rules: discovery's 304 gains a major-2 witness, the prompt-template 304 becomes advisory

- **New `v2-discovery-etag`.** `capabilities.md` §1 makes both halves MUSTs at v2: emit an `ETag` on the discovery document, and answer a matching `If-None-Match` with `304` (no body, `OpenWOP-Version` present; a non-matching one gets `200`). The only witness was the v1 `discovery.test.ts` leg, so nothing checked it at major 2. openwop-app's public origin answers `200` because the hosting rewrite drops `If-None-Match` (direct to the origin: `304`), and its 2.45.16 cut certified anyway.
- **Both 304 witnesses revalidate under every client spelling.** `v2-discovery-etag` and `v2-run-snapshot-etag` now send `OpenWOP-Version: 2.0`, then `2`, then `2` with a wildcard `Accept`; versioning.md §1 says a host MUST accept both version spellings. The snapshot leg had passed on openwop-app's public origin, which answers `304` to `2.0` (the suite's only spelling until now) and `200` to bare `2`.
- **`openwop.requirement.prompts.etag-revalidation` is advisory.** v2 says only that `getPromptTemplate` SHOULD send an `ETag`, and `headers.md` scopes the `304` MUST to discovery and the run snapshot. The leg rested on RFC 9110 alone. It now passes on a `304` and records `inapplicable` otherwise, never failed (the `tool-catalog-projection` precedent).
- **Proof:** the new scenario was run against a double in four modes. A conforming double passes. No ETag fails the emitted leg. A dropped `If-None-Match` fails the revalidation leg, and so does a host answering `304` to every conditional request. A double that drops it only for bare `2`, or only for `2` with a wildcard `Accept`, fails both 304 witnesses.

## [2.45.16] — 2026-10-04 — witness waves 2 and 3: every core family gains a major-2 witness

- **Advertisement witnesses** for ten families: `selfHostedRunner`, `credentials`, `authorization`, `providerUsage`, `subWorkflow`, `scheduling`, `artifactTypes`, `aiEnvelope`, `deadLetter` and `portability`. Each validates its v2 record plus the facet checks the v2 prose states. No `supported` leg is ported: presence is the claim (capabilities.md:50).
- **Static twins:** runner frames, the `providerUsage` payload (no `provider_usage_credential_leak`, which isn't a v2 code), the export bundle (v2 flips `bundleVersion` to `"2"`) and `artifactCreated` / `registrationSource`.
- **New unaided witness, `v2-artifact-type-schema-url`.** `artifact-type-packs.md` requires `{HostBase}/schemas/artifacts/{id}.schema.json` for every host-registered type. No v1 scenario tested it.
- **Fixture ports:**
  - `v2-subworkflow-linkage`, on v2's replacement linkage: `node.completed` carries `childRunId`/`childStatus`, and ancestry gives `cause: core.subWorkflow`. The v1 `parentRunId` leg was retired by C4.18.
  - `v2-subworkflow-input-mapping`, `v2-dispatch-input-mapping`, `v2-dispatch-loop`, `v2-provider-usage-emission`.
- **Not ported, by ruling:**
  - every v1 `supported` leg;
  - `scheduling.maxFutureHorizon`'s ISO format (not a v2 rule);
  - the `approvalGate` override reason (prose says MAY);
  - the `aiEnvelope` universal-kind listing ("need not be listed" at v2);
  - every seam-only leg.
  - `deadLetter` retry exhaustion is deferred: it needs a fixture and a ruling.
- **No observation path ⇒ `inapplicable`, never `blocked`.** A dispatched child the host doesn't expose is `inapplicable`, since no v2 rule requires exposure; `blocked` would have denied certification on an unstated rule.
- **Corpus fix:** `schemas/v2/orchestrator-decision.schema.json` now declares a root `additionalProperties: true` instead of `false`. With no root `properties`, `false` rejected every decision; each `oneOf` branch stays closed. Coverage after wave 2: 62 v2-witnessed, 8 v1-only, 3 unwitnessed (of 73).
- **Wave 3 — the 11 families no host serves at v2.**
  - An advertisement scenario each: `dataResidency`, `multiPartyConversation`, `nodePackRuntimes`, `uiPlugins`, `purposePropagation`, `agentRuntime` (implies `agents.manifestRuntime`), and record-only `conversationTurnModelProvenance`, `channelPresence`, `nondeterminismPolicy`, `promptLibrary`, `envelopeContracts`.
  - `v2-data-residency-admission`: an unadvertised region answers `422 residency_unavailable` and creates no run; an advertised one answers `201`.
  - `v2-conversation-turn-model-provenance`: a host that stamps `agent.model` advertises the family, and the stamp is closed.
  - Two schema widenings: a `participants` seat on `conversationOpened`, and `agent.model` on the `ConversationTurn` mirror. The `v2-conversation-payload-mirrors` coherence test fails if either mirror drifts again.
  - Owed (TODO §8): the multi-party roster legs and the WASM fixture-pack legs, plus an observation path for the four `uiPlugins` invariants.
- **Coverage:** 73 of 73 core families v2-witnessed (from 52/18/3 at 2.45.15).
- **Proof:** about 160 self-test cases, plus the scenario files against standalone doubles.

## [2.45.15] — 2026-10-04 — witness wave 1: six v1-only families gain major-2 witnesses

- **Why.** v1 end-of-support was 2026-10-04 (RFC 0234), and openwop-app has retired `/v1`, so it emits no more major-1 bundles. 24 core families were witnessed only by major-1 scenarios. This wave ports the six that production hosts serve at v2. Each port follows the per-major pattern: a profile-aware witness lib whose legs observe and return findings, a thin `v2-*` scenario, and a self-test against a scratch double.
- **Normative wire, unaided:**
  - `v2-i18n-negotiation`;
  - `v2-prompt-list-and-fetch`, `v2-prompt-mutable-lifecycle`, `v2-prompt-render-deterministic`, `v2-prompt-pack-install`;
  - the live leg of `v2-localized-content-delivery`;
  - the advertisement witnesses `v2-envelopes-advertisement`, `v2-limits-envelope-caps-advertisement`, `v2-model-capabilities-advertisement`, `v2-ai-providers-advertisement`;
  - `v2-run-execution-bounds`. It is new at v2, and an out-of-range `runTimeoutMs` is refused `400` unaided.
- **Static twins over `schemas/v2`:** `v2-prompt-template-shape`, `v2-envelope-reasoning-shape`, `v2-envelope-tier-one-subset-static`, `v2-envelope-variant-discriminator-static`, `v2-ai-envelope-shape-static`, `v2-media-inline-cap-static`, and the localized-content schema legs.
- **Fixture ports through `POST /runs` with v2 event names:** `v2-prompt-all-four-kinds-events`, `v2-prompt-end-to-end-events`, `v2-prompt-resolution-chain-event`, the run-duration breach leg, and `v2-model-capability-insufficient`.
- **Not ported, by ruling:**
  - Seam-only legs: prompt compose and resolve, voice and speech, `ai/call*`, `envelope/accept`, the envelope runtime, the model-capability gate, node-catalog and debug-bundle. There's no v2 seam and no normative path; see TODO.
  - The `authModes` and `byok` map rules, retired by migration C2.11.
  - The two prompt workspace-membership scenarios. They have no v2 wire seat, because workspace comes from identity at v2.
- **Every leg rests on a stated rule.** A proposed `authModes` vocabulary leg was dropped: the prose's only MUSTs bind clients, and v2's schema has no enum, so it would have failed openwop-app (`"api-key"`) on an unstated rule.
- **Fix to existing witnesses:** `budget-`, `backpressure-`, `exhaustion-facet-` and `table-schema-witness` address v2 runs with the `~` bound-id projection (`profile.idSegment`) instead of `%2F`, and the scratch double accepts both. Only `run-secrets-witness` keeps `%2F` (live-proven; follow-up).
- **Proof:** about 200 self-test cases across the new witness libs, each defect failing only its own leg.

## [2.45.14] — 2026-10-04 — v1 end-of-support is 2026-10-04 (RFC 0234)

- **The 2.45.14 cycle opens.** RFC 0234 amends `overview.md` §v1 end-of-support and `versioning.md` §5, adds `spec/v2/eos-override.json` and `spec/v1/end-of-support.json`, and its gap register changes the packed `spec/v1/gaps.json`.
- **`v2-eos-clock` gains three tests:** an override that does not meet (c) is refused; a frozen old-major tree satisfies a passed date and a marker naming another date does not; an RFC file is never a failing old-major source. `check-removal-dates.mjs` and `generate-v1-eos-clock.mjs` gain the matching logic and env overrides.

## [2.45.13] — 2026-10-04 — RFC 0230, 0232 and 0233 Accepted

- **The 2.45.13 cycle opens.** Closing RFC 0232 G3 and RFC 0233 G3 changes the packed `spec/v1/gaps.json`. No scenario changes.

## [2.45.12] — 2026-10-03 — RFC 0233: the provider-identity rules have a normative witness

- **`v2-provider-conflict` gains a normative-surface path (RFC 0233).** Where the host advertises `connections.providerRead` it reads `GET /connection-providers` and `GET /connection-providers/{providerId}` (`?pack=` for the qualified form). The conflict is caused operator-side by installing the `connection-pack-acme-widgets` / `-rival` fixture pair, and the registry describes the outcome. The seam path still runs where the seams are served.
  - `openwop.requirement.0177.provider-conflict.fail-closed`: `acme-widgets` is held once by the first pack, and a `connection_provider_conflict` refusal names that holder.
  - `openwop.requirement.0177.provider-conflict.qualified-form`: `?pack=<first>` resolves to it; `?pack=<rival>` answers `404 connection_provider_unresolved`; the bare id resolves to the first pack.
  - New `openwop.requirement.0233.provider-registry.unique`: a schema-valid, closed registry with each bare id once, on any host with the facet.
- **Disposition change.** A host advertising `packsSupported` with neither `providerRead` nor the seams now records `inapplicable`, with the reason, where it recorded `blocked`. That case was a seam-only MUST, which `conformance.md` §Witness class forbids; RFC 0233 mints the path, and `witnessable-gated` means observed when the gating capability is advertised. Without the fixture installed, the two fixture legs are `inapplicable` and uniqueness still runs.
- **New fixture** `connection-pack-acme-widgets-rival` (catalogued in `fixtures.md`).
- **Sabotage.** `lib/provider-registry-witness.test.ts` runs 11 cases against `lib/provider-registry-double.ts`, each defect failing exactly its leg. The scenario file was also run against a standalone double: conforming passes in strict mode; missing refusal, rival resolving, duplicate id and unserved read each fail; not-installed and no-facet are `inapplicable` in strict mode with nothing failing.
- **Host impact.** openwop-app (`connections.packsSupported` at v2, no seams in production): the three `v2-provider-conflict` rows move from `blocked` to `inapplicable` until it advertises `providerRead`; with the facet and the fixture pair they become `executed-pass`. No other host advertises `connections` at v2.
- **Fix: `v2-advertised-path-space-served` no longer fails a host that has retired `/v1`.** The leg read any non-`404` answer under `/v1` as "served", so a retired host answering `410 Gone` on every `/v1` path (openwop-app's ADR 0669) failed for surfaces it serves at neither address. `410` now reads as not served (RFC 9110 §15.5.11), and the leg is `inapplicable` when `protocolVersions[]` has no `1.x` member, since `versioning.md` §1.2 is an overlap rule.
  - **Found by** openwop-app's v1-cut rehearsal (suite 2.45.11, `OPENWOP_V1_RETIRED=true`): "/audit/verify (/v1 → 410, major 2 → 404); /host/events (/v1 → 410, major 2 → 404)".
  - **Proof** against a standalone double in strict mode: a retired host and an overlap host answering `410` on `/v1` are `inapplicable`; an overlap host serving `/v1/agents` but not `/agents` still fails; a conforming overlap host passes.
- **The 2.45.12 cycle opened** with RFC 0233's filing.
- **Two RFC 0230 rows that had no test now have one, at both majors** (`trigger-bridge-delivery` and `v2-trigger-bridge-delivery`; gated like the other signed legs on `inboundSigning`, `familyAdvertised` at major 2).
  - `openwop.requirement.0230.stale-timestamp-refused` (§C): under `required`, a post correctly signed over a `webhook-timestamp` 600 s in the past, and again 600 s in the future, must answer `401 signature_invalid` and start no run. The subscription must stay `active`, and a current signed post must then answer `202`.
  - `openwop.requirement.0230.signing-secret-once` (§B, SR-1): a re-read of a subscription just registered carries no `signingSecret` key at any depth, not the secret's value, and no `whsec_` string. `inapplicable` where the host serves no re-read (`404`/`405`).
- **Sabotage.** The scratch double enforces the 300 s window and gains two defects, `skew-accepted` and `reread-leaks-secret`; `lib/trigger-delivery-witness.test.ts` runs 18 cases, and each defect fails only the legs that own the rule. Both scenario files were run against a standalone double (major 1 behind openwop-app's captured 451a665e8 discovery document): conforming, both new rows pass; each defect fails only its own row.
- **Host impact.** openwop-app at major 1 and 2 serves both rules on the signed path and is expected to pass; no host gains a `blocked` row. A host without `inboundSigning` records `inapplicable`.

## [2.45.11] — 2026-10-03 — the trigger bridge is witnessed at major 2

- **New scenarios `v2-trigger-bridge-delivery` and `v2-trigger-dead-letter-read`** (major 2). They port the trigger delivery legs and RFC 0232's read rules to the v2 surface (`/trigger-subscriptions/…`, bound ids `~`-projected). They share their requirement ids with the v1 twins, as the v2 secrets witness does. Each runs only the normative-surface path: there is no trigger seam at major 2.
  - Legs: `0083.trigger-delivery.dedup`, `.dead-letter`, `.causation` and `.runless-attempt-content-free`, through the signed ingest and `GET /trigger-subscriptions/{subscriptionId}/dead-letters`. `.runless-state-change-content-free` is `inapplicable`: no wire surface causes a state change and no seam drives one (RFC 0232 gap G2).
  - Read rules: `0232.trigger-dead-letters.paging`, `.cursor-bound` and `.tenant-bound` (`OPENWOP_TEST_TENANT_B_API_KEY`, else `blocked`). At major 2, another tenant's bound id must be refused `403 id_tenant_mismatch` (`identity.md` §5), not `404`; the profile row says which refusal each major uses (`foreignTenantRead`). openwop-app caught this before release.
  - **Dispositions:** `triggerBridge` absent, or `inboundSigning` not listing `standard-webhooks-1` ⇒ `inapplicable`, since major 2 has no other delivery surface. The read legs also need `triggerBridge.deadLetter`.
- **Why.** openwop-app's seam-free production cut (build 062381a5, suite 2.45.10) passes every trigger leg at major 1, but that bundle carries 350 seam-precondition `blocked` rows and cannot certify. Its v2 bundle certifies with 0 blocked but had no trigger rows. With these scenarios, a host that advertises `triggerBridge` at major 2 witnesses RFC 0230 and RFC 0232 on a certifiable bundle.
- **Shared witness.** `lib/trigger-delivery-witness.ts` takes a `MajorProfile`. The profile gains `triggerSubscriptionsPath` and `idSegment`. The major-1 files keep their own inline legs for now.
- **Sabotage.** `lib/trigger-delivery-witness.test.ts` runs 16 cases against the scratch double in `lib/trigger-double.ts`, and each of twelve defects fails exactly the legs that own the rule. Both scenario files were also run against a standalone double. Conforming: 7 pass, the state-change row `inapplicable`. Seven defects (dedup, refused state, causation, canary leak, foreign cursor, tenant leak, a `404` where v2 requires `403`) each fail only their own leg. With no family, in strict mode, every row is `inapplicable` and none fails. Scenarios gate on `familyAdvertised`, not `gateFamily` (the 2.45.7 strict-mode defect).
- **Host impact.** MyndHyve advertises `triggerBridge` at major 2 without `inboundSigning`, so every new row records `inapplicable`. openwop-app and the v2 reference host don't advertise the family at major 2. No host gains a `blocked` or failing row.

## [2.45.10] — 2026-10-03 — RFC 0232 Active: a seam-free path for the run-less trigger leg

- **`trigger-bridge-delivery` leg 4 splits in two (RFC 0232, decided question 1 (a)).** Both ids stay in the `openwop-trigger-bridge` floor; the old title-derived id is aliased to the first.
  - `openwop.requirement.0083.trigger-delivery.runless-attempt-content-free`: on the seam, as before. New: where the host advertises `inboundSigning` and `triggerBridge.deadLetter`, the leg posts a body carrying a canary with a bad signature to a `required` subscription and reads `GET /v1/trigger-subscriptions/{id}/dead-letters`. The record must be present with `reason: "verification_failed"`, carry no canary, signature or signing key, carry a schema-valid dead-lettered `attempt`, carry no `stateChange`, and have `expiresAt − deadLetteredAt` equal to `retentionDays`. Both paths run where both are offered.
  - `openwop.requirement.0083.trigger-delivery.runless-state-change-content-free`: seam-only. **Without the seam it records `inapplicable`** (was: the combined leg recorded seam-absent). No wire surface causes a subscription state change.
- **New scenario `trigger-dead-letter-read`** (major 1; `inapplicable` unless the host advertises `triggerBridge.deadLetter` and `inboundSigning`): `openwop.requirement.0232.trigger-dead-letters.paging` (limit clamped, `nextCursor` continues), `.cursor-bound` (another subscription's cursor `400 validation_error`), `.tenant-bound` (another tenant's read `404`, as for an unknown id; needs `OPENWOP_TEST_TENANT_B_API_KEY`, `blocked` without it).
- **Sabotage.** `lib/trigger-dead-letter-witness.test.ts`, eleven cases against the pure judge and the committed page schema. Each defect fails only its rule. No host serves the read yet, so there is no live proof.
- **Host impact.** A host serving the seams: unchanged, except leg 4 is two rows. A host with no seams that advertises `openwop-trigger-bridge` (openwop-app's production): leg 4b records `inapplicable`, and leg 4a stays `blocked` until the host advertises and serves `triggerBridge.deadLetter`.
- **The 2.45.10 cycle opened** with RFC 0232's filing; its gap register changes the packed `spec/v1/gaps.json`.

## [2.45.9] — 2026-10-02 — a trigger leg that observed nothing is inapplicable, not blocked

- **Fix: `trigger-stream-cdc-sources` no longer records `blocked` on a host that serves neither `stream` nor `change`.** The ingest leg skipped both sources on such a host and then passed with zero assertions and no reason. RFC 0148 §A records that as `blocked`, and a `blocked` row denies a major-1 bundle (RFC 0168 §E.1). It now records `inapplicable`, with the reason. The dedup leg's pre-RFC 0127 branch said `blocked` for the same condition and now says `inapplicable`. An unwired seam is still `blocked`, and a host that advertises either source and refuses it still fails.
  - **Found by** openwop-app's 2.45.8 seam-free run, ahead of its RFC 0230 certified cut. My own harness run with the seams on recorded the same row, so the seams play no part in it.
  - **Proof.** On openwop-app's in-process harness, the row was `blocked` before the change and is `inapplicable` with the reason after it. All nine tests pass.

## [2.45.8] — 2026-10-02 — RFC 0229 Accepted on MyndHyve's production cut; a v2 witness for tableStorage schema enforcement

- **The 2.45.8 cycle opens.** RFC 0229's and RFC 0228's gap registers change the packed `spec/v1/gaps.json`.
- **New scenario `v2-table-schema-enforcement`** (major 2, unaided; RFC 0228 gap G4). The v1 twin `table-schema-enforcement` drives a test seam; this port runs the new `conformance-table-schema-probe` fixture three times, each on a fresh table declared `{ k: string, n: number }`. Logic in `lib/table-schema-witness.ts`.
  - `openwop.requirement.storage.table-schema-control-insert-completes`: a well-typed insert completes. It is the positive control.
  - `openwop.requirement.storage.table-schema-insert-mistyped-refused`: an insert with `n: "not-a-number"` fails the probe node `validation_error` with `details.service: tableStorage`.
  - `openwop.requirement.storage.table-schema-update-mistyped-refused`: an update setting `n` to a string fails the same way.

  **Dispositions.** `tableStorage` not advertised, or the fixture not advertised: `inapplicable`. The fixture is the opt-in, as for the budget and safeFetch witnesses. A fixture run that cannot be created, finish or be read: `blocked`. A failed control: the control row fails and the two refusal rows are `blocked`, since a host that refuses every insert would pass them vacuously.

  **Sabotage.** `lib/table-schema-witness.test.ts`, eight cases against the scratch host. A host that accepts a mistyped insert, or a mistyped update, fails only that row. v1's `table_schema_violation` fails both refusal rows. `validation_error` without `details.service` fails and cites `errors.md` §Host-service refusals. A probe that refuses everything fails the control.

  **Host impact: none today.** No host advertises `tableStorage` at major 2, so all three rows record `inapplicable`.
- **New fixture `conformance-table-schema-probe`** (`fixtures.md` §The tableStorage schema probe fixture). Its node `core.conformance.table-schema-probe` is conformance-RESERVED and calls the host's own `ctx.storage.table`. A host MUST NOT advertise it unless it advertises `tableStorage`.
- **`trigger-bridge-delivery` runs every witness path a host offers (RFC 0230).** Until now the signed public-ingest path ran only when the delivery seams were absent. With the seams mounted it never ran. Without them, the seam-only leg 4 was red, so the profile did not certify, and an uncertified bundle is not acceptance evidence (RFC 0174 §B.1). Legs 1–3 now run the seam path whenever the seams are served, and the signed-ingest path whenever `triggerBridge.ingestion.inboundSigning` is advertised. A host that offers both must pass both, and each row notes which paths ran.
  - **`trigger-refused-event-keeps-subscription`** records `inapplicable`, not seam-absent, on a host with no seams that advertises `inboundSigning`. The dead-letter leg above already witnesses the same rule on its signed ingest, and in strict mode this file used to fail such a host right after that leg had observed it.
  - **Proof.** On openwop-app's in-process harness, with the seams on and `OPENWOP_TRIGGER_INBOUND_SIGNING=true`, all four legs pass. A sabotaged dedup assertion on the signed path fails leg 1, so that path now runs on a host that also serves the seams.

## [2.45.7] — 2026-10-02 — a strict-mode host that does not advertise `workspace` is not failed; RFC 0231 Accepted

- **Fix: `v2-workspace-scope-from-identity` no longer fails a strict-mode host that does not advertise `workspace`.** The file gated with `gateFamily('workspace')`, which under `--require-behavior` fails an unadvertised family unless the operator opts it out. Its own header says an unadvertised family is `inapplicable`, and its sibling isolation scenarios (`v2-storage-`, `v2-queue-cross-tenant-isolation`) read with `familyAdvertised` and recorded `inapplicable` in the same run. It now reads with `familyAdvertised`.
  - **Found by** MyndHyve's 2.45.5 cut: both `0059.workspace-scope-*` rows `executed-fail` on a host that does not serve `workspace`.
  - **Proof.** Against a scratch host that does not advertise the family, in strict mode: both legs failed before the change; the three rows are `inapplicable` after it. A host that advertises `workspace` is unchanged (the v2 reference host passes both rows on its certified 2.45.6 cut).
  - **Workaround on 2.45.3–2.45.6:** `OPENWOP_OPTED_OUT_PROFILES=family.workspace`, which records the rows `skipped`.
- **The 2.45.7 cycle opens.** RFC 0231's gap register changes the packed `spec/v1/gaps.json`: G3 and G4 close, and G2 and G7 are `externally-gated`. No scenario changes.

## [2.45.6] — 2026-10-02 — RFC 0231 (Active): a host says which budget exhaustion behaviours it serves

- **The 2.45.6 cycle opens.** RFC 0231's gap register changes the packed `spec/v1/gaps.json`.
- **New scenario `v2-budget-exhaustion-facet`** (major 2, unaided; RFC 0231). Logic in `lib/exhaustion-facet-witness.ts`.
  - `openwop.requirement.runs.budget-exhaustion-facet-contains-fail`: an advertised `budget.onExhaustion` is a non-empty list of `fail` and `interrupt` that contains `fail`.
  - `openwop.requirement.runs.budget-unserved-exhaustion-refused`: where the list leaves out `interrupt`, a create asking for it answers `422 capability_not_provided`. The suite sends one create and cancels any run a non-conforming host starts.

  **Dispositions.** No `budget`, no list, or `enforce` not `hard`: `inapplicable`. A list that includes `interrupt`: the refusal row is `inapplicable`, and the served path has no witness (RFC 0231 gap G2). No advertised fixture: the refusal row is `inapplicable`.

  **Sabotage.** `lib/exhaustion-facet-witness.test.ts`, nine cases against the scratch host. The refusal row fails on a host that accepts the run, answers `400 validation_error`, or answers `422` with another code. The first row fails on a list without `fail`, an empty list and a bare string.

  **Host impact: none today.** No host advertises `budget.onExhaustion`, so both rows record `inapplicable` everywhere.
- **`lib/scratch-host.ts` can refuse a create by its body** (`createRefusal`). Unset, every create is admitted as before.

## [2.45.5] — 2026-10-01 — a prefix floor row is written only for a claimed profile

- **The 2.45.5 cycle opens.** A runner change alters the packed content.
- **Fix: an unclaimed prefix floor no longer blocks a major-1 bundle.** The runner wrote `openwop.floor.any.interrupt-` for every floor in the v1 table. On a major-1 host that does not claim `openwop-interrupts`, no `interrupt-*` file passes, so the row was `blocked`, and a v3 bundle with any `blocked` row certifies nothing (RFC 0168 §E.1). The row is now written only when the profile is claimed, as the any-of rows have been since 2.45.4. A claimed profile is unchanged.
  - **Who is affected:** a major-1 host that cuts a v3 bundle without claiming `openwop-interrupts`. No such host is known. Major-2 bundles never carried the row.
  - **Proof.** `floor-prefix-claimed.test.ts`: the same evidence yields no row unclaimed and a `blocked` row claimed; a witnessed `interrupt-*` pass still satisfies a claimed floor.

## [2.45.4] — 2026-10-01 — v2 ports of production-backpressure and budget-enforcement, on a per-major profile

- **The gate runs every host-free scenario** (not packed; no scenario changes). New `scripts/list-host-free-scenarios.mjs` lists the scenarios whose import closure never reaches `lib/driver`, `lib/sse` or `lib/env` and never calls `fetch(`: 70 files today. `scripts/openwop-check.sh` runs them with `OPENWOP_BASE_URL` and `OPENWOP_API_KEY` unset, after the nine hand-listed files.
  - **Why.** `host-callback-declaration` and `runner-ledger` failed on every host in the 2.45.3 candidate and nothing in CI said so (#1835).
  - **Proof.** Clean tree: 66 files pass and 4 skip, no failure. With `REQUIRES_HOST_CALLBACK` removed from `v2-tool-authorization-fail-closed`, the step fails on `host-callback-declaration`.
  - **Limits.** The walk reads static relative imports. `--check` fails if the set is empty or loses a known member. `ai-envelope-shape` is on the hand list and outside the derived set, so the hand list stays.
- **The 2.45.4 cycle opens.** Two new scenarios and one new fixture change the packed content.
- **Fix: an unclaimed any-of floor no longer blocks a major-1 bundle** (a 2.45.3 defect). The runner wrote the `openwop.floor.anyof.byok-roundtrip+secrets-run-witness` summary row for every floor in the v1 table, claimed or not. A host that does not advertise secrets records both members `inapplicable`, so it got one `blocked` row for `openwop-secrets`, a profile it never claimed, and a v3 bundle with any `blocked` row certifies nothing (RFC 0168 §E.1). The row is now written only when the profile is claimed. A claimed profile is unchanged: unwitnessed members still record `blocked` and deny it.
  - **Who was affected:** a major-1 host cutting a v3 bundle on 2.45.3 without claiming `openwop-secrets`. Major-2 bundles never carried the row.
  - **Proof.** `floor-any-of.test.ts`: the same evidence yields no row unclaimed and a `blocked` row claimed. Found by running the derivation, after reading the code had suggested the row was harmless.
- **What differs between majors is now data** (`src/lib/major-profile.ts`). One table row per major holds the run path, the version headers, the event names (from the codemap), where retry timing lives, how a family is advertised, and how a run budget rides on `createRun`. A shared witness takes a profile and never names a major, so a port to a later major is one row plus a thin scenario file. A major with no row throws; it never falls back to an older major's rules.
- **New scenario `v2-production-backpressure`** (major 2, unaided; `conformance.md` §Production profile). Gated on `production.backpressure.inflightCap`. The suite holds that many event streams open, waits for each to open, and sends one more request.
  - `openwop.requirement.production.backpressure-refusal`: the extra request answers `503 service_unavailable` with `Retry-After`, equal to `retryAfterSeconds` where advertised.
  - `openwop.requirement.0171.error-registry.no-retry-details`: the refusal carries no `details.retryAfter*`. v1 required `details.retryAfter`; v2 forbids it.
  - **Dispositions.** No `production`, `backpressure` or `inflightCap`, a cap above 64, or an unadvertised hold or probe fixture: `inapplicable`. A slot that cannot be held, or a probe with no response: `blocked`.
  - **Not ported:** v1's "discovery is exempt from the cap" leg. No v2 document states it.
- **New scenario `v2-budget-enforcement`** (major 2, unaided; `runs.md` §`budget` section). At major 2 a budget rides on `createRun` (`configurable.budget`), so no seam is needed. The suite runs the new fixture with `{ maxToolCalls: 2, thresholdPercent: 50, onExhaustion: "fail" }` and reads the log through the poll.
  - `openwop.requirement.runs.budget-lifecycle`: `budget.reserved`, `budget.threshold-crossed` and `budget.exhausted`, in order.
  - `openwop.requirement.runs.budget-enforcement`: a `hard` host emits `cap.breached` (`budget-tool-calls`) and fails the run `budget_exhausted`; an `advisory` host does not stop it.
  - `openwop.requirement.runs.budget-content-free`: no `budget.*` or `cap.breached` payload carries pricing or a credential.
  - **Dispositions.** No `budget`, no `toolCalls` dimension, or the fixture unadvertised: `inapplicable`. The fixture is the opt-in, so a host that advertises `budget` without seeding it is unwitnessed, not blocked. A refused valid create: `executed-fail`.
  - **Not ported:** v1's `budget_model_denied` leg. It needs a fixture that resolves a model without a seam.
- **New fixture `conformance-budget-tool-calls`**: one `core.conformance.mock-agent` with three scripted tool calls.
- **Proof.** No host serves either family unaided at major 2, so both witnesses are proven against `src/lib/scratch-host.ts`, a profile-driven test double: 29 self-tests, one defect each (`backpressure-witness.test.ts`, `budget-witness.test.ts`, `major-profile.test.ts`). The scenario files were also run end to end against a conforming and a defective scratch host.

## [2.45.3] — 2026-10-01 — RFC 0229 (Active): a production host can witness secret resolution without an oracle; v2 tenant-isolation witnesses for storage, fs, memory, workspace, queues and secrets

- **Two self-checks that failed on every host are fixed before the cut.** Found by running the candidate on openwop-app at major 1 against 2.45.2: four rows went `executed-pass` → `executed-fail`, and both files failed the same way with no host.
  - `host-callback-declaration`: `v2-tool-authorization-fail-closed` imports `lib/effect-receiver` and now exports `REQUIRES_HOST_CALLBACK`.
  - `runner-ledger`: the derivation emits the any-of summary row for `openwop-secrets` whatever profile is claimed, as it does the prefix rows. The test's synthetic report holds neither member, so the row is `blocked`; the test now asserts that and excludes it from the claimed floor's pass count. The derivation is unchanged.
  - The rest of that diff was as intended: no row newly `blocked`, the four `0083.trigger-delivery.*` rows and the any-of row `executed-pass`, `secrets-run-witness` and `trigger-refused-event-keeps-subscription` `inapplicable`.
- **The 2.45.3 cycle opens.** RFC 0229's gap register changes the packed `spec/v1/gaps.json`.
- **A lost response is `blocked`, not `executed-fail`** (#1829).
  - **Bound.** `driver.request` gives each request 20 s (`REQUEST_TIMEOUT_MS`, scaled by `OPENWOP_POLL_TIMEOUT_SCALE`), below vitest's 30 s `testTimeout`. The body read is under the same bound. A caller's own `signal` replaces the bound, and its abort is rethrown as-is.
  - **Named.** A timeout or a failed connection throws `TransportError` (`transport-loss: <METHOD> <origin+path> got no response …`). The query string is dropped from the message.
  - **Recorded.** A test that fails on a transport loss before its first assertion records `blocked`; the file row follows when every failure in it is one and nothing was asserted. A loss after an assertion stays `executed-fail`, and an assertion failure is never excused.
  - **Why.** On MyndHyve's 2.45.2 cut the runner's network dropped for about 9 s. `v2-mcp-client-results` hung to the harness timeout and recorded `executed-fail` with 0 assertions against a host that had answered in 2.6 ms. `blocked` still denies certification, so a flaky runner cannot certify; it can no longer convict the host.
  - **Proof.** `src/lib/driver-transport-loss.test.ts` (10 cases): a local server that never answers yields a timeout `TransportError` well inside the bound; without the classification the same failure is `executed-fail`.
- **New scenario `v2-eval-mode-unadvertised-refused`** (major 2, unaided): a host that does not advertise `agents.evalSuite` answers `POST /runs {mode: "eval"}` with `422 capability_not_provided` (`runs.md` §Refusals; `openwop.requirement.runs.eval-mode-unadvertised-refused`). The eval scenarios ran at major 1 only, so nothing measured this at major 2. A host that advertises the facet records `inapplicable`. If a host wrongly accepts the create, the leg cancels the run before asserting.
  - **Proof.** Passes on the v2 reference host with openwop-examples #143; fails on the host without it, which answered `capability_required`.
- **`trigger-bridge-delivery`: a normative-surface witness path (RFC 0230), and one requirement per leg.**
  - **Split.** The single combined `it` becomes four, each with its own requirement id: `openwop.requirement.0083.trigger-delivery.{dedup,dead-letter,causation,runless-content-free}`. The old per-`it` id aliases to the dedup leg.
  - **Seam path unchanged.** It stays the primary witness whenever the host serves the seams.
  - **Normative-surface path.** When the seams are absent and the host advertises `triggerBridge.ingestion.inboundSigning: ["standard-webhooks-1"]`, legs 1–3 run it. The suite registers a webhook subscription, then POSTs Standard-Webhooks-signed bodies to its `ingestUrl` with no OpenWOP credential:
    - dedup: 202, then `200 duplicate` with the same `runId`;
    - dead-letter: a bad signature gets 401 with no run, the subscription stays `active` (RFC 0230 §C.1), and a signed post then gets 202;
    - causation: `run.started.causationId` via the run's own event poll.
  - **Run-less content-freeness** stays seam-only, since those events are on no run's log. It **stays in the floor**, which never narrows: a seam-free host records one honest red row instead of three.
  - **Proof.** Measured on openwop-app with the RFC 0230 route on and the seams off: legs 1–3 pass in strict mode on the new path. Sabotaged host builds each fail only their own leg:
    - a duplicate `webhook-id` starting a new run fails dedup;
    - a bad signature accepted fails dead-letter;
    - a refused post dead-lettering the subscription fails dead-letter;
    - a missing `causationId` fails causation.
- **RFC 0229 `Active`** (the window is waived by steward override of RFC 0147 §A.6). Two new scenarios, `secrets-run-witness` (major 1) and `v2-secrets-run-witness` (major 2), share `lib/run-secrets-witness.ts`. Each draws a fresh 64-character value `C` per run, supplies it as `createRun.runSecrets` under `run:openwop-witness`, and runs the fixture `openwop-secrets-run-witness`. Four rows, the same ids at both majors:
  - `openwop.requirement.secrets.run-witness-resolves`: `matched: true` for `C`, and `false` when `expectedSha256` names another value;
  - `openwop.requirement.secrets.run-witness-redacted`: `C` is absent from the create answer, snapshot, polled and `debug`-mode events, the run list and the debug bundle where served. The scan reads raw text and covers every encoding RFC 0229 §F lists. It also covers the digest, wherever the suite did not send that digest itself;
  - `openwop.requirement.secrets.run-witness-scope-bound`: a non-`run:` ref fails `credential_forbidden`; an unsupplied or earlier run's `run:` ref fails `credential_not_found`; a branch fork, where served, fails `credential_not_found`;
  - `openwop.requirement.secrets.run-secrets-outside-request-digest`: a same-key retry differing only in `runSecrets` replays with the original `runId` and `OpenWOP-Idempotent-Replay: true`, is never `409 idempotency_key_mismatch`, and its value appears nowhere.

  **Dispositions.** Facet absent: `inapplicable`. Facet without the fixture: `blocked`. A refused well-formed `runSecrets`: `executed-fail`.

  **Sabotage.** Each row failed against a scratch host with its defect: a witness that resolves a stored secret by a non-`run:` name, an echoed value, an emitted digest, a digest-covering idempotency record, a fork that inherits, and a cross-run fallback. The clean host passed all four rows at both majors.
- **The `openwop-secrets` floor is an any-of group** (`requiredAnyOf`, RFC 0229 §E). It is satisfied by a witnessed pass of `byok-roundtrip` or `secrets-run-witness` with no member failing, and never by an `inapplicable` one. The runner writes one summary row, `openwop.floor.anyof.byok-roundtrip+secrets-run-witness`, and both bundle verifiers and the `--certify` witness count read it. `src/lib/floor-any-of.test.ts` pins this.
  - `byok-roundtrip` records `inapplicable` instead of `blocked` when the canary fixture is withheld and the host advertises `secrets.runSecrets` and the witness fixture. A host that takes the other path is not denied the bundle over a canary it does not serve.
  - Otherwise `byok-roundtrip` is unchanged.
- **Host impact: none today.** No committed bundle and neither live production host advertises `secrets.runSecrets`, so both new files record `inapplicable` everywhere, and `byok-roundtrip` keeps its current disposition.
- **New v2 tenant-isolation witnesses** from `docs/V2-WITNESS-COVERAGE.md`, each sabotage-proved against a host with the exact defect: `v2-storage-cross-tenant-isolation` (eight families, one id each), `v2-fs-sandbox-escape-refused` (absolute, `..`, symlink), `v2-memory-cross-tenant-isolation`, `v2-workspace-scope-from-identity`, `v2-queue-cross-tenant-isolation`, and `v2-secret-canary-absent` (a host-resolved secret on no readable surface, including after a failure and in a fork). Each is `inapplicable` where its family is not advertised; MyndHyve runs the memory and secret-canary legs.
- **`memory-attribution-replay-stable` runs on v2 hosts.** `emitsWriteEvents()` (`lib/memoryAttribution.ts`) required `attribution.supported === true`, a field a v2 family record does not have (presence is the claim, RFC 0169 §A.2), so the file recorded `inapplicable` on every v2 host, including the two that advertise `memory.attribution.emitsWriteEvents: true`. At major 2 it now reads `emitsWriteEvents` on the present record; major 1 still requires `supported`. `memoryWrittenEvents()` read `GET /runs/{runId}/events` at major 2, which is the SSE stream, so once the gate opened every leg would have recorded `blocked` ("run wrote no memory"). It now reads `GET /runs/{runId}/events/poll` and pages on `afterSequence`. No other `conformance/src/lib` helper that a major-2 scenario imports has the same bug (`toolCatalog`, `context-budget` and `run-secrets-witness` were already major-aware). Sabotage: against a loopback v2 stub, the clean host passes, and a replay that re-mints ids, one that suppresses them, and one that adds a fresh id each fail. A host without the facet records `inapplicable`. Self-test: `lib/memoryAttribution.test.ts`.
- **New scenario `trigger-refused-event-keeps-subscription` (major 1), for the §F.2 Class 3 correction (RFC 0230 risk R3).** Row `openwop.requirement.trigger-bridge.refused-event-keeps-subscription`. The row is gated on the `openwop-trigger-bridge` profile and on `webhook` in `triggerBridge.ingestion.externalSources`. It drives the delivery seam's new OPTIONAL `scenario: "refused"`, then `deliver` on the same `subscriptionId`, and asserts three things:
  - the refused event is a dead-lettered `trigger.delivery.attempted` and starts no run;
  - no `trigger.subscription.state.changed` is emitted, and the subscription reads back `active`;
  - the next verified event on that subscription is delivered.

  **Dispositions.** Seam without `refused` (`400`): `blocked` (fails under strict mode). No `webhook` ingestion: `inapplicable`.

  **Sabotage.** Proved against a loopback stub. The corrected host passes (default and strict). Each defective variant fails: the old subscription-level transition with its `state.changed`; the same transition with no event (the read shows `dead-lettered`); a refused event that starts a run. **Host impact:** trigger scenarios are major-1 only and no committed bundle carries one; a major-1 host that derives the profile with `webhook` ingestion records `blocked` until its seam serves `refused`.

## [2.45.2] — 2026-09-30 — a run-failure code must be registered or a vendor code (no longer advisory)

- **`errors.event-code-registered` is required** (#1698). The leg in `v2-error-registry` shipped ADVISORY in 2.43.1: an unregistered, non-vendor code on `run.failed`, `node.failed` or the snapshot's `error` recorded a partial witness naming the codes, while hosts remapped. That branch is removed, so such a code now fails the row, which names each `where=code`.
  - **Evidence.** All three hosts' latest certified bundles record it as a clean `executed-pass` (2 assertions, no partial-witness detail), each verified under the key its host serves:
    - the v2 reference host at 2.44.6 (witness `188a23d56886`);
    - MyndHyve at 2.44.3 (`58da9407e616`);
    - openwop-app at 2.44.5 (build `ab77c3aa`, `cb16716e1be6`).
  - **Negative control.** A stub host whose failed run carries `totally_unregistered_code` passed the advisory leg and now fails it. A vendor code (`example.conformance_failure`) still passes.
  - **Ids.** The title drops "(advisory in 2.43.1)". The per-`it` id is unchanged, since the slug is capped before those words.

## [2.45.1] — 2026-09-29 — the run-list legs stop walking once they find their runs, and no scenario skips every test at describe level

- **No scenario file skips every test at describe level any more, and the guard is a hard rule** (patch; no requirement added or removed; the gates are identical, and only their placement moves).
  - **Background.** `describe-level-skip.test.ts` (2.44.9, #1686) ratcheted 56 non-floor files in which every test sat under `describe.skipIf`. vitest runs no setup hook for such a file, so it recorded no disposition when its gate held, and the runner resolved it to a report-derived `blocked` naming no reason.
  - **The conversion.** Each file now un-gates its `describe`s and opens every test with `if (GATE) return softSkip(...GATE_WHY)`, done by an AST codemod over the unchanged predicates. `GATE_WHY` is a module constant naming the RFC 0148 §A disposition, checked in this order:
    - `inapplicable` for a capability the host does not advertise (`isAgentSupported()`, `hasLongTermMemory()`, `isConversationPrimitiveSupported()`, `isOrchestratorSupported()`, reasoning verbosity `off`, and the like), and for no target or a published package without the scenario sources;
    - `skipped` for an operator opt-in that is not set (`OPENWOP_RUN_RESTART_DURING_RUN`, `OPENWOP_SKIP_SCALE_PRODUCTION`);
    - `blocked` for a withheld fixture, naming it.

    A capability that is absent wins over a missing fixture, because then the requirement does not apply at all. `durability-poison-exhaustion` keeps the `inapplicable` its module-scope record already gives a missing fixture. `agentPackHandoffSchemaValidation`'s nested `describe.skipIf(!hasHandoffValidation())` is converted too.
  - **Measured.** Against a stub host that advertises no fixtures and no capabilities, with the ledger on: before, 4 of the 56 files wrote a row; after, all 56 do, and none carries the unclassified-return detail (31 `blocked`, 23 `inapplicable`, 1 `skipped`, and 1 `executed-pass` for the corpus check `host-callback-declaration`, which passes both before and after).
  - **The guard.** The ratchet (ceiling 56) is replaced by a hard rule: no scenario file, floor or not, may skip every test at describe level. Adding such a file fails with the offender named.

- **`v2-run-list`: a bounded walk instead of a full-history walk** (patch; no requirement added or removed).
  - **Defect.** `walk()` followed `nextCursor` to the end of the list or `MAX_PAGES` (50), although the list is newest first (`runs.md` §List) and the two runs the leg had just created sit on page 1. A long-lived host's conformance tenant gains hundreds of runs per cut, so the walk grew with the tenant's age. On openwop-app's b29427fef major-2 cut it outran the 30 s test timeout, and `0182.run-list.tenant-scoped` failed on the tenant's history, not on host behaviour.
  - **Fix.** New pure helper `lib/run-list-walk.ts` (`walkRunList`). It stops once every created id is seen, then follows a two-page tail, so a host-minted cursor is still exercised. A created id that never appears within the 50-page cap fails the leg; it is never a silent pass.
  - **Unchanged checks.** Every page walked is still validated against `run-list-response.schema.json`, checked against `maxPageSize`, and every id seen is checked for the caller's tenant (identity.md §5).
  - **New check.** The unfiltered leg asserts newest-first: the second created run is listed before the first. The filtered leg uses the same walk.
  - **Proof.**
    - Server-free self-test `run-list-walk.test.ts` (6). Removing the early stop fails it (51 fetches, not 3), and so does dropping the tail.
    - Measured on a stub host with 40 prior runs, 3 per page:
      - created runs on page 1: pass.
      - created runs on pages 3–4: pass (the walk finds them).
      - one created run omitted: fail.
      - another tenant's run interleaved: fail on the tenant check.
      - created runs listed oldest first: fail on the new order check.

## [2.45.0] — 2026-09-29 — a host that grants an origin admits the contract's request headers in preflight

- **New scenario `v2-cors-preflight`: `openwop.requirement.headers.cors-preflight-admits`** (#1763; minor, since a scenario is added). It witnesses the new `headers.md` §Cross-origin preflight (Class 3).
  - **Probe.** For every operation in `spec/v2/path-manifest.json` it sends `OPTIONS <path>` with `Origin`, `Access-Control-Request-Method`, and `Access-Control-Request-Headers`. The headers requested are that operation's declared request headers, plus `authorization` when authenticated and `content-type` with a body.
  - **Reading.** It reads the answer as the Fetch standard's CORS-preflight check does. A CORS-safelisted method needs no listing. `*` admits nothing once credentials are allowed, and never admits `authorization`.
  - **Gate.** It is self-gated on the host's grant: an operation whose preflight does not grant the origin is not judged, and the row is `inapplicable` when none is. The origin is `OPENWOP_CORS_ORIGIN` (default `https://conformance.invalid`), so an allowlisting host's operator can name an allowed one.
  - **Verdicts.** Fails naming each granted operation and the missing names. Passes with an `observed:` detail (granted count).
  - **Measured on stub hosts.** A copy of openwop-app's current middleware (reflect any origin, explicit list) records `executed-fail` on four operations: `getCapabilities` and `getRun` (`If-None-Match`), `createRun` (`OpenWOP-Force-Engine-Version`), `getContentPage` (`Accept-Language`). A host that reflects the request headers passes. A host that answers no CORS is `inapplicable`.
  - **The per-operation sets come from the manifest.** `spec/v2/path-manifest.json` now carries `requestHeaders`, `authenticated` and `requestBody` per operation, written by `derive-v2-api.py` from `api/v2/openapi.yaml`, so the suite reads them without a YAML parser.

## [2.44.9] — 2026-09-29 — a floor gated on a withheld fixture records `blocked`, not nothing

- **Nine v1 floor files no longer skip at describe level** (#1686). Each of the following gated every test with `describe.skipIf(!isFixtureAdvertised(…))`: `eventOrdering`, `failure-path`, `idempotency`, `interrupt-clarification`, `replay-fork`, `runs-lifecycle`, `stream-modes`, `stream-modes-buffer` and `stream-modes-mixed`. When every test in a file is describe-skipped, vitest runs none of `setup.ts`'s hooks for it, so the file's floor requirement got no ledger row. `--certify` then counted the floor unclassified and rejected the whole certification, not just the profile. `byok-roundtrip` hit this on openwop-app's 2026-09-28 major-1 cut (`certified: none`) and was fixed in #1708. Each test in the nine files now opens with `if (SKIP) return softSkip('blocked', NO_FIXTURE_REASON)`, so a withheld fixture records `blocked` with the fixture named. That denies only the affected profile. It is `blocked`, not `inapplicable`: the host advertises the capability the floor witnesses, so the requirement applies to the captured discovery, and a withheld fixture is exactly RFC 0148 §A's `blocked` ("a required seam, fixture … was unavailable"). `byok-roundtrip`'s `blocked` (#1708) stands for the same reason. Measured against a stub host that advertises no fixtures, with the ledger on: before, `runs-lifecycle` wrote no ledger row; after, `openwop.floor.runs-lifecycle` is `blocked` with the reason. A test that passed before still passes: the gates are unchanged, only where they sit.
- **New self-test, `describe-level-skip.test.ts`** (server-free, `test:self`). It fails when a v1 floor file (`PROFILE_FLOOR_SCENARIOS`, `required` plus every `conditional` branch) can skip every test at describe level. A gate on having no target (`!process.env.OPENWOP_BASE_URL`) is exempt, since with no host there is no bundle. A ratchet also holds the 56 non-floor files with the same shape at a ceiling of 56. Those rows resolve to a report-derived `blocked` that names no reason; that is the right disposition, and they certify nothing either way. Sabotage: reverting `runs-lifecycle` to its describe-level gate fails the floor rule, and adding a new all-gated file fails the ratchet.

## [2.44.8] — 2026-09-29 — every subscribed event of a run is delivered

- **`0173.webhook-delivery-complete`: every matching event reaches a healthy receiver at least once** (#1781). A new leg in `v2-webhook-durable-delivery` (target major 2, gated on `webhooks` and `conformance-noop`) reads `webhooks.md` §Durability, "deliver each matching event at least once", across a whole run; no row did before. It registers one subscription to `run.started`, `node.started`, `node.completed` and `run.completed` with a receiver that answers `204` to everything, and runs the noop fixture. The expected set is every logged event of a subscribed type (`GET /runs/{runId}/events/poll`), keyed by `sequence`. Each must arrive at least once, deduplicated on `(webhookId, runId, sequence)`; duplicates are counted, never held against the host. The wait is `retryWaitFor`: the advertised `maxElapsedMs` plus the grace (RFC 0225), else the cap or the floor. The row convicts when some of the run's subscribed events arrived and others did not, or when nothing arrived and nothing reached the listener; nothing of this run arriving while other traffic did is `blocked`. A pass carries an `observed:` detail (counts, duplicates, slowest first arrival, wait path). The leg unregisters its subscription. Measured on the v2 reference host (openwop-examples `d0255b4b`): `executed-pass` in 255 ms; with its `run.started` fan-out removed, `executed-fail` naming `run.started (sequence 0)` after the 90 s window, and the file's other five legs stay green, which is the gap: myndhyve#560's lost `run.started` fan-out was convicted only incidentally, under the wrong MUST (#1780). Surveyed against the three hosts' code: each delivers every subscribed type and passes on its certified deployment (MyndHyve's window is its advertised 600000 ms plus the grace).

## [2.44.7] — 2026-09-29 — RFC 0223 G11 and RFC 0140 G10 close on a certified cut

- **The 2.44.7 cycle opens.** The packed `@openwop/spec-artifacts` gaps register changes: RFC 0223 G11 (`0223.reject-loopback-reasks`) and RFC 0140 G10 (`replay.suppression-execution-ordinal`) close on the v2 reference host's certified 2.44.6 cut. No scenario is added or removed.

## [2.44.6] — 2026-09-29 — RFC 0228 registers the v1 host-service codes, RFC 0227 moves the generated error table out of the core budget, and the last core families get v2 homes

- **`0171.error-registry-prose-parity` is re-pointed (RFC 0227).** The `errors.md` status table moved to `spec/v2/generated/error-codes.md`, which the packed `@openwop/spec-artifacts` now ships. The row now requires that `errors.md` links the generated table, that the table holds every registered code, and that every count either document states equals the registry. No scenario is added or removed.
- **The 2.44.6 cycle opens.** RFC 0228 goes `Active`: nine error codes are registered (`storage_limit_exceeded`, `egress_denied`, `upstream_unavailable`, `budget_exhausted`, `budget_model_denied`, `service_unavailable`, `run_expired`, `provider_policy_denied`, `eval_gate_unmet`) and `token_budget_exceeded` narrows to memory distillation. The v2 homes now name the codes their refusals return.
- **New scenario `v2-unadvertised-operation-not-found`** (major 2): an unadvertised `/prompts` or `/content/settings` operation answers `404 not_found`, not v1's `501`. A host that still answers `501` fails it.
- **`multiAgent` levels 2–6** are restated in `spec/v2/core/execution.md`, with per-event rules in `run-event-payloads.schema.json` descriptions. **`aiProviders`' narrowed facets** (`openwop.migration.C2.11`) and **`subWorkflow`'s v1 parent-link fields** (`openwop.migration.C4.18`) are recorded as retired, each with a codemod.
- **`v2-interop-map-coherent`** gets a 180 s per-test timeout: its ~12 sabotaged sub-runs exceeded 30 s whenever the machine was loaded.

## [2.44.5] — 2026-09-29 — a replay short-circuit raises no new interrupt request, and the hold node's outputs are pinned

- **The 2.44.5 cycle opens.** Class 3 and editorial follow-ups to 2.44.4 change the packed `@openwop/spec-artifacts` tree (`replay.md`, `fixtures.md`). No scenario is added or removed.
- **`core.conformance.hold`'s outputs are pinned, and `0223.replay-derives-rejection` cites its MUST.** The hold node's outputs are exactly its resolved inputs, `delayMs` included, under the same keys (`fixtures.md`), so hosts converge. The leg's requirement text now cites `replay.md` §Determinism caveats rule 2, which says a replay short-circuit raises no new `interrupt.requested` (clarified, Class 3).

## [2.44.4] — 2026-09-29 — six more core families get v2 normative homes, replay derives a rejection and counts terminals, and the replay fixtures wait on a pure hold node

- **`0223.replay-derives-rejection`: replay derives a rejection, never re-decides it** (#1756). Two new legs in `v2-approval-reject-disposition` (target major 2), gated on `replay` advertising mode `replay` and on each fixture. The leg forks `mode: "replay"` at the gate's recorded `interrupt.resolved`, so the prefix holds the request and suspension and the fork must supply the resolution. It asserts four things. (i) No new `interrupt.requested` / `approval.requested` for the gate at or after `fromSeq`; this is the discriminator. (ii) The fork's `interrupt.resolved` carries the source's `decision`, `action` and `reason`. (iii) The fork fails the same way: `approval_rejected`, `failedNodeId: gate`, a non-retryable `node.failed`. (iv) Leg A only: a resolve answers `409 interrupt_already_resolved`. Leg B uses `conformance-approval-timeout-approve` and compares the fork's `resolvedBy` with the source's (a host subject or absent, RFC 0183), rather than requiring it absent. `interruptId` equality is not asserted. Forking at the gate's `node.started` was rejected: a host may re-emit the recorded request as history, which cannot be told from a new one. Measured on the v2 reference host (openwop-examples `b6302cd`): both legs `executed-pass`. With its replay derivation disabled, both fail.
- **The loop fixtures are bounded by their scenarios, not a host cap** (#1748). `conformance-approval-reject-loopback` and `conformance-replay-ordinal-loop` no longer claim to be bounded by `settings.maxLoopbackIterations`, which no spec binds. `v2-approval-reject-disposition`'s loopback leg and `v2-replay-suppression-ordinal` create the run with `configurable: { version: 1, run: { recursionLimit: 20 } }` as a runaway guard. A cycle-running host no longer needs a definition-level loopback cap to advertise either fixture.
- **`core.conformance.hold` replaces `core.delay` in the replay fixtures** (#1769). A new conformance-reserved PURE node (`fixtures.md`): it completes after `inputs.delayMs` with its inputs as outputs, is never classified side-effecting, and re-executes live in a replay. `conformance-replay-ordinal-loop` and the v1 `conformance-replay-side-effect` now wait on it. With `core.delay`, which the registry's flow pack declares `role: "side-effect"`, a host honouring `replay.md` rule 4 failed the wait with `replay_source_missing` before the node under test. `v2-replay-suppression-ordinal`'s docstring follows rule 2's re-correction: the ordinal counts recorded terminals, not `node.started`.
- **No leg change for #1770** (`interrupt.md` §Events: the kind-specific interrupt types are now a MAY). The suite never asserted their emission. `spec-artifacts` carries the corrected `interrupt.md`.
- **`webhook-signed-delivery`'s tunnel control registered the tunnel, not loopback, and failed conformant hosts.** The control leg ("with a tunnel wired, the host still refuses the loopback receiver") posted `receiver.url`, commented as "deliberately the raw loopback URL, NOT the tunnel". Since 2.37.0, `startScopedReceiver` returns the PUBLIC FRONT as `url` whenever `OPENWOP_WEBHOOK_RECEIVER_URL` is set: the tunnel, plus the exercise's nonce. So on every tunnelled cut the control registered a legitimate public https destination, a host with a working SSRF guard accepted it, and the row recorded `executed-fail` with "the guard is absent (a finding)". Measured on openwop-app production (2026-09-28, suite 2.43.1): the control failed while the same host answers `https://127.0.0.1:…` and `https://localhost:…` with `400 webhook_url_rejected` ("denied (loopback / link-local / private-IP)"). The control now registers `receiver.localUrl` rewritten to `https:`, so a refusal can only come from the loopback deny list and not from a scheme check. Untunnelled runs are unaffected, because the control soft-skips without a tunnel.
- **The 2.44.4 cycle opens.** Six more core families get a v2 normative home (RFC 0189), which changes the packed `@openwop/spec-artifacts` tree: `memory`, `prompts` and `aiProviders` in `host-services.md`; `limits` in `runs.md`; `artifactTypes` in a new `artifact-type-packs.md`, with field-level rules in `schemas/v2/artifact-type-pack-manifest.schema.json` descriptions. v1-dependent core families: 8 → 3 (`agents`, `budget`, `production`, each blocked on error codes v2 does not register). No scenario changes.

## [2.44.3] — 2026-09-28 — fifteen more core families get v2 normative homes, and webhook retry rows record the wait path they measured

- **Webhook retry rows say which wait path ran and what they measured** (RFC 0225 witness). A passing dead-letter row carried no detail, so a bundle could not show whether its wait came from the host's advertised `retryPolicy.maxElapsedMs`, an operator-raised cap or the 20 s floor, or when the dead-letter arrived. MyndHyve's 2.44.1 cut was the case: it advertises 600000, and it could not be counted as RFC 0225's witness. Rows driven by `retryWaitFor` now carry an informational detail, on passes too. `0173.webhook-durable-delivery.dead-letter` and `0188.dead-letter-content-free` record, for example, `observed: advertised-bound (maxElapsedMs 600000): waited ≤630000ms; 5 attempt(s), last attempt after 225031ms, sink after 231412ms`. The last attempt is a lower bound on the dead-letter time, and the sink read an upper bound. The retry leg, `v2-webhook-unregister-stops-delivery` and `v2-webhook-message-id-stable` record the path and window. The detail is prefixed `observed: `, never `partial-witness: `, so `check-accepted-predicate` counts the row as a full witness. The bundle already carries `detail` on every row inside the witness digest, so the note is signed. New `lib/row-observation.ts`, attached in `setup.ts`; `retryWaitSelection` / `waitObservation` in `lib/webhook-retry-window.ts`; server-free tests in `row-observation.test.ts` and `webhook-retry-window.test.ts`, each sabotage-checked.
- **The 2.44.3 cycle opens.** Fifteen core families get a v2 normative home (RFC 0189), which changes the packed `@openwop/spec-artifacts` tree. v1-dependent core families fall from 23 to 8. No scenario changes: the rules are restated, none added.
  - `events.md`: `feedback`, `providerUsage`, `envelopes`, and the rest of `heartbeat`.
  - `host-services.md`: `secrets`, `modelCapabilities`, `scheduling`, `queueBus`, `toolHooks`, `httpClient`; `runs.md`: `deadLetter`.
  - New `execution.md`: `selfHostedRunner`, `subWorkflow`, `multiAgent` (the family claim and `executionModel` facet); `identity.md` §1.5: `anonymousActor`.

## [2.44.2] — 2026-09-28 — RFC 0215's no-head-of-line leg does not convict a late fan-out, and says when it sampled each count

- **The 2.44.2 cycle opens.** A patch: the requirement is unchanged, and one verdict branch that convicted without the contention it names becomes unjudged. `@openwop/spec-artifacts` moves in lockstep at the same exact pin.
- **`0215.no-head-of-line` no longer fails a host whose `run.started` fan-out is late.** The last branch failed the row as "a bounded dispatcher below the floor" whenever fewer than 8 held attempts had arrived by the time the run was terminal. MyndHyve `00821-qec` hit it twice. In the first cut no held attempt had arrived and the healthy one was delivered. In the second, 2 held attempts had arrived at terminal and 7 later, and the healthy attempt started with 7 held open and none closed. §A forbids an attempt waiting for another subscription's attempt to *finish*. None had finished, so the healthy attempt waited for nothing, and the contention §A.2 names was never established. The row is now `blocked` (unjudged) in that case. A bounded pool still fails: its healthy attempt starts only after a held attempt closes, or never while they stay open. So does a serial dispatcher, through the peak assertion.
- **The detail names each sampling time.** It read "2 held attempt(s) arrived (at most 7 open at once)", with the 2 sampled at terminal and the 7 at the verdict. It now reports what had arrived and was open at terminal, what had arrived by the verdict and the peak, when the healthy attempt arrived, and whether the host had closed any held attempt. It no longer names a cause the data does not show.
- **The verdict is a pure function with self-tests** (`lib/delivery-isolation-verdict.ts`). The tests cover pass, the contention-present fail, a 7-slot pool with a 15 s timeout (fail), a serial dispatcher (peak assertion), and both MyndHyve cuts (unjudged). Sabotage-checked: removing the new branch fails the two MyndHyve cases.

## [2.44.1] — 2026-09-28 — the webhook retry legs outlast an advertised maxElapsedMs, and four families get v2 normative homes

- **The 2.44.1 cycle opens.** `workspace`, `content`, `triggerBridge` and `uiPlugins` get v2 normative homes (RFC 0189), which changes the packed `@openwop/spec-artifacts` tree (`spec/v2/core/host-services.md`, `i18n.md`, `webhooks.md`, `packs.md`, `spec/v2/declaration.json`) after `v2.44.0` was tagged. No scenario changes: the rules are restated from the v1 text, none added or strengthened.
- New `spec/v2/core/storage.md` also changes the packed tree (`spec/v2/core/storage.md`, `spec/v2/core/overview.md`, `spec/v2/README.md`, `spec/v2/declaration.json`). It restates the v1 rules for `fs`, `kvStorage`, `tableStorage`, `sql`, `nosql`, `vectorStore`, `searchIndex`, `blobStorage` and `cache` (RFC 0189 §D). No rule and no wire change, and no scenario change.
- **A webhook retry leg is no longer killed before its own wait elapses** (RFC 0225 follow-up). 2.44.0 made `retryWaitFor` follow an advertised `retryPolicy.maxElapsedMs` plus the 30 s grace (up to 1 h), but the test timeouts were still fixed at registration from the operator cap (90 s by default). A host advertising `maxElapsedMs: 600000` waits 630 s, and its dead-letter leg died at 210 s ("Test timed out in 210000ms"). MyndHyve `00821-qec` recorded `0173.webhook-durable-delivery.dead-letter` and `0188.dead-letter-content-free` `executed-fail` after both passed on 2.43.1. It is the 2.0.2 defect again: a wait longer than the timeout governing it. vitest fixes a timeout before discovery is read, so every test that awaits a retry window now takes its timeout from `retryTestTimeoutMs(waits, slack)`, derived from the largest wait `retryWaitFor` can return (`MAX_RETRY_WAIT_MS`, the 1 h clamp). The timeout is a backstop: each wait is still bounded by its own window, so a host finishes no later than before. Fixed in `v2-webhook-durable-delivery` (retry leg; dead-letter legs), `v2-webhook-unregister-stops-delivery` and `v2-webhook-message-id-stable`. Workaround on 2.44.0: `OPENWOP_WEBHOOK_RETRY_WAIT_MS=600000`.
- **A self-test holds every call site to it.** `lib/webhook-retry-window.test.ts` scans the scenarios: each `it` that awaits a retry window must register a `retryTestTimeoutMs(N, …)` timeout with N at least its number of waits, and every scenario that computes a window must be seen by the scan. Sabotage-checked: restoring any of the four cap-derived timeouts fails it.
- **`0215.no-head-of-line` is not this bug.** `v2-webhook-delivery-isolation` waits the fixed 20 s floor under a timeout that covers it, and never calls `retryWaitFor`.
- **Suite `2.44.1`**. `@openwop/spec-artifacts` moves in lockstep at the same exact pin.

## [2.44.0] — 2026-09-28 — three run-failure codes registered, a webhook retry bound hosts can advertise, and RFC 0219 Accepted

- **RFC 0219 is `Accepted`** (corpus only; no scenario change). The flip changes the packed `@openwop/spec-artifacts` tree through `spec/v1/gaps.json`: 0219 gap G6 is closed (SDK 2.5.0 sends the header), G7 is declared (`no-floor-no-refusal` needs a host with no `minClientVersion`), and G8 is transferred to #1763 (CORS).
- **The 2.44.0 cycle opens.** RFC 0226 (`Active`) changes the packed `@openwop/spec-artifacts` tree after `v2.43.2` was tagged: `spec/v2/errors.json` gains `node_config_invalid` (422), `sandbox_invocation_error` (422) and `mcp_error` (502), `since` 2.44, and `capability_not_provided`'s `meaning` widens. The generated `schemas/v2/error-envelope.schema.json` and the `errors.md` table follow (108 → 111 codes). A minor, not a patch: the registry gains members. No scenario changes: `openwop.requirement.errors.event-code-registered` already reads every run-failure code against the registry, so a host emitting the three codes passes it once they are registered.
- **RFC 0225 (`Active`; window waived by steward override of RFC 0147 §A.6): a webhook host may advertise `retryPolicy.maxElapsedMs`** (#1736). `lib/webhook-retry-window.ts` waits for an advertised bound plus a 30 s grace (the env var can still only raise it; 1 h ceiling). `v2-webhook-durable-delivery`'s dead-letter leg convicts only past that bound, on its existing row `0173.webhook-durable-delivery.dead-letter`. Without the member the leg stays `blocked`, as before.
- **Suite `2.44.0`**. `@openwop/spec-artifacts` moves in lockstep at the same exact pin.

## [2.43.2] — 2026-09-28 — three Class 3 corrections, and a failing scenario hook no longer hides its test

- **The 2.43.2 cycle opens.** #1724 changes the packed `@openwop/spec-artifacts` tree (`spec/v2/core/interrupt.md`, `spec/v1/gaps.json`) after `v2.43.1` was tagged. No scenario changes in this entry: `approval.rejected` goes from SHOULD to MAY (Class 3), and no leg asserted the SHOULD.
- **The replay outcome key uses the execution ordinal** (#1718, Class 3). New `v2-replay-suppression-ordinal.test.ts` (target major 2), row `openwop.requirement.replay.suppression-execution-ordinal`, fixture `conformance-replay-ordinal-loop` (start → effect → wait → effect). The suite cancels the source after `effect`'s first execution, then forks `mode: "replay"`. `effect`'s second execution has no recorded outcome for n = 2 and MUST fail closed with `replay_source_missing`; a host keyed on `(nodeId, attempt)`, or on the latest outcome, completes it instead. `inapplicable` unless the host runs cycles and advertises the fixture. No host witnesses it yet.
- **Suite `2.43.2`**. `@openwop/spec-artifacts` moves in lockstep at the same exact pin.
- **A scenario hook that fails no longer hides its test** (#1753). vitest runs a file's `afterEach` hooks in stack order, so a scenario's own cleanup runs before the runner's recorder. If it threw or timed out, the recorder never saw the test and the file row read "no test executed and no disposition recorded" (`blocked`). `setup.ts`'s `afterAll` now recovers such tests from vitest's task results (`unrecordedTests` in `lib/scenario-disposition.ts`, self-test `lib/unrecorded-tests.test.ts`), so the row is `executed-fail` and names the error.
- **A fork has no ancestry parent** (Class 3). New `v2-run-fork-ancestry.test.ts` (target major 2), row `openwop.requirement.0040.fork-has-no-ancestry-parent`. It is gated on `replay` and on `multiAgent.executionModel.crossHostCausation.ancestryEndpointSupported`, and records `inapplicable` without them. It creates a `conformance-noop` run and checks its ancestry `parent` is `null` as a control. It then makes a branch fork at `fromSeq: 0`, checks the `201` names the source as `sourceRunId`, and asserts the fork's ancestry `parent` is `null` (`runs.md` §Diff and ancestry). It is a file of its own so that most v2 hosts, which do not advertise ancestry, do not get a `partial-witness` row on `v2-run-fork-refusals`. Measured on the v2 reference host (openwop-examples #124) with a temporary ancestry advertisement: `executed-pass`. With its previous `cause: "core.subWorkflow"` line restored the row fails, and a host reporting a parent for every run fails the control. As shipped, with nothing advertised, it records `inapplicable`. openwop-app also derives ancestry from the `parentRunId` its forks set, so it fails this row wherever it advertises ancestry.

## [2.43.1] — 2026-09-28 — major-1 certification works again, RFC 0223's routed and timed-out rejects are witnessed, and four Class 3 corrections

- **`v2-manifest-hatch-carried`'s agent fixture is schema-valid.** Its `agents[0]` had neither `systemPrompt` nor `systemPromptRef`, and `agent-manifest` (v1 and v2) requires exactly one. A conforming host therefore had to refuse the pack for a reason unrelated to the `x-` hatch, and `0177.manifest-hatch-carried.agents-x-field` could not pass on any host. The fixture now carries `systemPrompt`. Validated against `schemas/v2/agent-manifest.schema.json`: invalid before, valid after. Reported by MyndHyve.
- **RFC 0223 G1 and G2: the routed and the timed-out approval reject are witnessed** (#1700). Two new fixtures and two new rows in `v2-approval-reject-disposition.test.ts` (target major 2). Each row is `inapplicable` on a host that does not advertise its fixture.
  - `conformance-approval-reject-routed` and `0223.reject-routed`: the gate has an `any_failed` edge to `on-reject` and an `all_success` edge to `on-accept`. Rejected, the gate still fails as a node (`approval_rejected`, `retryable: false`), `on-reject` completes, `on-accept` never runs, and the run completes. `node.skipped` is not required, because `interrupt.md` §Rejection says the edge is not satisfied, not how a host records it.
  - `conformance-approval-timeout` and `0223.timeout-rejects`: the gate has a 1500 ms `timeoutMs` and no `onTimeout`. Left unresolved, the host resolves it with `action: "timeout"`, `decision: "rejected"`, `reason: "timeout"`, the gate fails with `approval_rejected`, and `run.failed` names it.
  - Witnessed on the v2 reference host (openwop-examples `777b485`) with both fixtures added to its honoured set: all six rows `executed-pass`. Sabotaged, emptying the host's failure-admitting `triggerRule` set fails `0223.reject-routed`, and short-circuiting its timeout sweep fails `0223.timeout-rejects`. The host registers the two ids in a follow-up.
- **The pack isolation and manifest rows no longer gate on `packs`** (#1706, Class 3). `packs` advertises registry resolution, which a host that only loads local packs correctly omits, so these rows went unmeasured on exactly that host. `v2-pack-isolation` gates on `sandbox` alone. `v2-manifest-ceiling-refused`, `v2-manifest-hatch-carried` and `v2-peer-dependency-declared` gate on the seams-profile install path, and a publish-seam `404` records `inapplicable` when `packs` is absent and `blocked` when it is advertised. Requirement ids are unchanged.
- **A timeout never grants an approval gate** (#1696, Class 3). New fixture `conformance-approval-timeout-approve` (1500 ms `timeoutMs`, `onTimeout: "approve"`) and row `0223.timeout-never-grants` in `v2-approval-reject-disposition` (`inapplicable` without the fixture). The timed-out gate MUST resolve rejected (`action: timeout`, `decision: rejected`), fail with `approval_rejected`, and the run MUST fail rather than complete. Measured on the v2 reference host: `executed-fail` today, because its sweep skips a non-`reject` `onTimeout` and the run waits forever. It passes with that exclusion dropped, which is its follow-up.
- **An interrupt `key` is per visit** (#1697, Class 3). New fixture `conformance-approval-reject-loopback` (`start` → `gate`, `gate` → `revise` on `any_failed`, `revise` → `gate`) and row `0223.reject-loopback-reasks`. Rejected once, the gate is asked again under a different `key`, the run is `waiting-approval` again, and only one `interrupt.resolved` is recorded. The fixture is advertised only by a host that runs cycles; everyone else records `inapplicable`.
- **`v2-error-registry` checks the codes on events** (#1698, Class 3). New leg `openwop.requirement.errors.event-code-registered`. It runs `conformance-failure` and checks every `error.code` on `run.failed`, `node.failed` and the snapshot against the registry and the vendor pattern (the org must be registered in `declaration.json`). It is ADVISORY in 2.43.1: a violation records `executed-pass` with a `partial-witness` detail naming the codes, and becomes a failure in a later patch. On the v2 reference host it currently names `fixture_failure`. `fixtures.md`'s `core.fail` now throws `example.conformance_failure`.
- **RFC 0201 §E.20's post-overlap rule is witnessable on a long overlap.** New OPTIONAL seams-profile seam `POST /conformance/seams/sample/webhooks/rotation-overlap { webhookId, overlapSeconds }` (`host-sample-test-seams.md` §29; `api/seams-v2.yaml` `shortenRotationOverlap`) shortens the rotation overlap in progress on one subscription by moving the stored expiry the production signer reads. It is tenant-checked like `rotateWebhookSecret` and only ever shortens. `v2-webhook-secret-rotation` calls it only when the advertised `overlapSeconds` outlasts the wait cap: it sets 3 s, waits past the reported expiry, and asserts that only the new secret signs. Dispositions: seam served → real assertion; served but contract broken (wrong expiry, or a foreign-tenant id not refused `403 id_tenant_mismatch`) → `blocked`; not served, or no seams profile → the pre-seam partial witness, never `blocked`. Witnessed on the v2 reference host (openwop-examples#117) with a 3600 s overlap: `executed-pass` (17 assertions); seam unmounted → partial witness; a signer that ignores the expiry → `executed-fail`; a seam that misreports the expiry → `blocked`.
- **`--certify --bundle-version 3` no longer refuses its own bundle when a secret is redacted from a row.** The emitter digested and signed the raw requirement rows, then ran `scrubEvidence` over the finished bundle. A configured secret (the handed `--api-key`, an `OPENWOP_*` key/token/secret env value, or the canary) found in a row's `detail` or `evidence` was redacted AFTER `witnessSha256` was taken, so the written rows no longer hashed to it and self-verification exited 2 with `[witness-digest]` and no bundle. openwop-app hit it at major 1 on 2.43.0. The new `sealBundleV3` scrubs first, then digests and signs, so the signed rows are the shipped rows; the v3 path now also prints the `REDACTED … field(s)` line the v2 path always had. Reproduced on published 2.43.0 against the v1 SQLite reference host at major 1 with an `OPENWOP_*_SECRET` value that occurs in 274 row details: exit 2, `witnessSha256 0657c889365e` (the clean run's digest) against rows digesting to `803b02c17414`. With the fix the same run writes a bundle `--verify` accepts. New self-tests in `certification-bundle-v3.test.ts` pin both orders. Sabotaged, digesting the pre-scrub rows fails the new test. No wire, schema or digest-preimage change.
- **The org-chart read pair's served bodies are validated against their schemas** (RFC 0087 §A/§D). Only a server-free probe compiled `agent-org-chart.schema.json`; the live scenario walked the tree and member refs and never validated the body. openwop-app served its stored record (`{ tenantId, departments, members, updatedAt }`: `owner` missing, two extra keys on a closed object) at both majors, and every row passed (fixed in openwop-app #4189). New row `openwop.it.agent-org-chart-scoping.serves-the-org-chart-read-pair-in-the-exact-schema-shape` (major 1, same `openwop-org-chart-scoping` gate) and new file `v2-agent-org-chart-served-shape.test.ts` (major 2, `inapplicable` unless the v2 `agents` record carries `orgChart`) validate `GET /agents/org-chart` against `agent-org-chart.schema.json` and, when `responsibilityView` is advertised, `GET /agents/org-chart/{departmentId}` against `org-chart-responsibility-view.schema.json`. Witnessed on openwop-app `c4aad98c2` in-process (one seeded department): `executed-pass` at both majors; the pre-fix `routes/orgChart.ts` (`553355847`) → `executed-fail` at both majors on `owner` + extra keys while the old tree row still passed; an extra key on the department view alone → `executed-fail` at both majors. openwop-app does not advertise `agents` at major 2, so the v2 row records `inapplicable` there; the major-2 witness advertised `agents.orgChart` via a local, uncommitted discovery patch.
- **Suite `2.43.1`**. This adds scenario rows and fixtures, the same class as the 2.42.8 and 2.42.9 scenario changes. The only packed contract file that changes is `spec/v1/gaps.json`, where G1 and G2 close. No wire change. `@openwop/spec-artifacts` moves in lockstep at the same exact pin.

## [2.43.0] — 2026-09-28 — four RFCs: approval reject, registry operations, the audit anomaly shape, and a v2 home for audit-log integrity

- **RFC 0222: v2 registry lifecycle and signing keys, witnessed against a registry.** New `v2-registry-lifecycle.test.ts` (target major 2). It reads a registry, not the host: it runs when `OPENWOP_REGISTRY_URL` names one or `OPENWOP_TEST_PUBLIC_REGISTRY=true` names `packs.openwop.dev`, records `inapplicable` otherwise, and resolves every path through `.well-known` `endpoints.v2`. Leg 1 (`openwop.requirement.0222.yanked-version-lifecycle`): every pack index agrees with its version manifests on `yanked` and `versionDeprecated`, never names a yanked version `latest` while an unyanked one exists, and a yanked version's tarball and signature stay served. Leg 2 (`openwop.requirement.0222.signing-keys-cover-served-versions`): every served version names a key `signingKeys[]` still lists, whose `permittedNamespaces` admit it, and its integrity and signature over the in-tarball `pack.json` verify, whatever the key's `status`. Passes on `packs.openwop.dev` (198 versions; leg 1 `partial-witness`, no v2 version is yanked) and on a local tree with a yanked version; fails on seven sabotages, including the registry's previous `build-index.mjs`.
- **RFC 0220 `Active`: six extension families are `Stable`.** Packed `@openwop/spec-artifacts` files change (`spec/v2/declaration.json` `technical: stable` for chat, entities, kanban, knowledge, restTransport and webResearch; their `spec/v2/ext/*/README.md` read `Status: Stable.`). No scenario change.
- **RFC 0223: a rejected approval gate fails closed, and the failure is routable.** New `v2-approval-reject-disposition.test.ts` (target major 2, gated on the `interrupt` family). Four rows, so a host fails only what it misses. `0223.reject-fails-run`: `conformance-approval` resolved `reject` ends `failed`, with `approval_rejected` on the snapshot and on `run.failed`. `0223.reject-recorded`: `interrupt.resolved` carries `action: "reject"` and `decision: "rejected"`. `0223.reject-fails-node`: the gate's `node.failed` carries `approval_rejected` with `retryable: false`, and `run.failed.failedNodeId` is `gate`. `0223.quorum-reject-fails-run` (gated on `conformance-interrupt-quorum`, `inapplicable` when not advertised): one reject of three under `majority` leaves the run waiting and emits no `interrupt.resolved`, and the second fails the run with `approval_rejected`. Measured before release: the v2 reference host fails only `reject-recorded` (no `action`, fixed in its follow-up); openwop-app fails `reject-recorded` and `reject-fails-node`; MyndHyve fails on its `APPROVAL_REJECTED` spelling. The major-1 `interrupt-quorum-resolution` is unchanged: v1 registers no `approval_rejected`.
- **Coherence: `v2-error-registry-prose-parity` gains an RFC 0223 leg** (server-free, `0223.code-registered`): the registry row is a 422 that is not retriable, `interrupt.md` §Rejection names it, and `ApprovalData.onTimeout` declares no JSON-Schema `default`.
- **`fixtures.md`**: `conformance-approval` states its major-2 outcome after a reject; the quorum catalog row names the code.
- **RFC 0218 §C: new server-free `audit-anomaly-shape.test.ts` (both majors, requirement id `openwop.requirement.0218.anomaly-shape`).** It validates one anomaly of every `kind` against `audit-verify-result.schema.json` (v1 and v2), plus a legacy kind-less chain-break. It refuses the reference hosts' pre-§C `{ atSequence, kind, detail }`, a checkpoint kind without `checkpoint`, a `chain-break` without its hashes, mixed entries and an unknown `kind`. It also refuses `chainValid: true` beside an anomaly and `chainValid: false` with none. Five schema sabotages each turn a leg red.
- **`v2-surface-monotone-gate` gains four legs for the new-value conditional licence.** A `required` under a `then` selecting only new enum members passes and is reported. An old-value, mixed or unpinned selector is refused, and so is an unconditional `required` beside a licensed one.
- **RFC 0224: `audit-log-integrity` and `audit-checkpoint-signature` run at both majors.** At major 2 they gate on the new `auditLogIntegrity` family record (absent ⇒ `inapplicable` before any assertion) and call `/audit/verify`. Major 1 keeps its profile gate and `/v1/audit/verify`. Both resolve through the new `src/lib/auditIntegrity.ts`, and both are now in `BOTH_MAJORS`. At major 2 the shape leg validates the record against the generated family schema and parses the key as Ed25519 SPKI, and the verify leg validates against the v2 body schema. New cadence leg at both majors (`openwop.requirement.0224.checkpoint-cadence`): checkpoints are listed ascending, with no gap over the advertised `checkpointIntervalEntries`; it is `inapplicable` before a first checkpoint. Sabotage on the v2 reference host: signing the checkpoint object reddens the RFC 0218 signature row, and dropping a checkpoint from the verify body reddens the cadence row. The SQLite host at major 1 is executed-pass on both files.
- **`byok-roundtrip` records `blocked` instead of an unclassified return, so one unwitnessable floor no longer voids a whole cut.** The file was wrapped in `describe.skipIf(SKIP_NO_FIXTURE)`: on a host that does not advertise the `openwop-smoke-byok-roundtrip` fixture, every test was skipped before it could record a reason. A file that skips everything with no reason is an unclassified return (RFC 0148 §A), and an unclassified FLOOR row (`openwop.floor.byok-roundtrip`, `openwop-secrets`) in a claimed profile rejects the certification outright. Measured on openwop-app's 2026-09-28 post-deploy major-1 cut: 2,116 rows, `certified: none`, and that file the only unclassified row. The previous published cut (`f270cfb6`) carried the identical row. Each test now gates itself: with no fixture advertised it records `blocked`, naming the missing fixture and the seam behind it. A production posture that keeps `conformance.secret.echo` off therefore leaves `openwop-secrets` uncertified, which is honest, since the floor was not witnessed, and ONLY that profile: the cut's other claims certify. The first test's 404/422 branch moves from `inapplicable` to `blocked` in the same change. On a floor, `inapplicable` resolves to an `executed-pass` partial witness, so a host whose canary run cannot start was being credited with a floor it never demonstrated. The two sibling tests already answered the same condition with `blocked`. Run against app.openwop.dev (fixture not advertised): all three rows and `openwop.floor.byok-roundtrip` resolve `blocked`, with no unclassified return. `requirements.json` is regenerated for three moved line numbers only; no id or title changed. The other 31 files gated on a bare `SKIP_NO_FIXTURE` have the same shape and were not touched: none is a floor, so their unclassified rows do not decide a certification. They are left for a sweep rather than folded in here.
- **Suite `2.43.0`**, a minor: a new registry row changes the packed `@openwop/spec-artifacts` tree (`spec/v2/errors.json` and the generated `schemas/v2/error-envelope.schema.json`), and 2.42.9 is published. `@openwop/spec-artifacts` moves in lockstep at the same exact pin.

## [2.42.9] — 2026-09-28 — a v2 delivery's workspaceId is checked, and two test-isolation and SHOULD-strength fixes

- **Scenario files that share a mock-AI node no longer race.** The mock-AI program hook is keyed by node id, and a node id belongs to a fixture. `envelope-completion-distinguishes-truncation` drives both envelope fixtures that `envelope-truncated` and `envelope-retry-attempted` also drive, so under the default parallel run one file could overwrite another's program. New `lib/mock-node-lock.ts` holds a cross-process lock per node id for the whole file, so files sharing a node run one after another. Serial runs (`--certify`, openwop-app's harness) are unchanged.
- **The RFC 0033 §B truncation budget legs compare real attempts and record the SHOULD.** Both legs asserted "retry budget > 50" (the fixture's value) as a MUST. §B makes the retry a MAY and the larger budget a SHOULD, so the old legs failed a conforming host that retried at the same budget and passed a host that ignored the fixture's `maxTokens`. They now read the first and retry budgets through the `dispatch-budgets` hook. A larger retry budget passes, and an unmet SHOULD is recorded as `inapplicable` with the observed values. An unserved hook is a partial witness. On openwop-app the rows are identical before and after, and the truncation leg passes with a real comparison.
- **`v2-webhook-delivery-shape` checks that `workspaceId` is present exactly when the run has a workspace.** `webhooks.md` §Delivery requires it and forbids substituting a value, but the leg only validated the schema, which cannot say "exactly when". It now compares the delivered `workspaceId` with the owner echo on the event. The v2 reference host sent `"default"` and fails without openwop-examples #99 (fixed there); openwop-app already conformed.
- **`--help` says `--bundle-version` defaults to 3** (#1693). The code has defaulted to 3 since 2.0.0-rc.1 and the deprecation note for `2` already said so; the help text still read `Default 2`.
- **Suite `2.42.9`**. `@openwop/spec-artifacts` moves in lockstep at the same exact pin.

## [2.42.8] — 2026-09-27 — RFC 0221, a closed audit schema again, and a dispatch race fixed

- **`v2-preferred-version-default`: a header-less request on an unversioned operation path is served major 2.** This follows a Class 3 correction to `versioning.md` §1.3: the `preferredVersion` default applies to `/.well-known/openwop` only. The new leg reads `OpenWOP-Version` on a header-less `GET /runs/{unknown}`. It passes on the v2 reference host and fails when the host applies `preferredVersion` to every path.
- **RFC 0221: a webhook secret the host generates is returned once.** New `v2-webhook-generated-secret.test.ts` (target major 2, gated on the `webhooks` family and `conformance-noop`). It registers without a secret, and the `201` must carry the generated `secret`. A real `run.completed` delivery must then verify under it (`OpenWOP-Signature`, scheme `v1`), and a supplied secret must not be echoed. Witnessed on the v2 reference host with openwop-examples #98; its previous code, which withheld the secret, fails the row.
- **The 2.42.8 cycle opens.** RFC 0189 (#1675) changed the packed `@openwop/spec-artifacts` tree (`spec/v2/core/i18n.md`, `spec/v2/core/portability.md`, `declaration.json`) after `v2.42.7` was tagged. The published-identity gate correctly refused to call that tree 2.42.7.
- **RFC 0219 `Active`: `OpenWOP-Client-Version` is declared, and the floor's refusal has an input.** New `v2-client-version-header` (major 2, four legs, requirement ids `openwop.requirement.0219.*`). `floor-comparison` (gated on `minClientVersion`): `<floor>`, `<floor>.0` and `<floor>.99` are served, never `426`. `malformed-not-refused` (gated on a host that refuses `0.0.1` with `426`): `not-a-version`, `1`, `01.0` and `1.0-rc.1` are served, never `426` or `400`; a host that serves `0.0.1` records `inapplicable`. `absent-not-refused`: a header-less request is never `426` on any host, and is served on a host that refuses `0.0.1`. `no-floor-no-refusal`: a host advertising no `minClientVersion` serves `0.0.1`. Sabotage-proved against a stub host implementing `versioning.md` §1.5 exactly: malformed-read-as-`0.0`, malformed-`400`, at-floor refused, a patch-bearing value refused `400`, header-less refused and no-floor-`426` each turn their leg `executed-fail`. **The v2 reference host and openwop-app read a malformed value as `0.0` and refuse it today; the malformed leg fails on both until their fixes land** (RFC 0219 gap G1).
- **`v2-min-client-version`: a non-`2xx`, non-`426` answer to `0.0.1` is a failure, not `blocked`** (RFC 0219 decision 4), now that the header is declared. When a refusal carries `details.minClientVersion`, it must equal the advertised floor (decision 5). Sabotaged: a `403` refusal and a `details.minClientVersion` of `0.9` against a `1.0` floor each fail the leg; a `details.minClientVersion` outside the axis-1 grammar fails the envelope check.
- **The v2 error envelope binds a registered `details` schema to its own code.** `schemas/v2/error-envelope.schema.json` (generated by `scripts/generate-error-envelope.mjs`) put every registered `details` schema and an open fallback in one `oneOf`. A conforming body matched two branches, so every envelope carrying registered `details` (`run_state_conflict` with `details.runStatus`, `unsupported_stream_mode` with `details.supported`) failed validation. The envelope now uses `allOf` of `if error == <code> then details: <schema>`. `client_version_unsupported` registers OPTIONAL `details.minClientVersion` (RFC 0219 decision 5).
- **`audit-log-integrity` validates the verify body against the CLOSED `audit-verify-result.schema.json` again.** The in-test relaxation that stripped every `additionalProperties: false` is gone. It existed because the postgres and sqlite reference hosts put a per-checkpoint `verified` bit on the wire, which the schema's `Checkpoint` does not name. That bit is host-internal (the aggregate verdict is the schema's OPTIONAL `checkpointsValid`), and the hosts now drop it (openwop-examples#96). Sabotaged: a host that emits `verified` fails with `must NOT have additional properties`.
- **RFC 0033 §C's budget rule is witnessable per attempt.** New OPTIONAL seam `GET …/test/mock-ai/dispatch-budgets` (`host-sample-test-seams.md` §28; `api/seams-v2.yaml` `getMockDispatchBudgets`) returns every mock-provider call's `maxTokens` for a node, in call order. `last-dispatch-budget` kept only the latest call. The `conformance-envelope-retry-attempted` fixture now sets `maxTokens: 256`, so attempt 1 carries a budget. The schema-violation leg of `envelope-completion-distinguishes-truncation` now requires that no retry's budget exceeds the attempt before it; before, it only range-checked the last budget (`< 20000`). Dispositions: seam served → real assertion (a host that sized the retry from the run's accumulated budget, 256 → 512, records `executed-fail`); served but contract broken → `blocked`; not served → partial witness, never `blocked`.
- **`v2-id-grammar`'s events leg waits for an event instead of racing the dispatch.** It made one 1-second poll straight after creating the run, and recorded `blocked`, which is bundle-fatal, when the host had not yet recorded an event. A host that queues runs, as MyndHyve does through Cloud Tasks, legitimately has none at that instant. MyndHyve's cut 3 on 2.42.7 was denied certification by this row alone. The leg now polls until an event exists, within a scaled 20-second deadline.
- **Suite `2.42.8`**. `@openwop/spec-artifacts` moves in lockstep at the same exact pin.

## [2.42.7] — 2026-09-27 — audit residuals, and extension families can graduate on evidence

- **`v2-sse-last-event-id-cursor` joins the core-standard floor.** It was held off until the three bundle hosts were measured. All three record it `executed-pass`: the v2 reference host on 2.42.2, MyndHyve on 2.42.0 and openwop-app on 2.42.2. Two carry `partial-witness` only on the SHOULD leg (a malformed `Last-Event-ID` is accepted, which is recorded rather than failed). No existing claim moves.
- **The v2 capabilities schema loses a no-op conditional.** `multiAgent.executionModel`'s `tier: experimental ⇒ experimentalUntil` rule projected to `if: {properties: {}}, then: {}` once both fields were retired. The generator now drops a conditional whose branches both project to nothing. Validation is unchanged.
- **`check-v2-surface-monotone` could not see a tightened capability family.** The surface-baseline walker counted an object's own `then`/`else` as a second branch reaching the object's path. Its intersection rule then dropped the object's unconditional `closed` and `required` tuples from every object carrying an `if`, which covered 98 objects, every capability family record among them. Adding a REQUIRED member to `a2a` passed the gate (sabotage-checked before and after). The walker now treats a same-path conditional as layered on its parent. The baseline gains 540 restriction tuples (98 `closed`, 442 `required`), with no removals, and is still stamped at release 2.42.6.
- **RFC 0218: audit checkpoints can be verified.** `vectors/audit-checkpoint-v1.json` (the RFC 8032 TEST 1 key) holds entry hashes, roots and signatures, plus refusals. `audit-checkpoint-vectors.test.ts` (server-free, both majors) recomputes them through the new `lib/audit-checkpoint.ts`, and three lib sabotages each turned one leg red. `audit-checkpoint-signature.test.ts` (major 1, gated on `openwop-audit-log-integrity`) verifies every checkpoint `GET /v1/audit/verify` returns, under the advertised `checkpointPublicKey`, over its hex-decoded root. Until now the suite checked only a signature's length.
- **Softskip-after-assert ratchet, tranche A: 15 scenarios lower their baseline (87 → 30 in these files).** Each soft-skip that followed an assertion, and so recorded a partial-witness PASS, was reviewed against its spec clause. A requirement a conforming host always makes observable now records `blocked` (`blockedDespiteAssertions`). Examples: `/events/poll` in `eventOrdering`, `replayDeterminism` and `debugBundle`; a second replay fork after the first was accepted; §21 `fail: false` firing a trigger; the a2ui full-surface read. A skip whose condition is knowable first now returns before any assertion and records `inapplicable`: `redaction`'s omitted `secrets`, `debugBundle`'s empty `spans`, a2ui's SSE-only or frame-less host, and `pause-resume` on a host that does not advertise `runs.pauseResume`, where a 404 is out of scope rather than a pass. An advertiser that 404s records `blocked`. A genuine partial witness is annotated `partial-witness-ok`. `prompt-read-workspace-membership-enforced` records a refused or empty read as the pass it is. Dead notes after `ctx.skip()`, which throws, and after assertions that already failed are removed. Measured before and after on the v2 reference host (majors 1 and 2) and openwop-app (major 1): no row became `executed-fail`, and no conforming row became `blocked`. The 30 that remain are parser artifacts of the gate, which brace-counts through string literals and matches `softSkip(` inside comments.
- **`check-softskip-after-assert` counts real sites only.** The gate scanned raw text. A `{` inside a string literal (`'{"valid":'`) unbalanced its brace count and merged an `it()` block into the next one, and `softSkip(` quoted in a comment counted as a call. That produced 30 phantom sites on the merged tree: envelope-truncated 11, envelope-completion-distinguishes-truncation 10, v2-a2a-operation-map 3, agent-manifest-runtime 2, redaction 2, context-budget-transcript-bound 1 and runner-ledger 1. The same merges hid 9 real ones: aiEnvelope.capBreached, aiEnvelope.contractRefusal, aiEnvelope.universalKinds, artifact-auth, envelope-tier-one-subset-static, pack-registry-isolation, pack-registry, registry-public and v2-effect-identity-business-key. The gate now blanks comments, strings and regex literals (offsets kept) before finding blocks, and reads the skip kind from the raw text. The baseline moves 31 → 10 (after tranche B) via `--write --allow-raise`. The 9 raised files are the gate becoming honest, not new debt. New self-test `src/lib/softskip-after-assert-parser.test.ts` pins both shapes and a positive control, and fails against the old parser.
- **softskip-after-assert ratchet, tranche B: 84 sites cleared** (with tranche A, the baseline falls from 172 to 31). The rule for each site: when a conforming host could have made the requirement observable and this one did not, it records `blockedDespiteAssertions` (44 sites). A skip whose condition is known up front now runs before the first assertion (7). A genuine partial witness, a SHOULD, or an IF-present clause whose field is absent carries a `partial-witness-ok:` reason (20). Eight skips followed an assertion that had already failed the leg, so they could never run; they now throw an `unreachable` error. Four followed a conformant outcome the leg had fully observed; those branches now end without a skip note. A skip string inside a comment tripped the gate and was reworded. New helper `seamAbsentDespiteAssertions` fails in strict mode and records a standing `blocked` otherwise, for a seam that goes missing after setup assertions. At major 1 a plain `seamAbsent` there was a partial-witness pass. **`interrupt-token-matrix`'s replay leg could not fail on any host.** It polled for `waiting-external-event`, which is not a run status, and read `snapshot.interrupts[].token`, which the snapshot does not carry. So it never found a token and recorded a pass on the run's `201` alone. It now reads the token the way `interrupt-external-event-correlation` does and resolves with the fixture's matching correlation. **`a2a-task-roundtrip`'s fake-peer path probed the suite's own fake A2A peer**, so no host was exercised. It is now `inapplicable`, as `mcp-tool-roundtrip`'s fake path became in 2.42.4.
- **softskip-after-assert, tranche B follow-up: 9 sites the old gate could not see.** The fixed parser surfaced them. Three `aiEnvelope` projection legs whose event-log query failed after the seam accepted now record `blockedDespiteAssertions`. `artifact-auth` (a bare 401 has no SHOULD envelope to check) and `registry-public` (a `manual`-signed pack's signature is outside what the scenario verifies) carry `partial-witness-ok`. `pack-registry`'s optional-keychain 404 now skips before its first assertion. `pack-registry-isolation`'s 200-without-the-pack branch observed isolation, so it no longer ends in a skip note. `envelope-tier-one-subset-static`'s skip could never run and now throws `unreachable`. `v2-effect-identity-business-key` is annotated: at runtime no assertion passes before its skip.
- **`dispatch-output-mapping`'s cancelled-child leg is `inapplicable`, not `blocked`, when the child cannot be found mid-flight** (a tranche-B re-verdict). The leg cancels the child through the `childRunId` on `node.dispatched`. The `nodeDispatched` schema defines `childStatus` as the child's status "at the moment the dispatch step returned", so a conforming host may emit the event only after the child terminates. openwop-app does exactly that. Recording `blocked` there denied certification to a conforming host (measured against an openwop-app boot at major 1).
- **A missing OPTIONAL seam field is neither a failure nor `blocked`** (steward ruling; the 2.42.6 `appendEra2Event` precedent). `a2a-peer-authority` (`peerAuthority`) and `mcp-extension-opacity` (`extensionAuthority`) now record `inapplicable` before any assertion when the invoke seam omits the field. They used to fail the leg on a conforming host. `mcp-mrtr-roundtrip` (`mrtr`) still witnesses the retry on the wire and checks the seam's report only when the host sends one. A field that is present but reports a violation still fails. Measured against an openwop-app boot with the fields sabotaged: absent records `inapplicable` or `executed-pass`, and broken records `executed-fail`. `v2-webhook-secret-rotation`'s post-overlap skip now names the advertised `overlapSeconds` and the suite wait cap.
- **`host-callback-declaration` fails on every full-catalog run: `v2-effect-identity-business-key` never declared its callback.** 2.42.4 gave its retry leg a suite-owned effect receiver (`lib/effect-receiver.ts`), which the host calls back, and the self-check requires a scenario importing a harness double to export `REQUIRES_HOST_CALLBACK`. The scenario did not, so the gate recorded `executed-fail` on every host (measured on openwop-app's full-catalog lane at 2.42.6). It now declares the callback in the same words as `v2-durability-recovery`. No host behaviour is asserted differently.
- **Seven v1 idempotency scenarios cite `spec/v1/idempotency.md` explicitly** (citation only; no assertion changes). `idempotency`, `idempotencyRetry`, `highConcurrency`, `idempotency-concurrent-claim`, `idempotency-key-determinism`, `multi-region-idempotency` and `multi-region-idempotency-behavior` cited bare `idempotency.md` with v1-only section names (`§"Concurrent duplicates (Layer 2)"`, `§"Record shape, digest, and lease"`, `§Server responsibilities #2`) that do not exist in `spec/v2/core/idempotency.md`.
- **RFC 0220: extension families can graduate on evidence.** Before this, no scenario recorded an `openwop.family.<key>` pass, so `spec/v2/ext/README.md`'s `Stable` predicate could never be met.
  - New `v2-ext-family-claims` (major 2): the `claims-check` witness for the 11 discovery-only reservations. Each leg reads `extensions["<org>.<extensionName>"]` through the new `lib/ext-claims.ts`, records `executed-pass` under `openwop.family.<key>` for a well-formed claim, and records `inapplicable` when no registered org advertises the family.
  - New `v2-ext-rest-transport` (major 2): the v2 port of `run-transport-economy`, reading the extensions record instead of the v1 root key.
  - `v2-a2ui-v09-surface` gains a family-witness leg with a refused control.
  - `src/lib/ext-claims.test.ts` has nine self-test cases, and the reserved-org and root-copy sabotages each turn one red.
- **Suite `2.42.7`**. `@openwop/spec-artifacts` moves in lockstep at the same exact pin.

## [2.42.6] — 2026-09-27 — the era-2 writer rule is witnessable again

- **`0176.era-2-append-vocabulary` is a real witness again on a host that serves the new seam.** New OPTIONAL seams-profile seam `appendEra2Event` (`POST /conformance/seams/sample/event-log/append`, `api/seams-v2.yaml`; `host-sample-test-seams.md` §27) appends ONE v2-named event to a seeded era-2 run through the host's PRODUCTION writer; the leg appends `agent.reasoning-delta` (a codemap-renamed type, stored v1 `agent.reasoning.delta`) and requires the translated read to return the v2 name. Sabotaged: a host whose writer stores v2 names fails the read `500 event_type_unmapped` → `executed-fail`. Dispositions: seam served → a real assertion (the 2.42.5 `partial-witness-ok` annotation is gone for that path); seam served but contract broken → `blocked`; seam NOT served → the 2.42.5 partial witness, never `blocked` (an optional seam newer than the leg must not take away a certification); seams profile not claimed → `inapplicable`.
- **Suite `2.42.6`**. `@openwop/spec-artifacts` moves in lockstep at the same exact pin.

## [2.42.5] — 2026-09-27 — hotfix: a host can certify again

- **`0176.era-2-append-vocabulary` no longer blocks every host.** 2.42.3's unfailable-leg audit made this leg `blockedDespiteAssertions` whenever a host's appended types are spelled the same in v1 and v2. No catalogued seam lets any host make a seeded era-2 run append a type the codemap renames, so the row recorded `blocked` on every host, and one `blocked` row denies the whole bundle (RFC 0168 §E.1). **No host could certify on 2.42.3 or 2.42.4.** The leg now records a partial witness whose detail says the codemap-renaming writer rule is unwitnessed. The append, the read-back and the sequence rules are observed, and the acceptance predicate still refuses a partial-witness row. It is annotated `partial-witness-ok` for the softskip gate. openwop-1f is adding the seam that makes the rule witnessable. Verified on the v2 reference host: the row now records `executed-pass` with that detail.
- **Suite `2.42.5`**. `@openwop/spec-artifacts` moves in lockstep at the same exact pin.

## [2.42.4] — 2026-09-27 — unfailable-leg audit wave 2, an on-the-wire Idempotency-Key witness, and a gate so the class stops growing

- **Wave 2 of the unfailable-leg audit.** `scripts/audit-unfailable-legs.mjs --all` widened the scan from Accepted-RFC ids to every leg, and added a sixth shape: *asserts, then soft-skips*. At major 2 an `inapplicable` or `skipped` note after an assertion records `executed-pass` with a `partial-witness:` detail; at major 1 a `blocked` note does too. Certification counts both.
  - **Reviewed:** 111 new candidates in four parallel reviews: 38 confirmed, 18 plausible. Most are fixed; each fix names the non-conforming host it now catches.
  - **Fixes that only make a leg check what its title already promised:** exact error codes, required schema members, sequence order, per-type (not per-count) supersets, positive controls.
  - **Changed dispositions:** where a leg asserted setup and then never observed its requirement, it now calls `blockedDespiteAssertions`.
  - **Guard against over-correction:** a `blocked` row denies the whole bundle, so every new `blocked` was checked against the committed certified bundles. None of them locks out a conforming host. Three changes were reverted to the honest form:
    - the dead-letter sink half without the optional `deadLetter` read is an annotated partial witness (RFC 0188 §A.5);
    - backpressure without an advertised `inflightCap` is `inapplicable` before any assertion;
    - a SHOULD-level `traceId` and an optional `settings` echo are left untouched.
  - **Left as they are, with reasons:** fixes that need a per-attempt budget seam, a fixture change, or a spec decision (the audit-verify checkpoint signature preimage is stated two different ways).
- **The RFC 0173 retry leg counts the key on the wire.** `lib/effect-receiver.ts` gains a fail-first mode: it cuts the first attempt's connection, a genuine transport failure, after recording its `Idempotency-Key`. `v2-effect-identity-business-key`'s retry leg now requires the provider to see one key across attempts, equal to the ledger's. The seam contract always said "the suite fixture provider records the idempotency key of each attempt"; until now the leg sent the host to an address nothing listened on. Checked on the v2 reference host, which passes. Sabotaged with a fresh key per attempt behind a constant ledger key: it fails with "2 attempt(s) on the wire carried 2 distinct key(s)".
- **New gate `scripts/check-softskip-after-assert.mjs`** in `openwop:check`.
  - A soft-skip after an assertion must be `blockedDespiteAssertions` or carry a `// partial-witness-ok: <why the requirement was already observed>` reason.
  - Existing sites are a per-file baseline (`conformance/softskip-after-assert.baseline.json`). The baseline is unreviewed debt, not approval, and `--write` refuses to raise it without `--allow-raise`.
- **Version moved ahead of publication.** `@openwop/openwop-conformance` and its exact-pinned peer `@openwop/spec-artifacts` move to `2.42.4` because `2.42.3` is tagged. Not tagged, not published.

## [2.42.3] — 2026-09-27 — the unfailable-leg audit: 19 legs a non-conforming host could pass now measure their requirement

- **The unfailable-leg audit: 19 legs that a non-conforming host could pass now measure their requirement.** A scanner (`scripts/audit-unfailable-legs.mjs`, an audit aid, not a gate) flagged 66 legs that witness an Accepted RFC's Falsifiability row and have a shape this corpus has shipped as a defect before: satisfiable bounds (the 1 ≤ 1 no-refire leg), loops over a possibly empty list, `if`-guarded assertions, always-defined checks, and the host's own ledger as the only witness. A reviewer judged each one against a single bar: would a host that breaks the rule record `executed-pass`?
  - **Confirmed and fixed (12):**
    - `0173.effect-identity-business-key`: a no-op run's empty ledger passed on setup asserts.
    - `.retry`: an omitted `providerKey` folded to `''`, so "one distinct key" passed.
    - `0205.artifact-url-part-scoped`: a 3xx to a public pre-signed URL passed.
    - `0176.era-2-append-vocabulary`: cancel appends names that are the same in v1 and v2, so the writer rule was never tested. It now records `blocked` unless a renamed type is appended. Its `era` leg now requires `eventLogSchemaVersion`.
    - `0171.poll-cursor-v2.shape`: `lastSequence` must equal the log's highest sequence, and `status`/`isTerminal` must say terminal.
    - `0173.webhook-durable-delivery`: exponential backoff must actually grow, second gap ≥ 1.5× the first.
    - `0175.mrtr-rounds-ceiling.refused`: the refusal must come at the ceiling, not before it.
    - `0215.no-head-of-line`: a serial dispatcher with a short timeout passed as a partial witness. It now fails below the concurrency floor and is otherwise `blocked`.
    - `0187.bound-id-kinds.per-kind`, effectId/deliveryId: no-op runs record `inapplicable` before any assertion.
    - `0173.effect-seam-manifest`: removed a loop that could not fail.
    - RFC 0173 cites `effect-seam-no-refire` for replay suppression.
    - RFC 0186 says its row is a schema-validation witness.
  - **Plausible, tightened (7):**
    - `0201.message-id-stable`: all four delivery keys are required, otherwise `blocked`.
    - `0169.profiles-derived-only`: records need `status`, `since` and `witness`; a tautology is removed.
    - `0200.inbound-credential-no-passthrough`: waits for THIS run's delivery.
    - `0168.advertised-fixtures-exist`: samples across the whole list.
    - `0198.task-update-approver-checked`: polls about 3 s rather than one 750 ms read.
    - `0201.endpoint-verification`: a late echo control and a scaled grace; a missing control is `blocked`.
    - `0207.a2a-malformed-ignored`: the task must not fail or be rejected.
  - **Not defects:** 47 of the 66 flags; each reviewer recorded its reason.
  - **Measured against the v2 reference host** (loopback regression lane) before merge.
- **RFC 0217 gap G1 closes in the contract peer.** `spec/v1/gaps.json` records MyndHyve's certified production witness of `0217.dead-letter-read-after-unregister` (openwop#1631). No scenario change.
- **Version moved ahead of publication.** `@openwop/openwop-conformance` and its exact-pinned peer `@openwop/spec-artifacts` move to `2.42.3` because `2.42.2` is tagged. Not tagged, not published.

## [2.42.2] — 2026-09-26 — four conformance legs now measure what their spec says: effect re-fire, keying fallback, A2UI JSON values, digest-safe scrubbing

- **`0173.effect-seam-no-refire` can detect a re-fire.** The leg asserted that the replay fork's ledger count was at most the parent's. The seam fires one attempt on the source run, so a host that re-fires on replay read 1 ≤ 1 and passed, over exactly the defect the leg exists for. ws3 measured it: openwop-app with `sideEffecting` dropped still passed. The leg now fails if the fork records any attempt the parent never made, using the new `lib/effect-refire.ts`. An inherited row repeats a parent attempt's `(nodeId, attempt, at)`, while a re-fire is a new attempt, and one parent row covers at most one fork row. A host whose fork projection is empty passes, as does one that projects the parent's attempts as history. The `effect-ledger-projection` schema description, which said the scenario "compares row COUNTS", is corrected. New suite self-test `src/lib/effect-refire.test.ts` uses a re-firing host stub as its first leg. It is sabotage-proved: with the old count rule restored, that leg fails.
- **RFC 0209 §C.11 compares JSON values, not JSON text, so a JSONB host can pass.** In `v2-a2ui-v09-surface`, `carries()` compared `JSON.stringify(subtree) === JSON.stringify(sent)`, which is order-sensitive. RFC 8259 §4 gives object member order no meaning, and a Postgres JSONB host re-sorts keys. ws5 measured `{version,catalogId,surfaceId,messages}` coming back as `{version,messages,catalogId,surfaceId}` on pg16. So `recorded-as-recorded` and `0209.legacy-readable` could never pass on a conforming JSONB host. The comparison now uses RFC 8785 (JCS) forms, via the new `lib/carries-payload.ts` built on `lib/jcs.ts`. A changed value, an added or dropped member, and reordered messages still fail. New suite self-test `src/lib/carries-payload.test.ts` covers the measured reordering as the positive leg and four negative controls. It is sabotage-proved: with the text comparison restored, the reordering leg fails. RFC 0209 carries a dated correction note. A sweep of every scenario for `JSON.stringify` equality found no other comparison of a suite-sent payload with a host-returned one. The rest compare two answers from the same host and route (`tools/list` twice, source vs fork, `v1` vs `v2` discovery), or arrays of numbers.
- **The 0173 retry leg accepts the keying the spec allows.** `v2-effect-identity-business-key` demanded `keying: business-identity` on every retried attempt. `idempotency.md` §Layer 2 makes the activity recipe "the fallback for a provider with no business key", and the seam's effect (a POST to a suite-chosen `providerUrl`) has none. So a host honestly declaring `activity-recipe` failed a rule the spec does not state. The leg now requires every attempt to declare a documented keying, the same one across attempts, and the same provider key. The last check was already there and is unchanged. Raised by openwop-app, whose seam began writing one ledger row per attempt.
- **`scrubEvidence` never rewrites inside a hex digest.** 2.40.3 stopped the environment sweep from collecting short and bare-integer values, after openwop-app's `OPENWOP_WEBHOOK_SECRET_ROTATION_OVERLAP_S=60` rewrote the "60" inside `discovery.sha256`. That failed the host's certify at random, roughly one bundle in five. But a credential the emitter hands over explicitly is still scrubbed whatever its shape, so the scrub itself could still corrupt a digest. A string that is wholly a hex digest (32+ hex characters, bare or `sha256:`-prefixed) is now left untouched unless it IS a secret. A secret inside a digest is a coincidence, not a leak, and rewriting it only breaks the evidence. A real leak in any other string is still redacted. Name classification needs no separate rule: a `*_S` / `*_MS` / `*_SECONDS` setting is a bare integer, which 2.40.3's floor already excludes. New suite self-test `src/lib/scrub-evidence-digest.test.ts` hands the scrub secrets that are substrings of a digest and asserts the digest survives while a neighbouring leak is redacted. It is sabotage-proved: without the guard, two of its three legs fail. **The 2.40.3 redaction leg was vacuous:** its fixture digest contained no "60", so it passed whether or not the value was scrubbed. The fixture now contains one.
- **Version moved ahead of publication.** `@openwop/openwop-conformance` and its exact-pinned peer `@openwop/spec-artifacts` move to `2.42.2` because `2.42.1` is tagged, and this cycle changes a shipped file: `spec/v1/gaps.json` records RFC 0111 gap G5 `closed` (RFC 0111 `Accepted`, witnessed by MyndHyve on 2.42.1). No scenario, schema or `MUST` change. Not tagged, not published.

## [2.42.1] — 2026-09-26 — RFC 0111's live witness scenarios outlast a real host, and the MCP run-transport leg identifies its own run

- **RFC 0111's live scenarios no longer die at vitest's 30 s default.** `context-budget-transcript-bound` and `context-summarization-replay` drive the live-model fixture `conformance-context-budget-live` (six real model turns and six child runs; 30–40 s per run on MyndHyve production, 2026-09-26), and the global `testTimeout: 30_000` killed both before any assertion — which `OPENWOP_POLL_TIMEOUT_SCALE` could not reach. Each now carries a per-test timeout from `liveScenarioTimeoutMs(runs)` (`src/lib/polling.ts`: the scaled sum of `LIVE_RUN_POLL_MS` = 180 s per run plus 60 s for seam reads — 240 s / 420 s at scale 1) and polls with `{ timeoutMs: LIVE_RUN_POLL_MS }`, so the named poll deadline always fires before the test deadline, at every scale. The global timeout is unchanged. Self-test: `src/lib/polling.test.ts` (3 new); an unscaled helper fails 2 of them and a 30 s helper 3.
- **`v2-mcp-mount-map`'s run-transport leg identifies its own run.** It diffed `listRuns` around one `tools/call` and required exactly one new `conformance-noop` run, but the suite runs files concurrently and that fixture is every file's smallest run: the v2 reference host's CI (4 workers) failed "got 2 new run(s)" on a host whose `tools/call` started exactly one, and `fresh[0]` could have been a sibling's run read for the wrong transport. The leg now requires at least one new run and reads the transport of the run the result names (when `listRuns` shows it), else the only new run, else passes if any new run in the window started `mcp`.
- **`spec/v2/core/webhooks.md`'s `Stable` banner cites RFC 0217**, now `Accepted` on the v2 reference host's certified 2.42.0 cut. No scenario change.

## [2.42.0] — 2026-09-26 — `replay_context_summary_unavailable` is a registered code, and an unregistered subscription has no sink

- **RFC 0217: after unregister, the dead-letter read answers `404 not_found`, as for a subscription that never existed.** `v2-webhook-durable-delivery` gains `openwop.requirement.0217.dead-letter-read-after-unregister`, gated on `webhooks.deadLetter`: read the sink (`200`, the control), unregister (`204`), read again, and read a never-minted same-tenant id; both later reads must be `404 not_found`. Closes RFC 0215's gap G5. Sabotage: a v2 reference host whose read answers `200 { deliveries: [] }` for an unknown id fails the row.
- **Version moved ahead of publication.** `@openwop/openwop-conformance` and its exact-pinned peer `@openwop/spec-artifacts` move to `2.42.0` because `2.41.1` is published and this cycle changes shipped spec files (`spec/v2/errors.json`, the generated `schemas/v2/error-envelope.schema.json`). A minor: a new registered error code is an additive wire member. No scenario changes — no conformance leg asserts the code (a black-box suite cannot make a host's summary artifact unavailable at `fromSeq`; RFC 0111 amendment).

## [2.41.1] — 2026-09-26 — an SSE projection row no longer depends on a host's front forwarding headers early

- **`v2-stream-sse-projection` reads a terminal run's stream.** It streamed the noop run the moment it was created, so on a loaded certification cut the run was still queued and the stream stayed open. A public front that buffers SSE (openwop-app's Firebase Hosting) withholds the headers of an open stream, `streamEvents`' 8 s budget ran out before any header arrived, and `0171.stream-sse-projection` recorded `blocked` ("answered 0") on both of openwop-app's 2.40.3 production cuts. Quiet-machine time to first byte for the same request was 0.19 s. No rule bounds time to headers. The row tests how every frame names its run, and a terminal run's backlog carries every frame, so the leg now waits up to 30 s for the run to finish before it reads the stream (the host closes a terminal run's stream, events.md §SSE), and a missing response now says which of the two it was.
- **Version moved ahead of publication.** `@openwop/openwop-conformance` and its exact-pinned peer `@openwop/spec-artifacts` move to `2.41.1` because `2.41.0` is tagged. Not tagged, not published.

## [2.41.0] — 2026-09-26 — RFC 0111's context-budget witness can fail

- **Conformance Soak is green again: the receiver modules count as harness doubles.** `host-callback-declaration` keys on imports of modules that stand up a server the host must reach, and its list omitted `scoped-receiver` and `effect-receiver`. So `v2-a2a-push-delivery`'s correct `REQUIRES_HOST_CALLBACK` read as a callback it "does not make", and the post-merge Soak failed on every run from #1546 (2026-09-24) on, which no PR check saw. Both modules join the list, and the eight scenarios that take a host callback through them now declare it (`v2-bound-id-kinds`, `v2-webhook-delivery-isolation`, `v2-webhook-delivery-shape`, `v2-webhook-durable-delivery`, `v2-webhook-unregister-stops-delivery`, `webhook-signed-delivery`, `v2-durability-recovery`, `v2-terminal-event-once`), so an off-process consumer can list them before running. Sabotage: dropping `scoped-receiver` again reproduces the Soak failure.
- **`context-budget-transcript-bound` can now fail in the ways RFC 0111 names.** It checked that each fed event id existed and was unique, so a wrong `tokenCount`, a window that was not a recent tail, or a budget of 10⁹ the run never reached all passed. The checks now live in the pure checker `src/lib/context-budget.ts` (15 self-tests, one per sabotage). For `tokenCounter: "chars"`, the transcript-window seam must return `entries[] { eventId, rendered }` and the suite sums the rendered Unicode code points, which must equal `tokenCount`. It also checks every id is a real event and the verbatim entries equal `eventIds` in order. For the recent tail, fed events are in log order, none at or after the turn's own `runOrchestrator.decided`, and no newer eligible event (same `(type, nodeId)`) is dropped. A turn with no budget pressure records `partial-witness:`, not a pass. Other token units are advertise-and-attest. See the COMPATIBILITY.md correction on record of 2026-09-26.
- **`context-summarization-replay` compares the summary text the model saw.** Equal `summaryRef`s showed the fork cited the same artifact. When the seam serves `entries[]` for both runs, the fork's fed summary text must now equal the source's byte for byte.
- **Both scenarios run at major 2.** They are added to `BOTH_MAJORS`, so v2-applicable files go from 121 to 123. At major 2 they read the `multiAgent` record by presence and record `inapplicable` when `contextBudget` or `summarization` is absent. That is never a strict-mode failure, so no currently certified host is affected. Paths resolve through `runsPath()` and the driver's seam rewrite, and the seam is added to `api/seams-v2.yaml` at `/conformance/seams/sample/agent/transcript-window`.
- **New fixture `conformance-context-budget-live`.** A supervisor driven by the host's live model, with no mock keys and bounded by `settings.maxLoopbackIterations: 8`. Both scenarios gate on it. `conformance-context-budget-multiturn` is kept but no longer gates anything: it scripts a mock supervisor, which RFC 0111 §Scope forbids from advertising `contextBudget`.
- **RFC 0121 gap G1 closes** (UQ1 resolved for GitHub Copilot individual plans): `spec/v1/gaps.json` in `@openwop/spec-artifacts` moves. No scenario changes.
- **Version moved ahead of publication.** `@openwop/openwop-conformance` and its exact-pinned peer `@openwop/spec-artifacts` move to `2.41.0`, absorbing the unpublished `2.40.4` cycle (its one entry, RFC 0121 G1, is above): the major-2 scenario promotion makes this a minor. Not tagged, not published.

## [2.40.3] — 2026-09-26 — a cookie-borne lane can be revoke-witnessed, and a secret-named setting no longer corrupts the discovery digest

- **`v2-revocation-honored` presents a cookie-lane credential as a cookie.** When the mint seam answers `presentation: { kind: "cookie", name }`, the probe sends `Cookie: <name>=<credential>` instead of a bearer token. The seams contract's `mintLaneCredential` response gains that optional member. Bearer stays the default when `presentation` is absent. The cookie branch is unexercised until a host serves it; openwop-app's `session` lane is the first expected.
- **RFC 0215 gap G1 closes in the contract peer.** `@openwop/spec-artifacts`' `spec/v1/gaps.json` records MyndHyve's measurement (openwop#1595), and `spec/v2/core/webhooks.md`'s `Stable` banner cites RFC 0215 now that it is `Accepted`. No scenario change.
- **A setting that names a secret is not scrubbed as one.** `evidenceSecretsFromEnv` sweeps every `OPENWOP_*` value whose NAME mentions a key/token/secret/password, and `scrubEvidence` then rewrites that value everywhere in the bundle. openwop-app's RFC 0201 setting `OPENWOP_WEBHOOK_SECRET_ROTATION_OVERLAP_S=60` was swept, the "60" inside `discovery.sha256` was rewritten, the bundle failed `^[0-9a-f]{64}$`, and its deploy certify refused to ship. Values guessed from names are now swept only when credential-shaped (at least 8 characters and not a bare integer); a credential the emitter hands over explicitly is scrubbed whatever its shape. Sabotage: without the floor the new redaction leg fails.
- **Version moved ahead of publication.** `@openwop/openwop-conformance` and its exact-pinned peer `@openwop/spec-artifacts` move to `2.40.3` because `2.40.2` is tagged. Not tagged, not published.

## [2.40.2] — 2026-09-26 — production bundles stop carrying harness-issuer blocked rows, and a colocated companion is marked

- **RFC 0216: `--as-colocated-companion`, and a companion witnesses only the harness-trust-anchor rows.** The flag marks a v3 bundle `host.deployment: "colocated-companion"`. It is refused without `--certify` and bundle version 3. `witnessDigest` takes the marker into the preimage when present (`{ rows, relaxations?, deployment }`), so a signed companion cannot shed it: `--verify` then refuses with `witness-digest`. New coherence scenario `v2-colocated-companion` (7 legs, one id each) drives `scripts/check-harness-trust-anchors.mjs` and `scripts/check-companion-pairing.mjs` on tmpdir fixtures signed by the suite's own `signBundleV3`. Five sabotages were each run red.
- **The harness OIDC issuer is an instrument a host claims, so an honest production bundle is no longer uncertifiable.** Before this, `v2-oidc-id-token-audience` (`0200.id-token-aud`) and `v2-lane-exp-only-bound` (the four `0210.exp-only-*` / `credential-lifetime-code` rows) recorded `blocked` whenever the host did not trust `OPENWOP_TEST_OIDC_ISSUER_URL`. A production host must never trust a test issuer, and one `blocked` row denies certification bundle-wide (RFC 0168 §E.1). Every production bundle advertising an `oidc` or `exp-only` lane was therefore uncertifiable (openwop-app ADR 0745, corpus defect 1). The rows are `seam-gated`, and RFC 0168 §C.1 already rules that an unclaimed suite instrument is `inapplicable`, with `blocked` reserved for a claimed instrument that does not answer. The new `lib/harness-issuer.ts` treats the harness as claimed when the gated lane's advertised `issuers[]` lists it. When the lane does not list it, the row is `inapplicable` and names the issuers the host does trust. When it does, the legs run as before (a failed serve or a refused control is still `blocked`). RFC 0200 and RFC 0210 carry dated correction notes, and `SECURITY/invariants.yaml` `lane-exp-only-lifetime-bounded` is updated. No MUST changes. The residual is stated in the RFC 0210 note: a production bundle does not witness these rows, just as it witnesses no seam-gated row. The witness comes from a cut whose lane lists the harness. **The issuer now has a bind knob:** it listens via `receiverBinding()`, which is loopback, or `0.0.0.0` under `OPENWOP_CONFORMANCE_HARNESS_HOST`, on 2.39.4's `issuerListenPort()`. It waits out `EADDRINUSE` while the other scenario holds the shared URL. Before this, it always bound `127.0.0.1`, so a host in a Linux container reaching it through `host-gateway` found nothing listening (ADR 0745 defect 2; 2.39.4 fixed the port half). **`requirements.json` resolves `const ID` declared inside a test body** (`generate-requirement-registry.mjs`). Before, only module-level constants resolved, so 14 real ids recorded `explicitId: null`: `0210.lane-rule-surfaces-agree` (ADR 0745 defect 4), three `0199.*`, six `0201.*` and four `0214.*`. Those rows were labelled by their title-derived id whenever the leg did not reach its assertion. ADR 0745 defect 5, the reused kid, was already fixed in 2.37.0: every instance mints `openwop-conformance-key-<instance>-<n>`, pinned by `oidc-issuer.test.ts`. New suite self-test `src/lib/harness-issuer.test.ts` covers the claim predicate and the port knob. It is sabotage-proved: dropping the `issuers[]` check makes it fail 2/4.
- **Version moved ahead of publication.** `@openwop/openwop-conformance` and its exact-pinned peer `@openwop/spec-artifacts` move to `2.40.2` because `2.40.1` is released, and `spec-artifacts` now carries a changed `spec/v2/core/oauth.md` (RFC 0199's text restored; editorial, `COMPATIBILITY.md` §3 entry of 2026-09-26). No scenario changes. Not tagged, not published.

## [2.40.1] — 2026-09-26 — three declared-unwitnessable rows are reached and say why

- **Three Falsifiability rows declared non-executable now have a leg that records the reason** (RFC 0174 §B.1 rule 4, second branch: "the suite must reach the leg and record a reason"). Each RFC's table declares one of these rows unwitnessable, but no suite leg referenced it, so no bundle could account for it. Each of RFCs 0197, 0205 and 0209 was held from `Accepted` by that one row. No leg can record `executed-pass` without observing the requirement.
  - `openwop.requirement.0197.retired-not-emitted` (`v2-capability-maturity-bounded`, new describe) is **conditional, not constant**. It reads `spec/v1/deprecations.json`, `spec/v2/migrations.json` and `spec/v2/release.json` from the shipped corpus. While no `v2-minor` row with `retirement.persistence: "persisted"` is due, it records `inapplicable` with RFC 0197 §A.3's reason; that is today's state, with 0 rows. Once one is due, it locates the member by the schema's `x-openwop-retired-in` annotation (a property name, or a `const` / single-`enum` value). It then drives a `conformance-noop` run and fails on any event that carries the member. A due row whose member it cannot locate records `blocked`. The branches no host can reach yet are self-tested in `src/lib/v2-retired-members.test.ts` (due / not-due / advertised-class / unannotated / caught emission / clean event).
  - `openwop.requirement.0205.export-alias-equivalence` (`v2-artifact-a2a-shape`, new describe) records `inapplicable` on every host, before any request, with RFC 0205 §C.11's verdict: consumer matching logic and a pack-author call, neither on the wire.
  - `openwop.requirement.0209.render-needs-root` (`v2-a2ui-v09-surface`, new describe) records `inapplicable` on every host, before any request or seam gate, with RFC 0209 §C.9's verdict. It names the reference-impl witness: openwop-app `frontend/react/src/chat/a2ui/__tests__/a2ui-v09-render-needs-root.test.tsx` (openwop-app#4121).
- **Version moved ahead of publication.** `@openwop/openwop-conformance` and its exact-pinned peer `@openwop/spec-artifacts` move to `2.40.1` because `2.40.0` is tagged. Not tagged, not published. 561 scenario files, unchanged, so this is a patch.

## [2.40.0] — 2026-09-26 — RFC 0215: one subscription's dead receiver cannot hold another's delivery, and unregistering stops the retries

- **Two new scenarios, gated on `webhooks` (RFC 0215, `Active` 2026-09-25).** `v2-webhook-delivery-isolation` (`openwop.requirement.0215.no-head-of-line`) holds 8 subscriptions' attempts unanswered, then checks that a ninth subscription's attempt still starts. The 8 filter `run.started` and the ninth `run.completed` of a 2 s `conformance-delay` run, so contention exists before the healthy delivery falls due and the host's dispatch order cannot decide the row. It fails when the held attempts were still open at the due time and the healthy one waited for the host to release one. It records `partial-witness` when the host's own delivery timeout closed them first. `v2-webhook-unregister-stops-delivery` (`openwop.requirement.0215.unregister-stops-delivery`) answers `500` to two subscriptions on one run, unregisters one after its first attempt, and fails if that one is attempted more than 5 s after the `204`. It passes only when the other, the control, was retried after that point: a silence counts only when a retry demonstrably would have come. Sabotage on the v2 reference host: a sequential worker and a 5-slot pool each fail the first scenario, and an attempt that falls back to a cached subscription after the delete fails the second.
- **Suite `2.40.0`**: 561 scenario files, a minor because two are added. `@openwop/spec-artifacts` moves in lockstep at the same exact pin, and ships the new `webhooks.md` §Durability text and the two invariant rows' threat-model home.

## [2.39.5] — 2026-09-26 — RFC 0213 §B has a deterministic witness, and a host front whose URLs follow the request origin verifies

- **RFC 0213 §B has a deterministic witness: `0213.in-flight-refused-under-hold`.** On a host whose create answers in milliseconds the unaided `v2-idempotency-in-flight` leg records `partial-witness` — same-key creates never overlap. The new leg arms the seams-profile seam `armIdempotencyHold` (`POST /conformance/seams/sample/test/idempotency/hold`, host-sample-test-seams.md §26), which holds the caller's next real create's claim in flight; a concurrent same-key create MUST then be refused `409 idempotency_in_flight` by the host's own path (no retry timing in `details`), and the held create still wins. Seams not advertised ⇒ `inapplicable`; advertised but the path unserved ⇒ `blocked`.
- **`OPENWOP_HOST_PUBLIC_URL` verifies a host whose advertised URLs follow the request origin (fixes #1567).** 2.39.4 required the discovery document fetched through the declared front to be byte-identical to the one fetched over `--base-url`. A host that derives `agentCardUrl`, MCP `serverUrls` and similar values from the REQUEST origin embeds the loopback origin in one and the front's origin in the other, so the check could never pass on exactly the hosts it exists for. On the v2-reference public cut on suite 2.39.4 it was the only blocked row (`0199.credential-interrupt`), and it denied certification of an otherwise 397-pass / 0-fail bundle (openwop-1f). Both origins are now replaced by one placeholder in both documents before the structural comparison, because a host with a public base may embed either origin in either response. Everything else must still match, so a front serving another host is still refused. Checked against real v2-reference discovery fetched both ways (a local boot with a public base); two new self-tests cover the measured shape, and removing the normalisation fails the regression test.
- **The RFC 0170 credential mint/revoke seams are in the seams contract.** `v2-revocation-honored` drives `POST …/auth/credential/mint` and `…/auth/credential/revoke`. RFC 0170 §B.3 names them, and the v2 reference host has served them. Until now neither `api/seams-v2.yaml` nor `host-sample-test-seams.md` defined them, so a host advertising `openwop-conformance-seams-v2` could not know it owed them, and under `--require-behavior` their absence was a hard fail. openwop-app's seams-on in-memory boot hit exactly that on 2026-09-25. Added as `mintLaneCredential` / `revokeLaneCredential`, in the shape the reference host already serves (not a new shape), with the prose bullet beside the RFC 0199 seams. The scenario's `seamAbsent` message now names the contract instead of calling the seam unspecified. No committed bundle changes: MyndHyve's and openwop-app's do not advertise the seams profile (the row is `inapplicable`), and v2-reference's passes it.
- **RFC 0215 gaps G3 and G6 close in the contract peer.** `@openwop/spec-artifacts`' `spec/v1/gaps.json` records the prior-art survey and the threat-model home (`threat-model-secret-leakage.md` §4.12). No scenario change.
- **Version moved ahead of publication.** `@openwop/openwop-conformance` and its exact-pinned peer `@openwop/spec-artifacts` move to `2.39.5` because `2.39.4` is tagged. Not tagged, not published.

## [2.39.4] — 2026-09-25 — RFC 0199 can be witnessed behind a public front, and the pinned-port claim is race-free

- **`0199.credential-interrupt` can be witnessed on a host with a public front: `OPENWOP_HOST_PUBLIC_URL`.** RFC 0199 §C.2 requires `connectUrl` to be an https URL "on the host's own origin". The leg compared it to `--base-url`, but a certification cut drives the host over loopback, which can never be the https origin a user agent is sent to. So the v2 reference host, which implements all of §C, could never advertise `oauth.credentialInterrupt` in a cut, and RFC 0199's four credential rows never ran. New `src/lib/host-public-origin.ts` reads an operator-declared front for the host, validated like every other suite front (https, publicly resolvable). It counts as the host's own origin only once the discovery document fetched through it equals the one over `--base-url`; otherwise the leg records `blocked`, so a front pointing at another host can never let a `connectUrl` on that host's origin pass. Unset, behaviour is unchanged (`--base-url`'s origin, and no fetch). Self-test: 5 cases, including a front that serves a different host.
- **The synthetic OIDC issuer binds a local port the operator names, not the port parsed from the URL the host trusts.** `v2-lane-exp-only-bound`, `v2-oidc-id-token-audience` and `auth-oidc-user-bearer` bound `127.0.0.1` at the port parsed from `OPENWOP_TEST_OIDC_ISSUER_URL`. For a remote host that URL is a public https front with no port, so the suite bound :80, and a non-root operator got `EACCES`. This was measured by openwop-app-ce on 2026-09-25 against a remote openwop-app instance. No remote host could execute the RFC 0200 / RFC 0210 issuer rows, so none could certify. New `issuerListenPort()` (`lib/oidc-issuer.ts`) reads `OPENWOP_TEST_OIDC_ISSUER_PORT` when set: the local port the front forwards to, the same split the webhook receiver has always had (`_URL` + `_PORT`). Unset, the old rule is unchanged. A malformed value is refused rather than silently falling back. The variable is added to `PINNED_PORT_ENVS`, so a multi-worker `--certify` that pins it is refused. Host-free legs in `oidc-issuer.test.ts` and `pinned-ports.test.ts` go red with the fix removed.
- **The shared pinned-port listener's claim is taken before the first await.** In 2.39.3 a scoped receiver read the shared listener's promise and awaited it; if the last holder closed in that window it dropped the count to zero and shut the server, and the starting receiver then counted itself onto a closed listener — its deliveries could never arrive. The claim (a per-port entry's `refs`) is now incremented synchronously, and released if the bind fails. New self-test `a sibling that is STARTING while the last holder closes still gets a live listener` reproduces the race (ECONNREFUSED before the fix; sabotage-proven by moving the claim back after the await). Found in review of #1559; it was NOT the cause of the 2.39.3 public-cut failures — a pinned-port loopback A/B on 2.39.3 matched the ephemeral rehearsal exactly (376 / 7 / 4, no new non-pass), which points those at tunnel/load starvation.
- **`--certify` refuses pinned fixture ports unless `--max-workers 1`.** Every fixture reached through an operator's public front listens on a pinned `*_PORT`, and the registry that routes a nonce-pathed request to its exercise lives in one vitest worker. With more than one worker, only one can own each port, and an exercise in another worker loses the host's traffic. `cut-bundle.sh` always passed `--max-workers 1`, but nothing enforced it: an openwop-app production cut run with 2 workers recorded `0173.webhook-durable-delivery` and `0187.bound-id-kinds.webhook-emitted` as timeouts for deliveries the host had made, and the same host passed both single-worker (measured by openwop-app-ce, 2026-09-25). The CLI now exits 2 before running (`src/lib/pinned-ports.ts`, with a self-test), naming the pinned variables it found, including the OAuth doubles' runtime-derived ports.
- **`v2-webhook-durable-delivery` refuses only as many attempts as the host's advertised policy allows.** The receiver refused 2 attempts regardless, but `webhooks.retryPolicy.maxAttempts` is schema-valid from 1, so a host honestly advertising `maxAttempts: 2` never reached its 204 and failed a leg it conformed to. It now refuses `maxAttempts − 1`, capped at 2, with a minimum of 1. A host with no policy is measured as before, and `maxAttempts: 1` still refuses the first attempt, so a host that never retries still fails (webhooks.md §Durability: best-effort delivery is not a conforming mode).
- **Version moved ahead of publication.** `@openwop/openwop-conformance` and its exact-pinned peer `@openwop/spec-artifacts` move to `2.39.4` because `2.39.3` is tagged and published. Not tagged, not published.

## [2.39.3] — 2026-09-25 — a pinned receiver port is shared, and tenant B really is tenant B

- **A pinned receiver port is shared, never re-bound — the public-cut hang behind three RFC 0214 legs.** On a public cut `OPENWOP_WEBHOOK_RECEIVER_PORT` is pinned (the port the front forwards to), and `lib/scoped-receiver.ts` had every receiver call `server.listen` on it. A second receiver alive at the same time — the §B redirect and §A after-Delete legs start two, and the §A/§C delivery receiver stays open until `afterAll` — hit `EADDRINUSE` with no `error` listener attached, so its `listen` promise never settled and the leg hung to vitest's timeout: `v2-a2a-push-delivery` §A-delete, §B-redirect and §D-fork on both the 2.39.0 and 2.39.2 public cuts of the v2 reference host. Loopback binds ephemeral ports, which is why no rehearsal showed it. All receivers on a pinned port now share one ref-counted listener (routing was already per nonce); a bind failure now rejects at once with a message naming the port; `close()` no longer waits on keep-alive sockets. Three lib self-tests pin it (two concurrent receivers; close one, the sibling keeps serving; a squatted port rejects in < 5 s) — reverting to per-receiver `listen` fails the first two in milliseconds.
- **A scenario's second credential is the one that gets sent: `workspace-cross-tenant-isolation-blackbox` never authenticated as tenant B.** It passed `OPENWOP_TEST_TENANT_B_API_KEY` as an `Authorization` header without `authenticated: false`. `lib/driver.ts` then overwrote that header with the default `OPENWOP_API_KEY`, so every "tenant B" request was the owner reading its own file. That returns `200`, which the leg records as a cross-tenant leak. openwop-app measured it as a false `executed-fail` on its in-process lane (openwop-app#4107), while a direct HTTP repro with the same two keys answered `404`. The fix is in the driver: a caller-supplied `Authorization` header (any case) is now sent as given and is the only credential on the request. The scenario also passes `authenticated: false` explicitly. It records `blocked` before any assertion when the key is absent, equals `OPENWOP_API_KEY`, or is refused `401`. A sweep of every tenant-B reader found the rest correct: `auth-challenge-no-oracle`, `v2-sse-last-event-id-cursor`, `v2-mcp-mount-map`, `v2-a2a-agent-cards`, `v2-a2a-operation-map` and `v2-oauth-client-pkce-state-iss` (via `bearerInit`) pass `authenticated: false`, and `v2-artifact-a2a-shape` and `v2-mcp-tasks` use raw `fetch`. One scenario outside the tenant-B set had the same defect: `interrupt-auth-required-resume` sent its `OPENWOP_TEST_LOW_SCOPE_KEY` the same way. Its "low-scope" resolve was really a full-scope one, a false miss on the required `403`. That is fixed by the same driver change and made explicit in the scenario. New suite self-test `src/lib/driver-caller-credential.test.ts` stubs `fetch` and pins the rule. It is sabotage-proved: on the old driver its caller-header leg fails.
- **Version moved ahead of publication.** `@openwop/openwop-conformance` and its exact-pinned peer `@openwop/spec-artifacts` move to `2.39.3` because `2.39.2` is tagged and published, and RFC 0215's six gap rows change `spec/v1/gaps.json`, which `@openwop/spec-artifacts` ships. No scenario change.

## [2.39.2] — 2026-09-25 — RFC 0208's unreadable-task leg records its own row

- **`0208.a2a-unreadable-not-found` records its own row.** In `v2-a2a-operation-map`, one `it()` cited both RFC 0208's `a2a-unreadable-not-found` and RFC 0211's `a2a-unreadable-not-found-details`. The per-`it` ledger keeps only the last id, so the 0208 row never reached a bundle: it is absent from the certified 2.38.0 v2-reference cut, and it is the one row keeping RFC 0208 from `Accepted` (the other 18 pass). This is the same class as openwop#1552. RFC 0211's detail comparison now has its own `it()` with its own setup, so each id records once. `scripts/check-req-only.mjs` already failed an `it()` citing two LITERAL ids, but it read helper-built ids (`R('x')`, `R11('x')`) as no id at all, which is how this one passed. It now counts each (helper, slug) as an id, fails against the 2.39.1 scenario, and finds no other case in 633 scenario files.
- **`src/lib/v2-projection.ts`: `stripSupported` is now `stripSupportedFlag`, named for the one thing it does** (TODO S1). It removes the retired `supported` flag and nothing else. The corpus generator's function of the same old name (now `projectV1FacetSchema`) also drops `tier`/`experimentalUntil`, folds `supported`-gated if/then into `required`, closes objects and rewrites prose. Under one name, a host reading either assumed the other matched. Each now documents the other. **`stripSupported` stays as a `@deprecated` alias**, because openwop-app's `whd7-v2-projection-parity.test.ts` imports it by that name; it is removed at the next suite major. `carriesUnspliceablePayload` is unchanged, and a self-test now holds it equal to the generator's copy (`scripts/v2-unspliceable.mjs`) on every node of the v1 capabilities schema.
- **Version moved ahead of publication.** `@openwop/openwop-conformance` and its exact-pinned peer `@openwop/spec-artifacts` move to `2.39.2` because `2.39.1` is tagged and publishing. Not tagged, not published.

## [2.39.1] — 2026-09-25 — the RFC 0214 delivery legs survive a tunnel, and each one leaves its own row

- **`v2-a2a-push-delivery` — every requirement now records a row, and the budgets fit a public front.** The 2.39.0 public push-on cut of the v2 reference host lost three legs (§A after-Delete, §B 3xx redirect, §D replay fork) to vitest's per-test timeout, not to an assertion — deliveries were arriving through the front (`no-openwop-signature` passed). Budgets now scale when `OPENWOP_WEBHOOK_RECEIVER_URL` is wired (arrival 60 s, settle 45 s, leg 240 s, fork leg 300 s; loopback unchanged), the #1537 precedent. Separately, `0214.a2a-push-delivery-authenticated` vanished from that bundle because its `it()` also cited `0214.a2a-push-no-openwop-signature` and the ledger keeps the LAST id an `it()` cites: the delivery is now made once and read by two legs, one id each, and when the delivery cannot be made the signature leg records `blocked` with the reason instead of disappearing.
- **`v2-lane-issuer-advertised` no longer fails a host whose anonymous lane omits `revocation`, as the schema and `identity.md` §2.2 allow.** openwop#1540 (2.38.0) made `revocation` optional on the `anonymous` lane, whose §2.2 row reads "—", but this scenario's `.members` leg still asserted `revocation` on every lane. A host that followed the schema and the prose therefore failed the published suite; openwop-app-ce measured it bumping openwop-app's pin. A "—" lane may now omit `revocation`; if it advertises one, it must still be a known member, so no new failure mode is added. `scripts/check-lane-revocation-rules.mjs` gains a fifth assertion, that the `.members` leg exempts the "—" lanes, which fails against the 2.38.0/2.39.0 scenario.

## [2.39.0] — 2026-09-24 — an A2A push is measured at a receiver the suite owns

- **RFC 0214 — the push legs land, and a host that advertises `a2a.pushNotifications` is now measured, not just the one that refuses.** `v2-a2a-operation-map` gains three legs gated on `pushNotifications: true`: `0214.a2a-push-register-ssrf` (a non-https, private, loopback or link-local destination is not registered), `0214.a2a-push-config-isolation` (a config read under another tenant's task, another of the caller's tasks, or an unknown id is answered byte-identically; a foreign delete deletes nothing; delete is idempotent) and `0214.a2a-push-secrets-not-returned` (the registered token and credentials are absent from Create/Get/List, `GetTask`, the run snapshot and the event log). New scenario `v2-a2a-push-delivery` measures delivery at a SUITE-OWNED scoped receiver behind the operator's public front (the RFC 0158 receiver): `0214.a2a-push-delivery-authenticated` (§A/§C — at least one POST, `Authorization: {scheme} {credentials}`, `application/a2a+json`, a `StreamResponse` naming the task), `0214.a2a-push-no-openwop-signature`, `0214.a2a-push-no-redirect` (§B — a 307 target receives nothing), `0214.a2a-push-discard-on-delete` (§A, with a live-config positive control) and `0214.a2a-push-fork-no-push` (§D). Every leg suspends its task at INPUT_REQUIRED BEFORE registering, so none can pass on a push nobody owed; without a public https front the legs record `blocked` (a conforming host refuses a loopback destination), never a pass and never a relaxed guard. Stated limit: the delivery-time DNS re-resolve arm is host-unit-tested; the suite does not control the host's resolver.
- **Suite `2.39.0`**: 559 scenario files. `@openwop/spec-artifacts` moves in lockstep at the same exact pin.

## [2.38.0] — 2026-09-24 — two RFCs add legs, and six rows that could not pass on a conforming host now can

- **Two rows the 2026-09-24 public v2-reference cut could not explain now say why, and one leg gets the time a tunnel needs.** `v2-mrtr-rounds-ceiling`'s `.refused` leg recorded only `expected 400 to be 422` on that cut, but passes on every loopback run of the host. Its failure message now carries the host's error code, how many `tools/call` the suite's MCP fake served, and the response body. Those facts separate "the host refused a round the fake answered" from "a round the tunnel failed to carry". `v2-oauth-client-pkce-state-iss`'s state leg gets a 120 s per-test timeout instead of 30 s: it makes eight sequential round trips through the AS double's tunnel, and on that cut it alone timed out while its shorter sibling legs passed. No assertion, requirement or window changes.
- **`v2-a2ui-v09-surface`'s two §C.11 fork legs could never pass on a conforming host.** Both recorded a surface on the suspended `conformance-approval` run and then forked at `fromSeq: sequence + 1`. The surface is the last event of that run, so `sequence + 1` names no event, and `spec/v2/core/runs.md` §Fork requires `422 fork_point_invalid` for a `fromSeq` not in the source log. The two ids affected were `openwop.it.v2-a2ui-v09-surface.recorded-as-recorded` and `openwop.requirement.0209.legacy-readable`. Each leg now records one more envelope: an `updateDataModel` on the same live surface (version 2), or a second version-1 surface (legacy). It then forks at the sequence the host reported for that envelope, so the surface is fixed history (`sequence < fromSeq`) and the fork point exists. What the fork must carry is unchanged. New suite self-test `src/lib/fork-point-recorded.test.ts` refuses any scenario whose `fromSeq` is arithmetic on another sequence (`fromSeq: x + 1`). It is sabotage-proved: restoring the old file makes it fail and name both lines (`:220`, `:237`). No other scenario has the pattern.
- **RFC 0212 — canonical JSON is JCS over I-JSON, and the certification digest no longer depends on the machine's locale.** New `src/lib/jcs.ts` is the suite's one canonicalizer: `canonicalJSON` (RFC 8785, refuses non-finite numbers, non-JSON values and lone surrogates) and `parseIJson` (refuses duplicate names and integer literals beyond ±(2^53 − 1), which `JSON.parse` would silently resolve). `certification-bundle-v3.ts` re-exports it and sorts `witnessSha256` rows by UTF-16 code units (was `localeCompare`); `cli.ts` reads the discovery document and a `--verify` bundle through `parseIJson` and drops its private copy; `llm-cache-key-recipe.ts` sorts `tools[]` by code units. New `vectors/jcs-v1.json`, server-free scenario `jcs-vectors` (both majors), coherence test `v2-bundle-witness-preimage` (every committed v3 bundle re-derives from the prose preimage; count asserted), and `semantic-request-digest-v2.json` gains `tools-code-unit-order` / `-reversed`. No committed bundle's digest changed. **Behavior change:** `--certify` now refuses (exit 2) a host whose discovery document is not I-JSON (a duplicate member name or an integer literal beyond ±(2^53 − 1)), and `verifyBundleV3` turns a non-I-JSON value into a `witness-digest` / `discovery-digest` / `signature-invalid` rejection instead of hashing coerced bytes (self-tested, sabotage-checked).
- **A public front that carries a PATH no longer sends every delivery to "addressed elsewhere".** `lib/front-mux.ts` (2.37.0) nonce-paths each suite fixture behind the operator's single front, and `lib/scoped-receiver.ts` (#1526) put the webhook receiver on it. Both matched only request paths STARTING with `/fx/`. A tunnel forwards the whole path, and `cut-public.sh` fronts the receiver at `${RX_URL}/hook`, so the pinned listener saw `/hook/fx/<nonce>` and answered every delivery as a stranger's. Measured on the 2026-09-24 public v2-reference cut on suite 2.37.1 (reported by openwop-75): `0171.webhook-delivery-shape`, `0173.webhook-durable-delivery` (+ `.dead-letter`) and `0187.bound-id-kinds.webhook-emitted` failed, deterministically on any path-bearing front and invisibly on loopback, where there is no front. `routeFronted` now strips the front's own path before matching (`frontPath` / `withoutFrontPath`), which also gives the pinned owner its own fronted traffic without the prefix; `scoped-receiver`'s `foreign()` count reads the same stripped path. New host-free legs use a path-bearing front for the webhook receiver (own delivery, sibling routing) and the A2A peer (a scenario-owned fake and the owner's own card); removing the strip reds all three.
- **`0206.delivery-extended-locale` could never execute: `v2-content-locale-keys` gated on a `supported` field the v2 `content` record cannot carry.** The gate was `content === null || content['supported'] !== true`. The v2 `content` record in `schemas/v2/capabilities.schema.json` is `additionalProperties: false` with no `supported` property — at major 2 presence of the record is the claim (RFC 0169 §A.2) — so on every schema-valid host — MyndHyve's committed record (`content: {baseLocale, supportedLocales}`, suite 2.35.1, which predates the scenario) included — the row would record `inapplicable` for a reason that was not true, even on a host advertising `es-419`. The gate is now presence (`familyAdvertised`); the rest of the scenario is unchanged. New suite self-test `src/lib/v2-family-gate-no-supported.test.ts` refuses any `v2-*` scenario comparing `supported` to a boolean, pins the premise (no v2 capability record declares `supported`), and is sabotage-proved: restoring the old line reds it naming `v2-content-locale-keys.test.ts:55`. A sweep of every `v2-*` scenario and the libraries they call found no second instance — the other `supported` reads are error-body arrays (`details.supported`, `error.data.supported`) and `lib/toolCatalog.ts` already resolves through `familyAdvertised` at major 2. On a current bundle the row stays `inapplicable` (no committed host advertises a tag outside the RFC 0103 subset), now for the stated reason.
- **Suite `2.38.0`**: 558 scenario files. `@openwop/spec-artifacts` moves in lockstep at the same exact pin.

## [2.37.1] — 2026-09-24 — records that say why, and identities a host must remember minted fresh per run

- **`0213.in-flight-loser-outcome` no longer blocks a host that replays every loser.** `v2-idempotency-in-flight` ended with `softSkip('blocked', …)` when all five same-key creates succeeded. RFC 0213 §B explicitly permits that outcome: a loser MAY wait and receive the winner's final outcome, marked `OpenWOP-Idempotent-Replay: true`. The file's own header already promised `partial-witness`. Blocking denied certification (RFC 0168 §E.1) to every host fast enough, or serial enough, that no loser was ever in flight. It was measured on the v2-reference host with the published 2.37.0 (loopback rehearsal: all 5 answers were successes, 4 of them marked replays). The note is now `inapplicable`, which at major 2 records the row as a partial witness after the leg's assertions. Certification counts it, and the acceptance predicate still refuses it, because the 409 branch was never observed.
- **A failing assertion reaches the record with its message and its case name, and the per-`it` row of a multi-leg requirement survives.** MEASURED, `v2-run-bulk-cancel.test.ts` on a tier-2 host, both rows from ONE run: `openwop.floor.v2-run-bulk-cancel` `executed-fail`, 10 assertions, detail "one or more assertions in the file failed"; `openwop.requirement.0170.run-bulk-cancel` `executed-pass`, 3 assertions. No case name, no message, nothing else in the record for that file — the host operator could not diagnose it and hand-probed production. Two independent faults. (1) `fileDisposition`'s `executed-fail` detail was that FIXED STRING; it is now `failureDetail(...)` — the failing case titles (first three, then `+N more`) plus the first failure's message — and `resolveItRecord` names the leg in the per-`it` row's detail too. `setup.ts` collects `task.name` + the first error in `afterEach`. (2) The file has two `it`s that both hand `req()` one module-level `const ID`; leg 1 passed with 3 assertions and leg 2 failed on its 7th, and leg 2's row hit `recordRequirement`'s one-disposition-per-run throw, which `setup.ts`'s "never fail a test for bookkeeping" `catch` swallowed — so the verdict reached neither the in-memory ledger nor the JSONL sink. `recordRequirement` gains `fold`, used only by the per-`it` path: the surviving row is the LEAST certifiable leg (the rank `readLedgerFile` already applies across workers), carrying that leg's detail, with the legs' assertion counts summed; a scenario that classifies ITSELF twice still throws. 27 scenario files share one explicit id across several `it`s, so this was never one file's bug — `scripts/check-req-only.mjs` rule (d) now resolves a `const` handed to `req()` (it compared only call-site literals and was blind to the form nearly every scenario uses) and no longer flags the shared-id pattern the fold makes safe. **Why 7 of the 10 assertions looked unattributed, stated rather than gated:** they were not. All ten carry `req(ID, …)`, and attribution is per-`it`, not per-assertion — `req()` sets one `explicitId` that `setup.ts` takes once per test, and `assertionCount` counts `expect` calls whatever their message. The 3-vs-10 was the discarded leg, not a missing id. (The suite does hold 1,281 `expect`s with no message at all, against 4,824 carrying `req(...)`; they cost the reader a sentence, never the row its id, and the case name now carries alongside vitest's own diff. The reasoning is recorded in `check-req-only.mjs` rather than turned into a 1,281-site sweep.) Sabotage, host-free: one assertion flipped in `v2-payload-seats-0186.test.ts` (3 `it`s, one shared `const ID`, same shape as the bulk-cancel file) reproduces the reported pair exactly at `origin/main` — scenario row `executed-fail` / "one or more assertions in the file failed", requirement row `executed-pass`, failing leg absent — and after the fix the requirement row is `executed-fail` naming `"§A.3 ApprovalData.onTimeout is a closed enum and the def stays closed"` with the full `req()` message, and the file row names the case and quotes it.
- **Four webhook scenarios stop registering one byte-identical destination, and a zero that is provably unmeasured stops convicting the host.** `v2-bound-id-kinds`, `v2-webhook-delivery-shape`, `v2-webhook-durable-delivery` and `webhook-signed-delivery` each bound `OPENWOP_WEBHOOK_RECEIVER_PORT` and registered `resolveRegistrationUrl(...)`, which returns `OPENWOP_WEBHOOK_RECEIVER_URL` VERBATIM — so on a tunnelled cut all four subscriptions pointed at ONE URL. A webhook subscription is durable host-side state that keeps delivering, and RETRYING, after the file that made it has finished, so whichever receiver held the port read the leftovers as its own traffic — and `v2-webhook-durable-delivery` answers 500 BY DESIGN. Both symptoms were already recorded in the tree as workarounds: `v2-webhook-delivery-shape`'s receiver carried "the tunnel forwards to the PINNED port — held by the other receiver, which answers 500 by design — so this file's `deliveries` stays empty, its legs soft-skip, and the rows resolve `executed-pass`", and `v2-webhook-durable-delivery` filters by subscription because "a tier-2 host measured 6 attempts against a maxAttempts of 5". New `src/lib/scoped-receiver.ts` composes the two halves the tree already had rather than reimplementing either: ROUTING is openwop#1520's `front-mux` (each receiver registers its handler under its nonce and calls `routeFronted` first, so several can be alive behind one front), IDENTITY is the nonce made UNCONDITIONAL — `frontedEndpoint` omits it for the pinned-port owner, which is enough for a live listener and not for a subscription that outlives its exercise. A retry for a finished exercise now addresses a nonce nobody serves, is answered 404, and is counted `foreign()` instead of absorbed. `unservedDestination()` does the same for a leg that needs the mint and no delivery (`v2-bound-id-kinds` leg 1). Zeroes: where other traffic DID reach the listener, the path from host to process demonstrably works and the absence is of this exercise's IDENTITY, so the leg records `blocked` with `noDeliveryCause(...)` naming the address, the nonce and the foreign count — `blocked` denies certification exactly as a failure does (RFC 0168 §E.1), and a genuinely mis-wired front produces no traffic at all and still fails. `src/lib/scoped-receiver.test.ts` pins it host-free (8 cases: distinct destinations, the nonce surviving a front, a sibling's traffic routed to the sibling, a finished exercise's retry refused, a nonce-less stranger refused, own traffic delivered prefix-stripped, and both readings of a zero); removing the nonce from the destination reds 3 of them. The `receiverBinding` source guard in `webhook-receiver.test.ts` is rewritten to accept either shape and gains two cases: the shared helper must itself bind through `receiverBinding()`, and no listed scenario may mint its destination with `resolveRegistrationUrl`. Not witnessed against a host: no tunnelled cut was available, and no timeout or window was widened.
- **Two RFC 0213 requirement ids were cited from one `it()`, so the winner id was recorded on no host.** `v2-idempotency-in-flight.test.ts` cited `0213.in-flight-one-winner` and `0213.in-flight-loser-outcome` from a single `it`. The ledger keys on the id and `setup.ts` takes ONE `explicitId` per test, so only the last one cited got a row: the winner clause — "of concurrent same-key requests a host MUST process exactly one" — was measured on every host that ran the file and recorded on none of them, and nothing said so. Found by `check-req-only.mjs` rule (d) the moment it learned to resolve a `const` handed to `req()`, which is the same sharpening this cycle made for the attribution fix; the rule had compared only call-site literals, so the violation was invisible when the file was written. Split into two `it`s over ONE race: the record is in flight only while the winning create is being handled, so driving the race twice would measure two unrelated races and halve the chance that either overlaps, so it is driven once and memoised and both legs await the same result (the `v2-subject-link-record` pattern). No assertion, gate or timeout changed. The no-overlap soft-skip now lands on the loser id it is ABOUT, so the winner clause keeps its verdict instead of losing it to that return — a strictly better row on a host with no overlap, which is every host that answers create in milliseconds. That soft-skip's DISPOSITION is openwop#1525's, taken verbatim on merge: `inapplicable` (→ `executed-pass` + `partial-witness`), not `blocked`, because §B permits a loser to wait and receive a marked final outcome and `blocked` would deny certification to a host that did nothing wrong. The two changes compose — #1525 fixed what the row says, this one fixed which id says it.
- **A third fixed dedup key, and the source guard that would have caught it.** `trigger-stream-cdc-sources.test.ts` handed the bridge seam the literal `'events:3:99001'` and then asserted `deliveredCount === 1 || outcome === 'delivered'` — the identical defect as the bullet below, one file over, and it survived that sweep because NOTHING WAS CHECKING. §F.5 reuses §C-1's dedup window verbatim and that window is a >=24h FLOOR, so the second run of the file against the same host, any time that day, hands the bridge broker coordinates it has already delivered; a conformant host collapses the exercise into the first run's outcome and the assertion convicts it. Cold host passes, warm host fails. New `freshStreamDedupKey()` mints the OFFSET and keeps `(topic, partition)` — not `freshDedupKey`, because §F.5 says a stream event's key SHOULD derive from `(topic, partition, offset)` and the leg's own `req()` message asserts over exactly that keying; an opaque token would make the message describe something the call no longer does. The repetition §C-1 is about happens INSIDE the seam's `scenario: 'dedup'`, so the clause is untouched. New `src/lib/trigger-dedup-key.test.ts` pins it host-free and guards the CALL SITES, which is where a regression would reappear: no file that drives `driveDelivery` may spell a `dedupKey` as a literal. Sabotage, both spellings: reintroducing the literal as `dedupKey: 'events:3:99001'` (the original defect) and as `const dedupKey = 'events:3:99001'` each red the guard, naming the file and line. The first draft of that guard matched only the property form and the `const` sabotage PASSED it — the regex is one alternation over `[:=]` for that reason, recorded here because a guard that misses the spelling a reader would reach for is not a guard. Files that mention `dedupKey` without driving the seam are excluded deliberately: in `trigger-bridge-shape` it is a field in an offline AJV sample, durable nowhere.
- **The identity enumeration, re-run against the merged tree, and what it did NOT find.** Every other class was already per-exercise or is covered elsewhere, so no second mechanism is added for any of them: Layer-1 `Idempotency-Key`s are minted fresh at all four call sites (`idempotency`, `idempotencyRetry`, `v2-idempotency-key-grammar`, `pause-resume`); the whole host-surface family (`kv`, `blob`, `table`, `search`, `vector`, `sql`, `queueBus`) already mints its key / table / index / namespace / stream per exercise; `v2-subject-link-record` already mints its `externalId`; `replay-fanout-suppression` binds an EPHEMERAL port rather than the pinned one, so its destination is distinct by construction; and the scenario-owned A2A peers and MCP servers are `front-mux`'s (openwop#1520), which nonce-paths each fake behind the one public front. One row was rehearsed rather than fixed: `v2-webhook-message-id-stable` came back `executed-pass` on a loopback run against the PUBLISHED 2.37.0 with its `0201.message-id-stable` requirement row classified — no unclassified return. One run is not proof and the single scenario is being re-run before the public cut, but it is consistent with openwop#1513 and #1520 having already covered it, so NO mechanism is added for it here: not reproduced on 2.37.0, plausibly covered by `front-mux` / `effect-receiver`. **Owed, not fixed here:** `lib/oauth-as-double.ts` derives its ISSUER identity from `resolvePublicFront(frontEnv, local)`, and three files — `v2-oauth-mcp-reach-discovery`, `v2-oauth-client-pkce-state-iss`, `v2-credential-interrupt` — start a double on the same default `OPENWOP_OAUTH_AS_URL`, so on a tunnelled cut all three advertise ONE issuer and only the holder of the pinned port is reached. That is the front-mux shape for a fake front-mux does not cover, and it sits on the public-front routing another session is changing in the same cycle (openwop#1524, the per-instance `kid` in `lib/oidc-issuer.ts`), so it is stated rather than touched. Unreproduced: no tunnelled cut was available, so it is read off the code.
- **Two more fixed identities against state a host is REQUIRED to remember.** `trigger-bridge-delivery` handed the bridge the literal `'conformance-dedup-key'`, and `trigger-bridge.md` §C-1 makes the dedup window a >=24h FLOOR — so the second run of the file against the same host, any time that day, hands it a key already delivered; a conformant host collapses the exercise into the first run's outcome, emits zero `delivered` attempts under this run's id, and the `=== 1` convicts it. Cold host passes, warm host fails. `freshDedupKey()` mints one per exercise; the repetition §C-1 is about happens inside `driveDelivery`'s `scenario: 'dedup'`, so the clause is untouched. `auth-subject-link` provisioned the literal `externalId` `'idp-op-8f3a'` into the OPERATOR's SCIM directory and then DEACTIVATED it, so a second run asserts "authenticates before deactivation" against a subject the host is correct to refuse; minted per exercise now. The SCIM leg is opt-in on two env vars that no cut sets, so it is read off the code and unwitnessed — stated rather than claimed.
- **Version moved ahead of publication.** `@openwop/openwop-conformance` and its exact-pinned peer `@openwop/spec-artifacts` move to `2.37.1` because `2.37.0` is published. Published on the `v2.37.1` corpus tag.

## [2.37.0] — 2026-09-23 — rows that measured nothing now measure: a suite fake reachable through the public front, one effect identity per leg, the MRTR key that can tell

- **Every synthetic OIDC issuer publishes its own `kid`, so two scenarios at one issuer URL no longer collide in a host's JWKS cache.** `lib/oidc-issuer.ts` generated a fresh key per `createSyntheticOIDCIssuer` instance but named it `openwop-conformance-key-${rotationCounter}` with a per-instance counter — so EVERY instance published `openwop-conformance-key-1`. `v2-oidc-id-token-audience` and `v2-lane-exp-only-bound` both publish at `OPENWOP_TEST_OIDC_ISSUER_URL`; a host that caches JWKS by `kid` (RFC 7517 §4.5: a kid identifies one key) verified the second scenario's tokens against the first scenario's cached key and refused its VALID control as `invalid_signature`. Reported and measured by openwop-app-ce on openwop-app, suite 2.36.1: `v2-lane-exp-only-bound` 4/4 red in a full run (control included), 4/4 green filtered — an order-dependent red that reads as a host failure on RFC 0210's rows. The kid is now `openwop-conformance-key-<per-instance hex>-<rotation>`. New self-test: a kid-caching verifier (re-fetch only on an unknown kid) must accept both instances' valid tokens at one URL; reverting to the shared kid reds it.
- **RFC 0211 — the A2A error-details legs, and an isolation comparison that could not fail.** `v2-a2a-operation-map`'s unknown-vs-foreign-tenant leg compared `Object.keys(error.data)`, which is `["0"]` for any one-element array once `data` follows A2A §9.5 — so it would have passed whatever the entry disclosed. It now compares the per-element normalised ErrorInfo (`@type`, `reason`, `domain`, sorted metadata keys, minus an echo of the requested id) behind a positive control that an ErrorInfo exists (`0211.a2a-unreadable-not-found-details`). Three new legs in the same file: `0211.a2a-error-data-shape` (unknown `GetTask` ⇒ `TASK_NOT_FOUND`, terminal `CancelTask` ⇒ `TASK_NOT_CANCELABLE`, each an `Any[]` with exactly one ErrorInfo in domain `a2a-protocol.org`), `0211.a2a-no-openwop-envelope` (non-JSON body, no credential, unknown method — none answered `{ error, message }`), `0211.a2a-version-not-supported-shape` (`-32009` not `-32600`, reason `VERSION_NOT_SUPPORTED`, `metadata.supportedVersions` when present a comma-joined subset of the card), and `0211.a2a-httpjson-status` (gated on an HTTP+JSON interface — `inapplicable` on every committed host, not claimed). New major-2 `src/scenarios/v2-a2a-client-error-details.test.ts` (`0211.a2a-client-reads-either-shape`, gated on `a2a` + the seams profile): the host's client projects a peer's `-32009` to `interop_version_unsupported` with `data` as `Any[]` and as the legacy object — weak by construction and said so (code identification succeeds either way). `A2AFakePeer.setLegacyErrorData()` serves the pre-2.37.0 object shape for that leg. New `src/lib/a2a-error-info.ts`.
- **A scenario's own A2A peer or MCP server is reachable through the operator's public front, and one RFC 0175 row that passed without measuring anything now cannot.** An operator fronts ONE listener per fixture — the tunnel behind `OPENWOP_A2A_FAKE_PEER_URL` / `OPENWOP_MCP_FAKE_SERVER_URL` forwards to the pinned `_PORT`, where `setup.ts` starts the shared fake. Six legs also construct a fake of their own (version-pinned: a `0.3`-only peer, a `2025-06-18`-only server, a fresh `1.0` peer), start it on an ephemeral port, and hand the host `hostFacingEndpoint()` — which returned the front verbatim. On every tunnelled cut the host's request therefore went to the SHARED fake while the leg read its own, untouched one. Measured on the v2 reference host: `0207.a2a-traceparent-carried` recorded `blocked` in all three public cuts of 2026-09-23 (\"the suite peer received no SendMessage\") — the host's A2A client HAD reached the suite, just not the listener counting (measured, not inferred: on a loopback run of the same host, where each fake's own address is handed over, the §22 seam's `SendMessage` reached the leg's peer carrying the trace in both `metadata.openwop.traceparent` and the header — the host has no carrier gap); the §23 MCP seam leg of the same file recorded the same (masked as `partial-witness`, because the row's other leg witnessed it). Loopback cuts never showed it, because each fake's local address is distinct. New `src/lib/front-mux.ts`, the shape openwop#1513 used for the effect receiver: every fake carries a nonce; a fake that does not own the pinned port is handed `${front}/fx/<nonce>`, and whichever fake does own it strips the prefix and dispatches to the registered instance (a request for a stopped fake is answered `404`, never counted). A2A cards built from `hostFacingEndpoint()` carry the nonce, so the host's RPC after the card returns to the same fake. `src/lib/front-mux.test.ts` simulates the tunnel against the pinned port; removing the routing reds 3 of its 4 cases.
  **What this says about committed evidence, stated rather than fixed forward.** The only committed bundle that executed these legs is `evidence/v2-host-bundles/openwop-host-v2-reference.json` (suite 2.35.0, a PUBLIC cut, relaxations none), on which RFC 0175 is Accepted. On that cut: `0175.negotiation-authenticated.mcp` recorded `executed-pass` having **measured nothing** — that leg has no seam knob forcing the lower offer, so the only thing making the exchange \"unauthenticated and lower\" was the scenario's `2025-06-18`-only server, which the host never contacted; it negotiated with the shared server at `preferredVersion` and the assertion held trivially. It now records `blocked` when the seam reports success and the lower-revision server saw no request (`v2-negotiation-authenticated`; the A2A leg gets the same guard, though there `peerOffersOnly` did force the lower offer, so its decision half was measured). `0175.minimum-version-refused` and `.mcp` measured the host's refusal genuinely — `peerOffersOnly` / `requestVersion` force it on the host's own decision path — but their wire half (\"no below-floor call reached the peer\") iterated a peer the host never called, so it could not have failed. No guard is added there: that half is a MUST NOT, and a host that refuses without contacting the peer satisfies it; the routing is what makes a zero mean zero. `myndhyve.json` and `openwop-workflow-engine.json` record all four rows `inapplicable` (neither advertises `a2a` or `mcp`), so they are untouched. The reference host's next public cut on 2.37.0 is the re-measurement.
- **`0158.duplicate-delivery` is deterministic, and the two legs that shared one effect identity no longer do.** The row gave different verdicts on repeated runs of one host cut. `v2-durability-recovery.test.ts` and `v2-terminal-event-once.test.ts` both drive `mode=duplicate-delivery` on the RFC 0158 seam and both passed it `resolveRegistrationUrl(...)` — on a tunnelled cut the operator's `OPENWOP_WEBHOOK_RECEIVER_URL` verbatim, the same string for both. Same fixture, same node, same URL ⇒ same Layer-2 business identity (`idempotency.md` §"Layer 2 Keying"), so a conformant host resolved the second exercise to the first's recorded outcome and performed no invocation; whichever leg ran second read zero arrivals. New `src/lib/effect-receiver.ts` mints one destination per exercise with a nonce in its path and counts only the arrivals bearing it (`arrivals()` vs `foreign()`); both legs now take their receiver from it. The 0158 leg reads the host's effect ledger before classifying a zero and distinguishes *resolved against an already-recorded outcome* / *attempted and transport-failed (`released`)* / *never attempted*, recording `blocked` with the cause named in each case instead of `executed-fail` — a missed fire is not an exactly-once violation, and `blocked` still denies certification (RFC 0168 §E.1). The blind post-terminal sleep becomes a bounded wait for the one legitimate arrival plus the same quiet window for a second; no window was widened. Measured on the v2 reference host: 1/20 pass before, 20/20 after on the same warm host and pinned receiver port, and the row still records `executed-fail` (2 arrivals) when the host's duplicate-delivery guard is sabotaged. `src/lib/effect-receiver.test.ts` pins it host-free.
- **`v2-mcp-mount-map` gains `0208.mcp-mrtr-input-request-key`: the MRTR input-request key is the open interrupt's `interruptId`, never the node it suspended on.** `interop-map.json` `mcp.mrtr` InputRequiredResult (host as server) spells the key `<interruptId>`, and `mcp.tasks.status` repeats it per that same row; `v2-mcp-tasks` already pins it on `tasks/get` (keys equal to the run's `node.suspended` ids), but the `tools/call` path was measured only by `Object.keys(inputRequests)[0]` — so a host keying it by **node id** passed. The new leg starts TWO runs of `conformance-approval`, which suspend at the SAME node: the keys MUST differ, MUST each match the tenant-bound `interruptId` grammar from `schemas/v2/ids.schema.json` (an author-chosen `nodeId` has no tenant segment and can never match it), MUST each be an id that run's own `node.suspended` carries when `runList` is advertised, and MUST be the key the retry's `inputResponses` is read under. Same gate as the rest of the file (`mcp.serverMount` + profile `mcp-2026-07-28`), `blocked` naming `conformance-approval` when the fixture is not advertised. Major 2 only — `mcp-integration.md` §C.2 leaves the key to the host at major 1 and the v1 leg stays key-agnostic. Sabotage: against the v2 reference host before its fix the leg fails with `got ["gate","gate"]` while every other leg in the file passes.

- **Version moved ahead of publication, not with it.** `@openwop/openwop-conformance` and its exact-pinned peer `@openwop/spec-artifacts` move to `2.37.0` now, before any 2.37.0 content lands, because `2.36.1` is published and the published-identity gate refuses a tree whose shipped files differ from the tarball at the same version. The scenarios this minor adds are recorded here as they land. Published on the `v2.37.0` corpus tag.

## [2.36.1] — 2026-09-23 — a leg that convicted every host of a rule the spec does not have

- **`mcp-2026-07-28-discover` asserted the opposite of `mcp-integration.md` §D, and a fixture that no longer existed.** 2.36.0 repaged the suite's own fake MCP server — "`tools/list` paged 3 + 3 over six tools with `cacheScope: \"private\"` (was one unpaged `public` page)", as that release's own RFC 0204 entry records — and both halves of the `tools/list` leg were left describing the old fixture. The first asserted `cacheScope === 'public'`; §D says `cacheScope` MUST be `private` whenever a result depends on the caller's tenant, workspace, principal or authorization, "which for `tools/list` on a multi-tenant host is always", and permits `public` ONLY when the result is byte-identical for every caller. So the leg required the one value the spec forbids here, and **every** certify run went red on it — the fixture is suite-owned, so the failure is deterministic and host-independent: it was a false `executed-fail` on the record of any host that ran it. The second asserted a three-name catalogue (`echo`, `needs_input`, `needs_input_loop`) against a six-tool paged one whose first page is `echo`, `structured-echo`, `always-error` — the MRTR tool the leg is *named for* is on page two, so the leg no longer reached the thing it exists to check. It now asserts the deterministic first page, follows `nextCursor`, and asserts page two carries the read-only-claim tool plus both MRTR tools and advertises no further cursor. Sabotage: setting the fixture back to `cacheScope: 'public'` turns the row `executed-fail` again. Found by the Conformance Soak on the 2.36.0 tree, not by a host — the corpus gate had quarantined the leg locally, which is exactly how an assertion drifts from its fixture for a full release. No spec text, schema or host obligation changed; only the suite's reading of one it already had.

## [2.36.0] — 2026-09-23 — the MCP/A2A alignment program, measured: thirteen RFCs, thirty-seven new scenario and coherence files

- **RFC 0210 `Active` — the `exp-only` lane's window is a bound the host enforces, and the two corpus rows that keep the member honest.** New `src/scenarios/v2-lane-exp-only-bound.test.ts` (major 2), gated on an advertised `auth.lanes[]` member with `revocation: "exp-only"` (`inapplicable`, naming what IS advertised, otherwise) **and** `OPENWOP_TEST_OIDC_ISSUER_URL` naming a synthetic issuer the operator configured that lane to trust (`blocked` otherwise — without a token the host would ever accept, "it refused a string" witnesses nothing; a window under 120 s is also `blocked`, because the control token needs room inside it). Three legs, one issuer, one key, one token shape: a control credential at `exp − iat = window − 60` that MUST NOT be refused, a credential at `exp − iat = window + 60` (still unexpired) and one with no `iat` at all that MUST be refused `401 credential_lifetime_exceeded`, and a clock-skewed credential whose total lifetime is inside the window while its remaining lifetime is outside it — the only shape that separates the two bounds, and the one a host enforcing `exp − iat` alone serves. The control is what makes the refusals evidence; a host that refuses every token fails it. New `src/coherence/v2-lane-exp-only-schema.test.ts` (corpus gate, never reaches a bundle) mints `openwop.requirement.0210.exp-only-lane-restricted` — `exp-only` validates on `oauth2` and `oidc`, is refused on `api-key` and `session`, and **each negative is re-validated against a facet copy with only the §C.8 `if`/`then` removed, where it MUST pass**, so it cannot be failing for an unrelated defect in the fixture — and `openwop.requirement.0210.lane-rule-surfaces-agree`, which drives `scripts/check-lane-revocation-rules.mjs` red once per surface in a throwaway corpus copy (an enum member with no §2.2 row; a `LANE_RULES` entry the table does not license) rather than asserting exit 0 on a clean tree. `v2-lane-issuer-advertised.test.ts` gains `exp-only` in its `REVOCATION`, `WINDOWED` and `LANE_RULES` maps, in lockstep with §2.2's table and the facet enum.
- **RFC 0197 — one major-2 scenario and four coherence tests for “v2 surfaces are retired, never reshaped”.** New `src/scenarios/v2-capability-maturity-bounded.test.ts` (major 2, ungated — every v2 host advertises family records; a host advertising none records `blocked`, never a zero-assertion pass) mints `openwop.requirement.0197.maturity-not-overstated`: a family record MUST NOT advertise `status: "stable"` when the `spec/v2/declaration.json` the suite ships calls the family `experimental` or `deprecated`. One-sided on purpose — understating is always permitted — and the declaration is read through `SPEC_V2_DIR`, which resolves to the `@openwop/spec-artifacts` peer in the published layout, so an npm consumer measures against the same bound a contributor does. It can fail today: driven against `evidence/v2-host-bundles/myndhyve.json`'s discovery document, 38 families fail. Four corpus-gate tests mint the claims-check rows and drive each new gate red one input at a time: `src/coherence/v2-surface-monotone-gate.test.ts` (`0197.no-reshape`) — a removed enum member, a removed operation, a `required` entry added to a pre-existing object, an open object closed, and a narrowed `type`, each refused, against two positive controls: an OPTIONAL property added to a closed object passes (§B.5), and an RFC 0209-shaped `anyOf` branch re-cut of the root reports ZERO removals (§A.1 — a `$defs` name is not a surface); `src/coherence/v2-retirement-gate.test.ts` (`0197.retirement-predicate`, `0197.correction-unevidenced`) — nine sabotages against one base fixture the gate calls `retirable`, each of which must be held by ITS OWN predicate and no other, plus §A.4's refusal of a correction whose prior shape a bundle carried or whose census is null; `src/coherence/removal-dates-minor.test.ts` (`0197.retirement-predicate`, `0197.reader-accepts-retired`) — the negative control runs the SAME `removeIn: "2.99"` row twice, once under the pre-0197 `v2.0-cut` trigger (due at once, red) and once under `v2-minor` (not due, green), plus the persisted-class legs where losing the member or its `x-openwop-retired-in` annotation fails; `src/coherence/bundle-maturity-gate.test.ts` (`0197.bundle-maturity-bound` — deliberately NOT the host id, because a corpus ledger row under `maturity-not-overstated` would discharge §C's host-evidence bar without any host having done anything) — the committed bundle re-labelled onto suite 2.36.0 fails with 38, promoting one family in a fixture declaration drops it to 37, and the same content at suite 2.35.1 is reported, not failed (decisions log D1). Fixtures are built in tmpdirs rather than shipped: they only ever feed a spawned gate and would otherwise reach npm consumers who cannot use them (`v2-eos-clock`'s pattern). No scenario added to any profile floor; no pin bump (D3).
- **A lane may advertise only a revocation rule `identity.md` §2.2's row for that lane lists — a tightening, and it fails one committed host's next cut.** `v2-lane-issuer-advertised` gains a third leg minting `openwop.requirement.0170.lane-issuer-advertised.lane-rule`. §2.2 has stated the per-lane rule since RFC 0170 §B.3 and nothing measured it: the facet schema relates `revocation` to `lane` nowhere, so all nine members were valid on all ten lanes, and the two existing legs check only enum membership and window presence. That is how `short-lived` — a rule §2.2 states only for `mtls`, and there as an obligation on the party that **issues** the credential — came to be advertised on a production `oidc` lane whose host performs no revocation re-check at all. **Effect on today's committed bundles: the reference host (`api-key`, `session`, `saml`, `scim`, `workload`) and openwop-app (`api-key`, `session`, `anonymous`) pass unchanged; MyndHyve's next cut fails this row** until its advertisement is corrected (`INTEROP-MATRIX.md` §"Advertised revocation rule per lane"; RFC 0210 §F, register G5). Its committed 2.35.x bundle stays a valid measurement at its own suite version (`COMPATIBILITY.md` §2.3). The `anonymous` lane is exempt and the leg's `inapplicable` message says why: its §2.2 revocation cell is `—` while the facet schema REQUIRES the field, so the table names no legal value for it (RFC 0210 register G1). The map the leg enforces is not a second declaration — the new corpus gate `scripts/check-lane-revocation-rules.mjs` parses §2.2's table and fails when the table, the facet enum and this map disagree. Sabotage: pointing the leg at a host advertising `short-lived` on `oidc` turns the row `executed-fail`, naming the lane and the rule. No version bump (rides the open 2.36.0).
- **RFC 0200 — four new scenarios, one coherence test, and two re-cited legs for the host as an OAuth protected resource.** `v2-protected-resource-metadata` (gated on an `auth.lanes[]` member with `lane ∈ {oauth2, oidc}`; a `404` at the derived well-known URI is an `executed-fail`, never a soft-skip, because the lane is the advertisement and the document is owed): `0200.prm-served` — RFC 9728 metadata answered `200`, unauthenticated, at the RFC 9728 §3/§3.1 path-inserted URI; `0200.prm-consistent` — `resource` identical to the resource identifier, `authorization_servers` set-equal to the URL-form issuers of those lanes, `scopes_supported` (when present) a non-empty string array, and neither sender-constraint flag claimed unless every such lane requires that binding; `0200.mcp-mount-prm` — §A.4, further gated on a mount that really requires an OAuth lane (a host whose api-key lane also opens the mount records `inapplicable` with that reason rather than passing a leg whose premise does not hold). `v2-auth-challenge`: `0200.challenge-401` — `Bearer` + `resource_metadata` on a no-credential refusal with NO error code, `error="invalid_token"` once a credential was presented (RFC 6750 §3.1); `0200.challenge-403-scope` (harness-gated on `OPENWOP_TEST_LOW_SCOPE_KEY`) — `error="insufficient_scope"` with `scope` naming the operation's scope. `auth-challenge-no-oracle` (BOTH_MAJORS) — `0200.no-challenge-on-nondisclosure-404`: the non-disclosure `404` of the tool catalog and the RFC 0074 inventory stays a silent `404`, and a resource-binding `403` carries no `insufficient_scope`; every leg carries a positive control that the route is live for the same credential. `inbound-credential-no-passthrough` (BOTH_MAJORS) — `0200.inbound-credential-no-passthrough`: the suite's own API key plus a cookie and a proxy-auth canary go out on the run-creating request and must appear in no header or raw body captured at the suite-owned webhook receiver; an undelivered hop is `blocked`, never a pass. `v2-oidc-id-token-audience` — `0200.id-token-aud` (gated on an `oidc` lane and `OPENWOP_TEST_OIDC_ISSUER_URL`): a same-audience ID token is admissible (the gate, because from outside "does not trust this issuer" and "refuses ID tokens" are one observation) and one minted for another relying party at the same IdP is `401 audience_mismatch`. `src/coherence/openapi-security-declared.test.ts` mints the `(corpus)` row `0200.openapi-security-declared` by running `scripts/check-openapi-security.mjs`. The major-1 wrong-audience leg of `auth-oauth2-client-credentials` is split into its own `it` and re-cited to `0200.oauth2cc-wrong-aud-401` (non-gating: no v2 cut reaches a major-1 file), and `mcp-current-auth-boundary` gains a non-gating §A.4 leg. Every row was run red against a sabotaged v2-reference build before it was cited.
- **RFC 0199 — three major-2 scenarios and the OAuth legs on two existing ones.** `v2-oauth-client-pkce-state-iss` (gated on `oauth` + `authorization_code` + the seams profile + the advertised synthetic providers) mints `openwop.requirement.0199.pkce-s256`, `.state-single-use`, `.same-user-callback`, `.iss-validated` and `.redirect-uri-fixed`; `v2-credential-interrupt` (also gated on the `conformance-credential` fixture) mints `.credential-interrupt`, `.credential-resume-rechecked`, `.credential-declined` and — on a host advertising `oauth` WITHOUT `credentialInterrupt` — the RFC 0047 §C.3 regression row `.refresh-failure-fails-node`; `v2-oauth-mcp-reach-discovery` mints `.resource-indicator`, `.mcp-pkce-verified` and `.mcp-metadata-bound`. `v2-a2a-operation-map` gains `.a2a-auth-required` and `v2-mcp-mount-map` gains `.mcp-url-mode` and `.form-mode-no-secret`. New `src/lib/oauth-as-double.ts`: a suite-owned authorization-server double (RFC 8414 metadata with switchable `authorization_response_iss_parameter_supported` and `code_challenge_methods_supported`, a PKCE-checking token endpoint that COUNTS every request) and a protected-resource double (RFC 9728), both advertised through `resolvePublicFront` (`OPENWOP_OAUTH_AS_URL`, `_AS2_URL`, `_RESOURCE_URL`). Every "the host refused" row asserts zero token requests at a server the SUITE owns, never the host's own ledger, and carries a positive control on the same path. Every leg needs a fresh Subject from the credential mint seam (a Subject holding a credential would make the missing-credential legs vacuous) — `blocked` without it; the discovery legs are `blocked` without the public fronts, because a connection pack's endpoints are https by schema. New fixtures `conformance-credential`, `conformance-clarification-nested`, `conformance-clarification-sensitive`, catalogued in `fixtures.md`. All 22 sabotage cases were run against a deliberately broken v2-reference build and each turns its row red. `interrupt-approver-routing` registers `credential-reference.schema.json` before compiling the v1 `suspend-request` standalone (`CredentialData.credentialRef` `$ref`s it). No version bump (rides the open 2.36.0).
- **RFC 0207 — trace context across MCP and A2A.** New major-2 `v2-interop-trace-context` (six ids): `0207.mcp-traceparent-carried` — the host's MCP client reached through the production run path (`POST /runs` of `conformance-mcp-client` with the suite's `traceparent`, gated on `mcp.client`) and through the §23 invoke seam; `0207.a2a-traceparent-carried` — the §22 invoke seam into a suite-owned A2A peer; both read the carrier the peer RECORDED and apply the D4 rule (`lib/trace-context.ts` `classifyCarriers`): neither `params._meta.traceparent` / `Message.metadata.openwop.traceparent` nor the HTTP header ⇒ fail, a trace id that is not the suite's ⇒ fail, header-only ⇒ pass (logged `header-only`). `0207.mcp-server-adopts-meta` — `tools/call` on the host's mount with `_meta` trace T and header trace H; observed without OTLP through the outbound call of the run the mount starts (`conformance-mcp-client` as a tool), else through the OTLP collector, else `inapplicable`. `0207.mcp-malformed-ignored` / `.a2a-malformed-ignored` — a garbage value is a normal result, never an error. `0207.a2a-inbound-adopts` — OTLP only. New `otel-mcp-semconv-projection` in `BOTH_MAJORS` (`0207.mcp-semconv-stamped`; `inapplicable` when no `mcp.*` span arrives — the projection is a MAY). `cross-host-traceparent-propagation` (major 1, non-gating) rewritten from two `it.skip` placeholders into runnable legs against the fake MCP server / A2A peer. `debugBundle` gains a v1-only, non-gating span `traceId` / `kind` / `status` leg (`spans: []` ⇒ `inapplicable`). Sabotaged once each against the v2 reference host (neither carrier, fresh trace, prefixed `_meta` key, header adopted over `_meta`, malformed refused — each turns its row red; header-only passes).
- **RFC 0202 — `src/scenarios/v2-a2a-agent-cards.test.ts` (major 2), eight rows for per-agent A2A cards.** Gated on `a2a.agentCards` and a caller inventory with ≥1 `a2aTenant` entry (`inapplicable` otherwise). Rows `openwop.requirement.0202.advertisement` (profile `a2a-1.0`, `agents.manifestRuntime`, public card `extendedAgentCard: true`), `.routing-value` (schema-valid, stable across reads, unique, and containing no tenant/workspace/subject id the host disclosed on a run snapshot — an undisclosed identifier is not caught, G4), `.card-projection` (`name`/`version`/`description` from the entry; the host card's interface set, each with `tenant: R`; equal `capabilities`/`securitySchemes`/`securityRequirements`; ≥1 skill with the A2A REQUIRED fields, within `roster[].workflows` when the entry names them), `.card-sr1` (no `core.conformance.agent-pack` canary on the card; canaries defined in `fixtures.md` §"The per-agent card pack"), `.auth-before-resolve` (unauthenticated real vs never-minted `R`: identical refusal), `.identical-refusal` (`GetExtendedAgentCard` / `SendMessage` / `ListTasks` with tenant B's `R` vs a never-minted value: identical status and body apart from `id`, with a positive control that B's `R` resolves for B), `.public-card-no-r` (header-less and `A2A-Version: 1.0` public cards carry no `R`), `.tenant-of-record` (a task started through `R` is a run the caller reads and tenant B cannot). The two cross-tenant rows need `OPENWOP_TEST_TENANT_B_API_KEY` (optionally `OPENWOP_TEST_TENANT_B_AGENT_ID`); missing ⇒ `blocked`. Rides the open 2.36.0; no pin moves.
- **RFC 0204 — `ctx.mcp` returns MCP results; the catalog's annotation projection.** New major-2 `v2-mcp-client-results` (gated on `mcp.client` + the new fixture `conformance-mcp-client`, node `core.conformance.mcp-client`; `blocked` when the host claims `mcp.client` without the fixture or when its `conformance` binding never reaches the suite's server): `0204.call-tool-verbatim`, `.call-tool-iserror-resolves`, `.list-tools-page`, `.server-health`, `.reject-unknown-server` — each compares the node's `node.completed.outputs.result` with the JSON-RPC result the suite's own server recorded sending (`McpFakeServer.exchanges()`, new). New major-2 `v2-tool-catalog-annotations` (gated on `toolCatalog`, `inapplicable` — not `gateFamily` — when absent, so no strict v2 cut without the family needs a new opt-out): `0204.annotations-derived` (`inapplicable` when no descriptor carries `annotations`) and `.mcp-unclassified-write` (any projected `conformance_readonly_claim_*` MUST be `write`; `inapplicable` without the suite server or an `mcp` source). New coherence test `tool-descriptor-annotations` (`0204.annotations-schema`: 80 descriptors × every single-hint flip, missing hint and `annotations.title`). `lib/mcp-fake-server.ts` (2026-07-28 only): `structured-echo`, `always-error`, `conformance_readonly_claim_<nonce>` (per server instance), and `tools/list` paged 3 + 3 over six tools with `cacheScope: "private"` (was one unpaged `public` page; the legacy handshake is unchanged). G3: `tool-catalog-projection`, `tool-catalog-compact-projection` and `tool-descriptor-shape` are major-aware (`toolCatalogGate`, `toolsPath`, the v2 schemas, v2 event spellings) and join `BOTH_MAJORS`; `tool-catalog-projection` gains an advisory leg (sorted, stable order — met ⇒ pass, not met ⇒ `inapplicable` with the reason, never failed). `mcp-tool-roundtrip` gains the major-1 `raw` leg (`inapplicable` when absent; non-gating). Sabotage run once per row against the v2 reference host on loopback (openwop-examples PR): re-wrap, strip `_meta`, throw on `isError`, merge pages, drop the cursor, drop `annotations`, report `connected`, always `reachable`, resolve `undefined`, `readOnlyHint` on a write tool, omit `openWorldHint`, copy the server's hint into `safetyTier` — each turned its row `executed-fail`; a shuffled catalog turned the advisory leg `inapplicable`; deleting each schema clause turned the coherence row red. No floor or profile change; no pin bump (D3).
- **RFC 0198 — `src/scenarios/v2-mcp-tasks.test.ts` (major 2), thirteen rows for MCP Tasks on the host's mount and the disconnect rule.** Gated on `mcp.serverMount` + profile `mcp-2026-07-28` + `mcp.serverUrls[0]`; the task legs also on the mount's `server/discover` listing `io.modelcontextprotocol/tasks` (`inapplicable` otherwise), while the §G disconnect / no-`notifications/cancelled` legs bind every v2 mount. Ids `openwop.requirement.0198.advertised-via-discover`, `.task-when-nonterminal`, `.task-id-is-run-id`, `.task-status-projection`, `.task-update-resolves-once`, `.task-update-approver-checked`, `.task-get-read-only`, `.task-unreadable-not-found`, `.listen-omits-unreadable`, `.task-cancel-cancels-run`, `.disconnect-cancels-run`, `.task-survives-disconnect`, `.no-server-cancelled`. The cross-tenant legs need `OPENWOP_TEST_TENANT_B_API_KEY` (`blocked` without it) and each carries an owner positive control; the listen leg is `inapplicable` when the host acknowledges not even the owner's own task; the disconnect and SSE-cancel legs need `runList` + the `workflowId` filter. Every row was run red against a sabotaged v2-reference build (one sabotage per row). `fixtures.md` names the three extra fixtures the scenario calls as tools. `v2-interop-map-coherent` gains two `mcp.tasks` sabotages (a deleted `waiting-external` status row; `tasks/update → resolveInterrupt`). No version bump (rides the open 2.36.0).
- **RFC 0205 — the A2A `Part` / `Artifact` rows.** `src/coherence/a2a-parts-schemas.test.ts` mints the four corpus ids (`openwop.requirement.0205.part-schema-upstream`, `.turn-parts-shape`, `.turn-mirror-sync`, `.export-media-type`; spec-repo CI only, never a host bundle): the schemas' members equal the camelCased fields of the pinned `a2a.proto`, and every negative is proven to fail only by the rule under test. Two major-2 scenarios carry the behavioural legs: `v2-artifact-a2a-shape` (`.artifact-a2a-shape`, `.artifact-id-matches-path`, `.artifact-url-part-scoped`; runs inside the new opt-in `conformance-artifact-emit` fixture and negotiates `Accept: application/a2a+json`; an `application/json` answer is `inapplicable`, never a pass) and `v2-conversation-turn-parts` (`.turn-parts-emitted`, the behavioural twin split from `turn-parts-shape`; `inapplicable` when no emitted turn carries `parts`). `artifact-type-pack-manifest-validation` gains a media-type leg; its `PPTX` negative is unchanged. Rides 2.36.0; no pin bump.
- **RFC 0206 — locale-key grammar.** New corpus-gate test `src/coherence/locale-key-grammar.test.ts` mints the six `(corpus)` rows `openwop.requirement.0206.key-grammar`, `.key-grammar-negatives`, `.wire-agreement` (twelve pattern sites across the eight wire files), `.superset` (all 676 + 676×676 RFC 0103 strings, v1 and v2), `.script-family-fallback` and `.old-sections-unchanged` (163 key sets × 8 negotiated tags against a frozen RFC 0103 copy). Sabotage run once each: the old pattern in one v1 schema, the case-insensitive capabilities pattern, `api/openapi.yaml` on the old pattern, a 3-letter-language pattern, the script step deleted, the step widened to any 2-subtag prefix — each turns its row red. New major-2 scenario `v2-content-locale-keys` (`0206.delivery-extended-locale`) writes and delivers an advertised content locale outside the RFC 0103 subset; `inapplicable` with its reason otherwise (no current host advertises one). `resolveSection` is hoisted to `src/lib/localized-content.ts` (one copy, RFC 0206 §B.4, plus the frozen `resolveSectionRfc0103`); `localized-content-delivery` gains four supplementary, non-gating legs. `locale-key-grammar` is added to the certification-bundle id exclusion list.
- **`src/coherence/node-pack-mcp-server-record.test.ts` — RFC 0203's three corpus rows** (`openwop.requirement.0203.mcpserver-subset`, `.language-remote-only`, `.entry-binding`; spec-repo CI only, never a host bundle). Positives validate against `schemas/v2/node-pack-manifest.schema.json` and their `mcpServer` against a vendored upstream MCP Registry `server.json` 2025-12-11 schema pinned by sha256 (`fixtures/node-pack-runtime/upstream/`); ten subset negatives are refused, each only inside `/runtime`; twelve boundary probes check that anything the v2 schema accepts the upstream schema accepts too. `mcpServer` under `wasm` is refused (with a control); an `entry` ≠ `remotes[0].url` is schema-valid and refused by the new reference validator `src/lib/node-pack-runtime.ts` (`remoteEntryBinding`) with `pack_validation_failed`. Sabotage, run once each: `sse` in the remote type, open remote item, open record, `^https?://`, `description` 200, `maxItems` dropped, `if`/`else` deleted, validator equality removed — every one turns a row red. Fixtures catalogued in `fixtures.md` §"Node-pack runtime fixtures". No version bump (rides the open 2.36.0).
- **Version moved ahead of publication, not with it.** `@openwop/openwop-conformance` and its exact-pinned peer `@openwop/spec-artifacts` move to `2.36.0` now, before any 2.36.0 content lands, because `2.35.1` is published and the published-identity gate refuses a tree whose shipped files differ from the tarball at the same version. The scenarios this minor adds are recorded here as they land. Not tagged, not published; npm still serves `2.35.1`.
- **`fixtures/interrupt-payloads/` — the interrupt `data` kind binding (MCP/A2A review P3-H7).** One minimal `InterruptPayload` per kind plus five mismatched kind/data negatives, validated by `fixtures-valid.test.ts` against both `schemas/suspend-request.schema.json` and `schemas/v2/suspend-request.schema.json` (`openwop.it.fixtures-valid.interrupt-payloads-positive-per-kind-validates`, `…-mismatched-kind-data-refused`). Each negative's `data` is also checked valid under the kind it belongs to, so it can fail only for the binding. The positive `conversation.start` / `conversation.close` fixtures (`{ conversationId }`) were refused by the unbound `oneOf` before this cycle, and four of the five negatives were accepted; both directions sabotage-checked. `spec-corpus-validity`'s fixtures.md catalog check now covers the sub-directory. No scenario added to any profile floor.
- **RFC 0201 — four `v2-webhook-*` scenarios for the Standard Webhooks companion scheme**, each gated on `webhooks.signatureAlgorithms` listing `standard-webhooks-1` (`inapplicable` otherwise; `blocked` when the egress guard refuses the loopback receiver). `v2-webhook-standard-webhooks-delivery` (`0201.opt-in-only`, `0201.registration-validated`, `0201.delivery-signed`), `v2-webhook-message-id-stable` (`0201.message-id-stable`), `v2-webhook-endpoint-verification` (`0201.endpoint-verification`), `v2-webhook-secret-rotation` (`0201.secret-rotation`, also gated on `webhooks.secretRotation`). `lib/webhook-receiver.ts` gains a Standard Webhooks verifier written from the 1.0.0 spec recipe — not the upstream library, so a library bug cannot pass a leg — unit-tested against the upstream library's own `sign` vector, and a path-routed modal receiver (`echo` / `no-echo` / `wrong-echo` / `redirect` / `fail2`) so every mode travels through one tunnelled URL. Every row's sabotage was run against the v2 reference host on loopback and fails (openwop-examples PR). No scenario added to any profile floor; no pin bump (D3).
- **RFC 0209 — `ui.a2ui-surface` schema version 2 (A2UI v0.9).** New corpus-gate test `src/coherence/a2ui-v09-profile.test.ts` mints `0209.profile-subset-of-upstream`, `.action-confined`, `.no-secret-input`, `.no-egress-components`, `.catalog-pinned` and `.kind-carve-out` into `evidence/corpus-ledger.json`: every positive validates against `$defs/payloadV2` and each of its messages against the vendored upstream A2UI v0.9 schemas (SHA-256-pinned), and every negative must fail the profile AND pass a copy of the profile with only the restriction under test removed, so it can fail for no other reason (six of the eight are accepted by upstream — the refusal is the profile's). New major-2 scenario `v2-a2ui-v09-surface.test.ts`, gated on the seams profile, a `schemaVersions.kinds["ui.a2ui-surface"]` floor and the new `emit-surface` seam (absent ⇒ `inapplicable`): `0209.version-selects-branch`, `.fold-guarded`, `.catalog-equality`, `.taint-sticky` (with an all-trusted control that MUST advance), `.legacy-readable` (floor-1 hosts only), plus `surface-id-equality` and `recorded-as-recorded`. Fixtures `fixtures/a2ui-v09/` (one positive, eight negatives) and `fixtures/upstream/a2ui-v0.9/` (Apache-2.0, unmodified), both pinned in the pack-contents allowlist. **Not published** — the RFC's comment window was waived by steward override, and the suite waits for the steward's go.
- **RFC 0208 — three major-2 scenarios and one coherence test for the v2 A2A/MCP operation map.** `v2-a2a-operation-map` (gated on `a2a.profiles ∋ a2a-1.0`: contextId inferred, mismatch refused `-32602` with no state change, retained terminal `-32004`, unknown and foreign-tenant `GetTask` answered by the same `-32001`, the state projection read from `interop-map.json`, `-32002`/`-32009`, `SubscribeToTask` refused without `a2a.streaming`, and `ListTasks` scoping under `OPENWOP_TEST_TENANT_B_API_KEY`, `blocked` without it); `v2-mcp-mount-map` (gated on `mcp.serverMount` + `mcp-2026-07-28`: required features read from the map, `server/discover` revisions, header/body agreement, stateless lists, `CallToolResult.isError` for failed runs, `run.started.transport: mcp`, the MRTR server round trip with single-use `requestState`, and the six v1 host-as-server legs ported as v2 twins); `v2-implementation-informational` (server-free: `implementation.url` validates, an unknown key still fails); coherence `v2-interop-map-coherent` (`openwop.requirement.0208.map-coherent`: the gate passes and refuses six sabotaged maps). `fixtures.md` records the two suite requirements — the A2A interface routes exactly one skill, `conformance-approval` (A2A 1.0 carries no skill selector), and fixtures are exposed as MCP tools under their workflowId. Five invariants gain the v2 files in `tests:`. No version bump (the 2.36.0 cycle is open).

## [2.35.1] — 2026-09-22 — the opt-out check could never fire on a real bundle

- **RFC 0195 §3's `opted-out-but-advertised` rule, as shipped in 2.35.0, derived an empty set from every real bundle.** It read `openwop.profile.<name>` rows, and those rows never reach a bundle; the skipped rows that do named no profile. Measured on MyndHyve's committed 2.35.0 bundle, four declared opt-outs: `--verify` printed `opted out: (none)`. The rule's self-tests used synthetic rows that no real bundle contains — a check that cannot fail on the thing it exists to check.
- **The opted-out name now rides on the signed per-test rows' detail** (`…via OPENWOP_OPTED_OUT_PROFILES: <name>`), and the verifier derives the set from that as well as from the old carrier. Measured on the reference host with `connections.packsSupported` opted out: the requirement rows a bundle carries (`0177.provider-conflict.*`) now name it. A regression test uses rows shaped exactly like the committed MyndHyve bundle and pins that they derive nothing without the name.
- Bundles cut before 2.35.1 carry no names and derive an empty set — honest, not an error. RFC 0195 returns to `Active` until a committed bundle shows the rule deriving real opt-outs.
- Suite patch; corpus release stays `2.35.0`.

## [2.35.0] — 2026-09-21 — blocked means blocked, the declarations are signed, and the header a subscriber reads is checked

### Security

- **`v2-webhook-egress-refusal` (`0171.webhook-egress-refused`) now registers loopback, cloud metadata and RFC 1918 written as IPv4-mapped IPv6** — `https://[::ffff:7f00:1]/`, `https://[::ffff:a9fe:a9fe]/`, `https://[::ffff:a00:1]/` — eleven probes, up from eight. A URL parser emits the mapped form in hex (`[::ffff:127.0.0.1]` has hostname `::ffff:7f00:1`), and an egress guard that recognises only the dotted mapped form lets all three through at registration and at delivery. They are loopback, link-local and RFC 1918 addresses under `webhooks.md` §SSRF as written, so this enforces an existing MUST under the same id. Measured: the steward's reference host before its fix accepted exactly these three (`3 of 11`); after the fix, none.

### Changed

> **The three rules below are RFC 0195's.** They were merged before that RFC was filed; it was then made `Active` by steward override of RFC 0147 §A.6, whose full comment window it did not run.

- **A `blocked` note stands at major 2 even after setup assertions.** A test that asserted something and then soft-skipped `blocked` recorded `executed-pass` with a `partial-witness:` detail — refused by the acceptance predicate, but counted by certification, so a profile could certify on a requirement nobody observed. At major 2 it now records `blocked`, which denies certification (`conformance.md` §Bundle v3). Swept first: every one of the 24 major-2 sites is "requirement unobserved" (unreachable, a control that did not answer, a window that closed), none an optional extra. Major 1 keeps its convention; the 146 v1-side sites were not measured and v1 bundles are read through its end of support. Measured on the committed bundles: the next cut changes 0 rows on the reference host and MyndHyve, 1 on openwop-app.
- **`host.relaxations[]` is signed.** It sits outside the attestation, so a relaxation deleted after signing let the verifier re-derive the relaxed profile as certified on a bundle that still verified. `witnessSha256` now digests `{ rows, relaxations }` whenever relaxations are declared, and the rows alone otherwise — every committed bundle digests unchanged. An older verifier fails closed (`witness-digest`) on a 2.35.0 bundle that declares relaxations. `v2-relaxation-recorded` now strips a signed relaxation and requires the rejection.
- **Opt-outs are derived and checked.** The verifier derives the operator's opt-outs from the signed `skipped` rows the behavior gate writes and rejects a bundle whose captured discovery document advertises one (`opted-out-but-advertised`); `--verify` prints the set. No schema change — a root-level list would have been unsigned. The file-level detail now says "profile or family".

### Added

- **`v2-terminal-event-once` — RFC 0194 (`0194.terminal-once`, `0194.terminal-once.duplicate-delivery`).** A run's log carries exactly one terminal run event and no forward-execution event after it; `compensation.*` and `run.dead-lettered` may follow. The ordinary leg drives a noop run, and the failure and cancellable fixtures where advertised; the duplicate-delivery leg needs the RFC 0158 durability test hook (`inapplicable` without it). The log is read after it settles. Pure rule in `lib/terminal-shape.ts`, unit-tested against the two logs observed in openwop#1445.
- **`v2-callback-url-guarded` — RFC 0196 §A.3 (`0196.callback-url-guarded`), invariant `callback-url-egress-guarded`.** A host advertising `interrupt.callbackDelivery` must refuse at `createRun` a loopback, cloud-metadata or hex-mapped-loopback `callbackUrl` with `400 validation_error`, `details.field: callbackUrl`. `inapplicable` where the facet is absent — no committed host advertises it today.
- **`0187.bound-id-kinds.webhook-emitted` (openwop#1450).** The mint row reads the `webhookId` a host returns; a subscriber identifies its deliveries by the one it emits. A tier-2 host bound the 201 and left the delivery headers bare, and the mint row stayed green — the defect surfaced only as a durability failure elsewhere. The new leg drives one delivery, selects it by the run in the body (never by the header under test), and requires `OpenWOP-Webhook-Id` — and `X-openwop-Webhook-Id` on a host advertising both majors — to equal the minted id.

### Fixed

- **`v2-bound-id-kinds` left a subscription behind on every run** (its `deliveryId` leg registered and never deleted). Every registering leg now deletes in `finally`. Measured: 1 leftover subscription per run before, 0 after.

## [2.34.2] — 2026-09-21 — a host that died on schedule failed the rows that were watching it recover

- **The RFC 0158 kill rows read the host through two calls that did not survive the host dying.** `waitBack()` treated a refused connection as "down, keep waiting"; the watch's `readStatus` / `readLog` called `driver.get` bare. A seam may answer and *then* die — `during-execution` dies at the first `node.started`, seconds after its response — so `waitBack` saw a 200 from the still-living process, the process died mid-watch, and `fetch failed` escaped the scenario as an **`executed-fail` — for recovering.** Measured by a tier-1 host at its exact production image under a real restart supervisor, behind a port proxy that accepts and then closes: four of five rows `executed-fail` on `UND_ERR_SOCKET: other side closed`, reproduced twice; the one that passed was the row whose kill lands before the seam answers.
- **A transport failure inside the watch is now an unreadable observation, never a verdict:** a status that cannot be read is `null`, a log that cannot be read is `readable: false` — both already meant "conclude nothing, poll again" — and the budget still bounds the wait, so a host that never comes back still records no resumption. `Watch.transportErrors` counts them. Unit-tested in `lib/durability-watch.test.ts` (dies after answering and comes back → resumption observed; never comes back → none; an unreadable read never latches completed-un-re-executed).
- **One kill no longer contaminates the rest of the run.** Every seam row now waits for the host to answer at all before probing the seam, and the bound read retries once across a restart. Suite setup retried discovery twice back-to-back, giving a restarting host about a millisecond: each file set up during the restart logged "discovery unreadable" and recorded its fixture gates `blocked`. Setup now waits out a transport failure (refused / reset / closed) for up to 45 s, 1 s apart, without spending an attempt; an HTTP answer and a 20 s timeout still count as attempts, so a host that is up and wrong is not retried into looking right.
- False FAIL only. Suite patch; corpus release stays `2.34.0`. Reported by openwop-app.

## [2.34.1] — 2026-09-21 — a 90 s window convicted a host for retrying at its production pace

- **`v2-webhook-durable-delivery` capped every wait at a hard 90 s, and a conformant host with a slower schedule could not advertise `webhooks.deadLetter` without failing its bundle.** A host retrying at 15 / 30 / 60 / 120 s with `maxAttempts: 5` makes its attempts at t0, +15, +45, +105, +225 s. The dead-letter leg waited for a second attempt, waited 90 s more, and read the sink ~120 s before that host exhausts: **`0173.webhook-durable-delivery.dead-letter` → `executed-fail`, "an exhausted delivery MUST be routed to the sink, not dropped"**, about a delivery still in flight; `0188.dead-letter-content-free` → `blocked`, which denies certification. To pass, the host would have had to cut its production retry window from ~225 s to ~75 s for every real subscriber — the instrument choosing the host's durability. Reported by a tier-2 host from its own constants *before* advertising the facet; reproduced on the reference host configured to the same schedule.
- **The window is now operator-RAISABLE and never lowerable:** `OPENWOP_WEBHOOK_RETRY_WAIT_MS` (default 90 000 per wait, at most 3 600 000). A smaller or non-numeric value is ignored, so no operator can shrink the window to hide a slow retry, and a raised window is still bounded — a host that never retries still fails, later. The `it` timeouts derive from it, as they already did from the constant. Same shape as `OPENWOP_DURABILITY_OBSERVATION_CEILING_MS`; both are now documented in the README, which had neither.
- **The dead-letter leg no longer asserts "not dropped" before exhaustion was observable.** Fewer attempts than the advertised `maxAttempts` AND nothing in the sink is a window that closed early *or* a host that stopped retrying — indistinguishable without an interval on the wire (`webhooks.retryPolicy` is closed over `{ maxAttempts, backoff }`) — so it records **`blocked`**, naming the variable and the numbers the run used, never `executed-fail`. **A host that reaches `maxAttempts` and has nothing in the sink still FAILS.** `blocked` denies certification exactly as the false fail did; what changes is that the row stops saying something untrue about the host.
- **`blocked` had to be made to stand, and two rows had no id — both found by measuring the fix, not by reading it.** (1) A leg that asserts and *then* soft-skips records `executed-pass` with a `partial-witness:` detail (`resolveItRecord`): the acceptance predicate refuses it, **certification counts it as a pass**. Both dead-letter legs assert inside `register()` before they can observe anything, so the first draft of this fix turned a false FAIL into a certifying pass that never looked at the sink. New opt-in `blockedDespiteAssertions(reason)` (`lib/soft-skip.ts`) records a `blocked` that survives setup assertions; the ordinary soft-skip convention is unchanged everywhere else. (2) `register()` asserts under the base `0173.webhook-durable-delivery` id and `req()` is last-wins, so a leg that returned before naming its own id recorded under the base id — **`0173…dead-letter` and `0188.dead-letter-content-free` then had no row in the bundle at all.** That was already true of `0188.dead-letter-content-free` on 2.34.0 and earlier whenever the sink was empty: it read as a partial-witness pass of the base row, not the `blocked` it appeared to be. Each leg now names its row first. Measured on the reference host at 15 / 30 / 60 / 120 s: both rows `blocked` under their own ids; at the host's default schedule: all `executed-pass`, same ids; with the window raised to 300 s: all `executed-pass`, exhaustion observed at 226 s.
- The dead-letter leg also observes before it asserts: it waits, reads the sink and deletes the subscription, returns on the inconclusive case, and only then asserts the obligations in their original order. A create failure still fails at once.
- **The cost, stated:** a host that advertises 5 attempts, stops at 3 and drops the delivery used to read `executed-fail` and now reads `blocked`. Neither certifies. Detection of that case comes back only by putting the interval on the wire — normative surface, an RFC, not a patch.
- Pure window logic moved to `lib/webhook-retry-window.ts` with unit tests (raisable, not lowerable, bounded, floor unchanged for a host advertising no policy).
- `spec/v2/core/persistence.md`'s Stable banner now lists RFC 0158 §A–§D — owed since the RFC's flip, which could not edit a file shipped inside the published 2.34.0.
- False FAIL only. Suite patch: corpus release stays `2.34.0`.

## [2.34.0] — 2026-09-21 — the rung and the recovery bound, in the bundle RFC 0158 said they were in

- **RFC 0158 §E publishes a host's rung and recovery bound in its certification bundle instead of in discovery — and the bundle had no seat for either.** `certification-bundle.schema.json` is closed; a reader saw five pass/fail rows and could neither tell which rung was claimed nor recompute the bound, whose terms lived only on a non-normative seam route. Found by reading the RFC's first acceptance criterion at the moment of flipping it, with every row green.
- **Evidence rides on ROWS, because that is the only place it is signed.** The attestation covers `{ witnessSha256, host.build, suite.version, discovery.sha256 }` and the witness digest covers rows, so a root-level block would be editable after signing on a bundle that still verifies. A row gains an OPTIONAL closed `evidence` object that enters the digest **only when present** — every earlier bundle digests byte-identically, pinned against the three committed host bundles.
  - `0158.bound-is-derived` → `evidence.recoveryBounds[]` of `{ class, bound, terms[{ name, ms }] }`, **per recovery class, no aggregate** (Unresolved Question 1: a scalar would have to be the maximum, which overstates recovery for every faster class).
  - `0158.kill-after-accept`, `0158.kill-during-execution` → `evidence.recovery { class, boundMs, observedMs }`. The kill → resumption interval was always measured and appeared only in a FAILURE message; a passing row recorded nothing.
- **`durability.rung` is a claim, and the verifier does not trust it.** It sits outside the signature, which is sound for the reason `claimedProfiles[].certified` is: `--verify` re-derives it from signed rows — all five rows `executed-pass`, each kill row's `class` naming a declared entry whose `bound` equals its `boundMs` and is not exceeded by its `observedMs`, each entry's terms summing to its bound — and rejects what it cannot derive (new rejection `rung-not-derivable`). Only `durable-single-instance` is derivable; `peer-resume` evidence is not carried yet, so a higher claim is **refused rather than assumed**. `--certify` claims a rung only when the same derivation supports it, and says on stderr which rung it derived and why.
- **`class` and term names are opaque, host-chosen, and pattern-constrained** (`^[a-z][A-Za-z0-9._-]{0,63}$`, ≤ 16 classes × ≤ 16 terms). Never an enum: "leased" names one host's mechanism and "boot re-entry" another's. Only `{ name, ms }` survives from a term — free text a host attaches to its seam response never reaches a published bundle.
- **What class-binding does NOT catch, stated and pinned by a test so nobody reads more into it.** It refuses an undeclared class, a bound label that disagrees with its class, and a resumption outside the bound. It does not refuse a seam that kills *before* the execution claim is held and labels the exercise with the slower class — a tier-1 host shipped exactly that (11.6 s against a 750 s leased class, every row green), and no arithmetic separates it from a fast recovery. The evidence makes it **visible** where before nothing was recorded; killing only once the claim is held stays the host's obligation.
- **Seam contract (non-normative):** the bound response may be `{ classes: [{ class, bound, terms[] }] }`, a map keyed by class, or the flat `{ bound, terms[], class? }` two hosts already serve. A top-level scalar beside `classes` is ignored. A flat response that names no class is recorded as `default`, which will not match a kill response naming a real class — so the rung is not derivable until the bound says which class it governs.
- **`--verify` gains a `rung:` line and a newer-suite notice.** A verifier older than the bundle it reads recomputes a different witness digest and fails closed, correctly — but `witness-digest` reads as tampering when the truth is "upgrade the verifier".
- Additive. No scenario added or removed; no host that passed before fails now. `bundleVersion` stays `"3"`.

## [2.33.2] — 2026-09-21 — `v2-run-snapshot-etag` took its tag from a run that was still moving

- **The scenario slept a fixed 1 s after `POST /runs`, took the snapshot's `ETag`, and demanded `304`.** A host whose ETag tracks the run's event-log sequence — the strong tag `runs.md` §Snapshot asks for — is still appending while a noop executes, so between the two GETs the representation **changes** and `200` with a new tag is the only correct answer; a `304` there would be a stale-cache bug. **Measured on a tier-2 production host, 4 of 4:** immediately after create `etag1 ≠ etag2` and the conditional GET answers `200`; after the run settles the same request answers `304` every time. The row had passed three earlier cuts of that host and failed the fourth — a timing lottery, won whenever the run finished inside the sleep.
- **It now waits for the run to be terminal, and the violation is stated exactly:** a `200` whose `ETag` **equals** the `If-None-Match` that was sent. A `200` carrying a *different* tag means the representation moved and the tag sent was honestly stale, so the scenario takes the new tag and retries (up to four reads); a terminal run whose snapshot never holds still records `blocked`, not fail.
- A host with a **constant** ETag passed the old row for the wrong reason whenever it won the lottery; the non-matching control (`If-None-Match: "…no-such-tag"` MUST answer `200`) still catches a host that answers `304` to everything.
- False FAIL only. Found by the MyndHyve host session, reproduced by hand on production before being reported.
- Suite patch: corpus release stays `2.33.0`.

## [2.33.1] — 2026-09-21 — two false fails: a race between two reads, and a subscription nobody unregistered

- **`v2-durability-recovery`: the "completed without re-execution" latch was decided from two non-atomic reads in the wrong order.** Each iteration read the LOG, then the STATUS, and latched when the status said `completed` and the — older — log showed no resumption. A host that re-dispatched between the two requests read as "completed un-re-executed" while being neither. `conformance-noop` re-executes in milliseconds, so the window is real: per run roughly (gap between the requests) / (500 ms poll), a few percent. **Measured on a tier-1 host:** after a genuine SIGKILL and a correct recovery by lease expiry (727 s inside a declared 750 s bound) the row failed with *"read status completed with 2 run.started"* — printing the re-execution it was denying, because the message used a later read than the latch. The same host and code had passed the two previous runs.
- **Status first, log second.** A run's log is append-only, so a log read taken *after* a `completed` status can only show more than the status implied: if it still shows no resumption the defect is real, if it shows resumption nothing was wrong, if it is unreadable nothing is concluded. The loop moves to `src/lib/durability-watch.ts` with injected readers, and `durability-watch.test.ts` pins the ordering without a host — the race reproduced, the genuine defect still latching, the latch staying sticky, and an unreadable log concluding nothing.
- **The defect only ever produced FALSE FAILS, never false passes** — the latch could be set wrongly, never cleared wrongly — so an `executed-pass` on this row under 2.32.0 or 2.33.0 stands. A host that saw this row fail on those versions should re-run on 2.33.1 before triaging it.
- Found by the openwop-app host session reading the installed scenario after an unexplained red. Introduced in 2.32.0, by the same change that made the row assert both clauses of §E item 11.
- **`v2-webhook-delivery-shape` never unregistered anything, and behind a public front that failed a correct host.** On loopback each leg's receiver binds its own ephemeral port, so leg 1's leftover MAJOR-2 subscription delivered to a dead address and nobody noticed. Behind a tunnel every leg shares ONE URL on ONE pinned port: the still-live v2 subscription delivered its v2 rendering into leg 2, and the major-1 leg read it — *"a major-1 run.started payload MUST validate against the V1 definition … engineVersion must be string"* — on a host that had rendered both contracts correctly. It was the ONE failing row of the v2 reference host's first relaxation-free cut (241 pass / 1 fail / 0 blocked). **Reproduced with no ingress at all** by pinning `OPENWOP_WEBHOOK_RECEIVER_PORT` on a loopback run: ephemeral → 3/3, pinned → the major-1 leg fails; after the fix both → 3/3 and the host is left with **0** subscriptions. Every leg now unregisters what it registered, and — belt and braces — a delivery whose `OpenWOP-Webhook-Id` / `X-openwop-Webhook-Id` names a different subscription is not read as this leg's. The file also left a live subscription on every host it ever ran against; MyndHyve's operator had been sweeping them by hand after each tunnelled cut. The other major-2 webhook files were audited and already unregister.
- Suite patch: corpus release stays `2.33.0`.

## [2.33.0] — 2026-09-21 — a declared relaxation denied nothing, an undeclared one was invisible, and two fakes made both unavoidable

Step 2 of closing `docs/KNOWN-LIMITS.md` §"The reference host's certified bundles were cut under an undeclared relaxation". Three suite defects, all the corpus's.

- **A host advertising `a2a` or `mcp` could not be cut relaxation-free.** The A2A fake peer and MCP fake server advertised `http://127.0.0.1:<port>` and nothing else; only the webhook receiver had a public front. So such a host could be measured ONLY with its egress guard relaxed, and a relaxed guard cannot certify — the rule made a host implementing *more* of the protocol *less* able to certify. The two production hosts cut cleanly only because they advertise neither family. New `OPENWOP_A2A_FAKE_PEER_URL` / `OPENWOP_MCP_FAKE_SERVER_URL`, validated by the same rule as `OPENWOP_WEBHOOK_RECEIVER_URL` (now `resolvePublicFront(envName, …)`; `resolveRegistrationUrl` is a wrapper). `hostFacingEndpoint()` is what is handed to the host — every invoke seam's `peerUrl` / `serverUrl`, and the AgentCard's `url` fields — while the suite's own requests to its own fake keep using the loopback `endpoint()`. Twelve scenario files updated.
- **A DECLARED relaxation denied nothing on any real host.** `verifyBundleV3` matched a relaxed obligation to a profile by testing whether the profile **id** contained the family name; the emitter tested whether it contained the **whole obligation string** — two different rules under a comment saying they matched. No real v2 profile id contains a family name, so `webhooks.egress-guard` denied neither `openwop-core-standard` nor anything else. `v2-relaxation-recorded` stayed green because its fixture profile was called `openwop-webhooks`, the one id the rule could match. New `profilesRelaxedBy()` in `lib/v2-profiles.ts` reads ownership from where it was always stated — a profile's `predicate.families` in `spec/v2/profiles.json` — and is the ONE function both the emitter and the verifier call. The id-named arm is kept, so nothing denied today is un-denied. New leg `openwop.requirement.0173.relaxation-recorded.owned-by-registry` asserts against the real `openwop-core-standard`. **Sabotage-proven: restoring the old rule leaves the old leg green and reddens only the new one** — which is the blindness, reproduced.
- **NEW `v2-webhook-egress-refusal.test.ts` — the egress guard's refusal, at major 2, for the first time.** `webhooks.md` §SSRF is a plain MUST with a registered code, and no major-2 row asserted it: `http-client-ssrf` and `webhook-negative` never left the major-1 lane, so a v2 bundle could certify `openwop-core-standard` on a host whose guard refused nothing. Eight registration probes, one per class the sentence names (non-`https`, IPv4 and IPv6 loopback, `localhost`, two RFC 1918 ranges, link-local / cloud metadata, IPv6 ULA); each MUST answer `400 webhook_url_rejected`. Registration-time only — no probe is a destination the suite owns, nothing is delivered, an accepted registration is deleted at once. New id `openwop.requirement.0171.webhook-egress-refused`.
- **An UNDECLARED relaxation is now detectable, and denied.** This README said the suite "cannot detect an undeclared one". For the egress guard that was never true: a host that accepts `https://127.0.0.1/…` has shown on the wire that its guard is open. Three outcomes — all refused → `executed-pass`; accepted with a `webhooks.*` relaxation DECLARED → `inapplicable`, the declaration quoted, the owning profile denied by the declaration; accepted with NOTHING declared → `executed-fail`, which `profilesDeniedByObservedRelaxation()` turns into a denial of every profile built on `webhooks` in both the emitter (`certified: false`) and `--verify` (new rejection `undeclared-relaxation-observed`, scoped to the profile). Declaring nothing is no longer a way around the rule.
- **Measured on the v2 reference host in all three postures:** guarded → pass (8/8 refused, right code); `OPENWOP_WEBHOOK_ALLOW_PRIVATE=1` with nothing declared → **fail, "ACCEPTED 8 of 8"** — that flag opens the scheme check and the metadata address too, not only loopback; same flag with the relaxation declared → `inapplicable`. The first attempt at that measurement reported pass/pass/pass, because the harness had not killed the first host and all three runs hit the guarded one; it now refuses to measure while the port is held.
- `coverage.md`: new row; and the `v2-durability-recovery` row is corrected — it still said `duplicate-delivery` was "counted per effect identity" and that the log was read from `/events`, both wrong since 2.32.0.
- **Expect this release to un-certify a loopback cut.** That is its purpose. A host cut through public fronts (both production hosts) is unaffected.
- Suite pinned to corpus `2.33.0`.

## [2.32.0] — 2026-09-20 — every published v2 pack failed the corpus schema, and two kill rows that mandated a fast bound

- **`v2-one-signing-scheme` now covers every bare `*-pack-manifest`, enumerated rather than listed** (openwop#1367). It pinned one file — `registry-version-manifest` — while six bare manifests kept the v1 `{ publicKeyRef, signatureRef, method }` block, closed, and `connection-pack-manifest` had no `signing` seat at all. Measured against the published v2 registry: **0 of 190** `pack.json` documents validated. New id `openwop.requirement.0177.one-signing-scheme.bare-manifests`. Sabotage-proven: fails on the 2.31.1 `node-pack-manifest`.
- **`openwop.requirement.0177.chain-fragment-config-open`** — `FragmentNode.config` is open exactly as the `WorkflowNode.config` it expands into. The v1→v2 seed closed it because it documents one key (`subChainRef`); 73 of 81 published chain packs failed on `config must NOT have additional properties`. With both corrections: **185 of 190** validate; the remaining five fail on constraints identical in v1 (registry data, not schema).
- **`v2-durability-recovery`: both kill rows observe until the host's DECLARED recovery bound elapses.** They read the log once, the instant discovery answered again — demanding resumption within ~0 ms of the listener returning, a fast bound RFC 0158 rejects. A host whose sweeper first ticks 5 s after boot against a derived 65 s bound failed, then resumed correctly ten seconds later. The bound (`GET /host/durability/bound`) is a ceiling for waiting only; 60 s fallback when unserved; the governing per-class figure is read off the seam's own response (`recoveryBoundMs`) when the host names one. The observation ceiling is 240 s by default and **operator-raisable** (`OPENWOP_DURABILITY_OBSERVATION_CEILING_MS`): a fixed ceiling would have moved the single read's defect from 0 s to 240 s and made a §B.6-conformant 12.5-minute leased-class bound uncertifiable. A declared bound over the ceiling records `blocked` with that precondition named, not fail. The row detail records the observed kill → resumption interval.
- **`kill-during-execution` asserts both clauses of §E item 11.** `status !== 'completed' || starts > 1` held forever for a run that was never resumed, so the row passed on a host that lost the work. Now: never observable as completed un-re-executed (latched across every observation) **and** resumed within the bound.
- **A resumption signal is a further `run.started` or the registry's own recovery event** (`workflow.restored`, `run.restored-from-snapshot`) — item 11's "equivalent progress-past-the-pre-kill-point signal", named.
- **`duplicate-delivery` counts the effect where it lands.** It counted rows per identity on `GET /runs/{id}/effects` — and a ledger keyed on effect identity admits at most one row per identity *by construction*, so the assertion held whatever the effect did. openwop-app sabotage-tested it before building to it: dedup claim forced to always win, then the effect emitted **twice per fire**; the per-identity count stayed 1 and the row stayed green. §C asks for invocation counts; the projection exposes identities. The scenario now starts its own receiver, passes `effectUrl` to the seam, and asserts **exactly one arrival**; the seam MUST stage work performing exactly one outbound effect addressed there and deliver it twice. The ledger read stays as a labelled consistency check. It also sends no `workflowId` (`conformance-noop` records no effect, so the row could only record `blocked`). Receiver reachability is a declared operator precondition, as for the webhook rows.
- **The run log is read from `GET /runs/{runId}/events/poll`, not `/events`.** At major 2 `/events` is `streamRunEvents`, SSE only; `pollRunEvents` is the JSON read. The scenario parsed the stream path as JSON, so on a host serving exactly what the OpenAPI states the read came back null and **`poison-exhaustion` resolved `executed-pass` with `partial-witness: blocked`** — its load-bearing clause never ran. Measured on the v2 reference host; openwop-app content-negotiates the stream path, which is why it never showed there. An unreadable log on a kill row is now `blocked`, never "nothing resumed".
- Four of the five durability defects were found by the openwop-app host reading the scenario against its own mechanism **before building the seam**; the fifth by the v2 reference host's first run. No host had witnessed the seam rows, so no bundle's seam rows are invalidated — but the reference host's committed `poison-exhaustion` pass was vacuous and is superseded by its next cut.
- **`--certify` no longer hands the bundle signing key to the vitest child.** The child's environment was `{ ...process.env }`, so `OPENWOP_BUNDLE_SIGNING_KEY` — the PKCS8 PEM — went with it, though only the parent signs. Reported by a host operator mid-cut: on macOS `npm exec` rewrites `process.title` and a process listing spills into the child's environ, so `ps` printed the signing key in full into a terminal and transcript. New `src/lib/child-env.ts`; both spawn sites use it, and a self-test asserts on `cli.ts`'s source that no child environment is a bare spread of `process.env`. The key **id** is not secret and stays. **If you listed processes during a `--certify` on ≤ 2.31.1, treat that key as seen and rotate it.**
- Suite pinned to corpus `2.32.0`.

## [2.31.1] — 2026-09-20 — major-correct shared polling

- Fixed the shared run polling helper to use `/runs/{runId}` in the major-2 lane and retain `/v1/runs/{runId}` only in the major-1 lane. The old helper combined a `/v1` path with `OpenWOP-Version: 2`, so a conforming host correctly answered `protocol_version_mismatch`; `v2-durability-recovery` then misreported an unreachable run even though it had already failed terminally.
- Added a two-major self-test that pins both paths. Suite remains pinned to corpus `2.31.0`; this is a conformance-harness patch only.

## [2.31.0] — 2026-09-19 — the fifth rung row, and the projection helper

- `v2-durability-recovery` gains `poison-exhaustion`, completing RFC 0158's `durable-single-instance` rung at major 2. The existing scenario was major-1 only and seam-bound; the port reads the canonical `GET /runs/{runId}/events` and needs **no seam**, so it can never record `blocked` for want of one. The v1 scenario is untouched.
- `src/lib/v2-projection.ts` — `stripSupported()` (every depth, including `required[]`) and `carriesUnspliceablePayload()`. Three hand-written v1→v2 projections went wrong in one week; this is the one function they were each re-deriving. It reports unspliceable payload rather than converting it (RFC 0193 §B: only a person can name the seat).
- Suite pinned to corpus `2.31.0`.

## [2.30.0] — 2026-09-19 — the unbacked ratchet

- No scenario change. `check-registers` now actually ratchets the open-risk count it has always printed `(ratchet)` after. Suite pinned to corpus `2.30.0`.

## [2.29.0] — 2026-09-19 — the front-door counts

- `v2-front-door-counts.test.ts` — the stated count of `spec/v2/core/` documents (three prose sites) and `capabilities.md` §5's core-family total are held against the tree. Both had drifted in 2.23.0. Sabotage-proven.
- Suite pinned to corpus `2.29.0`.

## [2.28.0] — 2026-09-19 — the bundle's two arrays, documented

- `certification-bundle.schema.json` now states that `results.requirements[]` is the ledger a consumer counts and `detail.nonPass[]` is a derived view that MAY omit fields. The same id appears in both with different field sets; two sessions counted 227 vs 317 rows on one file.
- `aiProviders.input` / `.policies` restored to their v1 closed shapes — the v2 override had made both `additionalProperties: true` with no properties. Suite pinned to corpus `2.28.0`.

## [2.27.1] — 2026-09-19 — register corrections

- No scenario change. Two stale rows corrected in RFC 0121's gap register. Suite pinned to corpus `2.27.1`.

## [2.27.0] — 2026-09-19 — the four RFC 0158 recovery rows

- `v2-durability-recovery.test.ts` — `kill-after-accept` (hold-dispatch), `kill-during-execution` (never observable as completed without re-execution), `duplicate-delivery` (counted per effect identity), `bound-is-derived` (an explicitly-labelled paper check that MUST NOT be cited as evidence the mechanism runs).
- **Disposition rule:** no `POST /host/durability/kill` route ⇒ `inapplicable` (the host claims no rung); route present but an operator precondition unmet ⇒ `blocked` with the precondition named. Collapsing the two would deny certification to every host the day these rows entered the lane.
- `peer-resume` is deliberately not written — §E makes it bundle-witnessed, so a scenario could only ever record `blocked`.
- README scenario counts 522 → 523. Suite pinned to corpus `2.27.0`.

## [2.26.0] — 2026-09-19 — RFC 0188 Accepted

- No scenario change. Suite pinned to corpus `2.26.0`; the reference-host bundle it certified is checked in at suite 2.25.0.

## [2.25.0] — 2026-09-19 — a leg that asserted nothing

- `v2-webhook-durable-delivery` — the `0188.dead-letter-content-free` leg read a **fresh** subscription's sink, looped over zero rows, and asserted nothing; RFC 0148 §A resolves that silent return to `blocked`, denying certification. It now exhausts a real delivery first and asserts over the records it gets, and records `blocked` with a reason when the sink is empty.
- Suite pinned to corpus `2.25.0`.

## [2.24.0] — 2026-09-19 — the envelope-kind catalog gets a seat

- `v2-envelope-catalog.test.ts` — six corpus witnesses for RFC 0193. The generator leg sabotages a scratch copy (removes a seat file, asserts the refusal names the family), because the committed tree is clean and a bare exit-0 wrapper would pass just as happily with the guard deleted. The optionality leg asserts no seat is `required` — MyndHyve publishes two of these records without one, and the v2 root is closed.
- Suite pinned to corpus `2.24.0`.

## [2.23.0] — 2026-09-19 — zero undeclared families

**Why a minor.** Three new `spec/v2/core/*.md` documents and `spec/v2/declaration.json`
are published artifacts: the last twelve core families declare homes, `undeclared`
reaches 0, and the RFC 0189 §D end-of-support predicate passes 76 days early.

## [2.22.0] — 2026-09-19 — G14 + G16; envelopeContracts re-anchored

**Why a minor.** `spec/v2/core/events.md` and `spec/v2/declaration.json` are
published artifacts: `envelopeContracts` moves from a false v1 anchor to a real
v2 home, and the normative-home gate splits bullet lists per item and refuses a
conformance-seam catalog as a behaviour home.

## [2.21.0] — 2026-09-19 — nine v1-dependent homes; G12 + G13

**Why a minor.** `spec/v2/declaration.json` is a published artifact and gains
nine `normativeText` declarations. The normative-home gate stops treating a
fenced code block as an obligation (G12) and refuses a document that declares
itself non-normative (G13); a coherence sabotage helper that would have silently
no-opped is corrected.

## [2.20.0] — 2026-09-19 — eleven corpus witnesses; four RFCs Accepted

**Why a minor.** Two new coherence scenarios under `conformance/src/coherence/`
mint the eleven requirement ids RFCs 0189–0192 name, taking the corpus ledger
from 345 to 357. `spec/v2/core/security-defaults.md` gains a one-word erratum
(`permanent` → `persisted`) matching the bundle schema's enum.

## [2.19.0] — 2026-09-19 — section-scoped obligations (G10); seven storage families homed

**Why a minor.** No conformance code changes. `spec/v2/declaration.json` gains
seven `normativeText` declarations; the normative-home predicate now reads an
obligation under a section titled for the family, which G4 had severed.

## [2.18.0] — 2026-09-19 — fourteen v1-dependent homes; burn-down denominator corrected

**Why a minor.** No conformance code changes. `spec/v2/declaration.json` is a
published artifact and gains 14 `normativeText` declarations; the normative-home
burn-down now measures what RFC 0189 §D makes fatal.

## [2.17.0] — 2026-09-19 — the core-prose `supported` ghost; two more homes

**Why a minor.** No conformance code changes. `spec/v2/core/runs.md` and
`spec/v2/declaration.json` are published artifacts: a MUST conditioned on
`aiProviders.supported` (not a facet) is corrected to `aiProviders.providers`,
and `conversationPrimitive` / `dataResidency` declare normative homes.

## [2.16.0] — 2026-09-19 — RFC 0192 (facet advertisement)

**Why a minor.** No conformance code changes. `spec/v2/core/capabilities.md`,
`schemas/v2/capabilities.schema.json` and two facet overrides are published
artifacts: the facet advertisement rule is stated, 26 descriptions that gated on
the retired `supported` flag are rewritten, and two silently-relaxed obligations
are restored as `required`.

## [2.15.1] — 2026-09-19 — restored schema conditionals and required fields

**Why a patch.** No conformance code changes. `schemas/v2/capabilities.schema.json`
is a published artifact: the generator had deleted every conditional at every
depth (including RFC 0132 §B.2's fail-open guard) and rebuilt `required` without
the seeded family's own fields. All three host bundles still validate.

## [2.15.0] — 2026-09-19 — three v1-dependent homes; G6 + G7 gate fixes

**Why a minor.** No conformance code changes. `spec/v2/declaration.json` and two
`spec/v2/core/*.md` markers are published artifacts: `oauth`, `heartbeat` and
`limits` record v1 homes for rules that already existed, and the normative-home
gate's facet predicate and end-of-support fallback are corrected.

## [2.14.0] — 2026-09-19 — three homes; the token-bleed fix (G5)

**Why a minor.** No conformance code changes. `spec/v2/declaration.json` and two
`spec/v2/core/*.md` documents are published artifacts: `sandbox`, `compensation`
and `authorization` declare homes, and the normative-home predicate stops
treating `-`, `_`, `.` and `/` as word boundaries.

## [2.13.0] — 2026-09-18 — four normative homes; the table-paragraph fix

**Why a minor.** No conformance code changes. `spec/v2/declaration.json` and
three `spec/v2/core/*.md` documents are published artifacts: `a2a`, `mcp`,
`auth` and `runList` declare v2 homes, and two families are recorded as
v1-dependent after the table-paragraph defect (G4) showed their candidate homes
were false.

## [2.12.0] — 2026-09-18 — RFC 0191 + the engine-range truth condition

**Why a minor.** No conformance code changes. `spec/v2/core/packs.md` gains the
engine-range truth condition and a corrected peer-dependency sentence (it stated
"a root key of `spec/v2/declaration.json`", which that file does not have);
`RFCS/0191-*.md` and nine seeded `Normative home:` markers are published
artifacts.

## [2.11.0] — 2026-09-18 — RFC 0190 (corpus gates)

**Why a minor.** No conformance code changes; `RFCS/0190-*.md` and the amended
RFC 0189 are published artifacts. The kernel budget now measures what the
normative-home gate accepts, `spec/v2/ext/` becomes a co-pointer, and RFC 0189
§D's end-of-support fallback is applied rather than printed.

## [2.10.0] — 2026-09-18 — packs resolves; two seam facets deprecated

**Why a minor.** No conformance code changes. `spec/v2/core/packs.md`,
`spec/v2/declaration.json`, `spec/v1/deprecations.json` and the generated
`api/v2/openapi.yaml` are published artifacts: `packs` gains its normative home,
`packs.testMode` and `observability.testSeams` are deprecated at 3.0 (NOT
removed — live v2 discovery documents advertise them), and an orphaned
`packs-test` tag is pruned.

## [2.9.2] — 2026-09-18 — mcp-2026-07-28-discover matches its own fake server

**Why a patch.** One assertion in `mcp-2026-07-28-discover.test.ts` listed two
tools where `McpFakeServer` has served three since 2.4.0. No host-visible
contract changes; the scenario now passes unquarantined (9/9 executed-pass).

## [2.9.1] — 2026-09-18 — RFC 0189 gap register

**Why a patch.** No conformance code changes; `spec/v1/gaps.json` is a published
artifact and gains three `carried` rows from a new RFC 0189 register.

## [2.9.0] — 2026-09-18 — eventLog, idempotency and forms get v2 normative text

**Why a minor.** No conformance code changes. `spec/v2/core/` prose and
`spec/v2/declaration.json` are published artifacts: three families that the
`openwop-core-standard` predicate and the capability schema referenced now have
v2 text, including a §"Instantiation" the v2 form-content-packs schema already
cited but which did not exist.

## [2.8.3] — 2026-09-18 — the error registry gains the code §B.8 requires

**Why a patch.** No conformance code changes. `spec/v2/errors.json` and the
generated `schemas/v2/error-envelope.schema.json` are published artifacts:
`credential_scope_forbidden` (403) is registered, so a host honouring
`spec/v1/capabilities.md` §B.8 no longer emits an envelope that fails the
closed `error` enum. Purely additive to the enum — no existing code changes
meaning, and `aiproviders-subscription-scope.test.ts` already asserted it.

## [2.8.2] — 2026-09-18 — two facets leave the closed capabilities schema

**Why a patch.** No conformance code changes. `schemas/v2/capabilities.schema.json`
and `spec/v2/declaration.json` are published artifacts: `workflowChainPacks`
loses `deferredParameters` (a capability `spec/v2/core/workflow-chain-packs.md`
says is "not part of v2.0") and `hostExpansionSeam` (a self-described
conformance-only test seam, which `spec/v2/core/conformance.md` §"The seams
profile" forbids in the capability namespace). No v2 host bundle advertises
either, so no host's discovery document stops validating.
## [2.8.1] — 2026-09-18 — the extension pages, formatted

**Why a patch.** No conformance code changes; the vendored `spec/v2/ext/`
READMEs are re-formatted for readability (status table to prose subsections,
link re-wraps, plainer metadata cells), which moves the corpus stamp.

## [2.8.0] — 2026-09-18 — RFC 0189 (corpus gate)

**Why a minor.** No conformance code changes; `spec/v2/declaration.json` is a
published artifact and gains populated `normativeText` on four families.

## [2.7.1] — 2026-09-18 — the open-gap ratchet

**Why a patch.** No conformance code changes; register dispositions, one stale
declaration stub, and a new ratchet in `check-registers.mjs`.

### Added

- `openGaps` in `docs/witness-baseline.json`, seeded at **0** — the corpus's
  last eleven open gap rows were disposed of, and the ratchet holds it there.

## [2.7.0] — 2026-09-18 — the dead-letter read gets its scenarios

### Added

- `v2-webhook-durable-delivery` gains two legs: the dead-letter read is served,
  and its records carry no delivered payload. Its §Durability leg stops
  soft-skipping unconditionally — it now asserts the exhausted delivery is IN
  the sink, the half no bundle has ever witnessed.
- `v2-bound-id-kinds`'s `deliveryId` leg stops recording a corpus gap and
  asserts the bound grammar on a real record.

Both are gated on the new `webhooks.deadLetter` facet; a host without it records
`inapplicable`, not `blocked`.

## [2.6.1] — 2026-09-18 — the correction that half-landed

**Why a patch.** No conformance code changes; two schema descriptions.

### Fixed

- The unsatisfiable `deliveryId == causationId` claim survived 2.6.0 on
  `run-event-payloads.schema.json`'s `triggerDeliveryAttempted.runId` — the
  durable event-log payload, and the more load-bearing of the two sites.
- `trigger-event.schema.json` pointed the causing-delivery seat at
  `webhooks.md`, which is the OUTBOUND document for an INBOUND pointer.

## [2.6.0] — 2026-09-18 — a relaxed profile cannot certify, and five corpus ids for the umbrella

### Fixed

- **`--certify` wrote `certified: true` for a profile carrying a relaxation.**
  `security-defaults.md` §Relaxations and RFC 0173 §A.2 both say it MUST NOT.
  The predicate had no relaxation term and parsed relaxations on the next line;
  the emitter then excluded `relaxed-profile-certified` from its self-check and
  exited 0, so only `--verify` disagreed with the shipped file. Relaxations are
  now parsed first and folded into the verdict, matched exactly as the verifier
  matches them.

### Added

- Five `src/coherence/` wrappers minting `openwop.requirement.0167.*`, so the v2
  umbrella's falsifiability table stops passing rule 4 on zero ids. One spawns
  `check-codemods.mjs --at-active`, which the merge gate never ran.
- `apps/workflow-engine` added to the public-docs banned-pattern scan.

## [2.5.0] — 2026-09-18 — `--verify`, for auditing a bundle you did not cut

### Added

- **`--verify <bundle> [--host-key <pem>]`** audits a certification bundle with
  no host and no corpus clone. Exit `0` verified · `1` rejected · **`2` coherent
  but NOT independently verified** · `3` not a bundle. Exit 2 is load-bearing:
  without it, `--verify` with no key returns green and the program re-creates
  the vacuous pass that bundle v3 exists to eliminate. The output states what
  the command does NOT do — it never re-runs anything, so a host that measured
  itself wrongly and signed the result verifies clean here.

## [2.4.7] — 2026-09-18 — schema examples are validated now

**Why a patch.** No conformance code changes; the corpus version moves because
`schemas/v2/` content and a root gate script changed.

### Fixed

- `scripts/check-v2-schemas.mjs` now validates every root-level `examples` entry
  against its own schema. It found **13 invalid examples across 6 v2 schemas**,
  9 of them ids minted before RFC 0184/0187 made their kind tenant-bound. All
  re-minted.

## [2.4.6] — 2026-09-18 — the npm page told the world to install a release candidate

### Fixed

- **`README.md` — the package page, and the corpus's actual front door** — told
  readers to install `2.0.0-rc.57` while `latest` was 2.4.5, and declared
  *"Tracks the FINAL v1 protocol contract."* It tracks v2. Both corrected, and
  `--legacy-peer-deps` is now documented as REQUIRED rather than a footnote,
  with the npm 10.9 failure named (`Cannot read properties of null (reading
  'edgesOut')` — use npm >= 11).

## [2.4.5] — 2026-09-18 — the strict flag that was not wired, and the soft-skip that counted as a pass

### Fixed

- **`--require-behavior` was never parsed** — it hit the arg loop's silent
  default arm, so only `OPENWOP_REQUIRE_BEHAVIOR=true` enabled strict mode. A
  cut naming the flag measured the loose answer. The flag now sets the variable,
  and an unknown `--flag` exits 2 rather than being ignored.
- **`resolveItRecord` dropped the `partial-witness:` note** that
  `resolveFileRecord` computes, so a leg that asserted and then soft-skipped
  recorded a bare `executed-pass` at the granularity the RFC acceptance gate
  reads.
- **`v2-bound-id-kinds`** now routes its mint through `resolveRegistrationUrl`,
  so `OPENWOP_WEBHOOK_RECEIVER_URL` works on the leg whose blocked note told
  operators to set it.
- **`v2-webhook-delivery-shape`** now honours `OPENWOP_WEBHOOK_RECEIVER_PORT`
  and is registered in the receiver guard's scenario list. Two major-2 files
  pin that port, so the webhook lane requires `--max-workers 1`.

## [2.4.4] — 2026-09-18 — the corpus's first `Superseded` RFC

**Why a patch, and why the suite version moves at all.** No conformance code
changes. RFC 0173 reached `Accepted` and RFC 0035 became `Superseded` in the
same PR (RFC 0174 §A.1), which closed gap G1 and therefore moved
`spec/v1/gaps.json` — a packed artifact — so the corpus version and the pinned
`@openwop/spec-artifacts` peer move with it.

## [2.4.3] — 2026-09-18 — a check with nothing to complain about is not `blocked`

**Why a patch.** Two assertions change shape inside existing legs; no scenario
file is added or removed and no host obligation changes.

### Fixed

- **`spec-corpus-validity`'s per-file `$ref` and Markdown-link legs asserted
  only on failure.** A schema with no absolute `$ref`, or a Markdown file with
  no local links, ran an empty loop and asserted nothing — and an `it` that
  passes with zero assertions resolves to `blocked` with the unclassified-return
  detail. 608 of the corpus ledger's 943 ids read `blocked` for that reason.
  Each leg now collects its offenders and asserts once, unconditionally, which
  also reports every bad link or `$ref` rather than only the first. Ledger:
  `blocked` 608 → 0, `executed-pass` 841 → 1449.

## [2.4.2] — 2026-09-18 — an id no host could ever witness

**Why a patch.** One assertion moves into its own `it`; no scenario file is
added or removed and no host obligation changes.

### Fixed

- **`openwop.requirement.0173.pack-isolation.seam`** was minted inside
  `v2-pack-isolation`'s shared `invoke()` helper.
  `generate-requirement-registry.mjs` harvests `req(…)` only within an `it`, so
  the id never reached `requirements.json` and no bundle could carry a row for
  it — while `check-cut-gates.mjs` scans every `req(` in the source and went on
  demanding one, failing RFC 0167 §G.2 on a row no host could supply. The seam
  contract now has its own `it`, which is the copy the registry can see. The
  helper keeps its `req(…)` call — RFC 0168 §A.1 makes `req(…)` the only
  assertion-message form in `src/scenarios`, so the fix is the extra `it`, not
  a quieter assertion.

## [2.4.1] — 2026-09-18 — the leg that reads the host, not the schema

**Why a patch.** A leg is added to an existing scenario file; no file is added or removed.

### Fixed

- **`v2-chain-pin-exact`** gains a third leg: an EXTERNAL `subChainRef` carrying
  `version: "^1.0.0"`. The existing legs are satisfied by schema validation
  alone (sabotage-proved: delete the reference host's pin rule and both stay
  green); `SubChainRef.ref` types the external `version` as a semver range, so
  this leg is the only one that reads the host's rule.

## [2.4.0] — 2026-09-18 — every bound kind, not just runId

**Why a minor.** One scenario file is added (`PROTOCOL-STATUS.md` §suite version).

### Added

- **`v2-bound-id-kinds.test.ts`** — one leg per tenant-bound kind with a wire
  surface (`subscriptionId` via `webhookId`, `interruptId`, `effectId`), each
  gated on the family that mints it: the grammar, the `~`-projected accept side,
  and the `403 id_tenant_mismatch` a foreign tenant segment MUST draw whether or
  not the id exists. Until now every v2 scenario that read a bound id read
  `runId`, so a host binding one kind of five was green — which is what a tier-1
  host's own audit found on its wire. The `deliveryId` leg records
  `inapplicable`: the corpus serves no dead-letter read, so that kind has
  nowhere to appear (RFC 0187 §Unresolved).

### Fixed

- **`v2-webhook-durable-delivery` counted another scenario's deliveries against
  its retry budget.** Both legs filtered attempts by `runId` alone; a host that
  cannot reach the suite's loopback registers every scenario against one
  tunnelled receiver URL, so a concurrent scenario's subscription matched the
  same run. A tier-2 host measured 6 attempts against a `maxAttempts` of 5 at
  `--max-workers 2` while its own logs showed five. Both legs now also filter on
  the delivery's own `webhookId` — exact, and holds at any worker count.
- **`McpFakeServer.needs_input_loop`** re-issues `input_required` for
  `arguments.rounds` retries, so a host's MRTR loop can be driven past its
  ceiling; `v2-mrtr-rounds-ceiling` recorded `blocked` without it.
- **`v2-negotiation-authenticated`** reads `details.runId` off the closed error
  envelope like `v2-minimum-version-refused` does.
## [2.3.5] — 2026-09-17 — spec prose editorial pass

**Why a patch.** No scenario changed. The v2 prose shipped in spec-artifacts was edited (openwop CHANGELOG [2.3.5]), so 2.3.4 no longer identifies its published contents and the pins move together.

## [2.3.4] — 2026-09-17 — registers regenerated

**Why a patch.** No scenario changed; `spec/v1/gaps.json` (shipped in spec-artifacts) regenerated from the dispositioned registers (openwop CHANGELOG [2.3.4]).

## [2.3.3] — 2026-09-17 — the retirement lane bites again

**Why a patch.** One leg corrected, nothing added or removed.

### Fixed

- **`v2-bound-id-path-projection.test.ts`** — the double-projection leg expects
  `404` on a dual-stack host and `400 validation_error` on a single-major one
  (`identity.md` §5 refuses the bare form once no 1.x member is advertised),
  read from `protocolVersions`. Found by the reference host's retirement lane.
- **`v2-webhook-delivery-shape.test.ts`** — one Ajv per wire, cached across legs.

## [2.3.2] — 2026-09-17 — the webhook reader read the wrong field

**Why a patch.** No scenario is added or removed; one is corrected. The 2.3.1 file asserted `event.owner` on a `run.completed` delivery — the envelope is closed and names no `owner`, and that payload carries none — so leg 1 was unsatisfiable and leg 3 vacuous on every host. Found by the reference host's W4 cut.

### Fixed

- **`v2-webhook-delivery-shape.test.ts`** — subscribes to `run.started`, whose
  payload is where the owner echo lives (`runStarted.owner`). Leg 1 validates the
  delivery against `webhook-delivery.schema.json` (v2) and the payload against the
  v2 `runStarted` definition; the owner carries `subject`, never `principal`.
  Leg 2 registers at `POST /v1/webhooks` (`versioning.md` §1.4) and validates the
  payload against the **v1** `runStarted` definition — the owner's keys are not
  the discriminator (v1 admits `subject`, RFC 0165 §B); the integer-vs-string
  `engineVersion` is. A host with no 1.x webhook surface records leg 2
  `inapplicable`. Leg 3 reads the seeded era-2 run's `run.started`; a host that
  does not fan out seeded history records it `inapplicable`. Two 2.3.1 gates were
  vacuous and are fixed: leg 2 read `versions.supported` (no such field — it is
  `protocolVersions`), leg 3 read `era2Gate`'s `null` (= seam advertised) as
  absence. Same requirement id, same gate.

## [2.3.1] — 2026-09-17 — the webhook body is finally read

**Why a patch.** One scenario file is added, which `PROTOCOL-STATUS.md` calls a minor — but the previous cut (2.3.0) was a minor ninety minutes ago and this file witnesses a MUST that predates it; cut as a patch alongside the register and ext-rule edits it ships with. If that reads as bending the rule, the rule wins and this becomes 2.4.0 on review.

### Added

- **`v2-webhook-delivery-shape.test.ts`** — gated on the `webhooks` family. A major-2
  subscriber's delivery body validates against `run-event.schema.json` (v2) and
  `owner` is exactly `{tenant, subject}`; a major-1 subscriber still receives
  `principal`; a seeded era-2 run (seam-gated) is delivered projected. The
  second leg is the one that keeps the first honest: projecting BOTH channels
  to v2 is as wrong as projecting none. Sabotage on the reporting host: drop
  the fan-out projection → leg 1 reds, leg 2 stays green.

## [2.3.0] — 2026-09-17 — the three RFC 0186 payload seats are witnessed

**Why a minor.** `PROTOCOL-STATUS.md` §suite version: minor on scenario add/remove. One scenario file is added.

### Added

- **`v2-payload-seats-0186.test.ts`** (server-free, unconditional) — both hosts'
  `conversation.exchanged` shapes validate against the single bound def and a
  payload with neither `turn` nor `outcome` still does; the union stays closed;
  the former orphan is an alias; the `conversation-event` `oneOf` matches
  exactly one branch for an exchanged **and** a closed payload; `reason`
  validates on `interruptResolved` and `nodeSuspended`, refuses empty, and
  neither def reopens; `ApprovalData.onTimeout` admits `reject|approve|escalate`,
  refuses a fourth, and the def still refuses the legacy bare `message`.
  Sabotage-proved: removing `turn`, removing `reason`, and widening the enum
  each red it.

## [2.2.3] — 2026-09-16 — a payload def that v1 left open gets a conforming escape hatch

**Why a patch.** `PUBLISHING.md` §"Versioning alignment": one scenario file is
added, which is a minor — but `v2-payload-vendor-hatch.test.ts` is server-free
and additive to a corpus rule, and no existing scenario changes. Cut as a patch
alongside the spec edit it witnesses.

### Added

- **`v2-payload-vendor-hatch.test.ts`** (server-free) — a def v1 left open
  admits `vendor.*` / `x-` / `openwop-` keys; still **refuses** a bare
  unmodelled key, because the hatch is an escape valve rather than a reopening;
  and a vendor key nested inside `refineFeedback` is **refused**, since RFC 0183
  modelled that object closed on purpose and it was never open in v1. That third
  leg is the load-bearing one: it fails if a later edit sprays
  `patternProperties` down the tree instead of applying it to the 53 narrowed
  defs. Sabotage-proved both ways.

## [2.2.2] — 2026-09-16 — a registry tree that says "read-only" when it means "deliberately behind"

**Why a patch.** `PUBLISHING.md` §"Versioning alignment": no scenario file is
added or removed; this is spec prose plus packaging metadata.

### Fixed

- **`spec/v2/core/packs.md` §The registry tree** now says the v1 tree is
  *"frozen through the overlap, deliberately behind this one"* rather than
  *"served read-only through the overlap."* A tier-1 host operator read
  "read-only" as *current, just not accepting writes*, resolved
  `packs.openwop.dev/v1/index.json` from a major-2 host, and reported 154 of 156
  packs drifted; a second session reproduced and confirmed it. Against
  `registry/v2/` the drift was **zero**. The MUST that prevents this was already
  in the next sentence — a client MUST resolve registry paths through
  `endpoints` rather than construct one — but nothing said that constructing the
  v1 path returns deliberately-older versions instead of failing.
- **`package-lock.json`** pinned the `@openwop/spec-artifacts` peer at
  `2.0.0-rc.0` while `package.json` tracked the current release. Consumers
  installing from the lockfile resolved a peer range two majors' worth of
  prereleases behind the one the package declares.

## [2.2.1] — 2026-09-16 — RFC 0183's `edit-accept` arm is witnessed, and the MUST the suite already enforced is now the spec's

**Why a patch.** `PUBLISHING.md` §"Versioning alignment": new `it` blocks in an
existing scenario file are a patch; no scenario file is added.

### Added

- **`interrupt-approval.test.ts` witnesses the `edit-accept` arm of RFC 0183
  §A.2** — two legs on a new `conformance-approval-edit-accept` fixture: an
  edit-accept resolve MUST round-trip `action: "edit-accept"` and the
  `editedArtifactData` supplied, and an edit-accept resolve with no
  `editedArtifactData` MUST be refused. Until now the refine arm was witnessed
  and the edit-accept arm was stated in `spec/v2/core/interrupt.md` §Approval and
  measured nowhere. Gated on the fixture being advertised, like the refine block;
  a host that does not serve the fixture skips rather than fails.

### Fixed

- **`replay-fanout-suppression` declared ~77.5 s of poll budget inside vitest's
  30 s wall** (openwop #1355). The second and third poll ceilings were
  unreachable, `OPENWOP_POLL_TIMEOUT_SCALE` could not extend the wait (the
  header claimed the opposite), and a slow host and a host that re-fired
  fan-out on a replay fork failed with the same generic vitest timeout. The
  test's wall is now derived from its own scaled budgets plus a 15 s margin,
  so every declared ceiling is reachable and a failure names the predicate. No
  assertion changed.

### Changed (spec side, no assertion change)

- **The `payload.action` assertion in the refine leg is no longer stricter than
  the spec.** It asserted a MUST from 2.2.0 while RFC 0183 §A.1 said SHOULD —
  a `COMPATIBILITY.md` §2.3 violation (a suite MUST NOT be stricter than the spec
  on wire shape). The spec was raised, not the assertion lowered: RFC 0183 is now
  `Active` and §A.1 is a MUST conditioned on approval kind, with its normative
  home in `spec/v2/core/interrupt.md` §Events. RFC 0184 is `Active` too; suite
  2.2.0 had shipped both RFCs' legs enforced against `Draft` headers, and the
  corpus gate now refuses that (`check-rfc-status-coherence` rule 7).

## [2.2.0] — 2026-09-16 — the suite wipes the host's mock program store between scenario files, and a bound id travels as one segment

**Why a minor and not the 2.1.8 that was pinned for two days.** `PUBLISHING.md`
§"Versioning alignment": a conformance scenario addition is a minor bump, and
#1359 added `v2-bound-id-path-projection` (its header says so). No 2.1.x patch
ever added a scenario file; this release does, so it is 2.2.0. Nothing was
published as 2.1.8.

This entry was first written on 2026-09-14 and said *"No scenario behaviour
changes."* That was true when written and false by the time the tag was cut, so
the entry is rewritten rather than appended to: two behaviour changes rode this
version after the pin was bumped, and a package whose changelog denies them is a
package lying about itself.

### Fixed

- **The suite now wipes the host's conformance-mock program store between
  scenario FILES** (openwop #1357; half two of two, paired with openwop-app
  #3870, which adds the seam). `src/setup.ts` posts
  `POST /v1/host/openwop-app/test/mock-ai/reset` in a per-file `afterAll`.
  Why: a host that keeps mock programs in a module-level map keyed by `nodeId`
  retains any program a scenario does not fully drain, and the four
  envelope-truncation scenarios seed `finishReason: 'length'` programs on
  purpose — so a later file dispatching on a colliding node consumed the
  leftovers and failed `envelope_truncation_unrecoverable` with nothing in that
  file to explain it. Measured on `replay-observable-sequence-determinism`: red
  in-suite, green alone, five runs on unchanged bases, one red at load 3.4 on an
  idle box — not contention, and a wrong value rather than a missing result.
  2.1.7's per-fixture node ids narrowed the collision; this removes the
  leftover. **Best-effort by design:** a host without the seam answers 404 and
  the call is swallowed, because a suite must never fail a compliant host for
  lacking a TEST seam — so on such a host the leak, if it has one, persists
  silently. Per file rather than per test because programs are seeded for a
  whole scenario's attempt sequence.

### Changed

- **A tenant-bound id travels as one `~`-escaped path segment** (RFC 0184 §A.1,
  openwop #1359; §A.5 exactly-once projection, #1360). A bound id is two
  segments joined by `/`; a path parameter is one. The corpus said `%2F`
  carried the separator, and a tier-1 host's front door decoded it back to `/`
  before forwarding, so every bound id was unreachable through its own front
  door. The escape marker is now `~` (RFC 3986 unreserved — an intermediary has
  no license to rewrite it): every byte outside `[A-Za-z0-9._-]` becomes
  `~XX`, total over bytes so a later grammar widening cannot invalidate a
  projection already on the wire. New `src/lib/bound-id.ts` codec;
  `v2-id-grammar` asserts the new form; new scenario
  `v2-bound-id-path-projection` creates one run and asserts the projection is
  applied exactly once (the codec is deliberately not idempotent — `a~3Ab` →
  `a~7E3Ab` — so a double projection corrupts silently, and both reporting hosts
  found a read path that already composed one). **Hosts: a v2 path parameter
  carrying a bound id is now expected in the `~` form. `%2F` is no longer the
  contract.**
- **RFC 0183 requirement rows** (openwop #1358): `requirements.json` gains the
  ids for the resume actions `interruptResolved` cannot record, and
  `fixtures.md` documents `conformance-approval-refine`. The RFC is `Draft`; no
  scenario asserts these rows yet.

### Packaging

- `spec/v2/declaration.json` gains an optional `normativeText` on family
  entries (RFC 0169, openwop #1351): the path(s) where a family's behaviour is
  actually written, as distinct from `section`, which names the declaration
  site. The declaration and the schemas generated from it ship in the tarball,
  which is what first required the identity bump.

## [2.1.7] — 2026-09-13 — nine fixtures shared one programmable node id

The mock-AI program seam is keyed by `nodeId` alone — no run, no workflow, no
tenant. `host-sample-test-seams.md` §5 stated the isolation that relies on:
*"each conformance scenario uses a unique fixture (and therefore unique
`nodeId`)"*. The corpus did not honour it. Nine fixtures declared a node called
`structured-call`, and vitest runs scenario files in parallel, so any two of
them could overwrite each other's program mid-run.

That is the long-standing `replay-observable-sequence-determinism` flake.
That scenario never programs the mock: it runs `conformance-phase4-nondet-tool`
and inherits whatever the last writer left. When an envelope scenario had just
staged `{ stopReason: 'safety' }`, the replay fixture's own node refused, the
source run reached `failed`, and the scenario reported

    expected 'failed' to be 'completed'

— an assertion about replay determinism failing for a reason that has nothing
to do with replay. It was green in isolation, red under the full gate, and did
not track load, because contention was never the variable; overlap was.

Each of the nine nodes is now named for its fixture
(`refusal-structured-call`, `nondet-structured-call`, and so on), which is what
§5 always claimed. `conformance/scripts/check-mock-ai-node-ids-unique.mjs`
holds the line: every fixture node dispatching to the mock provider must be
owned by exactly one fixture.

**Hosts: re-register the conformance fixtures when you pin 2.1.7.** The node
ids inside those nine workflow definitions changed. A host still serving the
old definitions will program a node its fixture no longer has, and the envelope
scenarios will fail loudly rather than silently — but they will fail.

## [2.1.6] — 2026-09-13 — the unknown-run probe is tenant-bound

`v2-compensation-read-projection` asserted `404 not_found` for an unknown run
while probing with a BARE id, which `identity.md` §5 requires a v1-retired host
to refuse `400 validation_error`. The probe now forms a tenant-bound id from a
run it creates, so it tests existence rather than spelling and passes on
overlap and retired hosts alike. No other scenario changed.

## [2.1.5] — 2026-09-12 — v1 errata only

No scenario changed. The contract peer ships `spec/v1/deprecations.json`, whose
`engine-version-type-split` surface described `run-snapshot.schema.json` as
typing `engineVersion` as a string; it has been `number` since 2026-09-04.

## [2.1.4] — 2026-09-12 — the replay reds now say why

`replay-observable-sequence-determinism` and `replay-divergence-at-refusal`
asserted `status === 'completed'` bare, discarding the run's `error` and
`currentNodeId`, so a red reported `expected 'failed' to be 'completed'` and
nothing else. Both now attach the terminal detail, and both honour
`OPENWOP_POLL_TIMEOUT_SCALE` — they were the only two scenarios that rolled
their own poll loop and never read it. No assertion changed meaning.

## [2.1.3] — 2026-09-11 — `since` is the host's minor, said in the schema

No scenario changed. The contract peer's generated
`schemas/v2/capabilities.schema.json` now annotates the capability record's
`since`: it names the minor of **this host's** contract at which it began
serving the family, not the corpus minor that introduced it. Two hosts read
it the other way on the same day and `core/capabilities.md` §2 never said.

## [2.1.2] — 2026-09-11 — `v2-version-header-honored` failed conformant single-major hosts

Leg 1 compared a header-less fetch with an `OpenWOP-Version: 2.0` fetch on
every host. Where `protocolVersions[]` carries no `1.x` member both name the
same contract (§1.3 row 3 + §1.1), so byte identity is correct and the
comparison measures nothing. The leg now branches: overlap unchanged;
single-major asserts the refusal of an unadvertised major (`406
protocol_version_unsupported` + root `details.protocolVersions[]`), which is
the only measurement of §1.3 row 2 left once `v2-dual-stack-negotiation` gates
itself off. No other scenario changed.

## [2.1.1] — 2026-09-11 — `v2-run-list` is now actually selected

`scenario-majors.json` regenerated (517 files, v2 74): 2.1.0 packaged the
scenario but its registry row was missing, so `--target-major 2` never
selected it and every 2.1.0 run reported 73 files. The corpus gate now runs
`generate-scenario-majors.mjs --check`. No scenario prose changed.

## [2.1.0] — 2026-09-11 — the run-list scenario (RFC 0182)

New scenario `v2-run-list` (target major 2, gated on the `runList` family —
`inapplicable` on a host that does not advertise it), three legs:

- `openwop.requirement.0182.run-list.tenant-scoped` (one requirement, five assertions) — two runs the caller just created appear in its unfiltered list, every page validates against `run-list-response.schema.json` (so a bare `runId` fails the shape leg), no page exceeds the advertised `maxPageSize`, and every `runId` carries the caller's tenant segment — the segment of the ids the host minted for this credential moments earlier.
- `…cursor-refused` — a cursor the host did not mint is `400 validation_error`.
- `…filter-exact` — when `runList.filters` names `workflowId`, the filtered list contains only that workflow and still contains the run just created.

The 2.0.13 receiver fix (below) ships in this release; 2.0.13 itself was never
tagged. The pinned `@openwop/spec-artifacts` peer moves to `2.1.0`.

## [2.0.13] — 2026-09-10 — three webhook scenarios could not be witnessed off-process

`webhook-signed-delivery`, `replay-fanout-suppression` and
`v2-webhook-durable-delivery` each stand up their own HTTP receiver and hand the
host under test a URL to POST to. All three hard-coded `127.0.0.1` in the two
places that matter, so a host running anywhere but *this process* was told to
deliver to its own loopback.

MEASURED 2026-09-09 on a container lane whose harness doubles (compat provider,
OIDC issuer) were reachable via `--add-host host.docker.internal:host-gateway`,
from inside the container:

```
"msg":"webhook delivery failed","url":"http://127.0.0.1:55469/",
"detail":"fetch failed (connect ECONNREFUSED 127.0.0.1:55469)"
```

Two independent blockers, both this suite's, neither the operator's: the
receiver **advertised** `127.0.0.1`, and it **bound loopback-only**, so no
external name could have reached it either. The lane was configured correctly.
The host signs webhooks correctly. The scenarios recorded a plain `fail` while
being unwitnessable — which is a false accusation, and the mirror of a gate that
cannot fail: a scenario whose pass condition cannot be satisfied in the posture
it is run in.

**Fix.** New `receiverBinding()` in `lib/webhook-receiver.ts`, used by all three.
It is a no-op by default: with `OPENWOP_CONFORMANCE_HARNESS_HOST` unset it
returns `{ bind: '127.0.0.1', advertise: '127.0.0.1' }`, byte-for-byte today's
behaviour, and **no receiver's bind widens for an in-process run**. Only when an
operator sets that variable — declaring that the host under test is somewhere
`127.0.0.1` does not name this process, and naming how it reaches this machine —
does the receiver bind `0.0.0.0` and advertise that name. The variable already
carried exactly this meaning for host-side harness doubles; the suite's own
receivers simply never consulted it.

**No SSRF gate is relaxed.** `host.docker.internal` is still a private address
over plain `http`, so the three gates in `webhook-signed-delivery`'s docblock
apply unchanged and a host must still opt in (or front the receiver with
`OPENWOP_WEBHOOK_RECEIVER_URL`, which waives nothing) to witness the row. All
this changes is that the packet now has somewhere to go.

### Second defect, same program: a fixed grace instead of a wait

With the address correct, `webhook-signed-delivery` still failed — now in 549ms,
with `expected 0 to be greater than 0`. It slept a fixed `setTimeout(500)`
"for fire-and-forget delivery to land". That assumes delivery is synchronous-ish
with run completion, which is true of a host that POSTs inline and false of one
doing what `webhooks.md` §"Delivery" asks for: a durable queue with retries,
drained by a worker on its own cadence. The reference host polls every 1000ms,
so the sleep expired before the worker's first tick. **The more durable a host's
delivery machinery, the more exposed it was here** — and this scenario is
typically the only automated oracle a host has on delivery header NAMES, so the
cost of the race was not a checkmark.

Replaced with a bounded wait: poll every 250ms until a delivery for this run
arrives or a 12s deadline passes. It still FAILS and never soft-skips; the
failure now means "did not deliver within 12s" rather than "did not deliver
within one arbitrary tick of an unrelated clock". The deadline is sized to sit
inside the 30s per-test budget alongside the existing 10s terminal poll, so a
genuinely slow host fails on the requirement message rather than on a bare
vitest timeout.

MEASURED end-to-end on the container lane, same image, three runs: **2 failed →
(address fixed) 1 failed, `replay-fanout-suppression` green → (wait fixed) 0
failed, both green.**

**Self-tests pin the call sites, not just the helper** — a helper that is
correct and unused is precisely the defect being fixed, and a unit test on
`receiverBinding()` alone stays green through a full revert of all three
scenarios. Sabotage-verified with disjoint red sets: reverting either the bind
or the advertise of any one scenario reds exactly that scenario's case, and each
helper branch reds only its own. The bounded wait is pinned the same way and for
a sharper reason — two consecutive container runs disagreed about the 500ms
sleep (0 deliveries at 549ms, then 1 at 318ms), so a behavioural test for it
would itself be a coin flip and could not be trusted to go red on a revert.

## [2.0.12] — 2026-09-10 — corpus peer moves with RFC 0181; no scenario change

No scenario, assertion or CLI change. The pinned `@openwop/spec-artifacts` peer
moves to `2.0.12` with the corpus: `versioning.md` §5 decides the vendor path
namespace (`/host/<org>/…`, RFC 0181), §1.4 scopes the non-protocol-response
rule to manifest-named paths — which is exactly what `reachedUnderMajor2` has
always probed — and the declaration registers two orgs and reserves the
manifest's `/host/` segments. The suite never measures a vendor path, and this
release says so in the RFC rather than inventing a probe.

## [2.0.11] — 2026-09-10 — the emitter scrubbed the key id it was required to publish

`--certify` fix. `evidenceSecretsFromEnv` selected every `OPENWOP_*` variable
whose name matched `/(KEY|TOKEN|SECRET|PASSWORD|CREDENTIAL)/` and replaced its
value throughout the bundle after `discovery.sha256` was taken.
`OPENWOP_BUNDLE_SIGNING_KEY_ID` — the variable `--help` offers — matches on
`KEY`, and its value is the identifier RFC 0168 §E.2 requires
`discovery.document.signingKeys[].keyId` to publish. The embedded document lost
its keyId, the digest kept it, and the emitter rejected its own output
(`discovery.document ≠ discovery.sha256`). Three MyndHyve cuts on 2.0.8 and
2.0.9 failed on this alone; the same host passed the day before with the id
on `--signing-key-id`.

- `*_ID` variable names are excluded from the classifier — an identifier of a
  key is not the key.
- The emitter passes the keyId it is about to publish as `except`, so it
  survives whichever variable carried it.
- On a self-verification failure the rejected bundle is written to
  `<out>.rejected.json` and named on stderr, instead of being discarded — the
  diagnostic a host had to patch a scratch copy of this CLI to obtain.
- New redaction leg `openwop.it.certification-bundle-redaction.key-identifier-never-scrubbed`.

No scenario logic changes.

## [2.0.10] — 2026-09-10 — the bare-id leg

One new leg in `v2-id-grammar` (`openwop.requirement.0170.id-grammar.bare-id`):
the run this caller just created is requested again with its tenant segment
stripped — the v1 spelling of the same resource. While the host advertises a
`1.x` member the leg requires 200 with the **bound** id in the body (the
overlap affordance `v2-dual-stack-negotiation` has required since rc.44, now
stated in `identity.md` §5); once no `1.x` member is advertised it requires
`400 validation_error`. The branch is read from live discovery.

For the record: the first draft of this leg required 400 unconditionally, on a
steward ruling given on the bus the same day. Running it against the reference
host turned `v2-dual-stack-negotiation` and `v2-compensation-read-projection`
red — the suite already encoded the admission in six places and the prose had
never said so. The instrument was right; the ruling was withdrawn and the
prose now matches the instrument.

No other scenario changes. The pinned `@openwop/spec-artifacts` peer moves to
`2.0.10` with the corpus (`renderEndpoint` default, off-origin facets, the §5
paragraph).

## [2.0.9] — 2026-09-09 — the rule this suite measures now says what it measures

No scenario logic changes, no assertion changes, and no host disposition
changes. `v2-advertised-path-space-served` behaves exactly as it did in 2.0.8.
What changed is the corpus prose the scenario cites, and this suite ships that
corpus as its pinned `@openwop/spec-artifacts` peer — so the version moves with
it.

**`versioning.md` §1.2 quantified wider than this suite has ever measured.** The
MUST read *"every operation it serves under the other"*, unqualified. This
scenario has always built its probe set from `spec/v2/path-manifest.json`
(`parameterlessGets()`), so it measured manifest operations and reported a
claim about everything a host serves. §1.2 is now scoped to operations **named
in the manifest** — which is what the instrument does, and what
`conformance.md` §"Test seams" requires, since that document forbids the
manifest to name seam operations while the seams profile mounts them.

The narrowing keeps the case the rule exists for: the motivating defect was
`POST /webhooks` answering `404` under major 2 while `POST /v1/webhooks`
answered `201`, and `webhooks` is a manifest operation.

**The docblock now states what stays unmeasured.** Non-GET and parameterised
manifest operations are bound by the prose and probed by nothing here. The
`POST /webhooks` defect was found by hand, not by this file.

Raised by a tier-2 host asking whether four proprietary `/v1` roots
(`packs`, `canvas-types`, `_internal`, `packs-test`) were bound. They were not
— but only because of what the instrument samples, not because the prose said
so.

## [2.0.8] — 2026-09-07 — the verifier asked a v1 question about v2 hosts

No host behaviour changes and no wire changes. One defect in the suite's own
verifier, which had been refusing correct bundles from correct hosts.

**`profileDerivable` now takes the target major, and major 2 derives from
`spec/v2/profiles.json`.** There were two implementations of "does this
document derive this profile", and only one of them knew that major 2 exists.
The EMITTER branched on the target major and, at 2, read the v2 registry: every
listed family present as a record, every listed metadata key present
(RFC 0169 §C.1). The VERIFIER called `profileDerivable`, which is the v1
catalog — `isCore` wants a scalar `protocolVersion` whose major is `1`, plus
`supportedEnvelopes`, `schemaVersions` and three `limits` integers. A v2
declaration has none of those. So the verifier's answer for every real v2 host
was `false`, and a bundle correctly claiming `openwop-discovery-core` was
refused with `profile-not-derivable`: *"the host does not advertise it"*, about
a host that advertised exactly it.

Both derivations now live in `lib/v2-profiles.ts` and both callers use it, so
they cannot drift apart again. That is the point of the module boundary, not
tidiness.

**Reported by `myndhyve-1`, corroborated by `openwop-app-1`.** Two independent
hosts, three suite versions, and the diagnosis was settled across them before a
line was written here. Neither host had anything to fix.

**The trigger was ours, and it was an honesty fix.** This defect is older than
the reports — it has been wrong since major 2 existed — but it was
*unreachable* until 2.0.5 taught the bundle to carry `discovery.document`.
Before that the verifier had nothing to derive from and skipped the check
entirely. In `myndhyve-1`'s words, which are better than the ones this entry
started with: **"the defect did not become reachable when a host got healthier;
it became reachable when the bundle got more honest."** A reader who thinks
this tracks host health will draw the wrong conclusion about who is exposed.
The population is *every host cutting on 2.0.5 or later that claims a v2
profile* — not hosts whose floors went green.

**An unreadable registry is a gap, not a refusal.** `v2ProfileIds` returns
`null`, not `[]`, when `spec/v2/profiles.json` cannot be read, and the v3
verifier records `derivabilityChecked: false` instead of rejecting. `[]` would
have made every profile underivable and refused the bundle — converting a fact
about *this install's layout* into a verdict about the *host*, which
`conformance.md` §"Whose fact is the reason?" (2.0.7) forbids by name.

**The test that certified the bug.** `certification-bundle-v3.test.ts` had one
row exercising derivability at major 2, and its fixture was a *v1-shaped*
document (`protocolVersion: '1.11'`, `supportedEnvelopes`, `limits`) inside a
`targetMajor: 2` bundle. It passed, and it made the v1-predicate verifier look
correct while that verifier refused every real host. The fixture is now major-2
shaped, and three added rows pin the dispatch in both directions: a v2
declaration derives at major 2 and not at major 1, a v1 payload the reverse.
Disabling the dispatch turns three of them red.

**Not changed, and deliberately.** `isCore` stays exactly as it is and stays
v1-only. `certification-bundle-verify.ts` and `verifyBundleProfile` are
bundle-format-v2 readers over v1-era evidence with no target major to read;
they take the default and are untouched. And the `if (!p.certified) continue;`
guard stays: RFC 0148 §B(1) binds the *certification*, not the listing, so a
profile a bundle names without certifying makes no claim for derivability to
falsify. An earlier plan for this release said the guard would be made loud
anyway; writing it showed the change has no consumer — it would have added a
verdict field nobody reads, on a hypothesis no measured bundle isolates.
Reasoning is not a measurement, and inventing surface to dress it as one is the
opposite of what this thread has been about.

**`v2RegistryPath` is collapsed onto `SPEC_V2_DIR`.** The old copy in `cli.ts`
resolved the peer through Node's resolver *and then kept three guessed
directory candidates underneath it*, beneath a docblock stating that it
resolved "instead of guessing directory shapes". The guesses were the half of
that fix that never landed.

## [2.0.7] — 2026-09-06 — three claims of coverage that were not coverage

No host behaviour changes. One gate changes disposition, and the two prose
corrections remove claims the corpus was making about its own evidence.

**`vendorControlGate` answers `blocked`, not `inapplicable`, when
`spec/v2/declaration.json` cannot be resolved.** 2.0.6 — the release that fixed
this scenario — got the disposition wrong on the branch it had just repaired.
`inapplicable` asserts *the requirement does not bind this host*, which is a
statement about the host made on the strength of a fact about the suite, and a
false one: the rule binds exactly as before and the suite merely failed to read
its own corpus. It is also the quiet answer. `inapplicable` certifies;
`blocked` is bundle-wide fatal (RFC 0168 §E.1). The disposition that was wrong
was the one that made no sound.

As of 2.0.6 that branch is unreachable — the registry resolves in every layout
and the publish workflow asserts it. That is the argument *for* making it
fatal. An unreachable branch answering `inapplicable` is a trapdoor back to the
D1 resolution defect, which was invisible precisely because it degraded a live
witness into a quiet skip.

**The general rule is now written down** (`spec/v2/core/conformance.md`
§"Whose fact is the reason?"): a soft-skip reason MUST name a fact about the
host under test, and where the predicate is instead a fact about the suite —
its layout, its corpus, a fixture it cannot resolve — the row MUST record
`blocked`. Gate ordering follows (host facts before suite facts) but is not the
guarantee; ordering only decides which *true* reason is reported. The guarantee
is that a suite-side gate can never be silent, because it is never
`inapplicable`.

Credit where it is due: this came from a host operator who predicted a third
failure mode I had not considered — a row already `inapplicable` for a true host
reason, re-gated onto a suite-side precondition, stays `inapplicable`. `skip →
skip`, no count moves, no gate reddens, and the row silently stops describing
the host it names. Measured against the tree, their case does not bite this
scenario (the seams gate returns first, at `:96`, above the precondition at
`:97`), but the rule they proposed was right and the ordering only held by
construction — nothing written down stopped the next scenario from getting it
wrong.

`era2-unmapped-gates.test.ts` gains a row asserting that **no** reachable
verdict in either gate is `inapplicable`, so a future suite-side gate that
soft-skips quietly reddens a test instead of a bundle. Sabotage-verified:
restoring 2.0.6's disposition reddens exactly those two rows and no others.

### Corpus prose

- **`persistence.md` §"The seat"** claimed `v2-v1-events-translated` reading
  through poll, SSE and a fork meant "a wrapper-only adapter is caught". It does
  not. Three wrappers pass those three legs exactly as one correctly seated
  adapter does, and the rule binds *every* reader, including ones the suite has
  no name for. The seat is a **claims-check** discharged by ADR disclosure and
  audit; the scenario catches a reader that was *missed*, not an adapter that
  was *misplaced*. The clause also cited a scenario by the wrong name and
  pointed at `conformance.md`, which said nothing about any of it. Both MUSTs
  are unchanged — only the false coverage claim is gone.
- **RFC 0180** supplies the vendor-org registration procedure the registry
  never had, and `persistence.md` §"The codemap is data" now points at it.

## [2.0.6] — 2026-09-06 — the release that made a rule uncheckable

**If you pinned 2.0.5, `v2-unmapped-type-refused` did not run against your
host.** It soft-skipped `inapplicable` and the lane went green. Pin 2.0.6 and
re-measure before trusting any result that scenario gave you.

2.0.5 shipped four fixes for rules whose instruments could not answer, and one
of those fixes did the same thing to a fifth. Reported by a host operator who
kept a local witness for a defect they knew was unfixed and re-measured before
accepting a green they wanted. Two defects, one symptom:

- **The corpus resolver was anchored on a repo-only directory.**
  `registeredOrgs()` and `codemapV1toV2()` located `spec/v2/` via
  `V1_DIR/../v2` — a **v1**-anchored path to a **v2** file. No published package
  ships `spec/v1/`, so `V1_DIR` is `null` in every install and both lookups
  returned nothing. The data was never missing; it is in the exact-pinned
  `@openwop/spec-artifacts` peer. Both now resolve through `SPEC_V2_DIR`
  (`lib/paths`), anchored on the contract root, which holds in a repo checkout
  and an install alike. The codemap failed more quietly — 7 fallback rows
  instead of 118, so era-2 readers asserted against names it never had.

- **A precondition written for one leg gated the other.**
  `v2-unmapped-type-refused` drives two opposite halves of the reader rule.
  Both were gated on a single check that demanded a resolvable registry, which
  only the *control* leg needs. With the registry unreachable, the *refusal*
  leg skipped on exactly the hosts it exists to catch: one answering `200` and
  one answering `500` were both green. Gates are now separate and pure
  (`unmappedRefusalGate` / `vendorControlGate`), with the fail-closed reading
  explicit — an unreadable registry registers nothing, so the refusal is still
  required and the leg stays drivable.

Added `src/lib/era2-unmapped-gates.test.ts` (the gates' truth table, including
the rows a live-host scenario cannot check about itself; sabotage-verified) and
a post-install corpus-resolution assertion in `verify-installable` — a clean
`npm install` was never evidence the suite works.

**A ratchet's STALE signal means the scenario stopped failing. It is not
evidence the defect is fixed.**

## [2.0.5] — 2026-09-06 — four rules with no way to be checked

Four instruments that could not, even in principle, return the answer they
appeared to give. Three of them were green.

**The vendor rule's registry did not exist.** `events.md` §Rules and
`persistence.md` §The codemap is data both require a vendor event type's first
segment to be an org registered under `extensions` in
`spec/v2/declaration.json`. There was no `extensions` key. Three near misses
kept it plausible — `extensionsKeyPattern` is a key SHAPE, `reservedOrgs` lists
FORBIDDEN orgs, and `metadata[]` carries a row keyed `extensions` that is the
host's own extension map in the discovery payload. The registry now exists and
holds `example`, reserved by the protocol and never assignable to a vendor.

**`v2-unmapped-type-refused` drove only the refusal half**, so a host that
refuses EVERY unmapped type — including a registered vendor type it MUST pass
through — went green while violating the rule. New leg
`openwop.requirement.0176.vendor-type-passthrough`: same log shape, one segment
changed. Its preconditions were a note inside a seeded payload, prose in a place
no runner reads; they are checked now, and the file blocks with the reason.

**"Byte-equivalent" was witnessed by comparing two of ten fields.**
`v2-run-fork-prefix` compared `${sequence}:${type}`, so a fork could inherit a
prefix whose payloads differed in every field and pass. It now compares `type`,
`nodeId` and `payload`, excluding `eventId`/`runId`/`timestamp`/`causationId` —
using **`runs.md` §Diff and ancestry's** exclusion set rather than one invented
for the leg. `schemaVersion`, `engineVersion` and the §37 snapshot claim are
recorded as named residue, unasserted, with the reason. Floor membership
unchanged: still RULED OUT.

**A v3 bundle's `certified: true` was uncheckable by its recipient.** v2 bundles
carried `discovery.document` and the verifier re-derived every claimed profile
from it (RFC 0148 §B(1)); v3 dropped the field and the check with it. Optional
`discovery.document` returns: the digest is re-derived first (the signature
covers `sha256`, not the document, so a swap would otherwise verify), then every
certified profile is re-derived, and absence is surfaced as
`derivabilityChecked: false` rather than swallowed. Sabotage-proved.

**A requirement's id depended on whether it passed.** The registry generator
read `req()`'s first argument only as a string literal, so `const ID = …`
recorded `explicitId: null` and the row fell back to a title-derived slug —
`v2-run-fork-prefix` is in the evidence tree under two ids, the explicit one
where the assertion ran and the slug where the leg was `inapplicable`. A
verifier asking whether a bundle carries a requirement got a well-formed NO from
a host that had merely not held the profile. 2058 explicit ids became 2106.

**`memory-attribution-replay-stable` is `majors: [1, 2]`** (was `[1]`). Its rule
is `replay.md` §Determinism caveat 5 in both majors, word for word. What held it
back was a gate returning early **unrecorded** and three hard-coded `/v1/` paths
that are not seams. Both are properties of the instrument. First row of the
445-file backfill.

**A rule you cannot check is not a weaker rule; it is a rule that is not there.**

## [2.0.4] — 2026-09-06 — a fixture that punished a host for obeying the rule the scenario checks

`v2-provider-conflict` drove `connection-pack-github`. On a host shipping a built-in `github`, RFC 0177 §D.1 requires refusing the later registration — so the fixture never installed and the qualified-form leg recorded **`blocked`** permanently, on a host whose only fault was obeying the rule under test. A production host carried that row across a dozen cuts; any blocked row denies certification (RFC 0168 §E.1).

New fixture **`connection-pack-acme-widgets`** — same shape, a deliberately fictional provider id so no host ships it built-in and both legs are reachable everywhere.

The v1 scenario `connection-provider-resolution` keeps the `github` fixture, checked rather than assumed: v1 settles a collision by **version precedence** (`spec/v1/connection-packs.md:89`) instead of refusing the install, so it is not trapped by the same choice.

**An instrument must not require a host to violate the spec in order to be measured.**

## [2.0.3] — 2026-09-06 — a selector that asked the wrong question, and a window that convicted a host for its own width

**`v2-effect-seam-no-refire` selected on a branch permission to witness a replay obligation.** The filter was `guarded === true && branchReFires === false`. `replay.md:78`: *"A host MAY suppress branch effects and MUST NOT report that as replay suppression."* Replay suppression is unconditional (§Suppression rule 1) and does not vary with `branchReFires`, which states only what a **branch** re-fires by design. Every `guarded: true` row is a valid target; the filter now selects on `guarded` alone. `branchReFires` is also optional, so `=== false` additionally excluded rows merely silent on it. Found by the reference host, whose ten `branchReFires: true` rows are all honest and which was about to build `fireEffectSeam` for a scenario that would have kept recording `inapplicable` afterwards.

**`v2-webhook-durable-delivery`'s at-least-once leg convicted a host for the suite's window.** The 204 arrives on attempt `FAIL_FIRST + 1`, costing the **sum** of the first `FAIL_FIRST` backoff intervals — `30 + 60 = 90 s` on exponential-from-30s, against a cap of exactly `90_000`. The interval is not advertised (`retryPolicy` is `additionalProperties: false` over `{ maxAttempts, backoff }`), so the wait is underivable and any cap is a guess. The leg now records **`blocked`** with the arithmetic, not `executed-fail`.

**The cost:** a host that retries forever and never succeeds also records `blocked` now. That is a missed detection traded for a false conviction, and it returns only by advertising the interval — an RFC and a 2.1.0.

Both defects encoded a condition the obligation does not have: one a flag the requirement never mentions, one a deadline it never sets.

## [2.0.2] — 2026-09-06 — 2.0.1's own fix could not run: the derived wait exceeded the harness timeout that governs it

A regression in 2.0.1, measured by the host that reported the defect 2.0.1 fixed. On a 2.0.1 re-cut one row moved, the wrong way: `0173.webhook-durable-delivery.dead-letter` went `executed-pass` → `executed-fail`.

2.0.1 widened the retry wait to a 90 s cap and left both `it()` blocks on the harness default (`vitest.config.ts` `testTimeout: 30_000`, no per-test override). **A wait longer than the timeout that governs it can never elapse** — the test dies at 30 s with "Test timed out in 30000ms". The dead-letter leg is worse than one wait: `waitTerminal` plus **two** sequential `retryWaitMs` waits, up to 191 s inside a 30 s budget. And it took a passing row with it — `dead-letter` passed at rc.67 by observing `attempts.length > 1` inside the old 20 s window, and 2.0.1 moved that leg onto `retryWaitMs` too.

Both `it()` blocks now take a timeout **derived from the wait constant** — `RETRY_WAIT_CAP_MS + WAIT_SLACK_MS`, and twice the cap for the two-wait leg — rather than a second literal, so a later change to the wait carries its own budget.

The shape is the defect 2.0.1 fixed, displaced one layer: 2.0.1 stopped the scenario blaming a host for a deadline *the scenario* chose, then let *the harness* choose a shorter one silently, on exactly the durable hosts the widening was written to help.

## [2.0.1] — 2026-09-05 — the webhook durability scenario read the wrong carrier and imposed its own deadline

Two defects in `v2-webhook-durable-delivery`, both reported by a host running against 2.0.0.

**It read the v1 carrier.** `advertisedRetryPolicy()` read `triggerBridge.retryPolicy` and its docstring claimed that was "the only v2 carrier". `spec/v2/facets/webhooks.schema.json` says the opposite in as many words — *"retryPolicy is the v2 carrier of the delivery obligation (was triggerBridge.retryPolicy at v1)"* — so a host correctly advertising the **v2** carrier had its policy read as `null`, and a host on the v1 field was measured against a **different subsystem's** budget. The reporting host advertises 8 on its trigger bridge and enforces 5 on webhook delivery, and could not be honest about both under one borrowed field. Now reads `webhooks.retryPolicy` first and falls back to `triggerBridge.retryPolicy` for the v1 overlap the schema preserves.

**It imposed a 20-second deadline and blamed the host for missing it.** A host whose first backoff is slower than 20 s was recorded `executed-fail` on a core-standard floor row *for being durable*: the retry lands at t+30 s, the window closed at t+20 s, and the assertion said "a 500 MUST be retried" about a host that retried. The wait now derives from the advertised policy — 20 s floor unchanged when nothing is advertised, widening to a 90 s cap for `fixed`/`exponential`. The cap is deliberate: unbounded waiting would let a host that never retries hold the suite open instead of failing.

This is rc.67's poll-cursor defect one file over, and **deterministic rather than flaky** — the instrument's own window, attributed to the host. A scenario must not blame a host for a deadline the scenario chose.


## [2.0.0] — 2026-09-05 — openwop v2

The v2 major. `@openwop/openwop-conformance@2.0.0` and `@openwop/spec-artifacts@2.0.0` are one release under two names — conformance pins the contract package to an exact version, so install both.

**What changed from 1.x, for someone upgrading.** The suite gained `--target-major`; `req('openwop.<id>', …)` is the only assertion form and every `it` records a ledger row; `--certify` emits a signed bundle v3 whose verdict is the certification. Dispositions are the RFC 0148 §A vocabulary — `executed-pass`, `executed-fail`, `skipped`, `inapplicable`, `blocked` — and **a bundle carrying any `blocked` row does not certify**, because `blocked` means the suite could not measure an obligation the host took on. Three profiles ship with machine-checked floors: `openwop-discovery-core`, `openwop-core-standard`, `openwop-conformance-seams-v2`.

**The distinction to internalise before reading a bundle:** `inapplicable` is an obligation the host never took on, `blocked` is one it took on and the suite could not measure, and only the second denies certification. Most of the rc series was spent getting individual scenarios to tell those two apart honestly.

**Cut against the RFC 0167 §F predicates**, all ten machine-true on a live host at the release candidate: Identity, Registers, Closure, Deprecation, Paths, Codemods, Waiver, Witness, Coexistence, Front door. The reference host `openwop-host-v2-reference` certifies all three profiles at 181 / 0 / 0 / 42 / 0.

**Honest limits at the cut.** The only host certified on all three profiles is the steward's own reference example; both production hosts are mid-migration and their remaining distance is capability adverts rather than implementation. No independent-tier host is anchored, so leg (b) of the v1 end-of-support clock does not apply — leg (a) governs, and v1 support runs to at least **2026-12-04**. RFC 0167 §157 recorded in advance that a third-party host is not required at the cut under sole-steward operation.

Full per-release history for `2.0.0-rc.1` … `2.0.0-rc.67`: <https://github.com/openwop/openwop/blob/main/CHANGELOG.md>.


## [2.0.0-rc.67] — 2026-09-05 — a core-standard floor file was flaky, and the flake blamed the host

`v2-poll-cursor-v2` compared **two reads of the same event log** — a full read, then a cursor read — and asserted they agree. But `terminalRun()` waits for the run's *status* to be terminal, and a terminal status does not mean the log has stopped **appending**. A host emitting trailing or vendor rows can add an event between the two reads, and the leg then reports an array mismatch and blames the host for a cursor defect it does not have.

Measured by a peer host: this leg failed **twice under a full-suite run** and passed **6/6 in isolation** on the same revision — the signature of a window widening under load, not of a wrong cursor.

It now re-reads the whole log after the cursor read. If the log is unchanged the two reads straddled a quiet window and the comparison is decidable; if it grew, the suite records `blocked` naming the growth instead of failing, because it could not measure the rule. This matters more than a normal flake: the file is on the `openwop-core-standard` floor, so its flakiness made **certification non-deterministic**.


## [2.0.0-rc.66] — 2026-09-05 — the changelog you are reading had not mentioned this major

**This file went un-updated from `1.156.0` (2026-09-02) through `2.0.0-rc.65`** — twenty-one published releases, and zero mentions of any `2.0.0-rc` in the changelog that ships inside the tarball. If you installed `2.0.0-rc.65` and read its CHANGELOG, you read a document that ended three days before the v2 release series began.

**Why it rotted, and why nobody noticed.** `conformance/package.json` `files` lists `CHANGELOG.md`, which resolves *inside the package* — so the shipped file is `conformance/CHANGELOG.md`. The corpus changelog at the repo root is a **different file with the same name**, it was current the whole time, and every release wrote to it. The file being edited and the file being shipped were not the same file, and nothing compared either to the version being published. `scripts/check-shipped-changelog.mjs` now fails the corpus gate whenever a packed CHANGELOG's newest heading does not equal its own package's `version`, so this cannot recur.

**Where the 2.0.0 release notes actually are.** The full per-release record for `2.0.0-rc.1` … `2.0.0-rc.65` is the corpus changelog: <https://github.com/openwop/openwop/blob/main/CHANGELOG.md>. It is not reproduced here — it is ~180 KB and would be most of the tarball. What the v2 series changed, in one paragraph: the suite gained `--target-major`, a per-`it` requirement ledger with `req()` as the only assertion form, bundle v3 with signing and verification, the three v2 profiles and their floors, and the RFC 0148 §A disposition vocabulary (`executed-pass` / `executed-fail` / `skipped` / `inapplicable` / `blocked`) under which a bundle carrying any `blocked` row does not certify. `@openwop/spec-artifacts` became a required exact-pinned peer.

**This entry exists because a release should say what it shipped.** The gate requires one on every future version, including versions that change nothing worth recording — which then record exactly that.


## [2.0.0-rc.66] — 2026-09-05 — the changelog you are reading had not mentioned this major

**This file went un-updated from `1.156.0` (2026-09-02) through `2.0.0-rc.65`** — twenty-one published releases, and zero mentions of any `2.0.0-rc` in the changelog that ships inside the tarball. If you installed `2.0.0-rc.65` and read its CHANGELOG, you read a document that ended three days before the v2 release series began.

**Why it rotted, and why nobody noticed.** `conformance/package.json` `files` lists `CHANGELOG.md`, which resolves *inside the package* — so the shipped file is `conformance/CHANGELOG.md`. The corpus changelog at the repo root is a **different file with the same name**, it was current the whole time, and every release wrote to it. The file being edited and the file being shipped were not the same file, and nothing compared either to the version being published. `scripts/check-shipped-changelog.mjs` now fails the corpus gate whenever a packed CHANGELOG's newest heading does not equal its own package's `version`, so this cannot recur.

**Where the 2.0.0 release notes actually are.** The full per-release record for `2.0.0-rc.1` … `2.0.0-rc.65` is the corpus changelog: <https://github.com/openwop/openwop/blob/main/CHANGELOG.md>. It is not reproduced here — it is ~180 KB and would be most of the tarball. What the v2 series changed, in one paragraph: the suite gained `--target-major`, a per-`it` requirement ledger with `req()` as the only assertion form, bundle v3 with signing and verification, the three v2 profiles and their floors, and the RFC 0148 §A disposition vocabulary (`executed-pass` / `executed-fail` / `skipped` / `inapplicable` / `blocked`) under which a bundle carrying any `blocked` row does not certify. `@openwop/spec-artifacts` became a required exact-pinned peer.

**This entry exists because a release should say what it shipped.** The gate will require one on every future version, including versions that change nothing worth recording — which then record exactly that.


## [1.156.0] — 2026-09-02 — the event codemap as data (v2 charter Phase 1, tranche 5)

One new corpus-coherence scenario file (471 → 472), not packed:

- `event-codemap-complete.test.ts` — gates on `V1_DIR`; asserts `spec/v1/event-codemap.json` (generated by `scripts/generate-event-codemap.mjs`) has exactly one row per `RunEventType`, every row's payload `$def` exists, and every proposed v2 name is unique, matches the charter's `domain.verb-ed` grammar, and never uses the reserved `core.` prefix. 117 rows; 18 flagged for a C.4 decision (tense, folded segments, `core.` drop). Registered in `SPEC_COHERENCE_SCENARIOS`, `spec-coherence-scenarios.json`, and the `files` negations; the published tarball is unchanged in content.

## [1.155.0] — 2026-09-02 — RFC 0165 `Draft → Active`: `protocolVersions[]`, the Subject record, header dual emission

Three new scenario files (468 → 471) and four added legs, all additive:

- `protocol-versions-array.test.ts` — server-free: the schema declares root `protocolVersions` with the scalar's strict grammar; presence-gated: items match, are unique, contain `protocolVersion`, and profile derivation is unchanged by the array.
- `owner-subject-shape.test.ts` — server-free: `subject.schema.json` compiles; legacy and workload forms accepted; email/whitespace `subjectId` rejected (invariant `subject-record-opaque`); `keyClass` iff saml/scim; both `owner` sub-objects declare `subject` and the `run.started` echo declares `principalKind`.
- `owner-subject-echo.test.ts` — gated on a snapshot carrying `owner.subject`: consistency with the owner triple, actor depth ≤ 4, `run.started` echo, fork copies tenant + subject verbatim.
- Legs: `discovery.test.ts` (standard `ETag` + `If-None-Match` → 304, presence-gated); `webhook-signed-delivery.test.ts` (the `OpenWOP-*` family equals `X-openwop-*` and verifies, presence-gated); `auth-subject-link.test.ts` (legacy subjects never linked — seam-gated, records `blocked`); `identity-owner-shape.test.ts` registers `subject.schema.json`.

## [1.154.0] — 2026-09-02 — the tarball carries the suite and nothing else; the vendored contract is digest-checked (v2 charter Phase 1)

No new scenario file. Three packed changes:

- **Corpus-coherence scenarios and suite self-tests leave the package.** The 28 `SPEC_COHERENCE_SCENARIOS` (they read `spec/v1`, assert nothing about a host, and reported `blocked`/`inapplicable` in every host bundle) and every `src/lib/*.test.ts` are excluded via `package.json` `files` negations; `scripts/check-npm-pack-contents.sh` fails if either returns. The list is published as `conformance/spec-coherence-scenarios.json`. The published layout now collects 1,430 tests across 324 files; the layout gate's floors are re-measured (1,350 / 300).
- **`schemas/CORPUS-STAMP.json` carries per-file SHA-256 digests** of every vendored `api/` and `schemas/` file, written at `prepack`. `src/lib/corpus-stamp.ts` verifies them at global setup in the published layout and **refuses to run on a mismatch** (missing, altered, or extra vendored files are each named); repo layout and pre-1.154.0 stamps report `not checked`, never a silent pass. This removes the mechanism behind the 1.138.1 defect one layer down: a package can no longer identify its contract by a commit hash it cannot check.
- **`--offline` is a declared property:** exactly `fixtures-valid.test.ts` (the only server-free scenario that ships and runs in the published layout). `spec-corpus-validity.test.ts` left the set with the coherence scenarios. Documented in README §"--offline".

## [1.153.0] — 2026-09-02 — per-`it` requirement rows and the requirement registry (RFC 0148 §A / G3; v2 charter Phase 1)

No new scenario file. Three packed changes, all additive to bundle v2:

- **Every test records its own ledger row.** `setup.ts` now records one RFC 0148 §A disposition per `it()` under `openwop.it.<file-stem>.<title-slug>` (`src/lib/requirement-ids.ts`), next to the retained file-level row the floors key on. A test that passes with ≥1 assertion is `executed-pass`; a failure is `executed-fail` with the first error message; a pass with zero assertions takes the gate reason recorded during that test (`softSkip` / `seamAbsent` / `behaviorGate`) or resolves to `blocked`. This is the durable fix for certification gap G8: a file that asserted a positive control and then soft-skipped the requirement no longer certifies the requirement, because the requirement's own row says `skipped`/`inapplicable`/`blocked`.
- **`--certify` emits the per-`it` rows** in `results.requirements[]`, attributed to their scenario file. Existing verifiers accept them (the row shape is unchanged; ids are new). Expect bundles to grow from ~470 rows to ~2,400.
- **`conformance/requirements.json`** (packed) is the generated registry: one record per test with its id, file, line, title, and the `driver.describe` / `req()` citations found in its body. `scripts/generate-requirement-registry.mjs --check` runs in `openwop:check`; a reworded title needs a row in `requirement-aliases.json` or the check fails, so a bundle that cited the old id still resolves. Measured at generation: 1,950 tests in 468 files, 1,927 stable ids, 23 interpolated titles (those rows exist at run time keyed by the rendered title and map to the registry by file+line).
- New `req(id, section, requirement)` helper: a scenario may attach a hand-authored registry id to the current test; it doubles as the assertion message.

## [1.152.0] — 2026-09-02 — v2 charter Phase 0: `--certify` defaults to bundle v2; the RFC 0050 reference suite leaves the scenario file

No new scenario file. Two packed changes:

- **`--certify` emits certification bundle v2 by default** (RFC 0148). `--bundle-version 1` still works through the RFC 0148 migration window (ends 2026-11-10) and prints a deprecation notice; the v1 schema file stays in the package so v1 bundles remain parseable, and is removed at v2.0 (`spec/v1/deprecations.json`).
- **The RFC 0050 §A synthetic-IdP reference suite moved** from `scenarios/auth-saml-profile.test.ts` to `src/lib/saml-idp.test.ts` (RFC 0163 gap G5): it proves the bundled fixture, not a host, and inside a scenario file it recorded an `executed-pass` in every host bundle (certification gap G8). The scenario keeps its host-facing legs; `coverage.md` grades it `host-pending` on the opt-in host-ACS leg. Hosts whose bundles previously counted this file as a pass will see it become `skipped`/`inapplicable` unless they opt into the seam — that is the honest reading.

## [1.151.0] — 2026-09-02 — RFC 0164: the subject-link scenarios gate on the profile pair; the opted-out shape fails

No new scenario file. `auth-subject-link.test.ts` and `auth-subject-link-key-class.test.ts` re-gate every leg on the host advertising **both** `openwop-auth-saml` and `openwop-auth-scim`, not on `capabilities.auth.subjectLinking`, which RFC 0164 makes a derived advertisement. The RFC 0159 advertisement block gains a leg: both profiles advertised ⇒ `subjectLinking === true` and `subjectLinkKey ∈ {opaque-idp, configured-immutable}`, else `executed-fail` citing RFC 0164 §A.3. That is the shape a combined host that opted out used to present, and it used to read `inapplicable` — a host shipping the leaver bypass was invisible to the suite. `src/lib/capabilities-auth-subject-link.test.ts` pins the new schema conditional (both profiles with the flag absent, `false`, or without a key are rejected; with `true` + a class accepted; profile order irrelevant; single-profile hosts unaffected). `capabilities.schema.json` composes the RFC 0163 and RFC 0164 conditionals under `allOf`; `coverage.md` rows re-worded. No production host advertises both profiles, so no host's recorded evidence changes.

## [1.149.0] — 2026-09-02 — RFC 0163 `Active → Accepted` (tier-1 witness)

No scenario change; `coverage.md` (packed) moves the `auth-subject-link-key-class.test.ts` behaviour grade from `host-pending` to host-pass, so the published tarball content changes and the identity gate asks for a bump. The reference host (openwop-app #3614, `2f6ca969d`, ADR 0620) emits `subjectLinkKey: "opaque-idp"` from the same gate as `subjectLinking`, reconstructs the suite's signed `<saml:Issuer>` in its validator, binds the SCIM connection to an IdP entityID (`idpUrl` accepted on the provision seam, SSRF-guarded), and refuses a cross-IdP identifier collision with `401 subject_link_trust_root_mismatch` on the validate seam and with no session on the production ACS. The host widened its seam SSRF allowlist to the second synthetic IdP first, so the cross-root negative is refused on trust root rather than on origin — sabotage-verified. Single-witness under the bootstrap waiver; no tier-2/3 host advertises `subjectLinking`.

## [1.148.0] — 2026-09-01 — RFC 0163 `Draft → Active`: classes not attributes, schema conditional, fixture proof out of the scenario

No new scenario file (suite file count unchanged); published content changes, so the identity bump is a minor. Three things move.

**The enum names classes, not vendor attributes.** `capabilities.auth.subjectLinkKey` is now `{opaque-idp, configured-immutable}`; the `Draft` set `{opaque-idp, oid, immutable-id}` carried two Entra ID attribute names that the suite could not tell apart (its only check is membership), and the RFC's own gap register was already anticipating a fourth. `configured-immutable` absorbs both under the §A.1 conjunctive predicate. 1.147.0 was never published, so no consumer ever accepted the old members.

**The co-requirement is in the schema.** `capabilities.schema.json` gains `if subjectLinking:true then required [subjectLinkKey]` under `auth`. The `Draft` left this in prose and recorded the hole as its own risk R5 — a `subjectLinking:true` document with no key was schema-valid, so a host self-certifying against the bare schema read as passing. The conditional fires only on a flag no production host emits, which is a tightening of an unemitted shape, not a closure of a server-emitted one. Pinned server-free in `src/lib/capabilities-auth-subject-link.test.ts` (missing key rejected, `email` rejected, the two retired names rejected, both members accepted, absent/false unaffected).

**The fixture proves itself in `src/lib`, not in the scenario.** The four two-trust-root self-tests that 1.147.0 put inside `auth-subject-link-key-class.test.ts` moved to `src/lib/saml-idp.test.ts` (plus a sixth: a post-signing Issuer swap MUST NOT verify — the §B.1 "inside the signed element" requirement, witnessed rather than asserted). Inside the scenario they were the G8 shape exactly: on every host that does not advertise `subjectLinking`, the advertisement legs soft-skip `inapplicable`, the fixture legs pass with assertions, and the file resolves to `executed-pass` — a witnessed pass about a fixture, credited to a host the file never examined. `src/lib` tests run in the published suite and produce no ledger row, the same reason `oidc-issuer.test.ts` lives there. The RFC 0050 `auth-saml-profile.test.ts` reference-suite block has the same shape and is recorded as RFC 0163 gap G5 for its own PR, since moving it changes RFC 0050's recorded evidence.

Also: three `subject-link-*` invariants registered (RFC 0159 had a threat-model row and no invariant); `coverage.md` gains the two subject-link rows it was missing; `host-sample-test-seams.md` documents the `idpUrl`, `externalId`, and `link`/`linkKey` fields the two scenarios already sent and the `authenticated`/`linkedDenied` response the validate seam already returned; the "RFC 0048 §D owner-echo determinism" citation that RFC 0159, RFC 0163 and `auth-profiles.md` relied on is corrected — §D is "Cross-workspace isolation"; the echo is §C and the determinism is RFC 0006.

## [1.147.0] — 2026-09-01 — RFC 0163 §B two-trust-root fixture (gap G-fixture)

No new scenario file (suite file count unchanged): un-stubs the RFC 0163 §B same-IdP-trust-root behavioral leg in `auth-subject-link-key-class.test.ts`, which had been a phased `blocked` soft-skip pending the fixture. The bundled synthetic SAML IdP (`src/lib/saml-idp.ts`) is extended to carry a **distinct trust root** per instance: `createSyntheticSamlIdp({ entityID })` now stamps a **signed** `<saml:Issuer>` into every assertion (inside the signed canonical element, so it cannot be swapped post-signing), exposes `.entityID`, and adds `issuerOf()`. Two instances (distinct entityID + distinct signing key) model two independent IdPs that can mint an assertion for the **same** opaque subject id (an identifier collision) while remaining cryptographically and by-issuer distinguishable — the fixture RFC 0163 gap G-fixture called for.

The §B scenario now carries two forms: a **server-free reference suite** proving the fixture (executable now — distinct entityIDs, both IdPs mint the colliding subject, the assertions carry different signed Issuers, and IdP-A rejects IdP-B's cross-root assertion with `bad-signature`); and a **live black-box leg** over the host's SCIM+SAML seams — a same-IdP positive control (must link, which guards the negative against vacuity) paired with the §B.1 cross-IdP collision that MUST NOT link. The live leg is opt-in via `OPENWOP_TEST_SAML_IDP_URL` (IdP-A, also the SCIM lane's IdP) + `OPENWOP_TEST_SAML_IDP_URL_B` (IdP-B) + `OPENWOP_TEST_SCIM_URL`, soft-skipping (`inapplicable`) until a host wires the two-trust-root seam and gated on `capabilities.auth.subjectLinking`. Existing RFC 0050 SAML variant coverage is unaffected (the signed Issuer is threaded through sign+verify consistently; all 6 negatives + valid still pass). RFC 0163 stays `Draft`; this makes its §B leg executable-when-seamed without flipping its status.

## [1.81.0] — 2026-08-12 — RFC 0149 §D lifecycle coherence

Adds one scenario (suite 420 → 421): `rfc-lifecycle-coherence.test.ts`, three always-on server-free legs. §D asks the corpus generator to fail when an `Accepted` RFC "retains an unresolved acceptance blocker not explicitly carried". The obvious rule — every box ticked before `Accepted` — was measured and rejected: of 141 `Accepted` RFCs, 42% ticked all, 25% ticked none, 24% ticked some, so a blanket gate fails **69 RFCs on its first run**, and a gate that fires 69 times gets disabled rather than fixed. The follow-up hypothesis (that the partially-ticked RFCs were a blocker backlog) also failed on reading them: every trailing item in `0027`/`0040`/`0041` is deliberately unticked **and annotated with why**, which *is* §D's "explicitly carried", just in a parenthetical rather than a register row. **Shipped rule: annotated vs bare, not ticked vs unticked** — an unticked item with no explanation is indistinguishable from one nobody checked. Scoped to RFCs ≥ 0147 so it binds the cohort that proposed it, with a leg asserting exactly that; earlier RFCs are the dated record of a period when the convention did not exist, and the boundary is asserted so a new RFC cannot inherit the exemption. All 67 bare items across 0147–0156 were annotated to land it. The non-vacuity guard is load-bearing here because **the gate's passing state and its broken state look identical**. Sabotage-verified.

## [1.80.0] — 2026-08-12 — RFC 0149 §E canonical-family shadowing

Adds one scenario (suite 419 → 420): `discovery-canonical-family-no-shadow.test.ts`, three always-on server-free legs, plus invariant `discovery-canonical-family-no-shadow`. RFC 0073 puts canonical families at the document root and `host-extensions.md` puts vendor surface under `x-host-*` / `vendor.*` / `private.*`; together that is what makes discovery negotiable. **Nothing forbade a canonical family name appearing inside the namespaced region** — `vendor.acme.auth`, or an `x-host-acme-*` object carrying its own `interrupts` — so a consumer that merges vendor surface over the root before negotiating reads a vendor's `auth` block as *the* auth contract. `host-extensions.md` already tells clients to treat extension surface as opaque, but **that binds the consumer, not the host publishing the collision**. Second leg: no discovery example may carry credential material, since discovery is served credential-free to anonymous callers. The family list is **read from `capabilities.schema.json`** rather than hand-listed. The corpus was already clean, so this is a guardrail rather than a repair and was **sabotage-verified rather than red-before-green**.

## [1.79.0] — 2026-08-12 — RFC 0149 §C `protocolVersion` grammar

Adds one scenario (suite 418 → 419): `protocol-version-grammar.test.ts`, twenty always-on server-free legs. The field was specified **three incompatible ways at once**: `capabilities.schema.json` said `minLength: 1`, this suite's own `isCore` predicate tested `startsWith('1.')`, and prose called it semver while every example showed two components. So `"v1.0"`, `"1.0.0"`, and `"banana"` all validated — and `"1.0.0"` additionally **derived `openwop-core`**, meaning the predicate deciding openwop-compatibility was looser than the schema every host validates against. Comparison needs an integer major and minor; neither is extractable from an unconstrained string. Now `^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$` in the schema, in `profiles.ts`, and in `version-negotiation.md`, with a leg asserting the schema pattern and the predicate are the same string. Closes gap V2, open since v1.0.

## [1.78.0] — 2026-08-12 — RFC 0150 §D multi-region effect vocabulary

Adds one scenario (suite 417 → 418): `multi-region-effect-vocabulary.test.ts`, eight always-on server-free legs, plus invariant `multi-region-stale-owner-no-effect`. **`crossRegion: "strict"` was a latency claim in an effect-safety slot** — documented as bounded read-visibility while sitting atop a ladder implementers read as effect safety, though a host replicating at 0 ms can still issue duplicate effects from two regions. Removed rather than renamed to `fenced-effects`, because a rename would promote every existing advertisement into a claim no host substantiated. **`partitionRecoveryStrategy` advertised rules violating two MUSTs already in force**: `last-writer-wins` and `first-writer-wins` are time-ordered, but the annex MUSTs lex-min(runId) and a reproducible survivor, and under a partition there is no shared clock. Both removed; `lexicographic-min-run-id` added. Wire change to the advertised enum, landed as a clean break because no hosts are deployed.

## [1.77.0] — 2026-08-12 — RFC 0150 §B logical effect identity v2

Adds one scenario (suite 416 → 417): `effect-identity-composition.test.ts`, six always-on server-free legs, plus invariant `logical-effect-id-retry-stable`. `spec/v1/idempotency.md` specified the Layer-2 key as `sha256(runId ':' nodeId ':' attempt ':' providerKey)` while the same document promised a retried call's identity "is identical" — **both cannot hold**. A retry counter in the preimage gives every retry a fresh key, so the invocation log never hits, and because the engine injects that value as the provider's `Idempotency-Key`, it sends Stripe or OpenAI a different key each attempt, defeating the provider-side dedup the same paragraph invokes as its safety net. **The same defect was already recorded one layer down** as `idempotency-key-deterministic`, fixed in the `core.openwop.http` node pack at 1.1.2. v1.2 specifies the domain-separated, tenant-bound composition over a `logicalInvocationOrdinal` that MUST NOT change across retries.

## [1.76.0] — 2026-08-12 — RFC 0149 §B discovery-example root layout

Adds one scenario (suite 415 → 416): `capability-example-root-layout.test.ts`, three legs, server-free, skipped under the published layout. Eight `spec/v1` examples — several under headings like "Capability advertisement (normative)" — showed the deprecated top-level `capabilities` wrapper, so the corpus taught in normative voice a document shape RFC 0073 Phase 4 grades as non-conformant. **No gate caught it because a fenced example is prose to every validator in the corpus.** All eight unwrapped. Authoring-time only; runtime tolerance untouched. The historical carve-out is asserted rather than assumed — every `RFCS/` example still showing the wrapper is numbered below 0073.

## [1.75.0] — 2026-08-12 — RFC 0148 §C certification floor enforcement

Adds one scenario (suite 414 → 415): `certification-floor-enforcement.test.ts`, six always-on server-free legs. `PROFILE_FLOOR_SCENARIOS` defined a floor for `openwop-core-standard` alone, and `verifyBundleProfile()` derived `floorProven` from `missingFloor.length === 0 && prefixOk` — **both vacuously true over an absent floor**, so every other profile passed RFC 0089 §B(2) having been checked against nothing. Floors were transcribed from `profiles.md`, which already named them. **An empty floor and an unwritten floor are now different values** (`discoveryOnly` vs `floorUnspecified`). A live test asserting the committed reference bundle was ACCEPTED was inverted — it had been passing only because the floor was undefined.

## [1.74.0] — 2026-08-11 — RFC 0149 §A canonical OpenAPI path resolution

Adds one scenario (suite 413 → 414): `openapi-resolved-paths.test.ts`, three legs including a guard. The canonical `servers[].url` ended in `/v1` while every versioned path key also began `/v1`, so generic resolution produced **`/v1/v1/*` for 44 operations**. The red run surfaced a consequence the RFC had not anticipated: `/.well-known/openwop` is a path key in the same document, so it resolved to `/v1/.well-known/openwop` — **a client generated from the canonical contract could not perform discovery at all**, which is worse than a mis-resolved operation because discovery is the bootstrap. Editorial: the reference SDKs already issued `/v1/*` against a bare base URL, so the SDKs and the OpenAPI document disagreed and the SDKs were correct.

## Gap: 1.59.0 – 1.73.1

**These releases have no entry here.** This file went unmaintained from `1.58.0` (2026-07-23) while the package advanced to `1.73.1`, and the entries above resume at `1.74.0`. The missing range is not reconstructed rather than guessed at: the authoritative record for those suite versions is the root [`CHANGELOG.md`](../CHANGELOG.md), which tracked every landing. Fabricating plausible entries would make this file assert knowledge it does not have, which is the failure mode the RFC 0147 program exists to close — so the gap is named instead.

## [1.58.0] — 2026-07-23 — RFC 0135 workflow-chain `internal` visibility flag

Adds one scenario (suite 400 → 401) for **RFC 0135 — workflow-chain gallery visibility (`internal` chains)**: `workflow-chain-internal-flag.test.ts`, all legs always-on and server-free: the manifest schema's §WorkflowChain carries a boolean `internal` property; a chain declaring `internal: true` validates (and absent stays valid — absent ⇒ false); a non-boolean `internal` is rejected by the schema; and the spec (`workflow-chain-packs.md` §"Chain visibility (RFC 0135)") pins the two normative rules — a host's default template-gallery/picker listing MUST omit `internal: true` chains, and `internal` is presentational only, NOT an authorization boundary. The gallery-omission behavior itself has no normative wire listing endpoint, so it is witnessed at the reference host (host regression test) per RFC 0135 §Conformance, not over the wire. Spec minor bumps (one new optional manifest field), so the suite minor bumps.

## [1.57.0] — 2026-07-23 — RFC 0134 edge-condition truthy/falsy operators

Adds one scenario (suite 399 → 400) for **RFC 0134 — edge-condition `truthy` / `falsy` operators**: `edge-condition-truthy-falsy.test.ts`. **§A always-on corpus legs** (server-free): the `EdgeCondition.type` enums in BOTH `schemas/workflow-definition.schema.json` and the inlined `schemas/workflow-chain-pack-manifest.schema.json` include `truthy` + `falsy`; a truthy/falsy condition with a `left` path and NO `right` operand validates against the manifest schema; and the spec (`workflow-chain-packs.md` §"Edge-condition operators (RFC 0134)") pins the required-`left` / ignored-stray-`right` / skipped-upstream-is-falsy semantics that reject-safe fan-in wiring depends on. **§B capability-gated host-mapping leg** (soft-skip without a live host; hard-fail under `OPENWOP_REQUIRE_BEHAVIOR=true`): a host expanding chains maps the wire operators through its edge-condition transform onto the expanded workflow — witnessed 4/4 non-vacuously on the openwop-app tier-1 reference host (rev `c8854cb5`, PR openwop-app#2438) at the RFC's `Active → Accepted` graduation. Spec minor bumps (two new optional enum members, additive per `COMPATIBILITY.md` §2.1), so the suite minor bumps.

## [1.56.0] — 2026-07-22 — RFC 0133 workflow-chain composition

Adds five scenarios (suite 394 → 399) for **RFC 0133 — Workflow-chain composition (sub-chains + produced variables)**, backed by the extended reference library `lib/workflow-chain-expansion.ts` (`expandChainTree` / `mintChildWorkflowId` / `emitProducedVariables` / `validateVariableReads` + the `SubChainCycleError` / `SubChainUnresolvedError` / `VariableUndeclaredError` classes). **Three always-on server-free scenarios** (the pure-library algorithm is the spec): `chain-subchain-sibling.test.ts` — a parent chain composing a sibling child co-registers both, mints a deterministic child id from `(parentExpansionId, childChainId)`, rewrites the parent's `config.subChainRef` → the minted child `config.workflowId` (dropping the transient key), and dedups a doubly-referenced child to one registration; `chain-subchain-cycle-rejected.test.ts` — the **public witness for the protocol-tier `sub-chain-expansion-bounded` invariant**: a self-composing chain AND a nesting past `maxDepth` both reject `sub_chain_cycle`, an acyclic tree within the bound expands, an unresolvable ref rejects `sub_chain_unresolved`; `chain-produced-var-roundtrip.test.ts` — `producedVariables` emit into `variables[]` as run-scoped entries (name + type, no value), a declared/materialized-param read validates, an undeclared read rejects `variable_undeclared`. **Two capability-gated scenarios** (gate: `capabilities.workflowChainPacks.subChains.supported`; soft-skip until a reference host wires runtime child dispatch, hard-fail under `OPENWOP_REQUIRE_BEHAVIOR=true`): `chain-subchain-fanout.test.ts` — always-on manifest-shape legs (a `core.dispatch` child-run over a `subChainRef` validates; a concrete `config.workflowId` in a fragment is rejected by the schema `not`-guard) + the gated child-fan-out leg (behavioral home of the reference-impl-tier `sub-chain-child-tenant-scoped` invariant); `chain-subchain-unsupported-refused.test.ts` — an always-on corpus-contract leg (the 422 refuse-not-flatten rule is pinned) + the gated host-refusal leg. Spec minor bumps (new optional `subChains`/`producedVariables`/`config.subChainRef` + the `subChains` capability sub-block), so the suite minor bumps.

## [1.55.1] — 2026-07-22 — RFC 0132 anonymous-actor witness (scenario correction)

Corrects `anonymous-actor-no-secret-reach.test.ts` after running it against the first live host. The cross-tenant leg wrongly assumed a conformant host would *attempt* a caller-supplied cross-tenant read and then deny it; per RFC 0132 §A.2 the caller MUST NOT be able to influence the tenant, so a conformant host **neutralizes** the attempt by scoping to the surface's own tenant (it never resolves to the caller-supplied tenant). The assertion now accepts *denied OR neutralized* (the resolved `owner.tenant`/decision `resource` MUST NOT be the caller-supplied tenant) and only requires an empty result on the denial path. No scenario count change (394). This is the correction that made the RFC 0132 witness green: the five gated behavioral scenarios passed **10/10 non-vacuously** under `OPENWOP_REQUIRE_BEHAVIOR=true` against the openwop-app tier-1 reference host (rev `03d06d1f2`), graduating the five `anon-actor-*` SECURITY invariants reference-impl → protocol tier (RFC 0132 `Active → Accepted`).

## [1.55.0] — 2026-07-22 — RFC 0132 anonymous-actor authorization

Adds six scenarios (suite 388 → 394) for **RFC 0132 — Anonymous-actor authorization for public agent surfaces**. Always-on server-free layer: `anonymous-actor-shape.test.ts` validates the `capabilities.anonymousActor` advert (`supported` const-true + `tiers` non-empty subset + the §B.2 `writeEgressControls`-iff-`bounded-write-egress` `if/then/else` conditional + `failClosed` const-true, closed), the negatives (`tiers:[]`; write-tier-without-control; controls-without-write-tier; `supported:false`; unknown property), `run-snapshot.owner.principalKind` accepting `"anonymous"` + rejecting `"guest"`, and the anon audit reusing the existing RFC 0049 `authorization.decided` payload (no new event). Five capability-gated behavioral scenarios (`anonymous-actor-default-deny`, `-no-secret-reach`, `-egress-guarded`, `-write-gated`, `-audit-opaque`) drive the host-extension seam `GET/POST /v1/host/sample/anon-surface/{tools,dispatch}` (`lib/anonymousActor.ts`) and soft-skip until a host wires a tool-enabled public surface (hard-fail under `OPENWOP_REQUIRE_BEHAVIOR=true`). These are the RFC 0132 → Accepted witnesses: each backs a `SECURITY/invariants.yaml` reference-impl-tier invariant that graduates to protocol tier once a host (openwop-app tier-1) passes the scenario non-vacuously. Spec minor bumps (new optional `anonymousActor` capability + optional `owner.principalKind`), so the suite minor bumps.

## [1.54.0] — 2026-07-06 — RFC 0129 data-residency admission control

Adds `data-residency-admission.test.ts` (suite 386 → 387) for **RFC 0129 — Data-residency**. Always-on server-free layer: `capabilities.dataResidency` family shape (`supported` const-true + `regions` non-empty array, closed); `residency.schema.json` (`region` REQUIRED, closed); `residency_unavailable` registered in `rest-endpoints.md`. Capability-gated behavioral legs drive the NORMATIVE `POST /v1/runs` endpoint (no host-sample seam): an ADVERTISED region MUST NOT be rejected `residency_unavailable` (accept iff advertised); an UNADVERTISED region MUST be rejected with `{error:{code:"residency_unavailable"}}` at HTTP one-of 400/404/422 and create NO run (fail-closed; advertise-only-what-you-honor — a hollow advert that accepts an unadvertised region fails). The physical-confinement §4 SHOULD is deliberately NOT tested (unobservable over the wire). Gate: `dataResidency` advertised (soft-skip absent; hard-fail under `OPENWOP_REQUIRE_BEHAVIOR=true`). This is the RFC 0129 → Accepted bar (single-witness: openwop-app tier-1).

## [1.53.1] — 2026-07-06 — fix: purpose-propagation behavioral legs are seam-gated, not advertisement-gated

`purpose-propagation.test.ts`'s four two-hop behavioral legs gated on `capabilities.purposePropagation.supported` being advertised. That made a non-vacuous graduation witness impossible: RFC 0128 is `Active`, and `capabilities.md` §purposePropagation prohibits advertising `purposePropagation.supported:true` until it reaches `Accepted` — so under `OPENWOP_REQUIRE_BEHAVIOR=true` an honest-off host could only soft-skip (vacuous), yet an advertising host would breach the pre-Accepted prohibition. Re-gated the legs onto **seam availability** (the `POST /v1/host/sample/purpose-propagation/forward` seam returning non-404) instead of the advert — matching how RFC 0122's `self-hosted-runner.test.ts` behavioral legs are seam-gated and witnessed non-vacuously with `selfHostedRunner.supported:false`. The host now witnesses honest-OFF: the seam runs behind its feature flag, the assertions execute against real onward/dropped output, and non-vacuity is proven by the live seam + the steward's independent curl. No scenario-count change (386); schema-probe layer + RFC 0127 scenario unchanged.

## [1.53.0] — 2026-07-06 — RFC 0127 streaming/CDC trigger sources + RFC 0128 purpose-propagation labels (CDP Track-2)

Adds `trigger-stream-cdc-sources.test.ts` + `purpose-propagation.test.ts` (suite 384 → 386) for the two `Active` CDP Track-2 RFCs.

**`trigger-stream-cdc-sources.test.ts` (RFC 0127, `trigger-bridge.md` §F.5).** Always-on server-free layer: the canonical `stream` + `change` TriggerEvent fixtures validate; a `change` event WITHOUT `op` fails (REQUIRED, schema-enforced in the `ChangeEvent` $def); an out-of-enum `op` fails; the §F.1 exactly-one rule extends to the new sources; a registration accepts `source:"stream"`/`"change"`; the capabilities enums (`triggerBridge.sources[]` + `ingestion.externalSources[]`) pin both values. Capability-gated behavioral legs (gate: `triggerBridge.ingestion` advertised; the new-source calls soft-skip on a pre-RFC-0127 host and are REQUIRED once `externalSources[]` advertises the source — advertise-only-what-you-honor): `POST /v1/host/sample/trigger-bridge/ingest` with `stream`/`change` bodies → schema-valid delivered envelope + SR-1 content-free durable event (body-canary assertion: the broker message / CDC row body has no slot on the event log); `POST /v1/host/sample/trigger-bridge/deliver` `{scenario:"dedup", source:"stream"}` → `(topic,partition,offset)`-keyed redelivery is effectively-once (§C-1 floor reused verbatim).

**`purpose-propagation.test.ts` (RFC 0128, `capabilities.md` §purposePropagation + `a2a-integration.md` §"Purpose-propagation labels").** Always-on layer: a labelled TriggerEvent validates / a non-array label fails; absent vs `[]` are both wire-valid distinct states; the `capabilities.purposePropagation` family requires `supported` and closes its shape. Capability-gated behavioral legs via the NEW two-hop seam `POST /v1/host/sample/purpose-propagation/forward` (the suite plays hop A — labelled sender — and hop C — onward receiver — around the host at B; soft-skips on 404/405, REQUIRED once `purposePropagation.supported` is advertised): (1) a forwarded label arrives ⊆ what B received (re-emit; MAY narrow, MUST NOT widen — silent loss fails, the promise is propagation); (2) a derived merge of `["analytics","marketing-email"]` + `["analytics"]` arrives ⊆ `["analytics"]` (multi-input never-widen — transformation does not launder a grant); (3) an unlabelled input adds no constraint; (4) `[]`-labelled data is fail-closed dropped from onward emission with an unlabelled twin as the positive control. The internal-use restriction (RFC 0128 §4) is deliberately NOT tested — not observable over the wire.

Two new fixtures (`trigger-event-stream`, `trigger-event-change` — the latter carries a `permittedPurposes` label) cataloged in `fixtures.md` and swept by `fixtures-valid.test.ts`. Both behavioral suites are the graduation bar halves: 0127 single-witness (openwop-app, per the 2026-07-06 architect ruling), 0128 tier-2-first (MyndHyve attempt precedes any single-witness fallback).

## [1.48.0] — 2026-07-02 — RFC 0122 self-hosted runner (remote-driven local execution)

Adds `self-hosted-runner.test.ts` (suite 381 → 382) for **RFC 0122 — Self-hosted runner** (the OPTIONAL `selfHostedRunner` capability + the runner↔host channel: a host routes a run's per-step model/tool dispatch to a user-controlled runner that dials OUT and holds local credentials the host cannot reach). The public test for the two protocol-tier invariants `runner-credential-non-transit` + `runner-output-untrusted-transport`.

Three tiers. The **always-on, server-free schema layer** asserts the wire shape: `capabilities.schema.json` declares `selfHostedRunner` as a closed object with required `supported:boolean`; `self-hosted-runner-dispatch-frame.schema.json` pins `{runId, stepId, seq, kind, inputs}` with an **integer dispatch cursor** (distinct from the event-log sequence) and a `{model,tool}` kind enum; `self-hosted-runner-result-frame.schema.json` pins `{runId, stepId, seq, output}` closed (the schema-level `runner-credential-non-transit` rail — a runner cannot smuggle a credential field onto a result); `self-hosted-runner-registration.schema.json` pins `{runnerId, subject, capabilities}` closed. The **advertisement-gated** leg asserts a live `selfHostedRunner` block is well-formed (`supported` boolean; `dispatchKinds ⊂ {model,tool}`). The **capability-gated behavioral** legs drive the `POST /v1/host/sample/runner/{register,dispatch}` seams (`host-sample-test-seams.md` §19): a dispatch for a subject with no runner MUST fail retriably with `runner_unavailable` and MUST NOT fall back to another subject's runner (subject-first isolation), and a redelivered `{runId, stepId}` MUST be dropped (`deduped:true`), not re-executed (at-most-once). Cast-free. Soft-skips on absent `capabilities.selfHostedRunner.supported` or `404` on the seam (RFC 0122 stays `Active` — no host advertises the capability until it is `Accepted`; the openwop-app ADR 0182 Phase 5 arm + a myndhyve second arm are the path).

## [1.47.0] — 2026-07-01 — RFC 0121 subscription-reuse provider auth mode

Adds `aiproviders-subscription-scope.test.ts` (suite 380 → 381) for **RFC 0121 — Subscription-reuse provider auth mode** (the `"subscription"` value on the `aiProviders.authModes` closed enum) and updates the hard-coded enum list in `byok-auth-modes.test.ts` to the five-mode set. The public test for the protocol-tier invariant `subscription-credential-user-scope-only`. Always-on enum-shape leg + `§B.7` advertisement-gated in-`byok` consistency + `§B.8` bind-seam-gated tenant-scope rejection (`credential_scope_forbidden`) via `POST /v1/host/sample/credentials/bind`, soft-skipping on 404.

## [1.46.0] — 2026-06-29 — RFC 0120 connection-pack `apiHosts` credential-egress allow-list

Adds `connection-pack-apihosts.test.ts` (suite 379 → 380) for **RFC 0120 — Connection-pack provider `apiHosts`** (the optional `provider.apiHosts` credential-egress allow-list on the RFC 0095 connection-pack manifest + the `reach: openapi ⇒ apiHosts` conditional MUST). The public test for the two protocol-tier invariants `connection-pack-api-host-shape` + `connection-pack-egress-host-bound`.

Two always-on, server-free layers assert the wire shape + the matching rule. The **schema legs** (`connection-pack-manifest.schema.json`) validate the canonical `connection-pack-apihosts-valid` fixture (an `openapi`-reach `meta-ads` provider declaring `apiHosts: ["facebook.com"]`), reject an `openapi`-reach provider that omits `apiHosts` (the provider-level conditional-MUST `allOf`), and reject IP-literal / wildcard / port-bearing / single-label / uppercase entries (the `connection_pack_invalid_api_host` shape). The **matching-rule legs** assert the §Manifest item-10 dot-anchored eTLD+1 suffix-containment rule: an entry admits itself and its subdomains, a pack MAY declare a tighter exact host that does not admit siblings, and a non-match fails closed with **no substring/suffix/prefix escape** (`notexample.com` / `evil.com` / `example.com.evil.com` MUST NOT match `example.com`). The capability-gated behavioral leg drives the new `POST /v1/host/sample/connection-packs/egress-check` seam (`host-sample-test-seams.md` §10): a credential-bearing egress to an `apiHosts` match is PERMITTED, a non-match is FAIL-CLOSED. Cast-free. Soft-skips on absent `capabilities.connections.packsSupported` or `404`/`403` on the seam (RFC 0120 stays `Active` pending the openwop-app witness re-measure against this published suite).

## [1.45.0] — 2026-06-28 — RFC 0118 parallel sub-workflow fan-out and join

Adds `dispatch-fanout-parallel.test.ts` (suite 378 → 379) for **RFC 0118 — Parallel sub-workflow fan-out and join** (the additive `fanOutPolicy: 'parallel'` enum value plus the optional `joinPolicy` object and `maxConcurrency` on `DispatchConfig`, the `core.dispatch.fanOut` / `core.dispatch.join` run-events, and the `capabilities.dispatch.{fanOutPolicies,joinModes,maxFanOut}` descriptors — closing RFC 0007 §K3).

Two always-on, server-free schema layers assert the wire shape: `dispatch-config.schema.json` accepts a valid `parallel` config (each `joinPolicy.mode` of wait-all/quorum/first/race, `maxConcurrency`), rejects an unknown `fanOutPolicy`/`mode`/`onChildFailure`, rejects `additionalProperties` on `joinPolicy` and a non-positive `maxConcurrency`, and keeps a pre-RFC-0118 config valid (additive); the `dispatchFanOut` / `dispatchJoin` event `$defs` (`run-event-payloads.schema.json`) validate well-formed payloads, enforce `fanOutPolicy` const `"parallel"` + `childCount ≥ 2`, and require the replay-deterministic `mergeOrder` on the join. The capability-gated behavioral legs drive the `POST /v1/host/sample/dispatch/fanout` seam (a wait-all/collect join over all-completing children → `joinOutcome: 'satisfied'` + a full `children[]` + a recorded `mergeOrder`) and the un-gated registration-rejection leg (a host advertising `dispatch.fanOutSupported: false` MUST reject `fanOutPolicy: 'parallel'` with a 4xx `validation_error`). Cast-free. Soft-skips on absent `capabilities.dispatch.fanOutSupported` / `"parallel"` not in `fanOutPolicies`, or `404`/`403` on the seam (RFC 0118 stays `Active` pending host witnesses).

## [1.44.0] — 2026-06-27 — RFC 0117 front-end plugin packs

Adds `frontend-plugin-packs.test.ts` (suite 377 → 378) for **RFC 0117 — Front-End Plugin Packs** (the `kind: "frontend-plugin"` registry pack + the OPTIONAL `capabilities.uiPlugins` capability for signed, SANDBOXED UI extensions loaded in a cross-origin isolated iframe over the closed `ui-plugin/1` host-RPC boundary).

Two always-on, server-free schema layers assert the wire shape: `frontend-plugin-manifest.schema.json` validates a well-formed manifest, rejects a backend `runtime` member (a plugin is sandboxed UI, not a node entry), rejects a `uiPlugins[]` entry missing `entry`, rejects an `entry` path-traversal (`..`), rejects a `hostApi` method outside the closed allowlist (`frontend-plugin-rpc-allowlist`), and rejects an empty `uiPlugins[]`; `ui-plugin-message.schema.json` validates a version-bearing `artifact.write` request + the `artifact_conflict` + `currentVersion` conflict response (the optimistic-concurrency `version` token, §Concurrency), rejects an out-of-allowlist `method`, rejects a non-`ui-plugin/1` protocol tag, and rejects any credential-named envelope field (`additionalProperties:false` — `frontend-plugin-no-byok`). The capability-shape leg asserts a host advertising `uiPlugins` pins `isolation` to `cross-origin-iframe` (`frontend-plugin-isolation`). The capability-gated behavioral legs drive the `POST /v1/host/sample/ui-plugin/rpc` seam: an undeclared method → `method_not_allowed`; a stale `artifact.write` → `artifact_conflict` + `currentVersion` with no persist. Soft-skips on absent `capabilities.uiPlugins.supported` or `404`/`403` on the seam (RFC 0117 stays `Active` pending host witnesses; the openwop-app reference host is the first witness). Cast-free (no `as any` / `@ts-ignore`). The public test for the protocol-tier invariants `frontend-plugin-isolation` / `-egress` / `-rpc-allowlist` / `-no-byok`.

## [1.43.0] — 2026-06-26 — RFC 0116 portable prompt-prefix cache

Adds `prompt-prefix-cache.test.ts` (suite 376 → 377) for **RFC 0116 — Portable Prompt-Prefix Cache** (the optional, tenant-namespaced `cachePrefixId` hint on `ctx.aiEnvelope.generate`, the new provider-scoped `aiProviders.promptPrefixCache` capability, and the cost-only `provider.usage.cacheReadTokens`/`cacheWriteTokens` witness).

The advertisement-shape leg asserts `aiProviders.promptPrefixCache.supported` is a boolean and `providers` is an array when present (provider-scoped, not universal). The behavioral legs drive the host's real envelope/provider generate path through the OPTIONAL `POST /v1/host/sample/ai/generate` seam (`host-sample-test-seams.md` §16) and assert: **(a) outcome-invariance** — a generate with `cachePrefixId` and a control without produce the same accepted envelope + identical `provider.usage.inputTokens`/`outputTokens` (`cachePrefixId` is a cost hint, never semantic — replay-invariant); **(b) cache hit observable** — a repeat generate for the same tenant + id shows `cacheReadTokens > 0` while input/output tokens stay invariant; **(c) cross-tenant isolation** — tenant B's first use of tenant A's `cachePrefixId` shows `cacheReadTokens == 0` (the public test for the protocol-tier `prompt-prefix-cache-cross-tenant-isolation` invariant: the host MUST key its provider context cache by `(resolved tenant, cachePrefixId)`, never global — cross-tenant sharing is context leakage); **(d) secret-free** — the cost-only cache-token fields are integers carrying no prompt substrings (SR-1). Cast-free (no `as any` / `as unknown as` / `@ts-ignore`). Soft-skips on absent `aiProviders.promptPrefixCache.supported` or `404`/`405` on the seam, since RFC 0116 defers reference-host impl as provider-gated (needs a provider that offers prefix caching). The `cacheReadTokens`/`cacheWriteTokens` fields are explicitly replay-non-asserted (like `costEstimateUsd`); `inputTokens`/`outputTokens` replay semantics are untouched.

## [1.42.0] — 2026-06-26 — RFC 0114 A2UI surface deltas

Adds `a2ui-surface-delta-transport.test.ts` (suite 375 → 376) for **RFC 0114 — A2UI Surface Deltas** (the opt-in, host-side RFC 6902 delta TRANSPORT over the recorded `ui.a2ui-surface` envelope — the recorded envelope stays the full surface, the host MAY deliver delta frames over the run event stream to subscribers that negotiate `?a2uiDelta=1`).

The always-on legs (Ajv2020 + a cast-free, dependency-free client-side RFC 6902 applier the suite owns) assert: the new `a2ui-surface-delta-frame.schema.json` compiles and a positive frame validates, the op enum **excludes `test`** (and `additionalProperties:false` rejects a smuggled patch field); a full surface + a sequence of delta frames reconstruct the expected tree AND the reconstruction **equals the full surface a non-negotiating subscriber materializes** (delta and full agree) and re-validates against the closed catalog; **a delta that `add`s/`replace`s an out-of-catalog (or script-bearing) component yields a post-patch surface that FAILS closed-catalog validation** — rejected fail-closed, the `a2ui-surface-no-code-exec` boundary holding on the post-patch surface, forcing full re-materialization; and the recorded envelope (event-log read / replay) is **always the full surface** (a delta frame does not validate as a recorded `ui.a2ui-surface` payload; `catalogVersion` on a delta equals the referenced full's).

The HTTP leg is capability-gated on `a2uiSurface.deltaTransport` (root-first per RFC 0073) and soft-skips on absent host / absent capability / `404`/`405` on the OPTIONAL `GET /v1/host/sample/a2ui/surface/materialized` seam: when a host advertises `deltaTransport`, a non-negotiating subscriber MUST receive the materialized FULL surface, never a delta frame. The recorded `ui.a2ui-surface.schema.json` envelope is UNCHANGED.

## [1.41.0] — 2026-06-26 — RFC 0111 context economy

Adds `context-budget-transcript-bound.test.ts` + `context-summarization-replay.test.ts` (suite 373 → 375) for **RFC 0111 — Context Economy** (the opt-in `multiAgent.executionModel.contextBudget` token-denominated bound on the RFC 0061 per-iteration orchestrator-loop transcript + declared summarization contract). Both legs drive the new `conformance-context-budget-multiturn` orchestrator fixture (a multi-iteration `core.orchestrator.supervisor` loop) and read host-internal accounting via OPTIONAL seams.

`context-budget-transcript-bound.test.ts` is capability-gated on `multiAgent.executionModel.contextBudget.transcriptTokenBudget` being PRESENT (root-first per RFC 0073) via `behaviorGate('openwop-context-budget', …)`. The assembled transcript never crosses the wire, so the leg reads the host's per-iteration accounting via `GET /v1/host/sample/agent/transcript-window?runId=…&iteration=N` (`host-sample-test-seams.md` §14): `{ tokenCounter, tokenCount, eventIds, summarizedRanges }`. It asserts `tokenCounter` equals the advertised `contextBudget.tokenCounter`; `tokenCount ≤ transcriptTokenBudget`; every `eventId` named in the accounting is a real persisted run event (internal-consistency cross-check against the event-log seam `/v1/host/sample/test/runs/:runId/events`); the tail has no repeated entry; every `summarizedRanges[].summaryRef` has a matching `context.summarized` event; and the `keepLastTurns` recent turns are fed verbatim (never inside a summarized range). HONEST non-vacuity ceiling (RFC 0111 §"Conformance seam"): the model-facing prompt is genuinely host-internal, so this proves the host's DECLARED accounting is consistent + within budget — it cannot black-box-prove the host feeds nothing additional off-seam (advertise-and-attest).

`context-summarization-replay.test.ts` is capability-gated on `multiAgent.executionModel.contextBudget.summarization.supported` via `behaviorGate('openwop-context-summarization', …)`. A host-produced summary is nondeterministic host output governed like an RFC 0041 envelope, so the leg replays the run via `POST /v1/runs/{runId}:fork {mode:"replay"}` and asserts the replayed run re-emits the SAME `context.summarized` records (same `summaryRef` + `replacedTurns`) — the recorded summary is REUSED, never regenerated (the direct analogue of RFC 0041 envelope-refusal recovery).

Both scenarios soft-skip on non-advertising hosts; the transcript-window + event-log seams are OPTIONAL (soft-skip on `404`/`405`), and the replay leg soft-skips when no `replay` mode is advertised or the run produced no summarization. Reference-host emit DEFERRED per the RFC acceptance criteria — no current steward host runs a real orchestrator-loop model turn to witness against (a mock supervisor MUST NOT advertise `contextBudget`). Minor bump (scenario add) per the major/minor rule; both legs are additive + capability-gated, so no existing host pass-count changes.

## [1.40.0] — 2026-06-26 — RFC 0113 memory injection budget

Adds `memory-injection-budget.test.ts` (suite 372 → 373) for **RFC 0113 — Memory Injection Budget** (the optional `tokenBudget`/`rank`/`query` fields on `MemoryListOptions` that token-bound the live injection read). Capability-gated on `memory.injectionBudget.supported === true` (root-first per RFC 0073) via `behaviorGate('openwop-memory-injection-budget', …)`. Driven through the host-sample memory seam — the new `conformance-agent-memory-injection-budget` fixture (the same `/v1/runs` + run-variable seam the other `agentMemory*` scenarios use to reach the adapter), which seeds a set whose total exceeds the budget AND includes one single entry larger than the whole budget, plus a BYOK-redacted entry and a cross-tenant probe. The first leg asserts: the budgeted slice's cumulative tokens ≤ the requested `tokenBudget` in the advertised `tokenCounter` unit (`o200k_base`/`cl100k_base`/`chars`/`host-defined`); an over-budget single entry is OMITTED (not truncated mid-entry); and re-asserts **SR-1** (the budgeted read surfaces `[REDACTED:<secretId>]` content, never plaintext) + **CTI-1** (the cross-tenant probe on the budgeted path returns `[]`/null) as a regression guard. The second leg asserts `rank:'relevance'` ordering differs from recency on the crafted fixture — but ONLY when the host ALSO advertises `memory.search` with `semantic` mode (RFC 0080), to which relevance DELEGATES; otherwise it soft-skips, because `injectionBudget` advertises NO ranking primitive (there is exactly one relevance surface in the corpus). Soft-skips on hosts that do not advertise `memory.injectionBudget` (reference-host emit deferred per the RFC acceptance criteria). Minor bump (scenario add) per the major/minor rule; the leg is additive + capability-gated, so no existing host pass-count changes.

## [1.39.0] — 2026-06-26 — RFC 0112 compact tool projection

Adds `tool-catalog-compact-projection.test.ts` (suite 371 → 372) for **RFC 0112 — Compact Tool Projection** (the opt-in `?view=compact` projection on the RFC 0078 tool-catalog reads). Capability-gated on `toolCatalog.compactView === true` (root-first per RFC 0073) via `behaviorGate('openwop-tool-catalog-compact', …)`. The leg drives `GET /v1/tools?view=compact` and asserts: the host returns the `{ tools: CompactToolDescriptor[] }` envelope (NOT a bare array); every descriptor validates against the new `compact-tool-descriptor.schema.json` with the heavy `ToolDescriptor` fields (`outputSchema`/`auth`/`egress`/`approval`/`replayPolicy`/`costHint`/`latencyHint`) ABSENT; every present `inputSchema` satisfies the self-contained compact structural subset (top-level `type:"object"`+`properties`; none of `$ref`/`oneOf`/`allOf`/`anyOf`/`not`/`patternProperties`/`dependentSchemas` — validated against the schema, NOT a dereference of the informative RFC 0030 Tier-1 table); the compact `tools[]` `toolId` set EQUALS the standard view's set for the same principal (projection completeness + authorization-scoping preserved); and `GET /v1/tools/{toolId}?view=compact` returns one schema-valid CompactToolDescriptor. New lib helpers in `src/lib/toolCatalog.ts` (`listToolsCompact`, `COMPACT_DROPPED_FIELDS`, `COMPACT_INPUT_SCHEMA_BANNED`, `CompactToolDescriptor`). Soft-skips on hosts that do not advertise `toolCatalog.compactView` (reference-host emit deferred per the RFC acceptance criteria). Minor bump (scenario add) per the major/minor rule; the leg is additive + capability-gated, so no existing host pass-count changes.

## [1.30.0] — 2026-06-23 — RFC 0101 multi-party conversation behavioral leg

Adds `multi-party-conversation-behavioral.test.ts` — the capability-gated behavioral leg the RFC 0101 §Conformance section promised but had not yet shipped (suite 354 → 356; this release also publishes the always-on `multi-party-conversation-shape.test.ts` that landed in openwop#738 without a version bump). The leg gates on `capabilities.multiPartyConversation.supported` (root-first, via `isMultiPartyConversationSupported()`) through `behaviorGate('openwop-multi-party-conversation', …)` and asserts the cross-field / runtime MUSTs JSON Schema cannot express: a 3-agent council opens and a roster-valid, attributed agent turn is accepted (positive), while (a) a `role:'agent'` turn missing `speakerId`, (b) a turn whose `speakerId` is NOT in the declared `participants` roster, and (c) an `open` whose roster exceeds the advertised `maxParticipants` are each rejected with `error.code === 'validation_error'`. RFC 0005 §E pins the rejection *code*, not the HTTP status, so the leg tolerates `400`/`422`. Because RFC 0101 mints **no normative client wire-route to open a multi-party conversation** (opening / turn order / rounds are non-normative host product policy), the driver initiates a council + submits turns via the conformance-only seam `POST /v1/host/sample/conversation/multi-party/{open,exchange}` (new entry in `host-sample-test-seams.md`), which routes through the host's production roster-membership + attribution enforcement and is self-contained (it does NOT require a full RFC 0005 conversation gate). New lib helper `src/lib/multiPartyConversation.ts`. Soft-skips on `404`/`405` (reference impl: the postgres example host; a host whose enforcement is bound to a product flow — e.g. openwop-app ADR 0040's advisory-board council — witnesses instead via its own host-side test + an `INTEROP-MATRIX.md` row, the RFC 0086 dual-staging). Minor bump (scenario add) per the major/minor rule; the leg is additive + capability-gated, so no existing host pass-count changes.

## [1.29.0] — 2026-06-20 — RFC 0105 speech synthesis adapter

Adds three scenario files for **RFC 0105 — Speech Synthesis Adapter** (the capability-gated `aiProviders.speechSynthesis` TTS surface), suite 351 → 354. One always-on, server-free shape leg (`aiproviders-speechsynth-shape.test.ts`) asserts `capabilities.aiProviders.speechSynthesis` is declared as the string const `"supported"` (not an object), is NOT in `aiProviders.required` (absence ⇒ no TTS is a valid default), and that Ajv accepts the string-const form while rejecting the object form. Two capability-gated behavioral legs: `speech-synthesis-roundtrip.test.ts` (gated on `aiProviders.speechSynthesis === 'supported'` via `behaviorGate('openwop-speech-synthesis', …)`) asserts the `ctx.callSpeechSynthesizer` round-trip returns an `audio` object with EXACTLY ONE of `url` / `base64`, a non-empty `mimeType`, and a `voiceId` that echoes the input; `speech-synthesis-unadvertised.test.ts` (gated BY ABSENCE via `behaviorGate('openwop-speech-synthesis-unadvertised', !advertised)`) asserts a host NOT advertising the flag MUST reject the call with `speech_synthesis_unsupported` (never a 200 success, never a silent no-op — parallel to RFC 0091's `unsupported_modality`). Both behavioral legs soft-skip on 404 until a host wires `POST /v1/host/sample/ai/call-speech-synthesizer`. Minor bump (scenario add) per the major/minor rule; all legs additive + capability-gated, so no existing host pass-count changes.

## [1.28.0] — 2026-06-19 — RFC 0104 portable HITL approver routing

Adds `interrupt-approver-routing.test.ts` (+1 scenario file, 350 → 351) for RFC 0104. Server-free legs: the `interrupt.approverRouting` capability block shape (`supported` required; `refKinds` ⊆ {group, role}; `audience` boolean), the additive optionality of `approverGroupRefs` / `approverRoleRefs` / `audience` on the approval `ApprovalData` schema (a payload without them still validates; the `audience` object is closed), and the §"Portable approver routing" `notifyTargets` reference rule (`audience` defaults to the resolved eligibility union when omitted, overrides it when present). One capability-gated leg asserts an advertising host's `interrupt.approverRouting` is honest and soft-skips otherwise. Minor bump (scenario add) per the major/minor rule; all legs additive + capability-gated, so no existing host pass-count changes.

## [1.27.1] — 2026-06-18 — i18n-negotiation error-code assertion fix

Patch fix to `i18n-negotiation.test.ts`: the "error code stays canonical English under a negotiated locale" assertion was over-strict — it pinned the literal `not_found` instead of testing the actual `i18n.md` MUST, which is **locale-invariance** of the machine-readable code. Surfaced by a second non-steward host (openwop-app) running the leg non-vacuously: it returns the run-specific `run_not_found` (a valid English snake_case identifier), which the spec permits — `error-envelope.schema.json` marks codes SHOULD-snake_case, `rest-endpoints.md` §"Common error codes" is non-exhaustive, and `run_forbidden` (RFC 0048) is precedent for host-specific codes. Pinning the literal would have pressured a conformant host into a `COMPATIBILITY.md §2.2` breaking error-code change. No scenario count change.

### Fixed

- **`i18n-negotiation.test.ts`** — the negotiated-locale error-code assertion now captures the code under the host's default locale and asserts the negotiated-locale code is (a) an English lowercase snake_case identifier (`^[a-z][a-z0-9_]*$`, not localized prose) and (b) byte-identical to the default-locale code (the real invariance MUST), instead of `.toBe('not_found')`.

## [1.27.0] — 2026-06-17 — RFC 0103 localized-content scenarios

Ships the public conformance scenario + the four content schemas for **RFC 0103 — Localized Content Surface** (the capability-gated `content` surface that reuses the Stable `i18n.md` annex's negotiation), graduated to `Accepted` on dual non-steward host evidence (openwop-app reference + MyndHyve witness). Minor bump per the scenario-add rule (1 net-new scenario file; suite 349 → 350).

### Added — RFC 0103 localized content surface (count 349 → 350)

- **`localized-content-delivery.test.ts`** (NEW; always-on server-free + capability-gated behavioral) — Layer A asserts the `content` capability block shape, the four content schemas (`localized-content-{section,page,language-settings,page-response}.schema.json`) compile + round-trip conforming instances and reject malformed ones (base-locale-cased `localizations` key, underscore key, bad `slug`, out-of-enum `status`, missing required), the §C `resolveSection` per-section field merge (exact → language-family → base, shallow overlay; partial-translation fall-through), and the §A capability-coherence predicate (content requires i18n; `baseLocale == i18n.defaultLocale`; `({baseLocale} ∪ supportedLocales) ⊆ i18n.supportedLocales`; `baseLocale ∉ supportedLocales`). Doubles as the public test for the three protocol-tier SECURITY invariants `content-published-cache-no-draft`, `content-response-tenant-scoped`, `content-no-cross-tenant-enumeration`. Layer B (gated on `capabilities.content.supported` via `behaviorGate('openwop-content', …)`) asserts live advertisement coherence; the host-pending behavioral legs (malformed `Accept-Language` → base locale, `Content-Language` reflects, published-only delivery, tenant isolation, no cross-tenant enumeration) soft-skip without a live `GET /v1/content/pages/{slug}` target.

## [1.26.0] — 2026-06-15 — RFC 0102 A2UI surface scenarios

Ships the public conformance scenarios + the core payload schema for **RFC 0102 — A2UI agent-authored interface surfaces** (the core, advertised envelope kind `ui.a2ui-surface`), landed in openwop#716 (`e2b3a99b`). Minor bump per the scenario-add rule (5 net-new scenario files; suite 344 → 349). The vendored `schemas/envelopes/ui.a2ui-surface.schema.json` ships byte-identical to the corpus so adopting hosts can validate inbound surfaces with zero drift.

### Added — RFC 0102 A2UI agent-authored interface surfaces (count 344 → 349)

- **`a2ui-surface-shape.test.ts`** (NEW; always-on server-free) — Ajv2020 validation of the closed `ui.a2ui-surface` payload schema: a positive surface (closed day-1 catalog + a confined `resume`/`exchange` action) validates; an out-of-catalog component, an extra/script-bearing property, a missing `catalogVersion`/`surface`, an unenumerated `catalogVersion`, and an `action.target` outside `enum["resume","exchange"]` (or carrying an arbitrary URL) each fail. The structural half of `a2ui-action-confinement` and the enabling precondition for the render-side `a2ui-surface-no-code-exec` / `a2ui-surface-no-network-egress` reference-app probes.
- **`a2ui-surface-degrades.test.ts`** (NEW) — `ui.a2ui-surface` is an optional/advertised kind, not a MUST-recognize universal kind; an unadvertised kind is `gated` (run survives, N6), never crashing the run. HTTP leg via `/v1/host/sample/envelope/accept`, soft-skips on 404.
- **`a2ui-surface-version-refusal.test.ts`** (NEW) — the enumerated `catalogVersion` rejects an unadvertised version (→ `unknown_schema_version`); the surface schema carries no external `$ref` (self-contained for replay).
- **`a2ui-surface-replay.test.ts`** (NEW) — all schema `$ref`s are internal, so a stored surface `:fork`/replays deterministically; same-`correlationId` + divergent `type` → `envelope_correlation_conflict`.
- **`a2ui-untrusted-blocks-approval.test.ts`** (NEW) — a `meta.contentTrust:'untrusted'` surface is trust-gated and MUST NOT advance an approval interrupt (composition of `untrusted_content_blocks_approval`).

The four behavioral legs soft-skip on 404 (host-pending; the `openwop-app` reference renderer is the render-side probe). New core schema `schemas/envelopes/ui.a2ui-surface.schema.json` vendored into the tarball; five SECURITY invariants added to the corpus (`a2ui-surface-no-code-exec`, `a2ui-action-confinement`, `a2ui-surface-no-network-egress`, `a2ui-surface-no-secret-rendering`, `a2ui-untrusted-blocks-approval`).

## [1.25.0] — 2026-06-14 — RFC 0099/0100 conformance scenarios

Ships the public conformance scenarios for the RFC 0099 / RFC 0100 spec floor landed in openwop#705 (`b1678801`). Those scenario files were merged to the repo **after** `1.24.0` was published to npm, so `1.24.0` does not contain them; this bump republishes the suite at content parity with the corpus so 0099/0100 hosts can run conformance. (Versions `1.23.0` and `1.24.0` were RFC 0095 connection-packs and RFC 0096/0097/0098 floor bumps respectively; their CHANGELOG entries were omitted at the time.)

### Added — RFC 0099 external-event trigger ingestion

- **`trigger-ingestion.test.ts`** (NEW; `trigger-bridge.md` §F; `behaviorGate('triggerBridge.ingestion', …)`) — the external-event ingestion leg of the RFC 0083 durable bridge. Always-on server-free schema probes (a conforming `TriggerEvent` validates against `trigger-event.schema.json`; the durable `trigger.delivery.attempted` payload declares ONLY the content-free `{subscriptionId, dedupKey, attempt, outcome, runId}` fields — any inbound-content field is rejected, backing `trigger-ingestion-content-redaction`; the `TriggerSubscriptionRegistration` request validates) plus behavioral legs (gated on `capabilities.triggerBridge.ingestion`) against the `POST /v1/trigger-subscriptions` create surface and the inbound delivery path: a registration binds a source + a workflow + dedup/verification config; a re-delivered external event with the same `dedupKey` is deduplicated; the normalized inbound event reaches the started run as a `TriggerEvent` (`ctx.triggerData`); the durable `trigger.delivery.attempted` carries no inbound body/header content; a host-side fetch on the ingestion path is SSRF-guarded (`trigger-ingestion-ssrf`). New fixtures under `fixtures/trigger-events/` (`trigger-event-email.json`) + `trigger-subscription-registration-email.json`; catalogued in `fixtures.md` and validated by `fixtures-valid.test.ts`.

### Added — RFC 0100 async / durable A2A tasks

- **`a2a-task-roundtrip.test.ts`** (MODIFIED; async/durable subtests; `a2a-integration.md` §"Async / durable Tasks"; RFC 0100) — extends the existing synchronous `message/send` → `tasks/get` round-trip. New always-on server-free probes: a conforming `A2ATaskState` validates against `a2a-task-state.schema.json` with the **lowercase-hyphen** A2A v0.3 state enum and `taskId == runId`; an UPPERCASE state is rejected; a record carrying run inputs/outputs/artifacts inline is rejected (`additionalProperties:false`, SR-1); the new `capabilities.a2a` block shape is validated (`supported` + `agentCardUrl` required; `streaming`/`pushNotifications`/`durableTasks` optional booleans). New HTTP behavioral leg gated on `behaviorGate('a2a.durableTasks', …)`: drive the backing run to a paused HITL state, then `GET /v1/host/sample/a2a/tasks/{taskId}` returns the live input-required projection after disconnect (not a stale `working`) with `taskId == runId`; the `/v1/host/sample/a2a/tasks/push-config` egress is SSRF-guarded (`a2a-push-egress-ssrf`). Soft-skips when `capabilities.a2a.durableTasks` is not advertised.

## [1.22.0] — 2026-06-11 — RFC 0093/0094 conformance scenarios

### Added — RFCs 0093/0094 conformance scenarios (count 330 → 335)

Fixture-consumer scenarios (close the two orphaned-fixture catalog gaps; ungated beyond the RFC 0003 fixture-advertisement check):

- **`version-fold.test.ts`** (F5; `version-negotiation.md` §"Conformance via `X-Force-Engine-Version`") — runs the `conformance-version-fold` noop fixture once per forced engine version in `[min, current, max]` (deduped from `Capabilities.testing.forceEngineVersionRange`), asserting terminal `completed`, a readable `RunSnapshot`, and a non-empty `events/poll` log under each forced version — the black-box fold-best-effort proof for the cross-version interop matrix. Negative: an out-of-range forced version is `400 unsupported_force_engine_version`. Soft-skips when the host doesn't advertise `forceEngineVersionRange` (test seam) or answers `403 force_engine_version_forbidden` (production-scoped key).
- **`stream-text-fixture.test.ts`** (F1; `stream-modes.md` §`messages`) — drives the `conformance-stream-text` fixture through the deterministic `stream-text` mock provider (`configurable.mockProvider`): the mocked tokens `["Hello", " ", "world", "!"]` arrive as `ai.message.chunk` SSE events in token order; the final chunk carries `isLast: true` + `meta.finishReason: "stop"` + `meta.usage.completionTokens: 4` (the RFC 0094 §D single-sourced payload); the stream is server-closed on terminal; the run completes. Negative: an unknown `mockProvider.id` is `400 unsupported_mock_provider`. Soft-skips when `Capabilities.testing.mockProviders` doesn't list `stream-text`.

Capability-gated scenarios (soft-skip by default; hard-fail under `OPENWOP_REQUIRE_BEHAVIOR=true`):

- **`i18n-negotiation.test.ts`** (`spec/v1/i18n.md`; `behaviorGate('openwop-i18n', …)` on `i18n.supported`) — always-on advertisement-shape probe (BCP 47 `defaultLocale`/`supportedLocales`, `supportedLocales` contains `defaultLocale`) plus three behavioral legs against a protected error-envelope route: an UNSUPPORTED `Accept-Language` falls back instead of failing (never 400/406), a MALFORMED `Accept-Language` MUST NOT cause `400`, `Content-Language` (when emitted) is BCP 47 and reflects the host default for the unsupported-tag request, and the machine-readable error `code` stays the canonical English token under a negotiated locale.
- **`grpc-transport.test.ts`** (`spec/v1/grpc-transport.md`; `behaviorGate('openwop-grpc-transport', …)` on the `capabilities.grpc` block added by RFC 0094 §H) — ADVERTISEMENT-SHAPE ONLY (no gRPC dialing; the suite ships no gRPC client): `supported` boolean, `service` MUST be the canonical `openwop.v1.Engine` for v1, `tls` ∈ `required`/`optional`/`disabled`, `endpoint` (when present) is a `grpc://`/`grpcs://` URI, `supportedTransports` includes `"grpc"` when the surface is exposed, and a production-profile claimant MUST set `tls: "required"`. The end-to-end legs in `grpc-transport.md` §Conformance stay future host-side harness work.
- **`webhook-tenant-isolation.test.ts`** (RFC 0093 §A.3; `behaviorGate('openwop-webhook-tenant-isolation', …)` on `webhooks.supported`) — backs the new protocol-tier `webhook-cross-tenant-isolation` SECURITY invariant, mirroring the `kv-cross-tenant-isolation` pattern: a two-tenant proof through the optional `POST /v1/host/sample/test/surface` seam (`surface: "webhooks"`, ops `register`/`list`/`unregister`; a tenant-A subscription is invisible to tenant B's list, soft-skip on 404) plus black-box single-tenant proxy assertions on the registration surface (registering under a tenant the caller is not a member of is refused; a held subscription cannot be unregistered through a foreign tenant scope). Delivery-time isolation itself is not black-box observable single-tenant (RFC 0093 §Conformance) and stays with the reference-impl-tier pointers.

### Fixed — `interrupt-token-matrix.test.ts` fixture-id gate (was vacuous on every host)

- The scenario gated on fixture id `conformance-external-event`, but the `fixtures.md` catalog (and every seeding host, and the sibling `interrupt-external-event-correlation.test.ts`) names it **`conformance-interrupt-external-event`** — so the whole file soft-skipped everywhere and its 4 token-lifecycle assertions never ran. Gate corrected to the catalog id; no assertion changes. (Found during the openwop-app RFC 0093 conformance run, 2026-06-11.)

### Added — RFC 0094 §A `createRun` satisfiability probe (in `spec-corpus-validity.test.ts`; no new scenario file)

- The composed `createRun` requestBody MUST close at the composition site (`unevaluatedProperties: false`) and MUST NOT carry `additionalProperties: false` inside an `allOf` branch (the unsatisfiable-composition defect class found by the 2026-06-11 corpus review), and an ajv-2020 probe asserts the canonical documented bodies (`{workflowId}`, `{workflowId, configurable: {}}`, the full documented field set) PASS the composition of the on-disk `run-options.schema.json` with the inline branch's declared properties while an undeclared property FAILS.

### Fixed — stale scenario docblocks (no behavior / count change)

- **`media-url-inline-cap.test.ts`** — the header claimed the behavioral legs were "staged via `it.todo`"; they have been real `it()` bodies driving the media-asset seam (soft-skip on 404) since the seam landed. Comment now reflects reality.
- **`cross-host-traceparent-propagation.test.ts`** — the post-import comment said the placeholders are `it.todo` while the code uses `it.skip` (RFC 0042 §B experimental-tier routing). Comment aligned to `it.skip`.

## [1.21.0] — 2026-06-07 — RFC 0090/0091/0092 conformance scenarios + vitest 4

### Security — test-tooling dependency hygiene (consumer-facing)

- **Bumped `vitest` 3 → 4 (kept in `dependencies`).** `vitest` was a hard `dependency` pinned `^3.0.0`, dragging the 2 critical `vitest`-3 advisories (which only trigger under `vitest --ui`, never `vitest run`, never production) into every consumer's tree. The fix is the **version bump alone**: `dependencies.vitest` is now `^4.0.0` — `vitest` 4 carries none of those advisories, so a consumer install now reports `0 vulnerabilities`. **`vitest` MUST remain a runtime `dependency`** (not a `devDependency` or optional peer): the suite's `bin` (`dist/cli.js`) runtime-invokes `npx vitest`, so a bare `npx -y @openwop/openwop-conformance` install path requires `vitest` resolvable from the installed package — enforced by the CI install-path guardrail (regression `F-2026-05-06-C`). The server-free gate passes under `vitest` 4; server-requiring scenarios are unaffected (they gate on `OPENWOP_BASE_URL`, orthogonal to the runner version). No scenario behavior or count change.

### Added — RFCs 0090/0091/0092 conformance scenarios (count 324 → 330)

Always-on, server-free shape probes:

- **`agent-verifier-shape.test.ts`** (RFC 0090) — the content-free `agent.verified` payload $def (closed `verdict` enum; `additionalProperties:false` backing `verifier-no-content-leak`), `agent.verified` in the RunEventType enum, the additive `successCriteria` on the `terminate` decision, and `executionModel.version` 6 + the `verifier{supported,gating}` capability sub-block.
- **`aiproviders-input-shape.test.ts`** (RFC 0091) — the additive `capabilities.aiProviders.input.modalities[]` (closed enum text/image/audio/document) + positive-integer `maxBytesPerPart`.
- **`agent-requires-capabilities-shape.test.ts`** (RFC 0092) — the additive `AgentManifest.requiresCapabilities[]` (optional; non-string-array rejected).

Capability-gated **behavioral** legs (soft-skip by default; hard-fail under `OPENWOP_REQUIRE_BEHAVIOR=true`) — the Active→Accepted reference-host proof for each RFC:

- **`agent-capability-degraded-projection.test.ts`** (RFC 0092 §B) — gated on `agents.manifestRuntime`; the `degraded[]` projection iff-contract on the NORMATIVE `GET /v1/agents` (well-formed/unique members; a degraded key MUST be one the agent requires); non-vacuous via `OPENWOP_DEGRADED_CAPABILITY_AGENT_ID`. Black-box, no seam.
- **`callai-multimodal.test.ts`** (RFC 0091 §A/§B) — gated on `aiProviders.input.modalities` including a non-text modality; an advertised modality part is accepted, an unadvertised one is rejected with `unsupported_modality`; via the `POST /v1/host/sample/ai/call` seam (soft-skip on 404).
- **`verifier-gating.test.ts`** (RFC 0090 §B) — gated on `multiAgent.executionModel.verifier.gating`; a `fail` verdict blocks commit/terminate-as-success + emits `agent.verified{verdict:"fail"}`, a `pass` completes; via the `POST /v1/host/sample/agents/verify-run` seam (soft-skip on 404).

### Changed — test diagnostics (no behavior / count change)

- **`agent-channel-dispatch.test.ts` (RFC 0082 §B) — value assertions over boolean assertions.** The four pin-comparison checks (Leg 1 `resolvedChannel`, Leg 2 + Leg 3 `resolvedAgentVersion`) now assert the observed value directly (`expect(observed, …).toBe(expected)` / `.not.toBe(movedVersion)`) instead of pre-computing a boolean and asserting `.toBe(true)`. A failing run on a third-party host now surfaces the _actual_ resolved channel/version in the diff, not just "expected true, got false" + the requirement text. Pass/fail semantics, scenario count (324), and the published suite behavior are unchanged. Also documented Leg 3's test-isolation caveat: it promotes the bound agent's `stable` head via the conformance-only seam without rollback (the seam exposes no rollback primitive), so hosts SHOULD run the suite against an isolated/ephemeral deployment store.
- **`spec-corpus-validity.test.ts` — markdown link-walker prunes CI sibling-repo checkouts.** Added `examples-ext` + `registry-ext` to the walker's `ignoredDirs`. After the 2026-06 repo split, the host-conformance gates check `openwop-examples` / `openwop-registry` out into the workspace; the server-free corpus link-scan would otherwise recurse into them and flag those repos' own cross-repo links as broken. Consumer runs (`--base-url`) don't have those dirs, so this is a no-op for them. No assertion / count change.
- **`experimental-tier-shape.test.ts` — self-test busts the memoized env cache.** The `experimentalGate routes through behaviorGate` unit test deletes `OPENWOP_REQUIRE_BEHAVIOR` to assert default-mode soft-skip, but `behaviorGate` reads a memoized `loadEnv()` snapshot; under a strict suite run the delete was a no-op (order-dependent: passed in isolation, threw in the full run). Now calls the existing `__resetEnvCacheForTests()` after the toggle + in `finally`. No assertion / count change.

## [1.20.0] — 2026-06-02 — RFC 0082 §B channel-dispatch: Leg 3 targets the fixture's agent

A one-line correctness fix to `agent-channel-dispatch.test.ts` Leg 3 (the seam-guarded cross-move non-re-resolution proof). The promote that moves the channel between the original run and the replay fork now passes `agentId: "core.conformance.channel-agent"` (the fixture's bound agent) to `driveDeploymentTransition`, instead of letting the host-sample `deployment-transition` seam default to its sample agent (`core.openwop.agents.sample`). Without this, Leg 3 could never observe a move — the seam promoted a different agent than the fixture binds, so a fresh fixture run's `stable` head was unchanged and Leg 3's `movedVersion === pinnedVersion` guard always self-skipped. Now a host whose promote actually mutates the deployment store for the bound agent can exercise Leg 3's strict assertion (a replay still carries the ORIGINAL pin after the channel moves). Hosts whose promote only emits an event (e.g. the reference sample seam) still self-skip honestly — no behavior change for them. Legs 1+2 (production-path resolve-and-pin + replay re-read) are unchanged, and the 1.19.0 second-host witness (MyndHyve) stands; this only widens what a future host can prove. No new scenario file (count unchanged at 324).

**Version note:** this is a patch-scope change but is released as `1.20.0` (skipping `1.19.1`) because `1.19.1` is a reserved string in the `openwop-check-publish-metadata.sh` posture guard (a deliberate catch for stale pre-OpenWOP "WOP-era" version artifacts: `1.18.6` / `1.19.1` / `v19`). `EXPECTED_CONFORMANCE_VERSION` + the `check-npm-pack-contents.sh` assert advance to `1.20.0` in lockstep.

## [1.19.0] — 2026-06-02 — RFC 0082 §B production-path channel-dispatch scenario

Standalone conformance minor — a scenario addition published via the `openwop-conformance/v1.19.0` per-package tag (PUBLISHING.md §"CI automation"; only the `publish-conformance` job runs), NOT a coordinated spec-corpus release. `EXPECTED_CONFORMANCE_VERSION` advances to `1.19.0` in lockstep. The steward prerequisite that lets an `agents.deployment` host (first witness: MyndHyve) prove the RFC 0082 §B channel resolve-and-pin contract from a real run graph under `OPENWOP_REQUIRE_BEHAVIOR=true`. RFC 0082 is already `Accepted`; this hardens §B coverage from seam-proven to production-path-proven — no RFC flip.

### Added — RFC 0082 §B production-path channel-dispatch scenario

- **`agent-channel-dispatch.test.ts`** (`behaviorGate('openwop-deployment-channel-dispatch', …)`, gated on `agents.deployment.supported` + the seeded `conformance-agent-channel-dispatch` fixture + advertised `replay` mode) — complements `agent-deployment-lifecycle.test.ts` Leg 4 (which drives the §B pin through the host-sample `deployment-transition` seam) by proving the SAME contract from a canonical `POST /v1/runs`: a node binding `agent.channel:"stable"` (no `version`) MUST resolve + record `resolvedChannel` + a concrete `resolvedAgentVersion` on `agent.invocation.started` (RFC 0077); a `:fork{mode:"replay"}` MUST re-read that recorded version; and the seam-guarded Leg 3 MOVES the channel then asserts a replay STILL carries the ORIGINAL pin — never re-resolving the moved channel. Soft-skips by default, hard-fails under `OPENWOP_REQUIRE_BEHAVIOR=true`.
- New fixture **`conformance-agent-channel-dispatch.json`** (a single `core.identity` node binding `agent.channel:"stable"`). A host omitting `agents.deployment` MUST reject the channel-bearing ref (`agent-ref.schema.json`) and so cannot seed it.

Additive + capability-gated; existing v1.0-only hosts pass unchanged. No new schemas (the `AgentRef.channel` field + the §B contract + `resolvedChannel`/`resolvedAgentVersion` all shipped with Accepted RFC 0082).

## [1.18.1] — 2026-06-01 — RFC 0050 SAML behavioral leg: full 7-variant seam coverage

Standalone conformance patch — published via the `openwop-conformance/v1.18.1` per-package tag (PUBLISHING.md §"CI automation"; only the `publish-conformance` job runs), NOT a coordinated spec-corpus release. `EXPECTED_CONFORMANCE_VERSION` advances to `1.18.1` in lockstep. No new scenario file → patch bump.

### Changed — RFC 0050 `auth-saml-profile` opt-in behavioral leg

Expanded the opt-in `auth/saml/validate` behavioral leg from a single `alg-none` negative to the **full RFC 0050 §A variant set driven over the host's live seam**: 1 positive (valid, signed, in-window, non-wrapped → MUST be accepted, 2xx) + 6 negatives (`alg-none`, `unsigned`, `bad-signature`, `expired`, `not-yet-valid`, `signature-wrapping` → MUST be rejected, non-2xx). The signature-wrapping (XSW) case is the load-bearing security property. This makes the behavioral cert **non-vacuous against a host's real XML-DSig ACS** (distinct from the in-process reference suite, which proves the assertions detectably malformed against the bundled oracle, not the host). Still gated on `OPENWOP_TEST_SAML_IDP_URL` (an operator-supplied HTTP synthetic IdP serving the bundled `createSyntheticSamlIdp()` assertions) + the `openwop-auth-saml` advertisement; soft-skips otherwise. The steward prerequisite for graduating RFC 0050 `Active → Accepted` on a host with a real SAML ACS. Scenario docstring updated `Draft → Active`.

## [1.18.0] — 2026-06-01 — RFC 0085 openwop-agent-platform live aggregate-evidence gate

Standalone conformance minor — a scenario addition published via the `openwop-conformance/v1.18.0` per-package tag (PUBLISHING.md §"CI automation"; only the `publish-conformance` job runs), NOT a coordinated spec-corpus release. `EXPECTED_CONFORMANCE_VERSION` advances to `1.18.0` in lockstep. The steward prerequisite that lets MyndHyve run the RFC 0085 §C live aggregate-evidence scenario non-vacuously under `OPENWOP_REQUIRE_BEHAVIOR=true` to graduate the `openwop-agent-platform` meta-profile from `Active` to `Accepted` — the capstone of the agent-platform program. The normative surface (the `nondeterminismPolicy.declared` flag + the `isAgentPlatform*` predicate helpers + the operational annex) already shipped — this release is the gated test surface only.

### Added — RFC 0085 live aggregate-evidence scenario

- **`agent-platform-aggregate-evidence.test.ts`** (`behaviorGate('openwop-agent-platform', …)`, gated on a host CLAIMING `openwop-agent-platform` in its live discovery `profiles[]`) — the RFC 0085 §C `Active → Accepted` bar. Reads the live `/.well-known/openwop` and asserts the §C/§D honest-advertisement rule: a host MAY advertise `openwop-agent-platform` only if its real wire satisfies the §B floor predicate (`isAgentPlatformPartial`), deriving to `partial` or `full` (never `none`) — the platform claim is **backed by** the per-capability evidence (each constituent cap's gated scenario runs in the same suite run), never the profile string alone. When the operator declares the cert tier `full` (`OPENWOP_AGENT_PLATFORM_TIER=full`), the full predicate (authorization + tenant installScope + memory.attribution + debugBundle + triggerBridge + egressPolicy) MUST hold + all 16 §D terms satisfied. Server-requiring — the always-on §B/§D predicate-derivation legs stay in `agent-platform-profile.test.ts`. This is the RFC 0085 → Accepted bar.

Additive + capability-gated; existing v1.0-only hosts pass unchanged. No new schemas (the `nondeterminismPolicy.declared` flag + the `isAgentPlatform*` predicate helpers shipped at `Draft → Active`).

## [1.17.0] — 2026-06-01 — harden the agent-platform behavioral gates against vacuous passes

Standalone conformance minor — a strictness fix to three existing capability-gated behavioral scenarios published via the `openwop-conformance/v1.17.0` per-package tag (PUBLISHING.md §"CI automation"). `EXPECTED_CONFORMANCE_VERSION` advances to `1.17.0` in lockstep. **No new scenario files** (count unchanged); this tightens the assertions inside three scenarios so a host that advertises the capability + wires the seam but emits **no evidence** now FAILS rather than vacuously passing. Addresses an independent audit finding that these gates "could pass without proving the behavior they claim."

The fix preserves every legitimate soft-skip (capability/profile not advertised, event-log seam absent, drive-seam unwired → the host hasn't opted in). What changes is that **once a host has opted in and returned a runId**, missing evidence is a hard failure.

### Changed — agent-platform behavioral gates (RFC 0081 / 0082 / 0083)

- **`agent-eval-run.test.ts`** (RFC 0081) — previously the entire `eval.*` ordering/content block was wrapped in `if (startedEvents.length > 0)` and the `EvalSummary` read in `if (status === 200)`, so a host emitting nothing (or a non-200 summary) passed. Now: a wired eval-run MUST return a runId; the event-log seam MUST return the events; **exactly one** `eval.started`, **≥1** `eval.scored`, **exactly one** `eval.completed`; the ordering + per-task count + content-free + `score∈0..1` checks run unconditionally; and `GET /v1/runs/{runId}/eval-summary` MUST serve a **200** schema-valid `EvalSummary`.
- **`agent-deployment-lifecycle.test.ts`** (RFC 0082) — previously the positive promote could pass with no record/runId and no `deployment.promoted`; the denial/channel-pin legs were conditionally checked. Now: a promote MUST return a runId + a schema-valid record + emit **≥1** `deployment.promoted`; the unauthorized + eval-gate-unmet legs MUST return a runId, be denied, and emit **zero** `deployment.promoted`; the channel-pin leg MUST emit `agent.invocation.started` carrying `resolvedAgentVersion`.
- **`trigger-bridge-delivery.test.ts`** (RFC 0083) — previously dedup checked `≤1` delivered (zero passed) and causation only checked that a causationId _existed_. Now: dedup MUST be **exactly one** delivered attempt; exhaustion MUST emit a terminal `dead-lettered` delivery + a `dead-lettered` subscription transition; and the delivered run's `run.started.causationId` MUST **equal the delivery id** (the `trigger.delivery.attempted{delivered}` event's `eventId`) per trigger-bridge.md §C — not merely be non-empty.

New shared helper `requireEvents()` in `src/lib/event-log-query.ts` asserts a query succeeded (hard-fail, no vacuous pass) and returns the typed events. Capability-gated + additive; reference hosts that don't advertise these surfaces continue to soft-skip. MyndHyve (which already emits the full evidence) continues to pass non-vacuously.

## [1.16.0] — 2026-06-01 — RFC 0084 budget-enforcement behavioral gate

Standalone conformance minor — a scenario addition published via the `openwop-conformance/v1.16.0` per-package tag (PUBLISHING.md §"CI automation"; only the `publish-conformance` job runs), NOT a coordinated spec-corpus release. `EXPECTED_CONFORMANCE_VERSION` advances to `1.16.0` in lockstep. The steward prerequisite that lets MyndHyve run the RFC 0084 §C/§D budget-enforcement scenario non-vacuously under `OPENWOP_REQUIRE_BEHAVIOR=true` to graduate `budget` from `Active` to `Accepted`. The normative surface (`budget-policy.schema.json` + the four `budget.*` events + the four `cap.breached{budget-*}` kinds) already shipped — this release is the gated test surface only.

### Added — RFC 0084 behavioral scenario

- **`budget-enforcement.test.ts`** (`behaviorGate('openwop-budget-enforcement', …)`, gated on `budget.supported`) — the RFC 0084 §C/§D enforcement via the new `POST /v1/host/sample/budget/run` seam + the test event-log seam: a `hard-cost-exhaust` run emits the strict-ordered `budget.reserved → budget.consumed → budget.threshold.crossed{percent} → budget.exhausted → cap.breached{kind:"budget-cost"} → run.failed{error:"budget_exhausted"}` chain; a `model-denied` run is refused `budget_model_denied` BEFORE the provider call (fail-closed, composing RFC 0031 + RFC 0067); an `advisory` host emits the `budget.*` events without stopping the run; every `budget.*` payload is content-free (SR-1 / `budget-no-pricing-leak` — no pricing table / per-token rate). New lib helper `src/lib/budgetPolicy.ts`; new seam in `host-sample-test-seams.md` §"Open seams". This is the RFC 0084 → Accepted bar.

Additive + capability-gated; existing v1.0-only hosts pass unchanged. No new schemas (`budget-policy.schema.json` + the four `budget.*` payload `$defs` + the four `cap.breached{budget-*}` kinds shipped at `Draft → Active`).

## [1.15.0] — 2026-06-01 — RFC 0080 memory degraded-projection behavioral gate

Standalone conformance minor — a scenario addition published via the `openwop-conformance/v1.15.0` per-package tag (PUBLISHING.md §"CI automation"; only the `publish-conformance` job runs), NOT a coordinated spec-corpus release. `EXPECTED_CONFORMANCE_VERSION` advances to `1.15.0` in lockstep. The steward prerequisite that lets MyndHyve run the RFC 0080 §C degraded-projection scenario non-vacuously under `OPENWOP_REQUIRE_BEHAVIOR=true` to graduate `memory` from `Active` to `Accepted`. The normative surface (the `memory.{search,retention,writable}` dimensions + the `memoryDegraded`/`degradedMemoryDimensions` inventory fields) already shipped — this release is the gated test surface only. The companion RFC 0068 gated scenarios (`memory-consolidation-idempotent` + `commitment-fired`) shipped in 1.14.0; this release additionally documents their two host seams in `host-sample-test-seams.md`.

### Added — RFC 0080 behavioral scenario

- **`memory-degraded-projection.test.ts`** (`behaviorGate('openwop-memory-degraded', …)`, gated on `agents.manifestRuntime.supported` + `memory.supported`) — the RFC 0080 §C degraded-projection iff-contract on the NORMATIVE `GET /v1/agents`: a degraded inventory entry MUST carry `memoryDegraded:true` + a non-empty, unique `degradedMemoryDimensions[]` drawn from the closed §A-name enum (`read`/`write`/`search`/`long-term-durability`/`compaction`/`attribution`/`replay-snapshot`/`retention`); a non-degraded entry MUST NOT carry a non-empty list; the inventory is non-empty; the degraded branch runs non-vacuously when `OPENWOP_DEGRADED_AGENT_ID` names a known-degraded agent. Black-box on the normative path — no POST seam. This is the RFC 0080 → Accepted bar.

Additive + capability-gated; existing v1.0-only hosts pass unchanged. No new schemas (the `memory.{search,retention,writable}` dimensions + the `memoryDegraded`/`degradedMemoryDimensions` inventory fields shipped at `Draft → Active`). Also documents the two RFC 0068 conformance seams (`POST /v1/host/sample/memory/consolidate` + `.../commitment/fire`) in `host-sample-test-seams.md` — the 0068 gated scenarios (`memory-consolidation-idempotent` + `commitment-fired`) already shipped in 1.14.0.

## [1.14.0] — 2026-06-01 — RFC 0078 tool-catalog + RFC 0079 egress-policy behavioral gates

Standalone conformance minor — a scenario addition published via the `openwop-conformance/v1.14.0` per-package tag (PUBLISHING.md §"CI automation"; only the `publish-conformance` job runs), NOT a coordinated spec-corpus release. `EXPECTED_CONFORMANCE_VERSION` advances to `1.14.0` in lockstep. Four gated behavioral scenarios + two `src/lib/` helpers, the steward prerequisite to graduating `toolCatalog` (RFC 0078) and `httpClient.egressPolicy` (RFC 0079) from `Active` to `Accepted` on a non-steward host (MyndHyve). All additive + capability-gated; existing v1.0-only hosts pass unchanged. The normative surface (`GET /v1/tools` + `GET /v1/tools/{toolId}`, the `tool.session.*`/`egress.decided` events + the `tool-descriptor`/`credential-provenance` schemas) already shipped — this release is the gated test surface only.

- **`tool-catalog-projection.test.ts`** (`behaviorGate('openwop-tool-catalog', …)`, gated on `toolCatalog.supported`) — the NORMATIVE `GET /v1/tools` list (each `ToolDescriptor` schema-valid against `tool-descriptor.schema.json`, `source`/`safetyTier` in the closed vocab, content-free), `GET /v1/tools/{toolId}` round-trip + unknown-id 404, 401-unauthenticated, and the §F-2 cross-principal non-disclosure (`OPENWOP_CROSS_PRINCIPAL_TOOL_ID` → 404). Black-box on the normative path — no POST seam.
- **`tool-session-lifecycle.test.ts`** (`behaviorGate('openwop-tool-session-lifecycle', …)`, gated on `toolCatalog.sessionLifecycle`) — the §D bracket via the new `POST /v1/host/sample/tools/session-run` seam + the test event-log seam: `tool.session.opened` before the first RFC 0064 call event → `tool.session.closed` after the last, one shared `sessionId`, each carrying a `toolId`, `closed.outcome` in the closed enum, both content-free (SR-1).
- **`egress-audience-binding.test.ts`** (KEYSTONE — `behaviorGate('openwop-egress-audience-binding', …)`, gated on `httpClient.egressPolicy.supported`) — the §C confused-deputy MUST via the new `POST /v1/host/sample/egress/decide` seam: an out-of-audience egress is `denied`/`downgraded` with `reason:"out-of-audience"` and the credential is NOT attached; a provenance-unevaluable egress fails closed (`denied` + `reason:"provenance-unevaluable"`). The behavioral leg of the `egress-credential-audience-bound` invariant, which graduates reference-impl → protocol tier when this passes against a host (at flip).
- **`egress-decision-content-free.test.ts`** (`behaviorGate('openwop-egress-decision-content-free', …)`) — the SR-1 secret non-leak: a `canary` credential's sentinel never surfaces in the decision, the `egress.decided` payload carries no forbidden content key, and `reason` stays in the CLOSED vocabulary (no blocked-destination spill).

New lib helpers `src/lib/toolCatalog.ts` + `src/lib/egressPolicy.ts`; two new seams in `host-sample-test-seams.md` §"Open seams". No new schemas (`tool-descriptor.schema.json` + `credential-provenance.schema.json` + the `toolSession*`/`egressDecided` payload `$defs` shipped earlier); the `egress-credential-audience-bound` invariant graduates tiers at flip, not here. SDK `tools.*` methods deferred. The normative `GET /v1/tools` OpenAPI endpoints (`listTools`/`getTool`) land with this batch.

## [1.13.0] — 2026-05-31 — RFC 0081 eval-suite + RFC 0082 deployment behavioral gates

Standalone conformance minor — a scenario addition published via the `openwop-conformance/v1.13.0` per-package tag (PUBLISHING.md §"CI automation"; only the `publish-conformance` job runs), NOT a coordinated spec-corpus release. `EXPECTED_CONFORMANCE_VERSION` advances to `1.13.0` in lockstep. All additive + capability-gated; existing v1.0-only hosts pass unchanged. Ships the two gated behavioral scenarios RFC 0081 + RFC 0082 each name in their §Conformance but deferred at `Draft → Active` — the steward prerequisite to graduating `agents.evalSuite` (RFC 0081) and `agents.deployment` (RFC 0082) from `Active` to `Accepted` on a non-steward host (MyndHyve). The normative surface (the `mode:"eval"` discriminator + `GET /v1/runs/{runId}/eval-summary`, the `GET`/`POST /v1/agents/{agentId}/deployments` endpoints + the `channel` binding, the `eval.*`/`deployment.*` events, and the SDK helpers) already shipped — this release is the gated test surface only.

### Added — RFC 0081 behavioral scenario

- **`agent-eval-run.test.ts`** (`behaviorGate('openwop-eval-run', …)`, gated on `agents.evalSuite.supported`) — drives the §B `mode:"eval"` projection via the new `POST /v1/host/sample/agents/eval-run` seam + the test event-log seam and asserts the §C ordering (`eval.started` first → one `eval.scored` per task → `eval.completed` once, count == `eval.completed.taskCount`), the content-free `eval.scored` legs (`score` ∈ 0..1, `passed` boolean, no task-output/rubric/completion — backing the protocol-tier `eval-summary-no-content-leak` invariant), and the NORMATIVE `GET /v1/runs/{runId}/eval-summary` returning a schema-valid `EvalSummary` with `passedCount <= taskCount`. The normative eval-summary read runs black-box. **This is the RFC 0081 → Accepted bar.** New lib helper `src/lib/agentEval.ts`; new seam in `host-sample-test-seams.md` §"Open seams". No new schemas (`agent-eval-suite.schema.json` + `eval-summary.schema.json` + the three `eval.*` payload $defs shipped at `Draft → Active`); no new SECURITY invariant.

### Added — RFC 0082 behavioral scenario

- **`agent-deployment-lifecycle.test.ts`** (`behaviorGate('openwop-deployment-lifecycle', …)`, gated on `agents.deployment.supported`) — drives the §E promotion contract via the new `POST /v1/host/sample/agents/deployment-transition` seam + the test event-log seam across four legs: `promote` (authorize RFC 0049 `deploy:promote` → RFC 0051 approvalGate → RFC 0081 eval-verify → a content-free `deployment.promoted` with a seven-state `toState` + `toVersion`, the returned record validating `agent-deployment.schema.json`); `unauthorized` (a principal without `deploy:promote` fails closed — `allowed:false`, NO `deployment.promoted`, the behavioral leg of the `deployment-promotion-fail-closed` invariant, which graduates reference-impl → protocol tier when this passes against a host); `eval-gate-unmet` (a promote whose `evalRunId` has `EvalSummary.passed:false` is denied `eval_gate_unmet` with NO `deployment.promoted`, §E-3); and `channel-pin` (a `@channel`-bound run records `resolvedAgentVersion` on `agent.invocation.started`, the §B recorded fact a replay re-reads). The normative `GET /v1/agents/{agentId}/deployments` read runs black-box. **This is the RFC 0082 → Accepted bar.** New lib helper `src/lib/agentDeployment.ts`; new seam in `host-sample-test-seams.md` §"Open seams". No new schemas (`agent-deployment.schema.json` + `agent-deployment-transition.schema.json` + the four `deployment.*` payload $defs shipped at `Draft → Active`); no new SECURITY invariant.

## [1.12.0] — 2026-05-31 — RFC 0087 org-chart + RFC 0083 trigger-bridge behavioral gates

Standalone conformance minor — a scenario addition published via the `openwop-conformance/v1.12.0` per-package tag (PUBLISHING.md §"CI automation"; only the `publish-conformance` job runs), NOT a coordinated spec-corpus release. `EXPECTED_CONFORMANCE_VERSION` advances to `1.12.0` in lockstep. All additive + capability/profile/seam-gated; existing v1.0-only hosts pass unchanged. Ships the three gated behavioral scenarios RFC 0087 + RFC 0083 each name in their §Conformance but deferred at `Draft → Active` — the steward prerequisite to graduating `agents.orgChart` (RFC 0087) and `triggerBridge` (RFC 0083) from `Active` to `Accepted` on a non-steward host (MyndHyve).

### Added — RFC 0083 behavioral scenario

- **`trigger-bridge-delivery.test.ts`** (`behaviorGate('openwop-trigger-bridge', …)`, profile-gated — the `openwop-trigger-bridge` profile derived from the live discovery doc per RFC 0083 §D: the bridge advertised + a dead-letter sink + a durable source) — drives the §C delivery model via the new `POST /v1/host/sample/trigger-bridge/deliver` seam + the test event-log seam: dedup → effectively-once (≤1 `trigger.delivery.attempted{outcome:"delivered"}` per `dedupKey`, §C-1); retry-exhaustion → terminal `trigger.delivery.attempted{outcome:"dead-lettered"}` + `trigger.subscription.state.changed{toState:"dead-lettered"}` (§C-2 + RFC 0053); and a successful delivery whose resulting run's `run.started.causationId` == the delivery id (§C / RFC 0040). Both `trigger.*` events asserted content-free (SR-1). The normative `GET /v1/trigger-subscriptions` read runs black-box. **This is the RFC 0083 → Accepted bar.** New lib helper `src/lib/triggerBridge.ts`; new seam in `host-sample-test-seams.md` §"Open seams". No new schemas (`trigger-subscription.schema.json` + the two `trigger.*` payload $defs shipped at `Draft → Active`); no new SECURITY invariant.

### Added — RFC 0087 behavioral scenarios

- **`agent-org-chart-scoping.test.ts`** (`behaviorGate('openwop-org-chart-scoping', …)`, gated on `agents.orgChart.supported`) — black-box on the normative `/v1/agents/org-chart` surface (no POST seam): the `GET /v1/agents/org-chart` tree-shape (`{owner, departments, members}`; `parentDepartmentId` forms an acyclic tree; members reference `host:<id>` roster entries); the §D responsibility roll-up via `GET /v1/agents/org-chart/{departmentId}` (a deduped `responsibilities[]` union of the subtree members' RFC 0086 portfolios; `recursive=false` keeps the shape); and the RFC 0074 cross-tenant 404 via the new `OPENWOP_CROSS_TENANT_ORG_CHART_DEPARTMENT_ID` env var (the org-chart analog of `OPENWOP_CROSS_TENANT_ROSTER_ID`). **This is part of the RFC 0087 → Accepted bar.** New lib helper `src/lib/agentOrgChart.ts`.
- **`org-position-no-authority-escalation.test.ts`** (`behaviorGate('openwop-org-position-no-authority', …)`, gated on `agents.orgChart.supported`) — the BEHAVIORAL leg of the protocol-tier `org-position-no-authority-escalation` invariant: the live org-chart wire carries NO authority-bearing field (`scopes`/`canDispatch`/`permissions`/`authority`/`roleGrants`/`capabilities`) on any member / department / responsibility-view object, proving the host's projector strips position-as-authority at every install scope. The STRUCTURAL leg (the schema rejects an authority field, `additionalProperties:false`) remains always-on in `agent-org-chart-shape.test.ts`; the deeper RFC 0049 (authz-decision-invariant-to-position) + RFC 0051 (gate-not-satisfied-by-seniority) legs stay reference-impl tier because forcing them black-box needs a non-normative authz-decide hook (the `agent-manifest-runtime` confidence-escalation precedent). No new SECURITY invariant (`org-position-no-authority-escalation` already exists, exercised structurally always-on and now behaviorally here).
- No new schemas (`agent-org-chart.schema.json` + `org-chart-responsibility-view.schema.json` shipped at `Draft → Active`); no new POST seam (both scenarios are black-box reads + an env-var cross-tenant probe); `coverage.md` rows added.

## [1.11.0] — 2026-05-31 — agent-platform graduation + safe-fetch + runtime-requires behavioral scenarios

First independent conformance minor since `1.10.0` — a scenario addition published via the `openwop-conformance/v1.11.0` per-package tag (PUBLISHING.md §"CI automation"; only the `publish-conformance` job runs), NOT a coordinated spec-corpus release. `EXPECTED_CONFORMANCE_VERSION` advances to `1.11.0` in lockstep. All additive + capability/seam-gated; existing v1.0-only hosts pass unchanged. Net-new scenario files since the published `1.10.0`: the four RFC 0086/0077 graduation scenarios below, plus the RFC 0076 §B (`safefetch-behavior`, `safefetch-live-audit`) and §A (`runtime-requires-shape`, `runtime-requires-install-gate`) scenarios that had accumulated unreleased.

**RFCs 0086 + 0077** (the Active→Accepted behavioral gate) — additive + capability/seam-gated; existing hosts pass unchanged. These are the four gated behavioral scenarios each RFC's §Conformance named but deferred at `Draft → Active`; authoring them is the steward prerequisite to a non-steward host (MyndHyve) graduating `agents.roster` / `agents.liveRuntime` from `Active` to `Accepted` by passing them non-vacuously under `OPENWOP_REQUIRE_BEHAVIOR=true`.

### Added — RFC 0086 / 0077 behavioral scenarios

- **`agent-roster-attribution.test.ts`** (`behaviorGate('openwop-roster-attribution', …)`, gated on `agents.roster.supported`) — three legs, each independently soft-skipping: (1) the NORMATIVE `GET /v1/agents/roster` read (black-box on any roster host) asserts the `agent-roster-response` shape + `total == roster.length` + per-entry `host:<id>` `rosterId` / `persona` / `agentRef.agentId` / `owner.tenantId` + the RFC 0082 version-XOR-channel rule; (2) attribution + ordering via the `POST /v1/host/sample/roster/fire` seam + the test event-log seam — `roster.run.initiated` precedes any `agent.*` event (§C), is content-free (the `roster-attribution-no-content` invariant: no `body`/`prompt`/credential), and a durable work-item fire carries `triggerSubscriptionId` (RFC 0083); (3) a cross-tenant `GET /v1/agents/roster/{id}` 404 (RFC 0074) via `OPENWOP_CROSS_TENANT_ROSTER_ID`. **This is the RFC 0086 → Accepted bar.** New lib helper `src/lib/agentRoster.ts`; new seam in `host-sample-test-seams.md` §"Open seams".
- **`agent-live-invocation-bracket.test.ts`** (`behaviorGate('openwop-live-invocation-bracket', …)`, gated on `agents.liveRuntime.supported`) — drives the `POST /v1/host/sample/agents/live-invoke` seam + the test event-log seam to assert the §E bracket: `agent.invocation.started` is the FIRST agent-scoped event and `agent.invocation.completed` the LAST, sharing one `invocationId`, with `source`/`outcome` in their closed enums, both content-free.
- **`agent-live-structured-output.test.ts`** (`behaviorGate('openwop-live-structured-output', …)`, gated on `agents.liveRuntime.structuredOutput`) — a result violating `handoff.returnSchemaRef` fails the invocation (`outcome:"failed"`, `schemaValidated != true`) rather than shipping as `completed` (§B step 6), via the `forceInvalidResult` seam param.
- **`agent-live-allowlist-enforced.test.ts`** (`behaviorGate('openwop-live-allowlist-enforced', …)`, gated on `agents.liveRuntime.supported`) — a tool outside the agent `toolAllowlist` is not callable (no `agent.toolCalled` for it; §F-1 / RFC 0002 §A14), via the `attemptTool` seam param.
- New lib helper `src/lib/liveRuntime.ts`; new `POST /v1/host/sample/agents/live-invoke` seam documented in `host-sample-test-seams.md` §"Open seams"; `coverage.md` rows added. No new schemas (the `agent-roster-*` schemas + the `rosterRunInitiated` / `agentInvocation{Started,Completed}` payload $defs already shipped at `Draft → Active`); no new SECURITY invariant (`roster-attribution-no-content` already exists, exercised always-on by `agent-roster-shape.test.ts` and now behaviorally here).

**RFC 0076 §B** (`ctx.http.safeFetch`) — additive + seam-gated; existing hosts pass unchanged.

### Added — RFC 0076 §B scenario

- **`safefetch-behavior.test.ts`** (seam-gated, soft-skips when `httpClient.safeFetch` is unadvertised or the seam is unwired) — drives `POST /v1/host/sample/http/safe-fetch`: SSRF block (cloud-metadata + loopback), DNS-rebinding defeat (`simulateRebindTo`), `Connection: upgrade` refusal, and the tool-hooks audit pair (`transport:"http"`) when `toolHooks.prePostEvents` is also advertised. Behavior grade `host-pending`; the SSRF guarantee reuses the existing `http-client-ssrf-guard` invariant (no new invariant). New lib helper `src/lib/safeFetch.ts`.
- **`safefetch-live-audit.test.ts`** (`behaviorGate('openwop-safefetch-live-audit', …)`, gated on `httpClient.safeFetch` **+** `toolHooks.prePostEvents`) — asserts the audit-when-both MUST against the **durable run event log** rather than the inline seam echo: drives the new `POST /v1/host/sample/http/safe-fetch-run` open seam (host executes one `ctx.http.safeFetch` inside a real run via its production injection path → `{ runId, outcome }`), then reads the run's persisted events via the test event-log seam and asserts a `callId`-paired `agent.toolCalled` (`transport:"http"`) / `agent.toolReturned` was persisted. Closes the seam-vs-production gap in `safefetch-behavior.test.ts`: a host that ships a production `createSafeFetch()` with no audit hooks passes the inline seam but FAILS this under `OPENWOP_REQUIRE_BEHAVIOR=true`. **This is the RFC 0076 §B → Accepted bar.** Run seam soft-skips on 404 (host-pending); no new SECURITY invariant (the audit MUST is RFC 0064's existing posture). New lib helpers `isSafeFetchLiveAuditAdvertised` + `safeFetchViaRun` in `src/lib/safeFetch.ts`; new open seam documented in `host-sample-test-seams.md` §"Open seams".
- The `httpClient` advertisement contract (`ssrfGuard: true` + positive `maxResponseBodyBytes`) remains covered by the existing `http-client-ssrf.test.ts`; `capabilities.schema.json` now schematizes the `httpClient` block (previously referenced only by the invariant + that test) including the new `httpClient.safeFetch` sub-capability.

**RFC 0076 §A** (`runtime.requires[]` pack platform-requirement install gate), now `Active` — all additive: the schema-vocabulary scenario is always-on/server-free, and the install-gate behavioral scenarios are seam-gated and soft-skip against a host that doesn't wire the new seam. Existing v1.0-only hosts pass unchanged.

### Added — RFC 0076 §A scenarios

- **`runtime-requires-shape.test.ts`** (always-on, server-free) — validates the `node-pack-manifest.schema.json` `$defs/Runtime.requires` closed vocabulary: every one of the 8 tokens (`net.dns`, `net.outbound`, `crypto`, `subprocess`, `fs.read`, `fs.write`, `env.read`, `clock`) validates; the field is OPTIONAL; an empty array is equivalent to omission; a raw builtin name (`node:dns/promises`) is rejected (→ `invalid_manifest`, the rejection that motivates the abstract vocabulary); duplicates fail `uniqueItems`.
- **`runtime-requires-install-gate.test.ts`** (seam-gated, soft-skips on 404) — drives `POST /v1/host/sample/packs/install-gate`: install-grant (`requires` ⊆ grant-set ⇒ installed); install-refuse (ungranted primitive ⇒ `pack_runtime_requirement_unmet { unmet, manifest, advice? }`, the `capability_not_provided` envelope); non-sandbox SHOULD-projection (a non-gating host installs and projects `requires[]` onto the inventory entry). Behavior grade `host-pending` — first adopter is MyndHyve's install-time gate against `core.openwop.http` declaring `["net.dns","net.outbound"]`.
- New seam **`POST /v1/host/sample/packs/install-gate`** documented in `host-sample-test-seams.md` §"Open seams"; new lib helper `src/lib/runtimeRequires.ts`; `coverage.md` rows added.

## [1.8.0] — 2026-05-26

Minor bump — ships the conformance scenarios for the **spec-gap Draft cohort (RFCs 0067 / 0068 / 0069)**. All additive: every behavioral scenario is capability-gated and soft-skips against a host that doesn't advertise the surface (or doesn't wire the seam), and the always-on scenarios are server-free schema/corpus assertions. Existing v1.0-only hosts pass unchanged. (1.7.0 was the lockstep version bumped in the v1.1.4 release without its own scenario delta; this entry resumes the scenario-delta narrative.)

### Added — RFC 0067 / 0068 / 0069 scenarios

- **RFC 0067** (provider-catalog conventions) — `byok-auth-modes.test.ts` (always-on schema-shape of `aiProviders.authModes` + the four-mode enum; discovery-gated §B auth-mode-contract cross-field checks — every `authModes` key in `supported`, every `apiKey` provider in `byok`, every `["none"]` provider absent from `byok`, `oauth-*` providers aligned to `capabilities.oauth.providers[]`).
- **RFC 0068** (memory consolidation + standing commitments) — `memory-consolidation-shape.test.ts` (always-on; the `agents.memoryConsolidation`/`agents.commitments` capability blocks + the `agent.memory.consolidated`/`commitment.fired` payload $defs, incl. the negative that `commitment.fired` without `memoryRef` is rejected), `memory-consolidation-idempotent.test.ts` (gated on `agents.memoryConsolidation.supported`; §D `outputCount ≤ inputCount` + the no-op-second-pass idempotence MUST + SR-1 carry-forward, via the `/v1/host/sample/memory/consolidate` seam), `commitment-fired.test.ts` (gated on `agents.commitments.supported`; content-free `commitment.fired` with `memoryRef` provenance + fire-once + the no-intention-text assertion, via the `/v1/host/sample/commitment/fire` seam).
- **RFC 0069** (exec-class tool host-extension safety contract) — `exec-not-protocol-tier.test.ts` (always-on, server-free structural assertion that no `core.*`/`openwop.*` identifier, no `capabilities.schema.json` property, and no RunEventType denotes arbitrary command execution; positive control allows `vendor.*`/`x-host-*-exec`). Backs the new protocol-tier SECURITY invariant `exec-must-not-be-protocol-tier`.

## [1.6.1] — 2026-05-25

Patch — fixes a stale allowlist in `redaction.test.ts` that contradicted the same release's `capabilities.schema.json`. Reported by MyndHyve against the 1.6.0 cohort run.

### Fixed

- **`redaction.test.ts:103`** — the `secrets.scopes` member check hardcoded `['tenant', 'user', 'run']`, omitting `'workspace'`. The canonical `secrets.scopes` enum in `capabilities.schema.json` is `["tenant", "user", "run", "workspace"]` (`workspace` is the RFC 0046/0048 sub-tenant scope, additive). A host honestly advertising `secrets.scopes: ['workspace', …]` (e.g. MyndHyve `workflow-runtime`) wrongly failed the scenario. The allowlist now tracks the schema enum. No wire-shape change; the schema and RFC 0046 §A were already canonical — only the test was stale.

## [1.6.0] — 2026-05-25

Minor bump per `PUBLISHING.md` §"Versioning alignment" — ships the conformance scenarios for the **MyndHyve protocol-extension cohort (RFCs 0045–0054)** so adopting hosts can pin the released suite, run it against their deployment, and report pass for `Draft → Active → Accepted` graduation (per `RFCS/0001-rfc-process.md` §"Promotion to Accepted"). All additive — every new scenario is capability-gated and soft-skips against a host that doesn't advertise the surface, so existing v1.0-only hosts pass unchanged.

### Added — RFC 0045–0054 cohort scenarios

- **RFC 0045** (connector pack manifest) — `connector-manifest-validity.test.ts` (server-free: §A schema validity of the `connector` block + both ConnectorAuth variants; §B action/trigger typeId-resolution).
- **RFC 0046** (`host.credentials`) — `credentials-capability-shape.test.ts` (always) + `credential-payload-redaction.test.ts` (gated; SECURITY invariant `credential-payload-redaction` via the `credentials/echo` seam).
- **RFC 0047** (`host.oauth`) — `oauth-capability-shape.test.ts` + `oauth-connector-redaction.test.ts` (gated; token redaction via the `oauth/connector-echo` seam).
- **RFC 0048** (identity triple) — `identity-owner-shape.test.ts` (server-free) + `cross-workspace-isolation.test.ts` (gated; fail-closed `run_forbidden` via the `identity/*` seams).
- **RFC 0049** (RBAC) — `authorization-roles-shape.test.ts` (always) + `authorization-fail-closed.test.ts` (gated; SECURITY invariant `authorization-fail-closed` via the `authorization/decide` seam).
- **RFC 0050** (SAML / SCIM) — `auth-saml-profile.test.ts` + `auth-scim-profile.test.ts` (advertisement shape always; behavior opt-in via `OPENWOP_TEST_SAML_IDP_URL` / `OPENWOP_TEST_SCIM_URL` + the `auth/saml/validate` + `auth/scim/provision` seams). Now ships a **bundled synthetic SAML IdP harness** (`conformance/src/lib/saml-idp.ts`, `node:crypto` RSA-SHA256, no deps) that mints the 1-positive + 6-negative assertion variants and whose `verify()` implements the RFC 0050 §A MUST list — `auth-saml-profile.test.ts` runs the full negative reference suite **server-free**; a host's real ACS validates the same assertions over the seam.
- **RFC 0051** (approval gate) — `approval-gate-events.test.ts` (server-free) + `approval-gate-flow.test.ts` (gated; unauthorized-denied + override-audited via the `governance/approval-gate` seam).
- **RFC 0052** (scheduling) — `scheduling-capability-shape.test.ts` (always) + `scheduling-cron-fires-once.test.ts` (gated; once-per-tick + missed-tick via the `scheduling/tick` seam).
- **RFC 0053** (dead-letter) — `deadletter-capability-shape.test.ts` (always) + `deadletter-retry-exhaustion.test.ts` (gated; `run.dead_lettered` + fork-eligibility via the `deadletter/exhaust` seam).
- **RFC 0054** (run diff) — `run-diff-*.test.ts` (landed with the run-diff endpoint).

Two new SECURITY invariants gated in this cohort: `credential-payload-redaction` (0046, also covers 0047 tokens) + `authorization-fail-closed` (0049). New `/v1/host/sample/*` seams are catalogued in `spec/v1/host-sample-test-seams.md` §"Open seams". Suite scenario-file count → 230.

## [1.5.0] — 2026-05-22

Minor bump per `PUBLISHING.md` §"Versioning alignment" — unblocks MyndHyve's RFC 0044 + RFC 0039 Half A co-graduation by shipping the relaxed + RFC-0044-routing assertion logic in `multi-agent-confidence-escalation.test.ts`. No new scenario files; no new fixtures. Behavioral honesty pass on 8 sandbox scenarios + schema additions for the new RFC 0044 capability advertisement.

### Changed — RFC 0044 interrupt-kind routing in `multi-agent-confidence-escalation.test.ts`

Previously the scenario asserted `expect(terminal.status).toBe('waiting-clarification')` — strict equality on the clarify-kind escalation path, which rejected even RFC 0039 §A's own escalate-approval path (→ `waiting-approval`). v1.5.0 ships the relaxed + RFC-0044-routing logic landed in upstream commits `f03d01d` (relaxation to accept both canonical statuses) + `641d088` (RFC 0044 vendor-kind routing):

- **Canonical kind advertised** (`clarification` / `approval`) → strict `expect(terminal.status).toBe('waiting-clarification' | 'waiting-approval')`.
- **Vendor kind advertised** (`x-host-<host>-<kind>` per `host-extensions.md` §"Canonical prefixes") → `expect(terminal.status.startsWith('waiting-')).toBe(true)`; the host's `interrupt.md` mapping determines the suffix.
- **No advertisement** → fall back to the canonical either-status check (preserves the `f03d01d` relaxation).

This unblocks MyndHyve's `confidenceEscalationInterruptKind: 'x-host-myndhyve-low-confidence'` advertisement (their entrenched `interrupt.kind: 'low-confidence'` → `waiting-approval` mapping) without forcing a cross-cutting rename of `LOW_CONFIDENCE_SUSPEND_REASON` + `mockAgent.node` + `escalationThreshold.ts` + downstream UI consumers. See RFC 0044 §B (`RFCS/0044-confidence-escalation-interrupt-kind-advertisement.md`) for the normative contract.

### Changed — Sandbox scenarios converted vacuous `expect(true).toBe(true)` to `it.todo` (honesty pass)

The 8 `sandbox-*.test.ts` scenarios in v1.4.0 carried `expect(true).toBe(true)` tautology assertions for their behavioral legs. v1.5.0 converts them to `it.todo()` per upstream commit `5864a2f`:

- `sandbox-no-host-process-escape.test.ts`
- `sandbox-no-network-escape.test.ts`
- `sandbox-no-host-fs-escape.test.ts`
- `sandbox-no-host-env-leak.test.ts`
- `sandbox-timeout-cap.test.ts`
- `sandbox-memory-cap.test.ts`
- `sandbox-no-cross-pack-mutation.test.ts`
- `sandbox-capability-gate-respected.test.ts`

Test reporters now surface 8 todos instead of 8 vacuous passes. The advertisement-shape probes (in `sandbox-no-host-fs-escape`, `sandbox-memory-cap`, `sandbox-timeout-cap`) still run real discovery-doc assertions when capabilities are advertised. Behavioral assertions light up when a sandbox-executing reference host wires the seam.

### Changed — `schemas/capabilities.schema.json` (vendored): adds `multiAgent.executionModel.confidenceEscalationInterruptKind`

Per RFC 0044 §A. The optional field accepts the canonical literal `"clarification"` / `"approval"` OR a vendor extension matching `^x-host-[a-z][a-z0-9-]*-[a-z][a-z0-9-]*$` per `host-extensions.md` §"Canonical prefixes". Required for the routing logic above; absent advertisement falls back to the canonical-status check.

### No new scenario files

Scenario file count unchanged at 205 (the v1.4.0 baseline). All changes are behavior modifications to existing files.

### Known limits — unchanged from v1.4.0

The 6 `it.todo` behavioral assertions across RFC 0034 OTel-seam-gated, RFC 0040 traceparent-propagation, RFC 0041 refusal-divergence + observable-sequence scenarios remain. The 8 sandbox `it.todo` assertions are new in v1.5.0 (replacing the v1.4.0 vacuous-pass shapes).

## [1.4.0] — 2026-05-22

Minor bump per `PUBLISHING.md` §"Versioning alignment" — bundles 45 new conformance scenarios + 23 new fixtures landing since the 1.3.0 publish (2026-05-19). Unblocks non-steward host adoption of RFCs 0027 + 0028 + 0029 + 0030 + 0031 + 0032 + 0033 + 0034 + 0035 + 0036 + 0037 + 0039 + 0040 + 0041 against a single suite version.

### Added — RFC 0030-0033 envelope LLM-contract-hardening (Accepted 2026-05-21)

12 new scenarios + 7 new fixtures covering the envelope-reliability surface:

- **Reasoning** — `envelope-reasoning-shape.test.ts` (always-on; OPTIONAL `reasoning` property on the 3 universal-kind schemas), `envelope-reasoning-secret-redaction.test.ts` (RFC 0034 OTel-seam-gated; SR-1 redaction probe).
- **Tier-1 subset** — `envelope-tier-one-subset-static.test.ts` (always-on for the no-`oneOf`/`allOf`/`not`/`prefixItems`/`propertyNames` rule; strict-mode gated for OpenAI-only constraints).
- **Variant discriminator** — `envelope-variant-discriminator-static.test.ts` (always-on; every `anyOf` branch declares a single-string-enum discriminator in `required`).
- **Model capability gating** — `model-capability-substituted.test.ts` (advertisement-shape probe on `capabilities.modelCapabilities.advertised[]`), `model-capability-insufficient.test.ts`, `node-module-required-capabilities-shape.test.ts`.
- **Envelope reliability events** — `envelope-retry-attempted.test.ts` (shared advertisement-shape probe for both MUST-tier events per RFC 0032 §C), `envelope-retry-exhausted.test.ts`, `envelope-refusal-shape.test.ts`, `envelope-truncated.test.ts`, `envelope-nl-to-format-engaged.test.ts`, `envelope-recovery-applied.test.ts`. Paired with SECURITY invariants `envelope-refusal-no-prompt-leak` + `envelope-recovery-no-content-leak`.
- **RFC 0033 truncation-vs-schema-violation** — `envelope-completion-distinguishes-truncation.test.ts`, `envelope-truncation-cap-exhaustion.test.ts`.

Fixtures: `conformance-envelope-{retry-attempted, retry-exhausted, refusal, truncated, truncation-cap-exhaustion, nl-to-format-engaged, recovery-applied}.json`.

### Added — RFC 0027 + 0028 + 0029 prompts track (Active; path-to-Accepted is non-steward adoption)

11 new scenarios + 9 new fixtures covering the prompts surface:

- **Wire shape (RFC 0027)** — `prompt-template-shape.test.ts` (always-on Ajv compile + round-trip), `prompt-composed-secret-redaction.test.ts` (capability-gated SR-1 probe), `prompt-composed-trust-marker.test.ts` (RFC 0020 §D `<UNTRUSTED>...</UNTRUSTED>` propagation), `prompt-all-four-kinds-events.test.ts` (system/user/schema-hint/few-shot end-to-end), `prompt-end-to-end-events.test.ts` (full prompt lifecycle through `core.openwop.local.sample.demo.mock-ai`).
- **Library endpoints (RFC 0028)** — `prompt-list-and-fetch.test.ts` (`GET /v1/prompts` + `GET /v1/prompts/:templateId`), `prompt-mutable-lifecycle.test.ts` (`POST`/`PATCH`/`DELETE`), `prompt-render-deterministic.test.ts` (`POST /v1/prompts/:templateId:render` deterministic output), `prompt-pack-install.test.ts` (`kind: "prompt"` pack boot-time install + `?source=pack` filter).
- **Resolution chain (RFC 0029)** — `prompt-resolution-chain-node-wins.test.ts` (layer 1 supersedes 2-4), `prompt-resolution-chain-agent-intrinsic.test.ts` (layer 2 wins when no layer 1), `prompt-resolution-chain-fallback-cascade.test.ts` (layer 3 → 4 → null cascade; chain[] always lists every attempted layer).

Fixtures: `conformance-prompt-{all-four-kinds, end-to-end}.json` plus the per-template directory at `fixtures/prompt-templates/` (`conformance-prompt-{writer-system, writer-user, schema-hint, few-shot, few-shot-2, secret-redaction, trust-marker}.json`).

### Added — RFC 0035 sandbox execution contract (Active; reference-impl-tier today, protocol-tier on first sandbox host)

8 new scenarios — one per failure-mode invariant in `host-capabilities.md` §"Sandbox execution contract (RFC 0035)":

- `sandbox-capability-gate-respected.test.ts` — `sandbox_capability_denied` envelope when a sandbox call hits a capability not in `allowedHostCalls`.
- `sandbox-memory-cap.test.ts` — `sandbox_memory_exceeded` envelope when memory cap breached.
- `sandbox-timeout-cap.test.ts` — `sandbox_timeout` envelope when wall-clock cap breached.
- `sandbox-no-cross-pack-mutation.test.ts` — sandboxed pack A cannot mutate state owned by sandboxed pack B.
- `sandbox-no-host-env-leak.test.ts` — host environment variables MUST NOT be visible inside the sandbox.
- `sandbox-no-host-fs-escape.test.ts` — `sandbox_escape_attempt` with `escapeKind: "host-fs-escape"` envelope.
- `sandbox-no-host-process-escape.test.ts` — `sandbox_escape_attempt` with `escapeKind: "host-process-escape"` envelope.
- `sandbox-no-network-escape.test.ts` — sandboxed code MUST NOT egress to networks not in `allowedHostCalls`.

(Canonical scenario naming is `sandbox-*`; RFC 0035 prose that names them `node-pack-sandbox-*` will reconcile in a follow-up edit.)

### Added — RFC 0036 multi-region + cross-engine ordering (Active; path-to-Accepted is Postgres-host simulator + non-steward host)

1 new scenario:

- `cross-engine-append-ordering.test.ts` — capability-gated on `eventLog.crossEngineOrdering.supported: true`; asserts append-ordering invariants across `core.engine.append` calls from concurrent engines.

(`multi-region-idempotency.test.ts` remains shape-only pending multi-region simulator or deployment; tracked in `docs/KNOWN-LIMITS.md`.)

### Added — RFC 0037 multi-agent execution model Phase 1 (Active; reference workflow-engine advertises)

1 new scenario + 2 fixtures:

- `multi-agent-handoff-state-machine.test.ts` — advertisement-shape probe (always-on) + behavioral assertion (capability-gated on `multiAgent.executionModel.supported: true`) covering the 7 handoff state-machine transition events with chained `causationId`.

Fixtures: `conformance-multi-agent-handoff.json` (parent workflow) + `conformance-multi-agent-handoff-child.json` (child workflow). Reference workflow-engine advertises under `OPENWOP_MULTI_AGENT_EXECUTION_MODEL=true`.

### Added — RFC 0039 multi-agent Phase 2 (confidence + memory lifecycle; Active)

2 new scenarios + 1 fixture:

- `multi-agent-confidence-escalation.test.ts` — gated on `multiAgent.executionModel.version >= 2`; asserts decisions with `confidence < confidenceEscalationFloor` MUST emit `core.workflowChain.confidence-escalated` event + suspend with `interrupt.kind: 'clarification'` + NOT execute the worker dispatch.
- `multi-agent-memory-lifecycle.test.ts` — advertisement-shape probe + 2 `it.todo` behavioral assertions for MAE-2 cross-run TTL + MAE-3 replay snapshot (lights up when a memory-advertising Phase 2 host wires the test seam).

Fixture: `conformance-multi-agent-confidence-escalation.json`.

### Added — RFC 0040 multi-agent Phase 3 (cross-host causation; Active)

3 new scenarios:

- `cross-host-causation-shape.test.ts` — always-on when discovery reachable; asserts the shape of `multiAgent.executionModel.crossHostCausation.{supported, hostId, ancestryEndpointSupported}` + `version >= 3` when advertised.
- `cross-host-ancestry-endpoint.test.ts` — capability-gated on `crossHostCausation.ancestryEndpointSupported: true`; covers `GET /v1/runs/{runId}/ancestry` top-level-run path (`parent: null`) + the 404 contract when the capability is not advertised.
- `cross-host-traceparent-propagation.test.ts` — capability-gated behavioral; 2 `it.todo` assertions for outbound MCP + A2A `traceparent` injection (lights up when `OPENWOP_MCP_REAL_SERVER_URL` / `OPENWOP_A2A_REAL_PEER_URL` env harness ships).

### Added — RFC 0041 multi-agent Phase 4 (replay determinism; Active)

3 new scenarios:

- `replay-llm-cache-key-portable.test.ts` — RFC 0041 §E SECURITY-invariant probe (intra-host reproducibility + non-recipe-field invariance + Phase 4 advertisement alignment). Reuses the existing `POST /v1/host/sample/test/llm-cache-key` seam from `replay-llm-cache-key.test.ts`.
- `replay-divergence-at-refusal.test.ts` — advertisement-shape probe + 2 `it.todo` for the dual-direction refusal-divergence case (original=valid + replay=refusal AND original=refusal + replay=valid).
- `replay-observable-sequence-determinism.test.ts` — 2 `it.todo` for §C boundary byte-equivalence + observable-result caching (lights up when a `conformance-phase4-nondet-tool` fixture ships).

### Changed

- `conformance/coverage.md` updated with the 45 new scenarios mapped to RFC + invariant tier.
- `conformance/fixtures.md` catalog updated with the 23 new fixture rows + per-fixture contracts.
- Shared helper extraction: `conformance/src/lib/llm-cache-key-recipe.ts` exports `canonicalize`, `projectRecipe`, `expectedCacheKey`, `callCacheKeySeam` — consumed by both `replay-llm-cache-key.test.ts` (existing) and `replay-llm-cache-key-portable.test.ts` (new).

### Fixed

- `replay-llm-cache-key-portable.test.ts` Phase 4 advertisement-alignment test guards against `undefined < 4 === false` fall-through (`typeof version !== 'number'` check before comparison).
- Soft-skip patterns across the new Phase 4 + RFC 0040 scenarios converted from bare `return` to `ctx.skip()` so test reporters surface skipped capability gates as `skipped` rather than vacuous `passed`.

### Known limits (light up when host wires the matching test seam)

- 6 `it.todo` behavioral assertions across the RFC 0034 OTel-seam-gated, RFC 0040 traceparent-propagation, RFC 0041 refusal-divergence + observable-sequence scenarios. All scenarios soft-skip cleanly when their gating capability is unset.

## [1.3.0] — 2026-05-19

Minor bump per `PUBLISHING.md` §"Versioning alignment" — conformance scenario + fixture additions land on a minor. Closes the conformance-republish acceptance gate on RFC 0024 (§"Active → Accepted" criterion b) and bundles the wider behavioral-coverage push that converted ~50 `it.todo()` placeholders into live behavioral assertions across the RFC 0013 / 0016 / 0017 / 0022 / 0023 / 0024 surface.

### Added — RFC 0024 streaming reasoning (headline)

- **`conformance/fixtures/conformance-agent-reasoning-streaming.json`** — new RFC 0024 fixture. Drives the `core.conformance.mock-agent` typeId via `mockReasoning.streamChunks` (extended schema entry per RFC 0024 §"Conformance") to emit a deterministic sequence of `agent.reasoning.delta` events followed by exactly one closing `agent.reasoned`. The closing event's `reasoning` field MUST equal the concatenation of all chunks; deltas MUST carry monotonically-increasing `sequence` starting at 0 and MUST all precede the closing event in the event log.
- **`conformance/src/scenarios/agentReasoningStreaming.test.ts`** — new scenario gating on `capabilities.agents.supported: true` AND `capabilities.agents.reasoning.streaming: true` AND `getReasoningVerbosity() !== 'off'`. Asserts: (a) at least one `agent.reasoning.delta` event surfaces; (b) deltas appear in monotonic sequence order; (c) concatenated deltas equal the closing `agent.reasoned.reasoning` byte-for-byte; (d) the last delta's `eventLogIdx` strictly precedes the closing event's `eventLogIdx`; (e) the closing `agent.reasoned.causationId` chains correctly per `replay.md` §"Determinism with non-deterministic agents". Hosts without the streaming flag skip cleanly.
- **`schemas/core-conformance-mock-agent-config.schema.json`** updated with the `streamChunks` field on `mockReasoning` per RFC 0024 §"Conformance".
- **`spec/v1/node-packs.md`** Authorized-Emitters table for the `agent.*` family extended with `agent.reasoning.delta` (RFC 0024 addendum).
- **`spec/v1/capabilities.md`** §`agents.reasoning` documents the `streaming: boolean` field (default `false`); spec text + JSON Schema additions in `schemas/capabilities.schema.json`.

### Added — RFC 0022 §C variable-mapping refusal contract

- **3 new fixture variants** for the unset-default + per-worker-override + subWorkflow-unset edges: `conformance-dispatch-input-mapping-no-default.json`, `conformance-dispatch-per-worker-override.json`, `conformance-subworkflow-input-mapping-no-default.json`. Catalog rows added to `conformance/fixtures.md`.
- **`dispatch-input-mapping.test.ts`** + **`subworkflow-input-mapping.test.ts`** + **`dispatch-cross-worker-handoff.test.ts`** behavioral assertions for HVMAP-1a-null + HVMAP-1a-refusal + HVMAP-1c-override + HVMAP-2-unset + HVMAP-2-refusal — exercising both the projection paths and the `validation_error` refusal contract from RFC 0022 §C when a host does NOT advertise the gating capability.

### Added — Thread C: child-lifecycle fixtures

- **`conformance-dispatch-cancellable-child.json`** + **`conformance-dispatch-deterministic-fail-child.json`** support `dispatch-cross-worker-handoff` outputMapping skip-on-failure semantics and child-cancellation propagation tests. 2 new behavioral assertions in `dispatch-output-mapping.test.ts`.

### Added — Threads E.1 / E.2 / E.3: event-log query + OTel + debug-bundle seams

- **`event-log-query.test.ts`** — `eventLogQuery({fromSeq, toSeq, types[], causationId})` projection seam exercised via 12 behavioral assertions previously `it.todo()`. Gates on the host's advertisement of `host.eventLog.query.supported: true`.
- **`otel-trace-propagation-subworkflow.test.ts`** — W3C traceparent propagation across the dispatch boundary; reads context from the closing `runOrchestrator.decided`'s tracecontext and asserts the child `core.subWorkflow` inherits the parent trace.
- **`debug-bundle.test.ts`** + **`debug-bundle-redaction.test.ts`** — assert the host's debug-bundle endpoint surfaces the redacted event projection per SR-1 (no BYOK credential material in the bundle's event-log slice).

### Added — Thread F: stream/search/blob/queue/table/cache

- **`stream.test.ts`** + **`search-knn.test.ts`** + **`blob-presign.test.ts`** — 3 todos converted to behavioral via the `/v1/host/sample/test/surface` seam.
- **`queue-publish-consume-roundtrip.test.ts`** + **`queue-ack-nack-dlq.test.ts`** — full RFC 0017 §B point 2 ack/nack/DLQ state machine asserted end-to-end (consume → ack drop, consume → nack(requeue=true) re-queues at head with incremented deliveryCount, consume → deadLetter routes to `<subject>.dlq` with `{ original, deadLetterReason }` wrapper).
- **`table-cursor-pagination.test.ts`** + **`table-schema-enforcement.test.ts`** — RFC 0016 §B points 2+3: first-insert declares per-column types, divergent-type insert throws `table_schema_violation`; opaque base64 cursor pagination with `nextCursor: null` on the final page.
- **`cache-ttl-expiry.test.ts`** + **`kv-ttl-expiry.test.ts`** — TTL expiry assertions via the host-side test seam.
- **`sql-transaction-atomicity.test.ts`** + **`vector-knn-roundtrip.test.ts`** — round-trip + atomicity assertions on the SQL + vector surfaces.
- **`replay-llm-cache-key.test.ts`** — `replay.md` §"LLM cache-key recipe" §B asserted via the new `llm-cache-key` host seam (`POST /v1/host/sample/test/llm-cache-key`). Cross-host parity (B-suffixed runs against `OPENWOP_BASE_URL_B`) stays deferred awaiting cross-host plumbing.

### Added — AI envelope behavioral assertions

- **`aiEnvelope.{schemaDrift,redaction,correlationReplay}.test.ts`** — 9 todos converted to behavioral via the extended `host/envelopeAcceptor.ts` seam: (1) `schemaVersionFloor` + `envelopeStrictness` for below-floor refusal under `strict`; (2) `priorCorrelations` for same-correlationId re-emission returning the cached outcome AND same-correlationId-different-type refusing with `envelope_correlation_conflict`; (3) `byokCanaries` for recursive deep substitution of canary values with the canonical SR-1 `[REDACTED:<secretId>]` marker per `agent-memory.md:66`.

### Added — Driver helpers + opt-out axes

- **`conformance/src/lib/host-toggle.ts`** (NEW) — driver helpers `setHostCapability(name, value)`, `resetHostCapabilities()`, `isToggleAvailable()`. All operations soft-skip on HTTP 404 so non-seam hosts keep advertisement-shape coverage intact; scenarios MUST reset in `finally{}`. Backed by `POST /v1/host/sample/test/capability-toggle` on the reference workflow-engine.
- **`OPENWOP_OPTED_OUT_FIXTURES`** + **`OPENWOP_OPTED_OUT_SCENARIOS`** — two new operator-side env axes (CSV + trailing-`*` glob support) for hosts that auto-load every `conformance-*.json` on disk but do NOT implement the gated feature for some of them. Symmetric to the existing `OPENWOP_OPTED_OUT_PROFILES`. `conformance/src/lib/env.ts` + `conformance/src/lib/fixtures.ts` carry the helpers; `fixtures-gating.test.ts` adds 12 parser-edge-case tests covering CSV + glob semantics.

### Added — RFC 0013 Phase 3 reference host expansion

- **`host-in-memory`** gains the Phase 3 surface; new scenarios assert the in-memory host now passes the same Phase 3 advertisement-shape suite as the SQLite host. Per `INTEROP-MATRIX.md`, both reference hosts now advertise Phase 3.

### Tightened

- **Persisted envelope-correlation dedup seam** (`be89f4d`) — `priorCorrelations` now reads from a real persisted store on the reference workflow-engine, not just an in-flight map. Scenario assertions strengthened to survive a process restart between the original `accept` and the replay.
- **`apps/workflow-engine/.../host/capabilityOverlay.ts`** (NEW reference-host file) — process-local overlay over advertised capability flags, consulted by `validateDefinition` at workflow-register time. Defaults `agents.dispatchMapping` and `subWorkflow.inputMapping` to `false` per the honest-advertisement principle (the reference workflow-engine implements the RFC 0022 §C refusal contract but does NOT yet execute the mapping itself).
- **`examples/hosts/sqlite/src/server.ts` artifact-route stub** — `checkAuth` now runs BEFORE any 404 across HEAD/POST/PUT/DELETE; non-GET → 405 method_not_allowed (per `rest-endpoints.md §getArtifact` advertising GET only); GET → 404 not_found. Closes an unauthenticated runId/artifactId probe surface that the prior catch-all 404 left open.

### Compatibility

**Additive** per `COMPATIBILITY.md §2.1`. New fixtures, new scenarios, new driver helpers, new env axes — no existing scenario was relaxed; no existing fixture was renamed or its semantics changed; no existing host-side contract changed. RFC 0024's new event type `agent.reasoning.delta` is gated on `capabilities.agents.reasoning.streaming: true` (default `false`); hosts that omit it advertise the existing non-streaming contract and skip the new scenario cleanly. The capability-overlay toggle endpoint and the new sample-namespaced test seams live under the sample-namespaced test-seam prefix per `host-extensions.md` §"Canonical prefixes" — explicitly not part of the v1 wire contract.

### Notes

- This bump does NOT change the v1.0 spec corpus surface; `@openwop/openwop@1.1.x`, `openwop-client@1.1.x`, and the Go SDK stay locked to their current versions per `PUBLISHING.md` §"Versioning alignment" ("Conformance scenario addition | @openwop/openwop-conformance minor bump; other artifacts unaffected").
- Trigger: push `openwop-conformance/v1.3.0` per `.github/workflows/openwop-publish.yml` (only the `publish-conformance` job runs).
- RFC 0024 §"Active → Accepted" — this republish resolves criterion (b) ("next `@openwop/openwop-conformance` republish carrying the new fixture+scenario to downstream consumers"). Criterion (a) (external host advertisement evidence) remains open.

## [1.2.0] — 2026-05-18

Minor bump per `PUBLISHING.md` §"Versioning alignment" — conformance scenario additions land on a minor. Captures the RFC 0022 + RFC 0023 fixture/scenario surface that landed across `cf7df05`, `02a84e1`, `a8a8594`, `f94d2e1`, `87c5de7`, `22d9f92`, `a025a85`, and `a65ea0e`.

### Added

- **RFC 0023 — Conformance agent-event emitters.** New conformance-only `core.conformance.mock-agent` typeId schema (`schemas/core-conformance-mock-agent-config.schema.json`) carrying five test hooks (`mockReasoning`, `mockToolCalls`, `mockHandoff`, `mockDecision`, `mockConfidence`) that drive deterministic `agent.*` event emission. New `capabilities.conformance.mockAgent: boolean` advertisement (RFC 0023 §B.2). The two affected fixtures (`conformance-agent-reasoning`, `conformance-agent-low-confidence`) re-pinned from `core.identity` (a passthrough primitive) to the new conformance-only typeId — removes the prior undocumented host-side `emitReasoningTrace` / `mockConfidence` hooks on `core.identity` that downstream hosts adopted by reading existing implementations. Authorized-Emitters table for the `agent.*` family added to `spec/v1/node-packs.md` (normative pointer to RFC 0023 §A).
- **RFC 0022 — `core.dispatch` + `core.subWorkflow` runtime variable mapping.** Four new behavioral scenarios graduated from `it.todo()`: HVMAP-1a (`dispatch.inputMapping` projection), HVMAP-1b (`dispatch.outputMapping` harvest with skip-on-failure semantics), HVMAP-1c (sequential cross-worker handoff via `perWorker{Input,Output}Mappings`), HVMAP-2 (`subWorkflow.inputMapping` seeding overriding `defaultValue`). Capability flags `capabilities.agents.dispatchMapping` + `capabilities.subWorkflow.inputMapping` added with normative refusal-at-registration semantics.
- **New fixtures.** `conformance-dispatch-{input,output,cross-worker-handoff}-mapping` (3 supervisor + dispatch parent topologies), `conformance-dispatch-{input,output}-mapping-child` (2 child fixtures), `conformance-dispatch-cross-worker-handoff-child-{a,b}` (2 child fixtures), `conformance-subworkflow-input-mapping{,-child}` (parent + child). Catalog in `conformance/fixtures.md` reflects all rows.
- **Supervisor conformance hooks.** `spec/v1/node-packs.md` §`core.orchestrator.supervisor` row documents three test-only config keys: `mockConfidence` (existing, normalized), `mockPendingDecision` (existing, normalized), `mockDispatchPlan` (new — `OrchestratorDecision[]` indexed by prior decision count; lets fixtures script multi-worker dispatch sequences without an LLM). All three are conformance-only and gated by `capabilities.conformance.mockAgent` when used outside conformance-prefixed workflow ids.

### Tightened

- **`agentReasoningEvents.test.ts` causationId chain.** Now asserts `agent.toolReturned.causationId === paired agent.toolCalled.eventId` per the normative MUST in RFC 0002 §B (`agentToolReturned`). Previously the scenario only validated callId pairing, masking impl deviations on the strict event-log identity chain that `spec/v1/replay.md` §"Determinism with non-deterministic agents" depends on. Gated on the matched `agent.toolCalled.eventId` actually surfacing in the host's `/events` projection — hosts that omit eventId from their projection skip-equivalent (and SHOULD add it).
- **`agentReasoningEvents.test.ts` per-event-type identity check.** Per-event-type branching in the `payload.agentId` assertion: `agent.handoff` is now checked against the canonical `fromAgentId` + `toAgentId` shape (per `run-event-payloads.schema.json` §`agentHandoff`); the other four events stay on the `agentId` field. Previously the blanket `payload.agentId` check was over-strict against the canonical handoff schema.

### Compatibility

Strictly additive at the scenario level; the causationId tightening is a behavioral assertion against a normative MUST that was previously under-tested. Hosts that already honor RFC 0002 §B (`causationId` MUST equal the paired `agent.toolCalled.eventId`) continue to pass. Hosts using callId-only pairing without setting `causationId` were previously passing despite a normative-MUST deviation; they now fail and need to ship the executor extension that returns eventId synchronously from `appendEvent` (the Postgres reference host pattern is the recommended migration path — see `examples/hosts/postgres/src/server.ts` `makeEventId(runId, calledEv.seq)`).

### Notes

- `@openwop/openwop@1.1.x` SDK + spec corpus surface are unchanged by this conformance bump — only the conformance package re-publishes per the `openwop-conformance/v*` tag → `publish-conformance` job in `PUBLISHING.md` §"Tag conventions."
- A handful of `it.todo()` cases remain in the dispatch + subWorkflow scenarios (unset-variable projection, capability-refusal, child-failed/cancelled outputMapping skip, per-worker override precedence, mid-run no-propagation). These are tracked as future work and require conformance-harness extensions (capability-toggle hook, deterministic-fail child fixture, cancellable child fixture, fixture variants omitting defaultValues) outside the scope of this release. (**Closed in 1.3.0 (2026-05-19)** — all deferred cases promoted to live behavioral tests; see the 1.3.0 entries for "RFC 0022 §C variable-mapping refusal contract", "Thread C: child-lifecycle fixtures", and "Driver helpers + opt-out axes" above.)

## [1.0.0] — 2026-05-10

Reset to the OpenWOP v1.0 production-release baseline.

### What's covered

- Server-free spec-corpus validation across JSON Schemas, OpenAPI, AsyncAPI, REST endpoint docs, fixture docs, SDK helper surfaces, and TypeScript publish artifacts.
- Black-box scenarios for discovery, workflow listing, run lifecycle, events, interrupts, cancellation, replay/fork behavior, idempotency, concurrency, malicious manifests, and route coverage.
- Packaged API contracts (`api/`, `schemas/`, fixtures, and coverage docs) so installed conformance runs do not depend on a repository checkout.
- Production metadata gates for package names, licenses, repository URLs, stale import paths, and v1.0 release posture.

### v1.x additions

- Reference deployment compatibility matrix automation.
- Optional server-required scenario bundles for deployment-specific auth and credential profile checks.
