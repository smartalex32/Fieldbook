import React, { useState } from 'react';
import { windPower } from './models.js';
import { windSite } from './plant-models.js';
import { c, ControlGroup, count, Curve, Drawing, FigurePlot, Lab, Legend, Mark, Metrics, Note, percent, PlotStage, samples, Slider, StagePair, tone, within } from './LabParts.jsx';

const speeds = [0, 5, 10, 15, 20, 25];
const beyond = bins => bins.reduce((sum, bin) => sum + (bin.speed < 26 ? 0 : bin.share), 0);
const inView = bins => bins.filter(bin => bin.speed < 26);

function Hours({ site }) {
  const top = [0.08, 0.2].find(limit => site.bins.every(bin => bin.share <= limit));
  return <Drawing height={250} maxWidth={440} label={`Share of the hours at each wind speed. The mean is ${count(site.meanSpeed, 1)} metres per second.`}>
    {width => <FigurePlot x={48} y={34} w={width - 66} h={160} xDomain={[0, 26]} yDomain={[0, top]} xTicks={speeds} yTicks={[0, top / 2, top].map(value => [value, percent(value)])} xLabel="Wind speed (m/s)" yLabel="Share of the hours">{(px, py) => <>
      {inView(site.bins).map(bin => <rect key={bin.speed} x={px(bin.speed - 0.25)} y={py(bin.share)} width={px(0.5) - px(0) - 1} height={py(0) - py(bin.share)} fill={tone.flow} fillOpacity=".5" />)}
      <path d={`M${px(site.meanSpeed)} ${py(0)}V${py(top * 0.86)}`} stroke={c.ink} strokeWidth="2" strokeDasharray="5 3" /><Mark x={within(px(3), px(site.meanSpeed), px(22))} y={py(top * 0.91)}>{`mean ${count(site.meanSpeed, 1)}`}</Mark>{beyond(site.bins) >= 0.005 && <><Note x={px(26)} y={py(top * 0.76)} anchor="end">{`${percent(beyond(site.bins))} of hours`}</Note><Note x={px(26)} y={py(top * 0.76) + 17} anchor="end">are faster still</Note></>}
    </>}</FigurePlot>}
  </Drawing>;
}

function Energy({ site }) {
  const most = Math.max(...site.bins.map(bin => bin.partKw), 0.001);
  return <Drawing height={250} maxWidth={440} label={`Energy from each wind speed, with the turbine curve above it. The mean output is ${count(site.meanKw)} kilowatts.`}>
    {width => <FigurePlot x={48} y={34} w={width - 66} h={160} xDomain={[0, 26]} yDomain={[0, 900]} xTicks={speeds} yTicks={[0, 400, 800]} xLabel="Wind speed (m/s)" yLabel="Turbine power (kW)">{(px, py) => <>
      {inView(site.bins).map(bin => <rect key={bin.speed} x={px(bin.speed - 0.25)} y={py(700 * bin.partKw / most)} width={px(0.5) - px(0) - 1} height={py(0) - py(700 * bin.partKw / most)} fill={tone.electric} fillOpacity=".4" />)}
      <Curve points={[...samples(v => windPower(v).electricalKw, 0, 24.99, 160), [25, 0], [26, 0]]} px={px} py={py} tone={tone.electric} width={3} /><circle cx={px(site.meanSpeed)} cy={py(site.atMeanKw)} r="6" fill={c.plot} stroke={c.ink} strokeWidth="2.4" /><path d={`M${px(0)} ${py(site.meanKw)}H${px(26)}`} stroke={tone.lost} strokeWidth="2.6" strokeDasharray="7 4" />
    </>}</FigurePlot>}
  </Drawing>;
}

export default function WindSiteLab() {
  const [scale, setScale] = useState(8.5);
  const [shape, setShape] = useState(2);
  const site = windSite({ scale, shape });
  return <Lab caption="The first chart shows how often each wind speed comes. The second multiplies those hours by the turbine curve. Its bars show which wind speeds bring the energy. Their height is relative to the tallest bar.">
    <StagePair>
      <PlotStage formula="how often"><Hours site={site} /></PlotStage>
      <PlotStage formula="how much energy"><Energy site={site} /></PlotStage>
    </StagePair>
    <Legend items={[['Hours', tone.flow], ['Turbine curve and energy', tone.electric], ['True mean output', tone.lost], ['Curve at the mean speed', c.ink]]} />
    <ControlGroup title="The site">
      <Slider name="Windiness (scale c)" value={scale} min={4} max={14} step={0.5} format={value => `${count(value, 1)} m/s`} onChange={setScale} />
      <Slider name="Steadiness (shape k)" value={shape} min={1.5} max={4} step={0.1} format={value => count(value, 1)} onChange={setShape} />
    </ControlGroup>
    <Metrics items={[['Mean output', `${count(site.meanKw)} kW`], ['Curve at the mean speed', `${count(site.atMeanKw)} kW`], ['Capacity factor', percent(site.capacityFactor, 1)], ['Energy in a year', `${count(site.yearMwh)} MWh`]]} />
  </Lab>;
}
