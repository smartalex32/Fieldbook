import { lesson, question } from './lesson.js';

export const thinking = lesson({
  id: 'gis-fundamentals-spatial-thinking',
  prerequisites: ['gis-from-globe-to-coordinate-grid'],
  title: 'GIS architecture and spatial thinking',
  summary: 'Turn locations, observations and geographic relationships into a defensible analysis.',
  intuition: 'A weather app says 12 mm of rain fell in your town. Your own rain gauge says 18. Both can be right, because one number is an average over the town and the other belongs to your garden. Before you use a number about a place, ask how much ground it describes.',
  figureAfter: 'Objects and fields',
  conceptFigures: {
    'The support of a measurement': 'support-footprints',
    'One chain from source to decision': 'source-to-map',
  },
  minutes: 30,
  outcome: 'Choose a spatial representation and specify the provenance each layer needs.',
  concepts: [
    { title: 'Objects and fields', text: 'A **vector feature** represents one object. A gauge feature can hold its station ID, a point for its location and attributes such as the date it was installed. Store a gauge as a point keyed by station ID, a trail as a line and a management area as a polygon.\n\nA **field** is a quantity that has a value everywhere, such as height. A **raster** stores a field as values on a grid. Elevation is a typical example. Reflectance is another: it is the share of arriving light that a surface sends back. A **categorical raster** stores a class in each cell, such as forest or water.\n\nThe same place can take either form. A shoreline can be a line for a boat, or the edge of an area when you add up how much water there is.' },
    { title: 'The support of a measurement', text: 'Spatial support is the footprint or region that a value represents. A gauge reading describes rainfall at the gauge’s location. A daily total also has a time window of one day. A **pixel**, one cell of an image, may average roofs, trees and pavement over one footprint.\n\nWhen a town publishes the mean for a watershed, the watershed is the support. Drawing that mean at the centroid, the middle point of the area, changes how it draws, while the evidence still describes the whole watershed.' },
    { title: 'One chain from source to decision', text: 'The first stage, often called ingestion, keeps the received coordinates, units, times, quality flags and source version exactly as they came.\n\nAlign the layers on the same coordinate reference, decide what area each output value represents and calculate the relationships you need. Carry known uncertainty through those calculations. Publish the maps and query results with enough information to reproduce them.\n\nThis course uses an invented place, Cascade Basin. There, keep a stable station ID and dated readings in separate tables. Each published map records the elevation surface, imagery acquisitions, study extent and processing choices used.' },
  ],
  examples: [{ title: 'Six inputs for a watershed review', text: 'Use points for gauges, lines for stream reaches and polygons for management boundaries. Use rasters for gridded rainfall, terrain elevation and land cover. Attach multiple dated observations to each gauge. Keep the categorical land-cover legend with the raster so that class code 4 can be interpreted later.' }],
  applications: 'Write one sentence per input that says what each record or pixel means, in what units, over what footprint and at what time. Mark missing data explicitly and check whether the study extent includes every contributing drainage area.',
  takeaways: 'Geometry, support, time and units form the contract between producers and downstream analyses.',
  questions: [
    { prompt: 'A forest polygon is rasterised to 100 m cells. Which result should you expect along its boundary?', answer: 'Cells can straddle the boundary. A centre rule produces a binary label, while a fractional rule assigns forest area per cell. Estimate area from the fractions if boundary area matters.' },
    { prompt: 'How would you preserve six daily readings from one gauge in a GIS?', answer: 'Store one point and stable ID for the station, then store six timestamped observations keyed to it. Retain the accumulation period, units and quality flags.' },
  ],
  check: [
    question('mixed-footprints', 'A pixel contains both water and trees. What explains an intermediate reflectance?', ['A duplicated station ID', 'Mixed land cover within the measurement footprint', 'The projection changes reflectance'], 1, 'The optical signal integrates over a footprint. IDs organise records and projection changes positions or support through resampling.'),
    question('station-history', 'What preserves both station identity and temporal observations?', ['Replace each location with its latest reading', 'Use one polygon for all dates', 'Join timestamped records to a stable station point ID'], 2, 'Separate the feature from its time series. Replacing readings loses history and a polygon changes the represented support.'),
  ],
  sourceKeys: ['mit', 'psu', 'longley'],
});

