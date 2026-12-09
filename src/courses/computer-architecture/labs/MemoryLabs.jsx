import React, { useMemo, useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { Box } from '../Diagrams.jsx';
import { count, DataDisclosure, DataTable, decimal, percent, Select, Stepper } from './LabControls.jsx';
import { amat, associativities, cacheBytes, hitTime, simulate, traces } from './cache.js';
import { evaluate, formatBytes, intensityAt, memoryParameters, presets, roofline } from './memory.js';
import { patterns as addressPatterns, runPattern } from './translate.js';
import { hex } from './rv32.js';

const blocks = [16, 32, 64, 128];
const missName = { hit: 'Hit', compulsory: 'Compulsory miss', capacity: 'Capacity miss', conflict: 'Conflict miss' };

function CacheAddress({ geometry, record, policy }) {
  const fields = [
    { label: 'Tag', bits: geometry.tagBits, value: hex(record.tag), x: 3, width: 98, tone: 'control' },
    { label: 'Set index', bits: geometry.indexBits, value: record.setIndex, x: 101, width: 98, tone: 'return' },
    { label: 'Offset (B)', bits: geometry.offsetBits, value: record.offset, x: 199, width: 98, tone: 'signal' },
  ];
  const slots = record.snapshot[record.setIndex];
  return <figure className="lab-figure extra-plot">
    <svg viewBox="0 0 300 100" role="img" aria-label={`Address ${hex(record.address)}. Tag ${hex(record.tag)}, set ${record.setIndex}, byte offset ${record.offset}. ${record.kind}.`}>
      {fields.map(({ label, bits, value, ...layout }) =>
        <Box key={label} {...layout} y={12} height={74} lines={[label, `${bits} bits`, String(value)]} />
      )}
    </svg>
    <figcaption>Set {record.setIndex} after access {record.access}. Valid tags run from {policy === 'lru' ? 'least to most recently used' : 'earliest to latest inserted'}.</figcaption>
    <div className="arch-slots">{slots.map(tag => <span key={tag} data-current={tag === record.tag}>
      {hex(tag)}{tag === record.tag ? ' · accessed' : ''}
    </span>)}</div>
  </figure>;
}

export function CacheHierarchyLab({ initialTrace = 'conflict', initialWays = '1' }) {
  const [traceId, setTraceId] = useState(initialTrace);
  const [ways, setWays] = useState(initialWays);
  const [policy, setPolicy] = useState('lru');
  const [exponent, setExponent] = useState(5);
  const [penalty, setPenalty] = useState(50);
  const [step, setStep] = useState(1);
  const trace = useMemo(() => traces[traceId].make(), [traceId]);
  const runs = useMemo(() => blocks.map(blockBytes => simulate({ trace, blockBytes, ways, policy })), [trace, ways, policy]);
  const result = runs[exponent - 4];
  const record = result.records[step - 1];
  const mean = run => amat(hitTime, run.missRate, penalty);
  const residual = policy === 'fifo' ? 'Conflict / policy' : 'Conflict';
  const outcome = item => item.kind === 'conflict' && policy === 'fifo' ? 'Conflict / policy miss' : missName[item.kind];
  const maxY = Math.ceil((penalty + 1) / 4) * 4;
  return <div className="extra-lab arch-lab">
    <div className="arch-controls">
      <Select label="Access trace" value={traceId} options={traces} onChange={value => { setTraceId(value); setStep(1); }} />
      <Select label="Associativity" value={ways} options={associativities} onChange={setWays} />
      <Select label="Replacement policy" value={policy} options={{ lru: 'Least recently used (LRU)', fifo: 'First in, first out (FIFO)' }} onChange={setPolicy} />
      <Slider name="Block size" value={exponent} min={4} max={7} format={value => `${2 ** value} B`} onChange={setExponent} />
      <Slider name="L1 miss penalty" value={penalty} min={10} max={200} step={5} format={count('cycles')} onChange={setPenalty} />
    </div>
    <Stepper name="Inspect access" unit="Access" value={step} max={trace.length} onChange={setStep} />
    <Metrics items={[
      ['Trace hit rate', percent(result.hitRate)], ['Average access time', decimal(mean(result)) + ' cycles'],
      ['Compulsory / capacity / ' + residual.toLowerCase(), `${result.counts.compulsory} / ${result.counts.capacity} / ${result.counts.conflict}`],
      ['Tag + valid + dirty overhead', percent(result.geometry.overhead)], ['Selected access', outcome(record)],
    ]} />
    <p>{cacheBytes} B total, {result.geometry.sets} {result.geometry.sets === 1 ? 'set' : 'sets'} × {result.geometry.ways} {result.geometry.ways === 1 ? 'way' : 'ways'}.
      {policy === 'fifo' && ' A miss that a fully associative LRU cache avoids can come from FIFO replacement or from set mapping.'}</p>
    <CacheAddress geometry={result.geometry} record={record} policy={policy} />
    <Axes responsive label={`Average memory access time in cycles by block size in bytes. Selected ${2 ** exponent}-byte block: ${decimal(mean(result))} cycles.`}
      xLabel="Block size (B)" yLabel="AMAT (cycles)" xDomain={[12, 136]} yDomain={[0, maxY]}
      xTicks={blocks} compactXTicks={blocks} yTicks={[0, maxY / 4, maxY / 2, 3 * maxY / 4, maxY]}>
      {(x, y) => <>
        <polyline points={runs.map((run, i) => `${x(blocks[i])},${y(mean(run))}`).join(' ')} fill="none"
          stroke={color.lime} strokeWidth="2" vectorEffect="non-scaling-stroke" />
        {runs.map((run, i) => <circle key={blocks[i]} cx={x(blocks[i])} cy={y(mean(run))}
          r={run === result ? 6 : 3} fill={run === result ? 'var(--plot)' : color.lime}
          stroke={run === result ? color.blue : color.lime} strokeWidth="2" />)}
      </>}
    </Axes>
    <DataDisclosure summary="Inspect access trace, cache directory and block-size comparison">
      <DataTable label="Cache directory after selected access" headers={['Set', 'Valid tags', 'Empty ways']}
        rows={record.snapshot.map((tags, index) => [index, tags.map(hex).join(', ') || '—', result.geometry.ways - tags.length])} />
      <DataTable label="Access trace" headers={['Access', 'Address', 'Tag', 'Set', 'Offset (B)', 'Result', 'Evicted tag']}
        rows={result.records.map(item => [item.access, hex(item.address), hex(item.tag), item.setIndex, item.offset, outcome(item),
          item.evicted === null ? '—' : hex(item.evicted)])} />
      <DataTable label="Block sizes compared" headers={['Block (B)', 'AMAT (cycles)', 'Compulsory', 'Capacity', residual]}
        rows={runs.map((run, i) => [blocks[i], decimal(mean(run)), run.counts.compulsory, run.counts.capacity, run.counts.conflict])} />
    </DataDisclosure>
  </div>;
}

const octavePoints = Array.from({ length: 10 }, (_, i) => 2 ** (i - 3));
const log = Math.log2;

function RooflineChart({ intensity, peak, bandwidth, result }) {
  const theoretical = value => roofline(value, peak, bandwidth);
  const effective = value => roofline(value, peak, result.effectiveBandwidth);
  const curve = (fn, ridge) => {
    const samples = ridge > 0.125 && ridge < 64 ? [0.125, ridge, 64] : [0.125, 64];
    return samples.map(value => [log(value), log(fn(value))]);
  };
  const ridge = log(result.ridge);
  const yCeiling = Math.ceil(log(peak));
  return <Axes responsive label={`Log–log roofline. Arithmetic intensity in FLOP per byte, performance in GFLOP per second. Solid peak bandwidth, dashed effective bandwidth, diamond at ${decimal(intensity, 3)} FLOP per byte and ${decimal(result.attainable)} GFLOP per second.`}
    xLabel="Intensity (FLOP/B)" yLabel="Performance (GFLOP/s)"
    xDomain={[-3, 6]} yDomain={[-2, yCeiling]} xTicks={[]} yTicks={[]}>
    {(x, y, top, bottom) => {
      const compact = x(6) - x(-3) < 300;
      const xTicks = compact ? [0.25, 1, 4, 16, 64] : octavePoints;
      const yTicks = [-2, 0, 2, 4, 6, 8].filter(tick => tick <= yCeiling);
      const pointX = x(log(intensity));
      const pointY = y(log(result.attainable));
      return <>
        {xTicks.map(value => <g key={value}>
          <line className="gridline" x1={x(log(value))} x2={x(log(value))} y1={top} y2={bottom} />
          <text x={x(log(value))} y={bottom + 18} textAnchor="middle">{value}</text>
        </g>)}
        {yTicks.map(tick => <g key={tick}>
          <line className="gridline" x1={x(-3)} x2={x(6)} y1={y(tick)} y2={y(tick)} />
          <text x={x(-3) - 7} y={y(tick) + 4} textAnchor="end">{2 ** tick}</text>
        </g>)}
        {ridge >= -3 && ridge <= 6 && <line x1={x(ridge)} x2={x(ridge)} y1={top} y2={bottom}
          stroke={color.amber} strokeWidth="2" strokeDasharray="2 4" />}
        <line x1={x(-3)} x2={x(6)} y1={y(log(peak))} y2={y(log(peak))}
          stroke={color.teal} strokeWidth="2" strokeDasharray="8 3 2 3" />
        {[[theoretical, result.ridge, color.lime, undefined], [effective, result.effectiveRidge, color.blue, '6 4']].map(([fn, knee, stroke, dash]) =>
          <polyline key={stroke} points={curve(fn, knee).map(([lx, ly]) => `${x(lx)},${y(ly)}`).join(' ')}
            stroke={stroke} strokeDasharray={dash} strokeWidth={dash ? 2 : 3} fill="none" vectorEffect="non-scaling-stroke" />
        )}
        <path d={`M${pointX} ${pointY - 6}l6 6-6 6-6-6Z`} fill={color.blue} stroke="var(--plot)" strokeWidth="1.5" />
      </>;
    }}
  </Axes>;
}

export function MemoryRooflineLab({ initialIntensity = 4, initialPreset = 'stream4k' }) {
  const [index, setIndex] = useState(() => Math.round(3 * (log(initialIntensity) + 3)));
  const [peak, setPeak] = useState(64);
  const [bandwidth, setBandwidth] = useState(32);
  const [preset, setPreset] = useState(initialPreset);
  const intensity = intensityAt(index);
  const result = evaluate({ intensity, peakGflops: peak, bandwidthGBs: bandwidth, preset });
  return <div className="extra-lab arch-lab">
    <p>Equal distances on either log axis mean equal ratios. From 0.25 to 0.5 FLOP/B takes as much space as from 2 to 4 FLOP/B. Find the intensity below the diamond, then read the performance to its left.</p>
    <div className="arch-controls">
      <Slider name="Arithmetic intensity" value={index} min={0} max={27} format={value => decimal(intensityAt(value), 3) + ' FLOP/B'} onChange={setIndex} />
      <Slider name="Peak compute" value={peak} min={16} max={256} step={16} format={count('GFLOP/s')} onChange={setPeak} />
      <Slider name="Memory bandwidth" value={bandwidth} min={10} max={120} format={count('GB/s')} onChange={setBandwidth} />
      <Select label="Page and access preset" value={preset} options={presets} onChange={setPreset} />
    </div>
    <Metrics items={[
      ['Attainable performance', decimal(result.attainable) + ' GFLOP/s'], ['Peak-bandwidth ridge', decimal(result.ridge) + ' FLOP/B'],
      ['Regime at effective bandwidth', result.regime], ['TLB reach', formatBytes(result.reachBytes)],
      ['Effective bandwidth', decimal(result.effectiveBandwidth) + ' GB/s'],
    ]} />
    <RooflineChart {...{ intensity, peak, bandwidth, result }} />
    <Legend items={[
      ['Peak-bandwidth roof · solid', color.lime], ['Effective roof · dashed, diamond at kernel', color.blue],
      ['Compute ceiling · dash-dot', color.teal], ['Peak-bandwidth ridge · dotted', color.amber],
    ]} />
    <DataDisclosure summary="Inspect roofline, bandwidth and TLB data">
      <DataTable label="Ceilings at each factor-of-two tick" headers={['Intensity (FLOP/B)', 'Peak roof (GFLOP/s)', 'Effective roof (GFLOP/s)']}
        rows={octavePoints.map(value => [value, decimal(roofline(value, peak, bandwidth)), decimal(roofline(value, peak, result.effectiveBandwidth))])} />
      <DataTable label="Memory preset parameters and results" headers={['Quantity', 'Value']} rows={[
        ['Page size', formatBytes(presets[preset].pageBytes)], ['TLB entries', memoryParameters.tlbEntries],
        ['TLB miss rate', percent(result.tlbMiss)], ['DRAM row miss rate', percent(result.rowMiss)],
        ['Mean request latency', decimal(result.latencyNs) + ' ns'], ['Outstanding lines', memoryParameters.outstanding],
        ['Bytes in flight', formatBytes(memoryParameters.outstanding * memoryParameters.lineBytes)],
        ['Effective ridge', decimal(result.effectiveRidge) + ' FLOP/B'],
      ]} />
    </DataDisclosure>
  </div>;
}

const translationOutcome = { hit: 'TLB hit', walk: 'Page-table walk', 'page fault': 'Page fault · invalid entry', 'protection fault': 'Page fault · permission denied' };

export function TranslationLab({ initialPattern = 'thrash', initialEntries = 4 }) {
  const [pattern, setPattern] = useState(initialPattern);
  const [entries, setEntries] = useState(initialEntries);
  const [mapping, setMapping] = useState('pages');
  const [step, setStep] = useState(1);
  const result = runPattern(pattern, entries, mapping);
  const event = result.accesses[step - 1];
  const physical = item => item.physical === undefined ? 'Fault' : hex(item.physical);
  return <div className="extra-lab arch-lab">
    <div className="arch-controls">
      <Select label="Access pattern" value={pattern} options={addressPatterns} onChange={value => { setPattern(value); setStep(1); }} />
      <Select label="Page mapping" value={mapping} options={{ pages: '4 KiB pages', mega: 'One 4 MiB megapage' }} onChange={setMapping} />
      <Slider name="TLB capacity" value={entries} min={1} max={8} format={count('entries')} onChange={setEntries} />
    </div>
    <Stepper name="Inspect translation" unit="Access" value={step} max={result.total} onChange={setStep} />
    <Metrics items={[
      ['Trace TLB hit rate', percent(result.hitRate)], ['Trace table reads', result.walkReads],
      ['Selected result', translationOutcome[event.outcome]], ['Virtual byte address', hex(event.address)], ['Physical byte address', physical(event)],
    ]} />
    <ol>{event.steps.map(message => <li key={message}>{message}</li>)}</ol>
    <DataDisclosure summary="Inspect address fields and translation trace">
      <DataTable label="Translation trace" headers={['Access', 'Virtual address', 'VPN₁', 'VPN₀', 'Offset (B)', 'Result', 'Physical address', 'Table reads']}
        rows={result.accesses.map((item, i) => [i + 1, hex(item.address), item.vpn1, item.vpn0, item.offset,
          translationOutcome[item.outcome], physical(item), item.walkReads])} />
    </DataDisclosure>
  </div>;
}
