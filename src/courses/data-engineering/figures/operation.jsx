import React from 'react';
import { Arrow, c, Cross, Device, Label, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Cell, File, Gear, Heads, Lines, Person, Row, tone } from '../parts.jsx';

function SplitTheWork() {
  return <>
    <File x={10} y={40} w={84} h={152} tone={tone.source} />
    {[0, 1, 2].map(index => <line key={index} x1="10" x2="94" y1={78 + index * 38} y2={78 + index * 38} stroke={tone.source} strokeDasharray="4 3" />)}
    <Label x={52} y={24} size={13} weight={700}>One big file</Label>
    {[0, 1, 2, 3].map(index => <g key={index}>
      <Label x={52} y={64 + index * 38} size={13}>part {index + 1}</Label>
      <Arrow x1={98} y1={59 + index * 38} x2={148} y2={59 + index * 38} color={tone.source} /><Gear x={168} y={59 + index * 38} r={12} />
      <Arrow x1={188} y1={59 + index * 38} x2={232} y2={59 + index * 38} />
      {[0, 1, 2, 3, 4, 5].slice(0, [3, 5, 2, 4][index]).map(cell => <rect key={cell} x={240 + cell * 20} y={49 + index * 38} width="16" height="20" rx="2" fill={tone.reading} fillOpacity=".35" stroke={tone.reading} />)}
    </g>)}
    <Label x={168} y={24} size={13} weight={700}>4 tasks</Label><Label x={300} y={24} size={13} weight={700}>rows above 297 K</Label>
    <Label x={200} y={216} size={13} tone={c.muted}>no task has to ask another one for anything</Label>
  </>;
}

const inputs = [['A/1', 'B/1'], ['A/2', 'B/2']];

function ShuffleByKey() {
  const y = (worker, slot) => 62 + worker * 114 + slot * 36;
  const target = { 'A/1': [0, 0], 'A/2': [0, 1], 'B/1': [1, 0], 'B/2': [1, 1] };
  return <>
    <Label x={58} y={20} weight={700}>Before</Label><Label x={342} y={20} weight={700}>After</Label>
    {[0, 1].map(worker => <g key={worker}>
      {[8, 292].map(x => <g key={x}><rect x={x} y={54 + worker * 114} width="100" height="80" rx="6" fill="none" stroke={c.axis} />
        <Label x={x + 50} y={47 + worker * 114} size={13} tone={c.muted}>worker {worker + 1}</Label></g>)}
    </g>)}
    {inputs.flatMap((keys, worker) => keys.map((key, slot) => {
      const [toWorker, toSlot] = target[key];
      const moves = toWorker !== worker;
      return <g key={key}>
        <Cell x={24} y={y(worker, slot)} w={68} h={28}>{key}</Cell>
        <Arrow x1={96} y1={y(worker, slot) + 14} x2={304} y2={y(toWorker, toSlot) + 14} color={moves ? tone.limit : tone.rest} width={moves ? 2.6 : 1.8} />
        <Cell x={308} y={y(toWorker, toSlot)} w={68} h={28}>{key}</Cell>
      </g>;
    }))}
    <Label x={200} y={272} size={13} tone={tone.limit}>2 of the 4 readings cross between workers</Label>
  </>;
}

