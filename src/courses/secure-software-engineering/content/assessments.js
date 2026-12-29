function decision(id, lessonId, prompt, choices, correct, explanation) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

export const designReview = {
  id: 'protection-requirements-review',
  title: 'Review a design boundary',
  questions: [
    decision('crossing', 'data-flow-boundaries',
      'Cedar Watch adds a worker in a separate trust zone. What should the review add to CW-01?',
      ['A new queue boundary and proof that the worker preserves tenant scope.', 'A requirement to use the same trust assumptions as the API.', 'A new dashboard label that describes the worker as internal.'],
      0, 'Map the new flow and check that its controls preserve the requirement when a different identity processes the data.'),
    decision('or-branches', 'threats-and-design',
      'Private information may appear in a public response or in a widely readable log. Which evidence addresses both alternatives?',
      ['Two tests that check the response omits a restricted field.', 'A response field check and a log review with restricted readership.', 'A log transport check and a dashboard availability check.'],
      1, 'A preventive test on the response plus content and access evidence on the log addresses both OR branches.'),
  ],
};

export const inputReview = {
  id: 'inputs-and-browser-review',
  title: 'Review browser and file intake',
  questions: [
    decision('upload-intent', 'browser-boundaries',
      'An operator submits a cookie-authenticated upload. The file matches the size policy. What still has to hold before staging?',
      ['The browser must confirm the type by sending its filename.', 'The file must match a supported size a second time.', 'The service must check request intent and permission to upload.'],
      2, 'Validation checks the file. Authentication, request intent and authorisation control whether this operation may run.'),
    decision('destination', 'files-and-egress',
      'A valid export request selects a configured archive and requests a filename. Which design confines both authorities?',
      ['Use the approved archive key and generate the storage key server-side.', 'Use the endpoint in the request and restrict only the file extension.', 'Use the display filename as storage path and rely on secure transport.'],
      0, 'The server owns the destination and storage mapping. The request supplies only data under those contracts.'),
  ],
};

export const processingReview = {
  id: 'processing-and-data-review',
  title: 'Protect state and preserve useful records',
  questions: [
    decision('retry', 'atomic-state',
      'The first acknowledgement at version 4 commits. A second operator sends version 4 and the API must give support a useful clue. What response preserves both concerns?',
      ['Commit a second update and add a support note to the alert.', 'Keep the state and log the entire user request as diagnostic evidence.', 'Leave state unchanged and log the scoped reason for the stale update.'],
      2, 'The write guard preserves the invariant, and the event retains a useful non-secret reason.'),
    decision('observed-size', 'safe-parsing',
      'An otherwise eligible operator submits an unsupported sample count. Which combination protects processing and avoids exposing request data?',
      ['Parse into domain objects and attach their fields to the error.', 'Reject before decoding and record a bounded rejection category.', 'Allocate based on the requested count and monitor memory usage.'],
      1, 'Check untrusted sizes before allocation or object construction, and use an allowlisted reason in reporting.'),
  ],
};

export const identityReview = {
  id: 'identity-and-access-review',
  title: 'Review sign-in and object authority together',
  questions: [
    decision('approval', 'object-authorisation',
      'A recently authenticated North approver requests approval for the export they created. Which result follows from both identity and policy?',
      ['Reject approval because the authenticated actor is also the requester.', 'Allow approval because recent authentication overrides workflow conditions.', 'Allow approval because tenant membership replaces separation of duties.'],
      0, 'Identity is verified and tenant matches, but policy still requires distinct actors.'),
    decision('token-profile', 'delegation-and-service-identity',
      'The API accepts a properly scoped access token from the trusted issuer. How should it handle a requested alert in another tenant?',
      ['Allow because the token proves the integration is trusted.', 'Allow because the token has the read scope.', 'Apply object and tenant policy and deny if the subject lacks membership.'],
      2, 'Token validation and scope contribute to the decision. Server-side authorisation must still cover the resolved object.'),
  ],
};

export const deliveryReview = {
  id: 'delivery-and-release-review',
  title: 'Review delivery in a restricted environment',
  questions: [
    decision('policy-and-origin', 'release-evidence',
      'Provenance matches the candidate digest, but runtime tests refer to a different artifact in the same environment. How should the reviewer classify the packet?',
      ['Accept because the environment has not changed.', 'Hold until runtime evidence covers the release candidate.', 'Reject the provenance because runtime evidence is mismatched.'],
      1, 'Build origin is supported for this artifact. The runtime claim for the candidate still needs evidence.'),
    decision('restricted-network', 'build-and-supply-chain',
      'What protects both dependency selection and a worker’s outbound permissions in a restricted environment?',
      ['Use trusted dependency imports and enforce purpose-specific runtime egress.', 'Skip updates and allow access to any destination on the internal network.', 'Mirror dependency names and trust the worker solely by network location.'],
      0, 'Controlled imports give the build inputs an evidence chain. The deployed worker needs a separate enforcement boundary.'),
  ],
};

