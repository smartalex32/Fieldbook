import { downey, euler, nasa, scheduling } from './sources.js';

export const intendedUse = {
  id: 'intended-use',
  title: 'Start with the decision',
  summary: 'Decide what question the simulation must answer and what would count as an acceptable result.',
  outcome: 'Write an intended-use statement with an option, a performance measure, a range of conditions and a decision rule.',
  minutes: 10,
  markdown: true,
  intuition: 'A municipal recycling depot can staff one intake bay or open a second during the morning arrival wave. A manager asks whether the added staffing is worth it. Before building an animated depot, decide what evidence would change the staffing choice.',
  figureAfter: 'Set the decision boundary',
  conceptFigures: { 'A model is a purposeful simplification': 'purposeful-simplification', 'Match the output to the consequence': 'longest-wait' },
  concepts: [
    {
      title: 'A model is a purposeful simplification',
      text: 'A **model** represents selected parts of a system. A **simulation** runs the rules of that representation to see how it behaves under stated conditions. A depot simulation can represent when trucks arrive and how long each intake takes, then track how long vehicles wait.\n\nLeaving out truck colours is an **abstraction**, a deliberate simplification that keeps the features relevant to the question. Leaving out a shared weighbridge could change which staffing option appears better.',
    },
    {
      title: 'Set the decision boundary',
      text: 'The **intended use** states the decision the result will inform and the conditions where it applies. Identify who decides, which options they can choose, what outcome they care about and what would count as acceptable.\n\nThe **system boundary** states which processes and interfaces the model represents. For an intake staffing study, start the clock when a truck joins the intake queue and end its wait at the start of service. A truck already delayed on a public road raises a different modelling question.',
    },
    {
      title: 'Match the output to the consequence',
      text: 'If the manager cares whether **any** vehicle in the arrival wave waits more than 60 s, first take the maximum wait in each wave. An average of vehicle waits answers a different question and can hide one long delay.\n\nA decision rule specifies how the measure will affect the choice. This is an invented teaching case. Its manager prefers the smaller staffing option that meets the delay rule across the planned scenarios.',
    },
  ],
  examples: [{
    title: 'Write a bounded use',
    text: 'Use a simulation to compare one and two staffed intake bays for eight-vehicle morning arrival waves at an initially empty depot. In each planned demand scenario, estimate the fraction of waves in which at least one intake wait exceeds 60 s. Prefer the smaller staffing option if the estimated fraction is at most 40% in every scenario. Times on the public road and staffing costs other than bay count are outside this exercise’s boundary.',
  }],
  questions: [
    { prompt: 'Waits in one wave are 0 s, 15 s and 75 s. Is the wave over the 60 s limit?', answer: 'Yes. The maximum is 75 s, which exceeds 60 s. The mean is (0 + 15 + 75) s / 3 = 30 s, which measures average delay across vehicles.' },
    { prompt: 'The manager now wants to size parking outside the depot. Name one feature to add to the model boundary.', answer: 'Represent the space each waiting vehicle occupies and where an overflow queue forms. Two queues with the same count can occupy different lengths if their vehicle sizes differ.' },
  ],
  knowledgeCheck: {
    id: 'intended-use-check',
    title: 'Choose the output for a decision',
    questions: [{
      id: 'shift-metric',
      prompt: 'Which output answers how often a wave contains a wait over 60 s?',
      choices: ['Mean wait across all vehicles', 'Fraction of waves with maximum wait over 60 s', 'Fraction of vehicles with intake duration over 60 s'],
      correct: 1,
      explanation: 'Mark each wave using its maximum wait and divide the marked waves by the number simulated.',
    }],
  },
  takeaways: 'Document the user, options, operating conditions, metric and rule before choosing model detail.',
  sources: [downey('01', 'Modeling'), nasa('§§3.2 and 4.3.1, intended and proposed use', 13)],
};