export const earth = lesson({
  id: 'gis-earth-models-datums-crs',
  title: 'Earth models, datums and coordinate reference systems',
  summary: 'Trace coordinate values to an ellipsoid, reference frame, axis convention and height datum.',
  intuition: 'Two people measure the same shelf. One measures from the floor and gets 118 cm. The other measures from the cellar floor and gets 148 cm. Nobody made a mistake and the shelf did not move. Maps have the same trouble: before you compare two numbers, find out where each one starts.',
  figureAfter: 'Three kinds of height',
  conceptFigures: {
    'Ellipsoid, frame and epoch': 'ellipsoid-and-date',
    'The coordinate contract': 'axis-order',
    'Read Universal Transverse Mercator coordinates': 'utm-zone',
    'Choose an operation for the area': 'assign-or-transform',
  },
  minutes: 40,
  prerequisites: [thinking.id],
  outcome: 'Identify a coordinate mismatch and specify the complete reprojection or height conversion.',
  concepts: [
    { title: 'Ellipsoid, frame and epoch', text: 'A reference ellipsoid gives a smooth Earth shape. The WGS84 ellipsoid, the one that GPS uses, has a semi-major axis of 6,378,137 m, its radius at the equator. Its inverse flattening is 298.257223563, the reciprocal of a measure of how much shorter the polar radius is.\n\nA **geodetic datum** ties that smooth shape and its axes to the real Earth through a **reference frame**, a set of stations with agreed positions. WGS84 is used worldwide and NAD83 in North America. Their ellipsoids are nearly the same, but they tie their frames to Earth in different ways. Each frame is also re-measured from time to time. One published version, such as NAD83(2011), is called a **realisation**.\n\nThe ground also moves slowly. In a frame that follows this movement, give the date that the coordinates describe. That date is their coordinate epoch. For precision work record the realisation and coordinate epoch, in addition to a name such as WGS84.' },
    { title: 'Three kinds of height', text: 'Ellipsoidal height $h$ is measured relative to the reference ellipsoid. It is what a satellite positioning receiver works out. GPS is one of several **global navigation satellite systems** (GNSS) that give it.\n\n**Orthometric height** $H$ uses a reference tied to gravity, and it is close to what people call height above sea level. The **geoid**, a level surface approximating mean sea level extended under land, gives that reference in a compatible model.\n\nGeoid undulation $N$ measures the separation of the geoid and the ellipsoid, positive where the geoid is higher. Use $H=h-N$ with a consistent realisation and geoid model.\n\nThe equation keeps the three heights in order. A real conversion can also need a regional grid of corrections, or one made for that datum.' },
    { title: 'The coordinate contract', text: 'A coordinate reference system (CRS) tells you how to turn coordinate numbers into a location. It specifies the datum, the order and directions of the axes, and the units. A projected CRS also specifies how locations are converted to a flat grid.\n\nAn **EPSG identifier**, such as EPSG:4326, is a number in a public register that names one definition. WKT2 is a text format that spells the definition out.\n\nThe order of the numbers differs between tools. EPSG:4326 orders latitude then longitude. GeoJSON, a common text format for map data, follows the standard RFC 7946 and orders longitude then latitude in decimal degrees. PostGIS adds locations to the PostgreSQL database, and its point constructor, the function that builds a point, takes X=longitude, Y=latitude.\n\nWhen you change to another software library, check whether it follows the order in the register, called the **authority order**, or the traditional X/Y order.' },
    { title: 'Read Universal Transverse Mercator coordinates', text: 'Universal Transverse Mercator (UTM) divides most of Earth into longitudinal zones, usually 6° wide. Each zone and hemisphere has its own flat grid, called a Transverse Mercator grid, which fits closely along one north–south line.\n\n**Easting** is the grid X coordinate in metres, and **northing** is the Y coordinate. Zone 10 has **central meridian** 123° W, the north–south line through its middle. That line is assigned a false easting of 500,000 m. The word false refers to the added offset. On the central meridian you read 500,000 m instead of zero, and just east of it you read a larger number.\n\nKeep the datum, zone and hemisphere with the numbers. The same easting can occur in another grid.' },
    { title: 'Choose an operation for the area', text: 'A coordinate transformation computes new numbers for the same place in another CRS. Some transformations use grids of local corrections, so their coverage and accuracy matter. List the candidate operations for your area, and record the one you used with its grids and software version. A fallback or ballpark transformation leaves out the local corrections. Its map looks smooth but can still miss a survey tolerance.\n\nCRS assignment labels existing coordinates. Transformation computes new coordinates.\n\nBefore you convert a whole dataset, test several control points, which are places with known coordinates in both systems. Choose points whose two numbers differ clearly, so that a swap would show. Check the height reference as well.' },
  ],
  examples: [{ title: 'Inspect and transform a synthetic station', text: `PROJ is a widely used coordinate library with its own command-line tools. In PROJ 9.8, check the EPSG:4326 axis list and select a WGS84 to UTM zone 10N operation for the site. The bounding box is always west, south, east, north in decimal degrees. Pass the station to cs2cs in the source authority order, latitude then longitude. Here the geographic point is latitude 47°, longitude −123°, on the zone's central meridian.

\`\`\`sh
projinfo EPSG:4326 -o WKT2:2019
projinfo -s EPSG:4326 -t EPSG:32610 --bbox -124,46,-122,48
printf '47 -123\\n' | cs2cs EPSG:4326 EPSG:32610
\`\`\`

The easting should be close to 500,000 m. The GeoJSON form of the input point would instead be \`[-123, 47]\`.` }],
  applications: 'If a layer is displaced by 100 m, retain the source values. Inspect CRS, axes, units, epoch and grid availability, then compare candidate operations against independent checks. The displacement alone gives insufficient evidence to select a datum.',
  takeaways: 'Keep coordinate order at each interface explicit. Validate horizontal and vertical transformations independently.',
  questions: [
    { prompt: 'A GNSS antenna has h = 118 m and N = −30 m. What is H on the compatible model?', answer: '$H = 118-(-30) = 148$ m. The negative undulation places the geoid below the ellipsoid in this example.' },
    { prompt: 'A station is at 47° N, 123° W. What is its GeoJSON coordinate pair?', answer: 'Longitude comes first, so use `[-123, 47]`.' },
    { prompt: 'A station is at 47° N, 123° W. What X and Y values should you pass to the PostGIS point constructor?', answer: 'Use X for longitude and Y for latitude, giving `(-123, 47)`.' },
    { prompt: 'A station is at 47° N, 123° W. What is its coordinate pair in EPSG:4326 authority axis order?', answer: 'Authority axis order puts latitude first, giving `(47, -123)`.' },
  ],
  check: [
    question('height', 'An ellipsoidal height is 50 m and compatible geoid undulation is −20 m. What is the orthometric height?', ['70 m', '30 m', '−20 m'], 0, 'Subtract the signed geoid undulation from ellipsoidal height. 30 m would result from adding N, and −20 m describes the separation of surfaces.'),
    question('axis', 'Which input pair is correct for GeoJSON at 47° N, 123° W?', ['[47, −123]', '[−123, 47]', '[500000, 47]'], 1, 'GeoJSON uses longitude, then latitude in degrees. The swapped pair would also have an invalid latitude, and metres belong to a projected CRS.'),
  ],
  sourceKeys: ['longley', 'geoid', 'projinfo', 'cs2cs', 'geojson', 'makePoint'],
});

