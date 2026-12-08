import { code, concept, lesson, practice, worked } from './lesson.js';
import { sources as s } from './sources.js';

export const imageLessons = [
  lesson('raster-vector-sampling', {
    title: 'Raster and vector graphics, pixels and sampling',
    summary: 'Choose an image representation, predict aliasing, and budget framebuffer storage.',
    minutes: 30,
    outcome: 'Estimate image storage and explain when a displayed pattern misrepresents the source.',
    intuition: 'The Cascade Basin map needs crisp trail boundaries and a photographic background. Zooming in exposes a grid in the photograph, while the trail can be re-evaluated at the new scale.',
    concepts: [
      concept('A path and a grid answer different queries', 'A **raster** stores a value at each point of a regular picture grid. A photograph is stored this way. An orthophoto needs this representation because adjacent cells can have unrelated values. A vector path stores coordinates and drawing rules. A cubic Bézier segment stores four control points and evaluates a smooth curve before display. Both eventually need pixels on a conventional screen. A framebuffer is the image storage that receives those pixels.'),
      concept('Sampling can turn fine stripes into broad bands', 'A screen spacing $\u0394x$ pixels defines a sample rate $f_s=1/\u0394x$ samples per pixel. A band-limited signal needs frequencies strictly below $f_s/2$ cycles per pixel for unambiguous ideal reconstruction. A hard edge contains higher frequencies, so approximate its pixel coverage by prefiltering or taking several samples per pixel. For one sample per pixel, a 0.75 cycles/pixel sinusoid at integer positions can masquerade as a 0.25 cycles/pixel sinusoid. Check horizontal, vertical and moving diagonal patterns to expose spatial and temporal aliasing.'),
      concept('Count samples and attachments', 'A single tightly packed, single-sample colour target costs width × height × bytes per pixel. Red, green, blue and alpha at 16 bits each (RGBA16F) cost 8 bytes per pixel. Separate depth buffers, extra swapchain images, alignment and multisample storage add to that budget. A 2× device pixel ratio uses 4× as many pixels for the same layout size.'),
    ],
    examples: [worked('Budget a 4K colour target', 'For 3840 × 2160 pixels, one RGBA16F target costs 8,294,400 × 8 = 66,355,200 bytes, or 63.28 MiB (1 MiB = 1,048,576 bytes). Four samples require about 253.13 MiB of colour sample storage before the resolved image. Hardware may compress or tile attachments, so compare this raw budget with measured allocations.')],
    questions: [practice('A legend is redrawn at twice the width and height. Its RGBA8 image originally occupied 1 MiB. What does the new image require?', 'Each axis doubles the sample count. At the same 4 bytes per pixel, the new image occupies 4 MiB. A vector legend can retain its compact path representation even though its raster target grows.')],
    check: [
      ['A repeating texture at 0.75 cycles per pixel is sampled once per pixel. Which lower frequency can appear?', ['0.25 cycles/pixel', '0.50 cycles/pixel', '1.50 cycles/pixel'], 0, 'Subtract a whole sampling frequency and take the absolute value. 0.50 is the Nyquist limit, and 1.50 doubles the input frequency.'],
      ['How much raw sample storage does a 1024 × 512 RGBA16F colour target use at four samples per pixel?', ['2 MiB', '4 MiB', '16 MiB'], 2, 'There are 524,288 pixels, each with four 8-byte samples. 4 MiB counts only one sample and 2 MiB assumes a smaller format.'],
    ],
    sources: [s.graphics, s.sampling, s.gpuRaster],
  }),
  lesson('color-spaces-linear', {
    title: 'Colour spaces, sRGB and linear light',
    summary: 'Decode colour for lighting and compositing, then encode it for display.',
    minutes: 35,
    prerequisites: ['raster-vector-sampling'],
    intuition: 'Half of a pixel is covered by a white cloud symbol over black. An encoded value of 0.5 looks darker than a correctly averaged half-white pixel.',
    concepts: [
      concept('Colour primaries and transfer functions are separate', 'The **sRGB** colour space specifies its red, green and blue reference colours, what neutral white means, and a **transfer function** that maps between the stored numbers and linear light. Linear-sRGB keeps those primaries and white point, with values proportional to linear light. Relative RGB working values are dimensionless. Use a colour-space conversion for different primaries, a transfer function for encoding, and tone mapping to fit a high-dynamic-range image to a display range.'),
      concept('Decode once, compute, then encode once', 'For an encoded channel $S$ in [0, 1], its linear value is $L=S/12.92$ for $S\u22640.04045$, and $L=((S+0.055)/1.055)^{2.4}$ otherwise. To encode, use $S=12.92L$ for $L\u22640.0031308$, and $S=1.055L^{1/2.4}-0.055$ otherwise. Decode base colour before blending, lighting or filtering colour values. Skip colour decoding for alpha, roughness and normal-map channel data. APIs may perform the decode when sampling an sRGB texture and perform the encode when writing an sRGB attachment.'),
      concept('Composite coverage in the working space', 'For straight alpha $\u03b1$ over an opaque background, use $L_o=\u03b1 L_s+(1-\u03b1)L_d$, with $L_s$ foreground, $L_d$ background and $L_o$ result in linear light. Premultiplied alpha stores $\u03b1 L_s$ so the compositor uses it directly. Keep the blend factors consistent with the representation.'),
    ],
    examples: [worked('Repair a dark edge', 'Blending encoded white and black at 50% gives $S=0.5$, which decodes to $L\u22480.214$. Blend their linear values first to get $L=0.5$, then encode to $S\u22480.735$ (about 188/255). Test both with a grey swatch before tuning scene lights.' + code('js', `const decode = s => s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
const encode = l => l <= 0.0031308 ? 12.92 * l : 1.055 * l ** (1 / 2.4) - 0.055;
const edge = encode(0.5 * decode(1) + 0.5 * decode(0));`))],
    questions: [practice('Texture alpha is 0.25 and the red colour channel stores 0.5 in sRGB. What values go into the compositor?', 'Decode red to approximately 0.214 linear. Alpha remains 0.25. For premultiplied storage, store red as $0.214\u00d70.25=0.0535$.')],
    check: [
      ['An sRGB attachment encodes shader output on write. What should the shader return for a linear value of 0.5?', ['0.214', '0.500', '0.735'], 1, 'The attachment will encode 0.5 to about 0.735. 0.214 is a decode of an encoded midpoint. Returning 0.735 would encode twice.'],
      ['Which channel in a material image should use the sRGB transfer function?', ['Roughness', 'Normal X', 'Base colour red'], 2, 'The red base-colour channel is colour information. Roughness and normal components represent parameters and would change meaning if decoded.'],
    ],
    sources: [s.srgb, s.cssColor, s.radiometry, s.colour],
  }),
];

