import { kaiserTube, polymerTable, solderDiagram, steelDiagram, alumina, ashbyData, astmE399, crystalData, ironCarbon, mit3032, mit3091, mit311, phaseDiagrams, roylance, structuralSteel, titanium } from './sources.js';

export const structureLessons = [
  {
    id: 'bonding-and-crystal-structures',
    title: 'Bonding and crystal structures',
    summary: 'Link atomic bonding and the packing of atoms to stiffness, density and ductility.',
    outcome: 'Count atoms in a cubic unit cell, find the packing factor and compute a density from lattice data.',
    minutes: 14,
    prerequisites: ['hookes-law-and-elastic-constants'],
    intuition: 'How much matter fits in a tiny crystal cube? Aluminium is light and soft. Steel is heavy and stiff. Both are metals made of atoms that are bonded and stacked in neat repeating patterns. The type of bond and the stacking explain much of what the stress–strain curve showed.',
    concepts: [
      {
        title: 'Bonds set stiffness and melting point',
        text: 'Atoms are held by bonds. In a metallic bond, shared free electrons hold positive ions, so metals conduct and can deform without the bonds breaking in one place. Ionic bonds link opposite charges, as in salt and many ceramics. Covalent bonds share electrons in fixed directions, as in diamond and polymer chains. Weak van der Waals and hydrogen bonds hold polymer chains side by side. Stronger, stiffer bonds give a higher elastic modulus and a higher melting point. Weak links between chains explain why polymers are soft and creep.',
      },
      {
        title: 'Atoms pack in repeating cells',
        text: String.raw`A crystal repeats a small box of atoms, the unit cell. Count only the share of each atom inside that box. Eight cells share a corner and two share a face. Three cells cover most metals. Body-centred cubic (BCC) has an atom at each corner and one in the centre, so 2 atoms per cell. Face-centred cubic (FCC) has atoms at corners and face centres, 4 atoms per cell. Hexagonal close-packed (HCP) is a stack of close-packed layers. The atomic packing factor, the fraction of the cell filled by spheres, is 0.68 for BCC and 0.74 for both FCC and HCP. Iron is BCC at room temperature, and aluminium, copper and nickel are FCC.`,
      },
      {
        title: 'Density from the lattice',
        text: String.raw`The density of a crystal follows from its cell. \[\rho=\frac{nA}{V_cN_A}.\] Here \(n\) is atoms per cell, \(A\) is the atomic mass in g/mol, \(V_c=a^3\) is the cubic cell volume in cm³ with lattice parameter \(a\), and \(N_A=6.022\times10^{23}\) per mole. The result is in g/cm³. The formula shows why two metals with atoms of similar mass can still differ in density if they pack differently.`,
      },
    ],
    examples: [{
      title: 'Iron and aluminium from cell size',
      text: String.raw`Iron is BCC with \(a=0.2866\) nm, \(n=2\) and \(A=55.85\) g/mol. Then \(V_c=(2.866\times10^{-8}\ \text{cm})^3=2.354\times10^{-23}\) cm³ and \(\rho=2(55.85)/[(2.354\times10^{-23})(6.022\times10^{23})]=7.88\) g/cm³, close to the 7.87 g/cm³ tabulated for iron. Aluminium is FCC with \(a=0.4050\) nm, \(n=4\) and \(A=26.98\) g/mol, giving \(\rho=2.70\) g/cm³. For FCC, atoms touch along a face diagonal, so \(a=2\sqrt2R\). With \(R=0.128\) nm for copper, \(a=0.362\) nm.`,
    }],
    questions: [
      {
        prompt: 'Show that the packing factor of FCC is 0.74. Use four atoms of radius R and cell edge a = 2√2 R.',
        answer: 'Sphere volume per cell = 4 × (4/3)πR³ = 16.755 R³. Cell volume = (2√2 R)³ = 22.627 R³. The ratio is 16.755 / 22.627 = 0.74, so 74% of the cell is filled.',
      },
      {
        prompt: 'A BCC metal has atoms touching along the cube diagonal. Use a = 4R/√3 and R = 0.124 nm. What is its lattice parameter?',
        answer: 'a = 4(0.124 nm)/1.732 = 0.286 nm. This agrees with the 0.2866 nm used for iron, which has an atomic radius near 0.124 nm.',
      },
      {
        prompt: 'Why can two metals with similar atoms have different densities?',
        answer: 'Density depends on the atomic mass A and on how many atoms fit in a given volume, which the structure and the lattice parameter set. A heavier atom, or a closer packing, raises the density. The formula ρ = nA/(VcNA) combines them.',
      },
    ],
    takeaways: ['Bond strength sets stiffness and melting point.', 'BCC has 2 atoms per cell, FCC 4. Packing is 0.68 for BCC and 0.74 for FCC.', 'ρ = nA/(Vc NA) links the cell to density.'],
    related: ['defects-slip-and-strengthening', 'metals-and-alloys'],
    sources: [mit3091, crystalData],
  },
  {
    id: 'defects-slip-and-strengthening',
    title: 'Defects, slip and strengthening',
    summary: 'Explain why real metals yield at low stress and how grain size, alloying and cold work raise it.',
    outcome: 'Describe dislocation slip and apply the Hall–Petch relation to estimate a yield stress from grain size.',
    minutes: 14,
    prerequisites: ['bonding-and-crystal-structures', 'yield-hardening-and-necking'],
    intuition: 'Why does rolling metal make further bending harder? Moving a rug is easier if you push a wrinkle along it than if you drag the whole rug at once. A crystal does the same. It slips by moving a line defect called a dislocation, which breaks and remakes one row of bonds at a time. Shearing a whole plane of bonds at once would take far more force.',
    concepts: [
      {
        title: 'Real crystals have defects',
        text: 'A dislocation is a line where the usual stacking goes wrong. A point defect is a missing atom (vacancy), an extra atom squeezed between sites (interstitial) or a foreign atom on a lattice site (substitutional). A dislocation is a line defect. In the edge-dislocation example it marks where an extra half-plane of atoms ends. A planar defect is a grain boundary between crystals of different orientation. Most engineering metals are polycrystalline, made of many tiny grains. Vacancies let atoms move into adjacent empty lattice sites, and small interstitial atoms can hop between gaps. These are two mechanisms of diffusion, the net redistribution of atoms that helps set how fast a microstructure changes.',
      },
      {
        title: 'Dislocations let planes slide one row at a time',
        text: 'Estimates for shearing a perfect crystal give a stress of the order of a tenth of the shear modulus. Annealed metals yield at a tiny fraction of that. Plastic flow happens by dislocation motion on close-packed planes, one row of bonds at a time, much like the wrinkle moving along a rug. FCC metals have many such slip systems, so they are usually ductile. Directional covalent bonds and the repulsion of like charges in ionic crystals make slip difficult. Many ceramics therefore crack before they can flow at room temperature.',
      },
      {
        title: 'Four ways to strengthen a metal',
        text: String.raw`To strengthen a metal, block dislocations. Smaller grains add boundaries, giving the Hall–Petch relation \[\sigma_y=\sigma_0+\frac{k_y}{\sqrt d},\] with the friction stress \(\sigma_0\) in MPa, a constant \(k_y\) in MPa·m½ and the grain diameter \(d\) in metres. Solute atoms are atoms of another element dissolved in the crystal. They distort the lattice and hinder dislocations, which is called solid-solution strengthening. Cold work multiplies dislocations that tangle (strain hardening). Precipitates are tiny particles of a second phase that form inside the grains during heat treatment. Fine precipitates, as in 6061-T6, pin dislocations. Each method trades some ductility or toughness, apart from grain refinement, which often raises both.`,
      },
    ],
    examples: [{
      title: 'Grain size and yield stress',
      text: String.raw`Use illustrative constants \(\sigma_0=100\) MPa and \(k_y=0.6\) MPa·m½. For \(d=50\) µm, \(1/\sqrt d=141.4\) m^−½ and \(\sigma_y=100+0.6(141.4)=185\) MPa. At \(d=10\) µm, \(1/\sqrt d=316.2\) and \(\sigma_y=290\) MPa. Cutting the grain diameter five-fold raised the yield stress by 57%.`,
    }],
    questions: [
      {
        prompt: 'With the same constants, what is the yield stress at a grain diameter of 25 µm?',
        answer: '1/√d = 1/√(2.5 × 10⁻⁵ m) = 200 m^−½. σy = 100 + 0.6 × 200 = 220 MPa.',
      },
      {
        prompt: 'A brass sheet is cold rolled and becomes stronger but cracks when bent sharply. What explains both observations?',
        answer: 'Cold work multiplies and tangles dislocations, which blocks further slip and raises strength. The same tangles leave less room for further plastic flow, so ductility falls and the sheet cracks when bent.',
      },
      {
        prompt: 'Why does adding a small amount of a different metal usually harden the base metal?',
        answer: 'Solute atoms of a different size distort the lattice around them, and a moving dislocation has to push through that distorted region. More stress is needed, so the yield strength rises.',
      },
    ],
    takeaways: ['Metals slip by dislocation motion, far below the perfect-crystal stress.', 'Hall–Petch: σy = σ0 + ky/√d.', 'Strengthening blocks dislocations and often costs ductility.'],
    related: ['phase-diagrams-and-microstructure', 'steel-heat-treatment'],
    sources: [mit3032, mit3091, roylance],
  },
  {
    id: 'phase-diagrams-and-microstructure',
    title: 'Phase diagrams and the lever rule',
    summary: 'Read a binary phase diagram to find the phases present and how much of each.',
    outcome: 'Use a tie line and the lever rule on a eutectic and an iron–carbon diagram.',
    minutes: 16,
    prerequisites: ['defects-slip-and-strengthening'],
    intuition: 'What freezes first in a drop of solder? In the lead-rich example, solid rich in lead forms first. This leaves more tin in the liquid. A phase diagram helps explain why. It tells you what exists at each temperature and composition once things have reached equilibrium.',
    lab: 'solder',
    labPrompt: 'Move from 40 to 50% tin by mass. Which part of the lower bar grows? Compare it with the opposite arm of the lever.',
    labModelNote: 'Use the limiting equilibrium compositions just above 183 °C. The bar gives mass fractions, not volume fractions.',
    concepts: [
      {
        title: 'Phases and composition',
        text: 'A phase is a region of uniform structure and composition, such as liquid, a particular solid solution or a compound. A binary phase diagram plots temperature against the composition of a two-element alloy, here as weight percent (wt%). At equilibrium, a point on the diagram tells the phases present. A eutectic is the composition where one liquid freezes at a single temperature into two solids. At a eutectoid, one solid turns into two other solids.',
      },
      {
        title: 'A tie line gives compositions and a lever gives amounts',
        text: String.raw`In a two-phase field, draw a horizontal tie line at the temperature. Its ends on the phase boundaries give the composition of each phase. For an alloy of composition \(C_0\) between the end compositions \(C_L\) (left phase) and \(C_R\) (right phase), the mass fractions follow the lever rule: \[W_L=\frac{C_R-C_0}{C_R-C_L},\qquad W_R=\frac{C_0-C_L}{C_R-C_L}.\] The lever is balanced at the alloy composition, so the phase whose end is nearer gets the larger fraction.`,
      },
      {
        title: 'Two diagrams to know',
        text: String.raw`In the lead–tin (Pb–Sn) system the eutectic is at 183 °C and 61.9 wt% Sn. At that temperature the two solid solutions hold 18.3 wt% Sn (alpha) and 97.8 wt% Sn (beta). In the iron–carbon (Fe–C) system the eutectoid is at 727 °C and 0.76 wt% C. Austenite is the high-temperature face-centred cubic form of iron, which dissolves more carbon. Ferrite, the BCC solid solution of carbon in iron, holds at most 0.022 wt% C. Cementite, Fe₃C, holds 6.70 wt% C. On slow cooling, austenite of the eutectoid composition turns into pearlite, thin alternating layers of ferrite and cementite. Phase diagrams show equilibrium, which needs slow cooling.`,
      },
    ],
    examples: [
      {
        title: 'A 40 wt% Sn solder alloy',
        text: String.raw`As the temperature approaches 183 °C from above, the alloy is liquid and alpha. The tie-line ends approach 18.3 and 61.9 wt% Sn. The alpha fraction is \((61.9-40)/(61.9-18.3)=0.502\), and liquid is 0.498. Just below 183 °C the ends are alpha at 18.3 and beta at 97.8, so total alpha is \((97.8-40)/(97.8-18.3)=0.727\) and beta is 0.273. The liquid has become a fine eutectic mixture, about half the mass, around the 50% of alpha that formed first.`,
      },
      {
        title: 'A 0.40 wt% C steel',
        text: String.raw`Just above 727 °C the structure is ferrite and austenite, with ends at 0.022 and 0.76 wt% C. Ferrite is \((0.76-0.40)/(0.76-0.022)=0.488\) and austenite is 0.512. The austenite becomes pearlite on cooling, so the slow-cooled steel is 49% proeutectoid ferrite and 51% pearlite by mass. Pearlite contains alternating layers of ferrite and iron carbide. Proeutectoid ferrite is the ferrite that formed before the eutectoid temperature was reached.`,
      },
    ],
    questions: [
      {
        prompt: 'A 70 wt% Sn alloy is just above 183 °C, in the liquid-plus-beta field with ends at 61.9 and 97.8 wt% Sn. What are the liquid and beta fractions?',
        answer: 'Beta = (70 − 61.9)/(97.8 − 61.9) = 8.1/35.9 = 0.226. Liquid = 1 − 0.226 = 0.774. The alloy is close to the liquid end, so liquid dominates.',
      },
      {
        prompt: 'A 0.20 wt% C steel is slowly cooled to just below 727 °C. What fractions are proeutectoid ferrite and pearlite?',
        answer: 'Just above 727 °C: ferrite = (0.76 − 0.20)/(0.76 − 0.022) = 0.759, austenite = 0.241. The austenite becomes pearlite, so the steel is 76% ferrite and 24% pearlite.',
      },
      {
        prompt: 'A phase diagram says a casting should be fully solid at 150 °C. Does it say what the microstructure is after a fast quench?',
        answer: 'No. A phase diagram gives the equilibrium state. A fast quench may trap non-equilibrium structures, such as the hard martensite in steel that the next lesson describes. Cooling rate and time need separate diagrams.',
      },
    ],
    takeaways: ['A tie line gives phase compositions and the lever rule gives mass fractions.', 'Pb–Sn eutectic: 183 °C, 61.9 wt% Sn. Fe–C eutectoid: 727 °C, 0.76 wt% C.', 'Phase diagrams assume equilibrium.'],
    related: ['steel-heat-treatment', 'manufacturing-processes'],
    sources: [solderDiagram, steelDiagram, phaseDiagrams, ironCarbon, mit3091],
  },
  {
    id: 'steel-heat-treatment',
    title: 'Heat treatment and microstructure in steel',
    summary: 'Connect cooling rate, microstructure and the strength–toughness trade-off in steel.',
    outcome: 'Name the structures produced by slow and fast cooling and explain what tempering does.',
    minutes: 12,
    prerequisites: ['phase-diagrams-and-microstructure'],
    intuition: 'Why does a thick shaft harden unevenly? Two coupons have the same steel composition. One cools slowly and stays easy to bend. The other cools quickly and becomes harder and more brittle. Reheating the second coupon changes that balance again.',
    concepts: [
      {
        title: 'Cooling rate chooses the structure',
        text: 'Pearlite is a mixture of ferrite and iron carbide in layers. At sufficiently high temperature the steel in this example becomes fully austenitic. Austenite is the face-centred cubic (FCC) iron phase with carbon dissolved in it. The temperature for complete transformation depends on the carbon content. In the illustrative rate comparison, cooling through 100 K takes 100 seconds at 1 K/s and only 10 seconds at 10 K/s. Neither rate by itself specifies the resulting structure. Cooled slowly, it transforms to soft pearlite and ferrite. Faster cooling gives finer pearlite and then bainite, a harder mixture of ferrite and cementite. Cooling fast enough to suppress diffusion-driven transformations can produce martensite. The carbon has no time to leave, so the lattice is distorted and strongly resists dislocation motion. Time–temperature diagrams map which structure forms for a given cooling path.',
      },
      {
        title: 'Martensite is hard and brittle until tempered',
        text: 'Fresh martensite is very hard and brittle, with high internal stress. Tempering reheats it to a moderate temperature for a set time. Carbon forms fine carbides, internal stress relaxes, strength falls somewhat and toughness rises. For this example, a higher tempering temperature generally gives a softer, tougher steel. Annealing and normalising use slow or air cooling from austenite to give soft, uniform structures and relieve stress after forming or welding.',
      },
      {
        title: 'Thick parts do not quench evenly',
        text: 'The surface cools faster than the core. A thick section may harden only to some depth, a property called hardenability, which alloying elements such as chromium and molybdenum improve. Large temperature differences can distort or crack a part. The combination of alloy, section size and cooling history determines the microstructure through the part.',
      },
    ],
    examples: [{
      title: 'Same steel, three treatments',
      text: String.raw`Take a 0.40 wt% C steel. Furnace cooling gives 49% proeutectoid ferrite and 51% coarse pearlite by mass, soft and ductile. Air cooling gives a finer pearlite and a somewhat higher strength. If a thin coupon cools fast enough for this composition, mostly martensite can form, giving a hard, brittle response. Tempering the quenched part at a moderate temperature restores toughness at some cost in hardness. The chemical composition stayed the same each time.`,
    }],
    questions: [
      {
        prompt: 'A steel gear must be hard on its teeth and tough in its core. Which treatment idea helps?',
        answer: 'Use surface hardening. Quench the surface or case-harden it, which adds carbon to the outer layer, so the outer layer becomes hard martensite and the core stays tougher. The part is then usually tempered. The gradient exists because the surface cools faster or is enriched in carbon.',
      },
      {
        prompt: 'A quenched tool is hard but chips when dropped. What does tempering change?',
        answer: 'Tempering lets carbon form fine carbides and relieves internal stress. Hardness and strength fall somewhat and toughness rises, so the tool chips less.',
      },
    ],
    takeaways: ['Slow cooling gives pearlite. A fast quench gives martensite.', 'Tempering trades hardness for toughness.', 'Section size limits how deep a quench hardens.'],
    related: ['metals-and-alloys', 'manufacturing-processes'],
    sources: [ironCarbon, mit3032, mit3091],
  },
];

