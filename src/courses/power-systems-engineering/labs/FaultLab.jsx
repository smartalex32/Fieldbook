import React, { useState } from 'react';
import { faultCurrent } from './studies.js';
import { Arrow, c, Coil, ControlGroup, Drawing, Earth, headFor, Lab, Machine, Mark, Metrics, Note, PlotStage, Pylon, Segmented, Slider, StagePair, tone, Wire } from './LabParts.jsx';

const [x1, x2] = [0.2, 0.2];
const Bolt = ({ x, y }) => <path d={`M${x + 4} ${y - 16}L${x - 7} ${y + 3}h6l-4 14L${x + 8} ${y - 4}h-7Z`} fill={tone.fault} />;

function Tower({ kind, resistance, result }) {
  const ground = kind === 'ground';
  return <Drawing height={256} maxWidth={440} label={ground ? 'One wire touches the ground. Its current returns through the earth.' : 'All three wires touch each other. No current returns through the earth.'}>
    {width => {
      const [end, thick] = [width - 62, 1.6 + result.current * 0.9];
      return <>
        <Wire d={`M8 192H${width - 8}`} width={1.6} />
        {[52, 84, 116].map((y, k) => { const hit = k === 2 || !ground; return <g key={y}><Wire d={`M40 ${y}H${end}`} tone={hit ? tone.fault : tone.voltage} width={hit ? thick : 1.8} /><Mark x={16} y={y + 5}>{'cba'[k]}</Mark></g>; })}
        <Pylon x={Math.round(width * 0.36)} y={192} h={164} />
        {ground ? <><Wire d={`M${end} 116V192`} tone={tone.fault} width={thick} /><Bolt x={end} y={resistance > 0 ? 136 : 154} />{resistance > 0 && <><rect x={end - 9} y="156" width="18" height="28" rx="2" fill={c.plot} stroke={tone.limit} strokeWidth="2.4" /></>}
          <Arrow x1={end - 12} x2={56} y1={208} y2={208} color={tone.fault} width={Math.min(5, thick)} head={headFor(Math.min(5, thick))} /><Earth x={40} y={200} /><Mark x={width / 2 + 10} y={230}>back through the earth</Mark></>
          : <><Wire d={`M${end} 52V116`} tone={tone.fault} width={thick} /><Bolt x={end} y={68} /><Bolt x={end} y={100} />{resistance > 0 && <Mark x={end + 14} y={128} color={tone.limit}>with R</Mark>}<Mark x={width / 2} y={230}>the three currents cancel</Mark></>}
        <Mark x={width - 30} y={ground ? 156 : 90} color={tone.fault}>fault</Mark><Mark x={width / 2 + 30} y={34} color={tone.fault}>{`${result.current.toFixed(2)} times normal`}</Mark>
      </>;
    }}
  </Drawing>;
}

function Circuit({ kind, x0, resistance }) {
  const boxes = kind === 'ground' ? [['positive', x1], ['negative', x2], ['zero', x0]] : [['positive', x1]];
  const total = boxes.reduce((sum, box) => sum + box[1], 0);
  return <Drawing height={256} maxWidth={440} label={`${boxes.length} sequence circuit${boxes.length > 1 ? 's' : ''} in one loop, with a total reactance of ${total.toFixed(2)} per unit.`}>
    {width => {
      const [left, right, h] = [16, width - 72, 46];
      const top = boxes.length > 1 ? 20 : 74;
      const rows = boxes.map((box, k) => top + k * 60);
      const loop = right + 38;
      const drop = resistance > 0 ? (kind === 'ground' ? 3 : 1) * resistance : 0;
      return <>
        {boxes.map(([name, value], k) => <g key={name}><rect x={left} y={rows[k]} width={right - left} height={h} rx="6" fill={tone.voltage} fillOpacity=".08" stroke={tone.voltage} strokeWidth="1.6" />
          {name === 'positive' && <Machine x={left + 18} y={rows[k] + h / 2} r={12} />}<Mark x={left + 36} y={rows[k] + 28} anchor="start">{name}</Mark><Coil x1={Math.max(right - 100, left + 98)} x2={right - 42} y={rows[k] + h / 2 + 4} turns={3} /><Mark x={right - 36} y={rows[k] + 28} anchor="start">{value.toFixed(2)}</Mark></g>)}
        {rows.slice(1).map((y, k) => <Wire key={y} d={`M${right} ${rows[k] + h - 10}H${right + 16}V${y + 10}H${right}`} tone={tone.fault} width={2.6} />)}
        <Wire d={`M${right} ${rows[0] + 10}H${loop}V${rows.at(-1) + h - 10}H${right}`} tone={tone.fault} width={2.6} />
        {drop > 0 && <><rect x={loop - 9} y={rows[0] + (rows.at(-1) - rows[0] + h) / 2 - 16} width="18" height="32" rx="2" fill={c.plot} stroke={tone.limit} strokeWidth="2.4" /></>}
        <Mark x={width / 2} y={218}>{`reactance in the loop: ${total.toFixed(2)}`}</Mark><Note x={width / 2} y={238}>{drop > 0 ? `resistance in the loop: ${drop.toFixed(2)}` : kind === 'ground' ? 'phase current is 3 ÷ loop' : 'phase current is 1 ÷ loop'}</Note>
      </>;
    }}
  </Drawing>;
}

export default function FaultLab() {
  const [kind, setKind] = useState('ground');
  const [x0, setX0] = useState(0.4);
  const [resistance, setResistance] = useState(0);
  const result = faultCurrent({ kind, x1, x2, x0, resistance });
  return <Lab caption="All values are per unit. Normal full-load current is 1. A fault to ground sends the current through all three sequence circuits, one after another. A three-phase fault is balanced, so only the positive circuit takes part.">
    <StagePair>
      <PlotStage formula="at the tower"><Tower {...{ kind, resistance, result }} /></PlotStage>
      <PlotStage formula="the circuit to solve"><Circuit {...{ kind, x0, resistance }} /></PlotStage>
    </StagePair>
    <Segmented label="Type of fault" value={kind} onChange={setKind} options={[['ground', 'One phase to ground'], ['three-phase', 'All three phases']]} />
    <ControlGroup title="Return path and contact">
      {kind === 'ground' && <Slider name="Zero reactance" value={x0} min={0.1} max={2} step={0.1} format={value => value.toFixed(1)} onChange={setX0} />}
      <Slider name="Fault resistance" value={resistance} min={0} max={1} step={0.05} format={value => value.toFixed(2)} onChange={setResistance} />
    </ControlGroup>
    <Metrics items={[['Fault current', `${result.current.toFixed(2)} p.u.`], ['Current through the earth', `${result.earthCurrent.toFixed(2)} p.u.`], ['Voltage left at the fault', `${result.voltage.toFixed(2)} p.u.`]]} />
  </Lab>;
}
