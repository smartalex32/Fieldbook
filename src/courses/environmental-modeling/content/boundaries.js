import { checkpoints } from './assessments.js';
import { energy, evaluation, si, water } from './sources.js';

export default [
  {
    id: 'what-crosses-the-boundary',
    title: 'What crosses the wetland boundary?',
    summary: 'Follow water into and out of a fictional wetland and decide what belongs in the model.',
    intro: true,
    minutes: 5,
    figureAfter: 'Choose what the question is about',
    intuition: 'A bath has an amount of water in it, a tap that adds water and a drain that removes it. A wetland works the same way. If you know what comes in and what goes out, you can work out whether the level will rise.',
    conceptFigures: {
      'Distinguish an amount from a movement': 'stock-and-flow',
    },
    concepts: [
      { title: 'Choose what the question is about', text: 'After a night of rain, the boardwalk in Willow Bend Conservation Area is wet, and the outlet is still flowing the next morning. A manager wants to know whether the wetland can take more water before the boardwalk has to close.\n\nDraw an imaginary **boundary** around the wetland. Rain falls inside it, a creek enters, and water leaves through the outlet and by evaporation. The boundary shows where each observation belongs.' },
      { title: 'Distinguish an amount from a movement', text: 'Stored water is a **stock**, an amount that is present at one time. Water that crosses the boundary is a **flow**. A flow has a rate, which is an amount per unit of time.\n\nThe height at a marker is a clue to the storage. The rate at the outlet tells you how quickly the store can empty. The next lessons build a water ledger and connect it to measurements.' },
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
    intuition: 'A car’s speed tells you how fast the distance grows, and the speed multiplied by the time gives the distance. Environmental rates work in the same way. A flow tells you how fast water is added, and the flow multiplied by the time gives the amount.',
    conceptFigures: {
      'A rate has a clock attached': 'area-under-rate',
      'A slope points the other way': 'slope-and-euler',
      'Depth counts the same water in a different way': 'one-millimetre',
    },
    concepts: [
      { title: 'A rate has a clock attached', text: String.raw`Multiply a constant discharge in cubic metres per second by elapsed seconds to get cubic metres. One hour is 3,600 s. If the rate changes, the area beneath the rate–time graph gives the accumulated amount. A flat segment makes a rectangle. Use separate rectangles for short intervals when the curve bends and only samples are available.` },
      { title: 'A slope points the other way', text: String.raw`The slope of storage against time is net flow. An average slope divides a finite change by elapsed time. The derivative $dS/dt$ is the slope at an instant, with stock $S$ in cubic metres and time $t$ in seconds. An Euler step uses the rate at the start of an interval and adds that rate times the step duration to the current stock. Shortening steps can improve the approximation when the rate changes during the step.` },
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
    lab: 'wetland-store',
    labPrompt: 'Play the day with the normal outlet and see the store return to 500 m³. Start it below 500 m³ as well. Then choose the outlet that releases less when full, and start just above and just below the balance.',
    labModelNote: 'The wetland holds 1,200 m³ at most, and extra water then spills over the top. When it is empty, only the arriving water can leave.',
    intuition: 'Leave a tap running into a sink with the plug out. The level rises until the drain carries away as much as the tap brings in, and there it stays. Push the level up or down and it returns. The same balance sets the level in a wetland.',
    conceptFigures: {
      'Keep one accounting boundary': ['hour-ledger', 'two-pools'],
      'Give the unknown flow its own rule': 'outlet-rating',
      'Find what happens after a small change': 'bowl-and-hill',
    },
    concepts: [
      { title: 'Keep one accounting boundary', text: String.raw`For a wetland with no change in water density, add all the water that enters and subtract all the water that leaves. For a period with average rates, $$\Delta S=(Q_\mathrm{in}-Q_\mathrm{out})\Delta t.$$ Here $\Delta S$ is the storage change in m³, $Q_\mathrm{in}$ and $Q_\mathrm{out}$ are the total inflow and outflow in m³/s, and $\Delta t$ is the elapsed time in s.

Water that moves between two pools inside the boundary cancels when you total both pools.

A **residual** is the measured stock change minus the change worked out from the recorded flows. It can mean that a transfer was missed or that one of the measurements is wrong.` },
      { title: 'Give the unknown flow its own rule', text: 'The balance has a gap in it. It says how storage changes if you know the outflow, but it does not tell you what the outflow is. A **closure** is the extra rule that fills the gap.\n\nAn **outlet rating** is one example. It relates the water level to the discharge. The conditions at the edge of a model can also set a flow or a level, and the **initial condition** gives the storage at the start.\n\nA rule that was fitted to low water levels needs a new test before you use it for a bigger storm.' },
      { title: 'Find what happens after a small change', text: 'At **equilibrium** the net change is zero, even though water still flows. The equilibrium is **stable** if storage tends to return after a small disturbance.\n\nTake a steady inflow and an outlet that passes more water as storage rises. Extra storage makes the outflow larger, so the extra water drains away. This is **balancing feedback**, because the change in outflow works against the change in storage.\n\nSuppose an extra 100 m³ raises the release by 20 m³/h while the inflow stays the same. Storage then starts to fall at 20 m³/h. A half-hour step at that rate, called an Euler step, removes about 10 m³ of the extra water. The release weakens as storage falls, so a shorter step is more accurate.\n\nA rule that released less water above equilibrium would make the disturbance grow.' },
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
    intuition: 'One thermometer in a shady garden is accurate for the garden and may be wrong for the whole town. A good reading still needs a note that says where, when and how it was taken.',
    conceptFigures: {
      'Ask what a number represents': ['gauge-and-pixel', 'burst-and-mean'],
      'Separate instrument error and missing variation': ['bias-and-scatter', 'town-and-ridge'],
      'Pass a quantity between models once': 'hand-over-once',
    },
    concepts: [
      { title: 'Ask what a number represents', text: 'The **support** of a measurement is the place or the span of time that it stands for. A rain gauge stands for one spot. A satellite pixel stands for a whole square of ground.\n\nA short burst can be too much for a drain even when the hourly average is not. Check the support of the reading, and check the quantity too. Millimetres measure how much rain fell. Millimetres per hour measure how hard it fell.' },
      { title: 'Separate instrument error and missing variation', text: '**Bias** is an error that always goes the same way. **Random error** changes from reading to reading. **Representativeness** is how well the sampled place or time describes the one that you care about.\n\nCalibration can remove the bias of a gauge at its own location. Only a second gauge, for example on the ridge, can show that the storm was different there. Keep three things apart in your notes: the smallest step that the sensor can show, the uncertainty of the sensor, and the variation across the basin.' },
      { title: 'Pass a quantity between models once', text: '**Coupling** is an exchange between two model components. When a soil model sends water down to an aquifer, it must take the same volume out of its own ledger.\n\nTime steps can differ as well. An atmosphere model may supply daily rain while a routing model needs hourly rates. Write down how the daily amount was spread over the hours, and check that the hours add up to the day. If wet soil then changes the evaporation, the exchange also acts in the other direction.' },
    ],
    examples: [{ title: 'Two rain totals at different supports', text: 'A town gauge records 31 ± 1 mm and a model predicts an average of 24 mm across the basin on the same day. Another gauge on the ridge records 19 ± 1 mm. The 7 mm town difference exceeds the town instrument’s stated uncertainty. The two gauges show spatial variation, so compare both readings with corresponding model locations or estimate a basin average before ranking model error.' }],
    questions: [{ prompt: 'A soil model sends 12 cubic metres to an aquifer over an hour. Its code also adds 12 cubic metres as an external aquifer inflow. How much fictitious water enters the combined model?', answer: 'Twelve cubic metres. The internal transfer should subtract 12 from soil and add 12 to the aquifer. The duplicate external inflow adds another 12 to the combined boundary.' }],
    sources: [evaluation, energy, water],
  },
];
