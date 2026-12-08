import { checkpoints } from './assessments.js';
import { energy, evaluation, si, water } from './sources.js';

export default [
  {
    id: 'what-crosses-the-boundary',
    title: 'What crosses the wetland boundary?',
    summary: 'Follow water into and out of a fictional wetland and decide what belongs in the model.',
    intro: true,
    illustration: true,
    minutes: 5,
    concepts: [
      { title: 'Choose what the question is about', text: 'After a night of rain, the boardwalk in Willow Bend Conservation Area is wet, and its outlet is still flowing the next morning. A manager wants to know whether the wetland can take more water before the boardwalk closes. Draw an imaginary boundary around the wetland. Rain falls inside it, a creek enters, and water leaves through the outlet. The boundary makes it clear where each observation belongs.' },
      { title: 'Distinguish an amount from a movement', text: 'Stored water is a stock, an amount present at one time. Water crossing the boundary is a flow. Its rate describes an amount per unit time. The height at a marker gives a clue about storage, while the rate at the outlet tells you how quickly the store can empty. The next lessons build a water ledger and link that ledger to measurements.' },
    ],
    questions: [],
    sources: [water, evaluation],
  },
  {
    id: 'rates-for-environmental-balances',
    title: 'From rates to amounts and back',
    summary: 'Refresh unit conversion, slope and accumulation before building environmental balances.',
    intro: true,
    minutes: 7,
    prerequisites: ['what-crosses-the-boundary'],
    concepts: [
      { title: 'A rate has a clock attached', text: String.raw`Multiply a constant discharge in cubic metres per second by elapsed seconds to get cubic metres. One hour is 3,600 s. If the rate changes, the area beneath the rate–time graph gives the accumulated amount. A flat segment makes a rectangle. Use separate rectangles for short intervals when the curve bends and only samples are available.` },
      { title: 'A slope points the other way', text: String.raw`The slope of storage against time is net flow. An average slope divides a finite change by elapsed time. The derivative \(dS/dt\) is the slope at an instant, with stock \(S\) in cubic metres and time \(t\) in seconds. An Euler step uses the rate at the start of an interval and adds that rate times the step duration to the current stock. Shortening steps can improve the approximation when the rate changes during the step.` },
      { title: 'Depth counts the same water in a different way', text: 'Rain depth is how deep the water would be if spread evenly over the horizontal area. The same millimetre of rain makes more total water over a larger area. One millimetre over one square kilometre is 0.001 m multiplied by 1,000,000 m², or 1,000 m³. A gauge records the depth locally. A basin budget requires a depth representative of the area.' },
    ],
    questions: [],
    sources: [si, water],
  },
  {
    id: 'conservation-and-equilibrium',
    knowledgeCheck: checkpoints.balance,
    title: 'Conservation, closure and equilibrium',
    summary: 'Use a signed ledger to close a water balance and decide whether storage will recover after a disturbance.',
    outcome: 'Calculate a stock change and explain how a model closes each unknown boundary flow.',
    minutes: 15,
    prerequisites: ['what-crosses-the-boundary', 'rates-for-environmental-balances'],
    intuition: 'The inlet and outlet are both moving water. Compare their accumulated amounts before concluding that water level is rising.',
    concepts: [
      { title: 'Keep one accounting boundary', text: String.raw`For a wetland with no change in water density, add all water entering and subtract all water leaving. For a period with average rates, \[\Delta S=(Q_\mathrm{in}-Q_\mathrm{out})\Delta t.\] Here \(\Delta S\) is storage change in m³, \(Q_\mathrm{in}\) and \(Q_\mathrm{out}\) are the total inflow and outflow in m³/s, and \(\Delta t\) is elapsed time in s. Water moving between two pools inside the boundary cancels when you total both pools. A residual is the measured stock change minus the change computed from recorded flows. It can indicate an omitted transfer or error in any measured term.` },
      { title: 'Give the unknown flow its own rule', text: 'A closure supplies a rule for something the water balance cannot tell you by itself. Knowing how much water is stored does not yet tell you how fast it leaves. An outlet rating, for instance, relates water level to discharge. Conditions at a model boundary can specify a flow or a level, and the initial condition gives storage at the beginning. A closure fitted to one range of levels needs testing before its use in a bigger storm.' },
      { title: 'Find what happens after a small change', text: 'Equilibrium means net change is zero even if water continues to flow. A stable equilibrium responds to a small disturbance with a tendency to return. With steady inflow and an outlet that passes more water as storage rises, extra storage increases outflow and drains away. This is balancing feedback, because the change in outflow opposes the change in storage. If an extra 100 m³ increases release by 20 m³/h with inflow held steady, the initial storage rate is −20 m³/h and a half-hour Euler step reduces the perturbation by about 10 m³. Shorten the step to account for the waning release as storage falls. A rule that instead decreased release above equilibrium would amplify the disturbance.' },
    ],
    examples: [{ title: 'An hour on Alder Creek', text: 'The measured inlet averages 0.30 m³/s and the only recorded outlet averages 0.22 m³/s. In 3,600 s, the predicted change is (0.30 − 0.22) m³/s × 3,600 s = 288 m³. A level-based estimate of 250 m³ leaves a residual of −38 m³. Check the level-to-volume survey and other transfers before assigning the residual to seepage.' }],
    questions: [{ prompt: 'Inflow and outflow each average 0.20 m³/s over an hour. What is the recorded net change in storage for that hour?', answer: 'It is zero. The time-integrated inflow equals the time-integrated outflow over that interval.' }, { prompt: 'Inflow and outflow averages agree over one hour. What further evidence would support stability of a storage equilibrium?', answer: 'Perturb the storage and check whether the resulting flow imbalance pushes it back toward equilibrium. For example, rising storage should make outflow rise relative to inflow in the modeled range.' }],
    takeaways: 'Use a common boundary and interval, keep signs visible, and check the flow rule separately from the ledger.',
    sources: [water, evaluation],
  },
  {
    id: 'observations-and-scales',
    title: 'Measurements, scale and coupling',
    summary: 'Match a model output to the place, time and quantity a sensor actually observes.',
    outcome: 'Explain a discrepancy by checking measurement uncertainty, support and component hand-offs.',
    minutes: 14,
    prerequisites: ['conservation-and-equilibrium'],
    concepts: [
      { title: 'Ask what a number represents', text: 'Measurement support is the place or time span a reading stands for, such as one gauge location or a whole satellite pixel. A tipping rain gauge samples at a point, while an image pixel covers an area. A brief burst can exceed a drainage limit even when the hourly average stays below it. Check both the observation support and the quantity, such as accumulated mm for rain versus mm/h for intensity.' },
      { title: 'Separate instrument error and missing variation', text: 'Bias is a systematic offset, while random error varies between readings. Representativeness is how well the sampled place or time describes the target. Calibrating a gauge can correct an offset at its location. A second gauge on a ridge can reveal a different storm pattern. Keep the resolution, the sensor uncertainty and the variation across the basin in separate columns.' },
      { title: 'Pass a quantity between models once', text: 'Coupling is an exchange between model components. A soil module that sends recharge to an aquifer removes that same volume from its soil ledger. An atmosphere model may supply daily rain, while a routing model needs hourly rates. Record how the daily amount was distributed and check that the hourly depths sum to it. If wetness then changes evaporation, the exchange can feed back in the other direction.' },
    ],
    examples: [{ title: 'Two rain totals at different supports', text: 'A town gauge records 31 ± 1 mm and a model predicts an average of 24 mm across the basin on the same day. Another gauge on the ridge records 19 ± 1 mm. The 7 mm town difference exceeds the town instrument’s stated uncertainty. The two gauges show spatial variation, so compare both readings with corresponding model locations or estimate a basin average before ranking model error.' }],
    questions: [{ prompt: 'A soil model sends 12 cubic metres to an aquifer over an hour. Its code also adds 12 cubic metres as an external aquifer inflow. How much fictitious water enters the combined model?', answer: 'Twelve cubic metres. The internal transfer should subtract 12 from soil and add 12 to the aquifer. The duplicate external inflow adds another 12 to the combined boundary.' }],
    sources: [evaluation, energy, water],
  },
];
