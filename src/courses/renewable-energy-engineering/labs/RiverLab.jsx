import React, { useState } from 'react';
import { hydroPlant, riverSplit } from './plant-models.js';
import { c, ControlGroup, count, Drawing, FigurePlot, FlowBand, Lab, Legend, Mark, Metrics, PlotStage, Segmented, Slider, StagePair, tone, Wheel } from './LabParts.jsx';

const flows = { high: 3, low: 0.8 };
const headM = 25;

function Split({ split, inflow }) {
  const size = q => q * 26;
  return <Drawing height={250} maxWidth={440} label={`Of ${inflow} cubic metres each second, ${count(split.kept, 1)} stay in the bypass, ${count(split.turbine, 1)} go through the turbine and ${count(split.spill, 1)} spill.`}>
    {width => { const mid = width * 0.36; const rows = [['turbine', split.turbine, tone.electric, 66], ['spill', split.spill, tone.lost, 136], ['bypass', split.kept, tone.flow, 200]]; return <>
      <FlowBand x1={6} y1={120} x2={mid - 8} y2={120} size={size(inflow)} tone={tone.flow} /><Mark x={mid * 0.42} y={116}>river</Mark><Mark x={mid * 0.42} y={133}>{count(inflow, 1)}</Mark><path d={`M${mid} 20V226`} stroke={c.ink} strokeWidth="5" strokeLinecap="round" />
      {rows.map(([name, q, color, y]) => <g key={name}>{q > 0.005 && <FlowBand x1={mid + 6} y1={y} x2={width - 96} y2={y} size={size(q)} tone={color} />}<Mark x={width - (name === 'turbine' ? 54 : 88)} y={y + 5} anchor="start">{name === 'turbine' ? count(q, 1) : `${name} ${count(q, 1)}`}</Mark></g>)}
      <Wheel x={width - 76} y={66} r={16} color={split.turbine > 0 ? tone.electric : tone.world} /><Mark x={mid + 14} y={24} anchor="start">{split.turbine > 0 ? 'turbine runs' : 'turbine must stop'}</Mark>
    </>; }}
  </Drawing>;
}

function Year({ inputs, state }) {
  return <Drawing height={250} maxWidth={440} label="River flow over the year, shared between the bypass, the turbine and spill. High flow lasts for 60% of the hours.">
    {width => <FigurePlot x={42} y={34} w={width - 60} h={160} xDomain={[0, 100]} yDomain={[0, 3.5]} xTicks={[[0, '0%'], [60, '60%'], [100, '100%']]} yTicks={[0, 1, 2, 3]} xLabel="Share of the hours" yLabel="Flow (m³/s)">{(px, py) => <>
      {[['high', 0, 60], ['low', 60, 100]].map(([key, from, to]) => { const split = riverSplit({ inflow: flows[key], ...inputs }); let base = 0; return <g key={key}>{[[split.kept, tone.flow], [split.turbine, tone.electric], [split.spill, tone.lost]].map(([q, color], k) => { const y0 = base; base += q; return q > 0.005 && <rect key={k} x={px(from)} y={py(base)} width={px(to) - px(from)} height={py(y0) - py(base)} fill={color} fillOpacity=".36" stroke={color} strokeWidth="1.6" />; })}
        {state === key && <path d={`M${px(from) + 3} ${py(flows[key]) - 6}H${px(to) - 3}`} stroke={c.ink} strokeWidth="4" />}</g>; })}
    </>}</FigurePlot>}
  </Drawing>;
}

export default function RiverLab() {
  const [state, setState] = useState('high');
  const [bypass, setBypass] = useState(0.5);
  const [turbineMax, setMax] = useState(2);
  const [turbineMin, setMin] = useState(0);
  const inputs = { bypass, turbineMax, turbineMin };
  const split = riverSplit({ inflow: flows[state], ...inputs });
  const meanFlow = 0.6 * riverSplit({ inflow: flows.high, ...inputs }).turbine + 0.4 * riverSplit({ inflow: flows.low, ...inputs }).turbine;
  const mean = hydroPlant({ headM, flowM3s: meanFlow }).powerKw;
  const now = hydroPlant({ headM, flowM3s: split.turbine }).powerKw;
  return <Lab caption="All flows are in m³/s. The river’s own share comes first. The turbine takes what it can from the rest, and anything above its limit spills. The thick bar in the second chart marks the hours shown in the first.">
    <StagePair>
      <PlotStage formula={state === 'high' ? 'high river' : 'low river'}><Split split={split} inflow={flows[state]} /></PlotStage>
      <PlotStage formula="the whole year"><Year inputs={inputs} state={state} /></PlotStage>
    </StagePair>
    <Legend items={[['Stays in the river', tone.flow], ['Through the turbine', tone.electric], ['Spills', tone.lost]]} />
    <ControlGroup title="River and turbine">
      <Segmented label="River now" value={state} onChange={setState} options={[['high', 'High, 3.0'], ['low', 'Low, 0.8']]} />
      <Slider name="Bypass flow" value={bypass} min={0} max={1.5} step={0.1} format={value => `${count(value, 1)} m³/s`} onChange={setBypass} />
      <Slider name="Turbine maximum" value={turbineMax} min={0.5} max={3} step={0.1} format={value => `${count(value, 1)} m³/s`} onChange={value => { setMax(value); setMin(low => Math.min(low, value)); }} />
      <Slider name="Turbine minimum" value={turbineMin} min={0} max={Math.min(1, turbineMax)} step={0.1} format={value => `${count(value, 1)} m³/s`} onChange={setMin} />
    </ControlGroup>
    <Metrics items={[['Power now', `${count(now)} kW`], ['Mean turbine flow', `${count(meanFlow, 2)} m³/s`], ['Mean power over the year', `${count(mean)} kW`]]} />
  </Lab>;
}
