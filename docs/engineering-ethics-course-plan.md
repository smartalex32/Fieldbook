# Engineering Ethics course plan

## Audience and scope

Engineering Ethics (`engineering-ethics`) is a Foundations-entry course in Engineering Practice. It is for STEM professionals, including software engineers, entering an unfamiliar discipline. On entry, a learner can read a short technical note, identify who made a claim, compare options against a stated condition, and interpret a count or simple proportion. The course teaches professional responsibility and decision-making from first principles. It needs no licence, legal training, specialist system knowledge, software setup or external preparation.

The course progresses from individual professional judgement to applied safety, evidence and information decisions, then to public-interest decisions over a system's life. The shared body of knowledge comes from two independent professional codes. Public guidance and jurisdiction examples extend it to specific practices. Ethics concerns what an engineer can justify to the people affected. Professional and organisational standards gain force through the relevant membership, registration, employer, contract or other adoption mechanism. Legal duties depend on jurisdiction, role, activity and facts. The course teaches learners to identify those dependencies and seek qualified review.

Defaults applied from the course brief are the STEM audience, a common introductory core followed by applications, the harm-based boundary, no supplied external sources, and uninterrupted implementation after the plan commit. The requested course ID and roadmap supply title, domain and scope. Use international English and SI units where applicable. All cases, reports, release criteria and case numbers are synthetic. Study time includes the orienting readings, worked examples, practice, decision rehearsal, and end-of-unit and capstone work as described below.

## Preparation by stage

| Skill or concept | First lesson that uses it | Earlier lesson, introductory bridge, or linked refresher |
| --- | --- | --- |
| Read a brief scenario, identify a claimant and compare stated conditions | `engineers-and-the-public` | Entry skill explained in the overview |
| Name who benefits, who bears harm and who is absent from a decision | `duties-and-authority` | `engineers-and-the-public` |
| Separate reasons, adoption mechanisms and applicable law | `declare-and-manage-conflicts` | `duties-and-authority` |
| Distinguish hazard, evidence limits and authority to stop or release | `safety-release-decisions` | `evidence-before-release`. Optional `risk-management-decision-analysis/identify-and-record-risks` |
| Match operating conditions and acceptance criteria to observations | `safety-release-decisions` | `evidence-before-release`. Optional `software-testing-quality-engineering/quality-claims` |
| Preserve evidence and keep a bounded claim reviewable | `protect-research-participants` | `preserve-data-integrity` |
| Map information holders, affected people, purposes and authority | `coordinate-a-disclosure` | `information-has-a-purpose` |
| Compare equivalent service boundaries and look for shifted burdens | `compare-environmental-burdens` | `decisions-outlive-release`. The lesson teaches the comparison explicitly |
| Read rates by subgroup, carry forward evidence limits and name who can intervene | `govern-ai-in-use` | `safety-release-decisions` and `decisions-outlive-release`. The lesson works the proportions |
| Assign owner, conditions, dissent and a reopening trigger | `write-and-revisit-a-decision` | `safety-release-decisions` and `decisions-outlive-release`. Optional `root-cause-analysis/write-the-investigation-record` |

The three optional routes were checked against the published registry and their lesson content at `fd215e2e`. Integration owns formal cross-course overview links. Local bridges carry all required preparation, and practice lessons link to optional refreshers at first use.

## Sources

Public reference inventory verified 9 December 2026. The first two references are the independent core scope documents. Additional sources constrain the practice examples. No external case or assessment was adapted.

