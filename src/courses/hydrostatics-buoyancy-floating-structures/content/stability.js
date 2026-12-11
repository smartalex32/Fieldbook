import { introduction, lesson } from './lesson.js';
import { flooding, geometry, loading, stability } from './sources.js';

export const upright = [
  introduction({
    id: 'why-a-float-returns', title: 'Why a float returns after a small tilt',
    summary: 'Explain how waterline shape and load height affect the first response to a small roll.',
    figure: true,
    concepts: [
      ['Look down at the waterline', 'Imagine a level cut through the hull at the water surface. That horizontal shape is the **waterplane**. Its area tells you how fast the displaced volume grows as the body sinks a little. Its **centre of flotation** is the centroid, or centre of area, of that cut. In first-order analysis a small change of angle at constant displacement tips the waterplane through this point.'],
      ['Look across the hull', 'When a box tips a little, a sliver on one side enters the water while a sliver on the other side leaves it. This shifts the centre of buoyancy toward the deeper side. Area farther from the axis contributes more strongly because the change in immersion is greater there and the change acts farther from the middle.'],
      ['The height of the load matters', 'A higher centre of gravity can undo the restoring effect of the hull. The next lesson measures the initial response with **metacentric height**, a length built from the centre of gravity and the shift in the buoyant line. Follow the centre of buoyancy and the force lines when looking beyond the first few degrees.'],
    ],
    sources: [geometry, loading, stability],
  }),
  lesson({
    id: 'waterplane-and-metacentre', title: 'Calculate initial stability',
    summary: 'Calculate the pontoon’s waterplane moment, metacentric radius and initial stability.',
    prerequisites: ['why-a-float-returns', 'weight-ledger-and-moments'],
    intuition: 'Two pontoons have the same area seen from above. One carries most of that area far from its centreline. Compare the leverage of those two layouts.',
    concepts: [
      ['Area weighted by squared distance', 'A **second moment of area** weights each little patch by the square of its distance from the axis. It measures geometry in m⁴. For a rectangular waterplane of length $L$ and beam $b$ (both in metres), the moment about its fore-and-aft centroidal axis is $I_T=Lb^3/12$. Double the beam at fixed length and that moment grows eightfold. Swap length and beam to find the longitudinal moment $I_L$ about the sideways axis.'],
      ['Build a height from the keel', 'The **initial metacentre**, $M$, is the limiting intersection of the upright buoyant line and the buoyant line at a nearby angle, expressed relative to the hull. The **metacentric radius** $BM$ is the distance from the upright centre of buoyancy $B$ to $M$. It equals $I_T/V$, where displaced volume $V$ is in m³. With heights measured from keel datum $K$, $GM=KB+BM-KG$. Here $GM$ is signed metacentric height and $KB$ and $KG$ are the upright heights of buoyancy and gravity. All four lengths are in metres.'],
      ['Test the upright orientation', 'For a symmetrical load, positive $GM$ gives initial restoring response, and negative $GM$ makes the upright pose initially unstable. At zero $GM$ the first-order term vanishes. Higher-order geometry then decides the response. The sign test assumes a freely floating intact hull, fixed loads, uniform still water and a small disturbance.'],
    ],
    example: ['The 6 m × 3 m freshwater pontoon', '$I_T=6\\times3^3/12=13.50$ m⁴ and $V=9.00$ m³. So $BM=1.50$ m. The submerged rectangle’s centre is half the 0.50 m draft, giving $KB=0.25$ m. With $KG=0.85$ m, $GM=0.25+1.50-0.85=0.90$ m. A small tilt from upright gives a restoring moment.'],
    practice: [
      ['Leave the hull and displacement unchanged and raise the combined centre of gravity to 1.85 m above the keel. Find initial metacentric height and interpret it.', 'The height of the metacentre stays $0.25+1.50=1.75$ m. Therefore $GM=1.75-1.85=-0.10$ m. The centred upright orientation is initially unstable.'],
    ],
    check: ['If waterplane shape and displaced volume stay fixed, how does raising the centre of gravity by 0.20 m change GM?', ['GM falls by 0.20 m.', 'GM is unchanged.', 'GM rises by 0.20 m.'], 0, 'The metacentre stays at the same height in the upright model. A higher G reduces the signed distance from G to M.'],
    sources: [geometry, loading, stability],
    lab: 'loading', settings: { mode: 'metacentre' }, labPrompt: 'Raise the load while keeping it centred. Watch the physical centre of gravity and metacentric height. At the high end of the model, check what happens when the initial response changes sign.',
  }),
  lesson({
    id: 'heel-and-trim', title: 'Predict which side or end sits deeper',
    summary: 'Estimate heel and trim after moving a weight in either horizontal direction.',
    prerequisites: ['waterplane-and-metacentre', 'weight-ledger-and-moments'],
    intuition: 'Moving a sample box to the right changes the sideways angle. Moving it towards the bow changes the difference between the end drafts.',
    concepts: [
      ['Name the direction', '**Heel** is sideways tilt about the vessel’s long axis. A lasting heel caused by an off-centre load is called **list**. **Trim** describes the fore-and-aft attitude, often given by the bow draft minus the stern draft. The bow is the front and the stern is the back. This course takes heel as positive when the right side drops and trim as positive when the bow drops.'],
      ['Find a local balance', 'Near level, the initial metacentre gives a simple right triangle. An offset of the combined centre of gravity produces a list estimate $\\tan\\theta\\approx x_G/GM$. Here $\\theta$ is the heel angle, $x_G$ is the lateral offset in metres and $GM$ is transverse metacentric height in metres. This estimate requires positive $GM$ and an angle small enough for the waterplane behaviour to stay close to upright. Apply the same idea to bow tilt with longitudinal offset and longitudinal metacentric height.'],
      ['Read the drafts at named positions', 'For the symmetric box the centre of flotation is at midlength. The vertical change at an end is approximately half the length times the tangent of the bow-down angle. Add it at the bow and subtract it at the stern. If an end emerges or reaches the top of the box, the level-waterplane approximation has reached a geometric limit. Combined heel and trim can change which point first meets the water.'],
    ],
    example: ['Two moves and two axes', 'The sideways 1.5 m move of the 600 kg load offsets the combined centre of gravity by 0.10 m. The list estimate is $\\tan^{-1}(0.10/0.90)=6.34^\\circ$ right down. A separate move of the same load 2.7 m towards the bow shifts the combined point by 0.18 m. Longitudinal metacentric height is $0.25+54/9-0.85=5.40$ m. The end shift is $3\\times0.18/5.40=0.10$ m, giving 0.60 m at the bow and 0.40 m at the stern.'],
    practice: [
      ['Move the load 1.35 m towards the stern with zero sideways offset. Use the same pontoon to estimate the new end drafts.', 'The combined point moves $600\\times1.35/9{,}000=0.09$ m towards the stern. The end shift has magnitude $3\\times0.09/5.40=0.05$ m. Draft is about 0.45 m at the bow and 0.55 m at the stern.'],
    ],
    check: ['A centred weight moves straight towards the bow on the symmetric box. Which comparison best describes the result near level?', ['The bow draft rises and stern draft falls.', 'The bow and stern drafts both rise.', 'The stern draft rises and bow draft falls.'], 0, 'The new weight moment lowers the bow. Total mass is unchanged, so one end rises as the other sinks around the centre of flotation.'],
    sources: [loading, stability],
    lab: 'loading', settings: { mode: 'trim' }, labPrompt: 'Set Package towards bow to 2.7 m. Compare the end drafts with the mean draft. Then move the sideways control alone and watch the estimate of list. Try a shallower hull with added ballast to see where the end-draft estimate stops.',
  }),
  lesson({
    id: 'ballast-and-free-surface', title: 'Compare fixed ballast with liquid ballast',
    summary: 'Calculate the change in initial stability when ballast can move inside a tank.',
    prerequisites: ['heel-and-trim'],
    intuition: 'One platform carries a solid block low in the hull. A second carries the same mass at the same upright height as a partly filled tank. Compare their response to a small tilt.',
    figure: true, figureAfter: 'Why a partly filled tank matters',
    concepts: [
      ['Ballast changes both balances', '**Ballast** is mass carried to change how a body floats. Adding low ballast can lower the centre of gravity while increasing draft and consuming freeboard. A larger displaced volume can also reduce metacentric radius. Recompute the ledger and geometry before interpreting the change.'],
      ['Why a partly filled tank matters', 'A **free surface** is the top of a liquid that can move as the tank tilts. A **slack tank** is partly filled. At small static angles, its liquid shifts towards the low side and reduces restoring stiffness. This loss is the **free-surface effect**. The correction is $\\delta GM=\\rho_t I_t/m$, where $\\delta GM$ is the amount to subtract from the fixed-load metacentric height ($GM$), in metres, $\\rho_t$ is tank-liquid density in kg/m³, $I_t$ is the free surface’s second moment of area in m⁴ about its own centroidal axis, and $m$ is the whole vessel mass in kg. Sum the correction for independent tanks. A truly empty or completely filled, rigid tank has no movable free surface.'],
      ['Split the width', 'With a sealed divider along the middle of a rectangular tank, two independent free surfaces each have half the width. Two times one-eighth of the original moment gives one-quarter of the original correction across the beam. The same divider does not shorten either tank along the hull. This model is local to small angles and steady liquid level, before the surface meets the tank top or bottom.'],
    ],
    example: ['A controlled ballast comparison', 'Add 1,000 kg with upright centre 0.15 m above the keel. The fixed-load model gives a draft of 0.556 m, a centre-of-gravity height ($KG$) of 0.780 m above the keel and a metacentric height of 0.848 m. A 2 m × 2 m fresh water surface has $I_t=2\\times2^3/12=1.333$ m⁴, so subtract $1{,}000\\times1.333/10{,}000=0.133$ m to get 0.714 m. With the split tank the correction is 0.033 m, giving 0.814 m. The three cases displace the same mass.'],
    practice: [
      ['A 12,000 kg boat carries a slack rectangular tank 3 m long and 2 m wide containing 1,000 kg/m³ water. Its fixed-load GM is 0.40 m. Find the corrected initial GM.', 'The free surface has $I_t=3\\times2^3/12=2.00$ m⁴. The correction is $1{,}000\\times2/12{,}000=0.167$ m. The corrected metacentric height is about 0.233 m.'],
    ],
    check: ['In the toy tank, a watertight longitudinal divider creates two independent half-width surfaces. How does the transverse free-surface correction change?', ['It falls to one-quarter.', 'It falls to one-half.', 'It stays the same.'], 0, 'The correction weights tank width cubed. Each half contributes one-eighth, for one-quarter in total.'],
    sources: [loading, flooding],
    lab: 'loading', settings: { mode: 'ballast', initialBallast: 1000 }, labPrompt: 'At 1,000 kg ballast, toggle between fixed, slack and split. Compare the actual centre of gravity, corrected metacentric height and draft.',
    labModelNote: 'This correction measures initial static stiffness. Sloshing, pocketing and shifting liquid at large heel require a separate model.',
  }),
];

