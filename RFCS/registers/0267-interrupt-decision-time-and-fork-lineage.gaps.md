# RFC 0267 — Gap register

Severity is the first word of each question: **High** blocks `Active`; **Medium** and **Low** do not.

| ID | Section | Question / missing input | Owner | Resolution path | Blocks |
| --- | --- | --- | --- | --- | --- |
| G1 | §Status | **High.** Whether the 7-day comment window runs or is waived. | Spec Architect | `externally-gated:maintainer-comment-window` 2026-12-07 — the maintainer runs or waives the 7-day window (`GOVERNANCE.md`); nothing here can decide it. | `Active` |
| G2 | §Conformance | **Medium.** No scenario exists yet for any `0267.*` id; the table in §Conformance is a plan. | Conformance Architect | `transferred:RFC 0267 Conformance` 2026-12-07 — the §Conformance plan names each id and its observable; the files land with the move to `Active`. | `Accepted` |
| G3 | §B | **Medium.** The envelope `nodeId` on `interrupt.*` is measured on one host only (openwop-app sets it at every emit site). Other hosts are unmeasured. | Conformance Architect | `transferred:RFC 0267 Unresolved questions` 2026-12-07 — UQ 2; measure certified bundles first. | none |
| G4 | §A | **Low.** `decidedBy` in the same interrupt.md bullet has no v2 seat either. | Spec Architect | `transferred:RFC 0267 Unresolved questions` 2026-12-06 — UQ 1. | none |
| G5 | §Alternatives | **Low.** Whether a fork should emit a lineage event. | Spec Architect | `transferred:RFC 0267 Unresolved questions` 2026-12-06 — UQ 3. | none |
