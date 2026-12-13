import React, { useId, useState } from 'react';
import { Legend, Metrics, Slider, fixed } from '../../../components/lab/PlotKit.jsx';
import { ControlGroup, PlaybackBar, PlotStage, usePlayback } from '../../../components/lab/LabBench.jsx';
import { estimateCapacity } from './models.js';
import {
  axis, chartFrame, danger, SystemLab, ink, muted, plotFill, SectionPlot, signal, T, Takeaway, violet, wave,
} from '../../../components/lab/SystemPlot.jsx';

const quantity = (value, unit) => fixed(value, Number.isInteger(value) ? 0 : 2) + ' ' + unit;
const initialWorkers = 2;
const workerRate = 50;
const maxWorkers = 12;

function niceStep(span, count) {
  const raw = span / count;
  const power = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 2.5, 5, 10].map(value => value * power).find(value => value >= raw);
}

/** Ticks from zero whose last value covers `max`. */
function ticks(max, count = 4) {
  const step = niceStep(Math.max(1e-9, max), count);
  return Array.from({ length: Math.ceil(max / step - 1e-9) + 1 }, (_, index) => index * step);
}

/** Queue length under the lab's constant-rate assumptions. */
function backlogAt(t, demand, startup, result) {
  const growth = Math.max(0, demand - initialWorkers * workerRate);
  if (t <= startup) return growth * t;
  const net = demand - result.capacity;
  return Math.max(0, result.backlog + net * (t - startup));
}

function horizonFor(startup, result) {
  const end = startup + (result.drainSeconds ?? Math.max(30, startup));
  const raw = Math.min(480, Math.max(60, end * 1.1));
  const step = niceStep(raw, 5);
  return Math.ceil(raw / step) * step;
}

function WorkerRack({ result, startup, time }) {
  const hatch = useId();
  const ready = time === null || time >= startup;
  return <SectionPlot height={96}
    label={`Worker pool: ${result.requestedReplicas} requested, ${result.readyReplicas} allowed by the ceiling, ${ready ? 'new workers ready' : 'new workers still starting'}.`}>
    {width => {
      const pad = 6;
      const gap = width < 420 ? 4 : 7;
      const slot = (width - 2 * pad - gap * (maxWorkers - 1)) / maxWorkers;
      const x = index => pad + index * (slot + gap);
      return <>
        <defs>
          <pattern id={hatch} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <path d="M0 0V5" stroke={signal} strokeWidth="2" />
          </pattern>
        </defs>
        {Array.from({ length: maxWorkers }, (_, index) => {
          const kind = index < initialWorkers ? 'initial'
            : index < result.readyReplicas ? (ready ? 'ready' : 'starting')
              : index < result.requestedReplicas ? 'capped' : 'idle';
          const tone = kind === 'capped' ? danger : kind === 'starting' ? signal : kind === 'idle' ? muted : wave;
          return <g key={index}>
            <rect x={x(index)} y={22} width={slot} height={40} rx="3"
              fill={kind === 'starting' ? `url(#${hatch})` : tone} fillOpacity={kind === 'idle' ? 0.05 : kind === 'capped' ? 0.06 : 0.22}
              stroke={tone} strokeWidth={kind === 'idle' ? 1 : 1.6} strokeDasharray={kind === 'capped' ? '4 3' : kind === 'idle' ? '2 3' : undefined} />
            {['initial', 'ready'].includes(kind) && <>
              <line x1={x(index) + 4} x2={x(index) + slot - 4} y1={34} y2={34} stroke={tone} strokeOpacity=".7" />
              <line x1={x(index) + 4} x2={x(index) + slot - 4} y1={44} y2={44} stroke={tone} strokeOpacity=".7" />
              <circle cx={x(index) + slot - 6} cy={54} r="2.2" fill={tone} />
            </>}
            {kind === 'capped' && <path d={`M${x(index) + slot / 2 - 5} 37l10 10m0-10-10 10`} stroke={danger} strokeWidth="2" />}
          </g>;
        })}
        <T x={pad} y={13} tone={ink} weight={650}>{result.readyReplicas} of {result.requestedReplicas} requested workers allowed</T>
        {result.readyReplicas < maxWorkers && <g>
          <line x1={x(result.readyReplicas) - gap / 2} x2={x(result.readyReplicas) - gap / 2} y1={18} y2={70} stroke={danger} strokeWidth="2" />
          <T x={Math.min(width - 4, Math.max(pad, x(result.readyReplicas) - gap / 2))} y={84}
            anchor={x(result.readyReplicas) > width - 100 ? 'end' : x(result.readyReplicas) < 100 ? 'start' : 'middle'} tone={danger} weight={600}>ceiling</T>
        </g>}
        <T x={pad} y={84} size={11}>{x(result.readyReplicas) < 220 ? '' : '50 jobs/s each when ready'}</T>
      </>;
    }}
  </SectionPlot>;
}

