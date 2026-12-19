# RFC 0266: v2 is self-contained — no current v2 artifact depends on frozen v1

| Field             | Value                                                           |
| ----------------- | --------------------------------------------------------------- |
| **RFC**           | 0266                                                            |
| **Title**         | v2 is self-contained — no current v2 artifact depends on frozen v1 |
| **Status**        | `Accepted`                                                      |
| **Author(s)**     | David Tufts (@davidscotttufts)                                  |
| **Created**       | 2026-11-25                                                      |
| **Updated**       | 2026-12-19 — **`Active` → `Accepted`**; §B review deferred by steward exemption (2026-10-17). Evidence tier: tier-1 — openwop-app's certified major-2 production cut on suite 2.50.3, the third release that ships §D (`openwop-workflow-engine-2.50.3-99682a61f.json`, build `commit:99682a61f1`, signed `openwop-app-bundle-2`, both claimed profiles certified, 590 pass / 5 fail / 0 blocked; sha256 `809d07fccfe0…`; `--verify` under the published key: VERIFIED). The build pins `@openwop/spec-artifacts` 2.50.3, which ships no v1 file, and its `check-v1-reliance` holds `flatSchemaReads` at 0; the remaining `spec/v1/` mentions in its source are comments and message strings, not reads. The five failures are all inbound trigger delivery (RFC 0083, RFC 0230): a freshly created subscription answers `409 subscription_not_active` on ingest. The suite files that judge them are unchanged since 2.49.7, where the same host passed them, so they are a host regression outside this RFC, and none of this RFC's six requirement ids is a host scenario. The §A, §B.2 and §C.1 rows gained their own coherence legs in `v2-normative-home-gate.test.ts`, each with an executed-fail sabotage row (RFC 0263 §C). Gaps G4 and G5 closed. Earlier 2026-11-25 — filed straight to **`Active`**; comment window waived, not run, by the maintainer directly. **STEWARD OVERRIDE of RFC 0147 §A.6 — outside this grant** (recorded in `MAINTAINERS.md` §"Bootstrap-phase RFC waivers"). RFC 0001 §5: the cross-organization review this would otherwise get is deferred while the maintainer set is one organization. 2026-11-25 — UQ 1 and UQ 2 resolved during §B.2 (note under Unresolved questions). 2026-11-25 — §C.1 cut over and §C.2 done (note under §C). 2026-11-29 — §D.1 trigger corrected and §D shipped in corpus 2.50.0 (note under §D). |
| **Affects**       | new `spec/v2/deprecations.json` + schema, new `spec/v2/major-1-migrations.json` + schema; `spec/v2/core/overview.md`, `capabilities.md`, `versioning.md`, `security-defaults.md`, `packs.md` (register and registry-tree citations); prose homes in `spec/v2/core/*` or `schemas/v2/*` descriptions for the concepts in §B.2; `scripts/derive-v2-api.py`, `scripts/derive-v2-schemas.mjs`; new gate `scripts/check-v2-self-contained.mjs`; `spec-artifacts/` package contents; `registry/.well-known/openwop-registry.json` (openwop-registry) |
| **Compatibility** | `additive` on the wire (no request, response, event or discovery shape changes for a v2 host). §D changes the contents of the `@openwop/spec-artifacts` package and §E changes registry discovery after a dated floor; both carry a migration below. |
| **Supersedes**    | —                                                               |
| **Superseded by** | —                                                               |

## Summary

v1 reached end of support on 2026-10-04 (RFC 0234), and its tree is frozen as history. But v2 still leans on it. Normative v2 prose cites `spec/v1/deprecations.json` and `spec/v1/migrations.json` as the registers that hold live rules. 39 files under `spec/v2`, `schemas/v2` and `api/v2` carry 125 `spec/v1/…` references and about 150 bare v1 document names. Several concepts the v2 schemas use have their only prose in a v1 document. The v2 OpenAPI and 37 v2 schemas are generated from v1 sources. `@openwop/spec-artifacts` 2.x still ships the v1 tree. This RFC makes v2 self-contained: every rule, register and generator a current v2 artifact depends on lives in v2, and frozen v1 is an archive that nothing current reads.

## Motivation

