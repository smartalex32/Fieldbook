import { introduction, lesson } from './lesson.js';
import { sources as s } from './sources.js';

const smallOpening = introduction({
  id: 'small-satellites-introduction', title: 'What changes when a spacecraft is small?',
  summary: 'Ask which spacecraft services still fit when the enclosure shrinks.',
  preparation: 'Recall the budgets for watts, heat, pointing and data. You will compare how areas and volumes change with size.',
  figureAfter: 'A smaller box changes the design',
  figureId: 'scale-body',
  conceptFigures: { 'Keep the science requirement in view': 'science-pixel' },
  concepts: [
    ['A smaller box changes the design', 'Imagine moving Larkspur Concept’s science goal to a spacecraft that fits on a desk. The usable envelope is the space left after allowing for fittings. There is less room for the optics and battery. There is also less outer surface for solar cells and radiators. A standard enclosure can save time at the launch interface, but it leaves the spacecraft team with a different set of trade-offs.'],
    ['Keep the science requirement in view', 'Ask which measurement can fit first. Then work outward to its energy, temperature, data and pointing needs. A small spacecraft may produce a narrower image or use a different duty schedule. Decide whether that change still serves the science before settling on a platform.'],
  ],
  sources: [s.soaPlatforms('Spacecraft buses'), s.cds],
});

const cubesats = lesson({
  id: 'cubesat-standards-and-architecture', title: 'CubeSat standards and architectures',
  summary: 'Understand CubeSat form factors, dispenser interfaces and the trade between standard and custom buses.',
  outcome: 'Screen a payload against a standard form factor and name the launch-specific checks that remain.',
  prerequisites: [smallOpening.id],
  intuition: 'Can a box fit by volume yet jam in a doorway?',
  figureAfter: 'A standard envelope helps integration',
  conceptFigures: { 'Compare platform families': 'cube-fit' },
  concepts: [
    ['A standard envelope helps integration', 'A **CubeSat** uses a standardised small-spacecraft form factor. The **U** is a nominal size unit. One U is about 10 cm on a side, with specification drawings that include rails and external dimensions. A **dispenser** holds the spacecraft through launch and releases it into orbit. Use its approved drawing to check the space and mounting points for this mission.'],
    ['Compare platform families', 'A 6U form factor can have more instrument length than a 1U platform. A 12U form factor offers a wider face as well. A larger **ESPA-class** bus is sized for an adapter originally called the Evolved Expendable Launch Vehicle Secondary Payload Adapter. It can provide a different mass and volume class from a CubeSat. Check the actual interface for any candidate.'],
    ['Consider an integrated bus', 'An integrated bus may provide power, data, software and pointing as a package. Read the supplier’s operating assumptions and find where the mission needs independent evidence. Commercial parts can reduce development effort, with configuration, radiation and qualification work still needed for their use.'],
  ],
  examples: [['Screen a 12U option', 'The form-factor envelope is about 226 × 226 × 366 mm. An instrument 240 mm wide cannot fit aligned with either short axis even before structure or harness allowance. Its total volume could appear to fit while a required cross section fails.']],
  practice: [['Which document resolves a difference between a generic CubeSat drawing and the dispenser assigned to your launch?', 'Use the approved launch interface control document and its governing requirements. Record the applicable revision and confirm the proposed configuration with the launch provider.']],
  check: ['Which property needs a separate check even if total volume fits?', ['Clearances at the mounting and deployment interface', 'Total interior volume treated as free payload space', 'Overall envelope calculated from total volume alone'], 0, 'A volume total cannot establish local clearances, rails, available shape or deployment compatibility.'],
  sources: [s.cds, s.soaStructures('Table 6-1 CubeSat Dimensions'), s.soaPlatforms('Bus classes')],
});

