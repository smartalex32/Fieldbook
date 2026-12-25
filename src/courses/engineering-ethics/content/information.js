import { cisa, engineeringCouncil, gdpr, gsa, nspe, wipo } from './sources.js';

export const informationLessons = [
  {
    id: 'information-has-a-purpose',
    title: 'Follow information through its uses',
    summary: 'Trace who needs an item of information, for what purpose and under what authority.',
    intro: true,
    minutes: 5,
    prerequisites: ['duties-and-authority'],
    intuition: 'You give a courier your phone number so that they can find your door. You would be annoyed to see it on a poster. The number has not changed, but its use has.\n\nFictional Moss County receives a service report containing a resident’s contact details and an illustration supplied by a contractor. Dispatch staff need enough information to arrange service. An engineer wants to share the same report at a public meeting to explain delays.',
    figureAfter: 'Give each use its own purpose',
    conceptFigures: {
      'Make stewardship visible': 'two-checks',
      'Share enough to support the action': 'three-versions',
    },
    concepts: [
      {
        title: 'Give each use its own purpose',
        text: 'A purpose is the specific reason information is collected, retained or shared. A callback number helps a dispatcher confirm an appointment. A count of late appointments can inform a public discussion. Each use has different information needs and different people who should see the result.',
      },
      {
        title: 'Make stewardship visible',
        text: 'Information stewardship means taking responsibility for the information you handle, including how it was obtained, who may use it and when it should be removed. Confidentiality means restricting access to people who are authorised. Privacy considers effects on people and their choices even when an authorised team holds the information.\n\nA publication review can check both the risk to residents and the county’s rights to publish the illustration.',
      },
      {
        title: 'Share enough to support the action',
        text: 'Public explanations can build trust. Detailed internal reports can help a technical team resolve a problem. Different audiences may need different records. Keep a restricted copy where necessary, send an appropriate summary to people who need to act and document why each use is justified.',
      },
    ],
    questions: [],
    sources: [engineeringCouncil('Principles 1, 2 and 4'), nspe('II.1.c, III.4 and III.9'), gdpr('Articles 4–5')],
  },
  {
    id: 'coordinate-a-disclosure',
    title: 'Report and coordinate a security concern',
    summary: 'Use an authorised reporting route and a minimal evidence summary to support remediation.',
    outcome: 'Write a defensive handoff, name escalation and communication owners, and describe how remediation is confirmed.',
    minutes: 16,
    prerequisites: ['information-has-a-purpose', 'evidence-before-release'],
    intuition: 'You notice that the back door of a shop is open at night. You would tell the owner or the police. You would not post a photo of the open door for everyone to see.\n\nDuring an authorised records review, the fictional Moss County team receives a redacted internal summary R-17, with sensitive details removed. It indicates that a resident notice may have reached an unintended audience. The summary omits identities and system details. Scope and cause are unknown. Residents may need timely advice, and the team needs time to confirm what happened.',
    figureAfter: 'Plan remediation and communication together',
    conceptFigures: {
      'Send the minimum evidence to a responsible recipient': 'minimum-report',
      'Agree who will triage and when to escalate': 'no-reply',
    },
    concepts: [
      {
        title: 'Send the minimum evidence to a responsible recipient',
        text: 'Responsible disclosure starts by bringing a security concern to people able to reduce harm. Coordinated vulnerability disclosure is a process for the reporter, responsible organisation and sometimes a coordinator to share information, arrange remediation and communicate with people who need to act.\n\nCheck the published intake channel and its scope, or use the authorised internal security route. Give the affected service, time window, observation and plausible effect at a safe level of detail. Keep sensitive evidence in the restricted record.',
      },
      {
        title: 'Agree who will triage and when to escalate',
        text: 'Triage is an initial assessment of what needs attention, how urgently and by whom. In the Moss case, use the restricted case reference, ask for acknowledgement and assign a follow-up time. The operator evaluates urgency and assigns a remediation owner.\n\nIf ownership is disputed, the agreed follow-up passes or residents face active harm, use the designated escalation route or an appropriate coordinator.\n\nCheck any separate incident and legal notification duties with the accountable team. A disclosure policy’s handling terms apply within its scope, as the US General Services Administration policy illustrates.',
      },
      {
        title: 'Plan remediation and communication together',
        text: 'Remediation means correcting the problem or reducing its effects. Ask an authorised reviewer to confirm the corrective change and monitor for recurrence. Plan an advisory that explains impact, protective actions, remaining uncertainty and next updates. Coordinate with the operator, affected parties and appropriate authorities as applicable.\n\nWhere the European Union’s General Data Protection Regulation (GDPR) applies, article 33 requires the controller, the organisation or person deciding the purposes and means of processing, to notify the competent supervisory authority, the data protection regulator responsible for the case, unless a personal data breach is unlikely to pose a risk to people’s rights and freedoms. The controller must act without undue delay and, where feasible, within 72 hours of becoming aware of the breach.\n\nArticle 34 covers a second notice, to the affected people themselves. When the breach is likely to pose a high risk to people’s rights and freedoms, the controller must communicate with affected people without undue delay, subject to that article’s exceptions.\n\nThe privacy lead checks scope, risk and the two notification decisions while the security owner assesses exposure and tracks remediation.',
      },
    ],
    examples: [{
      title: 'Send a restricted first report',
      text: '“Moss resident notices, Tuesday service window. Redacted summary R-17 indicates a notice may have reached an unintended audience. Population, cause and current exposure are unconfirmed. Please acknowledge via the restricted case channel and assign a triage owner before the next operating shift.” The security lead logs the case. The privacy lead checks whether notification rules apply. If the response stalls, the reporter escalates using the documented route. The service owner arranges mitigation and independent confirmation, and the communications owner prepares practical advice with a follow-up time.',
    }],
    lab: 'notice-clock',
    labPrompt: 'Move the time at which the regulator is told past 72 hours and read what changes. Then compare the three levels of risk. Which notices come and go?',
    labModelNote: 'A simplified view of GDPR articles 33 and 34. It leaves out the exceptions in article 34 and every other reporting duty. The privacy lead or a lawyer decides a real case.',
    questions: [
      { prompt: 'A shared team channel asks for the original resident record to make triage faster. How can you keep triage moving?', answer: 'Send the restricted case identifier, observed effect and urgency through the approved route. Give authorised responders controlled access to the minimum evidence they need. Keep resident details out of the shared channel and log who owns the response.' },
      { prompt: 'The operator confirms receipt. The follow-up time passes without a remediation owner, and possible exposure continues. What changes?', answer: 'Escalate through the documented route with the acknowledgement, current uncertainty and potential impact. Ask for an accountable remediation owner and a new review time. Involve the privacy or incident lead to evaluate protective advice and any applicable notification duties.' },
    ],
    sources: [engineeringCouncil('Principles 1, 2 and 4'), cisa('Coordinated engagement and remediation'), gsa('Scope, reporting and communication'), gdpr('Articles 4, 33 and 34')],
  },
  {
    id: 'design-for-privacy',
    title: 'Limit collection and reuse',
    summary: 'Design a data flow around a defined purpose and handle proposed changes explicitly.',
    outcome: 'Choose a smaller set of data, defined access and retention, and review conditions for a new use.',
    minutes: 15,
    prerequisites: ['information-has-a-purpose'],
    intuition: 'A café that wants to know how many staff to have on Saturday needs to count its customers. It does not need their names. The easiest way to protect a detail is never to collect it.\n\nFictional Moss County wants to estimate demand for its repair appointments. Analysts ask for exact arrival times, addresses and callback numbers. Dispatchers need numbers for appointment changes. The forecast may only need weekly counts by broad service area.',
    figureAfter: 'Start with the purpose and the smallest useful record',
    conceptFigures: {
      'Check what can still identify a person': 'still-recognisable',
      'Apply the relevant rules and record the decision': 'how-long-each-lives',
    },
    concepts: [
      {
        title: 'Start with the purpose and the smallest useful record',
        text: 'Data minimisation means limiting personal data to what is needed for the specified purpose. Map collection, access, use, sharing and deletion. Test whether analysts can answer with counts by week and area. Keep contact details in the dispatch system with a defined access boundary and retention period. If a purpose changes, review whether the new use is justified and permitted before sharing.',
      },
      {
        title: 'Check what can still identify a person',
        text: 'Pseudonymisation replaces direct identifiers with coded values while keeping separately protected information that can restore the link. A separately mapped identifier can still be personal data, and timing or location may also make an individual recognisable.\n\nUse aggregation, which reports totals for groups in place of individual records, together with access restrictions and controlled retention. In a small group, one appointment may still imply who sought help.',
      },
      {
        title: 'Apply the relevant rules and record the decision',
        text: 'The European Union’s General Data Protection Regulation (GDPR) gives territorial scope in article 3, core processing principles in article 5, lawful bases in article 6 and design and default obligations for controllers in article 25. A lawful basis is a legal ground for processing under the applicable rules. Consent is one possible basis.\n\nDetermine whether the regulation applies and who has authority to select the basis for each purpose. Give affected people a clear explanation and ask the privacy lead to verify local duties and rights.',
      },
    ],
    examples: [{
      title: 'Release a weekly planning report',
      text: 'Write the purpose as “estimate staffing by service area and week”. Distinguish the dispatcher’s callback record from the analyst’s weekly count. Combine small areas or suppress small counts where disclosure is plausible, and validate whether the resulting report still supports staffing. Assign the dispatch owner to restrict contact access and delete it under the approved retention schedule. A request to send person-level history to a supplier triggers a separate purpose, necessity and authority review.',
    }],
    lab: 'small-groups',
    labPrompt: 'Start with small areas and one week. Make the areas larger until nobody stands alone. Then add weeks. Does that always help? Last, go back to small areas and raise the smallest count shown. How many appointments disappear from the report?',
    labModelNote: 'The 60 appointments are invented, and half of them fall in one town. A count above one can still give someone away when it is combined with other facts.',
    questions: [
      { prompt: 'The analyst removes names but retains timestamps, street block and a stable resident code. What information is needed before sharing?', answer: 'Review who can link the remaining fields to a person, including from other records. Check whether each field and the stable history are necessary. Compare coarser aggregates before approving a restricted transfer, and confirm the applicable basis and retention obligations.' },
      { prompt: 'A forecast improves when you keep all historic records indefinitely. What should you put before the decision owner?', answer: 'Show what additional benefit the history provides and whose privacy exposure rises over time. Compare shorter retention, aggregated history or bounded access. Record the permitted purpose, candidate retention periods and the applicable rule before deciding.' },
    ],
    sources: [engineeringCouncil('Principles 1 and 2'), gdpr('Articles 3–6 and 25')],
  },
  {
    id: 'check-rights-before-reuse',
    title: 'Check rights before reusing work',
    summary: 'Separate credit, permission and confidentiality before reusing someone else’s work.',
    outcome: 'Prepare a reuse record that supports an explicit decision to use, replace or seek permission.',
    minutes: 14,
    prerequisites: ['information-has-a-purpose', 'declare-and-manage-conflicts'],
    intuition: 'A friend lends you their car for the weekend. You can drive it, but you cannot rent it out, even if you tell everyone whose car it is. Permission covers some uses and leaves out others.\n\nA fictional county team wants to share a public repair guide. A vendor sent a helpful diagram and the team also found a downloadable illustration. Clear guidance benefits residents. Publishing on the county’s site changes who receives the work and may exceed the original permission.',
    figureAfter: 'Check permission as well as credit',
    conceptFigures: {
      'Record the work, source and intended use': 'several-rights',
      'Choose a practical rights-cleared path': 'ways-forward',
    },
    concepts: [
      {
        title: 'Record the work, source and intended use',
        text: 'Intellectual property refers to legal rights in creations and related business assets. Copyright concerns protected expression, such as drawings or software. Patent rights concern inventions and are territorial. Trade secrets concern confidential information with commercial value that meets applicable requirements.\n\nA single deliverable may raise several issues. Start by naming the asset, how the team obtained it and what the team plans to do with it.',
      },
      {
        title: 'Check permission as well as credit',
        text: 'Attribution gives credit. A licence gives permission within defined terms. Verify the rights holder and the terms for the actual version and use. Access to a download can coexist with restrictions on publication, adaptation or redistribution.\n\nConfidentiality can impose a separate handling restriction, even when a colleague has a copy. Have an authorised reviewer resolve uncertainty about ownership, the applicable terms or the jurisdiction.',
      },
      {
        title: 'Choose a practical rights-cleared path',
        text: 'Options include using material within verified terms, obtaining specific written permission, commissioning an original alternative or publishing a text explanation. Record the source version, intended distribution, terms, required notices and approver. Preserve credit for contributors in the chosen path. Reopen the review if the distribution, audience or asset changes.',
      },
    ],
    examples: [{
      title: 'Choose a diagram for the public repair guide',
      text: 'The vendor diagram is marked for internal use, and the downloadable image has no verified source licence. Keep the vendor document restricted. Ask the vendor in writing about adapting and publishing the diagram. In parallel, have the county author a text explanation based on approved public facts. Release the text when the authorised reviewer confirms its provenance. If permission comes through later, check that it covers the intended format and attribution before replacing the text.',
    }],
    questions: [
      { prompt: 'A diagram licence permits internal use and requires credit. The team adds credit and wants to publish the diagram externally. What is the next decision?', answer: 'The public distribution falls outside the verified terms. Ask an authorised reviewer to confirm a separate permission or choose a rights-cleared alternative. Record the source, licence and intended public use.' },
      { prompt: 'A colleague offers an old employer’s internal method because it would save the county two weeks. How would you handle the offer?', answer: 'Avoid circulating the method and raise the confidentiality and possible rights issue with an authorised reviewer. Compare approved public material or independent work, and document the legitimate schedule benefit separately from the permission question.' },
    ],
    sources: [engineeringCouncil('Principle 1'), nspe('III.4 and III.9'), wipo('Copyright, patents and trade secrets')],
  },
];
