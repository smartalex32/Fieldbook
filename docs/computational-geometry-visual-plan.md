# Computational Geometry · visual and language plan

33 lessons. Drawings 12 → 67. Lessons with a lab 13 → 17.

## Corrections made after the visual review

- **Corrected** in `labs/planar.js:161–169` and `labs/PlanarLabs.jsx:156–157,173–181`. The marker, label and status now follow the slider point P. At `24f91c45`, `labs/PlanarLabs.jsx:159–165` took the last record, a duplicate at (2, 0), as P in the collinear preset. At x = 0 the true P lies between −3 and 2 and is omitted. At x = 4 it is the right endpoint. The old display reversed both results.
- **Corrected** in `labs/PlanarLabs.jsx:28`. The prompt previously asked for a change to the band while the default offset was 1 m. The distance (10⁹ − 1)/hypot(10⁹, 10⁹ − 1) ≈ 0.707 m is over 200 million times the maximum band of 3 nm. At the suggested zero offset the distance is about −0.707 nm. Changing the band from 0 to 1 nm then changes the distance report while the turn stays clockwise.

**Scored items**. No wrong key identified among the checks inspected.

## Sequence and shared geometry

Assume tuples, loops and algebra. Keep opening lessons explanation-only. Use the same metre grid, direct vertex letters, equal scales and dashed supporting lines. Teach dot products by dropping a perpendicular in 3, determinants by area in 4. Carry that sign through intersection, hull and ears. Introduce nearest ties before trees, face identity before normal tests and edge interpolation before field topology. At 30 switch from constructing geometry to testing its fitness for use.

- For 16–17 use A(−2,−2), B(2,−2), C(2,2), D(−2,h) in metres. Integer h 0–3 (1). Cells, triangles or both. Clip a display window by all squared-distance half-planes, test each diagonal by the opposite site against the open circumdisk. Select AC on ties and ghost BD separately. Exact tests for this integer fixture, approximate clipped endpoints.
- For 23–24 share incidence and terrain modes. Index edges by unordered IDs and retain directed uses. For terrain on [0,2]² m, z=xy/(2 m), subdivisions n=1–4 (1), rising diagonal default or falling. Reuse lattice IDs and report projected area separately from surface area. No general manifold guarantee.
- For 28–29 share circle and saddle modes. Level L −0.5…0.5 by 0.25 (0), odd samples per side 3–25 (9) on [−3,3]² for circle. Interpolate sign changes at (L−a)/(b−a), count equality on the nonnegative side and deduplicate coincident segments. Show true curve dashed. Bilinear pairing for the single saddle, straight segments between crossings elsewhere. No guarantee of finding subcell features.

## Checks and limits

Used the local triangulation, diagonal and contour functions for the example outputs. Exact signs below refer to represented integer coordinates. Physical survey error remains separate. Triangle counts assume a simple polygon with no holes or extra vertices. For 17 the four sites form a convex quadrilateral. For 21 separating face normals suffice for convex polygons in the plane. No 3D intersection library or reconstruction quality checked.

## Drawing and reading contract

Read with the [course plan](computational-geometry-course-plan.md) and [visual guide](visualization-design-language.md). Line anchors refer to [content](../src/courses/computational-geometry/content) at `24f91c45`, starting at the relevant concept unless otherwise marked. Preserve order, routes, IDs including question and choice IDs, choices and keys. Keep a concrete opening where it already works. Use the leads below to shorten or replace it. Read each line note as words to give before the notation, then work the numbers beside the picture before generalising. Expand abbreviations on direct entry. Additional comparisons are illustrative inputs to introduce in the text.

Each bullet is one inline drawing immediately after the named concept. Keep retains the subject, replace retires the old drawing in that lesson. Use the short object names, units and values as direct labels. Put the arithmetic in the accessible description and the final observation in the caption. Follow Photonics and SAR with a local catalogue, reusable FigureKit parts in StaticFigure and pure models shared with LabBench. No sentences in boxes. Use ink labels, primary strokes, dashed comparisons with distinct markers and hatched limits. Start paused with the first case visible. Keep scales fixed, give keyboard step and reset, and expose exact readings in text. Only add controls for the experiments listed.

