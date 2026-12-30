import React, { useRef, useState } from 'react';
import { Axes, Legend, Metrics, Slider } from '../../components/lab/PlotKit.jsx';
import { PlaybackBar, PlotStage, usePlayback } from '../../components/lab/LabBench.jsx';
import { budgetRollout, simulateRollout } from './models.js';
import { axis, ContainerLab, Controls, danger, FitDrawing, ink, muted, Scope, secondary, signal, T, wave } from './LabParts.jsx';

const secondsPerStep = 0.9;

/** Slot contents after `index` steps: old replicas leave from the lowest slot, new ones take the first free slot. */
function slotsAt(steps, index, slotCount) {
  const slots = Array.from({ length: slotCount }, (_, slot) => (slot < steps[0].old ? 'old' : null));
  let changed = null;
  for (const step of steps.slice(1, index + 1)) {
    changed = step.action === 'Start new' ? slots.indexOf(null) : slots.indexOf('old');
    slots[changed] = step.action === 'Start new' ? 'new' : null;
  }
  return { slots, changed };
}

function SlotRack({ plan, index, replicas, spare }) {
  const { steps, floor } = plan;
  const { slots, changed } = slotsAt(steps, index, plan.slots);
  const step = steps[index];
  const available = step.old + step.fresh;
  return <FitDrawing height={width => (slots.length > 5 && width < 420 ? 236 : 176)}
    label={`Step ${index}: ${step.old} old and ${step.fresh} new replicas in ${slots.length} slots. Available ${available}, floor ${floor}, ceiling ${replicas + 1}.`}>
    {(width, height) => {
      const columns = slots.length > 5 && width < 420 ? Math.ceil(slots.length / 2) : slots.length;
      const gap = 6;
      const slotW = Math.min(72, (width - 24 - gap * (columns - 1)) / columns);
      const rackW = columns * slotW + gap * (columns - 1);
      const startX = (width - rackW) / 2;
      const rulerY = height - 34;
      const rx = value => 24 + (width - 48) * value / (replicas + 1);
      return <>
        <T x={12} y={16} tone={ink} size={11.5} weight={700}>{`NODE SLOTS · ${replicas} desired + ${spare} spare`}</T>
        {slots.map((content, slot) => {
          const column = slot % columns;
          const row = Math.floor(slot / columns);
          const x = startX + column * (slotW + gap);
          const y = 28 + row * 60;
          const tone = content === 'old' ? wave : content === 'new' ? secondary : axis;
          return <g key={slot}>
            <rect x={x} y={y} width={slotW} height={50} rx="6" fill="none" stroke={axis} strokeWidth="1.2" strokeDasharray={slot >= replicas ? '4 3' : undefined} />
            {content && <rect x={x + 5} y={y + 5} width={slotW - 10} height={40} rx="5" fill={tone} fillOpacity="0.25" stroke={tone} strokeWidth="1.8" />}
            <T x={x + slotW / 2} y={y + 30} anchor="middle" tone={content ? ink : muted} size={content ? 12.5 : 11} weight={content ? 700 : 500}>
              {content === 'old' ? 'v1' : content === 'new' ? 'v2' : 'free'}
            </T>
            {slot === changed && <rect x={x - 3} y={y - 3} width={slotW + 6} height={56} rx="8" fill="none" stroke={signal} strokeWidth="2.2" />}
          </g>;
        })}
        <line x1={rx(0)} x2={rx(replicas + 1)} y1={rulerY} y2={rulerY} stroke={axis} strokeWidth="1.4" />
        {Array.from({ length: replicas + 2 }, (_, value) => <g key={value}>
          <line x1={rx(value)} x2={rx(value)} y1={rulerY - 4} y2={rulerY + 4} stroke={axis} />
          <T x={rx(value)} y={rulerY + 18} anchor="middle" size={11}>{value}</T>
        </g>)}
        <rect x={rx(floor)} y={rulerY - 7} width={rx(replicas + 1) - rx(floor)} height={14} rx="3" fill={secondary} fillOpacity="0.14" />
        <line x1={rx(floor)} x2={rx(floor)} y1={rulerY - 12} y2={rulerY + 6} stroke={signal} strokeWidth="2" strokeDasharray="4 2" />
        <line x1={rx(replicas + 1)} x2={rx(replicas + 1)} y1={rulerY - 12} y2={rulerY + 6} stroke={wave} strokeWidth="2" strokeDasharray="4 2" />
        <circle cx={rx(available)} cy={rulerY} r="6.5" fill={available >= floor ? secondary : danger} stroke="var(--lab-plot)" strokeWidth="2" />
        <T x={Math.min(rx(floor) - 6, rx(replicas + 1) - 60)} y={rulerY - 12} anchor="end" tone={signal} size={11} weight={650}>floor</T>
        <T x={rx(replicas + 1)} y={rulerY - 12} anchor="end" tone={wave} size={11} weight={650}>ceiling</T>
      </>;
    }}
  </FitDrawing>;
}

