import { introduction, lesson, math } from './lesson.js';
import { sources as s } from './sources.js';

/* ------------------------------------------------------------ Unit 1 · From science goal to spacecraft */

export const architectureOpening = introduction({
  id: 'mission-architecture-introduction', title: 'What does a science satellite need from its spacecraft?',
  summary: 'Meet Larkspur Concept, a synthetic lake-monitoring satellite, and name the parts of a spacecraft and the requirements that connect them.',
  preparation: 'You need only the entry skills listed in the course overview. If you want a short overview of orbits and spacecraft first, read [Spacecraft subsystems and mission budgets](#course/orbital-mechanics-space-systems/spacecraft-subsystems) in Orbital Mechanics.',
  figure: true,
  concepts: [
    ['Larkspur Concept and its science question', 'A team of limnologists, scientists who study lakes, wants to know how fast lake surfaces warm in spring and cool in autumn. They need a temperature for thousands of lakes every few days, which no fleet of boats can provide. They propose **Larkspur Concept**, a small satellite with an imaging radiometer. A radiometer is an instrument that measures how much light or heat radiation arrives from a scene. Larkspur Concept flies about 550 km above Earth in a near-polar orbit and aims to revisit the selected lakes every few days. Coverage and cloud constraints need separate mission analysis.\n\nLarkspur Concept is a synthetic case. Its numbers are plausible for a civilian satellite of about 100 kg, but they describe no real mission.'],
    ['Payload, bus and subsystems', 'The **payload** is the part of the spacecraft that does the mission\'s job, here the radiometer. Everything else forms the **spacecraft bus**, which keeps the payload alive and working. The bus is divided into **subsystems**, groups of equipment that each provide one service. Structure carries loads. Power collects and stores energy. Thermal control keeps parts within their temperature limits. Attitude control points the spacecraft. Avionics runs the software and stores data. Communications talks to the ground. Some spacecraft also carry propulsion.'],
    ['Requirements connect them', 'A **requirement** is a statement of what the system must do or be, written so that someone can check it. The science team\'s needs become requirements on the payload. Those requirements in turn place demands on every bus subsystem. A demand for sharper images might mean tighter pointing, a stiffer structure and a more stable temperature. Spacecraft systems engineering is the work of tracing those links and keeping the whole design consistent.'],
    ['Inputs, estimates and decisions', 'Throughout this course you will see three kinds of statement. An **input** comes from outside the spacecraft design team, such as an orbit chosen by mission analysts or a ground-station schedule. A **model estimate** is what a calculation predicts, such as a temperature. An **engineering decision** is what the team chooses after comparing estimates with requirements, such as making a radiator larger. Keeping them separate shows which numbers you can change and which you must accept.'],
  ],
  sources: [s.seh('Chapter 4 System Design Processes'), s.mit('lectures 1–24 overview'), s.soaPlatforms('2.1 Introduction')],
});