export const finiteHeel = [
  introduction({
    id: 'beyond-the-first-degree', title: 'Beyond the first degree',
    summary: 'Explain why two pontoons with the same initial metacentric height can have different behaviour at larger angles.',
    figure: true,
    concepts: [
      ['Same starting cut, different tops', 'Imagine two rectangular pontoons carrying the same mass at the same height. Their upright drafts and waterplanes match, but one has a lower deck edge. As the boats roll, the deck of the lower one touches the water first. Their underwater shapes then respond differently.'],
      ['Use two views of the same hull', 'A **body frame** uses axes fixed to the hull. A **world frame** keeps the waterline horizontal and gravity vertical. A point attached to the hull rotates in the world frame. The force arrows keep pointing up and down in that frame. The **righting arm** is the sideways distance between the two vertical force lines, with a sign for the turning direction. Angles in readouts use degrees. The local slope of this distance uses radians, with a half turn equal to π radians.'],
      ['Balance volume at every angle', 'Imagine holding the model box at a selected angle while letting it rise or sink. Move a trial waterline up if the wet volume is too small and down if it is too large. A **bracket** is the interval between a waterline that is too low and one that is too high. Repeatedly halving this interval brings the waterline close to the required volume.'],
    ],
    sources: [geometry, stability],
  }),
  lesson({
    id: 'submerged-section-geometry', title: 'Find the wet shape at an imposed heel',
    summary: 'Clip a rotated cross section, solve the waterline and locate the centre of buoyancy.',
    prerequisites: ['beyond-the-first-degree', 'archimedes-and-draft'],
    relevance: 'Optional refresher. [Decide inside, boundary or outside](#course/computational-geometry/polygon-containment) gives a broader geometry treatment.',
    intuition: 'At 25°, the wet part of a rolled box can include a triangular slice and a dry bottom corner. Treat the silhouette as a polygon and cut it along the waterline.',
    minutes: 16,
    concepts: [
      ['Rotate the box in a vertical slice', 'A **cross section** is a slice through the hull. We use the same rectangular slice all along the pontoon. Write its four corners as pairs of coordinates in metres. A positive heel lowers the right-hand edge. At that angle, rotate each corner and the centre of gravity into world coordinates. The free surface is a horizontal line in those coordinates.'],
      ['Keep the wet points', '**Clipping** means keeping the part of the polygon below the line. Walk the hull edges in order. Keep each corner on or below the line, and add the intersection where an edge crosses it. The resulting closed outline is the wet section. Its area can be found by adding signed triangle areas around the perimeter. Its centroid is the area-weighted centre of those triangles. A degenerate polygon of zero area has no centroid for this calculation.'],
      ['Solve one variable at a time', 'For a prism, volume is the wet area times length. Raise the trial line when the wet area is smaller than the target and lower it when it is larger. Forty halvings make this line precise for a metre-scale box. Multiply the area by length and subtract the target volume to get the **volume residual**. A small residual confirms force balance under the model assumptions. An external hold can still be required to maintain the imposed angle.'],
    ],
    example: ['Check the upright and quarter-turn limits', 'The target area is $9.00\\,\\mathrm{m^3}/6.00\\,\\mathrm{m}=1.50$ m². Upright, the wet rectangle is 3 m wide and 0.50 m high. At a rightward 90° turn, the 1.20 m hull depth becomes the horizontal width. The wet rectangle has vertical thickness $1.50/1.20=1.25$ m. Its horizontal centroid is midway across that 1.20 m width, at 0.60 m from the rotated keel-origin line. Those cases check the clipping without using the solver.'],
    practice: [
      ['For a 0.75 m deep sealed box with the same target area, find the wet strip thickness at 90° and its horizontal centroid from the rotated keel-origin line.', 'Divide 1.50 m² by the new horizontal width of 0.75 m to get a 2.00 m wet thickness. It fits within the 3 m rotated height. The centroid lies halfway across the 0.75 m width, at 0.375 m.'],
    ],
    check: ['At a fixed angle, the trial line encloses 1.2 m² and the target is 1.5 m². Which change moves towards the volume balance?', ['Lower the waterline in the section.', 'Hold the line and raise the centre of gravity.', 'Raise the waterline in the section.'], 2, 'More of the section lies below a higher line, so the wet area increases. The centre of gravity does not set the required volume.'],
    sources: [geometry, stability],
    lab: 'stability', settings: { initialAngle: 25 }, labPrompt: 'Compare the wet outline at 0°, 25° and 90°. Check area and volume residual in the table across the three angles.',
  }),
  lesson({
    id: 'righting-arms-and-moments', title: 'Read the lever arm between the two forces',
    summary: 'Find a signed righting arm and turn it into a righting moment.',
    prerequisites: ['submerged-section-geometry', 'waterplane-and-metacentre'],
    intuition: 'At the same angle, the research platform rights itself less strongly after a weight moves towards the lower side.',
    concepts: [
      ['Measure across the force lines', 'At a held angle, the vertical force balance gives equal buoyancy and weight. The **righting arm**, $GZ$, is the signed horizontal separation of their lines of action. Use world coordinates and compute $GZ=x_B-x_G$, where the horizontal coordinates $x_B$ and $x_G$ and the resulting arm are in metres. For right-side-down heel, a positive value gives a restoring moment. For left-side-down heel a negative value restores.'],
      ['Multiply by weight', 'The signed **righting moment** is $M_R=W\\,GZ$, where $W$ is weight in newtons and $M_R$ is in newton metres. Here positive moment tends to lift the right side. At a held angle the external moment that holds the body is equal in size and opposite in sign. With a centred load, the first-order estimate is $GZ\\approx GM\\theta$, where $GM$ is the initial metacentric height in metres and $\\theta$ is the held heel in radians. The lab uses $GM\\sin\\theta-x_{G,0}\\cos\\theta$ as its initial guide. It uses the sine of heel for the centred estimate and subtracts the horizontal shift of the gravity line. Here $x_{G,0}$ is the upright sideways offset of the combined centre of gravity in metres. Read the guide close to upright. Use the sealed-hull solution for comparisons at larger angles.'],
      ['Move G without moving the hull', 'If a load move shifts the combined centre of gravity sideways by $d$ metres, the new force line in the world frame shifts horizontally by $d\\cos\\theta$. At a given angle and fixed displacement, the wet outline is unchanged. A rightward move therefore subtracts $d\\cos\\theta$ from the arm. A rise of $v$ metres instead subtracts $v\\sin\\theta$.'],
    ],
    example: ['A moved load at 30°', 'The sealed baseline box at 30° has a numerical arm of about 0.4249 m. The moment is $88{,}290\\times0.4249\\approx37{,}514$ N·m, or 37.5 kN·m. Move the combined gravity point 0.10 m to the right. The arm falls by $0.10\\times\\cos30^\\circ=0.0866$ m to about 0.3383 m. The moment falls to about 29.9 kN·m.'],
    practice: [
      ['At +30° the model gives a signed arm of −0.10 m at a weight of 88.29 kN. Find and interpret the moment.', 'Multiply $88.29\\times(-0.10)=-8.83$ kN·m. At a right-down angle the negative sign means the moment tips the right side further down.'],
    ],
    check: ['With fixed total mass, what does a rightward load move do to the righting arm of the pontoon held at +30°?', ['It increases the arm by the whole gravity shift.', 'It reduces the arm by the projected gravity shift.', 'It leaves the arm unchanged at fixed displacement.'], 1, 'The buoyancy point stays put at the imposed angle, while the weight line moves right by the horizontal projection of the gravity shift.'],
    sources: [loading, stability],
    lab: 'stability', settings: { initialAngle: 30 }, labPrompt: 'At +30°, move the package to 1.5 m right. Compare wet area, signed arm and righting moment.',
  }),
  lesson({
    id: 'reading-stability-curves', title: 'Read the full righting-arm curve',
    summary: 'Compare slope, peak and loss of restoring response with the model’s watertight limits.',
    prerequisites: ['righting-arms-and-moments'],
    intuition: 'Two designs both pass an initial stiffness screen. An equipment team needs to know whether that tells them how either design behaves at 40°.',
    concepts: [
      ['Start with the slope', 'A **stability curve** plots the signed righting arm ($GZ$) at successive held heel angles and fixed displacement. In the centred case the curve begins at zero. Its initial slope per radian is the initial metacentric height ($GM$), in metres. Offset loads can move the zero away from upright. Near a zero, a rising curve gives a restoring response to a small disturbance; a falling curve gives a response that drives the disturbance farther.'],
      ['Read the rest of the curve', 'Record the peak and its angle, and bracket any later zero between samples with opposite signs. The **range of positive stability** on the positive-heel side is the angle interval over which the intact model gives restoring arms. The area under a righting moment curve against angle in radians gives the quasi-static work to heel through that interval. Waves, gusts and water entry change the physical problem.'],
      ['Treat the openings as part of the case', 'A line on the plot marks when a deck edge first reaches still water. **Downflooding** begins when water can enter through a submerged opening. Its angle depends on the location and closure of the openings. A sealed box can still have a calculable arm after deck wetting, so keep the ideal curve and the wetting marker visible. A positive initial $GM$ does not give the peak, any later zero or an opening’s immersion angle.'],
    ],
    example: ['The 1.20 m and 0.75 m boxes', 'Both have initial $GM=0.90$ m when centred. Deck contact is about 25.64° for the deeper box and 9.46° for the shallower one. At 40° their sealed arms are about 0.384 m and 0.047 m. The deeper box has a later zero between 70° and 75°. The shallower one crosses between 40° and 50°. These are comparisons of the model boxes with fixed mass and no ingress.'],
    practice: [
      ['A model has \\(GZ = 0.06\\,\\mathrm{m}\\) at 45° and −0.04 m at 50°. A vent would admit water at 37°. How should you report the two findings?', 'The sealed curve changes sign between 45° and 50°, while the vent creates a distinct model boundary at 37°. A model that allows water entry is needed for the real righting response beyond that vent limit.'],
    ],
    check: ['Two intact models have the same positive GM and the same weight. What comparison follows?', ['Their initial restoring slopes match.', 'Their peak righting arms match.', 'Their first downflooding angles match.'], 0, 'GM determines the initial righting-arm slope for the centred case. The shape of the curve and the opening limits also depend on the hull and deck geometry.'],
    sources: [stability, flooding],
    lab: 'stability', settings: { initialAngle: 40 }, labPrompt: 'At 40°, compare the 0.75 m and 1.20 m hull depths. Record the initial metacentric height, both deck-contact angles and both arms. Inspect the curve table for later sign changes.',
  }),
];
