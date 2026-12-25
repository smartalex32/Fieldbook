import React, { useState } from 'react';
import { Cell, Head, Lamp, Text, tone } from '../parts.jsx';
import { Bench, c, ChipToggle, ControlGroup, Cross, Drawing, FigurePlot, Legend, PlotStage, Select, Slider } from './bench.jsx';
import { coverageHistory, crashMoments, crashState, poolSchedule } from './models.js';

// One row per step. The first cell belongs to T1 and the second to T2.
const actions = safe => [
  [], [['counts: 2 on', 'key']], [null, ['counts: 2 on', 'key']], [['A off, pending', 'change'], ['B off, pending', 'change']],
  [['commit', 'good']], safe ? [null, ['rejected 40001', 'stop']] : [null, ['commit', 'good']],
  safe ? [null, ['again: 1 on, stay', 'good']] : [null, ['new count: 0 on', 'stop']],
];

function ScheduleDrawing({ frame, step, safe }) {
  return <Drawing height={306} maxWidth={520} label={`Step ${step + 1}: ${frame.event} Station A ${frame.a}, station B ${frame.b}.`}>
    {width => {
      const w = Math.min(190, (width - 20) / 2);
      const x = [width / 2 - w - 4, width / 2 + 4];
      return <>
        {['A', 'B'].map((name, index) => {
          const value = index ? frame.b : frame.a;
          return <Lamp key={name} x={x[index] + w / 2} y={18} on={value.startsWith('On')} pending={value.includes('pending')} label={`station ${name}`} />;
        })}
        {['T1', 'T2'].map((name, index) => <Head key={name} x={x[index] + w / 2} y={78} anchor="middle">{name}</Head>)}
        {x.map(left => <line key={left} x1={left + w / 2} x2={left + w / 2} y1="86" y2="300" stroke={c.axis} strokeWidth="1.6" />)}
        {actions(safe).slice(1).map((cells, index) => cells.map((cell, side) => cell && <Cell key={index + '-' + side} x={x[side]} y={88 + index * 36} w={w} h={29}
          tone={index < step ? tone[cell[1]] : tone.rest} strong={index + 1 === step} dash={index < step ? undefined : '3 4'}>{index < step ? cell[0] : ''}</Cell>))}
      </>;
    }}
  </Drawing>;
}

export function IsolationLab({ initialMode = 'repeatable-read' }) {
  const [mode, setMode] = useState(initialMode);
  const [step, setStep] = useState(0);
  const safe = mode === 'serializable';
  const history = coverageHistory(mode);
  const frame = history[step];
  return <Bench live="off" caption="Time runs downwards. The rule says that at least one station must keep reporting. PostgreSQL decides itself when it rejects a transaction and which one, so a real run can end with T1 rejected instead."
    items={[['Station A, T1', frame.a], ['Station B, T2', frame.b], ['Committed reporting count', frame.active]]}
    result={<span role="status"><strong>Step {step + 1} of {history.length}.</strong> {frame.event}</span>}>
    <PlotStage formula="rule: at least one station on" status={frame.active ? `${frame.active} on` : 'rule broken'} tone={frame.active === 0 ? 'danger' : frame.active === 1 ? 'success' : 'primary'}>
      <ScheduleDrawing frame={frame} step={step} safe={safe} />
    </PlotStage>
    <Legend items={[['Read', tone.key, 'band'], ['Pending write', tone.change, 'band'], ['Committed or safe', tone.good, 'band'], ['Rejected or broken', tone.stop, 'band']]} />
    <ControlGroup title="Replay">
      <Select name="Isolation" value={mode} onChange={value => { setMode(value); setStep(0); }} options={[['repeatable-read', 'Repeatable Read'], ['serializable', 'Serializable']]} />
      <button type="button" className="button" disabled={step === 0} onClick={() => setStep(step - 1)}>Previous step</button>
      <button type="button" className="button" disabled={step === history.length - 1} onClick={() => setStep(step + 1)}>Next step</button>
    </ControlGroup>
  </Bench>;
}