For implementation, check each pair before rounding, including ties, endpoints and missing values. At 320 and 375 px stack subject, comparison, controls and reading. Retain the deciding tick, move secondary labels into a key. Inspect both themes there and at 1280 px, 200% text, touch, keyboard, zoom and focus return. This is a source and calculation review. Rendering, test suites, external software and exhaustive assessment verification remain unchecked.

## Representations and measurements

### 1. From coordinates to decisions · `geometry-contracts`

Two warehouse maps put a crate at (3,2). Do they agree?

`foundations.js:11` Name the starting corner and units before comparing pairs.

- Add `warehouse-grid` after “A point has a frame and a unit”. Shift origin 1 m east. Crate x=3−1=2 m, y=2. Same place, different numbers.
- Add `crossing-answer` after “Decide or construct”. Draw (0,2)–(4,2) and (3,0)–(3,4). 3/4 along first gives (3,2). Deciding yes differs from returning a point.

### 2. Points made by a parameter or a rule · `parametric-and-implicit`

A laser points along a painted stripe. How far does each extend?

`foundations.js:25` Call t a multiplier of the step arrow. It need not measure metres.

- Add `beam-steps` after “A parameter generates points”. From (1,2) advance (4,0)t. At 0.5 reach (3,2), at 1.5 reach (7,2). A segment stops at 1.
- Keep `parametric-and-implicit` after “A membership rule describes a whole set”. Pair that segment with circle x²+y²=4. At (1,0), 1<4, inside but off curve. Membership depends on the rule.

### 3. Drop a perpendicular and clamp it · `projection-and-closest-points`

Where does a cable meet a short rail most cheaply?

`foundations.js:44` First find the nearest point on the endless line. Then check whether there is rail there.

- Keep `projection-and-closest-points` after “Project onto the line first”. A(0,0), B(4,0), P(5,3). Foot F(5,0) at 20/16=1.25. Perpendicular misses segment.
- Add `rail-clamp` after “Respect the primitive’s domain”. Cap t at 1. PB=√(1²+3²)=3.162 versus PF=3 m. Endpoint controls.

**New lab**. P x −2…6 m (5), y=3. Slide foot at x and clamp to [0,4]. “Move to 2 then −1. Which point wins?” Distances √10,3,√10 m. One nonzero rail.

### 4. Measure with signed turns · `area-volume-barycentrics`

How high is a point between three surveyed corners?

`foundations.js:64` Read a determinant as signed base times height. Use half for a triangle.

- Add `turn-area` after “A turn is the sign of a parallelogram”. A(0,0),B(6,0),C(0,3). Rectangle 18 m², triangle 18/2=9. Reversing B,C changes sign.
- Add `lifted-area` after “Lift the determinant to volume”. Add apex 2 m above A. Volume 9×2/3=6 m³. Height adds a dimension.
- Keep `area-volume-barycentrics` after “Subareas become interpolation weights”. Join P(2,1) to corners, each subarea 3/9=1/3. Heights (1+4+7)/3=4 m. Equal weights average.

## Reliable geometric decisions

### 5. Decisions on a boundary · `decision-introduction`

Does touching the painted line count as entering the bay?

`foundations.js:87` Give boundary its own result before choosing a rule.

- Add `paint-contact` after “A contact can have a shape”. Fixed stripe [0,4] m, second [4,6] then [3,6]. Shared length 0 then 4−3=1. Point contact differs from overlap.
- Add `door-edge` after “The boundary may be its own answer”. On [0,4]² mark (4,2). Edge distance 4−4=0. Closed access accepts, strict access excludes.

### 6. When stored coordinates lose a turn · `numbers-and-decisions`

`foundations.js:100` Show the products before subtraction. Cancellation loses the small difference between large readings.

- Add `close-products` after “Cancellation can erase the deciding difference”. Adjacent bars 10×8=80 and 9²=81. Magnify −1 m² gap. The sign lives in that gap.
- Add `ray-roots` after “Quadratic roots mark possible ray hits”. Horizontal ray from (−2,0) through unit circle. (t−2)²=1 gives t=1,3. Nearest positive root comes first.

