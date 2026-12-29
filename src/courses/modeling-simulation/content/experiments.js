import { downey, nasa, parkMiller, randomStreams, standardError } from './sources.js';

export const stochasticInputs = {
  id: 'stochastic-inputs',
  title: 'Design a simulation experiment',
  summary: 'Use repeatable random draws to model short and long service times at the depot.',
  outcome: 'Specify the input model, starting state, stopping rule and run-level metric for a stochastic experiment.',
  minutes: 12,
  markdown: true,
  prerequisites: ['intended-use', 'discrete-events'],
  conceptFigures: { 'Separate an option from an input assumption': 'option-or-assumption', 'Generate the inputs before comparing policies': 'draws-to-durations', 'Keep a run replayable and finite': 'seed-replay' },
  lab: 'draw-a-wave',
  labPrompt: 'The lab opens on wave 8, where a run of long jobs makes truck 8 wait 80 s with one bay. Choose two bays and check that the draws stay the same while the waits disappear. Then return to one bay and raise the chance of long service to 50%. Truck 8 now has a long job, so why does the longest wait stay at 80 s? Last, try 75% and see the longest wait reach 220 s.',
  labModelNote: 'The waves use seed 2026 and the baseline spacing of 60 s until you change it. Moving the chance of long service keeps every draw and only moves the dividing line.',
  intuition: 'A regular truck takes 40 s to process. A truck that needs extra sorting takes 100 s. Even with the same number of arrivals, a few long services in a row can create a much longer wait.',
  concepts: [
    {
      title: 'Separate an option from an input assumption',
      text: 'A **scenario** is a specified set of operating conditions. In the baseline scenario trucks arrive every 60 s, and the probability of a long service is 0.25 for each truck.\n\nThe number of staffed bays is the option you control. The service probability is an assumption about how frequently arrivals require extra sorting. We can vary that assumption without changing the meaning of the staffing options. The service rules, timings and probabilities here are **synthetic**, which means invented for teaching.',
    },
    {
      title: 'Generate the inputs before comparing policies',
      text: 'A **stochastic simulation** samples inputs according to probability rules. For each truck, use one **uniform draw**, a number modelled as equally likely to fall in equal-length subintervals of $(0,1)$.\n\nIf the draw is less than $p$, the dimensionless probability of long service, set its duration to 100 s. Otherwise use 40 s.\n\nThe baseline assumes that service classes vary independently from truck to truck. Shared loads or a slowdown affecting several vehicles in the same wave could violate that assumption. Generate service durations by vehicle identity so both options face exactly the same inputs.',
    },
    {
      title: 'Keep a run replayable and finite',
      text: 'A **pseudorandom number generator** uses a deterministic rule to produce numbers that approximate random draws. Its **seed** specifies its starting state. Record the seed, generator and draw order along with the model version and scenario.\n\nAn experimental run starts with free bays, admits eight trucks at fixed intervals and follows all eight through service completion. Score one **exceedance indicator** for the whole wave, 1 if its longest wait is strictly above 60 s and 0 otherwise.\n\nStarting empty describes this finite morning wave. For a continuously operating site, resetting to empty each wave could bias the comparison.',
      details: 'To reproduce the lab sequence in code, set a Park–Miller generator’s integer state to the base seed. For each draw, multiply the state by 16807 and keep the remainder after division by 2147483647 as the new state. Divide that state by 2147483647 for the uniform draw. The lab takes eight draws in scheduled arrival order for each wave pair, then continues the same sequence for the next pair.',
    },
  ],
  examples: [{
    title: 'Turn draws into an input schedule',
    text: 'At $p=0.25$, draws 0.12, 0.59 and 0.23 give durations of 100 s, 40 s and 100 s. For one bay and arrivals at 0 s, 60 s and 120 s, the start times are 0 s, 100 s and 140 s. Waits of 0 s, 40 s and 20 s give a maximum of 40 s and an indicator of 0 for this three-truck example.',
  }],
  questions: [
    { prompt: 'At p = 0.25, draws 0.01, 0.20 and 0.70 generate service for three trucks arriving 60 s apart at an empty one-bay depot. What is the exceedance indicator?', answer: 'Durations are 100 s, 100 s and 40 s. Starts are 0 s, 100 s and 200 s versus arrivals at 0 s, 60 s and 120 s, so waits are 0 s, 40 s and 80 s. Since 80 s exceeds 60 s, the indicator is 1.' },
    { prompt: 'Field records show long services often cluster on the same day. Name an input model change to test.', answer: 'Test a shared wave condition that changes the long-service probability for all trucks in that wave. Use observed arrival, start and finish times and load categories to check whether clustering persists under comparable conditions.' },
  ],
  knowledgeCheck: {
    id: 'input-experiment-check',
    title: 'Specify a fair experiment',
    questions: [{
      id: 'experimental-unit',
      prompt: 'Which unit should contribute one binary outcome when estimating how often a wave contains a delay over 60 s?',
      choices: ['One complete eight-truck wave', 'One individual service duration', 'One clock reading during the wave'],
      correct: 0,
      explanation: 'The outcome depends on the maximum wait across a full wave. Delays within it share the same queue history.',
    }],
  },
  takeaways: 'Declare the source of variation, initial state, run length, comparison policy, stopping rule and output definition before simulating.',
  sources: [downey('03', 'Iteration'), parkMiller, nasa('§§4.2.7 and 4.3.3, uncertainty characterisation', 30)],
};

