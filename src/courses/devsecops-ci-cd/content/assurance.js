import { sources as s } from './sources.js';

export const supplyChain = [
  {
    id: 'defensive-checks',
    title: 'Read defensive scanner evidence',
    summary: 'Read what a security check examined and use its actual findings to make a release decision.',
    outcome: 'Distinguish a finding, a missing check and a policy decision for a candidate.',
    prerequisites: ['test-evidence', 'container-pipeline'],
    intuition: 'A rainfall reading arrives correctly in staging. The release dashboard also shows a green security job, yet its report contains an unresolved finding.',
    concepts: [
      { title: 'Ask what each check observes', text: 'Static application security testing (SAST) examines source or a built representation without exercising the running service. Dynamic application security testing (DAST) observes an authorised running test instance and covers only the paths and conditions exercised. Dependency scanning matches identified library versions against published advisories. Container scanning checks the delivered image contents, which can include operating system packages absent from the application lockfile. Secret detection checks changes for patterns that may represent committed credentials. Confirm and revoke an exposed credential according to the local procedure. In this course, all findings and reports are supplied fixtures.' },
      { title: 'Separate execution from findings', text: 'A scanner exit can indicate whether analysis completed. GitLab security scan jobs can complete successfully while reporting findings. A gate must check report presence, scope, candidate identity, freshness, status and policy. No reported finding gives only an observation within that scope. A failed job or a scanner that found no supported input provides incomplete evidence.' },
      { title: 'Document the disposition', text: 'A finding is a candidate issue to triage. Confirm evidence and applicability, assign an owner, prioritise by severity, exposure and impact, and verify the revised candidate. A moderate issue affecting a runtime component on an exposed ingest endpoint can need action before a severe finding confined to an unused, isolated build tool. Record the evidence for both priorities. A time-limited exception records the reason, approver, compensating control, expiry and affected digest. An expired or mismatched exception must be reviewed again.' },
    ],
    figureAfter: 'Separate execution from findings',
    examples: [{ title: 'Make a decision using supplied reports', text: 'Candidate B has a completed static report with zero findings for the expected languages, a completed dependency report with one applicable finding, and a missing dynamic report. The local policy requires current, complete reports and blocks that class of finding. Hold B for two reasons: incomplete dynamic evidence and an unresolved dependency decision. Attach each reason to the candidate ID and the owner who can resolve it.' }],
    questions: [
      { prompt: 'The scan job is green but the image report covers digest A while the deploy job selects B. What is the release decision?', answer: 'Hold B until its image report is available and evaluated. A successful analysis of A does not support a claim about B.' },
      { prompt: 'An approved exception for candidate B expired yesterday. The same finding is still present. What evidence is needed?', answer: 'Record the updated assessment and obtain a current authorised disposition under the local policy. Keep the prior exception as history, along with any verified remediation.' },
    ],
    takeaways: 'Record check execution, coverage and policy disposition independently.',
    sources: [s.scans, s.ssdf, s.supply],
  },
  {
    id: 'software-inventory',
    title: 'Connect a software inventory to a release',
    summary: 'Connect packages and their versions to the exact released images that contain them.',
    outcome: 'Evaluate inventory coverage and trace a component advisory to an affected release set.',
    prerequisites: ['defensive-checks', 'release-artifacts'],
    intuition: 'An advisory names a package the station’s developers never installed directly. It arrived through a library used by the station encoder.',
    concepts: [
      { title: 'Record components and relationships', text: 'A software bill of materials (SBOM) is a structured inventory of software components and their relationships for a defined subject and scope. Include exact identities, versions, relationships, producer, generation time and the release identifier. A source inventory can omit base image packages. A final-image inventory can omit build-only inputs. Retain scopes separately to answer delivery and build-environment questions.' },
      { title: 'Choose a format your receiver can read', text: 'System Package Data Exchange (SPDX) and CycloneDX are published standards for exchanging component and related supply-chain information. This course references SPDX 3.0.1 and CycloneDX 1.7. Confirm the profile, schema and version your tools exchange, then validate that the required identity and relationship fields survive. Advisory matching combines information from the inventory with a separately refreshed data source. The inventory remains useful when the advisory feed changes.' },
      { title: 'Preserve uncertainty and scope', text: 'Inventory creation can miss bundled libraries or unrecognised packages. Keep the input scope and tool version so investigators can reproduce likely omissions. Where component identities are ambiguous, verify package origin and exact version before deciding applicability. Tie the inventory to the tested artifact digest so readers can query deployed candidates after release.' },
    ],
    figureAfter: 'Record components and relationships',
    examples: [{ title: 'Reassess two synthetic station images', text: 'Digest A includes encoder-lib 2.3 from the approved mirror, indirectly through an adapter. Digest B contains encoder-lib 2.4. A new fixture advisory applies only to 2.3 in that namespace. Flag A for owner review and check which sites run A. Record B as outside this particular match, with the advisory dataset version and query time.' }],
    questions: [
      { prompt: 'The source lockfile inventory lists only application packages. What additional inventory supports an image decision?', answer: 'Capture an inventory from the final image, including the base operating-system packages and bundled runtime content. Link it to the image digest and preserve the scope of the source inventory too.' },
      { prompt: 'Can an SBOM from last month still support triage after an advisory update?', answer: 'Yes, if it describes the unchanged deployed digest and covers the component in question. Match that inventory against the refreshed advisory data and record any gaps.' },
    ],
    takeaways: 'Make each inventory answerable by subject, generation scope and relationships. Reassess it against new advisory data.',
    sources: [s.spdx, s.cdx, s.supply, s.scans],
  },
  {
    id: 'signing-and-provenance',
    minutes: 18,
    title: 'Verify trusted origin and build expectations',
    summary: 'Check who signed a build, which bytes the signature covers and whether the build process meets policy.',
    outcome: 'Explain why a signed candidate may still be inadmissible.',
    prerequisites: ['software-inventory', 'environment-promotion'],
    intuition: 'The registry delivers a signed image. Its provenance names an engineering test builder, while station production requires an approved release builder.',
    concepts: [
      { title: 'Distinguish identity, signature and claim', text: 'A digest identifies content. A digital signature authenticates a message relative to a trusted key or identity and detects alteration of that message. An attestation is a structured claim about a subject such as an artifact. Build provenance is an attestation describing how a specific output was produced, for example its source, builder and build parameters. Signing an image digest and signing a provenance envelope can be separate operations with distinct authorised identities.' },
      { title: 'Verify the provenance as a consumer', text: 'Supply-chain Levels for Software Artifacts (SLSA) v1.2 describes how to verify the signed provenance envelope, the record that wraps the claim and its signature. The predicate is the typed body of that claim. The workflow must match its subject digest to the candidate and evaluate the build predicate against expectations. Check the provenance predicateType. Evaluate the authenticated signer paired with the stated builder ID against the verifier’s trust policy and assurance level. Separate lists of recognised signers and builders cannot establish that this signer is trusted for this builder. Compare repository identity, expected revision where required, build type and parameters. Use the build platform’s actual assurance and verifier policy when interpreting a claimed level.' },
      { title: 'Decide whether policy permits this release', text: 'Admission is the decision to accept an artifact or deployment at a trust boundary. Station policy can require a recognised release builder, protected source ref, expected configuration, current scan results and matching inventory. If required evidence is missing or unverifiable, hold and report the specific failed condition. Verified origin complements tests, inventory and policy evaluation.' },
    ],
    figureAfter: 'Verify the provenance as a consumer',
    examples: [
      { title: 'Annotate one provenance record', text: [
        'This synthetic record is a shortened view of what a verifier reads after unpacking a signed provenance envelope. Candidate digest B is `sha256:b7e1...`, and the production policy comes from the station release procedure. Match each numbered note to a line.',
        `\`\`\`text
{
  "subject": [{ "digest": { "sha256": "b7e1..." } }],         // 1
  "predicateType": "https://slsa.dev/provenance/v1",           // 2
  "predicate": {
    "buildDefinition": {
      "externalParameters": { "ref": "refs/tags/v1.4.3" }       // 3
    },
    "runDetails": {
      "builder": { "id": "https://builder.example/preview" }   // 4
    }
  }
}
signature verified for signer: release-bot@municipal.example   // 5
\`\`\``,
        `| Note | Field | What it tells the verifier | Policy question |
| --- | --- | --- | --- |
| 1 | Subject digest | The bytes the claim covers | Does it equal the candidate digest B? |
| 2 | Predicate type | The kind of claim, here build provenance | Is this the type the policy expects? |
| 3 | Build parameters | The source ref the build ran from | Is the ref protected and expected for this release? |
| 4 | Builder ID | The system that says it produced the bytes | Is this builder allowed to produce production releases? |
| 5 | Signer | Who authenticated the whole record | Is this signer trusted for the builder named in note 4? |`,
      ].join('\n\n') },
      { title: 'Work through a hold decision', text: [
        'Check the five notes in order and stop at the first one that fails policy.',
        `| Note | Evidence | Result |
| --- | --- | --- |
| 1 | \`sha256:b7e1...\` equals candidate B | Pass |
| 2 | Provenance v1 type | Pass |
| 3 | Protected tag \`v1.4.3\` | Pass |
| 4 | Builder \`.../preview\`; production requires \`.../municipal-release\` | Fail |
| 5 | The signer is trusted for \`municipal-release\`, not for \`preview\` | Fail for this pairing |`,
        'The signature itself is valid, and the subject matches. Yet the failed check is the builder policy: this record says the engineering preview builder made B, and production accepts only the release builder. A valid signature establishes who made the claim and that it was not altered. It does not decide whether that claim is acceptable. Hold B and request evidence from an eligible release build. If that build emits different bytes, treat them as a new candidate.',
      ].join('\n\n') },
    ],
    questions: [
      { prompt: 'Trusted provenance names digest A, but the candidate hashes to digest B. The source commit agrees. What should admission do?', answer: 'Hold B. The statement belongs to A. Require valid, trusted provenance bound to the actual B bytes and evaluate the build expectations for B.' },
      { prompt: 'What claim can a signed software bill of materials make about its subject digest?', answer: 'It records the components within its declared inventory scope. Verify the signature, subject and applicable policy before relying on that claim.' },
      { prompt: 'What claim can signed build provenance make about its subject digest?', answer: 'It records how the artifact was produced, including applicable source and builder evidence. Verify the signature, subject and applicable policy before relying on that claim.' },
    ],
    takeaways: 'Verify who made the claim, which bytes it covers and whether those authenticated facts satisfy policy.',
    sources: [s.slsa, s.oci, s.supply],
  },
];

