import React, { useState } from 'react';
import { cacheTrace } from './models.js';
import { laneCounts, offloadTimes, publishTrace, trip } from './hardware.js';
import { Arrow, c, ChipToggle, Label, Mark, Note, Segmented, Slider, Slot, Slots, Span, StepLab, tone, useSteps } from './parts.jsx';

export function CacheLab() {
  const [layout, setLayout] = useState('adjacent');
  const { at, setIndex } = useSteps(4);
  const separate = layout === 'separate';
  const steps = Array.from({ length: 17 }, (_, n) => {
    if (!n) return { message: 'Neither core has a copy of a line yet. Both counters are 0.' };
    const core = (n - 1) % 2;
    const taken = cacheTrace(n, separate).invalidations > cacheTrace(n - 1, separate).invalidations;
    return { message: `Write ${n}: core ${core} adds 1 to counter ${'AB'[core]}. ${taken ? `Core ${1 - core} loses its copy of the line.` : n <= (separate ? 2 : 1) ? 'It fetches the line. No other core had it.' : 'It already has the line.'}` };
  });
  const index = at(steps);
  const { states, invalidations } = cacheTrace(index, separate);
  const values = [Math.ceil(index / 2), Math.floor(index / 2)];
  const marks = (line, shown) => Array.from({ length: 8 }, (_, k) => {
    const which = !separate ? line === 0 ? [0, 1].indexOf(k) : -1 : k === 0 ? line : -1;
    return which < 0 ? { v: '', tone: tone.rest } : { v: shown[which], tone: which ? tone.b : tone.a, strong: true };
  });
  return <StepLab inset={0.04} title={separate ? 'Each counter has its own line' : 'Two counters in one line'} status={`${invalidations} lost ${invalidations === 1 ? 'copy' : 'copies'}`} height={252} steps={steps} index={index} onStep={setIndex}
    label={`${index} write${index === 1 ? '' : 's'}. ${invalidations} ${invalidations === 1 ? 'copy was' : 'copies were'} taken away. ${steps[index].message}`}
    draw={w => {
      const half = (w - 24) / 2;
      const core = index ? (index - 1) % 2 : -1;
      return <>
        {[0, 1].map(k => { const x = 8 + k * (half + 8); const own = states[k] === 'M'; const cell = (half - 12) / 8; return <g key={k}>
          <Mark x={x + half / 2} y={18} color={k ? tone.b : tone.a}>{`core ${k}`}</Mark><rect x={x} y={26} width={half} height={74} rx="7" fill={core === k ? k ? tone.b : tone.a : c.axis} fillOpacity=".09" stroke={core === k ? k ? tone.b : tone.a : c.axis} strokeWidth={core === k ? 2.4 : 1.4} />
          {own ? <Slots x={x + 6} y={36} w={cell} h={28} items={marks(separate ? k : 0, values)} /> : <Slot x={x + 6} y={36} w={half - 12} h={28} tone={tone.rest} dash />}
          <Note x={x + half / 2} y={86}>{own ? `has line ${separate ? k : 0}` : index > k ? 'copy lost' : 'no copy'}</Note></g>; })}
        <Mark x={8} y={132} anchor="start">Where the counters lie in memory</Mark>
        {[0, 1].map(line => { const x = 8 + line * (half + 8); const cell = half / 8; return <g key={line}><Slots x={x} y={142} w={cell} h={28} items={marks(line, 'AB')} /><Note x={x + half / 2} y={188}>{`line ${line}, 64 bytes`}</Note></g>; })}
        <Mark x={w / 2} y={224} color={invalidations ? tone.bad : tone.good}>{invalidations ? `${invalidations} ${invalidations === 1 ? 'copy' : 'copies'} taken away` : 'no copy taken away'}</Mark>
      </>;
    }}
    legend={[['counter A, core 0', tone.a], ['counter B, core 1', tone.b], ['no copy, or other data', tone.rest]]}
    metrics={[['Writes', index], ['Copies taken away', invalidations], ['Space for both counters', separate ? '128 bytes' : '64 bytes']]}
    caption="The boxes of a core show the counts in its copy. The lower row shows the places of A and B. The cores write in turn. Only a core with the one valid copy of a line may write to it. The counts are events, not times.">
    <Segmented label="Distance between the counters" value={layout} onChange={setLayout} options={[['adjacent', '8 bytes'], ['separate', '64 bytes']]} />
  </StepLab>;
}

