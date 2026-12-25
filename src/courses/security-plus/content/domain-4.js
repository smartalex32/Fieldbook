export default [
  {
    id: 'objective-4-1',
    title: 'Choose controls for the environment',
    summary: 'Place controls where they can stop or reveal a specific problem and check what each can see.',
    intuition: 'A block of flats has a lock at the front door, a lock at every flat, a smoke detector in every corridor and a caretaker who reads the alarms. Each one works in a different place. You choose a control by asking where the harm would pass.',
    figureAfter: 'Limit reach from the network to the process',
    conceptFigures: { 'Choose what a network control can inspect': 'rule-list', 'Use decoys as monitored evidence': 'decoy-account', 'Authenticate sending domains and handle failures': 'sender-check' },
    concepts: [
      {
        title: 'Limit reach from the network to the process',
        text: 'Segmentation separates systems so only approved traffic can cross. Access controls check who or what can perform an action.\n\nHarden a system by removing unneeded services and applying safer settings. In Windows, Group Policy distributes settings to users and computers. Security-Enhanced Linux (SELinux) applies mandatory policies that restrict what processes can access, even when ordinary file permissions would allow it.\n\nSandboxing confines a program to a limited environment. Application control governs what may run. An allowlist admits approved programs, while a blocklist rejects known unwanted ones.\n\nStart with a tested baseline for the device’s work, including approved updates. Monitor blocked actions so you can investigate unexpected changes and repair legitimate workflows.',
      },
      {
        title: 'Choose what a network control can inspect',
        text: 'A rule-based firewall compares traffic with configured rules. It reads them from top to bottom, and the first one that fits decides. A Layer 4 rule looks only at transport details such as the port. A Layer 7 rule looks at the application’s content, as far as it can be seen. A web application firewall (WAF) examines web requests according to application rules.\n\nRate limiting bounds how frequently a client can make requests. Unified threat management (UTM) combines functions such as firewalling, prevention and content inspection in one product, with shared capacity and failure dependencies.\n\nNetwork-based intrusion detection and prevention systems (NIDS and NIPS) examine network traffic for suspicious patterns. Detection generates evidence or alerts. Prevention can block traffic when positioned to enforce that decision.\n\nHost-based intrusion detection and prevention systems (HIDS and HIPS) use signals or controls within individual hosts. A wireless intrusion prevention system (WIPS) observes wireless activity and can enforce configured, authorised wireless controls.\n\nAccount for encrypted traffic and test the effect of false alarms before enabling blocking.',
      },
      {
        title: 'Check devices at enrolment, connection and use',
        text: 'Mobile device management (MDM) enrols managed phones or tablets and applies settings such as screen locking and encryption. Network access control evaluates a connection before granting network privileges. Institute of Electrical and Electronics Engineers (IEEE) 802.1X supports port-based network authentication.\n\nA captive portal asks users to complete a web step, such as accepting guest terms.\n\nEndpoint posture, also called device compliance, measures conditions such as update status and can move an unhealthy device to a restricted network.\n\nAntivirus identifies known or suspicious malicious software. Endpoint detection and response (EDR) records activity on devices and supports investigation or actions such as isolation. Extended detection and response (XDR) combines security signals and response across multiple domains, such as endpoint, email and identity.\n\nSend useful observations to monitoring and alerting so a reviewer can connect them and act.',
      },
      {
        title: 'Use decoys as monitored evidence',
        text: 'A honeypot is a decoy service or system, and a honeynet is an environment of connected decoys. A honeyfile is a planted document with no operational data.\n\nA honeytoken is a synthetic item whose use can signal suspicious activity. A canary account is a monitored decoy identity with no role in real work.\n\nThese controls expose unexpected activity and can divert attention from production assets.\n\nKeep decoys isolated from production access and attach alerts to an owner. A backup or inventory job may touch a honeyfile during normal operation. Check what produced the signal before drawing a conclusion.',
      },
      {
        title: 'Filter content at the device or a shared gateway',
        text: 'A content filter applies policy to material being sent, received or opened. Data loss prevention (DLP) identifies protected information and can warn, block or record an attempted transfer.\n\nAn agent-based filter runs on the device and can see some local actions, such as copying a file to removable storage. A centralised proxy mediates traffic that passes through it, applying common policy to many devices. It needs an authorised view of any content it inspects.\n\nChoose coverage for the actual path and give reviewers enough context to resolve legitimate transfers.',
      },
      {
        title: 'Apply checks before and after software is built',
        text: 'A repository stores code and its change history. Secrets scanning checks repository material for credentials such as tokens and keys. If a real credential was recorded, revoke or rotate it and check activity under that identity.\n\nStatic code analysis examines program text or a built artefact without executing it to flag suspicious patterns. Code signing lets a verifier check the publisher and whether the signed artefact changed. Review software behaviour and provenance as part of approval.\n\nAt runtime, input validation checks that incoming values meet expected types, ranges and formats.\n\nA session cookie is a small value a browser returns to a service to associate requests with a session. Set its attributes according to how the session should be used. With Secure it is sent only over a protected connection. With HttpOnly a script in the page cannot read it. With SameSite it is held back in some cases when the request comes from another site.\n\nEach addresses a different path by which a session can be exposed or misused.',
      },
      {
        title: 'Authenticate sending domains and handle failures',
        text: 'Sender Policy Framework (SPF) lets a receiving mail system check whether the sending host is authorised for an envelope identity.\n\nDomainKeys Identified Mail (DKIM) lets a domain sign selected message fields and content so recipients can verify them.\n\nDomain-based Message Authentication, Reporting, and Conformance (DMARC) checks whether a domain that passed one of these two tests belongs to the sender that the reader sees. This is called alignment.\n\nPublish a handling preference and review reports to find legitimate senders whose setup needs correction.\n\nBrand Indicators for Message Identification (BIMI) lets supporting mail providers display an eligible sender’s brand mark when their requirements are met, including DMARC enforcement. Continue to assess content and requests independently of the displayed logo.',
      },
    ],
    questions: [
      {
        prompt: 'A visitor needs internet access and a staff laptop needs internal access. How should admissions differ?',
        answer: 'Put visitors on an isolated guest network with a captive portal if they need to accept terms. Use 802.1X authentication and posture checks for staff access. Grant managed laptops only the reach their role requires.',
      },
      {
        prompt: 'A content rule must catch copies to removable storage and uploads through a company gateway. Where should it run?',
        answer: 'Use a device agent for local copies and a proxy or other suitable control on the upload path. Check which devices and traffic each can observe, then test with synthetic sensitive records.',
      },
      {
        prompt: 'A decoy document was opened shortly after a scheduled inventory sweep. What should a responder check?',
        answer: 'Identify the process and account that opened the file, compare timing with the sweep and correlate endpoint and network activity. If the scan caused the event, adjust placement or narrowly tune the rule while retaining evidence of unexpected use.',
      },
      {
        prompt: 'A supplier’s mail passes SPF but fails DMARC. How can both be true?',
        answer: 'SPF can pass for the envelope identity while that domain is unaligned with the visible From domain. DMARC needs an aligned passing SPF or DKIM result. Ask the authorised supplier to verify which domain it authenticates.',
      },
    ],
    sources: [
      {
        label: 'NIST — SP 800-41 Rev. 1, Guidelines on Firewalls and Firewall Policy',
        url: 'https://csrc.nist.gov/pubs/sp/800/41/r1/final',
      },
      {
        label: 'NIST — SP 800-94, Guide to Intrusion Detection and Prevention Systems',
        url: 'https://csrc.nist.gov/pubs/sp/800/94/final',
      },
      {
        label: 'NIST — SP 800-124 Rev. 2, Managing the Security of Mobile Devices',
        url: 'https://csrc.nist.gov/pubs/sp/800/124/r2/final',
      },
      {
        label: 'IEEE — 802.1X-2020, Port-Based Network Access Control',
        url: 'https://standards.ieee.org/ieee/802.1X/7345/',
      },
      {
        label: 'MITRE — D3FEND, Defensive countermeasure knowledge graph',
        url: 'https://d3fend.mitre.org/',
      },
      {
        label: 'OWASP — Input Validation Cheat Sheet',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html',
      },
      {
        label: 'OWASP — Session Management Cheat Sheet',
        url: 'https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html',
      },
      {
        label: 'IETF — RFC 7208, Sender Policy Framework',
        url: 'https://www.rfc-editor.org/info/rfc7208/',
      },
      {
        label: 'IETF — RFC 6376, DomainKeys Identified Mail Signatures',
        url: 'https://www.rfc-editor.org/info/rfc6376/',
      },
      {
        label: 'IETF — RFC 9989, Domain-Based Message Authentication, Reporting, and Conformance',
        url: 'https://www.rfc-editor.org/rfc/rfc9989.html',
      },
      {
        label: 'BIMI Group — BIMI Implementation Guide',
        url: 'https://bimigroup.org/implementation-guide/',
      },
    ],
    terms: [
      {
        term: 'Sandboxing',
        aliases: ['Sandbox'],
        definition: 'Executing a program in a constrained environment with controlled access to other resources.',
      },
      {
        term: 'Web application firewall',
        aliases: ['WAF'],
        definition: 'A control that examines web application requests and applies policy to them.',
      },
      {
        term: 'Network access control',
        aliases: ['NAC'],
        definition: 'Admitting devices to a network and assigning access based on identity, compliance or other policy signals.',
      },
      {
        term: 'Honeytoken',
        aliases: [],
        definition: 'A synthetic marker whose unexpected access or use generates a defensive signal.',
      },
      {
        term: 'Data loss prevention',
        aliases: ['DLP'],
        definition: 'Detecting and controlling the movement of protected information according to policy.',
      },
      {
        term: 'Domain-based Message Authentication, Reporting, and Conformance',
        aliases: ['DMARC'],
        definition: 'An email policy and reporting protocol that checks alignment of the visible author domain with an authenticated domain.',
      },
    ],
  },
  {
    id: 'objective-4-2',
    title: 'Account for assets from request to retirement',
    summary: 'Track what the organisation owns or depends on, who looks after it and how it leaves service.',
    intuition: 'A library knows which books it owns, who has borrowed them and which are missing. When a book is thrown away, it is also taken off the list. A list without this care is soon worth little. The same is true for laptops, programs and data.',
    figureAfter: 'Scope the assets the business depends on',
    conceptFigures: { 'Reconcile inventory against observations': 'list-against-network', 'Close access and custody at retirement': 'keep-then-wipe' },
    concepts: [
      {
        title: 'Scope the assets the business depends on',
        text: 'An asset is something the organisation depends on or needs to protect. Hardware includes physical devices, software includes installed and hosted applications, and data assets include records and their copies.\n\nThe asset management life cycle links planning, acquisition, assignment, monitoring and retirement. During planning and scoping, identify which assets are needed, who owns them, and what classification, support life and dependencies drive their controls.\n\nInclude short-lived cloud resources and service subscriptions in the scope.',
      },
      {
        title: 'Check what arrives and who takes responsibility',
        text: 'Procurement evaluates the supplier, expected security support, licence terms, replacement options and return or disposal provisions.\n\nAt acquisition, record a stable identifier, source and operating baseline, then check what arrived against what was approved.\n\nAssignment records the custodian and business owner when an asset is put into use. Accounting preserves transfers and returns, including who holds a loan device, who approves access to a dataset and which team manages a software subscription.',
      },
      {
        title: 'Reconcile inventory against observations',
        text: 'Asset tracking combines the register with evidence such as device enrolment, cloud inventory, installed versions and records of data placement.\n\nMonitoring finds assets that go unseen, become unsupported or appear without an owner. A change in an address or display name can be normal, so match on durable identifiers where available.\n\nAn unmanaged device should be investigated and its access constrained under policy. An expired software entitlement or unknown copy of financial records needs a named team to confirm its use and decide what to keep, secure or remove.',
      },
      {
        title: 'Close access and custody at retirement',
        text: 'Decommissioning removes an asset from service. Check dependencies, migrate needed records, apply retention and legal holds, and revoke associated identities, keys and licences.\n\nDisposal handles what happens to retired equipment, media and data. Clear, purge or destroy media according to its sensitivity, intended reuse and approved sanitisation method.\n\nClearing protects against simple attempts to recover the data. Purging also resists laboratory methods, and the medium can often be used again. Destruction makes it unusable.\n\nVerify the selected method and retain evidence tied to the asset identifier. Close the inventory entry after confirming that any backups, hosted copies and support accounts have an owner and a disposition.',
      },
    ],
    questions: [
      {
        prompt: 'A finance team plans to subscribe to a hosted records tool. Which asset records are needed before people start using it?',
        answer: 'Record the subscription, who administers it, what data it holds, where copies will go and which support and exit terms apply. Assign a business owner and a custodian so access review and eventual migration have accountable roles.',
      },
      {
        prompt: 'Two devices appear to have exchanged network addresses. Should you swap their inventory owners?',
        answer: 'No. Reconcile each observation with durable identifiers such as serial and enrolment records. Both addresses may be transient, while ownership follows the tracked device and its assignment history.',
      },
      {
        prompt: 'A managed laptop disappeared from monitoring for a month but is still assigned. How should the team follow up?',
        answer: 'Ask its custodian to confirm location and use, check independent enrolment and access records, and constrain access according to policy if it cannot be verified. Record the result and correct any stale assignment.',
      },
      {
        prompt: 'A device is cleared for reuse while a hosted archive under legal hold remains. Can the retirement record say that all related data was deleted?',
        answer: 'Record the verified device sanitisation separately from the hosted archive’s continued retention. Give the held copy an owner and preserve it under the applicable instructions.',
      },
    ],
    sources: [
      {
        label: 'NIST — SP 1800-5, IT Asset Management',
        url: 'https://csrc.nist.gov/pubs/sp/1800/5/final',
      },
      {
        label: 'NIST — SP 800-53 Rev. 5, System Component Inventory and Media Protection controls',
        url: 'https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final',
      },
      {
        label: 'NIST — SP 800-88 Rev. 2, Guidelines for Media Sanitization',
        url: 'https://csrc.nist.gov/pubs/sp/800/88/r2/final',
      },
    ],
    terms: [
      {
        term: 'Asset inventory',
        aliases: ['Asset register'],
        definition: 'Records of assets, their identifiers, owners, status and other operating details.',
      },
      {
        term: 'Decommissioning',
        aliases: [],
        definition: 'Removing an asset from operation while accounting for its access, dependencies and data.',
      },
      {
        term: 'Media sanitisation',
        aliases: ['Media sanitization'],
        definition: 'Making targeted data on media infeasible to recover for a specified level of effort.',
      },
    ],
  },
  {
    id: 'objective-4-3',
    title: 'Find, prioritise and verify fixes',
    summary: 'Decide which weaknesses to fix first using actual exposure and impact, then verify the repair.',
    intuition: 'The dentist finds a hole, fills it, and then lets you bite on a strip of coloured paper. Only that last step shows whether the repair fits. A security repair is not finished either before somebody has checked it.',
    figureAfter: 'Remediate and test the actual change',
    conceptFigures: { 'Make the assessment match the inventory': 'scan-coverage' },
    concepts: [
      {
        title: 'Make the assessment match the inventory',
        text: 'A vulnerability is a weakness that can compromise a system. Scan authorised assets to find missing updates, unsafe settings or unexpected software.\n\nUse Internet Protocol Address Management (IPAM), the inventory of address allocations, to reconcile which networks and owners the scan represents.\n\nA missing result might mean a device was unavailable. Check coverage as well as findings.\n\nCloud security posture management (CSPM) evaluates cloud resources and settings against security policy, such as flagging public access to an intended private store.\n\nSource code review can identify weaknesses before release, including misplaced trust in a caller or missing permission checks. Confirm which environment and version each finding describes.',
      },
      {
        title: 'Separate severity from urgency',
        text: 'Common Vulnerabilities and Exposures (CVE) identifiers distinguish disclosed vulnerabilities. The Common Vulnerability Scoring System (CVSS) describes technical severity.\n\nVersion 3.1 organises metrics into Base, Temporal and Environmental groups. Version 4.0 uses Base, Threat, Environmental and Supplemental groups, with Supplemental metrics adding context outside the score.\n\nRetain the version and metric vector, the compact record of inputs, when reproducing or comparing scores.\n\nThe Exploit Prediction Scoring System (EPSS) estimates the probability of observed exploitation activity for a published CVE in the next 30 days.\n\nThe Cybersecurity and Infrastructure Security Agency (CISA) Known Exploited Vulnerabilities (KEV) catalog records evidence of exploitation in the wild for listed flaws. Put these signals together with what you know yourself: who can reach the system, how important it is, and what already protects it.\n\nA moderate weakness on an exposed critical service can warrant earlier work than a severe one on a retired, disconnected host.',
      },
      {
        title: 'Read assessment reports for defensive decisions',
        text: 'An authorised penetration test report describes findings under an agreed scope. Review the affected asset, evidence, business consequence and any findings that combine across boundaries.\n\nCompare the report against inventories and scanner results. Suppose one weakness in authorisation affects several functions of an application. Give the underlying policy fault to one owner. Then use the report to decide how each related function will be checked.',
      },
      {
        title: 'Remediate and test the actual change',
        text: 'Remediation removes or corrects a weakness, often with a patch, configuration change or retirement. A compensating control reduces exposure while remediation is pending.\n\nTest the update on a representative system, schedule deployment, and set a rollback plan and owner. Record temporary exceptions with an expiry and a review trigger.\n\nVerify with a focused rescan or configuration check, plus an ordinary service test. Confirm the affected instances have the approved version or control and recheck any still-unreachable systems.\n\nA closed ticket should point to evidence from the running environment.',
      },
      {
        title: 'Report findings through the right channel',
        text: 'Internal reporting gives owners enough detail to act and leadership enough context to see exposure, deadlines and exceptions. External communication should use approved channels and an appropriate level of detail for recipients.\n\nA vulnerability disclosure policy defines how researchers can report an issue, what scope applies and how the organisation coordinates handling. A bounty programme may offer a reward for eligible findings.\n\nGive reports a response owner and keep sensitive evidence in the approved case record.',
      },
    ],
    questions: [
      {
        prompt: 'A scan covers an old address list. An inventory shows a new subnet and two short-lived cloud deployments. What does a clean report establish?',
        answer: 'It covers only what the scan successfully assessed. Reconcile authorised scope against IPAM and cloud inventory, then assess gaps with the appropriate permitted methods. Record coverage as well as the absence of findings.',
      },
      {
        prompt: 'A high-CVSS finding affects an isolated teaching host. A lower-severity KEV entry affects an exposed enrolment service. What should the queue reflect?',
        answer: 'Escalate the exposed, business-critical enrolment service given the known exploitation and local reachability. Verify the teaching host’s isolation and schedule its fix based on the remaining risk. Retain both severity and context in the decision.',
      },
      {
        prompt: 'A deployment tool reports a successful patch, but one instance missed the restart. What evidence closes the finding?',
        answer: 'Check the running version or effective control on each affected instance, confirm a focused rescan where appropriate and test normal service. The deployment success records delivery, while the running state establishes the fix.',
      },
      {
        prompt: 'A researcher reports a flaw by following the disclosure policy. The organisation runs no bounty. How should the team respond?',
        answer: 'Acknowledge and triage through the disclosure channel. Coordinate remediation, status and any release of details with the appropriate owners. A disclosure policy can operate without a reward programme.',
      },
    ],
    sources: [
      {
        label: 'NIST — SP 800-40 Rev. 4, Enterprise Patch Management Planning',
        url: 'https://csrc.nist.gov/pubs/sp/800/40/r4/final',
      },
      {
        label: 'FIRST — CVSS v4.0 Specification',
        url: 'https://www.first.org/cvss/v4.0/specification-document',
      },
      {
        label: 'FIRST — CVSS v3.1 Specification',
        url: 'https://www.first.org/cvss/v3.1/specification-document',
      },
      {
        label: 'FIRST — Exploit Prediction Scoring System',
        url: 'https://www.first.org/epss/',
      },
      {
        label: 'CISA — Known Exploited Vulnerabilities Catalog',
        url: 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog',
      },
      {
        label: 'CISA — Vulnerability Disclosure Policy Template',
        url: 'https://www.cisa.gov/resources-tools/resources/vulnerability-disclosure-policy-template',
      },
    ],
    terms: [
      {
        term: 'Internet Protocol Address Management',
        aliases: ['IPAM'],
        definition: 'Tracking network address allocations, ranges and related ownership.',
      },
      {
        term: 'Cloud security posture management',
        aliases: ['CSPM'],
        definition: 'Continuous assessment of cloud inventory and configuration against security expectations.',
      },
      {
        term: 'Common Vulnerability Scoring System',
        aliases: ['CVSS'],
        definition: 'A standard for describing and scoring the technical severity of vulnerabilities.',
      },
      {
        term: 'Exploit Prediction Scoring System',
        aliases: ['EPSS'],
        definition: 'A model estimating the probability of observed exploitation activity for a published vulnerability within 30 days.',
      },
      {
        term: 'Compensating control',
        aliases: [],
        definition: 'An alternative safeguard that reduces risk when a preferred or required control cannot yet be applied.',
      },
    ],
  },
  {
    id: 'objective-4-4',
    title: 'Turn telemetry into actionable alerts',
    summary: 'Choose records that can reveal a problem and send enough context for an operator to decide what to do.',
    intuition: 'A smoke detector that shrieks at every piece of toast is soon taken off the ceiling. One that stays silent in a real fire is worse. Setting up alerts means finding the place in between, and noticing when a detector has no battery.',
    figureAfter: 'Tune alerts against reviewed outcomes',
    conceptFigures: { 'Give each protocol the right job': 'flow-or-packets', 'Aggregate, retain and communicate evidence': 'quiet-source' },
    concepts: [
      {
        title: 'Collect the signals each layer can see',
        text: 'Telemetry is recorded information about system activity. Monitor computing systems for processes and resource health, applications for actions such as changes to user roles, and infrastructure for link, route and device status.\n\nAn agent runs on the monitored system and can often see local details. Agentless collection uses remote interfaces, forwarded records or network observation.\n\nCheck which layer can see each decision and how the team will notice when it stops reporting.',
      },
      {
        title: 'Give each protocol the right job',
        text: 'Syslog defines a format and architecture for sending event messages. Protect transport and record the sender and receipt time.\n\nSimple Network Management Protocol (SNMP) supports querying device state and receiving notifications. Use secure SNMP settings for authenticated and encrypted management traffic. A network management system uses these and other signals to track infrastructure health, utilisation and availability.\n\nNetFlow describes conversations through summaries such as addresses, ports, timing and byte counts.\n\nPort mirroring sends copies of selected traffic to a monitoring port. A packet analyser inspects individual packets and can answer questions flow summaries cannot, subject to encryption and capture limits.\n\nAuthorise capture scope because it can collect sensitive information.',
      },
      {
        title: 'Compare observations with an approved baseline',
        text: 'A benchmark is a documented set of configuration expectations.\n\nThe Security Content Automation Protocol (SCAP) combines specifications for expressing and automating checks and reporting results in a common form. A vulnerability scanner looks for weaknesses such as missing updates, and a benchmark scan checks whether settings meet a defined baseline.\n\nAntivirus reports signs of malicious software. Data loss prevention (DLP) reports activity that matches rules for protected information.\n\nTag evidence with the benchmark version, scan time and affected asset so operators can reproduce the assessment.',
      },
      {
        title: 'Aggregate, retain and communicate evidence',
        text: 'Log aggregation collects events from different sources.\n\nA security information and event management (SIEM) system can normalise the records, which means bringing them into one common form. It can also correlate them, which means finding the ones that belong together.\n\nPreserve originals, synchronise clocks and monitor event arrival to spot collection gaps. Archive records for the approved period with integrity and access controls.\n\nA dashboard shows current trends or coverage at a glance. A report records findings or performance for a particular period, including unresolved gaps and the source of the numbers.',
      },
      {
        title: 'Tune alerts against reviewed outcomes',
        text: 'An automated alert flags activity that matches a rule or crosses a threshold. Orchestration coordinates follow-up across tools, such as enriching a record with asset ownership and assigning a ticket.\n\nMake alerts actionable by including the affected system, why the alert fired and the expected response. Tune rules using reviewed examples and measure the impact on missed events as well as alert volume.\n\nA true positive (TP) is a correctly flagged event. A false positive (FP) is a benign event flagged by the rule. A false negative (FN) is a relevant event the rule missed.\n\nPrecision is the share of alerts that are correct, \\(\\text{precision}=\\frac{TP}{TP+FP}\\). Recall is the share of relevant events flagged, \\(\\text{recall}=\\frac{TP}{TP+FN}\\).\n\nEstimate recall with labelled examples and exercises, since a live queue contains only events that were flagged.',
      },
    ],
    questions: [
      {
        prompt: 'A dashboard shows no alerts from a branch office for three days. Which evidence would distinguish quiet activity from a failed collector?',
        answer: 'Check device health and connectivity through the network management system and compare expected event arrival times with collector records. Missing routine events or heartbeat messages indicate a visibility gap to investigate.',
      },
      {
        prompt: 'A flow record shows unusually high transfer volume. The team needs to inspect packet timing and visible protocol fields. What can help?',
        answer: 'Use a scoped, authorised mirrored capture and packet analyser. Flow records identify conversations and volumes. Packet captures expose individual packets where the monitoring point and encryption permit.',
      },
      {
        prompt: 'A test identifies 12 relevant events. A rule flags nine of them and six benign events. What is the rule\'s precision?',
        answer: 'Of 15 flagged events, nine are relevant. Precision is \\(9/(9+6)=0.60\\).',
      },
      {
        prompt: 'A test identifies 12 relevant events. A rule flags nine of them and six benign events. What is the rule\'s recall?',
        answer: 'The rule finds nine of 12 relevant events. Recall is \\(9/12=0.75\\). Review the three misses alongside false alerts before changing the rule.',
      },
      {
        prompt: 'A scanner shows a benchmark failure while antivirus shows no detections. What should the operator conclude?',
        answer: 'The benchmark found a setting outside the approved baseline, which needs validation and remediation or an exception. Antivirus reports a different kind of evidence about malicious software. Review each signal in context.',
      },
    ],
    sources: [
      {
        label: 'NIST — SP 800-92, Guide to Computer Security Log Management',
        url: 'https://csrc.nist.gov/pubs/sp/800/92/final',
      },
      {
        label: 'NIST — Security Content Automation Protocol',
        url: 'https://csrc.nist.gov/projects/security-content-automation-protocol',
      },
      {
        label: 'IETF — RFC 5424, The Syslog Protocol',
        url: 'https://www.rfc-editor.org/info/rfc5424/',
      },
      {
        label: 'IETF — RFC 3411, Architecture for SNMP Management Frameworks',
        url: 'https://www.rfc-editor.org/info/rfc3411/',
      },
      {
        label: 'IETF — RFC 3954, Cisco Systems NetFlow Services Export Version 9',
        url: 'https://www.rfc-editor.org/rfc/rfc3954.html',
      },
    ],
    terms: [
      {
        term: 'Security information and event management',
        aliases: ['SIEM'],
        definition: 'A system that collects and correlates security telemetry across sources for analysis and reporting.',
      },
      {
        term: 'Security Content Automation Protocol',
        aliases: ['SCAP'],
        definition: 'A suite of specifications for expressing, evaluating and reporting security configuration and vulnerability information.',
      },
      {
        term: 'Port mirroring',
        aliases: [],
        definition: 'Copying selected network traffic to a monitoring interface.',
      },
      {
        term: 'Alert precision',
        aliases: ['Precision'],
        definition: 'The proportion of alerts that correctly identify relevant events.',
      },
      {
        term: 'Detection recall',
        aliases: ['Recall'],
        definition: 'The proportion of relevant events that the detection flags.',
      },
    ],
  },
  {
    id: 'objective-4-5',
    title: 'Give the right identity the right access',
    summary: 'Verify identities and decide what access each account needs as its responsibilities change.',
    intuition: 'A hotel gives you a card for your room and for the days you have paid. When you move to another room, the old card stops working. Nobody collects cards for every room they ever slept in. Access rights should be handled like that.',
    figureAfter: 'Establish identity and keep the account current',
    conceptFigures: { 'Plan for authentication and recovery': 'passkey-challenge', 'Decide how permissions are granted': 'one-shift' },
    concepts: [
      {
        title: 'Establish identity and keep the account current',
        text: 'Identity and access management (IAM) governs who or what can use resources. Identity proofing establishes that an applicant corresponds to a claimed real-world identity at enrolment.\n\nAuthentication verifies control of an accepted authenticator at sign-in. Authorisation decides what that identity can do.\n\nProvisioning creates the account and assigns approved permissions.\n\nWhen a person moves roles, remove obsolete grants and assess any combination of permissions that lets one person perform incompatible duties.\n\nDeprovisioning withdraws access when it is no longer needed. Consider sessions, tokens, delegated permissions, connected services and ownership of work that must remain available.',
      },
      {
        title: 'Distinguish sign-in, directory access and delegated access',
        text: 'Federation lets one system rely on identity information from a trusted provider. Single sign-on (SSO) lets a person use an established sign-in session for several applications.\n\nSecurity Assertion Markup Language (SAML) defines signed assertions that can convey authentication information and attributes from an identity provider to a service. The service checks who issued the assertion, who can use it and when it expires.\n\nLightweight Directory Access Protocol (LDAP) lets applications query or update a directory of users and groups and can support authentication to that directory.\n\nWith OAuth 2.0 a user can allow one application to reach something at another, for example to read a calendar. The application gets an access token with limited rights and never sees the password. OpenID Connect (OIDC) adds an authentication layer to OAuth 2.0, with an identity token for the client.\n\nApply the validation rules specific to each assertion or token and tie access to the intended service.',
      },
      {
        title: 'Match the account type to its work',
        text: 'A user account represents a person performing daily tasks. A privileged account can change protected settings or reach sensitive resources.\n\nGlobal privileges span an environment or tenant, while local privileges apply in a narrower system boundary. Use separate identities where needed for administration and review the actual reach of each grant.\n\nA service account represents software and should have a named owner, a defined purpose and controlled credentials.\n\nA third-party account represents an external worker or provider and needs a sponsor, scope and expiry.\n\nAn emergency access account keeps a controlled administrative path available when ordinary access fails. Limit who can use it, alert on use and test the path under planned conditions.',
      },
      {
        title: 'Plan for authentication and recovery',
        text: 'Multifactor authentication (MFA) requires different factor types, such as something you know, have or are. A hard token is a physical authenticator, such as a security key. A soft token uses software on a device.\n\nA one-time password (OTP) is usable for a single authentication within its validity conditions.\n\nA biometric uses a physical characteristic such as a fingerprint, commonly to unlock a device-held authenticator.\n\nA backup code is a pre-issued recovery secret. Protect recovery because it can grant access when the normal factor is unavailable.\n\nPasswordless authentication avoids a memorised password at sign-in.\n\nA passkey is a pair of keys that belongs to one service. The service sends a new random value, called a challenge. After the user approves on the device, the private key signs it. A false website cannot use the passkey of the real one, so this resists phishing.\n\nEvaluate the entire sign-in and recovery policy when deciding which factors an account actually requires.',
      },
      {
        title: 'Decide how permissions are granted',
        text: 'Rule-based access applies conditions such as device state or network context. Role-based access grants permissions through job roles.\n\nTime-based access restricts actions to a permitted schedule. Mandatory access control follows centrally enforced policy, often based on classifications and subject authorisations.\n\nDiscretionary access control allows an owner or delegated subject to share a resource within policy.\n\nJust-in-time access grants temporary permission for a current need and removes it after use or expiry.\n\nAn administrative or business policy states who may approve access and why. Logical or technical policy enforces that decision in systems.\n\nAccess reviews compare actual grants and use against current need. Record who approved a correction and verify withdrawal for overdue or unnecessary access.',
      },
      {
        title: 'Use password policy to reduce predictable failures',
        text: 'Encourage long, unique passwords and password managers that generate and store strong secrets. Monitor known compromised credentials and reject common or compromised choices.\n\nUsed strictly, a rule such as “one capital, one digit, one symbol” often leads to predictable passwords like Summer2026!. Length and a check against known bad passwords help more. A password that is used twice puts the second service in danger when the first one loses it.\n\nPassword age is elapsed time since a change. Expiration is a rule for when use stops.\n\nCurrent guidance from the National Institute of Standards and Technology (NIST) calls for a change when there is evidence of compromise. It advises against routine forced changes of memorised passwords.\n\nAccount auditing checks account status, activity and sensitive changes. A policy report compares configured and observed controls with requirements, such as screening, exceptions and recovery options.\n\nAvoid recording password values in audit evidence.',
      },
    ],
    questions: [
      {
        prompt: 'A scheduling tool needs permission to read selected calendar entries and also needs to identify its signed-in user. Which standards address those two needs?',
        answer: 'Use OAuth 2.0 for delegated calendar access with a limited scope. Use OpenID Connect to authenticate the user through the provider. Validate each token for its own intended recipient and purpose.',
      },
      {
        prompt: 'A contractor left, and their identity provider login was disabled. What additional checks matter?',
        answer: 'Check active sessions, third-party service identities, delegated grants and connected applications for remaining access. Revoke it where needed and transfer ownership of shared work to an approved account.',
      },
      {
        prompt: 'A sensitive change is authorised for a technician for the next thirty minutes. Which access model best expresses the grant?',
        answer: 'Use just-in-time access with an approved purpose, narrow scope and automatic expiry. The time window bounds the elevated grant. Review the completed action through the audit record.',
      },
      {
        prompt: 'An organisation discovers a user’s current password in a compromised credential feed. What action follows a risk-based password policy?',
        answer: 'Verify the finding using an approved method, require a password change where compromise is evidenced and review affected sessions or reuse. Offer a unique generated password or an approved passwordless option. Record actions without preserving the exposed secret.',
      },
    ],
    sources: [
      {
        label: 'NIST — SP 800-63-4, Digital Identity Guidelines',
        url: 'https://pages.nist.gov/800-63-4/',
      },
      {
        label: 'NIST — SP 800-63B-4, Authentication and Authenticator Management',
        url: 'https://pages.nist.gov/800-63-4/sp800-63b.html',
      },
      {
        label: 'NIST — SP 800-53 Rev. 5, Access Control and Identification and Authentication controls',
        url: 'https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final',
      },
      {
        label: 'OASIS — Assertions and Protocols for SAML V2.0',
        url: 'https://docs.oasis-open.org/security/saml/v2.0/saml-core-2.0-os.pdf',
      },
      {
        label: 'IETF — RFC 4511, Lightweight Directory Access Protocol',
        url: 'https://www.rfc-editor.org/info/rfc4511/',
      },
      {
        label: 'IETF — RFC 6749, The OAuth 2.0 Authorization Framework',
        url: 'https://www.rfc-editor.org/info/rfc6749/',
      },
      {
        label: 'IETF — RFC 9700, Best Current Practice for OAuth 2.0 Security',
        url: 'https://www.rfc-editor.org/info/rfc9700/',
      },
      {
        label: 'OpenID Foundation — OpenID Connect Core 1.0',
        url: 'https://openid.net/specs/openid-connect-core-1_0.html',
      },
    ],
    terms: [
      {
        term: 'Identity proofing',
        aliases: [],
        definition: 'Establishing a claimed identity during enrolment using appropriate evidence and verification.',
      },
      {
        term: 'Federation',
        aliases: [],
        definition: 'An arrangement in which a service relies on identity information conveyed by a trusted identity provider.',
      },
      {
        term: 'Single sign-on',
        aliases: ['SSO'],
        definition: 'Using one established authentication session to access multiple services.',
      },
      {
        term: 'Multifactor authentication',
        aliases: ['MFA'],
        definition: 'Authentication that uses at least two distinct factor types.',
      },
      {
        term: 'Passkey',
        aliases: ['Passkeys'],
        definition: 'A service-bound public-key credential for passwordless sign-in.',
      },
      {
        term: 'Just-in-time access',
        aliases: ['JIT access'],
        definition: 'An approved grant of narrowly scoped access for a limited period of need.',
      },
    ],
  },
  {
    id: 'objective-4-6',
    title: 'Automate repeatable security work',
    summary: 'Automate routine steps that have clear rules and keep a person involved where decisions or failures need judgement.',
    intuition: 'A dishwasher does the same work every evening, and nobody has to stand beside it. It also stops when the door is open. And pressing the button twice does not make it wash twice. Good automation has these three qualities: it repeats, it has limits, and it survives a second press.',
    figureAfter: 'Build a safe path through failures and retries',
    conceptFigures: { 'Map the workflow before automating it': 'new-joiner', 'Bound the decisions made with artificial intelligence': 'ask-first' },
    concepts: [
      {
        title: 'Map the workflow before automating it',
        text: 'Automation carries out a repeatable step according to defined logic. Orchestration coordinates steps across connected tools.\n\nSecurity operations (SecOps) teams may script user provisioning from an approved roster, resource provisioning from a reviewed template, and ticket creation from a validated alert.\n\nDesired-state management compares actual settings with an approved baseline and reports or corrects drift. Anomaly detection flags a departure from expected behaviour for review.\n\nBefore you automate, write the workflow down. This is called process engineering. Note what starts it, what it needs, who decides, how you recognise success, and what happens in special cases.\n\nFor a new-joiner workflow, record who approves access before wiring the roster, identity directory and ticketing system together.',
      },
      {
        title: 'Build a safe path through failures and retries',
        text: 'Guardrails are constraints that keep automation within its authorised purpose. Use narrow service permissions, validated inputs, explicit scopes, rate limits and review for high-impact changes.\n\nAutomation logic should record why a decision was made and distinguish completed steps from pending work.\n\nAn idempotent step can run again without duplicating its effect. Use a stable request identifier so retries do not create another account or ticket.\n\nProcess risks include partial completion, stale data and broad unintended changes.\n\nTest in a non-production environment, deploy to a limited group first, and provide a safe pause or rollback path.\n\nCheck whether the cost of integration, maintenance and monitoring fits the time saved. Added branches and dependencies increase complexity and can make failures harder to resolve.',
      },
      {
        title: 'Connect security checks to software delivery',
        text: 'Continuous integration (CI) runs repeatable checks when changes are integrated. Continuous deployment (CD) delivers accepted changes automatically through a defined path.\n\nSecurity teams can include code and dependency checks, test policy for infrastructure templates and preserve approval and deployment evidence. A failing control can stop a release or route an exception to a named owner.\n\nSecurity orchestration, automation and response (SOAR) can coordinate alert enrichment, ticket routing and authorised containment actions.\n\nTest each integration with synthetic records. Check how tool outages are surfaced and which parts of the workflow can continue safely.',
      },
      {
        title: 'Bound the decisions made with artificial intelligence',
        text: 'Artificial intelligence (AI) systems can assist in several ways. A chatbot can summarise a ticket or retrieve approved guidance. Predictive analysis estimates future conditions, such as which processing queues may exceed capacity.\n\nAn AI-augmented baseline learns patterns such as usual sign-in volumes by time of day and helps flag changes.\n\nAn agentic system can select and carry out steps through connected tools within a delegated goal.\n\nValidate outputs against source evidence and restrict tool permissions. Treat ticket text, retrieved documents and model output as untrusted inputs.\n\nKeep account suspension and other high-impact actions gated by authorised review, and log what information and approvals led to action. Reassess the baseline after changes in normal work.',
      },
      {
        title: 'Measure outcomes and improve the process',
        text: 'Set a baseline for time, errors, cost and downtime before deployment. Faster provisioning can save operator time and improve productivity. Desired-state checks help enforce baselines consistently.\n\nEarlier detection and ticket routing support proactive work, and a tested rollback can reduce downtime.\n\nMeasure outcomes alongside rework, improper grants, missed cases and manual review load.\n\nUse those measures for continuous improvement. Compare several releases or operating periods and find the step where cases stall. Change one part of the workflow at a time, so that the effect is visible.',
      },
    ],
    questions: [
      {
        prompt: 'A roster import created a user but timed out before writing the completion record. How should a retry behave?',
        answer: 'Look up the stable request and user identifiers, verify the existing account and apply only missing approved steps. Record completion once the account, grants and evidence match the request.',
      },
      {
        prompt: 'A template check finds an unexpected public setting in a release. What should the delivery workflow do?',
        answer: 'Hold the release and assign the evidence to its owner. Require the configuration to be corrected or a documented exception to be approved, then rerun checks before deployment.',
      },
      {
        prompt: 'An AI assistant recommends suspending several user accounts after reading a ticket. What can it safely contribute to the decision?',
        answer: 'It can collect approved evidence, summarise why the accounts were flagged and route the case to a reviewer. Verify the claim against trusted telemetry and use an approved decision path before changing access.',
      },
      {
        prompt: 'Automated ticket routing saves six staff hours a week but increases unassigned urgent cases. How should the team evaluate it?',
        answer: 'Compare resolution time and urgency handling against the previous workflow. Add an exception route with a clear owner and measure both saved hours and urgent cases that wait too long. Review the change after another reporting period.',
      },
    ],
    sources: [
      {
        label: 'NIST — SP 800-218, Secure Software Development Framework',
        url: 'https://csrc.nist.gov/pubs/sp/800/218/final',
      },
      {
        label: 'NIST — AI Risk Management Framework',
        url: 'https://www.nist.gov/itl/ai-risk-management-framework',
      },
      {
        label: 'NIST — SP 800-61 Rev. 3, Incident Response Recommendations and Considerations',
        url: 'https://csrc.nist.gov/pubs/sp/800/61/r3/final',
      },
    ],
    terms: [
      {
        term: 'Orchestration',
        aliases: ['Security orchestration'],
        definition: 'Coordinating an ordered workflow across tools, systems and approval steps.',
      },
      {
        term: 'Idempotence',
        aliases: ['Idempotent'],
        definition: 'The property that repeating an operation has the same intended effect as applying it once.',
      },
      {
        term: 'Continuous integration',
        aliases: ['CI'],
        definition: 'Integrating and checking changes frequently through an automated build and test process.',
      },
      {
        term: 'Continuous deployment',
        aliases: ['CD'],
        definition: 'Automatically deploying changes that satisfy the delivery workflow’s checks.',
      },
      {
        term: 'Security orchestration, automation and response',
        aliases: ['SOAR'],
        definition: 'Coordinating security tools and automating authorised portions of operational response workflows.',
      },
    ],
  },
  {
    id: 'objective-4-7',
    title: 'Respond to an incident and learn from it',
    summary: 'Prepare for incidents, preserve what happened, restore service safely and use the evidence to improve.',
    intuition: 'A pipe bursts. First you turn off the water. Then you find the crack, repair it, dry the floor and turn the water on again room by room. Afterwards you ask why nobody noticed the old pipe. Responding to an incident follows the same thought.',
    figureAfter: 'Contain harm and coordinate sensitive decisions',
    conceptFigures: { 'Preserve evidence and document custody': 'chain-of-custody', 'Restore service and keep stakeholders informed': 'back-in-phases' },
    concepts: [
      {
        title: 'Prepare people and processes before an alert',
        text: 'Incident response coordinates work when events threaten systems, information or operations. Assign an incident lead, technical responders, service owners and communication contacts.\n\nA playbook records decisions, handoffs and actions for a class of incidents. Train staff to recognise and report events, then test how the playbook works.\n\nA tabletop exercise walks participants through decisions using a discussion. A simulation adds staged events or tool activity so teams can practise under realistic conditions.\n\nThe incident response guidance of the National Institute of Standards and Technology (NIST) connects preparation to ongoing risk management. Detection, response and recovery each teach something that improves the next round. Teams may investigate and contain in parallel as evidence changes.',
      },
      {
        title: 'Identify the incident and form a working scope',
        text: 'Detection uses telemetry and reports to identify events requiring review. Internal advisories can come from teams that see an issue in their environment. External advisories can come from providers, government bodies or partners.\n\nCompare their affected versions and time periods with local exposure.\n\nThreat hunting proactively searches available evidence for a defined suspicious pattern, such as unexplained privileged changes after an alert elsewhere.\n\nMITRE’s Adversarial Tactics, Techniques, and Common Knowledge (ATT&CK) provides shared labels for behaviours that responders can map to observed evidence and use to review detection coverage.\n\nRecord a timeline and separate observations from interpretations. Decide what is affected, what remains uncertain, how severe the impact could be and who has authority for the first response.',
      },
      {
        title: 'Preserve evidence and document custody',
        text: 'Digital forensics collects and analyses digital material to answer scoped questions. Preservation protects relevant records from alteration or routine deletion. Hashes, which are fixed-length digests of content, support integrity checks.\n\nA chain of custody documents who collected, held, transferred and examined each item, when they did so and why.\n\nElectronic discovery, or e-discovery, identifies and preserves potentially relevant electronic information for a legal process and supports its authorised collection, review and production. Work with counsel to define scope and access, and use verified copies for analysis where possible.',
      },
      {
        title: 'Contain harm and coordinate sensitive decisions',
        text: 'Containment limits the spread or impact of an incident. Quarantine or isolation restricts a device, account or artefact while responders investigate.\n\nCoordinate with the service owner so isolation protects critical work and preserves evidence where feasible. Record the time, action, expected impact and review point.\n\nIf an extortion incident raises the question of negotiation, escalate to designated leadership and counsel, with authorised specialist and law enforcement coordination as appropriate.\n\nThey assess applicable restrictions, authority and consequences. Keep responders focused on protecting services, preserving facts and evaluating recovery options.',
      },
      {
        title: 'Restore service and keep stakeholders informed',
        text: 'Eradication removes the conditions allowing the incident to continue or recur, such as an unsafe setting or exposed credential.\n\nRecovery returns verified systems and data to operation in phases. Confirm that the corrective controls work, that restored records are consistent and that monitoring is back before closing the case.\n\nIdentify stakeholders early, including service owners, affected customers and, where appropriate, law enforcement.\n\nMandatory notification and external reporting depend on applicable obligations and thresholds. Have the designated reporting owner track deadlines and approved communication channels.\n\nCommunicate verified impact and update recipients as evidence changes.',
      },
      {
        title: 'Turn the incident record into improvements',
        text: 'A lessons-learned review asks which decisions and controls helped, where detection or response slowed, and which assumptions failed. Root cause analysis examines contributing technical and organisational conditions.\n\nA post-incident report (PIR) records scope, timeline, impact, evidence-backed conclusions and approved corrective actions.\n\nGive each action an owner, due date and verification method, then test the relevant playbook change.',
      },
    ],
    questions: [
      {
        prompt: 'A provider advisory names a version used in the organisation, but local monitoring has no alerts. What should the team do?',
        answer: 'Confirm which instances actually ran that version, check the relevant time range and assess available evidence for the described conditions. Record collection gaps and escalate according to impact and confidence. An advisory can justify investigation before an alert fires.',
      },
      {
        prompt: 'A responder wants to isolate a critical device that may contain evidence held in memory. How should the incident lead decide?',
        answer: 'Weigh ongoing harm, safety and service impact with the service owner and forensic specialist. Choose an authorised containment or preservation sequence and document timing, evidence risks and the decision. The safest action can depend on whether the device controls a physical process.',
      },
      {
        prompt: 'A public update is due, and the scope of customer impact is still being investigated. What belongs in the update?',
        answer: 'Use the approved reporting channel and share verified facts, remaining uncertainty and any agreed customer actions. Track mandatory deadlines with the reporting owner and schedule follow-up as the impact becomes clearer.',
      },
      {
        prompt: 'A review finds that each team assumed another would revoke a service credential. What improvement belongs in the incident report?',
        answer: 'Assign a single accountable owner and explicit backup for revocation and verification. Update the playbook, test the handoff and record the evidence needed to show that the improvement works.',
      },
    ],
    sources: [
      {
        label: 'NIST — SP 800-61 Rev. 3, Incident Response Recommendations and Considerations',
        url: 'https://csrc.nist.gov/pubs/sp/800/61/r3/final',
      },
      {
        label: 'NIST — SP 800-86, Integrating Forensic Techniques into Incident Response',
        url: 'https://csrc.nist.gov/pubs/sp/800/86/final',
      },
      {
        label: 'CISA — StopRansomware Guide',
        url: 'https://www.cisa.gov/stopransomware/ransomware-guide',
      },
      {
        label: 'MITRE — ATT&CK, Adversary behaviour knowledge base for defensive analysis',
        url: 'https://attack.mitre.org/',
      },
    ],
    terms: [
      {
        term: 'Tabletop exercise',
        aliases: ['Tabletop'],
        definition: 'A discussion-based exercise in which participants work through decisions during a simulated scenario.',
      },
      {
        term: 'Threat hunting',
        aliases: [],
        definition: 'Proactively examining telemetry for evidence of suspicious activity using a scoped question or hypothesis.',
      },
      {
        term: 'Chain of custody',
        aliases: [],
        definition: 'A record of an evidence item’s collection, possession, transfer and access.',
      },
      {
        term: 'Electronic discovery',
        aliases: ['E-discovery'],
        definition: 'Handling potentially relevant electronic information for a legal proceeding or related process.',
      },
      {
        term: 'Post-incident report',
        aliases: ['PIR'],
        definition: 'A record of incident scope, impact, response decisions and corrective actions after the event.',
      },
    ],
  },
  {
    id: 'objective-4-8',
    title: 'Reconstruct events from independent evidence',
    summary: 'Use records from separate sources to build a timeline and explain what the evidence cannot establish.',
    intuition: 'Three neighbours each saw something last night: one heard a door, one saw a car, one found the gate open. None of them knows the whole story. Put their times side by side and check their clocks, and a story appears. Logs are such neighbours.',
    figureAfter: 'Parse and correlate a defensible timeline',
    conceptFigures: { 'Choose sources that can support the claim': 'three-witnesses', 'Select the image that answers the question': 'files-or-whole-disk' },
    concepts: [
      {
        title: 'Find records of identity, access and change',
        text: 'Logical access and accounting logs record digital actions such as starting a session, opening a protected resource or using a feature. Physical access and accounting records include badge events and visitor records.\n\nAuthentication logs show sign-in outcomes and factors used. Audit logs record changes and accountable actions, such as assigning a permission.\n\nAn application log can provide a request or transaction identifier. A server log can show the service and host that handled the request.\n\nDevice logs can record configuration or hardware events, while endpoint telemetry tracks activity such as processes and file changes on a computer.\n\nCommunication traces can show mail routing or delivery. Network logs may show connection and policy decisions.\n\nMetadata describes an item, such as its timestamp, author, source or size. Verify what the sender means by each field before joining records.',
      },
      {
        title: 'Choose sources that can support the claim',
        text: 'A vulnerability scan can show which weakness was present at assessment time. Automated reports and dashboards summarise findings, so check their timestamps, filters and underlying data. Security tools may hold the original alert and supporting observations.\n\nSurveillance footage can corroborate physical presence where collection is authorised and clocks can be reconciled. Badge and video records describe observed events and may leave gaps in who performed a separate account action.\n\nNetFlow and Internet Protocol Flow Information Export (IPFIX) records summarise traffic, such as endpoint addresses, ports, timing and volumes.\n\nPacket captures record packets observed from a particular point and can expose more timing and protocol detail. Encryption, sampling and limited collection points constrain what each source can establish.',
      },
      {
        title: 'Preserve files and logs before drawing conclusions',
        text: 'Collect within the approved scope and record the origin, collection time and method. Secure originals and work from verified copies.\n\nCompute a cryptographic digest when collecting an item and compare it with the copy before analysis. A matching digest supports byte-level integrity relative to the reference.\n\nEvaluate the trustworthiness and completeness of the source separately.\n\nProtect logs from editing and routine deletion using restricted archival storage, retention and an evidence record. Identify clock offsets, export filters and gaps.\n\nRecord transfers in the chain of custody so findings can be traced to the preserved material.',
      },
      {
        title: 'Select the image that answers the question',
        text: 'A system image captures system state for investigation. A memory dump captures the contents of working memory, which can change quickly or disappear at shutdown. It may contain sensitive data and requires controlled handling.\n\nA bit-level copy can preserve the addressable storage contents, including unallocated areas that a normal file copy omits.\n\nA snapshot captures a point-in-time view of selected storage or virtual system state.\n\nConfirm whether it includes memory, whether an application was able to finish writes, and which disks and services were in scope.\n\nChoose collection based on evidence volatility, authorisation, safety and the question being asked. Record what the method omitted so later reviewers can assess the limits.',
      },
      {
        title: 'Parse and correlate a defensible timeline',
        text: 'Log parsing extracts fields such as time, actor, action and result. Use structured fields when available and documented parsing rules for free text.\n\nPreserve original values alongside normalised ones. Convert timestamps to a common time reference, account for offsets and timestamp precision, and join records by stable identifiers when possible.\n\nCount the lines that are broken, doubled or missing. Otherwise a filter can change the result without anyone noticing.\n\nFor example, a role change and a download may share a request identifier across application records. Check whether authentication and storage events support the sequence.\n\nIf a network address is the only link, document that shared devices or address reuse may weaken the attribution.',
      },
      {
        title: 'Involve the people who can validate context',
        text: 'Human Resources (HR) can confirm employment dates and relevant personnel processes. The accounts or finance team can verify whether a payment or account change was expected.\n\nIdentity administrators can explain who sponsored a technical account and how its permissions changed. Legal counsel can advise on preservation, use and disclosure of sensitive evidence.\n\nGive each stakeholder the minimum relevant evidence and state which facts need corroboration.',
      },
    ],
    questions: [
      {
        prompt: 'A privileged account downloads a report just after a visitor badges into the office. What evidence would you seek before attributing the download?',
        answer: 'Compare authentication, endpoint and application records using the session or request identifier. Check whether physical access records and authorised footage support the person’s presence. A nearby badge event alone leaves multiple possible explanations.',
      },
      {
        prompt: 'A server may hold short-lived process evidence. A storage snapshot is already available. Which collection could add information?',
        answer: 'An approved memory capture could preserve volatile process state, which a storage-only snapshot omits. Check the snapshot’s actual scope, consider the collection effect on the system, and record who authorised and performed the capture.',
      },
      {
        prompt: 'A copied log has the same digest as the original export. Can an analyst conclude that no events are missing?',
        answer: 'The match supports the conclusion that the copied bytes equal the export. Check collection settings, time range, upstream outages and filters to determine whether the export covers the expected events.',
      },
      {
        prompt: 'A dashboard says a refund followed a permission change, but the two event sources use different time zones. What establishes the order?',
        answer: 'Retrieve original records, determine the clock offset and timestamp precision for each, and normalise a working copy to a common reference. Correlate request or transaction identifiers with the accounts team. Report ambiguity if the available time precision leaves the order uncertain.',
      },
    ],
    sources: [
      {
        label: 'NIST — SP 800-86, Integrating Forensic Techniques into Incident Response',
        url: 'https://csrc.nist.gov/pubs/sp/800/86/final',
      },
      {
        label: 'NIST — SP 800-92, Guide to Computer Security Log Management',
        url: 'https://csrc.nist.gov/pubs/sp/800/92/final',
      },
      {
        label: 'NIST — SP 800-53 Rev. 5, Audit and Accountability controls',
        url: 'https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final',
      },
      {
        label: 'IETF — RFC 7011, Specification of the IPFIX Protocol',
        url: 'https://www.rfc-editor.org/info/rfc7011/',
      },
      {
        label: 'IETF — RFC 3954, Cisco Systems NetFlow Services Export Version 9',
        url: 'https://www.rfc-editor.org/rfc/rfc3954.html',
      },
    ],
    terms: [
      {
        term: 'Internet Protocol Flow Information Export',
        aliases: ['IPFIX'],
        definition: 'A standard protocol for exporting records about network traffic flows.',
      },
      {
        term: 'Metadata',
        aliases: [],
        definition: 'Descriptive information about data or an event, such as its time, size or source.',
      },
      {
        term: 'Memory dump',
        aliases: ['Memory capture'],
        definition: 'A capture of working memory for inspection at a specific time.',
      },
      {
        term: 'Bit-level copy',
        aliases: ['Bitstream image'],
        definition: 'A copy of addressable storage that can include areas outside allocated files.',
      },
      {
        term: 'Log parsing',
        aliases: [],
        definition: 'Extracting fields and values from log entries for consistent search, comparison or correlation.',
      },
    ],
  },
];
