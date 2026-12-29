import { lesson } from './lesson.js';
import { asvsSource, primary, ssdfSource } from './sources.js';

export const runtime = lesson({
  id: 'runtime-boundaries',
  labModelNote: 'The model counts direct access only. A real review also asks what someone could learn or change from there.',
  labPrompt: 'Both services share one credential, and someone takes over the worker. Count what can be reached. Then give each service its own credential, and add the network rules last.',
  lab: 'service-reach',
  conceptFigures: { 'Set explicit defaults and verify effective settings': 'config-check', 'Use container and network controls as separate layers': 'container-walls' },
  figureAfter: 'Scope credentials by component and environment',
  title: 'Scope configuration, secrets and runtime reach',
  summary: 'Give each running service only the settings, credentials and connections it needs.',
  prerequisites: ['delegation-and-service-identity', 'files-and-egress'],
  outcome: 'Assign distinct runtime controls to the API and the export worker and specify their failure modes.',
  intuition: 'A hotel could give every employee a master key. That would be convenient, until one of them loses it. Instead the cook’s key opens the kitchen and the cleaner’s key opens the rooms on one floor. A running program should also hold only the keys for its own work.',
  concepts: [
    ['Set explicit defaults and verify effective settings', 'A program behaves according to its settings, and settings are easy to get wrong. Check them when the program starts. If the access policy is missing, the program must not start, or must offer only a restricted service.\n\nTurn off debugging and unused functions in production. List the allowed sites and destinations one by one.\n\nThe settings that were reviewed and the settings that are running can differ. Compare them regularly. Changes to settings about identity and rights need a review, like changes to code.'],
    ['Scope credentials by component and environment', 'Keep passwords and keys for programs in a **secret manager**, or use the identity service of your platform. Each component receives only what it needs, if possible for a short time only.\n\nSecrets do not belong in source code, in the layers of a container image or in diagnostic output. Copies stay there for a long time.\n\nPractise replacing a secret. For a while both the old and the new one must work. Then check that the old one is really refused. Use different secrets for testing and for production.'],
    ['Use container and network controls as separate layers', 'A **container** packs a program with the files it needs and runs it apart from others. Use a small image, a user without administrator rights and a file system that cannot be changed. Give the program one marked place where it may write.\n\nContainers usually share the **kernel**, the core of the host’s operating system. So update both the image and the host. Where two parts trust each other little, choose stronger separation. Never give a container access to the interface that manages its host.\n\nNetwork rules are another layer. They limit who can connect to whom. On the allowed routes, identity and rights still have to be checked.'],
  ],
  examples: [{ title: 'Define two service envelopes', text: 'The API may read the tenant-scoped datastore and contact the identity service. The worker may receive export jobs and contact the approved archive through a controlled route. Each has a distinct secret scope and a runtime test that checks both a required path and a denied path.' }],
  practice: ['A worker needs a writable scratch directory for an export. How should the runtime design accommodate it?', 'Mount bounded scratch storage at a single path while keeping the root filesystem read-only. Use a dedicated identity, restrict the data retained there, and test that cleanup, quota failures and egress rules behave as intended.'],
  check: ['Which validation shows the intended network policy is effective?', ['The service config file lists the approved network.', 'The worker uses the same subnet as the API.', 'The deployed worker can reach its archive and is denied an unrelated route.'], 2, 'Observed allow and deny results exercised under the actual identity and deployment show how policy is enforced.'],
  sources: [asvsSource('configuration'), asvsSource('transport'), primary.containers, primary.zeroTrust, ssdfSource('PO.5 and PW.9')],
});

