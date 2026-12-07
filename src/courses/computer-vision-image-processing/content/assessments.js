import { item } from './lesson.js';

function review(id, title, questions) {
  return { id: id + '-review', title, questions };
}

export const checks = {
  acquisition: review('image-acquisition', 'Review the acquisition chain', [
    item('sampling-and-quantization', 'coarser-grid', [
      'A 10 μm pitch sensor is followed by 2× spatial downsampling. Which maximum retained band along one axis supports the coarser grid?',
      ['25 cycles/mm', '50 cycles/mm', '100 cycles/mm'], 0,
      'The new pitch is 20 μm = 0.02 mm in equivalent coordinates. The Nyquist limit is 1/(2 × 0.02) = 25 cycles/mm.',
    ]),
    item('color-and-channels', 'average-light', [
      'Two RGB camera previews were saved as sRGB from different exposures. Which approach supports comparing scene light?',
      ['Average the browser display codes', 'Decode the transfer and reconcile exposure and calibration', 'Compare the blue and red byte positions'],
      1, 'Decoding recovers linear display-light units. Camera response and exposure information are also needed to infer comparable scene quantities.',
    ]),
  ]),
  fidelity: review('image-fidelity', 'Review contrast, noise and coding', [
    item('histograms-and-contrast', 'clip-first', [
      'You average four recorded exposures. The target clipped at the same pixels in all four. Which quantity remains unknown at those pixels?',
      ['The stored maximum code', 'The number of saved frames', 'The input signal above the ceiling'],
      2, 'Averaging clipped values stabilises the recorded maximum and supplies no estimate of how far above it the signal was.',
    ]),
    item('image-compression', 'coding-or-noise', [
      'False boundaries recur at regular block intervals only after JPEG recording. Which comparison tests the suspected cause?',
      ['Compare the same frame before encoding and after decoding', 'Compare two unrelated compressed scenes', 'Measure only the compressed frame rate'],
      0, 'A fixed input isolates the encode/decode path. Use the same edge operator and compare with the reference boundaries.',
    ]),
  ]),
  operators: review('image-operators', 'Review filter response and evidence', [
    item('sobel-and-canny', 'signed-polarity', [
      'A signed first-difference image is clipped to an unsigned byte before magnitude is computed. Which symptom should you expect?',
      ['Loss of edges with negative response', 'Loss of edges with positive response only', 'A twofold increase in the spatial sample rate'],
      0, 'Negative differences become zero. Compute gradient magnitude before display conversion.',
    ]),
    item('restoration-and-enhancement', 'weak-band', [
      'A frequency with little signal transmission has amplified noise after deblurring. Which change addresses this under the same degradation model?',
      ['Sharpen the restored image further', 'Increase regularisation and check edge error', 'Decode the saved output as a different channel order'],
      1, 'Regularisation reduces inverse gain where the transfer is weak. Measure the resulting bias and noise on known targets.',
    ]),
  ]),
  regions: review('image-regions', 'Review masks, regions and overlap', [
    item('morphology-and-components', 'contact', [
      'Two bright objects are separate after thresholding and become one region after closing. Which check addresses count bias?',
      ['Compare count and mask overlap before and after closing against labelled objects', 'Compare only the code histogram after closing', 'Replace every diagonal connection with a blank pixel'],
      0, 'Closing can bridge a gap. Labelled object counts and mask overlap show different effects of the operation.',
    ]),
    item('classical-segmentation', 'valid-overlap', [
      'Within valid pixels a prediction marks 12, truth marks 10 and 8 overlap. What is IoU?',
      ['8/22', '8/14', '8/10'], 1, 'Union = 12 + 10 − 8 = 14. Pixels outside the valid region have already been excluded.',
    ]),
  ]),
  geometry: review('calibrated-views', 'Review calibrated alignment', [
    item('camera-calibration', 'crop', [
      'Crop 30 columns from the left with no resizing. Which horizontal intrinsic changes?',
      ['The focal scale falls by 30 px', 'The radial coefficient rises by 30', 'The principal point coordinate falls by 30 px'],
      2, 'The new coordinate origin is 30 columns to the right in the old image. The pixel scale is unchanged.',
    ]),
    item('robust-alignment', 'plane', [
      'A planar warp has many inliers on ground markers, but posts misalign between translating views. How should the evidence be used?',
      ['Apply the warp to the plane and evaluate the posts with depth-aware geometry', 'Increase the threshold until all post matches count as inliers', 'Interpret the post residuals as a direct measure of pixel bit depth'],
      0, 'A planar consensus supports the ground warp. Objects above or below the plane may have parallax that the warp cannot explain.',
    ]),
  ]),
  multipleViews: review('multiple-views', 'Review motion and reconstruction', [
    item('epipolar-stereo', 'baseline', [
      'A target at fixed distance has 4 px disparity. Under the same focal scale, what would doubling the rectified baseline predict?',
      ['2 px', '4 px', '8 px'], 2, 'From d = fₓB/Z, disparity scales directly with baseline for fixed depth and focal scale.',
    ]),
    item('reconstruction-and-photogrammetry', 'small-baseline', [
      'Feature tracks are repeatable and reprojection errors small after a near-pure rotation. What additional data helps establish metric depth?',
      ['More frames with only the same rotation centre', 'Images with translated viewpoints and surveyed metric control', 'A larger histogram bin size'],
      1, 'Translation introduces parallax for triangulation, and surveyed control constrains scale. Residuals alone cannot establish these properties.',
    ]),
  ]),
  learning: review('learning-from-images', 'Review labels and model outputs', [
    item('learned-segmentation', 'task', [
      'Which setup can count touching pieces while retaining their spatial footprint?',
      ['Image-level presence labels and a classifier', 'One combined semantic debris mask', 'Per-object mask annotations and instance predictions'],
      2, 'The task requires a mask and object identity for each piece, even across touching boundaries.',
    ]),
    item('training-data-and-transfer', 'valid-shift', [
      'A pretrained classifier will be used at new sites. Which split and transformation pair is appropriate?',
      ['Group by site and apply paired label transforms on training images', 'Randomise adjacent frames across splits and augment test labels only', 'Select test frames from training sites and change preprocessing per score'],
      0, 'Grouping by site exercises the claimed deployment shift. Paired label transforms keep geometric supervision in register.',
    ]),
  ]),
  assurance: review('vision-assurance', 'Review an operational decision', [
    item('metrics-and-domain-shift', 'count-duplicates', [
      'A detector reports a true hit and a duplicate for one object, while missing a second object. What are precision and recall?',
      ['1.00 and 0.50', '0.50 and 0.50', '0.50 and 1.00'], 1,
      'One true positive, one false positive and one false negative give 1/2 precision and 1/2 recall.',
    ]),
    item('edge-performance', 'night-detection-and-timing', [
      'A reduced-size detector meets its timing deadline and misses more small targets at night. What evidence supports a release decision?',
      ['The device throughput alone', 'The mean test accuracy across all frames alone', 'Night small-target error and timing measurements against the operating limits'],
      2, 'Both conditions matter. Measure the relevant failure slice and make timing and accuracy constraints explicit.',
    ]),
  ]),
};

