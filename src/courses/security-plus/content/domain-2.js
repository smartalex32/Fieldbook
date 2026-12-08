export default [
  {
    id: 'objective-2-1',
    title: 'Decide which weaknesses need attention first',
    summary: 'Separate a potential cause of harm from a weakness and its business consequences. Use intelligence and severity records to decide what to fix first.',
    concepts: [
      {
        title: 'A threat, a weakness, and a consequence',
        text: 'A threat is a circumstance or event that could cause harm, such as unauthorised use of a billing account. A vulnerability is a weakness that makes harm possible, such as a billing account whose permissions were never removed. Likelihood describes how plausible the event is for a given system over a stated period. Impact describes the consequence if it occurs, such as fraudulent payments and delayed reconciliations.\n\nVulnerabilities can come from software or hardware defects, insecure configuration, weak design, and gaps in human or organisational processes. A software update can fix an application bug. A better offboarding process fixes the recurring failure to remove permissions. Record assumptions and revisit the assessment when exposure or controls change.',
      },
      {
        title: 'Turn a feed into intelligence',
        text: 'A threat feed is a recurring delivery of observations, such as suspicious domain names or notices of active exploitation, meaning real-world use of a weakness by attackers. Intelligence interprets observations to support a decision. Sources include internal incident logs, vendor advisories, government reports, sector sharing groups, and commercial research. Record when the information was seen, what it applies to, and how confident the source is.\n\nAn intelligence life cycle starts with a question, collects relevant data, processes it into a usable form, analyses it, distributes findings, and uses feedback to improve the next cycle. For example, a library asks whether a widely reported issue affects its catalogue, checks its own inventory, and sends a scoped recommendation to the service owner. Reassess when new evidence appears and retire old indicators that no longer have value. Separately, a threat can change over its own life cycle. A vulnerability advisory may be followed by reports of active abuse, a patch, and a decline in reports as systems are fixed. Update monitoring and maintenance priorities as that evidence changes.',
      },
      {
        title: 'Read the identifier and the score separately',
        text: 'A Common Vulnerabilities and Exposures (CVE) identifier lets teams refer to a specific publicly recorded vulnerability across tools and vendor advisories. Compare the affected product, versions, and configuration conditions with the asset inventory before deciding that a record applies.\n\nThe Common Vulnerability Scoring System (CVSS) rates technical severity on a scale from zero to ten. In version 4.0, Base metrics describe intrinsic characteristics, Threat metrics add information such as exploit maturity, and Environmental metrics reflect a specific deployment and its requirements. Supplemental metrics add context without changing the score. A vector is the compact record of metric choices behind the score. Keep the vector and version so reviewers can see what the number represents.',
      },
      {
        title: 'Prioritise with deployment evidence',
        text: 'Prioritisation sets the order and urgency of remediation, the work of reducing or removing a weakness. Compare severity with business impact, reachable exposure, protections already in place, and evidence of exploitation. The Cybersecurity and Infrastructure Security Agency (CISA) publishes its Known Exploited Vulnerabilities (KEV) catalog to identify vulnerabilities with evidence of exploitation in the wild. Presence is evidence to weigh, and absence leaves exploitation status open.\n\nStart with the exposed systems that matter to the business. If a fix needs testing, an interim measure such as restricting access can reduce the exposed paths. Assign an owner and deadline, verify the fix, and update the inventory and risk decision so the same item does not keep returning as unresolved.',
      },
    ],
    questions: [
      { prompt: 'A 9.8 flaw appears on an isolated test machine. An actively exploited 7.5 flaw affects a public appointment system. Which item should the team investigate for immediate containment?', answer: 'Investigate the public appointment system first because it combines exposure, observed exploitation, and business consequence. Verify that it runs an affected version and restrict exposure or apply the fix. Schedule the isolated system and verify that its isolation holds.' },
      { prompt: 'A bulletin lists a CVE and your scanner lists the same identifier. What still needs checking before assigning a fix?', answer: 'Check the actual product build, settings, and vendor affected range. Then determine where it is reachable, what it supports, and which protections and fixes apply. Matching identifiers connects the reports to the same issue.' },
      { prompt: 'A domain in a feed appeared in one old connection record. What work turns that match into a decision?', answer: 'Check the observation date and reliability, whether the domain was still associated with the reported behaviour, and what the device did around the connection. Decide whether to investigate or block based on corroboration, and feed the outcome back into the next review.' },
      { prompt: 'A shared account remains active after staff leave. What control weakness does this show?', answer: 'Offboarding left stale access to a shared account. Remove that access and verify the offboarding process.' },
      { prompt: 'A shared account remains active after staff leave. What threat event could follow from stale access?', answer: 'Someone no longer authorised to use the account could act through it.' },
      { prompt: 'A shared account remains active after staff leave. What is one possible business impact if stale account access is misused?', answer: 'An unauthorised user could change billing records, undermining record integrity.' },
    ],
    sources: [
      { label: 'NIST — SP 800-30 Rev. 1, Guide for Conducting Risk Assessments, §3 and Appendices D–I', url: 'https://csrc.nist.gov/pubs/sp/800/30/r1/final' },
      { label: 'NIST — SP 800-150, Guide to Cyber Threat Information Sharing', url: 'https://csrc.nist.gov/pubs/sp/800/150/final' },
      { label: 'FIRST — Common Vulnerability Scoring System v4.0 Specification', url: 'https://www.first.org/cvss/v4.0/specification-document' },
      { label: 'CVE Program — CVE Record Format', url: 'https://github.com/CVEProject/cve-schema' },
      { label: 'CISA — Official mirror of Known Exploited Vulnerabilities catalog data', url: 'https://github.com/CISAGov/kev-data' },
    ],
    terms: [
      { term: 'Vulnerability', aliases: [], definition: 'A weakness in a system, design, control, or process that can contribute to harm.' },
      { term: 'Threat intelligence', aliases: [], definition: 'Analysed information about threats that helps a defender make a decision.' },
      { term: 'Common Vulnerabilities and Exposures', aliases: ['CVE'], definition: 'A programme and identifier system for publicly disclosed vulnerabilities.' },
      { term: 'Common Vulnerability Scoring System', aliases: ['CVSS'], definition: 'A standard framework for rating technical vulnerability severity and recording the inputs to the score.' },
      { term: 'Known Exploited Vulnerabilities catalog', aliases: ['KEV'], definition: 'A CISA catalogue of vulnerabilities for which there is evidence of exploitation in the wild.' },
    ],
  },
  {
    id: 'objective-2-2',
    title: 'Assess who could cause harm and why',
    summary: 'Compare common threat actors by access, resources, and capability. Use possible motivations to guide an investigation while keeping attribution open.',
    concepts: [
      {
        title: 'Describe actors by access and capability',
        text: 'A threat actor is a person or group whose actions can harm a system or organisation. An internal actor has trusted access or a position within the organisation. An external actor starts outside that trust relationship but may use a compromised account or supplier connection. An unskilled attacker has limited technical ability and may rely on ready-made tools. Even limited capability can cause serious harm when a service is exposed or its controls are weak.\n\nResources and funding affect what an actor can sustain, such as staffing, infrastructure, or time. Sophistication describes the ability to adapt or combine methods. Access and knowledge can matter as much as tooling. An insider with direct access to a sensitive share can cause substantial harm using ordinary work tools.',
      },
      {
        title: 'Follow money, leverage, and valuable information',
        text: 'Organised crime or a crime syndicate coordinates illegal activity for profit and may sustain separate roles for acquiring access, committing fraud, and handling payments. Financial motives include theft and resale of records. Extortion means demanding a benefit under a threat, for example asking for payment to avoid disclosure. Investigate payment changes and records accessed, and use independent approval for sensitive transfers.\n\nIntellectual property is valuable work such as designs, formulas, or source code. A competitor seeking a commercial advantage can be interested in that material. Espionage is covert intelligence gathering, which may be commercial or state-sponsored. A state-sponsored actor acts with state support or direction and may have time, funding, and specialist staff for sustained access. An actor profile suggests what to protect, and attributing an incident requires separate evidence.',
      },
      {
        title: 'Consider influence and disruption',
        text: 'A hacktivist uses digital activity to advance a cause. Ideological aims reflect beliefs and political aims concern public power, policy, or outcomes. Influence seeks to shape what people believe or do. Notoriety seeks attention or recognition. Fear or chaos may be the aim when disruption itself is valuable to the actor.\n\nA terrorist actor may seek coercion or intimidation in support of a political or ideological aim. Several actor types can target the same service during a public event. For a public status page, preserve publication records, have a verified route for public updates, and keep recovery communications available. An outage or a claim of responsibility alone cannot establish who caused it.',
      },
      {
        title: 'Account for insiders and unintentional harm',
        text: 'An insider has or had authorised access or organisational knowledge. One may misuse access for revenge or financial gain. Another may expose information accidentally, such as sharing a folder too broadly. Curiosity can lead to access beyond a job role without an intent to profit. An external researcher may be motivated by ethics and use a responsible disclosure channel to report a problem. Permission and conduct still matter, regardless of motivation.\n\nUse clear reporting channels, access reviews, and proportionate logging that respects staff privacy. Compare what accounts did with their normal work and current permissions. An account name identifies the recorded identity. Check for compromise, mistakes, and authorised activity before attributing that event to a person or motive.',
      },
    ],
    questions: [
      { prompt: 'A contractor’s account downloaded an engineering folder at an unusual time. Which actor hypotheses belong in the first review?', answer: 'Check for approved work, accidental overcollection, deliberate misuse by someone with trusted access, and external use of a compromised account. Correlate device, sign-in, permissions, and file activity records before narrowing the possibilities.' },
      { prompt: 'A public site goes offline during a council vote, and a social account claims credit. What can the response team conclude?', answer: 'The team can confirm availability loss and record the external claim as a lead. Investigate service records, dependencies, and timing. Political disruption, a hoax, and an unrelated outage remain plausible until separate evidence distinguishes them.' },
      { prompt: 'Someone demands payment to keep a set of stolen designs private. What motivation does the demand support?', answer: 'It supports extortion for financial gain. The demand alone establishes no specific group affiliation.' },
      { prompt: 'Someone demands payment to keep a set of stolen designs private. What data should defenders scope after the demand?', answer: 'Check which designs were accessed, copied, or shared. Verify the evidence and inspect connected accounts and repositories.' },
      { prompt: 'A researcher reports viewing one document outside the intended permissions and gives the owner a chance to fix it privately. What is a defensible response?', answer: 'Treat the report as a lead, check it against access records, secure the document, and coordinate disclosure through the organisation’s reporting process. Ethical motivation is plausible, and the owner can assess actual authorisation and impact through the evidence.' },
    ],
    sources: [
      { label: 'NIST — SP 800-30 Rev. 1, Guide for Conducting Risk Assessments, Appendices D and E', url: 'https://csrc.nist.gov/pubs/sp/800/30/r1/final' },
      { label: 'MITRE — ATT&CK Groups, published activity-cluster descriptions and attribution notes', url: 'https://attack.mitre.org/groups/' },
    ],
    terms: [
      { term: 'Threat actor', aliases: [], definition: 'A person or group whose actions may cause a harmful security event.' },
      { term: 'Insider threat', aliases: [], definition: 'Potential harm through a person’s trusted access or organisational knowledge, whether intentional or accidental.' },
      { term: 'Hacktivist', aliases: [], definition: 'An actor who uses digital activity to advance an ideological, social, or political cause.' },
      { term: 'Espionage', aliases: [], definition: 'Covert collection of information for political, strategic, military, or commercial advantage.' },
      { term: 'Extortion', aliases: [], definition: 'A demand for payment or another benefit backed by a threat of harm or disclosure.' },
    ],
  },
  {
    id: 'objective-2-3',
    title: 'Recognise the routes into an organisation',
    summary: 'Trace a suspicious event to the channel, device, person, or supplier involved. Choose controls and records that fit the route.',
    concepts: [
      {
        title: 'Track the route and the pattern',
        text: 'A threat source is the origin of a potential harm, such as an outside group or a compromised supplier. A threat vector is the route the harm takes, such as a remote-support connection. An advanced persistent threat (APT) usually denotes a capable, well-resourced adversary that pursues objectives over time, adapting as defences change. Repeated access through different accounts or channels may justify a longer review of activity records. Use several sources of evidence before assigning the activity to an actor.',
      },
      {
        title: 'Recognise messages, images, and attachments',
        text: 'Messages can arrive by email, Short Message Service (SMS) plain texting, Rich Communication Services (RCS) enhanced texting, instant messaging, or collaboration tools such as shared workspaces. A message can look familiar when it arrives in an existing conversation. Verify unusual requests through a known channel and keep a reporting route available on each platform.\n\nA Quick Response (QR) code is an image that encodes information such as a link. Embedded content can display an image or other material within a message or page, and may be loaded from an external service. A Completely Automated Public Turing test to tell Computers and Humans Apart (CAPTCHA) is intended to distinguish people from automation, but a lookalike can be used as a deceptive prompt. Attachments may be Rich Text Format (RTF) documents or Portable Document Format (PDF) files. Embedded macros are small programmes carried in supported documents. Restrict unapproved macros and active content, keep viewers updated, and correlate message delivery, browser, and document-open events when investigating.',
      },
      {
        title: 'Protect browsers and signed-in sessions',
        text: 'Browser extensions add features and can request permission to read pages or change what users see. JavaScript is a language that provides much of the active behaviour on web pages. Password managers store and supply sign-in secrets and should be approved, updated, and configured for the correct site. A cookie is data a site asks the browser to keep and send according to set rules. Some cookies carry session tokens, values that a service accepts as evidence of an existing signed-in session.\n\nManage extension permissions, restrict unapproved software, and protect session tokens from disclosure. In an investigation, check new extensions, browser alerts, and session activity. End affected sessions if tokens may have been exposed and review what accounts did during that interval.',
      },
      {
        title: 'Constrain network paths and remote support',
        text: 'Network infrastructure devices such as switches, routers, and firewalls route or filter traffic. Virtualised devices provide similar functions in software and can expose management through a shared platform. A session key protects the cryptographic exchange for a connection. It is distinct from the session token that an application accepts for signed-in access. Limit management interfaces to assigned networks and staff, and keep traffic and administrative records available.\n\nRemote desktop displays and controls another computer. Virtual Network Computing (VNC) is a family of remote screen-sharing implementations. A virtual private network (VPN) provides a protected connection across a less trusted network. Govern these paths with approved access gateways, strong sign-in controls, and permissions scoped to the task. Look for unexpected connections, devices, and access times.',
      },
      {
        title: 'Check endpoints, attached media, and suppliers',
        text: 'An endpoint is a device that exchanges or processes information, such as a workstation, server, mobile phone, or tablet. A trusted device is one the organisation has enrolled or accepted for access. It can still become compromised. Built-in tools perform normal tasks and are sometimes used for unauthorised activity, called living off the land. Check who ran the tool, which programme started it, and which resources it accessed. A malicious Universal Serial Bus (USB) device may appear as storage or another peripheral. Apply device-use policies, keep endpoint records, and refer unfamiliar equipment to trained staff.\n\nThird-party providers may deliver components, software, or access. A managed service provider operates technology for customers. A logistics provider handles goods, shipping, or related records. A software as a service (SaaS) provider operates an application that customers use remotely. Scope supplier accounts, verify update provenance, and maintain inventory and incident contacts. An unusual supplier event can affect several customers through a shared dependency.',
      },
      {
        title: 'Control people and physical access',
        text: 'Impersonation uses another identity or role to gain trust. Contractors and visitors may have legitimate access for limited tasks, so verify their identities and intended destination and record when they leave. A biometric uses a measured human characteristic such as a fingerprint for an identity check. Combine it with suitable controls for enrollment, verification, and fallback. A watering hole is a site that a target group already visits and that has been compromised. Browser and web gateway records can connect affected visits with later alerts.\n\nA lock and key restricts physical entry but requires an inventory and a return process. An access pass can carry time or area restrictions and can be revoked. An access vestibule is an entry space with controlled doors that helps manage who passes through. Reconcile visitor records, badge events, and staffing before drawing conclusions about unusual access.',
      },
      {
        title: 'Secure connected equipment and wireless links',
        text: 'The Internet of Things (IoT) includes connected equipment such as cameras, sensors, and printers. Operational technology (OT) monitors or controls physical processes, such as a pump. A printer may expose documents, while a change to pump control can affect equipment and safety. Inventory connections, separate device networks, and coordinate changes to OT with operators who understand the process.\n\nRadio frequency (RF) refers to the radio waves used to carry wireless signals. Bluetooth connects nearby devices. Near-field communication (NFC) exchanges small amounts of data at close range and can support badges and payments. Distance alone gives limited assurance about the sender. Disable unused radios, control pairing and enrollment, and monitor for unknown devices or unusual access where instrumentation permits.',
      },
    ],
    questions: [
      { prompt: 'Staff report a familiar-looking workspace message with a QR code leading to an unexpected verification page. Which delivery surfaces were involved?', answer: 'The collaboration workspace delivered the message, the QR code carried a destination, and the browser presented the purported verification page.' },
      { prompt: 'How can defenders scope exposure after staff report an unexpected verification page reached through a workspace message?', answer: 'Correlate message delivery, site access and identity records, and verify the sender through a known channel. Identify any affected sessions from those records.' },
      { prompt: 'A signed-in administrator account performs new actions after a workstation gains an unapproved extension. Which records can distinguish useful leads?', answer: 'Review the extension’s install time and browser permissions, the device’s browser and endpoint records, and the application session and action records. Compare the timelines and end sessions suspected of exposure. The installation and actions can be related even if the password has not changed.' },
      { prompt: 'A legitimate signed administrative tool was launched overnight on a managed workstation. Why does the signature alone leave the analyst with work?', answer: 'The signature can help identify the software, while the activity depends on the account, starting programme, timing, and accessed resources. Compare those details with approved maintenance. An everyday tool used outside its role can indicate living off the land.' },
      { prompt: 'A pump supplier asks for ongoing network access to maintain one controller. How can the operator reduce the exposed path?', answer: 'Use a managed remote access path, grant a named supplier account access only to the required controller during approved windows, and log the session. Review access with the equipment operator and confirm that revocation and emergency procedures work.' },
    ],
    sources: [
      { label: 'NIST — SP 800-30 Rev. 1, Guide for Conducting Risk Assessments, Appendix D', url: 'https://csrc.nist.gov/pubs/sp/800/30/r1/final' },
      { label: 'NIST — SP 800-46 Rev. 2, Guide to Enterprise Telework and Remote Access Security, §§2–4', url: 'https://doi.org/10.6028/NIST.SP.800-46r2' },
      { label: 'NIST — SP 800-161 Rev. 1 Update 1, Cybersecurity Supply Chain Risk Management Practices', url: 'https://csrc.nist.gov/pubs/sp/800/161/r1/upd1/final' },
      { label: 'NIST — SP 800-82 Rev. 3, Guide to Operational Technology Security, §§2 and 5–6', url: 'https://csrc.nist.gov/pubs/sp/800/82/r3/final' },
      { label: 'NIST — SP 800-121 Rev. 2, Guide to Bluetooth Security', url: 'https://csrc.nist.gov/pubs/sp/800/121/r2/upd1/final' },
      { label: 'CISA and partners — Phishing Guidance, October 2023', url: 'https://media.defense.gov/2023/Oct/18/2003322402/-1/-1/1/CSI-PHISHING-GUIDANCE.PDF#page=1' },
      { label: 'IETF — RFC 6143, The Remote Framebuffer Protocol, §§1 and 7.2', url: 'https://www.rfc-editor.org/rfc/rfc6143' },
      { label: 'NFC Forum — What NFC Does', url: 'https://nfc-forum.org/learn/what-nfc-does/' },
      { label: 'IETF — RFC 6265, HTTP State Management Mechanism, §§3 and 8', url: 'https://www.rfc-editor.org/rfc/rfc6265' },
      { label: 'MITRE — ATT&CK, Enterprise and Mobile matrices', url: 'https://attack.mitre.org/' },
    ],
    terms: [
      { term: 'Threat vector', aliases: [], definition: 'A route through which harmful activity can reach a person, process, device, or service.' },
      { term: 'Advanced persistent threat', aliases: ['APT'], definition: 'A capable adversary that pursues objectives over an extended period and adapts to defensive efforts.' },
      { term: 'Session token', aliases: [], definition: 'A value used by a service to recognise an existing interaction or signed-in session.' },
      { term: 'Virtual private network', aliases: ['VPN'], definition: 'A protected logical network connection that crosses other networks.' },
      { term: 'Living off the land', aliases: ['Living-off-the-land'], definition: 'Using legitimate tools already available in an environment for unauthorised activity.' },
      { term: 'Watering hole', aliases: [], definition: 'A compromised website or resource used by the group an attacker seeks to reach.' },
      { term: 'Internet of Things', aliases: ['IoT'], definition: 'Connected physical devices such as cameras, sensors, and printers that exchange data.' },
      { term: 'Operational technology', aliases: ['OT'], definition: 'Systems that monitor or control physical devices, processes, or events.' },
    ],
  },
  {
    id: 'objective-2-4',
    title: 'Find weaknesses across the attack surface',
    summary: 'Recognise weaknesses in products, applications, identities, and infrastructure. Relate an exposed feature to a practical way to limit access or remove the weakness.',
    concepts: [
      {
        title: 'Know what exists and who maintains it',
        text: 'An attack surface is the set of reachable ways to interact with a system, from a public sign-in page to a maintenance interface. A port identifies a network communication endpoint. A service is the programme responding there. An open port can be legitimate. Compare reachable services with what the business needs and which networks should reach them.\n\nAn unpatched system is missing available fixes. An unsupported product no longer receives ordinary support for its installed release or service agreement. An obsolete system has been superseded and may no longer meet security or business needs. An unmanaged system is outside normal inventory, policy, or monitoring. These conditions can overlap. Assign an owner, apply available fixes, restrict unnecessary reachability, and plan to replace systems that cannot be maintained.',
      },
      {
        title: 'Keep checks, code, and updates trustworthy',
        text: 'A race condition occurs when the result depends on the timing of interacting actions. In a time-of-check to time-of-use (TOCTOU) race, the time-of-check (TOC) is when a programme verifies some state and the time-of-use (TOU) is when it acts on that state. The state can change in between. For example, a transfer service can confirm a balance that another transfer is simultaneously reducing. Keep the check and update in an operation that enforces the same balance rule even under concurrent requests.\n\nA hardcoded secret is a password, token, or key embedded in code or configuration distributed with the application. Keep secrets in controlled storage and rotate exposed values. An exception is a condition that interrupts normal programme execution. Unsafe exception handling can grant access when a check fails or expose internal details in an error. Deny sensitive actions when verification fails, show a generic error, and preserve useful details in protected logs. A malicious update is a harmful change delivered through an update path. Verify its origin and integrity, stage deployment, and monitor what it does.',
      },
      {
        title: 'Limit operating system and virtualisation exposure',
        text: 'An operating system (OS) manages processes, files, and hardware. Its vulnerabilities can affect everything on a device, particularly when they involve a component that runs with broad permissions. A virtualisation platform runs software-defined machines and manages the boundaries between them. Weak management access or a failure in isolation can expose several workloads even when each guest has a separate administrator.\n\nA zero-day is a vulnerability newly known to defenders or already used before they know about it, leaving little or no time to deploy a fix. Check the vendor advisory for the actual patch status. Until an applicable fix is available, restrict access to affected features, watch relevant activity, and plan recovery. Apply supported updates and verify the result when the fix is ready.',
      },
      {
        title: 'Review identities, credentials, and cryptography',
        text: 'An identity provider verifies identities and issues evidence that connected applications accept at sign-in. One weak administrator account or a trust rule that accepts the wrong issuer can affect many applications. Require strong administrator sign-in, limit delegated permissions, and review access records across connected services.\n\nA credential is evidence of identity, such as a password, access token, or private key. Unmanaged credentials lack ownership or control, while stale credentials outlive their need. Inventory, expire, and revoke them. Cryptographic weaknesses can come from obsolete algorithms, insufficient key strength, predictable values that should be random, or disabled certificate checks. Review the actual negotiated protections and key handling alongside software versions.',
      },
      {
        title: 'Bring devices and systems back into view',
        text: 'A rogue device is equipment connected without authorisation, including an unapproved access point. Shadow information technology, often called shadow IT, is technology adopted outside the organisation’s approval and management process, such as a team’s unreviewed file service. Match network and purchasing records with inventory. Give staff a usable route for registering or replacing services they need.\n\nMobile devices move between locations and networks and can hold business data or sign-in credentials. Enforce supported versions, device locking, storage encryption, and revocation of work access when a device is lost. Wireless and low-powered communications can have limited update options, long lifetimes, and devices that spend much of the time asleep. Review pairing, supported protections, and update plans. Separate weak or hard-to-update devices from sensitive systems.',
      },
      {
        title: 'Look for unintended public access and model trust',
        text: 'A misconfiguration is an unsafe setting, such as a storage policy granting access more widely than intended. A public repository makes shared files and version history readable to the public. Removing a secret from the current file leaves older revisions and existing copies to consider. Revoke the secret and then clean up the exposure. Public object storage lets unauthenticated users access stored objects when policy permits it. Use explicit public-access controls and test effective permissions from outside the intended account.\n\nA large language model (LLM) generates language or code from input and learned patterns. An application that sends private records to a model, accepts outside documents, or lets model output trigger a tool creates new paths across trust boundaries. Apply access rules before fetching records, treat model output as untrusted, and keep any tools narrowly scoped.',
      },
    ],
    questions: [
      { prompt: 'A still-supported server is missing an update. A dormant test device also runs a product whose support ended. What actions fit each weakness?', answer: 'Test and deploy the supported update on the server. Restrict or retire the test device, or replace it with a supported system if the business still needs it. Verify actual versions, network exposure, and ownership for both.' },
      { prompt: 'Two refunds pass the same balance check before either update completes. What property should the repair enforce?', answer: 'The balance rule must hold when the check and update are considered together, even when requests happen concurrently. Test simultaneous requests and confirm that the service never accepts refunds whose combined value exceeds the balance.' },
      { prompt: 'A team removes a live credential from a public repository’s latest version. What should happen next?', answer: 'Revoke or rotate the credential and review usage records for the exposure interval. The value may remain in history or downloaded copies. Then review publication settings and enable checks for secrets before future changes are shared.' },
      { prompt: 'A report assistant can fetch every department’s records even when the signed-in user can view only one department. Where does the control belong?', answer: 'Check the requesting user’s permissions before the retrieval service returns records and limit the assistant’s own access. Verify with synthetic records and representative roles that nobody can obtain another department’s data through the assistant.' },
    ],
    sources: [
      { label: 'NIST — SP 800-40 Rev. 4, Guide to Enterprise Patch Management Planning', url: 'https://doi.org/10.6028/NIST.SP.800-40r4' },
      { label: 'OWASP — Top 10:2025, A01–A04 and A10', url: 'https://top10.owasp.org/2025/' },
      { label: 'MITRE — Common Weakness Enumeration 367, Time-of-check Time-of-use Race Condition', url: 'https://cwe.mitre.org/data/definitions/367.html' },
      { label: 'NIST — SP 800-124 Rev. 2, Guidelines for Managing the Security of Mobile Devices in the Enterprise', url: 'https://csrc.nist.gov/pubs/sp/800/124/r2/final' },
      { label: 'GitHub — Secret scanning', url: 'https://docs.github.com/en/code-security/concepts/secret-security/secret-scanning' },
      { label: 'AWS — Blocking public access to Amazon S3 storage', url: 'https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-control-block-public-access.html' },
      { label: 'OWASP — Top 10 Risks for LLM and Generative AI Applications', url: 'https://genai.owasp.org/llm-top-10/' },
    ],
    terms: [
      { term: 'Attack surface', aliases: [], definition: 'The set of reachable interfaces, features, and paths through which people or systems can interact with a target.' },
      { term: 'Time-of-check to time-of-use', aliases: ['TOCTOU'], definition: 'A race condition in which state changes after a check and before the programme uses the checked state.' },
      { term: 'Hardcoded secret', aliases: [], definition: 'A credential or key embedded in code or configuration where readers or recipients can recover it.' },
      { term: 'Zero-day vulnerability', aliases: ['Zero-day'], definition: 'A previously unknown weakness for which defenders have had no advance opportunity to deploy a fix when it becomes known or is used.' },
      { term: 'Identity provider', aliases: [], definition: 'A service that authenticates identities and supplies identity evidence for connected applications.' },
      { term: 'Shadow information technology', aliases: ['Shadow IT'], definition: 'Technology acquired or used outside an organisation’s approval and management processes.' },
      { term: 'Large language model', aliases: ['LLM', 'LLMs'], definition: 'A statistical model trained on large amounts of data to process and generate language or related content such as code.' },
    ],
  },
  {
    id: 'objective-2-5',
    title: 'Read the signs of malicious activity',
    summary: 'Compare clues from endpoints, networks, accounts, and physical spaces. Build a defensible explanation from independent records before choosing containment.',
    concepts: [
      {
        title: 'Build a timeline from indicators',
        text: 'An indicator of compromise (IOC) is an observable clue suggesting an intrusion or unauthorised activity. A file hash is a digest that can identify the exact bytes of a known sample. An Internet Protocol (IP) address identifies a network endpoint, and a domain is a name that can point to changing or shared infrastructure. Plaintext strings are readable text in files or memory, such as an unusual message. Scope each clue by source, time, and context because benign systems can share addresses, domains, or text.\n\nA process is a running programme. A suspicious process, new file system artefacts such as unexpected configuration or scheduled work, and excessive resource consumption can show what changed. A timestamp records an event time. Compare clock offsets, time zones, and independent copies of logs so log manipulation, such as deletion or altered entries, does not distort the sequence. Preserve evidence and record what remains uncertain.',
      },
      {
        title: 'Distinguish malware by behaviour',
        text: 'Malware is software that carries out harmful actions. Ransomware restricts access to data or systems and demands payment, sometimes alongside a disclosure threat. A trojan appears to be legitimate software. A worm propagates between systems, while a virus spreads through an infected host file or programme. A logic bomb waits for a condition, such as a date, before acting. A rootkit conceals activity or provides hidden privileged access.\n\nSpyware collects information without authorisation. A keylogger records keystrokes and can expose credentials or messages. Adware can force unwanted advertising or track users. Fileless malware performs much of its activity through memory or legitimate tools, so a missing executable on disk gives limited assurance. Check process, memory, and network evidence, isolate affected systems as appropriate, and use trusted recovery copies for restoration.',
      },
      {
        title: 'Correlate network symptoms with infrastructure records',
        text: 'A distributed denial of service (DDoS) overwhelms a service using many sources. Compare traffic rates, connection loads, and upstream observations with ordinary surges before asking for help filtering traffic. A protocol downgrade pushes a connection toward an older or weaker option. Compare observed negotiation with approved settings. A rogue network device operates without authorisation. Sniffing means observing network traffic. Spoofing falsifies an apparent identity or address. An on-path attacker can observe traffic between endpoints and may alter or relay it. Check for unexpected infrastructure or route changes and use authenticated encryption to protect traffic.\n\nThe Domain Name System (DNS) resolves names to records such as addresses. DNS attacks can alter or disrupt answers. Cache poisoning puts false answers into a resolver’s temporary store, affecting later lookups. Compare answers from approved resolvers and authoritative records, check validation errors and recent changes, and contain unauthorised resolution paths.',
      },
      {
        title: 'Recognise physical and social evidence',
        text: 'Tailgating is entry through a controlled door by following an authorised person without a separate check. Shoulder surfing is observing a screen or keypad. Skimming captures data from a card or reader without permission. Forced entry bypasses physical barriers through damage or force. Correlate door alarms, access records, visual evidence, and reports. Route suspected tampering to the responsible physical security team.\n\nSocial engineering uses trust or pressure to influence behaviour. Phishing uses deceptive communications to prompt action. Smishing uses text messages, vishing uses voice, and quishing uses Quick Response (QR) codes. Spear phishing targets a specific person or group, and whaling targets executives or other senior figures. Impersonation poses as a trusted identity. A deepfake is synthetic media that imitates a person’s likeness or voice. Verify sensitive requests through known contact details and require independent approval for sensitive actions.',
      },
      {
        title: 'Connect application errors to trust boundaries',
        text: 'Injection occurs when an application treats untrusted data as instructions. A buffer overflow writes beyond the allocated space for data and can cause a crash or corrupt programme state. Directory traversal lets a request reach files outside its intended location. Check for errors, unexpected resource access, and relevant application events. Use separate command and data handling, bounds checks or memory-safe components, and enforce file access within the approved directory.\n\nReplay is reuse of a previously valid message. A fresh-looking request can still repeat an old transaction, so check transaction identifiers and enforce freshness or single use. Forgery makes a message or action appear authentic or authorised when it is not. Privilege escalation grants access above the original permission level. Confirm request authenticity and server-side permissions, and investigate role changes or actions outside a user’s expected scope.',
      },
      {
        title: 'Distinguish sign-in patterns from session misuse',
        text: 'Password spraying tries a small set of likely passwords across many accounts. Brute force tries many guesses, often against one account or a small set. User enumeration reveals which account names exist, so check for unusually broad account lookups and inconsistent error messages. Credential replay reuses valid authentication material. Multifactor authentication (MFA) requires more than one kind of evidence, such as a device and a secret. MFA bypass circumvents the factor check, for example through a weaker account recovery path. Misuse of an already authenticated session can similarly let someone act without completing a fresh factor check.\n\nAn account lockout records that access was suspended after policy conditions were met. Impossible travel flags sign-ins too far apart to be physically plausible in the elapsed time. Concurrent sessions show overlapping access and may be normal for users with multiple devices. Compare these clues with device records, session identifiers, approved remote networks, and the actions taken. Revoke affected sessions and strengthen authentication and recovery controls when compromise is supported.',
      },
    ],
    questions: [
      { prompt: 'One workstation launches an ordinary administrative tool, then file shares show mass changes and a payment demand. What evidence helps establish scope before recovery?', answer: 'Correlate process and account records, file changes, and network activity across devices to learn where the behaviour began and what it touched. The demand and loss of file access are consistent with ransomware. Preserve the records, isolate affected devices, and verify trusted backups before restoration.' },
      { prompt: 'A large Internet event and an outage begin together. Network volume rises, but two users also get unexpected DNS answers. What should the analyst check?', answer: 'Compare traffic and connection loads with ordinary peaks and the upstream provider’s view to assess denial of service. Separately compare the name answers with approved resolvers and authoritative records, and check cache and validation evidence. There can be more than one cause.' },
      { prompt: 'Many accounts have one failed login in a short interval. One of the accounts then shows a concurrent session and an export. What can you infer?', answer: 'The broad failures suggest spraying. The overlapping session can be legitimate, but an unexpected export warrants review of device, session, and sign-in evidence. Preserve the logs and revoke sessions if the review indicates misuse.' },
      { prompt: 'A payment service processes the same valid transaction twice after a connection retry. What security category does the duplicate resemble?', answer: 'Replay, because the service accepts a previously processed request again.' },
      { prompt: 'What control lets a payment service retry safely without duplicating the transaction?', answer: 'Assign each transaction a scoped identifier and return the existing result for that identifier while retaining authentication and permission checks.' },
      { prompt: 'A synthetic voice alert asks payroll to make an urgent change, and a visitor appears at the desk to follow up. How should staff handle the two channels?', answer: 'Verify the payroll request through the established approval process and known contact details. Verify and record the visitor independently under the site’s access procedure. Report the timing and details so the response team can check whether the events are connected.' },
    ],
    sources: [
      { label: 'NIST — SP 800-61 Rev. 3, Incident Response Recommendations and Considerations, §3', url: 'https://csrc.nist.gov/pubs/sp/800/61/r3/final' },
      { label: 'NIST — SP 800-83 Rev. 1, Guide to Malware Incident Prevention and Handling, §§2–4', url: 'https://csrc.nist.gov/pubs/sp/800/83/r1/final' },
      { label: 'NIST — SP 800-94, Guide to Intrusion Detection and Prevention Systems, §§2 and 4', url: 'https://csrc.nist.gov/pubs/sp/800/94/final' },
      { label: 'NIST — SP 800-63B-4, Authentication and Authenticator Management, §§3 and 5', url: 'https://pages.nist.gov/800-63-4/sp800-63b.html' },
      { label: 'IETF — RFC 4033, DNS Security Introduction and Requirements, §§2–4', url: 'https://www.rfc-editor.org/rfc/rfc4033' },
      { label: 'IETF — RFC 9325, Recommendations for Secure Use of TLS and DTLS, §3', url: 'https://www.rfc-editor.org/rfc/rfc9325' },
      { label: 'OWASP — Top 10:2025, A01, A05, A07, and A09', url: 'https://top10.owasp.org/2025/' },
      { label: 'CISA and partners — Phishing Guidance, October 2023', url: 'https://media.defense.gov/2023/Oct/18/2003322402/-1/-1/1/CSI-PHISHING-GUIDANCE.PDF#page=1' },
      { label: 'NIST — SP 800-53 Rev. 5, Physical and Environmental Protection, PE family', url: 'https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final' },
      { label: 'MITRE — ATT&CK, Enterprise detection strategies', url: 'https://attack.mitre.org/' },
    ],
    terms: [
      { term: 'Indicator of compromise', aliases: ['IOC', 'IOCs'], definition: 'An observable clue that may indicate malicious activity and gains meaning from its time, source, and context.' },
      { term: 'Ransomware', aliases: [], definition: 'Malware that demands payment while restricting access to data or systems or threatening disclosure.' },
      { term: 'Fileless malware', aliases: [], definition: 'Malicious software or activity that relies heavily on memory or existing tools and may leave few standalone executable files.' },
      { term: 'Distributed denial of service', aliases: ['DDoS'], definition: 'A loss or degradation of service caused by abusive traffic or activity from many sources.' },
      { term: 'DNS cache poisoning', aliases: ['Cache poisoning'], definition: 'The introduction of false Domain Name System answers into a resolver’s cache.' },
      { term: 'Spear phishing', aliases: [], definition: 'Deceptive messaging tailored to a particular person or group.' },
      { term: 'Deepfake', aliases: [], definition: 'Synthetic or manipulated media made to imitate a person’s appearance or voice.' },
      { term: 'Replay', aliases: ['Credential replay'], definition: 'Reuse of previously valid authentication material or a previously valid message.' },
      { term: 'Password spraying', aliases: [], definition: 'Attempts using a small set of likely passwords across many accounts.' },
      { term: 'Multifactor authentication', aliases: ['MFA'], definition: 'Authentication requiring evidence from more than one factor category.' },
    ],
  },
  {
    id: 'objective-2-6',
    title: 'Keep AI behaviour inside trusted boundaries',
    summary: 'Recognise security, reliability, and privacy failures in artificial intelligence systems. Choose safeguards for models, data, user sessions, and tools.',
    concepts: [
      {
        title: 'Verify what changes the model',
        text: 'An artificial intelligence (AI) model uses patterns learned from data to produce outputs such as a classification or written answer. Model manipulation changes the model or its behaviour without the intended authorisation or review. It can involve altered model parameters, altered deployment configuration, or compromised components. Poisoning changes data or feedback used in training or later adaptation so future outputs shift. Compare model versions, data sources, access records, and performance before and after a rollout. Unusual behaviour alone can also result from data or configuration mistakes.\n\nKeep records of where models and data came from, verify approved artefacts before deployment, and limit who can change training or deployment inputs. Test new versions against routine and unusual cases. Keep a verified previous version available when rollback is safe.',
      },
      {
        title: 'Distinguish injection, jailbreaking, and evasion',
        text: 'A large language model (LLM) can read human instructions and external material in the same request. Prompt injection occurs when untrusted content is treated as an instruction and influences the model away from the intended task. It can come from user input or indirectly from a retrieved page, file, or message. Jailbreaking aims to make the model violate a behavioural or safety restriction. An event can be both injection and jailbreaking if untrusted instructions cause that violation.\n\nEvasion changes inputs at use time so a classifier or guard misses the intended signal or returns the wrong decision. One clue is a sharp rise in misses on particular kinds of incoming content with no corresponding model change. Compare controlled evaluations on original and varied input, review policy violations, and enforce sensitive access and action rules outside the model.',
      },
      {
        title: 'Protect data and control its reuse',
        text: 'Data loss includes unintended exposure or release, such as a model answer containing a customer identifier, a connector copying a restricted file, or a conversation log reaching another organisation. Loss can also mean destruction or unavailability. Trace the path from user input and retrieved documents through processing, logging, output, and downstream tools. Check access rules and record enough information to investigate without storing unnecessary sensitive content. Keep approved backups of essential records and test restoration if a tool or integration can accidentally modify or delete them.\n\nPrivacy concerns how personal information is collected, accessed, retained, and reused. Assess the purpose of each use and check whether a provider can retain conversations or use them for training. Restrict what users and connectors can send, separate customer data, and test deletion and access workflows. Review output as another possible disclosure path.',
      },
      {
        title: 'Check output quality and who bears the costs',
        text: 'A hallucination is a plausible output that is false or unsupported, such as a fabricated policy citation. Verify claims against the actual source before using them in high-impact decisions. Bias is a systematic tendency that can produce unequal errors or outcomes across people or contexts. Measure relevant outcomes for different groups and cases, review how the data represents them, and give affected people a route to report or challenge errors.\n\nExplainability is the ability to give a useful account of how a system produced a result. An explanation should use reliable evidence, such as which verified sources or decision rules were involved. A fluent model-generated rationale may itself be unsupported. Ethical review asks whether the use is fair and proportionate, who benefits, who bears the risk, and who can override or stop the system. Set clear human responsibility and criteria for deployment.',
      },
      {
        title: 'Bind sessions to the right user',
        text: 'Session hijacking occurs when someone gains control of an existing session, for example through exposure of a session token. In an AI application, the session may carry conversation history, access to connected services, and the ability to request actions. A separate session isolation failure can reveal another user’s history without anyone taking over an account.\n\nKeep session credentials short-lived and revocable. Recheck access to conversations and connected data on every request, and require fresh approval for sensitive actions. Compare session, application, and tool records when a conversation appears under the wrong identity. Revoke affected sessions and scope the data and actions visible through them.',
      },
      {
        title: 'Put limits on tools and code execution',
        text: 'Code execution occurs when software runs instructions. An AI assistant may generate code or ask a connector, an integration with another service, to act. Treat generated code and tool arguments as untrusted. If code must run, use a restricted environment with only necessary data, limited permissions and resources, and controlled network access. Require human approval for consequential actions and validate requests independently of model output.\n\nRecord which account authorised an action, which tool ran, what data it could access, and the result. For example, a support assistant may read approved documentation and draft a ticket while a separate service controls whether the ticket changes a customer account. These records let an investigator distinguish misleading text from an actual state change.',
      },
    ],
    questions: [
      { prompt: 'A document assistant changes its behavior after reading one external report, then behaves normally on other reports. What risk fits this pattern?', answer: 'The document-specific change is consistent with indirect prompt injection. Treat retrieved material as data and check associated tool and access records.' },
      { prompt: 'What evidence would shift an investigation toward training-data poisoning?', answer: 'A persistent change across unrelated inputs after a training or adaptation update would justify comparing dataset and model versions.' },
      { prompt: 'After a monitoring tool starts missing one kind of unusual input, the team finds that the deployed model and training data are unchanged. What should it evaluate?', answer: 'Check for evasion by comparing how the deployed model responds to representative original and varied inputs. Also check for ordinary changes in the input population and monitoring pipeline. Use a second control where one model decision could allow a sensitive action.' },
      { prompt: 'A report assistant invents a citation and returns more errors for one group of users. What should a reviewer measure or verify?', answer: 'Check the cited claim against the actual source to identify unsupported content. Measure error rates for relevant groups and test cases to see whether there is a systematic disparity. Document what evidence explains outcomes and provide a review route for affected users.' },
      { prompt: 'A user sees another account’s conversation and notices an unexplained draft refund. Which records help determine whether anything actually happened?', answer: 'Check the identity and session records for takeover, the conversation access records for isolation failures, and the refund service’s authorisation and execution logs. A draft alone cannot establish execution. Scope the data exposed and revoke sessions when the evidence supports it.' },
      { prompt: 'A team wants a model to generate and run report code over customer records. Where would you enforce restrictions and approval?', answer: 'Enforce access for the requesting user before retrieval and provide only the approved records. Run approved code with limited permissions and resource budgets in a restricted environment, and log tool use without copying sensitive inputs unnecessarily. Require independent approval for actions that could disclose or change records.' },
    ],
    sources: [
      { label: 'NIST — AI 100-1, AI Risk Management Framework 1.0, §§3 and 5', url: 'https://doi.org/10.6028/NIST.AI.100-1' },
      { label: 'NIST — AI 600-1, Generative Artificial Intelligence Profile, §§2–3', url: 'https://doi.org/10.6028/NIST.AI.600-1' },
      { label: 'NIST — AI 100-2 E2025, Adversarial Machine Learning Taxonomy and Terminology', url: 'https://csrc.nist.gov/pubs/ai/100/2/e2025/final' },
      { label: 'OWASP — Top 10 Risks for LLM and Generative AI Applications', url: 'https://genai.owasp.org/llm-top-10/' },
      { label: 'NIST — SP 800-63B-4, Authentication and Authenticator Management, §5', url: 'https://pages.nist.gov/800-63-4/sp800-63b.html' },
    ],
    terms: [
      { term: 'Model manipulation', aliases: [], definition: 'An unauthorised change to a model, its configuration, or its behaviour.' },
      { term: 'Data poisoning', aliases: ['Poisoning'], definition: 'Interference with data or feedback used in training or adaptation to change later model behaviour.' },
      { term: 'Prompt injection', aliases: ['Indirect prompt injection'], definition: 'Untrusted instructions influencing an application’s model away from the intended task. Indirect injection arrives through external content the application loads.' },
      { term: 'Jailbreaking', aliases: [], definition: 'An attempt to make a model violate a safety or behavioural restriction.' },
      { term: 'Evasion', aliases: [], definition: 'Changes to inputs at use time that cause a system to miss or misclassify the intended signal.' },
      { term: 'Hallucination', aliases: ['Confabulation'], definition: 'A plausible model output that is false or unsupported by the available evidence.' },
      { term: 'Explainability', aliases: [], definition: 'The ability to give a meaningful account of how a system produced a result.' },
      { term: 'Session hijacking', aliases: [], definition: 'Unauthorised control of an existing authenticated session.' },
    ],
  },
];