export const conceptualModels = {
  id: 'conceptual-models',
  title: 'From a system to a model',
  summary: 'Describe what the model remembers, what crosses its boundary and which rules update it.',
  outcome: 'Specify a depot model using state, initial conditions, inputs, parameters, update rules and outputs.',
  minutes: 12,
  markdown: true,
  prerequisites: ['intended-use'],
  intuition: 'Two lines can each have three trucks waiting. If in one case a bay frees in 5 s and in the other it frees in 50 s, the queues will evolve differently even with identical arrivals.',
  figureAfter: 'Distinguish state from inputs',
  conceptFigures: { 'Describe the rules before writing code': 'depot-rules', 'Retain enough detail for the output': 'count-or-times' },
  lab: 'same-count',
  labPrompt: 'Set the clock to 0 s. Both depots have three trucks in line, so a count cannot tell them apart. Move the clock to 60 s and compare the lines. Then set Bay B to come free at 5 s as well and check that the two depots stay the same.',
  concepts: [
    {
      title: 'Describe the rules before writing code',
      text: 'A **conceptual model** is a description of what is represented and how it behaves. A depot sketch might show arrivals entering a common queue, with trucks taken in arrival order by any free bay. Each bay handles one truck at a time, and work already in progress continues to completion.\n\nRecord assumptions such as identical bays and a single line. Turn each rule into a question you can answer by hand, such as which truck would be served if a bay freed while two trucks waited.',
    },
    {
      title: 'Distinguish state from inputs',
      text: 'The **state** is the information the model must remember to apply its rules as time advances. Here it includes who is waiting, in what order, when they arrived and when each busy bay will become free.\n\n**Initial conditions** set state at the start. A wave may start with an empty queue and all bays free at 0 s, or with a backlog and one bay busy until 50 s.\n\nAn **input** is supplied from outside the model boundary, such as a schedule of future truck arrivals. A **parameter** is a setting used by the rules and fixed within a run in this course, such as the number of staffed bays.',
    },
    {
      title: 'Retain enough detail for the output',
      text: 'An **output measure** is a result you calculate from the simulation to help make a choice. A count of vehicles in line tells you how many are waiting at one moment. To calculate each vehicle’s wait you also need its time of arrival and when it starts service.\n\nYou can update the running average or longest wait as the model runs. Keep each truck’s times if someone needs to check your results. List each input with its unit and say whether you measured it, assumed it or chose it for a particular case.',
    },
  ],
  examples: [{
    title: 'Read a snapshot at 30 s',
    text: 'One truck waits and another is in the bay until 80 s. The next arrival is scheduled for 45 s. The waiting truck’s arrival and the bay’s release time belong to state. The future arrival time belongs to the supplied schedule. If the waiting truck arrived at 30 s and receives service as soon as the bay releases, its wait will be 80 s − 30 s = 50 s.',
  }],
  questions: [
    { prompt: 'Two trucks arrive at 20 s and 25 s while one bay is occupied until 70 s. Which item should state retain if service is first-come-first-served?', answer: 'Retain the ordered truck identities and their arrival times, plus the bay’s release time. The order decides who starts at 70 s and the arrival time gives that truck’s wait, 70 s − 20 s = 50 s.' },
    { prompt: 'How would you represent a second bay that opens only halfway through the wave?', answer: 'Specify a timed staffing change as an input, keep the current availability of the second bay in state, and define how opening it triggers service. Describe the change separately from an option where two bays are staffed throughout.' },
  ],
  knowledgeCheck: {
    id: 'conceptual-model-check',
    title: 'Identify state and inputs',
    questions: [{
      id: 'snapshot',
      prompt: 'The remaining input schedule and prior wait totals are available. Which state snapshot supports resuming the first-come-first-served run?',
      choices: ['The arrival schedule and total vehicle count', 'The previous maximum wait and bay count', 'The clock, ordered waiting arrivals and bay release times'],
      correct: 2,
      explanation: 'The clock and release times determine when a bay becomes free. Queue order and arrival timestamps determine who starts and how long they waited.',
    }],
  },
  takeaways: 'Specify the boundary, state, initial conditions, external inputs and rules before translating them into a simulation.',
  sources: [downey('02', 'Bike Share System'), nasa('§4.2.1, conceptual model and development', 24)],
};

