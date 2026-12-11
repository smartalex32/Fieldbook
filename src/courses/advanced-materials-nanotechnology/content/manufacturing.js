import { lesson, reading } from './lesson.js';
import { sources as s } from './sources.js';

export const functionalSystems = [
  reading({
    id: 'surfaces-and-responsive-materials', title: 'Put the function where the instrument needs it',
    summary: 'Distinguish what a material does at its surface, through its shape and throughout its bulk.',
    prerequisites: ['multi-element-alloys'],
    concepts: [
      ['Start outside the window', 'Glare and damp can make the station’s optical detector hard to read. The outside of a window can change how light enters, whether water beads and how contaminants attach. A thin coating can change these functions while the glass continues to carry the load. A pattern within a material can also steer waves, just as the pattern of fins on a heat sink changes how it transfers heat.'],
      ['Some materials respond on purpose', 'An ordinary bracket should change shape as little as possible. A switch can benefit from a material that moves when heated. A vibration pickup can use one that produces charge when squeezed. Ask what input the instrument supplies, what output it uses, and what else could change that output in service.'],
    ],
    sources: [s.photonic, s.smart, s.environment],
  }),
  lesson({
    id: 'photonic-and-metamaterials', title: 'Use a pattern to control waves',
    summary: 'Distinguish periodic optical structures from arrays of resonant cells.',
    prerequisites: ['surfaces-and-responsive-materials', 'waves-and-energy-levels'],
    figureAfter: 'Two ways structure changes a wave',
    concepts: [
      ['Two ways structure changes a wave', 'The optics team wants to block glare over a limited wavelength range. A **photonic crystal** is a material with an optical pattern that repeats. For example, its **refractive index**, which describes how fast a light wave travels through the material relative to vacuum, can alternate between two layers. Reflections from successive boundaries add strongly for some wavelengths. A range where propagation is suppressed for a given direction is a **stop band**. A complete photonic band gap suppresses propagation in all directions within the crystal.'],
      ['Let a small cell set the response', 'A **metamaterial** uses designed cells to produce an effective response, meaning the response seen when the wave interacts with many cells as a whole. In one electromagnetic design, conducting loops with gaps respond strongly near a **resonance**, the frequency at which an input drives the cell especially well. When cells are much smaller than the wavelength, an effective description can sometimes replace the detailed array. Near a resonance, absorption and a limited operating band often matter. Some structures share features of both material families.'],
      ['Test the surroundings of the wave', 'A sunlight filter needs performance over the relevant wavelength range, angles and polarisations, which describe the directions of the electric field oscillation. A finite pattern can transmit some light in a predicted stop band. Changes in layer thickness or alignment can shift the measured band. The station needs a window result at the actual angles and with its protective cover present.'],
    ],
    example: ['Compare two synthetic filter traces', 'At normal incidence Filter A passes 90% at the desired 550 nm and 8% at unwanted 470 nm. At the station’s 30° tilt it passes 82% and 23%. A requirement of at least 80% in-band and at most 10% glare at both angles fails because 23% exceeds the glare limit.'],
    practice: [['A single resonant cell was measured in isolation. What would you measure to support the performance of a window-size array?', 'Measure the assembled array’s transmitted and reflected fractions across the required frequencies and incidence angles. Include absorption or loss and check spatial uniformity.']],
    check: ['Why does the optical team ask for results at multiple angles?', ['A periodic filter’s rejection band can shift with angle', 'The optical wavelength in vacuum changes with window rotation', 'An angle measurement determines the material’s grain size'], 0, 'Incidence changes the phase relationships between reflected waves at successive layers.'],
    sources: [s.photonic, s.meta],
  }),
  lesson({
    id: 'materials-that-respond', title: 'Design for motion, charge or repair',
    summary: 'Choose between thermal actuation, piezoelectric sensing and local self-healing.',
    prerequisites: ['photonic-and-metamaterials', 'bonds-and-repeat-cells'],
    concepts: [
      ['Heat can move a latch', 'The station needs a slow protective shutter and a vibration pickup. A **shape-memory alloy** can recover a trained shape when heated through a change between two arrangements of the crystal. In nickel–titanium, the low-temperature arrangement can deform by rearranging variants of the structure. Heating restores the high-temperature arrangement and can move a latch. A return spring can reset a one-way actuator. **Hysteresis** means heating and cooling follow different response curves. Stroke, force, ambient temperature and the time needed to cool all matter.'],
      ['Force can produce charge', '**Piezoelectric** materials develop electric charge when mechanically loaded. Conversely, an applied electric field can deform them. A vibration pickup uses the first effect. Its mounting transfers strain to the sensing element. Charge leakage through the readout limits how well many piezoelectric pickups measure a steady force over long periods.'],
      ['A repair has a finite supply', 'A **self-healing material** incorporates a way to restore some function after damage. White and colleagues used capsules that release a healing agent when a crack ruptures them and brings the agent into contact with a catalyst. Fracture tests showed recovery of some toughness, the resistance to crack growth in the tested configuration. Capsules depleted along one crack cannot supply an unlimited series of repairs at that site. Test the property the instrument needs after the intended damage and recovery interval.'],
    ],
    example: ['Check the recovered property', 'A synthetic coated panel has a fracture test result of 1.6 units before damage and 1.0 in the same units after healing. Recovery relative to the original is 1.0 ÷ 1.6 = 62.5%. If the test required 75%, the panel misses the target even if the visible crack closes.'],
    practice: [['A shutter must reset in a hot enclosure, but its alloy has to cool below the enclosure temperature to reset. What is the design implication?', 'The reset cannot rely on passive cooling to that enclosure. Change the alloy transformation range, the thermal design or the actuation scheme and retest.']],
    check: ['Which material effect is used when a vibration pickup senses changing compression as charge?', ['Shape-memory recovery', 'Direct piezoelectric response', 'Capsule-triggered healing'], 1, 'Mechanical loading directly creates electrical charge in the piezoelectric sensing element.'],
    sources: [s.smart, s.shape, s.white],
  }),
  lesson({
    id: 'functional-coatings', title: 'Give a window a useful surface',
    summary: 'Compare coatings by the function they deliver after service exposure.',
    prerequisites: ['materials-that-respond', 'grains-defects-and-interfaces'],
    concepts: [
      ['Choose a surface job', 'The station’s window collects droplets and dust. A **functional coating** adds a specific task to the surface. A barrier coating blocks access by water or oxygen. An optical coating alters reflection or transmission. A wetting coating changes how easily water spreads. A **photocatalytic** coating uses light to drive a surface reaction, such as helping degrade selected organic contaminants. It still needs light in the useful range and contact with the substance.'],
      ['A joint is part of the coating', '**Adhesion** describes how well the coating and its support stay joined. Different expansion with temperature can stress the joint. Edge exposure, pinholes and abrasion can create paths around a coating even when the central area remains intact. A roughened window may still transmit much of the incoming light while scattering enough to degrade the image.'],
      ['Include the actual mess', 'For an environmental instrument, choose a representative dust or organic film, light exposure, humidity and cleaning method. Compare with an untreated control and keep track of what can wash off. A reaction measured in clear water under controlled illumination may have limited effect on a cloudy station window.'],
    ],
    example: ['Decide after cleaning cycles', 'Two synthetic coatings initially transmit 94% and 90% at the detector wavelength. After 50 identical cleaning cycles they transmit 76% and 88%. With an in-service floor of 85%, only the second coating passes. Check that this optical result holds at the mounting angle too.'],
    practice: [['A barrier layer meets the thickness target but corrosion starts at exposed fastener holes. Which acceptance specimen would capture the problem?', 'Test an assembled window or a representative panel with the same holes, coating termination and fasteners. A flat piece cut from the centre misses the exposure path.']],
    check: ['Which comparison best tests a proposed photocatalytic window in service?', ['Measure contaminant loss on the coated window under unusually intense light', 'Compare coated and untreated windows under representative light and contamination', 'Measure coating thickness and light transmission before contamination'], 1, 'The comparison isolates the coating contribution under the inputs it needs.'],
    sources: [s.iit, s.environment, s.photonic],
  }),
];

