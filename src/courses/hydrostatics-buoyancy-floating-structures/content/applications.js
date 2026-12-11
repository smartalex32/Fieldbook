import { introduction, lesson } from './lesson.js';
import { density, buoyancy, flooding, geometry, intactCode, loading, offshore, stability, submerged } from './sources.js';

export const evidence = [
  introduction({
    id: 'from-sections-to-a-hull', title: 'From sections to a hull',
    summary: 'Explain how a set of cross sections gives a displaced volume and a buoyancy location.',
    figure: true,
    concepts: [
      ['Sample along the vessel', 'A survey boat is narrow near the ends and wide amidships. A **station** is a named position along the hull where we take a cross section. Find the part below the waterline at each station. Bigger submerged sections contribute more volume than smaller ones.'],
      ['Add up the slices', '**Numerical integration** estimates a total from samples. Here we use area samples in square metres and spacings in metres to estimate volume. To find the fore-and-aft location of the displaced volume, first estimate the sum of each slice’s volume times its signed distance from midlength. Then divide by the total. This is the same weighted-average idea used for a mass ledger.'],
      ['Use a known shape to test the method', 'A **closed-form result** is a formula we can evaluate directly without adding more slices. A rectangular hull has a familiar length-times-area result. A simple hull whose width bends like a parabola gives a second test. If a numerical sum fails either test, inspect the model before using it for a more complex shape.'],
    ],
    sources: [geometry, loading],
  }),
  lesson({
    id: 'integrate-hull-stations', title: 'Estimate displacement from station areas',
    summary: 'Compare two numerical integration rules with exact geometry and use refinement to quantify error.',
    prerequisites: ['from-sections-to-a-hull', 'submerged-section-geometry'],
    relevance: 'Optional refresher. [Numerical quadrature](#course/numerical-methods/numerical-quadrature) reviews integration rules and error.',
    intuition: 'The survey boat’s drawing gives wet areas measured every 3 m. What changes if the team adds a station between each pair?',
    minutes: 16,
    concepts: [
      ['Average pairs of nearby sections', 'The **trapezoid rule** draws a straight line from one sampled wet area to the next. For a pair, average their areas and multiply by their separation. Repeat and add. Volume is in cubic metres. Keep the true spacings if stations are uneven.'],
      ['Fit a curved piece', '**Simpson’s rule** uses three equally spaced samples at a time and fits a parabola through them. Multiply the first, middle and last wet areas by 1, 4 and 1, add them and multiply by one-third of the spacing. Pair up the intervals, so the full course model requires an even number of intervals. The rule integrates the quadratic area in this example exactly.'],
      ['Use a separate witness', 'For the 6 m boat, local beam is $b(x)=3\\,\\mathrm{m}-c(2x/L)^2$. Here $b(x)$ is full width in metres, $x$ is signed position along the hull in metres, $c$ is width reduction at the ends in metres and $L=6$ m. The vertical sides give wet area equal to local beam times constant draft $T$ in metres. The mean of $(2x/L)^2$ over the hull is 1/3, so direct integration gives $V=LT(3\\,\\mathrm{m}-c/3)$ in cubic metres. Symmetry gives a longitudinal centre of buoyancy at midlength.'],
    ],
    example: ['Three stations at 0.50 m draft', 'Set end narrowing to 1 m. Wet areas at −3, 0 and +3 m are 1.00, 1.50 and 1.00 m². Each trapezoid contributes $3(1.00+1.50)/2=3.75$ m³, for 7.50 m³ total. Simpson’s sum gives $3(1.00+4\\times1.50+1.00)/3=8.00$ m³. Direct geometry gives $6\\times0.50\\times(3-1/3)=8.00$ m³. At four intervals the trapezoid estimate is 7.875 m³ and the error drops from 0.50 to 0.125 m³.'],
    practice: [
      ['With zero end narrowing, a 6 m hull has width 3 m and draft 0.40 m. Predict the exact result and the result from three equally spaced stations using either rule.', 'Area is a constant $3\\times0.40=1.20$ m². Direct geometry gives $6\\times1.20=7.20$ m³. The trapezoid and Simpson sums are both exact for a constant integrand, so both give 7.20 m³.'],
    ],
    check: ['The toy hull obeys a quadratic width law and has constant draft. Why does Simpson’s rule agree with the exact volume?', ['The sampled areas are constant along the hull.', 'Its interpolation matches the quadratic area profile.', 'The spacing is too small for error to be visible.'], 1, 'The rule represents each pair of intervals with a quadratic, the same shape as the wet area law in this model.'],
    sources: [geometry],
    lab: 'stations', labPrompt: 'Compare two and four intervals at 1 m end narrowing. Then set end narrowing to zero. See which error decreases with refinement and which case needs no refinement.',
  }),
  lesson({
    id: 'stratified-water', title: 'Follow an instrument through two water layers',
    summary: 'Integrate pressure and displaced mass across a density boundary.',
    prerequisites: ['submerged-equilibrium', 'integrate-hull-stations'],
    intuition: 'A sensor lowered through a freshwater layer into denser water changes from heavy to buoyant while remaining fully submerged.',
    concepts: [
      ['Add pressure through the column', '**Stratification** means the water is arranged in layers of different density. For two layers, multiply each thickness above the point by its density and gravitational acceleration, then add. A thin layer contributes $\\rho g\\,dh$, where $dh$ is the vertical thickness in metres and $\\rho g\\,dh$ is pressure in pascals. In continuous stratification the sum becomes a depth integral. Pressure is continuous at the layer boundary, where the slope changes.'],
      ['Weigh each part of the displaced water', 'Multiply each displaced volume by its own density, and add those masses before multiplying by gravity. In variable-density water the buoyant force line passes through the centre of mass of the displaced fluid. Find that by weighting the centre of each wet part by its displaced mass. The more concentrated lower layer can pull this centre below the geometric centre.'],
      ['Look for a restoring vertical force', 'In the ideal two-layer model, moving the instrument slightly downward at the boundary increases the denser displaced volume. That raises buoyancy. Moving upward has the opposite effect. A fully immersed instrument in a uniform layer has no such depth-dependent restoring force. If the body changes orientation or its volume compresses, solve that case separately.'],
    ],
    example: ['An instrument spanning both layers', 'The 1 m tall, 0.10 m² prism is centred on a boundary at 3 m depth. Each half displaces 0.050 m³. The masses of the two portions are 50.00 and 51.25 kg. They total 101.25 kg, matching instrument mass. The two displaced mass centres are 0.25 m above and below mid-height. The vertical offset is $0.25(51.25-50)/101.25=0.00309$ m down. Gauge pressure at the top is 24.525 kPa and at the bottom it is about 34.458 kPa.'],
    practice: [
      ['The boundary stays at 3 m depth. Find gauge pressure at 4 m depth with upper density 1,000 kg/m³ and lower density 1,025 kg/m³.', 'The upper 3 m adds $1{,}000\\times9.81\\times3=29{,}430$ Pa, or 29.430 kPa. The lower 1 m adds 10.055 kPa. The total is 39.485 kPa.'],
      ['The instrument moves until only 0.25 m of its height is in the denser water. Find the new net upward force.', 'The displaced mass is $0.075\\times1{,}000+0.025\\times1{,}025=100.625$ kg. Subtract the 101.25 kg instrument mass and multiply by 9.81 m/s². The net upward force is −6.13 N, so the instrument tends to move down towards the interface.'],
    ],
    check: ['Which water density controls the local pressure slope just below the interface?', ['The upper-layer density', 'The lower-layer density', 'The average density above the probe'], 1, 'A small increase in depth there adds a thin layer of the lower liquid. All water above still contributes to the pressure value.'],
    sources: [density, buoyancy, submerged],
    lab: 'instrument', labPrompt: 'Sweep the instrument midpoint across the interface. Find the neutral position, compare both uniform-layer limits and read the buoyancy offset at the interface.',
  }),
  lesson({
    id: 'verify-and-validate', title: 'Check the computation and the physical model',
    summary: 'Use analytical limits and independent observations to assess distinct sources of error.',
    prerequisites: ['integrate-hull-stations', 'reading-stability-curves', 'stratified-water'],
    intuition: 'The hull calculation converges to a draft of 0.50 m. The basin log gives 0.52 m. A smaller numerical step may do little to explain the gap.',
    concepts: [
      ['Verify that the equations were solved', '**Verification** asks whether the calculation matches the stated mathematical model. Check units, expected signs, simple limits and known solutions. For the clipped pontoon compare the target and solved volumes at every angle. Check that the centred arm reverses sign when you mirror the tilt. In the station model refine the spacing and compare with the exact integral.'],
      ['Use an independent geometric test', 'Before a top or bottom corner crosses the waterline, a centred rectangular pontoon has a **wall-sided** solution, named for the vertical sides of its section. Its righting arm is $GZ=\\sin\\theta[GM+(BM/2)\\tan^2\\theta]$. Here $GZ$ is the signed righting arm, $GM$ is the initial metacentric height and $BM$ is the metacentric radius, the distance from the upright buoyancy centre to the initial metacentre. All three are in metres. The held heel angle is $\\theta$. With vertical sides, the wet depth across the beam varies linearly. Integrating that strip’s area and first moments gives the formula. This comparison can find moment or rotation errors even when the force residual is tiny.'],
      ['Validate against a physical observation', '**Validation** asks how accurately a model represents the physical quantity for its intended use. Compare with an observation taken at a known load condition, datum and water density. **Measurement uncertainty** describes how much the observation could vary around its reported value. Account for model input uncertainty too. A model may match draft and still need separate evidence about heel or a pressure load.'],
    ],
    example: ['One calculation check and one observation check', 'At 15° the wall-sided result for the baseline box is $\\sin(15^\\circ)[0.90+0.75\\tan^2(15^\\circ)]\\approx0.247$ m. The clipped section gives the same arm, within rounding. In a separate synthetic basin record, an upright reading of $0.520\\pm0.005$ m uses the same keel datum and nominal load. Against 0.500 m, the observation is 0.020 m deeper, beyond the stated measurement range alone. Check mass, density and the geometry uncertainty before assigning a cause.'],
    practice: [
      ['A station model estimates 7.50 m³ at two intervals and 7.875 m³ at four intervals. An independently gauged displacement is 8.30 ± 0.05 m³ at the same nominal draft. What can you say after comparing with the exact model value of 8.00 m³?', 'The estimates are converging toward the 8.00 m³ mathematical value. The observation interval, 8.25–8.35 m³, lies above it. Finer station spacing cannot close this mismatch if the exact mathematical model stays at 8.00 m³. Check the real hull shape, draft, measurement and conditions.'],
    ],
    check: ['Which evidence directly tests whether the hull model represents a physical platform at a specified draft?', ['Agreement with a rectangle solved on paper', 'Agreement after doubling numerical resolution', 'Agreement with independently measured displacement'], 2, 'The first two check the mathematical calculation. An independent measurement at a matched condition is needed for a validation comparison.'],
    sources: [geometry, stability, loading],
    lab: 'stations', labPrompt: 'Increase the station count until the trapezoid estimate is within 0.01 m³ of exact. Compare the exact geometry value with the synthetic observation in the worked example.',
  }),
];

