import { sources } from './sources.js';

const math = String.raw;

export const chains = {
  id: 'sensor-body-world-chains',
  title: 'Sensor, body and world chains',
  summary: 'Combine a calibrated mount and a time-stamped mast pose to locate a sensor return.',
  prerequisites: ['homogeneous-transforms', 'quaternions-and-slerp', 'enu-and-ned'],
  minutes: 17,
  markdown: true,
  intuition: 'A mast turns while a sensor sees the same point in its own frame.',
  mainFigure: 'mount-offset',
  figureAfter: 'Give each edge an owner and a timestamp policy',
  conceptFigures: {
    'Compose the chain and keep rays distinct from points': 'world-return',
  },
  concepts: [
    { title: 'Give each edge an owner and a timestamp policy', text: math`Name the start and end of each step and use the same observation time for all of them. Let $S$ be the sensor, $B$ the mast body and $W$ the site world frame, chosen as east–north–up (ENU). Use body axes forward, left and up. The mount calibration $T_{B\leftarrow S}$ is fixed for a rigid installation. The body pose is its position and orientation. The map $T_{W\leftarrow B}(t)$ changes as the mast turns. Read both transforms at the observation's time or declare how the body pose was interpolated. The sensor is 1 m forward and 2 m up from the base. With the mount aligned, add that offset to the sensor reading (4, 0, 1) m. The result is (5, 0, 3) m in the body. A frame graph is a set of frames and directed transform edges. Along a path, all neighbouring labels must agree.` },
    { title: 'Compose the chain and keep rays distinct from points', text: math`For a sensor point $p_S$ in metres, $p_W=T_{W\leftarrow B}T_{B\leftarrow S}p_S$ uses homogeneous point columns. Put the base at (10, 3, 0) m. A +90° body turn about fixed world up sends forward to north. The sensor moves from (11, 3, 2) to (10, 4, 2) m and the return from (15, 3, 3) to (10, 8, 3) m. Subtract to get the world ray direction (0, 4, 1) in metre offsets. For a camera ray transform its origin as a point, its direction with homogeneous weight 0, and intersect with a known surface only if a location is needed. A pixel gives a direction once you correct for the camera’s focal length, image centre and lens distortion. A line-of-sight range along that direction can supply depth when it corresponds to the same target and observation time.` },
    { title: 'Adapt each library at the ingestion boundary', text: 'Robot Operating System (ROS) convention REP 103 uses forward, left, up for a body, and right, down, forward for an optical frame. If the frames share an origin and optical forward, right and down align with body forward, right and down respectively, convert optical (x, y, z) to body (z, −x, −y). This relation preserves handedness. A camera rolled 90° can still look forward while its optical right axis maps to a body vertical axis. Use the calibrated mount rotation for other alignments. Row-major memory layout specifies storage order and says nothing about whether vectors are treated as columns.' },
  ],
  lab: 'station-chain',
  labPrompt: 'At the defaults, confirm the body and world point readouts. Set body yaw to 0°, then 90°. Observe how the world sensor origin and endpoint move while the input sensor coordinates stay fixed.',
  labModelNote: 'Mount yaw turns the sensor about the moving body’s up axis. Body yaw turns the whole assembly about fixed world up at the base. Here the two up directions stay parallel. The plan views keep north at the top. Dynamic translation, pitch, roll and rolling-shutter effects are omitted.',
  examples: [{ title: 'Implement the two-edge map', text: [
    'For an aligned mount, a sensor return (4, 0, 1) m yields (5, 0, 3) m in the body. With body yaw +90° and body origin (10, 3, 0) m, it yields (10, 8, 3) m in the station frame. This SciPy example uses active rotations applied to component arrays and labels the map direction on each edge.',
    '```python\nfrom numpy import array, allclose\nfrom scipy.spatial.transform import Rotation\n\np_S = array([4., 0., 1.])\nt_B_from_S = array([1., 0., 2.])\nt_W_from_B = array([10., 3., 0.])\nR_B_from_S = Rotation.identity()\nR_W_from_B = Rotation.from_euler("Z", 90., degrees=True)\np_B = R_B_from_S.apply(p_S) + t_B_from_S\np_W = R_W_from_B.apply(p_B) + t_W_from_B\nassert allclose(p_W, [10., 8., 3.], rtol=0, atol=1e-10)\n```',
  ].join('\n\n') }],
  questions: [{ prompt: 'A body carries a sensor offset (1, 0, 2) m. The body\'s site origin is (10, 3, 0) m and its yaw is −90°. Where is the sensor origin in the site frame?', answer: 'Rotate the offset to (0, −1, 2) m and add the site origin. The result is (10, 2, 2) m.' }, { prompt: 'A sensor\'s +x direction is aligned with its body\'s +x axis. If the body yaws −90° relative to the site frame, which site direction is sensor +x?', answer: 'Sensor +x points along site south, or (0, −1, 0). The body position does not enter the calculation for a direction.' }],
  applications: 'A return arrives at 30 s between logged poses at 28 s and 32 s on the same clock. The world body origins at those times are (8, 3, 0) m and (12, 3, 0) m and the yaw angles are +60° and +120°. At 30 s, a linear translation blend gives (10, 3, 0) m. Quaternion SLERP along the short arc gives +90° yaw. The combined pose matches the worked chain under the assumed linear motion and constant angular rate. At 29 s, use one-quarter of the interval to get (9, 3, 0) m and +75°. If the return falls outside the logged interval, an interpolation calculation cannot establish the pose.',
  takeaways: 'Write direction and validity on each transform edge. A pixel ray, a range return and a station point have different contracts.',
  sources: [sources.rigid, sources.ros, sources.euler],
};

