import React, { useState } from 'react';
import { tuningResponse } from './models.js';
import { sampledPoles } from './plants.js';
import { c, ChipToggle, ControlGroup, Curve, Drawing, FigurePlot, inUnit, Lab, Label, Legend, Metrics, PlotStage, Slider, StagePair, tone } from './LabParts.jsx';

// Every sample period divides the reference transition at 6 s and the 12 s run.
const periods = [0.05, 0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75, 1];
const cut = (value, top) => Math.max(-top, Math.min(top, value));
const largest = (trace, integral) => Math.max(...trace.map(row => Math.max(Math.abs(row.requested), integral > 0 ? Math.abs(row.integrator) : 0)));
// The command chart grows with the request, up to ±6. A larger request is named in the panel heading.
const chartTop = peak => [2, 3, 4, 5, 6].find(top => peak <= top) ?? 6;

const held = (trace, key, top) => trace.slice(0, -1).flatMap((row, index) => [[row.time, cut(row[key], top)], [trace[index + 1].time, cut(row[key], top)]]);

function SpeedPlot({ trace, dots }) {
  return <Drawing height={250} maxWidth={620} label="Speed of the drive and the reference over twelve seconds">
    {width => <FigurePlot x={46} y={32} w={width - 62} h={166} xDomain={[0, 12]} yDomain={[-2, 2]} xTicks={[0, 3, 6, 9, 12]} yTicks={[-2, -1, 0, 1, 2]} yLabel="Speed (m/s)" xLabel="Time (s)">{(px, py) => <>
      <path d={`M${px(0)} ${py(1)}H${px(6)}V${py(0.2)}H${px(12)}`} fill="none" stroke={tone.wanted} strokeWidth="2.2" strokeDasharray="6 4" />
      <Curve points={trace.map(row => [row.time, row.speed])} px={px} py={py} width={3} />
      {dots && trace.map(row => <circle key={row.time} cx={px(row.time)} cy={py(row.speed)} r="3.4" fill={c.plot} stroke={tone.body} strokeWidth="2" />)}
    </>}</FigurePlot>}
  </Drawing>;
}

function CommandPlot({ trace, limit, integral, top, wide }) {
  return <Drawing height={250} maxWidth={wide ? 620 : 440} label={`Requested and delivered command, with the limit at plus and minus ${limit.toFixed(2)} metres per second`}>
    {width => <FigurePlot x={46} y={32} w={width - 62} h={166} xDomain={[0, 12]} yDomain={[-top, top]} xTicks={[0, 3, 6, 9, 12]} yTicks={[-top, 0, top]} yLabel="Command (m/s)" xLabel="Time (s)">{(px, py) => <>
      {[limit, -limit].map(value => <line key={value} x1={px(0)} x2={px(12)} y1={py(value)} y2={py(value)} stroke={tone.limit} strokeWidth="2" />)}
      {integral > 0 && <Curve points={trace.map(row => [row.time, cut(row.integrator, top)])} px={px} py={py} tone={tone.second} dash="2 5" width={2.8} />}
      <Curve points={held(trace, 'requested', top)} px={px} py={py} tone={tone.wanted} dash="6 4" width={2} />
      <Curve points={held(trace, 'command', top)} px={px} py={py} width={3} />
    </>}</FigurePlot>}
  </Drawing>;
}

function Circle({ poles }) {
  return <Drawing height={250} maxWidth={440} label={`Unit circle with ${poles.length === 1 ? 'one pole' : 'two poles'} at ${poles.map(([re, im]) => `${re.toFixed(2)}, ${im.toFixed(2)}`).join(' and ')}`}>
    {width => {
      const r = Math.min(62, width / 5);
      const [ox, oy] = [width / 2 + 20, 124];
      return <>
        <circle cx={ox} cy={oy} r={r} fill={tone.sensed} fillOpacity=".12" stroke={tone.sensed} strokeWidth="2.4" />
        <path d={`M8 ${oy}H${width - 8}M${ox} 20V228`} stroke={tone.world} strokeWidth="1.5" />
        <Label x={ox + r + 6} y={oy + 19} anchor="start" size={13} mono>1</Label><Label x={ox - r - 6} y={oy + 19} anchor="end" size={13} mono>−1</Label>
        <Label x={8} y={20} anchor="start" size={13} tone={tone.sensed}>inside: errors fade</Label><Label x={8} y={240} anchor="start" size={13} tone={tone.fault}>outside: errors grow</Label>
        {poles.map(([re, im]) => {
          const size = Math.hypot(re, im);
          const color = size < 1 - 1e-9 ? tone.body : tone.fault;
          const x = Math.max(16, Math.min(width - 16, ox + re * r));
          const y = Math.max(28, Math.min(222, oy - im * r));
          return <g key={`${re} ${im}`}>
            <path d={`M${x - 8} ${y - 8}l16 16M${x + 8} ${y - 8}l-16 16`} stroke={color} strokeWidth="3.6" strokeLinecap="round" />
            {x !== ox + re * r && <Label x={x + 4} y={y - 16} anchor="start" size={13} tone={color}>{`at ${re.toFixed(1).replace('-', '−')}`}</Label>}
          </g>;
        })}
      </>;
    }}
  </Drawing>;
}