function BroadcastOrShuffle() {
  // `arrived` marks what came over the network. It gets an arrow as well as a stronger cell.
  const worker = (x, y, name, items, arrived = []) => <g>
    <rect x={x} y={y} width="184" height="62" rx="6" fill="none" stroke={c.axis} />
    <Label x={x + 92} y={y + 56} size={13} tone={c.muted}>{name}</Label>
    {items.map((key, index) => {
      const lookup = key.includes('–');
      const left = x + 6 + index * 44;
      return <g key={key}>
        {arrived.includes(key) && <Arrow x1={left + 20} y1={y - 15} x2={left + 20} y2={y + 8} color={tone.limit} width={2.4} head={7} />}
        <Cell x={left} y={y + 10} w={40} h={28} tone={lookup ? tone.lookup : tone.reading} strong={arrived.includes(key)}>{key}</Cell>
      </g>;
    })}
  </g>;
  return <>
    <Label x={8} y={18} anchor="start" size={13} weight={700}>At the start of both plans</Label>
    {worker(8, 28, 'worker 1', ['A/1', 'B/1', 'B–S'])}{worker(208, 28, 'worker 2', ['A/2', 'B/2', 'A–N'])}
    <path d="M8 104H392" stroke={c.line} />
    <Label x={8} y={126} anchor="start" size={13} weight={700}>Shuffle both: everything moves to its key’s owner</Label>
    {worker(8, 150, 'worker 1 owns A', ['A/1', 'A/2', 'A–N'], ['A/2', 'A–N'])}{worker(208, 150, 'worker 2 owns B', ['B/1', 'B/2', 'B–S'], ['B/1', 'B–S'])}
    <Label x={200} y={232} size={13} tone={tone.limit}>2 readings and 2 labels change worker</Label>
    <path d="M8 246H392" stroke={c.line} />
    <Label x={8} y={268} anchor="start" size={13} weight={700}>Broadcast: the whole short list goes to everyone</Label>
    <Cell x={158} y={276} w={42} tone={tone.lookup}>A–N</Cell><Cell x={200} y={276} w={42} tone={tone.lookup}>B–S</Cell>
    <Wire d="M156 289H144V311M244 289H344V311M122 316V311H166V316M322 316V311H366V316" tone={tone.limit} />
    {worker(8, 332, 'worker 1', ['A/1', 'B/1', 'A–N', 'B–S'], ['A–N', 'B–S'])}{worker(208, 332, 'worker 2', ['A/2', 'B/2', 'A–N', 'B–S'], ['A–N', 'B–S'])}
    <Label x={200} y={414} size={13} tone={tone.good}>2 labels sent to each worker, no reading moves</Label>
    <Arrow x1={118} y1={426} x2={118} y2={442} color={tone.limit} width={2.4} head={7} /><Label x={130} y={439} anchor="start" size={13} tone={c.muted}>came over the network</Label>
  </>;
}

function PartialCounts() {
  const parts = [2, 2, 2, 1];
  return <>
    <Label x={48} y={20} size={13} weight={700}>Station A</Label><Label x={186} y={20} size={13} weight={700}>4 tasks count</Label><Label x={338} y={20} size={13} weight={700}>1 task adds</Label>
    {parts.map((count, part) => <g key={part}>
      {Array.from({ length: count }, (_, index) => <Cell key={index} x={14 + index * 34} y={36 + part * 42} w={30} h={28}>A</Cell>)}
      <Arrow x1={86} y1={50 + part * 42} x2={152} y2={50 + part * 42} />
      <Cell x={156} y={36 + part * 42} w={60} h={28} strong mono>{count}</Cell>
      <Arrow x1={220} y1={50 + part * 42} x2={300} y2={108 + part * 6} color={tone.good} width={1.8} />
    </g>)}
    <Cell x={306} y={94} w={64} h={46} tone={tone.good} strong mono size={18}>7</Cell>
    <Label x={200} y={222} size={13} tone={c.muted}>2 + 2 + 2 + 1 = 7, the same as counting in one go</Label>
  </>;
}

function ValidButMissing() {
  const x = hour => 88 + hour * 52;
  return <>
    <Label x={8} y={20} anchor="start" size={13} weight={700}>Readings that arrived: every one is valid</Label>
    {[0, 1, 2, 3, 4, 5].map(hour => <Label key={hour} x={x(hour) + 23} y={48} size={13} mono tone={c.muted}>{12 + hour}:00</Label>)}
    {['A', 'B', 'C'].map((station, row) => <g key={station}>
      <Label x={76} y={80 + row * 40} anchor="end" size={13} weight={650}>station {station}</Label>
      {[0, 1, 2, 3, 4, 5].map(hour => <g key={hour}>
        <Cell x={x(hour)} y={60 + row * 40} w={46} h={32} tone={station === 'C' ? tone.stop : tone.good} dash={station === 'C' ? '4 3' : undefined} />
        {station !== 'C' && <Tick x={x(hour) + 23} y={76 + row * 40} />}
      </g>)}
    </g>)}
    <Label x={243} y={194} size={13} tone={tone.good}>12 arrived, 12 valid: 100%</Label>
    <Label x={243} y={214} size={13} tone={tone.stop}>18 expected, 12 arrived: 67%</Label>
  </>;
}