const scaling = lesson({
  id: 'small-satellite-constraints', title: 'Power, heat and pointing in a small volume',
  summary: 'Compare surface area, mass and inertia when a spacecraft changes size.',
  outcome: 'Use scaling to explain why a small craft may need a different architecture.',
  prerequisites: [cubesats.id, 'reaction-wheels-and-magnetorquers'],
  intuition: 'Halve every side of a parcel. How much wrapping paper do you save?',
  figureAfter: 'Area and volume scale differently',
  figureId: 'scale-grid',
  conceptFigures: { 'Use exterior surface deliberately': 'face-use' },
  lab: 'body-scale',
  labPrompt: 'Start at full size. Predict how much inertia will remain, then halve every length. Compare the shares left for area, volume and inertia.',
  labModelNote: 'The cube illustrates the scale factor. The numbers describe an example spacecraft with a 2 m² exterior and 0.20 m³ inside.',
  concepts: [
    ['Area and volume scale differently', 'Area uses two lengths and volume uses three. **Square–cube scaling** says that if every linear dimension scales by a factor, surface area scales with its square and volume with its cube. At uniform density, mass follows volume. Under the same shape and density assumptions, moment of inertia scales with mass times length squared, so it follows the fifth power.'],
    ['Use exterior surface deliberately', 'A **body-mounted array** shares outward-facing panels with sensors, antennas and radiators. Useful solar area changes with pointing. A **deployable array** folds for launch and opens after release. It can add area while introducing mechanisms, flexible modes and new pointing or thermal constraints.'],
    ['Keep different payload sizes in mind', 'A scientific detector and its electronics may stay the same size and power even if the bus shrinks. Radiator area may then become scarce. Less total inertia can make a turn easier for the same torque, but wheel size, actuator noise, disturbances and sensor placement may change too.'],
  ],
  examples: [['Halve every linear dimension', 'An exterior area of 2 m² becomes 0.5 m². An internal volume of 0.20 m³ becomes 0.025 m³. Under uniform-density geometric scaling, a moment of inertia of 16 kg·m² becomes 0.50 kg·m². Those comparisons break if a large fixed instrument dominates the mass distribution.']],
  practice: [['If a payload keeps its original 20 W heat load and the effective radiator area falls to one quarter, what emitted heat flux is needed?', 'The needed net watts per square metre quadruple. Check a different radiator view, geometry, coating or imaging duty before assuming the old temperature result still applies.']],
  check: ['What happens to body-mounted cell area in the same orientation if every dimension halves?', ['It becomes one quarter', 'It becomes one eighth', 'It stays the same'], 0, 'The cells occupy an area, which scales with the square of linear dimension.'],
  sources: [s.soaPlatforms('Integrated buses'), s.soaPower('Solar arrays'), s.soaThermal('Small spacecraft thermal control')],
});

const coupledOpening = introduction({
  id: 'coupled-design-introduction', title: 'Why can’t each subsystem be designed alone?',
  summary: 'Follow a request for more science through the spacecraft’s shared resources.',
  preparation: 'Have your earlier mass, energy, thermal and data notes handy. The final practice combines them.',
  figureAfter: 'One improvement changes several budgets',
  figureId: 'extra-images',
  conceptFigures: { 'Check the spacecraft as a whole': 'whole-limit' },
  concepts: [
    ['One improvement changes several budgets', 'Budgets are coupled when changing one alters another. If Larkspur Concept takes images longer, it gets more science samples. The power system must supply the added energy, the thermal system must reject the added heat and onboard storage must hold the new images. If the downlink remains the same, the scientific benefit may never reach the ground.'],
    ['Check the spacecraft as a whole', 'Start with the orbit, science request and supplied station time. Estimate the resource demands, compare each with a limit and identify the tightest one. Change one design choice at a time, then recalculate together. A reviewer should be able to see which change helped which limit.'],
  ],
  sources: [s.seh('Technical Assessment and Decision Analysis')],
});