- **A frozen tree cannot hold a live rule.** `overview.md:24,45` says alias removal dates live in `spec/v1/deprecations.json`, and three of its rows (`removeIn: 3.0`) are live v2 deprecations. RFC 0234 §A.3 says the v1 tree is "not edited token by token", so a v2 deprecation can never be added, changed or removed there without breaking the freeze.
- **A v2 implementer must read v1 to implement v2.** Channels and reducers (`channels-and-reducers.md`, 626 lines), observability privacy classification, the `x-host-` naming convention, pack naming and `agents[]`, the prompt resolution chain, stream modes, run options, the debug bundle and the `requiredModelCapabilities` registry are referenced by v2 schemas and have no v2 prose. `IMPLEMENT-CORE.md` already names corpus size as the main barrier; sending a first independent host into a retired major makes it worse.
- **v2 is generated from v1.** `derive-v2-api.py` builds `api/v2` from `api/openapi.yaml` (v1) and `derive-v2-schemas.mjs` seeds v2 schemas from v1; 37 still carry `x-openwop-seeded-from: v1`. A fix to a v2 operation has to be expressed as a change to the frozen v1 input or survive regeneration by accident.
- **The published package still advertises v1 as current input.** `@openwop/spec-artifacts@2.49.x` ships 82 flat v1 schemas, the v1 OpenAPI, AsyncAPI and gRPC files and 15 v1 registries, and its description says "v1 and v2". Hosts read from it: openwop-app's CORS header generator reads `api/openapi.yaml` (v1).
- **Doing nothing** keeps every one of these, and makes "v1 is retired" true of the wire but false of the documents that define the wire.

## Proposal

### §A. v2 owns its registers

**§A.1** `spec/v2/deprecations.json` (schema `spec/v2/deprecations.schema.json`) is the deprecation register for the v2 representation. It carries every row whose removal trigger is a v2 event — `removeIn` a 2.x minor or `3.0`, or `removalTrigger` `v1-installability-floor` (§E) — moved verbatim from `spec/v1/deprecations.json` with an added `movedFrom` field naming the v1 row id. The three `removeIn: 3.0` rows (`packs-test-mode-facet`, `observability-test-seams-facet`, `v2-family-false-booleans`) are the initial content, plus the §E row.

**§A.2** `spec/v2/major-1-migrations.json` (schema `spec/v2/major-1-migrations.schema.json`) holds the v1→v2 migration rows that v2 prose cites: `C2.*` (`capabilities.md:96,455`), `C5.*` (`versioning.md:189`) and `C6.*` (`security-defaults.md:144`), copied with their codemod ids. `spec/v2/migrations.json` stays the v2→v2 register of RFC 0197 R1 and is unchanged.

**§A.3** The four citing sites (`overview.md:24,45`, `capabilities.md:24,96,455`, `versioning.md:189`, `security-defaults.md:144`) cite the §A.1 and §A.2 registers. The v1 files are not edited (RFC 0234 §A.3); they keep their rows as history.

### §B. No current v2 artifact cites v1 as a rule

**§B.1** A file under `spec/v2/`, `schemas/v2/` or `api/v2/` MUST NOT cite a `spec/v1/` path, a flat `schemas/*.schema.json` path, `api/openapi.yaml`, `api/asyncapi.yaml` or a v1-only document name as the home of a rule it relies on. It MAY name v1 as history (a migration note, a "replaced X" sentence) when the sentence says so. `scripts/check-v2-self-contained.mjs` enforces this with an allow-list whose every row states why the reference is history, and fails on any new unlisted reference. `spec/v2/errors.json` `"v1 convention (node-packs.md)"` provenance strings are rewritten to name their v2 home.

**§B.2** Each concept below gets a v2 home. A small rule moves into the description of the v2 schema that uses it (the RFC 0261 precedent); a rule with behaviour gets a section in the named core document, inside the `check-core-budget` cap.

