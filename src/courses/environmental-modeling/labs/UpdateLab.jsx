import React, { useState } from 'react';
import { updateStorage } from './system-models.js';
import { c, Area, ControlGroup, count, Curve, Drawing, FigurePlot, Lab, Legend, Mark, Metrics, percent, PlotStage, samples, signed, Slider, StagePair, Tank, tone } from './LabParts.jsx';

const forecastM3 = 1000;
const bell = (mean, sd) => x => 1000 * Math.exp(-(((x - mean) / sd) ** 2) / 2) / sd;

export default function UpdateLab() {
  const [forecastSd, setForecastSd] = useState(100);
  const [observedSd, setObservedSd] = useState(50);
  const [observedM3, setObserved] = useState(1200);
  const now = updateStorage({ forecastM3, forecastSd, observedM3, observedSd });
  const top = Math.ceil(1000 / now.analysisSd / 10 + 0.4) * 10;
  const levels = [['forecast', forecastM3, tone.water], ['reading', observedM3, tone.store], ['updated', now.analysisM3, tone.life]];
  return <Lab caption="A narrow curve means a more certain value. The update always lies between the forecast and the reading, and it is nearer to the narrower one.">
    <StagePair>
      <PlotStage formula="three estimates of one pool"><Drawing height={250} maxWidth={440} label={`Forecast ${forecastM3}, reading ${observedM3}, updated ${count(now.analysisM3)} cubic metres.`}>{width => levels.map(([name, value, color], k) => { const x = width * (0.18 + k * 0.32); const w = Math.min(86, width * 0.27); return <g key={name}><Tank x={x} y={186} w={w} h={136} level={value / 1600} color={color} /><Mark x={x} y={34}>{name}</Mark><Mark x={x} y={210}>{count(value)}</Mark><Mark x={x} y={228}>{`± ${count([forecastSd, observedSd, now.analysisSd][k])}`}</Mark></g>; })}</Drawing></PlotStage>
      <PlotStage formula="how certain each one is"><Drawing height={250} maxWidth={440} label={`The updated curve is centred on ${count(now.analysisM3)} with an uncertainty of ${count(now.analysisSd)}.`}>{width => <FigurePlot x={24} y={34} w={width - 48} h={160} xDomain={[500, 1700]} yDomain={[0, top]} xTicks={[600, 1000, 1400]} xLabel="Storage (m³)">{(px, py) => <>{[[forecastM3, forecastSd, tone.water, '7 4'], [observedM3, observedSd, tone.store, '3 4'], [now.analysisM3, now.analysisSd, tone.life]].map(([m, s, color, dash]) => <g key={color}><Area points={samples(bell(m, s), 500, 1700, 240)} px={px} py={py} tone={color} opacity={0.12} /><Curve points={samples(bell(m, s), 500, 1700, 240)} px={px} py={py} tone={color} width={2.8} dash={dash} /></g>)}<path d={`M${px(now.analysisM3)} ${py(0)}V${py(top)}`} stroke={c.ink} strokeWidth="1.6" strokeDasharray="4 4" /></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Legend items={[['Forecast', tone.water], ['Reading', tone.store], ['Updated', tone.life]]} />
    <ControlGroup title="Forecast and reading">
      <Slider name="Forecast uncertainty" value={forecastSd} min={20} max={200} step={10} format={value => `± ${value} m³`} onChange={setForecastSd} />
      <Slider name="Reading uncertainty" value={observedSd} min={20} max={200} step={10} format={value => `± ${value} m³`} onChange={setObservedSd} />
      <Slider name="Storage from the reading" value={observedM3} min={800} max={1400} step={50} format={value => `${count(value)} m³`} onChange={setObserved} />
    </ControlGroup>
    <Metrics items={[['Weight on the reading', percent(now.weight)], ['Correction', `${signed(now.incrementM3)} m³`], ['Updated uncertainty', `± ${count(now.analysisSd)} m³`]]} />
  </Lab>;
}
