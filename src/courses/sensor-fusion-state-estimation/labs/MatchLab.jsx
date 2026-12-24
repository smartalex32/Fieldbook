import React, { useState } from 'react';
import { matchReadings } from './fusion.js';
import { c, ControlGroup, Dots, Drawing, inUnit, Lab, Label, Legend, Metrics, PlotStage, RoverSide, Segmented, Slider, tone } from './LabParts.jsx';

const predictions = [0, 3];
const names = ['A', 'B'];
const gate = 9;

function RailView({ readings, spreads, matches, clash }) {
  const [close, equal] = [Math.abs(readings[0] - readings[1]) < 1, readings[0] === readings[1]];
  const nudge = j => close && !equal ? Math.sign(readings[j] - readings[1 - j]) * 5 : 0;
  return <Drawing height={270} maxWidth={620} label={predictions.map((_, i) => `Cart ${names[i]} is ${matches[i] === null ? 'left without a reading' : `matched to the reading at ${readings[matches[i]]} metres`}`).join('. ') + '.'}>
    {width => {
      const s = (width - 44) / 12;
      const at = metre => 22 + (metre + 4) * s;
      const cut = x => Math.max(4, Math.min(width - 4, x));
      return <>
        <Label x={10} y={20} anchor="start" size={13} tone={tone.reading}>unnamed readings</Label>
        {predictions.map((p, i) => <g key={i}>
          <rect x={cut(at(p - 3 * spreads[i]))} y={216 + i * 15} width={cut(at(p + 3 * spreads[i])) - cut(at(p - 3 * spreads[i]))} height="10" rx="3" fill={tone.limit} fillOpacity=".25" stroke={tone.limit} strokeWidth="1.6" strokeDasharray={i ? '4 3' : undefined} />
          <Label x={at(p)} y={226 + i * 15} size={13}>{names[i]}</Label>
          {matches[i] !== null && <path d={`M${at(p)} 148L${at(readings[matches[i]])} 62`} stroke={clash ? tone.fault : tone.after} strokeWidth="3.2" strokeDasharray={clash ? '6 4' : undefined} />}
          <RoverSide x={at(p)} ground={176} mast={false} scale={0.62} color={tone.before} /><Label x={at(p)} y={164} size={13}>{names[i]}</Label>
        </g>)}
        <path d={`M8 176H${width - 8}`} stroke={tone.world} strokeWidth="2.6" />{[-4, -2, 0, 2, 4, 6, 8].map(v => <Label key={v} x={at(v)} y={198} size={13} weight={500} tone={c.muted} mono>{String(v).replace('-', '−')}</Label>)}
        <Dots points={readings.map(z => [at(z), 54])} color={tone.reading} r={8} />{equal ? <Label x={at(readings[0])} y={40} size={13} mono>1, 2</Label> : readings.map((z, j) => <Label key={j} x={at(z) + nudge(j)} y={40} size={13} mono>{String(j + 1)}</Label>)}
        <Label x={10} y={262} anchor="start" size={13} tone={tone.limit}>gates: three spreads each side</Label>
      </>;
    }}
  </Drawing>;
}

function CostTable({ costs, matches, clash }) {
  return <Drawing height={170} maxWidth={620} label={costs.map((row, i) => `Cart ${names[i]} costs ${row.map(value => value.toFixed(1)).join(' and ')}`).join('. ')}>
    {width => {
      const w = Math.min(150, (width - 74) / 2);
      const x0 = (width - 2 * w - 50) / 2 + 50;
      return <>
        {[0, 1].map(j => <Label key={j} x={x0 + (j + 0.5) * w} y={24} size={13} tone={tone.reading}>{`reading ${j + 1}`}</Label>)}
        {costs.map((row, i) => <g key={i}><Label x={x0 - 10} y={64 + i * 62} anchor="end" size={13}>{`cart ${names[i]}`}</Label>{row.map((cost, j) => {
          const chosen = matches[i] === j;
          const color = chosen ? (clash ? tone.fault : tone.after) : tone.world;
          return <g key={j}><rect x={x0 + j * w + 3} y={34 + i * 62} width={w - 6} height="54" rx="6" fill={color} fillOpacity={chosen ? 0.2 : 0.04} stroke={color} strokeWidth={chosen ? 3 : 1.4} /><Label x={x0 + (j + 0.5) * w} y={58 + i * 62} size={15} mono>{cost.toFixed(1)}</Label><Label x={x0 + (j + 0.5) * w} y={78 + i * 62} size={13} tone={cost > gate ? tone.limit : c.muted}>{cost > gate ? 'outside gate' : 'allowed'}</Label></g>;
        })}</g>)}
      </>;
    }}
  </Drawing>;
}

export default function MatchLab() {
  const [one, setOne] = useState(2);
  const [two, setTwo] = useState(5);
  const [spreadA, setSpreadA] = useState(1);
  const [spreadB, setSpreadB] = useState(1);
  const [method, setMethod] = useState('nearest');
  const readings = [one, two];
  const spreads = [spreadA, spreadB];
  const { costs, nearest, joint, clash: conflict } = matchReadings({ predictions, readings, variances: spreads.map(value => value ** 2), gate, missCost: gate });
  const together = method === 'joint';
  const matches = together ? joint.matches : nearest;
  const clash = !together && conflict;
  const text = i => matches[i] === null ? 'No reading' : `Reading ${matches[i] + 1}`;
  return <Lab caption="A cost is the squared distance from the prediction divided by the predicted variance. When each cart picks for itself, both can pick the same reading. Deciding together uses every reading at most once and looks for the lowest total.">
    <PlotStage formula="predicted carts and readings" status={clash ? 'one reading used twice' : 'no conflict'} tone={clash ? 'danger' : 'success'}><RailView {...{ readings, spreads, matches, clash }} /></PlotStage>
    <Segmented label="Who decides" value={method} onChange={setMethod} options={[['nearest', 'Each cart alone'], ['joint', 'Both together']]} />
    <PlotStage formula="cost of each match"><CostTable {...{ costs, matches, clash }} /></PlotStage>
    <Legend items={[['Predicted carts', tone.before], ['Readings', tone.reading], ['Chosen match', clash ? tone.fault : tone.after, clash ? 'dashed' : undefined], ['Gate', tone.limit]]} />
    <ControlGroup title="Readings and prediction spread">
      <Slider name="Reading 1" value={one} min={-3} max={7} step={0.5} onChange={setOne} format={inUnit('m', 1)} />
      <Slider name="Reading 2" value={two} min={-3} max={7} step={0.5} onChange={setTwo} format={inUnit('m', 1)} />
      <Slider name="Spread of cart A" value={spreadA} min={0.5} max={2} step={0.5} onChange={setSpreadA} format={inUnit('m', 1)} />
      <Slider name="Spread of cart B" value={spreadB} min={0.5} max={2} step={0.5} onChange={setSpreadB} format={inUnit('m', 1)} />
    </ControlGroup>
    <Metrics items={[['Cart A gets', text(0)], ['Cart B gets', text(1)], ['Lowest total cost', joint.cost.toFixed(1)]]} />
  </Lab>;
}
