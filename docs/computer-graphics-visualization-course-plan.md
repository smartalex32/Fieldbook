# Computer Graphics & Visualization course plan

## Audience and scope

`gfx` teaches STEM professionals and software developers to reason about a rendered image from its data and mathematical conventions, diagnose image and performance defects, and build a scientific viewer with reproducible evidence. Entry knowledge is JavaScript, arrays, algebra, basic trigonometry, vector arithmetic and matrix multiplication. The study sequence starts at image and geometry foundations, continues through applied rasterisation and shading, and ends with advanced ray queries, GPU execution and scientific visualisation.

The Batch 6 preflight supplies the 18 specialist topics, four labs, 3 groups, 7 units and Cascade Basin capstone. The course uses the brief’s defaults for audience, international English, SI units and end-to-end authoring without a plan-only checkpoint. Lesson time totals 725 minutes, including activities and formative practice. Allow 140 minutes for seven guided unit synthesis exercises and 130 for a first capstone pass, for 995 minutes. The GPU dry-run option fits this estimate. A fully instrumented renderer may take longer. A polished standalone viewer can take longer.

Graphics owns the model–view–projection contract, the rendering algorithms and evaluation of view-dependent detail. It borrows linear algebra, frame maps and shortest-path rotation from Math and Coordinate Systems, quantisation and interpolation from Numerical Methods, and palette, uncertainty and interaction evaluation from HCI. It borrows GPU execution vocabulary from Concurrency. GIS owns projection, datum and geospatial acquisition, and can supply already-aligned terrain to graphics. The capstone uses synthetic civilian monitoring data and a local metre grid.

## Published preparation targets

These optional prerequisites are all live at the preflight base and exercised by the dedicated model/data test. The registry is the integration lead’s owner for the cross-course links.

| Refresh | Exact published route |
| --- | --- |
| Dot products and projection | `#course/applied-engineering-mathematics/vectors-and-projections` |
| Matrix–vector mappings | `#course/applied-engineering-mathematics/matrix-models` |
| Homogeneous transforms and order | `#course/coordinate-systems-transformations/homogeneous-transforms` |
| Unit quaternion rotations and Slerp | `#course/coordinate-systems-transformations/quaternions-and-slerp` |
| Floating-point spacing and rounding | `#course/numerical-methods/binary-floating-point` |
| Interpolation and cubic splines | `#course/numerical-methods/interpolation-and-splines` |
| Perceptual colormaps and missing values | `#course/human-computer-interaction/ux-colormaps-perceptual-uniformity` |
| Interval and threshold decisions | `#course/human-computer-interaction/ux-uncertainty-visualization` |
| Keyboard and accessibility audit | `#course/human-computer-interaction/ux-accessibility-wcag-audit` |
| Grouped GPU execution | `#course/concurrency-parallel-programming/conc-gpu-simt-architecture` |

## Coverage, sequence and media

The table uses full published lesson IDs. Entries under “Follow” are within this course, listed without the `gfx-` prefix. Figures have text captions and the shared expand dialog. The Media column names the lab. The Figures section below lists the drawings of each lesson.

