import { lesson } from './lesson.js';
import { matpower, mit, sources } from './sources.js';

export const network = [
  lesson({
    id: 'network-admittance',
    title: 'Building the bus admittance matrix',
    summary: 'Translate a one-line diagram into a matrix of current–voltage connections.',
    outcome: 'Stamp branch and shunt admittances and assign the signs of net bus injections.',
    prerequisites: ['transmission-lines'],
    minutes: 18,
    intuition: 'A spreadsheet lists which buses each line connects. A bus admittance matrix puts those connections into a calculation. Each row tells the solver how voltages at one bus and its neighbours determine the current injected at that bus.',
    conceptFigures: {
      'Stamp the current law at each connection': 'current-from-neighbours',
      'Define the injection schedule separately': 'injection-sign',
      'Topology controls sparsity and references': 'breaker-island',
    },
    concepts: [
      ['Stamp the current law at each connection', String.raw`**Admittance** $y=1/Z$ says how easily current flows. Its unit is the siemens (S), or per unit on chosen bases.

A branch without a tap contributes current $y(\mathbf V_i-\mathbf V_j)$ leaving bus $i$ for bus $j$. Add $y$ at both diagonal entries of the bus admittance matrix $Y_\text{bus}$ and $-y$ at both off-diagonal entries.

A shunt to the reference adds directly to its bus diagonal. Sum every connected contribution to form $\mathbf I=Y_\text{bus}\mathbf V$, where $\mathbf I$ is the net current injected into the network and $\mathbf V$ contains bus voltage phasors.

Adding one element’s numbers to the matrix is called **stamping** it. Transformers away from their normal ratio, or ones that shift the angle, need a modified stamp. It can make the two off-diagonal entries unequal.`],
      ['Define the injection schedule separately', String.raw`At bus $i$, the calculated complex injection is $\mathbf S_i=\mathbf V_i\mathbf I_i^*$ in VA or consistent per unit. Ordinary consumption enters with negative $P$ and $Q$ because generation minus demand defines injection.

Constant impedance loads can be represented as shunts. Constant-current magnitudes and constant-power loads generally inject voltage-dependent currents. A **ZIP model** mixes three kinds of load. The power of the first (Z, constant impedance) follows the voltage squared. The second (I, constant current) follows the voltage. The third (P, constant power) does not change with voltage.

Account for each load either in injections or in the network stamp as appropriate, once.`],
      ['Topology controls sparsity and references', 'A large grid has thousands of buses, but each bus connects to only a few others. Most of the matrix is zero, or **sparse**, so software stores only the entries that are not zero.\n\nWhen a breaker opens, update the connected stamps and check for islands, meaning disconnected components of the electrical graph. Each energised AC island needs a voltage angle reference and a way to meet active and reactive balance.\n\nA zero row sum in a simple ungrounded series-only model is a useful stamp check. Shunts and taps change that check.'],
    ],
    figureAfter: 'Stamp the current law at each connection',
    example: ['Stamp a two-bus branch', 'A series impedance j0.25 p.u. gives y = −j4 p.u. Add −j4 to each diagonal and +j4 to each off-diagonal. A j0.1 p.u. shunt at bus 2 raises its diagonal to −j3.9. Bus 1 retains a zero row sum, and the second row sums to j0.1.'],
    practice: [['Branches between the same buses have admittances −j4 and −j2 p.u. What off-diagonal entry do they produce?', 'The two series contributions add. The off-diagonal is −(−j4−j2) = +j6 p.u. A shunt would change only its own bus diagonal.']],
    check: ['With unchanged series branches, where does a new shunt at bus 3 enter Y-bus?', ['Only the bus 3 diagonal', 'Every entry in the bus 3 row', 'Only adjacent off-diagonals'], 0, 'Its current depends only on the voltage of bus 3 relative to the reference.'],
    takeaways: 'Check topology, shunts, sign directions and the base before interpreting residuals.',
    sources: [mit(1, 'Network theory'), mit(5, 'Introduction to load flow'), matpower('3.2', 'Branch model')],
  }),
  lesson({
    id: 'ac-power-flow',
    title: 'AC load flow with Gauss–Seidel and Newton',
    summary: 'Solve bus voltage and angle from power schedules, and decide whether the resulting state is usable.',
    outcome: 'Identify PQ, PV and reference buses and use the residual to evaluate an AC solution.',
    prerequisites: ['network-admittance'],
    minutes: 20,
    intuition: 'We know the workshop’s active and reactive demand and the upstream bus voltage. The downstream voltage and the import needed to supply it emerge together.',
    conceptFigures: {
      'Bus types state which two quantities are fixed': ['bus-types', 'reactive-limit'],
      'Gauss–Seidel updates one voltage at a time': 'gauss-steps',
      'Newton solves a coupled linear correction': ['newton-step', 'mismatch-race'],
    },
    concepts: [
      ['Bus types state which two quantities are fixed', 'Power flow calculates bus voltages and line flows for a fixed set of loads, generator settings, and connections. For example, it can show whether the workshop voltage stays within its limit when all the equipment is running.\n\nA **PQ bus**, usually a load, has known active and reactive power. The solution gives its voltage magnitude and angle.\n\nA **PV bus**, usually a generator, has known active power and voltage. The solution gives its angle and reactive power.\n\nThe **reference** or **slack bus** has a fixed voltage and angle. It supplies whatever power is needed to make the totals balance. Its resulting dispatch needs a separate capability check.\n\nWhen a PV generator reaches a reactive limit, a common approach holds generator Q at that limit, subtracts the local reactive demand and solves with the resulting net Q as a PQ schedule, letting voltage move. Count loads and shunts once according to the model convention.'],
      ['Gauss–Seidel updates one voltage at a time', String.raw`At a PQ bus, using specified injection $\mathbf S_i$ in per unit and voltages $\mathbf V_j$ in per unit, solve the current row for a new guess:

$$\mathbf V_i^\mathrm{new}=(\mathbf S_i^*/\mathbf V_i^*-\sum_{j\ne i}Y_{ij}\mathbf V_j)/Y_{ii}.$$

Use the latest voltages during a sweep and recalculate the power mismatch after each sweep. The method uses a simple update. Iteration can slow down near a stressed point or fail from a poor guess. A PV update needs the reactive estimate and magnitude enforcement as well.`],
      ['Newton solves a coupled linear correction', String.raw`Form a mismatch vector $r$ from specified minus calculated power on the constrained P and Q rows.

The **Jacobian** $J$ is a table of slopes. These slopes estimate how a small change in each unknown voltage coordinate in $x$ changes each calculated power value. Solve $J\Delta x=r$, then set $x\leftarrow x+\Delta x$.

In a polar form the unknowns are non-reference angles in radians and PQ voltage magnitudes in per unit. The lab uses rectangular coordinates for its PQ voltage instead.

Newton can converge rapidly near a regular solution. Take care near the largest possible load, where the slopes give very sensitive answers. Take care also with a poor start, or when a generator reaches a reactive limit. Report mismatch tolerance, starting state, iterations and limit checks.`],
    ],
    example: ['Trace one Gauss–Seidel update and check balance', String.raw`All quantities here are on common per-unit bases. The lossless branch has $Z=j0.5$. Bus 1 is slack. Its input is $V_1=1+j0$, and its unknowns are the supplied $P_1,Q_1$. Bus 2 is PQ. Its inputs are $P_2=-0.60$ and $Q_2=-0.20$ (consumption), and its unknown is the complex voltage $V_2$. There is no prescribed power mismatch at bus 1.

1. Start at $V_2=1+j0$. There is no voltage difference, so branch current and calculated bus 2 injection are zero. The specified-minus-calculated mismatch is $(-0.60,-0.20)$.
2. Use the old voltage to estimate injection current $I_2=S_2^*/V_2^*=-0.60+j0.20$. Solve $V_2=V_1+j0.5I_2=0.90-j0.30$. The solver moves the load-bus voltage while holding both power schedules and the slack voltage fixed.
3. Recalculate the current leaving bus 2 as $(V_2-V_1)/(j0.5)=-0.60+j0.20$ and calculate $V_2 I_2^*=-0.60+j0.00$. Now the active mismatch is zero and the reactive mismatch is −0.20 p.u. A tolerance of 0.0001 p.u. on both mismatches would require another sweep. The upper-branch result is approximately $V_2=0.745-j0.300$, or 0.803 p.u. at −21.9°. Use the solver’s unrounded voltage to verify the tolerance. At convergence slack P covers 0.60 p.u. of load and slack Q covers both 0.20 p.u. of load and the branch’s $0.5|I_2|^2$ reactive absorption.

A Newton solve moves the same unknown voltage using the local change in both mismatches. See [Newton, secant and safeguarded steps](#course/numerical-methods/open-root-solvers) for the one-unknown version before reading the coupled correction.`],
    practice: [['A new lossless two-bus case schedules −0.40 − j0.10 p.u. at its load bus. One sweep reports −0.40 − j0.08 p.u. at that bus. Did it meet a 0.001 p.u. requirement on each mismatch?', 'Subtract calculated from scheduled: active mismatch is zero and reactive mismatch is −0.02 p.u. The reactive balance still fails the tolerance. Recompute after a new load-bus voltage update. The slack voltage remains an input.'], ['A PV bus requires generator Q of 0.45 p.u. to hold voltage. The sole generator is capped at 0.30 p.u. and a local constant-PQ load consumes 0.10 p.u. Q. What is the new PQ schedule?', 'Fix generator output at 0.30 p.u. and schedule net reactive injection of +0.20 p.u. Solve again with voltage magnitude unknown. Check the resulting voltage and remaining generator limits.']],
    check: ['What does a small AC equation mismatch establish by itself?', ['The equipment meets its ratings', 'The studied state has stable dynamics', 'The calculated state satisfies the model equations'], 2, 'A mismatch tolerance tests the solved equations. Limits and dynamics need their own evidence.'],
    lab: 'two-bus-flow',
    labOptions: { view: 'solvers' },
    labPrompt: 'At 100% load, compare the number of steps each method needs. Move to 120%, where Gauss–Seidel gives up after 200 sweeps. Then try 125%. Why can neither method find an answer?',
    labModelNote: 'The full load is 0.60 + j0.20 p.u. The line has reactance only, and the source is held at 1.00 p.u.',
    takeaways: 'A power-flow result needs model assumptions, a numerical residual and an engineering limit check.',
    sources: [mit(5, 'Introduction to load flow'), matpower('4.1', 'AC power flow')],
  }),
  lesson({
    id: 'dc-power-flow',
    title: 'Screening flows with the DC approximation',
    summary: 'Estimate how active power splits among lines by approximating the effect of small voltage phase-angle differences on an AC grid.',
    outcome: 'Calculate DC branch transfer and explain where this approximation misses important effects.',
    prerequisites: ['ac-power-flow'],
    minutes: 16,
    intuition: 'An operator needs a first estimate of where an extra 10 MW goes in a meshed network. A linear model can screen many cases quickly before a full voltage and reactive study.',
    conceptFigures: {
      'Keep the part of AC flow that angles dominate': 'straight-sine',
      'Solve the reduced angle system': 'path-split',
      'Compare on a common case': 'dc-omits',
    },
    concepts: [
      ['Keep the part of AC flow that angles dominate', String.raw`For a lossless untapped branch, active flow from $i$ to $j$ is $p_{ij}=V_iV_j\sin(\theta_i-\theta_j)/x_{ij}$, with voltage magnitudes and reactance in per unit and angles in radians. Set magnitudes near 1 p.u., neglect resistance, charging and loss in the active balance, and use the small-angle approximation. Then $p_{ij}\approx(\theta_i-\theta_j)/x_{ij}$ in per unit.

Despite its name, **DC power flow** has nothing to do with direct current. It is a straight-line approximation of an AC network.`],
      ['Solve the reduced angle system', 'Sum the flows leaving each bus and equate the sum to its specified signed active injection.\n\nEvery row depends on angle differences. Fix a reference angle per energised connected component and solve the remaining linear equations. Slack active injection closes each island balance.\n\nIn a meshed network the flows divide over paths according to reactance and topology, including unscheduled parallel-path flows.'],
      ['Compare on a common case', 'Align topology, taps, base and active injections before comparing AC and DC studies.\n\nDC screening gives branch MW and bus angles. AC solves also provide voltage magnitudes, reactive power, actual loss and branch apparent-power loading. Higher resistance-to-reactance ratio, large angles and weak voltages can increase the DC error. A DC overload flag or clearance is a prompt for an appropriate AC check.'],
    ],
    example: ['A two-bus angle and a public benchmark', 'A 0.60 p.u. load through x = 0.50 p.u. gives an approximate receiving angle of −0.30 rad or −17.19°. The AC solution for the same P and 0.20 p.u. Q gives about −21.9°.\n\nIn the documented MATPOWER 5.0 case9 table the three active demands sum to 315 MW and the two scheduled non-slack generators supply 248 MW. Lossless DC slack must supply 67 MW. Compare that aggregate before comparing individual branches.'],
    practice: [['Two parallel lossless paths between the same buses have x = 0.20 and 0.40 p.u. Total transfer is 0.90 p.u. Estimate each flow.', 'The same angle difference applies to both paths, so the lower-reactance path carries twice the flow of the other. The flows are 0.60 and 0.30 p.u. The common angle difference is 0.12 rad.']],
    check: ['Which result requires an AC model beyond ordinary DC power flow?', ['Bus voltage magnitude under load', 'Active branch transfer on a bus pair', 'The lossless active slack balance'], 0, 'The DC approximation fixes voltage magnitudes and omits reactive equations.'],
    lab: 'two-bus-flow',
    labOptions: { view: 'angle', initialReactance: 0.3 },
    labPrompt: 'At 100% load, raise the line reactance from 0.30 to 0.60 p.u. Does the gap between the two angles stay the same? At 0.60 the line is almost exactly at the largest load it can carry. Then lower the load to 50% and look again.',
    labModelNote: 'The DC estimate always gives an answer, even at a load that the AC line cannot carry.',
    takeaways: 'Run screening where the approximation fits the system and the decision. Confirm candidates with the quantities the screen omits.',
    sources: [matpower('4.2', 'DC power flow'), sources.case9],
  }),
];

