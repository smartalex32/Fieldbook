import React from 'react';
import { Arrow, c, Cross, Device, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Cell, Head, Lamp, Page, Row, Text, tone } from '../parts.jsx';

function AllOrNothing() {
  const table = (x, title, values, colour, note) => <g><Head x={x} y={18}>{title}</Head>
    <Row x={x} y={28} widths={[62, 44]} values={['station A', values[0]]} marks={{ 1: { tone: values[0] === 'off' ? tone.change : tone.row, strong: values[0] === 'off' } }} />
    <Row x={x} y={58} widths={[62, 44]} values={['note', values[1]]} marks={{ 1: { tone: values[1] === '1' ? tone.change : tone.row, strong: values[1] === '1' } }} />
    <Text x={x} y={106} anchor="start" tone={colour}>{note}</Text></g>;
  return <>{table(8, 'Before', ['on', '0'], c.muted, 'consistent')}{table(144, 'Half done', ['off', '0'], tone.stop, 'nobody may see it')}<Cross x={264} y={57} size={8} />
    {table(284, 'After commit', ['off', '1'], tone.good, 'both together')}</>;
}

function Track({ x, name, events, y = 40, gap = 34 }) {
  return <g><Head x={x} y={18} anchor="middle">{name}</Head><line x1={x} x2={x} y1="24" y2={y + 5 * gap - 20} stroke={c.axis} strokeWidth="1.6" />
    {events.map(([slot, text, colour, dash]) => <Cell key={slot} x={x - 60} y={y - 14 + slot * gap} w={120} h={27} tone={colour} dash={dash}>{text}</Cell>)}</g>;
}

function LostUpdate() {
  return <>
    <Track x={78} name="Session 1" events={[[0, 'reads 5', tone.key], [2, 'writes 5 + 1 = 6', tone.change]]} />
    <Track x={208} name="Session 2" events={[[1, 'reads 5', tone.key], [3, 'writes 5 + 1 = 6', tone.stop]]} />
    <Head x={334} y={18} anchor="middle">Counter</Head>
    {[5, 5, 6, 6].map((value, index) => <Cell key={index} x={312} y={26 + index * 34} w={44} h={27} tone={index === 3 ? tone.stop : tone.row} strong={index > 1}>{value}</Cell>)}
    <Text x={392} y={180} anchor="end" tone={tone.stop}>two additions, yet 6 and not 7</Text>
  </>;
}

function WriteSkew() {
  return <>
    <Track x={78} name="Operator 1" events={[[0, 'counts: 2 on', tone.key], [2, 'switches A off', tone.change], [3, 'commit', tone.good]]} />
    <Track x={208} name="Operator 2" events={[[1, 'counts: 2 on', tone.key], [2, 'switches B off', tone.change], [4, 'commit', tone.good]]} />
    <Head x={334} y={18} anchor="middle">Committed</Head>
    {[[1, true, true], [3, false, true], [4, false, false]].map(([slot, a, b]) => <g key={slot}><Lamp x={312} y={40 + slot * 34 - (slot === 3 ? 3 : 0)} on={a} /><Lamp x={350} y={40 + slot * 34 - (slot === 3 ? 3 : 0)} on={b} /></g>)}
    <Text x={312} y={54} tone={c.muted}>A</Text><Text x={350} y={54} tone={c.muted}>B</Text>
    <Text x={392} y={214} anchor="end" tone={tone.stop}>nobody wrote the same row, and nobody reports</Text>
  </>;
}

function TwoReads() {
  const y = 62;
  const line = (top, name, second, colour) => <g><Text x={8} y={top + 5} anchor="start" weight={700}>{name}</Text><line x1="138" x2="388" y1={top} y2={top} stroke={c.axis} strokeWidth="2" />
    <Cell x={146} y={top - 15} w={62} h={30} tone={tone.key}>reads 14</Cell><Cell x={318} y={top - 15} w={62} h={30} tone={colour} strong>reads {second}</Cell></g>;
  return <>
    <line x1="262" x2="262" y1="28" y2="176" stroke={tone.change} strokeWidth="2.2" strokeDasharray="5 4" /><Text x={262} y={20} tone={tone.change}>another session commits 15</Text>
    {line(y, 'Read Committed', 15, tone.limit)}<Text x={138} y={98} anchor="start" tone={c.muted}>two snapshots</Text>
    {line(134, 'Repeatable Read', 14, tone.good)}<Text x={138} y={170} anchor="start" tone={c.muted}>one snapshot</Text>
  </>;
}

