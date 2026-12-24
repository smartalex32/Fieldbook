import React, { useId, useState } from 'react';
import { ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import {
  axis, grid, ink, Ledger, muted, SectionPlot, SystemLab, T, Takeaway, textWidth,
} from '../../../components/lab/SystemPlot.jsx';
import { tone } from '../parts.jsx';
import { scheduleChecks } from './models.js';

const sourceSeconds = 4;
const joinSeconds = 2;
const maxSeconds = 18;
const tasks = {
  source: { code: 'S', name: 'Source', tone: tone.first },
  fixture: { code: 'F', name: 'Fixture', tone: tone.second },
  join: { code: 'J', name: 'Join', tone: tone.code },
  wait: { code: '…', name: 'Waits' },
  idle: { code: '', name: 'Idle' },
};

function laneSummary(lane) {
  if (!lane.available) return 'unavailable';
  return lane.segments.map(segment => segment.task === 'wait' ? `waits ${segment.end - segment.start} s`
    : segment.task === 'idle' ? 'idle' : tasks[segment.task].name.toLowerCase()).join(' → ');
}

function Segment({ segment, sx, y, height, faded, hatch }) {
  const x = sx(segment.start);
  const width = sx(segment.end) - x;
  const seconds = segment.end - segment.start;
  const task = tasks[segment.task];
  if (segment.task === 'idle') {
    return <g>
      <line x1={x + 2} x2={x + width - 2} y1={y + height / 2} y2={y + height / 2} stroke={muted} strokeWidth="1.5" strokeDasharray="2 4" />
      {width >= 36 && <T x={x + width / 2} y={y + height / 2 - 5} anchor="middle" size={11}>idle</T>}
    </g>;
  }
  if (segment.task === 'wait') {
    const full = `waits ${seconds} s`;
    const text = textWidth(full, 11) + 8 <= width ? full : textWidth('wait', 11) + 6 <= width ? 'wait' : '';
    return <g>
      <rect x={x + 1} y={y + 1} width={Math.max(0, width - 2)} height={height - 2} rx="3" fill={`url(#${hatch})`} stroke={tone.limit} strokeWidth="1.3" strokeDasharray="4 3" />
      {text && <T x={x + width / 2} y={y + height / 2 + 4} anchor="middle" size={11} tone={ink}>{text}</T>}
    </g>;
  }
  const full = `${task.name} ${seconds} s`;
  const text = textWidth(full, 11) + 8 <= width ? full : task.code;
  // Fade only the reference bar, so its label keeps full contrast.
  return <g>
    <rect x={x + 1} y={y + 1} width={Math.max(0, width - 2)} height={height - 2} rx="3" fill={task.tone} fillOpacity={faded ? 0.13 : 0.28}
      stroke={task.tone} strokeOpacity={faded ? 0.45 : 1} strokeWidth="1.8" />
    <text x={x + width / 2} y={y + height / 2 + 4} textAnchor="middle"
      style={{ fill: ink, stroke: 'none', fontSize: 11, fontWeight: 700 }}>{text}</text>
  </g>;
}

function ScheduleDrawing({ schedule, reference }) {
  const hatch = useId().replace(/:/g, '');
  const description = schedule.lanes.map(lane => `${lane.label}: ${laneSummary(lane)}`).join('; ');
  return <SectionPlot height={262}
    label={`Schedule on one clock from 0 to ${maxSeconds} s. ${description}. Join starts at ${schedule.joinStart} s and the result is ready at ${schedule.finish} s. Series reference finishes at ${reference.finish} s.`}>
    {width => {
      const left = 12;
      const right = width - 14;
      const sx = t => left + t * (right - left) / maxSeconds;
      const laneY = index => 62 + index * 58;
      const barH = 26;
      const wide = width >= 440;
      const lanes = [...schedule.lanes, { ...reference.lanes[0], id: 'reference', label: 'Series reference', reference: true }];
      const workerBottom = laneY(1) + 8 + barH + 6;
      const markerAnchor = x => x > (left + right) / 2 ? 'end' : 'start';
      const markerX = x => x > (left + right) / 2 ? x - 5 : x + 5;
      const joinX = sx(schedule.joinStart);
      const finishX = sx(schedule.finish);
      const joinText = schedule.workers === 2 && schedule.laterBranch === 'tie'
        ? (wide ? `Both finish · join starts ${schedule.joinStart} s` : `Both done · join ${schedule.joinStart} s`)
        : `${wide ? 'Join starts' : 'Join'} · ${schedule.joinStart} s`;
      const axisY = laneY(2) + 8 + barH + 10;
      return <>
        <defs>
          <pattern id={hatch} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="6" stroke={tone.limit} strokeWidth="1.4" strokeOpacity="0.55" />
          </pattern>
        </defs>
        {Array.from({ length: maxSeconds / 2 + 1 }, (_, index) => index * 2).map(t => <line key={t} x1={sx(t)} x2={sx(t)} y1={42} y2={axisY} stroke={grid} />)}
        <line x1={left} x2={right} y1={laneY(2) - 16} y2={laneY(2) - 16} stroke={axis} strokeDasharray="3 4" />
        {/* Marker lines sit behind the lane labels and bars. */}
        <line x1={joinX} x2={joinX} y1={36} y2={workerBottom} stroke={ink} strokeWidth="1.6" strokeDasharray="5 3" />
        <line x1={finishX} x2={finishX} y1={30} y2={workerBottom} stroke={ink} strokeWidth="2.2" />

        {lanes.map((lane, index) => {
          const y = laneY(index);
          const summary = lane.reference ? `ready at ${reference.finish} s` : laneSummary(lane);
          return <g key={lane.id}>
            <T x={left} y={y} size={12} weight={700} tone={ink}>{lane.label}</T>
            {(wide || !lane.available || lane.reference) &&
              <T x={wide ? left + textWidth(lane.label, 12) + 10 : right} y={y} anchor={wide ? 'start' : 'end'} size={11} tone={lane.reference ? ink : undefined}>{summary}</T>}
            {lane.available === false
              ? <g>
                <rect x={sx(0) + 1} y={y + 8} width={sx(maxSeconds) - sx(0) - 2} height={barH} rx="3" fill="none" stroke={muted} strokeDasharray="5 4" />
                <T x={(left + right) / 2} y={y + 8 + barH / 2 + 4} anchor="middle" size={11}>No second worker</T>
              </g>
              : lane.segments.map(segment => <Segment key={segment.task + segment.start} segment={segment} sx={sx}
                y={y + 8} height={barH} faded={lane.reference} hatch={hatch} />)}
          </g>;
        })}

        <T x={markerX(joinX)} y={18} anchor={markerAnchor(joinX)} size={12} weight={650} tone={ink}>{joinText}</T>
        <T x={markerX(finishX)} y={34} anchor={markerAnchor(finishX)} size={12} weight={650} tone={ink}>{`Result · ${schedule.finish} s`}</T>

        <line x1={left} x2={right} y1={axisY} y2={axisY} stroke={axis} />
        {Array.from({ length: maxSeconds / 2 + 1 }, (_, index) => index * 2)
          .filter(t => wide || t % 6 === 0)
          .map(t => <T key={t} x={sx(t)} y={axisY + 16} anchor={t === 0 ? 'start' : t === maxSeconds ? 'end' : 'middle'}>{t}</T>)}
        <T x={(left + right) / 2} y={axisY + 34} anchor="middle" tone={ink} weight={600}>Elapsed time (s)</T>
      </>;
    }}
  </SectionPlot>;
}

function statusText(schedule) {
  if (schedule.workers === 1) {
    return `One worker runs the checks in series. The join starts at ${schedule.joinStart} s and the result is ready at ${schedule.finish} s, the same as the series reference.`;
  }
  const lead = schedule.laterBranch === 'fixture'
    ? `Worker 1 waits ${schedule.joinStart - sourceSeconds} s for the fixture check, which finishes at ${schedule.joinStart} s.`
    : schedule.laterBranch === 'source'
      ? `The fixture check finishes first and Worker 2 sits idle. The join waits for the source check at ${schedule.joinStart} s.`
      : `Both checks finish at ${schedule.joinStart} s, so neither worker waits.`;
  return `${lead} The result is ready at ${schedule.finish} s, ${schedule.saved} s sooner than in series.`;
}

export default function PatternLab() {
  const [fixtureSeconds, setFixtureSeconds] = useState(6);
  const [workers, setWorkers] = useState(2);
  const schedule = scheduleChecks({ sourceSeconds, fixtureSeconds, joinSeconds, workers });
  const reference = scheduleChecks({ sourceSeconds, fixtureSeconds, joinSeconds, workers: 1 });

  return <SystemLab>
    <PlotStage formula={workers === 2
      ? `later check ${schedule.joinStart} s + join ${joinSeconds} s`
      : `${sourceSeconds} s + ${fixtureSeconds} s + ${joinSeconds} s in series`}
      status={`Result at ${schedule.finish} s`} captionLeft={`${workers} worker${workers === 1 ? '' : 's'} · source ${sourceSeconds} s · join ${joinSeconds} s`}
      captionRight="Setup costs ignored">
      <ScheduleDrawing schedule={schedule} reference={reference} />
    </PlotStage>
    <Legend items={[['S · Source check', tone.first, 'band'], ['F · Fixture check', tone.second, 'band'], ['J · Join', tone.code, 'band'], ['Waiting for the later check', tone.limit, 'dashed']]} />
    <ControlGroup title="Schedule">
      <Slider name="Available workers" min={1} max={2} value={workers} onChange={setWorkers} />
      <Slider name="Fixture check duration (s)" min={1} max={12} value={fixtureSeconds} onChange={setFixtureSeconds} />
    </ControlGroup>
    <p role="status" className="system-status">{statusText(schedule)}</p>
    <Metrics items={[['Sequential', schedule.serial + ' s'], ['Selected workers', schedule.finish + ' s'], ['Time saved', schedule.saved + ' s'], ['Join starts', schedule.joinStart + ' s']]} />
    <Takeaway>With two workers the join cannot start until the later check finishes. A second worker saves the time of the shorter check, and the total work stays the same.</Takeaway>
    <Ledger label="Schedule by lane" columns={['Lane', 'Task', 'Start (s)', 'End (s)']}
      rows={[...schedule.lanes, { ...reference.lanes[0], label: 'Series reference' }].flatMap(lane => lane.available === false
        ? [[lane.label, 'Unavailable', '—', '—']]
        : lane.segments.map(segment => [lane.label, tasks[segment.task].name, segment.start, segment.end]))} />
    <p className="lab-caption">The checks are independent and take fixed times. Worker 1 runs the 2 s join after both checks finish. The schedule ignores setup, queueing and shared-file contention.</p>
  </SystemLab>;
}
