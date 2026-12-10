import React, { useMemo, useState } from 'react';
import { Axes, Metrics } from '../../../components/lab/PlotKit.jsx';
import { Choice, Controls, DataTable, Lab, Mark, Range, Trace, metres, muted, noise, primary, secondary } from './LabParts.jsx';
import { applyPose, icpProblem, icpScenes, loopDrift, poseError, runIcp } from './registration-models.js';

const names = Object.fromEntries(Object.entries(icpScenes).map(([key, value]) => [key, value.name]));

export function IcpLab({ initialScene = 'corner', initialMethod = 'point', initialShift = 1 }) {
  const [scene, setScene] = useState(initialScene);
  const [yaw, setYaw] = useState(15);
  const [shift, setShift] = useState(initialShift);
  const [method, setMethod] = useState(initialMethod);
  const [gate, setGate] = useState(3);
  const [iteration, setIteration] = useState(initialScene === 'corridor' ? 20 : 0);
  const { source, target, truth } = useMemo(() => icpProblem(scene, yaw, shift), [scene, yaw, shift]);
  const history = useMemo(() => runIcp({ source, target, method, maxDistance: gate }), [source, target, method, gate]);
  const current = history[Math.min(iteration, history.length - 1)];
  const moved = applyPose(source, current.pose);
  const error = poseError(current.pose, truth);
  const livePairs = new Set(current.pairs.map(pair => pair.sourceIndex));
  const bound = Math.max(8, Math.ceil(Math.max(...[...moved, ...target].flatMap(([x, y]) => [Math.abs(x - 4), Math.abs(y - 2)]))));
  const maxError = Math.max(0.2, Math.ceil(Math.max(...history.map(row => row.rmse ?? 0)) * 10) / 10);
  const valid = history.filter(row => row.rmse !== null);
  const iterationText = current.iteration === iteration ? String(iteration) : iteration + ' (last result ' + current.iteration + ')';
  return <Lab frame="Local east/north plan view in metres · fixed target defines the reference"
    note="Two-dimensional rigid fit with deterministic noise and at most 20 iterations. Trimming keeps about 80% of gated pairs. Point-to-plane uses a damped small-motion fit to limit steps driven by noisy normals. The chart shows straight-line gaps between pairs. The plane residual measures only the component across the wall.">
    <Controls>
      <Choice label="Scene geometry" value={scene} set={setScene} options={names} />
      <Choice label="Fit method" value={method} set={setMethod} options={{ point: 'Point-to-point', trimmed: 'Point-to-point, 20% trim', plane: 'Point-to-plane' }} />
      <Range label="Initial source yaw" value={yaw} set={setYaw} min={-45} max={45} step={5} unit="°" />
      <Range label="Initial source shift" value={shift} set={setShift} min={-3} max={3} step={0.5} unit="m" />
      <Range label="Maximum pair distance" value={gate} set={setGate} min={0.05} max={5} step={0.05} unit="m" />
      <Range label="Inspect iteration" value={iteration} set={setIteration} min={0} max={20} />
    </Controls>
    <div className="lidar-buttons">
      <button type="button" className="button" disabled={iteration === 0}
        onClick={() => setIteration(Math.max(0, current.iteration - 1))}>Previous iteration</button>
      <button type="button" className="button" disabled={current.iteration === history.length - 1}
        onClick={() => setIteration(current.iteration + 1)}>Next iteration</button>
    </div>
    <Axes square label="Target rings, source diamonds, dashed pairs and rejected crosses"
      xLabel="East (m)" yLabel="North (m)" xDomain={[4 - bound, 4 + bound]} yDomain={[2 - bound, 2 + bound]}
      xTicks={[4 - bound, 4, 4 + bound]} yTicks={[2 - bound, 2, 2 + bound]}>
      {(x, y) => <>
        {current.pairs.map(({ point, index, sourceIndex }) => <line key={sourceIndex}
          x1={x(point[0])} y1={y(point[1])} x2={x(target[index][0])} y2={y(target[index][1])}
          stroke={muted} strokeDasharray="3 3" />)}
        {target.map(([a, b], i) => <Mark key={i} x={x(a)} y={y(b)} tone={secondary} size={2.3} open />)}
        {moved.map(([a, b], i) => <Mark key={i} x={x(a)} y={y(b)} tone={livePairs.has(i) ? primary : noise}
          shape={livePairs.has(i) ? 'diamond' : 'cross'} size={2.5} />)}
      </>}
    </Axes>
    <Axes responsive label="Inlier pair RMSE by iteration and selected iteration"
      xLabel="Iteration" yLabel="Pair RMSE (m)" xDomain={[0, 20]} yDomain={[0, maxError]}
      xTicks={[0, 5, 10, 15, 20]} yTicks={[0, Number((maxError / 2).toFixed(2)), maxError]}>
      {(x, y, top, bottom) => <>
        <Trace values={valid.map(entry => [entry.iteration, entry.rmse])} x={x} y={y} />
        <line x1={x(current.iteration)} x2={x(current.iteration)} y1={top} y2={bottom} stroke={muted} strokeDasharray="3 4" />
        {current.rmse !== null && <Mark x={x(current.iteration)} y={y(current.rmse)} shape="diamond" tone={secondary} />}
      </>}
    </Axes>
    <Metrics items={[
      ['Iteration', iterationText], ['Pair RMSE', current.rmse === null ? 'No inlier pairs' : metres(current.rmse)],
      ...(method === 'plane' ? [['Point-to-plane RMSE', current.planeRmse === null ? 'No inlier pairs' : metres(current.planeRmse)]] : []),
      ['Matched / rejected', current.used + ' / ' + current.rejected],
      ['Estimated translation', current.pose.tx.toFixed(2) + ', ' + current.pose.ty.toFixed(2) + ' m'],
      ['Estimated yaw', (current.pose.theta * 180 / Math.PI).toFixed(1) + '°'],
      ['Shift error against truth', metres(error.shift)], ['Yaw error against truth', error.angleDeg.toFixed(1) + '°'], ['Status', current.status],
    ]} />
    <DataTable title="Inspect iteration convergence log" headers={['Iteration', 'RMSE (m)', 'East shift (m)', 'North shift (m)', 'Yaw (°)', 'Pairs', 'Status']}
      rows={history.map(row => [row.iteration, row.rmse === null ? 'No inliers' : row.rmse.toFixed(4), row.pose.tx.toFixed(3),
        row.pose.ty.toFixed(3), (row.pose.theta * 180 / Math.PI).toFixed(2), row.used, row.status])} />
  </Lab>;
}

