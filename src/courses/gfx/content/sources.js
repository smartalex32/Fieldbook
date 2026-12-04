const source = (id, title, url) => ({ label: id + ' · ' + title, url });
const three = 'https://github.com/mrdoob/three.js/blob/r187/src/';
const gpu = 'https://www.w3.org/TR/2026/CRD-webgpu-20261116/';

export const sources = {
  graphics: source('GFX-01', 'Marschner and Shirley, Fundamentals of Computer Graphics, 5th ed., chs. 3–8 and 10–14 (bibliographic reference)', 'https://www.routledge.com/Fundamentals-of-Computer-Graphics/Marschner-Shirley/p/book/9780367505035'),
  realtime: source('GFX-02', 'Akenine-Möller et al., Real-Time Rendering, 4th ed., chs. 2–6, 9 and 19 (bibliographic reference)', 'https://www.realtimerendering.com/'),
  reflection: source('GFX-03', 'Pharr, Jakob and Humphreys, PBRT, 4th ed., §9.6 Roughness Using Microfacet Theory', 'https://pbr-book.org/4ed/Reflection_Models/Roughness_Using_Microfacet_Theory'),
  radiometry: source('GFX-03', 'PBRT, 4th ed., ch. 4 Radiometry, Spectra, and Color', 'https://pbr-book.org/4ed/Radiometry,_Spectra,_and_Color'),
  transport: source('GFX-03', 'PBRT, 4th ed., §13.1 The Light Transport Equation', 'https://pbr-book.org/4ed/Light_Transport_I_Surface_Reflection/The_Light_Transport_Equation'),
  shapes: source('GFX-03', 'PBRT, 4th ed., §6.2 Spheres and §6.5 Triangle Meshes', 'https://pbr-book.org/4ed/Shapes'),
  surface: source('GFX-03', 'PBRT, 4th ed., §4.3 Surface Reflection and BRDF conservation', 'https://pbr-book.org/4ed/Radiometry,_Spectra,_and_Color/Surface_Reflection'),
  triangles: source('GFX-03', 'PBRT, 4th ed., §6.5 Triangle Meshes', 'https://pbr-book.org/4ed/Shapes/Triangle_Meshes'),
  bvh: source('GFX-03', 'PBRT, 4th ed., §7.3 Bounding Volume Hierarchies', 'https://pbr-book.org/4ed/Primitives_and_Intersection_Acceleration/Bounding_Volume_Hierarchies'),
  sampling: source('GFX-03', 'PBRT, 4th ed., §8.1 Sampling Theory', 'https://pbr-book.org/4ed/Sampling_and_Reconstruction/Sampling_Theory'),
  texture: source('GFX-03', 'PBRT, 4th ed., §10.4 Image Texture', 'https://pbr-book.org/4ed/Textures_and_Materials/Image_Texture'),
  gpuCoordinates: source('GFX-04', 'W3C WebGPU, 16 November 2026 CRD, §3.3 Coordinate Systems', gpu + '#coordinate-systems'),
  gpuRaster: source('GFX-04', 'W3C WebGPU, §23.2 Render Pipeline, clipping, interpolation and rasterisation', gpu + '#render-pipeline'),
  gpuPipeline: source('GFX-04', 'W3C WebGPU, §10 Pipelines and §16 Compute Passes', gpu + '#pipelines'),
  wgsl: source('GFX-04', 'W3C WebGPU Shading Language, pipeline stages and shader interfaces', 'https://www.w3.org/TR/WGSL/#shader-interface'),
  tsl: source('GFX-05', 'Three.js r187 TSL exports', three + 'Three.TSL.js'),
  threeRelease: source('GFX-05', 'Three.js r187 release, 30 October 2026', 'https://github.com/mrdoob/three.js/releases/tag/r187'),
  threeMigration: source('GFX-05', 'Three.js migration guide, 182 → 183 and 186 → 187', 'https://github.com/mrdoob/three.js/wiki/Migration-Guide#182--183'),
  renderer: source('GFX-05', 'Three.js r187 Renderer, init, render, coordinates and reversed depth', three + 'renderers/common/Renderer.js'),
  renderPipeline: source('GFX-05', 'Three.js r187 RenderPipeline', three + 'renderers/common/RenderPipeline.js'),
  timer: source('GFX-05', 'Three.js r187 Timer, update and visibility handling', three + 'core/Timer.js'),
  webgpu: source('GFX-05', 'Three.js r187 WebGPURenderer and WebGL2 backend selection', three + 'renderers/webgpu/WebGPURenderer.js'),
  matrix: source('GFX-05', 'Three.js r187 Matrix4, makePerspective and makeOrthographic', three + 'math/Matrix4.js'),
  colour: source('GFX-05', 'Three.js r187 ColorManagement, Linear-sRGB working space and transfer functions', three + 'math/ColorManagement.js'),
  material: source('GFX-05', 'Three.js r187 MeshStandardMaterial, map and roughnessMap contracts', three + 'materials/MeshStandardMaterial.js'),
  mesh: source('GFX-05', 'Three.js r187 BufferGeometry, indices and computeVertexNormals', three + 'core/BufferGeometry.js'),
  object: source('GFX-05', 'Three.js r187 Object3D, local and world matrices', three + 'core/Object3D.js'),
  motion: source('GFX-05', 'Three.js r187 Quaternion, slerp and shortest-path sign correction', three + 'math/Quaternion.js'),
  instance: source('GFX-05', 'Three.js r187 InstancedMesh, instanceMatrix and aggregate bounds', three + 'objects/InstancedMesh.js'),
  vtk: source('GFX-06', 'Schroeder, Martin and Lorensen, VTK Textbook, 4th ed., chs. 5–7, data, visualisation algorithms and examples', 'https://vtk.org/vtk-textbook/'),
  webgl: source('GFX-07', 'Khronos WebGL 2.0 and OpenGL ES 3.0.6, §§2.13, 2.18 and ch. 3, viewport, clipping and rasterisation', 'https://registry.khronos.org/OpenGL/specs/es/3.0/es_spec_3.0.pdf'),
  srgb: source('GFX-08', 'ICC, How to interpret the sRGB color space, transfer functions', 'https://www.w3.org/Graphics/Color/srgb.pdf'),
  cssColor: source('GFX-08', 'W3C CSS Color 4, sample sRGB transfer code', 'https://www.w3.org/TR/css-color-4/#color-conversion-code'),
  gltf: source('GFX-11', 'Khronos glTF 2.0, metallic–roughness material and BRDF Appendix', 'https://github.com/KhronosGroup/glTF/blob/main/specification/2.0/Specification.adoc'),
  viridis: source('GFX-09', 'Smith and van der Walt, Matplotlib Viridis reference samples', 'https://github.com/matplotlib/matplotlib/blob/main/lib/matplotlib/_cm_listed.py'),
  wcag: source('GFX-10', 'W3C WCAG 2.2, 1.4.1 Use of Color, 2.1.1 Keyboard and 2.5.7 Dragging Movements', 'https://www.w3.org/TR/WCAG22/'),
};

export const sourceDocuments = [
  ['How to use these sources', 'Read the named sections beside each lesson. The code examples target Three.js r187. Figures, numerical cases and Cascade Basin data are original synthetic teaching material. The listed commercial books establish syllabus scope. Standards, open books and tagged source code support technical verification.'],
  ['Bibliography', Object.values(sources).map(({ label, url }) => '- [' + label + '](' + url + ')').join('\n')],
  ['Conventions and verification', 'The examples use a right-handed Y-up scene, a camera looking along negative view Z, column vectors and metres. Near maps to depth zero in the forward-depth examples. WebGL maps NDC depth from [−1, 1] to window depth [0, 1], while WebGPU starts at [0, 1]. Decode sRGB base colour exactly once before evaluating lighting. Normals, roughness and metalness are data channels. The interactive labs use deterministic CPU models, and the shaders and Three.js calls are study examples for a separate graphics project.'],
];
