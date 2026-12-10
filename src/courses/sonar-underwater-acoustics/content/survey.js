import { introduction, lesson } from './lesson.js';
import { sources as s } from './sources.js';

const math = String.raw;

const correctionsOpening = introduction({
  id: 'corrections-and-uncertainty-introduction', title: 'Make depths comparable',
  summary: 'Follow a sounding from a moving vessel to one stable map reference.',
  preparation: 'Bring the angle, timing and sound-speed checks from the multibeam unit. This unit introduces the uncertainty arithmetic before asking you to use a standard.',
  concepts: [
    ['Two days can give different raw depths', 'A depth from the sounder starts at the transducer. The head moves with the vessel and the water surface moves with the tide. A chart datum is a fixed height reference for charted depths. Applying the vessel and water-level corrections makes the two survey days comparable.'],
    ['A map also needs evidence about its measurements', 'Some uncertainty remains after correction. Each sounding needs a defensible estimate of its position and depth uncertainty. A crossline, surveyed across the main lines, gives a separate check for disagreements. This unit brings those checks together before the capstone.'],
  ],
  sources: [s.s44('chapters 2, 3 and 6'), s.hssd('§§5.6–5.8')],
});

const datum = lesson({
  id: 'reducing-soundings-to-a-datum', title: 'Reducing soundings to a datum',
  relevance: 'Optional refresher on putting an observation in map coordinates. [From the globe to a coordinate grid](#course/gis/gis-from-globe-to-coordinate-grid).',
  summary: 'Apply signed corrections and place a sounding in the survey’s chart frame.',
  prerequisites: [correctionsOpening.id], figureAfter: 'Choose the vertical signs', lab: 'swath-refraction',
  labOptions: { initialError: 'no-cast' },
  labPrompt: 'First inspect beam depths obtained without a cast. Choose “Whole profile biased by Δc” and set the bias to 0 m/s to isolate the sound-speed part of the correction chain.',
  labModelNote: 'The plot shows the sound-speed step only. Work the signed draft, heave and water-level reduction in the example.',
  concepts: [
    ['Choose the vertical signs', math`A sounding near Kestrel Bay’s harbour entrance comes from the pulse time and its direction. Write $d_m$ for the resulting depth below the head, $D$ for static draft, $q$ for extra draft from settlement and squat as the vessel moves, $h$ for heave positive up, and $\eta$ for measured water level above chart datum. All are in metres. The depth positive down below chart datum is $d=d_m+D+q-h-\eta$. Adding draft carries the head measurement up to the surface. Subtracting high water carries the reference down to chart datum.`],
    ['Place the ping in a timed map frame', 'Rotate the beam for roll (side-to-side tilt), pitch (fore–aft tilt) and heading. Apply measured sensor offsets to place it relative to the navigation antenna and transform to the named map grid. Account for latency, the time delay between sensor readings and timestamps. A patch test uses reciprocal or offset sounding lines over suitable terrain to estimate alignment and timing offsets. Use independent lines, known water levels and fresh casts to check the resulting positions.'],
  ],
  examples: [['Reduce one Kestrel Bay sounding', 'A vertical echo takes 26.00 ms at documented effective speed 1500 m/s. Its depth below the head is 19.50 m. With draft 1.00 m, squat 0.15 m, heave +0.10 m and water level +0.85 m, the chart depth is 19.50 + 1.00 + 0.15 − 0.10 − 0.85 = 19.70 m. The water level and heave signs refer to the same ping time.']],
  practice: [['A sounding is 12.4 m below the head. Draft is 0.8 m, squat 0.1 m, upward heave is −0.2 m and the surface is 0.5 m above datum. What chart depth results?', 'Use 12.4 + 0.8 + 0.1 − (−0.2) − 0.5 = 13.0 m. Downward motion increases effective draft.']],
  check: ['If the tide rises and all other inputs stay fixed, how does the reduced depth change?', ['It decreases by the rise in water level.', 'It increases by the rise.', 'It stays fixed for the same raw range.'], 0, 'Higher water adds to measured depth for the same seabed. Subtract it to recover the datum-based depth.'],
  sources: [s.hssd('§5.6'), s.fpm('patch tests, latency, settlement and squat'), s.s44('chapter 4')],
});

