import { introduction, lesson, math } from './lesson.js';
import { sources as s } from './sources.js';

/* ------------------------------------------------------------ Unit 1 · From science goal to spacecraft */

export const architectureOpening = introduction({
  id: 'mission-architecture-introduction', title: 'What does a science satellite need from its spacecraft?',
  summary: 'Meet the team planning a satellite to measure lake temperatures. Find out what keeps its camera working.',
  preparation: 'You need only the entry skills listed in the course overview. If you want a short overview of orbits and spacecraft first, read [Spacecraft subsystems and mission budgets](#course/orbital-mechanics-space-systems/spacecraft-subsystems) in Orbital Mechanics.',
  figure: true,
  conceptFigures: { 'Payload, bus and subsystems': 'payload-cutaway' },
  concepts: [
    ['Larkspur Concept and its science question', math`A team of limnologists, scientists who study lakes, wants to know how fast lake surfaces warm in spring and cool in autumn. They need readings from thousands of lakes every few days. Boats cannot cover them all.

They propose **Larkspur Concept**, a small satellite carrying an **imaging radiometer**. This camera measures the radiation arriving from each part of a scene. The team uses visible light to study water colour and infrared radiation, invisible to our eyes, to estimate surface temperature. All the mission numbers in this course are teaching examples.

The satellite follows a circular path, or **orbit**, about 550 kilometres (km) above Earth. Near-polar means it passes close to both poles. The point directly below it is the **nadir**. The patch the camera sees is its **footprint**. A return over the lake is a **revisit**. Even if the orbit allows a revisit every three days, cloud can hide the water on every pass.`],
    ['Payload, bus and subsystems', math`The **payload** does the science. The radiometer has a mass of 16 kilograms (kg). Its electronics process the readings and add 2.5 kg. Together they account for 18.5 kg.

The **spacecraft bus** supports the payload. A **subsystem** is a group of parts that work together on one job. For example, solar panels turn sunlight into electricity and a battery stores energy for later. Both belong to the power subsystem. Look for them in the open body below.`],
    ['Requirements connect them', math`A **requirement** states something the team can check. To place a lake temperature on a map, the team needs to know where the camera was looking. The angle between the true direction and the estimated direction tells us how far apart they are. A whole turn is 360 degrees (°). Even a small fraction of a degree matters from this height.

The team divides the map into squares 60 metres (m) across. One square represents one picture element, or **pixel**. A location error of 60 m can put a reading one pixel away. Repeated errors can vary. Their **spread** describes how far they tend to fall from their average.`],
    ['Inputs, estimates and decisions', math`The orbit team supplies the 550 km height. That is an **input**. The camera team calculates how far an error in the estimated direction would move a pixel on the map. That is a **model estimate**. Choosing a more precise sensor to stay within the limit is an **engineering decision**.

The choice affects other teams. A new sensor needs space and power, perhaps only when the camera is taking pictures. An **operating mode** says which jobs run together. Spacecraft systems engineers check that all the parts can do those jobs together.`],
  ],
  sources: [s.seh('Chapter 4 System Design Processes'), s.mit('lectures 1–24 overview'), s.soaPlatforms('2.1 Introduction')],
});

