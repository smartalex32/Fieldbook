import { motionEvidence } from './introductions.js';
import { cite } from './sources.js';

export const navigationLessons = [
  motionEvidence,
  {
    id: 'motion-sensors-and-errors',
    title: 'Motion sensors, bias and noise',
    summary: 'Choose measurements for a state and identify sensor errors that accumulate or imitate motion.',
    outcome: 'Distinguish bias, noise, scale error, misalignment and timestamp error.',
    minutes: 13,
    prerequisites: ['where-a-position-estimate-comes-from', 'rigid-body-kinematics', 'state-space'],
    intuition: 'Bathroom scales can read 1 kg too much every day, or give a slightly different number each time you step on. The first fault can be subtracted. The second can only be averaged. Motion sensors have both faults and a few more.',
    conceptFigures: {
      'Name what each instrument measures': 'specific-force',
      'Separate repeatable error from variability': 'four-errors',
      'Treat time and frames as part of the observation': 'lever-and-age',
    },
    concepts: [
      {
        title: 'Name what each instrument measures',
        text: 'An inertial measurement unit (IMU) typically contains gyroscopes and accelerometers. A gyroscope senses angular rate.\n\nAn accelerometer senses **specific force**, the non-gravitational force per mass in its sensing frame. In the usual sign convention a supported accelerometer on a level stationary cart reads approximately +g on its upward axis.\n\nA wheel encoder measures wheel rotation. A civilian spacecraft can use a star tracker for attitude and a reaction wheel to apply body torque.',
      },
      {
        title: 'Separate repeatable error from variability',
        text: String.raw`A simple scalar measurement model is $z=(1+\alpha)q+b_z+n_z$. The reading $z$ and true measurand $q$ share the instrument's units. Fractional scale error $\alpha$ is dimensionless, bias $b_z$ is an offset in measurement units and noise $n_z$ represents random variation in the same units.

**Misalignment** means the sensor is mounted slightly turned, so motion along one axis also shows up in another. Temperature, wear and changes in mounting can invalidate a calibration.`,
      },
      {
        title: 'Treat time and frames as part of the observation',
        text: 'Record the time the sample was taken, the time it was used and the frame in which the quantity is expressed. A mark observed by a forward-mounted sensor refers to its own origin. To refer it to the axle you need the **lever arm**, the offset between the sensor and the axle.\n\nFiltering reduces some fast noise and adds delay. A smoother curve can be farther from the true state at the current time.',
      },
    ],
    examples: [{ title: 'Separate an encoder scale error from speed lag', text: 'A wheel-based distance estimate reads 5.10 m on a surveyed 5.00 m run with no slip. The indicated scale is 5.10/5.00 = 1.02, or +2%. Divide the indicated distance by 1.02 to correct this model. Repeated runs at different speeds and surfaces help separate scale from slip and latency.' }],
    questions: [
      { prompt: 'A stationary horizontal gyro channel always reports +0.02 rad/s in a controlled bench test with negligible Earth rotation. What term could represent the mean offset?', answer: 'Use a rate bias of +0.02 rad/s. Individual readings can also have noise around that mean. The test constrains the bias for the conditions in which it was measured.' },
      { prompt: 'A cart travels straight at 0.8 m/s. What position difference can a 0.25 s timestamp error produce when a stale sample is treated as current?', answer: 'Multiply 0.8 m/s by 0.25 s to get 0.20 m. A stale position falls 0.20 m behind the cart at that constant speed.' },
    ],
    sources: [cite('inertial', '§§2–4, pp. 5–16'), cite('spacecraft', '§§5.2.2, 5.2.5 and 5.2.9, Reaction Wheels, Star Trackers and Inertial Sensing'), cite('robotics', '§13.4, pp. 546–548')],
  },
  {
    id: 'dead-reckoning-and-gnss',
    title: 'Dead reckoning, inertial drift and GNSS',
    summary: 'Track motion from a known starting position and heading. Explain what a satellite timing measurement tells you about position.',
    outcome: 'Calculate drift from simple sensor errors and identify the information a position fix adds.',
    minutes: 14,
    prerequisites: ['motion-sensors-and-errors'],
    intuition: 'Sailors once worked out their position from speed, compass and time alone. Every small mistake carried over into the next day’s position. A sighting of a known lighthouse was the only cure.',
    lab: 'drift-and-fix',
    labPrompt: 'Note the position error at 10 s and at 20 s with no fixes. Is it twice as large or four times? Then allow a fix every 15 s and compare the largest error in the run.',
    labModelNote: 'The software knows exactly which way the cart faces and where it started, so the constant bias is the only error.',
    conceptFigures: {
      'Integrate measured increments': 'heading-drift',
      'Rotate specific force before integrating': ['bias-growth', 'tilt-leak'],
      'Satellite timing constrains position and clock offset': 'four-satellites',
    },
    concepts: [
      {
        title: 'Integrate measured increments',
        text: 'Dead reckoning advances a known initial pose using motion increments. In wheel odometry we estimate distance and heading change from encoders. For no slip and a straight run, add the distance to the previous position along the known heading. Unequal wheel scales distort both distance and heading. Repeated integration carries those errors into future estimates.',
      },
      {
        title: 'Rotate specific force before integrating',
        text: String.raw`In a **strapdown** system the sensors are fixed to the body and turn with it. The software has to work out the attitude by adding up the measured turning rates. Over short distances, ignoring the turning of the Earth, it converts body specific force $\mathbf f_B$ to world acceleration as $\mathbf a_W=R_{WB}\mathbf f_B+\mathbf g_W$. Here the body-to-world attitude rotation is a 3 × 3 matrix. All three vectors have units m/s² and gravity $\mathbf g_W$ points down. Integrate acceleration to velocity and velocity to position.

A fixed horizontal acceleration bias $b_a$ in m/s² with exact attitude and zero initial error causes velocity error $b_a t$ and position error $b_a t^2/2$ after time $t$ in seconds.

Gyro error can also tilt the estimated gravity direction and leak gravity into horizontal acceleration.`,
      },
      {
        title: 'Satellite timing constrains position and clock offset',
        text: 'A Global Navigation Satellite System (GNSS) receiver times radio signals from satellites. Travel time multiplied by the speed of light gives a **pseudorange**. The name warns that it is not the true distance: the receiver’s clock error is mixed in, along with smaller errors from the satellite clock, the atmosphere and reflections.\n\nFor a basic three-dimensional standalone fix, three position coordinates and one common receiver clock offset are unknown. At least four independent satellite measurements with adequate geometry are needed for that model.\n\nBuildings can block satellites. Reflections can bias measurements even when the receiver still reports a fix.',
      },
    ],
    examples: [{ title: 'An acceleration bias first changes estimated speed, then estimated position', text: 'A constant horizontal acceleration bias of 0.02 m/s² for 10 s gives a velocity error of 0.20 m/s. With correct attitude and no initial error, the position error is 0.5 × 0.02 m/s² × (10 s)² = 1.0 m. The synthetic value illustrates scaling and is specific to this error model.' }],
    questions: [
      { prompt: 'If time without a fix doubles from 10 to 20 s in the constant-acceleration-bias example, how much does the position error change?', answer: 'Position error scales with time squared, so it quadruples from 1.0 m to 4.0 m under the same assumptions.' },
      { prompt: 'Why can a cart have four satellite measurements and still report weak position accuracy?', answer: 'Four measurements provide the minimum count in the basic model. Poor geometry can leave some position directions weakly constrained, and multipath and other errors can bias the measurements.' },
    ],
    sources: [cite('inertial', '§§2.1 and 6.1–6.2, pp. 5–7 and 20–24'), cite('robotics', '§13.4, pp. 546–548'), cite('gnss', 'Pseudorange and Doppler shift'), cite('positioning', 'pseudoranges and receiver clock offset')],
  },
  {
    id: 'navigation-fusion',
    title: 'Navigation fusion and uncertainty',
    summary: 'Predict a state through an outage and update its uncertainty when an independent fix arrives.',
    outcome: 'Compute a scalar prediction and fix correction and recognise when the covariance model is incomplete.',
    minutes: 15,
    prerequisites: ['dead-reckoning-and-gnss', 'reachability-and-observability'],
    relevance: 'For the full predict-and-correct calculation and the assumptions behind it, see [Update a linear Gaussian estimate](#course/sensor-fusion-state-estimation/kalman-filter).',
    figureAfter: 'Predict on each tick and correct when a fix arrives',
    intuition: 'Your step count says you have walked 8 m. A friend with a slightly better tape measure says 9 m. You would settle on something between the two, closer to the better measurement, and feel surer than before.',
    lab: 'navigation-uncertainty',
    labPrompt: 'Lengthen the fix outage from 6 s to 12 s. Compare the uncertainty just before the first returning mark with the uncertainty just after it. Which of the two changes more?',
    labModelNote: 'Only the width of the band is calculated. The wheel errors are assumed to be random and independent. A steady bias would make the real error larger than the band suggests.',
    conceptFigures: {
      'Weight an observation against the prediction': 'weighted-bells',
      'Check which errors the uncertainty model includes': 'bias-beyond',
    },
    concepts: [
      {
        title: 'Predict on each tick and correct when a fix arrives',
        text: String.raw`In a scalar filter for aisle position, the predicted estimate is $\hat p^-_k=\hat p_{k-1}+\Delta p_k$, where $\Delta p_k$ is the displacement inferred from odometry. If its zero-mean error is independent of the prior error, $P^-_k=P_{k-1}+Q$. Position and displacement are in m and both variances are in m². **Variance** is the standard deviation squared, and variances of independent errors can be added. Here $P$ describes the position estimate and $Q$ is the increment added per prediction step. During an outage keep the prediction and its variance.`,
      },
      {
        title: 'Weight an observation against the prediction',
        text: String.raw`A valid independent position fix $z_k$ in m has variance $R$ in m². For a scalar linear Kalman measurement update with direct position observation,

$$
K_k=\frac{P^-_k}{P^-_k+R},\qquad
\hat p_k=\hat p^-_k+K_k(z_k-\hat p^-_k),\qquad P_k=(1-K_k)P^-_k.
$$

Gain $K_k$ is dimensionless and the quantity in parentheses in the position equation is the **innovation** in m. Large $R$ reduces the correction. The variance can shrink even when the fix equals the prediction, because an independent observation reduces uncertainty.`,
      },
      {
        title: 'Check which errors the uncertainty model includes',
        text: 'A steady bias pushes every prediction the same way, so the errors add up instead of partly cancelling. A filter that expects independent random errors then reports too little uncertainty. Include a bias state when the motion and available observations can distinguish it.\n\nCheck signed innovations and their predicted spread, account for stale or duplicated fixes, and test coverage against known truth in simulation or a surveyed reference. A reported variance captures the model assumptions and available measurements.',
      },
    ],
    examples: [{ title: 'Correct a cart near the next station', text: 'A prediction of 8 m has variance 4 m². A 9 m fix has variance 1 m². Gain is 4/(4+1) = 0.8, the updated estimate is 8.8 m, and variance falls to (1−0.8) × 4 m² = 0.8 m². The updated standard deviation is √0.8 m ≈ 0.89 m.' }],
    questions: [
      { prompt: 'Initial variance is 1 m² and each step adds independent process variance 0.25 m². What is the standard deviation after four steps without a fix?', answer: 'Variance is 1 m² + 4 × 0.25 m² = 2 m². Standard deviation is √2 m ≈ 1.41 m.' },
      { prompt: 'A fix arrives with timestamp older than the current prediction. Why can an ordinary current-sample update move the estimate in the wrong direction?', answer: 'The innovation compares places at different times. Real motion between timestamps looks like error. Update or replay at the measurement time with a suitable delayed-data method, or reject the fix under the declared age rule.' },
    ],
    sources: [cite('feedback', '§8.4, pp. 8-17–8-20'), cite('inertial', '§8, pp. 32–34')],
  },
];
