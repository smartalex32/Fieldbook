import { sources } from './sources.js';

export const writingLessons = [
  {
    id: 'writing-for-a-decision',
    title: 'Who will use this note?',
    summary: 'Name the reader and the decision your explanation needs to support.',
    intro: true,
    minutes: 5,
    intuition: 'You are going away and leave two notes. One is for the neighbour who waters the plants. The other is for the friend who will mend the tap. It is the same house, and the two people need different things from you.',
    conceptFigures: {
      'Two readers see the same blank': 'gap-on-the-screen',
      'Start with what the reader must do': 'one-note-two-actions',
      'Give readers a shared meaning': 'live-or-recovered',
    },
    concepts: [
      {
        title: 'Two readers see the same blank',
        text: 'At the fictional Parkline soil-monitoring station, a sensor records readings and a gateway, the device that forwards them, sends them over a network link to a service, a program running on a remote server. The service shows received readings on a dashboard.\n\nAfter the link returns from an outage, the screen starts filling with new readings, but gaps remain for the outage. The operator needs to know whether the earlier readings are available for the daily summary. The service engineer needs to know which part of the system to investigate.',
      },
      {
        title: 'Start with what the reader must do',
        text: 'The primary audience is the group whose next action this message is written to support. An operator may already know how to find a time window on the dashboard. An engineer may know how to compare reading IDs, the unique labels attached to readings, between records. Before drafting, name the action and list what this reader knows, what is missing and what could go wrong if they misunderstand.',
      },
      {
        title: 'Give readers a shared meaning',
        text: 'A dashboard acknowledgement is a recorded confirmation that the dashboard service received a particular reading ID. A live reading was recorded after the link returned. A recovered reading was recorded during the outage and arrived later.\n\nThose words give both readers a way to discuss a gap even when they need different instructions. A short note can lead with the action and a longer record can supply the details the engineer needs to check it.',
      },
    ],
    questions: [],
    sources: [sources.audience, sources.workshop],
  },
  {
    id: 'audience-and-explanations',
    title: 'Explain the same system to two readers',
    summary: 'Revise one explanation for an operator and a service engineer while preserving its technical meaning.',
    minutes: 12,
    prerequisites: ['writing-for-a-decision'],
    markdown: true,
    outcome: 'Write a lead and a follow-up that let the intended reader act on a dashboard gap.',
    intuition: 'A road sign has a second or two to do its work. It says “turn left”, and it does not begin with the history of the road. A useful note gives the reader their turn first as well.\n\nAn operator sees a new live reading and assumes the missing hour is available. A service engineer receives the same message and checks the link when the useful clue is a group of missing IDs.',
    figureAfter: 'Revise for meaning before shortening',
    conceptFigures: {
      'Make a contract with the reader': 'first-line-first',
      'Give the actor and the event stable names': 'who-sent-what',
    },
    concepts: [
      {
        title: 'Make a contract with the reader',
        text: 'Name what the reader knows, what they need to decide and what this document covers. That boundary is the **scope**. For the operator, cover whether to use the outage window in a summary.\n\nFor the engineer, cover where to compare the IDs for that window. Lead with the consequence or first action. Put context next, then details the reader can look up. A heading such as “Check the outage window” lets a reader find the task again.',
      },
      {
        title: 'Give the actor and the event stable names',
        text: '“They were sent after it came back” requires a reader to guess which part returned and who sent which readings. With **active voice**, the actor is the subject, as in “The gateway sent the recorded IDs after the link returned.” Use that form when responsibility determines the next step. When the actor is unknown or matters little, a sentence such as “Two readings were missing from the dashboard” can keep attention on the observation.\n\nDefine abbreviations before using them and repeat a system name when a pronoun could point to several things.',
      },
      {
        title: 'Revise for meaning before shortening',
        text: 'Draft the explanation against a particular event, then compare it to the underlying record. On a second pass, read the lead and headings alone. Each paragraph should do one job and name it in its lead. Use numbered lists when leaving out or reordering a step changes the outcome, and bullets for facts readers can check in any order.\n\nReplace idioms such as “back in business” with the exact state the reader needs. A shorter sentence still needs the conditions that make it true.',
      },
    ],
    examples: [{
      title: 'One gap, two actions',
      context: `**Shared facts.** Live readings appear after reconnection. IDs 41 and 42 belong to the outage window and their dashboard acknowledgements are absent from the record.`,
      comparison: [
        { title: 'Original', text: `“Ingest is back in business. It synced, but two of them may need checking.”` },
        { title: 'Revisions for two readers', text: `**Operator.** “Leave the outage window out of the daily summary for now. The dashboard shows new readings, and the record still lacks confirmation for outage readings 41 and 42. Ask station support to check those IDs before including that window.”

**Service engineer.** “Compare gateway records and dashboard acknowledgements for outage IDs 41 and 42. The dashboard shows live readings after reconnection, and neither outage ID has a recorded acknowledgement. Report the first point in the path where each ID is missing.”` },
      ],
      text: `The operator version puts the decision first. The engineer version identifies the two records to compare. Both preserve the same observation and leave the cause open.`,
    }],
    lab: 'reader-stops-here',
    labPrompt: 'The action is on line 4 and the reader gives the note 15 s. Move the action up until they reach it. Then put it on line 1 and see how little time is enough.',
    labModelNote: 'The word counts and the reading speed are examples. The model says nothing about whether the words are understood.',
    questions: [
      {
        prompt: 'The operator asks whether to include a window containing ID 52. The link is back, but the acknowledgement log has no entry for 52. Write a one-sentence lead.',
        answer: '“Leave the window containing ID 52 out of the summary until station support confirms that reading.” This names the action, scope and condition. The missing log entry is evidence of missing confirmation.',
      },
      {
        prompt: 'Revise “They got it after it came back” for a service engineer. The dashboard acknowledged reading 52 after the link returned.',
        answer: '“The dashboard acknowledged reading 52 after the link returned.” The revision names the receiver, the event and what returned. It allows the engineer to look up the correct ID in the acknowledgement log.',
      },
    ],
    sources: [sources.googleOne, sources.audience, sources.editing],
  },
  {
    id: 'constructive-review',
    title: 'Write a comment the author can act on',
    summary: 'Locate a document problem, explain its consequence and ask for a specific revision.',
    minutes: 11,
    prerequisites: ['audience-and-explanations'],
    markdown: true,
    intuition: 'A friend tastes your soup and says, “It is not good.” Another says, “It needs salt.” Only one of them has helped you make better soup.',
    figureAfter: 'Anchor the comment in something observable',
    conceptFigures: {
      'Make the review decision explicit': 'three-kinds-of-comment',
      'Resolve the issue where future readers can see it': 'reason-stays-with-the-page',
    },
    concepts: [
      {
        title: 'Anchor the comment in something observable',
        text: 'Quote the phrase or identify the section. Explain what a reader could infer and why it matters to their task. An author can respond to “the summary says every reading returned, and there is no acknowledgement for ID 42”. A judgement about how careful the author was gives them no document change to make.',
      },
      {
        title: 'Make the review decision explicit',
        text: 'A **blocking comment** identifies a defect that should be resolved before the document supports its intended action. A **suggestion** identifies an optional improvement. A **question** asks for information a reviewer needs to reach a judgement.\n\nA missing condition in a requirement can block a handoff because two test teams could exercise different behaviour. A shorter heading might help scanning while the document is already usable. If a question exposes a decision-critical gap, explain what would resolve it.',
      },
      {
        title: 'Resolve the issue where future readers can see it',
        text: 'Suggest a concrete change when you can. For disputed wording, name the shared criterion and invite the author to propose a different repair. Compare the revised text to the evidence. Record the reason or a link to it in the artefact, so a new reader can reconstruct the decision without finding the review conversation.\n\nCredit a source when you carry its reasoning forward, even when you paraphrase it in your own words.',
      },
    ],
    examples: [{
      title: 'Review the daily summary note',
      context: `The note says “The station restored all data.” The operator will use it to decide whether to include the outage window.`,
      comparison: [
        { title: 'Original comment', text: `“This is misleading. Fix it.”` },
        { title: 'Revised comment', text: `“Blocking for the daily summary. ‘Restored all data’ would lead operators to include the outage window, but the dashboard log has no acknowledgement for ID 42. Please name the outage window and say that ID 42 is still unconfirmed, or link the evidence that confirms it.”` },
      ],
      text: `If the author finds an acknowledgement in a separate record, the resolution is to link that record and identify its scope in the note. If they cannot find it, revise the note to reflect the missing confirmation. Either path leaves evidence the next reader can inspect.`,
    }],
    questions: [
      {
        prompt: 'The report says “verified quickly”. The report is used to sign off a 20 s requirement, and the table says 22 s. Write one review comment.',
        answer: '“Blocking for sign-off. ‘Verified quickly’ leaves the deadline verdict unclear. The table shows 22 s for a 20 s limit. Please say what the 22 s measures and explain whether that evidence supports sign-off.” The comment explains the consequence and gives the author a concrete repair.',
      },
      {
        prompt: 'A reviewer wants to shorten the heading “Recorded evidence for the outage window”. Its scope is already clear. How should they communicate this?',
        answer: '“Suggestion. ‘Outage-window evidence’ would make this heading easier to scan.” The text remains usable, so the edit is optional.',
      },
    ],
    sources: [sources.review, sources.editing, sources.workshop],
  },
];
