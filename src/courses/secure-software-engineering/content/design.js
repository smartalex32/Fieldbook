import { lesson } from './lesson.js';
import { asvsSource, primary, ssdfSource } from './sources.js';

export const requirements = lesson({
  id: 'security-requirements',
  labModelNote: 'A small model of one read decision with invented readings. A real check runs against the service itself.',
  labPrompt: 'The first request keeps the promise. Send the South reading next and see that no value comes back. Then switch off the tenant rule, send it again and read what the test reports.',
  lab: 'requirement-check',
  conceptFigures: { 'Name the property and the loss': 'three-losses', 'Match a rule to the right kind of evidence': 'behaviour-and-owner' },
  figureAfter: 'Make the requirement observable',
  title: 'From assets to security requirements',
  summary: 'Say what the application must protect, who owns that promise and how a test could check it.',
  outcome: 'Write an allow case and a denial case for a named resource and authority.',
  intuition: 'A bank does not promise that it is “safe”. It promises that only you can open your deposit box. You could test that. Cedar Watch, the example app in this course, shows river readings from North Station and South Station in one dashboard. Each team needs a promise of the same kind: the other team cannot see our private readings.',
  concepts: [
    ['Name the property and the loss', 'An **asset** is something worth protecting. In Cedar Watch the readings, the alerts and the exports are assets.\n\nThree questions help you to see what could be lost. **Confidentiality** asks who may see it. **Integrity** asks whether it is correct and changed only by people who may change it. **Availability** asks whether the people who need it can use it in time.\n\nA **tenant** is an organisation with its own users and data inside a shared system. North Station and South Station are two tenants.\n\nEven one alert needs three rules: who sees it, who may acknowledge it, and what happens when its data is late.'],
    ['Make the requirement observable', 'A useful requirement names a person, an action, a thing, a condition and the expected result.\n\nHere is one for this course. A signed-in person with active membership in a tenant may view that tenant’s readings. If the same person asks for another tenant’s reading, the answer contains no reading and no private details about it.\n\nTest three cases: one that must be allowed, one that must be denied, and one where a service it depends on has failed. Give each rule an owner who keeps it and its evidence up to date.'],
    ['Match a rule to the right kind of evidence', 'You do not have to invent every requirement. The **Application Security Verification Standard** (ASVS) is a public list of technical requirements for applications. It comes from the Open Worldwide Application Security Project (OWASP). Quote its version number, so that a later reader finds the same text.\n\nThe **Secure Software Development Framework** (SSDF) describes how a team works. It comes from the National Institute of Standards and Technology (NIST) in the United States. It has four groups of practices: Prepare the Organization, Protect the Software, Produce Well-Secured Software and Respond to Vulnerabilities.\n\nCedar Watch keeps two kinds of evidence. A test shows how the software behaves. An ownership record shows who looks after the rule.'],
  ],
  examples: [{ title: 'CW-01 · Reading visibility', text: 'Run the same read decision with the same North viewer and two server-resolved objects. North reading → allow. South reading → deny and return no private fields. Record the reviewed implementation revision and have the API owner investigate a difference from either expected result.' }],
  applications: 'For more practice pairing protection goals with controls, read [How security controls work together](#course/security-plus/objective-1-1).',
  practice: ['A release requirement says “alerts must be secure”. Write an observable integrity rule for acknowledgement.', 'An active operator in the alert’s tenant can acknowledge a pending alert once. Submit the same acknowledgement intent again and check that there is still one committed transition. A viewer of the same alert receives a denial. Assign the alert service owner and record the tested revision.'],
  check: ['Which requirement can an engineer verify directly?', ['The dashboard uses industry-standard security controls.', 'The dashboard refuses a cross-tenant read and returns no reading fields.', 'The dashboard has strong identity and modern cryptography.'], 1, 'The decision and response contract are observable and can be tested alongside the allowed read.'],
  sources: [asvsSource('scope'), asvsSource('authorisation'), ssdfSource('§2 and PO.1–PO.4')],
});

