import React from 'react';
import { Arrow, c, Cross, Device, Label, Region, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Cell, File, Gear, Heads, Lines, Pointer, Row, tone } from '../parts.jsx';

function EditAndScan() {
  const stations = [['A', 'North'], ['B', 'West'], ['C', 'East']];
  const readings = [['A', '12:00', '292'], ['A', '12:01', '294'], ['B', '12:00', '296'], ['B', '12:01', '295'], ['C', '12:00', '291']];
  return <>
    <Label x={84} y={18} weight={700}>Edit one station</Label>
    <Heads x={24} y={42} widths={[50, 70]} names={['station', 'site']} />
    {stations.map((row, index) => <Row key={row[0]} x={24} y={50 + index * 28} widths={[50, 70]} values={row} tone={index === 1 ? tone.lookup : tone.rest} strong={index === 1} />)}
    <Lines x={84} y={162} lines={['touches 1 row,', 'answers at once']} tone={tone.lookup} />
    <path d="M172 8V228" stroke={c.line} />
    <Label x={288} y={18} weight={700}>Average a whole year</Label>
    <Heads x={198} y={42} widths={[56, 60, 64]} names={['station', 'time', 'K']} />
    {readings.map((row, index) => <Row key={index} x={198} y={50 + index * 28} widths={[56, 60, 64]} values={row} tone={tone.rest} marks={{ 2: { tone: tone.reading, strong: true } }} />)}
    <Label x={346} y={204} size={16} weight={700} tone={tone.reading}>⋮</Label>
    <Label x={288} y={222} size={13} tone={tone.reading}>1 column of 631 million rows</Label>
  </>;
}

function Lifecycle() {
  return <>
    <Device kind="sensor" x={34} y={62} tone={tone.source} label="Station A" />
    <Arrow x1={56} y1={62} x2={84} y2={62} color={tone.source} />
    <File x={88} y={34} w={78} h={56} tone={tone.source} lines={['20.85 °C']} />
    <Label x={127} y={108} size={13}>raw copy</Label>
    <Arrow x1={168} y1={62} x2={190} y2={62} color={tone.source} />
    <Gear x={206} y={62} />
    <Arrow x1={222} y1={62} x2={242} y2={62} />
    <Cell x={246} y={46} w={58} h={32} strong>294 K</Cell>
    <Label x={275} y={108} size={13}>checked</Label>
    <Arrow x1={306} y1={62} x2={328} y2={62} color={tone.good} />
    <path d="M334 86V34M334 86H392" stroke={c.axis} fill="none" />
    <path d="M338 74L352 64L366 68L388 46" fill="none" stroke={tone.good} strokeWidth="2.6" />
    <Label x={362} y={108} size={13}>report</Label>
    <Wire d="M127 118V146H206V84" tone={tone.source} dash="5 4" />
    <Label x={166} y={164} size={13} tone={tone.source}>rebuild from here if a release goes wrong</Label>
    <Wire d="M362 118V198H72" tone={tone.good} dash="5 4" />
    <Arrow x1={76} y1={198} x2={52} y2={198} color={tone.good} />
    <Device kind="laptop" x={30} y={198} tone={tone.good} />
    <Label x={216} y={218} size={13} tone={tone.good}>a result can go back to an everyday app</Label>
  </>;
}

function TwoPromises() {
  const px = minutes => 112 + minutes * 2.2;
  const bar = (y, cut) => <>
    <rect x={px(0)} y={y} width={px(cut) - px(0)} height="30" fill={tone.rest} fillOpacity=".12" stroke={tone.rest} />
    <rect x={px(cut)} y={y} width={px(120) - px(cut)} height="30" fill={tone.good} fillOpacity=".22" stroke={tone.good} strokeWidth="1.8" />
  </>;
  return <>
    <Label x={104} y={59} anchor="end" size={13} weight={650}>Station app</Label>
    <Label x={104} y={129} anchor="end" size={13} weight={650}>Hourly copy</Label>
    {bar(40, 10)}{bar(110, 60)}
    <Label x={px(65)} y={60} size={13} halo="none">West</Label>
    <Label x={px(30)} y={130} size={13} halo="none">still North</Label><Label x={px(90)} y={130} size={13} halo="none">West</Label>
    <line x1={px(10)} x2={px(10)} y1="28" y2="152" stroke={tone.source} strokeWidth="2.4" />
    <Label x={px(10) + 4} y={22} anchor="start" size={13} tone={tone.source}>12:10 A moves to West</Label>
    <Arrow x1={px(10) + 2} y1={90} x2={px(60) - 2} y2={90} color={tone.limit} doubleEnded />
    <Label x={px(65)} y={95} anchor="start" size={13} tone={tone.limit}>50 min out of date</Label>
    {[0, 60, 120].map(minute => <Label key={minute} x={px(minute) - (minute === 120 ? 10 : 0)} y={172} size={13} mono tone={c.muted}>{12 + minute / 60}:00</Label>)}
  </>;
}

