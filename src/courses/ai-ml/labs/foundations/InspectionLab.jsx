import React, { useState } from 'react';
import { ControlGroup, PlotStage, Segmented } from '../../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../../components/lab/PlotKit.jsx';
import { c, Cross, Drawing, Label, Tick, Wire } from '../../../../components/lab/SystemFigure.jsx';
import { Case, tone } from '../../drawing.jsx';
import { MlLab, percent } from '../parts.jsx';
import { inspect, rankings } from './inspection.js';

const rowHeight = 34;
const largest = { vibration: 9, model: 1, leak: 1 };
const shown = {
  vibration: machine => machine.vibration + ' mm/s',
  model: machine => machine.model.toFixed(2),
  leak: machine => machine.repairCode ? 'code' : 'none',
};

function RankedList({ ranking, slots, order }) {
  return <Drawing height={30 + order.length * rowHeight + 8} maxWidth={560}
    label={`Machines in ranked order. ${order.map((machine, index) => `${machine.id} ${index < slots ? 'inspected' : 'left running'}, ${machine.failed ? 'later failed' : 'stayed healthy'}`).join('. ')}.`}>
    {width => {
      const barLeft = 48;
      const barWidth = width - barLeft - 146;
      const cut = 30 + slots * rowHeight;
      return <>
        <Label x={8} y={18} anchor="start" size={13} tone={c.muted}>score at 08:00</Label>
        <Label x={width - 8} y={18} anchor="end" size={13} tone={c.muted}>by 09:00</Label>
        <rect x="2" y="28" width={width - 4} height={cut - 30} rx="6" fill={tone.model} fillOpacity=".09" />
        {order.map((machine, index) => {
          const y = 30 + (index + 0.5) * rowHeight;
          const inspected = index < slots;
          return <g key={machine.id}>
            <Label x={8} y={y + 5} anchor="start" size={13} mono>{machine.id}</Label>
            <rect x={barLeft} y={y - 8} width={Math.max(2, rankings[ranking](machine) / largest[ranking] * barWidth)} height="16" rx="2"
              fill={ranking === 'leak' ? tone.error : tone.model} fillOpacity={inspected ? 0.5 : 0.15} stroke={ranking === 'leak' ? tone.error : tone.model} />
            <Label x={width - 82} y={y + 5} anchor="end" size={13} mono>{shown[ranking](machine)}</Label>
            <Case x={width - 56} y={y} r={7} positive={machine.failed} />
            {inspected && machine.failed && <Tick x={width - 22} y={y} />}
            {inspected && !machine.failed && <Label x={width - 22} y={y + 5} size={13} tone={c.muted}>–</Label>}
            {!inspected && machine.failed && <Cross x={width - 22} y={y} />}
          </g>;
        })}
        <Wire d={`M2 ${cut}H${width - 2}`} tone={tone.limit} width={2.8} />
      </>;
    }}
  </Drawing>;
}

export default function InspectionLab() {
  const [ranking, setRanking] = useState('vibration');
  const [slots, setSlots] = useState(3);
  const { order, faults, caught, wasted, missed } = inspect(ranking, slots);
  const message = ranking === 'leak'
    ? 'This list only looks perfect. Repair codes are written after the fault, so at 08:00 the column would be empty.'
    : `With ${slots} ${slots === 1 ? 'inspection' : 'inspections'}, this list finds ${caught} of the ${faults} faults.`;
  return <MlLab message={message}
    metrics={[
      ['Faults caught (recall)', `${caught} of ${faults}`],
      ['Inspections that found a fault (precision)', percent(caught / slots)],
      ['Inspections with nothing wrong', wasted],
      ['Faults missed', missed],
    ]}
    caption="One invented shift with eight machines. A real comparison needs many later shifts, because one list can win by luck.">
    <Segmented label="Rank the machines by" value={ranking} onChange={setRanking}
      options={[['vibration', 'Vibration'], ['model', 'Model score'], ['leak', 'Repair code']]} />
    <PlotStage formula="who gets inspected?" status={ranking === 'leak' ? 'Uses the future' : 'Known at 08:00'} tone={ranking === 'leak' ? 'danger' : 'success'}>
      <RankedList ranking={ranking} slots={slots} order={order} />
    </PlotStage>
    <Legend items={[['Failed by 09:00', tone.positive, 'marker'], ['Stayed healthy', tone.data, 'marker'], ['Inspected', tone.model, 'band'], ['Inspection budget', tone.limit]]} />
    <ControlGroup title="Inspection budget">
      <Slider name="Inspection slots" value={slots} min={1} max={8} onChange={setSlots} />
    </ControlGroup>
  </MlLab>;
}
