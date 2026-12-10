import { concept, example, math, practice, question, reading } from './lesson.js';
import { sources as s } from './sources.js';

export const pointData = [
  reading({
    id: 'what-a-point-cloud-holds', title: 'What a point cloud holds',
    summary: 'Read a cloud as measurements, attributes and the metadata that gives them meaning.',
    intuition: 'The Wren Hollow delivery contains 40 GB of points. A coordinate triplet alone cannot tell the analyst whether a point lies on the bank or on a branch.',
    concepts: [
      concept('Points carry measurements and labels', 'A point record stores a position and may include echo strength, detection order, acquisition time and a class label such as ground. Measurement and classification come from different steps. A classification can change when a survey is processed again.'),
      concept('Metadata locates the whole cloud', 'A coordinate reference system (CRS) says how coordinates relate to the Earth. A vertical datum describes the reference used for heights. A local engineering survey can instead set a benchmark to a known height and declare its axes and units. Keep these descriptions with the cloud when exporting a subset.'),
      concept('Inspect a sample before processing everything', 'The file header describes the stored records. Compare declared bounds with the site, check coordinate units and time, and count classes and return types. A missing datum or offset matters for every point even if the cloud looks right by itself.'),
    ],
    sources: [s.las, s.pdalLas, s.lbs],
  }),
  practice({
    id: 'point-records-and-las', title: 'Read a LAS point record',
    summary: 'Decode stored coordinates and audit return, class and reference metadata.',
    prerequisites: ['what-a-point-cloud-holds'], illustration: true,
    intuition: 'A Wren Hollow east coordinate appears as the integer 123456 in storage and 501234.56 m in a viewer. The header makes the two descriptions agree.',
    concepts: [
      concept('Decode coordinates with the header', math`LAS is the American Society for Photogrammetry and Remote Sensing (ASPRS) lidar exchange format. Coordinates use signed 32-bit integers. For each axis, $x=i_x s_x+o_x$, where $x$ and offset $o_x$ are in coordinate units, stored integer $i_x$ is unitless and scale $s_x$ is coordinate units per count. Rounding to the nearest integer changes a coordinate by at most half its scale, provided the integer fits.`),
      concept('Inspect fields and reference records', 'LAS 1.4 point data record formats 6–10 store return number, number of returns, classification, flags, scan angle and Global Positioning System (GPS) time. Optional fields vary by format. Variable Length Records (VLRs) and Extended Variable Length Records can carry metadata such as coordinate system definitions in Well-Known Text (WKT). Examples of class codes are 1 unclassified, 2 ground, 3–5 vegetation, 6 building, 7 low noise, 9 water and 18 high noise. Classification flags carry separate information such as withheld points.'),
      concept('Pick a container that preserves needed metadata', 'LAZ compresses LAS records losslessly. E57 is common for terrestrial scans and can carry scan poses and images. Polygon File Format (PLY) and Point Cloud Data (PCD) are useful for geometry workflows. Verify which fields and reference metadata survive when moving between formats.'),
    ],
    examples: [example('Read the east coordinate', 'With scale 0.01 m and offset 500,000 m, 123456 × 0.01 m + 500,000 m = 501,234.56 m. Rounding introduced at most 0.005 m of east error. If the same record says return 2 of 3 and class 5, it is the second detected echo of its pulse and is labelled high vegetation.')],
    applications: 'With the Point Data Abstraction Library (PDAL) command line installed and a local LAS or LAZ file, run `pdal info --metadata survey.laz` and `pdal info --stats survey.laz`. Compare the spatial reference, scales, bounds and classification counts with the documentation. The Point Cloud Library (PCL) tutorials show PCD input when a desktop geometry workflow uses that format.',
    questions: [
      question('A z field stores −135 at scale 0.01 m and offset 50 m. What height is decoded?', '−135 × 0.01 m + 50 m = 48.65 m.'),
      question('A point is last of three and carries classification 5. What can you infer from those fields?', 'It is the last detected echo of the pulse and is labelled high vegetation. Its return order supplies no independent ground confirmation.'),
    ],
    sources: [s.las, s.pdalLas, s.pcl],
  }),
  practice({
    id: 'frames-and-rigid-transforms', title: 'Transform points between frames',
    relevance: 'Optional refresher · [Coordinate Systems · Geodetic and ECEF](#course/coordinate-systems-transformations/geodetic-and-ecef).',
    summary: 'Compose rotation and translation in order and distinguish ellipsoidal and physical heights.',
    prerequisites: ['point-records-and-las', 'direct-georeferencing'],
    intuition: 'The wall scans use local tripod coordinates. Each scan needs a known rotation and shift before the points can share the Wren Hollow map.',
    concepts: [
      concept('Rotate in place, then move the origin', math`A rigid transform preserves distances. With column vectors, $\mathbf p_m=\mathbf R\mathbf p_s+\mathbf t$. The source and map point vectors $\mathbf p_s$ and $\mathbf p_m$ and translation $\mathbf t$ are in metres. The rotation matrix $\mathbf R$ is dimensionless. An orthogonal rotation has perpendicular unit axes and preserves orientation. Write source and destination beside each transform.`),
      concept('Use a fourth coordinate to compose transforms', math`Append a 1 to a point column. A homogeneous $4\times4$ matrix $\mathbf T$ places $\mathbf R$ in its upper left, $\mathbf t$ in the upper right and $(0,0,0,1)$ in its last row. Multiplication then performs rotation and translation together. The rightmost matrix acts first, so use map-from-body times body-from-scanner. A direction uses last coordinate 0, keeping translation from moving the direction arrow.`),
      concept('Use a height datum conversion where needed', math`An ellipsoid is a smooth model of Earth. The geoid is an equipotential reference surface related to mean sea level. Ellipsoidal height $h$, orthometric height $H_o$ and geoid height $N$ follow $h=H_o+N$ in metres for compatible reference systems. A local site translation does not generally correct a geoid that varies across the map. Use a documented vertical reference and transformation grid where required.`),
    ],
    examples: [example('Turn and place a tripod point', 'Point (2,0,1) m turned +90° around up becomes (0,2,1) m. Adding (10,20,3) m gives (10,22,4) m. If the shift went first, the intermediate (12,20,4) m would rotate to (−20,12,4) m. The order changes the map coordinate.')],
    applications: 'Use a copy before calling Open3D’s `cloud.transform(T)`, which updates the geometry. Use Point Data Abstraction Library (PDAL) `filters.reprojection` with explicit input and output spatial references for a coordinate reference conversion. Verify a known point after either operation.',
    lab: 'cloud3d', labOptions: { initialMode: 'elevation' },
    labPrompt: 'Rotate view azimuth to see the same cloud, then change transform yaw to turn the observations in the site frame. Compare the reported coordinates.',
    questions: [
      question('What does +90° yaw followed by (3,0,2) m translation do to (0,1,0) m?', 'Yaw gives (−1,0,0) m. Add the translation to get (2,0,2) m.'),
      question('Ellipsoidal height is 56 m and geoid height is −18 m. What is orthometric height?', 'Use Hₒ = h − N = 56 m − (−18 m) = 74 m.'),
    ],
    sources: [s.reprojection, s.openCloud, s.lbs],
  }),
  practice({
    id: 'density-spacing-and-indexing', title: 'Measure density and index points',
    relevance: 'Optional refresher · [Computational Geometry · Nearest and range queries](#course/computational-geometry/nearest-and-range-queries).',
    summary: 'Choose an area or volume measure and use a spatial index to find nearby samples.',
    prerequisites: ['frames-and-rigid-transforms'], illustration: true,
    intuition: 'A wall patch is dense in the scan while the stream bank is sparse. A single count per tile hides this contrast. Neighbourhood searches will behave differently in the two places.',
    concepts: [
      concept('Match the denominator to the question', 'Use points per square metre for a mapped area and points per cubic metre for a sampled volume. If several points came from each pulse, point density exceeds pulse density. For uniform sampling the nominal pulse spacing is the reciprocal square root of pulse density. Actual gaps depend on coverage and scan pattern.'),
      concept('Find a fixed count or fixed physical region', 'A k-nearest search gives the k closest samples. Its reach grows where the cloud is sparse. A radius search gives all samples within a fixed distance, so it can return very few or none. Pick the physical scale first when the result must describe the same feature size across the cloud.'),
      concept('Skip whole regions with a spatial index', 'A k-d tree splits points recursively by coordinate, often around a median. A query can skip cells farther away than its search limit. An octree splits a 3D cube into eight children and is useful for hierarchical tiling. A voxel hash maps regular grid cells to their occupants. All three trade memory and construction time for repeated query work. For balanced low-dimensional trees, nearest queries are often much faster than scanning every point. The worst case can still visit every point.'),
    ],
    examples: [example('Compare nominal and actual spacing', 'An 80 m² tile with 320 pulses and 480 returns has 4 pulses/m² and 6 points/m². Nominal pulse spacing is 1/√4 = 0.50 m. If the stream removes all observations from one 3 m patch, a 1 m radius search at its centre can still be empty.')],
    lab: 'filters', labOptions: { initialMethod: 'radius' },
    labPrompt: 'Change the radius and inspect the neighbour count for a dense wall sample and a sparse isolated sample.',
    questions: [
      question('What nominal spacing corresponds to 16 pulses/m²?', '1/√16 = 0.25 m. It represents the nominal spacing, so check actual gaps as well.'),
      question('Which query keeps the physical support fixed when comparing local slope at a dense wall and a sparse verge?', 'Use a fixed-radius query and report or reject sites with too few neighbours.'),
    ],
    sources: [s.usgs, s.pcl, s.openCloud],
  }),
];

