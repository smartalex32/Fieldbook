import React from 'react';
import {
  Arrow, c, Cell, Cross, Device, Envelope, Head, Label, Lanes, Note, Padlock, Pointer, Region, Rule, Screen, Slots, Tick, tone, Wire,
} from '../parts.jsx';

function RoutesByName() {
  return <>
    <Device kind="sensor" x={44} y={50} tone={tone.machine} label="station-07" size={13} /><Cell x={8} y={136} w={72} h={32} tone={tone.work}>centre</Cell>
    <Arrow x1={64} y1={50} x2={104} y2={50} color={tone.message} /><Arrow x1={82} y1={152} x2={104} y2={152} color={tone.message} />
    <Cell x={108} y={34} w={140} h={32} tone={tone.message} strong>salinity/raw</Cell><Cell x={108} y={136} w={140} h={32} tone={tone.message} strong>tide/approved</Cell>
    <Label x={178} y={22} size={13} mono weight={500}>31.4, unchecked</Label><Label x={178} y={124} size={13} mono weight={500}>1.6 m, checked</Label>
    <Arrow x1={250} y1={50} x2={292} y2={50} color={tone.message} /><Arrow x1={250} y1={152} x2={292} y2={152} color={tone.message} />
    <Cell x={296} y={32} w={96} h={36} tone={tone.work}>quality check</Cell><Screen x={296} y={130} w={96} h={42} lines={['public display']} tone={tone.work} />
    <Note x={178} y={200}>Each sender knows a name, not a receiver.</Note>
  </>;
}

function StableRoute() {
  const panel = (y, title, workers) => <g key={title}>
    <Head y={y}>{title}</Head>
    <Cell x={8} y={y + 34} w={84} h={32} tone={tone.machine}>gateway</Cell><Arrow x1={94} y1={y + 50} x2={132} y2={y + 50} color={tone.message} />
    <Cell x={136} y={y + 34} w={112} h={32} tone={tone.message} strong>salinity/raw</Cell>
    {workers.map((name, index) => {
      const wy = y + 50 + (index - (workers.length - 1) / 2) * 32;
      return <g key={name}><Arrow x1={250} y1={y + 50} x2={296} y2={wy} color={tone.message} width={1.8} /><Cell x={300} y={wy - 13} w={92} h={26} tone={tone.work}>{name}</Cell></g>;
    })}
  </g>;
  return <>{panel(16, 'Monday: one checker', ['10.0.0.5'])}<Rule y={104} />{panel(126, 'Friday: three, on new machines', ['10.0.0.8', '10.0.0.9', '10.0.0.12'])}<Note x={200} y={238}>Nothing changed at the gateway.</Note></>;
}

function ThreePurposes() {
  const rows = [['Forecast', 40], ['Archive', 110], ['Alerts', 180]];
  return <>
    <Cell x={6} y={94} w={62} h={32} tone={tone.message} strong mono>E17</Cell><Arrow x1={70} y1={110} x2={100} y2={110} color={tone.message} />
    <Cell x={104} y={90} w={62} h={40} tone={tone.machine}>topic</Cell>
    {rows.map(([name, y]) => <g key={name}>
      <Arrow x1={168} y1={110} x2={208} y2={y} color={tone.message} />
      <Slots x={212} y={y - 14} w={34} h={28} tone={tone.stored} items={[{ label: 'E17', strong: true }]} mono />
      <Label x={212} y={y - 21} anchor="start" size={13}>{name}</Label>
    </g>)}
    {[[40, 'model'], [110, 'disk']].map(([y, name]) => <g key={name}><Arrow x1={250} y1={y} x2={306} y2={y} color={tone.message} /><Cell x={310} y={y - 15} w={82} h={30} tone={tone.work}>{name}</Cell></g>)}
    <Arrow x1={250} y1={180} x2={306} y2={164} color={tone.message} /><Cell x={310} y={148} w={82} h={30} tone={tone.work}>worker A</Cell>
    <Cell x={310} y={186} w={82} h={30} tone={tone.machine} dash="4 3">worker B</Cell>
    <Note x={105} y={196}>three copies, but</Note><Note x={105} y={213}>one alert worker</Note>
  </>;
}

function WorkersShare() {
  const hands = [['worker 1', ['m1', 'm4']], ['worker 2', ['m2', 'm5']], ['worker 3', ['m3', 'm6']]];
  return <>
    <Head y={16}>One queue, six messages</Head>
    <Slots x={8} y={76} w={36} h={34} items={['m6', 'm5', 'm4', 'm3', 'm2', 'm1']} tone={tone.stored} mono />
    <Note x={26} y={130}>newest</Note><Note x={206} y={130}>oldest</Note>
    {hands.map(([name, jobs], index) => {
      const y = 40 + index * 54;
      return <g key={name}><Arrow x1={226} y1={93} x2={264} y2={y + 14} color={tone.message} width={1.8} />
        <Label x={330} y={y - 6} size={13} weight={700}>{name}</Label><Slots x={276} y={y} w={50} h={28} gap={8} items={jobs} tone={tone.work} mono /></g>;
    })}
    <Note x={104} y={174}>Each message is taken once.</Note>
  </>;
}

