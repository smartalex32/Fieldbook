# Coordinate Systems & Transformations course plan

## Audience and scope

STEM professionals, including software engineers, who need to interpret spatial measurements from civil sensors, surveys and simulations. Entry preparation is basic vectors and matrices, trigonometry, mean and variance, and programming literacy for the implementation examples. Foundations establishes position and direction conventions. Applied covers attitudes and local and global Earth frames. Advanced puts time, geometry, uncertainty and diagnostics into a synthetic municipal water and weather monitoring station.

The default audience and introductory scope from the course brief apply, with the requested engineering extensions in Earth frames and measurement uncertainty. No sources were supplied. Use SI units and international English. The plan-only checkpoint is off. All measurements, timelines, configurations and capstone acceptance fixtures are synthetic. The 261-minute estimate includes 215 minutes across lessons and practice, plus 46 minutes for unit checks and the capstone.

### Batch 3 prerequisite agreements

The overview is standalone. These published route targets are for the integration lead to register.

| Existing course and lesson | Transfer into this course |
| --- | --- |
| Math · [Vectors and projections](#course/applied-engineering-mathematics/vectors-and-projections) and [Matrix models](#course/applied-engineering-mathematics/matrix-models) | Refresh components, dot and cross products, matrix multiplication and matrix inversion. This course names frame direction and uses orthogonal and affine maps. |
| Radar · [Architecture and viewing geometry](#course/radar/architecture-viewing-geometry) | Transfer line of sight, bearing and sensor range. This course specifies horizontal versus slant range and translates viewing coordinates into local geometry. |
| EO/IR · [Calibrated imagery](#course/electro-optical-infrared-engineering/calibrated-imagery) | Transfer image calibration. This course follows a calibrated ray through a pose chain and distinguishes a direction from a located point. |
| Sensor Fusion · [Frames and transforms](#course/sensor-fusion-state-estimation/frames-and-transforms) and [Covariance and ellipses](#course/sensor-fusion-state-estimation/covariance-and-ellipses) | Refresh the shared observation contract and covariance representation. This course owns rigid composition, nonlinear coordinate Jacobians and the uncertainty introduced by pose. |
| M&S · [Conceptual models](#course/modeling-simulation/conceptual-models) and [Continuous-time models](#course/modeling-simulation/continuous-time) | Transfer explicit physical assumptions, time and independently checkable limiting cases to the Earth and sensor labs. |

## Sources

Checked 3 December 2026. The independent coverage spines are OpenStax's published Calculus Volume 3 chapter outline and Northwestern's *Modern Robotics* textbook chapter outline. OpenStax Volume 2 supplies the polar prerequisite. Primary geodetic, time, uncertainty and library references cover application details.

- Gilbert Strang and Edwin Herman, *Calculus Volume 3*, OpenStax, 2016, [ch. 2, Vectors in Space](https://openstax.org/books/calculus-volume-3/pages/2-introduction) and [§2.7, Cylindrical and Spherical Coordinates](https://openstax.org/books/calculus-volume-3/pages/2-7-cylindrical-and-spherical-coordinates). The latter uses an angle down from +z. The course teaches elevation instead and gives the conversion.
- Gilbert Strang and Edwin Herman, *Calculus Volume 2*, OpenStax, 2016, [§7.3, Polar Coordinates](https://openstax.org/books/calculus-volume-2/pages/7-3-polar-coordinates). Polar and rectangular conversions.
- Kevin M. Lynch and Frank C. Park, *Modern Robotics: Mechanics, Planning, and Control*, Cambridge University Press, 2017, [ch. 3, Rigid-Body Motions](https://modernrobotics.northwestern.edu/nu-gm-book-resource/). Rotation matrices, interpretation and homogeneous transforms, exponential coordinates and adjacent topics.
- SciPy documentation, [Rotation.from_euler](https://docs.scipy.org/doc/scipy/reference/generated/scipy.spatial.transform.Rotation.from_euler.html), [Rotation.as_euler](https://docs.scipy.org/doc/scipy/reference/generated/scipy.spatial.transform.Rotation.as_euler.html), [Rotation.from_quat](https://docs.scipy.org/doc/scipy/reference/generated/scipy.spatial.transform.Rotation.from_quat.html) and [Slerp](https://docs.scipy.org/doc/scipy/reference/generated/scipy.spatial.transform.Slerp.html). Verified upper-case intrinsic versus lower-case extrinsic axes, degrees flag, gimbal-lock extraction behaviour, scalar-last default and shortest-path interpolation.
- National Geospatial-Intelligence Agency, [World Geodetic System 1984, Coordinate System and Defining Parameters](https://earth-info.nga.mil/?action=wgs84&dir=wgs84). Verified 6 378 137 m semi-major axis, 298.257223563 inverse flattening and 7.292115 × 10⁻⁵ rad/s nominal mean spin. The course labels the ellipsoid separately from a physical realisation and does not require a specific current realisation.
- Charles Karney, GeographicLib, [Geocentric class reference, Forward and Reverse](https://geographiclib.sourceforge.io/2009-03/classGeographicLib_1_1Geocentric.html). Forward and inverse geodetic and geocentric interfaces and their units.
- NOAA National Geodetic Survey, [Converting GPS Height into NAVD88 Elevation, Height Relationships](https://geodesy.noaa.gov/PUBS_LIB/gislis96.html). Ellipsoidal versus orthometric heights and vertical references.
- PROJ contributors, [Geocentric to topocentric conversion, operation and parameters](https://proj.org/en/stable/operations/conversions/topocentric.html). ECEF-to-ENU axes, anchor and geographic-to-geocentric input conversion.
- Gérard Petit and Brian Luzum, eds., *IERS Conventions (2010)*, IERS Technical Note 36, [ch. 5, pp. 43–71](https://iers-conventions.obspm.fr/content/tn36.pdf#page=43). Terrestrial and celestial transformations, UT1 and Earth orientation.
- NASA/JPL Navigation and Ancillary Information Facility, [SPICE Frames Required Reading, Frame Transformation Functions](https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/req/frames.html). Named frame, epoch and distinct position and state transformations.
- ROS Infrastructure, [REP 103, Standard Units of Measure and Coordinate Conventions](https://github.com/ros-infrastructure/rep/blob/master/rep-0103.rst), axis orientation, rotation representation and covariance sections. Verified body, optical, ENU and NED conventions.
- Joint Committee for Guides in Metrology, [JCGM 100:2008(E), Guide to the Expression of Uncertainty in Measurement](https://doi.org/10.59161/JCGM100-2008E), §§5.1–5.2. First-order law of propagation for uncorrelated and correlated inputs.
- Ecma International Technical Committee 39, [ECMAScript Language Specification, Math.fround](https://tc39.es/ecma262/multipage/numbers-and-dates.html#sec-math.fround). Float32 rounding and the reproducible global-coordinate cancellation exercise.

## Coverage map

| Topic | Reference | Destination |
| --- | --- | --- |
| Planar vectors and vectors in space | OpenStax 3 §§2.1–2.2 | `coordinates-and-frames`, `basis-and-rotation`. General vector algebra remains in Math. |
| Dot and cross products | OpenStax 3 §§2.3–2.4 | `basis-and-rotation`, `axis-angle` |
| Lines and planes | OpenStax 3 §2.5 | `sensor-body-world-chains`, direction and surface intersection concept. Detailed line and plane equations deferred. |
| Quadric surfaces | OpenStax 3 §2.6 | `geodetic-and-ecef`, ellipsoid. General classification and cross-sections deferred. |
| Cylindrical and spherical conversion | OpenStax 3 §2.7 | `cylindrical-and-spherical` |
| Polar points, conversions, curves and symmetry | OpenStax 2 §7.3 | `cartesian-and-polar` covers point conversion. Polar curve families and symmetry deferred. |
| Rotation matrices and representation roles | Modern Robotics §3.2.1 | `basis-and-rotation`, `euler-order-and-gimbal-lock` |
| Angular velocities | Modern Robotics §3.2.2 | `earth-rotation-and-epochs` introduces moving-frame velocity. General angular-velocity Jacobians deferred. |
| Exponential coordinates of rotation | Modern Robotics §3.2.3 | `axis-angle`, Rodrigues and rotation vector. Lie-algebra formalism deferred. |
| Homogeneous transformation matrices | Modern Robotics §3.3.1 | `homogeneous-transforms`, `sensor-body-world-chains` |
| Twists, exponential coordinates of rigid motion and wrenches | Modern Robotics §§3.3.2–3.4 | Deferred to robotics and rigid-body mechanics. |
| Euler order, gimbal lock, quaternion double cover and interpolation | SciPy rotation API, Modern Robotics ch. 3 supplementary rotation representations | `euler-order-and-gimbal-lock`, `quaternions-and-slerp` |
| Ellipsoid, geodetic latitude, datums, epochs, vertical references | NGA, GeographicLib, NOAA | `geodetic-and-ecef`, `earth-rotation-and-epochs` |
| Terrestrial and celestial frames, local anchor, ENU/NED | IERS ch. 5, SPICE, PROJ, REP 103 | `enu-and-ned`, `earth-rotation-and-epochs` |
| Sensor/body/world and optical conventions | Modern Robotics, REP 103, SciPy | `sensor-body-world-chains` |
| Affine and first-order nonlinear covariance and correlations | JCGM §§5.1–5.2, REP 103 | `covariance-through-transforms`, `water-weather-station-capstone` |
| Precision, fixture checks, epoch and convention errors | ECMAScript, IERS, REP 103 | `precision-and-diagnostics`, `water-weather-station-capstone` |

## Outline

| Group and unit | Lesson ID and focus | Earlier preparation | Media |
| --- | --- | --- | --- |
| Foundations · Represent the same position | `coordinates-and-frames` · Identify frame, point and displacement | Entry preparation | Two origins figure |
| Foundations · Represent the same position | `cartesian-and-polar` · Convert a planar observation | coordinates-and-frames | Planar lab |
| Foundations · Represent the same position | `cylindrical-and-spherical` · Project a line of sight | cartesian-and-polar | Spatial lab |
| Foundations · Map between frames | `basis-and-rotation` · Build and interpret a basis matrix | coordinates-and-frames, cartesian-and-polar | Turned basis figure |
| Foundations · Map between frames | `homogeneous-transforms` · Compose and invert position and direction maps | basis-and-rotation | Transform path figure |
| Applied · Describe an attitude | `euler-order-and-gimbal-lock` · Test axis sequence and singularities | homogeneous-transforms | Rotation sequences lab |
| Applied · Describe an attitude | `axis-angle` · Apply Rodrigues to a physical hinge | basis-and-rotation, euler-order-and-gimbal-lock | Parallel and perpendicular rotation figure |
| Applied · Describe an attitude | `quaternions-and-slerp` · Interpolate shortest attitude path | axis-angle, euler-order-and-gimbal-lock | Interpolation lab |
| Applied · Connect local and Earth frames | `geodetic-and-ecef` · Convert geodetic input to ECEF | cylindrical-and-spherical, homogeneous-transforms | Ellipsoid normal figure and Earth lab |
| Applied · Connect local and Earth frames | `enu-and-ned` · Anchor and orient a local map | geodetic-and-ecef, basis-and-rotation | Earth lab |
| Applied · Connect local and Earth frames | `earth-rotation-and-epochs` · Identify frame and clock inputs | enu-and-ned, euler-order-and-gimbal-lock | Earth lab, starts at 1 h |
| Advanced · Map civil sensor measurements | `sensor-body-world-chains` · Combine static and time-stamped paths | homogeneous-transforms, quaternions-and-slerp, enu-and-ned | Station chain lab |
| Advanced · Quantify and diagnose transform error | `covariance-through-transforms` · Carry uncertainty and pose terms | sensor-body-world-chains, cartesian-and-polar | Uncertainty lab |
| Advanced · Quantify and diagnose transform error | `precision-and-diagnostics` · Reproduce and isolate a convention error | earth-rotation-and-epochs, sensor-body-world-chains, covariance-through-transforms | Worked JavaScript precision exercise |

Each unit has a cumulative check and each lesson has a distinct worked example, revealable practice and scored knowledge check. The capstone checks an analytical ENU–ECEF benchmark and a mounted sensor/covariance map, asks for independent directional probes and perturbs yaw with a known lever arm. The closed score and the project self-review use separate evidence.

## Labs

| Lab | Controls and expected observations | Lessons | Model assumptions |
| --- | --- | --- | --- |
| Plot a polar return | Radius and mathematical azimuth. 135° gives west and north components. Radius zero makes both reported angles undefined. | cartesian-and-polar | Fixed level station axes. |
| Explore the 3D return | Slant range, azimuth, elevation and view azimuth. Elevation 30° at 10 m rises 5 m. At 90° horizontal radius goes to zero, and changing the view never changes coordinates. | cylindrical-and-spherical | Orthographic drawing of an exact three-dimensional geometry model, with fixed view tilt. |
| Compare rotation sequences | Select ZYX, XYZ or ZXZ, set three angles and orbit the view. Compare intrinsic and extrinsic bases. At ZYX middle +90°, increasing first and third by equal amounts preserves the intrinsic basis. | euler-order-and-gimbal-lock | Active rigid rotations, unit basis probes and chronological input order. |
| Interpolate two orientations | Set endpoint yaws, elapsed fraction and endpoint quaternion sign. At +170° to −170° and halfway, the SLERP direction is near (−1, 0), the raw blend is 0°, and sign flip changes the quaternion display only at these non-tied orientations. | quaternions-and-slerp | Fixed +z axis, shortest quaternion path, no commanded winding. |
| Move between Earth frames | Latitude, longitude, ellipsoidal height, ECEF +Y probe and elapsed hours. At the equator and prime meridian, height adds to ECEF X and +Y is east. Elapsed time sweeps the inertial X–Y coordinates while the fixed Z stays constant. | geodetic-and-ecef, enu-and-ned, earth-rotation-and-epochs | WGS 84 ellipsoid only, nominal uniform spin and synthetic alignment at zero. No Earth orientation corrections or datum shifts. |
| Follow the station transform chain | Mount yaw, body yaw, body east offset, sensor x and view azimuth. Defaults yield world (10, 8, 3) m. Changing body yaw moves sensor origin and return. The inverse returns the original point. | sensor-body-world-chains | Rigid yaw-only edges with fixed mount offset. |
| Rotate the uncertainty ellipse | Known yaw and two sensor standard deviations. At 45° with 2 m and 1 m the cross-covariance is +1.5 m². Equal standard deviations leave the covariance unchanged as yaw changes. | covariance-through-transforms | Independent sensor errors, deterministic yaw and centred horizontal contours on shared scales. |

## Notation and conventions

Position and displacement columns use metres. Subscripts mark the expressed-in frame, and arrows on maps point towards the destination. R(A ← B) and T(A ← B) map B into A. The rotation R is dimensionless. T is its homogeneous extension with translation t in destination metres and homogeneous weight 1 for a point or 0 for a displacement or direction. Positive rotations follow the right hand. The lab clock uses elapsed seconds internally. Observation timestamp, coordinate epoch and frame alignment epoch have distinct purposes.

Use r for horizontal radius, ρ for slant range, θ for mathematical azimuth, ε for elevation and β for compass bearing. Trig inputs are in radians, with degrees labelled at inputs and in worked numbers. ψ, ϑ and φ (varphi in equations) denote intrinsic ZYX yaw, pitch and roll. û and α are the unit axis and axis-angle turn. The scalar-first Hamilton quaternion is q = (w, vector part). u is interpolation fraction and Ω is quaternion-space angle.

For the ellipsoid, a and b are the axes, f is flattening, e² is squared eccentricity and N is prime-vertical radius. In geodesy, φ (phi in equations) is latitude, λ east-positive longitude and h ellipsoidal height. H is orthometric height and N with subscript g is geoid separation. The anchor p₀ is in metres and ω is nominal spin in rad/s. P is covariance in paired component units, J is a Jacobian, and σ is standard deviation in its component units.

## Future candidates

- Full Earth orientation, leap-second table operations, precision terrestrial realisation transformations, geoid grids and surveys over moving reference frames need maintained standards, geodetic data and a dedicated error budget.
- Geodesic distances, projections and other GIS workflows belong in the geospatial course. Detailed reverse-conversion algorithms and local frames along paths can follow as electives.
- Full twists, adjoint transforms, SE(3) interpolation and Lie-group uncertainty need rigid-body calculus, especially when averaging poses close to half-turns.
- Polar curve analysis and general conic, quadric and analytic line/plane exercises belong in applied mathematics. Precise optical intersection and depth estimation need a separate camera model and validation data.

## Excluded topics

- Weapons guidance and targeting
- Covert surveillance workflows

## Review record

- Author, 3 December 2026. Recalculated the benchmarks against analytical fixtures and executed the SciPy chain and Euler probes. The 136 Node tests, production build and existing 90 browser tests passed. Temporary in-memory registration compiled the new media and checked all course pages and lab reset behaviour at 320 and 1280 px in light and dark Chromium, plus catalog navigation, search, figure expansion, glossary, practice, scoring and completion. The browser run caught a multiline equation parsing error, which was corrected and covered by a Node regression test.
- Independent technical review pending. Check numerical fixtures, sign conventions, subject-matter limits, assessment keys and model assumptions.
- Independent instructional review pending. Check sequence, workload, terminology and practice-to-assessment transfer.
- Human subject-matter approval pending. Registry, cross-course links and integrated browser coverage are owned by the Batch 3 integration lead.

Independent technical AI review by Codex Sol on 3 December 2026 reproduced the course calculations and capstone. SciPy 1.18.1 and PROJ 9.8.1 matched 42 Euler and seven ECEF/ENU cases and independent quaternion, covariance and chain benchmarks. Integration clarified the optical axes and corrected the latitude diagram, NOAA citation, first knowledge-check choice and Sources coverage. Human subject-matter expert approval is pending.

Claude Sonnet independently reviewed all 14 lessons, checks, labs and the plan on 3 December 2026. Integration added a non-equatorial WGS 84 calculation, an unequal-angle audit fixture, a timed pose interpolation, Jacobian derivation and pose-error example, numerical transform composition and quaternion rotation, and first-use terms. The covariance lab continues to isolate rigid rotation and the worked example covers the nonlinear Jacobian.
