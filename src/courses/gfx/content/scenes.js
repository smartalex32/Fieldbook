import { code, concept, lesson, practice, worked } from './lesson.js';
import { sources as s } from './sources.js';

export const sceneLessons = [
  lesson('ray-tracing-fundamentals', {
    title: 'Ray tracing and the rendering equation',
    summary: 'Find the first ray hit, trace visibility and reflection, and relate those operations to light transport.',
    minutes: 45,
    prerequisites: ['pbr-materials'],
    intuition: 'You can determine whether a tower sees a point light by looking along that one line segment. A ray tracer uses the same question for each image sample and for secondary effects.',
    concepts: [
      concept('Intersections are constrained by a ray interval', String.raw`A ray is $p(t)=o+t d$. Origin $o$ and point $p$ are in metres, $d$ is a unit direction and $t$ is in metres. Substituting into $\|p-c\|^2=r^2$ gives $t^2+2b t+q=0$ with $b=(o-c)\cdot d$ in metres and $q=\|o-c\|^2-r^2$ in m². The discriminant term is $b^2-q$. Choose the smallest root within the ray interval, including the larger root when the ray starts inside. For triangles, solve $o+td=A+u(B-A)+v(C-A)$ for $t,u,v$. Accept $u,v\ge0$ and $u+v\le1$ on a nondegenerate, nonparallel hit. Here $u,v$ are dimensionless barycentric coordinates.`),
      concept('Spawn independent rays from a hit', 'A shadow ray terminates at the light distance for a point light. A farther object cannot occlude that light. A perfect reflection uses the incident-direction formula d−2(d·N)N. Refraction bends the transmitted ray using Snell’s law n₁ sin θ₁ = n₂ sin θ₂, where the indices are dimensionless and angles are measured to the interface normal. When the transmitted sine exceeds one, use total internal reflection. Offset a newly spawned ray on the correct side of the surface using a scale-aware tolerance.'),
      concept('Check light units along a ray', 'The incoming and outgoing ray quantities are directional radiances in W m⁻² sr⁻¹. An angular integral of incident radiance with the surface cosine gives irradiance in W m⁻². In a reflection calculation, multiplying by the BRDF in sr⁻¹ returns radiance. An image pixel stores an encoded or scaled sample according to the camera model.'),
      concept('Radiance couples every visible surface', String.raw`For reflection on an opaque surface in a nonparticipating medium, $L_o(x,\omega_o)=L_e(x,\omega_o)+\int_{\Omega^+} f_r(x,\omega_i,\omega_o)L_i(x,\omega_i)(N\cdot\omega_i)\,d\omega_i$. The three $L$ quantities are radiance in W m⁻² sr⁻¹, $x$ is position in metres, $\omega$ are unit directions, $f_r$ is the BRDF in sr⁻¹ and the solid-angle element is in steradians. Recursive mirror rays model individual perfect paths. Path tracing samples many transport paths to estimate an integral including indirect light. More samples reduce variance, while a finite bounce cap drops longer paths.`),
    ],
    lab: 'rays',
    labPrompt: 'Move the light north or south until a shadow path changes its blocker. Increase the bounce limit and compare the possible path with the number of primitive tests.',
    labModelNote: 'The scene is a planar slice with circular reflectors. Light visibility uses a finite segment. The lab displays paths and intersections for primary, reflected and shadow rays.',
    examples: [worked('Reject the occluder behind the light', 'A ray from the origin along +X meets a sphere centred at (5,0,0) m with radius 1 m. Here $b=-5$ m, $q=24$ m², giving roots 4 and 6 m. The primary hit is at 4 m. A shadow ray ending at a light 3 m away has no hit in its valid interval.')],
    questions: [practice('A ray starts at the centre of a radius-2 m sphere. Which root does it use?', 'Substituting gives roots −2 m and +2 m. The forward interval accepts the positive root, representing the exit hit.')],
    check: [
      ['A point light is 3 m from the surface and the nearest intersection along the shadow ray is 4 m away. Is the surface shadowed by that object?', ['Yes, there is an intersection', 'Only when the surface is metallic', 'No, the hit lies beyond the light'], 2, 'A shadow ray to a point light is a segment. Material metalness does not determine its geometric visibility.'],
      ['An internal ray has n₁ = 1.5, n₂ = 1.0 and incident sine 0.8. What happens?', ['It refracts with sine 0.8', 'It undergoes total internal reflection', 'It refracts with sine about 0.53'], 1, 'Snell’s law would require a transmitted sine of 1.2. The 0.53 answer swaps the indices, and 0.8 assumes no index change.'],
    ],
    sources: [s.shapes, s.transport, s.reflection],
  }),
  lesson('scene-graphs-bvh', {
    title: 'Scene graphs, bounding volume hierarchies and octrees',
    summary: 'Maintain hierarchical transforms and measure geometric pruning separately from transform inheritance.',
    minutes: 40,
    prerequisites: ['ray-tracing-fundamentals'],
    intuition: 'A sensor head follows its tower base, while a ray that stays outside the valley can skip every tower. The software needs one relationship for placement and another for spatial queries.',
    concepts: [
      concept('A scene graph expresses ownership and placement', 'A parent world matrix times a child local matrix gives the child world matrix. If a parent moves, update descendant world matrices and any derived world bounds. Store mesh geometry in a reusable shared resource. Keep per-object placement and visibility separate so moving one instance leaves the original geometry intact.'),
      concept('A bounding volume hierarchy groups object bounds', 'A **bounding volume hierarchy** (BVH) groups objects into nested bounds. If a ray misses a box around a whole group, it can skip testing everything inside. Ray tests against an axis-aligned bounding box (AABB) intersect the ray’s parameter interval with one interval for each axis slab. A direction component of zero either misses that slab or leaves the running interval unchanged. A missed node skips its entire subtree. Visit the nearer child first so a hit can shorten the query interval for the farther child.'),
      concept('Build for expected query work', 'The surface area heuristic (SAH) uses child bound area ratios and primitive counts as a proxy for expected traversal cost, assuming uniformly distributed rays. In 2D use perimeter ratios for the analogous slice. A balanced tree can make a selective query cheap, but overlapping bounds can still force work proportional to all primitives. An octree subdivides 3D space into eight regions per internal node and is useful for streamed point data. Refit bounds after modest motion. Rebuild when overlap and traversal costs rise.'),
    ],
    lab: 'rays',
    labOptions: { initialBounds: true },
    labPrompt: 'Inspect the dashed bounds and move the ray from the middle of the scene toward a gap. Compare the primitive and box counters while confirming the hit stays identical.',
    labModelNote: 'The 2D tree tests candidate splits on both axes using a perimeter cost. Counters separate box tests from primitive tests and do not represent GPU frame time.',
    examples: [worked('Compare work after identifying the same hit', 'For 16 primitives, a brute-force query checks all 16. A selective hierarchy that checks 4 circles and 7 boxes saves 75% of primitive tests. To claim a speed improvement, additionally measure traversal cost and memory traffic. Test rays through an empty region, through a dense region and starting inside a bound.')],
    questions: [practice('A non-moving tower has an animated arm. Which changes must reach the acceleration structure?', 'Recompute the arm world transform and conservative bounds. Update its leaf and ancestor bounds. Keep the static tower mesh buffer unchanged. Rebuild the relevant hierarchy when refits make child bounds overlap excessively.')],
    check: [
      ['A ray has zero X direction and origin X is outside the box interval. What does the slab test conclude?', ['X slab is always satisfied', 'The box is missed', 'The ray enters at X = 0'], 1, 'The X coordinate never changes. If it starts outside, it stays outside. The slab would be satisfied only if the origin were already inside.'],
      ['When can a BVH closest-hit query still test most primitives?', ['When many node bounds overlap the ray', 'Whenever a balanced tree exists', 'Only when its root bounds miss the ray'], 0, 'Overlap limits pruning. Balancing controls depth, and a root miss avoids all primitive tests.'],
    ],
    sources: [s.bvh, s.object, s.realtime],
  }),
  lesson('animation-interpolation', {
    title: 'Keyframes, splines and quaternion interpolation',
    summary: 'Design a camera path with predictable motion and orientation between keyframes.',
    minutes: 35,
    prerequisites: ['scene-graphs-bvh', 'cameras-projections-frustums'],
    intuition: 'A fly-through passes smoothly between surveyed waypoints. At one keyframe, an interpolated heading spins the long way across north and the camera surges through a curve.',
    concepts: [
      concept('Separate time mapping from path shape', 'A keyframe records state at a time. Interpolating position on a straight segment gives constant velocity there, with a velocity jump when the next segment changes direction. A cubic Hermite spline uses endpoint positions and tangents to match first derivatives across segments when their time-scaled tangents agree. A Catmull–Rom spline estimates tangents from neighbours. Even a smooth path can have uneven speed when advanced in raw parameter steps.'),
      concept('Read an orientation from its four components', 'Use (x, y, z, w), with vector part xyz along the axis scaled by sine of half the angle, and scalar part w equal to cosine of half the angle. An identity orientation has q₀ = (0, 0, 0, 1). A +90° turn about Y has q₁ = (0, √2/2, 0, √2/2). A rotation applies q on one side of a vector and its inverse on the other. Negating both factors cancels the signs, so q₁ and −q₁ make the same turn. For more on this representation, see [Quaternions and shortest-path interpolation](#course/coordinate-systems-transformations/quaternions-and-slerp).'),
      concept('Use unit quaternion spherical interpolation', String.raw`Euler parameterisations can lose a degree of freedom at a particular orientation, called gimbal lock. Unit quaternions encode rotations, with $q$ and $-q$ representing the same orientation. For shortest-path spherical linear interpolation (Slerp), negate the second quaternion when the dot product is negative. For the corrected dot, $\phi=\arccos(q_0\cdot q_1)$ is a quaternion-space angle in radians. Blend with weights $\sin((1-t)\phi)/\sin\phi$ and $\sin(t\phi)/\sin\phi$, where $t$ is dimensionless progress. Near $\phi=0$, use a normalised linear blend to avoid division by a small sine. Treat positions and rotations independently.`),
      concept('Decide how a camera should be driven', 'An approximate arc-length lookup table in metres lets a path use travelled distance as an input. Use the animation timestamp to sample the path consistently across refresh rates. When a tab resumes, choose whether to pause elapsed time or jump to the timeline state. Give the viewer a static or step-through alternative to automatic motion.'),
    ],
    examples: [
      worked('Find the halfway orientation and distance', 'The quaternion-space angle between q₀ and q₁ above is 45°. Slerp at half progress uses equal weights sin(22.5°)/sin(45°), giving (0, sin 22.5°, 0, cos 22.5°) ≈ (0, 0.383, 0, 0.924). The physical rotation is +45° about Y. Position has its own mapping. If spline parameters 0, 0.5 and 1 land 0 m, 2 m and 10 m along the path, equal parameter increments travel 2 m then 8 m. Half distance is 5 m, which needs a parameter between 0.5 and 1.'),
      worked('Keep a comparable tour across display refresh rates', 'Interpolate between two unit quaternions and sample a Three.js Catmull–Rom curve by approximate arc length. Capture the initial keyframes so evaluating the same time twice has the same result.' + code('js', `const curve = new THREE.CatmullRomCurve3(waypoints);
function seek(elapsedSeconds) {
  const u = THREE.MathUtils.clamp(elapsedSeconds / 8, 0, 1);
  camera.position.copy(curve.getPointAt(u));
  camera.quaternion.copy(startOrientation).slerp(endOrientation, u);
  camera.updateMatrixWorld();
}`))],
    questions: [practice('From identity to a +60° turn about Y, what is the shortest-path midpoint quaternion in (x, y, z, w) order?', 'It represents +30° about Y, so it is (0, sin 15°, 0, cos 15°) ≈ (0, 0.259, 0, 0.966).'), practice('What is the halfway heading from 350° to 10° under a shortest 20° yaw change?', 'It passes through 0°. Linear interpolation of the two displayed degree values gives 180°, which takes the long turn. Require explicitly authored intermediate keys if the long turn is desired.')],
    check: [
      ['Two unit quaternions have a negative dot product. What preserves the endpoint and chooses the shorter interpolation arc?', ['Negate the second quaternion before Slerp', 'Negate just its scalar component', 'Invert the rotation matrix'], 0, 'Antipodal unit quaternions describe the same orientation. Partial negation and inversion generally change the rotation.'],
      ['How do you improve speed consistency along a spline whose parameter advances unevenly in space?', ['Use constant raw parameter increments', 'Drive distance through an arc-length lookup', 'Use fewer saved waypoints'], 1, 'Equal distance steps approximate constant speed. Raw parameter steps do not generally cover equal distances, and changing waypoint count changes the curve.'],
    ],
    sources: [s.graphics, s.motion, s.wcag],
  }),
];

