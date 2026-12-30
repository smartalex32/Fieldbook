import { galvanicSeries, ashbyData, ashbyIndexLines, ashbySelection, corrosionCost, corrosionForms, corrosionMarine, finiteElementAssembly, gridConvergence, mit2001, mit3032, roylance, stressStrain, thermalExpansion, vv10 } from './sources.js';
import { hoist, resultsText } from './case.js';

export const serviceLessons = [
  {
    id: 'thermal-expansion-and-stress',
    title: 'Thermal expansion and thermal stress',
    summary: 'Predict how much a part grows with temperature and the stress that builds when it cannot.',
    outcome: 'Calculate free thermal expansion and the stress in a fully restrained member.',
    minutes: 12,
    prerequisites: ['hookes-law-and-elastic-constants'],
    intuition: 'Why leave gaps at the ends of bridge decks? The deck grows on a hot day. Older railway track has small gaps between rails for the same reason. Modern continuously welded track has no regular gaps, so it must be held firmly and can buckle if it gets too hot. A held rail can push with hundreds of kilonewtons.',
    lab: 'rail',
    labPrompt: 'Lock both ends at 40 K of heating. What replaces the 14.4 mm of movement? Then reduce the heating to zero.',
    labModelNote: 'The 30 m steel rail heats evenly. For this example assume a modulus of 200 GPa and expansion of 12 millionths per kelvin. Ignore yielding and buckling.',
    concepts: [
      {
        title: 'Free expansion',
        text: String.raw`Most solids lengthen when heated. For a small temperature change \(\Delta T\) (K, or °C since only a difference matters), the thermal strain is \[\varepsilon_{th}=\alpha\,\Delta T,\] where \(\alpha\) is the coefficient of linear thermal expansion in 1/K. A free bar of length \(L\) (m) grows by \(\Delta L=\alpha L\Delta T\). Typical values are about \(12\times10^{-6}\) /K for steel and \(24\times10^{-6}\) /K for aluminium, so aluminium grows about twice as much for the same heating.`,
      },
      {
        title: 'Restraint turns strain into stress',
        text: String.raw`Restraint means the ends cannot move apart freely. If supports prevent the growth, the total strain is zero, so the elastic strain must cancel the thermal strain. For a fully restrained bar, \[\sigma=-E\alpha\,\Delta T.\] Heating gives compression and cooling gives tension. The stress does not depend on the length. Partial restraint, as in a frame or a bolted joint, gives less. Materials with a large \(\alpha\) and a large \(E\) are the most affected, as for the steel in the example.`,
      },
      {
        title: 'Mismatch and gradients',
        text: 'Different materials joined together expand differently, so a temperature change stresses the joint. For example, take equal lengths of aluminium plate and steel bolt. Assume free expansions of 24 and 12 millionths per kelvin respectively. As the plate grows it stretches the bolt. A bimetallic strip bends because one side grows more. Temperature differences inside one part also produce stress, since hot and cold regions try to change length by different amounts. This thermal shock matters for ceramics and thick castings. Expansion gaps, sliding supports and flexible connections relieve the stress.',
      },
    ],
    examples: [{
      title: 'A 30 m girder heated by 40 K',
      text: String.raw`A free steel girder grows by \(\Delta L=12\times10^{-6}(30)(40)=14.4\) mm. If both ends are rigidly held, \(\sigma=-200\times10^9(12\times10^{-6})(40)=-96\) MPa, compression. An aluminium girder would grow 28.8 mm. Its fully restrained stress is \(-69\times10^9(24\times10^{-6})(40)=-66\) MPa, smaller because its modulus is lower.`,
    }],
    questions: [
      {
        prompt: 'A 6 m aluminium bar warms by 60 K. How much does it grow if free, using α = 24 × 10⁻⁶ /K?',
        answer: 'ΔL = αLΔT = 24 × 10⁻⁶ × 6 × 60 = 8.64 × 10⁻³ m = 8.6 mm.',
      },
      {
        prompt: 'A steel rail is clamped so it cannot lengthen and heats by 30 K. Find the stress and the force if its area is 7000 mm². Use E = 200 GPa and α = 12 × 10⁻⁶ /K.',
        answer: 'σ = Eα ΔT = 200 000 MPa × 12 × 10⁻⁶ × 30 = 72 MPa in compression. Force = 72 MPa × 7000 mm² = 504 000 N = 504 kN. Such a load can buckle the rail.',
      },
      {
        prompt: 'A steel bolt fixes an aluminium plate to a steel frame. The assembly warms up. Does the bolt’s tension rise or fall, and why?',
        answer: 'The aluminium plate grows more than the steel bolt, pushing the clamped faces apart and stretching the bolt more. The bolt’s tension rises. If the assembly cools, the plate shrinks more and the preload falls.',
      },
    ],
    takeaways: ['εth = αΔT and a free length change is αLΔT.', 'Full restraint gives σ = −EαΔT.', 'Joints of different materials and temperature gradients cause stress.'],
    related: ['corrosion-and-degradation', 'hoist-beam-design-review'],
    sources: [thermalExpansion, ashbyData, stressStrain],
  },
  {
    id: 'corrosion-and-degradation',
    title: 'Corrosion and material degradation',
    summary: 'Explain how metals corrode, how joining different metals speeds it up and how to defend against it.',
    outcome: 'Identify the corrosion cell, name common corrosion forms and choose a defence for a given case.',
    minutes: 12,
    prerequisites: ['bonding-and-crystal-structures'],
    intuition: 'Why does a rusty plate thin from both sides? A steel handrail by the sea rusts in a few years. An aluminium bolt in the same rail corrodes faster. A plastic cover on it cracks and fades. Each material is attacked by its environment in its own way.',
    concepts: [
      {
        title: 'The corrosion cell',
        text: 'Most metal corrosion is electrochemical. It needs four things. There must be an anode where metal atoms enter the water as charged particles called ions, a cathode where a reaction consumes electrons, an electrolyte such as water with salts, and a metal path that joins anode and cathode. In the drop below, iron releases two electrons as it forms an iron ion (Fe²⁺). At the cathode, dissolved oxygen reacts with water and electrons to make hydroxide ions (OH⁻). Break any one link to stop this cell. Paint, a coating or a dry atmosphere keeps the electrolyte away. Insulating two metals from each other breaks the metal path.',
      },
      {
        title: 'Common forms',
        text: 'Uniform corrosion thins a surface evenly and can be allowed for with extra thickness. Galvanic corrosion occurs when two different metals touch in an electrolyte. The galvanic series lists metals in order of how readily they corrode in a given environment, such as sea water. The metal that corrodes more readily, called the more active metal, is the anode. In sea water aluminium is more active than steel. Tables may be printed in either direction, so check which end is marked active. A small anode area against a large cathode area is especially bad because the loss of metal is concentrated on a small area.',
      },
      {
        title: 'Local attack',
        text: 'Pitting and crevice corrosion attack small spots and are hard to see. Stress-corrosion cracking needs tension, a susceptible alloy and a particular environment, and it can crack parts at stresses far below yield. Corrosion also interacts with fatigue.',
      },
      {
        title: 'Other damage',
        text: 'Polymers degrade by ultraviolet light, heat and solvents, and surfaces wear by contact.',
      },
      {
        title: 'Defences and their limits',
        text: 'Designers choose a resistant material, coat or paint the surface, drain water away, avoid crevices, separate unlike metals with insulation, and allow a corrosion margin on thickness. Cathodic protection makes the part the cathode of the cell. One way is to attach a sacrificial anode, a block of a more reactive metal such as zinc that corrodes in the part’s place. Inspection catches problems early. A 2016 industry study reported that corrosion costs about US$2.5 trillion a year worldwide, roughly 3.4% of gross domestic product. Rates depend strongly on the environment, so a rate from one site does not transfer to another.',
      },
    ],
    examples: [{
      title: 'A corrosion allowance',
      text: String.raw`Assume a steel plate loses thickness at \(0.1\) mm per year on each face in a mild site. Over 25 years a surface loses \(0.1(25)=2.5\) mm, so a plate that must keep 6 mm of sound steel needs a starting thickness of \(6+2(2.5)=11\) mm if both faces are exposed. A 1 m² face at that rate loses \(7850(0.1\times10^{-3})(1)=0.785\) kg of steel per year.`,
    }],
    questions: [
      {
        prompt: 'A steel hoist trolley is bolted to an aluminium beam in a damp workshop. Which metal is likely to corrode faster at the joint, and what simple measures help?',
        answer: 'Aluminium is more active than steel in the galvanic series, so it is the anode and corrodes faster where they touch in an electrolyte. Insulating washers and sleeves, a sealant or coating over the joint, and keeping water away reduce the risk.',
      },
      {
        prompt: 'A pipe wall loses 0.2 mm per year uniformly. It is 8 mm thick and must keep at least 5 mm. How many years until it reaches the limit?',
        answer: 'Allowed loss = 8 − 5 = 3 mm. Time = 3 mm / 0.2 mm per year = 15 years. A pit can penetrate further than the average loss, so the uniform model cannot establish service life.',
      },
    ],
    takeaways: ['Corrosion needs an anode, a cathode, an electrolyte and a metal path.', 'Dissimilar metals in contact make galvanic cells.', 'Protection changes what the environment can reach. Loss of thickness and local damage require different evidence.'],
    related: ['hoist-beam-design-review', 'manufacturing-processes'],
    sources: [galvanicSeries, corrosionMarine, corrosionForms, corrosionCost],
  },
  {
    id: 'material-selection-indices',
    title: 'Material selection and performance indices',
    summary: 'Rank candidate materials for a stiff, light or strong, light component with an index.',
    outcome: 'Choose a performance index for a tie or beam and rank materials with it.',
    minutes: 16,
    prerequisites: ['metals-and-alloys', 'beam-deflection'],
    lab: 'ashby',
    labOptions: { index: 'stiff-beam' },
    labPrompt: 'Start with the stiff beam. Switch to a stiff tie. How does the aluminium mass relative to steel change? Move the guide to 100% to find the highest index.',
    labModelNote: 'The eight materials are representative single values, not property ranges, and the guide line shows one value of the index. Ranking uses one requirement. Real selection adds cost, joining, corrosion, availability and manufacture. The strength column is yield for metals, fibre-direction tensile strength for the composite, and flexural strength for alumina. For nylon use a teaching yield stress of 80 MPa. For oak use a deliberately low teaching bending strength of 40 MPa along the grain for both beam and tie rankings. A real tie needs tensile data.',
    intuition: 'Which shape makes aluminium save weight?',
    concepts: [
      {
        title: 'Turn a requirement into an index',
        text: String.raw`The function of a tie is to carry a pull. Suppose its length and stiffness are fixed. Those are constraints. The objective is to minimise mass. The area is a free variable because you can choose it. The stiffness is \(S=AE/L\), so the required area is \(A=SL/E\). Substitute this into the mass to get \(m=AL\rho=SL^2\rho/E\). Since \(S\) and \(L\) are fixed, the lightest tie has the largest \(E/\rho\). This combination of properties is the performance index.`,
      },
      {
        title: 'Beam and strength indices',
        text: String.raw`For a tie limited by yield strength, maximise \(\sigma_y/\rho\). The beam behaves differently because its second moment of area rises with the fourth power of the side of a square. For a light, stiff beam with a free square section, maximise \(E^{1/2}/\rho\). For a light, strong beam, maximise \(\sigma_y^{2/3}/\rho\).`,
        derivation: String.raw`For a beam of length \(L\) and stiffness \(S\) with a square section of area \(A\), \(I=A^2/12\) and \(S=CEI/L^3\) for a constant \(C\) set by the load case. Solve \(A=(12SL^3/CE)^{1/2}\). The mass is \(m=AL\rho=(12S/C)^{1/2}L^{5/2}\,\rho/E^{1/2}\), so the best material maximises \(E^{1/2}/\rho\). For strength, use the section modulus \(Z=A^{3/2}/6\). The bending stress \(\sigma=M/Z\) at the limiting strength \(\sigma_f\) gives \(A=(6M/\sigma_f)^{2/3}\), so \(m\propto\rho/\sigma_f^{2/3}\).`,
      },
      {
        title: 'Read the chart and rank',
        text: String.raw`On log–log axes of modulus against density, a line of constant \(E/\rho\) has slope 1, and constant \(E^{1/2}/\rho\) has slope 2. Materials above a guide line have a larger index. The mass of a component that meets the requirement scales as 1 over the index, so the mass relative to a reference material is the ratio of the indices. For the lab values, a stiff, light beam in aluminium has \(0.586\) times the mass of the steel beam, and in the carbon–epoxy ply along its fibres \(0.238\) times.`,
      },
      {
        title: 'The index is not the decision',
        text: 'An index ranks one function. Alumina ranks first for a stiff tie. A small flaw could snap the tie in tension, so a minimum fracture toughness could rule it out before ranking. A composite that wins on stiffness may be weak across the fibres, expensive, and hard to join. Wood scores well for a stiff beam. It also varies from piece to piece and needs protection from moisture. Real choices screen out materials that fail hard constraints, such as maximum temperature, corrosion or cost. They then rank the survivors with one or more indices and check manufacture, joining and supply before settling on a short list.',
      },
    ],
    examples: [{
      title: 'A stiff, light beam',
      text: String.raw`For \(E^{1/2}/\rho\), A36 gives \(\sqrt{200\times10^9}/7850=57\). Aluminium gives \(\sqrt{69\times10^9}/2700=97\), titanium 76 and magnesium 120. Relative to A36, aluminium has mass \(57/97=0.59\), titanium 0.75 and magnesium 0.48. Equal specific stiffness \(E/\rho\) for steel, aluminium and titanium does not mean equal beams, because the beam can be made deeper in the lighter material.`,
    }],
    questions: [
      {
        prompt: 'Compute E/ρ in MJ/kg for A36 (200 GPa, 7850 kg/m³) and for the carbon–epoxy ply along its fibres (139 GPa, 1560 kg/m³). Which tie is lighter at equal stiffness?',
        answer: 'A36: 200 × 10⁹ / 7850 = 25.5 MJ/kg. Carbon–epoxy: 139 × 10⁹ / 1560 = 89.1 MJ/kg. The mass for equal tie stiffness scales as 1/index, so the composite tie has 25.5/89.1 = 0.29 of the steel mass.',
      },
      {
        prompt: 'Rank A36 (250 MPa, 7850 kg/m³), 6061-T6 (276 MPa, 2700 kg/m³) and Ti-6Al-4V (828 MPa, 4430 kg/m³) by σ^(2/3)/ρ for a strong, light beam.',
        answer: 'Using σ in Pa: A36 (250e6)^(2/3)/7850 = 50.6. 6061-T6: (276e6)^(2/3)/2700 = 157. Ti-6Al-4V: (828e6)^(2/3)/4430 = 199. The order is titanium, aluminium, steel, with relative masses 0.25, 0.32 and 1.00.',
      },
      {
        prompt: 'A student picks the material with the highest index and stops. Name two checks still needed.',
        answer: 'Any two of these would do. Check that an allowed section size meets the stiffness or strength constraint. Check cost, corrosion and temperature limits, the joining and manufacturing route, fatigue and availability. An index ranks one function and cannot replace the checks.',
      },
    ],
    takeaways: ['An index turns function, constraint and objective into one number to maximise.', 'Use E/ρ for a tie, E^½/ρ for a stiff beam and σ^⅔/ρ for a strong beam.', 'Rank first, then check cost, joining, corrosion and manufacture.'],
    related: ['manufacturing-processes', 'hoist-beam-design-review'],
    sources: [ashbySelection, ashbyIndexLines, ashbyData],
  },
  {
    id: 'manufacturing-processes',
    title: 'Manufacturing processes and material properties',
    summary: 'See how casting, forming, machining, joining and additive manufacture change the properties of the finished part.',
    outcome: 'Match a process to a part and explain how the process changes strength, defects and cost.',
    minutes: 12,
    prerequisites: ['steel-heat-treatment', 'material-selection-indices'],
    intuition: 'When is a casting tool worth buying?',
    lab: 'cost',
    labPrompt: 'Try 888 parts and then 889. Which quote is lower each time? Use the difference below the graph to resolve the crossing.',
    labModelNote: 'Only the quoted charges count. Ignore tool wear, scrap and maintenance. Each order buys one new casting tool.',
    concepts: [
      {
        title: 'Process families',
        text: 'Casting pours liquid metal into a mould and suits complex shapes. It can leave porosity, small trapped holes, and coarse grains. Forming such as rolling, forging and extrusion shapes solid metal with plastic flow, which refines the grain and can align it with the load. Machining cuts material away. It gives good accuracy and surface finish and produces more scrap. Joining by welding, bolting, riveting or adhesive makes assemblies. Additive manufacture builds a part layer by layer from powder or wire, and it can make shapes no other route can.',
      },
      {
        title: 'The process sets the properties',
        text: 'A material’s datasheet is for a specific condition. Rolled plate is stronger along the rolling direction than across it. Forged parts can resist fatigue better than castings because their flow lines follow the part. A weld melts a strip of metal and heats the metal beside it, creating a heat-affected zone with a changed microstructure and residual stress, and in heat-treated aluminium it can lower strength. Additive parts can have porosity, rough surfaces and different strength along and across the layers. Fatigue life is especially sensitive to these defects.',
      },
      {
        title: 'Cost and volume',
        text: String.raw`Tooling is the up-front cost of making the tool for this shape. Keep that separate from the cost of each part. A die or mould costs a lot to make and little per part. Here “no tooling” means the quote includes the cutting tools in the price per part. Machining costs more per part but has no separate tooling charge. The break-even volume where the total costs match is \(N=\dfrac{C_{tool}}{c_{machine}-c_{cast}}\). Also check the buy-to-fly ratio, the mass of stock bought for each kilogram of finished part. High values mean waste.`,
      },
    ],
    examples: [{
      title: 'Machine it or cast it?',
      text: String.raw`Machining from billet costs 50 cost units per part with no separate tooling charge. A die casting costs 5 per part after a 40 000 unit tool. Break-even is \(40\,000/(50-5)\approx889\) parts. Casting first costs less at 889 parts. A 2 kg bracket cut from a 10 kg billet has a buy-to-fly ratio of 5, wasting 8 kg of material per part.`,
    }],
    questions: [
      {
        prompt: 'A die costs 60 000 units and makes parts at 8 units each. Machining costs 40 units each with no tooling. What is the break-even quantity?',
        answer: 'N = 60 000 / (40 − 8) = 1875 parts. Above that, the die is cheaper in total.',
      },
      {
        prompt: 'A welded 6061-T6 frame is checked using the T6 strength from the datasheet at the weld. What is the problem?',
        answer: 'Welding heats a zone beside the weld and changes the precipitates that give T6 strength. The strength there can be much lower than the datasheet value, so the check must use weld-zone properties.',
      },
      {
        prompt: 'Why might a forged crank be preferred to a cast crank of the same alloy for a fatigue-critical part?',
        answer: 'Forging works the metal, closes pores and aligns the grain flow with the part’s loading. A casting can contain porosity and coarse grains that start fatigue cracks, so it usually has the lower fatigue strength.',
      },
    ],
    takeaways: ['Casting, forming, machining, joining and additive manufacture each change structure and defects.', 'Datasheet properties apply to a specified condition.', 'Break-even volume trades tooling against unit cost.'],
    related: ['hoist-beam-design-review', 'verification-and-validation-of-structures'],
    sources: [mit3032, ashbyData, roylance],
  },
];

