# GIS, Remote Sensing & Geospatial Engineering

Course ID `gis`. Begin with familiar maps, directions and school algebra. The technical sequence introduces the SQL used in the spatial-join lesson and uses published preparation in coordinate transformations and statistics when it reaches projections and validation. Use SI units, international English and synthetic environmental data.

## Sequence and coverage

The [Batch 6 preflight](batch-06/batch-06-preflight.md#62-gis-remote-sensing--geospatial-engineering-gis) describes the original 18 applied lessons across six units. Seven introductory readings add 52 minutes. The 1,492-minute estimate includes 777 minutes for lessons and embedded exploration, 270 for six applied reviews, 360 for the capstone workflow and 85 for references and self-review. The applied lessons retain their two worked practice questions and two formative questions, and the capstone combines five closed questions with a project rubric.

| Group and unit | Lesson ID | Topics and evidence | Media |
| --- | --- | --- | --- |
| Foundations · Spatial thinking and Earth reference | `gis-what-a-geographic-information-system-does` | A record can carry a location, A map combines layers, A location needs shared meaning | 3 drawings (`gis-what-a-geographic-information-system-does`, `record-with-place`, `same-place-or-shifted`) |
| Foundations · Spatial thinking and Earth reference | `gis-from-globe-to-coordinate-grid` | Two angles describe a location, A model gives the angles meaning, A projection lays positions on a plane | 3 drawings (`two-angles`, `smooth-earth-model`, `orange-peel`) |
| Foundations · Spatial thinking and Earth reference | `gis-fundamentals-spatial-thinking` | Layer architecture, objects, continuous fields, measurement support, provenance, representation for six environmental inputs | 3 drawings (`gis-fundamentals-spatial-thinking`, `support-footprints`, `source-to-map`) |
| Foundations · Spatial thinking and Earth reference | `gis-earth-models-datums-crs` | Ellipsoid, geoid, WGS84, NAD83, epoch, EPSG, WKT2, axis order, operation/grid selection, height conversion | 5 drawings (`gis-earth-models-datums-crs`, `ellipsoid-and-date`, `axis-order`, `utm-zone`, `assign-or-transform`) |
| Foundations · Spatial thinking and Earth reference | `gis-map-projections-geodesics` | Shape and area distortion, conformal/equal-area/equidistant/compromise, ellipsoidal inverse geodesic, rhumb, projected chord | LAB-GIS-01; 4 drawings (`gis-map-projections-geodesics`, `short-walk`, `projection-jobs`, `paths-on-globe`) |
| Foundations · Spatial representations and queries | `gis-shapes-grids-and-spatial-questions` | Shapes represent separate objects, A grid represents values across an area, Location gives a database another way to match | 3 drawings (`point-line-area`, `grid-of-heights`, `on-the-boundary`) |
| Foundations · Spatial representations and queries | `gis-vector-raster-topology` | Simple Features, holes, validity, topology, GDAL affine terms, aligned grids, resampling and nodata | 4 drawings (`gis-vector-raster-topology`, `corner-and-centre`, `rotated-steps`, `warp-lookup`) |
| Foundations · Spatial representations and queries | `gis-spatial-indexing-queries` | MBR/GiST, DE-9IM, exact joins, covers, buffering, geometry/geography and overlays | 4 drawings (`gis-spatial-indexing-queries`, `join-rows`, `keep-empty-basin`, `degrees-or-metres`) |
| Applied · Terrain and sampled surfaces | `gis-what-an-elevation-grid-represents` | A grid is a sampled surface, A height difference has a horizontal distance, The grid omits some detail | 3 drawings (`sampled-hill`, `rise-over-run`, `ridge-between-cells`) |
| Applied · Terrain and sampled surfaces | `gis-dems-terrain-analysis` | DEM/DTM/DSM, Horn slope and aspect, hillshade, D8 and accumulation, QGIS slope workflow | LAB-GIS-02; 4 drawings (`gis-dems-terrain-analysis`, `three-by-three`, `sun-on-slopes`, `steepest-neighbour`) |
| Applied · Terrain and sampled surfaces | `gis-los-viewshed-analysis` | Sightline, raster rays, curvature, unknown coverage, civilian radio-relay validation | LAB-GIS-02; 4 drawings (`gis-los-viewshed-analysis`, `curvature-drop`, `clear-but-weak`, `near-miss`) |
| Applied · Terrain and sampled surfaces | `gis-tiling-interpolation` | XYZ, overview pyramids, grid support, IDW, semivariograms, ordinary kriging, independent spatial holdouts | LAB-GIS-05; 3 drawings (`gis-tiling-interpolation`, `nearer-counts-more`, `lag-bins`) |
| Applied · Remote sensing and spectral products | `gis-how-we-measure-from-a-distance` | Incoming energy carries clues, An active instrument supplies its own signal, A sensor records selected bands and locations | 3 drawings (`gis-how-we-measure-from-a-distance`, `reflect-and-emit`, `bands-as-grids`) |
| Applied · Remote sensing and spectral products | `gis-remote-sensing-physics` | Passive optical/thermal, active LiDAR/SAR, spectral windows, emissivity, observation opportunity and geometry | 5 drawings (`gis-remote-sensing-physics`, `light-ledger`, `cloud-and-window`, `layover-and-shadow`, `passes-and-cloud`) |
| Applied · Remote sensing and spectral products | `gis-spectral-signatures-resolution` | Multispectral/hyperspectral, spatial/spectral/temporal/radiometric resolution, mixed pixels and composites | LAB-GIS-03; 4 drawings (`gis-spectral-signatures-resolution`, `band-response`, `three-signatures`, `finer-grid-same-detail`) |
| Applied · Remote sensing and spectral products | `gis-correction-environmental-indices` | Calibration, surface reflectance, scale and offset, NDVI, McFeeters NDWI, NBR/dNBR, QA | LAB-GIS-03; 3 drawings (`gis-correction-environmental-indices`, `index-balance`, `before-after-fire`) |
| Advanced · Classification and reconstruction | `gis-from-observations-to-labels-and-shapes` | A classification turns measurements into labels, A point cloud is a collection of positions, Overlapping images provide another route to shape | 3 drawings (`values-to-labels`, `cloud-of-points`, `finger-shift`) |
| Advanced · Classification and reconstruction | `gis-classification-change-detection` | Supervised/unsupervised, segmentation, change validation, class accuracy, area-adjusted estimates | LAB-GIS-06; 3 drawings (`gis-classification-change-detection`, `learn-or-group`, `strata-area`) |
| Advanced · Classification and reconstruction | `gis-lidar-point-clouds` | Time of flight, LAS/LAZ/COPC, return order vs. class, ground uncertainty, DSM/DTM/CHM | LAB-GIS-04; 3 drawings (`gis-lidar-point-clouds`, `one-pulse`, `boxes-in-boxes`) |
| Advanced · Classification and reconstruction | `gis-photogrammetry-3d` | Epipolar rays, stereo depth, SfM, bundle adjustment, GCPs, independent checkpoints and orthomosaics | 5 drawings (`gis-photogrammetry-3d`, `row-disparity`, `small-shift-big-error`, `free-to-scale`, `leaning-hill`) |
| Advanced · Quality, systems and applications | `gis-what-makes-a-map-reusable` | A map layer carries uncertainty, Metadata records the history and meaning, The viewing copy and the analysis data serve distinct needs | 3 drawings (`three-map-errors`, `label-on-the-tin`, `looking-or-measuring`) |
| Advanced · Quality, systems and applications | `gis-uncertainty-data-quality` | Position and attribute RMSE, covariance, error propagation and zoning/scale effects | LAB-GIS-07; 4 drawings (`gis-uncertainty-data-quality`, `checkpoint-residuals`, `shared-shift-bank`, `zones-change-means`) |
| Advanced · Quality, systems and applications | `gis-databases-formats-ogc` | PostGIS vectors/rasters, GeoJSON, COG, range delivery, OGC API Features, vector tile SQL | 3 drawings (`gis-databases-formats-ogc`, `three-copies`, `tile-clips-shape`) |
| Advanced · Quality, systems and applications | `gis-web-3d-architecture` | Layer access contracts, CesiumJS/3D Tiles, LOD, screen-space error, vertical placement and release provenance | 3 drawings (`gis-web-3d-architecture`, `closer-is-finer`, `floating-model`) |
| Advanced · Quality, systems and applications | `gis-scientific-civilian-apps` | Watershed monitoring, post-fire inspection and conservation decisions, valid support and confidence | 3 drawings (`gis-scientific-civilian-apps`, `which-crossing`, `coverage-of-two-reaches`) |

### Reference syllabus cross-check

The topic families below follow the public contents of two independent texts. MIT’s spatial-analysis syllabus and Penn State’s course descriptions provide separate open curriculum checks. Chapters used for sequence planning are separate from the public technical evidence used to verify examples.

| Reference topic family | Destination |
| --- | --- |
| Longley et al. 1–3, spatial thinking, spatial sampling, objects, fields and representations | `gis-fundamentals-spatial-thinking`, `gis-vector-raster-topology`, `gis-tiling-interpolation` |
| Longley et al. 4, georeferencing and positioning | `gis-earth-models-datums-crs`, `gis-map-projections-geodesics` |
| Longley et al. 5, uncertainty | `gis-uncertainty-data-quality` |
| Longley et al. 6–11, software, data modelling, acquisition, management and spatial databases | `gis-fundamentals-spatial-thinking`, `gis-vector-raster-topology`, `gis-spatial-indexing-queries`, `gis-remote-sensing-physics`, `gis-databases-formats-ogc`. Broad data quality and sharing are in scope. Detailed digitising and editing practice is deferred. |
| Longley et al. 12–13, cartography and geovisualisation | `gis-map-projections-geodesics`, `gis-tiling-interpolation`, `gis-web-3d-architecture` |
| Longley et al. 14–16, spatial analysis, inference and modelling | `gis-spatial-indexing-queries`, `gis-dems-terrain-analysis`, `gis-los-viewshed-analysis`, `gis-tiling-interpolation`, `gis-classification-change-detection`, `gis-uncertainty-data-quality` |
| Longley et al., GIS management, services, sharing, societal and professional practice | `gis-databases-formats-ogc`, `gis-web-3d-architecture`, `gis-scientific-civilian-apps`. Enterprise procurement and organisational change are deferred. |
| Lillesand et al. 1, energy interactions, acquisitions and reference data | `gis-remote-sensing-physics`, `gis-spectral-signatures-resolution`, `gis-earth-models-datums-crs` |
| Lillesand et al. 2–3, photographic systems, stereo geometry and maps | `gis-spectral-signatures-resolution`, `gis-photogrammetry-3d`. Film processing and aerial mission planning are deferred. |
| Lillesand et al. 4–5, optical, thermal, hyperspectral and Earth observation systems | `gis-remote-sensing-physics`, `gis-spectral-signatures-resolution`, `gis-correction-environmental-indices`. Platform-by-platform catalogues are deferred. |
| Lillesand et al. 6, active microwave and LiDAR | `gis-remote-sensing-physics`, `gis-lidar-point-clouds`. SAR interferometry and coherence processing are deferred to Radar. |
| Lillesand et al. 7, image correction, displays, classification, change and validation | `gis-spectral-signatures-resolution`, `gis-correction-environmental-indices`, `gis-classification-change-detection` |
| Lillesand et al. 8, applied environmental interpretation | `gis-scientific-civilian-apps` and `gis-cascade-basin-capstone` |
| MIT 11.205, spatial data and layered analysis | `gis-fundamentals-spatial-thinking`, `gis-vector-raster-topology`, `gis-spatial-indexing-queries`, `gis-uncertainty-data-quality` |
| Penn State GEOG 480, 483, 486, imagery/elevation, GIS workflows and cartography | `gis-dems-terrain-analysis`, `gis-remote-sensing-physics`, `gis-photogrammetry-3d`, `gis-map-projections-geodesics`, `gis-scientific-civilian-apps` |

Deferred specialisations also include deep-learning Earth observation models, operational hydraulics, advanced radio propagation and graphics rendering internals. GIS owns Earth-reference data contracts and the spatial evidence pipeline. Coordinate Systems owns transform derivations, Database Engineering owns indexing internals, Radar owns coherent imaging detail, Orbital Mechanics owns observation geometry and orbit dynamics, and EO/IR owns sensor radiometry. This course uses those subjects at their GIS interfaces.

### Live preparation links for registry integration

The registry's `preparation.gis` entry links to the Coordinate Systems, Applied Engineering Mathematics and Probability course overviews, alongside lesson refreshers and the manifest's preparation note.

| Background | Course ID | Lesson ID | Where used |
| --- | --- | --- | --- |
| Coordinate Systems & Transformations | `coordinate-systems-transformations` | Course overview | Earth models, datums and position |
| Applied Engineering Mathematics | `applied-engineering-mathematics` | Course overview | Local rates of change and matrix operations in projection distortion |
| Radar | `radar` | `sar-coherent-imaging` | Microwave acquisition and signal interpretation |
| Electro-Optical & Infrared Engineering | `electro-optical-infrared-engineering` | `atmospheric-paths` | Passive sensing and atmospheric transmission |
| Orbital Mechanics & Space Systems | `orbital-mechanics-space-systems` | `ground-tracks-and-visibility` | Swath, repeat track and usable observations |
| Probability, Statistics & Data Analysis | `probability-statistics-data-analysis` | Course overview | Spatial holdouts, map accuracy and uncertainty |
| Database Engineering | `database-engineering` | `db-indexing-strategies-selectivity` | Geospatial filter/refine and database plans |

AI/ML classification and Computer Graphics & Visualization rendering are elective background. The necessary classifier and tile-refinement concepts are introduced in the GIS lessons, so the course can publish independently of the other Batch 6 work.

## Sources and technical verification

The [lesson source inventory](../src/courses/gis/content/sources.js) supplies direct references for each lesson and feeds the bibliography. The [independent Batch 6 source verification](batch-06/source-verification.md) in `1311471` informed the following choices.

| Source and date | Scope and evidence |
| --- | --- |
| GIS-01 · Longley, Goodchild, Maguire and Rhind. *Geographic Information Science and Systems*, 4th ed., Wiley, 2015. | Public publisher contents consulted, supplement with [MIT 11.205](https://ocw.mit.edu/courses/11-205-introduction-to-spatial-analysis-fall-2019/pages/syllabus/). [Wiley](https://www.wiley.com/en-be/geographic-information-science-and-systems-4th-edition-p-9781118676950) |
| GIS-02 · Lillesand, Kiefer and Chipman. *Remote Sensing and Image Interpretation*, 7th ed., Wiley, 2015. | Public publisher contents consulted, supplement with [Penn State GEOG](https://bulletins.psu.edu/university-course-descriptions/undergraduate/geog/), USGS and Copernicus. [Wiley](https://www.wiley.com/en-gb/remote-sensing-and-image-interpretation-7th-edition-p-9781118343289) |
| GIS-03 · GDAL 3.13.3, August 2026. | Syntax for six-term transforms, warp resolution/alignment/nearest sampling and COG creation. [Release](https://github.com/OSGeo/gdal/releases/tag/v3.13.3), [gdalwarp](https://gdal.org/en/stable/programs/gdalwarp.html), [COG driver](https://gdal.org/en/stable/drivers/raster/cog.html) |
| GIS-04 · PROJ 9.8.1 baseline. | PROJ 9.9.0 is recorded upstream. Course examples remain in the 9.8 series. Inspect WKT2 and area of use, and use authority input for `cs2cs`. [Release notes](https://proj.org/en/stable/news.html), [projinfo](https://proj.org/en/stable/apps/projinfo.html), [cs2cs](https://proj.org/en/stable/apps/cs2cs.html#axis-order), [geodesics](https://proj.org/en/stable/geodesic.html) |
| GIS-05 · QGIS 3.44.16 LTR and 4.4.0 LTR candidate as observed 2026-12-03. | Teach QGIS 3.44 Slope and Classification workflows. [Roadmap](https://qgis.org/resources/roadmap/), [GDAL processing provider](https://docs.qgis.org/3.44/en/docs/user_manual/processing_algs/gdal/rasteranalysis.html), [point clouds](https://docs.qgis.org/3.44/en/docs/user_manual/working_with_point_clouds/point_clouds.html) |
| GIS-06 · PostGIS 3.7.0, October 2026. | Constructor order, exact boundary rules, indexed queries, clipping and MVT SQL. [Manual](https://www.postgis.net/stuff/postgis-3.7.0-en.pdf), [ST_Covers](https://postgis.net/docs/ST_Covers.html), [ST_TileEnvelope](https://postgis.net/docs/ST_TileEnvelope.html), [ST_AsMVTGeom](https://postgis.net/docs/ST_AsMVTGeom.html) |
| GIS-07 · IETF RFC 7946 and OGC Simple Features, COG 1.0, OGC API Features Core and 3D Tiles 1.1. | Distinguish RFC longitude/latitude, COG HTTP ranges, API CRS conformance and 3D hierarchical delivery. [GeoJSON](https://www.rfc-editor.org/rfc/rfc7946.html), [COG](https://docs.ogc.org/is/21-026/21-026.html), [Features](https://docs.ogc.org/is/17-069r4/17-069r4.html), [3D Tiles](https://www.ogc.org/standards/3dtiles/) |
| Supplemental public science and APIs. | [Sentinel-2 MSI products](https://sentiwiki.copernicus.eu/web/s2-products), [Landsat Collection 2 scale factors](https://www.usgs.gov/faqs/how-do-i-use-a-scale-factor-landsat-level-2-science-products), [Olofsson et al. 2014](https://doi.org/10.1016/j.rse.2014.02.015), [USGS lidar base specification](https://www.usgs.gov/ngp-standards-and-specifications/lidar-base-specification-online), [COPC 1.0](https://copc.io/), [USGS SfM guide](https://pubs.usgs.gov/publication/tm11C11/full), [Cesium3DTileset API](https://cesium.com/learn/cesiumjs/ref-doc/Cesium3DTileset.html) |

- **VER-B6-03.** Reviewed all geographic literals and constructors. RFC 7946 takes longitude/latitude, EPSG:4326 authority-ordered `cs2cs` takes latitude/longitude, and PostGIS X/Y point constructors use longitude as X for geographic data. Confirmed the asymmetric 55° N, 12° E output using pyproj with PROJ 9.8.1. Observed easting 1,335,833.889519 m and northing 7,361,866.113051 m in EPSG:3857. The −123° UTM central meridian fixture gave 500,000 m east and 5,205,164.110152 m north. Keep axis normalisation explicit in future API bindings.
- **VER-B6-04.** Syntax and signatures checked against primary references. GDAL, PostGIS, QGIS and CesiumJS examples are standalone illustrations requiring the inputs or services stated in their lesson. Fieldbook loads none of those libraries at runtime. Version records are observations from 2026-12-03 and the examples are pinned by interface.

## Lab acceptance and deviations

| Lab | Model and validation |
| --- | --- |
| LAB-GIS-01 | Four projections, simplified coastline, city picks and keyboard alternatives. Tests compare WGS84 local area scale against the spherical secant-squared reference with the ellipsoidal correction. Approximate Web Mercator scales are 1.007, 3.987 and 14.842 at 0°, 60° and 75°. Albers is 1.000 within numerical differentiation tolerance. This replaces the region-dependent Greenland/Africa comparison. The Vincenty inverse distance agrees with the PROJ WGS84 oracle for Vancouver–Montréal within 0.02 mm in this fixture. City paths use spherical drawing and rhumb approximation. Robinson uses linear table interpolation, while production implementations can use polynomial interpolation. |
| LAB-GIS-02 | 128 × 128, 30 m terrain surface, all five modes and east-facing profile. The 3 by 3 window behind each layer and the D8 path from the chosen cell are drawn from the same grid. Horn checks include a 26.565° plane and 270° downhill aspect. Ridge, curvature and visibility monotonicity tests use independent fixtures. Textured occlusion and a blue/gold pair replace red/green. Bresenham cell sampling and omitted refraction limit precision. |
| LAB-GIS-03 | Six calibrated bands and five synthetic cover signatures. With Red 0.07 and NIR 0.49 the vegetation NDVI is 0.750. With Red 0.04, Green 0.06 and NIR 0.01, water NDVI is −0.600 and NDWI is 5/7. Brightness variability preserves ratios by design. Scene has no clouds and uses a common grid. |
| LAB-GIS-04 | Exactly 2,500 preclassified points in 25 transects, native range control, return filters, DTM/CHM profiles and location readouts. One vegetation bin has a branch as the last return and no classified ground support. The DTM and CHM have a gap there. The terrain model has support under a synthetic built patch, and DSM minus DTM there measures building height. Real classification, occlusion and interpolation are discussed in the lesson. |
| LAB-GIS-05 | Six invented rain gauges on a 10 by 8 km area with inverse distance weights. Line thickness shows each share. Leaving gauge F (30 mm) out at power 2 gives 17.4 mm, which shows why a held-out check matters. Weights sum to one and estimates stay inside the range of the readings. |
| LAB-GIS-06 | Area of a class from a stratified check of a 1,000 km² map. The defaults of 100 km² mapped, 80% confirmed and 5% missed give 125 km², a user's accuracy of 80% and a producer's accuracy of 64%, which are the lesson's own numbers. |
| LAB-GIS-07 | Fixed invented alert counts on a 12 by 12 grid under square zones. The highest mean is 5.56 with 3 by 3 zones and 2.75 after the boundaries move two cells. The mean over all cells never changes. |

The atmospheric figure compares signal paths and the lesson teaches transmission windows. The stereo figure shows reconstructing rays and the lesson explains how the reconstructed surface enables orthorectification. The gridded capstone can be delivered as a computed and documented design or an external prototype. It does not bundle a GIS backend, remote data credentials, tilesets or a viewer runtime.

### Visual rebuild

Every lesson opens with an everyday picture and has at least one drawing. The Media column lists all 88 drawings. Captions are in [diagrams.js](../src/courses/gis/content/diagrams.js) and the colour meanings are in [parts.jsx](../src/courses/gis/figures/parts.jsx). The running example is a small river basin with rain gauges. Drawings that show a computed quantity use the lab models, so their values match the labs. The two shared labs open on the layer that their lesson teaches.

## Calibration and delivery

Radar calibration used `what-is-radar` (3 concepts, 2 practice questions, staged signal path) for detection, range and echo; `how-an-echo-measures-distance` (3/2, change 30 km to 80 km) for pulse and travel time; `pulse-echo` (4/3, pulse lab) for delay, data pipeline and ambiguity; and `iq-phasors-spectra` (3/3, I/Q lab) for coherent samples, Nyquist and observation duration. It informed the use of scoped assumptions, explicit measurement units and two learner challenges per GIS lesson. All diagrams are original and use the shared figure wrapper. All labs use shared PlotKit controls and numeric or textual readouts. Synthetic fixtures and the capstone expose independent checks with traceable expected values.

The published route IDs are defined in [the manifest](../src/courses/gis/course.js), with [focused Node tests](../test/gis.test.js) and [Playwright coverage](../browser/gis.spec.js). Permanent registration and the Sensors expectations are included in the Batch 6 integration.

### Validation record

- Focused Node checks cover the manifest and plan ordering, each assessment route, projection and geodesic benchmarks, Horn derivatives, ridge and curvature fixtures, visibility monotonicity, spectral ratios and LiDAR profiles.
- The registered production build compiled the lazy figures, sources and all four lab components. The focused browser suite exercised all lessons, six preparation links, assessments, persistence, four lab interactions, figure expansion, equations and references at 320 px and 1280 px in light and dark themes.
- PROJ 9.8.1, accessed through pyproj, independently checked both coordinate fixtures and the Vancouver–Montréal geodesic. GDAL 3.12.2, accessed through Rasterio, confirmed the COG layout, base pixel preservation and nearest-neighbour nodata handling. The detailed GDAL 3.13 CLI flags, PostGIS 3.7 SQL, QGIS GUI steps and CesiumJS service composition were checked against upstream documentation and tagged source where applicable. The exact inclusive join and GiST construction ran on PostGIS 3.7.0 via PGlite. The local WebAssembly PostGIS build lacks native vector-tile output. GDAL 3.13 CLI, QGIS desktop and live Cesium service execution remain open.
- Final isolated Node suite passed 276 of 276 after removing temporary registration. With GIS registered, the full browser run passed 190 of 195. Four failures were the fixed Sensors card counts above. The unrelated 320 px testing-course case failed on an interrupted page evaluation and passed in the production-build recheck alongside all six GIS browser checks.

### Independent review

The Codex technical and instructional reviews checked all 18 lessons, assessment keys, projections, terrain, spectrum fixtures and LiDAR. Integration derives ground from classified returns, masks buildings from CHM, shows roof height separately and adds a gap where the last return is a branch. The terrain lab reports the distance and signed clearance at the closest interior obstacle. Reviewed examples now include a fitted semivariogram interpolation and a simple two-date classification. The capstone locates all four cells on one grid and preserves available LiDAR evidence where cloud masks the optical result. The COG example rebuilds its averaged overviews. In the Rasterio/GDAL 3.12.2 checkerboard replay, the mean of reused nearest-neighbour overview values was 0.0 and the freshly averaged value was 0.5 with full-resolution values preserved. Human SME approval remains pending.
