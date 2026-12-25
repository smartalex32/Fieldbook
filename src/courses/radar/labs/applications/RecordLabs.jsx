import React, { useState } from 'react';
import { comparison, logEntries, possibleRange } from './record-models.js';
import { c, ControlGroup, Curve, Dots, Drawing, FigurePlot, Guide, inUnit, Key, Lab, Legend, Line, Mark, Metrics, PlotStage, samples, Segmented, show, signed, Slider, StagePair, tone } from './kit.jsx';

const clock = minutes => `0:${String(minutes).padStart(2, '0')}`;
export function LogLab() {
  const [minute, setMinute] = useState(12);
  const [reader, setReader] = useState('operator');
  const now = possibleRange(minute, reader);
  const known = logEntries.filter(([at]) => reader === 'historian' || at <= minute);
  const end = reader === 'historian' ? 24 : minute;
  const band = samples(t => t, 0, end, 240).map(([t]) => ({ t, ...possibleRange(t, reader) }));
  return <Lab caption="An invented log with three entries. It assumes that the object never moves faster than 6 km a minute. The shaded area holds every distance that fits the entries known to the reader. The person in the room knows only the past. The historian has the whole log.">
    <PlotStage formula="What the log allows" status={`${show(now.low, 0)} to ${show(now.high, 0, 'km')}`}><Drawing height={284} label={`At ${minute} minutes the object may be between ${show(now.low, 0)} and ${show(now.high, 0)} kilometres away.`}>{width => <FigurePlot x={52} y={34} w={width - 74} h={196} xDomain={[0, 24]} yDomain={[0, 160]} xTicks={[0, 6, 12, 18, 24]} yTicks={[0, 50, 100, 150]} xLabel="Time (min)" yLabel="Distance (km)">{(px, py) => <>
      {band.length > 1 && <path d={'M' + [...band.map(p => `${px(p.t).toFixed(1)} ${py(p.high).toFixed(1)}`), ...band.toReversed().map(p => `${px(p.t).toFixed(1)} ${py(p.low).toFixed(1)}`)].join('L') + 'Z'} fill={tone.fault} fillOpacity=".18" stroke={tone.fault} strokeWidth="1.2" />}
      <Guide d={`M${px(minute)} ${py(160)}V${py(0)}`} /><Line d={`M${px(minute)} ${py(now.high)}V${py(now.low)}`} color={tone.fault} width={6} />
      {logEntries.map(([at, km]) => { const open = !known.some(entry => entry[0] === at); return <g key={at}><circle cx={px(at)} cy={py(km)} r="6" fill={open ? c.plot : tone.echo} stroke={open ? tone.clutter : tone.echo} strokeWidth="2" strokeDasharray={open ? '3 3' : undefined} /></g>; })}</>}</FigurePlot>}</Drawing><Key><Legend items={[['entry in the log', tone.echo, 'dot'], ['possible distances', tone.fault, 'band'], ...known.length < 3 ? [['not written yet', tone.clutter, 'open']] : []]} /></Key></PlotStage>
    <ControlGroup title="Moment"><Slider name="Time" min={0} max={24} value={minute} onChange={setMinute} format={inUnit('min')} /></ControlGroup>
    <ControlGroup title="Reader"><Segmented label="Who reads the log" value={reader} options={[['operator', 'In the room, then'], ['historian', 'Historian, later']]} onChange={setReader} /></ControlGroup>
    <Metrics items={[['Newest entry then', `${clock(now.last[0])}, ${now.last[1]} km`], ['Its age', show(now.age, 0, 'min')], ['Width of what is unknown', show(now.high - now.low, 0, 'km')]]} />
  </Lab>;
}

export function GaugeLab() {
  const [correction, setCorrection] = useState(0);
  const [set, setSet] = useState('first');
  const now = comparison(set, correction);
  const good = Math.abs(now.mean) <= 1;
  return <Lab caption="Each dot is one pass of the satellite over a tide gauge, a post in the sea that measures the level by itself. Zero means that both agree. The values are invented. This comparison checks only the sea height. It says nothing about the wind or the images of the same satellite.">
    <PlotStage formula="Altimeter minus tide gauge" status={`average ${signed(now.mean, 1, 'cm')}`} tone={good ? 'primary' : 'danger'}><Drawing height={270} label={`After a correction of ${show(correction, 1)} centimetres the average difference of the ${set} passes is ${show(now.mean, 1)} centimetres.`}>{width => <FigurePlot x={52} y={34} w={width - 74} h={182} xDomain={[0.5, 6.5]} yDomain={[-10, 10]} xTicks={[1, 2, 3, 4, 5, 6]} yTicks={[[-10, '−10'], [-5, '−5'], [0, '0'], [5, '5'], [10, '10']]} xLabel="Pass" yLabel="Difference (cm)">{(px, py) => <>
      <Curve points={[[0.5, 0], [6.5, 0]]} px={px} py={py} tone={tone.truth} width={2.4} /><Curve points={[[0.5, now.mean], [6.5, now.mean]]} px={px} py={py} tone={good ? tone.echo : tone.fault} dash="7 4" width={2.6} />{now.values.map((v, k) => <Line key={k} d={`M${px(k + 1)} ${py(0)}V${py(v)}`} color={tone.clutter} width={1.4} />)}<Dots points={now.values.map((v, k) => [px(k + 1), py(v)])} open={set === 'later'} r={6} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['pass', tone.echo, set === 'later' ? 'open' : 'dot'], ['tide gauge', tone.truth], ['average', good ? tone.echo : tone.fault, 'dashed']]} /></Key></PlotStage>
    <ControlGroup title="Altimeter"><Slider name="Correction" min={0} max={10} step={0.5} value={correction} onChange={setCorrection} format={inUnit('cm', 1)} /></ControlGroup>
    <ControlGroup title="Check"><Segmented label="Compare with" value={set} options={[['first', 'First passes'], ['later', 'Later passes']]} onChange={setSet} /></ControlGroup>
    <Metrics items={[['Average difference', signed(now.mean, 1, 'cm')], ['Scatter of the passes', show(now.scatter, 1, 'cm')], ['Used to choose the correction', set === 'first' ? 'yes' : 'no']]} />
  </Lab>;
}
