import React, { useMemo, useState } from 'react';
import { contour95 } from './covariance.js';
import { cartTrajectory, duration, outageEpochs, trajectoryMetrics } from './trajectory.js';
import { c, ChipToggle, ControlGroup, Curve, Dots, Drawing, Ellipse, FigurePlot, inUnit, Lab, Label, Legend, Metrics, Playback, PlotStage, RoverTop, Slider, tone, usePlayhead } from './LabParts.jsx';

const metres = inUnit('m');
const filters = [['positionOnly', tone.before, '6 4'], ['velocityAided', tone.after, undefined]];

// Every point and ellipse of the whole run stays in view, so the map does not rescale while it plays.
function bounds(records) {
  const points = records.flatMap(({ truth, observation, positionOnly, velocityAided }) => [truth, ...(observation ? [observation] : []),
    ...[positionOnly, velocityAided].flatMap(({ position, covariance }) => [-1, 1].map(side => [position[0] + side * Math.sqrt(contour95 * covariance[0]), position[1] + side * Math.sqrt(contour95 * covariance[2])]))]);
  return [0, 1].map(axis => [Math.min(...points.map(point => point[axis])), Math.max(...points.map(point => point[axis]))]);
}

function MapView({ records, epoch, outage }) {
  const [[west, east], [south, north]] = useMemo(() => bounds(records), [records]);
  const seen = records.slice(0, epoch + 1);
  const now = records[epoch];
  const before = records[Math.max(0, epoch - 1)].truth;
  const ahead = records[Math.min(duration, epoch + 1)].truth;
  const heading = Math.atan2(ahead[1] - before[1], ahead[0] - before[0]) * 180 / Math.PI;
  return <Drawing height={width => Math.max(270, Math.min(400, width * 0.72))} maxWidth={640} label={'Survey cart trajectory through ' + epoch + ' seconds with current Gaussian position ellipses'}>
    {(width, height) => {
      const s = Math.min((width - 24) / (east - west), (height - 76) / (north - south));
      const at = ([e, n]) => [width / 2 + (e - (west + east) / 2) * s, 34 + (height - 76) / 2 - (n - (south + north) / 2) * s];
      const px = e => at([e, 0])[0];
      const py = n => at([0, n])[1];
      const bar = east - west > 45 ? 10 : 5;
      return <>
        <Curve points={records.map(record => record.truth)} px={px} py={py} tone={c.grid} width={6} />
        <Curve points={[...seen.map(record => record.truth), now.truth]} px={px} py={py} tone={tone.truth} width={2.4} />
        <Dots points={seen.filter(record => record.observation).map(record => at(record.observation))} color={tone.reading} r={3.2} hollow />
        {filters.map(([key, color, dash]) => <g key={key}>
          <Curve points={[...seen.map(record => record[key].position), now[key].position]} px={px} py={py} tone={color} dash={dash} width={2.2} />
          <Ellipse cx={px(now[key].position[0])} cy={py(now[key].position[1])} covariance={now[key].covariance} scale={s} color={color} dash={dash} width={2.4} />
        </g>)}
        <RoverTop x={px(now.truth[0])} y={py(now.truth[1])} heading={heading} scale={0.55} />
        <Label x={10} y={20} anchor="start" size={13} tone={outage && epoch >= outageEpochs[0] && epoch <= outageEpochs[1] ? tone.fault : c.muted}>{epoch === 0 ? 'before the first reading' : now.observation ? 'position fix received' : 'no position fix'}</Label>
        <path d={`M12 ${height - 20}h${bar * s}M12 ${height - 25}v10M${12 + bar * s} ${height - 25}v10`} stroke={c.ink} strokeWidth="2" /><Label x={20 + bar * s} y={height - 15} anchor="start" size={13}>{`${bar} m`}</Label><Label x={width - 10} y={height - 15} anchor="end" size={13} tone={c.muted}>north is up</Label>
      </>;
    }}
  </Drawing>;
}

function Gap({ px, h, outage, y = 32 }) {
  return outage ? <rect x={px(outageEpochs[0] - 0.5)} y={y} width={px(outageEpochs[1] + 0.5) - px(outageEpochs[0] - 0.5)} height={h} fill={tone.limit} fillOpacity=".16" /> : null;
}

function SpreadPlot({ records, epoch, outage }) {
  const spread = record => Math.sqrt(contour95 * record.covariance[0]);
  const top = Math.ceil(Math.max(...records.slice(1).map(record => spread(record.positionOnly))));
  return <Drawing height={220} maxWidth={640} label="Half-width of each 95% ellipse over time">
    {width => <FigurePlot x={42} y={32} w={width - 58} h={136} xDomain={[0, duration]} yDomain={[0, top]} xTicks={[0, 6, 12, 18, 24]} yTicks={[0, top]} yLabel="95% half-width, east (m)" xLabel="Time (s)">{(px, py) => <>
      <Gap px={px} h={136} outage={outage} />
      {filters.map(([key, color, dash]) => <g key={key}><Curve points={records.slice(1).map(record => [record.epoch, spread(record[key])])} px={px} py={py} tone={color} dash={dash} width={2.6} />{epoch > 0 && <circle cx={px(epoch)} cy={py(spread(records[epoch][key]))} r="5.5" fill={color} stroke={c.plot} strokeWidth="2" />}</g>)}
    </>}</FigurePlot>}
  </Drawing>;
}

