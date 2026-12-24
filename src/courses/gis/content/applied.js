import { lesson, question } from './lesson.js';
import { dataModels } from './foundations.js';

export const terrain = lesson({
  id: 'gis-dems-terrain-analysis',
  title: 'Digital elevation models and terrain analysis',
  summary: 'Derive slope, aspect, hillshade and drainage directions from a sampled elevation surface.',
  intuition: 'Pour water on a crumpled sheet and it runs to the lowest place beside it. Shine a torch across the same sheet and one side of each fold lights up. Water and light both respond to the slopes, but they show you different things.',
  figureAfter: 'Pick the right surface',
  conceptFigures: {
    'From height differences to slope': 'three-by-three',
    'Derivative products answer distinct questions': ['sun-on-slopes', 'steepest-neighbour'],
  },
  minutes: 40,
  prerequisites: ['gis-what-an-elevation-grid-represents', dataModels.id],
  outcome: 'Compute a Horn derivative, choose an elevation product and test derived drainage topology.',
  lab: 'lab-gis-02',
  labPrompt: 'In the Elevation layer, compare the nine heights and check that the water takes the largest drop for each metre. Change to Slope, then Aspect. Here the ground falls steeply to the east. Move the column from 44 down to 28, near the top of the ridge. The slope shrinks and the downhill direction swings around. Change to Hillshade and compare the east side with the west side at column 20.',
  labModelNote: 'The heights are invented. The map has 128 × 128 cells of 30 m. Slope and aspect need all eight neighbours, so cells at the edge have no result. The light comes from the northwest, 45° above the horizon.',
  concepts: [
    { title: 'Pick the right surface', text: 'A digital elevation model (DEM) represents elevation on a grid. A digital terrain model (DTM) aims to represent bare earth. A digital surface model (DSM) follows top surfaces such as roofs and canopy.\n\nTo follow water, analysts usually start with the DTM. They then adjust it, which is called conditioning, where a bridge or a **culvert**, a pipe under a road, lets water pass. A DSM may be more appropriate for line-of-sight where vegetation and structures obstruct the view.' },
    { title: 'From height differences to slope', text: 'Take the centre cell and its eight neighbours in a 3 × 3 window. Label the neighbours NW, N, NE, W, E, SW, S and SE.\n\n**Horn’s method** estimates slope by comparing the heights on opposite sides of the window. It gives the cells directly north, south, east and west twice the weight of the diagonals in the corresponding calculation.\n\nFor spacing $s$ metres, $p=(NE+2E+SE-NW-2W-SW)/(8s)$ is the eastward derivative and $q=(NW+2N+NE-SW-2S-SE)/(8s)$ is the northward derivative. Slopes in degrees follow from $\\arctan\\sqrt{p^2+q^2}$ converted from radians.\n\n**Aspect** is the compass direction of the downhill vector $(-p,-q)$, counted clockwise from north. Flat ground has no aspect.' },
    { title: 'Derivative products answer distinct questions', text: '**Hillshade** makes a relief image by simulating light from an artificial sun. Take one arrow of length 1 that points straight out of the surface and another that points toward the sun. Their dot product is 1 when they line up and 0 when they meet at a right angle. Negative results become zero, so slopes that face away stay dark. Move the sun to another compass direction to see those slopes.\n\n**D8 flow** sends all the water in a cell to one of its eight neighbours. It picks the neighbouring cell with the maximum positive drop per step length. Diagonal steps are $s\\sqrt 2$. **Accumulation** then counts how many cells drain through each cell.\n\nHollows and flats need their own rule. Filling every hollow can erase a real wetland. Breaching every ridge, which means cutting a channel through it, can create streams that do not exist.' },
  ],
  examples: [{ title: 'From a tilted plane to a checked QGIS raster', text: 'Suppose adjacent columns rise 15 m east over 30 m, and rows are constant. Horn gives p = 0.5 and q = 0, so slope is 26.565° and downhill aspect is 270°. In QGIS 3.44, open Processing Toolbox and run the GDAL provider’s Slope tool on a projected DEM with horizontal and vertical units in metres. Keep the scale factor 1 and output in degrees for this fixture. Compare an interior cell with 26.565° and inspect edge nodata. A slope derived directly from metre elevations on a degree grid would mix units.' }],
  applications: 'Inspect stream traces against mapped outlets and known culverts before accepting a conditioned DEM. Use D8 accumulation times cell area for contributing area on a uniform projected grid. Check a named flat and a real depression separately.',
  takeaways: 'Slope and aspect derive from gradients. Flow direction uses a routing rule, and drainage evidence depends on the treatment of flats and depressions.',
  questions: [
    { prompt: 'The east neighbour is 6 m lower and the southeast neighbour is 8 m lower. Which receives flow if these are the only downhill neighbours on a 30 m grid?', answer: 'East receives flow. Its gradient is $6/30=0.200$ versus $8/(30\\sqrt 2)\\approx0.189$ southeast.' },
    { prompt: 'A shaded ridge disappears when you rotate the illumination azimuth. Has its measured slope changed?', answer: 'The DEM and slope are unchanged. The illumination angle changes the dot product with the surface normal and therefore display brightness.' },
  ],
  check: [
    question('downslope', 'The terrain rises due east. Which direction is downhill aspect?', ['90°', '270°', 'Undefined'], 1, 'Aspect points downhill. East is uphill in this fixture and only a flat leaves aspect undefined.'),
    question('d8', 'What does D8 maximise among downhill neighbours?', ['Raw drop regardless of distance', 'Value of the neighbouring cell', 'Drop divided by step length'], 2, 'The slope along each connection normalises drop by its step length. A diagonal grid step is longer than a cardinal one.'),
  ],
  sourceKeys: ['dem', 'slope', 'longley', 'lidar'],
});

