import React, { useState } from 'react';
import { traceBounds } from './bounds.js';
import { decisionItems, tieItems, traceDecisions } from './decisions.js';
import { fewestMisses, pageTraces, tracePaging } from './paging.js';
import { Arrow, c, ChipToggle, Cross, Knot, Label, Link, Mark, Note, Segmented, Slider, Slot, Slots, StepLab, tone, useSteps } from './StepLab.jsx';

const packs = { loadout: decisionItems, ties: tieItems };

export function DecisionsLab() {
  const [capacity, setCapacity] = useState(5);
  const [evaluation, setEvaluation] = useState('table');
  const [pack, setPack] = useState('loadout');
  const { at, setIndex } = useSteps(18);
  const items = packs[pack];
  const steps = traceDecisions(items, capacity, evaluation).map((step, k, all) => ({ ...step, message: k === 0 ? 'With no items the best value is 0, whatever the room.' : k === all.length - 1 ? step.message : step.message.replace('With 1 items', 'With 1 item').replace('and 1 slots', 'and 1 slot') }));
  const index = at(steps);
  const { table, active, sources, witness } = steps[index];
  const last = index === steps.length - 1;
  const filled = table.slice(1).flat().filter(v => v !== null).length;
  const room = [];
  if (last) for (const name of witness) for (let k = 0; k < items.find(i => i.name === name).cost; k++) room.push(name);
  return <StepLab inset={0.04} title={evaluation === 'table' ? 'Fill the whole table' : 'Work out only what is asked'} status={`${filled} ${filled === 1 ? 'cell' : 'cells'} worked out`} height={72 + (items.length + 1) * 46 + 72} steps={steps} index={index} onStep={setIndex}
    label={`Best values for ${items.length} items and up to ${capacity} slot${capacity === 1 ? '' : 's'}. ${steps[index].message}`}
    draw={w => {
      const left = 56;
      const cell = Math.min(52, (w - left - 8) / 7);
      const x = k => left + k * cell;
      const y = i => 46 + i * 46;
      const base = 66 + (items.length + 1) * 46;
      return <>
        <Note x={left} y={16} anchor="start">slots allowed</Note>
        {table[0].map((_, k) => <Label key={k} x={x(k) + cell / 2} y={38} size={13} weight={500} mono tone={c.muted}>{k}</Label>)}
        {table.map((row, i) => <g key={i}><Label x={left - 8} y={y(i) + 20} anchor="end" size={13}>{i ? `+ ${items[i - 1].name}` : 'none'}</Label>
          {row.map((value, k) => {
            const now = active?.[0] === i && active[1] === k;
            const source = sources.find(([a, b]) => a === i && b === k);
            return <Slot key={k} x={x(k)} y={y(i)} w={cell} h={30} tone={now ? last ? tone.done : tone.now : source ? tone.aid : value === null ? tone.rest : tone.data} strong={now || source?.[2]} dash={value === null}>{value ?? ''}</Slot>;
          })}</g>)}
        {sources.map(([i, k, won]) => <Arrow key={k} x1={x(k) + cell / 2} y1={y(i) + 29} x2={x(active[1]) + cell / 2 - (k === active[1] ? 0 : 5)} y2={y(active[0])} color={won ? tone.now : c.axis} width={won ? 2.4 : 1.6} dashed={won ? undefined : '4 3'} />)}
        <Mark x={12} y={base} anchor="start">{last ? `Chosen: ${witness.join(' and ') || 'nothing'}` : 'Items'}</Mark>
        {last ? <Slots x={12} y={base + 12} w={Math.min(34, (w - 24) / 6)} items={Array.from({ length: Math.max(1, capacity) }, (_, k) => room[k] ? { v: room[k], tone: tone.done, strong: true } : { v: '', tone: tone.rest, dash: true })} />
          : items.map((item, k) => <Label key={item.name} x={12 + (k % 2) * (w / 2)} y={base + 24 + Math.floor(k / 2) * 22} anchor="start" size={13} mono>{`${item.name}: ${item.cost} for ${item.value}`}</Label>)}
      </>;
    }}
    legend={[['cell worked out now', tone.now], ['cells it is compared from', tone.aid], ['stored', tone.data], ['not worked out', tone.rest]]}
    metrics={[['Best value', steps.at(-1).table.at(-1).at(-1)], ['Cells worked out in all', steps.at(-1).table.slice(1).flat().filter(v => v !== null).length], ['Cells in the table', items.length * (capacity + 1)]]}
    caption="Each row allows one more item. The arrow from straight above skips the item. The slanted arrow takes it, starting from the cell with enough room to spare. “A: 2 for 3” means that A needs 2 slots and is worth 3.">
    <Slider name="Capacity" format={v => `${v} ${v === 1 ? 'slot' : 'slots'}`} min={0} max={6} value={capacity} onChange={setCapacity} />
    <Segmented label="Evaluation" value={evaluation} onChange={setEvaluation} options={[['table', 'Tabulation'], ['memo', 'Memoisation']]} />
    <Segmented label="Items" value={pack} onChange={value => { setPack(value); setCapacity(value === 'ties' ? 6 : 5); }} options={[['loadout', 'Three instruments'], ['ties', 'Tied optimum']]} />
  </StepLab>;
}