| Reference | Scope and sections used |
| --- | --- |
| Engineering Council and Royal Academy of Engineering. *Statement of Ethical Principles for Engineering and Technology*. 2026 revision. [Official statement](https://www.engc.org.uk/resources-and-guidance/guidance-for-the-profession/ethical-principles) | All five principles. The revision gives future technology, society and environment their own principle. |
| National Society of Professional Engineers (NSPE). *Code of Ethics for Engineers*. July 2019 revision. [Official code PDF](https://www.nspe.org/sites/default/files/resources/pdfs/Ethics/CodeofEthics/NSPECodeofEthicsforEngineers.pdf) | Preamble, I Fundamental Canons, II Rules of Practice and III Professional Obligations. Use as a professional code and check independent local adoption. |
| Ohio State Board of Registration for Professional Engineers and Surveyors. *Ohio Administrative Code, Chapter 4733-35, Code of Ethics for Engineers and Surveyors*. [Ohio Laws](https://codes.ohio.gov/ohio-administrative-code/chapter-4733-35) | Rules 01, 03, and 05. Rule 01 identifies Ohio registrants. Rule 03 covers public responsibility, and Rule 05 covers conflicts. |
| US Cybersecurity and Infrastructure Security Agency. *CISA Releases Joint Guidance to Help Software Manufacturers and Online Service Providers Build Effective Vulnerability Disclosure Programs*. 15 July 2026. [Agency bulletin](https://content.govdelivery.com/accounts/USDHSCISA/bulletins/420a485) | Coordinated reporting, responsible parties and remediation. |
| US General Services Administration. *Vulnerability Disclosure Policy*. Updated 1 October 2026. [Agency policy](https://www.gsa.gov/website-information/vulnerability-disclosure-policy?gsaredirect=vulnerability-disclosure-policy) | Scope, submission and coordinated communication as an example of a policy applying only to identified systems. |
| US Department of Health and Human Services, Office of Research Integrity. *Public Health Service Policies on Research Misconduct*. 42 CFR Part 93, 2024 revision. [eCFR](https://www.ecfr.gov/current/title-42/chapter-I/subchapter-H/part-93) | §§93.75, 93.102–103, 93.211–212, 93.227 and 93.234. The revised rule generally applies to allegations an institution receives on or after 1 January 2026. §93.75 governs transition and the policy reporting exception. |
| National Commission for the Protection of Human Subjects of Biomedical and Behavioral Research. *The Belmont Report*. 1979 Federal Register publication. [HHS text](https://www.hhs.gov/ohrp/regulations-and-policy/belmont-report/read-the-belmont-report/index.html) | Parts B and C. Respect for persons, beneficence and justice, applied to consent, risk and participant selection. |
| US Department of Health and Human Services. *Basic HHS Policy for Protection of Human Research Subjects*. 45 CFR Part 46 Subpart A. [eCFR](https://www.ecfr.gov/current/title-45/subtitle-A/subchapter-A/part-46/subpart-A) | §§46.101–102, 46.104, 46.109, 46.111 and 46.116. Scope and definitions, exemptions, review and consent for covered research. |
| European Parliament and Council. *Regulation (EU) 2016/679 (General Data Protection Regulation)*. 27 April 2016. [EUR-Lex](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/) | Arts. 3–6, 25 and 33–34. Scope, pseudonymisation, processing principles, lawful basis, design and separate breach communication duties. |
| World Intellectual Property Organization. *What Is Intellectual Property?* [WIPO guide](https://www.wipo.int/en/web/about-ip) | Copyright, patents, trade secrets and the distinction between attribution, permission and confidentiality. |
| US Environmental Protection Agency. *Sustainable Materials Management Basics*. [EPA guide](https://www.epa.gov/smm/sustainable-materials-management-basics) | Life-cycle perspective, reuse and burdens beyond operating costs. |
| National Institute of Standards and Technology. *Artificial Intelligence Risk Management Framework (AI RMF 1.0)*. NIST AI 100-1, January 2023. [DOI](https://doi.org/10.6028/NIST.AI.100-1) | §§3 and 5. Trustworthiness characteristics, and Govern, Map, Measure and Manage as voluntary risk management. |

## Coverage map

The rows track the complete top-level structures of the two core bodies of knowledge, with subtopics called out where they change the planned destination. The remaining rows record application coverage and depth boundaries.

| Topic | Reference | Destination |
| --- | --- | --- |
| Honesty and integrity, accountability, confidentiality, conflicts, improper influence and misrepresentation | EC/RAEng principle 1 and NSPE preamble, I.3–6, II.3–5, III.1, III.3–5, III.7–9 | `duties-and-authority`, `declare-and-manage-conflicts`, `preserve-data-integrity`, `design-for-privacy`, `check-rights-before-reuse`, `write-and-revisit-a-decision` |
| Responsibility to society, public safety, rights, risk, reporting, and trustworthy service | EC/RAEng principle 2 and NSPE I.1, II.1, III.2 | `engineers-and-the-public`, `duties-and-authority`, `safety-release-decisions`, `protect-research-participants`, `coordinate-a-disclosure` |
| Accuracy and rigour, competence, evidence, uncertainty and review | EC/RAEng principle 3 and NSPE I.2–3, II.2–3, III.1 and III.3 | `evidence-before-release`, `preserve-data-integrity`, `govern-ai-in-use` |
| Leadership and communication, dissent, fairness, inclusion and public engagement | EC/RAEng principle 4 and NSPE I.3, I.6, II.3, III.1–3 and III.7 | `declare-and-manage-conflicts`, `safety-release-decisions`, `protect-research-participants`, `write-and-revisit-a-decision` |
| Future technology, society, environment and transferred burdens | EC/RAEng principle 5 and NSPE III.2.d sustainable development | `decisions-outlive-release`, `compare-environmental-burdens`, `govern-ai-in-use` |
| Individual responsibility, acknowledgement of others' work and property interests | NSPE III.8–9 | `check-rights-before-reuse`, `write-and-revisit-a-decision`. Indemnity and proprietary allocation are deferred |
| Commercial practice, public statements and professional employment particulars | NSPE II.3–5, III.3 and III.6–8, antitrust note | `declare-and-manage-conflicts`, `preserve-data-integrity`. Bidding, employment restrictions, advertising and antitrust doctrine are deferred |
| Binding local requirements and adoption | Ohio 4733-35-01, -03, -05 and EC/RAEng introduction and NSPE scope | `duties-and-authority`, `declare-and-manage-conflicts`, `safety-release-decisions` |
| Defensive reporting, triage, coordination, remediation and communication | CISA and GSA | `coordinate-a-disclosure` |
| Evidence lineage, corrections, investigation and misconduct | 42 CFR Part 93 and EC/RAEng principles 1 and 3 | `preserve-data-integrity` |
| Participant protections and institutional review | Belmont B–C and 45 CFR Part 46 Subpart A | `protect-research-participants` |
| Purpose, lawful basis, retention, access, and notification responsibilities | GDPR Arts. 3–6, 25, 33–34 | `information-has-a-purpose`, `design-for-privacy`, `coordinate-a-disclosure` |
| Copyright, patents, licensing and confidential know-how | WIPO | `check-rights-before-reuse` |
| Material life cycles, boundaries and affected communities | EPA and EC/RAEng principle 5 | `compare-environmental-burdens` |
| AI outcomes by group, authority to intervene, monitoring and recourse | NIST AI RMF §§3 and 5 and EC/RAEng principle 5 | `govern-ai-in-use`, `write-and-revisit-a-decision` |

### Independent curriculum cross-check

The two teaching references support the sequence from professional responsibility to concrete judgments across competing duties. The professional codes and regulator publications supply the duties and scope for the cases. No case, answer or syllabus material is reproduced. [TU Delft OpenCourseWare syllabus](https://ocw.tudelft.nl/course-readings/course-syllabus-dealing-ethical-dilemmas/) · [Georgia Tech PHIL 3109, Fall 2026 syllabus](https://syllabus.gatech.edu/sites/default/files/2026-04/EngineeringEthics.pdf)

| Teaching reference | Coverage in Fieldbook and deferred depth |
| --- | --- |
| TU Delft unit 1 · Professional responsibility and codes | `engineers-and-the-public`, `duties-and-authority`. Learners match an obligation to its authority. Detailed treatment of the Dutch KIVI code is deferred. |
| TU Delft unit 2 · Reporting and whistleblowing | `safety-release-decisions`, `coordinate-a-disclosure`. Learners practise a bounded case, internal escalation and review of applicable outside notice. Comparative whistleblowing protection and formal reporting law are deferred. |
| TU Delft units 3–4 · Conflicts and communication | `declare-and-manage-conflicts`, `write-and-revisit-a-decision`. Learners protect independent scoring and explain the decision to affected parties. |
| Georgia Tech · Evaluate reasons and apply ethical frameworks | `duties-and-authority`, `write-and-revisit-a-decision`. Learners identify an ethical reason, compare feasible alternatives and address a legitimate objection. Formal comparison of normative theories is deferred. |
| Georgia Tech · Weigh competing values, perspectives and implications | `safety-release-decisions`, `compare-environmental-burdens`, `govern-ai-in-use`. Learners trace choices to public services, different communities and conditions for reconsideration. |
| Georgia Tech · Articulate professional responsibilities in writing | `write-and-revisit-a-decision` and the Coldwater capstone. The decision memo states the authority, evidence, dissent and a concrete revision trigger. |

## Outline

Each entry lists the reading order, dependencies and planned medium. Times are editorial study estimates. A dash in preparation means the entry skills suffice. No formal notation is introduced. The rate example shows the numerator and denominator in prose.

### Foundations

Connect responsibilities and professional authority to ordinary engineering decisions.

**Professional duties**

| Lesson | Preparation | Teaching order and outcome | Media |
| --- | --- | --- | --- |
| `engineers-and-the-public` — Who depends on an engineering decision? (5 min, introduction) | — | Ferry availability, affected parties and public interest, professional responsibility and accountable roles | None |
| `duties-and-authority` — Ethics, standards and legal duties (13 min) | `engineers-and-the-public` | Reasons, code and adoption, legal applicability, competence and documented advice | Three questions for reviewing authority |
| `declare-and-manage-conflicts` — Disclose and manage a conflict (14 min) | `duties-and-authority` | Conflicting interests, current, possible and apparent conflicts, disclosure and independent review or recusal | None |

Unit assessment connects authority and public-interest claims to conflict management.

### Applied judgement

Handle uncertain evidence, participant welfare and information in engineering work.

**Evidence, safety and research**

| Lesson | Preparation | Teaching order and outcome | Media |
| --- | --- | --- | --- |
| `evidence-before-release` — From an observation to a release claim (6 min, introduction and evidence bridge) | `duties-and-authority` | Observation, claim, conditions, release threshold, failure versus missing evidence | None |
| `safety-release-decisions` — Hold or escalate a release (19 min) | `evidence-before-release` | Hazard and exposure, safety control, hold or bounded release, independent authority and verified restart | Release evidence rehearsal |
| `preserve-data-integrity` — Preserve and correct the evidence (16 min) | `evidence-before-release` | Provenance and traceability, denominators, correction, controlled preservation and independent inquiry | Evidence and correction record |
| `protect-research-participants` — Design a responsible participant study (15 min) | `preserve-data-integrity` | Respect, benefit and risk, fair selection, consent and independent determination before recruiting | None |

Unit assessment connects evidence limits, honest correction, a defensible hold and an independent participant review.

**Duties around information**

| Lesson | Preparation | Teaching order and outcome | Media |
| --- | --- | --- | --- |
| `information-has-a-purpose` — Follow information through its uses (5 min, introduction) | `duties-and-authority` | Purpose, stewardship, restricted access and competing interests in sharing | None |
| `coordinate-a-disclosure` — Report and coordinate a security concern (16 min) | `information-has-a-purpose`, `evidence-before-release` | Authorised reporting, minimal evidence, triage, escalation, remediation and stakeholder advisories | Defensive reporting sequence |
| `design-for-privacy` — Limit collection and reuse (15 min) | `information-has-a-purpose` | Data inventory, minimisation, identifiability, lawful purpose, retention and controls | None |
| `check-rights-before-reuse` — Check rights before reusing work (14 min) | `information-has-a-purpose`, `declare-and-manage-conflicts` | Attribution, copyright and licence, patents and trade secrets, written permission or replacement | None |

Unit assessment integrates a restricted report, a privacy-safe design and rights verification.

### Advanced decisions

Compare effects over time and build a decision record others can challenge and revise.

**Public impact and accountability**

| Lesson | Preparation | Teaching order and outcome | Media |
| --- | --- | --- | --- |
| `decisions-outlive-release` — Who carries the decision over time? (6 min, introduction and boundary bridge) | `safety-release-decisions` | Equivalent service, upstream and downstream impacts, evidence that reopens a decision | None |
| `compare-environmental-burdens` — Compare burdens over a life cycle (16 min) | `decisions-outlive-release` | Matched service, system boundary, burden transfer, uncertain impacts and monitoring | None |
| `govern-ai-in-use` — Decide whether an AI system is ready (19 min) | `decisions-outlive-release`, `design-for-privacy` | Intended use, subgroup error rates, meaningful human review, fallback, appeal and monitoring | None |
| `write-and-revisit-a-decision` — Write a decision someone can revisit (19 min) | `declare-and-manage-conflicts`, `coordinate-a-disclosure`, `compare-environmental-burdens`, `govern-ai-in-use` | Bound the facts and constraints, compare feasible actions, record dissent and assign actions with review triggers | None |

Unit assessment connects environmental impacts and AI evidence to decision reassessment. The direct-entry capstone supplies its fictional case data, candidate actions, authority and criteria in the task. A scored subset assesses bounded reasoning. The project asks for a decision memo, handoff and revision after new evidence. Allow roughly 30 minutes for the project and 5 minutes per unit review.

## Drawings

Every lesson opens with an everyday comparison before its fictional case, and has three or four drawings beside the concepts they explain, 46 in all. The captions are in [diagrams.js](../src/courses/engineering-ethics/content/diagrams.js) and the drawings are in the [figures folder](../src/courses/engineering-ethics/figures/). One colour keeps one meaning in every drawing and lab. The list is in the comment in [parts.jsx](../src/courses/engineering-ethics/figures/parts.jsx). No drawing or lab scores a person or an ethical choice.

## Labs

The formulas are in [models.js](../src/courses/engineering-ethics/labs/models.js) and [release-model.js](../src/courses/engineering-ethics/labs/release-model.js).

| Lesson | Lab | What changes | Verification witness |
| --- | --- | --- | --- |
| `duties-and-authority` | See which duties reach an engineer | Agreement, society membership and Ohio registration | The reason owed to affected people stays at every setting |
| `declare-and-manage-conflicts` | Move the judgement to someone else | Where an independent person takes over, and whether earlier steps are redone | Taking over at the award leaves all four steps influenced |
| `safety-release-decisions` | Release evidence rehearsal | Evidence scope, boundary and sign-off | Described below |
| `preserve-data-integrity` | Settle the six open runs | How many warnings resolve as failures or passes | 80% to 100% with six open, and 24 of 26 after two failures |
| `coordinate-a-disclosure` | Work out who must be told | Level of risk and the hour of each notice | GDPR articles 33(1), 33(5) and 34(1) |
| `design-for-privacy` | Hide people in a count | Area size, weeks and the smallest count shown | Counts always add up to the appointments in the period |
| `compare-environmental-burdens` | Compare electricity over the years | Service years and electricity used at each stage | 22.5 against 24 GJ after five years, level after six |
| `govern-ai-in-use` | Look inside an average | Requests checked and the second group’s error rate | 2%, 20% and 3.3%, with Wilson 95% intervals |

**Release evidence rehearsal.** In `safety-release-decisions`, choose which evidence the independent reviewer has (open evidence gap, bounded verification, or full in-scope verification), whether the operational boundary can be enforced, and whether the designated release authority has signed. Compare a hold, a reviewable bounded option and a reviewable full option. Show the reason, who acts next and what would change the recommendation. The synthetic case has a verified manual fallback and defined acceptance evidence. State changes do not estimate risk or validate an actual release, and the lab provides no release authority. The lesson includes the initial case and contrast in prose.

## Future candidates

Comparative engineering licensure, enforcement, protected reporting and mandatory reporting across jurisdictions require local legal review. The engineering-research unit defers formal investigation procedure and specialised participant safeguards to institutional training. The environmental unit defers life-cycle inventory, impact weighting and product-specific assessment standards. The AI unit defers statistical inference, specialised evaluation and jurisdiction-specific AI regulation. The intellectual-property unit defers patent claims, licence compatibility, ownership disputes, indemnity, advertising, procurement and antitrust law. Quantified risk and formal causal investigation are covered by the published optional preparation.

## Excluded topics

- Exploit, intrusion and vulnerability reproduction.
- Hazard construction and attack replication.

## Implementation and review record

The course includes three groups, four units and 15 lessons, including four introductory readings. Its 198 minutes of lessons, four 5-minute unit reviews and 30-minute project total 248 minutes. It has 11 worked examples, 22 revealable exercises, four unit assessments and one direct-entry capstone with 18 scored questions in total. Its 46 drawings and eight labs use Fieldbook's shared media wrappers. The reference has 30 glossary entries and 11 review cards. The learner Sources page shows the 12 public references and links the coverage map to its lessons.

### Maintainability review

Codex/Sol performed the author review on 9 December 2026. The plan, Node-importable manifest, lazy media, and lesson, assessment, source and reference links were traced through the catalog. Source checks corrected the 42 CFR references for fabrication and falsification during implementation. Spot checks of the arithmetic gave 7.5 GJ in site electricity savings over five years, 14 of 430 misrouted in the Amber replay, and 4 of 80 versus 8 of 20 misrouted in the Coldwater case. The release model keeps an evidence gap and an unenforceable boundary blocking regardless of sign-off. Its valid input matrix and unknown-evidence case pass.

The temporary registry entry made the course visible to the full catalog. The focused Node suite, typecheck and production build passed with that entry. The full Node suite reported one expected integration mismatch, in the exact Engineering Practice course enumeration in [test/learning.test.js](../test/learning.test.js), and skipped three database tests. After the registry was restored, the full Node suite passed 729 checks and skipped the same three database tests. Integration owns the final registry entry, formal preparation list, shared expectations, published ID fixture and combined release validation.

### Desktop acceptance

The focused Playwright suite passed 10 tests each in Chromium and WebKit with temporary registration. Desktop checks used a 1,280 px viewport in both themes. It covered the release model by focused native keyboard controls and pointer, including scope changes, an enforceable boundary, clearing the old sign-off and reset. Routes opened through the domain, overview and curriculum and directly by hash. It checked unit introduction links, practice reveal and hide, glossary dismissal and focus, progress after reload, figure captions and expanded keyboard panning, Sources and Reference, and all three optional preparation targets.

### Mobile acceptance

Focused Playwright acceptance used Chromium and WebKit at 390 px and 320 px with touch emulation. It checked native controls and 44 px input targets, touch toggling and reset, and opening and closing an expanded diagram. It verified direct-entry capstone evidence and persisted scored results for that capstone and all four assessments at 320 px.

### Adversarial UI testing

Both browser engines exercised enlarged root text at 200%, reduced motion, dark and light themes, narrow and desktop layouts, a sign-off with insufficient evidence or a failed control, changing the evidence scope after sign-off, and reset. All 15 lesson routes were checked for page overflow at 320 and 1,280 px. The source tables opened at 320 px without page overflow. Expanded diagrams exposed a textual caption and restored focus when closed. Test coverage includes attempted submission before answering, score feedback and persistence on reload.

### Remaining review

Author checks validate the classroom material and technical integration within this worktree. Independent instructional and subject-matter review, including jurisdiction examples and professional escalation judgement, remains pending. Mobile evidence comes from browser emulation. The ethical cases use stated roles and synthetic evidence. The decision rehearsal models conditions for one fictional release and supplies no real-world safety authorisation. The section on deferred depth identifies topics needing specialist treatment.
