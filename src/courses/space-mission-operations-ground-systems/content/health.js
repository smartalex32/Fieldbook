import { intro, practice, refresher, unit } from './lesson.js';
import { ecss, pus, soa } from './citations.js';

export const health = unit('health-monitoring', 'Health monitoring',
  'Read mode, limits and trends together before escalating a spacecraft health finding.',
  intro('health-orientation', 'Is the spacecraft healthy?', 'Build a pass health summary from recent samples, events, and what the spacecraft was doing.', [
    ['Start with what you know now', 'At the start of a pass, the controller checks when each reading was collected and which activity was running. A health status summarises whether the available evidence supports normal operation, a caution or further investigation. Missing readings leave a part of that picture unknown.\n\nFresh means recent enough for the decision being made. Suppose we need a reading from the last two minutes. Subtract its sample time from the time now.', 'old-sample'],
    ['Read changes at different speeds', 'A limit is a value the mission uses to decide when to examine a reading or act. An out-of-limit sample crosses that value. An event is a reported change such as a switch into safe mode. A trend is a pattern over several readings, such as a slow temperature rise while every reading is still below the limit.\n\nIf the hourly average looks normal, zoom in on the individual readings. A brief spike can almost disappear in the average.', 'time-zoom'],
    ['Spend attention on the decisions due', 'Operators cannot inspect every sample by hand. A good view shows current alarms, recent events and gaps, while keeping the raw history available. Start with what has changed since the previous pass, what is at risk, and what the next shift needs to know.'],
  ], [ecss('§5.8.2 Health monitoring and performance reporting'), pus('§6.12 On-board monitoring')]),
  practice('operational-modes', 'Operational modes and transitions', 'Use a mode table to find the correct limits and interpret a reported change in state.', {
    minutes: 18, lab: 'settled-mode', labOptions: { initialElapsed: 10 },
    labPrompt: 'Compare 27 °C in imaging and safe mode. Check minute one and minute ten.',
    labModelNote: 'These example limits apply after ten minutes. Other protective checks can still run while equipment settles.',
    outcome: 'Compare a planned transition with the reported state and select limits only when the current mode is known.',
    teach: [
      ['Group related behaviours into modes', 'Is a warm reading expected while the camera is working? A mode is the set of jobs and settings currently active. Larkspur can wait in standby, take pictures in imaging mode or transmit them in downlink mode. Safe mode reduces activity to protect essential services. Check the mode report before judging the temperature.'],
      ['Look for a transition and its cause', 'A transition is a move between modes. It can follow an authorised ground action or happen autonomously, based on onboard rules. For each allowed transition, record its trigger, conditions that must be true, and evidence that the new mode holds. Ground operators compare the planned mode with the reported one.\n\nAfter a switch the equipment takes time to settle. In this exercise wait ten minutes before using limits for a steady temperature.', 'settle-window'],
      ['Use the mode to choose limits', 'A mode table lists allowed functions, expected telemetry and limits for each configuration. A temperature of 27 °C could be expected during imaging and unusual after a long stay in safe mode. If the mode sample is stale or missing, flag that gap before deciding which limits apply.\n\nHere a settled temperature above 32 °C in imaging or 25 °C in safe mode prompts a closer look.', 'mode-limit'],
    ],
    examples: [['Read one temperature in two contexts', 'The example imaging upper caution limit is 32 °C. The safe-mode caution limit after settling is 25 °C. A valid 27 °C sample is 5 °C below the imaging limit and 2 °C above the settled safe-mode limit. If the transition happened a minute ago and settling takes ten minutes, note the time before judging the sample against the settled limit.']],
    questions: [
      ['A timeline planned imaging but the reported mode is safe mode. Which mode should guide the initial health check?', 'Use the fresh reported safe mode and its elapsed time, then investigate the difference from the plan.'],
      ['Why put a settling window in a mode table?', 'Temperatures and currents may take time to reach their expected ranges after a transition. A stated window tells the operator when settled limits apply.'],
    ],
    check: ['What shows that a scheduled mode change actually happened?', ['The approved plan’s transition timestamp', 'A fresh mode report and matching state', 'A request verification report for acceptance'], 1, 'The plan predicts the transition. State evidence checks it.'],
    review: ['The current mode is unknown. Which entry belongs in the health summary?', ['Imaging mode, based on the planned transition', 'Unknown mode, with a request for a fresh report', 'Safe mode, with the most conservative limits'], 1, 'Keep the evidence gap visible while seeking a fresh mode report.'],
    sources: [ecss('Annex E Space segment user manual and §5.8.2 Health monitoring')],
    relevance: refresher('orbital-mechanics-space-systems', 'spacecraft-subsystems', 'Review the vehicle systems that report state to the ground.'),
  }),
  practice('limit-checking', 'Limit checking without alarm floods', 'Choose a persistence rule and explain the trade between false alarms and detection delay.', {
    outcome: 'Given readings and their validity flags, determine when a persistence rule raises an alert.',
    teach: [
      ['Choose levels that lead to actions', 'Should a one-minute temperature spike call someone out?\n\nA soft or yellow limit warns an operator to look for context. A hard or red limit calls for the response defined by the procedure. Check the mode, units and validity before comparing the number. For this lab, only upper limits are shown and a sample must strictly exceed a limit to count.', 'threshold-stair'],
      ['Wait for a run where policy allows it', 'Persistence counts consecutive readings strictly above the limit. A sample at or below it resets the count. Missing or invalid readings break the evidence too. Flag the gap. At one reading per minute, a run of three takes two minutes from the first high reading. A fast hazard may require an immediate response.', 'run-counter'],
      ['Keep alarm episodes manageable', 'An alarm flood is a burst that overwhelms the operator. Group related alarms around their events, keep first occurrence and current status, and distinguish a repeated report from a new episode. Onboard monitoring can protect the spacecraft while the ground is out of contact. The ground review uses a longer history and wider context.'],
    ],
    examples: [['Count a run by hand', 'At minutes 0 to 5 the readings are 25, 27, 25, 27, 28 and 29 °C. With a 26 °C threshold and three-sample persistence, minute 1 starts a run that ends at minute 2. Minutes 3–5 complete a new run, so the alert fires at minute 5. With one-sample persistence it would have fired at minutes 1 and 3.']],
    questions: [
      ['For values 28, 28, 26, 28, 28, 28 °C and a strict 26 °C limit, when does a three-sample alert first fire?', 'The third sample equals the limit and breaks the first run. The fourth, fifth and sixth are all high, so the sixth sample triggers the alert.'],
      ['A hazard can cause damage in 40 seconds and the signal arrives once per minute. Will three-sample ground persistence protect it?', 'No. Completing three samples alone takes two minutes from the first high reading. The spacecraft needs an appropriate faster protection design and its own validation.'],
    ],
    check: ['What happens to a three-sample rule after two high readings and one valid normal reading?', ['Reset the consecutive high-sample count', 'Trigger on the valid normal reading', 'Keep the two previous high samples'], 0, 'The normal reading breaks the run.'],
    review: ['Which trade-off follows from increasing persistence?', ['Fewer glitch alarms and a longer delay', 'Fewer noisy readings and a shorter delay', 'More glitch alarms and a shorter delay'], 0, 'The rule demands more contiguous evidence before it acts.'],
    sources: [pus('§6.12 On-board monitoring'), ecss('§5.8.2 Health monitoring')],
    lab: 'telemetry-limits', labOptions: { initialPersistence: 3, initialCaution: 26, initialAction: 30, initialWindow: 'day' }, labPrompt: 'Set persistence to one sample and watch which glitches trigger alarms. Return to three and compare the sustained excursion’s detection time.',
    relevance: refresher('observability-reliability-engineering', 'burn-and-alerting', 'Review how an alert rule balances early warning against noisy signals.'),
    labModelNote: 'The lab uses one-minute synthetic samples with ±0.3 °C bounded seeded noise, two glitch episodes and one sustained excursion. Both selected high limits use the same persistence for the exercise.',
  }),
  practice('telemetry-trending', 'Trending telemetry to see trouble early', 'Fit a temperature trend and use its crossing estimate as a review trigger.', {
    outcome: 'Interpret the range of threshold-crossing estimates and choose a time to review the warming trend.',
    teach: [
      ['Compare periods with similar conditions', 'A fridge warms a little each day. When might it reach the limit? A slope measures the change per day. A projection assumes that change continues.\n\nRaw temperature rises and falls during each orbit. An orbit average compresses one cycle, and averaging valid orbit means over a day gives a comparable daily reading. Check mode, lighting and calibration for changes before fitting. A seasonal change in sunlight or a new imaging pattern can shift the averages without a new fault.'],
      ['Fit the slope, then ask what it means', String.raw`Call the day number $x$ and the estimated daily mean temperature in degrees Celsius $y$. Start with $a$, the fitted temperature on day zero. Add $b$ degrees Celsius for each day. This gives $y=a+bx$. For example, start at 20 °C and add 0.06 °C each day. To find the day a rising line reaches a limit $y_{lim}$ in degrees Celsius, divide the rise needed by the rate. The crossing day is $(y_{lim}-a)/b$. Check the present condition first if the fitted temperature already meets the limit.`, 'trend-line'],
      ['Check sensitivity before changing the plan', 'Try a slightly faster and a slightly slower rate through the middle of the observations. The estimates spread apart as you look further ahead. If even the earlier date falls before your planned review, look again sooner.\n\nThe lab pivots both lines at the average day and temperature of the readings used. It adds and subtracts twice the standard error of the slope. This error estimates how much the scatter in the readings affects the fitted rate. Changes in sunlight or calibration could take the temperature outside that band.', 'slope-pivot'],
    ],
    examples: [['Make a review date from an estimate', 'Suppose the fitted line starts at 20 °C on day zero and rises 0.06 °C per day. A 26 °C threshold is 6 °C higher. The nominal crossing is day 100. Suppose the fit uses days 50–59. The fit passes through day 54.5 at 23.27 °C. Rates of 0.05 and 0.07 °C/day weighted around that same point cross 26 °C on days 109.1 and 93.5. From the latest reading on day 59 even the earlier sensitivity case is about 35 days away. Seasonal and mode changes can bring the actual crossing forward, so schedule a review before relying on the fit.']],
    questions: [
      ['A fit gives 21 °C at day zero and 0.1 °C per day. What crossing day does it give for 25 °C?', 'The difference is 4 °C. Divide by 0.1 °C/day to get day 40. Check whether day 40 is ahead of or behind the latest reading.'],
      ['A steeper slope appears just after a new imaging schedule begins. What comparison would help?', 'Compare readings in the same mode, illumination and calibration with the previous schedule. A mix of modes can create an apparent trend.'],
    ],
    check: ['What does a flat fit below an upper limit imply for the linear forecast?', ['A crossing at the next sample', 'A crossing after one fit window', 'No upward crossing on this fit'], 2, 'A zero slope does not reach the upper threshold. Other models or operating changes can.'],
    review: ['A warming fit suggests a threshold crossing before a scheduled review. What is a reasonable first decision?', ['Review sooner and gather supporting readings', 'Wait for the projected day to inspect the data', 'Raise the threshold using the fitted rate'], 0, 'The fit gives a planning signal. The team still checks causes and uncertainty.'],
    sources: [ecss('§5.8.2 Health monitoring and performance reporting')],
    relevance: refresher('probability-statistics-data-analysis', 'least-squares', 'Review how a least-squares line is fitted.'),
    lab: 'telemetry-trend', labOptions: { initialDays: 30, initialThreshold: 26 }, labPrompt: 'Compare 10 fitted days with 60. Check how the crossing estimate and sensitivity band change when more of the history is included.',
    labModelNote: 'Daily means are seeded synthetic observations. The shaded lines pivot at the mean day and temperature and vary the slope by two standard errors. The band illustrates rate sensitivity only.',
    minutes: 34,
  }),
);

