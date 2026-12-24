# Computer Vision & Image Processing course plan

Reserved ID `computer-vision-image-processing` · Sensors · Plan prepared 7 December 2026

## Scope and preparation

An entry-level course for STEM practitioners building or evaluating civilian imaging systems. Start with arrays, algebra and a drainage-basin camera. Introduce vectors, matrix multiplication, probability and Python conventions as they become necessary. The study estimate includes 31 lessons with worked examples at 14 minutes, eight four-minute orientation readings, eight unit reviews at five minutes and a 45-minute capstone, for 551 minutes. Model training, image acquisition and field work are optional extensions.

Published refreshers are AI/ML supervised evaluation (`ai-ml/foundations-sup-eval`), DSP sampling (`digital-signal-processing/sampling-and-aliasing`), EO/IR sampling (`electro-optical-infrared-engineering/contrast-and-sampling`), Coordinate Systems homogeneous transforms (`coordinate-systems-transformations/homogeneous-transforms`), Robotics vision (`robotics-autonomous-systems/vision-and-perception`) and Graphics cameras (`gfx/gfx-cameras-projections-frustums`). They are optional. Map the optical frame to the graphics camera's up and viewing axes or to the robotics body frame, which uses x forward, y left and z up.

## Sources

Inspection date for the entries below is **7 December 2026**. The source statuses distinguish curriculum review, API or implementation inspection, and inspection of specific research sections. The author compared the Szeliski chapter sequence with MIT’s classical-to-learned syllabus and Stanford’s learned-vision schedule. Fieldbook places acquisition and operators before calibration, geometry before reconstruction, and annotation and holdout design before performance claims.

