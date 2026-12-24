import { readingResponse, correction } from './introductions.js';
import { cite } from './sources.js';

export const responseLessons = [
  readingResponse,
  {
    id: 'first-and-second-order',
    title: 'First- and second-order responses',
    summary: 'Estimate how quickly a response rises, how far it passes the target and how long it takes to stay close.',
    outcome: 'Predict the response of a stable first-order system and a canonical damped second-order system.',
    minutes: 14,
    prerequisites: ['what-a-response-looks-like', 'laplace-and-transfer-functions'],
    intuition: 'Two conveyors can settle at the same speed while taking very different routes to get there.',
    lab: 'feedback-step-bode',
    labOptions: { showBode: false },
    labPrompt: 'With the plant time constant at 1 s, raise the loop gain from 2 to 4. Read the final output and the closed-loop time constant before and after. Why does the error get smaller but never reach zero? Then switch to the second-order system and lower the damping ratio from 1 to 0.2. What happens to the overshoot and to the settling time?',
    labModelNote: 'The first-order drive has one time constant and no motor limit. A loop like this rises smoothly and cannot swing past its target. The second-order system can. It is shown by itself, with no controller around it.',
    conceptFigures: {
      'One time constant gives 63 percent of the change': 'time-constant',
      'Second-order models have two natural modes': 'damping-family',
      'Interpret response metrics with their conditions': 'overshoot-anatomy',
    },
    concepts: [
      {
        title: 'One time constant gives 63 percent of the change',
        text: String.raw`A **pole** is a root of the reduced transfer function's denominator. A **mode** is a natural response pattern, such as the exponential decay $e^{-t/\tau_p}$ associated with the pole $-1/\tau_p$. A stable single-pole lag with no immediate output jump from the input step, meaning no direct feedthrough, responds from rest as follows

$$
y(t)=y_\infty(1-e^{-t/\tau_p}).
$$

Time $t$ and time constant $\tau_p$ are in seconds, while $y$ and final output $y_\infty$ have the same output unit. After one time constant the fraction is 0.632. The 10–90% rise time is about $2.20\tau_p$ and the time to enter and stay within 2% of the final step change is about $3.91\tau_p$.`,
      },
      {
        title: 'Second-order models have two natural modes',
        text: String.raw`For a stable zero-free second-order model with unit steady gain, the transfer function is

$$
P(s)=\frac{\omega_n^2}{s^2+2\zeta\omega_n s+\omega_n^2}.
$$

The natural frequency $\omega_n$ is in rad/s and the damping ratio $\zeta$ is dimensionless.

For $0<\zeta<1$, the output rings at $\omega_n\sqrt{1-\zeta^2}$ rad/s. Each swing is smaller than the last. The outline that the swings shrink inside is called the envelope. At $\zeta=1$ the response is critically damped, with a repeated real mode. For $\zeta>1$ there are two distinct decaying real modes.`,
      },
      {
        title: 'Interpret response metrics with their conditions',
        text: String.raw`For a unit step to the zero-free underdamped model, fractional overshoot is $e^{-\pi\zeta/\sqrt{1-\zeta^2}}$.

**Settling time** runs from the step to the moment the output enters a chosen band around its final value and never leaves it again. The common $4/(\zeta\omega_n)$ estimate for a 2% band is a rough moderate-damping rule. Treat it as an estimate, not a guarantee. Measure the trace directly near a design threshold or when other modes and zeros matter.`,
      },
    ],
    examples: [{ title: 'A tuned stage rings around its setpoint', text: String.raw`For $\zeta=0.5$ and $\omega_n=4$ rad/s, the damped frequency is $4\sqrt{0.75}=3.46$ rad/s. The overshoot is $e^{-\pi/\sqrt 3}\approx0.163$, so a 10 mm position step reaches about 11.6 mm at its peak.` }],
    questions: [
      { prompt: 'How much of a 1.5 m/s step change remains after three time constants in a first-order plant?', answer: 'The remaining fraction is exp(−3) ≈ 0.0498. Multiply by 1.5 m/s to get approximately 0.075 m/s.' },
      { prompt: 'Two zero-free second-order systems have the same natural frequency. One has damping ratio 0.4 and the other 1. Which rings in response to a step?', answer: 'The 0.4 system has a decaying oscillation because the damping ratio is between zero and one. The critically damped system has two coincident real poles and no oscillation in this step response.' },
    ],
    sources: [cite('feedback', '§§5.1–5.3, pp. 5-1–5-16 and §9.3, pp. 9-13–9-17')],
  },
  {
    id: 'poles-zeros-and-stability',
    title: 'Poles, zeros and internal stability',
    summary: 'Use poles to tell which motions fade or grow. See why one measured signal can miss motion elsewhere in the system.',
    outcome: 'Check continuous-time stability and detect the limitation of pole-zero cancellation.',
    minutes: 14,
    prerequisites: ['state-space', 'first-and-second-order'],
    intuition: 'A conveyor belt and its spring-mounted sensor can return towards equilibrium at different rates. One disturbance can leave a simple decay in belt speed and a fading oscillation in the mount. Each characteristic pattern is a natural mode. An initial displacement or speed can excite it even after the external force ends.',
    relevance: 'Before reading the pole locations, review [Complex numbers in two forms](#course/applied-engineering-mathematics/complex-numbers), [Eigenvectors and coupled modes](#course/applied-engineering-mathematics/eigenvectors-and-modes) and [Second-order vibration and damping](#course/applied-engineering-mathematics/second-order-response).',
    figureAfter: 'Poles set the natural modes',
    lab: 'pole-modes',
    labPrompt: 'Start with the real part at −0.5 and move it slowly to the right. Stop at 0, then go on to 0.2. Say what happens to the swings each time. Then set the imaginary part to 0 and see the swinging disappear.',
    labModelNote: 'The curve shows one pattern of motion by itself. A real machine shows several at once, and zeros decide how much of each you see.',
    conceptFigures: {
      'Ask which stability claim is needed': 'hidden-mode',
      'Zeros shape the response': 'wrong-way-zero',
    },
    concepts: [
      {
        title: 'Poles set the natural modes',
        text: String.raw`Poles are denominator roots of a reduced rational transfer function. A mode associated with a simple pole $s_i=\sigma_i+j\omega_i$ evolves as $e^{s_i t}$. The real part $\sigma_i$ is in s⁻¹, the imaginary part $\omega_i$ in rad/s, and $j^2=-1$.

A negative real part gives decay. A positive real part gives growth. A single pole on the imaginary axis gives a motion that neither fades nor grows. A repeated pole there can still give growth.`,
      },
      {
        title: 'Ask which stability claim is needed',
        text: String.raw`Start at zero state and drive the system with a signal that stays within a finite range. If the output stays within some finite range for every such input, it has **bounded-input bounded-output stability**. For the transfer functions in this course, the test is that every pole lies strictly in the left half-plane.

**Internal stability** asks for more. Every state must fade by itself, not only the measured output. For that, all eigenvalues of $A$ must have negative real parts. An unstable mode hidden from the chosen input/output channel can escape a transfer-function stability check.`,
      },
      {
        title: 'Zeros shape the response',
        text: 'Transfer zeros are numerator roots of the reduced transfer function and affect how an input excites the measured response. A right-half-plane zero can produce an initial movement opposite to the final change in a simple stable system.\n\nWhen a zero sits on top of a pole, the two cancel in the algebra. That cancellation can hide a mode, and small parameter changes can expose an approximate cancellation. In feedback, find the poles from the characteristic equation 1 + L(s) = 0, and check the state model for hidden modes as well.',
      },
    ],
    examples: [{ title: 'A smooth speed trace can hide a growing state', text: String.raw`Take $A=\operatorname{diag}(-2,1)$ s⁻¹, input column $B=[1,0]^\mathsf T$ and measurement $C_y=[1,0]$, with compatible state units. The transfer function is $1/(s+2)$ in the stated channel. The second state still evolves as $x_2(0)e^{t/(1\,\mathrm{s})}$. A small nonzero initial second state grows even while the measured transient decays.` }],
    questions: [
      { prompt: 'A flexible assembly has a mode at −2 ± 3j in reciprocal seconds. What is the time constant of the outline that its swings shrink inside?', answer: 'The real part makes the outline shrink as exp(−2t) with t in seconds, so the time constant is 0.5 s.' },
      { prompt: 'A flexible assembly has a mode at −2 ± 3j in reciprocal seconds. What is its oscillation angular frequency?', answer: 'The magnitude of the imaginary part gives 3 rad/s.' },
      { prompt: 'A reduced transfer function has a sole pole at +0.1 s⁻¹. The measured step looks nearly flat for the first second. Is the linear channel stable?', answer: 'The right-half-plane pole has a growing mode with characteristic time 10 s. The short record has limited power to reveal the growth. A bounded step at zero initial state yields an unbounded response for this unstable reduced channel.' },
    ],
    sources: [cite('feedback', '§§5.3, 6.3 and 9.3–9.4, pp. 5-8–5-16, 6-15–6-27 and 9-13–9-23')],
  },
  {
    id: 'bode-and-margins',
    title: 'Frequency response, Bode plots and margins',
    summary: 'Measure how a loop changes the size and timing of a repeating signal. Use that information to judge how close the loop is to oscillating.',
    outcome: 'Compute a frequency response point and interpret a phase margin for a stock loop.',
    minutes: 15,
    prerequisites: ['feedback-and-feedforward', 'poles-zeros-and-stability'],
    intuition: 'A conveyor speed reference can vary slowly while articles arrive, or rapidly as the drive tries to compensate. Compare how much of each sinusoidal command reaches the belt and how late its peaks arrive.',
    lab: 'feedback-step-bode',
    labPrompt: 'Raise the loop gain from 2 to 4 with the time constant at 1 s. Follow the point where the loop size is 1 as it moves to a higher frequency. How many degrees of margin does that cost?',
    labModelNote: 'The two lower charts follow a signal once around the loop, before the loop is joined up. The top chart shows the joined-up loop. There is no delay.',
    conceptFigures: {
      'Measure the response after transients': 'slow-and-fast',
      'Read margins where gain or phase crosses a limit': ['margin-reading', 'gain-margin-reading'],
      'Check the assumptions behind a margin': 'delay-dial',
    },
    concepts: [
      {
        title: 'Measure the response after transients',
        text: String.raw`A stable linear system driven by a sinusoid at angular frequency $\omega$ in rad/s settles to the same frequency. To test a steady wave, put $j\omega$ in place of $s$ in the transfer function. The amplitude multiplier and phase shift are the magnitude and angle of $P(j\omega)$.

A **Bode plot** puts magnitude and phase against logarithmic frequency. For a dimensionless gain, the magnitude level is $20\log_{10}|P(j\omega)|$ in decibels (dB); for a dimensional gain, state a reference in the same units.

A one-pole lag has phase $-\arctan(\omega\tau_p)$ and magnitude proportional to $1/\sqrt{1+(\omega\tau_p)^2}$.`,
      },
      {
        title: 'Read margins where gain or phase crosses a limit',
        text: String.raw`The gain crossover $\omega_c$ is where $|L(j\omega_c)|=1$ (0 dB).

The **phase margin** says how much more delay in the cycle the loop could take at that frequency before its correction arrives exactly out of step. For a conventional negative-feedback loop with one crossover, the phase margin is $180^\circ+\arg L(j\omega_c)$ on the branch near −180°.

The **gain margin** says how many times larger the gain could be. It is the factor $1/|L(j\omega)|$ at the −180° phase crossing, or the negative of the magnitude level there in dB. If a crossing is absent, state that explicitly before interpreting a margin.

A loop with one lag never reaches −180°, so it has no gain margin to read. The second drawing uses a loop with three equal lags of 1 s and a gain of 4. Its phase reaches −180° at 1.73 rad/s, where its size is 0.5. The gain could double before the loop would swing without fading.`,
      },
      {
        title: 'Check the assumptions behind a margin',
        text: String.raw`Delay $t_d$ in seconds contributes phase $-\omega t_d$ in radians without changing sinusoidal magnitude. At a conventional single crossover it can erode phase margin even when the gain plot stays fixed.

The **Nyquist criterion** is the full test. It draws the loop response as a curve and counts encirclements of the critical point −1 together with unstable open-loop poles. A pair of margin readings is insufficient for general loops with right-half-plane poles or multiple crossings. Tracking bandwidth refers to a closed-loop response, while gain crossover describes the open-loop return ratio.`,
      },
    ],
    examples: [{ title: 'A one-pole loop at its corner', text: String.raw`For $L=2/(1+s\,1\mathrm{s})$, at 1 rad/s the magnitude is $2/\sqrt 2=1.414$ (3.01 dB) and the phase is −45°. At gain crossover, $1+\omega_c^2(1\mathrm{s})^2=4$, giving $\omega_c=\sqrt 3$ rad/s, phase −60°, and phase margin 120°. This ideal loop has no −180° phase crossing.` }],
    questions: [
      { prompt: 'At gain crossover 4 rad/s, a sensor adds 0.10 s of delay. By how much does the phase margin decrease if the crossover is unchanged?', answer: 'The delay adds 4 rad/s × 0.10 s = 0.40 rad of lag, which is about 23°. The crossing frequency is unchanged by an ideal pure delay because its magnitude is one.' },
      { prompt: 'At a −180° phase crossing the loop magnitude is −6.02 dB. What is the gain margin for the conventional single-crossing case?', answer: 'Invert the crossover magnitude of about 0.50. The gain margin is a factor of about 2, or +6.02 dB.' },
    ],
    sources: [cite('feedback', '§9.5, pp. 9-24–9-32 and §§10.1–10.4, pp. 10-1–10-18')],
  },
];