### 7. Compute an exact turn · `robust-orientation`

`foundations.js:118` “If the rounded sign is doubtful, calculate it with more precision.” Separate that from physical clearance.

- Add `integer-grid` after “Validate before converting”. n=10⁹. Mark B(n,n−1) and C(n−1,n−2) in enlarged inset. Steps differ by (1,1). Preserve the original integer grid.
- Add `band-distance` after “Keep construction and clearance separate”. Draw C below AB. −1/√(n²+(n−1)²)≈−0.707 nm. A 1 nm band includes a clockwise turn.

**Reuse `predicate`**. Offset k −2…2 m (1), band 0–3 nm (0). Add k to C y, plot integer nk−1 versus binary64 products and perpendicular. “Set k to zero then widen to 1 nm.” 999999999 becomes −1 versus rounded 0. Outside becomes near. Integer inputs only.

### 8. Classify intersecting primitives · `intersection-cases`

Do two road markings cross, touch or run together?

`foundations.js:138` A zero turn needs a second check against the endpoints.

- Add `endpoint-turn` after “Four turns decide the 2D segment case”. Horizontal (−3,0)–(3,0), vertical (3,±2). Turns ±6×2=±12 and one reverse zero. Closed ranges admit endpoint contact.
- Add `forward-ray` after “A ray first has to reach the surface”. From (0,0,1) along +z, plane z=0 needs t=−1. Reverse to −z gives t=1. Only forward intersections count.

**Reuse `intersection`**. Vertical default, collinear or point. Centre x −5…5 m (0). Use four signed turns plus interval checks. “Move to 3 then switch to collinear at zero.” Crossing (0,0) becomes endpoint (3,0), then [−2,2] overlap length 4. Closed planar inputs only.

### 9. Decide inside, boundary or outside · `polygon-containment`

Does a garden inside a courtyard belong to the building footprint?

`foundations.js:160` Test the edge before counting how many times a horizontal ray leaves or enters.

- Add `parcel-hole` after “Validate rings and check the boundary first”. Outer [−3,3]² minus [−1,1]², 36−4=32 m². Centre is outside material.
- Add `parcel-ray` after “Choose a half-open crossing rule”. Rays from (0,0),(2,0) meet 2 and 1 right edges. Count lower endpoint only at vertex height. Parity switches.

**Reuse `containment`**. L default [−3,3]² missing upper right quadrant, hole or invalid bow tie. x,y ±4 m (−1,0). Draw half-open crossings and strict/closed result. “Try hole at x=0,1,2.” Default inside, hole states outside,boundary,inside. Reject invalid ring. Exact grid only.

## Building with polygons

### 10. From noisy outlines to usable regions · `polygon-introduction`

Stretch string around an L-shaped room. Where does it leave the wall?

`polygons.js:12` An enclosure can fill space that the room does not occupy.

- Add `notch-string` after “An enclosure can erase a notch”. Draw 4×4 minus 2×2 corner. String across notch adds 2×2/2=2 m² to 12. Enclosure grows.
- Add `floor-seam` after “A partition keeps the footprint”. Divide into 4×2 and 2×2 rectangles. 8+4=12 m². Partition preserves the room.

### 11. Wrap a point set · `convex-hulls`

`polygons.js:29` Explain the stack as a route whose last stop can be undone. State whether straight-edge points survive.

- Add `square-support` after “Support lines define the perimeter”. Square [0,2]² plus (1,0),(1,1),duplicate (2,2). 7−1−2=4 corners. Supporting sides skip interior sites.
- Add `lower-stack` after “Sort once, then maintain a stack”. Walk (0,0),(1,1),(2,0). Turn 1×0−1×2=−2. Pop middle to keep lower edge.

**Reuse `hull`**. Typical, duplicate or collinear. x ±4 m (0). Sort unique points, build lower and upper chains popping non-left turns. “Move P from (0,1) to (4,1). Then flatten.” Rectangle ±3 by ±2 gives 24 m² then 24+4/2=26, collinear zero. Keep extremes only.

