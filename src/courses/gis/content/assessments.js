import { question } from './lesson.js';
import { dataModels, earth, projectionsLesson, spatialQueries } from './foundations.js';
import { correction, los, physics, terrain, tiling } from './applied.js';
import { classification, formats, lidar, photogrammetry, synthesis, uncertainty, web } from './advanced.js';

function review(lesson, ...args) {
  return { ...question(...args), lessonId: lesson.id };
}

export const spatialReference = {
  id: 'gis-review-spatial-reference',
  title: 'Prepare a basin measurement',
  task: 'Write the input and output coordinate contracts for a gauge delivered in RFC 7946 GeoJSON. Use a gauge at 47° N, 123° W with ellipsoidal height 118 m and geoid undulation −30 m. Choose one CRS for web display, one for local distance and one defensible method for basin area. Include a control coordinate.',
  criteria: ['State longitude/latitude order, horizontal datum, units and height reference.', 'Compute the orthometric height and independently check the transformed easting.', 'Explain where distance and area distortion matter in the chosen workflow.'],
  questions: [
    review(earth, 'order', 'What coordinate pair should a PROJ cs2cs pipeline’s EPSG:4326 source receive in authority order?', ['47, −123', '−123, 47', '500000, −123'], 0, 'The authority axes are latitude then longitude. The GeoJSON pair reverses those axes and the easting in metres belongs to UTM.'),
    review(projectionsLesson, 'area', 'Which method is defensible for measuring regional flood area?', ['Count Web Mercator square metres directly across all latitudes', 'Compute area on an appropriate equal-area grid', 'Sum degree intervals'], 1, 'Equal-area projection preserves area at the represented scale. Web Mercator scale varies with latitude, and degrees are angular units.'),
  ],
};

export const storageReview = {
  id: 'gis-review-spatial-data',
  title: 'Audit a vector join and raster grid',
  task: 'Draw two watersheds sharing an edge and create three hypothetical gauges, one inside each basin and one on the edge. Predict a boundary-inclusive join and an exclusive join. Describe an alignment check before overlaying a 30 m categorical raster.',
  criteria: ['Preserve the two basins and specify a deterministic shared-edge rule.', 'Use an exact predicate after bounding-box filtering.', 'Verify origin, spacing, CRS, extent, resampling and nodata policy.'],
  questions: [
    review(spatialQueries, 'edge', 'What is the boundary-inclusive count for each of the two basins?', ['1 each', '2 each', '3 each'], 1, 'Each basin includes its interior gauge and the common boundary gauge.'),
    review(dataModels, 'grid', 'Two layers have 30 m spacing in the same CRS, with horizontal origins 15 m apart. What is true?', ['The grids are offset by half a pixel', 'They are aligned because their CRS matches', 'The offsets only affect vector layers'], 0, 'A 15 m origin offset is half the 30 m spacing. Equal CRSs and spacing are insufficient to guarantee co-registration.'),
  ],
};

export const terrainReview = {
  id: 'gis-review-terrain',
  title: 'Inspect terrain and coverage',
  task: 'Use the terrain lab to record viewshed counts at two observer heights and identify any obstacle in the east-facing profile. Sketch how you would derive flow accumulation and attach an interpolated daily rainfall layer without implying false spatial precision.',
  criteria: ['Hold observer location fixed for the height comparison and state the target-height and refraction assumptions.', 'Explain the D8 rule and treatment of depressions, flats and nodata.', 'Separate the rainfall prediction and its error from the display grid.'],
  questions: [
    review(terrain, 'flow', 'What sample does D8 compare across cardinal and diagonal steps?', ['Neighbour elevation only', 'Drop per step length', 'Hillshade intensity'], 1, 'Drop per step length measures the downward gradient to each neighbour.'),
    review(los, 'profile', 'Which change can increase visibility in a fixed geometric terrain model?', ['Increase observer height', 'Choose a different colour map', 'Fill every missing terrain sample with zero'], 0, 'Height raises the sightline. Colours change display, and inventing terrain at gaps invalidates the comparison.'),
    review(tiling, 'predict', 'Which estimate would test out-of-area rainfall predictions?', ['Training-set residuals', 'Random pixels adjacent to gauges', 'A withheld watershed of gauges'], 2, 'Withholding a geographic group limits dependence between fitting and validation observations.'),
  ],
};

