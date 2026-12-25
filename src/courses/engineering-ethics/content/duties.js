import { engineeringCouncil, nspe, ohio } from './sources.js';

export const dutiesLessons = [
  {
    id: 'engineers-and-the-public',
    title: 'Who depends on an engineering decision?',
    summary: 'Identify the people who depend on a technical decision and the responsibilities that follow.',
    intro: true,
    minutes: 5,
    intuition: 'When a road is closed for repairs, someone in an office picks the date. The people who sit in the detour every morning had no say. Engineering decisions often work like that.\n\nA fictional harbour operator wants to keep a ferry running during repairs. Closing a landing adds a long trip for passengers, and a rushed reopening can expose passengers and crew to harm. The people choosing a date and the people bearing its consequences overlap only partly.',
    figureAfter: 'Start with the people affected',
    conceptFigures: {
      'State what you can stand behind': 'examined-part',
      'Give the decision an owner': 'who-does-what',
    },
    concepts: [
      {
        title: 'Start with the people affected',
        text: 'At the ferry, passengers need a reachable crossing, crew need safe conditions and the operator needs to sustain service. An affected party is anyone whose welfare, rights or work the decision can change. Ask who cannot choose another crossing, who would face the greatest harm and whose experience is missing from the meeting.',
      },
      {
        title: 'State what you can stand behind',
        text: 'Professional responsibility is the obligation to use your expertise carefully, explain its limits and act on concerns that fall within your role. The public interest includes safety, welfare and rights beyond the interests of the organisation paying for the work. The engineer can explain which parts of the landing were examined and ask the operator to keep unexamined areas closed pending review.',
      },
      {
        title: 'Give the decision an owner',
        text: 'Accountability means someone can explain what was decided, carry out or monitor the action, and answer for how the decision was made. An inspector may write the finding, a designated official may decide whether to open and the crew may maintain barriers. Naming those roles makes it possible to ask who should act when the conditions change.',
      },
    ],
    questions: [],
    sources: [engineeringCouncil('Principles 1, 2 and 4'), nspe('Preamble and I.1–4')],
  },
  {
    id: 'duties-and-authority',
    title: 'Ethics, standards and legal duties',
    summary: 'Separate a reason for acting from an adopted rule and a legal duty.',
    outcome: 'Identify what makes each obligation applicable and who can confirm or act on it.',
    minutes: 13,
    prerequisites: ['engineers-and-the-public'],
    markdown: true,
    intuition: 'Holding a door for a stranger is good manners. A gym can make wiping down the machines a condition of membership. Stopping at a red light is the law. All three tell you what to do, but each gets its force from a different place.\n\nThe fictional ferry team has a safety concern, a professional society code and a local release procedure. A manager asks which one is binding. The answer depends on the source of each requirement and on the people and activity it covers.',
    figureAfter: 'Check the source of legal authority',
    conceptFigures: {
      'Verify how a professional requirement was adopted': 'how-a-standard-binds',
      'Give a reason to the people affected': 'notice-before-hold',
    },
    concepts: [
      {
        title: 'Give a reason to the people affected',
        text: 'Ethics asks what you can justify to the people whose safety, rights or opportunities may change. A defensible reason states who bears the burden and why a feasible option is preferable. Advance notice of a hold can respect riders who need time to find an accessible alternative, even when the written procedure is silent on that notice.',
      },
      {
        title: 'Verify how a professional requirement was adopted',
        text: 'A professional code states expected conduct. A technical standard can describe design, testing or reporting criteria. Either can matter as guidance and can also become a requirement through a professional body, a contract, an employer policy or incorporation into law.\n\nRecord the document, version and mechanism that applies. Work within your competence, meaning the knowledge and experience needed for the assignment. Bring in a qualified reviewer when a conclusion falls outside it.',
      },
      {
        title: 'Check the source of legal authority',
        text: 'A legal duty is a requirement imposed by applicable law or regulation.\n\nThe National Society of Professional Engineers code is a professional source. Its canons, the numbered core rules of the code, on public safety and truthful reporting help frame a choice. Ohio Administrative Code rule 4733-35-01 says the chapter binds registrants, the engineers and surveyors registered with the Ohio board, and rule 4733-35-03 sets out duties to protect the public.\n\nFor a real decision, establish jurisdiction, role and activity and have the appropriate legal, regulatory or licensing specialist confirm the applicable duties.',
      },
    ],
    examples: [{
      title: 'Decide what a survey can support',
      context: 'A ferry operator offers to reopen a limited service. A technician examined the boarding area during dry weather. The operating agreement requires an independent review for the planned conditions. The location and licensing status are unspecified.',
      comparison: [
        { title: 'Evidence and ethical reason', text: 'A dry examination supports a dry-condition finding. Passengers cannot see that limitation, so explain it to the release reviewer and prepare an accessible service alternative.' },
        { title: 'Authority and scope', text: 'Use the agreement to identify who must review the proposed limits. Record the adopted document and ask the licensing or legal specialist to confirm whether separate local obligations apply.' },
      ],
      text: 'Decline to sign a broad assurance. Provide the bounded finding, the outstanding evidence and a recommendation to keep the release on hold pending the named review.',
    }],
    lab: 'duty-reach',
    labPrompt: 'Start with none of the three facts true and read what still reaches the engineer. Then turn them on one at a time. Which arrow becomes solid, and which one never changes?',
    labModelNote: 'The code and the rule stand for any document of their kind. The lab leaves out other laws, such as those of the place where the work happens.',
    questions: [
      { prompt: 'A team cites a society code to claim that every engineer in every office must report to the same state board. What would you check?', answer: 'Identify the applicable law, jurisdiction, activity and registration or role. Verify any reporting trigger and recipient using an authoritative source and qualified review. Record the ethical reason to act while establishing the applicable route.' },
      { prompt: 'The adopted procedure covers engineering sign-off but says nothing about advance passenger notices. Give one ethical reason for sending a notice.', answer: 'Some riders have limited travel alternatives. Advance notice reduces the burden of a hold and allows them to plan. Confirm with the service owner what arrangements are actually available before promising them.' },
    ],
    sources: [engineeringCouncil('Introduction and principles 2–4'), nspe('I.1–4 and II.1–3'), ohio('Rules 4733-35-01 and 4733-35-03')],
  },
  {
    id: 'declare-and-manage-conflicts',
    title: 'Disclose and manage a conflict',
    summary: 'Identify an interest that could distort a decision and protect the independence of the review.',
    outcome: 'Write a disclosure and choose a proportionate control that gives an independent person genuine decision authority.',
    minutes: 14,
    prerequisites: ['duties-and-authority'],
    intuition: 'A parent judges a school baking contest, and one of the cakes is their child’s. They may try hard to be fair. Most people would still want someone else to score that cake.\n\nTwo suppliers can provide the ferry landing equipment. One offers faster installation. Your sibling would earn a sales commission if that supplier wins, and you wrote the draft comparison. The schedule benefit is real, and the public buyer still needs an independently defensible comparison.',
    figureAfter: 'Move the affected judgement',
    conceptFigures: {
      'Identify the interest and the decision it can affect': 'three-kinds-of-conflict',
      'Disclose early enough for someone else to act': 'in-time-to-act',
    },
    concepts: [
      {
        title: 'Identify the interest and the decision it can affect',
        text: 'A conflict of interest arises when a secondary interest can influence professional judgement.\n\nAn actual conflict exists in the current decision, such as scoring a bid linked to household income. A potential conflict could arise later, such as an agreed interview with a company whose future renewal you may review. An apparent conflict is one a reasonable observer could see from the circumstances, even if further facts show no financial interest.',
      },
      {
        title: 'Disclose early enough for someone else to act',
        text: 'Tell the designated decision owner or procurement lead, the person running the purchase, what the interest is, how it relates to the work and which steps you have already taken. Keep private details proportionate to the decision.\n\nCheck the adopted rule and applicable law before continuing. For example, Ohio rule 4733-35-05 includes disclosure requirements for covered engineers and surveyors and restrictions on certain supplier considerations. Disclosure gives an authority information to act on. Separate controls may still be required.',
      },
      {
        title: 'Move the affected judgement',
        text: 'Recusal means stepping away from an affected part of the decision. Independent scoring, a role change or full recusal may be appropriate depending on the influence and governing rules. Check upstream influence too. A replacement scorer inherits any skewed criteria or exclusions. Retain a reviewable record of what was disclosed, which decisions moved and who accepted the controls.',
      },
    ],
    examples: [{
      title: 'Keep the delivery benefit in a fair comparison',
      text: 'Tell the procurement lead before the bids are scored that a family member stands to earn a commission and that you drafted the criteria. Ask another engineer with no competing interest to recheck the criteria and score both bids from the original submissions. Keep the expedited delivery evidence available to both reviewers. Assign supplier discussions and award authority to unconflicted staff, and record that change in the procurement file. If your specialist input is essential, the lead can define a narrow, documented factual role where the governing rules permit it.',
    }],
    lab: 'conflict-control',
    labPrompt: 'Let the independent person take over at the award and count the influenced steps. Then have them redo the earlier steps. Last, let them start at the criteria.',
    labModelNote: 'The lab assumes that the interest affects every step its holder does. In a real case you would check how much each step was influenced.',
    questions: [
      { prompt: 'After you disclose an interest, the buyer asks you to write a shortlist alone and lets someone else sign it. What should change?', answer: 'Shortlisting determines who can win. Give an independent reviewer access to all eligible submissions and transfer the shortlist and scoring decisions. Review criteria you already drafted for skew, and document the changed authority.' },
      { prompt: 'A reviewer is considering a future job with a supplier and has no offer. What makes a disclosure useful now?', answer: 'The current review could influence a future personal opportunity. Describe the contact and the scope of the current decision before scores are set. Let the designated authority decide whether oversight or a role change can address it.' },
    ],
    takeaways: 'Record the interest, affected decision and existing influence. Name the person who will take over each affected judgement.',
    sources: [engineeringCouncil('Principles 1 and 4'), nspe('II.4–5 and III.5'), ohio('Rules 4733-35-01 and 4733-35-05')],
  },
];