### 12. Triangulate without covering the notch · `ear-triangulation`

A tiler wants triangles that stay inside the floor.

`polygons.js:49` An ear is a convex corner whose closing diagonal and triangle fit the remaining ring.

- Add `escaped-fan` after “A fan can run outside a concave ring”. Join (4,2) to (2,4) across missing corner. Midpoint (3,3) violates both 2 m limits. A fan can leave the floor.
- Add `first-ear` after “An ear closes a valid corner”. Triangle (0,0),(4,0),(4,2) area 4×2/2=4 m². Remaining 12−4=8. Clipping removes one corner.

**Reuse `ears`**. Anticlockwise default, reverse or invalid. Emitted 0–4 (1). Normalise winding, scan for convex ears free of other vertices and reveal successive removals. “Step to four then reverse.” Areas 4,2,4,2 total 12 in default, reverse also 12. Reject bow tie. Simple ring without holes.

### 13. Clip, split and recombine regions · `clip-and-overlay`

How much land belongs to either of two plots?

`polygons.js:68` Outline the overlap once before naming union and intersection.

- Add `clip-cut` after “Clip against one half-plane at a time”. Cut [0,4]×[0,3] at x≥2 then y≥1. Areas 12→6→4 m². Each cut removes a strip.
- Keep `clip-and-overlay` after “A Boolean operation selects faces”. Overlay [2,6]×[1,4]. Faces 8,4,8 give 12+12−4=20 m². Shared face counts once.

**New lab**. Second left edge x 0–5 m (2), width 4. Shade common width max(0,4−x) times 2. “Try 4 then 5. Is zero area enough?” 4 m² then shared edge 2 m then empty. Axis-aligned rectangles.

### 14. Change clearance or detail · `offset-and-simplify`

How close can the centre of a round robot get to a block?

`polygons.js:87` Trace the centre as the rim touches. For asymmetric robots reflect the footprint first.

- Keep `offset-and-simplify` after “Add the reflected footprint”. Block [0,2]², disk radius 0.25. Left limit 0−0.25=−0.25 m, corner arcs radius 0.25. Offset rounds the corners.
- Add `clearance-retest` after “Retest topology and clearance”. Compare parallel walls 0.6 m apart to simplified 0.5 m. Centre width 0.6−2×0.25=0.1 then 0. Small changes can close the route.

## Proximity and triangulations

### 15. From which sensor to which triangle · `proximity-introduction`

Which monitoring station is nearest to a playground?

`polygons.js:107` A territory contains locations at least as close to its station as to any other.

- Add `station-halves` after “Give each location a nearby site”. A(−2,0),B(2,0), playground (1,0). Distances 3 versus 1 m. At x=0 they tie.
- Add `neighbours-only` after “Connect territories that share an edge”. Four sites at (±2,±2). Adjacent cells share rays, diagonal cells only (0,0) at √8 m. Point contact differs from an edge.

### 16. Partition by the closest site · `voronoi-cells`

`polygons.js:122` Cancel the common squared terms in the two distances before writing a half-plane test.

- Add `bisector-strip` after “Squared distances give a linear test”. (x+2)²−(x−2)²=8x. Shade x≤0 and mark x=−1 giving −8 m². Equality gives a straight edge.
- Add `clipped-cell` after “A view window cuts the picture”. Cut x≤0 with [−3,3]². Visible area 3×6=18 m². Window edges are artificial.

**Reuse `proximity`**. Start with cells. “Move D from 1 to 2. What happens at the centre?” D squared range 5 versus 8 for A,B,C, then 8 for all four. Show tied ownership at the shared vertex.

### 17. Connect sites across cell boundaries · `delaunay-triangulations`

`polygons.js:143` “Empty means no site strictly inside. A fourth point on the circle is allowed.”

