import React from 'react';
import { Arrow, c, Cross, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
import { sortedRuns } from '../labs/models.js';
import { Cell, Head, Page, Row, Span, Text, tone } from '../parts.jsx';

function BufferPool() {
  const file = [1, 2, 3, 4, 5, 6];
  const memory = [[2, 'copy'], [5, 'changed'], [null, 'free']];
  return <>
    <Head x={8} y={18}>Memory: buffer pool with three places</Head>
    {memory.map(([page, state], index) => <g key={index}><Page x={72 + index * 104} y={30} w={54} h={50} tone={page === null ? tone.rest : page === 5 ? tone.change : tone.row} dash={page === null ? '4 3' : undefined} strong={page === 5}
      slots={page === null ? [] : [{}, page === 5 ? { strong: true } : {}, {}]} /><Text x={99 + index * 104} y={96} tone={page === 5 ? tone.change : c.muted}>{page ? `page ${page}, ${state}` : state}</Text></g>)}
    <Arrow x1={99} y1={148} x2={99} y2={104} color={tone.row} /><Text x={91} y={132} anchor="end">read</Text>
    <Arrow x1={203} y1={104} x2={266} y2={148} color={tone.change} dashed="5 4" /><Text x={246} y={124} anchor="start" tone={tone.change}>write back later</Text>
    {file.map(page => <Page key={page} x={20 + (page - 1) * 62} y={150} w={48} h={44} tone={tone.row} slots={[{}, {}, {}]} label={String(page)} />)}
    <Head x={8} y={236}>Storage: the table file in pages of equal size</Head>
  </>;
}

function BtreePath() {
  const leaves = [['C', 'F', 'K'], ['M', 'P', 'Q'], ['R', 'T', 'W']];
  return <>
    <Text x={8} y={20} anchor="start">Wanted: Q</Text>
    <Row x={150} y={28} h={30} widths={[50, 50]} values={['M', 'R']} tone={tone.key} strong />
    <Text x={262} y={48} anchor="start" tone={c.muted}>root: signposts only</Text>
    {leaves.map((keys, index) => { const x = 14 + index * 130; const hit = index === 1; return <g key={index}>
      <Arrow x1={[150, 200, 250][index]} y1={60} x2={x + 57} y2={108} color={hit ? tone.good : c.axis} width={hit ? 3 : 1.5} />
      <Row x={x} y={112} h={30} widths={[38, 38, 38]} values={keys} tone={hit ? tone.good : tone.row} marks={hit ? { 2: { tone: tone.good, strong: true } } : {}} />
      {index < 2 && <Arrow x1={x + 116} y1={154} x2={x + 144} y2={154} color={tone.row} width={1.6} />}</g>; })}
    <Text x={78} y={92} anchor="end" tone={c.muted}>before M</Text><Text x={208} y={92} anchor="start" tone={tone.good}>M up to R</Text><Text x={392} y={92} anchor="end" tone={c.muted}>R and later</Text>
    <Text x={200} y={176} tone={c.muted}>leaves hold every key in order and link to the next</Text>
  </>;
}

function PageSplit() {
  return <>
    <Head x={8} y={20}>A full leaf</Head><Head x={8} y={104}>After adding N</Head>
    <Row x={120} y={6} h={30} widths={Array(4).fill(38)} values={['M', 'P', 'Q', 'S']} />
    <Cell x={330} y={6} w={38} h={30} tone={tone.change} strong>N</Cell><Arrow x1={324} y1={21} x2={280} y2={21} color={tone.change} />
    <Arrow x1={196} y1={42} x2={196} y2={62} color={c.axis} />
    <Row x={158} y={66} h={28} widths={[38, 38]} values={['M', 'Q']} tone={tone.key} marks={{ 1: { tone: tone.change, strong: true } }} />
    <Arrow x1={177} y1={96} x2={150} y2={118} color={c.axis} /><Arrow x1={215} y1={96} x2={268} y2={118} color={c.axis} />
    <Row x={92} y={120} h={30} widths={[38, 38, 38]} values={['M', 'N', 'P']} marks={{ 1: { tone: tone.change, strong: true } }} /><Row x={232} y={120} h={30} widths={[38, 38]} values={['Q', 'S']} />
    <Text x={244} y={85} anchor="start" tone={tone.change}>new signpost</Text>
    <Text x={200} y={172} tone={c.muted}>two pages with room, and one more entry above</Text>
  </>;
}

function SortedRuns() {
  const x = share => 72 + share * 250;
  const at = x(0.62);
  const versions = ['20 °C', '19 °C', '18 °C', null];
  return <>
    <Text x={at} y={18} tone={tone.limit}>key A, 480</Text>
    <line x1={at} x2={at} y1="26" y2="196" stroke={tone.limit} strokeWidth="2" strokeDasharray="5 4" />
    <Text x={66} y={49} anchor="end">memory</Text><rect x={x(0.1)} y="32" width={x(0.5) - x(0.1)} height="26" rx="3" fill={tone.change} fillOpacity=".15" stroke={tone.change} strokeWidth="1.8" strokeDasharray="5 3" />
    <Text x={x(0.3)} y={50} tone={tone.change}>new writes</Text>
    {sortedRuns.map((run, index) => <g key={run.name}><Text x={66} y={91 + index * 34} anchor="end">{run.name}</Text>
      <rect x={x(run.from)} y={74 + index * 34} width={x(run.to) - x(run.from)} height="26" rx="3" fill={tone.row} fillOpacity=".14" stroke={tone.row} strokeWidth="1.8" />
      {versions[index] ? <Cell x={at - 25} y={76 + index * 34} w={50} h={22} tone={index ? tone.rest : tone.good} strong={index === 0}>{versions[index]}</Cell> : <circle cx={at} cy={87 + index * 34} r="5" fill={c.plot} stroke={tone.rest} strokeWidth="2" />}</g>)}
    <Text x={330} y={91} anchor="start" tone={tone.good}>counts</Text><Text x={392} y={125} anchor="end" tone={c.muted}>outdated</Text><Text x={392} y={193} anchor="end" tone={c.muted}>not here</Text>
  </>;
}

function WriteAmplification() {
  const u = 6;
  return <>
    {[['new rows', 10, tone.row, '10 MB'], ['first run', 10, tone.change, '10 MB'], ['merged', 30, tone.change, '30 MB']].map(([name, size, colour, text], index) => <g key={name}><Text x={86} y={35 + index * 38} anchor="end">{name}</Text>
      <rect x={96} y={18 + index * 38} width={size * u} height="26" fill={colour} fillOpacity=".3" stroke={colour} strokeWidth="1.8" /><Text x={104 + size * u} y={36 + index * 38} anchor="start">{text}</Text></g>)}
    <Wire d="M344 58V118" tone={tone.change} width={2.4} /><Text x={350} y={84} anchor="start" tone={tone.change}>40 MB</Text><Text x={350} y={102} anchor="start" tone={tone.change}>written</Text>
    <Text x={200} y={150} weight={700}>40 MB written for 10 MB of new rows: 4 times</Text>
  </>;
}

function CompositeScan() {
  const entries = [['A', 60], ['A', 180], ['A', 480], ['B', 180], ['C', 60], ['C', 180], ['D', 60], ['D', 480]];
  return <>
    <Head x={8} y={18}>Index in the order station, then time</Head>
    {entries.map(([id, time], index) => { const hit = id === 'A' && time >= 180; return <g key={index}><Cell x={8 + index * 48} y={30} w={46} h={40} tone={hit ? tone.good : tone.key} strong={hit}>{id} {time}</Cell></g>; })}
    <Span x1={57} x2={150} y={82} tone={tone.good} label="A from 180" labelTone={tone.good} />
    {entries.map(([, time], index) => time === 180 && <Arrow key={index} x1={31 + index * 48} y1={136} x2={31 + index * 48} y2={index === 1 ? 108 : 76} color={tone.limit} width={1.8} />)}
    <Text x={392} y={156} anchor="end" tone={tone.limit}>all stations at 180: scattered over the index</Text>
  </>;
}

function HashBuckets() {
  const buckets = [['E'], ['B', 'G'], ['D'], ['A', 'F'], ['C']];
  return <>
    <Head x={8} y={18}>key</Head><Head x={92} y={18}>hash</Head><Head x={214} y={18}>buckets</Head>
    <Cell x={8} y={64} w={40} h={32} tone={tone.key} strong>G</Cell><Arrow x1={52} y1={80} x2={84} y2={80} color={tone.key} />
    <Cell x={88} y={60} w={70} h={40} tone={tone.key}>gives 1</Cell><Arrow x1={162} y1={80} x2={210} y2={66} color={tone.good} width={2.6} />
    {buckets.map((keys, index) => <g key={index}><Text x={226} y={41 + index * 31} tone={c.muted}>{index}</Text>
      <rect x="238" y={24 + index * 31} width="92" height="27" rx="3" fill={index === 1 ? tone.good : c.plot} fillOpacity={index === 1 ? 0.12 : 1} stroke={index === 1 ? tone.good : c.axis} strokeWidth={index === 1 ? 2.2 : 1.3} />
      {keys.map((key, at) => <Cell key={key} x={242 + at * 44} y={27 + index * 31} w={40} h={21} tone={key === 'G' ? tone.good : tone.key} strong={key === 'G'}>{key}</Cell>)}</g>)}
    <Text x={338} y={71} anchor="start" tone={tone.stop}>B ≠ G</Text>
    <Text x={8} y={132} anchor="start">B and G share a bucket,</Text><Text x={8} y={150} anchor="start">so compare the real key.</Text>
  </>;
}

function ScatteredOrDense() {
  const few = [7, 31, 52];
  const pages = Array.from({ length: 60 }, (_, index) => index);
  const block = (x, hit, name, line, colour) => <g><Head x={x} y={18}>{name}</Head>
    {pages.map(page => <rect key={page} x={x + page % 12 * 15} y={28 + Math.floor(page / 12) * 18} width="12" height="14" rx="1.5" fill={hit(page) ? colour : c.plot} fillOpacity={hit(page) ? 0.7 : 1} stroke={hit(page) ? colour : c.axis} strokeWidth="1" />)}
    <Text x={x} y={138} anchor="start">{line}</Text></g>;
  return <>
    {block(8, page => few.includes(page), 'Few matches', '3 jumps beat 60 pages', tone.good)}
    {block(212, page => page % 5 !== 2, 'Many matches', '48 jumps: read it all', tone.limit)}
  </>;
}

function PartialIndex() {
  const rows = [['A, 60', '10'], ['A, 180', '14'], ['B, 180', 'NULL'], ['A, 480', '20'], ['C, 60', 'NULL']];
  return <>
    <Head x={8} y={18}>observation</Head><Head x={222} y={18}>index: °C is missing</Head>
    {rows.map(([key, value], index) => { const missing = value === 'NULL'; return <g key={key}><Row x={8} y={28 + index * 28} widths={[70, 60]} values={[key, value]} tone={missing ? tone.change : tone.row} strong={missing} />
      {missing && <Arrow x1={248} y1={index === 2 ? 74 : 104} x2={144} y2={41 + index * 28} color={tone.key} />}</g>; })}
    <Cell x={252} y={60} w={80} h={28} tone={tone.key} strong>B, 180</Cell><Cell x={252} y={90} w={80} h={28} tone={tone.key} strong>C, 60</Cell>
    <Text x={252} y={144} anchor="start" tone={c.muted}>two entries, not five</Text>
  </>;
}

function CoveringIndex() {
  return <>
    <Head x={8} y={18}>Index with every wanted column</Head>
    {[['A 60', '10'], ['A 180', '14'], ['A 480', '20']].map((values, index) => <Row key={index} x={8} y={30 + index * 34} h={28} widths={[56, 44]} values={values} tone={tone.key} marks={{ 1: { tone: tone.good } }} />)}
    <Head x={150} y={50}>all visible?</Head>
    <Wire d="M112 78H170" /><Wire d="M112 112H170" />
    <rect x="172" y="62" width="60" height="68" rx="4" fill={c.plot} stroke={tone.key} strokeWidth="1.8" /><Tick x={202} y={80} /><Cross x={202} y={112} size={6} tone={tone.limit} />
    <Arrow x1={236} y1={80} x2={272} y2={80} color={tone.good} /><Text x={278} y={85} anchor="start" tone={tone.good}>answer at once</Text>
    <Arrow x1={236} y1={112} x2={272} y2={112} color={tone.limit} /><Page x={276} y={100} w={40} h={30} tone={tone.limit} slots={[{}, {}]} slotHeight={7} /><Text x={322} y={112} anchor="start" tone={tone.limit}>look in</Text><Text x={322} y={128} anchor="start" tone={tone.limit}>the table</Text>
  </>;
}

function IndexKinds() {
  return <>
    <Head x={8} y={18}>B-tree: order</Head><Row x={8} y={28} widths={Array(5).fill(34)} values={['60', '120', '180', '240', '300']} tone={tone.key} marks={{ 2: { tone: tone.good, strong: true }, 3: { tone: tone.good, strong: true } }} />
    <Text x={8} y={74} anchor="start" tone={c.muted}>equal, less, between</Text>
    <Head x={214} y={18}>GIN: contents</Head><Cell x={214} y={28} w={84} tone={tone.key}>calibrated</Cell><Arrow x1={300} y1={41} x2={326} y2={41} color={tone.good} /><Row x={328} y={28} widths={[30, 30]} values={['1', '7']} tone={tone.good} />
    <Text x={214} y={74} anchor="start" tone={c.muted}>which rows contain it?</Text>
    <Head x={8} y={110}>GiST: boxes</Head><rect x="8" y="118" width="74" height="42" rx="3" fill="none" stroke={tone.good} strokeWidth="2" /><rect x="94" y="126" width="66" height="34" rx="3" fill="none" stroke={tone.key} strokeWidth="1.6" />
    {[[22, 132], [44, 148], [68, 128]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4" fill={tone.good} />)}{[[108, 146], [142, 138]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4" fill={tone.key} />)}
    <Text x={8} y={180} anchor="start" tone={c.muted}>near, inside, overlapping</Text>
    <Head x={214} y={110}>BRIN: page groups</Head>{[['0–119', false], ['120–239', true], ['240–359', false]].map(([span, hit], index) => <Cell key={span} x={214 + index * 60} y={122} w={58} h={34} tone={hit ? tone.good : tone.key} strong={hit}>{span}</Cell>)}
    <Text x={214} y={180} anchor="start" tone={c.muted}>skip whole groups</Text>
  </>;
}

function PlanTree() {
  const step = (x, y, name, detail, colour) => <g><Cell x={x} y={y} w={136} h={44} tone={colour} /><Text x={x + 68} y={y + 19} weight={700} halo="none">{name}</Text><Text x={x + 68} y={y + 36} halo="none">{detail}</Text></g>;
  return <>
    {step(132, 8, 'Sort', 'by station ID', tone.good)}{step(132, 82, 'Aggregate', 'one row per station', tone.good)}{step(132, 156, 'Hash Left Join', 'same station ID', tone.good)}
    {step(8, 240, 'Seq Scan', 'station', tone.row)}{step(256, 240, 'Seq Scan', 'observation, from 120', tone.row)}
    <Arrow x1={200} y1={82} x2={200} y2={54} width={3} /><Text x={210} y={72} anchor="start">3 rows</Text>
    <Arrow x1={200} y1={156} x2={200} y2={128} width={4} /><Text x={210} y={146} anchor="start">4 rows</Text>
    <Arrow x1={76} y1={240} x2={160} y2={203} width={3} /><Text x={102} y={218} anchor="end">3 rows</Text>
    <Arrow x1={324} y1={240} x2={240} y2={203} width={3} /><Text x={300} y={218} anchor="start">3 rows</Text>
    <Arrow x1={22} y1={196} x2={22} y2={30} color={c.axis} width={1.6} /><Text x={32} y={36} anchor="start" tone={c.muted}>read upwards</Text>
  </>;
}

function ThreeJoins() {
  const chip = (x, y, text, colour, strong) => <Cell x={x} y={y} w={26} h={24} tone={colour} strong={strong}>{text}</Cell>;
  return <>
    <Head x={8} y={18}>Nested loop</Head>{chip(8, 34, 'A', tone.key, true)}{chip(8, 66, 'B', tone.key)}
    {['A', 'A', 'B', 'C'].map((id, index) => <g key={index}>{chip(88, 28 + index * 28, id, id === 'A' ? tone.good : tone.row, id === 'A')}<path d={`M36 46L86 ${40 + index * 28}`} stroke={id === 'A' ? tone.good : c.axis} strokeWidth={id === 'A' ? 2.4 : 1.2} /></g>)}
    <Text x={8} y={164} anchor="start" tone={c.muted}>search for each</Text>
    <Head x={142} y={18}>Hash join</Head>{[['0', 'B'], ['1', 'C'], ['2', 'A']].map(([slot, id], index) => <g key={slot}><rect x="146" y={30 + index * 34} width="54" height="28" rx="3" fill={c.plot} stroke={c.axis} />{chip(170, 32 + index * 34, id, tone.key, id === 'A')}<Text x={158} y={49 + index * 34} tone={c.muted}>{slot}</Text></g>)}
    {chip(236, 98, 'A', tone.good, true)}<Arrow x1={232} y1={110} x2={202} y2={112} color={tone.good} width={2.4} />
    <Text x={142} y={164} anchor="start" tone={c.muted}>jump to its slot</Text>
    <Head x={284} y={18}>Merge join</Head>{['A', 'B', 'C'].map((id, index) => <g key={id}>{chip(290, 30 + index * 34, id, tone.key, id === 'A')}</g>)}{['A', 'A', 'B', 'C'].map((id, index) => <g key={index}>{chip(360, 28 + index * 28, id, id === 'A' ? tone.good : tone.row, id === 'A')}</g>)}
    <path d="M318 42L358 40M318 42L358 68M318 76L358 96" stroke={tone.good} strokeWidth="2" /><Arrow x1={339} y1={104} x2={339} y2={136} color={c.axis} width={1.6} />
    <Text x={284} y={164} anchor="start" tone={c.muted}>walk down both</Text>
  </>;
}

function LoopsAdd() {
  return <>
    <Head x={8} y={18}>One inner step, run 100 times</Head>
    {[0, 1, 2, 3, 4].map(loop => <g key={loop}><rect x={8 + loop * 62} y="30" width="54" height="50" rx="4" fill={c.plot} stroke={c.axis} />{[0, 1].map(row => <rect key={row} x={16 + loop * 62} y={40 + row * 17} width="38" height="11" fill={tone.row} fillOpacity=".55" stroke={tone.row} />)}<Text x={35 + loop * 62} y={98} tone={c.muted}>loop {loop + 1}</Text></g>)}
    <Text x={332} y={60} anchor="start">… to 100</Text>
    <Text x={8} y={126} anchor="start" tone={c.muted}>the plan shows: rows=2 loops=100</Text>
    <Text x={8} y={148} anchor="start" weight={700}>so the step produced 2 × 100 = 200 rows</Text>
  </>;
}

function EstimateGap() {
  const px = rows => 118 + Math.log10(rows) * 56;
  return <>
    {[1, 100, 10000].map(rows => <g key={rows}><line x1={px(rows)} x2={px(rows)} y1="12" y2="112" stroke={c.grid} strokeWidth="1.4" /><Text x={px(rows)} y={130} tone={c.muted}>{rows.toLocaleString('en')}</Text></g>)}
    {[['station A', 100, 100, 28], ['station B', 100, 8000, 78]].map(([name, expected, found, y]) => <g key={name}><Text x={108} y={y + 5} anchor="end">{name}</Text><line x1={px(expected)} x2={px(found)} y1={y} y2={y} stroke={tone.stop} strokeWidth="3" />
      <circle cx={px(found)} cy={y} r="8" fill={tone.row} /><circle cx={px(expected)} cy={y} r={found === expected ? 13 : 8} fill="none" stroke={tone.limit} strokeWidth="2.6" /></g>)}
    <Text x={254} y={32} anchor="start" tone={tone.good}>good guess</Text><Text x={285} y={66} tone={tone.stop}>80 times more rows</Text>
    <Text x={234} y={150} tone={c.muted}>rows, each line 100 times the last</Text>
    <circle cx="22" cy="172" r="6" fill="none" stroke={tone.limit} strokeWidth="2.4" /><Text x={36} y={177} anchor="start">expected by the planner</Text><circle cx="226" cy="172" r="6" fill={tone.row} /><Text x={240} y={177} anchor="start">actually found</Text>
  </>;
}

export default {
  'buffer-pool': [246, BufferPool],
  'db-storage-pages-btrees-lsm': [188, BtreePath],
  'page-split': [182, PageSplit],
  'sorted-runs': [210, SortedRuns],
  'write-amplification': [162, WriteAmplification],
  'db-indexing-strategies-selectivity': [166, CompositeScan],
  'hash-buckets': [186, HashBuckets],
  'scattered-or-dense': [150, ScatteredOrDense],
  'partial-index': [176, PartialIndex],
  'covering-index': [142, CoveringIndex],
  'index-kinds': [190, IndexKinds],
  'plan-tree': [294, PlanTree],
  'three-joins': [174, ThreeJoins],
  'loops-add': [158, LoopsAdd],
  'estimate-gap': [190, EstimateGap],
};