export function PublishLab() {
  const [mode, setMode] = useState('release');
  const [early, setEarly] = useState(false);
  const { events, edges, reads, ordered } = publishTrace(mode, early);
  const verdict = !reads ? 'The flag was still false. The reader leaves the data alone and has to look again.' : ordered ? 'The solid arrows lead from the write of the mean to the read. The reader must see 290.' : 'No solid arrow links the writer to the reader. The dashed arrow shows that the reader saw true, but the mean could still have its old value.';
  return <StepLab inset={0.04} title="Does the order carry across?" status={!reads ? 'reader waits' : ordered ? '290 is guaranteed' : 'not guaranteed'} height={226}
    label={verdict}
    draw={w => {
      const wide = w >= 420;
      const start = wide ? 60 : 4;
      const box = wide ? 86 : 68;
      const gap = (w - start - 4 - box * 4) / 3;
      // On a narrow screen a step may sit under the step before it, but never two steps of one lane.
      const spot = k => wide ? start + box / 2 + k * (box + gap) : early ? [box / 2 + 4, w - box * 1.5 - 20, w - box / 2 - 4, w - box / 2 - 4][k] : [box / 2 + 4, box * 1.5 + 20, w - box * 1.5 - 20, w - box / 2 - 4][k];
      const at = Object.fromEntries(events.map(([id, who], k) => [id, [spot(k), who === 'W' ? 58 : 146]]));
      const text = { data: wide ? 'mean = 290' : 'mean 290', flag: wide ? 'ready = true' : 'ready', load: early ? 'sees false' : 'sees true', use: early ? 'waits' : wide ? 'reads mean' : 'reads it' };
      return <>
        <Label x={4} y={wide ? 63 : 16} anchor="start" size={13}>writer</Label><Label x={4} y={wide ? 151 : 126} anchor="start" size={13}>reader</Label>
        {edges.map(([a, b]) => at[a][1] === at[b][1] ? <Arrow key={a + b} x1={at[a][0] + box / 2} y1={at[a][1]} x2={at[b][0] - box / 2 - 1} y2={at[b][1]} color={tone.good} width={3} /> : <Arrow key={a + b} x1={at[a][0]} y1={at[a][1] + 16} x2={at[b][0]} y2={at[b][1] - 18} color={tone.good} width={3} />)}
        {mode === 'relaxed' && !early && <Arrow x1={at.flag[0]} y1={at.flag[1] + 16} x2={at.load[0]} y2={at.load[1] - 18} color={tone.rest} width={2} dashed="5 4" />}
        {events.map(([id, who], k) => { const [x, y] = at[id]; return <g key={id}><Slot x={x - box / 2} y={y - 15} w={box} h={32} mono={false} tone={id === 'use' ? !reads ? tone.rest : ordered ? tone.good : tone.bad : who === 'W' ? tone.a : tone.b} strong={id === 'use'}>{text[id]}</Slot><Note x={x} y={who === 'W' ? 36 : 178}>{k + 1}</Note></g>; })}
        <Mark x={w / 2} y={208} color={!reads ? c.ink : ordered ? tone.good : tone.bad}>{!reads ? 'no data is read' : ordered ? 'write before read: promised' : 'write before read: not promised'}</Mark>
      </>;
    }}
    legend={[['promised order', tone.good], ...(mode === 'relaxed' && !early ? [['the flag value only', tone.rest, 'dashed']] : [])]}
    caption="The numbers show the order in time in this run. Solid arrows show the order the language guarantees. A dashed arrow shows only which flag value the reader saw.">
    <p className="step-kit-said" role="status">{verdict}</p>
    <Segmented label="The flag is stored and loaded with" value={mode} onChange={setMode} options={[['release', 'Release and acquire'], ['relaxed', 'Relaxed']]} />
    <ChipToggle label="The reader looks before the flag is set" checked={early} onChange={setEarly} />
  </StepLab>;
}

export function LanesLab() {
  const [count, setCount] = useState(18);
  const [lanes, setLanes] = useState(4);
  const [layout, setLayout] = useState('arrays');
  const { vectors, tail, steps, loads } = laneCounts(count, lanes, layout);
  const summary = lanes === 1 ? 'no vectors' : `${vectors} whole ${vectors === 1 ? 'vector' : 'vectors'}, ${tail} left over`;
  const records = layout === 'records';
  const colorOf = k => k >= vectors * lanes ? tone.hold : Math.floor(k / lanes) % 2 ? tone.b : tone.a;
  const cells = records ? Array.from({ length: count * 2 }, (_, k) => k % 2 ? { v: 't', tone: tone.rest } : { v: k / 2, tone: colorOf(k / 2), strong: true }) : Array.from({ length: count }, (_, k) => ({ v: k, tone: colorOf(k), strong: true }));
  const per = w => Math.floor((w - 16) / 29 / 8) * 8 || 8;
  const rows = w => Math.ceil(64 / per(w));
  return <StepLab inset={0.04} title={lanes === 1 ? 'One reading at a time' : vectors ? `${lanes} readings in one calculation` : `Too few readings to fill ${lanes} lanes`} status={`${steps} ${steps === 1 ? 'calculation' : 'calculations'}`} height={w => 84 + rows(w) * 34}
    label={`${count} reading${count === 1 ? '' : 's'} with ${lanes} lane${lanes === 1 ? '' : 's'}: ${summary}.`}
    draw={w => {
      const n = per(w);
      const cell = Math.min(36, (w - 16) / n);
      return <>
        <Mark x={8} y={18} anchor="start">{records ? 'Records: a temperature and its time' : 'Temperatures side by side'}</Mark>
        {Array.from({ length: Math.ceil(cells.length / n) }, (_, r) => <Slots key={r} x={8} y={28 + r * 34} w={cell} h={28} items={cells.slice(r * n, (r + 1) * n)} />)}
        <Note x={8} y={28 + Math.ceil(cells.length / n) * 34 + 18} anchor="start">{summary}</Note>
      </>;
    }}
    legend={[...(vectors ? [['whole vectors, in turn', tone.a], ['', tone.b]] : []), ...(tail ? [['one at a time', tone.hold]] : []), ...(records ? [['time, not needed', tone.rest]] : [])].filter(([name]) => name)}
    metrics={[['Calculations', `${vectors} + ${tail} = ${steps}`], ['Loads from memory', loads], ['Without lanes', count]]}
    caption="The numbers are the positions of the readings. Neighbouring vectors are drawn in two tones. Whether a real program uses vector instructions is up to the compiler.">
    <Slider name="Readings" value={count} min={1} max={32} onChange={setCount} />
    <Segmented label="Lanes" value={lanes} onChange={setLanes} options={[[1, '1'], [2, '2'], [4, '4'], [8, '8']]} />
    <Segmented label="Layout in memory" value={layout} onChange={setLayout} options={[['arrays', 'One array for each field'], ['records', 'Array of records']]} />
  </StepLab>;
}

