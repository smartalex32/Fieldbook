import React, { useState } from 'react';
import { flowPlant } from './plant-models.js';
import { Arrow, c, ControlGroup, count, Drawing, FigurePlot, Lab, Legend, Mark, Metrics, PlotStage, Slider, StagePair, Tank, tone, Wire } from './LabParts.jsx';

function Plant({ stackKw, tankKwh, plant }) {
  return <Drawing height={256} maxWidth={440} label={`Tanks for ${count(tankKwh)} kilowatt-hours and a stack for ${stackKw} kilowatts.`}>
    {width => { const w = 28 + tankKwh / 4000 * (width * 0.3 - 28); const cells = Math.round(stackKw / 50); const mid = width / 2; const low = 186; const back = low - Math.min(104, 16 * cells - 6); return <>
      <Tank x={w / 2 + 10} y={low} w={w} h={120} level={0.88} color={tone.stored} /><Tank x={width - w / 2 - 10} y={low} w={w} h={120} level={0.88} color={tone.flow} />
      <Wire d={`M${w + 12} ${low - 10}H${mid - 30}M${mid - 30} ${back}H${w + 12}`} tone={tone.stored} width={4} /><Wire d={`M${width - w - 12} ${low - 10}H${mid + 30}M${mid + 30} ${back}H${width - w - 12}`} tone={tone.flow} width={4} />
      {Array.from({ length: cells }, (_, k) => <g key={k}><rect x={mid - 30} y={low - 16 * (k + 1)} width="30" height="13" fill={tone.stored} fillOpacity=".4" stroke={tone.electric} strokeWidth="1.6" /><rect x={mid} y={low - 16 * (k + 1)} width="30" height="13" fill={tone.flow} fillOpacity=".4" stroke={tone.electric} strokeWidth="1.6" /></g>)}
      <Wire d={`M${mid} ${low - 16 * cells - 4}V30`} tone={tone.electric} width={3} /><Arrow x1={mid} y1={44} x2={mid} y2={26} color={tone.electric} width={3} /><Mark x={mid + 10} y={36} anchor="start">{`${count(plant.netKw)} kW out`}</Mark><Mark x={mid} y={210}>{`stack ${stackKw} kW`}</Mark><Mark x={mid} y={234}>{`tanks ${count(tankKwh)} kWh`}</Mark>
    </>; }}
  </Drawing>;
}

function Delivery({ stackKw, plant }) {
  return <Drawing height={256} maxWidth={440} label={`Net power of ${count(plant.netKw)} kilowatts for ${count(plant.hours, 1)} hours.`}>
    {width => <FigurePlot x={48} y={34} w={width - 66} h={166} xDomain={[0, 24]} yDomain={[0, 500]} xTicks={[0, 8, 16, 24]} yTicks={[0, 250, 500]} xLabel="Hours at full power" yLabel="Power (kW)">{(px, py) => { const end = Math.min(24, plant.hours); return <><rect x={px(0)} y={py(stackKw)} width={px(end) - px(0)} height={py(0) - py(stackKw)} fill={tone.lost} fillOpacity=".3" stroke={tone.lost} strokeWidth="1.4" /><rect x={px(0)} y={py(plant.netKw)} width={px(end) - px(0)} height={py(0) - py(plant.netKw)} fill={c.plot} /><rect x={px(0)} y={py(plant.netKw)} width={px(end) - px(0)} height={py(0) - py(plant.netKw)} fill={tone.electric} fillOpacity=".36" stroke={tone.electric} strokeWidth="2" /><Mark x={px(24) - 2} y={py(470)} anchor="end">{plant.hours > 24 ? `runs on for ${count(plant.hours)} h` : `${count(plant.netKwh)} kWh delivered`}</Mark></>; }}</FigurePlot>}
  </Drawing>;
}

export default function FlowBatteryLab() {
  const [stackKw, setStack] = useState(250);
  const [tankKwh, setTank] = useState(2000);
  const [pumpKw, setPump] = useState(12);
  const plant = flowPlant({ stackKw, tankKwh, pumpKw });
  return <Lab caption="Larger tanks make the block longer. A larger stack makes it taller. The thin strip on top is what the converter loses and the pumps use.">
    <StagePair>
      <PlotStage formula="the plant"><Plant {...{ stackKw, tankKwh, plant }} /></PlotStage>
      <PlotStage formula="one full discharge"><Delivery {...{ stackKw, plant }} /></PlotStage>
    </StagePair>
    <Legend items={[['Delivered', tone.electric], ['Converter loss and pumps', tone.lost]]} />
    <ControlGroup title="Sizes">
      <Slider name="Tank energy" value={tankKwh} min={400} max={4000} step={100} format={value => `${count(value)} kWh`} onChange={setTank} />
      <Slider name="Stack power" value={stackKw} min={100} max={400} step={50} format={value => `${value} kW`} onChange={setStack} />
      <Slider name="Pumps and controls" value={pumpKw} min={0} max={40} step={2} format={value => `${value} kW`} onChange={setPump} />
    </ControlGroup>
    <Metrics items={[['Net power', `${count(plant.netKw)} kW`], ['Lasts', `${count(plant.hours, 1)} h`], ['Delivered energy', `${count(plant.netKwh)} kWh`]]} />
  </Lab>;
}
