import React, { useState } from 'react';
import { collisionOperations, traceCollisions } from './collisions.js';
import { orderFixtures, traceOrder } from './ordering.js';
import { addToRing, removeFromRing, ringFrom } from './queues.js';
import { firstCopies, longestWindow, scanRules, traceScan, traceWindow } from './scans.js';
import { Arrow, Brace, c, Caret, Cross, Knot, Label, Link, Mark, Note, Segmented, Select, Slider, Slots, StepLab, Tick, tone, useSteps } from './StepLab.jsx';

const batches = { repeat: [8, 8, 3], later: [18, 23, 18, 5, 23] };

export function ScanLab() {
  const [rule, setRule] = useState('correct');
  const [batch, setBatch] = useState('later');
  const { at, setIndex } = useSteps(3);
  const records = batches[batch];
  const steps = traceScan(records, rule);
  const index = at(steps);
  const { output, left, holds, comparisons, index: read } = steps[index];
  const wanted = firstCopies(records.slice(0, read));
  const w0 = 44;
  return <StepLab inset={0.04} title="Keep the first copy of each identifier" status={holds ? 'the rule holds' : 'the rule is broken'} height={262} steps={steps} index={index} onStep={setIndex}
    label={`Records ${records.join(', ')}. ${read} read. Output ${output.join(', ') || 'empty'}. The rule ${holds ? 'holds' : 'is broken'}. ${left} left to read`}
    draw={() => <>
      <Mark x={10} y={18} anchor="start">Records</Mark>
      <Slots x={10} y={28} w={w0} items={records.map((v, k) => ({ v, tone: k < read ? tone.rest : k === read ? tone.now : tone.data, strong: k === read }))} />
      {read < records.length ? <Caret x={10 + (read + 0.5) * w0} y={62} tone={tone.now}>next</Caret> : <Note x={10} y={82} anchor="start">all read</Note>}
      <Mark x={10} y={116} anchor="start">Output so far</Mark>
      <Slots x={10} y={126} w={w0} items={[...output, ...Array(Math.max(0, records.length - output.length)).fill(null)].map((v, k) => v === null ? { v: '', tone: tone.rest, dash: true } : { v, tone: v === wanted[k] ? tone.done : tone.wrong, strong: true })} />
      {holds ? <Tick x={18} y={176} /> : <Cross x={18} y={176} />}<Note x={34} y={181} anchor="start">{`should be ${wanted.join(', ') || 'empty'}`}</Note>
      <Mark x={10} y={218} anchor="start">{`Left to read: ${left}`}</Mark>
      {records.map((_, k) => <rect key={k} x={10 + k * w0} y={228} width={w0 - 4} height="16" rx="2" fill={k < left ? tone.aid : c.axis} fillOpacity={k < left ? 0.5 : 0.08} stroke={k < left ? tone.aid : c.axis} />)}
    </>}
    metrics={[['Comparisons', comparisons], ['Records left', left]]}
    caption="Two things must be true. The output has to be right before every step, and the number left to read has to go down on every step. Each faulty version breaks one of them.">
    <Segmented label="Version of the loop" value={rule} onChange={setRule} options={Object.entries(scanRules)} />
    <Segmented label="Records" value={batch} onChange={setBatch} options={Object.entries(batches).map(([id, values]) => [id, values.join(', ')])} />
  </StepLab>;
}

