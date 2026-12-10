import { costSource, nasaSource, technicalPlanning } from './sources.js';

export const planningLessons = [
  {
    id: 'why-project-plans-change',
    title: 'What goes into a project plan?',
    summary: 'Meet the Birch pilot and follow an engineering promise from its purpose to its acceptance evidence.',
    outcome: 'Explain what a checkable pilot outcome contributes to a project plan.',
    intro: true,
    minutes: 10,
    figureAfter: 'Follow the evidence',
    concepts: [
      { title: 'Start with the decision', text: 'The operator of a cold room needs an exportable record of its temperature. The Birch team will fit a logger at one pilot site. Its site operator must decide whether to accept that installation. The sponsor owns the funding and scope decisions. The plan begins with the evidence the operator needs for site acceptance, including a complete day of records and a signed handoff.' },
      { title: 'Follow the evidence', text: 'Someone has to make the logger, prepare a fixture for checking it, and run an integrated trial, where the firmware, fixture and installed logger run together at the site. A fixture holds or presents the equipment in a repeatable configuration. Trial results give the team evidence about the installed system. The approval decision uses those results and the handoff record. Each link in that chain creates work that needs an owner and time.' },
      { title: 'Name the boundary early', text: 'The pilot adds a temperature record. Operators keep their existing alarms and manual procedures. This boundary gives the team a basis for estimating the work. A request for remote alarms, such as phone alerts, would change the promise and could bring new interfaces, tests and costs. You will build the plan for the agreed pilot and keep track of discoveries that might change it.' },
    ],
    questions: [],
    sources: [technicalPlanning, costSource('ch. 6, pp. 48–54', 48)],
  },
  {
    id: 'define-engineering-scope',
    title: 'Define engineering scope and acceptance',
    summary: 'Write a pilot boundary with testable acceptance criteria, owned deliverables and a decision authority.',
    outcome: 'Write and defend a scope boundary that a team can estimate and an operator can accept.',
    minutes: 14,
    prerequisites: ['why-project-plans-change'],
    illustration: false,
    concepts: [
      { title: 'Describe both product and project scope', text: 'Product scope describes what the delivered system will do. Project scope describes the authorised work needed to deliver it. For Birch, the logger records and exports readings. Preparing a reference check, documenting the installation and training operators belongs to project scope because the team would otherwise lack the means to accept and use the logger.' },
      { title: 'Give every condition an observation and an owner', text: 'An acceptance criterion is a condition that must be demonstrated for a deliverable to be accepted. Record the site, equipment version, measurement, limit and decision authority. Verification asks whether the specified conditions were demonstrated. Acceptance occurs when the authorised party approves the deliverable on that basis. The test lead signs the trial record and the site operator signs the handoff.' },
      { title: 'Track the interfaces and changes', text: 'An interface is a boundary across which teams exchange something, such as firmware and fixture connection details. Agree who owns each side, which version to use and what evidence confirms compatibility. Record an assumption as a claim to check, such as continued access to the cold room during the trial. If access changes, the project lead evaluates affected packages and obtains approval for any change to the authorised plan.' },
    ],
    examples: [{
      title: 'Make the Birch trial checkable',
      text: 'Run the versioned pilot installation for 24 hours (h), starting the clock at the first record. Expect one record at the start and one every 60 seconds (s) after that. The record that would fall exactly at 24 h belongs to the next day, so the day holds 24 × 60 = 1,440 records. Match the export to the scheduled timestamps and compare each reading at elapsed hours 0, 8 and 16 with a calibrated reference logger in the same location. Verify that each difference, ignoring its sign, is at most 0.5 K. A kelvin (K) is the same size as a degree Celsius, so this limit means half a degree. The test lead records the setup, checks and verdict. The operator accepts the handoff after reviewing the signed result and practising the export procedure. Remote alerting and fleet rollout are outside this pilot.',
    }],
    questions: [
      { prompt: 'The export contains 1,440 rows. One timestamp appears twice and another expected timestamp is missing. What is the completeness verdict?', answer: 'The pilot fails the completeness criterion. Match scheduled timestamps one by one. The repeated row hides a missing record even though the total row count matches 1,440.' },
      { prompt: 'The site requests remote phone alerts for the pilot. What decision should be recorded before the team schedules the work?', answer: 'Record a proposed scope change for the sponsor. Identify the affected interface, alert acceptance checks, cost, capacity and timing before the sponsor decides whether to authorise it.' },
    ],
    relevance: 'Optional refresher on evidence and acceptance in [Requirements Engineering](#course/requirements-engineering/req-verification-validation-acceptance).',
    markdown: true,
    sources: [technicalPlanning, nasaSource('§4.3, pp. 18–19', 18), costSource('ch. 6, pp. 48–54', 48)],
  },
  {
    id: 'build-a-work-breakdown',
    title: 'Build a work breakdown structure',
    summary: 'Break the pilot into deliverables, then connect each work package to activities and evidence.',
    outcome: 'Produce a deliverable-oriented work breakdown and a dictionary entry that prevents gaps.',
    minutes: 15,
    prerequisites: ['define-engineering-scope'],
    figureAfter: 'Decompose by deliverable',
    concepts: [
      { title: 'Decompose by deliverable', text: 'A work breakdown structure, or WBS, is a hierarchy of the project scope. It splits the whole job into smaller named parts, then splits those parts again. Under the pilot, name the interface and test plan, the firmware, the fixture, and the trial and handoff. Split each branch until each work package has a clear owner, output and scale that can be planned and tracked. A work package is a bounded piece of scope at the level where the team assigns and controls the work.' },
      { title: 'Reconcile parent and child scope', text: 'The children of a deliverable should cover the whole agreed scope of that deliverable without double counting. Include integration, acceptance and coordination effort wherever it belongs. Check against the boundary and trace every acceptance condition to a package. Have the teams compare their exclusions so shared responsibilities have an explicit home.' },
      { title: 'Use a dictionary and derive the schedule', text: 'The WBS dictionary is a short written entry for each package that gives its meaning, owner and boundary. A schedule activity describes an action with a duration and predecessors. A package may need several activities. The fixture package, for example, supplies C Build fixture and E Qualify fixture. Its WBS placement says what work belongs together. Its activity links say when each part can begin.' },
    ],
    examples: [{
      title: 'Write the fixture dictionary entry',
      text: 'Record package 3, qualified fixture, owned by the fixture lead. Include the assembled fixture, two checked configurations and the signed qualification record. Exclude firmware verification, which belongs under firmware. Use the accepted fixture interface and test plan as input. Activity C delivers the assembled fixture and activity E delivers the qualification record for the trial. The two activities have budgets of €8,000 and €6,000, so the fixture package totals €14,000.',
    }],
    questions: [
      { prompt: 'Firmware and trial teams each budget €2,000 for the same integrated reference run. How should the WBS review resolve this?', answer: 'Place the integrated run under the trial package, give the trial lead ownership and identify the firmware input in the application or handoff record. Remove the duplicate €2,000 budget while preserving responsibility for the firmware input.' },
      { prompt: 'Which WBS package should carry the signed operator export handoff?', answer: 'Assign it to trial and handoff, with the operator sign-off as evidence. A separately visible activity keeps that obligation in the schedule and budget.' },
    ],
    sources: [nasaSource('§§4.4–4.5, pp. 19–23', 19), costSource('ch. 7, Work Breakdown Structure, pp. 56–69', 56)],
  },
  {
    id: 'estimate-effort-and-duration',
    title: 'Estimate effort, duration and cost',
    summary: 'Build a basis of estimate and turn working effort into a duration with a realistic calendar.',
    outcome: 'Compare estimation methods and explain the effort, waiting time and rate behind a forecast.',
    minutes: 16,
    prerequisites: ['build-a-work-breakdown'],
    illustration: false,
    concepts: [
      { title: 'Choose the evidence you have', text: 'An analogy starts with a comparable completed job and adjusts explicit differences such as configuration count. A parametric estimate applies a measured relationship, such as labour hours per fixture configuration, to a defined quantity. A bottom-up estimate sums separately estimated tasks and purchases. A rate from one job gives limited evidence about other jobs. Capture its source, sample conditions and any adjustment.' },
      { title: 'Convert effort with a calendar', text: 'Effort totals the labour hours spent by the assigned people. Duration measures time from start to finish. Estimate at the productive hours available to this work each day, accounting for existing obligations, skill and equipment. Add waits only when they extend the activity on that calendar. Model a wait as separate logic when its trigger or owner needs tracking. Adding a person changes duration only where work can be divided or the extra person removes a capacity constraint.' },
      { title: 'Keep a basis of estimate', text: 'A basis of estimate is the written record of how a number was produced. It records the work breakdown structure (WBS) package and version, method, quantity and rate, calendar, included costs, exclusions and uncertainty. Use one estimate per cost item, and reconcile any cross-checks. If an estimate is for installed labour and material, verify whether supplier freight and the internal trial were included before comparing it with an actual invoice. Add cost items with the same currency and cost boundary.' },
    ],
    examples: [{
      title: 'From 12 hours to three working days',
      text: 'Use 2 h of setup plus 2 configurations at 5 labour h each, for 2 + 2 × 5 = 12 labour h. At 4 productive specialist h per working day, the sequential work takes 12/4 = 3 working days. An analogy with the earlier single-configuration fixture would start from 7 h and add 5 h for the second configuration. A loaded labour rate is an hourly cost that includes overheads such as benefits and facilities along with pay. At a fictional loaded rate of €100/h, labour is €1,200. With €6,800 for fixture materials and outside services, with the required inputs available at start as planned, activity C totals €8,000. Log alignment rework and limited specialist access as assumptions to revisit.',
    }],
    questions: [
      { prompt: 'The same serial 12 h workload receives 6 productive h every working day. How long does it take with material already available?', answer: 'Divide 12 labour h by 6 productive h per working day to obtain 2 working days. The effort stays at 12 h and the estimate assumes the stated availability throughout.' },
      { prompt: 'A borrowed test unit arrives at the start of day 5. A ready activity would otherwise start on day 3 and needs two working days. What finish should the initial plan show?', answer: 'Start on day 5, then add 2 working days to finish at day 7. Day numbers here count the working-day boundaries from the project start, so day 5 means after five working days. Track the receipt explicitly as an external dependency. The delivery wait adds 2 working days to the forecast and leaves the activity effort unchanged.' },
    ],
    sources: [costSource('ch. 10, Cost Estimating Methods, pp. 102–123', 102), nasaSource('§5.5, pp. 37–40', 37)],
  },
];
