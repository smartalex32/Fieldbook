import React from 'react';
import {
  Arrow, c, Cell, Cross, Head, Label, Lanes, Note, Page, Region, Rule, Slots, Tick, tone, Wire,
} from '../parts.jsx';

function FourFates() {
  const rows = [
    ['lost', [{ at: 8, arrive: 40, label: 'm1', lost: true }]], ['late', [{ at: 8, arrive: 84, label: 'm1' }]],
    ['twice', [{ at: 8, arrive: 26, label: 'm1' }, { at: 46, arrive: 64, label: 'm1' }]], ['swapped', [{ at: 8, arrive: 72, label: 'm1', along: 0.55, side: 'left' }, { at: 34, arrive: 48, label: 'm2', along: 0.35, dy: 2 }]],
  ];
  return rows.map(([name, messages], index) => {
    const [x, y] = [index % 2 * 204, 14 + Math.floor(index / 2) * 116];
    return <g key={name}>
      <Label x={x + 10} y={y + 4} anchor="start" size={13} weight={700}>{name}</Label>
      <Lanes x={x + 58} w={130} y={y + 28} gap={50} foot={0} lanes={[{ name: 'Station' }, { name: 'Centre' }]} domain={[0, 100]}
        messages={messages.map(message => ({ from: 0, to: 1, tone: tone.message, ...message }))} />
    </g>;
  });
}

function HopsAndEffect() {
  return <>
    {[['station', 8], ['gateway', 118], ['broker', 228]].map(([name, x]) => <Cell key={name} x={x} y={58} w={64} h={34} tone={tone.machine}>{name}</Cell>)}
    <Page x={326} y={46} w={66} h={58} tone={tone.stored} strong title="saved" lines={['1.6 m']} />
    {[[74, 114, 'hop 1'], [184, 224, 'hop 2'], [294, 322, 'hop 3']].map(([from, to, name]) => <g key={name}><Arrow x1={from} y1={69} x2={to} y2={69} color={tone.message} /><Arrow x1={to} y1={83} x2={from} y2={83} color={tone.ack} width={1.8} /><Label x={(from + to) / 2} y={41} size={13}>{name}</Label></g>)}
    <path d="M10 122v10H392v-10" fill="none" stroke={tone.limit} strokeWidth="2" /><Label x={201} y={152} size={13} tone={tone.limit}>end to end: is the reading in the database?</Label>
    <Note x={201} y={16}>Each acknowledgement covers one hop.</Note>
  </>;
}

function CrashEitherSide() {
  const row = (y, title, crash, saved) => <g key={title}>
    <Head y={y}>{title}</Head>
    <Lanes y={y + 28} gap={48} foot={0} lanes={[{ name: 'Broker' }, { name: 'Worker', down: [[crash]] }]} domain={[0, 100]} x={64} w={246}
      messages={[{ from: 0, to: 1, at: 6, arrive: 20, label: 'E17', tone: tone.message }]} marks={[{ at: 88, lanes: [0, 0] }]}
      events={saved ? [{ lane: 1, at: 36, label: 'saved', tone: tone.stored, below: true }] : []} />
    <Label x={322} y={y + 33} anchor="start" size={13} tone={tone.limit}>no answer</Label><Label x={322} y={y + 81} anchor="start" size={13} tone={saved ? tone.stored : tone.fault}>{saved ? 'one row' : 'no row'}</Label>
  </g>;
  return <>{row(16, 'Crash before saving', 38, false)}<Rule y={122} />{row(146, 'Crash after saving', 54, true)}</>;
}

