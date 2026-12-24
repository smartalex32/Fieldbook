import { lesson, m } from './lesson.js';
import { source as s } from './sources.js';

export const multipleViews = [
  lesson({
    id: 'epipolar-stereo', title: 'Epipolar geometry, disparity and stereo depth',
    intuition: 'Two aligned cameras see a nearby marker in different columns. Measure that shift to estimate depth and report when there is no trustworthy match.',
    summary: 'Use rectified disparity to estimate depth and flag ambiguous or invalid matches.',
    prerequisites: ['camera-calibration', 'robust-alignment'],
    concepts: [
      ['The second image limits the possible rays', 'A pixel in the left image defines a viewing ray. Together with the second camera centre, the ray defines a plane. That plane crosses the right image in a line, the **epipolar line**, and the matching pixel should lie on it.\n\nThe fundamental matrix describes this relation in pixels. The essential matrix does the same for a calibrated camera in normalised coordinates.\n\n**Rectification** warps both images so that matching epipolar lines lie on the same row. The search then runs along one row.'],
      ['Use disparity with the right convention', m`**Disparity** is the shift of a point between the two images. For rectified cameras with the same principal point and focal scale, $d=u_L-u_R$ and $Z=f_xB/d$. Here $d$ and $f_x$ are in pixels, $B$ is the positive rightward baseline in metres and $Z$ is depth in metres. A valid forward point has positive $d$ in this model. Zero disparity does not give a finite depth. Depth becomes sensitive to pixel error as disparity shrinks.`],
      ['Check occlusions and confidence', 'Match patches or features along each row. Repeated texture and weak contrast can make several disparities plausible. A point may also be hidden from one camera, which is called **occlusion**, and then it has no match.\n\nReject weak matches. Also match from right to left and reject pairs that do not agree in both directions. Keep invalid pixels distinct from distant pixels. Some OpenCV stereo matchers return disparities scaled by 16 and may use a special value for no match. Read the documentation of the matcher before converting.'],
    ],
    figureAfter: 'The second image limits the possible rays',
    conceptFigures: { 'Use disparity with the right convention': 'depth-from-disparity', 'Check occlusions and confidence': 'match-score-along-row' },
    example: ['Depth and disparity uncertainty', 'With 400 px focal scale and 0.10 m baseline, 10 px gives 4 m. A ±1 px disparity interval gives depths from 40/11 ≈ 3.64 m to 40/9 ≈ 4.44 m. This asymmetric interval comes from taking reciprocals.'],
    practice: ['A rectified match has uL = 200 px and uR = 195 px. Estimate depth with the same camera pair.', 'Disparity is 5 px. The depth is 400 px × 0.10 m / 5 px = 8 m. Joint validity also requires a credible correspondence.'],
    check: ['Which condition fits a fixed baseline and focal scale as disparity approaches zero from above?', ['Depth decreases and stabilises', 'Depth increases and becomes less stable', 'Depth remains independent of disparity'], 1, 'Depth depends on the reciprocal of disparity, so small disparity errors produce large differences in depth.'],
    lab: 'stereo',
    labPrompt: 'Lower disparity from 10 px to 2 px and compare the depth interval. Then try zero disparity.',
    labModelNote: 'The lab assumes rectification, equal principal points and an exact baseline. The interval varies disparity only.',
    sources: [s.depth, s.calib],
  }),
  lesson({
    id: 'optical-flow', title: 'Optical flow and the aperture problem',
    intuition: 'A moving straight edge can slide along itself without changing what a small image patch looks like. Corners help reveal both parts of the motion.',
    summary: 'Estimate local image displacement and recognise when texture cannot support both components.',
    prerequisites: ['sobel-and-canny', 'epipolar-stereo'],
    relevance: 'See [vision and perception in Robotics & Autonomous Systems](#course/robotics-autonomous-systems/vision-and-perception) for how image evidence enters a robot state estimate.',
    concepts: [
      ['Model apparent motion between images', m`**Optical flow** is how far the pattern in an image appears to move between frames. The camera may have moved, the objects may have moved, or both.

Assume that the motion is small and that a point keeps its brightness while it moves. Then $I_u\Delta u+I_v\Delta v\approx-\Delta I$, where $I_u,I_v$ are spatial intensity gradients in codes per pixel, $\Delta u,\Delta v$ are pixel displacements over one frame interval, and $\Delta I$ is intensity change at the fixed pixel in codes.`],
      ['Use several gradient directions', 'One pixel gives one constraint on two unknowns. A straight edge gives motion perpendicular to the edge but leaves motion along it ambiguous. This is the **aperture problem**.\n\nThe Lucas–Kanade method assumes that all pixels in a small window move together. It combines their constraints and finds the motion that fits them best. The calculation also shows when one direction has little evidence. In matrix terms, the smaller eigenvalue of the combined constraints is then close to zero.'],
      ['Compare sparse and dense outputs', 'Sparse flow tracks chosen features, while dense flow estimates displacement over a grid. Large movements are easier to follow in a small copy of the picture. An image pyramid starts with that copy and refines the estimate in larger ones.\n\nLighting flicker, occlusion and mixed motion can violate the model. Use track status, forward-backward agreement and a known displacement target. Physical velocity requires geometry and timestamps.'],
    ],
    figureAfter: 'Model apparent motion between images',
    conceptFigures: { 'Use several gradient directions': 'constraint-lines', 'Compare sparse and dense outputs': 'sparse-or-dense' },
    example: ['Solve a pair of independent constraints', 'For one row (Iu, Iv) = (2, 0) with intensity change −4 codes, Δu = 2 px. A second row (0, 4) with change +4 codes gives Δv = −1 px. Both constraints together determine the local displacement (2, −1) px.'],
    practice: ['All gradients in a window are (3, 0) codes/px. Which displacement component can be inferred under brightness constancy?', 'The horizontal component is constrained by 3Δu = −ΔI. The vertical component has no coefficient in any equation, so it remains undetermined.'],
    check: ['Which local structure is most likely to constrain both flow components?', ['A uniform patch', 'A long straight edge with constant contrast', 'A corner with gradients in two directions'], 2, 'Two independent gradient directions give evidence for both components in the local least-squares model.'],
    lab: 'flow',
    labPrompt: 'Disable the second gradient direction, move the vertical displacement control and check whether its value can be recovered.',
    labModelNote: 'The controls generate noiseless linear constraints, with either two independent directions or a rank-deficient edge.',
    sources: [s.motion, s.flow],
  }),
  lesson({
    id: 'reconstruction-and-photogrammetry', title: 'Structure from motion and photogrammetry',
    intuition: 'Several views recover the shape of a site, but the shape alone can leave its size unknown. A measured distance gives the result a scale in metres.',
    summary: 'Plan a multi-view reconstruction and verify scale, alignment and coverage independently.',
    prerequisites: ['epipolar-stereo', 'optical-flow', 'robust-alignment'],
    concepts: [
      ['Recover cameras and points together', '**Structure from motion** (SfM) works out where the cameras stood and where the points are, using only the pictures. It first follows each feature through several pictures, which gives a track. It then estimates how the cameras were placed relative to one another. **Triangulation** finds each point where the viewing rays cross.\n\nLast, **bundle adjustment** moves all cameras and points a little to make the reprojection errors as small as possible.\n\nCamera centres with little separation give rays that are nearly parallel and weak depth estimates.'],
      ['Set scale and a coordinate reference', 'Pictures from a single calibrated camera look the same if the scene and all camera movements are made larger by the same factor. So the pictures alone cannot give a size in metres. A measured distance, a pair of cameras a known distance apart, or surveyed points can.\n\nSurveyed points used in the fit are called **ground control**. They can also fix the position and orientation. Keep independent check points separate from the control used in fitting.'],
      ['Choose a product and quantify omissions', 'Photogrammetry uses imagery to measure geometry. SfM gives a sparse set of points. Multi-view stereo then estimates depth for many more pixels. The result can be a point cloud, a mesh of small triangles, or an **orthorectified** map, which looks as if every point were seen from straight above.\n\nSmooth water and shiny surfaces often leave holes or false matches. Overlap, viewing angle, motion, timing and ground control affect the product. Report completeness, scale error and check-point residuals separately.'],
    ],
    figureAfter: 'Recover cameras and points together',
    conceptFigures: { 'Set scale and a coordinate reference': 'scale-is-free', 'Choose a product and quantify omissions': 'sparse-dense-map' },
    example: ['Supply scale to a model', 'A known marker pair is 3.0 m apart. The reconstructed pair is 2.4 model units apart, giving a scale of 1.25 m per model unit. A 4.0-unit distance becomes 5.0 m. Verify this on a separate pair.'],
    practice: ['A model has 0.4 px mean reprojection error and a withheld 2 m check length reconstructs as 2.3 m. What is the relative length error?', 'The relative error is (2.3 − 2.0)/2.0 = 0.15, or 15% high. A small image residual can accompany a wrong scale or geometry.'],
    check: ['Which input resolves the global length scale of a calibrated monocular reconstruction?', ['A larger number of image pixels', 'A surveyed distance between two visible markers', 'A smaller reprojection residual on the fitted tracks'], 1, 'The image projections allow a common scale factor. A known metric length fixes that factor.'],
    lab: 'ray-crossing',
    labPrompt: 'Lower the distance between positions to 0.5 m and read the range of depths. Then raise it to 8 m. Repeat with a more distant point.',
    labModelNote: 'The point stands midway between the two positions, and both directions are wrong by the same angle in opposite senses. A real survey uses many rays and estimates the errors.',
    sources: [s.sfm, s.reconstruction, s.mit],
  }),
];
