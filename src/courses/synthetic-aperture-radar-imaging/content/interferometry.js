import { concept, lesson, practice, reading, s, scored, tutorial, worked } from './lesson.js';

const math = String.raw;
const phase = tutorial('phase');
const timeSeries = tutorial('advanced');

export const interferometry = [
  reading({
    id: 'two-looks-at-the-same-ground',
    title: 'Two looks at the same ground',
    summary: 'Compare wave phase between passes and recognise the other effects that change it.',
    outcome: 'Explain how paired complex images can reveal small changes in the radar path.',
    intuition: 'An engineer wants to know whether ground near a bridge moved by a centimetre between satellite passes. A brightness comparison may show no visible change.',
    figureAfter: 'Compare wave angles at matching locations',
    conceptFigures: {
      'A change can have more than one cause': 'four-causes',
    },
    concepts: [
      concept('Compare wave angles at matching locations', 'Interferometric synthetic aperture radar (InSAR) compares complex images. Line up the two measurements of a patch, then subtract their phase angles.\n\nMultiplying one complex value by the conjugate of the other performs this subtraction. If the same reflectors return energy both times, much of their shared phase cancels.'),
      concept('A change can have more than one cause', 'The observations can show repeating colour bands called fringes. Each full band is a wave-phase cycle.\n\nA different satellite position, ground height, motion or a change in air moisture can all shift the measured phase. A useful comparison models the known geometry and states which effects remain.'),
    ],
    sources: [phase, s.insar, s.usgs],
  }),
  lesson({
    id: 'interferogram-phase-and-wrapping',
    title: 'Interferogram phase and wrapping',
    summary: 'Form a phase difference, set a reference and use a signed fringe-to-distance conversion.',
    outcome: 'Predict wrapped phase and infer what one fringe says about relative range change.',
    intuition: 'A colour band repeats across a subsidence bowl. The repeated colour represents the same angle but can occur at a very different displacement.',
    prerequisites: ['two-looks-at-the-same-ground', 'complex-pixels-amplitude-phase'],
    figureAfter: 'A wrapped angle repeats every turn',
    conceptFigures: {
      'Fix the image order and conversion together': 'subtract-images',
      'Reference the comparison in space as well as time': 'moving-zero',
    },
    concepts: [
      concept('Fix the image order and conversion together', math`Let $s_1$ and $s_2$ be the earlier and later complex values on the same slant-range grid. The interferogram $s_1s_2^*$ multiplies the earlier sample by the conjugate of the later one.

With received path phase $-4\pi R/\lambda$, the result has path phase $4\pi(R_2-R_1)/\lambda$. Here $R_1$ and $R_2$ are the earlier and later slant ranges and $\lambda$ is wavelength, all in metres.

After removing geometric terms and referencing to stable ground, $\Delta\phi=-4\pi d_{\mathrm{LOS}}/\lambda$ for motion alone. The motion phase $\Delta\phi$ is in radians and line-of-sight displacement $d_{\mathrm{LOS}}$ is in metres, positive toward the radar.

Reversing the product order reverses the phase sign.`),
      concept('Reference the comparison in space as well as time', 'The phase includes flat-Earth geometry, relief, motion, atmospheric delay and noise. An unwrapped phase map also needs a reference location.\n\nSubtract the phase of a stable, coherent point from each pixel in its connected region. The result is relative to that location and the earlier acquisition.\n\nChoosing a moving reference offsets every inferred displacement in the region. The example from HyP3, the online processing service of the Alaska Satellite Facility (ASF), uses positive displacement toward the radar and a negative factor to convert unwrapped phase.'),
      concept('A wrapped angle repeats every turn', math`Wrapping stores an angle in one cycle, here $(-\pi,\pi]$ radians. The endpoints stand for the same direction.

One full cycle, or fringe, corresponds to $\lambda/2$ of line-of-sight displacement if the phase is due to motion alone. An unknown whole turn makes any single wrapped pixel ambiguous.

Continuous fringes can reveal spatial change when the scene stays coherent.`),
    ],
    example: worked('A centimetre of increased range', 'A point moves 0.010 m away from the radar relative to a stable reference. Its line-of-sight displacement is −0.010 m. At a wavelength of 0.05547 m, the phase is −4π × (−0.010) ÷ 0.05547 = +2.27 radians, already inside the wrapped interval. At 0.02773 m away, the phase increases by roughly +2π and wraps to the original colour.'),
    lab: 'interferogram',
    labPrompt: 'Compare C-band and L-band for the same motion. Then move the reference from the edge to the centre. The phase there becomes zero, while the differences between places stay the same.',
    questions: [practice('At 0.24 m wavelength a reliable unwrapped phase difference is +π radians after digital elevation model (DEM) and geometry correction. What displacement does the motion-only assumption give?', 'Use −λΔφ/(4π) with λ = 0.24 m and Δφ = +π. The result is −0.060 m, or 6 cm away from the radar relative to the reference.')],
    sources: [phase, s.insar, s.mission, s.nisarHandbook],
  }),
  lesson({
    id: 'coherence-and-decorrelation',
    title: 'Coherence and decorrelation',
    summary: 'Measure phase consistency in a window and recognise when a coherence estimate is misleading.',
    outcome: 'Interpret coherence with the window size, decorrelation sources and expected phase scatter.',
    intuition: 'A bright plantation is easy to see in each image. Its interferogram still looks random because branches have moved between visits.',
    prerequisites: ['interferogram-phase-and-wrapping', 'speckle-statistics'],
    figureAfter: 'Average agreement in a neighbourhood',
    conceptFigures: {
      'Ask how the observations lost agreement': 'lost-agreement',
      'Use enough independent looks': 'coherence-bias',
    },
    concepts: [
      concept('Average agreement in a neighbourhood', math`Coherence describes how consistently the paired complex observations relate to one another.

Estimate its magnitude as $\hat\gamma=|\sum_j s_{1,j}s_{2,j}^*|/\sqrt{(\sum_j|s_{1,j}|^2)(\sum_j|s_{2,j}|^2)}$. Here $j$ indexes paired samples in a window, $s_{1,j}$ and $s_{2,j}$ are their complex amplitudes and $\hat\gamma$ is a unitless number in [0, 1].

This assumes a locally consistent phase. A strong phase gradient inside the window can reduce the estimate unless accounted for.`),
      concept('Ask how the observations lost agreement', 'Temporal decorrelation means scatterers changed between visits.\n\nDifferent viewing positions can observe different parts of the spectrum and create geometric decorrelation. Volume scattering, such as from a canopy, mixes heights that respond differently to viewing angle.\n\nLow signal relative to thermal noise and poor image alignment also reduce agreement. Low coherence alone cannot identify the cause.'),
      concept('Use enough independent looks', math`One nonzero sample always gives estimated magnitude one, even when the population coherence is zero. Small windows can bias the estimate upward.

For enough independent looks and appreciable coherence, repeat-sample phase scatter is approximately $\sigma_\phi\approx\sqrt{1-\gamma^2}/(\gamma\sqrt{2L})$. Here $\sigma_\phi$ is in radians, $\gamma$ is population coherence magnitude and $L$ is the independent look count.

The approximation becomes unreliable at very low coherence or a few looks. Use the observed phase spread and mask unreliable areas.`),
    ],
    example: worked('Read a coherence value with its window', 'At true coherence 0.80 and 16 independent looks, √(1 − 0.80²) = 0.60. Divide by 0.80 × √32 to get 0.1326 radians, or 7.60°. On the Sentinel-1 C-band path scale, multiplying by 0.05547 ÷ (4π) gives about 0.59 mm of random relative line-of-sight scatter under this model. This omits atmospheric, orbit and elevation errors.'),
    lab: 'coherence',
    labPrompt: 'Set the true coherence to 0.2 and compare 1 pair with 16. With one pair every window reports a coherence of 1. Watch the phase errors gather as pairs are added.',
    questions: [practice('A change map reports near-one coherence everywhere from single nonzero sample pairs. What should you change?', 'Use a window with enough approximately independent, aligned complex pairs and inspect phase gradients in that window. One pair gives magnitude one by construction, even for independently changing scatterers.')],
    sources: [phase, s.insar],
  }),
  lesson({
    id: 'baselines-and-topography',
    title: 'Baselines, height of ambiguity and DEMs',
    summary: 'Predict how separation between passes converts relief and elevation error into phase.',
    outcome: 'Calculate the height per fringe and explain the limits of long baselines.',
    intuition: 'Two stationary hills show different phase because the second orbit follows a slightly different path. That extra view can measure height or distort a motion estimate.',
    prerequisites: ['coherence-and-decorrelation'],
    figureAfter: 'Separate spatial and temporal baselines',
    conceptFigures: {
      'Convert relief to cycles under a local model': 'height-fringes',
      'Decide whether to measure relief or remove it': 'dem-residual',
    },
    concepts: [
      concept('Separate spatial and temporal baselines', math`The time between acquisitions is the temporal baseline. The perpendicular baseline $B_\perp$ is the component of the separation across the radar line of sight in the imaging plane, in metres.

A larger magnitude gives more height sensitivity. It also shifts the part of the scene’s spatial spectrum observed by the radar.

At the critical baseline the spectra can cease to overlap, so reliable phase comparison fails. The limit depends on geometry, bandwidth and terrain.`),
      concept('Convert relief to cycles under a local model', math`For small baseline and locally constant geometry, the height change giving one cycle is $h_a=\lambda R\sin\theta_i/(2|B_\perp|)$. Height of ambiguity $h_a$, wavelength $\lambda$, slant range $R$ and perpendicular baseline $B_\perp$ are in metres. The incidence angle $\theta_i$ is measured from the local reference vertical.

With zero perpendicular baseline this model has no topographic sensitivity and no finite height of ambiguity. Baseline orientation sets the sign of a height-induced phase change.`),
      concept('Decide whether to measure relief or remove it', 'A digital elevation model (DEM) gives height values used to predict and remove topographic phase in differential interferometry.\n\nHeight left out by the model produces residual phase that scales with perpendicular baseline.\n\nTwo antennas observing together on a single pass can measure topography with little temporal decorrelation. Repeat-pass height estimates need attention to ground motion and atmosphere.'),
    ],
    example: worked('Translate a height error to residual phase', 'Use 0.05547 m wavelength, 800,000 m slant range, 35° incidence and a 150 m perpendicular baseline. The height of ambiguity is 84.84 m. A 10 m elevation error changes phase by 10 ÷ 84.84 = 0.118 turns, about 0.74 radians. Interpreting that as motion would introduce about 3.27 mm of line-of-sight error in this geometry.'),
    lab: 'interferogram',
    labOptions: { initialMotion: 0, initialBaseline: 150, initialHeightError: 10 },
    labPrompt: 'The ground has not moved, yet some phase remains. Reduce the baseline to zero and watch it disappear. Then make the baseline negative and compare the sign.',
    questions: [practice('If the 150 m baseline grows to 300 m with everything else fixed, what height change gives one fringe, and what else should you examine?', 'Halve 84.84 m to get 42.42 m per fringe. The larger baseline increases sensitivity to both real topography and elevation errors. Inspect shared spectrum and coherence before trusting the inferred phase.')],
    knowledgeCheck: { id: 'baseline-check', title: 'Check topographic sensitivity', questions: [
      scored('zero', 'baselines-and-topography', 'What does a zero perpendicular baseline remove from the ideal differential phase model?', ['Sensitivity to viewing time', 'Sensitivity to elevation error', 'Sensitivity to line-of-sight motion'], 1, 'With no perpendicular separation, the pair has no geometric height sensitivity in this model. Motion and atmospheric changes can still shift phase.'),
    ] },
    sources: [phase, s.insar],
  }),
];

