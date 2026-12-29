import React, { useState } from 'react';
import { executionTimeline, occupancy, scaling, spanBound } from './models.js';
import { graphs, poolTrace, runtimeTrace, scheduleGraph } from './timelines.js';
import { c, ChipToggle, Curve, FigurePlot, Knot, Label, Link, Mark, Moment, Note, Segmented, Slider, Slot, Span, StepLab, tone, useSteps } from './parts.jsx';

const names = { A: tone.a, B: tone.b };

function executionSteps(frames) {
  return [{ message: 'Nothing has run yet. A has 2 ms of work, a 3 ms wait and 1 ms more work. B only calculates.' }, ...frames.map(({ running, waiting }, k) => {
    const next = !running.includes('A') && !waiting && frames.slice(k + 1).some(f => f.running.includes('A')) ? ' A is ready but has no core.' : '';
    const ready = !running.includes('B') && frames.slice(k + 1).some(f => f.running.includes('B')) ? ' B is ready but has no core.' : '';
    const who = running.length === 2 ? 'A and B both run, on two cores.' : running.length ? `${running[0]} runs.` : 'No thread can run.';
    return { message: `From ${k} to ${k + 1} ms: ${who}${waiting ? ' A waits for its data.' : ''}${next}${ready}` };
  })];
}

export function ExecutionLab() {
  const [cores, setCores] = useState(1);
  const [work, setWork] = useState(3);
  const frames = executionTimeline(cores, work);
  const steps = executionSteps(frames);
  const { at, setIndex } = useSteps(5);
  const index = at(steps);
  const shown = frames.slice(0, index);
  // With a core each, both threads stay on their own core.
  const on = ({ running }, core) => cores === 1 ? running[0] : running.find(job => job === 'AB'[core]);
  const later = (job, k) => frames.slice(k).some(f => f.running.includes(job));
  return <StepLab title={cores === 1 ? 'Two threads share one core' : 'Two threads on two cores'} status={`${index} of ${frames.length} ms`} height={184 + (cores - 1) * 36} steps={steps} index={index} onStep={setIndex}
    label={`Threads A and B on ${cores} ${cores === 1 ? 'core' : 'cores'}. ${steps[index].message}`}
    draw={w => {
      const x = 66;
      const cell = (w - x - 6) / 10;
      const box = (k, y, color, props, text) => <Span key={k + '-' + y} x={x + k * cell + 1} y={y} w={cell - 2} color={color} {...props}>{text}</Span>;
      return <>
        {['A', 'B'].map((job, r) => <g key={job}><Label x={x - 8} y={36 + r * 36} anchor="end" size={13}>{`thread ${job}`}</Label>{shown.map((f, k) => f.running.includes(job) ? box(k, 18 + r * 36, names[job], { strong: true }) : job === 'A' && f.waiting ? box(k, 18 + r * 36, tone.rest, { wait: true }) : later(job, k) ? box(k, 18 + r * 36, tone.hold, {}) : null)}</g>)}
        {Array.from({ length: cores }, (_, r) => <g key={r}><Label x={x - 8} y={120 + r * 36} anchor="end" size={13}>{`core ${r}`}</Label>{shown.map((f, k) => on(f, r) ? box(k, 102 + r * 36, names[on(f, r)], { strong: true }, on(f, r)) : box(k, 102 + r * 36, tone.rest, { wait: true }))}</g>)}
        {Array.from({ length: 6 }, (_, k) => <Label key={k} x={x + k * 2 * cell} y={cores * 36 + 118} size={13} weight={500} mono anchor={k === 5 ? 'end' : 'middle'} tone={c.muted}>{k * 2}</Label>)}
        <Note x={x + 5 * cell} y={cores * 36 + 137}>milliseconds</Note>
      </>;
    }}
    legend={[['A runs', tone.a], ['B runs', tone.b], ['ready, no core', tone.hold], ['waiting or idle', tone.rest, 'dashed']]}
    metrics={[['Both finished after', `${frames.length} ms`], ['Time with both on a core', `${frames.filter(f => f.running.length > 1).length} ms`], ['Time with no thread running', `${frames.filter(f => !f.running.length).length} ms`]]}
    caption="The scheduler changes between ready threads every millisecond, and changing costs nothing here. The core rows show which thread has the core.">
    <Segmented label="Cores" value={cores} onChange={setCores} options={[[1, 'One core'], [2, 'Two cores']]} />
    <Slider name="Calculation in thread B" value={work} min={1} max={5} onChange={setWork} format={v => `${v} ms`} />
  </StepLab>;
}

