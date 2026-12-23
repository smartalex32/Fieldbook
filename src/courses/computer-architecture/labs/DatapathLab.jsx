import React, { useMemo, useState } from 'react';
import { LabInstrument, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { Drawing } from '../../../components/lab/SystemFigure.jsx';
import DatapathDrawing, { datapathHeight } from '../figures/DatapathDrawing.jsx';
import { DataDisclosure, DataTable, Select, Stepper } from './LabControls.jsx';
import { hex, programFor, programs, run } from './rv32.js';

const writeBack = { alu: 'ALU', memory: 'memory', link: 'PC + 4' };

function describe({ signals, decoded, written, stored, ...entry }) {
  if (stored) return `The ALU makes the address ${entry.address}. The memory stores ${stored.value} there, and no register changes.`;
  if (signals.memRead) return `The ALU makes the address ${entry.address}. The word found there, ${entry.memoryValue}, goes to x${decoded.rd}.`;
  if (signals.branch) return entry.branchTaken ? `The comparison holds, so the next PC is the target, ${entry.nextPc}.` : `The comparison fails, so the next PC is simply PC + 4, ${entry.nextPc}.`;
  if (signals.jump) return written ? `The jump goes to ${entry.nextPc}. The address after it, ${written.value}, is kept in x${decoded.rd}.` : `The jump goes to ${entry.nextPc}. It writes to x0, so nothing is kept.`;
  return written ? `The ALU result, ${written.value}, goes back to x${decoded.rd}.` : 'The result goes to x0, so it is thrown away.';
}

export default function DatapathLab({ initialProgram = 'memory', initialStep = 3 }) {
  const [program, setProgram] = useState(initialProgram);
  const [step, setStep] = useState(initialStep);
  const { trace } = useMemo(() => run(programFor(program)), [program]);
  const entry = trace[step - 1];
  const { signals } = entry;
  const registers = new Map();
  const memory = new Map();
  for (const { written, stored } of trace.slice(0, step)) {
    if (written) registers.set(written.register, written.value);
    if (stored) memory.set(stored.address, stored.value);
  }
  return <LabInstrument className="arch-lab">
    <Select label="Program" value={program} options={programs} onChange={value => { setProgram(value); setStep(1); }} />
    <PlotStage formula={entry.text} status={`Step ${step} of ${trace.length}`}>
      <Drawing height={datapathHeight + 4} maxWidth={480} label={`${entry.text} in the datapath. ${describe(entry)}`}>
        {width => <DatapathDrawing entry={entry} width={width} />}
      </Drawing>
    </PlotStage>
    <p role="status">{describe(entry)}</p>
    <Stepper name="Inspect instruction" unit="Step" value={step} max={trace.length} onChange={setStep} />
    <Metrics items={[
      ['RegWrite', Number(signals.regWrite)], ['ALUSrc', entry.aluResult === null ? 'not used' : signals.aluSrc],
      ['MemRead', Number(signals.memRead)], ['MemWrite', Number(signals.memWrite)],
      ['WriteBackSelect', writeBack[signals.writeBackSource] ?? 'none'], ['Branch', Number(signals.branch)],
      ['Path used', `${entry.delay} ps`], ['Next PC', entry.nextPc],
    ]} />
    <DataDisclosure summary="See registers, memory and every step so far">
      <DataTable label="Registers written so far" headers={['Register', 'Value']} rows={[['x0', 0], ...Array.from(registers, ([register, value]) => ['x' + register, value])]} />
      <DataTable label="Memory written so far" headers={['Address', 'Word']} rows={memory.size ? [...memory] : [['No stores yet', '—']]} />
      <DataTable label="Instructions run so far" headers={['Step', 'PC', 'Word', 'Instruction', 'Next PC']} rows={trace.slice(0, step).map((item, i) => [i + 1, item.pc, hex(item.word), item.text, item.nextPc])} />
    </DataDisclosure>
  </LabInstrument>;
}
