import { item } from './lesson.js';

export const unitAssessments = {
  images: {
    title: 'Budget and composite a map layer',
    description: 'Use a 1024 × 1024 overlay to compare a path and raster at 1× and 2× scale. Save a linear-grey fixture with expected bytes and displayed RGB.',
    task: 'Use a 1024 × 1024 RGBA8 overlay with one diagonal path at scales 1× and 2×. Render a 50% white coverage sample on black and save the displayed channel and target-byte calculation.',
    criteria: ['Compare the line at matched logical size.', 'Check the linear blend is 0.5 and its encoded sRGB channel is near 0.735.'],
    questions: [
      item('memory', 'raster-vector-sampling', 'A 1024 × 1024 RGBA8 target is replaced by a 2048 × 2048 RGBA16F target. By what factor does storage grow?', ['2×', '4×', '8×'], 2, 'Pixel count grows by four and bytes per pixel by two.'),
      item('coverage', 'color-spaces-linear', 'A 50%-covered white path is composited over black in a reference screenshot. Which stored sRGB channel is the expected output?', ['0.214', '0.500', '0.735'], 2, 'Average linear values to get 0.5, then encode that once.'),
    ],
  },
  geometry: {
    title: 'Place a mesh in two camera views',
    description: 'Build a two-triangle tile, verify winding and trace one corner through the two projection conventions. Record X/Y as well as depth.',
    task: 'Start with the two-triangle XY tile in the mesh lesson. Use a fixed orthographic camera and the perspective settings in the off-centre worked example. Submit a table of view, clip, NDC and viewport values for one corner.',
    criteria: ['Verify both triangles have the intended normal.', 'Match a hand calculation for clip depth and X/Y in each convention.'],
    questions: [
      item('position', 'coordinate-spaces-mvp', 'A corner is one metre right of its local origin. The model moves 2 m right and the camera 3 m right, with aligned frames. What is view X?', ['0 m', '3 m', '6 m'], 0, 'The model gives world X = 3 m and the view transform subtracts the camera coordinate.'),
      item('camera', 'cameras-projections-frustums', 'The tile must retain its apparent width when the camera moves along Z. Which camera change fits that goal?', ['Raise perspective FOV', 'Use orthographic projection at fixed bounds', 'Lower the perspective near plane'], 1, 'Orthographic scale has no perspective divide by distance.'),
      item('orientation', 'primitives-meshes', 'One of two equal-area triangles is wound backwards. What happens to the shared area-weighted normal?', ['Its inputs cancel', 'It doubles', 'It rotates into the plane'], 0, 'Equal opposite cross products cancel. Fix the index order before normalising.'),
    ],
  },
  raster: {
    title: 'Diagnose three artefacts in a fly-through',
    description: 'Reproduce a near-plane pop, far-depth flicker and slanted-texture shimmer. Change one rendering setting at a time and capture the three independent checks.',
    task: 'Use the cube’s near-plane control to isolate clipping. For depth and texture, use two nearly coincident surfaces and an oblique checkerboard. Record a before and after for one clipped edge, one depth conflict and one minified pattern.',
    criteria: ['Hold camera and geometry fixed while varying depth or filter settings.', 'Name which stage each fix changes and explain any artefact that persists.'],
    questions: [
      item('clip', 'clipping-culling-rasterization', 'One tower triangle vertex lies outside the near plane. How should the pipeline handle the triangle?', ['Discard the entire triangle', 'Keep the clipped inside polygon', 'Divide each point by W and keep all of it'], 1, 'Clip in homogeneous space and retain the inside geometry.'),
      item('precision', 'depth-buffers-transparency', 'A needed ground surface starts at 10 m. Which near plane gives better conventional far precision while retaining that surface?', ['0.01 m', '0.1 m', '1 m'], 2, 'All three retain 10 m. The farthest near plane gives the best depth slope among these choices.'),
      item('shimmer', 'textures-filtering-aa', 'A steep ground texture shimmers inside stable triangle silhouettes. Which filtering choice targets that footprint?', ['Anisotropic mip sampling', 'Opaque depth writes', 'More vertex indices'], 0, 'The road texture minifies unequally along its axes, which directional filtering addresses.'),
    ],
  },
  materials: {
    title: 'Repair a shaded terrain mark',
    description: 'Render a height band with known elevations, then set up a diffuse and specular material sample using a verified linear workflow.',
    task: 'Use the 120 m terrain band with a triangle spanning local Y = 119 to 121 m. Compare the lighting lab’s linear setting and encoded-space error. Submit the expected band position and values for the midpoint blend.',
    criteria: ['Separate local elevation from world elevation when translating the triangle.', 'Check the linear and encoded values against their different numeric contracts.'],
    questions: [
      item('stage', 'shaders-vertex-fragment', 'The band must follow a 120 m world elevation through a tile’s interior. What should reach the fragment shader?', ['An interpolated world elevation', 'An interpolated colour chosen at vertices', 'The vertex buffer index'], 0, 'The threshold must act on the interpolated value in the same reference frame as 120 m.'),
      item('normal', 'lighting-phong-blinn', 'The light direction uses world coordinates and the normal uses view coordinates. Which fix is appropriate?', ['Use the same frame for both and normalise', 'Raise the Blinn exponent', 'Apply a tone curve to both vectors'], 0, 'Dot products need a common frame. Appearance adjustments cannot repair a basis error.'),
      item('metal', 'pbr-materials', 'How should a metalness-1 material handle a decoded base-colour texture?', ['Use it as tinted F₀ and suppress diffuse', 'Re-encode it for the BRDF and add diffuse', 'Treat it as roughness and leave F₀ white'], 0, 'The metallic endpoint uses base colour for specular reflectance and zero diffuse weight.'),
    ],
  },
  scenes: {
    title: 'Verify an animated ray-query scene',
    description: 'Trace a reference shadow segment on an animated scene before and after adding a hierarchy. Include a geometry change and compare hit identity and query counts.',
    task: 'Start with the default sixteen-circle scene. Trace it with both methods, then move the aim or the light and repeat. If you animate a circle in your own copy, update the leaf and ancestor bounds before querying it.',
    criteria: ['Record the hit ID and distance for both traversals in both runs.', 'Compare circle and box work separately and explain the effect of moving geometry.'],
    questions: [
      item('light', 'ray-tracing-fundamentals', 'A nearest hit on a light ray is at 8 m. The light is at 6 m. What is the result?', ['Occluded', 'Unoccluded', 'Uncertain without the roughness'], 1, 'The hit falls beyond the shadow-ray interval.'),
      item('update', 'scene-graphs-bvh', 'A moving child leaves its previous world bounding box. What should update before the next query?', ['The affected leaf and ancestor bounds', 'Only its texture coordinates', 'Only the scene’s root transform'], 0, 'The hierarchy must conservatively enclose current geometry to prune safely.'),
      item('camera', 'animation-interpolation', 'The tour needs equal distance per second around a curve. What should drive position?', ['Equal advances in time mapped to path length', 'Equal advances in raw curve parameter always', 'Equal rotation angle per frame'], 0, 'Arc-length mapping ties elapsed time to travelled distance.'),
    ],
  },
  gpu: {
    title: 'Budget a render and compute frame',
    description: 'Compare individually submitted and instanced towers, then plan a compute-to-render data handoff. Record frame time distribution, resolution, counts and the tested backend.',
    task: 'Start with the runnable Three.js triangle and duplicate it into a fixed 16 × 16 tile grid. Compare individual meshes sharing geometry with an instanced mesh. Keep a fixed view, backend and viewport. Record draw count and several warmed frame times when a renderer is available, or do a dry-run draw-count and dispatch calculation.',
    criteria: ['Use the same visible instances and target size in both cases.', 'Separate measured observations from expected draw counts and explain the compute-to-render ordering.'],
    questions: [
      item('batch', 'gpu-architecture-perf', 'What helps retain culling for an instanced valley covering many view regions?', ['One huge batch with one bound', 'Spatial chunks with conservative bounds', 'Uploading positions separately for every triangle'], 1, 'Chunk bounds permit rejection of invisible sets while retaining draw-call savings.'),
      item('compute', 'webgl-webgpu-apis', 'A grid of 18 × 17 uses 8 × 8 workgroups. How should it dispatch?', ['2 × 2 groups with no guard', '3 × 2 groups with a guard', '3 × 3 groups with a guard'], 2, 'Ceiling division gives 3 in each direction. Guard out-of-range IDs.'),
    ],
  },
  fields: {
    title: 'Audit a plume and terrain comparison',
    description: 'Use a fixed palette domain, a contour test and an interval readout. Compare two views and record which quantities survive camera and relief changes.',
    task: 'Use the scientific field lab’s default data and record one numeric probe, then toggle relief or choose another palette and record it again. For the capstone fixture, mark one sample missing and record which contour cells lose support.',
    criteria: ['Keep the palette domain and contour threshold explicit.', 'Show that present numeric samples are stable and missingness stays separate.'],
    questions: [
      item('contour', 'sciviz-fields-volumes', 'The same sampled values and threshold switch from Viridis to Jet. What should happen to contour geometry?', ['It follows the brightest hue band', 'It remains at the same crossing positions', 'It drops to the grid-cell centres'], 1, 'Contour crossings depend on numeric values and interpolation. The palette only controls encoding.'),
      item('missing', 'pointclouds-terrain-uncertainty', 'A terrain tile has missing concentration samples. How should the viewer show them?', ['Use the lowest valid scalar colour', 'Label missing values and use a distinct pattern', 'Replace them with the global average'], 1, 'Missingness is a separate status. Encoding it as a valid scalar changes the meaning of the map.'),
    ],
  },
};