export const los = lesson({
  id: 'gis-los-viewshed-analysis',
  title: 'Line-of-sight and viewshed analysis',
  summary: 'Find terrain blockers, account for curvature and distinguish visibility from radio performance.',
  intuition: 'From a footbridge you can see a friend on the far bank. Step down to the river and a small mound hides them, although neither of you moved far. One bump in the right place is enough.',
  figureAfter: 'Test the full path',
  conceptFigures: {
    'Curvature and propagation': ['curvature-drop', 'clear-but-weak'],
    'Report coverage with conditions': 'near-miss',
  },
  minutes: 40,
  prerequisites: [terrain.id],
  outcome: 'Classify sampled targets as visible or occluded and report sensitivity to surface and height.',
  lab: 'lab-gis-02',
  labOptions: { initialMode: 'Viewshed' },
  labPrompt: 'Read the number of visible cells and find the ridge that hides the east edge. Raise the observer from 12 m to 50 m. More cells become visible, but the ridge still stands above the line. Now move the column from 44 to 30, up the slope, and read the count again. It is higher still. Last, set the observer back to 12 m and stay at column 30. Now fewer cells are visible than at the start. Why does the higher ground help only with the tall mast? Look at the map. A striped band now lies just east of the cross, because the rounded top of the hill you stand on hides the slope below it.',
  labModelNote: 'Each line of sight is tested at the cells that it crosses. Curved Earth is included. Bending of light in the air and plants are left out. The target is always the bare ground.',
  concepts: [
    { title: 'Test the full path', text: 'A line-of-sight profile takes a slice of the terrain along the line from the observer to the target. Compare the terrain heights with the height of the viewing line at the same locations.\n\nAt fraction $t$ of the horizontal separation, the line height is $(1-t)z_o+tz_t$, where $z_o$ and $z_t$ are the heights of the observer’s eye and of the target, ground included. A terrain sample above this line blocks the geometric view.\n\nA **viewshed** repeats the test for every target cell. A line that is tested only at cell centres can miss a ridge that lies between them.' },
    { title: 'Curvature and propagation', text: 'For horizontal range $d$ small compared with Earth radius $R$, a spherical surface falls below the local tangent by approximately $d^2/(2R)$ metres. Subtract that drop from terrain and target on the same tangent before interpolating the sightline.\n\nAir also bends light and radio waves a little, which is called **refraction**, and each needs its own model.\n\nA clear view does not promise a good radio link. Leaves weaken the signal. A radio wave also needs free space around the straight line, called the **Fresnel zone**. Echoes that arrive by other routes, called multipath, can disturb it, and the receiver has its own limits.' },
    { title: 'Report coverage with conditions', text: 'Specify the observer offset, target offset, DEM or DSM date, vertical datum and grid resolution.\n\nA terrain error of one metre can change the answer for a line that only just clears the ground. Compute a lower and upper coverage estimate by varying plausible placement and surface error. Compare known visible and occluded landmarks during the field check.' },
  ],
  examples: [{ title: 'A ridge in the profile', text: 'On a flat tangent approximation the observer is 120 m and target 100 m above the reference datum. A mid-path ridge at 114 m blocks the ray at 110 m. Raising the observer to 130 m raises the midpoint ray to 115 m, so the sample clears by 1 m. Treat this clearance as sensitive to DEM error. At a 10 km range, Earth curvature drop is about 7.85 m for $R=6.371\\times10^6$ m, so use one reference for the terrain and target heights when extending the test.' }],
  applications: 'For a civilian hydrology network, compare candidate relay placements against a measured station inventory, then check propagation and maintenance access separately. Keep unknown areas outside valid elevation coverage distinct from occluded areas.',
  takeaways: 'Visibility is a geometric property of an observer-target pair and a specified surface. Radio connectivity requires additional evidence.',
  questions: [
    { prompt: 'What happens to model visibility when you raise the observer and keep all targets and terrain fixed?', answer: 'A previously visible target stays visible because the sightline at every intermediate point rises by the observer increment times $1-t$.' },
    { prompt: 'Can you classify a target occluded because one interior DEM cell is missing?', answer: 'Treat the path as unknown unless a measured cell independently blocks it. A missing height does not establish an obstruction or a clearance.' },
  ],
  check: [
    question('ridge', 'The observation and target heights are 40 m and 20 m. On a flat tangent model, does a 29 m mid-path sample occlude the ray?', ['No, the ray is at 30 m', 'Yes, because the target is lower', 'Yes, because the midpoint ray is at 20 m'], 0, 'Linear interpolation gives 30 m at the midpoint. Compare the terrain against the interpolated ray at the same point.'),
    question('unknown', 'What can a clear bare-earth viewshed establish for a forest radio relay?', ['Guaranteed radio coverage', 'Sampled terrain clearance under stated assumptions', 'Available receiver power from height alone'], 1, 'The viewshed checks the sampled bare-earth geometry. Vegetation and radio link effects require additional evidence.'),
  ],
  sourceKeys: ['dem', 'slope', 'longley'],
});

