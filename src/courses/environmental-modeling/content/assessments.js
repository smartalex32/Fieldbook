function question(id, lessonId, prompt, choices, correct, explanation) {
  return { id, lessonId, prompt, choices, correct, explanation };
}

export const checkpoints = {
  balance: {
    id: 'stock-transfer-check', title: 'Check the boundary of a water balance',
    questions: [
      question('internal', 'conservation-and-equilibrium', 'A combined wetland and pond model moves 30 m³ from the wetland to the pond. No water crosses the combined boundary. How does combined storage change?', ['It rises by 30 m³', 'It stays fixed', 'It falls by 30 m³'], 1, 'The transfer is an outflow for the wetland and an inflow for the pond. Those equal terms cancel at the combined boundary.'),
    ],
  },
  energy: {
    id: 'energy-feedback-check', title: 'Check the sign of restoring feedback',
    questions: [
      question('equilibrium', 'air-pressure-and-energy', 'The one-box model adds 3 W/m² of forcing. Restoring feedback removes 1.5 W/m² for each kelvin of warming. What is the equilibrium warming?', ['0.5 K', '2 K', '4.5 K'], 1, 'At equilibrium the forcing and restoring flux have equal magnitudes. Divide 3 W/m² by 1.5 W/(m²·K).'),
    ],
  },
  transport: {
    id: 'cell-transfer-check', title: 'Check a cell transport ledger',
    questions: [
      question('exchange', 'advection-diffusion-decay', 'A model transfers 0.2 kg across an internal face from cell 1 to cell 2. Boundary export and reaction are zero. What is the net mass change across both cells?', ['−0.2 kg', '+0.2 kg', '0 kg'], 2, 'The face transfer subtracts 0.2 kg from cell 1 and adds 0.2 kg to cell 2. Only processes at the joint boundary or within that boundary that transform the tracked substance can change the total.'),
    ],
  },
};