export function RingLab() {
  const [capacity, setCapacity] = useState(4);
  const [ring, setRing] = useState(() => ringFrom(4, 3, 2));
  const { slots, front, length, message } = ring;
  const back = (front + length) % capacity;
  const spot = (k, r) => [130 + r * Math.sin(2 * Math.PI * k / capacity), 122 - r * Math.cos(2 * Math.PI * k / capacity)];
  const held = Array.from({ length }, (_, k) => slots[(front + k) % capacity]);
  return <StepLab title="Queue in a ring of slots" status={`${length} of ${capacity} slots in use`} height={318}
    label={`Ring of ${capacity} slots. The front is slot ${front}. Items in order: ${held.join(', ') || 'none'}`}
    draw={w => <g transform={`translate(${(w - 260) / 2} 0)`}>
      <circle cx="130" cy="122" r="76" fill="none" stroke={c.axis} strokeWidth="1.4" />
      {slots.map((item, k) => { const [x, y] = spot(k, 76); const [nx, ny] = spot(k, 108); const isFront = k === front && length > 0;
        return <g key={k}><Knot x={x} y={y} r={18} tone={item === null ? tone.rest : isFront ? tone.done : tone.data} strong={isFront} dash={item === null}>{item ?? ''}</Knot><Label x={nx} y={ny + 5} size={13} weight={500} mono tone={c.muted}>{k}</Label></g>; })}
      {length > 0 && <Link from={[130, 122]} to={spot(front, 76)} r={0} r2={20} tone={tone.done} width={2.4} />}
      {length < capacity && <Link from={[130, 122]} to={spot(back, 76)} r={0} r2={20} tone={tone.now} width={2.4} dash="5 4" />}
      <circle cx="130" cy="122" r="4" fill={c.ink} />
      <Mark x={8} y={262} anchor="start">In order, front first</Mark>
      {held.length ? <Slots x={8} y={272} w={Math.min(34, 244 / capacity)} items={held.map((v, k) => ({ v, tone: k ? tone.data : tone.done, strong: !k }))} /> : <Note x={8} y={292} anchor="start">nothing is waiting</Note>}
    </g>}
    legend={[['front, leaves next', tone.done], ['next free slot', tone.now, 'dashed']]}
    metrics={[['Front slot', front], ['Items waiting', length], ['Next free slot', length < capacity ? back : 'none']]}
    caption="The small numbers outside the ring are the slot numbers. An item keeps its slot until it leaves. Only the front and the number of items change.">
    <p className="step-kit-said" role="status">{message}</p>
    <div className="step-kit-buttons">
      <button type="button" className="button" onClick={() => setRing(addToRing)}>Add an item</button>
      <button type="button" className="button" onClick={() => setRing(removeFromRing)}>Remove the front item</button>
    </div>
    <Slider name="Number of slots" min={3} max={8} value={capacity} onChange={value => { setCapacity(value); setRing(ringFrom(value, value - 1, 2)); }} />
  </StepLab>;
}

export function CollisionLab() {
  const [strategy, setStrategy] = useState('linear');
  const [capacity, setCapacity] = useState('5');
  const [pattern, setPattern] = useState('collision');
  const { at, setIndex } = useSteps(5);
  const size = Number(capacity);
  const operations = collisionOperations(pattern, size);
  const steps = traceCollisions(strategy, size, operations).map((step, k) => ({ ...step, message: `${step.message}${step.visited.length ? ` ${step.visited.length === 1 ? 'Looked at slot' : 'Looked at slots'} ${step.visited.join(', then ')}.` : ''}${k && strategy === 'chaining' ? ' Every key in that slot’s list may have to be compared.' : ''}` }));
  const index = at(steps);
  const { slots, visited } = steps[index];
  const operation = operations[index - 1];
  return <StepLab title={strategy === 'linear' ? 'One key in each slot' : 'A list at each slot'} status={operation ? `${operation.kind} ${operation.key}` : 'empty table'} height={strategy === 'linear' ? 206 : 262} steps={steps} index={index} onStep={setIndex}
    label={`Hash table with ${size} slots. ${steps[index].message}`}
    draw={w => {
      const cell = Math.min(64, (w - 20) / size);
      const x0 = (w - cell * size) / 2;
      const mid = k => x0 + (k + 0.5) * cell;
      const start = operation && operation.key % size;
      return <>
        {operation ? <><Mark x={w / 2} y={18}>{`${operation.key} ÷ ${size} leaves ${start}`}</Mark><Arrow x1={w / 2} y1={28} x2={mid(start)} y2={62} color={tone.now} width={2} /></> : <Note x={w / 2} y={30}>step forward to add the first key</Note>}
        <Slots x={x0} y={66} w={cell} h={38} items={slots.map((slot, k) => {
          const seen = visited.includes(k);
          if (Array.isArray(slot)) return { v: k, tone: seen ? tone.now : tone.aid, strong: seen };
          return slot === null ? { v: '', tone: seen ? tone.now : tone.rest, dash: true } : slot === 'Deleted' ? { v: '†', tone: seen ? tone.now : tone.extra, dash: !seen } : { v: slot, tone: seen ? tone.now : tone.data, strong: seen };
        })} indices={strategy === 'linear'} />
        {strategy === 'linear' && visited.map((k, order) => <Label key={k} x={mid(k)} y={144} size={13} tone={tone.now}>{['1st', '2nd', '3rd'][order] ?? `${order + 1}th`}</Label>)}
        {strategy === 'linear' && <Note x={w / 2} y={186}>{slots.includes('Deleted') ? '† marks a deleted key' : 'dashed slots were never used'}</Note>}
        {strategy === 'chaining' && slots.map((list, k) => list.map((key, depth) => <g key={key}>
          <Link from={[mid(k), depth ? 134 + (depth - 1) * 46 : 104]} to={[mid(k), 134 + depth * 46]} r={depth ? 15 : 0} r2={15} tone={tone.aid} />
          <Knot x={mid(k)} y={134 + depth * 46} strong={operation?.key === key} tone={operation?.key === key ? tone.now : tone.data}>{key}</Knot></g>))}
      </>;
    }}
    legend={[['looked at in this step', tone.now], [strategy === 'linear' ? 'stored key' : 'other stored key', tone.data]]}
    metrics={[['Slots looked at', visited.length], ['Result', index ? steps[index].outcome : 'none yet']]}
    caption="Each key starts at the slot given by its remainder. The steps add three keys, delete the second, then look up the third and the deleted one.">
    <Segmented label="Collision strategy" value={strategy} onChange={setStrategy} options={[['linear', 'Linear probing'], ['chaining', 'Separate chaining']]} />
    <Segmented label="Key pattern" value={pattern} onChange={setPattern} options={[['collision', 'Colliding keys'], ['spread', 'Spread keys']]} />
    <Segmented label="Number of slots" value={capacity} onChange={setCapacity} options={['3', '5', '7'].map(v => [v, v])} />
  </StepLab>;
}

