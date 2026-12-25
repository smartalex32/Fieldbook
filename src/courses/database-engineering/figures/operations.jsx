import React from 'react';
import { Arrow, c, Cross, Device, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Cell, Grid, Head, Row, Span, Text, tone } from '../parts.jsx';

function ExpandContract() {
  const x = week => 96 + week * 36;
  const bar = (y, name, from, to, colour, text) => <g><Text x={88} y={y + 18} anchor="end">{name}</Text><Cell x={x(from)} y={y} w={x(to) - x(from)} h={26} tone={colour}>{text}</Cell></g>;
  return <>
    {[1, 4, 7].map((week, index) => <g key={week}><line x1={x(week)} x2={x(week)} y1="26" y2="146" stroke={c.axis} strokeWidth="1.6" strokeDasharray="4 4" /><Text x={x(week)} y={18} weight={700}>{['expand', 'switch', 'contract'][index]}</Text></g>)}
    {bar(32, 'old clients', 0, 6, tone.limit, 'leave the column out')}{bar(66, 'new clients', 2, 8, tone.good, 'send a quality code')}
    <Text x={88} y={118} anchor="end">column</Text><Cell x={x(1)} y={100} w={x(7) - x(1)} h={26} tone={tone.row}>may be NULL</Cell><Cell x={x(7)} y={100} w={x(8) - x(7)} h={26} tone={tone.key} strong>set</Cell>
    <Span x1={x(2)} x2={x(6)} y={152} label="both kinds at work" />
  </>;
}

function LockQueue() {
  const x = second => 116 + second * 27;
  return <>
    {[['long report', 0, 7, tone.key, 'reads the table'], ['ALTER TABLE', 1, 7, tone.limit, 'waits for the report'], ['dashboard', 2, 7, tone.stop, 'waits behind it'], ['ingest', 3, 7, tone.stop, 'waits behind it']].map(([name, from, to, colour, text], index) => <g key={name}><Text x={108} y={32 + index * 36} anchor="end">{name}</Text><Cell x={x(from)} y={14 + index * 36} w={x(to) + (index > 1 ? 24 : 0) - x(from)} h={28} tone={colour} dash={index ? '5 4' : undefined}>{text}</Cell>{index > 0 && <Cell x={x(7) + (index === 1 ? 2 : 26)} y={14 + index * 36} w={index === 1 ? 20 : 40} h={28} tone={tone.good} />}</g>)}
    <Text x={8} y={176} anchor="start" tone={c.muted}>One short change can hold up everybody.</Text>
  </>;
}

function BackfillBatches() {
  return <>
    <Head x={8} y={18}>source_quality, in ranges of ten minutes</Head>
    {Array.from({ length: 8 }, (_, index) => { const done = index < 4; const now = index === 4; return <g key={index}><Cell x={8 + index * 48} y={30} w={44} h={40} tone={done ? tone.good : now ? tone.stop : tone.rest} strong={now} dash={done || now ? undefined : '4 3'}>{index + 1}</Cell>{done && <Tick x={30 + index * 48} y={86} size={5} />}</g>; })}
    <Text x={204} y={90} anchor="start" tone={tone.stop}>stopped here</Text>
    <Text x={8} y={116} anchor="start">Start range 5 again. Only rows that are still NULL change,</Text><Text x={8} y={134} anchor="start">so repeating part of it does no harm.</Text>
  </>;
}

function UnknownOrGood() {
  return <>
    <Head x={8} y={18}>Backfill says what is known</Head><Head x={214} y={18}>Backfill invents a check</Head>
    {[8, 214].map((x, side) => <Grid key={x} x={x} y={38} widths={[60, 112]} names={['row', 'quality']} rows={[['A, 60', ''], ['A, 480', 'verified_good']]} />)}
    <Cell x={68} y={45} w={112} tone={tone.good} strong>legacy_unknown</Cell><Cell x={274} y={45} w={112} tone={tone.stop} strong>verified_good</Cell>
    <Text x={8} y={122} anchor="start" tone={tone.good}>the two stay distinguishable</Text><Text x={214} y={122} anchor="start" tone={tone.stop}>nobody ever checked it</Text>
  </>;
}

