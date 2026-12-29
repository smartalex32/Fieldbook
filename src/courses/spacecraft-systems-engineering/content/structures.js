import { introduction, lesson, math } from './lesson.js';
import { sources as s } from './sources.js';

const opening = introduction({
  id: 'structures-and-launch-introduction',
  title: 'What does launch do to a spacecraft?',
  summary: 'Follow the forces and motions that a spacecraft structure must carry through launch.',
  preparation: 'You will multiply mass by acceleration and read material properties in a table.',
  intuition: 'What happens to a camera mount on a bumpy ride?',
  figureAfter: 'Carry the instrument through launch',
  figureId: 'bracket-load',
  conceptFigures: { 'Three ways to move a bracket': 'bracket-bend' },
  concepts: [
    ['Carry the instrument through launch', 'Larkspur Concept can take sharp images only if its mirrors and detector stay lined up. Alignment means the mirror sends light to the intended part of the detector. During launch, the rocket pushes on the base of the spacecraft. The structure carries that push through its brackets and attachments to the radiometer. A loose attachment or a bent bracket can spoil the measurement even if the electronics still work.'],
    ['Three ways to move a bracket', 'Think of a cup in a moving car. During steady acceleration it pushes against the holder. On a rough road it shakes repeatedly. At a sharp bump it gets one brief jolt. A launcher imposes comparable kinds of motion, and loud sound can also shake lightweight panels. Engineers ask separately how the structure moves and whether it can carry the loads.'],
  ],
  sources: [s.gevs('Mechanical verification'), s.soaStructures('Structures')],
});

const loads = lesson({
  id: 'launch-loads', title: 'Quasi-static loads, vibration, acoustics and shock',
  summary: 'Distinguish steady acceleration, repeated vibration, sound pressure and brief shock.',
  outcome: 'Convert launcher acceleration to a force and identify the evidence needed for each load type.',
  prerequisites: [opening.id],
  relevance: 'Optional refresher [Impact and vibration](#course/mechanical-engineering-materials-science/impact-and-vibration).',
  intuition: 'Why is a case harder to hold when a lift starts upwards?',
  figureAfter: 'Different inputs excite different motion',
  conceptFigures: { 'Turn acceleration into a load': 'base-force' },
  concepts: [
    ['Turn acceleration into a load', 'As the rocket accelerates upwards, each part presses down on its support. You feel heavier in a lift that starts upwards for the same reason. A 95 kg spacecraft experiences several times its Earth weight during some parts of launch. A **load factor** gives acceleration in multiples of standard gravity, 9.80665 m/s². A load factor of six means six times the force of weight at standard gravity. A **quasi-static load** is a slow-enough change that the engineer can approximate it as a steady force. Multiply the supported mass in kilograms by acceleration in metres per second squared to find force in newtons.'],
    ['Different inputs excite different motion', 'A **sinusoidal vibration** repeats at a chosen frequency. A **random vibration** has motion spread across many frequencies and is described statistically. **Acoustic loads** are fluctuating sound pressures that act on surfaces. **Shock** is a brief impulsive event, such as a separation latch release, that can excite high frequencies. The same part can respond very differently to these inputs.'],
    ['Start from the launch interface', 'Use the launch provider’s interface documentation for directions, load combinations and spectra, which describe the intensity across frequencies. Follow each force from the instrument through its attachment to the launch interface. A maximum acceleration alone cannot tell you the vibration response. A model that includes both vehicles may be needed if their motions interact strongly.'],
  ],
  examples: [['Axial load', 'For an illustrative 6 times standard gravity along the launch axis, 95 kg × 6 × 9.80665 m/s² = 5.59 kN. This is the steady-equivalent axial load at the base of the idealised spacecraft.']],
  practice: [['A 12 kg instrument sees a quasi-static lateral load factor of 2.5. What force does its bracket carry in the lateral direction?', 'Multiply 12 kg × 2.5 × 9.80665 m/s² = 294 N. The force acts sideways through the instrument attachment.']],
  check: ['Which input best characterises a brief latch release?', ['Steady axial acceleration', 'A shock spectrum', 'Continuous acoustic pressure'], 1, 'The release is brief and excites transient motion across frequencies. The shock spectrum characterises that response.'],
  sources: [s.gevs('Mechanical verification'), s.mit('Launch Systems and Spacecraft Structures')],
});

