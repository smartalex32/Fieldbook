import React, { useState } from 'react';
import { Bar, Head, Scale, Text, tone, Worker } from '../parts.jsx';
import { Bench, c, ControlGroup, Drawing, FigurePlot, Legend, Playback, PlotStage, Segmented, Slider, StagePair, usePlayhead } from './bench.jsx';
import { field, gridPairs } from './bodies.js';
import { budgetEstimate, frameBudget, pipeline } from './models.js';
import { overLimit, streamWorld } from './streams.js';

const count = value => value.toLocaleString('en-GB');

export function BudgetLab() {
  const [cpu, setCpu] = useState(24);
  const [gpu, setGpu] = useState(24);
  const budget = budgetEstimate(cpu, gpu);
  const runs = pipeline(budget.samples);
  const { slower } = budget;
  const longest = `Picture ${budget.samples.indexOf(budget.peak) + 1} is the longest, because of a slow ${budget.peak.cpu >= budget.peak.gpu ? 'CPU' : 'GPU'} step.`;
  return <Bench
    result={`Over all eight pictures the ${slower} is the slower stage. ${longest} ${budget.misses === 0 ? 'All eight pictures are in time.' : `${budget.misses} of 8 pictures ${budget.misses === 1 ? 'is' : 'are'} late${budget.mean < frameBudget ? ', although the average is below the limit' : ''}.`}`}
    items={[['Longest picture', budget.peak.frame.toFixed(1) + ' ms'], ['Average', budget.mean.toFixed(1) + ' ms'], ['Missed deadlines', budget.misses + ' of 8'], ['Slower stage', slower]]}
    caption="These times are invented and follow a simple rule: a basic time, plus a fixed amount for each worker or shape, plus a small unevenness. Both processors can work at the same time, and they never wait for the screen. The slower stage is the one with the longer average over eight pictures. The time axis of the four pictures changes with the load, so compare it with the marked 16.7 ms. Your own device is not measured here.">
    <StagePair>
      <PlotStage formula="Four pictures pass through two stages" status={`the ${slower} is slower`} tone="primary">
        <Drawing height={204} maxWidth={460} label={`Four pictures on the CPU and the GPU. The ${slower} is the slower stage.`}>
          {width => {
            const end = Math.ceil(runs[3].gpu[1] / 20) * 20;
            const x = value => 42 + value / end * (width - 62);
            return <>
              <Text x={36} y={45} anchor="end">CPU</Text><Text x={36} y={91} anchor="end">GPU</Text>
              {runs.slice(0, 4).map((run, index) => <g key={index}><Bar x={x(run.cpu[0])} y={26} w={x(run.cpu[1]) - x(run.cpu[0]) - 1.5} h={30} tone={tone.world} strong={index % 2 === 0} /><Bar x={x(run.gpu[0])} y={72} w={x(run.gpu[1]) - x(run.gpu[0]) - 1.5} h={30} tone={tone.view} strong={index % 2 === 0} />
                <Text x={(x(run.cpu[0]) + x(run.cpu[1])) / 2} y={18}>{index + 1}</Text><Text x={(x(run.gpu[0]) + x(run.gpu[1])) / 2} y={118}>{index + 1}</Text></g>)}
              <Scale at={x} from={0} to={end} y={130} ticks={[0, end / 2, end]} label="Time (ms)" />
              <path d={`M${x(0)} 184v12M${x(0)} 190H${x(frameBudget)}M${x(frameBudget)} 184v12`} stroke={c.ink} strokeWidth="1.8" /><Text x={x(frameBudget) + 8} y={195} anchor="start">16.7 ms</Text>
            </>;
          }}
        </Drawing>
      </PlotStage>
      <PlotStage formula="Time from one picture to the next" status={`${budget.misses} late`} tone={budget.misses ? 'danger' : 'success'}>
        <Drawing height={220} maxWidth={460} label={`Times of eight pictures. ${budget.misses} are above 16.7 milliseconds.`}>
          {width => <FigurePlot x={38} y={34} w={width - 52} h={140} xDomain={[0.5, 8.5]} yDomain={[0, 24]} xTicks={[1, 2, 3, 4, 5, 6, 7, 8]} yTicks={[0, 8, 16, 24]} xLabel="Picture" yLabel="Slower stage (ms)">
            {(px, py) => <>{budget.samples.map((sample, index) => { const late = sample.frame > frameBudget; return <rect key={index} x={px(index + 0.65)} y={py(sample.frame)} width={px(1.35) - px(0.65)} height={py(0) - py(sample.frame)} fill={late ? tone.bad : tone.good} fillOpacity=".4" stroke={late ? tone.bad : tone.good} strokeWidth="1.6" />; })}
              <path d={`M${px(0.5)} ${py(frameBudget)}H${px(8.5)}`} stroke={c.ink} strokeWidth="1.8" strokeDasharray="6 4" /></>}
          </FigurePlot>}
        </Drawing>
      </PlotStage>
    </StagePair>
    <Legend items={[['CPU', tone.world, 'band'], ['GPU', tone.view, 'band'], ['In time', tone.good, 'band'], ['Late', tone.bad, 'band'], ['16.7 ms, the limit for 60 Hz', c.ink, 'dashed']]} />
    <ControlGroup title="Work for each picture">
      <Slider name="Workers to update on the CPU" value={cpu} min={0} max={128} step={4} onChange={setCpu} />
      <Slider name="Shapes to draw on the GPU" value={gpu} min={0} max={128} step={4} onChange={setGpu} />
    </ControlGroup>
  </Bench>;
}

