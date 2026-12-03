import { gfxId } from './lesson.js';

export const glossary = [
  [['Raster', 'rasters'], 'An image or field stored as samples on a grid.'],
  [['Texel', 'texels'], 'A single sample in a texture image.'],
  [['Framebuffer'], 'The set of image attachments that receive rendering results, often including colour and depth.'],
  [['Aliasing'], 'A sampling artefact in which a signal appears as a different pattern or frequency.'],
  [['Linear-sRGB'], 'A working RGB colour space using sRGB primaries and white point with a linear light transfer function.'],
  [['sRGB'], 'A standard RGB colour space with a nonlinear transfer curve for stored and displayed colour values.'],
  [['Premultiplied alpha'], 'Storage of each colour channel already multiplied by its alpha coverage.'],
  [['Winding'], 'The order in which a triangle’s vertices are listed, determining its orientation.'],
  [['Normalised device coordinates', 'NDC'], 'Dimensionless coordinates found by dividing clip XYZ by clip W. Their allowed depth range depends on the API.'],
  [['Frustum', 'frustums'], 'A camera’s bounded visible region. For a perspective camera it resembles a truncated pyramid.'],
  [['Barycentric weights', 'barycentric coordinates'], 'Three weights that sum to one and locate a point relative to a triangle’s vertices.'],
  [['Z-fighting'], 'Flickering or interleaved visibility when two surfaces compete for similar quantised depths.'],
  [['Reversed-Z'], 'A depth convention that maps near to the largest depth and far to the smallest, with matching clear and comparison settings.'],
  [['Mipmaps', 'mipmap'], 'Prefiltered lower-resolution copies of a texture used to reduce aliasing when it gets smaller on screen.'],
  [['Varying', 'varyings'], 'Data passed from vertices to the fragment stage, ordinarily interpolated across a primitive.'],
  [['BRDF', 'bidirectional reflectance distribution function'], 'A per-steradian function relating incoming illumination direction to outgoing reflection at a surface.'],
  [['Fresnel factor', 'Fresnel'], 'The fraction of incident light reflected by an interface for a given angle and material pairing.'],
  [['GGX'], 'A microfacet normal distribution commonly used for rough-surface reflection.'],
  [['Bounding volume hierarchy', 'BVH'], 'A tree grouping geometry inside conservative bounds so a query can reject entire subtrees.'],
  [['Axis-aligned bounding box', 'AABB'], 'A box whose intervals align with the coordinate axes.'],
  [['Slerp'], 'Spherical linear interpolation, used for constant angular-speed interpolation between unit quaternions.'],
  [['Instancing'], 'Drawing repeated geometry with shared mesh and pipeline state plus per-instance data.'],
  [['Level of detail', 'LOD'], 'Selection of a representation with suitable detail for the current scale or error budget.'],
  [['Isoline', 'isolines'], 'A line where an interpolated scalar field equals a chosen level.'],
  [['Isosurface', 'isosurfaces'], 'The corresponding equal-value surface in a three-dimensional scalar field.'],
  [['Ray marching'], 'Sampling locations along a ray to estimate an accumulated quantity, such as colour and opacity.'],
  [['Digital elevation model', 'DEM'], 'A regular grid of ground elevation samples with a stated spatial reference and unit.'],
];

const entry = (title, text, id) => ({ title, text, lessonId: gfxId(id) });
export const reference = {
  sheet: [
    entry('Linear colour workflow', 'Decode colour textures, shade and blend in linear light, tone-map as needed, and encode for the target. Keep material data channels and alpha linear.', 'color-spaces-linear'),
    entry('Projection conventions', 'Clip XYZ before dividing by W. WebGL forward NDC depth is −1 to 1 and WebGPU forward NDC depth is 0 to 1. Both use −1 to 1 for NDC X and Y.', 'coordinate-spaces-mvp'),
    entry('Filter by the artefact', 'Use mip and anisotropic filtering for minified textures, MSAA for sample coverage and temporal techniques for frame-to-frame sampling.', 'textures-filtering-aa'),
    entry('Visibility and translucency', 'Draw opaque surfaces with depth writes. For ordinary sorted alpha blending, keep the opaque depth test and turn off new depth writes.', 'depth-buffers-transparency'),
    entry('Audit a scalar view', 'Fix and label the transfer range. Keep contour geometry and numeric values stable when changing lighting. Give missing data and uncertainty separate labels.', 'pointclouds-terrain-uncertainty'),
  ],
  equations: [
    entry('Perspective depth', String.raw`\( z_n=f(d-n)/(d(f-n)) \) for WebGPU forward perspective with near \(n\), far \(f\) and positive distance \(d\) in metres. WebGL NDC uses \(2z_n-1\).`, 'cameras-projections-frustums'),
    entry('Ray–sphere roots', String.raw`\( t=-b\pm\sqrt{b^2-q} \) for a unit ray direction, \( b=(o-c)\cdot d \) in metres and \( q=\|o-c\|^2-r^2 \) in square metres. Keep roots inside the ray interval.`, 'ray-tracing-fundamentals'),
    entry('Projected geometric error', String.raw`\( E=He/(2d\tan(\theta/2)) \) pixels near the centre of a perspective view, with height \(H\) in pixels, error \(e\) and distance \(d\) in metres, and vertical field of view \(\theta\).`, 'gpu-architecture-perf'),
    entry('Volume step opacity', String.raw`\( \alpha=1-e^{-\sigma\Delta\ell} \), where extinction \(\sigma\) is in inverse metres and path step \(\Delta\ell\) is in metres for locally constant extinction.`, 'sciviz-fields-volumes'),
  ],
};
