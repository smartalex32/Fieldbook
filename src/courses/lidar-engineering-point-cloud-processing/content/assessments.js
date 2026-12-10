function item(id, lessonId, prompt, choices, correct, explanation) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

const pulse = item('delay', 'pulsed-time-of-flight', 'A pulse returns after 600 ns. What is its approximate range in air?', ['45 m', '90 m', '180 m'], 1, 'Multiply 600 ns by about 0.30 m/ns, then halve the 180 m round trip.');
const bias = item('bias', 'accuracy-precision-resolution', 'Five elevation readings cluster around 0.15 m above independent control. What does this show?', ['High precision with a positive bias', 'Low precision with a positive bias', 'High precision with zero bias'], 0, 'The cluster shows little scatter. Its mean signed residual is positive.');
const pose = item('pose-error', 'when-icp-fails', 'A straight-wall fit gives 0.02 m pair error and a held-out target misses by 0.9 m along the wall. What should the team conclude?', ['Accept alignment because the fit error is small', 'Accept alignment if another fit also stops early', 'Investigate weak along-wall constraints before accepting'], 2, 'Moving along the wall changes a normal distance very little. The held-out target reveals the slide.');
const checks = [pulse, bias, pose];

export function withCheck(lesson) {
  const check = checks.find(question => question.lessonId === lesson.id);
  return check ? { ...lesson, knowledgeCheck: {
    id: lesson.id + '-check', title: 'Check your understanding', questions: [check],
  } } : lesson;
}