export const cleaning = [
  reading({
    id: 'why-clean-points', title: 'Why clean points?',
    summary: 'Distinguish removing suspicious observations from reducing redundant samples.',
    intuition: 'A wall face has dense overlapping scans. A distant bird gives one isolated point above it. Reducing the wall samples and flagging the bird address different problems.',
    concepts: [
      concept('Flag points with evidence', 'An outlier disagrees with the expected pattern. It can come from noise, multiple reflections, or a real isolated feature. A sparse power line can resemble a set of outliers. Keep observations and flags until a reviewer can check both types.'),
      concept('Reduce redundant detail at a stated scale', 'Downsampling uses fewer points while preserving enough geometry for a purpose. A voxel is a 3D grid cell. Keeping one representative per occupied cell reduces dense overlap. The size of the cell controls how much small detail can merge.'),
      concept('Prepare to describe shapes locally', 'Use nearby points to estimate whether a patch resembles a line, a plane, or a less ordered cluster. The same point can have different neighbours at different scales. Check the result around edges before using it to classify or align a cloud.'),
    ],
    sources: [s.outlier, s.openCloud, s.pcl],
  }),
  practice({
    id: 'downsampling-and-outlier-filters', title: 'Downsample and remove outliers',
    summary: 'Compare voxel representatives, statistical distance thresholds and fixed-radius neighbour counts.',
    prerequisites: ['why-clean-points', 'density-spacing-and-indexing'],
    intuition: 'A threshold that flags isolated returns near a wall can also flag real points at the edge of coverage. The team needs a way to count both outcomes.',
    concepts: [
      concept('Use a voxel representative that matches the task', 'A voxel centroid is the average coordinate of the samples in a cell. It reduces noise but can create a point between two surfaces and can lose source attributes. Selecting the original point nearest the centroid keeps a measured point. Random sampling preserves density differences in expectation. Poisson-disk sampling spreads retained points by enforcing a minimum separation.'),
      concept('Statistical and radius filters ask different questions', 'Statistical outlier removal computes each point’s mean distance to k nearest neighbours, then flags means above the global mean plus a chosen multiple of their standard deviation. A radius filter instead flags a point when fewer than a chosen count of other points lie within a fixed radius. Both can reject valid sparse returns. Test boundaries and low-density surfaces separately.'),
      concept('Keep the audit trail', 'Point Data Abstraction Library (PDAL) filters.outlier can flag noise as LAS class 7. Preserve raw inputs and compare the flagged layer with known surfaces. Open3D offers voxel downsampling and statistical or radius outlier removal. Point Cloud Library (PCL) offers VoxelGrid and StatisticalOutlierRemoval for native pipelines.'),
    ],
    examples: [example('Decide which filter flags a ledge', 'Mean neighbour distance over a tile is 0.20 m with standard deviation 0.05 m. With multiplier 2, the cutoff is 0.30 m. A ledge sample with 0.33 m mean distance is flagged. A 0.50 m radius test requiring three other points keeps it if it has four nearby points. Inspect the point in context before deleting it.')],
    lab: 'filters',
    labPrompt: 'Compare statistical and radius modes on the same wall section. Lower the distance multiplier and count true and false flags. Then increase voxel size and inspect where centroids replace the wall face.',
    questions: [
      question('For mean neighbour distance 0.15 m, scatter 0.04 m and multiplier 2.5, what is the statistical cutoff?', '0.15 m + 2.5 × 0.04 m = 0.25 m.'),
      question('Two equally weighted points on different panels fall in one cell at heights 0 m and 0.20 m. Where is the centroid height?', 'Their average is 0.10 m, between the panels. An observed representative can preserve an actual panel measurement.'),
    ],
    sources: [s.outlier, s.openCloud, s.pcl],
  }),
  reading({
    id: 'covariance-and-principal-directions', title: 'Covariance and principal directions',
    summary: 'Read the spread of centred coordinates along and across a local patch.',
    prerequisites: ['downsampling-and-outlier-filters'],
    intuition: 'Four points sit along a horizontal ledge. After subtracting their average position, they spread along the ledge and barely move across it.',
    concepts: [
      concept('Centre the neighbourhood before measuring spread', 'Take each coordinate minus its mean. The covariance matrix holds averages of products of these centred coordinates. The diagonal entries are variances in square metres, while an off-diagonal entry describes how two coordinates vary together. A slanted strip can have nonzero east–north covariance.'),
      concept('Find axes that expose the shape', 'An eigenvector is a direction the covariance matrix scales without tilting. Its eigenvalue gives the variance along that direction when the vector has unit length. Sort largest first. A line has one large spread, a plane has two, and a compact cluster can have three similar spreads.'),
      concept('Check weak and repeated directions', 'A neighbourhood with fewer than three non-collinear points cannot determine a unique plane. Nearly equal small eigenvalues make the weakest direction unstable. Inspect the geometry and number of samples before using the direction.'),
    ],
    sources: [s.openCloud, s.pcl],
  }),
  practice({
    id: 'normals-and-local-geometry', title: 'Estimate normals and shape features',
    summary: 'Use the least-spread direction to estimate a normal and check sensitivity to the neighbourhood.',
    prerequisites: ['covariance-and-principal-directions'],
    intuition: 'The bank face needs a direction perpendicular to its surface so the registration can measure offsets across it.',
    concepts: [
      concept('Fit the direction with the least scatter', 'A normal is a unit vector perpendicular to a surface. For a patch close to a plane, the smallest covariance eigenvalue has the direction with the least spread, which is perpendicular to the fitted plane. Both signs describe the same plane. For terrain products that use an up-facing convention, orient normals toward up. For sensor-facing views orient them toward the recorded scanner position.'),
      concept('Measure how well a plane fits', math`Let $\lambda_1\ge\lambda_2\ge\lambda_3$ be the covariance eigenvalues in square metres. Surface variation is $\lambda_3/(\lambda_1+\lambda_2+\lambda_3)$ if the sum is positive. Linearity is $(\lambda_1-\lambda_2)/\lambda_1$, planarity is $(\lambda_2-\lambda_3)/\lambda_1$ and scattering is $\lambda_3/\lambda_1$ when $\lambda_1>0$. These dimensionless descriptors describe shape at the chosen scale. A small surface variation can also come from an almost linear patch, which does not define a strong plane normal.`),
      concept('Test the neighbourhood scale', 'A tiny neighbourhood can fit individual noise samples. A broad one can straddle adjacent surfaces. With Open3D’s estimate_normals, a hybrid search limits both distance and number of neighbours. Estimate at two physical scales and see where normals are stable enough for the downstream task.'),
    ],
    examples: [example('Read a flat patch', 'Points at (±1,0,0) and (0,±1,0) m have mean (0,0,0). Their covariance diagonal is (0.5,0.5,0) m² and off-diagonals are zero. The least-spread axis is vertical, so choose (0,0,1) as the up-facing normal. Planarity is (0.5 − 0)/0.5 = 1 and surface variation is zero.')],
    lab: 'cloud3d', labOptions: { initialMode: 'normals' },
    labPrompt: 'Use the normal view and increase the neighbourhood count. Compare arrows on the bank and near a forest or building edge.',
    questions: [
      question('Which normal fits a vertical plane with constant east coordinate?', 'Either sign of the east unit vector fits. Choose orientation based on the sensor or the product convention.'),
      question('For covariance eigenvalues 4, 2 and 0.2 m², what is surface variation?', '0.2/(4 + 2 + 0.2) ≈ 0.032. Most spread lies in the first two directions.'),
    ],
    sources: [s.openCloud, s.pcl],
  }),
  practice({
    id: 'segmentation-and-classification', title: 'Segment and classify',
    summary: 'Group points using geometry, then attach class names with independent evidence.',
    prerequisites: ['normals-and-local-geometry'],
    intuition: 'A roof and a paved pad both form planes, but each needs a different label in the map.',
    concepts: [
      concept('Find a patch that agrees with a model', math`Random sample consensus (RANSAC) repeatedly fits a model to a small random sample, then counts inliers within a distance tolerance. A plane needs three non-collinear points. With confidence $p$, inlier fraction $w$ and sample size $s$, independent trials need at least $\lceil\log(1-p)/\log(1-w^s)\rceil$ draws under the ideal sampling model. Fractions are dimensionless and $s$ is a count. Reject degenerate samples and refine a good model over its inliers.`),
      concept('Group points with compatible neighbours', 'Region growing starts from a seed and extends to nearby points whose normals and distances meet limits. Euclidean clustering groups points linked by short distances. Density-based spatial clustering of applications with noise (DBSCAN) grows clusters from dense cores and can leave sparse points unassigned. A linking threshold can bridge two separate objects, especially where sampling is uneven.'),
      concept('Assign meaning after grouping', 'Segmentation makes patches or clusters. Classification gives them labels such as LAS ground (2), building (6) or vegetation (3–5). Use evidence such as height above ground, surface roughness, size and return pattern. Assess each class using labelled samples from outside the fitting set. Point Cloud Library (PCL) tutorials demonstrate model fitting and clustering separately.'),
    ],
    examples: [example('Set a plane trial budget', 'If half the points belong to the plane, a random triple is all inliers with chance 0.5³ = 0.125. The chance of missing the plane in n independent draws is 0.875ⁿ. For at most 0.01 miss probability, take the ceiling of log(0.01)/log(0.875) = 35 trials. This budget assumes usable triples and a correct inlier fraction.')],
    lab: 'cloud3d',
    labPrompt: 'Compare class and return encodings, then move the slice across a building return and a cluster of tree returns. Use the exact table to find points where first return and class tell different stories.',
    questions: [
      question('Why should a large isolated horizontal plane 3 m above the local ground not automatically get class 2?', 'The fit finds a plane. Its height and isolation can indicate a roof, and class assignment needs that context.'),
      question('What happens to the RANSAC trial count as the fraction of plane inliers falls, at fixed confidence and sample size?', 'A random triple is less likely to contain only inliers, so the required count rises.'),
    ],
    sources: [s.pcl, s.las],
  }),
];

