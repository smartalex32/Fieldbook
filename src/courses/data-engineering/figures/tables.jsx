import React from 'react';
import { Arrow, c, Cross, Label, Region, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Cell, File, Gear, Heads, Lines, Pointer, Row, tone } from '../parts.jsx';

function LakeWarehouseMart() {
  return <>
    <Region x={6} y={14} w={118} h={212} tone={tone.source} label="lake: files" />
    <File x={14} y={32} w={48} h={42} tone={tone.source} lines={['raw']} /><File x={68} y={32} w={48} h={42} tone={tone.source} lines={['photo']} />
    <File x={20} y={92} w={90} h={42} lines={['readings']} /><File x={20} y={148} w={90} h={42} tone={tone.lookup} lines={['stations']} />
    <Label x={65} y={214} size={13} tone={c.muted}>table files</Label>
    <Region x={164} y={14} w={104} h={212} tone={tone.reading} label="warehouse" />
    <Arrow x1={114} y1={113} x2={196} y2={80} /><Arrow x1={114} y1={169} x2={198} y2={92} color={tone.lookup} />
    <Gear x={216} y={76} r={17} /><Label x={216} y={46} size={13}>queries</Label>
    <Cell x={174} y={166} w={84} h={34} strong>daily table</Cell><Label x={216} y={216} size={13} tone={c.muted}>its own</Label>
    <Arrow x1={216} y1={162} x2={216} y2={100} />
    <Arrow x1={238} y1={76} x2={298} y2={76} color={tone.good} />
    <Region x={302} y={14} w={92} h={96} tone={tone.good} label="mart: view" /><Lines x={348} y={58} lines={['saved query,', 'stores', 'nothing']} />
    <Arrow x1={260} y1={183} x2={298} y2={183} color={tone.good} dashed="5 4" />
    <Region x={302} y={130} w={92} h={96} tone={tone.good} label="mart: copy" dash="none" /><Cell x={312} y={150} w={72} tone={tone.good}>coverage</Cell><Cell x={312} y={178} w={72} tone={tone.good}>today</Cell>
    <Label x={348} y={218} size={13} tone={c.muted}>own rows</Label>
    <Arrow x1={40} y1={246} x2={68} y2={246} color={c.muted} /><Label x={76} y={251} anchor="start" size={13}>read when asked</Label>
    <Arrow x1={220} y1={246} x2={248} y2={246} color={c.muted} dashed="5 4" /><Label x={256} y={251} anchor="start" size={13}>copied now and then</Label>
  </>;
}

function TwoVersions() {
  return <>
    <Cell x={56} y={20} w={112} h={34} tone={tone.lookup}>version 41</Cell>
    <Cell x={232} y={20} w={112} h={34} tone={tone.lookup} strong>version 42</Cell>
    <Label x={392} y={42} anchor="end" size={13} tone={tone.good} weight={700}>now</Label>
    <File x={16} y={118} w={104} h={56} tone={tone.rest} lines={['4 December', 'first copy']} />
    <File x={148} y={118} w={104} h={56} lines={['3 December', 'unchanged']} />
    <File x={280} y={118} w={104} h={56} tone={tone.good} strong lines={['4 December', 'corrected']} />
    <Arrow x1={96} y1={56} x2={70} y2={114} color={tone.rest} /><Arrow x1={126} y1={56} x2={184} y2={114} color={tone.rest} />
    <Arrow x1={274} y1={56} x2={216} y2={114} color={tone.lookup} width={2.6} /><Arrow x1={304} y1={56} x2={330} y2={114} color={tone.lookup} width={2.6} />
    <Label x={200} y={200} size={13} tone={c.muted}>each version is a list of files</Label>
  </>;
}

