import { code, concept, lesson, practice, worked } from './lesson.js';
import { sources as s } from './sources.js';

export const fieldLessons = [
  lesson('sciviz-fields-volumes', {
    title: 'Scientific visualisation of fields and volumes',
    summary: 'Extract contours, trace streamlines and reason about volume integration and transfer functions.',
    minutes: 45,
    prerequisites: ['shaders-vertex-fragment', 'textures-filtering-aa'],
    intuition: 'A forecaster asks where the modelled temperature crosses 21 °C. A bright highlight attracts attention on the terrain, but only the scalar field and its interpolated crossing answer the question.',
    concepts: [
      concept('March across cells to find a threshold', String.raw`A scalar field assigns a value to each location. An **isoline** joins places with the same value on a map. A 21 °C isoline marks where the model’s temperature crosses 21 °C. For an edge with samples $a,b$ in the same unit as level $c$, use dimensionless $t=(c-a)/(b-a)$ to place the line crossing between edge endpoints. Marching Squares classifies all four corners and joins crossings within each cell. Alternating high and low corners are ambiguous. A bilinear asymptotic decider compares $Q=(a-c)(d-c)-(b-c)(e-c)$, where corners $a,b,d,e$ are ordered around the cell and $Q$ is in squared field units. Use a deterministic tie rule. Nearby levels and finer grids can reveal topology changes.`),
      concept('Extend from contours to surfaces', 'Marching Cubes evaluates eight corners of a grid cube and assembles triangles approximating an isosurface where the interpolated scalar field meets a level. Share edge vertices across adjacent cells and ensure face decisions agree to prevent cracks. Gradients supply normals where the scalar field varies smoothly. Report the grid spacing and interpolation rule because the extracted surface approximates the sampled field.'),
      concept('Vector arrows and streamlines answer different questions', String.raw`A vector field assigns a direction and magnitude. An arrow glyph gives a sampled vector. A streamline integrates $d\mathbf x/ds=\mathbf v(\mathbf x)$ at a frozen time. With $\mathbf x$ in metres and $\mathbf v$ in m/s, integration parameter $s$ is in seconds. A moving parcel in a changing field follows a time-dependent pathline. Seed multiple locations and compare results when halving the integration step. A normalized arrow loses magnitude, so retain a scaled reference arrow or numeric probe.`),
      concept('Ray marching integrates through a volume', String.raw`Sample along a camera ray in metres. A transfer function maps data to colour and extinction coefficient $\sigma$ in m⁻¹. A step of length $\Delta\ell$ metres removes fraction $\alpha=1-e^{-\sigma\Delta\ell}$ from the direct beam through absorption and out-scattering. Front-to-back, add $T\alpha C$ to colour and update remaining transmittance $T\leftarrow T(1-\alpha)$, starting with $T=1$. Here $C$ is the linear sample colour and $T,\alpha$ are dimensionless. Step-size correction keeps a constant medium’s opacity stable. A rendered transfer-function boundary and a measured concentration threshold answer different questions.`),
    ],
    lab: 'fields',
    labPrompt: 'Move the threshold across the field and probe both extrema. Then switch to Jet and enable the Phong relief overlay. Compare the contour geometry, numeric values and perceived boundaries.',
    labModelNote: 'The 64 × 64 field and its gradient are analytic and synthetic. The relief overlay changes display colour only. Marching Squares provides a 2D analogue of isosurface extraction.',
    examples: [worked('Would a bright band be evidence of a front?', 'For a 10 m grid edge with samples 19 and 23 °C, the 21 °C crossing is at 5 m. The computed crossing stays fixed when a light moves or the palette changes. Display the scalar with a fixed-domain Viridis legend and use an outlined contour for the boundary. Probe the values on both sides before interpreting a front.' + code('ts', `function crossing(a: number, b: number, level: number): number | null {
  if ((a >= level) === (b >= level)) return null;
  return (level - a) / (b - a);
}`))],
    questions: [practice('Extinction is 0.1 m⁻¹ over a uniform segment 10 m long. What total opacity should the renderer show?', 'The remaining fraction is $e^{-0.1\u00d710}=e^{-1}\u22480.368$. Opacity is about 0.632. Two 5 m steps give the same total transmittance because their transmittances multiply.')],
    check: [
      ['A contour lies between values 10 and 18 at endpoints 20 m apart. How far from value 10 is a level-12 contour?', ['2 m', '5 m', '15 m'], 1, 'The weight is (12−10)/(18−10)=1/4 of 20 m. 2 m confuses the value difference with distance and 15 m measures from the other endpoint.'],
      ['Which parameter should change when the same uniform medium is rendered with half the ray-march step?', ['Each step’s opacity', 'The extinction coefficient', 'The total opacity after the path'], 0, 'Opacity per step falls according to the exponential relation. The physical coefficient and total path opacity remain constant.'],
    ],
    sources: [s.vtk, s.viridis, s.transport],
  }),
  lesson('pointclouds-terrain-uncertainty', {
    title: 'Terrain, point clouds and visual uncertainty',
    summary: 'Build view-dependent terrain and point displays with trustworthy size, colour and uncertainty encodings.',
    minutes: 40,
    prerequisites: ['sciviz-fields-volumes', 'gpu-architecture-perf'],
    intuition: 'A reviewer must tell whether a modelled aerosol level might cross a study threshold. An oblique view with exaggerated relief and a bright colour band can make one location appear both higher and more certain than the data warrants.',
    concepts: [
      concept('Align terrain and point coordinates before rendering', 'A digital elevation model (DEM) samples ground elevations. Triangulate valid grid cells, preserving holes for no-data locations. Use a tile pyramid with precomputed geometric errors. A point cloud is a collection of locations with optional attributes such as classification or return intensity. A spatial hierarchy allows selective streaming. Keep horizontal and vertical references, scale, unit and local origin visible. Store coordinates relative to a nearby origin before converting them to float32 to preserve small offsets.'),
      concept('Conserve readability through changes in detail', 'A tile selection rule can budget projected deviation while balancing neighbouring resolutions. Skirts hide small cracks by extending tile borders, while stitching connects meshes at a seam. Point thinning should retain roles a user needs to compare, such as sparse ground returns. A pixel-size point splat is a display mark. Supply scale and density so readers do not interpret the mark as the real object extent.'),
      concept('Encode estimate, uncertainty and missingness separately', 'Use a perceptually ordered palette such as Viridis for sequential values with a fixed range and legend units across views. Jet can create lightness reversals. Add contours and a numeric probe for a non-colour route. Report a declared interval and its meaning separately from the value. A threshold between interval bounds is indeterminate under those bounds. Distinguish missing values with a pattern and status, and separate relief lighting from the scalar layer.'),
      concept('Make comparisons reproducible', 'Offer plan and perspective views with a visible vertical-exaggeration setting, and a side profile for height comparison. A perspective screenshot alone hides occluded values. For a data review, log the camera, transfer range, statistic, timestamp and relevant scale. Test colour vision, keyboard flow and the task of comparing two values in both themes.'),
    ],
    examples: [worked('Repair a misleading plume and terrain overlay', 'At a labelled tower the model gives 24 µg/m³ with a supplied interval of [16,32] µg/m³. A 25 µg/m³ study threshold lies within the interval. Report an uncertain crossing and draw the estimate, interval bounds and missing-data marks with distinguishable line styles or explicit labels. At an easting near 4,000,000 m, float32 spacing is 0.25 m. Subtract an origin in double precision before encoding a 0.02 m separation in float32 coordinates.')],
    questions: [practice('The renderer multiplies terrain heights by three and a point cloud still uses its original Y coordinates. Which evidence is invalid?', 'An apparent vertical clearance in the perspective image is invalid because the layers no longer share a consistent display transform. Apply a documented common relative vertical exaggeration or use a 1× view for measurement. The source elevations and logged numeric probe remain in metres.')],
    check: [
      ['An interval of [16,32] µg/m³ accompanies a 24 µg/m³ estimate. What does it imply about a 25 µg/m³ threshold?', ['The estimate proves the value stays below it', 'The maximum proves the value exceeds it', 'The supplied bounds straddle the threshold'], 2, 'The estimate and upper bound answer different questions. Both sides of 25 remain inside the supplied interval.'],
      ['How should a renderer keep centimetre separations near a multi-million-metre easting?', ['Store a local offset after subtracting origin in double precision', 'Upload the absolute easting as float32 then subtract', 'Use a brighter palette near the endpoints'], 0, 'Early recentering preserves small differences. Subtraction after quantisation cannot recover them. Palette choice leaves geometry precision unchanged.'],
    ],
    sources: [s.vtk, s.viridis, s.gpuCoordinates, s.wcag],
  }),
];