export const supplyChain = lesson({
  id: 'build-and-supply-chain',
  labModelNote: 'The digest here is a short toy checksum of the three inputs. Real digests are 256 bits long, and real builds have far more inputs.',
  labPrompt: 'All three records name the digest of this build. Update one package and look at the digest and the records. Then make the records again for the new build.',
  lab: 'digest-join',
  conceptFigures: { 'Treat dependencies and tools as build inputs': 'build-inputs', 'Bring verifiable evidence into a restricted network': 'transfer-check' },
  figureAfter: 'Use inventory, scanning and provenance for their own questions',
  title: 'Build from controlled inputs and verify origin',
  summary: 'Check the source and dependencies used to build the exact package that will ship.',
  prerequisites: ['runtime-boundaries'],
  outcome: 'Specify what a release verifier checks inside a restricted delivery network.',
  intuition: 'A jar of jam in the shop carries a list of ingredients, a batch number and the name of the factory. The list tells you what is inside. The batch number ties this jar to its records. The factory seal tells you where it came from. None of them tells you whether you will like it. Software packages need the same three things.',
  concepts: [
    ['Treat dependencies and tools as build inputs', 'A **dependency** is software from someone else that your program uses. Your dependencies have dependencies of their own, called **transitive**. All of them, and the tools that build your program, influence the result.\n\nKeep a list. Take packages from sources you have reviewed, and fix the exact versions. Where possible, also fix the **digest**, a short fingerprint of the content.\n\nBuild in a separate environment with few rights and little network access. Code that nobody has reviewed must not come near the keys used for signing.\n\nFixed versions also grow old. Watch for updates, and look at what changed before you accept one.'],
    ['Use inventory, scanning and provenance for their own questions', 'Three kinds of evidence answer three different questions.\n\nA **software bill of materials** (SBOM) lists what is inside. **Software composition analysis** (SCA) compares this list with known problems. **Provenance** is a signed statement of how, where and from what the package was built. Such a signed statement is also called an **attestation**. The package that you want to release is the **candidate**.\n\nCheck provenance against what you expect: the builder, the source, the settings and the digest of the result. A valid signature tells you that this builder made the statement. It does not tell you that the program is free of faults.\n\nA scan without findings holds only for this list and for the problems known on that day. Whether your own rules work, you find out by testing them.'],
    ['Bring verifiable evidence into a restricted network', 'Some systems have no direct access to the internet. Packages, tools, keys and lists of known problems come in through an approved copy, called a **mirror**, or on a controlled transfer.\n\nFor each delivery, record the digest, where it came from, its date and who approved it. Decide in writing how old a list may be. Remember that news about withdrawn keys and new problems arrives later here.\n\nMove the same approved bytes from testing to production. Do not build them again. If required evidence is missing or too old, stop the release or record an exception that someone has approved.'],
  ],
  examples: [{ title: 'Reconcile the join before reading a report', text: 'The digest identifies the candidate. An attestation from the builder names its source and builder, and the SBOM names the same digest. Then look at the date of the list of known problems. If the list is older than your policy allows, ask for a newer approved copy and compare the new scan with the same digest.' }],
  applications: 'Review [Signing and provenance](#course/devsecops-ci-cd/signing-and-provenance) for the delivery pipeline that produces and verifies an attestation.',
  practice: ['An offline mirror exposes the expected package names and versions and offers only an unverified source label. Can the release verifier infer approved provenance?', 'The names and versions provide an inventory hint. Verify integrity and origin under an approved mirror or transfer policy, verify the build attestation and bind it to the artifact digest. If evidence is missing, hold and record the owner who can supply it.'],
  check: ['What does a verified build provenance attestation directly support?', ['The absence of exploitable application weaknesses.', 'The candidate’s origin under the verifier’s source and builder policy.', 'Complete coverage of all newly disclosed dependencies.'], 1, 'Provenance ties the artifact to a stated build origin. Scans and behavioural checks cover different questions.'],
  sources: [asvsSource('design'), ssdfSource('PS.1–PS.3, PW.4 and PW.6'), primary.provenance, primary.inventory, primary.inventoryElements],
});

export const releaseEvidence = lesson({
  id: 'release-evidence',
  conceptFigures: { 'Inspect each required scope and its age': 'advisory-age', 'Make a bounded release decision': 'hold-or-exception' },
  figureAfter: 'Name the claim and the thing it applies to',
  title: 'Decide whether a release has sufficient evidence',
  summary: 'Join each required check to the release identity, the evidence scope and its limitations.',
  prerequisites: ['build-and-supply-chain', 'object-authorisation'],
  outcome: 'Separate missing, stale and mismatched evidence and decide what to hold or escalate.',
  intuition: 'A car passes its inspection, and the certificate carries the number of that car. You cannot use it for another car, even of the same model, and it expires. Test results for software need the same three details: for exactly which build, for which environment and how old.',
  concepts: [
    ['Name the claim and the thing it applies to', 'The package that you want to release is the **candidate**. A result counts only if it belongs to this candidate.\n\nCedar Watch asks for four things. The access rules were tested with example data. The package comes from a trusted builder. Its dependencies were compared with a recent list of known problems. And the running service was checked in the environment where it will be used.\n\nKeep the approved package together with these records, protected against changes. If a requirement no longer has an owner or cannot be measured, somebody must decide what happens to it.'],
    ['Inspect each required scope and its age', 'Each record should say what was required, how it was checked, for which candidate and environment, with what result and what limits, and who is responsible.\n\nA test of the source code at one point says nothing about a different package, unless reliable evidence connects the two.\n\nAn **advisory** is a published notice about a security problem. A list of advisories grows old. Measure its age and compare it with your limit, using a clock you can rely on.'],
    ['Make a bounded release decision', 'There are different reasons to stop: a record is missing, belongs to another package, reports a failure or is too old. Name the reason, because each is fixed by a different person.\n\nSometimes a policy allows an exception. Then record who approved it, what could go wrong, what you do in the meantime and when it ends. The person who approves should not be the person who asks.\n\nDecide beforehand how you would stop the release or go back to the old version without losing data.'],
  ],
  lab: 'release-review',
  labPrompt: 'All four records of the first packet fit the candidate. Choose the stale advisories, then the missing deployment check, then the mixed digests. Each time, find the piece that does not fit and the person who can fix it.',
  labModelNote: 'The records are invented. A verifier has already checked builder and source for the provenance record. Advisories may be at most 86,400 seconds old, including exactly that age.',
  examples: [{ title: 'A small reproducible gate', text: 'All four required results say “pass”, but the deployed check names an older artifact. Match candidates first, then confirm environment and result. Hold this release and ask the runtime owner for observations on the proper artifact in the intended environment.' }],
  practice: ['A dependency scan covers the correct image but uses a snapshot 90,000 seconds old. The policy limit is 86,400 seconds. What exactly holds the release?', 'The snapshot is 3,600 seconds over the illustrative freshness limit. Refresh through the approved transfer path, rerun the scan against the same candidate and bind the new result to that candidate.'],
  check: ['A scan is current and all local checks pass. Which record supports runtime segmentation?', ['A deployed allow-and-deny check for the intended environment and candidate.', 'A clean source scan performed on the preceding release.', 'A signed list of component names for the candidate.'], 0, 'Segmentation is a deployed property. These observations must identify the target environment and artifact.'],
  sources: [ssdfSource('PO.4 and PS.2–PS.3'), primary.provenance, primary.inventory, asvsSource('configuration')],
});