export const replication = {
  id: 'replication-and-uncertainty',
  title: 'Repeat runs and compare options',
  summary: 'Repeat the experiment over new waves of trucks and see how much the estimated benefit could vary.',
  outcome: 'Estimate a difference in wave exceedance probabilities with a paired run design and report a standard error.',
  minutes: 13,
  markdown: true,
  prerequisites: ['stochastic-inputs'],
  intuition: 'Ask ten people how the bus was this morning and you learn more than by asking one person ten times. Each new wave of trucks is a new passenger to ask. Replaying the same wave only repeats an answer you already have.',
  conceptFigures: { 'Repeat the experimental unit': 'fresh-inputs', 'Pair the options on the same wave': 'paired-waves', 'Report variation in the estimate': 'spread-of-estimates' },
  lab: 'intake-experiment',
  labPrompt: 'Keep seed 2026 and the baseline conditions. Increase Replicated waves from 32 to 256 and compare the final difference and its standard error. Move the seed once and repeat the comparison.',
  labModelNote: 'One estimate compares paired wave outcomes. The running difference can move in either direction as more waves arrive. The standard error assumes approximately independent wave pairs.',
  concepts: [
    {
      title: 'Repeat the experimental unit',
      text: 'A **replication** is another complete run under the same rules with a fresh set of random inputs. Simulate each wave from the declared initial state. Estimate its scenario’s exceedance probability by counting waves with an exceedance and dividing by the number of waves.\n\nReplaying the same seed from the beginning reproduces the same input sequence and is useful for debugging. To estimate variation you need new draws.\n\nThe lab uses consecutive, non-reused blocks of eight draws from a teaching generator. In larger studies use a generator with documented streams or substreams and verify how they are assigned.',
    },
    {
      title: 'Pair the options on the same wave',
      text: 'With **common random numbers**, reuse the same random inputs across options within a replication. Both bay counts see the same sequence of truck durations. Across replications, use new draws.\n\nSubtract the paired indicators to estimate the reduction in the exceedance probability.\n\n$$D_j=I_{1,j}-I_{2,j},\\qquad \\bar D=\\frac{1}{n}\\sum_{j=1}^n D_j.$$\n\nHere $j$ indexes wave pairs, $I_{1,j}$ and $I_{2,j}$ are the 0-or-1 outcomes for one and two bays, $D_j$ is the dimensionless difference, $n$ counts pairs and $\\bar D$ is the sample mean difference.\n\nA positive difference favours the second bay for this metric. Pairing can reduce sampling noise when the outcomes move together because of shared inputs. Keep the same random draw assigned to the same truck in both options.',
    },
    {
      title: 'Report variation in the estimate',
      text: 'If you draw another batch of truck waves, the estimated benefit can change. **Monte Carlo sampling uncertainty** is that variation from using a limited number of simulated waves.\n\nFor approximately independent pairs with the same input model, estimate the **standard error**, the spread expected across repeated estimates, as\n\n$$\\mathrm{SE}(\\bar D)=s_D/\\sqrt{n}.$$\n\nHere $s_D$ is the sample standard deviation of the dimensionless differences, measured around their mean using divisor $n-1$. The standard error is also dimensionless. Multiply it by 100 to report percentage points.\n\nWith similar spread, four times as many runs roughly halves the standard error.\n\nA zero sample standard error when all outcomes agree does not establish that rare events are impossible. Numerical error and uncertainty in input assumptions require separate investigation.',
    },
  ],
  examples: [{
    title: 'Read a paired comparison',
    text: String.raw`Reuse each wave’s truck durations for both options. Mark each result 1 if any truck exceeds the wait limit and 0 otherwise.

| Wave | One-bay outcome | Two-bay outcome | Difference $D_j$ |
| --- | ---: | ---: | ---: |
| A | 1 | 0 | 1 |
| B | 1 | 1 | 0 |
| C | 1 | 0 | 1 |
| D | 0 | 0 | 0 |

The independent unit is one wave pair, so $n=4$ across eight simulator runs. The mean difference is $(1+0+1+0)/4=0.50$, a 50-percentage-point reduction. The deviations from 0.50 are +0.50, −0.50, +0.50 and −0.50. Each square is 0.25. Add the squares, divide by $n-1=3$ and take the square root to get $s_D=\sqrt{1/3}\approx0.577$. Dividing by $\sqrt{4}$ gives a standard error of 0.289, or 28.9 percentage points. Four pairs give a rough estimate of precision.

Optional refresher: [How estimates move from sample to sample](#course/probability-statistics-data-analysis/sampling-distributions).`,
  }],
  questions: [
    { prompt: 'In 100 paired waves the difference in exceedance indicators between one bay and two bays is 1 for 32 waves and 0 otherwise. What is the estimated reduction in exceedance probability?', answer: 'The paired mean is 32 / 100 = 0.32, a reduction of 32 percentage points. It is an absolute difference between two probabilities. A relative percent reduction would also use the one-bay probability as the denominator.' },
    { prompt: 'How many pairs should you target to reduce a roughly 6-point standard error to 3 points, starting from 100 pairs?', answer: 'Use about 400 pairs, since the standard error scales as 1 divided by the square root of the number of approximately independent pairs if the underlying spread stays similar.' },
    { prompt: 'Four paired simulations all give zero difference, even though both designs exceed the limit in two waves. What is the observed spread of the paired differences?', answer: 'All four differences are zero, so their observed spread is zero even though the wave outcomes varied.' },
    { prompt: 'Four independent paired simulations produce no observed improvement. Does that rule out improvement in the modelled population?', answer: 'No. More independent waves could reveal unequal outcomes across the designs.' },
  ],
  knowledgeCheck: {
    id: 'replication-check',
    title: 'Choose a replication strategy',
    questions: [{
      id: 'paired-streams',
      prompt: 'Which plan provides a repeatable paired comparison and new inputs across replications?',
      choices: ['Repeat the first wave’s durations for every pair', 'Give both options the same durations within a pair and use fresh draws for the next pair', 'Restart the generator at the same seed before generating each new pair'],
      correct: 1,
      explanation: 'Matching within pairs isolates staffing under the same conditions. New draws across pairs reveal variation across waves.',
    }],
  },
  takeaways: 'Count outcomes at the run level. Pair matching inputs for option differences and quantify the uncertainty that comes from a finite sample.',
  sources: [randomStreams, standardError, nasa('§§4.3.3–4.3.4, uncertainty in model use', 32)],
};