const requirements = lesson({
  id: 'requirements-from-science', title: 'From a science goal to spacecraft requirements',
  summary: 'Trace a science objective through measurement, instrument and mission requirements, and write a requirement that can be verified.',
  outcome: 'Turn a science need into a verifiable requirement and name the subsystems it flows to.',
  prerequisites: [architectureOpening.id],
  relevance: 'Optional refresher: [Measurable requirements](#course/systems-engineering/measurable-requirements) in Systems Engineering.',
  minutes: 20,
  concepts: [
    ['Start from the science question', 'The science team\'s goal is to track how lake surface temperature changes through the year for lakes at least 2 km across. That goal is a **science objective**. It says what the team wants to learn, but not what the spacecraft must do.\n\nThe next step is a **measurement requirement**: surface temperature with an uncertainty of 0.5 K or better, on a ground grid of 60 m, revisiting each lake within 3 days. From this come **instrument requirements** (which infrared bands, how much detector noise) and **mission requirements** (orbit, pointing, data volume, lifetime). A **science traceability matrix** is a table with one row per objective and columns that follow this chain. Every engineering requirement can then be traced back to the science it serves.'],
    ['Write requirements that can be verified', 'A good requirement states one need, uses "shall", names a measurable quantity with its unit and tolerance, and can be checked. "The radiometer shall be accurate" fails because nobody can test it. "The spacecraft shall know the radiometer line-of-sight direction to within 0.006° (3σ) during imaging" can be checked. Here 3σ means three standard deviations, so about 99.7% of errors should fall inside the limit if they are normally distributed.\n\nEach requirement also names a **verification method**. **Test** measures the item under controlled conditions. **Analysis** uses a validated model. **Inspection** examines the item or its drawings. **Demonstration** operates the item to show that it works. Picking the method early shows whether a requirement can actually be closed.'],
    ['Derived requirements flow down', 'A requirement on the whole spacecraft produces **derived requirements** on its subsystems. Pointing knowledge depends on the star tracker\'s accuracy, its alignment to the radiometer, thermal distortion of the structure between them and timing errors. The systems engineer gives each contributor an allocation. Independent random contributions are commonly combined as a root sum of squares, the square root of the sum of their squares, and checked against the top-level limit.'],
  ],
  examples: [
    ['Trace pointing knowledge to geolocation', math`A pointing error $\delta$ in degrees at altitude $h$ in kilometres shifts the point seen on the ground by about $h\tan\delta$ when looking straight down. For Larkspur Concept at 550 km and $\delta = 0.006°$, the shift is $550 \times \tan(0.006°) = 550 \times 1.047\times10^{-4} = 0.0576$ km, or 58 m. That is about one 60 m ground pixel. This bounds the pointing contribution at nadir. Orbit knowledge, time tags and camera alignment still need their own allocations. The requirement on knowledge comes from the science, not from the attitude-control team's preference.`],
    ['Split the knowledge budget', math`Suppose the 0.006° (3σ) limit is shared among three independent contributors: star tracker 0.004°, thermal distortion between tracker and radiometer 0.003° and alignment after calibration 0.002°. The root sum of squares is $\sqrt{0.004^2 + 0.003^2 + 0.002^2} = \sqrt{2.9\times10^{-5}} = 0.0054°$. This is inside 0.006°, leaving 0.0006° of the budget unallocated.`],
  ],
  practice: [
    ['At 550 km, Larkspur Concept\'s pointing knowledge degrades to 0.02°. About how far off could a lake\'s position be, and how many 60 m pixels is that?', 'The ground shift is 550 × tan(0.02°) = 550 × 3.49 × 10⁻⁴ = 0.192 km, or 192 m. Divide by 60 m to get about 3.2 pixels. The team would need ground control points or better attitude knowledge to locate small lakes reliably.'],
    ['Which verification method fits "The radiometer housing shall be painted with the specified black coating on all interior surfaces"?', 'Inspection. Someone can examine the housing or its build records to confirm the coating. No test or model is needed to close it.'],
  ],
  check: ['Which statement is a verifiable requirement?', [
    'The spacecraft shall have excellent pointing.',
    'The spacecraft shall know the radiometer line of sight to within 0.006° (3σ) while imaging.',
    'The spacecraft should point as accurately as the budget allows.',
  ], 1, 'It names one measurable quantity, a unit, a statistical basis and when it applies. The other two cannot be checked.'],
  takeaways: 'Trace every engineering number back to the science need it serves. A requirement is only useful if it can be verified.',
  sources: [s.seh('§4.2 Technical Requirements Definition and Appendix C, How to Write a Good Requirement'), s.mit('lecture 1, Launch Systems and course framing'), s.fss('Chapter 1 Introduction')],
});