function RecoveryTimeline() {
  const x = hour => 30 + hour * 27;
  return <>
    <line x1={x(0)} x2={x(13)} y1="64" y2="64" stroke={c.axis} strokeWidth="2" />
    <rect x={x(0) - 14} y="44" width="28" height="40" rx="3" fill={tone.row} fillOpacity=".25" stroke={tone.row} strokeWidth="2" /><Text x={x(0) - 14} y={104} anchor="start">base backup</Text><Text x={x(0) - 14} y={121} anchor="start" tone={c.muted}>00:00</Text>
    {Array.from({ length: 11 }, (_, index) => <Cell key={index} x={x(1) + index * 27 - 6} y={52} w={24} h={24} tone={index < 9 ? tone.good : tone.rest} strong={index < 9} dash={index < 9 ? undefined : '3 3'} />)}
    <Text x={x(5)} y={40} tone={tone.good}>replay the archived log</Text>
    <path d={`M${x(9.72)} 42V90`} stroke={tone.good} strokeWidth="3" /><Text x={x(9.4)} y={104} anchor="end" tone={tone.good}>stop at 09:59</Text>
    <Cross x={x(10.6)} y={64} /><Text x={x(9.9)} y={34} anchor="start" tone={tone.stop}>bad import</Text><Text x={x(10)} y={15} anchor="start" tone={tone.stop}>10:00</Text>
  </>;
}

function RpoRto() {
  const x = minute => 120 + minute * 8;
  return <>
    <line x1="14" x2="390" y1="74" y2="74" stroke={c.axis} strokeWidth="2" />
    <line x1={x(0)} x2={x(0)} y1="26" y2="112" stroke={tone.stop} strokeWidth="2.6" /><Text x={x(0)} y={18} tone={tone.stop}>failure, 14:00</Text>
    <rect x={x(-7)} y="62" width={x(0) - x(-7)} height="24" fill={tone.limit} fillOpacity=".3" stroke={tone.limit} strokeWidth="1.8" /><rect x={x(0)} y="62" width={x(25) - x(0)} height="24" fill={tone.key} fillOpacity=".2" stroke={tone.key} strokeWidth="1.8" />
    <Text x={x(-7) - 4} y={48} tone={c.muted}>13:53</Text><Text x={x(25)} y={48} tone={c.muted}>14:25</Text>
    <Text x={x(0) - 8} y={106} anchor="end" tone={tone.limit}>7 min of data</Text><Text x={x(0) - 8} y={124} anchor="end" tone={tone.limit}>may be lost</Text>
    <Text x={x(12.5)} y={106} tone={tone.key}>25 min without service</Text><Text x={x(12.5)} y={124} tone={tone.key}>against the RTO</Text><Text x={x(0) - 8} y={142} anchor="end" tone={c.muted}>against the RPO</Text>
  </>;
}

function ReplicaCopiesMistake() {
  return <>
    <Device kind="database" x={56} y={40} label="primary" /><Device kind="database" x={200} y={40} label="replica" /><Device kind="database" x={344} y={40} label="backup, 00:00" tone={tone.good} />
    <Arrow x1={80} y1={40} x2={174} y2={40} color={tone.stop} width={2.6} /><Text x={128} y={30} tone={tone.stop}>DELETE</Text>
    {[56, 200, 344].map((x, index) => <g key={x}>{[0, 1, 2].map(row => <Cell key={row} x={x - 40} y={92 + row * 24} w={80} h={21} tone={index < 2 && row > 0 ? tone.stop : index === 2 ? tone.good : tone.row} dash={index < 2 && row > 0 ? '4 3' : undefined}>{index < 2 && row > 0 ? 'gone' : ['A, 60', 'A, 180', 'A, 480'][row]}</Cell>)}</g>)}
  </>;
}

function NPlusOne() {
  return <>
    <Head x={8} y={18}>One call per station</Head><Head x={216} y={18}>One call for all</Head>
    <Device kind="laptop" x={30} y={84} /><Device kind="database" x={166} y={84} /><Device kind="laptop" x={240} y={84} /><Device kind="database" x={372} y={84} />
    {['the list', 'A', 'B', 'C'].map((name, index) => <g key={name}><Arrow x1={54} y1={46 + index * 25} x2={144} y2={46 + index * 25} color={index ? tone.stop : tone.key} /><Text x={98} y={41 + index * 25}>{name}</Text></g>)}
    <Arrow x1={264} y1={84} x2={350} y2={84} color={tone.good} width={3} /><Text x={307} y={74}>A, B and C</Text>
    <Text x={8} y={148} anchor="start" tone={tone.stop}>3 stations: 1 + 3 = 4 calls</Text><Text x={216} y={148} anchor="start" tone={tone.good}>1 call, however many</Text>
  </>;
}

