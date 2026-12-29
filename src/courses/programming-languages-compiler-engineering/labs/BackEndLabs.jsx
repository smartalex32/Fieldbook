import React, { useMemo, useState } from 'react';
import { interpret } from '../calx/interpret.js';
import { allPasses, buildIR, frontEnd, machineFor } from '../calx/pipeline.js';
import { runMachine } from '../calx/regalloc.js';
import { isBudgetStop } from '../calx/semantics.js';
import { toLlvm, transpileToJs } from '../calx/targets.js';
import { compileWasm, toWat } from '../calx/wasm.js';
import { c, Label, Mark, Span, tone } from '../figures/parts.jsx';
import { column, sourceText, titled } from './drawings.jsx';
import { Badge, ChipToggle, CompilerLab, Diagnostics, Disclosure, Listing, Segmented, Select, Slider, SourceEditor, Table, useProgram } from './LabParts.jsx';

const stopped = (program, front, editor) => <CompilerLab inset={0.04} title="No code yet" status="front end stopped" tone="rose" label="Source text with the line of the first error marked." picture={column([sourceText(program.source, { errors: front.errors })])}
  legend={[['Line with an error', tone.bad, 'band']]} metrics={[['Errors', front.errors.length]]} caption="Correct the errors, and the program can be translated.">{editor}<Diagnostics errors={front.errors} /></CompilerLab>;

/** One bar per value, from its first to its last instruction, with the place it was given. */
const lifetimes = ({ intervals, assignment, spilled, listing }) => w => {
  const left = 42;
  const x = position => left + position * (w - left - 12) / Math.max(1, listing.length);
  const bottom = 6 + intervals.length * 28;
  const every = Math.max(1, Math.ceil(listing.length / (w / 45)));
  return { h: bottom + 40, el: <>
    {Array.from({ length: Math.floor(listing.length / every) + 1 }, (_, k) => k * every).map(k => <g key={k}><line x1={x(k)} x2={x(k)} y1="2" y2={bottom} stroke={c.grid} strokeWidth="1.2" /><Label x={x(k)} y={bottom + 17} size={13} weight={500} mono tone={c.muted}>{k}</Label></g>)}
    <Mark x={(left + w) / 2} y={bottom + 35}>instruction</Mark>
    {intervals.map(({ name, start, end }, k) => {
      const away = spilled.has(name);
      const width = Math.max(6, x(end) - x(start));
      const text = assignment.get(name) ?? 'memory';
      const room = width > text.length * 8 + 6;
      const after = x(start) + width + text.length * 8 + 8 < w;
      return <g key={name}><Label x={left - 8} y={24 + k * 28} anchor="end" size={13} mono>{name}</Label>
        <Span x={x(start)} y={8 + k * 28} w={width} h={22} color={away ? tone.hold : tone.a} strong={!away}>{room ? text : ''}</Span>
        {!room && <Mark x={after ? x(start) + width + 6 : x(start) - 6} y={24 + k * 28} anchor={after ? 'start' : 'end'}>{text}</Mark>}</g>;
    })}
  </> };
};

