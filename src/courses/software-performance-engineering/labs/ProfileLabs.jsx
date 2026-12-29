import React, { useState } from 'react';
import { Bar, Text, tone } from '../parts.jsx';
import { Bench, c, ChipToggle, ControlGroup, Curve, Drawing, FigurePlot, Legend, ms, Playback, PlotStage, Segmented, Select, Slider, StagePair, usePlayhead } from './bench.jsx';
import { allocationSnapshot, compareCodec, flameFrames, stacks, walkMatrix } from './models.js';

const units = { cpu: 'samples', wait: 'ms' };

export function FlameLab() {
  const [view, setView] = useState('cpu');
  const [selected, setSelected] = useState('request');
  const frames = flameFrames(stacks[view]);
  const frame = frames.find(item => item.id === selected);
  const unit = units[view];
  const children = frames.filter(item => item.id.startsWith(selected + ' → ') && item.depth === frame.depth + 1);
  const colour = view === 'cpu' ? tone.work : tone.wait;
  return <Bench caption="Synthetic stacks. The width counts samples or waiting time, and the order from left to right means nothing. You can also choose a frame in the picture."
    items={[['Inclusive', `${frame.weight} ${unit}`], ['Self', `${frame.self} ${unit}`], ['Selected share', `${frame.weight}%`]]}
    result={children.length === 0 ? `${frame.name} calls nothing else here, so all ${frame.weight} ${unit} are its own.`
      : `${frame.name} and everything it calls hold ${frame.weight} ${unit}. ${frame.self ? `Only ${frame.self} of them end in ${frame.name} itself.` : `None end in ${frame.name} itself, so look at what it calls.`}`}>
    <PlotStage formula={view === 'cpu' ? 'where the processor was busy' : 'where the request waited'} status={`${frame.weight}% wide`}>
      <Drawing height={186} label={`Flame graph with ${frames.map(item => `${item.id}: ${item.weight}`).join(', ')} ${unit}. Selected: ${selected}.`}>
        {width => {
          const x = weight => 4 + weight * (width - 8) / 100;
          return <>
            {frames.map(item => {
              const y = 116 - item.depth * 44;
              const w = x(item.weight) - x(0) - 2;
              const active = item.id === selected;
              return <g key={item.id} onClick={() => setSelected(item.id)} style={{ cursor: 'pointer' }}>
                <Bar x={x(item.start)} y={y} w={w} h={38} tone={active ? tone.good : colour} strong={active} />
                {active && item.self > 0 && <rect x={x(item.start + item.weight - item.self) + 1} y={y + 29} width={x(item.self) - x(0) - 4} height="8" fill={tone.good} />}
                {w > item.name.length * 7.6 + 6 && <Text x={x(item.start) + w / 2} y={y + 22} halo="none">{item.name}</Text>}
              </g>;
            })}
            <Text x={4} y={176} anchor="start" tone={c.muted}>each call stands on its caller</Text>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <Legend items={[['Selected frame', tone.good, 'band'], ['Its own part', tone.good], [view === 'cpu' ? 'CPU samples' : 'Waiting time', colour, 'band']]} />
    <ControlGroup title="Profile">
      <Segmented label="Profile event" value={view} onChange={value => { setView(value); setSelected('request'); }} options={[['cpu', 'CPU stacks'], ['wait', 'Waiting stacks']]} />
      <Select name="Call path" value={selected} onChange={setSelected} options={frames.map(({ id }) => [id, id])} />
    </ControlGroup>
  </Bench>;
}

function Records({ cycles, bounded }) {
  return <Drawing height={256} maxWidth={420} label={`${cycles * 8} records created in ${cycles} ${cycles === 1 ? 'round' : 'rounds'}. ${allocationSnapshot(cycles, bounded).retainedByCache} are still in the cache.`}>
    {width => {
      const w = Math.min(34, (width - 72) / 8);
      return <>
        {Array.from({ length: cycles }, (_, cycle) => <g key={cycle}><Text x={58} y={36 + cycle * 27} anchor="end" tone={c.muted}>round {cycle + 1}</Text>
          {Array.from({ length: 8 }, (_, record) => {
            const kept = record < 2 && (!bounded || cycle >= cycles - 2);
            return <rect key={record} x={66 + record * w} y={20 + cycle * 27} width={w - 4} height="21" rx="3" fill={kept ? tone.store : 'none'} fillOpacity=".5" stroke={kept ? tone.store : tone.rest} strokeWidth={kept ? 2 : 1} strokeDasharray={kept ? undefined : '3 3'} />;
          })}</g>)}
        <Text x={4} y={250} anchor="start" tone={c.muted}>one square is a record of 1 KiB</Text>
      </>;
    }}
  </Drawing>;
}

export function MemoryLab() {
  const [cycles, setCycles] = useState(4);
  const [bounded, setBounded] = useState('bounded');
  const limited = bounded === 'bounded';
  const now = allocationSnapshot(cycles, limited);
  const series = key => Array.from({ length: cycles + 1 }, (_, round) => [round, allocationSnapshot(round, limited)[key]]);
  return <Bench caption="Each round creates eight records of 1 KiB, and two of them go into the cache. A 1 KiB table that something else uses is always reachable. The model counts the records only and removes unreachable ones between rounds."
    items={[['Allocated', `${now.allocated} KiB`], ['Reachable now', `${now.live} KiB`], ['Retained by cache', `${now.retainedByCache} KiB`]]}
    result={limited ? `The program has created ${now.allocated} KiB. ${cycles < 3 ? 'The cache has not had to let go of a record yet. That starts in round 3.' : 'The cache lets go of its oldest records, so it never keeps more than 4 KiB.'}` : `The cache never lets go. It keeps 2 KiB more after every round, ${now.retainedByCache} KiB so far.`}>
    <StagePair>
      <PlotStage formula="Records after the last round" status={`${now.retainedByCache} kept`}><Records cycles={cycles} bounded={limited} /></PlotStage>
      <PlotStage formula="Created and still reachable" status={`${now.live} of ${now.allocated + 1} KiB`} tone={limited ? 'success' : 'danger'}>
        <Drawing height={256} maxWidth={420} label={`After ${cycles} ${cycles === 1 ? 'round' : 'rounds'} ${now.allocated} KiB were created and ${now.live} KiB are reachable.`}>
          {width => <FigurePlot x={38} y={34} w={width - 52} h={168} xDomain={[0, 8]} yDomain={[0, 64]} xTicks={[0, 2, 4, 6, 8]} yTicks={[0, 16, 32, 48, 64]} xLabel="Rounds" yLabel="Records (KiB)">{(px, py) => <>
            <Curve points={series('allocated')} px={px} py={py} tone={tone.work} /><Curve points={series('live')} px={px} py={py} tone={tone.store} width={3} />
            <circle cx={px(cycles)} cy={py(now.allocated)} r="5" fill={tone.work} /><circle cx={px(cycles)} cy={py(now.live)} r="5" fill={tone.store} />
          </>}</FigurePlot>}
        </Drawing>
      </PlotStage>
    </StagePair>
    <Legend items={[['Still reachable', tone.store, 'band'], ['Removed', tone.rest, 'dashed'], ['Created in total', tone.work]]} />
    <ControlGroup title="Work and cache">
      <Slider name="Request cycles" min={1} max={8} value={cycles} onChange={setCycles} />
      <Segmented label="Cache policy" value={bounded} onChange={setBounded} options={[['bounded', 'At most four'], ['growing', 'Keep everything']]} />
    </ControlGroup>
  </Bench>;
}

export function LocalityLab() {
  const [order, setOrder] = useState('row');
  const [slots, setSlots] = useState(2);
  const clock = usePlayhead({ duration: 64, rate: 8, step: 1, initial: 16 });
  const steps = Math.floor(clock.time);
  const { visits, kept, fetched } = walkMatrix({ order, slots, steps });
  const total = walkMatrix({ order, slots }).fetched;
  const reused = steps - fetched;
  return <Bench live="off" caption="An 8 by 8 table, stored row by row. Memory delivers a whole row of eight values at a time. The cache keeps the rows used last. Real caches hold thousands of such lines and also guess what comes next."
    items={[['Values read', `${steps} of 64`], ['Fetched from memory', fetched], ['Already in the cache', reused], ['Fetches for the whole table', total]]}
    result={order === 'row' ? 'The next value is almost always in the row that has just arrived. The table needs eight fetches.'
      : slots < 8 ? `Going down a column touches eight different rows. The cache keeps only ${slots}, so each row is gone before it is needed again.` : 'The cache now keeps all eight rows, so the direction no longer matters.'}>
    <PlotStage formula={order === 'row' ? 'along the rows' : 'down the columns'} status={`${fetched} fetches`} tone={fetched > 8 ? 'danger' : 'success'}>
      <Drawing height={272} maxWidth={520} label={`${steps} ${steps === 1 ? 'value' : 'values'} read, ${fetched} ${fetched === 1 ? 'fetch' : 'fetches'}. Rows in the cache: ${kept.map(line => line + 1).join(', ') || 'none'}.`}>
        {width => {
          const size = Math.min(28, (width - 100) / 8);
          return <>
            {Array.from({ length: 8 }, (_, line) => { const held = kept.includes(line); return <g key={line}>
              <rect x={6} y={8 + line * 30} width={size * 8 + 6} height="28" rx="4" fill={held ? tone.store : 'none'} fillOpacity=".16" stroke={held ? tone.store : c.grid} strokeWidth={held ? 2 : 1.2} />
              {held && <Text x={size * 8 + 20} y={27 + line * 30} anchor="start" tone={tone.store}>in cache</Text>}</g>; })}
            {Array.from({ length: 64 }, (_, index) => <rect key={index} x={10 + index % 8 * size} y={12 + Math.floor(index / 8) * 30} width={size - 3} height="20" rx="2" fill={c.plot} stroke={c.grid} strokeWidth="1" />)}
            {visits.map(({ row, column, hit }, index) => <rect key={index} x={10 + column * size} y={12 + row * 30} width={size - 3} height="20" rx="2" fill={hit ? tone.good : tone.link} fillOpacity={hit ? 0.55 : 0.9} stroke={index === visits.length - 1 ? c.ink : 'none'} strokeWidth="2" />)}
            {steps > 0 && <Text x={6} y={264} anchor="start" tone={c.muted}>Outlined: the last value read.</Text>}
          </>;
        }}
      </Drawing>
      <Playback clock={clock} stepLabel="Next value" readout={`${steps} of 64 values`} />
    </PlotStage>
    <Legend items={[['Fetched from memory', tone.link, 'band'], ['Already there', tone.good, 'band'], ['Row in the cache', tone.store, 'band']]} />
    <ControlGroup title="Walk and cache">
      <Segmented label="Read the table" value={order} onChange={setOrder} options={[['row', 'Along rows'], ['column', 'Down columns']]} />
      <Slider name="Rows the cache keeps" min={1} max={8} value={slots} onChange={setSlots} />
    </ControlGroup>
  </Bench>;
}

const scales = [0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000];

export function CodecLab() {
  const [size, setSize] = useState(200);
  const [share, setShare] = useState(30);
  const [rate, setRate] = useState(5);
  const [codec, setCodec] = useState(40);
  const result = compareCodec({ size, ratio: share / 100, rate, codec });
  const longest = Math.max(result.plain, result.total);
  const top = scales.find(value => value >= longest * 1.02);
  const saves = result.plain - result.total;
  const digits = longest < 10 ? 2 : 1;
  const even = Math.abs(saves) < 0.5 / 10 ** digits;
  return <Bench caption="Encoding, transfer and decoding follow one another. The work is given in milliseconds for each megabyte of original data, three quarters for encoding and one for decoding. Start-up time of the connection is left out."
    items={[['As it is', ms(result.plain, digits)], ['Compressed', ms(result.total, digits)], ['Bytes sent', `${(size * share / 100).toFixed(0)} of ${size} kB`]]}
    result={even ? `Both ways take ${Math.abs(saves) < 1e-9 ? '' : 'almost '}the same time.` : result.breakEven <= 0 ? 'Nothing gets smaller here, so the work is wasted.'
      : `Compression is ${ms(Math.abs(saves), digits)} ${saves > 0 ? 'faster' : 'slower'}. With this format it helps on links below ${result.breakEven.toFixed(1)} MB/s.`}>
    <PlotStage formula="time from start to usable data" status={even ? 'equal' : saves > 0 ? 'compress' : 'send as it is'} tone={saves > 0 ? 'success' : 'signal'}>
      <Drawing height={184} label={`As it is ${ms(result.plain, 1)}. Compressed: encode ${ms(result.encode, 1)}, transfer ${ms(result.transfer, 1)}, decode ${ms(result.decode, 1)}.`}>
        {width => {
          const x = value => 14 + value * (width - 34) / top;
          const steps = [[0, result.encode, tone.work], [result.encode, result.encode + result.transfer, tone.link], [result.encode + result.transfer, result.total, tone.work]];
          return <>
            <Text x={14} y={20} anchor="start">as it is</Text><Bar x={x(0)} y={28} w={Math.max(1, x(result.plain) - x(0))} h={30} tone={tone.link} strong />
            <Text x={14} y={82} anchor="start">compressed</Text>{steps.map(([from, to, colour]) => <Bar key={from + colour} x={x(from)} y={90} w={Math.max(1, x(to) - x(from))} h={30} tone={colour} strong />)}
            <path d={`M${x(0)} 134H${x(top)}`} stroke={c.axis} strokeWidth="1.6" />{[0, top / 2, top].map(value => <g key={value}><path d={`M${x(value)} 130v8`} stroke={c.axis} strokeWidth="1.6" /><Text x={x(value)} y={154} anchor={value === top ? 'end' : value ? 'middle' : 'start'} tone={c.muted}>{value}</Text></g>)}
            <Text x={x(top / 2)} y={174} tone={c.muted}>time (ms)</Text>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <Legend items={[['Transfer', tone.link, 'band'], ['Encode and decode', tone.work, 'band']]} />
    <ControlGroup title="Data and link">
      <Slider name="Payload" min={10} max={1000} step={10} value={size} format={value => value + ' kB'} onChange={setSize} />
      <Slider name="Size after compression" min={10} max={100} step={5} value={share} format={value => value + '%'} onChange={setShare} />
      <Slider name="Link speed" min={1} max={100} step={0.5} value={rate} format={value => value + ' MB/s'} onChange={setRate} />
      <Slider name="Work for each megabyte" min={5} max={100} step={5} value={codec} format={value => value + ' ms'} onChange={setCodec} />
    </ControlGroup>
  </Bench>;
}