function PoolBudget() {
  return <>
    <Head x={8} y={18}>8 processes, up to 12 connections each</Head>
    {Array.from({ length: 8 }, (_, process) => <g key={process}><rect x={8 + process * 34} y="30" width="30" height="66" rx="4" fill={c.plot} stroke={tone.row} strokeWidth="1.6" />{Array.from({ length: 12 }, (_, slot) => <circle key={slot} cx={15 + process * 34 + slot % 3 * 8} cy={41 + Math.floor(slot / 3) * 15} r="3" fill={tone.row} />)}<Text x={23 + process * 34} y={112} tone={c.muted}>{process + 1}</Text></g>)}
    <Arrow x1={286} y1={63} x2={318} y2={63} width={2.6} /><Device kind="database" x={352} y={56} />
    <Text x={352} y={96} weight={700}>96</Text><Text x={352} y={113} tone={c.muted}>sessions</Text>
    <Text x={8} y={140} anchor="start" tone={tone.limit}>A limit of 100 leaves 4 for backups and repairs.</Text>
  </>;
}

function BoundValue() {
  return <>
    <Head x={8} y={18}>Glued into the text</Head><Cell x={8} y={28} w={230} h={30} tone={tone.key}>… WHERE station_id = '</Cell><Cell x={238} y={28} w={154} h={30} tone={tone.stop} strong>x' OR 'a' = 'a</Cell>
    <Text x={8} y={78} anchor="start" tone={tone.stop}>the input becomes part of the question: every row matches</Text>
    <Head x={8} y={110}>Sent beside the text</Head><Cell x={8} y={120} w={196} h={30} tone={tone.key}>… WHERE station_id = $1</Cell><Cell x={226} y={120} w={166} h={30} tone={tone.good}>$1: x' OR 'a' = 'a</Cell>
    <Text x={8} y={170} anchor="start" tone={tone.good}>only a strange station name, and no row matches</Text>
  </>;
}

function RowPolicy() {
  const rows = [['A', '60', '10'], ['A', '180', '14'], ['A', '480', '20'], ['B', '180', 'NULL']];
  return <>
    <Head x={8} y={18}>observation</Head><Grid x={8} y={38} widths={[34, 46, 54]} names={['ID', 'time', '°C']} rows={rows.map((values, index) => ({ values, tone: index === 3 ? tone.stop : tone.good }))} />
    <Arrow x1={148} y1={84} x2={192} y2={84} /><rect x="196" y="38" width="72" height="104" rx="6" fill={tone.key} fillOpacity=".12" stroke={tone.key} strokeWidth="2" /><Text x={232} y={84} tone={tone.key}>policy:</Text><Text x={232} y={102} tone={tone.key}>ID = 'A'</Text>
    <Arrow x1={272} y1={84} x2={302} y2={84} color={tone.good} /><Head x={306} y={18}>reporter A</Head>{rows.slice(0, 3).map((values, index) => <Row key={index} x={306} y={45 + index * 26} widths={[44, 42]} values={values.slice(1)} tone={tone.good} />)}
    <Cross x={164} y={136} /><Text x={8} y={172} anchor="start" tone={c.muted}>The same SELECT returns three rows. B is simply not there.</Text>
  </>;
}