export default function Tuning({ initialProportional = 2, initialIntegral = 1.5, initialLimit = 0.65, initialPeriod = 1, initialHold = true, sampled = false }) {
  const [proportional, setProportional] = useState(initialProportional);
  const [integral, setIntegral] = useState(initialIntegral);
  const [periodIndex, setPeriodIndex] = useState(initialPeriod);
  const [limit, setLimit] = useState(initialLimit);
  const [antiWindup, setAntiWindup] = useState(initialHold);
  const settings = { proportional, integral, period: periods[periodIndex] };
  const { trace, poleRadius, clippedTicks } = tuningResponse({ ...settings, limit, antiWindup });
  const verdict = Math.abs(poleRadius - 1) < 1e-12 ? 'On unit circle' : poleRadius < 1 ? 'Inside unit circle' : 'Outside unit circle';
  const peak = largest(trace, integral);
  const top = chartTop(peak);
  const commands = { formula: 'requested and delivered', status: peak > top ? `off the chart: ${peak.toFixed(1)}` : undefined, tone: 'signal' };
  const most = trace.reduce((top, row) => row.time > 6 ? top : Math.max(top, row.speed), 0);
  return <Lab caption={sampled
    ? 'Each dot is a reading, and the command is held until the next one. Push the pole past −1 and each new error is larger than the one before, on the other side. The limit stops the speed running away, but it does not make the loop settle.'
    : 'The dotted line is the integral part. While the command is cut off, more integral cannot help. Conditional integration stops it growing there. Without it, the stored sum has to unwind after the reference falls.'}>
    <PlotStage formula="speed of the drive"><SpeedPlot trace={trace} dots={sampled && periods[periodIndex] >= 0.2} /></PlotStage>
    {sampled ? <StagePair>
      <PlotStage {...commands}><CommandPlot {...{ trace, limit, integral, top }} /></PlotStage>
      <PlotStage formula="poles per tick" status={verdict} tone={poleRadius < 1 ? 'success' : 'danger'}><Circle poles={sampledPoles(settings)} /></PlotStage>
    </StagePair> : <PlotStage {...commands}><CommandPlot {...{ trace, limit, integral, top }} wide /></PlotStage>}
    <Legend items={[['Speed and delivered command', tone.body], ['Reference and request', tone.wanted, 'dashed'], ...(integral > 0 ? [['Integral part', tone.second, 'dashed']] : []), ['Actuator limit', tone.limit]]} />
    <ControlGroup title="Controller">
      <Slider name="Proportional gain" value={proportional} min={0} max={6} step={0.25} onChange={setProportional} format={value => value.toFixed(2)} />
      <Slider name="Integral gain" value={integral} min={0} max={8} step={0.25} onChange={setIntegral} format={inUnit('s⁻¹')} />
      <Slider name="Sample period" value={periodIndex} min={0} max={periods.length - 1} onChange={setPeriodIndex} format={index => inUnit('s')(periods[index])} />
      <Slider name="Actuator limit" value={limit} min={0.25} max={2} step={0.05} onChange={setLimit} format={inUnit('m/s')} />
    </ControlGroup>
    {integral > 0 && <ChipToggle label="Conditional integration" checked={antiWindup} onChange={setAntiWindup} />}
    <Metrics items={sampled ? [
      ['Nominal pole radius', poleRadius.toFixed(3)], ['Clipped ticks', `${clippedTicks} of ${trace.length - 1}`], ['Final speed', inUnit('m/s', 3)(trace.at(-1).speed)],
    ] : [
      ['Highest speed before 6 s', inUnit('m/s', 3)(most)], ['Speed at 8 s', inUnit('m/s', 3)(speedAt(trace, 8))], ['Final speed', inUnit('m/s', 3)(trace.at(-1).speed)], ['Clipped ticks', `${clippedTicks} of ${trace.length - 1}`],
    ]} />
  </Lab>;
}

function speedAt(trace, time) {
  const index = trace.findIndex(row => row.time >= time - 1e-9);
  const row = trace[index];
  if (Math.abs(row.time - time) < 1e-9) return row.speed;
  const previous = trace[index - 1];
  // The same unit-time-constant lag as the sampled model, evaluated between ticks.
  return previous.speed - Math.expm1(previous.time - time) * (previous.command - previous.speed);
}
