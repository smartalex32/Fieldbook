import { sources as s } from './sources.js';

export const releaseMechanics = [
  {
    id: 'release-artifacts',
    title: 'Publish a version that can be identified',
    summary: 'Distinguish code identity, a version label and the bytes a release contains.',
    outcome: 'Design a release record linking source, tested bytes and durable storage.',
    prerequisites: ['test-evidence'],
    intuition: 'Two downloads both say version 1.4.2, but they came from different builds. A fingerprint of the file’s bytes lets you name which one actually passed the station test.',
    concepts: [
      { title: 'Name the interface and identify the bytes', text: 'A release version communicates intent. Semantic Versioning uses major, minor and patch numbers for a declared public interface, with breaking changes, backward-compatible features and backward-compatible fixes respectively once that interface is stable. A content digest is a hash of bytes, used to identify the exact object. The commit identifies source, and the digest identifies build output. Source, build tools and inputs jointly determine the output.' },
      { title: 'Publish through a durable handoff', text: 'A build job produces a candidate. Test jobs record results against it. An authorised publisher writes that same candidate to the release registry and records its digest and human-readable version. Job artifacts may expire and caches may be evicted. Set release and evidence retention to cover rollback and review windows and prevent reuse of a version for different bytes. Protect the registry write authority separately from ordinary branch jobs.' },
      { title: 'Trace the candidate backwards', text: 'A release record names the digest, build run, commit, dependency resolution, toolchain, test results and time. Two builds from the same commit can differ because of hidden inputs or variations. When bytes differ, create a new candidate with its own evidence. When a repeat build produces the same digest, the byte identity agrees, but the second run still has a distinct build history.' },
    ],
    figureAfter: 'Publish through a durable handoff',
    examples: [{ title: 'Choose the release version and reference', text: 'The stable 1.4.2 interface accepts UTC timestamps and water level in metres. Correcting a rounding bug while preserving the public contract can be 1.4.3. Adding a backward-compatible optional weather field can be 1.5.0. Removing the timestamp is a breaking change and calls for a major increment. In every case record the full digest in the release record even if the dashboard displays only the version.' }],
    questions: [
      { prompt: 'Two runs use commit C and version 1.4.3. They produce digests A and B. Tests covered A. Which candidate can be promoted on that evidence?', answer: 'A. Pin the production reference to A and use the test evidence tied to A. Investigate the difference before considering B.' },
      { prompt: 'A release must remain deployable for six months, but its job artifact expires tomorrow. What should move?', answer: 'Publish the tested bytes and their digest to a registry with appropriate retention, and store the linked release evidence for the required review period. Preserve report access separately when it contains sensitive details.' },
    ],
    takeaways: 'A version describes compatibility intent. A digest identifies bytes. Preserve the relationship between the two.',
    sources: [s.semver, s.artifacts, s.oci, s.supply],
  },
  {
    id: 'container-pipeline',
    minutes: 18,
    title: 'Test the container image you publish',
    summary: 'Build the image for the station’s hardware and verify the image you are going to publish.',
    outcome: 'Specify an image pipeline whose runtime tests and deployment reference the same digest.',
    prerequisites: ['release-artifacts'],
    intuition: 'The station runs on a small edge computer. Tests passed on a desktop, but the published image has no compatible executable for the station.',
    concepts: [
      { title: 'Separate build tools from runtime contents', text: 'A container image packages an application and its filesystem for a compatible runtime. A container is a running instance of an image. The base image is an input that supplies initial layers. The build context is the file set available to the image build. In a multi-stage image build, one stage can compile or install and a later stage can copy only runtime outputs. A smaller final image reduces the installed component set and still requires runtime tests.' },
      { title: 'Use image identity and platform explicitly', text: 'A registry tag is a human-readable pointer and can move unless policy makes it immutable. A registry digest identifies an image manifest or, for a multi-platform publication, an index pointing to manifests. Pin the intended base input by digest and record the target platform and selected manifest alongside the published digest. Test representative builds for each supported platform. Review new base versions through the same change process.' },
      { title: 'Carry the same candidate between jobs', text: 'An authorised build job publishes a candidate to a restricted registry namespace and records its digest. Later jobs pull and evaluate that digest, including its actual startup and record path. A release publisher preserves the same image identity in the approved release registry or channel. Validate a destination copy by digest, particularly when copying between registries. A rebuild for another architecture is a separate target output with its own evidence.' },
    ],
    figureAfter: 'Use image identity and platform explicitly',
    examples: [
      { title: 'Follow one commit to an image and two platform variants', text: [
        'Start with the words, then place each one on a single build. Optional refreshers: [Build recipes, caching and stages](#course/containerization/build-an-image) shows how a build recipe and context produce an image, and [Registries, digests and platforms](#course/containerization/registry-and-platforms) shows tags, digests and platform variants.',
        `\`\`\`text
commit 9f3c2a1
   |  build context: Dockerfile, src/, lockfile
   v
 build for two platforms
   |--> linux/amd64 image  digest sha256:a1...
   |--> linux/arm64 image  digest sha256:b2...
   v
 image index (lists both)   digest sha256:c3...
   ^
   | tag station:1.4.3 (a movable label)
   |
 artifact: image-digest.txt -> sha256:c3... + the platform digests tested
\`\`\``,
        `| Label | In this build | Can it move? | What identifies it |
| --- | --- | --- | --- |
| Source | Commit 9f3c2a1 | No | The commit ID |
| Build context | The files sent to the build, here the recipe, \`src/\` and the lockfile | Yes, if files are added or edited | A recorded list or hash of those files, kept with the build run |
| Platform variant | One image for amd64 and one for arm64 | No, once published | Its own digest, such as \`sha256:b2...\` |
| Image index | A list that points to both variants | No, once published | Digest \`sha256:c3...\` |
| Tag | \`station:1.4.3\` | Yes, a later publish can repoint it | Nothing stable, so name it only as a convenience |
| Artifact | \`image-digest.txt\`, a job output | Expires with job retention | The digest it contains |`,
        'The desktop test ran the amd64 variant, so its pass says nothing about \`sha256:b2...\`, the one the arm64 station will pull. A trustworthy record names the index digest for publication and the digest of each platform variant that a job actually ran. Digests above are abbreviated for readability, and real ones are 64 hexadecimal characters.',
      ].join('\n\n') },
      { title: 'Extend the job graph for an image', text: 'Now place the labels in the pipeline. Use `image_build` to consume the build context, which here includes the build output, and write a one-line image digest record. In `image_test` declare `needs: [{ job: image_build, artifacts: true }]` and run the fixture against the image named by that record, once for each supported platform variant when runners are available. In `image_publish` require both `image_build` and `image_test`, download the digest record, and publish by digest, not by tag. Each job reads or writes the same labels as the trace above: `image_build` produces the variants and index digest, `image_test` consumes a variant digest from the artifact, and `image_publish` points the tag at the tested index digest. This graph is a design worksheet. It assumes an approved builder, registry and isolated runtime. Use the earlier CSV artifact if those services are unavailable.' },
    ],
    questions: [
      { prompt: 'Staging pulled a moving tag yesterday. Production will pull that tag tomorrow. What reference fixes the evidence gap?', answer: 'Record the digest staging actually pulled and promote that digest. For a multi-platform image, verify the selected manifest and tests for the target platform as well.' },
      { prompt: 'A build stage contains a compiler and a runtime library. The final stage copies only the executable, which loads that library dynamically. What evidence is missing?', answer: 'Run the exact final image on the target architecture and exercise startup and the record path. Verify that the needed runtime library is present. Tests on the compiler image do not cover the final filesystem.' },
    ],
    takeaways: 'Treat the final image and target platform as part of the tested claim.',
    sources: [s.docker, s.oci, s.yaml],
  },
  {
    id: 'environment-promotion',
    title: 'Promote the tested candidate',
    summary: 'Carry one identified build through staging and a production decision.',
    outcome: 'Design a production gate that binds approval and evidence to a tested release.',
    prerequisites: ['continuous-practices', 'container-pipeline'],
    intuition: 'The station update passed in staging. The production script builds a fresh image with a different base. Carry the exact build that passed the test forward so the result still answers a question about the release.',
    concepts: [
      { title: 'Keep code identity stable across environments', text: 'Promotion advances a previously built and evaluated candidate to another environment or release channel. Configure staging and production for their own service addresses and capacity while keeping the candidate bytes fixed. Building again can change the produced bytes and their history. A candidate built anew goes through its own verification and promotion.' },
      { title: 'Make the approval mean something', text: 'A gate checks specified conditions for a decision. Record the digest, test scope, target environment, identity of the approver if applicable and the policy evaluated. A blocking manual job is a useful teaching mechanism. A real production authorization also needs controls on who can approve and deploy. GitLab protected-environment deployment approvals require Premium or Ultimate. Approval satisfies a control but the approved job still has to be started. A runner tag selects workers and does not authorise a deployment.' },
      { title: 'Serialize changes to a shared environment', text: 'Two pipelines can otherwise overlap changes to one environment or let an older candidate overwrite a newer one. GitLab `resource_group` can limit a named deployment resource to one job at a time. Serialization prevents overlap. An ordering or freshness check must still prevent obsolete release decisions, and a separate, authorised recovery procedure permits intentional downgrade.' },
    ],
    figureAfter: 'Keep code identity stable across environments',
    examples: [{ title: 'Add a production decision to the CSV pipeline', text: [
      'Keep the build, style and unit YAML from the build-inputs lesson, set `stages: [build, verify, staging, production]` and append these jobs. The two jobs only read and compare the CSV artifact. The named GitLab environments are teaching records and the local file checks represent staging evidence and simulated production admission.',
      `\`\`\`yaml
stage_station:
  stage: staging
  needs:
    - job: build_station
      artifacts: true
    - job: check_unit
      artifacts: false
    - job: check_style
      artifacts: false
  script:
    - cksum dist/observation.csv > staged.txt
  artifacts:
    paths: [staged.txt]
    expire_in: 1 day
  environment: teaching-staging
deploy_station:
  stage: production
  needs:
    - job: build_station
      artifacts: true
    - job: stage_station
      artifacts: true
  rules:
    - if: '$CI_PIPELINE_SOURCE == "push" && $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH'
      when: manual
      allow_failure: false
  resource_group: teaching-production
  environment: teaching-production
  script:
    - cksum dist/observation.csv > candidate.txt
    - cmp staged.txt candidate.txt
\`\`\``,
      'Expect a push pipeline on the default branch to wait for the manual job, while the merge request pipeline runs staging and has no production job. The short-lived artifacts suit this exercise. A real release would use a durable registry and a cryptographic content digest with authenticated evidence. The `cksum` teaching check is only for accidental mismatches. In the disposable exercise, replace the simulated production input CSV with a changed local fixture before calculating candidate.txt. The compare step should fail and the job must report failure. Restore the original inputs before continuing.',
    ].join('\n\n') }],
    questions: [
      { prompt: 'The approved staging digest is A and the production job resolves a tag to B. Both show version 1.5.0. What should the gate do?', answer: 'Hold the change. The approval covers A. Resolve the authorized artifact by its recorded digest, or evaluate B and obtain an approval bound to B.' },
      { prompt: 'Two production jobs serialize, but the older pipeline runs last. Which protection is still needed?', answer: 'Reject a stale deployment before it changes the target unless an approved recovery explicitly calls for that version. The resource lock provides exclusivity, while freshness enforces the permitted order.' },
    ],
    takeaways: 'Check identity and freshness at the point where production changes. Move the validated bytes through approval.',
    sources: [s.yaml, s.approvals, s.concurrency, s.artifacts, s.cd],
  },
];