export const projectionsLesson = lesson({
  id: 'gis-map-projections-geodesics',
  title: 'Map projections, distortion and geodesics',
  summary: 'Select a projection or ellipsoidal calculation by the quantity that must be preserved.',
  intuition: 'Print a photograph at twice its width and twice its height. Every face keeps its shape, but the print needs four times as much paper. A map can do the same to a country far from the equator: the shape looks right and the area is much too large.',
  figureAfter: 'A circle as a local test',
  conceptFigures: {
    'Compare a short walk on the zone grid': 'short-walk',
    'Projection families solve different jobs': 'projection-jobs',
    'Distance on the Earth': 'paths-on-globe',
  },
  minutes: 45,
  prerequisites: [earth.id],
  outcome: 'Quantify local area distortion and distinguish projected chords, geodesics and rhumb lines.',
  lab: 'lab-gis-01',
  labPrompt: 'The map opens in Web Mercator with a test circle at 60° N. Read how much longer each arrow has become, and the area scale. Change to Albers equal-area. The arrows now differ, but the area scale is 1. Go back to Mercator and move the latitude from 0° to 75° to watch the circle grow. Then compare the shortest path with the straight line on the map for Montréal, and again for Seattle.',
  labModelNote: 'The land shapes are simplified. Albers uses settings made for the United States without Alaska and Hawaii, so the rest of the world looks badly bent. The drawn paths treat Earth as a sphere, and both distances use the WGS84 ellipsoid.',
  concepts: [
    { title: 'Compare a short walk on the zone grid', text: 'Return to the station at 47° N, 123° W in WGS 84 / UTM zone 10N. Its easting is 500,000 m. The **local scale** is map length divided by ground length at one spot. At the central meridian it is 0.9996 by design, so a short 100 m walk due east changes easting by about 99.96 m.\n\nThis looks in one direction only. The next step takes two directions at once.' },
    { title: 'A circle as a local test', text: 'Picture two short arrows drawn from the same point on the ground, one east and one north. Compare how those arrows stretch and turn on the flat map.\n\nNow make the arrows very short, and measure both ground and map in metres. Divide each mapped arrow by its ground length. The two results form the columns of a small table called a **Jacobian** $J$. Its entries are scale factors and have no unit.\n\nApply $J$ to a tiny circle on the ground and you get an ellipse on the map, called a **Tissot indicatrix**. It shows how the map stretches the ground in different directions at that point. Its longest and shortest radii, the **principal semiaxes**, are the largest and smallest local scales.\n\nEqual semiaxes mark local angle preservation. The local map-to-ground area ratio is $|\\det J|$. The determinant $\\det J$ is the area of the small four-sided shape that the two mapped arrows span. Equal-area projections keep that ratio at one, even where the axes differ.' },
    { title: 'Projection families solve different jobs', text: 'A **conformal** projection preserves local angles. An **equal-area** projection preserves area. Albers is one, and its scale error is small near its **standard parallels**, two chosen lines of latitude. An **equidistant** projection preserves certain distances only. An azimuthal equidistant map, for example, keeps distances from its centre. Robinson keeps nothing exactly, but it balances the look of a world map.\n\nMost web maps use **Web Mercator**, EPSG:3857. It puts WGS84 latitude and longitude through a formula made for a sphere. Because Earth is slightly flattened, it keeps angles only approximately.' },
    { title: 'Distance on the Earth', text: 'A geodesic can give the shortest path between two points along the ellipsoid’s surface. Think of a taut string that has to stay on the globe.\n\nA **rhumb line** holds a constant compass bearing. It is usually longer, and on a sphere it plots straight in Mercator. A **projected chord** is the straight-line distance between two points on the flat map, so it carries the stretch of that map.\n\nSeveral formulas find the shortest distance. The haversine formula treats Earth as a sphere and gives the **great-circle** distance, which is useful if that approximation fits the decision. The Vincenty inverse method allows for the flattening of WGS84, but it may fail for places nearly opposite each other on the globe, called antipodes. For general use take a robust routine, such as the Karney algorithms in PROJ.' },
  ],
  examples: [{ title: 'Area at a latitude', text: 'On a sphere the Mercator east and north scales both equal $1/\\cos\\phi$. At 60° latitude each scale is 2 and area scale is about 4. The lab references the WGS84 ellipsoid and gives nearly the same result. A 2 km² patch at that latitude would measure about 8 km² on the projected map if the patch were small enough for local scale to be constant. Measure regional area using an appropriate equal-area grid or ellipsoid-aware area operation.' }],
  applications: 'Choose a verification target before selecting the CRS. Compare the same polygon using a regional equal-area projection and a spheroidal area calculation. For routing distances use a geodesic baseline and state the largest error of your map distance across the service area.',
  takeaways: 'Use Web Mercator for visual interoperability. Choose analysis geometry to match the intended distance, area or bearing.',
  questions: [
    { prompt: 'An indicatrix has principal scales 1.25 and 0.8. What is the local area multiplier?', answer: 'The multiplier is $1.25\\times0.8=1.0$. The unequal axes show that local shape still changes.' },
    { prompt: 'What should your service return when Vincenty iteration does not converge?', answer: 'Use a documented robust ellipsoidal fallback, or report that this solver could not compute the result. A spherical approximation requires an explicit accuracy label if exposed.' },
  ],
  check: [
    question('area', 'What does a long, narrow indicatrix with area multiplier 1 show?', ['Preserved area and altered local shape', 'Preserved angles and doubled area', 'A zone with no distortion'], 0, 'The product of the principal scales determines area. Unequal scales transform directions differently, changing local shape and angles.'),
    question('geodesic', 'Which measure best answers the shortest surface distance between Montréal and Vancouver?', ['The chord between Web Mercator points', 'A WGS84 inverse geodesic', 'The straight line measured in degrees'], 1, 'The inverse geodesic uses the ellipsoid. The projected chord and degree-space distance reflect their coordinate conventions.'),
  ],
  sourceKeys: ['snyder', 'albers', 'robinson', 'geodesic', 'vincenty'],
});

