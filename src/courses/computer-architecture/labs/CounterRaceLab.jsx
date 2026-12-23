import React, { useState } from 'react';
import { LabInstrument, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Arrow, Cross, Label } from '../../../components/lab/SystemFigure.jsx';
import { Cell, Note } from '../figures/parts.jsx';
import { tone } from '../tones.js';
import { DataDisclosure, DataTable, PaddedDrawing, Stepper } from './LabControls.jsx';
import { methods, race, startValue } from './race.js';

const loads = ['lw', 'lr'];
const stores = ['sw', 'sc'];
const rowHeight = 34;

const describe = ({ core, op, x1, counter, failed }) => {
  if (failed) return `Core ${core} tries to store, but the counter changed after its load. The store fails and the loop starts again.`;
  if (loads.includes(op)) return `Core ${core} reads ${x1} from the counter.`;
  if (op === 'addi') return `Core ${core} adds 1 in its own register and now holds ${x1}.`;
  if (op === 'amoadd') return `Core ${core} reads ${x1} and writes ${counter} in one step that nothing can interrupt.`;
  return `Core ${core} writes ${counter} to the counter.`;
};

function RaceDrawing({ steps, step, final, sentence }) {
  const top = 62;
  return <PaddedDrawing height={top + steps.length * rowHeight + 38} maxWidth={520} label={`Step ${step}. ${sentence}`}>
    {width => {
      const side = width * 0.36;
      const counterLeft = side + 14;
      const counterWidth = width - 2 * counterLeft;
      const done = step === steps.length;
      return <>
        {[['core 0', side / 2], ['counter', width / 2], ['core 1', width - side / 2]].map(([name, x]) => <Label key={name} x={x} y={14} size={13} weight={700}>{name}</Label>)}
        <Cell x={counterLeft} y={24} w={counterWidth} h={28} label={String(startValue)} />
        {steps.map(({ core, op, x1, counter, failed }, i) => {
          const y = top + i * rowHeight;
          const x = core ? width - side : 0;
          const near = core ? width - side : side;
          const far = core ? counterLeft + counterWidth : counterLeft;
          if (i >= step) return <g key={i}><Cell x={x} y={y} w={side} h={28} fill={tone.idle} empty /><Cell x={counterLeft} y={y} w={counterWidth} h={28} fill={tone.idle} empty /></g>;
          const writes = !failed && (stores.includes(op) || op === 'amoadd');
          return <g key={i}>
            <Cell x={x} y={y} w={side} h={28} strong={i === step - 1} fill={failed ? tone.bad : tone.value} label={failed ? 'sc fails' : op === 'amoadd' ? 'amoadd 1' : `${op} ${x1}`} />
            <Cell x={counterLeft} y={y} w={counterWidth} h={28} strong={writes} label={String(counter)} />
            {failed && <Cross x={(near + far) / 2} y={y + 14} size={5} />}
            {(loads.includes(op) || op === 'amoadd') && <Arrow x1={far} y1={y + (writes ? 7 : 14)} x2={near} y2={y + (writes ? 7 : 14)} color={tone.store} width={2.2} head={6} />}
            {writes && <Arrow x1={near} y1={y + (op === 'amoadd' ? 21 : 14)} x2={far} y2={y + (op === 'amoadd' ? 21 : 14)} color={tone.value} width={2.2} head={6} />}
          </g>;
        })}
        <Note x={width / 2} y={top + steps.length * rowHeight + 22} tone={done ? (final === startValue + 2 ? tone.good : tone.bad) : undefined}>{done ? (final === startValue + 2 ? `${final} is right: both updates count` : `${final} is wrong: one update is lost`) : `two updates should give ${startValue + 2}`}</Note>
      </>;
    }}
  </PaddedDrawing>;
}

export default function CounterRaceLab() {
  const [method, setMethod] = useState('plain');
  const [delay, setDelay] = useState(0);
  const [position, setPosition] = useState(2);
  const result = race({ method, delay: method === 'atomic' ? 0 : delay });
  const step = Math.min(position, result.steps.length);
  const sentence = describe(result.steps[step - 1]);
  return <LabInstrument className="arch-lab">
    <PlotStage formula={`Step ${step} of ${result.steps.length}`} status={result.lost ? 'One update will be lost' : 'Both updates count'} tone={result.lost ? 'signal' : 'success'}>
      <RaceDrawing {...{ step, sentence }} steps={result.steps} final={result.counter} />
    </PlotStage>
    <p role="status">{sentence}</p>
    <Stepper name="Inspect instruction" unit="Step" value={step} max={result.steps.length} onChange={setPosition} />
    <Segmented label="Method" value={method} options={Object.entries(methods).map(([id, { title }]) => [id, title])} onChange={setMethod} />
    {method !== 'atomic' && <Slider name="Core 1 starts" value={delay} min={0} max={3} format={value => `after ${value + 1} step${value ? 's' : ''}`} onChange={setDelay} />}
    <Metrics items={[['Final counter', result.counter], ['Lost updates', result.lost], ['Instructions run', result.steps.length]]} />
    <DataDisclosure summary="See every instruction">
      <DataTable label="Order of the instructions" headers={['Step', 'Core', 'Instruction', 'x1', 'Counter']} rows={result.steps.map(({ core, op, x1, counter, failed }, i) => [i + 1, core, failed ? `${op} (fails)` : op, x1, counter])} />
    </DataDisclosure>
  </LabInstrument>;
}
