import React from 'react';
import { useState } from 'react';
import { Axes, color, Slider } from '../../../components/lab/PlotKit.jsx';
import { ControlGroup } from '../../../components/lab/LabBench.jsx';
import { Schematic } from '../../../components/lab/Apparatus.jsx';
import { jobs, searchSchedule } from './schedule-model.js';
import { Arrow, OptLab, Tag } from './OptLab.jsx';
import { jobTones as tones } from '../figures/job-tones.js';

const hours = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

const statusView = {
  'Optimal by enumeration': ['Proven optimal: all start combinations checked', 'success'],
  'Optimal by lower bound': ['Proven optimal: finish meets the lower bound', 'success'],
  'Feasible, budget reached': ['Budget stopped: feasible, not proven', 'signal'],
  'Budget reached without a witness': ['Budget stopped: no schedule yet', 'signal'],
  'Infeasible by lower bound': ['Infeasible: lower bound passes the deadline', 'danger'],
  'Infeasible by enumeration': ['Infeasible: all start combinations fail', 'danger'],
};

function JobBar({ job, x, y, rowHeight }) {
  const { id, name, start, end, room } = job;
  const width = x(end) - x(start);
  const top = y(room) - rowHeight / 2;
  const long = width > 86;
  return <g>
    <title>{`${id} · ${name}, room ${room}, hours ${start}–${end}`}</title>
    <rect x={x(start) + 1} y={top} width={width - 2} height={rowHeight} rx="4"
      fill={tones[id]} fillOpacity="0.28" stroke={tones[id]} strokeWidth="2"
      strokeDasharray={id === 'B' ? '6 3' : id === 'C' ? '2 3' : undefined} />
    <Tag x={x((start + end) / 2)} y={y(room) + 4.5} size={12}>{long ? `${id} · ${name}` : id}</Tag>
  </g>;
}

