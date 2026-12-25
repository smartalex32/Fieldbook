import React from 'react';
import { Arrow, c, Device } from '../../../components/lab/SystemFigure.jsx';
import { blockRanges } from '../labs/models.js';
import { Cell, Head, Row, Text, tone } from '../parts.jsx';

function SkipRanges() {
  const px = seconds => 60 + seconds * 0.72;
  return <>
    <rect x={px(125)} y="26" width={Math.max(8, 15 * 0.72)} height="122" fill={tone.limit} fillOpacity=".35" stroke={tone.limit} /><Text x={px(132)} y={18} tone={tone.limit}>wanted: 125 to 139 s</Text>
    {blockRanges({ late: 0, from: 125 }).slice(0, 3).map(range => { const y = 36 + range.range * 38; return <g key={range.range}><Text x={52} y={y + 19} anchor="end">group {range.range + 1}</Text><Cell x={px(range.min)} y={y} w={px(range.max + 1) - px(range.min)} h={28} tone={range.read ? tone.good : tone.rest} strong={range.read} dash={range.read ? undefined : '4 3'}>{range.min}–{range.max}</Cell><Text x={326} y={y + 19} anchor="start" tone={range.read ? tone.good : c.muted}>{range.read ? 'read' : 'skip'}</Text></g>; })}
    <Text x={8} y={168} anchor="start" tone={c.muted}>first and last second stored for each group of pages</Text>
  </>;
}

function TwoClocks() {
  const x = hour => 40 + hour * 30;
  return <>
    <Text x={8} y={18} anchor="start" weight={700}>taken</Text><Text x={8} y={146} anchor="start" weight={700}>received</Text>
    {[40, 122].map(y => <line key={y} x1="30" x2="390" y1={y} y2={y} stroke={c.axis} strokeWidth="2" />)}
    <rect x={x(2)} y="30" width={x(6) - x(2)} height="102" fill={tone.stop} fillOpacity=".1" /><Text x={x(4)} y={18} tone={tone.stop}>link down</Text>
    {[0, 1, 2.4, 3.2, 4, 4.8, 5.6, 7, 8, 9].map(hour => { const late = hour > 2 && hour < 6; const arrive = late ? 6.2 + (hour - 2.4) * 0.35 : hour + 0.15; return <g key={hour}><Arrow x1={x(hour)} y1={44} x2={x(arrive)} y2={117} color={late ? tone.change : tone.row} width={late ? 2.2 : 1.6} /><circle cx={x(hour)} cy="40" r="4.5" fill={late ? tone.change : tone.row} /></g>; })}
    <Text x={x(8.3)} y={146} tone={tone.change}>five old readings at once</Text>
  </>;
}

function RowsOrColumns() {
  const strip = (y, name, order) => <g><Head x={8} y={y}>{name}</Head>{order.map(([column, row], index) => <Cell key={index} x={8 + index * 42} y={y + 10} w={40} h={28} tone={column === 2 ? tone.good : tone.row} strong={column === 2}>{[['A', '60', '10'], ['A', '180', '14'], ['A', '480', '20']][row][column]}</Cell>)}</g>;
  return <>
    {strip(18, 'Row store: one reading after another', [0, 1, 2].flatMap(row => [0, 1, 2].map(column => [column, row])))}
    {strip(84, 'Column store: one column after another', [0, 1, 2].flatMap(column => [0, 1, 2].map(row => [column, row])))}
    <Text x={8} y={148} anchor="start" tone={tone.good}>The temperatures now lie together.</Text>
  </>;
}

