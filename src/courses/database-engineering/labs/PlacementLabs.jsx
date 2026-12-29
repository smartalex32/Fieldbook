import React, { useState } from 'react';
import { Cell, Head, Text, tone } from '../parts.jsx';
import { Bench, c, ControlGroup, Drawing, Legend, PlotStage, Segmented, Slider } from './bench.jsx';
import { replicaState, shardLoad } from './models.js';

const seconds = value => value.toFixed(1) + ' s';

export function ReplicaLab() {
  const [time, setTime] = useState(6);
  const [link, setLink] = useState(0.5);
  const [replay, setReplay] = useState(1.5);
  const [acknowledge, setAcknowledge] = useState('primary');
  const state = replicaState({ time, link, replay, acknowledge });
  const lanes = [['primary has committed', 'made'], ['client has its answer', 'told'], ['standby has stored the log', 'received'], ['standby shows it to readers', 'applied']];
  const answered = state.told > 0;
  const fresh = state.applied >= state.told;
  return <Bench caption="The primary commits one change a second, up to ten. The standby stores each log record as soon as it arrives and applies the records one after another. Delays are teaching values."
    items={[['Newest change with an answer', state.told || 'none'], ['Newest change on the standby', state.applied || 'none'], ['Answered changes lost if the primary fails now', state.lost]]}
    result={!answered ? 'No client has an answer yet, so no promise can be broken so far.'
      : state.lost ? `If the primary fails now, ${state.lost === 1 ? 'one change' : state.lost + ' changes'} with an answer would be missing on the standby.`
      : fresh ? 'Every answered change can already be read on the standby.' : `No answered change would be lost, but a read on the standby misses ${state.told - state.applied === 1 ? 'one of them' : `the newest ${state.told - state.applied} of them`}. It has the log and has not applied it yet.`}>
    <PlotStage formula={`after ${seconds(time)}`} status={!answered ? 'no answer yet' : state.lost ? `${state.lost} at risk` : fresh ? 'standby is fresh' : 'standby is behind'} tone={!answered ? 'primary' : state.lost ? 'danger' : fresh ? 'success' : 'signal'}>
      <Drawing height={238} label={lanes.map(([name, key]) => `${name}: up to ${state[key]}`).join('. ')}>
        {width => {
          const w = (width - 8) / 10;
          return lanes.map(([name, key], lane) => {
            const y = 20 + lane * 57;
            return <g key={key}><Head x={4} y={y}>{name}</Head>
              {Array.from({ length: 10 }, (_, index) => {
                const done = index + 1 <= state[key];
                const risk = key === 'told' && done && index + 1 > state.received;
                return <Cell key={index} x={5 + index * w} y={y + 8} w={w - 3} h={26} tone={!done ? tone.rest : risk ? tone.stop : lane === 0 ? tone.change : key === 'told' ? tone.key : key === 'received' ? tone.row : tone.good} strong={done} dash={done ? undefined : '3 3'}>{done ? index + 1 : ''}</Cell>;
              })}</g>;
          });
        }}
      </Drawing>
    </PlotStage>
    <Legend items={[['Committed', tone.change, 'band'], ['Answered', tone.key, 'band'], ['Answered, only on the primary', tone.stop, 'band'], ['Stored', tone.row, 'band'], ['Readable', tone.good, 'band']]} />
    <ControlGroup title="When the client gets its answer">
      <Segmented label="Wait for" value={acknowledge} onChange={setAcknowledge} options={[['primary', 'Primary only'], ['received', 'Standby stored it'], ['applied', 'Standby applied it']]} />
    </ControlGroup>
    <ControlGroup title="Clock and delays">
      <Slider name="Time" min={1} max={16} step={0.5} value={time} format={seconds} onChange={setTime} />
      <Slider name="Network, one way" min={0} max={3} step={0.5} value={link} format={seconds} onChange={setLink} />
      <Slider name="Applying one change" min={0.5} max={3} step={0.5} value={replay} format={seconds} onChange={setReplay} />
    </ControlGroup>
  </Bench>;
}

