import { cfd, choking, feynman, fluidDynamics, gasFlow, heatTransfer, si, universityPhysics as physics } from './sources.js';

export const fluids = [
  {
    id: 'pressure-and-buoyancy',
    lab: 'probe',
    labPrompt: 'Raise air pressure to 105 kPa. Does the depth change? Compare the two dials before moving the surface.',
    labModelNote: 'The absolute reading includes the air above the surface. Only the excess above air tells us the water depth.',
    intuition: 'How does a floating bottle stay up? Water pushes harder on its underside. To measure that extra push, put a probe below the surface. Before calling it a rise in the river, subtract the pressure from the air above the water.',
    title: 'Pressure, depth and buoyancy',
    summary: 'Translate the station’s pressure reading into water depth and determine how much water a float displaces.',
    outcome: 'Compute signed gauge pressure and predict equilibrium displacement of a float.',
    minutes: 12,
    prerequisites: ['forces-and-friction'],
    concepts: [
      {
        title: 'A water column has weight',
        text: String.raw`An absolute reading uses vacuum as zero, so it includes air pressing on the river. Pressure \(p\) (Pa) is the force at right angles to a surface divided by its area. In a static liquid of constant density \(\rho\) (kg/m³), vertical force balance on a thin layer gives \(dp/dz=-\rho g\) with height \(z\) (m) positive upward and local gravity \(g\) (m/s²). At depth \(d\) (m) below the free surface, \(p=p_{\rm air}+\rho gd\), where \(p_{\rm air}\) (Pa) is the absolute air pressure. Gauge pressure relative to that same air is just \(\rho gd\).`,
      },
      {
        title: 'The difference in pressure supports a float',
        text: String.raw`Pressure acts inward on a wetted surface. The greater pressure on the lower parts of an immersed object produces the net buoyant force \(F_b=\rho g V_{\rm disp}\) in N, where \(V_{\rm disp}\) (m³) is displaced volume. At vertical equilibrium a freely floating instrument of mass \(m\) (kg) displaces \(m/\rho\) in m³. Float orientation also requires torque balance between weight and the distributed pressure force.`,
      },
      {
        title: 'Correct the pressure reference',
        text: 'An absolute probe reads relative to vacuum. A vented probe can measure the water directly relative to the air at its vent. Compare a submerged absolute reading with a simultaneous atmospheric reading to estimate depth. Check density when salinity or temperature changes and check stagnant-port placement if the intake pump is running.',
      },
    ],
    examples: [{ title: 'Recover depth after a storm', text: 'The probe reads 107.8 kPa absolute, and local air reads 100.0 kPa absolute. For density 1,000 kg/m³ and g = 9.8 m/s², depth is 7,800 Pa / (9,800 N/m³) ≈ 0.80 m.' }],
    questions: [{ prompt: 'A 1.5 kg float has total volume 2.0 L. How much sits below the surface in fresh water at 1,000 kg/m³?', answer: 'It displaces 1.5 kg / (1,000 kg/m³) = 0.0015 m³ = 1.5 L, so three quarters of its volume is submerged. This uses vertical equilibrium with negligible air buoyancy.' }],
    sources: [physics(1, 14, 'Pressure in a fluid and Archimedes’ principle'), fluidDynamics],
  },
  {
    id: 'continuity-and-bernoulli',
    intuition: 'Why does a hose jet speed up at a narrow end? Use the same water flow through both sections, then account separately for pressure, height and losses.',
    title: 'Continuity and Bernoulli’s equation',
    summary: 'Follow water through a change in pipe area and compare ideal pressure with a loss budget.',
    outcome: 'Predict section speed and pressure for steady flow, then identify effects requiring extra terms.',
    minutes: 14,
    prerequisites: ['pressure-and-buoyancy', 'work-energy-power'],
    lab: 'fluid',
    labPrompt: 'Reduce the diameter ratio from 0.75 to 0.50. Watch the outlet pressure and speed. Then set speed to zero and raise the outlet.',
    labModelNote: 'An outlet above the inlet has lower pressure even with the water at rest. During flow a contraction adds a dynamic pressure change.',
    concepts: [
      {
        title: 'Follow mass through a section',
        text: String.raw`A control volume is a region bounded by surfaces you choose. Through a section of area \(A\) (m²), uniform normal speed \(v\) (m/s) carries volume flow \(\dot V=Av\) (m³/s) and mass flow \(\dot m=\rho Av\) (kg/s). At steady state with one inlet, one outlet and no leakage, inlet and outlet mass rates match. The dots over volume and mass mean rates per second. Use subscripts 1 and 2 for inlet and outlet. For fixed density, \(A_1v_1=A_2v_2\). Halving a circular diameter quarters area.`,
      },
      {
        title: 'Follow mechanical energy along a streamline',
        text: String.raw`A **streamline** follows the direction of a flow at every point, the way an arrow drawn on water would point along its motion. Suppose the flow stays steady, the density stays constant and we ignore friction. Then in this incompressible, inviscid flow with only gravity as a body force, \(p+\tfrac12\rho v^2+\rho gz\) is constant along a streamline. All three terms have units Pa. Pressure \(p\) (Pa), speed \(v\) (m/s), density \(\rho\) (kg/m³), gravity \(g\) (m/s²) and elevation \(z\) (m) must refer to consistent stations and references. Across streamlines the constant can differ.`,
      },
      {
        title: 'Budget head in real hardware',
        text: String.raw`Dividing the pressure sum by \(\rho g\) gives head in metres of fluid. In the lab below, water rises in each open tube until its weight balances the pressure above ambient at the tapping point. Each water level shows the pressure head plus elevation. The gap from each water level to the lab’s dashed line is the speed head, \(v^2/(2g)\). With no losses or pump, that line stays level because total head is constant. A pump adds head and friction or a fitting dissipates mechanical head. Across those components, account for shaft input and head loss before attributing a pressure difference to speed. Vapour pressure is the absolute pressure at which water starts to boil at its current temperature. It is about 2.3 kPa at 20 °C. Use absolute pressure when comparing local pressure with the vapour pressure of water. A small absolute margin flags risk of vapour pockets.`,
      },
    ],
    examples: [{ title: 'An ideal intake reducer', text: 'A 40 mm opening feeds a 20 mm section at equal elevation. With 1.0 m/s upstream and water at 1,000 kg/m³, downstream speed is 4.0 m/s. Pressure change is ½(1,000 kg/m³)(1² − 4²) m²/s² = −7.5 kPa. Any loss further reduces predicted outlet pressure for the same flow through the reducer.' }],
    questions: [{ prompt: 'At the same speeds, the second section is 0.50 m higher. What is the ideal pressure change?', answer: 'The elevation adds a ρgΔz = (1,000 kg/m³)(9.8 m/s²)(0.50 m) = 4.9 kPa drop. The total ideal change is −7.5 kPa − 4.9 kPa = −12.4 kPa.' }],
    sources: [physics(1, 14, 'Fluid dynamics and Bernoulli’s equation'), fluidDynamics],
  },
  {
    id: 'viscous-flow-and-loads',
    intuition: 'Why is a thin drinking straw hard to draw through? Water rubs along a narrow sample tube, and air pushes on a station enclosure outside. Look at where each fluid moves and where the load acts before using a formula.',
    title: 'Viscosity, boundary layers, drag and lift',
    summary: 'Estimate pipe loss and distinguish the effects of shear, separation and pressure around a station enclosure.',
    outcome: 'Compute a Reynolds number, choose a friction model and interpret fluid force components.',
    minutes: 15,
    prerequisites: ['continuity-and-bernoulli'],
    concepts: [
      {
        title: 'Viscosity transfers momentum across layers',
        text: String.raw`Viscosity measures resistance to neighbouring layers sliding past one another. Shear stress means the sideways force per unit area. In a Newtonian fluid it is proportional to how quickly speed u changes with distance y across layers. In simple shear, \(\tau_{\rm shear}=\mu\,du/dy\) (Pa). Here dynamic viscosity \(\mu\) is in Pa·s, and \(du/dy\) is the velocity gradient in s⁻¹ normal to the surface. Reynolds number \(\mathrm{Re}=\rho vL/\mu\) compares inertial to viscous effects using density \(\rho\) (kg/m³), speed \(v\) (m/s) and a specified length \(L\) (m). In a round pipe use the inside diameter and bulk speed, the flow rate divided by the pipe area. Below about Re = 2,300, flow usually stays in smooth layers (laminar flow). Above about 4,000, irregular motion usually mixes the layers (turbulent flow). Between these values the flow can switch, so allow for both. Other shapes can have different limits.`,
      },
      {
        title: 'A wall develops a boundary layer',
        text: 'At a stationary solid wall, a viscous fluid usually satisfies no slip, so its local speed is zero. The boundary layer is the region over which velocity rises towards the outer flow. A pressure rise downstream can slow the layer enough that it separates from the surface. The disturbed flow left behind the object is its wake. Separation can greatly change the pressure forces.',
      },
      {
        title: 'Pressure loss inside a pipe',
        text: String.raw`Fully developed flow has a speed profile that no longer changes along the pipe. In a straight round pipe the pressure drop is \(\Delta p=f_D(L/D)\rho v^2/2\) (Pa), where \(f_D\) is the dimensionless Darcy friction factor, \(L\) the run length and \(D\) inside diameter, both in m. Fully developed laminar flow has \(f_D=64/\mathrm{Re}\). For turbulent flow, choose a measured relationship that accounts for wall roughness and Reynolds number.`,
      },
      {
        title: 'Drag and lift outside',
        text: String.raw`Wind pushes a cover along the flow (drag) and can push it at right angles to the flow (lift). With dynamic pressure \(\rho v^2/2\) (Pa), reference area \(A\) (m²), and dimensionless coefficients \(C_D,C_L\), the respective forces are \(\tfrac12\rho v^2AC_D\) and \(\tfrac12\rho v^2AC_L\) in N. Surface pressure and shear contribute to both forces. An asymmetric pressure distribution can produce lift even for a stationary tilted cover. Choose coefficients for the geometry, orientation and regime.`,
      },
    ],
    examples: [{ title: 'A laminar sample tube', text: 'In 3.0 m of 4 mm round tubing, fresh water at ρ = 1,000 kg/m³ and μ = 0.001 Pa·s flows at 0.10 m/s. Re = 400, well below 2,300, so the flow is laminar and fD = 64/400 = 0.16. The pressure drop is Δp = (0.16)(3.0/0.004)(5 Pa) = 600 Pa. Use this estimate for the developed straight run and add entrance or fitting losses separately.' }],
    questions: [{ prompt: 'Wind speed doubles while density and drag coefficient stay approximately constant. How does drag change?', answer: 'It quadruples because dynamic pressure scales with speed squared. Re doubles too, so check that the coefficient remains appropriate at the new speed.' }],
    sources: [fluidDynamics, feynman('II', 41, 'Viscous flow')],
  },
  {
    id: 'flow-similarity-and-cfd',
    lab: 'similarity',
    labPrompt: 'Shrink the length fraction from a half to a quarter. Can one speed match both effects? Then try full size.',
    labModelNote: 'The solid curve matches the Reynolds number and the dashed curve matches the Froude number.',
    intuition: 'Will a half-size river model make the right waves? A scale model can copy shape yet give the wrong balance of forces. Check which effects must stay in the same proportion to make the trial useful.',
    title: 'Flow similarity, compressibility and CFD',
    summary: 'Design a scaled intake trial and decide what evidence a computation needs.',
    outcome: 'Select dimensionless groups for a regime and distinguish convergence checks from validation.',
    minutes: 15,
    prerequisites: ['viscous-flow-and-loads', 'units-and-dimensions'],
    concepts: [
      {
        title: 'Match effects as well as shape',
        text: String.raw`Geometric similarity means copying angles and scaling all lengths by the same factor, including the size of rough patches where relevant. Dynamic similarity also preserves ratios of governing effects. Match Reynolds number for a viscous comparison. Where free-surface waves and gravity matter, check Froude number \(\mathrm{Fr}=v/\sqrt{gL}\), using speed \(v\) (m/s), gravity \(g\) (m/s²) and length \(L\) (m). Two groups can demand different model speeds. Choose which effect drives the decision and bound the other mismatch.`,
      },
      {
        title: 'Use Mach number to screen density changes',
        text: String.raw`Mach number \(\mathrm{Ma}=v/c_s\) compares speed \(v\) to local sound speed \(c_s\), both in m/s. In steady low-speed air flow, \(\mathrm{Ma}\lesssim0.3\) is a common first screen for small motion-induced density changes. For example, 34 m/s in air with sound speed 340 m/s gives Ma = 0.10. Slowing that air to rest without heat transfer or losses increases density by about half the squared Mach number, or 0.5%. Heating, stratification or large pressure differences can still alter density. Near sonic speed density, pressure and energy couple strongly. A gas can choke at a throat, where reducing downstream pressure may no longer raise mass flow at fixed upstream state.`,
      },
      {
        title: 'Give the numerical model a physical target',
        text: 'Computational fluid dynamics (CFD) splits the space the fluid occupies into a grid or mesh. It uses conservation of mass and momentum, and often energy, to calculate how the flow behaves across that mesh. Specify wall, inlet and outlet conditions, fluid properties and the rule used to estimate the effect of unresolved turbulent motion. The mass residual is the imbalance left after accounting for storage. With steady inflow of 2 kg/s and outflow of 1.98 kg/s it is 0.02 kg/s. Check that imbalance and compare the target pressure drop under mesh refinement and, for transients, time-step refinement. Agreement with a known solution checks implementation or discretisation. Comparison with measured data at a stated uncertainty checks whether the model represents the intended flow.',
      },
    ],
    examples: [{ title: 'A half-scale free-surface intake', text: 'With the same water, matching Reynolds number at half length requires twice the speed. Matching Froude instead requires 0.707 times full-scale speed. If drawdown of the surface drives the decision, prioritise Froude similarity and check whether the Reynolds mismatch changes separation or losses.' }],
    questions: [{ prompt: 'A duct solution has tiny solver residuals. Three meshes give pressure drops of 210, 240 and 252 Pa. Which evidence is still missing before claiming a prediction within 3 Pa of the physical drop?', answer: 'The last grid change is 12 Pa, so the sequence alone does not establish a 3 Pa discretisation bound. Refine again or estimate error under justified convergence assumptions. Then compare the prediction with a measurement and combined uncertainty under matching conditions.' }],
    sources: [fluidDynamics, gasFlow, choking, cfd],
  },
];