export const dataModels = lesson({
  id: 'gis-vector-raster-topology',
  title: 'Vector geometry, topology and raster grids',
  summary: 'Validate vector features and recover raster cell locations from the complete affine transform.',
  intuition: 'Trace a pond on squared paper. Along the edge many squares are half water and half grass, so the squares and the outline can never agree exactly. You also need to know where the corner of the paper lies, or the whole pond is in the wrong place.',
  figureAfter: 'Geometry and relationship rules',
  conceptFigures: {
    'Affine grids': 'corner-and-centre',
    'Use the grid steps like map arrows': 'rotated-steps',
    'Warping changes the grid': 'warp-lookup',
  },
  minutes: 40,
  prerequisites: ['gis-shapes-grids-and-spatial-questions', projectionsLesson.id],
  outcome: 'Diagnose invalid rings and map pixel-edge and pixel-centre coordinates with a six-coefficient transform.',
  concepts: [
    { title: 'Geometry and relationship rules', text: '**Simple Features** is a standard way to store points, lines, polygons and collections of them. A polygon has a closed outer outline called an exterior ring. Closed outlines inside it can mark holes, such as an island excluded from a lake polygon.\n\nA ring that crosses itself like a bow tie leaves it unclear what lies inside, so an overlay with another shape can fail. This kind of validity concerns one feature.\n\n**Topology** concerns how features fit together. A rule such as “neighbouring parcels share one boundary without a gap” applies across features and needs its own check. Snapping, which pulls nearby points together, changes coordinates, so log the tolerance and verify against survey quality.' },
    { title: 'Affine grids', text: 'An affine grid starts from an origin and takes a fixed map step for each row or column. Each step can have both an east–west and a north–south component. GDAL, a widely used library for raster files, names six coefficients $\\mathrm{GT}_i$. With column $c$ and row $r$ measured from the upper-left pixel corner, $X=\\mathrm{GT}_0+c\\,\\mathrm{GT}_1+r\\,\\mathrm{GT}_2$ and $Y=\\mathrm{GT}_3+c\\,\\mathrm{GT}_4+r\\,\\mathrm{GT}_5$. The first cell centre is at $(c,r)=(0.5,0.5)$.\n\nIn a north-up raster, $\\mathrm{GT}_2=\\mathrm{GT}_4=0$ and $\\mathrm{GT}_5<0$. A rotated or slanted grid needs all four step numbers. On a flat grid in metres, the size of the determinant of those four numbers is the area of one cell in square metres.' },
    { title: 'Use the grid steps like map arrows', text: `Let the corner origin be (500000, 5200000) m. Increasing column by one steps 30 m east and 4 m north. Increasing row by one steps 6 m east and 28 m south. Both steps have a component on each axis.

\`\`\`text
north
  ↑     ↗ column step (+30, +4) m
  O──────────────────→ east
   ↘ row step (+6, −28) m
\`\`\`

Column 2, row 1 is centred 2.5 column steps and 1.5 row steps from the origin. Easting is 500000 + 2.5 × 30 + 1.5 × 6 = 500084 m. Northing is 5200000 + 2.5 × 4 − 1.5 × 28 = 5199968 m.` },
    { title: 'Warping changes the grid', text: 'A raster warp puts data onto a new grid, for example after a change of projection. For each output cell, it finds the corresponding location in the source grid and uses nearby source values to assign an output value.\n\nA map of classes usually uses **nearest neighbour**, which copies the closest source cell. When cells are merged, it may use the most common code. **Bilinear interpolation** blends the four nearest values by distance. It suits some continuous fields such as height, if their footprint and missing-data marks allow it.\n\nSome files mean each value at a point, and others mean it for the whole cell. Use metadata and inspect several expected test cells rather than guessing from display alignment.' },
  ],
  examples: [{ title: 'Keep land-cover codes intact', text: `Use this two-by-two categorical grid on the analysis CRS to verify the command and target geometry before working with a different source CRS. Save it as \`cover.asc\`. The input has a lower-left corner, 30 m cells and codes 1, 2 and 3. Its two data lines are in north-to-south order.

\`\`\`text
ncols 2
nrows 2
xllcorner 500010
yllcorner 5199960
cellsize 30
NODATA_value 255
1 2
3 1
\`\`\`

Tag this known source CRS when creating the GeoTIFF, then warp to the named target extent at the same resolution.

\`\`\`sh
gdal_translate -a_srs EPSG:32610 cover.asc cover.tif
gdalinfo cover.tif
gdalwarp -t_srs EPSG:32610 -te 500010 5199960 500070 5200020 -tr 30 30 -tap -r near -dstnodata 255 cover.tif cover-utm.tif
gdalinfo cover-utm.tif
\`\`\`

All four requested bounds are multiples of 30, so the target-aligned grid stays two by two, has top-left corner (500010, 5200020) m, and keeps the four source codes in place. For a different valid source CRS use the same explicit target bounds and compare actual transforms and masks before combining rasters.` }],
  applications: 'Log the validity reason and review any repaired part that changes area or type. Load adjacent cell centres and corners as check points in the projected CRS. Check that nodata masks agree or combine them explicitly before overlay.',
  takeaways: 'Validate interiors and cross-feature topology separately. Distinguish assigning a CRS, changing coordinate values and sampling a new grid.',
  questions: [
    { prompt: 'Using the rotated grid above, find the centre of column 0, row 2.', answer: 'The centre is 0.5 column steps and 2.5 row steps from the origin. Easting is 500000 + 15 + 15 = 500030 m. Northing is 5200000 + 2 − 70 = 5199932 m.' },
    { prompt: 'The north-up transform is [500000, 30, 0, 5200000, 0, −30]. Where is the centre of column 2, row 1, with zero-based indices?', answer: 'Use $c=2.5$ and $r=1.5$. The centre is $(500075,5199955)$ m.' },
    { prompt: 'Two individually valid parcels overlap by 4 m². Which validation found a problem?', answer: 'The across-feature no-overlap rule found a violation. Both parcel interiors can be valid as individual geometries.' },
  ],
  check: [
    question('cell-centre', 'What affine input locates the centre of the upper-left pixel in GDAL?', ['(1,1)', '(0,0)', '(0.5,0.5)'], 2, 'The origin is at the corner, and (1,1) is the opposite corner of the first cell. The centre is half a cell in both axes.'),
    question('resampling', 'How should you reproject a raster of land-cover class IDs where mixed codes are invalid?', ['Nearest neighbour with a documented nodata rule', 'Bilinear average of class IDs', 'Cubic interpolation with averaged class colours'], 0, 'Nearest takes an existing class code. Interpolating codes or colours can create categories that have no defined meaning.'),
  ],
  sourceKeys: ['simple', 'affine', 'warp'],
});