/** MQTT packets of one publication on one hop, in the order of the specification. */
function QualityLadder() {
  const groups = [['QoS 0', [['PUBLISH', 1]]], ['QoS 1', [['PUBLISH', 1], ['PUBACK', 0]]], ['QoS 2', [['PUBLISH', 1], ['PUBREC', 0], ['PUBREL', 1], ['PUBCOMP', 0]]]];
  let y = 46;
  return <>
    <Label x={118} y={18} weight={700} size={13}>Sender</Label><Label x={344} y={18} weight={700} size={13}>Receiver</Label>
    <path d="M118 26V290M344 26V290" stroke={tone.machine} strokeWidth="2" />
    {groups.map(([name, packets], group) => {
      const top = y;
      const drawn = packets.map(([packet, forward], index) => {
        const at = top + index * 30;
        return <g key={packet}><Arrow x1={forward ? 120 : 342} y1={at} x2={forward ? 342 : 120} y2={at + 8} color={forward ? tone.message : tone.ack} width={2.2} /><Label x={231} y={at - 1} size={13} mono weight={550}>{packet}</Label></g>;
      });
      y += packets.length * 30 + 16;
      return <g key={name}><Label x={8} y={top + 9} anchor="start" size={13} weight={700}>{name}</Label><Note x={8} y={top + 26} anchor="start">{['no answer', 'may repeat', 'no repeat'][group]}</Note>{drawn}{group < 2 && <Rule y={y - 12} />}</g>;
    })}
  </>;
}

function TwoAcknowledgements() {
  return <Lanes lanes={[{ name: 'Gateway' }, { name: 'Broker' }, { name: 'Forecast', down: [[4, 58]] }]} y={34} gap={64} foot={34} domain={[0, 100]}
    messages={[{ from: 0, to: 1, at: 4, arrive: 14, label: 'E17', tone: tone.message, along: 0.35 }, { from: 1, to: 0, at: 20, arrive: 30, label: 'confirm', tone: tone.ack }, { from: 1, to: 2, at: 60, arrive: 68, label: 'E17', tone: tone.message, side: 'left' }, { from: 2, to: 1, at: 84, arrive: 94, label: 'done', tone: tone.ack, side: 'left', along: 0.55 }]}
    spans={[{ lane: 1, from: 16, to: 92, tone: tone.stored }]} events={[{ lane: 2, at: 80, label: 'used', tone: tone.work, below: true }]}>
    {(px, laneY) => <><Label x={px(40)} y={laneY(1) + 5} size={13} halo="none">stored</Label><Label x={px(30)} y={laneY(0) - 14} size={13} tone={tone.ack}>broker has it</Label><Label x={px(28)} y={laneY(2) + 22} size={13} tone={tone.fault}>worker down</Label></>}
  </Lanes>;
}

function SettledAndForgotten() {
  const states = [['sent', '#5 waiting', '#5 received'], ['disposition: accepted', '#5 accepted', '#5 accepted'], ['settled', 'forgotten', 'forgotten']];
  return <>
    <Label x={72} y={18} size={13} weight={700}>Sender remembers</Label><Label x={326} y={18} size={13} weight={700}>Receiver remembers</Label>
    {states.map(([name, left, right], index) => {
      const y = 30 + index * 60;
      const gone = index === 2;
      return <g key={name}><Cell x={12} y={y} w={120} h={34} tone={gone ? tone.machine : tone.stored} dash={gone ? '4 3' : undefined}>{left}</Cell><Cell x={266} y={y} w={120} h={34} tone={gone ? tone.machine : tone.stored} dash={gone ? '4 3' : undefined}>{right}</Cell>
        <Arrow x1={index === 1 ? 262 : 136} y1={y + 24} x2={index === 1 ? 136 : 262} y2={y + 24} color={index === 1 ? tone.ack : tone.message} /><Label x={199} y={y + 14} size={13}>{index === 1 ? 'accepted' : name}</Label></g>;
    })}
  </>;
}