const coupling = lesson({
  id: 'tracing-subsystem-coupling', title: 'Tracing coupling between subsystems',
  summary: 'Use an N² diagram to connect resource flows and spot feedback across subsystem boundaries.',
  outcome: 'Trace two effects of more imaging to the design constraints they can tighten.',
  prerequisites: [coupledOpening.id],
  intuition: 'What else changes when a radio stays on longer?',
  figureAfter: 'Read the matrix from producer to receiver',
  conceptFigures: { 'Follow the demand in more than one direction': 'longer-contact' },
  concepts: [
    ['Read the matrix from producer to receiver', 'A **coupling** is a dependency in which a change in one subsystem affects another. An **N² diagram** puts the same N systems along both axes. In this course, each row is a producer or requester and each column is the receiver. Read across a row to find what receives the output. An entry away from the diagonal names what crosses the boundary. A blank cell shows no flow represented in this view.'],
    ['Follow the demand in more than one direction', 'More imaging increases electrical load and heat. A larger solar array can supply the load but adds mass and a surface for external disturbances. A larger radiator can reduce hot-case temperature and increase cold-case heater demand. The heater then asks for more energy, a feedback path to the power budget.'],
    ['Name the design driver', 'A **design driver** is a requirement or condition with a strong influence on the design. The driver can change as the design changes. More capacity in one part of the system only increases usable science if the other limits still allow it.'],
  ],
  examples: [['Trace a communications change', 'A proposal adds contact time to recover daily data margin. The transmitter stays on longer, increasing average power and heat. The ground team supplies the new contact duration, and the spacecraft team checks that the bus can support it.']],
  practice: [['More solar area makes the array meet its power target. Name a new concern along the pointing path.', 'Area and its lever arm can increase solar-pressure or drag torque, and larger panels can change inertia and flexibility. The pointing team needs the updated geometry to check the wheel and controller.']],
  check: ['Where does the extra heater demand feed back after enlarging the radiator?', ['Into received power for the same radio signal', 'Into spacecraft power and battery energy', 'Into eclipse duration for the same orbit'], 1, 'Electrical heating uses energy, so the revised thermal decision changes the energy budget.'],
  sources: [s.seh('Interface Management and Decision Analysis')],
});

const trade = lesson({
  id: 'coupled-resource-trade', title: 'A coupled resource trade',
  summary: 'Find which constraint binds and retest alternatives when a subsystem choice changes.',
  outcome: 'Compare normalised margins, explain the binding constraint and find a feasible science option.',
  prerequisites: [coupling.id, 'orbit-energy-balance', 'single-node-thermal-balance', 'data-volume-and-downlink'],
  relevance: 'Optional refresher [Trade studies](#course/systems-engineering/trade-studies).',
  lab: 'coupled-trade',
  labPrompt: 'Start at six imaging minutes per orbit and identify the smallest margin. Raise imaging to ten minutes and find the failing check. Treat 40 contact minutes as a new supplied scenario, with 0.50 m² array area, 130 Wh battery and 0.06 m² radiator. Compare the five checks.',
  labModelNote: 'Availability of contact minutes is supplied externally. The model combines average thermal and transmitter loads with a three-orbit charge check. Array sizing and battery recharge use the same path losses.',
  intuition: 'Can we take more pictures and still bring every one home?',
  figureAfter: 'Set the goal and preserve all the limits',
  figureId: 'science-load',
  conceptFigures: { 'Put headroom on a comparable scale': 'binding-bars', 'Use the same energy path in both checks': 'energy-path' },
  concepts: [
    ['Set the goal and preserve all the limits', 'The design goal is imaging time delivered to the ground. Choose imaging minutes, array area, battery capacity and radiator area. The available daily contact is a supplied ground scenario. A model is **feasible** when it passes each of the mass, array, battery, temperature and data checks together.'],
    ['Put headroom on a comparable scale', `Headroom is the amount left before reaching a limit. A **normalised margin** expresses distance to a limit relative to a stated scale. The model starts at the 83.355 kg predicted mass from the itemised budget. It holds 79.905 kg fixed and varies the baseline 3.45 kg assigned to the array, battery and adjustable radiator.

- **Mass.** Divide spare reserve by required reserve. The extra 2.145 kg from the mass lesson gives 2.145 ÷ 9.5 ≈ 22.6%. The earlier 12.3% divided all 11.645 kg of remaining mass by the 95 kg allocation.
- **Array.** Divide available array power by required power and subtract one.
- **Battery.** Divide unused depth of discharge by allowed depth.
- **Temperature.** Divide the gap below the upper limit by the width of the allowed temperature range.
- **Data.** Divide daily downlink capacity by daily production and subtract one. At ten imaging minutes per orbit, 172.8 ÷ 180.66 − 1 ≈ −4.35%.

The **binding constraint** is the one with the smallest normalised margin in this study. Negative margin signals failure. The chosen scales influence which positive margin appears smallest.`],
    ['Use the same energy path in both checks', 'The 48 W base load includes 8 W of payload standby. Sunlit array output passes through a direct path at 85% efficiency. Charging and discharging add factors of 85% and 90%, so array-to-eclipse-load efficiency is 65.025%. The three-orbit trace starts full and may shunt surplus on its first sunlit interval even if later cycles fail to recharge.'],
    ['Use sensitivity to plan the next iteration', '**Sensitivity** describes how much an output changes in response to a changed input. Keep a baseline, change one assumption at a time and record how the constraints move. Then evaluate the chosen combination under a harder case, such as shorter available contact or lower end-of-life output.'],
  ],
  examples: [['The data limit at ten minutes', 'Here we keep more digits than in the first data estimate. About 15.055 orbits per day × 10 min × 60 s/min × 20 Mbit/s ÷ 1,000 ≈ 180.66 Gbit/day. With 32 contact minutes at 100 Mbit/s and payload fraction 0.90, capacity is 172.8 Gbit/day. The shortfall is about 7.86 Gbit/day and the normalised data margin is about −4.35%.']],
  practice: [['With 40 contact minutes per day, a 100 Mbit/s link and 90% payload efficiency, what is the new daily downlink capacity?', '40 min × 60 s/min × 100 Mbit/s × 0.90 = 216,000 Mbit, or 216 Gbit/day. This could cover 180.66 Gbit/day, provided that geometry, the link and the other spacecraft budgets support the new scenario.']],
  check: ['Which change attacks a persistent daily data deficit directly?', ['More buffer storage at the same rates', 'A larger reaction wheel', 'More usable contact or fewer daily science bits'], 2, 'Storage delays overflow. Net daily balance changes when delivered or generated bits change.'],
  sources: [s.seh('Technical Assessment and Decision Analysis'), s.smad('Spacecraft Design and Sizing')],
});

