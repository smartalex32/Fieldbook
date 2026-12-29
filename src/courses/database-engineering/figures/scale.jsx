import React from 'react';
import { Arrow, c, Cross, Device } from '../../../components/lab/SystemFigure.jsx';
import { boxOf, siteGroups, versionPages } from '../labs/models.js';
import { Cell, Head, Page, Text, tone } from '../parts.jsx';

function LogPositions() {
  const x = position => 120 + (position - 870) * 3.4;
  return <>
    {[['primary wrote', 940, tone.change], ['standby stored', 930, tone.row], ['standby applied', 890, tone.good]].map(([name, end, colour], index) => <g key={name}><Text x={112} y={52 + index * 38} anchor="end">{name}</Text>
      <rect x="120" y={34 + index * 38} width={x(end) - 120} height="26" fill={colour} fillOpacity=".25" stroke={colour} strokeWidth="1.8" /><Text x={x(end) + 6} y={52 + index * 38} anchor="start">{end}</Text></g>)}
    <line x1={x(910)} x2={x(910)} y1="26" y2="150" stroke={tone.limit} strokeWidth="2.4" strokeDasharray="6 4" /><Text x={x(910)} y={18} tone={tone.limit}>the report needs 910</Text>
    <Text x={x(910) + 8} y={128} anchor="start" tone={tone.stop}>not readable yet</Text><Text x={8} y={166} anchor="start" tone={c.muted}>positions in the log, drawn from 870</Text>
  </>;
}

function WhenToAnswer() {
  const lane = (x, name, answerAt) => <g><Head x={x} y={18}>{name}</Head>
    <line x1={x + 20} x2={x + 20} y1="28" y2="166" stroke={c.axis} strokeWidth="1.6" /><line x1={x + 112} x2={x + 112} y1="28" y2="166" stroke={c.axis} strokeWidth="1.6" />
    <circle cx={x + 20} cy="44" r="6" fill={tone.change} /><Arrow x1={x + 26} y1={48} x2={x + 108} y2={74} color={tone.row} /><circle cx={x + 112} cy="76" r="6" fill={tone.row} />
    {answerAt > 60 && <Arrow x1={x + 106} y1={84} x2={x + 26} y2={112} color={tone.row} dashed="5 4" />}
    <Cell x={x - 8} y={answerAt} w={62} h={26} tone={tone.key} strong>answer</Cell></g>;
  return <>{lane(16, 'Do not wait', 56)}{lane(232, 'Wait for the copy', 116)}
    <Text x={36} y={182} tone={c.muted}>primary</Text><Text x={128} y={182} tone={c.muted}>standby</Text><Text x={252} y={182} tone={c.muted}>primary</Text><Text x={344} y={182} tone={c.muted}>standby</Text></>;
}

function FenceOld() {
  return <>
    <Device kind="database" x={78} y={44} tone={tone.stop} /><Device kind="database" x={322} y={44} tone={tone.good} />
    <Device kind="laptop" x={200} y={130} label="clients" />
    <Arrow x1={180} y1={112} x2={102} y2={66} color={tone.stop} dashed="5 4" /><Arrow x1={220} y1={112} x2={298} y2={66} color={tone.good} width={3} />
    <path d="M128 14V92" stroke={tone.limit} strokeWidth="6" strokeDasharray="8 3" /><Text x={138} y={24} anchor="start" tone={tone.limit}>fence</Text>
    <Text x={8} y={18} anchor="start">old primary</Text><Text x={392} y={18} anchor="end">new primary</Text>
    <Text x={8} y={116} anchor="start" tone={tone.stop}>may wake up</Text><Text x={8} y={133} anchor="start" tone={tone.stop}>and accept writes</Text><Text x={392} y={116} anchor="end" tone={tone.good}>promoted copy</Text>
  </>;
}