function WeightedMean() {
  const y = value => 128 - value * 5;
  return <>
    <rect x="50" y={y(12)} width="60" height={12 * 5} fill={tone.row} fillOpacity=".25" stroke={tone.row} strokeWidth="1.8" /><rect x="110" y={y(18)} width="180" height={18 * 5} fill={tone.row} fillOpacity=".4" stroke={tone.row} strokeWidth="1.8" /><line x1="34" x2="300" y1="128" y2="128" stroke={c.axis} strokeWidth="1.6" />
    <Text x={80} y={104} halo="none">12 °C</Text><Text x={200} y={104} halo="none">18 °C</Text><Text x={80} y={146} tone={c.muted}>2 samples</Text><Text x={200} y={146} tone={c.muted}>6 samples</Text>
    <line x1="40" x2="300" y1={y(16.5)} y2={y(16.5)} stroke={tone.good} strokeWidth="2.8" /><Text x={306} y={y(16.5) - 3} anchor="start" tone={tone.good}>16.5 °C, right</Text><line x1="40" x2="300" y1={y(15)} y2={y(15)} stroke={tone.stop} strokeWidth="2.2" strokeDasharray="6 4" /><Text x={306} y={y(15) + 12} anchor="start" tone={tone.stop}>15 °C, wrong</Text>
    <Text x={8} y={172} anchor="start">(2 × 12 + 6 × 18) / 8 = 16.5</Text>
  </>;
}

function FeatureDistance() {
  const at = (x, y) => [50 + x * 62, 140 - y * 62];
  const [q, a, b] = [at(0, 0), at(0, 1), at(2, 1)];
  return <>
    <path d={`M${q[0]} 20V${q[1]}H210`} fill="none" stroke={c.axis} strokeWidth="1.6" /><Text x={36} y={18} anchor="start" tone={c.muted}>wind offset</Text><Text x={200} y={158} tone={c.muted}>temperature offset</Text>
    <path d={`M${q}L${b}`} stroke={tone.row} strokeWidth="2.4" /><path d={`M${q}L${a}`} stroke={tone.good} strokeWidth="4" /><path d={`M${b[0]} ${b[1]}V${q[1]}`} stroke={tone.row} strokeDasharray="4 4" strokeWidth="1.6" />
    {[[q, 'q', tone.change, 20], [a, 'A', tone.good, -12], [b, 'B', tone.row, -12]].map(([[x, y], name, colour, dy]) => <g key={name}><circle cx={x} cy={y} r="7" fill={colour} /><Text x={x + (name === 'q' ? -12 : 0)} y={y + dy} weight={700}>{name}</Text></g>)}
    <Text x={112} y={134}>2</Text><Text x={b[0] + 10} y={114} anchor="start">1</Text>
    <Text x={226} y={50} anchor="start" tone={tone.good}>q to A: √(0² + 1²) = 1</Text><Text x={226} y={84} anchor="start" tone={tone.row}>q to B: √(2² + 1²) ≈ 2.24</Text><Text x={226} y={118} anchor="start" weight={700}>A is nearer</Text>
  </>;
}

function ScaleChangesOrder() {
  const plot = (x, name, k, near) => { const [ox, oy] = [x + 16, 132]; const p = [ox + 1 * k * 26, oy - 0]; const r = [ox, oy - 1.5 * 26]; return <g><Head x={x} y={18}>{name}</Head><path d={`M${ox} 40V${oy}H${x + 160}`} fill="none" stroke={c.axis} strokeWidth="1.5" />
    <path d={`M${ox} ${oy}L${p}`} stroke={near === 'P' ? tone.good : tone.stop} strokeWidth="3.4" /><path d={`M${ox} ${oy}L${r}`} stroke={near === 'R' ? tone.good : tone.stop} strokeWidth="3.4" />
    {[[p, 'P'], [r, 'R']].map(([[px, py], text]) => <g key={text}><circle cx={px} cy={py} r="7" fill={near === text ? tone.good : tone.stop} /><Text x={px + 12} y={py - 8} anchor="start" weight={700}>{text}</Text></g>)}
    <Text x={x} y={156} anchor="start" tone={tone.good}>{near === 'P' ? 'P is nearer: 1.0 against 1.5' : 'R is nearer: 1.5 against 1.8'}</Text></g>; };
  return <>{plot(8, 'temperature in °C', 1, 'P')}{plot(212, 'temperature in °F', 1.8, 'R')}</>;
}