export const operations = [
  lesson({
    id: 'forecasting-dispatch',
    title: 'Forecast error and economic dispatch',
    summary: 'Choose the lowest-cost mix of available generators. Check what they can supply if demand rises or local generation falls short of the forecast.',
    outcome: 'Solve a simple bounded dispatch and check upwards flexibility against a demand scenario.',
    prerequisites: ['dc-power-flow'],
    minutes: 17,
    intuition: 'The station’s next-hour demand depends on weather and workshop activity. The forecast informs a schedule, while the upper scenario tests whether there is enough reachable upward reserve. Review [Sensitivity and constrained optima](#course/applied-engineering-mathematics/sensitivity-and-optima) and [Formulate an optimisation problem](#course/optimization-operations-research/formulation) before extending the hand allocation to larger dispatch problems.',
    conceptFigures: {
      'Forecast net load for a named time window': 'forecast-band',
      'Dispatch available units against a balance': 'stack-dispatch',
      'Separate headroom from deliverable reserve': 'ramp-limit',
    },
    concepts: [
      ['Forecast net load for a named time window', 'A load forecast predicts demand by time and boundary using drivers such as weather, calendar and measured history. Subtract the generation expected from non-dispatched local sources to get net load before losses.\n\nUse actual minus forecast as the error sign. Validate against withheld later periods with the same forecast horizon. Mean absolute error measures the typical error magnitude, while mean signed error reveals bias.\n\nA central estimate supports dispatch and a calibrated prediction range supports reserve studies. Correlated error across loads and resources matters when combining forecasts.'],
      ['Dispatch available units against a balance', String.raw`Economic dispatch chooses outputs $P_i$ in MW from committed resources to minimise total cost rate $\sum_i C_i(P_i)$, subject to a real-power balance and unit bounds.

The **marginal cost** $dC_i/dP_i$ is the cost of one more megawatt-hour from a unit. When each unit’s cost per MWh is constant, fill the cheapest unit first, then the next. When costs rise with output, the best schedule gives the same marginal cost to every unit that is not at a limit. If it did not, moving one megawatt to the cheaper unit would save money.

**Unit commitment** is the earlier decision about which units to run. It adds on/off decisions, startup costs and minimum on/off times.`],
      ['Separate headroom from deliverable reserve', '**Headroom** is the difference between available maximum and scheduled output. A reserve product needs a response interval, ramp and sustained capability as well as headroom.\n\nA unit may have headroom but be too slow or unable to deliver through a constrained line. Check downward room as well when net demand falls. Resource yield and storage endurance are inputs to this electrical dispatch study.'],
    ],
    example: ['Two committed sources and an upper scenario', 'For 80 MW net demand, A offers up to 50 MW at 20 currency/MWh and B up to 60 MW at 35 currency/MWh. Both minima are zero. Schedule 50 MW from A and 30 MW from B for 2,050 currency/h. B has 30 MW headroom, but a 1 MW/min ramp permits only 10 MW extra over 10 minutes.\n\nAn upper scenario of 95 MW realised within ten minutes leaves a 5 MW shortfall against these two sources.'],
    practice: [
      ['Forecast net load is 45 MW and actual net load is 53 MW. How much extra has to be supplied if losses are unchanged?', 'The forecast error is +8 MW. The balancing action adds 8 MW of active supply or reduces demand by that amount.'],
      ['Two equal-duration validation intervals have errors of +8 MW and −8 MW. Compare their mean signed error and mean absolute error.', 'The mean signed error is 0 MW and the mean absolute error is 8 MW. Bias alone would miss the size of these individual balancing deviations.'],
    ],
    check: ['A unit has 20 MW headroom and can ramp at 2 MW/min. What is the most it can add in five minutes under those limits?', ['5 MW', '10 MW', '20 MW'], 1, 'The ramp allows 10 MW in five minutes, below the 20 MW headroom.'],
    lab: 'dispatch',
    labOptions: { view: 'reserve' },
    labPrompt: 'The lab opens on the worked example. A jump of 15 MW leaves 5 MW missing after ten minutes. Raise the ramp until nothing is missing. Then set the demand to 100 MW. What limits you now?',
    labModelNote: 'Both units are already running, can go down to zero, and share one bus with the load. Losses are ignored.',
    takeaways: 'Identify the time window, the forecast error and the deliverable capacity before relying on reserve.',
    sources: [sources.planning, matpower('6', 'Optimal power flow and generator costs'), sources.balancing],
  }),
  lesson({
    id: 'optimal-power-flow',
    title: 'Network-constrained dispatch',
    summary: 'Add network feasibility to a dispatch decision and interpret a binding limit.',
    outcome: 'Distinguish dispatch, power flow and optimal power flow using a congested transfer example.',
    prerequisites: ['forecasting-dispatch', 'ac-power-flow'],
    minutes: 19,
    intuition: 'Cheap output is available upstream, but the station’s transfer path can carry only a portion of it. Solving the electrical state alone cannot decide the most economical mix.',
    conceptFigures: {
      'Choose decisions and states together': 'transfer-ceiling',
      'Model the constraints at the right fidelity': 'feasible-segment',
      'Read the cost of a binding constraint locally': 'price-of-limit',
    },
    concepts: [
      ['Choose decisions and states together', 'A power flow checks a specified schedule. Optimal power flow (OPF) chooses control variables such as active dispatch and generator voltage setpoints while satisfying power flow balances.\n\nIt also includes limits on generator P and Q, bus voltage, and branch current or apparent power.\n\nThe objective can be fuel cost, loss or a stated combination. The chosen objective and units determine what optimal means.'],
      ['Model the constraints at the right fidelity', 'DC OPF pairs a linear active network with MW constraints and generator cost. When each extra megawatt costs at least as much as the last and all limits are straight lines, the problem is **convex**. It has the shape of a single valley, so the lowest point found is the lowest point overall. AC OPF includes voltage, reactive power and curved equations. Its landscape can have several valleys.\n\nA locally solved AC point still needs feasibility checks, and local convergence alone does not certify global optimality.'],
      ['Read the cost of a binding constraint locally', 'A limit is binding when the chosen schedule reaches it. For example, a line with a 50 MW limit is binding if the schedule sends exactly 50 MW through it.\n\nThe saving from one more unit of a limit is called its **shadow price**. In a regular convex dispatch, a positive shadow price on a transfer limit gives the local cost reduction per extra unit of allowed transfer. A marginal price at a bus estimates the change in optimised cost for a small demand increase there under the model.\n\nAn active limit can have a zero shadow price. Persistent transfer pressure, uncertainty and security cases may require more than one optimal snapshot.'],
    ],
    example: ['Two buses with a transfer ceiling', 'Bus B needs 80 MW. Generator A costs 20 currency/MWh and generator B costs 35 currency/MWh, with sufficient unit capacity. With no losses and a 50 MW transfer limit, dispatch 50 MW from A and 30 MW from B. Cost is 2,050 currency/h. Increasing the limit to 51 MW swaps 1 MW from B to A and saves 15 currency/h until another limit or the load binds.'],
    practice: [['The line is limited to 30 MW and the remote load is 60 MW. No local unit can supply more than 20 MW. Is the stated dispatch problem feasible?', 'No. At most 30 MW can arrive and 20 MW is available locally, leaving at least 10 MW unmet in the lossless model. Report infeasibility or introduce an explicitly modelled alternative such as contracted demand reduction.']],
    check: ['What is added to a power flow to make it an optimal power flow?', ['A fixed choice for every control variable', 'An objective and adjustable feasible controls', 'A higher iteration count for the same schedule'], 1, 'OPF varies controls to optimise an objective while satisfying network equations and operating limits.'],
    lab: 'dispatch',
    labOptions: { view: 'limit' },
    labPrompt: 'Raise the line limit from 50 MW to 55 MW and see what each extra megawatt saves. Keep going. At what limit does more room stop saving money?',
    labModelNote: 'The line has no losses, and both units can supply up to 100 MW. The study covers one moment.',
    takeaways: 'Write the objective, feasible controls and binding constraints before interpreting the optimum.',
    sources: [matpower('6', 'Optimal power flow'), matpower('6.1–6.2', 'Standard AC and DC OPF')],
  }),
  lesson({
    id: 'frequency-control',
    title: 'Frequency, droop and synchronisation',
    summary: 'Connect active-power imbalance to frequency, primary support and secondary restoration.',
    outcome: 'Predict initial rate of change and primary offset and distinguish frequency layers from synchronisation checks.',
    prerequisites: ['forecasting-dispatch', 'electric-machines'],
    minutes: 19,
    intuition: 'A workshop load steps up. The system still needs energy during the brief interval before dispatchable sources increase their output.',
    conceptFigures: {
      'Energy imbalance changes speed': 'spinning-store',
      'Primary support and restoration work on different layers': 'droop-line',
      'Check relative phase at a connection': 'sync-check',
    },
    concepts: [
      ['Energy imbalance changes speed', String.raw`Every spinning machine stores energy in its rotation. When loads take more than the turbines give, the difference comes out of this store and the machines slow down. **Inertia** measures how much is stored. The lab treats the whole grid as one machine and assumes small changes in frequency.

Write $M\,d\Delta f/dt=\Delta P-D\Delta f+\Delta P_\mathrm{ctrl}$. Here $\Delta f$ is deviation from nominal frequency $f_0$ in hertz, $\Delta P$ is step generation minus step demand in MW, $D$ is load damping in MW/Hz and $M=2HS_b/f_0$ is in MW·s/Hz.

The inertia constant $H$ is stored kinetic energy at rated speed divided by the corresponding apparent-power base $S_b$ (seconds when expressed as MJ/MVA). Use an aggregate $H$ on the declared base.

Initially, with $\Delta f=0$ and no control response, $d\Delta f/dt=\Delta P/M$.`],
      ['Primary support and restoration work on different layers', String.raw`Droop is a rule that changes active power output in response to a frequency change. For example, a generator following the rule supplies more active power when system frequency falls.

The lab uses instantaneous unsaturated primary response $\Delta P_\mathrm{ctrl}=-K\Delta f$, where $K$ is aggregate gain in MW/Hz. It gives a primary equilibrium $\Delta f=\Delta P/(D+K)$ and time constant $M/(D+K)$ in seconds.

A **governor** is the controller that does this on a turbine. Real governors take time to act, so the frequency first dips below its settling value. The lowest point is called the **nadir**.

**Secondary control** restores scheduled frequency and, in interconnected operation, accounts for scheduled interchange. Automatic generation control (AGC) commonly uses an area control error combining interchange error and frequency bias. **Tertiary** actions redispatch or replenish reserve after the immediate response.`],
      ['Check relative phase at a connection', 'Synchronisation means two AC sources can share an electrical reference and operate coherently. Before a planned connection, qualified controls verify phase sequence, voltage magnitude, frequency difference and relative angle under approved conditions.\n\nMatching frequency alone allows a fixed phase offset. A frequency difference makes the angle drift, even when the voltages briefly align. This course uses the comparison to reason about transients and evidence.'],
    ],
    figureAfter: 'Primary support and restoration work on different layers',
    example: ['A 10 MW step on a synthetic 100 MVA system', 'At 60 Hz with H = 5 s, M = 16.67 MW·s/Hz. For a 10 MW increase in demand the initial slope is −0.60 Hz/s. With D = 5 and K = 20 MW/Hz, the primary offset is −0.40 Hz. Time constant is about 0.667 s. Secondary control would need to restore scheduled frequency in a model that includes it.'],
    practice: [['If H doubles while D and K stay fixed, what happens to initial slope and primary offset?', 'M doubles, so initial slope magnitude halves and the time constant doubles. Offset depends on D + K and remains unchanged.']],
    check: ['The two sources have equal frequency and a persistent phase offset. Is phase alignment established?', ['Yes, frequency equality fixes alignment', 'Yes, the angle will return to zero automatically', 'No, the constant angle still needs evaluation'], 2, 'Equal frequency holds the relative angle constant. It does not make that angle zero.'],
    lab: 'frequency',
    labPrompt: 'Play the event. Then double the inertia from 5 s to 10 s. Which changes, the first rate of fall or the frequency where it settles? Next, raise the droop response instead.',
    labModelNote: 'The generators respond at once and without limit. Real ones take a moment, so the frequency dips lower before it settles. Nothing here brings it back to 60 Hz.',
    takeaways: 'Inertia changes early rate. Droop sets a primary equilibrium. Secondary action restores schedules.',
    sources: [sources.balancing, sources.inverters, sources.stability],
  }),
];
