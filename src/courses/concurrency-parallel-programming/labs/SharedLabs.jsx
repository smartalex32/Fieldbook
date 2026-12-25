import React, { useState } from 'react';
import { lockTrace, raceTrace } from './models.js';
import { monitorTrace, pairTrace, peakTrace, possible } from './schedules.js';
import { c, ChipToggle, Choices, Knot, Label, Link, Mark, Note, Segmented, Select, Slot, StepLab, StepLanes, tone, useSteps } from './parts.jsx';

const guards = [['none', 'No lock'], ['each', 'A lock for each field'], ['one', 'One lock for both']];
const pairText = { W: { count: 'The writer adds 1 to the count.', sum: 'The writer adds 300 to the sum.' }, R: { count: 'The reader copies the count.', sum: 'The reader copies the sum.' } };

export function PairLab() {
  const [guard, setGuard] = useState('none');
  const [schedule, setSchedule] = useState([...'RWWR']);
  const trace = order => pairTrace(order, guard);
  const { count, sum, seen, mean, valid, holder, log, enabled } = trace(schedule);
  const change = next => { setGuard(next); setSchedule(possible(schedule, order => pairTrace(order, next))); };
  const last = log.at(-1);
  const done = schedule.filter(worker => worker === last?.worker).length;
  const waiting = ['W', 'R'].find(worker => !enabled.includes(worker) && schedule.filter(v => v === worker).length < 2);
  const said = (last ? pairText[last.worker][done === 1 ? 'count' : 'sum'] : 'Nobody has started. The station has one sample of 280 K.')
    + (waiting ? ` The ${waiting === 'W' ? 'writer' : 'reader'} has to wait for the lock.` : '') + (mean !== null ? ` The screen shows ${mean} K. ${valid ? 'This is a true mean.' : 'No set of samples has this mean.'}` : '');
  return <StepLab title="A count and a sum that belong together" status={mean === null ? 'reader not finished' : `shows ${mean} K`} height={222}
    label={`Station pair: count ${count}, sum ${sum}. ${said}`}
    draw={w => {
      const x = 62;
      const half = (w - 24) / 2;
      const field = Math.min(84, (half - 4) / 2);
      const pair = (left, a, b, color) => <><Slot x={left} y={132} w={field} tone={color} mono={false} strong={a !== undefined}>{a === undefined ? '' : `count ${a}`}</Slot><Slot x={left + field + 4} y={132} w={field} tone={color} mono={false} strong={b !== undefined}>{b === undefined ? '' : `sum ${b}`}</Slot></>;
      return <>
        {[['writer', 0], ['reader', 1]].map(([name, r]) => <Label key={name} x={x - 8} y={33 + r * 40} anchor="end" size={13}>{name}</Label>)}
        <StepLanes x={x} y={14} w={w - x - 6} lanes={[['W', tone.a], ['R', tone.b]]} log={log} columns={4} row={40} />
        <Mark x={8} y={120} anchor="start">the station</Mark>{pair(8, count, sum, tone.a)}
        <Mark x={16 + half} y={120} anchor="start">copy of the reader</Mark>{pair(16 + half, seen.count, seen.sum, tone.b)}
        <Mark x={w / 2} y={190} color={mean === null ? c.ink : valid ? tone.good : tone.bad}>{mean === null ? 'the reader needs both fields' : `${seen.sum} ÷ ${seen.count} = ${mean} K`}</Mark>
        <Note x={w / 2} y={212}>{guard !== 'one' ? guard === 'each' ? 'each lock is free again after one step' : 'nobody has to wait' : holder ? `the ${holder === 'W' ? 'writer' : 'reader'} holds the lock` : 'the lock is free'}</Note>
      </>;
    }}
    legend={[['writer', tone.a], ['reader', tone.b]]}
    caption="The writer adds a sample of 300 K to one sample of 280 K. The true mean is 280 K before the change and 290 K after it. The boxes show in order what the writer adds and what the reader copies.">
    <p className="step-kit-said" role="status">{said}</p>
    <Choices names={{ W: 'Step writer', R: 'Step reader' }} enabled={enabled} schedule={schedule} onChange={setSchedule} />
    <Segmented label="Protection" value={guard} onChange={change} options={guards} />
  </StepLab>;
}

