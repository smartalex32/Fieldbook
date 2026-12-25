import { concept, lesson, practice, reading, s, scored, tutorial, worked } from './lesson.js';

const math = String.raw;
const formation = tutorial('formation');
const polarimetry = tutorial('polarimetry');

export const backscatter = [
  reading({
    id: 'what-controls-backscatter',
    title: 'What controls backscatter?',
    summary: 'Explain why a calm lake, a rough field and a town can have different radar brightness.',
    outcome: 'Recognise the surface and viewing conditions that change the echo.',
    intuition: 'A calm lake appears dark while buildings along its shore appear bright. After wind picks up, parts of the lake brighten.',
    figureAfter: 'A mirror can look dark',
    conceptFigures: {
      'Material, structure and view all matter': 'wall-and-canopy',
    },
    concepts: [
      concept('A mirror can look dark', 'Backscatter is the part of the scattered radio wave that returns toward the sensor. A calm lake sends most energy in a single direction, like a mirror. A side-looking radar sits outside that reflected direction.\n\nRipples send some energy back, and a rougher patch can look brighter.'),
      concept('Material, structure and view all matter', 'Water in soil changes its dielectric properties, which describe how the material interacts with an electric field. That can strengthen the return.\n\nA wall beside flat ground can reflect the same pulse twice and send it back. Leaves and branches scatter within a volume and can change the wave’s direction of polarisation.\n\nChanging wavelength or viewing angle changes the size and orientation of features to which the radar responds.'),
    ],
    sources: [s.handbook, s.nasa],
  }),
  lesson({
    id: 'roughness-dielectric-and-wavelength',
    title: 'Roughness, moisture and wavelength',
    summary: 'Compare surface height variation with wavelength and explain why brightness can be ambiguous.',
    outcome: 'Use an approximate roughness criterion and select a band for an Earth observation question.',
    intuition: 'Tracks across a field are bright in a short-wavelength image and muted in a longer-wavelength image. The same tracks appear bigger relative to the shorter wave.',
    prerequisites: ['what-controls-backscatter', 'side-looking-geometry'],
    figureAfter: 'A smooth-surface threshold depends on angle',
    conceptFigures: {
      'Moisture changes the electrical contrast': 'dry-and-wet-soil',
      'Choose a wavelength for the structures of interest': 'bands-into-forest',
    },
    lab: 'roughness',
    labPrompt: 'Start in C-band with 5 mm of height variation. Compare it with the smooth limit, then switch to L-band without changing the ground.',
    concepts: [
      concept('A smooth-surface threshold depends on angle', math`A smooth surface reflects most energy in one direction. This is specular reflection.

The Fraunhofer criterion places the approximate boundary of that smooth regime at $h=\lambda/(32\cos\theta_i)$. Here $h$ is the characteristic height variation in metres, $\lambda$ is wavelength in metres and $\theta_i$ is local incidence.

Above the boundary, roughness starts to matter. The spacing and orientation of the roughness still affect the return.`),
      concept('Moisture changes the electrical contrast', 'The dielectric constant describes how strongly a material responds to an electric field. Water changes the electrical contrast at soil and vegetation boundaries and can increase return from rough surfaces. It can also increase loss in the material.\n\nA bright field can be moist, rough or both. Calm open water can remain dark despite its strong electrical contrast because of the direction of reflection.'),
      concept('Choose a wavelength for the structures of interest', 'Approximate wavelengths are 3 cm in X-band, 5–6 cm in C-band, 9–10 cm in S-band, 24 cm in L-band and roughly 70 cm at a representative P-band frequency.\n\nShort bands respond strongly to small surface and canopy features. Longer wavelengths can interact with larger branches, trunks and underlying ground, especially in drier or more open vegetation.\n\nPenetration depends on material, moisture and geometry. A wavelength is neither a depth measurement nor a fixed penetration limit.'),
    ],
    example: worked('Compare two bands over the same field', 'At 39° incidence, the smooth-surface boundary at 5.55 cm is 0.0555 ÷ (32 × cos 39°) = 0.00223 m, or 2.23 mm. At 24 cm it is 9.65 mm. A 5 mm height variation exceeds the former threshold and stays below the latter. That difference can change the return even with unchanged moisture.'),
    questions: [practice('A lake brightens on a windy day with the same viewing angle. What mechanism would you check before interpreting it as a land cover change?', 'Wind can create waves that scatter energy back to the sensor. Inspect wind history, compare with other water in the image and check the timing of a second sensor.')],
    sources: [s.handbook, s.nasa, s.nisar],
  }),
  lesson({
    id: 'polarization-and-scattering-mechanisms',
    title: 'Polarisation and scattering mechanisms',
    summary: 'Read co-polarised and cross-polarised channels and interpret a full-polarimetry example.',
    outcome: 'Explain how structure changes channel power and why dual-pol cannot supply a full Pauli combination.',
    intuition: 'A field, a canopy and a flooded grove all return energy. Comparing the transmitted and received directions shows how the interaction differs.',
    prerequisites: ['roughness-dielectric-and-wavelength'],
    figureAfter: 'Use scattering mechanisms as interpretations',
    conceptFigures: {
      'Record the directions of the electric field': 'channel-names',
      'Compare like powers and keep the complex combinations straight': 'pauli-corner',
    },
    concepts: [
      concept('Record the directions of the electric field', math`Horizontal (H) and vertical (V) name the field orientations. The first letter is the transmitted orientation, so HV transmits H and receives V. HH and VV are co-polarised, while HV and VH are cross-polarised.

A scattering matrix holds the complex amplitudes $S_{HH}, S_{HV}, S_{VH}, S_{VV}$ in these channels. A monostatic sensor sends and receives from one place. A reciprocal medium responds the same way if the sending and receiving directions swap. With both, $S_{HV}=S_{VH}$ in a consistent basis. The amplitudes use a common calibrated scale.`),
      concept('Use scattering mechanisms as interpretations', 'A surface can return co-polarised energy. A ground–wall or water–trunk corner can give double bounce.\n\nLeaves and branches with varied orientations can scatter through a volume and give cross-polarised energy. Oriented surfaces can also return cross-polarised power. Each image pixel can contain a mixture.'),
      concept('Compare like powers and keep the complex combinations straight', math`A Pauli representation for reciprocal full-polarimetric synthetic aperture radar (PolSAR) uses $(S_{HH}+S_{VV})/\sqrt{2}$, $(S_{HH}-S_{VV})/\sqrt{2}$ and $\sqrt{2}S_{HV}$. The first two respond to ideal surface and double-bounce returns, and the third to cross-polarised returns often associated with volume scattering.

Square the magnitude of each complex combination to obtain power.

A dual-polarisation VV+VH product can report $P_{VH}/P_{VV}$, a ratio of calibrated powers, but it lacks the complex HH channel for Pauli.`),
    ],
    example: worked('Compute a simple Pauli witness', 'Use an ideal reciprocal corner with unit HH amplitude, VV amplitude −1 and zero HV. The sum of HH and VV is zero. Their difference divided by √2 is √2, so the difference-channel power is 2 in the chosen units. Both HH and VV alone have power 1. Their relative phase carries the distinguishing information.'),
    lab: 'polarimetry',
    labPrompt: 'Set surface and volume to zero to leave only double bounce. Compare HH + VV with HH − VV. Then raise the volume and watch HV appear in both pictures.',
    questions: [practice('One calibrated pixel has linear VV power 0.08 and VH power 0.02. What can you report from these two values?', 'The cross-to-co ratio is 0.02 ÷ 0.08 = 0.25, or −6.0 dB. It can be a comparative feature for similar acquisitions. The two detected powers alone cannot identify the mechanism or recover the missing complex channels.')],
    sources: [polarimetry, s.nasa, s.handbook],
  }),
  lesson({
    id: 'sigma-beta-gamma-and-decibels',
    title: 'Calibrated backscatter: σ⁰, β⁰, γ⁰ and decibels',
    summary: 'Put measured brightness on a power scale and name the reference area.',
    outcome: 'Convert a power ratio to decibels and distinguish three backscatter normalisations.',
    intuition: 'Two files show a field in different shades of grey. Their stored numbers reflect instrument gain and display stretch as well as the ground.',
    prerequisites: ['polarization-and-scattering-mechanisms', 'slc-grd-products-and-metadata'],
    figureAfter: 'Choose a reference area',
    conceptFigures: {
      'Calibrate the power in the file': 'numbers-to-power',
      'Use linear power for averages': 'average-in-linear',
    },
    lab: 'areas',
    labPrompt: 'Read the three values at 39° incidence. Then lower the incidence. See which area shrinks most and which value moves away from the other two.',
    concepts: [
      concept('Calibrate the power in the file', math`Digital numbers are the stored sample values. For an image pixel $i$, the Sentinel-1 specification gives a calibrated value $P_i=|\mathrm{DN}_i|^2/A_i^2$. Here $\mathrm{DN}_i$ is the stored amplitude or complex value, $A_i$ is the interpolated calibration look-up value in the matching convention and $P_i$ is linear calibrated backscatter.

Apply any necessary thermal noise subtraction once, on a consistent linear power scale. A display stretch in a JPEG preview has no calibration role.`),
      concept('Choose a reference area', math`Beta nought $\beta^0$ uses slant-plane area. Sigma nought $\sigma^0$ uses ground reference area. Gamma nought $\gamma^0$ uses the area projected onto a plane perpendicular to the radar look direction.

For a locally flat surface and one incidence angle $\theta_i$, $\sigma^0=\beta^0\sin\theta_i$ and $\gamma^0=\sigma^0/\cos\theta_i$. All three are power measures per reference area, expressed as dimensionless area ratios.

A terrain-flattened gamma product uses the actual illuminated area estimated from elevation data.`),
      concept('Use linear power for averages', math`A power ratio $P$ gives $P_{dB}=10\log_{10}P$ in decibels (dB).

Average the linear power before converting to decibels if the desired statistic is mean power. Subtract two decibel values to obtain a power ratio on the decibel scale.

Noise-equivalent sigma zero (NESZ) is the sigma nought level that gives signal power equal to the equivalent noise power. Sentinel-1 specifies −22 dB or better. Returns near the local noise level need care, especially in cross-polarisation.`),
    ],
    example: worked('Convert sigma nought to gamma nought on flat ground', 'At 39° incidence, −15 dB gives linear sigma nought 10 raised to −1.5, or 0.03162. Divide by cos 39° to get 0.04069. Take 10 times its base-10 logarithm to obtain −13.90 dB gamma nought. This calculation assumes the same flat reference patch for both area conventions.'),
    questions: [practice('Two equally weighted pixels have linear powers 0.01 and 0.09. Report their mean power in decibels.', 'Their linear mean is (0.01 + 0.09) ÷ 2 = 0.05. Its decibel value is 10 log₁₀(0.05) = −13.01 dB. Averaging the decibel values gives the logarithm of a geometric mean and answers a different question.')],
    knowledgeCheck: { id: 'calibration-check', title: 'Check calibration and units', questions: [
      scored('noise', 'sigma-beta-gamma-and-decibels', 'A return is close to the local noise-equivalent sigma zero. What follows?', ['Its reported power is near the instrument noise power', 'Its resolution equals the product pixel spacing', 'Its terrain-normalised value is zero'], 0, 'The noise-equivalent level quantifies sensitivity. It is unrelated to grid spacing and is usually above zero power.'),
    ] },
    sources: [s.specification, s.processor, s.mission, s.rtc],
  }),
];

