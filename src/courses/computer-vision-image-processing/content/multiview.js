import { lesson, m } from './lesson.js';
import { source as s } from './sources.js';

export const multipleViews = [
  lesson({
    id: 'epipolar-stereo', title: 'Epipolar geometry, disparity and stereo depth',
    intuition: 'Two aligned cameras see a nearby marker in different columns. Measure that shift to estimate depth and report when there is no trustworthy match.',
    summary: 'Use rectified disparity to estimate depth and flag ambiguous or invalid matches.',
    prerequisites: ['camera-calibration', 'robust-alignment'],
    concepts: [
      ['The second image limits the possible rays', 'A pixel in the left image defines a viewing ray. Together with the second camera centre, the ray defines a plane. Its trace in the right image is the epipolar line, where a matching right pixel should lie. The fundamental matrix describes this relation in pixel coordinates. With calibrated normalised coordinates it is expressed by the essential matrix. Rectification warps corresponding epipolar lines to the same rows.'],
      ['Use disparity with the right convention', m`For rectified cameras with shared principal point and focal scale, $d=u_L-u_R$ and $Z=f_xB/d$. Here $d$ and $f_x$ are in pixels, $B$ is the positive rightward baseline in metres and $Z$ is depth in metres. A valid forward point has positive $d$ in this model. Zero disparity does not give a finite depth. Depth becomes sensitive to pixel error as disparity shrinks.`],
      ['Check occlusions and confidence', 'Match patches or features along each row. Repeated texture and weak contrast can make several disparities plausible, and occlusion can leave no counterpart. Reject matches with weak confidence or failed left-to-right consistency. Keep invalid pixels distinct from distant pixels. Some OpenCV stereo matchers return disparities scaled by 16 and may include an invalid sentinel. Read the matcher contract before converting.'],
    ],
    figureAfter: 'The second image limits the possible rays',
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
      ['Model apparent motion between images', m`**Optical flow** is how far the pattern in an image appears to move between frames. The camera may have moved, the objects may have moved, or both. Under small motion and brightness constancy, approximate $I_u\Delta u+I_v\Delta v=-\Delta I$, where $I_u,I_v$ are spatial intensity gradients in codes per pixel, $\Delta u,\Delta v$ are pixel displacements over one frame interval, and $\Delta I$ is intensity change at the fixed pixel in codes.`],
      ['Use several gradient directions', 'One pixel gives one constraint on two unknowns. A straight edge gives motion perpendicular to the edge but leaves motion along it ambiguous. This is the aperture problem. Lucas–Kanade assumes locally shared motion and solves many gradient constraints by least squares. A small minimum eigenvalue of the normal matrix indicates weak evidence in one direction.'],
      ['Compare sparse and dense outputs', 'Sparse flow tracks chosen features, while dense flow estimates displacement over a grid. Pyramids help track larger changes using coarse-to-fine estimates. Lighting flicker, occlusion and mixed motion can violate the model. Use track status, forward-backward agreement and a known displacement target. Physical velocity requires geometry and timestamps.'],
    ],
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
      ['Recover cameras and points together', 'Structure from motion (SfM) matches image features into tracks, estimates relative poses, triangulates 3-D points from intersecting viewing rays, and refines points and camera parameters together via bundle adjustment. Bundle adjustment minimises reprojection residuals. Camera centres with little separation give rays that are nearly parallel and weak depth estimates.'],
      ['Set scale and a coordinate reference', 'With calibrated monocular views and no known lengths, image projections are unchanged by a common rescaling of scene and translations. A surveyed baseline, calibrated multi-camera rig or ground control sets scale. Additional control establishes orientation and position. Keep independent check points separate from the control used in fitting.'],
      ['Choose a product and quantify omissions', 'Photogrammetry uses imagery to measure geometry. After sparse SfM, multi-view stereo can estimate dense depth for a point cloud, mesh or orthorectified map. Textureless water and specular surfaces often produce holes or false matches. Overlap, viewing angle, motion, timing and ground control affect the product. Report completeness, scale error and check-point residuals separately.'],
    ],
    example: ['Supply scale to a model', 'A known marker pair is 3.0 m apart. The reconstructed pair is 2.4 model units apart, giving a scale of 1.25 m per model unit. A 4.0-unit distance becomes 5.0 m. Verify this on a separate pair.'],
    practice: ['A model has 0.4 px mean reprojection error and a withheld 2 m check length reconstructs as 2.3 m. What is the relative length error?', 'The relative error is (2.3 − 2.0)/2.0 = 0.15, or 15% high. A small image residual can accompany a wrong scale or geometry.'],
    check: ['Which input resolves the global length scale of a calibrated monocular reconstruction?', ['A larger number of image pixels', 'A surveyed distance between two visible markers', 'A smaller reprojection residual on the fitted tracks'], 1, 'The image projections allow a common scale factor. A known metric length fixes that factor.'],
    sources: [s.sfm, s.reconstruction, s.mit],
  }),
];