export const capstone = {
  id: 'gfx-cascade-basin-capstone',
  title: 'Build a Cascade Basin terrain and plume viewer',
  description: 'The scored questions check planning decisions. Use the criteria to review the implementation and its evidence.',
  task: `Build a small Three.js r187 viewer for a **synthetic environmental-monitoring dataset**. Keep the plume a supplied illustrative field used to compare views. Provide a runnable URL or a local launch recipe.

Use a 64 × 64 grid with 10 m sample spacing. Let indices i and j run from 0 to 63, east and south respectively. Place the samples at X = 10(i−31.5) m and Z = 10(j−31.5) m. Define elevation as 120 + 45 exp(−((i−24)²+(j−20)²)/160) metres. Centre the scene on a local metre origin and put elevation on Y. Place towers at (12,16), (24,20), (32,30), (46,38) and (52,42), or expand with a documented deterministic placement for a performance comparison.

Use a frozen synthetic aerosol concentration of 8 + 24 exp(−((i−42)²/140+(j−31)²/60)) µg/m³. To build an optional 3D volume, multiply the excess over background by exp(−(h−25)²/400), where h is metres above local ground. Give each estimate a supplied illustrative interval ±6 µg/m³ and use 25 µg/m³ as a study threshold. Treat the frozen field as fully valid for contour verification. In a separate missing-data fixture, mask (i,j) = (38,31) without changing the DEM, and omit contour interpolation through cells that use the masked sample. On the unmasked row j = 31, linear interpolation crosses 25 µg/m³ about 0.532 m east of column 35. Include a DEM mesh, shared instanced markers, a fixed Viridis scale, the 25 µg/m³ isoline and distinguishable interval bounds. Offer a scale-preserving plan view and a 3D view with explicit elevation scale, plus keyboard-reachable probes. Use a WebGPU-capable Three renderer and document runtime capability checks and any compatible WebGL2 path.

For a fixed plan-view test, use an 800 × 800 viewport, camera at (0,500,0) m looking at the origin with view-up (0,0,−1), orthographic bounds ±320 m and near/far at 1 m and 600 m. Sample (32,32) maps to (406.25,406.25) in top-left viewport coordinates, before pixel rounding.

Submit dataset generation and launch instructions, a trace of one projected point and contour edge, a screenshot or exported probe table, and a reproducible before/after measurement of whichever performance change you chose. Include the device, backend, pixel dimensions, camera pose, input counts and timing method.`,
  criteria: [
    'Generation produces 4096 grid vertices if no cells are missing. The DEM peak is 165 m at (24,20), and a tower placed there uses that base elevation.',
    'Reference CPU and rendered stage coordinates agree for one point. The recorded test names the clip convention and the viewport origin.',
    'Instance data and bounds agree with tower placement. Report draw counts and frame measurements using the same view before and after batching or changing LOD.',
    'The centre concentration at (42,31) is 32 µg/m³, and the unmasked row-31 crossing is within 0.01 m of the reference. Palette, light and camera changes preserve the underlying numeric geometry.',
    'Estimate and bounds have distinct labels or marks. A 24 µg/m³ estimate with ±6 µg/m³ remains indeterminate at 25 µg/m³. Supply a keyboard probe and a missing-data state.',
  ],
  questions: [
    item('camera', 'cameras-projections-frustums', 'Which view best supports comparing two terrain distances at a constant map scale?', ['Orthographic plan view', 'Perspective fly-through', 'Perspective with a very small near plane'], 0, 'Fixed orthographic bounds preserve scale with depth.'),
    item('thermal-band', 'sciviz-fields-volumes', 'What should be invariant when relief lighting is toggled?', ['Highlight direction', 'Contour positions from the same samples', 'The lobe’s specular intensity'], 1, 'The contour is geometric output from the underlying data, independent of lighting.'),
    item('uncertainty', 'pointclouds-terrain-uncertainty', 'The estimated concentration is 24 ± 6 µg/m³. What should be recorded at the 25 µg/m³ threshold?', ['Definitely below', 'Definitely above', 'Bounds straddle the threshold'], 2, 'The interval covers 18 through 30 µg/m³ and spans the threshold.'),
    item('backend', 'webgl-webgpu-apis', 'What is the appropriate evidence that a required WebGPU feature works for the viewer?', ['A browser brand name', 'A runtime feature check and a passing fixture on the selected backend', 'A library migration guide alone'], 1, 'Feature availability varies by backend, device and platform. Verify the actual execution path.'),
  ],
};
