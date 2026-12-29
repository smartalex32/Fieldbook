import React, { useMemo, useState } from 'react';
import { disassemble, formatBytecode, runBytecode } from '../calx/bytecode.js';
import { compileFrontEnd } from '../calx/frontend.js';
import { interpret } from '../calx/interpret.js';
import { children } from '../calx/parser.js';
import { allPasses, bytecodeFor } from '../calx/pipeline.js';
import { isBudgetStop } from '../calx/semantics.js';
import { c, Curve, FigurePlot, Label, nodeText, tone, treeData } from '../figures/parts.jsx';
import { beside, chips, column, note, pile, program as code, sourceText, titled, tree } from './drawings.jsx';
import { Badge, ChipToggle, CompilerLab, Diagnostics, Disclosure, Listing, Slider, SourceEditor, Table, useProgram, useSteps } from './LabParts.jsx';
import { tierTimes } from './models.js';

const inputsOf = (names, value) => Object.fromEntries(names.map(name => [name, value]));
const same = (a, b) => a.output.join() === b.output.join() && a.error === b.error && a.result === b.result;

export function EvaluateLab({ initialPreset = 'factorial', initialArgument = 4 }) {
  const { at, setIndex } = useSteps(0);
  const start = () => setIndex(0);
  const program = useProgram(initialPreset, start);
  const [argument, setArgument] = useState(initialArgument);
  const front = useMemo(() => compileFrontEnd(program.source, program.inputs), [program.source, program.inputs]);
  const run = useMemo(() => front.ok ? interpret(front.program, { inputs: inputsOf(program.inputs, argument), traceLimit: 200 }) : null, [front, program.inputs, argument]);
  const trace = run?.trace ?? [];
  const steps = trace.map(({ label, value, line, depth }, k) => ({ message: `Line ${line}, call depth ${depth}: ${label} gives ${value}.${k === trace.length - 1 && run.error ? ` Then the program stops: ${run.error}` : ''}` }));
  const index = Math.max(0, at(steps));
  const step = trace[index];
  const token = step && front.tokens.find(({ line, col }) => line === step.line && col === step.col);
  const values = new Map(step?.values ?? []);
  const skipped = new Set();
  const visit = (node, inside) => { if (inside && !values.has(node)) skipped.add(node); for (const [, child] of children(node)) visit(child, inside || values.has(node)); };
  if (step) visit(step.root, false);
  const style = node => ({
    ...(values.has(node) ? { ...(['Int', 'Bool'].includes(node.kind) ? {} : { v: `${nodeText(node)} → ${values.get(node)}` }), tone: tone.good } : {}),
    ...(skipped.has(node) ? { tone: tone.rest, dash: true } : {}), ...(node === step?.node ? { strong: true, tone: tone.hold, now: true } : {}),
  });
  const slots = (owner, index_) => front.checked.symbols.find(symbol => symbol.owner === owner && symbol.slot === index_)?.name ?? `slot ${index_}`;
  const frames = (step?.frames ?? []).map(({ owner, values: held, written }, k, all) => ({ v: `${owner ?? 'main'}: ${written.map(slot => `${slots(owner, slot)} = ${held[slot]}`).join(', ') || 'nothing yet'}`, tone: tone.b, strong: k === all.length - 1 }));
  const picture = column([
    sourceText(program.source, { span: token ? [token.start, token.end] : null, errors: front.errors }),
    ...(step ? [beside(titled('expression being worked out', tree(treeData(step.root, style))), titled('calls, the newest on top', pile(frames)), 0.58, 480)] : [note(front.ok ? 'No expression was worked out.' : 'The program does not run yet.')]),
  ]);
  return <CompilerLab title="Walking the tree" status={step ? `call depth ${step.depth}` : 'not running'} label={step ? `${step.label} gives ${step.value}. ${skipped.size ? `${skipped.size} ${skipped.size === 1 ? 'part is' : 'parts are'} skipped. ` : ''}Calls: ${frames.map(({ v }) => v).join('; ')}.` : 'The source text.'}
    picture={picture} steps={steps} index={index} onStep={setIndex}
    legend={[['Value found', tone.good], ['Found just now', tone.hold], ['Skipped', tone.rest, 'dashed'], ['A call and its names', tone.b]]}
    metrics={run && [['Evaluation steps', run.steps], ['Deepest call', run.maxDepth], ['Printed', run.output.join(', ') || 'nothing'], ['Result', run.error ? 'trap' : run.result]]}
    caption="A step ends when one part of an expression has its value. The parts below it are always finished first.">
    {program.inputs.length > 0 && <Slider name={`Input ${program.inputs.join(', ')}`} min={-5} max={8} value={argument} onChange={value => { setArgument(value); start(); }} format={value => String(value).replace('-', '−')} />}
    <SourceEditor presetIds={['factorial', 'abs-branch', 'short-circuit', 'trap-divide', 'sum-loop']} program={program} />
    <Diagnostics errors={front.errors} ok="Checked. The interpreter can walk the tree." />
    {run?.error && <p className="compiler-diagnostics"><Badge tone="error">{isBudgetStop(run.error) ? 'Limit' : 'Trap'}</Badge> {run.error}</p>}
    {run?.traceTruncated && <p>The steps cover the first 200 values. The result above is for the whole run.</p>}
  </CompilerLab>;
}