export const speckle = [
  reading({
    id: 'why-sar-images-sparkle',
    title: 'Why SAR images sparkle',
    summary: 'Trace the grain in a uniform field to the addition of many small echoes.',
    outcome: 'Explain how coherent interference creates bright and dark cells in a uniform area.',
    intuition: 'A field looks nearly uniform in a photograph. In synthetic aperture radar (SAR) it is dotted with bright and dark pixels.',
    figureAfter: 'A cell holds many small echoes',
    conceptFigures: {
      'Average independent views of the same ground': 'one-and-many-looks',
    },
    concepts: [
      concept('A cell holds many small echoes', 'Echoes from stems, clods and leaves arrive with different wave phases. The radar adds their arrows. When several point together the sum is strong. When they point in different directions the sum can almost vanish.\n\nThe resulting grain is speckle. A shift in look angle or changes to the surface can rearrange it.'),
      concept('Average independent views of the same ground', 'Speckle comes from the reflected signal itself. Receiver noise adds another signal that can be present with no ground return.\n\nAveraging power from independent looks makes the grain weaker. Combining neighbouring cells also smooths grain and can blur small features.'),
    ],
    sources: [s.handbook, formation],
  }),
  lesson({
    id: 'speckle-statistics',
    title: 'Speckle statistics and equivalent looks',
    summary: 'Predict how independent looks change contrast and estimate the effective number of looks.',
    outcome: 'Estimate the equivalent number of looks from a homogeneous patch on a linear power scale.',
    intuition: 'Two products cover the same uniform field. One is visibly smoother. You want to quantify the difference without relying on display stretch.',
    prerequisites: ['why-sar-images-sparkle', 'complex-pixels-amplitude-phase'],
    figureAfter: 'A random multiplier produces grain',
    conceptFigures: {
      'Independent power looks lower relative variation': 'looks-narrow',
      'Estimate effective looks in a uniform patch': 'patch-choice',
    },
    concepts: [
      concept('A random multiplier produces grain', math`Many weak scatterers with independent random phases give fully developed speckle. A single-look intensity then has an exponential distribution, whose standard deviation equals its mean.

A practical teaching model is $I=\mu X$. Here $I$ is measured linear intensity, $\mu$ is the underlying mean intensity in the same units and $X$ is a unit-mean, unitless random multiplier. Brighter patches have greater absolute fluctuations.`),
      concept('Independent power looks lower relative variation', math`A look is one estimate of intensity. For $L$ independent looks with the same mean, averaging reduces variance by $1/L$.

The coefficient of variation, standard deviation divided by mean, becomes $1/\sqrt{L}$. The mean preserves the scale of the signal.

Taking the average of the complex arrows would be a different operation because their phases can cancel.`),
      concept('Estimate effective looks in a uniform patch', math`The equivalent number of looks (ENL) is commonly estimated by $\mathrm{ENL}=\bar I^2/s_I^2$, where $\bar I$ and $s_I$ are sample mean and standard deviation of linear intensity. ENL is unitless.

Measure away from edges and point reflectors. Correlated looks, scene texture and filtering can make this statistic differ from the nominal look count.`),
    ],
    example: worked('Estimate how smooth a calibrated field is', 'A uniform patch has mean 0.10 and standard deviation 0.05 on a linear backscatter scale. The coefficient of variation is 0.50, giving an ENL estimate of 4. If 16 independent looks are averaged, the ideal coefficient falls to 0.25 and the same mean gives standard deviation 0.025.'),
    lab: 'speckle',
    labPrompt: 'Raise the independent looks from 1 to 16 with the 3 × 3 average off. Compare the field contrast with the ideal value and watch the cells gather around the mean.',
    questions: [practice('A patch has mean 0.06 and standard deviation 0.02 in linear power. What is its estimated ENL? What if the patch crosses a field boundary?', 'The estimate is (0.06 ÷ 0.02)² = 9. A boundary raises the variance for reasons unrelated to speckle, so move the sample to a uniform area before interpreting the result.')],
    sources: [s.handbook, formation, s.products],
  }),
  lesson({
    id: 'multilook-and-speckle-filters',
    title: 'Multilooking and speckle filters',
    summary: 'Reduce grain while protecting boundaries and small features.',
    outcome: 'Choose a filter for a specified task and explain the resolution trade-off.',
    intuition: 'A flood channel is only a few resolution cells wide. A smoother radar image looks cleaner, but a filter can erase the channel.',
    prerequisites: ['speckle-statistics'],
    figureAfter: 'Know what a look trades away',
    conceptFigures: {
      'Choose a filter for the evidence you need': 'boxcar-bank',
      'Keep a comparison image': 'narrow-channel',
    },
    concepts: [
      concept('Know what a look trades away', 'A processor can split the available spectrum into looks, reducing each look’s bandwidth and broadening its response.\n\nIt can also average neighbouring intensity samples, so each value then describes a bigger patch of ground. The display grid may stay the same size even though the estimate uses a bigger patch.'),
      concept('Choose a filter for the evidence you need', 'A boxcar filter averages a fixed neighbourhood in linear power. It weakens isolated bright points and softens edges.\n\nLee-type filters adjust the amount of local averaging using the observed variation and a speckle model.\n\nMultitemporal filters use registered observations from several dates and need care near real change.'),
      concept('Keep a comparison image', 'Compare unfiltered and filtered versions against sharp boundaries and features of interest. Measure smoothness in a uniform area and compare how wide a known edge becomes.\n\nPreserve complex measurements when the later task needs phase. A filter designed for power images cannot restore phase.'),
    ],
    example: worked('A boxcar mixes across a sharp bank', 'Three adjacent linear powers are 0.01, 0.01 and 0.10. A three-sample mean at the centre is 0.12 ÷ 3 = 0.04. That moves the central water pixel from −20.0 to −14.0 dB even before speckle. A −18 dB rule would classify it differently solely because the filter included the neighbouring land pixel.'),
    lab: 'speckle',
    labOptions: { initialLooks: 4, initialView: 'edges' },
    labPrompt: 'Turn the 3 × 3 average on and off. Watch the marked row where water meets the field. Then compare how smooth the field looks with how sharp the edge stays.',
    questions: [practice('Which filter check matters if you need narrow flooded paths and the uniform-area contrast is already near 0.25?', 'Compare each candidate with the existing image along known narrow paths. Smoothing further may give little benefit in uniform areas while hiding the paths. Keep the unfiltered result or choose a less aggressive filter if the paths disappear.')],
    sources: [s.handbook, formation],
  }),
];