function Anomalies() {
  const x = [150, 226, 302, 362];
  const lane = (row, name, first, writer, second, colour, undone) => { const y = 34 + row * 58; return <g key={name}><Text x={8} y={y + 5} anchor="start" weight={700}>{name}</Text><line x1="112" x2="392" y1={y} y2={y} stroke={c.axis} strokeWidth="1.6" />
    {first && <Cell x={x[0] - 34} y={y - 14} w={68} h={28} tone={tone.key}>{first}</Cell>}<Cell x={x[1] - 36} y={y - 14} w={72} h={28} tone={tone.change} dash={undone ? '4 3' : undefined}>{writer}</Cell><Cell x={x[2] - 34} y={y - 14} w={68} h={28} tone={colour} strong>{second}</Cell>{undone && <Cell x={x[3] - 22} y={y - 14} w={52} h={28} tone={tone.change} dash="4 3">undo</Cell>}</g>; };
  return <>{lane(0, 'dirty read', null, 'writes 99', 'reads 99', tone.stop, true)}{lane(1, 'changed row', 'reads 14', 'sets 15', 'reads 15', tone.limit)}{lane(2, 'phantom', 'finds 3', 'adds a row', 'finds 4', tone.limit)}<Text x={8} y={184} anchor="start" tone={c.muted}>orange: another session. The rest is one transaction.</Text></>;
}

function TwoVersions() {
  const x = time => 110 + time * 34;
  return <>
    <Head x={8} y={18}>Versions of station A’s row</Head>
    <Cell x={x(0)} y={30} w={x(4) - x(0)} h={32} tone={tone.row}>reporting: true</Cell><Cell x={x(4)} y={30} w={x(8) - x(4)} h={32} tone={tone.change} strong>reporting: false</Cell>
    <line x1={x(4)} x2={x(4)} y1="26" y2="170" stroke={tone.change} strokeWidth="2" strokeDasharray="5 4" />
    <Text x={102} y={51} anchor="end">stored</Text>
    <Text x={102} y={101} anchor="end">long report</Text><rect x={x(2)} y="84" width={x(7) - x(2)} height="26" rx="4" fill={tone.key} fillOpacity=".16" stroke={tone.key} strokeWidth="1.8" /><Text x={x(3)} y={102} halo="none">reads true</Text><Text x={x(5.5)} y={102} halo="none">still true</Text>
    <Text x={102} y={143} anchor="end">new query</Text><rect x={x(5)} y="126" width={x(8) - x(5)} height="26" rx="4" fill={tone.good} fillOpacity=".16" stroke={tone.good} strokeWidth="1.8" /><Text x={x(6.5)} y={144} halo="none">reads false</Text>
    <Text x={x(4)} y={186} tone={tone.change}>T7 commits</Text><Arrow x1={x(0)} y1={164} x2={x(1.6)} y2={164} color={c.axis} width={1.6} /><Text x={x(0.8)} y={186} tone={c.muted}>time</Text>
  </>;
}

function DeadlockCycle() {
  return <>
    {[['Session 1', 70, tone.row], ['Session 2', 330, tone.good]].map(([name, x, colour]) => <Cell key={name} x={x - 54} y={66} w={108} h={36} tone={colour} strong>{name}</Cell>)}
    {[['row A', 24], ['row B', 118]].map(([name, y]) => <Cell key={name} x={162} y={y - 4} w={76} h={32} tone={tone.key} strong>{name}</Cell>)}
    <Arrow x1={92} y1={64} x2={158} y2={40} color={tone.row} width={3} /><Text x={78} y={42}>holds</Text>
    <Arrow x1={308} y1={104} x2={242} y2={132} color={tone.good} width={3} /><Text x={318} y={132}>holds</Text>
    <Arrow x1={92} y1={104} x2={158} y2={130} color={tone.stop} dashed="6 4" /><Text x={76} y={132} tone={tone.stop}>waits</Text>
    <Arrow x1={308} y1={64} x2={242} y2={40} color={tone.stop} dashed="6 4" /><Text x={322} y={42} tone={tone.stop}>waits</Text>
    <Text x={200} y={90} tone={tone.stop}>a closed circle</Text>
  </>;
}

