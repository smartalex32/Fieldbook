import React, { useState } from 'react';
import { logisticCount } from './dynamics-models.js';
import { ControlGroup, count, Curve, Drawing, FigurePlot, Frog, Lab, Legend, Mark, Metrics, Playback, PlotStage, Reeds, samples, signed, Slider, StagePair, tone, usePlayhead } from './LabParts.jsx';

const spots = Array.from({ length: 240 }, (_, k) => { const r = Math.sqrt((k + 0.5) / 240); const a = k * 2.39996; return [r * Math.cos(a), r * Math.sin(a)]; });

export default function PopulationLab() {
  const [initialCount, setCount] = useState(20);
  const [capacity, setCapacity] = useState(120);
  const [growthPerMonth, setGrowth] = useState(0.3);
  const time = usePlayhead({ duration: 24, rate: 2, step: 1, initial: 4 });
  const at = months => logisticCount({ initialCount, capacity, growthPerMonth, months });
  const now = at(time.time); const rate = growthPerMonth * now * (1 - now / capacity); const shown = Math.min(240, Math.round(now));
  return <Lab caption="Each frog in the pond stands for one animal. The dashed ring grows and shrinks with the number that the pond can support.">
    <StagePair>
      <PlotStage formula={`month ${count(time.time)}`}><Drawing height={250} maxWidth={440} label={`The pond has ${count(now)} frogs and room for ${capacity}.`}>{width => { const x = width / 2; const rx = Math.min(150, width / 2 - 12); const ring = Math.sqrt(capacity / 240); return <><ellipse cx={x} cy="112" rx={rx} ry="96" fill={tone.water} fillOpacity=".2" stroke={tone.water} strokeWidth="2" /><ellipse cx={x} cy="112" rx={rx * ring * 0.94} ry={90 * ring} fill="none" stroke={tone.load} strokeWidth="2.2" strokeDasharray="7 5" /><Reeds x={x + rx * 0.72} y={52} h={22} />{spots.slice(0, shown).map(([sx, sy], k) => <Frog key={k} x={x + sx * rx * 0.94} y={112 + sy * 90} scale={0.5} />)}<Mark x={x} y={236}>{`${count(now)} frogs, room for ${capacity}`}</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="frogs over two years"><Drawing height={250} maxWidth={440} label={`The count goes from ${initialCount} to ${count(at(24))} in 24 months.`}>{width => <FigurePlot x={48} y={34} w={width - 66} h={160} xDomain={[0, 24]} yDomain={[0, 250]} xTicks={[0, 6, 12, 18, 24]} yTicks={[0, 100, 200]} xLabel="Months" yLabel="Frogs">{(px, py) => <><path d={`M${px(0)} ${py(capacity)}H${px(24)}`} stroke={tone.load} strokeWidth="2.2" strokeDasharray="7 5" /><Curve points={samples(at, 0, 24)} px={px} py={py} tone={tone.life} width={3} /><circle cx={px(time.time)} cy={py(now)} r="6" fill={tone.life} /></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Playback clock={time} stepLabel="Step 1 month" readout={`month ${count(time.time, 1)}`} />
    <Legend items={[['Frogs', tone.life], ['Carrying capacity', tone.load]]} />
    <ControlGroup title="Pond and frogs">
      <Slider name="Frogs at the start" value={initialCount} min={0} max={240} step={10} format={value => String(value)} onChange={setCount} />
      <Slider name="Carrying capacity" value={capacity} min={60} max={240} step={10} format={value => String(value)} onChange={setCapacity} />
      <Slider name="Growth when rare" value={growthPerMonth} min={0} max={0.6} step={0.05} format={value => `${count(value, 2)} per month`} onChange={setGrowth} />
    </ControlGroup>
    <Metrics items={[['Change now', `${signed(rate, 1)} per month`], ['Change per frog', now > 0 ? `${signed(rate / now * 100, 1)}% per month` : 'no frogs'], ['After 24 months', `${count(at(24))} frogs`]]} />
  </Lab>;
}