function Trajectory({ plan, index, replicas }) {
  const { steps, floor, complete } = plan;
  const last = Math.max(1, steps.length - 1);
  const xTicks = Array.from({ length: last + 1 }, (_, value) => value).filter(value => last <= 8 || value % 2 === 0 || value === last);
  return <Axes fitContainer height={248} yUnit="Replicas" xLabel="Step" yLabel="Replicas"
    label={`${complete ? `Over ${steps.length - 1} steps old replicas fall and new replicas rise. Availability stays at or above ${floor}.` : 'The update stalls. No replica changes version.'}`}
    xDomain={[0, last]} yDomain={[0, replicas + 1]} xTicks={xTicks} compactXTicks={[0, Math.round(last / 2), last]}
    yTicks={Array.from({ length: replicas + 2 }, (_, value) => value)}>
    {(x, y, top, bottom, left, right) => {
      const stair = read => steps.map((step, i) => `${i ? 'L' : 'M'}${x(i)} ${y(read(step))}${i < steps.length - 1 ? `H${x(i + 1)}` : ''}`).join('');
      const oldPath = stair(step => step.old);
      const totalPath = stair(step => step.old + step.fresh);
      const base = `L${x(steps.length - 1)} ${y(0)}L${x(0)} ${y(0)}Z`;
      return <g>
        <path d={totalPath + base} fill={secondary} fillOpacity="0.22" />
        <path d={oldPath + base} fill={wave} fillOpacity="0.28" />
        <path d={totalPath} fill="none" stroke={secondary} strokeWidth="2.4" />
        <path d={oldPath} fill="none" stroke={wave} strokeWidth="2" strokeDasharray="5 3" />
        <line x1={left} x2={right} y1={y(floor)} y2={y(floor)} stroke={signal} strokeWidth="1.8" strokeDasharray="7 4" />
        <text x={right - 4} y={y(floor) + 14} textAnchor="end" style={{ fill: signal, fontWeight: 650 }}>{`floor ${floor}`}</text>
        <line x1={x(Math.min(index, last))} x2={x(Math.min(index, last))} y1={top} y2={bottom} stroke={ink} strokeWidth="1.4" />
        <circle cx={x(Math.min(index, last))} cy={y(steps[index].old + steps[index].fresh)} r="5" fill={secondary} stroke="var(--lab-plot)" strokeWidth="2" />
        {!complete && <text x={left + 6} y={top + 14} style={{ fill: danger, fontWeight: 700 }}>stalled: no slot or budget</text>}
      </g>;
    }}
  </Axes>;
}