const stiffness = lesson({
  id: 'stiffness-and-natural-frequency', title: 'Stiffness and natural frequency',
  summary: 'Use a spring and mass to estimate the first lateral and axial frequencies.',
  outcome: 'Estimate a natural frequency and compare it with a supplied launcher interface requirement.',
  prerequisites: [loads.id],
  lab: 'structure-frequency',
  labPrompt: 'Start at the default design and record its lateral frequency. Reduce the height of the centre of mass from 0.80 m to 0.65 m. Is the estimate now at least 25 Hz?',
  labModelNote: 'The massless tube and single supported mass omit joints, local modes and launcher interaction.',
  intuition: 'Pluck a ruler over a desk edge. What happens when less sticks out?',
  figureAfter: 'Displace a mass and let it go',
  figureId: 'spring-wave',
  conceptFigures: { 'A spring estimate': 'height-frequency' },
  concepts: [
    ['Displace a mass and let it go', 'Larkspur Concept’s launcher asks for a first lateral frequency of at least 25 Hz in this case. A flexible support acts like a spring. **Stiffness** is force divided by the displacement it causes. The **natural frequency** is how fast the supported mass oscillates when nudged and released. The lowest such pattern of motion is the **fundamental mode**.'],
    ['A spring estimate', math`A heavier mass responds more slowly. A stiffer support pulls it back faster. The single-spring estimate is $f_n=\sqrt{k/m}/(2\pi)$, where $f_n$ is frequency in hertz, $k$ is stiffness in N/m and $m$ is mass in kg. For a long tube fixed at one end, the sideways stiffness is $k=3EI/L^3$. Here $E$ is elastic modulus in pascals (Pa), $I$ is the section’s second moment of area in m⁴ and $L$ is height in m. Moving the mass nearer the base has a strong effect because height is cubed.`],
    ['Frequency is an interface check', 'If a launcher motion and a spacecraft mode occur at similar frequencies, the response can grow. This exchange of motion is **dynamic coupling**. A frequency requirement screens designs early. A model or test that includes attachments and load paths is needed to substantiate the estimate.'],
  ],
  examples: [['Screen the baseline', 'At a lateral stiffness of 1.98 MN/m and an illustrative supported mass of 100 kg, √(1.98 × 10⁶ N/m ÷ 100 kg) ÷ (2π) is about 22.4 Hz. This is 2.6 Hz below the 25 Hz requirement.']],
  practice: [['At the same mass, how much must stiffness increase to move from 20 Hz to 25 Hz?', 'Square the target frequency ratio because frequency scales with the square root of stiffness. (25 Hz / 20 Hz)² = 1.5625, so stiffness must rise by about 56%.']],
  check: ['Which change raises the tube model’s lateral frequency when everything else is held fixed?', ['Increase the supported mass', 'Increase the height of the mass', 'Increase the radius of the tube'], 2, 'Increasing radius moves material away from the bending axis and increases the section’s second moment of area.'],
  sources: [s.gevs('Structural verification'), s.fss('Spacecraft structures')],
});

const strength = lesson({
  id: 'strength-and-margins-of-safety', title: 'Strength, factors of safety and margin of safety',
  summary: 'Check stress against an allowable and keep stiffness, yield and buckling as separate checks.',
  outcome: 'Calculate a margin of safety for a stated load, allowable and factor of safety.',
  prerequisites: [stiffness.id],
  relevance: 'Optional refresher [Structural loads and safety](#course/mechanical-engineering-materials-science/structural-loads-and-safety).',
  lab: 'structure-frequency', labOptions: { view: 'stress' },
  labPrompt: 'Compare the default yield and frequency decisions. Increase wall thickness from 1.5 to 2 mm. Does the frequency reach 25 Hz? How much mass did you add?',
  labModelNote: 'The example uses assumed material values and an illustrative factor. Buckling and connection failures need separate analyses.',
  intuition: 'Can a tube be strong enough yet shake too much?',
  figureAfter: 'Different ways a tube can fail',
  figureId: 'tube-fail',
  conceptFigures: { 'Check one failure mode at a time': 'stress-margin' },
  concepts: [
    ['Different ways a tube can fail', 'A **stress** measures force per unit area. An axial push along the tube squeezes the whole wall. A sideways push bends it and squeezes one side more. The tube may be flexible but stay elastic, which means it springs back after the load leaves. If stress reaches **yield**, the metal starts to deform permanently. At higher loads it may break. A thin wall under compression can also **buckle**, which means its shape suddenly collapses sideways even though the material has not yielded.'],
    ['Check one failure mode at a time', math`Combine axial and bending stress on the most compressed side for the stated load pair. The **factor of safety** increases the applied stress before it is compared with the allowable. The **margin of safety** is $MS=\sigma_a/(FS\,\sigma)-1$, where $\sigma_a$ is allowable stress in Pa, $\sigma$ is applied stress in Pa and $FS$ is the dimensionless factor of safety. A positive margin passes this check. Choose the factors and allowables from the project rules, including the failure mode and material condition.`],
    ['Ask what the result covers', 'A positive yield margin for the tube base tells you about that section under that load pair. The fasteners, bonded joints, local wall buckling and vibration fatigue may still govern. Carry the load assumptions and location forward with the reported margin.'],
  ],
  examples: [['Illustrative metal yield check', 'The axial load is 100 × 6 × 9.80665 ≈ 5,884 N. Spread over 942.48 mm² of wall, it gives 6.24 N/mm², or 6.24 megapascals (MPa). The beam model adds 33.30 MPa from bending on the compressed side. Together they give 39.54 MPa. With an assumed yield strength of 503 MPa and an illustrative factor of 1.25, 503 MPa ÷ (1.25 × 39.54 MPa) − 1 = 9.18. This is a screening calculation for the metal at the base.']],
  practice: [['A lug sees 200 MPa and the allowable is 240 MPa. What is the margin using a factor of 1.25?', 'The factored stress is 250 MPa. The dimensionless margin is 240 MPa ÷ 250 MPa − 1 = −0.04, so the lug fails that check.']],
  check: ['The thin tube passes yield in a single static compression case. Which separate failure mode can still govern this case?', ['Buckling under the compressive load', 'Fatigue from repeated thermal cycling', 'Creep during prolonged high-temperature operation'], 0, 'Buckling is a geometric instability and can happen below yield.'],
  sources: [s.std5001, s.gevs('Structural verification')],
});

