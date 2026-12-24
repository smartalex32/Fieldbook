import React, { useState } from 'react';
import { arrayResponse, elementTurns, elementWeights, highestSideLobe, mainLobe } from './array-model.js';
import { Arrow, c, ChipToggle, ControlGroup, Curve, Drawing, FigurePlot, Guide, Hydrophone, inUnit, Key, Lab, Legend, Mark, Metrics, PlotStage, samples, show, Slider, Span, StagePair, tone } from './LabParts.jsx';
import { phaseDifference, wavelength } from './models.js';

const wave = (x1, x2, y, a, at) => 'M' + Array.from({ length: 121 }, (_, k) => `${(x1 + (x2 - x1) * k / 120).toFixed(1)} ${(y - a * at(k / 120)).toFixed(1)}`).join('L');
const turn = 2 * Math.PI;

export function PhaseLab() {
  const [frequencyKHz, setFrequencyKHz] = useState(12);
  const [gap, setGap] = useState(31.25);
  const [moment, setMoment] = useState(0);
  const length = 1000 * wavelength(frequencyKHz * 1000);
  const lag = phaseDifference(gap / 1000, frequencyKHz * 1000);
  const cycles = Math.floor(lag / 360 + 1e-9);
  const rest = Math.max(0, lag - 360 * cycles);
  const delay = gap / 1.5;
  const [span, time] = [300, 200];
  const first = 25;
  const value = (x, t) => Math.cos(turn * (frequencyKHz * t / 1000 - (x - first) / length));
  const now = moment / 360 * 1000 / frequencyKHz;
  return <Lab caption="The wave travels to the right past two hydrophones. The two traces are what they record. Hydrophone 2 repeats hydrophone 1 a little later. From two steady tones you can read only the part of the delay that is left after whole cycles.">
    <StagePair>
      <PlotStage formula="In the water" status={`wavelength ${show(length, 1, 'mm')}`}><Drawing height={236} maxWidth={440} label={`Two hydrophones ${show(gap, 2)} millimetres apart in a wave ${show(length, 1)} millimetres long.`}>{width => { const x = mm => 14 + mm * (width - 28) / span; return <>
        <rect x="8" y="30" width={width - 16} height="150" fill={tone.water} fillOpacity=".1" /><Guide d={`M14 84H${width - 14}`} dash="3 4" width={1.2} /><path d={wave(14, width - 14, 84, 30, u => value(u * span, now))} fill="none" stroke={tone.sent} strokeWidth="2.6" />
        <Arrow x1={width - 74} y1={18} x2={width - 16} y2={18} color={tone.sent} />
        {[[first, tone.echo, '1'], [first + gap, tone.derived, '2']].map(([mm, color, name], k) => <g key={name}><path d={`M${x(mm)} 84V132`} stroke={color} strokeWidth="1.4" strokeDasharray="3 3" /><Hydrophone x={x(mm)} y={146} color={color} /><circle cx={x(mm)} cy={84 - 30 * value(mm, now)} r="6" fill={color} stroke="var(--plot)" strokeWidth="1.5" /></g>)}
        {gap * (width - 28) / span > 16 && <Span x1={x(first)} y1={200} x2={x(first + gap)} y2={200} />}<Mark x={Math.max(76, x(first + gap / 2))} y={224}>{`${show(gap, 2, 'mm')} apart`}</Mark></>; }}</Drawing><Key><Legend items={[['hydrophone 1', tone.echo], ['hydrophone 2', tone.derived]]} /></Key></PlotStage>
      <PlotStage formula="What they record" status={`${show(rest, 0, '°')} behind`}><Drawing height={236} maxWidth={440} label={`Hydrophone 2 is ${show(delay, 1)} microseconds behind, which is ${show(lag / 360, 2)} cycles.`}>{width => { const [x0, x1] = [14, width - 14]; const x = t => x0 + t * (x1 - x0) / time; return <>
        {[[54, first, tone.echo], [130, first + gap, tone.derived]].map(([y, mm, color]) => <g key={y}><Guide d={`M${x0} ${y}H${x1}`} dash="3 4" width={1.2} /><path d={wave(x0, x1, y, 28, u => value(mm, u * time))} fill="none" stroke={color} strokeWidth="2.6" /></g>)}
        <circle cx={x(0)} cy="26" r="4" fill={tone.echo} /><circle cx={x(delay)} cy="102" r="6" fill={tone.derived} /><Guide d={`M${x(0)} 26V176M${x(delay)} 102V176`} />{x(delay) - x(0) > 16 && <Span x1={x(0)} y1={178} x2={x(delay)} y2={178} />}
        <Mark x={Math.max(66, (x(0) + x(delay)) / 2)} y={202}>{`${show(delay, 1, 'µs')} later`}</Mark><path d={`M${x(now)} 20V166`} stroke={c.ink} strokeWidth="1.4" /><Mark x={x1} y={226} anchor="end" color={c.muted}>200 µs shown</Mark></>; }}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Sound"><Slider name="Frequency" min={6} max={24} value={frequencyKHz} onChange={setFrequencyKHz} format={inUnit('kHz')} /><Slider name="Moment in the cycle" min={0} max={345} step={15} value={moment} onChange={setMoment} format={inUnit('°')} /></ControlGroup>
    <ControlGroup title="Hydrophones"><Slider name="Gap between them" min={0} max={250} step={6.25} value={gap} onChange={setGap} format={inUnit('mm', 2)} /></ControlGroup>
    <Metrics items={[['Delay', show(delay, 1, 'µs')], ['Whole cycles hidden', String(cycles)], ['Lag you can read', show(rest, 0, '°')]]} />
  </Lab>;
}