export default function RolloutLab() {
  const [replicas, setReplicas] = useState(3);
  const [unavailable, setUnavailable] = useState(0);
  const [spare, setSpare] = useState(1);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const elapsed = useRef(0);
  const plan = budgetRollout(replicas, unavailable, spare);
  const rollout = simulateRollout(replicas, unavailable, spare);
  const last = rollout.steps.length - 1;
  const current = Math.min(index, last);
  const firstMoves = [
    plan.canAddFirst && 'Start a new replica',
    plan.canRemoveFirst && 'Remove an old replica',
  ].filter(Boolean).join(' or ');

  usePlayback({
    playing: playing && last > 0,
    onTick: dt => {
      elapsed.current += dt;
      if (elapsed.current < secondsPerStep) return;
      elapsed.current = 0;
      const next = Math.min(current + 1, last);
      setIndex(next);
      if (next >= last) setPlaying(false);
    },
  });

  const change = setter => value => { setter(value); setIndex(0); setPlaying(false); };
  const step = rollout.steps[current];

  return <ContainerLab>
    <div className="lab-dual-stage lab-stage-pair">
      <PlotStage formula={`floor = ${replicas} − ${unavailable} · ceiling = ${replicas} + 1`}
        status={current === 0 ? 'Before the update' : `Step ${current}: ${step.action.toLowerCase()}`} tone={step.old + step.fresh >= rollout.floor ? 'primary' : 'danger'}
        captionLeft="Each replica takes one slot" captionRight="Ring marks the last change">
        <SlotRack plan={rollout} index={current} replicas={replicas} spare={spare} />
      </PlotStage>
      <PlotStage formula="available = old + new" statusLive
        status={rollout.complete ? `Completes in ${last} steps` : last ? `Stalls after ${last} steps` : 'Stalls before the first step'}
        tone={rollout.complete ? 'success' : 'danger'}
        captionLeft="One action per step" captionRight="Shaded: old below, new above">
        <Trajectory plan={rollout} index={current} replicas={replicas} />
      </PlotStage>
    </div>
    <Legend items={[['Old v1 replicas', wave, 'dashed'], ['All available replicas', secondary], ['Availability floor', signal, 'dashed']]} />
    <PlaybackBar playing={playing && last > 0} disabled={last === 0} onStep={() => { setPlaying(false); setIndex(value => (value >= last ? 0 : value + 1)); }}
      onTogglePlay={() => {
        if (playing) { setPlaying(false); return; }
        if (current >= last) setIndex(0);
        elapsed.current = 0;
        setPlaying(true);
      }}
      onReset={() => { setPlaying(false); setIndex(0); }}
      readout={`Step ${current} of ${last} · ${step.old} old, ${step.fresh} new`} />
    <Controls>
      <Slider name="Desired replicas" value={replicas} min={2} max={8} onChange={change(setReplicas)} />
      <Slider name="Replicas allowed unavailable" value={unavailable} min={0} max={1} onChange={change(setUnavailable)} />
      <Slider name="Spare slots" value={spare} min={0} max={2} onChange={change(setSpare)} />
    </Controls>
    <Metrics items={[
      ['Availability floor', String(plan.minimumAvailable)],
      ['Non-terminating replica ceiling', String(plan.maximumActive)],
      ['Possible first move', firstMoves || 'No progress', firstMoves ? 'success' : 'danger'],
      ['Steps to finish', rollout.complete ? String(last) : 'Stalled', rollout.complete ? undefined : 'danger'],
    ]} />
    <p className="lab-caption"><strong>Takeaway.</strong> {plan.canAddFirst && 'A spare slot lets a new replica start before an old one leaves. '}{plan.canRemoveFirst && 'The unavailability budget lets an old replica leave first.'}{!firstMoves && 'There is no spare slot and no replica may become unavailable. The update cannot begin.'}</p>
    <Scope>All old replicas start healthy, each replica takes one slot and the rollout may surge by one replica. New replicas count as ready as soon as they start. Real termination, scheduling and readiness can delay an update.</Scope>
  </ContainerLab>;
}
