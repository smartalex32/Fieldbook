import { engineeringCouncil, epa, nist, nspe } from './sources.js';

export const accountabilityLessons = [
  {
    id: 'decisions-outlive-release',
    title: 'Who carries the decision over time?',
    summary: 'Look beyond launch to the people who inherit operating costs, risks and decisions.',
    intro: true,
    minutes: 6,
    prerequisites: ['safety-release-decisions'],
    intuition: 'Buying a dog takes an afternoon. Walking it, feeding it and paying the vet go on for years, and often somebody else in the house does part of the work. Engineering decisions also last longer than the day they are made.\n\nA fictional library can replace its ageing parcel lockers or repair them. The replacement uses less electricity at the library. Its manufacture and disposal happen elsewhere. A new routing feature could help staff, but patrons whose parcels are delayed will also need a way to get help.',
    figureAfter: 'Compare the same service across a useful boundary',
    conceptFigures: {
      'Ask who can contest the outcome': 'a-way-back',
      'Decide when the evidence must be reviewed again': 'crosses-the-line',
    },
    concepts: [
      {
        title: 'Compare the same service across a useful boundary',
        text: 'A system boundary defines what the comparison includes. Compare the two options over the same period and at equivalent service levels. Include the parts of manufacture, installation, maintenance and eventual retirement that can change the choice. A decision that looks better at the library may move a cost or harm elsewhere.',
      },
      {
        title: 'Ask who can contest the outcome',
        text: 'People can be affected at a different place or time from the launch decision. Consider maintainers, users with few alternatives, nearby communities and people handling the old equipment. Give affected users an accessible route to challenge a result. Name the person who can respond and change the outcome.',
      },
      {
        title: 'Decide when the evidence must be reviewed again',
        text: 'A review trigger is a defined observation or change that sends a decision back for review. A new site, a different operating condition or a failed control can change the original case. An operations owner must know which signals to watch, how to act before the next review and where to record the action.',
      },
    ],
    questions: [],
    sources: [engineeringCouncil('Principles 2, 4 and 5'), epa('A life-cycle perspective'), nist('§5, Manage')],
  },
  {
    id: 'compare-environmental-burdens',
    title: 'Compare burdens over a life cycle',
    summary: 'Compare two options at equivalent service and identify where costs or harms move.',
    outcome: 'Write a bounded environmental comparison with an evidence request and a condition that would change the preference.',
    minutes: 16,
    prerequisites: ['decisions-outlive-release'],
    intuition: 'Tidying a room by pushing everything into the hall makes the room look better. The hall now has the mess. Something similar can happen when a new machine saves energy where you can see it.\n\nFictional Amber Library estimates that replacing its parcel lockers would save operating electricity. Repairing the lockers leaves more work for maintainers and keeps the existing equipment in use. The buyer also has an unverified claim that the old units will be recycled.',
    figureAfter: 'Read an improvement together with any shifted burden',
    conceptFigures: {
      'Write the service and the boundary first': 'same-number-of-lockers',
      'Make uncertainty actionable': 'years-decide',
    },
    concepts: [
      {
        title: 'Write the service and the boundary first',
        text: 'A life cycle covers stages such as extraction, manufacture, transport, use, maintenance and end of use. The comparison needs an equivalent service, such as five years with the same accessible collection capacity and target uptime. Write what the calculation includes. If one option needs an extra refurbishment to meet the service target, include it or state that the comparison is incomplete.',
      },
      {
        title: 'Read an improvement together with any shifted burden',
        text: 'Burden shifting occurs when an option reduces one impact while moving a cost or harm to another group, location or stage. Site electricity is one measure. Manufacturing demand, repair safety, local pollution and disposal conditions can be material too. Keep unlike measures visible in their own units. Ask whose burden increases and who has a say in the comparison.',
      },
      {
        title: 'Make uncertainty actionable',
        text: 'Ask which missing fact could change the choice, who can obtain it and by when. Verify supplier claims about ownership and downstream handling. Compare plausible service lives before assuming that an early replacement meets a longer horizon. Assign a monitoring owner and a review trigger such as repeated failures, loss of safe repair capacity or a change in the recovery route.',
      },
    ],
    examples: [{
      title: 'Read the library electricity comparison',
      context: 'Five years of equivalent service are assumed. Repair uses an estimated 4.5 gigajoules (GJ) per year on site. Replacement uses 3 GJ per year. The supplier estimates 9 GJ in electricity for manufacturing and delivery. Comparable repair inputs, electricity sources and downstream handling are uncertain.',
      comparison: [
        { title: 'At the library', text: 'The estimated site saving is 1.5 GJ per year, or 7.5 GJ over five years, if service and the power assumptions hold.' },
        { title: 'Across the boundary', text: 'The 9 GJ replacement estimate already exceeds that site saving. Repair also has upstream inputs. The difference depends on those inputs and matching the supplier boundary. Emissions depend on the sources of electricity. Neither comparison resolves the disposal claim.' },
      ],
      text: 'Keep repair under consideration if it can safely provide the same service. Ask procurement to verify the supplier boundary, maintenance plan and handling route before claiming a net improvement. Record who will check actual uptime and energy after the choice.',
    }],
    lab: 'locker-energy',
    labPrompt: 'Read the totals after five years, then after ten. Next, give the repair parts some electricity of their own and see how the meeting point moves. Which estimate would you check first?',
    labModelNote: 'Every year uses the same electricity, and both options give the same service. Electricity is only one burden. The lab does not cover emissions, waste or the safety of repairs.',
    questions: [
      { prompt: 'The replacement supplies only half the accessible compartments assumed in the repair option. Can you use the current five-year electricity total to choose?', answer: 'Redefine an equivalent service and account for the additional compartments or revised configuration. Keep the estimate for its actual scope and compare effects on the patrons who would otherwise lose access.' },
      { prompt: 'A buyer offers a verified recovery route, but repairers report repeated unsafe access during maintenance. What should be reopened?', answer: 'Reassess whether the repair option can operate within safe conditions. Record what the recovery route resolves for replacement and who verifies it. Compare remaining feasible options against equivalent service, energy and affected people.' },
    ],
    sources: [engineeringCouncil('Principles 2, 4 and 5'), nspe('III.2.d and its sustainable development note'), epa('A life-cycle perspective')],
  },
  {
    id: 'govern-ai-in-use',
    title: 'Decide whether an AI system is ready',
    summary: 'Use evidence about groups, human intervention and recourse to decide the scope of an AI trial.',
    outcome: 'Specify who benefits, who may be harmed, a usable fallback and an observable reason to stop the trial.',
    minutes: 19,
    prerequisites: ['decisions-outlive-release', 'design-for-privacy'],
    intuition: 'A town reports that its buses are on time 97 days out of 100. If you live on the one route that is always late, that figure does not describe your mornings. An average can hide the people a service fails.\n\nFictional Amber Library evaluates artificial intelligence (AI) to route parcel assistance requests. In a replay, a test that runs past requests through the tool, people who use the main language often reach the right queue. Errors for a smaller language group may cause missed collection windows. Staff want the time savings so they can handle the backlog.',
    figureAfter: 'Compare outcomes for the people exposed',
    conceptFigures: {
      'Define the action and its consequences': 'wrong-queue',
      'Specify intervention, appeal and review before rollout': 'real-review',
    },
    concepts: [
      {
        title: 'Define the action and its consequences',
        text: 'Write the intended use and who can be affected by an error. In this case the model recommends a queue. A wrong queue delays help. Ask whether appeal and correction are available in the same languages and formats as the service. Map foreseeable uses outside the trial conditions, such as staff using the suggestion as a final decision under time pressure.',
      },
      {
        title: 'Compare outcomes for the people exposed',
        text: 'A subgroup is a subset with a shared characteristic relevant to the question. Compare an error count with the number of cases checked in that group. Report both counts and rates.\n\nA pooled rate can hide concentration of error, and a small sample can leave the true operating rate uncertain.\n\nCheck the reliability of the human-labelled comparison, the staff judgements of the correct queue that the model is scored against, and use only the group data authorised for evaluation.',
      },
      {
        title: 'Specify intervention, appeal and review before rollout',
        text: 'A meaningful human review requires time, relevant evidence, authority to change the action and a workable fallback. Recourse is a route for someone affected to question an outcome and get a correction where warranted.\n\nIn the National Institute of Standards and Technology’s voluntary Artificial Intelligence Risk Management Framework, Govern sets responsibilities, Map describes context, Measure examines risks and Manage prioritises and responds to them. Translate those functions into named owners and conditions suited to your case.',
      },
    ],
    examples: [{
      title: 'Read the routing trial by group',
      text: 'The replay misroutes 8 of 400 main-language requests (2%) and 6 of 30 additional-language requests (20%). The combined 14 of 430 is about 3.3%. The smaller denominator and replay conditions limit the inference, but the observed gap matters to the people waiting for help. Keep manual routing for live requests. Ask the service lead to approve a shadow trial, where model suggestions are recorded for evaluation and people still receive the manual decision, only after authorised data and staffing controls are in place. Agree on evidence required before any live change and give patrons a staffed correction route.',
    }],
    lab: 'group-errors',
    labPrompt: 'Check more main-language requests and watch the rate for everyone together. Did the service improve for the second group? Then check more additional-language requests and see what narrows.',
    labModelNote: 'The main-language error rate is set to 2%. Both groups are rounded to whole requests, so a small test can miss the rate you aimed for. The interval covers chance in the sample. It does not cover a test that differs from real use.',
    questions: [
      { prompt: 'The chart shows a lower overall error rate after testing twice as many main-language requests. The additional-language error count and sample size are unchanged. What should you report?', answer: 'Report both sets of group counts and rates. A larger share of low-error cases can lower the aggregate while the observed error rate for people in the other group stays the same. Keep the separate evidence gap visible in the decision.' },
      { prompt: 'A policy calls a review human-led, but staff have no time to see the underlying request and cannot change the queue. What needs to change before live operation?', answer: 'Give staff access to the necessary evidence, enough time, clear override authority and a fallback. Test whether people can use the review channel and receive corrections. Keep the live decision on hold while those controls are unverified.' },
    ],
    sources: [engineeringCouncil('Principles 2, 4 and 5'), nist('§3, AI risks and trustworthiness and §5, the AI RMF Core')],
  },
  {
    id: 'write-and-revisit-a-decision',
    title: 'Write a decision someone can revisit',
    summary: 'Assemble a recommendation, named actions and evidence-based conditions for revision.',
    outcome: 'Produce an accountable record and revise it when a control or assumption changes.',
    minutes: 19,
    prerequisites: ['declare-and-manage-conflicts', 'coordinate-a-disclosure', 'compare-environmental-burdens', 'govern-ai-in-use'],
    markdown: true,
    relevance: 'Optional preparation. Read [how to write a reviewable investigation record and reopening rule](#course/root-cause-analysis/write-the-investigation-record). A causal finding explains what the evidence supports. This lesson uses that finding to decide what should happen next.',
    intuition: 'You find a note in your own handwriting that says “do not use the back burner”. You no longer know why. If it also said what you saw, you could decide whether it still matters.\n\nAmber Library has an artificial intelligence (AI) routing replay and a locker replacement estimate. The service director needs two separate decisions. A small shadow evaluation might help resolve uncertainty about the routing tool, while the capital decision depends on maintenance and end-of-use evidence.',
    figureAfter: 'Define when to stop, revisit or close',
    conceptFigures: {
      'Write the finding and decision as separate claims': 'finding-and-decision',
      'Specify what each person owns': 'who-owns-what',
    },
    concepts: [
      {
        title: 'Write the finding and decision as separate claims',
        text: 'Start with the decision question, affected people, evidence sources and limits. Record observations separately from the judgement they support. Screen mandatory criteria first and compare benefits and burdens among feasible options. Explain why a feasible option serves affected people and name any consequential objection in terms the person raising it would recognise.',
      },
      {
        title: 'Specify what each person owns',
        text: 'A decision record links a recommendation and authorised decision to the reasoning, conditions and next actions. Record the engineer’s finding, the person with decision authority, any assent or dissent, and who carries out and verifies each action. Write down local requirements that need confirmation. A hold or review needs an owner, timing and a protective interim action.',
      },
      {
        title: 'Define when to stop, revisit or close',
        text: 'For each condition state a signal, who observes it, what to do and when to tell the decision owner. Keep prior versions to show why action changed. Record which finding a new observation undermines and what still holds. If the evidence changes during a trial, use the agreed fallback, reopen the appropriate part and keep the authority within its signed limits.',
      },
    ],
    examples: [{
      title: 'Revise the Amber shadow decision',
      context: 'The director has authority to approve a restricted evaluation. The replay is promising for one group and uncertain for another. The proposed shadow trial requires a staffed manual queue and an approved data path.',
      comparison: [
        { title: 'Before the change', text: 'The engineer recommends a shadow evaluation after privacy review and a queue staffing rehearsal. The director signs that scope. The triage lead owns staffing and pauses evaluation if coverage falls below the agreed plan. An independent reviewer reads subgroup counts each week and reports practical effects.' },
        { title: 'After a coverage gap', text: 'A staffing absence removes the capacity to keep evaluation work separate from service. The lead pauses evaluation and protects manual service. The engineer appends the change, the affected control and the evidence needed to restore it. The director reviews the amended plan before restart.' },
      ],
      text: 'The coverage gap changes trial feasibility. It leaves the earlier replay counts intact. The locker decision has its own evidence and remains on its separate review schedule.',
    }],
    questions: [
      { prompt: 'A director chooses an eligible option that differs from your recommendation. What belongs in the record?', answer: 'Record the director’s authority and rationale, evidence used, the remaining uncertainty and your reasoned objection if material. Confirm owners, controls and the reopening trigger. If a mandatory condition is unmet or public safety is at issue, use the applicable escalation route.' },
      { prompt: 'A new supplier report resolves the disposal route but does not include repair-life data. How would you revise the decision record?', answer: 'Record who verified the new report and which disposal concern it resolves. Keep the unresolved repair-life condition and describe its effect on the option comparison. Reopen the decision if the new evidence crosses the agreed trigger.' },
    ],
    takeaways: 'Preserve the finding, the reasoned choice, the owner and the evidence that would change the choice.',
    sources: [engineeringCouncil('Principles 1–5'), nspe('I.1–6 and III.1–3'), nist('§5, Govern and Manage')],
  },
];
