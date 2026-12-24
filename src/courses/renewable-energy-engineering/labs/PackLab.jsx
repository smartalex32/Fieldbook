import React, { useState } from 'react';
import { agedPack } from './plant-models.js';
import { Battery, c, ControlGroup, count, Curve, Drawing, FigurePlot, Lab, Legend, Mark, Metrics, Note, percent, PlotStage, samples, Slider, StagePair, tone } from './LabParts.jsx';

function Columns({ nominalKwh, pack, needKwh }) {
  const items = [['new', nominalKwh, tone.stored], ['aged', pack.effectiveKwh, tone.stored], ['usable', pack.usableKwh, tone.stored], ['at load', pack.deliveredKwh, tone.electric]];
  return <Drawing height={256} maxWidth={440} label={`A ${nominalKwh} kilowatt-hour pack delivers ${count(pack.deliveredKwh, 1)} at the end of its life. The load needs ${needKwh}.`}>
    {width => { const step = (width - 16) / 4; const base = 202; const k = 1.6; return <>
      {items.map(([name, value, color], i) => { const x = 8 + step * (i + 0.5); const w = step * 0.66; return <g key={name}><rect x={x - w / 2} y={base - nominalKwh * k} width={w} height={nominalKwh * k} rx="3" fill="none" stroke={tone.world} strokeWidth="1.4" strokeDasharray="4 4" /><rect x={x - w / 2} y={base - value * k} width={w} height={value * k} rx="3" fill={color} fillOpacity=".36" stroke={color} strokeWidth="1.8" /><Mark x={x} y={base + 20}>{name}</Mark><Mark x={x} y={base - 8}>{count(value, 1)}</Mark></g>; })}
      <path d={`M6 ${base - needKwh * k}H${width - 6}`} stroke={tone.lost} strokeWidth="2.6" strokeDasharray="8 4" /><Mark x={width / 2} y={244} color={pack.deliveredKwh >= needKwh - 0.05 ? tone.electric : tone.lost}>{pack.deliveredKwh >= needKwh - 0.05 ? 'covers the need' : `short by ${count(needKwh - pack.deliveredKwh, 1)} kWh`}</Mark>
    </>; }}
  </Drawing>;
}

function Fade({ inputs, needKwh }) {
  const at = share => agedPack({ ...inputs, retained: share / 100 }).deliveredKwh;
  return <Drawing height={256} maxWidth={440} label="Energy delivered against the capacity that is left. The line falls as the pack ages.">
    {width => <FigurePlot x={46} y={34} w={width - 64} h={166} xDomain={[100, 50]} yDomain={[0, 100]} xTicks={[[100, '100%'], [75, '75%'], [50, '50%']]} yTicks={[0, 50, 100]} xLabel="Capacity left, new to old" yLabel="Delivered (kWh)">{(px, py) => <><path d={`M${px(100)} ${py(needKwh)}H${px(50)}`} stroke={tone.lost} strokeWidth="2.6" strokeDasharray="8 4" /><Curve points={samples(at, 100, 50, 20)} px={px} py={py} tone={tone.electric} width={3} /><path d={`M${px(inputs.retained * 100)} ${py(0)}V${py(100)}`} stroke={c.ink} strokeWidth="1.4" strokeDasharray="4 3" /><circle cx={px(inputs.retained * 100)} cy={py(at(inputs.retained * 100))} r="6" fill={tone.electric} /></>}</FigurePlot>}
  </Drawing>;
}

export default function PackLab() {
  const [nominalKwh, setNominal] = useState(50);
  const [retained, setRetained] = useState(1);
  const [window, setWindow] = useState(0.8);
  const needKwh = 36;
  const inputs = { nominalKwh, retained, window };
  const pack = agedPack(inputs);
  return <Lab caption="The long dashed line is the 36 kWh that the station needs. Each column is what is left after one more reduction: age, then the allowed window, then 90% conversion to AC.">
    <StagePair>
      <PlotStage formula="from new pack to load (kWh)"><Columns {...{ nominalKwh, pack, needKwh }} /></PlotStage>
      <PlotStage formula="as the pack ages"><Fade {...{ inputs, needKwh }} /></PlotStage>
    </StagePair>
    <Legend items={[['Held in the pack', tone.stored], ['Delivered as AC', tone.electric], ['Needed', tone.lost]]} />
    <ControlGroup title="Pack">
      <Slider name="Capacity left" value={retained} min={0.5} max={1} step={0.05} format={value => percent(value)} onChange={setRetained} />
      <Slider name="Size when new" value={nominalKwh} min={20} max={110} step={2} format={value => `${value} kWh`} onChange={setNominal} />
      <Slider name="Allowed window" value={window} min={0.4} max={1} step={0.05} format={value => percent(value)} onChange={setWindow} />
    </ControlGroup>
    <Metrics items={[['Delivered now', `${count(pack.deliveredKwh, 1)} kWh`], ['Smallest size for this need', `${count(needKwh / (retained * window * 0.9), 1)} kWh`]]} />
  </Lab>;
}
