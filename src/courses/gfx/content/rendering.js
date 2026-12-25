import { code, concept, lesson, practice, worked } from './lesson.js';
import { sources as s } from './sources.js';

export const rasterLessons = [
  lesson('clipping-culling-rasterization', {
    title: 'Clipping, face culling and triangle rasterisation',
    summary: 'Trace visibility and interpolate triangle attributes at a sample.',
    minutes: 45,
    prerequisites: ['cameras-projections-frustums'],
    intuition: 'Colour a triangle on squared paper. Along its edges you must decide for every square whether it belongs. A graphics chip makes that decision many millions of times for each picture.\n\nFirst it throws away what cannot be seen. If this goes wrong, whole pieces of ground blink on and off while the camera moves past them.',
    figureAfter: 'Edge tests produce coverage and weights',
    conceptFigures: {
      'Edge tests produce coverage and weights': ['sample-cover'],
      'Clip edges before dividing': ['near-clip'],
      'Culling needs a declared front face': ['back-faces'],
      'Undo foreshortening for attributes': ['texture-depth'],
    },
    lab: 'edges',
    labPrompt: 'Move the chosen pixel across an edge and watch which of the three numbers changes its sign. Move corner C until the triangle is very thin. Then use four samples and compare the filled area with the true area.',
    labModelNote: 'The triangle is already in pixel coordinates. The lab shows only the edge tests, without depth or colours.',
    concepts: [
      concept('Clip edges before dividing', 'A triangle can reach from in front of the camera to behind it. Leaving it out would tear a hole, and dividing by a distance of zero is impossible. So the part outside the view volume is cut off first. This is called **clipping**.\n\nFor each boundary plane, a simple formula gives a signed value at each corner. It is positive inside and negative outside. If the values at the two ends of an edge are $s_A$ and $s_B$, the edge meets the plane at the share $t=s_A/(s_A-s_B)$ of the way from A to B.\n\nA new corner is placed there, and its colour and other values are mixed in the same proportion. The rest may have four corners and is then split into two triangles. All this happens before the division, so it works even if one end has $w=0$.'),
      concept('Culling needs a declared front face', 'You never see the far sides of a closed hut from outside, because the near sides cover them. **Back-face culling** skips the triangles that face away. For a closed shape this often saves about half of the triangles.\n\nThe chip recognises them by the order of their corners in the picture. You must tell it which order means front. Check this again if the vertical axis is flipped or a model is mirrored.\n\nA thin sheet such as a flag has two visible sides. Switch culling off for it.'),
      concept('Edge tests produce coverage and weights', 'Finding the pixels of a triangle is called **rasterisation**. The test for one point uses the three edges. For edge AB, take the vectors B − A and p − A and form their determinant, which is twice the area of the triangle A, B, p. Its sign tells the side of the edge. In an anticlockwise triangle, with Y pointing up, a point is inside if all three values are positive or zero.\n\nTwo triangles often share an edge. A fixed rule, called the top-left rule, gives a point exactly on that edge to only one of them. Otherwise it would be drawn twice or not at all.\n\nThe same values divided by the determinant of the whole triangle are the **barycentric weights**. They say how much each corner counts at this point, and they add up to 1. With them, colours, depths and other values can be mixed from the corners.'),
      concept('Undo foreshortening for attributes', String.raw`A road that leads away gets narrower in the picture. Its midpoint on the screen is not its midpoint on the ground, because the far half looks shorter. Mixing corner values evenly on the screen therefore gives wrong results.

The repair is to divide by distance first. Let $\lambda_i$ be the weights on the screen, $u_i$ the value at each corner, such as a texture coordinate, and $w_i$ the clip divisors. Then $u=(\sum_i\lambda_i u_i/w_i)/(\sum_i\lambda_i/w_i)$.

Graphics chips do this by default. Switch it off only for things that belong to the screen itself, such as a flat menu. A triangle without area has no weights at all.`),
    ],
    examples: [worked('Repair a sliding texture', 'Take the screen corners A = (0,0), B = (4,0), C = (0,4) and the point (1,1), all in pixels. The parts opposite the corners give the weights (0.5, 0.25, 0.25).\n\nLet the texture coordinate U be (0, 1, 0) at the corners and the clip W be (1, 2, 2). Mixed evenly on the screen, U is 0.25. With the division first it is $0.125/0.75=1/6$. The difference is what makes a texture slide on a steep surface.')],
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
    intuition: 'A painter can start with the mountains and paint the tree on top. A computer draws triangles in any order, so it needs another way to know what lies in front. It writes down the distance for every pixel.\n\nTwo things can still go wrong. A trail painted on the ground flickers when seen from far away. And a thin cloud can make another cloud behind it vanish.',
    figureAfter: 'Depth precision depends on distance',
    conceptFigures: {
      'The depth test resolves opaque visibility': ['depth-picture'],
      'Depth precision depends on distance': ['sign-flicker'],
      'Translucent fragments need content behind them': ['cloud-order'],
    },
    lab: 'depth',
    labPrompt: 'Move the near plane towards the camera and watch where the sign first breaks up. Then repair it in three ways: move the near plane back, use more bits, or widen the gap.',
    labModelNote: 'The lab stores depth in evenly spaced steps. Many programs use floating-point depth instead, with other gaps between the numbers.',
    concepts: [
      concept('The depth test resolves opaque visibility', 'The **depth buffer** keeps one depth for every pixel, or for every sample. At first it holds the value of the far plane, 1. A new piece of surface is drawn only if its depth is smaller than the stored one. Then its colour and its depth replace the old ones.\n\nTrouble starts when two surfaces lie almost at the same distance. Their depths are rounded, and the winner changes from pixel to pixel and from picture to picture. This flicker is called **z-fighting**.\n\nKeep surfaces that are really separate far enough apart. For a marking that lies on the ground, such as a painted line, add a small depth offset that grows with the slope.'),
      concept('Depth precision depends on distance', 'For a perspective camera the stored depth is $z_d=A+B/d$, with $A=f/(f-n)$ and $B=-fn/(f-n)$ in metres. Here $d$ is the distance in front of the camera, and $n$ and $f$ are the near and far planes. A change of one metre changes the depth by $-B/d^2$. At ten times the distance, only a hundredth of the change is left.\n\nWith $n=0.1$ m, $f=1000$ m and 24 bits, one step is about 6 mm at a distance of 100 m, and 0.48 m at 900 m. Moving the near plane out is the first and best repair.\n\nThere is a second one for buffers that store floating-point numbers. Such numbers are packed most closely around zero. **Reversed depth** stores 1 at the near plane and 0 at the far plane, so this extra precision helps the distant surfaces. The start value and the comparison must be reversed too. With evenly spaced steps, reversing changes nothing.'),
      concept('Translucent fragments need content behind them', 'A see-through surface is mixed with whatever is already in the pixel. So everything behind it must be drawn first.\n\nThe usual recipe has three steps. Draw all solid objects. Then draw the see-through ones from back to front. Let them test their depth, so that a tower can hide them, but do not let them write it. A stored depth would block the next layer behind.\n\nSorting whole objects fails when they pass through each other. There are methods that need no order, but they cost more. A leaf with a hard outline is simpler: each pixel is either solid or empty, so it can store depth as usual.'),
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
    intuition: 'Look along a tiled floor. Close to your feet you can count the tiles, and far away they melt into one colour. In a computer picture the far tiles often sparkle instead when the camera moves.\n\nEach far pixel covers many tiles, but the program looks at only one spot. Smoother outlines do not cure this, because the trouble is inside the surface.',
    figureAfter: 'Sample the footprint of a pixel',
    conceptFigures: {
      'Sample the footprint of a pixel': ['pixel-footprints'],
      'Slanted surfaces need directional filtering': ['floor-filters'],
      'Coverage, shading and time need different filters': ['four-samples'],
    },
    lab: 'filter',
    labPrompt: 'Walk forward with one sample per pixel and watch the far tiles. Then try the other filters. Mark pixels in different rows and compare the length and the width of the patch they cover.',
    labModelNote: 'The tile pattern is calculated, not read from an image. The filters copy the idea of mipmaps and anisotropic filtering, not the exact method of a graphics chip.',
    concepts: [
      concept('Sample the footprint of a pixel', 'A picture that is laid on a surface is called a **texture**, and its pixels are called **texels**. One screen pixel covers a patch of the texture, its **footprint**. Close up it is smaller than a texel. Far away it can hold hundreds.\n\nFor the close case, **bilinear filtering** mixes the four nearest texels. For the far case, averaging hundreds of texels each time would be slow. So smaller copies are made beforehand, each with half the width and height. These copies are called **mipmaps**. **Trilinear filtering** reads the two copies that fit best and mixes the results.\n\nFor a square texture whose size is a power of two, all copies together add about a third to the memory. Average the colours as light when you make them, as in the lesson on colour.'),
      concept('Slanted surfaces need directional filtering', 'On a slanted surface the footprint is long and narrow. A mipmap level can only average over squares. A square as long as the footprint blurs far too much across its width. A square as narrow as the footprint misses most of its length.\n\nTake a footprint of 16 × 1 texels. Along its length it needs the fourth smaller copy, because 16 is 2 × 2 × 2 × 2. Across its width it needs the original.\n\n**Anisotropic filtering** takes several small averages along the long direction and mixes them. This keeps more detail and costs more texture reads.'),
      concept('Coverage, shading and time need different filters', 'Smoothing jagged or flickering detail is called **antialiasing**. There are several kinds, because there are several causes.\n\n**Multisample antialiasing** (MSAA) tests the outline and the depth at several places in each pixel, but usually works out the colour only once. It smooths the edges of triangles. It does nothing for a pattern inside them.\n\n**Fast approximate antialiasing** (FXAA) looks for edges in the finished picture and softens them. Thin letters can become blurred.\n\n**Temporal antialiasing** (TAA) moves the samples a little in every picture and combines them over time. It must follow each surface as it moves. When something new comes into view there is no history for it. If the old one is used anyway, a ghost remains.'),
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
    intuition: 'On a hiking map the colour changes exactly at a certain height, even in the middle of a slope. Suppose you could choose colours only at the corners of large triangles. The change would be smeared over the whole slope.\n\nGraphics chips let you run small programs at two points on the way to the picture. This lesson shows what belongs in which program.',
    figureAfter: 'Pass the quantity before mapping it',
    conceptFigures: {
      'Pass the quantity before mapping it': ['shader-stages'],
      'Resolve a band near a sample boundary': ['soft-band'],
    },
    concepts: [
      concept('Pass the quantity before mapping it', 'A **shader** is a small program that the graphics chip runs many times at once.\n\nThe **vertex shader** runs once for each corner. It works out where the corner lies in the picture, and it can hand on other values, such as the height. A value that is the same for the whole draw, such as a matrix, is called a **uniform**.\n\nThe hardware then finds the covered pixels and mixes the values from the corners. A mixed value is called a **varying**. The **fragment shader** runs once for each covered pixel, or fragment, and works out its colour. After that come the depth test and any mixing with what lies behind.\n\nFor a sharp band, hand on the height and choose the colour in the fragment shader. If the vertex shader chooses the colour, only colours can be mixed, and the true border is lost.'),
      concept('Declare the interface and the render target', 'Both programs must agree on what is handed over. In the WebGPU Shading Language (WGSL), each value gets a number, its location, and the position in the picture has a fixed name. In the OpenGL Shading Language (GLSL) ES 3.00, the matching values have the same name, declared as out in one program and as in in the other.\n\nThe library Three.js has its own form, the Three.js Shading Language (TSL). You combine building blocks in JavaScript, and Three writes the shader for the system in use.\n\nThe colour that leaves the fragment shader should be an amount of light if the target encodes sRGB itself. Otherwise the curve is applied twice.'),
      concept('Resolve a band near a sample boundary', 'A hard border flickers when it moves slowly, because each pixel changes all at once. It looks calmer if the pixel on the border takes a colour in between.\n\nThe function **fwidth** tells how much a value changes from one pixel to the next. Use that as the width of the transition, and **smoothstep** to blend across it. The border is then about one pixel wide at every zoom.\n\nThis changes only the drawing, not the data. Look at narrow bands while the view moves, because a band thinner than a pixel can still fade away.'),
    ],
    lab: 'lighting',
    labPrompt: 'Switch on the elevation bands and move the light around the sphere. The stripes stay on the surface and the highlight travels. Decide which of the two depends on the height, and which on the light.',
    labModelNote: 'Here the processor computes the sphere pixel by pixel, in the way a fragment shader would. The code example shows the same division of work on a graphics chip.',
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
    intuition: 'At noon the sun warms the ground more than in the evening. The rays are nearly the same, but in the evening they arrive at a slant and spread over more ground.\n\nThe same idea shades every surface in a computer picture. A second idea makes things shine: a varnished ball shows a small bright spot, and a chalky ball of the same colour does not.',
    figureAfter: 'The cosine term changes with surface tilt',
    conceptFigures: {
      'Start with light arriving from a patch of directions': ['solid-angle'],
      'The cosine term changes with surface tilt': ['lit-hut'],
      'Choose the angular measure for the highlight': ['four-directions', 'lobe-widths'],
    },
    concepts: [
      concept('Start with light arriving from a patch of directions', 'How large does a lamp look from where you are? This is measured by the **solid angle**, the share of your view that it covers. Its unit is the steradian (sr). The whole view in all directions has 4π, or about 12.6 sr. At twice the distance, a small lamp covers a quarter of the solid angle.\n\nTwo quantities describe light. **Radiance** is the light that travels along one direction, in W m⁻² sr⁻¹. Along a clear path it does not get weaker, so a lamp far away looks smaller but not dimmer. **Irradiance** is the light that arrives on a surface from all directions together, in W m⁻².\n\nAn example: a small patch of 0.25 sr straight above a surface has a radiance of 8 W m⁻² sr⁻¹. The irradiance is about 8 × 0.25 = 2 W m⁻². Tilt the surface by 60° and only half remains, because cos 60° = 0.5. [Radiance, irradiance and photometry](#course/electro-optical-infrared-engineering/radiometric-quantities) explains the units further.'),
      concept('The cosine term changes with surface tilt', String.raw`Let $N$ be the direction straight up from the surface and $L$ the direction to the light. Both have length 1. Their dot product is the cosine of the angle between them. It is 1 when the light comes from straight above and 0 when it only grazes the surface. Below zero the light is behind the surface, so use $\max(0,N\cdot L)$.

A matt surface such as chalk or plaster scatters light evenly in all directions. It looks equally bright from every side. This is called **Lambertian** reflection.

A function called the **BRDF**, the bidirectional reflectance distribution function, says how much light goes from one direction into another. For a matt surface it is a constant, $\rho/\pi$ per steradian. Here $\rho$ is the share of light that is reflected. Mixing the normals of the corners makes them a little shorter than 1, so normalise them again in every pixel.`),
      concept('Choose the angular measure for the highlight', String.raw`A shiny surface sends most of the light near the mirror direction. Let $V$ point to the eye. The mirror direction of the light is $R=2(N\cdot L)N-L$. The **Phong** model raises $\max(0,R\cdot V)$ to a power. The higher the exponent, the smaller the bright spot.

The **Blinn–Phong** model uses the direction halfway between light and eye, $H=\operatorname{normalize}(L+V)$, and raises $\max(0,N\cdot H)$ to a power. It is a little simpler to compute.

The two exponents do not mean the same. With equal numbers, the Blinn–Phong spot is wider. Leave out the highlight if the light or the eye is below the surface.`),
      concept('Check vector direction before adjusting gloss', 'Most wrong highlights come from directions that do not belong together. The normal, the light and the eye must all be given in the same frame, either the world or the camera. If they are mixed, the spot slides over the object when it turns.\n\nTo find the mistake, switch off the **ambient light**. This is an even brightness that stands in for all the light that is not computed. Then show the normals as colours: change each part from the range −1 to 1 into 0 to 1 and use it as red, green or blue. Flipped faces are then easy to see.'),
    ],
    lab: 'lighting',
    labOptions: { initialModel: 'blinn-phong' },
    labPrompt: 'Move the light around the sphere and follow the ring that marks the mirror point. Then raise the roughness. Compare the size of the bright spot with the width of the lobe in the second drawing.',
    labModelNote: 'In this mode the roughness slider sets the exponent of the Blinn–Phong model. The link between the two is chosen for teaching and is not measured on real materials.',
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
    intuition: 'A steel spoon has hardly any colour of its own. You see the room in it. A painted wooden spoon looks the same in every room, with a small pale shine.\n\nIf a tower is switched from paint to metal in a 3D program, it may turn almost black. Nothing is broken. A metal shows what is around it, and there may be only one lamp in an empty scene.',
    figureAfter: 'Connect energy units to the material model',
    conceptFigures: {
      'Microfacets give a structured specular lobe': ['microfacets'],
      'Allocate reflection instead of adding arbitrary brightness': ['grazing-angle'],
      'Base colour and environment belong in linear light': ['three-balls'],
    },
    concepts: [
      concept('Connect energy units to the material model', 'A surface cannot send out more light than it receives, unless it glows. This simple rule keeps materials believable in every light.\n\nTake matt paint that reflects half of the light. If 2 W m⁻² arrive, 1 W m⁻² leaves, spread over all directions. Seen from any one direction, the radiance is 2 × 0.5/π ≈ 0.318 W m⁻² sr⁻¹. The π is there because the reflected light is spread over the half of space above the surface, and flat directions count less.'),
      concept('Microfacets give a structured specular lobe', String.raw`**Physically based rendering** (PBR) describes a surface by a few values that have a meaning in the real world. The most important one is roughness.

The idea behind it: a rough surface consists of countless tiny mirrors, called **microfacets**, that are tilted differently. A smooth surface has them all in line. The reflection is $f_s=D(H)F(V,H)G(L,V)/(4(N\cdot L)(N\cdot V))$. $D$ says how many small mirrors face the halfway direction. $F$ is the share that each of them reflects. $G$ accounts for mirrors that stand in each other’s way. $f_s$ and $D$ are given per steradian.

A common choice for $D$ is called GGX. It gives highlights a soft glow around the bright centre. This lesson turns the roughness $r$ on the slider into the value $\alpha=r^2$ in the formula, so that the slider feels even.`),
      concept('Allocate reflection instead of adding arbitrary brightness', String.raw`Look straight down into a lake and you see the bottom. Look across it and you see the sky. Every surface reflects more at a flat angle. This is the **Fresnel** effect.

The common approximation by Schlick is $F=F_0+(1-F_0)(1-V\cdot H)^5$. $F_0$ is the reflection from straight ahead. With metalness $m$ from 0 to 1 and base colour $c$, use $F_0=(1-m)0.04+mc$. Paint reflects about 4% without colour. Metal reflects strongly and in its own colour.

Light that is reflected at the surface cannot also colour the paint below. So the matt part is multiplied by $(1-F)(1-m)$. For pure metal it is zero.

To check the energy, add up the reflection over all outgoing directions, with the cosine. The sum must not exceed 1 in any colour channel. A narrow peak may be higher than 1 per steradian, because it covers only a few directions.

The simple model here breaks the rule at flat angles. For white paint with roughness 0.30 and light at 80° from the normal, the sum is about 1.221. Very rough surfaces have the opposite fault and lose light, because the model leaves out light that bounces between the small mirrors. For exact work, choose a model that accounts for both.`),
      concept('Base colour and environment belong in linear light', 'Paint has a coloured matt part and an almost colourless shine. Metal has only the shine, and it is tinted. This is why metal needs something to reflect.\n\n**Image-based lighting** (IBL) uses a picture of the surroundings as the light. A smooth surface reads one place in it. A rough one averages over a large part.\n\nHandle the colours as before. A base colour image is marked as sRGB. Roughness and metalness are plain numbers and are not. First compute the light, then apply tone mapping, then encode. And do not read measurements from a lit picture: its brightness depends on the lamps, not only on the data.'),
    ],
    lab: 'lighting',
    labOptions: { initialModel: 'pbr' },
    labPrompt: 'Raise the metalness to 1 and watch the coloured part of the sphere disappear. Go back, change the roughness and compare the highlight with the lobe. Then switch on the colour error and compare the sphere at its centre.',
    labModelNote: 'The second drawing shows only one slice through the reflection, so it cannot prove that energy is conserved. The simple model used here can reflect more than it receives when light arrives at a very flat angle. The even fill light is artistic.',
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