function MonthlyPartitions() {
  const months = ['Oct', 'Nov', 'Dec', 'Jan'];
  return <>
    <Head x={8} y={18}>archive_observation, one table in four pieces</Head>
    {months.map((month, index) => <Page key={month} x={16 + index * 96} y={44} w={78} h={66} tone={index === 0 ? tone.stop : index === 2 ? tone.good : tone.row} strong={index === 2} dash={index === 0 ? '5 4' : undefined} slots={[{}, {}, {}, {}]} label={month} />)}
    <Cross x={55} y={77} size={12} /><Text x={55} y={146} tone={tone.stop}>drop as one</Text><Text x={247} y={146} tone={tone.good}>1 December</Text><Text x={151} y={146} tone={c.muted}>skipped</Text><Text x={343} y={146} tone={c.muted}>skipped</Text>
  </>;
}

function PartitionOrShard() {
  return <>
    <Head x={8} y={18}>Partitions</Head><rect x="8" y="28" width="150" height="84" rx="8" fill="none" stroke={c.axis} strokeWidth="2" /><Text x={83} y={130} tone={c.muted}>one database</Text>
    {[0, 1, 2].map(index => <Page key={index} x={18 + index * 46} y={42} w={38} h={54} slots={[{}, {}, {}]} />)}
    <Head x={212} y={18}>Shards</Head>{[0, 1, 2].map(index => <g key={index}><rect x={212 + index * 62} y="28" width="54" height="84" rx="8" fill="none" stroke={c.axis} strokeWidth="2" /><Page x={220 + index * 62} y={42} w={38} h={54} tone={tone.good} slots={[{}, {}, {}]} /></g>)}
    <Text x={300} y={130} tone={c.muted}>three machines</Text>
  </>;
}

function ShardFanOut() {
  const keys = ['A E', 'B F', 'C G', 'D H'];
  const side = (x, title, hit, note) => <g><Head x={x} y={18}>{title}</Head><circle cx={x + 82} cy="44" r="9" fill={tone.key} />
    {keys.map((key, index) => <g key={key}>{hit(index) && <Arrow x1={x + 82} y1={54} x2={x + 20 + index * 43} y2={90} color={tone.good} width={2.4} />}<Cell x={x + index * 43} y={92} w={38} h={34} tone={hit(index) ? tone.good : tone.rest} strong={hit(index)} dash={hit(index) ? undefined : '4 3'}>{key}</Cell></g>)}
    <Text x={x} y={148} anchor="start" tone={c.muted}>{note}</Text></g>;
  return <>{side(8, 'Readings of station C', index => index === 2, 'one machine answers')}{side(212, 'All stations, last hour', () => true, 'wait for the slowest of four')}</>;
}

const slot = { live: { tone: tone.good, strong: true }, dead: { tone: tone.stop }, held: { tone: tone.limit }, read: { tone: tone.limit, strong: true }, free: { tone: tone.rest, dash: '3 3' } };
function PageCells({ x, page }) {
  return <g><rect x={x} y="30" width="82" height="132" rx="4" fill={c.plot} stroke={c.axis} strokeWidth="1.6" />{page.map((item, index) => <Cell key={index} x={x + 5} y={34 + index * 21} w={72} h={18} {...slot[item.state]}>{item.state === 'free' ? 'free' : `${item.station}, min ${item.born}`}</Cell>)}</g>;
}
function PileOrReuse() {
  const grown = versionPages({ minutes: 3, vacuum: false });
  const clean = versionPages({ minutes: 3, vacuum: true });
  return <>
    <Head x={8} y={18}>Three updates, no vacuum</Head>{grown.pages.map((page, index) => <PageCells key={index} x={8 + index * 90} page={page} />)}
    <Head x={260} y={18}>With vacuum</Head><PageCells x={260} page={clean.pages[0]} />
    <Text x={8} y={182} anchor="start" tone={tone.stop}>9 old versions in 2 pages</Text><Text x={260} y={182} anchor="start" tone={tone.good}>places used again</Text>
  </>;
}

function HeldBySnapshot() {
  const x = minute => 90 + minute * 36;
  return <>
    <Text x={82} y={43} anchor="end">A’s versions</Text>{[0, 1, 2, 3, 4, 5, 6].map(minute => <Cell key={minute} x={x(minute)} y={26} w={34} h={26} tone={minute < 2 ? tone.stop : minute === 6 ? tone.good : tone.limit} strong={minute === 6}>{minute}</Cell>)}
    <Text x={82} y={89} anchor="end">report</Text><rect x={x(2.5)} y="72" width={x(7.9) - x(2.5)} height="26" rx="4" fill={tone.key} fillOpacity=".18" stroke={tone.key} strokeWidth="1.8" /><Text x={x(5.2)} y={90} halo="none">open since minute 2</Text>
    <Text x={x(1)} y={122} tone={tone.stop}>can go</Text><Text x={x(4)} y={122} tone={tone.limit}>must stay</Text><Text x={x(6) + 18} y={122} tone={tone.good}>current</Text>
  </>;
}