function GuardRow() {
  return <>
    <Text x={8} y={39} anchor="start" weight={700}>Session 1</Text><Text x={8} y={93} anchor="start" weight={700}>Session 2</Text>
    <Cell x={82} y={20} w={58} h={30} tone={tone.key} strong>lock</Cell><Cell x={140} y={20} w={76} h={30} tone={tone.good}>2 on, A off</Cell><Cell x={216} y={20} w={58} h={30} tone={tone.good} strong>commit</Cell>
    <Cell x={112} y={74} w={162} h={30} tone={tone.limit} dash="5 4">waits for the lock</Cell><Cell x={274} y={74} w={36} h={30} tone={tone.key} strong>lock</Cell><Cell x={310} y={74} w={82} h={30} tone={tone.good}>1 on, stop</Cell>
    <Arrow x1={262} y1={52} x2={284} y2={72} color={tone.key} />
    <Text x={200} y={128} tone={c.muted}>one shared guard row, locked before counting</Text>
  </>;
}

function RetryWhole() {
  return <>
    <Head x={8} y={18}>First try</Head><Row x={8} y={28} h={32} widths={[80, 98, 60]} values={['reads 2 on', 'so: pause', 'update']} tone={tone.key} /><Cross x={262} y={44} /><Text x={276} y={49} anchor="start" tone={tone.stop}>40001</Text>
    <path d="M290 60V82H28V98" fill="none" stroke={tone.good} strokeWidth="2.2" /><Arrow x1={28} y1={92} x2={28} y2={108} color={tone.good} width={2.2} />
    <Head x={44} y={104} tone={tone.good}>Again, from the start</Head><Row x={8} y={114} h={32} widths={[80, 98, 60]} values={['reads 1 on', 'so: stay on', 'nothing']} tone={tone.good} strong />
    <Text x={258} y={135} anchor="start" tone={tone.good}>one keeps reporting</Text>
  </>;
}

function LogFirst() {
  const x = [70, 170, 270, 362];
  return <>
    <line x1="20" x2="388" y1="52" y2="52" stroke={c.axis} strokeWidth="2" /><Text x={8} y={18} anchor="start" tone={c.muted}>time</Text>
    {[['page changed', 'in memory', tone.change], ['log flushed', 'to storage', tone.good], ['“saved”', 'to the client', tone.key], ['page written', 'to storage', tone.row]].map(([a, b, colour], index) => <g key={a}><circle cx={x[index]} cy="52" r="8" fill={colour} stroke={c.plot} strokeWidth="2" /><Text x={x[index] - (index === 3 ? 10 : 0)} y={80} weight={700}>{a}</Text><Text x={x[index] - (index === 3 ? 10 : 0)} y={97} tone={c.muted}>{b}</Text></g>)}
    <path d="M170 118V126H388" fill="none" stroke={tone.good} strokeWidth="2" /><Text x={280} y={146} tone={tone.good}>from here on a crash can be repaired</Text>
    <path d="M174 34H266" stroke={tone.limit} strokeWidth="2" /><Text x={220} y={26} tone={tone.limit}>never earlier</Text>
  </>;
}

function RedoAfterCrash() {
  return <>
    <Head x={8} y={18}>Data file, one page old</Head><Head x={222} y={18}>Log that survived</Head>
    <Row x={8} y={28} h={30} widths={[92, 58]} values={['B at 180 s', 'NULL']} /><Row x={8} y={62} h={30} widths={[92, 58]} values={['A at 60 s', '10']} />
    {[['20', 'T1: B = 11.5', tone.good], ['30', 'T1: commit', tone.good], ['40', 'T2: A = 12', tone.limit]].map(([at, text, colour], index) => <Row key={at} x={222} y={28 + index * 32} h={28} widths={[36, 126]} values={[at, text]} tone={colour} />)}
    <Text x={305} y={140} tone={tone.limit}>no commit for T2</Text>
    <Arrow x1={216} y1={52} x2={172} y2={112} color={tone.good} width={2.4} /><Head x={8} y={118}>After the restart</Head>
    <Row x={8} y={128} h={30} widths={[92, 58]} values={['B at 180 s', '11.5']} tone={tone.good} strong /><Row x={8} y={162} h={30} widths={[92, 58]} values={['A at 60 s', '10']} />
    <Text x={172} y={182} anchor="start" tone={c.muted}>readers never see T2’s 12</Text>
  </>;
}