export const tiling = lesson({
  id: 'gis-tiling-interpolation',
  title: 'Map tiling, pyramids and spatial interpolation',
  summary: 'Separate multiresolution raster delivery from the prediction of unsampled values.',
  intuition: 'Zoom into a photograph and you may find more detail that was there all along. Zoom into a rain map drawn from six gauges and you find nothing new, because nobody measured the rain between them. The map only looks as if someone did.',
  figureAfter: 'Zoom levels and grid support',
  conceptFigures: {
    'Distance as a weighting rule': 'nearer-counts-more',
    'Kriging and spatial dependence': 'lag-bins',
  },
  minutes: 45,
  prerequisites: [terrain.id],
  outcome: 'Locate an XYZ tile and compare interpolation methods with spatial holdouts.',
  lab: 'lab-gis-05',
  labPrompt: 'Start with the free point and read the shares. Raise the power to 6. The nearest gauge takes over, and the map falls into blocks around the gauges. Set the power back to 2 and choose “Gauge F, left out”. The estimate stays far below the real 30 mm. Try other powers. No power can reach 30 mm, because a weighted average never goes above the highest reading that it uses.',
  labModelNote: 'The six gauges and their readings are invented. The map shows an estimate in each half-kilometre cell. That says nothing about how good the estimate is.',
  concepts: [
    { title: 'Zoom levels and grid support', text: 'A web map is cut into square **tiles**, and each zoom level has a finer set. The stack of levels is called a **pyramid**. In the common XYZ scheme, zoom $z$ has $2^z$ tiles per axis. Column x grows east and row y grows south from the upper-left.\n\nA parent $(z,x,y)$ has four children at the next zoom with coordinates $(2x+i,2y+j)$ for $i,j$ in {0,1}. Some schemes count rows from the bottom.\n\nA Cloud Optimized GeoTIFF (COG) is one raster file that holds its own tiles and coarser copies, called **overviews**, in its own CRS. An XYZ server offers tiles in a fixed public scheme, often in Web Mercator.' },
    { title: 'Distance as a weighting rule', text: '**Interpolation** estimates a value where nobody measured. **Inverse distance weighting** (IDW) does it by letting near samples count more. It predicts $\\hat z=\\sum_i w_i z_i/\\sum_i w_i$ with $w_i=d_i^{-p}$, for distance $d_i$ in metres and exponent $p>0$. If a gauge sits exactly at the point, use its reading directly.\n\nLarger $p$ gives more weight to the closest station and can draw false rings around lonely gauges. Use only gauges from a neighbourhood that makes sense, and allow for ridges or height where the rain depends on them.' },
    { title: 'Kriging and spatial dependence', text: '**Kriging** also mixes nearby readings, but it first learns from the data how quickly readings become unlike each other with distance. A **semivariogram** shows how different the readings tend to be at different distances apart. Group observed pairs by separation distance, such as pairs 1–2 km apart. For each group, called a lag bin, take half the mean squared difference across sample pairs in that bin.\n\nOrdinary kriging fits a model of how readings vary with distance. It uses that model and the sample positions to weight the readings. The weights sum to one under the assumption that the mean is constant across the area and its value is unknown.\n\nKriging also reports a prediction variance, a measure of its own doubt. That number is only as good as the chosen model and the placement of the gauges. Where values change steeply, depend on direction or rest on few gauges, build that into the model or predict for a smaller area.' },
  ],
  examples: [{ title: 'Predict rainfall between two stations', text: 'At a 100 m output-grid cell, stations 1 km and 2 km away report 10 and 22 mm over the same day. For p = 2 the relative weights are 4 and 1, giving $(4\\times10+22)/5=12.4$ mm. A plain average gives 16 mm and ignores distance. Compare IDW against a fitted kriging model by holding out spatial groups of gauges and reporting errors in mm. A 100 m output spacing describes sampling of the prediction, while the gauge spacing controls available evidence.' }, {
    title: 'Compare weights on a synthetic transect',
    text: 'Suppose empirical lag bins at 1 and 2 km have semivariance 1 and 2 mm², and fit a straight line through zero, γ(d) = d mm², with d expressed in km over this short transect. Two stations at 0 and 4 km read 10 and 18 mm. For a prediction at 1 km, ordinary kriging solves three equations for the two weights and a helper number μ. They are 4w₂ + μ = 1, 4w₁ + μ = 3 and w₁ + w₂ = 1. The weights are 0.75 and 0.25, giving 12 mm. Inverse-distance-squared gives weights 0.9 and 0.1 and a prediction of 10.8 mm. An independent observation of 11.5 mm has absolute errors 0.5 and 0.7 mm for this point. Test across held-out spatial groups before choosing a method.',
  }],
  applications: 'Build overview levels with an averaging rule for a continuous intensive variable and an appropriate category rule for thematic labels. If pixels represent totals, verify conservation separately. Publish the same model, mask and metadata across zoom levels.',
  takeaways: 'A pyramid changes display scale. Interpolation estimates an unmeasured value from a model and deserves external error checks.',
  questions: [
    { prompt: 'Which tile is the parent of XYZ (zoom 4, x = 11, y = 6)?', answer: 'At zoom 3, take the floor of each coordinate divided by 2. The parent is (3, 5, 3).' },
    { prompt: 'A random validation split scores well, but omitted watersheds show large errors. Why?', answer: 'Nearby training and validation gauges likely share weather structure. Holding out watersheds probes performance in areas with weaker training coverage.' },
  ],
  check: [
    question('tile', 'Which row is one step south of XYZ y = 6?', ['5', '7', '12'], 1, 'XYZ y increases south at fixed zoom. Doubling y is part of a zoom-level change.'),
    question('weights', 'For IDW p = 2, what is the weight ratio of samples 1 km and 3 km away?', ['3:1', '1:9', '9:1'], 2, 'The weight is inverse squared distance. The nearer sample contributes nine times the farther one before normalisation.'),
  ],
  sourceKeys: ['longley', 'psu', 'tileEnvelope', 'cog', 'slope'],
});

