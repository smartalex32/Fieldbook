import React, { useId, useMemo, useState } from 'react';
import { Axes, Legend, Metrics } from '../../../components/lab/PlotKit.jsx';
import { formatFunction, formatInstruction, runModule, successors } from '../calx/ir.js';
import { passes } from '../calx/optimise.js';
import { buildIR } from '../calx/pipeline.js';
import { isBudgetStop } from '../calx/semantics.js';
import { dominators } from '../calx/ssa.js';
import { toLlvm } from '../calx/targets.js';
import { Diagnostics, Disclosure, Picker, Pre, SourceEditor, Table, Toggle, useProgram } from './LabParts.jsx';

const BOX_LEFT = 150;
const BOX_WIDTH = 260;

function blockLines(block) {
  return [...block.instrs.map(formatInstruction), formatInstruction(block.term)];
}

export function ControlFlowGraph({ fn, title }) {
  const id = useId();
  const layout = [];
  let y = 14;
  for (const block of fn.blocks) {
    const lines = blockLines(block);
    const shown = lines.slice(0, 6);
    const height = 24 + shown.length * 16 + (lines.length > shown.length ? 14 : 0);
    layout.push({ block, y, height, shown, hidden: lines.length - shown.length });
    y += height + 30;
  }
  const height = y;
  const position = new Map(layout.map((entry, index) => [entry.block.label, { ...entry, index }]));
  const { dominates } = dominators(fn);
  const lanes = { left: [], right: [] };
  const edges = layout.flatMap((entry, index) => successors(entry.block).map((target) => {
    const { label, term } = entry.block;
    const kind = term.op === 'branch' ? (target === term.then ? 'true' : 'false') : 'jump';
    const to = position.get(target);
    const back = dominates(target, label);
    if (to.index === index + 1 && !back) return { from: entry, to, kind, back };

    const side = to.index <= index ? 'left' : 'right';
    const start = Math.min(index, to.index);
    const end = Math.max(index, to.index);
    const intervals = lanes[side];
    const available = intervals.findIndex((lane) => lane.every((span) => end < span.start || start > span.end));
    const lane = available === -1 ? intervals.length : available;
    (intervals[lane] ??= []).push({ start, end });
    return { from: entry, to, kind, back, side, lane: lane + 1 };
  }));
  const leftEdge = Math.min(0, BOX_LEFT - 18 * lanes.left.length - 44);
  const rightEdge = Math.max(560, BOX_LEFT + BOX_WIDTH + 18 * lanes.right.length + 22);
  const width = rightEdge - leftEdge;
  const wide = width > 560;
  const stroke = { true: 'var(--chart-secondary)', false: 'var(--chart-rose)', jump: 'var(--chart-axis)' };
  const drawing = (
    <svg className="compiler-diagram" viewBox={`${leftEdge} 0 ${width} ${height}`} role="img" aria-labelledby={id}
      style={wide ? { minWidth: width } : undefined}>
      <title id={id}>{`${title}: ${fn.blocks.length} basic blocks. ${edges.map(({ from, to, kind, back }) => `${from.block.label} to ${to.block.label}${kind === 'jump' ? '' : ` when ${kind}`}${back ? ' (back edge)' : ''}`).join('; ')}.`}</title>
      <defs>
        {['true', 'false', 'jump', 'back'].map((kind) => (
          <marker key={kind} id={`${id}-${kind}`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 8 4 0 8z" fill={kind === 'back' ? 'var(--chart-violet)' : stroke[kind]} />
          </marker>
        ))}
      </defs>
      {edges.map(({ from, to, kind, back, side, lane }, index) => {
        const color = back ? 'var(--chart-violet)' : stroke[kind];
        const dash = kind === 'false' ? '6 4' : back ? '2 3' : undefined;
        const tag = kind === 'true' ? 'T' : kind === 'false' ? 'F' : '';
        if (!side) {
          const x = kind === 'false' ? BOX_LEFT + BOX_WIDTH * 0.65 : BOX_LEFT + BOX_WIDTH * 0.35;
          return (
            <g key={index}>
              <line x1={x} y1={from.y + from.height} x2={x} y2={to.y - 2} stroke={color} strokeWidth="2" strokeDasharray={dash} markerEnd={`url(#${id}-${kind})`} />
              {tag && <text x={x + 6} y={from.y + from.height + 18}>{tag}</text>}
            </g>
          );
        }
        const marker = `${id}-${back ? 'back' : kind}`;
        if (side === 'left') {
          const x = BOX_LEFT - 18 * lane;
          const y1 = from.y + from.height / 2;
          const y2 = to.y + 12;
          return (
            <g key={index}>
              <path d={`M${BOX_LEFT} ${y1} H${x} V${y2} H${BOX_LEFT - 2}`} fill="none" stroke={color} strokeWidth="2" strokeDasharray={dash} markerEnd={`url(#${marker})`} />
              <text x={x - 4} y={(y1 + y2) / 2} textAnchor="end">{tag || (back ? 'back' : '')}</text>
            </g>
          );
        }
        const x = BOX_LEFT + BOX_WIDTH + 18 * lane;
        const y1 = from.y + from.height - 10;
        const y2 = to.y + 12;
        return (
          <g key={index}>
            <path d={`M${BOX_LEFT + BOX_WIDTH} ${y1} H${x} V${y2} H${BOX_LEFT + BOX_WIDTH + 2}`} fill="none" stroke={color} strokeWidth="2" strokeDasharray={dash} markerEnd={`url(#${marker})`} />
            {(tag || back) && <text x={x + 4} y={y1 + 14}>{tag || 'back'}</text>}
          </g>
        );
      })}
      {layout.map(({ block, y: top, height: boxHeight, shown, hidden }) => (
        <g key={block.label}>
          <rect x={BOX_LEFT} y={top} width={BOX_WIDTH} height={boxHeight} rx="5" fill="var(--surface)" stroke="var(--line-strong)" />
          <text x={BOX_LEFT + 8} y={top + 16} style={{ fontWeight: 700 }}>{`${block.label}: ${block.role}`}</text>
          {shown.map((line, index) => (
            <text key={index} x={BOX_LEFT + 12} y={top + 34 + index * 16} style={{ fontSize: 12 }}
              className={line.includes('phi(') ? undefined : 'compiler-muted-text'}>{line.length > 34 ? `${line.slice(0, 33)}…` : line}</text>
          ))}
          {hidden > 0 && <text x={BOX_LEFT + 12} y={top + 34 + shown.length * 16} className="compiler-muted-text" style={{ fontSize: 11 }}>{`+ ${hidden} more`}</text>}
        </g>
      ))}
    </svg>
  );
  return (
    <>
      {wide ? (
        <div className="compiler-graph-window" role="region" aria-label="Scrollable control-flow diagram" tabIndex={0}>
          {drawing}
        </div>
      ) : drawing}
      <Disclosure summary="Inspect control-flow edges">
        <Table caption="Control-flow edges" columns={['From', 'To', 'Condition', 'Loop back edge']}
          rows={edges.length ? edges.map(({ from, to, kind, back }) => [from.block.label, to.block.label,
            kind === 'jump' ? 'Unconditional' : kind, back ? 'Yes' : 'No']) : [['—', '—', 'No edges', '—']]} />
      </Disclosure>
    </>
  );
}

function niceTicks(maximum) {
  const top = Math.max(4, Math.ceil(maximum / 4) * 4);
  return [0, top / 4, top / 2, (3 * top) / 4, top];
}

function ComparisonChart({ staticBefore, staticAfter, dynamicBefore, dynamicAfter }) {
  const yTicks = niceTicks(Math.max(staticBefore, staticAfter, dynamicBefore ?? 0, dynamicAfter ?? 0));
  const groups = [['Static IR ops', staticBefore, staticAfter], ['Dynamic ops, input 10', dynamicBefore, dynamicAfter]];
  return (
    <>
      <Axes responsive label={`Bar chart. Static IR instructions change from ${staticBefore} to ${staticAfter}. Dynamic instructions for input 10 change from ${dynamicBefore ?? 'not available'} to ${dynamicAfter ?? 'not available'}.`}
        xLabel="Measure" yLabel="Instructions" xTicks={[]} yTicks={yTicks} xDomain={[0, 2]} yDomain={[0, yTicks[4]]}>
        {(x, y) => groups.map(([name, before, after], group) => (
          <g key={name}>
            {[[before, 'var(--chart-primary)', undefined, 'before'], [after, 'var(--chart-secondary)', '6 3', 'after']].map(([value, color, dash, label], bar) => value !== null && value !== undefined && (
              <g key={label}>
                <rect x={x(group + 0.2 + bar * 0.32)} width={x(0.28) - x(0)} y={y(value)} height={y(0) - y(value)} fill={color} fillOpacity={bar ? 0.35 : 0.85} stroke={color} strokeWidth="2" strokeDasharray={dash} />
                <text x={x(group + 0.34 + bar * 0.32)} y={y(value) - 5} textAnchor="middle" style={{ fill: 'var(--text)', fontSize: 12 }}>{value}</text>
              </g>
            ))}
            <text x={x(group + 0.5)} y={248} textAnchor="middle" style={{ fill: 'var(--muted)', fontSize: 12 }}>{name}</text>
          </g>
        ))}
      </Axes>
      <Legend items={[['Before passes (solid)', 'var(--chart-primary)'], ['After passes (dashed)', 'var(--chart-secondary)']]} />
    </>
  );
}

const defaultPasses = { fold: true, propagate: true, copies: false, cse: false, licm: false, dce: true };

export default function IrOptimizationLab({ initialPreset = 'const-fold', initialView = 'optimised', initialPasses = defaultPasses }) {
  const program = useProgram(initialPreset);
  const [view, setView] = useState(initialView);
  const [enabled, setEnabled] = useState(initialPasses);
  const [functionName, setFunctionName] = useState('main');
  const built = useMemo(() => buildIR(program.source, program.inputs, enabled), [program.source, program.inputs, enabled]);
  if (!built.module) {
    return (
      <div className="compiler-lab">
        <SourceEditor presetIds={['const-fold', 'abs-branch', 'sum-loop', 'licm-loop', 'common-subexpression', 'short-circuit', 'trap-divide', 'factorial']} program={program} />
        <Diagnostics errors={built.front.errors} />
        <p>Fix the front-end errors to lower the program to IR.</p>
      </div>
    );
  }
  const stage = view === 'lowered' ? built.module : view === 'ssa' ? built.ssa : built.optimised;
  const names = stage.functions.map(({ name }) => name);
  const selected = names.includes(functionName) ? functionName : 'main';
  const fn = stage.functions.find(({ name }) => name === selected);
  const inputs = Object.fromEntries(program.inputs.map((name) => [name, 10]));
  const before = runModule(built.ssa, { inputs });
  const after = runModule(built.optimised, { inputs });
  const incomplete = [before.error, after.error].some(isBudgetStop);
  const match = before.output.join() === after.output.join() && before.result === after.result && before.error === after.error;
  const { before: countBefore, after: countAfter } = built.counts;
  const placed = built.construction.flatMap(({ name, placed: phis }) => phis.map((phi) => ({ fn: name, ...phi })));
  const dominatorInfo = built.info.find(({ name }) => name === selected);
  const beforeFn = built.ssa.functions.find(({ name }) => name === selected);
  const afterFn = built.optimised.functions.find(({ name }) => name === selected);
  return (
    <div className="compiler-lab">
      <SourceEditor presetIds={['const-fold', 'abs-branch', 'sum-loop', 'licm-loop', 'common-subexpression', 'short-circuit', 'trap-divide', 'factorial']} program={program} />
      <div className="compiler-controls">
        <Picker label="IR view" value={view} onChange={setView}
          choices={[['lowered', 'Three-address code before SSA'], ['ssa', 'SSA before passes'], ['optimised', 'SSA after passes'], ['llvm', 'LLVM-style text after passes']]} />
        {names.length > 1 && <Picker label="Function" value={selected} onChange={setFunctionName} choices={names.map((name) => [name, name])} />}
      </div>
      <fieldset className="compiler-toggles">
        <legend>Optimisation passes (up to six rounds)</legend>
        {passes.map((pass) => (
          <Toggle key={pass.id} label={pass.name} checked={Boolean(enabled[pass.id])}
            onChange={(checked) => setEnabled((current) => ({ ...current, [pass.id]: checked }))} />
        ))}
      </fieldset>
      {view === 'llvm'
        ? <Pre label="LLVM-style IR after the selected passes" text={toLlvm(built.optimised)} />
        : <ControlFlowGraph fn={fn} title={`Control-flow graph of ${selected}`} />}
      <ComparisonChart staticBefore={countBefore.instructions} staticAfter={countAfter.instructions}
        dynamicBefore={before.error ? null : before.executed} dynamicAfter={after.error ? null : after.executed} />
      <Metrics items={[
        ['Static IR ops (before → after)', `${countBefore.instructions} → ${countAfter.instructions}`],
        ['Eliminated ops', countBefore.instructions - countAfter.instructions],
        ['Dynamic ops, input 10', incomplete ? 'Incomplete' : before.error || after.error ? 'Trap' : `${before.executed} → ${after.executed}`],
        ['SSA φ-nodes (before → after)', `${countBefore.phis} → ${countAfter.phis}`],
      ]} />
      <p aria-live="polite">
        <span className="compiler-badge" data-tone={incomplete ? undefined : match ? 'ok' : 'error'}>{incomplete ? 'Comparison incomplete' : match ? 'Same behaviour' : 'Mismatch'}</span>{' '}
        With every input set to 10, the program {before.error ? `traps (${before.error})` : `prints ${before.output.join(', ') || 'nothing'} and returns ${before.result}`} before the passes
        {match ? ' and after them.' : `, but ${after.error ? `traps (${after.error})` : `returns ${after.result}`} after them.`}
      </p>
      <Disclosure summary="Inspect IR listings, pass log and dominance">
        <div className="compiler-panels">
          <section><h3>SSA before passes</h3><Pre label={`Before passes, ${selected}`} text={formatFunction(beforeFn)} /></section>
          <section><h3>SSA after passes</h3><Pre label={`After passes, ${selected}`} text={formatFunction(afterFn)} /></section>
        </div>
        <Table caption="Pass log" columns={['Pass', 'Function', 'Block', 'Change']}
          rows={built.log.length ? built.log.map(({ pass, fn: owner, block, text }) => [passes.find(({ id }) => id === pass)?.name ?? pass, owner, block, text]) : [['—', '—', '—', 'No pass changed the program.']]} />
        <Table caption="Phi nodes placed during SSA construction" columns={['Function', 'Variable', 'Block']}
          rows={placed.length ? placed.map(({ fn: owner, name, block }) => [owner, name, block]) : [['—', '—', 'No phi nodes were needed.']]} />
        {dominatorInfo && <Table caption={`Immediate dominators and dominance frontiers in optimised ${selected}`} columns={['Block', 'Immediate dominator', 'Dominance frontier']}
          rows={dominatorInfo.order.map((label) => [label, label === dominatorInfo.entry ? '— (entry)' : dominatorInfo.idom.get(label), [...dominatorInfo.frontier.get(label)].join(', ') || '—'])} />}
      </Disclosure>
    </div>
  );
}
