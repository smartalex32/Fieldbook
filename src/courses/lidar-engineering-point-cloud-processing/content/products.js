import { concept, example, math, practice, question, reading } from './lesson.js';
import { sources as s } from './sources.js';

export const terrain = [
  reading({
    id: 'from-points-to-surfaces', title: 'From points to surfaces',
    summary: 'Choose a surface that answers a terrain, canopy or structure question.',
    illustration: true,
    intuition: 'At one spot in Wren Hollow, the trees reach 20 m above the bank. A map that connects the tree tops will conceal the low earthwork.',
    concepts: [
      concept('Ask which height belongs on the map', 'A digital terrain model (DTM) estimates bare ground. A digital surface model (DSM) represents the upper surfaces, including vegetation and structures where present. A canopy height model (CHM) subtracts terrain from upper-surface height where that surface represents canopy. A roof can also stand above the DTM, so use a vegetation mask if the product is meant to describe trees.'),
      concept('Choose how to join the measurements', 'A raster stores values at regular grid locations. A triangular surface joins nearby points to make faces. Both can fill gaps according to assumptions about the shape between returns. Keep voids where the measurements are too far apart to support a useful estimate.'),
      concept('Give the product a reference', 'Terrain and surface heights need the same units, coordinate frame and height datum before subtraction. An earthwork can be low enough for a datum offset or grid shift to matter. Record where the data came from and what a blank means.'),
    ],
    sources: [s.noaa101, s.usgs, s.syllabus],
  }),
  practice({
    id: 'ground-filtering', title: 'Separate ground from everything else',
    summary: 'Tune a ground classifier against low earthworks, vegetation and sloping ground.',
    prerequisites: ['from-points-to-surfaces', 'segmentation-and-classification'],
    intuition: 'The Wren Hollow bank is about 0.6 m high. A ground filter that removes every bump of that size can erase the feature the survey is meant to find.',
    concepts: [
      concept('Use a neighbourhood to propose terrain', 'A morphological opening first replaces each grid value by the neighbourhood minimum, then replaces the result by a neighbourhood maximum. Narrow high features shrink. A progressive filter tries increasing window sizes and uses height and slope tolerances to decide which points may be elevated objects. A broad window can flatten steep or narrow ground features.'),
      concept('Compare two families of ground filters', 'Simple Morphological Filter (SMRF) uses a gridded surface and size-dependent tolerances. In Point Data Abstraction Library (PDAL), inspect slope in rise over run, maximum window size, elevation threshold, scalar and the return-selection rule. Cloth Simulation Filter (CSF) turns the cloud upside down and lets an idealised cloth drape across it. Cloth spacing, stiffness and the distance tolerance to the fitted cloth affect which points become ground. Both methods need care near steep banks and under dense vegetation.'),
      concept('Measure both kinds of classification error', 'Use type I for ground rejected as an object and type II for an object included as ground. State that convention with counts or rates. Compare against marked transects across the earthwork, slope and canopy. The teaching lab uses a one-dimensional approximation to an opening and classification rule, so its slider values serve to explain the trade-off.'),
    ],
    examples: [example('Keep the bank and inspect the scrub', 'At a cell, the proposed ground is 100.00 m. With a final 0.40 m elevation allowance, a 100.55 m true bank point is rejected and 100.30 m scrub is accepted. Increasing the allowance to 0.60 m recovers the bank and still admits the scrub. Use a smaller or better matched window and review the transect instead of treating one tolerance as a universal fix.')],
    lab: 'terrain',
    labPrompt: 'Raise the window, then change the elevation threshold. Compare the reconstructed bank and ditch with truth and count both ground rejection and object admission.',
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
    prerequisites: ['ground-filtering'],
    intuition: 'The Wren Hollow team traces a ditch from classified ground points. Some cells contain points on both sides of the ditch, and others have no ground return.',
    concepts: [
      concept('Pick a method and search support', 'Binning aggregates points within each cell. A maximum of upper returns can build a digital surface model (DSM). Ground-only inputs support a digital terrain model (DTM). Inverse-distance weighting (IDW) averages nearby heights with weights that increase as distance decreases. A triangulated irregular network (TIN) interpolates inside triangles between samples. Both interpolation methods need distance limits to avoid inventing a surface across wide gaps.'),
      concept('Match grids and declare special surfaces', 'Use the same projected frame, height reference, grid origin and spacing before subtracting the DTM from the DSM. A canopy height model (CHM) also needs a canopy interpretation. Breaklines are surveyed lines that constrain surface edges such as banks. Hydro-flattening sets an appropriate water surface for a terrain product. It does not recover a riverbed. U.S. Geological Survey (USGS) Quality Level 2 lists a 1 m minimum digital elevation model cell size in its product table. A specification cell size alone does not guarantee that a narrow ditch is resolved.'),
      concept('Carry nodata through the workflow', 'Distinguish an empty cell from height zero. Set a minimum support or maximum search radius and propagate the mask into differences. Check known transects for smoothing. Point Data Abstraction Library (PDAL) writers.gdal can output IDW, counts and other bands. The Geospatial Data Abstraction Library (GDAL) gdal_grid can interpolate a vector layer of height samples.'),
    ],
    examples: [example('Compute a canopy height and check its neighbour', 'At a matched grid cell, two ground points at distances 1 m and 2 m have heights 100 and 102 m. With inverse-square weights 1 and 0.25, the estimate is (100 + 0.25 × 102)/1.25 = 100.40 m. A canopy surface of 117.40 m gives 17.00 m height. If the next cell has no ground within the chosen radius, its derived height stays nodata.')],
    applications: 'For an optional local exercise, install PDAL with the GDAL writer and supply a projected, classified LAS or LAZ file. Save the pipeline below as `terrain.json` and run `pdal pipeline terrain.json`. The IDW band estimates ground height and the count band helps audit its support. GDAL can likewise read a local vector layer of ground samples and grid it with `gdal_grid -zfield z -a invdist:power=2:radius1=2:radius2=2:min_points=2:nodata=-9999 -tr 1 1 samples.gpkg terrain.tif`. Record grid bounds and coordinate reference when comparing outputs.\n\n```json\n[\n  {"type":"readers.las","filename":"classified.laz"},\n  {"type":"filters.expression","expression":"Classification == 2"},\n  {"type":"writers.gdal","filename":"dtm.tif","resolution":1,"radius":2,"output_type":"idw,count","nodata":-9999}\n]\n```',
    lab: 'terrain', labOptions: { initialSurface: 'canopy' },
    labPrompt: 'Increase grid cell size from 1 m to 4 m and inspect both terrain and canopy-height views. Check which missing cells remain unsupported.',
    questions: [
      question('Aligned grids show surface 53.5 m and bare terrain 48.0 m over a crown. What is canopy height?', '53.5 m − 48.0 m = 5.5 m.'),
      question('One grid treats empty cells as zero. What artefact could that create in a canopy-height difference?', 'Subtracting a false zero terrain can create a very tall false canopy. Preserve the empty-cell mask through subtraction.'),
    ],
    sources: [s.usgs, s.lbs, s.pdalGrid, s.gdal],
  }),
  practice({
    id: 'meshes-and-reconstruction', title: 'Build meshes from points',
    summary: 'Choose a reconstruction method for bare terrain, a wall or a closed object.',
    prerequisites: ['dtm-dsm-and-chm', 'normals-and-local-geometry'],
    intuition: 'The terrain map needs a continuous slope. The bridge scan also needs its underside. One height per horizontal position cannot describe both sides of a deck.',
    concepts: [
      concept('Use a height surface for terrain', 'A 2.5D triangulated irregular network assigns a single height per horizontal position. Delaunay triangulation of the projected points tends to avoid very thin triangles where sampling permits. Lift vertices to their measured heights. Check triangles that span voids and use breaklines when the surface needs an enforced edge.'),
      concept('Use a true 3D method for overhangs', 'An alpha shape keeps features from a Delaunay structure according to a scale, controlling whether gaps remain. Ball pivoting rolls a sphere of chosen radius across nearby samples to form triangles. It needs adequate coverage and normals. Poisson reconstruction estimates a surface from an oriented normal field and can produce a smooth closed surface, including in poorly supported regions. Trim those regions and check the result against samples.'),
      concept('Judge by the product and the evidence', 'An open terrain patch, a scanned bridge and a complete object call for different methods. Inspect holes, very long edges and the distance back to independent samples. A visually smooth render says little about measurement support. Open3D exposes all three 3D methods, and Point Cloud Library (PCL) has separate surface tools.'),
    ],
    examples: [example('Interpolate one terrain triangle', 'Measured heights at (0,0), (2,0) and (0,2) m are 10, 12 and 14 m. At (0.5,0.5) m the triangle weights are 0.5, 0.25 and 0.25. The estimate is 0.5 × 10 + 0.25 × 12 + 0.25 × 14 = 11.5 m. A second height for the underside at the same horizontal point needs a different representation.')],
    lab: 'cloud3d', labOptions: { initialMode: 'mesh' },
    labPrompt: 'Inspect the terrain triangle preview from a low view, then change the slice. Compare the simple terrain grid with the separate above-ground returns.',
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
    illustration: true,
    intuition: 'The Wren Hollow survey is part of a statewide delivery. A browser showing one stream bend can start with a small preview and ask for detail as the user zooms.',
    concepts: [
      concept('Organise data by space', 'A tile is a spatial piece of a larger dataset. A hierarchy stores broad tiles near the top and splits them into smaller tiles lower down. The viewer can skip tiles outside its view. A processing job can also read the tiles around its area of interest.'),
      concept('Keep enough neighbours around an edge', 'A buffer is an extra band outside a tile’s output boundary. Ground and slope filters can read that band before cropping their results. Otherwise two independently processed tiles can disagree at the same seam.'),
      concept('Decide how much detail the screen needs', 'Level of detail (LOD) controls how finely a dataset is represented. Distant points land close together on a screen. A coarse sample can show the shape while the viewer fetches closer tiles or finer levels. Record which version the viewer actually displays.'),
    ],
    sources: [s.copc, s.ept, s.tiles],
  }),
  practice({
    id: 'compression-and-cloud-formats', title: 'Compress and store points for the cloud',
    summary: 'Separate quantisation from compression and choose a format for efficient spatial reads.',
    prerequisites: ['handling-billions-of-points', 'point-records-and-las'],
    intuition: 'The team needs centimetre-scale coordinates but shares data over a slow link. It can change the packaging while preserving the decoded values.',
    concepts: [
      concept('Choose coordinate scale before compression', 'Quantisation rounds each coordinate to the grid implied by the LAS scale and offset. A finer scale reduces rounding error but uses a wider range of stored integers. Signed 32-bit coordinates span −2,147,483,648 to 2,147,483,647 counts. Offset near the data’s centre can reduce the largest magnitude. Check the bounds of every axis.'),
      concept('Use the hierarchy to request a region', 'LAZ losslessly compresses already quantised LAS records. Cloud Optimized Point Cloud (COPC) stores compressed point chunks in an octree inside one LAZ 1.4 file. Its hierarchy records where those chunks sit, so a client can read byte ranges for just the selected parts when the host supports it. Entwine Point Tile (EPT) uses a hierarchy with separately addressable data objects.'),
      concept('Budget for both storage and processing support', 'Confirm the reader supports the format, attributes and coordinate reference. Test a small regional query and track requests and bytes. A tile seam can truncate a radius query. Read a buffer at least as wide as the filter support, process the expanded bounds, then keep the owned interior.'),
    ],
    examples: [example('Choose a coordinate grid', 'For a 20,000 m span measured from its lower bound, scale 0.001 m requires roughly 20 million counts and gives at most 0.0005 m rounding per axis. At a scale of 0.000001 m the same span needs 20 billion counts and overflows the signed integer. LAZ compression preserves the chosen integer values in either case where they fit.')],
    applications: 'Inspect the original with Point Data Abstraction Library (PDAL), then use a COPC writer for a test region if the build supports it. Compare decoded coordinates and attributes and try a bounded read. When publishing, verify byte-range responses on the host and record bounds and spatial reference alongside the delivery.',
    lab: 'tiles',
    labPrompt: 'Reduce the LAS scale and increase extent. Look for the integer limit while the rounding bound shrinks.',
    questions: [
      question('What is the largest rounding error for a LAS height scale of 0.04 m with nearest rounding?', 'Half a scale step is 0.02 m.'),
      question('Which property of COPC helps fetch one corner without downloading the whole file?', 'The hierarchy maps spatial nodes to byte ranges of compressed chunks. A supporting host and reader can fetch only relevant ranges.'),
    ],
    sources: [s.las, s.copc, s.ept],
  }),
  practice({
    id: 'tiling-lod-and-web-rendering', title: 'Stream levels of detail to a viewer',
    summary: 'Relate tile spacing, geometric error, view distance and point budget.',
    prerequisites: ['compression-and-cloud-formats'],
    intuition: 'In an overview, the enclosure appears only a few pixels wide. Zooming in makes a coarse tile’s gaps visible.',
    concepts: [
      concept('Refine only where the view benefits', 'An octree splits a cube into eight children. A simple level model halves nominal sample spacing per level. In a real viewer, a tile’s geometric error estimates the maximum error of the simpler representation in metres. Select visible tiles and refine those with a large projected error while staying within a point and network budget.'),
      concept('Measure projected error in pixels', math`For this perspective model, screen-space error is $e_p=e_g H_p/[2d\tan(\Phi/2)]$. $e_p$ is in pixels, geometric error $e_g$ and view distance $d$ are in metres, viewport height $H_p$ is in pixels and vertical field of view $\Phi$ is an angle. This assumes a small error near the viewing axis. Actual viewers account for tile bounds, camera and their own error rules.`),
      concept('Choose how children and parents combine', 'Open Geospatial Consortium (OGC) 3D Tiles specifies a hierarchy and geometric error. Under replacement refinement, child content replaces the parent. Under additive refinement, children contribute detail alongside it. A Potree-style viewer also traverses an octree and uses bounded point budgets. Test how quickly a close view settles and whether the viewer lets the user distinguish incomplete loading from a genuine gap.'),
    ],
    examples: [example('Choose a refinement', 'At 100 m viewing distance with 800 px height and a 60° vertical field of view, 0.50 m error projects to 0.50 × 800/(2 × 100 × tan 30°) ≈ 3.46 px. A viewer targeting 2 px needs detail. Halving the geometric error to 0.25 m gives 1.73 px, below the target for the same view.')],
    lab: 'tiles', labOptions: { initialMode: 'detail' },
    labPrompt: 'Move the viewer closer until the projected error exceeds 2 px, then increase the octree depth and watch it fall.',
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
    intuition: 'Four teams need to know different things about Wren Hollow. One asks where a buried earthwork might run, while another needs the depth of a reservoir.',
    concepts: [
      concept('The question determines the product', 'A forest team asks how high crowns stand above the ground. An archaeologist wants a bare-earth surface with enough local detail to see shallow banks. A water survey needs returns from below the surface. A surveyor checking a wall needs stable coordinates and independent targets.'),
      concept('Define the smallest difference that matters', 'A product can be adequate for a broad slope and too coarse for a shallow ditch. Choose the smallest feature or change that would affect a decision. Compare that value with sample spacing, coverage, classification quality and uncertainty.'),
      concept('Keep a path back to observations', 'Review original points and processing settings before interpreting a derived line or colour patch. Return strength, shade and apparent change can reflect acquisition or processing. Name the evidence a field visit or independent survey could supply.'),
    ],
    sources: [s.noaa, s.noaa101, s.syllabus],
  }),
  practice({
    id: 'forestry-and-archaeology', title: 'Read forests and hidden earthworks',
    summary: 'Interpret canopy structure and low relief while checking real ground support.',
    prerequisites: ['where-lidar-earns-its-keep', 'dtm-dsm-and-chm'],
    intuition: 'Wren Hollow’s mixed canopy hides an enclosure bank about 0.6 m high. A second team uses the same survey to look for variations in habitat structure.',
    concepts: [
      concept('Describe the forest at a stated scale', 'A canopy height model (CHM) estimates tree height above terrain. Look for local peaks and separated crowns when estimating individual trees, and expect overlapping crowns to merge. Define canopy cover with a height threshold, area denominator and treatment of gaps. Global Ecosystem Dynamics Investigation (GEDI) relative height metrics describe heights at cumulative waveform-energy percentiles within a footprint. They summarise a footprint’s structure.'),
      concept('Look for relief that survives processing', 'Start with classified ground points from gaps in the canopy. A local relief model highlights departures from a broad ground trend. Compare it with hillshade from several light directions. Sky-view factor estimates how much sky is visible around a terrain cell, helping reveal enclosed cuts and banks without choosing one light direction. Inspect different scales and confirm features on raw ground profiles.'),
      concept('Interpret candidates with field context', 'A ditch, modern drain, vehicle track and interpolation seam can look similar. Report a candidate enclosure with its sampling support, height, width and alternative explanations. For conservation, use repeatable canopy-height or cover thresholds and compare acquisition season, density and reference between surveys.'),
    ],
    examples: [example('Check a bank and a canopy threshold', 'A ground transect reaches 102.4 m where the broad trend is 101.9 m, giving +0.5 m local relief. Four independent ground samples span the bump and the next transect has the same sign. Flag it for inspection. Across nearby vegetation, 60 of 80 valid equal-area cells exceed 2 m canopy height, giving 75% cover for that threshold and mask.')],
    lab: 'cloud3d',
    labPrompt: 'Change the slice across the enclosure and compare class and elevation modes. Find where ground supports the feature and where vegetation is the only observation.',
    questions: [
      question('A ditch is visible in a hillshade but the ground layer there is interpolated across a 10 m gap. What should the report say?', 'The gap leaves the ditch unconfirmed. Inspect independent ground samples or obtain field evidence before interpreting the shape.'),
      question('Twenty of 50 valid equal-area cells have canopy above 5 m. What cover does that threshold give?', '20/50 = 40% of valid area. Report the threshold and mask with the result.'),
    ],
    sources: [s.gedi, s.syllabus, s.relief, s.sky],
  }),
  practice({
    id: 'coasts-and-bathymetry', title: 'Map depth through water',
    summary: 'Separate surface and bottom echoes and correct the path for water speed and refraction.',
    prerequisites: ['forestry-and-archaeology', 'light-on-the-way'], illustration: true,
    intuition: 'The reservoir is about 5 m deep. A green pulse makes one echo at its surface and a later one at the bottom.',
    concepts: [
      concept('Separate returns from the two interfaces', 'Green light around 532 nm can travel through clear water. The top echo locates the water surface and the later echo can locate the bottom. Turbidity, vegetation, waves, foam or a dark bottom can weaken or mix echoes. A missing bottom detection leaves a coverage gap.'),
      concept('Correct both the speed and angle in water', math`Take the round-trip time $\Delta t_w$ in seconds between surface and bottom echoes. For refractive index $n$, use speed $c/n$ in metres per second in a simple uniform-water model. Snell’s law gives $\sin\theta_w=\sin\theta_a/n$ for air index 1. The angles $\theta_a$ in air and $\theta_w$ in water are measured from the surface normal. For flat water, depth in metres is $(c\Delta t_w/2n)\cos\theta_w$. Estimate the water surface and reference it to the project’s vertical datum for a bottom elevation.`),
      concept('Check the setting and report coverage', 'Water optical properties and bottom reflectance can limit useful depth. Wave slope changes the local normal. Confirm with independent soundings and document where the bottom signal is missing. A near-infrared topographic survey helps with the shoreline and may have no usable underwater points.'),
    ],
    examples: [example('Correct a reservoir shot', 'At 30° air incidence with n = 1.33, the water angle is arcsin(0.5/1.33) ≈ 22.1°. A 48 ns delay gives an in-water one-way path of about (299,792,458/1.33) × 48 × 10⁻⁹/2 = 5.41 m. Multiply by cos(22.1°) for 5.01 m depth below the local surface.')],
    questions: [
      question('At nadir, what depth does a 30 ns in-water delay imply with n = 1.33?', 'The cosine is 1. Multiply about 0.225 m/ns by 30 ns and divide by two to get 3.38 m.'),
      question('What should a map show where the bottom return disappears in a turbid patch?', 'Show a coverage gap unless other observations support a depth there. A surface echo only fixes the water surface.'),
    ],
    sources: [s.noaa, s.depth],
  }),
  practice({
    id: 'infrastructure-surveying-and-robotics', title: 'Survey structures and guide machines',
    summary: 'Identify coverage, control, latency and failure checks for structure and vehicle applications.',
    prerequisites: ['forestry-and-archaeology', 'lidar-slam-and-loop-closure'],
    intuition: 'A surveyor needs clearance between a branch and a power line. A maintenance vehicle needs the free space ahead while it moves.',
    concepts: [
      concept('Measure both sides of a clearance', 'Scan from views that capture thin wires and nearby branches. Classify the objects and compare their separation in a common frame. State whether the requirement is vertical clearance or the shortest 3D distance. Account for conductor sag, wind and acquisition time, and verify gaps with an appropriate independent method.'),
      concept('Check structures against stable control', 'An as-built survey records a finished structure. To detect movement, register dates using stable control outside the moving part and hold back checks. Report reference datum, scan geometry and deformation uncertainty. A fit that uses moving surfaces can absorb the displacement being measured.'),
      concept('Balance coverage, latency and redundancy on a vehicle', 'Real-time obstacle maps need time-aligned returns with a declared field of view. Ground segmentation gives a candidate driving surface. Curbs, steep ramps and puddles can challenge that decision. Weather and dark materials can reduce detection. Track input age and use independent sensors where one view does not provide enough evidence.'),
    ],
    examples: [example('Review two kinds of margin', 'A measured branch-to-wire distance is 2.30 m against a 2.00 m requirement. A conservative uncertainty allowance of 0.40 m leaves 1.90 m, so request more evidence before accepting it. Separately, a cart at 5 m/s travels 0.25 m during a 50 ms sensor delay. Its map needs to account for that motion.')],
    lab: 'footprint', labOptions: { initialPlatform: 'vehicle' },
    labModelNote: 'The vehicle preset treats a flat side-facing surface as the reference plane. Its line sweep is an analogy for a mobile scanner. Real surroundings include many ranges, occlusions and surface orientations.',
    labPrompt: 'Raise vehicle speed and compare along-track spacing. Check how much detail can disappear between sweeps with the angle held fixed.',
    questions: [
      question('A cart moves at 8 m/s for a 75 ms data delay. How far does it travel?', '8 m/s × 0.075 s = 0.60 m.'),
      question('Why should a bridge deck that may have moved be excluded from the alignment controls?', 'The alignment would pull the deck toward its old position and could hide movement. Use stable controls elsewhere and hold back checks.'),
    ],
    sources: [s.noaa101, s.loam, s.lbs],
  }),
  practice({
    id: 'change-detection-and-uncertainty', title: 'Detect real change',
    summary: 'Compare repeat elevation and 3D measurements against a justified level of detection.',
    prerequisites: ['infrastructure-surveying-and-robotics', 'error-budgets-and-uncertainty'],
    intuition: 'Two surveys show a lower lane cutting after a storm. The team must decide where erosion rises above the measurement uncertainty.',
    concepts: [
      concept('Make grids comparable before taking their difference', 'A digital elevation model (DEM) of difference subtracts the earlier surface from the later one at matched cells. Use the same grid, datum and classification interpretation. A negative result means lowering under this convention. Check stable parts of the site for registration bias and preserve overlapping coverage masks.'),
      concept('Set a level of detection from uncertainty', math`For independent, zero-mean, normally distributed height errors, $\mathrm{LoD}_{95}=1.96\sqrt{\sigma_1^2+\sigma_2^2}$. The two epoch standard deviations $\sigma_1$ and $\sigma_2$ and the level of detection are in metres. Flag cells where the absolute difference is larger. Use spatially varying errors where slope, density or roughness changes. Shared errors add covariance to the difference model, and many cell tests can produce false detections even with a nominal 95% rule.`),
      concept('Use 3D directions for steep surfaces', 'Closest-point distance depends on point spacing and can be small when a rough surface slides along itself. Multiscale Model to Model Cloud Comparison (M3C2) compares neighbourhood means along estimated normals and accounts for local roughness, sampling and registration uncertainty. For raster volumes, multiply each signed height difference by projected cell area and sum. Correlated neighbouring errors affect the volume uncertainty.'),
    ],
    examples: [example('Flag one lane cell and calculate its signed volume', 'Earlier and later standard deviations are 0.05 and 0.08 m. Their root-sum-square is 0.0943 m, so the 95% level is 0.185 m. If a 2 m × 2 m cell drops by 0.23 m, it passes this threshold and contributes −0.23 × 4 = −0.92 m³. A nearby drop of 0.12 m stays below the threshold. The two cells alone do not establish survey-wide volume accuracy.')],
    lab: 'change',
    labPrompt: 'Increase either epoch’s uncertainty while holding true erosion fixed. Compare the threshold band, detected cells and synthetic truth.',
    questions: [
      question('Both epoch standard deviations are 0.05 m. What approximate single-cell threshold applies at 95% in the independent model?', '1.96 × √(0.05² + 0.05²) = 0.139 m.'),
      question('A straight cliff recedes perpendicular to its face. What comparison direction best describes that retreat?', 'Estimate the local cliff normal and compare the surfaces along it. A vertical grid can lose the face geometry.'),
    ],
    sources: [s.change, s.m3c2, s.lbs],
  }),
];