export const decisions = [
  introduction({
    id: 'a-hydrostatic-review', title: 'Review a change to a floating structure',
    summary: 'Decide what a static screening calculation can tell an engineering team.',
    concepts: [
      ['Write the loading case', 'A **loading case** describes the hull, its contents and the water at one condition. Capture each mass and position, any tank with a free surface, draft and water density. A case also needs a version of the geometry and a clear reference for heights.'],
      ['Name the evidence needed', 'An upright check can estimate draft and the initial restoring response. A finite-angle check can show where the geometry changes or where the curve loses restoring response. A test with a known load can test whether the model describes the physical structure at one condition.'],
      ['Reference criteria', 'The International Maritime Organization’s original 2008 Intact Stability Code includes criteria for initial metacentric height, the magnitude and peak location of the righting arm and the area under the righting-arm curve. Several checks depend on the angle where an opening admits water. Its Part A §2.2 includes a 0.15 m initial-height criterion and a 0.20 m righting arm at some angle of at least 30°. These are examples of checks for vessels covered by the code. Applicable requirements depend on the vessel and governing rules.'],
      ['Draw the engineering boundary', 'A screening calculation supports a specific comparison under stated assumptions. Marine stability approval requires vessel-specific geometry, openings, operating and damage cases, independent evidence and a qualified assessment under the applicable rules. Questions about waves, currents and dynamic loads need a moving-water model.'],
    ],
    sources: [loading, stability, offshore, intactCode],
  }),
  lesson({
    id: 'flooding-and-compartments', title: 'Trace what changes when water enters',
    summary: 'Recognise two ways of accounting for flooded spaces and know when the intact model ends.',
    prerequisites: ['a-hydrostatic-review', 'reading-stability-curves', 'ballast-and-free-surface'],
    intuition: 'A wet deck can still lie above all open passages to the hull. A low vent can admit water even while most of that deck remains dry.',
    figure: true, figureAfter: 'Know how water enters',
    concepts: [
      ['Know how water enters', '**Downflooding** is water entry through an opening as the opening meets the water. **Progressive flooding** occurs when water spreads from one flooded space into another. A **watertight compartment** is a space bounded so water cannot pass into adjacent spaces through the specified boundaries. Doors, ducts and common vents can change the effective boundary.'],
      ['Choose the accounting for the water', 'In an **added-weight** view, retained water becomes a mass in the ledger. Include its location and free surface where applicable. In a **lost-buoyancy** view, water in free communication with the sea is part of the sea, and the accessible flooded volume stops contributing buoyancy. Use one consistent description for the same water, since combining the two would count its effect twice.'],
      ['Estimate what can fill and where', '**Permeability** is the fraction of a compartment’s volume available to flood. Machinery and other solid contents may occupy some space. Flooding also changes the waterplane, trim, heel and openings that can admit more water. A calculation of volume lost at one pose must be followed by a new equilibrium calculation to predict final draft.'],
    ],
    example: ['Compare two records for one compartment', 'A compartment’s geometric volume is 2.0 m³, all below the starting waterline, and its permeability is 0.75. If it freely connects to the sea and fills, $2.0\\times0.75=1.50$ m³ stops excluding water at that pose. In fresh water the first estimate of buoyant force lost at that pose is $1.50\\times1{,}000\\times9.81=14{,}715$ N, or about 14.7 kN. A separate case with 1.50 m³ trapped aboard adds 1,500 kg at the trapped water’s centre. Those cases require their own equilibrium and opening checks.'],
    practice: [
      ['A 4.0 m³ space below the starting waterline is 60% available to flood. How much buoyant volume does the lost-buoyancy model remove if it freely floods?', 'Calculate $4.0\\times0.60=2.4$ m³ at the starting pose. Geometry and water access are needed to solve the new pose.'],
    ],
    check: ['Which report best describes a vent that first admits water at a smaller angle than the intact model’s first stability zero?', ['The intact model shows the response throughout the event.', 'The vent angle marks a change to the physical case.', 'The initial metacentric height locates the vent angle.'], 1, 'Once water enters, the intact sealed geometry and weight ledger may no longer apply. The vent event and the mathematical stability zero are distinct.'],
    sources: [flooding, stability],
    lab: 'loading', settings: { mode: 'flooding' }, labPrompt: 'Start with the 1.5 m compartment at 95% permeability. Compare intact and flooded draft, then set flooded length to zero. Increase it until the screen reports the deck limit.',
    labModelNote: 'At the default, the model loses 2.1375 m³ of effective buoyant volume at the original 0.50 m draft. Once it settles, the remaining effective waterplane of 13.725 m² must support 9.00 m³, giving about 0.656 m draft.',
  }),
  lesson({
    id: 'offshore-platform-tradeoffs', title: 'Compare ways to steady an offshore platform',
    summary: 'Use waterplane geometry and ballast position to compare civilian research and offshore wind structures.',
    prerequisites: ['a-hydrostatic-review', 'integrate-hull-stations', 'reading-stability-curves'],
    intuition: 'An offshore wind project compares a wide column-supported floater with a tall, deep spar. Both support a heavy structure above the water, with different ways of generating a restoring moment.',
    figure: true, figureAfter: 'Place some of the waterplane farther out',
    concepts: [
      ['Choose a hull shape for the work', 'A sheltered-water research pontoon can offer a large working deck with shallow draft. A research vessel with tapered ends has changing section area along its length and needs a geometry model that represents those ends. Offshore, a **semisubmersible** often uses separated columns connected to underwater buoyant structures. A **spar** is a deep, usually narrow floating body that uses low ballast to help lower its combined centre of gravity.'],
      ['Place some of the waterplane farther out', 'Each column supplies its own area moment. When that area lies a distance from the platform axis, add its area times the squared distance. This is the **parallel axis theorem** for a second moment of area. Moving columns apart can raise the waterplane contribution to initial stability even when the total amount of waterline area stays fixed. A deep spar can instead gain restoring response from mass carried low.'],
      ['Check the decision conditions', 'A wider layout needs space at the berth and clearance for handling. A deeper draft needs enough water below the keel along the assembly and tow route. Rotor forces, mooring stiffness, waves and response over time need additional engineering. Tension-leg concepts rely on attached line forces, so a free-floating hull model omits a major part of their restoring response.'],
    ],
    example: ['A column-spacing screen', 'In a synthetic plan view, two columns each contribute 4 m² of waterplane. Move their centres from 2 m to 3 m on either side of the axis. The added second moment is $2\\times4\\times(3^2-2^2)=40$ m⁴. If displaced volume stays at 100 m³ and both centre heights stay fixed, the metacentric radius and the initial metacentric height ($GM$) rise by $40/100=0.40$ m. Other platform motions and the effect of the layout on buoyant geometry still need review.'],
    practice: [
      ['A toy spar keeps its hull shape and displaced volume constant while fixed ballast is relocated downwards. The combined centre-of-gravity height above the keel (KG) falls by 0.25 m. How would the initial GM respond?', 'Its buoyancy height and metacentric radius stay fixed in this comparison. The 0.25 m reduction in KG raises GM by 0.25 m. This says how its near-upright stiffness responds within the case.'],
    ],
    check: ['At the same draft, volume and centre heights, spreading equal columns farther from the roll axis increases which quantity directly?', ['Total area of the waterplane', 'Transverse waterplane area moment', 'Mass of the displaced water'], 1, 'The same area lies farther away, increasing the contribution that weights area by the square of distance from the axis.'],
    sources: [offshore, geometry, loading],
    lab: 'stability', settings: { initialAngle: 10 }, labPrompt: 'First raise the load on the box at fixed mass, then restore its original height and change hull depth alone. Compare the effects on initial slope and deck contact.',
    labModelNote: 'Use the box to isolate the effects of changing gravity height and geometry. Its dimensions and curves are outside the offshore archetype calculations.',
  }),
  lesson({
    id: 'review-a-loading-change', title: 'Write a reproducible hydrostatic review',
    summary: 'Build a short evidence record that a colleague can reproduce and use to plan the next check.',
    prerequisites: ['flooding-and-compartments', 'offshore-platform-tradeoffs', 'verify-and-validate'],
    intuition: 'The pontoon team moves a package to make room for an instrument winch. The person reviewing the change needs both the new load case and the limits of the calculations.',
    concepts: [
      ['Freeze a before and an after', 'Record mass, mass locations, density, draft reference, free surface and any closure assumed watertight. Give each case a name. Compare upright draft and initial stability first. Then add a finite-angle sample where the waterline meets a different part of the section.'],
      ['Carry checks with the results', 'Include a known-shape result and a residual. Give the sign convention and units on the same page as your arm values. For the instrument, report where its buoyancy equals weight and which way the net force acts on either side. A freely rotating instrument would also need a check of its orientation.'],
      ['Say what would change the decision', 'A static model supports the load comparison while its geometric and force assumptions hold. Name an independent observation, such as a draft reading at a known loading or a measured tilt after a known small mass shift. Record opening geometry and tank status before treating any large-angle result as relevant to the real platform.'],
    ],
    example: ['A concise handoff for the sampling rig', 'Case A is the centred 9,000 kg box in 1,000 kg/m³ fresh water. The 1.20 m deep box has 0.50 m draft and an initial metacentric height (GM) of 0.90 m. In case B move the 600 kg package 1.5 m right. Compare both at a held +30°. The signed arm falls from about 0.425 m to 0.338 m, with the same 9.00 m³ displaced. The upright model predicts a 6.34° list after release. A measured list under a known shift would test that prediction. At 30° the sealed-box deck edge is already wet, so check the actual openings for that condition.'],
    practice: [
      ['An instrument log says “neutral at 3 m”. What minimum information makes that claim testable in the layered model?', 'State that 3 m is midpoint depth, and give the interface depth, density of each layer, outside dimensions, total mass and whether the instrument is untethered or under a known tether load. Identify whether any force or motion was measured and under what uncertainty. The model can then predict net force for a matched case.'],
    ],
    check: ['Which record gives the strongest support for a specific model claim?', ['A positive GM, a geometry sketch and an unlabelled plot', 'A converged plot, a solver tolerance and a model version', 'A matched load case, a numerical check and an independent reading'], 2, 'The final record gives someone enough information to reproduce the computation and test the claimed physical agreement.'],
    sources: [loading, stability, buoyancy],
    lab: 'stability', settings: { initialAngle: 30 }, labPrompt: 'Reproduce the centred and shifted cases at +30°. Record the input, displaced volume residual, signed arm and the deck-contact indicator before starting the capstone.',
  }),
];
