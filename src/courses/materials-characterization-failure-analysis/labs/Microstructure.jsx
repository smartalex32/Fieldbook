import React, { useId, useState } from 'react';
import {
  DualStage, Lab, PlaybackBar, PlotStage, Schematic, Select, Text, hash, number, tone, usePlayhead,
} from './LabParts.jsx';
import { microstructure } from './models.js';

const fieldChoices = [['A', 'C-04-A'], ['B', 'C-04-B'], ['unscaled', 'C-04-A copy · scale missing'], ['unusable', 'C-04-X · unreadable']];
const FIELD = 200;
const CELL = FIELD / 10;
const OX = 16;
const OY = 36;
const opening = 'var(--lab-ink, var(--text))';
const mark = 'var(--chart-primary)';

function blob(cx, cy, seed) {
  return Array.from({ length: 8 }, (_, index) => {
    const angle = index / 8 * Math.PI * 2;
    const r = 5.5 + 3 * hash(seed * 8 + index, 5);
    return (index ? 'L' : 'M') + (cx + r * Math.cos(angle) * 1.25).toFixed(1) + ' ' + (cy + r * Math.sin(angle)).toFixed(1);
  }).join('') + 'Z';
}

/** Polished section with an equal-area 10 × 10 grid; the scan reveals marked centres row by row. */
function Field({ active, annotated, rows }) {
  const hatch = useId().replace(/:/g, '');
  if (!active.voidCells) {
    return <Schematic width={360} height={276} label={'Field ' + active.id + ' is unreadable. No grid centres can be assigned.'}>
      <defs>
        <pattern id={hatch} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="9" stroke={tone.axis} strokeWidth="3" />
        </pattern>
      </defs>
      <rect x={OX} y={OY} width={FIELD} height={FIELD} fill={`url(#${hatch})`} stroke={tone.axis} strokeWidth="1.6" />
      <Text x={OX + FIELD / 2} y={OY + FIELD / 2 + 5} size={14.5} fill={tone.danger}>unreadable field</Text>
      <Text x={16} y={24} anchor="start" size={13.5}>{'Field ' + active.id}</Text>
      <Text x={232} y={OY + 24} anchor="start" size={12.5} weight={500} fill={tone.muted}>smeared polish</Text>
      <Text x={232} y={OY + 42} anchor="start" size={12.5} weight={500} fill={tone.muted}>no grid count</Text>
    </Schematic>;
  }
  const scanned = Math.min(10, Math.floor(rows));
  const marked = active.voidCells.filter(index => Math.floor(index / 10) < scanned).length;
  return <Schematic width={360} height={276}
    label={`Synthetic field ${active.id}, 10 by 10 equal-area sampling grid, ${active.voidCells.length} centres assigned to openings${annotated ? '' : ', annotations hidden'}`}>
    <Text x={16} y={24} anchor="start" size={13.5}>{'Field ' + active.id}</Text>
    <rect x={OX} y={OY} width={FIELD} height={FIELD} fill="var(--chart-blue)" fillOpacity="0.12" stroke={tone.axis} strokeWidth="1.6" />
    {Array.from({ length: 5 }, (_, ply) => <rect key={ply} x={OX} y={OY + ply * 40} width={FIELD} height={20}
      fill="var(--chart-secondary)" fillOpacity={ply % 2 ? 0.06 : 0.14} />)}
    {active.voidCells.map(index => <path key={index}
      d={blob(OX + (index % 10 + 0.5) * CELL, OY + (Math.floor(index / 10) + 0.5) * CELL, index)}
      fill={opening} fillOpacity="0.78" />)}
    {annotated && <>
      {Array.from({ length: 11 }, (_, index) => <path key={index}
        d={`M${OX + index * CELL} ${OY}v${FIELD}M${OX} ${OY + index * CELL}h${FIELD}`} stroke={tone.axis} strokeWidth="0.8" />)}
      {Array.from({ length: 100 }, (_, index) => {
        const row = Math.floor(index / 10);
        if (row >= scanned) return null;
        const x = OX + (index % 10 + 0.5) * CELL;
        const y = OY + (row + 0.5) * CELL;
        return active.voidCells.includes(index)
          ? <path key={index} d={`M${x - 5} ${y - 5}l10 10m0-10-10 10`} stroke={mark} strokeWidth="2.6" strokeLinecap="round" />
          : <rect key={index} x={x - 1.4} y={y - 1.4} width="2.8" height="2.8" fill={tone.muted} />;
      })}
      {scanned < 10 && <rect x={OX} y={OY + scanned * CELL} width={FIELD} height={CELL} fill="none" stroke={mark} strokeWidth="2" />}
    </>}
    {active.widthUm
      ? <g>
        <path d={`M${OX} ${OY + FIELD + 16}h50m-50-5v10m50-10v10`} stroke={tone.ink} strokeWidth="2" />
        <Text x={OX + 58} y={OY + FIELD + 21} anchor="start" size={13} mono>60 µm</Text>
      </g>
      : <Text x={OX} y={OY + FIELD + 22} anchor="start" size={13} fill={tone.danger}>scale bar missing</Text>}
    <g transform="translate(232 54)">
      <path d="M2 -9l10 10m0-10-10 10" stroke={mark} strokeWidth="2.6" strokeLinecap="round" />
      <Text x={20} y={-1} anchor="start" size={12.5}>on opening</Text>
      <rect x={5.5} y={18.5} width="3" height="3" fill={tone.muted} />
      <Text x={20} y={25} anchor="start" size={12.5}>on solid</Text>
      <path d="M0 44q7-8 14 0t-14 0" fill={opening} fillOpacity="0.78" />
      <Text x={20} y={49} anchor="start" size={12.5}>opening</Text>
      <Text x={0} y={92} anchor="start" size={12.5} mono weight={500} fill={tone.muted}>{'rows ' + scanned + ' / 10'}</Text>
      <Text x={0} y={112} anchor="start" size={12.5} mono weight={500} fill={tone.muted}>{'marked ' + marked}</Text>
    </g>
  </Schematic>;
}