const uncertainty = lesson({
  id: 'uncertainty-and-survey-standards', title: 'Uncertainty and survey standards',
  prerequisites: ['reducing-soundings-to-a-datum'],
  minutes: 20,
  relevance: 'Optional refresher before combining independent contributions. [Separate repeatability from measurement uncertainty](#course/probability-statistics-data-analysis/variation-and-uncertainty).',
  summary: 'Combine standard uncertainties and assess a vertical limit from the adopted survey standard.',
  lab: 'tvu-budget',
  labPrompt: 'Increase measured uncertainty in heave or water level. Compare the 95% estimate against Special Order and Order 1a limits.',
  labModelNote: 'Independent approximate normal inputs are stated at one standard deviation. The lab compares one simplified vertical estimate and omits horizontal and coverage evidence.',
  concepts: [
    ['Put each contribution on the same basis', math`The Kestrel Bay crew needs to compare its estimate with a survey requirement. Total propagated uncertainty (TPU) carries measurement and correction uncertainties to the final position. It includes total vertical uncertainty (TVU) and total horizontal uncertainty (THU). First turn each input into its contribution to depth in metres at one standard deviation. For independent components $\sigma_i$, the combined standard deviation is $\sigma_z=\sqrt{\sum_i\sigma_i^2}$. For a normal vertical error the two-sided 95% value is $1.96\sigma_z$. For independent, equal-variance normal east and north errors, a 95% horizontal radius is about 2.45 times the common axis standard deviation. Correlation and unequal variances require a fuller treatment. A known systematic bias should be investigated and corrected.`],
    ['Compare the estimate with the order’s allowance', math`The International Hydrographic Organization (IHO) S-44 Edition 6.2.0 defines the maximum TVU at 95% as $\mathrm{TVU}_{\max}=\sqrt{a^2+(bd)^2}$. Here $d$ is reduced depth in metres, $a$ is a fixed contribution in metres and $b$ is a dimensionless depth factor. Special Order uses $a=0.25$ m and $b=0.0075$. Order 1a uses $a=0.50$ m and $b=0.013$. At 20 m, the limits are 0.292 m and 0.564 m respectively.

Compare with unrounded values. Special Order’s horizontal limit is 2 m and Order 1a’s is 5 m plus 5% of depth. Special Order requires full feature search and bathymetric coverage. Order 1a requires full feature search. S-44 permits less than full bathymetric coverage for Order 1a when the survey obtains the least depths over all significant features and adequately depicts the bottom topography. Check the feature, coverage and other survey requirements as well as both position uncertainty limits.`],
  ],
  examples: [['Screen one reduced channel sounding', 'At 20 m, one-standard-deviation vertical contributions of 0.04 m for speed, 0.10 m for heave, 0.08 m for water level, 0.03 m for draft and 0.04 m for detection give √0.0205 ≈ 0.1432 m. Multiply by 1.96 for 0.281 m at 95%. This is below both limits at 20 m, for this sounding’s vertical uncertainty alone.']],
  practice: [['At 10 m, independent standard uncertainties contribute 0.12 m and 0.09 m vertically. Compare the 95% total with the Special Order vertical limit.', 'The standard total is √(0.12² + 0.09²) = 0.15 m. The 95% estimate is 0.294 m. The limit is √(0.25² + (0.0075 × 10)²) ≈ 0.261 m. The estimate exceeds this vertical limit.']],
  check: ['A vertical uncertainty estimate at one standard deviation is 0.15 m. What value enters the two-sided 95% comparison under the stated model?', ['0.15 m', '0.368 m', '0.294 m'], 2, 'Multiply the combined vertical standard uncertainty by 1.96. The 2.45 factor is for the specified circular horizontal case.'],
  sources: [s.s44('§§2.6–2.7, §3.2.3 and Table 1'), s.hssd('§5.8')],
});

