import { motionLoop, describingFeedback, modelLanguages } from './introductions.js';
import { cite } from './sources.js';

export const motionLessons = [
  motionLoop,
  {
    id: 'gnc-roles',
    title: 'Guidance, navigation and control roles',
    prerequisites: ['three-questions-about-motion'],
    summary: 'Follow a reference, an estimate and an actuator command through a civil inspection cart.',
    outcome: 'Assign each signal in a motion loop to guidance, navigation or control.',
    minutes: 10,
    intuition: 'A cart must stop beside an inspection station even when its wheels roll slightly farther than expected. It needs a destination, an estimate of its own position and a way to change its motion.',
    figureAfter: 'The loop closes through motion',
    conceptFigures: {
      'Compare quantities in the same frame and at the same time': ['bay-error', 'stale-pose'],
    },
    concepts: [
      {
        title: 'Give each function a question',
        text: 'Guidance decides what motion to request. It produces a **reference**, such as where the cart should be at each instant.\n\nNavigation estimates present motion from observations and a model. Control uses the reference and the estimated or measured state to decide what command the actuators receive.',
      },
      {
        title: 'The loop closes through motion',
        text: 'The **plant** is the physical system being controlled. On the cart it includes the chassis and, depending on the model boundary, the wheels and motors. A motor converts an electrical command into wheel torque. Motion changes what the sensors observe, so the controller receives evidence about the effect of its previous commands.',
      },
      {
        title: 'Compare quantities in the same frame and at the same time',
        text: 'The cart can compare a reference and an estimate when both describe the same coordinate at the same instant. Give each interface a unit, coordinate frame, timestamp and validity indicator. A pose stamped before the cart turned describes an earlier orientation. Extrapolate it with a motion model or declare it too old for the intended use.',
      },
    ],
    examples: [{ title: 'Stop at a marked inspection bay', text: 'At sample time 8 s, guidance requests 4.0 m along the aisle. Navigation estimates 3.7 m along the same aisle at that time. Reference minus estimated position is 0.3 m. A forward correction can reduce the error, subject to the allowed speed and stopping distance.' }],
    questions: [
      { prompt: 'A floor marker reveals the cart is already at 6.2 m. Guidance requests 6.0 m at the same instant. What error reaches the controller?', answer: 'Subtract estimated position from reference: 6.0 m − 6.2 m = −0.2 m. The negative value means the cart has passed the reference when the aisle coordinate increases forward.' },
      { prompt: 'A wheel encoder reports distance travelled and software combines it with a floor marker. Which function produces the combined position?', answer: 'Navigation estimates position. The encoder and floor marker are observations of motion or position. Guidance supplies the reference and control uses the estimate to command the motors.' },
    ],
    sources: [cite('feedback', '§§1.1–1.3, 1.8, pp. 1-1–1-5, 1-23–1-25'), cite('spacecraft', '§5.1, introduction')],
  },
  {
    id: 'rigid-body-kinematics',
    title: 'Rigid bodies, frames and kinematics',
    summary: 'Describe where a body is and which way it faces. Follow the same motion in axes attached to it and axes fixed in the room.',
    outcome: 'Transform a planar velocity and explain the instantaneous rolling constraint.',
    minutes: 13,
    prerequisites: ['gnc-roles'],
    figureAfter: 'Rotate body coordinates into the world',
    intuition: 'A friend in a car says they are driving straight ahead. You cannot mark that on a map until you know which way the car faces. Turning “straight ahead” into “north” is what this lesson does with numbers.',
    lab: 'frame-velocity',
    labPrompt: 'Set the starting heading to 90° and press the round arrow, Reset playback, to go back to 0 s. Which map speed becomes zero? Then give the cart a turn rate and play. Its own forward speed never changes, although both map speeds do.',
    labModelNote: 'The floor is flat and the wheels roll without slipping. Speed and turn rate are constant during each run.',
    conceptFigures: {
      'Pose combines position and attitude': 'pose-parts',
      'A rolling constraint acts on velocity': 'no-sideways',
    },
    concepts: [
      {
        title: 'Pose combines position and attitude',
        text: 'Distances between points on a rigid body stay fixed. Its **pose** combines position with **attitude**, the orientation of the body relative to a named frame.\n\nA **degree of freedom** is one independent way to move. A free body in three dimensions has six: three directions to travel and three ways to turn. A flat floor constrains a wheeled chassis to two translations and a heading.\n\nIn three dimensions, one heading angle is not enough. Software usually stores the orientation as a rotation matrix, or as a **unit quaternion**: four numbers whose squares add up to one. Changing the sign of all four gives the same orientation.',
      },
      {
        title: 'Rotate body coordinates into the world',
        text: String.raw`Use right-handed column vectors. Let world frame W have +z up and body frame B have +x forward and +y left. Heading $\theta$ is measured in radians from world +x towards world +y. To express a vector from B in W at the same time, rotate its components.

$$
\mathbf v_W=R_{WB}(\theta)\mathbf v_B,\qquad
R_{WB}(\theta)=\begin{bmatrix}\cos\theta&-\sin\theta\\\sin\theta&\cos\theta\end{bmatrix}.
$$

The velocity vectors $\mathbf v_B$ and $\mathbf v_W$ have units m/s and $R_{WB}$ is dimensionless. To transform a point from B to W, rotate its coordinates and then add the world position of the body origin. The reverse rotation is the transpose of $R_{WB}$.`,
      },
      {
        title: 'A rolling constraint acts on velocity',
        text: String.raw`**Kinematics** describes how a pose changes with motion, without asking which forces cause it. For a differential-drive chassis rolling without lateral slip, the axle midpoint has zero sideways velocity in B. The two instantaneously independent speed commands are forward speed $v$ in m/s and yaw rate $\Omega$ in rad/s. The chassis can reach a laterally displaced pose by turning and rolling even though it cannot slide sideways instantaneously.

$$
\dot p_x=v\cos\theta,\qquad \dot p_y=v\sin\theta,\qquad \dot\theta=\Omega.
$$

The world coordinates $p_x,p_y$ are in metres and the dot denotes differentiation in time. A cart can trace a circle on the map and still have no sideways speed of its own.`,
      },
    ],
    examples: [{ title: 'Turn north on a workshop map', text: String.raw`Let world +x point east and +y north, and $\theta=\pi/2$ rad. Body velocity $[0.8,0]^\mathsf T$ m/s rotates to world velocity $[0,0.8]^\mathsf T$ m/s. In 0.5 s at that heading and speed the cart moves 0.40 m north.` }],
    questions: [
      { prompt: 'A planar cart rotates through π/2 rad in place. How many independent configuration coordinates change?', answer: 'One. Heading changes while both planar position coordinates stay fixed.' },
      { prompt: 'How many independent coordinates describe the configuration of a planar chassis?', answer: 'Three: two position coordinates and heading.' },
      { prompt: 'At a heading of π rad, what world velocity corresponds to 0.5 m/s forward without slip?', answer: 'Cosine of π is −1 and sine is zero. The world velocity is [−0.5, 0]ᵀ m/s.' },
    ],
    sources: [cite('robotics', '§2.1, pp. 12–17, §3.2.1, pp. 68–75, §13.3.1, pp. 521–527 and Appendix B.3, pp. 581–582')],
  },
  {
    id: 'dynamic-plant-models',
    title: 'Dynamic plant models and equilibrium',
    summary: 'Find the total force or torque and decide what you need to know about the system to predict its next move.',
    outcome: 'Compute a plant derivative and identify a nominal equilibrium.',
    minutes: 13,
    prerequisites: ['rigid-body-kinematics'],
    intuition: 'Push a loaded trolley with a steady force. It speeds up at first, then settles at a speed where the push only just overcomes the drag. To predict its next move you need the forces on it and what it is doing now.',
    lab: 'cart-force',
    labPrompt: 'Play the run and watch the drag arrow grow until it matches the push. Then double the mass to 20 kg. Does the final speed change, or only the time it takes?',
    labModelNote: 'The model has constant mass and drag that is proportional to speed. A real cart also has friction that stops it from starting under a very small push.',
    conceptFigures: {
      'Start with a force balance': 'force-balance',
      'Choose state for the question': 'state-choice',
      'Declare the operating point': 'steady-speed',
    },
    concepts: [
      {
        title: 'Start with a force balance',
        text: String.raw`**Dynamics** connects force and torque to acceleration. Take a cart moving in a straight line, with drag that grows in proportion to its speed:

$$
m\dot v=F-bv+d.
$$

Mass $m$ is in kg, speed $v$ in m/s, applied force $F$ and disturbance $d$ in N, and drag coefficient $b$ in N·s/m. The model assumes straight motion, constant mass and drag proportional to speed. Wheel slip, actuator dynamics and static friction need more terms if they affect the intended use.`,
      },
      {
        title: 'Choose state for the question',
        text: String.raw`A **state** is the set of variables that, with the future inputs and model, determines future evolution. Speed is sufficient for the speed-only model. A position task also needs $p$ in metres with $\dot p=v$.

Turning works in the same way. For torque about one fixed axis of symmetry, a simple attitude model is $J_a\dot\Omega=M$, where moment of inertia $J_a$ is in kg·m², angular acceleration $\dot\Omega$ is in rad/s² and torque $M$ is in N·m. Include angle as a state to predict orientation. When a body turns about all three axes at once, the axes affect each other and the equation gains an extra term, the cross product of angular velocity and angular momentum.`,
      },
      {
        title: 'Declare the operating point',
        text: String.raw`At an **equilibrium**, the input is constant and the quantities the model tracks stay the same. For the speed-only cart, this means the push balances the drag, so speed stays steady. For the speed-only plant at $d=0$, $v_* = F_*/b$ is a speed equilibrium in m/s for $b>0$.

If position is in the state and that speed is nonzero, position keeps changing. The cart is then on a steady trajectory, not at rest. A local model can use deviations around either a fixed operating point or a moving reference.`,
      },
    ],
    examples: [{ title: 'Acceleration falls as speed rises', text: 'For a 10 kg cart with drag coefficient 4 N·s/m, force 8 N and no disturbance, the acceleration at 0.5 m/s is (8 N − 2 N)/10 kg = 0.6 m/s². At 2 m/s, drag is 8 N, acceleration is zero, and speed stays at 2 m/s in this model.' }],
    questions: [
      { prompt: 'A load adds a constant opposing force of 2 N to the worked cart. What is its new steady speed at 8 N?', answer: 'At equilibrium applied force minus opposing force equals drag. Divide 6 N by 4 N·s/m to get 1.5 m/s.' },
      { prompt: 'A civilian spacecraft instrument platform has inertia 5 kg·m² about a fixed axis and experiences 0.1 N·m torque about that axis for 2 s. How much does its angular rate change?', answer: 'Angular acceleration is 0.1 N·m / 5 kg·m² = 0.02 rad/s² under the fixed-axis model. Multiply by 2 s to get a rate change of 0.04 rad/s.' },
    ],
    sources: [cite('feedback', '§§3.1–3.3, pp. 3-1–3-29'), cite('robotics', '§8.2, pp. 283–290')],
  },
];

