import { sources as s } from './sources.js';

export const supplyChain = [
  {
    id: 'defensive-checks',
    title: 'Read defensive scanner evidence',
    summary: 'Read what a security check examined and use its actual findings to make a release decision.',
    outcome: 'Distinguish a finding, a missing check and a policy decision for a candidate.',
    prerequisites: ['test-evidence', 'container-pipeline'],
    intuition: 'The laboratory writes: “Your blood test is finished.” That is not the same as “You are healthy.” You still have to read the result. You also want to know that it was your blood, that it was taken recently and what they looked for. A green mark on a security check says only that the check is finished.',
    concepts: [
      { title: 'Ask what each check observes', text: 'Several kinds of checks look for security problems, and each looks at something different.\n\n**Static application security testing** (SAST) reads the source code or the built program without running it. **Dynamic application security testing** (DAST) watches a running test copy, with permission. It covers only the pages and situations that it tries.\n\n**Dependency scanning** compares the packages and versions you use with **advisories**, which are published reports of known problems. **Container scanning** looks into the finished image. It also finds system packages that your own lockfile does not list.\n\n**Secret detection** looks for passwords and keys that somebody saved in the code by mistake. If one is real, declare it invalid and replace it according to your local procedure.\n\nAll findings in this course are made up.' },
      { title: 'Separate execution from findings', text: 'A scanner can finish its work without any error and still report problems. In GitLab such a job is green.\n\nSo the gate must not look at the colour of the job. It asks other questions. Is there a report? Does it belong to this candidate? Did it look at the right parts? Is it recent? What did it find, and what do the rules say about that?\n\n“No findings” is a statement about the parts that were examined. If a scanner stopped early, or found no files that it understands, its result is incomplete.' },
      { title: 'Document the disposition', text: 'A **finding** is a possible problem. First check whether it is real and whether it applies to you. Then name somebody who takes care of it, and decide how urgent it is. Look at how severe it is, who can reach it and what could happen. After the repair, check the new candidate.\n\nA moderate problem in a service that everybody can reach may be more urgent than a severe one in a tool that is no longer used.\n\nSometimes a release must go out in spite of a finding. Then write an **exception**. It says why, who approved it, what protects you meanwhile, which digest it is for and when it ends. After that day, or for another digest, the exception no longer counts.' },
    ],
    conceptFigures: { 'Ask what each check observes': 'four-places-to-look', 'Document the disposition': 'exception-expires' },
    lab: 'scan-gate',
    labPrompt: 'All three jobs are green, but only one report is good. Find the two reasons to hold candidate B. Then change the reports until B may go on.',
    labModelNote: 'The reports are invented. In this example every finding belongs to a kind that the rules do not allow.',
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
    intuition: 'A food company learns that one supplier’s nuts were contaminated. It must find every product that contains them, including the chocolate bar whose recipe says only “cream filling”. With a full list of ingredients for each product this takes a few minutes. Without the lists somebody has to open every box.',
    concepts: [
      { title: 'Record components and relationships', text: 'A **software bill of materials** (SBOM) is a list of the parts in a piece of software, and it says which part brought in which other part.\n\nEach entry needs the exact name and version. The list itself needs to say what it describes, who made it, when, and for which release.\n\nIt also matters what was examined. A list recorded during the build names the tools and packages that the build used, but misses the packages of the base image. A list made from the finished image misses tools that were used only during the build. A lockfile alone names just the application packages. Keep both lists, and mark which is which.' },
      { title: 'Choose a format your receiver can read', text: 'Two formats are in common use: **System Package Data Exchange** (SPDX) and **CycloneDX**. This course refers to SPDX 3.0.1 and CycloneDX 1.7.\n\nAgree with the receiver on the format and its version. Then check that the important fields are still there after the exchange: which part, which version, and what belongs to what.\n\nThe list of parts and the list of known problems are two separate things. Known problems change every day. The parts of a finished image never do. So an old list of parts can be compared with today’s list of problems.' },
      { title: 'Preserve uncertainty and scope', text: 'No list is certain to be complete. A tool can overlook a library that was copied into another file, or a package that it does not know.\n\nWrite down what was examined and with which version of the tool. Others can then work out what is likely to be missing. If a name is not clear, find out where the package came from and which version it is before you decide.\n\nTie the list to the digest of the tested image. Only then can you go from a problem to a part, from the part to the images, and from the images to the stations that run them.' },
    ],
    conceptFigures: { 'Choose a format your receiver can read': 'one-part-two-formats', 'Preserve uncertainty and scope': 'inventory-scope' },
    lab: 'advisory-match',
    labPrompt: 'The advisory about encoder-lib 2.3 finds one image. Choose the advisory about base-lib next, a package of the base system. The list recorded during the build cannot answer. Switch to the list made from the finished image and compare.',
    labModelNote: 'Three images at four stations, with invented packages and advisories. Package names, versions and suppliers are assumed to be recorded correctly.',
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
    intuition: 'A bank receives a contract with a genuine signature. The signature belongs to a trainee, and trainees may not approve loans. So there are two questions. Is the signature real? And may this person sign this kind of paper? A real signature answers only the first one.',
    concepts: [
      { title: 'Distinguish identity, signature and claim', text: 'Three things are easily confused. A digest says which file you have. A **digital signature** shows who approved a message and that nobody has changed it since. You can check it with a key that you trust.\n\nAn **attestation** is a written claim about a file. **Build provenance** is such a claim. It says how the file was made: from which source, by which build system and with which settings.\n\nSigning an image and signing its provenance are two separate acts. Different people or systems may be allowed to do them.' },
      { title: 'Verify the provenance as a consumer', text: '**Supply-chain Levels for Software Artifacts** (SLSA) is a public description of how to protect builds. Version 1.2 explains how to check provenance. The signed wrapper is called the **envelope**. Its contents say which file it is about, the **subject**, and what is claimed, the **predicate**.\n\nFirst check the signature of the envelope with a key that you trust. Until it fits, you cannot believe anything inside. Then compare the digest of the subject with your candidate. Check the type of the claim, called `predicateType`. Then look at the signer and the build system together. Both may be known to you, and yet this signer may not be allowed to speak for this build system. Two separate lists of trusted names would miss that.\n\nAlso compare the source, the commit if your rules ask for one, the kind of build and its settings with what you expect. If the record claims a certain SLSA level, find out what the build system really guarantees.' },
      { title: 'Decide whether policy permits this release', text: '**Admission** is the decision to let a file into a protected place, here into production.\n\nThe rules of the station may ask for five things: an approved build system, a protected source, the expected settings, recent results of the security checks and a list of parts that fits.\n\nIf something is missing or cannot be checked, hold the release and say exactly which condition failed.\n\nKnowing where a file comes from does not tell you that it works. You still need the tests and the other rules.' },
    ],
    conceptFigures: { 'Distinguish identity, signature and claim': 'claim-and-signature', 'Decide whether policy permits this release': 'six-gates' },
    lab: 'admission-check',
    labPrompt: 'The signature is valid and the digest fits, and B is still held. Find the check that stops it. Then change one fact at a time until B is admitted. At last alter the record after it was signed.',
    labModelNote: 'The model compares facts. It calculates no signatures. The names are the ones from the worked example.',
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
        'Check the signature first. Then go through the notes in order and stop at the first one that fails policy.',
        `| Note | Evidence | Result |
| --- | --- | --- |
| Signature | It fits the record and a key that the station trusts | Pass |
| 1 | \`sha256:b7e1...\` equals candidate B | Pass |
| 2 | Provenance v1 type | Pass |
| 3 | Protected tag \`v1.4.3\` | Pass |
| 4 | Builder \`.../preview\`; production requires \`.../municipal-release\` | Fail |
| 5 | Signer and builder as a pair | Not reached |`,
        'The check stops at note 4. Note 5 would fail as well, because release-bot may speak for \`municipal-release\` and not for \`preview\`.\n\nThe signature itself is valid, and the subject matches. Yet the failed check is the builder policy: this record says the engineering preview builder made B, and production accepts only the release builder. A valid signature establishes who made the claim and that it was not altered. It does not decide whether that claim is acceptable. Hold B and request evidence from an eligible release build. If that build emits different bytes, treat them as a new candidate.',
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
    intuition: 'A mountain hut gets its supplies by helicopter twice a year. Flour in a closed tin is still good after months. The weather forecast that came with it is worthless after a week. Things that arrive together do not all stay useful for the same time. A site without a connection to the internet has the same problem with packages and security news.',
    concepts: [
      { title: 'Inventory everything the jobs need', text: 'Three terms describe such places. **On-premises** means that the computers stand in your own building. **Restricted egress** means that only certain connections to the outside are allowed. An **air gap** means that there is no network connection at all.\n\nGo through the jobs one by one and list what each one needs: the source, the packages, the base images, the build tools, the images for runners and scanners, a place for the results, and the advisory data.\n\nThey also need things that are easy to forget. The clocks must be right, names must lead to addresses, and the trusted keys must be there. Certificates must not run out while the site is cut off.\n\nUse separate runners for building and for installing.' },
      { title: 'Transfer by policy with a verifiable manifest', text: 'Approved files are collected on the connected side. A **manifest** is the packing list. It names each file, its digest, where it came from, what the scans found and who approved it.\n\nThe files travel by the approved route. On the other side somebody compares each file with the manifest and checks the signatures without an outside connection. Only then do the files go into a new, numbered **snapshot** of the mirror.\n\nKeep a record of anything you refused. Keep the last good snapshot too, so that you can go back to it. A copy in a cache is never a reason to accept a file.' },
      { title: 'Treat freshness as an independent constraint', text: 'A scanner can start without a network while the list of known problems it uses is weeks old. The program and its data are two separate deliveries.\n\nWrite down which advisory data was used, when it was published and when it was brought in. Tie this to the digest that was checked. Decide how old the data may be, and who is told when it is older.\n\nGitLab is one example. It can check a list of parts against advisory data in its **Package Metadata Database**. The version of GitLab decides which format of that data it reads. A newer version may need another download and an offline licence. Find out which data the check really used.\n\nBring everything that is needed to check signatures, such as the trusted keys and trusted time stamps. Try the whole check without a network before the first real transfer.' },
    ],
    conceptFigures: { 'Inventory everything the jobs need': 'what-the-jobs-need', 'Treat freshness as an independent constraint': 'two-clocks' },
    figureAfter: 'Transfer by policy with a verifiable manifest',
    examples: [{ title: 'Hold a fresh build with stale evidence', text: 'The verified mirror contains the exact locked dependencies and base digest. The tool completes its check using an advisory snapshot nine days old. The synthetic station policy permits at most seven days. Keep the build artifact identified and hold promotion pending a compliant dataset and updated report for that digest. Importing a new analyzer alone leaves dataset age unchanged.' }],
    lab: 'dependency',
    labOptions: { initialAge: 3 },
    labPrompt: 'Move the age of the advisory data from 3 to 9 days. The packages stay as they were, but the decision changes. Then take one package out of the mirror and compare the new reason.',
    labModelNote: 'The limit of 7 days is this station’s own rule. Retrieval times are examples.',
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
    intuition: 'A parcel has not arrived. You open the tracking page: packed, collected, sorted, and then nothing. You still do not know what happened, but you know where to ask. A failed release can be followed in the same way, if every stop leaves a record.',
    concepts: [
      { title: 'Instrument the boundaries users depend on', text: '**Observability** means that you can tell from outside what a system is doing inside, because it sends out signals.\n\nA **metric** is a number over time, for example the age of the newest reading. A **log** is a list of events with their details. A **trace** follows one request through several services and shows how long each part took.\n\nTo put the signals together, all clocks must agree, and each signal needs the same labels, such as the digest and the number of the test reading.\n\nDo not write passwords or private data into any of them.' },
      { title: 'Trace build, admission, runtime and user outcome', text: 'Start with what the user notices, for example that no new reading has arrived. Then ask four questions in this order. Which candidate was built? Which digest was admitted to production? Which one is really running? Does it deliver readings to ingest?\n\nThe first stop with a wrong answer is where you look closer.\n\nBe careful with causes. If a new candidate was refused, the old version is still running. The refusal does not explain why the old version fails.' },
      { title: 'Define recovery evidence before an incident', text: 'Decide in advance how you will know that everything works again. A good way is a **synthetic check**. It sends a test reading with a time and a number, and looks for it at ingest.\n\nAlso decide how long this may take, how exact the clocks are, and how quickly the waiting readings must be caught up.\n\nA program that runs again has not necessarily delivered anything yet. So check two things after the repair. The last confirmed reading must be there exactly once. And new readings must arrive in time.' },
    ],
    conceptFigures: { 'Instrument the boundaries users depend on': 'three-signals', 'Define recovery evidence before an incident': 'running-is-not-recovered' },
    figureAfter: 'Trace build, admission, runtime and user outcome',
    examples: [{ title: 'Localise by record and time', text: 'At 08:04 UTC the newest accepted reading is from 08:00 UTC. The running digest matches the admission record, and the station logged observation 42 at 08:03 UTC without an ingest acknowledgement. Ingest has no corresponding record. The working hypothesis is a delivery path failure after local capture. Compare station send evidence, service reachability and ingest acceptance at the same time before changing a release.' }],
    lab: 'failure',
    labPrompt: 'The dashboard shows an old reading. Reveal the records one after the other and find the first stop that fails. Then open Case C, which looks different from outside, and do the same.',
    labModelNote: 'Each case has exactly one fault, and every record exists. In real life records can be missing, and there can be more than one cause.',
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
    intuition: 'A pizza shop buys a faster oven. The pizzas are ready three minutes earlier, and the customers still wait as long as before, because the boxes stand at the door until a driver comes back. Before you make one step faster, find out where the time goes.',
    concepts: [
      { title: 'Use the current five delivery measures', text: 'The research programme **DevOps Research and Assessment** (DORA) recommends five measures. Three of them describe **throughput**, which is how much gets through and how fast.\n\n**Change lead time** runs from the commit to production. **Deployment frequency** counts how often something new is installed in production. **Failed deployment recovery time** runs from a failed installation to the repair.\n\nTwo describe **instability**. The **change fail rate** is the share of installations that needed someone to step in at once. The **deployment rework rate** is the share of installations that were not planned and were made because of an incident.' },
      { title: 'Define a service, window and event ledger', text: String.raw`Measure one service at a time, and write down each event with its time.

For one change the lead time is $L=t_\mathrm{prod}-t_\mathrm{commit}$. It is the time from the commit, $t_\mathrm{commit}$, to the installation in production, $t_\mathrm{prod}$.

Now choose a period of $W$ days and count its $N$ installations. The frequency is $F=N/W$, in installations per day. The change fail rate is $C=N_\mathrm{fail}/N$, where the top number counts the failed installations. The rework rate is $R=N_\mathrm{rework}/N$, where the top number counts the unplanned installations after an incident.

Both rates are plain shares without a unit. If $N=0$, they cannot be calculated.

A failure and the installation that repairs it are two events. Write down how you decide which installation caused a failure, and what you do with failures that are still open at the end of the period.` },
      { title: 'Improve the measured bottleneck', text: 'A **bottleneck** is the part that limits the whole. Measure the parts of the lead time separately: waiting for a review, waiting for a runner, computing, and waiting for the installation.\n\nA cache can make the build faster without any gain for the users, because the finished release then waits longer for its approval.\n\nWhen the pipeline is the slow part, there are several remedies. Name the real prerequisites, use the cache safely, run tests side by side, place the runners better, and stop checks for proposals that are already out of date. Do not leave out a check to save time.\n\nThen measure again: did changes reach production sooner, and did more of them fail?' },
    ],
    conceptFigures: { 'Use the current five delivery measures': 'five-measures', 'Define a service, window and event ledger': 'station-ledger' },
    figureAfter: 'Improve the measured bottleneck',
    examples: [{ title: 'Calculate five measures from a station ledger', text: 'In a 14-day window there were 20 production deployments, including three requiring immediate intervention and two incident-driven unplanned deployments. Frequency is 20/14 = 1.43 deployments/day. Change fail rate is 3/20 = 15%, and deployment rework rate is 2/20 = 10%. Example commit-to-production intervals of 40, 60 and 80 min give a 60 min median for those three changes. Three recovered failed deployments took 12, 20 and 50 min from failure to verified recovery under this ledger’s timestamp convention, giving a 20 min median. Record the sample counts alongside both medians.' }],
    lab: 'lead-time',
    labPrompt: 'Of 90 minutes, the pipeline needs only 15. Make the pipeline as short as the slider allows and note the total. Set it back to 15 minutes, cut the wait for the review to 20 minutes and compare. Which part would you work on first?',
    labModelNote: 'One change with three parts. In real life you would compare many changes and use the median.',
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
    intuition: 'The washing machine breaks after eleven months. You are sure that you have a guarantee, but the shop wants the receipt, and the receipt must be for this machine. The time to keep it was the day you bought it. A release needs its receipts on the day it goes out.',
    concepts: [
      { title: 'Start with the control and its evidence', text: 'A **control** is a rule or a protection that you have promised to follow, for example: every version that goes to production has been reviewed and tested. **Evidence** is a record that shows it was followed.\n\nFor this control you keep the reviewed commit, the build and its digest, the reports and what the rules said about them, the approval, and the digest that was seen running afterwards.\n\nEach record should say who made it, when, for which environment and with which version of the rules. The digest holds the records together. A record about another digest does not count.' },
      { title: 'Retain evidence beyond a job log', text: 'The records of a pipeline are deleted after some time. Decide how long you need the release records, the lists of parts, the signed claims and the test results, and who may read them. Protect them against changes, and use a clock that others trust.\n\nWhere the rules ask for it, one person changes the code, another approves the release and a third keeps the records. This is called **separation of duties**.\n\nAlso keep the cases that did not go well: a check that was not completed, a candidate that was refused. They show that the rule really stops something.' },
      { title: 'Trace practice to scope', text: 'Say exactly what your evidence covers. One complete record shows that the rule was followed for one candidate, at one time.\n\nThe Secure Software Development Framework, version 1.1, helps you to name the practice that a record belongs to. It does not turn one example into a proof for all.\n\nTo speak about a whole quarter, you need the number of releases in it. Then examine all of them or a sample that was chosen fairly, and report the gaps you found.' },
    ],
    conceptFigures: { 'Retain evidence beyond a job log': 'three-people', 'Trace practice to scope': 'one-of-forty' },
    lab: 'release-sample',
    labPrompt: 'Forty releases went out in one quarter. You have looked at one, and it is complete. Look at more of them and watch what you may say about the whole quarter. Then compare taking the latest ones with taking them from the whole quarter.',
    labModelNote: 'Three of the forty records have a gap. The places are fixed so that you can compare the two ways of choosing.',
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
