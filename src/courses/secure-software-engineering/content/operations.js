import { lesson } from './lesson.js';
import { asvsSource, primary, ssdfSource } from './sources.js';

export const verification = lesson({
  id: 'defensive-verification',
  labModelNote: 'All 4,386 pairs are tried against a separate reference. The faults are planted. A real decoder also needs tests of its own.',
  labPrompt: 'Every small box is one pair of count and size. The correct rule accepts a thin line of 32 pairs. Choose “Limit off by one” and find the wrong box. Then choose “Size not compared” and see how much gets through.',
  lab: 'validator-map',
  conceptFigures: { 'Review source with the architecture in view': 'read-the-path', 'Use runtime and component evidence where they fit': 'three-views' },
  figureAfter: 'Probe your own pure validator with bounded data',
  title: 'Review code and test the promised invariant',
  summary: 'Use code review, scanning and focused tests to check the same security promise from different angles.',
  prerequisites: ['release-evidence', 'input-contracts', 'atomic-state'],
  outcome: 'Write a complementary review and test set for the sample and authorisation boundaries.',
  intuition: 'To check a new kitchen scale, you do not ask the scale whether it is right. You put a known weight on it. You also try the ends of its range, because that is where scales go wrong. Testing a rule in software works the same way.',
  concepts: [
    ['Review source with the architecture in view', 'Start from the requirement and follow it into the code. Where does the data enter, which function decides, and where does that function get its facts? Look for missing callers, rights that are too wide and paths that are taken when something fails. Do not forget background jobs and second ways in.\n\n**Static application security testing** (SAST) reads the code without running it. It can point to suspicious places. It cannot know your business rules, and it misses what its own rules do not cover. Treat each finding as a question for the review.'],
    ['Use runtime and component evidence where they fit', '**Dynamic application security testing** (DAST) watches the running program. It sees real answers, but only for the requests that were tried.\n\n**Software composition analysis** (SCA) looks at the components from other people and compares them with known problems.\n\nNeither knows that North must not see South. A rule of your own product needs its own tests: a list of cases that must be allowed or refused, and a check that every way in is covered. Before you use a result, look at which version and which environment it belongs to.'],
    ['Probe your own pure validator with bounded data', '**Fuzz testing** tries very many inputs and looks for one that breaks a rule. Here the inputs are harmless numbers for a small function of our own.\n\nYou need a way to know the right answer, called an **oracle**. It must not come from the function you are testing. In our example the reference is the written rule: a known sensor, 1 to 32 samples and exactly 4 bytes for each.\n\nRecord which inputs were tried, or the starting number of the random generator, so that others can repeat the run. When you find a mistake, keep that input as a **regression test**. It makes sure that the mistake does not come back.'],
  ],
  examples: [{ title: 'Check the contract at both edges', text: 'At 1 sample and 4 bytes the fixture accepts. At 32 and 128 it accepts. At 33 and 128 it refuses on the count limit. A separate test keeps 32 and uses 127 bytes to isolate the length relation. Run the four rows on the same validator revision and label them as local logic evidence. Review streaming limits and decoder integration separately.' }],
  applications: 'Compare three synthetic records for image R42. Source analysis found bound query values along the repository path it inspected. A runtime observation recorded an authorised read and a cross-tenant denial in staging. Component analysis matched image R42 against the imported advisory snapshot. They support different claims. Review the server policy and query filter, obtain runtime observations for remaining entry points and production, and track advisory snapshot age.',
  practice: ['A source scanner finds no query concatenation. Which checks still support the reading confidentiality requirement?', 'Review the server request-to-store path, confirm identifiers are bound as data and the tenant filter comes from authorised state. Use known positive and denied policy cases, plus scoped integration checks for lists, direct objects and downstream exports. Record the query permissions in the deployed system separately.'],
  check: ['Which test oracle independently checks a length validator?', ['The validator runs without an exception once.', 'The harness recomputes the accepted amount from fixed policy and bounded numeric inputs.', 'The harness sets each expected result from the validator’s own output.'], 1, 'The fixed reference rule provides an independent way to detect both unexpected acceptance and denial.'],
  sources: [ssdfSource('PW.2, PW.7–PW.8'), primary.fuzz, asvsSource('validation'), asvsSource('authorisation')],
});

