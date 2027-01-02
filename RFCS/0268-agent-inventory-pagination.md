# RFC 0268: Cursor pagination for the agent inventory (`listAgents`)

| Field             | Value                                                           |
| ----------------- | --------------------------------------------------------------- |
| **RFC**           | 0268                                                            |
| **Title**         | `GET /agents`: optional `limit` + `cursor` and a `nextCursor` on the agent inventory, advertised by `agents.manifestRuntime.inventoryPaging`; an unpaged request keeps today's full list |
| **Status**        | `Draft`                                                         |
| **Author(s)**     | David Tufts (@davidscotttufts)                                  |
| **Created**       | 2027-01-01                                                      |
| **Updated**       | 2027-01-01. Filed as `Draft`. This PR carries the RFC only; the proposed schema, facet and OpenAPI edits are shown inline as diffs and land with the scenario in the `Draft → Active` PR. The 7-day normative-addition window applies. 2027-01-01 — architect review: the tenant-B cursor leg (Conformance step 6, `0268.cursor-scope-bound`) and the `agent-inventory-cursor-scope-bound` invariant are added; §C.2 fixes the order as Unicode code point (byte) order, and the falsifiability table no longer spells the inventory size with `|` characters, which split its cells. |
| **Affects**       | `api/v2/openapi.yaml` `listAgents` (two optional query parameters, a `400` response, description) · `schemas/v2/agent-inventory-response.schema.json` (new optional `nextCursor`; `total` description) · `spec/v2/facets/agents.schema.json` `manifestRuntime` (new optional `inventoryPaging` facet) and the generated `schemas/v2/capabilities.schema.json` · `spec/v2/path-manifest.json` (derived) · conformance: new scenario `v2-agent-inventory-paging` |
| **Compatibility** | `additive` per `COMPATIBILITY.md` §2.1 and §2.4: two optional request parameters, one optional response property, one optional facet. An unpaged request is unchanged. |
| **Supersedes**    | —                                                               |
| **Superseded by** | —                                                               |

## Summary

`GET /agents` (`listAgents`, RFC 0072 §A, scoped by RFC 0074) returns a caller's whole manifest-agent inventory in one body, and the v2 contract gives it no way to page. On a host whose tenants author agents, the response and the work behind it grow with the inventory, and a host cannot cap it without silently dropping agents. This RFC adds the paging idiom `listRuns` already uses (RFC 0182 §A.3): an optional `limit` and opaque `cursor` on the request, an optional `nextCursor` on the response, and a page ceiling advertised as `agents.manifestRuntime.inventoryPaging.maxPageSize`. A request that carries neither parameter gets exactly what it gets today.

## Motivation

### Why this exists

A client that lists agents cannot ask for fewer than all of them, and a host cannot serve fewer without breaking the contract. Every other v2 list a client is expected to call at volume (`listRuns`, the webhook and trigger dead-letter pages, proposals) already pages with an opaque cursor. The agent inventory was specified when an inventory was the handful of agents a host's installed packs declared (RFC 0072). RFC 0074 made it tenant-scoped, and hosts now let tenants author their own agents, so an inventory is user data that grows without bound.

### Who hits it (measured)