const units = {
  'ranging-foundations': [
    item('range-in-air', 'pulsed-time-of-flight', 'A return arrives 1 μs after emission. What is its range?', ['About 300 m', 'About 150 m', 'About 75 m'], 1, 'The light covers about 300 m in 1 μs over both legs.'),
    item('phase-wrap', 'phase-and-fmcw-ranging', 'A fine reading is 1 m within a 5 m wrap interval. Which candidate is nearest a coarse reading of 17 m?', ['16 m', '21 m', '11 m'], 0, 'Adding three fine wraps gives 16 m, one metre from the coarse estimate.'),
    item('receiver-threshold', 'receivers-and-detection', 'What does a higher threshold usually do when target and noise distributions stay fixed?', ['Raises both detections and false alarms', 'Raises detections and reduces false alarms', 'Reduces both detections and false alarms'], 2, 'Fewer noise samples and fewer weak signal samples cross the higher cutoff.'),
  ],
  'returns-and-quality': [
    item('range-width', 'multiple-and-full-waveform-returns', 'Two vertical layers are 0.45 m apart. What is their two-way echo spacing in air?', ['1.5 ns', '3.0 ns', '6.0 ns'], 1, 'Double 0.45 m and divide by about 0.30 m/ns to get 3.0 ns.'),
    item('overlap-bias', 'accuracy-precision-resolution', 'What identifies a 0.20 m bias shared by every strip?', ['Agreement between overlaps', 'Scatter on a smooth strip', 'Independent surveyed heights'], 2, 'Strip-to-strip differences cancel their common offset. Independent control retains it.'),
    item('intensity-scale', 'intensity-and-radiometric-calibration', 'A diffuse panel gives 40 counts at 200 m. What is the simplified range-normalised value at 100 m?', ['160 counts', '80 counts', '10 counts'], 0, 'Apply the square of the range ratio, 2² = 4.'),
  ],
  'scanners-and-platforms': [
    item('mirror-sweep', 'mechanical-and-solid-state-scanners', 'At 50 oscillating mirror cycles/s, how many sweep lines are drawn per second?', ['25', '50', '100'], 2, 'Each cycle contains a sweep in each direction.'),
    item('density-screen', 'airborne-footprint-and-density', 'A delivery has 3 pulses/m² and 9 returns/m². Which density threshold does it meet?', ['QL1 pulse density', 'QL2 pulse density', 'Neither QL2 nor QL3 pulse density'], 1, 'Use 3 pulses/m². This exceeds 2 for QL2 and is below 8 for QL1.'),
    item('tripod-spacing', 'terrestrial-mobile-and-space', 'What is the approximate spacing at 40 m for a 1 mrad step on a front-facing wall?', ['0.04 m', '0.4 m', '4 m'], 0, 'Multiply range by 0.001 rad.'),
  ],
  'georeferencing-and-calibration': [
    item('lever-arm-order', 'direct-georeferencing', 'When do you add a lever arm expressed in body axes?', ['Before expressing the beam in body axes', 'After expressing the beam in body axes', 'After rotating the beam to map axes'], 1, 'Combine the displacement and lever arm in the same axes, then rotate to the map.'),
    item('roll-sign', 'boresight-and-strip-adjustment', 'What happens to systematic roll height error for an equal look on the other side?', ['It keeps its sign', 'It drops to zero', 'It reverses sign'], 2, 'Sine changes sign while the flat-ground slant range stays the same.'),
    item('nadir-error', 'error-budgets-and-uncertainty', 'At nadir, with 0.03 m range scatter and 0.04 m independent vertical position scatter, what is vertical scatter?', ['0.05 m', '0.07 m', '0.01 m'], 0, 'At nadir the angular vertical term vanishes. Square and add the two remaining terms, then take the square root.'),
  ],
  'point-cloud-data': [
    item('las-height', 'point-records-and-las', 'Decode height count 32 with scale 0.02 m and offset 10 m.', ['10.32 m', '10.64 m', '42.02 m'], 1, 'Multiply 32 by 0.02 m, then add 10 m.'),
    item('orthometric', 'frames-and-rigid-transforms', 'Which conversion gives orthometric height for ellipsoidal height 52 m and geoid height 17 m?', ['52 + 17 = 69 m', '17 − 52 = −35 m', '52 − 17 = 35 m'], 2, 'Subtract geoid height from ellipsoidal height.'),
    item('physical-support', 'density-spacing-and-indexing', 'Which query compares all neighbours within the same 2 m support at every site?', ['A 2 m radius query', 'A two-nearest query', 'A two-level octree traversal'], 0, 'A radius query keeps a fixed physical extent and varies the count.'),
  ],
  'cleaning-and-features': [
    item('voxel-average', 'downsampling-and-outlier-filters', 'What may a voxel centroid do when one cell spans both sides of a thin wall?', ['Pick the nearest wall face', 'Land between the wall faces', 'Preserve both measured faces'], 1, 'Averaging across different surfaces can place a new point in between.'),
    item('normal-direction', 'normals-and-local-geometry', 'Which covariance direction gives the normal of a well-sampled flat patch?', ['The direction of greatest spread', 'The direction of median spread', 'The direction of least spread'], 2, 'The plane contains the two high-spread directions.'),
    item('planar-class', 'segmentation-and-classification', 'What additional evidence helps distinguish a roof plane from a ground plane?', ['Its height above local ground', 'Its plane residual alone', 'Its assigned cluster number'], 0, 'A geometric segment may be planar in either class. Its relative height adds context.'),
  ],
  'registration-and-slam': [
    item('fixed-pair-fit', 'icp-registration', 'After rotating fixed correspondences, the source centroid is (3,1) m and target centroid is (2,3) m. Which translation fits?', ['(1,−2) m', '(5,4) m', '(−1,2) m'], 2, 'Subtract the rotated source centre from the target centre.'),
    item('corridor', 'when-icp-fails', 'Which observation best resolves movement along a straight corridor?', ['More points on the same smooth wall', 'A surveyed target at an identifiable corner', 'A lower stopping tolerance for the fit'], 1, 'A unique point adds evidence in a direction the wall alone leaves weak.'),
    item('deskew', 'lidar-slam-and-loop-closure', 'What operation accounts for motion within a sweep?', ['Deskew individual returns by their timestamps', 'Apply one endpoint correction to all sweeps', 'Reduce point count by equal-size voxels'], 0, 'A timed pose puts each return in the common scan frame.'),
  ],
  'terrain-and-surfaces': [
    item('ground-type-two', 'ground-filtering', 'Which event is a type II ground-filter error here?', ['A ground return is removed as shrub', 'A shrub point is admitted as ground', 'A roof point is identified as a roof'], 1, 'Type II here measures the admission of non-ground points to the ground class.'),
    item('canopy-gap', 'dtm-dsm-and-chm', 'A tree surface has height 120 m but the aligned terrain is nodata. What canopy height is supported?', ['120 m', '0 m', 'Nodata'], 2, 'Height above ground needs both values where the grids overlap.'),
    item('overhang', 'meshes-and-reconstruction', 'What can represent both top and underside of a bridge at the same map location?', ['A true 3D mesh with both surfaces', 'A denser single-height terrain grid', 'A larger terrain interpolation radius'], 0, 'A single-valued height surface has only one elevation per horizontal location.'),
  ],
  'scale-and-delivery': [
    item('compression-grid', 'compression-and-cloud-formats', 'What determines the rounding bound before lossless LAZ compression?', ['HTTP range size', 'LAS coordinate scale', 'Octree maximum depth'], 1, 'Nearest rounding changes a decoded coordinate by at most half a scale step.'),
    item('tile-edge', 'compression-and-cloud-formats', 'How should a 3 m radius filter process the inside of a tile near a seam?', ['Discard points within 3 m of the seam', 'Increase coordinate scale near the seam', 'Read at least a 3 m outside buffer before cropping'], 2, 'The buffer restores neighbours needed by the filter.'),
    item('closer-view', 'tiling-lod-and-web-rendering', 'What happens to a tile’s projected error as distance halves in the lesson model?', ['It doubles', 'It halves', 'It stays fixed'], 0, 'Projected error is proportional to the inverse of distance.'),
  ],
  'applications-and-change': [
    item('hidden-bank', 'forestry-and-archaeology', 'What evidence supports an interpreted bank under forest?', ['A bright area in a return intensity image', 'A canopy peak along the expected route', 'A low ridge repeating in checked ground transects'], 2, 'Ground profiles and repeatable local relief support the shape.'),
    item('water-speed', 'coasts-and-bathymetry', 'What speed belongs in the simple in-water delay calculation?', ['c divided by refractive index', 'c multiplied by refractive index', 'The vacuum speed c'], 0, 'Light travels more slowly in water by the index factor in this model.'),
    item('stable-control', 'infrastructure-surveying-and-robotics', 'Where should controls be placed for a bridge deformation survey?', ['Only on the deck being tested', 'On stable features outside the moving part', 'On passing objects at the same range'], 1, 'Stable control keeps alignment from removing the actual deformation.'),
    item('single-cell-lod', 'change-detection-and-uncertainty', 'A cell drops 0.14 m and its justified threshold is 0.18 m. How should it be reported?', ['Confirmed erosion', 'Confirmed stability', 'Lowering below the detection threshold'], 2, 'The measured change is smaller than the uncertainty threshold.'),
  ],
};