| Source | Inspection status and use |
| --- | --- |
| Richard Szeliski, *Computer Vision: Algorithms and Applications*, second edition, Springer, 2022, Ch. 1–13. [Publisher contents and chapter abstracts](https://link.springer.com/book/10.1007/978-3-030-34372-9) · [Author edition and errata](https://szeliski.org/Book/) | Contents, official edition and errata inspected. Core sequence and chapter ranges for further reading. The technical register uses the linked papers and API documentation for implementation claims. |
| MIT CSAIL, 6.S058 *Introduction to Computer Vision*, Spring 2026. [Lecture schedule and readings](https://introtocv.github.io/schedule.html) | Schedule inspected. Image formation, spatial and Fourier filtering, features, geometry, motion and deep models. |
| Stanford University, CS231n *Deep Learning for Computer Vision*, Spring 2026. [Lecture schedule](https://cs231n.stanford.edu/schedule.html) | Schedule inspected. CNNs, detection, semantic and instance segmentation, transformers, 3-D and image-language. |
| OpenCV 4.13.0, *Image Processing in OpenCV* and *Image Filtering*. [Tutorial index](https://docs.opencv.org/4.13.0/d2/d96/tutorial_py_table_of_contents_imgproc.html) · [Filter API](https://docs.opencv.org/4.13.0/d4/d86/group__imgproc__filter.html) | Tutorial index and filter contract inspected. Borders, derivative depth, smoothing and correlation. |
| OpenCV 4.13.0, [colour conversion](https://docs.opencv.org/4.13.0/de/d25/imgproc_color_conversions.html), [image codecs](https://docs.opencv.org/4.13.0/d4/da8/group__imgcodecs.html) and [histograms](https://docs.opencv.org/4.13.0/d1/db7/tutorial_py_histogram_begins.html) | Inspected grayscale coefficients, imread BGR order and bin-count definitions. |
| W3C WCAG 2.2, [relative luminance](https://www.w3.org/TR/WCAG22/#dfn-relative-luminance) | Inspected the sRGB decoding function and linear weights. |
| OpenCV 4.13.0, *Miscellaneous Image Transformations* and *Structural Analysis and Shape Descriptors*. [Threshold API](https://docs.opencv.org/4.13.0/d7/d1b/group__imgproc__misc.html) · [Shape API](https://docs.opencv.org/4.13.0/d3/dc0/group__imgproc__shape.html) | API inspected. Threshold relation, adaptive window, label statistics and connectivity. |
| OpenCV 4.13.0, *Camera Calibration and 3D Reconstruction*. [API and model](https://docs.opencv.org/4.13.0/d9/d0c/group__calib3d.html) · [Calibration tutorial](https://docs.opencv.org/4.13.0/dc/dbb/tutorial_py_calibration.html) | Model and tutorial inspected. World-to-camera transform, radial and tangential distortion, robust alignment, disparity and triangulation. |
| OpenCV 4.13.0, *Feature Matching* and *Optical Flow*. [Matching tutorial](https://docs.opencv.org/4.13.0/dc/dc3/tutorial_py_matcher.html) · [Motion tutorial](https://docs.opencv.org/4.13.0/d4/dee/tutorial_optical_flow.html) | Tutorials inspected. Norms, nearest-neighbour matching, sparse Lucas–Kanade and dense flow. |
| NumPy, *Discrete Fourier Transform*, v2.5 manual. [FFT conventions](https://numpy.org/doc/stable/reference/routines.fft.html) | Stable manual viewed as v2.5. Axis, coefficient ordering and scaling. |
| ITU-T Recommendation T.81, September 1992. [JPEG specification record](https://www.itu.int/rec/T-REC-T.81/en) | Recommendation record inspected. DCT-based lossy JPEG and the distinction between coding and quantisation. |
| PyTorch, *Transfer Learning for Computer Vision Tutorial*. [Fine-tuning and fixed features](https://docs.pytorch.org/tutorials/beginner/transfer_learning_tutorial.html) | Official tutorial inspected. Classifier replacement, freezing and preprocessing. |
| He et al., *Mask R-CNN*, ICCV 2017. [Author manuscript](https://arxiv.org/pdf/1703.06870) | §3 inspected for the per-object mask branch and RoIAlign. |
| Dosovitskiy et al., *An Image is Worth 16x16 Words*, ICLR 2021. [Author manuscript](https://arxiv.org/pdf/2010.11929) | §3.1 inspected for patch embeddings and positional information. |
| Radford et al., *Learning Transferable Visual Models From Natural Language Supervision*, ICML 2021, pp. 8748–8763. [Conference manuscript](https://proceedings.mlr.press/v139/radford21a/radford21a.pdf) | §§2.2 and 3.1 inspected for contrastive image–text training and zero-shot inference. |
| MLCommons, *MLPerf Inference: Edge*. [Benchmark suite and metrics](https://mlcommons.org/benchmarks/inference-edge/) | Benchmark overview inspected. Edge scenarios and timing evidence. |
| COCO API contributors, *COCOeval*, Python implementation. [Evaluator](https://github.com/cocodataset/cocoapi/blob/master/PythonAPI/pycocotools/cocoeval.py) | Evaluator inspected. IoU and recall grids, ignore handling and limits. Teaching AP states a smaller convention explicitly. |

## Coverage map

| Topic | References | Lesson IDs |
| --- | --- | --- |
| Light, digital formation, sampling, quantisation, colour | Szeliski Ch. 2, MIT image formation, OpenCV colours | `digital-image-formation`, `sampling-and-quantization`, `color-and-channels` |
| Histogram, dynamic range, contrast, noise and compression | Szeliski Ch. 2–3, OpenCV histograms, ITU-T T.81 | `histograms-and-contrast`, `image-noise`, `image-compression` |
| Correlation, convolution, Gaussian, median, sharpening, Sobel and Canny | Szeliski Ch. 3 and 7, MIT filtering and edges, OpenCV filters | `spatial-kernels`, `smoothing-and-sharpening`, `sobel-and-canny` |
| 2-D Fourier, enhancement and restoration | Szeliski Ch. 3 and 10, MIT filtering, NumPy FFT | `spatial-frequency`, `restoration-and-enhancement` |
| Global, Otsu and adaptive thresholds, morphology, components and classical segmentation | OpenCV threshold and shape APIs, Szeliski Ch. 3 | `thresholding`, `morphology-and-components`, `classical-segmentation` |
| Intrinsics, extrinsics, distortion, transforms, homography, registration | Szeliski Chs. 2, 8 and 11, OpenCV calib3d | `camera-projection`, `camera-calibration`, `warps-and-registration` |
| Features, descriptors, matches and RANSAC | Szeliski Ch. 4 and 7, OpenCV matching and calib3d | `feature-matching`, `robust-alignment` |
| Epipolar geometry, stereo, disparity, flow, SfM, photogrammetry and 3-D | Szeliski Ch. 9 and 11–13, OpenCV calib3d and flow | `epipolar-stereo`, `optical-flow`, `reconstruction-and-photogrammetry` |
| CNNs, classification, detection, semantic and instance segmentation | Szeliski Ch. 5–6, Stanford lectures 5 and 9, Mask R-CNN | `cnn-classification`, `object-detection`, `learned-segmentation` |
| Transfer, annotation, augmentation, ViTs, multimodal | Stanford lectures 5, 8, 9, 16, PyTorch transfer, ViT and CLIP papers | `training-data-and-transfer`, `vision-transformers-and-language` |
| IoU, PR/AP, domain shift, applications, edge timing and validation | COCO API, Szeliski Ch. 1, 6, 11 and 13, MIT and Stanford projects | `metrics-and-domain-shift`, `vision-in-practice`, `edge-performance`, `monitoring-capstone` |

## Outline

The [lesson concept map](batch-09/lesson-flow.md#computer-vision--image-processing) includes the orientation and stage preparation that precede each unit below.

| Group and unit | Ordered lessons with planned media |
| --- | --- |
| Foundations · `image-acquisition` | `digital-image-formation` → `sampling-and-quantization` stripe sampling lab → `color-and-channels` light mixing lab |
| Foundations · `image-fidelity` | `histograms-and-contrast` histogram lab → `image-noise` noise lab → `image-compression` block coding lab |
| Applied · `image-operators` | `spatial-kernels` kernel lab → `smoothing-and-sharpening` kernel lab, Gaussian preset → `sobel-and-canny` edges lab, Sobel preset → `spatial-frequency` stripe spectrum lab → `restoration-and-enhancement` deblurring lab |
| Applied · `image-regions` | `thresholding` segmentation lab, global preset → `morphology-and-components` edges lab, opening preset → `classical-segmentation` segmentation lab, local preset |
| Applied · `calibrated-views` | `camera-projection` camera lab → `camera-calibration` camera lab, distortion preset → `warps-and-registration` warp lab → `feature-matching` matching lab → `robust-alignment` matching lab, consensus preset |
| Advanced · `multiple-views` | `epipolar-stereo` stereo lab → `optical-flow` flow lab → `reconstruction-and-photogrammetry` ray crossing lab |
| Advanced · `learning-from-images` | `cnn-classification` small network lab → `object-detection` evaluation lab, ranking preset → `learned-segmentation` segmentation lab → `training-data-and-transfer` → `vision-transformers-and-language` patch lab |
| Advanced · `vision-assurance` | `metrics-and-domain-shift` evaluation lab → `vision-in-practice` → `edge-performance` frame queue lab → `monitoring-capstone` basin replay lab |

Every lesson and unit introduction also has at least two figures. Each stands beside the concept it explains.

The arrows show reading order. Lesson prerequisites point to earlier lessons that teach the required concepts. The initial dependencies are formation for image fidelity, noise for operators, histogram and spatial kernels for regions, formation and spatial kernels for calibrated views, camera poses and robust matching for multiple views, kernels for CNNs, and learned segmentation and training data for assurance. Use additional earlier links where a lesson has a distinct dependency, such as mask IoU for the capstone.

## Labs and independent checks

All labs use deterministic synthetic input, PlotKit controls and local state. React renders results from pure JavaScript. Test the models with arithmetic oracles and compare applicable operators against Python OpenCV and NumPy. Browser verification covers reset, keyboard and touch, both themes, and narrow layouts using the integrated course or a disposable local mounting harness.

| Lab | Controls, relation and limits | Independent test |
| --- | --- | --- |
| `sampling-grid` | Stripe frequency, bit depth and an optional low-pass filter on a 200 samples/mm grid. Opens at 130 cycles/mm with 8 bits and no filter. | 130 and 70 cycles/mm give the same readings within one step, one bit gives two levels, the filter removes the false stripes. |
| `mix-light` | Two display codes mixed as light and as codes. Opens with 0 and 255. | Half the light is code 188, equal codes stay equal, the transfer function round-trips. |
| `histogram` | Gain and black-point offset on the 24 × 16 basin picture. Opens at gain 1.5 and black point 30. | Conservation of count, exact 0/255 bins, complete saturation. |
| `noise` | Gaussian or impulse strength on an even patch, frames averaged and a fixed bright column. Fixed random stream. Opens with a spread of 16 codes and one frame. | Zero-amplitude identity, reproducibility, impulse median, bounded output. |
| `block-coding` | Rounding step of an 8 × 8 block cosine transform. Opens at step 20 on the marker post. | A flat block needs no numbers, tiny steps reproduce the picture, larger steps keep fewer numbers. |
| `kernels` | Asymmetric gradient, Gaussian-like smoothing, median, sharpening. Correlation or convolution and selectable border. Opens on the rising edge, or on the bright pixel in the smoothing lesson. | Impulse reversal, DC preservation, signed step and zero border. |
| `edges-and-morphology` | Sobel threshold with optional thinning, or erosion, dilation, opening and closing on a small grid with 4 or 8 neighbours. A Python example runs Canny. | Constant has zero gradient, step magnitude 520, thinning keeps one column, 4/8 connectivity, open isolated pixel, close isolated hole. |
| `stripe-spectrum` | Cycles across and down a 16 × 16 picture and the radius of a low-pass filter. Opens at 4 across. | One pair of peaks about the mean at the chosen frequency. |
| `deblur` | Blur width, noise and strength of the regularised inverse on one row. Opens at 1.5 px, 0.01 and λ = 0.01. | Exact recovery without noise, and the best tested λ rises from 0.01 to 0.1 when noise rises from 0.01 to 0.04. |
| `segmentation` | Global or local threshold and mask overlap with synthetic truth. | Strict equality, predicted empty, both empty, illumination ramp and exact intersection. |
| `camera` | Depth, focal length and one radial coefficient, off-axis point. | Doubling depth halves offset in pinhole mode, zero depth invalid, centre fixed, compare OpenCV `projectPoints`. |
| `warp` | Shift, turn and tilt about the picture centre, for a picture or a mask, with two interpolation rules. Opens at 3 px and 8°. | Identity, a whole-pixel shift with its missing columns, a quarter turn and a zero scale. |
| `matching` | Ratio and geometric tolerance on fixed candidate pairs, with exhaustive minimal translation hypotheses. | Tie and unavailable neighbour rejection, four coherent inliers and the planted translation. The independent random-sampling calculation at 50% inliers and 99% success gives seven trials for a one-point translation model and 72 for a four-point homography model. |
| `stereo` | Change disparity and baseline for rectified cameras. | Positive depth, zero or negative disparity invalid, exact one-pixel depth intervals. |
| `flow` | Change translation and add independent gradient evidence. Local least squares under brightness constancy. | Exact 2-D solve and rank-deficient straight edge, compare direct NumPy least squares. |
| `ray-crossing` | Camera separation, point distance and angular error. Opens at 2 m, 10 m and 0.5°. | Zero error returns the true depth, a wider base narrows the interval, the far limit can disappear. |
| `small-network` | Shape and position of a bar through two fixed filters, averaging and softmax. | Position does not change the score, a cross ties. |
| `evaluation` | Confidence and IoU cutoff, ranked predictions and duplicate handling. | Truth assignment, tie ordering, no truths, exact AP and empty predictions. |
| `patches` | Patch width and one chosen patch. Links compare mean brightness. | Token and pair counts, weights sum to one, the chosen patch links to itself most. |
| `frame-queue` | Model time and queue policy for a 50 ms camera. Opens at 25 ms, keeping every frame. | Age grows by 5 ms per frame, no growth at 50 ms of work, every frame is finished or counted as dropped. |
| `basin-replay` | The six capstone scenes and glare strength. | Same pixel counts, coverage and decisions as the Python fixture, including the change between 30 and 31 codes. |

## Assessments and capstone

One applied scored item and one revealable exercise per lesson after the orientation. Two cumulative items per unit. Three capstone items verify conventions and decisions. The synthetic drainage-basin capstone progresses from an acquisition/measurement ledger, to registered and masked basin coverage, to held-out evaluation with illumination change and a timed deployment decision. Use a versioned deterministic fixture and provide expected numeric endpoints, an abstention path, and criteria for traceability. Keep visually enhanced images on a separate branch from calibrated measurements. Provide executable NumPy/OpenCV exercises, including a baseline and known-truth checks, and a representative PyTorch example using explicit input, target and output shapes.

## Conventions and review targets

- Array indexing uses row `r` and column `c`. Pixel coordinate `(u,v)` corresponds to column and row with origin at the centre of the top-left pixel. Image x points right, y down. Camera x points right, y down, z forward. World and camera positions are in metres. Focal length and principal point in the camera matrix are pixels.
- `I` is intensity or a named channel, with code values or calibrated units stated. `T` is an intensity threshold. `K` is the intrinsic matrix, `R,t` map world to camera, and `X_c,Y_c,Z_c` are camera coordinates. `B` is stereo baseline in metres, `d=u_L-u_R` is disparity in pixels and `Z` is depth in metres. `Δu,Δv` are flow components in pixels per frame interval.
- Inspect linear colour versus display coding, saturation and quantiser endpoints, two-axis DFT shift, integer conversions and signed derivatives, border policy and nonlinear filters, label zero and connectivity, transform direction and interpolation, planar versus general 3-D scenes, roll/rotation, near-zero disparity and aperture ambiguity. Test absent classes, empty masks, duplicate predictions, confidence ties and grouped splits. Record separate latency, coverage, error and freshness evidence.
- Original figures cover each concept that a picture can explain, and most are computed from the lab models. Place drawings beside the explanation and verify labels, axis direction, dark/light contrast and 320 px rendering.
- The author completed the source, technical and instructional walkthroughs on 7 December 2026. The [independent review](batch-09/computer-vision-review.md) records the integrated corrections. Human subject-matter approval is pending.

## Deferred and excluded topics

| Source topics beyond this course | Status |
| --- | --- |
| Five-point and bundle-adjustment solver derivations, dense stereo energy minimisation | Deferred to specialist multi-view geometry. The course uses these methods at the pipeline level. |
| Image-based rendering, neural radiance fields and generative image synthesis | Deferred to graphics and generative AI. Coverage here concerns measurements and visual inference. |
| Adversarial examples, large-scale distributed training and image-specific language generation | Deferred to specialist learned-vision and model-serving work. The course covers transfer and validation. |
| Codec implementation, full training benchmarks and regulated clinical qualification | Deferred to specialist study. Practical exercises use deterministic samples, representative model calls and a synthetic monitoring replay. |

## Implementation verification

Verification by the Codex course author on 7 December 2026. Before the integration orientation pass, the author’s manifest contained 3 groups, 8 units, 31 lessons, 6 figures, 10 distinct labs across 17 lesson routes, a 52-term glossary, and 40 scored assessments with 50 items.

### Maintainability review

- The manifest indexes by itself and alongside the published catalog. Tests check every coverage-map destination, ordered prerequisites, lab registrations, timing estimate, assessment owner and the six direct lesson links. Each direct refresher is available at the point of use. The assets and scripts load through course-local files and the shared Fieldbook components.
- The fresh PostgreSQL-backed Node run passed all 500 tests, including 10 focused tests for this course. Type checking and the production build passed. A Vite transform inserted the course registration for an additional production build and browser checks. Integration owns the permanent registry entry and roadmap.
- Independent arithmetic cases checked histogram conservation, derivative direction and border handling, threshold equality, morphology, connectivity, depth sensitivity, ambiguous features and ranked duplicate handling. Eleven browser-model results agreed with OpenCV 4.13.0 and NumPy 2.5.5 calculations. All five OpenCV and NumPy lesson snippets passed. The three PyTorch lesson snippets ran with PyTorch 2.15.0 and torchvision 0.29.2, including the ResNet-18 frozen backbone, replacement head and two-output forward pass. Strict KaTeX parsed 111 inline and reference expressions.
- The Python capstone replay found 2.00 m² in normal and shadow captures after reference subtraction. The raw baseline missed all eight target pixels in shadow. Glare reached 2.50 m² and IoU 0.80, which failed the area requirement. Occlusion left 24 of 36 valid pixels and withheld full area. Varying glare from 30 to 31 codes reproduced the strict threshold boundary. The integrated replay also verifies a stale reference that misses all eight target pixels and a crop that leaves 24 of 36 valid pixels. Both cases withhold full area.

### Desktop acceptance

- All 24 focused checks passed on the mounted production course, 12 per engine. Desktop acceptance used Chromium 159.0.8154.6 and WebKit 27.2 at 1,280 px in both themes. Exercised catalog entry, start and resume, a direct DSP lesson refresher, concept search, worked answer reveal, glossary keyboard dismissal, figure expansion, scored feedback, completion persistence, source navigation, lab controls and reset.
- Inspected the epipolar diagram and its axis and point labels at desktop size. The labs show distances, directions and empty results as labelled text alongside the plots.

### Mobile acceptance

- Exercised all 31 lesson routes, figures, labs, references and capstone at 320 px in both themes. Touch acceptance toggled optical-flow evidence, reset the lab, opened a glossary term and downloaded the basin fixture on Chromium Pixel 7 and WebKit iPhone 13 emulations.
- Inspected the kernel plot and segmentation masks at 320 px. The rasters use nearest-neighbour display scaling. WebKit's native select ignored the minimum-height rule, so the course specifies a 44 px block size and retains native select interaction.

### Adversarial UI testing

- Swept keyboard endpoints and options across all 17 lab lesson routes at 320 and 1,280 px in both themes. Per engine, this covers 164 focused controls, 336 changes and 68 axe-core scans with text enlarged to 125%. The scans found zero violations in the mounted course. Lab resets, named plots and controls, layout fit and finite readouts all passed, including empty stereo results, absent match hypotheses and undefined precision.
- The labs use teaching fixtures with explicit assumptions. The project exercises a known synthetic warp and label set. Field sensing performance, full ML training and operational hardware timing require separate evidence.

## December 2026 visual review

The course has 115 figures, up from 6, and 21 labs, up from 10. Every lesson and introduction has a figure, and the introductions open with an everyday example. Pictures, spectra, masks and warps are computed from `labs/image-models.js` and `labs/scene-models.js`. An invented drainage basin with two plant mats and a marker post runs from the first lesson to the capstone. One colour keeps one meaning: blue for the incoming signal, orange for the result, violet for weights, rays and models, green for a reference, red for unwanted effects and yellow for limits.

Dense paragraphs were divided and technical terms are explained where they first appear. The verification above describes the course before this review. Questions, answers and the capstone did not change.

A follow-up review corrected captions, drawings, labs and equation legends. The camera lab now runs from a focal scale of 400 to 800 pixels and a radial coefficient of −0.3 to 0.3. In that range the lens model never folds the picture over itself. The stripe lab uses a mean brightness of 0.45, so stripes that the filter has removed do not return when only one or two bits are stored. Depth bands stay open at the top when they continue beyond the plot.