export const manufacturing = [
  reading({
    id: 'how-structure-gets-made', title: 'Make the same structure more than once',
    summary: 'Connect growth, shaping and joining choices to repeatable parts.',
    prerequisites: ['functional-coatings'],
    concepts: [
      ['Decide which structure must survive', 'A station sensor works on the first window. The next window has a weak signal because the conducting film ends in a different place. Some manufacturing methods build new structure from smaller pieces. Others start with a larger material and remove or divide it. A real process can combine both approaches.'],
      ['Give production a region to work in', 'A **process window** is a range of conditions that produces acceptable results together. A process may deliver the right film thickness at one setting but damage the support at that setting. Aim for conditions that satisfy both requirements, then test variation across the sheet and across repeated runs.'],
    ],
    sources: [s.iit, s.bae, s.am],
  }),
  lesson({
    id: 'growth-patterning-and-films', title: 'Grow a film and define where it belongs',
    summary: 'Compare synthesis, deposition and patterning choices by the features they control.',
    prerequisites: ['how-structure-gets-made', 'functional-coatings'],
    figureAfter: 'A continuous film becomes a trace',
    concepts: [
      ['Build up or take away', 'A window needs a thin conductor with a gap between its two tracks. **Bottom-up synthesis** builds a structure from atoms, molecules or small building blocks. Sol–gel chemistry builds a connected framework and **self-assembly** uses interactions between the pieces to organise them. A **core–shell particle** places an outer material around an inner one, so surface chemistry can differ from the core’s behaviour. **Top-down fabrication** starts with larger material and shapes it or removes material.'],
      ['Choose a growth method for the support', 'A **substrate** is the support on which a film is deposited. In **physical vapour deposition**, material is physically released into a vapour and deposited on the substrate. **Chemical vapour deposition** uses reacting vapour precursors to form the material. **Epitaxy** grows an ordered crystal whose orientation follows the substrate. Molecular beam epitaxy uses directed beams in high vacuum for controlled growth. **Atomic layer deposition** alternates surface reactions that stop when the available sites have reacted. This can coat complex accessible surfaces evenly where each step reaches them. Choosing among methods involves temperature, composition, uniformity, coverage and the substrate’s tolerance.'],
      ['A continuous film becomes a trace', '**Lithography** defines a pattern in a sensitive layer. An etch can then remove selected areas to leave a trace. A template can also guide where material grows. A patterned glass witness can reveal feature sizes and gaps, while an assembled window shows whether contacts, optical clarity and handling survive the process.'],
    ],
    example: ['Screen a route for a temperature-sensitive window', 'Suppose the polymer support must stay below 120 °C. One synthetic candidate deposits directly at 180 °C, while a second grows the film on a separate carrier and transfers it below 100 °C. Only transfer passes the support temperature gate as stated. Transfer can introduce tears or residue, so ask for a uniformity map and post-transfer adhesion evidence.'],
    practice: [['A deposition route is uniform but the two sensor tracks are shorted together. Which additional process step addresses the geometry?', 'Define the gap with a pattern and remove or prevent film growth there. Verify continuity along each track and isolation across the gap.']],
    check: ['Which step creates the lateral shape of a trace etched out of a uniform film?', ['Measuring substrate thickness', 'Defining the lithographic pattern', 'Reporting deposition rate alone'], 1, 'The written pattern controls which areas the removal step exposes.'],
    sources: [s.iit, s.ald, s.bae, s.mit],
  }),
  lesson({
    id: 'printing-and-part-quality', title: 'Why build history matters in a printed bracket',
    summary: 'Connect orientation, melt history, defects and part qualification.',
    prerequisites: ['growth-patterning-and-films', 'composite-load-sharing'],
    concepts: [
      ['A geometric pass is only one measurement', 'A replacement bracket has the right outer dimensions but bends more than expected. **Additive manufacturing** builds a part by adding material, often layer by layer. In laser powder bed fusion, selected powder regions melt and solidify. Adjacent tracks and layers must join. If they do not fully join they can leave **lack-of-fusion** defects. Other melt conditions can trap pores or generate cracks.'],
      ['Track direction and reheating', 'Earlier layers cool and are reheated as the build continues. The thermal history can orient grains or leave **residual stress**, stress that remains after the part cools with no external load. Changing orientation or build position changes that history. Support removal and machining can change which surfaces and stresses remain. A smooth outside gives little information about buried flaws.'],
      ['Carry the process route into the evidence', 'Record powder lot, machine and build identity, orientation, post-treatment and the location of each test piece. A **coupon** is a small specimen made to represent selected aspects of the part. Coupons can compare build directions. A bracket test with realistic fasteners and geometry covers load concentrations that a smooth coupon misses.'],
    ],
    example: ['Test the loaded direction', 'Synthetic coupons show 55 GPa for one build direction and 38 GPa for another, both in the final machining condition. The part’s load primarily follows the second direction and the floor is 45 GPa. Use 38 GPa for this first screen and investigate a changed orientation before approving it.'],
    practice: [['An internal pore appears in parts from one build location. What comparison can help separate position from a powder-lot effect?', 'Hold the lot and the rest of the process fixed and sample multiple positions in the same build and across repeat builds. Compare the location dependence before attributing the pore to powder.']],
    check: ['Which test best addresses a notch next to the bracket fastener?', ['A bracket test with the same notch and fastener layout', 'A tensile test of a smooth coupon printed in the same direction', 'A dimensional check of the notch and fastener layout on the bracket'], 0, 'The actual detail is needed to reproduce the local load path and stress concentration.'],
    sources: [s.am, s.nasa],
  }),
  lesson({
    id: 'dispersion-and-adhesion', title: 'Disperse a filler and give it a load path',
    summary: 'Distinguish clumping, connected conductive paths and mechanical adhesion.',
    prerequisites: ['printing-and-part-quality', 'carbon-forms-and-oxide', 'heat-and-charge-paths'],
    concepts: [
      ['Spread the filler through the part', 'One patch of a polymer sensor is conductive while another patch has a weak signal. **Dispersion** describes how the filler is distributed. Loose clumps may separate during processing, while tightly joined particles can stay together as aggregates. Shear during mixing and surface chemistry change how flakes distribute. Processing can also shorten fibres or change their orientation. Record the condition after the material is shaped.'],
      ['Make the right connections', '**Percolation** occurs when connected filler paths begin to span the material. A few local clumps can conduct inside themselves while leaving the path across the sensor open. For a mechanical composite, **interface adhesion** allows the matrix to transfer force to the reinforcement, including through shear, the sliding force per area along the interface. A surface treatment that improves dispersion or adhesion can add an electrically resistive layer.'],
      ['Ask for two kinds of evidence', 'Compare conduction along the intended path and inspect how it varies across the part. Check mechanical performance at the relevant strain or load. Choose an operating region away from a very steep change if small mixing variations would otherwise move a batch across a requirement.'],
    ],
    example: ['Compare repeat samples at one loading', 'Three synthetic films made at a chosen filler fraction read 120, 180 and 900 Ω in the same geometry. A maximum of 250 Ω fails for the third even though the median is 180 Ω. Inspect dispersion and contacts and run more batches before using the fraction as a production target.'],
    practice: [['A treatment improves tensile stiffness but raises the film’s electrical resistance. Give one material explanation consistent with both results.', 'The treatment can improve bonding to the matrix while adding a resistive separation between conducting flakes. Measure the response of the interface and the network to distinguish this from other causes.']],
    check: ['What property is directly implied by a percolating electrically conductive filler network?', ['The polymer has its maximum strength', 'Connected paths span the measured region', 'Every flake has the same orientation'], 1, 'Percolation concerns connectivity. Strength and orientation require separate evidence.'],
    sources: [s.iit, s.dikin, s.cmh],
  }),
];