const percent = value => `${(value * 100).toFixed(value < 0.1 && value > 0 ? 1 : 0)}%`;

export function ScalingLab() {
  const [question, setQuestion] = useState('fixed');
  const [cores, setCores] = useState(16);
  const [parallel, setParallel] = useState(0.9);
  const [serial, setSerial] = useState(0.1);
  const [overhead, setOverhead] = useState(0);
  const [rate, setRate] = useState(500);
  const [stay, setStay] = useState(40);
  if (question === 'flight') {
    const mean = occupancy(rate, stay / 1000);
    const gap = 1000 / rate;
    const window = 250;
    const now = 150;
    const first = Math.ceil((now - stay) / gap + 1e-9);
    const crossing = Array.from({ length: Math.max(0, Math.ceil(now / gap - 1e-9) - first) + 1 }, (_, k) => (first + k) * gap).filter(t => t <= now && t + stay > now);
    const shown = crossing.slice(0, 40);
    return <StepLab inset={0.04} title="How many are inside at one moment?" status={`${mean.toFixed(1)} on average`} height={218}
      label={`${rate} observations a second stay ${stay} milliseconds each. Average number inside: ${mean.toFixed(1)}.`}
      draw={w => {
        const x = 12;
        const px = t => x + t * (w - 24) / window;
        const row = Math.min(12, 150 / Math.max(1, shown.length));
        return <>
          {shown.map((t, k) => <rect key={k} x={px(t)} y={24 + k * row} width={px(t + stay) - px(t)} height={Math.max(1.5, row - 1.5)} fill={tone.a} fillOpacity=".4" stroke={tone.a} strokeWidth={row > 5 ? 1 : 0.4} />)}
          {!shown.length && <Note x={12} y={104} anchor="start">nobody is inside just then</Note>}
          <Moment x={px(now)} y1={20} y2={178} color={tone.hold}>one moment</Moment>
          <line x1={px(0)} x2={px(window)} y1={182} y2={182} stroke={c.axis} strokeWidth="1.4" />{[0, 50, 100, 150, 200, 250].map(t => <Label key={t} x={px(t)} y={198} size={13} weight={500} mono anchor={t === 0 ? 'start' : t === window ? 'end' : 'middle'} tone={c.muted}>{t}</Label>)}<Note x={w / 2} y={214}>milliseconds</Note>
        </>;
      }}
      legend={[['one observation, from entering to leaving', tone.a]]}
      metrics={[['Entering and leaving', `${rate} a second`], ['Time inside', `${stay} ms`], ['Inside on average', mean.toFixed(1)]]}
      caption={`The bars are the observations that are inside at the marked moment${crossing.length > shown.length ? '. Only the first 40 are drawn' : ''}. They arrive at even gaps here. Real arrivals bunch up, so the largest number inside can be far above the average.`}>
      <Questions value={question} onChange={setQuestion} />
      <Slider name="Observations each second" value={rate} onChange={setRate} min={50} max={1200} step={50} />
      <Slider name="Time inside" value={stay} onChange={setStay} min={5} max={100} step={5} format={v => `${v} ms`} />
    </StepLab>;
  }
  const fixed = question === 'fixed';
  const at = n => scaling({ cores: n, parallel, scaledSerial: serial, overhead })[fixed ? 'fixed' : 'scaled'];
  const points = Array.from({ length: 64 }, (_, k) => [k + 1, at(k + 1)]);
  const value = at(cores);
  const ceiling = scaling({ cores, parallel, scaledSerial: serial, overhead }).ceiling;
  const best = points.reduce((a, b) => b[1] > a[1] + 1e-9 ? b : a);
  // The scale depends on the split of the work only, so that an extra cost shows as a lower curve.
  const top = fixed ? Math.max(4, Math.ceil(Math.min(64, ceiling) / 4) * 4) : 64;
  const one = fixed ? 100 : 100 * (serial + cores * (1 - serial));
  const many = fixed ? 100 / value : 100;
  const before = fixed ? 100 * (1 - parallel) : 100 * serial;
  const extra = fixed ? 100 * overhead * (cores - 1) : 0;
  const same = Math.abs(value - 1) < 1e-9;
  const speed = same ? 'same speed' : `${value.toFixed(2)} times as fast`;
  return <StepLab title={fixed ? 'The same batch on more cores' : 'Batch size in a fixed time'} status={speed} height={330}
    label={`${cores} ${cores === 1 ? 'core' : 'cores'} on ${fixed ? 'a fixed batch' : 'a batch sized for a fixed time'}: ${same ? 'the same speed as one core' : `${speed} as one core`}.`}
    draw={w => {
      const margin = Math.ceil(w * 0.04);
      const x = 62 + margin;
      const scale = (w - x - margin) / Math.max(one, many);
      // Leave six units around the end points so the marker fits even at the lowest speed.
      const plotWidth = w - 2 * margin - 36;
      const pad = 6 * 63 / (plotWidth - 12);
      const bar = (y, from, length, color, text, wait) => length * scale > 0.5 && <Span x={x + from * scale} y={y} w={Math.max(1, length * scale - 1)} color={color} wait={wait}>{length * scale > String(text ?? '').length * 7.4 + 6 ? text : ''}</Span>;
      return <>
        <Label x={x - 8} y={30} anchor="end" size={13}>1 core</Label>{bar(12, 0, before, tone.hold)}{bar(12, before, one - before, tone.a, 'can be shared')}
        <Label x={x - 8} y={66} anchor="end" size={13}>{`${cores} ${cores === 1 ? 'core' : 'cores'}`}</Label>{bar(48, 0, before, tone.hold)}{bar(48, before, many - before - extra, tone.a, 'shared')}{bar(48, many - extra, extra, tone.bad)}
        <Note x={w / 2} y={94}>{`${many.toFixed(0)} against ${one.toFixed(0)} units of time`}</Note>
        <Mark x={w - margin} y={122} anchor="end">{value.toFixed(2)}×</Mark>
        <FigurePlot x={margin + 30} y={132} w={plotWidth} h={148} xDomain={[1 - pad, 64 + pad]} yDomain={[-top * 0.05, top * 1.05]} xTicks={[1, 16, 32, 48, 64]} yTicks={[0, top / 2, top]} xLabel="cores" yLabel="speed vs one core">{(px, py) => <>
          {fixed && ceiling <= top && <line x1={px(1)} x2={px(64)} y1={py(ceiling)} y2={py(ceiling)} stroke={tone.hold} strokeWidth="2" strokeDasharray="6 4" />}
          <Curve points={points} px={px} py={py} tone={tone.a} /><circle cx={px(cores)} cy={py(value)} r="5.5" fill={tone.a} />
        </>}</FigurePlot>
      </>;
    }}
    legend={[['one core only', tone.hold], ['can be shared', tone.a], ...(extra ? [['cost of extra cores', tone.bad]] : []), ...(fixed && ceiling <= top ? [['limit without extra cost', tone.hold, 'dashed']] : [])]}
    metrics={[['Speed against one core', `${value.toFixed(2)} times`], ['Best in this range', `${best[0]} ${best[0] === 1 ? 'core' : 'cores'}`], ...(fixed ? [['Limit without extra cost', Number.isFinite(ceiling) ? ceiling.toFixed(1) : 'none']] : [['Work compared with one share', (one / 100).toFixed(1)]])]}
    caption={fixed ? 'The bars compare the time on one core with the time on the chosen number. The curve shows the same comparison for 1 to 64 cores.' : 'The time stays fixed. Each extra core adds only as much work as it can do during the parallel part. If all the work is serial, the batch stays the same size. The upper bar shows how long one core would take for this batch.'}>
    <Questions value={question} onChange={setQuestion} />
    <Slider name="Cores" value={cores} onChange={setCores} min={1} max={64} />
    {fixed ? <><Slider name="Share of the work that can be split" value={parallel} onChange={setParallel} min={0} max={1} step={0.05} format={percent} />
      <Slider name="Extra cost of each added core" value={overhead} onChange={setOverhead} min={0} max={0.05} step={0.005} format={percent} /></>
      : <Slider name="Share of the time that is not split" value={serial} onChange={setSerial} min={0} max={1} step={0.05} format={percent} />}
  </StepLab>;
}
function Questions({ value, onChange }) {
  return <Segmented label="Question" value={value} onChange={onChange} options={[['fixed', 'Same batch'], ['scaled', 'Larger batch'], ['flight', 'Work in flight']]} />;
}