const payloadBus = lesson({
  id: 'payload-and-bus', title: 'Payload versus spacecraft bus',
  summary: 'Separate what the payload needs from what the bus provides, and list the interfaces between them.',
  outcome: 'List the bus services a payload needs and the quantities that cross each interface.',
  prerequisites: [requirements.id],
  relevance: 'Optional refresher: [Spacecraft subsystems and mission budgets](#course/orbital-mechanics-space-systems/spacecraft-subsystems) in Orbital Mechanics.',
  figureAfter: 'The bus serves the payload',
  minutes: 18,
  concepts: [
    ['The bus serves the payload', 'Larkspur Concept\'s radiometer cannot generate power, point itself, reject its heat or talk to the ground. The bus does all of that. The **structure** holds everything together through launch. The **electrical power subsystem (EPS)** collects sunlight, stores energy and distributes power. **Thermal control** keeps parts within limits. The **attitude determination and control subsystem (ADCS)** measures and changes the spacecraft\'s orientation. **Command and data handling (C&DH)**, often called avionics, runs the flight software and stores data. **Communications** sends data down and receives commands. An optional **propulsion** subsystem changes the orbit.'],
    ['Interfaces carry resources', 'An **interface** is a boundary where two parts exchange something. Between payload and bus the exchanges are mechanical (mounting points, mass, stiffness and alignment), electrical (voltage, current and switching), data (rate, format and timing), thermal (heat into the bus or out through a radiator) and pointing (where and how steadily the bus aims the instrument). Each exchange is a resource that some subsystem must supply and someone must account for.'],
    ['Payload and bus share the margin', 'A larger payload leaves less mass and power for the bus. A bus that is too small cannot support the payload. Spacecraft families often reuse a standard bus with a new payload to save cost and time. The interfaces then become the main design problem: will this payload fit inside the bus\'s existing power, data and pointing capacity?'],
  ],
  examples: [
    ['Larkspur Concept\'s payload demands', 'The radiometer and its electronics have a basic mass of 18.5 kg. They draw 8 W in standby and another 42 W while imaging, for a total of 50 W during imaging. They produce 20 megabits per second (Mbit/s) of compressed data while imaging. The instrument must stay between 0 °C and 30 °C and needs pointing knowledge of 0.006°. Larkspur Concept\'s whole spacecraft has a basic mass of 73.3 kg, so the payload is 18.5 / 73.3 = 25% of the basic mass. The other 75% is bus.'],
  ],
  practice: [
    ['A bus can supply 60 W of continuous power. Its own subsystems use 40 W. Can it support Larkspur Concept\'s payload in standby and while imaging?', 'Standby needs 40 + 8 = 48 W, which fits within 60 W. Imaging needs 40 + 8 + 42 = 90 W, which exceeds 60 W by 30 W. The bus can support imaging only if a battery supplies the peak and the array recharges it, which is the topic of the power unit.'],
  ],
  check: ['Which of these is a bus service rather than a payload function?', [
    'Measuring the infrared radiance from a lake',
    'Splitting incoming light into spectral bands',
    'Keeping the instrument between 0 °C and 30 °C',
  ], 2, 'Thermal control is a bus service. The other two are what the instrument does.'],
  takeaways: 'The payload does the mission. The bus supplies structure, power, thermal control, pointing, computing and communication across defined interfaces.',
  sources: [s.soaPlatforms('2.2 Spacecraft Bus Procurement'), s.fss('Chapter 1 Introduction'), s.mit('lectures 3–24, subsystem topics')],
});