- Add `empty-disk` after “An open circumdisk must be empty”. Circle through ABC, radius²=4+4=8. D at height 1 gives 5<8. AC fails.
- Add `choose-diagonal` after “Check and flip an interior edge”. Draw square at h=2. Both diagonals length √32, each gives 4−2=2 triangles. Select just one.

**Reuse `proximity`**. Start with both views. “Step from 1 to 2 to 3. Which edge flips?” D squared radii 5,8,13 select BD, either, AC. At tie render only two active faces.

## Queries and collision

### 18. Reject an entire shelf of candidates · `query-introduction`

Which shelves need checking for a missing tool?

`search.js:12` Start with a quick rejection test that cannot discard a real hit.

- Add `shelf-window` after “Put a cheap test first”. Draw four 2 m bays along x from 0 to 8. Window [2.5,3.5] meets one. 4−1=3 bays skipped.
- Add `loose-envelope` after “Keep a conservative envelope”. Enclose triangle (0,0),(2,0),(0,2) in [0,2]². Point (1.5,1.5) passes box but 3>2. Candidates need checking.

### 19. Choose a spatial index · `spatial-indexes`

`search.js:27` “One method divides the map. Another groups nearby objects and wraps each group.”

- Add `quadtree-split` after “Refine cells where a scene needs detail”. Split 4 m square into four then subdivide one again. 4−1+4=7 leaves. Small cells can be local.
- Keep `spatial-indexes` after “Partition space or group objects”. Compare disjoint leaf interiors with bounds [0,3]² and [2,4]². Shared area (3−2)²=1 m². Both branches can need a visit.

### 20. Query without losing a result · `nearest-and-range-queries`

`search.js:46` Distance to the nearest part of a box is the least distance any stored point could achieve.

- Add `equal-bound` after “Use lower bounds to visit fewer nodes”. Query origin, sensors (±2,0). Both squared distances 4. A box starting at 2 has bound 2²=4. Equality can hide a tie.
- Add `closed-window` after “Range comparisons preserve closed boundaries”. Draw square ±2 with those two marks on its edges and (0,−3) outside by 3−2=1 m. Edges count.

**Reuse `query`**. Nearest default or closed range. Query x,y ±4 (0,0), half-width 0–3 (2) m. Keep eight sensorPoints in SpatialLabs.jsx:63. Visit alternating median splits unless box bound exceeds best or misses closed window. “Switch to range then shrink to 1.” Two nearest, two boundary hits, zero hits. Show visited marks against direct scan. Fixed planar sites.

### 21. Screen possible collisions · `collision-stages`

Two boxes look close in a floor plan. Can a gap still separate them?

`search.js:68` Project both onto the same ruler before naming a separating axis.

- Add `broad-box` after “Conservative bounds generate candidates”. Draw rotated boxes with half-edges (0.6,0.8),(−0.2,0.15) m and offset (−0.8,0.6). x envelopes overlap 1.6−0.8=0.8 m, y overlap 1.9−0.6=1.3 m. Both pass.
- Add `short-gap` after “A separating axis witnesses disjointness”. Project onto (−0.8,0.6). Intervals ±0.25 and [0.75,1.25]. Gap 0.75−0.25=0.5 m. Candidate fails.

**Reuse `collision`**. Aligned default or rotated, centre separation 0–3.5 by 0.1 m (1.4 aligned, 1 rotated). Compare world boxes then edge-normal intervals. “Move aligned to 2 then rotated to 0.5.” Aligned gap 1.4−2=−0.6 then zero, rotated 1−0.5=0.5 then zero. No motion between samples.

## Meshes and samples

### 22. What a triangle list can tell you · `mesh-introduction`

Two panels touch along a seam. Does the file know they join?

`meshes.js:11` A vertex ID says which corners are deliberately shared.

- Add `shared-ids` after “A shared corner needs an identity”. Two triangles forming a unit square. Six corner uses minus two shared IDs give four vertices. Equal coordinates alone do not weld them.
- Add `face-walk` after “Follow edges around a surface”. Trace ABC and ACD. Six directed steps minus two on AC leave four boundary edges. Internal steps run opposite ways.

### 23. Walk a surface and check its normals · `half-edge-and-normals`