export function OffloadLab() {
  const [rounds, setRounds] = useState(1);
  const [keep, setKeep] = useState(false);
  const { cpu, gpu, trips } = offloadTimes(rounds, keep);
  const crossing = Array.from({ length: 20 }, (_, k) => k + 1).find(n => offloadTimes(n, keep).gpu < offloadTimes(n, keep).cpu);
  return <StepLab inset={0.04} title="Calculation and travel" status={gpu < cpu ? 'GPU is faster' : 'CPU is faster'} height={230}
    label={`${rounds} filter round${rounds === 1 ? '' : 's'}: CPU ${cpu.toFixed(1)} milliseconds, GPU path ${gpu.toFixed(1)} milliseconds.`}
    draw={w => {
      const x = 46;
      // Sending in every round is always the slowest path, so its time sets the scale for both settings.
      const most = rounds * (trip.send + trip.kernel + trip.back);
      const s = (w - x - 16) / most;
      const tick = [1, 2, 5, 10, 20, 50].find(step => most / step < 6);
      const parts = keep ? [['send', trip.send], ...Array.from({ length: rounds }, () => ['kernel', trip.kernel]), ['back', trip.back]] : Array.from({ length: rounds }, () => [['send', trip.send], ['kernel', trip.kernel], ['back', trip.back]]).flat();
      let from = 0;
      return <>
        <Label x={x - 8} y={46} anchor="end" size={13}>CPU</Label>{Array.from({ length: rounds }, (_, k) => <Span key={k} x={x + k * trip.cpu * s} y={28} w={trip.cpu * s - Math.min(1, s)} color={tone.a}>{rounds < 6 && w > 330 || rounds < 4 ? 'filter' : ''}</Span>)}
        <Mark x={x} y={74} anchor="start">{`${cpu.toFixed(1)} ms`}</Mark>
        <Label x={x - 8} y={116} anchor="end" size={13}>GPU</Label>{parts.map(([kind, time], k) => { const start = from; from += time; return <Span key={k} x={x + start * s} y={98} w={Math.max(0.8, time * s - Math.min(1, s))} color={kind === 'kernel' ? tone.good : tone.hold} strong={kind === 'kernel'}>{kind !== 'kernel' && time * s > 50 ? kind === 'send' ? 'send' : 'return' : ''}</Span>; })}
        <Mark x={x} y={144} anchor="start">{`${gpu.toFixed(1)} ms`}</Mark><line x1={x} x2={x + most * s} y1={156} y2={156} stroke={c.axis} strokeWidth="1.4" />
        {Array.from({ length: Math.floor(most / tick) + 1 }, (_, k) => k * tick).map(t => <g key={t}><line x1={x + t * s} x2={x + t * s} y1={156} y2={161} stroke={c.axis} strokeWidth="1.4" /><Label x={x + t * s} y={175} size={13} weight={500} mono tone={c.muted}>{t}</Label></g>)}
        <Note x={x + most * s / 2} y={193}>milliseconds</Note><Note x={x} y={220} anchor="start">{`${trips === 1 ? 'one trip' : `${trips} trips`} to the GPU and back`}</Note>
      </>;
    }}
    legend={[['CPU filter, 5 ms', tone.a], ['GPU filter, 0.8 ms', tone.good], ['sending and returning', tone.hold]]}
    metrics={[['CPU path', `${cpu.toFixed(1)} ms`], ['GPU path', `${gpu.toFixed(1)} ms`], ['GPU wins from', crossing ? `${crossing} ${crossing === 1 ? 'round' : 'rounds'}` : 'never here']]}
    caption="Sending takes 3 ms and returning takes 2 ms on each trip, waiting for the result included. The steps do not overlap here.">
    <Slider name="Filter rounds" value={rounds} min={1} max={20} onChange={setRounds} />
    <ChipToggle label="Keep the grids on the GPU between rounds" checked={keep} onChange={setKeep} />
  </StepLab>;
}