The reference host, openwop-app, runs a zero-spend load test of its busiest list routes at 1x and 10x its production row counts (openwop-app ADR 1216 D6, QUA-5; `scripts/load-run.mjs`, results under `docs/qualification/load-runs/`, PR openwop-app#8300). Its pass rule is a p95 at 10x no more than twice the p95 at 1x. `GET /agents` is the 9th busiest `GET` list route in seven days of production logs (139 calls). In the measured-profile run of 2026-12-31 (`2026-12-31-measured-1x-10x.json`, 11,463 user agents at 1x, 114,630 at 10x over 50 synthetic tenants):

| | p95 1x | p95 10x | Ratio | Verdict |
| --- | --- | --- | --- | --- |
| `agents` (the `GET /agents` read) | 34.2 ms | 212.5 ms | 6.22 | fail |

The host then removed its one-read-per-agent fan-out (openwop-app#8380: each agent's revision head and the tenant's installed packs are now one read each). Re-measured after that change, the ratio is still about 7.2. What remains is linear in the size of the inventory: reading, projecting and encoding every agent the caller can see (about 229 per tenant at 1x, 2,290 at 10x in the run's even split). No index fixes it, and the host cannot page it, because `listAgents` has no paging in the wire contract. Its own commit says so: "GET /agents is a spec route with no paging, so the unpaged listUserAgents read stays; paging it would need an RFC."

The numbers are a host's storage-adapter SQL on a laptop, not HTTP latency, and the run's tenants are evenly sized, so a large tenant's list is understated. They show the shape of the cost, not a production figure.

### Why the spec is the right place

The host has fixed what it can fix alone. The rest needs the response to stop carrying the whole inventory, and only the contract can allow that: `agent-inventory-response.schema.json` is closed (`additionalProperties: false`), so a host cannot even add a cursor without emitting an invalid body, and returning fewer agents than the caller can see would break `listAgents`'s documented result. Several conformance scenarios already find an agent by reading the full list (`v2-a2a-agent-cards`, `v2-purpose-propagation-onward`, `v2-proposal-pack-readback`), so a host-side cap would also fail the suite.

## Proposal

### §A — Request parameters

`listAgents` gains two optional query parameters, with the grammar `listRuns` uses:

- `limit`: integer, minimum 1. The most entries the caller wants on this page.
- `cursor`: string, 1 to 2048 characters. The opaque `nextCursor` from a previous page.

A request carrying `limit`, `cursor` or both is a **paged request**. A request carrying neither is an **unpaged request**.

### §B — Unpaged requests are unchanged

On an unpaged request a host MUST return the caller's whole inventory, as today, and MUST NOT include `nextCursor`. `total` stays equal to `agents.length`. Advertising `inventoryPaging` does not permit a host to truncate an unpaged response.

### §C — Paged requests

A host advertising `inventoryPaging` serves a paged request as follows:

1. **Ceiling.** A page MUST NOT hold more than `inventoryPaging.maxPageSize` entries. A host MUST honour `limit` up to that ceiling and clamps a larger `limit` to it. With `cursor` and no `limit`, the page size is the host's choice, up to the ceiling.
2. **Order.** Entries are in the order the unpaged list already uses, ascending `agentId`, and this RFC fixes what that means: ascending by Unicode code point, which for the ASCII `agentId` grammar is byte order. It is not a locale or case-insensitive collation: `agentId` allows mixed case and `._~:-`, and a database collation and an in-memory sort disagree on both, so a host that merges sources sorted differently repeats or skips agents across pages. The same order binds the unpaged list. Each page continues strictly after the last entry of the page whose `nextCursor` it was given.
3. **End of list.** `nextCursor` is present when more entries may follow and absent on the last page. A client stops at the first response without `nextCursor`. A page MAY be empty only if it is the last page.
4. **Walk.** An agent in the caller's inventory for the whole walk appears exactly once across the pages. An agent installed or removed during the walk may or may not appear. When the inventory does not change during a walk, the concatenated pages equal the unpaged list.
5. **Scope.** The cursor does not widen what a caller may see. Every page holds only agents in the authenticated caller's inventory under `installScope` (RFC 0074), whatever cursor it presents.
6. **Refusals.** A cursor the host did not mint, or one it cannot honour for this caller, MUST be refused with `400 validation_error`. A `limit` that is not an integer ≥ 1 MUST be refused with `400 validation_error`. A refusal MUST NOT disclose whether any agent exists outside the caller's inventory.
7. **`total`.** On a paged response `total` equals the number of entries on that page, so `total == agents.length` holds on every response (see Unresolved question 2).

`GET /agents/{agentId}` is unchanged, and so is each entry's shape, `roster` and `a2aTenant` included.

### §D — Advertisement

A new optional facet inside the existing `agents.manifestRuntime` record:

```diff
     "manifestRuntime": {
       "type": "object",
       "additionalProperties": false,
       "properties": {
         "handoffValidation": { … },
-        "installScope": { … }
+        "installScope": { … },
+        "inventoryPaging": {
+          "type": "object",
+          "additionalProperties": false,
+          "required": ["maxPageSize"],
+          "description": "RFC 0268. Present when the host serves paged `GET /agents` requests (`limit`, `cursor`, `nextCursor`). An unpaged request still returns the whole inventory.",
+          "properties": {
+            "maxPageSize": {
+              "type": "integer",
+              "minimum": 1,
+              "maximum": 1000,
+              "description": "Ceiling the host clamps `limit` to (RFC 0182 §A.3 page-ceiling idiom)."
+            }
+          }
+        }
       }
     }
```

A host that does not advertise `inventoryPaging` takes on no new obligation. A client SHOULD send `limit` or `cursor` only to a host that advertises it. A host that ignores the parameters returns the whole inventory without `nextCursor`, which a client following §C.3 reads as a single last page, so such a client stays correct. It only loses the smaller page.

### §E — Wire shape

Response schema (`schemas/v2/agent-inventory-response.schema.json`):

```diff
     "agents": {
       …
-      "description": "Installed manifest agents, in a stable (agentId-sorted) order."
+      "description": "Installed manifest agents, in ascending `agentId` order by Unicode code point (byte order for the ASCII agentId grammar), never a locale or case-insensitive collation. A paged response (RFC 0268) holds the next run of entries in that order."
     },
     "total": {
       "type": "integer",
       "minimum": 0,
-      "description": "Count of installed manifest agents (== agents.length)."
+      "description": "Count of entries in this response (== agents.length). On an unpaged request that is the whole inventory; on a paged request (RFC 0268) it is the page."
-    }
+    },
+    "nextCursor": {
+      "type": "string",
+      "minLength": 1,
+      "maxLength": 2048,
+      "description": "RFC 0268. Opaque host-minted cursor for the next page of a paged request. Absent on the last page and on every unpaged response. A host MUST refuse a cursor it did not mint with 400 validation_error."
+    }
   },
```

OpenAPI (`api/v2/openapi.yaml`, `listAgents`):

```diff
       operationId: listAgents
+      parameters:
+      - name: limit
+        in: query
+        required: false
+        schema:
+          type: integer
+          minimum: 1
+        description: Page size, when `agents.manifestRuntime.inventoryPaging` is advertised; clamped to its `maxPageSize`. Absent with `cursor` absent, the whole inventory is returned.
+      - name: cursor
+        in: query
+        required: false
+        schema:
+          type: string
+          minLength: 1
+          maxLength: 2048
+        description: Opaque cursor from a previous page's `nextCursor`.
       responses:
         '200': …
+        '400':
+          $ref: '#/components/responses/ValidationError'
         '401': …
```

The `listAgents` description gains the §B, §C and §D rules. There is no core prose document for the inventory today (its rules live in the OpenAPI description and the schema), so these rules go there and no `spec/v2/core/*.md` text is restated.

### Examples

Positive, on a host advertising `inventoryPaging: { maxPageSize: 100 }` with three agents `a`, `b`, `c` in the caller's inventory:

```
GET /agents?limit=2        → 200 { "agents": [<a>, <b>], "total": 2, "nextCursor": "q1…" }
GET /agents?cursor=q1…     → 200 { "agents": [<c>], "total": 1 }
GET /agents                → 200 { "agents": [<a>, <b>, <c>], "total": 3 }
```

Negative:

- `GET /agents?cursor=garbage` → `400 validation_error`.
- `GET /agents?limit=0` → `400 validation_error`.
- `GET /agents?limit=500` answered with 101 entries: exceeds the ceiling.
- `GET /agents` answered with 100 of 250 agents and a `nextCursor`: an unpaged response was truncated (§B).
- A page holding an agent from another workspace under `installScope: "tenant"` (§C.5).

## Compatibility

`additive` under `COMPATIBILITY.md` §2.1 ("New optional fields MAY appear in request and response bodies … New optional capabilities MAY be added") and §2.4 ("Adding an OPTIONAL property to a closed v2 object is additive"). The clauses that keep it backward compatible:

- `limit` and `cursor` are optional. A request without them is unchanged, and §B forbids an advertising host from changing its answer.
- `nextCursor` appears only in the answer to a paged request, so a client that never sends the parameters never sees the new property, even if it validates against the old closed schema.
- `total == agents.length` holds on every response, as the schema already states.
- `inventoryPaging` is an optional facet on an existing record. A host that omits it is conformant, and the existing `listAgents` scenarios keep passing on it.
- No error code, status code or existing MUST changes meaning. `400 validation_error` is the code `listRuns` uses for the same refusal.

v1 is frozen and untouched.

## Conformance

**Existing coverage.** No scenario targets the inventory list itself. Three read it unpaged to find an agent (`v2-a2a-agent-cards`, `v2-purpose-propagation-onward`, `v2-proposal-pack-readback`). They keep running unchanged and are the regression witness for §B on the agents they use.

**New scenario `v2-agent-inventory-paging`** (target major 2; gated on `agents.manifestRuntime.inventoryPaging`, otherwise `inapplicable`):

1. Unpaged `GET /agents`: the body validates, carries no `nextCursor`, and `total == agents.length`. Call the list `U`.
2. Walk with `limit = 1`: each page holds at most one entry and validates; `agentId`s strictly ascend by code point across pages; no id repeats; the walk ends on a response without `nextCursor` within one more request than `U` has entries; the ids collected equal `U`'s. Needs at least two agents in `U` to say anything about continuation; with fewer it records `skipped` with the count, never a pass.
3. `limit = maxPageSize + 1`: the page holds at most `maxPageSize` entries.
4. `cursor=<garbage>` and `limit=0`: each `400 validation_error`.
5. A cursor from step 2 with one character changed: `400 validation_error` or a valid page of `U`'s entries (a host may not detect every alteration, but it may not serve outside the inventory).
6. Cross-tenant cursor, with the suite's tenant-B credential (`OPENWOP_TEST_TENANT_B_API_KEY`, which other scenarios already use) on an `installScope: "tenant"` host: tenant B walks its own inventory with `limit = 1` and keeps a `nextCursor`. Tenant A presents that cursor and MUST get `400 validation_error`, answered the same way as step 4's garbage cursor. No page of A's walk in step 2 holds an `agentId` that only B's inventory holds (with `OPENWOP_TEST_TENANT_B_AGENT_ID` when set). Without the tenant-B credential the leg records `blocked`, never a pass. On an `installScope: "host"` host it records `inapplicable`: there is one inventory, so there is no foreign scope.

The suite assumes the inventory does not change during the scenario, as `v2-run-list` assumes about runs it did not create.

**Security invariant.** §C.5 and §C.6 add a cross-tenant boundary: a cursor is a value one caller can hand another. The `Draft → Active` PR adds a protocol-tier row to `SECURITY/invariants.yaml`, `agent-inventory-cursor-scope-bound`: a host MUST NOT serve, for a cursor minted under another tenant's or workspace's scope, anything but the refusal it gives a cursor it never minted. Its test is step 6, witness class `witnessable`. The sabotage for the sabotage ledger: a reference host that decodes the cursor's last `agentId` without checking its scope binding serves A a page after B's position, and step 6 fails. `SECURITY/threat-model-secret-leakage.md` gains no row, since entries carry no secrets (SR-1); the tenant-isolation reading belongs with the invariant.

### Falsifiability — one row per normative requirement

| Requirement | Observable — what an outside party sees | Who can cause the condition | Verdict |
| --- | --- | --- | --- |
| §B unpaged response unchanged, no `nextCursor` | `openwop.requirement.0268.unpaged-unchanged`: the unpaged body has no `nextCursor` and equals the concatenated walk | the suite, unaided | witnessable, unaided |
| §B an advertising host does not truncate an unpaged response | an unpaged body shorter than the walk | needs an inventory larger than `maxPageSize`; the suite cannot install that many agents unaided | seam-gated (an operator fixture of more than `maxPageSize` agents, or a host advertising a small ceiling). Recorded here so it is not read as witnessed by step 1. |
| §C.1 page ceiling and `limit` honoured | `openwop.requirement.0268.page-ceiling`: row counts in steps 2 and 3 | the suite, unaided | witnessable, gated on `inventoryPaging` |
| §C.2–§C.4 order, continuation, exactly-once walk | `openwop.requirement.0268.walk-exact`: ids ascending by code point, no repeats, union equals `U` | the suite, unaided, when the inventory holds at least two agents | witnessable, gated; vacuous below two agents, recorded `skipped` |
| §C.4 behaviour under a concurrent install or removal | — | the suite cannot change another tenant's inventory mid-walk; it could install a pack mid-walk only where `packs` install is advertised | unwitnessable here; the rule is a MAY with a floor (exactly once for stable agents), and the floor is what step 2 checks |
| §C.5 no entry outside the caller's inventory; a cursor never widens scope | `openwop.requirement.0268.cursor-scope-bound`: tenant B's cursor presented by tenant A is `400 validation_error`, and no page of A's walk holds a B-only agent | the suite, with its existing tenant-B credential | witnessable, gated on `inventoryPaging` and `installScope: "tenant"`; `blocked` without the tenant-B key |
| §C.6 foreign cursor and bad `limit` refused | `openwop.requirement.0268.cursor-refused`: `400 validation_error` | the suite, unaided | witnessable, gated |
| §C.7 `total == agents.length` | the body | the suite, unaided | witnessable, unaided (already a schema-description invariant) |
| §D an unadvertised host is unaffected | the existing `listAgents` scenarios on such a host | any host | witnessable, unaided |

## Alternatives considered

1. **Do nothing; the host optimises.** The reference host already removed its per-agent reads (openwop-app#8380) and the ratio did not come down, because the remaining cost is the size of the answer. Caching the projection saves the reads but not the encoding or the transfer, and it adds an invalidation path on every agent edit and pack install. Doing nothing leaves every host with user-authored agents returning a list that grows without bound, and every client downloading all of it to find one page's worth.
2. **Server-side cap on the existing list.** A host (or the spec) caps the unpaged answer at N entries. Rejected: without a cursor the agents past N become unreachable through the list, which changes `listAgents`'s result and is breaking under §2.2 ("Existing endpoints MUST NOT change request or response contracts"). It would break the three scenarios that find an agent by listing, and `total` would either lie about the inventory or stop matching `agents.length`. A capped list is only acceptable with a cursor, which is this proposal.
3. **A separate paged endpoint.** For example `GET /agents:page`, a new `/agents/page` operation, or a new family like `runList`. Rejected:
   - A second operation duplicates the projection, the SR-1 exclusions and the RFC 0074 scope rules that `listAgents` already carries, and both copies must stay in parity across hosts and SDKs.
   - A sub-path under `/agents/` collides with `GET /agents/{agentId}`: `page` is a valid `agentId`. The reference host has shipped this exact bug once, when `/agents/roster` fell into `/agents/:agentId` and answered 404 while advertised.
   - A new family for one operation's paging is heavier than a facet on the record that already gates the operation. `webhooks.deadLetter.maxPageSize` (RFC 0188) is the precedent for a page ceiling inside an existing family.
4. **A vendor path** (`/host/<org>/agents?limit=…`, RFC 0181). It works for one host's own UI and is the fallback until this lands, but every protocol client keeps one paging adapter per host, which is the interop gap RFC 0182 was filed to close for runs.
5. **Offset or page-number paging.** Rejected: the corpus uses opaque cursors everywhere it pages, an offset is unstable when an agent is installed mid-walk (it repeats or skips entries, breaking §C.4), and an offset read costs work proportional to the offset.
6. **Page by default (clamp an unpaged request when `inventoryPaging` is advertised).** Fixes the cost for every client, including old ones, but an old client that does not follow `nextCursor` would silently see part of the inventory. That is breaking and belongs to a future major (Unresolved question 5).

## Unresolved questions

1. **Roster and org chart.** `GET /agents/roster` (RFC 0086) has the same shape of problem and is worse in the same load run: `roster` p95 1.7 ms → 347 ms at 10x, ratio 200 (an unpaged read of 2,290 rows per tenant). Should this RFC add the same parameters and an `agents.roster` page ceiling, or should a sibling RFC do it? `GET /agents/org-chart` should be checked at the same time.
2. **`total` on a paged response.** Proposed: the page length, so `total == agents.length` stays true everywhere. The alternative is the whole inventory's count, which costs a count read per page and breaks the stated equality. A third option is a separate optional `totalCount`. Which?
3. **Facet placement and name.** `agents.manifestRuntime.inventoryPaging.maxPageSize` (proposed) versus a flat `agents.manifestRuntime.maxPageSize`. A nested object leaves room for filters (question 6) without another top-level key.
4. **Cursor-only page size.** With `cursor` and no `limit`, should the page size be the host's choice (proposed) or fixed at `maxPageSize`? Fixing it makes `limit` sticky only if the host encodes it in the cursor.
5. **Default paging in a later major.** Should v3 make an unpaged `GET /agents` return the first page with a `nextCursor`? If yes, record it where major-3 candidates are tracked.
6. **Filters.** `packName` or `modelClass` exact-match filters, advertised like `runList.filters`, are deferred. Is there a client that needs them now?
7. **Evidence bar for the motivation.** The measurement is one host's adapter SQL under a synthetic even split. The case for the RFC is interop and does not depend on the number, but reviewers may want an HTTP measurement before `Active`.

## Implementation notes (non-normative)

**Corpus (the `Draft → Active` PR).** The §D facet in `spec/v2/facets/agents.schema.json` and the regenerated `schemas/v2/capabilities.schema.json`; the §E schema and OpenAPI edits; `python3 scripts/derive-v2-api.py` for the path manifest; the `v2-agent-inventory-paging` scenario and its `scenario-majors.json` row; requirement ids `0268.*`; a CHANGELOG line; a suite minor. No core prose grows, so the RFC 0190 prose budget is not touched. The SDKs gain `agents.list({ limit, cursor })` and a walk helper in the same minor.

**Reference host (openwop-app), once `Active`:**

- `routes/agents.ts` `GET /agents`: keep the unpaged path byte-for-byte. Add the paged path: parse and validate `limit` and `cursor`, refuse with `400 validation_error`, and answer `{ agents, total, nextCursor? }`.
- The inventory is merged from three sources: the tenant's `user_agents` rows, pack agents in the in-process registry, and the tenant's installed packs. A paged read needs a keyset read of `user_agents` by `(tenant_id, agent_id)` after the cursor's `agentId` (an index and a migration; today's read is `ORDER BY created_at DESC` over the whole tenant), merged in `agentId` order with the in-memory sources, and revision heads read only for the page's rows.
- The cursor: opaque and host-minted, bound to the caller's scope (a keyed MAC over a version, the scope and the last `agentId`), so a foreign or altered cursor is refused. The `tenantId=*` admin path needs a decision.
- Discovery, now and independent of this RFC: openwop-app scopes its inventory per tenant, but its advertised `manifestRuntime` record carries no `installScope`, which means the default `"host"` (one inventory for every tenant). It MUST advertise `installScope: "tenant"`, or §C.5 and the existing `listAgents` scope rule judge the wrong contract. The `Draft → Active` PR files the gap and risk registers: this advertisement (blocks `Accepted`), the `agentRuntime`-only placement of `inventoryPaging`, whether a non-advertising host MAY ignore the parameters, the roster and org-chart lists (Unresolved question 1), and the collation and cross-scope cursor risks.
- Discovery: advertise `agents.manifestRuntime.inventoryPaging: { maxPageSize: 100 }` (the value `runList` uses) only once the paged path is deployed and passes the scenario.
- Callers: the SPA agents page, the CLI and the host-extension alias `/host/openwop-app/agents` move to paged walks.
- Sync the vendored schemas, bump the conformance pin, run the new scenario, and re-run the QUA-5 load run with a paged `agents` call to show whether its ratio passes. Record the host decision in an ADR.

**Expected effort.** Corpus: small (two schema edits, one facet, one scenario). Host: moderate, mostly the keyset read and the cursor.

## Acceptance criteria

- [ ] Spec text merged (the `listAgents` OpenAPI description carries §B–§D).
- [ ] Schema / OpenAPI updated: `nextCursor`, `inventoryPaging`, the two parameters and the `400`.
- [ ] `v2-agent-inventory-paging` scenario in `@openwop/openwop-conformance`, including the tenant-B cursor leg (step 6).
- [ ] `SECURITY/invariants.yaml` row `agent-inventory-cursor-scope-bound` (protocol tier, witnessed by step 6) and its sabotage-ledger row.
- [ ] CHANGELOG entry under the appropriate version.
- [ ] The reference host (openwop-app) advertises `installScope: "tenant"` and `inventoryPaging` and passes `v2-agent-inventory-paging` non-vacuously (an inventory of at least two agents), or a tier-2 host does.

## References

- RFC 0072 (agent inventory, §A), RFC 0074 (`installScope`), RFC 0086 (roster), RFC 0202 (`a2aTenant`).
- RFC 0182 (`listRuns`: the cursor, the page ceiling, `400 validation_error` for a foreign cursor), RFC 0188 (`webhooks.deadLetter.maxPageSize`), RFC 0181 (vendor paths).
- `COMPATIBILITY.md` §2.1, §2.2, §2.4; `spec/v2/core/runs.md` §List; `spec/v2/core/capabilities.md` § agents.
- `api/v2/openapi.yaml` `listAgents`; `schemas/v2/agent-inventory-response.schema.json`; `spec/v2/facets/agents.schema.json`.
- openwop-app ADR 1216 D6 (QUA-5 load run), PR openwop-app#8300 (`scripts/load-run.mjs`, `docs/qualification/load-runs/2026-12-31-measured-1x-10x.json`), PR openwop-app#8380 (fan-out removal).
