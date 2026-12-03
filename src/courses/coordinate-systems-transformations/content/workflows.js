import { sources } from './sources.js';

const math = String.raw;

export const chains = {
  id: 'sensor-body-world-chains',
  title: 'Sensor, body and world chains',
  summary: 'Combine a calibrated mount and a time-stamped mast pose to locate a sensor return.',
  prerequisites: ['homogeneous-transforms', 'quaternions-and-slerp', 'enu-and-ned'],
  minutes: 17,
  markdown: true,
  intuition: 'A synthetic municipal water and weather station combines range returns with images. The sensor mount sits 1 m forward and 2 m up from the body origin. The body turns relative to the station map.',
  concepts: [
    { title: 'Give each edge an owner and a timestamp policy', text: math`Let $S$ be the sensor, $B$ the mast body and $W$ the site world frame, chosen as east–north–up (ENU). Use body axes forward, left and up. The mount calibration $T_{B\leftarrow S}$ is fixed for a rigid installation. The body pose $T_{W\leftarrow B}(t)$ changes as the mast turns. Read both at the observation's time or declare how the body pose was interpolated. A frame graph is a set of frames and directed transform edges. Along a path, all neighbouring labels must agree.` },
    { title: 'Compose the chain and keep rays distinct from points', text: math`For a sensor point $p_S$ in metres, $p_W=T_{W\leftarrow B}T_{B\leftarrow S}p_S$ uses homogeneous point columns. For a camera ray transform its origin as a point, its direction with homogeneous weight 0, and intersect with a known surface only if a location is needed. A calibrated pixel supplies a direction after accounting for intrinsics and distortion. A line-of-sight range along that direction can supply depth when it corresponds to the same target and epoch.` },
    { title: 'Adapt each library at the ingestion boundary', text: 'Robot Operating System (ROS) convention REP 103 uses forward, left, up for a body, and right, down, forward for an optical frame. If the frames share an origin and optical forward, right and down align with body forward, right and down respectively, convert optical (x, y, z) to body (z, −x, −y). This relation preserves handedness. A camera rolled 90° can still look forward while its optical right axis maps to a body vertical axis. Use the calibrated mount rotation for other alignments. Row-major memory layout specifies storage order and says nothing about whether vectors are treated as columns.' },
  ],
  illustration: false,
  lab: 'station-chain',
  labPrompt: 'At the defaults, confirm the body and world point readouts. Set body yaw to 0°, then 90°. Observe how the world sensor origin and endpoint move while the input sensor coordinates stay fixed.',
  labModelNote: 'Two yaw-only rigid edges, a fixed-height sensor installation and a synthetic return. Dynamic translation, pitch, roll and rolling-shutter effects are omitted.',
  examples: [{ title: 'Implement the two-edge map', text: [
    'For an aligned mount, a sensor return (4, 0, 1) m yields (5, 0, 3) m in the body. With body yaw +90° and body origin (10, 3, 0) m, it yields (10, 8, 3) m in the station frame. This SciPy example uses active rotations applied to component arrays and labels the map direction on each edge.',
    '```python\nfrom numpy import array, allclose\nfrom scipy.spatial.transform import Rotation\n\np_S = array([4., 0., 1.])\nt_B_from_S = array([1., 0., 2.])\nt_W_from_B = array([10., 3., 0.])\nR_B_from_S = Rotation.identity()\nR_W_from_B = Rotation.from_euler("Z", 90., degrees=True)\np_B = R_B_from_S.apply(p_S) + t_B_from_S\np_W = R_W_from_B.apply(p_B) + t_W_from_B\nassert allclose(p_W, [10., 8., 3.], rtol=0, atol=1e-10)\n```',
  ].join('\n\n') }],
  questions: [{ prompt: 'Keep the default installation but yaw the body −90°. Where is the sensor origin in the site frame, and which way does the sensor’s +x direction point?', answer: 'Rotate the mount offset (1, 0, 2) m to (0, −1, 2) m, then add (10, 3, 0) m. The origin is (10, 2, 2) m. Its +x direction is site south, (0, −1, 0), with no translation applied.' }],
  applications: 'A return arrives at 30 s between logged poses at 28 s and 32 s on the same clock. The world body origins at those times are (8, 3, 0) m and (12, 3, 0) m and the yaw angles are +60° and +120°. At 30 s, a linear translation blend gives (10, 3, 0) m. Quaternion SLERP along the short arc gives +90° yaw. The combined pose matches the worked chain under the assumed linear motion and constant angular rate. At 29 s, use one-quarter of the interval to get (9, 3, 0) m and +75°. If the return falls outside the logged interval, an interpolation calculation cannot establish the pose.',
  takeaways: 'Write direction and validity on each transform edge. A pixel ray, a range return and a station point have different contracts.',
  sources: [sources.rigid, sources.ros, sources.euler],
};