const searchItems = [...decisionItems].reverse();

export function BoundsLab() {
  const [useBound, setUseBound] = useState(true);
  const [capacity, setCapacity] = useState(5);
  const { at, setIndex } = useSteps(99);
  const { nodes, steps } = traceBounds(searchItems, capacity, useBound);
  const index = at(steps);
  const { upTo, best } = steps[index];
  const shown = nodes.filter(n => n.id <= upTo);
  const full = traceBounds(searchItems, capacity, false).nodes.length;
  return <StepLab title="Take or leave each item" status={`best so far ${best}`} height={272} steps={steps} index={index} onStep={setIndex}
    label={`Search tree with ${shown.length} point${shown.length === 1 ? '' : 's'} opened. ${steps[index].message}`}
    draw={w => {
      const spots = new Map();
      for (const n of nodes) {
        const [lo, hi] = n.parent === null ? [0, 1] : spots.get(n.parent).span;
        const mid = (lo + hi) / 2;
        const span = n.parent === null ? [0, 1] : n.side === 'take' ? [lo, mid] : [mid, hi];
        spots.set(n.id, { span, x: 6 + (span[0] + span[1]) / 2 * (w - 12), y: 28 + n.index * 62 });
      }
      const r = Math.min(15, (w - 12) / 8 / 2 - 1.5);
      return <>
        {shown.map(n => { if (n.parent === null) return null; const [a, b] = [spots.get(n.parent), spots.get(n.id)];
          return <Link key={'l' + n.id} from={[a.x, a.y]} to={[b.x, b.y]} r={r} plain tone={n.side === 'take' ? tone.done : c.axis} width={n.side === 'take' ? 2.6 : 1.6} />; })}
        {shown.map(n => { const { x, y } = spots.get(n.id); const here = n.id === upTo; const winner = n.state === 'leaf' && n.value === best && !shown.some(m => m.id < n.id && m.state === 'leaf' && m.value === best);
          return n.state === 'misfit' ? <g key={n.id}><circle cx={x} cy={y} r={r} fill={c.plot} stroke={tone.wrong} strokeWidth={here ? 3 : 1.8} /><Cross x={x} y={y} size={5} /></g>
            : <Knot key={n.id} x={x} y={y} r={r} tone={winner ? tone.done : here ? tone.now : n.state === 'pruned' ? tone.extra : tone.data} strong={here || winner} dash={n.state === 'pruned'}>{n.value}</Knot>; })}
        <Note x={w / 2} y={252}>{shown.some(n => n.state === 'pruned') ? 'dashed: left because of its ceiling' : `${shown.length} point${shown.length === 1 ? '' : 's'} opened so far`}</Note>
      </>;
    }}
    legend={[['take the item', tone.done, 'line'], ['leave it', c.axis, 'line'], ['needs too much room', tone.wrong, 'open'], ['cannot beat the best', tone.extra, 'open']]}
    metrics={[['Points opened in all', nodes.length], ['Without the ceiling', full], ['Best value', steps.at(-1).best]]}
    caption="Items are decided in the order C (4 slots, worth 7), B (3, worth 5), A (2, worth 3). A circle shows the value so far. The ceiling adds every item still undecided, even if they would not fit together.">
    <ChipToggle label="Leave branches whose ceiling is too low" checked={useBound} onChange={setUseBound} />
    <Slider name="Slots" min={3} max={9} value={capacity} onChange={setCapacity} />
  </StepLab>;
}

