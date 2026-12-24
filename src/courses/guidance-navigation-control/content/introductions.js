import { cite } from './sources.js';

export const motionLoop = {
  id: 'three-questions-about-motion',
  title: 'Three questions about a moving machine',
  summary: 'Distinguish the motion a machine is asked to make, the motion it senses and the action it takes.',
  outcome: 'Explain the different jobs of guidance, navigation and control.',
  minutes: 4, intro: true, questions: [],
  intuition: 'When you walk to a shop you know where you want to be, you notice where you are, and you decide which way to step. A machine that moves by itself needs answers to the same three questions, again and again.',
  conceptFigures: {
    'Where should it go?': 'lift-profile',
    'Where is it, and how fast is it moving?': 'lift-reading',
    'What action should it take now?': 'lift-loop',
  },
  concepts: [
    { title: 'Where should it go?', text: 'A lift has a requested floor. As it approaches that floor, it needs to slow down. Guidance describes the intended motion along the way. The requested height or speed at a particular moment is a reference. The reference can change even while the destination stays the same.' },
    { title: 'Where is it, and how fast is it moving?', text: 'Physical motion and knowledge of that motion are different things. A sensor produces a reading, such as the rotation of a wheel connected to the lift. Navigation uses available readings and knowledge of how the lift moves to estimate its present height and speed. There can be uncertainty in both.' },
    { title: 'What action should it take now?', text: 'Control compares the intended motion with what is known about actual motion and sends a command. An actuator is the part that turns a command into physical action, such as a motor turning a shaft. The resulting motion affects later readings. This return of information is called feedback.' },
  ],
  sources: [cite('feedback', 'ch. 1, feedback principles'), cite('spacecraft', '§5.1, introduction')],
};

export const describingFeedback = {
  id: 'inside-a-feedback-loop',
  title: 'What travels around a feedback loop?',
  summary: 'Trace a desired value, a measured value and a command through a loop.',
  outcome: 'Explain how an earlier action can affect the next command.',
  minutes: 3, intro: true, prerequisites: ['dynamic-plant-models'], questions: [],
  intuition: 'You turn a shower tap, wait, feel the water and turn it again. The water takes a moment to change, so a correction made too early can overshoot. Every control loop has the same circle of acting, waiting and checking.',
  conceptFigures: {
    'A signal is a quantity that carries information': 'two-traces',
    'A command works through something physical': 'heater-lag',
    'The return path changes the next decision': 'return-and-forward',
  },
  concepts: [
    { title: 'A signal is a quantity that carries information', text: 'In a temperature controller one signal says how warm a room should be. Another says how warm a sensor finds it. Drawing each as a line against time gives two histories that can be compared. Their difference at the same instant is the error, with its sign set by the order of subtraction.' },
    { title: 'A command works through something physical', text: 'The heater and room take time to warm. In control language the part responding to a command is the plant. The controller is the rule that turns available information into the next command. Keeping these roles separate explains how a heater can still be warming a room after its power has been reduced.' },
    { title: 'The return path changes the next decision', text: 'As the measured temperature moves towards the reference, a controller can reduce heat. That is negative feedback when the response opposes the original error. A second source of information, such as a known change in outside temperature, can prompt a command in anticipation. That route is called feedforward.' },
  ],
  sources: [cite('feedback', 'chs. 1–2, feedback and feedforward')],
};

export const modelLanguages = {
  id: 'two-ways-to-describe-a-plant',
  title: 'Two ways to describe a plant',
  summary: 'See what a model keeps when it describes input and output or follows internal state.',
  outcome: 'Distinguish an input–output relationship from a state model before reading their equations.',
  minutes: 4, intro: true, prerequisites: ['feedback-and-feedforward'], questions: [],
  intuition: 'A photo of a ball in the air shows where it is but not whether it is rising or falling. To predict the next moment you need something the photo leaves out.',
  conceptFigures: {
    'Two carts at the same mark': 'same-mark',
    'State carries the memory forward': 'state-memory',
    'An input and an output give another view': 'sum-of-inputs',
  },
  concepts: [
    { title: 'Two carts at the same mark', text: 'One cart rests on a floor mark. A second cart rolls across it. Their position readings match for an instant. The same motor command can then give different positions a moment later because the initial speeds differ. Information carried from the past matters in predicting the response.' },
    { title: 'State carries the memory forward', text: 'A state is a collection of quantities sufficient, with the future inputs and the model, to predict what happens next. Position and velocity can do this for a simple cart. Velocity includes both speed and direction, so carts moving in opposite directions have different velocities. A differential equation specifies how rapidly a state changes. Following those rates from the starting state produces a history of the motion.' },
    { title: 'An input and an output give another view', text: 'For a linear model whose rules stay constant, the effect of two inputs together is the sum of their separate effects. Starting from zero state, a transfer function describes the relationship between an input history and an output history in a transformed representation. The Laplace transform turns differentiation in time into algebra with a new variable. This makes it possible to combine models without solving for every history first.' },
  ],
  sources: [cite('feedback', 'chs. 3, 5 and 9, state models and transfer functions')],
};