export const thermodynamics = [
  {
    id: 'thermal-states-and-ideal-gas',
    intuition: 'Why does a sealed box push outwards in sunshine? The gas has the same amount and space, so the pressure changes. Use an absolute temperature scale to predict by how much.',
    title: 'Thermal states and the ideal gas',
    summary: 'Use absolute pressure and temperature to estimate how a sealed instrument housing responds to warming.',
    outcome: 'Identify state variables and calculate a pressure ratio for a fixed amount of gas.',
    minutes: 12,
    prerequisites: ['pressure-and-buoyancy'],
    concepts: [
      {
        title: 'A state describes equilibrium',
        text: 'A thermodynamic system is the chosen matter or region. At equilibrium there is no net change or unbalanced drive for change. We describe that state with properties such as pressure, volume and temperature. The zeroth law of thermodynamics explains why a thermometer works. If a thermometer is in thermal equilibrium with each of two systems under the same reading, the two systems are at the same temperature. A hot enclosure may need time to reach near-uniform conditions.',
      },
      {
        title: 'Use kelvin and absolute pressure',
        text: String.raw`A mole (mol) counts a fixed number of particles. Here the count stays the same. For a dilute gas near equilibrium, \(pV=nRT\). Pressure \(p\) is absolute in Pa, volume \(V\) is in m³, amount \(n\) is in mol, the gas constant \(R\) is approximately 8.314 J/(mol·K), and \(T\) is in K. Add 273.15 to a numerical temperature in °C to get kelvin. A temperature difference has the same size in the two units. The equation is a constitutive relation, which gives material behaviour under specified conditions.`,
      },
      {
        title: 'Name which variables are held fixed',
        text: 'A rigid sealed housing fixes volume and amount of gas. Its absolute pressure follows absolute temperature. An open vent can instead hold pressure close to ambient by exchanging gas. A flexible wall can change volume. At high densities, near condensation or with liquid water exchanging vapour with the gas, the simplest fixed-amount ideal gas model needs review.',
      },
    ],
    examples: [{ title: 'A sealed check from 20 °C to 40 °C', text: 'At a fixed volume, 100.0 kPa absolute at 293.15 K becomes (100.0 kPa)(313.15/293.15) = 106.82 kPa absolute. Against an unchanged exterior of 100.0 kPa the wall sees a 6.82 kPa pressure difference.' }],
    questions: [{ prompt: 'What pressure would the same housing reach at 10 °C under the same model? State the direction of the load if outside stays at 100 kPa.', answer: 'The absolute pressure is (100 kPa)(283.15/293.15) ≈ 96.6 kPa. The outside is about 3.4 kPa higher, so the net pressure load is inward.' }],
    sources: [physics(2, 1, 'Thermal equilibrium and temperature'), physics(2, 2, 'Ideal gases and kinetic theory'), si],
  },
  {
    id: 'first-law-and-processes',
    intuition: 'Why does an expanding gas cool in an insulated cylinder? A gas can expand to the same final volume along different pressure paths. Compare how much heat and work cross the boundary along each path.',
    title: 'The first law and thermodynamic paths',
    summary: 'Read a pressure–volume diagram and trace energy across the boundary during gas expansion.',
    outcome: 'Compute boundary work and distinguish isothermal, adiabatic and constant-volume processes.',
    minutes: 15,
    prerequisites: ['thermal-states-and-ideal-gas', 'work-energy-power'],
    lab: 'gas',
    labPrompt: 'At twice the starting volume, switch from constant temperature to reversible insulated expansion. Compare the shaded area and the thermometer. Then try a volume ratio of 1.',
    labModelNote: 'The area under the pressure–volume curve gives work by the gas. During expansion between two distinct volumes, the isothermal path delivers more work because heat enters as the gas expands.',
    concepts: [
      {
        title: 'Keep heat and work signs consistent',
        text: String.raw`For a closed system with negligible kinetic and potential energy change, \(\Delta U=Q-W\), where internal energy change \(\Delta U\), heat \(Q\) entering the system, and work \(W\) done by it are in J. Heat crosses the boundary because of temperature difference. Work transfers energy by other mechanisms. Internal energy is a state property, while heat and work describe a process between states.`,
      },
      {
        title: 'Boundary work is an area',
        text: String.raw`The piston sweeps out a little volume with each move. Multiply that volume by the resisting pressure to find the work done in that move. In quasi-static expansion the gas stays so close to balance that we can use its pressure for this sum. Then \(W=\int p\,dV\) (J) is area under the pressure–volume path, with \(p\) in Pa and volume \(V\) in m³. At fixed volume the boundary work is zero. Isothermal means constant temperature. For a fixed amount \(n\) (mol) of ideal gas the isothermal work is \(nRT\ln(V_2/V_1)\), with \(R\) in J/(mol·K), \(T\) in K and \(V_2,V_1\) in m³.`,
      },
      {
        title: 'Insulation changes the path',
        text: String.raw`**Adiabatic** means no heat crosses the boundary, so \(Q=0\). A reversible process could run backwards and restore both gas and surroundings. A reversible adiabatic ideal-gas process with constant heat capacities obeys \(pV^\gamma=\text{constant}\), where \(\gamma\) is the dimensionless ratio of constant-pressure to constant-volume heat capacities (5/3 for a monatomic ideal gas, whose particles are single atoms). During expansion it does positive work and cools. For any ideal gas with constant molar heat capacity \(C_V\) in J/(mol·K), \(\Delta U=nC_V\Delta T\). Fast irreversible expansion still needs its own model for the boundary work.`,
      },
    ],
    examples: [{ title: 'Double a one-litre gas volume', text: 'From 100 kPa and 1.0 L, p₁V₁ is 100 J. In an isothermal ideal expansion to 2.0 L the final pressure is 50 kPa and the work is (100 J) ln(2) = 69.3 J. Internal energy change is zero, so 69.3 J of heat enters during the expansion.' }],
    questions: [{ prompt: 'A rigid test vessel receives 50 J of heat and has negligible other work. What changes in the energy ledger?', answer: 'Boundary motion is zero, so W = 0. The gas internal energy increases by 50 J. The pressure can still rise as temperature increases at fixed volume.' }],
    sources: [physics(2, 3, 'The first law, work and ideal-gas processes')],
  },
  {
    id: 'entropy-and-machines',
    lab: 'cooler',
    labPrompt: 'Raise the hot side to 330 K. What happens to the shortest possible work arrow? Check the heat reaching the room. How does the heat moved per watt of work change?',
    labModelNote: 'This comparison holds the cold space at 290 K and the cooling rate at 58 W.',
    intuition: 'Why is the back of a fridge warm? A cooler must move heat from an enclosure to warmer air. Track the work it needs and ask what the best possible cooler could achieve.',
    title: 'Entropy, engines and heat pumps',
    summary: 'Use the second law to screen cooling and power claims for the Cedar enclosure.',
    outcome: 'Compute reversible limits and distinguish thermal efficiency from coefficient of performance.',
    minutes: 14,
    prerequisites: ['first-law-and-processes'],
    concepts: [
      {
        title: 'Energy balances give direction only with entropy',
        text: String.raw`Imagine two large bodies that barely change temperature as heat passes between them. We call each a reservoir. To see which way heat can flow on its own, compare the heat transferred per kelvin on each side. Entropy \(S\) (J/K) is a state property. For a reversible heat increment \(\delta Q_{\rm rev}\) (J) at absolute temperature \(T\) (K), \(dS=\delta Q_{\rm rev}/T\). Irreversible processes generate entropy. A subsystem can lose entropy by exporting heat. For an isolated total system \(\Delta S\ge0\). Transfer of heat magnitude \(Q\) from hot to cold reservoirs creates \(Q(1/T_c-1/T_h)\) J/K, where \(T_h>T_c\) are their kelvin temperatures. The third law places a further limit on cooling. A finite sequence of cooling steps cannot reach absolute zero.`,
      },
      {
        title: 'An engine rejects some input heat',
        text: String.raw`A heat engine operating in a cycle absorbs heat \(Q_h\) (J) from a hot reservoir, rejects \(Q_c\) (J) to a cold one and delivers work \(W=Q_h-Q_c\) (J). These are magnitudes. Efficiency \(\eta=W/Q_h\) is bounded above by \(1-T_c/T_h\) for a two-reservoir engine. The reversible cycle reaches the bound as an ideal limit.`,
      },
      {
        title: 'Cooling moves heat using work',
        text: String.raw`A refrigerator removes \(Q_c\) from the cold space using positive work input \(W_{\rm in}\) (J), with coefficient of performance (COP) \(\mathrm{COP}_{\rm cool}=Q_c/W_{\rm in}\). Its reversible bound is \(T_c/(T_h-T_c)\). A heat pump values delivered heat \(Q_h\), with \(\mathrm{COP}_{\rm heat}=Q_h/W_{\rm in}=\mathrm{COP}_{\rm cool}+1\) for the same cycle. The calculated ratios describe heat moved per unit work, and can exceed one.`,
      },
    ],
    examples: [{ title: 'Cool a housing against a warmer sink', text: 'A 290 K enclosure rejects heat to a 310 K sink. Reversible cooling COP is 290/(310 − 290) = 14.5. Moving 58 W of heat needs at least 4 W of input at those reservoir temperatures. Finite temperature differences and losses increase the required input.' }],
    questions: [{ prompt: 'A unit claims 10% heat-engine efficiency with reservoirs at 310 K and 290 K. Could it achieve this in a cyclic two-reservoir engine?', answer: 'No. The reversible efficiency is 1 − 290/310 ≈ 6.45%. The claim exceeds that bound even before actual losses.' }],
    sources: [physics(2, 4, 'Entropy, the second law and thermal machines'), { label: 'OpenStax · University Physics, vol. 2, §4.7 · Third law', url: 'https://openstax.org/books/university-physics-volume-2/pages/4-7-entropy-on-a-microscopic-scale' }, feynman('I', 44, 'The laws of thermodynamics')],
  },
];

