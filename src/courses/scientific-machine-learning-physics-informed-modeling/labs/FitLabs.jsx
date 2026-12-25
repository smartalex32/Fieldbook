import React, { useMemo, useState } from 'react';
import { c, ControlGroup, Drawing, FigurePlot, Lab, Legend, Metrics, Playback, PlotStage, Segmented, Select, Slider, StagePair, usePlayhead } from '../../../components/lab/LabParts.jsx';
import { Curve, Dots, Guide, inUnit, Key, Line, samples, scientific, show, upToLimit } from '../../../components/lab/ModelParts.jsx';
import { dash, path, tone } from '../figures/parts.jsx';
import { fitConstraints } from './constraint-model.js';
import { finiteDifference, rmsError } from './heat-model.js';
import { decimal, ExactTable, kelvin, places, Profiles } from './LabParts.jsx';
import { coolingAt, network, passesPerSnapshot, ruleTimes, trainCooling, trainingPasses } from './network-model.js';
import { differenceSlope } from './study-models.js';
import { midpointGp, midpointTraining, surrogateComparison, trainingDomain } from './surrogate-model.js';

const diffusivity = { name: 'Thermal diffusivity', min: 0.02, max: 0.25, step: 0.01, format: inUnit('m²/s', 2) };
const elapsed = { name: 'Elapsed time', min: 0.1, max: 1, step: 0.1, format: inUnit('s', 1) };
const profile = { name: 'Starting profile', options: [['nominal', 'Two shapes'], ['shifted', 'Add third shape']] };

export function ShapesLab() {
  const [alpha, setAlpha] = useState(0.11);
  const [time, setTime] = useState(0.5);
  const [rank, setRank] = useState('1');
  const [start, setStart] = useState('nominal');
  const { x, exact, reduced, withinRange, modes, explainedFraction } = surrogateComparison({ alpha, time, rank: Number(rank), shifted: start === 'shifted' });
  const { values: numerical } = finiteDifference(time, alpha, 20, modes);
  const error = rmsError(reduced, exact);
  const middle = x.length >> 1;
  const high = Math.max(...exact, ...reduced) > 1.05 ? 1.85 : 1.05;
  return <Lab caption="The fitted model stores one or two shapes and a rule for how much of each to use. It can only draw mixtures of the shapes it stores. A third shape in the start cannot appear in its answer, however good the rule is.">
    <PlotStage formula={`Excess temperature after ${show(time, 1)} s`} status={`${withinRange ? 'inside' : 'outside'} the training range`} tone={withinRange && start === 'nominal' ? 'primary' : 'warning'}><Drawing height={268} maxWidth={620} label={`Exact midpoint ${kelvin(exact[middle])}. The fitted profile has a root mean square error of ${kelvin(error)}.`}>{width => <Profiles width={width} height={180} x={x} yDomain={[-0.5, high]} yTicks={high > 1.2 ? [-0.5, 0, 0.5, 1, 1.5] : [-0.5, 0, 0.5, 1]} series={[['exact', exact], ['solver', numerical], ['learned', reduced]]} />}</Drawing></PlotStage>
    <Key><Legend items={[['exact', tone.exact], ['grid solver', tone.solver, 'dashed'], ['stored shapes', tone.learned, 'dotted']]} /></Key>
    <ControlGroup title="New case"><Slider {...diffusivity} value={alpha} onChange={setAlpha} /><Slider {...elapsed} value={time} onChange={setTime} /><Select {...profile} value={start} onChange={setStart} /></ControlGroup>
    <ControlGroup title="Fitted model"><Segmented label="Stored shapes" value={rank} onChange={setRank} options={[['1', 'One'], ['2', 'Two']]} /></ControlGroup>
    <Metrics items={[['Exact midpoint', decimal(exact[middle]) + ' K'], ['Error of the stored shapes', decimal(error) + ' K'], ['Error of the grid solver', decimal(rmsError(numerical, exact)) + ' K'], ['Share of the training data in the first shape', show(100 * explainedFraction, 2, '%')]]} />
    <ExactTable caption="Exact, grid and fitted temperatures at every position" columns={['Position (m)', 'Exact (K)', 'Grid (K)', 'Fitted (K)']} rows={x.map((place, k) => [decimal(place, 3), decimal(exact[k]), decimal(numerical[k]), decimal(reduced[k])])} />
  </Lab>;
}

