import React from 'react';
import { StepButton } from '../../../components/lab/StepKit.jsx';
import { Slots, Span, tone } from '../figures/parts.jsx';

export { ChipToggle, Drawing, Legend, Metrics, PlotStage, Segmented, Select, Slider } from '../../../components/lab/LabParts.jsx';
export { StepLab, useSteps } from '../../../components/lab/StepLab.jsx';
export * from '../figures/parts.jsx';

/** Buttons that let the learner pick which thread takes the next step. `names` maps a worker to its button text. */
export function Choices({ names, enabled, schedule, onChange }) {
  return <div className="step-kit-buttons">
    {Object.entries(names).map(([worker, text]) => <StepButton key={worker} off={!enabled.includes(worker)} onClick={() => onChange([...schedule, worker])}>{text}</StepButton>)}
    <StepButton off={!schedule.length} onClick={() => onChange(schedule.slice(0, -1))}>Undo step</StepButton>
  </div>;
}

/** Steps taken so far, one column for each step and one lane for each worker. `log` holds { worker, text, kind }. */
export function StepLanes({ x, y, w, lanes, log, columns, h = 28, row = 36 }) {
  const cell = w / columns;
  return <g>{lanes.map(([worker, color], r) => <g key={worker}>
    <line x1={x} x2={x + w} y1={y + r * row + h} y2={y + r * row + h} stroke={tone.rest} strokeOpacity=".5" strokeWidth="1.2" />
    {log.map((entry, k) => entry.worker === worker && <Span key={k} x={x + k * cell + 1} y={y + r * row} w={cell - 2} h={h} color={entry.kind === 'wait' ? tone.rest : tone[entry.kind] ?? color} wait={entry.kind === 'wait'} strong={entry.kind === 'good' || entry.kind === 'bad'}>{entry.text}</Span>)}
  </g>)}</g>;
}

/** Row of places in a queue, wrapped into lines that fit the width. */
export function Places({ x, y, w, items, cell = 26, h = 28 }) {
  const per = Math.max(1, Math.floor(w / cell));
  return <g>{Array.from({ length: Math.ceil(items.length / per) }, (_, r) => <g key={r}><Slots x={x} y={y + r * (h + 6)} w={cell} h={h} items={items.slice(r * per, (r + 1) * per)} /></g>)}</g>;
}
