import React, { useMemo, useState } from 'react';
import { formatFunction, formatInstruction, runModule } from '../calx/ir.js';
import { passes } from '../calx/optimise.js';
import { buildIR, lowered } from '../calx/pipeline.js';
import { isBudgetStop } from '../calx/semantics.js';
import { toLlvm } from '../calx/targets.js';
import { tone } from '../figures/parts.jsx';
import { chips, column, describeFlow, flowGraph, sourceText, titled } from './drawings.jsx';
import { Badge, ChipToggle, CompilerLab, Diagnostics, Disclosure, Listing, Segmented, Select, SourceEditor, Table, useProgram, useSteps } from './LabParts.jsx';
import { changedLines, livenessSteps, routes } from './models.js';
import { presets } from '../calx/presets.js';

const presetIds = ['const-fold', 'abs-branch', 'sum-loop', 'licm-loop', 'common-subexpression', 'short-circuit', 'trap-divide', 'factorial'];
const views = [['lowered', 'Three-address code'], ['ssa', 'SSA'], ['optimised', 'After passes'], ['llvm', 'LLVM text']];
const flowLegend = [['Jump', tone.rest, 'line'], ['When true', tone.good, 'line'], ['When false', tone.b, 'dashed'], ['Back edge', tone.hold, 'line']];
const defaultPasses = { fold: true, propagate: true, copies: false, cse: false, licm: false, dce: true };
const llvmKind = line => /^\s*(br|ret)\b/.test(line) || /^\w+:$/.test(line) ? 'control' : /\bphi\b/.test(line) ? 'rule' : undefined;

