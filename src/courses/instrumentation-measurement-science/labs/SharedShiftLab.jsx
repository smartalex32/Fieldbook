import React, { useState } from 'react';
import { sharedShiftTrials } from './models.js';
import { ControlGroup, Drawing, FigurePlot, inUnit, Lab, Legend, Mark, Metrics, PlotStage, show, Slider, StagePair, tone, within } from './LabParts.jsx';

const reach = 2;
const ticks = [[-2, '−2'], [-1, '−1'], [0, '0'], [1, '1'], [2, '2']];
/** Values past the end of the scale are kept on its edge. */
const onScale = value => within(-reach, value, reach);

export default function SharedShiftLab() {
  const [sharedSpread, setShared] = useState(0.3);
  const [ownSpread, setOwn] = useState(0.1);
  const { trials, average, difference, correlation } = sharedShiftTrials({ sharedSpread, ownSpread });
  return <Lab caption="Each dot is one of 60 invented trials. In a trial both probes get the same shift from the reference, and each adds a small error of its own. The trials are fixed, so only your settings move the dots.">
    <StagePair>
      <PlotStage formula="error of A against error of B"><Drawing height={280} maxWidth={400} label={`Sixty trials. The correlation is ${correlation === null ? 'undefined, because both spreads are zero' : show(correlation, 2)}.`}>{width => { const side = Math.min(200, width - 66); return <FigurePlot x={(width - side) / 2 + 12} y={34} w={side} h={side} xDomain={[-reach, reach]} yDomain={[-reach, reach]} xTicks={ticks} yTicks={ticks} xLabel="Error of A (°C)" yLabel="Error of B (°C)">{(px, py) => <><path d={`M${px(-reach)} ${py(-reach)}L${px(reach)} ${py(reach)}`} stroke={tone.truth} strokeWidth="1.8" strokeDasharray="5 4" />{trials.map((trial, k) => <circle key={k} cx={px(onScale(trial.a))} cy={py(onScale(trial.b))} r="3.4" fill={tone.reading} fillOpacity=".7" />)}</>}</FigurePlot>; }}</Drawing></PlotStage>
      <PlotStage formula="the same trials, combined"><Drawing height={280} maxWidth={420} label={`The average spreads by ${show(average, 2)} degrees and the difference by ${show(difference, 2)} degrees.`}>{width => <FigurePlot x={20} y={34} w={width - 40} h={200} xDomain={[-reach, reach]} yDomain={[0, 4]} xTicks={ticks} xLabel="Error (°C)">{(px, py) => <>
        <Mark x={px(-reach) + 6} y={py(3.62)} anchor="start">average of A and B</Mark><Mark x={px(-reach) + 6} y={py(1.62)} anchor="start">A minus B</Mark>
        {trials.map((trial, k) => <g key={k}><circle cx={px(onScale(trial.average))} cy={py(2.85 + ((k * 7) % 10 - 4.5) * 0.06)} r="3.4" fill={tone.reading} fillOpacity=".7" /><circle cx={px(onScale(trial.difference))} cy={py(0.85 + ((k * 7) % 10 - 4.5) * 0.06)} r="3.4" fill={tone.model} fillOpacity=".7" /></g>)}
        {[[average, 2.32], [difference, 0.32]].map(([spread, row]) => <path key={row} d={`M${px(-spread)} ${py(row)}H${px(spread)}`} stroke={tone.spread} strokeWidth="6" />)}</>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Legend items={[['One trial', tone.reading, 'dot'], ['Difference in that trial', tone.model, 'dot'], ['One standard deviation each way', tone.spread], ['Equal errors', tone.truth, 'dashed']]} />
    <ControlGroup title="Sources of error">
      <Slider name="Shared reference shift" value={sharedSpread} min={0} max={0.5} step={0.05} format={inUnit('°C', 2)} onChange={setShared} />
      <Slider name="Own error of each probe" value={ownSpread} min={0} max={0.5} step={0.05} format={inUnit('°C', 2)} onChange={setOwn} />
    </ControlGroup>
    <Metrics items={[['Correlation of A and B', correlation === null ? 'none to measure' : show(correlation, 2)], ['Uncertainty of the average', show(average, 3, '°C')], ['Uncertainty of A minus B', show(difference, 3, '°C')]]} />
  </Lab>;
}