export const assessments = {
  boundaries: {
    id: 'check-boundaries-and-evidence',
    title: 'Review a wetland water ledger',
    questions: [
      question('storage-change', 'conservation-and-equilibrium', 'A wetland takes in 0.4 cubic metres per second and releases 0.3 for 600 seconds, with no other transfers. What changes?', ['Storage increases by 60 cubic metres', 'Storage decreases by 60 cubic metres', 'Storage increases by 240 cubic metres'], 0, 'Multiply the net rate, 0.1 m³/s, by 600 s.'),
      question('support', 'observations-and-scales', 'One town gauge reads more rain than a basin-average model. Which next step tests the discrepancy?', ['Smooth the gauge until both numbers agree', 'Compare at matched space and time support', 'Treat the gauge as a measurement of the entire basin'], 1, 'The gauge samples one site. Measure spatial variation and compare matched quantities before diagnosing model bias.'),
      question('internal-transfer', 'conservation-and-equilibrium', 'The model totals soil and aquifer storage inside one boundary. How does recharge from the soil affect that total?', ['It adds to the total twice', 'It decreases the total', 'It redistributes water and cancels in the combined ledger'], 2, 'The soil loses the amount the aquifer gains.'),
    ],
  },
  water: {
    id: 'check-basin-and-floods',
    title: 'Review storm volume, flow and annual exceedance',
    questions: [
      question('volume', 'basin-water-budget', 'What volume is represented by 6 mm of runoff over a 2 square kilometre basin?', ['1,200 cubic metres', '12,000 cubic metres', '120,000 cubic metres'], 1, 'Each mm over this basin is 2,000 m³.'),
      question('darcy-direction', 'groundwater-flow', 'The stream and up-bank well have the same hydraulic head in the steady uniform transect. What is the computed Darcy discharge?', ['Positive if conductivity is large', 'Negative if porosity is below 0.5', 'Zero'], 2, 'There is no gradient to drive flow in the stated model.'),
      question('peak-and-volume', 'hydrographs-and-networks', 'The same event runoff drives a slower linear outlet with no other losses. Which quantity stays fixed when all water eventually drains?', ['The event runoff volume', 'Peak discharge', 'Time to reach a given fraction of cumulative release'], 0, 'A longer routing time changes the hydrograph, but conservation fixes the total eventually released.'),
      question('annual-probability', 'floods-and-water-operations', 'A flow has 1% annual exceedance probability under a stationary model with independent years. What is its chance of being met or exceeded at least once in 30 years?', ['About 26%', 'Exactly 1%', 'Exactly 30%'], 0, 'The complement is no exceedance in any year, with probability 0.99 raised to the thirtieth power.'),
    ],
  },
  atmosphere: {
    id: 'check-atmosphere-and-climate',
    title: 'Review air budgets and climate information',
    questions: [
      question('absorbed-sunlight', 'air-pressure-and-energy', 'Incoming sunlight is unchanged and reflected shortwave increases. If emitted longwave is unchanged, what happens to top-of-atmosphere net input?', ['It rises', 'It stays fixed', 'It falls'], 2, 'Reflected shortwave is an outward term in the balance.'),
      question('mixing-depth', 'air-mixing-and-dispersion', 'Wind speed and source stay fixed in the teaching box while the mixed layer doubles in depth. What happens to the added mean concentration?', ['It halves', 'It doubles', 'It stays fixed'], 0, 'Ventilation volume per second doubles, so the same input is carried out at half the enhancement.'),
      question('choose-a-scenario', 'weather-and-climate-models', 'Which input suits a 30-year adaptation comparison?', ['Tomorrow’s single deterministic forecast', 'Several conditional climate scenarios with checked regional inputs', 'One local weather observation treated as a trend'], 1, 'The decision concerns future distributions and sensitivities to assumptions over decades.'),
    ],
  },
  ecology: {
    id: 'check-ecology-and-habitat',
    title: 'Review growth, cycling and habitat claims',
    questions: [
      question('logistic-sign', 'population-growth', 'A positive population is above its fixed carrying capacity. In the logistic model with positive intrinsic growth, what is its instantaneous rate?', ['Positive', 'Zero', 'Negative'], 2, 'The crowding bracket is negative above carrying capacity.'),
      question('coexistence', 'species-interactions', 'At 20 prey and 15 predators in the lab, what do both initial rates equal?', ['Zero', 'One individual per month', 'The predator rate is positive and the prey rate is negative'], 0, 'The counts equal the two positive equilibrium values and each gain balances its loss.'),
      question('retention', 'ecosystem-cycles', 'Phosphorus moves from plants to sediment inside a boundary around both. What happens to the combined phosphorus stock from this transfer?', ['It increases', 'It is unchanged', 'It becomes zero'], 1, 'The same mass that leaves plants enters sediment.'),
      question('habitat-evidence', 'habitat-and-conservation', 'A model rates a pool highly suitable. Which additional evidence directly tests whether native frogs use it?', ['A second map built from the same data', 'A larger number of map classes', 'Repeated comparable field surveys with detection effort recorded'], 2, 'Field observations test realised use and account for the possibility of missed detections.'),
    ],
  },
  transport: {
    id: 'check-load-and-fate',
    title: 'Review mass, exposures and cleanup choices',
    questions: [
      question('paired-load', 'concentration-and-load', 'Discharge doubles and concentration remains fixed. How does instantaneous load rate change?', ['It halves', 'It stays the same', 'It doubles'], 2, 'Load rate is the product of discharge and concentration for a representative sample.'),
      question('closed-mass', 'advection-diffusion-decay', 'In a sealed reach with no reaction, diffusion spreads a pulse. What happens to its total mass?', ['It stays the same', 'It falls because the peak is lower', 'It grows when more cells have material'], 0, 'Internal transfers cancel when summed over the reach.'),
      question('cap', 'exposure-and-remediation', 'What effect might an intact sediment cap provide?', ['It proves the sediment no longer contains contaminant mass', 'It reduces contact with the bed while the inventory remains in place', 'It eliminates the need to check upstream sources'], 1, 'Isolation can interrupt a pathway even when the tracked mass remains behind the cap.'),
    ],
  },
  numerics: {
    id: 'check-model-and-grid',
    title: 'Review step size, model representation and maps',
    questions: [
      question('euler-check', 'time-stepping-and-grids', 'A coarse explicit decay update makes mass negative. What test isolates numerical error?', ['Reduce the time step at fixed physical parameters and compare with the analytic decay', 'Fit a new decay rate to preserve the negative result', 'Convert kilograms to grams'], 0, 'Keeping the physical rate fixed isolates the effect of time discretisation.'),
      question('neighbours', 'feedback-agents-and-cell-rules', 'Which model explicitly keeps track of the current location and memory of each simulated animal?', ['An aggregate population stock', 'A model with animal agents', 'A static raster area total'], 1, 'Agents can carry individual states, histories and movement rules.'),
      question('mask', 'gis-and-connectivity', 'One-quarter of the cells are missing. What accompanies the observed habitat fraction?', ['The number of hypothetical agents', 'The date of the next survey only', 'The valid coverage and the missing-data rule'], 2, 'A valid-area fraction depends on the covered denominator and says nothing directly about omitted cells.'),
    ],
  },
  evidence: {
    id: 'check-observation-and-uncertainty',
    title: 'Review model evidence and corrections',
    questions: [
      question('range', 'calibration-and-uncertainty', 'All storm trials for two options share the same rainfall draws. What does this help establish?', ['The annual probability of each climate scenario', 'A paired comparison conditional on the same rainfall variation', 'Independence between model structures'], 1, 'Shared inputs let differences reflect options under otherwise matched trial conditions.'),
      question('increment', 'assimilation-and-state', 'Assimilation raises the estimated storage by 50 cubic metres. Where is that change recorded?', ['As an observed external rainfall flow', 'As a change to gauge elevation', 'As a separate analysis increment'], 2, 'The adjustment changes an estimate and is distinct from measured physical flow.'),
      question('validation-target', 'verification-and-validation', 'An analytic reference and the code agree. Which evidence tests use for timing a field sample?', ['Independent field arrival times in representative conditions', 'A second run with an identical seed', 'A tighter tolerance on the same analytic result'], 0, 'The analytic benchmark tests the calculation. Field comparison tests how well it represents the intended use.'),
    ],
  },
  decisions: {
    id: 'check-environmental-decisions',
    title: 'Review service, trade-offs and monitoring triggers',
    questions: [
      question('functional-unit', 'life-cycle-and-trade-offs', 'Which plan first makes two stormwater options comparable in life-cycle assessment?', ['Give them the same upfront cost', 'Define the same service and period, then compare inventories', 'Count only manufacture for both options'], 1, 'The functional unit specifies the shared service. Both options then use compatible boundaries and life spans.'),
      question('shifted-outcome', 'compare-interventions', 'Why might a detention retrofit fail a criterion even after it lowers peak discharge?', ['A slower release guarantees no downstream flood', 'A lower peak means stored mass vanishes', 'The total released volume and other objectives may still exceed their limits'], 2, 'Detention changes timing. Track volume, downstream loads and the other stated requirements separately.'),
      question('trigger', 'monitor-and-adapt', 'A monitored site crosses its review threshold. What should the operator do first under the pilot plan?', ['Check that the events and data meet the trigger rule, then review operations within the stated window', 'Raise the threshold until results pass', 'Discard older sensor data'], 0, 'Use the qualifying events, data-quality rule and stated review process.'),
    ],
  },
};

