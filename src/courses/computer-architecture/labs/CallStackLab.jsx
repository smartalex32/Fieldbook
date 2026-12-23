import React, { useMemo, useState } from 'react';
import { LabInstrument, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { Arrow, c, Cross, Label } from '../../../components/lab/SystemFigure.jsx';
import { Cell, Route } from '../figures/parts.jsx';
import { tone } from '../tones.js';
import { stackTop, traceCalls } from './calls.js';
import { PaddedDrawing, Stepper, Toggle } from './LabControls.jsx';

const line = 21;

function describe(saves, state, previous, next) {
  if (!next) return saves ? 'main has its answer, 24, and the program ends.' : 'ra still points inside quad, so its own ret keeps coming back here. main never gets its answer.';
  const text = next.text;
  if (previous && state.pc !== previous.pc + 4 && previous.ra !== state.ra) return `The call saved ${state.ra} in ra and jumped to ${state.pc}.`;
  if (previous && state.pc !== previous.pc + 4) return `ret read ra and went to ${state.pc}.`;
  if (text.startsWith('sw ra')) return `Next, quad puts its return address, ${state.ra}, on the stack.`;
  if (text.startsWith('jal ra')) return `Next comes a call. It will replace the ${state.ra} in ra.`;
  if (text.startsWith('lw ra')) return `ra now holds ${state.ra}. Next, quad reads its own return address, ${state.saved}, back from the stack.`;
  if (text.startsWith('addi sp, sp, -')) return 'Next, quad moves sp down to make room for its frame.';
  if (text.startsWith('addi sp')) return 'Next, quad gives the frame back by moving sp up again.';
  if (text === 'ret') return `Next, ret will jump to the address in ra, ${state.ra}.`;
  if (text === 'nop') return 'This line does nothing. Here quad should have used the stack.';
  return `Next to run: ${text}.`;
}

function CallDrawing({ lines, state, previous, sentence }) {
  const heads = lines.map((_, i) => lines.slice(0, i + 1).filter(({ label }) => label).length);
  const y = i => 4 + (i + heads[i]) * line;
  const height = y(lines.length - 1) + line + 6;
  const now = lines.findIndex(({ address }) => address === state.pc);
  const from = previous ? lines.findIndex(({ address }) => address === previous.pc) : -1;
  const jumped = from >= 0 && now >= 0 && now !== from + 1;
  const outside = state.sp < stackTop;
  return <PaddedDrawing height={height} maxWidth={560} label={sentence}>
    {width => {
      const code = 154;
      const side = Math.min(120, width - code - 26);
      const right = width - side;
      const register = (name, value, top, fill = tone.store) => <><Label x={right} y={top + 18} anchor="start" size={13} mono>{name}</Label><Cell x={right + 26} y={top} w={side - 27} h={26} label={String(value)} strong fill={fill} /></>;
      return <>
        {lines.map(({ address, label, text }, i) => <g key={address}>
          {label && <Label x={24} y={y(i) - 5} anchor="start" size={13} tone={tone.logic}>{label + ':'}</Label>}
          {i === now && <rect x="22" y={y(i)} width={code - 24} height={line} rx="3" fill={tone.logic} fillOpacity=".24" stroke={tone.logic} strokeWidth="2" />}
          <Label x={18} y={y(i) + 15} anchor="end" size={12} mono weight={500} tone={c.muted}>{address}</Label>
          <Label x={26} y={y(i) + 15} anchor="start" size={12} mono halo={i === now ? 'none' : undefined} tone={text === 'nop' ? tone.bad : c.ink}>{text}</Label>
        </g>)}
        {jumped && <Route points={[[code, y(from) + 10], [code + 13, y(from) + 10], [code + 13, y(now) + 10], [code, y(now) + 10]]} color={tone.logic} width={2.6} />}
        <Label x={right + side / 2} y={16} size={13}>Registers</Label>
        {register('a0', state.a0, 24)}{register('ra', state.ra, 54, tone.value)}{register('sp', state.sp, 84)}
        <Label x={right + side / 2} y={150} size={13}>Stack</Label>
        {[stackTop, stackTop - 4, stackTop - 8, stackTop - 12, stackTop - 16].map((address, i) => {
          const top = 160 + i * 30;
          const inFrame = outside && i > 0;
          const saved = i === 1 && outside && state.saved !== null;
          return <g key={address}>
            <Cell x={right + 34} y={top} w={side - 35} h={27} label={i ? saved ? String(state.saved) : '' : 'main'} mono={i > 0} fill={saved ? tone.value : i ? tone.store : tone.idle} strong={saved} empty={!inFrame && i > 0} />
            {state.sp === address && <><Label x={right + 4} y={top + 18} size={13} mono tone={tone.logic} anchor="start">sp</Label><Arrow x1={right + 21} y1={top + 14} x2={right + 33} y2={top + 14} color={tone.logic} head={6} /></>}
          </g>;
        })}
        {now >= 0 && state.lost && <Cross x={code - 14} y={y(now) + 10} />}
      </>;
    }}
  </PaddedDrawing>;
}

export default function CallStackLab() {
  const [saves, setSaves] = useState(true);
  const [step, setStep] = useState(5);
  const { lines, states } = useMemo(() => traceCalls(saves), [saves]);
  const position = Math.min(step, states.length);
  const last = position === states.length;
  const state = { ...states[position - 1], lost: last && !saves };
  const next = last ? undefined : lines.find(({ address }) => address === state.pc);
  const sentence = describe(saves, state, states[position - 2], next);
  return <LabInstrument className="arch-lab">
    <PlotStage formula="main → quad → double" status={last ? saves ? 'Finished' : 'Lost' : `Step ${position}`} tone={last ? saves ? 'success' : 'danger' : 'primary'}>
      <CallDrawing {...{ lines, state, sentence }} previous={states[position - 2]} />
    </PlotStage>
    <p role="status">{sentence}</p>
    <Stepper name="Program step" unit="Step" value={position} max={states.length} onChange={setStep} />
    <Toggle label="quad saves ra on the stack" checked={saves} onChange={setSaves} />
    <Metrics items={[['PC', state.pc], ['a0', state.a0], ['ra', state.ra], ['sp', state.sp]]} />
  </LabInstrument>;
}
