import React, { useState } from 'react';
import { eventLoopTrace, queueTrace } from './models.js';
import { scopeTrace } from './timelines.js';
import { c, Cross, FigurePlot, Label, Mark, Moment, Note, Places, Segmented, Select, Slider, Slot, Span, StepLab, tone, useSteps } from './parts.jsx';

export function QueueLab() {
  const [capacity, setCapacity] = useState(8);
  const [offered, setOffered] = useState(6);
  const [service, setService] = useState(4);
  const { at, setIndex } = useSteps(4);
  const trace = queueTrace({ capacity, offered, service, seconds: 8 });
  const steps = [{ message: 'The queue starts empty.' }, ...trace.map((row, k) => ({ message: `Second ${k + 1}: the writer takes ${row.completed}. Of ${offered} offer${offered === 1 ? '' : 's'}, ${row.admitted} ${row.admitted === 1 ? 'gets' : 'get'} in${row.rejected ? ` and ${row.rejected} ${row.rejected === 1 ? 'is' : 'are'} refused` : ''}. ${row.queued} ${row.queued === 1 ? 'waits' : 'wait'} at the end.` }))];
  const index = at(steps);
  const now = index ? trace[index - 1] : { queued: 0, rejected: 0 };
  const total = key => trace.slice(0, index).reduce((sum, row) => sum + row[key], 0);
  return <StepLab inset={0.04} title="A queue with a limit" status={`${now.queued} of ${capacity} ${capacity === 1 ? 'place' : 'places'}`} height={w => 220 + Math.ceil(24 / Math.floor((w - 16) / 26)) * 34} steps={steps} index={index} onStep={setIndex}
    label={`Second ${index}. Places taken: ${now.queued} of ${capacity}. Offers refused so far: ${total('rejected')}.`}
    draw={w => {
      const rows = Math.ceil(24 / Math.floor((w - 16) / 26));
      const top = 28 + rows * 34 + 38;
      return <>
        <Mark x={8} y={18} anchor="start">Places in the queue</Mark>
        <Places x={8} y={28} w={w - 16} items={Array.from({ length: capacity }, (_, k) => ({ v: '', tone: k < now.queued ? tone.a : tone.rest, strong: k < now.queued, dash: k >= now.queued }))} />
        <FigurePlot x={38} y={top} w={w - 50} h={106} xDomain={[0, 8]} yDomain={[0, 27]} xTicks={[0, 2, 4, 6, 8]} yTicks={[0, 12, 24]} yLabel="waiting" xLabel="seconds">{(px, py) => <>
          <line x1={px(0)} x2={px(8)} y1={py(capacity)} y2={py(capacity)} stroke={tone.hold} strokeWidth="2.2" strokeDasharray="6 4" />
          {trace.slice(0, index).map((row, k) => <g key={k}><rect x={px(k) + 1.5} y={py(row.queued)} width={px(1) - px(0) - 3} height={py(0) - py(row.queued)} fill={tone.a} fillOpacity=".35" stroke={tone.a} strokeWidth="1.5" />{row.rejected > 0 && <Cross x={px(k + 0.5)} y={py(capacity) - 9} size={4.5} />}</g>)}
        </>}</FigurePlot>
      </>;
    }}
    legend={[['waiting', tone.a], ['limit', tone.hold, 'dashed'], ['cross: offers refused', tone.bad]]}
    metrics={[['Accepted so far', total('admitted')], ['Written so far', total('completed')], ['Refused so far', total('rejected')], ['Waiting now', now.queued]]}
    caption="In each second the writer first takes records that were already waiting. Then the new offers arrive. A refused offer is not tried again.">
    <Slider name="Places in the queue" value={capacity} onChange={setCapacity} min={1} max={24} />
    <Slider name="Offers each second" value={offered} onChange={setOffered} min={0} max={12} />
    <Slider name="Records the writer can take each second" value={service} onChange={setService} min={0} max={12} />
  </StepLab>;
}

