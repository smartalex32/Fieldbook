# Computer Vision & Image Processing course plan

Reserved ID `computer-vision-image-processing` · Sensors · Plan prepared 7 December 2026

## Scope and preparation

An entry-level course for STEM practitioners building or evaluating civilian imaging systems. Start with arrays, algebra and a drainage-basin camera. Introduce vectors, matrix multiplication, probability and Python conventions as they become necessary. The 505-minute estimate covers 30 topic lessons at 14 minutes each, eight five-minute unit reviews and 45 minutes for the final capstone lesson and project. Model training, image acquisition and field work are optional extensions.

Published refreshers are AI/ML supervised evaluation (`ai-ml/foundations-sup-eval`), DSP sampling (`digital-signal-processing/sampling-and-aliasing`), EO/IR sampling (`electro-optical-infrared-engineering/contrast-and-sampling`), Coordinate Systems homogeneous transforms (`coordinate-systems-transformations/homogeneous-transforms`), Robotics vision (`robotics-autonomous-systems/vision-and-perception`) and Graphics cameras (`gfx/gfx-cameras-projections-frustums`). They are optional. Map the optical frame to the graphics camera's up and viewing axes or to the robotics body frame, which uses x forward, y left and z up.

## Sources

Inspection date for the entries below is **7 December 2026**. The source statuses distinguish curriculum review, API or implementation inspection, and research abstract review. The author compared the Szeliski chapter sequence with MIT’s classical-to-learned syllabus and Stanford’s learned-vision schedule. Fieldbook places acquisition and operators before calibration, geometry before reconstruction, and annotation and holdout design before performance claims.