function AwayForAnHour() {
  return <Lanes lanes={[{ name: 'Topic' }, { name: 'Kept' }, { name: 'Archive', down: [[24, 66]] }]} y={32} gap={62} foot={34} domain={[0, 100]}
    messages={[{ from: 0, to: 2, at: 8, arrive: 18, label: 'm1', tone: tone.message, along: 0.3 }, { from: 0, to: 1, at: 30, arrive: 36, label: 'm2', tone: tone.message }, { from: 0, to: 1, at: 46, arrive: 52, label: 'm3', tone: tone.message },
      { from: 1, to: 2, at: 68, arrive: 76, label: 'm2', tone: tone.message, side: 'left' }, { from: 1, to: 2, at: 76, arrive: 84, label: 'm3', tone: tone.message }]}
    spans={[{ lane: 1, from: 36, to: 72, tone: tone.stored, }]}>
    {(px, laneY) => <><Label x={px(66)} y={laneY(1) - 15} size={13} tone={tone.stored}>m2, m3</Label><Label x={px(45)} y={laneY(2) + 24} size={13} tone={tone.fault}>away for an hour</Label><Note x={px(86)} y={laneY(2) + 24}>catches up</Note></>}
  </Lanes>;
}

const levels = [['route', ['bay', 'station-07', 'alert', 'flood']], ['bay/#', ['bay', '#']], ['bay/+/alert/#', ['bay', '+', 'alert', '#']], ['bay/+/tide/level', ['bay', '+', 'tide', 'level']]];
/** Each filter compared with the route one level at a time. */
function LevelByLevel() {
  const [, route] = levels[0];
  const widths = [54, 96, 62, 62];
  const left = index => 62 + widths.slice(0, index).reduce((sum, width) => sum + width + 4, 0);
  return levels.map(([name, parts], row) => {
    const y = row === 0 ? 14 : 28 + row * 58;
    const bad = row === 3;
    return <g key={name}>
      <Label x={54} y={y + 21} anchor="end" size={13} weight={700}>{['Route', 'Archive', 'Alerts', 'Dash.'][row]}</Label>
      {parts.map((part, index) => {
        const many = part === '#';
        const wrong = row > 0 && !many && part !== '+' && part !== route[index];
        const width = many ? left(3) + widths[3] - left(index) : widths[index];
        if (bad && index === 3) return <Cell key={index} x={left(index)} y={y} w={width} h={32} tone={tone.machine} dash="3 4" mono>{part}</Cell>;
        return <Cell key={index} x={left(index)} y={y} w={width} h={32} mono tone={row === 0 ? tone.message : wrong ? tone.fault : many || part === '+' ? tone.limit : tone.ack} strong={wrong}>{part}</Cell>;
      })}
      {row > 0 && (bad ? <Cross x={370} y={y + 16} /> : <Tick x={370} y={y + 16} />)}
      {row > 0 && <Note x={62} y={y + 47} anchor="start">{['', '# takes every remaining level', '+ takes exactly one level', 'tide is not alert, so it stops here'][row]}</Note>}
    </g>;
  });
}

function ZeroOrMore() {
  const rows = [['MQTT', 'bay/#', 'zero or more', true], ['AMQP 0-9-1', 'bay.#', 'zero or more', true], ['NATS', 'bay.>', 'one or more', false]];
  return <>
    <Label x={300} y={18} size={13} weight={700}>route: bay</Label>
    <Head y={18}>Filter</Head>
    {rows.map(([name, filter, extra, matches], index) => {
      const y = 32 + index * 52;
      return <g key={name}><Label x={8} y={y + 14} anchor="start" size={13} weight={700}>{name}</Label><Note x={8} y={y + 31} anchor="start">{extra}</Note>
        <Cell x={112} y={y} w={52} h={34} tone={tone.ack}>bay</Cell><Cell x={168} y={y} w={52} h={34} tone={tone.limit} mono>{filter.at(-1)}</Cell>
        <Cell x={248} y={y} w={52} h={34} tone={tone.message}>bay</Cell><Cell x={304} y={y} w={40} h={34} tone={tone.machine} dash="3 4" />
        {matches ? <Tick x={372} y={y + 17} /> : <Cross x={372} y={y + 17} />}</g>;
    })}
    <Note x={284} y={206}>nothing left for the wildcard</Note>
  </>;
}

function FilterThenPermission() {
  return <>
    <Cell x={8} y={40} w={118} h={34} tone={tone.message}>station-07 raw</Cell><Arrow x1={128} y1={57} x2={158} y2={57} color={tone.message} />
    <Region x={162} y={14} w={104} h={164} label="broker" />
    <Cell x={172} y={40} w={84} h={34} tone={tone.ack}>filter fits</Cell><Tick x={214} y={90} />
    <Padlock x={214} y={118} tone={tone.limit} /><Note x={214} y={150}>who may read</Note><Note x={214} y={166}>raw data?</Note>
    <Arrow x1={268} y1={57} x2={304} y2={57} color={tone.message} /><Cell x={308} y={40} w={84} h={34} tone={tone.work}>quality</Cell>
    <Wire d="M268 138H292" tone={tone.fault} dash="5 4" /><Cross x={300} y={138} /><Cell x={312} y={121} w={80} h={34} tone={tone.machine} dash="4 3">public</Cell>
    <Note x={200} y={204}>Both filters match. Only one is allowed.</Note>
  </>;
}

