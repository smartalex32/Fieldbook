import React, { useEffect, useRef, useState } from 'react';
import { Bar, Dot, Head, Line, Pawn, Scale, Text, tone } from '../parts.jsx';
import { Bench, c, ChipToggle, ControlGroup, Drawing, Legend, Playback, PlotStage, Segmented, Slider, usePlayhead } from './bench.jsx';
import { frameLoop, queueRuns } from './clocks.js';

const pictures = 8;
const number = value => String(Number(value.toFixed(1)));

export function TimingLab() {
  const [elapsed, setElapsed] = useState(35);
  const [rate, setRate] = useState(1);
  const [limit, setLimit] = useState(5);
  const clock = usePlayhead({ duration: pictures, step: 1, rate: 1, initial: 1 });
  const shown = Math.floor(clock.time + 1e-6);
  // A new speed counts from the next picture. `speeds` keeps the speed of every picture that was already shown.
  const [speeds, setSpeeds] = useState([]);
  const last = useRef(shown);
  useEffect(() => {
    if (shown < last.current && shown <= 1) setSpeeds([]);
    last.current = shown;
  }, [shown]);
  const speedOf = index => speeds[index] ?? rate;
  const changeRate = next => { setSpeeds(Array.from({ length: shown }, (_, index) => speedOf(index))); setRate(next); };
  const run = frameLoop(Array(pictures).fill(elapsed), { rate: Array.from({ length: pictures }, (_, index) => speedOf(index)), limit });
  const now = run[shown - 1] ?? { rate, before: 0, added: 0, ran: 0, dropped: 0, residual: 0, ticks: 0, discarded: 0, previous: 0, current: 0, drawn: 0 };
  const balance = now.before + now.added;
  const result = !shown ? 'Nothing has happened yet. Step to the first picture.'
    : now.rate !== rate ? `Picture ${shown} keeps its old speed. ${rate === 0 ? 'The pause begins' : 'The new speed begins'} with the next picture.`
    : rate === 0 ? 'The world is paused. No time goes into the balance, so no tick runs and the marker stays where it is.'
      : `Picture ${shown} finds ${number(balance)} ms in the balance and runs ${now.ran} ${now.ran === 1 ? 'tick' : 'ticks'}.${now.dropped ? ` The limit drops ${now.dropped} ms.` : ''} ${number(now.residual)} ms are kept for the next picture.`;
  return <Bench result={result}
    items={[['Ticks run', now.ran], ['Left over (residual)', number(now.residual) + ' ms'], ['Dropped (discarded)', now.dropped + ' ms'], ['Dropped in all pictures', now.discarded + ' ms'],
      ['Previous position', (now.previous / 1000).toFixed(3) + ' m'], ['Current position', (now.current / 1000).toFixed(3) + ' m'], ['Drawn position', (now.drawn / 1000).toFixed(4).replace(/0$/, '') + ' m']]}
    caption="One tick covers 10 ms. The marker moves at 1 m/s, so it moves 10 mm in each tick. All eight pictures have the same length here, while a real screen is less regular. A new speed begins with the next picture. Dropped time is lost for the world and never comes back.">
    <PlotStage formula="Balance = time kept + time that passed × speed" status={shown ? `Picture ${shown} of ${pictures}` : 'Start'} tone={now.dropped ? 'danger' : 'primary'}>
      <Drawing height={256} maxWidth={640} label={`Picture ${shown} of ${pictures}. ${now.ran} ${now.ran === 1 ? 'tick runs' : 'ticks run'}, ${now.dropped} milliseconds are dropped and ${number(now.residual)} are kept. The marker is drawn at ${number(now.drawn)} millimetres.`}>
        {width => {
          const wide = width - 16;
          const frame = wide / pictures;
          const span = Math.max(40, balance);
          const at = value => 8 + value / span * wide;
          const from = Math.max(0, now.current - 20);
          const place = value => 24 + (value - from) / 30 * (width - 48);
          return <>
            <Head y={18}>Pictures and their ticks</Head>
            {run.map((item, index) => <Bar key={index} x={8 + index * frame} y={28} w={frame - 3} h={28} tone={index < shown ? tone.view : tone.rest} strong={index === shown - 1}>{index < shown ? item.ran : ''}</Bar>)}
            <Head y={84}>{shown ? `Balance at picture ${shown}` : 'Balance: empty'}</Head>
            <path d={`M8 124H${width - 8}`} stroke={c.axis} strokeWidth="1.6" />
            {Array.from({ length: now.ran }, (_, index) => <Bar key={index} x={at(index * 10)} y={94} w={at(10) - at(0) - 1.5} h={28} tone={tone.world} strong />)}
            {now.dropped > 0 && <Bar x={at(now.ran * 10)} y={94} w={at(now.dropped) - at(0) - 1.5} h={28} tone={tone.bad} dash="4 3" />}
            {now.residual > 0 && <Bar x={at(balance - now.residual)} y={94} w={at(now.residual) - at(0)} h={28} tone={tone.stock} strong />}
            <Text x={8} y={142} anchor="start" tone={c.muted}>0</Text><Text x={at(span)} y={142} anchor="end" tone={c.muted}>{number(span)} ms</Text>
            <Head y={172}>Where the marker is (mm)</Head>
            <Scale at={place} from={from} to={from + 30} y={222} ticks={[0, 10, 20, 30].map(step => from + step)} />
            {[[now.previous, tone.world, true], [now.current, tone.world, false], [now.drawn, tone.view, false]].map(([value, colour, open], index) => index < 2
              ? <Dot key={index} x={place(value)} y={204} r={8} tone={colour} open={open} />
              : <path key={index} d={`M${place(value)} 197l7 -13h-14z`} fill={colour} />)}
          </>;
        }}
      </Drawing>
      <Playback clock={clock} stepLabel="Next picture" readout={`Picture ${shown} of ${pictures}`} />
    </PlotStage>
    <Legend items={[['Picture', tone.view, 'band'], ['Tick of 10 ms', tone.world, 'band'], ['Kept', tone.stock, 'band'], ['Dropped', tone.bad, 'band'], ['Position before the last tick', tone.world, 'open'], ['Position now', tone.world, 'dot'], ['Drawn position', tone.view, 'dot']]} />
    <ControlGroup title="Time">
      <Slider name="Frame duration (ms)" value={elapsed} min={5} max={80} onChange={setElapsed} />
      <Slider name="Tick work limit (ticks per frame)" value={limit} min={1} max={8} onChange={setLimit} />
      <Segmented label="Simulation speed" value={rate} onChange={changeRate} options={[[0, 'Paused'], [0.5, 'Half'], [1, 'Normal'], [2, 'Double']]} />
    </ControlGroup>
  </Bench>;
}