function ChecksOnTheWay() {
  const gate = (x, name) => <g><path d={`M${x} 62V122`} stroke={tone.lookup} strokeWidth="5" /><Label x={x} y={50} size={13} tone={tone.lookup}>{name}</Label></g>;
  return <>
    <Label x={200} y={20} size={13} weight={700}>Bad rows are set aside, a bad table is stopped</Label>
    {[0, 1, 2, 3, 4, 5].map(index => <rect key={index} x={10 + (index % 2) * 24} y={66 + Math.floor(index / 2) * 19} width="20" height="15" rx="2" fill={tone.source} fillOpacity=".4" stroke={tone.source} />)}
    <Label x={36} y={144} size={13}>6 arrive</Label>
    <Arrow x1={60} y1={92} x2={92} y2={92} color={tone.source} />{gate(100, 'each row')}
    <Wire d="M100 126V160" tone={tone.stop} dash="4 3" /><Cell x={36} y={164} w={128} h={28} tone={tone.stop}>2 set aside</Cell><Cell x={36} y={196} w={128} h={28} tone={tone.limit}>1 repeat dropped</Cell>
    <Arrow x1={108} y1={92} x2={140} y2={92} />
    {[0, 1, 2].map(index => <rect key={index} x="148" y={66 + index * 19} width="30" height="15" rx="2" fill={tone.reading} fillOpacity=".4" stroke={tone.reading} />)}
    <Label x={166} y={144} size={13}>3 kept</Label>
    <Arrow x1={184} y1={92} x2={216} y2={92} />{gate(226, 'whole table')}
    <Arrow x1={234} y1={92} x2={256} y2={92} color={tone.good} />
    <Cell x={260} y={74} w={132} h={36} tone={tone.good} strong>published: 3 rows</Cell>
    <Wire d="M226 126V160" tone={tone.stop} dash="4 3" /><Cell x={188} y={164} w={188} h={60} tone={tone.stop} /><Lines x={282} y={190} gap={18} halo="none" lines={['a join made 5 rows of 3?', 'stop the release']} />
  </>;
}

function ContractAndTests() {
  const widths = [100, 100];
  const rows = [['A', '292.0', null], ['A', '293.5', 'station listed twice'], ['—', '296.0', 'station missing'], ['Z', '291.0', 'Z is not a station']];
  return <>
    <Label x={8} y={22} anchor="start" size={13} weight={700} tone={tone.lookup}>Contract: names and types</Label>
    <Row x={8} y={32} widths={widths} h={30} values={['station: text', 'mean: number']} tone={tone.lookup} strong /><Tick x={226} y={47} />
    <Label x={244} y={52} anchor="start" size={13}>the shape is right</Label>
    <Label x={8} y={92} anchor="start" size={13} weight={700}>Tests: look at the rows</Label>
    {rows.map(([station, mean, problem], index) => <g key={index}>
      <Row x={8} y={102 + index * 34} widths={widths} h={30} values={[station, mean]} marks={{ 0: problem ? { tone: tone.stop, strong: true } : {} }} />
      {problem ? <Cross x={226} y={117 + index * 34} /> : <Tick x={226} y={117 + index * 34} />}
      {problem && <Label x={244} y={122 + index * 34} anchor="start" size={13} tone={tone.stop}>{problem}</Label>}
    </g>)}
    <Label x={200} y={258} size={13} tone={c.muted}>daily table, one row per station</Label>
  </>;
}

function TraceBack() {
  return <>
    <File x={10} y={28} w={86} h={52} tone={tone.source} lines={['readings', 'M19']} /><File x={10} y={112} w={86} h={52} tone={tone.lookup} lines={['stations', 'S12']} />
    <Arrow x1={100} y1={54} x2={146} y2={88} color={tone.source} /><Arrow x1={100} y1={138} x2={146} y2={104} color={tone.lookup} />
    <Gear x={168} y={96} r={18} /><Label x={168} y={136} size={13}>run R42</Label>
    <Arrow x1={192} y1={96} x2={226} y2={96} /><Cell x={230} y={76} w={68} h={40} strong>mart 42</Cell>
    <Arrow x1={302} y1={96} x2={326} y2={96} color={tone.good} />
    <rect x="330" y="70" width="62" height="52" rx="4" fill={tone.good} fillOpacity=".1" stroke={tone.good} strokeWidth="1.8" /><Label x={361} y={101} size={13} halo="none">294 K</Label>
    <Label x={361} y={56} size={13}>dashboard</Label>
    <Wire d="M361 126V190H60" tone={tone.stop} dash="6 4" /><Arrow x1={60} y1={190} x2={53} y2={170} color={tone.stop} />
    <Label x={210} y={210} size={13} tone={tone.stop}>“Why 294?” Follow the arrows back</Label>
  </>;
}

