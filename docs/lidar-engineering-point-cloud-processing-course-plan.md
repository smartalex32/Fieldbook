# LiDAR Engineering & Point Cloud Processing course plan

Course ID `lidar-engineering-point-cloud-processing` (reserved in the [roadmap](course-roadmap.md#batch-15--advanced-sensing--networks)). Batch 15 workstream owned by Claude (curriculum architecture, research and implementation). Visual direction follows the incumbent [Batch 11 visual and lab contract](batch-11/visual-design.md#1-shared-visual-token-and-accessibility-contract-all-5-courses). Gemini is drafting Batch 15 visual direction in parallel. Integration applies its additions. Lab decisions below are made against the incumbent contract so that later visual changes are additive.

## Audience and scope

**Audience (default applied).** STEM professionals, including software engineers, surveyors, GIS analysts, roboticists and environmental scientists who need to specify, process or judge LiDAR data. No previous LiDAR study is assumed.

**Entry skills (required).**

- Rearrange an algebraic formula and substitute values with SI units and prefixes (ns, µs, mrad).
- Use sine, cosine and tangent in a right triangle.
- Read a line graph and a scatter plot.
- Add vectors and multiply a 3×3 matrix by a vector.
- Compute a mean and a standard deviation from a list of numbers.
- Read short Python or JSON snippets. Running them is optional.

**Depth.** The course moves from entry (`what-lidar-measures`, comparable to Radar `what-is-radar`) to engineering depth comparable to Radar `pulse-echo`: explicit formulas, worked numbers with assumptions, misconception checks, and labs with exact readouts. It reaches specification and review decisions: checking a USGS quality level, choosing ground-filter parameters, diagnosing an ICP failure, setting a change-detection threshold.

**Difficulty.** `Applied`. The first unit is accessible at Foundations level. Groups 2 and 3 assume the entry skills plus the bridges taught inside the course.

**Input defaults applied.** Audience default. Scope default (shared body of knowledge from two independent maps below, then applications). Sources researched (none provided). Exclusions default (title-only list below). Course ID as reserved. Checkpoint `no`. SI units and international English throughout, with ASPRS and USGS spellings kept in names (for example "Lidar Base Specification").

**Study time basis.** Explanation-only readings 6–8 minutes. Practice lessons 12–18 minutes, adding about 4 minutes per lab. Unit assessments about 6 minutes. Capstone about 90 minutes. The manifest sums lesson minutes and adds the assessment and capstone allowance.

## Preparation by stage

| Skill or concept | First lesson that uses it | Earlier lesson, introductory bridge, or linked refresher |
| --- | --- | --- |
| Speed, distance and time with prefixes | `pulsed-time-of-flight` | Entry skill. Refreshed in `what-lidar-measures`. |
| Phase of a sinusoid in degrees and radians | `phase-and-fmcw-ranging` | Taught at first use in the lesson's first concept. Optional: [Radar · IQ, phasors and spectra](#course/radar/iq-phasors-spectra). |
| Radiometric quantities: power, irradiance, reflectance | `light-on-the-way` | Taught at first use. Optional: [EO/IR · Radiometric quantities](#course/electro-optical-infrared-engineering/radiometric-quantities). |
| Exponential attenuation | `light-on-the-way` | Taught at first use (Beer–Lambert). |
| Standard deviation, RMSE, root-sum-square, 95 % value | `accuracy-precision-resolution` | Taught in the lesson. Revisited in bridge `statistics-for-error-budgets`. Optional: [Probability & Statistics · Variation and uncertainty](#course/probability-statistics-data-analysis/variation-and-uncertainty). |
| Right-triangle geometry of a scan line | `airborne-footprint-and-density` | Entry skill, restated in `how-scanners-sweep`. |
| Coordinate frames, rotation matrices | `direct-georeferencing` | Taught in `from-range-to-map-coordinates`. Optional: [Coordinate Systems · Coordinates and frames](#course/coordinate-systems-transformations/coordinates-and-frames). |
| Homogeneous 4×4 transforms | `frames-and-rigid-transforms` | Taught in the lesson. Optional: [Coordinate Systems · Homogeneous transforms](#course/coordinate-systems-transformations/homogeneous-transforms). |
| Ellipsoid, geoid and orthometric height | `frames-and-rigid-transforms` | Taught at first use. Optional: [Coordinate Systems · Geodetic and ECEF](#course/coordinate-systems-transformations/geodetic-and-ecef). |
| Nearest-neighbour and range queries | `density-spacing-and-indexing` | Taught in the lesson. Optional: [Computational Geometry · Nearest and range queries](#course/computational-geometry/nearest-and-range-queries). |
| Covariance matrix, eigenvalues and eigenvectors | `normals-and-local-geometry` | Bridge `covariance-and-principal-directions`. |
| Least squares and the closed-form rigid fit | `icp-registration` | Taught in the lesson. Optional: [Probability & Statistics · Least squares](#course/probability-statistics-data-analysis/least-squares). |
| Robot frames and SLAM vocabulary | `lidar-slam-and-loop-closure` | Taught in `aligning-overlapping-scans`. Optional: [Robotics · SLAM](#course/robotics-autonomous-systems/slam), [Robotics · Frames and transforms](#course/robotics-autonomous-systems/frames-and-transforms). |
| Raster grids and sampling | `dtm-dsm-and-chm` | Taught in `from-points-to-surfaces`. Optional: [Computer Vision · Sampling and quantization](#course/computer-vision-image-processing/sampling-and-quantization), [GIS · DEMs and terrain analysis](#course/gis/gis-dems-terrain-analysis). |
| GIS product context | `where-lidar-earns-its-keep` | Optional: [GIS · Lidar point clouds](#course/gis/gis-lidar-point-clouds). |
| Snell's law | `coasts-and-bathymetry` | Taught at first use. |

All preparation links are optional and point to published lessons verified to exist at commit `98f5f7f7`. Planned Photonics and Instrumentation courses belong in further study only.

## Sources

Access date for all web sources: 9 December 2026. "Inspected" means the page or document was retrieved and the cited passage read. "Catalogue" means the table of contents or publisher description was read but the full text was not.

| Key | Citation | URL | Status | Topics supported |
| --- | --- | --- | --- | --- |
| `usgsLbs` | U.S. Geological Survey, *Lidar Base Specification 2025 rev. A* (online edition, released 10 June 2025), including Tables 1–6 | https://www.usgs.gov/ngp-standards-and-specifications/lidar-base-specification-online and https://www.usgs.gov/ngp-standards-and-specifications/lidar-base-specification-tables | Inspected | Quality levels QL0–QL3: aggregate nominal pulse spacing and density, smooth-surface precision and swath overlap RMSD, absolute RMSEv, minimum classification codes (1, 2, 7, 9, 17, 18, 20, 21, 22), minimum DEM cell size; QL2 minimum for 3DEP |
| `usgsQl` | USGS 3D Elevation Program, *Topographic data quality levels (QLs)* | https://www.usgs.gov/3d-elevation-program/topographic-data-quality-levels-qls | Inspected (search extract and page) | QL table restated, QL0-density data with QL1 accuracy is classed QL1 |
| `noaaLidar` | NOAA National Ocean Service, *What is LIDAR?* | https://oceanservice.noaa.gov/facts/lidar.html | Inspected | Laser + scanner + GNSS system, topographic near-infrared vs bathymetric green, coastal applications |
| `noaa101` | NOAA Coastal Services Center, *Lidar 101: An Introduction to Lidar Technology, Data, and Applications* (2012) | https://coast.noaa.gov/data/digitalcoast/pdf/lidar-101.pdf | Retrieved (PDF, 7.8 MB); used for general orientation only, no numbers taken from it | System components, products and applications overview |
| `icesat2` | NASA Goddard, *ICESat-2: Space lasers* and Markus et al., "The Ice, Cloud, and land Elevation Satellite-2 (ICESat-2): Science requirements, concept, and implementation", *Remote Sensing of Environment* 190 (2017) 260–273 | https://icesat-2.gsfc.nasa.gov/space-lasers and https://doi.org/10.1016/j.rse.2016.12.029 | Search extract of NASA and NTRS documents | 532 nm, six beams in three pairs, 10 kHz, photon counting, about 0.7 m along-track sampling, footprint of order 11–17 m |
| `gedi` | Dubayah et al., "The Global Ecosystem Dynamics Investigation: High-resolution laser ranging of the Earth's forests and topography", *Science of Remote Sensing* 1 (2020) 100002; GEDI instrument specifications | https://doi.org/10.1016/j.srs.2020.100002 and https://gedi.umd.edu/instrument/specifications/ | Search extract | 1064 nm full-waveform, about 25 m footprint, 242 Hz, ISS orbit to ±51.6°, relative-height metrics |
| `lasSpec` | ASPRS, *LAS Specification 1.4 – R15* (2019), maintained at ASPRSorg/LAS | https://github.com/ASPRSorg/LAS | Repository inspected; class codes cross-checked with USGS LBS Table 5 | Point data record formats 6–10, scale and offset, return number, classification codes, GPS time, WKT CRS |
| `asprsAccuracy` | ASPRS, *Positional Accuracy Standards for Digital Geospatial Data*, Edition 2, Version 1.0 (2023) | https://www.asprs.org/news-resources/asprs-positional-accuracy-standards-for-digital-geospatial-data | Catalogue | RMSE-based reporting of vertical accuracy, check-point practice |
| `pdalSmrf` | PDAL, *filters.smrf* documentation | https://pdal.io/en/stable/stages/filters.smrf.html | Inspected | SMRF after Pingel et al. 2013, parameters `slope`, `window`, `threshold`, `scalar` |
| `pdalCsf` | PDAL, *filters.csf* documentation | https://pdal.io/en/stable/stages/filters.csf.html | Inspected | CSF after Zhang et al. 2016; defaults resolution 1.0, threshold 0.5, rigidness 3, iterations 500 |
| `pdalOutlier` | PDAL, *filters.outlier* documentation | https://pdal.io/en/stable/stages/filters.outlier.html | Inspected | Statistical (mean_k, multiplier) and radius methods; flags noise as class 7 |
| `pdalGdal` | PDAL, *writers.gdal* documentation | https://pdal.io/en/stable/stages/writers.gdal.html | Inspected | Rasterising points: resolution, radius default resolution × √2, min/max/mean/idw/count/stdev bands |
| `o3dIcp` | Open3D, *ICP registration* tutorial (release docs) | https://www.open3d.org/docs/release/tutorial/pipelines/icp_registration.html | Inspected | Point-to-point and point-to-plane objectives, `registration_icp`, fitness and inlier RMSE |
| `o3dPc` | Open3D, *Point cloud* tutorial | https://www.open3d.org/docs/release/tutorial/geometry/pointcloud.html | Inspected | `voxel_down_sample` (one averaged point per occupied voxel), `estimate_normals` with hybrid radius/k search and orientation ambiguity |
| `o3dSurf` | Open3D, *Surface reconstruction* tutorial | https://www.open3d.org/docs/release/tutorial/geometry/surface_reconstruction.html | Inspected | Alpha shapes, ball pivoting, Poisson reconstruction |
| `pcl` | Point Cloud Library, *Tutorials* index | https://pcl.readthedocs.io/projects/tutorials/en/latest/ | Inspected | Module map: filtering, kd-tree, octree, registration, sample consensus, segmentation, surface |
| `gdalGrid` | GDAL, *gdal_grid* program documentation | https://gdal.org/en/stable/programs/gdal_grid.html | Inspected | Gridding scattered points: inverse distance, nearest, moving average, linear |
| `copc` | Hobu Inc., *Cloud Optimized Point Cloud Specification 1.0* (2021) | https://copc.io/ | Inspected | LAZ 1.4 file with clustered octree, hierarchy VLR, range reads, PDRF 6–8 |
| `tiles3d` | OGC, *3D Tiles Specification* 1.1, Community Standard 22-025r4 (2023) | https://docs.ogc.org/cs/22-025r4/22-025r4.html | Inspected | Geometric error in metres, screen-space error in pixels, hierarchical level of detail, additive and replacement refinement |
| `shanToth` | Jie Shan and Charles K. Toth (eds.), *Topographic Laser Ranging and Scanning: Principles and Processing*, 2nd ed., CRC Press, 2018 | https://www.routledge.com/Topographic-Laser-Ranging-and-Scanning-Principles-and-Processing-Second-Edition/Shan-Toth/p/book/9781032476292 | Catalogue (TOC inspected) | Curriculum map A; ranging, scanners, georeferencing, waveform, strip adjustment, QA/QC, data management, filtering/DTM, forestry, buildings |
| `psu481` | Penn State John A. Dutton Institute, *GEOG 481: Topographic Mapping with Lidar* sample syllabus | https://dutton.psu.edu/geog481_sample_syllabus | Inspected | Curriculum map B; lesson sequence and final project |
| `wehrLohr` | A. Wehr and U. Lohr, "Airborne laser scanning—an introduction and overview", *ISPRS Journal of Photogrammetry and Remote Sensing* 54 (1999) 68–82 | https://doi.org/10.1016/S0924-2716(99)00011-8 | Bibliographic | Pulsed and CW ranging relations, scanning mechanisms, swath and spacing |
| `baltsavias` | E. P. Baltsavias, "Airborne laser scanning: basic relations and formulas", *ISPRS J. Photogramm. Remote Sens.* 54 (1999) 199–214 | https://doi.org/10.1016/S0924-2716(99)00015-5 | Bibliographic | Footprint, swath, point density, range resolution and accuracy formulas |
| `wagner` | W. Wagner et al., "Gaussian decomposition and calibration of a novel small-footprint full-waveform digitising airborne laser scanner", *ISPRS J. Photogramm. Remote Sens.* 60 (2006) 100–112 | https://doi.org/10.1016/j.isprsjprs.2005.12.001 | Bibliographic | Waveform as convolution, Gaussian decomposition, radar-equation form, calibration |
| `beslMcKay` | P. J. Besl and N. D. McKay, "A method for registration of 3-D shapes", *IEEE TPAMI* 14 (2) (1992) 239–256 | https://doi.org/10.1109/34.121791 | Bibliographic; objective verified via `o3dIcp` | Point-to-point ICP |
| `chenMedioni` | Y. Chen and G. Medioni, "Object modelling by registration of multiple range images", *Image and Vision Computing* 10 (3) (1992) 145–155 | https://doi.org/10.1016/0262-8856(92)90066-C | Bibliographic; objective verified via `o3dIcp` | Point-to-plane ICP |
| `arun` | K. S. Arun, T. S. Huang and S. D. Blostein, "Least-squares fitting of two 3-D point sets", *IEEE TPAMI* 9 (5) (1987) 698–700 | https://doi.org/10.1109/TPAMI.1987.4767965 | Bibliographic; derivation reproduced in tests | SVD closed-form rigid fit and reflection check |
| `rusinkiewicz` | S. Rusinkiewicz and M. Levoy, "Efficient variants of the ICP algorithm", *3DIM 2001* | https://doi.org/10.1109/IM.2001.924423 | Bibliographic; cited by `o3dIcp` | Variant taxonomy, point-to-plane convergence |
| `fischler` | M. A. Fischler and R. C. Bolles, "Random sample consensus", *Communications of the ACM* 24 (6) (1981) 381–395 | https://doi.org/10.1145/358669.358692 | Bibliographic; trial-count formula derived in lesson and tested | RANSAC |
| `loam` | J. Zhang and S. Singh, "LOAM: Lidar Odometry and Mapping in Real-time", *Robotics: Science and Systems* (2014) | https://doi.org/10.15607/RSS.2014.X.007 | Bibliographic | Edge and planar features, odometry and mapping split |
| `pingel` | T. J. Pingel, K. C. Clarke and W. A. McBride, "An improved simple morphological filter for the terrain classification of airborne LIDAR data", *ISPRS J. Photogramm. Remote Sens.* 77 (2013) 21–30 | https://doi.org/10.1016/j.isprsjprs.2012.12.002 | Bibliographic; parameters verified via `pdalSmrf` | SMRF |
| `zhangCsf` | W. Zhang et al., "An easy-to-use airborne LiDAR data filtering method based on cloth simulation", *Remote Sensing* 8 (6) (2016) 501 | https://doi.org/10.3390/rs8060501 | Bibliographic; parameters verified via `pdalCsf` | CSF |
| `kazhdan` | M. Kazhdan, M. Bolitho and H. Hoppe, "Poisson surface reconstruction", *Eurographics SGP* (2006) | https://doi.org/10.2312/SGP/SGP06/061-070 | Bibliographic; cited by `o3dSurf` | Poisson meshing |
| `lague` | D. Lague, N. Brodu and J. Leroux, "Accurate 3D comparison of complex topography with terrestrial laser scanner: application to the Rangitikei canyon (N-Z)", *ISPRS J. Photogramm. Remote Sens.* 82 (2013) 10–26 | https://doi.org/10.1016/j.isprsjprs.2013.04.009 | Bibliographic | M3C2, level of detection |
| `wheaton` | J. M. Wheaton et al., "Accounting for uncertainty in DEMs from repeat topographic surveys", *Earth Surface Processes and Landforms* 35 (2010) 136–156 | https://doi.org/10.1002/esp.1886 | Bibliographic | DEM of difference, propagated level of detection |
| `hesse` | R. Hesse, "LiDAR-derived local relief models", *Archaeological Prospection* 17 (2) (2010) 67–72 | https://doi.org/10.1002/arp.374 | Bibliographic | Local relief model for archaeology |
| `zaksek` | K. Zakšek, K. Oštir and Ž. Kokalj, "Sky-view factor as a relief visualization technique", *Remote Sensing* 3 (2) (2011) 398–415 | https://doi.org/10.3390/rs3020398 | Bibliographic | Direction-independent relief visualisation |
| `isenburg` | M. Isenburg, "LASzip: lossless compression of LiDAR data", *Photogrammetric Engineering & Remote Sensing* 79 (2) (2013) 209–217 | https://doi.org/10.14358/PERS.79.2.209 | Bibliographic | Lossless LAZ compression |
| `guenther` | G. C. Guenther et al., "Meeting the accuracy challenge in airborne lidar bathymetry", *EARSeL eProceedings* 1 (2000) | https://eproceedings.org/static/vol01_1/01_1_guenther1.pdf | Bibliographic | Bathymetric refraction, surface and bottom returns, depth limits |
| `iec60825` | IEC 60825-1:2014, *Safety of laser products – Part 1: Equipment classification and requirements* | https://webstore.iec.ch/en/publication/3587 | Title only | Laser classes named, no exposure values taught |

## Coverage map

Two independent maps were used. **Map A** is the Shan & Toth (2018) table of contents (`shanToth`). **Map B** is the Penn State GEOG 481 lesson sequence (`psu481`). **Map C**, used to check software scope, is the PCL tutorial module list (`pcl`) together with the Open3D tutorial index. Rows list each topic once with its destination.

| Topic | Reference | Destination |
| --- | --- | --- |
| Introduction to laser ranging, profiling and scanning | A ch. "Introduction…"; B week 1 "Lidar Sensors and Data" | `what-lidar-measures`, `pulsed-time-of-flight` |
| Pulsed ranging, timing and multiple pulses in air | A "Pulsed Laser Altimeter Ranging Techniques" | `pulsed-time-of-flight` |
| Continuous-wave phase ranging and frequency-modulated ranging | A "Introduction…", "Terrestrial Laser Scanners" | `phase-and-fmcw-ranging` |
| Photon counting and single-photon detectors | A "Airborne and Spaceborne Laser Profilers and Scanners" | `receivers-and-detection`, `terrestrial-mobile-and-space` |
| Beam divergence, footprint, wavelength, atmosphere, reflection | A "LiDAR Systems and Calibration"; B week 2 | `light-on-the-way` |
| Receivers, noise and thresholds | A "Pulsed Laser Altimeter…" | `receivers-and-detection` |
| Full-waveform analysis and discrete returns | A "Full-Waveform Analysis for Pulsed Laser Systems" | `multiple-and-full-waveform-returns` |
| Accuracy, precision and resolution | A "Accuracy, Quality Assurance, and Quality Control"; B week 5 | `accuracy-precision-resolution` |
| Intensity and radiometric calibration | A "Full-Waveform…", "LiDAR Systems and Calibration" | `intensity-and-radiometric-calibration` |
| Terrestrial laser scanners | A "Terrestrial Laser Scanners" | `mechanical-and-solid-state-scanners`, `terrestrial-mobile-and-space` |
| Airborne and spaceborne profilers and scanners | A same chapter; B week 2 | `airborne-footprint-and-density`, `terrestrial-mobile-and-space` |
| Solid-state, MEMS, flash and spinning multi-beam sensors | Map C robotics usage; `loam` | `mechanical-and-solid-state-scanners` |
| Georeferencing component (GNSS/INS, lever arm, boresight) | A "Georeferencing Component of LiDAR Systems"; B week 2 "Systems and Calibration" | `from-range-to-map-coordinates`, `direct-georeferencing` |
| System calibration and strip adjustment | A "LiDAR Systems and Calibration", "Strip Adjustment" | `boresight-and-strip-adjustment` |
| Accuracy assessment, QA/QC and check points | A "Accuracy, QA and QC"; B week 5 | `error-budgets-and-uncertainty`, capstone |
| Error statistics (RMSE, 95 %) | B week 5; `asprsAccuracy` | `statistics-for-error-budgets`, `accuracy-precision-resolution` |
| Data management, formats (LAS/LAZ) | A "Data Management of Light Detection and Ranging"; B week 3 | `point-records-and-las`, `compression-and-cloud-formats` |
| Reference frames and transforms | A "Georeferencing…"; Map C | `frames-and-rigid-transforms` |
| Spatial indexing (kd-tree, octree) | Map C "KdTree", "Octree" | `density-spacing-and-indexing` |
| Downsampling and outlier filtering | Map C "Filtering"; `o3dPc`; `pdalOutlier` | `downsampling-and-outlier-filters` |
| Normals and local features | Map C "Features"; `o3dPc` | `covariance-and-principal-directions`, `normals-and-local-geometry` |
| Segmentation, sample consensus and classification | Map C "Sample Consensus", "Segmentation"; B weeks 3–4 | `segmentation-and-classification` |
| Registration (ICP) | Map C "Registration"; `o3dIcp` | `icp-registration`, `when-icp-fails` |
| SLAM and loop closure | Map C applications; `loam` | `lidar-slam-and-loop-closure` |
| Filtering and DTM generation | A "LiDAR Data Filtering and Digital Terrain Model Generation"; B weeks 3–4, 6 | `ground-filtering`, `dtm-dsm-and-chm` |
| Surface reconstruction and meshes | Map C "Surface"; `o3dSurf` | `meshes-and-reconstruction` |
| Breaklines and hydro-flattening | B week 6; `usgsLbs` | `dtm-dsm-and-chm` |
| Compression and cloud-native storage | `isenburg`; `copc` | `compression-and-cloud-formats` |
| Tiling, LOD and web rendering | `tiles3d`; B final project delivery | `tiling-lod-and-web-rendering` |
| Forest inventory | A "Forest Inventory Using Laser Scanning"; B week 7 | `forestry-and-archaeology` |
| Archaeology and heritage | B week 7; `hesse`; `zaksek` | `forestry-and-archaeology` |
| Bathymetric and coastal lidar | `noaaLidar`; `guenther` | `coasts-and-bathymetry` |
| Conservation and habitat | `noaaLidar`; B week 7 | `coasts-and-bathymetry`, `forestry-and-archaeology` |
| Infrastructure, corridor and as-built surveying | A "Feature Extraction… Urban Areas"; B week 7 | `infrastructure-surveying-and-robotics` |
| Robotics and autonomous vehicles | Map C; `loam` | `infrastructure-surveying-and-robotics`, `lidar-slam-and-loop-closure` |
| Change detection and uncertainty | `wheaton`; `lague` | `change-detection-and-uncertainty` |
| Capstone project | B weeks 8–9 final project | Capstone `wren-hollow-survey-review` |
| Integration of LiDAR and photogrammetric data, orthorectification | A chapter | Deferred: belongs with photogrammetry; GIS covers photogrammetric products |
| Building segmentation, rooftop and city model reconstruction | A four chapters | Deferred: specialised urban modelling; segmentation basics taught in `segmentation-and-classification` |
| Learned point-cloud networks (PointNet-style) | Map C GPU and recognition modules | Deferred: needs the AI & ML course; classification features are taught |
| Recognition and keypoint descriptors in depth | Map C "Keypoints", "Recognition" | Deferred: named in `when-icp-fails` for coarse alignment only |
| Range images | Map C "Range Images" | Deferred: mentioned as a sensor-native layout in `mechanical-and-solid-state-scanners` |
| Doppler and coherent lidar for wind measurement | Map A introduction | Deferred: atmospheric lidar is a separate field |
| Detailed laser safety exposure limits | `iec60825` | Excluded: title only (see below) |

## Outline

Three groups, ten units. Every unit opens with an explanation-only reading (`intro: true`, `questions: []`). Bridges are also explanation-only. Each first practice lesson lists its unit reading in `prerequisites`. Labs are named in brackets.

### Progressive case: Wren Hollow

A synthetic 600 m × 400 m forested valley carried through the course. It contains a low earthwork enclosure (bank about 0.6 m high, ditch about 0.8 m deep) under mixed broadleaf canopy up to 24 m tall, a limestone scarp, a lane cutting, a footbridge, a stream feeding a clear reservoir 5 m deep, and a stone retaining wall. Every lesson restates the inputs it uses. Key numbers: airborne survey at 1 200 m above ground, 400 kHz pulse rate, ±20° scan, 60 m/s ground speed, 60 Hz mirror; drone survey at 80 m. The scene is invented. No figure or value describes a real site.

### Group 1 · `laser-ranging-and-instruments` — Laser ranging and instruments

Explain how a lidar times light, what returns it records, and how scanners and platforms turn ranges into georeferenced points.

**Unit `ranging-foundations` — Measuring distance with light**

1. `what-lidar-measures` — *What a lidar measures*. Intro. Problem: map the ground under Wren Hollow's trees. Concepts: a range from round-trip time; a direction from the scanner; a position from GNSS/IMU; a point is an observation, not the object. Terms: lidar, range, return, point cloud. Prereqs: none. Figure: system components.
2. `pulsed-time-of-flight` — *Time a pulse there and back*. Problem: how fine must the clock be for 5 cm? Concepts: \(R = c\,\Delta t/2\); timing resolution to range; pulse repetition frequency and unambiguous range \(R_\text{max} = c/(2 f_p)\); multiple pulses in air. Terms: time of flight, PRF, unambiguous range. Prereqs: `what-lidar-measures`. Lab: ranging. Figure: timing diagram.
3. `phase-and-fmcw-ranging` — *Range from phase and from frequency*. Problem: a terrestrial scanner measures millimetres at 50 m without picosecond timing. Concepts: phase-shift ranging \(R = \frac{c}{4\pi f_m}\varphi\) and ambiguity \(c/(2f_m)\); two-tone unwrapping; FMCW beat \(f_b = 2RS/c\) and resolution \(c/(2B)\); Doppler adds velocity. Prereqs: `pulsed-time-of-flight`. Lab: ranging.
4. `light-on-the-way` — *Beam, reflection and atmosphere*. Problem: why the far edge of a swath returns weaker echoes. Concepts: divergence and footprint \(D_f \approx R\gamma\); Lambertian, specular and retroreflective targets; wavelength choices (905, 1064, 1550, 532 nm); Beer–Lambert transmission; the extended-target lidar equation. Prereqs: `pulsed-time-of-flight`. Lab: signal.
5. `receivers-and-detection` — *Detect a faint echo*. Problem: sunlight and dark wet asphalt. Concepts: PIN, APD, SPAD; shot, background and dark noise; threshold and false alarms; range walk and constant-fraction timing; dynamic range and saturation. Prereqs: `light-on-the-way`. Lab: signal.
   Assessment `ranging-foundations-review`.

**Unit `returns-and-quality` — Returns, waveforms and measurement quality**

6. `from-echo-to-returns` — Intro. Problem: one pulse meets canopy, branches and ground. Concepts: the echo as a record of everything in the footprint; returns as summaries; quality vocabulary ahead.
7. `multiple-and-full-waveform-returns` — *Split a waveform into returns*. Concepts: waveform as pulse convolved with the target profile; separability \(\Delta R \gtrsim c\tau/2\) and detector dead time; Gaussian decomposition (amplitude, width, position); return number and number of returns. Prereqs: `from-echo-to-returns`, `pulsed-time-of-flight`. Lab: returns.
8. `accuracy-precision-resolution` — *Accuracy, precision and resolution*. Concepts: each defined with its own example; range resolution versus range precision versus point spacing; bias versus noise; RMSE; USGS smooth-surface precision and swath overlap RMSD. Prereqs: `multiple-and-full-waveform-returns`. Lab: repeats.
9. `intensity-and-radiometric-calibration` — *Make intensity comparable*. Concepts: why raw intensity varies with range, incidence and gain; range normalisation \(I_n = I (R/R_\text{ref})^2\); incidence and reflectance; relative and absolute calibration. Prereqs: `light-on-the-way`, `accuracy-precision-resolution`. Figure. Lab: intensity.
   Assessment `returns-and-quality-review`.

**Unit `scanners-and-platforms` — Scanners and platforms**

10. `how-scanners-sweep` — Intro. Problem: turn one range finder into a map. Concepts: angle deflection, platform motion, and scan geometry vocabulary.
11. `mechanical-and-solid-state-scanners` — *Scanner mechanisms*. Concepts: oscillating mirror (zigzag), rotating polygon (parallel lines), Palmer/conical (ellipses), spinning multi-beam, MEMS, Risley prisms, optical phased arrays, flash focal-plane arrays; range image layout. Prereqs: `how-scanners-sweep`. Lab: footprint.
12. `airborne-footprint-and-density` — *Plan swath, spacing and density*. Concepts: swath \(W = 2H\tan(\Theta/2)\); spacing along and across track; density; footprint at nadir and edge; overlap; check against LBS QL. Prereqs: `mechanical-and-solid-state-scanners`, `light-on-the-way`. Lab: footprint.
13. `terrestrial-mobile-and-space` — *Tripods, vehicles, drones and satellites*. Concepts: TLS angular step and range-dependent spacing; mobile and drone (ULS) trajectory dependence; ICESat-2 photon counting; GEDI waveform footprints. Prereqs: `airborne-footprint-and-density`, `phase-and-fmcw-ranging`. Lab: footprint.
   Assessment `scanners-and-platforms-review`.

**Unit `georeferencing-and-calibration` — Georeferencing and calibration**

14. `from-range-to-map-coordinates` — Intro. Problem: the aircraft moved and rolled during each scan line. Concepts: frames (scanner, body/IMU, navigation, map), rotation matrices as frame changes, lever arm, boresight, time.
15. `direct-georeferencing` — *Georeference a single return*. Concepts: the georeferencing equation \(\mathbf{x}_m = \mathbf{x}_\text{GNSS} + \mathbf{R}_b^m(\mathbf{R}_s^b\,\mathbf{r}_s + \mathbf{a}_b)\); trajectory (smoothed best estimate); time synchronisation. Prereqs: `from-range-to-map-coordinates`. Figure. Lab: georeference.
16. `statistics-for-error-budgets` — Bridge (explanation-only). Concepts: standard deviation, RMSE, bias, root-sum-square for independent errors, 95 % factor 1.96 for normal errors.
17. `boresight-and-strip-adjustment` — *Calibrate boresight and adjust strips*. Concepts: how a roll or pitch misalignment tilts a strip; range offset; calibration flights; overlap differences and LBS swath RMSD; strip adjustment. Prereqs: `direct-georeferencing`, `statistics-for-error-budgets`. Lab: uncertainty.
18. `error-budgets-and-uncertainty` — *Build an error budget*. Concepts: angular error to displacement \(R\sigma_\theta\); vertical component at scan angle; GNSS; RSS; check points and RMSEv; terrain slope and vegetation. Prereqs: `boresight-and-strip-adjustment`. Lab: uncertainty.
   Assessment `georeferencing-and-calibration-review`.

### Group 2 · `point-cloud-processing` — Point cloud processing

Store, transform, clean, describe and align point clouds with standard libraries.

**Unit `point-cloud-data` — Point cloud data**

19. `what-a-point-cloud-holds` — Intro. Problem: a 40 GB delivery arrives. Concepts: points plus attributes, files plus metadata, frames and datums.
20. `point-records-and-las` — *Read a LAS point record*. Concepts: header, VLRs, PDRF 6–10 fields; integer storage with scale and offset; quantisation error; class codes; LAZ, E57, PLY, PCD. PDAL `readers.las`/`pdal info` example. Prereqs: `what-a-point-cloud-holds`. Figure. Lab: cloud3d.
21. `frames-and-rigid-transforms` — *Transform points between frames*. Concepts: rotation then translation; homogeneous 4×4; composition order; ellipsoidal versus orthometric height \(h = H + N\); PDAL `filters.reprojection`, Open3D `transform`. Prereqs: `point-records-and-las`, `direct-georeferencing`. Lab: frames.
22. `density-spacing-and-indexing` — *Measure density and index points*. Concepts: density per area and per volume; nominal pulse spacing; kd-tree, octree, voxel hash; k-nearest versus radius queries; costs. Prereqs: `frames-and-rigid-transforms`. Lab: filters.
   Assessment `point-cloud-data-review`.

**Unit `cleaning-and-features` — Cleaning and describing points**

23. `why-clean-points` — Intro. Problem: birds, multipath and 10 million points on one wall.
24. `downsampling-and-outlier-filters` — *Downsample and remove outliers*. Concepts: voxel centroid versus voxel-nearest; random and Poisson-disk sampling; statistical outlier removal \(\bar\mu + k\sigma\); radius outlier removal; flag (class 7) rather than delete. Prereqs: `why-clean-points`, `density-spacing-and-indexing`. Lab: filters.
25. `covariance-and-principal-directions` — Bridge. Concepts: covariance matrix of a neighbourhood, eigenvalues as spreads, eigenvectors as directions.
26. `normals-and-local-geometry` — *Estimate normals and shape features*. Concepts: normal as the smallest-eigenvalue direction; surface variation \(\lambda_3/(\lambda_1+\lambda_2+\lambda_3)\); linearity, planarity, scattering; neighbourhood scale; orientation ambiguity. Prereqs: `covariance-and-principal-directions`. Lab: normals.
27. `segmentation-and-classification` — *Segment and classify*. Concepts: RANSAC plane fitting and trial count; region growing; Euclidean clustering and DBSCAN; feature-based classification into LAS codes. Prereqs: `normals-and-local-geometry`. Lab: patches.
   Assessment `cleaning-and-features-review`.

**Unit `registration-and-slam` — Registration and SLAM**

28. `aligning-overlapping-scans` — Intro. Problem: six tripod scans of the retaining wall. Concepts: rigid alignment, correspondences, odometry, drift and loop closure vocabulary.
29. `icp-registration` — *Align scans with ICP*. Concepts: correspondence search; closed-form fit via centroids and SVD; point-to-plane objective; convergence, fitness and inlier RMSE. Open3D `registration_icp` and PDAL `filters.icp`. Prereqs: `aligning-overlapping-scans`, `normals-and-local-geometry`. Lab: icp.
30. `when-icp-fails` — *Diagnose ICP failure*. Concepts: basin of convergence, symmetry and degenerate geometry (corridor, flat ground), partial overlap and trimming, coarse alignment with features or targets, validation on independent check targets. Prereqs: `icp-registration`. Lab: icp.
31. `lidar-slam-and-loop-closure` — *Build a map while moving*. Concepts: scan-to-map odometry; drift growth; loop closure; pose-graph correction; LOAM edge and plane features; motion distortion de-skew. Prereqs: `when-icp-fails`. Lab: slam.
   Assessment `registration-and-slam-review`.

### Group 3 · `surfaces-products-and-applications` — Surfaces, products and applications

Turn classified points into terrain and surface products, deliver them at scale, and use them for decisions with stated uncertainty.

**Unit `terrain-and-surfaces` — Terrain and surface models**

32. `from-points-to-surfaces` — Intro. Problem: draw the enclosure bank under the canopy. Concepts: DTM, DSM, CHM vocabulary, grids versus triangles.
33. `ground-filtering` — *Separate ground from everything else*. Concepts: morphological opening; progressive window and slope threshold (SMRF); cloth simulation (CSF); type I and type II errors; parameter choice on slopes and low features. Prereqs: `from-points-to-surfaces`, `segmentation-and-classification`. Lab: terrain.
34. `dtm-dsm-and-chm` — *Grid terrain, surface and canopy height*. Concepts: binning, IDW, TIN interpolation; cell size and LBS minimum; voids; DSM, DTM, CHM \(=\) DSM − DTM; breaklines and hydro-flattening; PDAL `writers.gdal`, GDAL `gdal_grid`. Prereqs: `ground-filtering`. Lab: terrain.
35. `meshes-and-reconstruction` — *Build meshes from points*. Concepts: 2.5D Delaunay TIN; alpha shapes; ball pivoting; Poisson reconstruction; choosing by data and purpose. Prereqs: `dtm-dsm-and-chm`, `normals-and-local-geometry`. Lab: mesh.
   Assessment `terrain-and-surfaces-review`.

**Unit `scale-and-delivery` — Scale, compression and delivery**

36. `handling-billions-of-points` — Intro. Problem: a state-wide collection and a browser.
37. `compression-and-cloud-formats` — *Compress and store points for the cloud*. Concepts: quantisation as the precision decision; lossless LAZ; COPC clustered octree and range reads; EPT; tiles with buffers. Prereqs: `handling-billions-of-points`, `point-records-and-las`. Lab: tiles.
38. `tiling-lod-and-web-rendering` — *Stream levels of detail to a viewer*. Concepts: octree levels and spacing; geometric error and screen-space error; point budget; 3D Tiles and Potree-style viewers. Prereqs: `compression-and-cloud-formats`. Lab: tiles.
   Assessment `scale-and-delivery-review`.

**Unit `applications-and-change` — Applications and change**

39. `where-lidar-earns-its-keep` — Intro. Problem: which product answers which question.
40. `forestry-and-archaeology` — *Read forests and hidden earthworks*. Concepts: CHM and canopy cover; individual trees; GEDI relative height; local relief model; multi-direction hillshade and sky-view factor; habitat structure for conservation. Prereqs: `where-lidar-earns-its-keep`, `dtm-dsm-and-chm`. Lab: cloud3d.
41. `coasts-and-bathymetry` — *Map depth through water*. Concepts: 532 nm; surface and bottom returns; refraction and speed correction; clarity limits; shoreline and habitat mapping. Prereqs: `forestry-and-archaeology`, `light-on-the-way`. Figure. Lab: water.
42. `infrastructure-surveying-and-robotics` — *Survey structures and guide machines*. Concepts: powerline clearance; as-built and deformation checks; control and check points; autonomous-vehicle sensing trade-offs and ground segmentation. Prereqs: `forestry-and-archaeology`, `lidar-slam-and-loop-closure`. Lab: footprint.
43. `change-detection-and-uncertainty` — *Detect real change*. Concepts: DEM of difference; level of detection \(\text{LoD}_{95} = 1.96\sqrt{\sigma_1^2+\sigma_2^2}\); spatially variable uncertainty; cloud-to-cloud and M3C2 along normals; volume with uncertainty. Prereqs: `infrastructure-surveying-and-robotics`, `error-budgets-and-uncertainty`. Lab: change.
   Assessment `applications-and-change-review`. Capstone `wren-hollow-survey-review`.

## Static figures

All 128 drawings live in `figures/ranging.jsx`, `figures/instruments.jsx`, `figures/processing.jsx` and `figures/products.jsx`, with captions in `content/diagrams.js`. Curves, scan lines and point clouds are computed from the lab models or from the numbers in the text. The meaning of each colour is recorded in `figures/parts.jsx`.

| Lesson | Drawings |
| --- | --- |
| `what-lidar-measures` | Three measurements place one point; Light goes there and back; Some beams reach the ground |
| `pulsed-time-of-flight` | Time between flash and echo; One tick of the clock is one step in range; The echo is matched with the wrong flash |
| `phase-and-fmcw-ranging` | How far behind is the returning pattern?; A rough ruler picks the right mark on the fine one; Delay becomes a difference in frequency |
| `light-on-the-way` | A beam lights a patch, not a point; Surfaces send light back in different ways; Echoes fade quickly with range |
| `receivers-and-detection` | A threshold makes two kinds of mistake; Three ways to turn light into a signal; A weak echo crosses the line later |
| `from-echo-to-returns` | Each layer leaves a bump; Keep the whole trace or only the peaks; Three separate questions about quality |
| `multiple-and-full-waveform-returns` | The recorded trace is a sum; Close layers merge into one bump; Three points, one pulse |
| `accuracy-precision-resolution` | Tight is not the same as right; Three different spacings; Agreeing strips can both be wrong |
| `intensity-and-radiometric-calibration` | The same panel at two distances; The surface matters as well as the angle; A shared panel ties two passes together |
| `how-scanners-sweep` | Height and angle give the reach; A feature can fall between two rows |
| `mechanical-and-solid-state-scanners` | Moving parts draw different paths; Steering a beam with little or no movement; The zigzag leaves wide gaps at its turns |
| `airborne-footprint-and-density` | How wide the strip and the beam patch are; Pulses shared over the ground covered; Where this flight falls |
| `terrestrial-mobile-and-space` | Points spread out with distance; Each viewpoint has a blind side; Satellites sample lines, not whole areas |
| `from-range-to-map-coordinates` | Three sets of axes; Two fixed facts about the installation; A late clock puts the point in the wrong place |
| `direct-georeferencing` | From the aircraft to the ground, seen from above; One beam, two parts; Estimate the position between two records |
| `statistics-for-error-budgets` | One shared offset and some scatter; Independent errors add like the sides of a triangle; About 95% lie within 1.96 standard deviations |
| `boresight-and-strip-adjustment` | A small roll error tilts the strip; Fly the same ground in different directions; The pattern names the likely cause |
| `error-budgets-and-uncertainty` | Squares show which error matters most; The same small angle, three times as far; A sideways shift looks like a height error |
| `what-a-point-cloud-holds` | One point, two kinds of facts; Numbers need a starting point; Look for trouble before processing |
| `point-records-and-las` | A stored whole number becomes a coordinate; The fields stored for one point; LAZ makes the file smaller without changing it |
| `frames-and-rigid-transforms` | Order matters; One table for the turn and the shift; One spot, two heights |
| `density-spacing-and-indexing` | Look only in the boxes that matter; Count pulses and points separately; A fixed count or a fixed size |
| `why-clean-points` | Alone does not mean wrong; Thinning keeps one point for each box; The size of the look decides the answer |
| `downsampling-and-outlier-filters` | Two filters disagree about one point; An average can land on nothing; Mark first, decide later |
| `covariance-and-principal-directions` | The directions of most and least spread; Take away the average position; A line of points cannot fix a plane |
| `normals-and-local-geometry` | Normals stand square to the surface; Three numbers describe the shape; Choose the neighbourhood with care |
| `segmentation-and-classification` | Guess, count, keep the best; A thin bridge joins two objects; Shape alone does not give the name |
| `aligning-overlapping-scans` | Two scans that share a corner; A straight wall lets a scan slide; Small errors add up along the route |
| `icp-registration` | Pair, move, repeat; Find the turn after centring; Two ways to measure one gap |
| `when-icp-fails` | Held one way, free the other; Downhill can lead to the wrong place; A spare target shows which fit is right |
| `lidar-slam-and-loop-closure` | Recognising the start pulls the route back; Corners and flat stretches both help; A moving scanner bends straight walls |
| `from-points-to-surfaces` | Two surfaces and the height between them; Two ways to fill the space between points; A change that never happened |
| `ground-filtering` | Low, then high again; Drape a cloth over the upside-down points; One rule, two mistakes |
| `dtm-dsm-and-chm` | Two estimates between two points; Grids must line up before subtracting; A blank is not a height of zero |
| `meshes-and-reconstruction` | A height inside a triangle; One height per spot loses the underside; Smooth does not mean measured |
| `handling-billions-of-points` | Read one tile at a time; Read a little more than you keep; Far points crowd together on the screen |
| `compression-and-cloud-formats` | Fetch two chunks, not the whole file; Large steps spoil small shapes; Very fine steps run out of numbers |
| `tiling-lod-and-web-rendering` | Distance shrinks the gap on the screen; Each level doubles the detail; Two ways to add detail |
| `where-lidar-earns-its-keep` | Four questions, four measurements; Points must be closer than the feature; Keep the path back to the evidence |
| `forestry-and-archaeology` | Take away the slope to see the bank; Cover is a count against a limit; Four things that look alike from above |
| `coasts-and-bathymetry` | Light bends and slows in water; One pulse, two echoes; No bottom echo means no depth |
| `infrastructure-surveying-and-robotics` | Take the doubt away from the clearance; Match the dates on ground that stays still; Old data on a moving cart |
| `change-detection-and-uncertainty` | Is the change larger than the doubt?; Subtract the earlier surface from the later one; Measure change square to the surface |

## Labs

The 12 first-release labs were rebuilt on the shared LabBench kit and eight were added. Models live in `labs/*-models.js`. They are pure and are tested in Node. Each lab opens on a picture that matches its prompt, hides a control that has no effect, and fits at 320 px.

| Lab ID | Title | What the drawing shows | Controls | Lessons | Opens on | Model and limits |
| --- | --- | --- | --- | --- | --- | --- |
| `ranging` | Measure a distance with light | A flash going out and back, a fine wave with several possible distances, or a sweep whose beat gives the distance | Method, distance, flash rate and moment, or wave and phase noise, or sweep width and a second surface | `pulsed-time-of-flight`, `phase-and-fmcw-ranging` | 600 m at 200 kHz, or 51.5 m at 30 MHz | Vacuum speed of light. The slow wave is fixed at 1 MHz. Seeded phase noise. |
| `repeats` | Bias and scatter in repeated readings | Forty readings of one wall, and a right-angled triangle that joins bias and scatter into one error | Clock offset, random timing error, clock step | `accuracy-precision-resolution` | 200 ps late, 60 ps random | Independent bell-shaped timing errors from one seed. |
| `signal` | Is there an echo? | The echo fading with distance, and the bells of noise and echo on either side of the threshold | Distance, reflected light, haze, threshold | `light-on-the-way`, `receivers-and-detection` | 500 m or 800 m, 30% reflected, 0.2 per km | Matt surface that fills the beam, 30 W peak, 8 cm lens, 2 nW noise. |
| `returns` | One flash, several returns | A tree beside its echo record on one height scale, with the times when the receiver rests | Flash length, undergrowth height, threshold, rest | `multiple-and-full-waveform-returns` | 4 ns flash, undergrowth at 4 m | Three thin layers with fixed strengths, no noise. |
| `intensity` | Compare echo strength between passes | Echo strength of three surfaces before and after correction for distance and angle | Distance, angle, two corrections | `intensity-and-radiometric-calibration` | Second pass at 200 m, no correction | Matt surfaces, no haze. Wetting cuts the echo to 40%, a teaching value. |
| `footprint` | Where the pulses land | The strip from behind and two close-ups of the pulses, drawn as large as their patches of light | Carrier, mirror, height or distance, speed, scan angle | `mechanical-and-solid-state-scanners`, `airborne-footprint-and-density`, `terrestrial-mobile-and-space`, `infrastructure-surveying-and-robotics` | Aircraft 1200 m up at 60 m/s, a drone at 80 m, or a vehicle 20 m from a wall | Flat ground, steady speed, every pulse returns. |
| `georeference` | Put one return on the map | Where the beam really lands and where the software puts the point | Scan angle, roll, use of the measured roll, clock delay | `direct-georeferencing` | 20° scan and 6° roll that the software ignores | Level nose, flat ground, 120 m up at 60 m/s, no lever arm. |
| `uncertainty` | Tilt and scatter across a strip | A roll error tilts the strip while random errors widen a band, with the share of each part | Height, scan angle, roll error, range, pointing and position errors | `boresight-and-strip-adjustment`, `error-budgets-and-uncertainty` | 1000 m, 20°, 2 cm, 0.2 mrad and 3 cm | Small independent errors on flat ground. |
| `cloud3d` | Walk around the Wren Hollow cloud | A rotatable cloud, a strip cut out of it, and the record of one point | Colour, two view angles, strip, points shown, point to read | `point-records-and-las`, `forestry-and-archaeology` | 1003 points, strip at 30 m north | Made-up scene, straight projection. |
| `frames` | Turn and shift between frames | A wall turned and shifted in either order, beside the 4 × 4 table that does both | Order, turn, two shifts | `frames-and-rigid-transforms` | 90°, 10 m east, 20 m north | Turns about the vertical axis only. |
| `filters` | Clean and thin a wall scan | Which points a filter flags, beside the number it uses for each point | Method, point, and the settings of that method | `density-spacing-and-indexing`, `downsampling-and-outlier-filters` | Radius 0.5 m with 4 neighbours, or 1.0 spread | Made-up section with 14 planted strays. |
| `normals` | Which way does the surface face? | The spread of the points in a circle, its normal, and the tilt found at every point | Position, radius, height noise | `normals-and-local-geometry` | 6 m, radius 0.3 m, noise 5 cm | A 2D section, so a line takes the place of a plane. |
| `patches` | Find the ground by guessing lines | Each random try with its band, and the best count so far | Tries, width of the band | `segmentation-and-classification` | First try, 0.10 m | A 2D section with 40 ground points of 70 and seeded picks. |
| `icp` | Step through a scan match | Pairs between two scans, round by round, beside the true error | Round, place, way to measure a gap, wrong turn, wrong shift | `icp-registration`, `when-icp-fails` | Corner with −8° and 0.6 m, or two parallel walls with a 2 m shift | 2D, nearest pairs, at most 20 rounds. |
| `slam` | Drift and a return to the start | A square route that fails to close, and what each correction leaves | Turn error, length error, correction | `lidar-slam-and-loop-closure` | 0.10° and 1.0% in every 2 m step | The same error in every step, shared out evenly in place of a pose graph. |
| `terrain` | Find the ground under the plants | Points kept or thrown out, and the grid made from what is left | Widest bump, height, slope, second picture, grid square | `ground-filtering`, `dtm-dsm-and-chm` | 5 m, 0.30 m and 0.10 m per m on a 1 m grid | One strip with a simplified form of a published filter. |
| `mesh` | Join points into triangles | Triangles stretched over a gorge that the scanner never saw, on the map and in section | Longest side, position of the section | `meshes-and-reconstruction` | 20 m, 12 m north | Made-up gorge, one height at each spot. |
| `tiles` | Steps in a file and detail on a screen | A bank stored in whole steps, or neighbouring points landing on pixels | Step and survey width, or level and distance | `compression-and-cloud-formats`, `tiling-lod-and-web-rendering` | 10 cm over 20 km, or level 3 at 400 m | 32-bit counts, 800 pixels tall with a 60° view. |
| `water` | Depth from two echoes | The bent beam, the place where uncorrected software puts the bed, and the bed echo fading | Depth, light lost in each metre, angle | `coasts-and-bathymetry` | 5 m deep, 14% lost in each metre, 20° | Flat surface, even loss, index 1.33. The noise and the glow of the water are teaching values. |
| `change` | Real change or survey error? | Measured change against the band that error alone could make, and a count of right and wrong verdicts | Two scatters, wash-out depth, confidence | `change-detection-and-uncertainty` | 5 cm and 8 cm, 30 cm deep, 95% | Independent errors in 40 squares from one seed. |

## Visual direction handoff

Gemini's [Batch 15 visual and lab specification](batch-15/visual-design.md#2-course-1--lidar-engineering--point-cloud-processing) (design `15970f96`, integrated `0b7a720d`) arrived after this plan's first draft. This course carries over its shared rules: theme roles from §1.1 (ground `--chart-secondary` triangles, vegetation `--chart-violet` circles, building `--chart-blue` squares, noise `--chart-rose` ×, water `--chart-cyan`), non-colour encoding with LAS class text tags, native deterministic controls with Home/End-safe readouts, bounded rendering (ICP ≤ 20 iterations, 3D SVG ≤ 200 points with azimuth and elevation sliders, slice and axis triad), a frame and datum badge in each spatial lab, and exact values. The December 2026 rebuild moved those values from data tables into labels and the result list, and raised the 3D cloud to 1003 points.

Its proposed four labs map onto this curriculum as follows. The finer split keeps each lab's relationship single and lets each lesson open the view it needs.

| Batch 15 spec | This course |
| --- | --- |
| 1A Scan footprint and multi-return waveform | `footprint` (footprint ellipse, swath, density) and `returns` (waveform and pulse merging) |
| 1B Filter and terrain | `filters` (SOR, radius, voxel) and `terrain` (ground filter, DTM, RMSEz against truth) |
| 1C ICP convergence and local minima | `icp` (L-corner and corridor scenes, point-to-point, trimmed, point-to-plane, iteration stepper) |
| 1D 3D explorer and error budget | `cloud3d` (azimuth, elevation, slice, class and return encodings) and `uncertainty` (σxy and σz against scan angle with the QL guide) |

The spec's Section 8 witnesses are asserted in the course test: Δt = 4.0 µs gives 599.585 m; H = 1000 m, γ = 0.5 mrad, θ = 20° gives slant range 1064.18 m and footprint 0.532 m × 0.566 m; σR = 0.02 m, σθ = 0.2 mrad gives σxy = 0.2001 m and σz = 0.0752 m (0.0810 m with 0.03 m GNSS); fixed corresponding points recover the applied pose. Reassigned nearest-neighbour matches can settle at a local minimum and identical clouds stop at iteration 0 with zero RMSE. Static figures cover the spec's four concepts (time of flight and returns, scanner architectures, georeferencing frames, LAS classes with DSM/DTM/CHM) plus the course-specific figures listed above.

## Misconceptions targeted

| Misconception | Corrected in |
| --- | --- |
| Range is \(c\Delta t\) (forgetting the round trip) | `pulsed-time-of-flight` question and assessment |
| A smaller timing step makes the instrument more accurate | `accuracy-precision-resolution` |
| Point density and range resolution are the same thing | `accuracy-precision-resolution`, `airborne-footprint-and-density` |
| More returns per pulse means more pulses reach the ground | `multiple-and-full-waveform-returns` |
| Raw intensity is reflectance | `intensity-and-radiometric-calibration` |
| Lidar sees through trees | `from-echo-to-returns`, `forestry-and-archaeology` |
| The point is where the object is (no footprint or frame) | `what-lidar-measures`, `light-on-the-way` |
| Attitude errors matter less at higher altitude | `error-budgets-and-uncertainty` |
| LAS stores floating-point coordinates | `point-records-and-las` |
| ICP finds the global optimum | `when-icp-fails` |
| Low ICP residual proves a correct registration | `when-icp-fails` |
| Every elevation difference above zero is change | `change-detection-and-uncertainty` |
| Compression loses precision | `compression-and-cloud-formats` |
| Ellipsoid heights are elevations above sea level | `frames-and-rigid-transforms` |

## Assessment and capstone

Ten unit assessments, each three or four single-best-answer questions linked to lessons, with distractors drawn from the misconceptions above. Practice lessons carry worked examples and two or more transfer questions. Selected lessons carry a short `knowledgeCheck`.

**Capstone `wren-hollow-survey-review`.** The learner receives the Wren Hollow specification and evidence summary (density per tile, check-point residuals, swath overlap differences, ground-filter settings, ICP report for the wall scans, and two epochs of the lane cutting). They write a review that (1) checks QL compliance, (2) recomputes an error budget, (3) recommends ground-filter changes for the enclosure, (4) judges whether the wall registration is trustworthy, and (5) states which lane-cutting changes exceed the level of detection, with a reproducible PDAL or Open3D pipeline outline. Closed questions score the numeric checks. Self-review criteria cover reproducibility, units, assumptions and limits.

## Notation

| Symbol | Meaning | Unit |
| --- | --- | --- |
| \(c\) | Speed of light in vacuum, 299 792 458 | m/s |
| \(\Delta t\) | Round-trip time | s |
| \(R\) | Range (slant distance) | m |
| \(\tau\) | Pulse duration (full width at half maximum) | s |
| \(f_p\) | Pulse repetition frequency | Hz |
| \(f_m\) | Modulation frequency | Hz |
| \(\varphi\) | Measured phase difference | rad |
| \(B\), \(S\), \(f_b\) | FMCW bandwidth, chirp slope, beat frequency | Hz, Hz/s, Hz |
| \(\gamma\) | Full beam divergence | rad |
| \(D_f\) | Footprint diameter | m |
| \(H\) | Height above ground | m |
| \(\theta\) | Scan angle from nadir | rad or ° |
| \(\Theta\) | Full scan angle (field of view) | rad or ° |
| \(W\) | Swath width | m |
| \(v\) | Ground speed | m/s |
| \(f_s\) | Mirror scan frequency | Hz |
| \(\rho\) | Target reflectance | – |
| \(P_t\), \(P_r\) | Transmitted and received peak power | W |
| \(A_r\) | Receiver aperture area | m² |
| \(\alpha\) | Atmospheric extinction coefficient | 1/m |
| \(\eta\) | System optical efficiency | – |
| \(\sigma\) | Standard deviation | as quantity |
| \(n\) | Refractive index | – |
| \(\mathbf{R}\), \(\mathbf{t}\), \(\mathbf{T}\) | Rotation matrix, translation vector, 4×4 transform | –, m, – |
| \(\lambda_1 \ge \lambda_2 \ge \lambda_3\) | Covariance eigenvalues | m² |
| \(h\), \(H_o\), \(N\) | Ellipsoidal height, orthometric height, geoid height | m |

\(H\) is height above ground in scanning lessons. Orthometric height uses \(H_o\) to avoid a clash.

## Verification register

| Claim or value | Check | Status |
| --- | --- | --- |
| \(c\Delta t/2\); 1 ns ↔ 0.150 m | Arithmetic; `wehrLohr` | Verified, tested |
| \(R_\text{max}=c/(2f_p)\); 400 kHz → 374.7 m | Arithmetic | Verified, tested |
| Phase ambiguity \(c/(2f_m)\); 10 MHz → 14.99 m | `wehrLohr`; arithmetic | Verified, tested |
| FMCW \(f_b = 2RS/c\), resolution \(c/(2B)\) | Standard derivation; arithmetic | Verified, tested |
| Extended-target lidar equation \(P_r = P_t\rho\cos\alpha_i A_r\eta T^2/(\pi R^2)\) | `wagner` radar-equation form specialised to a Lambertian extended target; `baltsavias` | Verified by derivation, tested for \(1/R^2\) scaling |
| Swath, spacing and density for oscillating mirror | `baltsavias`; Wren Hollow numbers 873.5 m swath and 7.63 pulses/m² | Verified, tested |
| LBS 2025 rev. A Tables 1, 2, 4, 5, 6 values | `usgsLbs` tables page | Inspected |
| QL0 density with QL1 accuracy is classed QL1 | `usgsQl` | Search extract |
| ICESat-2 0.7 m along-track from 7 km/s ÷ 10 kHz | `icesat2` search extract; arithmetic | Verified |
| GEDI 1064 nm, ~25 m footprint, 242 Hz | `gedi` search extract; sources vary 22–30 m, taught as "about 25 m" | Verified with stated range |
| PDAL SMRF, CSF and outlier parameters | `pdalSmrf`, `pdalCsf`, `pdalOutlier` | Inspected |
| Open3D ICP objectives, voxel downsampling semantics, normal orientation ambiguity | `o3dIcp`, `o3dPc` | Inspected |
| SVD rigid fit with reflection guard | `arun`; reproduced in Node tests on known rotations | Verified, tested |
| RANSAC trial count 35 for \(p=0.99\), \(w=0.5\), \(s=3\) | Arithmetic | Verified, tested |
| LAS scale 0.01 → max error 0.005 m, RMS \(q/\sqrt{12}\) | `lasSpec`; arithmetic | Verified, tested |
| COPC is LAZ 1.4 with clustered octree | `copc` | Inspected |
| 3D Tiles geometric error and SSE in pixels | `tiles3d` | Inspected; perspective SSE formula derived in lesson and marked as viewer-dependent |
| Water refraction \(n \approx 1.33\) and bathymetric correction example 4.36 m | `guenther`; arithmetic | Verified, tested |
| LoD95 = 1.96√(σ₁²+σ₂²) | `wheaton` | Bibliographic; arithmetic tested |
| 1.96 factor for 95 % of a normal distribution | Standard statistics | Verified |
| 1550 nm is absorbed before the retina, permitting higher pulse energy within eye-safe classes | General laser-safety knowledge; only qualitative statement taught; `iec60825` title | Qualitative, no limits taught |

Values not traceable to an inspected source are presented as synthetic case inputs.

## Review record

| Date | Reviewer | Scope | Findings | Disposition |
| --- | --- | --- | --- | --- |
| 2026-12-09 | Claude Opus 5.5 (author self-check) | Plan, all lessons, models | Self-check only | Author self-check completed. |
| 2026-12-09 | Gemini, independent AI review | All registered lessons, figures, models and assessments | [Technical and instructional review](batch-15/reviews/lidar-and-sar.md) | Integration applied the findings. Human subject-matter approval is pending. |
| 2026-12-24 | Claude (implementation) | Visual rebuild and progression pass, all 43 lessons | 128 drawings and 20 labs. Every lesson opens with an everyday picture and terms are defined at first use. | Independent review pending. |

## Future candidates

- Integration of lidar with photogrammetry and orthorectification.
- Building and city model reconstruction.
- Learned point-cloud classification networks (after AI & ML).
- Keypoint descriptors and global registration in depth.
- Atmospheric and Doppler wind lidar.
- Full pose-graph optimisation mathematics (with Sensor Fusion).
- Planned Photonics and Instrumentation courses as further study for sources and detectors.

## Excluded topics

- Laser exposure limits and hazard distance calculations (title only; consult a laser safety officer and IEC 60825-1).
- Military target designation and weapon guidance.
- Spoofing, jamming and adversarial attacks against vehicle lidar.
