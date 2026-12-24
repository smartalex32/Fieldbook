import { lesson, question } from './lesson.js';
import { earth, spatialQueries } from './foundations.js';
import { correction, los, physics, terrain, tiling } from './applied.js';

export const classification = lesson({
  id: 'gis-classification-change-detection',
  title: 'Image classification, segmentation and change detection',
  summary: 'Compare classification approaches and estimate map error using independent reference observations.',
  intuition: 'A smoke alarm that never rings is right on almost every day of the year. It is still useless on the one day that matters. A map that is 95% correct can fail in the same way if the thing you look for is rare.',
  figureAfter: 'Measure omission and commission',
  conceptFigures: {
    'Define the mapping unit and evidence': 'learn-or-group',
    'Measure change as a class in its own right': 'strata-area',
  },
  minutes: 45,
  prerequisites: ['gis-from-observations-to-labels-and-shapes', correction.id],
  outcome: 'Design a change-map validation sample and calculate class-specific and area-adjusted accuracy.',
  lab: 'lab-gis-06',
  labPrompt: 'The lab opens with the worked example of 100 km² mapped as cleared. Change “Mapped stable but really cleared” from 5% to 10%. The estimate rises by 45 km², although the map itself did not change. Set it to 0% and lower “Mapped clearing confirmed” instead. Now the estimate falls below the mapped area. Which of the two accuracies moves in each case?',
  labModelNote: 'The whole map covers 1,000 km². The shares are treated as exact here. A real check uses a limited number of points, so its result needs an uncertainty interval.',
  concepts: [
    { title: 'Define the mapping unit and evidence', text: '**Supervised classification** learns from labelled reference examples. For a forest map, use documented labels and predictors such as masked reflectance, texture and seasonal metrics.\n\n**Unsupervised clustering** has no labels. It groups pixels whose values are alike, and a specialist decides what each group means.\n\n**Segmentation** joins pixels into regions before it assigns labels. It can keep a strip of riparian forest, the forest beside a river, in one piece, but it can also swallow a small clearing.\n\nState the smallest patch that the map will show, called the minimum mapping unit. Never use the examples kept for the final check to choose a model or a threshold.' },
    { title: 'Measure omission and commission', text: 'A confusion matrix counts how often two labels match or differ. Here the rows are labels from independent reference observations and the columns are the labels the map assigned to the same locations.\n\n**Producer’s accuracy** divides correct class assignments by all reference examples of that class. It measures how well the map captures the reference class. What it misses is called **omission**.\n\n**User’s accuracy** divides correct class assignments by all map assignments to the class in the sample or estimated population. It measures how often a mapped class is correct. The wrong ones are called **commission**.\n\nIf some classes were checked more heavily than their area deserves, weight the counts by area first. Otherwise the percentages describe the sample and not the map.' },
    { title: 'Measure change as a class in its own right', text: 'One way to find change is **image differencing**. It subtracts two aligned images and applies a threshold chosen for those dates. Another is to classify each date and compare the two maps, which can add up the errors of both.\n\nTo check the result, draw an independent **probability sample**, in which every place has a known chance of being chosen. Give a rare map class its own sampling group, called a **stratum**, so that it is represented. Within each group, estimate the fraction of its area that belongs to each reference class. Then weight those fractions by how much area the group covers on the map.\n\nReport an uncertainty interval, and say how often the people who made the reference labels disagreed.' },
  ],
  examples: [{ title: 'Accuracy is different from mapped area', text: 'Suppose 100 km² are mapped as cleared and 900 km² as stable. Independently sample 100 points in each stratum. Reference data confirm 80 of the mapped cleared points and 5 of the mapped stable points as cleared. The estimated cleared area is $100(0.80)+900(0.05)=125$ km². User’s accuracy for mapped clearing is 80%. Estimated producer’s accuracy for reference clearing is $80/125=64$%. Counting observed cleared points directly as 85/200 would ignore stratum area. Supply a design-based interval before reporting the area.' }, {
    title: 'Classify a two-date transition',
    text: 'For this fixture, label valid cells vegetation where the normalised difference vegetation index (NDVI) is at least 0.45, and otherwise other. Cell A has (red, NIR) = (0.10, 0.40) before and (0.16, 0.24) after. Its NDVI moves from 0.60 to 0.20, so record vegetation to other. Cell B has A’s before reflectance and a cloudy after observation. Record its transition as unavailable and report one valid change candidate out of two cells. The threshold is a synthetic rule for this exercise and needs independent validation on real data.',
  }],
  applications: 'For five-year riparian loss, keep seasonal windows comparable, partition by independent reaches and audit narrow boundaries. Report support, cloud-free coverage and sample design with area and class-specific accuracy.',
  takeaways: 'Use independent reference data, estimate error by class and weight each validation stratum for area inference.',
  questions: [
    { prompt: 'In an equal-probability validation sample, 30 of the 40 points mapped as forest are confirmed as forest. The reference data show 50 forest points in total. What is the forest user\'s accuracy?', answer: 'Condition on points mapped as forest. Of those 40, 30 are forest in the reference, so user\'s accuracy is 30/40 = 75%.' },
    { prompt: 'In an equal-probability validation sample, 30 of the 40 points mapped as forest are confirmed as forest. The reference data show 50 forest points in total. What is the forest producer\'s accuracy?', answer: 'Condition on points that are forest in the reference. Of those 50, 30 are mapped as forest, so producer\'s accuracy is 30/50 = 60%.' },
    { prompt: 'Why hold out entire reaches when a model uses texture from a moving neighbourhood?', answer: 'Nearby pixels share both scene context and some input samples. Splitting by reach reduces this leakage and better tests new locations.' },
  ],
  check: [
    question('producer', 'Which denominator belongs to producer’s accuracy for forest?', ['All map-labelled forest examples', 'All reference-labelled forest examples', 'All examples'], 1, 'Producer’s accuracy estimates the fraction of reference forest found. The first denominator gives user’s accuracy, and the last belongs to overall accuracy.'),
    question('area', 'A rare map class was oversampled to estimate its accuracy. How do you estimate total cleared area?', ['Use each mapped stratum area times its reference clearing fraction, then sum', 'Multiply unweighted sampled clearing proportion by total area', 'Use the raw mapped clearing area as ground truth'], 0, 'Mapped stratum areas restore the sampling design. Unweighted on-site counts overrepresent oversampled strata and a map-only area ignores known omissions and commissions.'),
  ],
  sourceKeys: ['accuracy', 'lillesand'],
});

