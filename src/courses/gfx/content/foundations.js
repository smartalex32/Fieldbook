import { code, concept, lesson, practice, worked } from './lesson.js';
import { sources as s } from './sources.js';

export const imageLessons = [
  lesson('raster-vector-sampling', {
    title: 'Raster and vector graphics, pixels and sampling',
    summary: 'Choose an image representation, predict aliasing, and budget framebuffer storage.',
    minutes: 30,
    outcome: 'Estimate image storage and explain when a displayed pattern misrepresents the source.',
    intuition: 'Look at a brick wall or a striped shirt in a video call. Sometimes broad, wavy bands appear that are not on the shirt. The camera has too few pixels for such fine stripes.\n\nThis lesson explains where the bands come from, how pictures are stored, and how much memory they need. Later lessons use a small outdoor map called Cascade Basin. Its trails must stay sharp at every zoom, and its background is a photograph.',
    figureAfter: 'A path and a grid answer different queries',
    conceptFigures: {
      'Sampling can turn fine stripes into broad bands': ['alias-wave', 'edge-coverage'],
      'Count samples and attachments': ['frame-bytes'],
    },
    lab: 'alias',
    labPrompt: 'Start with 0.9 stripes per pixel and one sample. Compare the real stripes with the pixels, then move the stripes in small steps. Raise the number of samples and watch the false stripes fade.',
    labModelNote: 'The stripes vary smoothly between black and white. Real textures also contain hard edges, which need more samples.',
    concepts: [
      concept('A path and a grid answer different queries', 'A **raster** is a grid with one value in each cell. The cells of a picture are called **pixels**. A photograph is stored this way, because neighbouring pixels can have nothing to do with each other.\n\nA **vector path** stores a few points and a drawing rule instead. A cubic Bézier curve, for example, keeps four control points and works out a smooth line from them. It can be worked out again for every zoom, so it stays sharp.\n\nA screen has pixels, so both kinds end up as a raster in the end. The memory that receives the finished pixels is called the **framebuffer**.'),
      concept('Sampling can turn fine stripes into broad bands', 'To fill a pixel, the computer reads the scene at one or more places. Each reading is a **sample**. If the samples are too far apart, a fine pattern can look like a coarse one. This is called **aliasing**.\n\nThe rule is short. With one sample per pixel, a pattern must repeat less often than once in two pixels. In symbols, samples that are $Δx$ pixels apart give a rate of $f_s=1/Δx$ samples per pixel. A pattern is safe only below $f_s/2$ repeats, or cycles, per pixel. A wave with 0.75 cycles per pixel looks exactly like one with 0.25 cycles per pixel.\n\nA sharp edge contains very fine detail, so no number of samples is quite enough. Take several samples in each pixel and average them, or blur the shape a little before sampling. Test with stripes in several directions, and also while they move. Then the false bands crawl and are easy to see.'),
      concept('Count samples and attachments', 'The memory for one picture is width × height × bytes per pixel. A colour has red, green and blue, and often **alpha**, which says how opaque the pixel is. Four values with 8 bits each (RGBA8) take 4 bytes. Four values with 16 bits each (RGBA16F) take 8 bytes.\n\nOther things add to the total: a depth buffer, several samples per pixel, and further pictures that wait to be shown. The hardware may also add unused bytes to align the rows.\n\nA screen with twice the pixel density needs four times the pixels for the same window, because both the width and the height double.'),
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
    intuition: 'Mix equal parts of white and black light, and you expect a middle grey. Many programs get a grey that is much too dark. The reason is that the numbers in a picture file are not amounts of light.\n\nThe same mistake gives a white cloud symbol a dark rim on the map, wherever its edge covers only half of a pixel.',
    figureAfter: 'Colour primaries and transfer functions are separate',
    conceptFigures: {
      'Decode once, compute, then encode once': ['stripes-match', 'blend-strips'],
      'Composite coverage in the working space': ['coverage-mix'],
    },
    lab: 'blend',
    labPrompt: 'Compare the two flat colours with the pattern of fine lines between them, best from a few steps away. Then change the shares and the colours, and find the pair with the largest error.',
    labModelNote: 'The lab uses the sRGB curve and ideal colours. A real screen and the light in the room change what you see.',
    concepts: [
      concept('Colour primaries and transfer functions are separate', 'Our eyes notice small differences in dark tones better than in bright ones. Picture files therefore use more of their numbers for dark tones. The curve that turns light into stored numbers is called a **transfer function**.\n\nThe usual standard for screens is **sRGB**. It fixes three things: which red, green and blue are meant, what counts as white, and the transfer function. **Linear-sRGB** uses the same colours and the same white, but its numbers grow in step with the light. Twice the number means twice the light.\n\nThree steps are easy to mix up. Changing to other primary colours is a colour space conversion. Applying the curve is encoding, and undoing it is decoding. Squeezing very bright scenes into the range of a screen is **tone mapping**.'),
      concept('Decode once, compute, then encode once', 'Do all arithmetic with amounts of light. That means: decode the stored colour, mix or light it, and encode the result once at the end.\n\nLet $S$ be the stored value and $L$ the light, both from 0 to 1. To decode, use $L=S/12.92$ for $S≤0.04045$, and $L=((S+0.055)/1.055)^{2.4}$ otherwise. To encode, use $S=12.92L$ for $L≤0.0031308$, and $S=1.055L^{1/2.4}-0.055$ otherwise.\n\nOnly colours have this curve. Alpha, roughness and the directions in a normal map are plain numbers and must not be decoded. Graphics hardware can do both steps for you, when it reads a texture marked as sRGB and when it writes to an sRGB target. Then your own code must not do them again.'),
      concept('Composite coverage in the working space', 'To lay one colour over another, use **alpha**, written $α$: the share of the pixel that the upper colour covers. The result is $L_o=α L_s+(1-α)L_d$. Here $L_s$ is the light of the upper colour, $L_d$ is the light of the colour below, and $L_o$ is the result.\n\nSome images store $α L_s$ instead of $L_s$. This is called **premultiplied alpha**. The multiplication is then already done, and doing it again would make the edge too dark. Always check which kind you have.'),
    ],
    examples: [worked('Repair a dark edge', 'Mix stored white and black at 50%. The stored numbers give $S=0.5$, which is only $L≈0.214$ of the light.\n\nNow mix the light first. That gives $L=0.5$, which is stored as $S≈0.735$, or about 188 of 255. Test both with a grey patch before you adjust any lamps in the scene.' + code('js', `const decode = s => s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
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
    intuition: 'A paper lantern is folded from flat pieces, and yet it looks round. Computer graphics does the same with triangles. Three points always lie in one plane, so a triangle can never be bent.\n\nThe course now builds a small hut. Neighbouring triangles share corners, and it would be a waste to store those corners again and again.',
    figureAfter: 'Indices address full vertices',
    conceptFigures: {
      'Indices address full vertices': ['hut-mesh', 'hard-edge'],
      'Winding determines the face orientation': ['winding-order'],
      'Normal vectors must stay perpendicular': ['stretched-normal'],
    },
    lab: 'mesh',
    labPrompt: 'Walk around the hut with culling on. Then list the front backwards and look for the hole. Switch culling off and compare the light on that face. At the end, average the light over shared corners and judge whether it suits a hut.',
    labModelNote: 'The hut has sharp edges, so averaged light looks wrong on it. On a smooth hill the same averaging hides the triangles.',
    concepts: [
      concept('Indices address full vertices', 'A **mesh** is a surface made of triangles. Each corner is called a **vertex**. It holds a position and often more: the direction the surface faces there, called the **normal**, and the matching place in a picture, called the **texture coordinates** or UV.\n\nAn indexed mesh stores every vertex once. A second list names three vertices for each triangle by their number, or **index**. A shared corner then costs one more index instead of a whole vertex.\n\nTwo triangles can share a vertex only if everything in it agrees. At the edge of a box, the position is the same but the normals differ. That corner must be stored once for each face. The size of the index numbers limits how many vertices one draw can use.'),
      concept('Winding determines the face orientation', String.raw`A triangle has two sides, and the order of its corners tells which one is the front. This order is called **winding**. In this course, corners listed anticlockwise belong to a face that looks at you.

The normal follows from the order. Take the two edges that start at $A$ and form their cross product, a vector that stands square on both: $\mathbf n=\operatorname{normalize}((B-A)\times(C-A))$. Normalising sets its length to 1, so only the direction is left. Swap two corners and the normal points the other way. A triangle with no area has no normal.

To make a mesh of a smooth hill look smooth, add the cross products of all triangles around a vertex and normalise the sum. Larger triangles then count more.`),
      concept('Normal vectors must stay perpendicular', 'A normal stands at a right angle to the surface. The **dot product** checks this: multiply matching parts and add them. The sum is zero for a right angle. For the edge direction (1, 1, 0) and the normal (1, −1, 0) it is 1 − 1 = 0.\n\nNow stretch everything to twice its width. The edge becomes (2, 1, 0). If the normal is stretched too, it becomes (2, −1, 0), and the dot product is 4 − 1 = 3. It is no longer a normal.\n\nThe correct direction is (0.5, −1, 0), because 2 × 0.5 − 1 = 0. The normal had to shrink where the surface grew. The next lesson turns this into a general rule.'),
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
    intuition: '“The café is the second door on the left” only helps if you know where to stand and which way to face. Coordinates have the same problem. Three numbers mean nothing until you say from where they are measured.\n\nA sensor tower is modelled around its own base. Then it is placed on a ridge, and a camera looks at it. The same corner gets new numbers in each step, although the tower does not change.',
    figureAfter: 'Name both frames before multiplying',
    conceptFigures: {
      'Clip coordinates keep the divisor': ['order-matters'],
      'Distinguish conventions from storage': ['ndc-to-pixels', 'memory-order'],
    },
    concepts: [
      concept('Name both frames before multiplying', 'A **frame** is an origin with three axes. This course uses a right-handed world with Y up. Points are written as columns.\n\nA fourth number $w$ is added to every point, so that a move can also be written as a matrix. A point is $(x,y,z,1)$. A direction has $w=0$, because moving a direction does not change it.\n\nTwo matrices follow. The **model matrix** $M$ takes a point from the frame of the object to the world, in metres. The **view matrix** $V$ takes it from the world to the frame of the camera, which looks along −Z. It undoes the placement of the camera, so it is the inverse of the matrix that puts the camera into the world.'),
      concept('Clip coordinates keep the divisor', 'The **projection matrix** $P$ prepares the point for the picture. Together the steps are $p_c=PVMp_l$. The matrix on the right acts first: model, then view, then projection. The order matters, as the flags show.\n\nThe result is in **clip coordinates**. Its fourth number $w_c$ is no longer 1. For a perspective camera it is the distance in front of the camera. Everything outside the picture is cut off here, before any division. A point is inside if $-w_c≤x_c,y_c≤w_c$. For depth, WebGL uses $-w_c≤z_c≤w_c$ and WebGPU uses $0≤z_c≤w_c$.\n\nDividing by $w_c$ gives **normalised device coordinates** (NDC): $(x_c/w_c,y_c/w_c,z_c/w_c)$. They run from −1 to 1 across the picture, whatever its size. The last step stretches them to the pixels of the window.'),
      concept('Transform a normal after the position transform', 'A normal needs its own matrix, as the stretched surface showed. If $A$ is the part of the matrix that turns and stretches, use $A^{-T}n$ and normalise again. $A^{-T}$ is the inverse of $A$ with rows and columns swapped. The inverse shrinks where $A$ stretches.\n\nThis always keeps the right angle, because for a direction $t$ along the surface $(At)^T(A^{-T}n)=t^Tn=0$. A mirror image also reverses the winding, so check the front faces after mirroring. [Translation, composition and inverse](#course/coordinate-systems-transformations/homogeneous-transforms) explains how frames are combined.'),
      concept('Distinguish conventions from storage', 'Libraries differ in small things, and each difference can break a picture. Check four of them separately: whether points are rows or columns, the order of multiplication, the order of the numbers in memory, and where pixel (0, 0) lies.\n\nMemory order does not change the mathematics. The same matrix can be stored row by row or column by column.\n\nWith pixel zero at the top left, use $x_p=(x_n+1)W/2$ and $y_p=(1-y_n)H/2$. $W$ and $H$ are the width and height in pixels, and $x_n$ and $y_n$ are the NDC values. The result can lie anywhere inside a pixel. The lesson on rasterisation shows which pixels are then filled.'),
    ],
    lab: 'mvp',
    labPrompt: 'Move the model along X, compare the world and view positions of the marked corner, and put it back. Then give Camera X and Target X the same new value, so that the camera moves without turning. Which of the two positions changes now? Then switch the clip convention and watch only the third NDC number change.',
    labModelNote: 'The plan is a view from above. The picture shows the edges of the cube, without hiding the ones at the back.',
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
    intuition: 'Hold your thumb at arm’s length and it can hide a whole house. Near things look large and far things look small. A photograph shows the world like this, and a building plan does not.\n\nBoth kinds of picture are useful. A flight over the basin should feel real, so near ridges must look larger. To compare two heights, the scale must be the same everywhere.',
    figureAfter: 'Similar triangles explain foreshortening',
    conceptFigures: {
      'Similar triangles explain foreshortening': ['two-cameras'],
      'Solve depth coefficients from two endpoints': ['depth-curves'],
      'Near and far planes are measurement choices': ['near-far'],
    },
    concepts: [
      concept('Similar triangles explain foreshortening', String.raw`In a **perspective** picture, size shrinks with distance. Twice as far away means half as large. This follows from the two similar triangles in the drawing.

Let $d=-z_v>0$ be the distance in front of the camera in metres. The camera has a vertical field of view $θ$ and an aspect $a=$ width/height. With $k=1/\tan(θ/2)$, the clip coordinates are $(x_c,y_c,w_c)=(kx_v/a,ky_v,d)$. The later division by $w_c$ makes far things small.

An **orthographic** picture has the same scale at every distance. It uses $w_c=1$ and a fixed half-height $h$ in metres: $x_c=x_v/(ah)$ and $y_c=y_v/h$. The space that this camera sees is a box. A perspective camera sees a pyramid without its tip, called the **frustum**.`),
      concept('Solve depth coefficients from two endpoints', 'The picture also needs a depth for every point, to decide what lies in front. WebGPU wants 0 at the near plane and 1 at the far plane. Let $n$ and $f$ be the distances of these planes in metres.\n\nThe matrix can only make $z_c=A d+B$, and this is later divided by $d$. The two conditions $z_n(n)=0$ and $z_n(f)=1$ then give $A=f/(f-n)$, which has no unit, and $B=-fn/(f-n)$ in metres. WebGL uses twice this depth minus one.\n\nFor an orthographic camera the depth is simply $(d-n)/(f-n)$ and grows evenly. In perspective it rises fast at first and then hardly at all. Together with the rows for $x_c$ and $y_c$, this row completes the matrix $P$.'),
      concept('Near and far planes are measurement choices', 'Nothing in front of the near plane or behind the far plane is drawn. It is tempting to set the near plane to a tiny distance so that nothing is lost.\n\nThat has a price. Most of the available depth numbers are then used up close to the camera, and distant surfaces can no longer be told apart. Choose the largest near distance that still shows the closest thing you need. Then set the far plane as the task requires.\n\nMoving the far plane alone does not change the size of anything in the picture.'),
    ],
    lab: 'mvp',
    labOptions: { initialProjection: 'orthographic' },
    labPrompt: 'Compare the cube in both projections. Then move the near plane out to 5 m and watch how much of the cube is left. Follow the third NDC number while you do it.',
    labModelNote: 'At first the cube lies between 4 and 6 m from the camera. Both volumes have the same height at 5 m, so the two pictures can be compared.',
    examples: [worked('Select an orthographic window for a comparison', 'With $a=1$, $h=3$ m, an object at $x_v=1.5$ m lands at $x_n=0.5$, at 5 m and 10 m alike. In perspective at vertical FOV 60°, those coordinates are 0.520 and 0.260. Record view state when asking analysts to compare two scale-dependent images.'), worked('Trace an off-centre vertex to pixels', 'Use WebGPU forward depth, near 1 m, far 9 m, vertical field of view 90°, and an 800 × 400 viewport. Let the model and camera leave the vertex at view coordinates (1, 0.5, −2) m. With aspect 2 and k = 1, clip position is (0.5, 0.5, 1.125, 2), inside the clip volume. Division by W gives NDC (0.25, 0.25, 0.5625). On a top-left-origin viewport, x = 800(1 + 0.25)/2 = 500 and y = 400(1 − 0.25)/2 = 150 pixels in viewport coordinates. Raster sampling and pixel-centre rules follow that mapping.')],
    questions: [practice('For WebGPU forward perspective with near = 1 m and far = 9 m, what is the NDC depth at 3 m?', '$A=9/8$, $B=-9/8$ m. The clip Z coordinate is $(9/8)\u00d73-9/8=2.25$ m. Divide by the clip W of 3 m to get 0.75. Orthographic depth would be $(3-1)/(9-1)=0.25$.')],
    check: [
      ['Which camera preserves equal projected width for two copies at different depths?', ['Perspective with a wider field of view', 'Orthographic at a fixed zoom', 'Perspective with a farther near plane'], 1, 'Orthographic W is constant. Perspective still divides by distance with either field-of-view or clipping adjustment.'],
      ['What happens to conventional perspective far-depth discrimination when a near plane moves from 0.01 m to 1 m?', ['It generally improves for objects that stay visible', 'It stays fixed because far distance is unchanged', 'It improves only for orthographic projection'], 0, 'Moving the near plane out increases the conventional depth slope at distant objects. An orthographic projection distributes depth uniformly.'],
    ],
    sources: [s.gpuCoordinates, s.webgl, s.matrix],
  }),
];
