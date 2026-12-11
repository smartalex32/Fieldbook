import { introduction, practice } from './lesson.js';
import { routes, sources } from './sources.js';

export const discretization = [
  introduction({
    id: 'discrete-case-briefing',
    title: 'Turn the water station into a solvable region',
    summary: 'Choose what to represent, where the model ends and what answer to save.',
    intuition: 'A computer cannot store the continuous velocity in the entire room. Start with the part that affects the measured quantity, such as the span between pipe taps and enough fluid near each end.',
    concepts: [
      ['Bound the problem', 'The **computational domain** is the region where the equations will be solved. At each edge state how the fluid interacts with what lies outside. These are **boundary conditions**. An unsteady calculation also needs an initial state.'],
      ['Replace continuous values by finitely many unknowns', '**Discretization** places unknowns at chosen points, in cells or in functions attached to mesh elements. The mesh is the set of small regions used to describe the domain. A solver finds numbers that satisfy discrete equations to a chosen tolerance.'],
      ['Save an answer you can check', 'Choose a quantity such as pressure loss between marked sections. Keep the geometry, boundary data, units and numerical settings with the result. Save a mass budget and enough information to repeat the calculation on another mesh.'],
    ],
    sources: [sources.numerics, sources.methods, sources.verification],
  }),
  practice({
    id: 'domains-and-meshes',
    title: 'Boundaries, mesh generation and mesh quality',
    summary: 'Define consistent boundary conditions and diagnose mesh properties that can bias a result.',
    prerequisites: ['discrete-case-briefing', 'wall-layers-and-separation'],
    relevance: 'Use [mesh generation and simplification](' + routes.meshes + ') for a refresher on resolving geometry.',
    intuition: 'A far-field boundary too close to a housing can squeeze the water and change its pressure. Finer cells inside that same boundary cannot remove the blockage.',
    concepts: [
      ['Give each boundary a physical role', 'A developed pipe can use prescribed inlet velocity, no slip at the wall and a pressure reference at a compatible outlet. A uniform inlet followed by a short pipe instead models a developing flow. Use a symmetry condition only where the flow has no normal velocity and tangential quantities mirror across the plane. For exterior flow, leave sufficient space at the sides and downstream and test sensitivity to domain size. Some outlet conditions assume flow leaves everywhere. Recirculation across the boundary calls for relocating it or using a condition that admits backflow.'],
      ['Resolve the geometry and gradients', 'A structured mesh has regular connectivity, even when spacing changes. An unstructured mesh can use triangles, tetrahedra or other cell shapes around complex surfaces. Generate a surface representation, fill the volume, and refine where you expect steep gradients, the wall layer and the wake. Keep track of cell count and the smallest wall-normal and streamwise spacings.'],
      ['Read quality metrics in context', 'Aspect ratio compares long and short cell dimensions. High aspect ratio can be suitable in a thin attached layer when aligned with the wall. Skew displaces a face sampling location from where a simple interpolation expects it. Non-orthogonality is the angle between the face normal and the line joining adjacent cell centres. Both can introduce flux error. Report the metric definitions used by the mesher, reject inverted cells, and check the solution rather than relying on a single mesh statistic.'],
    ],
    example: ['Place cells near the plate', 'For a 3.2 mm boundary layer, a starting design with eight equal wall-normal layers uses roughly 0.40 mm per layer. A first cell 2 mm long along the plate then has aspect ratio about 5. Use alignment and growth rate to assess it, and test a finer wall-normal spacing. This count is a design starting point, not a universal turbulence requirement.'],
    exercises: [
      ['The estimated pressure coefficient changes when the external boundary moves farther out but near-body cells are unchanged. Which dependency has the test exposed?', 'Sensitivity to domain size or the outer boundary treatment. A mesh-refinement study alone would preserve that possible error.'],
      ['One volume cell has negative signed volume. Can you fix this by reducing the residual tolerance?', 'Correct the inverted cell or the mesh generation that produced it. A tighter algebraic solve cannot repair invalid geometry.'],
    ],
    sources: [sources.methods, sources.plate, sources.grid],
  }),
  practice({
    id: 'three-discretizations',
    title: 'Finite difference, finite volume and finite element',
    summary: 'Solve the same diffusion problem using three different representations of the balance.',
    prerequisites: ['domains-and-meshes', 'mass-and-continuity'],
    relevance: 'A slope tells how quickly a value changes. A second derivative is the slope of that slope. An integral adds up contributions over a region, like finding the area under a curve. Refresh [derivatives and local rates](' + routes.rates + ') and [integrals and net change](' + routes.integrals + ') before assembling a row.',
    intuition: 'Start with a steady velocity profile between two fixed parallel walls. Prescribe a sideways-varying body acceleration so an exact profile is known before running any numerical method.',
    concepts: [
      ['Set a reference before building a solver', 'Let a gap have width $H=1$ m. Position $y$ runs from one wall to the other. The steady momentum balance is $-νu^{\\prime\\prime}=f(y)$ for velocity $u$ along the walls in m/s and kinematic viscosity $ν=0.01$ m²/s. Choose the profile $u=U_0 \\sin(πy/H)$, with amplitude $U_0=1$ m/s and zero at both walls. Differentiating twice gives the required body acceleration $f=νU_0(π/H)^2 \\sin(πy/H)$ in m/s². This is a **manufactured solution**. The forcing was chosen to make the exact answer known.'],
      ['Finite difference uses nearby point values', 'On a uniform set of points with spacing $h$ in m, the centred approximation for $-u^{\\prime\\prime}$ is $(2u_i-u_{i-1}-u_{i+1})/h²$. Set this equal to $f_i/ν$ at each interior point. The boundary points are fixed at zero. An interior row couples the two neighbours to the value at this point.'],
      ['Finite volume balances face exchanges', 'For the steady cell, **the sum of signed outward face fluxes equals the integrated source**. Its residual is the sum of signed outward face fluxes minus the integrated source. The diffusive flux in the positive $y$ direction is $-ν$ times the velocity slope. Reverse that sign on the left face, where outward points towards decreasing $y$. In this one-dimensional balance per unit density and face area, the flux and the integral of $f$ over $y$ both have units m²/s². Neighbours count the same face flux with opposite signs, so internal fluxes cancel when adding cell balances. In the lab the unknowns are at cell centres, with a half-cell distance to each wall.'],
      ['Finite element balances weighted residuals', 'Approximate velocity with straight segments between nodes. Multiply the equation by a triangular weight that is one at the node and falls to zero at both neighbours, then integrate over those two elements. Integration by parts uses the derivative of a product to move one derivative from velocity onto the weight. The endpoint term vanishes because the weight is zero there. The resulting row balances the integral of viscosity times the two slopes against the integral of the weighted source. Add the contributions from both elements to the row for the node.'],
    ],
    examples: [
      ['Finite difference · Assemble a point row', 'With four intervals of 0.25 m, the centre node is at 0.50 m and $f_i/ν=π²$ in (m/s)/m². Multiply the central difference row by $0.25²$ m². The result is $2u_i-u_{i-1}-u_{i+1}$ ≈ 0.617 m/s.'],
      ['Finite volume · Close the signed balance', 'Take a 0.25 m cell with a constant source of 0.08 m/s² to see the balance by hand. The area under the source across the cell is $0.25 × 0.08=0.02$ m²/s². Suppose the left face brings in 0.01 m²/s² and the right face carries out 0.03 m²/s². With outward positive, $(-0.01)+0.03=0.02$ m²/s². The residual is then $0.02-0.02=0$ m²/s². In the sine-profile lab the source varies across the cell. Its integral uses the change in the antiderivative $-νU_0(π/H)\\cos(πy/H)$ between the two faces.'],
      ['Finite element · Assemble a weighted source', 'Use the centre node at 0.50 m. For a hand calculation, take a source of 0.08 m/s² that is constant on both adjacent elements. On the left element from 0.25 to 0.50 m, the weight rises linearly from zero to one, so the weighted source rises from zero to 0.08 m/s². Its triangle has area $0.25 × 0.08/2=0.01$ m²/s². The right element contributes another 0.01 m²/s² as the weight falls back to zero. Add the two terms to get 0.02 m²/s² on the source side of the nodal row. In the lab, which uses a sine source, the solver approximates each integral by sampling the weighted source at two points per element.'],
    ],
    exercises: [
      ['For a 0.25 m cell touching a wall, what distance does the cell-centred volume method use for the wall-normal slope to the wall value?', 'Use half a cell width, 0.125 m, between the centre and the wall. Using the full cell width would halve the gradient for the same velocity difference.'],
      ['Why do internal finite-volume flux terms disappear in a sum of all the cell balances?', 'Each shared flux leaves one cell and enters its neighbour at the same rate. With outward signs they appear once positive and once negative.'],
    ],
    lab: 'method-comparison',
    labPrompt: 'Compare the three methods on four intervals or cells and then double the resolution. Read the exact centre speed and root mean square (RMS) profile error for each.',
    sources: [sources.finiteVolume, sources.finiteElement, sources.shapeFunctions, sources.verification],
  }),
  practice({
    id: 'pressure-velocity-coupling',
    title: 'Pressure corrects the face fluxes',
    summary: 'Explain how a pressure correction makes a proposed incompressible velocity field conserve mass.',
    prerequisites: ['three-discretizations', 'mass-and-continuity'],
    intuition: 'A solver predicts that a cell receives 0.12 kg/s and releases 0.10 kg/s, even though it has a fixed volume full of constant-density water.',
    concepts: [
      ['Predict momentum and check continuity', 'In incompressible flow, the pressure gradient affects velocity and velocity must satisfy mass balance. Pressure has no independent time evolution equation in the constant-density model. Begin with a guessed pressure, solve momentum for a provisional velocity, then examine net face flux.'],
      ['Build a correction from the balance', 'Use the discrete momentum equation to express how pressure differences would change face fluxes. Put those changes into continuity to obtain a pressure-correction system. Apply corrections to pressure and the velocities or fluxes, and repeat as needed. Only pressure differences drive this correction. Supply one consistent reference if the boundary conditions leave the pressure level free. On collocated meshes, where pressure and velocity share cell centres, the face interpolation must prevent odd–even pressure oscillations from escaping detection.'],
      ['Separate time from iteration', 'The **Semi-Implicit Method for Pressure-Linked Equations (SIMPLE)** typically iterates a steady prediction and correction, often with under-relaxation to take a fraction of each update. The **Pressure-Implicit with Splitting of Operators (PISO)** method can apply multiple flux corrections per time step for transient flow. Check continuity and the quantity of interest in either approach.'],
    ],
    example: ['Correct one illustrative cell budget', 'If inflow is 0.12 kg/s and outflow is 0.10 kg/s, the outward net flux is −0.02 kg/s. With fixed inflow and a single outlet, the provisional outflow must increase by 0.02 kg/s to close the budget. In the real correction all shared faces must agree with their neighbours, so one cell cannot choose its correction independently.'],
    exercises: [
      ['You add 100 Pa to every pressure, including the consistent reference, in an incompressible model driven by pressure differences. What happens to its velocity?', 'Pressure differences are unchanged, so the momentum and flux corrections are unchanged. The reported absolute pressure level differs by 100 Pa.'],
    ],
    sources: [sources.pressureCorrection, sources.solutionControls],
  }),
  practice({
    id: 'turbulence-closures',
    title: 'Choose what turbulence to resolve',
    summary: 'Distinguish averaged, filtered and fully resolved turbulence calculations and match the wall treatment.',
    prerequisites: ['wall-layers-and-separation', 'pressure-velocity-coupling'],
    intuition: 'The station may need a mean force on the housing or the variation of load over time. Those decisions require different information from a solver.',
    concepts: [
      ['Averaging creates an extra term', 'Split velocity into a mean and a fluctuation. The average of a fluctuation can be zero while correlations of two fluctuations are nonzero. These correlations transport momentum and enter the averaged equations as Reynolds stresses. A **closure** models information missing after averaging or filtering.'],
      ['Choose the representation', '**Reynolds-averaged Navier–Stokes (RANS)** models the effects of fluctuations on mean flow. An eddy-viscosity closure mimics extra mixing. **Large-eddy simulation (LES)** resolves larger motions and models smaller ones. **Direct numerical simulation (DNS)** resolves all dynamically relevant turbulent scales, usually at very high cost for engineering flows. A steady averaged solution can estimate mean load under suitable conditions. It cannot supply a resolved fluctuation history.'],
      ['Compare closures for the intended flow', 'Two-equation closures add transport equations for turbulent energy and a second variable governing its decay or scale. A k–epsilon closure transports turbulent kinetic energy and its dissipation rate. The shear stress transport variant of k–omega blends near-wall and outer treatments. Spalart–Allmaras uses one transported variable and is commonly used for external aerodynamics. Each brings assumptions about the Reynolds stresses. Compare against evidence for the target wall or wake.'],
      ['Make the wall strategy agree with the grid', 'The dimensionless wall distance $y^+=yu_τ/ν$ uses wall distance $y$ in m, friction velocity $u_τ=\\sqrt{|τ_w|/ρ}$ in m/s, wall shear stress $τ_w$ in Pa, density $ρ$ and kinematic viscosity $ν$. A model may resolve the first cell in the viscous layer or use a wall function that bridges part of it. Use that model’s guidance and compute the realised wall distance from the run. Check sensitivity near separation.'],
    ],
    illustration: true,
    figureAfter: 'Choose the representation',
    example: ['Estimate the first-cell wall distance', 'Water at $ν=10^{-6}$ m²/s with an estimated friction velocity 0.020 m/s and first cell centre 0.000050 m from the wall gives $y^+=0.000050 × 0.020 / 10^{-6}=1.0$. This indicates a wall-resolving starting mesh, subject to the actual stress and closure guidance.'],
    exercises: [
      ['A team needs the time history of forces from large wake motions. What limitation does a steady Reynolds-averaged result have?', 'It returns a mean flow and mean force for the chosen closure. It cannot resolve the time history of the large wake structures. Use suitable unsteady modelling and check temporal resolution and observed force variability.'],
    ],
    sources: [sources.methods, sources.su2, sources.su2Study],
  }),
];

