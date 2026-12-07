import { lesson } from './lesson.js';
import { asvsSource, primary, ssdfSource } from './sources.js';

export const runtime = lesson({
  id: 'runtime-boundaries',
  title: 'Scope configuration, secrets and runtime reach',
  summary: 'Design deployment defaults that keep each service limited to its job.',
  prerequisites: ['delegation-and-service-identity', 'files-and-egress'],
  outcome: 'Assign distinct runtime controls to the API and the export worker and specify their failure modes.',
  intuition: 'The API reads station alerts and a worker sends scheduled exports. A shared runtime credential would give both components the combined reach of their jobs.',
  concepts: [
    ['Set explicit defaults and verify effective settings', 'Validate configuration at startup. Disable debug and unused features in production, select specific allowed origins and destinations, and treat a missing access policy as a failed deployment or a restricted service. Compare deployed settings with the reviewed intended configuration. Protect and review changes to the configurations that control identity, audience and permissions.'],
    ['Scope credentials by component and environment', 'Use a secret manager or a platform identity service. Supply credentials only to the component and environment that need them, preferably as short-lived leases. Keep credentials out of repositories, build layers and diagnostics. Plan rotation with a compatible transition, verify revocation and monitor access. Use separate trust and credentials for staging and production.'],
    ['Use container and network controls as separate layers', 'Run a minimal image as a non-root identity with only required capabilities, a read-only root filesystem where feasible and explicit writable volumes. Avoid unnecessary mounts or access to the container host’s management interface. Containers commonly share the host kernel, so patch the image and host and choose stronger isolation for higher-trust boundaries as needed. Restrict inbound and outbound paths by service and require identity and resource checks on allowed routes.'],
  ],
  examples: [{ title: 'Define two service envelopes', text: 'The API may read the tenant-scoped datastore and contact the identity service. The worker may receive export jobs and contact the approved archive through a controlled route. Each has a distinct secret scope and a runtime test that checks both a required path and a denied path.' }],
  practice: ['A worker needs a writable scratch directory for an export. How should the runtime design accommodate it?', 'Mount bounded scratch storage at a single path while keeping the root filesystem read-only. Use a dedicated identity, restrict the data retained there, and test that cleanup, quota failures and egress rules behave as intended.'],
  check: ['Which validation shows the intended network policy is effective?', ['The service config file lists the approved network.', 'The worker uses the same subnet as the API.', 'The deployed worker can reach its archive and is denied an unrelated route.'], 2, 'Observed allow and deny results exercised under the actual identity and deployment show how policy is enforced.'],
  sources: [asvsSource('configuration'), asvsSource('transport'), primary.containers, primary.zeroTrust, ssdfSource('PO.5 and PW.9')],
});

export const supplyChain = lesson({
  id: 'build-and-supply-chain',
  title: 'Build from controlled inputs and verify origin',
  summary: 'Bind dependency inventory and build provenance to the artifact that will be promoted.',
  prerequisites: ['runtime-boundaries'],
  outcome: 'Specify what a release verifier checks inside a restricted delivery network.',
  intuition: 'Cedar Watch’s release environment has limited connectivity. It still needs evidence that the delivered image came from approved source and that the dependency review is current enough to make a decision.',
  concepts: [
    ['Treat dependencies and tools as build inputs', 'Inventory direct and transitive dependencies and build tools, use reviewed sources and lock versions and integrity where supported. Keep isolated build environments with least-privilege credentials, restrict network access and separate unreviewed changes from signing or release authority. Pin deployment artifacts by digest. Track when pinned dependencies need an update and review the difference before promotion.'],
    ['Use inventory, scanning and provenance for their own questions', 'A **software bill of materials** (SBOM) inventories software components and relationships. Software composition analysis (SCA) matches component evidence to advisories and other policies. **Provenance** attests to how a subject artifact was produced. Verify provenance against trusted roots and expected builder, source, build parameters and output digest. A clean scan is a finding for the supplied inputs and advisory snapshot. A valid signature establishes cryptographic binding under its trust assumptions. Use behavioural checks to verify individual application controls.'],
    ['Bring verifiable evidence into a restricted network', 'Use approved mirrors and controlled transfers of packages, build tools, trust metadata and advisory data. Record digests, origin, dates and import approval. Compare age to a written freshness policy and account for delayed revocation and advisory updates. Promote the same approved bytes across environments. Require a clear hold or documented policy exception when required evidence is missing or stale.'],
  ],
  examples: [{ title: 'Reconcile the join before reading a report', text: 'The image digest identifies the candidate. A producer attestation names its source and builder, and the inventory names the same image. The verifier also checks when the advisory snapshot was created. If the snapshot exceeds policy, request an approved refresh and compare the new scan against the same image digest.' }],
  applications: 'Review [Signing and provenance](#course/devsecops-ci-cd/signing-and-provenance) for the delivery pipeline that produces and verifies an attestation.',
  practice: ['An offline mirror exposes the expected package names and versions and offers only an unverified source label. Can the release verifier infer approved provenance?', 'The names and versions provide an inventory hint. Verify integrity and origin under an approved mirror or transfer policy, verify the build attestation and bind it to the artifact digest. If evidence is missing, hold and record the owner who can supply it.'],
  check: ['What does a verified build provenance attestation directly support?', ['The absence of exploitable application weaknesses.', 'The candidate’s origin under the verifier’s source and builder policy.', 'Complete coverage of all newly disclosed dependencies.'], 1, 'Provenance ties the artifact to a stated build origin. Scans and behavioural checks cover different questions.'],
  sources: [asvsSource('design'), ssdfSource('PS.1–PS.3, PW.4 and PW.6'), primary.provenance, primary.inventory, primary.inventoryElements],
});