function Timeline({ demand, startup, result, time }) {
  const horizon = horizonFor(startup, result);
  const peakRate = Math.max(demand, result.capacity, result.requestedReplicas * workerRate, 100);
  const rateTicks = ticks(peakRate * 1.1);
  const rateMax = rateTicks.at(-1);
  const samples = Array.from({ length: 121 }, (_, index) => horizon * index / 120);
  const queueMax = Math.max(50, ...samples.map(t => backlogAt(t, demand, startup, result)));
  const queueTicks = ticks(queueMax * 1.1);
  const xTicks = ticks(horizon, 5).filter(value => value <= horizon).map(value => [value, value]);
  const clearsAt = result.drainSeconds === null ? null : startup + result.drainSeconds;
  return <SectionPlot height={330}
    label={`Timeline over ${horizon} s. Demand ${demand} jobs/s; ready capacity ${initialWorkers * workerRate} jobs/s until ${startup} s, then ${result.capacity} jobs/s. Backlog peaks at ${quantity(result.backlog, 'jobs')} when workers become ready and ${clearsAt === null ? 'does not clear' : `clears at ${fixed(clearsAt, 0)} s`}.`}>
    {width => {
      const top = chartFrame({
        width, height: 160, left: 48, top: 24, bottom: 33,
        x: { domain: [0, horizon], ticks: xTicks, title: '' },
        y: { domain: [0, rateMax], ticks: rateTicks.map(value => [value, value]), title: 'Rate (jobs/s)' },
      });
      const bottomHeight = 170;
      const bottom = chartFrame({
        width, height: bottomHeight, left: 48, top: 24, bottom: 46,
        x: { domain: [0, horizon], ticks: xTicks, title: 'Time since step (s)' },
        y: { domain: [0, queueTicks.at(-1)], ticks: queueTicks.map(value => [value, value >= 1000 ? value / 1000 + 'k' : value]), title: 'Backlog (jobs)' },
      });
      const sx = top.sx;
      const startX = sx(startup);
      const step = `M${sx(0)} ${top.sy(initialWorkers * workerRate)}H${startX}V${top.sy(result.capacity)}H${sx(horizon)}`;
      const queuePath = samples.map((t, index) => (index ? 'L' : 'M') + sx(t).toFixed(1) + ' ' + bottom.sy(backlogAt(t, demand, startup, result)).toFixed(1)).join('');
      const cursorX = time === null ? null : sx(time);
      return <>
        <g>
          {top.frame}
          <rect x={sx(0)} y={top.box.top} width={Math.max(0, startX - sx(0))} height={top.box.bottom - top.box.top} fill={signal} fillOpacity=".08" />
          {startX - sx(0) > 155 && <T x={startX - 4} y={top.box.top + 12} anchor="end" tone={signal} size={11} weight={600}>workers starting</T>}
          {result.requestedReplicas > result.readyReplicas && <line x1={startX} x2={sx(horizon)} y1={top.sy(result.requestedReplicas * workerRate)}
            y2={top.sy(result.requestedReplicas * workerRate)} stroke={violet} strokeWidth="1.6" strokeDasharray="2 3" />}
          <line x1={sx(0)} x2={sx(horizon)} y1={top.sy(demand)} y2={top.sy(demand)} stroke={signal} strokeWidth="2.2" strokeDasharray="7 4" />
          <path d={step} fill="none" stroke={wave} strokeWidth="2.8" strokeLinejoin="round" />
          <T x={top.box.right - 4} y={top.sy(demand) - 6} anchor="end" tone={signal} weight={650}>demand {demand}</T>
          <T x={top.box.right - 4} y={Math.abs(top.sy(result.capacity) - top.sy(demand)) < 16 ? top.sy(result.capacity) + 15 : top.sy(result.capacity) - 6}
            anchor="end" tone={wave} weight={650}>ready {result.capacity}</T>
        </g>
        <g transform="translate(0 160)">
          {bottom.frame}
          <path d={queuePath + `L${sx(horizon)} ${bottom.box.bottom}L${sx(0)} ${bottom.box.bottom}Z`} fill={danger} fillOpacity=".14" />
          <path d={queuePath} fill="none" stroke={danger} strokeWidth="2.4" strokeLinejoin="round" />
          {result.backlog > 0 && <g>
            <circle cx={startX} cy={bottom.sy(result.backlog)} r="4.5" fill={danger} stroke={plotFill} strokeWidth="2" />
            <T x={bottom.box.right} y={bottom.box.top - 10}
              anchor="end" tone={danger} weight={650}>{result.backlog} queued</T>
          </g>}
          {clearsAt !== null && clearsAt > startup && clearsAt <= horizon && <g>
            <line x1={sx(clearsAt)} x2={sx(clearsAt)} y1={bottom.box.top} y2={bottom.box.bottom} stroke={wave} strokeDasharray="3 3" />
            <T x={Math.min(width - 4, sx(clearsAt) + 4)} y={bottom.box.bottom - 6} anchor={sx(clearsAt) > width - 90 ? 'end' : 'start'} tone={wave} weight={650}>clear</T>
          </g>}
          {clearsAt !== null && clearsAt > horizon && <T x={bottom.box.right} y={bottom.box.top + 12} anchor="end" tone={wave} weight={650}>clears at {fixed(clearsAt, 0)} s →</T>}
          {clearsAt === null && <T x={bottom.box.right} y={bottom.box.top + 12} anchor="end" tone={danger} weight={650}>does not clear</T>}
        </g>
        {startup > 0 && <line x1={startX} x2={startX} y1={top.box.top} y2={160 + bottom.box.bottom} stroke={axis} strokeDasharray="4 3" />}
        {cursorX !== null && <g>
          <line x1={cursorX} x2={cursorX} y1={top.box.top - 4} y2={160 + bottom.box.bottom} stroke={ink} strokeWidth="1.6" />
          <circle cx={cursorX} cy={160 + bottom.sy(backlogAt(time, demand, startup, result))} r="4.5" fill={ink} stroke={plotFill} strokeWidth="2" />
        </g>}
      </>;
    }}
  </SectionPlot>;
}

