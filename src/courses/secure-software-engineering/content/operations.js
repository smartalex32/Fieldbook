import { lesson } from './lesson.js';
import { asvsSource, primary, ssdfSource } from './sources.js';

export const verification = lesson({
  id: 'defensive-verification',
  title: 'Review code and test the promised invariant',
  summary: 'Use code review, scanning and focused tests to check the same security promise from different angles.',
  prerequisites: ['release-evidence', 'input-contracts', 'atomic-state'],
  outcome: 'Write a complementary review and test set for the sample and authorisation boundaries.',
  intuition: 'A change adds exports to the monitoring service. A clean scan is reassuring, but an engineer still needs evidence that the right people approve and that data is actually constrained.',
  concepts: [
    ['Review source with the architecture in view', 'Walk from each boundary and the security requirement to the enforcing function and authoritative data. Look for missing caller context, overly broad permissions, unsafe sinks and failure paths. Review async and alternate entry points. Static application security testing (SAST) analyses code or its representation without exercising the running application. Findings are review inputs. Tool coverage and noise depend on rules, build context and framework modelling.'],
    ['Use runtime and component evidence where they fit', 'Dynamic application security testing (DAST) observes a running application. For this course, reason from supplied synthetic observations for normal and denied operations. Compare the exact revision, environment and scope before using a result. Software composition analysis (SCA) evaluates component data and advisories. A product-specific tenant policy needs its own matrix of cases and a review of covered entry points.'],
    ['Probe your own pure validator with bounded data', '**Fuzz testing** varies inputs to look for departures from a contract. For Cedar Watch, use a deterministic bounded set of benign numeric mismatches and malformed shapes on the pure validation function. Define the oracle independently of the implementation. An accepted batch must name an enrolled sensor, contain 1–32 integer samples and have exactly 4 observed bytes per sample. Record the seed or enumerated domain, budget and expected result. Keep representative failing policy cases as regression tests against the corrected expected behaviour.'],
  ],
  examples: [{ title: 'Check the contract at both edges', text: 'At 1 sample and 4 bytes the fixture accepts. At 32 and 128 it accepts. At 33 and 128 it refuses on the count limit. A separate test keeps 32 and uses 127 bytes to isolate the length relation. Run the four rows on the same validator revision and label them as local logic evidence. Review streaming limits and decoder integration separately.' }],
  applications: 'Compare three synthetic records for image R42. Source analysis found bound query values along the repository path it inspected. A runtime observation recorded an authorised read and a cross-tenant denial in staging. Component analysis matched image R42 against the imported advisory snapshot. They support different claims. Review the server policy and query filter, obtain runtime observations for remaining entry points and production, and track advisory snapshot age.',
  practice: ['A source scanner finds no query concatenation. Which checks still support the reading confidentiality requirement?', 'Review the server request-to-store path, confirm identifiers are bound as data and the tenant filter comes from authorised state. Use known positive and denied policy cases, plus scoped integration checks for lists, direct objects and downstream exports. Record the query permissions in the deployed system separately.'],
  check: ['Which test oracle independently checks a length validator?', ['The validator runs without an exception once.', 'The harness recomputes the accepted amount from fixed policy and bounded numeric inputs.', 'The harness sets each expected result from the validator’s own output.'], 1, 'The fixed reference rule provides an independent way to detect both unexpected acceptance and denial.'],
  sources: [ssdfSource('PW.2, PW.7–PW.8'), primary.fuzz, asvsSource('validation'), asvsSource('authorisation')],
});

