# Independent Secure Software review

A Claude reviewer inspected the course at `3ecfd51d`. The review ran the six focused Node tests and independently checked 1,512 policy inputs, both acknowledgement orders, numeric sample bounds and release-record rejection. The reviewer inspected ten pinned ASVS 5.0.0 items and confirmed the examples stay within preventive design and local invariant testing.

- The coverage map now assigns ASVS controls to their actual chapters and uses SSDF and the design references for data-flow and STRIDE coverage. Account recovery, container mitigations and the current SBOM guidance have direct references.
- The identity lesson now uses an eligible approver throughout, alongside the distinct viewer and operator grants. The lab directions name the approval row and the test checks membership and role denial reasons in addition to tenant and separation-of-duties denials.
- The release lab distinguishes upstream builder and source verification from its local check of evidence scope, freshness and artifact identity. The glossary and sign-in example now state those controls' limits and the role of an OpenID Provider.

The reviewer verified the defensive fixture and authored content. Java and TypeScript examples have separate executable checks. Production identity, service policy, transaction isolation and release verification require deployment-specific evidence.