export const lidar = lesson({
  id: 'gis-lidar-point-clouds',
  title: 'LiDAR, point clouds and canopy height models',
  summary: 'Interpret pulse returns and derive bare-earth, surface and canopy models from classified points.',
  intuition: 'Shine a torch down through a tree at night. Some light lands on leaves, some on lower branches and a little reaches the grass. A laser pulse splits up in the same way, and each part comes back at its own time.',
  figureAfter: 'Grid three different quantities',
  conceptFigures: {
    'Return order and classification': 'one-pulse',
    'From LAS to working subsets': 'boxes-in-boxes',
  },
  minutes: 45,
  prerequisites: [terrain.id, physics.id],
  outcome: 'Choose return and class filters, grid paired elevation surfaces and retain ground-support gaps.',
  lab: 'lab-gis-04',
  labPrompt: 'The slice at 20 m south crosses a building near the probe. Compare First with Last. The first returns come from plants and the roof, and here every last return is ground. Then change the derived profile to CHM and find the gap at the roof. Move the slice to 4 m south, and switch between Last and Ground-classified. The point at 64 m disappears, because that last return is a branch. The ground there is unknown, and so is the plant height.',
  labModelNote: 'The 2,500 points are invented and already sorted into classes. This building also has a ground point under its roof, which real data usually lacks.',
  concepts: [
    { title: 'Return order and classification', text: 'A pulse travels out and back, so the range is half of the distance that light covers in the measured delay. With delay $\\Delta t$ and speed of light $c$, the range is $R=c\\Delta t/2$ when the transmitter and receiver sit together. Map coordinates also need platform position, orientation and timing calibration.\n\n**Return number** describes order within a pulse. **Classification** describes the estimated source. In LAS, the common file format for point clouds, class 2 is ground, class 5 high vegetation and class 6 building.\n\nDense canopy can produce a last return from a lower branch, and a single return from a bare surface can be both first and last.' },
    { title: 'From LAS to working subsets', text: 'LAS stores point coordinates with scales and offsets, plus information about returns, classifications and the data itself. LAZ compresses those point records.\n\nCloud Optimized Point Cloud (COPC) 1.0 arranges compatible LAZ points in an octree, which divides a 3D region into up to eight smaller boxes at each step. A reader can use byte offsets to fetch just the boxes it needs at an appropriate level of detail.\n\nQGIS is a free desktop GIS program. In QGIS 3.44 open a compatible COPC point cloud layer and select Classification symbology. Check the CRS and class histogram before working with a clipped subset. Display density and query fidelity depend on the chosen level and tools.' },
    { title: 'Grid three different quantities', text: 'Interpolate classified ground points to a digital terrain model (DTM), and write down how much ground evidence a cell needs. Derive a digital surface model (DSM) from the highest relevant returns on the same grid and vertical datum, after you check for stray points and gaps.\n\nIn vegetation cells the **canopy height model** (CHM) is $CHM=DSM-DTM$ in metres. In built cells the difference describes above-ground structures. Mask roofs if the intended product is vegetation height.\n\nA negative difference can expose registration or interpolation problems, even when the ideal height is nonnegative.' },
  ],
  examples: [{ title: 'A branch is the last return', text: 'A laser pulse returns at 31 m and 24 m, while nearby independent ground points indicate terrain at 20 m. Using its last return as the DTM would yield apparent canopy height 7 m. With the supported ground estimate the height is 11 m. If nearby ground support is inadequate, mark the canopy estimate as missing and show its coverage in the output.' }],
  applications: 'Compare ground density separately from total return density. Profile roads, steep slopes and dense canopy to detect ground classification errors. Record scan date, reference frame, vertical datum, algorithm and minimum support.',
  takeaways: 'Return order describes timing. Classification and local evidence determine which returns support a terrain model.',
  questions: [
    { prompt: 'DSM is 43.5 m and the aligned DTM is 29.0 m below a forested cell. What height do you report?', answer: 'The CHM is $43.5-29.0=14.5$ m. Confirm the top return represents vegetation and that ground support meets the quality policy.' },
    { prompt: 'Why can a dense point cloud still yield an uncertain DTM?', answer: 'Many returns can come from canopy and buildings while few reach the ground. The DTM depends on classified ground evidence and interpolation distance.' },
  ],
  check: [
    question('last', 'What does the last return field by itself establish?', ['Return order within the pulse', 'Proof of ground class', 'Canopy height above mean sea level'], 0, 'It records observed order. Ground assignment and height modelling need additional classification and elevation context.'),
    question('negative', 'A DSM and DTM subtraction gives −3 m near a steep edge. What action fits the evidence?', ['Publish a negative tree height', 'Inspect registration, masks and surface support', 'Add 3 m to every canopy estimate'], 1, 'A negative reconstructed height can diagnose inconsistent surfaces. Local inspection helps determine the cause before choosing a correction.'),
  ],
  sourceKeys: ['lillesand', 'lidar', 'copc', 'pointCloudQgis'],
});

