import { concept, example, math, practice, question, reading } from './lesson.js';
import { sources as s } from './sources.js';

export const terrain = [
  reading({
    id: 'from-points-to-surfaces', title: 'From points to surfaces',
    summary: 'Choose a surface that answers a terrain, canopy or structure question.',
    intuition: 'Lay a bed sheet over a room full of furniture and you see the shape of the tables and chairs, not of the floor. A map that joins the treetops at Wren Hollow does the same and hides the low bank. The trees there stand 20 m above it. So the first question is always which surface the map should show.',
    figureAfter: 'Ask which height belongs on the map',
    conceptFigures: { 'Choose how to join the measurements': 'grid-or-triangles', 'Give the product a reference': 'datum-shift' },
    concepts: [
      concept('Ask which height belongs on the map', 'Three products answer different questions:\n- A **digital terrain model (DTM)** estimates the bare ground.\n- A **digital surface model (DSM)** follows the top of whatever is there: treetops, roofs or open ground.\n- A **canopy height model (CHM)** is the surface minus the terrain. Over trees, it gives their height.\n\nRoofs stand above the terrain too, so leave buildings out if the product is meant to describe trees.'),
      concept('Choose how to join the measurements', 'A **raster** stores one value for each square of a regular grid.\n\nA triangular surface joins nearby points to make faces. Both can fill gaps according to assumptions about the shape between returns.\n\nLeave blanks where the measurements are too far apart to support a useful estimate.'),
      concept('Give the product a reference', 'Terrain and surface heights need the same units, coordinate frame and height datum before subtraction. The Wren Hollow bank is so low that a small difference between height references, or a grid shifted by one square, could hide it.\n\nRecord where the data came from and what a blank means.'),
    ],
    sources: [s.noaa101, s.usgs, s.syllabus],
  }),
  practice({
    id: 'ground-filtering', title: 'Separate ground from everything else',
    summary: 'Tune a ground classifier against low earthworks, vegetation and sloping ground.',
    intuition: 'Press your hand down through long grass and it stops at the soil. A ground filter tries to do this for a whole valley: ignore the leaves and find what lies beneath. At Wren Hollow that is delicate. The bank is only about 0.6 m high, and a filter that removes every bump of that size removes the very thing the survey is looking for.',
    figureAfter: 'Use a neighbourhood to propose terrain',
    conceptFigures: { 'Compare two families of ground filters': 'cloth-upside-down', 'Measure both kinds of classification error': 'two-mistakes' },
    prerequisites: ['from-points-to-surfaces', 'segmentation-and-classification'],
    concepts: [
      concept('Use a neighbourhood to propose terrain', 'Lay a grid over the points and keep the lowest height in each square. Then make two passes. In the first, each square takes the lowest height among its neighbours. In the second, each takes the highest. Narrow tall things such as trees disappear, while wide shapes keep their size. This is called a **morphological opening**, and the width of the neighbourhood is the window.\n\nA progressive filter repeats this with wider and wider windows. After each one, points that stand too far above the result are marked as objects. The limit allows a little more height where the window is wide, because the ground itself may slope.\n\nA broad window can flatten steep or narrow ground features.'),
      concept('Compare two families of ground filters', 'Simple Morphological Filter (SMRF) works in this way. In the Point Data Abstraction Library (PDAL), check its slope, its largest window, its height threshold and which returns it uses.\n\nCloth Simulation Filter (CSF) turns the cloud upside down and lets an idealised cloth drape across it. Points close to the cloth become ground. The result depends on how fine and how stiff the cloth is and on how close is close enough.\n\nBoth methods need care near steep banks and under dense vegetation.'),
      concept('Measure both kinds of classification error', 'A filter can go wrong in two ways:\n- **Type I**: real ground is thrown out as an object.\n- **Type II**: an object is kept as ground.\n\nReport both as counts or shares. Check them along marked lines, called transects, that cross the bank, the slope and the trees.\n\nThe lab uses one slice through the valley and a simplified rule, so its settings show the trade-off and are not values to copy.'),
    ],
    examples: [example('Keep the bank and inspect the scrub', 'At a cell, the proposed ground is 100.00 m. With a final 0.40 m elevation allowance, a 100.55 m true bank point is rejected and 100.30 m scrub is accepted. Increasing the allowance to 0.60 m recovers the bank and still admits the scrub. Use a smaller or better matched window and review the transect instead of treating one tolerance as a universal fix.')],
    lab: 'terrain',
    labPrompt: 'Look at the cross. It is real ground that the filter lost. It sits on the enclosure bank. Lower the slope allowed to 0 and more of the bank goes, on both sides. Then raise the height allowed to 1.0 m. The bank comes back, but so do low plants. Can you find a setting that keeps the bank and no plants?',
    labModelNote: 'One strip through the valley stands in for a full cloud. The rule is simplified, and the truth is known only because the valley is made up.',
    questions: [
      question('A classifier drops 8 of 80 known ground samples. What is its type I error rate under this lesson’s convention?', '8/80 = 10% of known ground points were rejected.'),
      question('Why can raising the allowed slope preserve a bank and admit more shrub points?', 'The filter permits a larger height rise relative to its estimated terrain. Some raised shrub points now meet the same rule.'),
    ],
    sources: [s.smrf, s.csf, s.syllabus],
  }),
  practice({
    id: 'dtm-dsm-and-chm', title: 'Grid terrain, surface and canopy height',
    relevance: 'Optional refresher · [Computer Vision · Sampling and quantization](#course/computer-vision-image-processing/sampling-and-quantization), [GIS · DEMs and terrain analysis](#course/gis/gis-dems-terrain-analysis).',
    summary: 'Choose cell size and interpolation rules and preserve coverage limits in derived height products.',
    intuition: 'A weather map shows a temperature for every town, though there are only a few weather stations. The rest is filled in from the nearest ones. Height grids are filled in the same way. At Wren Hollow, some squares hold ground points from both sides of a ditch and others hold none at all, so someone has to decide how to fill them and when to leave a blank.',
    figureAfter: 'Pick a method and search support',
    conceptFigures: { 'Match grids and declare special surfaces': 'shifted-grids', 'Carry nodata through the workflow': 'empty-is-not-zero' },
    prerequisites: ['ground-filtering'],
    concepts: [
      concept('Pick a method and search support', '**Binning** combines the points inside each square. Taking the highest point builds a digital surface model (DSM). Using only ground points gives a digital terrain model (DTM).\n\nInverse-distance weighting (IDW) averages nearby heights and lets the closer ones count for more.\n\nA triangulated irregular network (TIN) joins the points into triangles and reads heights off their flat faces.\n\nBoth interpolation methods need distance limits to avoid inventing a surface across wide gaps.'),
      concept('Match grids and declare special surfaces', 'Use the same projected frame, height reference, grid origin and spacing before subtracting the DTM from the DSM. A canopy height model (CHM) also needs a check that the top surface really is trees.\n\n**Breaklines** are surveyed lines that keep edges such as banks sharp.\n\n**Hydro-flattening** gives lakes and rivers a level surface in a terrain product. It does not show the riverbed.\n\nU.S. Geological Survey (USGS) Quality Level 2 lists a 1 m minimum digital elevation model cell size in its product table. A specification cell size alone does not guarantee that a narrow ditch is resolved.'),
      concept('Carry nodata through the workflow', 'A square without data is marked **nodata**. That is not the same as a height of zero.\n\nSet how many points a square needs, or how far away they may be, and keep the blanks blank when you subtract one grid from another. Check a few known profiles to see how much the grid has smoothed them.\n\nPoint Data Abstraction Library (PDAL) writers.gdal can output IDW, counts and other bands. The Geospatial Data Abstraction Library (GDAL) gdal_grid can interpolate a vector layer of height samples.'),
    ],
    examples: [example('Compute a canopy height and check its neighbour', 'At a matched grid cell, two ground points at distances 1 m and 2 m have heights 100 and 102 m. With inverse-square weights 1 and 0.25, the estimate is (100 + 0.25 × 102)/1.25 = 100.40 m. A canopy surface of 117.40 m gives 17.00 m height. If the next cell has no ground within the chosen radius, its derived height stays nodata.')],
    applications: 'For an optional local exercise, install PDAL with the GDAL writer and supply a projected, classified LAS or LAZ file. Save the pipeline below as `terrain.json` and run `pdal pipeline terrain.json`. The IDW band estimates ground height and the count band helps audit its support. GDAL can likewise read a local vector layer of ground samples and grid it with `gdal_grid -zfield z -a invdist:power=2:radius1=2:radius2=2:min_points=2:nodata=-9999 -tr 1 1 samples.gpkg terrain.tif`. Record grid bounds and coordinate reference when comparing outputs.\n\n```json\n[\n  {"type":"readers.las","filename":"classified.laz"},\n  {"type":"filters.expression","expression":"Classification == 2"},\n  {"type":"writers.gdal","filename":"dtm.tif","resolution":1,"radius":2,"output_type":"idw,count","nodata":-9999}\n]\n```',
    lab: 'terrain', labOptions: { initialSurface: 'canopy' },
    labPrompt: 'Find the blank squares near 31 m, where the trees hid the ground. Raise the grid square from 1 m to 4 m. The blanks disappear. Has the survey learned anything new about that ground? Go back to 1 m, change the second picture to the terrain and compare.',
    labModelNote: 'Each square uses the plain average of its ground points. Nothing is filled in from the neighbours. The truth is known only because the valley is made up.',
    questions: [
      question('Aligned grids show surface 53.5 m and bare terrain 48.0 m over a crown. What is canopy height?', '53.5 m − 48.0 m = 5.5 m.'),
      question('One grid treats empty cells as zero. What artefact could that create in a canopy-height difference?', 'Subtracting a false zero terrain can create a very tall false canopy. Preserve the empty-cell mask through subtraction.'),
    ],
    sources: [s.usgs, s.lbs, s.pdalGrid, s.gdal],
  }),
  practice({
    id: 'meshes-and-reconstruction', title: 'Build meshes from points',
    summary: 'Choose a reconstruction method for bare terrain, a wall or a closed object.',
    intuition: 'A tent is a set of poles with cloth stretched between them. The poles are measured points, and the cloth is a guess about everything in between. A terrain map at Wren Hollow needs only a cloth laid over the ground. The bridge needs more, because it has a top and an underside at the same place on the map.',
    figureAfter: 'Use a height surface for terrain',
    conceptFigures: { 'Use a true 3D method for overhangs': 'bridge-underside', 'Judge by the product and the evidence': 'smooth-but-unsupported' },
    prerequisites: ['dtm-dsm-and-chm', 'normals-and-local-geometry'],
    concepts: [
      concept('Use a height surface for terrain', 'A triangulated surface joins the points into triangles. For terrain it holds one height for each spot on the map, which is often called 2.5D.\n\n**Delaunay triangulation** is a rule for choosing the triangles. It works on the flat map and avoids long thin ones where it can. Each corner is then lifted to its measured height.\n\nCheck triangles that span voids and use breaklines when the surface needs an enforced edge.'),
      concept('Use a true 3D method for overhangs', 'Three methods can wrap points on all sides:\n\nAn **alpha shape** joins only points that are close enough together for a chosen size. Larger gaps stay open.\n\n**Ball pivoting** rolls a sphere of chosen radius across nearby samples to form triangles. It needs enough points and known normals.\n\n**Poisson reconstruction** finds a smooth closed surface that agrees with the normals. It also closes over places with no points at all.\n\nTrim those regions and check the result against samples.'),
      concept('Judge by the product and the evidence', 'An open terrain patch, a scanned bridge and a complete object call for different methods. Inspect holes, very long edges and the distance back to independent samples.\n\nA visually smooth render says little about measurement support.\n\nOpen3D exposes all three 3D methods, and Point Cloud Library (PCL) has separate surface tools.'),
    ],
    examples: [example('Interpolate one terrain triangle', 'Measured heights at (0,0), (2,0) and (0,2) m are 10, 12 and 14 m. At (0.5,0.5) m the triangle weights are 0.5, 0.25 and 0.25. The estimate is 0.5 × 10 + 0.25 × 12 + 0.25 × 14 = 11.5 m. A second height for the underside at the same horizontal point needs a different representation.')],
    lab: 'mesh',
    labPrompt: 'The mesh runs straight across the gorge, almost 8 m above its bed. Lower the longest side until the gorge stays open along the section. Then go down to 4 m. What else have you lost?',
    labModelNote: 'The triangles are flat and join points on the map, so this mesh cannot hold a wall or an overhang. The gorge and its points are made up.',
    questions: [
      question('What goes wrong if a terrain triangle spans a wide unmapped gorge?', 'It interpolates a plane across the gap and can invent heights over empty space. Use a support limit or preserve the void.'),
      question('Which input problem can cause a Poisson mesh to fill a plausible-looking but unsupported surface?', 'Missing samples leave the reconstruction to infer the surface. Check point coverage and normal orientation, and trim unsupported regions.'),
    ],
    sources: [s.reconstruction, s.pcl, s.gdal],
  }),
];

