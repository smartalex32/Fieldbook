import { uxId } from './lesson.js';

function question(id, lesson, prompt, choices, correct, explanation) {
  return { id, lessonId: uxId(lesson), prompt, choices, correct, explanation };
}

function review(id, title, questions) {
  return { id: uxId(id), title, questions };
}

export const reviews = {
  humanFactors: review('human-factors-review', 'Review human factors', [
    question('age', 'perception-gestalt-attention', 'An interrupted operator needs to resume the handoff without remembering which station was selected. Which panel reduces attention and recall demands?',
      ['A changing tint on the entire page', 'Station name adjacent to age, with a persistent exception label', 'Details in a separate legend'], 1,
      'The grouping identifies which station the age belongs to, and the exception can be recognised after an interruption.'),
    question('recall', 'working-memory-cognitive-load', 'Why does a working-memory estimate fail to specify menu length?',
      ['A visible menu can support recognition and grouping', 'Memory has no effect on interfaces', 'All menu users read at the same speed'], 0,
      'The recall conditions and the menu recognition task differ.'),
  ]),
  research: review('research-review', 'Review research and navigation', [
    question('trace', 'user-research-task-analysis', 'Research finds that operators leave the station view to recover timestamps. Which evidence sequence should guide a navigation change and acceptance?',
      ['Colour palette → opinion → rollout', 'Observation → user need → criterion → versioned evidence → decision', 'Mock-up → sign-off → assumed need'], 1,
      'The chain preserves the source of the need and shows what evidence was used to reach a decision.'),
    question('path', 'information-architecture-nav', 'How do you learn whether “History” directs operators to station observations?',
      ['Require the word History in the task prompt', 'Count the menu items', 'Give a neutral retrieval task and observe first choice and backtracking'], 2,
      'A neutral prompt lets the current labelling compete without leading the participant.'),
  ]),
  interaction: review('interaction-review', 'Review interaction and recovery', [
    question('geometry', 'interaction-fitts-hick-laws', 'Which geometry gives the larger Fitts index using the same input device?',
      ['200 px travel to a 20 px target', '200 px travel to a 40 px target', '100 px travel to a 40 px target'], 0,
      'The largest distance-to-width ratio is 10, with index log₂(11).'),
    question('retry', 'form-errors-and-feedback', 'The form moves to a narrow touch layout and the response to a save is lost. How should the reflowed handoff handle the draft?',
      ['Clear the form and assume the save failed', 'Keep the draft and recover using the same submission identifier', 'Start a new submission automatically with a different identifier'], 1,
      'The original form data and identifier support a safe retry or lookup if the server already saved it.'),
  ]),
  delivery: review('delivery-review', 'Review component delivery and accessibility', [
    question('token', 'design-systems-tokens', 'Which design-system change needs regression checks in both themes?',
      ['Updating a role used by station badges', 'Correcting an unrelated meeting title', 'Reordering interview notes'], 0,
      'A shared role affects each badge consuming it across theme modes and states.'),
    question('near-threshold', 'accessibility-wcag-audit', 'An opaque normal-text pair measures 4.478:1. What is the AA 1.4.3 result if no exception applies?',
      ['Pass because it rounds to 4.5', 'Below the required 4.5:1', 'Undefined because only black and white are valid'], 1,
      'Compare the unrounded contrast with the applicable threshold.'),
  ]),
  visualisation: review('visualisation-review', 'Review scientific display choices', [
    question('missing', 'scientific-viz-marks-channels', 'A ten-minute outage interrupts a temperature series, while a model provides forecasts for the gap. What should the layer for measured observations show?',
      ['A line through the outage without annotation', 'A zero reading for each missing observation', 'The known readings and a labelled gap'], 2,
      'A gap depicts unobserved times without implying a measured value or trend.'),
    question('forecast', 'uncertainty-visualization', 'What does a central 90% prediction interval at 10 minutes represent under the model?',
      ['Coverage of a future observation at that horizon', 'A guarantee for the entire future path', 'The confidence interval of the forecast mean'], 0,
      'One-horizon prediction coverage has the future observation as its target.'),
  ]),
  operations: review('operations-review', 'Review live monitoring and alarm decisions', [
    question('lag', 'multimonitor-operator-consoles', 'The view refreshes while the sensor falls silent. To support situation awareness, which display helps distinguish a stale observation from a fresh screen render?',
      ['Latest render time alone', 'Observation time, age, status and refresh time labelled separately', 'The last sensor value shown without age'], 1,
      'Separate timestamps distinguish data availability and UI refresh.'),
    question('ledger', 'alert-prioritization-isa182', 'How should repeated notifications from one unresolved outage appear?',
      ['One actionable condition with a repeat count and accessible history', 'A new equally urgent alarm for every repeat', 'Remove all messages and mark it resolved'], 0,
      'A persistent single condition preserves the need for action and the event history.'),
  ]),
  evaluation: review('evaluation-review', 'Review evaluation evidence', [
    question('pilot', 'usability-testing-metrics', 'A walkthrough predicts that the role-specific labels help at handoff. The pilot then shows 2/4 timely successes in each group. Which claim follows from the pilot?',
      ['The prototypes are proven equivalent', 'The experimental fixture met the 45 s cutoff in two sessions per group', 'Neither group can use the prototype'], 1,
      'The observed count describes the fixture. Equivalence requires an appropriate design and precision.'),
    question('method', 'design-critique-and-iteration', 'Which method inspects a novice’s next action and expected feedback step by step?',
      ['A colour contrast measurement', 'A team preference poll', 'A cognitive walkthrough'], 2,
      'The walkthrough ties each predicted difficulty to a user goal and action sequence.'),
  ]),
};

