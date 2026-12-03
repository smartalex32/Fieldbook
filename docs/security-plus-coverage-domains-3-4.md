# Security+ SY0-801 coverage for Domains 3 and 4

The scope is the four Security Architecture objectives on pages 11–14 and the eight Security Operations objectives on pages 15–19. Each heading gives the Fieldbook lesson ID. The rows name objective topics and subtopics in abbreviated language and point to the exact concept headings that teach them. [CompTIA Security+ V8 exam objectives, document version 2.0](https://assets.ctfassets.net/82ripq7fjls2/6TYWUym0Nudqa8nGEnegjG/efe4d00ab0b7980a594b83edf67db802/CompTIA_Security__SY0-801_Exam_Objectives__2.0_.pdf)

The lessons use original scenarios and worked answers. Vulnerability findings, deception signals and incident evidence are treated as inputs to defensive decisions. CompTIA lists “data transpose” without a definition. The lesson uses rearrangement of data positions as a working interpretation and treats rearrangement alone as obfuscation.

## Domain 3 · Security Architecture

### 3.1 · Where systems run and who secures them · objective-3-1

| Objective topics | Fieldbook concept |
| --- | --- |
| Architecture and infrastructure · cloud deployment models (hybrid, private, public, community), multicloud and on-premises infrastructure | Who runs the infrastructure? |
| Architecture and infrastructure · cloud serverless execution and Infrastructure as Code | Managed services move the responsibility boundary |
| Architecture and infrastructure · operational technology, air gaps, microservices, logical and physical segmentation | Isolation in networks, plants and services |
| Technical · responsibility and compute | Managed services move the responsibility boundary |
| Technical · availability, resilience, open-source and proprietary components, usability, power and ease of recovery | Operating through interruptions |
| Business · sovereignty, classification, cost, ownership, environmental requirements, scalability and risk | The business case for a boundary |

### 3.2 · Control what can reach each service · objective-3-2

| Objective topics | Fieldbook concept |
| --- | --- |
| Infrastructure · device placement, zones, attack surface and diversity | Place controls where traffic crosses zones |
| Zero Trust · user authentication, device management, health, inventory and application access control | Verify the user, the device and the application |
| Secure communication and access · VPN, remote access, tunnelling, user management, user access, least privilege and Security Service Edge | Give remote work a bounded access path / Verify the user, the device and the application |
| Secure communication and access · end-to-end encrypted messaging, out-of-band management and file transfer | Protect messages, files and management channels |
| Identity management · group Managed Service Accounts, least-privilege accounts and privilege creep | Keep human and service privileges narrow |
| Failure modes | Decide what a broken control should do |

### 3.3 · Protect data as it moves and changes · objective-3-3

| Objective topics | Fieldbook concept |
| --- | --- |
| Data types · structured and unstructured | Shape and state guide the first control |
| Data states · at rest, in use and in transit | Shape and state guide the first control |
| Classifications · sensitive, secret, critical, confidential, public, top secret and restricted | Turn classifications into handling rules |
| Protection methods · masking, hashing, filtering, tokenisation, encryption, data transpose, de-identification and obfuscation | Choose what a recipient should be able to see |
| Data roles · owner, custodian, steward, operator, controller and subprocessor | Assign decisions and operating duties |
| Handling · endpoints, marking, labelling, geofencing, location and placement | Control copies from creation through disposal |
| Life cycle · creation, management, distribution, retention and disposal | Control copies from creation through disposal |
| Compliance · standards, health data, personal information, financial records, children’s data, intellectual property and legal data | Identify applicable obligations before release |

### 3.4 · Keep services running and recover them · objective-3-4

| Objective topics | Fieldbook concept |
| --- | --- |
| Sites · hot, cold, warm and environmental considerations | Choose how ready the second site must be |
| Platform diversity · vendor platforms, hardware and virtualisation | Choose how ready the second site must be |
| Redundancy · load balancing, clustering, autoscaling, high availability and multicloud systems | Build redundancy across independent dependencies |
| Redundant power · UPS, redundant power supplies, generators and surge protection | Build redundancy across independent dependencies |
| Storage | Build redundancy across independent dependencies |
| Backups · retention, immutability, scope and restoration tests | Keep and test recoverable copies |
| Testing · failover, simulation and parallel processing | Keep and test recoverable copies |
| Disaster recovery, business continuity and capacity planning | Set targets before choosing equipment |
| Recovery metrics · recovery time and recovery point objectives | Set targets before choosing equipment |
| Recovery metrics · mean time to repair and mean time between failures | Read measured availability alongside recovery targets |

## Domain 4 · Security Operations

### 4.1 · Choose controls for the environment · objective-4-1

| Objective topics | Fieldbook concept |
| --- | --- |
| Segmentation, access controls, hardening and sandboxing | Limit reach from the network to the process |
| Deception and disruption · honeypots, honeynets, honeyfiles, honeytokens and canary accounts | Use decoys as monitored evidence |
| Monitoring and alerting | Check devices at enrolment, connection and use / Use decoys as monitored evidence |
| Mobile device management | Check devices at enrolment, connection and use |
| Application control · allowlists and blocklists | Limit reach from the network to the process |
| Intrusion detection and prevention · network IDS/IPS, host IDS/IPS and wireless IPS | Choose what a network control can inspect |
| Firewalls · rate limiting, WAF, rule-based policy, UTM and Layer 4 versus Layer 7 | Choose what a network control can inspect |
| Content filtering · DLP, agents and centralised proxy | Filter content at the device or a shared gateway |
| Endpoint security · EDR, XDR and antivirus | Check devices at enrolment, connection and use |
| Network admission · captive portals, 802.1X and device compliance | Check devices at enrolment, connection and use |
| Repositories · secrets scanning | Apply checks before and after software is built |
| Application security · input validation, secure cookies, static code analysis and code signing | Apply checks before and after software is built |
| Email security · DMARC, SPF, DKIM and BIMI | Authenticate sending domains and handle failures |
| Operating system security · Group Policy and SELinux | Limit reach from the network to the process |

### 4.2 · Account for assets from request to retirement · objective-4-2

| Objective topics | Fieldbook concept |
| --- | --- |
| Hardware, software and data asset life cycle and planning/scoping | Scope the assets the business depends on |
| Acquisition/procurement and assignment/accounting | Check what arrives and who takes responsibility |
| Monitoring and asset tracking | Reconcile inventory against observations |
| Disposal and decommissioning | Close access and custody at retirement |

### 4.3 · Find, prioritise and verify fixes · objective-4-3

| Objective topics | Fieldbook concept |
| --- | --- |
| Identification · scanning, IPAM, CSPM and source code review | Make the assessment match the inventory |
| Prioritisation · severity assessment | Separate severity from urgency |
| Prioritisation · penetration test report review | Read assessment reports for defensive decisions |
| Remediation and verification | Remediate and test the actual change |
| Reporting · internal and external communication, bounty programmes and responsible disclosure policies | Report findings through the right channel |

### 4.4 · Turn telemetry into actionable alerts · objective-4-4

| Objective topics | Fieldbook concept |
| --- | --- |
| Resource monitoring · systems, applications and infrastructure | Collect the signals each layer can see |
| Activities · log aggregation, archiving and reporting | Aggregate, retain and communicate evidence |
| Activities · scanning | Compare observations with an approved baseline |
| Activities · alerting and alert tuning | Tune alerts against reviewed outcomes |
| Tools · benchmarks, antivirus, DLP and vulnerability scanners | Compare observations with an approved baseline |
| Tools · agents and agentless collection | Collect the signals each layer can see |
| Tools · SIEM | Aggregate, retain and communicate evidence |
| Tools · orchestration | Tune alerts against reviewed outcomes |
| Tools · packet analyser | Give each protocol the right job |
| Protocols · NetFlow, SNMP and syslog | Give each protocol the right job |
| Protocols · SCAP | Compare observations with an approved baseline |
| Automated alerts | Tune alerts against reviewed outcomes |
| Port mirroring and network management systems | Give each protocol the right job |
| Dashboards | Aggregate, retain and communicate evidence |

### 4.5 · Give the right identity the right access · objective-4-5

| Objective topics | Fieldbook concept |
| --- | --- |
| User provisioning/deprovisioning, permission assignments and implications, and identity proofing | Establish identity and keep the account current |
| Federation and SSO · SAML, LDAP and OAuth | Distinguish sign-in, directory access and delegated access |
| Accounts · user, global and local privileged, service, third-party and emergency access | Match the account type to its work |
| MFA · hard token, soft token, biometrics, OTP and backup code | Plan for authentication and recovery |
| Access models · rule-based, role-based, time-based, mandatory, discretionary and just-in-time | Decide how permissions are granted |
| Access management · authentication | Establish identity and keep the account current / Plan for authentication and recovery |
| Access management · logical/technical policies, administrative/business policies and access reviews | Decide how permissions are granted |
| Password concepts · passkeys and passwordless sign-in | Plan for authentication and recovery |
| Password concepts · managers, length, complexity, reuse, expiration, age, compromised credential monitoring, account auditing and policy reporting | Use password policy to reduce predictable failures |

### 4.6 · Automate repeatable security work · objective-4-6

| Objective topics | Fieldbook concept |
| --- | --- |
| Automation and scripting uses · user and resource provisioning, desired state, anomaly detection and ticket management | Map the workflow before automating it |
| Considerations · process engineering | Map the workflow before automating it |
| Considerations · guardrails, automation logic, complexity, financial impact, process risks and deployment | Build a safe path through failures and retries |
| AI capabilities · agentic systems, chatbots, predictive analysis and AI-augmented baselines | Bound the decisions made with artificial intelligence |
| Intended outcomes · efficiency and time savings, baseline enforcement, continuous improvement, productivity, reduced downtime and proactivity | Measure outcomes and improve the process |
| Security operations · continuous integration and continuous deployment | Connect security checks to software delivery |
| Workflows · automation and integrations | Map the workflow before automating it / Connect security checks to software delivery |

### 4.7 · Respond to an incident and learn from it · objective-4-7

| Objective topics | Fieldbook concept |
| --- | --- |
| Preparation · training, testing, tabletop exercises, playbooks, simulations and roles | Prepare people and processes before an alert |
| Identification · detection, internal and external advisories, and threat hunting | Identify the incident and form a working scope |
| Investigation · forensics, chain of custody, e-discovery and preservation | Preserve evidence and document custody |
| Containment · quarantine and isolation | Contain harm and coordinate sensitive decisions |
| Negotiation | Contain harm and coordinate sensitive decisions |
| Eradication and recovery | Restore service and keep stakeholders informed |
| Notification and external reporting · stakeholders, customers, law enforcement and mandatory reports | Restore service and keep stakeholders informed |
| Post-incident · lessons learned, root cause analysis and post-incident reporting | Turn the incident record into improvements |

### 4.8 · Reconstruct events from independent evidence · objective-4-8

| Objective topics | Fieldbook concept |
| --- | --- |
| Logs and traces · logical and physical access/accounting, device, server, application, authentication, communication, audit, endpoint, network and metadata | Find records of identity, access and change |
| Evidence sources · vulnerability scans, automatic reports, NetFlow/IPFIX, surveillance footage, security tools, dashboards and packet captures | Choose sources that can support the claim |
| File and log integrity | Preserve files and logs before drawing conclusions |
| System images · memory dumps, bit-level copies and snapshots | Select the image that answers the question |
| Stakeholders · Human Resources, Accounts and Legal | Involve the people who can validate context |
| Log parsing | Parse and correlate a defensible timeline |

## Primary-source bibliography

Sources below are grouped by subject. The lesson source lists link readers to the applicable publications.

### Architecture and secure access

- [NIST — SP 800-145, The NIST Definition of Cloud Computing](https://csrc.nist.gov/pubs/sp/800/145/final)
- [NIST — SP 800-82 Rev. 3, Guide to Operational Technology Security](https://csrc.nist.gov/pubs/sp/800/82/r3/final)
- [AWS — Well-Architected Framework, Security Pillar](https://docs.aws.amazon.com/wellarchitected/latest/framework/security.html)
- [NIST — SP 800-207, Zero Trust Architecture](https://csrc.nist.gov/pubs/sp/800/207/final)
- [CISA — Zero Trust Maturity Model](https://www.cisa.gov/resources-tools/resources/zero-trust-maturity-model)
- [NIST — SP 800-53 Rev. 5, Security and Privacy Controls](https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final)
- [Microsoft — Group Managed Service Accounts overview](https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/group-managed-service-accounts/group-managed-service-accounts/group-managed-service-accounts-overview)
- [IETF — RFC 8446, TLS 1.3](https://www.rfc-editor.org/info/rfc8446/)
- [IETF — RFC 4033, DNS Security Introduction and Requirements](https://www.rfc-editor.org/info/rfc4033/)

### Data protection, assets and recovery

- [NIST — SP 800-122, Protecting the Confidentiality of Personally Identifiable Information](https://csrc.nist.gov/pubs/sp/800/122/final)
- [NIST — SP 800-188, De-Identifying Government Datasets](https://csrc.nist.gov/pubs/sp/800/188/final)
- [NIST — SP 800-88 Rev. 2, Guidelines for Media Sanitization](https://csrc.nist.gov/pubs/sp/800/88/r2/final)
- [U.S. National Archives — Executive Order 13526, Classified National Security Information](https://www.archives.gov/isoo/policy-documents/cnsi-eo.html)
- [European Data Protection Board — Guidelines 07/2020 on the concepts of controller and processor](https://www.edpb.europa.eu/documents/guideline/guidelines-072020-on-the-concepts-of-controller-and-processor-in-the-gdpr_en)
- [NIST — SP 800-34 Rev. 1, Contingency Planning Guide for Federal Information Systems](https://csrc.nist.gov/pubs/sp/800/34/r1/upd1/final)
- [AWS — Well-Architected Framework, Reliability Pillar](https://docs.aws.amazon.com/wellarchitected/latest/framework/reliability.html)
- [NIST — SP 1800-5, IT Asset Management](https://csrc.nist.gov/pubs/sp/1800/5/final)

### Environment controls, software and email

- [NIST — SP 800-41 Rev. 1, Guidelines on Firewalls and Firewall Policy](https://csrc.nist.gov/pubs/sp/800/41/r1/final)
- [NIST — SP 800-94, Guide to Intrusion Detection and Prevention Systems](https://csrc.nist.gov/pubs/sp/800/94/final)
- [NIST — SP 800-124 Rev. 2, Managing the Security of Mobile Devices](https://csrc.nist.gov/pubs/sp/800/124/r2/final)
- [IEEE — 802.1X-2020, Port-Based Network Access Control](https://standards.ieee.org/ieee/802.1X/7345/)
- [MITRE — D3FEND, Defensive countermeasure knowledge graph](https://d3fend.mitre.org/)
- [OWASP — Input Validation Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html)
- [OWASP — Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)
- [IETF — RFC 7208, Sender Policy Framework](https://www.rfc-editor.org/info/rfc7208/)
- [IETF — RFC 6376, DomainKeys Identified Mail Signatures](https://www.rfc-editor.org/info/rfc6376/)
- [IETF — RFC 9989, Domain-Based Message Authentication, Reporting, and Conformance](https://www.rfc-editor.org/rfc/rfc9989.html)
- [BIMI Group — BIMI Implementation Guide](https://bimigroup.org/implementation-guide/)

### Vulnerability assessment and disclosure

- [NIST — SP 800-40 Rev. 4, Enterprise Patch Management Planning](https://csrc.nist.gov/pubs/sp/800/40/r4/final)
- [FIRST — CVSS v4.0 Specification](https://www.first.org/cvss/v4.0/specification-document)
- [FIRST — CVSS v3.1 Specification](https://www.first.org/cvss/v3.1/specification-document)
- [FIRST — Exploit Prediction Scoring System](https://www.first.org/epss/)
- [CISA — Known Exploited Vulnerabilities Catalog](https://www.cisa.gov/known-exploited-vulnerabilities-catalog)
- [CISA — Vulnerability Disclosure Policy Template](https://www.cisa.gov/resources-tools/resources/vulnerability-disclosure-policy-template)

### Monitoring and network evidence

- [NIST — SP 800-92, Guide to Computer Security Log Management](https://csrc.nist.gov/pubs/sp/800/92/final)
- [NIST — Security Content Automation Protocol](https://csrc.nist.gov/projects/security-content-automation-protocol)
- [IETF — RFC 5424, The Syslog Protocol](https://www.rfc-editor.org/info/rfc5424/)
- [IETF — RFC 3411, Architecture for SNMP Management Frameworks](https://www.rfc-editor.org/info/rfc3411/)
- [IETF — RFC 3954, Cisco Systems NetFlow Services Export Version 9](https://www.rfc-editor.org/rfc/rfc3954.html)
- [NIST — SP 800-86, Integrating Forensic Techniques into Incident Response](https://csrc.nist.gov/pubs/sp/800/86/final)
- [IETF — RFC 7011, Specification of the IPFIX Protocol](https://www.rfc-editor.org/info/rfc7011/)

### Digital identity and federation

- [NIST — SP 800-63-4, Digital Identity Guidelines](https://pages.nist.gov/800-63-4/)
- [NIST — SP 800-63B-4, Authentication and Authenticator Management](https://pages.nist.gov/800-63-4/sp800-63b.html)
- [OASIS — Assertions and Protocols for SAML V2.0](https://docs.oasis-open.org/security/saml/v2.0/saml-core-2.0-os.pdf)
- [IETF — RFC 4511, Lightweight Directory Access Protocol](https://www.rfc-editor.org/info/rfc4511/)
- [IETF — RFC 6749, The OAuth 2.0 Authorization Framework](https://www.rfc-editor.org/info/rfc6749/)
- [IETF — RFC 9700, Best Current Practice for OAuth 2.0 Security](https://www.rfc-editor.org/info/rfc9700/)
- [OpenID Foundation — OpenID Connect Core 1.0](https://openid.net/specs/openid-connect-core-1_0.html)

### Automation and incident response

- [NIST — SP 800-218, Secure Software Development Framework](https://csrc.nist.gov/pubs/sp/800/218/final)
- [NIST — AI Risk Management Framework](https://www.nist.gov/itl/ai-risk-management-framework)
- [NIST — SP 800-61 Rev. 3, Incident Response Recommendations and Considerations](https://csrc.nist.gov/pubs/sp/800/61/r3/final)
- [CISA — StopRansomware Guide](https://www.cisa.gov/stopransomware/ransomware-guide)
- [MITRE — ATT&CK, Adversary behaviour knowledge base for defensive analysis](https://attack.mitre.org/)