export function QueueLab() {
  const [rule, setRule] = useState('sequence');
  const [extra, setExtra] = useState(true);
  const clock = usePlayhead({ duration: 8, step: 1, rate: 1.5 });
  const tick = Math.floor(clock.time + 1e-6);
  const runs = queueRuns(rule, extra);
  const places = runs.map(run => run.history[tick].workers.map(worker => worker.tile));
  const same = String(places[0]) === String(places[1]);
  const applied = runs[0].history[tick].applied;
  return <Bench
    items={[['Tick', tick], ['Worker 0 on A and B', `tile ${places[0][0]} and tile ${places[1][0]}`], ['Orders still waiting', runs[0].orders.filter(order => order.tick > tick && (extra || order.sequence < 3)).length]]}
    result={!same ? 'The two computers show different worlds. Each used the order that reached it last.'
      : tick < 2 ? 'No order for worker 0 has reached its tick yet, so both computers agree.'
        : rule === 'sequence' ? 'Both computers sorted the orders by number. Order 2 counts on both, and the worlds are equal.' : 'The worlds happen to be equal at this tick.'}
    caption="An order with a later place in the line replaces an earlier one for the same worker. A worker moves by one tile in each tick. The arrival times are made up for this example.">
    <PlotStage formula={rule === 'sequence' ? 'Sort by order number' : 'Sort by time of arrival'} status={same ? 'A and B agree' : 'A and B differ'} tone={same ? 'success' : 'danger'}>
      <Drawing height={308} maxWidth={640} label={`Tick ${tick}. Worker 0 stands on tile ${places[0][0]} on computer A and on tile ${places[1][0]} on computer B.`}>
        {width => {
          const step = (width - 48) / 9;
          const x = tile => 24 + tile * step;
          return runs.map((run, row) => {
            const top = row * 154;
            const waiting = run.orders.filter(order => (extra || order.sequence < 3) && order.tick >= tick).sort((a, b) => a.arrival - b.arrival);
            return <g key={run.name}>
              <Head y={top + 18}>{run.name}</Head>
              {waiting.map((order, index) => { const now = order.tick === tick; const w = (width - 24) / 3; const left = 8 + index * (w + 4); const colour = now ? tone.good : tone.ask;
                return <g key={order.sequence}>
                  <rect x={left} y={top + 28} width={w} height="44" rx="4" fill={colour} fillOpacity={now ? 0.3 : 0.12} stroke={colour} strokeWidth="2" />
                  <Text x={left + w / 2} y={top + 46}>No. {order.sequence}</Text><Text x={left + w / 2} y={top + 64}>{order.worker} → {order.tile}</Text></g>; })}
              {!waiting.length && <Text x={8} y={top + 54} anchor="start" tone={c.muted}>No order is waiting.</Text>}
              <Line from={[x(0), top + 116]} to={[x(9), top + 116]} />
              {Array.from({ length: 10 }, (_, tile) => <g key={tile}><path d={`M${x(tile)} ${top + 112}v8`} stroke={c.axis} strokeWidth="1.6" /><Text x={x(tile)} y={top + 138} tone={c.muted}>{tile}</Text></g>)}
              {run.history[tick].workers.map(worker => <g key={worker.id}>
                {worker.goal !== null && <path d={`M${x(worker.goal) - 5} ${top + 116}l5 -9l5 9z`} fill={tone.ask} />}
                <Pawn x={x(worker.tile)} y={top + (worker.id && run.history[tick].workers[0].tile === worker.tile ? 82 : 100)} id={worker.id} r={9} />
              </g>)}
            </g>;
          });
        }}
      </Drawing>
      <Playback clock={clock} stepLabel="Next tick" readout={`Tick ${tick} of 8${applied.length ? `: ${applied.length} ${applied.length === 1 ? 'order' : 'orders'}` : ''}`} />
    </PlotStage>
    <Legend items={[['Order that waits (worker → tile)', tone.ask, 'band'], ['Order used in this tick', tone.good, 'band'], ['Numbered worker', tone.world, 'open']]} />
    <ControlGroup title="Rule for one tick">
      <Segmented label="Sort by" value={rule} onChange={setRule} options={[['sequence', 'Order number'], ['arrival', 'Arrival']]} />
      <ChipToggle label="Third order at tick 4" checked={extra} onChange={setExtra} />
    </ControlGroup>
  </Bench>;
}
