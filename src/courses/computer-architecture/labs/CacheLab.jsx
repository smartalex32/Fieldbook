import React, { useMemo, useState } from 'react';
import { LabInstrument, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Arrow, c, Cross, Fields, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Cell, Note } from '../figures/parts.jsx';
import { tone } from '../tones.js';
import { amat, associativities, hitTime, placements, simulate, traces } from './cache.js';
import { count, DataDisclosure, DataTable, decimal, PaddedDrawing, percent, Select, Stepper } from './LabControls.jsx';

const blocks = [16, 32, 64, 128];
const missNames = { compulsory: 'Compulsory', capacity: 'Capacity', conflict: 'Conflict' };
const shortHex = value => '0x' + value.toString(16).toUpperCase();
const rowHeight = 30;
const topHeight = { strip: 74, matrix: 148 };

/** The recent accesses in order, or the matrix elements in place. */
function Accesses({ width, records, step, matrix }) {
  const outcome = ({ hit }) => hit ? tone.good : tone.bad;
  if (matrix) {
    const cell = 15;
    const left = Math.max(0, width / 2 - 4 * cell - 50);
    return <>
      <Note x={left} y={14} anchor="start">Matrix, each row one block</Note>
      {Array.from({ length: 64 }, (_, i) => <rect key={i} x={left + (i % 8) * cell} y={22 + Math.floor(i / 8) * cell} width={cell - 2} height={cell - 2} rx="1.5" fill={tone.idle} fillOpacity=".06" stroke={tone.idle} />)}
      {records.slice(0, step).map(record => {
        const now = record.access === step;
        return <rect key={record.access} x={left + (record.address % 256) / 4 * cell} y={22 + Math.floor(record.address / 256) * cell} width={cell - 2} height={cell - 2} rx="1.5" fill={outcome(record)} fillOpacity={now ? 0.9 : 0.3} stroke={now ? c.ink : outcome(record)} strokeWidth={now ? 2.4 : 1.2} />;
      })}
      <rect x={left + 8 * cell + 14} y="44" width="12" height="12" rx="2" fill={tone.good} fillOpacity=".3" stroke={tone.good} /><Note x={left + 8 * cell + 32} y={55} anchor="start">hit</Note>
      <rect x={left + 8 * cell + 14} y="68" width="12" height="12" rx="2" fill={tone.bad} fillOpacity=".3" stroke={tone.bad} /><Note x={left + 8 * cell + 32} y={79} anchor="start">miss</Note>
    </>;
  }
  const cell = 46;
  const shown = Math.min(records.length, Math.floor(width / cell));
  const first = Math.max(0, Math.min(step - Math.ceil(shown * 0.6), records.length - shown));
  const left = (width - shown * cell) / 2;
  return <>
    <Note x={0} y={14} anchor="start">Addresses the program reads</Note>
    {records.slice(first, first + shown).map((record, i) => {
      const past = record.access <= step;
      return <g key={record.access}>
        <Cell x={left + i * cell + 2} y={22} w={cell - 4} h={26} label={String(record.address)} fill={past ? tone.value : tone.idle} strong={record.access === step} empty={!past} />
        {past && (record.hit ? <Tick x={left + (i + 0.5) * cell} y={60} size={5} /> : <Cross x={left + (i + 0.5) * cell} y={60} size={5} />)}
      </g>;
    })}
  </>;
}

/** Every line of the cache with the tag it holds, laid out in sets. */
function Directory({ width, geometry: { sets, ways }, lines, record, way }) {
  const single = sets === 1;
  const perRow = single ? Math.min(8, ways) : ways;
  const columns = Math.ceil(sets / 8);
  const label = single ? 0 : 22;
  const cell = Math.min(84, (width / columns - label - 8) / perRow);
  const groupWidth = label + perRow * cell + 8;
  const left = (width - columns * groupWidth) / 2;
  return lines.flatMap((tags, set) => tags.map((tag, i) => {
    const row = single ? Math.floor(i / perRow) : set % 8;
    const x = left + Math.floor(set / 8) * groupWidth + label + (i % perRow) * cell;
    const y = row * rowHeight;
    const now = set === record.setIndex && i === way;
    return <g key={`${set}-${i}`}>
      {!single && i === 0 && <Note x={x - 5} y={y + 18} anchor="end" mono tone={set === record.setIndex ? tone.logic : c.muted}>{set}</Note>}
      <Cell x={x + 1} y={y} w={cell - 2} h={26} fill={now ? (record.hit ? tone.good : tone.bad) : tag === null ? tone.idle : tone.store} empty={tag === null} strong={now} label={tag === null || cell < 28 ? undefined : shortHex(tag)} size={cell < 40 ? 12 : 13} />
    </g>;
  }));
}