const degrees = value => value === null ? 'NULL' : value.toFixed(1);

export function CrashLab() {
  const [moment, setMoment] = useState(2);
  const [cut, setCut] = useState(false);
  const [replyEarly, setReplyEarly] = useState(false);
  const state = crashState(moment, { replyEarly });
  const broken = cut && ((state.told.T1 && state.restarted.B === null) || (state.told.T2 && state.restarted.A === 10));
  const lost = cut && !broken && (state.restarted.B === null || (moment >= 3 && state.restarted.A === 10));
  const rows = [['A at 60 s', 'A'], ['B at 180 s', 'B']];
  return <Bench caption="A solid log record has reached safe storage. A dashed one is still in memory. The page written by the checkpoint holds both rows, and T2’s row in it stays hidden until T2 commits."
    items={[['T1 told “saved”', state.told.T1 ? 'Yes' : 'No'], ['T2 told “saved”', state.told.T2 ? 'Yes' : 'No'], ['B after a restart now', degrees(state.restarted.B)], ['A after a restart now', degrees(state.restarted.A)]]}
    result={!cut ? `Now: ${crashMoments[moment]}. ${state.told.T1 && state.file.B === null ? 'The client has its answer although the data file is still old.' : 'Cut the power to see what a restart would find.'}`
      : broken ? 'A client was told that its change was saved, and the restart cannot find it. That is a broken promise.'
        : lost ? 'A change is gone, but nobody had been told that it was saved. The promise holds.' : 'Every change that was confirmed is back, whether or not its page had been written.'}>
    <PlotStage formula={crashMoments[moment]} status={!cut ? 'running' : broken ? 'saved change lost' : 'restarted'} tone={!cut ? 'primary' : broken ? 'danger' : 'success'}>
      <Drawing height={width => width < 440 ? 388 : 258} maxWidth={640} label={`Log records: ${state.log.map(record => `${record.text} ${record.durable ? 'safe' : 'in memory'}`).join(', ')}. Data file: A ${degrees(state.file.A)}, B ${degrees(state.file.B)}.`}>
        {width => {
          const narrow = width < 440;
          const w = narrow ? (width - 16) / 2 : (width - 32) / 3;
          const table = (x, y, name, values, lookFor) => <g><Head x={x} y={y}>{name}</Head>
            {rows.map(([label, key], index) => <g key={key}><Text x={x} y={y + 28 + index * 38} anchor="start" tone={c.muted}>{label}</Text><Cell x={x + w - 54} y={y + 10 + index * 38} w={50} h={28} {...lookFor(key)}>{degrees(values[key])}</Cell></g>)}</g>;
          const [lx, ly] = narrow ? [4, 124] : [w + 16, 20];
          const [fx, fy] = narrow ? [w + 12, 20] : [2 * w + 28, 20];
          const logW = narrow ? width - 8 : w;
          return <>
            {table(4, 20, 'memory', state.memory, key => ({ tone: key === 'A' && moment < 3 ? tone.row : tone.change }))}
            {cut && <Cross x={w - 24} y={64} size={20} />}
            <Head x={lx} y={ly}>log</Head>
            {state.log.map((record, index) => <g key={record.at}><Cell x={lx} y={ly + 10 + index * 34} w={logW} h={28} tone={record.durable ? tone.good : tone.change} dash={record.durable ? undefined : '4 3'}>{record.at}  {record.text}</Cell>
              {cut && !record.durable && <Cross x={lx + logW - 14} y={ly + 24 + index * 34} size={7} />}</g>)}
            {table(fx, fy, 'data file', state.file, key => ({ tone: state.file[key] === (key === 'A' ? 10 : null) ? tone.row : key === 'A' && moment < 5 ? tone.change : tone.good }))}
            <g opacity={cut ? 1 : 0.65}>{(() => { const y = narrow ? 296 : 190; return <><line x1="4" x2={width - 4} y1={y} y2={y} stroke={c.axis} strokeDasharray="4 4" />
              <Head x={4} y={y + 22}>{cut ? 'readers after the restart' : 'readers after a restart: cut the power'}</Head>
              {cut && rows.map(([label, key], index) => <g key={key}><Text x={4 + index * width / 2} y={y + 53} anchor="start" tone={c.muted}>{label}</Text><Cell x={4 + index * width / 2 + 76} y={y + 34} w={48} h={28} strong tone={(key === 'B' && broken) ? tone.stop : tone.good}>{degrees(state.restarted[key])}</Cell></g>)}</>; })()}</g>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <Legend items={[['Changed value', tone.change, 'band'], ['Safe', tone.good, 'band'], ['Unchanged', tone.row, 'band'], ['Not safe yet', tone.change, 'dashed']]} />
    <ControlGroup title="Moment and failure">
      <Slider name="Moment" min={0} max={5} value={moment} format={value => `${value + 1} of 6`} onChange={setMoment} />
      <ChipToggle label="Cut the power now" checked={cut} onChange={setCut} />
      <ChipToggle label="T1 is told before its flush" checked={replyEarly} onChange={setReplyEarly} />
    </ControlGroup>
  </Bench>;
}

export function PoolLab() {
  const [size, setSize] = useState(2);
  const [hold, setHold] = useState(40);
  const requests = poolSchedule({ size, hold, count: 10 });
  const longest = Math.max(...requests.map(({ waits }) => waits));
  const waiting = requests.filter(({ waits }) => waits > 0).length;
  return <Bench caption="Ten requests arrive 10 ms apart. A request that finds every connection busy waits its turn. The number in a bar is the connection it uses."
    items={[['Requests that wait', `${waiting} of 10`], ['Longest wait', longest + ' ms'], ['Last answer at', requests.at(-1).ends + ' ms']]}
    result={waiting === 0 ? 'A connection is always free, so nobody waits.' : `The pool can start ${size} request${size > 1 ? 's' : ''} every ${hold} ms, while ${(hold / 10).toFixed(0)} arrive in that time. ${hold / 10 > size ? 'The queue grows with every request.' : 'The pool keeps up.'}`}>
    <PlotStage formula={`${size} connection${size > 1 ? 's' : ''}, held for ${hold} ms`} status={longest ? `up to ${longest} ms wait` : 'no waiting'} tone={longest > 100 ? 'danger' : longest ? 'signal' : 'success'}>
      <Drawing height={300} label={requests.map(({ id, waits, connection }) => `Request ${id} waits ${waits} ms for connection ${connection + 1}`).join('. ')}>
        {width => <FigurePlot x={30} y={30} w={width - 52} h={220} xDomain={[0, 600]} yDomain={[10, 0]} xTicks={[0, 200, 400, 600]} yTicks={[]} xLabel="Time (ms)">{(px, py) => <>
          <Text x={4} y={18} anchor="start">request</Text>
          {requests.map(({ id, arrives, starts, ends, connection }, index) => <g key={id}>
            <Text x={24} y={py(index) + 16} anchor="end" tone={c.muted}>{id}</Text>
            {starts > arrives && <rect x={px(arrives)} y={py(index) + 7} width={px(starts) - px(arrives)} height="8" fill={tone.limit} fillOpacity=".35" stroke={tone.limit} />}
            <rect x={px(starts)} y={py(index) + 2} width={px(ends) - px(starts)} height="18" fill={tone.row} fillOpacity=".3" stroke={tone.row} strokeWidth="1.6" />
            {px(ends) - px(starts) > 14 && <Text x={(px(starts) + px(ends)) / 2} y={py(index) + 16} halo="none">{connection + 1}</Text>}
          </g>)}
        </>}</FigurePlot>}
      </Drawing>
    </PlotStage>
    <Legend items={[['Waiting', tone.limit, 'band'], ['Using a connection', tone.row, 'band']]} />
    <ControlGroup title="The pool">
      <Slider name="Connections" min={1} max={6} value={size} onChange={setSize} />
      <Slider name="Each request holds one for" min={10} max={60} step={10} value={hold} format={value => value + ' ms'} onChange={setHold} />
    </ControlGroup>
  </Bench>;
}