export function BucketLab() {
  const [workers, setWorkers] = useState(128);
  const [crowd, setCrowd] = useState(0);
  const [cell, setCell] = useState(10);
  const points = field(workers, crowd / 100);
  const grid = gridPairs(points, cell);
  const share = grid.all ? grid.candidates / grid.all : 0;
  const percent = grid.candidates === grid.all ? 100 : Math.min(99, Math.round(share * 100));
  // A cause is named only when one input alone differs from the start.
  const cause = cell > 10 && crowd === 0 ? ' The squares are large, so more workers count as neighbours.' : crowd > 0 && cell === 10 ? ' The workers stand closer together than at the start.' : '';
  return <Bench
    result={`${grid.candidates === grid.all ? 'Every pair is left, so the grid saves nothing here.' : `The grid leaves ${count(grid.candidates)} of ${count(grid.all)} pairs, ${percent}%. The fullest square holds ${grid.fullest} ${grid.fullest === 1 ? 'worker' : 'workers'}.`}${cause}`}
    items={[['All pairs', count(grid.all)], ['Pairs left by the grid', count(grid.candidates)], ['Pairs closer than 2 m', count(grid.touching)], ['Workers in the fullest square', grid.fullest]]}
    caption="The field is 80 m on each side. A worker is compared with those in its own square and in the eight squares around it. Squares must be at least as wide as the 2 m of interest. The time for keeping the grid up to date is not counted.">
    <PlotStage formula="Compare only with neighbours in the grid" status={`${percent}% of all pairs left`} tone={share < 0.25 ? 'success' : share < 0.75 ? 'signal' : 'danger'}>
      <Drawing height={width => Math.min(width, 440) + 34} maxWidth={440} label={`${workers} workers on a field with squares of ${cell} metres. The grid leaves ${grid.candidates} of ${grid.all} pairs.`}>
        {width => {
          const s = (width - 16) / 80;
          return <>
            {[...grid.cells].map(([key, members]) => { const [a, b] = key.split(',').map(Number); return <rect key={key} x={8 + a * cell * s} y={8 + b * cell * s} width={cell * s} height={cell * s} fill={members.length === grid.fullest ? tone.bad : tone.stock} fillOpacity={0.08 + 0.37 * members.length / grid.fullest} />; })}
            <path d={Array.from({ length: 80 / cell + 1 }, (_, index) => `M${8 + index * cell * s} 8v${80 * s}M8 ${8 + index * cell * s}h${80 * s}`).join('')} stroke={c.axis} strokeOpacity=".55" strokeWidth="1" />
            {points.map(([a, b], index) => <circle key={index} cx={8 + a * s} cy={8 + b * s} r="2.8" fill={tone.world} stroke={c.plot} strokeWidth=".7" />)}
            <path d={`M8 ${80 * s + 18}h${20 * s}M8 ${80 * s + 14}v8M${8 + 20 * s} ${80 * s + 14}v8`} stroke={c.axis} strokeWidth="1.6" /><Text x={16 + 20 * s} y={80 * s + 23} anchor="start" tone={c.muted}>20 m</Text>
          </>;
        }}
      </Drawing>
    </PlotStage>
    <Legend items={[['Worker', tone.world, 'dot'], ['Square with workers', tone.stock, 'band'], ['Fullest square', tone.bad, 'band']]} />
    <ControlGroup title="Field">
      <Slider name="Workers" value={workers} min={16} max={256} step={16} onChange={setWorkers} />
      <Slider name="Crowding (%)" value={crowd} min={0} max={100} step={5} onChange={setCrowd} />
      <Segmented label="Side of a square (m)" value={cell} onChange={setCell} options={[[5, '5'], [10, '10'], [20, '20'], [40, '40']]} />
    </ControlGroup>
  </Bench>;
}