function CopyAges() {
  const table = (x, name, until, colour, dash) => <g>
    <Label x={x + 60} y={20} size={13} weight={700}>{name}</Label>
    <rect x={x} y="32" width="120" height="78" rx="4" fill={c.plot} stroke={colour} strokeWidth="1.8" />
    {[0, 1, 2].map(row => <rect key={row} x={x + 8} y={40 + row * 22} width="104" height="18" fill={colour} fillOpacity={row === 2 && dash ? 0 : 0.2} stroke={colour} strokeDasharray={row === 2 ? dash : undefined} />)}
    {['11:00', '12:00', '13:00'].map((hour, row) => <Label key={hour} x={x + 60} y={54 + row * 22} size={13} mono halo="none">{row === 2 && dash ? '' : hour}</Label>)}
    <Label x={x + 60} y={130} size={13} tone={colour}>{until}</Label>
  </g>;
  return <>
    {table(24, 'Main table', 'complete to 13:00', tone.reading)}
    <Arrow x1={150} y1={70} x2={246} y2={70} dashed="5 4" /><Label x={198} y={60} size={13}>copy</Label>
    {table(252, 'Mart copy', 'complete to 12:00', tone.limit, '4 3')}
    <path d="M8 146H392" stroke={c.line} />
    <Label x={200} y={170} size={13}>“Delete A’s old readings” has to reach both</Label>
    <Arrow x1={130} y1={196} x2={84} y2={196} color={tone.stop} doubleEnded={false} /><Arrow x1={270} y1={196} x2={312} y2={196} color={tone.stop} />
    <Label x={200} y={201} size={13} tone={tone.stop}>two places to clean</Label>
  </>;
}

function Grain() {
  const left = [54, 34, 60];
  const right = [54, 44, 58];
  return <>
    <Label x={82} y={18} size={13} weight={700}>One row: one reading</Label>
    <Heads x={8} y={44} widths={left} names={['station', 'no.', 'K']} />
    {[['A', '1', '292'], ['A', '2', '294'], ['B', '1', '296']].map((row, index) => <Row key={index} x={8} y={54 + index * 34} widths={left} values={row} marks={{ 0: { strong: true }, 1: { strong: true } }} />)}
    <Label x={312} y={18} size={13} weight={700}>One row: a station’s day</Label>
    <Heads x={234} y={44} widths={right} names={['station', 'count', 'mean K']} />
    <Row x={234} y={71} widths={right} values={['A', '2', '293']} tone={tone.good} marks={{ 0: { strong: true, tone: tone.good } }} />
    <Row x={234} y={122} widths={right} values={['B', '1', '296']} tone={tone.good} marks={{ 0: { strong: true, tone: tone.good } }} />
    <Wire d="M160 58H168V110H160" tone={tone.rest} /><Arrow x1={170} y1={84} x2={230} y2={84} color={tone.good} /><Arrow x1={160} y1={135} x2={230} y2={135} color={tone.good} />
    <Label x={82} y={180} size={13} tone={c.muted}>key: station and number</Label><Label x={312} y={180} size={13} tone={c.muted}>key: station and date</Label>
  </>;
}

function JoinFanOut() {
  const facts = [['A/1', '292'], ['A/2', '294'], ['B/1', '296']];
  const lookup = [['A', 'North'], ['A', 'West'], ['B', 'South']];
  const pairs = [[0, 0], [0, 1], [1, 0], [1, 1], [2, 2]];
  const y = index => 60 + index * 48;
  return <>
    <Label x={52} y={20} size={13} weight={700}>3 readings</Label><Label x={196} y={20} size={13} weight={700} tone={tone.lookup}>Station list</Label><Label x={340} y={20} size={13} weight={700}>5 rows out</Label>
    {pairs.map(([fact, match]) => <line key={fact + '-' + match} x1="98" x2="146" y1={y(fact) + 14} y2={y(match) + 14} stroke={fact === 2 ? tone.reading : tone.stop} strokeWidth="2" />)}
    {facts.map((row, index) => <Row key={row[0]} x={8} y={y(index)} widths={[44, 44]} h={28} values={row} />)}
    {lookup.map((row, index) => <Row key={index} x={148} y={y(index)} widths={[28, 66]} h={28} values={row} tone={tone.lookup} strong={index < 2} />)}
    <Arrow x1={250} y1={122} x2={280} y2={122} />
    {pairs.map(([fact, match], index) => <Row key={index} x={286} y={36 + index * 34} widths={[44, 62]} values={[facts[fact][0], lookup[match][1]]} tone={fact === 2 ? tone.reading : tone.stop} />)}
    <Label x={196} y={226} size={13} tone={tone.stop}>A is listed twice, so each A reading comes out twice</Label>
  </>;
}