/** Fraction bars for each sampled field and the pooled estimate. Axis is a unitless fraction. */
function CountBars({ parts, activeId, rows, pooled }) {
  const left = 16;
  const right = 340;
  const max = 0.3;
  const position = value => left + (right - left) * Math.min(value, max) / max;
  const rowsUsed = parts.map(part => {
    if (!part.voidCells) return { part, marked: null, counted: 0 };
    const limit = part.id === activeId ? Math.min(10, Math.floor(rows)) : 10;
    return { part, counted: limit * 10, marked: part.voidCells.filter(index => Math.floor(index / 10) < limit).length };
  });
  const usable = rowsUsed.filter(item => item.marked != null);
  const runningCounted = usable.reduce((sum, item) => sum + item.counted, 0);
  const runningMarked = usable.reduce((sum, item) => sum + item.marked, 0);
  const height = 60 + rowsUsed.length * 58 + 86;
  const pooledY = 44 + rowsUsed.length * 58;
  return <Schematic width={360} height={height}
    label={'Point-count fractions. ' + rowsUsed.map(({ part, marked, counted }) => part.id + (marked == null ? ' excluded' : ' ' + marked + ' of ' + counted)).join('; ')}>
    <Text x={left} y={22} anchor="start" size={13} fill={tone.muted}>marked centres ÷ centres counted</Text>
    {rowsUsed.map(({ part, marked, counted }, index) => {
      const y = 44 + index * 58;
      const fraction = counted ? marked / counted : 0;
      return <g key={part.id}>
        <Text x={left} y={y + 12} anchor="start" size={13.5}>{part.id}</Text>
        {marked == null
          ? <Text x={right} y={y + 12} anchor="end" size={12.5} mono fill={tone.danger}>excluded</Text>
          : <Text x={right} y={y + 12} anchor="end" size={12.5} mono>{marked + ' / ' + counted}</Text>}
        <rect x={left} y={y + 20} width={right - left} height={16} rx="3" fill={tone.card} />
        {marked != null && <rect x={left} y={y + 20} width={Math.max(0, position(fraction) - left)} height={16} rx="3"
          fill="var(--chart-blue)" fillOpacity="0.7" />}
      </g>;
    })}
    <line x1={left} x2={right} y1={pooledY + 4} y2={pooledY + 4} stroke={tone.axis} />
    <Text x={left} y={pooledY + 26} anchor="start" size={14} weight={700}>pooled</Text>
    <Text x={right} y={pooledY + 26} anchor="end" size={13} mono weight={650} fill={pooled == null ? tone.danger : 'var(--chart-primary)'}>
      {pooled == null ? 'no usable cells' : runningMarked + ' / ' + runningCounted + ' = ' + number(runningCounted ? runningMarked / runningCounted : 0, 3)}
    </Text>
    {[0, 0.1, 0.2, 0.3].map(tick => <g key={tick}>
      <line x1={position(tick)} x2={position(tick)} y1={pooledY + 40} y2={pooledY + 46} stroke={tone.axis} />
      <Text x={position(tick)} y={pooledY + 62} anchor={tick === 0 ? 'start' : tick === 0.3 ? 'end' : 'middle'} size={12} mono weight={500} fill={tone.muted}>
        {String(tick)}
      </Text>
    </g>)}
    <line x1={left} x2={right} y1={pooledY + 40} y2={pooledY + 40} stroke={tone.axis} />
    <Text x={(left + right) / 2} y={pooledY + 80} size={12.5} weight={500} fill={tone.muted}>area fraction, unitless</Text>
  </Schematic>;
}