export const uncertainty = {
  id: 'covariance-through-transforms',
  title: 'Transform covariance and account for pose error',
  summary: 'Propagate uncertainty through rigid and nonlinear maps and identify omitted dependencies.',
  prerequisites: ['sensor-body-world-chains', 'cartesian-and-polar'],
  minutes: 23,
  markdown: true,
  intuition: 'Does turning the sensor change the size of its error cloud?',
  mainFigure: 'tilted-cloud',
  figureAfter: 'Rotate the covariance with the mean',
  conceptFigures: {
    'Linearise a range and azimuth report': 'bearing-fan',
  },
  concepts: [
    { title: 'Rotate the covariance with the mean', text: math`Covariance describes how two errors tend to move together. If both are measured in metres, the entries in their covariance table are in square metres. Start with four equally weighted horizontal position errors around the same point. Each pair gives sensor $x$ and $y$ errors in metres. Their mean is $(0,0)$, so these are also their differences from the mean. Turn the sensor axes by +90° about fixed site up so that the map from sensor to site sends $(x,y)$ to $(-y,x)$.

| Error pair | Sensor components (m) | Site components (m) |
| --- | --- | --- |
| First | (−2, −1) | (1, −2) |
| Second | (−2, 1) | (−1, −2) |
| Third | (2, −1) | (1, 2) |
| Fourth | (2, 1) | (−1, 2) |

Variance averages the squared differences from the mean. Along the sensor $x$ axis, each squared error is 4 m², while along $y$ each is 1 m². To measure whether the two errors vary together, average their products. Here the products are $2,-2,-2,2$ m², so the cross-covariance is zero. A covariance matrix $P$ puts the two variances on its diagonal and the cross-covariance in both off-diagonal positions. Every entry is in square metres. You can read the same pattern in the site column of the table: the larger variance now lies along site north, so an ellipse showing the scatter is longer in that direction. The cross-covariance is still zero.

The same arithmetic applies at an angle that mixes the two components. For a +45° turn about the same fixed axis, $x'=(x-y)/\sqrt 2$ and $y'=(x+y)/\sqrt 2$. Each product $x'y'=(x^2-y^2)/2=(4-1)/2=1.5$ m², so their average is 1.5 m². The scatter now tilts toward the northeast.

The compact matrix calculation does that transformation for every entry. For an exactly known map $p_W=Rp_S+t$, it gives $P_W=RP_SR^T$. Here $p_S$ and $p_W$ are the positions in the sensor and world frames, $R$ is the rotation, and $t$ is the origin shift. An exactly known translation moves the mean along with every point, so their differences from the mean stay the same. For another interpretation of these entries, see [Move uncertainty with the estimate](#course/sensor-fusion-state-estimation/covariance-and-ellipses).` },
    { title: 'Linearise a range and azimuth report', text: math`A sensor reports range $r$ in metres and mathematical azimuth $\theta$ in radians, measured anticlockwise from east. The site coordinates are $x=r\cos\theta$ and $y=r\sin\theta$. Take a 50 m return pointing due east, so that $\theta=0$ and $y=0$. Hold the range fixed and increase the azimuth by 0.01 rad. The new north component is $50\sin(0.01)\approx 0.49999$ m. Dividing the north change by the angle change gives about 50 m/rad. As the angle change shrinks, the ratio approaches the local slope $r\cos\theta$, which is exactly 50 m/rad at this point. The east slope there is zero because the small turn mostly moves the return sideways.

Repeat the same one-input change for each output and input. Each slope is a partial derivative, meaning all other inputs are held fixed. The Jacobian $J$ arranges those slopes by output row and input column.

$$
J=\begin{bmatrix}\cos\theta&-r\sin\theta\\\sin\theta&r\cos\theta\end{bmatrix}.
$$

The columns give change in Cartesian metres per metre and per radian, respectively. Call the range-and-angle covariance $P_{\rm in}$ and the output covariance $P_{\rm out}$. When errors are small, the slopes act like a matrix map on those errors, giving $P_{\rm out}\approx JP_{\rm in}J^T$. A larger range increases transverse uncertainty for the same angle error. If the conversion has a singularity or the error is too large for the local slope to represent the change, compare against a nonlinear propagation using representative samples. See [Sensitivity and constrained optima](#course/applied-engineering-mathematics/sensitivity-and-optima) for more practice with local slopes.` },
    { title: 'An uncertain pose adds its own inputs', text: math`A 1° yaw error is about 0.01745 rad. For a point 50 m due east of the pivot, a small positive turn about fixed world up moves it north by about $50\times0.01745=0.8725$ m. At 100 m the same angle produces twice that sideways miss.

Stack the uncertain inputs in one list $s$. Include the sensor point, the offset and a small turn $\delta\omega$ about the fixed world axes, in radians. Their covariance is $P_s$. Apply the intended rotation $R$ first and the small extra turn afterwards, before adding the offset. The extra rotation multiplies $R$ on the left, so this is called a **left perturbation**. To first order its contribution to the position change is $\delta\omega\times(Rp_S)$.

If the pose and the measurement share an error source, include their cross-covariances in $P_s$. Adding separately propagated covariances assumes those cross terms are zero.` },
  ],
  lab: 'uncertainty',
  labPrompt: 'Use 2 m and 1 m for the sensor standard deviations. Set yaw to 45° and compare the covariance entries with yaw at 0° and 90°. Then make both standard deviations equal and rotate again.',
  labModelNote: 'The lab isolates rigid rotation. The worked range-and-azimuth example shows the different scaling caused by its Jacobian. The ellipse reaches one standard deviation from the centre along each of its two main axes. It shows the shape of the spread and does not promise that a set share of errors falls inside.',
  examples: [{ title: 'Budget transverse error at a known azimuth', text: math`For independent range and azimuth errors at $r=50$ m and $\theta=0$, let $\sigma_r=0.2$ m and $\sigma_\theta=0.01$ rad. The Jacobian is diagonal with entries 1 and 50 m/rad. World-axis standard deviations in this aligned case are 0.2 m and $50(0.01)=0.5$ m. The covariance diagonal is $(0.04,0.25)$ m².` }],
  questions: [
    { prompt: 'Sensor positional covariance is diagonal with variances 9 and 1 m² along x and y. What is the covariance after a +90° yaw and an exact 5 m translation?', answer: 'The yaw swaps the variances, so site east and north variances are 1 and 9 m² with zero off-diagonal terms. The exact translation moves the centre without changing covariance. An uncertain translation would add its own covariance and any cross terms.' },
    { prompt: 'After a sensor transform, position variance is 1 m² east and 9 m² north, with no cross-covariance. Which way does the ellipse\'s long axis point?', answer: 'It points north–south, along the direction with the larger variance.' },
    { prompt: 'Return to the four centred error pairs in the worked example. What sign and value does their cross-covariance have after a −45° turn instead of +45°?', answer: math`The new coordinates are $x'=(x+y)/\sqrt 2$ and $y'=(y-x)/\sqrt 2$. Each product is now $(y^2-x^2)/2=(1-4)/2=-1.5$ m², so the average is −1.5 m². The long axis now follows the northwest–southeast line; moving east along it means moving south.` },
  ],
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
  intuition: 'A survey point moves two centimetres. Why does the stored map show no change?',
  mainFigure: 'global-ticks',
  figureAfter: 'Protect small local differences before rounding',
  conceptFigures: {
    'Probe conventions and singularities explicitly': 'probe-turns',
  },
  lab: 'round-offset',
  labOptions: { mode: 'round-offset' },
  labPrompt: 'Compare 0.25 m with 0.26 m. How much does rounding the global coordinate first change the apparent size of that 1 cm move?',
  labModelNote: 'Only storage rounds to binary32 here. A tie goes to the nearest value with an even final bit.',
  concepts: [
    { title: 'Protect small local differences before rounding', text: math`Printing more decimal places cannot reduce the spacing between stored values. Binary32 has 24 significant bits including the implicit bit. Around Earth-centred, Earth-fixed (ECEF) components of $6.4\times 10^6$ m, a binary32 step is $2^{22-23}=0.5$ m. Rounding two absolute positions at that scale can erase centimetre-level separation. Keep global positions at higher precision, subtract a nearby anchor, then narrow or export the local offsets if needed. Match printed digits and acceptance tolerances to the measurement and model error budget.` },
    { title: 'Probe conventions and singularities explicitly', text: `Pick probes with known answers. Include two turns whose order matters. Here both are positive right angles about fixed axes.

| Probe | Mistake it can reveal |
| --- | --- |
| Identity map and the origin | An unwanted turn or a wrong offset |
| Three unit axes | A swapped or reversed axis |
| Start along +y and turn about x then z | Reversing the order gives −x instead of +z |
| Different latitude and longitude | Swapped inputs |
| Yaw near ±180° | Interpolation the long way round |
| A pole with a declared meridian | An undefined east direction treated as unique |
| Missing edge or time outside the recorded interval | A missing or stale transform accepted as valid |

Check orthogonality and determinant. Reject zero quaternions and unknown height references. A round trip can hide an error shared by both maps, so compare with a known landmark too.` },
    { title: 'Trace residuals back to mechanisms', text: 'Look at the pattern of the mismatch. If every mark is shifted by the same amount, check the origin, translation and height datum. If farther marks miss by more, check attitude, scale, and angular units. Drift with time suggests checking observation time, clock offset, transform interpolation and coordinate epoch. A reflection or sign reversal suggests checking axes and handedness. These patterns motivate independent measurements and probes to distinguish multiple possible causes.' },
  ],
  examples: [{ title: 'Reproduce local precision loss in JavaScript', text: [
    'At a synthetic global position, single-precision storage hides a 0.02 m move. Computing the local difference in double precision first retains it on subsequent conversion to single precision.',
    '```js\nconst anchor = 6_400_000;\nconst point = anchor + 0.02;\nMath.fround(point) - Math.fround(anchor); // 0 m\nMath.fround(point - anchor);              // about 0.02 m\n```',
  ].join('\n\n') }],
  questions: [{ prompt: 'A calibration target at 50 m is displaced about 0.9 m sideways even though an inverse round trip closes. Is a 1° heading offset consistent with the reported displacement?', answer: math`Yes. At small angles, the transverse error is $50(\pi/180)\approx0.87$ m. Round-trip closure by itself cannot locate a common heading error.` }, { prompt: 'A heading offset could produce a sideways error at a calibration target. What independent observation would help distinguish it from another cause?', answer: math`Compare against a known azimuth reference or calibrated targets at two distances on the same bearing. A heading error produces a transverse displacement that increases with range.` }],
  takeaways: 'Use analytical checks to confirm conventions and independent observations to validate the physical chain.',
  sources: [sources.rigid, sources.ros, sources.iers, sources.binary],
};
