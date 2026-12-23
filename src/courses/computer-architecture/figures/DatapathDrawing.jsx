import React from 'react';
import { c, Label } from '../../../components/lab/SystemFigure.jsx';
import { tone } from '../tones.js';
import { Alu, Cell, Route, Selector } from './parts.jsx';

export const datapathHeight = 520;
const number = value => String(value).replace('-', '−');
const sum = (left, right) => `${left} ${right < 0 ? '−' : '+'} ${Math.abs(right)}`;
const operations = { add: 'add', sub: 'subtract', compare: 'compare' };

/**
 * Single-cycle datapath for one executed instruction, drawn from the top (fetch) to the bottom (write-back and next PC).
 * Wires the instruction uses are lit and carry their values. `data-path` names each wire.
 */
export default function DatapathDrawing({ entry, width }) {
  const { signals, decoded, text } = entry;
  const x0 = 34;
  const x1 = width - 34;
  const span = x1 - x0;
  const immediateRight = x0 + Math.max(68, span * 0.28);
  const registers = { x: immediateRight + 10, w: x1 - immediateRight - 10 };
  const rs1 = registers.x + registers.w * 0.25;
  const rs2 = registers.x + registers.w * 0.72;
  const operandB = rs2 - 9;
  const constant = x0 + (immediateRight - x0) / 2;
  const output = (rs1 + operandB) / 2;
  const bypass = x0 + 22;
  const storeX = Math.min(x1 - 6, rs2 + 24);
  const select = x1 - 40;
  const lane = width - 12;
  const memoryLeft = x0 + 52;
  const split = x0 + span * 0.5;
  const linkX = split + 26;

  const readsRs1 = ['R', 'I', 'S', 'B'].includes(decoded.format);
  const readsRs2 = ['R', 'S', 'B'].includes(decoded.format);
  const usesConstant = decoded.format !== 'R';
  const usesAlu = entry.aluResult !== null;
  const memory = signals.memRead || signals.memWrite;
  const source = signals.writeBackSource;
  const taken = entry.nextPcSource === 'target';
  const redirects = signals.branch || signals.jump;
  const immediateToAlu = usesAlu && signals.aluSrc === 'immediate';

  const wires = [
    ['constant-field', usesConstant, [[(90 + immediateRight) / 2, 52], [(90 + immediateRight) / 2, 75]], tone.logic],
    ['register-fields', readsRs1 || source, [[registers.x + registers.w / 2, 52], [registers.x + registers.w / 2, 75]], tone.logic],
    ['immediate', immediateToAlu, [[constant, 132], [constant, 162], [operandB - 9, 162], [operandB - 9, 171]], tone.value],
    ['operand-a', readsRs1, [[rs1, 132], [rs1, 197]], tone.value],
    ['operand-b', readsRs2 && signals.aluSrc === 'register', [[rs2, 132], [rs2, 171]], tone.value],
    ['selected-b', usesAlu, [[operandB, 185], [operandB, 197]], tone.value],
    ['store-data', signals.memWrite, [[rs2, 132], [rs2, 156], [storeX, 156], [storeX, 285]], tone.value],
    ['address', memory, [[output, 240], [output, 285]], tone.value],
    ['alu-write-back', source === 'alu', [[output, 240], [output, 268], [bypass, 268], [bypass, 390], [select - 1, 390]], tone.value],
    ['branch-decision', signals.branch, [[output, 240], [output, 268], [bypass, 268], [bypass, 439]], tone.logic, '4 3'],
    ['indirect-target', decoded.op === 'jalr', [[output, 240], [output, 268], [bypass, 268], [bypass, 439]], tone.logic],
    ['memory-write-back', source === 'memory', [[memoryLeft + 22, 338], [memoryLeft + 22, 372], [select - 1, 372]], tone.value],
    ['link', source === 'link', [[linkX, 440], [linkX, 408], [select - 1, 408]], tone.value],
    ['write-back-output', Boolean(source), [[x1 - 18, 390], [lane, 390], [lane, 104], [x1 + 1, 104]], tone.value],
    ['target-pc', taken, [[x0, 463], [14, 463], [14, 36], [x0 - 1, 36]], tone.logic],
    ['sequential-pc', !taken, [[split + (x1 - split) / 2, 488], [split + (x1 - split) / 2, 500], [14, 500], [14, 36], [x0 - 1, 36]], tone.logic],
  ];
  const at = (x, y, value, own = tone.value, anchor = 'start') => <Label x={x} y={y} anchor={anchor} size={13} mono tone={own}>{value}</Label>;
  const box = (x, y, w, h, active, fill, children) => <g><Cell x={x} y={y} w={w} h={h} fill={active ? fill : tone.idle} strong={active} />{children}</g>;
  const title = (x, y, name, active = true) => <Label x={x} y={y} anchor="start" size={13} halo="none" tone={active ? c.ink : c.muted}>{name}</Label>;

  return <g>
    {[false, true].map(lit => wires.filter(([, active]) => Boolean(active) === lit).map(([name, , points, color, dash]) =>
      <g key={name} data-path={name} data-active={lit} opacity={lit ? 1 : 0.45}><Route points={points} color={lit ? color : tone.idle} width={lit ? 2.8 : 1.4} dash={dash} head={lit ? 9 : 6} /></g>))}
    <Label x={x0 + 18} y={16} size={13}>PC</Label><Label x={(90 + x1) / 2} y={16} size={13}>Instruction memory</Label>
    {box(x0, 22, 36, 28, true, tone.store, <Label x={x0 + 18} y={41} mono halo="none">{entry.pc}</Label>)}
    <Route points={[[x0 + 37, 36], [89, 36]]} color={tone.logic} head={7} />
    {box(90, 22, x1 - 90, 28, true, tone.store, <Label x={(90 + x1) / 2} y={41} mono size={13} halo="none">{number(text)}</Label>)}

    {box(x0, 76, immediateRight - x0, 54, usesConstant, tone.logic, <>
      <Label x={constant} y={94} size={13} halo="none" tone={usesConstant ? c.ink : c.muted}>Constant</Label>
      {usesConstant && <Label x={constant} y={120} mono halo="none">{number(decoded.imm)}</Label>}</>)}
    {box(registers.x, 76, registers.w, 54, readsRs1 || Boolean(source), tone.store, <>
      {title(registers.x + 8, 94, 'Registers')}
      {readsRs1 && <Label x={rs1} y={121} mono size={13} halo="none">{'x' + decoded.rs1}</Label>}
      {readsRs2 && <Label x={rs2} y={121} mono size={13} halo="none">{'x' + decoded.rs2}</Label>}
      {source && <Label x={x1 - 5} y={94} anchor="end" mono size={13} halo="none" tone={tone.value} weight={750}>{'x' + decoded.rd}</Label>}</>)}
    {immediateToAlu && at(constant + 6, 150, number(decoded.imm))}
    {readsRs1 && at(rs1 + 6, 150, number(entry.rs1Value))}
    {readsRs2 && at(rs2 + 6, 150, number(entry.rs2Value))}
    <Selector x={operandB - 20} y={172} w={40} h={13} active={usesAlu} />
    <Alu x={rs1 - 24} y={198} w={operandB - rs1 + 48} h={42} active={usesAlu} lines={usesAlu ? [operations[signals.aluOp] ?? signals.aluOp] : ['ALU']} />
    {usesAlu && at(output + 7, 258, number(entry.aluResult))}

    {box(memoryLeft, 286, x1 - memoryLeft, 52, memory, tone.store, <>
      {title(memoryLeft + 8, 304, 'Data memory', memory)}
      <Label x={memoryLeft + 8} y={326} anchor="start" mono={memory} size={13} halo="none" tone={memory ? c.ink : c.muted}>{memory ? `at ${entry.address}: ${number(entry.stored?.value ?? entry.memoryValue)}` : 'not used'}</Label></>)}
    {signals.memRead && at(memoryLeft + 28, 357, number(entry.memoryValue))}
    <Label x={x1} y={356} anchor="end" size={13} tone={source ? c.ink : c.muted}>Write-back</Label>
    <Selector x={select} y={362} w={22} h={56} to="right" active={Boolean(source)} />
    {source && at(lane - 6, 383, number(entry.writeBackValue), tone.value, 'end')}

    {box(x0, 440, split - x0 - 5, 46, taken, tone.logic, <>
      {title(x0 + 8, 458, 'Target', redirects)}
      <Label x={x0 + 8} y={477} anchor="start" size={13} halo="none" tone={redirects ? c.ink : c.muted}>{decoded.op === 'jalr' ? `ALU: ${entry.targetPc}` : redirects ? `${sum(entry.pc, decoded.imm)} = ${entry.targetPc}` : 'not used'}</Label></>)}
    {signals.branch && <Label x={bypass + 8} y={428} anchor="start" size={13} tone={tone.logic}>{taken ? 'taken' : 'not taken'}</Label>}
    {box(split, 440, x1 - split, 46, !taken, tone.logic, <>
      {title(split + 8, 458, 'PC + 4')}
      <Label x={split + 8} y={477} anchor="start" size={13} halo="none">{entry.sequentialPc}</Label></>)}
    <Label x={24} y={517} anchor="start" size={13} tone={tone.logic}>{`next PC = ${entry.nextPc}`}</Label>
  </g>;
}
