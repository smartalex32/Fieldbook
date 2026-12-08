import { lesson, question } from './lesson.js';
import { dataModels } from './foundations.js';

export const terrain = lesson({
  id: 'gis-dems-terrain-analysis',
  title: 'Digital elevation models and terrain analysis',
  summary: 'Derive slope, aspect, hillshade and drainage directions from a sampled elevation surface.',
  minutes: 40,
  prerequisites: ['gis-what-an-elevation-grid-represents', dataModels.id],
  outcome: 'Compute a Horn derivative, choose an elevation product and test derived drainage topology.',
  intuition: 'A water drop responds to nearby elevation differences. A shaded-relief map uses those same differences to estimate illumination, and the two products can tell different stories about a slope.',
  lab: 'lab-gis-02',
  labPrompt: 'Switch among Elevation, Slope, Aspect and Hillshade. Move the row and column to the edge of a ridge and compare the numeric slope and aspect to the patterns on the maps.',
  labModelNote: 'The synthetic north-up DEM has 128 × 128 cells at 30 m spacing. The Horn derivative needs a full 3 × 3 window. Hillshade uses light from the northwest at 45° elevation.',
  concepts: [
    { title: 'Pick the right surface', text: 'A digital elevation model (DEM) represents elevation on a grid. A digital terrain model (DTM) aims to represent bare earth. A digital surface model (DSM) follows top surfaces such as roofs and canopy. Drainage routing generally starts with the DTM, then conditions it where culverts or bridges interrupt known flow paths. A DSM may be more appropriate for line-of-sight where vegetation and structures obstruct the view.' },
    { title: 'From height differences to slope', text: 'Take the centre cell and its eight neighbours in a 3 × 3 window. Label the neighbours NW, N, NE, W, E, SW, S and SE. Horn estimates slope by comparing the heights on opposite sides of the window. It gives the cells directly north, south, east and west twice the weight of the diagonals in the corresponding calculation. For spacing $s$ metres, $p=(NE+2E+SE-NW-2W-SW)/(8s)$ is the eastward derivative and $q=(NW+2N+NE-SW-2S-SE)/(8s)$ is the northward derivative. Slopes in degrees follow from $\\arctan\\sqrt{p^2+q^2}$ converted from radians. Aspect is the azimuth of the downhill vector $(-p,-q)$, clockwise from north, and is undefined on flats.' },
    { title: 'Derivative products answer distinct questions', text: 'Hillshade makes a relief image by simulating light from an artificial sun. Compute the dot product of the unit vector pointing out of the surface and the unit vector pointing toward the sun. Clipping negative values to zero leaves slopes facing away unlit in this calculation. Change illumination azimuth to reveal slopes that face away from one light angle. D8 flow points to the neighbouring cell with the maximum positive drop per step length. Diagonal steps are $s\\sqrt 2$. Accumulation counts upstream contributing cells in the resulting graph. Depressions and flats need their own policy. Filling every depression can erase real wetland storage, and breaching every ridge can create unrealistic flow paths.' },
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
  minutes: 40,
  prerequisites: [terrain.id],
  outcome: 'Classify sampled targets as visible or occluded and report sensitivity to surface and height.',
  intuition: 'You can see the far slope from a footbridge and lose sight of it after stepping down onto the bank. One nearer crest determines that change.',
  lab: 'lab-gis-02',
  labOptions: { initialMode: 'Viewshed' },
  labPrompt: 'Raise the observer from 12 m to 50 m. Compare visible cell counts and the east-edge profile, then move the observer uphill by changing the column.',
  labModelNote: 'Each target uses a Bresenham path and ignores atmospheric refraction and vegetation. Terrain height is adjusted for curvature relative to the observer tangent. Target height is zero above the synthetic terrain.',
  concepts: [
    { title: 'Test the full path', text: 'A line-of-sight profile takes a slice of the terrain along the line from the observer to the target. Compare the terrain heights with the height of the viewing line at the same locations. At fraction $t$ of the horizontal separation, the line height is $(1-t)z_o+tz_t$, with observer and target attachment heights added to their terrain elevations. A terrain sample above this line blocks the geometric view. A viewshed repeats the test for every target cell. A centre-sampled raster ray can miss a complex ridge that lies between cell centres.' },
    { title: 'Curvature and propagation', text: 'For horizontal range $d$ small compared with Earth radius $R$, a spherical surface falls below the local tangent by approximately $d^2/(2R)$ metres. Subtract that drop from terrain and target on the same tangent before interpolating the sightline. Optical refraction and radio propagation need different models. A visible ray may still have poor radio link quality due to foliage, obstructions within the Fresnel zone, multipath or receiver limits.' },
    { title: 'Report coverage with conditions', text: 'Specify the observer offset, target offset, DEM or DSM date, vertical datum and grid resolution. A one-metre terrain error can change the status of a near-grazing line. Compute a lower and upper coverage estimate by varying plausible placement and surface error. Compare known visible and occluded landmarks during the field check.' },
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
  minutes: 45,
  prerequisites: [terrain.id],
  outcome: 'Locate an XYZ tile and compare interpolation methods with spatial holdouts.',
  intuition: 'Zooming into an image can fetch a finer representation of a measurement. Zooming into a rain-gauge map still leaves unsampled ground between the gauges.',
  concepts: [
    { title: 'Zoom levels and grid support', text: 'In a square XYZ pyramid, zoom $z$ has $2^z$ tiles per axis. Column x grows east and row y grows south from the upper-left. A parent $(z,x,y)$ has four children at the next zoom with coordinates $(2x+i,2y+j)$ for $i,j$ in {0,1}. Some tile conventions count rows from the bottom. A Cloud Optimized GeoTIFF (COG) uses internal overviews and tiles in its stored CRS. An XYZ server exposes a named external tile matrix, often in Web Mercator.' },
    { title: 'Distance as a weighting rule', text: 'Inverse distance weighting (IDW) predicts $\\hat z=\\sum_i w_i z_i/\\sum_i w_i$ with $w_i=d_i^{-p}$, for distance $d_i$ in metres and exponent $p>0$. A coincident sample needs an explicit rule. Larger $p$ emphasises the closest station and can make circular artefacts around isolated sites. Restrict search radius to defensible neighbourhoods and account for barriers or elevation where the phenomenon calls for them.' },
    { title: 'Kriging and spatial dependence', text: 'A semivariogram shows how different the readings tend to be at different distances apart. Group observed pairs by separation distance, such as pairs 1–2 km apart. For each group, called a lag bin, take half the mean squared difference across sample pairs in that bin. Ordinary kriging fits a model of how readings vary with distance. It uses that model and the sample positions to weight the readings. The weights sum to one under the assumption that the mean is constant across the area and its value is unknown. The prediction variance is conditional on the chosen model and sampling configuration. Model steep gradients, directional variation and sparse coverage explicitly or restrict the inference domain.' },
  ],
  examples: [{ title: 'Predict rainfall between two stations', text: 'At a 100 m output-grid cell, stations 1 km and 2 km away report 10 and 22 mm over the same day. For p = 2 the relative weights are 4 and 1, giving $(4\\times10+22)/5=12.4$ mm. A plain average gives 16 mm and ignores distance. Compare IDW against a fitted kriging model by holding out spatial groups of gauges and reporting errors in mm. A 100 m output spacing describes sampling of the prediction, while the gauge spacing controls available evidence.' }, {
    title: 'Compare weights on a synthetic transect',
    text: 'Suppose empirical lag bins at 1 and 2 km have semivariance 1 and 2 mm², and fit a zero-nugget linear model γ(d) = d mm² with d expressed in km over this short transect. Two stations at 0 and 4 km read 10 and 18 mm. For a prediction at 1 km, ordinary kriging gives 4w₂ + μ = 1, 4w₁ + μ = 3 and w₁ + w₂ = 1. The weights are 0.75 and 0.25, giving 12 mm. Inverse-distance-squared gives weights 0.9 and 0.1 and a prediction of 10.8 mm. An independent observation of 11.5 mm has absolute errors 0.5 and 0.7 mm for this point. Test across held-out spatial groups before choosing a method.',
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
  minutes: 35,
  prerequisites: ['gis-how-we-measure-from-a-distance', dataModels.id],
  outcome: 'Choose a complementary optical, thermal or active acquisition for a civilian mapping objective.',
  intuition: 'A dark spot on an image can be water, shadow, a surface with low reflectance or a gap in acquisition. Its interpretation starts with how the sensor captured the signal.',
  concepts: [
    { title: 'Follow the light from source to measurement', text: 'Irradiance is power arriving per unit of surface area (W/m²), such as sunlight reaching one square metre of ground. Radiance describes power traveling in a particular direction per unit of projected area and solid angle (W/m²/sr). Think of the light reaching the sensor from a small patch in the scene. A calibrated optical sensor can report radiance integrated across its band. Reflectance is a dimensionless reflected fraction under stated conditions. Thermal emission depends on temperature and emissivity, with emissivity measured relative to a blackbody at the same temperature. See [Radiance, irradiance and photometry](#course/electro-optical-infrared-engineering/radiometric-quantities) and [Planck spectra and thermal emission](#course/electro-optical-infrared-engineering/thermal-spectra) for derivations.' },
    { title: 'Reflected, emitted and transmitted signals', text: 'Passive reflective sensors measure sunlight redirected by the surface and atmosphere. Passive thermal sensors measure emitted radiance plus reflected and atmospheric contributions. Emissivity describes how efficiently a surface emits compared with a blackbody at the same temperature. Active sensors supply their own energy. LiDAR times optical pulses and SAR uses coherent microwave echoes collected along a moving aperture. SAR brightness depends on dielectric properties, roughness, structure and viewing geometry.' },
    { title: 'Atmospheric windows and geometry', text: 'A transmission window is a wavelength interval with relatively high atmospheric transmission for a given path. In a water vapour absorption feature a visible-looking land patch can be hard to recover in one band while measurable in another. Clouds block many optical bands. Common microwave SAR can acquire through most cloud and uses no sunlight, while still experiencing effects from precipitation, wavelength and geometry. Radar layover mixes returns from slopes with reversed apparent order and radar shadow lacks illumination.' },
    { title: 'The acquisition opportunity', text: 'Orbit, swath and viewing geometry determine when an instrument can see a location. The swath is the strip it observes on a pass. A repeat ground track tells you when it flies over the same path. Effective revisit describes when it can observe the site again, possibly from a different path or viewing angle. Swath overlap or constellation geometry can enable earlier access. Clouds can postpone an optical measurement well past the nominal revisit. When comparing dates, include solar and viewing geometry, orbit direction where relevant, and the valid coverage left after screening.' },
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
  minutes: 40,
  prerequisites: [physics.id],
  outcome: 'Interpret six-band signatures and justify compromises in spatial, spectral, temporal and radiometric resolution.',
  lab: 'lab-gis-03',
  labPrompt: 'Probe vegetation at column 45, row 20, then water at column 39, row 20. Compare their NIR and Red values. Change to Colour infrared and SWIR composites.',
  labModelNote: 'This is a synthetic six-band scene with surface reflectance already corrected. The band curve connects samples for readability. It does not reconstruct the spectrum between measured bands.',
  intuition: 'Two patches can look equally green to your eye. A near-infrared band may distinguish their structures because it samples a part of the spectrum your eye cannot see.',
  concepts: [
    { title: 'A band is a weighted sample', text: 'A sensor band combines radiation across a range of wavelengths into one reading. Its spectral response curve shows how strongly the instrument responds to each wavelength, so wavelengths where it is more sensitive count more in that reading. Multispectral instruments use a selected set of bands, often spanning visible, NIR and SWIR. Hyperspectral instruments provide many narrow, typically contiguous bands to resolve absorption features. Narrow bands can collect fewer photons at fixed exposure and footprint. Signal-to-noise and calibration determine whether a finer spectral distinction is usable.' },
    { title: 'Four independent aspects of an acquisition', text: 'Spatial resolution describes how close ground features can be while the sensor still shows them separately. Blurred optics can spread one feature over several pixels. Spectral resolution describes how narrowly and where the sensor samples wavelengths. Temporal resolution describes when and how often usable observations are available. Radiometric resolution describes how small a change in signal the sensor can distinguish, given noise and the steps used to store numbers. More quantisation levels leave below-noise differences unresolved. A wide-swath frequent sensor may detect change sooner than a narrower, finer sensor.' },
    { title: 'Compare signatures on the same footing', text: 'Vegetation often absorbs red light and reflects strongly in NIR. Open water often absorbs strongly in NIR and SWIR. Sediment, sun glint, mixtures and adjacency can alter the shape. Sentinel-2 MSI bands have unequal nominal ground sample spacings. B4 (red) and B8 (NIR) are 10 m, while B11 and B12 (SWIR) are 20 m. Define a common analysis support before combining these bands. False-colour composites move measured bands into display channels and can highlight material differences.' },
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
  minutes: 45,
  prerequisites: [spectral.id],
  outcome: 'Compute defensible index values from correctly decoded co-registered reflectance bands.',
  lab: 'lab-gis-03',
  labOptions: { initialView: 'Index' },
  labPrompt: 'Compare NDVI and NDWI for the water probe at column 39, row 20. Then choose NBR and compare the burn-scar pixel at column 68, row 30 to vegetation.',
  labModelNote: 'Index values use the original synthetic reflectance and stay the same when the display composite changes. The scene has no cloud or nodata.',
  concepts: [
    { title: 'Digital numbers and product levels', text: 'A digital number (DN) is the number stored for a pixel. It may be a sensor reading or a physical value packed into an integer. Use the product’s documentation to find the scale and offset that convert valid numbers and the mask that identifies missing ones. Calibration can yield at-sensor radiance. Top-of-atmosphere reflectance normalises solar geometry and irradiance in reflective bands. Atmospheric correction estimates surface reflectance by accounting for scattering and absorption. In Sentinel-2 L2A after processing baseline 04.00, valid values decode with $R=(D+o)/s$, where $D$ is the digital number, $o$ is the band-specific BOA_ADD_OFFSET, and $s$ is the QUANTIFICATION_VALUE from product metadata. DN 0 is nodata. Preserve quality flags and review the processing baseline before comparing dates.' },
    { title: 'Band math with explicit wavelengths', text: 'For nonnegative reflectances $a,b$, normalized difference $(a-b)/(a+b)$ lies in $[-1,1]$ when the denominator is positive. The ratio is positive when $a$ exceeds $b$ and zero when the two valid bands are equal. Mask zero or unstable denominators. The normalized difference vegetation index (NDVI) uses near-infrared (NIR) and red reflectance. Open-water NDWI in the McFeeters convention uses Green and NIR. Other literature uses NDWI for NIR and SWIR moisture indices, so publish formulas. NBR uses NIR and SWIR2. Surface reflectance products can include negative values from correction, so define a validity policy before interpreting the nominal bounds.' },
    { title: 'Change needs matched evidence', text: 'Compute $\\mathrm{dNBR}=\\mathrm{NBR}_{\\rm pre}-\\mathrm{NBR}_{\\rm post}$ using matched support and comparable seasonal conditions. Pre-fire NIR often falls and SWIR rises after burning, increasing dNBR. Clouds, shadows, seasonal plant changes, soil moisture and misalignment between images can all cause a difference without fire. Define the area available in both dates and keep it separate from the full study extent. Calibrate local class thresholds with observations and state whether indices are unitless or stored with an integer scaling factor.' },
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
