import { checkpoints } from './assessments.js';
import { practice, reading } from './lessons.js';
import { refs } from './sources.js';

export const queries = [
  reading({
    id: 'query-introduction', title: 'Reject an entire shelf of candidates',
    summary: 'Use bounds to skip geometry a query cannot reach.',
    outcome: 'Explain what a bound can rule out and what must still be tested.',
    prerequisites: ['polygon-containment'],
    intuition: 'Which shelves need checking for a missing tool?',
    mainFigure: 'shelf-window', figureAfter: 'Put a cheap test first',
    conceptFigures: { 'Keep a conservative envelope': 'loose-envelope' },
    ideas: [
      ['Put a cheap test first', 'A technician looking for a tool can ignore a shelf in another room. An index helps you skip whole groups at once. For each group it records an envelope, a simple shape around the objects. A search starts with the whole group and visits its smaller groups only when their envelopes allow a possible answer.'],
      ['Keep a conservative envelope', 'A conservative bound contains the geometry assigned to it. A region that misses the bound misses every object within it. A region that intersects the bound may still miss each object. The expensive test settles these candidates.'],
      ['Decide what work to count', 'A fixed map can afford an index build that many queries reuse. Moving objects may force updates before every query. Track build, update, traversal and exact-test work separately for the intended workload.'],
    ],
    sources: [refs.range, refs.bvh, refs.proximity],
  }),
  practice({
    id: 'spatial-indexes', title: 'Choose a spatial index',
    intuition: 'A map can put objects into grid squares or group them in boxes. Compare those choices by how often objects move and how much of the map each question needs.',
    summary: 'Compare regular subdivisions, splitting planes and overlapping object bounds.',
    outcome: 'Select an index using dimension, update rate, clustering and primitive type.',
    minutes: 19, prerequisites: ['query-introduction'],
    mainFigure: 'quadtree-split', figureAfter: 'Refine cells where a scene needs detail',
    conceptFigures: { 'Split the points one coordinate at a time': 'point-tree', 'Partition space or group objects': 'spatial-indexes' },
    ideas: [
      ['Refine cells where a scene needs detail', 'A grid divides the map into equal cells. Give each cell a list of the objects it contains. This list is a bucket. A spatial hash uses the cell coordinates to find the bucket, so you can skip storing empty cells. Check cell identity on lookup. Put a large object in every cell it covers and remove duplicate pairs before testing contact.\n\nA **quadtree** can split one busy square into four smaller ones and repeat. The final cells are leaves. Set a depth limit so coincident points cannot force endless splits. An **octree** uses cubes and eight children in three dimensions.'],
      ['Split the points one coordinate at a time', 'A k-dimensional tree (k-d tree) can store one point at the top, called the root. Split the remaining points by their x coordinates at the root. Build a smaller tree on either side, splitting next by y. Alternate the axes. In a search test the root first, then try the side nearer the query. Skip the other side only when you can rule it out.'],
      ['Partition space or group objects', 'A primitive is one basic shape, such as a triangle. A **bounding volume hierarchy** (BVH) wraps groups of primitives in boxes. A parent box encloses its children. If a ray misses the parent, skip the entire group. Two child boxes may overlap even when the groups share no objects.'],
      ['Place the cost where it fits', 'A point k-d tree makes axis-aligned pruning simple. A sparse grid hash can suit moving objects of similar scale, while a static BVH is often a good fit for triangle rays. Extensive overlap increases visits to R-tree or BVH nodes. Deep imbalance, a coarse grid, or a query covering most of the scene can make performance approach a scan. Measure candidate count and update cost on the actual scene.', 'Other indexes suit different inputs.\n\n| Index | What it splits or groups | Good for |\n| --- | --- | --- |\n| Binary space partition (BSP) | Space along a line or plane, cutting shapes if necessary | Slanted walls |\n| R-tree | Objects in boxes that may overlap | Changing parcel maps |\n| Sort-Tile-Recursive tree (STRtree) | Boxes packed together at build time | Fixed parcel maps |'],
    ],
    example: ['Two workloads for the same site', 'A parcel map stores static polygons with different sizes. A packed object-envelope index can screen window queries before polygon intersection. A fleet simulation updates similarly sized disks every time step. A hashed grid can limit rebuild cost, but needs a clear rule for objects that span cells.'],
    exercises: [
      ['A 3D point cloud has many duplicate coordinates. Why use a depth limit in an octree?', 'Identical points keep entering the same child. With only a capacity limit, splitting would never reduce that leaf’s count. A maximum depth or a coincidence bucket terminates the recursion.'],
      ['Two BVH child bounds overlap. Must the primitives be duplicated?', 'No. Each child encloses a different set of primitives. Their envelopes can overlap when the sets extend into the same spatial region, so traversal may need to visit both.'],
    ],
    sources: [refs.range, refs.windows, refs.bsp, refs.quadtree, refs.strtree, refs.bvh, refs.proximity],
  }),
  practice({
    id: 'nearest-and-range-queries', title: 'Query without losing a result',
    intuition: 'Two sensors can be the same distance from a query. A shortcut that discards an equally close group can miss a valid answer.',
    summary: 'Compute closed range and nearest queries against a deterministic point index.',
    outcome: 'Prune with lower bounds and retain equidistant results.',
    minutes: 17, prerequisites: ['spatial-indexes', 'voronoi-cells'],
    lab: 'query',
    labPrompt: 'Keep the query at (0, 0) m. Why can the search skip the box headed by S5? Switch from Nearest to Closed range. Shrink the half-width from 2 m to 1 m and count the remaining sensors.',
    mainFigure: 'equal-bound', figureAfter: 'Use lower bounds to visit fewer nodes',
    conceptFigures: { 'Range comparisons preserve closed boundaries': 'closed-window' },
    ideas: [
      ['Use lower bounds to visit fewer nodes', 'The nearest part of the box is as close as any point inside could possibly be. For a point query $P$ and an axis-aligned box, clamp each coordinate of $P$ to the box’s interval. The distance from the clamped point to $P$ is a lower bound for any object contained in the box. Use squared distances in m² to compare without square roots. In nearest search, visit promising nodes first and prune a node only when its lower bound is strictly greater than the best squared distance if ties are required.'],
      ['Range comparisons preserve closed boundaries', 'For a closed rectangular range, prune a subtree when its closed box and the query range are disjoint. Test the actual leaf points against the query even after passing the bound. A range query reports all records in the window. A nearest query reports those minimising a distance. Closest-pair queries minimise distance over pairs of data sites rather than from a supplied point.'],
      ['Read the return type of the index', 'In Shapely 2.1.2, `STRtree.query` first compares planar bounding boxes and can apply a documented geometry predicate to candidates. `query_nearest` can return all equidistant matches. Stable display ordering, feature IDs and the meaning of an empty result belong to the caller’s contract. Use a direct scan as an independent oracle for small input sets.'],
    ],
    example: ['A symmetric sensor pair', 'With sensors at (−2, 0) m and (2, 0) m and query (0, 0) m, the best squared distance is 4 m². If the second subtree’s distance bound is also 4 m², pruning on greater-or-equal could lose its tied sensor. The closed range [−2, 2] m × [−2, 2] m contains both points on its boundary.'],
    exercises: [
      ['What is the squared lower bound from (6, 2) m to a box spanning x = [0, 4] m and y = [0, 3] m?', 'Clamp to (4, 2) m. The x separation is 2 m and the y separation is zero, giving 4 m². A known best of 3 m² permits pruning that box.'],
      ['Your index reports a parcel’s bounding box overlaps a window. What must happen before reporting the parcel itself?', 'Test the parcel geometry against the window under the intended contact policy. The envelope can overlap where a concave parcel has a recess or a hole.'],
    ],
    sources: [refs.range, refs.location, refs.strtree, refs.berkeley],
  }),
  practice({
    id: 'collision-stages',
    intuition: 'Two crates whose covering boxes miss each other cannot collide. When the boxes overlap, inspect the actual shapes to decide whether the crates touch.',
    knowledgeCheck: checkpoints.collision, title: 'Screen possible collisions',
    summary: 'Apply a broad-phase bounds check and narrow-phase separating-axis test.',
    outcome: 'Classify a convex box pair and distinguish discrete contact from swept contact.',
    minutes: 21, prerequisites: ['nearest-and-range-queries', 'projection-and-closest-points'],
    lab: 'collision',
    labPrompt: 'Use Aligned boxes at a centre offset of 2 m to get contact. Switch to Rotated boxes and compare the broad-phase candidate and exact result at the 1 m default. Set Centre offset to 0.5 m to find contact.',
    mainFigure: 'broad-box', figureAfter: 'Conservative bounds generate candidates',
    conceptFigures: { 'Keep sampled time separate from continuous motion': 'swept-crate', 'A separating axis witnesses disjointness': 'short-gap' },
    ideas: [
      ['Conservative bounds generate candidates', 'An axis-aligned bounding box (AABB) stores minimum and maximum coordinates along the world axes. In a broad phase, disjoint intervals on any axis rule out overlap. An oriented bounding box (OBB) follows selected local axes and may fit a rotated object more tightly. The narrow phase applies a test for the actual shapes, which may be more detailed than either bounding box.'],
      ['A separating axis witnesses disjointness', 'Imagine casting both shadows onto the same ruler. If there is a gap between them, the crates cannot touch. For convex polygons the separating-axis theorem (SAT) tests the normals of edges from both polygons. Project vertices onto each candidate axis and compare the two closed intervals. A gap on one axis proves separation. Exact endpoint equality with no gap on other axes gives boundary contact for full-dimensional boxes. In 3D for boxes include axes from both sets of face normals and cross products of edge directions, skipping zero cross products.', "TypeScript can require an axis witness on the separated branch. This policy permits a pose only while the shapes are separated.\n\n```ts\ntype Contact =\n  | { kind: \"separated\"; axis: [number, number]; gapMetres: number }\n  | { kind: \"touch\" }\n  | { kind: \"overlap\" };\n\nfunction acceptsPose(result: Contact): boolean {\n  return result.kind === \"separated\";\n}\n```"],
      ['Keep sampled time separate from continuous motion', 'A crate 0.4 m wide moves 1 m to the right. Its centre starts 0.5 m left of the middle of a barrier 0.2 m wide and ends 0.5 m to its right. The two snapshots show a clear gap, yet the crate crosses the barrier between them. A conservative swept bound can admit candidates across a time interval. A continuous narrow phase must still determine whether and when contact occurs under a stated motion model. Clearance for stopping or measurement uncertainty is a separate physical constraint.'],
    ],
    example: ['Type a collision result in TypeScript', 'Use a discriminated union with a `kind` field whose values are `separated`, `touch` or `overlap`. A separated result can carry a witness axis; on contact the caller checks its own acceptance rule. For aligned boxes with x half-width 1 m and centres at x = 0 and 2 m, their x intervals meet at 1 m. They touch when the y intervals overlap.'],
    exercises: [
      ['Intervals on the x axis are [−1, 1] m and [0.5, 2.5] m. Can these x intervals alone certify that two OBBs intersect?', 'No. They overlap by 0.5 m on x, but another relevant axis may separate the boxes. Check the full candidate-axis set for convex boxes.'],
      ['At one sample an object is left of a barrier and at the next it is right of it. Both snapshots are clear. What evidence would detect passage through the barrier?', 'Check the swept interval against the barrier, followed by a continuous contact calculation or a proven conservative bound for the stated translation and rotation. Two clear samples leave intermediate contact unresolved.'],
    ],
    sources: [refs.proximity, refs.bounds, refs.bvh],
  }),
];
