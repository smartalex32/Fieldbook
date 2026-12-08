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
      ['Move world coordinates into the camera', m`Use column vectors, camera x right, y down and z forward. The **extrinsics** describe where the camera sits and how it turns relative to the scene. They map $\mathbf X_c=R\mathbf X_w+t$ from world to camera. Points and $t$ are in metres. $R$ is a dimensionless rotation. If the camera centre in world coordinates is $C$, then $t=-RC$. A point with $Z_c\leq 0$ does not project into the forward image.`],
      ['Divide by depth and apply intrinsics', m`The **intrinsics** describe how this camera maps a direction in its view to a pixel. Focal scale controls the size of the shift and the principal point sets the pixel for the optical axis. For a zero-skew ideal camera, $u=f_xX_c/Z_c+c_x$ and $v=f_yY_c/Z_c+c_y$. The focal scales $f_x,f_y$ and principal point coordinates $c_x,c_y$ are in pixels. The depth $Z_c$ is in metres, so $X_c/Z_c$ and $Y_c/Z_c$ are unitless.`],
      ['A pixel defines a viewing ray', 'Several 3-D points along the same ray give the same projection. Depth is needed to place a particular point on that ray. Camera motion, a second camera or an intersecting surface can provide additional constraints. Graphics camera conventions may change the vertical and forward axes.'],
    ],
    figureAfter: 'Divide by depth and apply intrinsics',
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
      ['Model departures from pinhole geometry', m`Let $x=X_c/Z_c$ and $y=Y_c/Z_c$ be normalised coordinates, with $r^2=x^2+y^2$. **Radial distortion** shifts an image point toward or away from the image centre. A first radial term multiplies $(x,y)$ by $1+k_1r^2$, where $k_1$ is dimensionless in this convention. Higher radial terms model more curvature. Tangential terms $p_1,p_2$ model decentring. Distortion is applied before conversion to pixels.`],
      ['Estimate parameters with varied views', 'Collect known target points with a spread of tilt, distance and coverage including the image edges. Detect their image projections, and fit shared intrinsics and distortion along with a pose per view by minimising reprojection error, the pixel distance between observed and predicted points. Target dimensions set translation units. A low fitted error can accompany poor edge coverage or an unsuitable model.'],
      ['Check the acquisition configuration', 'Hold out target views and inspect signed residuals across the frame. If the image is resized, scale focal lengths and principal point in the chosen pixel convention. Cropping subtracts the crop origin. Re-test when lens, focus or capture pipeline changes. Use matching calibration with undistortion maps and preserve the valid region after remapping.'],
    ],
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
      ['Match the transform to the scene', 'Registration aligns images of the same scene. A translation shifts both axes, an affine warp can also rotate, scale and shear while keeping parallel lines parallel, and a **homography** is a projective mapping of a plane. A single homography can also describe ideal images under pure camera rotation. A translating camera viewing objects at different depths creates parallax that a single plane warp generally cannot absorb.'],
      ['Keep the homogeneous scale until division', m`For a source pixel $p=(u,v,1)^T$ and a nonsingular 3×3 matrix $H$, compute $q=Hp$ and obtain destination pixel $(q_1/q_3,q_2/q_3)$ when $q_3\ne0$. Input and output coordinates are in pixels. Scaling all entries of $H$ by the same nonzero value leaves the map unchanged. Four correspondences in general position can determine its eight degrees of freedom.`],
      ['Resample and preserve a validity mask', 'For each destination pixel, inverse mapping finds the source position. Use an intensity interpolation suited to the data and nearest neighbour for categorical masks. Exclude out-of-bounds results and compare check points that were excluded from fitting. OpenCV warpPerspective normally accepts a source-to-destination H and inverts it for sampling unless the inverse-map flag is set.'],
    ],
    example: ['Label registration direction', 'A landmark at (10, 20) in the moving image is at (13, 18) in the anchor image. The translation from moving to anchor is (+3, −2) px. For destination (13, 18), inverse mapping samples moving (10, 20).'],
    questions: [
      ['A projected homogeneous point is (12, 18, 3). What finite pixel coordinates does it represent?', 'Divide the first two coordinates by 3 to get (4, 6) px.'],
      ['A projected homogeneous point has final coordinate zero. What should a warp report for its pixel location?', 'Report the sample as invalid for finite pixel coordinates. The homogeneous division requires a nonzero denominator.'],
    ],
    check: ['When a basin plane aligns but nearby posts double after a camera translates, which explanation fits?', ['The posts have a different colour encoding', 'The camera must have identical image histograms', 'The posts have parallax outside the fitted plane'], 2, 'The plane can satisfy a homography while foreground objects have a different depth-dependent displacement.'],
    applications: 'Basin project, registration milestone. Mark an anchor and record the directed transform from the moving frame. Warp a validity mask with the same transform before measuring area.',
    sources: [s.alignment, s.processing, s.calib],
  }),
  lesson({
    id: 'feature-matching', title: 'Keypoints, descriptors and matching',
    intuition: 'Two photos show the same scene from different positions. Corners may make useful pairs, but repeating tiles can give two matches that look almost equally good.',
    summary: 'Screen descriptor matches and recognise ambiguity from repeated texture or missing neighbours.',
    prerequisites: ['sobel-and-canny', 'warps-and-registration'],
    concepts: [
      ['Locate repeatable image positions', 'A **keypoint detector** finds a location you can recognise again in another view. A corner often has more distinct local evidence than a plain patch. A Harris-style corner tests gradient change in two directions. A local descriptor encodes the neighbourhood for comparison. Scale-Invariant Feature Transform (SIFT) uses gradient histograms; Oriented FAST and Rotated BRIEF (ORB) uses a binary descriptor. These representations have limits under blur, view changes and repeating patterns.'],
      ['Use a distance appropriate to the descriptor', m`Euclidean distance is a common choice for SIFT. Hamming distance counts differing bits for standard ORB descriptors. With ordered nearest distances $d_1,d_2$, accept a candidate under a strict ratio rule when $d_1<\rho d_2$ and $d_2>0$. The distances have descriptor-dependent units and $\rho$ is dimensionless. One candidate gives no second-neighbour evidence. A reciprocal check requires matching in both directions.`],
      ['Compare spatial evidence afterward', 'The closest descriptor can belong to the wrong repeating tile. Retain geometry, match counts, inlier residuals and spatial coverage. Clustered matches can be accurate in one corner and weak evidence for extrapolation elsewhere.'],
    ],
    example: ['Compare distinctive and ambiguous pairs', 'At ratio cutoff 0.75, nearest distances (12, 24) pass with 0.50. Distances (18, 20) fail with 0.90. Either candidate still needs geometric verification.'],
    practice: ['Two candidate descriptors both have zero distance. Should the strict ratio rule accept this query?', 'No. The second distance is zero and the candidates tie, so there is no distance evidence for selecting between them.'],
    check: ['What is the natural distance for standard ORB binary descriptors?', ['Pixel reprojection error', 'Hamming distance', 'Camera depth difference'], 1, 'Hamming distance counts the differing bits in the descriptor pair. Reprojection error is a later geometry test.'],
    lab: 'matching', labPrompt: 'Raise the ratio cutoff and compare provisional matches with spatially consistent inliers.',
    labModelNote: 'Distances and positions are planted to separate descriptor and geometry decisions. The toy does not extract descriptors from images.',
    sources: [s.features, s.matcher],
  }),
  lesson({
    id: 'robust-alignment', title: 'Robust geometry with RANSAC',
    intuition: 'Some matches between two photographs are wrong. Try alignments from small sets, then check which proposed alignment agrees with the most of the remaining evidence.',
    summary: 'Fit an alignment from tentative matches and diagnose when consensus provides weak evidence.',
    prerequisites: ['feature-matching'],
    concepts: [
      ['Fit from minimal samples and score all matches', 'Random sample consensus (RANSAC) repeatedly proposes a model from a small sample. It then counts matches within a residual tolerance, calls those matches inliers, and keeps a strong consensus. Refit using the inliers and inspect held-out landmarks. A homography needs at least four correspondences in nondegenerate position. A translation needs one pair.'],
      ['Estimate the chance of sampling an all-inlier set', m`If independent draws have inlier fraction $w$ and the minimal sample uses $m$ pairs, an approximate probability of at least one clean hypothesis in $N$ trials is $1-(1-w^m)^N$. The probability and $w$ are dimensionless, and $m,N$ are counts. Correlated or degenerate samples can lower practical success.`],
      ['Check the inlier model before trusting it', 'Choose the residual tolerance in pixel units using localisation uncertainty and application needs. Very wide tolerances admit accidental matches. Inspect spatial coverage, check known positions, and reject configurations where a model is underconstrained or extrapolates across depth boundaries.'],
    ],
    example: ['Size a hypothetical sample budget', 'For w = 0.5 and m = 4, one trial has clean-sample probability 1/16. For 72 independent trials, 1 − (15/16)^72 ≈ 0.9904. This predicts drawing one clean sample under the model. A held-out alignment error answers a different question.'],
    practice: ['Translation hypotheses explain 3, 7 and 4 matches respectively at the same residual tolerance. What is the next check after choosing the 7-match consensus?', 'Refit the translation from its inliers and inspect residual and spatial coverage, then test it on independent landmarks. Consensus alone cannot identify a physically wrong repeated-pattern alignment.'],
    check: ['Why does reducing the estimated inlier fraction usually increase the RANSAC trial budget?', ['The image becomes larger', 'A clean minimal sample becomes less likely', 'The number of transform degrees of freedom increases'], 1, 'The clean-draw probability scales as the inlier fraction raised to the minimal sample size.'],
    lab: 'matching', labOptions: { initialRatio: 0.9, initialTolerance: 0.5 },
    labPrompt: 'Change the residual tolerance and examine the winning translation and its inlier count.',
    labModelNote: 'Enumerating every translation sample makes consensus reproducible. General RANSAC often samples random subsets and handles additional degeneracies.',
    sources: [s.fitting, s.alignment, s.calib],
  }),
];
