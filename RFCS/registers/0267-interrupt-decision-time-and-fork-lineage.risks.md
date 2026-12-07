# RFC 0267 — Risk register

| ID | Risk | Likelihood | Impact | Score | Mitigation | Owner | Target | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R1 | A consumer validating against an older pinned closed v2 schema rejects an `interrupt.resolved` carrying `decidedAt`, or a snapshot carrying `forkMode`/`fromSeq`. | M | M | Med | `COMPATIBILITY.md` §2.4: optional additions are additive and consumers pin; RFCs 0183, 0257 and 0259 are precedents; the CHANGELOG names the properties. | Schema Architect | at `Active` | `accepted` |
| R2 | A host restamps `decidedAt` on a replay fork, so the fork's log claims a decision time the source never recorded. | L | M | Low | §A.3 MUST copy verbatim; `0267.decided-at-fork-verbatim` witnesses it on any host advertising `replay` that records the field. | Conformance Architect | at `Accepted` | `accepted` 2026-12-07 — mitigated by §A.3 and its planned leg; no host records the field yet. |
| R3 | A host sets `decidedAt` from a caller-supplied value in the resume body, so the field records an assertion, not the host's decision time. | L | M | Low | §A.2: the field is the host's; the resume need not carry it. The schema cannot tell the difference, so this stays a prose rule. | Spec Architect | at `Active` | `accepted` — residual. |