export function RegisterLab({ initialPreset = 'licm-loop', initialRegisters = 3, initialOptimised = true }) {
  const program = useProgram(initialPreset);
  const [registers, setRegisters] = useState(initialRegisters);
  const [optimised, setOptimised] = useState(initialOptimised);
  const [chosen, setChosen] = useState('main');
  const built = useMemo(() => machineFor(program.source, program.inputs, optimised ? allPasses : null, registers), [program.source, program.inputs, optimised, registers]);
  const editor = <SourceEditor presetIds={['sum-loop', 'licm-loop', 'common-subexpression', 'gcd', 'factorial']} program={program} />;
  if (!built.functions) return stopped(program, built.front, editor);
  const names = built.functions.map(({ name }) => name);
  const selected = names.includes(chosen) ? chosen : 'main';
  const fn = built.functions.find(({ name }) => name === selected);
  const { allocation, stats } = fn;
  const { intervals, assignment, spilled } = allocation;
  const inputs = Object.fromEntries(program.inputs.map(name => [name, 5]));
  const [run, reference] = [runMachine(built.functions, { inputs }), interpret(built.front.program, { inputs })];
  const agrees = reference.output.join() === run.output.join() && reference.error === run.error && reference.result === run.result;
  const incomplete = [run.error, reference.error].some(isBudgetStop);
  return <CompilerLab inset={0.04} title="Who gets a register, and when" status={spilled.size ? `${spilled.size} in memory` : 'all in registers'}
    label={`Lifetimes of ${intervals.length} value${intervals.length === 1 ? '' : 's'}. ${intervals.map(({ name, start, end }) => `${name} from ${start} to ${end} in ${assignment.get(name) ?? 'memory'}`).join('; ')}.`}
    picture={column([intervals.length ? lifetimes(allocation) : titled('No value needs a place', () => ({ h: 4, el: null }))])}
    legend={[['In a register, named on the bar', tone.a], ['Kept in memory', tone.hold]]}
    said={spilled.size ? `${[...spilled.keys()].join(', ').replace(/, ([^,]*)$/, ' and $1')} ${spilled.size > 1 ? 'have' : 'has'} no register, so the code gets ${stats.loads} load${stats.loads === 1 ? '' : 's'} and ${stats.stores} store${stats.stores === 1 ? '' : 's'}.` : 'Every value has a register, so no trips to memory are needed.'}
    metrics={[['Most values alive at once', allocation.maxPressure], ['Kept in memory', stats.spilled], ['Loads + stores', `${stats.loads} + ${stats.stores}`], ['Machine instructions', stats.instructions]]}
    details={<Disclosure summary="Open what is needed where, and the decisions">
      <Table caption="Values needed at each block" columns={['Block', 'On entry', 'At the end']} rows={[...allocation.liveIn.keys()].map(label => [label, [...allocation.liveIn.get(label)].join(', ') || '—', [...allocation.liveOut.get(label)].join(', ') || '—'])} />
      <Table caption="Decisions in order of first use" columns={['#', 'Decision']} rows={allocation.events.map((event, k) => [k + 1, event])} />
    </Disclosure>}
    caption="Registers s0 and s1 are kept free for values on their way to or from memory. Each call has its own registers in this model.">
    <Slider name="Registers" min={1} max={8} value={registers} onChange={setRegisters} format={value => `${value} register${value > 1 ? 's' : ''}`} />
    <Listing label="Machine code. Trips to memory are marked" text={fn.code.map(({ text, op }) => op === 'label' ? text : `  ${text}`).join('\n')} mark={line => /^\s+(load|store)\b/.test(line) ? 'memory' : /^\w+:/.test(line) ? 'control' : undefined} />
    <ChipToggle label="Improve the code first" checked={optimised} onChange={setOptimised} />
    {editor}
    {names.length > 1 && <Select name="Function" value={selected} onChange={setChosen} options={names.map(name => [name, name])} />}
    <p aria-live="polite"><Badge tone={incomplete ? undefined : agrees ? 'ok' : 'error'}>{incomplete ? 'Comparison incomplete' : agrees ? 'Matches interpreter' : 'Differs'}</Badge> With every input set to 5 the machine code {run.error ? `traps (${run.error})` : `returns ${run.result}`} after {run.executed} instructions.</p>
  </CompilerLab>;
}

const targets = {
  wat: ['WebAssembly', 'Block, loop, branch or end', 'Checked or wrapping operation', line => /^\s*(block|loop|end|br|br_if|if|else|return)\b/.test(line) ? 'control' : /i32\.(add|sub|mul|div_s|rem_s)/.test(line) ? 'rule' : undefined,
    'WebAssembly keeps loops and branches as nested blocks. “br 0” jumps to the innermost block around it and “br_if 1” to the next one out. Division by zero traps, as in Calx.'],
  js: ['JavaScript', 'Loop, branch or return', 'Keeps the 32-bit rule', line => /\| 0|Math\.imul|\$div|\$rem/.test(line) ? 'rule' : /^\s*(while|if|\} else|return)\b/.test(line) ? 'control' : undefined,
    'JavaScript numbers have fractions and do not wrap at 32 bits, so the translator adds “| 0”. It also gives shadowed variables different names.'],
  llvm: ['LLVM', 'Block name, branch or return', 'phi', line => /^\s*(br|ret)\b/.test(line) || /^\w+:$/.test(line) ? 'control' : /\bphi\b/.test(line) ? 'rule' : undefined,
    'LLVM text names every block and every value once. A bool is an i1, a single bit.'],
};
export function TargetsLab({ initialPreset = 'abs-branch', initialTarget = 'wat' }) {
  const program = useProgram(initialPreset);
  const [target, setTarget] = useState(initialTarget);
  const { front, text } = useMemo(() => {
    const checked = frontEnd(program.source, program.inputs);
    if (!checked.ok) return { front: checked };
    return { front: checked, text: target === 'wat' ? toWat(compileWasm(checked.program)) : target === 'js' ? transpileToJs(checked.program) : toLlvm(buildIR(program.source, program.inputs, {}).ssa) };
  }, [program.source, program.inputs, target]);
  const editor = <SourceEditor presetIds={['abs-branch', 'sum-loop', 'factorial', 'short-circuit', 'shadowing', 'trap-divide']} program={program} />;
  if (!text) return stopped(program, front, editor);
  const [name, control, rule, mark, caption] = targets[target];
  const lines = text.trimEnd().split('\n');
  return <CompilerLab title={`One program as ${name}`} status={`${lines.length} lines`} view={<Listing label="Generated target code" text={text.trimEnd()} mark={mark} />}
    legend={[[control, tone.b], [rule, tone.good]]} metrics={[['Calx lines', program.source.trimEnd().split('\n').length], [`${name} lines`, lines.length], ['Marked lines', lines.filter(mark).length]]} caption={caption}>
    <Segmented label="Target" value={target} options={Object.entries(targets).map(([id, [title]]) => [id, title])} onChange={setTarget} />
    {editor}
    <Diagnostics errors={front.errors} />
  </CompilerLab>;
}