function Photo({ x, y, w = 78, h = 56, tone: colour = tone.source, strong = false }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="3" fill={c.plot} stroke={colour} strokeWidth={strong ? 2.8 : 1.6} />
    <path d={`M${x + 3} ${y + h - 4}L${x + w * 0.35} ${y + h * 0.4}L${x + w * 0.55} ${y + h * 0.7}L${x + w * 0.72} ${y + h * 0.5}L${x + w - 3} ${y + h - 4}Z`} fill={colour} fillOpacity=".25" stroke={colour} strokeWidth="1.2" />
    <circle cx={x + w * 0.78} cy={y + h * 0.25} r={h * 0.1} fill={colour} fillOpacity=".5" />
  </g>;
}

function ThreeShapes() {
  return <>
    <Label x={66} y={18} size={13} weight={700}>Table row</Label>
    <Heads x={10} y={42} widths={[52, 58]} names={['station', 'site']} />
    <Row x={10} y={50} widths={[52, 58]} values={['A', 'North']} marks={{ 0: { tone: tone.lookup, strong: true } }} />
    <Row x={10} y={78} widths={[52, 58]} values={['B', 'South']} tone={tone.rest} />
    <Lines x={66} y={132} lines={['every row has', 'the same columns']} tone={c.muted} />
    <path d="M132 8V160M278 8V160" stroke={c.line} />
    <Label x={205} y={18} size={13} weight={700}>Nested record</Label>
    <Cell x={144} y={32} w={122} tone={tone.lookup} strong>station: A</Cell>
    <Cell x={144} y={62} w={122}>value: 20.85</Cell>
    <Wire d="M152 88V104H166" tone={tone.rest} /><Cell x={166} y={92} w={100} dash="4 3">notes: [ … ]</Cell>
    <Lines x={205} y={136} lines={['some fields may', 'be absent']} tone={c.muted} />
    <Label x={338} y={18} size={13} weight={700}>Photo</Label>
    <Photo x={299} y={32} w={78} h={52} />
    <Cell x={290} y={92} w={96} tone={tone.lookup} strong>A · 4 Dec</Cell>
    <Lines x={338} y={136} lines={['a label makes', 'it findable']} tone={c.muted} />
    <Label x={200} y={184} size={13} tone={tone.lookup}>“A” ties the three together</Label>
  </>;
}

function Thermometer({ x, level, dash, tone: colour = tone.reading }) {
  return <g>
    <path d={`M${x - 8} 96V28a8 8 0 0 1 16 0V96a14 14 0 1 1 -16 0Z`} fill={c.plot} stroke={colour} strokeWidth="1.8" strokeDasharray={dash} />
    {level !== undefined && <path d={`M${x - 3.5} 104V${level}h7V104a8 8 0 1 1 -7 0Z`} fill={colour} fillOpacity=".7" />}
  </g>;
}

function MeaningOfEmpty() {
  const cases = [
    [50, '0', ['measured:', 'exactly 0 °C'], { level: 74 }],
    [150, 'null', ['sent, but with', 'no value'], { tone: tone.limit }],
    [250, 'no field', ['this sender', 'left it out'], { tone: tone.rest, dash: '4 3' }],
    [350, '20.85', ['no unit, so', 'not usable'], { level: 46, tone: tone.stop }],
  ];
  return <>
    {cases.map(([x, value, meaning, glyph]) => <g key={value}>
      <Thermometer x={x} {...glyph} />
      <Label x={x} y={152} size={14} mono weight={700}>{value}</Label>
      <Lines x={x} y={176} lines={meaning} tone={c.muted} />
    </g>)}
    <path d="M36 74H64" stroke={c.axis} strokeWidth="1.4" /><Label x={70} y={79} anchor="start" size={13} tone={c.muted}>0</Label>
    <Label x={374} y={64} size={20} weight={700} tone={tone.stop}>?</Label>
  </>;
}

