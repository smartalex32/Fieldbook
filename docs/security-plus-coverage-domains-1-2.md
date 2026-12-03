# Security+ SY0-801 v2.0 coverage for Domains 1 and 2

Scope follows CompTIA’s Security+ V8 SY0-801 exam objectives, document version 2.0, pages 4–10. Each row corresponds to one bullet or sub-bullet. Source order counts from the first bullet of each objective, and tier identifies nesting within that objective. The topics are paraphrased, and the teaching concepts use the headings shown in Fieldbook. [CompTIA exam objectives](https://assets.ctfassets.net/82ripq7fjls2/6TYWUym0Nudqa8nGEnegjG/efe4d00ab0b7980a594b83edf67db802/CompTIA_Security__SY0-801_Exam_Objectives__2.0_.pdf)

The map covers 275 entries across 9 objectives. Scenarios and worked answers use fictional systems and defensive decisions.

## Domain 1 · General Security Concepts

### 1.1 · How security controls work together

Lesson `objective-1-1` · [Exam objectives, p. 4](https://assets.ctfassets.net/82ripq7fjls2/6TYWUym0Nudqa8nGEnegjG/efe4d00ab0b7980a594b83edf67db802/CompTIA_Security__SY0-801_Exam_Objectives__2.0_.pdf#page=4)

| Source order | Tier | Paraphrased topic | Teaching concept |
| --- | --- | --- | --- |
| 1 | 1 | Independent protection layers | Three things a service must protect |
| 2 | 2 | Protect authorised access, accuracy, and timely use (CIA) | Three things a service must protect |
| 3 | 2 | Verify identity, grant permissions, record use (AAA) | Identity, permission, and evidence |
| 4 | 2 | Evidence against later denial | Identity, permission, and evidence |
| 5 | 2 | Per-request trust decisions | Trust a decision for a specific request |
| 6 | 2 | Minimum necessary permissions | Trust a decision for a specific request |
| 7 | 1 | How controls are implemented | Group controls by how they are implemented |
| 8 | 2 | Software or hardware logic | Group controls by how they are implemented |
| 9 | 2 | Policy and oversight | Group controls by how they are implemented |
| 10 | 2 | Facility and environmental safeguards | Group controls by how they are implemented |
| 11 | 2 | Routine work by people | Group controls by how they are implemented |
| 12 | 1 | What controls accomplish | Group controls by what they accomplish |
| 13 | 2 | Block the unwanted action | Group controls by what they accomplish |
| 14 | 2 | Discourage attempts | Group controls by what they accomplish |
| 15 | 2 | Restore or correct | Group controls by what they accomplish |
| 16 | 2 | Reveal an event | Group controls by what they accomplish |
| 17 | 2 | Provide alternative protection | Group controls by what they accomplish |
| 18 | 2 | Specify required conduct | Group controls by what they accomplish |

### 1.2 · Make and recover from a secure change

Lesson `objective-1-2` · [Exam objectives, p. 4](https://assets.ctfassets.net/82ripq7fjls2/6TYWUym0Nudqa8nGEnegjG/efe4d00ab0b7980a594b83edf67db802/CompTIA_Security__SY0-801_Exam_Objectives__2.0_.pdf#page=4)

| Source order | Tier | Paraphrased topic | Teaching concept |
| --- | --- | --- | --- |
| 1 | 1 | Business practices governing changes | Give the change an owner and a decision |
| 2 | 2 | Reviews by a change advisory board | Give the change an owner and a decision |
| 3 | 3 | Recorded approval | Give the change an owner and a decision |
| 4 | 2 | Accountability for the change | Give the change an owner and a decision |
| 5 | 2 | People affected by the change | Give the change an owner and a decision |
| 6 | 2 | Expected effects on the business and systems | Predict the impact and test the assumptions |
| 7 | 2 | Evidence from representative testing | Predict the impact and test the assumptions |
| 8 | 2 | Prepare to return to a working state | Set a window and a recovery trigger |
| 9 | 2 | Recover through a forward repair | Set a window and a recovery trigger |
| 10 | 2 | Agree when disruption may occur | Set a window and a recovery trigger |
| 11 | 2 | Repeatable operating instructions | Give the change an owner and a decision |
| 12 | 1 | Technical effects of making changes | Control access during and after release |
| 13 | 2 | Rules permitting or blocking listed items | Control access during and after release |
| 14 | 2 | Activities limited during release | Control access during and after release |
| 15 | 2 | Time when service is unavailable | Set a window and a recovery trigger |
| 16 | 2 | Restart a background service | Set a window and a recovery trigger |
| 17 | 2 | Restart the affected programme | Set a window and a recovery trigger |
| 18 | 2 | Older applications still in use | Predict the impact and test the assumptions |
| 19 | 2 | Upstream and downstream requirements | Predict the impact and test the assumptions |
| 20 | 1 | Records of the deployed change | Leave a record that matches the system |
| 21 | 2 | Keep diagrams accurate | Leave a record that matches the system |
| 22 | 2 | Revise policies and operating steps | Leave a record that matches the system |
| 23 | 1 | Track and compare revisions | Leave a record that matches the system |

### 1.3 · Choose cryptography for the job

Lesson `objective-1-3` · [Exam objectives, p. 5](https://assets.ctfassets.net/82ripq7fjls2/6TYWUym0Nudqa8nGEnegjG/efe4d00ab0b7980a594b83edf67db802/CompTIA_Security__SY0-801_Exam_Objectives__2.0_.pdf#page=5)

| Source order | Tier | Paraphrased topic | Teaching concept |
| --- | --- | --- | --- |
| 1 | 1 | Infrastructure for public-key trust | Check certificates and their trust chain |
| 2 | 2 | Distributable key | Algorithms, keys, and security strength |
| 3 | 2 | Secret half of a key pair | Algorithms, keys, and security strength |
| 4 | 2 | Custodial recovery of keys | Plan for key loss and certificate revocation |
| 5 | 1 | Certificates as identity bindings | Check certificates and their trust chain |
| 6 | 2 | Issuers that vouch for bindings | Check certificates and their trust chain |
| 7 | 2 | Signed revocation lists | Plan for key loss and certificate revocation |
| 8 | 2 | Individual certificate status queries | Plan for key loss and certificate revocation |
| 9 | 2 | Certificates that sign themselves | Check certificates and their trust chain |
| 10 | 2 | Certificates issued by an external organisation | Check certificates and their trust chain |
| 11 | 2 | Configured starting point of trust | Check certificates and their trust chain |
| 12 | 2 | Generating a signed certificate request | Check certificates and their trust chain |
| 13 | 2 | Matching names with a wildcard | Check certificates and their trust chain |
| 14 | 1 | Transforming readable data with a key | Algorithms, keys, and security strength |
| 15 | 2 | Rules for protected exchanges | Protect communication while it moves |
| 16 | 2 | Shared-secret encryption | Algorithms, keys, and security strength |
| 17 | 2 | Public and private key cryptography | Algorithms, keys, and security strength |
| 18 | 2 | Where encryption is applied | Place storage encryption at the right boundary |
| 19 | 3 | Disk-wide protection | Place storage encryption at the right boundary |
| 20 | 3 | Protection for a disk region | Place storage encryption at the right boundary |
| 21 | 3 | Protection attached to a file | Place storage encryption at the right boundary |
| 22 | 3 | Logical storage protection | Place storage encryption at the right boundary |
| 23 | 3 | Database-layer protection | Place storage encryption at the right boundary |
| 24 | 3 | Selected records and fields | Place storage encryption at the right boundary |
| 25 | 2 | Protect data in transit | Protect communication while it moves |
| 26 | 2 | Establish shared key material | Protect communication while it moves |
| 27 | 2 | Choice of cryptographic algorithm | Algorithms, keys, and security strength |
| 28 | 2 | Key size and effective strength | Algorithms, keys, and security strength |
| 29 | 1 | Verify signed content and origin | Separate hashes, signatures, salts, and masking |
| 30 | 1 | Distinct input values for password verification | Separate hashes, signatures, salts, and masking |
| 31 | 1 | Key-management services and hardware modules | Plan for key loss and certificate revocation |
| 32 | 1 | Obscure displayed or represented data | Separate hashes, signatures, salts, and masking |
| 33 | 1 | Cryptographic digest algorithms | Separate hashes, signatures, salts, and masking |

## Domain 2 · Threats, Vulnerabilities, and Attacks

### 2.1 · Decide which weaknesses need attention first

Lesson `objective-2-1` · [Exam objectives, p. 6](https://assets.ctfassets.net/82ripq7fjls2/6TYWUym0Nudqa8nGEnegjG/efe4d00ab0b7980a594b83edf67db802/CompTIA_Security__SY0-801_Exam_Objectives__2.0_.pdf#page=6)

| Source order | Tier | Paraphrased topic | Teaching concept |
| --- | --- | --- | --- |
| 1 | 1 | Potential sources or events causing harm | A threat, a weakness, and a consequence |
| 2 | 2 | Recurring streams of observations | Turn a feed into intelligence |
| 3 | 2 | Chance of occurrence over a stated period | A threat, a weakness, and a consequence |
| 4 | 2 | Consequence if the event occurs | A threat, a weakness, and a consequence |
| 5 | 2 | Origins of intelligence reports and observations | Turn a feed into intelligence |
| 6 | 2 | Evolution of a threat and the intelligence feedback cycle | Turn a feed into intelligence |
| 7 | 1 | Weaknesses that permit harm | A threat, a weakness, and a consequence |
| 8 | 2 | Technical severity measurements | Read the identifier and the score separately |
| 9 | 3 | CVSS metrics, vectors, and score | Read the identifier and the score separately |
| 10 | 2 | Order of remediation based on local risk | Prioritise with deployment evidence |
| 11 | 2 | Examples of weakness categories | A threat, a weakness, and a consequence |
| 12 | 2 | Public vulnerability identifiers and records | Read the identifier and the score separately |

### 2.2 · Assess who could cause harm and why

Lesson `objective-2-2` · [Exam objectives, p. 6](https://assets.ctfassets.net/82ripq7fjls2/6TYWUym0Nudqa8nGEnegjG/efe4d00ab0b7980a594b83edf67db802/CompTIA_Security__SY0-801_Exam_Objectives__2.0_.pdf#page=6)

| Source order | Tier | Paraphrased topic | Teaching concept |
| --- | --- | --- | --- |
| 1 | 1 | People or groups behind a threat | Describe actors by access and capability |
| 2 | 2 | Criminal organisations working for profit | Follow money, leverage, and valuable information |
| 3 | 2 | Terrorist actors seeking intimidation or coercion | Consider influence and disruption |
| 4 | 2 | Actors with limited technical skill | Describe actors by access and capability |
| 5 | 2 | Cause-driven digital activism | Consider influence and disruption |
| 6 | 2 | People with trusted access or organisational knowledge | Account for insiders and unintentional harm |
| 7 | 2 | Unintended harm | Account for insiders and unintentional harm |
| 8 | 2 | Commercial rivals | Follow money, leverage, and valuable information |
| 9 | 2 | Actors supported or directed by a state | Follow money, leverage, and valuable information |
| 10 | 1 | Motives that help frame hypotheses | Describe actors by access and capability / Follow money, leverage, and valuable information / Consider influence and disruption / Account for insiders and unintentional harm |
| 11 | 2 | Financial gain | Follow money, leverage, and valuable information |
| 12 | 2 | Changing beliefs or behaviour | Consider influence and disruption |
| 13 | 2 | Acquiring valuable designs or other creative work | Follow money, leverage, and valuable information |
| 14 | 2 | Attention and recognition | Consider influence and disruption |
| 15 | 2 | Covert collection of intelligence | Follow money, leverage, and valuable information |
| 16 | 2 | Intimidation or disruption | Consider influence and disruption |
| 17 | 2 | Demands backed by a threat | Follow money, leverage, and valuable information |
| 18 | 2 | Curiosity | Account for insiders and unintentional harm |
| 19 | 2 | Retaliation | Account for insiders and unintentional harm |
| 20 | 2 | Beliefs and causes | Consider influence and disruption |
| 21 | 2 | Policy or political outcomes | Consider influence and disruption |
| 22 | 2 | Reporting motivated by an ethical concern | Account for insiders and unintentional harm |
| 23 | 1 | Characteristics shaping ability to act | Describe actors by access and capability |
| 24 | 2 | Location relative to organisational trust | Describe actors by access and capability |
| 25 | 2 | Funding and sustained resources | Describe actors by access and capability |
| 26 | 2 | Ability to adapt and combine techniques | Describe actors by access and capability |

### 2.3 · Recognise the routes into an organisation

Lesson `objective-2-3` · [Exam objectives, p. 7](https://assets.ctfassets.net/82ripq7fjls2/6TYWUym0Nudqa8nGEnegjG/efe4d00ab0b7980a594b83edf67db802/CompTIA_Security__SY0-801_Exam_Objectives__2.0_.pdf#page=7)

| Source order | Tier | Paraphrased topic | Teaching concept |
| --- | --- | --- | --- |
| 1 | 1 | Capable adversaries pursuing access over time | Track the route and the pattern |
| 2 | 1 | Delivery through messages | Recognise messages, images, and attachments |
| 3 | 2 | Email channels | Recognise messages, images, and attachments |
| 4 | 2 | Basic mobile texting | Recognise messages, images, and attachments |
| 5 | 2 | Enhanced mobile messaging | Recognise messages, images, and attachments |
| 6 | 2 | Real-time text exchanges | Recognise messages, images, and attachments |
| 7 | 2 | Shared collaboration workspaces | Recognise messages, images, and attachments |
| 8 | 1 | Images that lead to or contain content | Recognise messages, images, and attachments |
| 9 | 2 | Scannable codes | Recognise messages, images, and attachments |
| 10 | 2 | Inlined or remotely loaded content | Recognise messages, images, and attachments |
| 11 | 2 | Deceptive human-verification prompts | Recognise messages, images, and attachments |
| 12 | 1 | Attached documents as a path | Recognise messages, images, and attachments |
| 13 | 2 | Programmes embedded in documents | Recognise messages, images, and attachments |
| 14 | 2 | Formatted text documents | Recognise messages, images, and attachments |
| 15 | 2 | Portable-document files | Recognise messages, images, and attachments |
| 16 | 1 | Web browser pathways | Protect browsers and signed-in sessions |
| 17 | 2 | Browser add-ons | Protect browsers and signed-in sessions |
| 18 | 2 | Active browser scripts | Protect browsers and signed-in sessions |
| 19 | 2 | Browser credential vaults | Protect browsers and signed-in sessions |
| 20 | 2 | State stored by the browser | Protect browsers and signed-in sessions |
| 21 | 2 | Values that represent a signed-in session | Protect browsers and signed-in sessions |
| 22 | 1 | Exposure through network paths | Constrain network paths and remote support |
| 23 | 2 | Physical network infrastructure | Constrain network paths and remote support |
| 24 | 2 | Software-defined network devices | Constrain network paths and remote support |
| 25 | 2 | Cryptographic keys for a connection | Constrain network paths and remote support |
| 26 | 1 | Access to a system from elsewhere | Constrain network paths and remote support |
| 27 | 2 | Remote screen and control sessions | Constrain network paths and remote support |
| 28 | 2 | VNC implementations | Constrain network paths and remote support |
| 29 | 2 | Protected remote network links | Constrain network paths and remote support |
| 30 | 1 | Exposure on a device | Check endpoints, attached media, and suppliers |
| 31 | 2 | Mobile phones | Check endpoints, attached media, and suppliers |
| 32 | 2 | User workstations | Check endpoints, attached media, and suppliers |
| 33 | 2 | Servers | Check endpoints, attached media, and suppliers |
| 34 | 2 | Tablets | Check endpoints, attached media, and suppliers |
| 35 | 2 | Devices trusted for access | Check endpoints, attached media, and suppliers |
| 36 | 2 | Standard device tools | Check endpoints, attached media, and suppliers |
| 37 | 2 | Living off the land with legitimate utilities | Check endpoints, attached media, and suppliers |
| 38 | 1 | Supplier-connected paths | Check endpoints, attached media, and suppliers |
| 39 | 2 | Outside component and service providers | Check endpoints, attached media, and suppliers |
| 40 | 2 | Outsourced technology operators | Check endpoints, attached media, and suppliers |
| 41 | 2 | Shipping and logistics partners | Check endpoints, attached media, and suppliers |
| 42 | 2 | Hosted software providers | Check endpoints, attached media, and suppliers |
| 43 | 1 | Removable and attached media | Check endpoints, attached media, and suppliers |
| 44 | 2 | Malicious USB peripherals | Check endpoints, attached media, and suppliers |
| 45 | 1 | People and established trust relationships | Control people and physical access |
| 46 | 2 | Posing as a trusted person | Control people and physical access |
| 47 | 2 | Contractors with limited access | Control people and physical access |
| 48 | 2 | Managed visitor access | Control people and physical access |
| 49 | 2 | Verification using human characteristics | Control people and physical access |
| 50 | 2 | Compromised sites a group already visits | Control people and physical access |
| 51 | 1 | Networked physical equipment | Secure connected equipment and wireless links |
| 52 | 2 | Connected cameras | Secure connected equipment and wireless links |
| 53 | 2 | Connected sensors | Secure connected equipment and wireless links |
| 54 | 2 | Connected printers | Secure connected equipment and wireless links |
| 55 | 1 | Systems that control physical processes | Secure connected equipment and wireless links |
| 56 | 1 | Paths through the premises | Control people and physical access |
| 57 | 2 | Physical keys and locks | Control people and physical access |
| 58 | 2 | Controlled entry vestibules | Control people and physical access |
| 59 | 2 | Badges or passes | Control people and physical access |
| 60 | 1 | Exposure through wireless signals | Secure connected equipment and wireless links |
| 61 | 2 | Short-range Bluetooth connections | Secure connected equipment and wireless links |
| 62 | 2 | Radio-frequency signals | Secure connected equipment and wireless links |
| 63 | 2 | Very short-range NFC links | Secure connected equipment and wireless links |

### 2.4 · Find weaknesses across the attack surface

Lesson `objective-2-4` · [Exam objectives, p. 8](https://assets.ctfassets.net/82ripq7fjls2/6TYWUym0Nudqa8nGEnegjG/efe4d00ab0b7980a594b83edf67db802/CompTIA_Security__SY0-801_Exam_Objectives__2.0_.pdf#page=8)

| Source order | Tier | Paraphrased topic | Teaching concept |
| --- | --- | --- | --- |
| 1 | 1 | Products past support | Know what exists and who maintains it |
| 2 | 1 | Systems missing available fixes | Know what exists and who maintains it |
| 3 | 1 | Superseded systems still in service | Know what exists and who maintains it |
| 4 | 1 | Systems outside normal management | Know what exists and who maintains it |
| 5 | 1 | Reachable ports and responding services | Know what exists and who maintains it |
| 6 | 1 | Application-level weaknesses | Keep checks, code, and updates trustworthy |
| 7 | 2 | Timing-dependent outcomes | Keep checks, code, and updates trustworthy |
| 8 | 3 | State when checked | Keep checks, code, and updates trustworthy |
| 9 | 3 | State when used | Keep checks, code, and updates trustworthy |
| 10 | 2 | Compromised update path | Keep checks, code, and updates trustworthy |
| 11 | 1 | Implementation-level weaknesses | Keep checks, code, and updates trustworthy |
| 12 | 2 | Secrets stored in application code | Keep checks, code, and updates trustworthy |
| 13 | 2 | Error paths that reveal data or fail open | Keep checks, code, and updates trustworthy |
| 14 | 1 | Operating system weaknesses | Limit operating system and virtualisation exposure |
| 15 | 1 | Shared virtual infrastructure and isolation | Limit operating system and virtualisation exposure |
| 16 | 1 | Newly known weaknesses with no advance patch opportunity | Limit operating system and virtualisation exposure |
| 17 | 1 | Weak choices or settings in cryptographic protection | Review identities, credentials, and cryptography |
| 18 | 1 | Credentials lacking oversight or no longer needed | Review identities, credentials, and cryptography |
| 19 | 1 | Unauthorised connected devices | Bring devices and systems back into view |
| 20 | 1 | Unapproved technology services | Bring devices and systems back into view |
| 21 | 1 | Wireless and low-power device links | Bring devices and systems back into view |
| 22 | 1 | Language models and their connected application paths | Look for unintended public access and model trust |
| 23 | 1 | Central identity services | Review identities, credentials, and cryptography |
| 24 | 1 | Phones and other mobile devices | Bring devices and systems back into view |
| 25 | 1 | Unsafe settings | Look for unintended public access and model trust |
| 26 | 1 | Repositories readable by the public | Look for unintended public access and model trust |
| 27 | 1 | Publicly readable objects and storage policies | Look for unintended public access and model trust |

### 2.5 · Read the signs of malicious activity

Lesson `objective-2-5` · [Exam objectives, p. 9](https://assets.ctfassets.net/82ripq7fjls2/6TYWUym0Nudqa8nGEnegjG/efe4d00ab0b7980a594b83edf67db802/CompTIA_Security__SY0-801_Exam_Objectives__2.0_.pdf#page=9)

| Source order | Tier | Paraphrased topic | Teaching concept |
| --- | --- | --- | --- |
| 1 | 1 | Harmful software activity | Distinguish malware by behaviour |
| 2 | 2 | Encryption or access restriction for ransom | Distinguish malware by behaviour |
| 3 | 2 | Software posing as legitimate | Distinguish malware by behaviour |
| 4 | 2 | Self-propagating software | Distinguish malware by behaviour |
| 5 | 2 | Unauthorised information collection | Distinguish malware by behaviour |
| 6 | 2 | Unwanted advertising software | Distinguish malware by behaviour |
| 7 | 2 | Malware that spreads through a host file | Distinguish malware by behaviour |
| 8 | 2 | Concealment of activity or privileged access | Distinguish malware by behaviour |
| 9 | 2 | Recording keystrokes | Distinguish malware by behaviour |
| 10 | 2 | Malware that waits for a condition | Distinguish malware by behaviour |
| 11 | 2 | Activity with few stand-alone executable files | Distinguish malware by behaviour |
| 12 | 1 | Attacks involving physical access | Recognise physical and social evidence |
| 13 | 2 | Following someone through a controlled door | Recognise physical and social evidence |
| 14 | 2 | Observing a screen or keypad | Recognise physical and social evidence |
| 15 | 2 | Capturing card information at a reader | Recognise physical and social evidence |
| 16 | 2 | Entry through force or damage | Recognise physical and social evidence |
| 17 | 1 | Malicious network activity | Correlate network symptoms with infrastructure records |
| 18 | 2 | Overload from many sources | Correlate network symptoms with infrastructure records |
| 19 | 2 | Weaker protocol negotiation | Correlate network symptoms with infrastructure records |
| 20 | 2 | Unauthorised network equipment | Correlate network symptoms with infrastructure records |
| 21 | 2 | Observing network traffic | Correlate network symptoms with infrastructure records |
| 22 | 2 | Falsifying an apparent identity | Correlate network symptoms with infrastructure records |
| 23 | 2 | Interference from between endpoints | Correlate network symptoms with infrastructure records |
| 24 | 2 | Attacks on name resolution | Correlate network symptoms with infrastructure records |
| 25 | 2 | False answers stored by a resolver | Correlate network symptoms with infrastructure records |
| 26 | 1 | Exploiting trust in people or messages | Recognise physical and social evidence |
| 27 | 2 | Deceptive text messages | Recognise physical and social evidence |
| 28 | 2 | Deceptive voice calls | Recognise physical and social evidence |
| 29 | 2 | Deceptive requests for action | Recognise physical and social evidence |
| 30 | 2 | Targeting an executive or senior figure | Recognise physical and social evidence |
| 31 | 2 | Messages tailored to a person or group | Recognise physical and social evidence |
| 32 | 2 | Deception carried by a scannable code | Recognise physical and social evidence |
| 33 | 2 | Posing as a trusted identity | Recognise physical and social evidence |
| 34 | 2 | Synthetic or altered likenesses or voices | Recognise physical and social evidence |
| 35 | 1 | Observable clues of possible compromise | Build a timeline from indicators |
| 36 | 2 | File digests | Build a timeline from indicators |
| 37 | 2 | Network addresses | Build a timeline from indicators |
| 38 | 2 | Domain names | Build a timeline from indicators |
| 39 | 2 | Suspicious running programmes | Build a timeline from indicators |
| 40 | 2 | Traces in files and configurations | Build a timeline from indicators |
| 41 | 2 | Recorded event times | Build a timeline from indicators |
| 42 | 2 | Deleted or altered records | Build a timeline from indicators |
| 43 | 2 | Unusually heavy resource use | Build a timeline from indicators |
| 44 | 2 | Readable text in artefacts | Build a timeline from indicators |
| 45 | 2 | Accounts blocked by sign-in policy | Distinguish sign-in patterns from session misuse |
| 46 | 2 | Sign-ins inconsistent with physical travel | Distinguish sign-in patterns from session misuse |
| 47 | 2 | Overlapping user sessions | Distinguish sign-in patterns from session misuse |
| 48 | 1 | Application boundary violations | Connect application errors to trust boundaries |
| 49 | 2 | Untrusted input interpreted as instructions | Connect application errors to trust boundaries |
| 50 | 2 | Writing past an allocated memory area | Connect application errors to trust boundaries |
| 51 | 2 | Reuse of an earlier authorised message | Connect application errors to trust boundaries |
| 52 | 2 | Access beyond assigned privileges | Connect application errors to trust boundaries |
| 53 | 2 | Falsely authenticated or authorised actions | Connect application errors to trust boundaries |
| 54 | 2 | File access outside an allowed directory | Connect application errors to trust boundaries |
| 55 | 1 | Attacks on credentials and sign-in | Distinguish sign-in patterns from session misuse |
| 56 | 2 | A few guesses tried across many accounts | Distinguish sign-in patterns from session misuse |
| 57 | 2 | Repeated guessing attempts | Distinguish sign-in patterns from session misuse |
| 58 | 2 | Discovery of valid account names | Distinguish sign-in patterns from session misuse |
| 59 | 2 | Reuse of valid authentication material | Distinguish sign-in patterns from session misuse |
| 60 | 2 | Circumventing a factor check | Distinguish sign-in patterns from session misuse |

### 2.6 · Keep AI behaviour inside trusted boundaries

Lesson `objective-2-6` · [Exam objectives, p. 10](https://assets.ctfassets.net/82ripq7fjls2/6TYWUym0Nudqa8nGEnegjG/efe4d00ab0b7980a594b83edf67db802/CompTIA_Security__SY0-801_Exam_Objectives__2.0_.pdf#page=10)

| Source order | Tier | Paraphrased topic | Teaching concept |
| --- | --- | --- | --- |
| 1 | 1 | Unauthorised changes to models or their behaviour | Verify what changes the model |
| 2 | 1 | Contamination of learning data or feedback | Verify what changes the model |
| 3 | 1 | Untrusted inputs treated as instructions | Distinguish injection, jailbreaking, and evasion |
| 4 | 1 | Disclosure, loss, or unavailability of data | Protect data and control its reuse |
| 5 | 1 | Systematic differences in outcomes | Check output quality and who bears the costs |
| 6 | 1 | Evidence for how a result was produced | Check output quality and who bears the costs |
| 7 | 1 | Plausible unsupported output | Check output quality and who bears the costs |
| 8 | 1 | Violation of model safety restrictions | Distinguish injection, jailbreaking, and evasion |
| 9 | 1 | Inputs that avoid intended detection | Distinguish injection, jailbreaking, and evasion |
| 10 | 1 | Appropriate handling of personal information | Protect data and control its reuse |
| 11 | 1 | Fair and accountable uses of AI | Check output quality and who bears the costs |
| 12 | 1 | Takeover of an existing session | Bind sessions to the right user |
| 13 | 1 | Running instructions through a connected system | Put limits on tools and code execution |

## Primary-source bibliography

Publisher pages, standards, and official repositories were checked on 2026-12-02. Lesson reference labels identify the relevant sections where applicable. The objectives document above defines scope.

| Reference | Objectives |
| --- | --- |
| [NIST — SP 800-53 Rev. 5, Security and Privacy Controls, AC, AU, CM, CP, IA, and PE families](https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final) | 1.1, 1.2, 2.5 |
| [NIST — SP 800-207, Zero Trust Architecture, §2.1](https://doi.org/10.6028/NIST.SP.800-207) | 1.1 |
| [NIST — SP 800-128, Security-Focused Configuration Management, §3.3](https://csrc.nist.gov/pubs/sp/800/128/upd1/final) | 1.2 |
| [NIST — SP 800-57 Part 1 Rev. 5, Recommendation for Key Management, §§4–8](https://csrc.nist.gov/pubs/sp/800/57/pt1/r5/final) | 1.3 |
| [NIST — SP 800-111, Storage Encryption Technologies for End User Devices, §§3–5](https://csrc.nist.gov/pubs/sp/800/111/final) | 1.3 |
| [IETF — RFC 8446, The Transport Layer Security Protocol Version 1.3, §§1–4](https://www.rfc-editor.org/rfc/rfc8446) | 1.3 |
| [IETF — RFC 5280, Internet X.509 Certificate and Certificate Revocation List Profile, §§3–6](https://www.rfc-editor.org/rfc/rfc5280) | 1.3 |
| [IETF — RFC 6960, Online Certificate Status Protocol, §§2–4](https://www.rfc-editor.org/rfc/rfc6960) | 1.3 |
| [IETF — RFC 2986, Certification Request Syntax Specification, §4](https://www.rfc-editor.org/rfc/rfc2986) | 1.3 |
| [IETF — RFC 9525, Service Identity in TLS, §6.3](https://www.rfc-editor.org/rfc/rfc9525) | 1.3 |
| [NIST — FIPS 197, Advanced Encryption Standard](https://csrc.nist.gov/pubs/fips/197/final) | 1.3 |
| [NIST — FIPS 186-5, Digital Signature Standard](https://csrc.nist.gov/pubs/fips/186-5/final) | 1.3 |
| [NIST — FIPS 180-4, Secure Hash Standard](https://csrc.nist.gov/pubs/fips/180-4/upd1/final) | 1.3 |
| [NIST — SP 800-63B-4, Authentication and Authenticator Management, §§3 and 5](https://pages.nist.gov/800-63-4/sp800-63b.html) | 1.3, 2.5, 2.6 |
| [NIST — SP 800-30 Rev. 1, Guide for Conducting Risk Assessments, §3 and Appendices D–I](https://csrc.nist.gov/pubs/sp/800/30/r1/final) | 2.1, 2.2, 2.3 |
| [NIST — SP 800-150, Guide to Cyber Threat Information Sharing](https://csrc.nist.gov/pubs/sp/800/150/final) | 2.1 |
| [FIRST — Common Vulnerability Scoring System v4.0 Specification](https://www.first.org/cvss/v4.0/specification-document) | 2.1 |
| [CVE Program — CVE Record Format](https://github.com/CVEProject/cve-schema) | 2.1 |
| [CISA — Official mirror of Known Exploited Vulnerabilities catalog data](https://github.com/CISAGov/kev-data) | 2.1 |
| [MITRE — ATT&CK Groups, published activity-cluster descriptions and attribution notes](https://attack.mitre.org/groups/) | 2.2 |
| [NIST — SP 800-46 Rev. 2, Guide to Enterprise Telework and Remote Access Security, §§2–4](https://doi.org/10.6028/NIST.SP.800-46r2) | 2.3 |
| [NIST — SP 800-161 Rev. 1 Update 1, Cybersecurity Supply Chain Risk Management Practices](https://csrc.nist.gov/pubs/sp/800/161/r1/upd1/final) | 2.3 |
| [NIST — SP 800-82 Rev. 3, Guide to Operational Technology Security, §§2 and 5–6](https://csrc.nist.gov/pubs/sp/800/82/r3/final) | 2.3 |
| [NIST — SP 800-121 Rev. 2, Guide to Bluetooth Security](https://csrc.nist.gov/pubs/sp/800/121/r2/upd1/final) | 2.3 |
| [CISA and partners — Phishing Guidance, October 2023](https://media.defense.gov/2023/Oct/18/2003322402/-1/-1/1/CSI-PHISHING-GUIDANCE.PDF#page=1) | 2.3, 2.5 |
| [IETF — RFC 6143, The Remote Framebuffer Protocol, §§1 and 7.2](https://www.rfc-editor.org/rfc/rfc6143) | 2.3 |
| [NFC Forum — What NFC Does](https://nfc-forum.org/learn/what-nfc-does/) | 2.3 |
| [IETF — RFC 6265, HTTP State Management Mechanism, §§3 and 8](https://www.rfc-editor.org/rfc/rfc6265) | 2.3 |
| [MITRE — ATT&CK, Enterprise and Mobile matrices and detection strategies](https://attack.mitre.org/) | 2.3, 2.5 |
| [NIST — SP 800-40 Rev. 4, Guide to Enterprise Patch Management Planning](https://doi.org/10.6028/NIST.SP.800-40r4) | 2.4 |
| [OWASP — Top 10:2025 application security risks](https://top10.owasp.org/2025/) | 2.4, 2.5 |
| [MITRE — Common Weakness Enumeration 367, Time-of-check Time-of-use Race Condition](https://cwe.mitre.org/data/definitions/367.html) | 2.4 |
| [NIST — SP 800-124 Rev. 2, Guidelines for Managing the Security of Mobile Devices in the Enterprise](https://csrc.nist.gov/pubs/sp/800/124/r2/final) | 2.4 |
| [GitHub — Secret scanning](https://docs.github.com/en/code-security/concepts/secret-security/secret-scanning) | 2.4 |
| [AWS — Blocking public access to Amazon S3 storage](https://docs.aws.amazon.com/AmazonS3/latest/userguide/access-control-block-public-access.html) | 2.4 |
| [OWASP — Top 10 Risks for LLM and Generative AI Applications](https://genai.owasp.org/llm-top-10/) | 2.4, 2.6 |
| [NIST — SP 800-61 Rev. 3, Incident Response Recommendations and Considerations, §3](https://csrc.nist.gov/pubs/sp/800/61/r3/final) | 2.5 |
| [NIST — SP 800-83 Rev. 1, Guide to Malware Incident Prevention and Handling, §§2–4](https://csrc.nist.gov/pubs/sp/800/83/r1/final) | 2.5 |
| [NIST — SP 800-94, Guide to Intrusion Detection and Prevention Systems, §§2 and 4](https://csrc.nist.gov/pubs/sp/800/94/final) | 2.5 |
| [IETF — RFC 4033, DNS Security Introduction and Requirements, §§2–4](https://www.rfc-editor.org/rfc/rfc4033) | 2.5 |
| [IETF — RFC 9325, Recommendations for Secure Use of TLS and DTLS, §3](https://www.rfc-editor.org/rfc/rfc9325) | 2.5 |
| [NIST — AI 100-1, AI Risk Management Framework 1.0, §§3 and 5](https://doi.org/10.6028/NIST.AI.100-1) | 2.6 |
| [NIST — AI 600-1, Generative Artificial Intelligence Profile, §§2–3](https://doi.org/10.6028/NIST.AI.600-1) | 2.6 |
| [NIST — AI 100-2 E2025, Adversarial Machine Learning Taxonomy and Terminology](https://csrc.nist.gov/pubs/ai/100/2/e2025/final) | 2.6 |
