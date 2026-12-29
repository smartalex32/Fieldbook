import { introduction, lesson, math } from './lesson.js';
import { sources as s } from './sources.js';

const opening = introduction({
  id: 'dependability-introduction', title: 'What happens when a part fails in orbit?',
  summary: 'Keep a spacecraft useful and safe through failures and the end of its mission.',
  preparation: 'The next lesson uses probabilities and exponentials. Start by asking which functions must remain available.',
  figureAfter: 'Keep the important function',
  figureId: 'shared-radio',
  conceptFigures: { 'Plan for change over the mission': 'age-margin' },
  concepts: [
    ['Keep the important function', 'A critical function is a job whose loss would stop the mission or prevent recovery. If a radio fails after launch, nobody can plug in a replacement. Larkspur Concept can carry a second path for essential commands, restart a stalled task or enter safe mode. Each response costs something in equipment, power, software or lost science time. Start by naming which functions must survive each kind of failure.'],
    ['Plan for change over the mission', 'Hardware ages and conditions vary. A simple reliability model gives a first comparison, while tests and operating evidence show where it applies. Plan the end of the mission too, including how to leave the spacecraft in a stable condition and clear the orbit according to the applicable requirements.'],
  ],
  sources: [s.seh('Technical risk management and lifecycle')],
});

const reliability = lesson({
  id: 'reliability-and-redundancy', title: 'Reliability, redundancy and failure rates',
  summary: 'Compare series, parallel and k-of-n success conditions with a common-cause term.',
  outcome: 'Calculate mission reliability under independent constant-rate assumptions and identify what would invalidate the comparison.',
  prerequisites: [opening.id],
  relevance: 'Optional refresher [Rates and waiting](#course/probability-statistics-data-analysis/rates-and-waiting).',
  lab: 'redundancy',
  labPrompt: 'Compare one operating unit with one required out of two. Then raise the common-cause rate. Which failure modes still take away both paths?',
  labModelNote: 'The example rates stay constant. Switching is perfect. Independent units share only the explicit common-cause term.',
  intuition: 'Would a spare lamp help if both lamps shared a broken switch?',
  figureAfter: 'Draw the success logic',
  conceptFigures: { 'Look for shared failure paths': 'shared-switch' },
  concepts: [
    ['State what must keep working', math`**Reliability** is the probability of fulfilling the required function over a stated time and condition. With constant **failure rate** $\lambda$ per hour, the chance of surviving $t$ hours is $R=\exp(-\lambda t)$, a fraction from zero to one. This approximation applies when the assumed constant rate describes the mission period.`],
    ['Draw the success logic', 'Independent functions in series must all work, so multiply their reliabilities. Parallel alternatives need at least one survivor, so subtract the product of their individual failure probabilities from one. A **k-of-n** group needs at least k out of n units. For identical independent units, sum the binomial probabilities for all qualifying survivor counts.'],
    ['Look for shared failure paths', '**Redundancy** adds alternate ways to deliver a function. A **common-cause failure**, such as loss of a common supply or a shared design defect, can defeat several units at once. Check dependencies across power, mounting, software, sensors and communications before treating successes as independent.'],
  ],
  examples: [['Parallel units and shared power', 'Two independent units each survive with probability 0.90. At least one works with probability 1 − (0.10)² = 0.99. If both need an independently modelled shared supply with reliability 0.95, overall reliability is 0.99 × 0.95 = 0.9405.']],
  practice: [['Three independent wheels each survive with probability 0.90. What is the probability at least two survive?', 'Exactly two has probability 3 × 0.90² × 0.10 = 0.243. All three survive with probability 0.90³ = 0.729. Add them to get 0.972. Real wheel geometry must also allow the required function.']],
  check: ['A spacecraft adds a second radio powered by the same switch. Which fault can still remove both radios?', ['One radio’s independent failed amplifier', 'An open circuit in the shared supply switch', 'An independent timestamp error in one packet'], 1, 'Both radios depend on the same switch, so a switch failure bypasses the radio redundancy.'],
  sources: [s.seh('Technical Risk Management'), s.smad('Reliability and system design')],
});