export const spatialQueries = lesson({
  id: 'gis-spatial-indexing-queries',
  title: 'Spatial indexing, joins and geometric operations',
  summary: 'Use bounding boxes to shortlist spatial candidates and exact predicates to answer the real question.',
  intuition: 'To find a friend in a large station, you first go to the right platform and only then look at faces. A spatial database works the same way. A quick, rough test leaves a few candidates, and a slow, exact test decides between them.',
  figureAfter: 'Filter then refine',
  conceptFigures: {
    'Pair points and polygons before counting': 'join-rows',
    'Joins encode policy': 'keep-empty-basin',
    'Geometry, geography and measurement': 'degrees-or-metres',
  },
  minutes: 45,
  prerequisites: [dataModels.id],
  outcome: 'Write a spatial join with explicit boundary ownership and verify its query plan.',
  concepts: [
    { title: 'Pair points and polygons before counting', text: 'A join pairs a left row with every right row satisfying its condition. In a spatial join, the condition compares positions. For gauges G1 inside North, G2 on the shared boundary and G3 outside, a covers join gives (North, G1), (North, G2) and (South, G2).\n\nA **left join** also retains a basin with no covered gauges. In that row the gauge ID is null, which means empty, and COUNT of the gauge ID ignores it.\n\nReview [Relational operations, joins and aggregates](#course/database-engineering/db-sql-joins-aggregates) if SELECT, JOIN or GROUP BY is new.' },
    { title: 'Filter then refine', text: 'A minimum bounding rectangle (MBR) is the smallest rectangle aligned with the coordinate axes that encloses a shape. PostGIS keeps these boxes in a search tree called a **GiST index**, so it can quickly find the ones that overlap. The database then checks the full shapes to answer the actual question, such as whether a polygon covers a gauge.\n\nA standard table called **DE-9IM** describes a spatial relationship by checking each part of one shape (interior, boundary and exterior) against each part of the other. For each of the nine combinations, it records whether the parts share anything and whether the shared pieces are points, lines or areas.\n\n**Predicates** are yes-or-no tests on two shapes. Intersects, covers and touches each stand for a pattern in that table. Test a point strictly inside, on the boundary and outside.' },
    { title: 'Joins encode policy', text: 'The PostGIS test ST_Covers says yes when a point is inside a polygon or on its boundary. Use it when the boundary of a watershed should count as part of it. A point on a shared edge can then contribute to both basins. Exclusive assignment requires a separately specified rule, such as authoritative basin membership or an auditable tie-break. Use a left join to keep basins with a count of zero.\n\nThe EXPLAIN command shows how the database plans to run a query. Use it on realistic data to see whether the index helps. On small tables, reading every row may cost less.' },
    { title: 'Geometry, geography and measurement', text: 'PostGIS stores a **spatial reference identifier** (SRID) with each shape. It is the number of the shape’s CRS, such as 32610 for UTM zone 10N. The geometry type uses planar calculations in CRS units. Geography represents lon/lat on Earth and uses metres for common distance functions. A local projected CRS in metres often suits **buffers**, which are zones within a set distance, and overlays that cut shapes against each other.\n\nUse ST_DWithin for an index-friendly distance threshold. Use ST_Intersection to generate geometry for overlap analysis, after validating inputs.\n\nIf a query changes the coordinates of every row while it runs, the ordinary index cannot help. Store a transformed copy with its own index, or build an index on the transformed value.' },
  ],
  examples: [{ title: 'Count synthetic gauges per basin', text: `Assume both geometry columns use SRID 32610 and sensors.id is a non-null primary key. ST_Covers includes a bounding-box comparison and tests the full polygon. The result counts shared-edge gauges in both basins.

\`\`\`sql
CREATE INDEX sensors_geom_gix ON sensors USING gist (geom);
ANALYZE sensors;
SELECT w.id, count(s.id) AS station_count
FROM watersheds AS w
LEFT JOIN sensors AS s ON ST_Covers(w.geom, s.geom)
GROUP BY w.id;
\`\`\`

To ingest the geographic station, \`ST_Transform(ST_SetSRID(ST_MakePoint(-123,47),4326),32610)\` first assigns the geographic SRID to X=longitude, Y=latitude, then transforms to metres.` }],
  applications: 'Use a concave polygon or a hole to verify that the final join rejects false bounding-box matches. Compare index and actual row counts with EXPLAIN ANALYZE and preserve a boundary test case in the pipeline.',
  takeaways: 'Index geometry for candidate selection, apply exact spatial semantics, and make boundary ownership and units explicit.',
  questions: [
    { prompt: 'A sensor falls exactly on the shared boundary of two valid basins. How many matches does ST_Covers return?', answer: 'Two. Each basin covers its boundary. To publish exclusive counts, choose and test an explicit rule for resolving the two matches.' },
    { prompt: 'Why can a 300 m buffer in SRID 4326 geometry be wrong?', answer: 'Geometry distances in that CRS use degrees. Transform to an appropriate metre CRS or use an appropriate geography operation with metre units.' },
  ],
  check: [
    question('mbr', 'A gauge inside a polygon hole passes an MBR filter. What should happen next?', ['Apply ST_Covers to reject it', 'Count it because the index found it', 'Round both coordinates to metres'], 0, 'Bounding boxes shortlist candidates. The exact polygon interior excludes the hole. Rounding could change the geometry and does not enforce the predicate.'),
    question('zeros', 'Which query shape preserves basins with no gauges?', ['Inner join and count(*)', 'Left join and count of non-null sensor IDs', 'Left join and count(*)'], 1, 'The left join preserves unmatched basins. Counting sensor IDs ignores the null placeholder, whereas count(*) counts it as a row.'),
  ],
  sourceKeys: ['simple', 'postgis', 'covers', 'makePoint'],
});
