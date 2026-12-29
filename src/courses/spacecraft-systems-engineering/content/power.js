import { introduction, lesson, math } from './lesson.js';
import { sources as s } from './sources.js';

const opening = introduction({
  id: 'electrical-power-introduction',
  title: 'Where does Larkspur Concept get energy in the dark?',
  summary: 'Trace the path from sunlight through the solar array and battery to the spacecraft loads.',
  preparation: 'Recall that watts measure a rate and watt-hours measure energy. The earlier mode budget shows how to multiply power by time.',
  intuition: 'What powers a solar lamp after sunset?',
  figureAfter: 'Collect, store and deliver electricity',
  conceptFigures: { 'A sequence of resource checks': 'power-check' },
  concepts: [
    ['Collect, store and deliver electricity', 'Larkspur Concept must keep its electronics and instrument within their temperature limits through eclipse. The spacecraft cannot collect sunlight there, yet the flight computer and some heaters must stay on. The **solar array**, a set of electricity-producing cells, supplies daytime loads and charges the **battery**, which stores energy for the dark part of the orbit. A **regulator** keeps the supply voltage suitable for the equipment.'],
    ['A sequence of resource checks', 'First find how long the spacecraft is in darkness. Then estimate how much energy the battery supplies, and whether it can recharge before the next dark period. Finally check whether a fault in one branch can interrupt the whole spacecraft. Each check answers a different engineering question.'],
  ],
  sources: [s.soaPower('Introduction and power management')],
});

const eclipse = lesson({
  id: 'sunlight-and-eclipse', title: 'Sunlight, eclipse and the beta angle',
  summary: 'Estimate the fraction of a circular orbit in Earth’s shadow.',
  outcome: 'Use orbit altitude and a supplied solar beta angle to interpret eclipse duration.',
  prerequisites: [opening.id],
  relevance: 'Optional refresher [Orbit regimes](#course/orbital-mechanics-space-systems/orbit-regimes).',
  lab: 'eclipse-geometry',
  labPrompt: 'At 550 km, move the beta angle from 0° to 60°. Then try 70° and explain why the eclipse disappears.',
  labModelNote: 'Beta angle is supplied by orbit analysis. The shadow is cylindrical, with a sharp boundary.',
  intuition: 'A lamp behind a ball goes dark. What if you lift its path?',
  figureAfter: 'Draw the shadow in the orbit plane',
  conceptFigures: { 'An external angle changes the dark interval': 'beta-section', 'Convert a fraction to minutes': 'shadow-minutes' },
  concepts: [
    ['An external angle changes the dark interval', 'On one orbit Larkspur Concept spends about 36 minutes in darkness. At a different Sun angle the same orbit is in shadow for about 21 minutes. The **solar beta angle** is the angle between the direction to the Sun and the orbit plane. The lab uses the size of that angle on either side of the plane. As its magnitude grows, the circular orbit clips a shorter chord of the shadow.'],
    ['Draw the shadow in the orbit plane', 'An **eclipse** is passage through the shadow. The **umbra** is full shadow and the **penumbra** is partial shadow. Approximating the Sun’s rays as parallel creates a cylindrical umbra and drops the penumbra. At zero beta the orbital arc in shadow subtends twice the angle whose sine is Earth radius divided by orbital radius. Raising beta tilts the orbit away from the cylinder. The eclipse vanishes at the **critical beta angle**, the arcsine of that radius ratio.'],
    ['Convert a fraction to minutes', math`For a circular orbit, the period is $T_{orb}=2\pi\sqrt{r^3/\mu}$. Here $r$ is orbital radius in km (altitude plus Earth radius), $\mu$ is Earth’s gravitational parameter in km³/s² and $T_{orb}$ is in seconds with those inputs. Multiply the period by the fraction of the orbit in shadow. At zero beta that fraction is $\arcsin(R_E/r)/\pi$, with Earth radius $R_E$ in km and the arcsine in radians.`],
  ],
  examples: [['Larkspur Concept at zero beta', 'At 550 km the orbital radius is 6,928.137 km. The period is 95.65 min and the zero-beta fraction is about 0.372. Thus 95.65 min × 0.372 ≈ 35.6 min in shadow. At 60° beta the model gives about 20.5 min.']],
  practice: [['The critical beta angle is about 67° at 550 km. What eclipse duration does the model give at −70°?', 'Zero minutes. The magnitude is 70°, so the orbit misses the cylindrical shadow whichever side of the plane the Sun is on.']],
  check: ['What changes if beta moves farther from zero at fixed circular altitude?', ['The eclipse stays fixed by orbit altitude', 'The eclipse grows toward half an orbit', 'The eclipse shortens toward zero'], 2, 'The plane tilts away from the shadow. The period depends on orbit radius and gravity.'],
  sources: [s.earth, s.smad('Power systems and eclipse geometry'), s.mit('Orbital Mechanics')],
});