const protocols = { locks: [['opposite', 'Locks: opposite order'], ['ordered', 'Locks: same order']], race: [['split', 'Counter: read, then write'], ['atomic', 'Counter: one atomic step']] };
const traceFor = mode => order => mode === 'opposite' || mode === 'ordered' ? lockTrace(order, mode === 'ordered') : raceTrace(order, mode === 'atomic');
const laneText = step => {
  const [worker, verb, ...rest] = step.split(' ');
  const object = rest.join(' ');
  const text = { acquires: object, waits: rest.at(-1), releases: 'free', reads: `reads ${object}`, writes: `writes ${object}`, increments: `adds: ${rest.at(-1)}` }[verb];
  return { worker, text, kind: verb === 'waits' ? 'wait' : verb === 'releases' ? 'good' : undefined };
};

export function InterleavingLab({ kind = 'locks' }) {
  const [mode, setMode] = useState(kind === 'race' ? 'split' : 'opposite');
  const [schedule, setSchedule] = useState([...'AB']);
  const state = traceFor(mode)(schedule);
  const locks = mode === 'opposite' || mode === 'ordered';
  const change = next => { setMode(next); setSchedule(possible(schedule, traceFor(next))); };
  const deadlock = locks && state.deadlock;
  const finished = !state.enabled.length && !deadlock;
  const said = deadlock ? 'Deadlock. Both threads wait for a lock held by the other.'
    : `${state.steps.length ? `${state.steps.at(-1)}. ` : 'Nothing has happened yet. '}${finished ? `Both threads finished.${locks ? '' : ` The count is ${state.count}${state.count === 2 ? '.' : ', so one addition was lost.'}`}` : `Can step: ${state.enabled.join(', ')}.`}`;
  return <StepLab title={locks ? 'Who holds a lock, and who waits' : 'Two threads add 1 to a shared count'} status={deadlock ? 'deadlock' : finished ? 'finished' : `${schedule.length} ${schedule.length === 1 ? 'step' : 'steps'}`} height={locks ? 274 : 206}
    label={locks ? state.edges.map(edge => `${edge.worker} waits for ${edge.blocker} holding ${edge.lock}`).join('. ') || 'No thread is waiting.' : `Shared count ${state.count}. A read ${state.read.A ?? 'nothing'}, B read ${state.read.B ?? 'nothing'}.`}
    draw={w => {
      const lanes = <><Label x={16} y={32} size={13}>A</Label><Label x={16} y={68} size={13}>B</Label><StepLanes x={30} y={14} w={w - 36} lanes={[['A', tone.a], ['B', tone.b]]} log={state.steps.map(laneText)} columns={locks ? Math.max(4, state.steps.length) : 4} /></>;
      if (!locks) return <>{lanes}
        <Mark x={w / 2} y={116}>shared count</Mark><Slot x={w / 2 - 34} y={126} w={68} h={38} size={17} tone={finished ? state.count === 2 ? tone.good : tone.bad : tone.hold} strong>{state.count}</Slot>
        <Note x={w / 2} y={188}>{finished ? state.count === 2 ? 'both additions are there' : 'one addition is missing' : mode === 'atomic' ? 'reading and writing are one step' : 'each thread adds 1 to what it read'}</Note></>;
      const [A, B, M1, M2] = [[w / 2 - 80, 118], [w / 2 + 80, 118], [w / 2 - 80, 208], [w / 2 + 80, 208]];
      const at = { A, B, M1, M2 };
      return <>{lanes}
        {Object.entries(state.owner).map(([lock, owner]) => owner && <Link key={lock} from={at[lock]} to={at[owner]} r={18} r2={18} tone={tone[owner.toLowerCase()]} width={3} />)}
        {state.edges.map(({ worker, lock }) => <Link key={worker} from={at[worker]} to={at[lock]} r={18} r2={26} tone={deadlock ? tone.bad : tone.rest} dash="5 4" width={2.6} />)}
        {['M1', 'M2'].map(lock => <Slot key={lock} x={at[lock][0] - 25} y={at[lock][1] - 15} w={50} tone={tone.hold} strong={Boolean(state.owner[lock])}>{lock}</Slot>)}
        <Knot x={A[0]} y={A[1]} r={18} tone={tone.a} strong>A</Knot><Knot x={B[0]} y={B[1]} r={18} tone={tone.b} strong>B</Knot>
        <Note x={w / 2} y={256}>{state.edges.length ? state.edges.map(({ worker, blocker }) => `${worker} waits for ${blocker}`).join(' and ') + (deadlock ? '' : ', but there is no circle') : 'nobody is waiting'}</Note></>;
    }}
    legend={locks ? [['held by A', tone.a], ['held by B', tone.b], ['wants', deadlock ? tone.bad : tone.rest, 'dashed']] : [['thread A', tone.a], ['thread B', tone.b]]}
    metrics={locks ? undefined : [['A has read', state.read.A ?? 'nothing'], ['B has read', state.read.B ?? 'nothing'], ['Count should end at', 2]]}
    caption={locks ? 'A box in a row names the lock that a step takes. A dashed box names a lock that the thread has to wait for. Each thread needs both locks before it can work, and frees them together. Nobody gives up a lock early.' : 'Each press runs one step of one thread. The steps never overlap, so this shows the order only, not every effect that a real data race can have.'}>
    <p className="step-kit-said" role="status">{said}</p>
    <Choices names={{ A: 'Step A', B: 'Step B' }} enabled={state.enabled} schedule={schedule} onChange={setSchedule} />
    <Select name="Protocol" value={mode} onChange={change} options={kind === 'race' ? [...protocols.race, ...protocols.locks] : [...protocols.locks, ...protocols.race]} />
  </StepLab>;
}