const runners = [['lock', 'Threads with the lock'], ['free', 'Threads without it'], ['process', 'Processes']];
export function RuntimeLab() {
  const [runner, setRunner] = useState('lock');
  const [work, setWork] = useState('calculate');
  const [workers, setWorkers] = useState(2);
  const [size, setSize] = useState(20);
  const [send, setSend] = useState(4);
  const { lanes, elapsed } = runtimeTrace({ runner, work, workers, size, send });
  const alone = 4 * size;
  const most = Math.max(alone, elapsed);
  const left = 68;
  const across = w => (w - left - 16) / most;
  const worked = lanes.flat().filter(s => s.kind !== 'send');
  const tight = w => Math.min(...worked.map(s => s.to - s.from)) * across(w) < 13;
  const pitch = w => tight(w) ? 48 : 36;
  const tick = [5, 10, 20, 40, 80].find(step => most / step <= 5);
  return <StepLab title={runners.find(([id]) => id === runner)[1]} status={`${elapsed} ms`} height={w => 110 + workers * pitch(w)}
    label={`Four tasks of ${size} milliseconds on ${workers} ${workers === 1 ? 'worker' : 'workers'}. Finished after ${elapsed} milliseconds.`}
    draw={w => {
      const x = left;
      const px = t => x + t * across(w);
      const row = pitch(w);
      const top = tight(w) ? 26 : 18;
      const bottom = 20 + workers * row;
      return <>
        {lanes.map((spans, r) => <g key={r}><Label x={x - 8} y={top + 18 + r * row} anchor="end" size={13}>{`worker ${r + 1}`}</Label><line x1={x} x2={px(most)} y1={top + 26 + r * row} y2={top + 26 + r * row} stroke={c.grid} />{spans.map((s, k) => <Span key={k} x={px(s.from) + 0.5} y={top + r * row} w={Math.max(1, px(s.to) - px(s.from) - 1)} color={s.kind === 'send' ? tone.hold : s.kind === 'wait' ? tone.rest : [tone.a, tone.b][s.task % 2]} wait={s.kind === 'wait'}>{s.kind !== 'send' && !tight(w) ? s.task + 1 : ''}</Span>)}
          {tight(w) && spans.filter((s, k) => s.kind !== 'send' && spans.findIndex(other => other.kind !== 'send' && other.task === s.task) === k).map(s => <Label key={s.task} x={px((s.from + s.to) / 2)} y={top - 5 + r * row} size={13}>{s.task + 1}</Label>)}</g>)}
        <Moment x={px(elapsed)} y1={14} y2={bottom} color={tone.good} />
        <line x1={x} x2={px(most)} y1={bottom + 2} y2={bottom + 2} stroke={c.axis} strokeWidth="1.4" />{Array.from({ length: Math.floor(most / tick) + 1 }, (_, k) => k * tick).map(t => <g key={t}><line x1={px(t)} x2={px(t)} y1={bottom + 2} y2={bottom + 7} stroke={c.axis} strokeWidth="1.4" /><Label x={px(t)} y={bottom + 21} size={13} weight={500} mono tone={c.muted}>{t}</Label></g>)}<Note x={x + (w - x) / 2} y={bottom + 38}>milliseconds</Note>
      </>;
    }}
    legend={[...(work === 'wait' ? [['waiting for a reply', tone.rest, 'dashed']] : [['calculating, with the task number', tone.a]]), ...(runner === 'process' ? [['sending the task', tone.hold]] : []), ['all finished', tone.good, 'dashed']]}
    metrics={[['One thread alone', `${alone} ms`], ['This choice', `${elapsed} ms`], ['Speed against one thread', `${(alone / elapsed).toFixed(2)} times`]]}
    caption="Four equal tasks. The number of a task stands in its boxes, or above its first box if the boxes are narrow. Each worker has a core of its own if it is allowed to use it. Starting the workers, copying results back and switching between threads cost nothing here.">
    <Segmented label="Run the tasks in" value={runner} onChange={setRunner} options={runners} />
    <Segmented label="Each task" value={work} onChange={setWork} options={[['calculate', 'Calculates'], ['wait', 'Waits for a station']]} />
    <Slider name="Workers" value={workers} min={1} max={4} onChange={setWorkers} />
    <Slider name="Length of a task" value={size} min={5} max={40} step={5} onChange={setSize} format={v => `${v} ms`} />
    {runner === 'process' && <Slider name="Cost of sending a task" value={send} min={0} max={20} step={2} onChange={setSend} format={v => `${v} ms`} />}
  </StepLab>;
}

