import React, { useState } from 'react';
import { hydrogenChain } from './plant-models.js';
import { c, ControlGroup, count, Drawing, Lab, Legend, Mark, Metrics, Note, percent, PlotStage, Slider, StagePair, tone, Wire } from './LabParts.jsx';

// Bars show each step for 1 kWh delivered, so a better machine shortens them.
function Chain({ chain, inputs }) {
  const steps = [['electricity in', chain.inputKwh, tone.electric], ['made', chain.madeKwh, tone.stored], ['into fuel cell', chain.atFuelCellKwh, tone.stored], ['delivered', chain.deliveredKwh, tone.electric]];
  const top = chain.inputKwh / chain.deliveredKwh <= 4 ? 4 : 10;
  return <Drawing height={300} maxWidth={440} label={`It takes ${count(chain.inputKwh)} kilowatt-hours of electricity to deliver ${count(chain.deliveredKwh)}. The fuel cell runs at ${inputs.loadKw} kilowatts.`}>
    {width => { const size = kwh => (width - 24) * kwh / chain.deliveredKwh / top; return <>
      {steps.map(([name, value, color], k) => { const y = 26 + k * 56; const w = size(value); return <g key={name}><Mark x={12} y={y - 6} anchor="start">{`${name}: ${count(value)} kWh`}</Mark><rect x="12" y={y} width={w} height="24" rx="3" fill={color} fillOpacity=".36" stroke={color} strokeWidth="1.8" />{k > 0 && <rect x={12 + w} y={y} width={size(steps[k - 1][1]) - w} height="24" rx="3" fill={tone.lost} fillOpacity=".22" />}</g>; })}
      <Wire d={`M12 236H${width - 12}`} width={1.6} />{(top === 4 ? [0, 1, 2, 3, 4] : [0, 5, 10]).map(tick => { const x = 12 + (width - 24) * tick / top; return <g key={tick}><Wire d={`M${x} 236v6`} width={1.6} /><Note x={x} y={258} anchor={tick === 0 ? 'start' : tick === top ? 'end' : 'middle'}>{tick}</Note></g>; })}<Note x={width / 2} y={282}>kWh for each kWh delivered</Note>
    </>; }}
  </Drawing>;
}

const perTank = 100;

function Store({ chain, hours }) {
  return <Drawing height={300} maxWidth={440} label={`The store must hold ${count(chain.tankKg)} kilograms of hydrogen to serve ${hours} hours.`}>
    {width => <>{Array.from({ length: 100 }, (_, k) => { const [x, y] = [width / 2 - 98 + (k % 10) * 20, 40 + Math.floor(k / 10) * 19]; const level = Math.max(0, Math.min(1, chain.tankKg / perTank - k)); return <g key={k}><rect x={x} y={y} width="16" height="15" rx="3" fill="none" stroke={level > 0 ? tone.stored : c.axis} strokeOpacity={level > 0 ? 1 : 0.4} strokeWidth="1.4" />{level > 0 && <rect x={x + 1} y={y + 14 - 13 * level} width="14" height={13 * level} rx="2" fill={tone.stored} fillOpacity=".55" />}</g>; })}
      <Note x={width / 2} y={24}>{`each small tank holds ${perTank} kg`}</Note><Mark x={width / 2} y={254}>{`${count(chain.tankKg)} kg of hydrogen`}</Mark><Note x={width / 2} y={276}>{`${count(hours / 24, 1)} days of load`}</Note></>}
  </Drawing>;
}

export default function HydrogenLab() {
  const [loadKw, setLoad] = useState(100);
  const [hours, setHours] = useState(48);
  const [fuelCell, setFuelCell] = useState(0.5);
  const [retention, setRetention] = useState(0.9);
  const [electrolyser, setElectrolyser] = useState(0.7);
  const inputs = { loadKw, hours, fuelCell, retention, electrolyser };
  const chain = hydrogenChain(inputs);
  return <Lab caption="Read the bars from the bottom up. They show the energy at each step for every 1 kWh delivered, so a longer event changes the amounts and the tanks but not the bars. Each step above must handle more, because the next one loses a part. The faded end of each bar is what was lost on the way to that step. Tank sizes use the lower heating value of 33.3 kWh/kg.">
    <StagePair>
      <PlotStage formula="energy at each step"><Chain {...{ chain, inputs }} /></PlotStage>
      <PlotStage formula="the store"><Store chain={chain} hours={hours} /></PlotStage>
    </StagePair>
    <Legend items={[['Electricity', tone.electric], ['Hydrogen', tone.stored], ['Lost in the step', tone.lost]]} />
    <ControlGroup title="Load and machines">
      <Slider name="Load" value={loadKw} min={20} max={200} step={10} format={value => `${value} kW`} onChange={setLoad} />
      <Slider name="Hours to cover" value={hours} min={12} max={336} step={12} format={value => `${value} h`} onChange={setHours} />
      <Slider name="Fuel cell" value={fuelCell} min={0.35} max={0.65} step={0.05} format={value => percent(value)} onChange={setFuelCell} />
      <Slider name="Kept in the store" value={retention} min={0.6} max={1} step={0.05} format={value => percent(value)} onChange={setRetention} />
      <Slider name="Electrolyser" value={electrolyser} min={0.5} max={0.8} step={0.05} format={value => percent(value)} onChange={setElectrolyser} />
    </ControlGroup>
    <Metrics items={[['Hydrogen to store', `${count(chain.tankKg)} kg`], ['Electricity needed', `${count(chain.inputKwh)} kWh`], ['Electricity returned', percent(chain.returned, 1)]]} />
  </Lab>;
}