function StarAndSnowflake() {
  const link = (x1, y1, x2, y2) => <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={tone.lookup} strokeWidth="2" />;
  return <>
    <Label x={98} y={20} weight={700}>Star</Label>
    {link(98, 116, 98, 62)}{link(98, 116, 40, 176)}{link(98, 116, 156, 176)}
    <Cell x={58} y={100} w={80} h={32} strong>readings</Cell>
    <rect x="44" y="34" width="108" height="42" rx="3" fill={c.plot} /><Cell x={44} y={34} w={108} h={42} tone={tone.lookup} /><Lines x={98} y={52} lines={['station', 'site, region']} halo="none" />
    <Cell x={10} y={164} w={64} h={30} tone={tone.lookup}>date</Cell><Cell x={118} y={164} w={76} h={30} tone={tone.lookup}>instrument</Cell>
    <path d="M206 8V212" stroke={c.line} />
    <Label x={302} y={20} weight={700}>Snowflake</Label>
    {link(288, 116, 288, 62)}{link(288, 48, 367, 74)}{link(367, 74, 367, 122)}{link(288, 116, 250, 176)}{link(288, 116, 354, 176)}
    <Cell x={250} y={100} w={76} h={32} strong>readings</Cell>
    <Cell x={253} y={34} w={70} h={30} tone={tone.lookup}>station</Cell><Cell x={342} y={62} w={50} h={30} tone={tone.lookup}>site</Cell><Cell x={342} y={114} w={50} h={30} tone={tone.lookup}>region</Cell>
    <Cell x={220} y={164} w={56} h={30} tone={tone.lookup}>date</Cell><Cell x={316} y={164} w={76} h={30} tone={tone.lookup}>instrument</Cell>
    <Label x={98} y={216} size={13} tone={c.muted}>one step to any detail</Label><Label x={306} y={216} size={13} tone={c.muted}>less repetition, more steps</Label>
  </>;
}

function TwoMeans() {
  const px = kelvins => 60 + (kelvins - 291) * 52;
  const line = (y, points, mean, name) => <g>
    <line x1={px(291)} x2={px(297)} y1={y} y2={y} stroke={c.axis} strokeWidth="2" />
    {points.map(([value, label]) => <g key={label}><circle cx={px(value)} cy={y - 10} r="9" fill={tone.reading} fillOpacity=".4" stroke={tone.reading} strokeWidth="1.8" /><Label x={px(value)} y={y - 26} size={13}>{label}</Label></g>)}
    <Pointer x={px(mean)} y={y + 3} tone={tone.good} />
    <Label x={px(mean)} y={y + 32} size={13} weight={700} tone={tone.good}>{name}</Label>
  </g>;
  return <>
    <Label x={8} y={18} anchor="start" size={13} weight={700}>Every reading counts once</Label>
    {line(74, [[292, 'A/1'], [294, 'A/2'], [296, 'B/1']], 294, '294 K')}
    <path d="M8 122H392" stroke={c.line} />
    <Label x={8} y={144} anchor="start" size={13} weight={700}>Every station counts once</Label>
    {line(200, [[293, 'A mean'], [296, 'B mean']], 294.5, '294.5 K')}
    {[292, 293, 294, 295, 296].map(value => <Label key={value} x={px(value)} y={256} size={13} mono tone={c.muted}>{value}</Label>)}
    <Label x={200} y={274} size={13} tone={c.muted}>temperature in K</Label>
  </>;
}

