import { hiddenMotion } from './introductions.js';
import { cite } from './sources.js';

export const stateDesignLessons = [
  hiddenMotion,
  {
    id: 'reachability-and-observability',
    title: 'Controllability and observability',
    summary: 'Check whether actuator inputs can move each state and measurements can reveal each state.',
    outcome: 'Use two-state rank tests to distinguish reachability and observability.',
    minutes: 15,
    prerequisites: ['seeing-and-changing-the-state', 'state-space', 'poles-zeros-and-stability'],
    intuition: 'Before you design a controller, ask two plain questions. Can the motor affect everything that matters? Can the sensors, given time, tell you everything that matters?',
    conceptFigures: {
      'Can the input move every state?': 'reach-plane',
      'Can the outputs reveal every state?': 'which-sensor',
      'A direction can be visible in theory and hard to measure': 'weak-signal',
    },
    concepts: [
      {
        title: 'Can the input move every state?',
        text: String.raw`For an $n$-state continuous linear time-invariant model, **reachability** means a suitable input can bring the zero state to any final state in finite time. In this setting it is equivalent to controllability, the ability to move any initial state to the origin. The test is full row rank $n$ of

$$
\mathcal C=[B\ AB\ \cdots\ A^{n-1}B].
$$

Here $A$ maps state to its derivative, $B$ maps input to state rate and $\mathcal C$ stacks the effects of input and repeated propagation. **Rank** counts how many columns point in independent directions. The ideal test assumes arbitrary inputs. Force bounds can restrict how far the plant moves in a given time.`,
      },
      {
        title: 'Can the outputs reveal every state?',
        text: String.raw`**Observability** asks whether output history and known inputs uniquely determine the initial state. The test is full column rank $n$ of

$$
\mathcal O=\begin{bmatrix}C_y\\C_yA\\\vdots\\C_yA^{n-1}\end{bmatrix}.
$$

The matrix $C_y$ maps state components into measured output. A position reading can reveal an otherwise unmeasured speed over time because position evolves with speed. A velocity reading of a moving cart does not reveal its initial position offset by itself.`,
      },
      {
        title: 'A direction can be visible in theory and hard to measure',
        text: 'An exactly nonzero sensitivity may still produce changes too small to distinguish from noise. Put the states on comparable scales before you judge numbers that show how close the test is to failing.\n\nWhen full rank fails, a weaker question may be enough. A model is **stabilisable** if every mode that does not fade by itself can be controlled. It is **detectable** if every such mode can be observed. Stable hidden modes can decay without direct correction.',
      },
    ],
    examples: [{ title: 'One actuator moves two cart states', text: String.raw`Choose $[p,v]^\mathsf T$ in metres and m/s for $\dot p=v,\ \dot v=u$ with acceleration command in m/s². Then $B=[0,1]^\mathsf T$ and $AB=[1,0]^\mathsf T$ in compatible units. The columns are independent. With position output, $C_y=[1,0]$ and $C_yA=[0,1]$ are independent too. The actuator controls both states and position history observes both.` }],
    questions: [
      { prompt: 'Switch the double-integrator cart from a position measurement to a velocity measurement. What observability rank results?', answer: String.raw`Here $C_y=[0,1]$ and $C_yA=[0,0]$, so the rank is 1. The initial position offset produces no change in measured velocity.` },
      { prompt: 'Two scalar modes are decoupled. Only the stable first mode accepts inputs, and the unactuated second mode grows. Is the system stabilisable?', answer: 'No. The growing mode lies outside the controllable subspace, so changing feedback through the first mode cannot make it decay.' },
    ],
    sources: [cite('feedback', '§7.1, pp. 7-1–7-8 and §8.1, pp. 8-1–8-5')],
  },
  {
    id: 'state-feedback',
    title: 'State feedback and observers',
    summary: 'Place poles by using plant state, and recover unmeasured components from output history.',
    outcome: 'Compute state feedback gains for a double integrator and explain observer correction.',
    minutes: 15,
    prerequisites: ['reachability-and-observability'],
    intuition: 'Imagine a cart held in place by a spring and a damper. The spring pulls it back and the damper stops it bouncing. A motor and two gains can behave in the same way, with no real spring at all.',
    lab: 'place-poles',
    labPrompt: 'Play the carriage home with poles at −1 and −2, the values in the worked example. Then move both poles to −3. How much sooner does it arrive, and what happens to the first command?',
    labModelNote: 'The command sets the carriage’s acceleration directly, and there is no friction. The controller knows position and speed exactly, and the motor has no limit.',
    conceptFigures: {
      'Apply gains to deviations from an operating point': 'virtual-spring',
      'Estimate the quantities the sensor leaves out': ['observer-loop', 'observer-catches-up'],
      'Combine the observer and controller': 'wrong-input',
    },
    concepts: [
      {
        title: 'Apply gains to deviations from an operating point',
        text: String.raw`For a linear model around a feasible steady point, let $\mathbf x$ and $u$ denote state and input deviations. Applying $u=-K_f\mathbf x$ gives $\dot{\mathbf x}=(A-BK_f)\mathbf x$. The row $K_f$ maps state components into command units. A reachable model allows placement of the closed-loop eigenvalues by state feedback. For a nonzero reference, add the feasible equilibrium input or trajectory feedforward before applying the correction.`,
      },
      {
        title: 'Estimate the quantities the sensor leaves out',
        text: String.raw`An **observer** predicts state using the same applied input as the plant and corrects the prediction with measurement residual. With no direct feedthrough,

$$
\dot{\hat{\mathbf x}}=A\hat{\mathbf x}+Bu+L_o(y-C_y\hat{\mathbf x}).
$$

The estimate $\hat{\mathbf x}$ has state units, $y-C_y\hat{\mathbf x}$ has output units and observer gain $L_o$ maps the residual into state-rate units.

Under the exact linear model, the estimation error obeys $\dot{\mathbf e}_x=(A-L_oC_y)\mathbf e_x$ for $\mathbf e_x=\mathbf x-\hat{\mathbf x}$.`,
      },
      {
        title: 'Combine the observer and controller',
        text: 'Use the estimated state in the feedback law when all states are unavailable. In the ideal linear time-invariant model with matched applied input, the combined eigenvalues comprise the state feedback and observer eigenvalues. This **separation** lets you design the two sets of gains one at a time.\n\nA very fast observer may amplify noise. Saturation, unmodelled delays and wrong input telemetry can cause errors that pole placement does not predict.',
      },
    ],
    examples: [{ title: 'Regulate a small carriage position error', text: String.raw`For $\dot p=v,\ \dot v=u$ and $u=-k_p p-k_v v$, the bottom of the closed-loop fraction is $s^2+k_v s+k_p$. Desired poles −1 and −2 s⁻¹ give $s^2+(3\,\mathrm{s^{-1}})s+2\,\mathrm{s^{-2}}$, so $k_v=3$ s⁻¹ and $k_p=2$ s⁻². With position error 0.1 m and velocity zero, command −0.2 m/s².` }],
    questions: [
      { prompt: 'For the same double integrator, what feedback gains place both poles at −3 s⁻¹?', answer: 'Expand (s + 3 s⁻¹)². The velocity gain is 6 s⁻¹ and the position gain is 9 s⁻².' },
      { prompt: 'The observer receives a requested acceleration of 2 m/s², but the actuator telemetry reports 1 m/s² after clipping. Which input should prediction use?', answer: 'Use the applied 1 m/s², with the matching timestamp. The plant is evolving under the applied command, so predicting with 2 m/s² invents additional motion.' },
    ],
    sources: [cite('feedback', '§§7.2–7.3, pp. 7-9–7-29 and §§8.2–8.3, pp. 8-6–8-16')],
  },
  {
    id: 'linear-quadratic-regulation',
    title: 'Optimal control and linear quadratic regulation',
    summary: 'Use a cost based on squared errors and commands to weigh better tracking against more motor effort.',
    outcome: 'Interpret the cost weights and solve a scalar continuous-time regulation example.',
    minutes: 15,
    prerequisites: ['state-feedback'],
    intuition: 'A conveyor runs slightly fast. A stronger braking command shrinks the speed error sooner, but the motor works harder. Price both outcomes before choosing a controller.',
    lab: 'effort-price',
    labPrompt: 'Raise the gain from 1 until the total cost stops falling. Then set the price of effort to 4 and look for the new lowest point. Last, set the gain to 4, then lower the command limit to 2. Compare the solid command with the dashed one, and see what the limit does to the cost.',
    labModelNote: 'The error changes at the rate of the command: a command of −1 removes 1 unit of error each second. The run starts with an error of 1, and the price of error stays at 4.',
    conceptFigures: {
      'Compare two actions on one speed error': 'two-actions',
      'Say what to minimise and which actions are allowed': 'cost-areas',
      'Interpret weights through implementation': 'price-or-limit',
    },
    concepts: [
      {
        title: 'Compare two actions on one speed error',
        text: String.raw`In a one-step toy model, the normalised conveyor speed error starts at 1 and changes by the normalised command $u$. Compare coasting ($u=0$) with braking ($u=-0.5$). Price final error squared plus $r$ times command squared.

Coasting costs $1^2=1$. Braking with $r=1$ costs $0.5^2+0.5^2=0.5$ and wins this comparison. With $r=4$, braking costs $0.5^2+4(0.5^2)=1.25$ and coasting wins. A hard command bound of $|u|\le0.4$ rules out the same braking action at either weight.

This comparison prices a single step. LQR prices error and effort over the whole planned response.`,
      },
      {
        title: 'Say what to minimise and which actions are allowed',
        text: String.raw`Optimal control selects a policy or input history that minimises a stated cost subject to a model and any constraints. The continuous infinite-horizon **linear quadratic regulator (LQR)** considers a linear plant and quadratic cost

$$
J=\int_0^\infty(\mathbf x^\mathsf T Q\mathbf x+u^\mathsf T R u)\,dt.
$$

Here $\mathbf x$ and $u$ are state and command deviations, and time $t$ is in s. The state weight $Q$ sets the price of each error and may be zero for a state you do not care about. The effort weight $R$ sets the price of the command and must be greater than zero. In matrix language, $Q$ is positive semidefinite and $R$ is positive definite. State and input can first be normalised by engineering tolerances or command scales.`,
      },
      {
        title: 'Read a feedback gain from the cost model',
        text: String.raw`For this unconstrained problem, standard sufficient conditions are stabilisability of $(A,B)$ and detectability of $(A,C_Q)$ with $Q=C_Q^\mathsf T C_Q$. In plain words, every mode that does not fade by itself must be controllable and must add to the cost.

The best gain then comes from one matrix equation, the **Riccati equation**. Its stabilising solution $S_c$ satisfies $A^\mathsf T S_c+S_c A-S_c B R^{-1} B^\mathsf T S_c+Q=0$. The gain $K_f=R^{-1} B^\mathsf T S_c$ maps state into command, and $u=-K_f\mathbf x$. The matrix $S_c$ gives the quadratic cost-to-go $\mathbf x^\mathsf T S_c\mathbf x$.

This **cost-to-go** is the total price still to be paid from the present state onwards.`,
      },
      {
        title: 'Interpret weights through implementation',
        text: 'A larger weight on a scaled state usually makes correcting that direction more important relative to effort. A larger effort penalty can slow the response. A hard actuator limit is a constraint, while an effort penalty allows large commands at a price. Simulate the resulting controller with saturation and uncertainty before drawing conclusions about the real plant.',
      },
    ],
    examples: [{ title: 'Price effort on a normalised speed integrator', text: String.raw`Use $\dot x=(1\,\mathrm{s^{-1}})u$ for dimensionless $x,u$. Price $4x^2+u^2$ per second in arbitrary cost units. With $A=0$, the scalar Riccati equation in compatible units is $-S_c^2+4=0$. The stabilising root is $S_c=2$ cost units and $K_f=2$. For $x=0.3$, choose $u=-0.6$. The nominal closed-loop pole is −2 s⁻¹.` }],
    questions: [
      { prompt: 'In the one-step conveyor model, which has lower cost at initial error 0.6 and effort weight 2, coasting or u = −0.25?', answer: 'Coasting costs 0.6² = 0.36. Braking leaves error 0.35 and costs 0.35² + 2(0.25²) = 0.2475, so braking is cheaper among these choices.' },
      { prompt: 'Does a hard command magnitude limit of 0.2 allow the conveyor to use u = −0.25?', answer: 'No. The command magnitude 0.25 exceeds the hard bound regardless of its objective value.' },
      { prompt: 'In the scalar unit-rate integrator, quadruple the effort weight from 1 to 4 and keep the state weight at 4. What gain results?', answer: 'The scalar gain is the square root of the state-to-effort weight ratio, √(4/4) = 1. The nominal pole moves from −2 s⁻¹ to −1 s⁻¹.' },
      { prompt: 'At state 0.8 the gain-2 regulator requests −1.6, but the actuator is limited to magnitude 1. What policy is physically applied?', answer: 'The applied command is −1 after clipping. The original optimum assumed an unconstrained command, so the clipped policy need not be optimal for the constrained system.' },
    ],
    sources: [cite('lqr', 'Continuous-Time LQR and local linearisation')],
  },
  {
    id: 'model-predictive-control',
    title: 'Model predictive control and constraints',
    summary: 'Plan a few steps ahead, take the first action and make a fresh plan after the next measurement.',
    outcome: 'Apply the first action of the minimum-cost feasible sequence in a small receding-horizon problem.',
    minutes: 14,
    prerequisites: ['linear-quadratic-regulation', 'sampled-control'],
    intuition: 'A chess player thinks a few moves ahead, plays one move and then looks at the board again. Predictive control does the same with a machine, and it only considers moves that the machine is allowed to make.',
    lab: 'receding-horizon',
    labPrompt: 'Make the first move and look at the new plan before you make the second. The belt slips by 25%, so the feeder falls short and the plan has to change. How many moves does it take to arrive? Then set the goal to 2.4 m and see what a two-move plan can and cannot reach.',
    labModelNote: 'The only cost is the distance from the goal at the end of the plan. Speeds come from a list in steps of 0.2 m/s, and each move lasts 1 s. If two plans cost the same, the lab takes the one that moves sooner.',
    conceptFigures: {
      'Predict states under candidate actions': 'candidate-fan',
      'Apply one action and solve again': 'replan',
      'Check feasibility and deadlines': 'empty-set',
    },
    concepts: [
      {
        title: 'Predict states under candidate actions',
        text: 'At a sample, start from the current estimate and predict a sequence of states under candidate input commands. **Model predictive control (MPC)** minimises a horizon cost that can include tracking, effort, command change and a terminal term. State and input constraints can model operating limits explicitly. The **horizon** is how far ahead the controller plans. A limit that lies beyond the horizon comes as a surprise.',
      },
      {
        title: 'Apply one action and solve again',
        text: 'Apply the first command from the selected sequence. New measurements and disturbances change the starting state, so solve again at the next tick. This receding-horizon update is feedback.\n\nWith a linear model, a squared cost and straight-line limits, the search is a **quadratic programme**, a type of problem that computers solve quickly and reliably. A nonlinear model can describe the motion better, but it takes longer to solve and is harder to prove correct.',
      },
      {
        title: 'Check feasibility and deadlines',
        text: 'Constraints and a terminal cost alone do not guarantee stability or future feasibility. One remedy is to make each plan end in a set of states from which a simple backup controller is known to be safe.\n\nMonitor solver status, maximum solve time and constraint margin. Decide explicitly what command to apply when the optimisation is infeasible, the estimate is stale, or the solver misses the deadline.',
      },
    ],
    examples: [{ title: 'Select a bounded move for a feeder', text: 'A feeder starts at 0 m and needs to reach 1.2 m in two 1 s steps. At each step candidate speeds are 0, 0.6 and 1.2 m/s, with a hard cap of 0.6 m/s. The state adds held speed times 1 s. Use terminal squared error as the sole cost. The only feasible zero-cost sequence is (0.6, 0.6) m/s; apply 0.6 m/s and solve again from the measured position.' }],
    questions: [
      { prompt: 'A two-step plan is (0.6, 0.6) m/s. After the first move, a fresh estimate puts the feeder at 0.8 m. What should the controller do?', answer: 'Re-solve from 0.8 m with the current limits and horizon. The previously planned second command was conditional on the old predicted state.' },
      { prompt: 'A hard feeder constraint requires 2.0 m of travel within two 1 s steps at no more than 0.6 m/s. Why does increasing the terminal error penalty fail to solve the problem?', answer: 'The reachable distance is at most 2 × 0.6 m = 1.2 m. A weight changes the ranking of feasible sequences. The hard terminal requirement leaves the feasible set empty.' },
    ],
    sources: [cite('mpc', 'Model-Predictive Control and optimisation formulations')],
  },
];
