import React, { useMemo, useState } from 'react';
import { field, spreadRun } from './system-models.js';
import { ChipToggle, ControlGroup, Drawing, Lab, Legend, Mark, Metrics, Playback, PlotStage, Segmented, signed, StagePair, tone, usePlayhead } from './LabParts.jsx';

const steps = 8;
const total = frame => frame.filter(Boolean).length;

function Field({ taken, before, dry, name }) {
  return <Drawing height={230} maxWidth={440} label={`${name}: ${total(taken)} of ${taken.length} cells are taken.`}>
    {width => { const s = Math.min((width - 16) / field.columns, 26); const left = (width - s * field.columns) / 2; return <>
      {taken.map((on, k) => { const column = k % field.columns; const row = Math.floor(k / field.columns); const ditch = dry && column === field.dryColumn; const color = on ? tone.life : ditch ? tone.land : tone.water; return <rect key={k} x={left + column * s + 1} y={14 + row * s + 1} width={s - 2} height={s - 2} rx="3" fill={color} fillOpacity={on ? before && !before[k] ? 0.4 : 0.8 : ditch ? 0.45 : 0.14} stroke={color} strokeWidth="1.2" />; })}
      <Mark x={width / 2} y={14 + s * field.rows + 22}>{`${total(taken)} cells taken`}</Mark>
    </>; }}
  </Drawing>;
}

export default function SpreadLab() {
  const [dry, setDry] = useState(false);
  const [order, setOrder] = useState('together');
  const time = usePlayhead({ duration: steps, rate: 1, step: 1 });
  const step = Math.floor(time.time + 1e-6);
  const runs = useMemo(() => ['compact', 'scattered'].map(name => spreadRun(name, steps, { dry, inPlace: order === 'place' })), [dry, order]);
  const added = frames => step < steps ? signed(total(frames[step + 1]) - total(frames[step])) : 'end of run';
  return <Lab caption="Both fields start with nine cells of an introduced plant. In each step the plant enters every wet cell that touches it on a side. Pale green cells were taken in the latest step.">
    <StagePair>
      {['one patch', 'scattered plants'].map((name, k) => <PlotStage key={name} formula={name}><Field name={name} taken={runs[k][step]} before={runs[k][step - 1]} dry={dry} /></PlotStage>)}
    </StagePair>
    <Playback clock={time} stepLabel="Step once" readout={`step ${step}`} />
    <Legend items={[['Plant', tone.life], ['Empty wet cell', tone.water], ...(dry ? [['Dry strip', tone.land]] : [])]} />
    <ControlGroup title="Ground and program">
      <ChipToggle label="Dry strip across the field" checked={dry} onChange={setDry} />
      <Segmented label="Update the cells" value={order} onChange={setOrder} options={[['together', 'All together'], ['place', 'One by one']]} />
    </ControlGroup>
    <Metrics items={[['Next step, one patch', added(runs[0])], ['Next step, scattered', added(runs[1])]]} />
  </Lab>;
}