export const classLessons = [
  {
    id: 'metals-and-alloys',
    title: 'Metals and alloys',
    summary: 'Compare the main metal families by stiffness, strength and density.',
    outcome: 'Calculate specific stiffness and specific strength for common alloys and explain why they rank differently.',
    minutes: 11,
    prerequisites: ['defects-slip-and-strengthening'],
    intuition: 'Is an aluminium tie lighter once it is stiff enough?',
    concepts: [
      {
        title: 'Why use alloys',
        text: 'Pure metals are usually soft. Alloying adds other elements to raise strength, resist corrosion or tune density. Steels are iron with carbon and other elements. Stainless steels hold enough chromium, at least about 10.5%, to form a protective oxide. Aluminium alloys are light. Heat-treatable grades such as 6061-T6 are first heated to dissolve the alloying elements, then quenched and held at a moderate temperature, called ageing. Fine precipitates form during ageing and add strength. Titanium alloys combine strength with corrosion resistance and moderate density. Copper alloys conduct well, and magnesium alloys are the lightest structural metals in common use.',
      },
      {
        title: 'Compare per unit mass',
        text: String.raw`When weight matters, divide a property by density. Specific stiffness is \(E/\rho\), with \(E\) in Pa and \(\rho\) in kg/m³, in J/kg. Specific strength is \(\sigma_y/\rho\). For the values used in this course, A36 steel has \(E/\rho=25.5\) MJ/kg, aluminium 25.6 and titanium 25.7. The three have nearly the same specific stiffness. Titanium’s advantage is specific strength, 187 kJ/kg against 32 for A36 and 102 for 6061-T6.`,
      },
      {
        title: 'Typical values are not guaranteed',
        text: 'Alloy designations, tempers and product forms set the real properties, and values vary with thickness and direction. Handbook values are typical. A specification may set a minimum that a supplier guarantees. For example, the SSAB A36 plate data sheet specifies a minimum yield stress of 36 ksi (about 248 MPa) and a tensile strength of 58–80 ksi. One ksi is 1000 pounds per square inch. Our 250 and 450 MPa are teaching values. Welding can lower the strength of a heat-treated alloy near the weld. Use the governing specification for design.',
      },
    ],
    examples: [{
      title: 'Equal stiffness, different mass',
      text: String.raw`A tie must have a stiffness \(k=AE/L\) of \(4\times10^7\) N/m at \(L=2\) m, so \(AE=8\times10^7\) N. Steel needs \(A=400\) mm² and has mass \(7850(400\times10^{-6})(2)=6.3\) kg. Aluminium needs \(A=1160\) mm², which has mass \(2700(1160\times10^{-6})(2)=6.3\) kg. Because \(E/\rho\) is nearly equal, the masses nearly match. The aluminium tie needs a much larger section.`,
    }],
    questions: [
      {
        prompt: 'Compute σy/ρ for 6061-T6 (276 MPa, 2700 kg/m³) and Ti-6Al-4V (828 MPa, 4430 kg/m³).',
        answer: '6061-T6: 276 × 10⁶ / 2700 = 102 kJ/kg. Ti-6Al-4V: 828 × 10⁶ / 4430 = 187 kJ/kg. Titanium has the higher specific strength by about 1.8 times.',
      },
      {
        prompt: 'A report says "aluminium is just as strong as steel because its yield strength is 276 MPa". What is missing from this comparison?',
        answer: 'The comparison omits stiffness, density, fatigue and the load case. Aluminium’s modulus is about a third of steel’s, so a part of the same shape deflects about three times as much. Also, the quoted value applies to a specific temper and product form.',
      },
    ],
    takeaways: ['Alloys trade strength, density, corrosion resistance and cost.', 'E/ρ is nearly equal for steel, aluminium and titanium.', 'Use the specification, not a typical value, to design.'],
    related: ['material-selection-indices', 'composites'],
    sources: [ashbyData, titanium, structuralSteel, kaiserTube],
  },
  {
    id: 'polymers-and-viscoelasticity',
    title: 'Polymers and viscoelastic behaviour',
    summary: 'Explain why plastics are soft, sensitive to temperature and slowly flow under load.',
    outcome: 'Distinguish thermoplastics, thermosets and elastomers and use a simple relaxation or creep model.',
    minutes: 12,
    prerequisites: ['creep-and-relaxation', 'bonding-and-crystal-structures'],
    intuition: 'Why does a plastic clip lose grip?',
    lab: 'relaxation',
    labPrompt: 'Move from 500 to 1000 hours. How much of the original grip remains while the gap stays fixed?',
    labModelNote: 'Assume one relaxation time of 1000 hours at constant temperature. The force arrows use the same scale throughout.',
    concepts: [
      {
        title: 'Long chains and three families',
        text: 'A polymer is made of long chain molecules. In a thermoplastic the chains are held by weak bonds and the material softens on heating, so it can be remelted and moulded. A thermoset has chains joined by cross-links, chemical bonds between chains that form while it cures. On heating it chars and never melts. An elastomer has lightly cross-linked chains that straighten and recoil, giving large reversible strain. Typical glassy polymers have a modulus of 1–3 GPa, about one hundredth that of steel.',
      },
      {
        title: 'The glass transition and temperature',
        text: 'Near the glass transition, sections of a polymer chain can move more easily. The disordered regions are glassy below the transition temperature (Tg) and soften as they pass through it. Amorphous plastics such as acrylic (PMMA) soften sharply near Tg, about 105 °C for this example. High-density polyethylene is partly crystalline. Even above its Tg of roughly −90 °C, crystals help it stay solid until they melt near 137 °C. The temperatures depend on grade and test conditions. A plastic that is tough in summer can be brittle in a cold store, and a part that is stiff at room temperature can sag under load in a warm room.',
      },
      {
        title: 'Viscoelastic response',
        text: String.raw`A viscoelastic material shows both spring-like and flowing behaviour, so its response depends on time. Held at a fixed strain, its stress relaxes as \(\sigma(t)=\sigma_0e^{-t/\tau}\), where \(\tau\) (s) is the relaxation time. Under a fixed stress, strain creeps up toward a limit. A simple model is \(\varepsilon(t)=\varepsilon_\infty(1-e^{-t/\tau})\). Real polymers have many relaxation times, so these single-term forms are a first approximation.`,
      },
    ],
    examples: [{
      title: 'A snap-fit clip',
      text: String.raw`A clip is held at a fixed strain, with \(\tau=1000\) h. After 500 h the stress is \(e^{-0.5}=0.61\) of its starting value, so the clip has lost 39% of its holding force. Under a fixed load, creep strain reaches \(1-e^{-1}=63\%\) of its final value after one relaxation time.`,
    }],
    questions: [
      {
        prompt: 'A plastic bracket carries a steady load for a year and its sag keeps growing, though the load is far below the yield stress. What is happening?',
        answer: 'Creep. Viscoelastic flow lets strain accumulate under steady stress. The designer should use the creep modulus for the service time and temperature. A short-term modulus from a quick test overstates the stiffness.',
      },
      {
        prompt: 'A tensioned polymer strap has a relaxation time of 200 h. What fraction of its tension remains after 400 h?',
        answer: 'e^(−t/τ) = e^(−2) = 0.135. About 13.5% of the original tension remains if the single-term model applies.',
      },
    ],
    takeaways: ['Thermoplastics remelt, thermosets do not and elastomers recoil.', 'Tg marks softening in the disordered regions of a polymer.', 'Viscoelastic stiffness depends on time and temperature.'],
    related: ['composites', 'material-selection-indices'],
    sources: [polymerTable, mit3032, mit3091],
  },
  {
    id: 'ceramics-and-glasses',
    title: 'Ceramics and glasses',
    summary: 'See why hard, stiff ceramics are strong only when flaws are small.',
    outcome: 'Estimate the tensile strength of a ceramic from its fracture toughness and flaw size.',
    minutes: 11,
    prerequisites: ['stress-concentration-and-fracture'],
    intuition: 'Why does a chipped cup break more easily?',
    concepts: [
      {
        title: 'Hard, stiff and brittle',
        text: 'Ceramics are inorganic, non-metallic materials, such as alumina and silicon carbide. Their bonds are strong. Covalent bonds have fixed directions, and in ionic crystals sliding can push like charges together. Both make slip difficult. Many ceramics are stiff and hard but crack before they deform plastically. For the examples here, take a fracture toughness of 4 MPa√m for alumina and 0.75 MPa√m for glass.',
      },
      {
        title: 'Flaws set the strength',
        text: String.raw`A ceramic contains flaws from processing, such as pores and scratches. The largest one in the stressed region sets the strength. Using fracture mechanics, \(\sigma_f=K_{Ic}/(Y\sqrt{\pi a})\), with flaw size \(a\) in metres. Strength therefore scatters from part to part and falls with size, since larger parts contain larger flaws. Designers use statistical methods such as Weibull analysis, which gives the probability of failure at each stress. They also proof-test parts by loading each one above its service stress.`,
      },
      {
        title: 'Loaded in compression or cooled quickly',
        text: 'Opening a flaw concentrates the pull at its tip. Cracks tend to close under compression, so ceramics are much stronger in compression than in tension. Brittle parts are best loaded so that tension is avoided. Sudden temperature change causes thermal shock, because the surface and core change length by different amounts. Glass is an amorphous ceramic, meaning its atoms have no regular crystal order and it has no grains. Toughened glass is heated and then its surfaces are cooled quickly. The surface ends up in compression, which holds small cracks closed. This is also called tempered glass. The steel treatment from the earlier lesson changes the steel’s internal structure instead.',
      },
    ],
    examples: [{
      title: 'Alumina strength from flaw size',
      text: String.raw`With \(K_{Ic}=4\) MPa√m and \(Y=1.12\), a 30 µm flaw gives \(\sigma_f=4/[1.12\sqrt{\pi(30\times10^{-6})}]=368\) MPa. A 100 µm flaw gives 201 MPa. The 300 MPa bending strength used in this course is a teaching value between these estimates. A different product can give a different result. CoorsTek lists 379 MPa for its AD-995 grade.`,
    }],
    questions: [
      {
        prompt: 'A glass rod has a fracture toughness of 0.75 MPa√m and a surface scratch 0.1 mm deep. Use Y = 1.12. At what tensile stress does it fracture?',
        answer: 'σ = 0.75 / (1.12 √(π × 1 × 10⁻⁴)) = 0.75 / (1.12 × 0.01772) = 37.8 MPa. A visible scratch cuts the rod’s strength to a few tens of MPa.',
      },
      {
        prompt: 'Why is a ceramic bearing race loaded in compression more reliable than the same ceramic loaded in tension?',
        answer: 'Compression closes cracks and prevents the unstable growth that tension causes. The strength in compression can be several times the tensile strength, so the same flaws are far less dangerous.',
      },
    ],
    takeaways: ['Ceramics are stiff, hard and brittle.', 'σf = KIc/(Y√(πa)), so the largest flaw sets the strength.', 'Avoid tension and thermal shock in ceramic parts.'],
    related: ['material-selection-indices', 'composites'],
    sources: [alumina, astmE399, mit3032],
  },
  {
    id: 'composites',
    title: 'Composites and the rule of mixtures',
    summary: 'Estimate the stiffness and density of a fibre composite along and across the fibres.',
    outcome: 'Use the rule of mixtures for aligned fibres, and explain why composites are directional.',
    minutes: 12,
    prerequisites: ['metals-and-alloys', 'polymers-and-viscoelasticity', 'ceramics-and-glasses'],
    intuition: 'Why does a fishing rod bend differently across its fibres?',
    lab: 'fibres',
    labPrompt: 'Reduce the fibre share from 60% to 40%. Which modulus falls more in gigapascals?',
    labModelNote: 'Use perfectly bonded continuous fibres at 230 GPa in a 3.5 GPa matrix. These two loading rules give ideal bounds. The model treats the fibre as equally stiff in every direction. Real carbon fibre is much less stiff across its width, so measured values can differ.',
    concepts: [
      {
        title: 'Strong fibres in a light matrix',
        text: 'A composite combines two materials so that the result has properties neither has alone. A fibre composite embeds strong, stiff fibres, such as carbon or glass, in a matrix, often a polymer such as epoxy. The fibres carry most of the load. The matrix holds them in place, passes load between them and protects them. Concrete reinforced with steel bars works on the same principle at a larger scale.',
      },
      {
        title: 'Rule of mixtures',
        text: String.raw`Volume fraction is the share of space taken up by the fibres. For continuous aligned fibres with volume fraction \(V_f\), fibre modulus \(E_f\) and matrix modulus \(E_m\), the modulus loaded along the fibres is \[E_\parallel=V_fE_f+(1-V_f)E_m\] and, loaded across them, \[E_\perp=\left[\frac{V_f}{E_f}+\frac{1-V_f}{E_m}\right]^{-1}.\] Density mixes the same way along its volume fractions. The first is an upper bound, because fibres and matrix strain together. The second is a lower bound, because they carry the same stress in series.`,
      },
      {
        title: 'Directional behaviour and failure',
        text: 'A single aligned ply is stiff and strong along the fibres and weak across them. Laminates stack plies at different angles to balance the directions, which lowers the strength along any single direction. Composites fail by fibre breakage, matrix cracking or delamination between plies, and they have no yield plateau. Joints and impact damage need special attention.',
      },
    ],
    examples: [{
      title: 'A carbon–epoxy ply',
      text: String.raw`Take \(V_f=0.60\), \(E_f=230\) GPa, \(E_m=3.5\) GPa, fibre density 1800 kg/m³ and matrix density 1200 kg/m³. Then \(E_\parallel=0.6(230)+0.4(3.5)=139.4\) GPa and \(E_\perp=1/[0.6/230+0.4/3.5]=8.55\) GPa. The density is \(0.6(1800)+0.4(1200)=1560\) kg/m³. Along the fibres, \(E/\rho=89\) MJ/kg, about 3.5 times that of steel, and across them it is only 5.5 MJ/kg.`,
    }],
    questions: [
      {
        prompt: 'For the same constituents and V_f = 0.30, find E_parallel and E_perp.',
        answer: 'E∥ = 0.3(230) + 0.7(3.5) = 69 + 2.45 = 71.5 GPa. E⊥ = 1/[0.3/230 + 0.7/3.5] = 1/[0.001304 + 0.2] = 4.97 GPa.',
      },
      {
        prompt: 'A designer treats a carbon–epoxy panel as if it were isotropic with E = 139 GPa in every direction. What error does this make?',
        answer: 'That modulus applies only along the fibres. Across them the modulus is about 8.6 GPa, 16 times lower. A panel loaded in the weak direction will deflect much more than predicted.',
      },
    ],
    takeaways: ['E∥ = VfEf + (1 − Vf)Em, an upper bound.', 'E⊥ uses the series form and is much lower.', 'Composites are directional and fail by delamination as well as fibre breakage.'],
    related: ['material-selection-indices', 'hoist-beam-design-review'],
    sources: [mit311, ashbyData],
  },
];
