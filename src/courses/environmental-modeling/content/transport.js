import { checkpoints } from './assessments.js';
import { exposure, kth, mit, oxygenCriteria, remediation, si, wasp } from './sources.js';

export default [
  {
    id: 'where-did-the-load-go',
    title: 'Where did the nutrient load go?',
    summary: 'Follow a water-quality signal between Alder Creek, soil, air and Willow Bend sediment.',
    intro: true,
    minutes: 5,
    prerequisites: ['basin-water-budget', 'ecosystem-cycles'],
    figureAfter: 'Trace matter between storage places',
    intuition: 'If your keys are not in the hall, they are somewhere else. Matter works like that too. When a nutrient disappears from the water, it has moved to another place or changed form.',
    conceptFigures: {
      'Decide which quantity will answer the question': 'thin-and-strong',
    },
    concepts: [
      { title: 'Trace matter between storage places', text: 'Runoff from a field carries dissolved nutrients and bits of soil. At Willow Bend some of the particles settle, and part of the dissolved material stays in the water.\n\nMaterial can also leave a field as dust and return to the ground from the air. That return is called **deposition**.' },
      { title: 'Decide which quantity will answer the question', text: '**Concentration** is how much material there is in each unit of water, air or soil. **Load** is the amount that moves in a period, or the rate at which it moves. A diluted river can carry more material than a concentrated trickle.\n\nThe next lessons follow both. They also keep a separate ledger for material that leaves the water and enters the bed.' },
    ],
    questions: [],
    sources: [wasp, exposure],
  },
  {
    id: 'concentration-and-load',
    title: 'Concentration, load and mixed compartments',
    summary: 'Convert concentration and water flow into a mass rate and distinguish storage from transfer.',
    outcome: 'Compute a synthetic nutrient load and check a mixed-volume mass ledger.',
    minutes: 15,
    prerequisites: ['where-did-the-load-go', 'conservation-and-equilibrium'],
    lab: 'storm-load',
    labPrompt: 'Take a sample every hour and note the real load. Then go to one sample every 12 hours. Change only the time of the first bottle and see how much the answer moves.',
    labModelNote: 'The storm is invented, and its concentration peaks before its flow. Some storms do the opposite. Each sample represents both the flow and the concentration around it.',
    intuition: 'A small cup of strong coffee can hold less caffeine than a large jug of weak coffee. To know how much there is in total, you need the strength and the volume.',
    conceptFigures: {
      'Convert sample concentration to mass flow': 'load-product',
      'Track the concentration of each side of a boundary': 'mixed-chamber',
      'Carry the same accounting into air and soil': 'air-water-soil',
    },
    concepts: [
      { title: 'Convert sample concentration to mass flow', text: String.raw`A small trickle can have a high concentration while moving less material per second than a large river. Use both the concentration and the amount of water flowing to find the load rate.

For a representative cross-section sample, multiplying discharge and concentration gives load rate. $$\dot M = QC.$$ Here $\dot M$ is material mass rate in kg/s, $Q$ is water discharge in m³/s, and $C$ is concentration in kg/m³. One mg/L is 0.001 kg/m³. With uneven concentration across a section, account for the concentration and flow of each part. With a time series, pair the values in each interval and sum the interval masses.` },
      { title: 'Track the concentration of each side of a boundary', text: 'A well-mixed compartment is an idealised volume with one representative concentration. The chamber outlet then carries the chamber concentration, while each inlet carries its own. Reaction or treatment may remove the specific dissolved form being counted. Report a transformation product separately if the decision depends on it.' },
      { title: 'Carry the same accounting into air and soil', text: 'Air concentrations commonly use mass per air volume, while soil samples may report mass per mass of dry soil. Use the measured dry soil mass when converting a dry-basis concentration to stored mass. Settling, resuspension, and deposition move material between compartments. A decline in air concentration after rain can accompany a rise in surface loading.' },
    ],
    examples: [{ title: 'One hour near the Alder Creek outlet', text: 'A representative concentration of 2 mg/L equals 0.002 kg/m³. At 0.25 m³/s the load rate is 0.0005 kg/s. If both hold for 3,600 s, the outlet carries 1.8 kg. If 2.4 kg arrived in the same hour and 0.4 kg settled inside a water-only boundary, water-column mass increases by 0.2 kg when other terms vanish.' }],
    questions: [{ prompt: 'A high-flow sample has half the previous concentration and three times the discharge. How has its instantaneous load rate changed?', answer: 'Its load rate is 0.5 × 3 = 1.5 times the previous rate. Event mass still depends on how long rates persist.' }],
    sources: [wasp, si],
  },
  {
    id: 'advection-diffusion-decay',
    knowledgeCheck: checkpoints.transport,
    title: 'Advection, diffusion and first-order loss',
    summary: 'Track directed movement, spreading and transformation in a line of connected cells.',
    outcome: 'Close a discrete transport ledger and predict a zero-motion or zero-decay limit.',
    minutes: 18,
    prerequisites: ['concentration-and-load', 'rates-for-environmental-balances'],
    lab: 'transport',
    labPrompt: 'Set mixing and decay to zero and play the hour with flow speed alone. Do the same with mixing alone and then with decay alone. Even with mixing at zero, this simple update spreads the patch about as much as the starting mixing setting does.',
    labModelNote: 'Clean water enters at the top of the reach. The bed and the banks take nothing up.',
    intuition: 'Drop some ink into a stream. The current carries the patch along, mixing makes it wider and paler, and sunlight may slowly fade the dye. These are three separate changes, and each has its own rule.',
    conceptFigures: {
      'Distinguish movement from spread': ['drift-and-spread', 'breakthrough'],
      'Make each internal transfer appear twice': 'one-face',
      'Track a removed or converted form': 'half-life',
    },
    concepts: [
      { title: 'Distinguish movement from spread', text: 'Put a narrow patch of dye in a stream. The current carries the patch downstream while mixing spreads it out. Those are two different effects.\n\n**Advection** carries material at the flow velocity $u$ in m/s. With nothing else at work, the patch would travel without changing its shape.\n\n**Diffusion** moves material from high to low concentration by random motion. Where the concentration is the same everywhere, there is no net diffusion. A river model often puts all the mixing along the reach into one **dispersion coefficient** $D$ in m²/s. The calculation itself can also blur a patch, even with the mixing set to zero.\n\nThe **Péclet number** $uL/D$ compares the two effects over a length $L$ in m. A large value means that the current matters more than the mixing over that length.\n\nA **breakthrough curve** shows the concentration over time at one fixed place. Mixing makes the arrival longer, and decay reduces the amount that arrives.' },
      { title: 'Make each internal transfer appear twice', text: String.raw`A cell is a small control volume with one face upstream and one downstream. In the lab every cell holds the same volume of water, so its mass tells you its concentration. Clean water enters the first cell, and the current carries mass out of the last one.

Work out the transfer across each inner face once.

- For the current, use the concentration on the side that the water comes from. This is called the **upwind** value.
- For mixing, divide the concentration difference by the spacing, and multiply by $D$ and the area of the face. The transfer goes from high to low.

Subtract the transfer on one side and add exactly the same amount on the other. No mixing crosses the two outer faces in this exercise.

A step that is too long would take more out of a cell than it holds. The lab therefore keeps $u\Delta t/\Delta x+2D\Delta t/\Delta x^2 \leq 1$, where $\Delta t$ is the step in s and $\Delta x$ is the cell length in m. This limit belongs to this simple update with flow in one direction.` },
      { title: 'Track a removed or converted form', text: String.raw`For first-order loss, $M(t)=M(0)e^{-kt}$, where $M$ is tracked mass in kg, $k$ is the loss coefficient in inverse hours and $t$ is in hours. The half-life is $\ln(2)/k$ hours for positive $k$. The lab applies loss after transfer in every step and keeps it distinct from outlet export. The removed quantity may represent conversion to an untracked form.` },
    ],
    examples: [{ title: 'Interpret an after-storm snapshot', text: 'A one-kilogram pulse starts in the synthetic reach. The final cells contain 0.62 kg, the outlet exported 0.23 kg, and the reaction ledger contains 0.15 kg. The accounts sum to the input. That is a numerical consistency check. Whether the concentration profile resembles a particular creek also depends on velocity, mixing, background and the boundary observations.' }],
    questions: [{ prompt: 'A sealed, uniformly mixed cell starts with one kilogram and has a loss coefficient of ln(2) per hour. How much is left after two hours?', answer: 'The half-life is one hour. With no boundary transfers, two halvings leave 0.25 kg of the tracked form and put 0.75 kg in the loss ledger.' }],
    sources: [mit, wasp, kth],
  },
  {
    id: 'water-quality-and-sediment',
    title: 'Water quality, settling and sediment stores',
    summary: 'Explain how water, suspended particles and bed sediments exchange material during a storm.',
    outcome: 'Identify the sampling and process evidence needed to interpret oxygen demand and particle-bound export.',
    minutes: 15,
    prerequisites: ['advection-diffusion-decay', 'ecosystem-cycles'],
    lab: 'oxygen',
    labPrompt: 'Set the waste to zero and then raise it step by step. Watch where the lowest point sits. Then raise the supply of oxygen from the air, as a rocky and shallow creek would.',
    labModelNote: 'This is the Streeter–Phelps model. It leaves out plants, the bed and the change from day to night. About a third of the remaining waste is broken down each day.',
    intuition: 'Shake a jar of pond water and it goes cloudy. Leave it still and the mud sinks. Whatever clings to the mud goes up and down with it, so a clear sample from the top can miss much of the load.',
    conceptFigures: {
      'Sample dissolved and particulate fractions': 'filtered-bottle',
      'Keep a water ledger and a bed ledger': 'water-and-bed',
      'Relate chemical and ecological observations': 'oxygen-day',
    },
    concepts: [
      { title: 'Sample dissolved and particulate fractions', text: 'Some materials are **dissolved** in the water. Others travel on particles, and are called **particulate**. A material **sorbs** when it sticks to a surface or moves into a solid.\n\nThe total concentration includes both parts. A storm can carry much of the yearly load in a few hours, so compare loads over whole events and take samples during the peak.' },
      { title: 'Keep a water ledger and a bed ledger', text: '**Settling** takes particles, and the material on them, down to the bed. **Resuspension** lifts some of them back into the water. **Burial** moves material below the layer that still exchanges with the water.\n\nThe exchange can delay the export and change who comes into contact with the material, even when the total in water and bed hardly changes.' },
      { title: 'Relate chemical and ecological observations', text: '**Dissolved oxygen** is the oxygen that fish and other animals can use in water. Microbes use it up when they break down organic matter. The air and, in daylight, water plants put it back.\n\nBelow a pipe that adds organic waste, the oxygen first falls and then recovers. The lab shows this pattern, which is called an **oxygen sag**. It marks oxygen below 5 mg/L, which is a common protective guide. The real limit depends on the species, its age and the time spent in the water.\n\nThe mud, the light, the temperature and the hour of the day also matter.\n\n**Turbidity** measures how cloudy the water is. It can warn you of a mud pulse. To turn it into a mass of particles you need samples from the same place.' },
    ],
    examples: [{ title: 'A fall in water-column mass', text: 'During one storm, 6 kg of particle-bound nutrient arrives, 2 kg leaves, 3 kg settles and 1 kg resuspends. The water-column mass rises by 6 − 2 − 3 + 1 = 2 kg. Active bed mass rises by 3 − 1 = 2 kg if burial is negligible, so the combined increase is 4 kg.' }],
    questions: [{ prompt: 'Water-column measurements show the same dissolved load at a wetland inlet and outlet. Can total nutrient export still change?', answer: 'Yes. Particulate load may be retained or resuspended. Sample that fraction and measure flow at both sections over the same event and the hours after the peak.' }],
    sources: [wasp, oxygenCriteria],
  },
  {
    id: 'exposure-and-remediation',
    title: 'Exposure pathways and remediation choices',
    summary: 'Connect a source, its environmental pathway and a receptor, then choose evidence for a remedy.',
    outcome: 'Compare the mass and exposure consequences of source control, isolation and removal.',
    minutes: 15,
    prerequisites: ['water-quality-and-sediment', 'air-mixing-and-dispersion'],
    intuition: 'A bottle of bleach on a high locked shelf holds the same bleach as one left on the floor. The danger is different because the chance of contact is different. Cleaning up a site can mean removing the source, or it can mean blocking the way to it.',
    conceptFigures: {
      'Follow a complete path': 'source-path-contact',
      'Address sources and internal stores separately': 'three-remedies',
      'Plan for failure and verify the decision': 'cap-in-flood',
    },
    concepts: [
      { title: 'Follow a complete path', text: 'A **receptor** is a person or other living thing that could meet the contamination. Trace the source, the water, air or soil that carries the material, the place of contact and the way in, such as swallowing or breathing.\n\nThe concentration at one place is only part of **exposure**. How often, how long and how people or animals behave also count. To say that there is a **risk**, you also need evidence about the effects of that exposure.' },
      { title: 'Address sources and internal stores separately', text: '**Source control** reduces the supply of contamination. Material that is already on the site may still need its own treatment.\n\n- A **cap** is a designed cover that keeps the sediment away from animals and water.\n- **Removal** takes the sediment to another managed place.\n- **Monitored natural recovery** relies on processes such as burial, and on measurements that show they really reduce the exposure.\n\nWater treatment plants also move or change material. The solids and by-products that remain belong in the wider ledger.' },
      { title: 'Plan for failure and verify the decision', text: 'Storms can expose buried material or damage a cap. Compare downstream and reference observations after relevant events, sediment conditions at the site and actual use by receptors. A benefit at one location can shift burden to a disposal site. A remedial design requires site-specific evidence and evaluation of feasible alternatives.' },
    ],
    examples: [{ title: 'One pathway changes', text: 'Reducing diffuse sediment inputs leaves one synthetic marked deposit in a quiet pool. Capping can reduce contact with the bed without reducing the tracked mass in place. Compare exposure measures, cap stability under floods and sediment loading upstream. If upstream input continues, a clean cover may be recontaminated.' }],
    questions: [{ prompt: 'After sediment removal, downstream water readings fall. Which evidence would help distinguish remedy success from dilution after a wetter season?', answer: 'Compare the load, or an average concentration that counts high flows more, over matched events, check upstream and reference conditions, and measure bed or receptor exposure directly where relevant. Concentration alone leaves discharge and pathway changes unresolved.' }],
    sources: [exposure, remediation, wasp],
  },
];