export const photogrammetry = lesson({
  id: 'gis-photogrammetry-3d',
  title: 'Photogrammetry and structure-from-motion',
  summary: 'Recover scene geometry from overlapping images and check an orthomosaic against independent control.',
  intuition: 'Look at a near lamp post with one eye and then with the other. It jumps sideways against the houses behind it, and a post further away jumps less. The size of that jump tells you how far away the post is.',
  figureAfter: 'Correspondence and stereo depth',
  conceptFigures: {
    'Read the shift between image coordinates': 'row-disparity',
    'Bundle adjustment and scale': ['small-shift-big-error', 'free-to-scale'],
    'Orthorectify before mosaicking': 'leaning-hill',
  },
  minutes: 40,
  prerequisites: [lidar.id, earth.id],
  outcome: 'Explain stereo geometry, bundle adjustment, control and orthorectification, and diagnose weak recovery geometry.',
  concepts: [
    { title: 'Read the shift between image coordinates', text: `Two photos taken side by side form a stereo pair. **Rectifying** the pair aligns the images so that the same scene point appears on the same row in both. To match a point from one image, you can then search across that row. Focal length in pixels converts the ratio of lateral distance to depth into a pixel shift. A focal length of 1000 px means a ray with lateral-to-depth ratio 0.1 falls 100 px from the principal point, the spot in the image straight ahead of the lens.

\`\`\`text
Left image, row 200     ─────────● at x = 340 px────
Right image, row 200    ─────● at x = 300 px────────
Plus X points right in both images. Disparity = 340 − 300 = 40 px.
\`\`\`

With a 2 m camera separation, this pair gives 1000 × 2 / 40 = 50 m depth. If a reconstructed point predicts (339, 201) in the left image and you measured (340, 200), the measured-minus-predicted residual is (+1, −1) px, length √2 ≈ 1.41 px. Withheld surveyed checkpoints across the site still have to check its mapped position and shape.` },
    { title: 'Correspondence and stereo depth', text: 'A matched image feature corresponds to one scene point viewed through two camera centres. Once you know how the cameras stood, the match in the second image can only lie on one line, called an **epipolar line**.\n\nIn an ideal rectified stereo pair, $Z=fB/d$, where $B$ is camera baseline in metres, $f$ focal length in pixels and $d$ the measured horizontal disparity in pixels.\n\nA small disparity is especially sensitive to matching error. Smooth water, repeated patterns and moving leaves make matches unreliable.' },
    { title: 'Bundle adjustment and scale', text: '**Structure-from-motion** (SfM) matches features across photos and estimates where the cameras were, where they pointed and where some scene points lie in 3D. **Bundle adjustment** refines those estimates together by projecting each estimated point back into the photos and reducing the distance to its observed pixel.\n\nThe photo matches alone can leave the entire reconstruction free to move, rotate or change scale. Surveyed ground control points (GCPs) or other externally established geometry can anchor scale, orientation and position.\n\nIndependent **checkpoints** are withheld from the fit and used to assess ground accuracy.' },
    { title: 'Orthorectify before mosaicking', text: '**Orthorectification** uses the camera model and elevation data to place image pixels on a map grid. A hillside can appear shifted in a tilted view. The correction puts it at the estimated ground location, with accuracy that depends on how well the camera and elevation models fit.\n\nA mosaic joins many corrected images, picks the seams and evens out brightness. Hidden faces and newly exposed terrain can remain gaps, and a bare-earth DEM moves elevated objects differently from a DSM. Retain the camera adjustment report and ground checkpoint residuals.' },
  ],
  examples: [{ title: 'A low image residual can hide a warped ground model', text: 'With f = 1,000 px, B = 2 m and d = 40 px, depth is 50 m. Changing disparity by 1 px gives about 48.78 or 51.28 m. On a heritage site, five GCPs clustered at one corner can fit their image coordinates while the opposite edge bows. Distribute surveyed GCPs across the extent and elevation range, add cross-strips with varying view directions, and compare separate checkpoint errors at the far edge.' }],
  applications: 'Review image overlap, blur, view geometry and control distribution before dense reconstruction. Compare input surface date with acquisition date around embankments or construction. Mask unstable water imagery and report reconstruction gaps.',
  takeaways: 'Image reprojection residuals test internal consistency. Independent control tests the mapped coordinates and shape.',
  questions: [
    { prompt: 'A rectified image pair measures x = 225 px on the left and x = 205 px on the right. With focal length 800 px and baseline 1 m, what is the point depth?', answer: 'The disparity is 20 px, so the depth is $(800\\,\\mathrm{px})(1\\,\\mathrm{m})/(20\\,\\mathrm{px})=40\\,\\mathrm{m}$.' },
    { prompt: 'The fitted left image point is (224, 100) px and the observed point is (225, 100) px. What is the observed-minus-fitted image residual?', answer: 'The residual is (+1, 0) px, a 1 px offset in the positive x direction.' },
    { prompt: 'A photogrammetric reconstruction has small image residuals. What independent evidence checks ground accuracy?', answer: 'Compare mapped positions against surveyed checkpoints that were held out from the fit.' },
    { prompt: 'For fixed baseline and focal length, what happens to disparity when depth doubles?', answer: 'It halves. The same pixel measurement error causes a larger error in metres at greater depth.' },
    { prompt: 'Why should the checkpoints be separate from GCPs?', answer: 'The fit has already been adjusted to satisfy GCPs. Withheld checkpoints test performance at independent ground locations.' },
  ],
  check: [
    question('depth', 'With focal length 800 px, baseline 1 m and disparity 20 px, what is depth?', ['16 m', '40 m', '800 m'], 1, 'Divide the focal length times baseline by the disparity. Pixel units cancel, leaving metres.'),
    question('control', 'Which evidence most directly evaluates ground accuracy after bundle adjustment?', ['Average number of detected corners', 'Residuals at fitted GCPs alone', 'Coordinate residuals at withheld surveyed checkpoints'], 2, 'Independent checkpoints test the model away from fit constraints. Feature count and fitted residuals describe other aspects of the reconstruction.'),
  ],
  sourceKeys: ['sfm', 'lillesand', 'psu'],
});