const layout = { tiles: { read: [0.1, 0.5], A: [0.4, 0.2], B: [0.4, 0.8], merge: [0.72, 0.5] }, phases: { read: [0.1, 0.5], A: [0.4, 0.12], B: [0.4, 0.5], C: [0.4, 0.88], merge: [0.72, 0.5] } };
export function SpanLab() {
  const [graph, setGraph] = useState('tiles');
  const [cores, setCores] = useState(1);
  const [show, setShow] = useState(true);
  const { placed, path, work, span, elapsed } = scheduleGraph(graph, cores);
  const bound = graph === 'tiles' ? spanBound(cores) : Math.max(work / cores, span);
  const nodes = graphs[graph];
  const by = Object.fromEntries(nodes.map(([id, time]) => [id, time]));
  const onPath = id => show && path.includes(id);
  return <StepLab title={graph === 'tiles' ? 'Read, filter two tiles, merge' : 'Three phases of different length'} status={`${elapsed} ms`} height={190 + cores * 34 + 42}
    label={`${cores} ${cores === 1 ? 'core finishes' : 'cores finish'} the graph after ${elapsed} milliseconds. The lower bound is ${bound} milliseconds.`}
    draw={w => {
      const spot = id => [layout[graph][id][0] * w * 0.95 + 10, 26 + layout[graph][id][1] * 116];
      const x = 58;
      const px = t => x + t * (w - x - 12) / 16;
      const bottom = 178 + cores * 34;
      return <>
        {nodes.flatMap(([id, , needs]) => needs.map(need => <Link key={need + id} from={spot(need)} to={spot(id)} r={18} tone={onPath(id) && onPath(need) ? tone.hold : c.axis} width={onPath(id) && onPath(need) ? 3.4 : 1.8} />))}
        {nodes.map(([id, time]) => <g key={id}><Knot x={spot(id)[0]} y={spot(id)[1]} r={18} tone={onPath(id) ? tone.hold : tone.a} strong={onPath(id)}>{time}</Knot>{['read', 'merge'].includes(id) ? <Mark x={spot(id)[0]} y={spot(id)[1] + 34}>{id}</Mark> : <Mark x={spot(id)[0] + 24} y={spot(id)[1] + (spot(id)[1] === spot('merge')[1] ? -8 : 5)} anchor="start">{id}</Mark>}</g>)}
        {Array.from({ length: cores }, (_, r) => <g key={r}><Label x={x - 8} y={192 + r * 34} anchor="end" size={13}>{`core ${r}`}</Label><line x1={x} x2={px(16)} y1={200 + r * 34} y2={200 + r * 34} stroke={c.grid} /></g>)}
        {placed.map(({ id, core, from, to }) => <Span key={id} x={px(from) + 0.5} y={174 + core * 34} w={px(to) - px(from) - 1} color={onPath(id) ? tone.hold : tone.a}>{px(to) - px(from) > id.length * 8 + 4 ? id : ''}</Span>)}
        <Moment x={px(bound)} y1={170} y2={bottom} color={tone.good} />
        <line x1={x} x2={px(16)} y1={bottom + 2} y2={bottom + 2} stroke={c.axis} strokeWidth="1.4" />{[0, 4, 8, 12, 16].map(t => <Label key={t} x={px(t)} y={bottom + 20} size={13} weight={500} mono tone={c.muted}>{t}</Label>)}<Note x={(x + w) / 2} y={bottom + 38}>milliseconds</Note>
      </>;
    }}
    legend={[...(show ? [['longest path', tone.hold]] : []), ['other tasks', tone.a], ['no schedule can finish earlier', tone.good, 'dashed']]}
    metrics={[['All work ÷ cores', `${work} ÷ ${cores} = ${Number((work / cores).toFixed(2))} ms`], ['Longest path', `${by[path[0]]} + ${by[path[1]]} + ${by[path[2]]} = ${span} ms`], ['Lower bound', `${bound} ms`]]}
    caption="The numbers in the circles are milliseconds. The lower part shows one way to place the tasks on the cores. The larger of the two limits decides the lower bound.">
    <Segmented label="Tasks" value={graph} onChange={setGraph} options={[['tiles', 'Two tiles'], ['phases', 'Three phases']]} />
    <Slider name="Cores" value={cores} min={1} max={4} onChange={setCores} />
    <ChipToggle label="Mark the longest path" checked={show} onChange={setShow} />
  </StepLab>;
}