const designReview = lesson({
  id: 'larkspur-design-review', title: 'Reviewing Larkspur Concept’s conceptual design',
  summary: 'Present a reproducible recommendation with margins, evidence and open risks.',
  outcome: 'Separate supported conceptual findings from unresolved verification needs.',
  prerequisites: [trade.id, 'lifecycle-and-end-of-life', 'environmental-testing'],
  intuition: 'Would you sign off more imaging before the station confirms extra time?',
  figureAfter: 'Give the reviewer a reproducible case',
  figureId: 'review-pair',
  conceptFigures: { 'Choose with conditions': 'conditional-link' },
  concepts: [
    ['Give the reviewer a reproducible case', 'Record the exact settings with each result so someone else can repeat it. A short review package states science and vehicle assumptions, configuration, inputs, model outputs and margins. It names the controlling requirement and one comparison that changed the recommendation. Link each conclusion to a calculation, observation or test and include the configuration for which it holds.'],
    ['State the design maturity', '**Design maturity** describes how complete and evidenced the design is. At concept level, simplified budgets screen alternatives. Thermal gradients, flexible-body pointing, launcher interaction and end-of-life ageing still need analysis or test before approval. Put each **open item** on a list with an owner, evidence needed and decision it could change.'],
    ['Choose with conditions', 'Recommend a candidate and state the conditions under which it remains feasible. If the candidate depends on an unconfirmed contact window, record the ground team’s action and a fallback imaging schedule. If the limiting margin is small, show how results move with a changed input.'],
  ],
  examples: [['Present the baseline and its contrast', 'Report the six-minute case with 0.45 m² array, 120 Wh battery, 0.05 m² radiator and 32 minutes of contact per day. Record the minimum modelled margin and the ten-minute case that fails on downlink. Propose a lower imaging duty if the longer contact scenario lacks supporting evidence.']],
  practice: [['The single-node temperature estimate is acceptable, but the optical alignment requirement is open. Which evidence would move the review forward?', 'Use a thermal and structural model that resolves gradients at the optics and tracker. Compare it with a representative alignment measurement over temperature. Tie the resulting distortion to the pointing allocation.']],
  check: ['Which item belongs next to each reported margin?', ['The corresponding requirement, assumptions and remaining verification', 'Only the number of significant figures', 'The design team’s preferred option without its comparison'], 0, 'A margin is meaningful against a particular requirement and set of assumptions. Open checks tell the reviewer what evidence remains.'],
  sources: [s.seh('Technical Reviews, Technical Assessment and Decision Analysis')],
});

export const smallSatellites = [smallOpening, cubesats, scaling];
export const coupledDesign = [coupledOpening, coupling, trade, designReview];
