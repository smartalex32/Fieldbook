import { introduction, practice } from './lesson.js';
import { routes, sources } from './sources.js';

export const describeFlow = [
  introduction({
    id: 'flow-case-briefing',
    title: 'What can you learn from moving water?',
    summary: 'Choose what to measure in a pipe, near an instrument housing and in a tracer flume.',
    outcome: 'Name a quantity and an observation that could answer a question about moving water.',
    intuition: 'One station uses pressure taps to check a calibration tube, a round housing to protect a sensor, and a short flume to follow a pulse of dye. Each task needs a different flow quantity.',
    concepts: [
      ['A reading has a place and a time', 'Two pressure taps on a straight tube record pressure at fixed locations. A floating marker records a position as it moves. The picture that assigns a value to each place and time is called a **field**. Pressure and velocity can both be fields.'],
      ['Decide what the answer will support', 'For the tube, ask how much pressure is lost between the taps at the chosen flow rate. For the housing, ask how the water changes speed and direction. For the tracer, ask when it will reach a probe and how spread out it will be.'],
      ['Keep the origin of the evidence', 'An analytical reference follows from equations under stated conditions. A numerical result comes from a discrete calculation. A measured benchmark comes from an experiment with recorded conditions. We will compare them only where the setup and quantity are clear.'],
    ],
    sources: [sources.fluids, sources.tracer],
  }),
  practice({
    id: 'water-as-a-continuum',
    title: 'Density, viscosity and pressure in water',
    summary: 'Choose useful fluid properties and recognise when a continuous description applies.',
    prerequisites: ['flow-case-briefing'],
    relevance: 'Refresh [pressure and buoyancy](' + routes.physics + ') if gauge pressure or density is unfamiliar. For further study, [Balance a floating body](#course/hydrostatics-buoyancy-floating-structures/balance-and-displacement) extends the static case to displacement and floating equilibrium.',
    intuition: 'To interpret a pressure tap, treat its reading as the effect of many molecules passing over a tiny opening.',
    concepts: [
      ['Average over many molecules', 'The **continuum assumption** treats each small region as having a smooth average pressure, temperature and density. The region must be much larger than the molecular spacing or mean free path and much smaller than the length over which the flow changes. Ordinary water in a 10 mm tube fits this picture. For gases, the Knudsen number compares molecular mean free path with the smallest relevant flow length. If the ratio is no longer small, as in a dilute gas in a narrow passage, check whether continuum equations and wall conditions still apply.'],
      ['Density and viscosity play different roles', 'Density $ρ$ is mass per volume in kg/m³. Dynamic viscosity $μ$ measures resistance to layers sliding past each other, in Pa·s. Shear stress is the sliding force per area between layers, measured in Pa. In a Newtonian fluid at a given state, it is proportional to how quickly sliding speed changes across the layers. Kinematic viscosity $ν=μ/ρ$, in m²/s, describes how quickly momentum spreads by viscosity. Temperature changes can change both properties.'],
      ['Give pressure a reference', 'Pressure $p$ is the compressive normal force per area, in pascals (Pa), or N/m². A gauge reads pressure relative to a chosen reference such as ambient air. An absolute pressure uses vacuum as its zero. The difference between two readings is the same when both use the same reference.'],
    ],
    example: ['Read the calibration tube', 'Use nominal water properties $ρ=1000$ kg/m³ and $μ=0.001$ Pa·s. Dividing gives $ν=0.000001$ m²/s. If the inlet and outlet read 180 Pa and 160 Pa gauge relative to the same room, the inlet exceeds the outlet by 20 Pa. The zero reference cancels. These are illustrative values.'],
    exercises: [
      ['A liquid has density 800 kg/m³ and dynamic viscosity 0.004 Pa·s. What is its kinematic viscosity?', 'Divide 0.004 Pa·s by 800 kg/m³ to get 0.000005 m²/s.'],
      ['One pressure reading is absolute and one is gauge. What must you do before subtracting?', 'Convert both to the same zero. Add ambient absolute pressure to the gauge reading before subtracting in absolute units.'],
    ],
    sources: [sources.calendar, sources.pipe],
  }),
  practice({
    id: 'describing-flow',
    title: 'Streamlines, pathlines and streaklines',
    summary: 'Distinguish a snapshot of direction, a parcel history and a continuous dye trace.',
    prerequisites: ['water-as-a-continuum'],
    intuition: 'A camera sees a line of dye downstream of a fixed injector. At the same instant a set of velocity probes gives a different line when the flow is changing.',
    concepts: [
      ['Watch a place or follow a parcel', 'The **Eulerian** description asks for velocity or pressure at a fixed position and time. Velocity $u$ in m/s has direction. Pressure $p$ in Pa is a scalar, a value with no direction. The **Lagrangian** description gives a moving parcel a label and follows its position through time. A probe samples the first description. A drifting bead approximates the second.'],
      ['Ask what points the line connects', 'A **streamline** is tangent to the velocity vectors everywhere at one instant. A **pathline** joins positions visited by one parcel at different times. A **streakline** joins the current positions of all parcels that passed through one fixed release point. In steady flow these give the same curve through the release point, though each describes a different set of events.'],
      ['Build a field with a changing direction', 'Let every point have horizontal speed 1 m/s and vertical speed $at$, where $a$ is a constant acceleration in m/s² and $t$ is seconds from opening the dye source. At observation time $T$, the streamline through the origin has slope equal to vertical speed divided by horizontal speed. The first parcel uses the whole history from 0 to $T$. Later parcels started at different times.'],
    ],
    example: ['Read all three traces halfway downstream', 'Set $a=0.50$ m/s² and observe at 2 s. At that instant both speed components are 1 m/s. The snapshot streamline rises 1 m for every metre downstream.\n\nA parcel’s rise is the area under its vertical speed–time line. The speed changes at a constant rate here, so average the speeds at the start and end, then multiply by elapsed time. The first parcel visited 1 m downstream at 1 s. Its vertical speed rose from 0 to 0.50 m/s, so it gained $0.25 × 1=0.25$ m in height. The parcel now at 1 m left at 1 s. Between 1 and 2 s its vertical speed rose from 0.50 to 1.00 m/s. Its mean vertical speed was 0.75 m/s over 1 s, so the streakline height there is 0.75 m.'],
    exercises: [
      ['At 2 s, which line connects the current locations of all the parcels released from the fixed nozzle?', 'The streakline. It uses many parcels at the same observation time. A pathline records where one parcel went over time.'],
      ['What happens to the three traces if the vertical acceleration is set to zero in this model?', 'The velocity stays horizontal at 1 m/s. Each trace is the same horizontal line through the origin.'],
    ],
    lab: 'flow-traces',
    labPrompt: 'At 2 s compare the three heights at 1 m downstream. Set vertical acceleration to zero and compare them again.',
    sources: [sources.flowLines],
  }),
  practice({
    id: 'material-derivative',
    title: 'Acceleration along a parcel’s path',
    summary: 'Add local change and the change caused by moving through a velocity gradient.',
    prerequisites: ['describing-flow'],
    relevance: 'Review [rates and derivatives](' + routes.rates + ') for the slope of a function. A partial derivative takes a slope while keeping the other inputs fixed.',
    intuition: 'A probe in a steady contraction sees an unchanging speed. A parcel passing it still speeds up.',
    concepts: [
      ['Separate the two rates', 'The **local acceleration** is the rate of change at a fixed point. **Convective acceleration** is the rate caused by the parcel moving into a place with different velocity. A steady field has zero local acceleration. It can have a nonzero velocity gradient and therefore nonzero convective acceleration.'],
      ['Use the chain rule', 'For one velocity component $u(x,t)$ along a line, the **material derivative** is $Du/Dt=∂u/∂t+u∂u/∂x$. Here $x$ is position in m and $t$ is time in s. For $∂u/∂t$, keep position fixed and ask how much velocity changes per second. For $∂u/∂x$, hold time fixed and ask how much velocity changes per metre in the snapshot. The parcel travels $u$ metres each second, so multiply that travel rate by the snapshot gradient. The product has units (m/s) × (m/s per m) = m/s². In three dimensions the parcel crosses gradients in all three directions. Apply the same chain rule to each velocity component.'],
    ],
    example: ['Follow the centre of a gradual contraction', 'At a location with speed 0.60 m/s, a steady axial velocity profile has local slope 0.40 s⁻¹ along the streamline. The parcel acceleration is $0+0.60 × 0.40=0.24$ m/s² downstream. A fixed sensor’s time derivative is still zero.'],
    exercises: [
      ['At one point a parcel moves at 0.5 m/s along a gradient of −0.2 s⁻¹. The fixed sensor reads a rise of 0.3 m/s². What acceleration does the parcel experience?', '$0.3 + 0.5 × (−0.2)=0.2$ m/s² downstream. The negative convective term partially offsets the local increase.'],
    ],
    sources: [sources.calendar],
  }),
];