const modes = lesson({
  id: 'functional-architecture-and-modes', title: 'Functional architecture and operating modes',
  summary: 'Map spacecraft functions to subsystems and describe the operating modes and transitions, including safe mode.',
  outcome: 'Draw a mode diagram and say what each mode switches on, points at and protects.',
  prerequisites: [payloadBus.id],
  figureAfter: 'Modes group functions in time',
  minutes: 18,
  concepts: [
    ['From functions to subsystems', 'A **functional architecture** lists what the system must do before deciding which hardware does it. Larkspur Concept must generate power, store energy, determine attitude, control attitude, receive commands, store data, send data down and protect itself. Several subsystems can share one function. Protection, for example, involves software, power switches and thermal heaters. Listing functions first stops a team from forgetting a need that no single subsystem owns.'],
    ['Modes group functions in time', 'An **operating mode** is a defined configuration of what is powered, where the spacecraft points and which software runs. Larkspur Concept\'s modes are launch (most equipment off), detumble and Sun acquisition after release, standby (Sun-pointing, payload in standby), imaging (pointing at a target lake), downlink (pointing an antenna at a ground station) and safe mode. A **mode transition** is the event that moves the spacecraft between modes. A transition might be a time-tagged command, a ground command or an autonomous trigger.'],
    ['Safe mode protects the spacecraft', '**Safe mode** is the minimal mode that keeps the spacecraft alive until the ground can diagnose a problem. Larkspur Concept\'s safe mode turns the payload off, points the solar array at the Sun to charge the battery, keeps heaters on thermostats and leaves the command receiver on. It uses the simplest, most trusted sensors and software. A safe mode that depends on the equipment that has just failed provides no protection.'],
  ],
  examples: [
    ['Power in each mode', 'Larkspur Concept\'s nominal baseline is 48 W, including 8 W of instrument electronics in standby. Imaging adds another 42 W, for 90 W. Downlink adds a 30 W transmitter in X-band, the radio frequency band selected for the high-rate science link, for 78 W. Safe mode switches off the payload and transmitter. Use the full 48 W baseline as a conservative safe-mode estimate until the recovery loads are measured. The mode table makes peak power visible before anyone sizes an array.'],
  ],
  practice: [
    ['Larkspur Concept separates from its launcher tumbling at 3°/s with its battery 80% charged. Which mode should run first, and why not imaging?', 'Detumble and Sun acquisition. The spacecraft must first stop tumbling and point its array at the Sun so the battery can charge. Imaging needs stable pointing and the most power, so it waits until power and attitude are under control.'],
  ],
  check: ['What does a well-designed safe mode prioritise?', [
    'Power-positive Sun pointing, thermal survival and the ability to receive commands',
    'Continuing the science schedule with reduced data quality',
    'Downlinking all stored data before anything else',
  ], 0, 'Safe mode keeps the spacecraft alive and commandable. Science and data can wait.'],
  takeaways: 'List functions before hardware, define modes by what is on and where it points, and keep safe mode simple and independent.',
  sources: [s.seh('§4.3 Logical Decomposition'), s.mit('lecture 18, Spacecraft Autonomy'), s.fss('Chapter 20 Spacecraft System Engineering')],
});

export const architecture = [architectureOpening, requirements, payloadBus, modes];

/* ------------------------------------------------------------ Unit 2 · Budgets */

export const budgetsOpening = introduction({
  id: 'resource-budgets-introduction', title: 'Why does every gram and watt have an owner?',
  summary: 'See why a spacecraft team keeps shared budgets for mass, volume, power and data, with allowances for growth and a held margin.',
  preparation: 'You will add and multiply measured quantities with units. The power lesson uses watts, watt-hours and the idea that energy is power multiplied by time.',
  figure: true,
  concepts: [
    ['A budget is a shared account', 'A launch provider offers Larkspur Concept a ride for at most 95 kg. Every subsystem wants some of that mass. A **budget** is a table that lists each item\'s share of a limited resource and compares the total with the limit, called the **allocation**. Mass, volume, power, energy, data volume, pointing error and even propellant all have budgets.'],
    ['Estimates grow', 'Early estimates are almost always too low. Brackets, cables and fasteners get added, and parts get redesigned. Teams therefore add a **growth allowance** to each item based on how mature its design is. Separately, the systems engineer holds a **margin**, the part of the allocation that no subsystem has claimed. The margin covers surprises that nobody has predicted yet.'],
    ['Budgets are coupled', 'Resources depend on each other. More imaging time uses more energy, which needs a larger solar array, which adds mass and changes the spacecraft\'s inertia. This unit builds each budget on its own. The final unit of the course closes them together.'],
  ],
  sources: [s.seh('§6.7 Technical Assessment, margins'), s.smad('Chapter 14 Spacecraft Design and Sizing')],
});

