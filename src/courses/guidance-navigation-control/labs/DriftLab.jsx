import React, { useState } from 'react';
import { biasDrift, driftWithFixes } from './plants.js';
import { c, ControlGroup, Curve, Drawing, FigurePlot, Ground, inUnit, Lab, Label, Legend, Metrics, Playback, PlotStage, RoverSide, samples, Segmented, Slider, StagePair, tone, usePlayhead } from './LabParts.jsx';

const seconds = 30;

function Aisle({ error, time }) {
  return <Drawing height={250} maxWidth={440} label={`The estimate is ${inUnit('metres')(error.position)} ahead of the real cart.`}>
    {width => {
      const span = Math.max(5, Math.ceil(error.position / 5) * 5);
      const s = (width - 96) / span;
      const x = 46;
      return <>
        <Label x={8} y={20} anchor="start" size={13}>{`after ${time.toFixed(0)} s, standing still`}</Label>
        <Ground x1={8} x2={width - 8} y={150} />
        <RoverSide x={x} ground={150} mast={false} />
        <g opacity=".55"><RoverSide x={x + error.position * s} ground={150} mast={false} color={tone.sensed} /></g>
        {error.position > 0.02 && <line x1={x} x2={x + error.position * s} y1="92" y2="92" stroke={tone.fault} strokeWidth="3" />}
        <path d={`M${x} 84V112M${x + error.position * s} 84V112`} stroke={tone.fault} strokeWidth="1.8" />
        <Label x={8} y={72} anchor="start" size={13} tone={tone.fault}>{`position error ${inUnit('m')(error.position)}`}</Label>
        {[0, span / 2, span].map(v => <g key={v}><line x1={x + v * s} x2={x + v * s} y1="164" y2="172" stroke={tone.world} strokeWidth="1.8" /><Label x={x + v * s} y={190} size={13} tone={c.muted} mono>{String(v)}</Label></g>)}
        <Label x={width / 2} y={214} size={13}>metres from the real cart</Label>
        <Label x={width / 2} y={240} size={13} tone={tone.sensed}>faint: where navigation thinks it is</Label>
      </>;
    }}
  </Drawing>;
}

function ErrorTrace({ bias, every, time }) {
  const top = Math.max(1, biasDrift(bias, every || seconds).position) * 1.1;
  const saw = every ? Array.from({ length: seconds / every }, (_, k) => [...samples(t => biasDrift(bias, t - k * every).position, k * every, (k + 1) * every, 30), [(k + 1) * every, 0]]).flat() : samples(t => biasDrift(bias, t).position, 0, seconds);
  return <Drawing height={250} maxWidth={440} label="Position error over thirty seconds">
    {width => <FigurePlot x={52} y={32} w={width - 68} h={166} xDomain={[0, seconds]} yDomain={[0, top]} xTicks={[0, 10, 20, 30]} yTicks={[0, [top / 1.1, (top / 1.1).toFixed(1)]]} yLabel="Position error (m)" xLabel="Time (s)">{(px, py) => <>
      <Curve points={saw} px={px} py={py} tone={tone.fault} width={3} />
      <circle cx={px(time)} cy={py(driftWithFixes(bias, every, time).position)} r="6" fill={tone.fault} stroke={c.plot} strokeWidth="2" />
    </>}</FigurePlot>}
  </Drawing>;
}

export default function DriftLab() {
  const [bias, setBias] = useState(0.02);
  const [every, setEvery] = useState(0);
  const clock = usePlayhead({ duration: seconds, rate: 4, step: 1, initial: 10 });
  const error = driftWithFixes(bias, every, clock.time);
  const worst = biasDrift(bias, every || seconds);
  return <Lab caption="The real cart is standing still. A small constant error in the measured acceleration makes navigation believe it is speeding up. Double the time without a fix and the position error is four times larger. Each fix here is perfect and corrects both position and speed. Real fixes have errors of their own.">
    <StagePair>
      <PlotStage formula="real cart and estimated cart"><Aisle error={error} time={clock.time} /></PlotStage>
      <PlotStage formula="how the error grows"><ErrorTrace {...{ bias, every }} time={clock.time} /></PlotStage>
    </StagePair>
    <Playback clock={clock} stepLabel="Step 1 s" readout={`${inUnit('s', 0)(clock.time)} of 30 s`} />
    <Segmented label="Position fixes" value={every} onChange={setEvery} options={[[0, 'None'], [15, 'Every 15 s'], [5, 'Every 5 s']]} />
    <ControlGroup title="Accelerometer">
      <Slider name="Acceleration bias" value={bias} min={0} max={0.1} step={0.01} onChange={setBias} format={inUnit('m/s²')} />
    </ControlGroup>
    <Legend items={[['Real cart', tone.body], ['Estimated cart', tone.sensed], ['Position error', tone.fault]]} />
    <Metrics items={[['Speed error now', inUnit('m/s')(error.speed)], ['Position error now', inUnit('m')(error.position)], ['Largest error in the run', inUnit('m')(worst.position)]]} />
  </Lab>;
}