const requirements = lesson({
  id: 'requirements-from-science', title: 'From a science goal to spacecraft requirements',
  summary: 'Connect the location of a lake measurement to a limit on camera direction error.',
  intuition: 'Can we tell which shore a warm patch belongs to? A good thermometer is little help if its reading lands on the wrong side of the waterline.',
  outcome: 'Write a requirement the team can check and divide the allowed error between the parts that cause it.',
  figureAfter: 'Start from the science question',
  figureId: 'shore-pixel',
  conceptFigures: { 'Derived requirements flow down': 'aim-budget' },
  lab: 'pointing-offset',
  labPrompt: 'Set the angle error to 0.003°, then double it to 0.006°. Watch the centre of the estimated footprint move across the 60 m grid. How close is the shift to one pixel?',
  labModelNote: 'The camera looks straight down at level ground. Only the estimated direction changes. Errors in the satellite position and the time of the reading would also affect a real map.',
  prerequisites: [architectureOpening.id],
  relevance: 'Optional refresher: [Measurable requirements](#course/systems-engineering/measurable-requirements) in Systems Engineering.',
  minutes: 20,
  concepts: [
    ['Start from the science question', math`The **science objective** is what the team wants to learn. How does surface temperature change through the year on lakes at least 2 kilometres (km) across? A **measurement requirement** puts numbers on what the team needs to observe. For Larkspur Concept the team asks for temperature uncertainty of at most 0.5 kelvin (K), a grid of squares 60 metres (m) across and a revisit within three days. A change of 0.5 K is the same size as a change of 0.5 degrees Celsius.

Each square is one picture element, or pixel. Two neighbouring pixels span 2 × 60 = 120 m. Where a pixel straddles the shore, both land and water contribute to its reading. Even a water-only reading can end up over land if the team assigns it the wrong position.`],
    ['Write requirements that can be verified', math`The instrument team chooses which ranges of infrared light to measure. It sets a limit on random variation in the detector, the part that converts light into an electrical signal. The mission team checks the orbit and how accurately it can work out the camera direction. A **science traceability matrix** is a table linking each objective to the measurement, the instrument and the mission requirements. Add a column for the evidence that will show each requirement is met.

“The camera shall point well” gives no test. The **line of sight** is the direction the camera looks. **Pointing knowledge** is how well we know that direction. For this example, compare the estimated direction with a trusted reference across the flight path. Use one error reading per image throughout a three-day trial.

The **standard deviation** $\sigma$ (sigma) measures the spread of those errors about their mean, in degrees. Three sigma (3σ) means three times that spread. For a bell-shaped normal distribution centred on zero in one direction, about 99.7% of errors fall within three standard deviations of zero. A persistent offset would shift the whole distribution. Check that offset separately.

Now write the requirement. “During the imaging trial, three times the standard deviation of the direction error across the flight path shall be at most 0.006°.” This allows a standard deviation of 0.006° ÷ 3 = 0.002°. It says how well we know the aim, even if the camera missed its target.

A **verification method** says how to check a requirement. A **test** measures performance under controlled conditions, as in this trial. **Analysis** uses a model checked against evidence. **Inspection** checks hardware or records. A **demonstration** shows a function working, such as switching the camera on.`],
    ['Derived requirements flow down', math`A limit for the whole spacecraft gives smaller jobs to the subsystems. These are **derived requirements**. A star tracker uses the pattern of stars to measure the spacecraft’s orientation. Its errors, bending as the structure warms and uncertainty in the camera’s alignment all affect pointing knowledge. Each needs a share of the error limit.

Why so little room for error? Imagine a right triangle. The vertical side is the satellite height. The angle at the camera separates the true and estimated directions. The short side on the ground is the map error. The tangent of the angle is the short side divided by the height. Multiply by the height to get the shift.

$$d = h\tan(\delta)$$

Here $d$ is the shift in metres, $h$ is height in metres and $\delta$ is the angle error in degrees. Use degree mode on a calculator. This model assumes flat ground and a view close to straight down.`],
  ],
  examples: [
    ['Locate the reading', math`At 550 km the height is 550,000 m. For an error of 0.006°, the shift is $550000 \times \tan(0.006°) \approx 57.6$ m. That is 57.6 ÷ 60 = 0.96 pixel. The pointing estimate alone can put a water reading almost a whole square away. The team still needs to check the satellite position and the time recorded with the image.`],
    ['Share the error limit', math`Suppose the three-sigma errors in the same direction are 0.004° from the tracker, 0.003° from thermal bending and 0.002° from alignment. Assume independent random errors centred on zero. Their variances, the squares of their standard deviations, add. Because all three use the same multiplier, we can square the three-sigma values, add and take the square root too.

This **root sum of squares** gives $\sqrt{0.004^2 + 0.003^2 + 0.002^2} \approx 0.0054°$. The result is about 0.0006° below 0.006°. If the same heating causes two errors to move together, the independence assumption needs checking.`],
  ],
  practice: [
    ['At 550 km, the direction estimate is off by 0.02°. How far does the reading move on level ground, in metres and in 60 m pixels?', math`Use the same triangle. $550000 \times \tan(0.02°) \approx 192$ m. Divide by 60 m to get 3.2 pixels. A reading taken near the shore could appear well inland.`],
    ['How would you verify that the radiometer housing has the specified black coating on all interior surfaces?', 'Use inspection. Check coverage on the housing and match the coating records to the specification. A separate requirement on how much light it absorbs would need further evidence.'],
  ],
  check: ['For cross-track pointing errors sampled throughout one imaging trial and centred on zero, which statement is a verifiable requirement?', [
    'The spacecraft shall have excellent pointing.',
    'The spacecraft shall know the radiometer line of sight to within 0.006° (3σ) while imaging.',
    'The spacecraft should point as accurately as the budget allows.',
  ], 1, 'It names one measurable quantity, a unit, a statistical basis and when it applies. The other two cannot be checked.'],
  takeaways: 'Trace every engineering number back to the science need it serves. A requirement is only useful if it can be verified.',
  sources: [s.seh('§4.2 Technical Requirements Definition and Appendix C, How to Write a Good Requirement'), s.mit('lecture 1, Launch Systems and course framing'), s.fss('Chapter 1 Introduction')],
});