const mass = lesson({
  id: 'mass-budget-and-margins', title: 'Mass budgets, growth allowance and margin',
  summary: 'Build a mass budget with growth allowances by design maturity and test the held margin against the allocation.',
  outcome: 'Calculate predicted mass and margin, and say what a change in maturity or estimate does to each.',
  prerequisites: [budgetsOpening.id],
  lab: 'mass-power-budget',
  labOptions: { view: 'mass' },
  labPrompt: 'Start from the default budget with its 95 kg allocation. Change Radiometer maturity from New design (20%) to Existing design (5%) and watch the growth allowance and available reserve. Then set it back to New design (20%) and raise Radiometer basic mass to 19 kg. Does the design still meet the 10% margin policy?',
  labModelNote: 'Growth allowances here are an illustrative course policy of 5, 10 and 20% by maturity. A real project sets its own allowance table and also tracks the uncertainty of each estimate.',
  minutes: 22,
  concepts: [
    ['Three masses for each item', math`**Basic mass** is the current best estimate of an item's mass without any allowance. The **mass growth allowance** (MGA) is the extra mass expected as the design matures. It is a percentage that depends on maturity. In this course an **existing** unit already flown uses 5%, a **modified** unit 10% and a **new** design 20%. **Predicted mass** is basic mass plus allowance. For item $i$ with basic mass $m_i$ and allowance fraction $a_i$, predicted mass is $m_i(1+a_i)$ in kilograms.`],
    ['Margin against the allocation', math`The **allocation** $m_{\rm alloc}$ is the most the spacecraft may weigh, here set by the launch provider. **System margin** is the allocation minus the total predicted mass:
$$m_{\rm margin} = m_{\rm alloc} - \sum_i m_i(1+a_i)$$
All masses are in kilograms. Larkspur Concept's project policy requires a margin of at least 10% of the allocation at this stage. Allowance belongs to each subsystem's estimate. Margin belongs to the system and is released only by the systems engineer.`],
    ['Why the two are kept apart', 'Mixing allowance and margin hides risk. If a subsystem treats the system margin as its own allowance, the project loses the reserve for problems that nobody has foreseen. Reporting basic, allowance, predicted and margin separately shows whether a problem is a known estimate growing or an unknown appearing. As the design matures, allowances shrink and estimates become measured masses.'],
  ],
  examples: [
    ['Larkspur Concept at its preliminary design review', 'The fourteen items have a basic mass of 73.3 kg. New items total 38.5 kg and add 20%, or 7.70 kg. Modified items total 12.3 kg and add 10%, or 1.23 kg. Existing items total 22.5 kg and add 5%, or 1.125 kg. The allowance is 10.055 kg, so predicted mass is 83.355 kg. Against 95 kg, margin is 11.645 kg, or 12.3% of the allocation. That meets the 10% policy, which requires 9.5 kg.'],
  ],
  practice: [
    ['The radiometer\'s basic estimate rises from 16.0 to 19.0 kg and it is still a new design. What are the new predicted mass and margin, and does Larkspur Concept meet the 10% policy?', 'The extra 3.0 kg carries a 20% allowance, so predicted mass rises by 3.6 kg to 86.955 kg. Margin is 95 − 86.955 = 8.045 kg, or 8.5%. That is below 9.5 kg, so Larkspur Concept fails the policy. The team must find mass elsewhere or negotiate the allocation.'],
    ['A subsystem lead proposes using the system margin instead of a growth allowance on their new star tracker bracket. What is the problem?', 'Margin is for unforeseen problems across the whole system. Spending it on a predictable growth hides a known risk inside the reserve and leaves less for real surprises. The bracket should carry its own allowance.'],
  ],
  check: ['An item has a basic mass of 10 kg and is a modified design with a 10% allowance. What is its predicted mass?', ['10 kg', '11 kg', '12 kg'], 1, 'Predicted mass is basic mass times (1 + allowance), so 10 × 1.10 = 11 kg.'],
  takeaways: 'Predicted mass = basic + allowance. Margin = allocation − predicted mass. Keep them separate.',
  sources: [s.seh('§6.7.2 Technical Assessment, technical performance measures and margins'), s.smad('Chapter 14 Spacecraft Design and Sizing, mass budgets')],
});

