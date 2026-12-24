import React, { useState } from 'react';
import { crossingYear, lifeTotal } from './system-models.js';
import { c, ChipToggle, ControlGroup, count, Curve, Drawing, FigurePlot, Lab, Legend, Mark, Metrics, PlotStage, Slider, StagePair, tone } from './LabParts.jsx';

const a = { buildT: 20, yearlyT: 0.7, units: 1 };

export default function LifeCycleLab() {
  const [buildT, setBuild] = useState(30);
  const [yearlyT, setYearly] = useState(0.3);
  const [years, setYears] = useState(20);
  const [half, setHalf] = useState(false);
  const b = { buildT, yearlyT, units: half ? 2 : 1 };
  const totals = [lifeTotal(a, years), lifeTotal(b, years)]; const cross = crossingYear(a, b);
  const same = [0, 60].every(year => Math.abs(lifeTotal(a, year) - lifeTotal(b, year)) < 1e-9); const inView = cross !== null && cross <= 60;
  const top = Math.max(60, Math.ceil(Math.max(lifeTotal(a, 60), lifeTotal(b, 60)) / 20) * 20);
  return <Lab caption="A is fixed at 20 tonnes to build and 0.7 tonnes each year. Both designs must give the same service. If one unit of B gives half the service, two units are needed and everything about B doubles. The study length changes the question. Half the service changes the design.">
    <StagePair>
      <PlotStage formula={`totals after ${years} years`}><Drawing height={260} maxWidth={440} label={`Design A totals ${count(totals[0], 1)} tonnes and design B ${count(totals[1], 1)}.`}>{width => { const scale = 170 / Math.max(top * 0.6, ...totals); return <>{[a, b].map((d, k) => { const x = width * (0.28 + k * 0.44); const build = d.units * d.buildT * scale; const run = d.units * d.yearlyT * years * scale; const color = k ? tone.water : tone.load; const w = Math.min(92, width * 0.3); return <g key={k}><rect x={x - w / 2} y={208 - build} width={w} height={build} fill={color} fillOpacity=".5" stroke={color} strokeWidth="1.8" /><rect x={x - w / 2} y={208 - build - run} width={w} height={run} fill={color} fillOpacity=".16" stroke={color} strokeWidth="1.8" strokeDasharray="5 3" />{build > 18 && <Mark x={x} y={208 - build / 2 + 5}>build</Mark>}{run > 18 && <Mark x={x} y={208 - build - run / 2 + 5}>run</Mark>}<Mark x={x} y={202 - build - run}>{`${count(totals[k], 1)} t`}</Mark><Mark x={x} y={228}>{k ? half ? 'B, two units' : 'B' : 'A'}</Mark></g>; })}<path d={`M10 208H${width - 10}`} stroke={c.axis} strokeWidth="2" /><Mark x={width / 2} y={252}>tonnes of CO₂e</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="totals as the years go by"><Drawing height={260} maxWidth={440} label={same ? 'The two designs are level all the time.' : inView ? `The two designs are level after ${count(cross)} years.` : 'The two lines do not cross within 60 years.'}>{width => <FigurePlot x={42} y={34} w={width - 60} h={170} xDomain={[0, 60]} yDomain={[0, top]} xTicks={[0, 20, 40, 60]} yTicks={[0, top / 2, top]} xLabel="Years in use" yLabel="Total (tonnes CO₂e)">{(px, py) => <><Curve points={[[0, lifeTotal(a, 0)], [60, lifeTotal(a, 60)]]} px={px} py={py} tone={tone.load} width={3} /><Curve points={[[0, lifeTotal(b, 0)], [60, lifeTotal(b, 60)]]} px={px} py={py} tone={tone.water} width={3} dash="7 4" /><path d={`M${px(years)} ${py(0)}V${py(top)}`} stroke={c.ink} strokeWidth="1.8" strokeDasharray="4 4" />{inView && <circle cx={px(cross)} cy={py(lifeTotal(a, cross))} r="6" fill={c.ink} />}</>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Legend items={[['Design A', tone.load], ['Design B', tone.water], ['End of the study, and level point', c.ink]]} />
    <ControlGroup title="Design B and the study">
      <Slider name="Building B" value={buildT} min={10} max={50} step={1} format={value => `${value} t`} onChange={setBuild} />
      <Slider name="Running B" value={yearlyT} min={0} max={1} step={0.1} format={value => `${count(value, 1)} t a year`} onChange={setYearly} />
      <Slider name="Years in the study" value={years} min={5} max={60} step={5} format={value => `${value} years`} onChange={setYears} />
      <ChipToggle label="B gives half the service" checked={half} onChange={setHalf} />
    </ControlGroup>
    <Metrics items={[['Lower total', Math.abs(totals[0] - totals[1]) < 0.05 ? 'level' : totals[0] < totals[1] ? 'A' : 'B'], ['Difference', `${count(Math.abs(totals[0] - totals[1]), 1)} t`], ['Level after', same ? 'always' : cross === null ? 'never' : cross === 0 ? 'at the start' : `${count(cross, 1)} years`]]} />
  </Lab>;
}
