import { lesson, m } from './lesson.js';
import { source as s } from './sources.js';

export const calibratedViews = [
  lesson({
    id: 'camera-projection', title: 'Pinhole projection and camera frames',
    intuition: 'A marker shifts in the image when it moves relative to the camera. Follow the move from its position in the world to the pixel the camera predicts.',
    summary: 'Project a positive-depth point using explicit world-to-camera and pixel conventions.',
    prerequisites: ['digital-image-formation', 'spatial-kernels'],
    relevance: 'Review [homogeneous transforms in Coordinate Systems & Transformations](#course/coordinate-systems-transformations/homogeneous-transforms) for frame direction. Compare [camera projections in Computer Graphics & Visualization](#course/gfx/gfx-cameras-projections-frustums) for the graphics convention.',
    concepts: [
      ['Move world coordinates into the camera', m`Use column vectors, camera x right, y down and z forward. The **extrinsics** describe where the camera sits and how it turns relative to the scene. They turn world coordinates into camera coordinates with $\mathbf X_c=R\mathbf X_w+t$. Points and $t$ are in metres. $R$ is a rotation matrix.

If the camera centre in world coordinates is $C$, then $t=-RC$. A point with $Z_c\leq 0$ does not project into the forward image.`],
      ['Divide by depth and apply intrinsics', m`The **intrinsics** describe how this camera maps a direction in its view to a pixel. The **focal scale** controls how large things appear. The **principal point** is the pixel straight ahead of the lens.

For an ideal camera with square-cornered pixels, $u=f_xX_c/Z_c+c_x$ and $v=f_yY_c/Z_c+c_y$. The focal scales $f_x,f_y$ and principal point coordinates $c_x,c_y$ are in pixels. The depth $Z_c$ is in metres, so $X_c/Z_c$ and $Y_c/Z_c$ are unitless.`],
      ['A pixel defines a viewing ray', 'Several 3-D points along the same ray give the same projection. Depth is needed to place a particular point on that ray. A second camera, a moved camera or a known surface can supply it.\n\nGraphics camera conventions may change the vertical and forward axes.'],
    ],
    figureAfter: 'Divide by depth and apply intrinsics',
    conceptFigures: { 'Move world coordinates into the camera': 'world-to-camera', 'A pixel defines a viewing ray': 'one-ray-many-points' },
    example: ['Project an offset point', 'With camera point (0.2, −0.1, 2) m, focal scales of 400 px and principal point (320, 240) px, u = 360 px and v = 220 px. The negative vertical displacement is above the principal point.'],
    practice: ['An aligned camera centre moves from world (0, 0, 0) to (0.3, 0, 0) m. What world-to-camera translation should be used?', 'With identity rotation, t = −C = (−0.3, 0, 0) m. A fixed world point is 0.3 m farther left in camera coordinates.'],
    check: ['A point’s camera X stays fixed and its positive depth doubles. What happens to its horizontal offset from the principal point?', ['The offset halves', 'The offset doubles', 'The offset stays fixed'], 0, 'Pinhole perspective divides the horizontal coordinate by depth before scaling.'],
    lab: 'camera',
    labPrompt: 'Set depth to 4 m from 2 m while keeping radial distortion at zero. Compare the horizontal offsets, then set depth to zero.',
    labModelNote: 'The tool projects one known camera-frame point. It reports no projection at nonpositive depth.',
    sources: [s.formation, s.calib, s.mit],
  }),
  lesson({
    id: 'camera-calibration', title: 'Calibrate and correct lens distortion',
    intuition: 'Straight lines in a calibration target can bend near the edge of a camera image. Use known marks across the frame to estimate the bend and check it on other images.',
    summary: 'Explain how a calibration estimates image geometry and verify it on held-out views.',
    prerequisites: ['camera-projection'],
    concepts: [
      ['Model departures from pinhole geometry', m`Let $x=X_c/Z_c$ and $y=Y_c/Z_c$ be **normalised coordinates**, the position in the view before the focal scale is applied. Let $r^2=x^2+y^2$ be the squared distance from the centre.

 **Radial distortion** shifts an image point toward or away from the image centre. A first radial term multiplies $(x,y)$ by $1+k_1r^2$, where $k_1$ is dimensionless in this convention. Further radial terms can follow a more complicated bend. Tangential terms $p_1,p_2$ describe a lens that is slightly tilted or off centre.

Distortion is applied before conversion to pixels.`],
      ['Estimate parameters with varied views', 'Collect known target points with a spread of tilt, distance and coverage including the image edges. Find the points in each picture. Then fit one set of intrinsics and distortion terms for the camera, and one pose for each view. A **pose** is a position and a direction.\n\nThe fit makes the **reprojection error** small. This is the distance in pixels between where a point was seen and where the model predicts it. Target dimensions set translation units. A low fitted error can accompany poor edge coverage or an unsuitable model.'],
      ['Check the acquisition configuration', 'Keep some target views out of the fit. Look at the size and direction of their errors across the frame.\n\nIf the image is resized, scale focal lengths and principal point in the chosen pixel convention. Cropping subtracts the crop origin. Test again when the lens, focus or processing changes. After correcting the bend, some output pixels have no data, so keep a mask of the valid ones.'],
    ],
    figureAfter: 'Model departures from pinhole geometry',
    conceptFigures: { 'Estimate parameters with varied views': 'board-coverage', 'Check the acquisition configuration': 'crop-and-resize' },
    example: ['Compute one radial offset', m`At $(x,y)=(0.4,0.2)$, $r^2=0.20$. With $k_1=-0.2$, the multiplier is 0.96. At $f_x=400$ px the horizontal offset changes from 160 to 153.6 px.

~~~python
import cv2 as cv
import numpy as np

point = np.array([[0.4, 0.2, 1.0]])
K = np.array([[400., 0, 320], [0, 400, 240], [0, 0, 1]])
uv, _ = cv.projectPoints(point, np.zeros(3), np.zeros(3), K,
                         np.array([-0.2, 0, 0, 0, 0]))
np.testing.assert_allclose(uv[0, 0], [473.6, 316.8])
~~~`],
    practice: ['How does this first-order radial correction behave at the principal point?', 'The normalised coordinates are both zero, so the multiplier is one and the distorted normalised coordinates stay zero.'],
    check: ['Which check best exposes a radial model fitted using only central calibration points?', ['Repeat the training score on central points', 'Inspect held-out reprojection residuals near the corners', 'Check the file size of the calibration images'], 1, 'Distortion grows away from the centre. Corner views test the region where the fitted parameters had little evidence.'],
    lab: 'camera', labOptions: { initialDepth: 1, initialDistortion: -0.2 },
    labPrompt: 'Move the radial coefficient through zero at fixed depth. Then increase depth and compare the distortion offset.',
    labModelNote: 'Only one radial term is active. Real calibrations often fit additional terms and use images taken at several poses.',
    sources: [s.calib, s.formation],
  }),
  lesson({
    id: 'warps-and-registration', title: 'Image transforms, homographies and registration',
    intuition: 'A landmark appears at two slightly different pixel positions. To line the images up, record which image is moving, then find the source value for every output pixel.',
    summary: 'Select a warp, state its direction and preserve measurement validity across resampling.',
    prerequisites: ['camera-projection', 'camera-calibration'],
    concepts: [
      ['Match the transform to the scene', 'Registration aligns images of the same scene. A **translation** shifts the whole picture. An **affine** warp can also rotate, scale and slant it, and parallel lines stay parallel. A **homography** describes how a flat surface looks from another position. Straight lines stay straight, but parallel lines may meet.\n\n A single homography can also describe ideal images under pure camera rotation. If the camera moves sideways, near objects shift more than far ones. This is **parallax**, and one homography cannot correct it for a scene with several depths.'],
      ['Keep the homogeneous scale until division', m`Add a third number, 1, to each pixel so that one matrix can describe every warp above. This form is called **homogeneous coordinates**. For a source pixel $p=(u,v,1)^T$ and an invertible 3×3 matrix $H$, compute $q=Hp$ and obtain destination pixel $(q_1/q_3,q_2/q_3)$ when $q_3\ne0$. Input and output coordinates are in pixels. Scaling all entries of $H$ by the same nonzero value leaves the map unchanged.

That leaves eight free numbers. Four pairs of matching points can fix them, provided no three of the points lie on one line.`],
      ['Resample and preserve a validity mask', 'For each destination pixel, inverse mapping finds the source position. The position usually falls between pixels. For brightness, blend the pixels around it. For a mask, take the nearest pixel, because a blend of two labels has no meaning.\n\nExclude out-of-bounds results and compare check points that were excluded from fitting. OpenCV warpPerspective normally accepts a source-to-destination H and inverts it for sampling unless the inverse-map flag is set.'],
    ],
    figureAfter: 'Match the transform to the scene',
    conceptFigures: { 'Keep the homogeneous scale until division': 'divide-by-scale', 'Resample and preserve a validity mask': 'inverse-mapping' },
    example: ['Label registration direction', 'A landmark at (10, 20) in the moving image is at (13, 18) in the anchor image. The translation from moving to anchor is (+3, −2) px. For destination (13, 18), inverse mapping samples moving (10, 20).'],
    questions: [
      ['A projected homogeneous point is (12, 18, 3). What finite pixel coordinates does it represent?', 'Divide the first two coordinates by 3 to get (4, 6) px.'],
      ['A projected homogeneous point has final coordinate zero. What should a warp report for its pixel location?', 'Report the sample as invalid for finite pixel coordinates. The homogeneous division requires a nonzero denominator.'],
    ],
    check: ['When a basin plane aligns but nearby posts double after a camera translates, which explanation fits?', ['The posts have a different colour encoding', 'The camera must have identical image histograms', 'The posts have parallax outside the fitted plane'], 2, 'The plane can satisfy a homography while foreground objects have a different depth-dependent displacement.'],
    applications: 'Basin project, registration milestone. Mark an anchor and record the directed transform from the moving frame. Warp a validity mask with the same transform before measuring area.',
    lab: 'warp',
    labPrompt: 'Turn the source to 20° and read the valid share. Then show the mask and compare the two ways of filling between source pixels. Finally add tilt and see which sides stay parallel.',
    labModelNote: 'The transform is centred on the picture. The tilt is the entry in the last row of the matrix that makes the scale change across the picture.',
    sources: [s.alignment, s.processing, s.calib],
  }),
  lesson({
    id: 'feature-matching', title: 'Keypoints, descriptors and matching',
    intuition: 'Two photos show the same scene from different positions. Corners may make useful pairs, but repeating tiles can give two matches that look almost equally good.',
    summary: 'Screen descriptor matches and recognise ambiguity from repeated texture or missing neighbours.',
    prerequisites: ['sobel-and-canny', 'warps-and-registration'],
    concepts: [
      ['Locate repeatable image positions', 'A **keypoint detector** finds a location you can recognise again in another view. A corner often has more distinct local evidence than a plain patch. The Harris corner test looks for places where brightness changes in two directions.\n\nA **descriptor** is a list of numbers that summarises the pixels around a keypoint so that two keypoints can be compared. Scale-Invariant Feature Transform (SIFT) counts gradient directions. Oriented FAST and Rotated BRIEF (ORB) stores a string of bits. These representations have limits under blur, view changes and repeating patterns.'],
      ['Use a distance appropriate to the descriptor', m`The distance between two descriptors says how different they are. SIFT usually uses Euclidean distance, the ordinary straight-line distance between two lists of numbers. ORB uses **Hamming distance**, the number of bits that differ.

The **ratio test** compares the best match with the second best. With ordered nearest distances $d_1,d_2$, accept a candidate under a strict ratio rule when $d_1<\rho d_2$ and $d_2>0$. If there is only one candidate, there is nothing to compare it with. A reciprocal check requires matching in both directions.`],
      ['Compare spatial evidence afterward', 'The closest descriptor can belong to the wrong repeating tile. So check next whether the matches agree on one movement of the picture. Matches that agree are called **inliers**. Keep their number, their remaining errors and how widely they are spread.\n\nClustered matches can be accurate in one corner and weak evidence for extrapolation elsewhere.'],
    ],
    figureAfter: 'Locate repeatable image positions',
    conceptFigures: { 'Use a distance appropriate to the descriptor': 'nearest-and-second', 'Compare spatial evidence afterward': 'match-lines' },
    example: ['Compare distinctive and ambiguous pairs', 'At ratio cutoff 0.75, nearest distances (12, 24) pass with 0.50. Distances (18, 20) fail with 0.90. Either candidate still needs geometric verification.'],
    practice: ['Two candidate descriptors both have zero distance. Should the strict ratio rule accept this query?', 'No. The second distance is zero and the candidates tie, so there is no distance evidence for selecting between them.'],
    check: ['What is the natural distance for standard ORB binary descriptors?', ['Pixel reprojection error', 'Hamming distance', 'Camera depth difference'], 1, 'Hamming distance counts the differing bits in the descriptor pair. Reprojection error is a later geometry test.'],
    lab: 'matching', labPrompt: 'Raise the ratio cutoff and compare the matches that pass with the ones that agree on a shift.',
    labModelNote: 'Distances and positions are planted to separate descriptor and geometry decisions. The toy does not extract descriptors from images.',
    sources: [s.features, s.matcher],
  }),
  lesson({
    id: 'robust-alignment', title: 'Robust geometry with RANSAC',
    intuition: 'Some matches between two photographs are wrong. Try alignments from small sets, then check which proposed alignment agrees with the most of the remaining evidence.',
    summary: 'Fit an alignment from tentative matches and diagnose when consensus provides weak evidence.',
    prerequisites: ['feature-matching'],
    concepts: [
      ['Fit from minimal samples and score all matches', 'Random sample consensus (RANSAC) repeatedly proposes a model from a small sample. It then counts the matches that fit the model within a tolerance and calls them inliers. The model with the most inliers wins. Fit it again using all of its inliers, and test it on landmarks you kept aside.\n\nThe smallest sample depends on the model. A translation needs one pair. A homography needs four, with no three points on one line.'],
      ['Estimate the chance of sampling an all-inlier set', m`If independent draws have inlier fraction $w$ and the minimal sample uses $m$ pairs, an approximate probability of at least one clean hypothesis in $N$ trials is $1-(1-w^m)^N$. The probability and $w$ are dimensionless, and $m,N$ are counts.

The formula assumes that each draw is independent. In practice the chance can be lower.`],
      ['Check the inlier model before trusting it', 'Choose the residual tolerance in pixel units using localisation uncertainty and application needs. Very wide tolerances admit accidental matches. Look at how the inliers are spread and check known positions. Reject the model if too few points hold it in place, or if you would have to use it far from them or on objects at another depth.'],
    ],
    figureAfter: 'Fit from minimal samples and score all matches',
    conceptFigures: { 'Estimate the chance of sampling an all-inlier set': 'clean-sample-chance', 'Check the inlier model before trusting it': 'clustered-inliers' },
    example: ['Size a hypothetical sample budget', 'For w = 0.5 and m = 4, one trial has clean-sample probability 1/16. For 72 independent trials, 1 − (15/16)^72 ≈ 0.9904. This predicts drawing one clean sample under the model. A held-out alignment error answers a different question.'],
    practice: ['Translation hypotheses explain 3, 7 and 4 matches respectively at the same residual tolerance. What is the next check after choosing the 7-match consensus?', 'Refit the translation from its inliers and inspect residual and spatial coverage, then test it on independent landmarks. Consensus alone cannot identify a physically wrong repeated-pattern alignment.'],
    check: ['Why does reducing the estimated inlier fraction usually increase the RANSAC trial budget?', ['The image becomes larger', 'A clean minimal sample becomes less likely', 'The number of transform degrees of freedom increases'], 1, 'The clean-draw probability scales as the inlier fraction raised to the minimal sample size.'],
    lab: 'matching', labOptions: { initialRatio: 0.9, initialTolerance: 0.5 },
    labPrompt: 'Change the residual tolerance and examine the winning translation and its inlier count.',
    labModelNote: 'Enumerating every translation sample makes consensus reproducible. General RANSAC often samples random subsets and handles additional degeneracies.',
    sources: [s.fitting, s.alignment, s.calib],
  }),
];
