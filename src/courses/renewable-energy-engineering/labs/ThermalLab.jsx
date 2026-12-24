import React, { useState } from 'react';
import { engineShare, thermalStorage } from './storage-models.js';
import { Box, ControlGroup, count, Drawing, FlowBand, Lab, Legend, Mark, Metrics, Note, PlotStage, Select, Slider, percent, StagePair, Tank, tone } from './LabParts.jsx';

const kwh = value => `${value.toFixed(2)} kWh`;

function Store({ medium, massKg, temperatureSwingK, result }) {
  return <Drawing height={262} maxWidth={440} label={`${count(massKg)} kilograms of ${medium === 'water' ? 'water' : 'phase-change material'} hold ${count(result.storedKwh, 1)} kilowatt-hours of heat.`}>
    {width => { const x = width / 2; const h = 20 + massKg / 2000 * 150; const warm = medium === 'water' ? temperatureSwingK / 70 : 0.55; const base = 200; return <>
      <Tank x={x} y={base} w={120} h={176} level={0} /><rect x={x - 57} y={base - 3 - h} width="114" height={massKg > 0 ? h : 0} rx="3" fill={tone.flow} fillOpacity={0.3 * (1 - warm)} /><rect x={x - 57} y={base - 3 - h} width="114" height={massKg > 0 ? h : 0} rx="3" fill={tone.heat} fillOpacity={0.08 + warm * 0.5} />
      {medium !== 'water' && massKg > 0 && Array.from({ length: 6 }, (_, k) => <path key={k} d={`M${x - 42 + (k % 3) * 34} ${base - 14 - Math.floor(k / 3) * (h * 0.4)}l8 -9l8 9l-8 6Z`} fill="none" stroke={tone.stored} strokeWidth="1.8" />)}
      <Mark x={x} y={base - 142}>{massKg > 0 ? `${count(massKg)} kg` : 'empty'}</Mark><Mark x={x} y={base - 124}>{medium === 'water' ? `${temperatureSwingK} K warmer` : 'melts, no hotter'}</Mark><Mark x={x} y={224}>{`holds ${count(result.storedKwh, 1)} kWh of heat`}</Mark><Note x={x} y={244}>{medium === 'water' ? '4.18 kJ for each kg and K' : '150 kJ for each kg'}</Note>
    </>; }}
  </Drawing>;
}

function Routes({ result }) {
  const size = value => value * 0.42;
  const most = result.storedKwh;
  return <Drawing height={262} maxWidth={440} label={`From ${count(result.storedKwh, 1)} kilowatt-hours, ${count(result.heatKwh, 1)} arrive as heat, or ${count(result.electricityKwh, 1)} as electricity.`}>
    {width => { const [a, b] = [76, 190]; const from = 8; const mid = width * 0.4; const end = width - 62; return <>
      <Mark x={from} y={16} anchor="start">use the heat</Mark><Mark x={from} y={140} anchor="start">or make electricity</Mark>{[a, b].map(y => <g key={y}>{most > 0.05 && <FlowBand x1={from} y1={y} x2={mid} y2={y} size={Math.max(2, size(most))} tone={tone.stored} opacity={0.3} />}</g>)}
      {result.heatKwh > 0.05 && <FlowBand x1={mid + 4} y1={a} x2={end} y2={a} size={Math.max(2, size(result.heatKwh))} tone={tone.heat} />}<Mark x={end + 6} y={a + 5} anchor="start">{count(result.heatKwh, 1)}</Mark>
      <Box x={mid + 4} y={b - 24} w={58} h={48} lines={['engine', percent(engineShare)]} tone={tone.world} size={13} />{result.electricityKwh > 0.05 && <FlowBand x1={mid + 66} y1={b} x2={end} y2={b} size={Math.max(2, size(result.electricityKwh))} tone={tone.electric} />}<Mark x={end + 6} y={b + 5} anchor="start">{count(result.electricityKwh, 1)}</Mark><Note x={width - 8} y={250} anchor="end">arrow thickness: kWh</Note>
    </>; }}
  </Drawing>;
}

export default function ThermalLab() {
  const [medium, setMedium] = useState('water');
  const [massKg, setMass] = useState(1000);
  const [temperatureSwingK, setSwing] = useState(30);
  const [holdPercent, setHold] = useState(80);
  const inputs = { medium, massKg, temperatureSwingK, holdRetention: holdPercent / 100 };
  const result = thermalStorage(inputs);
  return <Lab caption="Water stores heat by getting hotter. The phase-change material stores it by melting. The same recovered heat can serve a process directly or drive an engine, but not both. The engine is assumed to turn 8% of the heat into electricity.">
    <StagePair>
      <PlotStage formula="the store"><Store {...inputs} result={result} /></PlotStage>
      <PlotStage formula="two ways to use it"><Routes result={result} /></PlotStage>
    </StagePair>
    <Legend items={[['Stored heat', tone.stored], ['Heat for a process', tone.heat], ['Electricity', tone.electric]]} />
    <ControlGroup title="Store">
      <Select name="Storage medium" value={medium} onChange={setMedium} options={[['water', 'Hot water'], ['phase-change', 'Phase-change material']]} />
      <Slider name="Medium mass" value={massKg} min={0} max={2000} step={100} format={value => `${count(value)} kg`} onChange={setMass} />
      {medium === 'water' && <Slider name="Usable temperature swing" value={temperatureSwingK} min={0} max={70} step={5} format={value => `${value} K`} onChange={setSwing} />}
      <Slider name="Heat kept while waiting" value={holdPercent} min={0} max={100} step={5} format={value => `${value}%`} onChange={setHold} />
    </ControlGroup>
    <Metrics items={[['Initial thermal inventory', kwh(result.storedKwh)], ['Direct heat delivered', kwh(result.heatKwh)], ['Electricity in place of direct heat', kwh(result.electricityKwh)]]} />
  </Lab>;
}
