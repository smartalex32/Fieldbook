import React, { useState } from 'react';
import { ControlGroup, LabInstrument, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Legend, Metrics } from '../../../components/lab/PlotKit.jsx';
import { Arrow, c, Cross, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { Bits, tone } from '../figures/parts.jsx';
import { clearingWrites, writeRegister } from './register-model.js';
import './emb-labs.css';

const flags = 0b0000_1100;
const row = value => value.toString(2).padStart(8, '0');
const spaced = value => row(value).slice(0, 4) + ' ' + row(value).slice(4);

function RegisterDrawing({ written, result, targetBit, clearsOnOne }) {
  const otherBit = 5 - targetBit;
  const lost = !(result >> otherBit & 1);
  const kept = Boolean(result >> targetBit & 1);
  return <Drawing height={262} maxWidth={480} label={`The register holds ${spaced(flags)}. The CPU writes ${spaced(written)}. The register then holds ${spaced(result)}.`}>
    {width => {
      const cell = Math.min(44, (width - 16) / 8);
      const x = (width - cell * 8) / 2;
      const at = bit => x + (7.5 - bit) * cell;
      const wrong = [lost && otherBit, kept && targetBit].filter(bit => bit !== false);
      return <>
        <Label x={x} y={16} anchor="start" size={13} tone={tone.store}>Flags before</Label>
        {[7, 6, 5, 4, 3, 2, 1, 0].map(bit => <Label key={bit} x={at(bit)} y={36} size={13} mono weight={500} tone={bit === targetBit ? tone.signal : c.muted}>{bit}</Label>)}
        <Bits x={x} y={42} bits={row(flags)} cell={cell} lit={[7 - targetBit]} />
        <Label x={x} y={98} anchor="start" size={13} tone={tone.cpu}>The CPU writes</Label>
        <Bits x={x} y={106} bits={row(written)} cell={cell} color={tone.cpu} />
        {[7, 6, 5, 4, 3, 2, 1, 0].filter(bit => !clearsOnOne || written >> bit & 1).map(bit =>
          <Arrow key={bit} x1={at(bit)} y1={158} x2={at(bit)} y2={182} color={tone.cpu} width={clearsOnOne ? 3 : 1.8} head={8} />)}
        <Label x={width / 2} y={151} size={13} tone={tone.cpu}>{clearsOnOne ? 'only a written 1 clears a flag' : 'every bit is copied down'}</Label>
        <Bits x={x} y={184} bits={row(result)} cell={cell} />
        {wrong.map(bit => <g key={bit}>
          <rect x={at(bit) - cell / 2} y="184" width={cell} height="28" fill="none" stroke={tone.fault} strokeWidth="3" />
          <Cross x={at(bit)} y={224} size={5} />
        </g>)}
        <Label x={x} y={230} anchor="start" size={13} tone={tone.store}>Flags after</Label>
        {wrong.length > 0 && <Label x={x + cell * 8} y={250} anchor="end" size={13} tone={tone.fault}>
          {lost && kept ? 'wrong flag cleared' : lost ? `flag ${otherBit} lost` : `flag ${targetBit} still set`}</Label>}
      </>;
    }}
  </Drawing>;
}

export default function RegisterLab() {
  const [kind, setKind] = useState('w1c');
  const [write, setWrite] = useState('mask');
  const [targetBit, setTargetBit] = useState(2);
  const clearsOnOne = kind === 'w1c';
  const written = clearingWrites[write](flags, 1 << targetBit);
  const result = writeRegister({ flags, written, clearsOnOne });
  const otherBit = 5 - targetBit;
  const works = result === 1 << otherBit;
  const lost = !(result >> otherBit & 1);
  const kept = Boolean(result >> targetBit & 1);
  return (
    <LabInstrument className="system-lab emb-lab">
      <PlotStage formula={clearsOnOne ? 'write-one-to-clear' : 'ordinary register'} status={works ? `Only flag ${targetBit} cleared` : 'Wrong result'} tone={works ? 'success' : 'danger'}>
        <RegisterDrawing written={written} result={result} targetBit={targetBit} clearsOnOne={clearsOnOne} />
      </PlotStage>
      <Legend items={[['Register', tone.store, 'band'], ['Written by the CPU', tone.cpu, 'band'], ['Flag to clear', tone.signal, 'band'], ['Wrong bit (✕)', tone.fault, 'band']]} />
      <ControlGroup title="Register and write">
        <Segmented label="Kind of register" value={kind} onChange={setKind} options={[['w1c', 'Write-one-to-clear'], ['ordinary', 'Ordinary']]} />
        <Segmented label="What the program writes" value={write} onChange={setWrite} options={[['mask', 'Mask only'], ['and', 'AND flipped mask'], ['or', 'OR mask']]} />
        <Segmented label="Flag to clear" value={targetBit} onChange={setTargetBit} options={[[3, 'Flag 3'], [2, 'Flag 2']]} />
      </ControlGroup>
      <div aria-live="polite">
        <p className="emb-event">{works ? `Flag ${targetBit} is cleared and flag ${otherBit} is still set.`
          : lost && kept ? `Flag ${otherBit} is cleared by mistake, and flag ${targetBit} is still set.`
            : lost ? `Flag ${targetBit} is cleared, but flag ${otherBit} is lost as well.`
              : `Flag ${targetBit} is still set. Nothing was cleared.`}</p>
        <Metrics items={[['Written value', spaced(written)], ['Register after', spaced(result)]]} />
      </div>
      <p className="lab-caption">The three writes are the mask alone, the old value ANDed with the flipped mask, and the old value ORed with the mask.</p>
    </LabInstrument>
  );
}