export const flowBoundaries = lesson({
  id: 'data-flow-boundaries',
  conceptFigures: { 'Account for every entry point': 'entry-points', 'Turn an arrow into an engineering obligation': 'one-arrow' },
  figureAfter: 'Draw the participants and the direction',
  title: 'Trace data across trust boundaries',
  summary: 'Read a data-flow diagram and place controls where an assumption changes.',
  prerequisites: ['security-requirements'],
  outcome: 'Mark the actors, processes, stores and crossing flows for a reading and a recorded export.',
  intuition: 'At an airport, people and bags pass certain lines. At each line someone checks something: a ticket, a passport, a bag. The lines are where a check matters most, but a shop or lounge behind them may still ask for your boarding pass. A program has such lines too. A drawing of who sends what to whom shows where they are.',
  concepts: [
    ['Draw the participants and the direction', 'A **data-flow diagram** (DFD) shows four kinds of things: people or systems outside, processes that decide or change something, stores that keep data, and arrows that say what passes.\n\nDraw the request and the response as two arrows. They carry different data and need different checks. In Cedar Watch the browser sends the identifier of a reading, and receives the fields that this person may see.\n\nThe service in the middle reads the store with its own limited database rights.'],
    ['Account for every entry point', 'A **trust boundary** is a line where your assumptions change. On the other side, someone else may control, watch or change the data. A private network can still contain such a line, for example between two teams.\n\nThe **attack surface** is every place where something can come in. Browser requests are the obvious one. File uploads, background jobs, management tools and the packages used to build the program belong to it as well.\n\nAlso look at stored data that is read again later, and at calls that your service makes to others.'],
    ['Turn an arrow into an engineering obligation', 'For each arrow, write down four things: who sends it, what the sender claims, what the sender may really do, and what happens if something fails.\n\nTake the arrow from the browser to the service. The service finds the session, reads the requested identifier and applies the policy to the real object. Take the arrow from the queue to the worker. The worker proves its identity, then checks that the job is approved and belongs to the right tenant.\n\nIf the service cannot tell whether something is allowed, it gives out nothing. It tells the caller to try again later or that the request is denied.'],
  ],
  examples: [{ title: 'Move the export work', text: 'The API records the request and queues the job after approval. The worker now has a separate identity and a new queue-to-worker flow. Give it export-specific rights, keep the user’s identity as recorded provenance, and validate approval and tenant scope before it reads export data.' }],
  lab: 'flow-boundaries',
  labPrompt: 'Follow the reading request and the response in the Dashboard view. Then open the Exports view. Compare the queue write, which stays in one zone, with the queue delivery, which crosses into another.',
  labModelNote: 'The zones and flows are fixed. A flow inside one zone still has a check, and a real system may have more boundaries.',
  applications: 'Review [Software contracts](#course/software-architecture-system-design/software-contracts) for interface failures and [HTTP requests and secure connections](#course/computer-networking/http-and-tls) for the transport boundary.',
  practice: ['A reviewer labels the flow from service to store “internal” and omits its control. What should the design record instead?', 'Record the service principal, tenant-filtered query and store permissions. Identify whether the store changes trust assumptions and show how the query uses the verified tenant. Store access is an independent authority even if the service and store share a zone.'],
  check: ['Which change adds an interface to the export design?', ['Renaming a label on the existing dashboard.', 'Showing the same reading with a new font.', 'Assigning queue delivery to a separate worker.'], 2, 'The worker consumes a new flow with its own identity, authority and failure conditions.'],
  sources: [primary.dfd, ssdfSource('PW.1–PW.2')],
});

