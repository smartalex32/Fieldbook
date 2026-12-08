import { lesson } from './lesson.js';
import { asvsSource, primary, ssdfSource } from './sources.js';

export const requirements = lesson({
  id: 'security-requirements',
  title: 'From assets to security requirements',
  summary: 'Say what the application must protect, who owns that promise and how a test could check it.',
  outcome: 'Write an allow case and a denial case for a named resource and authority.',
  intuition: 'Cedar Watch shows readings from North Station and South Station. The same dashboard serves both teams, and each team needs assurance that the other team cannot see its private readings.',
  concepts: [
    ['Name the property and the loss', 'An asset is something worth protecting. A **tenant** is an organisation whose users and resources share an administrative scope. North Station and South Station are separate tenants. Confidentiality limits disclosure, integrity protects correctness and authorised changes, and availability means authorised users can use a service when needed. A single alert therefore needs a visibility rule, an acknowledgement rule, and an agreed behaviour when data is late.'],
    ['Make the requirement observable', 'Write a condition, a subject, an action, a resource and the expected result. In this course, a verified identity with active membership in the resource’s tenant may view its readings. The same identity requesting another tenant’s reading receives no reading or private metadata. Include a representative permitted operation, a denied operation, and a dependency failure. Assign an owner to keep each rule and its evidence current.'],
    ['Match a rule to the right kind of evidence', 'The Application Security Verification Standard (ASVS) from the Open Worldwide Application Security Project (OWASP) supplies technical verification requirements for applications. Use versioned references so a later reader can recover the exact meaning. The Secure Software Development Framework (SSDF) from the National Institute of Standards and Technology (NIST) describes development practices that fit into a software life cycle. It groups work into Prepare the Organization, Protect the Software, Produce Well-Secured Software and Respond to Vulnerabilities. Cedar Watch uses both a decision test and an ownership record. One supports behaviour and the other shows who maintains it.'],
  ],
  examples: [{ title: 'CW-01 · Reading visibility', text: 'Run the same read decision with the same North viewer and two server-resolved objects. North reading → allow. South reading → deny and return no private fields. Record the reviewed implementation revision and have the API owner investigate a difference from either expected result.' }],
  applications: 'For more practice pairing protection goals with controls, read [How security controls work together](#course/security-plus/objective-1-1).',
  practice: ['A release requirement says “alerts must be secure”. Write an observable integrity rule for acknowledgement.', 'An active operator in the alert’s tenant can acknowledge a pending alert once. Submit the same acknowledgement intent again and check that there is still one committed transition. A viewer of the same alert receives a denial. Assign the alert service owner and record the tested revision.'],
  check: ['Which requirement can an engineer verify directly?', ['The dashboard uses industry-standard security controls.', 'The dashboard refuses a cross-tenant read and returns no reading fields.', 'The dashboard has strong identity and modern cryptography.'], 1, 'The decision and response contract are observable and can be tested alongside the allowed read.'],
  sources: [asvsSource('scope'), asvsSource('authorisation'), ssdfSource('§2 and PO.1–PO.4')],
});

export const flowBoundaries = lesson({
  id: 'data-flow-boundaries',
  title: 'Trace data across trust boundaries',
  summary: 'Read a data-flow diagram and place controls where an assumption changes.',
  prerequisites: ['security-requirements'],
  outcome: 'Mark the actors, processes, stores and crossing flows for a reading and a recorded export.',
  intuition: 'A browser can name a reading, but the service decides whether to release it. Follow the values the browser supplies and mark the points where the service needs to check them or make its own decision.',
  concepts: [
    ['Draw the participants and the direction', 'A **data-flow diagram** (DFD) shows external actors, processes that transform or decide, data stores, and directed flows labelled with what passes. Draw the request and response as distinct arrows when they carry different data or require different controls. The station browser submits a reading identifier and receives tenant-scoped fields. The service reads a protected store under restricted database permissions.'],
    ['Account for every entry point', 'A **trust boundary** marks a change in assumptions about who controls, can observe, or can modify a flow. A private network path can still cross an administrative or identity boundary. The **attack surface** is the exposed set of interfaces and entry points, including browser requests, uploads, background consumers, runtime management and build dependencies. Review persistent data and outgoing calls as well as incoming requests.'],
    ['Turn an arrow into an engineering obligation', 'Label the caller, asserted data, actual authority and possible failure for a flow. At the browser-to-service flow, identify the session, parse the selector and evaluate object policy. When an export worker receives a queued job, authenticate the worker and verify the job is approved and tenant-scoped. If the service cannot establish permission, it withholds the protected result and gives the caller an appropriate retry or denial response.'],
  ],
  examples: [{ title: 'Move the export work', text: 'The API records the request and queues the job after approval. The worker now has a separate identity and a new queue-to-worker flow. Give it export-specific rights, keep the user’s identity as recorded provenance, and validate approval and tenant scope before it reads export data.' }],
  lab: 'flow-boundaries',
  labPrompt: 'Trace the browser request and API response in the Dashboard view. In the Export view, trace queue delivery and compare its boundary check with the in-zone queue write.',
  labModelNote: 'The diagram uses fixed zones and named flows. A same-zone edge still has a check, and a deployed system may add additional boundaries.',
  applications: 'Review [Software contracts](#course/software-architecture-system-design/software-contracts) for interface failures and [HTTP requests and secure connections](#course/computer-networking/http-and-tls) for the transport boundary.',
  practice: ['A reviewer labels the flow from service to store “internal” and omits its control. What should the design record instead?', 'Record the service principal, tenant-filtered query and store permissions. Identify whether the store changes trust assumptions and show how the query uses the verified tenant. Store access is an independent authority even if the service and store share a zone.'],
  check: ['Which change adds an interface to the export design?', ['Renaming a label on the existing dashboard.', 'Showing the same reading with a new font.', 'Assigning queue delivery to a separate worker.'], 2, 'The worker consumes a new flow with its own identity, authority and failure conditions.'],
  sources: [primary.dfd, ssdfSource('PW.1–PW.2')],
});

