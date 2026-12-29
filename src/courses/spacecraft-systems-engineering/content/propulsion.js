import { introduction, lesson, math } from './lesson.js';
import { sources as s } from './sources.js';

const opening = introduction({
  id: 'propulsion-introduction', title: 'Why would a science satellite carry propulsion?',
  summary: 'Connect a civilian spacecraft’s orbit needs to a budget for changing its velocity.',
  preparation: 'The orbit team supplies the required changes in velocity. You will use conservation of momentum and a natural logarithm.',
  intuition: 'Why might a satellite need a push after launch?',
  figureAfter: 'Keep the science orbit useful',
  figureId: 'drag-orbit',
  conceptFigures: { 'Translate an orbit need into a spacecraft question': 'supplied-budget' },
  concepts: [
    ['Keep the science orbit useful', 'A small spacecraft can lose altitude slowly because of atmospheric drag, the small braking force from the thin air at this height. It may need to maintain its orbit, respond to a predicted close pass by another object, or meet its planned disposal commitments. A spacecraft may have an onboard **propulsion system** to provide a force that changes its motion. Some missions meet their goals without one.'],
    ['Translate an orbit need into a spacecraft question', 'Orbit analysts supply a set of required velocity changes, collectively a **delta-v budget**. Spacecraft designers use that input to ask about propellant, mass, electrical power and the time available to apply the force. The appropriate system depends on which of those resources is scarce.'],
  ],
  sources: [s.soaPropulsion('Introduction')],
});

const thrust = lesson({
  id: 'thrust-and-specific-impulse', title: 'Thrust, exhaust velocity and specific impulse',
  summary: 'Relate thrust to momentum carried away by exhaust.',
  outcome: 'Calculate propellant flow for a stated thrust and specific impulse and distinguish thrust from efficiency.',
  prerequisites: [opening.id],
  intuition: 'Does a longer push always mean a stronger engine?',
  figureAfter: 'Momentum leaves with the exhaust',
  figureId: 'exhaust-vectors',
  conceptFigures: { 'Measure propellant consumption per thrust': 'flow-scale', 'Distinguish force from its duration': 'force-duration' },
  concepts: [
    ['Momentum leaves with the exhaust', math`**Thrust** is force produced when the propulsion system expels mass. **Mass flow rate** is the number of kilograms of propellant leaving each second. With equivalent exhaust velocity $v_e$ in m/s and mass flow $\dot m$ in kg/s, the force is $F=\dot m v_e$ in N. The equivalent exhaust velocity expresses the effective momentum transfer per unit mass.`],
    ['Measure propellant consumption per thrust', math`**Specific impulse** is $I_{sp}=v_e/g_0$, where $I_{sp}$ is in s and standard gravity $g_0$ is 9.80665 m/s². A larger value means less propellant mass flow for the same force. Real systems differ widely in what force they can produce and what power or supporting equipment they need.`],
    ['Distinguish force from its duration', '**Total impulse** is force integrated over time, in N·s. A brief strong push and a long weak push may have equal impulse. They can have different orbital effects if one takes an appreciable fraction of an orbit. Ask the orbit team which assumptions apply.'],
  ],
  examples: [['Compare two illustrative devices', 'A 1 N thrust at a specific impulse of 220 s corresponds to an effective exhaust velocity of about 2,157 m/s and mass flow 1 N ÷ 2,157 m/s ≈ 0.464 g/s. At 1,500 s the same mathematical comparison gives 0.068 g/s. The two illustrative values describe propellant use at equal force.']],
  practice: [['Two devices deliver the same force. One has three times the specific impulse. How does its ideal mass flow compare?', 'The effective exhaust velocity is three times as large. Divide the same force by three times the velocity. Ideal mass flow is one third.']],
  check: ['Which quantity can you infer from a higher specific impulse at equal thrust?', ['Higher total spacecraft mass', 'Lower propellant mass flow', 'Shorter applied-force duration for equal total impulse'], 1, 'Specific impulse gives thrust per propellant weight flow. Equal force and impulse already fix the duration.'],
  sources: [s.isp, s.soaPropulsion('Introduction and technology comparison')],
});

