import React from 'react';
import { Arrow, c, Cross, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
import { trailingMeans } from '../labs/models.js';
import { Cell, Grid, Head, Row, Text, tone } from '../parts.jsx';

const observations = [['A', '60', '10'], ['A', '180', '14'], ['A', '480', '20'], ['B', '180', 'NULL']];

function TwoTables() {
  const stationY = { A: 45, B: 77, C: 109 };
  return <>
    <Head x={8} y={18}>station</Head><Head x={218} y={18}>observation</Head>
    <Grid x={8} y={38} widths={[46, 62]} names={['ID', 'region']} h={32} rows={[['A', 'North'], ['B', 'Coast'], ['C', 'Coast']]} marks={{ 0: { tone: tone.key, strong: true } }} />
    <Grid x={218} y={38} widths={[42, 64, 68]} names={['ID', 'time (s)', '°C']} h={32} rows={observations} marks={{ 0: { tone: tone.key } }} />
    {observations.map(([station], index) => <path key={index} d={`M216 ${61 + index * 32}C170 ${61 + index * 32} 160 ${stationY[station] + 16} 119 ${stationY[station] + 16}`} fill="none" stroke={tone.key} strokeWidth="2" />)}
    <Text x={8} y={162} anchor="start" tone={c.muted}>C has sent nothing</Text>
  </>;
}

function QueryCoast() {
  return <>
    <Head x={8} y={18}>station</Head>
    <Grid x={8} y={38} widths={[46, 70]} names={['ID', 'region']} h={30} rows={[{ values: ['A', 'North'], tone: tone.rest, dash: '4 3' }, { values: ['B', 'Coast'], strong: true }, { values: ['C', 'Coast'], strong: true }]} />
    <Cross x={138} y={60} /><Tick x={138} y={90} /><Tick x={138} y={120} />
    <Text x={8} y={160} anchor="start" tone={c.muted}>WHERE keeps two rows</Text>
    <Arrow x1={158} y1={105} x2={210} y2={105} />
    <Grid x={222} y={68} widths={[46, 70]} names={['ID', 'region']} h={30} rows={[['B', 'Coast'], ['C', 'Coast']]} marks={{ 1: { tone: tone.rest, dash: '4 3' } }} />
    <Text x={280} y={160} tone={c.muted}>SELECT keeps the ID</Text>
    <Arrow x1={344} y1={105} x2={362} y2={105} /><Text x={380} y={98} weight={700}>B</Text><Text x={380} y={122} weight={700}>C</Text>
  </>;
}

function CompositeKey() {
  const at = [60, 180, 480];
  return <>
    <Text x={8} y={18} anchor="start" tone={c.muted}>second</Text>
    {at.map((time, index) => <Text key={time} x={118 + index * 96} y={18}>{time}</Text>)}
    {['A', 'B'].map((station, row) => <g key={station}><Cell x={14} y={30 + row * 52} w={40} h={36} tone={tone.key} strong>{station}</Cell>
      {at.map((time, index) => {
        const stored = station === 'A' || time === 180;
        return <Cell key={time} x={72 + index * 96} y={30 + row * 52} w={92} h={36} tone={stored ? tone.row : tone.rest} dash={stored ? undefined : '4 3'}>{stored ? `${station}, ${time}` : 'no row'}</Cell>;
      })}</g>)}
    <rect x="162" y="26" width="100" height="96" rx="6" fill="none" stroke={tone.limit} strokeWidth="2" strokeDasharray="6 4" />
    <rect x="66" y="24" width="292" height="46" rx="6" fill="none" stroke={tone.stop} strokeWidth="2" strokeDasharray="6 4" />
    <Text x={212} y={140} tone={tone.limit}>180 alone: two rows</Text>
    <Text x={8} y={140} anchor="start" tone={tone.stop}>A alone: three rows</Text>
  </>;
}

function RejectedRows() {
  const tries = [[['C', '180', '185', 'NULL'], null, 'accepted'], [['D', '180', '185', 'NULL'], 0, 'no station D'], [['A', '60', '65', '15'], 1, 'key already used'], [['A', '65', '61', '15'], 2, 'received too early']];
  return <>
    {['ID', 'observed', 'received', '°C'].map((name, index) => <Text key={name} x={[24, 78, 144, 200][index]} y={18} tone={c.muted}>{name}</Text>)}
    {tries.map(([values, wrong, reason], index) => {
      const y = 28 + index * 42;
      return <g key={index}><Row x={6} y={y} h={30} widths={[38, 66, 66, 48]} values={values} tone={wrong === null ? tone.good : tone.row}
        marks={wrong === null ? {} : wrong === 1 ? { 0: { tone: tone.stop, strong: true }, 1: { tone: tone.stop, strong: true } } : wrong === 2 ? { 1: { tone: tone.stop, strong: true }, 2: { tone: tone.stop, strong: true } } : { 0: { tone: tone.stop, strong: true } }} />
        {wrong === null ? <Tick x={242} y={y + 15} /> : <Cross x={242} y={y + 15} />}
        <Text x={260} y={y + 20} anchor="start" tone={wrong === null ? tone.good : tone.stop}>{reason}</Text></g>;
    })}
  </>;
}

const exportColumns = ['station', 'time', '°C', 'region', 'name'];
function DependencyArcs() {
  const w = 74;
  const x = index => 14 + index * w;
  const mid = index => x(index) + w / 2;
  const arc = (from, to, y, colour) => <g><path d={`M${mid(from)} 70V${y}H${mid(to)}`} fill="none" stroke={colour} strokeWidth="2" /><Arrow x1={mid(to)} y1={y} x2={mid(to)} y2={68} color={colour} /></g>;
  return <>
    <Row x={14} y={72} h={32} widths={Array(5).fill(w)} values={exportColumns} marks={{ 0: { tone: tone.key, strong: true }, 1: { tone: tone.key, strong: true } }} />
    <Row x={14} y={104} h={28} widths={Array(5).fill(w)} values={['A', '180', '14', 'R1', 'North']} />
    {arc(0, 3, 26, tone.good)}
    <path d={`M${mid(3) + 14} 70V46H${mid(4)}`} fill="none" stroke={tone.limit} strokeWidth="2" /><Arrow x1={mid(4)} y1={46} x2={mid(4)} y2={68} color={tone.limit} />
    <Text x={mid(1) + 30} y={18} tone={tone.good}>a station fixes its region</Text>
    <Text x={392} y={38} anchor="end" tone={tone.limit}>a region its name</Text>
    <Wire d={`M${mid(0)} 134V150H${mid(2)}`} tone={tone.key} /><Wire d={`M${mid(1)} 134V150`} tone={tone.key} /><Arrow x1={mid(2)} y1={150} x2={mid(2)} y2={135} color={tone.key} />
    <Text x={mid(1)} y={170} tone={tone.key}>together they fix the reading</Text>
  </>;
}

function RenameAnomaly() {
  return <>
    <Head x={8} y={18}>Flat export</Head>
    <Grid x={8} y={38} widths={[32, 46, 74]} names={['ID', 'time', 'region']} rows={[['A', '60', 'Upland'], ['A', '180', 'Upland'], ['A', '480', '']]} marks={{ 2: { tone: tone.change } }} />
    <Cell x={86} y={97} w={74} tone={tone.stop} strong>North</Cell>
    <Text x={8} y={146} anchor="start" tone={tone.stop}>one copy was missed</Text>
    <line x1="190" x2="190" y1="10" y2="150" stroke={c.grid} strokeWidth="1.5" />
    <Head x={210} y={18}>Region stored once</Head>
    <Grid x={210} y={38} widths={[32, 46, 40]} names={['ID', 'time', '°C']} rows={[['A', '60', '10'], ['A', '180', '14'], ['A', '480', '20']]} />
    <Row x={210} y={134} h={26} widths={[50, 74]} values={['R1', 'Upland']} tone={tone.change} strong />
    <Text x={342} y={151} anchor="start" tone={tone.good}>one edit</Text>
  </>;
}

function ThreeTables() {
  return <>
    <Head x={8} y={16}>One wide row</Head>
    <Row x={8} y={24} h={30} widths={[48, 62, 74, 62, 88]} values={['A', '180 s', '14 °C', 'R1', 'North']} marks={{ 0: { tone: tone.key }, 3: { tone: tone.good }, 4: { tone: tone.limit } }} />
    <Arrow x1={80} y1={58} x2={80} y2={104} /><Arrow x1={224} y1={58} x2={224} y2={104} color={tone.good} /><Arrow x1={330} y1={58} x2={330} y2={104} color={tone.limit} />
    <Head x={8} y={124}>Observation</Head><Head x={182} y={124}>Station</Head><Head x={290} y={124}>Region</Head>
    <Row x={8} y={132} h={30} widths={[36, 54, 60]} values={['A', '180 s', '14 °C']} marks={{ 0: { tone: tone.key, strong: true } }} />
    <Row x={182} y={132} h={30} widths={[36, 44]} values={['A', 'R1']} tone={tone.good} marks={{ 0: { tone: tone.key, strong: true } }} />
    <Row x={290} y={132} h={30} widths={[40, 62]} values={['R1', 'North']} tone={tone.limit} />
    <path d="M26 164V178H200V164M240 164V178H310V164" fill="none" stroke={tone.key} strokeWidth="1.8" />
    <Text x={113} y={196} tone={tone.key}>joined by station</Text><Text x={290} y={196} tone={tone.key}>joined by region</Text>
  </>;
}

function LosslessJoin() {
  return <>
    <Head x={8} y={18}>station ID is a key</Head><Head x={214} y={18}>region only: not a key</Head>
    <Row x={8} y={30} widths={[34, 70]} values={['A', '14 °C']} /><Arrow x1={114} y1={43} x2={132} y2={43} color={tone.good} /><Row x={134} y={30} widths={[24, 34]} values={['A', 'R1']} tone={tone.good} />
    <Text x={8} y={82} anchor="start">one match, one row back</Text>
    <Tick x={176} y={78} />
    <Row x={214} y={30} widths={[36, 62]} values={['R2', '14 °C']} /><Arrow x1={314} y1={43} x2={338} y2={43} color={tone.stop} /><Arrow x1={314} y1={43} x2={338} y2={71} color={tone.stop} />
    <Row x={340} y={30} widths={[24, 32]} values={['B', 'R2']} tone={tone.stop} /><Row x={340} y={58} widths={[24, 32]} values={['C', 'R2']} tone={tone.stop} />
    <Text x={214} y={108} anchor="start" tone={tone.stop}>two matches: whose?</Text>
    <line x1="202" x2="202" y1="10" y2="112" stroke={c.grid} strokeWidth="1.5" />
  </>;
}

function RowsThenColumns() {
  const kept = observations.map(([, time]) => Number(time) >= 120);
  return <>
    <Head x={8} y={18}>filter: time ≥ 120</Head>
    <Grid x={8} y={38} widths={[36, 50, 54]} names={['ID', 'time', '°C']} rows={observations.map((values, index) => kept[index] ? { values } : { values, tone: tone.rest, dash: '4 3' })} />
    <Arrow x1={156} y1={98} x2={184} y2={98} />
    <Head x={192} y={18}>project: ID only</Head>
    <Grid x={192} y={38} widths={[36, 50, 54]} names={['ID', 'time', '°C']} rows={observations.filter((_, index) => kept[index])} marks={{ 1: { tone: tone.rest, dash: '4 3' }, 2: { tone: tone.rest, dash: '4 3' } }} />
    <Arrow x1={338} y1={85} x2={352} y2={85} />
    {['A', 'A', 'B'].map((id, index) => <Cell key={index} x={356} y={45 + index * 26} w={34} tone={tone.key} strong={index < 2}>{id}</Cell>)}
    <Text x={392} y={146} anchor="end">A twice, unless DISTINCT</Text>
  </>;
}

function LeftJoinMatch() {
  const rows = [['A', '180', '14'], ['A', '480', '20'], ['B', '180', 'NULL'], ['C', 'NULL', 'NULL']];
  return <>
    <Head x={8} y={18}>station</Head><Head x={150} y={18}>after a left join, from 120 s</Head>
    {['A', 'B', 'C'].map((id, index) => <Cell key={id} x={10} y={[48, 100, 134][index]} w={44} h={28} tone={tone.key} strong>{id}</Cell>)}
    {rows.map((values, index) => { const from = { A: 62, B: 114, C: 148 }[values[0]]; const empty = index === 3; const y = 34 + index * 34;
      return <g key={index}><path d={`M56 ${from}L146 ${y + 14}`} stroke={empty ? tone.rest : tone.good} strokeWidth="2.2" strokeDasharray={empty ? '4 3' : undefined} />
        <Row x={150} y={y} h={28} widths={[44, 70, 70]} values={values} marks={{ 0: { tone: tone.key }, ...(empty ? { 1: { tone: tone.rest, dash: '4 3' }, 2: { tone: tone.rest, dash: '4 3' } } : {}) }} /></g>; })}
    <Text x={342} y={121} anchor="start" tone={tone.row}>sent</Text><Text x={342} y={155} anchor="start" tone={c.muted}>filled in</Text>
  </>;
}

function OnOrWhere() {
  const column = (x, title, rows, note) => <g><Head x={x} y={18}>{title}</Head>
    <Grid x={x} y={38} widths={[42, 66, 66]} names={['ID', 'time', '°C']} rows={rows} />
    <Text x={x} y={146} anchor="start" tone={note[1]}>{note[0]}</Text></g>;
  const gone = { tone: tone.stop, dash: '4 3' };
  return <>
    {column(8, 'time ≥ 181 in ON', [['A', '480', '20'], { values: ['B', 'NULL', 'NULL'], marks: { 1: { tone: tone.rest, dash: '4 3' }, 2: { tone: tone.rest, dash: '4 3' } } }, { values: ['C', 'NULL', 'NULL'], marks: { 1: { tone: tone.rest, dash: '4 3' }, 2: { tone: tone.rest, dash: '4 3' } } }], ['all three stations stay', tone.good])}
    <line x1="200" x2="200" y1="10" y2="150" stroke={c.grid} strokeWidth="1.5" />
    {column(218, 'time ≥ 181 in WHERE', [['A', '480', '20'], { values: ['B', '180', 'NULL'], ...gone }, { values: ['C', 'NULL', 'NULL'], ...gone }], ['B and C are removed', tone.stop])}
  </>;
}

function ThreeCounts() {
  const groups = [['A', [['180', '14'], ['480', '20']], [2, 2, 2]], ['B', [['180', 'NULL']], [1, 1, 0]], ['C', [['NULL', 'NULL']], [1, 0, 0]]];
  let y = 46;
  return <>
    {['ID', 'time', '°C'].map((name, index) => <Text key={name} x={[24, 66, 122][index]} y={36} tone={c.muted}>{name}</Text>)}
    {['rows', 'times', 'values'].map((name, index) => <Text key={name} x={222 + index * 66} y={36} tone={c.muted}>{name}</Text>)}
    <Text x={286} y={16} weight={700}>COUNT of</Text>
    {groups.map(([id, rows, counts]) => { const top = y; y += rows.length * 28 + 10; const middle = top + rows.length * 14;
      return <g key={id}><rect x="4" y={top - 4} width="152" height={rows.length * 28 + 6} rx="5" fill="none" stroke={c.axis} strokeDasharray="4 3" />
        {rows.map((values, index) => <Row key={index} x={8} y={top + index * 28} widths={[34, 52, 58]} values={[id, ...values]} marks={{ 0: { tone: tone.key }, ...(id === 'C' ? { 1: { tone: tone.rest, dash: '4 3' }, 2: { tone: tone.rest, dash: '4 3' } } : {}) }} />)}
        <Arrow x1={160} y1={middle - 1} x2={188} y2={middle - 1} />
        {counts.map((count, index) => <Cell key={index} x={196 + index * 66} y={middle - 15} w={52} h={28} tone={count === 0 ? tone.rest : tone.good} strong={count > 0}>{count}</Cell>)}</g>; })}
  </>;
}

function NotExists() {
  const tests = [['A', '180, 480', true], ['B', '180', true], ['C', 'nothing', false]];
  return <>
    <Head x={8} y={18}>station</Head><Head x={96} y={18}>look for a reading from 120 s</Head><Head x={392} y={18} anchor="end">missing?</Head>
    {tests.map(([id, found, exists], index) => { const y = 32 + index * 42; return <g key={id}>
      <Cell x={10} y={y} w={44} h={30} tone={tone.key} strong>{id}</Cell><Arrow x1={60} y1={y + 15} x2={92} y2={y + 15} color={tone.key} />
      <Cell x={98} y={y} w={130} h={30} tone={exists ? tone.row : tone.rest} dash={exists ? undefined : '4 3'}>{found}</Cell>
      <Arrow x1={234} y1={y + 15} x2={262} y2={y + 15} color={c.axis} /><Text x={270} y={y + 20} anchor="start" tone={exists ? c.muted : tone.good}>{exists ? 'exists, leave out' : 'no row: return C'}</Text></g>; })}
  </>;
}

function ExpectedMinutes() {
  return <>
    <Head x={8} y={18}>Start with 60, then add 60 while below 180</Head>
    {[60, 120, 180].map((time, index) => <g key={time}><Cell x={60 + index * 112} y={34} w={62} h={30} tone={tone.key} strong>{time}</Cell>
      {index < 2 && <><Arrow x1={126 + index * 112} y1={49} x2={168 + index * 112} y2={49} color={tone.key} /><Text x={147 + index * 112} y={42}>+60</Text></>}
      <Wire d={`M${91 + index * 112} 66V92`} tone={time === 120 ? tone.stop : tone.good} dash={time === 120 ? '4 3' : undefined} />
      <Cell x={60 + index * 112} y={94} w={62} h={30} tone={time === 120 ? tone.stop : tone.row} dash={time === 120 ? '4 3' : undefined}>{time === 120 ? 'no row' : `A, ${time}`}</Cell></g>)}
    <Text x={8} y={54} anchor="start" tone={c.muted}>made</Text><Text x={8} y={114} anchor="start" tone={c.muted}>stored</Text>
    <Text x={203} y={146} tone={tone.stop}>120 was expected and never came</Text>
  </>;
}

function TrailingWindow() {
  const rows = trailingMeans({ lastAt: 480, frame: 'seconds', span: 300 });
  const x = time => 30 + time * 0.66;
  return <>
    <rect x={x(180)} y="34" width={x(480) - x(180)} height="84" fill={tone.limit} fillOpacity=".16" stroke={tone.limit} strokeWidth="1.8" strokeDasharray="6 4" />
    <Text x={x(330)} y={24} tone={tone.limit}>frame for 480: the last 300 s</Text>
    <line x1="20" x2="386" y1="92" y2="92" stroke={c.axis} strokeWidth="2" />
    {rows.map(({ time, temperature }) => <g key={time}><circle cx={x(time)} cy="92" r="8" fill={time === 60 ? c.plot : tone.row} stroke={time === 60 ? tone.rest : tone.row} strokeWidth="2.4" />
      <Text x={x(time) + (time === 180 ? 4 : 0)} y={72} anchor={time === 180 ? 'start' : time === 480 ? 'end' : 'middle'} weight={700}>{temperature} °C</Text><Text x={x(time)} y={136} tone={c.muted}>{time} s</Text></g>)}
    <Text x={200} y={164}>mean beside each row:</Text>
    {rows.map(({ time, mean }) => <Cell key={time} x={x(time) - 28} y={174} w={62} h={28} tone={tone.good} strong={time === 480}>{mean} °C</Cell>)}
  </>;
}

function ColumnsAndDocument() {
  return <>
    <Head x={8} y={18}>Columns with checked types</Head><Head x={250} y={18}>One JSON value</Head>
    <Grid x={8} y={42} widths={[36, 62, 62, 48]} names={['ID', 'observed', 'received', '°C']} h={30} rows={[['A', '60', '65', '10']]} marks={{ 0: { tone: tone.key, strong: true }, 1: { tone: tone.key, strong: true } }} />
    <Wire d="M216 64H238" tone={tone.limit} dash="4 3" />
    <rect x="240" y="30" width="152" height="104" rx="6" fill={tone.limit} fillOpacity=".08" stroke={tone.limit} strokeWidth="1.6" />
    {[['firmware', '"2.4"', 0], ['calibrated', 'true', 0], ['enclosure', '', 0], ['material', '"steel"', 1]].map(([key, value, depth], index) => <g key={key}><Text x={252 + depth * 16} y={52 + index * 23} anchor="start" tone={tone.limit}>{key}</Text><Text x={384} y={52 + index * 23} anchor="end">{value}</Text></g>)}
    <Text x={8} y={104} anchor="start">every reading has these</Text><Text x={8} y={124} anchor="start" tone={c.muted}>keys, joins and limits use them</Text>
  </>;
}

function ThreeNothings() {
  return <>
    {[['the column is empty', 'NULL', 'there is no document', tone.rest], ['the key is absent', '{ }', 'nobody recorded it', tone.row], ['the value is JSON null', '{ "fan": null }', 'known to be empty', tone.limit]].map(([title, value, meaning, colour], index) => <g key={title}>
      <Text x={8} y={36 + index * 46} anchor="start" weight={700}>{title}</Text>
      <Cell x={162} y={16 + index * 46} w={96} h={32} tone={colour} dash={index === 0 ? '4 3' : undefined} mono={index > 0} size={index === 2 ? 13 : 14}>{index === 2 ? 'fan: null' : value}</Cell>
      <Text x={268} y={36 + index * 46} anchor="start" tone={c.muted}>{meaning}</Text></g>)}
  </>;
}

function InvertedIndex() {
  const documents = [['A, 60', 'calibrated: true'], ['A, 180', 'firmware: 2.4'], ['B, 180', 'calibrated: true']];
  const entries = [['calibrated: true', [0, 2]], ['firmware: 2.4', [1]]];
  return <>
    <Head x={8} y={18}>Index: content to rows</Head><Head x={256} y={18}>Rows</Head>
    {entries.map(([name, targets], index) => { const y = 42 + index * 56; return <g key={name}><Cell x={8} y={y} w={126} h={32} tone={tone.key} strong={index === 0}>{name}</Cell>
      {targets.map(target => <Arrow key={target} x1={138} y1={y + 16} x2={180} y2={46 + target * 42} color={index ? c.axis : tone.good} width={index ? 1.6 : 2.6} />)}</g>; })}
    {documents.map(([row, content], index) => <Row key={row} x={184} y={30 + index * 42} h={32} widths={[76, 132]} values={[row, content]} tone={index === 1 ? tone.row : tone.good} />)}
    <Text x={8} y={162} anchor="start">Asking for calibrated: true opens two rows.</Text>
  </>;
}

function VersionedDocument() {
  return <>
    {[['v 1', 'mast: 2', 'metres', 'keep'], ['v 2', 'mast: 200', 'centimetres', 'divide by 100']].map(([version, value, unit, rule], index) => { const y = 24 + index * 62; return <g key={version}>
      <Row x={8} y={y} h={34} widths={[42, 84]} values={[version, value]} marks={{ 0: { tone: tone.key, strong: true } }} />
      <Text x={71} y={y + 52} tone={c.muted}>{unit}</Text>
      <Arrow x1={140} y1={y + 17} x2={262} y2={y + 17 + (index ? -20 : 20)} color={tone.key} /><Text x={196} y={y + (index ? 34 : 14)}>{rule}</Text></g>; })}
    <Cell x={268} y={46} w={120} h={48} tone={tone.good} strong>mast is 2 m</Cell><Text x={328} y={112} tone={c.muted}>for both versions</Text>
  </>;
}

export default {
  'db-relational-model-constraints': [176, TwoTables],
  'query-coast': [172, QueryCoast],
  'composite-key': [152, CompositeKey],
  'rejected-rows': [198, RejectedRows],
  'db-relational-model-normalization': [182, DependencyArcs],
  'rename-anomaly': [172, RenameAnomaly],
  'three-tables': [206, ThreeTables],
  'lossless-join': [120, LosslessJoin],
  'db-sql-joins-aggregates': [158, RowsThenColumns],
  'left-join-match': [174, LeftJoinMatch],
  'on-or-where': [158, OnOrWhere],
  'three-counts': [206, ThreeCounts],
  'not-exists': [158, NotExists],
  'expected-minutes': [158, ExpectedMinutes],
  'db-modern-sql-ctes-windows': [212, TrailingWindow],
  'columns-and-document': [146, ColumnsAndDocument],
  'three-nothings': [156, ThreeNothings],
  'inverted-index': [174, InvertedIndex],
  'versioned-document': [150, VersionedDocument],
};