export const representationLessons = [
  describingFeedback,
  {
    id: 'feedback-and-feedforward',
    title: 'Open loop, feedback and feedforward',
    summary: 'Trace a command from the desired speed to the motor. See how the loop responds when a load changes the actual speed.',
    outcome: 'Compute the tracking and disturbance paths for a unity negative-feedback system.',
    minutes: 13,
    prerequisites: ['inside-a-feedback-loop', 'dynamic-plant-models'],
    figureAfter: 'Close the loop with a signed error',
    intuition: 'A cyclist can pedal harder when they see a hill coming, or when they notice their speed drop. The first acts on what is known in advance. The second corrects what has already gone wrong. Good riders do both.',
    lab: 'loop-gain',
    labPrompt: 'Raise the loop gain from 4 to 9 and compare the error left. Then go back to 4 and turn on feedforward. Which change removes more of the load’s effect, and which one leaves the belt closest to 1 m/s?',
    labModelNote: 'The lab shows settled values only. It assumes the belt always settles, whatever the gain. A real drive has delays and could start to swing at high gain.',
    conceptFigures: {
      'Use the information available': 'three-routes',
      'Balance correction with uncertainty': 'sensitivity-bars',
    },
    concepts: [
      {
        title: 'Use the information available',
        text: 'An **open-loop** command does not use the measured response. A timer-based conveyor command assumes its model still applies when the load changes.\n\nA **feedforward** command uses a reference or measured load to anticipate the needed action, such as commanding extra torque for a known load step.\n\n**Feedback** uses the measured response, which closes the loop. A closed loop can use feedforward as well.',
      },
      {
        title: 'Close the loop with a signed error',
        text: String.raw`In **unity negative feedback**, the measured output comes back unchanged and is subtracted. Subtract measured speed $y$ from reference $r$ to obtain error $e=r-y$, all in m/s.

Consider the settled conveyor with no sensor error or actuator limit. The controller's steady gain $C_0$ converts speed error into force in N. The plant's steady gain $P_0$ converts force into speed. The two numbers multiply to give a dimensionless steady loop gain $L_0=P_0C_0$.

$$
y=L_0(r-y)+d_y,\qquad
y=\frac{L_0}{1+L_0}r+\frac{1}{1+L_0}d_y.
$$

Here $d_y$ is a steady additive disturbance in m/s. The first factor scales the reference. The second factor, the steady **sensitivity**, is the fraction of the disturbance that remains after feedback.`,
      },
      {
        title: 'Balance correction with uncertainty',
        text: 'Larger positive steady gain reduces a constant output disturbance for a **stable** loop, one that settles instead of swinging more and more. A delayed measurement or slow actuator can make the correction arrive too late. Feedback also responds to measurement noise. Feedforward supplies an immediate command based on the model and feedback corrects measured deviations.',
      },
    ],
    examples: [{ title: 'Conveyor speed under a steady load change', text: 'With a stable linear loop whose steady loop gain is 4, a 1 m/s reference gives 4/(1+4) × 1 m/s = 0.8 m/s before an added disturbance. A steady output disturbance of −0.2 m/s contributes −0.2 m/s / 5 = −0.04 m/s. The resulting speed is 0.76 m/s.' }],
    questions: [
      { prompt: 'The same loop has a steady loop gain of 9 and an output disturbance of −0.2 m/s at zero reference. What is the output deviation?', answer: 'The sensitivity is 1/(1+9) = 0.1. The steady output deviation is −0.02 m/s, assuming the loop is stable and unsaturated.' },
      { prompt: 'A conveyor receives a scheduled torque increase when a stack is transferred onto it, before any speed deviation is measured. What kind of control is that?', answer: 'Feedforward. The torque command responds to the known upcoming disturbance.' },
      { prompt: 'A conveyor uses encoder measurements to correct speed deviations. What kind of control is that?', answer: 'Feedback. The measured output affects the command.' },
    ],
    sources: [cite('feedback', '§§2.2–2.6, pp. 2-7–2-26 and §12.1, pp. 12-1–12-5')],
  },
  modelLanguages,
  {
    id: 'laplace-and-transfer-functions',
    title: 'Laplace transforms and transfer functions',
    summary: 'Use a transform to relate a motor’s force to the resulting speed. Keep track of whether the motor starts from rest.',
    outcome: 'Derive a first-order plant transfer function and recover its steady gain.',
    minutes: 16,
    intuition: 'A loaded conveyor can start with the belt stopped or already moving. Apply the same motor force to both trials and ask which part of each speed trace came from the motor.',
    prerequisites: ['two-ways-to-describe-a-plant', 'dynamic-plant-models', 'feedback-and-feedforward'],
    lab: 'cart-force',
    labOptions: { parts: true },
    labPrompt: 'At 2.5 s, add the part from the push to the part from the start and compare the result with the speed. Then set the push to 0 N. What is left is the motion that a transfer function alone does not include.',
    labModelNote: 'The example is a 10 kg conveyor with drag of 4 N·s/m. The opposing load is left out so that you can see the two parts separately.',
    conceptFigures: {
      'Turn a time-rate equation into an algebra problem': 'time-and-s',
      'A step probes both gain and speed': ['lag-step', 'two-starts'],
      'Extend the conveyor loop to changing inputs': 'loop-transforms',
    },
    concepts: [
      {
        title: 'Turn a time-rate equation into an algebra problem',
        text: String.raw`The one-sided **Laplace transform** of cart speed is $V(s)=\int_0^\infty v(t)e^{-st}\,dt$ where it converges. Time $t$ is in seconds, $s$ is a complex frequency in s⁻¹ and $V$ carries speed times seconds. Integration by parts sends $\dot v$ to $sV(s)-v(0^-)$. The initial speed contributes even with the force set to zero. Keep this small table beside the calculation.

| Time-domain quantity, for $t\ge 0$ | Laplace transform |
| --- | --- |
| Constant $1$ | $1/s$ |
| Decay $e^{-at}$, $a>0$ | $1/(s+a)$ |
| Speed derivative $\dot v(t)$ | $sV(s)-v(0^-)$ |

Use [First-order balances](#course/applied-engineering-mathematics/first-order-balances) to revisit the same decaying term in the time domain.`,
      },
      {
        title: 'Define the zero-state response',
        text: String.raw`Treat the mass $m$ and drag coefficient $b$ as constants and omit load disturbance. From $m\dot v+bv=F$ and $v(0^-)=0$,

$$
P(s)=\frac{V(s)}{\mathcal{L}\{F\}(s)}=\frac{1}{ms+b}
=\frac{1/b}{1+\tau_p s},\qquad \tau_p=\frac{m}{b}.
$$

The force transform $\mathcal L\{F\}$ has units N·s, $P$ has units (m/s)/N and $\tau_p$ is the time constant in seconds. A **transfer function** relates a specified input and output for a linear time-invariant model at zero initial state. Multiplication combines cascaded blocks with compatible units.`,
      },
      {
        title: 'A step probes both gain and speed',
        text: String.raw`A force step of amplitude $F_0$ in N has Laplace transform $F_0/s$. Its output transform is $P(s)F_0/s$. With stable decay and $b>0$, the steady speed is $P(0)F_0=F_0/b$. For the 10 kg conveyor with drag 4 N·s/m and an 8 N step, keep $v_0=v(0^-)$ in $10(sV-v_0)+4V=8/s$. Invert with the table:

$$
V(s)=\frac{2}{s}-\frac{2}{s+0.4}+\frac{v_0}{s+0.4},\qquad
v(t)=2(1-e^{-0.4t})+v_0 e^{-0.4t}.
$$

Here $v$ and $v_0$ are in m/s and the coefficient 0.4 in the exponential is in s⁻¹. Starting from rest gives $v(0)=0$ and $v(2.5\,\mathrm{s})\approx1.26$ m/s. Starting at 1 m/s adds $1\times e^{-1}\approx0.37$ m/s at that time, giving 1.63 m/s. Both traces approach 2 m/s. Turning off the step leaves the free decay alone.`,
      },
      {
        title: 'Extend the conveyor loop to changing inputs',
        text: String.raw`Use $R(s)$, $Y(s)$ and $D_y(s)$ for the transforms of the speed reference, output and additive output disturbance. With zero initial state, the same unity negative-feedback equation becomes $Y=L(R-Y)+D_y$, where the **return ratio** $L(s)=P(s)C(s)$ describes one pass around the loop before subtraction and $C(s)$ is the controller transfer function. Solving for $Y$ gives

$$
Y=T R+S D_y,\qquad T=\frac{L}{1+L},\qquad S=\frac{1}{1+L}.
$$

The dimensionless factors $T$ and $S$ are complementary sensitivity and sensitivity. A disturbance added before the plant instead passes through $PS$. For a stable loop with finite steady gain, evaluating at $s=0$ recovers the conveyor's steady factors.`,
      },
    ],
    examples: [{ title: 'Read the force-to-speed gain', text: 'For mass 10 kg and drag 4 N·s/m, the time constant is 2.5 s. A force step of 8 N gives final speed 8 N × 0.25 (m/s)/N = 2 m/s under the linear drag model.' }],
    questions: [
      { prompt: 'A 5 kg conveyor with drag 5 N·s/m starts at 0.5 m/s under a 5 N force step. What is its speed after 1 s?', answer: 'The time constant is 1 s and the forced steady speed is 1 m/s. The transient gives 1 + (0.5 − 1)e⁻¹ ≈ 0.816 m/s after 1 s.' },
      { prompt: 'A 5 kg conveyor with drag 5 N·s/m starts at 0.5 m/s under a 5 N force step. What is its final speed?', answer: 'The initial contribution decays away. At steady state the 5 N force balances drag, giving 5 N / (5 N·s/m) = 1 m/s.' },
      { prompt: 'A conveyor\'s mass doubles from 10 kg to 20 kg while viscous drag stays at 4 N·s/m. What happens to the time constant?', answer: 'It doubles because it is mass divided by drag. The new value is 20 kg / (4 N·s/m) = 5 s.' },
      { prompt: 'A conveyor\'s mass doubles from 10 kg to 20 kg while viscous drag stays at 4 N·s/m. What happens to the steady speed gain from applied force?', answer: 'It stays at 0.25 (m/s)/N because steady force balances drag independently of mass.' },
      { prompt: 'The cart starts at 1 m/s with zero input force. What term must the transformed equation retain?', answer: String.raw`The derivative contributes $sV-v(0^-)$, so $(ms+b)V=m v(0^-)$. There is a decaying speed response from stored motion even at zero input.` },
    ],
    sources: [cite('feedback', '§§6.1–6.3, pp. 6-1–6-27 and §§9.1–9.2, pp. 9-1–9-12')],
  },
  {
    id: 'state-space',
    title: 'State space and local linearisation',
    summary: 'Separate what a system remembers, what it reports and what you control. Build an approximation near one operating point.',
    outcome: 'Write a two-state plant and explain how an operating point changes a local slope.',
    minutes: 17,
    intuition: 'A cart rolls past a position marker. The camera tells you where it is, while the unreported speed determines how far it will roll by the next frame.',
    prerequisites: ['dynamic-plant-models', 'laplace-and-transfer-functions'],
    lab: 'local-slope',
    labPrompt: 'Set the change in speed to 0.1 m/s and compare the predicted and real change in drag. Those are the 1.20 N and 1.23 N in the text. Then move the operating speed to 1 m/s and see how much gentler the straight line becomes.',
    labModelNote: 'The curve is drag = 3 × speed², for forward motion only.',
    conceptFigures: {
      'Keep state and measurement distinct': ['state-and-camera', 'euler-step'],
      'Linearise a smooth model near a point': 'drag-tangent',
    },
    concepts: [
      {
        title: 'Keep state and measurement distinct',
        text: String.raw`A state-space model carries internal variables even when the sensor reports only one component. A linear time-invariant model, whose rules are proportional and do not change with time, writes their evolution and output as

$$
\dot{\mathbf x}=A\mathbf x+B u,\qquad y=C_y\mathbf x+D u.
$$

The column $\mathbf x$ contains physically named state components and $u$ is an input. Matrix $A$ maps state into state derivatives, $B$ maps input into state derivatives, $C_y$ selects or combines states into output $y$, and $D$ gives **direct feedthrough**, the part of the output that follows the input at once.

For cart state $[p,v]^\mathsf T$ in m and m/s, $A=\bigl[\begin{smallmatrix}0&1\\0&-b/m\end{smallmatrix}\bigr]$ and $B=[0,1/m]^\mathsf T$ for force input in N. If a marker camera reports position, $C_y=[1,0]$ and $D=0$. Each matrix entry has the units needed to turn its column quantity into its row quantity.

Use $m=10$ kg, $b=4$ N·s/m, state $[3\,\mathrm m,2\,\mathrm{m/s}]^\mathsf T$ and force $u=4$ N. The first row gives $0(3)+1(2)+0(4)=2$ m/s. The second row gives $0(3)-0.4(2)+0.1(4)=-0.4$ m/s².

Advance the current state by these slopes over 0.1 s as a single Euler approximation: position becomes $3+0.1(2)=3.2$ m and speed $2+0.1(-0.4)=1.96$ m/s. At the updated state, the camera row is $1(3.2)+0(1.96)=3.2$ m. The speed still matters to the next update. Review [Matrices and coupled equations](#course/applied-engineering-mathematics/matrix-models) if you want to practise row-by-column multiplication.`,
      },
      {
        title: 'Distinguish an initial state from an input',
        text: String.raw`If $I$ is the identity matrix, then $P(s)=C_y(sI-A)^{-1}B+D$ for the specified output and zero initial state. The inverse maps input-induced state rates into transformed states. If the initial state is nonzero, transformation adds a separate term $C_y(sI-A)^{-1}\mathbf x(0^-)$. A measured output may hide a mode present in $A$.`,
      },
      {
        title: 'Linearise a smooth model near a point',
        text: String.raw`At 2 m/s, the drag model $3v^2$ gives 12 N. At 2.1 m/s it gives 13.23 N, so the finite drag increase is 1.23 N. The local slope is the limiting ratio of force change to speed change and here is 12 N·s/m. Using it to predict the same finite step gives 1.2 N. The 0.03 N difference comes from curvature.

For a nonlinear derivative $\dot{\mathbf x}=f(\mathbf x,u)$, take partial derivatives with respect to state and input at the operating point. A partial derivative is the slope when only one quantity changes. The tables of these slopes are called Jacobian matrices, and they give $A$ and $B$ for small changes. For forward-only quadratic drag $c_q v^2$, with $c_q$ in N/(m/s)², the local drag slope is $2c_q v_*$ in N·s/m at the nominal speed $v_*$. Large excursions require a new local model or nonlinear simulation.`,
      },
    ],
    examples: [{ title: 'Local drag grows with operating speed', text: 'For a drag coefficient of 3 N/(m/s)² and speed 2 m/s, the local slope is 12 N·s/m. A 0.1 m/s increase adds about 1.2 N of drag. The quadratic model gives 3 × (2.1² − 2.0²) N = 1.23 N.' }],
    questions: [
      { prompt: 'A position-only instrument is replaced by a direct velocity sensor. What changes in the two-state cart model?', answer: String.raw`Keep $A$ and $B$ for the same plant and force input. Set $C_y=[0,1]$ and retain $D=0$ for a direct measurement of the velocity state.` },
      { prompt: 'For quadratic drag with coefficient 3 N/(m/s)², what is the local force slope at 1 m/s?', answer: 'For positive speed, the slope is twice the coefficient times speed, so it is 2 × 3 N/(m/s)² × 1 m/s = 6 N·s/m.' },
      { prompt: 'Why is the local slope for quadratic drag bigger at 2 m/s than at 1 m/s?', answer: 'The derivative of the quadratic drag force is proportional to the operating speed, so the slope doubles.' },
    ],
    sources: [cite('feedback', '§3.2, pp. 3-11–3-22, §6.4, pp. 6-28–6-32 and §9.2, pp. 9-3–9-12')],
  },
];
