import React, { useState } from 'react';
import { readingGroups, spreadOfMean } from './models.js';
import { bell, ControlGroup, Curve, Diamond, Drawing, FigurePlot, inUnit, Lab, Ledger, Legend, Mark, Metrics, PlotStage, samples, show, Slider, StagePair, tone } from './LabParts.jsx';

const range = [17.9, 22.1];

export default function DistributionLab() {
  const [readingSpread, setReadingSpread] = useState(0.4);
  const [count, setCount] = useState(4);
  const [shift, setShift] = useState(0);
  const centre = 20 + shift;
  const meanSpread = spreadOfMean(readingSpread, count);
  const groups = readingGroups({ count, readingSpread, centre });
  return <Lab caption="The bath is really at 20 °C. Each row is one group of independent, invented readings, and its diamond is their mean. In the second drawing both curves are drawn to the same height, so compare their widths.">
    <StagePair>
      <PlotStage formula={`8 groups of ${count}`}><Drawing height={260} maxWidth={440} label={`Eight groups of ${count} readings with their means, centred at ${show(centre, 1)} degrees.`}>{width => <FigurePlot x={16} y={26} w={width - 32} h={184} xDomain={range} yDomain={[0, 9]} xTicks={[18, 19, 20, 21, 22]} xLabel="Temperature (°C)">{(px, py) => <>
        <path d={`M${px(20)} ${py(0)}V${py(9)}`} stroke={tone.truth} strokeWidth="2" strokeDasharray="6 4" />{groups.map((group, row) => <g key={row}>{group.readings.filter(v => v > range[0] && v < range[1]).map((v, k) => <circle key={k} cx={px(v)} cy={py(8.3 - row)} r="3.6" fill={tone.reading} fillOpacity=".75" />)}<Diamond x={px(group.mean)} y={py(8.3 - row)} color={tone.model} /></g>)}<Mark x={px(20)} y={18} color={tone.truth}>true 20 °C</Mark></>}</FigurePlot>}</Drawing></PlotStage>
      <PlotStage formula="widths in the long run"><Drawing height={260} maxWidth={440} label={`Single readings spread by ${show(readingSpread, 2)} degrees and means by ${show(meanSpread, 2)} degrees.`}>{width => <FigurePlot x={16} y={26} w={width - 32} h={184} xDomain={range} yDomain={[0, 1.1]} xTicks={[18, 19, 20, 21, 22]} xLabel="Temperature (°C)">{(px, py) => <>
        <path d={`M${px(20)} ${py(0)}V${py(1.1)}`} stroke={tone.truth} strokeWidth="2" strokeDasharray="6 4" /><Curve points={samples(v => bell(v, centre, readingSpread), ...range, 200)} px={px} py={py} tone={tone.reading} width={2.8} /><Curve points={samples(v => bell(v, centre, meanSpread), ...range, 300)} px={px} py={py} tone={tone.model} width={2.8} dash="7 4" />
        <path d={`M${px(centre - readingSpread)} ${py(0.607)}H${px(centre + readingSpread)}`} stroke={tone.reading} strokeWidth="1.8" /><Mark x={px(20)} y={18} color={tone.truth}>true 20 °C</Mark></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Legend items={[['Single readings', tone.reading, 'dot'], ['Means of groups', tone.model, 'dashed'], ['True bath', tone.truth, 'dashed']]} />
    <ControlGroup title="Readings">
      <Slider name="Reading standard deviation" value={readingSpread} min={0.2} max={0.6} step={0.1} format={inUnit('°C', 1)} onChange={setReadingSpread} />
      <Slider name="Readings per mean" value={count} min={1} max={16} onChange={setCount} />
      <Slider name="Common shift" value={shift} min={-0.6} max={0.6} step={0.1} format={inUnit('°C', 1)} onChange={setShift} />
    </ControlGroup>
    <Metrics items={[['Centre of both', show(centre, 1, '°C')], ['Spread of one reading', show(readingSpread, 3, '°C')], ['Spread of a mean', show(meanSpread, 3, '°C')]]} />
    <Ledger label="Inspect distribution parameters" columns={['Model', 'Centre (°C)', 'Standard deviation (°C)']} rows={[['One reading', show(centre, 3), show(readingSpread, 3)], ['Mean of a group', show(centre, 3), show(meanSpread, 3)]]} />
  </Lab>;
}
