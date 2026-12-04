import React, { useState } from 'react';
import { Axes, color, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { searchSchedule } from './schedule-model.js';

const tones = { A: color.lime, B: color.teal, C: color.blue };

export default function ScheduleSearch() {
  const [roomCount, setRoomCount] = useState(2);
  const [releaseB, setReleaseB] = useState(0);
  const [deadline, setDeadline] = useState(7);
  const [budget, setBudget] = useState(450);
  const { status, ruleBound, candidateCount, checked, best } = searchSchedule({ roomCount, releaseB, deadline, budget });
  const certifiedBound = best && checked === candidateCount ? best.finish : ruleBound;

  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="Available rooms" min={1} max={2} value={roomCount} onChange={setRoomCount} />
      <Slider name="Release of B (hour)" min={0} max={4} value={releaseB} onChange={setReleaseB} />
      <Slider name="Deadline (hour)" min={3} max={9} value={deadline} onChange={setDeadline} />
      <Slider name="Candidate budget" min={0} max={450} value={budget} onChange={setBudget} />
    </div>
    {best && <>
      <Axes square label="Feasible workshop schedule by room and hour"
        xLabel="Time (h)" yLabel="Room"
        xDomain={[0, 9]} yDomain={[0.5, roomCount + 0.5]}
        xTicks={[0, 1, 2, 3, 4, 5, 6, 7, 8, 9]} yTicks={roomCount === 1 ? [1] : [1, 2]}>
        {(x, y, top, bottom) => <>
          <line x1={x(deadline)} x2={x(deadline)} y1={top} y2={bottom} stroke={color.amber} strokeDasharray="4 4" />
          {best.intervals.map(({ id, name, start, end, room }) => <g key={id}>
            <title>{`${id} · ${name}, room ${room}, hours ${start}–${end}`}</title>
            <rect x={x(start)} y={y(room) - 14} width={x(end) - x(start)} height={28}
              rx="3" fill={tones[id]} fillOpacity="0.25" stroke={tones[id]} />
            <text x={x((start + end) / 2)} y={y(room) + 4} textAnchor="middle" style={{ fill: 'var(--text)' }}>{id}</text>
          </g>)}
        </>}
      </Axes>
      <ul>{best.intervals.map(({ id, name, start, end, room }) =>
        <li key={id}>{id} · {name}, room {room}, hour {start} to {end}</li>)}</ul>
    </>}
    <Metrics items={[
      ['Search status', status],
      ['Start tuples checked', `${checked} / ${candidateCount}`],
      ['Best finish (h)', best?.finish ?? '—'],
      ['Lower bound (h)', certifiedBound],
      ['Absolute gap (h)', best ? best.finish - certifiedBound : '—'],
    ]} />
  </div>;
}