function AttemptsAndEffects() {
  const rows = [['At most once', ['lost'], 0, 'one try, then give up'], ['At least once', ['ok', 'again'], 2, 'repeats until acknowledged'], ['With a stable key', ['ok', 'known'], 1, 'repeats, but one effect']];
  return <>
    <Note x={200} y={16}>Deliveries of E17</Note><Note x={338} y={16}>Alerts sent</Note>
    {rows.map(([name, tries, effects, why], index) => {
      const y = 30 + index * 62;
      return <g key={name}><Label x={8} y={y + 16} anchor="start" size={13} weight={700}>{name}</Label><Note x={8} y={y + 48} anchor="start">{why}</Note>
        {tries.map((result, item) => <g key={item}><Cell x={148 + item * 58} y={y} w={50} h={28} tone={result === 'lost' ? tone.fault : tone.message} dash={result === 'lost' ? '4 3' : undefined} mono>E17</Cell>{result === 'lost' && <Cross x={212} y={y + 14} />}</g>)}
        {Array.from({ length: effects }, (_, item) => <Cell key={item} x={(effects === 2 ? 292 : 317) + item * 50} y={y} w={42} h={28} strong tone={item ? tone.fault : tone.stored}>{item + 1}</Cell>)}{!effects && <Cell x={317} y={y} w={42} h={28} dash="4 3" tone={tone.fault}>0</Cell>}
        {index < 2 && <Rule y={y + 56} />}</g>;
    })}
  </>;
}

const drops = (y, times, color) => times.map(([row, at], index) => <circle key={index} cx={94 + at * 34} cy={y + row * 20} r="5.5" fill={color} />);
function SpreadTheRetries() {
  const starts = [0, 1, 3, 7];
  const spread = [[0, 0], [0, 0.7], [0, 2.9], [0, 6.1], [1, 0], [1, 1.3], [1, 2.4], [1, 7.4], [2, 0], [2, 0.9], [2, 3.5], [2, 5.3]];
  const chart = (y, title, points, color) => <g key={title}>
    <Head y={y}>{title}</Head>
    {[0, 1, 2].map(row => <g key={row}><path d={`M94 ${y + 24 + row * 20}H374`} stroke={c.line} /><Note x={84} y={y + 28 + row * 20} anchor="end">{['gateway A', 'gateway B', 'gateway C'][row]}</Note></g>)}
    {drops(y + 24, points, color)}
  </g>;
  return <>
    {starts.slice(1).map(at => <rect key={at} x={94 + at * 34 - 9} y="26" width="18" height="62" rx="6" fill={tone.fault} fillOpacity=".12" stroke={tone.fault} strokeDasharray="3 3" />)}
    {chart(16, 'Waits of 1, 2 and 4 s: every retry collides', starts.flatMap(at => [0, 1, 2].map(row => [row, at])), tone.fault)}
    <Rule y={102} />{chart(124, 'The same waits with jitter', spread, tone.message)}
    {[0, 1, 3, 7].map(at => <Note key={at} x={94 + at * 34} y={210} mono>{at}</Note>)}<Note x={234} y={230}>seconds after the broker failed</Note>
  </>;
}

function SetOrAdd() {
  const row = (y, title, request, values, good) => <g key={title}><Head y={y}>{title}</Head>
    {values.map((value, index) => <g key={index}><Cell x={24 + index * 136} y={y + 14} w={78} h={36} tone={index === 2 && !good ? tone.fault : tone.stored} strong={index > 0}>{value}</Cell>
      {index < 2 && <><Arrow x1={104 + index * 136} y1={y + 32} x2={156 + index * 136} y2={y + 32} color={tone.message} /><Label x={130 + index * 136} y={y + 66} size={13} mono>{request}</Label></>}</g>)}
    {good ? <Tick x={388} y={y + 32} /> : <Cross x={388} y={y + 32} size={5} />}</g>;
  return <>{row(16, 'Set to a value: safe to repeat', 'set 1.6', ['1.4 m', '1.6 m', '1.6 m'], true)}<Rule y={96} />{row(118, 'Add to a count: a repeat shows', 'add 1', ['4 alerts', '5 alerts', '6 alerts'], false)}<Note x={200} y={210}>The second request is the same one, sent again.</Note></>;
}