const bathymetry = lesson({
  id: 'from-soundings-to-bathymetry', title: 'From soundings to a bathymetric surface',
  prerequisites: ['uncertainty-and-survey-standards'],
  summary: 'Clean and grid soundings while preserving shoals, gaps and crossline evidence.',
  concepts: [
    ['Keep a record of decisions', 'The Kestrel Bay crew turns corrected soundings into a bathymetric surface, a map of water depth. Fish, bubbles and multiple echoes can produce points away from the actual seabed. Compare repeated pings, the return shape and nearby lines before rejecting them. A real shoal is important, so keep flags, original data and the reason for edits.'],
    ['Choose a grid the observations can support', 'A grid assigns depths to regular cells. Choose spacing from footprint, density and the smallest required feature. Record empty cells and the estimation rule used in occupied cells. On a safety product a representative mean may hide the shallowest point, so retain verified least depths separately. Crosslines cut across the main survey lines. Compare depths at common positions, account for slope and uncertainty, and investigate persistent differences. Include coverage, per-sounding uncertainty, datum, coordinate reference, acquisition time and correction provenance with the deliverables.'],
  ],
  examples: [['Investigate a channel crossline', 'On a flat patch the main line gives 18.60 m and the independently processed crossline gives 18.82 m. Their difference is +0.22 m (crossline minus main). If each has independent 95% uncertainty 0.15 m with the same coverage factor, the difference has about √(0.15² + 0.15²) = 0.212 m uncertainty at 95%. Inspect the casts, timing and water-level reductions in the area before accepting agreement. A shared datum error can cancel in the difference.']],
  practice: [['A 1 m grid proposal covers data from beams leaving 4 m gaps across track. What concern belongs in the report?', 'The finer cell spacing does not add observations. Report gaps and support for each populated cell. Avoid interpolation that hides unmeasured features and acquire more coverage if the survey requires it.']],
  check: ['What makes a crossline useful?', ['It guarantees every systematic error will be found.', 'It can be substituted for all missing soundings.', 'It samples across the mainscheme and tests agreement at common locations.'], 2, 'It tests repeatability between passes, though common errors may remain.'],
  sources: [s.hssd('§§5.7–5.8 and crosslines'), s.fpm('§2.5.2.3'), s.s44('Annex D')],
});

const applicationsOpening = introduction({
  id: 'ocean-applications-introduction', title: 'Choose the observation for the question',
  summary: 'Use the same acoustic principles to study life, inspect infrastructure or map a historic site.',
  preparation: 'Use the earlier listening, echo, mapping and uncertainty lessons as a toolkit. Each application gives the inputs its measurement needs.',
  concepts: [
    ['Start from the quantity you want', 'One Kestrel Bay team listens for calls over a season. Another estimates where fish gather in the water column. A third plots a wreck and an exposed cable. Listening reveals changes in sound, calibrated echoes can support a density estimate, and co-registered images and depths can describe a site.'],
    ['Keep interpretation and evidence together', 'Every report should state what was observed, how the instrument and environment affected it, and where independent evidence is needed. You will use that distinction to assemble the final bay report.'],
  ],
  sources: [s.oceanExplorer, s.s5a('H2.4 and H4.3')],
});

const marineLife = lesson({
  id: 'listening-to-marine-life', title: 'Listening to marine life',
  summary: 'Interpret several tracks in a band-limited recording and qualify a non-detection.',
  prerequisites: [applicationsOpening.id], lab: 'spectrogram', labOptions: { initialScene: 'marine-life' },
  labPrompt: 'Identify a pair of upsweeps and the steady vessel tone. Change window length and noise and note when the tracks become ambiguous.',
  labModelNote: 'The sweeps are synthetic examples. Absolute levels, species identity and abundance require calibration and independent validation.',
  concepts: [
    ['Listen in an appropriate band', 'Passive acoustic monitoring records sound without transmitting a survey pulse. Baleen whale calls can occur in low-frequency bands also occupied by vessels. Toothed-whale clicks may require much higher sample rates. Choose hydrophone sensitivity, sample rate and deployment duration for the sounds of interest. Use calibration, recording effort and detector review to compare sites or seasons.'],
    ['Account for what the recorder could hear', 'Use a passive level budget to compare expected received level against local in-band noise and a detection requirement. Call levels and paths vary, so any model range depends on the assumptions and habitat. A missed call can reflect noise, directionality, a silent animal or a path with extra loss. Survey teams can monitor background noise, plan work windows and follow locally applicable environmental requirements.'],
  ],
  examples: [['Screen a synthetic low-frequency call', 'A call is modelled at 160 decibels (dB) re 1 µPa·m. In-band noise is 80 dB re 1 µPa, the required margin is 6 dB, and receive directivity gain is zero. The one-way loss allowance is 160 − 80 − 6 = 74 dB. In the illustrative spherical-only model, 20 log₁₀(r / 1 m) = 74 gives about 5.0 km. Wind, absorption and refraction can alter that range. Two rising tracks in the synthetic record are call candidates, while a continuous 150 Hz track suggests machinery.']],
  practice: [['In the same spherical model, how does a 6.02 dB rise in noise affect the call range at fixed source level and detection margin?', 'The allowed loss falls by 6.02 dB. Since 20 log₁₀(2) is 6.02 dB, the range halves in this simplified model. A real propagation check may give a different change.']],
  check: ['Most expected calls disappear during a vessel pass. What can the recording support by itself?', ['Masking may have reduced detectability.', 'The animals definitely left.', 'No signals in the band reached the receiver.'], 0, 'Raised noise can conceal calls. Compare noise, detection performance and independent observations.'],
  sources: [s.passiveMonitoring, s.mit2682, s.oceanExplorer],
});

