import React, { useId, useMemo, useState } from 'react';
import { Axes, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { disassemble, formatBytecode, runBytecode, vmLimits } from '../calx/bytecode.js';
import { interpret } from '../calx/interpret.js';
import { formatInstruction } from '../calx/ir.js';
import { allPasses, buildIR, bytecodeFor, frontEnd, machineFor } from '../calx/pipeline.js';
import { runMachine } from '../calx/regalloc.js';
import { isBudgetStop } from '../calx/semantics.js';
import { toLlvm, transpileToJs } from '../calx/targets.js';
import { compileWasm, toWat } from '../calx/wasm.js';
import { Diagnostics, Disclosure, Listing, Picker, Pre, SourceEditor, Stepper, Table, Toggle, useProgram } from './LabParts.jsx';

function ticks(maximum, count = 4) {
  const step = Math.max(1, Math.ceil(maximum / count));
  return Array.from({ length: count + 1 }, (_, index) => index * step);
}

function StackPlot({ trace, current }) {
  const depths = trace.map(({ stack }) => stack.length);
  const xMax = trace.length - 1;
  const yTicks = ticks(Math.max(2, ...depths), 4);
  const xTicks = [...new Set([0, 1, 2, 3, 4].map(tick => Math.round(xMax * tick / 4)))];
  const compact = [...new Set([0, Math.round(xMax / 2), xMax])];
  return (
    <Axes responsive label={`Operand stack depth after each of ${trace.length} traced steps. At step ${current + 1} the depth is ${depths[current] ?? 0}.`}
      xLabel="Traced step" yLabel="Stack depth (values)" xTicks={xTicks} compactXTicks={compact} yTicks={yTicks} xDomain={[0, xMax]} yDomain={[0, yTicks[4]]}>
      {(x, y) => (
        <>
          <path d={depths.map((depth, index) => `${index ? 'L' : 'M'}${x(index)} ${y(depth)}`).join(' ')} fill="none" stroke="var(--chart-blue)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          <line x1={x(current)} x2={x(current)} y1={y(yTicks[4])} y2={y(0)} stroke="var(--accent)" strokeWidth="2" strokeDasharray="4 3" />
        </>
      )}
    </Axes>
  );
}

export function BytecodeVmLab({ initialPreset = 'sum-loop', initialOptimised = false, initialArgument = 5, showTiers = false }) {
  const program = useProgram(initialPreset);
  const [argument, setArgument] = useState(initialArgument);
  const [optimised, setOptimised] = useState(initialOptimised);
  const [threshold, setThreshold] = useState(10);
  const [index, setIndex] = useState(0);
  const built = useMemo(() => bytecodeFor(program.source, program.inputs, optimised ? allPasses : null), [program.source, program.inputs, optimised]);
  const inputs = Object.fromEntries(program.inputs.map((name) => [name, argument]));
  const run = useMemo(() => (built.compiled ? runBytecode(built.compiled, { inputs }) : null), [built, argument]);
  const reference = useMemo(() => (built.front.ok ? interpret(built.front.program, { inputs }) : null), [built, argument]);
  const reset = (fn) => (value) => { fn(value); setIndex(0); };
  if (!run) {
    return (
      <div className="compiler-lab">
        <SourceEditor presetIds={['const-fold', 'abs-branch', 'sum-loop', 'licm-loop', 'factorial', 'gcd']} program={{ ...program, choosePreset: reset(program.choosePreset), editSource: reset(program.editSource) }} />
        <Diagnostics errors={built.front.errors} />
      </div>
    );
  }
  const current = Math.min(index, Math.max(0, run.trace.length - 1));
  const step = run.trace[current];
  const fn = built.compiled.functions.find(({ name }) => name === step?.fn) ?? built.compiled.functions[built.compiled.main];
  const lines = fn.code.map((instruction, address) => `${String(address).padStart(4, '0')}  ${formatBytecode(instruction)}`);
  const hot = Object.entries(run.calls).map(([name, calls]) => [name, calls, run.backEdges[name], calls + run.backEdges[name] >= threshold ? 'Hot: compile' : 'Interpret']);
  const incomplete = [run.error, reference.error].some(isBudgetStop);
  const agrees = reference.output.join() === run.output.join() && reference.error === run.error && reference.result === run.result;
  return (
    <div className="compiler-lab">
      <SourceEditor presetIds={['const-fold', 'abs-branch', 'sum-loop', 'licm-loop', 'factorial', 'gcd']} program={{ ...program, choosePreset: reset(program.choosePreset), editSource: reset(program.editSource) }} />
      <div className="compiler-controls">
        {program.inputs.length > 0 && <Slider name={`Input argument ${program.inputs.join(', ')}`} min={-5} max={8} value={argument} onChange={reset(setArgument)} format={(value) => `${program.inputs[0]} = ${value}`} />}
        <Toggle label="Run optimised bytecode" description="Compile after every IR pass, then leave SSA and merge copies." checked={optimised} onChange={reset(setOptimised)} />
      </div>
      {run.trace.length > 0 && (
        <div className="compiler-stepper">
          <Slider name="VM execution step" min={0} max={run.trace.length - 1} value={current} onChange={setIndex} format={(value) => `Step ${value} / ${run.trace.length - 1}`} />
          <div className="compiler-buttons">
            <button type="button" className="button" disabled={current <= 0} onClick={() => setIndex(current - 1)}>Step back</button>
            <button type="button" className="button" disabled={current >= run.trace.length - 1} onClick={() => setIndex(current + 1)}>Step forward</button>
          </div>
        </div>
      )}
      {step && <p aria-live="polite">{`In ${step.fn}, IP ${step.pc} executed ${step.text}. The operand stack now holds ${step.stack.length ? step.stack.join(', ') : 'nothing'}; frame depth ${step.depth}.`}</p>}
      <div className="compiler-panels">
        <section>
          <h3>Bytecode listing · {fn.name}</h3>
          <Listing label={`Bytecode for ${fn.name}`} lines={lines} active={step && step.fn === fn.name ? step.pc : -1} />
        </section>
        <section>
          <h3>Operand stack (top first)</h3>
          <ol className="compiler-chips" aria-label="Operand stack, top first">
            {step && step.stack.length ? [...step.stack].reverse().map((value, position) => (
              <li key={position} data-active={position === 0}><small>{position === 0 ? 'TOP' : `-${position}`}</small>{value}</li>
            )) : <li>empty</li>}
          </ol>
          <h3>{step?.localsOwner ? `Locals in ${step.localsOwner}` : 'Local slots'}</h3>
          <Table caption="Local slots" columns={['Slot', 'Name', 'Value']} rows={step ? Object.entries(step.locals).map(([name, value], slot) => [slot, name, value]) : []} />
        </section>
      </div>
      {run.trace.length > 1 && <StackPlot trace={run.trace} current={current} />}
      <Metrics items={[
        ['Current opcode', step ? step.text.split(' ')[0] : '—'],
        ['IP', step ? step.pc : '—'],
        ['Stack depth', step ? step.stack.length : 0],
        ['Total steps executed', run.steps],
        ['Return value', incomplete ? 'Incomplete' : run.error ? 'Trap' : run.result],
      ]} />
      {run.error && <p className="compiler-diagnostics"><span className="compiler-badge" data-tone="error">{incomplete ? 'Budget stop' : 'Trap'}</span> {run.error}</p>}
      <p>Printed output: {run.output.join(', ') || 'none'}</p>
      <p className="compiler-note">The VM can execute at most {vmLimits.fuel} instructions.</p>
      <p><span className="compiler-badge" data-tone={incomplete ? undefined : agrees ? 'ok' : 'error'}>{incomplete ? 'Comparison incomplete' : agrees ? 'Matches interpreter' : 'Differs'}</span> The tree-walking interpreter took {reference?.steps ?? '—'} evaluation steps for the same input.</p>
      {showTiers && (
        <section className="compiler-source" aria-label="Tier-up counters">
          <Slider name="Tier-up threshold" min={2} max={50} value={threshold} onChange={setThreshold} format={(value) => `${value} calls + loop back-edges`} />
          <Table caption="Profile counters a tiered runtime would read" columns={['Function', 'Calls', 'Loop back-edges', 'Decision']} rows={hot} />
        </section>
      )}
      <Disclosure summary="Inspect full execution trace and disassembly">
        <Table caption={`Execution trace, first ${run.trace.length} steps`} columns={['Step', 'Function', 'IP', 'Opcode', 'Stack after', 'Frame after', 'Locals']}
          rows={run.trace.map(({ step: number, fn: owner, pc, text, stack, localsOwner, locals }) => [number, owner, pc, text, stack.join(' ') || '—', localsOwner ?? '—', Object.entries(locals).map(([name, value]) => `${name}=${value}`).join(' ')])} />
        <Pre label="Disassembly" text={disassemble(built.compiled)} />
      </Disclosure>
    </div>
  );
}

function IntervalChart({ allocation }) {
  const id = useId();
  const { intervals, assignment, spilled, listing } = allocation;
  const length = Math.max(1, listing.length);
  const rowHeight = 22;
  const height = 40 + intervals.length * rowHeight;
  const left = 110;
  const right = 540;
  const x = (position) => left + (position / length) * (right - left);
  return (
    <svg className="compiler-diagram" viewBox={`0 0 560 ${height}`} role="img" aria-labelledby={id}>
      <title id={id}>{`Live intervals for ${intervals.length} values over ${length} instruction positions. ${intervals.map(({ name, start, end }) => `${name} from ${start} to ${end} in ${assignment.get(name) ?? 'a stack slot'}`).join('; ')}.`}</title>
      {Array.from({ length: Math.min(length, 40) + 1 }, (_, tick) => Math.round((tick * length) / Math.min(length, 40))).map((position) => (
        <line key={position} x1={x(position)} x2={x(position)} y1="20" y2={height - 10} stroke="var(--chart-grid)" />
      ))}
      <text x={left} y="14" className="compiler-muted-text" style={{ fontSize: 11 }}>instruction position →</text>
      {intervals.map((interval, row) => {
        const register = assignment.get(interval.name);
        const isSpilled = spilled.has(interval.name);
        const y = 28 + row * rowHeight;
        return (
          <g key={interval.name}>
            <text x={left - 8} y={y + 12} textAnchor="end">{interval.name}</text>
            <rect x={x(interval.start)} y={y} width={Math.max(4, x(interval.end) - x(interval.start))} height="14" rx="3"
              fill={isSpilled ? 'var(--danger-soft)' : 'var(--accent-soft)'} stroke={isSpilled ? 'var(--chart-rose)' : 'var(--chart-blue)'} strokeWidth="2" strokeDasharray={isSpilled ? '4 3' : undefined} />
            <text x={Math.min(x(interval.end) + 6, right - 30)} y={y + 12} style={{ fontSize: 11 }}>{register ?? 'spill'}</text>
          </g>
        );
      })}
    </svg>
  );
}

export function RegisterLab({ initialPreset = 'licm-loop', initialRegisters = 3, initialOptimised = true }) {
  const program = useProgram(initialPreset);
  const [registers, setRegisters] = useState(initialRegisters);
  const [optimised, setOptimised] = useState(initialOptimised);
  const [functionName, setFunctionName] = useState('main');
  const built = useMemo(() => machineFor(program.source, program.inputs, optimised ? allPasses : null, registers), [program.source, program.inputs, optimised, registers]);
  if (!built.functions) {
    return (
      <div className="compiler-lab">
        <SourceEditor presetIds={['sum-loop', 'licm-loop', 'common-subexpression', 'gcd', 'factorial']} program={program} />
        <Diagnostics errors={built.front.errors} />
      </div>
    );
  }
  const names = built.functions.map(({ name }) => name);
  const selected = names.includes(functionName) ? functionName : 'main';
  const fn = built.functions.find(({ name }) => name === selected);
  const irFn = built.module.functions.find(({ name }) => name === selected);
  const inputs = Object.fromEntries(program.inputs.map((name) => [name, 5]));
  const run = runMachine(built.functions, { inputs });
  const reference = interpret(built.front.program, { inputs });
  const agrees = reference.output.join() === run.output.join() && reference.error === run.error && reference.result === run.result;
  const incomplete = [run.error, reference.error].some(isBudgetStop);
  const { allocation, stats } = fn;
  return (
    <div className="compiler-lab">
      <SourceEditor presetIds={['sum-loop', 'licm-loop', 'common-subexpression', 'gcd', 'factorial']} program={program} />
      <div className="compiler-controls">
        <Slider name="Registers available (k)" min={1} max={8} value={registers} onChange={setRegisters} format={(value) => `${value} register${value > 1 ? 's' : ''}`} />
        <Toggle label="Allocate optimised IR" description="Run every pass, leave SSA and merge copies first." checked={optimised} onChange={setOptimised} />
        {names.length > 1 && <Picker label="Function" value={selected} onChange={setFunctionName} choices={names.map((name) => [name, name])} />}
      </div>
      <IntervalChart allocation={allocation} />
      <Metrics items={[
        ['Registers used / k', `${stats.registers} / ${allocation.k}`],
        ['Max values live at once', allocation.maxPressure],
        ['Values spilled', stats.spilled],
        ['Spill loads + stores', `${stats.loads} + ${stats.stores}`],
        ['Machine instructions', stats.instructions],
      ]} />
      <p aria-live="polite"><span className="compiler-badge" data-tone={incomplete ? undefined : agrees ? 'ok' : 'error'}>{incomplete ? 'Comparison incomplete' : agrees ? 'Matches interpreter' : 'Differs'}</span> With every input set to 5 the allocated code {run.error ? `traps (${run.error})` : `prints ${run.output.join(', ') || 'nothing'} and returns ${run.result}`} in {run.executed} machine instructions.</p>
      <div className="compiler-panels">
        <section>
          <h3>Three-address input</h3>
          <Listing label="IR input to the allocator" lines={irFn.blocks.flatMap((block) => [`${block.label}:`, ...block.instrs.map((instr) => `  ${formatInstruction(instr)}`), `  ${formatInstruction(block.term)}`])} />
        </section>
        <section>
          <h3>Register machine code</h3>
          <Listing label="Allocated machine code" lines={fn.code.map(({ text, op }) => (op === 'label' ? text : `  ${text}`))} />
        </section>
      </div>
      <Disclosure summary="Inspect liveness and allocation decisions">
        <Table caption={`Block liveness (converged in ${allocation.iterations} passes)`} columns={['Block', 'Live in', 'Live out']}
          rows={[...allocation.liveIn.keys()].map((label) => [label, [...allocation.liveIn.get(label)].join(', ') || '—', [...allocation.liveOut.get(label)].join(', ') || '—'])} />
        <Table caption="Linear-scan decisions in order of interval start" columns={['#', 'Decision']} rows={allocation.events.map((event, position) => [position + 1, event])} />
      </Disclosure>
      <p className="compiler-note">Model: each frame has its own registers, so calls never clobber them; s0 and s1 are reserved for reloading spilled values. Real targets save caller-saved registers around calls.</p>
    </div>
  );
}

export function TargetsLab({ initialPreset = 'abs-branch', initialTarget = 'wat' }) {
  const program = useProgram(initialPreset);
  const [target, setTarget] = useState(initialTarget);
  const output = useMemo(() => {
    if (target === 'wat' || target === 'js') {
      const front = frontEnd(program.source, program.inputs);
      if (!front.ok) return { front };
      return { front, text: target === 'wat' ? toWat(compileWasm(front.program)) : transpileToJs(front.program) };
    }
    const { front, ssa, optimised } = buildIR(program.source, program.inputs, target === 'llvm' ? {} : allPasses);
    return { front, text: front.ok ? toLlvm(target === 'llvm' ? ssa : optimised) : undefined };
  }, [program.source, program.inputs, target]);
  const notes = {
    wat: 'Structured control flow maps if and while to WebAssembly if, block and loop. A zero divisor traps in i32.div_s, matching Calx. The binary encoding of this module is checked in the course tests; the lab only displays text.',
    js: 'JavaScript numbers are doubles, so the transpiler adds | 0 and Math.imul to keep 32-bit wrapping, and renames shadowed variables. The lab displays this code and never runs it.',
    llvm: 'Copies are folded while printing because LLVM IR has no copy instruction. Booleans are i1 values.',
    'llvm-opt': 'After the passes, constant and copy values have been propagated and dead instructions removed.',
  };
  return (
    <div className="compiler-lab">
      <SourceEditor presetIds={['abs-branch', 'sum-loop', 'factorial', 'short-circuit', 'shadowing', 'trap-divide']} program={program} />
      <Picker label="Target" value={target} onChange={setTarget}
        choices={[['wat', 'WebAssembly text format'], ['js', 'JavaScript (transpiled)'], ['llvm', 'LLVM-style IR, unoptimised SSA'], ['llvm-opt', 'LLVM-style IR after passes']]} />
      <Diagnostics errors={output.front.errors} />
      {output.text && <Pre label="Generated target code" text={output.text} />}
      {output.text && <Metrics items={[['Lines', output.text.split('\n').length], ['Characters', output.text.length]]} />}
      <p className="compiler-note">{notes[target]}</p>
    </div>
  );
}