export const readingResponse = {
  id: 'what-a-response-looks-like',
  title: 'What does a response look like?',
  summary: 'Read a time trace and distinguish settling, oscillation and growth.',
  outcome: 'Describe a disturbance and its aftermath using the motion visible on a graph.',
  minutes: 3, intro: true, prerequisites: ['laplace-and-transfer-functions'], questions: [],
  figureAfter: 'Settling can involve repeated crossings',
  intuition: 'Let go of a weight hanging on a spring and it bobs up and down before it stops. A graph of its height against time tells that whole story, once you know how to read it.',
  conceptFigures: {
    'The horizontal axis is a clock': 'axis-clock',
    'A repeating input reveals a different property': 'sine-in-out',
  },
  concepts: [
    { title: 'The horizontal axis is a clock', text: 'A response is the way a system’s output changes after an input or a disturbance. A time trace shows earlier values to the left and later values to the right. Height on the page means the value of the quantity being plotted. A level trace of position means rest. A level trace of speed can mean steady motion.' },
    { title: 'Settling can involve repeated crossings', text: 'After a push, a suspended mass may swing through its resting position, reverse and swing through again. If friction removes energy, successive peaks get smaller. This repeated motion is oscillation. The shrinking extent of the swings shows damping. A system can settle gradually from one side as well.' },
    { title: 'A repeating input reveals a different property', text: 'With a back-and-forth input, the output may eventually repeat at the same frequency but with a different swing size and a delay in the cycle. Gain compares the two sizes. Phase describes where the output lies in the cycle relative to the input. Both can change as the input is made faster.' },
  ],
  sources: [cite('feedback', 'chs. 5–6 and 10, response in time and frequency')],
};

export const correction = {
  id: 'how-a-controller-builds-a-correction',
  title: 'How a controller builds a correction',
  summary: 'Connect present error, accumulated error and the direction of change to physical actuator limits.',
  outcome: 'Identify three pieces of an error history that a controller can use.',
  minutes: 3, intro: true, prerequisites: ['first-and-second-order'], questions: [],
  intuition: 'Someone filling a bath to a line can look at how far the water still has to go, how long it has been wrong, and how fast it is rising. A controller can use the same three pieces of information.',
  conceptFigures: {
    'An error has a size and a history': 'same-error',
    'Duration and trend tell different stories': 'area-and-slope',
    'A digital command has a time and a limit': 'hold-and-clip',
  },
  concepts: [
    { title: 'An error has a size and a history', text: 'At one instant the temperature can be one degree below its requested value. A controller that reacts in proportion to this difference gives the same correction every time it sees that error. A small persistent error can therefore coexist with a steady correction.' },
    { title: 'Duration and trend tell different stories', text: 'Adding error over time gives its integral. A small error held for a long time can build a substantial correction. The slope of the error trace is its derivative. It distinguishes an error that is growing rapidly from one of the same size that is already shrinking. Proportional, integral and derivative actions give PID control its name.' },
    { title: 'A digital command has a time and a limit', text: 'A digital controller reads and updates at distinct instants called sample times. Its command may be held between updates. The actuator can supply only a finite range of effort. At the upper limit, increasing a requested command no longer increases the delivered effort. This condition is called saturation.' },
  ],
  sources: [cite('feedback', 'chs. 3 and 11, sampling and PID control')],
};