export const uncertainty = lesson({
  id: 'gis-uncertainty-data-quality',
  title: 'Geospatial uncertainty, data quality and MAUP',
  summary: 'Separate position, attribute and sampling error and quantify how aggregation changes a result.',
  intuition: 'Two clocks in one house are both five minutes fast. Either one makes you early, but the time between breakfast on one and lunch on the other is still right. Whether errors matter depends on whether they are shared.',
  figureAfter: 'Propagate correlated uncertainty',
  conceptFigures: {
    'Estimate positional and attribute quality': 'checkpoint-residuals',
    'Follow a shared registration shift': 'shared-shift-bank',
    'Scale and zoning alter results': 'zones-change-means',
  },
  minutes: 35,
  prerequisites: ['gis-what-makes-a-map-reusable', spatialQueries.id, classification.id],
  outcome: 'Compute independent checkpoint RMSE and assess the effect of correlated error and reporting zones.',
  lab: 'lab-gis-07',
  labPrompt: 'With zones of 3 by 3 cells, one zone is hot. Move the boundaries by 2 cells. The hot spot is gone, although every alert is still in its place. That is the zoning effect. Move them back to 0 and choose 4 by 4 zones. The hot spot disappears again, this time through the scale effect. The mean of all cells stays the same throughout.',
  labModelNote: 'The alerts are invented. The limit of 3 for a hot spot is a choice made for this exercise.',
  concepts: [
    { title: 'Estimate positional and attribute quality', text: 'Compare the map with independent checkpoints spread over the whole area. For coordinate residuals $\\Delta x_i,\\Delta y_i$ in metres, the horizontal root mean square error is $RMSE=\\sqrt{\\sum_i(\\Delta x_i^2+\\Delta y_i^2)/n}$. Report signed means and component RMSE alongside this radial measure when directional bias matters. An **error ellipse** draws the direction and the spread of the errors as an oval. Say what share of the errors it should contain.\n\nAttribute error can be a quantity error in units such as metres or a confusion matrix for categories.' },
    { title: 'Follow a shared registration shift', text: 'Two surveys locate the same bank along a transect. Their true locations are 10 m and 13 m from the origin. Registering both to a reference shifted east by 2 m gives 12 m and 15 m. Subtracting still gives 3 m.\n\nYou cannot know an error like this in advance. If the whole job were repeated many times, it would come out differently each time. Its **standard deviation** says how large it typically is, in metres here. Its square is the **variance**. The standard deviation of an estimate is often called its **standard error**.\n\nSuppose the shared registration error has standard deviation 2 m, and each survey has independent 1 m marking error. Each variance is 2² + 1² = 5 m². Their **covariance**, the part of the variance that they share, is 4 m² because the registration term is common.\n\nThe difference has variance 5 + 5 − 2 × 4 = 2 m², giving standard deviation √2 m. Independent registration errors would instead give √10 m.' },
    { title: 'Propagate correlated uncertainty', text: 'Put generally, covariance measures whether errors in two values tend to move together. If the same shift moves two surveyed positions east by 2 m, the shift cancels when you subtract. For a difference $A-B$, $\\operatorname{Var}(A-B)=\\operatorname{Var}(A)+\\operatorname{Var}(B)-2\\operatorname{Cov}(A,B)$. With independent errors, covariance is zero.\n\nShared registration or sensor biases can correlate raster errors across dates or cells. Averaging thousands of neighbouring cells therefore need not yield the precision implied by thousands of independent samples.\n\nState which errors you assume to be linked when you draw an uncertainty band. Another way is to repeat the calculation with whole areas left out, chosen to match how the map was checked.' },
    { title: 'Scale and zoning alter results', text: 'The modifiable areal unit problem (MAUP) means that a summary can change when you group the same observations into different regions. The scale effect comes from making regions larger or smaller. The zoning effect comes from moving the boundaries while keeping regions at the same scale.\n\nWith four equal cells containing 2, 2, 8, 8 alerts, grouping low cells together and high cells together yields regional means 2 and 8. Pairing one low and one high yields 5 and 5, despite an unchanged overall mean.\n\nCompare alternative geographic summaries and identify which population and denominator each intends to represent.' },
  ],
  examples: [{ title: 'Check a historical survey map against independent ground features', text: 'Three checkpoints show residuals (3,4), (0,0) and (−3,4) m. Horizontal RMSE is $\\sqrt{(25+0+25)/3}=4.08$ m. Mean north offset is $8/3=2.67$ m and mean east offset is zero. Quoting only RMSE hides direction and three points provide sparse evidence. Include more withheld checks across the map, and describe any age or feature-identification limitations.' }],
  applications: 'Overlay an uncertainty buffer around a wetland boundary and report which gauge assignments change inside it. Publish change rates for fixed grid units and named management units, with valid area or population as the denominator.',
  takeaways: 'State what error is measured, where it was measured and how spatial aggregation changes the interpretation.',
  questions: [
    { prompt: 'Independent 2 m and 3 m standard errors affect a height difference. What is its standard error?', answer: 'Square and sum the standard errors, then take the root. $\\sqrt{2^2+3^2}=\\sqrt{13}\\approx3.61$ m under independence.' },
    { prompt: 'A hot spot vanishes after changing boundary shapes while keeping the same number of regions. Which MAUP effect is this?', answer: 'It is the zoning effect. The grouping changed while the nominal aggregation scale stayed the same.' },
  ],
  check: [
    question('correlation', 'What enters the variance of a difference when both measurements share error?', ['Only the larger variance', 'Both variances minus twice the covariance', 'Both standard deviations added directly'], 1, 'For the difference, the covariance term enters with a negative sign. Shared positive error can cancel partly when differencing.'),
    question('rmse-units', 'Coordinate residuals are in metres. What units does horizontal RMSE have?', ['Metres', 'Square metres', 'Dimensionless'], 0, 'Squaring gives squared metres and the final square root restores metres.'),
  ],
  sourceKeys: ['longley', 'accuracy', 'lidar', 'mit'],
});