const inputs = Array.from({ length: 101 }, (_, k) => k / 400);
const curveOf = inputs.map(z => ({ z, ...midpointGp(z) }));
export function ProbeLab() {
  const [alpha, setAlpha] = useState(0.05);
  const [time, setTime] = useState(0.5);
  const [start, setStart] = useState('nominal');
  const [spread, setSpread] = useState('latent');
  const { gp, exact, z, withinRange } = surrogateComparison({ alpha, time, rank: 2, shifted: start === 'shifted' });
  const truth = exact[10];
  const wide = spread === 'reading';
  const sd = wide ? gp.observationSd : gp.latentSd;
  const [low, high] = [gp.mean - 1.96 * sd, gp.mean + 1.96 * sd];
  const inside = truth >= low && truth <= high;
  const band = side => curveOf.map(point => [point.z, point.mean + side * 1.96 * (wide ? point.observationSd : point.latentSd)]);
  return <Lab caption="The curve predicts the middle reading from one number, diffusivity times time. The band is narrow near the training readings and widens away from them. Far from all readings, the prediction falls back to 0.6 K, a value chosen in advance. It cannot react to a different starting shape, because the shape is not one of its inputs.">
    <PlotStage formula="Predicted middle temperature" status={inside ? 'truth is inside the band' : 'truth is outside the band'} tone={inside ? 'primary' : 'danger'}><Drawing height={292} maxWidth={620} label={`Prediction ${kelvin(gp.mean)}, band from ${kelvin(low)} to ${kelvin(high)}. The true value is ${kelvin(truth)}.`}>{width => <FigurePlot x={52} y={34} w={width - 68} h={202} xDomain={[-0.01, 0.26]} yDomain={[-0.12, 1.32]} xTicks={[0, 0.05, 0.1, 0.15, 0.2, 0.25].map((value, k) => [value, width < 420 && k % 2 ? '' : String(value)])} yTicks={[0, 0.5, 1]} xLabel="Diffusivity × time (m²)" yLabel="Middle excess (K)">{(px, py) => <>
      <path d={path([...band(1), ...band(-1).reverse()].map(([a, b]) => [px(a), py(b)])) + 'Z'} fill={tone.learned} fillOpacity=".18" stroke={tone.learned} strokeWidth="1.2" /><Curve points={curveOf.map(({ z: at, mean }) => [at, mean])} px={px} py={py} tone={tone.learned} dash={dash.learned} width={2.8} /><Dots points={midpointTraining.map(point => [px(point.z), py(point.value)])} color={tone.reading} r={4.5} /><Guide d={`M${px(z)} ${py(-0.12)}V${py(1.32)}`} color={c.ink} /><rect x={px(z) - 6} y={py(truth) - 6} width="12" height="12" fill={tone.exact} stroke={c.plot} strokeWidth="1.5" /></>}</FigurePlot>}</Drawing></PlotStage>
    <Key><Legend items={[['prediction and its 95% band', tone.learned, 'dotted'], ['training reading', tone.reading, 'dot'], ['true value of this case', tone.exact, 'square']]} /></Key>
    <ControlGroup title="New case"><Slider {...diffusivity} value={alpha} onChange={setAlpha} /><Slider {...elapsed} value={time} onChange={setTime} /><Select {...profile} value={start} onChange={setStart} /></ControlGroup>
    <ControlGroup title="Band"><Segmented label="Show the spread of" value={spread} onChange={setSpread} options={[['latent', 'The temperature'], ['reading', 'A new reading']]} /></ControlGroup>
    <Metrics items={[['Diffusivity × time', `${show(z, 3)} m², ${withinRange ? 'inside' : 'outside'} the training range`], ['Prediction', decimal(gp.mean) + ' K'], ['True value', decimal(truth) + ' K'], ['95% band', `${kelvin(low)} to ${kelvin(high)}`], ['Standard deviation', decimal(sd) + ' K']]} />
    <ExactTable caption="Prediction at the seven training inputs" columns={['Diffusivity × time (m²)', 'Reading (K)', 'Prediction (K)', 'Standard deviation (K)']} rows={trainingDomain.map((at, k) => { const point = midpointGp(at); return [decimal(at, 3), decimal(midpointTraining[k].value), decimal(point.mean), decimal(point.latentSd)]; })} />
  </Lab>;
}