| Source | Inspection status and use |
| --- | --- |
| Richard Szeliski, *Computer Vision: Algorithms and Applications*, second edition, Springer, 2022, Ch. 2–13, pp. 27–680. [Publisher contents and chapter abstracts](https://link.springer.com/book/10.1007/978-3-030-34372-9) · [Author edition and errata](https://szeliski.org/Book/) | Contents, official edition and errata inspected. Core sequence and chapter ranges. |
| MIT CSAIL, 6.S058 *Introduction to Computer Vision*, Spring 2026. [Lecture schedule and readings](https://introtocv.github.io/schedule.html) | Schedule inspected. Image formation, spatial and Fourier filtering, features, geometry, motion and deep models. |
| Stanford University, CS231n *Deep Learning for Computer Vision*, Spring 2026. [Lecture schedule](https://cs231n.stanford.edu/schedule.html) | Schedule inspected. CNNs, detection, semantic and instance segmentation, transformers, 3-D and image-language. |
| OpenCV 4.13.0, *Image Processing in OpenCV* and *Image Filtering*. [Tutorial index](https://docs.opencv.org/4.13.0/d2/d96/tutorial_py_table_of_contents_imgproc.html) · [Filter API](https://docs.opencv.org/4.13.0/d4/d86/group__imgproc__filter.html) | Tutorial index and filter contract inspected. Borders, derivative depth, smoothing and correlation. |
| OpenCV 4.13.0, *Miscellaneous Image Transformations* and *Structural Analysis and Shape Descriptors*. [Threshold API](https://docs.opencv.org/4.13.0/d7/d1b/group__imgproc__misc.html) · [Shape API](https://docs.opencv.org/4.13.0/d3/dc0/group__imgproc__shape.html) | API inspected. Threshold relation, adaptive window, label statistics and connectivity. |
| OpenCV 4.13.0, *Camera Calibration and 3D Reconstruction*. [API and model](https://docs.opencv.org/4.13.0/d9/d0c/group__calib3d.html) · [Calibration tutorial](https://docs.opencv.org/4.13.0/dc/dbb/tutorial_py_calibration.html) | Model and tutorial inspected. World-to-camera transform, radial and tangential distortion, robust alignment, disparity and triangulation. |
| OpenCV 4.13.0, *Feature Matching* and *Optical Flow*. [Matching tutorial](https://docs.opencv.org/4.13.0/dc/dc3/tutorial_py_matcher.html) · [Motion tutorial](https://docs.opencv.org/4.13.0/d4/dee/tutorial_optical_flow.html) | Tutorials inspected. Norms, nearest-neighbour matching, sparse Lucas–Kanade and dense flow. |
| NumPy, *Discrete Fourier Transform*, v2.5 manual. [FFT conventions](https://numpy.org/doc/2.5/reference/routines.fft.html) | Stable manual viewed as v2.5. Axis, coefficient ordering and scaling. |
| ITU-T Recommendation T.81, September 1992. [JPEG specification record](https://www.itu.int/rec/T-REC-T.81/en) | Recommendation record inspected. DCT-based lossy JPEG and the distinction between coding and quantisation. |
| PyTorch, *Transfer Learning for Computer Vision Tutorial*. [Fine-tuning and fixed features](https://docs.pytorch.org/tutorials/beginner/transfer_learning_tutorial.html) | Official tutorial inspected. Classifier replacement, freezing and preprocessing. |
| He et al., *Mask R-CNN*, ICCV 2017. [Author manuscript](https://arxiv.org/abs/1703.06870) | Abstract inspected. Per-object mask branch. |
| Dosovitskiy et al., *An Image is Worth 16x16 Words*, ICLR 2021. [Author manuscript](https://arxiv.org/abs/2010.11929) | Abstract inspected. Patch sequence and transfer. |
| Radford et al., *Learning Transferable Visual Models From Natural Language Supervision*, ICML 2021, pp. 8748–8763. [Conference record](https://proceedings.mlr.press/v139/radford21a.html) | Abstract inspected. Image–text matching and zero-shot transfer. |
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

| Group and unit | Ordered lessons with planned media |
| --- | --- |
| Foundations · `image-acquisition` | `digital-image-formation` formation figure → `sampling-and-quantization` sampling figure → `color-and-channels` |
| Foundations · `image-fidelity` | `histograms-and-contrast` histogram lab → `image-noise` noise lab → `image-compression` |
| Applied · `image-operators` | `spatial-kernels` kernel lab → `smoothing-and-sharpening` kernel lab, smoothing preset → `sobel-and-canny` edges lab, Sobel preset → `spatial-frequency` frequency figure → `restoration-and-enhancement` |
| Applied · `image-regions` | `thresholding` segmentation lab, threshold preset → `morphology-and-components` edges lab, morphology preset → `classical-segmentation` segmentation lab, comparison preset |
| Applied · `calibrated-views` | `camera-projection` projection figure and camera lab → `camera-calibration` camera lab, distortion preset → `warps-and-registration` → `feature-matching` matching lab → `robust-alignment` matching lab, consensus preset |
| Advanced · `multiple-views` | `epipolar-stereo` stereo figure and stereo lab → `optical-flow` flow lab → `reconstruction-and-photogrammetry` |
| Advanced · `learning-from-images` | `cnn-classification` → `object-detection` evaluation lab, ranking preset → `learned-segmentation` output figure and segmentation lab → `training-data-and-transfer` → `vision-transformers-and-language` |
| Advanced · `vision-assurance` | `metrics-and-domain-shift` evaluation lab → `vision-in-practice` → `edge-performance` → `monitoring-capstone` |

Lesson prerequisites follow the arrows within each unit. The initial dependencies are formation for image fidelity, noise for operators, histogram and spatial kernels for regions, formation and spatial kernels for calibrated views, camera poses and robust matching for multiple views, kernels for CNNs, and learned segmentation and training data for assurance. Use additional earlier links where a lesson has a distinct dependency, such as mask IoU for the capstone.

## Labs and independent checks

All labs use deterministic synthetic input, PlotKit controls and local state. React renders results from pure JavaScript. Test the models with arithmetic oracles and compare applicable operators against Python OpenCV and NumPy. Browser verification covers reset, keyboard and touch, both themes, and narrow layouts using the integrated course or a disposable local mounting harness.

| Lab | Controls, relation and limits | Independent test |
| --- | --- | --- |
| `histogram` | Gain and black-point offset on fixed 8-bit samples. Display clipping and histogram counts. | Conservation of count, exact 0/255 bins, complete saturation. |
| `noise` | Additive amplitude and Gaussian versus impulse corruption on a constant patch. Fixed random stream. | Zero-amplitude identity, reproducibility, impulse median, bounded output. |
| `kernels` | Asymmetric gradient, Gaussian-like smoothing, median, sharpening. Correlation or convolution and selectable border. | Impulse reversal, DC preservation, signed step and zero border. |
| `edges-and-morphology` | Sobel threshold or opening/closing on a small grid. Edge mode is a gradient lesson; Canny is explained and demonstrated separately in Python. | Constant has zero gradient, step magnitude, 4/8 connectivity, open isolated pixel, close isolated hole. |
| `segmentation` | Global or local threshold and mask overlap with synthetic truth. | Strict equality, predicted empty, both empty, illumination ramp and exact intersection. |
| `camera` | Depth, focal length and one radial coefficient, off-axis point. | Doubling depth halves offset in pinhole mode, zero depth invalid, centre fixed, compare OpenCV `projectPoints`. |
| `matching` | Ratio and geometric tolerance on fixed candidate pairs, with exhaustive minimal translation hypotheses. | Tie and unavailable neighbour rejection, four coherent inliers and the planted translation. The independent random-sampling calculation at 50% inliers and 99% success gives seven trials for a one-point translation model and 72 for a four-point homography model. |
| `stereo` | Change disparity and baseline for rectified cameras. | Positive depth, zero or negative disparity invalid, exact one-pixel depth intervals. |
| `flow` | Change translation and add independent gradient evidence. Local least squares under brightness constancy. | Exact 2-D solve and rank-deficient straight edge, compare direct NumPy least squares. |
| `evaluation` | Confidence and IoU cutoff, ranked predictions and duplicate handling. | Truth assignment, tie ordering, no truths, exact AP and empty predictions. |

## Assessments and capstone

One applied scored item and one revealable exercise per lesson. Two cumulative items per unit. Three capstone items verify conventions and decisions. The synthetic drainage-basin capstone progresses from an acquisition/measurement ledger, to registered and masked basin coverage, to held-out evaluation with illumination change and a timed deployment decision. Use a versioned deterministic fixture and provide expected numeric endpoints, an abstention path, and criteria for traceability. Keep visually enhanced images on a separate branch from calibrated measurements. Provide executable NumPy/OpenCV exercises, including a baseline and known-truth checks, and a representative PyTorch example using explicit input, target and output shapes.

## Conventions and review targets

- Array indexing uses row `r`, column `c`; pixel coordinate `(u,v)` corresponds to column and row with origin at the centre of the top-left pixel. Image x points right, y down. Camera x points right, y down, z forward. World and camera positions are metres; focal length and principal point in the camera matrix are pixels.
- `I` is intensity or a named channel, with code values or calibrated units stated; `T` is an intensity threshold. `K` is the intrinsic matrix, `R,t` map world to camera, and `X_c,Y_c,Z_c` are camera coordinates. `B` is stereo baseline in metres, `d=u_L-u_R` is disparity in pixels and `Z` is depth in metres. `Δu,Δv` are flow components in pixels per frame interval.
- Inspect linear colour versus display coding, saturation and quantiser endpoints, two-axis DFT shift, integer conversions and signed derivatives, border policy and nonlinear filters, label zero and connectivity, transform direction and interpolation, planar versus general 3-D scenes, roll/rotation, near-zero disparity and aperture ambiguity. Test absent classes, empty masks, duplicate predictions, confidence ties and grouped splits. Record separate latency, coverage, error and freshness evidence.
- Original schematic figures cover formation, sampling, Fourier orientation, projection, epipolar geometry and output labels. Place drawings beside the explanation and verify labels, axis direction, dark/light contrast and 320 px rendering.
- Plan status: author source and coverage review completed 7 December 2026. Technical verification and instructional walkthrough follow implementation. Author-independent course review and human subject-matter approval are pending.

## Deferred and excluded topics

Derivations of five-point solvers, bundle-adjustment implementation, neural radiance fields, codec implementation, full model training benchmarks, and regulated clinical or operational qualification require specialist follow-up. Course examples use civilian and synthetic scenes.
