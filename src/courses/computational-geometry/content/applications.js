import { practice, reading } from './lessons.js';
import { refs } from './sources.js';

export const applications = [
  reading({
    id: 'application-introduction', title: 'What can a geometric result authorise?',
    summary: 'Connect a geometric decision to a route, manufacturing or analysis requirement.',
    outcome: 'State the input contract, geometric output and evidence for one engineering decision.',
    prerequisites: ['collision-stages'],
    intuition: 'A robot route looks clear on a map. Will the wheels fit?',
    mainFigure: 'door-fit', figureAfter: 'A decision is more than a picture',
    conceptFigures: { 'Keep a small known answer': 'door-check' },
    ideas: [
      ['A decision is more than a picture', 'A route plot may look clear. The robot still needs enough space for its footprint, a rule about contact, and a margin consistent with map and localisation uncertainty. A useful geometry result supplies numbers and cases that another person can reproduce.'],
      ['Preserve the important representation', 'A machinist may need a smooth curve and its trimmed face. A collision engine may use a triangle mesh. A parcel service needs closed rings and a suitable coordinate frame. A conversion should state which properties it preserves and how the rest were checked.'],
      ['Keep a small known answer', 'Prepare a reference scene with one possible case, one boundary case and one failing case. Inspect it independently of an index or a renderer. Then use more varied observations to determine whether the technique works in the intended domain.'],
    ],
    sources: [refs.motion, refs.geos, refs.mesh3],
  }),
  practice({
    id: 'robot-navigation', title: 'Route a robot through free space',
    intuition: 'A route along the middle of a corridor may fit a point but still be too narrow for a circular robot. Reserve the space its body and clearance margin need.',
    summary: 'Use obstacle inflation, a navigation mesh and portal checks to plan translation.',
    outcome: 'Translate a finite-footprint path test into centre-space clearance and verify a route.',
    minutes: 20, prerequisites: ['application-introduction', 'offset-and-simplify', 'collision-stages'],
    lab: 'doorway', labPrompt: 'Raise the margin from 0.10 m to 0.15 m, then to 0.20 m. When does the centre strip disappear?',
    mainFigure: 'robot-band', figureAfter: 'Inflate for the footprint and operating margin',
    conceptFigures: { 'A navigation mesh connects free-space cells': 'robot-navigation' },
    ideas: [
      ['Inflate for the footprint and operating margin', 'Grow each wall by the space you need on that side. Now you can plan a path for just the centre point. For a disk sliding across a flat floor, grow obstacles by the disk radius and any separately justified margin. The disk’s centre is the configuration, or state of its placement in this model. Its free space is the region where the centre avoids the grown obstacles. For a rectangular robot that rotates, angle is another state coordinate. One fixed inflated drawing can hide passages the robot could use at certain angles.'],
      ['A navigation mesh connects free-space cells', 'A **navigation mesh** splits the area a robot can travel into touching polygons. A **portal** is the shared opening between neighbouring polygons, their traversable edge. In the figure, search from the start cell to the middle cell through P1, then to the goal cell through P2. Record the ordered portal sequence [P1, P2], then test both widths before accepting a route. Here P2 is blocked. Remove that adjacency and rerun the graph search before smoothing a path. A visibility graph instead connects pairs of relevant points that have a clear line segment. Under a point-robot polygonal model it provides candidate shortest paths via obstacle vertices, with the boundary contact convention stated.'],
      ['Validate after planning', 'Check the output against the actual footprint, motion constraints, clearance band and same-frame map. A valid graph path is an intermediate result. A Recast-style workflow builds a navigation representation from source scene geometry before queries on it. Check thin passages and changes to the environment by testing known reachability cases and replaying the final route against geometry.'],
    ],
    example: ['Decide whether a corridor is usable', 'Parallel walls are 1.40 m apart. A disk robot has radius 0.55 m and the map and control allowances together are 0.10 m per side. Each side consumes 0.65 m, leaving 0.10 m of centre width. A centred route has 0.05 m of spare clearance to each inflated wall; the exact wall boundaries follow the chosen contact policy.'],
    exercises: [
      ['The same corridor narrows to 1.30 m at a portal. If contact with inflated walls is rejected, can a valid centre path pass through?', 'Both 0.65 m inflations meet at the only potential centre line. That line is boundary contact, so it is rejected under the specified policy.'],
      ['A graph route crosses a doorway but its smoothed path cuts a corner. What must be repeated?', 'Check the smoothed trajectory against expanded obstacles or the actual moving footprint, including segment interiors and relevant orientations. Graph adjacency alone gives no guarantee for that modified path.'],
    ],
    sources: [refs.motion, refs.visibility, refs.minkowski, refs.nav],
  }),
  practice({
    id: 'cad-gis-and-rays', title: 'Select the right geometric pipeline',
    intuition: 'In computer-aided design (CAD), a surface can change as a designer moves a handle. The same site can be editable surfaces, a map of parcels or a mesh a ray can hit. Choose the form based on the question you need to answer.',
    summary: 'Choose how to store shapes for design, mapping and ray tracing.',
    outcome: 'Define the representation and confirmation checks for three common geometry pipelines.',
    minutes: 19, prerequisites: ['robot-navigation', 'bezier-splines-and-nurbs', 'clip-and-overlay'],
    mainFigure: 'map-boundary', figureAfter: 'Test a point on the parcel boundary',
    conceptFigures: { 'Make the coordinate system explicit in GIS': 'map-units', 'Traverse using the current closest hit': 'ray-order' },
    ideas: [
      ['Keep editable geometry in design', 'A CAD boundary representation, often called a B-rep, stores faces on underlying surfaces with trim curves and adjacency. A tessellation approximates those trimmed faces for rendering or inspection. Choose an approximation bound and test seams and normals. A smoothly shaded mesh does not retain the original rational curve or surface definition.'],
      ['Make the coordinate system explicit in GIS', 'A geographic information system (GIS) mixes shapes with coordinate reference systems (CRSs). A CRS names a frame and how coordinates measure positions. For example, in World Geodetic System 1984 / Universal Transverse Mercator zone 32 North (EPSG:32632), pairs are easting and northing in metres. The projected difference between (500000, 5100000) and (500003, 5100004) is (3, 4) m, so their grid distance is 5 m. A pair in latitude and longitude gives angular differences and uses a different distance computation. For local distances and areas, transform inputs to a suitable projected or local Cartesian frame, inspect its units and distortion, then use planar operations. Shapely and the Geometry Engine, Open Source (GEOS) perform planar geometry on given coordinates. If survey uncertainty is significant, report it separately from calculated contact.'],
      ['Traverse using the current closest hit', 'Picture a ray travelling 1 m per step. A hit after three steps means you can ignore any group that starts five steps away. In a bounding volume hierarchy each box encloses a group of shapes. If the ray misses a box or reaches it only behind the starting point, skip the whole group. A slab is the space between two parallel sides of the box. This ray is between the left and right sides from 5 to 6.7 m. It runs parallel to the top and bottom, so just check that it starts between them. It does, so it enters at 5 m. For a slanted ray find the interval for each pair and keep the overlap. No overlap means a miss. Process promising nearer nodes and tighten the allowed far limit on a confirmed primitive hit. A bound entry is a candidate, so the primitive test still decides the hit and its parameter.'],
      ['Test a point on the parcel boundary', 'A point on a fence can belong to the closed parcel without being strictly inside it. Compare both rules on the same coordinates.', "Run this check with Shapely 2.1.2 after expressing the geometry in the same local metre frame.\n\n```python\nfrom shapely import Point, Polygon, contains, covers\n\nparcel = Polygon([(0, 0), (4, 0), (4, 3), (0, 3)])\npoint = Point(4, 1)\nassert parcel.area == 12\nassert not contains(parcel, point)\nassert covers(parcel, point)\n```"],
    ],
    example: ['A Python parcel boundary check', 'In a metre-based frame, construct a Shapely polygon for (0,0), (4,0), (4,3), (0,3) and a point at (4,1). The polygon’s area is 12 m². `contains` is false and `covers` is true for that point. Record the selected map projection and whether the consumer includes boundaries.'],
    exercises: [
      ['A ray enters bounding boxes at t = 2 and t = 8. A primitive in the first box has a hit at t = 5. What happens to the second box?', 'The earliest possible hit in the second box is at t = 8, beyond the known best t = 5. For a closest-hit query it can be skipped.'],
      ['A land-area input uses longitude and latitude degrees. What must the analyst do before interpreting a planar result as m²?', 'Choose a justified area computation, for example transform into a suitable equal-area projection with metre coordinates and check the domain and distortion assumptions. Raw planar degree coordinates do not produce m².'],
    ],
    sources: [refs.cad, refs.geos, refs.shapely, refs.contains, refs.covers, refs.crs, refs.bvh, refs.bounds],
  }),
  practice({
    id: 'geometry-verification', title: 'Verify a terrain or scientific mesh',
    intuition: 'Start with a sloping plane whose height is known everywhere. If the mesh gives the wrong height or faces the wrong way there, fix it before trusting an uneven terrain.',
    summary: 'Build a verification record for geometry, a numerical result and the decision it supports.',
    outcome: 'Check a mesh against an analytical case and design an independent convergence test.',
    minutes: 22, prerequisites: ['cad-gis-and-rays', 'mesh-generation-and-simplification', 'marching-squares-and-cubes'],
    mainFigure: 'plane-check', figureAfter: 'Check a simple domain first',
    conceptFigures: { 'A scientific volume mesh has extra obligations': 'cell-seams', 'Check the orientation of each cell': 'volume-check' },
    ideas: [
      ['Check a simple domain first', 'Start with a plane whose height you know everywhere. Use it to check units, winding and interpolation. Linear barycentric interpolation on a triangle reproduces any scalar field that is affine over that triangle. A terrain with uneven or missing samples needs a separate treatment of gaps, breaklines and extrapolation.'],
      ['A scientific volume mesh has extra obligations', 'A **conforming tetrahedral mesh** fills a region with cells that meet along matching faces, edges or corners. It also keeps specified material and boundary surfaces in their proper places. Check each shared boundary for extra corners.'],
      ['Check the orientation of each cell', 'Check positive signed tetrahedral volumes, boundary tags, bad elements and constraint retention. Then solve at multiple resolutions and compare the engineering quantity of interest. Agreement with a finer mesh tests sensitivity to discretisation within the same model. Physical validation also requires observations or justified reference evidence.'],
      ['Report separate geometry and performance evidence', 'Compare indexed query results with a brute-force run on a small fixture, including duplicates, exact contacts, ties and invalid data. Validate generated geometry with area or volume, incidence and deviation checks. Use representative data to report build/update time, query latency and memory in addition to correctness. Record coordinate frame, tolerance units, source revision, commands, input and expected results.'],
    ],
    example: ['An affine terrain and a measured convergence target', 'On the triangle (0,0), (4,0), (0,4) m let height in m be $z=2+x+0.5y$ with dimensionless slopes. Vertex heights are 2, 6 and 4 m. At (1,1) m, weights 1/2, 1/4 and 1/4 give 3.5 m, the analytical height. In a separate nonlinear solve, suppose a mean flux changes from 50 to 48 W/m² and the acceptance criterion uses the finer value as denominator. The change is $2/48≈4.17$%, which exceeds a 2% criterion.'],
    exercises: [
      ['Two terrain triangles share a diagonal whose endpoint values agree. What does that ensure for linear interpolation along the diagonal?', 'Every point on the edge uses the same endpoint values with the same affine weights, so the heights agree along it. Slopes normal to the edge can still differ between triangles.'],
      ['A tetrahedral mesh has the expected total volume and one negative signed element volume. Is the total sufficient for acceptance?', 'No. A negative element fails the chosen orientation contract. Overlap and gaps can also cancel in an aggregate, so check per-element orientation, connectivity and domain conformity.'],
    ],
    sources: [refs.delaunay, refs.triangles, refs.mesh3, refs.berkeley],
  }),
];