const spacing = 0.5;
export function BeamLab() {
  const [arrival, setArrival] = useState(0);
  const [steer, setSteer] = useState(0);
  const [elements, setElements] = useState(8);
  const [shaded, setShaded] = useState(false);
  const setup = { elements, spacing, steerDeg: steer, shaded };
  const turns = elementTurns({ elements, spacing, steerDeg: steer, angleDeg: arrival });
  const weights = elementWeights(elements, shaded);
  const all = weights.reduce((sum, weight) => sum + weight, 0);
  const power = arrayResponse({ ...setup, angleDeg: arrival });
  const level = value => Math.max(-40, 10 * Math.log10(Math.max(value, 1e-12)));
  const lobe = mainLobe(setup);
  const side = highestSideLobe(setup);
  return <Lab caption="Each thin line is one element after the steering delay. The thick line is their sum, on a scale where a perfect match fills the height. The chart shows how strong that sum is for a wave from any direction.">
    <StagePair>
      <PlotStage formula="Delay, then add" status={`sum is ${show(100 * Math.sqrt(power), 0, '%')} of the best`}><Drawing height={284} maxWidth={440} label={`${elements} elements hear a wave from ${arrival} degrees while the array points to ${steer} degrees.`}>{width => { const [x0, x1] = [14, width - 14]; const cycles = 3; const row = 150 / elements; return <>
        <Mark x={x0} y={18} anchor="start" color={tone.echo}>{`${elements} elements`}</Mark>
        {turns.map((shift, k) => <path key={k} d={wave(x0, x1, 28 + row * (k + 0.5), Math.min(8, row * 0.62) * weights[k], u => Math.cos(turn * (cycles * u - 1.5 + shift)))} fill="none" stroke={tone.echo} strokeWidth="1.8" />)}
        <Guide d={`M${width / 2} 26V268`} /><path d={`M${x0} 188H${x1}`} stroke={c.ink} strokeWidth="1.6" /><Mark x={x0} y={208} anchor="start" color={tone.derived}>sum</Mark>
        <rect x={x0} y="214" width={x1 - x0} height="56" fill={tone.derived} fillOpacity=".08" /><path d={wave(x0, x1, 242, 27 / all, u => turns.reduce((sum, shift, k) => sum + weights[k] * Math.cos(turn * (cycles * u - 1.5 + shift)), 0))} fill="none" stroke={tone.derived} strokeWidth="3" /></>; }}</Drawing></PlotStage>
      <PlotStage formula="From every direction" status={`main lobe ${show(lobe.width, 1, '°')} wide`}><Drawing height={284} maxWidth={440} label={`Beam pattern. The main lobe is ${show(lobe.width, 1)} degrees wide.${side === null ? '' : ` The strongest side lobe is ${show(side, 1)} decibels.`}`}>{width => <FigurePlot x={52} y={34} w={width - 72} h={194} xDomain={[-90, 90]} yDomain={[-40, 2]} xTicks={[[-90, '−90°'], [0, '0°'], [90, '90°']]} yTicks={[-40, -20, 0]} xLabel="Direction of the wave" yLabel="Strength (dB)">{(px, py) => <>
        <rect x={px(lobe.from)} y={py(2)} width={px(lobe.to) - px(lobe.from)} height={py(-40) - py(2)} fill={tone.derived} fillOpacity=".14" /><Curve points={samples(angle => level(arrayResponse({ ...setup, angleDeg: angle })), -90, 90, 240)} px={px} py={py} tone={tone.echo} width={2.2} />
        <Guide d={`M${px(arrival)} ${py(-40)}V${py(2)}`} color={tone.sent} width={2} /><circle cx={px(arrival)} cy={py(level(power))} r="6.5" fill={tone.sent} stroke="var(--plot)" strokeWidth="1.5" /></>}</FigurePlot>}</Drawing><Key><Legend items={[['response', tone.echo], ['main lobe', tone.derived, 'band'], ['this wave', tone.sent]]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Direction"><Slider name="Wave comes from" min={-60} max={60} value={arrival} onChange={setArrival} format={inUnit('°')} /><Slider name="Array points to" min={-60} max={60} value={steer} onChange={setSteer} format={inUnit('°')} /></ControlGroup>
    <ControlGroup title="Array"><Slider name="Elements" min={2} max={16} value={elements} onChange={setElements} /><ChipToggle label="Shading: end elements count less" checked={shaded} onChange={setShaded} /></ControlGroup>
    <Metrics items={[['Width of the main lobe', show(lobe.width, 1, '°')], ['Strongest side lobe', side === null ? 'none' : show(side, 1, 'dB')], ['This wave', level(power) <= -40 ? 'below −40 dB' : show(level(power), 1, 'dB')]]} />
  </Lab>;
}