const array = lesson({
  id: 'solar-array-sizing', title: 'Sizing a solar array',
  summary: 'Size collecting area for daytime loads, eclipse recharge and end-of-life output.',
  outcome: 'Calculate required sunlit array power and divide by available end-of-life watts per square metre.',
  prerequisites: [eclipse.id, 'power-modes-and-energy'],
  intuition: 'Why might a panel need to supply more than the spacecraft’s peak load?',
  figureAfter: 'Daylight must pay for night',
  figureId: 'split-sun',
  conceptFigures: { 'Use output late in the mission': 'cell-fade' },
  lab: 'panel-tilt',
  labPrompt: 'Tilt the panel from face-on to 60°. What happens to the area needed? Try 90° as well.',
  labModelNote: 'The side view shows the same panel at each angle. The readout gives the area you would need at that tilt.',
  concepts: [
    ['Daylight must pay for night', 'The spacecraft draws 90 W during imaging, which lasts only part of the orbit. The array supplies daytime energy and makes enough extra to recharge the battery used in eclipse. A **path efficiency** is the fraction of input energy that reaches the load. The stored path usually loses more energy than the direct one. The earlier example used one orbit with four minutes of contact. For sizing, spread 32 daily contact minutes over 15.05 orbits. That gives about 2.13 minutes per orbit. Over 60.04 minutes of sunlight the average load is 48 + (42 × 6 + 30 × 2.13) ÷ 60.04 ≈ 53.26 W.'],
    ['Convert the orbit budget to array watts', math`Add daytime and eclipse energy after accounting for their losses, then divide by sunlit duration. $P_{array}=(P_d t_d/X_d+P_e t_e/X_e)/t_d$. Here $P_{array}$ is required sunlit generation in W, $P_d$ and $P_e$ are average loads in W, $t_d$ and $t_e$ are sunlit and eclipse minutes and $X_d$ and $X_e$ are dimensionless path efficiencies. The durations use the same units.`],
    ['Use output late in the mission', '**Beginning of life** describes new hardware. **End of life** describes hardware after the assumed operating duration. Multiply the sunlight power reaching each square metre by cell efficiency, a loss factor for packing and other initial losses, the cosine of incidence from the array normal, and a lifetime degradation factor. This gives watts per square metre. Divide the required power by that output to get illuminated collecting area.'],
  ],
  examples: [['Larkspur Concept at five years', 'Daytime load is 53.26 W for 60.04 min and eclipse load is 48 W for 35.61 min. Using direct efficiency 0.85 and stored efficiency 0.65, (53.26 × 60.04 / 0.85 + 48 × 35.61 / 0.65) W·min ÷ 60.04 min ≈ 106.5 W. This exceeds the 90 W spacecraft peak because the array must also recharge the battery and cover losses. With the panel facing the Sun, the output per square metre is 1,361 W/m² × 0.30 × 0.77 × 0.9725⁵ ≈ 273.5 W/m². Required area is about 0.39 m² before additional margin.']],
  practice: [['At a fixed angle 60° from the array normal, what collecting area replaces 0.39 m² at normal incidence?', 'The projected area is multiplied by cos 60° = 0.5. Double the collecting area to 0.78 m² if every other factor stays fixed.']],
  check: ['Which single change raises the required array output for the same loads and durations?', ['Higher loss along the stored energy path', 'Higher direct-path efficiency', 'Higher end-of-life cell efficiency'], 0, 'Larger stored-path losses mean the array must supply more energy to deliver the same eclipse energy.'],
  sources: [s.soaPower('Solar arrays and power generation'), s.earth],
});

