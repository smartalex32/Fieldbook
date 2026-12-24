import { concept, example, math, practice, question, reading } from './lesson.js';
import { sources as s } from './sources.js';

export const pointData = [
  reading({
    id: 'what-a-point-cloud-holds', title: 'What a point cloud holds',
    summary: 'Read a cloud as measurements, attributes and the metadata that gives them meaning.',
    intuition: 'A box of old photos is far more useful when the backs say who, where and when. A point cloud is similar. The Wren Hollow file holds 40 GB of points. Three numbers alone cannot tell the analyst whether a point lies on the bank or on a branch, or where in the world it is.',
    figureAfter: 'Points carry measurements and labels',
    conceptFigures: { 'Metadata locates the whole cloud': 'same-numbers-two-places', 'Inspect a sample before processing everything': 'check-first' },
    concepts: [
      concept('Points carry measurements and labels', 'A point record stores a position and may include echo strength, detection order, acquisition time and a class label such as ground. Measurement and classification come from different steps.\n\nA classification can change when a survey is processed again.'),
      concept('Metadata locates the whole cloud', '**Metadata** is information about the data. For a point cloud, the most important piece says what the coordinates mean. A coordinate reference system (CRS) says how coordinates relate to the Earth. A vertical datum says what heights are measured from.\n\nA small site survey can instead pick a benchmark, a fixed mark with a known height, and state its own axes and units. Keep these descriptions with the cloud when exporting a subset.'),
      concept('Inspect a sample before processing everything', 'The file header is a short description at the start of the file. Compare the area it claims to cover with the site, check coordinate units and time, and count classes and return types.\n\nA missing datum or offset matters for every point even if the cloud looks right by itself.'),
    ],
    sources: [s.las, s.pdalLas, s.lbs],
  }),
  practice({
    id: 'point-records-and-las', title: 'Read a LAS point record',
    summary: 'Decode stored coordinates and audit return, class and reference metadata.',
    intuition: 'A shop may store every price as a whole number of pence and add the decimal point only on the label. Nothing is lost, and whole numbers are easy to store. LAS files do this with coordinates. One Wren Hollow point is stored as 123456, yet the viewer shows 501,234.56 m. The file header holds the rule that links the two.',
    figureAfter: 'Decode coordinates with the header',
    conceptFigures: { 'Inspect fields and reference records': 'one-record', 'Pick a container that preserves needed metadata': 'squeeze-not-round' },
    prerequisites: ['what-a-point-cloud-holds'],
    concepts: [
      concept('Decode coordinates with the header', math`LAS is the American Society for Photogrammetry and Remote Sensing (ASPRS) lidar exchange format. It stores each coordinate as a whole number that can be positive or negative and takes 32 bits. To get the coordinate back, multiply by a scale and add an offset: $x=i_x s_x+o_x$. Here $x$ and offset $o_x$ are in coordinate units, such as metres. The stored whole number $i_x$ has no unit, and the scale $s_x$ is the size of one step.

Rounding to the nearest integer changes a coordinate by at most half its scale, provided the integer fits.`),
      concept('Inspect fields and reference records', 'Besides its position, each LAS 1.4 point (record formats 6–10) stores its return number, the number of returns, its class, some flags, the scan angle and the time from the Global Positioning System (GPS).\n\nOptional fields vary by format. Variable Length Records (VLRs) and Extended Variable Length Records can carry extra information. One example is the coordinate system, written in a standard form called Well-Known Text (WKT).\n\nThe class is a code number. Common ones are 1 unclassified, 2 ground, 3–5 low, medium and high vegetation, 6 building, 7 low noise, 9 water and 18 high noise.\n\nClassification flags carry separate information such as points that should not be used.'),
      concept('Pick a container that preserves needed metadata', 'A LAZ file is a LAS file made smaller without losing anything.\n\nE57 is common for terrestrial scans and can carry scan poses and images. Polygon File Format (PLY) and Point Cloud Data (PCD) are useful for geometry workflows. Verify which fields and reference metadata survive when moving between formats.'),
    ],
    examples: [example('Read the east coordinate', 'With scale 0.01 m and offset 500,000 m, 123456 × 0.01 m + 500,000 m = 501,234.56 m. Rounding introduced at most 0.005 m of east error. If the same record says return 2 of 3 and class 5, it is the second detected echo of its pulse and is labelled high vegetation.')],
    applications: 'With the Point Data Abstraction Library (PDAL) command line installed and a local LAS or LAZ file, run `pdal info --metadata survey.laz` and `pdal info --stats survey.laz`. Compare the spatial reference, scales, bounds and classification counts with the documentation. The Point Cloud Library (PCL) tutorials show PCD input when a desktop geometry workflow uses that format.',
    lab: 'cloud3d',
    labPrompt: 'Drag the point slider and read the record of each ringed point. Find a point that is echo 1 of 2 or 1 of 3, then its later echo below it. Then colour the cloud by echo order and compare it with the class.',
    labModelNote: 'The patch is made up and has about 1000 points. A real file holds many more points and more fields for each one. One noise point is below the ground near 24 m north. The other is 48 m up and off the scale.',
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
    intuition: 'Take two steps forward and then turn left, and you end up somewhere other than if you turn first and then step. The order matters. The wall scans at Wren Hollow each use their own tripod as the starting point. Every scan needs a known turn and a known shift, in the right order, before the points can share one map.',
    figureAfter: 'Rotate in place, then move the origin',
    conceptFigures: { 'Use a fourth coordinate to compose transforms': 'four-by-four', 'Use a height datum conversion where needed': 'three-heights' },
    prerequisites: ['point-records-and-las', 'direct-georeferencing'],
    concepts: [
      concept('Rotate in place, then move the origin', math`A **rigid transform** turns and shifts points without stretching them, so all distances stay the same. Write each point as a column of numbers. Then $\mathbf p_m=\mathbf R\mathbf p_s+\mathbf t$. The source and map point vectors $\mathbf p_s$ and $\mathbf p_m$ and translation $\mathbf t$ are in metres.

The rotation matrix $\mathbf R$ is dimensionless. Its columns are the new axes, each of length 1 and at right angles to the others.

Always write down which frame a transform goes from and which it goes to.`),
      concept('Use a fourth coordinate to compose transforms', math`Append a 1 to a point column.

A $4\times4$ matrix $\mathbf T$, called homogeneous, holds $\mathbf R$ in its upper left, $\mathbf t$ in the upper right and $(0,0,0,1)$ in its last row. Multiplication then performs rotation and translation together.

The rightmost matrix acts first, so use map-from-body times body-from-scanner.

A direction uses last coordinate 0, keeping translation from moving the direction arrow.`),
      concept('Use a height datum conversion where needed', math`Satellites measure height from an **ellipsoid**, a smooth, slightly flattened ball that stands for the Earth. Maps usually give height from the **geoid**, an uneven surface close to mean sea level. Water at rest would settle along it.

The two are linked by $h=H_o+N$, all in metres. $h$ is the ellipsoidal height, $H_o$ is the height above the geoid, called orthometric height, and $N$ is the height of the geoid above the ellipsoid. $N$ is negative where the geoid lies below.

A local site translation does not generally correct a geoid that varies across the map. Use a documented vertical reference and transformation grid where required.`),
    ],
    examples: [example('Turn and place a tripod point', 'Point (2,0,1) m turned +90° around up becomes (0,2,1) m. Adding (10,20,3) m gives (10,22,4) m. If the shift went first, the intermediate (12,20,4) m would rotate to (−20,12,4) m. The order changes the map coordinate.')],
    applications: 'Use a copy before calling Open3D’s `cloud.transform(T)`, which updates the geometry. Use Point Data Abstraction Library (PDAL) `filters.reprojection` with explicit input and output spatial references for a coordinate reference conversion. Verify a known point after either operation.',
    lab: 'frames',
    labPrompt: 'The wall turns by 90° and then shifts by 10 m east and 20 m north. Its marked corner lands at (10, 22). Change the order of the two steps. Where does the corner land now, and what happened to the shift?',
    labModelNote: 'Only the turn about the vertical axis is shown. A full 3D pose has two more turns. The height shift is fixed at 3 m.',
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
    intuition: 'To find the nearest café you look at your own part of town, not at every café in the country. A good index lets a program do the same with points. At Wren Hollow one wall is crowded with points while the stream bank has few. A single average would hide that, and a search for neighbours behaves differently in the two places.',
    figureAfter: 'Skip whole regions with a spatial index',
    conceptFigures: { 'Match the denominator to the question': 'pulses-and-points', 'Find a fixed count or fixed physical region': 'nearest-or-radius' },
    prerequisites: ['frames-and-rigid-transforms'],
    concepts: [
      concept('Match the denominator to the question', 'Use points per square metre for a mapped area and points per cubic metre for a sampled volume. If several points came from each pulse, point density exceeds pulse density.\n\nFor uniform sampling the nominal pulse spacing is one divided by the square root of the pulse density.\n\nActual gaps depend on coverage and scan pattern.'),
      concept('Find a fixed count or fixed physical region', 'A k-nearest search gives a fixed number, k, of the closest points. Its reach grows where the cloud is sparse.\n\nA radius search gives all samples within a fixed distance, so it can return very few or none.\n\nPick the physical scale first when the result must describe the same feature size across the cloud.'),
      concept('Skip whole regions with a spatial index', 'A spatial index sorts points by place before any question is asked. There are three common kinds.\n\nA **k-d tree** cuts the points into two halves, then cuts each half again, and so on. A query can skip cells farther away than its search limit.\n\nAn **octree** splits a 3D cube into eight children and is useful for storing large clouds in tiles.\n\nA **voxel hash** lays a regular grid of small cubes over the points and lists what each cube holds.\n\nAll three cost some memory and time to build, and pay it back when many searches follow. A search is usually much faster than checking every point, though in the worst case it can still visit them all.'),
    ],
    examples: [example('Compare nominal and actual spacing', 'An 80 m² tile with 320 pulses and 480 returns has 4 pulses/m² and 6 points/m². Nominal pulse spacing is 1/√4 = 0.50 m. If the stream removes all observations from one 3 m patch, a 1 m radius search at its centre can still be empty.')],
    lab: 'filters', labOptions: { initialMethod: 'radius' },
    labPrompt: 'The ringed point is on the dense wall face. Note how many neighbours its circle holds. Then choose the point alone in the air. Widen the circle until that point has a neighbour. What radius did it need?',
    labModelNote: 'The section is made up, with 14 planted strays. A real search uses an index to avoid measuring the distance to every point.',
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
    intuition: 'Tidying a drawer involves two different jobs. You throw out what does not belong, and you keep one of the ten identical pens. Cleaning a point cloud is the same. At Wren Hollow a distant bird has left one stray point in the sky, and overlapping scans have covered a wall with far more points than anyone needs. These are different problems.',
    figureAfter: 'Flag points with evidence',
    conceptFigures: { 'Reduce redundant detail at a stated scale': 'one-per-cell', 'Prepare to describe shapes locally': 'scale-changes-shape' },
    concepts: [
      concept('Flag points with evidence', 'An **outlier** is a point that disagrees with the expected pattern. It can come from noise, multiple reflections, or a real isolated feature.\n\nA sparse power line can resemble a set of outliers. Keep observations and flags until a reviewer can check both types.'),
      concept('Reduce redundant detail at a stated scale', '**Downsampling** uses fewer points while preserving enough geometry for a purpose.\n\nA **voxel** is a small cube in a 3D grid. Keeping one representative per occupied cell reduces dense overlap.\n\nThe size of the cell controls how much small detail can merge.'),
      concept('Prepare to describe shapes locally', 'Use nearby points to estimate whether a patch resembles a line, a plane, or a less ordered cluster.\n\nThe same point can have different neighbours at different scales. Check the result around edges before using it to classify or align a cloud.'),
    ],
    sources: [s.outlier, s.openCloud, s.pcl],
  }),
  practice({
    id: 'downsampling-and-outlier-filters', title: 'Downsample and remove outliers',
    summary: 'Compare voxel representatives, statistical distance thresholds and fixed-radius neighbour counts.',
    intuition: 'A teacher looking for a lost child on a school trip might ask two questions. Is anyone much farther from the others than usual? Does anyone have fewer than three classmates nearby? The answers can differ. Point filters ask the same two questions, and both can point at a real ledge at the edge of the Wren Hollow wall.',
    figureAfter: 'Statistical and radius filters ask different questions',
    conceptFigures: { 'Use a voxel representative that matches the task': 'centroid-between', 'Keep the audit trail': 'flag-not-delete' },
    prerequisites: ['why-clean-points', 'density-spacing-and-indexing'],
    concepts: [
      concept('Use a voxel representative that matches the task', 'A voxel centroid is the average coordinate of the samples in a cell. It reduces noise but can create a point between two surfaces and can lose extra values such as echo strength.\n\nSelecting the original point nearest the centroid keeps a measured point.\n\nRandom sampling keeps crowded places crowded. Poisson-disk sampling spreads the kept points out by setting a smallest distance between them.'),
      concept('Statistical and radius filters ask different questions', 'A **statistical filter** works out, for each point, the average distance to its nearest few neighbours. It then flags points whose value is unusually large: above the average for the whole cloud plus a chosen number of standard deviations. That chosen number is the multiplier.\n\nA **radius filter** instead flags a point when fewer than a chosen count of other points lie within a fixed radius.\n\nBoth can reject valid sparse returns. Test boundaries and low-density surfaces separately.'),
      concept('Keep the audit trail', 'Point Data Abstraction Library (PDAL) filters.outlier can flag noise as LAS class 7. Preserve raw inputs and compare the flagged layer with known surfaces.\n\nOpen3D, a free library for working with 3D data, offers voxel downsampling and statistical or radius outlier removal. Point Cloud Library (PCL) offers VoxelGrid and StatisticalOutlierRemoval for programs written in C++.'),
    ],
    examples: [example('Decide which filter flags a ledge', 'Mean neighbour distance over a tile is 0.20 m with standard deviation 0.05 m. With multiplier 2, the cutoff is 0.30 m. A ledge sample with 0.33 m mean distance is flagged. A 0.50 m radius test requiring three other points keeps it if it has four nearby points. Inspect the point in context before deleting it.')],
    lab: 'filters',
    labPrompt: 'At 1.0 spread above average, all 14 strays are caught and no real point is lost. Raise the setting to 3 and count again. Then choose one point for each box and widen the boxes to 1 m. Look for averages that sit where nothing was measured.',
    labModelNote: 'The strays are planted, so the lab can count mistakes. In a real survey a reviewer has to check which flagged points are wires, twigs or birds.',
    questions: [
      question('For mean neighbour distance 0.15 m, scatter 0.04 m and multiplier 2.5, what is the statistical cutoff?', '0.15 m + 2.5 × 0.04 m = 0.25 m.'),
      question('Two equally weighted points on different panels fall in one cell at heights 0 m and 0.20 m. Where is the centroid height?', 'Their average is 0.10 m, between the panels. An observed representative can preserve an actual panel measurement.'),
    ],
    sources: [s.outlier, s.openCloud, s.pcl],
  }),
  reading({
    id: 'covariance-and-principal-directions', title: 'Covariance and principal directions',
    summary: 'Read the spread of centred coordinates along and across a local patch.',
    intuition: 'Drop a handful of dry spaghetti and a handful of rice. Without looking at single pieces you can tell that one pile is long and thin and the other round. A few numbers can say the same about a patch of points. Four points along a ledge at Wren Hollow are spread out along it and hardly at all across it.',
    figureAfter: 'Find axes that expose the shape',
    conceptFigures: { 'Centre the neighbourhood before measuring spread': 'centre-first', 'Check weak and repeated directions': 'any-tilt-fits' },
    prerequisites: ['downsampling-and-outlier-filters'],
    concepts: [
      concept('Centre the neighbourhood before measuring spread', 'Take each coordinate minus its mean.\n\nThe **covariance matrix** is a small square table that sums up the spread. The numbers on its diagonal are the variances, the average squared distance from the centre along each axis, in square metres. The other numbers say how two coordinates change together.\n\nIn a strip that slants from south-west to north-east, points farther east are also farther north. Its east–north covariance is positive.'),
      concept('Find axes that expose the shape', 'We want the directions in which the patch is spread most and least. These are called the **eigenvectors** of the covariance matrix. They are at right angles to each other.\n\nEach one comes with an **eigenvalue**, the variance along that direction. Sort them with the largest first.\n\nA line has one large spread, a plane has two, and a compact cluster can have three similar spreads.'),
      concept('Check weak and repeated directions', 'Three points fix a plane only if they do not lie in one straight line. With fewer than that, many planes fit equally well.\n\nWhen the two smallest eigenvalues are nearly equal, a little noise can swing the weakest direction a long way. Inspect the geometry and number of samples before using the direction.'),
    ],
    sources: [s.openCloud, s.pcl],
  }),
  practice({
    id: 'normals-and-local-geometry', title: 'Estimate normals and shape features',
    summary: 'Use the least-spread direction to estimate a normal and check sensitivity to the neighbourhood.',
    intuition: 'Stand a pencil upright on a table and it points straight away from the surface. Move it to a slope and it leans. The direction of that pencil is called the normal. Finding it for each point on the Wren Hollow bank tells the program which way the surface faces, and that later helps it to line up scans.',
    figureAfter: 'Fit the direction with the least scatter',
    conceptFigures: { 'Measure how well a plane fits': 'three-shapes', 'Test the neighbourhood scale': 'too-small-too-wide' },
    prerequisites: ['covariance-and-principal-directions'],
    concepts: [
      concept('Fit the direction with the least scatter', 'A normal is a unit vector perpendicular to a surface. Points on a nearly flat patch spread widely along it and hardly at all across it. So the direction of least spread, the one with the smallest eigenvalue, is the normal.\n\nA normal and its opposite describe the same plane, so a rule is needed to choose one. For ground, pick the one that points up. For walls, pick the one that points towards the scanner.'),
      concept('Measure how well a plane fits', math`Let $\lambda_1\ge\lambda_2\ge\lambda_3$ be the three eigenvalues, the spreads in square metres, largest first. Compare them to name the shape.

Surface variation is $\lambda_3/(\lambda_1+\lambda_2+\lambda_3)$ if the sum is positive.

Linearity is $(\lambda_1-\lambda_2)/\lambda_1$, planarity is $(\lambda_2-\lambda_3)/\lambda_1$ and scattering is $\lambda_3/\lambda_1$ when $\lambda_1>0$.

These plain numbers have no units. They are high for a line, a plane and a clump in that order.

A small surface variation can also come from an almost linear patch, which does not define a strong plane normal.`),
      concept('Test the neighbourhood scale', 'A tiny neighbourhood can fit individual noise samples. A broad one can straddle adjacent surfaces.\n\nWith Open3D’s estimate_normals, a hybrid search limits both distance and number of neighbours. Estimate at two physical scales and see where normals are stable enough for the downstream task.'),
    ],
    examples: [example('Read a flat patch', 'Points at (±1,0,0) and (0,±1,0) m have mean (0,0,0). Their covariance diagonal is (0.5,0.5,0) m² and off-diagonals are zero. The least-spread axis is vertical, so choose (0,0,1) as the up-facing normal. Planarity is (0.5 − 0)/0.5 = 1 and surface variation is zero.')],
    lab: 'normals',
    labPrompt: 'With a circle of 0.3 m, the dots follow the noise. Widen it to 0.6 m and the flat parts settle down. Then widen it to 2 m and move to 4.5 m, the foot of the bank. Why does the arrow point between the two surfaces?',
    labModelNote: 'This is a 2D section, so a line takes the place of a plane. The truth is known only because the section is made up.',
    questions: [
      question('Which normal fits a vertical plane with constant east coordinate?', 'Either sign of the east unit vector fits. Choose orientation based on the sensor or the product convention.'),
      question('For covariance eigenvalues 4, 2 and 0.2 m², what is surface variation?', '0.2/(4 + 2 + 0.2) ≈ 0.032. Most spread lies in the first two directions.'),
    ],
    sources: [s.openCloud, s.pcl],
  }),
  practice({
    id: 'segmentation-and-classification', title: 'Segment and classify',
    summary: 'Group points using geometry, then attach class names with independent evidence.',
    intuition: 'Sorting a box of toy bricks takes two steps. First you put together the pieces that go together, then you say what each pile is. A computer sorts points in the same two steps. A roof and a paved pad at Wren Hollow both come out as flat patches, yet one must be called a building and the other the ground.',
    figureAfter: 'Find a patch that agrees with a model',
    conceptFigures: { 'Group points with compatible neighbours': 'bridge-by-one-point', 'Assign meaning after grouping': 'same-plane-two-names' },
    prerequisites: ['normals-and-local-geometry'],
    concepts: [
      concept('Find a patch that agrees with a model', math`Random sample consensus (RANSAC) is a method of guessing and checking. It picks a few points at random, fits a shape such as a plane to them, and counts how many other points lie close to it. Points that are close enough are called **inliers**. After many tries, the shape with the most inliers wins.

A plane needs three points that are not in one line.

How many tries are enough? Let $p$ be the chance of success you want, $w$ the share of points that belong to the shape and $s$ the number of points in each sample. You need at least $\lceil\log(1-p)/\log(1-w^s)\rceil$ tries. The marks ⌈ ⌉ mean “round up”.

Throw away samples that cannot fix the shape, such as three points in a line. Once a good shape is found, fit it again to all of its inliers.`),
      concept('Group points with compatible neighbours', '**Region growing** starts from one point and keeps adding neighbours that are close and face nearly the same way.\n\n**Euclidean clustering** joins all points that are linked by short distances. Density-based spatial clustering of applications with noise (DBSCAN) grows groups out from crowded spots and can leave lone points out of any group.\n\nA linking threshold can bridge two separate objects, especially where sampling is uneven.'),
      concept('Assign meaning after grouping', '**Segmentation** makes patches or groups. **Classification** gives them labels such as LAS ground (2), building (6) or vegetation (3–5). Use evidence such as height above ground, surface roughness, size and return pattern.\n\nAssess each class using labelled samples from outside the fitting set.\n\nPoint Cloud Library (PCL) tutorials demonstrate model fitting and clustering separately.'),
    ],
    examples: [example('Set a plane trial budget', 'If half the points belong to the plane, a random triple is all inliers with chance 0.5³ = 0.125. The chance of missing the plane in n independent draws is 0.875ⁿ. For at most 0.01 miss probability, take the ceiling of log(0.01)/log(0.875) = 35 trials. This budget assumes usable triples and a correct inlier fraction.')],
    lab: 'patches',
    labPrompt: 'Step through the tries. The band moves each time, and the best line so far changes at tries 2, 6, 15 and 24. Then set “close enough” to 0.02 m. Why do fewer ground points agree now?',
    labModelNote: 'A 2D section stands in for planes in 3D. The random picks are the same each time. The 99% figure needs the share of ground points, 40 of 70, which a real job has to guess.',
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
    intuition: 'To join two holiday photos into one wide picture, you look for something that is in both, such as a church tower, and slide one photo until the towers match. Scans are joined in the same way. Six tripod scans at Wren Hollow each see part of one retaining wall, a wall that holds back a bank of earth. A corner seen in two of them can link them.',
    figureAfter: 'Find features the scans share',
    conceptFigures: { 'Move one cloud as a rigid body': 'slide-along', 'Link repeated views when the scanner moves': 'drift-and-loop' },
    concepts: [
      concept('Find features the scans share', '**Registration** puts scans into one frame. A **correspondence** is a pair of observations intended to represent the same part of a surface. Start with survey targets, distinctive corners or a reasonable pose guess.\n\nTwo views can sample different parts of a feature, so inspect the overlap.'),
      concept('Move one cloud as a rigid body', 'Fit a rotation and translation to bring matching features together. Keep distances inside each scan unchanged.\n\nIf the scans show only a straight smooth wall, they fix how far the scan is from the wall. They do not fix where it is along the wall.'),
      concept('Link repeated views when the scanner moves', '**Odometry** estimates changes in pose between successive observations. Small errors can accumulate into drift along a route.\n\nA **loop closure** recognises a place seen earlier and adds a link to help correct these accumulated errors.'),
    ],
    sources: [s.icp, s.loam, s.pcl],
  }),
  practice({
    id: 'icp-registration', title: 'Align scans with ICP',
    relevance: 'Optional refresher · [Probability & Statistics · Least squares](#course/probability-statistics-data-analysis/least-squares).',
    summary: 'Alternate correspondence search with a rigid fit and interpret the residual and match fraction.',
    intuition: 'Lay a sheet of tracing paper over a drawing, nearly in place. You nudge it, look again, and nudge it once more until the lines fall on top of each other. Iterative closest point, or ICP, lines up two scans with the same patient steps. A far scan of the Wren Hollow wall starts close to the map scan but is shifted and slightly turned.',
    figureAfter: 'Alternate pairing and fitting',
    conceptFigures: { 'Fit the rotation around the paired centroids': 'centre-turn-shift', 'Compare normal-based and distance-based measures': 'gap-and-plane-gap' },
    prerequisites: ['aligning-overlapping-scans', 'normals-and-local-geometry'],
    concepts: [
      concept('Alternate pairing and fitting', 'Iterative closest point (ICP) works on a moving scan, the source, and a fixed scan, the target. It repeats two steps. First it pairs each source point with the nearest target point. Then it finds the turn and shift that bring the pairs closest together, and moves the source.\n\nPoint-to-point fitting makes the sum of the squared pair distances as small as possible.\n\nSome pairs are wrong. A **distance gate** drops pairs that are too far apart, and **trimming** drops the worst share of them.\n\nStop when the scan hardly moves any more, or after a set number of rounds.'),
      concept('Fit the rotation around the paired centroids', 'Once the pairs are chosen, the best turn and shift can be worked out directly. Take away each cloud’s **centroid**, its average position, so that only the turn is left to find.\n\nIn 3D, singular value decomposition (SVD) finds that turn from the table of products of paired coordinates. Check that the answer is a real rotation and not a mirror image.\n\nThe shift is the target centroid minus the turned source centroid.'),
      concept('Compare normal-based and distance-based measures', '**Point-to-plane** fitting counts only the part of each gap that crosses the target surface, measured along its normal. Points may then slide along a wall while the fit pulls them onto it. That often needs fewer rounds. On flat surfaces, though, little holds the scan in place along the plane.\n\nReport root-mean-square error (RMSE) over matched pairs with the match fraction, threshold, source–target direction and iteration settings.\n\nThe chart in the lab shows the full pair distance for every method, so that the curves can be compared.'),
    ],
    examples: [example('Follow a fixed pairing around one corner', 'Source (0,0), (2,0), (0,2) m matches target (3,−1), (3,1), (1,−1) m. Turning source offsets +90° aligns their directions. The source centroid (2/3,2/3) turns into (−2/3,2/3) m. The target centroid is (7/3,−1/3) m. Their difference is (3,−1) m. That rotation and shift give zero residual for these fixed pairs.')],
    applications: 'After loading two clouds with matching units and estimating an initial 4×4 source-to-target pose, use Open3D `registration_icp(source, target, 0.30, init, estimator)` for a 0.30 m gate. Choose the point-to-plane estimator only after estimating target normals. Inspect the returned transformation, fitness and inlier error. In Open3D 0.19, fitness divides inlier correspondences by the number of source points. Empty correspondence sets return zero for both fitness and inlier error. Treat that zero error as missing fit evidence. Point Data Abstraction Library (PDAL) `filters.icp` can produce transform metadata in a pipeline. Check which input is fixed and keep a common origin for large map coordinates.',
    lab: 'icp',
    labPrompt: 'Step through the rounds and watch the pair lines shrink. Point to point stops 0.17 m from the right place. Change to point to plane and go to its last round. Then set the wrong turn to 12° and the wrong shift to 1.2 m, and compare the two methods again.',
    labModelNote: 'Points lie 0.5 m apart in both scans and never at the same spots, so the gap between pairs cannot reach zero. The search stops after 20 rounds at most.',
    questions: [
      question('Two fixed pairs have residual lengths 0.10 m and 0.30 m. What is their RMSE?', '√[(0.10² + 0.30²)/2] ≈ 0.224 m.'),
      question('What translation fits two paired centroids (1,2) and (4,2) m when rotation is zero?', 'Target centroid minus source centroid gives (3,0) m.'),
    ],
    sources: [s.icp, s.openIcpCode, s.pdalIcp, s.pcl],
  }),
  practice({
    id: 'when-icp-fails', title: 'Diagnose ICP failure',
    summary: 'Use constraints and independent checks to find incorrect but low-residual alignments.',
    intuition: 'In a hotel corridor where every door looks the same, you can be quite sure how far you are from each wall and still stop at the wrong room. A scan can make the same mistake. A fit of a plain corridor at Wren Hollow matches the walls very well, yet it may be metres off along them. One painted target would settle it.',
    figureAfter: 'Ask which directions the data constrain',
    conceptFigures: { 'A local search starts from the pose you give it': 'wrong-valley', 'Move coarse to fine and hold back evidence': 'held-back-target' },
    prerequisites: ['icp-registration'],
    concepts: [
      concept('A local search starts from the pose you give it', 'Iterative closest point (ICP) only ever makes small improvements. It is like walking downhill in fog: you stop in the first dip, which may not be the lowest one. Such a dip is called a **local minimum**.\n\nThe **basin of convergence** is the set of starting positions that lead to the same answer.\n\nLarge initial shifts, repeated features and rooms that look the same from both ends can lead to wrong pairs.'),
      concept('Ask which directions the data constrain', 'Parallel walls stop shifts perpendicular to them. Sliding along them can leave nearly the same point-to-plane error.\n\nA corner, an end wall or a target can constrain that direction.\n\nWith partial overlap, reject implausible pairs using a distance gate or trim large residuals, then check how many pairs remain.\n\nTrimming can also remove informative but difficult areas.'),
      concept('Move coarse to fine and hold back evidence', 'Use measured targets, navigation or distinctive feature matches to start near the expected pose. Fit broad structure before narrow details.\n\nValidate using check targets or features kept out of fitting. Compare several possible fits. If the evidence cannot tell them apart, say so.'),
    ],
    examples: [example('Read a small error with poor evidence', 'Fit A has pair error 0.04 m over 180 of 200 source samples and a held-out target error 0.07 m. Fit B has 0.02 m over 60 of 200 and a held-out error of 0.95 m. The match fractions are 90% and 30%. Prefer A if the check target and overlap are representative, and inspect the rejected samples before accepting it.')],
    lab: 'icp', labOptions: { initialScene: 'corridor', initialMethod: 'plane', initialShift: 2, initialTurn: 0 },
    labPrompt: 'Go to the last round. The gap across the walls is about 1 cm, yet the scan is about 2 m from its true place. In which direction is it free to slide? Then change the place to the walls with a corner and go to the last round again.',
    labModelNote: 'Points lie 0.5 m apart in both scans and never at the same spots. The search stops after 20 rounds at most. A real survey would need check points to find the true error.',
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
    intuition: 'Walk through a strange town counting your steps and turns, and your idea of where you are slowly goes wrong. Then you pass the café you started from, and you can correct your whole mental map. A survey cart circling the Wren Hollow bridge does this. Its worked-out track misses the start, although it is parked at the same marker.',
    figureAfter: 'Correct drift using verified revisits',
    conceptFigures: { 'Estimate poses and build the map together': 'edges-and-planes', 'Put measurements in a common instant': 'bent-wall' },
    prerequisites: ['when-icp-fails'],
    concepts: [
      concept('Estimate poses and build the map together', 'Simultaneous localisation and mapping (SLAM) estimates the path and map together. Odometry registers each scan against the previous scan or a nearby map.\n\nLidar odometry and mapping (LOAM) picks out sharp edges and flat patches in each scan. A quick, rough estimate of the motion runs all the time, and a slower and more careful fit to the map corrects it.'),
      concept('Put measurements in a common instant', 'A moving instrument gathers a sweep over a finite time. Give each return the pose from its own instant, then move all returns into one shared frame. This is called **deskewing**.\n\nA mistimed trajectory can bend straight walls.'),
      concept('Correct drift using verified revisits', 'A **pose graph** is a network. Each node is a pose, and each link, or edge, is a measured step between two poses.\n\nA loop edge links a later observation to an earlier place. The program then adjusts all the poses so that they agree as well as possible with the links, trusting the better links more.\n\nSimilar streets can create false matches, so verify candidate loops.\n\nThe lab uses a simpler version. It shares out the final gap evenly along the route, and it can first share out the turn error found at the revisit.'),
    ],
    examples: [example('Redistribute a measured loop gap', 'An 80-step path returns to its start with estimated offset (0.8,−0.4) m. A teaching correction subtracts a fraction of the gap proportional to progress. At step 20 it subtracts (0.20,−0.10) m, and at step 80 it subtracts the full gap. Closing the endpoint leaves some intermediate errors. A pose graph can apply different corrections according to the available constraints.')],
    lab: 'slam',
    labPrompt: 'Raise the turn error to 0.30° and note the worst error. Then share out the gap. The ends meet, but the worst error grows. Last, share out the turn as well. Which part of the error can the return to the start never reveal? Set the turn error to 0 to see it alone.',
    labModelNote: 'Every step has the same error, so sharing it out evenly works very well. Real errors vary, and a pose graph spreads the correction by how far each link can be trusted.',
    questions: [
      question('A 100-step loop has estimated endpoint offset (1.0,0.6) m. What does a proportional correction subtract at step 25?', 'One quarter of the gap, (0.25,0.15) m.'),
      question('Why can aligning scans after a drive leave a curved wall in the output?', 'Returns within each scan were observed at different poses. Deskew using their acquisition times before treating the scan as rigid.'),
    ],
    sources: [s.loam, s.icp],
  }),
];