const materials = lesson({
  id: 'spacecraft-materials', title: 'Choosing spacecraft materials',
  summary: 'Compare stiffness per mass, thermal distortion, contamination and mechanism constraints.',
  outcome: 'Choose evidence to compare materials for a payload mount.',
  prerequisites: [strength.id],
  intuition: 'Why leave space between railway rails?',
  figureAfter: 'Material and shape both matter',
  figureId: 'specific-bars',
  conceptFigures: { 'Keep the optics aligned': 'warm-joint' },
  lab: 'rod-expansion',
  labPrompt: 'Warm both rods by 25 K, then cool them by 25 K from their original temperature. Which tip travels further?',
  labModelNote: 'These assumed metals expand by 23.4 and 8.6 parts per million of their original length per kelvin.',
  concepts: [
    ['Material and shape both matter', 'Larkspur Concept’s optics bracket needs to be light and stiff. **Specific stiffness** compares how stiff a material is with how dense it is. Divide its elastic modulus, a measure of resistance to stretching, by its density. It is a useful first comparison when shapes and loads are similar. Specific strength compares a strength value to density. Joint geometry, the load direction and the way a laminate is laid up can change the ranking.'],
    ['Keep the optics aligned', 'The **coefficient of thermal expansion** says how much of the original length a rod gains per kelvin (K) of warming. A temperature change of 1 K equals a change of one degree Celsius. A long aluminium member and a low-expansion optical bench can move by different amounts as temperature changes. A mount can allow motion in one direction while holding pointing in the others. If the motion is restrained, stress can build instead.'],
    ['Account for contamination and motion', '**Outgassing** is the release of vapour from a material. Some of that vapour can condense on a cold mirror or detector. Check the actual material and process used, including adhesive and lubricant. A release mechanism needs evidence that it both holds during launch and moves after exposure to vacuum and temperature cycling.'],
  ],
  examples: [['Compare expansion', 'A 0.40 m aluminium member at 23.4 × 10⁻⁶ per K and a titanium member of the same length at 8.6 × 10⁻⁶ per K warm 25 K. Their free expansions differ by 0.40 m × 14.8 × 10⁻⁶ per K × 25 K = 148 μm. That difference feeds an alignment or stress analysis.']],
  practice: [['Two identical-length mounts expand by different amounts. Which evidence lets you translate this into an image error?', 'Use a structural and optical model or an alignment test over the temperature range. The difference in free expansion is an input. You need the constraints and geometry to determine actual relative motion and pointing error.']],
  check: ['What is most directly relevant to deposits on a cold optic in vacuum?', ['High specific stiffness', 'The measured outgassing and condensable fraction', 'The mount’s launch-axis frequency'], 1, 'An outgassing test can measure material lost and the fraction that condenses. Stiffness and frequency are separate checks.'],
  sources: [s.soaStructures('Materials and mechanisms'), s.gevs('Contamination and mechanical verification')],
});

export const structures = [opening, loads, stiffness, strength, materials];
