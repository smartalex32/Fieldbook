# Computational Geometry course plan

## Audience and scope

Batch 10, ID `computational-geometry`, Engineering mathematics and science. Start with a programmer who can read coordinate tuples, subtract vectors, use arrays, loops, tests and basic algebra. The course introduces projection, determinants, topological adjacency, spatial pruning and sampled fields in place. No other course or library installation is required. Algorithms & Data Structures is optional preparation for sorting, stacks, trees and graph traversal. The integration registry owns that one outgoing link from Geometry to Algorithms, with no reciprocal prerequisite. The two courses can be taken concurrently.

Use international English and SI metres in Cartesian examples. Synthetic examples concern parcel maps, indoor robots, CAD parts, terrain, rendering and scientific meshes. Use TypeScript (TS) to design result types, JavaScript (JS) to run small reference models, C++ to show geometric-kernel choices, and Python to show Shapely workflows. Assess reasoning from stated contracts, then require reproducible evidence in the capstone. Plan the full course without a pre-authoring approval stop. Budget 605 minutes, with 490 minutes of lessons, 5 minutes for each of eight unit reviews and 75 minutes for the capstone. Each orientation or bridge takes 4 minutes. Engineering lessons take 14–23 minutes.

The Radar calibration was the three concepts and two questions in each of `what-is-radar` and `how-an-echo-measures-distance`. The first defines detection, range and echo before following the signal stages. The second defines delay and round-trip timing before varying range from 30 to 80 km. The four calibration lessons have 3/2, 3/2, 4/4 and 3/3 concepts and worked questions, respectively. The pulse and in-phase/quadrature (I/Q) engineering lessons move through named quantities to interpretation and numeric practice. The pulse prompt compares pulse width with scatterer separation and then changes repetition frequency. I/Q uses paired samples to infer rotation and a frequency grid. Use Batch 9’s explicit unit readings, earlier recommended links, opening-to-review flow, and distinction between an inspected document and a candidate source.

## Preparation by stage

| Skill | First use | Preparation |
| --- | --- | --- |
| Parse coordinate tuples and distinguish position from displacement | `geometry-contracts` | Entry arrays and vector subtraction, refreshed in the reading |
| Dot product, direction scaling and normal | `projection-and-closest-points` | `parametric-and-implicit` |
| Signed determinant and affine weights | `area-volume-barycentrics` | Determinant introduced using a parallelogram before volume and barycentrics |
| Exact input, cancellation and finite range | `robust-orientation` | Explanation-only `numbers-and-decisions` |
| Closed segment membership, sign comparisons and ray parameter | `intersection-cases` | `parametric-and-implicit`, `robust-orientation` |
| Quadratic roots, discriminant and ray clipping | `intersection-cases` | Refreshed in `numbers-and-decisions` and applied in the 3D sphere exercise |
| Polygon edges, half-open crossing counts and validity | `polygon-containment` | `intersection-cases` |
| Sorting and stack invariant | `convex-hulls` | Refresh lexicographic order and stack operations before tracing the scan |
| Simple rings, convexity, and consistent winding | `ear-triangulation` | `polygon-containment`, `convex-hulls` |
| Squared distances and ties | `voronoi-cells` | `projection-and-closest-points`, `proximity-introduction` |
| Counterclockwise in-circle test and edge flips | `delaunay-triangulations` | `robust-orientation`, `voronoi-cells` |
| Hierarchical pruning, memory and candidate pairs | `spatial-indexes` | `query-introduction`, refresh recursion by tracing one branch |
| Interval projections, local axes and clearance | `collision-stages` | `projection-and-closest-points`, `spatial-indexes` |
| Indexed faces, directed edges, winding and manifold links | `half-edge-and-normals` | `mesh-introduction`, `area-volume-barycentrics` |
| Linear interpolation, local support and rational weights | `bezier-splines-and-nurbs` | `field-introduction`, `area-volume-barycentrics` |
| Sample signs, interpolation and topology ambiguity | `marching-squares-and-cubes` | `implicit-fields-and-distance` |
| Graph path and portal sequence | `robot-navigation` | `query-introduction`, `application-introduction`, and a two-portal trace before the clearance example |
| Coordinate reference system and grid units | `cad-gis-and-rays` | `geometry-contracts` and a 5 m projected-distance example in the GIS concept |
| Reproducible geometry and convergence evidence | `geometry-verification` | `application-introduction` and `mesh-generation-and-simplification` |