const payloadBus = lesson({
  id: 'payload-and-bus', title: 'Payload versus spacecraft bus',
  summary: 'Follow power, heat and data between the camera and its supporting equipment.',
  intuition: 'Who keeps the camera cool while it takes a picture? Follow the power in and find the route the heat takes out.',
  outcome: 'List the bus services a payload needs and the quantities that cross each interface.',
  prerequisites: [requirements.id],
  relevance: 'Optional refresher: [Spacecraft subsystems and mission budgets](#course/orbital-mechanics-space-systems/spacecraft-subsystems) in Orbital Mechanics.',
  figureAfter: 'The bus serves the payload',
  conceptFigures: { 'Interfaces carry resources': 'port-flow' },
  minutes: 18,
  concepts: [
    ['The bus serves the payload', math`Larkspur Concept’s **payload** is an imaging radiometer and its electronics. It separates light into ranges of wavelengths, called spectral bands. It measures the intensity arriving from each direction in each band. In the infrared, that measurement is called infrared radiance.

The **spacecraft bus** supports the payload. It supplies power and holds the camera steady. It also helps the camera **reject heat**. Heat flows through a conducting strap to a surface called a radiator, which sends energy into space as infrared radiation.

Power is the rate of energy use, measured in watts (W). The electronics draw 8 W while waiting in standby. Imaging adds 42 W, so 50 W enters the payload. Compressed image data leave at 20 megabits per second (Mbit/s). A megabit is a million binary digits. Select a path below to follow it across the boundary.`],
    ['Interfaces carry resources', math`An **interface** is where two parts meet. At a power plug, the teams agree on voltage, current and when to switch on. At the mounting points, they agree on the forces the structure must carry and how accurately it holds the camera in line. At a data connection they agree on format, timing and rate.

The flight computer and recorder are part of the onboard electronics, called **avionics**. If the recorder starts empty and sends nothing out, one minute of imaging adds 20 Mbit/s × 60 seconds = 1,200 megabits (Mbit). Doubling the time doubles the space needed.`],
    ['Payload and bus share the margin', math`The **attitude** of a spacecraft is how it is turned. Sensors measure it and the control system adjusts it to aim the camera. A radio receives commands and sends images to Earth. Some spacecraft also use propulsion to change their orbit.

Reusing a bus saves design work if its services can meet the new payload’s demands. Check the power left after the bus runs its own equipment. Check how long the recorder can keep accepting images before the radio gets a chance to send them.`],
  ],
  examples: [
    ['What must the bus provide?', 'Suppose the bus itself uses 40 W. The whole spacecraft needs 40 + 8 = 48 W in standby and 40 + 50 = 90 W while imaging. The bus must also keep the camera between 0 and 30 degrees Celsius (°C). Its estimate of the camera direction must meet the agreed three-sigma limit of 0.006° across the flight path. The instrument and electronics together account for 18.5 kilograms (kg) of the current 73.3 kg spacecraft estimate. That is about 25% by mass.'],
  ],
  practice: [
    ['A power source supplies 60 W continuously. The bus uses 40 W and the camera needs 8 W in standby plus 42 W when imaging. Which mode needs extra power?', 'Standby uses 40 + 8 = 48 W, leaving 12 W. Imaging uses 48 + 42 = 90 W, a shortage of 30 W. A battery could supply the difference if it can deliver that power for the whole image and recharge between uses.'],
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
  summary: 'Follow a picture from the detector to the radio and see how the power demand changes.',
  intuition: 'A phone switches from taking photos to sending them. What stays on? A satellite can also store a picture and send it later.',
  outcome: 'Draw the changes between operating modes and explain which services must survive a fault.',
  conceptFigures: { 'From functions to subsystems': 'function-path' },
  prerequisites: [payloadBus.id],
  figureAfter: 'Modes group functions in time',
  minutes: 18,
  concepts: [
    ['From functions to subsystems', math`A **function** is a job. The **functional architecture** describes the jobs and how they fit together. Start with an image of a lake. A detector turns incoming light into an electrical signal. The camera electronics turn that signal into digital readings and transfer them to the recorder. Later the recorder passes the data to the radio. These two transfers let the camera work when no receiving station is in view.

Now assign the jobs to equipment. A group of parts with a common purpose forms a **subsystem**. One job can involve several subsystems. To protect a cold camera, software reads a temperature sensor and a power switch turns on a heater.`],
    ['Modes group functions in time', math`An **operating mode** says which jobs run together and where the spacecraft points. Most equipment is off during launch. After release the spacecraft slows its spin, called **detumbling**, then finds the Sun and turns its solar panels towards it. In **standby** it waits with the camera electronics on.

A change of mode is a **transition**. A timed command can start imaging over a lake. Later a ground command can start **downlink**, sending the stored image by radio to a station on Earth. A fault can trigger a protective mode automatically.

For Larkspur Concept the bus uses 40 watts (W). The waiting camera draws another 8 W. Imaging adds 42 W to that 48 W baseline. During downlink the camera waits and the transmitter adds 30 W instead. The example runs these jobs separately.`],
    ['Safe mode protects the spacecraft', math`In **safe mode**, Larkspur Concept turns off the payload and the high-power transmitter. It aims its panels at the Sun so they can supply more power than the spacecraft uses and recharge the battery. This is called power-positive operation. Temperature switches keep vital parts warm. A receiver listens for commands.

If a pointing sensor fails, the spacecraft needs a way to find the Sun without it. The ground team checks the power supply and pointing before authorising a return to standby.`],
  ],
  examples: [
    ['Find the highest demand', 'Standby needs 40 + 8 = 48 W. Imaging needs 48 + 42 = 90 W. Downlink needs 48 + 30 = 78 W. The power supply must handle the 90 W peak. Adding both extra loads would give 120 W, which applies only if the two jobs run together. Check safe mode separately because heaters may switch on during recovery.'],
  ],
  practice: [
    ['After release the spacecraft is spinning at 3 degrees per second. Its battery is 80% charged. Which jobs come before imaging?', 'Slow the spin and find the Sun. The camera needs steady aim and draws the most power. A partly charged battery tells us how much energy is stored, but says nothing about whether the panels can replenish it.'],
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
  summary: 'See why a spacecraft team keeps shared budgets for mass, volume, power and data, and how much it can still use.',
  preparation: 'You will add and multiply measured quantities with units. The power lesson uses watts, watt-hours and the idea that energy is power multiplied by time.',
  figure: true,
  conceptFigures: { 'Budgets are coupled': 'linked-budget' },
  concepts: [
    ['A budget is a shared account', math`A launch provider offers Larkspur Concept a ride for at most 95 kilograms (kg). Every subsystem wants some of that mass. A **budget** lists each team’s share of a limited resource. The **allocation** is the most we may use.

The current estimates add up to 73.3 kg. The teams expect to need another 10.055 kg as parts change. Together that makes 83.355 kg. Only the remaining 11.645 kg is still unassigned. The extra digits let you check the sums in this teaching example.`],
    ['Estimates grow', math`An early drawing can leave out brackets, cables and screws. Each team adds a **growth allowance** for expected changes to its parts. A new design may need a larger allowance than one that has already flown.

The **system margin** is what remains for the whole spacecraft after including those allowances. A project may require the team to keep a minimum amount of that margin in reserve for surprises.`],
    ['Budgets are coupled', math`Suppose the team fits a spare circuit board and its power connection. A 10% allowance on 1.4 kg adds 0.14 kg. The team must plan for another 1.54 kg. Running the spare also draws 4 watts (W) of electrical power. These budgets are **coupled** because one change affects both.

Check the room inside the craft as well. A board that fits the mass and power limits still needs a mounting place. The next budget starts with the 16 kg instrument. Its 2.5 kg of electronics have a separate entry.`],
  ],
  sources: [s.seh('§6.7 Technical Assessment, margins'), s.smad('Chapter 14 Spacecraft Design and Sizing')],
});

const mass = lesson({
  id: 'mass-budget-and-margins', title: 'Mass budgets, growth allowance and margin',
  summary: 'Allow for changes to each part and calculate how much mass remains for the whole spacecraft.',
  intuition: 'Your packed case fits the airline limit. Is there room for things still to come? Allow for the weight of the shoes you still need to pack before deciding how much extra you can bring.',
  outcome: 'Calculate the predicted mass and decide whether it leaves the required reserve.',
  figureAfter: 'Three masses for each item',
  figureId: 'item-growth',
  conceptFigures: { 'Margin against the allocation': 'mass-policy' },
  prerequisites: [budgetsOpening.id],
  lab: 'mass-power-budget',
  labOptions: { view: 'mass' },
  labPrompt: 'At 16 kg, change Radiometer maturity from New design to Existing design. Watch the gap to the policy limit. Return to New design and raise the radiometer to 19 kg. Which limit does it cross?',
  labModelNote: 'Only the instrument changes when you move the mass slider. Its 2.5 kg electronics stay in a separate row. The optional spare board adds 1.54 kg including growth.',
  minutes: 22,
  concepts: [
    ['Three masses for each item', math`Start with the **basic mass**, the best estimate today. For Larkspur Concept’s radiometer it is 16 kilograms (kg). The separate electronics weigh 2.5 kg. Give each its own row.

The **mass growth allowance** covers expected changes. Our example uses 20% for a new design, 10% for a modified design and 5% for an existing design that has flown. The new radiometer gets 16 × 0.20 = 3.2 kg. Its **predicted mass** is 16 + 3.2 = 19.2 kg. The modified electronics get 2.5 × 0.10 = 0.25 kg, bringing them to 2.75 kg.

For any item, multiply its basic mass by one plus its allowance fraction. Write that as $m_i(1+a_i)$. Here $i$ identifies the item, $m_i$ is its basic mass in kilograms and $a_i$ is its growth fraction, such as 0.20 for 20%. The same rule works for a group of items with the same fraction.`],
    ['Margin against the allocation', math`The launch provider’s **allocation** is 95 kg. The project wants to keep at least 10% of it in reserve. That is 95 × 0.10 = 9.5 kg. The most we can plan to use under this policy is 95 − 9.5 = 85.5 kg.

To find the **system margin**, subtract all the predicted masses from the allocation. The large sigma sign means add up the items.

$$m_{\rm margin} = m_{\rm alloc} - \sum_i m_i(1+a_i)$$

Here $m_{\rm margin}$ is the mass left in kilograms and $m_{\rm alloc}$ is the allocation in kilograms. For each item $i$, use its basic mass $m_i$ in kilograms and growth fraction $a_i$. The margin must cover the required reserve.`],
    ['Why the two are kept apart', math`A bracket that is likely to get heavier belongs in its team’s estimate. If that team quietly counts on the system margin to cover it, another team may count on the same kilograms. Report growth and margin separately. As hardware becomes available, replace estimates with measured masses and review the allowances.`],
  ],
  examples: [
    ['Check all fourteen items', 'Group the parts by design history. The basic masses add to 38.5 + 12.3 + 22.5 = 73.3 kg. The allowances add to 7.70 + 1.23 + 1.125 = 10.055 kg. The predicted mass is 73.3 + 10.055 = 83.355 kg.\n\nThe margin is 95 − 83.355 = 11.645 kg. Divide by 95 and multiply by 100 to get 12.3% of the allocation. Keeping 9.5 kg in reserve leaves only 11.645 − 9.5 = 2.145 kg for further changes.'],
  ],
  practice: [
    ['The new radiometer rises from 16 to 19 kg. The baseline prediction was 83.355 kg. What margin remains against 95 kg, and does it meet the 10% policy?', 'The extra 3 kg carries 20% growth. Add 3 × 1.2 = 3.6 kg to get 86.955 kg. The margin is 95 − 86.955 = 8.045 kg, about 8.5% of 95 kg. The craft still fits the launch limit but falls 9.5 − 8.045 = 1.455 kg short of the required reserve.'],
    ['A team expects its new star tracker bracket to get heavier. Can it rely on the system margin for that change?', 'Include a growth allowance in the bracket estimate. Otherwise the budget hides a change the team can already foresee. The systems engineer keeps the remaining margin for surprises across the spacecraft.'],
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
  intuition: 'Move a heavy book to one end of a tray. Where must you support it?',
  figureAfter: 'Centre of mass',
  figureId: 'battery-move',
  conceptFigures: { 'Moment of inertia': 'inertia-box' },
  lab: 'battery-offset',
  labPrompt: 'Move the battery from +0.20 m to −0.20 m. Where must you support the craft now?',
  labModelNote: 'Positive travel is to the right. The two scales use different units.',
  concepts: [
    ['The envelope limits volume', 'A launcher or dispenser offers a fixed **envelope**, the space the stowed spacecraft must fit inside. A volume budget is usually a layout drawing rather than a number. Solar arrays and antennas often fold inside the envelope at launch and deploy in orbit. Larkspur Concept\'s stowed body is 0.6 m × 0.6 m × 0.8 m.'],
    ['Centre of mass', math`The **centre of mass** is the point where all the masses balance. Give each position a weight equal to the mass there. Along one axis,
$$x_{\rm cm} = \frac{\sum_i m_i x_i}{\sum_i m_i}$$
where $m_i$ is each item's mass in kilograms and $x_i$ its position in metres. Launch providers limit how far the centre of mass may sit from the interface axis. An offset centre of mass also makes thrusters create unwanted torques.`],
    ['Moment of inertia', math`The **moment of inertia** $J$ about an axis measures how hard it is to change rotation about that axis, in kg·m². For a point mass at distance $r$, $J = mr^2$. For a uniform box of mass $m$ with side lengths $a$ and $b$ perpendicular to the axis, $J = m(a^2+b^2)/12$. The **parallel-axis theorem** moves an inertia from an axis through the item's own centre of mass to a parallel axis a distance $d$ away: $J = J_{\rm cm} + md^2$. The **principal axes** are three perpendicular directions. If the craft spins exactly about one of them, it needs no sideways torque to keep the spin direction steady. For a uniform box they run parallel to its edges through its centre.`],
  ],
  examples: [
    ['Moving the battery', 'Larkspur Concept\'s 1.5 kg battery moves 0.20 m along the x axis in a spacecraft with a predicted mass of 83.4 kg. The centre of mass moves by 1.5 × 0.20 / 83.4 = 0.0036 m, or 3.6 mm. A small shift is still worth tracking, because it moves the line through which thrust and drag act.'],
    ['Inertia of the body and arrays', 'Use the 83.4 kg predicted mass and assign 1.8 kg to the deployed panels, leaving 81.6 kg for the body approximation. Treat the body as a uniform box. About its long (z) axis the sides perpendicular to the axis are both 0.6 m, so J_z = 81.6 × (0.6² + 0.6²) / 12 = 4.90 kg·m². About the x axis the sides are 0.6 m and 0.8 m, so J_x = 81.6 × (0.6² + 0.8²) / 12 = 6.80 kg·m². Deployment increases inertia about an axis only if the mass moves further from that axis. A slide parallel to it leaves the distance unchanged. Model the deployed panels as point masses 0.8 m from the x axis. They add 1.8 × 0.8² = 1.15 kg·m², so the total about x is 7.95 kg·m².'],
  ],
  practice: [
    ['A 2.0 kg instrument box with its own inertia of 0.02 kg·m² is mounted with its centre 0.4 m from the spacecraft\'s rotation axis. What inertia does it add about that axis?', 'Use the parallel-axis theorem: 0.02 + 2.0 × 0.4² = 0.02 + 0.32 = 0.34 kg·m². The offset term dominates, so equipment far from the axis matters most.'],
  ],
  check: ['A spacecraft moves two array panels farther from an axis through its body. What happens to its moment of inertia about that axis?', [
    'It decreases, because the panels are light',
    'It increases, because mass moves farther from the axis',
    'It stays the same, because total mass is unchanged',
  ], 1, 'Inertia grows with the square of distance from the axis, so moving mass outward increases it even at constant total mass.'],
  takeaways: 'Mass properties feed launch accommodation and attitude control. Inertia depends on where mass sits, not only how much there is.',
  sources: [s.inertia, s.gevs('§2.4.7.1 Mass Properties Demonstration'), s.markley('Chapter 3 Attitude Dynamics')],
});

const power = lesson({
  id: 'power-modes-and-energy', title: 'Power modes and orbit-average energy',
  summary: 'Turn a mode table into energy per orbit, orbit-average power and peak power, and see how energy over the whole orbit sets the array size.',
  outcome: 'Calculate energy per orbit and orbit-average power from a mode timeline.',
  prerequisites: [budgetsOpening.id, modes.id],
  relevance: 'Optional refresher: [Current, resistance and power](#course/electrical-engineering-fundamentals/current-resistance-power) in Electrical Engineering Fundamentals.',
  lab: 'mass-power-budget',
  labOptions: { view: 'power' },
  labPrompt: 'Start at 6 imaging minutes and 4 downlink minutes per orbit. Raise imaging to 12 minutes and compare the change in orbit-average power with the change in peak power.',
  labModelNote: 'Each mode draws constant power in one orbit with a scheduled contact. The eclipse length is the worst case for Larkspur Concept\'s orbit, 35.6 minutes. Conversion losses in the power electronics are not included here. The array-sizing lesson adds them.',
  minutes: 20,
  intuition: 'Does a kettle use its rated power all day?',
  figureAfter: 'Power, energy and duty',
  figureId: 'load-area',
  conceptFigures: { 'Orbit-average and peak power': 'mean-peak' },
  concepts: [
    ['Power, energy and duty', math`Power $P$ in watts is the rate of energy use, one joule per second. Energy $E$ is power multiplied by time. Spacecraft budgets usually use watt-hours (Wh), where 1 Wh = 3600 J. A mode that draws $P$ watts for $t$ minutes uses $Pt/60$ Wh. The **duty fraction** is the share of time a job runs. For example, six minutes of imaging in 95.6 minutes gives a duty fraction of about 0.063.`],
    ['Orbit-average and peak power', math`The **orbit-average power** is total energy per orbit divided by the orbit period:
$$\bar P = \frac{\sum_k P_k t_k}{\sum_k t_k}$$
where $P_k$ is mode $k$'s power in watts and $t_k$ its duration in minutes. **Peak power** is the largest instantaneous load. The array supplies average energy, and the battery smooths the peaks. A **power margin** compares the available power with the predicted load.`],
    ['When the energy is used matters', 'The same average can be easy or hard to supply. A load in sunlight can be fed straight from the array. A load in eclipse must come from the battery, losing energy in charging and discharging. The next unit sizes the array and battery from the sunlit and eclipse loads separately.'],
  ],
  examples: [
    ['Larkspur Concept\'s worst-case orbit', 'In an illustrative contact orbit of 95.6 min with a 35.6 min eclipse, the spacecraft spends 50.0 min in sunlit standby at 48 W (40 W bus plus 8 W waiting camera). It then spends 6.0 min imaging at 90 W, 4.0 min transmitting at 78 W and 35.6 min in eclipse at 48 W. Energy is (48 × 50 + 90 × 6 + 78 × 4 + 48 × 35.6) / 60 = (2400 + 540 + 312 + 1708.8) / 60 = 82.68 Wh. Orbit-average power is 82.68 × 60 / 95.6 = 51.9 W. Peak power is 90 W. The battery can support a peak if the array later restores its energy. This example includes one pass and does not assume contact on every orbit.'],
  ],
  practice: [
    ['Imaging grows to 10 minutes per orbit, taken from the sunlit standby time, which falls to 46 minutes. What are the new energy per orbit and orbit-average power?', 'Energy = (48 × 46 + 90 × 10 + 78 × 4 + 48 × 35.6) / 60 = (2208 + 900 + 312 + 1708.8) / 60 = 85.48 Wh. Average = 85.48 × 60 / 95.6 = 53.6 W. Four more imaging minutes add 42 × 4 / 60 = 2.8 Wh per orbit.'],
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
  intuition: 'Your camera fills before the next upload. Is a good daily total enough?',
  figureAfter: 'Data generated',
  figureId: 'image-fill',
  conceptFigures: { 'Backlog and storage': 'queue-peak' },
  lab: 'recorder-queue',
  labPrompt: 'Put the contact after image two, then after image four. Compare the most data stored with the amount still waiting at the end.',
  labModelNote: 'The radio can send only data already on board. Unused time on this pass cannot carry a later picture.',
  concepts: [
    ['Data generated', math`The payload produces data at a rate $R_p$ in megabits per second (Mbit/s) while imaging. Over an orbit with $t_i$ minutes of imaging, the volume is $60\,t_i R_p$ Mbit. Multiply by orbits per day to get daily volume. One gigabit (Gbit) is 1000 Mbit here, and one byte is 8 bits. Data volumes use decimal prefixes.`],
    ['Downlink capacity is an input', math`The ground segment decides which passes Larkspur Concept gets. That contact time is an **input** to the spacecraft design. With $t_c$ minutes of contact per day at channel rate $R_d$ in Mbit/s and a protocol efficiency $\eta_p$ for framing and retransmission overhead, daily capacity is $60\,t_c R_d \eta_p$ Mbit. Contact time from the ground schedule is the binding external number. The radio's rate is a design choice.`],
    ['Backlog and storage', 'If generation exceeds capacity, the **backlog** of stored, unsent data grows each day. Starting empty, divide storage capacity by daily growth to estimate the number of days to fill. The recorder can fill sooner if several images arrive before the next contact. After that the spacecraft must stop imaging or overwrite data. Housekeeping telemetry, the health data about the spacecraft itself, also competes for the link but is small for Larkspur Concept.'],
  ],
  examples: [
    ['Larkspur Concept\'s daily balance', 'Six imaging minutes per orbit at 20 Mbit/s give 6 × 60 × 20 = 7200 Mbit per orbit. At 15.05 orbits per day that is 108.4 Gbit per day. The ground schedule offers four passes of 8 minutes, 32 minutes in all. At 100 Mbit/s and 90% efficiency the capacity is 32 × 60 × 100 × 0.9 = 172,800 Mbit, or 172.8 Gbit. To send a day’s images takes 108.4 × 1000 / (60 × 90) = 20.1 minutes of usable contact. Daily capacity exceeds production. Check the largest queue between contacts as well. Suppose the 256 Gbit recorder already holds 250 Gbit. One imaging session before the first pass brings the total to 250 + 7.2 = 257.2 Gbit. There is no room for the last 1.2 Gbit.'],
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