function HotUpdate() {
  const page = (x, name, items, colour) => <g><Head x={x} y={18}>{name}</Head><Cell x={x} y={34} w={56} h={28} tone={tone.key}>index A</Cell><rect x={x + 88} y="28" width="80" height="78" rx="4" fill={c.plot} stroke={c.axis} strokeWidth="1.6" />{items.map(([text, tint], index) => <Cell key={text} x={x + 93} y={33 + index * 36} w={70} h={30} tone={tint}>{text}</Cell>)}{colour}</g>;
  return <>
    {page(8, 'Room on the page', [['A, 14', tone.stop], ['A, 15', tone.good]], <><Arrow x1={66} y1={48} x2={98} y2={48} color={tone.key} /><path d="M96 58C84 66 84 78 94 82" fill="none" stroke={tone.good} strokeWidth="2.4" /><Text x={8} y={128} anchor="start" tone={tone.good}>the index stays as it is</Text></>)}
    {page(216, 'Page is full', [['A, 14', tone.stop], ['B, 9', tone.row]], <><Arrow x1={274} y1={48} x2={306} y2={48} color={tone.key} /><Cell x={216} y={121} w={56} h={28} tone={tone.change} strong>index A</Cell><Arrow x1={274} y1={135} x2={306} y2={135} color={tone.change} /><rect x="304" y="114" width="80" height="42" rx="4" fill={c.plot} stroke={c.axis} strokeWidth="1.6" /><Cell x={309} y={120} w={70} h={30} tone={tone.good}>A, 15</Cell><Text x={216} y={176} anchor="start" tone={tone.change}>new index entry, new page</Text></>)}
  </>;
}

function BoxThenCircle() {
  const [cx, cy, s] = [118, 104, 16.5];
  const at = (x, y) => [cx + x * s, cy - y * s];
  const dot = (x, y, name, ok) => { const [px, py] = at(x, y); return <g>{ok ? <circle cx={px} cy={py} r="6" fill={tone.good} /> : <Cross x={px} y={py} size={6} />}<Text x={px + 12} y={py + 5} anchor="start" weight={700}>{name}</Text></g>; };
  return <>
    <rect x={cx - 5 * s} y={cy - 5 * s} width={10 * s} height={10 * s} fill={tone.limit} fillOpacity=".08" stroke={tone.limit} strokeWidth="2.2" strokeDasharray="7 4" /><circle cx={cx} cy={cy} r={5 * s} fill={tone.good} fillOpacity=".12" stroke={tone.good} strokeWidth="2.2" />
    <path d={`M${cx - 6} ${cy}h12m-6 -6v12`} stroke={c.ink} strokeWidth="2.2" />{dot(3, 2, 'A', true)}{dot(4, 4, 'B', false)}
    <Text x={218} y={44} anchor="start" weight={700}>A: 3 km east, 2 km north</Text><Text x={218} y={62} anchor="start" tone={tone.good}>√(9 + 4) = 3.6 km, inside</Text>
    <Text x={218} y={98} anchor="start" weight={700}>B: 4 km east, 4 km north</Text><Text x={218} y={116} anchor="start" tone={tone.stop}>√(16 + 16) = 5.7 km, too far</Text>
    <Text x={218} y={158} anchor="start" tone={tone.limit}>both pass the square</Text>
  </>;
}