| Concept (v1 home) | v2 home |
| --- | --- |
| Channels and reducers (`channels-and-reducers.md`) | `spec/v2/core/runs.md` §Channels, summarising the reducer contract the v2 `workflow-definition` channel fields use; detail in the schema descriptions |
| Observability privacy classification (`observability.md`) | `spec/v2/core/telemetry.md` §Privacy classification |
| `x-host-` naming and host-extension paths (`host-extensions.md`) | `spec/v2/core/capabilities.md` §Host extensions |
| Pack naming and `agents[]` (`node-packs.md`) | `spec/v2/core/packs.md` §Names and agents |
| Prompt resolution chain (`prompts.md`) | `spec/v2/core/host-services.md` §`prompts` (Resolution already exists; it absorbs the cited rule) |
| Stream modes (`stream-modes.md`) | `spec/v2/core/events.md` §Stream modes |
| Run options (`run-options.md`) | `spec/v2/core/runs.md` §Run options |
| Debug bundle (`debug-bundle.md`) | `spec/v2/core/runs.md` §Debug bundle, or retired if no v2 operation serves it (decided in implementation; see UQ 1) |
| `requiredModelCapabilities` registry (`host-capabilities.md`) | `spec/v2/core/host-services.md` §`modelCapabilities` |
| Agent roster and org chart (`agent-roster.md`, `agent-org-chart.md`) | `spec/v2/core/execution.md` §Roster and §Org chart, beside the existing table row |

A concept that no v2 schema, operation or event uses is not re-homed; its v2 references are deleted instead.