export const formats = lesson({
  id: 'gis-databases-formats-ogc',
  title: 'Geospatial databases, formats and OGC services',
  summary: 'Connect authoritative storage, raster byte-range delivery and vector tile encoding to their client contracts.',
  intuition: 'To check one recipe you open the book at that page. You do not read the whole book, and you do not photocopy it either. Large map files need the same kind of index, and different readers need different copies.',
  figureAfter: 'Publish COG for selective raster reads',
  conceptFigures: {
    'Keep analysis and delivery representations': 'three-copies',
    'Use feature and tile contracts intentionally': 'tile-clips-shape',
  },
  minutes: 40,
  prerequisites: [spatialQueries.id, tiling.id],
  outcome: 'Serve queryable features, renderable tiles and range-readable rasters with explicit version and CRS contracts.',
  concepts: [
    { title: 'Keep analysis and delivery representations', text: 'The same data often needs several copies. PostGIS stores vector geometry for safe shared editing and exact spatial tests. With its raster extension it can also analyse grids and join them to shapes.\n\nFor files, use GeoPackage to pass on a whole set of vector layers, GeoJSON for smaller exchanges in longitude and latitude, and GeoTIFF for grids with their position on Earth. Record CRS and units plus source identifier, acquisition time, nodata and schema version. For a GeoJSON export, use RFC 7946 longitude/latitude order and handle geometry that crosses the antimeridian, the line at 180° longitude.' },
    { title: 'Publish COG for selective raster reads', text: 'A Cloud Optimized GeoTIFF (COG) stores imagery in tiles and includes coarser copies, called overviews. A client can read the file’s index and fetch only the blocks it needs, such as a few tiles near the current map view.\n\nThe request is called an HTTP **range request**, because it names the bytes that it wants. A compatible server can respond with status 206 and the requested byte interval. An overview handles coarser reads and native tiles handle full-resolution requests.\n\nTwo things depend on the server and need a test after upload: range support, and CORS, the rule that lets a web page read data from another site. You also still have to choose how the coarser copies are averaged. A correct file layout does not decide that for you.' },
    { title: 'Use feature and tile contracts intentionally', text: 'The Open Geospatial Consortium (OGC) publishes shared rules for map services, so that different programs can use the same server. Its standard OGC API – Features, Part 1 Core, lets a program ask for collections and for the features in them, page by page. Part 2 adds other coordinate systems.\n\nA Mapbox Vector Tile (MVT) contains clipped, encoded geometries in tile coordinates. Its features can omit detail or attributes by design.\n\nKeep a query route keyed by stable feature ID for exact geometry and source attributes. Publish versioned tiles so a query can refer back to its delivery snapshot.' },
  ],
  examples: [
    { title: 'Publish an analysis raster for byte-range access', text: `Start with a validated continuous reflectance raster and choose an overview resampling rule. With GDAL 3.13:

    gdal_translate -of COG -co COMPRESS=DEFLATE -co RESAMPLING=AVERAGE -co OVERVIEWS=IGNORE_EXISTING reflectance.tif reflectance-cog.tif

Check its metadata, overview levels and mask. For an existing nearest-neighbour overview, verify a coarse pixel against the expected average from its valid base-resolution cells. After upload, request a known byte interval and check the 206 response and Content-Range. Compare source and COG sample values at base resolution. Use a categorical overview policy for a class raster.` },
    { title: 'Encode a vector tile with PostGIS', text: `Assume watersheds_web holds validated geometries in SRID 3857 with a GiST index, and use a sample z/x/y tile. ST_AsMVTGeom takes the unexpanded tile bounds. The candidate envelope is expanded by the buffer fraction, 64 divided by 4096, to retain features just beyond a tile edge.

    WITH bounds AS (
      SELECT ST_TileEnvelope(8, 40, 89) AS tile,
             ST_TileEnvelope(8, 40, 89, margin => 64.0 / 4096) AS candidates
    ), rows AS (
      SELECT w.id, ST_AsMVTGeom(w.geom, b.tile::box2d, 4096, 64) AS geom
      FROM watersheds_web w CROSS JOIN bounds b
      WHERE w.geom && b.candidates
    )
    SELECT ST_AsMVT(q, 'watersheds', 4096, 'geom')
    FROM (SELECT * FROM rows WHERE geom IS NOT NULL) AS q;

Compare neighbouring tiles around a shared boundary and confirm that querying one basin ID returns the authoritative polygon.` },
  ],
  applications: 'Profile bytes and latency for a sparse raster read and a dense one. Keep the correct CRS and extent with each request. Verify pagination and spatial filters on the feature service using an independent client.',
  takeaways: 'COG optimises raster access, MVT optimises drawing and the feature endpoint preserves query semantics.',
  questions: [
    { prompt: 'A COG server responds with HTTP 200 and the whole file for every Range request. What should you test?', answer: 'Check object storage, proxy/CDN and CORS behaviour, then confirm an HTTP 206 response with the expected Content-Range and byte count. Valid file layout alone does not configure the network path.' },
    { prompt: 'A polygon is clipped differently in two adjacent vector tiles. Where should a client obtain its authoritative area?', answer: 'Query the authoritative feature or a published analysis statistic by stable ID. Tile geometry is clipped and may be simplified or quantised.' },
  ],
  check: [
    question('range', 'What HTTP evidence confirms that a byte range was returned?', ['HTTP 206 with the requested Content-Range', 'HTTP 200 with the complete object', 'The filename ends in .tif'], 0, 'The 206 response and range header identify partial content. File naming describes neither layout nor delivery behaviour.'),
    question('tile-margin', 'Which envelope goes into ST_AsMVTGeom when using a tile buffer?', ['Candidate envelope expanded by the buffer', 'Unexpanded bounds of the tile', 'The layer’s full extent'], 1, 'Geometry is encoded relative to the actual tile. Expand only the candidate search to include nearby geometry for clipping.'),
  ],
  sourceKeys: ['postgis', 'mvt', 'tileEnvelope', 'translate', 'cogDriver', 'cog', 'features', 'geojson'],
});