const capacity = 100;

export function ShardLab() {
  const [rule, setRule] = useState('time');
  const [shards, setShards] = useState(4);
  const [busy, setBusy] = useState(10);
  const { load, totals, total, oneStation, home } = shardLoad({ rule, shards, busy });
  const most = Math.max(...totals);
  const share = Math.round(100 * most / total);
  return <Bench caption={`Eight stations write now. Seven send 10 readings a minute and you choose how many station A sends. Each machine can store ${capacity} a minute in this example. ${rule === 'time' ? 'With placement by time, each machine keeps one quarter-year and all new readings belong to the latest.' : 'The placement comes from a small teaching hash of the station name.'}`}
    items={[['Busiest machine', `${most} a minute, ${share}%`], ['Machines asked for one station’s history', oneStation], ['Machines asked for all stations now', rule === 'time' ? 1 : shards]]}
    result={rule === 'time' ? `Every new reading goes to machine ${shards}. The others hold old data and stand idle.`
      : busy > capacity ? 'The hash separates stations, but it cannot split one of them. Station A alone keeps its machine busy, and adding machines does not help.'
        : busy > 60 ? 'The hash separates stations, but it cannot split one of them. More machines can move other stations away from A, but A’s own writes always stay together.' : 'New readings reach every machine. A question about all stations now has to ask all of them.'}>
    <PlotStage formula="writes a minute on each machine" status={most > capacity ? `machine ${totals.indexOf(most) + 1} overloaded` : 'within capacity'} tone={most > capacity ? 'danger' : 'success'}>
      <Drawing height={286} maxWidth={560} label={totals.map((value, index) => `Machine ${index + 1}: ${value} writes a minute from ${load[index].map(({ station }) => station).join(', ') || 'no station'}`).join('. ')}>
        {width => {
          const w = (width - 44) / shards;
          const y = writes => 240 - writes * 1.05;
          return <>
            {[0, 50, 150, 200].map(value => <g key={value}><line x1="36" x2={width - 4} y1={y(value)} y2={y(value)} stroke={value ? c.grid : c.axis} strokeWidth="1.4" /><Text x={30} y={y(value) + 5} anchor="end" tone={c.muted}>{value}</Text></g>)}
            {load.map((items, shard) => {
              let base = 0;
              const x = 40 + shard * w;
              return <g key={shard}>
                {items.map(({ station, writes }) => {
                  const from = base;
                  base += writes;
                  return <Cell key={station} x={x + 6} y={y(base) + 0.5} w={w - 12} h={writes * 1.05 - 1} tone={station === 'A' ? tone.change : tone.row} strong={station === 'A'}>{writes >= 14 ? station : undefined}</Cell>;
                })}
                <Text x={x + w / 2} y={258}>{shard + 1}</Text>
                <Text x={x + w / 2} y={276} tone={shard === home ? tone.change : c.muted}>{items.length === 8 ? 'A–H' : items.map(({ station }) => station).join(' ') || 'idle'}</Text>
              </g>;
            })}
            <line x1="36" x2={width - 4} y1={y(capacity)} y2={y(capacity)} stroke={tone.stop} strokeWidth="2" strokeDasharray="6 4" />
            <Text x={30} y={y(capacity) + 5} anchor="end" tone={tone.stop}>{capacity}</Text>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <Legend items={[['Station A', tone.change, 'band'], ['Other stations', tone.row, 'band'], ['Capacity', tone.stop, 'dashed']]} />
    <ControlGroup title="Placement and load">
      <Segmented label="Place readings by" value={rule} onChange={setRule} options={[['time', 'Time'], ['hash', 'Hash of station']]} />
      <Slider name="Machines" min={2} max={4} value={shards} onChange={setShards} />
      <Slider name="Station A sends" min={10} max={120} step={10} value={busy} format={value => value + ' a minute'} onChange={setBusy} />
    </ControlGroup>
  </Bench>;
}