export const heat = [
  {
    id: 'heat-paths-and-resistance',
    intuition: 'Can a bolt let heat bypass insulation? Heat from an instrument can pass through the wall, into passing air or towards nearby surfaces. Draw those paths before calculating the total heat lost.',
    title: 'Conduction, convection and radiation',
    summary: 'Build a steady thermal-resistance model of an instrument wall and decide when to include radiation.',
    outcome: 'Compute the heat rate through a wall and identify series and parallel heat paths.',
    minutes: 15,
    prerequisites: ['first-law-and-processes'],
    concepts: [
      {
        title: 'A wall conducts down a temperature gradient',
        text: String.raw`Heat flux measures power crossing each square metre. The temperature gradient is the change per metre through the wall. Fourier’s law gives heat flux \(q''=-k_{\rm th}\,dT/dx\) (W/m²) through a material of thermal conductivity \(k_{\rm th}\) in W/(m·K), with temperature \(T\) in K and distance \(x\) in m. A steady plane layer of thickness \(L\) (m), area \(A\) (m²) and constant conductivity has thermal resistance \(R_\theta=L/(k_{\rm th}A)\) in K/W and heat rate \(\dot Q=\Delta T/R_\theta\) in W.`,
      },
      {
        title: 'The surface exchanges heat with its surroundings',
        text: String.raw`Bulk temperature means the fluid temperature away from the wall. Convection uses \(\dot Q=hA(T_s-T_\infty)\) for surface temperature \(T_s\) and bulk fluid temperature \(T_\infty\) in K. The coefficient \(h\) in W/(m²·K) depends on geometry and flow, and gives resistance \(1/(hA)\). A grey surface emits the same fraction of ideal radiation at every wavelength. For a small surface radiating evenly in all directions inside a large enclosure at one temperature, the net rate is \(\dot Q=\varepsilon\sigma A(T_s^4-T_{\rm sur}^4)\), with emissivity \(\varepsilon\) dimensionless, \(\sigma\approx5.6704\times10^{-8}\) W/(m²·K⁴) and absolute surrounding temperature \(T_{\rm sur}\) in K. A sunlit surface additionally absorbs shortwave power.`,
      },
      {
        title: 'Series and parallel paths',
        text: 'A thermal node is a point or a part treated as having one temperature. Sum series resistances along a single steady path with no storage or internal heating between them. Paths between the same two thermal nodes share the temperature difference, so their conductances, the reciprocals of resistance, add. A metal fastener through insulation can form a parallel thermal bridge. Surface convection and radiation also occur simultaneously, potentially to different surroundings. Use a constant radiation resistance only across a stated narrow temperature range.',
      },
      {
        title: 'When radiation changes the answer',
        text: 'Take a 0.50 m² foam wall with resistance 1 K/W. The inner face is at 305 K. Air and surrounding surfaces are at 293 K. With air alone, a convection coefficient of 10 W/(m²·K) gives 0.20 K/W outside and 12/1.20 = 10 W through the wall. Now let the outer face radiate too. For emissivity 0.9 and a surface between 293 and 295 K, radiation acts like another 5.2 W/(m²·K). The outside resistance falls to 1/(0.50 × 15.2) ≈ 0.13 K/W. The foam still limits the total to 12/1.13 ≈ 10.6 W. Radiation carries about a third of that, yet adds only 0.6 W overall because the outer face cools. It can change the total much more for a thin metal wall with a high-emissivity finish in still air.',
      },
    ],
    examples: [{ title: 'A conduction and convection wall path', text: 'For wall thickness 0.020 m, conductivity 0.040 W/(m·K) and area 0.50 m², resistance is 1.0 K/W. Exterior h = 10 W/(m²·K) adds 0.20 K/W. From the inside wall face to ambient, a 12 K difference transfers 10 W with these two series terms. The calculation omits the interior film and radiation.' }],
    questions: [{ prompt: 'In the example without radiation, a fastener adds a parallel 6 K/W path between the same nodes. At 12 K difference what total heat rate follows?', answer: 'The main path transfers 10 W and the fastener transfers 12 K / (6 K/W) = 2 W. Both are driven by the same temperature difference, for 12 W total.' }],
    sources: [heatTransfer, physics(2, 1, '§1.6 Mechanisms of Heat Transfer', '1-6-mechanisms-of-heat-transfer')],
  },
  {
    id: 'thermal-transients',
    intuition: 'How long before a sealed sensor gets hot? After power-up, an enclosure does not jump straight to its final temperature. Estimate how quickly it warms and check whether one temperature can describe the whole enclosure.',
    title: 'Thermal transients and the lumped model',
    summary: 'Predict enclosure warming after power-up and decide when temperature gradients invalidate a single node.',
    outcome: 'Compute a thermal time constant, an intermediate temperature and a lumped-model eligibility check.',
    minutes: 14,
    prerequisites: ['heat-paths-and-resistance'],
    lab: 'heat',
    labPrompt: 'Set power to 10 W, resistance to 2 K/W and heat capacity to 300 J/K. Read the rise at 10 minutes, then double the capacity and compare the early temperature and steady target.',
    labModelNote: 'The dashed line keeps the original capacity of 300 J/K. At the starting settings both curves coincide and one time constant has elapsed at 10 minutes. Doubling capacity gives a smaller early rise at the same steady temperature.',
    concepts: [
      {
        title: 'Thermal mass delays the response',
        text: String.raw`A single temperature works only if heat spreads quickly inside. A **lumped model** uses a single temperature \(T\) (K) for the whole instrument. That approximation works when temperatures within the instrument stay nearly uniform. Its thermal capacity \(C_\theta=mc_p\) in J/K uses mass \(m\) in kg and specific heat \(c_p\) in J/(kg·K). With constant internal power \(P\) (W), ambient \(T_a\) (K) and thermal resistance \(R_\theta\) (K/W), the energy balance is \(C_\theta\,dT/dt=P-(T-T_a)/R_\theta\), with time \(t\) in s.`,
      },
      {
        title: 'Read the target and time constant separately',
        text: String.raw`The steady target is \(T_\infty=T_a+PR_\theta\) in K, and the time constant is \(\tau_\theta=R_\theta C_\theta\) in s. Starting at \(T_0\) (K), the response is \(T(t)=T_\infty+(T_0-T_\infty)e^{-t/\tau_\theta}\). After one time constant the temperature has covered 63.2% of the gap to the target. The exponential uses the number e, about 2.718. Increasing capacity slows the approach while holding the steady target fixed.`,
      },
      {
        title: 'Screen internal gradients',
        text: String.raw`For a solid made of the same material throughout, the Biot number \(\mathrm{Bi}=hL_c/k_{\rm th}\) compares internal conduction resistance to surface convection resistance. Here \(h\) is in W/(m²·K), \(L_c=V/A\) in m and \(k_{\rm th}\) in W/(m·K), with \(A\) the convecting area. \(\mathrm{Bi}<0.1\) is a common screen for lumped cooling. Local heating, contact resistance or separate parts can still require multiple nodes or a spatial model. Measure the actual part whose temperature is limited.`,
      },
    ],
    examples: [{ title: 'Warm up a station module', text: 'At 20 °C ambient, 10 W through 2 K/W gives a steady target of 40 °C. With 300 J/K, τθ = 600 s = 10 min. Starting at ambient, the temperature after 10 min is 20 °C + 20 K × 0.6321 ≈ 32.6 °C.' }],
    questions: [{ prompt: 'The same module starts 10 K above ambient with power turned off. How far above ambient is it after two time constants?', answer: 'The excess decays as 10 K × exp(−2) ≈ 1.35 K in the same constant-resistance model.' }],
    sources: [heatTransfer],
  },
  {
    id: 'heat-exchangers',
    intuition: 'How much can a cool stream chill a warm sample? A hot sample and a cold stream pass through opposite sides of a wall. Track the heat each stream loses or gains to find both outlet temperatures.',
    title: 'Exchanger duty and outlet temperatures',
    summary: 'Check both fluid outlets when a passive exchanger cools the station sample stream.',
    outcome: 'Use capacity rates and effectiveness to compute outlet temperatures and verify the heat balance.',
    minutes: 14,
    prerequisites: ['heat-paths-and-resistance', 'continuity-and-bernoulli'],
    concepts: [
      {
        title: 'Use both fluid balances',
        text: String.raw`A heat exchanger transfers energy between streams without mixing them in this model. Heat capacity tells us how many joules warm a body by one degree. Capacity rate tells us how many watts warm a moving stream by one degree. In a steady, externally insulated exchanger with no phase change, a stream has capacity rate \(C=\dot m c_p\) in W/K, where mass flow \(\dot m\) is in kg/s and specific heat \(c_p\) is in J/(kg·K). Heat duty \(\dot Q\) in W satisfies \(\dot Q=C_h(T_{h,i}-T_{h,o})=C_c(T_{c,o}-T_{c,i})\), with temperatures in K and \(h,c,i,o\) indicating hot, cold, inlet and outlet.`,
      },
      {
        title: 'The smaller capacity rate sets a bound',
        text: String.raw`Let \(C_{\min}\) be the smaller capacity rate. Maximum possible heat transfer is \(\dot Q_{\max}=C_{\min}(T_{h,i}-T_{c,i})\) (W). Effectiveness \(\epsilon_{\rm HX}=\dot Q/\dot Q_{\max}\) compares actual transfer to that limit. An installed exchanger’s effectiveness depends on geometry, flow rates and conductance. The dimensionless number of transfer units is \(\mathrm{NTU}=U_A/C_{\min}\), where \(U_A\) is overall heat-transfer conductance in W/K. Parallel and counterflow arrangements have different relationships between effectiveness, NTU and capacity-rate ratio.`,
      },
      {
        title: 'Respect local gradients and fouling',
        text: 'In counterflow the two streams run in opposite directions. Consider a second case with both capacity rates equal to 40 W/K and effectiveness 0.60. The 40 °C and 15 °C inlets give 0.60 × 25 = 15 K of temperature change in each stream. The hot stream leaves at 25 °C and the cold one at 30 °C. The cold outlet can be warmer than the hot outlet because they are at opposite ends. Each passive location must still transfer heat from locally warmer to locally cooler fluid. Deposits add resistance and a kink or filter can change mass flow. Recalculate capacity rates and compare both outlet temperatures before attributing a change to a fouled surface.',
      },
    ],
    examples: [{ title: 'Cool a 40 °C sample with a 15 °C stream', text: 'Take hot and cold capacity rates of 40 and 80 W/K and measured effectiveness 0.60. Duty is 0.60 × (40 W/K)(25 K) = 600 W. The sample outlet is 40 °C − 15 K = 25 °C and the cold outlet is 15 °C + 7.5 K = 22.5 °C.' }],
    questions: [{ prompt: 'At the same inlet temperatures and capacity rates, someone reports a 1,200 W duty. Can a passive exchanger produce it?', answer: 'Its maximum duty is (40 W/K)(25 K) = 1,000 W. The 1,200 W value would imply effectiveness 1.2, so check the input temperatures, flow rates, units and boundary assumptions.' }],
    sources: [heatTransfer],
  },
];