const massProperties = lesson({
  id: 'volume-and-mass-properties', title: 'Volume, centre of mass and moments of inertia',
  summary: 'Locate the centre of mass, estimate moments of inertia and see why attitude control and launch accommodation need them.',
  outcome: 'Calculate a centre-of-mass shift and a moment of inertia with the parallel-axis theorem.',
  prerequisites: [mass.id],
  relevance: 'Optional refresher: [Rigid-body rotation](#course/physics-for-engineers/rigid-body-rotation) in Physics for Engineers.',
  minutes: 20,
  concepts: [
    ['The envelope limits volume', 'A launcher or dispenser offers a fixed **envelope**, the space the stowed spacecraft must fit inside. A volume budget is usually a layout drawing rather than a number. Solar arrays and antennas often fold inside the envelope at launch and deploy in orbit. Larkspur Concept\'s stowed body is 0.6 m × 0.6 m × 0.8 m.'],
    ['Centre of mass', math`The **centre of mass** is the mass-weighted average position. Along one axis,
$$x_{\rm cm} = \frac{\sum_i m_i x_i}{\sum_i m_i}$$
where $m_i$ is each item's mass in kilograms and $x_i$ its position in metres. Launch providers limit how far the centre of mass may sit from the interface axis. An offset centre of mass also makes thrusters create unwanted torques.`],
    ['Moment of inertia', math`The **moment of inertia** $J$ about an axis measures how hard it is to change rotation about that axis, in kg·m². For a point mass at distance $r$, $J = mr^2$. For a uniform box of mass $m$ with side lengths $a$ and $b$ perpendicular to the axis, $J = m(a^2+b^2)/12$. The **parallel-axis theorem** moves an inertia from an axis through the item's own centre of mass to a parallel axis a distance $d$ away: $J = J_{\rm cm} + md^2$. The **principal axes** are the three perpendicular axes about which the inertia has no cross terms. Attitude control works most simply about them.`],
  ],
  examples: [
    ['Moving the battery', 'Larkspur Concept\'s 1.5 kg battery moves 0.20 m along the x axis in a spacecraft with a predicted mass of 83.4 kg. The centre of mass moves by 1.5 × 0.20 / 83.4 = 0.0036 m, or 3.6 mm. A small shift is still worth tracking, because it moves the line through which thrust and drag act.'],
    ['Inertia of the body and arrays', 'Use the 83.4 kg predicted mass and assign 1.8 kg to the deployed panels, leaving 81.6 kg for the body approximation. Treat the body as a uniform box. About its long (z) axis the sides perpendicular to the axis are both 0.6 m, so J_z = 81.6 × (0.6² + 0.6²) / 12 = 4.90 kg·m². About the x axis the sides are 0.6 m and 0.8 m, so J_x = 81.6 × (0.6² + 0.8²) / 12 = 6.80 kg·m². Model the deployed panels as point masses 0.8 m from x. They add 1.8 × 0.8² = 1.15 kg·m², so the total about x is 7.95 kg·m².'],
  ],
  practice: [
    ['A 2.0 kg instrument box with its own inertia of 0.02 kg·m² is mounted with its centre 0.4 m from the spacecraft\'s rotation axis. What inertia does it add about that axis?', 'Use the parallel-axis theorem: 0.02 + 2.0 × 0.4² = 0.02 + 0.32 = 0.34 kg·m². The offset term dominates, so equipment far from the axis matters most.'],
  ],
  check: ['A spacecraft deploys two array panels away from its body. What happens to its moment of inertia about an axis through the body?', [
    'It decreases, because the panels are light',
    'It increases, because mass moves farther from the axis',
    'It stays the same, because total mass is unchanged',
  ], 1, 'Inertia grows with the square of distance from the axis, so moving mass outward increases it even at constant total mass.'],
  takeaways: 'Mass properties feed launch accommodation and attitude control. Inertia depends on where mass sits, not only how much there is.',
  sources: [s.inertia, s.gevs('§2.4.7.1 Mass Properties Demonstration'), s.markley('Chapter 3 Attitude Dynamics')],
});