function NeesPlot({ records, epoch, outage }) {
  const top = 12;
  const cut = filters.some(([key]) => records.slice(1).some(record => record[key].nees > top));
  return <Drawing height={236} maxWidth={640} label="Position NEES of each filter over time, with the 95% limit at 5.99">
    {width => <FigurePlot x={42} y={32} w={width - 58} h={150} xDomain={[0, duration]} yDomain={[0, top]} xTicks={[0, 6, 12, 18, 24]} yTicks={[0, 6, 12]} yLabel="Position NEES" xLabel="Time (s)">{(px, py) => <>
      <Gap px={px} h={150} outage={outage} />
      <path d={`M${px(0)} ${py(contour95)}H${px(duration)}`} stroke={tone.limit} strokeWidth="2.2" />
      <Label x={px(0.4)} y={py(contour95) - 7} anchor="start" size={13} tone={tone.limit}>95% limit</Label>
      {cut && <Label x={width - 16} y={22} anchor="end" size={13} tone={tone.fault}>arrow: above 12</Label>}
      {filters.map(([key, color, dash]) => <g key={key}><Curve points={records.slice(1).map(record => [record.epoch, Math.min(top, record[key].nees)])} px={px} py={py} tone={color} dash={dash} width={2.2} />
        {records.slice(1, epoch + 1).filter(record => record[key].nees > contour95).map(record => record[key].nees > top
          ? <path key={record.epoch} d={`M${px(record.epoch)} ${py(top) - 6}l6 10h-12z`} fill={tone.fault} />
          : <circle key={record.epoch} cx={px(record.epoch)} cy={py(record[key].nees)} r="4.6" fill={tone.fault} />)}
        {epoch > 0 && records[epoch][key].nees <= top && <circle cx={px(epoch)} cy={py(records[epoch][key].nees)} r="5.5" fill={color} stroke={c.plot} strokeWidth="2" />}</g>)}
    </>}</FigurePlot>}
  </Drawing>;
}

const share = ({ count, inside }) => count ? `${inside} of ${count}` : 'Not started';

export default function TrajectoryLab({ initialEpoch = 12, initialOutage = false, diagnostics = false }) {
  const [positionSpread, setPositionSpread] = useState(2);
  const [accelerationSpread, setAccelerationSpread] = useState(0.2);
  const [outage, setOutage] = useState(initialOutage);
  const [seed, setSeed] = useState(11);
  const clock = usePlayhead({ duration, rate: 3, step: 1, initial: initialEpoch });
  const epoch = Math.min(duration, Math.floor(clock.time + 1e-6));
  const records = useMemo(() => cartTrajectory({ positionSpread, accelerationSpread, outage, seed }), [positionSpread, accelerationSpread, outage, seed]);
  const now = records[epoch];
  const [plain, aided] = filters.map(([key]) => trajectoryMetrics(records.slice(0, epoch + 1), key));
  return <Lab caption={diagnostics
    ? 'NEES compares the position error with the uncertainty each filter claimed. Points above the 95% limit lie outside the ellipse. The moments of one run depend on each other, so a count from one run describes that run and does not prove a rate.'
    : 'Both filters get the same position fixes. The second also reads velocity every 2 s, and those readings continue through the outage. Watch how fast each ellipse grows without fixes and how quickly it shrinks when they return.'}>
    <PlotStage formula="seen from above" status={outage ? 'fixes missing 10 to 15 s' : undefined} tone="signal"><MapView {...{ records, epoch, outage }} /></PlotStage>
    <Playback clock={clock} stepLabel="Step 1 s" readout={`${epoch} of ${duration} s`} />
    <PlotStage formula={diagnostics ? 'error compared with the claim' : 'how unsure each filter is'}>{diagnostics ? <NeesPlot {...{ records, epoch, outage }} /> : <SpreadPlot {...{ records, epoch, outage }} />}</PlotStage>
    <Legend items={[['Real cart', tone.truth], ['Position fixes', tone.reading], ['Position-only filter', tone.before, 'dashed'], ['Velocity-aided filter', tone.after]]} />
    <ChipToggle label="Position outage from 10 s to 15 s" checked={outage} onChange={setOutage} />
    <ControlGroup title="Sensor and motion model">
      <Slider name="Position sensor spread" value={positionSpread} min={0.5} max={5} step={0.5} onChange={setPositionSpread} format={inUnit('m', 1)} />
      <Slider name="Assumed push spread" value={accelerationSpread} min={0} max={0.8} step={0.1} onChange={setAccelerationSpread} format={inUnit('m/s²', 1)} />
      <Slider name="Noise seed" value={seed} min={11} max={40} onChange={setSeed} />
    </ControlGroup>
    <Metrics items={diagnostics ? [
      ['Position-only NEES', now.positionOnly.nees.toFixed(2)], ['Velocity-aided NEES', now.velocityAided.nees.toFixed(2)],
      ['Position-only NIS', now.positionNis === null ? 'No position fix' : now.positionNis.toFixed(2)],
      ['Position-only RMSE so far', plain.rmse === null ? 'Not started' : metres(plain.rmse)], ['Velocity-aided RMSE so far', aided.rmse === null ? 'Not started' : metres(aided.rmse)],
      ['Position-only inside ellipse', share(plain)], ['Velocity-aided inside ellipse', share(aided)],
    ] : [['Position-only error', metres(now.positionOnly.error)], ['Velocity-aided error', metres(now.velocityAided.error)]]} />
  </Lab>;
}