export const geometryLessons = [
  lesson('primitives-meshes', {
    title: 'Geometric primitives, indexed meshes and normals',
    summary: 'Construct an indexed triangle mesh and reason about surface orientation and shared attributes.',
    minutes: 35,
    prerequisites: ['raster-vector-sampling'],
    intuition: 'Two triangles share the same diagonal of a terrain tile. Store each common corner once if its position, texture coordinates and normal agree.',
    concepts: [
      concept('Indices address full vertices', 'A primitive is a point, line or triangle assembled for rendering. An indexed mesh stores vertex attributes such as position, normal and texture coordinates (UVs) in buffers and uses an index list to assemble primitives. A shared position at a hard edge or texture seam needs multiple vertices if its other attributes differ. Index width limits how many vertices one draw can address.'),
      concept('Winding determines the face orientation', '**Winding** is the order in which a triangle lists its corners. Reversing that order flips its normal, the direction perpendicular to the face. The order A, B, C sets the right-handed face normal $\\mathbf n=\\operatorname{normalize}((B-A)\\times(C-A))$. The points and edge vectors are in metres, the cross product in square metres, and the normal has unit length with no unit. Reversing two indices flips the normal. A zero-area face has no normal. For a smooth mesh, add area-weighted face cross products at shared vertices before normalising.'),
      concept('Normal vectors must stay perpendicular', 'A tangent along an edge and a surface normal have dot product zero. For tangent (1, 1, 0) and an unnormalised normal (1, −1, 0), the dot product is 1 − 1 = 0. Stretch X by a factor of two and the tangent becomes (2, 1, 0). Stretching the old normal the same way gives (2, −1, 0), with dot product 4 − 1 = 3. The corrected direction (0.5, −1, 0) gives 2 × 0.5 − 1 = 0. The position-transform lesson generalises that correction.'),
    ],
    examples: [worked('Build an XY tile', 'For A=(0,0,0) m, B=(2,0,0) m, C=(0,3,0) m, the cross product is (0,0,6) m². The face points along +Z. Add D=(2,3,0) m with B,D,C for consistent winding across the diagonal.' + code('js', `import { BufferGeometry, Float32BufferAttribute } from 'three';

const tile = new BufferGeometry();
tile.setAttribute('position', new Float32BufferAttribute([
  0, 0, 0,  2, 0, 0,  0, 3, 0,  2, 3, 0,
], 3));
tile.setIndex([0, 1, 2, 1, 3, 2]);
tile.computeVertexNormals();`))],
    questions: [practice('The second triangle is B,C,D. How will this affect normal averaging?', 'Its cross product points toward −Z. With equal areas the two cross products cancel at B and C, leaving the computed smooth normal undefined. Reverse the second triangle to match the first.')],
    check: [
      ['A cube uses flat face normals and a texture atlas. Can all three faces meeting at a corner share one index there?', ['Yes, since the world position agrees', 'Only if the full vertex attributes agree', 'Yes, if index values use 32 bits'], 1, 'An index selects the whole vertex tuple. Flat faces have different normals, and an atlas can add UV seams. Index width affects capacity only.'],
      ['What normal does a triangle with edges (1,0,0) m and (0,0,2) m produce in that order?', ['(0,1,0)', '(1,0,0)', '(0,−1,0)'], 2, 'X cross Z points toward −Y. +Y reverses the order, while +X lies along the surface.'],
    ],
    sources: [s.graphics, s.triangles, s.mesh],
  }),
  lesson('coordinate-spaces-mvp', {
    title: 'Coordinate spaces and the model–view–projection pipeline',
    summary: 'Trace a mesh point through local, world, view, clip and normalised device coordinates.',
    minutes: 45,
    prerequisites: ['primitives-meshes'],
    intuition: 'A sensor tower is authored at its base. The terrain model places it on a ridge, and two cameras see it from different directions. Keep the asset, placement and camera transforms separate.',
    concepts: [
      concept('Name both frames before multiplying', 'In this course, use column vectors and a right-handed, Y-up world. A local point is $(x,y,z,1)$ in homogeneous form, and a direction uses $w=0$ so translation leaves it unchanged. The model matrix $M$ maps local coordinates to world coordinates in metres. The view matrix $V$ is the inverse of the rigid camera-to-world transform and expresses the world in a camera frame looking down −Z.'),
      concept('Clip coordinates keep the divisor', 'First place the point in the world, then express it in the camera’s frame, then prepare it for clipping. The projection matrix $P$ produces $p_c=PVMp_l$. Multiplication applies the rightmost matrix first. Before dividing, check that $-w_c\u2264x_c,y_c\u2264w_c$, and use $-w_c\u2264z_c\u2264w_c$ in WebGL or $0\u2264z_c\u2264w_c$ in WebGPU. These homogeneous inequalities are valid for the conventional clip volumes. Normalised device coordinates (NDC) are the dimensionless ratios $(x_c/w_c,y_c/w_c,z_c/w_c)$. Viewport mapping scales these ratios to the output rectangle.'),
      concept('Transform a normal after the position transform', String.raw`If the invertible linear part of a transform is $A$, use $A^{-T}n$ for the normal and renormalise. For the earlier X stretch, the inverse divides the X component by two, restoring perpendicularity. In general $(At)^T(A^{-T}n)=t^Tn=0$. A reflection also reverses winding. Review [Translation, composition and inverse](#course/coordinate-systems-transformations/homogeneous-transforms) for frame composition.`),
      concept('Distinguish conventions from storage', 'A row-major printed matrix and a column-major packed buffer may describe the same map. Check vector orientation, multiplication order, memory order and viewport origin independently. For top-left pixel coordinates use $x_p=(x_n+1)W/2$ and $y_p=(1-y_n)H/2$, with dimensions $W,H$ in pixels and NDC ratios $x_n,y_n$. These are continuous viewport coordinates. Sample locations depend on rasterisation.'),
    ],
    lab: 'mvp',
    labPrompt: 'Move the model along X and then move camera X. Compare the world position, view position and the first vertex’s projected X. Switch the depth convention and compare the Z readout.',
    labModelNote: 'The world diagram is a plan view in metres. The camera panel shows clipped cube edges in NDC, with no face culling or depth test.',
    examples: [worked('Follow one tower point through five spaces', `Use a square WebGL camera with 90° vertical field of view, near plane 1 m and far plane 9 m.

| Space | Operation | Point |
| --- | --- | --- |
| Local | Begin with a point on the mesh | (1, 1, 0, 1) |
| World | Model translates by (2, 0, −5) m | (3, 1, −5, 1) |
| View | Camera at (1, 0, 0) m faces −Z. Subtract its position. | (2, 1, −5, 1) |
| Clip | Projection keeps X and Y here. Z becomes −1.25 × (−5) − 2.25 and W becomes −Z of the view point | (2, 1, 4, 5) |
| NDC | Divide each clip coordinate by 5 | (0.4, 0.2, 0.8) |

The clip coordinates satisfy all three WebGL bounds. On an 800 × 800 viewport with a top-left origin this point lands at continuous pixel coordinates (560, 320).`)],
    questions: [practice('Use the worked example’s camera and model placement with the local point (0, 2, 0, 1). What are its normalised device coordinates?', 'World is (2, 2, −5, 1) and view is (1, 2, −5, 1). Projection gives (1, 2, 4, 5) and the divide gives (0.2, 0.4, 0.8).'), practice('A whole scene drifts east when the camera moves east. Which sign should you check first?', 'A camera-only translation of +2 m east needs a view transform translating −2 m east in a parallel world/view basis. Apply it to one fixed point and verify the point moves left in the camera image.')],
    check: [
      ['Which product takes a local column vector to clip space?', ['MVP', 'VMP', 'PVM'], 2, 'The operations are model, view, then projection. Rightmost M acts first. The other products project or transform in the wrong frame.'],
      ['A vertex has clip position (1, 0, −1, 2). Which conventional clip volume accepts it?', ['WebGL only', 'WebGPU only', 'Both'], 0, 'WebGL permits −2 through +2 in clip Z. WebGPU requires Z ≥ 0. Division comes after the clip test.'],
    ],
    sources: [s.gpuCoordinates, s.webgl, s.matrix],
  }),
  lesson('cameras-projections-frustums', {
    title: 'Orthographic and perspective cameras',
    summary: 'Derive camera projections from the view volume and choose near and far planes.',
    minutes: 40,
    prerequisites: ['coordinate-spaces-mvp'],
    intuition: 'An elevation comparison needs a consistent map scale. A fly-through should make nearby ridges appear larger. Both decisions depend on the geometry of the camera projection.',
    concepts: [
      concept('Similar triangles explain foreshortening', 'Set $d=-z_v>0$ for forward view distance in metres. For vertical field of view $\\theta$ and aspect $a=$ width/height, $k=1/\\tan(\\theta/2)$ is dimensionless. Perspective uses $(x_c,y_c,w_c)=(kx_v/a,ky_v,d)$, so the same object spans half as much of the screen at twice the distance. Orthographic projection uses $w_c=1$ and fixed view half-height $h$ metres, so $x_c=x_v/(ah)$ and $y_c=y_v/h$. Its view volume is a box, while the perspective frustum is a truncated pyramid.'),
      concept('Solve depth coefficients from two endpoints', 'With positive near $n$ and far $f$ distances in metres, choose forward WebGPU mapping $z_n(n)=0$ and $z_n(f)=1$. Since perspective division uses $d$, set $z_c=A d+B$, where $A=f/(f-n)$ is dimensionless and $B=-fn/(f-n)$ is in metres. The WebGL forward NDC result is twice the WebGPU depth minus one. Orthographic WebGPU depth is $(d-n)/(f-n)$, and WebGL uses the same affine conversion. These rows combine with the horizontal and vertical rows to form $P$.'),
      concept('Near and far planes are measurement choices', 'Choose the largest near distance that leaves the closest needed feature visible, then bound the far distance by the task. Bringing the perspective near plane very close concentrates available precision near the camera, which makes it harder to distinguish far surfaces. Projection size and depth precision are separate choices. Changing the far plane alone does not change perspective X/Y magnification.'),
    ],
    lab: 'mvp',
    labOptions: { initialProjection: 'orthographic' },
    labPrompt: 'Compare cube edges in both projections, then move the near plane to 5 m. Observe how much of the cube remains and how the depth numbers change.',
    labModelNote: 'At defaults the cube spans 4–6 m of forward view distance. The orthographic box matches the perspective frustum’s height at 5 m.',
    examples: [worked('Select an orthographic window for a comparison', 'With $a=1$, $h=3$ m, an object at $x_v=1.5$ m lands at $x_n=0.5$, at 5 m and 10 m alike. In perspective at vertical FOV 60°, those coordinates are 0.520 and 0.260. Record view state when asking analysts to compare two scale-dependent images.'), worked('Trace an off-centre vertex to pixels', 'Use WebGPU forward depth, near 1 m, far 9 m, vertical field of view 90°, and an 800 × 400 viewport. Let the model and camera leave the vertex at view coordinates (1, 0.5, −2) m. With aspect 2 and k = 1, clip position is (0.5, 0.5, 1.125, 2), inside the clip volume. Division by W gives NDC (0.25, 0.25, 0.5625). On a top-left-origin viewport, x = 800(1 + 0.25)/2 = 500 and y = 400(1 − 0.25)/2 = 150 pixels in viewport coordinates. Raster sampling and pixel-centre rules follow that mapping.')],
    questions: [practice('For WebGPU forward perspective with near = 1 m and far = 9 m, what is the NDC depth at 3 m?', '$A=9/8$, $B=-9/8$ m. The clip Z coordinate is $(9/8)\u00d73-9/8=2.25$ m. Divide by the clip W of 3 m to get 0.75. Orthographic depth would be $(3-1)/(9-1)=0.25$.')],
    check: [
      ['Which camera preserves equal projected width for two copies at different depths?', ['Perspective with a wider field of view', 'Orthographic at a fixed zoom', 'Perspective with a farther near plane'], 1, 'Orthographic W is constant. Perspective still divides by distance with either field-of-view or clipping adjustment.'],
      ['What happens to conventional perspective far-depth discrimination when a near plane moves from 0.01 m to 1 m?', ['It generally improves for objects that stay visible', 'It stays fixed because far distance is unchanged', 'It improves only for orthographic projection'], 0, 'Moving the near plane out increases the conventional depth slope at distant objects. An orthographic projection distributes depth uniformly.'],
    ],
    sources: [s.gpuCoordinates, s.webgl, s.matrix],
  }),
];
