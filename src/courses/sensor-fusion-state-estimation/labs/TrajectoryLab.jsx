import React, { useMemo, useState } from 'react';
import { Axes, Legend, Metrics, Slider, color, fixed } from '../../../components/lab/PlotKit.jsx';
import { contour95, covarianceEllipse } from './covariance.js';
import { cartTrajectory, duration, outageEpochs, trajectoryMetrics, velocitySpread } from './trajectory.js';

const metres = value => fixed(value, 2) + ' m';
const screenPoints = (points, x, y) =>
  points.map(([east, north]) => [x(east), y(north)].join(',')).join(' ');

function mapAxes(records) {
  const points = records.flatMap(({ truth, observation, positionOnly, velocityAided }) => {
    const bounds = [positionOnly, velocityAided].flatMap(({ position, covariance }) => {
      const eastRadius = Math.sqrt(contour95 * covariance[0]);
      const northRadius = Math.sqrt(contour95 * covariance[2]);
      return [
        [position[0] - eastRadius, position[1] - northRadius],
        [position[0] + eastRadius, position[1] + northRadius],
      ];
    });
    return observation ? [truth, observation, ...bounds] : [truth, ...bounds];
  });
  const extrema = [0, 1].map(axis => {
    const positions = points.map(point => point[axis]);
    return [Math.min(...positions), Math.max(...positions)];
  });
  const range = Math.max(...extrema.map(([min, max]) => max - min));
  const step = range <= 36 ? 10 : 20;
  const divisions = Math.ceil(range / step) + 1;
  return extrema.map(([min]) => {
    const lower = Math.floor(min / step) * step;
    const domain = [lower, lower + divisions * step];
    const ticks = Array.from({ length: divisions + 1 }, (_, index) => lower + index * step);
    return { domain, ticks };
  });
}

function coverageText({ count, inside }) {
  return count ? inside + ' of ' + count : '—';
}

export default function TrajectoryLab({ initialEpoch = 12, initialOutage = false, diagnostics = false }) {
  const [epoch, setEpoch] = useState(initialEpoch);
  const [positionSpread, setPositionSpread] = useState(2);
  const [accelerationSpread, setAccelerationSpread] = useState(0.2);
  const [outage, setOutage] = useState(initialOutage);
  const [seed, setSeed] = useState(11);
  const records = useMemo(() => cartTrajectory({ positionSpread, accelerationSpread, outage, seed }),
    [positionSpread, accelerationSpread, outage, seed]);
  const [eastAxis, northAxis] = useMemo(() => mapAxes(records), [records]);
  const visible = records.slice(0, epoch + 1);
  const current = records[epoch];
  const positionEllipse = covarianceEllipse(current.positionOnly.position, current.positionOnly.covariance);
  const aidedEllipse = covarianceEllipse(current.velocityAided.position, current.velocityAided.covariance);
  const positionStats = trajectoryMetrics(visible, 'positionOnly');
  const aidedStats = trajectoryMetrics(visible, 'velocityAided');
  return <div className="extra-lab">
    <Slider name="Epoch" value={epoch} min={0} max={duration} onChange={setEpoch} format={value => value + ' s'} />
    <Slider name="Position sensor spread" value={positionSpread} min={0.5} max={5} step={0.1} onChange={setPositionSpread} format={value => fixed(value) + ' m'} />
    <Slider name="Process acceleration spread" value={accelerationSpread} min={0} max={0.8} step={0.05} onChange={setAccelerationSpread} format={value => fixed(value, 2) + ' m/s²'} />
    <Slider name="Noise seed" value={seed} min={11} max={40} onChange={setSeed} />
    <label>
      <input type="checkbox" checked={outage} onChange={event => setOutage(event.target.checked)} />
      {' Position outage (' + outageEpochs.join('–') + ' s)'}
    </label>
    <Axes square label={'Survey cart trajectory through ' + epoch + ' seconds with current Gaussian position ellipses'}
      xLabel="East (m)" yLabel="North (m)" xTicks={eastAxis.ticks} yTicks={northAxis.ticks}
      xDomain={eastAxis.domain} yDomain={northAxis.domain}>
      {(x, y) => <>
        <polyline points={screenPoints(visible.map(record => record.truth), x, y)} fill="none" stroke="var(--text)" strokeDasharray="2 4" strokeWidth="1.6" />
        {visible.map(({ epoch: time, observation }) => observation && <circle key={time}
          cx={x(observation[0])} cy={y(observation[1])} r="2.6" fill="none" stroke={color.muted} />)}
        <polyline points={screenPoints(visible.map(record => record.positionOnly.position), x, y)}
          fill="none" stroke={color.amber} strokeDasharray="5 3" strokeWidth="1.7" />
        <polyline points={screenPoints(visible.map(record => record.velocityAided.position), x, y)}
          fill="none" stroke={color.lime} strokeWidth="1.9" />
        <polygon points={screenPoints(positionEllipse.points, x, y)} fill="none" stroke={color.amber}
          strokeDasharray="5 3" strokeWidth="1.5" />
        <polygon points={screenPoints(aidedEllipse.points, x, y)} fill={color.lime} fillOpacity="0.08"
          stroke={color.lime} strokeWidth="1.8" />
        <circle cx={x(current.truth[0])} cy={y(current.truth[1])} r="3" fill="var(--text)" />
      </>}
    </Axes>
    <Legend items={[
      ['Simulated truth (dotted)', 'var(--text)'],
      ['Position fixes (rings)', color.muted],
      ['Position-only filter (dashed)', color.amber],
      ['Velocity-aided filter (solid)', color.lime],
    ]} />
    <Metrics items={[
      ['Position fix at epoch', current.observation ? 'Available' : 'None'],
      ['Velocity fix at epoch', current.velocityObservation ? 'Available' : 'None'],
      ['Position-only error', metres(current.positionOnly.error)],
      ['Velocity-aided error', metres(current.velocityAided.error)],
      ['East velocity correction from the position fix', current.eastVelocityCorrection === null ? 'No position update'
        : fixed(current.eastVelocityCorrection, 2) + ' m/s'],
      ...(diagnostics ? [
        ['Position-only position NEES', fixed(current.positionOnly.nees, 2)],
        ['Velocity-aided position NEES', fixed(current.velocityAided.nees, 2)],
        ['Position-only innovation NIS', current.positionNis === null ? '—' : fixed(current.positionNis, 2)],
        ['Position-only path RMSE', positionStats.rmse === null ? '—' : metres(positionStats.rmse)],
        ['Velocity-aided path RMSE', aidedStats.rmse === null ? '—' : metres(aidedStats.rmse)],
        ['Position-only within ellipse', coverageText(positionStats)],
        ['Velocity-aided within ellipse', coverageText(aidedStats)],
      ] : []),
    ]} />
    <p>Time is measured from simulation start in a fixed east–north map. Each axis has a position (m) and velocity (m/s) state. At 0 s both filters start with zero means, independent axes, a position standard deviation of 3 m and a velocity standard deviation of 2 m/s. Position and velocity observations measure the corresponding map components directly. Position fixes arrive each second from 1 s onward outside the selected outage. The aided filter also receives map velocity every 2 s with {velocitySpread} m/s spread per axis. Noise draws are independent and Gaussian. The cart turns from 10 s through 15 s. The prediction covariance assumes an independent acceleration draw for each one-second interval and axis. The lines show constant-velocity estimates and the loops show nominal 95% position regions at the selected epoch. Path metrics summarise epochs 1 s through the selected epoch on this trajectory.</p>
  </div>;
}
