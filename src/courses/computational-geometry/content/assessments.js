function assessment(id, title, items) {
  return {
    id, title,
    questions: items.map(([questionId, lessonId, prompt, choices, correct, explanation]) => ({
      id: questionId, lessonId, prompt, choices, correct, explanation,
    })),
  };
}

export const checkpoints = {
  predicate: assessment('turn-and-tolerance-check', 'Check a near turn', [
    ['near', 'robust-orientation', 'The exact determinant is negative and the query lies in the near band. Which result describes the turn?',
      ['Clockwise and near', 'Collinear and near', 'Counterclockwise and near'], 0, 'The sign gives orientation. The separate distance test says the point is near.'],
  ]),
  hull: assessment('hull-interior-check', 'Check a hull under duplicate inputs', [
    ['duplicate', 'convex-hulls', 'One interior sample in a strictly convex quadrilateral is duplicated. What happens to the hull?',
      ['It gains a vertex at the duplicated sample', 'It keeps the same four vertices', 'It drops the nearest boundary vertex'], 1, 'An interior sample is already enclosed. Repeating the same coordinate cannot change the convex hull.'],
  ]),
  collision: assessment('overlap-evidence-check', 'Check a broad-phase claim', [
    ['refine', 'collision-stages', 'Two rotated bounds have overlapping axis-aligned boxes. What is justified before testing the oriented boxes?',
      ['The narrower objects are touching', 'The narrower objects have positive separation', 'The pair should be tested for contact'], 2, 'An enclosing box overlap creates a candidate. A separating projection may still reject the oriented boxes.'],
  ]),
};

