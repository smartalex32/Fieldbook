import React, { useState } from 'react';
import { LabInstrument, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Arrow, c, Label } from '../../../components/lab/SystemFigure.jsx';
import { Cell } from '../figures/parts.jsx';
import { tone } from '../tones.js';
import { decimal, PaddedDrawing, Select } from './LabControls.jsx';
import { dependences, programs, schedule } from './schedule.js';

const step = 66;

export default function IssueLab() {
  const [program, setProgram] = useState('diamond');
  const [width, setWidth] = useState(2);
  const stream = programs[program].make();
  const { links, longest } = dependences(stream);
  const { issued, cycles } = schedule(stream, { width, window: 16 });
  const placed = issued.map((cycle, i) => ({ cycle, slot: issued.slice(0, i).filter(other => other === cycle).length }));
  const empty = cycles * width - stream.length;
  const limit = longest >= Math.ceil(stream.length / width) ? 'The chain of arrows sets the number of cycles.' : 'The number of slots sets the number of cycles.';
  return <LabInstrument className="arch-lab">
    <PlotStage formula={`${stream.length} ÷ ${cycles} = ${decimal(stream.length / cycles)} per cycle`} status={empty === 1 ? '1 empty slot' : `${empty} empty slots`} tone={empty ? 'signal' : 'success'}>
      <PaddedDrawing height={24 + cycles * step} maxWidth={560} label={issued.map((cycle, i) => `Instruction ${i + 1} starts in cycle ${cycle}.`).join(' ')}>
        {drawn => {
          const left = 24;
          const slot = (drawn - left) / width;
          const size = Math.min(slot - 6, 112);
          const x = index => left + (index + 0.5) * slot;
          const y = cycle => 26 + (cycle - 1) * step;
          return <>
            <Label x={0} y={13} anchor="start" size={13} tone={c.muted}>cycle</Label>
            {Array.from({ length: cycles }, (_, row) => <g key={row}>
              <Label x={8} y={y(row + 1) + 22} mono size={15}>{row + 1}</Label>
              {Array.from({ length: width }, (_, i) => placed.some(({ cycle, slot: used }) => cycle === row + 1 && used === i) ? null : <Cell key={i} x={x(i) - size / 2} y={y(row + 1)} w={size} h={34} fill={tone.wait} empty label={size > 50 ? 'empty' : ''} mono={false} />)}
            </g>)}
            {links.flatMap((producers, i) => producers.map(k => {
              const from = placed[k];
              const to = placed[i];
              return <Arrow key={`${k}-${i}`} x1={x(from.slot) + (x(to.slot) - x(from.slot)) * 0.1} y1={y(from.cycle) + 35} x2={x(to.slot) + (x(from.slot) - x(to.slot)) * 0.1} y2={y(to.cycle) - 3} color={tone.value} width={2.6} />;
            }))}
            {stream.map((_, i) => <Cell key={i} x={x(placed[i].slot) - size / 2} y={y(placed[i].cycle)} w={size} h={34} fill={tone.logic} strong mono={false} label={size > 96 ? `i${i + 1} makes r${i + 1}` : `i${i + 1}`} />)}
          </>;
        }}
      </PaddedDrawing>
    </PlotStage>
    <p role="status">{limit}</p>
    <div className="arch-controls">
      <Select label="Program" value={program} options={{ diamond: programs.diamond, chain: programs.chain, independent: programs.independent }} onChange={setProgram} />
      <Slider name="Issue width" value={width} min={1} max={4} format={value => `${value} per cycle`} onChange={setWidth} />
    </div>
    <Metrics items={[['Cycles', cycles], ['IPC', decimal(stream.length / cycles)], ['Longest chain', `${longest} cycle${longest === 1 ? '' : 's'}`], ['Best possible IPC', decimal(Math.min(width, stream.length / longest))]]} />
  </LabInstrument>;
}
