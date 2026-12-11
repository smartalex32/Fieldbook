import { introduction, lesson } from './lesson.js';
import { buoyancy, curvedPressure, density, gauges, loading, pascal, pressure, submerged } from './sources.js';

export const waterAtRest = [
  introduction({
    id: 'how-water-pushes',
    title: 'How water pushes',
    summary: 'Explain why two identical windows can carry different loads underwater.',
    figure: true,
    concepts: [
      ['Two windows', 'A freshwater research pontoon has two inspection windows, one just below the water and one lower down. The lower window has more water above it. In water at rest, that extra water weighs more and raises the local pressure. **Hydrostatics** is the study of forces and pressure in fluids at rest.'],
      ['Mass in a given space', '**Density** is mass per unit volume. One cubic metre of our model fresh water has a mass of 1,000 kilograms. A denser liquid packs more mass into the same volume. At the same depth it pushes harder if both water surfaces are open to the same air.'],
      ['From a point reading to a force', '**Pressure** is force per unit area. The unit is the pascal, one newton per square metre. Pressure acts perpendicular to each small patch of the window. Add up the pushes across the face to estimate the force on the whole window.'],
    ],
    sources: [density, pressure],
  }),
  lesson({
    id: 'density-and-depth',
    title: 'Read pressure at a depth',
    summary: 'Find gauge and absolute pressure from density and vertical depth.',
    prerequisites: ['how-water-pushes'],
    relevance: 'Optional refresher. [Pressure and buoyancy](#course/physics-for-engineers/pressure-and-buoyancy) reviews force per area and density.',
    intuition: 'A freshwater probe and a seawater probe report different numbers on the same workbench. Check what each sensor treats as zero before comparing readings underwater.',
    concepts: [
      ['Compare densities', 'Divide mass by volume to get density in kilograms per cubic metre. **Specific gravity** is the ratio of a density to a named reference density. We use fresh water at a nominal 1,000 kg/m³. Model seawater at 1,025 kg/m³ has a specific gravity of 1.025 relative to that reference. The ratio has no units. Real water density varies with conditions.'],
      ['Follow the vertical water column', 'In a connected liquid at rest, the pressure at the same depth is the same wherever the liquid has the same density profile and surface pressure. Use vertical depth even when a cable or wall runs at an angle. For uniform liquid open to the air, gauge pressure is $p_g=\\rho gh$. Here $p_g$ is pressure above the surrounding air in pascals, $\\rho$ is density in kg/m³, $g$ is gravitational acceleration in m/s² and $h$ is vertical depth in metres. Use $g=9.81\\,\\mathrm{m/s^2}$ throughout this course.'],
      ['Choose a zero', '**Gauge pressure** uses the local atmosphere as zero. **Absolute pressure** uses a vacuum as zero. Add the local atmospheric pressure to the gauge reading to find the absolute reading. For a wall with fluids on both sides, subtract their pressures at the same point to get the net push.'],
      ['Read a liquid column', 'A **manometer** measures pressure difference with the height difference between liquid levels. Picture a U-shaped tube partly filled with fresh water, with one end open to the air and the other connected to a gas line. If the open side stands 0.20 m higher, the gas pressure supports that extra column. Multiply the height by 9,810 Pa/m to find 1,962 Pa, or 1.962 kPa, above atmospheric pressure. Treat the gas density as negligible for this reading. **Pascal’s principle** says that a change in applied pressure travels undiminished throughout an enclosed liquid at rest. Pressure can still vary with height.'],
    ],
    example: ['A 2 m freshwater reading', 'At 2 m, the gauge reading is $1{,}000\\times9.81\\times2=19{,}620$ Pa, or 19.62 kPa. If the atmosphere is at 101.3 kPa, the absolute reading is 120.92 kPa. In the model seawater, the gauge reading is $1{,}025\\times9.81\\times2=20{,}110.5$ Pa, or 20.11 kPa. The change comes from the liquid density.'],
    practice: [
      ['Find the water depth for a freshwater gauge reading of 29.43 kPa.', 'Convert to 29,430 Pa and divide by $1{,}000\\times9.81$ Pa/m. The pressure corresponds to 3.00 m of uniform fresh water.'],
      ['A sealed instrument reads 111.11 kPa absolute at 1 m in the same fresh water. What is the local air pressure?', 'The water adds 9.81 kPa. Subtract it from 111.11 kPa to obtain 101.30 kPa.'],
    ],
    check: ['With both liquid surfaces exposed to the same air, compare gauge pressure at the same depth in fresh water and in model seawater with specific gravity 1.025.', ['It is the same in both liquids.', 'It is 2.5% higher in the seawater.', 'It is 2.5 kPa higher in the seawater.'], 1, 'At fixed depth and gravity the gauge pressure scales with density, so multiplying density by 1.025 multiplies pressure by 1.025.'],
    sources: [density, gauges, pascal],
    lab: 'pressure-panel', labPrompt: 'With the top at 0 m, note the bottom pressure. Set the top to 1 m and compare the top and bottom readings. Then choose the denser water.',
  }),
  lesson({
    id: 'loads-on-plane-surfaces',
    title: 'Find the force on a flat panel',
    summary: 'Turn a depth-dependent pressure field into one resultant force.',
    prerequisites: ['density-and-depth'],
    intuition: 'A technician needs the total water force on a flat hatch. A sensor at its lower edge reads the highest pressure on the face.',
    figure: true, figureAfter: 'Add the small pushes',
    concepts: [
      ['Add the small pushes', 'Pressure times a patch area gives a force. On a flat face these forces all point in the same direction, perpendicular to the face. Add their magnitudes to get the **resultant**, a single force that represents their combined push. This lesson uses water on one side and air at surface pressure on the other.'],
      ['Use the centre of area', 'The **area centroid** is the average position of the area patches, with larger patches counting more. In uniform water the pressure changes linearly with vertical depth. Averaging that pressure over the area gives the pressure at the centroid. The resultant is $F=\\rho g h_c A$. Here $F$ is force in newtons, $\\rho$ is density in kg/m³, $g$ is gravitational acceleration in m/s², $h_c$ is the centroid’s vertical depth in metres and $A$ is wetted area in m².'],
      ['Keep slope and depth distinct', 'For an inclined plate, measure area along the face. Measure depth downward from the surface. If one metre down the face drops only 0.5 m vertically, it adds only 0.5 m of pressure head.'],
      ['When the face curves', 'Pressure still pushes perpendicular to each patch, but on a curve the patches face different ways. Add the horizontal pushes and the vertical pushes separately. Picture a gate that forms the curved bottom of a quarter-circle of fresh water. The radius and the width of the gate are each 1 m, and the top edge meets the free surface. Take air at surface pressure on the dry side.\n\nFor the horizontal push, replace the curved gate with its vertical shadow. The shadow covers 1 m² and its centre is 0.50 m deep. The flat-panel rule gives 4,905 N, or 4.91 kN. For the downward push, use the weight of the water directly above the gate. The quarter-cylinder holds about 0.785 m³, which weighs 7.70 kN. These are the two components of the water load.'],
    ],
    example: ['A hatch inclined at 30° above horizontal', 'The fully wet rectangular hatch is 1 m wide and 2 m long along the slope. Its top is at 1 m depth. Its midpoint is 1 m down the slope, or $1\\times\\sin(30^\\circ)=0.50$ m deeper. Use $h_c=1.50$ m and $A=2.00$ m². The resultant is $1{,}000\\times9.81\\times1.50\\times2.00=29{,}430$ N, or 29.43 kN, perpendicular to the hatch.'],
    practice: [
      ['Find the water force on a 1 m × 2 m vertical plate with its top at the freshwater surface.', 'The centroid is 1 m down and the wetted area is 2 m². The force is $1{,}000\\times9.81\\times1\\times2=19{,}620$ N, or 19.62 kN, horizontal into the plate.'],
      ['The same 2 m² plate lies horizontal at a depth of 2 m. What force acts on it?', 'The whole plate has gauge pressure 19.62 kPa. Multiply by 2 m² to obtain 39.24 kN, perpendicular to the plate. Water above the plate pushes down.'],
    ],
    check: ['Which depth gives the mean net pressure on a fully submerged flat face in constant-density water with atmospheric air on the far side?', ['The shallowest point of the face', 'The deepest point of the face', 'The vertical depth of the area centroid'], 2, 'Pressure varies in proportion to vertical depth, so the area-weighted mean pressure occurs at the area-weighted mean depth.'],
    sources: [density, pressure, curvedPressure],
    lab: 'pressure-panel', labPrompt: 'Compare a vertical plate 1 m tall with one 2 m tall, both starting at the surface. Explain the change in force using both area and average pressure.',
  }),
  lesson({
    id: 'centre-of-pressure',
    title: 'Find where the water force acts',
    summary: 'Locate the centre of pressure by matching the moments on a panel.',
    prerequisites: ['loads-on-plane-surfaces'],
    relevance: 'Optional refresher. [Rigid-body rotation](#course/physics-for-engineers/rigid-body-rotation) reviews turning effects about an axis.',
    intuition: 'A hinge lets a hatch swing. A force estimate alone cannot tell you how hard the hatch will turn about the hinge.',
    concepts: [
      ['Find the turning effect', 'A **moment** is the turning effect of a force about a point or axis. Its size is the force times the perpendicular distance to its line of action. Forces acting on a deep patch can have both a larger push and a longer distance to the hinge.'],
      ['Match total force and moment', 'The **centre of pressure** is where one resultant force gives the same turning effect as the spread-out pressure. For a vertical plate with a horizontal top hinge, multiply each small patch force by its distance below the hinge. Add those moments, then divide by the total force to get the centre’s distance below the hinge. With zero force there is no unique centre of pressure.'],
      ['A triangle of pressure', 'For a constant-width face starting at the surface, pressure grows from zero at the top to its maximum at the bottom. The force follows the area of a triangle in a plot of pressure against depth. Its line of action passes two-thirds of the way down. A deeper top adds a uniform rectangular part to the diagram. That part acts at mid-height, moving the centre of pressure towards the area centroid.',
        'For a plane face in uniform water, the vertical offset below the centroid is $I_c\\sin^2\\alpha/(h_c A)$. Here $I_c$ is the face area’s second moment in m⁴ about the horizontal axis through its centroid, $\\alpha$ is tilt above horizontal, $h_c$ is centroid depth in metres and $A$ is wet area in m². To obtain the result, write local depth as centroid depth plus distance down the face times the sine of tilt. The uniform part contributes zero moment about the centroid, and the linear part contributes an integral of distance squared. Divide by the resultant and project the along-face offset onto the vertical. For a 1 m by 2 m vertical panel with its top at the surface, $I_c=1\\times2^3/12=2/3$ m⁴. The offset is $(2/3)/(1\\times2)=1/3$ m.'],
    ],
    example: ['The 2 m hatch with a top hinge', 'The 1 m wide freshwater hatch carries 19.62 kN. The triangular pressure distribution places its centre $2\\times2/3=1.333$ m below the hinge. The hinge moment is $19.62\\times1.333\\approx26.16$ kN·m. Putting the force at the 1 m area centroid would give 19.62 kN·m and understate the moment.'],
    practice: [
      ['Move the top of the same 2 m face to 3 m below the surface. Find where the resultant acts relative to the top hinge.', 'The uniform part carries $29.43\\,\\mathrm{kPa}\\times2\\,\\mathrm{m^2}=58.86$ kN at 1 m. The triangular part carries 19.62 kN at 1.333 m. Divide the combined moment, $58.86+26.16=85.02$ kN·m, by 78.48 kN to obtain 1.083 m below the top.'],
    ],
    check: ['For a constant-width vertical plate starting at the water surface, where is the centre of pressure measured down from the top?', ['At one-third of the height', 'At one-half of the height', 'At two-thirds of the height'], 2, 'The centre of pressure follows the centroid of the triangular pressure diagram, towards the high-pressure bottom.'],
    sources: [pressure],
    lab: 'pressure-panel', labPrompt: 'Move the top depth from 0 to 3 m. Compare the two depths in the table and explain why their difference shrinks.',
  }),
];