export const reviews = {
  representations: assessment('review-representations', 'Check representation and measurement', [
    ['domain', 'parametric-and-implicit', 'A hit on the supporting line occurs at parameter 1.4. Which domains include the hit?',
      ['The line and closed segment', 'The line and forward ray', 'The forward ray and closed segment'], 1, 'The line allows all real parameters and the ray allows nonnegative parameters. The segment ends at 1.'],
    ['clamp', 'projection-and-closest-points', 'The perpendicular from a query lands on the supporting line at t = −0.25. Where is the closest point on the closed segment?',
      ['At the perpendicular foot', 'At the endpoint with t = 1', 'At the endpoint with t = 0'], 2, 'Clamp the parameter to [0, 1]. The lower endpoint is closest.'],
    ['area', 'area-volume-barycentrics', 'Ordered triangle vertices give determinant −18 m². What are the turn and unsigned area?',
      ['Clockwise and 9 m²', 'Counterclockwise and 9 m²', 'Clockwise and 18 m²'], 0, 'The negative sign gives clockwise orientation. Half the magnitude gives the triangle area.'],
  ]),
  decisions: assessment('review-decisions', 'Check exact decisions and boundary policies', [
    ['near', 'robust-orientation', 'The exact turn is positive and the signed distance is +1 mm within a 2 mm near band. What should the service report?',
      ['Collinear, with 1 mm clearance', 'Counterclockwise and near', 'Clockwise and near'], 1, 'The exact sign classifies the side. The distance band adds independent information.'],
    ['overlap', 'intersection-cases', 'Collinear closed segments span [1, 5] m and [3, 7] m along x. What is their intersection?',
      ['The interval [1, 7] m', 'The single point at x = 3 m', 'The interval [3, 5] m'], 2, 'Take the larger lower bound and the smaller upper bound. The result has positive length.'],
    ['hole', 'polygon-containment', 'A valid query point lies on the edge of a hole. Which policy accepts it?',
      ['Closed membership only', 'Strict membership only', 'Both membership policies'], 0, 'The hole edge is part of the parcel boundary. Strict point membership requires interior.'],
  ]),
  polygons: assessment('review-polygons', 'Check polygon construction and editing', [
    ['extremes', 'convex-hulls', 'What should an extremes-only hull of five unique collinear points contain?',
      ['All five points in sorted order', 'Two opposite extreme points', 'One point at their centroid'], 1, 'The minimal convex set is the segment joining the extremes.'],
    ['count', 'ear-triangulation', 'How many triangles fill a simple nine-vertex polygon without holes or extra vertices?',
      ['Seven', 'Eight', 'Nine'], 0, 'Remove ears until one triangle remains. The triangle count is nine minus two.'],
    ['touch', 'clip-and-overlay', 'Two polygons share one edge and no area. What does regularised area intersection preserve?',
      ['The entire shared edge', 'Only the two edge endpoints', 'No output region'], 2, 'Regularisation retains the closure of the intersection’s interior. This intersection has no interior in the plane.'],
    ['offset', 'offset-and-simplify', 'What is the forbidden reference-point set for translating a nonsymmetric footprint K around an obstacle A?',
      ['The sum of A and K', 'The sum of A and reflected K', 'The intersection of A and K'], 1, 'Contact means reference-point position + footprint point = obstacle point, so reference-point position = obstacle point − footprint point.'],
  ]),
  proximity: assessment('review-proximity', 'Check sites, cells and Delaunay edges', [
    ['bisector', 'voronoi-cells', 'Sites at (−3, 2) and (1, 2) m have which bisector?',
      ['The line x = −1 m', 'The line y = 2 m', 'The line x = 2 m'], 0, 'The midpoint x-coordinate is −1 m. The sites lie on a horizontal line so the bisector is vertical.'],
    ['tie', 'delaunay-triangulations', 'For a convex cocircular quadrilateral, what diagonal result satisfies both the empty-circle rule and triangulation topology?',
      ['Both diagonals in the same mesh', 'Neither diagonal in the mesh', 'One diagonal selected by a tie rule'], 2, 'Either diagonal can be chosen. Two would cross and none would leave a quadrilateral.'],
    ['constraint', 'delaunay-triangulations', 'A required riverbank must appear as mesh edges. Which input expresses that requirement?',
      ['A finer visual clipping window', 'Explicit constrained segments', 'A stable tie order for site IDs'], 1, 'Constraints specify connectivity to retain. Sampling or ordering alone cannot assert the entire bank.'],
  ]),
  queries: assessment('review-queries', 'Check index bounds and collision', [
    ['structure', 'spatial-indexes', 'A fixed set of triangles will receive many ray queries. Which structure stores bounds around groups of primitives?',
      ['A regular spatial hash', 'A point-only k-d split tree', 'A primitive bounding volume hierarchy'], 2, 'A primitive BVH stores bounds around groups of triangles and skips groups a ray cannot reach.'],
    ['pruning', 'nearest-and-range-queries', 'A nearest search must return ties. A node’s lower bound equals the best distance. How should it proceed?',
      ['Search the node for possible ties', 'Prune the node because the best cannot improve', 'Return all its entries as tied results'], 0, 'Equality does not rule out a point matching the best distance. Test actual entries.'],
    ['axis', 'collision-stages', 'An AABB candidate pair has a separating axis in the convex narrow phase. What is the result?',
      ['Actual overlap remains certified', 'The two shapes are disjoint', 'Boundary contact is confirmed'], 1, 'A disjoint projection interval on any required separating axis proves disjointness.'],
  ]),
  meshes: assessment('review-meshes', 'Check mesh structure and reconstruction evidence', [
    ['winding', 'half-edge-and-normals', 'Two faces traverse their sole shared interior edge in the same direction. Which contract fails?',
      ['The consistent winding contract', 'The two-face incidence count', 'The shared-coordinate units contract'], 0, 'The number of incident faces can be correct while the directed edge agreement is wrong.'],
    ['grid', 'mesh-generation-and-simplification', 'A 2-by-2 cell grid uses shared vertex IDs and two triangles per cell. How many vertices and triangles are present?',
      ['Four vertices and eight triangles', 'Nine vertices and eight triangles', 'Sixteen vertices and four triangles'], 1, 'Three samples along each side give nine unique vertices. Four cells give eight triangles.'],
    ['gap', 'points-to-surfaces', 'An inferred surface fills a large unobserved gap. Which check gives direct evidence about the filled region?',
      ['Dense resampling of the inferred surface', 'A lower fit error on the original observed patch', 'Independent observations of the missing region'], 2, 'Independent coverage tests whether the inferred surface agrees with the part in the missing region.'],
  ]),
  fields: assessment('review-fields', 'Check curves and extracted contours', [
    ['control', 'bezier-splines-and-nurbs', 'Which quadratic Bézier controls must lie on the curve at the parameter endpoints?',
      ['Only the middle control', 'The first and last controls', 'All three controls'], 1, 'At parameter 0 and 1 the recursive interpolation selects the first and last controls, respectively.'],
    ['scale', 'implicit-fields-and-distance', 'A true signed distance field is multiplied by 3. What does the transformed field preserve?',
      ['Distance magnitude and sign', 'Distance magnitude and zero set', 'Sign and zero set'], 2, 'Positive scaling preserves signs and zeros but triples nonzero magnitudes.'],
    ['march', 'marching-squares-and-cubes', 'Why use the same ambiguous-face rule in neighbouring cubes?',
      ['To make their surface connectivity agree on the shared face', 'To remove all dependence on sample spacing', 'To make their face normals equal everywhere'], 0, 'The shared-face segment pairing needs to match or the resulting mesh can crack.'],
  ]),
  applications: assessment('review-applications', 'Check integrated geometry decisions', [
    ['clearance', 'robot-navigation', 'Walls are 1.5 m apart. The disk radius is 0.55 m and the allowance is 0.10 m per side. What centre width remains?',
      ['0.10 m', '0.20 m', '0.40 m'], 1, 'Both sides exclude 0.65 m each. Subtract 1.30 m from the corridor width.'],
    ['ray', 'cad-gis-and-rays', 'A confirmed nearest ray hit is at t = 4 and a candidate box first enters at t = 6. Can the box be pruned?',
      ['Yes, it cannot contain an earlier hit', 'No, the bound itself is a confirmed hit', 'No, all forward boxes must be visited'], 0, 'No primitive inside the conservative bound can occur before the ray enters it.'],
    ['reference', 'geometry-verification', 'Which fixture provides an analytical check of triangle terrain interpolation?',
      ['A shaded mesh with smooth normals', 'A higher-resolution view of the same mesh', 'A plane with a known height equation'], 2, 'A plane yields exact target heights under affine interpolation. The formula is independent of the displayed mesh.'],
  ]),
};