export const threatDesign = lesson({
  id: 'threats-and-design',
  labModelNote: 'The tree contains only the conditions that the review found. A path that nobody drew is not covered.',
  labPrompt: 'Private readings can get out through the answer or through the log. Protect only the answer first and look at the top of the tree. Then close the log branch by restricting who can read it.',
  lab: 'attack-tree-review',
  conceptFigures: { 'Reason about alternatives and dependencies': 'attack-tree', 'Apply small, explicit grants and safe failure states': ['two-people', 'fail-closed'], 'Apply zero trust to the resource': 'inside-is-not-enough' },
  figureAfter: 'Use STRIDE as a set of review questions',
  title: 'Design controls around threats',
  summary: 'Work out which protections could fail and choose controls that keep protecting the service if one layer fails.',
  prerequisites: ['data-flow-boundaries'],
  outcome: 'Prioritise protections for one flow and give each protection a check.',
  intuition: 'Someone who checks a house for safety walks from room to room with a list: windows, doors, smoke alarm, stove. The list does not find problems by itself. It stops you from forgetting a room. This lesson gives you such a list for software, and a way to see which protections really back each other up.',
  concepts: [
    ['Use STRIDE as a set of review questions', '**STRIDE** is a list of six kinds of threat. Its name is made of their first letters:\n\n- **Spoofing:** someone pretends to be someone else.\n- **Tampering:** someone changes data without permission.\n- **Repudiation:** someone denies an action, and no reliable record shows what happened.\n- **Information disclosure:** someone sees what they should not.\n- **Denial of service:** people can no longer use the service.\n- **Elevation of privilege:** someone gains rights they should not have.\n\nFor each arrow in your diagram, ask all six questions. For every real concern, record the consequence, the control, its owner and how you will check it.'],
    ['Reason about alternatives and dependencies', 'An **attack tree** breaks one unwanted result into the conditions that lead to it. At an **OR** node, any one condition below is enough. At an **AND** node, all of them are needed.\n\nPrivate readings could get out in an answer **or** through a diagnostic log. The log branch needs two things: private fields are written to it, **and** too many people can read it.\n\nYou must close every branch of an OR. For an AND, breaking one condition closes that branch. Then ask whether two controls depend on the same assumption. If they do, they can fail together.'],
    ['Apply small, explicit grants and safe failure states', '**Least privilege** gives each person and program only the rights the task needs. **Default-deny** means that nothing is allowed unless a rule allows it. **Separation of duties** gives sensitive steps to different people, for example one who requests and another who approves.\n\n**Defence in depth** uses several protections, so that one can still help when another fails. In Cedar Watch the service decides who may see a reading. The database role also has limited rights.\n\nA decision is **fail-closed** if the service refuses whenever it cannot find out whether something is allowed. Plan how work goes on until the service recovers. If the software controls equipment, choose a safe physical state separately.'],
    ['Apply zero trust to the resource', '**Zero trust** means that being inside the network is not enough. The service identifies who is asking and applies its policy to the thing they want. It checks again when rights change or when the policy says so.\n\nIt is still useful to limit which systems can reach each other. That limits how far a problem can spread.\n\nThe Cedar Watch worker may receive jobs from the queue. Before it reads any export data, it still checks that the job is approved and belongs to the right tenant.'],
  ],
  examples: [{ title: 'Two independent meanings of “blocked”', text: 'A deny-by-default API closes private reads during a policy outage. A store role that cannot read South Station data narrows the reach of a North-only process. The API denial and database boundary should each have their own tests, including an unavailable decision dependency and a cross-tenant query decision.' }],
  practice: ['An architecture review shows two paths to exposing private readings, a response and a log. Only the response has a privacy check. Explain the design gap.', 'The top event is an OR. Review field selection on responses and data minimisation plus access to diagnostic records on the other branch. Each branch needs a preventive decision and evidence.'],
  check: ['Which export design best demonstrates separation of duties?', ['A requester uses an Export role for both steps.', 'The service requires an authorised approver distinct from the requester.', 'The service adds a second approval screen for the same principal.'], 1, 'The server checks distinct actors as well as permission to approve.'],
  sources: [primary.stride, primary.tree, primary.principles, primary.zeroTrust, ssdfSource('PW.1–PW.2')],
});