function PhotoIndex() {
  const rows = [['A', '3 Dec', 'p-17'], ['A', '4 Dec', 'p-21'], ['B', '4 Dec', 'p-22']];
  const widths = [52, 58, 56];
  return <>
    <Label x={100} y={18} size={13} weight={700} tone={tone.lookup}>Index: small and searchable</Label>
    <Heads x={16} y={44} widths={widths} names={['station', 'date', 'photo']} />
    {rows.map((row, index) => <g key={row[2]}>
      <Row x={16} y={54 + index * 58} widths={widths} values={row} h={30} tone={index === 1 ? tone.lookup : tone.rest} strong={index === 1} />
      <Arrow x1={186} y1={69 + index * 58} x2={284} y2={69 + index * 58} color={index === 1 ? tone.lookup : tone.rest} width={index === 1 ? 2.6 : 1.5} />
      <Photo x={290} y={46 + index * 58} w={76} h={46} tone={index === 1 ? tone.source : tone.rest} strong={index === 1} />
    </g>)}
    <Label x={328} y={18} size={13} weight={700}>Photos: large</Label>
    <Label x={99} y={236} size={13}>find: station A on 4 Dec</Label>
    <Label x={328} y={236} size={13} tone={c.muted}>only one is opened</Label>
  </>;
}

function CompleteBatch() {
  const tray = (x, title, arrived, colour, verdict) => <g>
    <Label x={x + 88} y={18} size={13} weight={700}>{title}</Label>
    <Heads x={x} y={42} widths={[86, 90]} names={['expected', 'arrived']} />
    {['north', 'west', 'south'].map((name, index) => <g key={name}>
      <Cell x={x + 4} y={52 + index * 42} w={74} h={32} tone={tone.lookup}>{name}</Cell>
      <File x={x + 96} y={50 + index * 42} w={62} h={36} tone={index < arrived ? tone.source : tone.rest} dash={index < arrived ? undefined : '4 3'} lines={index < arrived ? [name] : ['?']} />
      {index < arrived ? <Tick x={x + 170} y={68 + index * 42} /> : <Cross x={x + 170} y={68 + index * 42} />}
    </g>)}
    <Label x={x + 88} y={198} size={13} weight={650} tone={colour}>{verdict}</Label>
  </g>;
  return <>{tray(8, 'Hour from 12:00', 3, tone.good, 'complete: process it')}<path d="M200 8V204" stroke={c.line} />{tray(212, 'Hour from 13:00', 2, tone.stop, 'incomplete: wait')}</>;
}

function StreamPosition() {
  const cells = Array.from({ length: 11 }, (_, index) => 40 + index);
  const x = index => 12 + index * 33;
  return <>
    {cells.map((offset, index) => <Cell key={offset} x={x(index)} y={62} w={31} h={34} mono tone={index < 2 ? tone.rest : tone.source} dash={index < 2 ? '3 3' : undefined} strong={index > 7}>{offset}</Cell>)}
    <Arrow x1={376} y1={79} x2={394} y2={79} color={tone.source} />
    <Label x={43} y={50} size={13} tone={c.muted}>deleted</Label>
    <Label x={326} y={28} size={13} tone={tone.source}>newest arrivals</Label>
    <Wire d="M78 54V46H174V54M177 54V46H273V54" tone={tone.reading} />
    <Label x={176} y={36} size={13} tone={tone.reading}>small groups of three</Label>
    <Pointer x={x(8) + 15} y={102} />
    <Label x={x(8) + 15} y={132} size={13} tone={tone.lookup}>next to read: 48</Label>
    <Wire d="M78 104V112H273V104" tone={tone.limit} />
    <Label x={160} y={132} size={13} tone={tone.limit}>can be read again</Label>
  </>;
}