export const discreteEvents = {
  id: 'discrete-events',
  title: 'Jump to the next event',
  summary: 'Follow when trucks arrive and leave a bay, then use those times to calculate waits.',
  outcome: 'Trace a finite first-come-first-served queue and explain how the model handles equal timestamps.',
  minutes: 12,
  markdown: true,
  prerequisites: ['conceptual-models'],
  intuition: 'A diary lists appointments and skips the empty hours between them. A queue simulation can treat time the same way. If nothing happens between 30 s and 80 s, the program has nothing to work out for those 50 s.',
  conceptFigures: { 'Advance the clock when something changes': 'event-jumps', 'Make the tie rule explicit': 'tie-rule', 'Read a wait from two timestamps': 'read-a-wait' },
  lab: 'intake-trace',
  labPrompt: 'The lab opens at 80 s with one bay, where vehicle 1 leaves, vehicle 3 arrives and vehicle 2 starts. Step through the events to the end. Then choose two bays and compare the waits of vehicles 2 and 3 and the longest wait.',
  labModelNote: 'Every truck is counted even if its service ends after the last arrival. Exactly simultaneous arrivals are processed in schedule order.',
  concepts: [
    {
      title: 'Advance the clock when something changes',
      text: 'An **event** is a timestamped occurrence that can change model state. In a **discrete-event simulation** the model clock jumps to the next event. At 30 s a truck arrives and joins the line. If the next arrival or completion is at 80 s, the model can jump straight there.\n\nA general simulator uses an **event calendar**, an ordered collection of future events. Process the earliest timestamp, update state, schedule any resulting event and continue until the stopping condition is met.',
    },
    {
      title: 'Make the tie rule explicit',
      text: 'Several events can share a timestamp. This model releases completed service at that time, then allocates bays to waiting trucks by arrival order. When arrivals share a timestamp, schedule order breaks the tie. When more than one bay is free, choose the one available for longest, using bay number for ties.\n\nWith unlimited waiting room and identical bays, the lab can compute the same schedule directly by tracking each bay’s next free time. Other queues may let trucks give up and leave, limit the waiting room or let urgent loads go first. They may need extra events and different tie rules.',
    },
    {
      title: 'Read a wait from two timestamps',
      text: 'A truck waits from arrival until service starts. Its service duration then determines the next release. $$w_i=b_i-a_i$$ Here $i$ is the vehicle’s position in the arrival schedule and $w_i$, $b_i$ and $a_i$ are its wait, start time and arrival time, all in seconds.\n\nLet $d_i$ be service duration in seconds. The assigned bay next frees at $b_i+d_i$. The wave’s longest wait $W$ is the maximum of the individual waits, in seconds.',
    },
  ],
  examples: [{
    title: 'Follow the one-bay trace',
    text: 'Start empty. Four trucks arrive at 0, 30, 80 and 125 s with service durations of 80, 45, 40 and 30 s. Release vehicle 1 at 80 s and start vehicle 2, which has been waiting since 30 s. Vehicle 3 arrives at 80 s and starts when vehicle 2 finishes at 125 s. Vehicle 4 starts at 165 s. The waits are 0, 50, 45 and 40 s, so $W=50$ s. The last completion is at 195 s.',
  }],
  questions: [
    { prompt: 'With the same four trucks and two initially free bays, compute the wait of vehicle 3.', answer: 'Vehicle 1 finishes at 80 s in bay 1 and vehicle 2 finishes at 30 s + 45 s = 75 s in bay 2. Vehicle 3 arrives at 80 s and takes bay 2 because it became free first. The wait is 80 s − 80 s = 0 s.' },
    { prompt: 'A different single-bay queue has no waiting room. A departure and an arrival have the same timestamp. Why is the handler order important?', answer: 'An arrival processed while the bay is still occupied would have nowhere to wait. Processing the departure first frees the bay and admits the arrival. Specify the ordering because it affects acceptance.' },
  ],
  knowledgeCheck: {
    id: 'event-trace-check',
    title: 'Interpret an event trace',
    questions: [{
      id: 'release',
      prompt: 'One bay is busy until 80 s. The next two trucks arrive at 60 s and 80 s in that order. The first needs 30 s of service. When does the second start?',
      choices: ['80 s', '90 s', '110 s'],
      correct: 2,
      explanation: 'The earlier arrival starts when the bay frees at 80 s and occupies it until 110 s.',
    }],
  },
  takeaways: 'Advance to the next event and document equal-time ordering. Waiting time ends when service starts.',
  sources: [scheduling, { label: 'Allen B. Downey, Modeling and Simulation in Python, One Queue or Two', url: 'https://allendowney.github.io/ModSimPy/queue.html' }],
};