export const physics = lesson({
  id: 'gis-remote-sensing-physics',
  title: 'Remote sensing physics and acquisition',
  summary: 'Connect the detected signal, its source and the atmosphere to what a mapped product can show.',
  intuition: 'A dark patch in a holiday photo may be a lake, a shadow or a smudge on the lens. You decide by thinking about where the light came from and what lay in its way. A satellite image needs the same questions.',
  figureAfter: 'Reflected, emitted and transmitted signals',
  conceptFigures: {
    'Follow the light from source to measurement': 'light-ledger',
    'Atmospheric windows and geometry': ['cloud-and-window', 'layover-and-shadow'],
    'The acquisition opportunity': 'passes-and-cloud',
  },
  minutes: 35,
  prerequisites: ['gis-how-we-measure-from-a-distance', dataModels.id],
  outcome: 'Choose a complementary optical, thermal or active acquisition for a civilian mapping objective.',
  concepts: [
    { title: 'Follow the light from source to measurement', text: 'Irradiance is power arriving per unit of surface area (W/m²), such as sunlight reaching one square metre of ground. **Radiance** describes power travelling in a particular direction per unit of projected area and solid angle (W/m²/sr). Solid angle measures how wide a cone of directions is. Think of the light reaching the sensor from a small patch in the scene. A calibrated sensor can report the radiance summed over its band.\n\n**Reflectance** is the fraction of the arriving light that a surface reflects under stated conditions, so it has no unit.\n\nWarm surfaces also emit. How much depends on temperature and on **emissivity**, which compares the surface with an ideal emitter, called a blackbody, at the same temperature.\n\nSee [Radiance, irradiance and photometry](#course/electro-optical-infrared-engineering/radiometric-quantities) and [Planck spectra and thermal emission](#course/electro-optical-infrared-engineering/thermal-spectra) for derivations.' },
    { title: 'Reflected, emitted and transmitted signals', text: 'Passive reflective sensors measure sunlight redirected by the surface and atmosphere. Passive thermal sensors measure what the surface emits, plus some reflected warmth and some from the air itself.\n\nActive sensors supply their own energy. LiDAR, short for light detection and ranging, times pulses of light. Synthetic aperture radar (SAR) sends microwaves and combines the echoes from many positions along its path, as if it had one very long antenna.\n\nBrightness in a SAR image depends on how rough the surface is, on its structure, on the viewing angle and on how the material responds to electric fields, which water changes strongly.' },
    { title: 'Atmospheric windows and geometry', text: 'An **atmospheric window** is a range of wavelengths that passes through the air well. Outside a window the air absorbs much of the signal. In a band that water vapour absorbs, a patch of land can be hard to see even on a clear day.\n\nClouds block many optical bands. The microwaves of common SAR systems pass through most cloud and need no sunlight. Heavy rain, wavelength and geometry still affect them.\n\nRadar sorts echoes by distance, and that causes two faults in steep land. In **layover**, the top of a slope is nearer to the radar than its foot, so the image shows them in the wrong order or on top of each other. In **radar shadow**, a slope hides the ground behind it and no pulse arrives there.' },
    { title: 'The acquisition opportunity', text: 'Orbit, swath and viewing geometry determine when an instrument can see a location. The swath is the strip it observes on a pass.\n\nA repeat ground track tells you when it flies over the same path. Effective revisit describes when it can observe the site again, possibly from a different path or viewing angle. Overlapping swaths or several satellites can shorten the wait. Clouds can postpone an optical measurement well past the nominal revisit.\n\nWhen you compare dates, note where the Sun and the sensor stood, the direction of the orbit if it matters, and how much usable area is left after screening.' },
  ],
  examples: [{ title: 'Cloudy week after a flood', text: 'An optical-only workflow leaves gaps where clouds obscure the floodplain. Compare calibrated SAR scenes from the same viewing geometry to identify candidates for inundation. Smooth open water often returns weakly, while vegetation and buildings can complicate the contrast. Exclude radar shadow and use gauges or independent observations. Keep a cloud-free optical acquisition for later interpretation.' }],
  applications: 'Record expected signal contrast, likely confounders and independent validation evidence before ordering or selecting imagery. For forest structure use a LiDAR acquisition designed for ground and canopy returns, plus a separate plan for assessing coverage.',
  takeaways: 'A sensor measurement depends on illumination, atmosphere, material and acquisition geometry. A mapped class is a subsequent inference.',
  questions: [
    { prompt: 'Why might two surfaces at the same physical temperature have different thermal radiances?', answer: 'Their emissivities and reflected environments can differ. The atmosphere can also alter the signal on its way to the sensor.' },
    { prompt: 'Can a five-day nominal optical revisit guarantee one usable scene every five days?', answer: 'Cloud, acquisition scheduling and observation geometry determine usable coverage. Use the available valid acquisitions to assess actual gaps.' },
  ],
  check: [
    question('passive', 'Which sensor can collect its own range measurement without sunlight?', ['Passive visible camera', 'Passive thermal imager', 'Active pulsed LiDAR'], 2, 'Pulsed LiDAR supplies light and times its returns. Passive sensors record available reflected or emitted energy.'),
    question('sar-dark', 'What should you do before labelling all dark SAR pixels as floodwater?', ['Screen shadow and validate against independent observations', 'Treat darkness as a universal water signature', 'Double the pixel size until shadows disappear'], 0, 'Several mechanisms can produce low return intensity. Validation and geometry distinguish possible water from competing explanations.'),
  ],
  sourceKeys: ['nasa', 'lillesand', 'sensor', 'psu'],
});