export const balances = [
  introduction({
    id: 'balance-case-briefing',
    title: 'Draw a boundary around the pipe bend',
    summary: 'Use a control volume to record what crosses a boundary and what builds up inside.',
    intuition: 'You need to choose a bracket for a bend, but the flow changes direction inside an opaque pipe. Draw a boundary through two straight sections and account for the flow at the cuts.',
    concepts: [
      ['Choose a control volume', 'A **control volume** is a chosen region in space. Its boundary can cut through open passages and run along solid walls. The **outward normal** is the direction perpendicular to each part of the boundary and pointing out of the region.'],
      ['Give flux a sign', '**Flux** describes how much of something passes through a surface. A flow pointing with the outward normal counts as outward. At an inlet it points against that normal. A rigid impermeable wall has zero normal velocity, though it can exert pressure and friction forces.'],
      ['Use the same bookkeeping for different questions', 'Mass can build up inside a vessel. Momentum can change even when mass stays steady. Energy can cross as shaft work or heat as well as with the fluid. Draw the region before choosing which balance you need. The Reynolds transport theorem formalises this change of view. It relates the rate of change for material moving with the flow to storage in a fixed region and flux across its boundary.'],
    ],
    sources: [sources.calendar],
  }),
  practice({
    id: 'mass-and-continuity',
    title: 'Conservation of mass and the continuity equation',
    summary: 'Use a mass budget at a pipe junction or express the same rule at a point.',
    prerequisites: ['balance-case-briefing'],
    intuition: 'Two pipes fill a chamber. If one outflow pipe passes less mass than both inlets combined, the excess must be stored or another exit must account for it.',
    concepts: [
      ['Start at the open faces', 'For a section with uniform normal speed $U$ in m/s, area $A$ in m² and density $ρ$ in kg/m³, volumetric flow rate is $Q=UA$ in m³/s and mass flow rate is $ρQ$ in kg/s. When speed varies, use the area mean for incompressible flow. For variable density, integrate the product of density and normal velocity over the section.'],
      ['Shrink the region', 'Mass inside a fixed control volume increases at the entering mass rate less the leaving mass rate. The point form, called **continuity**, is $∂ρ/∂t+∇·(ρ\\mathbf{u})=0$. The divergence operator $∇·$ measures net outward flux per unit volume. Both terms are in kg/(m³·s). For the constant-density water in this course, $∇·\\mathbf{u}=0$, in s⁻¹. The velocity itself can vary along a narrow pipe.'],
    ],
    example: ['Narrow a steady water line', 'The upstream section is 0.002 m² and its mean speed is 0.30 m/s, so $Q=0.00060$ m³/s. The downstream section is 0.001 m². Steady mass balance at constant density gives the same $Q$ at both sections, with downstream mean speed $0.00060/0.001=0.60$ m/s.'],
    exercises: [
      ['Water enters a header at 0.30 kg/s and leaves through two branches at 0.12 and 0.09 kg/s. What is the rate of mass storage?', '$0.30-0.12-0.09=0.09$ kg/s. If the header is sealed, rigid and completely full of incompressible water, inspect the measurements or omitted flows because it cannot store mass at that rate.'],
    ],
    equationNotation: { '\\mathbf{u}': 'Velocity vector in metres per second.', '∇·': 'Net outward flux per unit volume.' },
    sources: [sources.calendar],
  }),
  practice({
    id: 'momentum-and-energy',
    title: 'Momentum, pressure forces and pump power',
    summary: 'Compute a support load and a flow power from separate conservation balances.',
    prerequisites: ['mass-and-continuity'],
    intuition: 'A horizontal bend can turn the water without lifting it. The bracket still feels a force even if the inlet and outlet speeds are equal.',
    concepts: [
      ['Change the velocity vector', 'In steady flow with one nearly uniform inlet and one outlet, the net external force on the fluid is mass flow rate times outlet velocity minus inlet velocity. Each component has units kg/s times m/s, or N. Include pressure forces, wall force and body forces such as weight. The force the fluid exerts on the wall points opposite to the wall force on the fluid.'],
      ['Write the energy balance for the decision', 'Energy can enter as heat or work and travel with flowing mass. Fluid energy includes internal energy, kinetic energy and gravitational potential energy. The pressure term accounts for the work to push fluid across a boundary. In a steady mechanical-energy budget for incompressible flow, pressure, kinetic and elevation terms can be written per unit volume. At equal height and speed, a pressure loss $Δp$ in Pa corresponds to mechanical power $Δp Q$ in W. Viscosity converts mechanical energy into internal energy.'],
      ['Use Bernoulli with its conditions', 'An inviscid model neglects viscosity and the shear it causes. For steady inviscid flow of constant density with gravity, along a streamline and without shaft work, $p+ρu²/2+ρgz$ is constant. Here $u$ is speed in m/s, $g$ gravitational acceleration in m/s² and $z$ elevation in m. Each term is in Pa. A real pipe typically needs a pump term or a loss term.'],
    ],
    example: ['Separate the bend load from pumping', 'Take 0.20 kg/s entering a bend at (2, 0) m/s and leaving at (0, 2) m/s. The required total force on the fluid is (−0.40, +0.40) N. This includes pressure forces at both cuts. In a separate level straight section with equal section speeds, 250 Pa of pressure loss and $Q=0.00020$ m³/s cost $250 × 0.00020=0.050$ W of hydraulic power. Input motor power will be larger for an inefficient pump.'],
    exercises: [
      ['For the example bend, why can you not call the total momentum change the bracket load?', 'First account for the known pressure forces and any other external forces. The wall force on the fluid is the remainder. Reverse its sign to obtain the force on the wall, then account for other loads on the bracket.'],
      ['At equal elevations and section speeds, a flow of 0.003 m³/s loses 500 Pa. How much mechanical power does it lose?', '$500$ Pa × 0.003 m³/s = 1.5 W.'],
    ],
    sources: [sources.calendar, sources.methods],
  }),
  practice({
    id: 'euler-and-navier-stokes',
    title: 'From Euler to the Navier–Stokes equations',
    summary: 'Explain what accelerates a fluid parcel and when viscous stress matters.',
    prerequisites: ['material-derivative', 'momentum-and-energy'],
    intuition: 'Water slides more slowly close to a stationary pipe wall. The resulting shear must be included to explain a pressure drop at constant mean speed.',
    concepts: [
      ['Viscous stress is a force per area', 'In a Newtonian fluid in simple shear, $τ=μ ∂u/∂y$. Here $τ$ is shear stress in Pa, $μ$ dynamic viscosity in Pa·s, and the velocity gradient across the layers has units s⁻¹. At a stationary no-slip wall the fluid velocity is zero, but the gradient and wall stress may be large. In three dimensions, normal and tangential viscous stresses depend on how the velocity components change across all directions.'],
      ['Balance forces per volume', 'For incompressible Newtonian flow with constant properties, $ρ D\\mathbf{u}/Dt=-∇p+μ∇²\\mathbf{u}+ρ\\mathbf{g}$. All terms have units N/m³. The left side is density times parcel acceleration. The terms on the right are force due to pressure gradient, momentum spreading by viscosity, and gravity with acceleration vector $\\mathbf{g}$ in m/s². The symbol $∇²$ sums second spatial derivatives. Solve this momentum equation with continuity and appropriate boundaries.'],
      ['Remove viscosity only where justified', 'The **Euler equations** keep acceleration, pressure and body forces while omitting viscous stress. They can describe motion away from some walls at high Reynolds number. They allow fluid to slip along an impermeable wall. The incompressible **Navier–Stokes equations** retain viscosity and permit a no-slip wall. A large overall inertia-to-viscosity ratio can coexist with important viscous effects close to the wall.'],
    ],
    example: ['A stationary parcel in simple shear', 'At a point in a linear velocity profile the shear rate is 50 s⁻¹. Water with $μ=0.001$ Pa·s has shear stress 0.050 Pa. The profile has zero second derivative in its interior. Stress is present, but equal shear entering and leaving a small interior slab produces zero net viscous force on it.'],
    exercises: [
      ['In fully developed steady pipe flow, the axial velocity profile stays the same along the pipe. Which two terms balance in the axial momentum equation for a level pipe?', 'The downstream pressure force balances viscous momentum transfer towards the wall. The steady axial parcel acceleration and the axial component of gravity are zero.'],
    ],
    equationNotation: { '\\mathbf{u}': 'Velocity vector in metres per second.', '\\mathbf{g}': 'Gravity acceleration vector in metres per second squared.', '∇²': 'Sum of second derivatives in the spatial directions.' },
    sources: [sources.calendar, sources.methods],
  }),
];
