import React from 'react';
import { Arrow, c, Cross, Device, Label, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
import { scanColumns, scanGroups, scanPlan } from '../labs/models.js';
import { Cell, File, Pointer, Row, tone } from '../parts.jsx';

const kinds = { station: tone.lookup, number: tone.rest, value: tone.reading };

function ThreeFormats() {
  const rows = [['A', '1', '292'], ['A', '2', '294'], ['B', '1', '296']];
  const names = Object.keys(kinds);
  const strip = (y, order) => order.map(([row, column], index) => <Cell key={index} x={8 + index * 42 + Math.floor(index / 3) * 3} y={y} w={42} tone={kinds[names[column]]} strong={column === 2} mono>{rows[row][column]}</Cell>);
  const byRow = rows.flatMap((_, row) => names.map((_, column) => [row, column]));
  const byColumn = names.flatMap((_, column) => rows.map((_, row) => [row, column]));
  return <>
    <Label x={8} y={18} anchor="start" size={13} weight={700}>Avro: one whole record after another</Label>
    {strip(30, byRow)}
    <Label x={8} y={76} anchor="start" size={13} tone={c.muted}>good for sending records as they happen</Label>
    <Label x={8} y={110} anchor="start" size={13} weight={700}>Parquet: one column after another, in a file</Label>
    {strip(122, byColumn)}
    <Label x={8} y={168} anchor="start" size={13} tone={c.muted}>good for reading a few columns of many rows</Label>
    <Label x={8} y={202} anchor="start" size={13} weight={700}>Arrow: the same columns, ready in memory</Label>
    {names.map((name, column) => <g key={name}>
      {rows.map((row, index) => <Cell key={index} x={8 + column * 129 + index * 40} y={214} w={40} h={26} tone={kinds[name]} strong={column === 2} mono>{row[column]}</Cell>)}
      <Label x={68 + column * 129} y={258} size={13} tone={c.muted}>{name === 'value' ? 'kelvins' : name}</Label>
    </g>)}
    <Label x={8} y={284} anchor="start" size={13} tone={c.muted}>good for handing arrays from tool to tool</Label>
  </>;
}

function SkipLevels() {
  const { blocks } = scanPlan({ byColumn: true, wholeRow: false, oneDay: true, atLeast: 297 });
  const total = scanColumns.reduce((sum, { size }) => sum + size, 0);
  const width = size => size * 232 / total;
  return <>
    {[3, 4].map(day => <g key={day}>
      <Label x={8} y={day === 3 ? 22 : 128} anchor="start" size={13} weight={700}>{day} December file</Label>
      {day === 3 && <Label x={392} y={22} anchor="end" size={13} tone={c.muted}>wrong day: never opened</Label>}
    </g>)}
    {scanGroups.map(({ day, min, max }, group) => {
      const y = (day === 3 ? 32 : 172) + (group % 2) * 36;
      let x = 8;
      return <g key={group}>
        {scanColumns.map(({ name, size }) => {
          const left = x;
          x += width(size);
          const read = blocks.some(block => block.group === group && block.name === name && block.read);
          return <Cell key={name} x={left} y={y} w={width(size)} h={30} tone={read ? tone.reading : tone.rest} strong={read} dash={read ? undefined : '3 3'} />;
        })}
        <Label x={250} y={y + 20} anchor="start" size={13} mono tone={max < 297 ? c.muted : c.ink}>{min}–{max} K</Label>
        {day === 4 && <Label x={392} y={y + 20} anchor="end" size={13} tone={max < 297 ? c.muted : tone.reading}>{max < 297 ? 'skip' : 'read'}</Label>}
      </g>;
    })}
    {scanColumns.map(({ name, size }, index) => {
      const left = 8 + scanColumns.slice(0, index).reduce((sum, column) => sum + width(column.size), 0) + width(size) / 2;
      return <g key={name}>{index === 1 && <line x1={left} x2={left} y1="153" y2="166" stroke={tone.reading} />}
        <Label x={left} y={index === 1 ? 150 : 165} size={13} tone={index === 1 || index === 2 ? tone.reading : c.muted}>{['time', 'station', 'K', 'diagnostics'][index]}</Label></g>;
    })}
    <Label x={200} y={266} size={13}>station and K, 4 December, 297 K or more</Label>
  </>;
}

function ShortCodes() {
  const stations = ['north-ridge', 'north-ridge', 'north-ridge', 'west-gate', 'west-gate'];
  return <>
    <Label x={66} y={18} size={13} weight={700}>As text</Label>
    {stations.map((name, index) => <Cell key={index} x={10} y={28 + index * 30} w={112} mono={false}>{name}</Cell>)}
    <Arrow x1={130} y1={102} x2={160} y2={102} />
    <Label x={194} y={18} size={13} weight={700}>As codes</Label>
    {stations.map((name, index) => <Cell key={index} x={174} y={28 + index * 30} w={40} mono strong>{name === 'west-gate' ? 1 : 0}</Cell>)}
    <Label x={306} y={48} size={13} weight={700} tone={tone.lookup}>Dictionary</Label>
    <Row x={236} y={60} widths={[28, 112]} values={['0', 'north-ridge']} tone={tone.lookup} />
    <Row x={236} y={90} widths={[28, 112]} values={['1', 'west-gate']} tone={tone.lookup} />
    <Label x={306} y={140} size={13} tone={c.muted}>each name stored once</Label>
  </>;
}

function TinyFiles() {
  return <>
    <Label x={8} y={20} anchor="start" size={13} weight={700}>One file per day</Label>
    <rect x="8" y="32" width="18" height="40" fill={tone.lookup} fillOpacity=".6" stroke={tone.lookup} /><rect x="26" y="32" width="200" height="40" fill={tone.reading} fillOpacity=".25" stroke={tone.reading} strokeWidth="1.6" />
    <Label x={126} y={57} size={13} halo="none">1,440 readings</Label>
    <Label x={240} y={57} anchor="start" size={13}>1 file to open</Label>
    <Label x={8} y={108} anchor="start" size={13} weight={700}>One file per minute</Label>
    {Array.from({ length: 14 }, (_, index) => <g key={index}><rect x={8 + index * 24} y="120" width="14" height="40" fill={tone.lookup} fillOpacity=".6" stroke={tone.lookup} /><rect x={22 + index * 24} y="120" width="4" height="40" fill={tone.reading} fillOpacity=".5" stroke={tone.reading} /></g>)}
    <Label x={362} y={146} size={16} weight={700}>…</Label>
    <Label x={8} y={184} anchor="start" size={13} tone={tone.stop}>1,440 files to open for the same readings</Label>
    <rect x="8" y="200" width="14" height="14" fill={tone.lookup} fillOpacity=".6" stroke={tone.lookup} /><Label x={28} y={212} anchor="start" size={13}>list, open, read the description</Label>
    <rect x="256" y="200" width="14" height="14" fill={tone.reading} fillOpacity=".25" stroke={tone.reading} /><Label x={276} y={212} anchor="start" size={13}>useful readings</Label>
  </>;
}

function TwoDirections() {
  const x = record => 92 + record * 37;
  const upgrade = (y, name, at) => <g>
    <Label x={8} y={y + 20} anchor="start" size={13} weight={700}>{name}</Label>
    <Cell x={x(0)} y={y} w={x(at) - x(0)} h={30} tone={tone.lookup}>V1</Cell><Cell x={x(at)} y={y} w={x(8) - x(at)} h={30} tone={tone.lookup} strong>V2</Cell>
  </g>;
  return <>
    <rect x={x(2)} y="28" width={x(6) - x(2)} height="224" fill={tone.limit} fillOpacity=".08" />
    <Label x={x(4)} y={20} size={13} tone={tone.limit}>both versions in use</Label>
    {upgrade(36, 'Reader 1', 2)}
    <Arrow x1={x(3) + 17} y1={120} x2={x(3) + 17} y2={69} color={tone.lookup} width={2.6} /><Label x={x(3) + 26} y={98} anchor="start" size={13} tone={tone.lookup}>V2 opens a V1 record</Label>
    <Label x={8} y={142} anchor="start" size={13} weight={700}>Stored</Label>
    {[0, 1, 2, 3, 4, 5, 6, 7].map(record => <Cell key={record} x={x(record)} y={122} w={34} h={32} tone={tone.reading} strong={record > 3}>{record > 3 ? 'V2' : 'V1'}</Cell>)}
    <Arrow x1={x(4) + 17} y1={156} x2={x(4) + 17} y2={207} color={tone.lookup} width={2.6} /><Label x={x(4) + 8} y={186} anchor="end" size={13} tone={tone.lookup}>V1 opens a V2 record</Label>
    {upgrade(210, 'Reader 2', 6)}
    <Arrow x1={x(0)} y1={262} x2={x(8)} y2={262} color={c.axis} width={1.6} /><Label x={x(4)} y={282} size={13} tone={c.muted}>time</Label>
    <Label x={x(3) + 26} y={114} anchor="start" size={13} weight={700}>backward</Label><Label x={x(4) + 8} y={202} anchor="end" size={13} weight={700}>forward</Label>
  </>;
}

function MatchByName() {
  const written = [['station_id', 'A'], ['sequence', '1'], ['temperature_k', '292']];
  const y = index => 40 + index * 38;
  return <>
    <Label x={84} y={20} size={13} weight={700}>Written with V1</Label><Label x={308} y={20} size={13} weight={700} tone={tone.lookup}>Read with V2</Label>
    {written.map(([name, value], index) => <g key={name}>
      <Row x={8} y={y(index)} widths={[108, 44]} values={[name, value]} h={28} />
      <Arrow x1={164} y1={y(index) + 14} x2={222} y2={y(index) + 14} />
      <Row x={226} y={y(index)} widths={[104, 66]} values={[name, value]} h={28} tone={tone.lookup} />
    </g>)}
    <Cell x={8} y={y(3)} w={152} h={28} tone={tone.rest} dash="4 3">not written</Cell>
    <Row x={226} y={y(3)} widths={[104, 66]} values={['quality', 'unknown']} h={28} tone={tone.good} strong />
    <Label x={308} y={208} size={13} tone={tone.good}>the reader’s own default</Label>
  </>;
}

function UnitDrop() {
  const values = [292, 293, 294, 293.5, 20.6, 20.85, 21.2, 20.9];
  const px = index => 58 + index * 44;
  const py = value => 176 - value * 0.44;
  return <>
    {[0, 100, 200, 300].map(value => <g key={value}><line x1="46" x2="386" y1={py(value)} y2={py(value)} stroke={value ? c.grid : c.axis} /><Label x={40} y={py(value) + 5} anchor="end" size={13} mono tone={c.muted}>{value}</Label></g>)}
    <Label x={8} y={18} anchor="start" size={13} tone={c.muted}>number in the temperature column</Label>
    <line x1="212" x2="212" y1="30" y2="184" stroke={tone.limit} strokeWidth="2" strokeDasharray="6 4" />
    <Label x={220} y={62} anchor="start" size={13} tone={tone.limit}>sender switches to °C</Label>
    {values.map((value, index) => <circle key={index} cx={px(index)} cy={py(value)} r="6" fill={index < 4 ? tone.reading : tone.stop} stroke={c.plot} strokeWidth="1.5" />)}
    <Label x={122} y={74} size={13} tone={tone.reading}>kelvins</Label>
    <Label x={300} y={150} size={13} tone={tone.stop}>still numbers, now wrong</Label>
    <Label x={216} y={202} size={13} tone={c.muted}>readings in order of arrival</Label>
  </>;
}

function SnapshotAndLog() {
  const px = position => 50 + (position - 100) * 14.6;
  const states = [[100, 'snapshot', ['A', 'North'], 50], [105, 'move', ['A', 'West'], 184], [121, 'delete', null, 336]];
  return <>
    <line x1="30" x2="392" y1="60" y2="60" stroke={c.axis} strokeWidth="2" />
    <Label x={8} y={20} anchor="start" size={13} tone={c.muted}>position in the source’s log</Label>
    {[100, 105, 121].map(position => <g key={position}><circle cx={px(position)} cy="60" r="7" fill={position === 100 ? tone.lookup : tone.source} stroke={c.plot} strokeWidth="2" /><Label x={px(position)} y={46} size={13} mono>{position}</Label></g>)}
    {states.map(([position, name, row, x]) => <g key={position}>
      <Wire d={`M${px(position)} 70L${x} 96`} tone={position === 100 ? tone.lookup : tone.source} />
      <Label x={x} y={114} size={13} weight={700}>{name}</Label>
      {row ? <Row x={x - 45} y={124} widths={[30, 60]} values={row} h={30} /> : <Cell x={x - 45} y={124} w={90} h={30} tone={tone.rest} dash="4 3">no row for A</Cell>}
    </g>)}
    <Arrow x1={99} y1={139} x2={134} y2={139} color={tone.source} /><Arrow x1={233} y1={139} x2={286} y2={139} color={tone.source} />
    <Label x={200} y={182} size={13} tone={c.muted}>the copy after each step</Label>
  </>;
}

function PartitionOrder() {
  const log = (y, name, first, keys, saved, worker) => <g>
    <Label x={8} y={y - 12} anchor="start" size={13} weight={700}>{name}</Label>
    {keys.map((key, index) => <g key={index}>
      <Cell x={8 + index * 50} y={y} w={46} h={32} tone={tone.source} strong={first + index >= saved}>{key}</Cell>
      <Label x={31 + index * 50} y={y + 48} size={13} mono tone={first + index === saved ? tone.lookup : c.muted}>{first + index}</Label>
    </g>)}
    <Arrow x1={262} y1={y + 16} x2={314} y2={y + 16} color={tone.source} />
    <Device kind="chip" x={334} y={y + 14} tone={tone.reading} scale={0.85} /><Label x={334} y={y + 48} size={13}>{worker}</Label>
    <Pointer x={31 + (saved - first) * 50} y={y + 54} />
  </g>;
  return <>
    {log(34, 'Partition 0: stations A and C', 48, ['A', 'C', 'A', 'A', 'C'], 50, 'worker 1')}
    <path d="M8 112H392" stroke={c.line} />
    {log(144, 'Partition 1: station B', 6, ['B', 'B', 'B', 'B', 'B'], 9, 'worker 2')}
    <Label x={200} y={232} size={13} tone={tone.lookup}>▲ saved: the next offset each worker will read</Label>
  </>;
}

function LateOldUpdate() {
  const side = (x, title, kept, result, colour, good) => <g>
    <Label x={x + 90} y={76} size={13} weight={700}>{title}</Label>
    <Cell x={x + 14} y={88} w={152} h={32} tone={kept ? tone.lookup : tone.rest} dash={kept ? undefined : '4 3'}>{kept ? 'A deleted at 121' : 'nothing about A'}</Cell>
    <Arrow x1={x + 90} y1={124} x2={x + 90} y2={146} color={colour} />
    <Cell x={x + 14} y={150} w={152} h={32} tone={colour} strong>{result}</Cell>
    {good ? <Tick x={x + 90} y={202} /> : <Cross x={x + 90} y={202} />}
  </g>;
  return <>
    <Cell x={96} y={8} w={208} h={32} tone={tone.source}>old update 105: A is in West</Cell>
    <Wire d="M150 42L98 60M250 42L302 60" tone={tone.source} />
    <path d="M200 60V212" stroke={c.line} />
    {side(8, 'The delete left a note', true, '105 < 121: ignore', tone.good, true)}
    {side(212, 'The row just vanished', false, 'A is back in West', tone.stop, false)}
  </>;
}

export default {
  'three-formats': [294, ThreeFormats],
  'de-columnar': [276, SkipLevels],
  'short-codes': [186, ShortCodes],
  'tiny-files': [224, TinyFiles],
  'two-directions': [290, TwoDirections],
  'de-schema': [220, MatchByName],
  'unit-drop': [212, UnitDrop],
  'de-cdc-logs': [194, SnapshotAndLog],
  'partition-order': [242, PartitionOrder],
  'late-old-update': [216, LateOldUpdate],
};
