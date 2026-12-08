import { checkpoints } from './assessments.js';
import { practice, reading } from './lessons.js';
import { refs } from './sources.js';

export const polygons = [
  reading({
    id: 'polygon-introduction', title: 'From noisy outlines to usable regions',
    summary: 'Choose between a tight enclosure, a split into pieces and an edited boundary.',
    outcome: 'Describe what a hull, triangulation and offset preserve or change.',
    prerequisites: ['polygon-containment'],
    ideas: [
      ['An enclosure can erase a notch', 'Pull an elastic band around map pins. The band touches the outermost support points and bridges recesses. It gives a convex hull, the smallest convex set enclosing the pins. A set is convex if it contains the entire segment between any pair of its points.'],
      ['A partition keeps the footprint', 'A floor-plan tool can divide a room into triangles so each part is easy to test or draw. The pieces fit edge to edge and their union fills the original room, including its bends around obstacles.'],
      ['A new boundary has a purpose', 'Clipping keeps only the portion within an allowed region. An offset moves the boundary to account for tool or vehicle size. Simplification removes detail under a stated error rule. Each operation calls for a different validation check.'],
    ],
    sources: [refs.hull, refs.ears, refs.minkowski, refs.simplify],
  }),
  practice({
    id: 'convex-hulls',
    intuition: 'An elastic band around pallet markers touches the outermost ones and leaves the inside ones alone. Decide what to report when several markers lie on one straight part of the band.',
    knowledgeCheck: checkpoints.hull, title: 'Wrap a point set',
    summary: 'Trace Graham scan and monotone chain with an explicit collinearity policy.',
    outcome: 'Predict the hull of a small site set, including duplicates and collinear points.',
    minutes: 18, prerequisites: ['polygon-introduction', 'robust-orientation'],
    lab: 'hull',
    labPrompt: 'Move the free site from x = 0 m to x = 4 m. Compare the enclosing edges, then select Collinear sites.',
    ideas: [
      ['Support lines define the perimeter', 'Every edge of a convex hull has all input points on one closed side. A convex hull can be empty, a point, a segment or a polygon. Decide whether to keep collinear boundary samples as vertices. Here the polygon lists only extreme vertices and omits a repeated closing point.'],
      ['Sort once, then maintain a stack', 'A stack is a sequence edited at one end. Monotone chain first sorts unique points by x and then by y. Read left to right, appending each site. While the last two stack points and the incoming site make a clockwise or zero turn, remove the last point. The remaining stack keeps the lower chain convex. Repeat right to left for the upper chain, then join the chains with each extreme endpoint used once. Sorting takes $O(n\\log n)$ comparisons for $n$ sites with a standard comparison sort. The scans are linear because each point is pushed and popped at most once per scan.'],
      ['Graham scan changes the order', 'Graham scan starts from a lowest site, breaking that tie by x, and visits other sites in polar-angle order about it. Resolve equal-angle rays by distance and retain the farthest site for the extremes-only policy. The same stack rule removes inward turns. In 3D a full-dimensional hull has supporting faces instead of just support lines, and coplanar point sets need their own lower-dimensional result.'],
    ],
    example: ['Wrap a set of pallet markers', 'For (0, 0), (2, 0), (2, 2), (0, 2), (1, 1), (1, 0) and a duplicate (2, 2), all in m, the duplicate is removed first. The four corners are extreme. The middle point and the bottom-edge midpoint add no new support line. The hull encloses 4 m².'],
    exercises: [
      ['What does the extremes-only algorithm return for (−2, −2), (0, 0), (2, 2) and another (0, 0) m?', 'Deduplication leaves three sites on one line. The determinant of the middle site with the extremes is zero. Return the endpoints (−2, −2) and (2, 2) m in sorted order.'],
      ['A map owner needs every sensor on the hull boundary listed. What must change?', 'Change the collinearity policy and document the resulting edge samples. Handle the all-collinear case explicitly so the two chain scans do not list the same boundary points twice.'],
    ],
    sources: [refs.hull, refs.hullLecture, refs.hull3d],
  }),
  practice({
    id: 'ear-triangulation', title: 'Triangulate without covering the notch',
    intuition: 'A floor plan has a notch. Drawing every diagonal from one corner can put triangles outside the room. Remove one valid corner triangle at a time to keep the same footprint.',
    summary: 'Remove valid ears from a simple ring and check that the pieces conserve area.',
    outcome: 'Recognise an admissible ear and validate a triangulation using topology and area.',
    minutes: 20, prerequisites: ['convex-hulls', 'polygon-containment'],
    lab: 'ears',
    labPrompt: 'Advance Triangles emitted one step at a time. Compare the triangle count and total area for the two winding presets.',
    ideas: [
      ['A fan can run outside a concave ring', 'A fan connects all diagonals to one vertex. It works from any vertex of a strictly convex polygon. For a concave ring a diagonal can leave the region, so test the proposed pieces against the boundary. Normalise the simple ring to counterclockwise order first.'],
      ['An ear closes a valid corner', 'For three consecutive vertices $A,B,C$, require a positive turn and no other remaining vertex within or on the closed triangle. Under the simple-ring assumptions this makes $AC$ an interior diagonal. Record $ABC$ and remove $B$. Repeat on the smaller ring. A strict closed-triangle test avoids placing an unrelated vertex in the middle of a new diagonal. The lab rejects duplicate or consecutive collinear input and reports failure if it cannot make progress.'],
      ['Choose a decomposition to fit the input', 'A polygon monotone along an axis meets each perpendicular line in at most one connected interval. Partitioning into monotone pieces enables stack-based triangulation of each piece. Triangles form one convex decomposition, a partition into convex pieces. Merging adjacent triangles can reduce piece count when their union stays convex. Polygon holes require a hole-aware method or valid cuts and explicit boundary bookkeeping.'],
    ],
    example: ['Check the L-shaped floor', 'Take a 4 m × 4 m square and remove its upper-right 2 m × 2 m corner. The resulting ring has six vertices and area $16-4=12$ m². A correct complete triangulation has four triangles. Check their summed area, positive orientation, shared edges and containment in the floor. Equal area alone cannot disprove overlapping triangles.'],
    exercises: [
      ['How many triangles should an eight-vertex simple hole-free polygon produce without extra vertices?', 'Each ear removal drops one vertex and contributes one triangle. Five removals reach three vertices and then the final triangle gives six triangles, or $8-2$.'],
      ['A candidate corner has positive orientation and an unrelated polygon vertex lies on its proposed diagonal. What should the lab do?', 'Reject that ear under the closed-triangle rule. Otherwise the diagonal would pass through an existing vertex and require additional adjacency work.'],
    ],
    sources: [refs.ears, refs.decomposition, refs.berkeley],
  }),
  practice({
    id: 'clip-and-overlay', title: 'Clip, split and recombine regions',
    intuition: 'Two coverage maps overlap. One task asks for their common area and another asks whether their boundaries touch. Each answer can contain a different kind of geometry.',
    summary: 'Apply convex clipping and distinguish area overlay from boundary contact.',
    outcome: 'Design a clip or Boolean output contract that preserves the required dimensions.',
    minutes: 20, prerequisites: ['ear-triangulation', 'intersection-cases'],
    figure: 'A Boolean operation selects faces',
    ideas: [
      ['Clip against one half-plane at a time', 'A half-plane is the set on one side of a line, including the line under the closed rule. A counterclockwise convex window is the intersection of the left half-planes of its edges. For each window edge, walk the input polygon edges. Keep an inside endpoint, insert a crossing when an edge changes sides, and discard outside portions. In the simple convex-subject example each stage yields one ring or an empty or lower-dimensional result. A nonconvex subject can split, which requires an appropriate output representation.'],
      ['A Boolean operation selects faces', 'For general polygon overlay, split both inputs at edge intersections into an arrangement, a subdivision into vertices, edges and faces. Classify each face by membership in the inputs. Intersection keeps faces in both, union keeps faces in either, and difference keeps faces in the first alone. Track coincident edges and holes explicitly. A sweep processes ordered events while maintaining the active edges, avoiding a direct all-pairs search in suitable implementations.'],
      ['Specify the dimensions of the answer', 'Two parcels can share only a boundary segment. Ordinary closed-set intersection contains that segment. A regularised area intersection takes the closure of the interior and gives an empty area in this case. Match your API or library to the contract. General overlay can produce multiple components or empty output even from nonempty valid inputs.'],
    ],
    example: ['Overlay two rectangular coverage zones', 'Let $A=[0,4]×[0,3]$ and $B=[2,6]×[1,4]$ in m. Their common rectangle is $[2,4]×[1,3]$, with area 4 m². Union area is $12+12-4=20$ m². The area inside A alone is 8 m².'],
    exercises: [
      ['In the rectangle clipping example, B moves so its left edge is x = 4 m with y ranging from 1 to 4 m. What is its closed intersection with A?', 'The rectangles meet along x = 4 m from y = 1 m to y = 3 m. The closed intersection is that line segment, of length 2 m.'],
      ['Two closed rectangles meet only along a shared edge. What is their regularised area intersection?', 'It is empty. The shared segment has zero area.'],
      ['Why keep a distinction between a clipped line segment and an empty region in a survey viewer?', 'An empty result indicates no shared points. A segment can be a shared parcel seam or contact that later length or adjacency queries use.'],
    ],
    sources: [refs.overlay, refs.clipping, refs.arrangement, refs.boolean],
  }),
  practice({
    id: 'offset-and-simplify', title: 'Change clearance or detail',
    intuition: 'A circular robot needs extra space around a block. A simplified floor plan still has to leave enough room for the robot to pass.',
    summary: 'Inflate an obstacle for a finite tool and simplify an outline under explicit constraints.',
    outcome: 'Distinguish set translation, offsets and detail removal and verify their effects.',
    minutes: 18, prerequisites: ['clip-and-overlay', 'projection-and-closest-points'],
    figure: 'Add the reflected footprint',
    ideas: [
      ['Add the reflected footprint', 'The **Minkowski sum** takes each point of one shape, places a copy of the other shape there, and collects every point the copies cover. For sets $A$ and $B$ measured in compatible metres, $A⊕B$ contains all sums $a+b$, with $a$ any point in $A$ and $b$ any point in $B$. A translating footprint $K$ intersects a closed obstacle $A$ at exactly the centre locations in $A⊕(-K)$, where $-K$ reflects the footprint through its centre. Summing with a radius-$r$ disk expands a planar obstacle by $r$ m in every direction. Corner appearance depends on the footprint or on the offset’s approximate join rule.'],
      ['Specify how detail is removed', 'Douglas–Peucker simplification replaces a chain by its endpoints if the farthest sample is within the stated distance from the shortcut. Otherwise it splits at that sample and recurses. This sample-to-shortcut check does not preserve parcel topology on its own. In Shapely 2.1.2, `simplify(geometry, tolerance, preserve_topology=True)` uses a topology-preserving option; independently simplified neighbours still need shared-edge checks.'],
      ['Retest topology and clearance', 'After offset or simplification, check ring validity, component and hole counts where required, displacement against the original, and any navigation bottleneck. A negative region offset can erase a small component. A short seam between independently simplified parcels can become a gap or overlap.'],
    ],
    example: ['Plan a passage around a square block', 'A square block spans [0, 2] m in both axes. The radius of a circular robot is 0.25 m. Its centre’s forbidden set reaches x = −0.25 m at (−0.25, 1) m, and has quarter-circle arcs about the four original corners. The point (−0.25, −0.25) m is outside the forbidden set because it is about 0.354 m from the corner.'],
    exercises: [
      ['A corridor between parallel walls is 1.2 m wide. Each inflated wall extends 0.45 m into it. What centre width remains?', 'Subtract twice the inflation from the wall-to-wall width. $1.2-2×0.45=0.30$ m remains between the inflated boundaries. If boundary contact is rejected, the usable cross-section is the open interval between them.'],
      ['A simplified parcel retains its own polygon validity. What check is missing for neighbouring lots?', 'Compare the shared boundary against the neighbour and check the union and overlap. Preserving each polygon’s topology independently does not ensure the shared coverage stays seam-free.'],
    ],
    sources: [refs.minkowski, refs.cad, refs.simplify, refs.motion],
  }),
];