export const registration = [
  reading({
    id: 'aligning-overlapping-scans', title: 'Aligning overlapping scans',
    summary: 'Follow the measurements that connect several scans of a wall.',
    illustration: true,
    intuition: 'Six tripod scans see parts of the same retaining wall. Each reports positions relative to its own tripod. A corner visible in two scans can link them.',
    concepts: [
      concept('Find features the scans share', 'Registration puts scans in one frame. A correspondence is a pair of observations intended to represent the same part of a surface. Start with survey targets, distinctive corners or a reasonable pose guess. Two views can sample different parts of a feature, so inspect the overlap.'),
      concept('Move one cloud as a rigid body', 'Fit a rotation and translation to bring matching features together. Keep distances inside each scan unchanged. When tracks see only a straight smooth wall, the wall can constrain movement across its face and leave movement along it uncertain.'),
      concept('Link repeated views when the scanner moves', 'Odometry estimates changes in pose between successive observations. Small errors can accumulate into drift along a route. A loop closure recognises a place seen earlier and adds a link to help correct these accumulated errors.'),
    ],
    sources: [s.icp, s.loam, s.pcl],
  }),
  practice({
    id: 'icp-registration', title: 'Align scans with ICP',
    relevance: 'Optional refresher · [Probability & Statistics · Least squares](#course/probability-statistics-data-analysis/least-squares).',
    summary: 'Alternate correspondence search with a rigid fit and interpret the residual and match fraction.',
    prerequisites: ['aligning-overlapping-scans', 'normals-and-local-geometry'],
    intuition: 'The far wall scan starts close to the map scan but is shifted. A program can pair nearby points and estimate a correction.',
    concepts: [
      concept('Alternate pairing and fitting', 'Iterative closest point (ICP) transforms the moving source, pairs each eligible point with its nearest fixed target, then fits a correction and repeats. Point-to-point fitting minimises the sum of squared Euclidean distances of the current pairs. A distance gate or trimming can exclude some pairs. Set an iteration limit and watch for small changes in the objective or pose.'),
      concept('Fit the rotation around the paired centroids', 'For fixed pairs, least squares minimises squared residuals. Subtract each paired cloud’s centroid, then use the correlations of centred pairs to find a rotation. Singular value decomposition (SVD) factors the correlation matrix into direction bases and strengths. Match the bases while requiring a proper rotation rather than a reflection. For translation, subtract the rotated source centroid from the target centroid. In 2D the rotation angle can be recovered from the summed cross and dot products of the centred pairs.'),
      concept('Compare normal-based and distance-based measures', 'Point-to-plane fitting minimises squared projections of the pair offsets along target normals. For small pose changes, linearise the projections and solve for a correction. Flat surfaces can be well matched across the plane with little constraint along it. Report root-mean-square error (RMSE) over matched pairs with the match fraction, threshold, source–target direction and iteration settings. The lab displays Euclidean pair RMSE for all methods so the readout is comparable. That is a different quantity from the point-to-plane objective.'),
    ],
    examples: [example('Follow a fixed pairing around one corner', 'Source (0,0), (2,0), (0,2) m matches target (3,−1), (3,1), (1,−1) m. Turning source offsets +90° aligns their directions. The source centroid (2/3,2/3) turns into (−2/3,2/3) m. The target centroid is (7/3,−1/3) m. Their difference is (3,−1) m. That rotation and shift give zero residual for these fixed pairs.')],
    applications: 'After loading two clouds with matching units and estimating an initial 4×4 source-to-target pose, use Open3D `registration_icp(source, target, 0.30, init, estimator)` for a 0.30 m gate. Choose the point-to-plane estimator only after estimating target normals. Inspect the returned transformation, fitness and inlier error. In Open3D 0.19, fitness divides inlier correspondences by the number of source points. Empty correspondence sets return zero for both fitness and inlier error. Treat that zero error as missing fit evidence. Point Data Abstraction Library (PDAL) `filters.icp` can produce transform metadata in a pipeline. Check which input is fixed and keep a common origin for large map coordinates.',
    lab: 'icp',
    labPrompt: 'Advance the iteration on the corner. Follow the dashed pairs and the residual curve, then compare point-to-point and point-to-plane.',
    questions: [
      question('Two fixed pairs have residual lengths 0.10 m and 0.30 m. What is their RMSE?', '√[(0.10² + 0.30²)/2] ≈ 0.224 m.'),
      question('What translation fits two paired centroids (1,2) and (4,2) m when rotation is zero?', 'Target centroid minus source centroid gives (3,0) m.'),
    ],
    sources: [s.icp, s.openIcpCode, s.pdalIcp, s.pcl],
  }),
  practice({
    id: 'when-icp-fails', title: 'Diagnose ICP failure',
    summary: 'Use constraints and independent checks to find incorrect but low-residual alignments.',
    prerequisites: ['icp-registration'],
    intuition: 'A corridor fit brings the scans close across the wall while leaving metres of possible movement along it. A painted target could resolve that remaining shift.',
    concepts: [
      concept('A local search starts from the pose you give it', 'Iterative closest point (ICP) can settle into a local minimum where nearby pose changes fail to improve the fit. The basin of convergence is the range of starting conditions that lead to a particular solution. Large initial shifts, repeated features and symmetric rooms can lead to incorrect pairings.'),
      concept('Ask which directions the data constrain', 'Parallel walls resist shifts perpendicular to them. Sliding along them can leave nearly the same point-to-plane error. A corner, an end wall or a target can constrain that direction. With partial overlap, reject implausible pairs using a distance gate or trim large residuals, then check how many pairs remain. Trimming can also remove informative but difficult areas.'),
      concept('Move coarse to fine and hold back evidence', 'Use measured targets, navigation or distinctive feature matches to start near the expected pose. Fit broad structure before narrow details. Validate using check targets or features kept out of fitting. Compare alignment variants and report a failure if the remaining observations cannot distinguish the poses.'),
    ],
    examples: [example('Read a small error with poor evidence', 'Fit A has pair error 0.04 m over 180 of 200 source samples and a held-out target error 0.07 m. Fit B has 0.02 m over 60 of 200 and a held-out error of 0.95 m. The match fractions are 90% and 30%. Prefer A if the check target and overlap are representative, and inspect the rejected samples before accepting it.')],
    lab: 'icp', labOptions: { initialScene: 'corridor', initialMethod: 'plane', initialShift: 2 },
    labPrompt: 'Inspect the final corridor iteration. Compare the point-to-plane root-mean-square error with the straight-line pair gaps and the known pose error. Switch to the corner and see which movement directions its geometry constrains.',
    questions: [
      question('A scan pair sees only flat pavement. Which translation is weakly constrained by point-to-plane fitting?', 'Translation parallel to the pavement changes point-to-plane distances very little. Add vertical features or external control.'),
      question('What independent measurement would reveal a one-bay slide along a wall of repeated doors?', 'Check a unique surveyed target or distinctive endpoint that was withheld from the fit.'),
    ],
    sources: [s.icp, s.pcl],
  }),
  practice({
    id: 'lidar-slam-and-loop-closure', title: 'Build a map while moving',
    relevance: 'Optional refresher · [Robotics · SLAM](#course/robotics-autonomous-systems/slam), [Robotics · Frames and transforms](#course/robotics-autonomous-systems/frames-and-transforms).',
    summary: 'Explain scan-to-map motion estimation, deskew and the effect of loop closure on drift.',
    prerequisites: ['when-icp-fails'],
    intuition: 'A survey cart circles Wren Hollow’s bridge. Its estimated track misses the point where it started, although it parks against the same marker.',
    concepts: [
      concept('Estimate poses and build the map together', 'Simultaneous localisation and mapping (SLAM) estimates the path and map together. Odometry registers each scan against the previous scan or a nearby map. Lidar odometry and mapping (LOAM) uses edge and planar features to constrain motion at different rates. A fast odometry estimate can initialise the slower map fit.'),
      concept('Put measurements in a common instant', 'A moving instrument gathers a sweep over a finite time. Assign each return a pose from its own time and transform it into a shared scan frame. This is deskewing. A mistimed trajectory can bend straight walls.'),
      concept('Correct drift using verified revisits', 'A pose graph stores poses as nodes and relative measurements as edges. A loop edge links a later observation to an earlier place. Optimisation adjusts poses to agree with the measured edges, weighting them by confidence. Similar streets can create false matches, so verify candidate loops. The lab redistributes the final offset along the route as a simple illustration of the effect.'),
    ],
    examples: [example('Redistribute a measured loop gap', 'An 80-step path returns to its start with estimated offset (0.8,−0.4) m. A teaching correction subtracts a fraction of the gap proportional to progress. At step 20 it subtracts (0.20,−0.10) m, and at step 80 it subtracts the full gap. Closing the endpoint leaves some intermediate errors. A pose graph can apply different corrections according to the available constraints.')],
    lab: 'slam',
    labPrompt: 'Raise heading bias, then turn on loop closure. Compare the endpoint and the largest error along the path.',
    questions: [
      question('A 100-step loop has estimated endpoint offset (1.0,0.6) m. What does a proportional correction subtract at step 25?', 'One quarter of the gap, (0.25,0.15) m.'),
      question('Why can aligning scans after a drive leave a curved wall in the output?', 'Returns within each scan were observed at different poses. Deskew using their acquisition times before treating the scan as rigid.'),
    ],
    sources: [s.loam, s.icp],
  }),
];
