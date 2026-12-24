import React, { useState } from 'react';
import { mechanicalStep, settlingTime, thermalRise } from './models.js';
import { Arrow, Bath, c, ControlGroup, Curve, Drawing, FigurePlot, inUnit, Lab, Ledger, Legend, Mark, Meter, Metrics, Playback, PlotStage, Probe, samples, Select, show, Slider, StagePair, tone, usePlayhead } from './LabParts.jsx';

const windowSeconds = 30;

function ProbeInWater({ warm, rise, time }) {
  return <Drawing height={250} maxWidth={420} label={`At ${show(time, 1)} seconds the water is ${warm ? '10 degrees warmer' : 'back at the start'} and the probe reads ${show(rise, 1)} degrees above the start.`}>{width => { const x = width / 2; const h = 96;
    return <><Meter x={x} y={30} w={104} value={show(rise, 1, '°C')} name="reading above the start" /><Bath x={x - 100} y={104} w={200} h={112} warm={warm} /><Probe x={x} y={196} cable={68} h={h - 40} />
      <rect x={x + 26} y="124" width="16" height="80" rx="4" fill={c.plot} stroke={c.axis} strokeWidth="1.8" /><rect x={x + 28} y={202 - 7.6 * rise} width="12" height={7.6 * rise} rx="2" fill={tone.reading} fillOpacity=".7" />{warm && <path d={`M${x + 22} 126h24`} stroke={tone.truth} strokeWidth="3" />}
      <Mark x={x - 48} y={164}>{warm ? 'warm' : 'cool'}</Mark><Mark x={x - 48} y={181}>water</Mark><Mark x={x + 48} y={132} anchor="start">+10</Mark><Mark x={x + 48} y={205} anchor="start">0</Mark><Mark x={x} y={238}>{`time ${show(time, 1, 's')}`}</Mark></>; }}</Drawing>;
}