function ThreeFailures() {
  const cases = [['power cut', 'database and log are here', 'restart and redo', tone.good], ['host is gone', 'only a copy elsewhere', 'use that copy', tone.limit], ['wrong delete', 'every copy has it too', 'go back in time', tone.stop]];
  return <>{cases.map(([name, left, action, colour], index) => { const x = 68 + index * 132; return <g key={name}>
    <Device kind="database" x={x} y={34} tone={index === 1 ? tone.rest : tone.row} muted={index === 1} />{index === 0 && <path d={`M${x + 28} 14l-8 14h8l-5 14`} fill="none" stroke={tone.limit} strokeWidth="3" />}{index === 1 && <Cross x={x} y={34} size={14} />}{index === 2 && <><Page x={x + 22} y={16} w={28} h={34} slots={[{}, { tone: tone.stop, dash: '2 2' }]} slotHeight={8} /></>}
    <Text x={x} y={82} weight={700}>{name}</Text><Text x={x} y={104} tone={c.muted}>{left.split(' ').slice(0, -2).join(' ')}</Text><Text x={x} y={121} tone={c.muted}>{left.split(' ').slice(-2).join(' ')}</Text><Cell x={x - 61} y={134} w={122} h={30} tone={colour}>{action}</Cell></g>; })}</>;
}

function ReadersAndWriter() {
  const x = time => 92 + time * 30;
  const bar = (y, name, from, to, colour, text, dash) => <g><Text x={84} y={y + 18} anchor="end">{name}</Text><rect x={x(from)} y={y} width={x(to) - x(from)} height="26" rx="4" fill={colour} fillOpacity={dash ? 0.05 : 0.2} stroke={colour} strokeWidth="1.8" strokeDasharray={dash} /><Text x={(x(from) + x(to)) / 2} y={y + 18} halo="none">{text}</Text></g>;
  return <>
    {bar(14, 'uploader', 0.5, 9, tone.key, 'reads its snapshot')}{bar(50, 'sampler', 1, 4, tone.change, 'writes')}
    {bar(86, 'cleaner', 2, 4, tone.limit, 'waits', '5 4')}{bar(86, '', 4, 7, tone.change, 'writes')}
    <line x1={x(4)} x2={x(4)} y1="46" y2="118" stroke={tone.good} strokeWidth="2" strokeDasharray="4 3" /><Text x={x(4)} y={134} tone={tone.good}>first commit frees the place</Text>
  </>;
}

function ShortWrite() {
  const block = (y, title, parts, note, colour) => <g><Head x={8} y={y}>{title}</Head>{parts.map(([from, to, tint, text]) => <Cell key={from} x={8 + from * 36} y={y + 10} w={(to - from) * 36} h={30} tone={tint} strong={tint === tone.change}>{text}</Cell>)}<Text x={8} y={y + 60} anchor="start" tone={colour}>{note}</Text></g>;
  return <>{block(18, 'Sending inside the transaction', [[0, 1.4, tone.change, 'insert'], [1.4, 8, tone.change, 'send, 5 s'], [8, 10, tone.change, 'commit']], 'the only write slot is taken for more than 5 s', tone.stop)}
    {block(106, 'Sending after it', [[0, 1.4, tone.change, 'insert'], [1.4, 3.2, tone.change, 'commit'], [3.4, 10, tone.row, 'send, 5 s']], 'others can write while the network is slow', tone.good)}</>;
}

function StrictTypes() {
  const tries = [['10.5', '10.5', '10.5'], ['‘12’', '12.0', '12.0'], ['‘warm’', 'text: warm', null]];
  return <>
    <Head x={14} y={20}>offered</Head><Head x={124} y={20}>ordinary REAL</Head><Head x={270} y={20}>STRICT table</Head>
    {tries.map(([value, loose, strict], index) => { const y = 32 + index * 40; return <g key={value}><Cell x={8} y={y} w={70} h={30} tone={tone.change}>{value}</Cell><Arrow x1={84} y1={y + 15} x2={116} y2={y + 15} color={c.axis} />
      <Cell x={122} y={y} w={104} h={30} tone={index === 2 ? tone.stop : tone.row} strong={index === 2}>{loose}</Cell>
      {strict ? <Cell x={268} y={y} w={104} h={30} tone={tone.good}>{strict}</Cell> : <><Cross x={284} y={y + 15} /><Text x={300} y={y + 20} anchor="start" tone={tone.stop}>rejected</Text></>}</g>; })}
  </>;
}

