import React, { useState } from 'react';
import { c, ControlGroup, Curve, Dots, Drawing, evenScale, FigurePlot, inUnit, Key, Lab, Legend, Metrics, PlotStage, Select, show, Slider, StagePair, tone } from './LabParts.jsx';
import { applyPose, icpProblem, loopDrift, poseError, runIcp } from './registration-models.js';

const places = [['corner', 'Walls that meet in a corner'], ['corridor', 'Two parallel walls'], ['embankment', 'Bank with six stray points']];
const methods = [['point', 'Point to point'], ['trimmed', 'Point to point, closest 80%'], ['plane', 'Point to plane']];

export function IcpLab({ initialScene = 'corner', initialMethod = 'point', initialShift = 0.6, initialTurn = -8 }) {
  const [place, setPlace] = useState(initialScene);
  const [method, setMethod] = useState(initialMethod);
  const [turn, setTurn] = useState(initialTurn);
  const [shift, setShift] = useState(initialShift);
  const [round, setRound] = useState(0);
  const problem = icpProblem(place, turn, shift);
  const history = runIcp({ ...problem, method });
  const last = history.length - 1;
  const now = history[Math.min(round, last)];
  const moved = applyPose(problem.source, now.pose);
  const off = poseError(now.pose, problem.truth);
  const top = Math.max(0.5, Math.ceil(Math.max(...history.map(step => step.rmse)) * 2) / 2);
  const good = off.shift < 0.1 && Math.abs(off.angleDeg) < 1;
  return <Lab caption="Each hollow point is joined to its nearest fixed point. The program sees only those gaps. It moves the scan to shrink them, then pairs again. The last two figures compare the result with the true position, which a real survey would need check points to know.">
    <StagePair>
      <PlotStage formula={round === 0 ? 'At the start' : `After ${now.iteration} ${now.iteration === 1 ? 'round' : 'rounds'}`} status={now.iteration < last ? 'still moving' : now.status === 'Iteration limit' ? 'stopped at the limit of 20 rounds' : 'stopped: the gaps hardly change'}><Drawing height={252} maxWidth={440} label={`Two scans after ${now.iteration} rounds. The typical gap is ${show(now.rmse, 2)} metres.`}>{width => { const all = [...problem.target, ...problem.source, ...moved]; const [xs, ys] = [0, 1].map(k => all.map(p => p[k])); const [x, y] = evenScale({ x: 14, y: 14, w: width - 28, h: 226 }, [Math.min(...xs), Math.max(...xs)], [Math.min(...ys), Math.max(...ys)]); const at = ([a, b]) => [x(a), y(b)]; return <>
        {now.pairs.map((pair, i) => <path key={i} d={`M${at(pair.point).join(' ')}L${at(problem.target[pair.index]).join(' ')}`} stroke={tone.fault} strokeWidth="1.6" />)}<Dots points={problem.target.map(at)} r={3.4} color={tone.ground} /><Dots points={moved.map(at)} r={3.6} open /></>; }}</Drawing><Key><Legend items={[['fixed scan', tone.ground], ['moving scan', tone.echo], ['pairs', tone.fault]]} /></Key></PlotStage>
      <PlotStage formula="Typical gap between pairs" status={show(now.rmse, 2, 'm')}><Drawing height={252} maxWidth={440} label={`The gap changes from ${show(history[0].rmse, 2)} to ${show(history[last].rmse, 2)} metres in ${last} rounds.`}>{width => <FigurePlot x={50} y={34} w={width - 66} h={160} xDomain={[0, 20.4]} yDomain={[0, top]} xTicks={[0, 5, 10, 15, 20]} yTicks={[[0, '0'], [top / 2, show(top / 2, 2)], [top, show(top, 1)]]} xLabel="Round" yLabel="Gap (m)">{(px, py) => <>{last > 0 && <Curve points={history.map(step => [step.iteration, step.rmse])} px={px} py={py} tone={tone.fault} />}<Dots points={history.map(step => [px(step.iteration), py(step.rmse)])} r={3.4} color={tone.fault} /><circle cx={px(now.iteration)} cy={py(now.rmse)} r="8" fill="none" stroke={c.ink} strokeWidth="2.4" /></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Rounds"><Slider name="Round" min={0} max={Math.max(1, last)} value={Math.min(round, last)} onChange={setRound} format={value => `${value} of ${last}`} /></ControlGroup>
    <ControlGroup title="Scans"><Select name="Place" value={place} onChange={setPlace} options={places} /><Select name="How to measure a gap" value={method} onChange={setMethod} options={methods} /><Slider name="Wrong turn at the start" min={-20} max={20} step={2} value={turn} onChange={setTurn} format={inUnit('°')} /><Slider name="Wrong shift at the start" min={0} max={2.5} step={0.1} value={shift} onChange={setShift} format={inUnit('m', 1)} /></ControlGroup>
    <Metrics items={[[method === 'plane' ? 'Typical gap across the wall' : 'Typical gap', show(now.planeRmse ?? now.rmse, 2, 'm')], ['True error in position', show(off.shift, 2, 'm')], ['True error in turn', show(Math.abs(off.angleDeg), 1, '°')], ['Verdict', now.iteration < last ? 'not finished' : good ? 'in the right place' : 'settled in the wrong place']]} />
  </Lab>;
}

const fixes = [['none', 'Nothing yet'], ['gap', 'Share out the gap'], ['turn', 'Share out the turn, then the gap']];
export function SlamLab() {
  const [bias, setBias] = useState(0.1);
  const [scale, setScale] = useState(1);
  const [fix, setFix] = useState('none');
  const setup = { headingBiasDeg: bias, scaleErrorPct: scale };
  const run = loopDrift({ ...setup, closeLoop: fix !== 'none', shareTurn: fix === 'turn' });
  const raw = loopDrift({ ...setup, closeLoop: false });
  const errorOf = ({ estimate, truth }) => estimate.map(([x, y], k) => [2 * k, Math.hypot(x - truth[k][0], y - truth[k][1])]);
  const [errors, before] = [errorOf(run), errorOf(raw)];
  const top = Math.max(1, Math.ceil(Math.max(run.maxError, raw.maxError) * 1.05));
  const gap = fix === 'none' ? run.gap : 0;
  const worst = errors.reduce((a, b) => b[1] > a[1] ? b : a);
  return <Lab caption="The cart drives a square, 40 m on each side, and returns to its start. The dashed route is built up from small scan-to-scan steps. Seeing the start again shows how far off the route is, both in position and in turn.">
    <StagePair>
      <PlotStage formula="Route from above" status={gap < 0.005 ? 'the ends meet' : `ends ${show(gap, 1, 'm')} apart`}><Drawing height={270} maxWidth={440} label={`The worked-out route ends ${show(gap, 1)} metres from the start.`}>{width => { const all = [...run.truth, ...run.estimate]; const [xs, ys] = [0, 1].map(k => all.map(p => p[k])); const [x, y] = evenScale({ x: 18, y: 16, w: width - 36, h: 238 }, [Math.min(...xs), Math.max(...xs)], [Math.min(...ys), Math.max(...ys)]); const path = list => 'M' + list.map(p => `${x(p[0]).toFixed(1)} ${y(p[1]).toFixed(1)}`).join('L'); const end = run.estimate.at(-1); return <>
        <path d={path(run.truth)} fill="none" stroke={tone.ground} strokeWidth="3" /><path d={path(run.estimate)} fill="none" stroke={tone.fault} strokeWidth="2.6" strokeDasharray="7 4" /><circle cx={x(0)} cy={y(0)} r="7" fill={tone.ground} /><circle cx={x(end[0])} cy={y(end[1])} r="7" fill="none" stroke={tone.fault} strokeWidth="2.8" /></>; }}</Drawing><Key><Legend items={[['true route', tone.ground], ['worked-out route', tone.fault]]} /></Key></PlotStage>
      <PlotStage formula="Error along the way" status={`worst ${show(run.maxError, 1, 'm')}`}><Drawing height={270} maxWidth={440} label={`The largest error is ${show(run.maxError, 1)} metres, after ${worst[0]} metres of driving.`}>{width => <FigurePlot x={46} y={34} w={width - 62} h={178} xDomain={[0, 160]} yDomain={[0, top]} xTicks={[0, 40, 80, 120, 160]} yTicks={[0, top / 2, top].map(value => [value, show(value, value % 1 ? 1 : 0)])} xLabel="Distance driven (m)" yLabel="Error (m)">{(px, py) => <>{fix !== 'none' && <Curve points={before} px={px} py={py} tone={c.muted} dash="3 4" width={2} />}<Curve points={errors} px={px} py={py} tone={tone.fault} /><circle cx={px(worst[0])} cy={py(worst[1])} r="6" fill={tone.fault} stroke="var(--plot)" strokeWidth="1.5" /></>}</FigurePlot>}</Drawing>{fix !== 'none' && <Key><Legend items={[['now', tone.fault], ['before the correction', c.muted]]} /></Key>}</PlotStage>
    </StagePair>
    <ControlGroup title="Errors in every 2 m step"><Slider name="Turns too far by" min={0} max={0.3} step={0.02} value={bias} onChange={setBias} format={inUnit('°', 2)} /><Slider name="Measures too long by" min={0} max={5} step={0.5} value={scale} onChange={setScale} format={inUnit('%', 1)} /></ControlGroup>
    <ControlGroup title="Back at the start"><Select name="Correction" value={fix} onChange={setFix} options={fixes} /></ControlGroup>
    <Metrics items={[['Gap at the end', show(gap, 1, 'm')], ['Worst error', show(run.maxError, 1, 'm')], ['Average error', show(run.meanError, 1, 'm')]]} />
  </Lab>;
}