export const triage = lesson({
  id: 'vulnerability-triage',
  title: 'Interpret findings and decide remediation order',
  summary: 'Use the deployed inventory and the effect on the service to decide which findings need attention first.',
  prerequisites: ['defensive-verification', 'build-and-supply-chain'],
  outcome: 'Turn an advisory match into a scoped decision with evidence, an owner and an expiry.',
  intuition: 'Two scanner records arrive for different images. The higher severity entry concerns a component missing from the deployed inventory. The lower entry concerns an active service dependency and needs more immediate investigation.',
  concepts: [
    ['Distinguish the identifiers and severity', 'Common Weakness Enumeration (CWE) catalogues weakness classes. A Common Vulnerabilities and Exposures (CVE) Record describes a specific disclosed vulnerability. The Common Vulnerability Scoring System (CVSS) reports severity under defined metrics and a versioned vector. CVSS v4.0 distinguishes Base, Threat, Environmental and Supplemental groups. Supplemental metrics add context without changing the score. Keep the version and vector with any reported score so another engineer can interpret it.'],
    ['Check real applicability before setting priority', 'Join the advisory’s affected versions and conditions to the deployed artifact inventory and configuration. Consider route exposure, feature use, privileges, asset impact and compensating controls. CISA’s Known Exploited Vulnerabilities (KEV) catalogue supplies positive evidence of exploitation in the wild for included entries. Absence from the catalogue provides no comparable assurance. Record the evidence and uncertainty when a path’s reachability is unresolved.'],
    ['Give the triage record a lifecycle', 'Record the finding, affected artifact and deployments, inventory basis, severity source, exposure, decision and owner. Choose containment, update, replacement or a reviewed and expiring exception. Validate the fixed artifact and deployed revision, and re-open the decision when assumptions or evidence change. Link recurring classes to preventive controls and tests.'],
  ],
  examples: [{ title: 'Two synthetic records, two decisions', text: 'Finding A points to a package that the verified deployed SBOM and image review show is absent. Keep that scope-specific evidence with the disposition. Finding B applies to a reachable parser in the monitored image. Prioritise it by exposure and impact, assign an owner, review the fixed artifact and confirm the deployed replacement.' }],
  practice: ['A report has a severity score but omits the deployed image and uses an old component inventory. What should triage record first?', 'Record the source, version and vector for the severity. Resolve the deployed image digest and its dependency inventory, check applicable versions and configuration, and assign an owner to establish exposure. State what remains uncertain and set a review date.'],
  check: ['What justifies closing an advisory as inapplicable to one deployment?', ['An SBOM and image review identify the deployed digest and show the affected component is absent.', 'Another environment passed a scanner run last month.', 'The finding’s severity is lower than a different finding.'], 0, 'Applicability is a scoped factual claim. The first evidence ties the specific deployment to its actual contents.'],
  sources: [primary.cwe, primary.cve, primary.cvss, primary.kev, ssdfSource('RV.1–RV.2')],
});

export const response = lesson({
  id: 'monitor-and-respond',
  title: 'Respond, disclose and prevent recurrence',
  summary: 'Use records to understand a finding, check the repair and look for the same fault elsewhere.',
  prerequisites: ['vulnerability-triage', 'private-data'],
  outcome: 'Define intake, monitoring, containment, communication, verification and a root-cause action.',
  intuition: 'Cedar Watch records more rejected export operations after a release. An external report also describes unexpected behaviour. The team needs a shared, access-controlled case record.',
  concepts: [
    ['Pair a signal with ownership and context', 'Measure counts relative to offered operations over an explicit time window and label them with deployment identity. Distinguish denials, errors, dropped audit events and missing observations. A burst of denied exports may reflect a failing integration or a correctly enforced boundary. Assign an alert owner and verify the delivery path, coverage and event privacy.'],
    ['Coordinate intake and response', 'Provide a published contact and a controlled channel for reports. Acknowledge receipt, limit access to case material, establish scope and impact, and coordinate with affected parties. Document temporary mitigations, safe recovery, update guidance and how communications are approved. Coordinated vulnerability disclosure aligns communication and remediation among relevant parties. Agree the timeline and sensitive details with authorised owners for the case.'],
    ['Verify closure and improve the lifecycle', 'Preserve the affected and fixed artifact identities, scoped decisions, mitigation and verification evidence, reviewer and time. Confirm the deployed change and monitor for recurrence. Ask which requirement, design review, test or release check would catch this failure class earlier, and improve that step. Store only needed case evidence under retention and access policy.'],
  ],
  examples: [{ title: 'Interpret a change in monitoring', text: 'North Station shows 12 denied exports out of 40 attempts this hour, compared with 3 out of 40 in a comparable window. That is 30% versus 7.5%. Check whether the new logs cover the same routes, which release is deployed and whether denials stem from expected approval checks. Preserve a scoped decision and review threshold tuning with the owner.' }],
  practice: ['A fix passed unit tests and the team updated staging. What evidence should support closing a production case?', 'Record the approved fixed artifact and confirm it is deployed where affected. Verify the intended behaviour and relevant telemetry in production under the approved plan, communicate update guidance as appropriate, and connect a regression and root-cause action to the case.'],
  check: ['Which record shows both operational closure and prevention work?', ['A note that staging tests passed and the ticket was archived.', 'A verified deployed fix, monitored outcome and a regression tied to the root cause.', 'A notification that the build completed and alerts were muted.'], 1, 'Closure needs evidence of the operational change. Root-cause action reduces recurrence through the design and delivery process.'],
  sources: [asvsSource('logging'), primary.disclosure, ssdfSource('RV.1–RV.3')],
});