## Conventions and symbols

Use right-handed coordinates with positive y up in plan view. Ordered points A, B, C (m) define positive counterclockwise orientation in 2D. P is a query or evaluation point, O a ray origin, D a displacement-sized ray direction, t a dimensionless parameter, n a unit normal unless stated, r a radius in m. Use Δ for a signed 2D determinant in m², V for signed tetrahedral volume in m³, λ for dimensionless barycentric weights, d for distance in m, f for a general field with stated units, and φ for signed distance in m (negative inside). SVG conversion reverses screen y only.

Geometry classifications distinguish interior, boundary, exterior and invalid input. Closed contacts include boundary when the caller asks for intersection. Coordinate uncertainty and model clearance are distinct from exact topology. Use small integer coordinates bounded by |coordinate| ≤ 10⁹ for exact orientation and exact in-circle decisions with JS BigInt, with validation before conversion. Constructed points may be rational. The labs display their rounded coordinates separately from exact decisions. A near band is a separate distance-based report in metres. Never apply a blanket epsilon to determinant signs, area, distance and coordinates together.

## Sources and inspection status

Accessed 7 December 2026. Curriculum mapping uses the three independently inspected artefacts below. Both university schedules assign de Berg readings, so their overlapping portions are a coherence check rather than independent proof. Berkeley’s separate robustness, meshing and reconstruction teaching supplies additional curricular evidence.