export const operations = [
  {
    id: 'restricted-delivery',
    title: 'Deliver with restricted network access',
    summary: 'Prepare approved build inputs and usable security evidence for a site with no public network access.',
    outcome: 'Specify the dependency, runner, trust and currency checks needed on a disconnected delivery path.',
    prerequisites: ['build-inputs', 'configuration-and-secrets', 'signing-and-provenance'],
    intuition: 'A municipal facility can reach an internal package and image registry, but its runners cannot reach public registries or advisory services.',
    concepts: [
      { title: 'Inventory everything the jobs need', text: 'On-premises describes where a service is hosted. Restricted egress limits outbound connections. An air gap physically separates networks. For each job, map access to source, package and base-image mirrors, toolchains, runner and analyzer images, artifact storage, trust services and advisory data. Separate build and deploy runners by trust and privileges. Use local time, naming and trust anchors where required and check certificate validity over the expected disconnected period.' },
      { title: 'Transfer by policy with a verifiable manifest', text: 'Acquire approved inputs on the connected side. Record source, identities, digests, scan metadata and authorising review in a transfer manifest. Use the organisation’s approved transfer channel. Validate receipt against that manifest, verify signatures and trust policy offline, and load verified content into a versioned mirror snapshot. Preserve rejection evidence and keep the previous known-good snapshot available. Cache contents remain disposable and cannot authorise an input.' },
      { title: 'Treat freshness as an independent constraint', text: 'An available scanner image and an available advisory database are independent inputs. Record dataset ID, publication and import times, and bind the dataset actually consumed to the candidate digest and scan in a trusted run record. For the GitLab 19.6 Self-Managed Ultimate example, the SBOM-based dependency-scanning path uses the Package Metadata Database. The 19.6 default uses v2 advisory data and v3 requires the sync_v3_advisories feature flag. Verify the installed version and flag, the expected import format and the snapshot the scan actually queried. Define a maximum acceptable age and escalation process. Carry verification roots and any evidence required by the selected signature scheme, such as trusted timestamps or bundled verification material where supported. Verify that the release policy can be evaluated with the available trust material before scheduling a transfer.' },
    ],
    figureAfter: 'Transfer by policy with a verifiable manifest',
    examples: [{ title: 'Hold a fresh build with stale evidence', text: 'The verified mirror contains the exact locked dependencies and base digest. The tool completes its check using an advisory snapshot nine days old. The synthetic station policy permits at most seven days. Keep the build artifact identified and hold promotion pending a compliant dataset and updated report for that digest. Importing a new analyzer alone leaves dataset age unchanged.' }],
    lab: 'dependency',
    labOptions: { initialAge: 3 },
    labPrompt: 'Change advisory age from 3 to 9 days without touching the mirror. Then make the mirror incomplete and compare the new hold reason.',
    labModelNote: 'The offline scenario represents advisory intake separately from package verification. Its currency limit is a local exercise policy.',
    questions: [
      { prompt: 'A local package resolver and registry work, but the runner reports it cannot obtain an analyzer image. Which inventory boundary would you inspect?', answer: 'Check the approved analyzer image digest and local registry location separately from application packages. Check runner eligibility, local name resolution and the runner’s trust for that registry.' },
      { prompt: 'A verified transfer manifest is available but the corresponding trust roots have expired for the intended policy. Can the release proceed?', answer: 'Hold signing or admission verification until authorised trust material and required time evidence can be validated. A matching file digest establishes content identity under the manifest, while the release requires authenticated origin too.' },
    ],
    takeaways: 'Record exact inputs, approved transfer, verifiable trust and evidence age. Test the cold path with the network limits in force.',
    sources: [s.offline, s.packageMetadata, s.runners, s.cache, s.slsa, s.supply],
  },
  {
    id: 'release-observability',
    title: 'Locate failure from pipeline to ingest',
    summary: 'Link a running version to its release records and use the first failed step to narrow the cause of stale data.',
    outcome: 'Identify a failure from correlated release, deployment and station observations and state how to confirm recovery.',
    prerequisites: ['deployment-recovery', 'restricted-delivery'],
    intuition: 'The station’s local process says it is healthy. The dashboard shows data 240 s old. The last approved release and the observed runtime version may differ.',
    concepts: [
      { title: 'Instrument the boundaries users depend on', text: 'Observability is the ability to infer system behaviour from emitted signals. Metrics summarise quantities such as age of the newest accepted observation. Logs record discrete events and context. Traces tie spans of one request across services. Align timestamps and attach safe identifiers such as release digest, environment and a fixture observation ID. Avoid collecting credential values or raw sensitive payloads.' },
      { title: 'Trace build, admission, runtime and user outcome', text: 'Start with a user-facing symptom such as no recent accepted observation. Check which candidate was built, which digest was admitted, which is running, and whether that version can reach ingest and produce an accepted record. A rejected candidate does not explain a runtime error in an older version by itself. Correlate the relevant time and identity before attributing cause.' },
      { title: 'Define recovery evidence before an incident', text: 'Use a synthetic check that submits a timestamped observation and confirms its durable appearance at ingest. Define the time window, clock assumptions and acceptable backlog catch-up. A return to a healthy process status can precede record processing. After mitigation, confirm that the last acknowledged sequence appears once and that new observations arrive within their freshness objective.' },
    ],
    figureAfter: 'Trace build, admission, runtime and user outcome',
    examples: [{ title: 'Localise by record and time', text: 'At 08:04 UTC the newest accepted reading is from 08:00 UTC. The running digest matches the admission record, and the station logged observation 42 at 08:03 UTC without an ingest acknowledgement. Ingest has no corresponding record. The working hypothesis is a delivery path failure after local capture. Compare station send evidence, service reachability and ingest acceptance at the same time before changing a release.' }],
    lab: 'failure',
    labPrompt: 'Reveal the build, admission and runtime records in order. Compare the default stale observation with Case C and locate the first boundary with direct evidence.',
    labModelNote: 'The records contain one injected fault and known identifiers. Real symptoms can have multiple causes and absent records can limit what you can conclude.',
    questions: [
      { prompt: 'A build was held for a missing input, but the old version continues to submit fresh readings. Should the operator declare a production outage?', answer: 'No. The delivery attempt failed at input resolution while the existing service is still meeting the freshness observation. Keep the deployment failure distinct from production service health.' },
      { prompt: 'After restoring the previous image, the process starts and ingest still shows a three-minute backlog. What should you verify next?', answer: 'Verify that observations enter ingest in order or are safely deduplicated as designed, and measure how long new observations take to appear. Compare with the freshness target before closing the incident.' },
    ],
    takeaways: 'Follow identity and timestamps across boundaries. Use an observable user outcome to confirm recovery.',
    sources: [s.slo, s.cd, s.supply],
  },
  {
    id: 'delivery-metrics',
    title: 'Measure speed, instability and improvement',
    summary: 'Measure how quickly one service delivers changes, how often releases cause problems and how soon service returns.',
    outcome: 'Calculate throughput and instability measures with explicit event definitions and denominators.',
    prerequisites: ['pipeline-graphs', 'release-observability'],
    intuition: 'The station pipeline runs twice as often after a caching change. Operations asks whether changes reach production sooner and whether recovery got easier.',
    concepts: [
      { title: 'Use the current five delivery measures', text: 'The DevOps Research and Assessment (DORA) guide groups change lead time, deployment frequency and failed deployment recovery time under throughput. Lead time measures commit to production. Frequency counts production deployments per period or measures time between them. Failed deployment recovery time measures elapsed time to recover from a deployment that required immediate intervention. Under instability, change fail rate measures the share of production deployments requiring immediate intervention. Deployment rework rate measures the share of unplanned deployments responding to a production incident.' },
      { title: 'Define a service, window and event ledger', text: String.raw`For one service, commit and production timestamps give $L=t_\mathrm{prod}-t_\mathrm{commit}$ for one change, in the same time unit as $t_\mathrm{prod}$ and $t_\mathrm{commit}$. For a window $W$ in days, with $N$ production deployments, frequency is $F=N/W$ in deployments per day. Fail fraction is $C=N_\mathrm{fail}/N$ and rework fraction is $R=N_\mathrm{rework}/N$, where each numerator counts deployments of the specified classification. Both ratios are dimensionless and undefined for $N=0$. A failure event and its remedial deployment are distinct events in the ledger. Document how you attribute failures and handle open recoveries and changes spanning windows.` },
      { title: 'Improve the measured bottleneck', text: 'Separate wait for a runner, computation and transfer, review wait, and production scheduling. Compare changes within one service over comparable windows. A cache can cut build time without changing lead time if releases queue for approval. Optimise independent work with explicit prerequisites, safe cache reuse, parallel test groups, better runner placement and cancellation of obsolete pre-release jobs. Preserve evidence and control semantics, then measure end-to-end impact and instability.' },
    ],
    figureAfter: 'Improve the measured bottleneck',
    examples: [{ title: 'Calculate five measures from a station ledger', text: 'In a 14-day window there were 20 production deployments, including three requiring immediate intervention and two incident-driven unplanned deployments. Frequency is 20/14 = 1.43 deployments/day. Change fail rate is 3/20 = 15%, and deployment rework rate is 2/20 = 10%. Example commit-to-production intervals of 40, 60 and 80 min give a 60 min median for those three changes. Three recovered failed deployments took 12, 20 and 50 min from failure to verified recovery under this ledger’s timestamp convention, giving a 20 min median. Record the sample counts alongside both medians.' }],
    lab: 'pipeline',
    labOptions: { initialMode: 'dag' },
    labPrompt: 'Switch from two runners to one and then three. Compare elapsed time with the critical-path bound and decide where an extra runner stops helping with the dispatch order shown. Starting integration at minute 4 and unit at minute 8 reaches the 14 min bound with two runners, so a different order can also reduce elapsed time.',
    labModelNote: 'The lab measures pipeline runtime after its trigger. Delivery lead time spans commit to production and includes waiting outside the model.',
    questions: [
      { prompt: 'A service makes zero deployments over seven days. What is its daily deployment frequency for that window?', answer: 'Frequency is 0/7 = 0 deployments per day.' },
      { prompt: 'A service makes zero deployments over seven days. What change failure rate can be computed for that window?', answer: 'The rate is undefined because it divides failed changes by deployments, and there were no deployments. Report the zero deployment count alongside the undefined rate.' },
      { prompt: 'A cache saves 3 min on build, but median lead time stays at 90 min and approval wait remains 70 min. What would you investigate?', answer: 'Inspect the approval queue before spending more effort on build time. Measure comparable changes, preserve required review and examine whether batching or uncertain evidence causes the wait.' },
    ],
    takeaways: 'Separate pipeline speed from production delivery. Pair time and frequency with instability and a defined population.',
    sources: [s.metrics, s.cd, s.cache, s.yaml],
  },
  {
    id: 'release-evidence',
    title: 'Reconstruct a defensible release decision',
    summary: 'Connect the approval for one release to the build, the checks it passed and the policy in force at the time.',
    outcome: 'Assemble an auditable release record with decision, ownership, scope and retention.',
    prerequisites: ['signing-and-provenance', 'delivery-metrics'],
    intuition: 'A reviewer asks why station candidate B entered production on Thursday. The pipeline page is green today, but its job artifacts expired.',
    concepts: [
      { title: 'Start with the control and its evidence', text: 'A control is a defined safeguard or requirement. Evidence is an observable record that supports a specific claim about that control. For “every production candidate is reviewed and verified”, preserve the reviewed commit, build identity and tested digest, reports and their policy evaluation, authorising approval and observed deployed identifier. Record who generated the evidence, which policy version they evaluated, when the decision occurred and which environment it covered.' },
      { title: 'Retain evidence beyond a job log', text: 'Define retention and readers for release records, inventories, attestations and test results. Use controlled access, integrity checks and trustworthy timestamps. Separate duties for changing code, approving high-impact releases and recording decisions where the policy requires it. An exception record must state scope, expiry, ownership and follow-up. Capture incomplete results and rejected candidates when needed to show the control actually operated.' },
      { title: 'Trace practice to scope', text: 'The NIST Secure Software Development Framework (SSDF) version 1.1 groups practices to integrate into the lifecycle. A release record can support a claim about release integrity or response to a finding. A single example covers the listed candidate, controls and time. Broader assurance requires supporting records across the applicable scope and an assessment against the actual obligations.' },
    ],
    figureAfter: 'Start with the control and its evidence',
    examples: [{ title: 'Write a minimal decision record', text: 'For production release B, record commit C, pipeline 217, build provenance with subject B, inventory and scanner report for B using the stated advisory data date, and an approval for B under policy revision 4. Add staging record 35, production observed digest B and a fresh ingest confirmation. Keep the recovery record and denote where the superseded digest is retained. The provenance and digest can support SSDF PS.2, provision of a release integrity mechanism, when verifiers have the required trust material. The retained release record and referenced files support PS.3, archiving and protecting releases. A reviewer can trace the approval through to what ran and the limited outcome checked.' }],
    questions: [
      { prompt: 'The approval record lists version 1.5.0, but that label points to a different digest now. What would make the original decision defensible?', answer: 'Recover trusted contemporaneous evidence that binds the approval and the deployed output to the exact digest. Without that link, classify the record as incomplete and bind future approvals to immutable identity.' },
      { prompt: 'Does one verified release establish the control operated for every release in a quarter?', answer: 'The sample supports a claim for that release. Establish the quarter’s population, review evidence across that scope using the applicable assessment approach, and report gaps or exceptions.' },
    ],
    takeaways: 'A release record should answer what ran, why it was allowed, who decided and how the result was checked.',
    sources: [s.ssdf, s.supply, s.slsa, s.artifacts],
  },
];
