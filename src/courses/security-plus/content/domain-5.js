export default [
  {
    id: 'objective-5-1',
    title: 'How security decisions become working rules',
    summary: 'Trace a security decision from policy into the steps people follow at work.',
    intuition: 'At a swimming pool a sign says that safety comes first. A rule says that children under eight need an adult. A card beside the telephone says whom to call and in which order. The three belong together, and each one helps in a different moment.',
    figureAfter: 'Standards make a requirement testable',
    conceptFigures: { 'Procedures tell people what to do': 'rule-to-steps' },
    concepts: [
      {
        title: 'Policy sets direction and assigns responsibility',
        text: 'Suppose a clinic decides that only approved devices may handle client records. A policy records that decision, who it applies to, and who can approve an exception.\n\nGovernance is how leaders set that direction, assign responsibility, and check that the decision is carried out. Risk management evaluates what could go wrong and how to respond. Compliance means meeting applicable requirements and being able to demonstrate it.\n\nTogether, these activities are called governance, risk, and compliance (GRC).\n\nAn information security policy sets the overall direction. An acceptable use policy (AUP) defines permitted use of accounts, devices, and services.\n\nA bring your own device (BYOD) policy sets conditions for using personally owned devices, such as enrolling them for security checks. A clean desk policy covers unattended papers, screens, and portable storage in shared spaces.\n\nGive each policy an owner, approval date, review trigger, and a way to record time-limited exceptions.',
      },
      {
        title: 'Policy follows data and events',
        text: 'A data classification policy groups information by sensitivity and handling needs. Retention sets how long records are kept, and disposal sets how to remove records or sanitise media so information cannot reasonably be recovered.\n\nAccess control policy specifies who can approve, review, and revoke access. Privacy policy governs how personal information is collected, used, shared, and protected.\n\nA clinic can tie all four together by requiring restricted records to have named access approvers and a documented disposal schedule.\n\nAn incident response policy assigns authority to declare and manage a suspected security incident and sets the basis for escalation and communications. A vulnerability disclosure policy gives people a channel for securely reporting weaknesses, identifies the scope of authorised activity, and sets expectations for acknowledgement and coordination.',
      },
      {
        title: 'Standards make a requirement testable',
        text: 'A standard states a requirement that can be checked.\n\nAn internal password standard might specify minimum length and how compromised passwords are screened. A physical security standard could require restricted rooms to record badge access. An encryption standard defines approved ways to make data unreadable without the required key and identifies where that protection applies.\n\nA baseline is an approved starting configuration or minimum set of safeguards, such as the settings required on every newly issued laptop.\n\nA Request for Comments (RFC) is a document in an internet technical publication series. Some RFCs define standards and others document guidance, experiments, or information. Before citing an RFC in an internal standard, check its status and specify the version or requirement that the organisation adopts.',
      },
      {
        title: 'Guidance helps teams meet a requirement',
        text: 'A guideline recommends a way to achieve an outcome and may become binding if formally adopted. A configuration benchmark gives teams a reference for comparing settings against a known set of recommendations.\n\nAn advisory alerts the team to an emerging issue and may suggest protective changes. An implementation guide shows how to put a requirement into practice.\n\nA reference architecture gives a reusable example of how responsibilities and components fit together.\n\nA team applying the clinic’s device policy could start from a benchmark. It could then use an implementation guide to enrol devices, and look in the reference architecture to see where access checks take place.',
      },
      {
        title: 'Procedures tell people what to do',
        text: 'A procedure turns a requirement into repeatable work. A standard operating procedure (SOP) gives the steps, roles, approvals, and records for routine work such as issuing a device.\n\nA runbook is a set of actionable instructions for operating a system or handling a particular event. The lost-device runbook might start with verifying the report, name the approval needed to restrict access, and identify where to record the outcome.\n\nUpdate both documents when responsibilities or tools change, and rehearse the handoffs with the people who will carry them out.',
      },
      {
        title: 'Plans organise work during disruption',
        text: 'A business continuity plan keeps essential work going through a disruption. A disaster recovery plan coordinates restoration of systems and data.\n\nDuring a scheduling outage, the continuity plan can tell reception how to check in patients using an approved temporary process. The recovery plan names who restores scheduling, which dependencies must come back first, and how staff verify that the restored records are usable.\n\nA plan coordinates people and priorities and can refer to several runbooks. An exercise can reveal that both plans rely on the same unavailable contact list.',
      },
    ],
    questions: [
      {
        prompt: 'The clinic requires encryption on approved laptops. The help desk also needs steps for checking a replacement laptop. What should go in each document?',
        answer: 'The policy states the required security outcome and who owns it. The encryption standard sets the specific testable requirement, and the laptop baseline records the applied configuration. The help desk procedure tells staff who checks the replacement, what evidence to record, and when to escalate a failed check.',
      },
      {
        prompt: 'A scheduling system is down for a day. Reception has an approved paper process while technicians prepare to restore the system. Which plan guides each group?',
        answer: 'Business continuity guides reception in keeping check-in available and protecting the paper records. Disaster recovery guides technicians in restoring the system and verifying the result. The plans should agree on when reception returns to the system and how staff reconcile records made during the outage.',
      },
      {
        prompt: 'An external researcher reports a weakness in the clinic’s portal. The team then finds signs that records may have been accessed. Which policies guide the two decisions?',
        answer: 'The vulnerability disclosure policy guides intake and communication with the researcher. Evidence of possible unauthorised access triggers the incident response policy’s escalation and ownership rules. Both processes may continue while the responders preserve evidence and determine whether privacy obligations apply.',
      },
      {
        prompt: 'A cloud provider publishes an advisory and a reference architecture. The clinic has a conflicting internal baseline. Can an engineer apply the provider’s settings immediately?',
        answer: 'Use the advisory to assess urgency and the reference architecture to evaluate a design. The internal baseline records the approved configuration. Follow the clinic’s change and exception process to compare options, get authority, test the change, and update the baseline if the new settings are adopted.',
      },
    ],
    sources: [
      { label: 'NIST — Cybersecurity Framework 2.0', url: 'https://www.nist.gov/cyberframework' },
      { label: 'ISO and IEC — ISO/IEC 27001:2022 information security management systems', url: 'https://www.iso.org/standard/27001' },
      { label: 'NIST — SP 800-34 Rev. 1, contingency planning', url: 'https://csrc.nist.gov/pubs/sp/800/34/r1/upd1/final' },
      { label: 'RFC Editor — RFC Series', url: 'https://www.rfc-editor.org/series/rfc/' },
      { label: 'CISA — Binding Operational Directive 20-01, vulnerability disclosure policy', url: 'https://www.cisa.gov/sites/default/files/bod-20-01.pdf' },
    ],
    terms: [
      { term: 'Governance, risk, and compliance', aliases: ['GRC'], definition: 'Coordinated oversight of security decisions, risks, obligations, and the evidence used to evaluate them.' },
      { term: 'Acceptable use policy', aliases: ['AUP'], definition: 'An organisational policy describing permitted and prohibited use of systems, accounts, and other resources.' },
      { term: 'Bring your own device', aliases: ['BYOD'], definition: 'Use of personally owned devices for organisational work under defined security and support conditions.' },
      { term: 'Standard operating procedure', aliases: ['SOP'], definition: 'An approved set of instructions, responsibilities, and records for repeatable work.' },
      { term: 'Runbook', aliases: ['runbooks'], definition: 'Actionable instructions for operating a system or handling a particular event.' },
      { term: 'Request for Comments', aliases: ['RFC', 'RFCs'], definition: 'A publication in the internet technical document series. An RFC’s status identifies whether it is a standard or serves another purpose.' },
      { term: 'Business continuity plan', aliases: [], definition: 'A plan for sustaining essential business functions during a disruption.' },
      { term: 'Disaster recovery plan', aliases: [], definition: 'A plan for restoring systems, data, and supporting services after a serious disruption.' },
    ],
  },
  {
    id: 'objective-5-2',
    title: 'From a risk estimate to a decision',
    summary: 'Describe a risk and who owns it, compare ways to address it and estimate what a safeguard could save.',
    intuition: 'Is it worth paying for bicycle insurance? You think about what the bicycle is worth, how often bicycles are stolen in your street, and what the insurance costs. You also know that the bicycle takes you to work. A decision about risk uses the same thoughts, with better notes.',
    figureAfter: 'Estimate loss per event and per year',
    conceptFigures: { 'Assess and analyse with explicit assumptions': 'risk-grid', 'Compare the cost and benefit of a safeguard': 'before-after-cost' },
    concepts: [
      {
        title: 'Identify the asset, scenario, and owner',
        text: 'Risk describes how uncertainty can affect an objective. Start by identifying an asset, something the organisation values, and the work it supports.\n\nA ticketing service might depend on a booking database, staff accounts, and the supplier that hosts both. Write a scenario linking a possible event to a consequence, such as a supplier outage delaying ticket refunds.\n\nName the asset owner responsible for the database and the risk owner authorised to manage disruption to refunds.\n\nStakeholders are people or groups with an interest in the outcome, including customer support, finance, and the supplier.',
      },
      {
        title: 'Assess and analyse with explicit assumptions',
        text: 'A risk assessment identifies and evaluates risks. In risk analysis, estimate impact, the harm if a scenario occurs, and likelihood, how plausible the scenario is over a stated time. Where supported by data, probability expresses likelihood numerically over that period.\n\nRecord the risk owner and current mitigations, the safeguards already reducing harm or occurrence. Sort risks into useful groups, such as availability, privacy, or vendor dependency. Score them on a defined scale, so that teams can compare similar cases.\n\nQualitative analysis assigns descriptive ratings using agreed criteria, such as a high impact for losing an essential service for a day.\n\nQuantitative analysis estimates numbers, such as a range of annual losses in dollars. For sparse data, record the source, range, and confidence.\n\n“High” is a name for a group and not a number. Before you add or multiply such labels, the organisation has to define what the scores mean.',
      },
      {
        title: 'Register, review, and treat risk',
        text: 'A risk register tracks the scenario, owner, assessment, existing safeguards, selected treatment, due date, and decision history. Communicate results to the people who will act on them.\n\nReview open risks on a schedule and after triggers such as an incident, a supplier change, or a failed control. Management oversight checks whether owners have resources and authority and escalates risks that cross a decision threshold.\n\nAvoid risk by stopping the activity that creates it.\n\nMitigate it by reducing likelihood or harm. Transfer some consequences through arrangements such as insurance or indemnity, which is a contractual promise to cover defined losses.\n\nAccept the remaining exposure through a recorded decision by an authorised owner. One scenario can use several treatments.\n\nResidual risk is the exposure left after the selected safeguards, including consequences insurance excludes.',
      },
      {
        title: 'Business impact informs the decision',
        text: 'A business impact analysis (BIA) examines what a disruption does to important work over time. It identifies dependencies and helps set restoration priorities.\n\nFor a ticket seller, delays in a monthly report and delays in refunds during a cancelled event can have very different consequences.\n\nA risk appetite is the amount and type of risk leaders are willing to take to pursue objectives. A risk tolerance is an acceptable bound for a specific objective, such as a maximum interruption the refund service can sustain. Ask stakeholders to confirm the consequences and have management review residual risk against those bounds.\n\nRegulatory and legal obligations can require safeguards or reporting regardless of the expected financial loss.',
      },
      {
        title: 'Estimate loss per event and per year',
        text: 'In a simple loss model, asset value (AV) is the dollar value at stake and exposure factor (EF) is the fraction lost in one event. This gives single loss expectancy (SLE), the estimated loss per event.\n\nAnnualised rate of occurrence (ARO) is the expected event count per year and can be fractional or greater than one. Annualised loss expectancy (ALE) is the expected loss per year. \\[\\text{SLE} = \\text{AV} \\times \\text{EF}\\qquad \\text{ALE} = \\text{SLE} \\times \\text{ARO}\\]\n\nFor a $200,000 exposure with a 25% loss per event, the SLE is $50,000.\n\nAn average of one event every two years gives an ARO of 0.5 per year and an ALE of $25,000 per year.\n\nThese figures describe an expectation under the stated assumptions. Actual losses can cluster or vary in size.',
      },
      {
        title: 'Compare the cost and benefit of a safeguard',
        text: 'A safeguard is a measure that reduces the likelihood or impact of loss. Compare expected annual loss before and after the change on the same cost basis. Let annual cost of safeguard (ACS) include yearly operation and an appropriate annual share of upfront cost. \\[\\text{Net annual benefit} = \\text{ALE}_{\\text{before}} - \\text{ALE}_{\\text{after}} - \\text{ACS}\\]\n\nReturn on investment (ROI) for this simplified one-year comparison is net annual benefit divided by positive annual cost. If the annual loss falls from $25,000 to $10,000 and the safeguard costs $12,000 per year, the benefit is $3,000 per year and ROI is 25%.\n\nRecalculate with plausible higher costs or lower event rates, and consider mandatory obligations and risks the estimate did not price.',
      },
    ],
    questions: [
      {
        prompt: 'A disruption costs 30% of the 120,000 dollars exposed, and three such events are expected over five years. What is the single loss expectancy?',
        answer: '\\(120{,}000\\times0.30=36{,}000\\) dollars per event.',
      },
      {
        prompt: 'A disruption costs 30% of the 120,000 dollars exposed, and three such events are expected over five years. What is the annualised loss expectancy?',
        answer: 'The occurrence rate is \\(3/5=0.6\\) events per year. Multiply 36,000 dollars per event by 0.6 for 21,600 dollars per year.',
      },
      {
        prompt: 'A safeguard lowers expected annual loss from $21,600 to $8,400 and costs $11,000 each year. What is its net annual benefit?',
        answer: 'The avoided annual loss is $13,200. Subtract the $11,000 cost to get a net benefit of $2,200 per year.',
      },
      {
        prompt: 'A safeguard lowers expected annual loss from $21,600 to $8,400 and costs $11,000 each year. What is its one-year return on investment?',
        answer: 'The net benefit is $2,200. Divide it by the $11,000 cost to get \\(2{,}200/11{,}000 = 20\\%\\).',
      },
      {
        prompt: 'A safeguard lowers expected annual loss from $21,600 to $8,400. What is its net annual benefit at an annual cost of $14,000?',
        answer: 'The avoided loss of $13,200 is $800 less than the annual cost, so the net annual benefit is negative $800. The decision should also account for required protections and nonfinancial benefits.',
      },
      {
        prompt: 'Cyber insurance covers some recovery costs, but the ticket seller remains unable to refund customers during an outage. What should the risk owner record?',
        answer: 'Record the financial exposure transferred, the coverage limits and exclusions, and the remaining operational disruption. Compare the residual risk with the organisation’s tolerance, assign follow-up measures such as an alternate refund process, and review after an exercise or a policy renewal.',
      },
      {
        prompt: 'A manager wants to accept a poorly documented retention risk because its expected financial loss is low. How should the team handle the decision?',
        answer: 'Identify the records and owner, check the applicable legal and regulatory duties, and document existing controls and uncertainty. The owner can seek acceptance only within their authority and within those obligations. Escalate an unmet requirement and record a treatment owner and review date in the register.',
      },
    ],
    sources: [
      { label: 'NIST — SP 800-30 Rev. 1, conducting risk assessments', url: 'https://csrc.nist.gov/pubs/sp/800/30/r1/final' },
      { label: 'NIST — SP 800-39, managing information security risk', url: 'https://csrc.nist.gov/pubs/sp/800/39/final' },
      { label: 'NIST — SP 800-37 Rev. 2, Risk Management Framework', url: 'https://csrc.nist.gov/pubs/sp/800/37/r2/final' },
      { label: 'NIST — SP 800-34 Rev. 1, business impact and contingency planning', url: 'https://csrc.nist.gov/pubs/sp/800/34/r1/upd1/final' },
      { label: 'ISO and IEC — ISO/IEC 27005:2022 information security risk guidance', url: 'https://www.iso.org/standard/80585.html' },
    ],
    terms: [
      { term: 'Risk register', aliases: ['risk registers'], definition: 'A living record of risk scenarios, owners, assessments, treatments, and review decisions.' },
      { term: 'Residual risk', aliases: [], definition: 'Risk remaining after the controls or other responses in scope have been applied.' },
      { term: 'Risk appetite', aliases: [], definition: 'The amount and type of risk leadership is willing to take in pursuit of objectives.' },
      { term: 'Business impact analysis', aliases: ['BIA'], definition: 'An examination of how disruption affects business functions over time and what depends on them.' },
      { term: 'Single loss expectancy', aliases: ['SLE'], definition: 'The estimated loss from one occurrence of a defined event.' },
      { term: 'Annualised rate of occurrence', aliases: ['Annualized rate of occurrence', 'ARO'], definition: 'The expected number of occurrences of a defined event per year.' },
      { term: 'Annualised loss expectancy', aliases: ['Annualized loss expectancy', 'ALE'], definition: 'Expected annual loss for a defined scenario, estimated here as loss per event times events per year.' },
      { term: 'Return on investment', aliases: ['ROI'], definition: 'Net benefit divided by investment cost for a stated period or model.' },
    ],
  },
  {
    id: 'objective-5-3',
    title: 'Choose, contract with, and monitor suppliers',
    summary: 'Ask suppliers for usable evidence and agree on responsibilities, service expectations and how to move on.',
    intuition: 'You leave your keys with a neighbour while you are away. You ask first how careful they are, agree who else may come in, look in from time to time, and get the keys back at the end. Working with a supplier has the same four parts.',
    figureAfter: 'Put commitments in the right agreement',
    conceptFigures: { 'Select assurance and authorise testing': 'report-scope', 'Account for constraints and an exit': 'way-out' },
    concepts: [
      {
        title: 'Ask suppliers for the evidence you need',
        text: 'Suppose a town wants a provider to send emergency notices. An expression of interest (EOI) identifies providers that want to participate.\n\nA request for information (RFI) explores capabilities before the town settles the requirements. A request for proposal (RFP) asks providers to explain how they would meet defined requirements and what they would charge. A request for quote (RFQ) seeks comparable pricing for a well-specified purchase.\n\nThe order and formality depend on the procurement rules. Before selection, use due diligence, a documented check of claims and risks, to verify capabilities, dependencies, security evidence, and financial viability.\n\nDisclose and manage conflicts of interest, such as an evaluator who has a financial stake in a bidder.',
      },
      {
        title: 'Put commitments in the right agreement',
        text: 'A master services agreement (MSA) establishes terms for the overall relationship. A statement of work (SOW) describes a specific project’s deliverables, schedule, and acceptance criteria.\n\nA non-disclosure agreement (NDA) governs the use and disclosure of confidential material.\n\nA memorandum of understanding (MOU) often records shared intent and coordination. A memorandum of agreement (MOA) often sets out more specific commitments and responsibilities. The wording, signatures, and applicable law determine the legal effect of either memorandum.\n\nA service-level objective (SLO) is a measurable target, such as a monthly availability percentage. A service-level agreement (SLA) records agreed service commitments, measurement rules, exclusions, and any remedies.\n\nAn SLO can be an internal target or appear in an SLA.\n\nSpecify which users and times count as available before comparing a provider’s figures with your own.',
      },
      {
        title: 'Monitor risk throughout the contract',
        text: 'A vendor registry inventories suppliers and records each service, owner, criticality, data access, subcontractors, and review or renewal dates.\n\nUse service-level monitoring to compare observed results with commitments and investigate disagreements about evidence. Repeat vendor assessments at a frequency based on risk and when relevant changes occur, such as a new hosting region.\n\nA right-to-audit clause sets conditions for inspecting evidence and defines access, notice, and confidentiality.\n\nA compliance attestation is a formal statement about meeting specified criteria. Record who issued it, which service and period it covers, and any exceptions or customer responsibilities.',
      },
      {
        title: 'Select assurance and authorise testing',
        text: 'An assurance mechanism gives confidence in a claim through evidence such as an independent examination, a scoped certification, a recovery demonstration, or a right-to-audit review.\n\nA penetration test is a controlled assessment of defined security boundaries. A supplier can provide a scoped report and evidence of remediation. Where separate testing is needed, obtain written permission from each relevant system owner.\n\nRules of engagement record permitted systems, activities and dates, safety limits, escalation and stop authority, data handling, and reporting.\n\nThe town and provider should have an agreed contact who can stop a test if notice delivery is affected.',
      },
      {
        title: 'Account for constraints and an exit',
        text: 'Review staffing, available time and tools, the operating environment, geography, jurisdiction, and applicable legal or regulatory duties before choosing an assessment.\n\nA test environment reduces disruption to emergency services, and the assessor should record which production conditions it represents.\n\nEstimate return on investment (ROI) by comparing expected benefit with the full cost of assurance, including staff time and improvements.\n\nVendor lock-in is the difficulty of switching suppliers, for example if contact records use a format that another service cannot import. Agree on secure data export, transition assistance, and evidence of deletion, and exercise those steps while you have time to make changes.',
      },
    ],
    questions: [
      {
        prompt: 'The town is unsure which notice services can support several languages. Later it will know the exact delivery volume and require comparable bids. Which documents fit those stages?',
        answer: 'Use a request for information to learn what is feasible and shape requirements. Use a request for proposal to compare designs and implementation plans against those requirements. Where a purchase is fully specified and the remaining comparison is price, a request for quote fits. An expression of interest can identify bidders early.',
      },
      {
        prompt: 'A supplier promises 99.9% availability in a sales deck and gives the town a contract that excludes scheduled outages. Which evidence governs the review?',
        answer: 'Review the service-level agreement for its measurement window, exclusions, sources of evidence, and remedies. Measure availability as agreed and separately flag excluded downtime that still affects users. A sales target can inform negotiations about service quality. The executed terms determine the contractual commitment.',
      },
      {
        prompt: 'A supplier offers an independently issued report for its messaging product, dated before it moved to a new hosting region. What should the owner ask for?',
        answer: 'Confirm which services, locations, and period the report covers and check exceptions and customer obligations. Request evidence for the new environment, review the legal and data-location implications, and use the contract’s audit provisions if the evidence is insufficient. Record the remaining exposure and follow-up date in the vendor registry or risk register.',
      },
      {
        prompt: 'A supplier invites a tester to evaluate emergency messaging. Its subcontractor operates part of the production service. What must be decided before work starts?',
        answer: 'Identify each service owner and get written authority for each in-scope asset. Agree on a safe environment and time, handling of data and evidence, emergency contacts, stop conditions, and what the report will contain. Schedule work only within confirmed permissions and bounds. Use a report or other permitted evidence for components whose owners decline testing.',
      },
    ],
    sources: [
      { label: 'NIST — SP 800-161 Rev. 1 Update 1, cybersecurity supply chain risk management', url: 'https://csrc.nist.gov/pubs/sp/800/161/r1/upd1/final' },
      { label: 'NIST — SP 800-115, testing and assessment planning', url: 'https://doi.org/10.6028/NIST.SP.800-115' },
      { label: 'AICPA and CIMA — SOC for Service Organizations engagements', url: 'https://www.aicpa-cima.com/resources/download/soc-for-service-organizations-engagements-overview' },
      { label: 'US Federal Acquisition Regulation — Exchanges with industry before receipt of proposals', url: 'https://www.acquisition.gov/far/15.201' },
    ],
    terms: [
      { term: 'Expression of interest', aliases: ['EOI'], definition: 'A procurement document or response indicating interest in a prospective opportunity.' },
      { term: 'Request for information', aliases: ['RFI'], definition: 'A request used to gather market or supplier information before making a purchasing decision.' },
      { term: 'Request for proposal', aliases: ['RFP'], definition: 'A solicitation for proposed ways to meet specified needs, usually including pricing.' },
      { term: 'Request for quote', aliases: ['RFQ'], definition: 'A solicitation for pricing and commercial terms for a defined purchase.' },
      { term: 'Service-level objective', aliases: ['SLO'], definition: 'A measurable target for an attribute of a service.' },
      { term: 'Service-level agreement', aliases: ['SLA'], definition: 'An agreement recording service commitments and how performance and remedies are determined.' },
      { term: 'Master services agreement', aliases: ['Master service agreement', 'MSA'], definition: 'An agreement establishing terms that apply across an ongoing supplier relationship.' },
      { term: 'Statement of work', aliases: ['SOW'], definition: 'A document defining work, deliverables, responsibilities, and acceptance criteria.' },
      { term: 'Rules of engagement', aliases: [], definition: 'Written permissions, restrictions, and safety procedures for a defined security assessment.' },
    ],
  },
  {
    id: 'objective-5-4',
    title: 'Demonstrate compliance and protect personal data',
    summary: 'Turn privacy and compliance obligations into work people can do and evidence they can show.',
    intuition: 'A sports club has the addresses of its members. It needs them for the newsletter, it may not sell them, and it deletes them some time after somebody leaves. If there is a dispute about a fee, it keeps the papers until that is settled. Data protection makes such ordinary fairness into rules that can be checked.',
    figureAfter: 'Reconcile a retention schedule with a hold',
    conceptFigures: { 'Check evidence and respond to gaps': 'claim-and-records', 'Identify who decides how personal data is used': 'decides-and-holds' },
    concepts: [
      {
        title: 'Turn obligations into actions people can learn',
        text: 'Compliance starts by identifying which laws, regulations, contractual commitments, and internal requirements apply. For each obligation, assign an owner, describe the behaviour or control required, and decide what evidence will show it happened.\n\nData handling training rehearses how to classify, share, retain, and dispose of records. Where relevant, anti-money laundering and counter-terrorism financing (AML/CTF) training teaches staff to recognise and escalate activity that may involve illicit funds or financing of terrorism.\n\nAnti-bribery training covers improper offers or payments, how to raise concerns, and who reviews gifts or conflicts.\n\nPractise decisions that employees encounter in their own roles.',
      },
      {
        title: 'Check evidence and respond to gaps',
        text: 'An acknowledgement records receipt or understanding, such as a signed record that an employee read a policy. An attestation is a formal statement that a specified claim is true, such as a control owner asserting that access reviews were completed during a period.\n\nCompliance monitoring checks those statements against evidence such as dated access reviews, training results, and remediation records. For a gap, record the scope and owner, preserve evidence, and follow applicable reporting and correction duties.\n\nNon-compliance can damage reputation and lead to financial loss, legal proceedings, contractual remedies such as termination, regulator-imposed sanctions, or loss of a licence.\n\nApplicability and consequences depend on the obligations and facts. A dated acknowledgement establishes a useful piece of evidence, and a separate check can show whether procedures actually changed.',
      },
      {
        title: 'Identify who decides how personal data is used',
        text: 'Processing is an operation on personal data such as collecting, storing, using, sharing, or erasing it.\n\nUnder the European Union’s General Data Protection Regulation (GDPR), a controller determines purposes and means of processing and a processor acts on the controller’s behalf.\n\nA booking business might choose why to collect customer details while a storage provider holds them under instructions. Responsibilities attach to the actual roles.\n\nAn internal data owner is accountable for managing a dataset within the organisation. Contractual rights over the data and a person’s legal rights are separate questions. Map responsibilities and transfer requests through an agreed channel.',
      },
      {
        title: 'Handle access choices, correction, and erasure',
        text: 'An opt-in requires an affirmative choice before the specified use. An opt-out lets someone stop or decline a use where that mechanism is permitted.\n\nCheck the lawful basis for each purpose and record the choice so downstream systems can follow it. Data correction fixes inaccurate information and can require notifying recipients.\n\nA request for erasure, sometimes called the right to be forgotten, requires checking the applicable grounds and exceptions.\n\nA processing restriction limits what can be done with data already held, while processing prevention can block a specific proposed use or collection from beginning.\n\nVerify identity proportionately, document the decision, and coordinate with processors.',
      },
      {
        title: 'Reconcile a retention schedule with a hold',
        text: 'A retention schedule states how long a category of record is kept and what happens at the end of that period. A legal hold directs preservation of identified information, for example when litigation is reasonably anticipated.\n\nA legal order is a direction from an authorised body that may require preservation, production, or other actions. Route an order to counsel for validation and scoping.\n\nPause routine destruction for the records in scope. Write down who issued the hold, which custodians and systems it affects, which copies are preserved, and who may lift it.\n\nContinue applying the approved schedule to other records and resume routine disposal for preserved records when the hold is released and remaining obligations permit it.',
      },
      {
        title: 'Match evidence to the obligation',
        text: 'Some obligations come from law, such as the Health Insurance Portability and Accountability Act (HIPAA) Security Rule for regulated entities handling electronic protected health information.\n\nThe United States Federal Trade Commission (FTC) Safeguards Rule applies to covered financial institutions. The United States Securities and Exchange Commission (SEC) has cybersecurity disclosure requirements for covered public-company registrants.\n\nThe Payment Card Industry Data Security Standard (PCI DSS) specifies protections for payment account data and typically applies through payment-industry arrangements.\n\nA System and Organization Controls (SOC) 2 report is assurance evidence on a service organisation’s defined system and criteria.\n\nRecord the law, agreement, or chosen standard behind each requirement and check that the evidence covers the right system and period.',
      },
    ],
    questions: [
      {
        prompt: 'All staff acknowledged the new restricted-record policy, yet a review finds files in a shared folder. What can the compliance owner conclude and do?',
        answer: 'The records document acknowledgement. The folder evidence shows a gap in how the policy operates. Restrict access through the approved process, document the scope and owner, evaluate reporting duties, and test whether targeted training and control changes prevent recurrence.',
      },
      {
        prompt: 'A customer requests a mailing-address correction and asks to stop marketing. A contracted provider sends the messages. Who decides how to handle the request?',
        answer: 'The controller confirms the applicable correction and marketing choices, records its decision and instructs the processor.',
      },
      {
        prompt: 'A customer requests a mailing-address correction and asks to stop marketing. A contracted provider sends the messages. Who applies the controller\'s decision in the contracted messaging service?',
        answer: 'The processor applies the address and marketing changes under the controller\'s instructions. The controller verifies that changes propagate and records the outcome.',
      },
      {
        prompt: 'A scheduled deletion would remove records that counsel just placed under a legal hold. How should the records owner respond?',
        answer: 'Pause scheduled deletion for the records and copies within the hold and preserve them under controlled access. Confirm scope and required evidence with counsel. Keep routine disposal for records outside scope, and document the release decision before resuming disposal for preserved records.',
      },
      {
        prompt: 'A payment team receives a supplier’s SOC 2 report and is asked to close its payment security exception immediately. What should the owner check?',
        answer: 'Identify which payment security requirement the exception refers to. Compare the report’s system, period, criteria, and exceptions with that requirement, including controls the customer must operate. Obtain any missing payment-industry evidence and record an authorised closure only when the applicable requirement is satisfied.',
      },
    ],
    sources: [
      { label: 'European Union — GDPR, Articles 4–6, 12 and 16–21, and 28', url: 'https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng' },
      { label: 'HHS — Summary of the HIPAA Security Rule', url: 'https://www.hhs.gov/hipaa/for-professionals/security/laws-regulations/index.html' },
      { label: 'FTC — Safeguards Rule for covered financial institutions', url: 'https://www.ftc.gov/legal-library/browse/rules/safeguards-rule' },
      { label: 'SEC — Cybersecurity disclosure rule for covered registrants', url: 'https://www.sec.gov/files/rules/final/2023/33-11216.pdf' },
      { label: 'PCI Security Standards Council — PCI DSS', url: 'https://www.pcisecuritystandards.org/standards/pci-dss/' },
      { label: 'AICPA and CIMA — SOC for Service Organizations engagements', url: 'https://www.aicpa-cima.com/resources/download/soc-for-service-organizations-engagements-overview' },
      { label: 'FinCEN — The Bank Secrecy Act', url: 'https://www.fincen.gov/resources/statutes-and-regulations/bank-secrecy-act' },
      { label: 'US Department of Justice — Foreign Corrupt Practices Act', url: 'https://www.justice.gov/criminal/criminal-fraud/foreign-corrupt-practices-act' },
      { label: 'US Courts — Federal Rules of Civil Procedure, Rule 37(e)', url: 'https://www.uscourts.gov/forms-rules/current-rules-practice-procedure/federal-rules-civil-procedure' },
    ],
    terms: [
      { term: 'Compliance attestation', aliases: ['attestation', 'attestations'], definition: 'A formal statement about whether a specified claim or set of criteria is satisfied.' },
      { term: 'Anti-money laundering and counter-terrorism financing', aliases: ['AML/CTF'], definition: 'Measures to detect and prevent laundering of illicit proceeds and financing of terrorism.' },
      { term: 'Data controller', aliases: [], definition: 'In privacy law such as the GDPR, the party that determines the purposes and means of processing personal data.' },
      { term: 'Data processor', aliases: [], definition: 'In privacy law such as the GDPR, a party that processes personal data on behalf of a controller.' },
      { term: 'Right to erasure', aliases: ['right to be forgotten'], definition: 'A qualified privacy right to have personal data erased when the applicable conditions are met.' },
      { term: 'Legal hold', aliases: ['legal holds', 'litigation hold'], definition: 'A direction to preserve specified evidence and pause its routine destruction while the preservation duty applies.' },
    ],
  },
  {
    id: 'objective-5-5',
    title: 'Plan an assessment and judge its evidence',
    summary: 'Choose an assessment that answers your question and check what its scope and results actually support.',
    intuition: 'A cook says that every soup today was salted well. You cannot taste them all, so you taste a few. If all your spoonfuls come from the same pot, you know about that pot only. An audit chooses its spoonfuls with care.',
    figureAfter: 'Gather evidence from more than one source',
    conceptFigures: { 'Read a penetration test through its authorisation and scope': 'how-much-is-known' },
    concepts: [
      {
        title: 'Give the engagement a clear mandate',
        text: 'An audit is a structured evaluation of evidence against criteria. An assessment can also examine a capability, a risk, or the effectiveness of a safeguard.\n\nAn audit charter gives the audit function its mandate, authority, reporting lines, and independence. The engagement scope sets the systems, sites, dates, criteria, and responsibilities for a specific review.\n\nSet audit frequency using obligations, prior findings, service criticality, and significant changes. A review of a payroll supplier might cover access approvals for its hosted platform over one quarter and identify how to handle evidence from subcontractors.',
      },
      {
        title: 'Gather evidence from more than one source',
        text: 'Sampling tests a subset of cases. Define the population and period, verify the list is complete, and pick cases using a method suited to the conclusion.\n\nRandom selection can support estimates about a population when the design supports that inference. Deliberate selection of high-risk cases helps investigate those cases.\n\nA questionnaire collects structured responses, a survey can measure patterns across a group, and an interview lets the assessor follow up on specific decisions.\n\nAn assertion is a claim by a responsible party, such as management stating that all departures led to prompt access removal. Compare the claim with records from an independent source, then record exceptions and limits on the conclusion.',
      },
      {
        title: 'Use threat models to ask better evidence questions',
        text: 'MITRE Adversarial Tactics, Techniques, and Common Knowledge (ATT&CK) catalogues observed adversary behaviours and helps teams ask where they have monitoring coverage. Lockheed Martin’s Cyber Kill Chain groups intrusion activity into stages and helps reviewers ask where detection or intervention is possible. The Diamond Model of Intrusion Analysis relates adversary, capability, infrastructure, and victim for an event, helping an assessor identify which relationships are supported by evidence. These reference sources can guide what you look for. A local claim about operating controls still needs local evidence.',
      },
      {
        title: 'Choose the engagement that answers the question',
        text: 'A gap analysis compares current practice with a desired requirement or target. Benchmarking compares an outcome or configuration with a reference set or peer group using compatible measurements.\n\nA self-assessment lets the control owner examine their own evidence. Internal compliance reviews check obligations within the organisation.\n\nAn audit committee oversees the audit function, independence, and significant findings. External engagements include formal examinations under prescribed criteria, assessments for a specific customer or supplier need, regulatory reviews under a regulator’s mandate, and independent third-party audits.\n\nState who commissioned the work, who performed it, and who receives the results.',
      },
      {
        title: 'Match standards and tests to the control',
        text: 'An industry standard such as the Payment Card Industry Data Security Standard (PCI DSS) gives criteria for payment security. An international standard such as International Organization for Standardization and International Electrotechnical Commission (ISO/IEC) 27001 gives requirements for an information security management system.\n\nA regional requirement such as the European Union’s General Data Protection Regulation (GDPR) can supply criteria for privacy-related controls where it applies.\n\nFunctional testing checks whether a specified feature performs its required function, such as whether a synthetic expired account cannot enter a training portal. Behavioural testing looks at how a system or people respond under defined conditions. For example, do staff pass on a simulated exception to the right person? Does an alert queue keep working while the load is raised under control?\n\nAgree in advance what evidence and results count as success.',
      },
      {
        title: 'Read a penetration test through its authorisation and scope',
        text: 'In a known-environment test, assessors receive extensive information. In an unknown-environment test, they start with limited or no internal detail under a scope agreed by the sponsors. A partially known test supplies selected information.\n\nChoose the level of knowledge that fits the question. A physical engagement evaluates physical safeguards within an approved place and time.\n\nAn offensive engagement checks defined security boundaries under agreed conditions. A defensive engagement evaluates detection and response. An integrated engagement evaluates both and can measure the handoff from alert to response.\n\nReconnaissance is the information-gathering stage. Passive reconnaissance uses information without directly interacting with the assessed system. Active reconnaissance involves direct interaction.\n\nThe distinction helps sponsors set permissions and safety limits in the rules of engagement. Obtain written authority, define stop conditions and evidence handling, and track remediation and verification after reporting.',
      },
    ],
    questions: [
      {
        prompt: 'Management says all leavers lost access within one day, but an assessor sampled only tickets marked complete. How should the assessor improve the review?',
        answer: 'Define the population from dated departure records and reconcile it with identity records. Sample from that population, then compare approved departure times with evidence of access removal. The first sample can miss cases with no completed ticket, so describe that limitation and record exceptions found by the revised review.',
      },
      {
        prompt: 'A committee asks whether a new payroll service meets a chosen standard and whether improved staff training changes how incidents are handled. What evidence fits each question?',
        answer: 'Compare the service against the specified criteria in a scoped gap analysis or audit. For training, use a controlled behavioural exercise and compare staff decisions, reporting time, and evidence quality against defined expectations. A feature check can show whether the reporting tool functions, which helps interpret the exercise results.',
      },
      {
        prompt: 'A board receives a clean external report. It covers a test environment, while the board’s concern is staff response to production alerts. What follow-up fits?',
        answer: 'Read the exact scope, period, and tests before relying on the report. Commission a defensive or integrated exercise in a representative, authorised environment. Define the response behaviours, handoffs, measurement window, and safe stop conditions with service owners. Report which production conditions the exercise represents.',
      },
      {
        prompt: 'An assessor finds that a security product lists coverage of behaviours in MITRE ATT&CK. The organisation wants to know whether its own staff will receive useful alerts. How should the assessor proceed?',
        answer: 'Use the reference to identify which behaviours should produce an alert and what evidence the team expects. Check the deployed configuration and run an authorised test using a safe synthetic event. Compare the recorded alert with the expected routing, context, and escalation. State coverage limits in the report.',
      },
    ],
    sources: [
      { label: 'NIST — SP 800-53A Rev. 5, security and privacy control assessments', url: 'https://csrc.nist.gov/pubs/sp/800/53/a/r5/final' },
      { label: 'NIST — SP 800-115, assessment planning and rules of engagement', url: 'https://doi.org/10.6028/NIST.SP.800-115' },
      { label: 'MITRE — ATT&CK knowledge base', url: 'https://attack.mitre.org/' },
      { label: 'Lockheed Martin — Cyber Kill Chain', url: 'https://www.lockheedmartin.com/en-us/capabilities/cyber/cyber-kill-chain.html' },
      { label: 'Caltagirone, Pendergast, and Betz — The Diamond Model of Intrusion Analysis', url: 'https://www.activeresponse.org/wp-content/uploads/2013/07/diamond.pdf' },
      { label: 'ISO and IEC — ISO/IEC 27001:2022 information security management systems', url: 'https://www.iso.org/standard/27001' },
    ],
    terms: [
      { term: 'Audit charter', aliases: [], definition: 'A document establishing the audit function’s mandate, authority, and reporting relationships.' },
      { term: 'Gap analysis', aliases: [], definition: 'A comparison of current practices or capabilities with a defined target to identify differences.' },
      { term: 'MITRE ATT&CK', aliases: ['ATT&CK'], definition: 'A knowledge base of observed adversary behaviours that defenders use to organise detection and mitigation coverage.' },
      { term: 'Cyber Kill Chain', aliases: [], definition: 'A stage-based model for locating opportunities to detect or interrupt an intrusion.' },
      { term: 'Diamond Model of Intrusion Analysis', aliases: [], definition: 'An analysis model relating the adversary, capability, infrastructure, and victim in an intrusion event.' },
      { term: 'Penetration test', aliases: ['penetration testing'], definition: 'A permissioned assessment designed to evaluate defined security boundaries under agreed rules and safety limits.' },
    ],
  },
  {
    id: 'objective-5-6',
    title: 'Build and measure security awareness',
    summary: 'Choose training for the risks people face in their roles and check whether it changes how they act.',
    intuition: 'Everybody in an office has been told where the fire exits are. Whether they would really find them shows only when the alarm is tested and somebody counts how long it takes. Security training has the same two parts: hearing about it and being able to do it.',
    figureAfter: 'Measure completion and behaviour separately',
    conceptFigures: { 'Practise verification and reporting': 'known-number', 'Deliver practice where people need it': 'easy-way-to-report' },
    concepts: [
      {
        title: 'Choose training for the moment and the audience',
        text: 'Initial training during onboarding shows new staff how to handle data and report concerns before they need to act. Ongoing training refreshes skills as tools and risks change.\n\nTargeted training addresses the decisions a role faces, such as how accounts staff verify a supplier’s new payment details. Corrective training follows a specific gap and gives the learner a chance to practise the expected action.\n\nIf several experienced people take the same unsafe shortcut, review whether the workflow itself makes the safe choice difficult.',
      },
      {
        title: 'Deliver practice where people need it',
        text: 'A learning management system (LMS) assigns modules and records progress. A self-service portal gives staff an approved place to look up a procedure when they need it.\n\nOne-to-one coaching can address a specific gap without disclosing an individual’s results to peers. One-to-many delivery, such as a team briefing, works for a shared change and can include a short practice decision.\n\nMake training accessible and put reporting instructions where staff can find them during an incident.',
      },
      {
        title: 'Practise verification and reporting',
        text: 'Social engineering uses deception or pressure to influence someone’s actions. Phishing is a deceptive message intended to elicit an action, such as disclosing information.\n\nBusiness email compromise (BEC) uses apparent or actual control of a trusted business identity to induce a harmful action, often changing payment details.\n\nPractise verifying unusual changes through a contact channel already on record and reporting them promptly. Apply the same verification rule to emerging risks such as voice impersonation generated by artificial intelligence (AI).\n\nAI literacy is the ability to understand a system’s uses and limitations well enough to act responsibly. Practise checking generated output before relying on it and recognising which work data may be shared with an approved service.\n\nIn jurisdictions with applicable literacy obligations, align the training with the organisation’s role and use.\n\nAn authorised phishing simulation is a learning exercise using synthetic content. Agree on purpose, eligible participants, privacy limits, support contacts, and handling of results.\n\nUse a safe reporting exercise without collecting credentials, provide a short debrief, and plan how to assess whether the expected behaviour improves.',
      },
      {
        title: 'Rehearse choices around credentials, devices, and workspaces',
        text: 'A credential is evidence used to establish identity, such as a password, a passkey, or a security token. Teach staff to use approved credential tools, protect recovery methods, and report suspicious sign-in requests.\n\nIn remote, teleworking, and hybrid settings, practise using approved connections and protecting records in shared spaces. A bring your own device (BYOD) programme should explain which personal devices may access work and how to report lost devices.\n\nRemovable media can carry data between computers, and some cables also transfer data. Teach staff to use approved accessories and report unknown ones.\n\nSituational awareness means noticing changes in the surroundings that affect security, such as an unfamiliar visitor entering a restricted area.\n\nOperational security means identifying and limiting exposure of information about sensitive work, including what staff reveal through public posts or visible documents.',
      },
      {
        title: 'Measure completion and behaviour separately',
        text: 'Completion measures participation. Reporting measures whether people perform a desired behaviour.\n\nIn a controlled exercise, record the population, time window, and how duplicate reports are handled. \\[\\text{Report rate}=\\frac{\\text{recipients who report}}{\\text{eligible recipients who received the exercise}}\\times100\\%\\]\n\nFor 45 unique reports from 180 eligible recipients, the rate is 25%.\n\nMeasure the delay from delivery to each participant’s first report and report the median among those who responded. You can also track the time until the first report arrives across the organisation.\n\nState which measure you used. Compare cohorts only after accounting for exercise difficulty, work patterns, and exposure to the exercise.\n\nA managerial report should summarise the trend, its limits, and a proposed improvement. Personnel behaviour risk scoring combines defined observations, such as repeated difficulty reporting, to identify where support may help.\n\nRestrict access, check for skewed data or unfair impact, and allow correction of errors. Use group-level trends where they answer the training question.',
      },
    ],
    questions: [
      {
        prompt: 'The finance team completed annual awareness training. A new payment workflow lets staff change a supplier’s details without a second check. Which training and control change fit?',
        answer: 'Use targeted training to practise confirming changes through an established contact and recording the approval. Build a second approval into the workflow so staff can follow the expected process during a busy day. Measure documented verification and reporting behaviour separately from course completion.',
      },
      {
        prompt: 'A benign exercise reached 240 eligible staff and received 72 reports, including 12 duplicates. What is the unique reporting rate?',
        answer: 'Use the 60 unique reporters as the numerator. \\(60/240\\times100\\%=25\\%\\).',
      },
      {
        prompt: 'What condition matters when comparing unique reporting rates from two staff exercises?',
        answer: 'Use the same reporting window and counting rules. Exercise difficulty and eligible staff exposure also need to be comparable for a fair change estimate.',
      },
      {
        prompt: 'A hybrid team keeps asking its manager how to report unusual access requests. Which delivery methods would help immediately and over time?',
        answer: 'Add short reporting instructions to the self-service portal so staff can find the approved route when needed. In a team briefing, practise recognising and reporting a synthetic request. Use the learning management system to assign the practice to new starters and individual coaching if someone needs further help.',
      },
      {
        prompt: 'A manager asks for a list of the worst performers after one simulation. The two shifts had different time to see it. What evidence should the programme owner share?',
        answer: 'Report participation and reporting by comparable exposure windows, with uncertainty about the shifts’ different opportunities. Use aggregated results to identify issues with the reporting route. If a role-based coaching intervention requires personal data, limit access, verify the observations, and explain how errors can be corrected.',
      },
    ],
    sources: [
      { label: 'NIST — SP 800-50 Rev. 1, building a cybersecurity and privacy learning programme', url: 'https://csrc.nist.gov/pubs/sp/800/50/r1/final' },
      { label: 'NIST — Phish Scale User Guide', url: 'https://www.nist.gov/publications/nist-phish-scale-user-guide' },
      { label: 'NIST — Small business guidance on recognising and reporting phishing', url: 'https://www.nist.gov/itl/smallbusinesscyber/guidance-topic/phishing' },
      { label: 'FTC — Cybersecurity for Small Business', url: 'https://www.ftc.gov/business-guidance/small-businesses/cybersecurity' },
      { label: 'NIST — AI Risk Management Framework', url: 'https://www.nist.gov/itl/ai-risk-management-framework' },
      { label: 'European Commission — AI literacy guidance', url: 'https://digital-strategy.ec.europa.eu/en/faqs/ai-literacy-questions-answers' },
    ],
    terms: [
      { term: 'Learning management system', aliases: ['LMS'], definition: 'A service for assigning training, delivering content, and recording participation or results.' },
      { term: 'Business email compromise', aliases: ['BEC'], definition: 'Fraud using an apparent or compromised trusted business identity to induce an action such as redirecting a payment.' },
      { term: 'Phishing simulation', aliases: ['phishing simulations'], definition: 'An authorised educational exercise that uses synthetic material to practise recognising and reporting deceptive messages.' },
      { term: 'Situational awareness', aliases: [], definition: 'Attention to relevant people, events, and changes in one’s surroundings that affect a security decision.' },
      { term: 'Operational security', aliases: [], definition: 'Identifying and limiting exposure of details about sensitive activities that could put the work at risk.' },
    ],
  },
];
