import React, { useState } from 'react';
import { ControlGroup, LabInstrument, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { tone } from '../tones.js';
import { period, quotaRun, totalWork } from './quotaModel.js';
import './labs.css';

const end = 400;

function QuotaDrawing({ quota, threads, run }) {
  const rowHeight = 30;
  const budgetTop = 34 + threads * rowHeight + 26;
  return <Drawing height={budgetTop + 142} maxWidth={680} label={`${threads} threads. ${run.spans.map(span => `${span.kind} from ${span.from} to ${span.to} milliseconds`).join(', ')}. Work finishes at ${run.finish} milliseconds.`}>
    {width => {
      const left = 64;
      const px = time => left + time * (width - left - 14) / end;
      const base = budgetTop + 94;
      const py = amount => base - amount * 76 / 200;
      const running = run.spans.filter(span => span.kind === 'running');
      return <>
        {[0, 100, 200, 300, 400].map(time => <g key={time}>
          <line x1={px(time)} x2={px(time)} y1="26" y2={base} stroke={c.axis} strokeDasharray={time ? '4 3' : undefined} />
          <Label x={px(time)} y={base + 18} size={13} mono weight={500} tone={c.muted}>{time}</Label>
        </g>)}
        <Label x={(left + width) / 2} y={base + 37} size={13} tone={c.muted}>time (ms)</Label>
        {Array.from({ length: threads }, (_, thread) => {
          const y = 32 + thread * rowHeight;
          return <g key={thread}>
            <Label x={left - 6} y={y + 17} anchor="end" size={13}>{'thread ' + (thread + 1)}</Label>
            {run.spans.map(({ kind, from, to }) => <rect key={from} x={px(from)} y={y} width={px(to) - px(from)} height="23"
              fill={kind === 'running' ? tone.program : tone.wait} fillOpacity={kind === 'running' ? 0.6 : 0.12} stroke={kind === 'running' ? tone.program : tone.wait}
              strokeWidth="1.4" strokeDasharray={kind === 'running' ? undefined : '3 2'} />)}
          </g>;
        })}
        <path d={`M${px(run.finish)} 24V${32 + threads * rowHeight}`} stroke={tone.good} strokeWidth="3" />
        <Label x={Math.min(width - 62, Math.max(left + 40, px(run.finish)))} y={16} size={13} tone={tone.good}>{`done at ${run.finish} ms`}</Label>
        <Label x={left} y={budgetTop - 2} anchor="start" size={13} tone={tone.kernel}>Budget left (ms of CPU)</Label>
        <Label x={left - 6} y={py(quota) + 5} anchor="end" size={13} mono>{quota}</Label>
        <Label x={left - 6} y={base + 4} anchor="end" size={13} mono>0</Label>
        {running.map(({ from, to }, index) => {
          const rest = quota - (to - from) * threads;
          const next = running[index + 1]?.from ?? end;
          return <path key={from} d={`M${px(from)} ${base}V${py(quota)}L${px(to)} ${py(rest)}H${px(Math.min(next, from + period))}V${base}Z`}
            fill={tone.kernel} fillOpacity=".25" stroke={tone.kernel} strokeWidth="1.8" />;
        })}
      </>;
    }}
  </Drawing>;
}

export default function QuotaLab() {
  const [quota, setQuota] = useState(50);
  const [threads, setThreads] = useState(2);
  const run = quotaRun(quota, threads);
  const firstPause = run.spans.find(span => span.kind === 'paused');
  return (
    <LabInstrument className="os-lab">
      <PlotStage formula={`cpu.max = ${quota * 1000} ${period * 1000}`} tone={run.throttled ? 'signal' : 'success'}
        status={run.throttled ? `Throttled in ${run.throttled} periods`.replace('1 periods', '1 period') : 'Never throttled'}>
        <QuotaDrawing quota={quota} threads={threads} run={run} />
      </PlotStage>
      <Legend items={[['Running', tone.program, 'band'], ['Paused by the quota', tone.wait, 'dashed'], ['Budget left', tone.kernel, 'band'], ['Finished', tone.good]]} />
      <p role="status" className="os-event">{firstPause
        ? `${threads === 1 ? 'The thread uses' : `The ${threads} threads together use`} up ${quota} ms of CPU time in the first ${firstPause.from} ms. Then nothing runs until the next period.`
        : 'The work never runs out of budget, so the quota does not slow it down.'}</p>
      <ControlGroup title="Limit and load">
        <Slider name="Quota per 100 ms period" value={quota} min={50} max={200} step={25} format={value => value + ' ms'} onChange={setQuota} />
        <Segmented label="Threads" value={threads} onChange={setThreads} options={[[1, '1'], [2, '2'], [4, '4']]} />
      </ControlGroup>
      <Metrics items={[['Average CPUs allowed', (quota / period).toFixed(2)], ['Finished at', run.finish + ' ms'], ['Without a quota', run.unlimited + ' ms']]} />
      <p className="lab-caption">The threads share {totalWork} ms of CPU work equally. The host has spare CPUs the whole time, so every pause comes from the quota.</p>
    </LabInstrument>
  );
}
