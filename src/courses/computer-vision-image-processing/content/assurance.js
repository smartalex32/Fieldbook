import { lesson, m } from './lesson.js';
import { source as s } from './sources.js';

export const assurance = [
  lesson({
    id: 'metrics-and-domain-shift', title: 'Precision, recall, average precision and domain shift',
    intuition: 'A detector works on a bright afternoon and misses more objects in shade. Compare those conditions at the chosen threshold as well as across the ranked list of predictions.',
    summary: 'Distinguish an operating-point metric from a ranking metric and evaluate performance by capture condition.',
    prerequisites: ['object-detection', 'learned-segmentation', 'training-data-and-transfer'],
    relevance: 'Review [supervised evaluation in AI and Machine Learning](#course/ai-ml/foundations-sup-eval) for held-out evidence and operating thresholds.',
    concepts: [
      ['Measure a specific decision threshold', m`At a confidence cutoff, precision is $TP/(TP+FP)$ and recall is $TP/(TP+FN)$. $TP,FP,FN$ count matched detections, false detections and missed reference objects. Precision is undefined with no selected predictions, and recall is undefined with no reference positives. Report counts and the denominator policy alongside percentages.`],
      ['Summarise a ranked list with a declared convention', 'A precision–recall (PR) curve varies the score cutoff. Average precision (AP) summarises the ranking. The lab averages the precision at each true-positive rank over the number of reference objects, giving any missed objects zero contribution. COCO detection evaluation uses an interpolated precision envelope, 101 recall thresholds, and averages over IoU thresholds from 0.50 to 0.95 in its main AP summary. State the metric implementation and configuration.'],
      ['Slice evaluation by deployment conditions', '**Domain shift** means the images or their labels are distributed differently when you use the model than when you developed it. A change from daylight to night lighting is one way this can happen. Report per-site and per-condition scores and counts along with aggregates. Select the operating threshold on validation data, then freeze it for the held-out test. Use representative difficult cases and declare what triggers human review or abstention.'],
    ],
    example: ['Calculate ranking AP by hand', 'For two reference objects and ranked outcomes TP, FP, TP, the precision at true-positive ranks is 1 and 2/3. Teaching AP = (1 + 2/3)/2 = 5/6. Retaining the first two detections gives operating precision 1/2 and recall 1/2.'],
    questions: [
      ['A detector finds three of five reference objects and adds two false boxes. What is its precision?', 'Three of the five reported boxes are correct, so precision is 3/(3 + 2) = 0.60.'],
      ['A detector finds three of five reference objects and adds two false boxes. What is its recall?', 'It detects three of the five references, so recall is 3/5 = 0.60.'],
    ],
    check: ['Which evidence best tests whether the operating threshold transfers to a new camera site?', ['Final scores on a held-out site with the threshold frozen', 'Training scores with the threshold tuned per frame', 'A larger batch from the original training site'], 0, 'A held-out acquisition group tests the claimed transfer without reusing test outcomes for tuning.'],
    lab: 'evaluation',
    labPrompt: 'Move confidence at fixed IoU and compare precision and recall with AP. Then change IoU and observe when the ranking outcomes change.',
    labModelNote: 'AP uses every ranked prediction in the fixture. Confidence selects an operating point, and the IoU cutoff changes the matches themselves.',
    sources: [s.coco, s.recognition, s.stanford],
  }),
  lesson({
    id: 'vision-in-practice', title: 'Design evidence for civilian vision applications',
    intuition: 'The same camera output can support different decisions. An image label might support a presence check, while reporting area requires a calibrated scale.',
    summary: 'Choose acquisition, outputs and reference evidence to suit six distinct civilian tasks.',
    prerequisites: ['classical-segmentation', 'reconstruction-and-photogrammetry', 'metrics-and-domain-shift'],
    concepts: [
      ['Industrial and scientific measurements', 'On a parts line, use controlled lighting, a rigid mount and gauge coupons with measured defects. Report false rejects and missed defects per lot as well as repeatability across shifts. In microscopy, record objective, scale, staining and focus, and compare counts or dimensions against prepared slides or independent measurements.'],
      ['Medical, environmental and aerial evidence', 'For a medical research example such as delineating structures in a retrospective image set, split by patient, document acquisition and reader agreement, and evaluate against a reference review protocol. Deployment needs clinical and regulatory evidence beyond an image benchmark. In environmental monitoring, separate glare, water level and seasonal appearance. Aerial mapping needs overlap, georeferencing and independent ground check points.'],
      ['Robotic perception and recovery', 'A survey robot can use images for visual odometry, obstacle evidence and inspection. Tie the estimate to the correct time and coordinate frame. Use an independent reference route or range observations and record the response to occlusion, repeated texture, time gaps and stale outputs. Specify a safe limited mode when perception evidence is weak.'],
    ],
    example: ['Separate reference quantities', 'A floating-mat mask can be compared with a labelled image for overlap. Its area in square metres also needs surveyed scale or geometry. A launch permit for an autonomous survey needs operating evidence about control, communications and recovery. Each claim requires its own check.'],
    practice: ['A particle counter performs well on random frames from one microscope slide. What additional validation design supports a claim across specimen preparations?', 'Hold out whole slides or preparation batches, include representative optics and staining variation, and compare counts against a reference protocol and independent readers on those held-out groups.'],
    check: ['Which reference directly tests the horizontal accuracy of an aerial orthomosaic?', ['Mean detector precision on cropped frames', 'Independent surveyed check points withheld from fitting', 'The average encoded image size'], 1, 'Compare map positions of withheld check points with surveyed coordinates in the same reference system.'],
    sources: [s.recognition, s.sfm, s.reconstruction, s.stanford],
  }),
  lesson({
    id: 'edge-performance', title: 'Real-time vision on edge hardware',
    intuition: 'A single image arrives every 50 ms, but processing takes 55 ms. Watch what happens to the age of results if the system queues every image.',
    summary: 'Build an end-to-end latency budget and verify model optimisations on target hardware.',
    prerequisites: ['metrics-and-domain-shift', 'vision-in-practice'],
    concepts: [
      ['Time the complete pipeline', 'Trace exposure, transfer, decode, preprocessing, inference, postprocessing and transport to the consumer. Distinguish throughput in frames per second from per-frame latency and freshness. Report latency percentiles, deadline misses and dropped frames under sustained representative load, including warm-up state and temperature. An MLPerf inference benchmark reports results for its own scenarios. Measure capture, transfer and decoding in your pipeline to establish a capture-to-decision deadline.'],
      ['Make resource trade-offs measurable', 'Smaller inputs can remove tiny objects. Lower numerical precision can change score ordering or mask edges. Quantisation-aware training or post-training calibration can reduce conversion error. Test preprocessing, accuracy by slice, power, peak memory and end-to-end latency together on the target device.'],
      ['Define queue and fallback policies', 'If arrival rate exceeds service rate, a FIFO queue accumulates frame age. A freshness-first monitor can bound the queue and drop stale frames with explicit accounting. A recorder may instead preserve every capture for later processing. Measure both the analysed proportion and the age of delivered decisions.'],
    ],
    example: ['Check a live budget', 'At 20 frames/s, a new frame arrives every 50 ms. Sequential per-frame stages of 8, 12, 25 and 10 ms require 55 ms before any queueing, a ceiling of about 18.2 frames/s on one serial worker. Pipelining could raise throughput and still leave each frame with 55 ms of nominal stage latency.'],
    practice: ['An optimisation cuts mean inference from 25 to 15 ms, but p95 capture-to-decision latency stays 90 ms. What should you inspect?', 'Trace timestamps through input queues, decode, copies, scheduling and output stages. Test under the same sustained load. The unchanged p95 can be caused by another stage or by queueing.'],
    check: ['What best supports a 100 ms deadline claim for live perception?', ['One timed model call after warm-up', 'End-to-end deadline miss rate under representative load', 'Model parameter count on the training host'], 1, 'Measure the frame from capture to decision, including queueing, and count misses under the stated workload and hardware.'],
    sources: [s.edge, s.learning],
  }),
  lesson({
    id: 'monitoring-capstone', title: 'Capstone rehearsal for basin monitoring',
    intuition: 'A shadow changes the apparent brightness of a floating patch. Compare a fixed threshold with a clear-background reference, then decide whether the evidence supports publishing the estimate.',
    summary: 'Produce a reproducible coverage estimate, diagnose glare and decide when the pipeline should abstain.',
    prerequisites: ['warps-and-registration', 'classical-segmentation', 'metrics-and-domain-shift', 'edge-performance'],
    concepts: [
      ['Prepare the acquisition and alignment ledger', 'The exercise uses 8 × 8 synthetic mono images of a flat basin. The region of interest is the inner 6 × 6 pixels at an equal-area scale of 0.25 m²/pixel. Eight labelled pixels show floating vegetation. The moving frames are shifted right relative to the surveyed anchor by a recorded amount. Align by shifting left, propagate the validity mask and exclude border fill. The cropped case deliberately loses two columns inside the region of interest. Keep the original codes and scene metadata.'],
      ['Compare a fixed baseline and a reference-based rule', 'Set a global baseline to raw intensity >90 codes. The second rule subtracts a co-registered clear-background reference captured with matching exposure and lighting in floating point and keeps differences >30 codes. Keep display contrast adjustments separate. Compare shadow with a matching reference and with an older reference from normal light. Freeze both rules before running glare, crop and occlusion holdouts.'],
      ['Gate publication and report the failure slice', 'Require at least 80% valid coverage and a verified lighting match with the reference. The synthetic fixture supplies that match flag as metadata. Establish separate evidence for that flag before deployment. Compare estimate with the eight true pixels, require an absolute error of at most 0.25 m² on a fully valid holdout, and report mask IoU and counts. For the partial scene, suppress the full-region estimate after reporting coverage. On a live system the true area is unavailable; validate a glare or uncertainty abstention rule on independent data before relying on it.'],
    ],
    example: ['Expected replay', m`The shadow moves foreground from 110 to 75 codes, so the baseline misses all eight. With the matching shadow reference at 25 codes, subtraction leaves a 50-code contrast and recovers 2.00 m². The stale normal-light reference at 60 leaves 15 codes, so subtraction misses all eight. Withhold the estimate until a matching reference is available. Glare adds two false positives for 2.50 m² and IoU 8/10, failing the 0.25 m² tolerance. Occlusion and cropping each leave 24/36 valid pixels and trigger abstention.

Use the Python fixture linked on the course Sources page to reproduce these outcomes. Pass a different glare_strength to report after recording the frozen baseline. Deliver the raw/preview lineage, alignment direction, per-scene mask and counts, a false-positive explanation, and a production validation plan with an end-to-end deadline.`],
    practice: ['A colleague drops invalid pixels and divides the observed positive count by valid coverage to estimate full coverage. What assumption needs testing?', 'The missing region must be representative for such extrapolation. Occlusion may hide a nonrandom part of the basin. The exercise therefore reports coverage and withholds the full-region estimate below its gate.'],
    check: ['The glare holdout reports IoU 0.80 and area 2.50 m² against truth 2.00 m². What does the stated rule require?', ['Pass because IoU is above 0.50', 'Pass because coverage is complete', 'Fail because area error is 0.50 m²'], 2, 'The area-error requirement is 0.25 m². Overlap and valid coverage are complementary evidence.'],
    sources: [s.alignment, s.shape, s.coco, s.reconstruction],
  }),
];