export const sensingReview = {
  id: 'gis-review-remote-sensing',
  title: 'Assess two acquisitions for post-fire mapping',
  task: 'Create a two-date table for Sentinel-2-like visible, NIR and SWIR2 data. Set pre-fire NIR/SWIR2 to 0.48/0.12 and post-fire to 0.22/0.38. Include one cloudy post-fire cell, calculate valid dNBR and describe a complementary acquisition for a long cloudy spell.',
  criteria: ['Identify the measurement and sensor modality in each acquisition.', 'Show the signed dNBR calculation and define a common spatial support.', 'Mask the unobserved cell and distinguish a severity interpretation from index evidence.'],
  questions: [
    review(correction, 'sign', 'What is the dNBR at the valid sample?', ['−0.867', '0.333', 'About +0.867'], 2, 'Subtract post-fire NBR of roughly −0.267 from pre-fire NBR of 0.6.'),
    review(physics, 'cloud', 'What can SAR add during a cloudy period?', ['Microwave measurements subject to geometry and surface effects', 'Direct estimates of optical NBR in every cloudy pixel', 'Optical spectra unaffected by cloud'], 0, 'SAR can observe through much cloud and provides different measurements. NBR still needs its reflective bands.'),
  ],
};

export const reconstructionReview = {
  id: 'gis-review-reconstruction',
  title: 'Validate a land-cover and surface reconstruction',
  task: 'Design a combined LiDAR and imagery review for a forest bordering built land. Specify ground and surface derivation, treatment of buildings, image control and a two-stratum land-cover validation sample. Sketch how false positives and omissions affect a published area estimate.',
  criteria: ['Use classified ground and outline the ground-gap policy.', 'Keep independent checkpoints for image-derived geometry and keep building heights out of the vegetation CHM.', 'Distinguish producer’s and user’s accuracy and show how stratum areas are used.'],
  questions: [
    review(lidar, 'canopy', 'What should a canopy product do with a cell whose highest return is a roof?', ['Label roof height as tree height', 'Flag or mask it as built for the canopy analysis', 'Replace the DTM with the roof return'], 1, 'Surface minus ground estimates object height. Roofs need their own class or mask for a vegetation product.'),
    review(photogrammetry, 'checkpoints', 'Which points assess ground accuracy independently?', ['Every point used to fit the transform', 'Feature matches used in bundle adjustment', 'Surveyed points withheld from the fit'], 2, 'A withheld point tests geographic accuracy independent of the fit.'),
    review(classification, 'omission', 'Which class measure falls when correctly referenced clearings are mapped as stable?', ['Producer’s accuracy for clearing', 'Always user’s accuracy for clearing', 'Nominal pixel spacing'], 0, 'Omissions reduce correct assignment among the reference clearing samples.'),
  ],
};

export const deliveryReview = {
  id: 'gis-review-delivery',
  title: 'Release spatial evidence for analysis and viewing',
  task: 'Design the versioned release for a 3D watershed viewer with a COG, vector tiles and a feature endpoint. Include a diagnostic response for a misaligned height, a whole-file raster download and a reporting-zone change.',
  criteria: ['Identify the separate roles of terrain, 3D Tiles, COG-backed imagery and exact feature queries.', 'Describe the byte-range and independent placement checks.', 'Keep geometry, vertical references, quality masks and aggregation units discoverable.'],
  questions: [
    review(formats, 'raster-fetch', 'Which access pattern suits a COG sample window at coarse zoom?', ['Read an appropriate overview and intersecting blocks', 'Decode all native resolution blocks first', 'Query ST_AsMVT for reflectance'], 0, 'The overview and block structure allow a sparse request. MVT serves vector geometry.'),
    review(web, 'levels', 'Which layer should be the authoritative source of gauge attributes?', ['A screen-space model label', 'A feature API backed by versioned records', 'The terrain mesh'], 1, 'Use the stable feature identifier and query service for attributes. Meshes and labels serve the display.'),
    review(uncertainty, 'grouping', 'A hot spot changes when the same data are regrouped into similarly sized boundaries. What must the release record?', ['Only the final colour', 'A sensor calibration error', 'Reporting geometry and sensitivity to zone boundaries'], 2, 'A grouping effect can change the mapped summary without any input measurement changing.'),
  ],
};