function WhereToTransform() {
  const lane = (y, name) => <Label x={8} y={y} anchor="start" weight={700}>{name}</Label>;
  return <>
    {lane(20, 'ETL: change it, then load it')}
    <File x={10} y={36} w={76} h={50} tone={tone.source} lines={['20.85 °C']} />
    <Arrow x1={90} y1={61} x2={112} y2={61} color={tone.source} /><Gear x={130} y={61} />
    <Region x={196} y={32} w={196} h={60} tone={tone.lookup} label="target store" />
    <Cell x={300} y={48} w={78} h={30} strong>294 K</Cell><Arrow x1={148} y1={61} x2={296} y2={61} />
    <path d="M8 110H392" stroke={c.line} />
    {lane(134, 'ELT: load it, then change it')}
    <File x={10} y={150} w={76} h={50} tone={tone.source} lines={['20.85 °C']} />
    <Arrow x1={90} y1={175} x2={206} y2={175} color={tone.source} />
    <Region x={196} y={146} w={196} h={60} tone={tone.lookup} label="target store" />
    <Cell x={208} y={161} w={68} h={30} tone={tone.source}>20.85 °C</Cell>
    <Arrow x1={278} y1={175} x2={288} y2={175} color={tone.source} head={6} /><Gear x={302} y={175} r={11} /><Arrow x1={316} y1={175} x2={328} y2={175} head={6} />
    <Cell x={330} y={161} w={54} h={30} strong>294 K</Cell>
  </>;
}

function DeliveriesAndReadings() {
  const deliveries = [['1', 'A/1'], ['2', 'A/2'], ['3', 'B/1'], ['4', 'A/2']];
  const y = index => 56 + index * 42;
  return <>
    <Label x={92} y={20} weight={700}>Deliveries</Label><Label x={312} y={20} weight={700}>Readings</Label>
    <Lines x={92} y={40} lines={['what reached us']} tone={c.muted} /><Lines x={312} y={40} lines={['what was measured']} tone={c.muted} />
    {deliveries.map(([number, key], index) => <g key={number}>
      <Label x={34} y={y(index) + 21} size={13} mono tone={c.muted}>{number}</Label>
      <Cell x={48} y={y(index)} w={88} h={32} tone={tone.source} dash={index === 3 ? '5 3' : undefined}>{key}</Cell>
    </g>)}
    {['A/1', 'A/2', 'B/1'].map((key, index) => <Cell key={key} x={268} y={y(index)} w={88} h={32} strong>{key}</Cell>)}
    {[0, 1, 2].map(index => <Arrow key={index} x1={140} y1={y(index) + 16} x2={264} y2={y(index) + 16} />)}
    <Arrow x1={140} y1={y(3) + 14} x2={264} y2={y(1) + 26} color={tone.limit} dashed="5 4" />
    <Label x={250} y={y(3) + 22} size={13} tone={tone.limit}>same reading, sent again</Label>
  </>;
}

function IngestStamp() {
  const stop = (x, y, colour, time, below) => <g>
    <circle cx={x} cy={y} r="7" fill={colour} stroke={c.plot} strokeWidth="2" />
    <Label x={x} y={y - 14} size={13} mono>{time}</Label>
    <Label x={x} y={y + 24} size={13} tone={colour}>{below}</Label>
  </g>;
  const lane = (y, name, received, checked) => <g>
    <Label x={8} y={y - 34} anchor="start" size={13} weight={700}>{name}</Label>
    <line x1="56" x2="384" y1={y} y2={y} stroke={c.axis} strokeWidth="1.6" />
    {stop(56, y, tone.source, '12:00:05', 'measured')}{stop(216, y, tone.lookup, received, 'received')}{stop(348, y, tone.reading, checked, 'checked')}
  </g>;
  return <>
    {lane(58, 'Delivery 1', '12:00:07', '12:00:08')}
    <path d="M8 100H392" stroke={c.line} />
    {lane(156, 'Delivery 2, the same reading', '12:03:10', '12:03:11')}
    <Label x={200} y={206} size={13} tone={c.muted}>distances are not to scale</Label>
  </>;
}