export const web = lesson({
  id: 'gis-web-3d-architecture',
  title: 'Web geospatial architecture and CesiumJS',
  summary: 'Compose a 3D globe from terrain, tiled models, raster imagery and feature services.',
  intuition: 'In a good stage set, the far mountains are painted on cloth and only the table in front is real wood. Nobody notices, because detail matters only up close. A 3D globe loads its world in the same way.',
  figureAfter: 'Separate content by access pattern',
  conceptFigures: {
    '3D Tiles refine a view-dependent tree': 'closer-is-finer',
    'Check geographic and vertical placement': 'floating-model',
  },
  minutes: 40,
  prerequisites: [formats.id, photogrammetry.id],
  outcome: 'Choose a delivery path for each layer and verify coordinate placement and view-dependent refinement.',
  concepts: [
    { title: 'Separate content by access pattern', text: 'A web GIS commonly combines a feature service, vector tiles, terrain tiles and an imagery service. Use an imagery adapter or tile service to expose a COG-backed raster to the globe at suitable levels.\n\nDeliver authoritative gauge attributes via feature queries, and use symbols or a tiled layer for overview rendering.\n\nA terrain mesh is a height surface built from small triangles. 3D Tiles is a standard that streams buildings, models and point clouds. Store files that never change under a version number, and publish one list of the layer versions that belong together.' },
    { title: '3D Tiles refine a view-dependent tree', text: 'Each tile has a 3D bounding shape. The viewer uses it to check whether the tile might be visible.\n\nThe tile also reports a **geometric error** in metres that describes the error from using its simplified representation in place of more detailed geometry. The viewer uses camera distance and display parameters to estimate how large that error appears in pixels, called **screen-space error**. Close viewing exposes more error in pixels, so refinement loads children with finer representations. The tileset’s refinement policy controls whether children replace or add to their parent.\n\nBounds and transforms must be correct or a tile can vanish from view despite correct local vertices.' },
    { title: 'Check geographic and vertical placement', text: 'CesiumJS is a library that draws a 3D globe in a web page. Its geographic inputs conventionally use longitude, latitude and ellipsoidal height for positions. A terrain source or model may use another vertical reference. Convert and validate using common survey benchmarks before rendering.\n\nA model in the wrong place and a model drawn too coarsely can look alike. Tell them apart by comparing a fixed viewpoint across levels. If exact analysis matters, show the analysis grid, datum, data date and validation results with the model.' },
  ],
  examples: [{ title: 'Attach three prepared datasets to an existing CesiumJS Viewer', text: `In CesiumJS 1.148.1, the terrain endpoint below serves a Cesium-compatible terrain dataset. The model endpoint serves a complete 3D Tiles 1.1 tileset, and the sensor endpoint returns RFC 7946 GeoJSON with two-coordinate gauge points. The heightless point positions use the clamp-to-ground billboard behaviour in this release. Each URL stands for an independently prepared asset or service. The snippet assumes an initialised viewer and a Cesium namespace.

    viewer.terrainProvider = await Cesium.CesiumTerrainProvider.fromUrl('/basin/terrain/');
    const canopy = await Cesium.Cesium3DTileset.fromUrl('/basin/canopy/tileset.json', {
      maximumScreenSpaceError: 12,
    });
    viewer.scene.primitives.add(canopy);
    const gauges = await Cesium.GeoJsonDataSource.load('/basin/gauges.geojson', { clampToGround: true });
    viewer.dataSources.add(gauges);

Compare a known gauge against the orthophoto and plotted terrain. The clamped symbols locate stations on the rendered surface. Use converted surveyed heights for a view that must show physical antenna elevations. Connect COG-backed imagery through a service supplying the expected imagery tiles.` }],
  applications: 'Test a near and a far viewpoint on slower network settings, record bytes and time to usable context, and confirm an object picked by stable ID resolves against the same release version. Surface service errors and unavailable imagery explicitly in the legend.',
  takeaways: 'Layer streaming, exact feature queries and scientific analysis use different contracts. Check placement and refinement separately.',
  questions: [
    { prompt: 'A 3D Tiles asset is visible from far away and vanishes when nearby children replace the parent. What would you inspect?', answer: 'Inspect child content requests, bounding volumes, transforms and refinement behaviour. Confirm a child’s expected local coordinates and world position at the failing viewpoint.' },
    { prompt: 'A terrain point reports an orthometric study height of 148 m at geoid undulation −30 m. Which height should an ellipsoidal position use?', answer: 'Use $h=H+N=148+(-30)=118$ m with a compatible geoid model and realisation.' },
  ],
  check: [
    question('refinement', 'What generally causes a tile with fixed geometric error to refine as the camera approaches?', ['Its projected pixel error increases', 'Its CRS changes', 'Its geometry moves to a new Earth epoch'], 0, 'At smaller range the same error occupies more screen pixels. Camera motion does not change CRS or coordinate epoch.'),
    question('height', 'What should you check if a georeferenced model floats above the DEM by a nearly uniform amount?', ['Increase raster contrast', 'Compare height datums and common surveyed control', 'Clip tiles more aggressively'], 1, 'A vertical reference mismatch can move the model relative to the DEM. Contrast and clipping do not convert heights.'),
  ],
  sourceKeys: ['cog', 'features', 'tiles', 'cesium', 'cesiumGeo', 'cesiumPoint', 'cesiumTerrain'],
});

