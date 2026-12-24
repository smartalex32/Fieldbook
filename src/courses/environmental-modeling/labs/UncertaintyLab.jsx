import React, { useState } from 'react';
import { compareStormUncertainty } from './spatial-models.js';
import { Column, ControlGroup, count, Drawing, FigurePlot, Lab, Legend, Metrics, percent, PlotStage, Slider, StagePair, tone } from './LabParts.jsx';

const top = 150_000; const binSize = 5_000;
const ticks = [0, [50_000, '50'], [100_000, '100'], [150_000, '150']];
const options = [['baseline', 'Today', tone.water], ['restored', 'Restored', tone.life]];

export default function UncertaintyLab() {
  const [meanRainMm, setRain] = useState(40);
  const [spreadMm, setSpread] = useState(10);
  const [thresholdM3, setThreshold] = useState(60_000);
  const result = compareStormUncertainty({ meanRainMm, spreadMm, thresholdM3 });
  const bins = volumes => Array.from({ length: top / binSize }, (_, k) => volumes.filter(v => v >= k * binSize && v < (k + 1) * binSize).length / result.trials);
  const tallest = Math.max(...options.flatMap(([key]) => bins(result[key].sortedVolumes)));
  const high = tallest > 0.5 ? 1 : tallest > 0.2 ? 0.5 : 0.2;
  const steps = sorted => [[0, 0], ...sorted.flatMap((v, k) => [[v, k / sorted.length], [v, (k + 1) / sorted.length]]), [top, 1]];
  return <Lab caption={`Each of the ${result.trials} trials draws one rain total from the chosen range and gives it to both designs. Today the open soil keeps 12 mm. After restoration it keeps 20 mm. A trial counts as over the limit when its runoff is above the dashed line.`}>
    <StagePair>
      <PlotStage formula="how often each runoff occurs"><Drawing height={270} maxWidth={440} label={`Runoff from the trials. ${percent(result.baseline.exceedances / result.trials)} are over the limit today and ${percent(result.restored.exceedances / result.trials)} after restoration.`}>{width => <>{options.map(([key, name, color], row) => <FigurePlot key={key} x={48} y={28 + row * 112} w={width - 66} h={74} xDomain={[0, top]} yDomain={[0, high]} xTicks={row ? ticks : []} yTicks={[[0, '0%'], [high, `${high * 100}%`]]} xLabel={row ? 'Runoff (thousand m³)' : undefined} yLabel={name}>{(px, py) => <>{bins(result[key].sortedVolumes).map((share, k) => share > 0 && <Column key={k} x={px((k + 0.5) * binSize)} base={py(0)} w={px(binSize) - px(0) - 2} h={py(0) - py(share)} color={(k + 0.5) * binSize > thresholdM3 ? tone.load : color} />)}<path d={`M${px(thresholdM3)} ${py(0)}V${py(high)}`} stroke={tone.load} strokeWidth="2" strokeDasharray="6 4" /></>}</FigurePlot>)}</>}</Drawing></PlotStage>
      <PlotStage formula="share of trials at or below each runoff"><Drawing height={270} maxWidth={440} label={`Cumulative trial shares for both designs, with the limit at ${count(thresholdM3)} cubic metres.`}>{width => <FigurePlot x={52} y={34} w={width - 70} h={180} xDomain={[0, top]} yDomain={[0, 1]} xTicks={ticks} yTicks={[[0, '0%'], [0.5, '50%'], [1, '100%']]} xLabel="Runoff (thousand m³)" yLabel="Share of trials">{(px, py) => <>{options.map(([key, , color]) => <path key={key} d={'M' + steps(result[key].sortedVolumes).map(([v, s]) => `${px(Math.min(top, v)).toFixed(1)} ${py(s).toFixed(1)}`).join('L')} fill="none" stroke={color} strokeWidth="3" />)}<line x1={px(thresholdM3)} x2={px(thresholdM3)} y1={py(0)} y2={py(1)} stroke={tone.load} strokeWidth="2.2" strokeDasharray="4 4" /></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Legend items={[['Today', tone.water], ['Restored', tone.life], ['Limit, and trials over it', tone.load]]} />
    <ControlGroup title="Rain and limit">
      <Slider name="Central rainfall" value={meanRainMm} min={15} max={60} format={value => `${value} mm`} onChange={setRain} />
      <Slider name="Rain may differ by" value={spreadMm} min={0} max={20} format={value => `±${value} mm`} onChange={setSpread} />
      <Slider name="Event runoff threshold" value={thresholdM3} min={10_000} max={90_000} step={1_000} format={value => `${count(value)} m³`} onChange={setThreshold} />
    </ControlGroup>
    <Metrics items={[['Over the limit today', percent(result.baseline.exceedances / result.trials)], ['Over it when restored', percent(result.restored.exceedances / result.trials)], ['Middle runoff today', `${count(result.baseline.medianM3)} m³`], ['Middle 90% today', `${count(result.baseline.lowerM3 / 1000)} to ${count(result.baseline.upperM3 / 1000)} thousand m³`]]} />
  </Lab>;
}