const targets = { readings: 'Three readings', rule: 'Cooling rule', both: 'Both' };
const exponents = [[1, '10'], [-1, '0.1'], [-3, '0.001'], [-5, '10⁻⁵']];
export function TrainingLab({ start = 'readings' }) {
  const [mode, setMode] = useState(start);
  const [readingError, setReadingError] = useState(0.03);
  const { readings, snapshots } = useMemo(() => trainCooling(mode, readingError), [mode, readingError]);
  const clock = usePlayhead({ duration: snapshots.length - 1, rate: 8, step: 1, initial: snapshots.length - 1 });
  const at = Math.round(clock.time);
  const now = snapshots[at];
  const usesReadings = mode !== 'rule';
  const usesRule = mode !== 'readings';
  const log = value => Math.max(-5.4, Math.log10(value));
  return <Lab caption="This is a real, very small neural network with 25 weights, trained in your browser. It starts with random weights. Each pass changes the weights a little to lower the loss. The cooling rule says that the rate of change plus k times the temperature is zero.">
    <PlotStage formula={`The network after ${now.pass.toLocaleString('en-GB')} passes`} status={`error ${show(now.error, 3, 'K')}`} tone={now.error > 0.05 ? 'warning' : 'primary'}><Drawing height={274} maxWidth={620} label={`Root mean square error against the exact cooling curve: ${show(now.error, 4)} kelvins.`}>{width => <FigurePlot x={52} y={34} w={width - 68} h={184} xDomain={[0, 2.03]} yDomain={[-0.3, 1.5]} xTicks={[0, 0.5, 1, 1.5, 2]} yTicks={[0, 0.5, 1, 1.5]} xLabel="Time (s)" yLabel="Middle excess (K)">{(px, py) => <>
      {usesRule && ruleTimes.map(time => <Line key={time} d={`M${px(time)} ${py(-0.3)}v-9`} color={tone.start} width={2.4} />)}<Curve points={samples(coolingAt, 0, 2, 60)} px={px} py={py} tone={tone.exact} width={3} />{pieces(samples(time => network(now.weights, time).value, 0, 2, 100), [-0.3, 1.5]).map((piece, k) => <Curve key={k} points={piece} px={px} py={py} tone={tone.learned} dash={dash.learned} width={2.8} />)}<Dots points={readings.map(([time, value]) => [px(time), py(value)])} color={tone.reading} r={5} /></>}</FigurePlot>}</Drawing></PlotStage>
    <Playback clock={clock} stepLabel={`${passesPerSnapshot} passes`} readout={`pass ${now.pass.toLocaleString('en-GB')}`} />
    <PlotStage formula="How training went" status={`rule broken by ${show(now.residual, 3, 'K/s')}`} tone={now.residual > 0.1 ? 'warning' : 'primary'}><Drawing height={240} maxWidth={620} label={`Loss ${scientific(now.loss)}. Residual ${show(now.residual, 4)} kelvins per second.`}>{width => <FigurePlot x={60} y={34} w={width - 76} h={150} xDomain={[0, trainingPasses * 1.01]} yDomain={[-5.4, 1.3]} xTicks={[0, 500, 1000, 1500]} yTicks={exponents} xLabel="Passes" yLabel="100 times smaller each line">{(px, py) => <><Curve points={snapshots.map(({ pass, loss }) => [pass, log(loss)])} px={px} py={py} tone={tone.learned} width={2.4} dash={dash.learned} /><Curve points={snapshots.map(({ pass, residual }) => [pass, log(residual)])} px={px} py={py} tone={tone.fault} width={2.6} /><Guide d={`M${px(now.pass)} ${py(-5.4)}V${py(1.3)}`} color={c.ink} /></>}</FigurePlot>}</Drawing></PlotStage>
    <Key><Legend items={[['exact', tone.exact], ['network, and its loss', tone.learned, 'dotted'], ...(usesReadings ? [['reading', tone.reading, 'dot']] : []), ['residual, K/s', tone.fault], ...(usesRule ? [['time where the rule is asked, tick', tone.start]] : [])]} /></Key>
    <ControlGroup title="What the network learns from"><Segmented label="Learn from" value={mode} onChange={setMode} options={Object.entries(targets)} />{usesReadings && <Slider name="Error in the readings" min={0} max={0.1} step={0.01} value={readingError} onChange={setReadingError} format={inUnit('K', 2)} />}</ControlGroup>
    <Metrics items={[['Loss', scientific(now.loss)], ['Residual away from the training times', show(now.residual, 4, 'K/s')], ['Error over the whole run', show(now.error, 4, 'K')], ['Prediction at the end', `${show(network(now.weights, 2).value, 3)} K, exact ${show(coolingAt(2), 3)} K`]]} />
  </Lab>;
}
/** Runs of consecutive points inside [low, high], so a curve that leaves the frame can come back. */
function pieces(points, limits) {
  const inside = ([, y]) => y >= limits[0] && y <= limits[1];
  const found = [];
  points.forEach((point, k) => { if (inside(point)) { if (k && inside(points[k - 1])) found.at(-1).push(point); else found.push([point]); } });
  return found.filter(piece => piece.length > 1);
}