function BoxTree() {
  const k = 7.4;
  const at = (x, y) => [92 + x * k, 92 - y * k];
  return <>
    <Head x={8} y={14}>Stations in boxes</Head>
    {siteGroups.map((points, index) => { const box = boxOf(points); const [x, y] = at(box.left, box.top); return <g key={index}><rect x={x - 7} y={y - 7} width={(box.right - box.left) * k + 14} height={(box.top - box.bottom) * k + 14} rx="3" fill={index === 1 ? tone.good : tone.key} fillOpacity=".1" stroke={index === 1 ? tone.good : tone.key} strokeWidth="1.8" />
      {points.map(([px, py]) => <circle key={px + ',' + py} cx={at(px, py)[0]} cy={at(px, py)[1]} r="3.6" fill={index === 1 ? tone.good : tone.key} />)}<Text x={index % 2 ? x + (box.right - box.left) * k + 17 : x - 17} y={y + (box.top - box.bottom) * k / 2 + 5}>{index + 1}</Text></g>; })}
    <Head x={210} y={14}>The same boxes as a tree</Head><Cell x={262} y={28} w={70} h={28} tone={tone.key} strong>all</Cell>
    {siteGroups.map((points, index) => <g key={index}><path d={`M297 57L${226 + index * 47} 90`} stroke={index === 1 ? tone.good : c.axis} strokeWidth={index === 1 ? 2.6 : 1.4} /><Cell x={206 + index * 47} y={92} w={42} h={28} tone={index === 1 ? tone.good : tone.key} strong={index === 1}>{index + 1}</Cell><Text x={227 + index * 47} y={138} tone={c.muted}>{points.length}</Text></g>)}
    <Text x={300} y={160} tone={c.muted}>stations below each box</Text>
  </>;
}

const kmPerDegree = latitude => 111.3 * Math.cos(latitude * Math.PI / 180);
function DegreesShrink() {
  return <>
    <Head x={8} y={18}>One degree of longitude, in kilometres</Head>
    {[0, 30, 60, 80].map((latitude, index) => <g key={latitude}><Text x={92} y={50 + index * 32} anchor="end">latitude {latitude}°</Text><rect x="102" y={34 + index * 32} width={kmPerDegree(latitude) * 2.1} height="22" fill={tone.row} fillOpacity=".25" stroke={tone.row} strokeWidth="1.8" /><Text x={110 + kmPerDegree(latitude) * 2.1} y={50 + index * 32} anchor="start">{kmPerDegree(latitude).toFixed(0)} km</Text></g>)}
    <Text x={8} y={176} anchor="start" tone={c.muted}>The same difference in degrees is not the same distance.</Text>
  </>;
}

function DateLine() {
  const x = longitude => 200 + longitude * 14;
  return <>
    <line x1="20" x2="380" y1="66" y2="66" stroke={c.axis} strokeWidth="2" /><line x1="200" x2="200" y1="24" y2="106" stroke={tone.limit} strokeWidth="2.4" strokeDasharray="6 4" /><Text x={200} y={18} tone={tone.limit}>180°</Text>
    {[[-1, '179° E', 'A'], [1, '179° W', 'B']].map(([at, text, name]) => <g key={name}><circle cx={x(at * 5)} cy="66" r="7" fill={tone.good} /><Text x={x(at * 5)} y={52} weight={700}>{name}</Text><Text x={x(at * 5) + at * 14} y={90} anchor={at < 0 ? 'end' : 'start'}>{text}</Text></g>)}
    <path d={`M${x(-5) + 9} 66H${x(5) - 9}`} stroke={tone.good} strokeWidth="4" />
    <Text x={200} y={124} tone={tone.good}>on the globe: 2° apart</Text><Text x={200} y={144} tone={tone.stop}>179 − (−179) = 358° apart, if you only subtract</Text>
  </>;
}

export default {
  'db-replication-ha-failover': [176, LogPositions],
  'when-to-answer': [192, WhenToAnswer],
  'fence-old': [176, FenceOld],
  'monthly-partitions': [156, MonthlyPartitions],
  'partition-or-shard': [140, PartitionOrShard],
  'shard-fan-out': [158, ShardFanOut],
  'pile-or-reuse': [192, PileOrReuse],
  'hot-update': [186, HotUpdate],
  'held-by-snapshot': [132, HeldBySnapshot],
  'db-geospatial-postgis-rtrees': [196, BoxThenCircle],
  'box-tree': [174, BoxTree],
  'degrees-shrink': [186, DegreesShrink],
  'date-line': [154, DateLine],
};
