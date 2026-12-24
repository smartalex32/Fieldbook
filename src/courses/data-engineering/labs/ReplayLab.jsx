import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Device, Drawing, Label, Region } from '../../../components/lab/SystemFigure.jsx';
import { Select } from '../../../components/lab/SystemPlot.jsx';
import { Bolt, Cell, Pointer, tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { deliveryTrace } from './models.js';

const crashStep = 2;
const strategies = [
  ['append', 'Append, then save progress'], ['replace', 'Replace by key, then save'],
  ['progress-first', 'Save progress, then write'], ['transaction', 'Commit both in Kafka'],
];

const onRestart = { append: 'adds 12 once more', replace: 'replaces 12', 'progress-first': 'goes on with 13', transaction: 'starts 12 afresh' };

// What the restarted worker will do with what the crash left behind.
const aftermath = {
  append: 'The row is there, but the saved position still says 12. The next step adds the row a second time.',
  replace: 'The row is there, but the saved position still says 12. The next step writes the same key again and replaces it.',
  'progress-first': 'The saved position already says 13, but the row was never written. Reading 12 is lost.',
  transaction: 'Neither the row nor the new position is visible. The next step starts again from 12 with nothing to clean up.',
};

function CrashDrawing({ step, strategy, done }) {
  const { rows, nextOffset, action } = step;
  const crashed = action.startsWith('Crash');
  const staged = strategy === 'transaction' && action.includes('tage') && !crashed;
  return <Drawing height={264} maxWidth={560} label={`${action}. ${rows} rows visible. Next offset ${nextOffset}.`}>
    {width => {
      const cell = Math.min(60, (width - 20) / 5);
      const left = (width - 5 * cell) / 2;
      const x = offset => left + (offset - 10) * cell;
      const slot = Math.min(150, (width - 30) / 2);
      return <>
        <Label x={left} y={16} anchor="start" size={13} weight={700}>Input log</Label>
        {[10, 11, 12, 13, 14].map(offset => <Cell key={offset} x={x(offset)} y={26} w={cell - 3} h={34} mono tone={offset === 12 ? tone.source : tone.rest} strong={offset === 12}>{offset}</Cell>)}
        <Pointer x={x(nextOffset) + cell / 2 - 1.5} y={64} />
        <Label x={Math.min(width - 74, x(nextOffset) + cell / 2)} y={92} size={13} tone={tone.lookup}>saved: start at {nextOffset}</Label>
        <Device kind="chip" x={width / 2} y={132} tone={crashed ? tone.stop : tone.reading} />
        <Label x={width / 2 + 28} y={137} anchor="start" size={13} tone={crashed ? tone.stop : c.ink}>{crashed ? 'worker crashes' : done ? 'worker is done' : 'worker'}</Label>
        {crashed && <Bolt x={width / 2 - 34} y={132} />}
        {crashed && <Label x={width / 2} y={171} size={13} tone={tone.lookup}>after the restart: {onRestart[strategy]}</Label>}
        <Region x={4} y={186} w={width - 8} h={70} tone={tone.reading} label="visible output" />
        {rows === 0 && !staged && <Label x={width / 2} y={228} size={13} tone={c.muted}>no row for 12</Label>}
        {staged && <Cell x={(width - 210) / 2} y={206} w={210} h={36} tone={tone.rest} dash="4 3">prepared, not visible</Cell>}
        {Array.from({ length: rows }, (_, index) => <Cell key={index} x={width / 2 + (index - rows / 2) * (slot + 6) + 3} y={206} w={slot} h={36} tone={index ? tone.stop : tone.reading} strong>{index ? '12 again' : action.startsWith('Replace') ? '12, replaced' : 'reading 12'}</Cell>)}
      </>;
    }}
  </Drawing>;
}

export default function ReplayLab() {
  const [strategy, setStrategy] = useState('append');
  const [crash, setCrash] = useState(true);
  const [chosen, setChosen] = useState(crashStep);
  const { rows, steps } = deliveryTrace(strategy, crash);
  const count = Math.min(chosen, steps.length);
  const step = steps[count - 1];
  const finished = count === steps.length;
  const verdict = rows === 1 ? 'Once' : rows ? 'Twice' : 'Lost';
  const choose = value => {
    setStrategy(value);
    setChosen(crash ? crashStep : Infinity);
  };
  const setFault = value => {
    setCrash(value);
    setChosen(value ? crashStep : Infinity);
  };
  return <Bench>
    <PlotStage formula="reading at offset 12" status={finished ? 'In the end: ' + verdict.toLowerCase() : 'Still under way'} tone={!finished ? 'primary' : rows === 1 ? 'success' : 'danger'}>
      <CrashDrawing step={step} strategy={strategy} done={finished} />
    </PlotStage>
    <ControlGroup title="How does the worker save?">
      <Select name="Write strategy" value={strategy} options={strategies} onChange={choose} />
      <ChipToggle label="Crash once" checked={crash} onChange={setFault} />
      {steps.length > 1 && <Slider name="Moment" min={1} max={steps.length} value={count} format={value => value + ' of ' + steps.length} onChange={setChosen} />}
    </ControlGroup>
    <Result items={[['Visible output rows', step.rows], ['Committed next offset', step.nextOffset], ['Final result', finished ? verdict : '–']]}>{step.action}.{step.action.startsWith('Crash') && ' ' + aftermath[strategy]}</Result>
    <p className="lab-caption">The violet marker is the only thing a restarted worker can rely on. It starts again exactly there.</p>
  </Bench>;
}