function WhoUsedWhat() {
  return <>
    <File x={16} y={36} w={84} h={54} tone={tone.source} lines={['file list', 'M19']} />
    <Gear x={200} y={62} r={20} /><Label x={200} y={104} size={13} weight={700}>run R42</Label>
    <File x={300} y={36} w={84} h={54} strong lines={['mart', '42']} />
    <Arrow x1={176} y1={62} x2={106} y2={62} color={tone.lookup} /><Label x={140} y={48} size={13} tone={tone.lookup}>used</Label>
    <Arrow x1={296} y1={62} x2={226} y2={62} color={tone.lookup} /><Label x={260} y={48} size={13} tone={tone.lookup}>made by</Label>
    <Person x={200} y={164} tone={tone.good} /><Label x={200} y={198} size={13} weight={700}>data team</Label>
    <Arrow x1={200} y1={112} x2={200} y2={144} color={tone.lookup} /><Label x={210} y={134} anchor="start" size={13} tone={tone.lookup}>answered for by</Label>
    <Label x={58} y={116} size={13} tone={c.muted}>thing</Label><Label x={342} y={116} size={13} tone={c.muted}>thing</Label><Label x={150} y={134} size={13} tone={c.muted}>activity</Label><Label x={150} y={169} size={13} tone={c.muted}>who</Label>
  </>;
}

function AccessView() {
  const widths = [58, 44, 92];
  return <>
    <Label x={105} y={18} size={13} weight={700}>Raw store</Label>
    <Heads x={8} y={42} widths={widths} names={['station', 'K', 'contact']} />
    {[['A', '292'], ['A', '294'], ['B', '296']].map((row, index) => <Row key={index} x={8} y={50 + index * 30} widths={widths} values={[...row, 'private']} marks={{ 2: { tone: tone.stop } }} tone={tone.source} />)}
    <Person x={105} y={172} tone={tone.lookup} /><Label x={105} y={206} size={13}>2 named reviewers</Label>
    <Arrow x1={210} y1={92} x2={250} y2={92} color={tone.good} />
    <Label x={320} y={18} size={13} weight={700}>Mart</Label>
    <Heads x={264} y={42} widths={[60, 56]} names={['station', 'count']} />
    <Row x={264} y={65} widths={[60, 56]} values={['A', '2']} tone={tone.good} /><Row x={264} y={95} widths={[60, 56]} values={['B', '1']} tone={tone.good} />
    {[280, 320, 360].map(x => <Person key={x} x={x} y={172} />)}<Label x={320} y={206} size={13}>operations team</Label>
    <Arrow x1={105} y1={152} x2={105} y2={142} color={tone.lookup} head={6} /><Arrow x1={320} y1={152} x2={320} y2={128} color={tone.good} />
  </>;
}

function FourSignals() {
  const row = (y, name, question) => <g><Label x={8} y={y} anchor="start" size={13} weight={700}>{name}</Label><Label x={8} y={y + 18} anchor="start" size={13} tone={c.muted}>{question}</Label></g>;
  return <>
    {row(26, 'Liveness', 'does it answer?')}
    <path d="M170 32H200L206 14L214 46L220 32H270L276 14L284 46L290 32H350" fill="none" stroke={tone.good} strokeWidth="2.4" /><Tick x={374} y={32} />
    <path d="M8 60H392" stroke={c.line} />
    {row(84, 'Lag', 'how many wait?')}
    {[0, 1, 2, 3, 4, 5].map(index => <Cell key={index} x={170 + index * 30} y={78} w={27} h={26} tone={index < 4 ? tone.reading : tone.source} strong={index >= 4} />)}
    <Label x={372} y={96} size={13} mono>2</Label>
    <path d="M8 118H392" stroke={c.line} />
    {row(142, 'Freshness', 'how old is it?')}
    <line x1="170" x2="350" y1="150" y2="150" stroke={c.axis} strokeWidth="2" /><circle cx="180" cy="150" r="6" fill={tone.reading} /><line x1="340" x2="340" y1="138" y2="162" stroke={tone.limit} strokeWidth="2.6" />
    <Label x={260} y={141} size={13} tone={tone.limit}>60 min</Label><Label x={366} y={155} size={13}>now</Label>
    <path d="M8 176H392" stroke={c.line} />
    {row(200, 'Completeness', 'is anything missing?')}
    {[0, 1, 2, 3, 4, 5].map(index => <Cell key={index} x={170 + index * 30} y={194} w={27} h={26} tone={index === 3 ? tone.stop : tone.reading} dash={index === 3 ? '4 3' : undefined} />)}
    <Label x={372} y={212} size={13} mono>5/6</Label>
  </>;
}