`meshes.js:28` Curl fingers around A,B,C. The thumb indicates the normal, an arrow perpendicular to the face.

- Keep `half-edge-and-normals` after “Two directed edges share one geometric edge”. Unit square A(0,0),B(1,0),C(1,1),D(0,1). CA and AC form 2 uses of 1 edge. Label opposite arrowheads.
- Add `normal-flip` after “Normal direction follows vertex winding”. With z=0, ABC cross z=1×1−0=1. ADC gives 0−1=−1. Winding reverses the arrow.

**Reuse `mesh`**. Incidence default, consistent ABC/ACD then reversed ADC or add ACE with E(1.5,0.5,0.5). “Reverse the face then add a third instead.” Show two positive normals and four boundaries, then one direction conflict, then 3 uses of AC. Local checks only.

### 24. Resolve features and remove excess faces · `mesh-generation-and-simplification`

`meshes.js:49` A triangle can have two long sides and still be almost flat. Check height separately.

- Add `terrain-grid` after “Reuse the vertices that join cells”. On 2×2 m tile with n=2 number vertices row-wise. 3²=9 vertices and 2×4=8 faces. Adjacent cells share IDs.
- Keep `mesh-generation-and-simplification` after “Element size and shape measure different things”. Draw base 2 m, apex over middle at heights 1 and 0.02 m. Areas 1 and 0.02 m². Keep required base marked. Short altitude exposes poor shape.

**Reuse `mesh`**. Terrain default. “Flip the diagonal at one cell then double subdivisions.” At (1,1), rising diagonal interpolates (0+2)/2=1 m, falling 0, true 0.5. n=2 samples it exactly. Boundary edges 4→8, projected area 4 m² both.

### 25. Reconstruct with uncertain samples · `points-to-surfaces`

A scanner sees the front of a chair. Who supplied its hidden back?

`meshes.js:70` Keep inferred faces distinct from measured samples.

- Add `sample-normal` after “Orient neighbourhood normals”. Three samples (0,0,0),(1,0,0),(0,1,0). Cross gives +z, reversed −z. Both perpendiculars fit the same three samples.
- Keep `points-to-surfaces` after “An unseen patch has no direct samples”. Retain measured arcs with gap x=−1…1 m. Both a flat join and a 0.2 m bulge span 2 m with zero interior samples. Closure needs an assumption.

## Curves and fields

### 26. Trace a curve or locate a contour · `field-introduction`

How does moving a handle change a drawn curve?

`surfaces.js:11` A control point pulls the shape. A sample records a value at a place.

- Add `handle-lift` after “A designer moves handles”. Quadratic controls (0,0),(2,2),(4,0). Halfway middle weight 2×0.5²=0.5. Handle height 2 gives curve height 1.
- Add `contour-grid` after “A scientist measures on a grid”. Draw two rows with values −1,+1 across 2 m. Zero sits 1/2×2=1 m along each. Join interpolated crossings.

### 27. Shape a CAD curve · `bezier-splines-and-nurbs`

`surfaces.js:25` Use “slide the same fraction along each neighbouring pair” before naming de Casteljau.

- Keep `bezier-splines-and-nurbs` after “Interpolate the control polygon in stages”. With (0,0),(2,2),(4,0) m, halve twice via (1,1),(3,1). Midpoint (2,1) differs by 2−1=1 m from handle.
- Add `rational-arc` after “Rational weights express conics”. Quarter circle controls (1,0),(1,1),(0,1), weights 1,√0.5,1. At half both coordinates (1+√2)/(2+√2)=0.7071. Squared radius sums to 1.

**New lab**. Fraction t 0–1 (0.5) on first quadratic. Draw both linear blends then blend them, tip (4t,4t(1−t)). “Slide to a quarter then to one.” (2,1)→(1,0.75)→(4,0). One polynomial span only.

### 28. Measure from a level set · `implicit-fields-and-distance`

`surfaces.js:46` “A sign says which side. Only a distance field promises a length.” Distinguish unit example from lab radius 1.5 m.