export function CapacityLab() {
  const [demand, setDemand] = useState(140);
  const [startup, setStartup] = useState(30);
  const [ceiling, setCeiling] = useState(4);
  const [time, setTime] = useState(null);
  const [playing, setPlaying] = useState(false);
  const result = estimateCapacity(demand, startup, ceiling);
  const horizon = horizonFor(startup, result);
  const running = playing && time !== null && time < horizon;

  usePlayback({
    playing: running,
    onTick: dt => {
      const next = Math.min(horizon, (time ?? 0) + dt * horizon / 7);
      setTime(next);
      if (next >= horizon) setPlaying(false);
    },
  });

  const change = setter => value => { setPlaying(false); setTime(null); setter(value); };
  const queueNow = time === null ? null : backlogAt(time, demand, startup, result);
  const drainTone = result.drainSeconds === null ? 'danger' : result.backlog > 0 ? 'signal' : 'success';

  return <SystemLab>
    <PlotStage formula="workers = ceil(demand ÷ 35), capped · backlog = max(0, demand − 100) × startup"
      status={result.drainSeconds === null ? 'Backlog never clears' : result.backlog === 0 ? 'No backlog' : `Clears ${fixed(result.drainSeconds, 0)} s after ready`}
      tone={drainTone} captionLeft="Constant demand from t = 0 · two workers already running" captionRight="Schematic time axis">
      <WorkerRack result={result} startup={startup} time={time} />
      <Timeline demand={demand} startup={startup} result={result} time={time} />
      <PlaybackBar playing={running} stepLabel="+10 s"
        readout={time === null ? 'Still view · press play to run the clock' : `t = ${fixed(time, 0)} s · queue ${fixed(queueNow, 0)} jobs`}
        onTogglePlay={() => {
          if (running) { setPlaying(false); return; }
          if (time === null || time >= horizon) setTime(0);
          setPlaying(true);
        }}
        onStep={() => { setPlaying(false); setTime(value => Math.min(horizon, (value === null || value >= horizon ? 0 : value) + 10)); }}
        onReset={() => { setPlaying(false); setTime(null); }} />
    </PlotStage>
    <Legend items={[['Offered demand', signal, 'dashed'], ['Ready capacity', wave], ['Requested but over the ceiling', violet, 'dotted'], ['Backlog', danger, 'band']]} />
    <ControlGroup title="Worker demand and supply">
      <Slider name="Offered jobs (jobs/s)" value={demand} min={0} max={400} step={5} onChange={change(setDemand)} format={v => quantity(v, 'jobs/s')} />
      <Slider name="Startup interval (s)" value={startup} min={0} max={120} step={5} onChange={change(setStartup)} format={v => quantity(v, 's')} />
      <Slider name="Worker ceiling" value={ceiling} min={2} max={12} onChange={change(setCeiling)} />
    </ControlGroup>
    <div aria-live="polite"><Metrics items={[
      ['Requested workers', result.requestedReplicas],
      ['Ready workers after interval', result.readyReplicas, result.readyReplicas < result.requestedReplicas ? 'danger' : undefined],
      ['Ready capacity', quantity(result.capacity, 'jobs/s'), 'primary'],
      ['Backlog after interval', quantity(result.backlog, 'jobs'), result.backlog > 0 ? 'signal' : undefined],
      ['Time to clear after interval', result.drainSeconds === null ? 'Does not clear' : quantity(result.drainSeconds, 's'), drainTone],
    ]} /></div>
    <Takeaway>Scaling out does not help until new workers are ready, so the queue grows during startup. It only drains if ready capacity is above demand; a low ceiling can leave it growing for good.</Takeaway>
    <p className="lab-caption">The model starts with two workers and targets 35 jobs/s per worker for sizing. Ready workers serve up to 50 jobs/s each when draining the queue. Demand is constant and new workers become ready together.</p>
  </SystemLab>;
}