const treatments = [['soft', 'Soft penalties'], ['hard', 'Hard constraints'], ['zero', 'Zero field']];
export function ConstraintLab({ show: view = 'residual' }) {
  const [weight, setWeight] = useState(1);
  const [treatment, setTreatment] = useState('soft');
  const trial = fitConstraints(weight, treatment);
  const { objective } = trial;
  const ends = view === 'ends';
  const start = trial.x.map(place => Math.sin(Math.PI * place));
  const largest = Math.max(...trial.residualTrack.map(Math.abs));
  const top = largest <= 0.2 ? 0.2 : 1;
  return <Lab caption={ends ? 'With soft penalties, the fit may break the starting profile and the ends a little if that lowers the total. The hard version is built so that it cannot. Both must still pass near a reading that is 0.09 K too high.' : 'The residual shows how badly the fitted curve breaks the heat equation at each moment. The zero field has no residual at all, and yet it is wrong everywhere except at the ends. That is why the error is a separate check. The residual axis runs to 0.2 K/s, but at weight 0 it runs to 1 K/s.'}>
    <StagePair>
      <PlotStage formula="The fit after 0.50 s" status={`error ${show(trial.fieldError, 3, 'K')}`} tone={trial.fieldError > 0.1 ? 'danger' : 'primary'}><Drawing height={250} maxWidth={440} label={`Root mean square error ${kelvin(trial.fieldError)}.`}>{width => <Profiles width={width} height={164} x={trial.x} yDomain={[-0.12, 1.05]} yTicks={[0, 0.5, 1]} series={[['exact', trial.exact], ['learned', trial.fitted]]} dots={treatment === 'zero' ? [] : [[trial.observed.x, trial.observed.value]]} />}</Drawing></PlotStage>
      {ends ? <PlotStage formula="The fit at the start" status={`ends off by up to ${show(trial.boundaryError, 3, 'K')}`} tone={trial.boundaryError > 0.01 ? 'warning' : 'primary'}><Drawing height={250} maxWidth={440} label={`Starting profile error ${kelvin(trial.initialError)}. Largest end error ${kelvin(trial.boundaryError)}.`}>{width => <Profiles width={width} height={164} x={trial.x} yDomain={[-0.12, 1.1]} yTicks={[0, 0.5, 1]} series={[['exact', start], ['learned', trial.fittedStart]]} />}</Drawing></PlotStage>
        : <PlotStage formula="Residual at the middle" status={`up to ${show(largest, 3, 'K/s')}`}><Drawing height={250} maxWidth={440} label={`The largest residual at the middle is ${show(largest, 3)} kelvins per second.`}>{width => <FigurePlot x={56} y={34} w={width - 72} h={164} xDomain={[0, 1]} yDomain={[-top * 1.08, top * 1.08]} xTicks={places} yTicks={[-top, 0, top]} xLabel="Time (s)" yLabel="Residual (K/s)">{(px, py) => <><Line d={`M${px(0)} ${py(0)}H${px(1)}`} width={1.4} /><Curve points={trial.x.map((time, k) => [time, trial.residualTrack[k]])} px={px} py={py} tone={tone.fault} width={2.8} /></>}</FigurePlot>}</Drawing></PlotStage>}
    </StagePair>
    <Key><Legend items={[['exact', tone.exact], ['fit', tone.learned, 'dotted'], ...(treatment === 'zero' ? [] : [['reading, 0.70 K', tone.reading, 'dot']]), ...(ends ? [] : [['residual', tone.fault]])]} /></Key>
    <ControlGroup title="How the fit is made"><Select name="Condition treatment" value={treatment} onChange={setTreatment} options={treatments} />{treatment !== 'zero' && <Slider name="Equation weight" min={0} max={20} value={weight} onChange={setWeight} />}</ControlGroup>
    <Metrics items={[['Residual at 16 fresh points', decimal(trial.equationError) + ' K/s'], ['Error of the field', decimal(trial.fieldError) + ' K'], ['Error of the starting profile', decimal(trial.initialError) + ' K'], ['Largest error at an end', decimal(trial.boundaryError) + ' K'], ...(objective && !ends ? [['Equation loss before weighting', objective.terms.equation.loss.toPrecision(3)], ['Equation loss after weighting', objective.terms.equation.contribution.toPrecision(3)], ['Weighted total', objective.total.toPrecision(3)]] : [])]} />
    <ExactTable caption="Fit and residual at 0.50 s at every position" columns={['Position (m)', 'Exact (K)', 'Fit (K)', 'Residual (K/s)']} rows={trial.x.map((place, k) => [decimal(place, 3), decimal(trial.exact[k]), decimal(trial.fitted[k]), decimal(trial.residualSlice[k])])} />
  </Lab>;
}