export const capstone = {
  id: 'ux-opensky-capstone',
  title: 'OpenSky handoff redesign',
  description: 'Submit an evidence and design package for review. The scored questions check selected decisions.',
  task: `Act as the design lead for OpenSky’s shift handoff. The script is a civil atmospheric monitoring task. At 09:04 UTC the last North 07 observation was 09:01, East 04 reported at 09:02, and South 01 has no observation timestamp. The station freshness rule is strictly over 120 s stale. Use the synthetic research record OS-OBS-01 and make remaining assumptions explicit.

1. Produce a short contextual inquiry guide, task decomposition with a missing-data branch, and persona or job statement. Trace a need, criterion, design change and evidence to the acceptance owner.
2. Design a navigation path and a neutral tree-test prompt. Build a narrow and wide prototype covering station summary, detail and handoff, including invalid submission, successful save and stale data.
3. Specify semantic tokens, component states, keyboard and focus behaviour, and status announcements. Record a criterion-level accessibility audit of your implemented slice.
4. Add a coordinated map or station list and a trend with a visible measurement gap. Describe the forecast or uncertainty display, show the persistent alarm queue and explain the density trade-off.
5. Evaluate the complete handoff with predefined outcomes including timely unassisted success at 45 s. Compare alternatives, report evidence and limitations, and write a decision with remaining risks and a retest condition.`,
  criteria: [
    'Research artifacts distinguish observations from inferences and map the operator, supporting stakeholders and acceptance owner.',
    'The design preserves station, observation time in UTC, age, current/stale/unknown and a recoverable handoff across layouts.',
    'Boundary cases include 120 s, 121 s and missing time. Keyboard, focus, contrast and status-message findings identify tested states and conditions.',
    'Trend gaps, uncertainty semantics and alarm actions are interpretable, with acknowledgement separate from resolution.',
    'The decision cites versioned evidence, denominators, a trade-off and a retest trigger.',
  ],
  questions: [
    question('boundary', 'user-research-task-analysis', 'At 09:04 UTC East 04 last reported at 09:02 UTC. What should the status be?',
      ['Unknown', 'Stale', 'Current'], 2, 'Exactly 120 s is the inclusive current boundary in this exercise.'),
    question('colour', 'accessibility-wcag-audit', 'Which status badge is the better starting design?',
      ['A labelled stale badge with a distinct shape and verified contrast', 'A red dot whose meaning is only available by hue', 'A flashing icon with no name'], 0,
      'Use redundant cues and measure contrast for the actual visual roles.'),
    question('acceptance', 'usability-testing-metrics', 'The stale label passes its boundary tests but operators often save the wrong station. What is the evidence?',
      ['All use has been validated', 'The label is verified, and the operator task needs investigation before a broader acceptance decision', 'The acceptance owner should discard the boundary evidence'], 1,
      'Verification of a criterion and validation of the intended workflow provide different evidence.'),
    question('gaps', 'scientific-viz-marks-channels', 'The report needs an explicit forecast during the sensor outage. What should the trend show?',
      ['A continuous measured line through the outage', 'A gap in observations and a separately labelled forecast with uncertainty', 'A zero for each missing reading followed by the forecast mean'], 1,
      'The two layers answer different questions. Leave missing observations visible as a gap and label model predictions.'),
    question('acknowledgement', 'alert-prioritization-isa182', 'North 07 still matters to the imminent handoff. What follows after acknowledgement but before new observations arrive?',
      ['Keep one active entry with its action and deadline', 'Mark the feed Current and remove its entry', 'Raise every repeated outage message as a new High alarm'], 0,
      'Acknowledgement records operator awareness while recovery still needs evidence.'),

  ],
};
