// Short graphic labels pair with captions that explain the decision or measurement.
const flow = (title, caption, items) => ({ type: 'flow', title, caption, items });
const sequence = (title, caption, items) => ({ type: 'sequence', title, caption, items });
const comparison = (title, caption, columns, items) =>
  ({ type: 'comparison', title, caption, columns, items });

export const figures = {
  'exam-orientation': {
    type: 'weights',
    title: 'How SY0-801 weights the five domains',
    caption: 'Operations has the largest share, followed by threats. Use the percentages to budget review time across domains. An individual test form may differ in its exact question mix.',
    items: [
      ['General concepts', 16],
      ['Threats', 24],
      ['Architecture', 19],
      ['Operations', 27],
      ['Program oversight', 14],
    ],
  },
  'network-and-system-primer': flow(
    'One application request crosses several layers',
    'A DNS resolver returns an address for a name. The client connects and validates the service, then the application receives a request under an identity. DNS, network, transport, and application records can each answer a different part of an investigation.',
    [
      ['Resolve name', 'DNS returns an address'],
      ['Connect', 'Peer and port selected'],
      ['Secure channel', 'TLS validates server'],
      ['Send request', 'App enforces access'],
    ],
  ),
  'objective-1-1': comparison(
    'Three different failures in one records system',
    'The same asset can need several controls. Access restrictions protect confidentiality, records of approved changes help protect integrity, and tested recovery supports availability. Identify what was harmed before selecting a control.',
    ['Security property', 'Example failure'],
    [
      ['Confidentiality', 'Unauthorized read'],
      ['Integrity', 'Unauthorized edit'],
      ['Availability', 'Service unreachable'],
    ],
  ),
  'objective-1-2': flow(
    'A change needs review before and after rollout',
    'The owner records the intended result and affected services before review. Test and stage the change, then check observable outcomes against the success and backout criteria. Update the versioned configuration and operational documentation with the result.',
    [
      ['Propose', 'Owner and impact'],
      ['Approve', 'Tests and backout'],
      ['Implement', 'Window and change'],
      ['Verify', 'Metrics and evidence'],
    ],
  ),
  'objective-1-3': comparison(
    'Choose cryptography for the property you need',
    'A symmetric cipher protects content from readers without the key. A digest detects changes when compared with a trusted reference. A signature binds a message to a signing key, while certificate validation establishes whose key to trust.',
    ['Mechanism', 'What it provides'],
    [
      ['Encryption', 'Content secrecy'],
      ['Hash', 'Change detection'],
      ['Digital signature', 'Origin and integrity'],
      ['Certificate', 'Identity-to-key binding'],
    ],
  ),
  'objective-2-1': sequence(
    'Severity is one input to remediation priority',
    'Start with the published vulnerability and check whether the affected component is present. Combine technical severity with reachability, observed exploitation, and business impact. A verified exposed issue on a critical asset can take precedence over a higher-scored issue on an isolated system.',
    [
      ['Identify', 'Link a CVE to a real component'],
      ['Assess severity', 'Read the CVSS assumptions'],
      ['Add local context', 'Check exposure and business impact'],
      ['Assign work', 'Set an owner and a due date'],
    ],
  ),
  'objective-2-2': comparison(
    'An observation can fit several actor hypotheses',
    'A valid credential used outside the norm could reflect error, malicious internal activity, or an external party using a stolen credential. Verify device, identity, and activity evidence before attributing the event or inferring a motive.',
    ['Possible actor', 'Question for analysis'],
    [
      ['Employee error', 'What changed in the task?'],
      ['Malicious insider', 'Which access was misused?'],
      ['External actor', 'Is the session legitimate?'],
    ],
  ),
  'objective-2-3': comparison(
    'The route of exposure determines the first control',
    'A threat vector is the path by which a threat can reach an asset. Verify the channel and protect the point where a report, file, session, or third-party connection gets access.',
    ['Exposure path', 'Example control'],
    [
      ['Message or QR code', 'Independent verification'],
      ['File or removable media', 'Isolate unknown content'],
      ['Remote session', 'Identity and device checks'],
      ['Supplier connection', 'Narrow scoped access'],
    ],
  ),
  'objective-2-4': comparison(
    'A weakness and an exposed interface are different facts',
    'A weakness may exist in software, configuration, hardware, or process. An attack surface is the reachable set of interfaces. A remediation decision should record both scope and exposure, and verify the lasting fix.',
    ['Weakness', 'Surface to review'],
    [
      ['Unsupported firmware', 'Device admin interface'],
      ['Overbroad access', 'Cloud storage policy'],
      ['Weak input checks', 'Application endpoint'],
      ['Shared secrets', 'Service identity'],
    ],
  ),
  'objective-2-5': sequence(
    'Three observations are stronger than one alert',
    'An unusual sign-in warrants review. A new privilege grant and an unexpected bulk read by the same account raise the priority when the timestamps and account IDs agree. Expected maintenance and approved work are still worth checking before escalation.',
    [
      ['02:10 · Identity log', 'First use from an unrecognized device'],
      ['02:13 · Audit log', 'Unexpected privilege grant'],
      ['02:17 · File audit', 'Unusual read volume'],
    ],
  ),
  'objective-2-6': flow(
    'An AI application needs checks at each trust boundary',
    'Retrieved content and prompts are untrusted inputs. Restrict model access to approved data and actions, validate results with an independent control, and verify authorization when a step could change state.',
    [
      ['Receive input', 'Classify source and data'],
      ['Limit context', 'Approved data only'],
      ['Check output', 'Validate and review'],
      ['Gate action', 'Enforce permissions'],
    ],
  ),
  'objective-3-1': comparison(
    'Who owns the control depends on the service model',
    'In an on-premises design, the organization manages the application and underlying stack. With infrastructure as a service, the provider takes on the physical layer while the customer typically patches the guest. A software-as-a-service provider manages its application stack, while customers still own important access, data handling, and tenant settings.',
    ['Service model', 'Customer duties'],
    [
      ['On-premises', ['App, guests, and hardware']],
      ['IaaS', ['App, guests, and access']],
      ['SaaS', ['Data, access, and settings']],
    ],
  ),
  'objective-3-2': {
    type: 'zones',
    title: 'Design for scoped communication between zones',
    caption: 'Place the public service and its data store in separate trust zones. Explicit policy limits the traffic each zone needs. Admin access follows a separate managed path with strong identity checks and logging.',
  },
  'objective-3-3': comparison(
    'The state of data changes the protection it needs',
    'Storage encryption protects copies at rest, TLS protects transport between validated endpoints, and access controls and runtime isolation protect what a process can read in use. Keep classification, access, and retention decisions attached across all three states.',
    ['Data state', 'Example protection'],
    [
      ['At rest', 'Encrypt stored copies'],
      ['In transit', 'Validate peers and use TLS'],
      ['In use', 'Limit process access'],
    ],
  ),
  'objective-3-4': {
    type: 'recovery',
    title: 'Data loss and downtime use different clocks',
    caption: 'In this example, a recoverable copy is from 08:00, service fails at 09:00, and service returns at 12:00. The one-hour data gap and three-hour outage are measured results. Compare them separately with the recovery point objective and recovery time objective.',
  },
  'objective-4-1': comparison(
    'Place each control where it can observe or act',
    'A Web Application Firewall examines HTTP traffic. Network access control checks devices as they join the network, and endpoint detection and response observes host activity. Email authentication has its own trust problem at the mail gateway.',
    ['Control location', 'Example safeguard'],
    [
      ['Web application edge', 'WAF inspects requests'],
      ['Network admission', 'NAC checks device posture'],
      ['Endpoint', 'EDR monitors activity'],
      ['Email sender identity', 'DMARC alignment policy'],
    ],
  ),
  'objective-4-2': flow(
    'Asset inventory follows an item through its life cycle',
    'Record ownership, approved software, and data handling requirements when acquiring an asset. Inventory and monitor it while in service. During retirement, remove access, sanitize or retain data according to policy, and preserve evidence of disposal.',
    [
      ['Acquire', 'Approve and inventory'],
      ['Assign', 'Owner and location'],
      ['Operate', 'Track and maintain'],
      ['Retire', 'Revoke and sanitize'],
    ],
  ),
  'objective-4-3': flow(
    'Close a vulnerability after confirming the fix',
    'A finding needs an asset match and risk-based priority. Once the owner patches, configures, or isolates the asset, check that the original condition is gone. Record verified closure or a time-limited exception with an accountable owner.',
    [
      ['Discover', 'Find affected assets'],
      ['Prioritize', 'Exposure and impact'],
      ['Remediate', 'Patch, limit, or isolate'],
      ['Verify', 'Retest and document'],
    ],
  ),
  'objective-4-4': sequence(
    'Logs become actionable after correlation and tuning',
    'Collect events with their source and clock context, normalize fields, and correlate related events. Tune alerts against known good and known suspicious cases. A quiet alert queue can reflect missing telemetry, so monitor collection health separately.',
    [
      ['Collect', 'Endpoint, app, and network logs'],
      ['Normalize', 'Consistent fields and time zones'],
      ['Correlate', 'Link related events and alert'],
      ['Review', 'Measure noise and detection gaps'],
    ],
  ),
  'objective-4-5': flow(
    'Access must be granted, reviewed, and removed',
    'Identity proofing and authentication establish who is requesting access. A role or policy scopes the rights, and audit and access reviews verify their continued need. A transfer or departure requires timely removal of old access.',
    [
      ['Establish identity', 'Proof and authentication'],
      ['Grant access', 'Approved role or policy'],
      ['Review use', 'Confirm continued need'],
      ['Revoke', 'End access and sessions'],
    ],
  ),
  'objective-4-6': flow(
    'A guarded automation workflow limits unintended impact',
    'Validate the event and input, then enforce scope with a least-privilege service identity. For a high-impact change, require approval or a bounded test. Record what happened and provide a way to stop or recover from an unexpected result.',
    [
      ['Receive event', 'Validate event source'],
      ['Check scope', 'Apply limits and policy'],
      ['Approve impact', 'Review high-risk action'],
      ['Verify result', 'Record and recover'],
    ],
  ),
  'objective-4-7': sequence(
    'Incident response moves from stabilization to learning',
    'Containment limits further harm. Eradication removes the cause and recovery restores verified service. Preserve evidence and track decisions throughout, then review root causes and update plans. Activities can overlap as the facts develop.',
    [
      ['Prepare', 'Roles, playbooks, and exercises'],
      ['Investigate', 'Validate scope and preserve facts'],
      ['Stabilize', 'Contain, eradicate, and recover'],
      ['Improve', 'Report, review, and follow up'],
    ],
  ),
  'objective-4-8': comparison(
    'Match the investigation question to the evidence',
    'Identity logs show authentication and session events. Flow records summarize observed conversations, while packet captures contain observed bytes subject to encryption and collection limits. Memory and disk artifacts can complement logs. Protect provenance and preserve originals.',
    ['Evidence', 'Question it can answer'],
    [
      ['Identity log', 'Which identity signed in?'],
      ['Flow record', 'Which peers connected?'],
      ['Packet capture', 'Which bytes were visible?'],
      ['Memory snapshot', 'What was running then?'],
    ],
  ),
  'objective-5-1': comparison(
    'Governance artifacts answer different questions',
    'A policy defines what must happen and who is accountable. A standard defines specific required criteria. A procedure explains how to carry out a task. Guidance helps people make consistent choices where judgment is still needed.',
    ['Artifact', 'Example content'],
    [
      ['Policy', 'Require secure retention'],
      ['Standard', 'Define retention period'],
      ['Procedure', 'Verify scheduled disposal'],
      ['Guideline', 'Advise safe record handling'],
    ],
  ),
  'objective-5-2': {
    type: 'risk',
    title: 'A risk matrix combines likelihood and impact',
    caption: 'This example multiplies a 1–3 likelihood rating by a 1–3 impact rating. Moving a risk down one row lowers its estimated likelihood. Moving left reduces impact. Treat ordinal scores as a prioritization aid, and document assumptions, ownership, and remaining risk.',
  },
  'objective-5-3': sequence(
    'Third-party assurance continues after signing',
    'Selection establishes what the organization will entrust to the vendor. Agreements specify performance, evidence, and escalation. Monitor results and reassess after changes, then confirm data return or disposal and access removal at exit.',
    [
      ['Assess', 'Criticality, access, and due diligence'],
      ['Agree', 'Service levels and audit rights'],
      ['Monitor', 'Evidence, exceptions, and changes'],
      ['Exit', 'Return data and revoke access'],
    ],
  ),
  'objective-5-4': flow(
    'Compliance evidence connects a rule to a working control',
    'Translate the obligation into a control and assign an owner. Collect dated evidence that the control works over its required scope, investigate deficiencies, and retest repairs. Evidence of one control does not establish compliance outside the assessed scope.',
    [
      ['Identify rule', 'Scope and obligation'],
      ['Assign control', 'Owner and frequency'],
      ['Gather evidence', 'Test and retain results'],
      ['Review gaps', 'Correct and retest'],
    ],
  ),
  'objective-5-5': comparison(
    'Use the engagement that answers the assurance question',
    'A gap analysis compares current practice with a target. An audit samples evidence against defined criteria, while a scoped penetration test assesses whether selected weaknesses are practically significant under written rules of engagement.',
    ['Engagement', 'Primary question'],
    [
      ['Gap analysis', 'What is missing?'],
      ['Audit', 'Do controls meet criteria?'],
      ['Penetration test', 'What was demonstrated?'],
    ],
  ),
  'objective-5-6': flow(
    'Measure whether awareness changes behavior',
    'Define the behavior people need to practice and make the reporting channel easy to use. Track both the quality and speed of reporting, review gaps with teams, and tailor reinforcement to their work rather than using a completion rate as the sole measure.',
    [
      ['Set behavior', 'Report concerns early'],
      ['Teach and practice', 'Use relevant scenarios'],
      ['Measure outcomes', 'Speed and useful detail'],
      ['Reinforce', 'Coach where needed'],
    ],
  ),
  'defensive-casework': sequence(
    'A defensible answer connects action to evidence',
    'In a performance-based scenario, identify the required result and constraints. Use the supplied evidence to justify the most useful next step. Check how you would tell whether the action succeeded and note any risk it leaves behind.',
    [
      ['Read the requirement', 'What outcome is being tested?'],
      ['Use the evidence', 'Which clue changes the priority?'],
      ['Choose an action', 'What solves the stated problem?'],
      ['Verify the result', 'What would confirm success?'],
    ],
  ),
  'practice-exam': flow(
    'Use practice results to direct your next study session',
    'Treat the practice score as feedback on this question set. Review wrong and guessed answers, open the objective tied to each gap, and solve a different scenario that tests the same skill.',
    [
      ['Answer', 'Use the stated context'],
      ['Review', 'Read the rationale'],
      ['Revisit', 'Open the linked lesson'],
      ['Recheck', 'Apply to a new case'],
    ],
  ),
};