export function unitReview(id, title) {
  return { id: id + '-review', title: 'Review ' + title.toLowerCase(), questions: units[id] };
}

export const capstone = {
  id: 'wren-hollow-survey-review',
  title: 'Review the Wren Hollow survey',
  description: 'Review a fictional survey in a local east, north, up frame. Benchmarked height zero is common to both dates.',
  task: `Write a reproducible recommendation on Wren Hollow’s delivery. Use metres, pulse counts and the common local east, north, up frame. The evidence below is synthetic.

| Evidence | Values |
| --- | --- |
| Target | USGS Lidar Base Specification 2025 rev. A, quality level 2 |
| Pulse density | North tile 7.6 pulses/m², south tile 1.8 pulses/m². South tile records 4.0 point returns/m². |
| Independent height differences | +0.04, −0.06, +0.08, −0.02 m in non-vegetated check locations |
| Relative vertical differences | Smooth surface 0.05 m RMSD, shared swath +0.03, −0.07, +0.05 m |
| Flight model | Height 1,000 m above ground, off-nadir angle 20°, range scatter 0.02 m, pointing scatter 0.2 mrad, vertical GNSS scatter 0.03 m |
| Ground filter | 18 m window, slope 0.15 m/m, elevation threshold 0.50 m. Cross-sections show part of the 0.6 m bank missing and 0.3 m scrub included. |
| Wall fit | 0.03 m pair RMSE over 65 of 200 source points. Independent corner is 0.70 m away along the wall. |
| Repeat lane cutting | Aligned 1 m² cells change −0.24, −0.12 and +0.21 m, with independent centred epoch scatters 0.05 and 0.08 m. |

1. Calculate the density and relative and absolute accuracy results that the evidence permits. Identify checks requiring more coverage or evidence.
2. Show the vertical uncertainty calculation at 20° and explain how it relates to measured accuracy.
3. Describe a ground-filter comparison that could preserve the bank without admitting scrub. Include labelled validation transects on the slope and under canopy.
4. Explain whether the wall fit is ready to use and propose a repeatable alignment and held-out check.
5. Calculate the 95% level of detection. Flag lane cells that exceed it and report their signed net volume as a sum over detected cells. Describe what extra evidence a volume uncertainty estimate would need.
6. Outline a Point Data Abstraction Library (PDAL) or Open3D pipeline. List input metadata, stage parameters, intermediate outputs, nodata handling and the evidence you would archive.`,
  criteria: [
    'Count the south tile’s 1.8 pulses/m² against the 2 pulses/m² threshold and distinguish pulse and point density. Compute about 0.055 m check-point RMSE and 0.053 m overlap RMSD. These observations alone do not verify the entire delivery.',
    'Show range, pointing and satellite-position terms in metres and combine them to obtain about 0.081 m vertical scatter. Keep systematic effects and independent validation in the report.',
    'Use a labelled transect to compare both error types and retain comparable outputs for at least two parameter settings. Preserve raw observations.',
    'Report the 32.5% matched source fraction and 0.70 m held-out error. Test a distinctive control or starting alignment and use a separate target for verification.',
    'Use a threshold near 0.185 m. Flag −0.24 and +0.21 m and report −0.03 m³ across those two 1 m² cells. Note spatial correlation and remaining unsupported areas before interpreting a site-wide volume.',
    'Supply a replayable operation order with units, reference datum, parameters, validation and intermediate exports.',
  ],
  questions: [
    item('south-tile', 'airborne-footprint-and-density', 'Which result describes the south tile against the QL2 density criterion?', ['Pass using 4.0 returns/m²', 'Below threshold at 1.8 pulses/m²', 'Above threshold at 1.8 pulses/m²'], 1, 'The criterion is 2 pulses/m². Point returns can count the same pulse more than once.'),
    item('absolute-check', 'accuracy-precision-resolution', 'What is the approximate independent vertical RMSE from the four check locations?', ['0.010 m', '0.200 m', '0.055 m'], 2, 'Square the four residuals, average, and take the square root of 0.003 m².'),
    item('flight-budget', 'error-budgets-and-uncertainty', 'What vertical scatter does the flight model predict at 20°?', ['0.081 m', '0.121 m', '0.200 m'], 0, 'The root-sum-square of 0.0188, 0.0728 and 0.0300 m is about 0.081 m.'),
    item('wall-fit', 'when-icp-fails', 'What does the held-out corner imply?', ['Accept based on 0.03 m pair error', 'Check along-wall alignment before accepting', 'Ignore the corner because it was not fitted'], 1, 'The independent 0.70 m error shows a useful constraint the fit missed.'),
    item('lane-cells', 'change-detection-and-uncertainty', 'Which absolute changes exceed the calculated 95% threshold?', ['All three', 'Only 0.24 m', '0.24 m and 0.21 m'], 2, '1.96 × √(0.05² + 0.08²) is about 0.185 m.'),
  ],
};