export const spectral = lesson({
  id: 'gis-spectral-signatures-resolution',
  title: 'Spectral signatures and the four resolutions',
  summary: 'Read band reflectance and choose acquisition characteristics for a mapping decision.',
  intuition: 'A real leaf and a leaf cut from green paper can look the same to your eye. A camera that sees just beyond red shows them apart at once, because only the real leaf shines there. Looking in more colours can matter more than looking closer.',
  figureAfter: 'Four independent aspects of an acquisition',
  conceptFigures: {
    'A band is a weighted sample': 'band-response',
    'Compare signatures on the same footing': ['three-signatures', 'finer-grid-same-detail'],
  },
  minutes: 40,
  prerequisites: [physics.id],
  outcome: 'Interpret six-band signatures and justify compromises in spatial, spectral, temporal and radiometric resolution.',
  lab: 'lab-gis-03',
  labPrompt: 'The cross starts on vegetation. Compare its red and near-infrared bars. Move the column to 39 to reach water, where both bars are low and near infrared is the lower one. Then change to Colour infrared and SWIR. Watch which bars get the letters R, G and B, and how plants and water change colour on the map.',
  labModelNote: 'This invented scene has six bands. Its reflectance has already been corrected for the air. Each screen colour uses the square root of the reflectance, which makes dark areas easier to see.',
  concepts: [
    { title: 'A band is a weighted sample', text: 'A sensor band combines radiation across a range of wavelengths into one reading. Its spectral response curve shows how strongly the instrument responds to each wavelength, so wavelengths where it is more sensitive count more in that reading.\n\n**Multispectral** instruments use a few chosen bands. These often cover visible light, near infrared (NIR), which lies just beyond red, and shortwave infrared (SWIR), which lies further out. **Hyperspectral** instruments provide many narrow, typically contiguous bands to show narrow dips where a material absorbs light.\n\nA narrow band collects less light in the same time. How far the signal stands above the noise, and how well it is calibrated, decide whether a finer spectral distinction is usable.' },
    { title: 'Four independent aspects of an acquisition', text: '**Spatial resolution** describes how close ground features can be while the sensor still shows them separately. Blurred optics can spread one feature over several pixels.\n\n**Spectral resolution** describes how narrowly and where the sensor samples wavelengths.\n\n**Temporal resolution** describes when and how often usable observations are available.\n\n**Radiometric resolution** describes how small a change in signal the sensor can distinguish, given noise and the steps used to store numbers. Finer number steps do not help with differences smaller than the noise.\n\nThese aspects compete. A sensor that sees a wide strip often may notice a change sooner than one that sees fine detail rarely.' },
    { title: 'Compare signatures on the same footing', text: 'Vegetation often absorbs red light and reflects strongly in NIR. Open water often absorbs strongly in NIR and SWIR. Mud in the water, glare from the Sun, mixed pixels and light from the ground next door can all change this pattern.\n\nThe bands of the Sentinel-2 satellites have different pixel sizes. B4 (red) and B8 (NIR) are 10 m, while B11 and B12 (SWIR) are 20 m. Bring the bands to one common pixel size before you combine them.\n\nA **false-colour composite** shows chosen bands as the red, green and blue of a screen. It can make differences between materials easy to see.' },
  ],
  examples: [{ title: 'Avoid invented spatial detail', text: 'A narrow 12 m channel crosses 20 m SWIR pixels. Resampling the SWIR raster to 10 m gives more samples of the same information. Estimate a mixed-pixel uncertainty or choose a finer sensor if the channel itself must be delineated. For a vegetation composite, putting NIR in the red display channel makes high-NIR vegetation appear red under a typical stretch.' }],
  applications: 'Pick a pilot site with open water, canopy and bare material. Compare reflectance by band and capture class variability before using colour or thresholds as evidence. Publish band mapping and display stretch with each map.',
  takeaways: 'Band placement, footprint, revisit and usable signal precision determine which differences the sensor can observe.',
  questions: [
    { prompt: 'Would using a 16-bit output file recover physical precision from a noisy 12-bit sensor?', answer: 'A wider datatype can preserve calculation precision. Instrument noise and original quantisation still constrain the measured information.' },
    { prompt: 'How can healthy vegetation appear bright red in a colour-infrared composite?', answer: 'Its strong NIR signal is sent to the red display channel. The display colour encodes the channel assignment.' },
  ],
  check: [
    question('support', 'What is gained by resampling a 20 m SWIR band to 10 m?', ['A common computational grid', 'True 10 m SWIR measurement detail', 'An extra spectral band'], 0, 'Resampling changes the grid and leaves sensor bandwidth and measured spatial detail bounded by the native data.'),
    question('bands', 'Which measurement design best resolves two nearby absorption features?', ['More repeat visits at identical band placement', 'Narrow bands placed across the features with usable signal-to-noise', 'Larger pixels alone'], 1, 'The separation is spectral. More visits or larger footprints may affect other trade-offs and cannot separate features the bands integrate together.'),
  ],
  sourceKeys: ['lillesand', 'sensor', 'nasa'],
});