export const equilibrium = [
  introduction({
    id: 'balance-and-displacement', title: 'What keeps a platform afloat?',
    summary: 'Use upward push, downward weight and turning effects to explain a resting float.',
    figure: true,
    concepts: [
      ['Water moves out of the way', 'A pontoon occupies space that would otherwise hold water. The volume of water it makes room for is its **displaced volume**. Water pressure acts all around the wet hull. The larger upward push on deep surfaces leaves an overall upward force called buoyancy.'],
      ['Two balances', 'A body in **static equilibrium** remains at rest. Its forces add to zero, and its turning effects, or moments, also add to zero. If buoyancy and weight are the only forces, they must have equal sizes and act along the same vertical line.'],
      ['Two points to track', 'Weight acts through the **centre of gravity**, which depends on where the platform carries its mass. Buoyancy acts through the **centre of buoyancy**, the centre of the displaced volume in uniform water. Moving a load changes the first point. Tipping the hull usually changes the second.'],
    ],
    sources: [buoyancy, loading],
  }),
  lesson({
    id: 'archimedes-and-draft', title: 'Calculate displacement and draft',
    summary: 'Use Archimedes’ principle to find how deep a pontoon sits.',
    prerequisites: ['balance-and-displacement'],
    intuition: 'The research team moves a platform from a freshwater basin to salt water. Ask what changes when its equipment and total mass stay fixed.',
    concepts: [
      ['Weigh an equivalent volume of water', '**Archimedes’ principle** says the upward buoyant force equals the weight of the displaced fluid. For uniform water, $F_B=\\rho g V$. Here $F_B$ is force in newtons, $\\rho$ is water density in kg/m³, $g$ is gravitational acceleration in m/s² and $V$ is displaced volume in m³. A freely floating body at rest has $F_B=W$, where $W=mg$ is weight in newtons and $m$ is the body’s mass in kilograms. So $V=m/\\rho$. State the units when reporting displacement. It can refer to a volume, mass or weight.'],
      ['Use the hull shape', '**Draft** is the distance down from the waterline to a stated bottom reference on the hull. **Freeboard** is the distance up from the waterline to a stated deck reference. For a level rectangular box in uniform water, displaced volume is length times beam times draft. Beam is the width across the hull. A shaped hull needs the geometry below the waterline.'],
      ['Check reserve', '**Reserve buoyancy** comes from enclosed volume above the waterline that can keep displacing water as the body sinks deeper. The box model reaches zero reserve when its top reaches the waterline upright. If the required volume exceeds the whole sealed box, there is no surface float equilibrium.'],
    ],
    example: ['The baseline pontoon', 'The box is 6 m long, 3 m wide and 1.20 m deep, and carries 9,000 kg total. In fresh water the displaced volume is $9{,}000/1{,}000=9.00$ m³. Dividing by 18 m² gives 0.50 m draft and leaves 0.70 m upright freeboard. In denser water at 1,025 kg/m³ the volume is 8.78 m³ and the draft is about 0.488 m. Both cases carry the same weight.'],
    practice: [
      ['Add 900 kg to the level pontoon in fresh water. Calculate draft and freeboard.', 'The required volume is $9{,}900/1{,}000=9.9$ m³. Divide by 18 m² for 0.55 m draft. The freeboard is $1.20-0.55=0.65$ m.'],
      ['Find the full volume of a 6 m × 3 m × 0.75 m sealed box. Would it support 14,000 kg at the surface of fresh water?', 'The sealed volume is 13.5 m³, so full immersion supports at most 13,500 kg of mass. The required 14.0 m³ exceeds capacity.'],
    ],
    check: ['The same pontoon floats upright in denser water. What changes?', ['Displaced mass decreases and draft decreases.', 'Displaced mass stays fixed and draft decreases.', 'Displaced mass stays fixed and draft increases.'], 1, 'Equilibrium fixes the displaced mass at the body mass. A smaller volume of denser water contains that mass.'],
    sources: [buoyancy, loading],
    lab: 'loading', settings: { mode: 'draft' }, labPrompt: 'Switch water density. Then add 900 kg of fixed ballast in fresh water. Compare draft and reserve volume with the starting readings.',
  }),
  lesson({
    id: 'weight-ledger-and-moments', title: 'Track where the weight acts',
    summary: 'Use a mass ledger and moment arms to predict the effect of a moved load.',
    prerequisites: ['archimedes-and-draft'],
    intuition: 'The team shifts its sampling package from the centre to the rail. The platform has the same mass, yet one side sits deeper.',
    concepts: [
      ['Set coordinates before weighing', 'Record each item’s mass and its position. Use the keel baseline as zero height, the centreline as zero sideways position, and midlength as zero fore-and-aft position. In uniform gravity the **centre of mass** and the **centre of gravity** coincide. Each coordinate of this point is a mass-weighted average.'],
      ['Multiply by distance first', 'For one coordinate, multiply each item mass by its signed position, add those products and divide by the total mass. In symbols, $r_G=\\sum_i m_i r_i/m$. Here $r_G$ and $r_i$ are the combined and item coordinates in metres, $m_i$ is each item mass in kg, $m$ is the total in kg and $i$ indexes the items. Repeat separately in each direction.'],
      ['Distinguish a move from an addition', 'Moving an existing object changes its coordinate in the ledger. Adding ballast changes both the numerator and the total mass. The shifted weight line exerts a moment about the old centre of buoyancy. As a floating hull tilts, its centre of buoyancy moves until the moments can balance or the model loses its equilibrium.'],
    ],
    example: ['Move the sampling package', 'The fixed structure is 8,400 kg at 0.80 m above the keel. The 600 kg package is at 1.55 m. The combined height is $(8{,}400\\times0.80+600\\times1.55)/9{,}000=0.85$ m. Move the package 1.5 m right without changing height. The combined sideways offset is $600\\times1.5/9{,}000=0.10$ m. The upright weight moment about the old buoyancy line is $88{,}290\\times0.10=8{,}829$ N·m, or 8.829 kN·m towards the right.'],
    practice: [
      ['Keep the package centred but raise it 0.60 m. Find the new centre-of-gravity height.', 'The combined point rises by $600\\times0.60/9{,}000=0.04$ m. The new height is 0.89 m above the keel.'],
    ],
    check: ['What changes when a fixed payload moves sideways at the same height?', ['The displacement mass increases.', 'The combined weight moves sideways.', 'The combined weight moves upwards.'], 1, 'Only the lateral moment in the mass ledger changes. Total mass and the vertical moment stay the same.'],
    sources: [loading],
    lab: 'loading', settings: { mode: 'weights' }, labPrompt: 'Move the package to the right and raise it. Compare total mass and the two centre-of-gravity coordinates. Return the package to the middle with Reset.',
  }),
  lesson({
    id: 'submerged-equilibrium', title: 'Balance a submerged instrument',
    summary: 'Separate a submerged instrument’s tendency to rise from its tendency to return upright.',
    prerequisites: ['balance-and-displacement', 'archimedes-and-draft'],
    relevance: 'Further study. [What can you learn from moving water?](#course/fluid-dynamics-computational-fluid-dynamics/flow-case-briefing) starts with questions about flow around a submerged instrument and what to measure.',
    intuition: 'A sensor can hover at a test depth yet hang sideways. The team needs both a force and an orientation check.',
    figure: true, figureAfter: 'A separate orientation check',
    concepts: [
      ['A fully wet body displaces its outside volume', 'For a rigid sealed object fully underwater in uniform water, moving deeper raises pressure but leaves buoyant force unchanged. The extra pressure acts in all directions. A body has **neutral buoyancy** if its weight equals the weight of the fluid it displaces. It is then **neutrally buoyant**. If it is heavier it tends to sink, and if it is lighter it tends to rise.'],
      ['A separate orientation check', 'Once the net vertical force is zero, tilt the instrument a little and look at the lines of action of the two forces. In uniform water the centre of buoyancy is fixed relative to the rigid body. With the centre of gravity below the centre of buoyancy, the two vertical forces tend to restore the upright position. If the two points coincide, these forces give no restoring moment.'],
      ['Forces a tether can supply', 'A taut tether adds another force at its attachment. An instrument that would sink can be held from above by upward tension. A buoyant instrument can be held down by a tether anchored below. Include the tether in both balances.'],
    ],
    example: ['One instrument in two uniform liquids', 'The sealed instrument displaces 0.100 m³ and has mass 101.25 kg. Fresh water displaces 100 kg, so the net upward force is $(100-101.25)\\times9.81=-12.26$ N. In the 1,025 kg/m³ water, the displaced mass is 102.5 kg and net upward force is +12.26 N. A mount or tether carrying that difference can hold the instrument vertically in place if it also balances the moments.'],
    practice: [
      ['A 0.050 m³ instrument has mass 50 kg in uniform fresh water. Its centre of gravity is 0.05 m above its centre of buoyancy in the intended upright pose. What happens after a slight tilt?', 'It displaces 50 kg and has zero net vertical force. Its centre of gravity is above its centre of buoyancy. The resulting moment increases the small tilt, so vertical force balance alone does not hold the intended orientation.'],
    ],
    check: ['A rigid sealed instrument is fully submerged in uniform water. Which change leaves its buoyant force the same?', ['Lower it by 1 m.', 'Increase its sealed volume.', 'Increase the surrounding density.'], 0, 'A depth change within a uniform liquid leaves both displaced volume and density unchanged.'],
    sources: [buoyancy, submerged],
    lab: 'instrument', labPrompt: 'Set Lower-layer density to 1,000 kg/m³. Move the instrument down and compare gauge pressures with its net vertical force.',
    labModelNote: 'With both layers set to the same density the boundary has no physical effect. This lab keeps the instrument vertical and does not solve for its orientation.',
  }),
];