export const capstone = {
  id: 'basin-monitoring-project',
  title: 'Measure floating vegetation from a basin camera',
  description: 'Deliver a reproducible estimate and an operating decision for six synthetic cases.',
  task: 'Use the Python fixture from Sources. Preserve the acquisition, align each frame and validity mask to the anchor, compare the fixed and reference-based masks, and explain which holdouts support an area estimate. Submit a per-scene ledger and a deployment validation outline. After recording the frozen replay, vary glare strength and report the first setting where the fixed subtraction rule fails.',
  criteria: [
    'Record units, coordinate convention, source-to-anchor shift, preprocessing, valid coverage and original versus display lineage.',
    'Show both foreground counts, intersection and union or IoU, area in square metres, and the acceptance decision for each scene.',
    'Explain why a matching shadow reference recovers the area and a stale one requires abstention. Reproduce the glare failure and both coverage abstentions. Identify evidence that could flag glare or stale calibration in deployment.',
    'Set a timing and freshness requirement and identify independent held-out sites, light conditions and reference measurements for operational validation.',
  ],
  questions: [
    item('monitoring-capstone', 'scale', [
      'Sixteen valid positive pixels each represent 0.25 m² on the basin plane. What area is predicted?',
      ['0.25 m²', '4.00 m²', '16.00 m²'], 1, 'Multiply 16 pixels by 0.25 m²/pixel. Report coverage and the geometry evidence as well.',
    ]),
    item('monitoring-capstone', 'validity', [
      'The partial scene has 24 valid pixels out of 36. What should the pipeline publish under the 80% rule?',
      ['A full-area estimate with 67% coverage', 'A full-area estimate of zero', 'Coverage and an abstention for full area'], 2,
      '24/36 is about 67%, below the gate. Preserve the partial evidence and withhold the full-region result.',
    ]),
    item('edge-performance', 'deadline', [
      'Which final test best supports a fresh basin estimate on the target edge device?',
      ['Timestamp capture to delivery under sustained load and count deadline misses', 'Measure one inference pass on the developer workstation', 'Compare saved PNG and JPEG sizes after the replay'], 0,
      'Freshness includes capture, queues, compute and delivery. Exercise representative input and report missed and dropped frames.',
    ]),
  ],
};