const fisheries = lesson({
  id: 'fisheries-and-water-column-acoustics', title: 'Fisheries and water-column acoustics',
  prerequisites: ['passive-and-active-sonar-equations', 'ocean-applications-introduction'],
  summary: 'Use calibrated volume backscatter to construct a transparent fish-density estimate.',
  concepts: [
    ['Measure returns above the seabed', 'The Kestrel Bay reef survey collects water-column echoes as well as bottom echoes. Fish with swim bladders can return strong echoes. Individual target strength describes returned strength and depends on fish size, orientation and frequency. Volume backscatter measures the response per unit volume. For echo integration, add appropriately weighted linear backscatter across sampled volumes before converting to logarithmic units or inferring abundance.'],
    ['Calibrate and identify the scattering source', 'A reference sphere of known acoustic response checks the combined transmitter, receiver and beam response at the survey frequencies. Multiple frequencies can help distinguish fish, plankton and bubbles because their echo strengths vary differently with frequency. A net sample, video or other independent observation can test attribution. Remove or flag bottom interference before estimating water-column densities.'],
  ],
  examples: [['Convert a synthetic reef volume return', 'Take volume backscatter coefficient 10⁻⁵ m⁻¹ and a representative fish backscattering cross-section 10⁻⁴ m². Using consistent conventions and independent contributions, divide to estimate 0.10 fish/m³. For 2000 m³ of comparable water that implies 200 fish under the assumed cross-section. A different size or tilt distribution can change the result.']],
  practice: [['A second volume has 2 × 10⁻⁵ m⁻¹ backscatter and the same 10⁻⁴ m² fish cross-section. Estimate density.', 'Divide the coefficient by cross-section to obtain 0.20 fish/m³. The calculation assumes the relevant return is from the same fish population.']],
  check: ['What does calibration with a known sphere help establish?', ['The species composition of a school.', 'The instrument response at the measured settings.', 'The chart datum for all fish echoes.'], 1, 'A known return allows the measured response to be tied to a reproducible acoustic reference.'],
  sources: [s.s5a('H2.4a(viii) and H2.5'), s.fisheriesCalibration, s.mit2682],
});

const archaeology = lesson({
  id: 'archaeology-and-infrastructure-surveys', title: 'Archaeology and infrastructure surveys',
  prerequisites: ['side-scan-imaging-and-backscatter', 'from-soundings-to-bathymetry'],
  summary: 'Combine imagery and soundings to report a wreck and document what can be inferred about a cable.',
  concepts: [
    ['Plan complementary observations', 'The Kestrel Bay historical wreck and nearby cable need different measurements. Side-scan reveals shapes, textures and shadows. Multibeam fixes their position and height in a depth map. When surveying a wreck, use overlapping passes and change look direction to see behind prominent structures. Keep survey lines and instrument altitude consistent with the needed footprint and permitted site access. Preserve site context and use non-intrusive methods.'],
    ['Document coverage and gaps', 'A cable inspection looks for exposure and scour, the removal of sediment around an object. Multibeam differences can show a scour hole if the change exceeds combined uncertainty. Side-scan can show a cable lying on the bottom. A buried cable may leave no visible surface mark. Sub-bottom or other appropriate independent observations are needed for burial depth. Document the searched swath, overlaps, verified features and unobserved areas.'],
  ],
  examples: [['Revisit the channel wreck', 'A towfish at 12 m altitude sees a 6 m shadow ending at 24 m ground range. Estimate a protrusion of 12 × 6 / 24 = 3 m above flat bed. A cross-angle pass checks the geometry. A multibeam depth of 15.4 m at the highest confirmed point is the separate least-depth observation, reported with datum and uncertainty.']],
  practice: [['A side-scan mosaic shows no exposed cable for 30 m, with a weak nadir band across part of that length. What can you report?', 'Report the absence of a visible exposed cable only in the interpretable image area. The weak band leaves a coverage gap. Re-run from an offset line to cover it, and use a method sensitive to burial for any estimate below the bed.']],
  check: ['Which observation can establish a charted least depth over a wreck?', ['A side-scan brightness value alone.', 'A datum-reduced sounding with verified coverage and uncertainty.', 'A single slant-range shadow length.'], 1, 'The least depth depends on measured geometry and a chart reference, with sufficient search and quality evidence.'],
  sources: [s.oceanExplorer, s.s5a('H2.3 and H4.3'), s.s44('chapter 3')],
});

export const corrections = [correctionsOpening, datum, uncertainty, bathymetry];
export const applications = [applicationsOpening, marineLife, fisheries, archaeology];