export const threatDesign = lesson({
  id: 'threats-and-design',
  title: 'Design controls around threats',
  summary: 'Work out which protections could fail and choose controls that keep protecting the service if one layer fails.',
  prerequisites: ['data-flow-boundaries'],
  outcome: 'Prioritise protections for one flow and give each protection a check.',
  intuition: 'A release reviewer sees the browser-to-API reading flow. The team needs to know which security properties could fail and which controls might depend on the same assumption.',
  concepts: [
    ['Use STRIDE as a set of review questions', 'STRIDE names six families of threats. **Spoofing** concerns false identity. **Tampering** concerns unauthorised changes. **Repudiation** concerns disputed actions without trustworthy records. **Information disclosure** concerns unintended visibility. **Denial of service** concerns loss of use. **Elevation of privilege** concerns gaining unauthorised capabilities. For the reading flow, review identity verification, data integrity, attribution, tenant visibility, request limits and permissions respectively. Record the consequence, control, owner and check for each relevant finding.'],
    ['Reason about alternatives and dependencies', 'An **attack tree** decomposes an undesirable outcome. An OR node requires any child condition. An AND node requires every child condition. Use conditions as review statements. Private content could appear in a response **or** in a diagnostic record. A diagnostics branch may require private fields to be written **and** diagnostic readership beyond the permitted group. Protect each alternative and examine shared assumptions before counting controls as independent. The tree says which conditions matter under its model.'],
    ['Apply small, explicit grants and safe failure states', '**Least privilege** gives each principal only the permissions needed. **Default-deny** requires an explicit grant. **Separation of duties** puts sensitive stages in distinct hands, such as request and approval. **Defence in depth** combines safeguards that can still contribute when another layer fails. Use an API policy plus a scope-limited database role. The API decides which user may access a particular object. A **fail-closed** decision blocks a private operation when the service cannot establish authority. Define a safe recovery path and separate any operations that can continue under reduced authority. Choose physical safe states separately for any equipment controlled by a system.'],
    ['Apply zero trust to the resource', 'Zero trust treats network location alone as insufficient evidence of authority. Authenticate the subject, assess relevant context and apply a policy to the resource. Verify again when authority changes or the applicable policy requires it. Narrow network routes still limit whom a component can reach. Cedar Watch allows its worker to receive queue jobs, then checks job scope and approval before any export read.'],
  ],
  examples: [{ title: 'Two independent meanings of “blocked”', text: 'A deny-by-default API closes private reads during a policy outage. A store role that cannot read South Station data narrows the reach of a North-only process. The API denial and database boundary should each have their own tests, including an unavailable decision dependency and a cross-tenant query decision.' }],
  practice: ['An architecture review shows two paths to exposing private readings, a response and a log. Only the response has a privacy check. Explain the design gap.', 'The top event is an OR. Review field selection on responses and data minimisation plus access to diagnostic records on the other branch. Each branch needs a preventive decision and evidence.'],
  check: ['Which export design best demonstrates separation of duties?', ['A requester uses an Export role for both steps.', 'The service requires an authorised approver distinct from the requester.', 'The service adds a second approval screen for the same principal.'], 1, 'The server checks distinct actors as well as permission to approve.'],
  sources: [primary.stride, primary.tree, primary.principles, primary.zeroTrust, ssdfSource('PW.1–PW.2')],
});