export const uncertainty = {
  id: 'covariance-through-transforms',
  title: 'Transform covariance and account for pose error',
  summary: 'Propagate uncertainty through rigid and nonlinear maps and identify omitted dependencies.',
  prerequisites: ['sensor-body-world-chains', 'cartesian-and-polar'],
  minutes: 18,
  markdown: true,
  intuition: 'A range observation is more precise along one direction than another. When the mast turns, the uncertainty changes its orientation on the site map with the measurement.',
  concepts: [
    { title: 'Rotate the covariance with the mean', text: math`Covariance $P$ summarises the second moments of the centred error. Diagonal entries are variances, and off-diagonal entries indicate how errors vary together. For point position in metres each entry is in square metres. For a deterministic rigid map $p_W=Rp_S+t$ with $R$ dimensionless and $t$ in metres, the exact result is $P_W=RP_SR^T$. Fixed translation shifts the mean and leaves the scatter unchanged. A rotation can generate off-diagonal terms while preserving the principal variances.` },
    { title: 'Linearise a range and bearing report', text: math`For a differentiable map $y=g(x)$, let the Jacobian $J$ contain partial derivatives of outputs with respect to inputs at the nominal input. Then $P_y\approx JP_xJ^T$ is first-order. For planar radius $r$ (m) and azimuth $\theta$ (rad), start with $x=r\cos\theta$ and $y=r\sin\theta$. Differentiate each output first with respect to $r$ holding bearing fixed, then with respect to $\theta$ holding range fixed. This gives the Cartesian Jacobian

$$
J=\begin{bmatrix}\cos\theta&-r\sin\theta\\\sin\theta&r\cos\theta\end{bmatrix}.
$$

The columns give change in Cartesian metres per metre and per radian, respectively. Larger range increases transverse uncertainty for the same angle error. The approximation assumes errors are small over a smooth local neighbourhood. Near zero range or an angular coordinate singularity, or with broad angular uncertainty, check a nonlinear propagation using representative samples.` },
    { title: 'An uncertain pose adds its own inputs', text: math`For a joint state $x$, include the position, offset and local orientation perturbation. If the orientation error is a small left perturbation $\delta\omega$ expressed in world axes, the change in the output due to it is $\delta\omega\times (Rp_S)$. Its size grows with distance from the rotation pivot. A 1° yaw perturbation for a point 50 m from the pivot produces about 0.87 m of transverse shift in this linear model. A known input covariance block for pose belongs in $P_x$, along with cross-covariances when pose and measurements share inputs. Summing separate propagated covariances assumes independence or known zero cross terms. State the perturbation frame and order before passing a pose covariance between libraries.` },
  ],
  illustration: false,
  lab: 'uncertainty',
  labPrompt: 'Use 2 m and 1 m for the sensor standard deviations. Set yaw to 45° and compare the covariance entries with yaw at 0° and 90°. Then make both standard deviations equal and rotate again.',
  labModelNote: 'The lab isolates rigid rotation. The worked range-and-bearing example shows the different scaling caused by its Jacobian. The plotted contour is a level set with squared Mahalanobis distance 1 for a positive definite covariance. It is a shape guide, with no claimed confidence level.',
  examples: [{ title: 'Budget transverse error at a known bearing', text: math`For independent range and bearing errors at $r=50$ m and $\theta=0$, let $\sigma_r=0.2$ m and $\sigma_\theta=0.01$ rad. The Jacobian is diagonal with entries 1 and 50 m/rad. World-axis standard deviations in this aligned case are 0.2 m and $50(0.01)=0.5$ m. The covariance diagonal is $(0.04,0.25)$ m².` }],
  questions: [{ prompt: 'Sensor positional covariance is diagonal with variances 9 and 1 m² along x and y. What is it after +90° yaw and an exactly known 5 m translation? What if the translation is uncertain?', answer: 'Yaw interchanges the principal axis assignments, yielding a diagonal of (1, 9) m² with zero off-diagonal terms. The fixed translation does not affect covariance. An uncertain translation contributes its own covariance and any cross terms with the rotated sensor error.' }],
  takeaways: 'Transform the mean and uncertainty together, keep angular errors in radians, and account for correlations and pose errors.',
  sources: [sources.uncertainty, sources.ros],
};