export const continuousTime = {
  id: 'continuous-time',
  title: 'Keep track of a changing quantity',
  summary: 'Use a volume balance to describe how a buffer tank changes between observations.',
  outcome: 'Predict the direction and amount of volume change from a stated inflow and outflow rule.',
  minutes: 12,
  markdown: true,
  prerequisites: ['conceptual-models', 'discrete-events'],
  intuition: 'A depot’s washwater buffer tank drains even between sensor readings. The model needs a rule for how fast the water leaves at each moment.',
  figureAfter: 'Know what the ideal tank should do',
  conceptFigures: { 'Balance flow across a boundary': 'water-balance', 'Let the rate depend on the state': 'rate-follows-level' },
  lab: 'tank-balance',
  labPrompt: 'Start with no inflow and move Time from 0 s to 200 s. Watch the jet weaken as the level falls. Then set Inflow to 0.50 m³/s and find the level where the tank settles.',
  labModelNote: 'The lab uses the exact solution of the same balance with a steady inflow. The settling level is the volume at which outflow equals inflow, which is the inflow divided by k.',
  concepts: [
    {
      title: 'Balance flow across a boundary',
      text: 'A **continuous-time model** describes how a quantity changes at any instant, even between readings. This tank’s state is stored volume. With no leaks or other flows, its volume increases by inflow and decreases by outflow.\n\n$$\\frac{dV}{dt}=Q_{\\mathrm{in}}-Q_{\\mathrm{out}}$$\n\nHere $V$ is volume in cubic metres (m³), $t$ is time in seconds and $Q_{\\mathrm{in}}$ and $Q_{\\mathrm{out}}$ are flow rates in m³/s. The derivative $dV/dt$ means the instantaneous rate of volume change, also in m³/s.\n\nAt constant net flow, multiply that rate by elapsed time to find the volume change.',
    },
    {
      title: 'Let the rate depend on the state',
      text: 'Assume that a simplified outlet has an outflow proportional to stored volume. Write $Q_{\\mathrm{out}}=kV$, where $k$ is a fixed positive coefficient in inverse seconds (s⁻¹). With inflow shut off, the rate is $dV/dt=-kV$. This is an **ordinary differential equation**, a rule for how the state changes with one independent variable, time.\n\nThe units work because s⁻¹ times m³ gives m³/s. At $V=100$ m³ and $k=0.01$ s⁻¹ the outflow is 1 m³/s. At half that volume the outflow is 0.5 m³/s.',
    },
    {
      title: 'Know what the ideal tank should do',
      text: 'With initial volume $V_0$ in m³, no inflow and constant $k$, the exact solution is $$V(t)=V_0e^{-kt}.$$\n\nThe exponential $e^{-kt}$ returns a dimensionless multiplier. At $t=0$ it equals 1. At each further interval of $1/k$ seconds the volume shrinks by the same factor $e^{-1}$, about 0.368.\n\nThe curve stays positive when $V_0$ is positive and approaches zero. This proportional law is an invented benchmark with a deliberately simple outlet. Its value is that we know the exact answer, so we can check a computer’s estimate against it.',
    },
  ],
  examples: [{
    title: 'Check the reference curve before stepping',
    text: String.raw`With $V_0=100$ m³ and $k=0.01$ s⁻¹, the reference curve starts at 100 m³. Its initial tangent drops 50 m³ in 50 s, so its starting slope is −1 m³/s, as the balance predicts. The tangent represents the starting rate held fixed. Read the curve itself at equal 50 s intervals:

| Elapsed time (s) | Reference volume (m³) | Local slope $-kV$ (m³/s) |
| ---: | ---: | ---: |
| 0 | 100.00 | −1.000 |
| 50 | 60.65 | −0.607 |
| 100 | 36.79 | −0.368 |
| 150 | 22.31 | −0.223 |
| 200 | 13.53 | −0.135 |

At 50 s the exponent is −(0.01 s⁻¹)(50 s) = −0.5, so the curve gives $100e^{-0.5}$ m³. Holding the initial rate throughout would give 50 m³ at 50 s and an empty tank at 100 s. The slowing outflow keeps the reference curve above that line. In [Check the effect of the time step](#course/modeling-simulation/step-size) you will estimate the curve by recalculating the slope from the current volume at every step.

Optional refresher: [First-order balances](#course/applied-engineering-mathematics/first-order-balances).`,
  }],
  questions: [
    { prompt: 'For 30 s the inflow is 0.30 m³/s and the outflow is 0.10 m³/s. How much does the stored volume change?', answer: 'The constant net rate is 0.30 − 0.10 = 0.20 m³/s. Over 30 s the volume increases by (0.20 m³/s)(30 s) = 6.0 m³.' },
    { prompt: 'With no inflow and k = 0.01 s⁻¹, what is the ratio of outflow at 80 m³ to outflow at 20 m³?', answer: 'Outflow is proportional to volume, so 0.80 m³/s divided by 0.20 m³/s gives a factor of four.' },
    { prompt: 'With no inflow, how does the magnitude of the tank\'s decay slope change as volume falls?', answer: 'Outflow and slope magnitude both fall in proportion to volume. The volume keeps declining while the curve flattens.' },
    { prompt: 'A tank starts at 80 m³ with k = 0.01 s⁻¹ and no inflow. If you hold the starting slope for 50 s, do you overestimate or underestimate the volume remaining?', answer: 'You calculate 80 m³ − (0.80 m³/s)(50 s) = 40 m³. As volume falls, the rate of loss drops below 0.80 m³/s, so the held slope removes too much water and underestimates the volume remaining.' },
  ],
  knowledgeCheck: {
    id: 'tank-balance-check',
    title: 'Read the tank balance',
    questions: [{
      id: 'rate-sign',
      prompt: 'The tank contains 40 m³, k = 0.01 s⁻¹ and inflow is 0.25 m³/s. What is its instantaneous rate of volume change?',
      choices: ['−0.15 m³/s', '+0.15 m³/s', '+0.65 m³/s'],
      correct: 0,
      explanation: 'Outflow is (0.01 s⁻¹)(40 m³) = 0.40 m³/s, so the net rate is 0.25 − 0.40 = −0.15 m³/s.',
    }],
  },
  takeaways: 'Write the inflow minus outflow balance and state the conditions that determine each flow. A time-dependent input such as a valve schedule can change the rate rule at a known time.',
  sources: [downey('15', 'Cooling Coffee'), downey('16', 'Adding Milk')],
};