const power = lesson({
  id: 'power-modes-and-energy', title: 'Power modes and orbit-average energy',
  summary: 'Turn a mode table into energy per orbit, orbit-average power and peak power, and see why the array is not sized for the peak.',
  outcome: 'Calculate energy per orbit and orbit-average power from a mode timeline.',
  prerequisites: [budgetsOpening.id, modes.id],
  relevance: 'Optional refresher: [Current, resistance and power](#course/electrical-engineering-fundamentals/current-resistance-power) in Electrical Engineering Fundamentals.',
  lab: 'mass-power-budget',
  labOptions: { view: 'power' },
  labPrompt: 'Start at 6 imaging minutes and 4 downlink minutes per orbit. Raise imaging to 12 minutes and compare the change in orbit-average power with the change in peak power.',
  labModelNote: 'Each mode draws constant power in one orbit with a scheduled contact. The eclipse length is the worst case for Larkspur Concept\'s orbit, 35.6 minutes. Conversion losses in the power electronics are not included here. The array-sizing lesson adds them.',
  minutes: 20,
  concepts: [
    ['Power, energy and duty', math`Power $P$ in watts is the rate of energy use, one joule per second. Energy $E$ is power multiplied by time. Spacecraft budgets usually use watt-hours (Wh), where 1 Wh = 3600 J. A mode that draws $P$ watts for $t$ minutes uses $Pt/60$ Wh. The **duty cycle** of a mode is the fraction of an orbit it runs.`],
    ['Orbit-average and peak power', math`The **orbit-average power** is total energy per orbit divided by the orbit period:
$$\bar P = \frac{\sum_k P_k t_k}{\sum_k t_k}$$
where $P_k$ is mode $k$'s power in watts and $t_k$ its duration in minutes. **Peak power** is the largest instantaneous load. The array supplies average energy, and the battery smooths the peaks. A **power margin** compares the available power with the predicted load.`],
    ['When the energy is used matters', 'The same average can be easy or hard to supply. A load in sunlight can be fed straight from the array. A load in eclipse must come from the battery, losing energy in charging and discharging. The next unit sizes the array and battery from the sunlit and eclipse loads separately.'],
  ],
  examples: [
    ['Larkspur Concept\'s worst-case orbit', 'In an illustrative contact orbit of 95.6 min with a 35.6 min eclipse, the modes are: bus only in sunlight 50.0 min at 48 W, imaging 6.0 min at 90 W, downlink 4.0 min at 78 W and eclipse 35.6 min at 48 W. Energy is (48 × 50 + 90 × 6 + 78 × 4 + 48 × 35.6) / 60 = (2400 + 540 + 312 + 1708.8) / 60 = 82.68 Wh. Orbit-average power is 82.68 × 60 / 95.6 = 51.9 W. Peak power is 90 W. The battery can support a peak if the array later restores its energy. This example includes one pass and does not assume contact on every orbit.'],
  ],
  practice: [
    ['Imaging grows to 10 minutes per orbit, taken from the bus-only sunlit time, which falls to 46 minutes. What are the new energy per orbit and orbit-average power?', 'Energy = (48 × 46 + 90 × 10 + 78 × 4 + 48 × 35.6) / 60 = (2208 + 900 + 312 + 1708.8) / 60 = 85.48 Wh. Average = 85.48 × 60 / 95.6 = 53.6 W. Four more imaging minutes add 42 × 4 / 60 = 2.8 Wh per orbit.'],
  ],
  check: ['Why can an array deliver less than the spacecraft’s peak load?', [
    'The spacecraft schedules all peak loads during eclipse',
    'The battery supports brief peaks and recharges later',
    'Power electronics keep the load below the orbit average',
  ], 1, 'The battery can support a short peak if the battery and power electronics can supply the instantaneous power. The energy budget determines whether the array can replenish the charge.'],
  takeaways: 'Energy = power × time. Size generation for energy per orbit and storage for peaks and eclipse.',
  sources: [s.soaPower('3.1 Introduction and 3.6 Power Management and Distribution'), s.smad('Chapter 21 Power Systems'), s.mit('lecture 3, Spacecraft Power Systems')],
});