function OneTransaction() {
  return <>
    <Cell x={8} y={66} w={58} h={34} tone={tone.message} strong mono>E17</Cell><Arrow x1={68} y1={83} x2={100} y2={83} color={tone.message} />
    <Region x={104} y={18} w={198} h={136} label="one transaction" tone={tone.stored} dash="0" />
    <Note x={118} y={48} anchor="start">inbox</Note><Slots x={118} y={56} w={56} items={['E15', 'E16', { label: 'E17', strong: true }]} tone={tone.stored} mono />
    <Note x={118} y={106} anchor="start">alerts to send</Note><Cell x={118} y={114} w={168} h={28} strong tone={tone.stored}>flood at station-07</Cell>
    <Arrow x1={306} y1={84} x2={340} y2={84} color={tone.ack} /><Label x={368} y={80} size={13} tone={tone.ack}>then</Label><Label x={366} y={97} size={13} tone={tone.ack}>done</Label>
    <Note x={200} y={180}>Both rows are saved, or neither is.</Note>
  </>;
}

function RaceForTheKey() {
  const pair = (y, title, second, good) => <g key={title}><Head y={y}>{title}</Head>
    <Lanes x={72} w={236} y={y + 26} gap={40} foot={0} lanes={[{ name: 'Worker 1' }, { name: 'Worker 2' }]} domain={[0, 100]}
      spans={good ? [] : [{ lane: 0, from: 4, to: 42, tone: tone.machine, label: 'look: none' }, { lane: 1, from: 14, to: 52, tone: tone.machine, label: 'look: none' }]}
      events={[{ lane: 0, at: good ? 20 : 62, label: 'insert', tone: tone.stored }, { lane: 1, at: good ? 30 : 76, label: second, tone: good ? tone.limit : tone.fault, below: true, anchor: 'middle' }]} />
    <Label x={322} y={y + 50} anchor="start" size={13} tone={good ? tone.ack : tone.fault}>{good ? '1 alert' : '2 alerts'}</Label></g>;
  return <>{pair(16, 'Look first, then insert', 'insert', false)}<Rule y={112} />{pair(134, 'Unique key: the insert decides', 'refused, key exists', true)}</>;
}

function RememberLongEnough() {
  const px = day => 24 + day * 50;
  return <>
    <rect x={px(6)} y="50" width="50" height="34" fill={tone.stored} fillOpacity=".25" stroke={tone.stored} strokeWidth="2" /><Label x={px(6.5)} y={42} size={13} tone={tone.stored}>keys kept: 24 h</Label>
    <rect x={px(0)} y="96" width="350" height="34" fill={tone.message} fillOpacity=".1" stroke={tone.message} strokeWidth="2" /><Label x={px(3.5)} y={118} size={13} halo="none">replay of seven days</Label>
    <path d={`M${px(0)} 144H${px(7)}`} stroke={tone.machine} strokeWidth="1.6" />{[0, 1, 2, 3, 4, 5, 6, 7].map(day => <Note key={day} x={px(day)} y={162} mono>{day}</Note>)}<Note x={px(3.5)} y={182}>day</Note>
    <Label x={px(3)} y={72} size={13} tone={tone.fault}>keys forgotten: these look new</Label>
  </>;
}