const deltaV = lesson({
  id: 'delta-v-and-propellant', title: 'The rocket equation and a Δv budget',
  summary: 'Convert a supplied civilian mission delta-v budget into an ideal propellant fraction.',
  outcome: 'Compute ideal propellant mass and explain the assumptions behind the result.',
  prerequisites: [thrust.id],
  relevance: 'Optional refreshers [Exponentials and logarithms](#course/applied-engineering-mathematics/exponentials-and-logarithms) and [Impulsive manoeuvres](#course/orbital-mechanics-space-systems/impulsive-manoeuvres).',
  lab: 'propellant-budget',
  labPrompt: 'Start at 95 kg and a 50 m/s budget. Switch the propulsion class from monopropellant (220 s) to cold gas (60 s) and compare the curves. Set the supplied mission delta-v to zero and check the limiting case.',
  labModelNote: 'The model uses externally supplied delta-v and ideal constant exhaust velocity. Tank, power processing and trajectory effects are outside its mass estimate.',
  intuition: 'How much of the launch mass will be used up?',
  figureAfter: 'Mass decreases during a push',
  figureId: 'wet-dry',
  conceptFigures: { 'Use the ideal rocket equation': 'rocket-curve' },
  concepts: [
    ['Mass decreases during a push', 'The **wet mass** includes all propellant aboard at the start. Count what remains after the manoeuvre separately. The **dry mass** excludes it. The **mass ratio** divides the mass before a manoeuvre by the mass after it. As the spacecraft gets lighter the same expended propellant changes its velocity a little more, so the mass ratio enters through a logarithm.'],
    ['Use the ideal rocket equation', math`With constant effective exhaust velocity, $\Delta v=v_e\ln(m_0/m_f)$. Here $\Delta v$ is ideal velocity change in m/s, $v_e$ is effective exhaust velocity in m/s and $m_0$ and $m_f$ are initial and final mass in kg. Rearranging gives propellant $m_p=m_0[1-\exp(-\Delta v/v_e)]$ in kg. This is a budget calculation using the orbit team’s supplied values.`],
    ['Keep resource assumptions visible', 'Include reserve in the supplied velocity-change budget or track it separately. Match the initial mass to the case being evaluated. Total ideal propellant also gives ideal time when divided by a stated constant mass flow. A long, low-thrust trajectory requires its own orbit analysis because the spacecraft moves while applying the force.'],
  ],
  examples: [['Larkspur Concept’s ideal budget', 'For 95 kg initial mass, a 50 m/s velocity-change budget and 220 s specific impulse, effective exhaust velocity is 2,157.46 m/s. Propellant is 95 kg × (1 − exp(−50/2,157.46)) ≈ 2.18 kg. The spacecraft budget still needs the dry propulsion system, reserve and uncertainty.']],
  practice: [['At the same 50 m/s and specific impulse, what ideal propellant mass would a 47.5 kg spacecraft need?', 'The propellant fraction is unchanged. Halving initial mass halves ideal propellant, from about 2.18 kg to 1.09 kg.']],
  check: ['What does the ideal equation predict for a zero velocity-change budget?', ['Zero propellant for that budget', 'The original wet mass as propellant', 'A propellant mass equal to specific impulse'], 0, 'The exponential becomes one, so the ideal propellant fraction is zero.'],
  sources: [s.isp, s.soaPropulsion('Propulsion system selection')],
});

const technologies = lesson({
  id: 'propulsion-technology-comparison', title: 'Comparing civilian propulsion technologies',
  summary: 'Compare thrust, propellant efficiency, power and integration at the spacecraft level.',
  outcome: 'Make a qualitative system comparison for a civilian science mission.',
  prerequisites: [deltaV.id],
  intuition: 'A lighter appliance needs a bigger power supply. Is the whole package lighter?',
  figureAfter: 'Compare system classes',
  conceptFigures: { 'Compare total system effects': 'time-slot' },
  concepts: [
    ['Compare system classes', '**Cold gas** systems release a stored gas for a modest impulse and have relatively low specific impulse. **Monopropellant** systems use a single chemical propellant and often offer more thrust for short manoeuvres. **Electric propulsion** uses electrical power to accelerate propellant and typically trades low thrust and longer operating time for higher specific impulse. The classes have wide performance ranges.'],
    ['Compare total system effects', 'Compare the complete installation, including power and time. The spacecraft must carry dry hardware as well as the propellant. Electric power processing can increase array, wiring and thermal requirements. Chemical or compressed-gas systems can place separate demands on integration, storage and handling. Include pointing during operation and the civilian mission’s timing requirements in the trade.'],
    ['Consider a passive architecture', 'A mission that needs no orbit change during science operations might meet its disposal goal through a suitable orbit or a drag device. The feasibility depends on independent orbit and lifetime analysis. Compare compliance evidence for each architecture early, while the mission can still change.'],
  ],
  examples: [['Choose the next evidence', 'One option uses less propellant but needs extended power and pointing. Another is more demanding on mass but fits a short operations window. For Larkspur Concept, first ask the orbit team which windows are required, and the power team which modes can support the electric option. Then compare installed mass for the feasible options.']],
  practice: [['The lightest propellant option cannot run at the allowed electrical power. What should the trade report say?', 'Report it as infeasible under the present power limit. Illustrate what larger generation and thermal support would cost before comparing total installed mass.']],
  check: ['Which question belongs in the first system-level comparison?', ['Which option offers the highest specific impulse?', 'Which option delivers the highest initial thrust?', 'Which option meets the transfer and bus limits?'], 2, 'A viable option has to satisfy the mission and bus constraints together.'],
  sources: [s.soaPropulsion('§4.1 Introduction and Table 4-1'), s.isp],
});

export const propulsion = [opening, thrust, deltaV, technologies];