export const capstone = {
  ...assessment('geometry-capstone', 'Verify a survey robot’s route', [
    ['portal', 'robot-navigation', 'The narrow portal is 1.30 m wide. Radius plus allowance is 0.65 m on each side. With contact rejected, what is the outcome?',
      ['The narrow portal passes with zero nominal margin', 'The narrow portal fails because its only centre position touches', 'The narrow portal passes with 0.65 m margin'], 1, 'The inflated obstacles meet at a single centre position. It falls on both boundaries and is rejected.'],
    ['wide', 'offset-and-simplify', 'How much centre width remains at a 1.50 m portal under the same assumptions?',
      ['0.10 m', '0.15 m', '0.20 m'], 2, 'Subtract the two 0.65 m exclusions from 1.50 m.'],
    ['height', 'geometry-verification', 'For z = 2 + x + 0.5y with metre coordinates, what reference height should the test expect at (1,1) m?',
      ['3.5 m', '4.0 m', '4.5 m'], 0, 'Substitute the query point independently of any triangle representation.'],
    ['oracle', 'nearest-and-range-queries', 'Which result makes a useful independent check for an indexed parcel query?',
      ['A repeat of the same query on the same tree', 'A direct scan with reference boundary cases', 'A rendering of the candidate box hierarchy'], 1, 'Direct scans and known-answer cases can catch errors in traversal, bounds and tie handling.'],
  ]),
  description: 'The score checks four decisions. Use the project criteria to review your implementation and evidence.',
  task: [
    'Plan and verify a route through a synthetic indoor survey map. Test two straight, parallel-sided portals with clear widths of **1.30 m** and **1.50 m**. Use a translating disk of radius **0.55 m**, add **0.10 m** per wall, and reject contact with inflated walls. Use a local Cartesian metre frame and state whether each portal admits a centre path.',
    'For a replayable map, use lower wall rectangle [−1, 1] × [−1, 0] m and upper wall rectangle [−1, 1] × [w, w+1] m for each width w. Check the straight route through the portal between the two walls, from x = −2 m to x = 2 m. For an exact fixture, represent positions in integer centimetres. With w = 150 cm, test y = 75, 85 and 90 cm. Compare the minimum squared wall distance with 65² cm². Equality is contact and fails. With w = 130 cm, check y = 65 cm. Include a duplicate or invalid input case.',
    'Verify heights on the triangle (0,0), (4,0), (0,4) m with z = 2 + x + 0.5y in metres. Compare barycentric interpolation and the analytical elevation at (1,1) m, at one edge point and at one rejected extrapolation. Record vertex IDs, face winding and units. Include route clearance results, one drawing and test commands or worked arithmetic another engineer can replay.',
  ].join('\n\n'),
  criteria: [
    'State frame, units, shape model, boundary policy and clearance allowance. Distinguish an exact decision about represented geometry from survey uncertainty.',
    'Demonstrate an accepted path, an exact boundary contact, a blocked path and a decision for invalid or duplicate input.',
    'Use an analytical distance or exhaustive reference independently of any candidate index. Report the remaining centre width at both portals.',
    'Cross-check a terrain height, edge behaviour and orientation against the analytical plane. Record the geometry, method and commands or arithmetic used.',
  ],
};