export default function Microstructure({ field = 'A', overlay = 'annotated', sample = 'selected' }) {
  const [view, setView] = useState(fieldChoices.some(([id]) => id === field) ? field : 'A');
  const [marks, setMarks] = useState(overlay === 'raw' ? 'raw' : 'annotated');
  const [sampling, setSampling] = useState(sample === 'both' ? 'both' : 'selected');
  const clock = usePlayhead({ duration: 10, rate: 2.5, step: 1, startAtEnd: true });
  const { active, companion, parts, omitted, counted, marked, fraction } = microstructure(view, sampling);
  const annotated = marks === 'annotated';
  const controls = <>
    <Select label="Prepared field" value={view} change={setView} choices={fieldChoices} />
    <label className="characterization-checkbox">
      <input type="checkbox" checked={annotated} onChange={event => setMarks(event.target.checked ? 'annotated' : 'raw')} />
      Show annotations
    </label>
    <Select label="Sample" value={sampling} change={setSampling}
      choices={[[ 'selected', active.id + ' only' ], [ 'both', active.id + ' + ' + companion.id ]]} />
  </>;
  return <Lab controls={controls} metrics={[
    ['Marked grid centres', marked + ' / ' + counted],
    ['Sampled area fraction', fraction == null ? 'Unavailable' : number(100 * fraction, 1) + '%'],
    ['Fields omitted', omitted],
  ]} status={fraction == null ? 'No usable cells remain. Area fraction is unavailable.' : undefined}
    headers={['Section record', 'Points', 'Marked', 'Field width', 'Preparation']}
    rows={parts.map(part => [part.id, part.voidCells ? '100' : 'Excluded', part.voidCells?.length ?? 'Unavailable',
      part.widthUm == null ? 'Unavailable' : part.widthUm + ' µm', 'Polished synthetic C-04 laminate section, equal-area grid'])}
    interpretation="Count grid centres that land on the assigned openings. Their fraction estimates area on the sampled planes. The drawn dark pixel area has no role in the count. The ratio is unitless, so it survives a missing length scale on the same equal-area grid. Play the scan to count one grid row at a time.">
    <DualStage>
      <PlotStage formula="A_A ≈ P_P = marked ÷ points" status={active.widthUm ? 'Field 240 µm wide' : active.voidCells ? 'Length scale missing' : 'Unreadable'}
        tone={active.widthUm ? 'primary' : active.voidCells ? 'signal' : 'danger'} captionLeft="Synthetic polished section">
        <Field active={active} annotated={annotated} rows={clock.time} />
        {active.voidCells && annotated && <div className="characterization-stage-foot">
          <PlaybackBar playing={clock.playing} onTogglePlay={clock.toggle} onReset={clock.reset}
            onStep={clock.step} stepLabel="Count row" readout={'Scanned ' + Math.floor(clock.time) + ' of 10 rows'} />
        </div>}
      </PlotStage>
      <PlotStage formula="Pooled over usable fields" status={fraction == null ? 'Unavailable' : omitted ? omitted + ' field omitted' : 'All fields usable'}
        tone={fraction == null ? 'danger' : omitted ? 'signal' : 'success'}>
        <CountBars parts={parts} activeId={active.id} rows={annotated ? clock.time : 10} pooled={fraction} />
      </PlotStage>
    </DualStage>
  </Lab>;
}