export const hiddenMotion = {
  id: 'seeing-and-changing-the-state',
  title: 'Which parts of the state can we see or change?',
  summary: 'Separate what actuators can influence from what a history of sensor readings can reveal.',
  outcome: 'Distinguish reachability, observability and the choice of a feedback objective.',
  minutes: 3, intro: true, prerequisites: ['state-space'], questions: [],
  intuition: 'A driver cannot set a car’s position directly. They press a pedal, the speed changes, and the position follows. In the same way, a passenger counting signposts can work out a speed they cannot read.',
  conceptFigures: {
    'One actuator can affect several quantities': 'force-chain',
    'A sensor history can reveal a hidden quantity': 'speed-from-positions',
    'A design also needs a preference': 'quick-or-gentle',
  },
  concepts: [
    { title: 'One actuator can affect several quantities', text: 'A cart motor directly changes wheel effort. The resulting acceleration changes speed, and speed changes position over time. Reachability asks which states a sequence of allowed inputs can reach from the starting state. For the simple linear tests in this unit the inputs are mathematically unrestricted.' },
    { title: 'A sensor history can reveal a hidden quantity', text: 'A position sensor on the cart does not directly report speed. A series of position readings, together with their times and a model, gives evidence about speed. Observability asks whether different initial states can be distinguished by their output histories under known input.' },
    { title: 'A design also needs a preference', text: 'Even when a model can be steered and its state inferred, many commands might achieve the same destination. Quick responses may use more effort. A design can assign a numerical cost to departures from the desired state and to command effort. A design with constraints can also rule out motions or commands beyond declared limits.' },
  ],
  sources: [cite('feedback', 'chs. 7–8, state and output feedback'), cite('lqr', 'continuous-time LQR')],
};

export const motionEvidence = {
  id: 'where-a-position-estimate-comes-from',
  title: 'Where does a position estimate come from?',
  summary: 'Contrast evidence of movement since a previous position with a new observation of place.',
  outcome: 'Explain how navigation can continue between observations and why its uncertainty can grow.',
  minutes: 3, intro: true, prerequisites: ['rigid-body-kinematics'], questions: [],
  intuition: 'Walk through a dark corridor counting your steps and you have a fair idea of where you are. Touch a door you know and you are certain again. Navigation mixes both kinds of knowledge.',
  conceptFigures: {
    'Some sensors describe a change': 'wheel-turns',
    'Other observations tie motion to a place': 'floor-mark',
    'The estimate continues through gaps': 'gap-growth',
  },
  concepts: [
    { title: 'Some sensors describe a change', text: 'A wheel encoder records how much a wheel turns. With an assumed wheel size and rolling contact, this gives an estimate of travel since the previous reading. Starting from a known place and summing the changes is called dead reckoning. A sequence of changes alone leaves the starting place undetermined.' },
    { title: 'Other observations tie motion to a place', text: 'Passing a surveyed floor mark can establish the cart’s position at a particular time. Such a position observation is called a fix. Satellite navigation uses timed radio signals from satellites of known position to provide a different kind of fix. Each observation has a time, a reference frame and some uncertainty.' },
    { title: 'The estimate continues through gaps', text: 'An estimator predicts motion between fixes using a model and the changes it can measure. A small persistent error in distance per wheel turn can accumulate through a gap. A new fix lets the estimator compare predicted and observed position and revise what it knows.' },
  ],
  sources: [cite('robotics', '§13.4, odometry'), cite('positioning', 'position and clock offset')],
};

export const timedMotion = {
  id: 'a-path-and-a-schedule',
  title: 'A path and a schedule',
  summary: 'Distinguish staying on a route from arriving at each place at its assigned time.',
  outcome: 'Explain why arriving late can be a tracking error on a perfectly followed path.',
  minutes: 3, intro: true, prerequisites: ['navigation-fusion'], questions: [],
  intuition: 'A bus can follow its route perfectly and still be ten minutes late. Staying on the road and keeping to the timetable are two different jobs.',
  conceptFigures: {
    'A line on the floor gives a path': 'same-path',
    'A timetable turns the path into a trajectory': 'late-on-path',
    'A wheel command closes the loop': 'wheel-loop',
  },
  concepts: [
    { title: 'A line on the floor gives a path', text: 'A path specifies a succession of places. The same curve can be walked slowly or quickly. Path following keeps motion close to the intended curve as the vehicle advances. The size and side of a sideways departure from the path help describe how the actual route differs.' },
    { title: 'A timetable turns the path into a trajectory', text: 'A trajectory specifies where a body should be at each time and can specify its speed. Two carts can trace exactly the same curve while only one keeps to its timetable. A tracking error compares actual or estimated motion with the intended motion at a common time.' },
    { title: 'A wheel command closes the loop', text: 'A vehicle receives an estimate of its present motion, a route or timed reference, and limits on what the wheels can do. Turning and changing speed alter the next estimate. The whole record of commands, references and estimates makes the behaviour of this coupled system visible.' },
  ],
  sources: [cite('robotics', '§§9.1 and 13.3, paths, trajectories and wheeled motion'), cite('pursuit', '§2, path tracking')],
};