export const gpuLessons = [
  lesson('gpu-architecture-perf', {
    title: 'GPU architecture, instancing and level of detail',
    summary: 'Diagnose slow frames, batch repeated meshes and select detail using projected error.',
    minutes: 45,
    prerequisites: ['scene-graphs-bvh', 'textures-filtering-aa'],
    intuition: 'Fifty thousand repeated tower markers are slow even when each mesh contains few triangles. Repeating the same geometry across separate draw calls makes the processor and driver handle the same setup many times.',
    concepts: [
      concept('A frame has overlapping work streams', 'The central processing unit (CPU) updates the scene and submits draws. The graphics processing unit (GPU) executes many vertices and fragments in groups. Divergent branches can reduce throughput when grouped invocations take different paths. Dense overdraw increases shading and memory traffic. A 60 Hz display allows about 16.67 ms per frame. Time CPU submission and GPU execution independently, account for overlap, and distinguish a busy GPU from one waiting for commands.'),
      concept('Instance repeated geometry in spatial chunks', 'Instancing reuses geometry and pipeline state while varying per-instance transforms or attributes. A 4 × 4 float32 matrix costs 64 bytes, so 50,000 matrices cost 3.2 MB before other attributes. Updating them at 60 Hz would move 192 MB/s before overhead. Keep static transforms resident. Partition instances into chunks so conservative frustum culling can remove offscreen chunks. An aggregate mesh bound controls object-level culling.'),
      concept('Choose level of detail by a screen-space budget', String.raw`Level of detail (LOD) uses simpler geometry when projected error is small. For perspective near the view centre, a world-space geometric error $e$ metres at distance $d$ metres projects to approximately $E=H e/(2d\tan(\theta/2))$ pixels for viewport height $H$ pixels and vertical field of view $\theta$. Use a conservative near distance to the tile for selection. Add hysteresis or transition blending to keep detail from flipping around a threshold, and address cracks between differently simplified neighbours.`),
    ],
    examples: [worked('Replace one draw per sensor', 'First benchmark identical views and shaded pixels. Then batch identical opaque markers by spatial chunk. Explicitly update the bound after changing transforms if the existing bound may be stale.' + code('js', `const markers = new THREE.InstancedMesh(geometry, material, points.length);
const transform = new THREE.Matrix4();
points.forEach(({ x, y, z }, index) => {
  markers.setMatrixAt(index, transform.makeTranslation(x, y, z));
});
markers.instanceMatrix.needsUpdate = true;
markers.computeBoundingSphere();
scene.add(markers);`))],
    questions: [practice('At 1080 px height and 60° vertical FOV, what screen error does a 0.25 m LOD deviation create at 250 m?', '$E\u22481080\u00d70.25/(2\u00d7250\u00d70.577)=0.94$ px. That passes an approximate 1 px budget for this view. Test the nearest visible section of the tile before switching in production.')],
    check: [
      ['What result supports a CPU submission bottleneck hypothesis?', ['Frame time falls when draw calls fall and shaded pixels stay similar', 'Frame time falls only when fragment resolution drops', 'GPU time rises after adding more overdraw'], 0, 'Holding the fragment workload roughly fixed isolates the submission change. Resolution or overdraw sensitivity instead points toward a GPU-side contributor.'],
      ['What changes if the viewport becomes twice as tall at the same camera pose?', ['Projected error halves', 'Projected error in pixels stays fixed', 'Projected error in pixels doubles'], 2, 'The screen-space estimate scales with pixel height. Keep the target error in pixels and adjust LOD thresholds for the new viewport.'],
    ],
    sources: [s.realtime, s.instance, s.gpuPipeline],
  }),
  lesson('webgl-webgpu-apis', {
    title: 'WebGL2, WebGPU and compute passes',
    summary: 'Translate rendering concepts between browser APIs and design a render–compute workflow.',
    minutes: 40,
    prerequisites: ['gpu-architecture-perf', 'shaders-vertex-fragment'],
    intuition: 'A terrain viewer needs one pass to update a scalar grid and a second pass to render it. Explicit resource usage and pass boundaries make the data dependencies visible.',
    concepts: [
      concept('Map the same pipeline to different interfaces', 'WebGL2 operates on a context with current program, vertex array, texture bindings and fixed-function blend/depth settings. A WebGPU pipeline combines shader entry points, a compatible binding layout, vertex layouts, raster state and target formats. A render pass specifies its attachments and load/store operations. Encoders record commands for later queue submission. Changing an attachment format or sample count may require a matching pipeline.'),
      concept('Compute writes data without rasterising triangles', 'A **compute pass** runs a shader on data. It starts batches of shader runs called **workgroups**. For a 64 × 64 grid and 8 × 8 local workgroups, dispatch 8 × 8 workgroups. For nonmultiples use ceiling division and guard the global IDs against the grid dimensions. Use separate input and output buffers if each update reads neighbours. End the compute pass before consuming its output in a later render pass, and declare the usages and binding layouts that support both. A workgroup barrier only synchronises invocations within that group.'),
      concept('Three.js wraps backend choice', 'The r187 WebGPURenderer uses WebGPU when available with a WebGL2 fallback for compatible rendering features. Native compute requires a suitable backend, so feature-detect the required capability and provide a CPU fallback or a documented unavailable state. Use the r187 three/webgpu and three/tsl entry points. Await renderer.init() before first render. RenderPipeline is the replacement name for PostProcessing from r183, and Timer replaces the Clock deprecated in that release. For post-processing, call RenderPipeline.render() after initialisation. For animation, call Timer.update() once per step before reading getDelta(). Calling connect(document) opts into visibility handling. A normal direct draw needs only the renderer.'),
    ],
    examples: [worked('Move a single triangle into a Three render pass', 'This r187 example builds a vertex buffer and issues a direct draw after initialisation. Render again after resizing or changing the view. For a long-lived app, handle initialisation errors and dispose the geometry, material and renderer when the view closes.' + code('js', `import * as THREE from 'three/webgpu';

const renderer = new THREE.WebGPURenderer({ antialias: true });
await renderer.init();
renderer.setSize(640, 360);
document.body.append(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, 640 / 360, 0.1, 20);
camera.position.z = 3;
const geometry = new THREE.BufferGeometry();
geometry.setAttribute('position', new THREE.Float32BufferAttribute([
  -1, -0.5, 0,  1, -0.5, 0,  0, 0.75, 0,
], 3));
scene.add(new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color: 0x4a90b5 })));
renderer.render(scene, camera);`))],
    questions: [practice('For a 65 × 66 grid with 8 × 8 local workgroups, how many groups and invocations are needed?', 'Use 9 × 9 = 81 groups. They run 5184 invocations, of which 4290 cover valid cells. Bounds checks exclude 894 invocations. Keep the guard even when dispatch sizes often divide evenly.')],
    check: [
      ['Which configuration belongs in a WebGPU render pipeline descriptor?', ['Current mouse position', 'Colour target format and sample count', 'The label text of the current scene'], 1, 'Target format and samples must agree with the render attachments. Interaction and text can change through data or a separate layer.'],
      ['How should a compute neighbourhood update avoid reading partly updated values from other workgroups?', ['Use the same buffer and add a local barrier', 'Use independent input and output for the pass', 'Increase workgroup count without changing storage'], 1, 'A separate output removes cross-group read-after-write dependence within the pass. A local barrier cannot order other workgroups.'],
    ],
    sources: [s.gpuPipeline, s.wgsl, s.webgl, s.webgpu, s.renderer, s.threeMigration, s.renderPipeline, s.timer],
  }),
];