function CacheDrawing({ result, record, placed, step, penalty, matrix, sentence, mean }) {
  const { geometry } = result;
  const { sets, ways, tagBits, indexBits, offsetBits } = geometry;
  const top = topHeight[matrix ? 'matrix' : 'strip'];
  const rows = sets === 1 ? Math.ceil(ways / Math.min(8, ways)) : Math.min(8, sets);
  const gridTop = top + 112;
  const timeTop = gridTop + rows * rowHeight + 34;
  return <PaddedDrawing height={timeTop + 78} maxWidth={560} label={`Access ${step}. ${sentence}`}>
    {width => {
      const fields = [
        { size: 1, label: shortHex(record.tag), above: `tag, ${tagBits} bits`, tone: tone.store, strong: true },
        ...(indexBits ? [{ size: 1, label: String(record.setIndex), above: `set, ${indexBits} bit${indexBits > 1 ? 's' : ''}`, tone: tone.logic, strong: true }] : []),
        { size: 1, label: String(record.offset), above: `byte, ${offsetBits} bits`, tone: tone.value },
      ];
      const scale = (width - 74) / (hitTime + 200);
      return <>
        <Accesses {...{ width, step, matrix }} records={result.records} />
        <Note x={0} y={top + 12} anchor="start">{`Address ${record.address}`}</Note>
        <Fields x={0} y={top + 38} w={width} h={30} mono items={fields} />
        <Arrow x1={width / 2} y1={top + 70} x2={width / 2} y2={top + 86} color={indexBits ? tone.logic : tone.store} head={7} />
        <Note x={width / 2} y={top + 102}>{indexBits ? `look in set ${record.setIndex}` : 'compare every tag'}</Note>
        <g transform={`translate(0 ${gridTop})`}><Directory {...{ width, geometry, record }} {...placed} /></g>
        <Note x={width / 2} y={gridTop + rows * rowHeight + 14} tone={record.evicted === null ? c.muted : tone.bad}>{record.evicted === null ? 'nothing pushed out' : `pushed out: tag ${shortHex(record.evicted)}`}</Note>
        {[['this read', record.hit ? hitTime : hitTime + penalty, record.hit ? tone.good : tone.bad], ['average', mean, tone.wait]].map(([name, cycles, fill], i) => <g key={name}>
          <Note x={0} y={timeTop + 16 + i * 27} anchor="start">{name}</Note>
          <rect x="64" y={timeTop + i * 27} width={Math.max(3, cycles * scale - 38 * cycles / 201)} height="22" rx="2" fill={fill} fillOpacity=".3" stroke={fill} strokeWidth="1.6" />
          <Note x={64 + Math.max(3, cycles * scale - 38 * cycles / 201) + 6} y={timeTop + 16 + i * 27} anchor="start" mono>{decimal(cycles, 1)}</Note>
        </g>)}
        <Note x={64} y={timeTop + 72} anchor="start" tone={c.muted}>cycles</Note>
      </>;
    }}
  </PaddedDrawing>;
}

