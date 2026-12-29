import { introduction, practice } from './lesson.js';
import { sources } from './sources.js';

export const internalFlow = [
  introduction({
    id: 'pipe-case-briefing',
    title: 'Choose where to measure pipe loss',
    summary: 'Separate the straight-tube pressure gradient from losses near entrances and fittings.',
    intuition: 'The water station needs a baseline pressure drop at a known flow rate. Moving a pressure tap nearer the entrance can change the reading even if the tube diameter stays the same.',
    concepts: [
      ['Look for a developed span', 'At the entrance, the wall slows water next to it and the profile changes downstream. Once the profile stops changing along a straight constant bore, the flow is **fully developed**. Pressure still falls along a level pipe because the wall exerts shear.'],
      ['Record the dimensions that matter', 'The bore diameter is the distance across the opening. The tap span is measured along the pipe between the two sensing ports. Use both dimensions in metres. Note whether the taps are at the same height and whether a bend, valve or sudden change in diameter lies between them.'],
      ['Label the model case', 'Begin with a smooth, straight circular tube, constant water properties and fully developed laminar flow. Laminar flow has orderly motion in layers. Later, add losses using separate data when the case needs them.'],
    ],
    sources: [sources.calendar, sources.pipe],
  }),
  practice({
    id: 'reynolds-and-similarity',
    title: 'Reynolds number and matching flow regimes',
    summary: 'Relate inertia to viscosity and identify which dimensions must be matched in a scaled test.',
    prerequisites: ['pipe-case-briefing'],
    intuition: 'A small pipe and a large pipe can carry water at the same speed yet produce quite different velocity profiles.',
    concepts: [
      ['Compare inertia with viscosity', 'The **Reynolds number** is $\\mathrm{Re}=ρUL/μ=UL/ν$. Use a stated reference speed $U$ in m/s and length $L$ in m, plus density $ρ$, dynamic viscosity $μ$ and kinematic viscosity $ν$. In a circular pipe take the mean speed and bore diameter $D$. Small Reynolds numbers give viscosity more influence over the motion.'],
      ['Treat transition as a range', 'Laminar flow has orderly layers. Turbulent flow has irregular, interacting fluctuations over many sizes and times. In a long circular pipe, values below about 2300 are commonly treated as laminar and values above about 4000 as turbulent in engineering correlations. Between these, inlet disturbances, roughness and history matter. Values for other geometries differ.'],
      ['Match the important ratios', 'Geometric similarity preserves shape ratios. Dynamic similarity also requires matching the dimensionless groups relevant to the forces of interest. Matching Reynolds number is useful for comparable single-phase flows. A free surface can require matching the Froude number, the ratio of speed to the gravity-wave scale, and compressible flow may also require matching Mach number.'],
    ],
    example: ['Compare two water tubes', 'Take water at $ν=10^{-6}$ m²/s. A 10 mm pipe at 0.020 m/s has $\\mathrm{Re}=0.020 × 0.010/10^{-6}=200$. A geometrically similar 5 mm test pipe needs 0.040 m/s for the same Reynolds number. Scale lengths and comparable roughness as well if the comparison depends on them.'],
    exercises: [
      ['For the same water in a 20 mm tube, what mean speed gives Reynolds number 200?', '$U=\\mathrm{Re}ν/D=200 × 10^{-6}/0.020=0.010$ m/s.'],
      ['A circular pipe operates at Reynolds number 2900. Which detail would help establish the regime?', 'Check disturbances and inlet conditions and examine data such as pressure variation or velocity fluctuations. The Reynolds number lies in a range where the state is sensitive to the setup.'],
    ],
    lab: 'pipe-profile',
    labPrompt: 'Increase mean speed from 0.020 m/s. Notice how the Reynolds number and pressure loss grow while the normalised profile keeps the same shape.',
    sources: [sources.fluids, sources.calendar],
  }),
  practice({
    id: 'laminar-pipe-reference',
    title: 'The Poiseuille profile and pressure loss',
    summary: 'Calculate the velocity profile and pressure loss in a fully developed laminar circular pipe.',
    prerequisites: ['reynolds-and-similarity', 'euler-and-navier-stokes'],
    intuition: 'Once the tube profile stops changing downstream, a steady pressure gradient supplies momentum lost to the wall.',
    concepts: [
      ['Use the radial distance from the centre', 'For steady fully developed laminar flow of a constant-property Newtonian liquid, $u(r)=2U(1-r²/R²)$. Here $u$ is axial speed in m/s, $U$ is mean speed in m/s, $r$ is distance from the centre in m and $R=D/2$ is bore radius in m. Speed is twice the mean at the centre and zero at the no-slip wall. The mean weights an outer ring by its area.'],
      ['Turn the slope into a pressure loss', 'In a level circular tube the Hagen–Poiseuille result is $Δp=32μLU/D²$. Here $Δp$ is inlet minus outlet pressure in Pa across length $L$ in m. The dimensions of $μLU/D²$ are Pa. At fixed volumetric flow $Q$, substituting $U=4Q/(πD²)$ gives the stronger diameter dependence $Δp ∝ D^{-4}$.'],
      ['Keep the reference local', 'Apply the relation between taps in a straight, developed span. An inlet profile, a fitting or a temperature variation can change the loss. A tap reading includes its own calibration and position uncertainty. The exact formula tests the numerical solution under the model’s conditions.'],
    ],
    example: ['Check the station baseline', 'With $L=3$ m, $D=0.010$ m, $μ=0.001$ Pa·s and $U=0.020$ m/s, $Δp=32 × 0.001 × 3 × 0.020/(0.010²)=19.2$ Pa. At half the radius, $u=2 × 0.020 × (1-0.25)=0.030$ m/s. At density 1000 kg/m³ the Reynolds number is 200, consistent with the laminar reference.'],
    exercises: [
      ['For this same tube at 0.040 m/s, what is the predicted pressure loss?', 'At fixed geometry and viscosity the loss is proportional to mean speed. Doubling 0.020 m/s doubles 19.2 Pa to 38.4 Pa. The new Reynolds number is 400, within the same model regime.'],
      ['At the same volumetric flow, what happens to pressure loss if diameter doubles and the flow stays fully developed and laminar?', 'The diameter is raised to the fourth power in the denominator at fixed volumetric flow, so pressure loss falls to one sixteenth.'],
    ],
    lab: 'pipe-profile',
    labPrompt: 'Compare centre, half radius and wall speeds. Use the pressure readings to recover the 19.2 Pa loss across the default tap span.',
    sources: [sources.calendar, sources.pipe],
  }),
  practice({
    id: 'pipe-loss-budget',
    title: 'Budget straight-pipe and fitting losses',
    summary: 'Apply a Darcy friction factor and fitting coefficients at the correct reference speeds.',
    prerequisites: ['laminar-pipe-reference'],
    intuition: 'A flow meter and two elbows must fit in the station’s supply line. Their losses add to the pressure drop from the straight lengths.',
    concepts: [
      ['Use the Darcy convention', 'The **Darcy–Weisbach** straight-pipe loss is $Δp=f_D(L/D)ρU²/2$. The Darcy friction factor $f_D$ is dimensionless and equals $64/\\mathrm{Re}$ for fully developed laminar circular flow. A Fanning friction factor is one quarter of the Darcy factor. Check which convention a source supplies. In a turbulent pipe use a correlation or table suited to Reynolds number and relative roughness, the roughness height divided by diameter. The Haaland approximation used in the lab gives the inverse square root of the Darcy factor as −1.8 times the base-ten logarithm of $(ε/(3.7D))^{1.11}+6.9/\\mathrm{Re}$, where $ε$ is effective roughness height in the same units as $D$.'],
      ['Reference a fitting to its own velocity', 'A fitting coefficient $K$ gives $Δp=KρU²/2$ at the specified section velocity. $ρU²/2$ is dynamic pressure in Pa. Sum straight and fitting terms with their own speeds. In a loop include elevation and pump work as needed. Obtain coefficients for the actual geometry and operating regime. Closely spaced fittings may interact.'],
    ],
    example: ['Budget a larger station line', 'Suppose a 0.050 m diameter line has length 10 m, water density 1000 kg/m³, mean speed 1.0 m/s and a supplied Darcy factor of 0.025 at this regime and roughness. The dynamic pressure is 500 Pa. The straight loss is $0.025 × (10/0.050) × 500=2500$ Pa. Two fittings with $K=0.4$ each at that speed add $0.8 × 500=400$ Pa. The total model loss is 2900 Pa.'],
    exercises: [
      ['At the same speed and straight-pipe conditions, replacing the two example fittings gives a combined K of 1.2. What is the total pressure loss?', 'The fitting loss is $1.2 × 500=600$ Pa. Add the 2500 Pa straight loss for 3100 Pa.'],
    ],
    lab: 'pipe-profile',
    labPrompt: 'At 10 mm bore set speed to 0.30 m/s, then 0.50 m/s. Compare the transition gap with the turbulent friction estimate. Change roughness at the higher speed.',
    sources: [sources.calendar, sources.pipe, sources.haaland, sources.haalandEquation],
  }),
];