| Group / Unit | Lesson ID and learning work | Follow | Sources | Media |
| --- | --- | --- | --- | --- |
| Foundations / Images and linear colour | `gfx-raster-vector-sampling` · Contrast Bézier paths and pixel grids, identify Nyquist aliases and budget a 4K RGBA16F target | Entry | GFX-01, 03, 04 | Lab `alias` |
| Foundations / Images and linear colour | `gfx-color-spaces-linear` · Decode and encode sRGB, repair alpha blending, distinguish tone mapping and transfer | raster-vector-sampling | GFX-03, 05, 08 | Lab `blend` |
| Foundations / Geometry and cameras | `gfx-primitives-meshes` · Construct an indexed mesh, check winding and transform normals | raster-vector-sampling | GFX-01, 03, 05 | Lab `mesh` |
| Foundations / Geometry and cameras | `gfx-coordinate-spaces-mvp` · Follow local, world, view, clip, NDC and viewport coordinates | primitives-meshes | GFX-04, 05, 07 | Lab `mvp` |
| Foundations / Geometry and cameras | `gfx-cameras-projections-frustums` · Derive perspective and orthographic coefficients and choose frustum bounds | coordinate-spaces-mvp | GFX-04, 05, 07 | Lab `mvp`, orthographic start |
| Applied / Rasterisation and visibility | `gfx-clipping-culling-rasterization` · Clip against the view volume, cull by winding, apply sample ownership and interpolate varyings | cameras-projections-frustums | GFX-02, 04, 07 | Lab `edges` |
| Applied / Rasterisation and visibility | `gfx-depth-buffers-transparency` · Quantify far-depth loss, reversed-Z trade-offs and transparency order | clipping-culling-rasterization, color-spaces-linear | GFX-02, 04, 05 | Lab `depth` |
| Applied / Rasterisation and visibility | `gfx-textures-filtering-aa` · Choose mipmaps, anisotropy, MSAA, FXAA and TAA for diagnosed artefacts | clipping-culling-rasterization, color-spaces-linear | GFX-03, 04 | Lab `filter` |
| Applied / Shaders and materials | `gfx-shaders-vertex-fragment` · Pass a varying into a WGSL fragment-stage height-band test, relate GLSL and TSL | textures-filtering-aa | GFX-04, 05, 07 | Lab `lighting` |
| Applied / Shaders and materials | `gfx-lighting-phong-blinn` · Compare Lambert, Phong and Blinn–Phong with unit vectors in one frame | shaders-vertex-fragment, color-spaces-linear | GFX-01, 02, 03 | Lab `lighting`, Blinn start |
| Applied / Shaders and materials | `gfx-pbr-materials` · Apply GGX, Fresnel, masking, metalness and correct texture tagging | lighting-phong-blinn, color-spaces-linear | GFX-03, 05, 08, 11 | Lab `lighting`, GGX start |
| Advanced / Dynamic scenes and ray queries | `gfx-ray-tracing-fundamentals` · Find sphere and triangle hits, trace shadows, reflection and refraction, explain the rendering equation | pbr-materials | GFX-03 | Lab `rays` |
| Advanced / Dynamic scenes and ray queries | `gfx-scene-graphs-bvh` · Separate parent transforms from spatial hierarchy, verify BVH versus brute force and compare octrees | ray-tracing-fundamentals | GFX-02, 03, 05 | Lab `rays`, boxes shown |
| Advanced / Dynamic scenes and ray queries | `gfx-animation-interpolation` · Separate path and time, use splines and shortest-path Slerp | scene-graphs-bvh, cameras-projections-frustums | GFX-01, 05, 10 | Lab `path` |
| Advanced / GPU pipelines and performance | `gfx-gpu-architecture-perf` · Measure CPU submission and GPU work, instance and cull chunks, select LOD by projected error | scene-graphs-bvh, textures-filtering-aa | GFX-02, 04, 05 | Lab `detail` |
| Advanced / GPU pipelines and performance | `gfx-webgl-webgpu-apis` · Compare objects, binding state and pass lifetimes, specify render and compute handoffs | gpu-architecture-perf, shaders-vertex-fragment | GFX-04, 05, 07 | Lab `compute` |
| Advanced / Fields, terrain and uncertainty | `gfx-sciviz-fields-volumes` · Extract contours and explain cubes, trace streamlines and composite volume steps | shaders-vertex-fragment, textures-filtering-aa | GFX-03, 06, 09 | Lab `fields` |
| Advanced / Fields, terrain and uncertainty | `gfx-pointclouds-terrain-uncertainty` · Rebase, tile and render point clouds and DEMs while preserving uncertainty | sciviz-fields-volumes, gpu-architecture-perf | GFX-04, 06, 09, 10 | Lab `detail` |

## Sources and editions

Reviewed on 2026-12-03. Lesson source entries and the in-app bibliography point to the specific sections and tagged Three.js modules. GFX-01 and GFX-02 are scope references identified by bibliographic record. Technical verification relies on open texts, specifications and project source.