function StuckSensor() {
  const x = index => 40 + index * 36;
  const y = value => 130 - (value - 8) * 9;
  const real = [10, 12, 14, 16, 18, 17, 15, 13, 11];
  return <>
    {[10, 14, 18].map(value => <g key={value}><line x1="34" x2="334" y1={y(value)} y2={y(value)} stroke={c.grid} strokeWidth="1.3" /><Text x={28} y={y(value) + 5} anchor="end" tone={c.muted}>{value}</Text></g>)}
    <Text x={8} y={18} anchor="start" tone={c.muted}>temperature (°C)</Text>
    <path d={'M' + real.map((value, index) => `${x(index)} ${y(value)}`).join('L')} fill="none" stroke={tone.good} strokeWidth="2.6" />{real.map((value, index) => <circle key={index} cx={x(index)} cy={y(value)} r="4" fill={tone.good} />)}
    <path d={`M${x(0)} ${y(13)}H${x(8)}`} stroke={tone.stop} strokeWidth="2.6" strokeDasharray="6 3" />{real.map((_, index) => <rect key={index} x={x(index) - 4} y={y(13) - 4} width="8" height="8" fill={tone.stop} />)}
    <Text x={338} y={y(11) + 5} anchor="start" tone={tone.good}>A</Text><Text x={338} y={y(13) + 5} anchor="start" tone={tone.stop}>B stuck</Text>
    <Text x={200} y={152} tone={c.muted}>Every point is a valid row with its own key.</Text>
  </>;
}

function LateArrivals() {
  const rows = [['A', 60, 65], ['A', 180, 190], ['A', 480, 500], ['B', 180, 184]];
  const px = seconds => 90 + seconds * 13;
  return <>
    <line x1={px(10)} x2={px(10)} y1="26" y2="162" stroke={tone.limit} strokeWidth="2" strokeDasharray="5 4" /><Text x={px(10)} y={18} tone={tone.limit}>limit: more than 10 s</Text>
    {rows.map(([station, at, received], index) => { const delay = received - at; return <g key={index}><Text x={82} y={47 + index * 34} anchor="end">{station}, {at} s</Text><rect x={px(0)} y={30 + index * 34} width={delay * 13} height="24" fill={delay > 10 ? tone.stop : tone.good} fillOpacity=".3" stroke={delay > 10 ? tone.stop : tone.good} strokeWidth="1.8" /><Text x={px(delay) + 8} y={47 + index * 34} anchor="start">{delay} s{delay === 10 ? ': not late' : ""}</Text></g>; })}
  </>;
}

function BatchLedger() {
  const parts = [['accepted', 470, tone.good], ['duplicate', 15, tone.row], ['rejected', 5, tone.stop], ['quarantined', 6, tone.limit], ['unexplained', 4, tone.rest]];
  let left = 460;
  return <>
    <Text x={8} y={18} anchor="start" weight={700}>500 events sent. The last 40, enlarged:</Text>
    {parts.map(([name, count, colour], index) => { const from = left; left = index === 0 ? 470 : left + count; const x = 8 + (from - 460) * 9.6; const w = (left - from) * 9.6; return <g key={name}><Cell x={x} y={30} w={w} h={36} tone={colour} dash={name === 'unexplained' ? '4 3' : undefined} strong={name === 'unexplained'}>{index === 0 ? '… 470' : count}</Cell></g>; })}
    {parts.map(([name, count, colour], index) => <g key={name}><rect x={8 + index % 3 * 132} y={84 + Math.floor(index / 3) * 24} width="14" height="14" fill={colour} fillOpacity=".3" stroke={colour} strokeDasharray={name === 'unexplained' ? '3 2' : undefined} /><Text x={28 + index % 3 * 132} y={96 + Math.floor(index / 3) * 24} anchor="start">{name} {count}</Text></g>)}
    <Text x={8} y={146} anchor="start" tone={c.muted}>470 + 15 + 5 + 6 = 496, so four events are still missing.</Text>
  </>;
}

export default {
  'db-migrations-backup-pitr': [180, ExpandContract],
  'lock-queue': [186, LockQueue],
  'backfill-batches': [146, BackfillBatches],
  'unknown-or-good': [134, UnknownOrGood],
  'recovery-timeline': [130, RecoveryTimeline],
  'rpo-rto': [152, RpoRto],
  'replica-copies-mistake': [172, ReplicaCopiesMistake],
  'n-plus-one': [160, NPlusOne],
  'pool-budget': [152, PoolBudget],
  'bound-value': [180, BoundValue],
  'row-policy': [182, RowPolicy],
  'stuck-sensor': [162, StuckSensor],
  'late-arrivals': [172, LateArrivals],
  'batch-ledger': [156, BatchLedger],
};