export const precision = {
  id: 'precision-and-diagnostics',
  title: 'Precision and transform diagnostics',
  summary: 'Recognise convention, precision and timing errors using independent checks.',
  prerequisites: ['earth-rotation-and-epochs', 'sensor-body-world-chains', 'covariance-through-transforms'],
  minutes: 15,
  markdown: true,
  illustration: false,
  intuition: 'A maintenance update shifts a map overlay by half a metre and the round-trip test still passes. Forward and reverse code can agree while both use the same wrong frame.',
  concepts: [
    { title: 'Protect small local differences before rounding', text: math`Binary32 has 24 significant bits including the implicit bit. Around Earth-centred, Earth-fixed (ECEF) components of $6.4\times 10^6$ m, a binary32 step is $2^{22-23}=0.5$ m. Rounding two absolute positions at that scale can erase centimetre-level separation. Keep global positions at higher precision, subtract a nearby anchor, then narrow or export the local offsets if needed. Match printed digits and acceptance tolerances to the measurement and model error budget.` },
    { title: 'Probe conventions and singularities explicitly', text: 'Use identity, the origin, three basis vectors, a known landmark and a noncommuting pair of turns. Check rotation orthogonality and determinant. Include distinct latitude and longitude, a point near an angular branch, a pole convention, a missing transform edge and an out-of-window timestamp. Reject invalid inputs such as zero quaternions or unknown height types at the boundary. A very small algebraic residual only checks the implementation under its chosen assumptions.' },
    { title: 'Trace residuals back to mechanisms', text: 'A constant site offset suggests checking the origin, translation and height datum. An error increasing with target range suggests checking attitude, scale, and angular units. Drift with time suggests checking observation time, clock offset, transform interpolation and coordinate epoch. A reflection or sign reversal suggests checking axes and handedness. These patterns motivate independent measurements and probes to distinguish multiple possible causes.' },
  ],
  examples: [{ title: 'Reproduce local precision loss in JavaScript', text: [
    'At a synthetic global position, single-precision storage hides a 0.02 m move. Computing the local difference in double precision first retains it on subsequent conversion to single precision.',
    '```js\nconst anchor = 6_400_000;\nconst point = anchor + 0.02;\nMath.fround(point) - Math.fround(anchor); // 0 m\nMath.fround(point - anchor);              // about 0.02 m\n```',
  ].join('\n\n') }],
  questions: [{ prompt: 'A 50 m calibration target is displaced about 0.9 m sideways even though the inverse round trip closes. Test the hypothesis of a 1° heading offset and name an independent observation to check.', answer: math`For a small heading error, $50\text{ m}\times\pi/180\approx0.87$ m of transverse error is consistent with the symptom. Compare a known azimuth reference or calibrated targets at two distances with the same bearing. A single residual does not establish that the heading was the cause.` }],
  takeaways: 'Use analytical checks to confirm conventions and independent observations to validate the physical chain.',
  sources: [sources.rigid, sources.ros, sources.iers, sources.binary],
};