function FourTopologies() {
  const caption = (x, y, title, line) => <><Label x={x} y={y} anchor="start" size={13} weight={700}>{title}</Label><Note x={x} y={y + 114} anchor="start">{line}</Note></>;
  return <>
    <path d="M200 8V276M8 142H392" stroke={c.line} />
    {caption(8, 18, 'Work queue', 'done work disappears')}
    <Slots x={8} y={52} w={30} items={['m4', 'm3', 'm2']} tone={tone.stored} mono /><Arrow x1={100} y1={65} x2={126} y2={65} color={tone.message} /><Cell x={130} y={52} w={56} tone={tone.work}>m1</Cell><Note x={158} y={96}>worker</Note>
    {caption(212, 18, 'Topic', 'a copy for each purpose')}
    <Cell x={212} y={58} w={42} tone={tone.message} mono>m1</Cell>{[42, 74].map((y, index) => <g key={y}><Arrow x1={256} y1={71} x2={296} y2={y + 13} color={tone.message} /><Slots x={300} y={y} w={40} items={['m1']} tone={tone.stored} mono /><Note x={350} y={y + 18} anchor="start">{['alerts', 'disk'][index]}</Note></g>)}
    {caption(8, 160, 'Partitioned log', 'readers move, records stay')}
    <Slots x={8} y={198} w={34} items={['0', '1', '2', '3', '4']} tone={tone.stored} mono /><Pointer x={93} y={196} length={12} tone={tone.work} label="A" /><Pointer x={161} y={196} length={12} tone={tone.ack} label="B" />
    {caption(212, 160, 'Peers', 'nobody in the middle')}
    <Cell x={212} y={196} w={62} h={32} tone={tone.work}>depth</Cell><Cell x={330} y={196} w={62} h={32} tone={tone.work}>position</Cell>
    <Arrow x1={276} y1={206} x2={326} y2={206} color={tone.message} /><Arrow x1={328} y1={219} x2={278} y2={219} color={tone.message} />
  </>;
}

function QueueForgetsLogKeeps() {
  return <>
    <Head y={16}>Queue after three jobs are done</Head>
    <Slots x={96} y={28} w={44} items={[...['0', '1', '2'].map(label => ({ label, dash: '3 4', tone: tone.machine })), '3', '4', '5']} tone={tone.stored} mono /><Note x={162} y={72}>gone</Note><Note x={294} y={72}>waiting</Note>
    <Rule y={90} />
    <Head y={112}>Log after two groups have read</Head>
    <Slots x={96} y={154} w={44} items={['0', '1', '2', '3', '4', '5']} tone={tone.stored} mono />
    <Pointer x={250} y={152} tone={tone.work} label="alerts" /><Pointer x={118} y={152} tone={tone.ack} label="rebuild" />
    <Note x={228} y={200}>All six can still be read again.</Note>
  </>;
}

function VesselWithoutShore() {
  return <>
    <Region x={8} y={18} w={250} h={176} label="survey vessel" />
    <Cell x={22} y={44} w={78} h={34} tone={tone.work}>depth</Cell><Cell x={164} y={44} w={82} h={34} tone={tone.work}>position</Cell>
    <Arrow x1={102} y1={54} x2={160} y2={54} color={tone.message} /><Arrow x1={162} y1={68} x2={104} y2={68} color={tone.message} /><Label x={131} y={98} size={13} tone={tone.ack}>still talking</Label>
    <Arrow x1={205} y1={80} x2={205} y2={130} color={tone.message} dashed="5 4" />
    <Slots x={112} y={134} w={33} items={['r1', 'r2', 'r3', 'r4']} tone={tone.stored} mono /><Note x={178} y={180}>disk buffer</Note>
    <Wire d="M260 147H296" tone={tone.fault} dash="5 4" /><Cross x={308} y={147} /><Device kind="server" x={356} y={147} tone={tone.machine} label="shore broker" muted />
    <Label x={312} y={122} size={13} tone={tone.fault}>no link</Label>
  </>;
}

export default {
  'routing-orientation': [212, RoutesByName], 'stable-route': [248, StableRoute],
  'queues-and-topics': [226, ThreePurposes], 'workers-share': [192, WorkersShare], 'away-for-an-hour': [222, AwayForAnHour],
  'topic-routing': [256, LevelByLevel], 'zero-or-more': [214, ZeroOrMore], 'filter-then-permission': [214, FilterThenPermission],
  'brokers-and-brokerless': [284, FourTopologies], 'queue-forgets-log-keeps': [210, QueueForgetsLogKeeps], 'vessel-without-shore': [204, VesselWithoutShore],
};
