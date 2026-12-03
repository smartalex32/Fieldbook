# Security+ SY0-701 to SY0-801 crossover and glossary audit

## A. What carries over from SY0-701

The comparison uses CompTIA’s published SY0-701 v5.0 and SY0-801 V8 v2.0 PDFs. Weights are the published domain percentages. Objective counts count numbered headings. Mappings identify where to reuse study material by subject, since a single old objective can feed several new ones. [SY0-701 objectives](https://assets.ctfassets.net/82ripq7fjls2/6TYWUym0Nudqa8nGEnegjG/0f9b974d3b1837fe85ab8e6553f4d623/CompTIA-Security-Plus-SY0-701-Exam-Objectives.pdf), [SY0-801 objectives](https://assets.ctfassets.net/82ripq7fjls2/6TYWUym0Nudqa8nGEnegjG/efe4d00ab0b7980a594b83edf67db802/CompTIA_Security__SY0-801_Exam_Objectives__2.0_.pdf)

| Domain | SY0-701 weight | SY0-801 weight | Change | Numbered objectives |
| --- | ---: | ---: | ---: | --- |
| 1 General Security Concepts | 12% | 16% | +4 pp | 4 → 3 |
| 2 Threats and Vulnerabilities | 22% | 24% | +2 pp | 5 → 6 |
| 3 Security Architecture | 18% | 19% | +1 pp | 4 → 4 |
| 4 Security Operations | 28% | 27% | −1 pp | 9 → 8 |
| 5 Security Program Management and Oversight | 20% | 14% | −6 pp | 6 → 6 |
| Total | 100% | 100% | | 28 → 27 |

The Domain 2 title changes its final word from “Mitigations” to “Attacks.” Much of the mitigation material resurfaces in the operations domain. As a study plan, put material you already know against the current objective numbers and practise the V8 scenarios that add different decisions or evidence.

| SY0-701 | Primary SY0-801 destination | What to reuse and revisit |
| --- | --- | --- |
| 1.1–1.2 | 1.1, 3.2, 4.1, 5.5 | Reuse control categories and functions, confidentiality, integrity and availability, accountability, and non-repudiation. Zero Trust principles sit in 1.1 and their application in 3.2. Deception controls reappear in 4.1, and gap analysis is explicit in 5.5. Physical security is distributed across 1.1, 2.3, 5.1, and 5.5. |
| 1.3 → 1.2 | 1.2 | Reuse approvals, impact analysis, rollback, testing, maintenance windows, and version control. Practise handling change advisory boards and deciding when a controlled forward fix may be preferred. |
| 1.4 → 1.3 | 1.3, 3.3 | Reuse symmetric and asymmetric encryption, cryptographic hashing and salting, signing, key exchange, and certificate trust. Wildcard certificates and encryption protocols are visible in the V8 breakdown. Data masking and tokenisation recur in 3.3. Explicit V7 bullets on blockchain and open public ledgers have no direct V8 counterpart. |
| 2.1 → 2.2 | 2.2 | Reuse actor capability, access, resourcing, and motivation. Revisit the broader actor and motive categories and judge what the evidence can support. |
| 2.2 → 2.3–2.4 | 2.3, 2.4, 2.5 | V8 separates how a threat reaches a target, where exposure exists, and what defenders can observe. Revisit collaboration services, image cues, hosted software, browser and session exposure, and deepfakes. |
| 2.3 → 2.1 and 2.4 | 2.1, 2.4, 2.6 | Reuse patch, configuration, and software lifecycle knowledge. V8 2.1 foregrounds threat intelligence and vulnerability prioritisation using CVE identifiers and CVSS severity. It names stale credentials, public repositories, public object storage and large language models in 2.4. |
| 2.4 → 2.5 | 2.5 | Reuse evidence-based recognition of malware, credential abuse, physical incidents, and manipulation. Practise correlating hashes, processes, timestamps, and identity or session anomalies. |
| 2.5 → 4.1 | 4.1, 4.2–4.3 | Retain segmentation, least privilege, hardening, and monitoring. Apply mitigation in operations alongside the overlapping material from V7 4.1 and 4.5. Decommissioning and vulnerability remediation also recur in dedicated lessons. |
| 3.1 → 3.1 | 3.1 | Reuse on-premises, cloud, infrastructure as code, and separation of environments. Compare public, private, community, and hybrid deployment, multicloud dependencies, provider responsibilities, power, and data sovereignty. |
| 3.2 → 3.2 | 3.2 | Reuse security zones, protected remote access, device placement, and failure modes. V8 applies Zero Trust through device health, inventory and application access, and names Security Service Edge, group managed service accounts, privilege creep, and out-of-band management. |
| 3.3 → 3.3 | 3.3, 5.4 | Reuse classification, states of data, masking, and encryption. V8 names handling throughout the data lifecycle, operational data roles, and compliance categories. Privacy obligations and the processor distinction are reinforced in 5.4. |
| 3.4 → 3.4 | 3.4 | Reuse redundancy, restore exercises, and backup practices. V7 5.2’s recovery time and recovery point objectives and repair and failure metrics are now explicit architecture measures. |
| 4.1 and 4.5 → 4.1 | 4.1 | Reuse hardening, application and network protections, endpoint defence, and device management. Practise selecting email authentication, repository checks, and detection across systems. |
| 4.2–4.4 → 4.2–4.4 | 4.2, 4.3, 4.4 | Reuse asset lifecycle, vulnerability identification through verification, and alerting. Revisit cloud security posture monitoring, prioritisation using assessment reports, orchestration, and network telemetry. |
| 4.6 → 4.5 | 4.5 | Reuse provisioning, federation, multifactor authentication, and access models. Revisit examples involving passkeys, emergency accounts, account reviews, and compromised credentials. |
| 4.7 → 4.6 | 4.6 | Reuse provisioning automation, guardrails, baselines, and integrations. V8 explicitly includes continuous integration and deployment, desired-state work, agentic AI, chatbots, and predictive or AI-augmented baselines. |
| 4.8–4.9 → 4.7–4.8 | 4.7, 4.8 | Reuse exercises, incident handling, evidence preservation, and log sources. V8 calls out stakeholder and mandatory reporting, post-incident reporting, and additional forensic artifacts and traffic flow exports. |
| 5.1–5.2 → 5.1–5.2 | 5.1, 5.2; also 1.2, 3.3, 3.4 | Reuse policy and procedure design, the risk register, risk treatments, and annualised loss maths. V8 makes governance artifacts more specific and distinguishes business continuity and disaster recovery plans. Review stakeholder ownership, residual risk, and management oversight. |
| 5.3 → 5.3 | 5.3 and 2.3 | Reuse due diligence, contracts, the right to audit, and authorised supplier assessment. Add procurement document selection, service-level targets, registries, assurance constraints, jurisdiction, financial return, and exit planning. The technology supply chain also remains a threat vector. |
| 5.4 → 5.4 | 5.4 and 4.7 | Reuse compliance evidence and consequences, privacy roles, and erasure. Add role-based financial-crime and anti-bribery training, privacy choices and processing restrictions, and preservation under legal holds and orders. Incident-specific reporting is explicit in 4.7. |
| 5.5 → 5.5 | 5.5 | Reuse internal and external audits, and the purpose and authorisation of scoped testing. Add sampling, assertions, the audit charter, evidence reference models, benchmarking, and functional and behavioural tests. |
| 5.6 → 5.6 | 5.6 | Reuse social engineering awareness and credential, remote-work, and removable-media habits. Add training cadence and delivery choices, management metrics, and interpretation of behaviour-based risk scores. |

### AI governance and post-quantum cryptography

- **AI is a dedicated V8 objective.** Objective 2.6 adds AI-use risks such as model or data manipulation, inappropriate disclosure, unreliable output, bias, explainability, and privacy. Objective 2.4 lists large language models as a surface to assess, 2.5 lists deepfakes as a social engineering indicator, and 4.6 names defensive AI use in operations. Apply governance through 5.1 policy, 5.2 risk review, 5.3 supplier evidence, 5.4 privacy and obligations, and 5.6 literacy. The voluntary NIST AI Risk Management Framework and the European Union AI Act are supplemental practice references for those decisions. They are outside the named Domain 5 subtopics. [NIST AI Risk Management Framework](https://www.nist.gov/itl/ai-risk-management-framework), [European Commission AI Act overview](https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai)
- **Post-quantum migration is a modern cryptography extension.** The supplied V8 v2.0 syllabus names algorithms, key exchange, certificates, and cryptographic vulnerabilities in 1.3 and 2.4. Neither published version in this comparison names post-quantum cryptography as a bullet. Use it to practise inventorying long-lived dependencies and distinguishing key establishment from signatures. NIST FIPS 203 standardises a key-encapsulation mechanism, and FIPS 204 and 205 standardise signature schemes. The primary study target remains the published 1.3 and 2.4 material. [NIST post-quantum standards announcement](https://csrc.nist.gov/News/2024/postquantum-cryptography-fips-approved/)
- **Cloud, Zero Trust, and supplier assurance carry over with different emphasis.** V8 asks learners to reason about cloud location and operating responsibility, verify device and identity context in architecture, and match vendor evidence to commitments and constraints. For a study exercise, take a hosted application and identify its trust decisions in 3.2, the protective evidence in 4.1–4.4, and the contractual and oversight questions in 5.3–5.5. [NIST SP 800-207, Zero Trust Architecture](https://csrc.nist.gov/pubs/sp/800/207/final), [NIST SP 800-161 Rev. 1 Update 1](https://csrc.nist.gov/pubs/sp/800/161/r1/upd1/final)

## B. Official acronym and glossary audit

**106 official entries** across the three-page Acronym List. Page 24 has 35, page 25 has 43, and page 26 has 28. Page 27 is the sample equipment, software, and tools appendix. An asterisk on an objective indicates a contextual teaching anchor when the acronym or expansion is absent from the objective bullets. These recommended definitions are original. [CompTIA SY0-801 v2.0, pp. 24–27](https://assets.ctfassets.net/82ripq7fjls2/6TYWUym0Nudqa8nGEnegjG/efe4d00ab0b7980a594b83edf67db802/CompTIA_Security__SY0-801_Exam_Objectives__2.0_.pdf)

The first string in a glossary entry is both the tooltip label and a trigger. Use the canonical name in the tables first. “Use” means add the displayed acronym as an alias where the course uses it. “Phrase” means trigger on the canonical or qualified phrase only. “Index” means retain the appendix entry for lookup and add a lesson trigger when the course teaches the contextual material. Fieldbook uses whole-token Unicode boundaries and exact case for one- to three-character uppercase alphanumeric aliases. Other aliases are case-insensitive, so a mixed-case alias such as “DoS” can mark ordinary usages such as “dos”. The renderer stores one definition per lowercased alias, so competing meanings must use qualified terms. [Course agent brief](course-agent-brief.md), [LessonText matcher](../src/components/lesson/LessonText.jsx)

### Page 24

| Official key | Recommended canonical entry | Objective | Alias | Definition |
| --- | --- | --- | --- | --- |
| AAA | Authentication, authorisation, and accounting | 1.1 | Use | Verifies identity, decides permitted actions, and records activity for accountability. |
| AI | Artificial intelligence | 2.6, 4.6 | Phrase | Computer-based capabilities that generate, predict, or recommend outcomes for defined tasks. |
| ALE | Annualised loss expectancy | 5.2 | Use | Expected loss per year for a defined risk scenario. |
| AML/CTF | Anti-money laundering and counter-terrorism financing | 5.4 | Use | Controls and obligations for identifying and preventing illicit finance. |
| APT | Advanced persistent threat | 2.3 | Use | A capable threat actor or operation that persistently pursues a target over time. |
| ARO | Annualised rate of occurrence | 5.2 | Use | Expected event count in a year under a stated risk model. |
| AUP | Acceptable use policy | 5.1 | Use | A policy that sets permitted use of organisational devices, accounts, or other resources. |
| BEC | Business email compromise | 5.6 | Use | Fraud that uses an apparent or compromised business identity to induce an unauthorised action. |
| BIMI | Brand Indicators for Message Identification | 4.1 | Use | A specification that lets supporting mail clients display a verified brand indicator when applicable requirements are met. |
| BIOS | Basic input/output system | 4.1\*, 4.2\* | Index | Startup firmware that initialises hardware and starts the boot process on compatible computers. |
| BYOD | Bring your own device | 5.1, 5.6 | Use | Use of a personal device for work under organisational conditions. |
| CAB | Change advisory board | 1.2 | Use | A group that reviews and advises on proposed changes and their risks. |
| CAPTCHA | CAPTCHA challenge | 2.3 | Phrase | A check intended to distinguish a human user from automated software. |
| CI/CD | Continuous integration and continuous deployment | 4.6 | Use | Automated integration and validation of changes followed by deployment when defined checks pass. |
| CIA | Confidentiality, integrity, and availability | 1.1 | Phrase | Limits access to authorised parties, protects accuracy and completeness, and keeps information usable when needed. |
| CRL | Certificate revocation list | 1.3 | Use | A certificate issuer’s signed list of certificates revoked before expiry. |
| CSPM | Cloud security posture management | 4.3 | Use | Evaluation of cloud resources for configuration weaknesses and policy gaps. |
| CSR | Certificate signing request | 1.3 | Use | A signed request with a public key and identifying information submitted to a certificate issuer. |
| CVE | Common Vulnerabilities and Exposures | 2.1 | Use | A programme and identifier format for publicly disclosed vulnerabilities. |
| CVSS | Common Vulnerability Scoring System | 2.1 | Use | A standardised scoring system for communicating technical vulnerability severity. |
| CWE | Common Weakness Enumeration | 2.1\*, 2.4\* | Use | A catalogue that groups recurring software and hardware weakness types. |
| DDoS | Distributed denial of service | 2.5 | Use | Loss or degradation of service caused by disruptive activity from multiple sources. |
| DoS | Denial of service | 2.5\*, 4.1\* | Phrase | Degradation or loss of access to a service for its intended users. |
| DHCP | Dynamic Host Configuration Protocol | 3.2\*, 4.8\* | Index | A protocol that supplies hosts with network configuration such as addresses and lease lifetimes. |
| DKIM | DomainKeys Identified Mail | 4.1 | Use | Email signing that lets a receiver verify covered message fields against a signing domain’s public key. |
| DLP | Data loss prevention | 4.1, 4.4 | Use | Controls that detect or restrict inappropriate movement or exposure of sensitive data. |
| DMARC | Domain-based Message Authentication, Reporting and Conformance | 4.1 | Use | A sending domain’s policy and reporting mechanism based on aligned SPF or DKIM authentication. |
| DNS | Domain Name System | 2.5 | Use | The distributed naming system that returns records about internet domains, including addresses. |
| EDR | Endpoint detection and response | 4.1 | Use | Collection of endpoint activity with capabilities for detection, investigation, and response. |
| EOI | Expression of interest | 5.3 | Use | A signal of interest in participating in an upcoming procurement. |
| GBIC | Gigabit interface converter | 4.2\* | Index | A removable network transceiver module used to connect compatible gigabit equipment to a physical medium. |
| gMSA | Group managed service account | 3.2 | Use | A Windows domain service identity whose password is managed automatically and can be used by authorised hosts. |
| HIDS | Host-based intrusion detection system | 4.1 | Use | Monitoring that detects suspicious activity on the protected host. |
| HIPS | Host-based intrusion prevention system | 4.1 | Use | Host software that can block a detected unwanted action under configured rules. |
| HR | Human resources | 4.8 | Phrase | The organisational function that can help verify employment records and coordinate employee-related investigations. |

### Page 25

| Official key | Recommended canonical entry | Objective | Alias | Definition |
| --- | --- | --- | --- | --- |
| IaC | Infrastructure as code | 3.1 | Use | Defining infrastructure in versionable files that automation can apply and review. |
| IDS | Intrusion detection system | 4.1 | Use | A system that observes and alerts on signs of unwanted activity. |
| IP | Internet Protocol | 2.5, 4.3 | Phrase | A protocol family that addresses and carries packets across interconnected networks. |
| IPFIX | Internet Protocol Flow Information Export | 4.8 | Use | A standard for sending network flow records from an exporter to a collector. |
| IPS | Intrusion prevention system | 4.1 | Use | A system that can act to block traffic or behaviour matching defined detection criteria. |
| IPSec | Internet Protocol Security | 3.2\* | Use | A suite for providing security services such as authentication and encryption for IP traffic. |
| LAN | Local area network | 3.1\*, 3.2\* | Index | A network serving a limited area such as a floor or building. |
| LDAP | Lightweight Directory Access Protocol | 4.5 | Use | A protocol for accessing and modifying directory entries, such as user and group records. |
| LLM | Large language model | 2.4, 2.6 | Use | A model trained on large collections of data to process or generate language and related outputs. |
| LMS | Learning management system | 5.6 | Use | A platform that delivers training and tracks assignments and outcomes. |
| MDM | Mobile device management | 4.1 | Use | Centralised enrolment, configuration, and compliance management for mobile or other managed devices. |
| MFA | Multifactor authentication | 4.5, 2.5 | Use | Authentication that checks evidence from at least two distinct factor categories. |
| MOA | Memorandum of agreement | 5.3 | Use | A document recording agreed responsibilities or commitments between parties. |
| MOU | Memorandum of understanding | 5.3 | Use | A document expressing shared intent and how parties expect to coordinate. |
| MSA | Master services agreement | 5.3 | Use | A contract establishing terms that apply to work across an ongoing supplier relationship. |
| MTBF | Mean time between failures | 3.4 | Use | Estimated average operating time between failures for a repairable system. |
| MTTR | Mean time to repair | 3.4 | Use | Average time to repair a failed component or service under a defined measurement convention. |
| NDA | Non-disclosure agreement | 5.3 | Use | An agreement restricting how designated confidential information may be used or shared. |
| NFC | Near-field communication | 2.3 | Use | A short-range wireless technology used for exchanges such as payments and access checks. |
| NIC | Network interface card | 4.2\* | Index | Hardware that provides a device’s network interface. |
| NIDS | Network-based intrusion detection system | 4.1 | Use | A sensor that detects and reports suspected intrusion activity in network traffic. |
| NIPS | Network-based intrusion prevention system | 4.1 | Use | A control positioned to block network traffic identified as unwanted by its rules. |
| NVD | National Vulnerability Database | 2.1\*, 4.3\* | Use | NIST’s repository that enriches published vulnerability records with reference and assessment data. |
| OAuth | OAuth authorisation framework | 4.5 | Use | A framework that lets a client obtain limited access to a resource. Applications that need an identity layer can use a protocol such as OpenID Connect. |
| OCSP | Online Certificate Status Protocol | 1.3 | Use | A protocol for requesting a certificate’s revocation status from a responder. |
| OS | Operating system | 2.4, 4.1 | Phrase | Software that manages a device’s resources and provides common services to applications. |
| OT | Operational technology | 2.3, 3.1 | Phrase | Systems that monitor or control physical processes and equipment. |
| OTP | One-time password | 4.5 | Use | A short-lived or single-use code used as evidence during authentication. |
| PDF | Portable Document Format | 2.3 | Use | A format designed to preserve document presentation across viewing environments. |
| PIR | Post-incident reporting | 4.7 | Phrase | Reporting after an incident that documents findings, decisions, and follow-up actions. |
| PKI | Public key infrastructure | 1.3 | Use | Roles, systems, and practices used to manage certificate-based trust and public keys. |
| QR | Quick response code | 2.3 | Phrase | A two-dimensional barcode that can encode a link or other data. |
| RCS | Rich Communication Services | 2.3 | Use | A messaging standard offering features such as rich media and delivery status. |
| RF | Radio frequency | 2.3 | Phrase | The frequency of electromagnetic signals used in radio communications. |
| RFC | Request for Comments | 5.1 | Use | A document in the internet technical publication series. Its status shows whether it defines a standard or has another purpose. |
| RFI | Request for information | 5.3 | Use | A document seeking supplier details before the buyer settles on a purchase or approach. |
| RFP | Request for proposal | 5.3 | Use | A solicitation for a proposed solution and commercial terms against stated requirements. |
| RFQ | Request for quote | 5.3 | Use | A solicitation that asks suppliers to price specified goods or services. |
| ROI | Return on investment | 5.3, 5.2\* | Use | Net benefit divided by investment cost under stated assumptions. |
| RPO | Recovery point objective | 3.4 | Use | The target limit on acceptable data loss measured as time before disruption. |
| RPS | Redundant power supply | 3.4 | Use | Additional power hardware arranged to maintain supply if a unit fails. |
| RTF | Rich Text Format | 2.3 | Use | A document format that represents text along with formatting information. |
| RTO | Recovery time objective | 3.4 | Use | The target time within which a service or capability should be restored after disruption. |

### Page 26

| Official key | Recommended canonical entry | Objective | Alias | Definition |
| --- | --- | --- | --- | --- |
| SaaS | Software as a service | 2.3, 3.1\* | Use | Software operated by a provider and accessed as a service by customers. |
| SAML | Security Assertion Markup Language | 4.5 | Use | A standard for exchanging assertions about identity or access between trusted parties. |
| SCAP | Security Content Automation Protocol | 4.4 | Use | A suite of specifications for representing and automating configuration and vulnerability assessment. |
| SELinux | Security-Enhanced Linux | 4.1 | Use | A policy-based mandatory access control mechanism for Linux. |
| SFP | Small form-factor pluggable transceiver | 4.2\* | Index | A compact replaceable module linking a network equipment port to an optical or electrical medium. |
| SIEM | Security information and event management | 4.4 | Use | A system that collects and correlates security records to support monitoring and investigation. |
| SLE | Single loss expectancy | 5.2 | Use | Estimated loss from one occurrence of a defined event. |
| SMS | Short Message Service | 2.3 | Use | A cellular service for exchanging short text messages. |
| SNMP | Simple Network Management Protocol | 4.4 | Use | A protocol for monitoring and managing network device information. |
| SOAR | Security orchestration, automation, and response | 4.6\*, 4.4\* | Use | Integration of tools and defined workflows to coordinate and automate security operations. |
| SOC | Security operations centre | 4.4\*, 4.7\* | Phrase | A team or function that monitors security events and coordinates investigation and response. |
| SOP | Standard operating procedure | 5.1, 1.2 | Use | Approved instructions and responsibilities for carrying out repeatable work. |
| SOW | Statement of work | 5.3 | Use | A document setting out work to be performed, deliverables, and acceptance terms. |
| SPF | Sender Policy Framework | 4.1 | Use | A DNS-based policy that helps receivers check whether the sending host is authorised for a domain used by the mail transaction. |
| SQL | Structured Query Language | 2.5\* | Use | A language for defining, querying, and modifying data in relational database systems. |
| SSE | Security Service Edge | 3.2 | Use | Cloud-delivered security capabilities for controlling user and device access to applications and web services. |
| SSO | Single sign-on | 4.5 | Use | Reuse of an authenticated session or identity relationship to access multiple applications. |
| TLS | Transport Layer Security | 1.3\*, 3.2\* | Use | A protocol that protects a communications channel and can authenticate its peers. |
| TOC | Time of check | 2.4 | Phrase | The instant at which a system evaluates a condition that a later operation relies on. |
| TOU | Time of use | 2.4 | Phrase | The instant at which a system acts on a resource or value whose state was previously checked. |
| UPS | Uninterruptible power supply | 3.4 | Use | Equipment that temporarily supplies power when the main source is interrupted. |
| USB | Universal Serial Bus | 2.3, 5.6\* | Use | A family of standards for connecting devices and carrying data or power. |
| UTM | Unified threat management | 4.1 | Use | A platform that combines security functions such as firewalling, filtering, and intrusion prevention. |
| VNC | Virtual Network Computing | 2.3 | Use | A system for remote access to a graphical desktop. |
| VPN | Virtual private network | 3.2, 2.3 | Use | A logical private connection over other infrastructure, commonly secured by an encrypted tunnel. |
| WAF | Web application firewall | 4.1 | Use | A control that evaluates web requests and responses against application security rules. |
| WIPS | Wireless intrusion prevention system | 4.1 | Use | A control that monitors wireless activity and can respond to policy violations. |
| XDR | Extended detection and response | 4.1 | Use | Detection and response that correlate evidence across multiple security sources. |

### Alias collisions and canonical spellings

| Candidate | Recommended trigger or disposition |
| --- | --- |
| AI, OS, HR, IP, OT, RF | Use the full technical names. Uppercase tokens can still occur in contexts such as legal intellectual property (IP), staffing and time references (HR, OT), or unrelated initials. |
| IR, CA, RA, PE, AD | These are outside the 106 official rows. Use “incident response,” “certificate authority,” “registration authority,” “Zero Trust policy engine,” or “Active Directory” when the intended meaning is taught. Uppercase collisions can include infrared or incident response, country or jurisdiction abbreviations, policy engine or professional engineer, and directory terminology or historical dates. |
| CIA, SOC, PIR, TOC, TOU | Keep the full or qualified phrases. Examples of competing meanings include the intelligence agency, System and Organization Controls, passive infrared, table of contents, and terms of use. Use “SOC 2” as a qualified alias for the assurance report. |
| DoS, SOW, CAB, ALE | Use “denial of service” as the trigger because mixed-case DoS can also match “dos” or “DOS.” Uppercase SOW, CAB, and ALE can be triggers under the current matcher, with ordinary lowercase “sow,” “cab,” and “ale” unaffected. |
| SAML, PDF, IPSec, MSA | Prefer “Security Assertion Markup Language,” the specification spelling, and singular “Portable Document Format.” Add “IPsec” for Internet Protocol Security, since the matcher folds case. Choose one canonical “Master services agreement” entry with the singular phrase as a variant. |
| CI/CD, OAuth | Define deployment for this exam list. Some sources use the same CI/CD acronym for continuous delivery, which can leave the release decision manual. Use a qualified phrase when teaching that distinction. Teach OAuth as delegated authorisation and use the protocol name as an alias. |
| SLA, SLO, IoT, IPAM | Useful V8 terms outside the official list. Use acronym aliases when the lesson uses them. Avoid short generic substitutes such as “target,” “edge,” “hold,” “assertion,” or “account.” |

Protocol spellings can be confirmed against the specifications. [OASIS SAML 2.0 Core](https://docs.oasis-open.org/security/saml/v2.0/saml-core-2.0-os.pdf), [IETF RFC 6749, OAuth 2.0](https://www.rfc-editor.org/info/rfc6749/), [IETF RFC 4301, IPsec](https://www.rfc-editor.org/info/rfc4301/), [FIRST CVSS](https://www.first.org/cvss/)

### Page 27 appendix and additional glossary candidates

The hardware and software appendix repeats some list entries and adds terms such as “Internet of Things (IoT)” and “NetFlow.” Match equipment examples to 4.2 asset tracking, 3.4 power, 4.1 monitoring controls, and 4.8 investigation data. Associate the sample vendor and platform names with the corresponding generic entries. These rows also include concepts that can link lessons across domains. An em dash means the canonical phrase alone is the proposed trigger. The asterisk again indicates a contextual teaching anchor.

| Canonical term | Recommended extra aliases | Objective | Definition |
| --- | --- | --- | --- |
| Defence in depth | Defense in depth | 1.1 | Layering safeguards so that the failure of one safeguard leaves others able to reduce risk. |
| Least privilege | — | 1.1, 3.2 | Limiting access to the minimum authority and duration needed for a task. |
| Zero Trust architecture | Zero Trust | 1.1, 3.2 | An architecture that bases access on explicit checks of the subject, device, and resource context. |
| Zero Trust policy engine | — | 3.2\* | A decision component that evaluates policy and context to determine whether access should be granted. |
| Compensating control | compensating controls | 1.1 | A safeguard that addresses an objective through an alternative arrangement when the usual control is impractical. |
| Non-repudiation | nonrepudiation | 1.1 | A property of evidence that lets a party substantiate the origin or occurrence of an action. |
| Certificate authority | certification authority | 1.3 | An entity that issues and signs digital certificates under a defined trust policy. |
| Registration authority | — | 1.3\* | A certificate service role that checks identity and enrollment details before issuance. |
| Digital signature | digital signatures | 1.3 | Cryptographic evidence that lets a verifier check a signed message’s integrity and its relationship to a signing key. |
| Post-quantum cryptography | PQC | 1.3\*, 2.4\* | Cryptographic methods designed to withstand attacks by capable quantum computers as well as conventional ones. |
| Threat vector | threat vectors | 2.3 | A channel or route through which a threat can reach an asset. |
| Attack surface | attack surfaces | 2.4, 3.2 | The points through which an asset can be reached or influenced. |
| Internet of Things | IoT | 2.3 | Connected physical devices such as sensors or cameras that collect data or perform actions. |
| Indicator of compromise | indicators of compromise, IoC | 2.5 | An observable artifact or condition that warrants investigation for possible compromise. |
| Prompt injection | — | 2.6 | A risk that untrusted content influences an AI system to depart from its intended instructions or boundaries. |
| Data poisoning | training data poisoning | 2.6 | Corruption of data used to develop a model that can degrade or skew its outputs. |
| Model hallucination | model hallucinations | 2.6 | Model output that presents unsupported or false information as if it were reliable. |
| Data sovereignty | — | 3.1 | The effect of jurisdiction and local requirements on how data is stored and accessed. |
| Security zone | security zones | 3.2 | Infrastructure or systems grouped under common rules about trust and access. |
| Data classification | — | 3.3, 5.1 | Assignment of a handling category based on the sensitivity or requirements of information. |
| Shared responsibility model | shared responsibility | 3.1 | An allocation of security tasks across a provider, its customer, and any other parties involved. |
| Data masking | — | 3.3 | Concealing portions of data while retaining enough form or detail for an authorised use. |
| Immutable backup | immutable backups | 3.4 | A backup protected against alteration and deletion for a defined period. |
| Failover testing | failover test | 3.4 | A controlled check that a standby component can take over within defined service limits. |
| Network access control | NAC | 4.1 | Controls that admit devices or users to a network based on identity, policy, or device posture. |
| Active Directory | — | 4.1\*, 4.5\* | Microsoft directory services for managing identities and access in a Windows domain. |
| Internet Protocol address management | IPAM | 4.3 | Tracking and managing network address assignments, scope, and related inventory. |
| Responsible vulnerability disclosure | coordinated vulnerability disclosure | 4.3, 5.1 | A process for reporting and addressing a weakness with designated contacts and agreed handling of information. |
| Passkey | passkeys | 4.5 | A sign-in credential that uses a site-bound public key pair, with the authenticator retaining control of the private key. |
| Orchestration guardrail | automation guardrail | 4.6 | A restriction or check that keeps an automated workflow within approved permissions and conditions. |
| Incident response | — | 4.7, 5.1 | Coordinated preparation, detection, management, and recovery for security incidents. |
| Chain of custody | — | 4.7 | A documented history of who collected, controlled, transferred, or handled evidence. |
| NetFlow | — | 4.4, 4.8 | A Cisco technology family for collecting and exporting summaries of network traffic flows. |
| Security baseline | configuration baseline | 5.1 | A documented minimum or approved starting point against which security settings can be checked. |
| Business impact analysis | BIA | 5.2 | Evaluation of the effect of disruption on essential functions and their dependencies. |
| Exposure factor | — | 5.2\* | The fraction of the stated value expected to be lost in one occurrence. |
| Risk register | — | 5.2 | A record of risk scenarios, accountable owners, responses, and review decisions. |
| Residual risk | — | 5.2 | Exposure that remains after the controls or responses under review. |
| Service-level agreement | SLA, service level agreement | 5.3 | An agreement stating service commitments and how performance or remedies are determined. |
| Service-level objective | SLO, service level objective | 5.3 | A measurable target attached to a service attribute such as availability. |
| Vendor lock-in | — | 5.3 | Dependence that makes switching suppliers costly or difficult. |
| Rules of engagement | — | 5.3, 5.5\* | Written limits, permissions, safety conditions, and reporting expectations for an assessment. |
| Data controller | — | 3.3, 5.4 | In privacy law such as the GDPR, the party deciding why and how personal data is processed. |
| Data processor | — | 5.4 | A party processing personal data on behalf of a controller. |
| Legal hold | litigation hold | 5.4 | A direction to preserve specified information and suspend routine deletion of it. |
| System and Organization Controls 2 report | SOC 2 report, SOC 2 | 5.3\*, 5.4\*, 5.5\* | An independent examination report about applicable controls at a defined service organisation. |
| Audit charter | — | 5.5 | A document setting out the audit function’s authority, responsibilities, and reporting lines. |
| Gap analysis | — | 5.5 | A comparison of evidence about current practice with a defined requirement or target. |
| MITRE ATT&CK | ATT&CK | 5.5 | A knowledge base of observed adversary behaviours that supports defensive coverage analysis. |
| Cyber Kill Chain | — | 5.5 | A stage-based model that helps defenders identify opportunities to detect or interrupt an intrusion. |
| Diamond Model of Intrusion Analysis | — | 5.5 | An event model connecting adversary, infrastructure, capability, and victim. |
| Functional testing | — | 5.5 | A check that a feature meets its specified requirements under defined conditions. |
| Behavioural testing | behavioral testing | 5.5 | A check of how a system or its users respond to a defined stimulus or operating condition. |
| Phishing simulation | — | 5.6\* | An authorised exercise using synthetic material to practise recognising and reporting deceptive messages. |
| Situational awareness | — | 5.6 | Attention to surroundings and changes that affect a security decision. |
| Operational security | — | 5.6 | Identifying and protecting details that could expose sensitive work or operational patterns. |

For encoding, use forms such as `[['Annualised loss expectancy', 'Annualized loss expectancy', 'ALE'], 'Expected loss per year for a defined risk scenario.']` and `[['Operating system', 'operating systems'], 'Software that manages a device’s resources and provides common services to applications.']`. Keep acronyms such as `OS` searchable in the study index and spell them out where the lesson introduces them. Merge duplicate canonical names from lesson terms before building the course-level array. [Fieldbook authoring guide](authoring.md)
