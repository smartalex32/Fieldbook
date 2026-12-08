import { lesson } from './lesson.js';

export const humanFactors = [
  lesson('perception-gestalt-attention', 'Perception, Gestalt grouping and attention',
    'Organise a status display so operators can find a change and associate it with the right station.', {
      outcome: 'Redesign a status list using proximity, similarity and a redundant cue.',
      refs: ['UX-01', 'UX-02', 'UX-11', 'UX-30'],
      intuition: 'OpenSky is a synthetic civil atmospheric monitoring workspace. At shift handoff, an operator must find the station whose data stopped arriving while reading a teammate’s note.',
      illustration: true, figureAfter: 'Search depends on the distractors',
      concepts: [
        ['Grouping changes what belongs together', 'Put each station’s age next to its name. Readers naturally see nearby items as a group, so they can tell which age goes with which station.\n\nPerception turns visual input into objects and relationships. Gestalt grouping describes tendencies such as proximity (nearby marks appear related), similarity (similar marks group together), common region (a boundary groups its contents) and continuity (aligned marks appear to extend a path). In a status list, the distance between a station name and its age should be smaller than the gap to the next station. If whitespace implies a different assignment from the grid, the interface asks readers to resolve the conflict.'],
        ['Search depends on the distractors', 'A unique mark can stand out quickly when it differs on one strong feature. Finding a triangle of a particular colour among triangles of several colours and circles of that same colour is a conjunction search. It can require checking both features. Set aside a distinct shape and a short word such as “Stale” for exceptions. Size, crowding, colour vision and the competing task all affect what users find.'],
        ['Attention is selective', 'A visible change can go unnoticed when attention is occupied. Experiments on inattentional blindness demonstrate this under specified tasks. They do not supply OpenSky’s miss rate. Keep the exception next to the station and preserve it across refreshes. Test detection during interrupted triage as well as on a quiet screen.'],
      ],
      practice: [['All station ages are in a separate legend across the dashboard. How would you make the relationship easier to read?', 'Place each age beside its station name, align the ages for comparison and label stale entries. Confirm that grouping still reads at narrow widths and that meaning survives loss of colour.']],
      check: ['What change gives the best starting point for detecting a stale station?', ['Make every tile pulse on refresh', 'Pair its age with its station and mark stale status with a word and shape', 'Remove ages and rely on red and green'], 1, 'Proximity establishes the association and redundant cues support detection without requiring colour discrimination.'],
    }),
  lesson('working-memory-cognitive-load', 'Working memory, mental models and feedback',
    'Reduce what operators have to remember and make system behaviour easier to predict.', {
      after: ['perception-gestalt-attention'], outcome: 'Replace a recall-heavy station handoff with visible context and explicit feedback.',
      refs: ['UX-01', 'UX-02', 'UX-09', 'UX-13'],
      concepts: [
        ['Keep task context visible', 'Working memory holds and manipulates information for a current task. A chunk is a meaningful unit grouped using prior knowledge. Cowan’s review reports a central limit of roughly four chunks under conditions that constrain rehearsal and regrouping. A visible menu supports recognition, so recall findings do not set its length. Comparing timestamps is inherent to freshness triage. Memorising station IDs because a chooser hides the current selection adds avoidable cognitive load.'],
        ['Make the interface model legible', 'A mental model is a person’s account of how the system behaves. An operator may expect refreshing the view to request a new observation. If the view only refetches cached data, label the action “Refresh view” and show the last observation time separately from the last sync time. An affordance is a possible action in relation to a user’s capabilities. A signifier indicates where or how to act, such as the visible label on a refresh button.'],
        ['Close the loop', 'A reader can get stuck before or after an action. They may be unsure which control refreshes a station, or unsure whether Refresh has found a new reading.\n\nThe gulf of execution is the gap between a goal and knowing what action to take. The gulf of evaluation is the gap between system state and understanding the result. A visible action narrows the first. Feedback such as “View refreshed at 09:04 UTC · last observation 08:58 UTC” narrows the second. Preserve selected station and time range across the refresh so the user can resume after interruption.'],
      ],
      practice: [
        ['At 09:04 UTC, an operator says, “I refreshed North 07 three times but it is still 08:58.” What could the display say to clarify its state?', '“View updated 09:04 UTC. Latest station observation 08:58 UTC. Data stale.” Provide an applicable next step if the station remains stale.'],
        ['At 09:04 UTC, an operator says, “I refreshed North 07 three times but it is still 08:58.” What expectation about refresh does the complaint suggest?', 'The operator likely expects a refresh to cause a new station observation. Clarify that it updates the view with the observations the station has already reported.'],
      ],
      check: ['Which change shifts work from recall to recognition?', ['Train users to memorise more IDs', 'Clear station selection after refresh', 'Keep the station label and current selection visible while choosing the next action'], 2, 'Visible context lets the operator recognise the correct station and recover after an interruption.'],
    }),
  lesson('hcd-iso9241-myths', 'Human-centred design and evidence',
    'Learn what people need, try a design with them, and decide what the evidence can support.', {
      after: ['working-memory-cognitive-load'], outcome: 'Plan a feedback cycle with users, design revisions and explicit evidence limits.',
      refs: ['UX-03', 'UX-25', 'UX-13', 'UX-17', 'UX-29'],
      illustration: true,
      concepts: [
        ['Work follows evidence in both directions', 'ISO 9241-210 describes human-centred design for interactive systems. Establish context of use (people, goals, tasks and environments), specify user requirements, produce design solutions, and evaluate against requirements. Iterate as findings change your understanding. Include users throughout and involve complementary disciplines. For OpenSky, include day and night operators, a maintainer, an atmospheric scientist, the service owner and participants who use keyboard or assistive technology.'],
        ['Distinguish evidence, guidance and obligation', 'A controlled study estimates an effect under its protocol. A heuristic is a prompt for inspection. A design convention, such as consistent placement of navigation, supplies a starting hypothesis. A standard criterion can be checked under its defined conditions. Keep a decision record linking a claim to its evidence, scope, assumptions and an observation that would change the decision.'],
        ['Replace fixed rules with testable questions', 'Memory experiments do not prescribe seven menu entries. A three-click limit ignores where people take wrong turns or lose confidence. Under a simplified discovery model with independent participants and constant discovery probability p for an issue, five sessions detect it with probability 1 − (1 − p)⁵. At p = 0.31 this is about 84%, and at p = 0.05 it is about 23%. Neither case plans a benchmark or guarantees coverage of rarer tasks.'],
      ],
      practice: [['A stakeholder requests one screen because “three clicks causes abandonment.” What do you propose?', 'Observe where operators hesitate or backtrack, then compare paths using neutral tasks. Capture directness, errors and recovery. Keep the shortest path that communicates location and preserves context for these users.']],
      check: ['A formative session reveals that shift leads confuse sync time and observation time. What is the next step?', ['Revise the requirements and candidate labels, then evaluate again', 'Treat the first prototype as the baseline forever', 'Calculate market-wide prevalence from the single session'], 0, 'An observed failure can refine both the design and the understanding of the task.'],
    }),
];

