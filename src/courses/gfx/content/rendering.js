import { code, concept, lesson, practice, worked } from './lesson.js';
import { sources as s } from './sources.js';

export const rasterLessons = [
  lesson('clipping-culling-rasterization', {
    title: 'Clipping, face culling and triangle rasterisation',
    summary: 'Trace visibility and interpolate triangle attributes at a sample.',
    minutes: 45,
    prerequisites: ['cameras-projections-frustums'],
    intuition: 'A triangle straddles the near plane of a moving camera. Discarding it whenever one vertex lies outside makes terrain blink along the cut.',
    concepts: [
      concept('Clip edges before dividing', 'For each homogeneous plane, evaluate a signed linear plane function at the endpoints. If the signed distances are $s_A$ and $s_B$ in clip units, intersection parameter $t=s_A/(s_A-s_B)$ is dimensionless. Insert the interpolated vertex and its attributes, keep the inside polygon, and triangulate if needed. This remains defined for a segment crossing the near plane even when an endpoint has $w=0$.'),
      concept('Culling needs a declared front face', '**Back-face culling** skips triangles facing away from the camera according to the order of their projected corners. Establish front-face orientation in the API’s convention, then verify Y direction and mirrored models. This is a visibility shortcut for consistently wound closed meshes. Use two-sided rendering for a thin sheet if it genuinely has two visible sides.'),
      concept('Edge tests produce coverage and weights', 'For directed edge AB, the edge function is the 2D determinant of vectors B−A and p−A. It has units of pixels squared in framebuffer coordinates. For a counterclockwise triangle in a Y-up plot, nonnegative signs indicate an inside or boundary sample. A top-left convention makes a sample on a shared edge belong to exactly one triangle. Barycentric weights are the opposite-edge determinants divided by the signed full triangle determinant.'),
      concept('Undo foreshortening for attributes', String.raw`Screen weights $\lambda_i$ are dimensionless. For an attribute $u_i$ (such as a dimensionless texture coordinate), use $u=(\sum_i\lambda_i u_i/w_i)/(\sum_i\lambda_i/w_i)$, where $w_i$ are clip divisors. A shader varying normally gets this perspective correction by default. For screen-space UI coordinates, explicit linear interpolation may be appropriate. Degenerate triangles have zero area and cannot supply these weights.`),
    ],
    examples: [worked('Repair a sliding texture', 'Use screen vertices A=(0,0), B=(4,0), C=(0,4) px and sample (1,1) px. The opposite subareas give weights (0.5,0.25,0.25). Let UV’s U channel be (0,1,0) with clip W=(1,2,2). Direct screen interpolation gives 0.25. Perspective-correct interpolation gives $0.125/0.75=1/6$, preventing texture coordinates from drifting on steep camera angles.')],
    questions: [practice('A shared-edge sample passes both closed-triangle edge tests. Why make one test strict?', 'A consistent tie rule accepts it for only one of the two opposing edge orientations. This prevents double blending on shared segments and prevents a crack if neither triangle owned the sample.')],
    check: [
      ['An edge has positive inside value +2 at A and −6 at B. Where does it cross the plane?', ['One quarter of the way from A to B', 'Halfway from A to B', 'Three quarters of the way from A to B'], 0, 'Use 2/(2−(−6)) = 1/4. Half applies to equal magnitudes and three quarters measures from B.'],
      ['Which varying usually needs perspective correction on a sloped textured surface?', ['The constant triangle object ID', 'Texture UV', 'A window-space pixel coordinate'], 1, 'UV belongs to the surface. The ID needs flat interpolation and the pixel coordinate is already in window space.'],
    ],
    sources: [s.realtime, s.gpuRaster, s.webgl],
  }),
  lesson('depth-buffers-transparency', {
    title: 'Depth buffers, Z-fighting and transparency',
    summary: 'Diagnose depth precision and choose depth and compositing policies for layered scenes.',
    minutes: 35,
    prerequisites: ['clipping-culling-rasterization', 'color-spaces-linear'],
    intuition: 'A trail overlay flickers on the terrain when viewed from far away. A translucent cloud layer hides another layer behind it. Both use depth, but they fail at different steps.',
    concepts: [
      concept('The depth test resolves opaque visibility', 'A **depth buffer** remembers the comparison depth of the surface drawn at each sample. A new opaque fragment must win that depth comparison to replace it. With conventional depth, clear to 1, accept the smaller value, and write depth for opaque fragments. Equal or nearly equal quantised depths can alternate winners across pixels or frames. This is Z-fighting. Use non-coplanar geometry for physically separate layers, or a small, slope-aware depth bias for intentional decals.'),
      concept('Depth precision depends on distance', String.raw`For conventional perspective and window depth $z_d\in[0,1]$, $z_d=A+B/d$, with $A=f/(f-n)$, $B=-fn/(f-n)$ in metres and $d$ the positive forward distance in metres. Its slope is $-B/d^2$ per metre. For $n=0.1$ m, $f=1000$ m and an ideal 24-bit fixed-point depth buffer, one step corresponds to about 6 mm at 100 m and 0.48 m at 900 m. Move near outward first. With a floating-point depth buffer, reversed-Z pairs near = 1 and far = 0 with clear 0 and a greater-depth test. Denser floating-point values near zero then counter some far-depth compression. Reversal alone simply reverses a uniformly spaced fixed-point grid.`),
      concept('Translucent fragments need content behind them', 'For standard source-over alpha, first draw opaque objects. Keep depth testing against opaque surfaces, typically disable depth writes for blended surfaces, and draw transparent layers back to front. Object sorting is an approximation when meshes interpenetrate. A binary cutout using a coverage threshold can write depth. Consider order-independent transparency when scene topology prevents a stable sort.'),
    ],
    examples: [worked('Fix two unrelated artefacts', 'For a painted boundary, remove the duplicate surface or use a tested decal bias and a tighter near/far range. For a separate translucent layer, retain the opaque depth test and disable its depth write. Three.js r187 exposes the following controls. Reversed depth for WebGLRenderer needs EXT_clip_control support, so verify the effective mode on the target device.' + code('js', `const decal = new THREE.MeshBasicMaterial({
  polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
});
const cloudLayer = new THREE.MeshBasicMaterial({
  transparent: true, opacity: 0.35, depthTest: true, depthWrite: false,
});`))],
    questions: [practice('Over black, compare a 50% linear red layer in front of a 50% blue layer with the opposite order.', 'Red over blue yields (0.50,0,0.25) in linear RGB. Blue over red yields (0.25,0,0.50). Use the correct layer order before the final display encode.')],
    check: [
      ['Which setting is typically appropriate for a sorted alpha-blended plume layer behind opaque towers?', ['Depth test on, depth write off', 'Depth test off, depth write on', 'Depth test off, depth write off'], 0, 'Opaque depth still occludes plume fragments. Writing transparent depth can prematurely hide later layers, and disabling the test allows the plume to paint through towers.'],
      ['Which combination improves far precision via reversed-Z?', ['Fixed-point depth, reverse comparison alone', 'Floating-point depth, reverse projection and comparison', 'Floating-point depth, keep old projection and clear to zero'], 1, 'The near and far endpoints, clear value and comparison must agree. Floating-point spacing is what yields the practical benefit.'],
    ],
    sources: [s.realtime, s.gpuCoordinates, s.gpuRaster, s.renderer],
  }),
  lesson('textures-filtering-aa', {
    title: 'Textures, mipmaps, filtering and antialiasing',
    summary: 'Match texture filtering and antialiasing to the source of an image artefact.',
    minutes: 40,
    prerequisites: ['clipping-culling-rasterization', 'color-spaces-linear'],
    intuition: 'A steep aerial view makes roof tiles shimmer even after enabling multisampling. The silhouette looks smooth, yet the texture inside it still changes sharply from frame to frame.',
    concepts: [
      concept('Sample the footprint of a pixel', 'A **texel** is one stored sample in a texture. A pixel on screen may show part of one texel or cover many of them. A projected pixel may cover many texels in a distant or slanted surface. Bilinear filtering interpolates a 2 × 2 neighbourhood at one level. A mipmap stores prefiltered levels at successively half width and height. Trilinear filtering blends two bilinearly sampled levels as the footprint changes. For a square power-of-two texture, the full mip chain adds about one third to base storage. Average colour in linear light when creating levels.'),
      concept('Slanted surfaces need directional filtering', 'Screen derivatives of UV estimate the width and orientation of the sample footprint. A 16 × 1 texel footprint spans four powers-of-two along the long axis and none along the short axis. An isotropic mip can suppress noise but blur across the short axis. Anisotropic filtering takes directional samples and preserves more detail at extra sampling cost.'),
      concept('Coverage, shading and time need different filters', 'Multisample antialiasing (MSAA) samples coverage and depth at several positions, often sharing shading work for the covered samples. Texture and procedural shading aliasing still need their own filtering. Fast approximate antialiasing (FXAA) detects edges in a completed image and may blur thin labels. Temporal antialiasing (TAA) jitters samples over frames, reprojects history and rejects invalid history at disocclusions. Incorrect motion or stale history can leave ghosts.'),
    ],
    examples: [worked('Tune the terrain before touching the labels', 'For the 16 × 1 example, compare trilinear and anisotropic sampling while moving the camera. Then add MSAA for silhouettes. Draw labels in a separate pass after temporal accumulation so they stay crisp. Compare the same frame sequence at fixed resolution and measure GPU time before choosing a quality level.')],
    questions: [practice('A 2048 × 2048 RGBA8 texture uses 16 MiB at level zero. Estimate the complete mip chain.', 'The areas form a geometric sequence with ratio 1/4. Multiplying 16 MiB by approximately 4/3 gives 21.33 MiB under tightly packed, uncompressed storage.')],
    check: [
      ['A receding road texture shimmers inside a smooth silhouette. Which first change addresses the steep footprint?', ['More MSAA coverage samples', 'Anisotropic mip filtering', 'More texture contrast'], 1, 'The footprint is long and narrow in texels. MSAA targets coverage and increasing contrast can amplify aliasing.'],
      ['A temporal renderer smears a tower as a moving ridge uncovers it. What evidence should guide the fix?', ['Reprojection and depth history agreement', 'Only the texture base-level dimensions', 'Only the output white point'], 0, 'A disoccluded surface has no matching history. Tag or reject that history using motion and depth consistency.'],
    ],
    sources: [s.sampling, s.texture, s.gpuRaster],
  }),
];

