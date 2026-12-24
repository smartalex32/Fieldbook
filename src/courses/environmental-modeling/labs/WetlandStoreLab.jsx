import React, { useState } from 'react';
import { wetlandStore } from './system-models.js';
import { Arrow, c, ControlGroup, count, Curve, Drawing, FigurePlot, Lab, Legend, Mark, Metrics, Playback, PlotStage, Reeds, Segmented, signed, Slider, StagePair, Tank, tone, usePlayhead } from './LabParts.jsx';

/** Says why storage stands still when the store has reached one of its limits. */
const limitOf = now => Math.abs(now.changeM3h) > 1e-6 ? '' : now.storageM3 <= 0 ? 'empty' : now.spillM3h > 0 ? 'overflowing' : '';

function Store({ now }) {
  const limit = limitOf(now);
  return <Drawing height={230} maxWidth={440} label={`The wetland holds ${count(now.storageM3)} cubic metres. 100 cubic metres arrive each hour and ${count(now.releaseM3h)} leave.${now.spillM3h > 0.5 ? ` ${count(now.spillM3h)} spill over the top.` : ''}`}>
    {width => { const x = width / 2; return <><Tank x={x} y={196} w={120} h={150} level={now.storageM3 / 1200} color={tone.store} /><path d={`M${x - 60} ${196 - 146 * 500 / 1200}H${x + 60}`} stroke={c.ink} strokeWidth="1.8" strokeDasharray="6 4" /><Reeds x={x - 34} y={46} h={18} />
      <Arrow x1={x - 118} y1={70} x2={x - 66} y2={70} color={tone.water} width={4} /><Mark x={x - 92} y={54}>in 100</Mark>{now.releaseM3h > 0.5 && <Arrow x1={x + 64} y1={180} x2={x + 116} y2={180} color={tone.load} width={1.5 + now.releaseM3h / 40} />}<Mark x={x + 92} y={160}>{`out ${count(now.releaseM3h)}`}</Mark>{now.spillM3h > 0.5 && <><Arrow x1={x + 50} y1={38} x2={x + 116} y2={38} color={tone.load} width={1.5 + now.spillM3h / 40} /><Mark x={x + 92} y={66}>{`spill ${count(now.spillM3h)}`}</Mark></>}<Mark x={x} y={220}>{`${count(now.storageM3)} m³${limit ? `: ${limit}` : ' stored'}`}</Mark></>; }}
  </Drawing>;
}

export default function WetlandStoreLab() {
  const [rule, setRule] = useState('normal');
  const [startM3, setStart] = useState(700);
  const time = usePlayhead({ duration: 24, rate: 2, step: 1 });
  const points = wetlandStore({ startM3, reversed: rule === 'reversed' });
  const now = points[Math.min(points.length - 1, Math.round(time.time / 0.02))];
  return <Lab caption="Water keeps arriving at 100 m³ each hour. The dashed level is the balance point, where the same amount leaves. The outlet rule decides whether a disturbed store returns to it.">
    <StagePair>
      <PlotStage formula="the wetland as a store"><Store now={now} /></PlotStage>
      <PlotStage formula="storage through the day"><Drawing height={230} maxWidth={440} label={`Storage starts at ${startM3} and reaches ${count(points.at(-1).storageM3)} cubic metres after 24 hours.`}>{width => <FigurePlot x={48} y={34} w={width - 66} h={140} xDomain={[0, 24]} yDomain={[0, 1250]} xTicks={[0, 6, 12, 18, 24]} yTicks={[0, 500, 1000]} xLabel="Hours" yLabel="Storage (m³)">{(px, py) => <><path d={`M${px(0)} ${py(500)}H${px(24)}`} stroke={c.ink} strokeWidth="1.8" strokeDasharray="6 4" /><Curve points={points.filter((_, k) => k % 10 === 0).map(p => [p.hour, p.storageM3])} px={px} py={py} tone={tone.store} width={3} /><circle cx={px(now.hour)} cy={py(now.storageM3)} r="6" fill={tone.store} /></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Playback clock={time} stepLabel="Step 1 hour" readout={`hour ${count(time.time, 1)}`} />
    <Legend items={[['Flow in', tone.water], ['Flow out and spill', tone.load], ['Storage', tone.store], ['Balance point', c.ink]]} />
    <ControlGroup title="Disturb the store">
      <Slider name="Storage at the start" value={startM3} min={0} max={1000} step={50} format={value => `${count(value)} m³`} onChange={setStart} />
      <Segmented label="Outlet rule" value={rule} onChange={setRule} options={[['normal', 'More when full'], ['reversed', 'Less when full']]} />
    </ControlGroup>
    <Metrics items={[['Storage changes by', `${signed(now.changeM3h)} m³/h${limitOf(now) ? `, ${limitOf(now)}` : ''}`], ['Distance from balance', `${signed(now.storageM3 - 500)} m³`], ['Storage after 24 h', `${count(points.at(-1).storageM3)} m³`]]} />
  </Lab>;
}
