import { checkpoints } from './assessments.js';
import { exposure, kth, mit, remediation, si, wasp } from './sources.js';

export default [
  {
    id: 'where-did-the-load-go',
    title: 'Where did the nutrient load go?',
    summary: 'Follow a water-quality signal between Alder Creek, soil, air and Willow Bend sediment.',
    intro: true,
    illustration: true,
    minutes: 5,
    prerequisites: ['basin-water-budget', 'ecosystem-cycles'],
    concepts: [
      { title: 'Trace matter between storage places', text: 'Runoff from an upstream field carries dissolved nutrients and bits of soil. At Willow Bend, some particles settle and a portion of the dissolved material remains in the water. Under different conditions, material can leave soils in runoff or in dust and later return from the air by deposition, the transfer of airborne material onto surfaces.' },
      { title: 'Decide which quantity will answer the question', text: 'Concentration is how much material a sample contains per unit of water, air or soil. Load is the amount moved in a period or the rate of movement. A diluted stream can carry more material than a concentrated trickle. The next lessons follow both quantities and use a separate ledger for material that leaves the water and enters the bed.' },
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
    concepts: [
      { title: 'Convert sample concentration to mass flow', text: String.raw`A small trickle can have a high concentration while moving less material per second than a large river. Use both the concentration and the amount of water flowing to find the load rate.

For a representative cross-section sample, multiplying discharge and concentration gives load rate. \[\dot M = QC.\] Here \(\dot M\) is material mass rate in kg/s, \(Q\) is water discharge in m³/s, and \(C\) is concentration in kg/m³. One mg/L is 0.001 kg/m³. With uneven concentration across a section, account for the concentration and flow of each part. With a time series, pair the values in each interval and sum the interval masses.` },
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
    labPrompt: 'Start with speed, spreading and decay set to zero. Increase each control by itself and compare the mass profile, outflow and mass transformed after 30 minutes.',
    labModelNote: 'The reach has 12 constant-volume cells, clean inflow and a downstream exit. Dispersion is an effective constant. The initial mass is one kilogram of a generic nutrient form.',
    concepts: [
      { title: 'Distinguish movement from spread', text: String.raw`Put a narrow patch of dye in a stream. The current carries the patch downstream while mixing spreads it out. Those are two different effects.

Advection carries material at the flow velocity \(u\) in m/s. A narrow pulse in a uniform current would translate in the absence of spreading. Diffusion moves material down a concentration gradient through random motion. A model can also group mixing along a reach into an effective dispersion coefficient \(D\) in m²/s. A uniform concentration has no diffusive gradient. Numerical discretisation can add apparent spread even when physical dispersion is set to zero. At positive speed and diffusivity, the Péclet number \(uL/D\) compares directed transport with spreading over length \(L\) in m. A large value favours directed transport over that length. Test whether mixing across the reach or only within each cell is appropriate. A breakthrough curve is the concentration over time at a fixed downstream location. Spreading broadens the arrival there, while decay reduces the mass that survives the trip.` },
      { title: 'Make each internal transfer appear twice', text: String.raw`A cell is a control volume between two faces, one on its upstream side and one downstream. Each lab cell holds the same fixed volume of water, so dividing its stored mass by that volume gives its uniform concentration. Clean water enters at the upstream boundary. Downstream outflow carries mass from the last cell. Both external faces have zero diffusive flux in this exercise. Across each internal face, use upwind concentration, the concentration on the side the flow comes from, for the advective rate. For dispersion, take the concentration difference divided by spacing, multiply by \(D\) and face area, and transfer from higher concentration to lower. Subtract exactly the same transfer on one side that you add on the other. The lab keeps the explicit step small enough that \(u\Delta t/\Delta x+2D\Delta t/\Delta x^2 \leq 1\). Here \(\Delta t\) is step duration in s and \(\Delta x\) is cell length in m. This non-negativity condition applies to this uniform one-dimensional update with nonnegative velocity.` },
      { title: 'Track a removed or converted form', text: String.raw`For first-order loss, \(M(t)=M(0)e^{-kt}\), where \(M\) is tracked mass in kg, \(k\) is the loss coefficient in inverse hours and \(t\) is in hours. The half-life is \(\ln(2)/k\) hours for positive \(k\). The lab applies loss after transfer in every step and keeps it distinct from outlet export. The removed quantity may represent conversion to an untracked form.` },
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
    concepts: [
      { title: 'Sample dissolved and particulate fractions', text: 'Some materials travel dissolved in water. Others are carried by particles or sorb, meaning they attach to a surface or partition into a solid phase. Total concentration includes both measured fractions under the analytical definition used. A storm can carry large loads during short peaks, so compare event-integrated loads with representative flow and concentration observations.' },
      { title: 'Keep a water ledger and a bed ledger', text: 'Settling moves particles and the material attached to them down to the bed. Resuspension lifts some of those bed particles back into flowing water. Burial can move material below the active sediment layer. Exchanging mass between water and bed can delay export and change exposure even if the combined mass hardly changes.' },
      { title: 'Relate chemical and ecological observations', text: 'Dissolved oxygen is the oxygen available in water. Microbial decomposition of organic matter can consume it while atmospheric exchange and photosynthesis replenish it. Sediment oxygen demand, light, temperature and time of day all matter. Turbidity measures optical cloudiness and can help flag sediment events. Translating it into suspended mass needs a local relationship and samples.' },
    ],
    examples: [{ title: 'A fall in water-column mass', text: 'During one storm, 6 kg of particle-bound nutrient arrives, 2 kg leaves, 3 kg settles and 1 kg resuspends. The water-column mass rises by 6 − 2 − 3 + 1 = 2 kg. Active bed mass rises by 3 − 1 = 2 kg if burial is negligible, so the combined increase is 4 kg.' }],
    questions: [{ prompt: 'Water-column measurements show the same dissolved load at a wetland inlet and outlet. Can total nutrient export still change?', answer: 'Yes. Particulate load may be retained or resuspended. Sample that fraction and measure flow at both sections over the same event and tail period.' }],
    sources: [wasp],
  },
  {
    id: 'exposure-and-remediation',
    title: 'Exposure pathways and remediation choices',
    summary: 'Connect a source, its environmental pathway and a receptor, then choose evidence for a remedy.',
    outcome: 'Compare the mass and exposure consequences of source control, isolation and removal.',
    minutes: 15,
    prerequisites: ['water-quality-and-sediment', 'air-mixing-and-dispersion'],
    concepts: [
      { title: 'Follow a complete path', text: 'A receptor is the person or organism that could encounter contamination. Trace the source, the medium that carries material, the point of contact and the route such as ingestion or inhalation. Concentration at a location describes one part of exposure. Frequency, duration and behaviour also determine contact. Health or ecological risk requires evidence about effects under that exposure.' },
      { title: 'Address sources and internal stores separately', text: 'Source control reduces the supply of contamination. Material already stored at the site may still need its own treatment. An engineered cap can isolate impacted sediment from organisms and water, while removal transfers sediment to another managed location. Monitored natural recovery relies on evidence that processes such as burial are reducing exposure over time. Drinking-water and wastewater treatment also transfer or transform material through unit processes. Keep residual solids, by-products and exported mass in the wider ledger.' },
      { title: 'Plan for failure and verify the decision', text: 'Storms can expose buried material or damage a cap. Compare downstream and reference observations after relevant events, sediment conditions at the site and actual use by receptors. A benefit at one location can shift burden to a disposal site. A remedial design requires site-specific evidence and evaluation of feasible alternatives.' },
    ],
    examples: [{ title: 'One pathway changes', text: 'Reducing diffuse sediment inputs leaves one synthetic marked deposit in a quiet pool. Capping can reduce contact with the bed without reducing the tracked mass in place. Compare exposure measures, cap stability under floods and sediment loading upstream. If upstream input continues, a clean cover may be recontaminated.' }],
    questions: [{ prompt: 'After sediment removal, downstream water readings fall. Which evidence would help distinguish remedy success from dilution after a wetter season?', answer: 'Compare flow-weighted concentration or load over matched events, check upstream and reference conditions, and measure bed or receptor exposure directly where relevant. Concentration alone leaves discharge and pathway changes unresolved.' }],
    sources: [exposure, remediation, wasp],
  },
];
