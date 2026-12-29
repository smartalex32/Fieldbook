import React, { useState } from 'react';
import { baselineFinish } from '../content/case.js';
import { Activity, c, ControlGroup, DayAxis, Drawing, Key, Lab, Label, Legend, Mark, Metrics, PlotStage, Select, shortDays, Slider, StagePair, tone } from './LabParts.jsx';
import { benchCapacity } from './schedule-model.js';

const LAST = 15;

export default function CapacityLab() {
  const [available, setAvailable] = useState(8);
  const [fixtureDelay, setFixtureDelay] = useState(0);
  const { candidate, demand, conflictDays, feasibleFinish } = benchCapacity({ available, fixtureDelay });
  const { rows, finish } = candidate;
  const lane = { A: 1, B: 0, D: 0, C: 2, E: 2, F: 1, G: 1 };

  return <Lab caption="Both drawings use the same days, so an overloaded day can be traced to the bars that cause it. Each small block is one hour with the bench specialist. The other activities need no bench time in this exercise.">
    <StagePair>
      <PlotStage formula="Bench hours, day by day" status={conflictDays ? `${shortDays(conflictDays)} too full` : 'it fits'} tone={conflictDays ? 'danger' : 'primary'}><Drawing height={234} maxWidth={460} label={`${available} hours are free each day. ${conflictDays} days ask for more.`}>{width => { const x = d => 34 + d * (width - 48) / LAST; const y = h => 178 - h * 17; return <>
        {demand.filter(row => row.hours > 0).map(row => Array.from({ length: row.hours }, (_, h) => { const id = row.activities[Math.floor(h / 4)]; const over = h >= available; return <rect key={row.day + '-' + h} x={x(row.day) + 1.5} y={y(h + 1) + 1} width={x(1) - x(0) - 3} height="15" rx="1.5" fill={over ? tone.late : id === 'B' ? tone.firmware : tone.fixture} fillOpacity={over ? 0.15 : 0.45} stroke={over ? tone.late : id === 'B' ? tone.firmware : tone.fixture} strokeWidth="1.5" strokeDasharray={over ? '3 2' : undefined} />; }))}
        <path d={`M${x(0)} ${y(available)}H${x(LAST)}`} stroke={tone.limit} strokeWidth="3" strokeDasharray="7 4" />{[0, 4, 8].map(h => <Label key={h} x={x(0) - 8} y={y(h) + 5} anchor="end" size={13} mono weight={500} tone={c.muted}>{h}</Label>)}<Mark x={8} y={20} anchor="start">Hours in the day</Mark><DayAxis x={x} y={178} days={[0, 3, 6, 9, 12, 15]} title="Working day" /></>; }}</Drawing><Key><Legend items={[['B firmware', tone.firmware], ['C fixture', tone.fixture], ['hours free, dashed', tone.limit], ...(conflictDays ? [['nobody free', tone.late]] : [])]} /></Key></PlotStage>
      <PlotStage formula="What the move does to the finish" status={feasibleFinish === null ? 'cannot be done as drawn' : `done on day ${finish}`} tone={feasibleFinish === null ? 'danger' : 'primary'}><Drawing height={234} maxWidth={460} label={`The candidate plan finishes on day ${finish}. The baseline is day ${baselineFinish}.`}>{width => { const x = d => 34 + d * (width - 48) / LAST; return <>
        {rows.map(row => <Activity key={row.id} id={row.id} x={x} y={34 + lane[row.id] * 44} from={row.earlyStart} to={row.earlyFinish} h={28} />)}<path d={`M${x(baselineFinish)} 24V172`} stroke={tone.plan} strokeWidth="2.6" strokeDasharray="6 4" /><Mark x={x(baselineFinish)} y={18} color={tone.plan}>baseline</Mark>{finish > baselineFinish && <path d={`M${x(baselineFinish)} 114H${x(finish)}`} stroke={tone.late} strokeWidth="6" />}<DayAxis x={x} y={178} days={[0, 3, 6, 9, 12, 15]} title="Working day" /></>; }}</Drawing><Key><Legend items={[['firmware', tone.firmware], ['fixture', tone.fixture], ['trial', tone.trial]]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="The bench specialist"><Select name="Available bench capacity" value={String(available)} options={[['8', '8 h per working day'], ['4', '4 h per working day']]} onChange={value => setAvailable(Number(value))} /><Slider name="Fixture deferral after logic start" value={fixtureDelay} min={0} max={4} onChange={setFixtureDelay} format={value => value + (value === 1 ? ' working day' : ' working days')} /></ControlGroup>
    <Metrics items={[
      ['Finish if nobody were short of time', 'Day ' + finish],
      ['Overloaded working days', String(conflictDays)],
      ['Feasible finish at this capacity', feasibleFinish === null ? 'Unresolved overlap' : 'Day ' + feasibleFinish],
    ]} />
  </Lab>;
}
