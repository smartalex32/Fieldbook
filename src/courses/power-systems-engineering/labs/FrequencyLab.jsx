import React, { useState } from 'react';
import { frequencyStep } from './steady-state.js';
import { Arrow, c, ControlGroup, Curve, Drawing, FigurePlot, headFor, Lab, Legend, Mark, Metrics, Note, Playback, PlotStage, samples, signed, Slider, StagePair, tone, usePlayhead } from './LabParts.jsx';

const span = 6;
const damping = 5;

function Wheel({ hz, give, take, time }) {
  const gap = give - take;
  return <Drawing height={250} maxWidth={440} label={`Turbines give ${give.toFixed(1)} megawatts and loads take ${take.toFixed(1)} megawatts. The frequency is ${hz.toFixed(2)} hertz.`}>
    {width => {
      const [x, y, r] = [width / 2, 112, 48];
      return <>
        <circle cx={x} cy={y} r={r} fill={c.axis} fillOpacity=".12" stroke={c.axis} strokeWidth="4" />
        {[0, 60, 120].map(at => { const a = (at + time * 150) * Math.PI / 180; const [dx, dy] = [r * Math.cos(a), r * Math.sin(a)]; return <path key={at} d={`M${x - dx} ${y - dy}L${x + dx} ${y + dy}`} stroke={c.axis} strokeWidth="3" />; })}
        <circle cx={x} cy={y} r="7" fill={c.ink} />
        <Arrow x1={10} x2={x - r - 8} y1={y} y2={y} color={tone.active} width={Math.max(2, (give - 80) / 5)} head={headFor((give - 80) / 5)} /><Arrow x1={x + r + 8} x2={width - 8} y1={y} y2={y} color={tone.fault} width={Math.max(2, (take - 80) / 5)} head={headFor((take - 80) / 5)} />
        <Mark x={(x - r) / 2} y={y - 24} color={tone.active}>turbines</Mark><Mark x={width - (x - r) / 2} y={y - 24} color={tone.fault}>loads</Mark>
        <Mark x={(x - r) / 2} y={y + 28}>{give.toFixed(1)}</Mark><Mark x={width - (x - r) / 2} y={y + 28}>{take.toFixed(1)}</Mark>
        <Mark x={x} y={42}>{`${hz.toFixed(2)} Hz`}</Mark>
        <Note x={x} y={194}>{gap < -0.05 ? `${(-gap).toFixed(1)} MW comes out of the spin,` : 'the two sides match,'}</Note><Note x={x} y={212}>{gap < -0.05 ? 'so the wheel slows down' : 'so the speed stays the same'}</Note><Mark x={x} y={238}>power in MW</Mark>
      </>;
    }}
  </Drawing>;
}

function Trace({ response, time }) {
  const floor = response.equilibriumHz < 59.45 ? Math.floor(response.equilibriumHz * 2) / 2 : 59.4;
  const middle = floor === 59.4 ? 59.7 : (floor + 60) / 2;
  const slopeEnd = response.initialRateHzPerSecond ? Math.min(1.5, (60 - floor) / -response.initialRateHzPerSecond) : 0;
  return <Drawing height={250} maxWidth={440} label={`Frequency over time. It falls from 60 hertz and settles at ${response.equilibriumHz.toFixed(2)} hertz.`}>
    {width => <FigurePlot x={56} y={34} w={width - 72} h={160} xDomain={[0, span]} yDomain={[floor, 60.05]} xTicks={[0, 2, 4, 6]} yTicks={[[60, '60.0'], [middle, middle.toFixed(middle * 10 % 1 ? 2 : 1)], [floor, floor.toFixed(1)]]} xLabel="Time after the step (s)" yLabel="Frequency (Hz)">{(px, py) => <>
      <path d={`M${px(0)} ${py(response.equilibriumHz)}H${px(span)}`} stroke={tone.active} strokeWidth="2.2" strokeDasharray="7 4" />
      {slopeEnd > 0 && <path d={`M${px(0)} ${py(60)}L${px(slopeEnd)} ${py(60 + slopeEnd * response.initialRateHzPerSecond)}`} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="4 4" />}
      <Curve points={samples(response.hzAt, 0, span, 160)} px={px} py={py} tone={tone.voltage} width={3.4} />
      <path d={`M${px(time)} ${py(60.05)}V${py(floor)}`} stroke={c.ink} strokeWidth="1.4" strokeDasharray="4 3" /><circle cx={px(time)} cy={py(response.hzAt(time))} r="6" fill={tone.voltage} />
    </>}</FigurePlot>}
  </Drawing>;
}

export default function FrequencyLab() {
  const [stepMw, setStepMw] = useState(10);
  const [inertia, setInertia] = useState(5);
  const [gain, setGain] = useState(20);
  const clock = usePlayhead({ duration: span, rate: 0.75, step: 0.25 });
  const response = frequencyStep(stepMw, inertia, gain);
  const hz = response.hzAt(clock.time);
  return <Lab caption="Before the step, supply and demand are both 100 MW. As the frequency falls, the generators add power and some loads take slightly less. The fall ends when the two sides match again. The wheel stands for every spinning machine on the grid, and its turning is slowed for the eye.">
    <StagePair>
      <PlotStage formula="power in and out"><Wheel hz={hz} give={100 + gain * (60 - hz)} take={100 + stepMw - damping * (60 - hz)} time={clock.time} /></PlotStage>
      <PlotStage formula="frequency over time"><Trace response={response} time={clock.time} /></PlotStage>
    </StagePair>
    <Playback clock={clock} stepLabel="Step 0.25 s" readout={`${clock.time.toFixed(2)} s`} />
    <Legend items={[['Frequency', tone.voltage], ['First rate of fall', tone.limit], ['Where it settles', tone.active]]} />
    <ControlGroup title="Event and grid">
      <Slider name="Demand step" value={stepMw} min={0} max={20} format={value => `${value} MW`} onChange={setStepMw} />
      <Slider name="Inertia" value={inertia} min={2} max={10} format={value => `${value} s`} onChange={setInertia} />
      <Slider name="Droop response" value={gain} min={5} max={50} step={5} format={value => `${value} MW/Hz`} onChange={setGain} />
    </ControlGroup>
    <Metrics items={[['First rate of change', `${signed(response.initialRateHzPerSecond, 2)} Hz/s`], ['Settles at', `${response.equilibriumHz.toFixed(2)} Hz`], ['Time constant', `${response.timeConstantSeconds.toFixed(2)} s`]]} />
  </Lab>;
}