export function BytecodeVmLab({ initialPreset = 'sum-loop', initialOptimised = false, initialArgument = 5 }) {
  const { at, setIndex } = useSteps(0);
  const start = () => setIndex(0);
  const program = useProgram(initialPreset, start);
  const [argument, setArgument] = useState(initialArgument);
  const [optimised, setOptimised] = useState(initialOptimised);
  const built = useMemo(() => bytecodeFor(program.source, program.inputs, optimised ? allPasses : null), [program.source, program.inputs, optimised]);
  const [run, reference] = useMemo(() => { const options = { inputs: inputsOf(program.inputs, argument) }; return built.compiled ? [runBytecode(built.compiled, options), interpret(built.front.program, options)] : [null, null]; }, [built, program.inputs, argument]);
  const trace = run?.trace ?? [];
  const steps = trace.map(({ step, fn, pc, text, stack }, k) => ({ message: `Instruction ${step} of the run, at ${pc} in ${fn}: ${text}. The stack now holds ${stack.length ? stack.join(', ') : 'nothing'}.${k === trace.length - 1 && run.error ? ` The run stops: ${run.error}` : ''}` }));
  const index = Math.max(0, at(steps));
  const step = trace[index];
  const fn = built.compiled && (built.compiled.functions.find(({ name }) => name === step?.fn) ?? built.compiled.functions[built.compiled.main]);
  const lines = fn?.code.map((instruction, address) => `${String(address).padStart(4, '0')} ${formatBytecode(instruction)}`) ?? [];
  const locals = Object.entries(step?.locals ?? {}).map(([name, value]) => step.unset.includes(name) ? { v: `${name}: not set`, tone: tone.rest, dash: true } : { v: `${name} = ${value}`, tone: tone.b });
  const picture = !run ? column([sourceText(program.source, { errors: built.front.errors })]) : column([beside(
    titled(`instructions of ${fn.name}`, code(lines, step?.fn === fn.name ? step.pc : -1, { size: 14 })),
    column([titled('stack, the top is used next', pile((step?.stack ?? []).map((v, k, all) => ({ v, strong: k === all.length - 1 })), { most: 6 })), titled(`names in ${step?.localsOwner ?? fn.name}`, chips(locals, { empty: 'none', rows: 3 }))]), 0.6, 440)]);
  const incomplete = run && [run.error, reference.error].some(isBudgetStop);
  return <CompilerLab inset={0.04} title="Stack machine" status={step ? step.text.split(' ')[0] : 'not running'} label={step ? `Instruction ${step.pc} of ${fn.name}, ${step.text}, has run. Stack: ${step.stack.join(', ') || 'empty'}. Names in ${step.localsOwner ?? fn.name}: ${locals.map(({ v }) => v).join(', ') || 'none'}.` : 'The source text.'}
    picture={picture} steps={steps} index={index} onStep={setIndex}
    legend={run && [['Value on the stack', tone.a], ['Named value', tone.b], ...(step?.unset.length ? [['Nothing stored yet', tone.rest, 'dashed']] : []), ['Instruction that just ran', tone.hold]]}
    metrics={run && [['Instructions run', run.steps], ['Return value', incomplete ? 'incomplete' : run.error ? 'trap' : run.result], ['Printed', run.output.join(', ') || 'nothing']]}
    details={run && <Disclosure summary="Open the full run and the listing">
      <Table caption={`The first ${trace.length} instructions run`} columns={['#', 'Function', 'At', 'Instruction', 'Stack after', 'Names']} rows={trace.map(({ step: number, fn: owner, pc, text, stack, locals: held, unset }) => [number, owner, pc, text, stack.join(' ') || '—', Object.entries(held).filter(([name]) => !unset.includes(name)).map(([name, value]) => `${name}=${value}`).join(' ') || '—'])} />
      <Listing label="Whole listing" text={disassemble(built.compiled)} />
    </Disclosure>}
    caption="Most instructions take their values from the top of the stack and put their result back there.">
    {program.inputs.length > 0 && <Slider name={`Input ${program.inputs.join(', ')}`} min={-5} max={8} value={argument} onChange={value => { setArgument(value); start(); }} format={value => String(value).replace('-', '−')} />}
    <ChipToggle label="Run optimised bytecode" checked={optimised} onChange={value => { setOptimised(value); start(); }} />
    <SourceEditor presetIds={['const-fold', 'abs-branch', 'sum-loop', 'licm-loop', 'factorial', 'gcd']} program={program} />
    {!run && <Diagnostics errors={built.front.errors} />}
    {run?.error && <p className="compiler-diagnostics"><Badge tone="error">{isBudgetStop(run.error) ? 'Limit' : 'Trap'}</Badge> {run.error}</p>}
    {run && <p><Badge tone={incomplete ? undefined : same(reference, run) ? 'ok' : 'error'}>{incomplete ? 'Comparison incomplete' : same(reference, run) ? 'Matches interpreter' : 'Differs'}</Badge> Walking the tree for the same input takes {reference.steps} evaluation steps.</p>}
  </CompilerLab>;
}