export const externalFlow = [
  introduction({
    id: 'external-case-briefing',
    title: 'Look outside the instrument housing',
    summary: 'Distinguish the oncoming flow, wall region and wake around a simple body.',
    intuition: 'An exposed sensor has a round housing. A smooth plate next to it supports a separate wall experiment. The approach speed is easy to measure, but it says little by itself about the flow close to either object.',
    concepts: [
      ['Record the incoming reference', '**Freestream** is the flow far enough from the body to be largely undisturbed by it. Record speed, density and the length used for comparison, such as housing diameter or distance along the plate. External flow wraps around an object. Internal flow is confined by its passage.'],
      ['Trace what happens near the wall', 'A stationary real wall slows the water next to it. The affected near-wall region is a **boundary layer**. After a body turns or slows the nearby stream, the near-wall flow may leave the surface. This is **separation**. Downstream, the disturbed region is the **wake**.'],
      ['Keep a diagram tied to a claim', 'A schematic can explain the expected directions and the locations to sample. A pressure curve needs values and a source. A load estimate needs conditions, dimensions and a model for how pressure and shear act over the body.'],
    ],
    sources: [sources.fluids, sources.plate],
  }),
  practice({
    id: 'wall-layers-and-separation',
    title: 'Boundary layer growth and flow separation',
    summary: 'Estimate a smooth-plate layer thickness and explain when an adverse pressure gradient can separate it.',
    prerequisites: ['external-case-briefing'],
    intuition: 'A probe 2 mm above a smooth plate may be in nearly undisturbed flow near the front and inside the slow layer farther downstream.',
    concepts: [
      ['Viscosity spreads the wall’s influence', 'On a smooth thin plate aligned with a steady stream at zero pressure gradient, the laminar Blasius solution relates the velocity profile to $η=y\\sqrt{U/(νx)}$. Here $y$ is wall distance in m, $x$ distance from the front in m, $U$ freestream speed in m/s, $ν$ kinematic viscosity in m²/s and $η$ is dimensionless. The height at which velocity reaches 99% of $U$ is approximately $δ_{99}=5\\sqrt{νx/U}$ in m. This estimate assumes a thin, attached layer, a negligible leading-edge region and laminar conditions. The lab also gives local skin friction $C_f=τ_w/(ρU²/2)$. This dimensionless coefficient divides the wall shear stress in Pa by the freestream dynamic pressure in Pa.'],
      ['Watch the pressure rise downstream', 'An **adverse pressure gradient** means pressure increases in the direction of flow. The low-momentum fluid close to the wall is especially vulnerable to slowing and reversing. In a steady two-dimensional boundary layer, zero wall shear marks incipient separation under these conditions. A separated flow needs a model that can capture the wake. The zero-pressure-gradient plate calculation has no such region.'],
      ['Use the reference at matched conditions', 'The NASA laminar plate case uses freestream Mach 0.1 and length-based Reynolds number about 200,000. It compares with a Blasius similarity solution. Treat this as a reference for a specific model. Free-stream disturbances and surface roughness can cause transition even when a simple Reynolds number estimate seems favourable.'],
    ],
    illustration: true,
    figureAfter: 'Watch the pressure rise downstream',
    example: ['Locate a near-wall probe', 'In nominal water with $ν=10^{-6}$ m²/s and $U=0.50$ m/s, at $x=0.20$ m the thickness estimate is $5\\sqrt{10^{-6} × 0.20/0.50}=0.00316$ m, or 3.16 mm. A probe at 2 mm lies within this layer. The local Reynolds number $Ux/ν=100,000$ puts the example in a scale where the laminar model may be useful if the surface and inlet support it.'],
    exercises: [
      ['With the same speed and fluid, what happens to estimated thickness when x grows from 0.05 to 0.20 m?', 'The distance is multiplied by four and the thickness by its square root, so the model thickness doubles.'],
      ['Should you extrapolate this profile into a separated region behind the housing?', 'Use a model that includes the pressure rise, separation and wake. The flat-plate similarity reference assumes attached flow and zero streamwise pressure gradient.'],
    ],
    lab: 'wall-layer',
    labPrompt: 'Read the layer thickness at 0.20 m, move the station to 0.05 m and compare. Observe how the same probe height changes status.',
    sources: [sources.fluids, sources.plate, sources.methods],
  }),
  practice({
    id: 'pressure-drag-and-lift',
    title: 'Pressure distribution, drag and lift',
    summary: 'Read a surface-pressure coefficient and distinguish ideal cylinder flow from real forces.',
    prerequisites: ['wall-layers-and-separation'],
    intuition: 'Strong suction on one part of the housing does not by itself tell you the overall load. You need the pressure on the rest of the surface and the directions in which it acts.',
    concepts: [
      ['Use a common pressure scale', 'The **pressure coefficient** $C_p=(p-p_∞)/(ρU²/2)$ reports local static pressure $p$ relative to freestream pressure $p_∞$, both in Pa. Density $ρ$ and freestream speed $U$ set the dynamic pressure. In steady incompressible inviscid flow from the freestream, Bernoulli gives $C_p=1-(u/U)²$ when elevation changes are negligible.'],
      ['Read the ideal cylinder as a reference', 'In an irrotational flow, small patches of fluid have no local spin. Zero circulation means the signed contributions of tangential velocity around a loop enclosing the cylinder add to zero. With both conditions in this two-dimensional ideal flow, the surface speed magnitude is $2U|\\sin θ|$. The angle $θ$ is measured from the downstream horizontal radius. The front and rear have equal pressure and the top and bottom have equal pressure. Integration gives zero drag and lift. The surface is slip, so there is no wall shear. Viscous flow can separate and leave a low-pressure wake.'],
      ['Turn the distribution into a force', '**Drag** acts along the oncoming flow direction, and **lift** acts perpendicular to it. Integrate pressure normal to the surface and shear tangent to it, then project the result. The coefficients $C_D$ and $C_L$ divide the corresponding force by dynamic pressure times a stated reference area in m². A wind tunnel can compare surface pressures or integrated forces, provided it documents conditions and the way each quantity was measured.'],
    ],
    example: ['Compare a point pressure with a total load', 'Use water at 1000 kg/m³ and $U=0.50$ m/s. Dynamic pressure is 125 Pa. At 90° on the ideal cylinder, $u=1.0$ m/s and $C_p=1-4=-3$, so local pressure is 375 Pa below freestream. Separately, a measured-case coefficient $C_D=1.1$ at reference area 0.020 m² would imply $1.1 × 125 × 0.020=2.75$ N. That coefficient is a teaching input, independent of the ideal cylinder.'],
    exercises: [
      ['What gauge pressure relative to freestream corresponds to Cp = 1 at the same speed and density?', '$1 × 125=125$ Pa above freestream. The ideal flow reaches this at a stagnation point, where the local speed is zero.'],
      ['Why can the ideal cylinder have a large pressure variation and zero integrated drag?', 'Every forward pressure contribution has an equal opposing contribution by fore–aft symmetry, and the ideal model has no viscous shear.'],
    ],
    lab: 'cylinder-flow',
    labPrompt: 'Sample 0°, 90° and 180°. Increase freestream speed and compare the pressure in pascals with the unchanged dimensionless pressure curve.',
    sources: [sources.fluids, sources.numerics, sources.airfoil],
  }),
  practice({
    id: 'vorticity-and-circulation',
    title: 'Vorticity and circulation in a wake',
    summary: 'Distinguish local fluid rotation from the velocity integral around a loop.',
    prerequisites: ['material-derivative', 'pressure-drag-and-lift'],
    intuition: 'A pair of floats on opposite edges of a slow wake move at different speeds. The shear can rotate a small patch of water even if its path looks nearly straight.',
    concepts: [
      ['Find rotation from velocity gradients', 'In a horizontal plane, **vorticity** normal to the plane is $ω_z=∂v/∂x-∂u/∂y$. Here $u,v$ are horizontal velocity components in m/s, $x,y$ are positions in m and $ω_z$ is in s⁻¹. A positive value corresponds to counterclockwise rotation when viewed from above with x right and y up. A small parcel’s angular velocity is half the local vorticity.'],
      ['Follow a closed path', '**Circulation** $Γ$ is the integral of tangential velocity along a closed contour, in m²/s. Positive means net velocity along the chosen counterclockwise traversal. For a smooth flow with a surface spanning the contour, Stokes’ theorem equates circulation to the integral of vorticity through that surface. A curve around a solid cylinder does not bound a full disk of fluid.'],
    ],
    example: ['Inspect simple shear', 'Let $u=3y$ with a gradient of 3 s⁻¹ and $v=0$. Then $ω_z=0-3=-3$ s⁻¹. A square contour of area 0.040 m² wholly in this uniform shear has circulation $-3 × 0.040=-0.12$ m²/s, clockwise relative to the chosen positive traversal.'],
    exercises: [
      ['A fluid rotates like a solid disk counterclockwise at 2 radians per second. What is its vorticity normal to the disk?', 'The vorticity is twice the angular speed, or +4 s⁻¹. The sign follows the counterclockwise convention.'],
    ],
    sources: [sources.circulation],
  }),
  practice({
    id: 'compressibility-and-mach',
    title: 'Mach number and when density can change',
    summary: 'Estimate whether a gas flow can use a constant-density model and identify what a compressible model adds.',
    prerequisites: ['euler-and-navier-stokes', 'external-case-briefing'],
    intuition: 'Room air passing a bench fan can often be modelled at constant density. A fast air duct needs a closer look because pressure signals travel at a finite speed.',
    concepts: [
      ['Compare speed with the local sound speed', '**Mach number** $M=U/a$ compares flow speed $U$ with sound speed $a$, both in m/s at the specified location. For a calorically perfect gas, $a=\\sqrt{γR_gT}$ with dimensionless heat-capacity ratio $γ$, specific gas constant $R_g$ in J/(kg·K) and absolute temperature $T$ in K. Near Mach 1 some regions can cross the local sound speed. A strong compression can form a shock, a thin layer with abrupt changes in pressure, density and temperature.'],
      ['Follow a reversible deceleration', 'Stagnation ratios compare total values, reached by slowing a flow reversibly and adiabatically to zero speed, with local static values. For a perfect gas, total-to-static temperature is $T_0/T=1+(γ-1)M²/2$. Total-to-static pressure is that ratio raised to $γ/(γ-1)$, and density ratio is the temperature ratio raised to $1/(γ-1)$. These ratios illustrate compressibility without modelling shock losses.'],
      ['Decide which balances you need', 'For many unheated gas flows at small pressure changes, Mach below about 0.3 is a useful first screen for constant density. Strong heating, buoyancy or large imposed pressure changes can still change density. Compressible flow evolves density through continuity, momentum and energy, with an equation of state such as $p=ρR_gT$. Here $p$ is absolute pressure in Pa and $ρ$ is density in kg/m³.'],
    ],
    example: ['Screen two civil-air cases', 'For dry air with $γ=1.4$, $R_g=287$ J/(kg·K) and $T=293$ K, sound speed is about 343 m/s. At 20 m/s the Mach number is about 0.058. At 160 m/s it is about 0.47. Compare local speeds and temperature throughout the duct before selecting the density model.'],
    exercises: [
      ['At a local sound speed of 340 m/s, what Mach number corresponds to 102 m/s?', '$102/340=0.30$. This is a screening value. Check allowable density error and local acceleration before choosing a model.'],
    ],
    lab: 'wall-layer',
    labOptions: { initialView: 'gas' },
    labPrompt: 'Read the stagnation ratios at Mach 0.8. Move the control to zero and compare each ratio with unity.',
    sources: [sources.mach, sources.isentropic, sources.calendar],
  }),
];