export const correction = lesson({
  id: 'gis-correction-environmental-indices',
  title: 'Radiometric correction and environmental indices',
  summary: 'Decode imagery product levels and compute NDVI, open-water NDWI, NBR and dNBR with stated masks.',
  intuition: 'Two people hold an apple under a bright lamp and a dim one. Both the red and the green of the apple get darker, but the balance between them hardly changes. Comparing two bands with each other uses the same idea, once each stored number has been turned back into light.',
  figureAfter: 'Digital numbers and product levels',
  conceptFigures: {
    'Band math with explicit wavelengths': 'index-balance',
    'Change needs matched evidence': 'before-after-fire',
  },
  minutes: 45,
  prerequisites: [spectral.id],
  outcome: 'Compute defensible index values from correctly decoded co-registered reflectance bands.',
  lab: 'lab-gis-03',
  labOptions: { initialView: 'Index' },
  labPrompt: 'The cross starts on vegetation, and NDVI is 0.750. Move the column to 39 to reach water. NDVI turns negative. Change the index to NDWI, and the same pixel turns strongly positive. Then choose NBR and compare the burn scar at column 68, row 30 with the vegetation at column 45, row 20.',
  labModelNote: 'The indices use the invented reflectance and not the colours on the screen. The scene has no cloud and no missing pixels.',
  concepts: [
    { title: 'Digital numbers and product levels', text: 'A digital number (DN) is the number stored for a pixel. It may be a sensor reading or a physical value packed into a whole number. Use the product’s documentation to find the scale and offset that convert valid numbers and the mask that identifies missing ones.\n\nThe numbers can stand for different levels of processing. Calibration gives radiance at the sensor. **Top-of-atmosphere reflectance** compares that with the sunlight that arrived for the Sun’s position. **Surface reflectance** goes one step further and removes an estimate of what the air scattered and absorbed.\n\nAs an example, take the surface reflectance product of Sentinel-2, called L2A, after processing version (baseline) 04.00. Valid values decode with $R=(D+o)/s$, where $D$ is the digital number, $o$ is the band-specific BOA_ADD_OFFSET, and $s$ is the QUANTIFICATION_VALUE from product metadata. DN 0 is nodata. Preserve quality flags and review the processing baseline before comparing dates.' },
    { title: 'Band math with explicit wavelengths', text: 'An **index** combines bands into one number. For nonnegative reflectances $a,b$, the **normalised difference** $(a-b)/(a+b)$ lies in $[-1,1]$ when the denominator is positive. The ratio is positive when $a$ exceeds $b$ and zero when the two valid bands are equal. Leave out pixels whose sum is zero or very small.\n\nThe normalised difference vegetation index (NDVI) uses near-infrared (NIR) and red reflectance. The normalised difference water index (NDWI), in McFeeters’ version for open water, uses Green and NIR. Other authors use the name NDWI for an index of moisture made from NIR and SWIR, so always publish the formula. The normalised burn ratio (NBR) uses NIR and SWIR2, the longer of the two shortwave bands.\n\nCorrection can leave some reflectances slightly below zero. Then the index can leave the range from −1 to 1, so decide in advance how to treat such pixels.' },
    { title: 'Change needs matched evidence', text: 'Compute $\\mathrm{dNBR}=\\mathrm{NBR}_{\\rm pre}-\\mathrm{NBR}_{\\rm post}$ using the same pixel grid and a similar time of year.\n\nPre-fire NIR often falls and SWIR rises after burning, increasing dNBR. Clouds, shadows, seasonal plant changes, soil moisture and misalignment between images can all cause a difference without fire.\n\nDefine the area available in both dates and keep it separate from the full study extent. Calibrate local class thresholds with observations and state whether indices are unitless or stored with an integer scaling factor.' },
  ],
  examples: [{ title: 'An offset changes a ratio', text: 'For Landsat Collection 2 surface reflectance, use scale 0.0000275 and offset −0.2. Red DN 10,000 gives 0.075 and NIR DN 24,000 gives 0.460. The raw-DN ratio is about 0.412, while the decoded NDVI is about 0.720. A common multiplicative scale cancels in the ratio, but a common additive offset changes the denominator. Mask invalid pixels before computing either band ratio.' }],
  applications: 'Use the metadata and quality mask for each acquisition. Analyse NBR on a shared 20 m support for Sentinel-2 B8 and B12, and verify the sub-pixel alignment and cloud/shadow mask along sharp edges.',
  takeaways: 'Calibrate, align and mask bands before taking a ratio. Carry the formula, scale and valid area with the result.',
  questions: [
    { prompt: 'Pre-fire NIR/SWIR2 are 0.48/0.12. Post-fire they are 0.22/0.38. Calculate dNBR.', answer: 'The NBR values are 0.60 and about −0.267. Their difference is about 0.867. A severity class requires local evidence and a stated threshold convention.' },
    { prompt: 'A pixel has Red 0.04, Green 0.06, and NIR 0.01 reflectance. What is its NDVI?', answer: '$(\\mathrm{NIR}-\\mathrm{Red})/(\\mathrm{NIR}+\\mathrm{Red})=(0.01-0.04)/(0.01+0.04)=-0.60$.' },
    { prompt: 'A pixel has Red 0.04, Green 0.06, and NIR 0.01 reflectance. What is its open-water NDWI?', answer: '$(\\mathrm{Green}-\\mathrm{NIR})/(\\mathrm{Green}+\\mathrm{NIR})=(0.06-0.01)/(0.06+0.01)\\approx0.714$.' },
  ],
  check: [
    question('zero', 'How should an index pipeline handle valid input bands whose sum is zero?', ['Store −1 as water', 'Mark the ratio as undefined', 'Replace the denominator with 1 without recording it'], 1, 'The normalized difference has zero denominator. Water labels and replacement arithmetic would make unsupported values look measured.'),
    question('change-order', 'Which expression gives the dNBR convention used here?', ['Post-fire NBR minus pre-fire NBR', 'Post-fire NDVI minus pre-fire NBR', 'Pre-fire NBR minus post-fire NBR'], 2, 'Use the same NBR definition on each date and subtract post-fire from pre-fire. Mixing index definitions changes the quantity.'),
  ],
  sourceKeys: ['sentinel', 'landsat', 'ndwi', 'nbr', 'sensor'],
});