function GraphLayers() {
  const layers = [[[40], [170], [330]], [[40], [110], [170], [260], [330]], [[40], [75], [110], [140], [170], [215], [260], [295], [330], [365]]].map(list => list.flat());
  const path = [[40, 170, 330], [330, 260], [260, 295]];
  return <>
    {layers.map((xs, layer) => { const y = 40 + layer * 58; return <g key={layer}><Text x={8} y={y - 16} anchor="start" tone={c.muted}>{['upper layer: few points, long jumps', 'middle layer', 'bottom layer: every point'][layer]}</Text>
      <path d={`M${xs[0]} ${y}H${xs.at(-1)}`} stroke={c.axis} strokeWidth="1.4" />{path[layer].length > 1 && <path d={`M${path[layer][0]} ${y}H${path[layer].at(-1)}`} stroke={tone.good} strokeWidth="4" />}
      {xs.map(x => <circle key={x} cx={x} cy={y} r="6" fill={path[layer].includes(x) ? tone.good : c.plot} stroke={path[layer].includes(x) ? tone.good : tone.row} strokeWidth="2" />)}</g>; })}
    <Arrow x1={330} y1={48} x2={330} y2={90} color={tone.good} /><Arrow x1={260} y1={106} x2={260} y2={148} color={tone.good} />
    <path d="M282 170l12 12m0 -12l-12 12" stroke={tone.change} strokeWidth="3" /><Text x={274} y={181} anchor="end" tone={tone.change}>query</Text>
  </>;
}

function RecallOverlap() {
  return <>
    <Head x={8} y={18}>Exact search, top 5</Head><Head x={8} y={158}>Approximate search, top 5</Head>
    {['A', 'B', 'C', 'D', 'E'].map((id, index) => <Cell key={id} x={8 + index * 48} y={28} w={40} h={32} tone={['B', 'C', 'D'].includes(id) ? tone.good : tone.stop} strong={['B', 'C', 'D'].includes(id)}>{id}</Cell>)}
    {['B', 'C', 'D', 'F', 'G'].map((id, index) => <Cell key={id} x={8 + index * 48} y={106} w={40} h={32} tone={index < 3 ? tone.good : tone.rest} strong={index < 3}>{id}</Cell>)}
    {[0, 1, 2].map(index => <path key={index} d={`M${76 + index * 48} 62L${28 + index * 48} 104`} stroke={tone.good} strokeWidth="2" />)}
    <Text x={262} y={50} anchor="start" tone={tone.stop}>A and E were missed</Text><Text x={262} y={92} anchor="start" tone={tone.good} weight={700}>3 of 5 = 60%</Text><Text x={262} y={127} anchor="start" tone={c.muted}>F and G do not belong</Text>
  </>;
}

function DataPath() {
  return <>
    <Device kind="sensor" x={40} y={50} label="station" /><Device kind="database" x={124} y={44} label="SQLite" sub="queue" tone={tone.change} scale={0.8} /><Device kind="database" x={246} y={44} label="PostgreSQL" sub="the truth" tone={tone.good} scale={1.2} />
    <Arrow x1={62} y1={44} x2={104} y2={44} color={tone.change} /><Arrow x1={144} y1={44} x2={220} y2={44} color={tone.change} /><Text x={181} y={34}>upload</Text>
    <Device kind="database" x={362} y={36} label="columns" sub="months" tone={tone.key} scale={0.8} /><Device kind="server" x={362} y={122} label="cache" tone={tone.key} scale={0.8} />
    <Arrow x1={270} y1={40} x2={342} y2={36} color={tone.key} dashed="5 4" /><Arrow x1={284} y1={66} x2={342} y2={112} color={tone.key} dashed="5 4" />
    <Text x={8} y={136} anchor="start" tone={tone.key}>dashed: copies that can be thrown</Text><Text x={8} y={153} anchor="start" tone={tone.key}>away and built again</Text>
  </>;
}