const radiation = lesson({
  id: 'radiation-effects-on-electronics', title: 'Radiation effects on electronics',
  summary: 'Distinguish cumulative degradation from individual particle events and design checks for each.',
  outcome: 'Interpret dose margin and choose evidence for transient and destructive single-event effects.',
  prerequisites: [reliability.id],
  intuition: 'Can a memory bit change even when the part has years of life left?',
  figureAfter: 'Dose builds up over time',
  figureId: 'dose-meter',
  conceptFigures: { 'Some events happen at once': 'bit-event' },
  concepts: [
    ['Dose builds up over time', '**Total ionising dose** measures how much energy radiation has left in each kilogram of a named material. One rad equals 0.01 joules per kilogram. One kilorad (krad) is a thousand rad, so 25 krad means 250 joules per kilogram. Dose can shift device properties and increase leakage. **Radiation design margin** here divides tested part capability by expected dose for the same material. Treat the shielded dose estimate as an external input with uncertainty. Displacement damage, where a particle disturbs atoms in the material, is a separate cumulative effect.'],
    ['Some events happen at once', 'A **single-event upset** changes a stored bit or logic state when a particle deposits charge. A **single-event latch-up** can produce a persistent high-current state that needs prompt interruption and can damage a part. Passing a cumulative dose test leaves these event responses unresolved.'],
    ['Match mitigation to failure behaviour', 'Part selection and shielding can reduce some exposures. Error-correcting memory and scrubbing, which reads and corrects memory periodically, help with certain upsets. Current limiting and recovery may help with latch-up when demonstrated on the part. Keep each claim tied to the tested device and conditions.'],
  ],
  examples: [['Dose margin with a stated material', 'A part was tested to 25 kilorads in silicon, written 25 krad(Si). Expected total dose behind shielding is 10 krad(Si). The illustrative ratio is 2.5. Assess margins against the project rule and verify separate single-event susceptibility.']],
  practice: [['Memory logs corrected bit flips but current and temperature stay normal. Which evidence would help estimate the mission rate?', 'Combine part-specific upset testing with the predicted particle environment and the number of exposed bits. Telemetry can help correlate in-flight events. Total dose alone cannot supply the rate.']],
  check: ['Which claim does a total-dose test directly address?', ['Performance after the specified accumulated dose', 'The rate of transient errors under a particle flux', 'Susceptibility to destructive latchup from one particle'], 0, 'Single-event effects depend on the particle exposure and device characteristics and require separate evidence.'],
  sources: [s.soaAvionics('Radiation effects and radiation testing')],
});

const faults = lesson({
  id: 'fault-management', title: 'Fault detection, isolation and recovery',
  summary: 'Turn a suspect reading into a checked diagnosis and a proportionate recovery.',
  outcome: 'Design a monitor that distinguishes transient indications from a sustained low-voltage event.',
  prerequisites: [radiation.id, 'onboard-software-and-safe-mode'],
  relevance: 'Optional refresher [Failure modes and effects](#course/risk-management-decision-analysis/failure-modes-and-effects).',
  intuition: 'A warning light blinks once. Should a whole system shut down?',
  figureAfter: 'Detect, then isolate',
  figureId: 'fault-branch',
  conceptFigures: { 'Use persistence where time permits': 'persist-low' },
  lab: 'persistent-low',
  labPrompt: 'Put a normal reading in the middle. What happens to the count at the last sample? Restore the middle low to raise the flag.',
  labModelNote: 'A low reading adds one. Three uninterrupted lows trigger the flag. Immediate hazards need separate protection.',
  concepts: [
    ['Detect, then isolate', 'Isolation means narrowing down which part could explain a symptom. **Fault detection, isolation and recovery** (FDIR) first notices a symptom, then narrows its plausible cause and selects a recovery action. Low indicated voltage could mean a weak battery, a load spike or a sensor fault. Timestamp the evidence and compare current, a second voltage reading and nearby mode changes.'],
    ['Use persistence where time permits', '**Persistence** requires a condition to last for a defined interval or number of valid samples. It avoids needless recovery from a momentary spike. Set a faster path for events where delay would damage hardware. A separate recovery threshold can prevent rapid cycling between normal and safe mode.'],
    ['Contain and escalate deliberately', '**Fault containment** limits how far the consequences spread. Isolate a failing branch if the rest of the spacecraft can continue. If health or orientation remains uncertain, shed nonessential loads and enter safe mode. Keep enough evidence for operators to review before the spacecraft returns to science.'],
  ],
  examples: [['Illustrative voltage monitor', 'At one valid sample per second, three consecutive low readings can trigger load shedding. One low reading followed by two normal ones does not meet that persistence rule. A separate hardware current limit covers fast shorts that cannot wait for three samples.']],
  practice: [['The voltage reading is missing for three samples. Should these count as three low readings?', 'No. Mark the measurement unavailable and handle that condition with its own monitor or recovery policy. A missing value does not identify the battery state.']],
  check: ['Which response provides containment for an isolated instrument short?', ['Reset the whole bus while keeping the instrument connected', 'Increase the current limit on the instrument branch', 'Isolate the instrument while preserving essential loads'], 2, 'Opening the isolated branch removes the likely source and keeps power and command functions available.'],
  sources: [s.seh('Technical Risk Management and product verification'), s.soaAvionics('Fault tolerance')],
});