const methodCaption = {
  binary: 'The records are sorted by key before the search starts. Dashed bars are ruled out. The answer is the place where the range closes, which may be just after the last record.',
  insertion: 'The bracket marks the sorted part. Each step takes the next record and moves the larger ones aside.',
  selection: 'The bracket marks the records already in their final places. Each round finds the smallest remaining key and swaps it in.',
  merge: 'The bracket marks the run that was just merged from two shorter ones. When keys are equal, the record from the left run goes first.',
};

export function OrderLab({ initialAlgorithm = 'binary', initialOrder = 'mixed', initialStep = 2 }) {
  const [algorithm, setAlgorithm] = useState(initialAlgorithm);
  const [order, setOrder] = useState(initialOrder);
  const [target, setTarget] = useState(3);
  const { at, setIndex } = useSteps(initialStep);
  const steps = traceOrder(orderFixtures[order], algorithm, target);
  const index = at(steps);
  const { records, active, area, comparisons, writes } = steps[index];
  const searching = algorithm === 'binary';
  const boundary = searching && area[0] === area[1] ? area[0] : undefined;
  const ties = records.filter(r => r.key === 3).map(r => r.tag);
  const kept = ties.join() === [...ties].sort().join();
  return <StepLab title={{ binary: `Find the first key of at least ${target}`, insertion: 'Insertion sort', selection: 'Selection sort', merge: 'Merge sort' }[algorithm]} status={`${comparisons} ${comparisons === 1 ? 'comparison' : 'comparisons'}`} height={212} steps={steps} index={index} onStep={setIndex}
    label={`Records ${records.map(r => r.key + r.tag).join(', ')}. ${steps[index].message}`}
    draw={w => {
      const cell = Math.min(62, (w - 28) / records.length);
      const x0 = (w - cell * records.length) / 2;
      return <>
        {records.map((r, k) => {
          const out = searching && area && (k < area[0] || k >= area[1]);
          const color = active.includes(k) ? tone.now : out && k !== boundary ? tone.rest : area && k >= area[0] && k < area[1] && !searching || k === boundary ? tone.done : tone.data;
          return <g key={r.tag}><rect x={x0 + k * cell + 4} y={122 - r.key * 19} width={cell - 8} height={r.key * 19} fill={color} fillOpacity={out ? 0.06 : 0.4} stroke={color} strokeWidth={active.includes(k) ? 2.6 : 1.4} strokeDasharray={out ? '4 3' : undefined} />
            <Label x={x0 + (k + 0.5) * cell} y={140} mono>{`${r.key}${r.tag}`}</Label></g>;
        })}
        {area && area[1] > area[0] && <Brace x1={x0 + area[0] * cell} x2={x0 + area[1] * cell} y={150} color={searching ? tone.data : tone.done} />}
        {area && area[1] > area[0] ? <Note x={Math.min(w - 74, Math.max(74, x0 + (area[0] + area[1]) * cell / 2))} y={176}>{searching ? 'still possible' : algorithm === 'merge' && index < steps.length - 1 ? 'merged run' : 'in order'}</Note>
          : searching ? <><Caret x={x0 + boundary * cell} y={150} tone={tone.done} /><Label x={Math.min(w - 40, Math.max(40, x0 + boundary * cell))} y={175} size={13} tone={tone.done}>{`index ${boundary}`}</Label></> : null}
        <Note x={w / 2} y={204}>{searching ? 'each bar is one record' : kept ? `3${ties[0]} is still before 3${ties[1]}` : `3${ties[0]} is now before 3${ties[1]}`}</Note>
      </>;
    }}
    legend={searching ? [['compared now', tone.now], ['still possible', tone.data], ['answer', tone.done]] : [['read or moved now', tone.now], ['in order so far', tone.done], ['waiting', tone.data]]}
    metrics={[['Comparisons', comparisons], searching ? ['Answer', boundary === undefined ? 'not yet' : `index ${boundary}`] : ['Writes', writes], ...(searching ? [] : [['Equal keys', kept ? 'arrival order kept' : 'arrival order lost']])]}
    caption={`${methodCaption[algorithm]} The letters name the records in order of arrival.`}>
    <Select name="Algorithm" value={algorithm} onChange={setAlgorithm} options={[['binary', 'Lower bound'], ['insertion', 'Insertion sort'], ['selection', 'Selection sort'], ['merge', 'Merge sort']]} />
    <Select name="Input order" value={order} onChange={setOrder} options={[['mixed', 'Mixed with ties'], ['sorted', 'Sorted'], ['reverse', 'Reverse sorted'], ['instability', 'Three-record tie']]} />
    {searching && <Slider name="Search target" min={0} max={6} value={target} onChange={setTarget} />}
  </StepLab>;
}