export const terrain = [
  reading({
    id: 'when-mountains-lean',
    title: 'When mountains lean toward the radar',
    summary: 'Use echo arrival order to understand terrain compression, reversal and shadow.',
    outcome: 'Recognise why a ridge can appear shorter, reversed or missing in a radar image.',
    intuition: 'A radar looks across a steep ridge. The summit is nearer to the antenna than some of the ground at the foot.',
    figureAfter: 'The image first follows distance to the radar',
    conceptFigures: {
      'A ridge can block part of the view': 'two-pass-ridge',
    },
    concepts: [
      concept('The image first follows distance to the radar', 'The processor places echoes by travel time. A slope facing the radar can occupy fewer delay cells than an equal length of level ground. This is foreshortening.\n\nA steep enough slope reverses the order, making the summit appear before the foot. The overlapping echoes create layover.'),
      concept('A ridge can block part of the view', 'The far side of a ridge can lie in radar shadow. Little or no transmitted energy reaches the blocked ground.\n\nMoving to a different look can illuminate it. Ascending passes travel northward and descending passes southward, so a right-looking instrument generally sees opposing sides of the same ridge on the two passes.'),
    ],
    sources: [s.handbook, s.rtc],
  }),
  lesson({
    id: 'foreshortening-layover-shadow',
    title: 'Foreshortening, layover and shadow',
    summary: 'Predict terrain distortion from incidence angle and the signed slope.',
    outcome: 'Calculate the local range projection and distinguish compression, collapse, reversal and shadow.',
    intuition: 'A profile crosses a ridge that faces the sensor. Its crest can move all the way to the same delay as its base as the facing slope steepens.',
    prerequisites: ['when-mountains-lean', 'side-looking-geometry'],
    figureAfter: 'Project an equal length of slope and level ground',
    conceptFigures: {
      'Distinguish the boundary from reversal': 'range-order-chart',
      'Check the far slope and nearby terrain': 'grazing-slope',
    },
    concepts: [
      concept('Project an equal length of slope and level ground', math`In a plane with parallel rays, local incidence is $\theta_i-\alpha$. Here $\theta_i$ is incidence from the vertical and $\alpha$ is the terrain slope, positive for a rise away from the sensor, in degrees.

The signed range projection relative to level ground of the same surface length is $q=\sin(\theta_i-\alpha)/\sin\theta_i$, where $q$ is unitless.`),
      concept('Distinguish the boundary from reversal', 'A facing slope gentler than the incidence angle gives a positive ratio below one, so points keep their order and appear closer together.\n\nWhen slope equals incidence the first-order projected span is zero. A steeper slope gives a negative ratio and reverses the local order. Returns from different terrain points can then occupy the same image cell.'),
      concept('Check the far slope and nearby terrain', 'Local incidence reaches 90° when the away-facing slope is as steep as 90° minus the reference incidence. Beyond that grazing boundary the slope faces away from the incoming ray.\n\nA foreground crest can also block otherwise visible points, including level ground behind the ridge. A projection alone cannot represent those points as observed.'),
    ],
    example: worked('Follow a slope through three regimes', 'At 35° incidence, a +20° facing slope gives sin 15° ÷ sin 35° = 0.451. A slope length projecting to 100 m of slant range on level ground now spans 45.1 m. At +35° the ideal span is zero. At +45° the ratio is −0.303, so delay order reverses. A −55° back slope is at the grazing boundary.'),
    lab: 'distortion',
    labPrompt: 'Raise the facing slope from 20° to 35°, then past 35°. Watch the summit reach the foot in the image and then pass it. Raise the back slope to see which ground the ridge hides.',
    questions: [practice('At 40° incidence the facing slope is +30° and the back slope is −55°. What do you expect?', 'The facing slope stays in order and compresses by sin 10° ÷ sin 40° ≈ 0.27. The back slope has 95° local incidence and lies beyond the grazing boundary in this transect model.')],
    sources: [s.handbook, s.rtc],
  }),
  lesson({
    id: 'geocoding-and-terrain-correction',
    title: 'Geocoding and terrain correction',
    summary: 'Place radar echoes on a map and account for the area that contributed their power.',
    outcome: 'Specify an orbit, elevation, map grid and mask workflow for comparing two radar products.',
    intuition: 'In an uncorrected radar image, a bright patch on a hillside lies closer to the radar than the same feature on a map. After aligning the position, the hill still looks unusually bright.',
    prerequisites: ['foreshortening-layover-shadow', 'sigma-beta-gamma-and-decibels'],
    relevance: 'Refresh [map coordinate grids](#course/gis/gis-from-globe-to-coordinate-grid) and [coordinate frames](#course/coordinate-systems-transformations/coordinates-and-frames).',
    figureAfter: 'Find the ground location that fits the observation',
    conceptFigures: {
      'Correct the brightness area separately': 'facing-area',
      'Carry the coverage mask into the analysis': 'masked-cells',
    },
    lab: 'terrain',
    labPrompt: 'Raise the ground height and watch the echo move towards the radar on an uncorrected map. Then steepen the slope that faces the radar and compare its brightness before and after correction.',
    concepts: [
      concept('Find the ground location that fits the observation', 'Range-Doppler geocoding uses orbit and timing data, the distance to the radar and the measured Doppler geometry.\n\nA digital elevation model (DEM) supplies plausible ground heights. A terrain-corrected map places the selected observations on a chosen coordinate reference system and grid. Match the elevation reference of the DEM to what the processor expects.'),
      concept('Correct the brightness area separately', 'Geometric terrain correction changes positions. Radiometric terrain correction (RTC) also accounts for the illuminated area.\n\nA radar-facing slope can deliver power from a greater ground area into fewer samples.\n\nTerrain-flattened gamma nought uses the area estimated from terrain facets. This reduces a geometry-driven brightness difference while leaving real material and orientation effects.'),
      concept('Carry the coverage mask into the analysis', 'A layover–shadow mask marks locations with overlapping or blocked returns. Use No Data for invalid measurements. A zero in a flood mask can mean observed dry land. Keep it separate from an area the radar could not see.\n\nA coarse elevation model can miss steep banks and shift the location of invalid cells.'),
    ],
    example: worked('Overlay two products on one map', 'Choose a 20 m map grid in Universal Transverse Mercator zone 32 North for the Forlì area. Use the same elevation model and height reference on both dates. Map both acquisition footprints, keep only mutually valid pixels and record the resampling method. If a 25-cell region contains five shadowed cells, the valid-area denominator is 20 cells, or 8,000 m², before calculating a flood fraction.'),
    questions: [practice('A dark post-event pixel lies inside a shadow mask. How should it contribute to a flood-area estimate?', 'Exclude it from the observed water and dry areas. Report it in the unobserved area. Resampling or setting an intensity threshold cannot determine whether the shadowed ground is wet.')],
    sources: [s.handbook, s.rtc, s.processor],
  }),
  lesson({
    id: 'calibration-and-product-uncertainty',
    title: 'Calibration, metadata and product uncertainty',
    summary: 'Separate uncertainty in brightness from uncertainty in location and keep enough metadata to repeat a claim.',
    outcome: 'Design an evidence record that exposes the main limits of a brightness comparison.',
    intuition: 'A river bank appears 2 dB brighter in a later image. You need to tell whether this represents a real change, shifted pixels or different processing.',
    prerequisites: ['geocoding-and-terrain-correction', 'speckle-statistics'],
    figureAfter: 'Position errors can create apparent brightness changes',
    conceptFigures: {
      'Calibration establishes a scale': 'scale-and-repeat',
      'Keep acquisition and processing details together': 'threshold-range',
    },
    lab: 'registration',
    labPrompt: 'The second image starts one cell out of place. Find the paired light and dark strips along the bank. Set the shift back to zero, add a real change and compare the pattern.',
    concepts: [
      concept('Calibration establishes a scale', 'Absolute radiometric calibration ties brightness to a physical backscatter scale using instrument characterisation and reference measurements. Relative repeatability is the consistency of that scale across dates or swaths.\n\nA small regional change can be consistent across many pixels even when a single pixel is dominated by speckle. Near the noise floor the instrument has little power information to compare.'),
      concept('Position errors can create apparent brightness changes', 'Orbit errors and a mistaken ground height shift the mapped position. A small shift near a sharp edge can make neighbouring dates appear very different.\n\nCheck alignment against stable features away from layover, and assess whether the elevation model resolves the terrain that matters.'),
      concept('Keep acquisition and processing details together', 'Record the product identifier, time, track, mode, polarisation, processor and orbit source.\n\nRecord the map grid, elevation model, calibration convention, noise treatment, masks, filtering and valid area. Check stable regions and vary an analysis threshold before reporting the result.\n\nA sensitivity range shows how outputs change under those choices.'),
    ],
    example: worked('Separate two possible explanations', 'A 20 m grid has a one-cell shift along a straight bank. The apparent change follows the bank on both sides with opposite signs. First align the images on stable ground and repeat the comparison. Then compare mean linear power in a uniform patch away from the edge and report its variability and the local noise level.'),
    questions: [practice('A report claims “a 1 dB increase” using one dark pixel in each of two previews. Which observations would make the comparison defensible?', 'Use calibrated linear measurements with the same polarisation and area convention, aligned on the same map grid. Check both returns against the noise floor, estimate variability over valid comparable cells, and state the acquisition and processing details. Preview brightness has an unknown stretch.')],
    knowledgeCheck: { id: 'uncertainty-check', title: 'Check a change claim', questions: [
      scored('edge', 'calibration-and-product-uncertainty', 'Bright and dark differences form adjacent strips along a stable sharp bank. Which check comes first?', ['Change from gamma nought to display values', 'Replace masked pixels with zero power', 'Check map alignment against stable features'], 2, 'A spatial offset can produce opposite differences at a sharp edge. Check registration before attributing the pattern to material change.'),
    ] },
    sources: [s.processor, s.rtc, s.handbook],
  }),
];