const letter = id => 'ABCD'[id];
function poolSteps({ frames, stuck, finished }, parents) {
  return frames.map((frame, k) => {
    const last = k === frames.length - 1;
    const doing = frame.slots.filter(Boolean).map(job => job.kind === 'blocked' ? `parent ${letter(job.id)} waits for its child` : job.kind === 'child' ? `child ${letter(job.id)} runs` : job.kind === 'finish' ? `parent ${letter(job.id)} finishes` : `parent ${letter(job.id)} starts`);
    const text = doing.length ? doing.join(', ') : frame.slots.length === 1 ? 'the worker is free' : 'all workers are free';
    return { message: last && stuck ? `Time ${frame.time}: every worker holds a parent that waits. No job in the queue can start. Parents finished: ${finished} of ${parents}.` : `Time ${frame.time}: ${text}.` };
  });
}
export function PoolLab() {
  const [style, setStyle] = useState('wait');
  const [workers, setWorkers] = useState(2);
  const [parents, setParents] = useState(2);
  const trace = poolTrace(style, workers, parents);
  const steps = poolSteps(trace, parents);
  const { at, setIndex } = useSteps(0);
  const index = at(steps);
  const { frames, stuck } = trace;
  const jobTone = id => id % 2 ? tone.b : tone.a;
  // A child runs for two units in a row, which are drawn as one box.
  const again = (r, k) => k > 0 && frames[k].slots[r]?.kind === 'child' && frames[k - 1].slots[r]?.kind === 'child' && frames[k].slots[r].id === frames[k - 1].slots[r].id;
  return <StepLab inset={0.04} title={style === 'wait' ? 'Parents wait on their worker' : 'Parents hand over and leave'} status={stuck ? 'gets stuck' : `done at ${frames.at(-1).time}`} height={workers * 36 + 108} steps={steps} index={index} onStep={setIndex}
    label={`Pool of ${workers} worker${workers === 1 ? '' : 's'} and ${parents} parent${parents === 1 ? '' : 's'}. ${steps[index].message}`}
    draw={w => {
      const x = 70;
      const columns = Math.max(8, frames.length);
      const cell = (w - x - 6) / columns;
      const y = workers * 36 + 34;
      return <>
        {Array.from({ length: workers }, (_, r) => <g key={r}><Label x={x - 8} y={32 + r * 36} anchor="end" size={13}>{`worker ${r + 1}`}</Label><line x1={x} x2={w - 6} y1={40 + r * 36} y2={40 + r * 36} stroke={c.grid} />{frames.slice(0, index + 1).map(({ slots }, k) => slots[r] && !again(r, k) && <Span key={k} x={x + k * cell + 0.5} y={14 + r * 36} w={(k < index && again(r, k + 1) ? 2 : 1) * cell - 1} color={slots[r].kind === 'blocked' ? tone.rest : jobTone(slots[r].id)} wait={slots[r].kind === 'blocked'} strong={slots[r].kind === 'child'}>{letter(slots[r].id)}{slots[r].kind === 'child' ? '′' : ''}</Span>)}</g>)}
        <Label x={x - 8} y={y + 20} anchor="end" size={13}>queue</Label>{frames[index].queue.length ? frames[index].queue.map((job, k) => <Slot key={k} x={x + k * 44} y={y} w={40} tone={jobTone(job.id)} strong={job.kind === 'child'}>{letter(job.id)}{job.kind === 'child' ? '′' : ''}</Slot>) : <Note x={x} y={y + 20} anchor="start">empty</Note>}
        <Note x={w / 2} y={y + 54}>{'A′ is the child of parent A'}</Note>
      </>;
    }}
    legend={[['running', tone.a], ['held by a waiting parent', tone.rest, 'dashed']]}
    metrics={[['Parents finished now', `${frames[index].finished} of ${parents}`], ['Jobs in the queue', frames[index].queue.length], ['In the end', stuck ? 'stuck' : `all done at ${frames.at(-1).time}`]]}
    caption="A parent runs for one unit, its child for two, and the parent then needs one more unit to finish. The queue is served in order.">
    <Segmented label="After starting its child, a parent" value={style} onChange={setStyle} options={[['wait', 'Keeps its worker'], ['hand', 'Frees its worker']]} />
    <Slider name="Workers" value={workers} min={1} max={4} onChange={setWorkers} />
    <Slider name="Parents" value={parents} min={1} max={4} onChange={setParents} />
  </StepLab>;
}
