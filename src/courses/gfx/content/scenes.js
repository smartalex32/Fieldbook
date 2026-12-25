import { code, concept, lesson, practice, worked } from './lesson.js';
import { sources as s } from './sources.js';

export const sceneLessons = [
  lesson('ray-tracing-fundamentals', {
    title: 'Ray tracing and the rendering equation',
    summary: 'Find the first ray hit, trace visibility and reflection, and relate those operations to light transport.',
    minutes: 45,
    prerequisites: ['pbr-materials'],
    intuition: 'Can you see the lamp from your chair? You only have to look along one straight line. If something is in the way, you sit in its shadow.\n\nA **ray tracer** builds a whole picture from such questions. It sends a line from the camera through every pixel and asks what it meets first. From there it asks again: can this point see the lamp, and what does it reflect?',
    figureAfter: 'Intersections are constrained by a ray interval',
    conceptFigures: {
      'Spawn independent rays from a hit': ['shadow-rays', 'bending-rays'],
      'Radiance couples every visible surface': ['sample-noise'],
    },
    concepts: [
      concept('Intersections are constrained by a ray interval', String.raw`A **ray** starts at a point $o$ and runs in a direction $d$ of length 1. After $t$ metres it is at $p(t)=o+t d$.

Where does it meet a ball with centre $c$ and radius $r$? Every point of the ball’s surface satisfies $\|p-c\|^2=r^2$. Putting the ray into this gives $t^2+2b t+q=0$, with $b=(o-c)\cdot d$ and $q=\|o-c\|^2-r^2$. If $b^2-q$ is negative, the ray misses. Otherwise there are two answers, the way in and the way out.

Take the smallest answer that lies in the allowed range. A ray that starts inside the ball has only the way out in front of it.

For a triangle, solve $o+td=A+u(B-A)+v(C-A)$ for $t$, $u$ and $v$. It is a hit if $u,v\ge0$ and $u+v\le1$. The numbers $u$ and $v$ are the weights of the corners B and C, as in the lesson on rasterisation. A ray that runs parallel to the triangle has no single answer.`),
      concept('Spawn independent rays from a hit', 'A hit is the start of new questions.\n\nA **shadow ray** runs towards the light. It ends at a nearby lamp, because something behind the lamp cannot cast a shadow. A mirror ray leaves in the direction d − 2(d·N)N, where N is the normal of the surface.\n\nIn glass or water the ray bends. This is **refraction**. **Snell’s law** says n₁ sin θ₁ = n₂ sin θ₂. The angles are measured from the normal, and n is the refractive index, about 1.0 for air and 1.5 for glass. If the law asks for a sine above 1, no light gets out. All of it is reflected, which is called **total internal reflection**.\n\nRounding can place the new start slightly inside the surface, and the ray would hit the surface it comes from. Move the start a tiny distance away from it, to the correct side. The distance must suit the size of the scene.'),
      concept('Check light units along a ray', 'A ray carries **radiance**, in W m⁻² sr⁻¹, as in the lesson on lighting. A surface collects radiance from many directions. Adding it up with the cosine gives irradiance, in W m⁻². The BRDF, in sr⁻¹, turns this back into radiance in the direction of the eye.\n\nSo the units fit together after every bounce. If they do not, a factor is missing. The number in the finished pixel is no longer radiance. It was scaled for the screen and encoded.'),
      concept('Radiance couples every visible surface', String.raw`A red wall gives the white floor beside it a red tint. The floor in turn lights the wall. The light at each place depends on the light at all the others.

The **rendering equation** writes this down for solid surfaces in clear air: $L_o(x,\omega_o)=L_e(x,\omega_o)+\int_{\Omega^+} f_r(x,\omega_i,\omega_o)L_i(x,\omega_i)(N\cdot\omega_i)\,d\omega_i$. In words: the light that leaves the point $x$ towards the eye is its own glow $L_e$, plus all arriving light $L_i$, each part multiplied by the BRDF $f_r$ and the cosine. The integral adds up all directions $\omega_i$ above the surface.

Nobody can follow every direction. **Path tracing** follows random ones and averages the results. A few paths give a grainy picture. Four times as many paths halve the grain. If every path stops after a fixed number of bounces, some light is always missing, however many paths you use.`),
    ],
    lab: 'rays',
    labPrompt: 'Move the light down until a light ray meets an obstacle (Light Y about −5.5 m). Then raise the number of surface hits and follow the path from mirror to mirror. Watch how the number of circle tests grows with each ray.',
    labModelNote: 'The scene is a flat slice, so balls become circles. Every circle is a perfect mirror. A question about the light ends at the lamp.',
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
    intuition: 'Turn your shoulder, and your hand moves too. You do not have to think about the hand. Objects in a scene are linked in the same way: a sensor sits on an arm, and the arm on a mast.\n\nA second kind of order saves work. When you look for your keys in one room, you do not search every drawer of the other rooms. A ray that passes beside a group of objects can skip the whole group.',
    figureAfter: 'A scene graph expresses ownership and placement',
    conceptFigures: {
      'A bounding volume hierarchy groups object bounds': ['group-boxes', 'slab-times'],
      'Build for expected query work': ['quarter-squares'],
    },
    concepts: [
      concept('A scene graph expresses ownership and placement', 'A **scene graph** is a tree of objects. Each child stores its place relative to its parent. Its place in the world is the parent’s world matrix times its own local matrix.\n\nMove the parent and all children follow. Their world matrices must then be worked out again, and so must any boxes that were computed from them.\n\nKeep the shape apart from the place. Fifty towers can share one mesh, and each has its own matrix. Moving one tower then leaves the others alone.'),
      concept('A bounding volume hierarchy groups object bounds', 'Put a simple box around each object. Then put a larger box around each group of boxes, and so on up to one box around everything. This is a **bounding volume hierarchy** (BVH). A ray that misses a box can skip all that is inside.\n\nThe usual box has sides parallel to the axes. It is called an **axis-aligned bounding box** (AABB). The test is quick. For each axis, work out during which stretch the ray is between the two sides. The ray meets the box if all these stretches overlap. If the ray does not move along one axis, it is either between those two sides all the time or never.\n\nLook into the nearer box first. A hit found there can rule out the farther box without opening it.'),
      concept('Build for expected query work', 'Many trees are possible for the same objects. A good one has small boxes that hardly overlap. The **surface area heuristic** (SAH) estimates the cost of a cut: a box with a large surface is hit more often, so few objects should lie in it. In a flat slice, the perimeter takes the place of the surface.\n\nEven a good tree cannot help if all the boxes overlap. The ray must then open nearly all of them.\n\nAn **octree** cuts space itself. Each cube is divided into eight smaller ones wherever there is much inside. This suits large sets of measured points that are loaded piece by piece.\n\nWhen objects move a little, it is enough to adjust the boxes. When they have moved far and the boxes overlap, build the tree again.'),
    ],
    lab: 'rays',
    labOptions: { initialBounds: true },
    labPrompt: 'Look at the dashed boxes and move the aim point towards a gap between the circles. Compare the number of tests with and without the boxes. The first hit must always be the same.',
    labModelNote: 'The boxes are chosen by a rule that tries cuts in both directions. Testing a box and testing a circle are counted separately. The counts are not times.',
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
    intuition: 'On a guided tour the bus should not jerk at every stop, and it should not turn by 340 degrees to face a road that is 20 degrees to the right. A camera that flies through a scene makes both mistakes if you let it.\n\nYou give it only a few places and headings. The computer has to fill in everything between them.',
    figureAfter: 'Separate time mapping from path shape',
    conceptFigures: {
      'Separate time mapping from path shape': ['equal-times'],
      'Read an orientation from its four components': ['half-angles'],
      'Use unit quaternion spherical interpolation': ['short-way'],
    },
    lab: 'path',
    labPrompt: 'Fly along the smooth curve and watch the speed. Then let time follow the distance instead. Next, compare the two ways to turn from 350° to 10°, half a second at a time.',
    labModelNote: 'The flight is seen from above, so one heading angle is enough. A camera that also tilts needs a quaternion.',
    concepts: [
      concept('Separate time mapping from path shape', 'A **keyframe** says where something is at a certain time. The values in between are found by **interpolation**.\n\nStraight lines between the keyframes are the simplest way. The speed is steady on each part, but at every keyframe the direction jumps.\n\nA **spline** is a smooth curve made of several parts. A cubic Hermite spline is given a direction at each keyframe, and neighbouring parts share it. A Catmull–Rom spline works these directions out from the neighbouring points, so you only have to place the points.\n\nA smooth path does not mean a steady speed. The parts can differ in length, and yet each may get the same time. The path and the timing are two separate choices.'),
      concept('Read an orientation from its four components', 'Every turn in space can be described by an axis and an angle. A **quaternion** stores both in four numbers (x, y, z, w). The first three are the axis times the sine of half the angle. The last is the cosine of half the angle.\n\nNo turn at all is q₀ = (0, 0, 0, 1). A turn by +90° about the Y axis is q₁ = (0, √2/2, 0, √2/2), because half of 90° is 45°.\n\nWhy half the angle? To turn a vector, the quaternion is used twice, once on each side. This also means that q₁ and −q₁ make the same turn, since the two minus signs cancel. [Quaternions and shortest-path interpolation](#course/coordinate-systems-transformations/quaternions-and-slerp) goes further.'),
      concept('Use unit quaternion spherical interpolation', String.raw`Three separate angles for heading, pitch and roll are easy to read, but they can fail. In some positions two of the axes line up, and one way of turning is lost. This is called **gimbal lock**. Quaternions do not have the problem.

To go from $q_0$ to $q_1$, use spherical linear interpolation, or **Slerp**. The two quaternions form an angle $\phi=\arccos(q_0\cdot q_1)$. At the share $t$ of the way, add them with the weights $\sin((1-t)\phi)/\sin\phi$ and $\sin(t\phi)/\sin\phi$. The turn then has a steady speed.

Since $q$ and $-q$ are the same orientation, there are two ways to go. If the dot product is negative, change the sign of the second quaternion. That gives the shorter turn. If the angle is almost zero, dividing by its sine is unsafe. Mix the numbers in a straight line and normalise the result.`),
      concept('Decide how a camera should be driven', 'For a steady speed, measure the curve first. Walk along it in many small steps and note the distance travelled. This is an **arc-length table**. To find the camera’s place, look up which point belongs to the distance you want.\n\nUse the time on the clock and not the number of pictures drawn. The flight then takes equally long on a slow and on a fast screen. Decide too what happens if the viewer leaves the page and comes back: the flight can wait, or it can jump ahead.\n\nMotion on the screen makes some people feel ill. Offer still pictures or single steps as well.'),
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
    intuition: 'Suppose you post fifty letters and walk to the postbox with each one alone. The letters are light, and the walking takes all the time. A program that draws fifty thousand small markers one by one has the same problem.\n\nThis lesson shows how to find out what a slow picture is waiting for, and how to carry many things in one trip.',
    figureAfter: 'Instance repeated geometry in spatial chunks',
    conceptFigures: {
      'A frame has overlapping work streams': ['frame-times'],
      'Instance repeated geometry in spatial chunks': ['draw-calls'],
      'Choose level of detail by a screen-space budget': ['coarse-hill', 'error-distance'],
    },
    lab: 'detail',
    labPrompt: 'Move the camera along the terrain and watch where the detail goes. Then allow a larger error and compare the number of triangles. Find out what a taller picture does to the choice.',
    labModelNote: 'Each tile stores its largest height error for every version, as a terrain program would. The lab leaves out gaps between neighbouring tiles.',
    concepts: [
      concept('A frame has overlapping work streams', 'Two processors share the work. The **central processing unit** (CPU) updates the scene and sends commands. The **graphics processing unit** (GPU) carries them out. It handles many corners and pixels at the same time, in groups that move in step. If the members of a group need different branches of a program, the group has to go through all of them.\n\nA screen that shows 60 pictures a second leaves about 16.67 ms for each. The two processors work side by side, so the slower one sets the pace.\n\nMeasure both times separately. A GPU that seems slow may only be waiting for commands. If it is really busy, a common cause is **overdraw**: the same pixel is coloured several times by surfaces that lie behind one another.'),
      concept('Instance repeated geometry in spatial chunks', 'A **draw call** is one command to draw a mesh. Each call has a fixed cost. **Instancing** draws the same mesh many times with one call. It needs a list with the place of every copy.\n\nThe list has a size too. One 4 × 4 matrix with 32-bit numbers takes 64 bytes, so 50,000 of them take 3.2 MB. Sending them again 60 times a second would move 192 MB/s. If the copies do not move, send the list once.\n\nOne call for everything has a drawback: it is drawn even if only a corner of it is in view. So divide the copies into groups by place. A whole group is skipped when its bounding box lies outside the view. This is called **frustum culling**.'),
      concept('Choose level of detail by a screen-space budget', String.raw`A distant hill needs fewer triangles than a near one. Keeping several versions of a shape is called **level of detail** (LOD).

Which version is good enough? Each simpler version differs from the full shape by some distance $e$ in metres. Seen from the distance $d$, this covers about $E=H e/(2d\tan(\theta/2))$ pixels. $H$ is the height of the picture in pixels and $\theta$ is the vertical field of view. Choose the simplest version whose error stays below your limit, for example one pixel. Use the nearest point of the tile for the distance.

Two problems remain. A tile near the limit can switch back and forth, so let it switch back a little later than it switched. And where a fine tile meets a coarse one, gaps can open. The last lesson shows how to close them.`),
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
    intuition: 'You can give a cook one instruction at a time, or hand over a written order for the whole meal. With the written order, the kitchen can check everything first and then work without stopping.\n\nBrowsers offer two ways to talk to the graphics chip. WebGL2 is closer to the first and WebGPU to the second. WebGPU can also use the chip for plain calculations, such as updating a grid of heights before it is drawn.',
    figureAfter: 'Map the same pipeline to different interfaces',
    conceptFigures: {
      'Compute writes data without rasterising triangles': ['work-groups', 'two-buffers'],
    },
    lab: 'compute',
    labPrompt: 'Run the four groups one after another with a single buffer and look for wrong cells. Change the order of the groups. Then use a second buffer and try every order again.',
    labModelNote: 'A real chip runs several groups at the same time, so with one buffer the result can differ from run to run. The lab runs them one by one to make the cause visible.',
    concepts: [
      concept('Map the same pipeline to different interfaces', 'In **WebGL2** there is one set of current settings: the active program, the buffers and textures in use, and the rules for depth and mixing. Each command changes one of them, and a draw uses whatever is set at that moment. A setting left over from earlier is a common mistake.\n\nIn **WebGPU** most settings are fixed together in one object, the **pipeline**. It names the shaders, the layout of the data, and the formats of the pictures it writes to. The browser can check it once, when it is made. If the format or the number of samples changes, you may need another pipeline.\n\nDrawing takes place in a **render pass**. It states which pictures are written, and whether each is cleared or loaded at the start and kept at the end. The commands are recorded by an **encoder** and then submitted together.'),
      concept('Compute writes data without rasterising triangles', 'A **compute pass** runs a shader on data, without triangles or pixels. The runs come in batches called **workgroups**. For a grid of 64 × 64 cells and groups of 8 × 8, start 8 × 8 groups. If the grid does not fit, round up. The runs that fall outside the grid must check their number and do nothing.\n\nOften each cell reads its neighbours. If the results are written into the same buffer, a neighbour may already have its new value. So read from one buffer and write into a second. A **barrier** inside a workgroup makes its own runs wait for each other. It does nothing for the other groups.\n\nEnd the compute pass before a render pass uses the result. State both uses when you create the buffer: written by the compute shader, and read for drawing.'),
      concept('Three.js wraps backend choice', 'The library **Three.js** can use either system. In release r187, WebGPURenderer uses WebGPU where it is available and falls back to WebGL2 for drawing. Import it from three/webgpu, and the shader building blocks from three/tsl. Wait for renderer.init() before you draw for the first time.\n\nThe fallback cannot do everything. Check whether the feature you need, such as compute, is really there. If not, calculate on the CPU, or tell the user that this part is not available.\n\nTwo names have changed. RenderPipeline replaces PostProcessing from r183, and you call its render() after the start-up. Timer replaces Clock, which was marked as outdated in the same release. Call Timer.update() once per step before getDelta(). With connect(document) the timer also takes notice when the page is hidden. For a simple picture you need neither of them.'),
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
