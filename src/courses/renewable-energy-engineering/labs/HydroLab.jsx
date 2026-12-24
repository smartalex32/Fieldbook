import React, { useState } from 'react';
import { hydroPlant } from './plant-models.js';
import { c, ControlGroup, count, Dimension, Drawing, FigurePlot, Lab, Mark, Metrics, PlotStage, Slider, StagePair, tone, Water, Wheel, Wire } from './LabParts.jsx';

function Plant({ headM, flowM3s, volumeM3, plant }) {
  return <Drawing height={260} maxWidth={440} label={`Water drops ${headM} metres at ${flowM3s} cubic metres each second and gives ${count(plant.powerKw)} kilowatts.`}>
    {width => {
      const river = 224; const top = river - 10 - headM * 1.6; const turbineX = width * 0.62; const depth = 10 + volumeM3 / 14400 * 34;
      return <>
        <path d={`M8 ${top + depth}H${width * 0.34}L${width * 0.44} ${river}H8Z`} fill={tone.world} fillOpacity=".24" />{volumeM3 > 0 && <Water x={8} y={top} w={width * 0.34 - 8} h={depth} />}<path d={`M${width * 0.34} ${top - 8}V${top + depth}`} stroke={c.ink} strokeWidth="5" />
        {flowM3s > 0 && <Wire d={`M${width * 0.32} ${top + depth - 4}L${width * 0.5} ${river - 16}H${turbineX}`} tone={tone.flow} width={2 + flowM3s * 3.2} />}<Water x={turbineX} y={river} w={width - turbineX - 8} h={22} />
        <rect x={turbineX - 20} y={river - 38} width="40" height="38" rx="4" fill={c.plot} stroke={c.ink} strokeWidth="2" /><Wheel x={turbineX} y={river - 18} r={13} color={tone.electric} />
        <Wire d={`M${width * 0.36} ${top}H${width - 14}`} tone={c.muted} dash="3 4" width={1.4} /><Dimension x1={width - 18} x2={width - 18} y1={top} y2={river} /><Mark x={width - 40} y={(top + river) / 2 + 5} anchor="end">{`${headM} m`}</Mark><Mark x={turbineX} y={river - 46} color={tone.electric}>{`${count(plant.powerKw)} kW`}</Mark>
      </>;
    }}
  </Drawing>;
}

function Release({ plant }) {
  // Both axes stay fixed, so a taller or longer block always means more power or more time.
  const [top, span] = [3500, 8];
  return <Drawing height={260} maxWidth={440} label={`The stored water lasts ${count(plant.hours, 1)} hours and gives ${count(plant.energyKwh)} kilowatt-hours.`}>
    {width => <FigurePlot x={54} y={34} w={width - 72} h={170} xDomain={[0, span]} yDomain={[0, top]} xTicks={[0, 2, 4, 6, 8]} yTicks={[0, 1000, 2000, 3000].map(value => [value, count(value)])} xLabel="Hours of release" yLabel="Power (kW)">{(px, py) => <>
      <rect x={px(0)} y={py(plant.powerKw)} width={px(plant.hours) - px(0)} height={py(0) - py(plant.powerKw)} fill={tone.electric} fillOpacity=".34" stroke={tone.electric} strokeWidth="2.4" /><Mark x={px(span / 2)} y={py(top) + 18}>{plant.energyKwh > 0 ? `area: ${count(plant.energyKwh)} kWh` : 'nothing to release'}</Mark>
    </>}</FigurePlot>}
  </Drawing>;
}

export default function HydroLab() {
  const [headM, setHead] = useState(30);
  const [flowM3s, setFlow] = useState(2);
  const [volumeM3, setVolume] = useState(7200);
  const plant = hydroPlant({ headM, flowM3s, volumeM3 });
  return <Lab caption="Head is the usable drop. Head and flow together set the power, which is the height of the block. The stored water sets how long the block lasts. The turbine and generator turn 85% of the water’s energy into electricity.">
    <StagePair>
      <PlotStage formula="the plant"><Plant {...{ headM, flowM3s, volumeM3, plant }} /></PlotStage>
      <PlotStage formula="until the store is empty"><Release plant={plant} /></PlotStage>
    </StagePair>
    <ControlGroup title="Site and operation">
      <Slider name="Net head" value={headM} min={5} max={100} step={5} format={value => `${value} m`} onChange={setHead} />
      <Slider name="Flow" value={flowM3s} min={0} max={4} step={0.5} format={value => `${count(value, 1)} m³/s`} onChange={setFlow} />
      <Slider name="Stored water" value={volumeM3} min={0} max={14400} step={1200} format={value => `${count(value)} m³`} onChange={setVolume} />
    </ControlGroup>
    <Metrics items={[['Power', `${count(plant.powerKw)} kW`], ['Lasts', flowM3s > 0 ? `${count(plant.hours, 1)} h` : 'No flow'], ['Energy', `${count(plant.energyKwh)} kWh`]]} />
  </Lab>;
}
