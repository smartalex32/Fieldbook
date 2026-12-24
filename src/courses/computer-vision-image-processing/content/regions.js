import { lesson, m } from './lesson.js';
import { source as s } from './sources.js';

export const regions = [
  lesson({
    id: 'thresholding', title: 'Global, Otsu and adaptive thresholds',
    intuition: 'The same object looks darker on one side of the basin. Compare a single brightness cutoff with a rule that uses the brightness of the pixels nearby.',
    summary: 'Build a binary mask with an explicit threshold, polarity and neighbourhood.',
    prerequisites: ['histograms-and-contrast', 'spatial-kernels'],
    concepts: [
      ['Select a foreground polarity', m`A **binary mask** labels pixels as foreground, the part you want, or background. **Polarity** says whether the foreground is the brighter or the darker side of the cutoff.

A bright-foreground rule sets $M[r,c]=1$ if $I[r,c]>T$, and 0 otherwise. $I$ and $T$ use the same intensity units and $M$ is unitless. OpenCV binary threshold uses a strict greater-than comparison, so a pixel equal to $T$ is background. The inverse rule includes equality in its foreground.`],
      ['Choose a global or local threshold', 'A global threshold applies one value to the frame. Otsu’s method picks that value from the histogram. It tries every split into a dark group and a bright group and keeps the one that sets the two groups furthest apart. The measure it uses is called the between-class variance. It works well when the histogram has two separate humps.\n\nAn **adaptive threshold** changes from place to place. It uses the mean of the pixels nearby, minus an offset that you choose. Choose an odd window larger than typical foreground detail but small enough to follow the illumination scale.'],
      ['Declare what the mask omits', 'Exclude pixels outside the measurement region and record valid coverage. Darkening across the scene can erase true detections for a global rule. A local threshold can respond to texture in the background or lose wide uniform interiors.'],
    ],
    figureAfter: 'Select a foreground polarity',
    conceptFigures: { 'Choose a global or local threshold': ['uneven-light-profile', 'otsu-split'], 'Declare what the mask omits': 'valid-region' },
    example: ['Threshold an unevenly lit patch', 'An object pixel at 96 codes and its neighbourhood mean of 88 pass a local threshold of 88 + 5 = 93, but fail a global threshold of 120. With OpenCV adaptive mean thresholding, C = −5 gives a mean-plus-five rule. Implementation rounding can matter at the boundary.'],
    practice: ['Threshold [79, 80, 81] at 80 with strict bright-foreground polarity.', 'The binary mask is [0, 0, 1]. For the inverse rule it is [1, 1, 0].'],
    check: ['Which threshold uses a statistic that changes across image coordinates?', ['A fixed global code cutoff', 'A local neighbourhood mean plus offset', 'The single Otsu cutoff for a frame'], 1, 'The local mean changes as the neighbourhood moves. Otsu selects one global split in this use.'],
    lab: 'segmentation',
    labPrompt: 'Lower the global cutoff until the darker target on the left appears. Count the extra background pixels, then switch to the local mean.',
    labModelNote: 'Local comparison uses a floating-point window mean and an explicit replicated border. OpenCV byte implementations can round the mean.',
    sources: [s.threshold, s.imgproc],
  }),
  lesson({
    id: 'morphology-and-components', title: 'Morphology and connected components',
    intuition: 'A mask has specks, small holes and regions that touch only at corners. Choose which features to keep and say which neighbours count as connected before counting objects.',
    summary: 'Clean a binary mask and explain how neighbourhood connectivity changes a component count.',
    prerequisites: ['thresholding', 'spatial-kernels'],
    concepts: [
      ['Erode or dilate a region', 'A **structuring element** gives the offsets used by a morphology operation. A common one is a 3 × 3 square centred on the pixel.\n\n**Erosion** keeps a pixel only when every position under the element is foreground, so regions shrink. **Dilation** turns a pixel on when any position under the element is foreground, so regions grow.\n\nDeclare what lies outside the image. Use physical scale when the structuring element can erase a target.'],
      ['Compose operations in the correct order', '**Opening** is erosion followed by dilation. It removes anything too small for the element to fit inside. The same element can trim a larger region near a hole or a thin connection. \n\n**Closing** is dilation followed by erosion. It can fill small holes and join nearby structures. Both can change measured area and counts, so compare the original and transformed masks.'],
      ['Count connected regions', 'Four-connectivity links pixels sharing an edge. Eight-connectivity also links diagonal neighbours. Connected component labelling assigns an ID to each foreground group. OpenCV connectedComponentsWithStats reserves label 0 for background and returns area in pixels, bounding box and centroid for each label.'],
    ],
    figureAfter: 'Erode or dilate a region',
    conceptFigures: { 'Compose operations in the correct order': 'opening-and-closing', 'Count connected regions': 'four-or-eight' },
    example: ['Count a diagonal contact', m`Three foreground pixels form a diagonal chain, touching only at their corners. There are three groups under 4-connectivity and one under 8-connectivity.

~~~python
import cv2 as cv
import numpy as np

mask = np.eye(3, dtype=np.uint8)
for connectivity, expected in [(4, 3), (8, 1)]:
    count, labels, stats, centroids = cv.connectedComponentsWithStats(
        mask, connectivity=connectivity
    )
    assert count - 1 == expected
    assert stats[1:, cv.CC_STAT_AREA].sum() == 3
~~~`],
    practice: ['Which composition removes a lone foreground pixel in an otherwise empty interior, using a filled 3 × 3 element?', 'Opening erodes the pixel because its 3 × 3 neighbourhood is incomplete. Subsequent dilation of the empty image leaves it empty.'],
    check: ['What generally happens when closing bridges a one-pixel gap between two foreground islands?', ['The connected foreground count can fall', 'The connected foreground count must rise', 'The foreground area must fall'], 0, 'Closing can join the two groups into one. Its area and connectivity effects are separate readouts.'],
    lab: 'edges-and-morphology', labOptions: { initialMode: 'opening' },
    labPrompt: 'Compare the unprocessed mask, opening and closing. Inspect the area lost around the hole after opening. Change connectivity and explain which pixels can count as one region.',
    labModelNote: 'The morphology model uses a centred 3 × 3 square and zero extension for both passes. Edge-of-image pixels can behave differently under other policies.',
    sources: [s.filter, s.shape, s.imgproc],
  }),
  lesson({
    id: 'classical-segmentation', title: 'Region segmentation and mask overlap',
    intuition: 'A mask can look plausible while missing part of the object and including extra pixels. Compare its actual overlap with a labelled mask.',
    summary: 'Build and audit a classical mask pipeline with reference labels and intersection over union.',
    prerequisites: ['morphology-and-components', 'thresholding'],
    concepts: [
      ['Separate pixels into meaningful regions', 'Segmentation assigns spatial labels. Start with the region of interest, a material or colour feature and a threshold. Then clean the mask with morphology, or reject regions with the wrong size or shape.\n\nTouching objects need another step. The **watershed** method treats the picture as a landscape. Water rises from a seed placed in each object, and a border is drawn where two pools meet. Wrong seeds can split one object or merge two.'],
      ['Compare the result with explicit truth', m`Intersection over union (IoU) is $|P\cap G|/|P\cup G|$ for predicted mask $P$ and reference mask $G$ in the same valid pixel domain. The numerator and denominator are pixel counts and their ratio is dimensionless.

If neither mask marks any pixel, the union is empty and the ratio has no value. This course shows it as undefined and reports empty-scene outcomes separately.`],
      ['Use measurement units and valid coverage', 'A pixel count can estimate physical area after calibration on a plane with a known scale. If the camera looks at an angle or the surface is uneven, each pixel covers a different area. Then you need the **footprint** of every pixel, the patch of ground it sees.\n\n A constant square-metres-per-pixel factor can bias totals. Exclude invalid pixels consistently from both masks and report the excluded fraction.'],
    ],
    figureAfter: 'Separate pixels into meaningful regions',
    conceptFigures: { 'Separate pixels into meaningful regions': 'watershed', 'Compare the result with explicit truth': 'overlap-counts', 'Use measurement units and valid coverage': 'oblique-footprint' },
    example: ['Audit a candidate mask', 'The prediction covers 18 pixels and the reference covers 20, with 15 in common. The union has 18 + 20 − 15 = 23 pixels. IoU is 15/23 ≈ 0.652. The prediction missed five pixels and added three.'],
    practice: ['A mask classifies all pixels as background. The valid reference has 12 foreground pixels. Find IoU.', 'The intersection is empty and the union has 12 pixels, so IoU = 0/12 = 0. If the reference is also empty, the denominator is zero and this course reports IoU as undefined.'],
    check: ['Which two statistics determine mask IoU when the intersection is known?', ['Image width and image height', 'The two foreground counts', 'The two mean pixel intensities'], 1, 'The foreground counts sum to the union plus the intersection. Subtract the intersection once.'],
    applications: 'Basin project, mask milestone. Run a fixed threshold on the synthetic targets. Record false positives and misses against reference pixels, then compare a local rule. Keep the mask, cutoff, polarity and valid region with each result.',
    lab: 'segmentation', labOptions: { initialMethod: 'adaptive' },
    labPrompt: 'The lab opens with the local mean. Switch to the global cutoff without moving a slider. Use the intersection, union and missed-pixel counts to explain the gap in the scores.',
    labModelNote: 'Ground truth is the planted foreground. The lab compares threshold decisions on valid synthetic pixels before any physical area conversion.',
    sources: [s.processing, s.imgproc, s.coco],
  }),
];