export const research = [
  lesson('user-research-task-analysis', 'Research, task analysis and requirements',
    'Convert observations about shift handoff into a traceable need and candidate acceptance evidence.', {
      after: ['hcd-iso9241-myths'], outcome: 'Produce an evidence-to-acceptance chain using a task and its cues.',
      minutes: 25, refs: ['UX-02', 'UX-03', 'UX-11', 'UX-12', 'UX-25'],
      illustration: true, figureAfter: 'Two views of the task',
      concepts: [
        ['Observe before prescribing', 'Use a semi-structured interview to ask for the last concrete incident, then probe steps, exceptions and motivations. In contextual inquiry, observe work in context and ask the participant to explain a cue at a safe pause. Recruit across role, shift and equipment, obtain consent, minimise captured data and mark utterances, observations and interpretations separately. A synthetic observation OS-OBS-01 records an operator checking a station’s timestamp in another window before filing a stale-feed note. “They need a larger monitor” is an interpretation to test.'],
        ['Two views of the task', 'Hierarchical task analysis breaks a goal into smaller tasks and says when and in what order to do them. For triage: locate station, compare observation age with the freshness rule, then record a handoff or continue monitoring. If observation time is missing, record unknown and investigate. Cognitive task analysis elicits judgement cues, possible explanations and exceptions. Ask what distinguished stale telemetry from calm weather and what would overturn the initial assessment.'],
        ['Represent motivations and the cross-channel journey', 'A research persona summarises evidenced behaviours and constraints, such as an interrupted shift operator who switches between an overview and the log. A jobs-to-be-done statement captures progress in context: “When a station appears calm during handoff, determine whether its feed is current so I can pass on a trustworthy status.” A journey maps phases, channels, pain points and evidence: alert → inspect station → consult log → hand off. Keep unsupported assumptions tagged for research.'],
        ['Trace need to evidence and decision', 'The operator is a user. A scientist, maintainer and acceptance owner can also be stakeholders. For this course, OS-NEED-01 records the need to distinguish stale readings from current ones. Candidate OS-UX-01 displays a station ID, observation time in UTC and “Stale” if age is strictly over 120 s, with “Unknown” for missing age. OS-UX-02 asks representative operators to identify the stale station and submit a correct handoff within 45 s without assistance in the scripted scenario. Verification checks the behaviour; validation examines fitness in intended use. The acceptance owner makes the decision using agreed criteria and evidence. The [Requirements Engineering trace](#course/requirements-engineering/req-bidirectional-traceability-rtm) maps OS-UX-01 to SYS-01 and OS-UX-02 to the operator validation case V-01. Both IDs are local to OpenSky.'],
      ],
      practice: [
        ['At 09:04 UTC North 07 last reported at 09:01 UTC. The freshness rule allows a maximum age of 120 s. How would you test the exact freshness boundary?', 'Set the observation time to 09:02 UTC, exactly 120 s in the past, and expect Current. Compare the older 180 s reading, which is Stale. Missing time should produce Unknown.'],
        ['At 09:04 UTC North 07 last reported at 09:01 UTC. The freshness rule allows a maximum age of 120 s. What task could you give a participant to check how they use the freshness information?', '“Leave the next shift a station status they can trust.” Record station, time, classification, and whether the participant needed help.'],
      ],
      check: ['Which item supplies evidence of validation for the handoff task?', ['An automated assertion of the stale label', 'A stakeholder signing an approval form alone', 'Representative operators completing the scripted handoff with the expected outcome'], 2, 'Task performance supplies evidence of fitness for use. Verification checks the specified label, and acceptance is a decision.'],
    }),
  lesson('information-architecture-nav', 'Information architecture, navigation and flows',
    'Choose labels and paths that help a new operator find the right tool.', {
      after: ['user-research-task-analysis'], outcome: 'Propose an information architecture and a task-based tree test.',
      refs: ['UX-01', 'UX-09', 'UX-11', 'UX-12', 'UX-29'],
      lab: 'navigation', labPrompt: 'Try both menu trees. Find the last report time for North 07 and compare your first choice and number of selections.',
      labModelNote: 'The two trees contain the same destinations. Your path is a single exploration, and repeat attempts introduce learning.',
      concepts: [
        ['Organisation and information scent', 'If a reader wants the time of a station’s last update, the links should suggest where to look. A label such as “Station history” gives a clearer clue than a team’s internal tool name.\n\nInformation architecture describes how content is organised, labelled and found. Information scent is the evidence a label or context gives about what lies ahead. “Station history” suggests more than “Assets” when a task is to find a past observation. Use local navigation for related station tasks, global navigation for work areas, and breadcrumbs where they reveal a real hierarchy. Search complements meaningful labels and paths.'],
        ['Discover groupings, then test retrieval', 'An open card sort lets participants group content and name groups. A closed sort offers candidate categories and records disagreement. Use disagreements to identify ambiguous items and role differences. A tree test gives a neutral task against a text-only hierarchy and logs first choice, final destination, backtracking and direct success. Test with fresh participants or counterbalance exposure to avoid teaching the answer.'],
        ['Model the path and exceptions', 'A user flow describes actions, decisions and system responses. For OpenSky: choose Stations → find North 07 → inspect freshness → open Handoff if stale → submit. If the station is missing or time unavailable, surface an explicit recovery branch. Progressive disclosure surfaces core actions and reveals less common detail on demand. Keep station and status visible even when metadata is collapsed.'],
      ],
      practice: [['Six of eight users first choose “History” to find a station’s last update. What would you do with that observation?', 'Inspect which meaning of “History” participants expected. Try a clearer station-specific label or cross-link where it matches the user’s goal. Repeat the tree test with neutral wording and fresh users before attributing any improvement to the change.']],
      check: ['Which method isolates whether a label leads people to the expected destination?', ['Open card sort alone', 'Tree test with a neutral task', 'A contrast audit'], 1, 'The tree test evaluates retrieval in an explicit hierarchy while controlling for styling.'],
    }),
  lesson('visual-hierarchy-color-type', 'Visual hierarchy, type, grids and colour',
    'Give the main task precedence using measurable type, alignment and accessible contrast.', {
      after: ['perception-gestalt-attention', 'information-architecture-nav'], outcome: 'Produce a station card where exception, evidence and metadata have distinct roles.',
      refs: ['UX-01', 'UX-04', 'UX-06', 'UX-11'],
      lab: 'hierarchy', labPrompt: 'Compare equal-weight and task-first cards. Locate the stale status and its supporting timestamp in each.',
      labModelNote: 'Both cards use identical data. The variants change hierarchy, spacing and alignment together, so the comparison cannot isolate any one effect.',
      concepts: [
        ['Type gives the eye an order', 'Visual hierarchy is what stands out first, second and later in a display. Give the station and exception priority, put the observation and UTC label directly below, and make provenance available as secondary text. Choose a small number of text roles. Give longer sentences line height and width that support scanning. Use tabular numbers where comparable timestamps or measurements should line up. Check actual truncation with long names and translated copy.'],
        ['Use grids to make comparisons cheaper', 'A grid establishes shared alignment and spacing. Align like values and units, give more space between groups than within them, and preserve the reading order when columns stack. Large type or coloured chips can communicate priority, but excessive emphasis makes every item compete. Pair unfamiliar icons with labels, and keep functional icons distinguishable from decorations.'],
        ['Use colour for meaning with a second cue', 'Treat contrast as a testable property of a foreground/background pair. At WCAG 2.2 AA, normal text needs at least 4.5:1 and large text at least 3:1 subject to applicable exceptions. Keep state words or shapes available alongside hue. Perceptual spaces such as OKLCH describe colour via lightness, chroma and hue and can assist palette design. Rendered sRGB contrast still needs checking after gamut mapping.'],
      ],
      practice: [['A panel uses bold titles, bold metadata, three icon colours and a coloured timestamp. How would you revise it?', 'Set one dominant exception label, put the matching station and observation age on a shared grid, keep units and UTC explicit and reduce the emphasis of metadata. Add text to the status icon and check the actual foreground and background pairs in each theme.']],
      check: ['Which change best supports comparison across station cards?', ['Vary the position of observations to suit each card', 'Make all text the same size and weight', 'Align timestamps in a consistent place and keep UTC visible'], 2, 'Stable alignment reduces visual search and a shared time reference avoids false comparisons.'],
    }),
];