export const motion = [
  reading({
    id: 'from-phase-to-motion',
    title: 'From phase to ground motion',
    summary: 'Interpret a displacement as one component of movement relative to a reference.',
    outcome: 'Explain why a single radar view gives relative motion along a line.',
    intuition: 'A town near a pumping field moves downward. The radar looks from the side, so its path length responds to some of that downward movement.',
    figureAfter: 'The radar sees a projection',
    conceptFigures: {
      'Remove the predicted terrain signal': 'remove-terrain',
      'Choose a stable reference': 'moving-reference',
    },
    concepts: [
      concept('Remove the predicted terrain signal', 'Differential interferometric synthetic aperture radar (InSAR) removes predicted phase from the viewing geometry and terrain before interpreting what remains.\n\nAtmospheric delay, noise and imperfect corrections can still resemble motion.'),
      concept('The radar sees a projection', 'Line-of-sight motion is how far the surface moves along the direction from the ground to the sensor. Motion toward the sensor makes range shorter. Motion across that line has no first-order effect.\n\nA dot product multiplies the motion in each direction by the part of the viewing direction along that axis and adds the results.'),
      concept('Choose a stable reference', 'Phase becomes displacement relative to a selected point or area and the earlier date. A stable coherent area gives the difference a usable zero.\n\nIf the reference itself moves, nearby estimates shift by its motion. Levelled benchmarks or independent positioning can help check it.'),
    ],
    sources: [phase, s.insar, s.usgs],
  }),
  lesson({
    id: 'unwrapping-and-line-of-sight',
    title: 'Unwrapping and line-of-sight projection',
    summary: 'Recover continuous phase where possible and project east, north and vertical motion into the observed direction.',
    outcome: 'Convert referenced unwrapped phase to a signed displacement and state what a single view leaves unknown.',
    intuition: 'A displacement map shows −8 mm near a town. The report calls it subsidence, even though the same change could have come from horizontal motion.',
    prerequisites: ['from-phase-to-motion', 'interferogram-phase-and-wrapping'],
    figureAfter: 'Recover whole turns using connected evidence',
    conceptFigures: {
      'Project in a declared coordinate frame': 'heading-from-above',
      'Use more than one view when the question requires it': 'two-views-cross',
    },
    concepts: [
      concept('Recover whole turns using connected evidence', 'Phase unwrapping adds multiples of 2π to wrapped angles to make a consistent surface. Nearby coherent observations allow a path of phase differences to be followed.\n\nLarge steps, water and low-coherence gaps can break that path. Treat separate connected regions as having their own unknown offset until an independent tie is available.\n\nSubtract a selected reference phase inside the same connected region.'),
      concept('Project in a declared coordinate frame', math`Use a local east, north and up frame. For a right-looking radar with heading $\psi$ clockwise from north and incidence $\theta_i$ from vertical, $d_{\mathrm{LOS}}=-d_E\sin\theta_i\cos\psi+d_N\sin\theta_i\sin\psi+d_U\cos\theta_i$. Here $d_E$, $d_N$, $d_U$ and $d_{\mathrm{LOS}}$ are displacements in the same units, positive east, north, up and toward the sensor respectively.

Each factor is a direction cosine, the share of motion along that axis that the radar sees. Multiply and add. A due-north pass looks east, so moving east moves away from that sensor.`),
      concept('Use more than one view when the question requires it', 'An ascending and descending pair of views gives two equations for three motion components. Near-polar tracks have limited north–south sensitivity.\n\nWith independent evidence that north motion is negligible, two clearly different views can estimate east and vertical motion.\n\nA vertical-only interpretation divides the observed line-of-sight displacement by the cosine of incidence. A product labelled vertical may use a different projection, so check the vendor’s formula before comparison.'),
    ],
    example: worked('Project 10 mm of subsidence', 'Take zero east and north motion, −10 mm up and incidence 39°. Multiply −10 mm by cos 39° to get −7.77 mm, away from the radar. At 5.55 cm wavelength this gives positive motion phase about +1.76 rad before wrapping. An eastward motion on a due-north pass can give the same line-of-sight change.'),
    lab: 'deformation',
    labPrompt: 'Start with 10 mm of sinking. Add motion to the east and compare the ascending and descending passes. Then add motion to the north and see how little it adds.',
    questions: [practice('For a right-looking, due-north pass at 30° incidence, what line-of-sight displacement comes from +12 mm east and +4 mm up, relative to a stable reference?', 'The east contribution is −12 × sin 30° = −6 mm. Up contributes +4 × cos 30° = +3.46 mm. The sum is −2.54 mm, away from the radar. The horizontal and vertical effects partially cancel.')],
    sources: [phase, s.insar, s.usgs],
  }),
  lesson({
    id: 'repeat-pass-and-atmosphere',
    title: 'Repeat-pass errors: atmosphere, orbits and DEMs',
    summary: 'Use the shape, timing and baseline dependence of phase to test competing explanations.',
    outcome: 'Identify plausible error sources in a repeat-pass interferogram and plan discriminating checks.',
    intuition: 'An interferogram shows a broad bowl after humid weather. The colour pattern resembles subsidence, but the air can produce a similar change in travel time.',
    prerequisites: ['unwrapping-and-line-of-sight', 'baselines-and-topography'],
    figureAfter: 'Air changes the propagation delay',
    conceptFigures: {
      'Use both time and spatial sampling': 'missed-between',
    },
    lab: 'atmosphere',
    labPrompt: 'Start with one pair. The sinking ground makes a rise at the centre, and the weather hides it. Raise the number of averaged pairs, then add an orbit ramp and see which error the average does not remove.',
    concepts: [
      concept('Air changes the propagation delay', 'Water vapour in the lower atmosphere can delay the signal. A stratified delay comes from air in layers and often varies with elevation. Turbulent changes can make irregular patches.\n\nAt longer wavelengths, the ionosphere can add a dispersive phase pattern, which means that its size depends on the radio frequency. Compare weather and elevation and repeat the observation with other dates.'),
      concept('Geometry errors have spatial signatures', 'An orbit error can leave a long phase ramp. Removing a ramp blindly can also remove broad deformation.\n\nA digital elevation model (DEM) error creates phase correlated with perpendicular baseline and terrain. Use accurate orbits and inspect pairs with different baselines before correcting anything.'),
      concept('Use both time and spatial sampling', 'A single pair gives net change between two dates. It misses an event that reverses within that interval.\n\nLarge changes between neighbouring coherent pixels can exceed half a fringe and make local unwrapping ambiguous.\n\nStacking several independent, consistently referenced pairs can suppress parts of the random delay. Persistent bias or seasonally repeated conditions can survive the average.'),
    ],
    example: worked('Compare two baseline signs', 'In a geometry with 84.84 m of height per fringe, an elevation error of 10 m gives about 0.74 radians. Reverse the signed baseline while keeping the other inputs and the modeled height contribution reverses. If a phase feature follows signed baseline across many pairs, examine the elevation model before claiming motion. Pairs also span different times, so baseline dependence alone is a diagnostic.'),
    questions: [practice('Two radar dates are 12 days apart. What can they establish about a bank that moves and returns to its original position between acquisitions?', 'They can measure any remaining change in the radar direction at the two sensing times if the surface stays coherent. The pair leaves the excursion between the dates unobserved. A faster or independent sensor is needed to observe it.')],
    sources: [phase, s.insar, s.mission],
  }),
  lesson({
    id: 'persistent-scatterers-and-time-series',
    title: 'Persistent scatterers and time series',
    summary: 'Combine many interferograms and fit a rate with a check for seasonal effects and unwrapping errors.',
    outcome: 'Describe how a connected pair network supports a referenced time series and interpret a fitted rate.',
    intuition: 'A site looks stable in one pair and subsiding in another. You need a record across seasons before reporting a rate.',
    prerequisites: ['repeat-pass-and-atmosphere', 'coherence-and-decorrelation'],
    figureAfter: 'Build a network of compatible comparisons',
    conceptFigures: {
      'Fit slope and season on a declared scale': 'line-and-season',
      'Inspect the residuals and validate against independent evidence': 'cycle-step',
    },
    concepts: [
      concept('Build a network of compatible comparisons', 'Persistent scatterers are features with a consistent complex return over many dates, often buildings or exposed rock.\n\nDistributed scatterers are similar patches whose combined statistics can support a phase estimate.\n\nSmall-baseline methods join dates using pairs close in time and orbit position to retain agreement.\n\nEach pair contributes a difference between two dates. A connected network lets you relate the dates to a common reference. Disconnected date groups need separate references.'),
      concept('Fit slope and season on a declared scale', math`A simple model is $d(t)=a+vt+b\sin(2\pi t)+c_s\cos(2\pi t)+\epsilon(t)$, with time measured numerically in years and one cycle per year. Here $d(t)$ is referenced line-of-sight displacement, $a$, $b$, $c_s$ and residual $\epsilon(t)$ are in millimetres and $v$ is in millimetres per year.

Least squares chooses coefficients to minimise the sum of squared residuals. Several seasons and enough coherent acquisitions help separate an annual cycle from a trend.`),
      concept('Inspect the residuals and validate against independent evidence', 'A missed cycle can shift all later dates by half a wavelength.\n\nAtmosphere often groups errors across nearby sites and dates. Inspect the residuals, pair network and repetition of rates across different windows.\n\nCompare with a Global Navigation Satellite System (GNSS) series projected into the same look direction and referenced to the same date (epoch) or rate convention.\n\nThe European Ground Motion Service (EGMS) offers regional context, with its own reference and product conventions.'),
    ],
    example: worked('Fit a short illustrative trend', 'For annual times 0, 1 and 2 with positions −1, −6 and −9 mm, the endpoint slope is (−9 + 1) ÷ 2 = −4 mm/year. The least-squares line has this same slope because dates are symmetric around year 1. Its intercept is mean displacement (−16/3 mm) minus slope times mean time, giving −1.33 mm. The middle residual is −0.67 mm. These dates alone cannot estimate an annual cycle.'),
    lab: 'series',
    labPrompt: 'Fit a line, then turn on the yearly cycle and compare what is left over. Add one lost turn and find the step. See how it changes the fitted rate.',
    questions: [practice('One year of estimates shows a downward slope and ends at a different point in the growing season. What evidence would strengthen a long-term rate claim?', 'Use several years, examine seasonal terms and residuals, and compare overlapping windows or independent positioning in the same look direction. Check that the pair network and reference stay stable.')],
    knowledgeCheck: { id: 'time-series-check', title: 'Check time-series evidence', questions: [
      scored('network', 'persistent-scatterers-and-time-series', 'Two date groups have no usable pair that connects them. What can their phase differences determine?', ['One continuous series with a shared zero by default', 'A within-group series with a separate unknown offset', 'Absolute vertical positions for both groups'], 1, 'Pair differences constrain relative values only inside each connected group. A separate tie is needed across the gap.'),
    ] },
    sources: [s.insar, timeSeries, s.egms],
  }),
];