export function SlamLab() {
  const [steps, setSteps] = useState(20);
  const [bias, setBias] = useState(0.25);
  const [scale, setScale] = useState(1);
  const [closure, setClosure] = useState('off');
  const result = loopDrift({ stepM: 40 / steps, headingBiasDeg: bias, scaleErrorPct: scale, closeLoop: closure === 'on' });
  const bound = Math.ceil(Math.max(25, ...result.rawEstimate.flatMap(point => point.map(value => Math.abs(value - 20)))) / 5) * 5;
  const end = result.estimate.at(-1);
  return <Lab frame="Local map, east and north in metres · square route starting at a surveyed mark"
    note="Step length and heading have fixed synthetic biases. Loop closure distributes the endpoint offset in proportion to progress. A real pose graph weights multiple observations and can correct angular errors too.">
    <Controls>
      <Range label="Odometry steps per side" value={steps} set={setSteps} min={4} max={40} unit="steps" />
      <Range label="Heading bias per step" value={bias} set={setBias} min={-0.75} max={0.75} step={0.05} unit="°" />
      <Range label="Distance scale error" value={scale} set={setScale} min={-10} max={10} step={0.5} unit="%" />
      <Choice label="Loop closure" value={closure} set={setClosure} options={{ off: 'Open estimate', on: 'Apply endpoint constraint' }} />
    </Controls>
    <Axes square label="Reference route dashed, raw path dotted and displayed path solid"
      xLabel="East (m)" yLabel="North (m)" xDomain={[20 - bound, 20 + bound]} yDomain={[20 - bound, 20 + bound]}
      xTicks={[20 - bound, 20, 20 + bound]} yTicks={[20 - bound, 20, 20 + bound]}>
      {(x, y) => <>
        {closure === 'on' && <Trace values={result.rawEstimate} x={x} y={y} tone={muted} dash="2 4" />}
        <Trace values={result.estimate} x={x} y={y} />
        <Trace values={result.truth} x={x} y={y} tone={secondary} dash="6 4" />
        <Mark x={x(end[0])} y={y(end[1])} shape="diamond" tone={primary} />
      </>}
    </Axes>
    <Metrics items={[
      ['Route length', metres(result.pathLength)], ['Raw endpoint gap', metres(result.gap)],
      ['Displayed endpoint gap', metres(Math.hypot(...end))], ['Largest position error', metres(result.maxError)],
    ]} />
    <DataTable title="Inspect poses at route corners" headers={['Step', 'Reference E, N (m)', 'Raw E, N (m)', 'Displayed E, N (m)']}
      rows={[0, steps, 2 * steps, 3 * steps, 4 * steps].map(i => [i, ...[result.truth[i], result.rawEstimate[i], result.estimate[i]]
        .map(pair => pair.map(value => value.toFixed(3)).join(', '))])} />
  </Lab>;
}