const ways = [['interpreted', 'Always interpret', tone.a, undefined, undefined], ['ahead', 'Compile first', tone.b, '7 4', 'dashed'], ['counted', 'Compile when busy', tone.good, '2 4', 'dotted']];
export function TiersLab({ initialCalls = 12, initialThreshold = 8 }) {
  const [calls, setCalls] = useState(initialCalls);
  const [threshold, setThreshold] = useState(initialThreshold);
  const times = tierTimes(40, threshold);
  const now = times[calls];
  const least = Math.min(...ways.map(([id]) => now[id]));
  const best = ways.filter(([id]) => now[id] === least).map(([, name]) => name);
  const compiled = calls >= threshold;
  return <CompilerLab inset={0.04} title="Time for all calls so far" status={`after ${calls} call${calls > 1 ? 's' : ''}`}
    label={`Total time against the number of calls for three ways to run a function. After ${calls} call${calls === 1 ? '' : 's'}: ${ways.map(([id, name]) => `${name.toLowerCase()} ${now[id]}`).join(', ')}.`}
    picture={w => ({ h: 282, el: <FigurePlot x={46} y={28} w={w - 62} h={200} xDomain={[0, 40]} yDomain={[0, 420]} xTicks={[0, 10, 20, 30, 40]} yTicks={[0, 100, 200, 300, 400]} xLabel="calls" yLabel="time, units">
      {(px, py) => <>
        <line x1={px(calls)} x2={px(calls)} y1={py(420)} y2={py(0)} stroke={tone.hold} strokeWidth="2" />
        {ways.map(([id, , color, dash]) => <Curve key={id} points={times.map((time, k) => [k, time[id]])} px={px} py={py} tone={color} dash={dash} width={3} />)}
        {ways.map(([id, , color]) => <circle key={id} cx={px(calls)} cy={py(now[id])} r="5" fill={c.plot} stroke={color} strokeWidth="3" />)}
        <Label x={px(calls) + (calls > 20 ? -8 : 8)} y={py(420) + 14} anchor={calls > 20 ? 'end' : 'start'} size={13}>{`${calls} ${calls === 1 ? 'call' : 'calls'}`}</Label>
      </>}
    </FigurePlot> })}
    legend={[...ways.map(([, name, color, , pattern]) => [name, color, pattern ?? 'line']), ['Calls so far', tone.hold, 'line']]}
    said={`${best.join(' and ')} ${best.length > 1 ? 'are' : 'is'} fastest so far, with ${least} units. ${compiled ? `The busy counter reached ${threshold}, so the function was compiled after call ${threshold}.` : `The busy counter has not reached ${threshold}, so nothing has been compiled while running.`}`}
    metrics={ways.map(([id, name]) => [name, `${now[id]} units`])}
    caption="Compiling costs time at once. It pays off only if enough calls follow.">
    <Slider name="Calls" min={1} max={40} value={calls} onChange={setCalls} format={value => `${value} ${value === 1 ? 'call' : 'calls'}`} />
    <Slider name="Calls before compiling" min={1} max={30} value={threshold} onChange={setThreshold} format={value => `after ${value}`} />
  </CompilerLab>;
}
