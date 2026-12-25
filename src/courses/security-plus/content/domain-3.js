export default [
  {
    id: 'objective-3-1',
    title: 'Where systems run and who secures them',
    summary: 'Decide where systems should run, who secures each part and what it takes to recover if service stops.',
    intuition: 'You can own a house, rent a flat or stay in a hotel. In the hotel somebody else repairs the heating, but you still decide whom you let into your room and what you leave in the safe. Renting computers works in the same way.',
    figureAfter: 'Managed services move the responsibility boundary',
    conceptFigures: { 'Who runs the infrastructure?': 'shared-sign-in', 'Operating through interruptions': 'lost-site' },
    concepts: [
      {
        title: 'Who runs the infrastructure?',
        text: 'With on-premises infrastructure, the organisation runs equipment at its own site and plans for physical access, hardware maintenance, and replacement. In a public cloud, a provider offers pooled resources for use by many customers, with isolation between customers.\n\nA private cloud is reserved for one organisation and can run on or off its premises.\n\nA community cloud serves organisations with shared requirements, such as research institutes that agree on a common handling policy.\n\nA hybrid cloud combines distinct cloud environments with a way to move data or workloads between them.\n\nTeams also use hybrid infrastructure more broadly for an on-premises estate connected to cloud services.\n\nMulticloud means using more than one cloud provider. A team can use two public providers without being hybrid, and two providers can share an outage if both depend on the same sign-in service.',
      },
      {
        title: 'Managed services move the responsibility boundary',
        text: 'Compute is the processing and memory a workload needs. A team renting virtual machines, which behave like separate computers on shared hardware, usually manages the guest operating systems as well as its applications.\n\nWith serverless computing, the provider runs and scales the underlying execution environment. The customer still secures its code, service permissions, configuration and data.\n\nCheck the actual division of responsibilities for each service.\n\nInfrastructure as Code (IaC) defines resources and settings in change-tracked files. A team can review a network change before deployment and use the same definition during recovery.\n\nOne bad change can also spread widely. Test permissions and network boundaries before rollout. Later, compare the live settings with the approved definition to catch drift, meaning an unexpected difference from the intended state.',
      },
      {
        title: 'Isolation in networks, plants and services',
        text: 'Logical segmentation separates traffic with rules on shared infrastructure. Physical segmentation uses separate equipment or links.\n\nAn air-gapped network has no direct communications connection to an outside network. Procedures for removable media and maintenance still matter because people can carry data across the gap.\n\nOperational technology (OT) monitors or controls physical processes, such as filling a tank. Such a process often cannot be stopped, and a delay can be dangerous. That limits when it may be off and which security checks may run on it.\n\nMicroservices split an application into small, independently deployable services. Each boundary needs an explicit service identity and access rule. A reporting service can then read its own data without receiving access to the entire application.',
      },
      {
        title: 'Operating through interruptions',
        text: 'Availability is the ability to use a service when needed. Resilience is the ability to keep critical functions working through disruption and to adapt and recover.\n\nEstimate peak compute, cooling and power requirements, including what happens after the loss of one site.\n\nCheck ease of recovery by rebuilding the service with the people, keys and dependencies actually available during an outage.\n\nA component can be proprietary, which means one company owns the code, or open source. For both, ask who supplies fixes, how quickly you can apply them, and who can help. Open source gives teams access to the source code under its licence. Proprietary offerings can provide a contracted support path.\n\nUsability matters for either choice. If operators cannot reliably follow the recovery procedure in a timed exercise, revise the design or the procedure.',
      },
      {
        title: 'The business case for a boundary',
        text: 'Data classification assigns handling requirements based on sensitivity and business impact. Data sovereignty is about which country’s laws apply to the data.\n\nAsk where primary records, replicas, logs and backups reside and who can operate on them. Record who owns the data, who operates each service and who accepts any remaining risk.\n\nBudget for staff, support, replacement equipment and data-transfer charges alongside compute.\n\nScalability describes how well the system handles growth in demand. Capacity in a cloud may grow faster than capacity at a local site, subject to quotas and cost.\n\nEnvironmental requirements such as temperature, humidity and reliable electrical supply may govern where equipment can run.\n\nCompare the credible harm from outages or disclosure with the cost and practical effort of each design.',
      },
    ],
    questions: [
      {
        prompt: 'Three hospitals need a cloud reserved for their consortium and a common handling policy. Which deployment model fits?',
        answer: 'A community cloud fits the shared membership and requirements. The consortium should still verify tenant isolation, where replicas reside, and which party approves access and restores data.',
      },
      {
        prompt: 'A serverless invoice function can read every customer data store. Who should change that?',
        answer: 'The customer team should restrict the function’s service identity to the specific store and operations it needs. The provider runs the execution environment, while customer policy controls what the function can reach.',
      },
      {
        prompt: 'A plant needs strict separation from office traffic and still accepts technician updates by removable drive. What controls belong around that update path?',
        answer: 'Use a documented transfer process with approved media, update authenticity checks, dedicated staging and an auditable maintenance window. Separation removes the direct network path. A technician carrying a drive still crosses the boundary.',
      },
      {
        prompt: 'Two public cloud providers run separate instances but share one sign-in service. What should a recovery exercise test?',
        answer: 'Exercise a failure of the shared sign-in service and check which functions and recovery accounts remain usable. The deployment has provider diversity at the compute layer, with a common dependency in the access path.',
      },
    ],
    sources: [
      {
        label: 'NIST — SP 800-145, The NIST Definition of Cloud Computing',
        url: 'https://csrc.nist.gov/pubs/sp/800/145/final',
      },
      {
        label: 'NIST — SP 800-82 Rev. 3, Guide to Operational Technology Security',
        url: 'https://csrc.nist.gov/pubs/sp/800/82/r3/final',
      },
      {
        label: 'AWS — Well-Architected Framework, Security Pillar',
        url: 'https://docs.aws.amazon.com/wellarchitected/latest/framework/security.html',
      },
    ],
    terms: [
      {
        term: 'Community cloud',
        aliases: [],
        definition: 'Cloud infrastructure reserved for a group of organisations with shared requirements.',
      },
      {
        term: 'Infrastructure as Code',
        aliases: ['IaC'],
        definition: 'Declarative or scripted definitions of infrastructure that teams can review, version and deploy.',
      },
      {
        term: 'Operational technology',
        aliases: ['OT'],
        definition: 'Systems that monitor or change physical processes and equipment.',
      },
      {
        term: 'Data sovereignty',
        aliases: [],
        definition: 'The jurisdiction and legal authority that can apply to data, including data held or operated abroad.',
      },
    ],
  },
  {
    id: 'objective-3-2',
    title: 'Control what can reach each service',
    summary: 'Choose which traffic can cross between services and which checks apply before a request can use a resource.',
    intuition: 'In a hospital visitors reach the entrance hall, staff reach the wards, and only a few people reach the medicine store. Nobody gets to the store just because they are already inside the building. Networks can be divided like that.',
    figureAfter: 'Place controls where traffic crosses zones',
    conceptFigures: { 'Verify the user, the device and the application': 'two-laptops', 'Give remote work a bounded access path': 'whole-net-or-one-app', 'Decide what a broken control should do': 'fail-open-closed' },
    concepts: [
      {
        title: 'Place controls where traffic crosses zones',
        text: 'A security zone groups resources with similar protection needs. Put an internet-facing gateway in an isolated zone, application workers behind it and sensitive stores deeper inside.\n\nA firewall enforces allowed traffic between zones. Place its rules where they govern the path in both directions, and isolate management interfaces from ordinary users.\n\nThe attack surface is the set of reachable interfaces, identities and functions that need protection. Inventory each permitted path, including maintenance.\n\nUsing products from different makers means that one flaw does not hit everything at once. It also means more work to connect and maintain them. Test whether independent-looking paths share power, management or identity services.',
      },
      {
        title: 'Verify the user, the device and the application',
        text: 'Zero Trust grants access to a specific resource based on evidence, with no automatic trust from network location. User authentication verifies the claimed identity.\n\nA device inventory tells the team which devices it manages and who uses them. Device health describes current conditions such as patch level, disk encryption and whether protective tools are running.\n\nThe application access rule combines those signals with the requested action. A managed laptop with current checks might open the payroll application for a payroll analyst, while a personal device can reach a separate enrolment page.\n\nReassess access when context or health changes. Least privilege gives each identity only the permissions its work requires.',
      },
      {
        title: 'Give remote work a bounded access path',
        text: 'A virtual private network (VPN) provides protected network connectivity across a shared or untrusted network. Tunnelling carries traffic inside another protocol. A secure tunnel also needs protections such as authentication and encryption.\n\nDecide what a remote user can reach after connecting, and bind access to named accounts with a process for enrolment, changes and revocation.\n\nSecurity Service Edge (SSE) delivers controls such as secure web access and per-application private access through a cloud service. It can broker access to one internal application from a laptop without routing that laptop into the full internal network.\n\nConfirm where inspection occurs, how policy decisions are logged and what access survives a service outage.',
      },
      {
        title: 'Protect messages, files and management channels',
        text: 'Transport Layer Security (TLS) protects communication between the endpoints of a connection. If a gateway terminates that connection, it can read the contents.\n\nEnd-to-end encrypted messaging keeps message contents readable only at the communicating ends under normal operation, so device security and recipient verification matter.\n\nTransfer sensitive files through an approved encrypted service, limit recipients and expiry, and record delivery and access.\n\nDomain Name System Security Extensions (DNSSEC) protect the authenticity and integrity of signed name records when validated. TLS still protects the application connection.\n\nOut-of-band management uses a separate management path so operators can restore equipment when the production path is down. Restrict that path to authorised administrators and test it under outage conditions.',
      },
      {
        title: 'Keep human and service privileges narrow',
        text: 'Use separate least-privilege accounts for routine work and administrative work. Privilege creep occurs when access accumulates after role changes or temporary assignments.\n\nReconcile grants against current work and give temporary grants an expiry.\n\nServices also need identities. In Microsoft Active Directory, a group Managed Service Account (gMSA) can serve multiple authorised hosts with automatic password management.\n\nLimit which hosts can retrieve the managed credential and grant the service only its required access.',
      },
      {
        title: 'Decide what a broken control should do',
        text: 'A control fails closed when a failure blocks the protected action. It fails open when the action remains possible.\n\nFor a sensitive application, an unavailable policy service may mean denying new sessions and recording the interruption.\n\nFor doors and machines the safety of people comes first: an exit has to open when the power fails.\n\nDefine outage behaviour with operators, record who can use emergency access, and test how alerts, logging and normal enforcement return.',
      },
    ],
    questions: [
      {
        prompt: 'An internet-facing service needs read-only access to one store. Where should you enforce that boundary?',
        answer: 'Separate the public gateway, worker and store into zones and allow only the required connections across them. Also authorise the worker’s identity for the required reads so a permitted network path alone does not grant database writes.',
      },
      {
        prompt: 'A help-desk contractor needs one internal application. What would justify choosing brokered application access?',
        answer: 'It can limit access to the named application and require current device health and authentication before granting a session. Scope the contractor account independently and revoke it when the engagement ends.',
      },
      {
        prompt: 'A team gives a reporting gMSA permission to administer every server because its password is rotated automatically. Which setting should change?',
        answer: 'Reduce the account to the permissions the report requires and restrict the hosts allowed to retrieve its credential. Automatic password management addresses credential upkeep. The permission policy still determines what the account can do.',
      },
      {
        prompt: 'An office loses both normal network routing and the identity policy service. How should operators regain control without opening payroll to everyone?',
        answer: 'Keep ordinary payroll access subject to its fail-closed policy and use a pre-authorised out-of-band management path to restore infrastructure. Record emergency operations and verify policy and logging before returning to normal access.',
      },
    ],
    sources: [
      {
        label: 'NIST — SP 800-207, Zero Trust Architecture',
        url: 'https://csrc.nist.gov/pubs/sp/800/207/final',
      },
      {
        label: 'CISA — Zero Trust Maturity Model',
        url: 'https://www.cisa.gov/resources-tools/resources/zero-trust-maturity-model',
      },
      {
        label: 'NIST — SP 800-53 Rev. 5, Security and Privacy Controls',
        url: 'https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final',
      },
      {
        label: 'Microsoft — Group Managed Service Accounts overview',
        url: 'https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/group-managed-service-accounts/group-managed-service-accounts/group-managed-service-accounts-overview',
      },
      {
        label: 'IETF — RFC 8446, TLS 1.3',
        url: 'https://www.rfc-editor.org/info/rfc8446/',
      },
      {
        label: 'IETF — RFC 4033, DNS Security Introduction and Requirements',
        url: 'https://www.rfc-editor.org/info/rfc4033/',
      },
    ],
    terms: [
      {
        term: 'Zero Trust',
        aliases: ['Zero Trust architecture'],
        definition: 'An architecture that grants access to resources based on explicit evidence and policy without trusting network location by itself.',
      },
      {
        term: 'Security Service Edge',
        aliases: ['SSE'],
        definition: 'Cloud-delivered security controls for access to the web, cloud services and private applications.',
      },
      {
        term: 'Group Managed Service Account',
        aliases: ['gMSA'],
        definition: 'An Active Directory service identity with managed credentials that authorised hosts can use.',
      },
      {
        term: 'Out-of-band management',
        aliases: [],
        definition: 'Administration over a path separate from the production data path.',
      },
      {
        term: 'Fail closed',
        aliases: ['Fails closed'],
        definition: 'Block the protected action when the enforcing component cannot make or apply its decision.',
      },
    ],
  },
  {
    id: 'objective-3-3',
    title: 'Protect data as it moves and changes',
    summary: 'Choose safeguards based on what the data contains, how it is being used and who needs it.',
    intuition: 'A café prints only the last four digits of your card on the receipt. That is enough to recognise the payment and not enough to use the card. Good data protection asks the same thing each time: what does this person really need to see?',
    figureAfter: 'Choose what a recipient should be able to see',
    conceptFigures: { 'Assign decisions and operating duties': 'who-decides', 'Control copies from creation through disposal': 'where-copies-go' },
    concepts: [
      {
        title: 'Shape and state guide the first control',
        text: 'Structured data has a defined arrangement such as named columns in a records table. Unstructured data includes free-text notes, images or recordings without a uniform field layout.\n\nA filter can validate a column in a table, while free text and images may require a separate review for the same information.\n\nData at rest is stored, data in transit is travelling between systems and data in use is being processed or displayed.\n\nEncrypt a stored archive and protect its network connection during transfer. After an approved application decrypts the file, restrict who can view, export or copy it and which processes can read its contents.',
      },
      {
        title: 'Turn classifications into handling rules',
        text: 'Public information is approved for broad release. Sensitive is a broad label for material that needs protection. An organisation might label a contract confidential and a small set of medical records restricted, with tighter controls on the latter.\n\nCritical marks information the organisation needs to keep a function working. A published evacuation directory can be public and still critical for availability.\n\nSecret and Top Secret can be formal national security classifications. In the United States, for example, these labels correspond to different levels of national security damage expected from unauthorised disclosure.\n\nUse the applicable classification authority and handling rules when those labels carry formal meaning. For internal classifications, document what each label changes for access, storage, transfer and destruction.',
      },
      {
        title: 'Choose what a recipient should be able to see',
        text: 'Masking hides all or part of a value, as when support staff see only the last four digits of an account identifier. Filtering limits which records or fields are returned or sent.\n\nTokenisation substitutes a surrogate value that an authorised service can map back to the original.\n\nEncryption uses a key to make information readable only to parties with the required key.\n\nHashing produces a digest for comparison or an integrity check. A plain hash is a weak protection for something that can be guessed. Whoever hashes all possible phone numbers will find the matching one.\n\nObfuscation makes meaning harder to read. In this lesson, data transpose means rearranging positions in data, such as reordering fields to suit a restricted export format. Treat rearrangement alone as obfuscation.\n\nDe-identification makes it harder to connect records to individuals. It changes identifying details and checks what could still be worked out from combined fields or outside data.',
      },
      {
        title: 'Assign decisions and operating duties',
        text: 'A data owner sets handling requirements and approves uses. A steward maintains definitions, quality and policy practices. A custodian runs safeguards such as backups and storage access. A data operator carries out authorised processing or routine maintenance.\n\nJob titles vary, so write down who can approve a change and who implements it.\n\nIn privacy frameworks that use these terms, a controller determines the purposes and means of processing personal data. A processor handles data on its behalf, and a subprocessor handles delegated processing for that processor.\n\nDocument the delegation and approved uses before allowing records to flow to another organisation.',
      },
      {
        title: 'Control copies from creation through disposal',
        text: 'At creation, mark or label records so people and automated controls can recognise their handling requirements. During management, review permissions and storage placements.\n\nData location describes where copies reside. Data placement is the decision to store or process copies in selected systems or regions.\n\nGeofencing uses a geographic signal to allow or limit an action. Signals can be uncertain, so pair them with explicit access and placement controls.\n\nWhen distributing records, account for endpoints such as laptops and phones, including local downloads and synchronised copies.\n\nSet retention for active records and backups. Suspend disposal under an applicable preservation hold, a direction to keep records for an investigation or legal matter.\n\nAt disposal, use sanitisation appropriate for the medium so the targeted data is infeasible to recover at the chosen effort level.',
      },
      {
        title: 'Identify applicable obligations before release',
        text: 'Standards specify handling practices and can become binding through contracts or policy.\n\nHealth data and other personal information need review for confidentiality and permitted use. Financial records can have access and retention requirements. Data about children can trigger additional collection or disclosure restrictions.\n\nIntellectual property may carry licence terms or trade-secret safeguards. Legal data can be subject to restricted access and preservation duties.\n\nBefore releasing a mixed dataset, list its fields and its purpose. Ask the responsible owner and legal counsel which requirements apply. Then record the permitted users, the destination and the retention period.',
      },
    ],
    questions: [
      {
        prompt: 'An encrypted report is opened on a managed tablet. Which data state now needs additional protection?',
        answer: 'The displayed information is in use. Limit viewing and export through application permissions and device controls. Also account for cached and downloaded copies as data at rest.',
      },
      {
        prompt: 'A help desk needs to confirm the last four digits of an identifier and an analysis team needs to join records without seeing that identifier. Which tools fit?',
        answer: 'Mask the value in the support view, and use a stable token with a protected mapping for the approved join. Assess the joined result for re-identification because other fields may still reveal the individual.',
      },
      {
        prompt: 'A provider keeps its primary copy in the approved region but writes backups elsewhere. What should the owner review?',
        answer: 'Verify backup and log locations, permitted jurisdictions and who can retrieve each copy. Update placement and retention rules across the service, including any subprocessors. An access geofence alone leaves the backup in its existing location.',
      },
      {
        prompt: 'A retired system contains records covered by a preservation hold. How should the custodian handle the retirement?',
        answer: 'Preserve the required records and their integrity through an approved transfer or hold on the original media. Then sanitise only media and copies cleared for disposal. Record who authorised each action.',
      },
    ],
    sources: [
      {
        label: 'NIST — SP 800-122, Protecting the Confidentiality of Personally Identifiable Information',
        url: 'https://csrc.nist.gov/pubs/sp/800/122/final',
      },
      {
        label: 'NIST — SP 800-188, De-Identifying Government Datasets',
        url: 'https://csrc.nist.gov/pubs/sp/800/188/final',
      },
      {
        label: 'NIST — SP 800-88 Rev. 2, Guidelines for Media Sanitization',
        url: 'https://csrc.nist.gov/pubs/sp/800/88/r2/final',
      },
      {
        label: 'NIST — SP 800-53 Rev. 5, Security and Privacy Controls',
        url: 'https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final',
      },
      {
        label: 'U.S. National Archives — Executive Order 13526, Classified National Security Information',
        url: 'https://www.archives.gov/isoo/policy-documents/cnsi-eo.html',
      },
      {
        label: 'European Data Protection Board — Guidelines 07/2020 on the concepts of controller and processor',
        url: 'https://www.edpb.europa.eu/documents/guideline/guidelines-072020-on-the-concepts-of-controller-and-processor-in-the-gdpr_en',
      },
    ],
    terms: [
      {
        term: 'Tokenisation',
        aliases: ['Tokenization'],
        definition: 'Replacing an original value with a surrogate that can be linked to it under controlled conditions.',
      },
      {
        term: 'De-identification',
        aliases: ['Deidentification'],
        definition: 'Processing data to reduce the risk of associating records with specific individuals.',
      },
      {
        term: 'Data custodian',
        aliases: [],
        definition: 'The role responsible for operating controls that protect stored or processed data.',
      },
      {
        term: 'Data controller',
        aliases: [],
        definition: 'The party that determines why and how personal data is processed in frameworks using this term.',
      },
      {
        term: 'Preservation hold',
        aliases: ['Legal hold'],
        definition: 'A direction to retain potentially relevant information and suspend routine disposal.',
      },
    ],
  },
  {
    id: 'objective-3-4',
    title: 'Keep services running and recover them',
    summary: 'Measure how long the service can be unavailable and how much data it can lose, then test the recovery plan.',
    intuition: 'You write a long letter and save it every hour. When the computer fails, you ask two different questions: how much of the letter is gone, and how long until I can write again? The answers can be ten minutes and two days. Recovery planning keeps these two questions apart.',
    figureAfter: 'Set targets before choosing equipment',
    conceptFigures: { 'Choose how ready the second site must be': 'ready-sites', 'Build redundancy across independent dependencies': 'one-circuit', 'Keep and test recoverable copies': 'replica-and-backup', 'Read measured availability alongside recovery targets': 'up-and-down' },
    concepts: [
      {
        title: 'Set targets before choosing equipment',
        text: 'Business continuity keeps essential work going during disruption, sometimes with a manual fallback. Disaster recovery restores technology and data after a major interruption.\n\nThe recovery time objective (RTO) sets the target time to resume a service. The recovery point objective (RPO) sets how far back in time the recovered data can be.\n\nA two-hour RTO and fifteen-minute RPO call for service within two hours and recovery of data current to within fifteen minutes before the disruption.\n\nCapacity planning estimates the staff, compute, storage, network and power needed when demand changes or one component is unavailable. Size the recovery system for the work the continuity plan says it must carry.',
      },
      {
        title: 'Choose how ready the second site must be',
        text: 'A hot site is equipped and maintained for rapid activation. A warm site has some equipment or services ready, with work still needed to restore full operations. A cold site provides space and basic facilities, with equipment or restoration steps to arrange.\n\nCheck environmental dependencies such as flood exposure, cooling, fuel and geographic separation, plus the time needed to recover data and access.\n\nPlatform diversity uses a different vendor platform, hardware type or virtualisation technology to reduce dependence on the same failure. It adds recovery work where formats or operating procedures differ.\n\nProve the essential workload can run on the alternate platform with the keys, staff and interfaces available there.',
      },
      {
        title: 'Build redundancy across independent dependencies',
        text: 'A load balancer distributes requests among healthy service instances. A cluster coordinates multiple nodes to provide a service. Autoscaling adds or removes capacity as demand changes.\n\nHigh availability uses these and other controls to reduce interruptions. A multicloud system can provide an alternate runtime, but a shared identity service or connection may still interrupt both paths.\n\nStorage redundancy keeps extra copies of current data or redundant information for rebuilding after a device failure. Replication, which repeats every change on a second system, also repeats the bad ones.\n\nAn uninterruptible power supply (UPS) keeps equipment powered briefly during an outage. A redundant power supply (RPS) supplies an alternate path if a supply fails.\n\nSeparate feeds matter if both supplies depend on one circuit.\n\nA generator provides longer-duration power given fuel and successful transfer. A surge protector limits transient overvoltage.',
      },
      {
        title: 'Keep and test recoverable copies',
        text: 'Set backup scope to include data, service configurations, and the means to recover keys and dependencies. Retention defines how long recovery points remain available.\n\nImmutability keeps a copy from being altered or deleted under its configured protection for a period. Restrict backup administration and test restoration in an isolated environment.\n\nOpen restored records and confirm that users can complete a representative transaction.\n\nTest failover by switching service to a standby path under controlled conditions. A simulation exercises decisions with a model or staged event.\n\nParallel processing runs the alternate alongside the current system to compare results before a changeover.\n\nMeasure recovery time, newest consistent record and standby capacity, then use the results to fix gaps.',
      },
      {
        title: 'Read measured availability alongside recovery targets',
        text: 'Mean time between failures (MTBF) is the average operating time between failures for repairable equipment. Mean time to repair (MTTR) is the average repair interval in this simple model.\n\nFor a component alternating between operation and repair, its long-run availability is \\[A = \\frac{\\text{MTBF}}{\\text{MTBF}+\\text{MTTR}}\\] when these two intervals account for the time observed.\n\nFor example, 99 hours operating and one hour repairing on average gives \\(A = 99/100 = 0.99\\).\n\nA high average can include an outage that exceeds the RTO. Measure recovery separately and include detection, dependencies and service checks in the exercise.',
      },
    ],
    questions: [
      {
        prompt: 'An outage starts at 10:00. The service resumes at 11:20 and its latest consistent record is from 09:35. Does this meet a two-hour RTO and fifteen-minute RPO?',
        answer: 'The 80-minute outage meets the RTO. The 25-minute data gap exceeds the RPO by ten minutes. Improve the frequency or recoverability of consistent recovery points and repeat the test.',
      },
      {
        prompt: 'A service loses a disk and keeps running. Later an operator deletes a folder, and every live copy reflects the deletion. Which protection can recover it?',
        answer: 'Restore an earlier version from a backup retained before deletion. The redundant live storage sustained service through the disk failure, and a separate recovery point protects against unwanted logical changes.',
      },
      {
        prompt: 'A standby site has servers ready but takes a day to stage data. The business can tolerate four hours. Which readiness issues should you address?',
        answer: 'Stage a recoverable data copy and test a timed restoration with the required keys and access. The site behaves like a warm site for this service. Its data readiness and actual recovery time decide whether it can meet the target.',
      },
      {
        prompt: 'A repairable component averages 196 operating hours per failure and four hours per repair. In the simple model, what is its availability and can you infer a two-hour RTO is always met?',
        answer: 'Availability is \\(196/(196+4)=0.98\\), or 98 percent. The repair average measures component behaviour. Verify the service recovery objective directly, including any standby path that could restore service before repairs finish.',
      },
    ],
    sources: [
      {
        label: 'NIST — SP 800-34 Rev. 1, Contingency Planning Guide for Federal Information Systems',
        url: 'https://csrc.nist.gov/pubs/sp/800/34/r1/upd1/final',
      },
      {
        label: 'NIST — SP 800-53 Rev. 5, Contingency Planning and Physical Protection controls',
        url: 'https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final',
      },
      {
        label: 'AWS — Well-Architected Framework, Reliability Pillar',
        url: 'https://docs.aws.amazon.com/wellarchitected/latest/framework/reliability.html',
      },
    ],
    terms: [
      {
        term: 'Recovery time objective',
        aliases: ['RTO'],
        definition: 'The target elapsed time for resuming a service after disruption.',
      },
      {
        term: 'Recovery point objective',
        aliases: ['RPO'],
        definition: 'The maximum tolerable age of restored data relative to the disruption.',
      },
      {
        term: 'Mean time between failures',
        aliases: ['MTBF'],
        definition: 'Average operating time between failures of a repairable component.',
      },
      {
        term: 'Mean time to repair',
        aliases: ['MTTR'],
        definition: 'Average repair time under a defined measurement convention.',
      },
      {
        term: 'Failover',
        aliases: [],
        definition: 'Switching a service to a standby component, path or site after a failure or during a test.',
      },
    ],
  },
];
