import React, { useState } from 'react';
import { LabInstrument, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Label } from '../../../components/lab/SystemFigure.jsx';
import { Bits } from '../figures/parts.jsx';
import { tone } from '../tones.js';
import { PaddedDrawing } from './LabControls.jsx';
import { encodeFields, formats } from './encoding.js';
import { format, hex } from './rv32.js';

const kinds = { source: tone.store, destination: tone.store, operation: tone.logic, immediate: tone.value };
const minus = text => String(text).replace('-', '−');
const wide = 620;

function meaning(field, instruction) {
  if (field.kind === 'source' || field.kind === 'destination') return 'x' + instruction[field.name];
  if (field.kind === 'immediate') return (field.immediate.length === 12 ? '' : 'part of ') + minus(instruction.imm);
  return field.name === 'opcode' ? { R: 'register', I: 'constant', S: 'store', B: 'branch' }[formats[instruction.op].format] : 'which one';
}

function WordDrawing({ instruction, fields, label }) {
  return <PaddedDrawing height={width => width >= wide ? 84 : 250} maxWidth={820} label={label}>
    {width => {
      const single = width >= wide;
      const cell = single ? width / 32 : Math.min(24, width / 13);
      // Narrow screens break the word at field borders: bits 31 to 20, 19 to 7 and 6 to 0.
      return fields.map(field => {
        const row = single ? 0 : field.high >= 20 ? 0 : field.high >= 7 ? 1 : 2;
        const x = (single ? 31 - field.high : [31, 19, 6][row] - field.high) * cell;
        const y = 24 + row * 84;
        const size = (field.high - field.low + 1) * cell;
        const fill = kinds[field.kind];
        return <g key={field.name}>
          <Label x={x + size / 2} y={y - 8} size={13} tone={fill}>{meaning(field, instruction)}</Label>
          <Bits x={x} y={y} bits={field.bits} cell={cell} h={30} fill={fill} />
          <rect x={x + 1} y={y} width={size - 2} height="30" fill="none" stroke={fill} strokeWidth="2.6" />
          <Label x={x + size / 2} y={y + 48} size={13} tone={c.muted}>{field.name}</Label>
        </g>;
      });
    }}
  </PaddedDrawing>;
}

export default function EncodingLab() {
  const [op, setOp] = useState('sw');
  const [operands, setOperands] = useState({ rd: 3, rs1: 6, rs2: 5, imm: 8 });
  const { uses } = formats[op];
  const instruction = { op, rd: 0, rs1: 0, rs2: 0, imm: 0 };
  for (const name of uses) instruction[name] = operands[name];
  if (op === 'beq') instruction.imm = Math.trunc(instruction.imm / 2) * 2;
  const { word, fields } = encodeFields(instruction);
  const text = format({ ...instruction, format: formats[op].format });
  const change = name => value => setOperands(previous => ({ ...previous, [name]: value }));
  return <LabInstrument className="arch-lab">
    <PlotStage formula={minus(text)} status={hex(word)}>
      <WordDrawing {...{ instruction, fields }} label={`${text} is ${hex(word)}. ${fields.map(({ name, bits }) => `${name} ${bits}`).join(', ')}.`} />
    </PlotStage>
    <Segmented label="Instruction" value={op} options={Object.entries(formats).map(([name, item]) => [name, `${name} (${item.format})`])} onChange={setOp} />
    <div className="arch-controls">
      {uses.map(name => name === 'imm'
        ? <Slider key={name} name="Constant" min={-64} max={64} step={op === 'beq' ? 2 : 1} value={instruction.imm} onChange={change(name)} format={minus} />
        : <Slider key={name} name={{ rd: 'Result register rd', rs1: 'Source register rs1', rs2: 'Source register rs2' }[name]} min={0} max={31} value={operands[name]} onChange={change(name)} format={value => 'x' + value} />)}
    </div>
    <Metrics items={[['Format', formats[op].format], ['Opcode', fields.at(-1).bits], ['Word', hex(word)]]} />
  </LabInstrument>;
}