export const anomalies = unit('anomalies-and-recovery', 'Anomalies and recovery',
  'Preserve evidence, test competing explanations and stage decisions to restore an operation.',
  intro('anomaly-orientation', 'When something is wrong', 'Separate a symptom, a working explanation and the decision to protect the spacecraft.', [
    ['Describe the surprise first', 'Larkspur returned half its expected volume and ended the pass with less charge than planned. An anomaly is an unexpected behaviour or result. The shortfall and low charge are symptoms, the observable parts of the problem. The estimated volume and charge came from the plan, so retain the assumptions behind both estimates.'],
    ['Protect the spacecraft and keep the evidence', 'Safing means putting the spacecraft in a protective state. Record the time, reported mode, quality flags and which rules acted. Preserve original telemetry, command records and station logs before reprocessing them or changing configurations.'],
    ['Propose several explanations', 'A hypothesis is a proposed explanation that evidence could support or weaken. A station receiver problem and a spacecraft pointing problem could both reduce received volume. A useful next test predicts different evidence for those cases, such as what happened to a partner spacecraft at the same station.'],
  ], [ecss('§5.8.2 Anomaly handling and Annex H Operations anomaly report')]),
  practice('fault-management-and-safe-mode', 'Fault management and safe mode', 'Explain how fault protection can hold a vehicle stable until a recovery decision is supported.', {
    outcome: 'Identify what the onboard protection can do between contacts and which fresh readings support staying in safe mode.',
    teach: [
      ['Detect, isolate and respond', 'Fault detection, isolation and recovery (FDIR) means noticing an unexpected condition, narrowing down which function is affected and taking a protective or restoring action. A component may retry locally. An onboard monitor can then isolate a function or initiate a vehicle-wide response. Ground staff can investigate across a longer record.'],
      ['Know what a safe mode promises', 'Larkspur’s teaching safe mode turns off science, favours battery charging and keeps a low-rate health link when geometry allows. The exact attitude, time available and communications depend on the vehicle. A safe-mode report tells you the protection logic activated. Check whether the power and thermal trends show it is achieving its purpose.'],
      ['Gate the return to science', 'A protective transition may happen by itself without a station pass. A return in this case needs evidence of stable resources, a plausible explanation with bounded consequences and approval of the staged recovery. Keep a hold plan in case contact or telemetry ends before the next check.'],
    ],
    examples: [['Check what the protection achieved', 'At 02:15 the spacecraft reported safe mode after a battery alarm. The next pass confirms the payload is off and charge rose from 72% to 78% in sunlight. Those observations support a stable hold over that interval. They do not yet explain the alarm. Keep the vehicle in the protective state while comparing array and battery telemetry with the planned profile.']],
    questions: [
      ['A safe-mode report is fresh, but the battery is falling faster than the hold plan permits. Which fact should drive escalation?', 'The falling charge violates the hold criterion. The mode report confirms the state label, while the resource evidence shows the protective goal is at risk.'],
      ['Why keep a health link in safe mode when possible?', 'It gives ground staff evidence of charge, temperatures and the protection actions, allowing them to choose and verify next steps.'],
    ],
    check: ['What can the onboard protection do between contacts?', ['Obtain a new live approval from the centre', 'Clear the spacecraft for a return to science', 'Start a prevalidated response on its own'], 2, 'The onboard rule acts locally. Recovery has its own evidence and authority requirements.'],
    review: ['Which evidence supports staying in safe mode while investigating?', ['Fresh charge and temperature trends meet hold limits', 'The plan predicts a healthy hold at the next pass', 'The contact log confirms that science stayed off'], 0, 'Those trends test whether the current protective state is working.'],
    sources: [ecss('Annex E Space segment user manual and §5.8.2 Anomaly handling'), pus('§6.12 On-board monitoring')],
  }),
  practice('anomaly-investigation', 'Investigating an anomaly with evidence', 'Build a timeline and choose the next observation that distinguishes remaining explanations.', {
    outcome: 'Use conflicting predictions for attitude or battery current to select a measurement that separates two plausible faults.',
    teach: [
      ['Make a common timeline', 'Use a consistent time scale and keep the original time tags. Put requests, acceptance and execution reports, mode changes, station events and measurements in order. Mark stale or missing evidence, clock uncertainty and which entries came from predictions. A model residual separates what the plan expected from what was recorded.'],
      ['Make each explanation predict something', 'For each hypothesis list the expected observations. Compare those with confirmed readings. In the lab the candidates are deliberately simple single faults. For example a station receiver fault could also affect Wren, while a fault confined to Larkspur would leave Wren’s pass healthy. A split that puts similar numbers of candidates on either side makes a useful test if the evidence is timely and reliable.'],
      ['Handle contradictory evidence and report it', 'Several faults can coexist. An improbable result may instead reflect bad timestamps, a faulty sensor or an omitted cause. When no candidate fits, recheck evidence and broaden the candidate set. An operations anomaly report records the timeline, expected behaviour, evidence, candidate causes, containment and open actions. The anomaly review board reviews evidence and the proposed disposition.'],
    ],
    examples: [['Choose one test for Pass 7', 'Pass 7 delivered 12 Gbit of 24 Gbit predicted. The S-band health link was normal and the X-band start request was reported as executed. The start report weakens the teaching hypothesis that the load omitted effective execution. Ask whether Wren’s Highmoor X-band pass was also degraded. A shared shortfall supports a station explanation in this fixture. A healthy Wren pass directs attention to the Larkspur transmitter, pointing and power evidence.']],
    questions: [
      ['A partner’s X-band pass at the same station also failed. What would strengthen a station hypothesis?', 'A good time-aligned station or independent receiver check that reproduces the degradation while each spacecraft transmitter reports nominal output. Check that the passes used comparable equipment.'],
      ['No hypothesis fits the confirmed facts. What should the report say?', 'Report which predictions and evidence conflict. Verify the data sources, timing and quality, then test whether a combined or omitted cause fits.'],
    ],
    check: ['Which test separates pointing error from a Highmoor receiver fault in the fixture?', ['Check transmitter power against its nominal value', 'Verify that the start command was reported executed', 'Compare reported attitude error with its valid limit'], 2, 'The pointing hypothesis predicts high attitude error. The receiver hypothesis predicts spacecraft attitude stays within limits.'],
    review: ['Both a transmitter fault and battery load shedding predict low transmitter output. What evidence separates them in this fixture?', ['Whether the transmitter switched on at the planned time', 'Whether eclipse discharge current matched prediction', 'Whether the next pass used the same ground receiver'], 1, 'The teaching battery fault predicts unexpected discharge current, while the transmitter fault leaves it normal.'],
    relevance: refresher('root-cause-analysis', 'design-a-discriminator', 'Review how to design a test that distinguishes competing explanations.'),
    sources: [ecss('§5.8.2 Anomaly handling and Annex H Operations anomaly report')],
    lab: 'anomaly-diagnosis', labOptions: { initialScenario: 'pointing' }, labPrompt: 'Start with unrevealed evidence. Reveal the suggested discriminator and see which explanations survive. Switch to the other case or enter an inconsistent observation and explain the result.',
    labModelNote: 'Expected signatures are fixed rules for five single-fault hypotheses. They are a qualitative model. Observations are supplied by the selected synthetic case or by your own evidence choices.',
    minutes: 34,
  }),
  practice('recovery-planning', 'Planning a recovery', 'Specify a staged recovery with evidence, authority, measurable hold points and rollback.', {
    outcome: 'Write a restart gate that names required readings, who decides, and when the team holds or rolls back.',
    teach: [
      ['Name the immediate goal and authority', 'A recovery plan first preserves a safe state, then restores only the service needed for the next validated step. A go criterion names the evidence, its validity and who can decide. A no-go criterion sends the team to a named hold or contingency, an agreed branch for a specific problem.'],
      ['Use one change and one check at a time', 'Before attempting recovery, preserve the timeline and pre-change state. Agree on which measurements should respond to the step, by how much and within what time. Define how long to wait and where to stop if a check fails or the station loses contact. A new anomaly procedure needs validation and approval before it is used.'],
      ['Verify the restored service across time', 'Evidence for one successful step does not necessarily prove the mission can resume at full load. Repeat the resource and health checks over the named monitoring interval. Write the disposition and revise procedures, limits or training where the evidence supports a change.'],
    ],
    examples: [['Write a hold point for a constrained restart', 'Use the synthetic policy: charge must be at least 80% at the decision point, temperatures have to be valid and within the safe-mode range for two consecutive passes, and the recovery must be approved. Plan a low-load check on a booked contact with enough time to observe the response. If charge is 78% or an essential report is stale, retain the validated hold. Record the reason and when it will next be reviewed.']],
    questions: [
      ['The approving lead has a valid charge reading of 82%, no fresh temperature and only two minutes of a required five-minute test window. What is the disposition?', 'Hold. Both the temperature evidence and the required observation window are missing. Rebook and verify both before returning to the decision.'],
      ['A limited check succeeds. What makes a return to full imaging a separate step?', 'Full imaging changes the load and operational risks. Repeat its own resource and stability checks and secure the required approval.'],
    ],
    check: ['What makes a hold point operationally useful?', ['A target time and a checklist for the next shift', 'Required evidence, an approver and a hold branch', 'A successful rehearsal and a planned restart time'], 1, 'The team needs an observable gate and an agreed action when it cannot pass.'],
    review: ['The anomaly falls outside approved contingencies. What comes before use of a new recovery procedure?', ['Record the anomaly and schedule the next pass', 'Validate the new procedure and secure approval', 'Have the next shift retry the previous procedure'], 1, 'A new procedure needs validation and authorisation before execution.'],
    sources: [ecss('§5.8.2 Critical and contingency operations and Annexes H–I')],
    minutes: 30,
  }),
);
