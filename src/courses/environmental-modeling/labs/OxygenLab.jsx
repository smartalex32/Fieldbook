import React, { useState } from 'react';
import { streamOxygen } from './system-models.js';
import { c, ControlGroup, count, Curve, Drawing, FigurePlot, Fish, Lab, Legend, Mark, Metrics, PlotStage, samples, Slider, StagePair, tone } from './LabParts.jsx';

const days = 8;

export default function OxygenLab() {
  const [demandMgL, setDemand] = useState(14);
  const [reaerationPerDay, setReaeration] = useState(0.7);
  const at = day => streamOxygen({ demandMgL, reaerationPerDay, day });
  const points = samples(at, 0, days, 160); const low = points.reduce((a, b) => b[1] < a[1] ? b : a);
  const poor = points.filter(p => p[1] < 5).length * days / 161;
  return <Lab caption="Waste water enters once, at the left end of the creek. Microbes use oxygen to break it down while the surface takes up new oxygen from the air. The water therefore gets worse for a while after the pipe and then recovers.">
    <StagePair>
      <PlotStage formula="the creek below the pipe"><Drawing height={240} maxWidth={440} label={`Oxygen is lowest ${count(low[0], 1)} days below the pipe, at ${count(low[1], 1)} milligrams per litre.`}>{width => { const x = day => 14 + day / days * (width - 28); return <>
        {Array.from({ length: 32 }, (_, k) => { const v = at((k + 0.5) / 4); return <rect key={k} x={x(k / 4)} y="80" width={(width - 28) / 32 + 0.5} height="84" fill={v < 5 ? tone.load : tone.water} fillOpacity={v < 5 ? 0.2 + (5 - v) * 0.1 : (v - 3) * 0.08} />; })}
        <path d="M14 34V76" stroke={tone.world} strokeWidth="14" /><path d={`M14 80H${width - 14}M14 164H${width - 14}`} stroke={tone.land} strokeWidth="3" /><Mark x={28} y={48} anchor="start">waste water enters</Mark>
        {[0.5, 1.5, 2.5, 3.5, 4.5, 5.5, 6.5, 7.5].map((day, k) => at(day) >= 5 && <Fish key={day} x={x(day)} y={104 + (k % 2) * 34} scale={0.72} color={c.ink} />)}<path d={`M${x(low[0])} 168v14m-5 -8l5 -6l5 6`} fill="none" stroke={c.ink} strokeWidth="2.4" /><Mark x={Math.max(x(low[0]), 52)} y={200}>lowest here</Mark><Mark x={width - 14} y={226} anchor="end">8 days downstream</Mark>
      </>; }}</Drawing></PlotStage>
      <PlotStage formula="oxygen along the creek"><Drawing height={240} maxWidth={440} label="Oxygen falls below the pipe and rises again further downstream.">{width => <FigurePlot x={36} y={34} w={width - 54} h={150} xDomain={[0, days]} yDomain={[0, 10]} xTicks={[0, 2, 4, 6, 8]} yTicks={[0, 5, 9]} xLabel="Days of travel below the pipe" yLabel="Oxygen (mg/L)">{(px, py) => <><rect x={px(0)} y={py(5)} width={px(days) - px(0)} height={py(0) - py(5)} fill={tone.load} fillOpacity=".12" /><path d={`M${px(0)} ${py(9)}H${px(days)}`} stroke={tone.world} strokeWidth="1.8" strokeDasharray="5 4" /><Curve points={points} px={px} py={py} tone={tone.water} width={3} /><circle cx={px(low[0])} cy={py(low[1])} r="6" fill={c.ink} /><Mark x={px(7.8)} y={py(0.7)} anchor="end">hard for many fish</Mark></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Legend items={[['Oxygen', tone.water], ['Below 5 mg/L', tone.load], ['Most oxygen the water can hold at 20 °C', tone.world]]} />
    <ControlGroup title="Waste and stirring">
      <Slider name="Oxygen the waste needs" value={demandMgL} min={0} max={20} format={value => `${value} mg/L`} onChange={setDemand} />
      <Slider name="New oxygen from the air" value={reaerationPerDay} min={0.5} max={2} step={0.1} format={value => `${count(value, 1)} per day`} onChange={setReaeration} />
    </ControlGroup>
    <Metrics items={[['Lowest oxygen', `${count(low[1], 1)} mg/L`], ['Found after', `${count(low[0], 1)} days`], ['Stretch below 5 mg/L', `${count(poor, 1)} days`]]} />
  </Lab>;
}