export const transport = [
  introduction({
    id: 'transport-case-briefing',
    title: 'Follow a tracer through the flume',
    summary: 'Separate travel time, spreading and concentration at a downstream probe.',
    intuition: 'A small dose of harmless dye enters a controlled water channel. A downstream concentration sensor sees a pulse that rises and falls. The station wants its arrival time and spread.',
    concepts: [
      ['Transport the dye with the water', '**Advection** is transport by the bulk motion. A fluid can carry a tracer without the tracer changing the motion. That is a **passive tracer**. Its concentration is tracer mass per fluid volume, in kg/m³.'],
      ['Explain why the pulse widens', 'Molecular diffusion spreads tracer down a concentration gradient. Velocity differences and mixing can spread a pulse along a channel too. **Dispersion** is the resulting spread described at the scale of the model. A physical model and a numerical method can each broaden a pulse.'],
      ['Prepare a controlled comparison', 'The browser uses a periodic one-dimensional channel, where what leaves one end re-enters the other. It prescribes a constant speed and sets physical diffusion to zero. This lets an exact reference show how much spreading came from the calculation. A flume with a real inlet and outlet needs its own boundary and measurement model.'],
    ],
    sources: [sources.tracer, sources.numerics],
  }),
  practice({
    id: 'time-steps-and-cfl',
    title: 'Time steps and the Courant condition',
    summary: 'Take a numerical transport step and relate a stable step to the grid and signal speed.',
    prerequisites: ['transport-case-briefing', 'three-discretizations'],
    intuition: 'The tracer moves 0.05 m in one step. Whether that step is reasonable depends on the size of a cell and the way the scheme updates it.',
    concepts: [
      ['Count the distance travelled in cells', 'For constant positive advection speed $U$, the **Courant number** is $C=UΔt/h$. Here $Δt$ is time step in s and $h$ is cell width in m. The **Courant–Friedrichs–Lewy (CFL) condition** requires the numerical domain of dependence to cover the physical one for convergence of an explicit scheme. The maximum allowable number depends on the scheme and problem. A compressible calculation also needs to account for sound waves.'],
      ['Take one upwind step', 'For positive speed, a first-order upwind flux uses the concentration from the upstream cell. A forward step sends the fraction $C$ of a cell’s mass to its right neighbour and retains $1-C$. For $0≤C≤1$ those weights are nonnegative and sum to one. A larger step makes one weight negative, admitting overshoot and instability. The centred forward-time alternative is unstable for this pure advection problem even when $C<1$.'],
      ['Separate physical time and solution work', 'An explicit scheme updates from known values. An implicit scheme solves for new values together and may allow a larger stable step. A large implicit step can still miss a fast event. Explicit diffusion has a separate restriction. On a uniform one-dimensional grid with a centred diffusion stencil and forward Euler, its condition is $κΔt/h²≤1/2$, where $κ$ is diffusivity in m²/s.'],
    ],
    example: ['Send half the dye downstream', 'At $U=1$ m/s, $h=0.10$ m and $Δt=0.05$ s, $C=0.5$. A cell with concentration 1 kg/m³ and an upstream neighbour at zero updates to $(1-0.5)×1+0.5×0=0.5$ kg/m³. The outgoing amount appears in its neighbour. The calculation conserves mass on a uniform periodic grid.'],
    exercises: [
      ['At 1 m/s, refine the cell width from 0.10 to 0.05 m. What step keeps C = 0.5?', '$Δt=Ch/U=0.5 × 0.05 / 1=0.025$ s.'],
      ['At 1 m/s and 0.10 m cell width, what does the first-order upwind update do if the step is 0.12 s?', '$C=1.2$. It assigns a negative weight −0.2 to the old cell value. Oscillations, negative concentrations or growing amplitudes can result.'],
    ],
    lab: 'tracer-transport',
    labPrompt: 'Verify the 0.05 s step at Courant number 0.5. Try upwind at 1 and 1.2, then switch to centred space with forward time at 0.5.',
    sources: [sources.numerics, sources.methods],
  }),
  practice({
    id: 'numerical-diffusion',
    title: 'Tell numerical smearing from physical mixing',
    summary: 'Compare mass, extrema and profile error with an exact transported pulse.',
    prerequisites: ['time-steps-and-cfl'],
    intuition: 'The browser dye pulse broadens even when the channel has zero physical diffusivity. A mass check can still pass.',
    concepts: [
      ['Compare against a translated pulse', 'With uniform advection and no physical diffusion, the exact top-hat pulse retains its shape and shifts by $Ut$. The browser integrates that shifted shape over each cell, so a partly filled cell can have a reference value between zero and one. Compare numerical cell averages at the same elapsed time.'],
      ['Read the error of the scheme', 'For smooth features on a uniform grid, first-order upwind adds leading-order **numerical diffusion** equivalent to diffusivity $κ_{num}=Uh(1-C)/2$ in m²/s under the stable conditions here. Near a discontinuity this is a description of the smear, not an exact solution for the pulse shape. Reducing cell width at fixed Courant number reduces this term. At $C=1$ upwind shifts exactly one cell per step for this model.'],
      ['Use a second check besides mass', 'A centred forward-time scheme can keep the signed total mass constant while concentrations go negative and the peak grows. With a sinusoidal input the magnitude of one update’s amplification factor is $\\sqrt{1+C^2 \\sin^2 θ}$, where $θ$ is spatial phase per cell in radians. Modes with nonzero $\\sin θ$ amplify for any nonzero $C$. The Lax–Wendroff option adds a second-order correction. At stable Courant numbers its smooth-wave error can shift wavelengths by different amounts, producing oscillations near a sharp edge. Check minimum, maximum and root mean square error as well as mass.'],
    ],
    example: ['Hold elapsed time fixed while refining', 'At 1 m/s, 0.10 m cells, $C=0.5$ and 20 steps, elapsed time is 1 s. The upwind numerical diffusivity is $1 × 0.10 × 0.5/2=0.025$ m²/s. Halving the width to 0.05 m requires 40 steps for the same 1 s and gives 0.0125 m²/s. Compare the two profiles at 1 s before inferring that any change comes from grid spacing.'],
    exercises: [
      ['A run retains 0.8 kg of tracer but reports a cell concentration of −0.6 kg/m³. Would a conservation check by itself accept this result?', 'It could accept the signed mass while missing the negative concentration. Check bounds against the exact reference and inspect the scheme’s stability.'],
      ['What is the leading-order numerical diffusivity at U = 1 m/s, h = 0.05 m and C = 1 for this scheme?', 'It is zero because $1-C=0$. This constant-speed upwind update shifts the grid values by one cell per step.'],
    ],
    lab: 'tracer-transport',
    labPrompt: 'Compare 40 cells and 20 steps with 80 cells and 40 steps at Courant number 0.5. Both runs reach 1 s.',
    sources: [sources.advectionStability, sources.verification],
  }),
  practice({
    id: 'environmental-evidence',
    title: 'From a tracer model to a downstream observation',
    summary: 'Design an independent test of mean travel time and pulse spreading under documented flume conditions.',
    prerequisites: ['numerical-diffusion'],
    intuition: 'The station has two concentration probes and a known inlet dose. The team must decide whether to use a predicted travel time to schedule sampling.',
    concepts: [
      ['Begin with the travel-time scale', 'In a steady reach with representative speed $U$, the travel-time scale is $L/U$ in seconds for downstream distance $L$ in metres. A pulse can have a first arrival, an observed peak and a centroid time weighted by measured tracer discharge. Define the target before comparing. In a variable cross-section, one average speed may obscure slow storage or lateral mixing.'],
      ['Add dispersion and diagnose it separately', 'A common one-dimensional model has advection and a dispersive term proportional to the second spatial derivative of concentration. For a narrow release on an effectively unbounded line with constant longitudinal dispersion coefficient $κ$, spatial variance grows by $2κt$ in m². Reflecting, open and recirculating boundaries give different histories. Use a mesh and time-step study to estimate how much broadening is numerical before fitting $κ$.'],
      ['Measure the same quantity you predict', 'Record injection time and mass, discharge, probe calibration, background signal and sample interval. Use readings at more than one downstream station so a timing offset or incomplete mixing can be diagnosed. For validation, reserve conditions or a run that were not used to fit the model. The US Geological Survey dye-tracing manual documents the field method.'],
    ],
    example: ['Plan a two-probe comparison', 'Use synthetic $U=0.25$ m/s and a 5.0 m separation. The travel-time scale is $5.0/0.25=20$ s. With $κ=0.010$ m²/s, an ideal pulse gains $2 × 0.010 × 20=0.40$ m² of spatial variance, corresponding to about 0.63 m of standard deviation for a point release. A probe records a time history at one point. Compare the predicted and measured histories there, rather than equating metres of spread with seconds of probe duration.'],
    exercises: [
      ['If the same coefficient applies for 40 s on the ideal line, what spatial variance is added?', '$2 × 0.010 × 40=0.80$ m². The standard deviation grows with the square root of time under these assumptions.'],
      ['The model’s dispersion coefficient was fitted using the first probe. What makes a second comparison more independent?', 'Use the second probe or a repeat run under recorded conditions that was held out during fitting. Check that the probe measures the same concentration quantity and timing convention.'],
    ],
    sources: [sources.tracer, sources.validation, sources.numerics],
  }),
];