export const delivery = [
  reading({
    id: 'handling-billions-of-points', title: 'Handling billions of points',
    summary: 'Read only the region and amount of detail needed for the current task.',
    intuition: 'A paper atlas does not put every street on one page. It starts with the country, and you turn to the page for the town. Large point clouds are stored in the same way. Wren Hollow is one small part of a statewide delivery. A viewer can show one bend of the stream without opening the rest.',
    figureAfter: 'Organise data by space',
    conceptFigures: { 'Keep enough neighbours around an edge': 'buffer-band', 'Decide how much detail the screen needs': 'far-and-near' },
    concepts: [
      concept('Organise data by space', 'A **tile** is one piece of a larger dataset. A **hierarchy** stores broad tiles near the top and splits them into smaller tiles lower down.\n\nThe viewer can skip tiles outside its view. A processing job can also read the tiles around its area of interest.'),
      concept('Keep enough neighbours around an edge', 'A **buffer** is an extra band of points read from around the outside of a tile. Ground and slope filters can use that band and then cut it off from the result. Otherwise two tiles processed separately can disagree along the line where they meet.'),
      concept('Decide how much detail the screen needs', 'Level of detail (LOD) controls how finely a dataset is represented. Distant points land close together on a screen. A coarse sample can show the shape while the viewer fetches closer tiles or finer levels.\n\nRecord which version the viewer actually displays.'),
    ],
    sources: [s.copc, s.ept, s.tiles],
  }),
  practice({
    id: 'compression-and-cloud-formats', title: 'Compress and store points for the cloud',
    summary: 'Separate quantisation from compression and choose a format for efficient spatial reads.',
    intuition: 'To read one recipe you do not post the whole cookbook. You look it up in the index and copy a page. A cloud-friendly file has an index too, so a viewer can fetch only the part it needs. The Wren Hollow team must share its data over a slow link and still keep positions right to the centimetre.',
    figureAfter: 'Use the hierarchy to request a region',
    conceptFigures: { 'Choose coordinate scale before compression': ['round-to-a-grid', 'integer-range'] },
    prerequisites: ['handling-billions-of-points', 'point-records-and-las'],
    concepts: [
      concept('Choose coordinate scale before compression', '**Quantisation** means rounding each coordinate to the nearest step. In a LAS file the scale sets the size of the step.\n\nA finer scale rounds less but needs larger whole numbers, and there is a limit. A signed 32-bit number runs from −2,147,483,648 to 2,147,483,647.\n\nPlacing the offset near the middle of the data keeps the numbers small. Check the bounds of every axis.'),
      concept('Use the hierarchy to request a region', 'LAZ makes a LAS file smaller without changing any stored value.\n\nCloud Optimized Point Cloud (COPC) is one LAZ 1.4 file whose points are packed in chunks. The chunks follow an octree, which cuts space into cubes and each cube into eight smaller ones. A list inside the file says where each chunk starts. A viewer can then ask for just those bytes, called a **byte range**, if the web server allows it.\n\nEntwine Point Tile (EPT) uses the same idea but keeps each chunk in its own file.'),
      concept('Budget for both storage and processing support', 'Confirm the reader supports the format, attributes and coordinate reference.\n\nTest a small regional query and track requests and bytes.\n\nA search near the edge of a tile can miss neighbours in the next one. Read a buffer at least as wide as the search, process the larger area, and then keep only the tile itself.'),
    ],
    examples: [example('Choose a coordinate grid', 'For a 20,000 m span measured from its lower bound, scale 0.001 m requires roughly 20 million counts and gives at most 0.0005 m rounding per axis. At a scale of 0.000001 m the same span needs 20 billion counts and overflows the signed integer. LAZ compression preserves the chosen integer values in either case where they fit.')],
    applications: 'Inspect the original with Point Data Abstraction Library (PDAL), then use a COPC writer for a test region if the build supports it. Compare decoded coordinates and attributes and try a bounded read. When publishing, verify byte-range responses on the host and record bounds and spatial reference alongside the delivery.',
    lab: 'tiles',
    labPrompt: 'Steps of 10 cm turn the bank into a staircase. Make them finer until the shape is right. Then widen the survey to 1000 km with steps of 1 mm, and make the steps finer still. When does the file run out of counts?',
    labModelNote: 'The offset sits at the edge of the survey, so only the positive half of the counts is used. An offset in the middle would double the width that fits.',
    questions: [
      question('What is the largest rounding error for a LAS height scale of 0.04 m with nearest rounding?', 'Half a scale step is 0.02 m.'),
      question('Which property of COPC helps fetch one corner without downloading the whole file?', 'The hierarchy maps spatial nodes to byte ranges of compressed chunks. A supporting host and reader can fetch only relevant ranges.'),
    ],
    sources: [s.las, s.copc, s.ept],
  }),
  practice({
    id: 'tiling-lod-and-web-rendering', title: 'Stream levels of detail to a viewer',
    summary: 'Relate tile spacing, geometric error, view distance and point budget.',
    intuition: 'From across the street a newspaper photo looks smooth. Up close you see the dots. A viewer can use this: far away, a few points are enough, and only a close view needs them all. The Wren Hollow enclosure is a few pixels wide in the overview. Zoom in, and the gaps between coarse points begin to show.',
    figureAfter: 'Measure projected error in pixels',
    conceptFigures: { 'Refine only where the view benefits': 'halving-spacing', 'Choose how children and parents combine': 'replace-or-add' },
    prerequisites: ['compression-and-cloud-formats'],
    concepts: [
      concept('Refine only where the view benefits', 'An octree splits a cube into eight smaller cubes, its children. In a simple model, each level down halves the distance between points.\n\nA tile’s **geometric error** says, in metres, how far the simplified version can be from the full data.\n\nSelect visible tiles and load finer ones where the error would look large on the screen. Stay within limits for the number of points and the amount of data.'),
      concept('Measure projected error in pixels', math`**Screen-space error** is how large the geometric error looks on the screen, in pixels: $e_p=e_g H_p/[2d\tan(\Phi/2)]$. $e_p$ is in pixels, geometric error $e_g$ and view distance $d$ are in metres, viewport height $H_p$ is in pixels and vertical field of view $\Phi$ is an angle.

This assumes a small error near the viewing axis. Actual viewers account for tile bounds, camera and their own error rules.`),
      concept('Choose how children and parents combine', 'Open Geospatial Consortium (OGC) 3D Tiles specifies a hierarchy and geometric error.\n\nWith **replacement**, the finer tiles take the place of the coarse one.\n\nWith **addition**, the finer tiles add points to those already shown.\n\nPotree, a point cloud viewer for web browsers, also uses an octree and a limit on the number of points shown.\n\nTest how quickly a close view settles and whether the viewer lets the user distinguish incomplete loading from a genuine gap.'),
    ],
    examples: [example('Choose a refinement', 'At 100 m viewing distance with 800 px height and a 60° vertical field of view, 0.50 m error projects to 0.50 × 800/(2 × 100 × tan 30°) ≈ 3.46 px. A viewer targeting 2 px needs detail. Halving the geometric error to 0.25 m gives 1.73 px, below the target for the same view.')],
    lab: 'tiles', labOptions: { initialMode: 'detail' },
    labPrompt: 'At 400 m, level 3 looks solid on the screen. Move closer until neighbouring points land more than 2 pixels apart. Then raise the level until they are close enough again.',
    labModelNote: 'The screen is 800 pixels tall with a 60° view, looking straight at the ground. Real viewers also limit the number of points they load and use the measured spacing of each tile.',
    questions: [
      question('With all other inputs fixed, what happens to projected error if viewing distance doubles?', 'The distance in the denominator doubles, so error in pixels halves.'),
      question('Why do two adjacent high-detail tiles sometimes leave a visible seam even if their geometry was aligned?', 'Different support near their boundaries can produce different derived surfaces. A processing buffer and consistent crop can help.'),
    ],
    sources: [s.tiles, s.copc, s.ept],
  }),
];