export default function CacheLab({ initialTrace = 'conflict', initialWays = '1', initialStep = 4 }) {
  const [traceId, setTraceId] = useState(initialTrace);
  const [ways, setWays] = useState(initialWays);
  const [chosenPolicy, setPolicy] = useState('lru');
  const [exponent, setExponent] = useState(5);
  const [penalty, setPenalty] = useState(50);
  const [step, setStep] = useState(initialStep);
  const trace = useMemo(() => traces[traceId].make(), [traceId]);
  const runs = useMemo(() => {
    const all = policy => blocks.map(blockBytes => simulate({ trace, blockBytes, ways, policy }));
    return { lru: all('lru'), fifo: all('fifo') };
  }, [trace, ways]);
  const index = exponent - 4;
  const policyMatters = runs.lru[index].records.some(({ hit }, i) => hit !== runs.fifo[index].records[i].hit);
  const policy = policyMatters ? chosenPolicy : 'lru';
  const result = runs[policy][index];
  const placed = useMemo(() => placements(result), [result]);
  const record = result.records[step - 1];
  const mean = run => amat(hitTime, run.missRate, penalty);
  const conflict = policy === 'fifo' ? 'Conflict or policy' : 'Conflict';
  const outcome = item => item.hit ? 'Hit' : `${item.kind === 'conflict' ? conflict : missNames[item.kind]} miss`;
  const reason = { compulsory: 'This block has never been asked for before.', capacity: 'The blocks in use do not all fit in the cache.', conflict: policy === 'fifo' ? 'Its set gave the place to another block, although there is room elsewhere or a different choice would have kept it.' : 'Its set gave the place to another block, although the cache as a whole has room.' };
  const sentence = record.hit ? `Address ${record.address} is a hit. Set ${record.setIndex} holds its tag.` : `Address ${record.address} is a miss. ${reason[record.kind]}`;
  return <LabInstrument className="arch-lab">
    <PlotStage formula={`${result.geometry.sets} set${result.geometry.sets === 1 ? '' : 's'} × ${result.geometry.ways} way${result.geometry.ways === 1 ? '' : 's'} × ${2 ** exponent} B`} status={outcome(record)} tone={record.hit ? 'success' : 'signal'}>
      <CacheDrawing {...{ result, record, step, penalty, sentence }} placed={placed[step - 1]} matrix={traceId.startsWith('matrix')} mean={mean(result)} />
    </PlotStage>
    <p role="status">{sentence}</p>
    <Stepper name="Inspect access" unit="Access" value={step} max={trace.length} onChange={setStep} />
    <div className="arch-controls">
      <Select label="Access trace" value={traceId} options={traces} onChange={value => { setTraceId(value); setStep(value.startsWith('matrix') ? 12 : 4); }} />
      <Select label="Associativity" value={ways} options={associativities} onChange={setWays} />
      {policyMatters && <Select label="Replacement policy" value={policy} options={{ lru: 'Least recently used (LRU)', fifo: 'First in, first out (FIFO)' }} onChange={setPolicy} />}
      <Slider name="Block size" value={exponent} min={4} max={7} format={value => `${2 ** value} B`} onChange={setExponent} />
      <Slider name="Miss penalty" value={penalty} min={10} max={200} step={5} format={count('cycles')} onChange={setPenalty} />
    </div>
    <Metrics items={[
      ['Trace hit rate', percent(result.hitRate)], ['Average access time', decimal(mean(result)) + ' cycles'],
      ['Compulsory / capacity / ' + conflict.toLowerCase(), `${result.counts.compulsory} / ${result.counts.capacity} / ${result.counts.conflict}`],
      ['Tag, valid and dirty bits', `${percent(result.geometry.overhead)} extra`],
    ]} />
    <DataDisclosure summary="See every access and compare block sizes">
      <DataTable label="Every access" headers={['Access', 'Address', 'Tag', 'Set', 'Byte', 'Result', 'Pushed out']}
        rows={result.records.map(item => [item.access, item.address, shortHex(item.tag), item.setIndex, item.offset, outcome(item), item.evicted === null ? '—' : shortHex(item.evicted)])} />
      <DataTable label="Block sizes compared" headers={['Block (B)', 'Average time (cycles)', 'Compulsory', 'Capacity', conflict]}
        rows={runs[policy].map((run, i) => [blocks[i], decimal(mean(run)), run.counts.compulsory, run.counts.capacity, run.counts.conflict])} />
    </DataDisclosure>
  </LabInstrument>;
}
