import { practice, reading } from './lessons.js';
import { refs } from './sources.js';

export const meshes = [
  reading({
    id: 'mesh-introduction', title: 'What a triangle list can tell you',
    summary: 'Read a sampled surface as vertices, faces and relationships.',
    outcome: 'Distinguish geometric positions from the topology that connects them.',
    prerequisites: ['delaunay-triangulations'],
    ideas: [
      ['A shared corner needs an identity', 'Two triangles can touch at coordinates that look the same. Giving a corner a shared vertex ID makes that adjacency explicit. This separates topology, the connectivity of the pieces, from geometry, the positions assigned to them.'],
      ['Follow edges around a surface', 'List the corners of each triangle in an order. Two consistently oriented neighbouring triangles run along their shared edge in opposite directions. An edge with only one incident face belongs to a boundary.'],
      ['Choose what the elements fill', 'A triangle mesh can approximate the exterior of a part. A volume calculation or finite-element simulation may need tetrahedra filling the interior. Inspect the output’s dimensionality and constraints against what the downstream solver consumes.'],
    ],
    sources: [refs.topology, refs.triangles, refs.mesh3],
  }),
  practice({
    id: 'half-edge-and-normals', title: 'Walk a surface and check its normals',
    intuition: 'Two floor triangles share an edge. Each should list it in the opposite direction so both faces point upward.',
    summary: 'Represent directed adjacency and diagnose a broken winding or non-manifold edge.',
    outcome: 'Trace a half-edge cycle and calculate an oriented face normal.',
    minutes: 19, prerequisites: ['mesh-introduction', 'area-volume-barycentrics'],
    lab: 'mesh', labOptions: { initialMode: 'incidence' },
    labPrompt: 'Select Reversed face, then Third incident face. Compare the normal sign and edge incidence counts.',
    figure: 'Two directed edges share one geometric edge',
    ideas: [
      ['Two directed edges share one geometric edge', 'A **half-edge** records how one face uses a shared edge, walking from one corner to the next. It names the starting vertex, the face and the next edge in that face. An oppositely directed twin links across the same edge to the neighbouring face. Walking next closes one face cycle. Walking twin then next rotates around an appropriate vertex in a consistently oriented manifold mesh. An unmatched face half-edge marks a boundary; some structures add explicit boundary half-edges.'],
      ['Normal direction follows vertex winding', 'The face normal is the cross product $(B-A)×(C-A)$ divided by its length for vertices in m. The cross product is in m² and the unit normal is dimensionless. A zero cross product has no unit normal. Reversing two vertices negates it. Averaging compatible face normals, for example with area weights, can produce shading normals at a vertex. Keep separate normal groups at sharp features when a smooth average would erase a crease.'],
      ['Check local incidence and vertex neighbourhoods', 'In an oriented manifold surface, an interior edge has two incident faces with opposite directions; boundary edges have one. A third incident face makes the edge non-manifold. Even if edge counts look valid, a vertex can join disconnected face fans. Test that its incident faces make a single cycle at an interior vertex or a single fan at a boundary vertex.'],
    ],
    example: ['Check two floor tiles', 'With square vertices A=(0,0,0), B=(1,0,0), C=(1,1,0), D=(0,1,0) m, faces ABC and ACD both have cross product (0,0,1) m². ABC uses C→A, and ACD uses A→C. Flip ACD to ADC and the two faces use C→A in the same direction while their normals point oppositely.'],
    exercises: [
      ['A third face uses the same vertex pair as an existing shared edge. Is averaging its normal enough to resolve the defect?', 'No. The edge has three incident faces and fails the manifold edge contract. A normal average modifies vectors but leaves connectivity unchanged.'],
      ['A triangle’s vertices are (0,0,0), (1,0,0), (2,0,0) m. Can its winding define a unit normal?', 'The edge vectors are parallel, so their cross product is zero. The triangle has zero area and no defined unit normal. Reject or explicitly repair the degenerate face.'],
    ],
    sources: [refs.topology, refs.mesh, refs.triangles],
  }),
  practice({
    id: 'mesh-generation-and-simplification', title: 'Resolve features and remove excess faces',
    intuition: 'Adjacent terrain tiles need to agree along their shared side. Reuse their common corners and check that later simplification keeps important features.',
    summary: 'Generate indexed terrain triangles and choose checks for mesh refinement and simplification.',
    outcome: 'Generate a small conforming mesh and justify the checks used before coarsening it.',
    minutes: 22, prerequisites: ['half-edge-and-normals', 'delaunay-triangulations'],
    lab: 'mesh', labOptions: { initialMode: 'terrain' },
    labPrompt: 'Switch the cell diagonal at one subdivision, then increase grid subdivisions. Compare shared vertices, boundary edges and projected area.',
    figure: 'Element size and shape measure different things',
    ideas: [
      ['Reuse the vertices that join cells', 'To tessellate a rectilinear terrain grid, store each sampled point once and let each cell emit two consistently wound triangles using its four vertex IDs. Either cell diagonal fills the same projected square, but the two assembled surfaces can interpolate different heights if the four heights are not coplanar. For an irregular boundary, constrain required edges and test that cells conform along every shared boundary.'],
      ['Element size and shape measure different things', 'Mesh generation fills a domain subject to geometry and quality criteria. Refinement adds vertices where elements miss a size, error or shape target. For triangles track minimum angle as well as size. For tetrahedra track a volume or dihedral-angle criterion, since a nearly flat tetrahedron can have comparable edge lengths. For scientific meshing, resolve the domain’s interfaces and then compare a quantity of interest across resolutions.'],
      ['Simplify with a topology and error rule', 'An edge collapse merges neighbouring vertices and updates incident faces. A simplifier ranks candidate collapses by a cost such as fitted plane error. Check for changed topology, flipped or degenerate faces, feature loss and surface deviation. A lower face count alone gives no bound on interpolation or simulation error.'],
    ],
    example: ['Generate a 2 m by 2 m terrain tile', 'With two cells along each side, the shared grid has $(2+1)^2=9$ vertex IDs and $2×2^2=8$ triangles. The four outer sides each contain two edges, giving eight boundary edges. The projected triangles cover 4 m². Reversing each cell diagonal preserves these counts while the interior height can change.'],
    exercises: [
      ['A square grid has three cells along each side and shares vertices between adjacent cells. How many distinct vertices does it have?', 'Four vertices along each side give $4\\times4=16$ unique vertices.'],
      ['A square grid has three cells along each side, split into two triangles per cell. How many triangles does it have?', 'Nine cells give $9\\times 2=18$ triangles.'],
      ['Two simulated meshes approximate the same part. The finer one changes the quantity of interest by 8% and your acceptance band is 2%. What can you conclude?', 'The current pair has not met the stated convergence criterion. Examine the sensitive region and refine or improve the model there before using the result as verified.'],
    ],
    sources: [refs.quadtree, refs.delaunayApi, refs.mesh3, refs.collapse],
  }),
  practice({
    id: 'points-to-surfaces', title: 'Reconstruct with uncertain samples',
    intuition: 'A scanner can see the front and sides of a tank but not its back. A reconstruction can fill in the missing patch, so record what came from samples and what came from the model.',
    summary: 'Turn point measurements into an evidence-backed surface estimate.',
    outcome: 'Choose reconstruction checks for gaps, noise, density and normal orientation.',
    minutes: 17, prerequisites: ['half-edge-and-normals', 'nearest-and-range-queries'],
    figure: 'An unseen patch has no direct samples',
    ideas: [
      ['A point cloud samples positions', 'A point cloud stores measured 3D positions without face connectivity. Outliers, occlusion and varying density affect any inferred surface. An unmatched gap can be an unseen part of a solid or a real opening. Keep a coverage or uncertainty record rather than treating every reconstructed patch as measured.'],
      ['Orient neighbourhood normals', 'Estimate a local normal as the direction perpendicular to a local plane fit using nearby samples. A neighbourhood that spans a sharp edge can mix two surfaces. The plane fit gives two possible signs, so orient normals using scanner viewpoints or a consistent propagation process and record ambiguous regions.'],
      ['An unseen patch has no direct samples', 'A **scalar field** assigns one number to every location. Its **level surface** joins the places where that number equals a chosen value, like the surface where a calculated distance is zero. Poisson reconstruction uses oriented input normals to infer a field and then extract a level surface. The cited CGAL method assumes reasonably noise-free samples with consistent normals and no outliers. It can bridge gaps and smooth noise, which can help create a coherent surface but can also close real openings or smooth creases. Compare sensor-facing evidence, held-out distances, angular error and required topology before exporting to a mesh pipeline.'],
    ],
    example: ['A tank with an unobserved back', 'A scan covers only the accessible front and sides. A reconstructed closed back may keep the mesh usable for a volume estimate, but its geometry is inferred. Check deviations on an independent observed strip and collect coverage on the back if the resulting volume matters.'],
    exercises: [
      ['Several nearby scans yield normals pointing both inward and outward on one flat wall. What do you check before reconstruction?', 'Check neighbourhood fits and orient the normals consistently with the scanner-side or surface convention. Opposite signs can conflict in the field fit even when point locations agree.'],
      ['A mesh fits every retained sample to 1 mm. Does that bound the error over an occluded 0.5 m opening?', 'The residual describes the sampled locations. The opening’s reconstruction requires direct observations, a justified prior or explicit uncertainty and an independent geometry check.'],
    ],
    sources: [refs.poisson, refs.mesh, refs.berkeley],
  }),
];