> **Added 2026-11-25 (from the §B.1 gate's first inventory, `scripts/v2-self-contained-allowlist.json`):** the table above missed concepts that v2 files also cite only in v1. Their homes:
>
> | Concept (v1 home) | v2 home |
> | --- | --- |
> | A2A composition (`a2a-integration.md`) | `spec/v2/core/interop.md` §A2A |
> | Localized content (`localized-content.md`) | `spec/v2/core/i18n.md` |
> | Production profile (`production-profile.md`) | `spec/v2/core/conformance.md` §Profiles |
> | Registry operations (`registry-operations.md`) | `spec/v2/core/packs.md` §"The registry tree" |
> | Interrupt profiles (`interrupt-profiles.md`) | `spec/v2/core/interrupt.md` |
> | Agent memory (`agent-memory.md`) | `spec/v2/core/host-services.md` §`memory` |
> | Version negotiation (`version-negotiation.md`) | `spec/v2/core/versioning.md` |
> | Multi-agent execution (`multi-agent-execution.md`) | `spec/v2/core/execution.md` |
> | Auth profiles (`auth-profiles.md`) | `spec/v2/core/identity.md` |
> | Capability change detection (`capabilities-change-detection.md`) | `spec/v2/core/capabilities.md` |
> | REST endpoint catalogue (`rest-endpoints.md`) | `api/v2/openapi.yaml` (descriptions) |
> | Frontend plugin packs (`frontend-plugin-packs.md`) | `spec/v2/core/packs.md` |
>
> Where a v2 twin document already exists (idempotency, interrupt, replay, connection packs, form-content packs), the reference is re-pointed, not re-homed.

### §C. v2 is generated from v2

**§C.1** `api/v2/openapi.yaml`, `api/v2/asyncapi.yaml` and `schemas/v2/*` are their own source. `derive-v2-api.py` and `derive-v2-schemas.mjs` stop reading v1 inputs; after a one-time cut-over they either derive only from v2 sources or are retired, and `openwop-check.sh` stops running the v1→v2 derivation. No v2 schema carries `x-openwop-seeded-from: v1`.

**§C.2** `docs/PROTOCOL-STATUS.md` headline counts (documents, schemas, operations) are computed from the v2 tree, and the root `package.json` version names the corpus major.

> **Done 2026-11-25 (§C.1, §C.2; register G6, R3).** Cut over once, on the 2.49.12 tree: `derive-v2-api.py --check` and `derive-v2-schemas.mjs --check` both passed, so the committed v2 files equalled their v1 derivation byte for byte and no difference needed an explicit edit.
>
> - `api/v2/openapi.yaml`, `api/v2/asyncapi.yaml` and `api/seams-v2.yaml` are hand-edited. Their "Generated from" sentences are gone, and `info.contact.url` and `externalDocs` name `https://openwop.dev/spec/v2/`. `derive-v2-api.py` now reads only `api/v2/` and `spec/v2/release.json`: it stamps `info.version` and regenerates `headers.md` and `path-manifest.json`. `derive-v2-api-prose.yaml` is deleted.
> - `derive-v2-schemas.mjs` is retired, with its two rule modules, and its 23 seeded schemas lost the seed marker. `generate-from-declaration.mjs` also projected facet shapes from the v1 discovery schema: each projection was written once to `spec/v2/facets/<key>.schema.json` (42 families) or `spec/v2/facets/metadata/<key>.schema.json` (7 metadata keys). The generated `capabilities.schema.json` is unchanged except for its provenance markers, and the generator reads no v1 file. `check-v2-schemas` and `check-v2-self-contained` fail on a v1 seed marker.
> - v2 defines no gRPC operation (`declaration.json` `grpc` is `deleted`; `interop.md` §gRPC; the extension is a `Note`). The proto under `spec/v2/ext/grpc-transport/` was a byte-identical copy of the v1 file, so it was removed and the note says so.
> - G6: the gap aggregate moved to `spec/v2/gaps.json`. Its prose-gap input moved verbatim to `spec/v2/spec-gaps.json` (with a schema; each row names its v1 id in `movedFrom`). `spec/v1/gaps.json` and `spec/v1/spec-gaps.json` are frozen.
> - `spec/v1/core-standard-manifest.json` is frozen. It listed the v1 wire and was regenerated each release; `generate-core-standard-manifest.mjs` now refuses `--write` and checks only that the file matches its own digest. It left `openwop-check.sh` and the regen chains. The v2 profile floors are `spec/v2/profiles.json`. Its one remaining reader is the RFC 0155 §B parity test, which compares it with the v1 floor table and still passes.
> - `check-v2-self-contained` also scans `api/seams-v2.yaml`. Its v1 citations were re-pointed to `packs.md` §"The registry tree", `spec/v2/errors.json` and the `node-pack-manifest` `name` description.
> - §C.2: `docs/PROTOCOL-STATUS.md` counts come from `spec/v2/core/*.md`, `schemas/v2/*.schema.json` and `api/v2/openapi.yaml`, its `info.version` rows read `api/v2/`, and the root `package.json` version is `2.0.0`, the corpus major. Its only reader is the PROTOCOL-STATUS artifact-versions table.

### §D. The published package stops shipping v1

**§D.1** From the release that ships §D, the 2.x package ships v2 contents only: no flat `schemas/*.schema.json`, no `api/openapi.yaml`, `api/asyncapi.yaml` or `api/grpc/openwop.proto` (v1), no `spec/v1/*.json`. Its description stops saying "v1 and v2".

**§D.2** The frozen v1 contents stay installable from the last 2.x release that ships them, which is named in the CHANGELOG entry for §D.1. Earlier 1.x and 2.x releases are never unpublished, so the 12-month installability floor of `overview.md:74` (to 2027-09-05) is met.

> **Correction (2026-11-29) — the §D.1 trigger, and §D shipped (corpus 2.50.0).** §D.1 read "From the first `@openwop/spec-artifacts` release after this RFC is `Accepted`", while the Acceptance criteria require §D shipped before `Accepted`: each waited on the other. The maintainer decided (2026-11-29) that §D lands as one release, so §D.1 now reads "From the release that ships §D". Nothing else in §D changed.
>
> - **§D.1 shipped in 2.50.0.** `scripts/generate-spec-artifacts.mjs` copies only `api/v2/`, `api/seams-v2.yaml`, `schemas/v2/` and `spec/v2/`. The tarball drops 111 files (82 flat schemas, 8 `schemas/envelopes/`, `schemas/README.md`, `api/openapi.yaml`, `api/asyncapi.yaml`, `api/grpc/openwop.proto`, the two v1 lint configs and 15 `spec/v1/*.json`) and goes from 370 to 259 files. Its description no longer says "v1 and v2". The witness is `check-v2-self-contained --package` in `openwop-check.sh`; `v2-normative-home-gate.test.ts` holds its live and sabotage legs, and `evidence/sabotage-ledger.json` records the red run.
> - **§D.2.** The CHANGELOG names **2.49.16** as the last release that ships the v1 files.
> - **The suite.** In the same release the conformance suite stopped running at major 1. Its 439 major-1-only scenario files read the flat v1 schemas, so they went with them. They are listed in `conformance/major-1-retired.json`; `--target-major 1` is refused and names 2.49.16, the last suite that measures major 1. The fifteen files that ran at both majors run at major 2 only, and the major-2 files that read a flat schema by mistake now read `schemas/v2/`. Coverage lost with them is recorded, not re-pointed: 96 protocol-tier security invariants are listed in `SECURITY/invariant-witness-retired.json`, and the RFC rows that named a removed file carry a dated note.

### §E. Registry discovery names v2 first

**§E.1** `.well-known/openwop-registry.json` `endpoints` names the v2 tree, and names the v1 tree until the v1 installability floor (2027-09-05). The flat v1-era alias keys stay until the floor and are deprecated by a §A.1 row with `removalTrigger: v1-installability-floor`. `protocolVersion` names `2.0`.

**§E.2** After the floor, `endpoints` MAY name only the v2 tree, and the v1 tree MAY stop being served. `packs.md:41` ("it names both trees") becomes "it names the v2 tree, and the v1 tree until the v1 installability floor".

**§E.3** `schemas/v2/registry-version-manifest.schema.json` and `security-advisory.schema.json` name `registry/v2/packs/` paths, not `/v1/packs/`.

> **Progress 2026-11-25 (§E):**
>
> - **§E.1 live.** openwop-registry #112 is merged and deployed: `packs.openwop.dev/.well-known/openwop-registry.json` names `endpoints.v2` first and `protocolVersion: "2.0"`, and keeps the flat alias keys and `endpoints.v1` until the floor. The alias-key deprecation row is `openwop.deprecation.registry-discovery-flat-endpoint-keys` in `spec/v2/deprecations.json` (`removalTrigger: v1-installability-floor`).
> - **§E.2 done (corpus 2.49.15).** `packs.md` §"The registry tree" reads "it names the v2 tree, and the v1 tree until the v1 installability floor (2027-09-05)". `check-core-budget` stays green (37,191 of 37,200 words).
> - **§E.3 done (corpus 2.49.15).** The `registry-version-manifest` description names `/v2/packs/{name}/-/{version}.json`, and the `security-advisory` `packName` description names `registry/v2/packs/`.
> - **Witnessed 2026-12-19.** `check-v2-self-contained --registry` reads the live discovery document in the nightly Conformance Soak (`registry-health` job) and passes. Its offline legs in `v2-normative-home-gate.test.ts` run in the corpus gate; the sabotage run is in `evidence/sabotage-ledger.json`.

## Compatibility

`additive` on the wire: no v2 request, response, event, error code or discovery field changes. Every rule that moves (§A, §B) moves with its meaning unchanged; a reader who resolved it through v1 gets the same answer through v2.

Two published surfaces change, each with a migration:

- **`@openwop/spec-artifacts` (§D).** A consumer that reads v1 files from the 2.x package pins the last release that ships them (2.49.16, named in the CHANGELOG), or moves to the v2 file. openwop-app is the one known steward consumer (its CORS header generator and its flat-schema loaders); it migrates before §D.1 ships (Acceptance criteria). *(2026-11-29: its CORS generator reads `api/v2/openapi.yaml` only and its `check-v1-reliance` holds shipped code at zero flat-schema reads; about ten test files still read flat schemas through `@openwop/spec-artifacts/schemas/`, so it stays on 2.49.x until they move. Gap G4.)*
- **Registry discovery (§E).** Nothing changes for a client before 2027-09-05 except `protocolVersion` and the deprecation row. After the floor, a client that still resolves the flat v1 keys must resolve `endpoints.v2`.

## Conformance

These are corpus rules, so most are witnessed by the corpus gate rather than a host scenario.

### Falsifiability — one row per normative requirement

| Requirement | Observable — what an outside party sees | Who can cause the condition | Verdict |
| --- | --- | --- | --- |
| §A.1–§A.3 registers in v2 (`openwop.requirement.0266.registers-v2`) | `check-deprecations` rule 1 validates both registers against their schemas; a citing site that names `spec/v1/deprecations.json` or `spec/v1/migrations.json` as a rule is an unlisted v1 reference to `check-v2-self-contained` §B.1 | anyone editing the corpus; `check-v2-self-contained` fails on a v1 register citation | witnessable (corpus gate) |
| §B.1 no v1 rule citation (`openwop.requirement.0266.no-v1-rule-citation`) | `check-v2-self-contained` lists every v1 reference in `spec/v2`, `schemas/v2`, `api/v2`; an unlisted one, or a stale allow-list row, fails it (`v2-normative-home-gate.test.ts`) | the gate, unaided (sabotage: add a `spec/v1/` citation to a v2 doc) | witnessable (corpus gate) |
| §B.2 prose homes (`openwop.requirement.0266.prose-homes`) | `check-v2-self-contained` §B.1 (`v1-doc` kind) finds no v1-only doc name in the v2 tree. That each concept's v2 home exists is recorded in register G2/G3, not checked mechanically | the gate | witnessable (corpus gate) |
| §C.1 v2 generated from v2 (`openwop.requirement.0266.v2-from-v2`) | `check-v2-self-contained` rule 5 fails on a `x-openwop-seeded-from: v1` stamp (self-test plants one in a real v2 schema). That `openwop-check.sh` reads no v1 input is not checked mechanically | the gate (sabotage: re-add the stamp) | witnessable (corpus gate) |
| §D.1 package contents (`openwop.requirement.0266.package-v2-only`) | `check-v2-self-contained --package`: `npm pack` of `@openwop/spec-artifacts` lists only `api/v2/`, `api/seams-v2.yaml`, `schemas/v2/`, `spec/v2/` and the package files, and a planted flat schema, v1 OpenAPI or `spec/v1` registry fails it (`v2-normative-home-gate.test.ts`) | anyone, from the published tarball; the gate, unaided (sabotage: plant a v1 file in a copy of the package) | witnessable |
| §E.1 registry discovery (`openwop.requirement.0266.registry-v2-first`) | `check-v2-self-contained --registry`: `GET packs.openwop.dev/.well-known/openwop-registry.json` names `endpoints.v2` and `protocolVersion: "2.0"`; the alias-key deprecation row exists. Live in the nightly Conformance Soak (`registry-health`); offline legs in `v2-normative-home-gate.test.ts` | anyone, unaided; the gate (sabotage: a document naming protocol 1.0) | witnessable |

A host-side witness for acceptance: a host's certified major-2 cut on a suite release that carries this RFC, with the host reading no v1 corpus file (below).

## Alternatives considered

1. **Delete the v1 tree.** Rejected by the maintainer (2026-11-24): RFC 0234 freezes v1 as history, v1 `$id`s are immutable, and 1.x packages must stay installable to 2027-09-05. Self-contained v2 gets the benefit without destroying the record.
2. **Edit the v1 registers in place.** Breaks the RFC 0234 freeze, and leaves a v2 implementer reading v1 to find a v2 rule.
3. **Keep v1 in `@openwop/spec-artifacts` under a `legacy/` path.** Keeps the package's description honest but keeps every consumer one import away from treating v1 as current input; a pinned last release does the archive's job without that.
4. **Do nothing.** See Motivation.

## Unresolved questions

1. **Debug bundle.** Whether any v2 operation serves the v1 debug bundle. If none does, §B.2 deletes the v2 references instead of re-homing them. Decided during implementation by reading `path-manifest.json`; recorded in the gap register.
2. **Word budget.** Whether §B.2's core-document sections fit `check-core-budget`. Where they do not, the rule moves into schema descriptions; the cap is not raised by this RFC.

> **Resolved 2026-11-25 (§B.2 implementation; register G2, G3):**
>
> - **UQ 1.** No v2 operation serves a debug bundle: `spec/v2/path-manifest.json`, `api/v2/openapi.yaml` and `api/seams-v2.yaml` name no debug-bundle path. The concept is still used, by the `production.debugBundle` facet and `schemas/v2/debug-bundle.schema.json`, and `conformance.md` §"Production profile" already holds its rule, so it gets no `runs.md` section. The v2 references to v1 `debug-bundle.md` and to the v1 `GET /v1/runs/{runId}/debug-bundle` route are deleted, and the facet descriptions point at `conformance.md` and the schema. `observability.testSeams.debugBundleExport` describes a seam v2 does not serve; its removal is the existing `observability-test-seams-facet` deprecation row.
> - **UQ 2.** The core budget had no room (37,180 of 37,200 words), so §B.2 homes are the v2 schema descriptions of the governed fields. The core sections named in the tables are where a pointer goes once the budget allows. Where a v2 core document already held the rule (`events.md` §"Stream modes", `runs.md` §"Run options", `i18n.md` §"Localized content", `conformance.md` §"Production profile", `host-services.md` §`prompts`, §`memory`, §`modelCapabilities`, `interrupt.md`, `execution.md`, `security-defaults.md` §"Audit-log integrity", `spec/v2/interop-map.json`), the citation is re-pointed and nothing is restated. The remaining `to-rehome` rows are §C inputs (the gRPC extension's v1 proto copy and the derived OpenAPI and AsyncAPI header and `info` blocks).

## Implementation notes (non-normative)

- Sequencing: §A and §B.1 first (registers, citation gate with an allow-list seeded from today's references), then §B.2 a concept at a time, then §C, then §D and §E.
- The gate's allow-list starts with every current reference marked `history` or `to-rehome`; `to-rehome` rows must reach zero for acceptance.
- openwop-app work (its v2 migration plan, phase 3): CORS header generation reads `api/v2/openapi.yaml` only; the seven flat-schema loaders read `schemas/v2`; then its vendored flat `schemas/` copy is deleted.

## Acceptance criteria

- [x] §A registers merged, schemas validate, the four citing sites updated. (2.49.10: `spec/v2/deprecations.json` and `spec/v2/major-1-migrations.json` validate against their schemas; `check-deprecations` reads the v2 register; the citing sites in `overview.md`, `capabilities.md`, `versioning.md` and `security-defaults.md` name the v2 registers, and `capabilities.md`'s one remaining `spec/v1/deprecations.json` mention is an allow-listed history sentence.)
- [x] `check-v2-self-contained` in `openwop-check.sh`, sabotage-witnessed, with zero `to-rehome` rows. (2.49.11–2.49.13: in `openwop-check.sh` step 6 with `--self-test`; two red runs for `openwop.requirement.0266.no-v1-rule-citation` in `evidence/sabotage-ledger.json`; `--require-zero-rehome` passes, 131 rows all `history`.)
- [x] §B.2 homes merged (or UQ-1 deletions recorded); `check-core-budget` green. (2.49.12: homes in the v2 schema descriptions and existing core sections, UQ 1 and UQ 2 resolved in register G2 and G3; `check-core-budget` 37,191 of 37,200 words.)
- [x] §C: no v2 artifact generated from a v1 input; no `x-openwop-seeded-from: v1`; PROTOCOL-STATUS counts from the v2 tree. (2026-11-25.)
- [x] §D: an `@openwop/spec-artifacts` release ships no v1 file; CHANGELOG names the last release that does. (2.50.0; the last release that ships v1 files is 2.49.16. Note under §D.)
- [x] §E: openwop-registry discovery updated and deployed; the alias-key deprecation row in `spec/v2/deprecations.json`. (2026-11-25: openwop-registry #112; §E.2, §E.3 in corpus 2.49.15.)
- [x] **Host evidence (tier-1):** openwop-app's certified major-2 production cut on the suite release that ships §D, with the app's build and runtime reading no v1 corpus file (its `check-v1-reliance` extended to corpus inputs). *(2026-12-19: openwop-app build `99682a61f1`, certified 2.50.3 cut; pinned to spec-artifacts 2.50.3, `flatSchemaReads` 0.)*
- [x] CHANGELOG entry; register sweep (`RFCS/registers/0266-*.gaps.md`, `.risks.md`). (2.50.0.)

## References

- RFC 0234 (v1 end of support), RFC 0168 §D (suite major), RFC 0177 §A.3 (registry tree), RFC 0197 R1 (v2→v2 migration register), RFC 0261 (schema-description home precedent).
- `spec/v2/core/overview.md`, `capabilities.md`, `versioning.md`, `security-defaults.md`, `packs.md`.
- The 2026-11-24 v1-residue inventory behind the steward's v2 migration plan.