export default function ScheduleSearch() {
  const [roomCount, setRoomCount] = useState(2);
  const [releaseB, setReleaseB] = useState(0);
  const [deadline, setDeadline] = useState(7);
  const [budget, setBudget] = useState(450);
  const { status, ruleBound, candidateCount, checked, best } = searchSchedule({ roomCount, releaseB, deadline, budget });
  const certifiedBound = best && checked === candidateCount ? best.finish : ruleBound;
  const gap = best ? best.finish - certifiedBound : null;
  const [label, tone] = statusView[status];
  const proven = tone === 'success';
  const share = candidateCount ? Math.round(100 * checked / candidateCount) : 0;

  let finding;
  if (status === 'Infeasible by lower bound') {
    finding = `No schedule can finish by hour ${deadline}. ${releaseB + 2 === ruleBound ? `B cannot start before hour ${releaseB} and takes 2 h` : roomCount === 1 ? 'One room must run all 7 h of work in sequence' : 'A then C takes 5 h'}, so every schedule ends at hour ${ruleBound} or later. The bound settles the question without any search.`;
  } else if (!best) {
    finding = status === 'Infeasible by enumeration'
      ? `All ${candidateCount} start combinations were checked and none fits the rooms, precedence and deadline.`
      : `The search checked ${checked} of ${candidateCount} start combinations and has not found a feasible schedule yet. That is missing evidence, not proof of infeasibility.`;
  } else if (proven) {
    finding = status === 'Optimal by lower bound'
      ? `The budget stopped the search after ${checked} of ${candidateCount} start combinations. The best schedule already meets the lower bound of hour ${best.finish}, so it is still proved optimal.`
      : `Every one of the ${candidateCount} start combinations was checked, so finishing at hour ${best.finish} is optimal.`;
  } else {
    finding = `The best schedule found ends at hour ${best.finish}, but the lower bound is hour ${certifiedBound}. With ${checked} of ${candidateCount} start combinations checked, a ${gap} h gap remains: a better schedule may exist. Feasible is not the same as optimal.`;
  }

  return <OptLab
    formula={`minimise finish · ${roomCount} ${roomCount === 1 ? 'room' : 'rooms'} · C after A · B from hour ${releaseB}`}
    status={label} tone={tone}
    caption="Whole-hour starts · rooms are interchangeable"
    legend={[
      ...jobs.map(({ id, name, duration }) => [`${id} · ${name}, ${duration} h${id === 'B' ? ' (dashed)' : id === 'C' ? ' (dotted)' : ''}`, tones[id], 'band']),
      ...(best && best.finish !== deadline ? [['Finish (solid)', 'var(--text)']] : []),
      ['Deadline (dashed)', color.amber, 'dashed'],
      ['B release (dotted)', color.teal, 'dotted'],
      ...(gap > 0 ? [['Lower bound to finish gap', color.rose, 'band']] : []),
    ]}
    finding={finding}
    controls={<>
      <ControlGroup title="Resources and timing">
        <Slider name="Available rooms" min={1} max={2} value={roomCount} onChange={setRoomCount} />
        <Slider name="Release of B (hour)" min={0} max={4} value={releaseB} onChange={setReleaseB} />
        <Slider name="Deadline (hour)" min={3} max={9} value={deadline} onChange={setDeadline} />
      </ControlGroup>
      <ControlGroup title="Search effort">
        <Slider name="Candidate budget" min={0} max={450} value={budget} onChange={setBudget} />
      </ControlGroup>
    </>}
    metrics={[
      ['Search status', status, tone],
      ['Start combinations checked', `${checked} / ${candidateCount} (${share}%)`],
      ['Best finish (h)', best?.finish ?? '—'],
      ['Lower bound (h)', certifiedBound],
      ['Absolute gap (h)', gap ?? '—', gap > 0 ? 'signal' : undefined],
    ]}
    after={best && <div className="opt-witness">
      <strong>Witness schedule</strong>
      <ul>{best.intervals.map(({ id, name, start, end, room }) =>
        <li key={id}>{id} · {name}, room {room}, hour {start} to {end}</li>)}</ul>
    </div>}>
    <Axes fitContainer height={roomCount === 1 ? 196 : 236}
      label={`Room timeline from hour 0 to 9. ${label}.`}
      xLabel="Time from opening (h)" yUnit="Room"
      xDomain={[0, 9]} yDomain={[0.4, roomCount + 0.6]}
      xTicks={hours} compactXTicks={[0, 1, 2, 3, 4, 5, 6, 7, 8, 9]} yTicks={roomCount === 1 ? [1] : [1, 2]}>
      {(x, y, top, bottom) => {
        const rowHeight = Math.min(40, (bottom - top) / (roomCount + 0.2) - 16);
        const byId = best && Object.fromEntries(best.intervals.map(job => [job.id, job]));
        return <>
          <rect x={x(0)} y={top} width={x(releaseB) - x(0)} height={bottom - top} fill={color.teal} fillOpacity="0.07" />
          <rect x={x(deadline)} y={top} width={x(9) - x(deadline)} height={bottom - top} fill={color.amber} fillOpacity="0.1" />
          {best && gap > 0 && <rect x={x(certifiedBound)} y={top} width={x(best.finish) - x(certifiedBound)}
            height={bottom - top} fill={color.rose} fillOpacity="0.14" />}
          <line x1={x(releaseB)} x2={x(releaseB)} y1={top} y2={bottom} stroke={color.teal} strokeWidth="2" strokeDasharray="2 3" />
          <line x1={x(deadline)} x2={x(deadline)} y1={top} y2={bottom} stroke={color.amber} strokeWidth="2" strokeDasharray="6 4" />
          {best && <line x1={x(best.finish)} x2={x(best.finish)} y1={top} y2={bottom} stroke="var(--text)" strokeWidth="1.5" />}
          {best?.intervals.map(job => <JobBar key={job.id} job={job} x={x} y={y} rowHeight={rowHeight} />)}
          {byId && (byId.A.room === byId.C.room && byId.C.start === byId.A.end
            ? null
            : <Arrow x1={x(byId.A.end)} y1={y(byId.A.room) + (byId.C.room > byId.A.room ? -rowHeight / 2 : rowHeight / 2)}
              x2={x(byId.C.start) + 3} y2={y(byId.C.room) + (byId.C.room > byId.A.room ? rowHeight / 2 : -rowHeight / 2)}
              color="var(--muted)" width={1.5} head={6} />)}
          {!best && <Tag x={(x(0) + x(9)) / 2} y={(top + bottom) / 2 + 4} tone={tone === 'danger' ? color.rose : color.amber} size={13}>
            {tone === 'danger' ? `Bound ${ruleBound} h > deadline ${deadline} h` : 'No schedule found yet'}
          </Tag>}
          <Tag x={x(deadline) + (deadline >= 6 ? -5 : 5)} y={top + 12} anchor={deadline >= 6 ? 'end' : 'start'} tone={color.amber} size={11}>
            {best?.finish === deadline ? `finish = deadline ${deadline}` : `deadline ${deadline}`}
          </Tag>
          {best && gap > 0 && <Tag x={(x(certifiedBound) + x(best.finish)) / 2} y={bottom - 6} tone={color.rose} size={11}>gap {gap} h</Tag>}
        </>;
      }}
    </Axes>
    <Schematic width={332} height={100} label={`Budget ${budget} candidates. Checked ${checked} of ${candidateCount} possible start combinations.`}>
      <Tag x={10} y={14} anchor="start" size={13}>Start combinations · scale 0 to 450</Tag>
      {[['Possible', candidateCount, color.blue], ['Budget', budget, color.teal], ['Checked', checked, color.lime]].map(([name, count, colour], i) =>
        <g key={name} transform={`translate(0 ${33 + i * 25})`}>
          <Tag x={10} y={5} anchor="start" size={13}>{name}</Tag>
          <rect x={82} y={-5} width={200} height={10} fill="var(--muted)" opacity={0.12} />
          <rect x={82} y={-5} width={200 * count / 450} height={10} fill={colour} />
          <Tag x={322} y={5} anchor="end" size={13}>{count}</Tag>
        </g>)}
    </Schematic>
  </OptLab>;
}
