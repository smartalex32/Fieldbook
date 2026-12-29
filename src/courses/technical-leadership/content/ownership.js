import { pilotRequirement, roleCard } from './case.js';
import { sources } from './sources.js';

export const ownershipLessons = [
  {
    id: 'who-keeps-the-decision',
    title: 'Who keeps the decision?',
    summary: 'Follow a museum records upgrade and see why it needs a technical owner even when several teams deliver it.',
    outcome: 'Explain what a technical lead owns in a shared engineering decision.',
    minutes: 5,
    intro: true,
    intuition: 'Four friends cook a meal together. Each dish is good, but they all come out at different times and nobody bought bread. Every cook did their part. Nobody looked after the meal.',
    figureAfter: 'A change that crosses a team boundary',
    conceptFigures: {
      'Keep the engineering question with an owner': 'the-unasked-question',
      'Carry a decision through to evidence': 'old-evidence-new-build',
    },
    concepts: [
      {
        title: 'A change that crosses a team boundary',
        text: 'In the fictional Alder Museum, a gallery recorder collects humidity readings. Collections Data maintains an older archive, and Gallery Operations uses a new dashboard to see when readings arrive. After a network outage, waiting records should reach both places. The integration team proposes a change to how the records are sent. Each group can do its own work well and still end up with an archive that misses records.',
      },
      {
        title: 'Keep the engineering question with an owner',
        text: 'Technical ownership means being answerable for an engineering outcome and keeping the decisions that affect it current. Mara, the technical lead, sees that a quick replay means little if the archive loses records.\n\nShe brings both teams into the decision, checks what their tests cover and records the condition under which the museum can proceed. Decision rights say who may make or approve a particular choice. At Alder the lead, archive steward and operations lead each have a different approval.',
      },
      {
        title: 'Carry a decision through to evidence',
        text: 'Mara’s colleague Leena manages the integration staff and confirms who is available. An engineer can lead a design without managing anyone. A manager may also hold a technical role when their organisation assigns it.\n\nWhen a new importer build changes how replay behaves, somebody must compare the new evidence with the old decision. At Alder that follow-through belongs to Mara, even if a colleague runs the test.',
      },
    ],
    questions: [],
    sources: [sources.ownership, sources.judgement],
  },
  {
    id: 'map-decision-rights',
    title: 'Map decision rights and ownership',
    summary: 'Use the Alder pilot charter to assign the design decision, interface approval, operating permission and engineering work.',
    outcome: 'Write a role card that routes a proposed change to every authority it needs.',
    minutes: 11,
    markdown: true,
    prerequisites: ['who-keeps-the-decision'],
    intuition: 'You want to take down a wall in a rented flat. The builder can do it, the engineer can say whether the ceiling will hold, and the owner can say yes or no. Asking only one of them can end badly.\n\nA gallery operator asks Sol to turn on the new pipeline, the chain of software that carries readings to the archive and dashboard. Sol can deploy the code. Who can authorise the change, and who responds if its effects cross the archive boundary?',
    figureAfter: 'Name the type of participation',
    conceptFigures: {
      'Alder pilot charter': 'three-keys',
      'Route a choice beyond the charter': 'sent-and-accepted',
    },
    concepts: [
      {
        title: 'Alder pilot charter',
        text: 'A charter records the scope and authority people have agreed to. Alder has authorised engineering preparation for a one-gallery pilot, a limited live trial. Every approval below has its own scope.' + '\n\n' + roleCard.map(role => '- ' + role).join('\n'),
      },
      {
        title: 'Name the type of participation',
        text: 'A decision owner makes a named choice within their remit, the area they are authorised to decide, and keeps the rationale and follow-up current. Reviewers challenge the reasoning or evidence. An approval allows a specified action or change to a shared obligation.\n\nAn implementer carries out the agreed work and reports results. Ivo may both review a proposal and approve an archive contract change. Give each required approver something specific to accept, and tell them what occurs if their approval is pending.',
      },
      {
        title: 'Route a choice beyond the charter',
        text: 'Escalation brings an unresolved decision to whoever has the remit to resolve it. Write the question, what the affected parties agree on, what is still open, and the decision needed by a stated checkpoint. If Mara plans to hand off her role, have the replacement explicitly accept the decision record, open findings and next review date. Sending the link starts the transfer. The record should show when the new owner accepts it.',
      },
    ],
    examples: [{
      title: 'A request for a second gallery',
      text: 'Mara documents the additional receiver and load, and asks Ruth whether to expand the one-gallery scope. Ivo checks the archive effects and approves any resulting contract change. Leena confirms staffing for the added work. Nadia determines the operating window and authorises activation once technical entry and the other applicable approvals are recorded. Sol can prepare a proposed test before scope approval, within the assigned bench work.',
    }],
    lab: 'route-a-change',
    labPrompt: 'Start with the change that only goes live. Tick “Changes a promised archive column” and see who joins. Then untick everything. Which work can Sol do without asking anyone?',
    labModelNote: 'The lab covers the five kinds of change in this charter. It shows who must agree and says nothing about whether they should.',
    questions: [
      { prompt: 'Sol discovers a different way to generate an archive export that changes a promised column. Whose approval is required for the contract change?', answer: 'Ivo approves changes to the accepted archive contract. Sol brings the proposed change and test evidence to Ivo. Mara updates the engineering decision if the chosen design changes, and Nadia retains authority over activation.' },
      { prompt: 'Mara asks Sol to implement an adapter while the only integration engineer is assigned to an outage. Who can confirm whether staff time can move?', answer: 'Leena confirms availability and resolves the staffing conflict. Mara explains the engineering consequence of waiting and can propose a smaller test or a later decision. Sol should agree to an achievable checkpoint after capacity is confirmed.' },
    ],
    sources: [sources.ownership, sources.planning, sources.decision],
  },
  {
    id: 'frame-a-technical-decision',
    title: 'Frame a decision under uncertainty',
    summary: 'Compare feasible alternatives using a common test, and name the observation that would reopen the choice.',
    outcome: 'Draft a technical decision brief with a hard requirement, a preference and an evidence request.',
    minutes: 13,
    prerequisites: ['map-decision-rights'],
    intuition: 'When you buy a sofa, start with the width of the door. Colour is worth talking about only for sofas that fit through it.\n\nThe integration team wants to replace the recorder’s output format. The archive team worries about losing history. Start from what each gallery needs to work after an outage.',
    figureAfter: 'State the outcome before describing the options',
    conceptFigures: {
      'Compare like with like': 'three-designs',
      'Time-box uncertainty and leave a review trigger': 'one-room-first',
    },
    concepts: [
      {
        title: 'State the outcome before describing the options',
        text: `The pilot needs the same ${pilotRequirement.observations} queued records to appear once in ${pilotRequirement.receivers} within ${pilotRequirement.maximumMinutes} min of restored connectivity. Each record must preserve its identifier, timestamp, humidity value and unit. A mandatory condition is a limit an option must meet for this choice. A preference helps compare options that meet the conditions. Less upkeep is a preference here. Mara also requires a recorded rehearsal of restoring the previous configuration while retaining the queued readings.`,
      },
      {
        title: 'Compare like with like',
        text: 'Compare the current pipeline, a compatibility adapter that translates the new output, and a direct producer upgrade that sends the new format from the recorder. State which roles and receiver versions the test covers.\n\nA bench run can show whether two receivers accept a payload under a specified workload. An effort estimate can inform upkeep, and carries the uncertainty of its assumptions. Record missing evidence separately so nobody reads an empty cell as a pass or as a measured failure.',
      },
      {
        title: 'Time-box uncertainty and leave a review trigger',
        text: 'A reversible trial limits scope and defines how to restore prior behaviour. In this case the team can rehearse one gallery before committing to more. Record the question, choice, reasons, remaining uncertainty, owner and review trigger. A review trigger is an observable change that brings a choice back to its owner. Mara will reopen the design if the importer version changes or if an in-scope replay exceeds the time limit. A trigger starts a fresh check against the current evidence.',
      },
    ],
    examples: [{
      title: 'Decision brief before the first bench run',
      text: 'Mara asks which design should enter the one-gallery pilot. Both receivers must reconcile all 200 records by 15 min and the release combination needs a rollback rehearsal. The direct design could remove a translation layer. The adapter could keep the existing agreement with Collections Data. Sol will run both on the same input and versioned receivers and send the two reconciliations to Mara and Ivo before the operating window is requested. Until then, keep the current pipeline.',
    }],
    lab: 'clear-the-backlog',
    labPrompt: 'Start with the 200 readings that the pilot tests. Raise the readings waiting until the time passes 15 min. Then go back to 200 and find the slowest sending that still fits.',
    labModelNote: 'The queue shrinks by the readings sent each minute minus the readings that arrive each minute. These rates are examples and are not taken from the Alder runs.',
    questions: [
      { prompt: 'A direct build replays in 9 min and needs fewer support hours. The tests omit the older archive importer. What status belongs in the decision brief?', answer: 'Record the 9 min run and its tested receiver. Mark older importer integrity as unknown. Keep the direct design out of technical entry pending a matched replay on that importer. Mara can ask Sol for the missing test and Ivo to review it.' },
      { prompt: 'The pilot record names an importer version and a 15 min limit. A new importer version is scheduled with no observed slowdown. What event reopens the technical choice?', answer: 'The version change itself triggers review. The old tests still describe the old combination. Ask Sol to repeat the agreed replay and recovery checks on the new combination before carrying the prior recommendation forward.' },
    ],
    sources: [sources.decision, sources.judgement],
  },
];