const data = lesson({
  id: 'data-volume-and-downlink', title: 'Data volume, storage and downlink',
  summary: 'Balance daily data generation against downlink capacity from the ground schedule, and estimate how fast a backlog fills storage.',
  outcome: 'Calculate daily data generated and downlinked and decide whether the backlog grows.',
  prerequisites: [power.id],
  minutes: 18,
  concepts: [
    ['Data generated', math`The payload produces data at a rate $R_p$ in megabits per second (Mbit/s) while imaging. Over an orbit with $t_i$ minutes of imaging, the volume is $60\,t_i R_p$ Mbit. Multiply by orbits per day to get daily volume. One gigabit (Gbit) is 1000 Mbit here, and one byte is 8 bits. Data volumes use decimal prefixes.`],
    ['Downlink capacity is an input', math`The ground segment decides which passes Larkspur Concept gets. That contact time is an **input** to the spacecraft design. With $t_c$ minutes of contact per day at channel rate $R_d$ in Mbit/s and a protocol efficiency $\eta_p$ for framing and retransmission overhead, daily capacity is $60\,t_c R_d \eta_p$ Mbit. Contact time from the ground schedule is the binding external number. The radio's rate is a design choice.`],
    ['Backlog and storage', 'If generation exceeds capacity, the **backlog** of stored, unsent data grows each day. Starting empty, divide storage capacity by daily growth to estimate the number of days to fill. The recorder can fill sooner if several images arrive before the next contact. After that the spacecraft must stop imaging or overwrite data. Housekeeping telemetry, the health data about the spacecraft itself, also competes for the link but is small for Larkspur Concept.'],
  ],
  examples: [
    ['Larkspur Concept\'s daily balance', 'Six imaging minutes per orbit at 20 Mbit/s give 6 × 60 × 20 = 7200 Mbit per orbit. At 15.05 orbits per day that is 108.4 Gbit per day. The ground schedule offers four passes of 8 minutes, 32 minutes in all. At 100 Mbit/s and 90% efficiency the capacity is 32 × 60 × 100 × 0.9 = 172,800 Mbit, or 172.8 Gbit. To send a day’s images takes 108.4 × 1000 / (60 × 90) = 20.1 minutes of usable contact. The schedule offers more than that, but timing matters. Suppose the 256 Gbit recorder already holds 250 Gbit. One imaging session before the first pass brings the total to 250 + 7.2 = 257.2 Gbit. There is no room for the last 1.2 Gbit.'],
  ],
  practice: [
    ['Imaging rises to 10 minutes per orbit with the same 32 minutes of contact. If all the contact time is usable, how fast does the backlog grow? Estimate the time to fill an empty 256 Gbit recorder from the daily totals.', 'Using the rounded orbit count, generation is 10 × 60 × 20 × 15.05 / 1000 ≈ 180.6 Gbit per day. Capacity stays 172.8 Gbit. The backlog grows by 180.6 − 172.8 = 7.8 Gbit per day. That gives 256 ÷ 7.8 ≈ 33 days. Check the fill level before each pass because the recorder could fill sooner.'],
    ['A colleague reports "Larkspur Concept stores 256 GB". The radio team plans in Gbit. How many gigabits is 256 gigabytes?', 'Multiply by 8 bits per byte: 256 × 8 = 2048 Gbit. Confirm which unit the storage supplier means before using the number in a budget.'],
  ],
  check: ['Contact time per day is set by the ground schedule. What role does it play in the spacecraft data budget?', [
    'An external input that the spacecraft design must accept',
    'A model estimate calculated from the payload data rate',
    'A design decision made by the radiometer team',
  ], 0, 'Contact time comes from the ground segment. The spacecraft team chooses rates, storage and imaging time around it.'],
  takeaways: 'Compare daily generation with downlink capacity. Then follow the stored data through each imaging session and contact to check the highest fill level.',
  sources: [s.soaCommunications, s.mit('lectures 20–21, Telemetry and Satellite Communication')],
});

export const budgets = [budgetsOpening, mass, massProperties, power, data];