export const releaseEvidence = lesson({
  id: 'release-evidence',
  title: 'Decide whether a release has sufficient evidence',
  summary: 'Join each required check to the release identity, the evidence scope and its limitations.',
  prerequisites: ['build-and-supply-chain', 'object-authorisation'],
  outcome: 'Separate missing, stale and mismatched evidence and decide what to hold or escalate.',
  intuition: 'The review packet contains a passed scan, a signed build statement and a deployment note. The titles sound promising. The reviewer needs to check what each record actually covers.',
  concepts: [
    ['Name the claim and the thing it applies to', 'Count evidence for a release only when it applies to the candidate. Cedar Watch requires application policy tests over a local fixture, build provenance from a trusted builder, dependency review against a recent advisory snapshot, and runtime checks in the intended environment. Archive the approved artifact and its supporting records under integrity and retention controls. Assign an explicit decision when a requirement loses its owner or measurable check.'],
    ['Inspect each required scope and its age', 'A release evidence record should name the requirement, method, candidate, scope, result, limitations and owner. Include the environment for a deployed claim. A test of policy code on revision A cannot settle behaviour for image B unless there is trustworthy evidence linking them. When using an advisory timestamp, compare its measured age to the project’s policy using a reliable time basis.'],
    ['Make a bounded release decision', 'Treat absence, mismatch, failure and staleness as distinct reasons to hold. If policy permits an exception, record a distinct approving authority, impact, compensating measures, expiration and follow-up evidence. Define how to pause or roll back while preserving safe state. Cedar Watch’s fixture evaluates mandatory gates before presenting a result.'],
  ],
  lab: 'release-review',
  labPrompt: 'Start with the sealed packet. Select stale advisories, then a missing deployment check, then mixed artifact digests. Identify who should supply the missing or corrected evidence.',
  labModelNote: 'Records are synthetic. In the workflow, a verifier checks builder and source before supplying the provenance result to this gate. The fixture checks record scope, artifact identity and a freshness limit of 86,400 seconds inclusive.',
  examples: [{ title: 'A small reproducible gate', text: 'All four required results say “pass”, but the deployed check names an older artifact. Match candidates first, then confirm environment and result. Hold this release and ask the runtime owner for observations on the proper artifact in the intended environment.' }],
  practice: ['A dependency scan covers the correct image but uses a snapshot 90,000 seconds old. The policy limit is 86,400 seconds. What exactly holds the release?', 'The snapshot is 3,600 seconds over the illustrative freshness limit. Refresh through the approved transfer path, rerun the scan against the same candidate and bind the new result to that candidate.'],
  check: ['A scan is current and all local checks pass. Which record supports runtime segmentation?', ['A deployed allow-and-deny check for the intended environment and candidate.', 'A clean source scan performed on the preceding release.', 'A signed list of component names for the candidate.'], 0, 'Segmentation is a deployed property. These observations must identify the target environment and artifact.'],
  sources: [ssdfSource('PO.4 and PS.2–PS.3'), primary.provenance, primary.inventory, asvsSource('configuration')],
});
