import React, { useState } from 'react';
import { sampledLoad, stormConcentration, stormFlow } from './system-models.js';
import { Area, c, ControlGroup, count, Curve, Drawing, FigurePlot, Lab, Legend, Metrics, PlotStage, samples, signed, Slider, StagePair, tone } from './LabParts.jsx';

export default function StormLoadLab() {
  const [everyHours, setEvery] = useState(6);
  const [firstHour, setFirst] = useState(3);
  const first = Math.min(firstHour, everyHours);
  const load = sampledLoad({ everyHours, firstHour: first });
  const dots = (px, py, f) => load.blocks.map(b => <circle key={b.hour} cx={px(b.hour)} cy={py(f(b.hour))} r="5" fill={c.ink} />);
  return <Lab caption="The dots are the moments when a bottle is filled. Each sample has to stand for all the hours around it. The nutrient arrives early in the storm, so a late or widely spaced sample can miss it.">
    <StagePair>
      <PlotStage formula="the storm at the outlet"><Drawing height={250} maxWidth={440} label={`Flow peaks at hour 8 and concentration at hour 6. ${load.blocks.length} samples are taken.`}>{width => <FigurePlot x={36} y={34} w={width - 54} h={160} xDomain={[0, 24]} yDomain={[0, 9]} xTicks={[0, 6, 12, 18, 24]} yTicks={[0, 4, 8]} xLabel="Hour of the storm" yLabel="Concentration (mg/L)">{(px, py) => <><Curve points={samples(h => stormFlow(h) * 4, 0, 24)} px={px} py={py} tone={tone.water} width={2.8} dash="7 4" /><Curve points={samples(stormConcentration, 0, 24)} px={px} py={py} tone={tone.load} width={3} />{dots(px, py, stormConcentration)}</>}</FigurePlot>}</Drawing></PlotStage>
      <PlotStage formula="load rate, real and estimated"><Drawing height={250} maxWidth={440} label={`The real load is ${count(load.trueKg)} kilograms and the samples suggest ${count(load.estimateKg)}.`}>{width => <FigurePlot x={42} y={34} w={width - 60} h={160} xDomain={[0, 24]} yDomain={[0, 50]} xTicks={[0, 6, 12, 18, 24]} yTicks={[0, 20, 40]} xLabel="Hour of the storm" yLabel="Load (kg per hour)">{(px, py) => { const rate = h => stormFlow(h) * stormConcentration(h) * 3.6; return <><Area points={samples(rate, 0, 24)} px={px} py={py} tone={tone.load} opacity={0.3} /><Curve points={samples(rate, 0, 24)} px={px} py={py} tone={tone.load} width={2.4} />{load.blocks.map(b => <rect key={b.hour} x={px(b.from)} y={py(b.rateKgH)} width={px(b.to) - px(b.from)} height={py(0) - py(b.rateKgH)} fill={tone.store} fillOpacity=".18" stroke={tone.store} strokeWidth="1.8" />)}{dots(px, py, rate)}</>; }}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Legend items={[['Concentration, and real load', tone.load], ['Flow (m³/s, drawn × 4)', tone.water], ['Estimate from samples', tone.store], ['Sample', c.ink]]} />
    <ControlGroup title="Sampling plan">
      <Slider name="Hours between samples" value={everyHours} min={1} max={12} format={value => `${value} h`} onChange={value => { setEvery(value); setFirst(f => Math.min(f, value)); }} />
      <Slider name="First sample at" value={first} min={0} max={everyHours} format={value => `hour ${value}`} onChange={setFirst} />
    </ControlGroup>
    <Metrics items={[['Real load', `${count(load.trueKg)} kg`], ['Estimated load', `${count(load.estimateKg)} kg`], ['Error', `${signed((load.estimateKg / load.trueKg - 1) * 100)}%`], ['Bottles used', String(load.blocks.length)]]} />
  </Lab>;
}