function ThermalResponse() {
  const [timeConstant, setTimeConstant] = useState(5);
  const [pulseLength, setPulseLength] = useState(2);
  const clock = usePlayhead({ duration: windowSeconds, rate: 3, step: 1, initial: 2 });
  const rise = time => thermalRise(time, timeConstant, pulseLength);
  const peak = rise(pulseLength);
  return <>
    <StagePair>
      <PlotStage formula="probe in the stream"><ProbeInWater warm={clock.time <= pulseLength} rise={rise(clock.time)} time={clock.time} /></PlotStage>
      <PlotStage formula="water and reading"><Drawing height={250} maxWidth={460} label={`The water rises 10 degrees for ${pulseLength} seconds. The reading peaks at ${show(peak, 1)} degrees.`}>{width => <FigurePlot x={38} y={36} w={width - 56} h={160} xDomain={[0, windowSeconds]} yDomain={[0, 11]} xTicks={[0, 10, 20, 30]} yTicks={[0, 5, 10]} xLabel="Time (s)" yLabel="Rise (°C)">{(px, py) => <>
        <Curve points={[[0, 0], [0, 10], [pulseLength, 10], [pulseLength, 0], [windowSeconds, 0]]} px={px} py={py} tone={tone.truth} width={2.2} /><Curve points={samples(rise, 0, windowSeconds, 180)} px={px} py={py} tone={tone.reading} width={3} /><path d={`M${px(clock.time)} ${py(0)}V${py(11)}`} stroke={c.ink} strokeWidth="1.6" strokeDasharray="4 4" /><circle cx={px(pulseLength)} cy={py(peak)} r="4" fill={c.plot} stroke={tone.reading} strokeWidth="2.4" /><circle cx={px(clock.time)} cy={py(rise(clock.time))} r="5.5" fill={tone.reading} /></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Playback clock={clock} stepLabel="Step 1 second" readout={`time ${show(clock.time, 1, 's')}`} />
    <Legend items={[['Water', tone.truth], ['Reading', tone.reading], ['Highest reading, open circle', tone.reading, 'open']]} />
    <ControlGroup title="Probe and event">
      <Slider name="Time constant" value={timeConstant} min={1} max={10} format={inUnit('s')} onChange={setTimeConstant} />
      <Slider name="Warm pulse duration" value={pulseLength} min={1} max={20} format={inUnit('s')} onChange={setPulseLength} />
    </ControlGroup>
    <Metrics items={[['Highest reading above the start', show(peak, 2, '°C')], ['Part of the rise that is missed', show(10 - peak, 2, '°C')]]} />
    <Ledger label="Inspect pulse response values" columns={['Point', 'Time (s)', 'Reading above the start (°C)']} rows={[['Start', 0, '0.00'], ['Pulse end', pulseLength, show(peak)], ['Window end', windowSeconds, show(rise(windowSeconds))]]} />
  </>;
}

function Plate({ response, time }) {
  return <Drawing height={250} maxWidth={420} label={`At ${show(time, 1)} seconds the plate has moved ${show(100 * response, 0)} percent of its final distance.`}>{width => { const x = width / 2 - 20; const y = 206 - 88 * response; const coils = Array.from({ length: 10 }, (_, k) => `L${x + (k % 2 ? -14 : 14)} ${36 + (y - 46) * (k + 1) / 11}`).join('');
    return <><path d={`M${x - 60} 26H${x + 60}`} stroke={c.axis} strokeWidth="4" /><path d={`M${x} 26V36${coils}L${x} ${y - 10}V${y}`} fill="none" stroke={tone.reading} strokeWidth="2.6" /><rect x={x - 52} y={y} width="104" height="16" rx="4" fill={tone.reading} fillOpacity=".4" stroke={tone.reading} strokeWidth="2" />
      <Arrow x1={x} y1={244} x2={x} y2={y + 20} color={tone.truth} width={3} /><path d={`M${x + 60} 118H${width - 8}M${x + 60} 206H${width - 8}`} stroke={tone.truth} strokeWidth="1.8" strokeDasharray="6 4" /><Mark x={width - 8} y={111} anchor="end" color={tone.truth}>final</Mark><Mark x={width - 8} y={224} anchor="end">start</Mark><Mark x={x - 14} y={240} anchor="end" color={tone.truth}>pressure</Mark></>; }}</Drawing>;
}

function MechanicalResponse() {
  const [damping, setDamping] = useState(1);
  const clock = usePlayhead({ duration: 10, rate: 1, step: 0.5, initial: 2 });
  const response = time => mechanicalStep(time, 1, damping);
  const regime = damping < 1 ? 'Underdamped' : damping > 1 ? 'Overdamped' : 'Critically damped';
  const curve = samples(response, 0, 10, 400);
  const highest = Math.max(...curve.map(([, value]) => value));
  const settled = settlingTime(curve, 1, 0.05);
  return <>
    <StagePair>
      <PlotStage formula="plate on a spring" status={regime}><Plate response={response(clock.time)} time={clock.time} /></PlotStage>
      <PlotStage formula="position against time"><Drawing height={250} maxWidth={460} label={`Mechanical step response. ${regime}, with a highest value of ${show(100 * highest, 0)} percent.`}>{width => <FigurePlot x={46} y={36} w={width - 64} h={160} xDomain={[0, 10]} yDomain={[0, 180]} xTicks={[0, 2, 4, 6, 8, 10]} yTicks={[0, 50, 100, 150]} xLabel="Time (s)" yLabel="Part of the step (%)">{(px, py) => <>
        <rect x={px(0)} y={py(105)} width={px(10) - px(0)} height={py(95) - py(105)} fill={tone.limit} fillOpacity=".35" /><path d={`M${px(0)} ${py(105)}H${px(10)}M${px(0)} ${py(95)}H${px(10)}`} stroke={tone.limit} strokeWidth="1.2" /><Curve points={[[0, 0], [0, 100], [10, 100]]} px={px} py={py} tone={tone.truth} width={2} /><Curve points={samples(time => 100 * response(time), 0, 10, 160)} px={px} py={py} tone={tone.reading} width={3} /><path d={`M${px(clock.time)} ${py(0)}V${py(180)}`} stroke={c.ink} strokeWidth="1.6" strokeDasharray="4 4" /><circle cx={px(clock.time)} cy={py(100 * response(clock.time))} r="5.5" fill={tone.reading} /></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Playback clock={clock} stepLabel="Step 0.5 second" readout={`time ${show(clock.time, 1, 's')}`} />
    <Legend items={[['Pressure step', tone.truth], ['Plate', tone.reading], ['Within 5% of final', tone.limit, 'band']]} />
    <ControlGroup title="Friction"><Slider name="Damping ratio" value={damping} min={0.1} max={1.5} step={0.1} format={value => value.toFixed(1)} onChange={setDamping} /></ControlGroup>
    <Metrics items={[['Behaviour', regime], ['Position now', show(100 * response(clock.time), 2, '% of step')], ['Highest position in 10 s', show(100 * highest, 0, '%')], ['Stays within 5% of final', settled === null ? 'not within 10 s' : `after ${show(settled, 1, 's')}`]]} />
    <Ledger label="Inspect mechanical response values" columns={['Point', 'Time (s)', 'Final (%)', 'Model (%)']} rows={[['Now', show(clock.time, 1), 100, show(100 * response(clock.time))], ['Window end', 10, 100, show(100 * response(10))]]} />
  </>;
}

export default function ResponseLab() {
  const [mode, setMode] = useState('thermal');
  return <Lab caption={mode === 'thermal' ? 'The invented pulse is exactly 10 °C and starts at once. The model has one time constant, no delay and no noise.' : 'The pressure jumps to a new level and stays there. The natural angular frequency is fixed at 1 radian per second, so only the friction changes.'}>
    <Select name="Sensor model" value={mode} onChange={setMode} options={[['thermal', 'Thermal probe pulse'], ['mechanical', 'Mechanical transducer step']]} />
    {mode === 'thermal' ? <ThermalResponse /> : <MechanicalResponse />}
  </Lab>;
}
