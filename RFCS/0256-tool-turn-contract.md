# RFC 0256: the tool-turn contract

| Field             | Value                                                           |
| ----------------- | --------------------------------------------------------------- |
| **RFC**           | 0256                                                            |
| **Title**         | How a host admits model output: three channels, one admission order, trust that restricts approvers, tool-turn recovery and replay, and declared provider-executed tools |
| **Status**        | `Accepted`                                                      |
| **Author(s)**     | David Tufts (@davidscotttufts)                                  |
| **Created**       | 2026-10-30                                                      |
| **Updated**       | 2026-12-31 — **`Active` → `Accepted`**; §B review deferred by steward exemption (2026-10-17). Evidence tier: tier-1 — openwop-app side revision of production image `sha256:667853d18ec4…` on suite 2.51.6 (`openwop-app-cert-side-2.51.6-667853d18.json`, build `image-digest:sha256:667853d18ec4…`, signed `openwop-app-bundle-2`, all three claimed profiles certified, 657 pass / 0 fail / 0 blocked; sha256 `0ddf2235fac3…`; `--verify` under the key production's discovery publishes: VERIFIED). All six `openwop.requirement.0256.*` rows are executed-pass. The side revision ran the production image with only the conformance node, mock and seams env added (GOVERNANCE §"Deployed, not merged"); it trusted no harness issuer, so it is not a colocated companion. That image served production (revision `openwop-app-backend-01570`) from 2026-12-30 20:10Z until 2026-12-31 16:12Z; production moved to a newer image during the cut. 2026-12-20 — **spec text merged; scenarios ship in suite 2.51.0** (maintainer decision 2026-12-20 to finish this RFC with openwop-app). Still `Active`. Normative homes, so the core budget holds (37,190 of 37,200 words): one sentence each in `host-services.md` §`aiProviders` (§A) and `interrupt.md` §Approver enforcement (§C), the rest in facet descriptions: §A–§C under the new `aiProviders.toolAdmission`, §D under the new `toolHooks.turnReplay`, §E under `limits.clarificationRounds`, §F under `replay.effectSeamsManifest` plus an optional `providerExecuted` seam field, §G in `tool-descriptor.schema.json`. New error code `tool_outcome_unknown`. Three Active-stage amendments, none changing a wire shape: (1) §B fixes only completion, name and arguments before every gate; the gates themselves run in an order the host states, because openwop-app runs approval before its trust firewall and the safety property is that no gate sees an unvalidated call; (2) §C is additive, not a Class 3 correction: the blanket refusal it replaced, `a2ui-untrusted-blocks-approval`, left v2 with the AI Envelope (RFC 0255), so no `corrections.json` row; (3) §D's "not read-only" reads as the descriptor's values: only `deterministic` and `idempotent` calls may be re-run in recovery, and only `deterministic` ones may skip the record-failure rule. Earlier 2026-10-30 — **filed and moved `Draft` → `Active` the same day, comment window waived by the maintainer** (user instruction 2026-10-30: "Waive the 7 day comment window"). STEWARD OVERRIDE of RFC 0147 §A.6, recorded in `MAINTAINERS.md`. |
| **Affects**       | `spec/v2/core/host-services.md` §`aiProviders`; `spec/v2/core/interrupt.md` §Approver enforcement; `spec/v2/facets/aiProviders.schema.json` (`toolAdmission`), `toolHooks.schema.json` (`turnReplay`), `limits.schema.json`, `replay.schema.json`; `schemas/v2/effect-seam-manifest.schema.json`, `tool-descriptor.schema.json`; `spec/v2/errors.json`; `SECURITY/invariants.yaml`; `SECURITY/threat-model-prompt-injection.md`, `threat-model-replay.md`; conformance |
| **Compatibility** | `additive` (§C included; see the 2026-12-20 note) |
| **Supersedes**    | —                                                               |
| **Superseded by** | —                                                               |

## Summary

Hosts reach models through tool calls, but the spec says little about that path. This RFC states what a host must do with model output, using what hosts already have: `logicalInvocationId`, the invocation log, the tool descriptor, the firewall and approval lanes. It adds no capability family: facets extend `toolHooks` and `aiProviders`. It stands alone and does not depend on RFC 0255.

## Motivation

Measured on openwop-app `7407073d0` by reading code. Thirteen model paths were enumerated; two were not fully checked.

| Gap | Evidence |
| --- | --- |
| `untrusted_content_blocks_approval` has no production thrower | Its only caller is inert unless a test seam is on (`a2uiSurfaceAdmission.ts:194`) |
| Truncated tool arguments become `{}` | No `finishReason` read in the tool loop; `safeParseArgs` (`:375`) |
| Tool arguments are validated after gates | `agentDispatch.ts:1425` |
| Crash recovery re-runs earlier tools | The sweeper re-dispatches; ordinals rewind; the live path never reads the log (`replayToolResults.ts:19`) |
| Text can become an executed tool | `parseInlineToolCalls`, fuzzy name match (`dispatchProviderTools.ts:26`). Zero uses in 30 days of production logs on `openwop-app-backend`, with a working control |
| The native-search effect row overstates its coverage | Guarded only at `headlessAi.ts:496`; a replay miss on a tools round with `webSearch` dispatches live |

ADR 1002 already serves tool results on a replay fork in the agent runner, and ADR 1001 already derives a turn's taint bit and limits who may approve. This RFC makes those the rule.

## Proposal

### §A Channels

A host MUST classify every structured model emission as one of:

- **`tool`**: a provider-native tool call;
- **`structured`**: provider-enforced schema output;
- **`prompted`**: output the host requested as JSON in text, because no enforced mode is available for that provider and request.

`prompted` output MUST be validated against the requested schema and MUST NOT be dispatched as a tool. Text that a model produced unrequested MUST NOT be treated as an emission. Text MUST NOT become an executed tool.

### §B Admission order

For a tool emission, in order: **completion** (classify clean, truncated, refused; truncated arguments are never executed; a refusal is not retried), **name**, **arguments** (validated before any gate), **trust** (§C), **authorization**, **limits**, **redaction**, **dispatch and record**.

A host MUST return one of `executed`, `refused`, `held`, `suppressed-repeat`, `ended-turn` or `invalid`. The corrective text in a repair MUST be host-authored from validator output.

### §C Trust restricts who may approve

A host MUST derive a turn's `contentTrust` as the meet of its inputs. It MUST ignore any trust or provenance value in model output. The coarsest conforming bit is "this turn consumed untrusted content".

When the bit is untrusted, an approval gate MAY still be presented, but it MUST be resolved only by the acting authenticated person bound to the interrupt, MUST NOT resolve through an emailed or delegated link, and MUST NOT resolve from model or tool content. This replaces the blanket refusal, which would disable approval after any read, the case `read-then-egress` exists to send to a human.

### §D Tool-turn recovery and replay

Scope: run nodes that execute a tool loop. Chat and voice turns are out of scope and hosts MUST say so.

Tool identity is the RFC 0150 `logicalInvocationId` with its per-node ordinal.

- A host MUST record each tool result before the next model round. A record failure MUST fail the node for a tool whose `replayPolicy` is not read-only.
- On `replay`, a host MUST serve recorded results and MUST NOT execute the tool. A miss fails the node with `replay_source_missing`.
- On same-attempt recovery, a host MUST serve recorded model rounds and tool results. Because tools run sequentially, the first unrecorded call of a recorded round is the only call in doubt. A host MUST re-run it when `replayPolicy` permits, and otherwise fail the node with `tool_outcome_unknown`.
- A new attempt is new execution: records MUST NOT be served to it, so a retry is not handed a transient failure.
- A result over the record size limit MUST be recorded as a digest with a truncation marker. On replay or recovery it is a miss.

`toolHooks.turnReplay` (boolean) advertises this. The record is the host's log, and no tool result is added to `agent.toolReturned`.

### §E Human input

A tool loop in a run that needs human input MUST be able to raise a `clarification` interrupt through a tool, bounded by `limits.clarificationRounds`. This RFC requires the behaviour and reserves no tool name. The ask ends the turn: earlier calls in the round finish first, and any held approval escalates before the ask. A provider or model with no tool support MUST receive a typed failure, not a guess. A host MUST map the interrupt to MCP `input_required` under the existing `mcp.mrtr` rows.

### §F Provider-executed tools

A host MUST list every provider-executed tool in the effect-seam manifest, MUST enforce suppression at the provider dispatch point on `replay`, and MUST treat its output as untrusted. A host MUST NOT delegate an MCP or A2A call to provider execution inside a run.

### §G Tool shape

Host tools SHOULD use the MCP result shape internally: `isError` for model-correctable failure, and `structuredContent` for data. `tool-catalog.md` descriptors carry `replayPolicy`, and this RFC depends on hosts populating it.

### Examples

**Positive.** A turn reads an email and then calls a write tool. The bit is untrusted, the call is held, the acting person approves in the app, and the tool runs.

**Negative.** A truncated `tools/call` argument executed as `{}`. A `prompted` output dispatched as a tool. An emailed link resolving an untrusted approval. A retry served a recorded transient failure.

## Compatibility

Additive for §A–§G, which state behaviour v2 left undefined. *(2026-12-20: §C was filed as a Class 3 correction of a blanket refusal; that rule, `a2ui-untrusted-blocks-approval`, had already left v2 with the AI Envelope in RFC 0255, so §C adds a rule and corrects none.)* The two new facets and the seam field are optional.

## Conformance

`v2-tool-admission-order`, `v2-turn-trust-approver`, `v2-tool-turn-replay`, `v2-tool-turn-recovery`, `v2-tool-clarification`, `v2-provider-tool-suppressed`. Each drives the `conformance-tool-turn` fixture (`conformance/fixtures.md` §"The tool-turn fixture"), whose node runs the host's production tool loop against its conformance mock provider; the mock scripts the model and MUST NOT call admission directly. Judges: `conformance/src/lib/tool-turn-witness.ts`, proven both ways in its self-test.

### Falsifiability

| Requirement | Observable | Who can cause it | Verdict |
| --- | --- | --- | --- |
| §B | `openwop.requirement.0256.admission-order` | the suite, mock provider | witnessable — gated |
| §C | `openwop.requirement.0256.trust-approver` | the suite, mock provider + second principal | witnessable — gated |
| §D replay | `openwop.requirement.0256.turn-replay` | the suite | witnessable — gated on `toolHooks.turnReplay` |
| §D recovery | `openwop.requirement.0256.turn-recovery` | a seam-gated crash point | witnessable — seam-gated |
| §E | `openwop.requirement.0256.clarification` | the suite | witnessable — gated |
| §F | `openwop.requirement.0256.provider-tool-suppressed` | the suite with a provider-tool fixture | witnessable — gated |

## Alternatives considered

0. **Let an adapter normalize inline tool syntax.** Rejected. It was never exercised in 30 days of production, and it is a path from model text to execution.
1. **A new `modelEmissions` family.** Rejected. It would hold facets `toolHooks` and `aiProviders` already own.
2. **Forbid all text parsing.** Rejected. It cannot be met: managed and several provider modes have no enforced output.
3. **A reserved `openwop:clarify` name.** Rejected. Behaviour is what interoperates; tool names are sanitized per provider anyway.
4. **A new content-addressed emission key.** Rejected. It duplicates `logicalInvocationId`.
5. **Block approval when trust is unknown or untrusted.** Rejected. It disables approval.
6. **Do nothing.** Rejected. These are live defects.

## Unresolved questions

None open. Decided 2026-10-30: delete the inline parser (§A); chat turns stay out of §D unless a real duplicate write is measured; oversized results follow §D's digest rule.

## Implementation notes (non-normative)

ADR 1009 (§C), ADR 1010 (§A, deleting the parser), ADR 1011 (§B, §D) and ADR 1012 (§F); ADR 1006 implements §E implement this on openwop-app. The security fixes do not wait for this RFC's status.

## Acceptance criteria

- [x] Spec text and invariants merged; `check-core-budget` green. *(2026-12-20: the homes above; invariants `tool-text-never-executed`, `tool-truncated-args-never-executed`, `untrusted-approval-bound-principal`, `tool-turn-replay-not-executed`, `provider-tool-suppressed-on-replay`.)*
- [x] Scenarios in a published suite. *(2026-12-20: the six scenarios and the `conformance-tool-turn` fixture, suite 2.51.0.)*
- [x] A host certifies every witnessable row on its production tool-loop code path. The conformance mock is test-gated, so the certifying run is on a non-production deployment of the production build, not on the public production service. *(Reworded 2026-12-20 with openwop-app.)* *(2026-12-31: openwop-app image `sha256:667853d18ec4…` on a side revision, certified 2.51.6 cut, all six rows executed-pass.)*

## References

RFC 0041, 0064, 0143, 0150, 0173, 0198, 0208, 0255; openwop-app ADR 0341, 0531, 0553, 0635, 1001, 1002; MCP 2026-07-28 Tools.