function StagedReading() {
  const px = kelvins => 200 + (kelvins - 294) * 60;
  return <>
    <Label x={8} y={39} anchor="start" size={13} tone={tone.source}>°C</Label><Label x={8} y={87} anchor="start" size={13} tone={tone.reading}>K</Label>
    <line x1="40" x2="376" y1="56" y2="56" stroke={c.axis} strokeWidth="2" />
    {[292, 293, 294, 295, 296].map(kelvins => <g key={kelvins}>
      <line x1={px(kelvins)} x2={px(kelvins)} y1="49" y2="63" stroke={c.axis} strokeWidth="1.6" />
      <Label x={px(kelvins)} y={39} size={13} mono tone={kelvins === 294 ? tone.source : c.muted}>{(kelvins - 273.15).toFixed(2)}</Label>
      <Label x={px(kelvins)} y={87} size={13} mono tone={kelvins === 294 ? tone.reading : c.muted}>{kelvins}</Label>
    </g>)}
    <circle cx={px(294)} cy="56" r="7" fill={tone.reading} stroke={c.plot} strokeWidth="2" />
    <Arrow x1={200} y1={96} x2={200} y2={118} />
    <Heads x={12} y={136} widths={[70, 86, 110, 110]} names={['key', 'value', 'as sent', 'rule used']} />
    <Row x={12} y={144} widths={[70, 86, 110, 110]} h={32} values={['A/2', '294 K', '20.85 °C', 'units v1']} marks={{ 1: { strong: true }, 2: { tone: tone.source }, 3: { tone: tone.lookup } }} />
    <Label x={200} y={200} size={13} tone={c.muted}>the original stays beside the converted value</Label>
  </>;
}

function SameKeyCases() {
  const cases = [
    ['A/2 · 294 K', tone.good, 'same key, same value:', 'a repeat, counted once', 'tick'],
    ['A/2 · 301 K', tone.stop, 'same key, other value:', 'hold it and investigate', 'cross'],
    ['A/“2” · 294 K', tone.stop, 'number sent as text:', 'no key can be formed', 'cross'],
  ];
  return <>
    <Label x={74} y={22} size={13} weight={700}>Already kept</Label>
    <Cell x={18} y={34} w={112} h={34} strong>A/2 · 294 K</Cell>
    <path d="M8 84H392" stroke={c.line} />
    <Label x={74} y={106} size={13} weight={700}>Arrives next</Label>
    {cases.map(([value, colour, first, second, mark], index) => {
      const y = 118 + index * 50;
      return <g key={value}>
        <Cell x={18} y={y} w={112} h={34} tone={tone.source}>{value}</Cell>
        <Arrow x1={134} y1={y + 17} x2={168} y2={y + 17} color={colour} />
        {mark === 'tick' ? <Tick x={184} y={y + 17} /> : <Cross x={184} y={y + 17} />}
        <Lines x={204} y={y + 13} anchor="start" lines={[first, second]} />
      </g>;
    })}
  </>;
}