export const applications = [
  reading({
    id: 'where-lidar-earns-its-keep', title: 'Where lidar earns its keep',
    relevance: 'Optional refresher · [GIS · Lidar point clouds](#course/gis/gis-lidar-point-clouds).',
    summary: 'Choose a measurement and product for four different questions in the same valley.',
    intuition: 'A stethoscope, a thermometer and a pair of scales are all useful to a doctor, but not for the same question. Lidar surveys differ in the same way. Four teams want to know different things about Wren Hollow. One asks where a buried earthwork runs, another how deep the reservoir is, and one survey product cannot serve them all.',
    figureAfter: 'The question determines the product',
    conceptFigures: { 'Define the smallest difference that matters': 'feature-and-spacing', 'Keep a path back to observations': 'back-to-points' },
    concepts: [
      concept('The question determines the product', 'A forest team asks how high crowns stand above the ground. An archaeologist wants the bare ground in enough detail to see shallow banks.\n\nA water survey needs returns from below the surface. A surveyor checking a wall needs stable coordinates and independent targets.'),
      concept('Define the smallest difference that matters', 'A product can be adequate for a broad slope and too coarse for a shallow ditch. Choose the smallest feature or change that would affect a decision.\n\nCompare that value with sample spacing, coverage, classification quality and uncertainty.'),
      concept('Keep a path back to observations', 'Review original points and processing settings before interpreting a derived line or colour patch. A bright patch, a shadow or an apparent change can come from how the survey was flown or processed.\n\nName the evidence a field visit or independent survey could supply.'),
    ],
    sources: [s.noaa, s.noaa101, s.syllabus],
  }),
  practice({
    id: 'forestry-and-archaeology', title: 'Read forests and hidden earthworks',
    summary: 'Interpret canopy structure and low relief while checking real ground support.',
    intuition: 'In low evening sun, a football pitch shows bumps that nobody sees at noon. Archaeologists use the same trick on lidar ground models. The trees at Wren Hollow hide an old enclosure, a ring-shaped bank about 0.6 m high. A second team uses the same survey to study the trees as a home for wildlife.',
    figureAfter: 'Look for relief that survives processing',
    conceptFigures: { 'Describe the forest at a stated scale': 'cover-above-threshold', 'Interpret candidates with field context': 'four-lookalikes' },
    prerequisites: ['where-lidar-earns-its-keep', 'dtm-dsm-and-chm'],
    concepts: [
      concept('Describe the forest at a stated scale', 'A canopy height model (CHM) estimates tree height above terrain. To count single trees, look for separate peaks, and expect crowns that touch to merge into one.\n\n**Canopy cover** is the share of the ground under trees. State how tall a plant must be to count, which area you divide by and what you do with gaps in the data.\n\nGlobal Ecosystem Dynamics Investigation (GEDI) gives relative heights. They are the heights below which a given percentage of the echo’s energy came back. They describe a whole footprint, not single trees.'),
      concept('Look for relief that survives processing', 'Start with classified ground points from gaps in the canopy. A **local relief model** takes away the broad slope of the land, so that small bumps stand out.\n\nCompare it with **hillshade**, a picture of the ground lit by a pretend sun. Try several sun directions.\n\n**Sky-view factor** estimates how much of the sky can be seen from each spot. Ditches see less of it, so they stand out without choosing any sun direction.\n\nInspect different scales and confirm features on raw ground profiles.'),
      concept('Interpret candidates with field context', 'A ditch, modern drain, vehicle track and interpolation seam can look similar.\n\nReport a candidate enclosure with its sampling support, height, width and alternative explanations.\n\nFor conservation, use repeatable canopy-height or cover thresholds and compare acquisition season, density and reference between surveys.'),
    ],
    examples: [example('Check a bank and a canopy threshold', 'A ground transect reaches 102.4 m where the broad trend is 101.9 m, giving +0.5 m local relief. Four independent ground samples span the bump and the next transect has the same sign. Flag it for inspection. Across nearby vegetation, 60 of 80 valid equal-area cells exceed 2 m canopy height, giving 75% cover for that threshold and mask.')],
    lab: 'cloud3d',
    labPrompt: 'The strip at 30 m north runs through trees and crosses the enclosure. Change the side view to the ground only. Where does the ground still show the bank, and where are its points missing? Move the strip and try to follow the bank all the way round.',
    labModelNote: 'The patch is made up. The bank is a ring 22 m across. The thin line is the true ground, which a real survey would not know.',
    questions: [
      question('A ditch is visible in a hillshade but the ground layer there is interpolated across a 10 m gap. What should the report say?', 'The gap leaves the ditch unconfirmed. Inspect independent ground samples or obtain field evidence before interpreting the shape.'),
      question('Twenty of 50 valid equal-area cells have canopy above 5 m. What cover does that threshold give?', '20/50 = 40% of valid area. Report the threshold and mask with the result.'),
    ],
    sources: [s.gedi, s.syllabus, s.relief, s.sky],
  }),
  practice({
    id: 'coasts-and-bathymetry', title: 'Map depth through water',
    summary: 'Separate surface and bottom echoes and correct the path for water speed and refraction.',
    intuition: 'A straw in a glass of water looks bent, and a pool looks shallower than it is. Light changes direction and slows down when it enters water. A lidar that measures through water has to allow for both. The Wren Hollow reservoir is about 5 m deep. A green pulse gives one echo from its surface and a later one from the bottom.',
    figureAfter: 'Correct both the speed and angle in water',
    conceptFigures: { 'Separate returns from the two interfaces': 'two-interface-echoes', 'Check the setting and report coverage': 'depth-gap' },
    prerequisites: ['forestry-and-archaeology', 'light-on-the-way'],
    concepts: [
      concept('Separate returns from the two interfaces', 'Green light around 532 nm can travel through clear water. The top echo locates the water surface and the later echo can locate the bottom.\n\nCloudy water, plants, waves, foam or a dark bottom can weaken the echoes or mix them. Where no bottom echo is found, the depth stays unknown.'),
      concept('Correct both the speed and angle in water', math`Take the round-trip time $\Delta t_w$ in seconds between surface and bottom echoes. The refractive index $n$ says how much slower light is in water, so its speed there is $c/n$ metres per second. For water $n$ is about 1.33.

The beam also bends towards straight down. Snell’s law gives $\sin\theta_w=\sin\theta_a/n$. The angles $\theta_a$ in air and $\theta_w$ in water are measured from the surface normal, a line at right angles to the water surface.

For flat water, depth in metres is $(c\Delta t_w/2n)\cos\theta_w$. Precise surveys use a slightly larger index for the travel time than for the bend, which makes the depth one or two per cent smaller.

Estimate the water surface and reference it to the project’s vertical datum for a bottom elevation.`),
      concept('Check the setting and report coverage', 'How deep a survey can see depends on how clear the water is and how bright the bottom is. Waves tilt the surface and change how the beam bends.\n\nConfirm depths with independent soundings, measured by another method, and document where the bottom signal is missing.\n\nA near-infrared topographic survey helps with the shoreline and may have no usable underwater points.'),
    ],
    examples: [example('Correct a reservoir shot', 'At 30° air incidence with n = 1.33, the water angle is arcsin(0.5/1.33) ≈ 22.1°. A 48 ns delay gives an in-water one-way path of about (299,792,458/1.33) × 48 × 10⁻⁹/2 = 5.41 m. Multiply by cos(22.1°) for 5.01 m depth below the local surface.')],
    lab: 'water',
    labPrompt: 'Compare the two depths for 5 m of water. Forgetting the water makes the bed look about 1.5 m too deep. Then raise the light lost in each metre until the bed echo disappears. What should the map show there?',
    labModelNote: 'The surface is flat, the loss is the same at every depth, and the noise level is a teaching value. Waves, the shape of the bed and the time the pulse lasts are left out.',
    questions: [
      question('At nadir, what depth does a 30 ns in-water delay imply with n = 1.33?', 'The cosine is 1. Multiply about 0.225 m/ns by 30 ns and divide by two to get 3.38 m.'),
      question('What should a map show where the bottom return disappears in a turbid patch?', 'Show a coverage gap unless other observations support a depth there. A surface echo only fixes the water surface.'),
    ],
    sources: [s.noaa, s.depth],
  }),
  practice({
    id: 'infrastructure-surveying-and-robotics', title: 'Survey structures and guide machines',
    summary: 'Identify coverage, control, latency and failure checks for structure and vehicle applications.',
    intuition: 'When you carry a ladder through a doorway you leave a bit of extra room, because your guess of its length may be off. Surveyors and robots need that extra room too. At Wren Hollow, a surveyor checks how close a branch is to a power line. A maintenance cart must know that the path ahead is free while it is moving.',
    figureAfter: 'Measure both sides of a clearance',
    conceptFigures: { 'Check structures against stable control': 'controls-off-the-bridge', 'Balance coverage, latency and redundancy on a vehicle': 'moving-while-waiting' },
    prerequisites: ['forestry-and-archaeology', 'lidar-slam-and-loop-closure'],
    concepts: [
      concept('Measure both sides of a clearance', 'Scan from views that capture thin wires and nearby branches. Classify the objects and compare their separation in a common frame.\n\nState whether the requirement is vertical clearance or the shortest 3D distance.\n\nWires hang lower when they are hot and swing in the wind, so record when the scan was made. Also verify gaps with an appropriate independent method.'),
      concept('Check structures against stable control', 'An as-built survey records a finished structure.\n\nTo detect movement, line up the surveys from different dates using firm points outside the moving part. Keep some of those points back as a check. A fit that uses the moving surface itself can hide the movement you want to measure.\n\nReport the height reference, where the scanner stood and how uncertain the measured movement is.'),
      concept('Balance coverage, latency and redundancy on a vehicle', 'A map of obstacles must be up to date and must say which directions the scanner can see. **Latency** is the delay between measuring and acting.\n\nFinding the ground gives a possible surface to drive on. Kerbs, steep ramps and puddles can upset that decision.\n\nWeather and dark materials can reduce detection. Keep track of how old each measurement is, and use other sensors where one view does not provide enough evidence.'),
    ],
    examples: [example('Review two kinds of margin', 'A measured branch-to-wire distance is 2.30 m against a 2.00 m requirement. A conservative uncertainty allowance of 0.40 m leaves 1.90 m, so request more evidence before accepting it. Separately, a cart at 5 m/s travels 0.25 m during a 50 ms sensor delay. Its map needs to account for that motion.')],
    lab: 'footprint', labOptions: { initialPlatform: 'vehicle' },
    labPrompt: 'Raise the speed from 15 to 30 m/s and compare the close-ups. The lines on the wall move apart. How wide a crack or cable could slip between them at the top edge?',
    labModelNote: 'The wall is flat, runs along the road and is taller than the strip. Every pulse that reaches it returns. Real streets have parked cars, corners and surfaces at many distances.',
    questions: [
      question('A cart moves at 8 m/s for a 75 ms data delay. How far does it travel?', '8 m/s × 0.075 s = 0.60 m.'),
      question('Why should a bridge deck that may have moved be excluded from the alignment controls?', 'The alignment would pull the deck toward its old position and could hide movement. Use stable controls elsewhere and hold back checks.'),
    ],
    sources: [s.noaa101, s.loam, s.lbs],
  }),
  practice({
    id: 'change-detection-and-uncertainty', title: 'Detect real change',
    summary: 'Compare repeat elevation and 3D measurements against a justified level of detection.',
    intuition: 'Weigh yourself twice in a minute and the scale may differ by a few hundred grams. You have not changed, so only a larger difference means anything. Two surveys of a sunken lane at Wren Hollow, before and after a storm, differ almost everywhere by a little. The team must decide where the lane has really been washed deeper.',
    figureAfter: 'Set a level of detection from uncertainty',
    conceptFigures: { 'Make grids comparable before taking their difference': 'later-minus-earlier', 'Use 3D directions for steep surfaces': 'cliff-direction' },
    prerequisites: ['infrastructure-surveying-and-robotics', 'error-budgets-and-uncertainty'],
    concepts: [
      concept('Make grids comparable before taking their difference', 'A **DEM of difference** compares two height grids, called digital elevation models (DEMs). It subtracts the earlier surface from the later one at matched cells. Use the same grid, datum and classification interpretation.\n\nA negative result means lowering under this convention.\n\nCheck stable parts of the site for registration bias and preserve overlapping coverage masks.'),
      concept('Set a level of detection from uncertainty', math`The **level of detection** is the smallest difference that is unlikely to come from survey error alone. If the errors of the two surveys are independent, centred on zero and bell-shaped, then $\mathrm{LoD}_{95}=1.96\sqrt{\sigma_1^2+\sigma_2^2}$. An **epoch** is one survey date. The two epoch standard deviations $\sigma_1$ and $\sigma_2$ and the level of detection are in metres.

Flag cells where the absolute difference is larger.

Use spatially varying errors where slope, density or roughness changes.

Errors that both surveys share need an extra covariance term. And when thousands of cells are tested, about 5% of the unchanged ones pass a 95% rule by chance.`),
      concept('Use 3D directions for steep surfaces', 'Closest-point distance depends on point spacing and can be small when a rough surface slides along itself.\n\nMultiscale Model to Model Cloud Comparison (M3C2) averages the points in a small neighbourhood and measures the distance square to the surface, along its normal. It also allows for rough surfaces, few points and imperfect alignment.\n\nTo get a volume, multiply the height change of each cell by the cell’s area on the map and add them up.\n\nNeighbouring cells often share the same error, so the errors do not simply average out of the volume.'),
    ],
    examples: [example('Flag one lane cell and calculate its signed volume', 'Earlier and later standard deviations are 0.05 and 0.08 m. Their root-sum-square is 0.0943 m, so the 95% level is 0.185 m. If a 2 m × 2 m cell drops by 0.23 m, it passes this threshold and contributes −0.23 × 4 = −0.92 m³. A nearby drop of 0.12 m stays below the threshold. The two cells alone do not establish survey-wide volume accuracy.')],
    lab: 'change',
    labPrompt: 'With these surveys, 8 of the 16 real changes are found and there is 1 false alarm. Lower the rule to 68% and count again. Then put it back and raise the scatter of the later survey to 20 cm. What happens to the threshold and to the changes you can prove?',
    labModelNote: 'Each square has its own bell-shaped error. Real survey errors are partly shared between neighbours, so a whole patch can be wrong together.',
    questions: [
      question('Both epoch standard deviations are 0.05 m. What approximate single-cell threshold applies at 95% in the independent model?', '1.96 × √(0.05² + 0.05²) = 0.139 m.'),
      question('A straight cliff recedes perpendicular to its face. What comparison direction best describes that retreat?', 'Estimate the local cliff normal and compare the surfaces along it. A vertical grid can lose the face geometry.'),
    ],
    sources: [s.change, s.m3c2, s.lbs],
  }),
];