function LineageWalk() {
  const nodes = { reading: [44, 40], sensor: [140, 40], board: [240, 40], lab: [344, 40], other: [140, 116], third: [240, 116] };
  const edge = (from, to, hit) => <Arrow x1={nodes[from][0] + 38} y1={nodes[from][1]} x2={nodes[to][0] - 40} y2={nodes[to][1]} color={hit ? tone.good : c.axis} width={hit ? 2.8 : 1.6} />;
  return <>
    {edge('reading', 'sensor', true)}{edge('sensor', 'board', true)}{edge('board', 'lab', true)}{edge('other', 'third', false)}<Arrow x1={278} y1={108} x2={316} y2={58} color={c.axis} width={1.6} />
    {Object.entries({ reading: 'reading', sensor: 'sensor 12', board: 'reference 3', lab: 'laboratory', other: 'sensor 15', third: 'reference 4' }).map(([key, text]) => <Cell key={key} x={nodes[key][0] - 38} y={nodes[key][1] - 16} w={76} h={32} tone={['other', 'third'].includes(key) ? tone.row : tone.good} strong={!['other', 'third'].includes(key)}>{text}</Cell>)}
    <Text x={8} y={160} anchor="start" tone={c.muted}>Which laboratory does this reading rest on? Follow</Text><Text x={8} y={178} anchor="start" tone={c.muted}>the links, however many there are.</Text>
  </>;
}

function TwoColumnMeanings() {
  return <>
    <Head x={8} y={18}>Wide-column store</Head><Head x={214} y={18}>Columnar store</Head>
    <Text x={8} y={42} anchor="start" tone={c.muted}>partition key, then its cells</Text>
    {[['A', ['60: 10', '180: 14', '480: 20']], ['B', ['180: –']]].map(([key, cells], index) => <g key={key}><Cell x={8} y={50 + index * 36} w={28} h={28} tone={tone.key} strong>{key}</Cell>{cells.map((text, at) => <Cell key={text} x={39 + at * 53} y={50 + index * 36} w={52} h={28} tone={tone.row}>{text}</Cell>)}</g>)}
    <Text x={214} y={42} anchor="start" tone={c.muted}>each column on its own</Text>
    {[['ID', ['A', 'A', 'A', 'B']], ['time', ['60', '180', '480', '180']], ['°C', ['10', '14', '20', '–']]].map(([name, values], row) => <g key={name}><Text x={244} y={67 + row * 30} anchor="end" tone={c.muted}>{name}</Text><Row x={250} y={50 + row * 30} h={26} widths={Array(4).fill(35)} values={values} tone={row === 2 ? tone.good : tone.row} /></g>)}
    <Text x={8} y={160} anchor="start">find one station’s row</Text><Text x={214} y={160} anchor="start">scan one whole column</Text>
  </>;
}

function OneCorrection() {
  const stores = [['PostgreSQL', '15', tone.good, 'the truth'], ['summary', '14', tone.stop, 'still old'], ['cache', '15', tone.good, 'up to date'], ['search index', '14', tone.stop, 'still old']];
  return <>
    <Cell x={136} y={8} w={128} h={30} tone={tone.change} strong>A at 180 is 15 °C</Cell>
    {stores.map(([name, value, colour, state], index) => { const x = 52 + index * 99; return <g key={name}><Arrow x1={200 + (x - 200) * 0.3} y1={42} x2={x} y2={72} color={index ? tone.key : tone.change} dashed={index ? '5 4' : undefined} /><Device kind="database" x={x} y={96} label={name} tone={index ? tone.key : tone.good} /><Cell x={x - 24} y={140} w={48} h={28} tone={colour} strong>{value}</Cell><Text x={x} y={186} tone={colour}>{state}</Text></g>; })}
  </>;
}

export default {
  'db-timeseries-storage-brin': [178, SkipRanges],
  'two-clocks': [156, TwoClocks],
  'rows-or-columns': [158, RowsOrColumns],
  'weighted-mean': [182, WeightedMean],
  'feature-distance': [168, FeatureDistance],
  'scale-changes-order': [166, ScaleChangesOrder],
  'graph-layers': [190, GraphLayers],
  'recall-overlap': [168, RecallOverlap],
  'data-path': [168, DataPath],
  'two-column-meanings': [170, TwoColumnMeanings],
  'lineage-walk': [186, LineageWalk],
  'one-correction': [196, OneCorrection],
};