export const operationsReview = {
  id: 'verification-and-response-review',
  title: 'Connect findings to operational evidence',
  questions: [
    decision('signal', 'monitor-and-respond',
      'Denial rates increased after a release with a currently applicable advisory. Which step gives the response team relevant evidence?',
      ['Close the case after scanning the source revision before the release.', 'Treat each denial as proof that the package caused harm.', 'Identify deployed artifacts, verify event coverage and inspect the scoped finding.'],
      2, 'Deployment and monitoring evidence establishes context for triage without jumping from correlation to causation.'),
    decision('root-cause', 'defensive-verification',
      'A regression involved role permissions and a stale alert snapshot. What should prevent recurrence?',
      ['A policy test for membership and a separate concurrent transition check.', 'A clean dependency scan without an application test.', 'A log message for the next race with no guarded update.'],
      0, 'Use an independent check of both the authorisation rule and the state transition, and verify the actual concurrent behaviour separately.'),
  ],
};

export const capstone = {
  id: 'cedar-watch-release',
  title: 'Case review · Cedar Watch release R42',
  description: 'Build a traceable release decision for the two-tenant monitoring app. The scored choices check interpretation. Use the evidence ledger and criteria to review the project separately.',
  task: [
    'You are reviewing **Cedar Watch R42** for North and South Stations. Viewers read, operators also acknowledge alerts, and an authorised approver other than the requester decides an export. The export worker uses one approved archive. Review the release using the course’s local labs.',
    '',
    '1. Trace queue delivery and the destination flow in the DFD. Mark the zone change, trusted job facts, current authority and safe behaviour if policy is unavailable.',
    '2. Record results for 32 samples at 128 bytes and at 127 bytes. In the state lab, run Jules first with Lee using the original snapshot. Then reverse the order with the second operator using the refreshed version.',
    '3. Check Morgan and Riley on North export approval under active membership. Repeat a North read on the South alert and a North read with inactive membership. Identify the first denying rule for each denial.',
    '4. In the release evidence lab, compare “All four fit” with “Mixed artifact digests”. Give the release decision, name the evidence owner and say what deployed check or human decision remains.',
    '5. A synthetic advisory now applies to a dependency reached by approved exports. Explain how to confirm the affected deployment, contain scope, assign remediation, monitor the fix and coordinate communications.',
    '',
    '| Requirement | Method and input | Candidate and scope | Expected and observed result | Limitation and owner |',
    '| --- | --- | --- | --- | --- |',
    '| CW-01 Tenant isolation | Access matrix, North approver views South alert | R42 case, local decision model | Deny, tenant mismatch | API owner verifies actual server/store and list behaviour |',
    '| CW-02 Acknowledgement integrity | Record both submission orders | | | |',
    '| CW-03 Input contract | Record both size readings | | | |',
    '| CW-04 Approved exports | Record requester and approver decisions | | | |',
    '| CW-05 Runtime release evidence | Compare the two release packets | | | |',
    '',
    'For self-review after recording your results, compare these model outputs. The exact-size batch passes and the short batch fails. Each run commits one acknowledgement at version 5. The other operator gets either “Stale version” or “Already acknowledged”. The model denies Morgan’s self-approval and allows Riley’s approval. Cross-tenant and inactive access are denied. “All four fit” meets the model policy. “Mixed artifact digests” is held for a deployment check bound to R42. These references are fixture expectations.',
  ].join('\n'),
  criteria: [
    'Label both export flows and name their validating service, independent network enforcement and safe failure outcome.',
    'Give exact expected and observed results for both byte counts and both acknowledgement orders, with the atomic model assumption.',
    'Give decisions for both North approvers, a cross-tenant view and an inactive member, including the distinct denying rules.',
    'Bind each evidence claim to a candidate and scope, and name the owner and one deployed or human check still required.',
    'Record a concrete containment, verification, monitoring and disclosure decision with an owner and a preventive regression.',
  ],
  questions: [
    decision('boundary', 'data-flow-boundaries',
      'The worker receives the job. Which facts support proceeding?',
      ['A human-readable archive label and the job being in the internal network.', 'A permitted worker identity and the current approved, tenant-scoped job.', 'A recent advisory snapshot and a matching browser request ID.'],
      1, 'The worker must establish its own authority and check the job before using it.'),
    decision('approval-and-state', 'object-authorisation',
      'Morgan requested the North export and Riley approves it. Two deliveries refer to the same job. What should the worker enforce?',
      ['Treat each delivery as a separate export approval.', 'Use Morgan’s session to authorise each delivery.', 'Check current approval and preserve one operation through durable replay handling.'],
      2, 'Different actor and current approval protect the policy. Replay handling protects the intended effect.'),
    decision('runtime', 'release-evidence',
      'R42 has four passing reports, including a deployment check for R41. What evidence is missing for R42?',
      ['A deployment check for R42 in its intended environment.', 'A second copy of the R41 deployment check.', 'An extra local check of R42’s reading validator.'],
      0, 'A runtime claim needs the intended environment and the exact candidate.'),
    decision('case', 'monitor-and-respond',
      'The advisory is confirmed applicable to exports. Which closure record connects mitigation and prevention?',
      ['The original severity rating and a clean static scan.', 'The verified fixed deployment, monitored result and a root-cause regression.', 'The published case summary and the time the packet was signed.'],
      1, 'Closure should connect actual mitigation, observed effects and prevention of the same failure class.'),
  ],
};