export const synthesis = lesson({
  id: 'gis-scientific-civilian-apps',
  title: 'Civilian and scientific geospatial synthesis',
  summary: 'Build an evidence chain for watershed monitoring, conservation and post-fire inspection.',
  intuition: 'A storm has passed and you have one free hour to check on your neighbours. You go first where a tree came down near a house, and you call the ones you have not heard from. A good map helps in the same way: it shows where to look first and where you do not know enough.',
  figureAfter: 'Build a release with explicit evidence',
  conceptFigures: {
    'Define an observable decision': 'which-crossing',
    'Report coverage and actionable uncertainty': 'coverage-of-two-reaches',
  },
  minutes: 35,
  prerequisites: [los.id, classification.id, lidar.id, uncertainty.id, web.id],
  outcome: 'Design a reproducible monitoring release with field validation and a bounded decision claim.',
  concepts: [
    { title: 'Define an observable decision', text: 'Cascade Basin staff need a map to decide which crossings to inspect first. Say which stretches of stream the map reports on and what period the decision covers.\n\nThen choose evidence that fits. Dated gauge readings and known crossing locations help to trace the water. A checked DTM shows how much land drains to each crossing. Images from before and after the fire, at the same time of year, show the burnt ground.\n\nA flood-depth forecast requires hydrology, hydraulics and model verification beyond land-cover mapping.' },
    { title: 'Build a release with explicit evidence', text: 'Preserve original metadata, choose a projected grid and vertical reference, then check quality at each stage before publishing. Keep missing data marked as missing when you apply atmospheric and cloud masks. Check that images line up using clearly visible edges.\n\nEstimate change with independent reference samples and use masks to show where the data support terrain and canopy estimates. Join known sensors and crossings to basins with a published rule for points on a boundary. Test their exact positions against independent points before comparing changes.' },
    { title: 'Report coverage and actionable uncertainty', text: 'The difference in the normalised burn ratio before and after the fire (dNBR) is high where the ground burnt badly. A high patch on a steep hillslope is evidence that can prioritise inspection. Pair it with contributing area, field observations and uncertainty from the products.\n\nPublish coverage, dates and thresholds and show valid area per basin. Do not rank a basin automatically if too little of it was seen. Pass it to a person instead.\n\nCompare alternative reporting zones, and present model outputs as layers alongside field evidence.' },
  ],
  examples: [{ title: 'Compare two reaches with different missing data', text: 'Reach A has clear imagery across 9 of 10 km² and thresholded change on 2.7 km². Reach B has clear imagery on 2 of 10 km² and change on 0.6 km². Both are 30% changed within valid coverage. Store coverage of 90% and 20% explicitly. With an 80% data-coverage rule, A is eligible for the automated analysis and B needs additional evidence. Keep that rule separate from classification accuracy or hazard probability.' }],
  applications: 'Prepare a dated release with a basin table, quality overlays and a short inspection decision memo. Assign ownership of uncertain cases and specify when new acquisitions, field observations or a processing revision should trigger a new release.',
  takeaways: 'Publish what was observed, over what area, at what time and for which decision. Preserve the evidence needed to revisit each inference.',
  questions: [
    { prompt: 'Should a location with no valid pre-fire image be labelled as unchanged?', answer: 'The change is unknown for that location. Preserve an unavailable label distinct from measured change and measured stability.' },
    { prompt: 'What records let a colleague reproduce a reach-level inspection ranking?', answer: 'Retain source and release versions, observation times, quality masks, reference systems, analysis grid, thresholds, boundary policy, query logic, validation data and the ranking rules.' },
  ],
  check: [
    question('coverage', 'Only 20% of a basin has valid imagery on both dates. What should the map carry with the change statistic?', ['A claim of full-basin coverage', 'The observed area fraction and a flag for insufficient evidence', 'Zero change for every masked cell'], 1, 'The statistic applies to the measured support. Retaining coverage and flagging weak evidence prevent an unsupported full-basin inference.'),
    question('claim', 'What does substantial vegetation change near a stream crossing establish on its own?', ['A field-inspection lead', 'The crossing’s flood depth at the next storm', 'A causal attribution for infrastructure failure'], 0, 'Mapped vegetation change is an observation with limits. Flood depth and failure attribution require additional physical models and evidence.'),
  ],
  sourceKeys: ['psu', 'accuracy', 'nbr', 'lidar', 'longley'],
});