function FlattenedNotes() {
  const flat = [['A/1', '292', 'fan on'], ['A/1', '292', 'door open'], ['B/1', '296', 'none']];
  const flatWidths = [36, 40, 88];
  return <>
    <Label x={200} y={18} size={13} weight={700}>Two readings, and A/1 carries two notes</Label>
    <Cell x={36} y={30} w={194} h={30} tone={tone.source}>A/1 · 292 K · [2 notes]</Cell><Cell x={240} y={30} w={124} h={30} tone={tone.source}>B/1 · 296 K · [ ]</Cell>
    <Arrow x1={92} y1={64} x2={92} y2={84} color={tone.stop} /><Arrow x1={304} y1={64} x2={304} y2={84} color={tone.good} />
    <path d="M200 74V272" stroke={c.line} />
    <Label x={92} y={104} size={13} weight={700}>One row per note</Label>
    <Heads x={10} y={126} widths={flatWidths} names={['key', 'K', 'note']} />
    {flat.map((row, index) => <Row key={index} x={10} y={134 + index * 28} widths={flatWidths} values={row} tone={index === 1 ? tone.stop : tone.reading} strong={index === 1} />)}
    <Lines x={92} y={242} lines={['A/1 counts twice:', 'mean 293.3 K']} tone={tone.stop} />
    <Label x={304} y={104} size={13} weight={700}>Two linked tables</Label>
    <Heads x={216} y={126} widths={[36, 40]} names={['key', 'K']} />
    <Row x={216} y={134} widths={[36, 40]} values={['A/1', '292']} /><Row x={216} y={162} widths={[36, 40]} values={['B/1', '296']} />
    <Label x={352} y={126} size={13} weight={500} tone={c.muted}>notes</Label>
    <Cell x={312} y={134} w={80} tone={tone.lookup}>fan on</Cell><Cell x={312} y={162} w={80} tone={tone.lookup}>door open</Cell>
    <Arrow x1={310} y1={147} x2={295} y2={147} color={tone.lookup} head={6} /><Arrow x1={310} y1={175} x2={295} y2={151} color={tone.lookup} head={6} />
    <Label x={304} y={208} size={13} tone={tone.lookup}>each note points to A/1</Label>
    <Lines x={304} y={242} lines={['each reading counts once:', 'mean 294 K']} tone={tone.good} />
  </>;
}

function TiedTimestamps() {
  const edits = [['12:00:03', '7'], ['12:00:05', '8'], ['12:00:05', '9'], ['12:00:09', '10']];
  const y = index => 52 + index * 34 + (index > 1 ? 26 : 0);
  const next = (x, skipped) => edits.slice(2).map(([, id], index) => index === 0 && skipped
    ? <g key={id}><Cell x={x} y={y(2)} w={80} h={28} tone={tone.stop} dash="4 3">skipped</Cell><Cross x={x + 92} y={y(2) + 14} size={5} /></g>
    : <g key={id}><Cell x={x} y={y(index + 2)} w={80} h={28} tone={tone.good}>edit {id}</Cell><Tick x={x + 92} y={y(index + 2) + 14} size={5} /></g>);
  return <>
    <Label x={74} y={18} size={13} weight={700}>Edits in the source</Label>
    <Heads x={12} y={42} widths={[80, 44]} names={['updated at', 'id']} />
    {edits.map(([time, id], index) => <Row key={id} x={12} y={y(index)} widths={[80, 44]} h={28} values={[time, id]} tone={tone.source} marks={index === 1 || index === 2 ? { 0: { strong: true } } : {}} />)}
    <line x1="8" x2="392" y1="132" y2="132" stroke={tone.limit} strokeWidth="2.4" strokeDasharray="6 4" />
    <Label x={272} y={70} size={13} weight={700}>first page ends after edit 8</Label>
    <Label x={272} y={100} size={13} tone={c.muted}>next page: everything after</Label>
    {next(166, true)}{next(288, false)}
    <Label x={206} y={122} size={13} mono>12:00:05</Label><Label x={328} y={122} size={13} mono>12:00:05, 8</Label>
    <Label x={206} y={234} size={13} tone={tone.stop}>loses edit 9</Label><Label x={328} y={234} size={13} tone={tone.good}>finds both</Label>
  </>;
}

export default {
  'flattened-notes': [282, FlattenedNotes],
  'tied-timestamps': [246, TiedTimestamps],
  'edit-and-scan': [238, EditAndScan],
  'de-workloads': [232, Lifecycle],
  'two-promises': [184, TwoPromises],
  'de-records': [198, ThreeShapes],
  'meaning-of-empty': [204, MeaningOfEmpty],
  'photo-index': [248, PhotoIndex],
  'complete-batch': [210, CompleteBatch],
  'stream-position': [146, StreamPosition],
  'de-ingestion': [216, WhereToTransform],
  'deliveries-and-readings': [226, DeliveriesAndReadings],
  'ingest-stamp': [218, IngestStamp],
};
