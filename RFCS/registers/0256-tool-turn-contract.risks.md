# RFC 0256 — Risk register

| ID | Risk | Likelihood | Impact | Score | Mitigation | Owner | Target | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R1 | The taint bit over-restricts approvals and blocks ordinary work | M | M | Med | Approval stays possible; shadow-count first | Security Architect | before enforce | `transferred:TODO.md` |
| R2 | Recorded tool results hold sensitive data | M | H | High | Same redaction and retention as the invocation log | Security Architect | before `Active` | `transferred:TODO.md` |
| R3 | Recovery fails real runs that used to re-run silently | M | M | Med | Shadow-count `tool_outcome_unknown` first | Reference host | before enforce | `transferred:TODO.md` |
| R4 | Fail-fast on record errors reduces availability | L | M | Low | Only for tools not declared read-only | Reference host | before enforce | `transferred:TODO.md` |
| R5 | §C's certifying run passes on a host that binds the approval to a session lane rather than the bound person, because the suite's second principal is absent | M | H | High | The other-person leg records `blocked`, never a pass, without `OPENWOP_TEST_SECOND_PRINCIPAL_API_KEY`; a blocked row denies certification | Conformance Architect | at the certifying run | `accepted` 2026-12-20 |