export const stepSize = {
  id: 'step-size',
  title: 'Check the effect of the time step',
  summary: 'Use forward Euler to approximate the tank trajectory and test step size against exact decay.',
  outcome: 'Compare endpoint errors at a fixed time and select a tested step size for a stated tolerance.',
  minutes: 15,
  markdown: true,
  prerequisites: ['continuous-time'],
  intuition: 'Imagine walking through fog and checking your direction only once a minute. The longer you walk between checks, the further you stray from a curving path. A computer that follows a draining tank in steps has the same problem.',
  conceptFigures: { 'Use the current rate for a short step': 'first-euler-step', 'Compare at the same time': 'halving-the-step', 'Distinguish numerical stability and physical plausibility': 'step-factor' },
  lab: 'tank-step-size',
  labPrompt: 'Compare 4 steps with 8, 16 and 32 steps. Check the endpoint error at 200 s each time. Then try 1 step and explain the negative volume.',
  labModelNote: 'Every step-size choice solves the same ideal equation over 200 s. Endpoint agreement checks numerical performance for the benchmark. The physical outlet law needs its own evidence.',
  concepts: [
    {
      title: 'Use the current rate for a short step',
      text: '**Forward Euler** estimates the next value by acting as though the current rate stays constant during one short step. Each time the clock advances, calculate the rate again. For a draining tank with no inflow, add the rate $-kV_m$ multiplied by the step length.\n\n$$V_{m+1}=V_m+h(-kV_m)=(1-kh)V_m.$$\n\nHere $m$ counts steps from zero, $V_m$ and $V_{m+1}$ are numerical volumes in m³, $k$ is in s⁻¹ and step length $h$ is in seconds. For $N$ equal steps over a comparison horizon $T$ in seconds, $h=T/N$.\n\nThe first step at $h=50$ s gives $100$ m³ − (50 s)(1 m³/s) = 50 m³. As the exact outflow falls during the step, reusing the initial outflow throughout removes too much water.',
    },
    {
      title: 'Compare at the same time',
      text: 'At $T=200$ s the exact volume is about 13.534 m³. For four 50 s steps, the multiplier is 0.5 and the estimate is $100\\cdot0.5^4=6.25$ m³. Compare the numerical and exact volumes at the same time.\n\n$$E_T=|V_N-V(T)|$$\n\nHere $E_T$ is endpoint absolute error in m³. Halving $h$ to 25 s gives about 10.011 m³, with error 3.522 m³ versus 7.284 m³ at 50 s.\n\nOnce steps are small enough, halving the step roughly halves the error for a smooth problem over a fixed interval. This is called **first-order** behaviour, because the error shrinks in proportion to the first power of $h$.',
    },
    {
      title: 'Distinguish numerical stability and physical plausibility',
      text: 'For this decay equation, each step multiplies the volume by $1-kh$, a dimensionless factor.\n\nPositive decay requires $0<kh<1$ here. At $kh=1$, the method drops directly to zero. Between 1 and 2, it alternates signs even as the magnitude shrinks. At 2 the magnitude stays constant, and above 2 it grows. A method is **numerically stable** at a given step when its values do not grow without limit in a case like this.\n\nA shrinking calculation can still produce physically impossible negative volumes. Use the comparison to investigate the numerical setting before changing the physical assumptions.',
    },
  ],
  examples: [{
    title: 'Choose a tested step for a 2 m³ tolerance',
    text: 'At 8 steps the error is 3.522 m³. At 16 steps the 12.5 s step gives about 11.807 m³, for error 1.727 m³. Among the two runs only the 16-step result meets a 2 m³ endpoint tolerance. A decision based on threshold-crossing time would need a separate error check on that time.',
  }],
  questions: [
    { prompt: 'A tank starts at 100 m³ and drains at a rate proportional to volume with k = 0.01 s⁻¹. What endpoint does one 200 s explicit Euler step produce?', answer: 'The one-step multiplier is 1 − (0.01 s⁻¹)(200 s) = −1, giving −100 m³.' },
    { prompt: 'Why can a 200 s Euler step for a tank with k = 0.01 s⁻¹ produce a negative volume?', answer: 'Euler holds the initial outflow fixed over the full step. The time step is twice the decay time, so it subtracts more than the initial volume. Exact exponential decay stays positive.' },
    { prompt: 'If the endpoint must be within 1 m³, do 16 or 32 steps meet the tolerance?', answer: 'At 16 steps the endpoint error is about 1.727 m³. At 32 steps, $h=6.25$ s and $100(1-0.0625)^{32}\\approx12.679$ m³. The difference from 13.534 m³ is about 0.855 m³, so 32 steps meet the 1 m³ rule.' },
  ],
  knowledgeCheck: {
    id: 'step-size-check',
    title: 'Evaluate a numerical result',
    questions: [{
      id: 'common-time',
      prompt: 'What comparison directly measures endpoint discretisation error for the ideal tank?',
      choices: ['Exact volume versus Euler volume at the same time', 'One Euler step at each of two different step sizes', 'The first measured tank reading versus the initial input'],
      correct: 0,
      explanation: 'At a common time, the exact equation solution and numerical solution isolate the error introduced by the time step for this benchmark.',
    }],
  },
  takeaways: 'Hold the model and comparison time fixed during refinement. Check the output that matters for the decision and look for implausible trajectories.',
  sources: [euler, downey('27', 'Under the Hood')],
};