const lifecycle = lesson({
  id: 'lifecycle-and-end-of-life', title: 'Lifecycle, reviews and end of life',
  summary: 'Match design reviews and disposal decisions to the evidence required as the spacecraft ages.',
  outcome: 'State what a design review establishes and name the evidence needed for end-of-life operations.',
  prerequisites: [faults.id, 'assembly-integration-and-verification'],
  intuition: 'What still needs power after the last picture?',
  figureAfter: 'Track the assumptions as hardware changes',
  figureId: 'late-budget',
  conceptFigures: { 'Plan disposal and passivation': 'last-contact' },
  concepts: [
    ['Reviews decide readiness for the next stage', 'A **preliminary design review** asks whether the proposed architecture can meet requirements and whether the development plan addresses risks. A **critical design review** looks for sufficient detailed evidence to build and integrate. Later reviews compare tested and operational configurations and judge readiness for launch or operation.'],
    ['Track the assumptions as hardware changes', 'Mass and power estimates gain precision as parts are selected and measured. Some reserve is consumed by changes. Array output and battery capacity may fall in use. Carry the end-of-life condition into design, and state whether a number is a measured value, model prediction or policy.'],
    ['Plan disposal and passivation', '**Disposal** is the planned handling of the spacecraft’s orbit and state after the mission. After all required actions, **passivation** reduces stored energy that could cause a later breakup, such as electrical or pressure energy. The applicable requirements depend on the mission and authorisation. For example, the US Federal Communications Commission (FCC) sets a time limit for spacecraft it licenses that end their missions in or pass through low Earth orbit below 2,000 km and use uncontrolled atmospheric re-entry. Under its five-year rule, complete disposal as soon as practicable and within five years of mission end. Check which rule applies and use an orbit analysis to test the timeline. Plan verification, commands and reserve well before the science work ends.'],
  ],
  examples: [['Keep the final action feasible', 'If a disposal plan requires communication and stored energy after the final observation, reserve both resources explicitly. A positive science operations margin does not prove that the required end-of-life action remains executable.']],
  practice: [['How should a review treat a disposal assumption whose orbit analysis is still open?', 'Record it as open with an owner, expected analysis, deadline and effect on mass, power and operations. Keep that evidence visible before claiming the design meets the requirement.']],
  check: ['Which action is an example of passivation?', ['Making the last science image sharper', 'Leaving a sealed system with stored energy for possible future use', 'Reducing stored energy after required mission and disposal actions'], 2, 'Passivation makes later uncommanded energy release less likely, subject to the mission’s disposal sequence.'],
  sources: [s.seh('Lifecycle and technical reviews'), s.orbitalDebris, s.fccDisposal],
});

export const dependability = [opening, reliability, radiation, faults, lifecycle];
