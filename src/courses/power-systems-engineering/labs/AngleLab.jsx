import React, { useMemo, useState } from 'react';
import { criticalClearing, safeClearing, swing } from './studies.js';
import { angleText, c, ControlGroup, Curve, Drawing, FigurePlot, Lab, Legend, Mark, Metrics, Playback, PlotStage, samples, Slider, StagePair, tone, usePlayhead } from './LabParts.jsx';

const during = 0.2;
const span = 2;
// Without damping the rotor can swing back behind the grid, down to about −73°.
const lowest = -90;
const sine = deg => Math.sin(deg * Math.PI / 180);

function Hill({ mechanical, run, now, time, clearSeconds }) {
  const reached = Math.min(180, Math.max(...run.points.filter(([t]) => t <= time + 1e-9).map(point => point[1])));
  const cut = Math.min(run.clearedDegrees, reached, 180);
  const cleared = time >= clearSeconds;
  return <Drawing height={256} maxWidth={440} label={`Power against rotor angle. The rotor is at ${Math.round(now)} degrees.`}>
    {width => <FigurePlot x={44} y={34} w={width - 62} h={164} xDomain={[0, 180]} yDomain={[0, 1.1]} xTicks={[0, 90, 180].map(v => [v, `${v}°`])} yTicks={[0, 0.5, 1]} xLabel="Rotor angle" yLabel="Power (p.u.)">{(px, py) => {
      const area = (from, to, curve, color) => to > from + 0.1 && <path d={linear(samples(curve, from, to, 40), px, py, mechanical)} fill={color} fillOpacity=".32" />;
      return <>
        {area(run.startDegrees, cut, deg => during * sine(deg), tone.fault)}
        {cleared && area(run.clearedDegrees, Math.min(reached, 180 - run.startDegrees), sine, tone.active)}
        <Curve points={samples(sine, 0, 180)} px={px} py={py} tone={tone.voltage} width={3} /><Curve points={samples(deg => during * sine(deg), 0, 180)} px={px} py={py} tone={tone.fault} width={2.6} dash="4 4" /><Curve points={[[0, mechanical], [180, mechanical]]} px={px} py={py} tone={tone.active} width={2.4} dash="7 4" />
        {now >= 0 && now <= 180 ? <circle cx={px(now)} cy={py((cleared ? 1 : during) * sine(now))} r="7" fill={c.ink} /> : <Mark x={now < 0 ? px(4) : px(178)} y={py(1.02)} anchor={now < 0 ? 'start' : 'end'} color={now < 0 ? c.ink : tone.fault}>{now < 0 ? 'below 0°' : 'past 180°'}</Mark>}
      </>;
    }}</FigurePlot>}
  </Drawing>;
}

const linear = (points, px, py, level) => `M${px(points[0][0])} ${py(level)}L${points.map(([x, y]) => `${px(x).toFixed(1)} ${py(y).toFixed(1)}`).join('L')}L${px(points.at(-1)[0])} ${py(level)}Z`;

function Swing({ run, now, time, clearSeconds }) {
  return <Drawing height={256} maxWidth={440} label={run.stable ? `The angle swings up to ${Math.round(run.largestDegrees)} degrees and comes back.` : 'The angle keeps growing. The machine loses step with the grid.'}>
    {width => <FigurePlot x={52} y={34} w={width - 68} h={164} xDomain={[0, span]} yDomain={[lowest, 240]} xTicks={[0, 1, 2]} yTicks={[-90, 0, 90, 180].map(v => [v, angleText(v)])} xLabel="Time (s)" yLabel="Rotor angle">{(px, py) => <>
      <rect x={px(0)} y={py(240)} width={px(clearSeconds) - px(0)} height={py(lowest) - py(240)} fill={tone.fault} fillOpacity=".14" />
      <path d={`M${px(0)} ${py(run.limitDegrees)}H${px(span)}`} stroke={tone.limit} strokeWidth="2.2" strokeDasharray="7 4" />
      <Curve points={run.points.filter(([, deg], k) => deg <= 240 && k % 4 === 0)} px={px} py={py} tone={run.stable ? tone.voltage : tone.fault} width={3.2} />
      <path d={`M${px(time)} ${py(lowest)}V${py(240)}`} stroke={c.ink} strokeWidth="1.4" strokeDasharray="4 3" />{now <= 240 && <circle cx={px(time)} cy={py(now)} r="6" fill={c.ink} />}
    </>}</FigurePlot>}
  </Drawing>;
}

export default function AngleLab() {
  const [clearSeconds, setClear] = useState(0.2);
  const [inertiaSeconds, setInertia] = useState(5);
  const [mechanical, setMechanical] = useState(0.6);
  const clock = usePlayhead({ duration: span, rate: 0.4, step: 0.1, initial: 0.4 });
  const run = useMemo(() => swing({ mechanical, during, clearSeconds, inertiaSeconds, duration: span }), [mechanical, clearSeconds, inertiaSeconds]);
  const last = useMemo(() => criticalClearing({ mechanical, during, inertiaSeconds }), [mechanical, inertiaSeconds]);
  const now = (run.points[Math.min(run.points.length - 1, Math.round(clock.time / 0.002))] ?? run.points.at(-1))[1];
  return <Lab caption="During the event the line can carry only a fifth of its normal power, so the turbine speeds the rotor up. The shaded area during the event is the energy gained. After the event the machine sends out more than it receives and slows down. The shaded area after it is the energy given back. If the angle passes the dashed limit before the two areas match, the machine loses step.">
    <StagePair>
      <PlotStage formula="energy gained and given back"><Hill {...{ mechanical, run, now, clearSeconds }} time={clock.time} /></PlotStage>
      <PlotStage formula="angle over time" status={run.stable ? 'stays in step' : 'loses step'}><Swing {...{ run, now, clearSeconds }} time={clock.time} /></PlotStage>
    </StagePair>
    <Playback clock={clock} stepLabel="Step 0.1 s" readout={`${clock.time.toFixed(1)} s`} />
    <Legend items={[['Normal line', tone.voltage], ['During the event', tone.fault], ['Turbine power', tone.active], ['Largest safe angle', tone.limit]]} />
    <ControlGroup title="Event and machine">
      <Slider name="Event lasts" value={clearSeconds} min={0.04} max={0.6} step={0.02} format={value => `${value.toFixed(2)} s`} onChange={setClear} />
      <Slider name="Inertia" value={inertiaSeconds} min={2} max={10} format={value => `${value} s`} onChange={setInertia} />
      <Slider name="Turbine power" value={mechanical} min={0.3} max={0.8} step={0.05} format={value => `${value.toFixed(2)} p.u.`} onChange={setMechanical} />
    </ControlGroup>
    <Metrics items={[['Result', run.stable ? 'Stays in step' : 'Loses step'], ['Largest angle', run.stable ? `${run.largestDegrees.toFixed(0)}°` : 'Keeps growing'], ['Longest safe event', `${safeClearing(last.seconds).toFixed(2)} s`]]} />
  </Lab>;
}