const jobs = { packet: 'packet task', timer: 'timer task', reaction: 'reaction', 'nested reaction': 'second reaction' };
function loopSteps(frames) {
  return frames.map((frame, k) => {
    const before = frames[k - 1];
    const name = jobs[frame.active];
    if (!before) return { ...frame, message: 'The packet task is ready. The thread is free.' };
    if (frame.active === 'Idle') return { ...frame, message: 'Both lists are empty. The thread is free again.' };
    if (frame.active.startsWith('Parse')) return { ...frame, message: `The packet task is still parsing (${frame.active.slice(-1)} of 4). Nothing else can run.` };
    const events = [];
    if (frame.output.length > before.output.length) events.push(`prints “${frame.output.at(-1)}”`);
    if (frame.tasks.length > before.tasks.length) events.push(`adds the ${jobs[frame.tasks.at(-1)]} to the ready tasks`);
    if (frame.microtasks.length > before.microtasks.length) events.push(`adds the ${jobs[frame.microtasks.at(-1)]} to the microtasks`);
    if (!events.length) return { ...frame, message: frame.active in { packet: 1, timer: 1 } ? `The loop takes the ${name} from the ready tasks.` : `The running job has ended. The loop empties the microtasks first, so the ${name} runs.` };
    return { ...frame, message: `The ${name} ${events.join(' and ')}.` };
  });
}
export function EventLoopLab() {
  const [scenario, setScenario] = useState('default');
  const { at, setIndex } = useSteps(4);
  const steps = loopSteps(eventLoopTrace(scenario));
  const index = at(steps);
  const { active, tasks, microtasks, output } = steps[index];
  const parsing = active.startsWith('Parse');
  const running = parsing ? 'packet' : active;
  const micro = running.includes('reaction');
  return <StepLab title="One thread, two lists" status={active === 'Idle' ? 'thread free' : 'thread busy'} height={280} steps={steps} index={index} onStep={setIndex}
    label={`Running: ${active}. Ready tasks: ${tasks.join(', ') || 'none'}. Microtasks: ${microtasks.join(', ') || 'none'}.`}
    draw={w => {
      const box = Math.min(150, (w - 20) / 2);
      const list = (x, title, items, color) => <g><Mark x={x + box / 2} y={102}>{title}</Mark>{[0, 1].map(k => <Slot key={k} x={x} y={112 + k * 32} w={box} h={28} mono={false} tone={items[k] ? color : tone.rest} strong={Boolean(items[k])} dash={!items[k]}>{items[k] ? jobs[items[k]] : ''}</Slot>)}</g>;
      return <>
        <Mark x={w / 2} y={18}>on the thread now</Mark><Slot x={w / 2 - 85} y={28} w={170} h={40} mono={false} size={14} tone={active === 'Idle' ? tone.rest : parsing ? tone.bad : micro ? tone.hold : tone.a} strong={active !== 'Idle'} dash={active === 'Idle'}>{active === 'Idle' ? 'nothing' : parsing ? 'packet task: parsing' : jobs[active]}</Slot>
        {list(8, 'ready tasks', tasks, tone.a)}{list(w - 8 - box, 'microtasks', microtasks, tone.hold)}
        <Mark x={8} y={198} anchor="start">printed so far</Mark>{output.length ? output.map((line, k) => <Label key={k} x={w < 400 ? 8 + (k % 2) * (w / 2) : 8 + (k % 3) * (w / 3)} y={220 + Math.floor(k / (w < 400 ? 2 : 3)) * 20} anchor="start" size={13} mono={w >= 400} weight={500}>{`${k + 1} ${line}`}</Label>) : <Note x={8} y={220} anchor="start">nothing yet</Note>}
      </>;
    }}
    legend={[['task', tone.a], ['microtask', tone.hold], ...(scenario === 'blocking' ? [['parsing: the thread is held', tone.bad]] : [])]}
    caption="The loop runs one task, then every microtask, then the next task. Drawing the page and the delay of a real timer are left out.">
    <Select name="Packet handler" value={scenario} onChange={setScenario} options={[['default', 'Promise and timer'], ['nested', 'A reaction that adds another'], ['blocking', 'A long parse in the packet task']]} />
  </StepLab>;
}

const policies = [['scope', 'Ask it to stop and wait'], ['ask', 'Ask it to stop, do not wait'], ['all', 'Do nothing']];
export function ScopeLab() {
  const [policy, setPolicy] = useState('scope');
  const [failAt, setFailAt] = useState(300);
  const [cleanup, setCleanup] = useState(200);
  const { southWork, southEnd, heard, unowned, asked } = scopeTrace(policy, failAt, cleanup);
  return <StepLab title="North fails while South still works" status={unowned ? `${unowned} ms with no owner` : 'nothing left running'} height={222}
    label={`North fails at ${failAt} milliseconds. South ends at ${southEnd}. The caller hears at ${heard}.`}
    draw={w => {
      const x = 58;
      const px = t => x + t * (w - x - 12) / 1200;
      const row = k => 34 + k * 44;
      const span = (k, from, to, color, text, props) => to > from && <Span x={px(from) + 0.5} y={row(k)} w={Math.max(2, px(to) - px(from) - 1)} color={color} {...props}>{px(to) - px(from) > text.length * 7.4 + 4 ? text : ''}</Span>;
      return <>
        {['caller', 'North', 'South'].map((name, k) => <Label key={name} x={x - 8} y={row(k) + 18} anchor="end" size={13}>{name}</Label>)}
        {span(0, 0, heard, tone.rest, 'waits', { wait: true })}{span(0, heard, 1200, tone.good, 'goes on')}
        {span(1, 0, failAt, tone.a, 'fetches')}<Cross x={px(failAt) + 8} y={row(1) + 13} />
        {span(2, 0, southWork, tone.b, 'fetches')}{asked && span(2, southWork, southEnd, tone.hold, 'cleans up')}
        {unowned > 0 && <path d={`M${px(heard)} ${row(2) + 32}v5H${px(southEnd)}v-5`} fill="none" stroke={tone.bad} strokeWidth="2.4" />}
        <Moment x={px(heard)} y1={24} y2={row(1) + 30} color={tone.good}>{heard > 1000 || heard < 200 ? '' : 'caller hears'}</Moment>
        {[0, 400, 800, 1200].map(t => <Label key={t} x={px(t)} y={row(2) + 58} anchor={t === 1200 ? 'end' : 'middle'} size={13} weight={500} mono tone={c.muted}>{t}</Label>)}<Note x={(x + w) / 2} y={row(2) + 76}>milliseconds</Note>
      </>;
    }}
    legend={[['North', tone.a], ['South', tone.b], ['cleaning up', tone.hold], ['caller hears', tone.good, 'dashed'], ...(unowned ? [['running with no owner', tone.bad]] : [])]}
    metrics={[['Caller hears of the failure', `${heard} ms`], ['South has ended', `${southEnd} ms`], ['A shared file can be reused', `${Math.max(southEnd, failAt)} ms`]]}
    caption="South would need 800 ms if nobody stopped it. It notices the request at once here. A task that ignores the request can take much longer.">
    <Segmented label="When North fails" value={policy} onChange={setPolicy} options={policies} />
    <Slider name="North fails at" value={failAt} min={100} max={700} step={50} onChange={setFailAt} format={v => `${v} ms`} />
    {policy !== 'all' && <Slider name="South needs to clean up" value={cleanup} min={0} max={500} step={50} onChange={setCleanup} format={v => `${v} ms`} />}
  </StepLab>;
}