export const triage = lesson({
  id: 'vulnerability-triage',
  labModelNote: 'The order comes from simple rules for this example: present, reachable, known to be exploited, then the score. Your own policy may weigh other facts.',
  labPrompt: 'Finding A has the higher score, but its component is not in the image that runs. Put the component into the image and see the order change. Then mark finding B as exploited elsewhere.',
  lab: 'finding-order',
  conceptFigures: { 'Distinguish the identifiers and severity': 'three-names', 'Give the triage record a lifecycle': 'triage-life' },
  figureAfter: 'Check real applicability before setting priority',
  title: 'Interpret findings and decide remediation order',
  summary: 'Use the deployed inventory and the effect on the service to decide which findings need attention first.',
  prerequisites: ['defensive-verification', 'build-and-supply-chain'],
  outcome: 'Turn an advisory match into a scoped decision with evidence, an owner and an expiry.',
  intuition: 'In a hospital, the person who arrived first is not always treated first, and neither is the one who shouts loudest. A nurse looks at who is in danger now. This is called triage. Reports about software problems need the same kind of look.',
  concepts: [
    ['Distinguish the identifiers and severity', 'Three names appear in almost every report. **Common Weakness Enumeration** (CWE) is a catalogue of kinds of mistakes. **Common Vulnerabilities and Exposures** (CVE) gives a number to one specific, published problem. The **Common Vulnerability Scoring System** (CVSS) describes how severe a problem is, on a scale from 0 to 10.\n\nA CVSS score always belongs to a version and a **vector**, a short line that lists the answers behind the score. Keep both. Version 4.0 has four groups of answers: Base, Threat, Environmental and Supplemental. The last group adds information without changing the score.\n\nA score says how bad a problem could be. It does not say whether you have it.'],
    ['Check real applicability before setting priority', 'First find out whether the problem is there at all. Compare the affected versions with the list of components in the package that really runs, and look at the settings.\n\nThen ask who can reach it, whether the feature is used, what rights are needed, what would be harmed and what already protects you.\n\nThe United States agency CISA publishes a list of **Known Exploited Vulnerabilities** (KEV). A problem on this list has really been used in attacks. A problem that is missing from the list may have been used as well.\n\nIf you cannot tell whether something is reachable, write that down. Do not guess.'],
    ['Give the triage record a lifecycle', 'Write down the finding, the package and places it affects, how you know, the source of the score, who can reach it, your decision and its owner.\n\nYou can limit the damage for now, update, replace the component or accept the risk. An accepted risk needs a review and an end date.\n\nAfter the repair, check the new package and check that it is really running. Look at the decision again if new facts arrive. If the same kind of mistake keeps coming back, change the way you work, for example with a new test.'],
  ],
  examples: [{ title: 'Two synthetic records, two decisions', text: 'Finding A points to a package that the verified deployed SBOM and image review show is absent. Keep that scope-specific evidence with the disposition. Finding B applies to a reachable parser in the monitored image. Prioritise it by exposure and impact, assign an owner, review the fixed artifact and confirm the deployed replacement.' }],
  practice: ['A report has a severity score but omits the deployed image and uses an old component inventory. What should triage record first?', 'Record the source, version and vector for the severity. Resolve the deployed image digest and its dependency inventory, check applicable versions and configuration, and assign an owner to establish exposure. State what remains uncertain and set a review date.'],
  check: ['What justifies closing an advisory as inapplicable to one deployment?', ['An SBOM and image review identify the deployed digest and show the affected component is absent.', 'Another environment passed a scanner run last month.', 'The finding’s severity is lower than a different finding.'], 0, 'Applicability is a scoped factual claim. The first evidence ties the specific deployment to its actual contents.'],
  sources: [primary.cwe, primary.cve, primary.cvss, primary.kev, ssdfSource('RV.1–RV.2')],
});

export const response = lesson({
  id: 'monitor-and-respond',
  labModelNote: 'All counts are invented. A higher rate is a reason to look, not proof of an attack.',
  labPrompt: 'This hour 12 of 40 exports were denied, compared with 3 of 40 before. Double the number of attempts to 80 and watch the rate. Then lose 10 events on the way and see how wide the possible range becomes.',
  lab: 'denial-rate',
  conceptFigures: { 'Coordinate intake and response': 'case-path', 'Verify closure and improve the lifecycle': 'closing-the-case' },
  figureAfter: 'Pair a signal with ownership and context',
  title: 'Respond, disclose and prevent recurrence',
  summary: 'Use records to understand a finding, check the repair and look for the same fault elsewhere.',
  prerequisites: ['vulnerability-triage', 'private-data'],
  outcome: 'Define intake, monitoring, containment, communication, verification and a root-cause action.',
  intuition: 'After a kitchen fire you do more than put it out. You find out why it started, tell the neighbours and buy a better alarm. You also check that the new alarm works. An incident in software ends in the same way.',
  concepts: [
    ['Pair a signal with ownership and context', 'A count alone says little. Compare it with how many attempts there were and over what time. Note which version was running.\n\nSeparate four things that look alike: requests that were refused, requests that failed, events that were lost and times when nothing was measured.\n\nMany refused exports can mean that another program is set up wrongly. They can also mean that the rule works as intended. Give each alarm an owner, and test that it really reaches this person.'],
    ['Coordinate intake and response', 'People outside your team also find problems. Publish an address where they can write, and answer that you received the report. Only the people who work on the case should see it.\n\nFind out what is affected and how badly. Decide on a quick protection, a safe way back to normal and what users should do. Agree who approves messages to the public.\n\nIn **coordinated vulnerability disclosure**, the finder, the maker and others who are affected agree when to publish, so that a repair is ready in time.'],
    ['Verify closure and improve the lifecycle', 'A case is not closed because a test passed somewhere. Record the old and the new package, what was decided, how the repair was checked, by whom and when. Confirm that the repair runs everywhere it is needed, and keep watching for a while.\n\nThen look for the **root cause**, the reason behind the reason. Which requirement, review or test could have caught this earlier? Improve that step.\n\nKeep only the evidence you need, for as long as your rules say.'],
  ],
  examples: [{ title: 'Interpret a change in monitoring', text: 'North Station shows 12 denied exports out of 40 attempts this hour, compared with 3 out of 40 in a comparable window. That is 30% versus 7.5%. Check whether the new logs cover the same routes, which release is deployed and whether denials stem from expected approval checks. Preserve a scoped decision and review threshold tuning with the owner.' }],
  practice: ['A fix passed unit tests and the team updated staging. What evidence should support closing a production case?', 'Record the approved fixed artifact and confirm it is deployed where affected. Verify the intended behaviour and relevant telemetry in production under the approved plan, communicate update guidance as appropriate, and connect a regression and root-cause action to the case.'],
  check: ['Which record shows both operational closure and prevention work?', ['A note that staging tests passed and the ticket was archived.', 'A verified deployed fix, monitored outcome and a regression tied to the root cause.', 'A notification that the build completed and alerts were muted.'], 1, 'Closure needs evidence of the operational change. Root-cause action reduces recurrence through the design and delivery process.'],
  sources: [asvsSource('logging'), primary.disclosure, ssdfSource('RV.1–RV.3')],
});