const batteries = lesson({
  id: 'batteries-and-depth-of-discharge', title: 'Batteries, depth of discharge and cycle life',
  summary: 'Size battery energy from eclipse load and usable depth of discharge.',
  outcome: 'Calculate nameplate capacity and explain the separate lifetime and power checks.',
  prerequisites: [array.id],
  lab: 'energy-balance',
  labPrompt: 'Use the spacecraft case of 48 W for 35.6 minutes, up from 16 W in the worked example. Reduce capacity from 120 to 100 Wh. Does it still meet the 30% limit? Compare the different charge fractions at the same eclipse energy.',
  labModelNote: 'Fixed efficiency and nameplate capacity. Cell ageing and thermal effects need separate evidence.',
  intuition: 'Why keep a reserve on a rechargeable torch?',
  figureAfter: 'Protect the usable part of the battery',
  figureId: 'charge-slice',
  conceptFigures: { 'Divide by the usable fraction': 'nameplate' },
  concepts: [
    ['Protect the usable part of the battery', 'Larkspur Concept’s battery keeps selected equipment alive in darkness. **State of charge** is the stored energy as a fraction of full capacity. **Depth of discharge** is the fraction taken out of a full battery. A project might allow 30% per eclipse so that the battery has reserve and is less heavily cycled.'],
    ['Divide by the usable fraction', math`At a constant eclipse load, the load uses power times time. A battery loses more than that when discharge efficiency is below one. Nameplate capacity must satisfy $C \ge P_e t_e/(\eta_d D)$, where $C$ is in Wh, $P_e$ is in W, $t_e$ is in hours, $\eta_d$ is discharge efficiency and $D$ is allowed depth of discharge as a fraction.`],
    ['Check power and cycles separately', '**Cycle life** is the number of charge and discharge cycles before the battery reaches a stated loss of capacity or performance. At one eclipse per 95.65 min, five years gives about 27,500 cycles. Ageing also depends on temperature, depth of discharge and charge rate. Cell testing and pack data need to cover the selected conditions. Check that the pack can also deliver peak current.'],
  ],
  examples: [['Independent eclipse sizing case', 'A 16 W load for 36 min uses 16 W × 0.60 h = 9.60 Wh. At 90% efficiency the battery loses 10.67 Wh. With 20% allowed depth of discharge, the minimum nameplate capacity is 10.67 Wh ÷ 0.20 = 53.33 Wh before reserve or degradation.']],
  practice: [['For Larkspur Concept, estimate battery capacity for a 48 W load, 35.6 min eclipse, 90% efficiency and 30% allowed discharge.', 'The load uses 48 W × (35.6/60) h = 28.48 Wh. Divide by 0.90 and 0.30 to get about 105.5 Wh.']],
  check: ['At unchanged load and eclipse duration, what happens when allowed depth of discharge falls from 40% to 20%?', ['Required capacity doubles', 'Required capacity halves', 'Required capacity is unchanged'], 0, 'The battery must deliver the same energy from half the permitted fraction.'],
  sources: [s.soaPower('Energy storage and batteries')],
});

const distribution = lesson({
  id: 'power-regulation-and-distribution', title: 'Power regulation, distribution and protection',
  summary: 'Trace regulation and branch isolation from the array and battery to the loads.',
  outcome: 'Choose branch protection and describe the effect of a fault on the remaining bus.',
  prerequisites: [batteries.id],
  intuition: 'A faulty toaster trips one circuit. Why do the lights stay on?',
  figureAfter: 'Organise the power paths',
  figureId: 'branch-break',
  conceptFigures: { 'Coordinate switches and grounding': 'trip-pulse' },
  concepts: [
    ['Organise the power paths', 'If the radiometer shorts, Larkspur Concept still needs its flight computer. A **branch** is one route from the main supply to a load. A **power bus** is the shared supply that feeds multiple loads. A **regulated bus** maintains a target voltage over its specified conditions. On an unregulated bus the voltage varies within a range and each load may need a converter. Define the voltage and transient limits at each connector.'],
    ['Match the array to the electrical load', 'In **direct energy transfer**, the bus or battery largely sets the array operating voltage and unused power may be diverted through a path called a shunt. A **maximum power point tracker** varies array current and voltage to extract more power as light and cell temperature change. Its converter also has losses, switching noise and limits.'],
    ['Coordinate switches and grounding', 'A **latching current limiter** can switch off a branch that draws too much current and leave it off until a deliberate reset. Fuses, switches and limits should isolate the failing branch before the upstream supply trips. A grounding plan defines where return current and fault current flow so that sensitive measurements keep a stable reference.'],
  ],
  examples: [['Read a switch limit', 'At a steady 28 V the imaging camera draws 50 W ÷ 28 V ≈ 1.79 A once running. Suppose a capacitor draws a start pulse of 2 A for 10 milliseconds. A switch set to trip immediately at 1.9 A would cut the power before the camera could start. Measure the start-up current and duration before selecting the threshold and delay.']],
  practice: [['A radiometer short opens the upstream bus protection before its branch trips. Which property of the protection design failed?', 'The devices are not coordinated. The branch should clear its fault within a time and current range that keeps the upstream supply alive. Verify that sequence on the integrated power system.']],
  check: ['Which test best verifies branch isolation?', ['Measure an open-circuit solar panel voltage', 'Trigger a branch fault while monitoring essential bus loads', 'Increase the transmitter’s data rate'], 1, 'The test checks the actual interaction between branch protection, the source and the loads that must remain powered.'],
  sources: [s.soaPower('Power management and distribution')],
});