export const deploymentControl = [
  {
    id: 'configuration-and-secrets',
    title: 'Separate infrastructure, configuration and credentials',
    summary: 'Review where the app will run, the settings it will receive and the permissions it will use.',
    outcome: 'Partition delivery inputs into reviewed infrastructure, runtime configuration and time-limited credentials.',
    prerequisites: ['environment-promotion'],
    intuition: 'The same image must send observations to different ingest services in staging and production. The station’s production credential must remain outside ordinary review jobs.',
    concepts: [
      { title: 'Declare what infrastructure should exist', text: 'Infrastructure as code (IaC) manages infrastructure through versioned definitions. A planning step compares the proposed configuration with known state and shows actions before applying them. A reviewed plan is a point-in-time proposal. If prerequisites or state change, re-plan and review before applying. Protect state and plan files because they can contain sensitive values.' },
      { title: 'Change environment settings independently', text: 'Application configuration supplies settings such as a service name or upload interval. Record the version of the configuration alongside the deployed image digest. Validate setting types and units before activation. Use separate environment scopes so staging changes cannot modify production. For encrypted service communication, the station must resolve a reachable endpoint and verify its identity using its configured trust roots.' },
      { title: 'Give each job only the authority it needs', text: 'A secret is sensitive information used to authenticate or protect data. Keep secret values in an approved secret store. A workload identity identifies a running job or service and can obtain a short-lived credential scoped to its role. Protect deploy jobs and runner access, limit lifetime and privileges, and keep sensitive values out of logs, caches and report artifacts. Masking can reduce accidental display. Access control and isolation govern who or what can read a value.' },
    ],
    figureAfter: 'Give each job only the authority it needs',
    examples: [{ title: 'Review three independent changes', text: 'An infrastructure plan proposes one replacement of a queue volume. A station configuration changes its upload interval from 60 s to 30 s. The service credential is held by a secret store. Review the volume’s data recovery plan, validate that clients can handle twice the regular request rate, and delegate only the access required to upload observations. The release record identifies the plan, configuration revision and identity policy.' }],
    questions: [
      { prompt: 'A reviewed plan now includes a volume replacement after the live state changed. What should the operator do?', answer: 'Refresh the plan, inspect the replacement’s data consequences and obtain approval for the updated plan under the local policy. Preserve the recovery evidence before applying.' },
      { prompt: 'Which job needs production write credentials, the merge request fixture check or the authorised production job?', answer: 'Only the authorised production job needs production write credentials. The fixture check can use test data under an isolated identity with no production authority.' },
    ],
    takeaways: 'Review infrastructure and application settings as changes with identities and effects. Bind credential access to the workload and environment.',
    sources: [s.iac, s.secrets, s.runners, s.ssdf],
  },
  {
    id: 'deployment-recovery',
    title: 'Choose a rollout that can recover',
    summary: 'Choose how fast to expose the new release and check whether the service and its saved data can both recover.',
    outcome: 'Decide whether to expand, pause or recover a rollout given an error rate and a compatibility constraint.',
    prerequisites: ['configuration-and-secrets', 'environment-promotion'],
    intuition: 'The new station service reads both observation formats but may start writing records the old service cannot read. Can the team still go back to the previous image?',
    concepts: [
      { title: 'Control how much traffic sees the change', text: 'A rolling deployment replaces instances gradually. A blue-green deployment keeps two environments and switches traffic between them. A canary deployment sends a small measured share of traffic to the candidate before expanding it. Observe both the candidate and the aggregate service at a meaningful sample size. A service-level indicator measures a useful service property, and a service-level objective sets its target over a stated interval.' },
      { title: 'Compare candidate and service health', text: String.raw`When each request goes to one version and both versions have fixed error fractions, the combined error fraction is

$$
e=(1-p)e_\mathrm{old}+p e_\mathrm{new}
$$

Here $p$ is the dimensionless canary traffic fraction, $e_\mathrm{old}$ and $e_\mathrm{new}$ are dimensionless error fractions for the old and new service, and $e$ is the dimensionless combined fraction. A small canary can leave the overall rate low while the candidate fails badly. A real rollout needs observation counts, traffic comparability and permission to hold when evidence is inconclusive.` },
      { title: 'Separate image recovery from state recovery', text: 'Rollback restores a known previous version or configuration. Persistent state survives application restart and image replacement. Older software can resume only if it can read and safely write the current state. Expand-and-contract migration adds compatible structures first, transitions readers and writers with checks, and removes old structures after the rollback window. When compatibility is lost, a verified forward correction or a tested data recovery process may be required. A restore point can discard newer writes, so reconcile acknowledged observations before declaring recovery.' },
    ],
    figureAfter: 'Separate image recovery from state recovery',
    examples: [{ title: 'Evaluate a 10% canary', text: 'With 0.5% errors on the old version and 8% on the candidate, routing 10% to the candidate gives 0.90 × 0.5% + 0.10 × 8% = 1.25% aggregate errors. The exercise allows at most 2% aggregate and 3% candidate errors. The candidate alone breaches policy. Stop widening exposure. If new writes remain readable by the old version, restore the previous image and verify ingest. If the schema became incompatible, use the approved state recovery or forward correction.' }],
    lab: 'deployment',
    labPrompt: 'At 10% candidate traffic, raise Candidate error rate to 8%. Request rollback, then switch to incompatible stored observations and compare the result.',
    labModelNote: 'The station exercise uses fixed rates and deterministic thresholds for a 2% service limit and 3% candidate limit. Operational policies need defensible windows and sample sizes.',
    questions: [
      { prompt: 'At 25% canary traffic, old and new error rates are 0.5% and 8%. Does the combined rate exceed 2%?', answer: 'Yes. The rate is 0.75 × 0.5% + 0.25 × 8% = 2.375%, about 2.38%. Both the aggregate and 3% candidate limit are breached.' },
      { prompt: 'The old program cannot read records written by the new program. Can an image-only rollback restore ingest safely?', answer: 'Hold image rollback. Preserve acknowledged observations and choose a tested forward correction or approved state recovery. Verify that all versions allowed to write keep the data contract.' },
    ],
    takeaways: 'Limit exposure, measure the candidate directly and verify the old version against the current state before rollback.',
    sources: [s.cd, s.slo, s.concurrency],
  },
  {
    id: 'gitops-reconciliation',
    title: 'Reconcile a reviewed desired state',
    summary: 'Follow how a controller brings a running service back to the reviewed configuration after a manual edit.',
    outcome: 'Explain how to roll back a GitOps-managed change without the controller restoring the bad version.',
    prerequisites: ['deployment-recovery'],
    intuition: 'An operator temporarily restores image A by hand. A minute later, an automated controller restores image B. Why?',
    concepts: [
      { title: 'Describe the intended system in a reviewable record', text: 'GitOps applies four principles described by OpenGitOps: describe desired state declaratively, keep it versioned and immutable, arrange for software agents to pull it automatically, and continuously reconcile. Desired state is what the approved configuration says should run. Observed state is what the controller finds running. A mismatch is called drift. Reconciliation is the controller’s repeated work of checking for drift and bringing the actual configuration back in line.' },
      { title: 'Move the production change into the desired state repository', text: 'A pipeline can publish a verified image and propose a change to the environment’s desired-state reference. Approval happens before the controller sees the new revision. The controller pulls the authorised desired state and applies it with environment-scoped authority. Watch its observed status and the service outcome. A merged desired-state change does not guarantee that the controller fetched it, applied it successfully or restored ingest.' },
      { title: 'Recover through the same control loop', text: 'A rollback can be a reviewed revert of the desired digest and configuration. Verify the target supports the current data before making that change. A documented emergency override may require pausing reconciliation, naming who owns the temporary state and subsequently restoring and verifying reconciliation with an approved desired-state revision.' },
    ],
    figureAfter: 'Move the production change into the desired state repository',
    examples: [{ title: 'Trace desired B versus observed A', text: 'The reviewed revision says B. A manual edit sets running image A. The controller observes drift and applies B again. When A is compatible with current data, the operator instead proposes an approved revert to A. Confirm the controller reports that revert revision and successful application, then confirm new station records at ingest.' }],
    questions: [
      { prompt: 'A change to desired image C was approved. The controller reports observed B and an error resolving C. What was delivered?', answer: 'The desired change was recorded, but C never became the observed runtime. Check the digest and registry availability and keep the deployment outcome pending until reconciliation and service checks confirm C.' },
      { prompt: 'Where should an emergency edit be recorded before normal reconciliation resumes?', answer: 'Document the temporary intervention and reconcile it with a reviewed desired-state revision. If it is an intentional rollback, preserve its approval and data compatibility evidence alongside the desired-state change.' },
    ],
    takeaways: 'Track desired revision, applied revision and service health as separate observations.',
    sources: [s.gitops, s.cd],
  },
];