export function PagingLab() {
  const [trace, setTrace] = useState('lesson');
  const [slots, setSlots] = useState(2);
  const { at, setIndex } = useSteps(3);
  const requests = pageTraces[trace];
  const runs = [['lru', 'Least recently used out'], ['farthest', 'Knows the whole list']].map(([id, name]) => ({ id, name, run: tracePaging(requests, slots, id) }));
  const say = (step, name) => `${name}: ${step.hit ? 'hit' : step.evicted ? `miss, ${step.evicted} leaves` : 'miss, a slot was free'}.`;
  const steps = [{ message: 'Both caches are empty.' }, ...requests.map((page, k) => ({ message: `Page ${page} is requested. ${say(runs[0].run[k], 'Least recently used')} ${say(runs[1].run[k], 'With the future known')}` }))];
  const index = at(steps);
  const misses = runs.map(({ run }) => run.at(-1).misses);
  return <StepLab title="Same requests, two rules" status={`${slots} ${slots === 1 ? 'slot' : 'slots'}`} height={54 + 2 * (44 + slots * 28)} steps={steps} index={index} onStep={setIndex}
    label={`Requests ${requests.join(', ')}. ${steps[index].message}`}
    draw={w => {
      const cell = Math.min(54, (w - 20) / requests.length);
      const x = k => 10 + k * cell;
      return <>
        <Slots x={10} y={8} w={cell} h={28} items={requests.map((v, k) => ({ v, tone: k === index - 1 ? tone.now : k < index ? tone.rest : tone.data, strong: k === index - 1 }))} />
        {runs.map(({ id, name, run }, r) => { const top = 60 + r * (44 + slots * 28); return <g key={id}>
          <Mark x={10} y={top} anchor="start">{name}</Mark>
          {run.slice(0, index).map((step, k) => <g key={k}>{Array.from({ length: slots }, (_, s) => { const page = step.cache[s]; const fresh = page === step.page;
            return <Slot key={s} x={x(k) + 1} y={top + 8 + s * 28} w={cell - 2} h={26} tone={page === undefined ? tone.rest : fresh ? step.hit ? tone.done : tone.wrong : tone.data} strong={fresh} dash={page === undefined}>{page ?? ''}</Slot>; })}</g>)}
        </g>; })}
      </>;
    }}
    legend={[['hit', tone.done], ['miss, just loaded', tone.wrong], ['kept', tone.data]]}
    metrics={[['Misses, least recently used', misses[0]], ['Misses, future known', misses[1]], ['Fewest possible', fewestMisses(requests, slots)], ['Ratio on this list', (misses[0] / misses[1]).toFixed(2)]]}
    caption="Each column shows what the cache holds after one request. The second rule reads the rest of the list, which a running program cannot do. It is the yardstick for the first.">
    <Segmented label="Requests" value={trace} onChange={setTrace} options={[['lesson', 'A B C A B'], ['loop', 'Round and round'], ['local', 'Mostly nearby']]} />
    <Slider name="Cache slots" min={1} max={3} value={slots} onChange={setSlots} />
  </StepLab>;
}