export default function IrOptimizationLab({ initialPreset = 'const-fold', initialView = 'optimised', initialPasses = defaultPasses }) {
  const program = useProgram(initialPreset);
  const [view, setView] = useState(initialView);
  const [enabled, setEnabled] = useState(initialPasses);
  const [chosen, setChosen] = useState('main');
  const built = useMemo(() => buildIR(program.source, program.inputs, enabled), [program.source, program.inputs, enabled]);
  const editor = <SourceEditor presetIds={presetIds} program={program} />;
  if (!built.module) return <CompilerLab inset={0.04} title="No intermediate code yet" status="front end stopped" tone="rose" label="Source text with the line of the first error marked." picture={column([sourceText(program.source, { errors: built.front.errors })])}
    legend={[['Line with an error', tone.bad, 'band']]} metrics={[['Errors', built.front.errors.length]]} caption="Correct the errors, and the program can be translated.">{editor}<Diagnostics errors={built.front.errors} /></CompilerLab>;
  const stage = { lowered: built.module, ssa: built.ssa }[view] ?? built.optimised;
  const names = stage.functions.map(({ name }) => name);
  const selected = names.includes(chosen) ? chosen : 'main';
  const pick = module => module.functions.find(({ name }) => name === selected);
  const fn = pick(stage);
  const fresh = view === 'optimised' ? changedLines(pick(built.ssa), fn) : null;
  const mark = (line, block) => fresh?.[block.label].includes(line) ? tone.good : /\bphi\(/.test(line) ? tone.b : undefined;
  const plainPhi = fn.blocks.some(block => block.instrs.map(formatInstruction).some(line => mark(line, block) === tone.b));
  const { edges } = routes(fn);
  const lines = fn.blocks.reduce((sum, { instrs }) => sum + instrs.length + 1, 0);
  const inputs = Object.fromEntries(program.inputs.map(name => [name, 10]));
  const [before, after] = [runModule(built.ssa, { inputs }), runModule(built.optimised, { inputs })];
  const incomplete = [before.error, after.error].some(isBudgetStop);
  const match = before.output.join() === after.output.join() && before.result === after.result && before.error === after.error;
  const { before: was, after: now } = built.counts;
  const optimising = view === 'optimised' || view === 'llvm';
  const placed = built.construction.flatMap(({ name, placed: phis }) => phis.map(phi => [name, phi.name, phi.block]));
  const info = built.info.find(({ name }) => name === selected);
  const how = ({ error, output, result }) => error ? `traps (${error})` : `prints ${output.join(', ') || 'nothing'} and returns ${result}`;
  return <CompilerLab inset={0.04} title={{ lowered: 'Three-address code', ssa: 'Static single assignment', optimised: 'After the chosen passes', llvm: 'LLVM text after the chosen passes' }[view]} status={`${lines} line${lines > 1 ? 's' : ''} in ${fn.blocks.length} block${fn.blocks.length > 1 ? 's' : ''}`}
    label={describeFlow(fn, `Control-flow graph of ${selected}`)} picture={column([flowGraph(fn, { mark })])}
    view={view === 'llvm' ? <Listing label="LLVM text after the chosen passes" text={toLlvm(built.optimised)} mark={llvmKind} /> : undefined}
    legend={view === 'llvm' ? [['Block name, branch or return', tone.b], ['phi', tone.good]] : [...(fn.blocks.length > 1 ? flowLegend : []), ...(plainPhi ? [['Phi: picks by the block before', tone.b, 'band']] : []), ...(fresh && Object.values(fresh).some(lines => lines.length) ? [['New or changed line', tone.good, 'band']] : [])]}
    metrics={optimising ? [['Instructions written', `${was.instructions} → ${now.instructions}`], ['Instructions run, input 10', incomplete ? 'incomplete' : before.error || after.error ? 'trap' : `${before.executed} → ${after.executed}`]] : [['Instructions written', view === 'ssa' ? was.instructions : built.module.functions.reduce((sum, { blocks }) => sum + blocks.reduce((n, { instrs }) => n + instrs.length + 1, 0), 0)], ...(view === 'ssa' ? [['Phis', was.phis]] : [])]}
    details={<Disclosure summary="Open the listings, the changes and the edges">
      <Table caption="Control-flow edges" columns={['From', 'To', 'When', 'Back edge']} rows={edges.length ? edges.map(({ start, end, kind, back }) => [start, end, kind === 'jump' ? 'always' : kind, back ? 'yes' : 'no']) : [['—', '—', 'no edges', '—']]} />
      <Listing label={`Before passes, ${selected}`} text={formatFunction(pick(built.ssa))} />
      <Listing label={`After passes, ${selected}`} text={formatFunction(pick(built.optimised))} />
      <Table caption="Changes made by the passes" columns={['Pass', 'Function', 'Block', 'Change']} rows={built.log.length ? built.log.map(({ pass, fn: owner, block, text }) => [passes.find(({ id }) => id === pass)?.name ?? pass, owner, block, text]) : [['—', '—', '—', 'No pass changed the program.']]} />
      <Table caption="Phis put in for SSA" columns={['Function', 'Variable', 'Block']} rows={placed.length ? placed : [['—', '—', 'None were needed.']]} />
      {info && <Table caption="Closest dominator and dominance frontier after the passes" columns={['Block', 'Closest dominator', 'Dominance frontier']} rows={info.order.map(name => [name, name === info.entry ? '— (entry)' : info.idom.get(name), [...info.frontier.get(name)].join(', ') || '—'])} />}
    </Disclosure>}
    caption={optimising ? 'Both versions are run with every input set to 10 to compare what they do. Phis are not counted as instructions.' : view === 'ssa' ? 'Every name is written in one place only. Phis are not counted as instructions.' : 'Every line does one operation. A block has no jumps except at its end.'}>
    <Segmented label="Show" value={view} options={views} onChange={setView} />
    {optimising && <fieldset className="compiler-passes"><legend>Passes, repeated until nothing changes</legend>
      {passes.map(({ id, name }) => <ChipToggle key={id} label={name} checked={Boolean(enabled[id])} onChange={checked => setEnabled(current => ({ ...current, [id]: checked }))} />)}
    </fieldset>}
    {editor}
    {names.length > 1 && view !== 'llvm' && <Select name="Function" value={selected} onChange={setChosen} options={names.map(name => [name, name])} />}
    {optimising && <p aria-live="polite"><Badge tone={incomplete ? undefined : match ? 'ok' : 'error'}>{incomplete ? 'Comparison incomplete' : match ? 'Same behaviour' : 'Mismatch'}</Badge> Before the passes the program {how(before)}. {match ? 'Afterwards it does the same.' : `Afterwards it ${how(after)}.`}</p>}
  </CompilerLab>;
}

const livePrograms = { 'sum-loop': 'Sum loop', 'abs-branch': 'Absolute value branch', 'licm-loop': 'Loop with a multiply' };
export function LivenessLab({ initialPreset = 'sum-loop', initialStep = 0 }) {
  const [preset, setPreset] = useState(initialPreset);
  const { at, setIndex } = useSteps(initialStep);
  const fn = useMemo(() => lowered(presets[preset].source, presets[preset].inputs).module.functions[0], [preset]);
  const all = useMemo(() => livenessSteps(fn), [fn]);
  const list = names => names.length ? names.join(', ') : 'nothing';
  const last = all.length - 1;
  const steps = all.map(({ pass, block, changed, added, sets }, k) => ({ message: !block ? 'Nothing is known yet. The work starts at the last block, because needs travel backwards.'
    : `Pass ${pass}, ${block}: ${list(sets[block].in)} ${sets[block].in.length > 1 ? 'are' : 'is'} needed on entry. ${changed ? added.length ? `New: ${added.join(', ')}.` : 'The needs at its end grew.' : 'Nothing new.'}${k === last ? ' A whole pass changed nothing, so the work is done.' : ''}` }));
  const index = at(steps);
  const { pass, block: current, added, sets } = all[index];
  const row = (names, block, words, here) => titled(words, chips(names.map(v => ({ v, tone: here && block === current && added.includes(v) ? tone.good : tone.a, strong: here && block === current && added.includes(v) })), { empty: 'nothing', rows: 3 }));
  return <CompilerLab inset={0.04} title="Which values are still needed?" status={pass ? `pass ${pass} of ${all[last].pass}` : 'before pass 1'}
    label={`${describeFlow(fn, 'Control-flow graph')} Needed on entry: ${fn.blocks.map(({ label }) => `${label} ${list(sets[label].in)}`).join('; ')}.`}
    picture={column([flowGraph(fn, { current, above: ({ label }) => row(sets[label].in, label, 'needed on entry', true), below: ({ label }) => row(sets[label].out, label, 'needed at the end', false) })])}
    steps={steps} index={index} onStep={setIndex}
    legend={[['Needed value', tone.a], ['New on this visit', tone.good], ...flowLegend]}
    metrics={[['Block visits', `${index} of ${last}`], ['Passes', all[last].pass]]}
    caption="What a block needs at its end is everything that the blocks after it need on entry.">
    <Segmented label="Program" value={preset} options={Object.entries(livePrograms)} onChange={value => { setPreset(value); setIndex(0); }} />
  </CompilerLab>;
}