export const practicalControlLessons = [
  correction,
  {
    id: 'pid-control',
    title: 'Proportional, integral and derivative control',
    summary: 'Build a controller from the present error, accumulated error and its rate of change.',
    outcome: 'Compute a proportional, integral and derivative command from compatible error quantities.',
    minutes: 13,
    prerequisites: ['how-a-controller-builds-a-correction', 'first-and-second-order', 'feedback-and-feedforward'],
    intuition: 'Steering a boat, you turn harder when you are farther off course. You hold some rudder against a steady current, and you ease off when you are already swinging back. Those three habits are the P, I and D of a PID controller.',
    lab: 'pid-terms',
    labPrompt: 'Step to 1.5 s, where the error is zero. Which terms still ask for something? Then find a moment when the trend term and the present error pull in opposite directions.',
    labModelNote: 'The error is a recorded example, not the result of these gains. In a real loop, changing a gain would also change the error that follows.',
    conceptFigures: {
      'Compute the three contributions': 'three-terms',
      'Integral action retains a command': 'integral-holds',
      'Differentiate carefully': ['derivative-kick', 'derivative-noise'],
    },
    concepts: [
      {
        title: 'Compute the three contributions',
        text: String.raw`A continuous ideal **proportional–integral–derivative (PID)** controller uses the difference between reference and measured output. For ideal derivative on error and no feedforward,

$$
u=K_p e+K_i\int_0^t e(\xi)d\xi+K_d\dot e .
$$

The command $u$ has actuator command units, $e$ has output units, and $t$ and integration variable $\xi$ are in seconds. Proportional gain $K_p$ is in command units per output unit, integral gain $K_i$ has an extra s⁻¹ and derivative gain $K_d$ has an extra s.`,
      },
      {
        title: 'Integral action retains a command',
        text: 'Proportional action is immediate, but it gives nothing when the error is zero. Integral action remembers. It adds up past error, so the motor can supply steady force even when the error goes back to zero. For a stable, unsaturated loop that can sustain the required command, integral action can remove constant steady-state error. An integrator can also keep accumulating when the actuator has saturated.',
      },
      {
        title: 'Differentiate carefully',
        text: 'Derivative action can add damping by reducing the command when error is already declining quickly. A reference step is abrupt, so derivative on error can cause a large command pulse. Taking the derivative of the measured output, with a negative sign, avoids this kick.\n\nA low-pass filter, which lets slow changes through and reduces fast ones, on the derivative path keeps noise from being magnified. It also adds some lag. Test sensor noise and filtering together.',
      },
    ],
    examples: [{ title: 'Separate the command terms', text: 'A drive uses volts as the command and m/s as the output. Error is 0.4 m/s, integrated error is 0.6 m and error rate is −0.2 m/s². With gains of 2 V/(m/s), 1 V/m and 0.5 V/(m/s²), the terms contribute 0.8 V, 0.6 V and −0.1 V. The sum is 1.3 V.' }],
    questions: [
      { prompt: 'At zero speed error and zero error rate, integrated error is 0.8 m. Integral gain is 1.5 V/m. What command remains?', answer: 'Only the integral term contributes. Its command is 0.8 m × 1.5 V/m = 1.2 V, assuming no feedforward or clipping.' },
      { prompt: 'The speed reference changes in one sample while the measured speed is continuous. Which derivative arrangement avoids directly differentiating that reference step?', answer: 'Use the filtered negative derivative of measured speed. It responds to changes in speed and does not directly differentiate the stepped reference.' },
    ],
    sources: [cite('feedback', '§§11.1–11.2 and 11.5, pp. 11-1–11-9 and 11-19–11-23')],
  },
  {
    id: 'tuning-and-saturation',
    title: 'PI tuning, actuator saturation and windup',
    summary: 'Choose gains for the model, then test how the system recovers when the motor cannot supply the full command.',
    outcome: 'Tune a proportional–integral loop on a nominal plant and identify when to stop integrating.',
    minutes: 15,
    prerequisites: ['pid-control', 'bode-and-margins'],
    intuition: 'A lorry with the pedal flat on the floor cannot go any faster, however much the driver wants to. If the driver stays on the pedal out of habit after reaching the top of the hill, the lorry shoots past the speed they wanted.',
    lab: 'pid-tuning-stability',
    labPrompt: 'The motor limit is 0.65 m/s, so the drive cannot reach 1 m/s. Look at the integral part, then turn conditional integration off. What happens to the speed after the reference falls at 6 s?',
    labModelNote: 'The drive covers 63% of any change in 1 s. The controller reads the speed once per sample period, which starts at 0.1 s. Its command is cut off at the limit.',
    conceptFigures: {
      'Match the gains to the poles you want': 'pole-target',
      'Limit the actual command': 'windup',
      'Test the tuning across the expected operating conditions': 'load-cases',
    },
    concepts: [
      {
        title: 'Match the gains to the poles you want',
        text: String.raw`The gains decide where the closed-loop poles go. So choose the response you want, work out its poles, and match them. With a first-order plant $P=1/(1+\tau_p s)$ with unit steady gain and a proportional–integral (PI) controller $C=K_p+K_i/s$, the closed-loop transfer function is a fraction. The bottom of that fraction, whose roots are the poles, is

$$
\tau_p s^2+(1+K_p)s+K_i.
$$

This expression is called the characteristic polynomial. Plant time constant $\tau_p$ is in s, $s$ is in s⁻¹, $K_p$ is dimensionless and $K_i$ is in s⁻¹ for equal input and output units. After division by $\tau_p$, coefficient matching for a desired natural frequency $\omega_n$ and damping ratio $\zeta$ gives $K_p=2\zeta\omega_n\tau_p-1$ and $K_i=\tau_p\omega_n^2$. Check the reference-path zero from proportional action before using canonical overshoot formulas.`,
      },
      {
        title: 'Limit the actual command',
        text: 'Saturation clips the command to the available actuator range. **Windup** occurs when the integral contribution grows while clipping prevents the requested correction. This stored contribution can keep the actuator saturated after the reference returns to a feasible value.\n\n**Conditional integration** freezes a step when its increment would push a clipped command farther into saturation. An increment that unwinds the command can still be applied.\n\nAnother design, **back-calculation**, feeds the applied-minus-requested command into the integrator.',
      },
      {
        title: 'Test the tuning across the expected operating conditions',
        text: 'Start from a nominal model and make a small reference change to compare rise, overshoot and control effort. Repeat with plausible load and time-constant changes, sensor noise, a delayed sample and a command that hits the limit.\n\nChanging a gain moves the closed-loop poles along a path called the **root locus**. Sampled poles, saturation recovery and measured margins provide different evidence. An aggressive pole target may require more force or faster updates than the system can supply.',
      },
    ],
    examples: [{ title: 'Place a matching pair of poles', text: 'For a unit-gain plant with time constant 1 s, natural frequency 2 rad/s and damping ratio 0.75, coefficient matching gives Kₚ = 2 and Kᵢ = 4 s⁻¹. The normalised denominator is s² + (3 s⁻¹)s + 4 s⁻². Its roots are approximately −1.5 ± 1.32j in reciprocal seconds. They are a matching pair, one above and one below the horizontal axis.' }],
    questions: [
      { prompt: 'Requested command is +1.2 m/s, the upper limit is +0.8 m/s and the integral increment would add +0.1 m/s. What does conditional integration do?', answer: 'The applied command is +0.8 m/s. Freeze the +0.1 m/s integral increment because it would increase the gap between requested and available positive command.' },
      { prompt: 'For the same 1 s model, what gains correspond to damping ratio 1 and natural frequency 1 rad/s?', answer: 'Use the polynomial coefficients 2ζωₙ = 2 s⁻¹ and ωₙ² = 1 s⁻². The proportional gain is 1 and the integral gain is 1 s⁻¹.' },
    ],
    sources: [cite('feedback', '§§11.3–11.5, pp. 11-10–11-23 and §12.5, pp. 12-21–12-24')],
  },
  {
    id: 'sampled-control',
    relevance: 'For the discrete stability calculation, review [The z-transform and pole stability](#course/digital-signal-processing/z-transform-and-stability).',
    title: 'Sampled control, holds and numerical steps',
    summary: 'Calculate how the system changes while the command is held between readings, then tell when repeated corrections fade or grow.',
    outcome: 'Distinguish controller sampling, physical delay and plant integration error.',
    minutes: 15,
    prerequisites: ['state-space', 'tuning-and-saturation'],
    intuition: 'Steer a car while opening your eyes only once a second. Gentle corrections still work. Large ones arrive too late, and each one sends you farther to the other side.',
    lab: 'pid-tuning-stability',
    labOptions: { sampled: true, initialProportional: 3, initialIntegral: 0, initialLimit: 2 },
    labPrompt: 'Keep the integral gain at zero and lengthen the sample period from 0.1 s to 1 s. Watch the pole move left, across the circle and out at −1. Then lower the limit to 1 m/s. The swings get smaller, but does the speed settle?',
    labModelNote: 'The motion between readings is calculated exactly, so what you see comes from the controller’s timing, not from calculation error. The pole ignores the limit.',
    conceptFigures: {
      'Declare the order of a control tick': 'staircase-hold',
      'Use the unit circle for sampled poles': 'unit-circle',
      'Separate the solver clock from the controller clock': 'two-clocks',
    },
    concepts: [
      {
        title: 'Declare the order of a control tick',
        text: String.raw`At timestamp $t_k=kh$, read the state or estimate, compute a command, clip it and apply it until the next tick. Index $k$ is dimensionless and period $h$ is in seconds. A **zero-order hold** keeps the applied command constant between updates. For $\tau_p\dot y=u-y$ with identical speed units for $y$ and $u$,

$$
y_{k+1}=a_h y_k+(1-a_h)u_k,\qquad a_h=e^{-h/\tau_p}.
$$

The dimensionless $a_h$ is the exact hold coefficient for constant $\tau_p$ in seconds. Log command time and measurement time separately if calculation or transport causes delay.`,
      },
      {
        title: 'Use the unit circle for sampled poles',
        text: String.raw`A sampled linear mode evolves as $z_i^k$ with dimensionless pole $z_i$. It decays when $|z_i|<1$. For $u_k=K_p(r_k-y_k)$, the closed-loop pole is $a_h-(1-a_h)K_p$.

Large gain or long sampling can put this pole below −1, yielding alternating growth even when a continuous proportional loop was stable. A small nominal pole radius still leaves delay, jitter, clipping and unmodelled dynamics to test.`,
      },
      {
        title: 'Separate the solver clock from the controller clock',
        text: 'A simulation may take many plant integration steps between command changes. Refine the solver steps at a fixed controller sample period to measure numerical error. Compare controller periods with a verified plant update to study the physical effect of sampling.\n\nFor real sampling, check signal filtering, sensor timestamps, worst-case execution time and maximum age of the data. A missed deadline can keep the previous command applied longer than nominal.',
      },
    ],
    examples: [{ title: 'Sampled gain can alternate and grow', text: 'For a 1 s plant, a period of 1 s gives aₕ ≈ 0.368. With proportional gain 3, the sampled pole is 0.368 − 0.632 × 3 ≈ −1.53, outside the unit circle. At 0.1 s, aₕ ≈ 0.905 and the pole is about 0.619, inside the circle.' }],
    questions: [
      { prompt: 'With aₕ = 0.8, sampled speed 0.5 m/s and held command 1 m/s, compute the next speed.', answer: 'The exact update is 0.8 × 0.5 m/s + 0.2 × 1 m/s = 0.6 m/s.' },
      { prompt: 'To test numerical convergence around a 20 Hz controller, should you halve the physical controller period or halve only the plant solver step?', answer: 'Halve only the plant solver step and keep the controller period at 0.05 s. A change in controller period changes the control system being simulated.' },
    ],
    sources: [cite('feedback', '§§3.2, 6.2 and 11.5, pp. 3-11–3-22, 6-6–6-14 and 11-19–11-23')],
  },
];