function CountTheRows() {
  const column = (x, title, count, rows) => <g>
    <Label x={x + 50} y={20} size={13} weight={700}>{title}</Label>
    <Label x={x + 50} y={232} size={18} weight={700}>{count}</Label>
    {rows.map(([name, colour, y]) => <Cell key={name} x={x} y={y} w={100} h={28} tone={colour}>{name}</Cell>)}
  </g>;
  const line = (x1, y1, x2, y2, colour) => <Arrow x1={x1} y1={y1 + 14} x2={x2} y2={y2 + 14} color={colour} width={1.8} head={6.5} />;
  return <>
    {column(6, 'Arrived', 4, [['A/1', tone.source, 53], ['A/2', tone.source, 104], ['A/2 again', tone.limit, 138], ['B/1', tone.source, 172]])}
    {line(108, 53, 148, 53, tone.reading)}{line(108, 104, 148, 121, tone.reading)}{line(108, 172, 148, 172, tone.reading)}
    <Cross x={120} y={152} />
    {column(150, 'Staged', 3, [['A/1', tone.reading, 53], ['A/2', tone.reading, 121], ['B/1', tone.reading, 172]])}
    {line(252, 53, 292, 36, tone.reading)}{line(252, 53, 292, 70, tone.stop)}{line(252, 121, 292, 104, tone.reading)}{line(252, 121, 292, 138, tone.stop)}{line(252, 172, 292, 172, tone.reading)}
    {column(294, 'Joined', 5, [['A/1 North', tone.reading, 36], ['A/1 West', tone.stop, 70], ['A/2 North', tone.reading, 104], ['A/2 West', tone.stop, 138], ['B/1 South', tone.reading, 172]])}
    <Arrow x1={74} y1={226} x2={182} y2={226} color={tone.good} /><Label x={128} y={218} size={13} tone={tone.good}>right</Label>
    <Arrow x1={218} y1={226} x2={326} y2={226} color={tone.stop} /><Label x={272} y={218} size={13} tone={tone.stop}>wrong</Label>
  </>;
}

function MatchCounts() {
  const rows = [
    ['C/1', [], ['C/1 · no site'], tone.limit, 'none: row kept, gap visible'],
    ['B/1', ['B South'], ['B/1 · South'], tone.good, 'one: this is what we want'],
    ['A/1', ['A North', 'A West'], ['A/1 · North', 'A/1 · West'], tone.stop, 'two: the reading is doubled'],
  ];
  return <>
    <Label x={40} y={18} size={13} weight={700}>Reading</Label><Label x={164} y={18} size={13} weight={700} tone={tone.lookup}>Matches</Label><Label x={326} y={18} size={13} weight={700}>Result</Label>
    {rows.map(([key, matches, results, colour, words], index) => {
      const y = 34 + index * 72;
      const offset = count => count === 2 ? [0, 28] : [14];
      return <g key={key}>
        <Cell x={10} y={y + 14} w={60}>{key}</Cell>
        {matches.length === 0 && <Cell x={122} y={y + 14} w={84} tone={tone.lookup} dash="4 3">?</Cell>}
        {matches.map((name, row) => <Cell key={name} x={122} y={y + offset(matches.length)[row]} w={84} tone={tone.lookup}>{name}</Cell>)}
        {offset(Math.max(1, matches.length)).map(shift => <g key={shift}><Wire d={`M72 ${y + 27}L120 ${y + shift + 13}`} tone={matches.length ? tone.lookup : tone.rest} dash={matches.length ? undefined : '4 3'} /><Arrow x1={210} y1={y + shift + 13} x2={270} y2={y + shift + 13} color={colour} /></g>)}
        {results.map((name, row) => <Cell key={name} x={274} y={y + offset(results.length)[row]} w={112} tone={colour}>{name}</Cell>)}
        <Label x={200} y={y + (index === 2 ? 70 : 57)} size={13} tone={colour}>{words}</Label>
      </g>;
    })}
  </>;
}

export default {
  'lake-warehouse-mart': [262, LakeWarehouseMart],
  'de-platform-storage': [210, TwoVersions],
  'copy-ages': [212, CopyAges],
  grain: [190, Grain],
  'join-fan-out': [236, JoinFanOut],
  'de-dimensional': [226, StarAndSnowflake],
  'two-means': [284, TwoMeans],
  'staged-reading': [210, StagedReading],
  'same-key-cases': [264, SameKeyCases],
  'de-transforms': [242, CountTheRows],
  'match-counts': [260, MatchCounts],
};