- **DB** · Mark de Berg, Otfried Cheong, Marc van Kreveld and Mark Overmars, *Computational Geometry: Algorithms and Applications*, 3rd ed., Springer, 2008. Publisher chapter table, abstracts and page ranges inspected. Full paid chapter texts are supplementary. [Springer edition](https://link.springer.com/book/10.1007/978-3-540-77974-2)
- **MIT** · Seth Teller and Piotr Indyk, MIT 6.838J/4.214J *Geometric Computation*, Fall 2001. Official schedule and readings index inspected. MIT used the second edition, so lecture topics are mapped separately from third-edition pagination. [MIT schedule](https://groups.csail.mit.edu/graphics/classes/6.838/F01/handouts/schedule.html)
- **UCB** · Jonathan Richard Shewchuk, UC Berkeley CS 274 *Computational Geometry*, Spring 2019. Course description, lecture schedule and paper inventory inspected. [Berkeley syllabus](https://people.eecs.berkeley.edu/~jrs/274s19/)
- **Predicates** · Jonathan Richard Shewchuk, “Adaptive Precision Floating-Point Arithmetic and Fast Robust Geometric Predicates,” *Discrete & Computational Geometry* 18(3), pp. 305–363, 1997. Author’s exposition of orientation, in-circle and adaptive evaluation inspected. [Author’s predicates page](https://www.cs.cmu.edu/~quake/robust.html)
- **CGAL** · CGAL Project, version 6.0, inspected manual pages on [exact predicates and inexact constructions](https://doc.cgal.org/6.0/Kernel_23/classCGAL_1_1Exact__predicates__inexact__constructions__kernel.html), [triangulations](https://doc.cgal.org/6.0/Triangulation_2/index.html), [Boolean operations](https://doc.cgal.org/6.0/Boolean_set_operations_2/index.html), [Minkowski sums](https://doc.cgal.org/6.0/Minkowski_sum_2/index.html), [polygon mesh processing](https://doc.cgal.org/6.0/Polygon_mesh_processing/index.html), [mesh simplification](https://doc.cgal.org/6.0/Surface_mesh_simplification/index.html), [Poisson reconstruction](https://doc.cgal.org/6.0/Poisson_surface_reconstruction_3/index.html) and [3D mesh generation](https://doc.cgal.org/6.0/Mesh_3/index.html). The C++ example targets the documented 6.0 kernel. Later package reorganisations and release behaviour are candidates only.
- **GEOS and Shapely** · GEOS Project [Spatial Model and Robustness FAQ](https://libgeos.org/usage/faq/) and Sean Gillies and contributors, Shapely 2.1.2 [User Manual](https://shapely.readthedocs.io/en/2.1.2/manual.html), [contains](https://shapely.readthedocs.io/en/2.1.2/reference/shapely.contains.html), [covers](https://shapely.readthedocs.io/en/2.1.2/reference/shapely.covers.html), [simplify](https://shapely.readthedocs.io/en/2.1.2/reference/shapely.simplify.html) and [STRtree](https://shapely.readthedocs.io/en/2.1.2/strtree.html) inspected. Lesson claims use point containment, planar geometry and documented index interfaces. GEOS release internals, binary compatibility and variable installed dependency versions remain outside the examples.
- **Ericson** · Christer Ericson, *Real-Time Collision Detection*, Morgan Kaufmann, 2005. Author’s public section inventory, especially §§4.2–4.4, 5.1–5.5 and 7, inspected for bounds, closest points, separating axes, intersections and partition schemes. [Table of contents](https://realtimecollisiondetection.net/books/rtcd/toc/)
- **Clipping** · University of Cambridge, *Computer Graphics and Image Processing*, pp. 98–101. Public lecture slides describe a repeated single-edge polygon clipping step and its output contract. [Polygon clipping lectures](https://www.cl.cam.ac.uk/teaching/1998/CGraphIP/cgip.pdf#page=99)
- **PBRT** · Matt Pharr, Wenzel Jakob and Greg Humphreys, *Physically Based Rendering*, 4th ed., MIT Press, 2023. Sections [6.1](https://www.pbr-book.org/4ed/Shapes/Basic_Shape_Interface), [6.2](https://www.pbr-book.org/4ed/Shapes/Spheres), [6.5](https://www.pbr-book.org/4ed/Shapes/Triangle_Meshes), [7.3](https://www.pbr-book.org/4ed/Primitives_and_Intersection_Acceleration/Bounding_Volume_Hierarchies) inspected for primitive and ray traversal contracts.
- **CAD** · Nicholas M. Patrikalakis, Takashi Maekawa and Wonjoon Cho, *Shape Interrogation for Computer Aided Design and Manufacturing*, hyperbook edition, chapters 1 and 11, inspected contents for representations, splines and offsets. [MIT hyperbook](https://web.mit.edu/hyperbook/Patrikalakis-Maekawa-Cho/)
- **Contours** · scikit-image contributors, *scikit-image* 0.25.2, `find_contours` and `marching_cubes` documentation. Inspected the edge interpolation, ambiguity and spacing contracts. Lorensen and Cline’s 1987 paper, pp. 163–169, is a historical candidate for deeper reading. Its full ACM text was unavailable through the browser tool. [Versioned API](https://scikit-image.org/docs/0.25.x/api/skimage.measure.html)
- **Bilinear decision** · Gregory M. Nielson and Bernd Hamann, “The Asymptotic Decider: Resolving the Ambiguity in Marching Cubes,” IEEE Visualization 1991, pp. 83–91, §2. Primary reference for the bilinear face rule, with the course independently deriving the specific saddle fixture. [Paper](https://graphics.stanford.edu/courses/cs164-10-spring/Handouts/paper_p83-nielson.pdf#page=2)
- **CRS** · EPSG:32632, WGS 84 / UTM zone 32N, published coordinate-definition record inspected for units and axes. [Definition](https://epsg.io/32632)
- **Nav** · Recast Navigation contributors, *Recast Navigation*, project overview inspected for generation and query roles. No runtime or release claim. [Project documentation](https://recastnav.com/)

## Coverage map

| Topic | Reference | Lesson destination |
| --- | --- | --- |
| Primitive representation, vector projection and closest point | Ericson §§5.1–5.3, PBRT §6.2, CAD ch. 1 | `parametric-and-implicit`, `projection-and-closest-points` |
| 2D determinant, area, signed volume and barycentric interpolation | DB ch. 1, PBRT §6.5, UCB L11–12 | `area-volume-barycentrics`, `half-edge-and-normals` |
| Orientation, degeneracy, robust numerical predicates | DB ch. 1, MIT L8, UCB L17, Predicates, CGAL Kernel | `numbers-and-decisions`, `robust-orientation` |
| Segment intersection, sweep and overlay | DB ch. 2, MIT L2, UCB L2–3 | `intersection-cases`, `clip-and-overlay` |
| Polygon triangulation and monotone decomposition | DB ch. 3, MIT L4, UCB L4 | `ear-triangulation`. Art-gallery proof deferred |
| Linear, higher-dimensional and quadratic programming | DB ch. 4, MIT L3/L20, UCB L13–14/L27 | Half-planes in `clip-and-overlay`. LP algorithms, enclosing discs and quadratic programming deferred |
| Orthogonal range search, point location and windowing | DB ch. 5–6/10/16, MIT L5–6, UCB L8/L16 | `spatial-indexes`, `nearest-and-range-queries`, and single-polygon location in `polygon-containment`. General planar subdivision point location, trapezoidal history and simplex range search deferred |
| Voronoi cells and Delaunay triangulations | DB ch. 7/9, MIT L7/L10, UCB L5–7/L16 | `voronoi-cells`, `delaunay-triangulations`. Higher-order, segment and higher-dimensional constructions deferred |
| Arrangements and duality | DB ch. 8, MIT L9, UCB L9–10 | `clip-and-overlay`, `delaunay-triangulations`. Point-line duality, discrepancy and zone theorem deferred |
| Planar and higher-dimensional hulls, polytopes | DB ch. 1/11, MIT L1/L12, UCB L1/L11–12/L15 | Graham and monotone chain in `convex-hulls`. 3D supporting faces overview and deferred higher-dimensional construction and upper bound theorem |
| Binary space partitions and visibility data | DB ch. 12/15, MIT L14/L18, UCB L18–20/L22 | `spatial-indexes`, `robot-navigation`, `cad-gis-and-rays`. General visibility structures deferred |
| Robot motion planning and Minkowski sets | DB ch. 13, MIT L16, UCB L21, CGAL Minkowski | `offset-and-simplify`, `robot-navigation` |
| Quadtrees, octrees and non-uniform discretisation | DB ch. 14, MIT L17 | `spatial-indexes`, `mesh-generation-and-simplification` |
| Triangle generation and Delaunay refinement | UCB L23, CGAL Triangulation | `mesh-generation-and-simplification`. Refinement proofs are deferred |
| Tetrahedral generation and validation | UCB L24, CGAL Mesh_3 | `mesh-generation-and-simplification`, `geometry-verification`. Teach shape and conformity checks. Defer octree stuffing and full volume construction |
| Half-edge topology, normals, simplification and reconstruction | MIT L11/L19, UCB L25–26, CGAL Mesh | `half-edge-and-normals`, `mesh-generation-and-simplification`, `points-to-surfaces`. Medial axis, Reeb graphs and contour trees deferred |
| Smooth and implicit surfaces, contouring | MIT L13, CAD ch. 1, PBRT §6.2, Contours | `bezier-splines-and-nurbs`, `implicit-fields-and-distance`, `marching-squares-and-cubes` |
| Kinetic algorithms, closest pair, nearest and approximate search, embeddings | MIT L15/L21–22/L24–26, UCB L20 | Bound updates in `collision-stages`, nearest search and closest-pair contrast in `nearest-and-range-queries`. Kinetic certificates and high-dimensional approximate-nearest proofs, embeddings and reductions deferred |
| Iterative algorithms for geometric optimisation | MIT L23 | Deferred. The course traces local iterative geometric changes in `ear-triangulation` and `delaunay-triangulations`; general optimisation needs a separate treatment |
| AABB, OBB, SAT, broad and narrow phase | Ericson §§4/5/7, PBRT §§6.1/7.3 | `collision-stages` |
| k-d tree, R-tree, BVH and spatial hash | DB ch. 5/10, UCB L20, Ericson §7, Shapely STRtree, PBRT §7.3 | `spatial-indexes`, `nearest-and-range-queries` |
| GIS, CAD, ray traversal and scientific meshing | DB ch. 2/9/12/14, CGAL Mesh_3, GEOS, PBRT, CAD | `cad-gis-and-rays`, `geometry-verification` |

## Outline

Each row gives the stable ID, reading title and progression, earlier recommendations, media, study time and outcome. Each unit closes with a cumulative scored review. The capstone connects a route clearance decision to an independently reproducible query or mesh check.

| Group and unit | Lesson ID and sequence | Recommended first | Media | Minutes | Outcome |
| --- | --- | --- | --- | ---: | --- |
| Foundations · Representations | `geometry-contracts` · From coordinates to decisions. Orientation reading, shapes, questions and evidence | Entry skills | — | 4 | Describe what a geometric query receives and what it can report. |
| | `parametric-and-implicit` · Points made by a parameter or a rule. Segment, ray, plane, triangle, circle and sphere | `geometry-contracts` | Figure · parameter versus constraint | 15 | Choose a representation for a segment, ray, plane, triangle, circle or sphere. |
| | `projection-and-closest-points` · Drop a perpendicular and clamp it. Dot product, projection, nearest feature | `parametric-and-implicit` | Figure · clamped projection | 14 | Calculate a closest point to a segment and explain how the same test extends to a triangle. |
| | `area-volume-barycentrics` · Measure with signed turns. Determinant, signed volume, barycentrics | `projection-and-closest-points` | Figure · triangle area weights | 18 | Compute an orientation and use signed areas to interpolate inside a triangle. |
| Foundations · Reliable decisions | `decision-introduction` · Decisions on a boundary. Orientation reading, touch versus crossing versus separation | `area-volume-barycentrics` | — | 4 | Describe a boundary policy for an intersection or membership query. |
| | `numbers-and-decisions` · When stored coordinates lose a turn. Explanation bridge, representation and cancellation | `decision-introduction` | — | 4 | Distinguish loss in the input from cancellation during an arithmetic decision. |
| | `robust-orientation` · Compute an exact turn. Valid bounds, exact sign, near band, predicate versus construction | `decision-introduction`, `numbers-and-decisions` | Lab · predicate | 20 | Return a reliable turn sign and report near-boundary distance separately. |
| | `intersection-cases` · Classify intersecting primitives. Segment branches, parameter domains, ray–plane/triangle/sphere, circle tangency | `robust-orientation`, `parametric-and-implicit` | Lab · intersection | 23 | Distinguish proper crossing, contact, overlap and disjointness before constructing hit coordinates. |
| | `polygon-containment` · Decide inside, boundary or outside. Ring validity, half-open ray parity, holes, strict/closed policy | `intersection-cases` | Lab · containment | 18 | Use a half-open crossing count and explain strict and closed point policies. |
| Applied · Building with polygons | `polygon-introduction` · From noisy outlines to usable regions. Orientation reading, enclosure versus approximation | `polygon-containment` | — | 4 | Describe what a hull, triangulation and offset preserve or change. |
| | `convex-hulls` · Wrap a point set. Graham scan, monotone chain and degenerate hulls | `polygon-introduction`, `robust-orientation` | Lab · hull | 18 | Predict the hull of a small site set, including duplicates and collinear points. |
| | `ear-triangulation` · Triangulate without covering the notch. Ear test, invariants, monotone pieces and convex decomposition | `convex-hulls`, `polygon-containment` | Lab · ears | 20 | Recognise an admissible ear and validate a triangulation using topology and area. |
| | `clip-and-overlay` · Clip, split and recombine regions. Convex half-plane stages, arrangement, Boolean topology | `ear-triangulation`, `intersection-cases` | Figure · Boolean overlap | 20 | Design a clip or Boolean output contract that preserves the required dimensions. |
| | `offset-and-simplify` · Change clearance or detail. Minkowski sum, offsets and simplification checks | `clip-and-overlay`, `projection-and-closest-points` | Figure · configuration-space offset | 18 | Distinguish set translation, offsets and detail removal and verify their effects. |
| Applied · Proximity and triangulations | `proximity-introduction` · From which sensor to which triangle. Orientation reading | `ear-triangulation` | — | 4 | Explain how distance ties create boundaries between site territories. |
| | `voronoi-cells` · Partition by the closest site. Bisectors, ties and clipped windows | `proximity-introduction`, `projection-and-closest-points` | Lab · proximity | 16 | Derive one Voronoi boundary and predict ownership on either side. |
| | `delaunay-triangulations` · Connect sites across cell boundaries. Empty circles, incircle signs, ties, constrained meshes | `voronoi-cells`, `robust-orientation` | Lab · proximity | 21 | Determine whether a local diagonal is admissible and explain the effect of constraints. |
| Applied · Queries and collision | `query-introduction` · Reject an entire shelf of candidates. Orientation reading, bounds and pruning | `polygon-containment` | — | 4 | Explain what a bound can rule out and what must still be tested. |
| | `spatial-indexes` · Choose a spatial index. Cells, split planes, object bounds, and workload | `query-introduction` | Figure · partition and overlapping bounds | 19 | Select an index using dimension, update rate, clustering and primitive type. |
| | `nearest-and-range-queries` · Query without losing a result. Lower bounds, closed ranges, tie handling and brute reference | `spatial-indexes`, `voronoi-cells` | Lab · query | 17 | Prune with lower bounds and retain equidistant results. |
| | `collision-stages` · Screen possible collisions. AABB, OBB, SAT, discrete versus swept checks | `nearest-and-range-queries`, `projection-and-closest-points` | Lab · collision | 21 | Classify a convex box pair and distinguish discrete contact from swept contact. |
| Advanced · Meshes and samples | `mesh-introduction` · What a triangle list can tell you. Orientation reading, surfaces, volumes and adjacency | `delaunay-triangulations` | — | 4 | Distinguish geometric positions from the topology that connects them. |
| | `half-edge-and-normals` · Walk a surface and check its normals. Half-edges, twins, boundaries and winding | `mesh-introduction`, `area-volume-barycentrics` | Lab · mesh and figure · twin links | 19 | Trace a half-edge cycle and calculate an oriented face normal. |
| | `mesh-generation-and-simplification` · Resolve features and remove excess faces. Constraints, refinement, edge collapse, quality and convergence | `half-edge-and-normals`, `delaunay-triangulations` | Lab · mesh and figure · thin triangles and refinement | 22 | Generate a small conforming mesh and justify the checks used before coarsening it. |
| | `points-to-surfaces` · Reconstruct with uncertain samples. Normals, Poisson and feature validation | `half-edge-and-normals`, `nearest-and-range-queries` | Figure · sampling gap | 17 | Choose reconstruction checks for gaps, noise, density and normal orientation. |
| Advanced · Curves and fields | `field-introduction` · Trace a curve or locate a contour. Orientation reading, explicit and sampled representations | `parametric-and-implicit` | — | 4 | Explain why an editable curve and a sampled field suit different tasks. |
| | `bezier-splines-and-nurbs` · Shape a CAD curve. De Casteljau, knots, local influence, rational weights | `field-introduction`, `area-volume-barycentrics` | Figure · control polygon and curve | 20 | Predict how controls, knots and weights affect the shape of a parametric curve. |
| | `implicit-fields-and-distance` · Measure from a level set. Signed distance, field scaling, min/max and approximate distance | `bezier-splines-and-nurbs`, `projection-and-closest-points` | Lab · field | 16 | Read a geometric sign and identify when the field magnitude represents distance. |
| | `marching-squares-and-cubes` · Extract a boundary from samples. Interpolation, ambiguous cells, spacing, convergence | `implicit-fields-and-distance`, `half-edge-and-normals` | Lab · field and figure · ambiguity | 21 | Construct a cell-level contour and state what sampling can miss. |
| Advanced · Geometry in a system | `application-introduction` · What can a geometric result authorize? Orientation reading, contract and downstream decision | `collision-stages` | — | 4 | State the input contract, geometric output and evidence for one engineering decision. |
| | `robot-navigation` · Route a robot through free space. Footprint inflation, navmesh, portals and motion validation | `application-introduction`, `offset-and-simplify`, `collision-stages` | Figure · portals and route | 20 | Translate a finite-footprint path test into centre-space clearance and verify a route. |
| | `cad-gis-and-rays` · Select the right geometric pipeline. Native CAD, planar GIS and BVH ray traversal | `robot-navigation`, `bezier-splines-and-nurbs`, `clip-and-overlay` | — | 19 | Define the representation and confirmation checks for three common geometry pipelines. |
| | `geometry-verification` · Verify a terrain or scientific mesh. Domain oracle, interpolation, convergence, performance and recorded decisions | `cad-gis-and-rays`, `mesh-generation-and-simplification`, `marching-squares-and-cubes` | — | 22 | Check a mesh against an analytical case and design an independent convergence test. |

### Cumulative checks

| Unit | Assessed skill |
| --- | --- |
| Representations | Select the line domain, clamp closest points and read signed area |
| Reliable decisions | Combine an exact side and near band, classify overlap and apply hole-boundary policy |
| Polygons | Choose extreme sites, count ears, distinguish regularised intersection and compute forbidden configuration space |
| Proximity | Read a bisector, resolve a cocircular tie and preserve a required constraint |
| Queries | Select an index, preserve nearest ties and read a separating axis |
| Meshes | Diagnose winding, count shared vertices in a grid and choose independent evidence for a reconstructed gap |
| Fields | Interpret endpoint controls, field scaling and shared-face topology |
| Applications | Compute portal width, prune a ray bound and select an analytic terrain oracle |

Fieldbook requires every unit-review item correct to enable its continuation. The four capstone questions measure the reported geometric decisions. The project uses closed inflated obstacles, a strict no-contact acceptance rule, independent direct or analytical checks and replayable endpoints. A 1.30 m portal fails at exact contact and a 1.50 m portal admits 0.20 m centre width. The capstone score measures the closed questions and the four project criteria check evidence.

Formative scored checks in `robust-orientation`, `convex-hulls` and `collision-stages` test near-vs-exact classification, duplicate points and candidate refinement.

## Labs and independent reference cases

All labs are course-local, pure model plus lazy JSX with native labelled controls, accessible diagrams and text readouts. Reset returns to a representative default. Use metre-labelled Cartesian axes, semantic theme tokens and redundant shape, line style or label cues.

| Lab | Controls and limit | Independent reference |
| --- | --- | --- |
| `predicate` | Signed offset step around a perturbed long baseline and near-band width. Compare binary64 and BigInt on represented integer coordinates, plus distance display | At offset 0 the exact determinant is −1 m² for vectors (10⁹, 10⁹−1) and (10⁹−1, 10⁹−2). Products round to the same Number. A 1 nm band still reports near at signed distance approximately −0.707 nm |
| `intersection` | Horizontal endpoint position and preset to expose a crossing, endpoint touch, collinear overlap, separated or point segment | Horizontal (−3,0)–(3,0) crossed by (0,−2)–(0,2) at the origin. Boundary-only contact and positive-length overlap have different kinds |
| `containment` | Point x/y and choose L-shaped outline, holed parcel or invalid bow tie | In a square hole the centre is outside and the hole’s edge is boundary. Vertex-height rays count half-open edges |
| `hull` | Move an interior site and switch between a normal set, duplicate site and collinear set. Monotone chain removes collinear edge interior points | Rectangle corners enclose interior and duplicate points. All collinear points yield the two extremes |
| `ears` | Step through deterministic ear removal, choose concave ring, opposite winding or invalid ring. Simple single integer ring without holes or collinear consecutive vertices | An n-vertex L-shaped ring yields n−2 positive triangles with total signed area equal to the ring after winding normalisation |
| `proximity` | Move one of four integer sites through a cocircular square, show cells/edges/both. Cells are clipped approximate constructions and exact small-site empty-circle tests report both admissible choices at a tie | Square has four possible empty-circle triples and two legal diagonal choices. Report only one coherent deterministic triangulation |
| `query` | Move a query point and tune closed range or choose nearest mode on a fixed point set. k-d tree uses inclusive equality pruning and stable tie IDs | Symmetric locations create a two-way nearest tie. Compare every bounded query against a direct scan |
| `collision` | Move a pair of rectangles through overlap, touch and separation with a switchable axis-aligned or rationally rotated box. Display bounding-box candidates and separating projection | Aligned unit-half-width boxes touch at a two-metre centre separation. The rotated 1.00 m short-axis offset retains overlapping AABBs with a 0.50 m separating gap |
| `mesh` | Inspect winding and incidence, or generate a terrain tile by changing subdivisions and cell diagonals | Two unit-square triangles have four boundary edges, one opposite-direction shared edge and equal +z normals. A 2×2 tile grid has 9 vertices, 8 triangles and 4 m² of projected area |
| `field` | Adjust sample spacing and level in a circle field or inspect a saddle. Interpolate edges, expose ambiguous connectivity, compare against analytic contour | A unit-radius circle has zero field at (1,0). For checkerboard signs, a bilinear determinant picks connectivity. Bottom row (2, −1) and top row (−6, 3) tie at (2/3, 1/4) m, with four branches meeting there |

## Misconception and verification register

| Risk | Rule taught and verification |
| --- | --- |
| A tiny determinant is zero or an exact sign measures physical accuracy | Test −1 cancellation, exact collinearity, determinant sign permutation, and a nonzero point that also lies within a near band. Reject fractional, nonfinite and out-of-bound coordinates in integer models |
| Any segment intersection returns a single point | Test proper crossing, endpoint touch, reversed segments, overlap, disjoint collinear segments and zero-length segments |
| Strict containment includes the parcel boundary, or an invalid ring always produces a meaningful parity | Check hole interior, hole edge, vertex, exterior, self-crossing, duplicates and degenerate rings. Compare strict and closed behaviour with the Shapely point contract |
| Hull and triangulation preserve the same area | Compare the hull area against a concave ring and the triangle area sum against the ring. Check duplicate elimination, winding and deterministic output |
| Constraints, cocircularity or clipped Voronoi boundaries imply extra Delaunay edges | Test open circumdisks, site tie and clip extents separately. Bounds affect the diagram display only |
| Broad-phase overlap proves collision, or a nearest tie may be pruned | Check candidate false positives, closed endpoint equality and independent exhaustive nearest/range comparisons |
| Vertex normals fix winding, or surface triangles discretise a volume | Check opposing shared edges, reversed normals, non-manifold incidence and tetrahedral volume on a reference simplex |
| Any implicit field is a distance, or a finer grid always preserves topology | Compare the analytic circle distance and a scaled field. Check ambiguous-cell connectivity, true saddle ties, crossing interpolation and model resolution |
| CRS, meshing and geometry choices are hidden implementation details | Capstone records units, uncertainty/clearance, boundary policy, invariants, scale check, independent oracle and replay commands |

## Deferred depth and exclusions

Defer full sweepline and arrangement engines, art-gallery and visibility proofs, high-dimensional hull/range structures and optimisation, specialised Voronoi variants, medial-axis and contour-tree algorithms, kinetic data structures and high-dimensional ANN guarantees. Defer general Boolean kernels, general constrained Delaunay implementation, exact construction engines, continuous 3D collision, watertight cube-case tables, robust nonsimple repair and production meshing or reconstruction solvers. Each has a prerequisite or implementation burden beyond the topic’s taught contract. No safety-driven exclusions are required for the civilian scope.

## Validation and review ownership

The implementation worktree owns lesson models, explanations and focused tests. The integration lead owns registration, roadmap, shared app files and integrated browser evidence. Independent plan review at `58776b9` prompted the quadratic bridge, portal and CRS traces, topic inventory corrections, explicit cumulative checks and four numerical witnesses. The Batch 10 research brief at `73276d1` corroborated determinant sign reversal and the y-up convention. Small figure labels use text tokens. Integrated implementation review and human subject-matter approval are pending.


### Author validation

- **Maintainability review.** Indexed the standalone manifest, compared all 33 lesson IDs with the plan, validated earlier prerequisites and review links, parsed lesson and reference equations with KaTeX, and built the lazy JSX, sources and figures with a temporary registration. All submitted files are course-owned.
- **Desktop acceptance.** Chromium at 1,280 px, light and dark. Opened all 33 lesson routes, checked visibility of every planned figure and lab, and exercised 13 lab routes with keyboard extrema, select alternatives and reset.
- **Mobile acceptance.** Chromium at 320 px in both themes and Pixel 7 touch emulation. Opened all lesson and media routes at 320 px, and verified phone-level course start, saved completion after reload, all eight unit-opening links, touch slider/reset, unit continuation, capstone score, reference sheet and a disclosure on the Sources page.
- **Adversarial UI testing.** Exercised every lab route at 320 and 1,280 px in both themes with 200% root text size. Checked slider endpoints, preset changes, accessible control names and no horizontal overflow, invalid telemetry or page errors. Pure-model tests additionally cover invalid and sparse inputs, exact touch and tie policies, 324 independent nearest/range query scenarios, both mesh diagonal patterns and an off-centre bilinear saddle.
