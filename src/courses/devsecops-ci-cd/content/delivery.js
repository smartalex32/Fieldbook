import { sources as s } from './sources.js';

export const releaseMechanics = [
  {
    id: 'release-artifacts',
    title: 'Publish a version that can be identified',
    summary: 'Distinguish code identity, a version label and the bytes a release contains.',
    outcome: 'Design a release record linking source, tested bytes and durable storage.',
    prerequisites: ['test-evidence'],
    intuition: 'You need another tin of the paint on your wall. The name on the tin is the same, but the colour is slightly different, because it comes from another batch. The name tells you what was meant. The batch number tells you what you really have. Software needs both as well: a version that people can read, and an exact identity for the file.',
    concepts: [
      { title: 'Name the interface and identify the bytes', text: 'A **version** tells people what to expect. **Semantic Versioning** gives each of its three numbers a meaning. In 1.4.2 the 1 is the major number, the 4 the minor number and the 2 the patch number. The numbers describe the public interface, which is what other programs rely on.\n\nA change that breaks something for others raises the major number. A new feature that breaks nothing raises the minor number. A repair raises the patch number. This holds from version 1.0.0 on, when the interface is declared stable.\n\nA **digest** is a fingerprint calculated from every byte of a file. Two different files practically never have the same one. The commit identifies the source text. The digest identifies the file that was built from it. The tools and the packages also affect that file.' },
      { title: 'Publish through a durable handoff', text: 'A build job makes a **candidate**, which is a version that might be released. The test jobs write down their results about it.\n\nThen somebody with the right to publish puts the same candidate into the release registry. The entry has its digest and a readable version.\n\nThe files of a job are deleted after a while, and a cache can lose its contents at any time. Decide how long you may need to go back to an old version or to answer questions about it, and keep the files at least that long.\n\nNever use one version number for two different files. Protect the right to write to the registry. Ordinary jobs do not need it.' },
      { title: 'Trace the candidate backwards', text: 'A release record names the digest, the build run, the commit, the packages, the tools, the test results and the time.\n\nTwo builds of one commit can give different files, for example because a tool wrote the time of day into them. Treat a different file as a new candidate. It needs its own tests.\n\nIf the second build gives the same digest, the files are the same. It is still a second run with its own history.' },
    ],
    conceptFigures: { 'Name the interface and identify the bytes': 'version-and-digest', 'Trace the candidate backwards': 'two-builds' },
    lab: 'keep-for-rollback',
    labPrompt: 'After 60 days the team wants version 1.4.3 back. The job’s copy was deleted long ago. Publish the version to the registry and look again. Then make the registry keep files for a shorter time than you need.',
    labModelNote: 'The periods are examples. Choose real ones from the time in which you may have to go back or answer questions.',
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
    intuition: 'You try a kettle in the shop and it works. At home, in another country, the plug does not fit the wall. The kettle is fine, and the test was honest, but it was done with a different socket. A program that ran well on a desktop computer can fail in the same way on the small computer of the station.',
    concepts: [
      { title: 'Separate build tools from runtime contents', text: 'A **container image** is a package with a program and all the files it needs. A **container** is such an image while it runs.\n\nMost images start from a **base image**, which already contains the basic system. The **build context** is the set of files that you hand to the build.\n\nA **multi-stage build** uses more than one step. The first step has the compiler and other tools. The last step copies only the finished program and what it needs to run. The result is smaller and contains fewer parts that could have a security problem.\n\nTest the last one. If a needed file was not copied, only the final image will show it.' },
      { title: 'Use image identity and platform explicitly', text: 'A **registry** stores images. A **tag** such as `station:1.4.3` is a readable name for one of them. It can be moved to another image later, unless the registry forbids it. A digest cannot be moved, because it is calculated from the contents.\n\nDifferent kinds of processor need different programs. Two common kinds are called amd64 and arm64. One published name can therefore stand for a list, the **image index**, that has one entry for each kind. An entry points to an **image manifest**, which describes one image.\n\nWrite down the digest of the base image you start from, the digest you publish, and the digest of the image that the station will really use. Test each kind that you support. Bring in a new base image through the same review as any other change.' },
      { title: 'Carry the same candidate between jobs', text: 'The build job puts the candidate in a restricted part of the registry and writes down its digest. The next jobs fetch exactly this digest. They start it and send a reading through it.\n\nThe publishing job then releases the image with the same digest. When you copy it to another registry, compare the digest there again.\n\nAn image that is built later for another kind of processor is a different file. It needs its own tests.' },
    ],
    conceptFigures: { 'Separate build tools from runtime contents': 'two-stage-image', 'Carry the same candidate between jobs': 'same-digest-jobs' },
    lab: 'image-platform',
    labPrompt: 'The station asks for the tag and gets an image that nobody has tested on its kind of computer. Test the arm64 image. Then let somebody move the tag, and compare asking by tag with asking by digest.',
    labModelNote: 'The digests are shortened examples. The index and its two images are the ones from the worked example.',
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
    intuition: 'A tailor fits a suit on you and it is perfect. Then a new suit is sewn from the same pattern, with cloth from another roll, and that one is delivered. It may be fine, but nobody has tried it on. The suit that was tested should be the suit that arrives.',
    concepts: [
      { title: 'Keep code identity stable across environments', text: '**Promotion** moves a version that is already built and tested to the next environment, for example from staging to production.\n\nStaging and production need different settings, such as the address of the service. Change those settings, and leave the program itself alone.\n\nIf you build again for production, the new file may be different, and its history certainly is. It then has to go through its own tests and its own promotion.' },
      { title: 'Make the approval mean something', text: 'A **gate** checks conditions before a decision. Write down the digest, what was tested, the environment, who approved and which version of the rules was used.\n\nIn our exercise a job that has to be started by hand plays the part of the gate. In real use you also have to control who may approve and who may start the job. GitLab offers approvals for protected environments in its Premium and Ultimate editions. An approval there does not start the job. Somebody still has to do that.\n\nA runner tag only chooses the computer for a job. It gives nobody permission to install something.' },
      { title: 'Serialize changes to a shared environment', text: 'Two pipelines may want to change production at the same time. In GitLab a `resource_group` allows only one job at a time for a named target. The others wait.\n\nThis prevents an overlap. It does not prevent the wrong order. An older pipeline that waited a long time for its approval can come last and put an older version over a newer one.\n\nSo add a second rule that refuses a version older than the one that is running. Going back on purpose is still possible, with a separate recovery procedure and its own approval.' },
    ],
    conceptFigures: { 'Make the approval mean something': 'approval-names-digest', 'Serialize changes to a shared environment': 'one-at-a-time' },
    lab: 'deploy-queue',
    labPrompt: 'Pipeline 41 is older but waits longer for its approval, so both installations overlap. Turn on One at a time. The overlap is gone, but look at which version is left at the end. Then turn on Refuse older releases.',
    labModelNote: 'Each installation takes 6 minutes. Pipeline 42 starts at minute 10.',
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
    intuition: 'A hotel gives you a key card. It opens your room and no other, and it stops working on the day you leave. If you lose it, the damage is small. Imagine instead that every guest got a copy of the master key. A pipeline should hand out key cards.',
    concepts: [
      { title: 'Declare what infrastructure should exist', text: '**Infrastructure** means the computers, networks and storage that the software runs on. With **infrastructure as code** (IaC) you describe them in files that are kept and reviewed like source code.\n\nA tool compares the files with what exists and shows a **plan**: what it would add, change or remove. A person reads the plan before it is carried out.\n\nThe plan is true only for the moment when it was made. If something has changed since, make a new plan and review that one.\n\nThe plan and the tool’s own record of what exists can contain secret values, so protect both.' },
      { title: 'Change environment settings independently', text: '**Configuration** means the settings that the program reads when it starts, such as the address of a service or how often it sends a reading.\n\nWrite down which version of the settings was used with which image. Check the type and the unit of each value before it is used. A 60 can mean seconds or minutes.\n\nKeep the settings of staging and production apart, so that a change for a trial cannot reach the real service.\n\nIf the connection is encrypted, the station must find the address of the service and check who is answering. For that it needs a list of the authorities it trusts, its **trust roots**.' },
      { title: 'Give each job only the authority it needs', text: 'A **secret** is a value that gives access or protects data, such as a password or a key. A **credential** is what somebody shows to prove who they are. Keep such values in a **secret store**, a service made for this purpose.\n\nA running job can have an identity of its own, called a **workload identity**. With it the job asks for a credential that works for a short time and only for its own task.\n\nProtect the jobs that install software and the runners they use. Keep secrets out of logs, caches and reports.\n\nMany tools hide a known secret in the log with stars. That helps against accidents. It does not decide who can read the value.' },
    ],
    conceptFigures: { 'Declare what infrastructure should exist': 'plan-page', 'Change environment settings independently': 'settings-change' },
    lab: 'credential-lifetime',
    labPrompt: 'The production job needs its credential for 8 minutes. Somebody copies it in minute 5. Make the credential live longer and watch the time in which the copy works. Then make it too short for the job.',
    labModelNote: 'One job and one copied credential. The short credential is made when the job starts. A fixed password works until somebody changes it.',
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
    intuition: 'A restaurant offers a new soup to one table first. If the guests dislike it, all the others still get the old soup, and little is lost. But suppose the cook has already poured the new soup into the old pot. Now going back is no longer a matter of changing the menu. New software can change the stored data in the same way.',
    concepts: [
      { title: 'Control how much traffic sees the change', text: 'There are three common ways to bring in a new version. A **rolling deployment** replaces the running copies one after the other. A **blue-green deployment** prepares a second complete set and then sends all requests there at once. A **canary deployment** sends a small share of the requests to the new version first. The name comes from the birds that warned miners of bad air.\n\nMeasure the new version alone and the service as a whole. Wait until you have seen enough requests.\n\nA **service-level indicator** is such a measurement, for example the share of requests that fail. A **service-level objective** is the target for it, for example at most 2% over one hour.' },
      { title: 'Compare candidate and service health', text: String.raw`Each request goes to one of the two versions. If each version has a fixed share of errors, the share for all requests together is

$$
e=(1-p)e_\mathrm{old}+p e_\mathrm{new}
$$

Here $p$ is the share of the requests that go to the new version. The shares of errors are $e_\mathrm{old}$ for the old version and $e_\mathrm{new}$ for the new one. The result $e$ is the share of errors for the whole service. All four are numbers from 0 to 1 without a unit.

If only a few requests go to the new version, it can fail badly while the total still looks good. So look at both. In a real rollout, also check how many requests you have counted and whether both versions get the same kind of requests. If the picture is not clear, stop and wait.` },
      { title: 'Separate image recovery from state recovery', text: 'A **rollback** puts an earlier version back. That changes the program. It does not change the data that was stored in the meantime. Such data is called **persistent state**.\n\nThe old version can take over only if it can read and safely write the data as it is now.\n\nYou can prepare for this with an **expand-and-contract** change. First add the new form beside the old one. Then move the readers and the writers over, with checks. Remove the old form only when you will no longer need to go back.\n\nIf the old version can no longer read the data, there are two ways left: repair the new version, or restore the data with a tested procedure. A saved copy lacks everything that was written after it. Compare it with the readings that ingest has confirmed before you say that the service is restored.' },
    ],
    conceptFigures: { 'Control how much traffic sees the change': 'three-rollouts', 'Compare candidate and service health': 'mixed-rate' },
    figureAfter: 'Separate image recovery from state recovery',
    examples: [{ title: 'Evaluate a 10% canary', text: 'With 0.5% errors on the old version and 8% on the candidate, routing 10% to the candidate gives 0.90 × 0.5% + 0.10 × 8% = 1.25% aggregate errors. The exercise allows at most 2% aggregate and 3% candidate errors. The candidate alone breaches policy. Stop widening exposure. If new writes remain readable by the old version, restore the previous image and verify ingest. If the schema became incompatible, use the approved state recovery or forward correction.' }],
    lab: 'deployment',
    labPrompt: 'One request in ten goes to the new version. Raise its error rate to 8% and compare the two limits. Then ask for a rollback, once with stored data that the old version can read and once with data that it cannot.',
    labModelNote: 'The error rates are fixed, and the old version fails in 0.5% of requests. Real rollouts need enough requests before a rate means anything.',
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
    intuition: 'The thermostat in a room is set to 20 degrees. You open the window and the room gets colder, and the heating brings it back to 20. If you want 18 degrees, opening the window is no use. You have to change the setting. Some software installations are run by such a thermostat.',
    concepts: [
      { title: 'Describe the intended system in a reviewable record', text: '**GitOps** is a way to run software from a written record. The OpenGitOps project names four principles. The record says what should run. Its versions are kept and never changed afterwards. A program fetches the record by itself. And this program keeps comparing and correcting.\n\nWhat the approved record says is the **desired state**. What is really running is the **observed state**. A difference between them is called **drift**. The program that finds the drift and removes it is the **controller**. Its repeated work is called **reconciliation**.' },
      { title: 'Move the production change into the desired state repository', text: 'The pipeline publishes a tested image. Then it proposes a change to the record: production should run this digest. People review and approve the change.\n\nOnly then does the controller see it. It fetches the approved record and makes the change with rights for this environment only.\n\nThree things are now separate, and each can go wrong. The change is in the record. The controller has carried it out. The service works. Check all three. An approved change does not prove that ingest is receiving readings again.' },
      { title: 'Recover through the same control loop', text: 'To go back, change the record back to the earlier digest and settings, with a review. First check that this version can read the current data.\n\nIn an emergency somebody may have to act by hand. Then the controller must be paused, or it will undo the work. Write down who is responsible for this temporary state. Afterwards bring the record up to date, start the controller again and check that both agree.' },
    ],
    conceptFigures: { 'Describe the intended system in a reviewable record': 'drift-found', 'Recover through the same control loop': 'two-ways-back' },
    lab: 'reconcile',
    labPrompt: 'Put version A in by hand and then let the controller check. Look at what is running afterwards. Now approve A in the record and let the controller check again.',
    labModelNote: 'The controller checks when you press the button. A real one checks by itself, again and again. Version A can read the current data.',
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
