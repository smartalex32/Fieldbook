import React, { useState } from 'react';
import { predictAxis } from './trajectory.js';
import { Arrow, c, ControlGroup, Drawing, Ellipse, inUnit, Lab, Label, Legend, Metrics, Playback, PlotStage, RoverSide, Slider, StagePair, tone, usePlayhead } from './LabParts.jsx';

const start = [5, 2];

function RailView({ mean, spread, time }) {
  return <Drawing height={250} maxWidth={440} label={`After ${time.toFixed(1)} seconds the cart is expected at ${mean.toFixed(1)} metres, give or take ${spread.toFixed(2)} metres.`}>
    {width => {
      const s = (width - 40) / 22;
      const at = metre => 20 + (metre + 1) * s;
      const [low, high] = [Math.max(4, at(mean - spread)), Math.min(width - 4, at(mean + spread))];
      return <>
        <Label x={10} y={22} anchor="start" size={13}>{`${inUnit('s', 1)(time)} after the last reading`}</Label>
        <rect x={low} y="52" width={high - low} height="108" fill={tone.before} fillOpacity=".22" /><path d={`M${low} 52V160M${high} 52V160`} stroke={tone.before} strokeWidth="2.2" />
        <path d={`M6 160H${width - 6}`} stroke={tone.world} strokeWidth="3" />
        {[0, 5, 10, 15, 20].map(v => <g key={v}><path d={`M${at(v)} 160v7`} stroke={tone.world} strokeWidth="2" /><Label x={at(v)} y={184} size={13} weight={500} tone={c.muted} mono>{String(v)}</Label></g>)}
        <RoverSide x={at(mean)} ground={160} mast={false} scale={0.6} />
        <Label x={width / 2} y={206} size={13}>Position (m)</Label><Label x={width / 2} y={234} size={13} tone={tone.before}>{`${inUnit('m')(mean)}, give or take ${inUnit('m')(spread)}`}</Label>
      </>;
    }}
  </Drawing>;
}

function Joint({ covariance }) {
  return <Drawing height={250} maxWidth={440} label={`Position and velocity errors with a covariance of ${covariance[1].toFixed(2)}`}>
    {width => {
      const [cx, cy] = [width / 2, 126];
      const [sx, sy] = [(width / 2 - 14) / 6.6, 40];
      // One-standard-deviation contour, drawn with its own scale on each axis.
      const [p, q, r] = covariance;
      const scaled = [p * sx * sx, q * sx * sy, r * sy * sy];
      return <>
        <Arrow x1={10} y1={cy} x2={width - 8} y2={cy} width={1.4} /><Arrow x1={cx} y1={216} x2={cx} y2={30} width={1.4} />
        <Ellipse cx={cx} cy={cy} covariance={scaled} scale={1} level={1} color={tone.before} width={3} />
        <Label x={cx + 8} y={26} anchor="start" size={13} tone={c.muted}>velocity error</Label><Label x={width - 8} y={cy + 19} anchor="end" size={13} tone={c.muted}>position error</Label>
        {[-5, 5].map(v => <g key={v}><path d={`M${cx + v * sx} ${cy - 4}v8`} stroke={tone.world} strokeWidth="2" /><Label x={cx + v * sx} y={cy - 10} size={13} weight={500} tone={c.muted} mono>{String(v).replace('-', '−')}</Label></g>)}
        <Label x={cx} y={240} size={13}>{q < 0.005 ? 'no link' : 'farther along goes with faster'}</Label>
      </>;
    }}
  </Drawing>;
}

function explain(velocitySpread, push) {
  if (velocitySpread > 0) return 'The band widens because the speed is uncertain. At the same time the ellipse starts to lean: a cart that is faster than expected is also farther along than expected.';
  if (push > 0) return 'The starting speed is known exactly, but a random push can change it on the way. That widens the band and makes the ellipse lean.';
  return 'The speed is known exactly, so the band keeps its width. The ellipse is flat, because the velocity has no error to link to the position.';
}

export default function PredictLab() {
  const [position, setPosition] = useState(1);
  const [velocity, setVelocity] = useState(0.5);
  const [push, setPush] = useState(0);
  const clock = usePlayhead({ duration: 4, rate: 1, step: 0.5, initial: 2 });
  const next = predictAxis({ mean: start, covariance: [position ** 2, 0, velocity ** 2] }, clock.time, push);
  const [p, q, r] = next.covariance;
  return <Lab caption={`Nothing is measured while the clock runs. ${explain(velocity, push)}`}>
    <StagePair>
      <PlotStage formula="where the cart should be"><RailView mean={next.mean[0]} spread={Math.sqrt(p)} time={clock.time} /></PlotStage>
      <PlotStage formula="how the two errors are linked"><Joint covariance={next.covariance} /></PlotStage>
    </StagePair>
    <Playback clock={clock} stepLabel="Step 0.5 s" readout={`${inUnit('s', 1)(clock.time)} of 4 s`} />
    <Legend items={[['Cart at the expected place', tone.truth], ['One standard deviation', tone.before]]} />
    <ControlGroup title="Sources of doubt">
      <Slider name="Position spread" value={position} min={0} max={2} step={0.5} onChange={setPosition} format={inUnit('m', 1)} />
      <Slider name="Velocity spread" value={velocity} min={0} max={1} step={0.25} onChange={setVelocity} format={inUnit('m/s')} />
      <Slider name="Random push" value={push} min={0} max={0.5} step={0.1} onChange={setPush} format={inUnit('m/s²', 1)} />
    </ControlGroup>
    <Metrics items={[['Position variance', inUnit('m²')(p)], ['Position–velocity covariance', inUnit('m²/s')(q)], ['Velocity variance', inUnit('m²/s²')(r)]]} />
  </Lab>;
}