export const validationLessons = [
  {
    id: 'finite-element-fundamentals',
    title: 'Finite element analysis fundamentals',
    summary: 'See how a structure becomes a set of elements and a linear system, and how refinement converges.',
    outcome: 'Assemble and solve a small bar model, and read a mesh convergence plot.',
    minutes: 16,
    prerequisites: ['hookes-law-and-elastic-constants', 'beam-deflection', 'from-springs-to-a-mesh'],
    lab: 'fem',
    labPrompt: 'Read the tip error with 1, 2, 4 and 8 elements. How much does each doubling cut it? Then set the tip area to 0.20 of the root and compare 1 with 2 elements again.',
    labModelNote: 'The bar is one-dimensional with a linearly tapering area, linear elastic, loaded by an axial tip force. Each element uses the area at its middle. This is a teaching model of mesh refinement, not a general finite element program, and real two- and three-dimensional models can have stress singularities that never converge.',
    intuition: 'Will dividing a bar into more pieces improve the answer?',
    concepts: [
      {
        title: 'Cut the structure into elements',
        text: String.raw`The finite element method divides a structure into small elements joined at nodes. Within each element the displacement is approximated by a simple function. For a straight bar element of length \(\ell\) with area \(A\) and modulus \(E\), the element acts like a spring of stiffness \(k=EA/\ell\) in N/m. A matrix is a table of numbers. Here each row is the force balance at one node, and each column belongs to one node’s movement. Assembling all elements gives one equation set \[\mathbf K\mathbf u=\mathbf f,\] where \(\mathbf K\) is the global stiffness matrix, \(\mathbf u\) holds nodal displacements in m and \(\mathbf f\) holds nodal forces in N.`,
      },
      {
        title: 'Boundary conditions and stress recovery',
        text: 'For a bar, recover average stress by dividing the axial force by the area chosen for each element. Without supports the structure can move as a rigid body, and the equations have no unique answer. Fixing the support nodes removes those motions. The solver then finds displacements, and stress follows from the element strain, so the accuracy of the two outputs can differ. A linear axial element has constant strain and stress. Check that the reactions and applied loads sum to zero.',
      },
      {
        title: 'Refinement and convergence',
        text: String.raw`A finer mesh usually gives a result closer to the exact solution of the mathematical model. In this smooth tapered-bar example, sufficiently fine meshes enter the asymptotic range, where one leading error term dominates. The tip-displacement error then scales approximately with the square of the element size, so halving that size cuts the error by about four. Coarse meshes and other outputs may behave differently. Convergence concerns the model equations only. Whether the model matches reality is a separate question for validation. At a point load or a sharp re-entrant corner the exact stress is unbounded, and refining the mesh makes the computed peak stress keep rising, so a converged value there is not meaningful.`,
      },
    ],
    examples: [{
      title: 'Assemble a two-element uniform bar',
      text: String.raw`A bar with \(L=2\) m, \(A=400\) mm², \(E=200\) GPa and \(F=8\) kN has two elements of 1 m, each with \(k=(200\times10^9)(400\times10^{-6})/1=8\times10^7\) N/m. Label the nodal displacements \(u_0\) at the root, \(u_1\) in the middle and \(u_2\) at the tip. Take rightward as positive and impose \(u_0=0\).

At node 1 the two element contributions add to \(k(u_1-u_0)+k(u_1-u_2)=0\) because no external force acts there. At node 2 the second element balances the tip load, \(k(u_2-u_1)=F\). Collect the coefficients of \(u_1\) and \(u_2\) into the reduced system:
\[k\begin{bmatrix}2&-1\\-1&1\end{bmatrix}\begin{bmatrix}u_1\\u_2\end{bmatrix}=\begin{bmatrix}0\\F\end{bmatrix}.\]
The first row gives \(u_2=2u_1\). The second gives \(u_1=F/k=(8000\ \mathrm{N})/(8\times10^7\ \mathrm{N/m})=10^{-4}\ \mathrm{m}=0.10\ \mathrm{mm}\), so \(u_2=0.20\ \mathrm{mm}\), matching the whole-bar result \(FL/(EA)\). The root equation gives reaction \(R_0=k(u_0-u_1)=-8000\ \mathrm{N}\), which balances the applied load.`,
    }, {
      title: 'Refine the tapered bar',
      text: String.raw`A 1 m steel bar with \(E=200\) GPa, root area \(A_0=1000\) mm² and tip area \(A_1=500\) mm² carries 10 kN. Integrating the local axial strain along the bar gives an exact tip movement \(FL\ln(A_0/A_1)/[E(A_0-A_1)]=0.0693\) mm. One element gives 0.0667 mm, an error of −3.82%. With 2, 4 and 8 elements, the signed errors are −1.07%, −0.28% and −0.07%. The finer pairs approach a fourfold decrease in absolute error for each doubling.`,
    }],
    questions: [
      {
        prompt: 'At the starting settings, compare the first element’s stress with the exact values at its midpoint and at the root. Why do only two agree?',
        answer: 'The element uses the midpoint area of 750 mm², so it gives 10 000 ÷ 750 = 13.3 MPa throughout. The exact midpoint stress is also 13.3 MPa. The wider root has an area of 1000 mm², so the exact root stress is only 10 MPa.',
      },
      {
        prompt: 'A bar element has E = 70 GPa, A = 300 mm² and length 0.5 m. What is its stiffness in N/m?',
        answer: 'k = EA/ℓ = (70 × 10⁹)(300 × 10⁻⁶)/0.5 = 2.1 × 10⁷ / 0.5 = 4.2 × 10⁷ N/m.',
      },
      {
        prompt: 'Fix node 0 and apply 8 kN at node 2. The spring between 0 and 1 has stiffness 8 × 10⁷ N/m and the one between 1 and 2 has stiffness 4 × 10⁷ N/m. Assemble the two equations for nodes 1 and 2, solve for their displacements and check the reaction.',
        answer: String.raw`Divide both force-balance equations by \(10^7\ \mathrm{N/m}\). The shared node gets both stiffness contributions, \(12u_1-4u_2=0\). The tip row is \(-4u_1+4u_2=8\times10^{-4}\ \mathrm{m}\) because \(8000\ \mathrm{N}/(10^7\ \mathrm{N/m})=8\times10^{-4}\ \mathrm{m}\). From the first row \(u_2=3u_1\), so \(u_1=10^{-4}\ \mathrm{m}=0.10\ \mathrm{mm}\) and \(u_2=0.30\ \mathrm{mm}\). The root reaction is \(-(8\times10^7\ \mathrm{N/m})(10^{-4}\ \mathrm{m})=-8\ \mathrm{kN}\), balancing the tip load.`,
      },
      {
        prompt: 'A mesh with 4 elements has an error of 0.28% in tip displacement. About what error should 16 elements give if those meshes are in the second-order convergence range?',
        answer: 'Each doubling cuts the error by about 4. 4 to 8 elements gives 0.07% and 8 to 16 elements gives about 0.018%. This matches the lab model.',
      },
      {
        prompt: 'A mesh study shows the peak stress at a sharp internal corner rising by about a third each time the element size is halved. What does that tell you?',
        answer: 'A continuing rise suggests a stress singularity at the sharp corner. The peak may never settle at a finite value. The result is a mesh artefact. Use a rounded radius that matches the real part, or judge the part from stress away from the corner.',
      },
    ],
    takeaways: ['Elements and nodes lead to Ku = f.', 'Fix enough nodes to remove rigid-body motion and check the reactions.', 'Convergence shows the maths is solved well. Validation tests whether the model is right.'],
    related: ['verification-and-validation-of-structures', 'hoist-beam-design-review'],
    sources: [finiteElementAssembly, gridConvergence],
  },
  {
    id: 'verification-and-validation-of-structures',
    title: 'Verification, validation and margins of safety',
    summary: 'Separate checking that the model is solved right from checking that it is the right model, and report a margin.',
    outcome: 'Estimate the order of convergence from three meshes and compute a margin of safety.',
    minutes: 14,
    prerequisites: ['finite-element-fundamentals'],
    intuition: 'Does a finer mesh prove the supports are right?',
    concepts: [
      {
        title: 'Verification and validation are different questions',
        text: 'Verification asks whether the model equations are solved correctly. Hand calculations, equilibrium and reaction checks, unit checks and mesh convergence belong here. Validation asks whether the model represents the real structure well enough for its intended use. It needs measurements, such as strain gauges or load tests, with their uncertainty, and a stated range of use. The American Society of Mechanical Engineers (ASME) guide for computational solid mechanics sets out these ideas, and the Modeling & Simulation course gives the broader framework.',
      },
      {
        title: 'Estimate the order of convergence',
        text: String.raw`With three meshes whose element size halves each time, results \(f_1\), \(f_2\), \(f_3\) from coarse to fine give an observed order \(p=\ln[(f_2-f_1)/(f_3-f_2)]/\ln2\). An extrapolated estimate of the mesh-independent value is \(f_\infty\approx f_3+(f_3-f_2)/(2^p-1)\). This estimate assumes a constant refinement ratio (here 2) and a dominant leading error term. If either difference is zero or close to numerical noise, report the observed agreement and check solver and reporting precision. If the differences change sign, the results are oscillating. Use additional, finer meshes with the same ratio and check that the chosen quantity converges before extrapolating. A persistently unexpected order warrants a check of mesh quality and singularities.`,
      },
      {
        title: 'Margin of safety',
        text: String.raw`After the stress is known, report how much capacity remains. Many industries use \[\text{MS}=\frac{\text{allowable}}{\text{applied}}-1,\] with the allowable already reduced by any required factor. A positive margin means the check passes and zero means it just does. The applied stress should come from verified results and should name the load case, the failure mode and the source of the allowable.`,
      },
    ],
    examples: [{
      title: 'Three meshes for a bracket deflection',
      text: String.raw`Tip deflections are 6.40 mm, 6.71 mm and 6.79 mm for meshes of size \(h\), \(h/2\) and \(h/4\). Then \(p=\ln(0.31/0.08)/\ln2=1.95\), close to second order, and \(f_\infty\approx6.79+0.08/(2^{1.95}-1)=6.82\) mm. The fine mesh is within about 0.4% of the extrapolation. The hand beam formula gives 6.8 mm. Next, A36 with a factor of safety of 2 has an allowable stress of 125 MPa. With an applied stress of 83.1 MPa, \(\text{MS}=125/83.1-1=+0.50\).`,
    }],
    questions: [
      {
        prompt: 'A model’s maximum deflection is 6.8 mm, converged. A load test on the real part measures 8.9 mm. Does mesh refinement resolve the difference?',
        answer: 'No. Refinement checks the numerical solution of the model. The 31% gap points to something in the model or the test: supports, joint stiffness, material properties, load application or measurement error. Investigate those and quote validation uncertainty.',
      },
      {
        prompt: 'The applied stress is 150 MPa and the allowable, after a factor of safety, is 180 MPa. What is the margin of safety?',
        answer: 'MS = 180/150 − 1 = +0.20. The check passes with 20% to spare for this load case and failure mode.',
      },
      {
        prompt: 'Why is a colourful stress plot not evidence that a design is safe?',
        answer: 'The plot shows only the results of one model. Its mesh, boundary conditions, materials and loads may be wrong, and the failure mode that governs may not be stress at all. The evidence is verification, validation and a load case matched to the use.',
      },
    ],
    takeaways: ['Verification checks that the equations are solved right. Validation checks that they are the right equations for the use.', 'Estimate order from three equally refined meshes only once a leading error term dominates.', 'MS = allowable/applied − 1, with the allowable already reduced by the factor.'],
    related: ['hoist-beam-design-review'],
    sources: [vv10, gridConvergence],
  },
  {
    id: 'hoist-beam-design-review',
    title: 'Review a workshop hoist beam',
    summary: 'Screen three beam options against stress, stiffness, mass and fatigue and decide which to take forward.',
    outcome: 'Run a screening review of steel and aluminium beam options and state what evidence is still missing.',
    minutes: 20,
    prerequisites: ['material-selection-indices', 'fatigue-life-and-sn-curves', 'verification-and-validation-of-structures', 'beam-deflection'],
    intuition: 'Which beam should the workshop investigate further?',
    concepts: [
      {
        title: 'The case',
        text: `A workshop needs a simply supported hoist beam with a span of ${hoist.span} m. It must lift a ${hoist.rated} kg rated load at mid-span, with a ${hoist.hoistFactor} factor for hoist motion, so the design load is ${hoist.rated} × ${hoist.gravity} × ${hoist.hoistFactor} = ${Math.round(hoist.designLoad)} N. Apply the same lift to all three beams. Add each beam’s own weight as a uniform load. The screen asks for a factor of safety on yield of at least ${hoist.minimumFactor}, a mid-span deflection of at most span/${hoist.deflectionDivisor}, a mass of at most ${hoist.massLimit} kg and a fatigue life of at least ${hoist.requiredCycles.toLocaleString('en-GB')} lifts. Option A is a 100 × 100 × 5 mm steel tube with assumed A36 properties. B is the same size in 6061-T6 aluminium. C is a 120 × 120 × 8 mm tube of the same aluminium. The last dimension is wall thickness. These are teaching limits. Use the input table below. E is the elastic modulus and ρ is the density. The stress–life (S–N) points give fully reversed amplitudes in MPa and cycle counts. Between them use a straight line on logarithmic axes. The synthetic steel curve stays level after its second point. The aluminium fit stops at its second point.`,
      },
      {
        title: 'The checks',
        text: String.raw`For each option find the mid-span moment \(M=PL/4+wL^2/8\) with \(w=\rho Ag\), the peak stress \(\sigma=Mc/I\) and the factor \(\text{FS}=\sigma_y/\sigma\). Deflection is \(PL^3/(48EI)+5wL^4/(384EI)\). For fatigue, treat each lift as a cycle from the beam’s own-weight stress up to the peak. Find the amplitude and mean, apply \(K_f=${hoist.notchFactor}\) to the amplitude at an illustrative mid-span detail. Use the Goodman correction and the lab S–N model. The ideal end supports carry zero bending moment. An end connection needs its own local load and stress analysis.`,
      },
      {
        title: 'What a pass does not show',
        text: 'A passed screen only shows that an option is worth developing. The beam still needs local checks at the trolley wheels and end connections, lateral stability, weld and bolt design, a check of the real hoist load and its dynamic behaviour, tests and a competent review against the governing standards. The aluminium option also needs a plan for the steel trolley contact, since the pairing can corrode, and for welds, which weaken 6061-T6.',
      },
    ],
    examples: [{
      title: 'Option B from stress cycle to fatigue life',
      text: String.raw`The beam’s own weight gives 1.0 MPa. With the lift, stress reaches 81.2 MPa. Half the difference gives 40.1 MPa amplitude and the average gives 41.1 MPa mean stress. Multiply the amplitude by 2.5 to get 100.3 MPa. For aluminium the ultimate strength is 310 MPa. Goodman gives \(100.3/(1-41.1/310)\approx115.6\) MPa, keeping unrounded values throughout. The slope between the two aluminium points is \[b=\frac{\log_{10}(93/279)}{\log_{10}(5\times10^5)}\approx-0.0837.\] The denominator uses the ratio of the two cycle counts. Solving for the life in lifts gives \[N=10^3(115.6/279)^{1/b}\approx3.7\times10^7.\] This exceeds two million lifts. The separate sag check still matters.`,
    }, {
      title: 'Reference results',
      text: resultsText,
    }],
    questions: [
      {
        prompt: 'Which option passes all four screens, and which screen decides each of the others?',
        answer: 'Only option C passes all four. Option A is stiff and strong but its mass of 44.7 kg exceeds the 35 kg limit. Option B is the same section in aluminium, light and with a factor of safety of 3.4, but its deflection of 17.7 mm is about span/169 and misses span/360.',
      },
      {
        prompt: 'A colleague says option B can be saved by choosing a stronger aluminium alloy. Is that right?',
        answer: 'No. The failing check is stiffness, which depends on E and I. Other aluminium alloys have nearly the same modulus, so a stronger alloy gives almost the same deflection. Increase I, for example with a deeper or thicker section, as option C does.',
      },
      {
        prompt: 'Name two pieces of evidence needed before option C is built.',
        answer: 'Any two of these would do. Local checks at the trolley wheels and end connections, lateral stability, weld or bolt design, a measured load test, hoist dynamic behaviour, a corrosion plan for the aluminium and steel contact, and review against the governing standard.',
      },
    ],
    takeaways: ['Screen strength, stiffness, mass and fatigue together. One failed screen is enough to reject an option.', 'Swapping a material into the same section changes stiffness by the ratio of moduli.', 'A passed screen lists what must still be tested.'],
    related: [],
    sources: [mit2001, ashbySelection, vv10],
  },
];