const energy = lesson({
  id: 'orbit-energy-balance', title: 'Simulate the energy balance over an orbit',
  summary: 'Follow stored charge through repeated sunlight and eclipse and investigate gradual depletion.',
  outcome: 'Diagnose whether recurring operation restores charge, respects depth limits and leaves surplus energy.',
  prerequisites: [distribution.id, batteries.id],
  lab: 'energy-balance',
  labPrompt: 'Reduce array power at the bus from 115 W to 85 W. Follow the charge at the end of each daylight period and at each sunrise. How does a failing recharge appear before the battery empties?',
  labModelNote: 'This timeline uses fixed 90% charge and discharge efficiencies after bus power and constant loads in each phase.',
  intuition: 'A phone works through one night. Will a short daily charge keep it going?',
  figureAfter: 'Start with a time line',
  figureId: 'charge-slope',
  conceptFigures: { 'Read three different outcomes': 'recharge-race' },
  concepts: [
    ['Start with a time line', 'A battery can survive one eclipse and still run down across a day. More generation closes the gap only if it replaces all the energy lost, including charging losses. Track stored energy as night draws it down and excess array power restores it in sunlight. Draw at the load power divided by discharge efficiency. Charge at the excess of array power over the daytime load, multiplied by charge efficiency.'],
    ['Read three different outcomes', 'The lowest charge checks the depth policy. The charge at the end of daylight shows recovery. Over several orbits a falling sequence of daylight peaks reveals an energy deficit. A **shunt** bypasses unused generation when the battery is full and the array would otherwise provide more than the loads need.'],
    ['Connect the budget to a decision', 'A larger battery reduces the fraction used per eclipse and can buy time during a persistent deficit. Bringing the average energy balance above zero requires more generated energy or fewer loads. Confirm the area, ageing and pointing assumptions used to estimate array output before choosing either change.'],
  ],
  examples: [['Recharge from the daylight surplus', 'The earlier 106.5 W was measured at the panel. About 106.5 × 0.85 = 90.5 W reaches the bus. This lab starts at the bus and assumes slightly lower battery losses. It breaks even at about 53 + 31.64 ÷ 0.9 = 88.2 W over one hour of sunlight. At 94 W available and 53 W load for 60 min, a 90% efficient charger stores (94 − 53) W × 1 h × 0.9 = 36.9 Wh if room is available. The 48 W eclipse load for 35.6 min draws 31.6 Wh at 90% discharge efficiency. So the battery can regain the energy lost in each repeat.']],
  practice: [['If daytime stores 26 Wh and night draws 32 Wh, what happens over three complete repeated cycles below the charge ceiling?', 'Stored energy falls 6 Wh per orbit, for 18 Wh over three orbits, provided enough energy remains to supply the loads. The trend signals a generation or load problem.']],
  check: ['Which change fixes a persistent energy deficit by itself, assuming any increase in sunlight generation covers the shortfall?', ['More capacity at the same load and generation', 'More sunlight generation at the same load', 'A lower depth-of-discharge policy at the same capacity'], 1, 'More generation changes daily energy balance. Capacity and policy alter the usable buffer.'],
  sources: [s.soaPower('Energy storage and power management'), s.smad('Power systems')],
});

export const electricalPower = [opening, eclipse, array, batteries, distribution, energy];
