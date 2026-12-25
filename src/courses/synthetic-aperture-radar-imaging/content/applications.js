import { concept, lesson, practice, reading, s, tutorial, worked } from './lesson.js';

const math = String.raw;

export const applications = [
  reading({
    id: 'matching-sar-to-the-question',
    title: 'Match the SAR product to the question',
    summary: 'Choose what to observe before choosing a radar image or a map layer.',
    outcome: 'Match an Earth observation question to a measurement, acquisition and product.',
    intuition: 'The same coast needs a flood map, a crop inventory and a report on settlement around a levee. The tasks use different parts of the same radar observations.',
    figureAfter: 'Start from what would count as evidence',
    conceptFigures: {
      'Match the observation time and geometry': 'dates-around-event',
    },
    concepts: [
      concept('Start from what would count as evidence', 'Synthetic aperture radar (SAR) can measure radar brightness and preserve the phase of the scattered wave. Flood mapping often starts with calibrated power.\n\nGround motion needs phase measured on repeat passes. Forest structure benefits from wavelength and polarisation choices that suit the branches, canopy or trunks of interest.'),
      concept('Match the observation time and geometry', 'Choose dates that bracket the event or span the cycles you want to study. Compare the look direction, coverage and polarisation before combining images.\n\nOptical imagery records light reflected or emitted by the surface, giving separate evidence about colour, vegetation and materials when the view is clear. A second sensor can address a blind spot in the first.'),
    ],
    sources: [s.nasa, s.handbook, s.insar],
  }),
  lesson({
    id: 'flood-mapping-with-sentinel-1',
    title: 'Flood mapping with Sentinel-1',
    summary: 'Use an authentic pre/post case to design calibrated change detection and validate a flood extent.',
    outcome: 'Specify a repeatable flood rule and explain which conclusions the public browse images support.',
    intuition: 'Emilia-Romagna flooded in early May and again on 16–17 May 2023. A radar pair brackets both events, with its second pass a week after the later flood began.',
    prerequisites: ['matching-sar-to-the-question', 'geocoding-and-terrain-correction', 'multilook-and-speckle-filters'],
    figureAfter: 'Read the public record before reading pixels',
    conceptFigures: {
      'Compare calibrated power on a common grid': 'flood-rule',
      'Check failures and date differences': 'look-alikes',
    },
    concepts: [
      concept('Read the public record before reading pixels', 'The Copernicus Emergency Management Service (EMS) activation EMSR664 includes Forlì. The Sentinel-1A Ground Range Detected (GRD) pair spans 29 April to 23 May 2023, roughly 24 days, and shares ascending track 117 and frame 143.\n\nBoth acquisitions use Interferometric Wide Swath and the vertical co-polarised (VV) and vertical-transmit horizontal-receive (VH) channels.\n\nThe archive previews below show the same broad region. South is at the top and east is on the right, so each one is a mirror image of a map. Their display scaling is unspecified. They support scene inspection and identification of broad features such as the coastline, while flood area, calibrated brightness and precise positions require the measurement rasters.'),
      concept('Compare calibrated power on a common grid', math`Calibrate both images in the same polarisation, correct for terrain and align them on one map grid. Exclude layover, shadow and invalid coverage. Distinguish newly dark areas from permanent water.

A change measure is $C_{dB}=10\log_{10}(P_{post}/P_{pre})$, where $P_{post}$ and $P_{pre}$ are positive calibrated linear powers for the same place and $C_{dB}$ is change in decibels.

Calm water often has low power. Require both a low post-event return and an appropriate drop if the objective is new open water.`),
      concept('Check failures and date differences', 'Wind can brighten open water. Flooded plants or walls can increase double-bounce return. Smooth dry surfaces, radar shadow and permanent water can look dark.\n\nCompare detections with the EMS delineation, its mapped flood outline, for the relevant area and record that map’s source acquisition time. The 29 April baseline predates both floods, so a detected change can reflect either event or intervening changes.\n\nThe same-track 11 May acquisition provides an optional comparison baseline between the floods. Inspect residual water from the first event.\n\nThe 17 May Forlì map uses COSMO-SkyMed, a group of Italian radar satellites that use a shorter wavelength (X-band). The 23 May result uses Sentinel-1, so acquisition time and sensor differences also affect agreement.\n\nAlso check matched stable dry and open-water patches, and vary the chosen threshold.'),
    ],
    example: worked('Apply an illustrative rule to two valid cells', 'In calibrated vertical co-polarised power, suppose a dry-to-wet cell goes from −10 to −19 dB and a permanent-water cell from −20 to −21 dB. The changes are −9 and −1 dB. A test rule of post-event power below −17 dB and a drop of at least 5 dB accepts the first cell. These inputs and thresholds are teaching numbers. Choose case thresholds using validation samples and document their sensitivity.'),
    lab: 'sar-vs-optical',
    labPrompt: 'Move the darkness limit and compare missed cells with false flood. Set it back to −17 dB and add wind. Then remove the wind and add bright flooded trees. See which cells the rule loses each time.',
    questions: [practice('The EMS map uses a 17 May acquisition, while your radar result represents 23 May. How would you interpret a difference in mapped area?', 'Quantify agreement inside common valid coverage. Check whether the difference lies near receding water, vegetation or shadows and compare nearer dates where available. Report the time mismatch and treat the earlier map as an independent comparison for a different date.')],
    sources: [s.ems, s.bulletin, s.asf, s.rtc, s.legal],
  }),
  lesson({
    id: 'forests-agriculture-and-land-cover',
    title: 'Forests, agriculture and land cover',
    summary: 'Use wavelength, polarisation, coherence and time as complementary land-cover evidence.',
    outcome: 'Design a small set of features for crops or forest and state how to validate them.',
    intuition: 'Two fields have the same vertical-channel brightness on one date. One is newly planted and the other holds a full canopy.',
    prerequisites: ['flood-mapping-with-sentinel-1', 'polarization-and-scattering-mechanisms'],
    figureAfter: 'Canopy scattering changes with structure',
    conceptFigures: {
      'Use a time pattern and more than one channel': 'crop-year',
      'Validate by field or site, not by neighbouring cells': 'whole-fields',
    },
    lab: 'crop',
    labPrompt: 'Move the date from bare soil to a full crop. Follow both channels and their ratio, then pass the harvest day and see which one falls most.',
    concepts: [
      concept('Canopy scattering changes with structure', 'Vertical transmit and horizontal receive (VH) can be sensitive to vegetation volume scattering. In a dense forest the return can saturate, changing little as biomass, the mass of plant material, increases.\n\nL-band can respond to larger woody structures than C-band. Local soil and canopy moisture, geometry and growth conditions still influence the return.'),
      concept('Use a time pattern and more than one channel', 'Crops change as they emerge, grow and are harvested. Track the ratio of cross-polarised VH power to co-polarised VV power and examine both underlying channels.\n\nInterferometric coherence adds evidence about whether scatterers stay in place. Tillage, growth, rain and longer repeat intervals can all lower coherence.'),
      concept('Validate by field or site, not by neighbouring cells', 'For classification, use labelled field boundaries or measured plots. Keep a region or several fields out of training so the validation set does not share their adjacent pixels.\n\nReport errors by class and sampling period. A biomass estimate also needs calibration against measured biomass over a range that includes likely saturation.'),
    ],
    example: worked('Read two crop dates', 'A paired field sample changes from VV = 0.10 and VH = 0.01 to VV = 0.10 and VH = 0.04 in linear power. The VH/VV ratio rises from 0.10 to 0.40, an increase of about 6 dB. That is evidence of a changing scattering mixture. Compare dates and field observations before attributing it to plant growth.'),
    questions: [practice('Why hold out whole fields when testing a crop classifier?', 'Neighbouring pixels share land cover, viewing conditions and often part of a resolution cell. A randomly mixed pixel split can inflate accuracy. Holding out fields measures transfer to distinct sites under the sampled conditions.')],
    sources: [s.handbook, s.nasa, s.insar],
  }),
  lesson({
    id: 'ice-geology-and-coastal-change',
    title: 'Ice, geology and coastal change',
    summary: 'Choose phase, feature tracking or mapped boundaries to suit the surface and timescale.',
    outcome: 'Match a cryosphere, geology or coast question with a suitable radar method and validation check.',
    intuition: 'An ice stream moves far enough to shuffle its surface scattering between passes. A volcano nearby moves slowly enough that its exposed rock still gives consistent phase.',
    prerequisites: ['forests-agriculture-and-land-cover', 'persistent-scatterers-and-time-series'],
    figureAfter: 'Track texture where phase decorrelates',
    conceptFigures: {
      'Use phase on stable, slowly moving features': 'dome-fringes',
      'Time coastal measurements to tides and waves': 'tide-line',
    },
    lab: 'tracking',
    labPrompt: 'Slide the trial patch until the match is best. Read the offset in cells and metres. Then let more of the surface change and see when the best match stops being clear.',
    concepts: [
      concept('Track texture where phase decorrelates', 'Offset tracking searches a later image for a patch of brightness texture that matches an earlier patch. With accurate alignment and persistent features, the offset gives motion in image coordinates.\n\nThis often works for glaciers and sea ice when phase coherence is weak. It uses a larger patch and usually gives coarser displacement detail than interferometry.'),
      concept('Use phase on stable, slowly moving features', 'Interferometric synthetic aperture radar (InSAR) can track slow volcano uplift, landslide motion or settlement if the ground stays coherent. The United States Geological Survey (USGS) shows the South Sister uplift using repeated observations.\n\nCompare atmosphere, slope visibility and independent data before attributing displacement to a particular mechanism.'),
      concept('Time coastal measurements to tides and waves', 'A mapped water boundary moves with water level, wind and wave state. Compare tide and acquisition time before calling two boundaries erosion or wetland loss.\n\nVegetation and shallow water can give mixed scattering. Use optical imagery or elevation data as an independent check when available.'),
    ],
    example: worked('Estimate a glacier’s mapped motion', 'A persistent texture patch moves three cells in 12 days in a terrain-corrected map with 20 m cells. That is 60 m in the map direction of the offset, or 5 m/day. Check the shift against nearby stable land and report the patch size and uncertainty. The result describes projected surface motion over the interval.'),
    questions: [practice('A wetland edge moved 30 m between a low-tide morning and a high-tide evening image. What evidence would help establish lasting change?', 'Compare additional observations at similar water levels and wind conditions, then use elevation or an independent map to see whether the change persists. A single tide-mismatched pair can show a temporary waterline shift.')],
    sources: [s.nasa, s.insar, s.usgs],
  }),
  lesson({
    id: 'disasters-and-infrastructure',
    title: 'Disasters and infrastructure stability',
    summary: 'Separate phase displacement, coherence loss and independent evidence of damage.',
    outcome: 'Describe what the Emilia-Romagna complex pair can support and what extra observations would strengthen it.',
    intuition: 'A flood image pair shows weak coherence over fields near a railway. A responder wants to know whether the railway itself was damaged.',
    prerequisites: ['ice-geology-and-coastal-change'],
    figureAfter: 'Read phase and coherence for separate purposes',
    conceptFigures: {
      'Use the matching complex flood products': 'two-pairs',
      'Report infrastructure motion as a measured component': 'mixed-cell',
    },
    concepts: [
      concept('Read phase and coherence for separate purposes', 'Interferometric synthetic aperture radar (InSAR) can show line-of-sight deformation across an earthquake when its phase can be unwrapped and referenced. Changes in coherence can flag changes in surfaces after a disaster.\n\nWet soil, vegetation, different viewing geometry and registration errors can all produce a similar flag. Compare with a pre-event pair and independent reports for damage attribution.'),
      concept('Use the matching complex flood products', 'The Single Look Complex (SLC) products ending BECB and 80A6 preserve phase for 29 April and 23 May. Select overlapping bursts and the same polarisation, align them, and compute coherence over a documented window. Compare candidate flood patches with valid stable land and track where data are masked.\n\nWith one pair, the values describe agreement between these dates. A temporal change in coherence requires a comparison against another pair.'),
      concept('Report infrastructure motion as a measured component', 'For settlement along a road or levee, use several coherent dates, a stable reference and the local radar look direction.\n\nA coarse resolution cell can mix ground and buildings next to the asset. Compare with survey markers or other independent measurements.\n\nIn a report, name the interval, projection, reference and detection limits.'),
    ],
    example: worked('Interpret a hypothetical coherence contrast', 'Suppose matched windows give 0.28 over flood-prone crops and 0.83 over stable roofs. They differ by 0.55 in this pair. Crop growth and wet surfaces could explain either part of that contrast, so record land cover and compare a similar pre-event pair before estimating coherence change. Inspection or optical evidence is needed to attribute asset damage.'),
    questions: [practice('Is a 24-day pre-to-post complex pair enough to produce a coherence-change map?', 'It yields one coherence estimate per valid window for that interval. A coherence-change map also needs a comparison pair with comparable time and geometry, compatible processing and an explicit baseline for the difference.')],
    sources: [s.asf, s.insar, s.usgs, s.egms, tutorial('phase')],
  }),
  lesson({
    id: 'sar-and-optical-together',
    title: 'SAR and optical together',
    summary: 'Combine complementary sensor evidence with matching times and a clear record of which pixels were observed.',
    outcome: 'Design a two-sensor comparison and document disagreements without treating missing observations as dry land.',
    intuition: 'A cloudy optical image hides a marsh, while radar shows it as bright. A later clear optical image reveals water between plants.',
    prerequisites: ['disasters-and-infrastructure'],
    figureAfter: 'Compare what each sensor actually measures',
    conceptFigures: {
      'Separate corroborated and one-sensor evidence': 'joint-cells',
    },
    concepts: [
      concept('Compare what each sensor actually measures', 'Synthetic aperture radar (SAR) records microwave scattering, which depends on geometry, moisture, texture and the direction of the transmitted electric field.\n\nA passive optical image measures reflected sunlight in spectral bands and can distinguish materials by colour or spectral response.\n\nCloud and darkness can block those measurements. A radar shadow also leaves missing evidence.'),
      concept('Match space and time before combining', 'Put both datasets on a common map grid and record their own resolutions, footprints and sensing times. Keep cloud and radar invalidity masks separate.\n\nA cloud-free image can check radar detections if the flood had a similar extent then. An apparent disagreement can represent elapsed time or water hidden under vegetation.'),
      concept('Separate corroborated and one-sensor evidence', 'Start with the intersection of valid observations and report agreement there. Include separately labelled detections from regions where just one sensor has usable data.\n\nA combined map should preserve why a cell was classified and what could have made that classification fail. The capstone carries those details into a repeatable evidence record.'),
    ],
    example: worked('Keep the denominator with the result', 'In a 100-cell comparison area, cloud obscures 30 optical cells. Radar shadow obscures 10, including five under cloud. The two sensors both see 65 cells. If 52 agree, that is 80% agreement on jointly observed cells. The other 35 cells need a separate account of what each sensor saw.'),
    lab: 'sar-vs-optical',
    labOptions: { view: 'sensors' },
    labPrompt: 'Set the cloud to zero, then raise it. See which cells both sensors can still observe. Turn on night and compare what the radar keeps with what the optical picture loses.',
    questions: [practice('An optical image taken three days later confirms water in an area radar missed. Give one physical and one timing explanation.', 'Vegetation might have brightened the radar return through double bounce, defeating a low-power rule. Alternatively, flooding may have expanded during the three days. Compare intermediate dates, land cover and water levels to distinguish the explanations.')],
    sources: [s.nasa, s.handbook, s.rtc, s.bulletin],
  }),
];