export function DerivativeLab() {
  const [tenths, setTenths] = useState(5);
  const [exponent, setExponent] = useState(1);
  const [kind, setKind] = useState('forward');
  const t = tenths / 10;
  const step = 10 ** -exponent;
  const runs = [1, 2, 3, 4, 5, 6, 7].map(n => ({ n, ...differenceSlope(t, 10 ** -n, kind) }));
  const { estimate, exact, error } = runs[exponent - 1];
  const f = time => (2 * time) ** 2;
  const [from, to] = [kind === 'centred' ? t - step : t, t + step];
  const place = value => Math.max(-6.6, Math.log10(Math.max(1e-9, Math.abs(value))));
  const line = (slope, x0) => upToLimit(samples(time => f(x0) + slope * (time - x0), x0, 1.1, 20), [-0.4, 4.9]);
  const back = (slope, x0) => upToLimit(samples(time => f(x0) + slope * (time - x0), x0, 0, 20), [-0.4, 4.9]);
  return <Lab caption="A finite difference draws a line through two nearby points. If they are far apart, a curve bends away from the line. If they are extremely close, their values agree in nearly every digit and rounding takes over. The derivative rules used by a program avoid both problems.">
    <StagePair>
      <PlotStage formula="f = (2t)² and two slopes" status={`exact slope ${show(exact, 1)}`}><Drawing height={258} maxWidth={440} label={`At t = ${t} the exact slope is ${show(exact, 2)} and the estimate is ${show(estimate, 4)}.`}>{width => <FigurePlot x={44} y={34} w={width - 60} h={168} xDomain={[0, 1.1]} yDomain={[-0.4, 4.9]} xTicks={[0, 0.5, 1]} yTicks={[0, 2, 4]} xLabel="t" yLabel="f">{(px, py) => <><Curve points={samples(f, 0, 1.1, 50)} px={px} py={py} tone={c.muted} width={2.2} />{[line, back].map((side, k) => <Curve key={k} points={side(exact, t)} px={px} py={py} tone={tone.exact} width={2.6} />)}{[line, back].map((side, k) => <Curve key={k} points={side(estimate, from)} px={px} py={py} tone={tone.solver} dash={dash.solver} width={2.2} />)}<Dots points={[from, to].map(time => [px(time), py(f(time))])} color={tone.solver} r={4.5} /></>}</FigurePlot>}</Drawing></PlotStage>
      <PlotStage formula="Error of the estimate" status={Math.abs(error) < 1e-9 ? 'no error' : `out by ${scientific(Math.abs(error))}`} tone={Math.abs(error) > 0.1 ? 'warning' : 'primary'}><Drawing height={258} maxWidth={440} label={runs.map(({ n, error: miss }) => `step 10 to the minus ${n}: error ${scientific(Math.abs(miss))}`).join(', ')}>{width => <FigurePlot x={58} y={34} w={width - 74} h={168} xDomain={[7.4, 0.6]} yDomain={[-6.8, 1.2]} xTicks={[[7, '10⁻⁷'], [5, '10⁻⁵'], [3, '10⁻³'], [1, '0.1']]} yTicks={[[-6, '10⁻⁶'], [-3, '10⁻³'], [0, '1']]} xLabel="Step between the points" yLabel="Error, 1000 times each line">{(px, py) => <><Curve points={runs.map(({ n, error: miss }) => [n, place(miss)])} px={px} py={py} tone={tone.fault} width={2.6} /><Dots points={runs.map(({ n, error: miss }) => [px(n), py(place(miss))])} color={tone.fault} /><Dots points={[[px(exponent), py(place(error))]]} open color={c.ink} r={8} /></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Key><Legend items={[['chain rule', tone.exact], ['through two points', tone.solver, 'dashed'], ['error of the second', tone.fault, 'dot']]} /></Key>
    <ControlGroup title="Slope at one time"><Slider name="t" min={2} max={9} value={tenths} onChange={setTenths} format={value => show(value / 10, 1)} /><Slider name="Step" min={1} max={7} value={exponent} onChange={setExponent} format={value => scientific(10 ** -value).replace('1.0×', '')} /><Segmented label="Points" value={kind} onChange={setKind} options={[['forward', 'Here and ahead'], ['centred', 'Behind and ahead']]} /></ControlGroup>
    <Metrics items={[['Chain rule', show(exact, 4)], ['From two points', show(estimate, 4)], ['Error', Math.abs(error) < 1e-9 ? '0' : scientific(error)]]} />
  </Lab>;
}