function EmbedOrReference() {
  return <>
    <Head x={8} y={18}>Calibration report 7</Head><rect x="8" y="28" width="166" height="128" rx="6" fill={tone.row} fillOpacity=".08" stroke={tone.row} strokeWidth="1.8" />
    <Text x={18} y={48} anchor="start">stationId: A</Text><Text x={18} y={68} anchor="start">diagnostics: [</Text>
    {['reference: passed', 'drift: passed', 'fan: failed'].map((text, index) => <Cell key={text} x={30} y={74 + index * 24} w={134} h={21} tone={tone.good}>{text}</Cell>)}
    <Text x={18} y={176} anchor="start" tone={tone.good}>few, read together: inside</Text>
    <Arrow x1={176} y1={43} x2={232} y2={43} color={tone.key} /><Cell x={236} y={28} w={152} h={30} tone={tone.key} strong>station A, North</Cell>
    <Head x={236} y={84}>Readings</Head>{[0, 1, 2].map(index => <Cell key={index} x={236} y={92 + index * 22} w={152} h={20} tone={tone.key}>{['A, 60 s', 'A, 180 s', '… and years more'][index]}</Cell>)}
    <Text x={236} y={176} anchor="start" tone={tone.key}>shared or long: outside</Text>
  </>;
}

function ArrayLimit() {
  const boxes = (count, y, ok) => <g>{Array.from({ length: count }, (_, index) => <Cell key={index} x={94 + index * 27} y={y} w={24} h={26} tone={index === 8 ? tone.stop : tone.row} strong={index === 8}>{index + 1}</Cell>)}{ok ? <Tick x={358} y={y + 13} /> : <Cross x={358} y={y + 13} />}</g>;
  return <>
    <Text x={8} y={36} anchor="start">Report 8</Text>{boxes(8, 18, true)}<Text x={8} y={78} anchor="start">Report 9</Text>{boxes(9, 60, false)}
    <line x1="308.5" x2="308.5" y1="8" y2="98" stroke={tone.limit} strokeWidth="2.2" strokeDasharray="5 4" /><Text x={308} y={114} tone={tone.limit}>maxItems: 8</Text><Text x={8} y={138} anchor="start" tone={c.muted}>A report is accepted or refused as a whole.</Text>
  </>;
}

function OneDocumentAtomic() {
  const doc = (x, name, lines, colour) => <g><rect x={x} y="30" width="104" height="66" rx="5" fill={colour} fillOpacity=".1" stroke={colour} strokeWidth="1.8" /><Text x={x + 8} y={48} anchor="start" weight={700}>{name}</Text>{lines.map((line, index) => <Text key={line} x={x + 8} y={68 + index * 18} anchor="start">{line}</Text>)}</g>;
  return <>
    <Head x={8} y={18}>One document</Head>{doc(8, 'report 7', ['passed: 2', 'failed: 1'], tone.good)}<Text x={8} y={118} anchor="start" tone={tone.good}>both change</Text><Text x={8} y={135} anchor="start" tone={tone.good}>together</Text>
    <line x1="146" x2="146" y1="8" y2="140" stroke={c.grid} strokeWidth="1.5" />
    <Head x={164} y={18}>Two documents</Head>{doc(164, 'report 7', ['passed: 2', 'failed: 1'], tone.change)}{doc(284, 'station A', ['open faults: 0', 'not yet 1'], tone.stop)}
    <Text x={164} y={118} anchor="start" tone={tone.stop}>in between, only one has changed</Text><Text x={164} y={135} anchor="start" tone={c.muted}>unless a transaction joins them</Text>
  </>;
}

export default {
  'all-or-nothing': [118, AllOrNothing],
  'lost-update': [192, LostUpdate],
  'read-anomalies': [194, Anomalies],
  'write-skew': [226, WriteSkew],
  'two-reads': [182, TwoReads],
  'db-mvcc-locking-ssi': [196, TwoVersions],
  'deadlock-cycle': [156, DeadlockCycle],
  'guard-row': [140, GuardRow],
  'retry-whole': [156, RetryWhole],
  'db-wal-crash-recovery': [156, LogFirst],
  'redo-after-crash': [202, RedoAfterCrash],
  'three-failures': [174, ThreeFailures],
  'readers-and-writer': [144, ReadersAndWriter],
  'short-write': [176, ShortWrite],
  'strict-types': [152, StrictTypes],
  'embed-or-reference': [188, EmbedOrReference],
  'array-limit': [148, ArrayLimit],
  'one-document-atomic': [146, OneDocumentAtomic],
};