const limit = 64;
export function StreamingLab() {
  const [ahead, setAhead] = useState(6);
  const [load, setLoad] = useState(2);
  const [order, setOrder] = useState('swap');
  const run = streamWorld({ ahead, load, order });
  const clock = usePlayhead({ duration: run.length - 1, step: 1, rate: 4 });
  const index = Math.floor(clock.time + 1e-6);
  const now = run[index];
  const passed = run.slice(0, index + 1);
  const peak = Math.max(...passed.map(item => item.memory));
  const holes = passed.filter(item => item.hole).length / 2;
  const last = run.at(-1).time;
  const over = overLimit(now, limit, ahead);
  return <Bench live="off"
    result={now.hole ? 'The worker has reached a part of the map that is not in memory.' : over?.cause === 'wanted' ? `The chunks you want need ${over.memory} MiB on their own, ${over.memory - limit} MiB over the line. Ask for fewer.`
      : over ? `Loading chunk ${now.loading + 1} needs room beside an old one: ${now.memory} MiB, ${now.memory - limit} MiB over the line.`
      : now.loading !== null ? `Chunk ${now.loading + 1} is being loaded. ${now.memory} MiB are in use.` : `Everything that is wanted is in memory: ${now.memory} MiB.`}
    items={[['Memory in use', now.memory + ' MiB'], ['Highest so far', peak + ' MiB'], ['Chunks in memory', now.resident.length], ['Time over missing ground', holes.toFixed(1) + ' s']]}
    caption="Each chunk is 100 m long and takes 6 MiB, and 16 MiB are always in use. The worker is carried along at 25 m/s. One chunk is kept behind, and only one can be loaded at a time. Its memory is taken when loading begins. Extra space for unpacking is left out.">
    <PlotStage formula="Memory = 16 MiB + 6 MiB × chunks" status={now.hole ? 'hole in the map' : now.memory > limit ? 'over 64 MiB' : 'within 64 MiB'} tone={now.hole || now.memory > limit ? 'danger' : 'success'}>
      <Drawing height={334} maxWidth={680} label={`After ${now.time} seconds the worker is over chunk ${now.here + 1}. ${now.resident.length} chunks are in memory and ${now.memory} mebibytes are in use.`}>
        {width => {
          const step = (width - 16) / 14;
          return <>
            <Head y={18}>The map in chunks</Head>
            <Worker x={Math.max(16, Math.min(width - 16, 8 + now.position / 100 * step))} ground={76} scale={0.95} />
            {Array.from({ length: 14 }, (_, chunk) => { const here = now.resident.includes(chunk); const coming = now.loading === chunk; const missing = chunk === now.here && now.hole; const colour = here ? tone.good : coming ? tone.ask : missing ? tone.bad : tone.rest;
              return <rect key={chunk} x={8 + chunk * step + 1} y="78" width={step - 2} height="30" rx="2" fill={colour} fillOpacity={here ? 0.4 : coming ? 0.2 : missing ? 0.3 : 0.05} stroke={colour} strokeWidth="1.8" strokeDasharray={here ? undefined : '4 3'} />; })}
            <FigurePlot x={38} y={150} w={width - 54} h={130} xDomain={[0, last]} yDomain={[0, 90]} xTicks={[0, 10, 20, 30, 40].filter(value => value <= last)} yTicks={[0, 30, 60, 90]} xLabel="Time (s)" yLabel="Memory (MiB)">
              {(px, py) => <>
                <path d={`M${px(0)} ${py(limit)}H${px(last)}`} stroke={c.ink} strokeWidth="1.8" strokeDasharray="6 4" />
                <path d={passed.map((item, k) => k ? `H${px(item.time).toFixed(1)}V${py(item.memory).toFixed(1)}` : `M${px(0)} ${py(item.memory).toFixed(1)}h0.1`).join('')} fill="none" stroke={tone.stock} strokeWidth="2.8" strokeLinejoin="round" />
                <circle cx={px(now.time)} cy={py(now.memory)} r="5" fill={now.memory > limit ? tone.bad : tone.stock} />
              </>}
            </FigurePlot>
          </>;
        }}
      </Drawing>
      <Playback clock={clock} stepLabel="Step by half a second" readout={`${now.time.toFixed(1)} s`} />
    </PlotStage>
    <Legend items={[['In memory', tone.good, 'band'], ['Loading', tone.ask, 'band'], ['Memory in use', tone.stock], ['Limit of 64 MiB', c.ink, 'dashed'], ...now.hole ? [['Missing ground', tone.bad, 'band']] : []]} />
    <ControlGroup title="Streaming">
      <Segmented label="Order" value={order} onChange={setOrder} options={[['swap', 'Load, then drop'], ['first', 'Drop, then load']]} />
      <Slider name="Chunks ahead" value={ahead} min={1} max={9} onChange={setAhead} />
      <Slider name="Time to load a chunk (s)" value={load} min={1} max={8} onChange={setLoad} />
    </ControlGroup>
  </Bench>;
}