- Add `zero-ring` after “A level set locates a boundary”. Unit circle and positive x marks at 0,1,2. x²−1 gives −1,0,3 m². Zero locates edge.
- Add `distance-ruler` after “A signed distance assigns metres”. Same points, signed distance x−1 gives −1,0,1 m. At 2 the two positive readings have different units.

**Reuse `field`**. Circle default. Sample hypot(x,y)−1.5. “Raise level from zero to 0.5. Does the polygon follow the ring?” Radius 1.5→2 m, 12→20 segments at nine samples per side. At three samples only four segments.

### 29. Extract a boundary from samples · `marching-squares-and-cubes`

`surfaces.js:68` “Four signs tell us where the contour crosses. Their sizes tell us how to connect it.”

- Add `edge-fraction` after “Interpolate an edge crossing”. Mark −0.25 and 0.75 over 2 m. Zero at 2×0.25/1=0.5 m. A midpoint guess misses.
- Replace `saddle-crossings` after “Four edge crossings leave a connectivity choice”. Unit square values 2,−1,3,−6 anticlockwise from bottom left. 2×3−(−1)(−6)=0. Mark x=2/3 and y=1/4 crossing, plus nearby pairings. The tie is off centre.

**Reuse `field`**. Saddle default. “Step below and above zero. Which edge joins the bottom?” Product difference −12L gives +3 at −0.25 (right), 0 (four meet), −3 at +0.25 (left). Show all four branches at zero. No cube ambiguity solver.

## Geometry in a system

### 30. What can a geometric result authorise? · `application-introduction`

A robot route looks clear on a map. Will the wheels fit?

`applications.js:11` Separate what the picture suggests from what the clearance rule requires.

- Add `door-fit` after “A decision is more than a picture”. Door 1.4 m, disk diameter 1.1 m. Bare spare 0.3 m shrinks by 2×0.1 to 0.1 m. Allowances matter.
- Add `door-check` after “Keep a small known answer”. Three openings 1.2,1.3,1.4 m minus 1.3 give −0.1,0,+0.1 m. State the exact contact rule.

### 31. Route a robot through free space · `robot-navigation`

`applications.js:25` “Grow each wall by the space needed on that side before planning for a point.”

- Add `robot-band` after “Inflate for the footprint and operating margin”. Walls 1.40 m apart. Inset 0.55+0.10=0.65 m on each. Centre strip 0.10 m. Show actual disk at centre.
- Keep `robot-navigation` after “A navigation mesh connects free-space cells”. Three free cells with shared openings at x=1 and 2 m on a 3 m corridor. 3−1=2 crossings. A connected route still needs a clearance check.

**New lab**. Margin m 0–0.2 m (0.10). Resize centre strip 1.4−2(0.55+m). “Try 0.15 then 0.20.” 0.10→0→−0.10 m. Mark equality as touching, negative as blocked. Translating disk only.

### 32. Select the right geometric pipeline · `cad-gis-and-rays`

`applications.js:44` Explain a map’s coordinate reference system before using a library predicate. Spell out computer-aided design at the start.

- Add `map-boundary` after “Make the coordinate system explicit in GIS”. Rectangle 4×3=12 m². Point (4,1) has 4−4=0 edge distance. Covered but outside strict interior.
- Add `ray-order` after “Traverse using the current closest hit”. Ray from 0 along +x. Current hit 3 m, next box entry 5 m. 5−3=2 m farther. Skip only with a valid lower bound.

### 33. Verify a terrain or scientific mesh · `geometry-verification`

Can a terrain tool reproduce a perfectly flat slope?

`applications.js:61` Use a plane with known height everywhere before trying irregular terrain.

- Add `plane-check` after “Check a simple domain first”. Triangle (0,0),(4,0),(0,4) m, heights 2,6,4. At (1,1) weighted sum 1+1.5+1=3.5 m matches 2+1+0.5. Exact linear check.
- Add `volume-check` after “A scientific volume mesh has extra obligations”. Add apex (0,0,3) to base at z=0. Signed volume 4×4×3/6=8 m³. Swapping two corners gives −8. Orientation matters.
