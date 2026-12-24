import React, { useState } from 'react';
import { storageDuty } from './storage-models.js';
import { Arrow, Battery, c, ControlGroup, count, Curve, Drawing, FigurePlot, Lab, Legend, Mark, Metrics, Note, PlotStage, Slider, StagePair, tone } from './LabParts.jsx';

const kwh = value => `${value.toFixed(2)} kWh`;

function Levels({ inputs, result }) {
  const kept = inputs.inventoryKwh - result.heldLossKwh;
  const refilled = result.endingKwh + result.rechargeAcKwh * 0.9;
  return <Drawing height={256} maxWidth={440} label={`The store starts at ${inputs.inventoryKwh} kilowatt-hours, has ${count(kept)} when the outage begins, ${count(result.endingKwh)} after it and ${count(refilled)} after recharging.`}>
    {width => { const step = width / 4; return <>{[['full', inputs.inventoryKwh], ['waiting', kept], ['outage', result.endingKwh], ['recharge', refilled]].map(([name, value], k) => { const x = step * (k + 0.5); return <g key={name}><Battery x={x} y={122} w={Math.min(54, step - 18)} h={150} level={inputs.inventoryKwh > 0 ? value / inputs.inventoryKwh : 0} tone={tone.stored} /><Mark x={x} y={126}>{count(value)}</Mark><Mark x={x} y={222}>{name}</Mark>{k > 0 && <Arrow x1={x - step / 2 - 6} y1={30} x2={x - step / 2 + 7} y2={30} color={c.muted} width={2} />}</g>; })}<Note x={width / 2} y={246}>kWh inside, after each stage</Note></>; }}
  </Drawing>;
}

function Outage({ inputs, result }) {
  const span = Math.max(12, inputs.outageHours);
  const deliver = hour => Math.min(4 * hour, inputs.dischargeKw * hour, inputs.inventoryKwh * inputs.retention * 0.8);
  const top = span * 4;
  return <Drawing height={256} maxWidth={440} label={`During ${inputs.outageHours} hours the load needs ${result.demandKwh} kilowatt-hours and receives ${count(result.deliveredKwh)}.`}>
    {width => <FigurePlot x={48} y={34} w={width - 66} h={166} xDomain={[0, span]} yDomain={[0, top]} xTicks={[0, span / 2, span]} yTicks={[0, top / 2, top]} xLabel="Hours into the outage" yLabel="Energy (kWh)">{(px, py) => { const line = Array.from({ length: 61 }, (_, k) => { const h = inputs.outageHours * k / 60; return [h, deliver(h)]; }); const end = inputs.outageHours; return <>
      {end > 0 && <path d={`M${px(0)} ${py(0)}L${px(end)} ${py(4 * end)}` + line.slice().reverse().map(([h, e]) => `L${px(h)} ${py(e)}`).join('') + 'Z'} fill={tone.lost} fillOpacity=".25" />}<Curve points={[[0, 0], [end, 4 * end]]} px={px} py={py} tone={c.ink} width={2.4} dash="3 5" /><Curve points={line} px={px} py={py} tone={tone.electric} width={3.4} /><circle cx={px(end)} cy={py(result.deliveredKwh)} r="6" fill={tone.electric} />
    </>; }}</FigurePlot>}
  </Drawing>;
}

export default function DurationLab() {
  const [inventoryKwh, setInventory] = useState(150);
  const [retentionPercent, setRetention] = useState(80);
  const [dischargeKw, setDischarge] = useState(4);
  const [outageHours, setOutage] = useState(4);
  const [rechargeHours, setRecharge] = useState(8);
  const inputs = { inventoryKwh, retention: retentionPercent / 100, dischargeKw, outageHours, rechargeHours };
  const result = storageDuty(inputs);
  const cause = result.shortageKwh < 0.005 ? 'None' : dischargeKw < 4 && result.endingKwh > 0.005 ? 'Too little power' : dischargeKw < 4 ? 'Power and energy' : 'Too little energy';
  return <Lab caption="The store is full, waits, serves a 4 kW load in the outage, and then recharges. The dotted line is what the load needs, and the solid line is what it gets. The shaded gap is the shortfall. The store returns 80% of what it takes out, and recharging runs at up to 10 kW with 90% efficiency.">
    <StagePair>
      <PlotStage formula="four moments"><Levels {...{ inputs, result }} /></PlotStage>
      <PlotStage formula="inside the outage"><Outage {...{ inputs, result }} /></PlotStage>
    </StagePair>
    <Legend items={[['Stored', tone.stored], ['Reaches the load', tone.electric], ['Missing', tone.lost]]} />
    <ControlGroup title="Event and store">
      <Slider name="Outage duration" value={outageHours} min={0} max={72} step={4} format={value => `${value} h`} onChange={setOutage} />
      <Slider name="Discharge limit" value={dischargeKw} min={0} max={10} step={0.5} format={value => `${count(value, 1)} kW`} onChange={setDischarge} />
      <Slider name="Starting energy" value={inventoryKwh} min={0} max={400} step={10} format={value => `${value} kWh`} onChange={setInventory} />
      <Slider name="Kept while waiting" value={retentionPercent} min={0} max={100} step={5} format={value => `${value}%`} onChange={setRetention} />
      <Slider name="Recharge window" value={rechargeHours} min={0} max={24} format={value => `${value} h`} onChange={setRecharge} />
    </ControlGroup>
    <Metrics items={[['Outage demand', kwh(result.demandKwh)], ['Outage shortfall', kwh(result.shortageKwh)], ['Reason for the shortfall', cause], ['AC energy used to recharge', kwh(result.rechargeAcKwh)], ['Internal gap to full after recharge', kwh(result.refillGapKwh)]]} />
  </Lab>;
}