export const sensitivity = {
  id: 'sensitivity-and-robustness',
  title: 'Test assumptions that could change the decision',
  summary: 'Vary uncertain inputs individually and jointly, and see where the preferred option changes.',
  outcome: 'Use a controlled scenario sweep to identify sensitive inputs and report whether the decision is robust within the tested range.',
  minutes: 14,
  markdown: true,
  prerequisites: ['step-size', 'replication-and-uncertainty'],
  intuition: 'You plan a trip that works if the train is on time. Before you book, you ask what happens if it is ten minutes late, and what happens if it is late and it also rains. A decision based on a model deserves the same questions.',
  conceptFigures: { 'Ask what happens if the assumptions move': 'spacing-sweep', 'Test combinations as well as one change': 'interaction', 'Translate sensitivity into a decision': 'robust-range' },
  lab: 'intake-experiment',
  labOptions: { initialReplications: 256, scenarios: true },
  labPrompt: 'At seed 2026, record the one-bay risk with 60 s spacing and 25% long service. Try 45 s spacing, then try 50% long service at each spacing. Track where the 40% staffing rule changes the choice.',
  labModelNote: 'Keeping the seed and count fixed shares the same underlying uniform draws across scenarios. Changing the probability can recategorise the same truck. Treat each estimate as conditional on its scenario.',
  concepts: [
    {
      title: 'Ask what happens if the assumptions move',
      text: '**Sensitivity analysis** measures how an output responds when model assumptions or inputs change. Start with a baseline and choose alternate settings from operating records, engineering judgement or an explicit stress case. Here, arrivals every 45 s stress the baseline spacing of 60 s, and long-service probability of 0.50 stresses the baseline 0.25.\n\nIsolate input sensitivity by using the same algorithm, output measure and sampling plan. Step-size sensitivity instead changes a numerical setting while preserving the modelled system.',
    },
    {
      title: 'Test combinations as well as one change',
      text: 'Change one input at a time to see its effect relative to baseline. Then test key factors jointly.\n\nAn **interaction** occurs when the effect of changing one factor depends on the level of another. For example, higher long-service probability can matter differently when arrivals are tightly spaced, partly because an already high exceedance probability has less room to rise.\n\nA small grid of combinations can expose this dependency. Assess whether the differences are large relative to sampling noise before drawing conclusions. With common draws across scenarios, evaluate scenario differences on paired wave outcomes when quantifying their sampling error.',
    },
    {
      title: 'Translate sensitivity into a decision',
      text: 'A decision is **robust** over a range of conditions if the same option still works throughout that range. Apply the same decision rule to all scenarios and identify any reversal or close call.\n\nSeparate variation between generated waves from limited knowledge of their true input probabilities or correlations. Running more waves can improve precision for a fixed input model. Estimating a poorly known service probability requires additional evidence or an explicit uncertainty range.',
    },
  ],
  examples: [{
    title: 'Read a two-factor sweep',
    text: 'Using seed 2026 and 256 replications, the lab gives these one-bay exceedance estimates.\n\n| Arrival spacing | 25% long service | 50% long service |\n| --- | --- | --- |\n| 60 s | 32.8% | 78.5% |\n| 45 s | 56.3% | 94.9% |\n\nIncreasing long-service probability changes the estimate by 45.7 percentage points at 60 s and 38.7 points at 45 s, using the unrounded counts. Both changes are substantial for the staffing rule. The exact size of each effect depends on the sample. One bay passes the 40% rule at baseline and fails each tested stress scenario.',
  }],
  questions: [
    { prompt: 'Suppose the baseline estimate is 38% and a single stress scenario gives 42%. Each has a standard error of about 5 percentage points. Can you make a strong threshold claim from those estimates?', answer: 'The point estimates fall on opposite sides of 40%, but their margins are small relative to sampling error. Report the close call, replicate to improve precision and assess whether the stressed inputs are plausible. A paired analysis can clarify the precision of the scenario difference.' },
    { prompt: 'What evidence would help decide whether the 45 s arrival scenario matters for actual staffing?', answer: 'Collect arrival timestamps over representative morning waves. Examine whole-wave spacing patterns and the frequency of clustered arrivals under the intended operating conditions, rather than relying on one average spacing.' },
  ],
  knowledgeCheck: {
    id: 'sensitivity-check',
    title: 'Interpret sensitivity and robustness',
    questions: [{
      id: 'joint-cases',
      prompt: 'Each isolated stress passes a decision rule. What should you test before claiming the option passes for both stresses together?',
      choices: ['The most favourable isolated result at a new seed', 'An average of the isolated scenario outcomes', 'A scenario with both conditions changed jointly'],
      correct: 2,
      explanation: 'A combined scenario tests interaction and accumulation directly. Separate stress runs cannot establish the joint result.',
    }],
  },
  takeaways: 'Use explicit ranges and jointly plausible cases. Report which assumptions can change the outcome or the decision.',
  sources: [downey('04', 'Sweeping Parameters'), nasa('§§4.3.3–4.3.6, uncertainty, sensitivity and results assessment', 32)],
};