export const proximity = [
  reading({
    id: 'proximity-introduction', title: 'From which sensor to which triangle',
    summary: 'Read a map as nearest-site territories and as connections between neighbouring sites.',
    outcome: 'Explain how distance ties create boundaries between site territories.',
    prerequisites: ['ear-triangulation'],
    ideas: [
      ['Give each location a nearby site', 'An air-quality map can indicate which station is closest to each location. Between two stations, a line halfway between them separates their territories. The line is their perpendicular bisector.'],
      ['Connect territories that share an edge', 'Draw a link between stations whose territories share a line segment or ray. This gives a neighbour graph, useful for reasoning about coverage and interpolation. When several sites tie at a corner, a triangle layout may require a choice.'],
      ['Pick the metric first', 'The planar example uses straight-line Euclidean distance. Driving distance on a road graph can produce very different territories. Duplicate stations need a site-identity policy even if their geometric locations are identical.'],
    ],
    sources: [refs.voronoi, refs.delaunay],
  }),
  practice({
    id: 'voronoi-cells', title: 'Partition by the closest site',
    intuition: 'Colour each location on a town map by the nearest air-quality sensor. On a boundary, two sensors are equally close. Preserve that tie even if the map paints only one colour there.',
    summary: 'Construct clipped Euclidean Voronoi cells and report ties.',
    outcome: 'Derive one Voronoi boundary and predict ownership on either side.',
    minutes: 16, prerequisites: ['proximity-introduction', 'projection-and-closest-points'],
    lab: 'proximity', labOptions: { initialView: 'cells' },
    labPrompt: 'Move Site D from y = 0 m to y = 2 m with Voronoi cells selected. Look for the four-site meeting point.',
    ideas: [
      ['Squared distances give a linear test', 'The closed Voronoi cell of site $A$ is the set of points no farther from $A$ than from any other site. For competitor $B$, expand $\\lVert P-A\\rVert^2≤\\lVert P-B\\rVert^2$. The $P·P$ terms cancel to give $2P·(B-A)≤B·B-A·A$, with each side in m². Equality is the bisector. Clip by all such half-planes for a small instructional construction.'],
      ['A view window cuts the picture', 'A site on the outer hull can have an unbounded cell. The diagram clips every cell to a fixed viewport, creating artificial border segments. Those outer border segments do not imply neighbour relations. At a tie, multiple closed cells contain the same point. An application can return all tied sites or apply a declared stable selection.'],
      ['Identify distinct sites before computing cells', 'Coincident stations share every distance comparison. Deduplicate geometrically before creating cells, and preserve the station IDs as metadata if callers need them. With distinct sites and Euclidean distance the full cells are convex. Changing the distance rule changes the construction.'],
    ],
    example: ['Two service kiosks', 'Put $A=(-2,0)$ and $B=(2,0)$ m. The squared lengths of the sites are both 4 m², so the comparison becomes $8P_x≤0$. Points with x < 0 m prefer A, points with x > 0 m prefer B, and every point on x = 0 m ties.'],
    exercises: [
      ['Add station C at (0, 2) m to those two kiosks. How many sites tie at the origin?', 'Each station is 2 m from the origin. All three tie there. The equality is a property of the sites, independent of the diagram’s clipping window.'],
      ['If a third kiosk is entered at exactly B, how many distinct geometric cells do the original two positions have?', 'There are still two cells. Store both kiosk IDs at B if the application needs identity-level ties.'],
    ],
    sources: [refs.voronoi, refs.clipping],
  }),
  practice({
    id: 'delaunay-triangulations', title: 'Connect sites across cell boundaries',
    intuition: 'A square survey has two possible diagonals. When neither violates the empty-circle rule, choose consistently so the same survey gives the same triangles.',
    summary: 'Use the empty-circle property, edge flips and a tie rule to interpret Delaunay output.',
    outcome: 'Determine whether a local diagonal is admissible and explain the effect of constraints.',
    minutes: 21, prerequisites: ['voronoi-cells', 'robust-orientation'],
    lab: 'proximity', labOptions: { initialView: 'both' },
    labPrompt: 'Set Site D to y = 2 m to create the square. Move one step above and below it and compare the diagonal choices.',
    labModelNote: 'The local model orders four convex integer sites and uses one exact in-circle test to select a diagonal. It draws one coherent tie resolution and displays all admissible diagonal choices.',
    ideas: [
      ['An open circumdisk must be empty', 'The circumcircle passes through three noncollinear sites. A planar Delaunay triangle has no site strictly inside its circumcircle. For counterclockwise vertices, the in-circle predicate returns a positive sign for a query inside, zero on the circle and negative outside. With clockwise vertices reverse the interpretation. A shared Voronoi edge gives a Delaunay edge between its sites. At a cocircular tie the selected diagonal can join two cells that meet only at a Voronoi vertex.'],
      ['Check and flip an interior edge', 'In a convex quadrilateral formed by two triangles, test the opposite vertex against one triangle’s circumcircle. If it is inside, replace the shared diagonal with the other one to repair the local Delaunay condition. Cocircular sites can permit both diagonals. Choose one deterministic diagonal for reproducibility and keep the tie visible in diagnostics. All-collinear sites have no positive-area triangles.'],
      ['Respect required edges', 'An **unconstrained triangulation** splits the area inside the points’ convex hull into triangles. It can choose its own connections between points. A constrained Delaunay triangulation must retain designated segments, such as a bank or coastline, and modifies the empty-circle rule using visibility across constraints. Mark hole faces or outer faces explicitly when extracting a domain. Delaunay connectivity alone does not ensure element quality under sparse or badly spaced inputs.'],
    ],
    example: ['A square survey', 'The sites (−2, −2), (2, −2), (2, 2) and (−2, 2) m lie on a circle centred at the origin, with squared radius 8 m². Neither diagonal violates an open-disk test. Picking both diagonals would create crossed edges, so a triangulation uses exactly one of them.'],
    exercises: [
      ['A fourth site lies exactly on a triangle’s circumcircle. Is the existing triangle disqualified by the open-disk rule?', 'No. The test rejects strictly interior sites. Boundary equality deserves a tie policy when selecting a triangulation.'],
      ['A terrain riverbank crosses the diagonal chosen by an unconstrained mesh. What changes in the input contract?', 'Insert the bank as an explicit constraint, splitting it where required by the library’s intersection policy. Choose domain faces and verify the output retains the bank edges.'],
    ],
    sources: [refs.delaunay, refs.delaunayApi, refs.predicates],
  }),
];