export const capstone = {
  id: 'gis-cascade-basin-capstone',
  title: 'Cascade Basin watershed and wildfire risk assessment',
  description: 'Build a reproducible inspection-priority brief. The scored questions measure selected calculation and interpretation skills. The project uses the self-review criteria below.',
  task: `Create a small, versioned assessment of post-fire inspection priorities for a synthetic Cascade Basin. Use the table as the fixed numeric baseline. The terrain and LiDAR lab surfaces are separate synthetic scenes for testing sensitivity. You can deliver an executable prototype in an external geospatial stack or a documented design with computed fixture results and request/response examples.

| Grid cell | Basin | Pre NIR / SWIR2 | Post NIR / SWIR2 | DTM / DSM (m) | Evidence |
| --- | --- | --- | --- | --- | --- |
| A1 | Upper | 0.48 / 0.12 | 0.22 / 0.38 | 430 / 442 | Vegetation |
| A2 | Upper | 0.48 / 0.12 | 0.45 / 0.13 | 450 / 468 | Vegetation |
| B1 | Lower | 0.30 / 0.25 | 0.28 / 0.25 | 241 / 250 | Built |
| B2 | Lower | 0.48 / 0.12 | Cloud | 238 / 253 | Vegetation |

1. Use EPSG:32610 and an upper-left origin of (500000, 5200040) m, growing columns east and rows south in 20 m steps. The rows in the table are in raster order: A1 and A2 in the north row, B1 and B2 in the south row. The band and elevation fixtures share a grid. Declare one consistent synthetic vertical reference for both elevation surfaces. Use Red = 0.07 for the valid fixture samples and compute pre/post NDVI, dNBR and CHM where supported. Apply a vegetation mask to the canopy report and show unavailable change separately. Label this simplified fixture as corrected and co-registered.
2. In EPSG:32610 metres, stage Upper as the rectangle [500000, 5200020] to [500040, 5200040] and Lower as [500000, 5200000] to [500040, 5200020]. Create gauges G1=(500010, 5200030), G2=(500010, 5200010) and G3=(500020, 5200020). Write and exercise or dry-run a PostGIS join that includes the shared edge, then show exclusive counts under one documented ownership rule.
3. Decide which basins warrant field checks and specify how you would test the ranking with probability samples, independent observations, coverage and bias analysis. Use the lab’s terrain and LiDAR models to discuss limitations when using slope, drainage routes or canopy height as evidence.
4. Design or assemble a CesiumJS terrain viewer. Show where PostGIS features, COG-backed reflectance and 3D Tiles canopy content enter the stack. Describe a test for range reads, feature identity, ground placement and stable release metadata. Record visual and numerical acceptance checks in the delivery notes.`,
  criteria: [
    'Report Upper valid change coverage of 100% and Lower coverage of 50%. Show the dNBR sign and preserve B2 as unknown.',
    'Report A1, A2 and B2 canopy heights of 12 m, 18 m and 15 m. B2’s valid LiDAR estimate does not fill its missing optical change. Flag B1 as built and show ground support before deriving any vegetation height.',
    'Show two gauges per basin in the inclusive join, then assign the shared-edge gauge only once with an explicit decision rule.',
    'Document horizontal and vertical reference, input dates or synthetic status, model assumptions, independent validation and the limits of any hazard inference.',
    'Specify the analysis source, web delivery contract and test evidence for each viewer layer.',
  ],
  questions: [
    review(correction, 'a1', 'Which approximately correct pair describes A1’s pre-fire NDVI and dNBR?', ['0.745 and 0.867', '0.600 and −0.867', '0.745 and 0.267'], 0, 'NDVI is (0.48−0.07)/(0.48+0.07). dNBR subtracts the post-fire NBR of about −0.267 from 0.60.'),
    review(lidar, 'b1', 'B1 is built. What does its 9 m surface-minus-terrain result represent?', ['An observed tree height', 'An above-ground structure height', 'A missing terrain estimate'], 1, 'The subtraction is supported but classification determines the interpretation. Mask B1 from the vegetation CHM.'),
    review(spatialQueries, 'g3', 'How many basin rows match G3 with ST_Covers?', ['0', '1', '2'], 2, 'The common boundary is covered by both closed polygon geometries.'),
    review(synthesis, 'evidence', 'Which release claim is justified for B2?', ['Confirmed unchanged land cover', 'Change unavailable because one date is cloudy', 'Flooding follows from the missing value'], 1, 'A cloud mask removes the measurement. Record that gap and seek independent evidence before assigning change.'),
    review(web, 'delivery', 'Which check best verifies that the model and terrain use compatible heights?', ['Inspect the waypoint from a single distant view', 'Compare heights at independent surveyed controls in the same vertical reference', 'Switch the imagery to false colour'], 1, 'A shared reference and known heights establish numerical agreement. Camera distance and colour can hide the problem.'),
  ],
};