| ID | Primary reference or bibliography | Instructional use and evidence |
| --- | --- | --- |
| GFX-01 | Steve Marschner and Peter Shirley, *Fundamentals of Computer Graphics*, 5th ed., Routledge, 2021. [Publisher](https://www.routledge.com/Fundamentals-of-Computer-Graphics/Marschner-Shirley/p/book/9780367505035) | Scope of sampled images, rasterisation, geometry, rays and shading. Commercial text. |
| GFX-02 | Tomas Akenine-Möller et al., *Real-Time Rendering*, 4th ed., 2018. [Authors’ site](https://www.realtimerendering.com/) | Pipeline, transforms, shading, acceleration and performance scope. Commercial text. |
| GFX-03 | Matt Pharr, Wenzel Jakob and Greg Humphreys, *Physically Based Rendering*, 4th ed., 2023. [Open text](https://pbr-book.org/4ed/contents) | Chs. 4 and 6–10, §13.1. Sampling, ray intersections, BVHs, radiometry, microfacets and transport. Checked relevant open chapters and independently computed fixtures. |
| GFX-04 | W3C GPU for the Web Working Group, *WebGPU*, 16 November 2026 CRD, §§3.3, 10, 16, 23.2, and *WebGPU Shading Language*, pipeline interfaces. [WebGPU draft](https://www.w3.org/TR/2026/CRD-webgpu-20261116/) · [WGSL](https://www.w3.org/TR/WGSL/) | Clip planes, render and compute pass responsibilities, and shader I/O. The document is a Candidate Recommendation Draft. |
| GFX-05 | Three.js contributors, r187, 30 October 2026, tag `7e89746`. [Release](https://github.com/mrdoob/three.js/releases/tag/r187) · [Migration](https://github.com/mrdoob/three.js/wiki/Migration-Guide#182--183) · [Tagged source](https://github.com/mrdoob/three.js/tree/r187/src) | Matrix construction, scene nodes, indexed and instanced geometry, renderer initialisation, colour tagging, Timer and RenderPipeline. The examples pin r187 without claiming browser/platform parity or latest-version status. |
| GFX-06 | Will Schroeder, Ken Martin and Bill Lorensen, *The Visualization Toolkit*, 4th ed. [Open textbook distribution](https://vtk.org/vtk-textbook/) | Data representations, visualisation algorithms, contours and volume rendering. |
| GFX-07 | Khronos Group, *WebGL 2.0* and *OpenGL ES 3.0.6*, §§2.13 and 2.18, ch. 3. [WebGL 2.0](https://registry.khronos.org/webgl/specs/latest/2.0/) · [OpenGL ES 3.0.6](https://registry.khronos.org/OpenGL/specs/es/3.0/es_spec_3.0.pdf) | Clip inequalities, viewport, triangle coverage and winding. |
| GFX-08 | International Color Consortium, *How to interpret the sRGB color space*, and W3C, *CSS Color 4* conversion code. [ICC](https://www.w3.org/Graphics/Color/srgb.pdf) · [W3C](https://www.w3.org/TR/css-color-4/#color-conversion-code) | Both sRGB transfer directions and numeric fixtures. |
| GFX-09 | Nathaniel Smith and Stéfan van der Walt, Viridis reference table. [Matplotlib source](https://github.com/matplotlib/matplotlib/blob/main/lib/matplotlib/_cm_listed.py) | Nine sampled anchors of the sequential palette, interpolated in encoded RGB. Jet is a coarse diagnostic comparison. |
| GFX-10 | W3C, *WCAG 2.2*, criteria 1.4.1, 2.1.1 and 2.5.7. [Recommendation](https://www.w3.org/TR/WCAG22/) | Labelled non-colour cues, keyboard controls and alternatives to dragging. |
| GFX-11 | Khronos Group, *glTF 2.0*, metallic–roughness material and BRDF Appendix. [Specification source](https://github.com/KhronosGroup/glTF/blob/main/specification/2.0/Specification.adoc) | Base-colour transfer, linear material data and microfacet reference. |

## Figures

All 77 drawings live in `figures/images.jsx`, `geometry.jsx`, `raster.jsx`, `light.jsx`, `scenes.jsx` and `fields.jsx`, with titles and captions in `content/diagrams.js`. One small scene, a hut of 14 triangles with a straw bale on a field, runs through the course. Its pictures are computed by `labs/scene.js` with the same projection, edge tests, depth and light that the lessons teach. Texture, sampling, flight path, terrain and field drawings come from the other models in `labs/`. `parts.jsx` records the one meaning that each colour has. Computed pictures and data palettes keep their own colours in both themes.

| Lesson | Figures |
| --- | --- |
| `gfx-raster-vector-sampling` | gfx-raster-vector-sampling, alias-wave, edge-coverage, frame-bytes |
| `gfx-color-spaces-linear` | gfx-color-spaces-linear, stripes-match, blend-strips, coverage-mix |
| `gfx-primitives-meshes` | gfx-primitives-meshes, hut-mesh, hard-edge, winding-order, stretched-normal |
| `gfx-coordinate-spaces-mvp` | gfx-coordinate-spaces-mvp, order-matters, ndc-to-pixels, memory-order |
| `gfx-cameras-projections-frustums` | gfx-cameras-projections-frustums, two-cameras, depth-curves, near-far |
| `gfx-clipping-culling-rasterization` | gfx-clipping-culling-rasterization, sample-cover, near-clip, back-faces, texture-depth |
| `gfx-depth-buffers-transparency` | gfx-depth-buffers-transparency, depth-picture, sign-flicker, cloud-order |
| `gfx-textures-filtering-aa` | gfx-textures-filtering-aa, pixel-footprints, floor-filters, four-samples |
| `gfx-shaders-vertex-fragment` | gfx-shaders-vertex-fragment, shader-stages, soft-band |
| `gfx-lighting-phong-blinn` | gfx-lighting-phong-blinn, solid-angle, lit-hut, four-directions, lobe-widths |
| `gfx-pbr-materials` | gfx-pbr-materials, microfacets, grazing-angle, three-balls |
| `gfx-ray-tracing-fundamentals` | gfx-ray-tracing-fundamentals, shadow-rays, bending-rays, sample-noise |
| `gfx-scene-graphs-bvh` | gfx-scene-graphs-bvh, group-boxes, slab-times, quarter-squares |
| `gfx-animation-interpolation` | gfx-animation-interpolation, equal-times, half-angles, short-way |
| `gfx-gpu-architecture-perf` | gfx-gpu-architecture-perf, frame-times, draw-calls, coarse-hill, error-distance |
| `gfx-webgl-webgpu-apis` | gfx-webgl-webgpu-apis, work-groups, two-buffers |
| `gfx-sciviz-fields-volumes` | gfx-sciviz-fields-volumes, grid-spacing, cube-cut, stream-steps, fog-steps |
| `gfx-pointclouds-terrain-uncertainty` | gfx-pointclouds-terrain-uncertainty, float-steps, tile-crack, palette-light, interval-limit, stretched-hills |

## Lab specifications and technical checks

| Lab | Controls (opening state) and outputs | Model limits and deterministic evidence |
| --- | --- | --- |
| `alias` · Stripes and Pixels | Stripes per pixel (0.9), samples in each pixel (1), playback of a drift. | One row of stripes. Frequencies above half a stripe per pixel fold, and exactly half depends on where the samples fall. Tests compare the sampled wave with its alias and check the lab’s sentence at every setting. |
| `blend` · Mixing Light in One Pixel | Coverage (50%), ink and paper colour. Correct mix of light against a mix of stored values. | sRGB transfer functions. Half white over black stores as 0.735. The reference pattern uses whole device pixels, so the browser does not blend it in stored numbers. |
| `mesh` · Triangles, Winding and Culling | Turn (35°), highlighted face, culling (on), smooth normals (off). | The hut mesh only. Tests check outward winding and shared corners. |
| `mvp` · Interactive MVP and Frustum Pipeline | Model, camera, lens, projection and depth convention, and a choice of matrix. World plan, clipped wireframe and matrix. | Right-handed Y-up, square viewport and target Z fixed at −8 m. Centre depth at 0.5, 5 and 50 m gives WebGPU [0, 10/11, 1] and WebGL2 [−1, 9/11, 1]. A 5 m near plane leaves 4 vertices and 8 clipped edges. |
| `edges` · Edge Tests on a Pixel Grid | One corner, one pixel and the number of tested places (1). | Flat triangle without depth. The three weights always add up to one inside the triangle. |
| `depth` · Depth Precision and Flicker | Near plane (1 m), bits (16), gap (20 cm). Picture of a sign on a wall and the size of one depth step. | Far plane 500 m, integer depth, perspective spacing only. |
| `filter` · Texture Filtering on a Tiled Floor | Filter (one sample), camera pitch (14°), examined row (20), playback of a small move. | CPU floor picture. The reference uses many samples per pixel. |
| `lighting` · Live Shader and Lighting Sandbox | Blinn–Phong or GGX, roughness, metalness, light angles, elevation bands and an encoded-space error. | One directional light and a heuristic ambient fill. The lobe is scaled to fit, with the absolute peak beside it. Tests cover sRGB 0.5 → 0.21404114, lobe broadening, zero metallic diffuse and selected integrals. |
| `rays` · Ray and BVH Tracer | Drag or use sliders for camera, aim and light. 1–4 surface hits, box overlay. | Flat slice with 16 circles, finite shadow rays, AABB slabs and two-axis perimeter SAH. The default paths hit circles 8 and 2, with 7 instead of 64 circle tests and 32 box tests. 540 varied queries match brute force. |
| `path` · Camera Flight | Route (curve), timing (by waypoint), third waypoint (4 m), final heading (10°), way round (plain numbers), playback of 8 s. | Uniform Catmull–Rom spline. The heading starts at 350° and turns evenly. |
| `detail` · Terrain Detail and Screen Error | Camera position (50 m), allowed error (2 px), picture height (1080). | Eight tiles with six versions each. Heights exaggerated, seams not repaired. |
| `compute` · Compute Pass Stepper | Second buffer (off), order of the runs, playback in four steps. | Sixteen cells and four invocations in a fixed order. A real GPU promises no order. |
| `fields` · Scientific Field and Isosurface Explorer | Temperature or wind speed, palette, threshold, isolines, gradient arrows, relief and a probe by keyboard or pointer. | Regular 64 × 64 grid, 10 m spacing, analytic Gaussian dipoles. Marching Squares uses interpolated edges and a bilinear saddle decision. The probe and contour do not change with palette or relief. |

**VER-B6-01.** WebGPU clip depth follows §3.3 and §23.2. OpenGL ES 3.0.6 uses §2.18 for the clip-volume inequality. The preflight and independent verification memo point to §2.13, which covers coordinate transforms and the viewport. Matrix tests verify depth endpoints and the perspective divide. Y-up and negative view Z are course conventions. Reversed-Z requires compatible projection, clear and comparison. The examples use `three/webgpu`, `await renderer.init()` and `render()`. A temporary tagged-package smoke check matched both projection matrices under both clip conventions with a 10⁻¹² tolerance and constructed the TSL node material. The PostProcessing rename and Clock deprecation date to r183. Tagged r187 includes both replacement classes. Runtime capabilities vary across adapter, OS and backend. Fieldbook's labs need no Three.js dependency or GPU feature.

**VER-B6-02.** CSS Color 4, ICC and glTF establish the encode/decode and data-channel contracts. The sphere shade path decodes base RGB and encodes the final value once. The one deliberately erroneous branch is labelled and evaluated alongside the known linear blend. The Three.js material sets `SRGBColorSpace` for albedo and `NoColorSpace` for roughness. The PBR test measures representative channel returns near 0.2791, 0.9939 and 0.7646 by uniform solid-angle quadrature, with three stated combinations of roughness, base colour, incidence and metalness. Independent quadrature also found approximately 1.221 reflected units per incident unit at 80° incidence, roughness 0.30 and white dielectric reflectance. The lesson treats that overshoot as a limitation of the teaching approximation, and the numeric test preserves it as a counterexample. The informal Blinn lobe and ambient fill are artistic approximations.

## Notation and assessment

Column vectors use metres in local/world/view coordinates. `M`, `V`, `P` are sequential transforms, and clip `w` is the perspective divisor. `n`, `f`, `d` describe near, far and positive forward depth in metres. `θ` is vertical FOV for projection and LOD calculations. `N`, `L`, `V`, `H` use unit vectors in the shading context, with the meaning of view vector distinct from the earlier view matrix. `L_i`, `L_o`, `L_e` are in W m⁻² sr⁻¹. `α` names dimensionless coverage or opacity in compositing and the microfacet slope parameter explicitly in its own lesson. `σ` is volume extinction in m⁻¹. The ray parameter is in metres for unit directions. Interpolation fractions are dimensionless.

There are 18 two-item formative checks (36 questions), 18 revealable practice prompts, 19 worked examples, 7 unit synthesis assessments (18 questions), and one 4-question capstone with an evidence checklist. Unit assessment tasks include a concrete starting scene, expected evidence and self-review criteria in the shared assessment format. Item feedback uses the schema’s shared explanation field. The capstone scores closed decisions and uses self-review criteria for the separate project evidence.

## Implementation deviations and review

- The preflight anticipated MDX-style lesson components. Fieldbook uses Node-importable JavaScript data, Markdown lesson bodies and lazy React entry points. All 18 full preflight lesson slugs are retained.
- The preflight’s “2D/3D” tracer is implemented as its specified 2D slice. The lesson treats 3D intersections separately. Orthographic and perspective wireframes use segment clipping. The raster lesson teaches clipping a filled polygon.
- The lighting sandbox uses deterministic CPU shading with a WGSL rendering example. The field lab includes shaded 2D relief and 2D contour extraction. Full Marching Cubes and volume ray marching are covered in instruction and offered as capstone extensions. CPU labs keep the published course usable independent of WebGPU support.
- Shared lab controls, figure dialogs, source documents and existing route structure are reused. The course provides labelled native controls, numeric readouts and non-colour visual distinctions. Browser and automated accessibility checks cover functional controls and sampled pages. Native assistive technology testing remains open.
- The [independent source verification](batch-06/source-verification.md) in `1311471` supplied the separate projection and colour oracles. The author verified the API/edition qualifications and ran model, manifest and learner-flow checks. Separate technical and instructional reviewers checked all 18 lessons, keys and labs. Integration fixed the camera notation and boundary tolerance, separated step opacity from absorption, documented the grazing-angle overshoot, exposed primary hit values for both ray traversals, added guided unit tasks, and pinned the capstone camera, mask and contour fixture. Human SME sign-off remains pending.
- Real-browser hardware performance and the complete student-authored capstone viewer are outside the lab acceptance checks. Shader and Three.js examples are pinned instructional examples. Their backend output depends on the learner’s device, renderer setup and assets.

### Test evidence

- Primary focused checks are `node --test test/gfx.test.js test/gfx-picture-models.test.js`. The second file covers the scene, depth, texture, sampling, path and terrain models behind the drawings and the added labs. The 14 checks cover lesson IDs and schema, live prerequisites, camera clipping, colour and GGX, BVH equivalence, contour extraction and palette lightness.
- Browser check after registration is `npm run test:browser -- browser/gfx.spec.js`. `checkCoursePictures` also checks every lab drawing over its control settings. The two camera labs have many sliders, so a separate test moves every slider to both ends with each clip rule and projection at 320 and 1,280 px. At first publication nine cases passed in Chromium and nine passed in a separate WebKit run, including a full walk of every lesson and media at 320 px and 1280 px in both light and dark themes, control changes, reset, source and glossary routes, a unit score, capstone scoring and persisted lesson completion. The checkout used an isolated dev port because 4137 was in use by another worktree. A combined browser run encountered a WebKit radio-click failure that passed on the focused WebKit rerun. Headless Firefox repeatedly exited before loading the app with “Could not find profile folder”.
- `npm run build` passed with the temporary course registry entry. With the same registration, the broader Node suite encountered one shared hard-coded software-domain expectation in `test/learning.test.js`. After removing the temporary registration, the full Node suite passed all 281 tests, including the 13 focused checks. The [Batch 6 report](batch-06/README.md) records final registration, shared catalog changes and integrated validation, including software-backend GLSL, WGSL and Three.js execution.

## Deferred specialist topics

Hardware ray-tracing traversal and GPU-specific BVH tuning, production path-tracing denoisers, skeletal skinning and inverse kinematics, and production-scale streaming and topology handling for large volume datasets. Each needs a specialised workload and additional validation beyond this course.

## Excluded topics

Detailed material on harmful applications is outside this civilian curriculum. Cascade Basin is a synthetic learning scenario.