function OnTimeDay() {
  const x = hour => 24 + (hour % 8) * 45;
  const y = hour => 34 + Math.floor(hour / 8) * 42;
  return <>
    <Label x={200} y={20} size={13} weight={700}>24 hourly reports were due</Label>
    {Array.from({ length: 24 }, (_, hour) => {
      const state = hour === 9 ? 'late' : hour === 18 ? 'missing' : 'good';
      return <g key={hour}>
        <Cell x={x(hour)} y={y(hour)} w={39} h={34} tone={{ good: tone.good, late: tone.limit, missing: tone.stop }[state]} dash={state === 'missing' ? '4 3' : undefined} strong={state === 'late'} />
        {state === 'good' ? <Tick x={x(hour) + 19} y={y(hour) + 17} /> : state === 'late' ? <path d={`M${x(hour) + 19} ${y(hour) + 7}V${y(hour) + 18}L${x(hour) + 27} ${y(hour) + 23}`} fill="none" stroke={tone.limit} strokeWidth="2.6" /> : <Cross x={x(hour) + 19} y={y(hour) + 17} />}
      </g>;
    })}
    <Label x={70} y={186} size={13} tone={tone.good}>22 on time</Label><Label x={200} y={186} size={13} tone={tone.limit}>1 late</Label><Label x={326} y={186} size={13} tone={tone.stop}>1 never came</Label>
    <Label x={200} y={212} weight={700}>22 ÷ 24 = 91.7%</Label>
  </>;
}

function WhereItStops() {
  const pipe = (y, title, blocked, sent, queue, words) => <g>
    <Label x={8} y={y - 32} anchor="start" size={13} weight={700}>{title}</Label>
    <line x1="30" x2="370" y1={y} y2={y} stroke={c.axis} strokeWidth="2" />
    <Device kind="sensor" x={34} y={y + 2} tone={tone.source} scale={0.8} muted={!sent} /><Device kind="server" x={142} y={y} tone={tone.lookup} scale={0.8} /><Device kind="chip" x={250} y={y} scale={0.8} /><Device kind="database" x={362} y={y} tone={tone.good} scale={0.8} />
    {Array.from({ length: queue }, (_, index) => <rect key={index} x={166 + index * 9} y={y - 9} width="7" height="18" fill={tone.source} fillOpacity=".6" stroke={tone.source} />)}
    <Cross x={blocked} y={y} size={8} />
    <Label x={200} y={y + 34} size={13} tone={c.muted}>{words}</Label>
  </g>;
  return <>
    {pipe(56, 'Station is silent', 80, false, 0, 'no queue, nothing new arrives')}
    <path d="M8 104H392" stroke={c.line} />
    {pipe(158, 'Worker is stuck', 224, true, 4, 'the queue grows')}
    <path d="M8 206H392" stroke={c.line} />
    {pipe(260, 'Check holds the release', 306, true, 0, 'no queue, but the table stays old')}
  </>;
}

export default {
  'split-the-work': [226, SplitTheWork],
  'de-distributed': [282, ShuffleByKey],
  'broadcast-or-shuffle': [450, BroadcastOrShuffle],
  'partial-counts': [232, PartialCounts],
  'valid-but-missing': [224, ValidButMissing],
  'de-quality': [234, ChecksOnTheWay],
  'contract-and-tests': [266, ContractAndTests],
  'de-lineage': [220, TraceBack],
  'who-used-what': [210, WhoUsedWhat],
  'access-view': [216, AccessView],
  'four-signals': [230, FourSignals],
  'de-reliability': [222, OnTimeDay],
  'where-it-stops': [304, WhereItStops],
};