export function MonitorLab() {
  const [check, setCheck] = useState('while');
  const [two, setTwo] = useState(false);
  const steps = monitorTrace(check, two ? 2 : 1);
  const { at, setIndex } = useSteps(6);
  const index = at(steps);
  const { items, place, got, closed, fault } = steps[index];
  const consumerTone = { P: tone.a, C1: tone.b, C2: tone.b };
  const result = value => value === null ? 'none yet' : value === 'error' ? 'error' : value === 'closed' ? 'stopped' : `packet ${value}`;
  return <StepLab title="A queue inside a monitor" status={fault ? 'fault' : closed ? 'closed' : 'open'} height={206} steps={steps} index={index} onStep={setIndex}
    label={steps[index].message}
    draw={w => {
      const room = [w * 0.27, w * 0.4];
      const set = [w * 0.72, w * 0.27];
      const inside = Object.keys(place).find(who => place[who] === 'inside');
      const door = Object.keys(place).filter(who => place[who] === 'door');
      const asleep = Object.keys(place).filter(who => place[who] === 'asleep');
      return <>
        <Mark x={w * 0.12} y={20}>door</Mark>{door.map((who, k) => <Knot key={who} x={w * 0.12} y={62 + k * 44} r={17} tone={consumerTone[who]}>{who}</Knot>)}
        <rect x={room[0]} y={30} width={room[1]} height={122} rx="8" fill={tone.hold} fillOpacity=".08" stroke={fault ? tone.bad : tone.hold} strokeWidth="2.4" /><Mark x={room[0] + room[1] / 2} y={20} color={tone.hold}>monitor</Mark>
        {inside && <Knot x={room[0] + room[1] / 2} y={62} r={18} tone={consumerTone[inside]} strong>{inside}</Knot>}
        {[0, 1].map(k => <Slot key={k} x={room[0] + room[1] / 2 - 44 + k * 44} y={94} w={44} tone={items[k] ? tone.a : tone.rest} dash={!items[k]}>{items[k]}</Slot>)}
        <Note x={room[0] + room[1] / 2} y={143}>{closed ? 'closed' : 'open'}</Note>
        <rect x={set[0]} y={30} width={set[1]} height={122} rx="8" fill="none" stroke={tone.rest} strokeWidth="1.6" strokeDasharray="5 3" /><Mark x={set[0] + set[1] / 2} y={20}>asleep</Mark>
        {asleep.map((who, k) => <Knot key={who} x={set[0] + set[1] / 2} y={62 + k * 44} r={17} tone={consumerTone[who]} dash>{who}</Knot>)}
        <Mark x={w / 2} y={180} color={fault ? tone.bad : c.ink}>{fault ? 'nothing to take' : `${items.length} in the queue`}</Mark>
      </>;
    }}
    legend={[['producer and its packets', tone.a], ['consumers', tone.b], ['asleep or empty', tone.rest, 'dashed']]}
    metrics={[['C1 got', result(got.C1)], ['C2 got', result(got.C2)]]}
    caption="Only the thread in the middle may look at the queue or change it. The queue has room for two packets here.">
    <Segmented label="After waking, a consumer" value={check} onChange={setCheck} options={[['while', 'Looks again'], ['if', 'Takes at once']]} />
    <ChipToggle label="The producer sends two packets" checked={two} onChange={setTwo} />
  </StepLab>;
}

