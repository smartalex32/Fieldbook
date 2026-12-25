# Security+ V8 coverage and study approach

Fieldbook teaches the five domains of CompTIA Security+ V8 (SY0-801) and has a lesson for each of the 27 numbered objectives in the final version 2.0 outline. Lesson titles use original wording. The objective number and page in each lesson's references identify the corresponding CompTIA topic. [Official CompTIA SY0-801 objectives](https://assets.ctfassets.net/82ripq7fjls2/6TYWUym0Nudqa8nGEnegjG/efe4d00ab0b7980a594b83edf67db802/CompTIA_Security__SY0-801_Exam_Objectives__2.0_.pdf)

Allow 690 minutes for the orientation, 27 objective lessons, defensive casework and original practice form. The study estimate includes 30 minutes for the readiness check, request trace, signer-policy example and incident evidence refresher.

## Exam and practice design

| Domain | Published weight | Objectives | Practice form |
| --- | ---: | --- | ---: |
| General security concepts | 16% | 1.1–1.3 | 8 |
| Threats, vulnerabilities, and attacks | 24% | 2.1–2.6 | 12 |
| Security architecture | 19% | 3.1–3.4 | 9 |
| Security operations | 27% | 4.1–4.8 | 14 |
| Security program management and oversight | 14% | 5.1–5.6 | 7 |

The certification exam lists up to 90 items, 90 minutes, and a mix of selected-response and performance-based questions. The official passing score of 750 is scaled from 100–900. Fieldbook uses a fifty-item original form with timed and untimed modes. Results use raw scores for study, with explanations and links by objective. The timed form allows fifty minutes.

The objective outline gives examples and treats them as nonexhaustive. Study the underlying reasoning alongside the vocabulary. The course aims to cover the published objectives, and actual questions remain private. All practice scenarios and evidence are original and synthetic. Threat recognition is practiced through indicators, controls, and defender decisions.

## Study in three passes

1. Start with [the exam orientation](#course/security-plus/exam-orientation) and [network and system basics](#course/security-plus/network-and-system-primer). Learn each numbered objective and predict the practice answers before revealing them.
2. Apply the decision exercises and [mixed-evidence casework](#course/security-plus/defensive-casework). For each recommendation, explain which evidence supports it and what fact would change the answer.
3. Take the [mixed-domain assessment](#course/security-plus/practice-exam). Review the objectives you missed and repeat them with a fresh scenario before a timed attempt.

The practice exam keeps an attempt in the current lesson session. Submitting shows the complete review. Navigating out or resetting the lab starts a fresh attempt.

## Drawings and labs

Every lesson opens with an everyday comparison and has two to five drawings beside the concepts they explain. The practice exam has one. Titles and captions are in `content/diagrams.js`, drawings in `figures/`. Colours keep the meaning they have in Applied Cryptography: orange is unchecked data, blue is the system’s own parts, violet is a credential, green is allowed, red is refused or lost, amber is a rule, limit or time, and grey is unused.

Each lab starts with a small model of the lesson’s main idea and ends with the written case. The cases, choices and correct answers are unchanged. Calculations are in `labs/case-models.js`, and the sentence that tells the learner what to try is in `content/case-prompts.js`.

| Lesson | Model | Opens with |
| --- | --- | --- |
| `exam-orientation` | Study hours by exam weight | 30 hours, no weak domain |
| `network-and-system-primer` | One request that stops at its first fault | Certificate for another name |
| `objective-1-1` | Three layers against three events | Stolen password, second factor answers |
| `objective-1-2` | Latest moment for going back | Window 120 min, 40 min back, 10 min to spare |
| `objective-1-3` | Four checks of a certificate | Wrong name, refused |
| `objective-2-1` | Order of repair by score, use and reach | Score alone |
| `objective-2-2` | Evidence for and against three explanations | Unknown device |
| `objective-2-3` | Four routes and their checks | One of four checked |
| `objective-2-4` | Two payments that check the same balance | One second apart, balance −60 |
| `objective-2-5` | Lock limit and spraying | Limit 5, nothing noticed |
| `objective-2-6` | Hidden order and the rights of an assistant | List read and sent |
| `objective-3-1` | Who has to act, by service and layer | Rented machine, missing update |
| `objective-3-2` | Access decision by person, device and place | Payroll, known laptop, home |
| `objective-3-3` | Four forms of a card number | Masked, two wrong matches |
| `objective-3-4` | Backup interval and restore time against two goals | Every 4 hours, RPO missed |
| `objective-4-1` | Firewall rules read from the top | Admin refused by rule 2 |
| `objective-4-2` | What a retirement leaves behind | Disk wiped, nothing copied |
| `objective-4-3` | Update tool against a new scan | Round 1, tool counts 7 |
| `objective-4-4` | Alert limit, precision and recall | Limit 6 |
| `objective-4-5` | Rights that collect over job changes | Two changes, dangerous pair |
| `objective-4-6` | Repeated requests after a lost answer | One lost, two accounts |
| `objective-4-7` | Spread and scope of containment | Minute 20, 4 of 16 |
| `objective-4-8` | One wrong clock in a time line | Clock assumed right |
| `objective-5-1` | Laptop against a written standard | Locks after 30 min, one gap |
| `objective-5-2` | Expected loss with and without a safeguard | $25,000 and $22,000 a year |
| `objective-5-3` | Outage in and outside contract hours | 18:00, 6 hours, 2 counted |
| `objective-5-4` | Retention with and without a legal hold | 2025, hold on |
| `objective-5-5` | Sample of access reviews | First 8 of the list |
| `objective-5-6` | Reports counted by message or by person | Minute 60, repetitions counted |
| `defensive-casework` | Joining two records by one field | By time, three accounts |
| `practice-exam` | Fifty squares: progress during the form, result by domain afterwards | One row for each domain |

During the form the squares follow the order of the questions, so they do not reveal a question’s domain. All names, amounts, scores and times are invented. No model contacts a real system, and none contains a working attack.