export const capstone = {
  id: 'willow-bend-planning-review',
  title: 'Willow Bend watershed planning review',
  description: 'Write a reproducible screening memo for Alder Crossing. The scored questions check selected calculations and evidence choices. Use the criteria to review the full memo.',
  task: `The council wants to reduce short storm peaks at Willow Bend while keeping habitat accessible and managing event volume. Submit a one-page decision memo with a six-row calculation table comparing three options under two synthetic storms.

### Inputs

Both storms have uniform rain for four hours over 2 km². The ordinary storm is **40 mm** and the stress storm **60 mm**. Impervious area is **30%** and contributes all its rainfall. On the pervious area, retain the smaller of its rainfall and the specified loss. Subtract that loss from the event volume first, then spread the calculated runoff uniformly across all four hours. The basin starts empty for each event. Route runoff through the [Basin lab](#course/environmental-modeling/basin-water-budget), or use the equations from [Stream networks and hydrographs](#course/environmental-modeling/hydrographs-and-networks). Record 24-hour outflow, final storage and retained water for each option.

| Option | Pervious loss | Routing time | Corridor | 20-year life-cycle emissions |
| --- | ---: | ---: | --- | ---: |
| Baseline | 12 mm | 2 h | road cost 8, restoration off | 30,000 kg CO₂e |
| Distributed restoration | 20 mm | 2 h | road cost 8, restoration on | 33,000 kg CO₂e |
| Detention retrofit | 12 mm | 5 h | road cost 8, restoration off | 38,000 kg CO₂e |

The corridor graph uses a direct crossing at cost 8. The north detour edges cost 3, 2 and 2. The restored route, when available, has two segments costing 2 each. See the [Connectivity lab](#course/environmental-modeling/gis-and-connectivity). Emissions are synthetic totals for a shared service boundary and period.

### Decision and monitoring

Screen against three provisional criteria in **both storms**. Peak outlet discharge must be at most **4.0 m³/s**, eventual event runoff at most **105,000 m³**, and least-cost corridor resistance at most **7**. Report which option passes, what trade-off remains, and a plausible change in an assumption that could change the choice. The 60 mm storm is a stress input without an assigned annual probability.

Propose a check of one conservation or equilibrium result and describe independent evidence to test the choice in the field. For the pilot, review detention settings within five working days after two qualifying events exceed **4.0 m³/s**. Qualifying events have complete rain records and reviewed discharge estimates. Specify the monitoring sites, an additional habitat or water-quality indicator, and who checks and acts on each signal.`,
  criteria: [
    'Record six runs with the supplied inputs and units. Show rain partition and account for eventual runoff, 24-hour release and remaining storage. Close the balance within rounding error.',
    'Apply each of the three criteria to each option under both storms. Explain the selected route and one life-cycle or habitat trade-off using a named objective.',
    'Document one reference calculation, one independent field comparison, one material source of uncertainty and how it could affect the option choice.',
    'Define who checks the pilot trigger and what happens next. Select an additional indicator and state where, when and how it will be measured.',
  ],
  questions: [
    question('stress-choice', 'floods-and-water-operations', 'Under the 60 mm storm, which option satisfies both the peak and eventual runoff thresholds?', ['Baseline', 'Distributed restoration alone', 'Detention retrofit'], 2, 'Detention routes 103,200 m³ with a peak of about 3.95 m³/s. Distributed restoration routes 92,000 m³, but peaks at about 5.52 m³/s.'),
    question('corridor-result', 'gis-and-connectivity', 'At road cost 8, which route passes the corridor criterion with restoration off?', ['The three-leg northern detour at cost 7', 'The direct road route at cost 8', 'The restored strip at cost 4'], 0, 'Sum the detour edges, 3 + 2 + 2. The restored route is unavailable in this setting.'),
    question('evidence', 'verification-and-validation', 'Which check best supports a claim about the retrofit’s real peak performance?', ['Inspect finer satellite images of the installed basin', 'Check held-out rain and discharge from representative events with the retrofit operating', 'Repeat synthetic storms over a wider rainfall range'], 1, 'Check the channel ratings and compare predicted peaks with independent post-installation measurements. To estimate what the retrofit changed, also use a suitable comparison and account for differences in rain and inflows.'),
  ],
};