function BadOrBusy() {
  const attempts = (y, results) => results.map((ok, index) => <g key={index}><Cell x={98 + index * 52} y={y} w={40} h={30} tone={ok ? tone.ack : tone.fault}>{index + 1}</Cell>{ok ? <Tick x={118 + index * 52} y={y + 44} /> : <Cross x={118 + index * 52} y={y + 44} />}</g>);
  return <>
    <Head y={16}>The database restarts for 30 s</Head>
    <Cell x={8} y={34} w={74} h={34} tone={tone.message} mono>31.4</Cell>{attempts(36, [false, false, true])}<Arrow x1={248} y1={51} x2={286} y2={51} color={tone.ack} /><Cell x={290} y={34} w={102} h={34} tone={tone.stored} strong>saved</Cell>
    <Rule y={104} />
    <Head y={126}>The reading is not a number</Head>
    <Cell x={8} y={144} w={74} h={34} tone={tone.message} mono>“n/a”</Cell>{attempts(146, [false, false, false])}<Arrow x1={248} y1={161} x2={286} y2={161} color={tone.fault} />
    <Page x={290} y={132} w={102} h={70} tone={tone.fault} strong title="dead letter" lines={['E20', 'not a number']} />
  </>;
}

function TooLateToAct() {
  const px = minute => 78 + minute * 24;
  return <>
    <Label x={px(0)} y={22} size={13}>sent</Label><Label x={px(5)} y={22} size={13} tone={tone.limit}>expires</Label><Label x={px(10)} y={22} size={13}>arrives</Label>
    <rect x={px(0)} y="42" width={px(5) - px(0)} height="30" fill={tone.ack} fillOpacity=".2" stroke={tone.ack} strokeWidth="1.8" /><rect x={px(5)} y="42" width={px(12) - px(5)} height="30" fill={tone.fault} fillOpacity=".06" stroke={tone.fault} strokeDasharray="4 3" />
    <Label x={px(2.5)} y={62} size={13} halo="none">useful</Label><Label x={px(7.2)} y={62} size={13} halo="none">too old</Label>
    <path d={`M${px(5)} 30V82`} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="5 4" /><path d={`M${px(10)} 30V82`} stroke={c.ink} strokeWidth="2" />
    <Label x={70} y={62} anchor="end" size={13} weight={700}>open valve</Label>
    {[0, 5, 10].map(minute => <Note key={minute} x={px(minute)} y={98} mono>{minute}</Note>)}<Note x={px(6)} y={118}>minutes</Note>
    <Cell x={78} y={134} w={288} h={32} tone={tone.fault}>do not run it; ask for a fresh command</Cell>
  </>;
}

function FixThenRedrive() {
  return <>
    <Slots x={8} y={38} w={44} h={30} items={['E20', 'E31', 'E44']} tone={tone.fault} mono /><Note x={74} y={26}>dead letters</Note>
    <Arrow x1={144} y1={53} x2={174} y2={53} color={tone.limit} />
    <Page x={178} y={20} w={116} h={84} tone={tone.limit} title="operator" lines={['cause fixed?', 'still useful?', 'same ID kept?']} />
    <Arrow x1={296} y1={53} x2={326} y2={53} color={tone.message} /><Cell x={330} y={38} w={62} h={30} tone={tone.message} mono strong>E31</Cell><Note x={361} y={86}>goes back</Note>
    <Wire d="M30 72V132H176M118 72V132" tone={tone.machine} dash="4 3" /><Note x={184} y={136} anchor="start">E20 and E44 stay for now</Note>
  </>;
}

export default {
  'delivery-orientation': [220, FourFates], 'hops-and-effect': [164, HopsAndEffect], 'crash-either-side': [246, CrashEitherSide],
  'acknowledgement-scope': [296, QualityLadder], 'two-acknowledgements': [210, TwoAcknowledgements], 'settled-and-forgotten': [194, SettledAndForgotten],
  'retries-and-duplicates': [214, AttemptsAndEffects], 'spread-the-retries': [240, SpreadTheRetries],
  'idempotent-consumers': [222, SetOrAdd], 'one-transaction': [192, OneTransaction], 'race-for-the-key': [224, RaceForTheKey], 'remember-long-enough': [192, RememberLongEnough],
  'dead-letters-and-expiry': [212, BadOrBusy], 'too-late-to-act': [178, TooLateToAct], 'fix-then-redrive': [150, FixThenRedrive],
};