export const shadingLessons = [
  lesson('shaders-vertex-fragment', {
    title: 'Programmable vertex and fragment shaders',
    summary: 'Pass surface data across the programmable stages and implement elevation bands.',
    minutes: 45,
    prerequisites: ['textures-filtering-aa'],
    intuition: 'A ridge needs a band at a real altitude. Colouring the corners of an entire tile first would smear the band across the terrain as triangle colours interpolate.',
    concepts: [
      concept('Pass the quantity before mapping it', 'A shader is a program executed for many data elements. The vertex shader reads vertex attributes, uses draw-wide data such as a matrix uniform, and writes a clip position and interpolated outputs, often called varyings. The rasteriser calculates the varying at each fragment. The fragment shader evaluates colour, and the configured depth, stencil and blend operations determine the stored samples. Compute a sharp band from an interpolated height in the fragment shader.'),
      concept('Declare the interface and the render target', 'WebGPU Shading Language (WGSL) names the position as a built-in and specifies varying locations explicitly. OpenGL Shading Language (GLSL) ES 3.00 uses gl_Position and matching out/in declarations. Three.js Shading Language (TSL) describes shader operations as nodes so Three can generate compatible shader code for its backends. Use linear values for the output to an attachment that encodes sRGB.'),
      concept('Resolve a band near a sample boundary', 'A procedural edge moving subpixel distances may shimmer with a hard step. Use the fragment-stage derivative fwidth of the continuous input to estimate a local transition width and apply smoothstep. Keep stored data values unchanged. Filtering changes the mark’s coverage and readability. Always inspect narrow bands while moving the view.'),
    ],
    lab: 'lighting',
    labPrompt: 'Switch on elevation bands. Move the light around the sphere and compare where the stripes sit with where the highlight travels.',
    labModelNote: 'The sphere is a CPU evaluation of the per-pixel lighting and band functions. The WGSL example shows how to move the same stage responsibilities onto the GPU.',
    examples: [worked('Interpolate height, then colour the sample', 'This shader expects local positions in metres with local Y equal to the terrain elevation for this draw. The 64-byte uniform holds a column-major model–view–projection matrix. Its output is linear colour for an sRGB attachment.' + code('wgsl', `@group(0) @binding(0) var<uniform> mvp: mat4x4<f32>;
struct VertexOut {
  @builtin(position) position: vec4<f32>,
  @location(0) height: f32,
}

@vertex fn vs(@location(0) p: vec3<f32>) -> VertexOut {
  return VertexOut(mvp * vec4<f32>(p, 1.0), p.y);
}

@fragment fn fs(v: VertexOut) -> @location(0) vec4<f32> {
  let tint = smoothstep(119.5, 120.5, v.height);
  return vec4<f32>(mix(vec3<f32>(0.05, 0.21, 0.13),
                       vec3<f32>(0.57, 0.45, 0.17), tint), 1.0);
}`))],
    applications: 'For a Three.js r187 WebGPURenderer scene, use a node material to express the same local-height mapping. Three handles the position transform and rendering output. Plain vec3 constants here are linear working values.' + code('js', `import { MeshBasicNodeMaterial } from 'three/webgpu';
import { mix, positionLocal, smoothstep, vec3 } from 'three/tsl';

const terrainBands = new MeshBasicNodeMaterial();
const t = smoothstep(119.5, 120.5, positionLocal.y);
terrainBands.colorNode = mix(vec3(0.05, 0.21, 0.13), vec3(0.57, 0.45, 0.17), t);
// Assign terrainBands to the mesh whose local Y is elevation in metres.`),
    questions: [practice('The mesh is translated upward by 100 m, but the band stays at the same point on it. How do you make the band world-relative?', 'Compute world height in the vertex stage using the model matrix and pass the result as the varying. Keep clip position computed by the full MVP. Test a vertex whose local height is 20 m and whose world height is 120 m.')],
    check: [
      ['Where should a fragment band threshold be applied to get a location within a large triangle?', ['To the interpolated height in the fragment shader', 'To each vertex before interpolating its colour', 'To raw clip W before perspective division'], 0, 'Use the interpolated field value. Vertex thresholding blends labels instead, and clip W describes a projection divisor.'],
      ['What changes when a single colour limit is a uniform rather than a vertex attribute?', ['It varies by index', 'It is draw-wide data supplied through the uniform interface', 'It must be screen-space interpolated'], 1, 'A uniform is shared across invocations of the draw. Attributes and varyings carry per-vertex or interpolated data.'],
    ],
    sources: [s.gpuRaster, s.wgsl, s.webgl, s.threeRelease, s.tsl],
  }),
  lesson('lighting-phong-blinn', {
    title: 'Lambert, Phong and Blinn–Phong lighting',
    summary: 'Compute local diffuse and specular lighting using vectors in a consistent frame.',
    minutes: 40,
    prerequisites: ['shaders-vertex-fragment', 'color-spaces-linear'],
    intuition: 'A pale painted sphere and a lacquered sphere can have the same base colour. The lacquered one makes the light position much easier to see through a tight highlight.',
    concepts: [
      concept('Start with light arriving from a patch of directions', '**Solid angle** measures how much of your view an object or region covers from a point, in steradians (sr). The same lamp takes up less of that view when it is farther away. A sphere covers 4π sr. Radiance measures power per projected area per solid angle in W m⁻² sr⁻¹. Irradiance measures incident power per surface area in W m⁻². For radiance 8 W m⁻² sr⁻¹ uniformly filling a small 0.25 sr patch nearly centred on the surface normal, irradiance is approximately 8 × 0.25 = 2 W m⁻². Tilting the surface to 60° from the patch centre multiplies this contribution by approximately cos 60° = 0.5. [Radiance, irradiance and photometry](#course/electro-optical-infrared-engineering/radiometric-quantities) explains the units further.'),
      concept('The cosine term changes with surface tilt', String.raw`Let $N$ be the outward normal and $L$ the direction toward the light, both unit vectors in the same frame. Lambertian diffuse reflection uses a constant bidirectional reflectance distribution function (BRDF) $\rho/\pi$ per steradian for dimensionless linear reflectance $\rho$. The incident cosine $\max(0,N\cdot L)$ accounts for the projected area. Normalise interpolated normals before taking the dot product.`),
      concept('Choose the angular measure for the highlight', String.raw`Let $V$ point to the eye, $R=2(N\cdot L)N-L$ be the reflected light direction, and $H=\operatorname{normalize}(L+V)$ be the halfway direction. Phong raises $\max(0,R\cdot V)$ to a dimensionless exponent. Blinn–Phong raises $\max(0,N\cdot H)$ to its own exponent. Both are shape controls in this lesson. Equal exponents give different lobe widths. Skip the lobe when either direction lies below the surface or when the halfway vector is undefined.`),
      concept('Check vector direction before adjusting gloss', 'Choose either world space or view space for all three vectors. A normal and light expressed in different frames can make highlights follow the camera or slide as the object rotates. Suppress the ambient term while debugging and visualise the signed normal channels in RGB, remapping [−1,1] to [0,1]. Ambient fill is a shortcut for unmodelled illumination.'),
    ],
    lab: 'lighting',
    labOptions: { initialModel: 'blinn-phong' },
    labPrompt: 'Move light azimuth while keeping elevation fixed and track the ideal mirror point. Then increase roughness and compare the outgoing-angle slice using its peak and half-peak sample count.',
    labModelNote: 'The roughness slider maps to a Blinn shininess exponent in this mode. It is a teaching mapping and carries no material calibration.',
    examples: [worked('Compare exponents at a normal-facing point', 'Let light incidence be 30° from N and view along N. Then R is 30° from V and H is 15° from N. At exponent 16, Phong gives about 0.100 and Blinn–Phong about 0.574 before scaling. Matching highlighted width near the peak typically needs a larger Blinn exponent. Tune width after verifying frames and directions.' + code('glsl', `// GLSL ES 3.00 helper. N, L and V are unit vectors in one frame.
float blinnTerm(vec3 N, vec3 L, vec3 V, float exponent) {
  if (dot(N, L) <= 0.0 || dot(N, V) <= 0.0) return 0.0;
  return pow(max(dot(N, normalize(L + V)), 0.0), exponent);
}`))],
    questions: [practice('The normal has dot product 0.5 with the light. What is its Lambertian diffuse contribution relative to the same normal facing the light?', 'For the same incident light and reflectance it is half. The BRDF is unchanged and the incident cosine drops from 1 to 0.5.')],
    check: [
      ['Which vector is used directly in the Blinn specular cosine?', ['The halfway vector between light and viewer', 'The reflected light vector', 'The unnormalised incoming light vector'], 0, 'Blinn uses N dot H. Phong uses R dot V. Unit vectors keep vector length from affecting the cosine.'],
      ['A highlight rotates with the camera while the object is stationary and light is world-fixed. What is the first diagnostic?', ['Change the display transfer curve', 'Check the frame and view dependence of every shading vector', 'Increase ambient brightness'], 1, 'Highlights can legitimately move as V changes. A known pose and common-frame vector check distinguishes that motion from a frame error. Colour and ambient adjustments cannot establish frame consistency.'],
    ],
    sources: [s.graphics, s.realtime, s.reflection],
  }),
  lesson('pbr-materials', {
    title: 'Physically based materials and energy conservation',
    summary: 'Evaluate a metallic–roughness microfacet model and trace material colour from storage to output.',
    minutes: 45,
    prerequisites: ['lighting-phong-blinn', 'color-spaces-linear'],
    intuition: 'A metallic tower appears nearly black after switching from a painted material. Its strongest cue is reflected illumination from its surroundings. A single key light may appear in only a small part of the surface.',
    concepts: [
      concept('Connect energy units to the material model', 'The illumination from the lighting lesson provides irradiance in W m⁻². The material distributes that reflected energy by direction through a BRDF in sr⁻¹. For ideal Lambertian paint with reflectance 0.5 and incident irradiance 2 W m⁻², outgoing radiance is 2 × 0.5/π ≈ 0.318 W m⁻² sr⁻¹ in any outgoing direction.'),
      concept('Microfacets give a structured specular lobe', String.raw`**Physically based rendering** (PBR) uses material values that describe how light behaves at the surface. A rough surface spreads a reflection across more directions than a smooth one. The microfacet model treats the surface as many tiny reflecting faces. A microfacet reflection term is $f_s=D(H)F(V,H)G(L,V)/(4(N\cdot L)(N\cdot V))$ for positive cosines. The BRDF $f_s$ and distribution $D$ are in inverse steradians. Fresnel factor $F$ measures reflected fraction by angle and $G$ is dimensionless masking and shadowing. GGX gives the normal distribution a long tail. For the teaching model, perceptual roughness $r$ maps to slope parameter $\alpha=r^2$.`),
      concept('Allocate reflection instead of adding arbitrary brightness', String.raw`With metalness $m$ in [0,1] and linear base colour $c$, use $F_0=(1-m)0.04+mc$ and Schlick Fresnel $F=F_0+(1-F_0)(1-V\cdot H)^5$ componentwise. Weight Lambert diffuse by $(1-F)(1-m)$, so the metallic endpoint has no diffuse term. Energy conservation constrains the hemisphere integral of BRDF times outgoing cosine for fixed incidence to at most one per channel. A tall narrow peak can exceed 1 sr⁻¹. The teaching model combines Schlick-weighted diffuse with single-scattering GGX. Its hemisphere integral can exceed one. With white linear base colour, metalness 0, roughness 0.30 and 80° incidence from the normal, numerical integration gives about 1.221. This is an overshoot of the approximation, even before the image’s heuristic ambient fill. Use an energy-accounted reflectance model for quantitative work. Very rough microfacet models can lose energy unless they account for multiple microfacet scattering.`),
      concept('Base colour and environment belong in linear light', 'A painted dielectric usually has coloured diffuse reflectance and mostly neutral specular reflection. A conductor has tinted specular reflectance. Image-based lighting (IBL) approximates lighting from an environment image. A rough surface integrates a wider range of environment directions. Tag encoded albedo as sRGB, keep roughness and metalness data untagged, and tone-map and encode only after lighting. Avoid interpreting the lit image as a calibrated scalar map.'),
    ],
    lab: 'lighting',
    labOptions: { initialModel: 'pbr' },
    labPrompt: 'At roughness 0.30, toggle the encoded-space error, then increase roughness. Compare the sphere midpoint and the unscaled BRDF lobe values.',
    labModelNote: 'The polar view shows one outgoing-angle slice. It cannot verify hemispherical energy. The heuristic diffuse–GGX combination can exceed one at grazing incidence, and the image includes artistic fill.',
    examples: [worked('Set a correct material colour contract', 'If the texture stores 0.5 in sRGB, the BRDF must see about 0.214 in Linear-sRGB. Mark an ordinary encoded albedo image and let Three decode it. Leave a separate roughness image as data. This example assumes a loaded and prefiltered compatible environment texture is supplied to the scene.' + code('js', `const loader = new THREE.TextureLoader();
const albedo = await loader.loadAsync('tower-base.png');
albedo.colorSpace = THREE.SRGBColorSpace;
const roughness = await loader.loadAsync('tower-roughness.png');
roughness.colorSpace = THREE.NoColorSpace;
const paint = new THREE.MeshStandardMaterial({
  map: albedo, roughnessMap: roughness, roughness: 1, metalness: 0,
});
scene.environment = environmentTexture;`))],
    applications: 'An explicit WGSL pipeline has the same colour contract. This fragment helper expects a texture view in rgba8unorm-srgb format. Its RGB sample is decoded by the texture format, and alpha remains linear. Pass the result to the BRDF. When using an ordinary rgba8unorm view of sRGB data, decode in the shader instead.' + code('wgsl', `@group(0) @binding(0) var albedo: texture_2d<f32>;
@group(0) @binding(1) var albedoSampler: sampler;

fn baseReflectance(uv: vec2<f32>) -> vec3<f32> {
  return textureSample(albedo, albedoSampler, uv).rgb;
}`),
    questions: [practice('Near normal incidence, what changes when metalness goes from 0 to 1 for linear base colour (0.7, 0.3, 0.1)?', 'The baseline Fresnel term moves from (0.04,0.04,0.04) to (0.7,0.3,0.1). The diffuse weight reaches zero, so reflected surroundings dominate the appearance.')],
    check: [
      ['A specular BRDF peak exceeds 1 sr⁻¹. What decides whether reflection conserves energy?', ['Whether the display channel is at most one', 'Whether the cosine-weighted hemispheric integral is at most one', 'Whether each lobe is lower than Lambert’s BRDF'], 1, 'BRDF is a directional density. The integral sets total reflected fraction. Display range and lobe height alone cannot determine it.'],
      ['What should a shader do with base colour sampled from an sRGB-format texture that already decodes on sampling?', ['Use the linear sample directly in the BRDF', 'Apply the sRGB decode to it again', 'Encode it and then evaluate the BRDF'], 0, 'The sample is already in the working transfer domain. Either additional transform would change the reflectance input.'],
    ],
    sources: [s.reflection, s.surface, s.gltf, s.srgb, s.material, s.colour],
  }),
];
