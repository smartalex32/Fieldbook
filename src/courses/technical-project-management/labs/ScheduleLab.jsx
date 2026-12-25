import React, { useState } from 'react';
import { baselineFinish } from '../content/case.js';
import EvidenceTable from './EvidenceTable.jsx';
import { Activity, c, ControlGroup, DayAxis, Drawing, Key, Lab, Label, Legend, Mark, Metrics, onDay, PlotStage, shortDays, Slider, tone, within } from './LabParts.jsx';
import { birchSchedule } from './schedule-model.js';

const lane = { A: 1, B: 0, D: 0, C: 2, E: 2, F: 1, G: 1 };

export default function ScheduleLab() {
  const [fixtureDays, setFixtureDays] = useState(3);
  const [requiredFinish, setRequiredFinish] = useState(baselineFinish);
  const { rows, finish, paths } = birchSchedule({ fixtureDays });
  const byId = Object.fromEntries(rows.map(row => [row.id, row]));
  const gap = requiredFinish - finish;
  const workingDays = value => value + (value === 1 ? ' working day' : ' working days');
  const deadlineComparison = gap === 0 ? 'At the required day' : workingDays(Math.abs(gap)) + (gap > 0 ? ' before requirement' : ' after requirement');
  const [spareLane, spareFrom, spare] = byId.E.totalFloat > 0 ? [2, byId.E.earlyFinish, byId.E.totalFloat] : [0, byId.D.earlyFinish, byId.D.totalFloat];

  return <Lab caption="The upper row is firmware, the lower row is the fixture, and the middle row is shared. Bars with a heavy underline have no spare time. The lab assumes that everyone is free when the work is ready.">
    <PlotStage formula="Which row decides the finish?" status={paths.length > 1 ? 'both rows' : paths[0].includes('B') ? 'the firmware row' : 'the fixture row'} tone={gap < 0 ? 'danger' : 'primary'}><Drawing height={234} maxWidth={620} label={`The pilot finishes on day ${finish}. The required day is ${requiredFinish}. Critical: ${paths.map(path => path.join(', ')).join(' and ')}.`}>{width => { const x = d => 14 + d * (width - 28) / 18; const y = id => 34 + lane[id] * 48; return <>
      {spare > 0 && <rect x={x(spareFrom)} y={34 + spareLane * 48} width={x(spare) - x(0)} height="28" fill={tone.good} fillOpacity=".12" stroke={tone.good} strokeWidth="1.8" strokeDasharray="4 3" />}
      {rows.map(row => <g key={row.id}><Activity id={row.id} x={x} y={y(row.id)} from={row.earlyStart} to={row.earlyFinish} h={28} />{row.totalFloat === 0 && <path d={`M${x(row.earlyStart) + 1} ${y(row.id) + 33}H${x(row.earlyFinish) - 1}`} stroke={tone.start} strokeWidth="5" />}</g>)}
      {gap < 0 && <path d={`M${x(requiredFinish)} 122H${x(finish)}`} stroke={tone.late} strokeWidth="6" />}<path d={`M${x(requiredFinish)} 26V176`} stroke={tone.limit} strokeWidth="3" strokeDasharray="7 4" /><Mark x={within(x(requiredFinish), 34, width - 34)} y={18} color={tone.limit}>required</Mark>
      <DayAxis x={x} y={180} days={[0, 3, 6, 9, 12, 15, 18]} at={width / 2} /></>; }}</Drawing><Key><Legend items={[['firmware', tone.firmware], ['fixture', tone.fixture], ['trial and sign-off', tone.trial], ...(spare ? [['spare time', tone.good]] : []), ...(gap < 0 ? [['too late', tone.late]] : [])]} /></Key></PlotStage>
    <ControlGroup title="Change the fixture build"><Slider name="Fixture build duration" value={fixtureDays} min={1} max={9} onChange={setFixtureDays} format={workingDays} /><Slider name="Required finish" value={requiredFinish} min={10} max={18} onChange={setRequiredFinish} format={onDay} /></ControlGroup>
    <Metrics items={[
      ['Scenario finish', 'Day ' + finish],
      ['Requirement comparison', deadlineComparison],
      [paths.length > 1 ? 'Tied critical paths' : 'Critical path', <ul key="paths" className="tpm-paths">
        {paths.map(path => <li key={path.join('')}>{path.join(' → ')}</li>)}
      </ul>],
      ['Spare time on the other row', shortDays(spare)],
    ]} />
    <EvidenceTable label="Scenario activity ledger"
      columns={['Activity', 'After', 'Duration', 'Early start', 'Early finish', 'Late start', 'Late finish', 'Total float', 'Free float']}
      rows={rows.map(row => [
        row.id + ' · ' + row.name,
        row.after.join(', ') || 'Start',
        row.days, row.earlyStart, row.earlyFinish, row.lateStart, row.lateFinish, row.totalFloat, row.freeFloat,
      ])} />
  </Lab>;
}