const samplesFor = { positive: [2, 1, 4, 1, 1, 3], negative: [6, -2, -1, 1, 4, -3] };

export function WindowLab() {
  const [kind, setKind] = useState('positive');
  const [budget, setBudget] = useState(5);
  const { at, setIndex } = useSteps(4);
  const samples = samplesFor[kind];
  const steps = traceWindow(samples, budget);
  const index = at(steps);
  const { left, right, sum, best, moves } = steps[index];
  const truth = longestWindow(samples, budget);
  const show = v => String(v).replace('-', '−');
  const over = sum > budget;
  return <StepLab title="Longest window within the budget" status={`total ${show(sum)}, budget ${budget}`} height={250} steps={steps.map(step => ({ message: step.message.replaceAll(/-(\d)/g, '−$1') }))} index={index} onStep={setIndex}
    label={`Samples ${samples.map(show).join(', ')}. The window runs from index ${left} up to ${right} and totals ${show(sum)}`}
    draw={w => {
      const cell = Math.min(58, (w - 24) / 6);
      const x0 = (w - 6 * cell) / 2;
      const unit = (w - 40) / 14;
      return <>
        <Mark x={x0} y={18} anchor="start">Samples</Mark>
        <Slots x={x0} y={30} w={cell} h={36} items={samples.map((v, k) => ({ v: show(v), tone: k >= left && k < right ? over ? tone.wrong : tone.done : k < left ? tone.rest : tone.data, strong: k >= left && k < right, dash: k < left }))} indices />
        {right > left ? <Brace x1={x0 + left * cell} x2={x0 + right * cell} y={92} color={over ? tone.wrong : tone.done} /> : null}
        <Note x={w / 2} y={122}>{right > left ? `window of ${right - left}` : 'empty window'}</Note>
        <Mark x={20} y={154} anchor="start">{`Total ${show(sum)}`}</Mark>
        <rect x={20} y={164} width={Math.max(0, Math.min(14, sum)) * unit} height="22" fill={over ? tone.wrong : tone.done} fillOpacity="0.45" stroke={over ? tone.wrong : tone.done} strokeWidth="1.5" />
        <line x1={20} x2={20} y1={160} y2={190} stroke={c.axis} strokeWidth="1.6" />
        <line x1={20 + budget * unit} x2={20 + budget * unit} y1={156} y2={196} stroke={tone.extra} strokeWidth="2.6" strokeDasharray="6 4" />
        <Label x={20 + budget * unit} y={214} size={13} tone={tone.extra}>{`budget ${budget}`}</Label>
        <Note x={w / 2} y={240}>{`${moves} ${moves === 1 ? 'move' : 'moves'} so far, at most ${2 * samples.length}`}</Note>
      </>;
    }}
    metrics={[['Longest found so far', best[1] - best[0]], ['Longest there is', truth], ['Moves of the two ends', moves]]}
    caption="The right end takes in samples and the left end lets them go. Both only move to the right. This is safe while no sample is negative. A negative sample could still have rescued a window that was cut short.">
    <Segmented label="Samples" value={kind} onChange={setKind} options={[['positive', 'None negative'], ['negative', 'Some negative']]} />
    <Slider name="Budget" min={2} max={9} value={budget} onChange={setBudget} />
  </StepLab>;
}