export function PeakLab() {
  const [method, setMethod] = useState('cas');
  const [schedule, setSchedule] = useState([...'ABB']);
  const { peak, seen, refused, log, enabled } = peakTrace(schedule, method);
  const change = next => { setMethod(next); setSchedule(possible(schedule, order => peakTrace(order, next))); };
  const said = log.at(-1)?.message ?? 'Nobody has started. The shared peak is 20.';
  const finished = !enabled.length;
  return <StepLab title="Keep the largest value" status={finished ? peak === 30 ? 'right' : 'wrong' : `${log.length} ${log.length === 1 ? 'step' : 'steps'}`} height={206}
    label={`Shared peak ${peak}. ${said}`}
    draw={w => {
      const box = Math.min(110, (w - 24) / 3);
      const gap = (w - 16 - 3 * box) / 2;
      const spot = k => 8 + k * (box + gap);
      const own = (k, worker, color) => <><Mark x={spot(k) + box / 2} y={112} color={color}>{`${worker} brings ${worker === 'A' ? 30 : 25}`}</Mark><Slot x={spot(k)} y={122} w={box} h={34} tone={color} mono={false}>{seen[worker] === null ? 'not read' : `last saw ${seen[worker]}`}</Slot></>;
      return <>
        <Label x={16} y={32} size={13}>A</Label><Label x={16} y={68} size={13}>B</Label><StepLanes x={30} y={14} w={w - 36} lanes={[['A', tone.a], ['B', tone.b]]} log={log} columns={Math.max(4, log.length)} />
        {own(0, 'A', tone.a)}{own(2, 'B', tone.b)}<Mark x={w / 2} y={112}>peak</Mark><Slot x={spot(1)} y={118} w={box} h={42} size={18} tone={finished ? peak === 30 ? tone.good : tone.bad : tone.hold} strong>{peak}</Slot>
        <Note x={w / 2} y={190}>{finished ? peak === 30 ? 'the largest value is kept' : 'the largest value has been lost' : 'the peak should end at 30'}</Note>
      </>;
    }}
    legend={[['worker A', tone.a], ['worker B', tone.b], ['refused', tone.hold]]}
    metrics={[['Shared peak', peak], ['Refused swaps', refused]]}
    caption="In the rows, a number is the peak that a worker saw, = is a value that it stored, and no is a refused swap. Comparing and swapping are a single step that no other worker can split.">
    <p className="step-kit-said" role="status">{said}</p>
    <Choices names={{ A: 'Step A', B: 'Step B' }} enabled={enabled} schedule={schedule} onChange={setSchedule} />
    <Segmented label="How a worker stores its value" value={method} onChange={change} options={[['cas', 'Compare, then swap'], ['store', 'Just store']]} />
  </StepLab>;
}
