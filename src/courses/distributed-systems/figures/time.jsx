import React from 'react';
import {
  Arrow, c, Cell, Cross, Curve, FigurePlot, Head, Label, Lanes, lanesHeight, Lines, Note, Rule, Slots, Tick, tone,
} from '../parts.jsx';

function DriftAndCorrection() {
  return <FigurePlot x={50} y={30} w={334} h={140} xDomain={[0, 180]} yDomain={[-0.6, 1.6]} xTicks={[0, 60, 120, 180]} yTicks={[[0, '0'], [0.6, '0.6'], [1.2, '1.2']]} xLabel="time since the first correction (s)" yLabel="clock is ahead by (ms)">
    {(px, py) => <>
      <line x1={px(0)} x2={px(180)} y1={py(0)} y2={py(0)} stroke={tone.reply} strokeWidth="2" strokeDasharray="6 4" />
      <Label x={px(150)} y={py(0) + 18} size={13} tone={tone.reply}>true time</Label>
      {[[0, 0], [60, 0.2], [120, -0.2]].map(([at, left]) => <g key={at}>
        <Curve px={px} py={py} tone={tone.request} points={[[at, left], [at + 60, left + 1.2]]} />
        {at > 0 && <Arrow x1={px(at)} y1={py(at === 60 ? 1.2 : 1.4)} x2={px(at)} y2={py(left)} color={tone.limit} width={2} dashed="4 3" />}
      </g>)}
      <Label x={px(4)} y={py(0.95)} anchor="start" size={13} tone={tone.request}>drifts up</Label>
      <Label x={px(66)} y={py(1.42)} anchor="start" size={13} tone={tone.limit}>corrected</Label>
    </>}
  </FigurePlot>;
}

function UnequalPaths() {
  return <Lanes y={42} gap={78} foot={34} x={66} w={320} lanes={[{ name: 'Server' }, { name: 'Kiosk' }]} domain={[0, 50]} ticks={[0, 10, 20, 30, 40, 50]} unit="true time (ms)"
    messages={[{ from: 1, to: 0, at: 2, arrive: 12, label: '10 ms', tone: tone.request }, { from: 0, to: 1, at: 14, arrive: 44, label: '30 ms', tone: tone.reply }]}
    events={[{ lane: 1, at: 2, label: '2', below: true }, { lane: 0, at: 12, label: '12' }, { lane: 0, at: 14, label: '14', anchor: 'start', dx: 6 }, { lane: 1, at: 44, label: '44', below: true }]} />;
}

function StepBack() {
  const ruler = (y, title, start, end, colour, points) => <g key={title}>
    <Head y={y}>{title}</Head>
    <line x1="16" x2="384" y1={y + 34} y2={y + 34} stroke={colour} strokeWidth="2.4" />
    {points.map(([x, text]) => <g key={text}><path d={`M${x} ${y + 26}v16`} stroke={colour} strokeWidth="2.4" /><Label x={x} y={y + 59} size={13} mono>{text}</Label></g>)}
  </g>;
  return <>
    {ruler(16, 'Wall clock: moved back 1 s during the request', 0, 0, tone.fault, [[60, '10:00:05.000'], [330, '10:00:04.120']])}
    <path d="M200 40l12 20M212 40l12 20" stroke={tone.fault} strokeWidth="2.4" />
    <Label x={200} y={96} size={13} tone={tone.fault}>end − start = −880 ms</Label>
    <Rule y={110} />
    {ruler(132, 'Monotonic clock: only ever counts up', 0, 0, tone.reply, [[60, '73 400 ms'], [330, '73 520 ms']])}
    <Label x={200} y={212} size={13} tone={tone.reply}>end − start = 120 ms</Label>
  </>;
}

/** Interval bars on one time axis, labelled with their centre and bound. */
function Intervals() {
  const px = value => 60 + (value - 92) * 14.5;
  const bar = (y, name, centre, bound, colour) => <g key={name + y}>
    <Label x={46} y={y + 5} anchor="end" size={13} weight={700}>{name}</Label>
    <rect x={px(centre - bound)} y={y - 9} width={px(centre + bound) - px(centre - bound)} height="18" rx="3" fill={colour} fillOpacity=".25" stroke={colour} strokeWidth="1.8" />
    <circle cx={px(centre)} cy={y} r="4.6" fill={colour} />
  </g>;
  return <>
    <Head y={16}>They overlap from 102 to 104, so the order is open</Head>
    <rect x={px(102)} y="28" width={px(104) - px(102)} height="64" fill={tone.limit} fillOpacity=".35" />
    {bar(44, 'A', 100, 4, tone.request)}{bar(76, 'B', 106, 4, tone.work)}
    <Rule y={106} />
    <Head y={128}>A gap from 104 to 106, so A came first</Head>
    {bar(156, 'A', 100, 4, tone.request)}{bar(188, 'B', 110, 4, tone.work)}
    <path d={`M${px(104)} 142V200M${px(106)} 142V200`} stroke={tone.reply} strokeWidth="1.8" strokeDasharray="4 3" />
    <path d={`M56 212H392`} stroke={c.axis} />
    {[94, 98, 102, 106, 110, 114].map(value => <Note key={value} x={px(value)} y={228} mono>{value}</Note>)}
    <Note x={224} y={246}>reference time (ms)</Note>
  </>;
}

const branchLanes = [{ name: 'East' }, { name: 'Central' }, { name: 'West' }, { name: 'North' }];
function CausalPath() {
  const path = tone.request;
  return <Lanes lanes={branchLanes} y={40} gap={62} foot={16} domain={[0, 100]}
    messages={[{ from: 0, to: 1, at: 26, arrive: 42, label: 'update', tone: path }, { from: 1, to: 2, at: 62, arrive: 78, label: 'alert', tone: path }]}
    spans={[]} events={[{ lane: 0, at: 8, label: 'logs it', tone: path }, { lane: 0, at: 26, tone: path, label: 'sends' }, { lane: 1, at: 42, tone: path, label: 'receives', below: true, dx: -6 }, { lane: 1, at: 62, tone: path, label: 'sends', dx: 6 },
      { lane: 2, at: 78, tone: path, label: 'receives', below: true }, { lane: 3, at: 54, tone: tone.work, hollow: true, label: 'counts its shelf' }]}>
    {(px, laneY) => <path d={`M${px(8)} ${laneY(0)}H${px(26)}M${px(42)} ${laneY(1)}H${px(62)}`} stroke={path} strokeWidth="5" />}
  </Lanes>;
}

function NoPathBetween() {
  return <Lanes lanes={[{ name: 'East' }, { name: 'North' }, { name: 'Auditor' }]} y={40} gap={64} foot={34} domain={[0, 10]} ticks={[0, 2, 4, 6, 8]} format={value => '10:0' + value} unit="wall time"
    messages={[{ from: 0, to: 2, at: 2, arrive: 6.4, tone: tone.machine, dash: '4 4' }, { from: 1, to: 2, at: 3, arrive: 8, tone: tone.machine, dash: '4 4' }]}
    events={[{ lane: 0, at: 2, tone: tone.request, label: 'e: count changed' }, { lane: 1, at: 3, tone: tone.work, hollow: true, label: 'n: count changed', anchor: 'start', dx: 44 },
      { lane: 2, at: 6.4, tone: tone.machine, label: 'hears e', below: true }, { lane: 2, at: 8, tone: tone.machine, label: 'hears n', below: true }]} />;
}

function CausalDelivery() {
  return <Lanes lanes={[{ name: 'A' }, { name: 'B' }, { name: 'C' }]} x={34} w={352} y={34} gap={70} foot={46} domain={[0, 100]}
    messages={[{ from: 0, to: 1, at: 8, arrive: 24, label: 'correction', side: 'left', along: 0.62 }, { from: 1, to: 2, at: 36, arrive: 50, label: 'new total', tone: tone.work, side: 'left', along: 0.6 },
      { from: 0, to: 2, at: 8, arrive: 78, tone: tone.request, label: 'the same correction, slower', along: 0.2 }]}
    spans={[{ lane: 2, from: 50, to: 78, tone: tone.limit, label: 'held back' }]}
    events={[{ lane: 2, at: 84, tone: tone.request, label: '1', below: true }, { lane: 2, at: 92, tone: tone.work, label: '2', below: true }]}>
    {(px, laneY) => <Note x={px(100)} y={laneY(2) + 40} anchor="end">C shows the correction, then the total</Note>}
  </Lanes>;
}

function TotalOrder() {
  const inbox = (y, name, order, good) => <g key={name + y}>
    <Label x={60} y={y + 18} anchor="end" size={13} weight={700}>{name}</Label>
    <Slots x={74} y={y} w={92} gap={6} items={order.map(text => ({ label: text, tone: text === 'price up' ? tone.request : tone.work }))} />
    {good !== undefined && (good ? <Tick x={296} y={y + 13} /> : <Cross x={296} y={y + 13} />)}
  </g>;
  return <>
    <Head y={16}>Each inbox is in order for its own senders</Head>
    {inbox(28, 'C', ['price up', 'copy gone'])}{inbox(60, 'D', ['copy gone', 'price up'], false)}
    <Note x={312} y={78} anchor="start">differs</Note>
    <Rule y={102} />
    <Head y={124}>Total order: every inbox agrees</Head>
    {inbox(136, 'C', ['copy gone', 'price up'])}{inbox(168, 'D', ['copy gone', 'price up'], true)}
    <Note x={312} y={186} anchor="start">the same</Note>
  </>;
}

function LamportReceive() {
  return <Lanes lanes={[{ name: 'A' }, { name: 'B' }]} x={34} w={352} y={40} gap={80} foot={20} domain={[0, 100]}
    messages={[{ from: 0, to: 1, at: 34, arrive: 58, label: 'carries 7' }]}
    events={[{ lane: 0, at: 14, label: '6', tone: tone.request }, { lane: 0, at: 34, label: '7', tone: tone.request }, { lane: 1, at: 18, label: '2', tone: tone.work, below: true }, { lane: 1, at: 38, label: '3', tone: tone.work, below: true },
      { lane: 1, at: 58, label: '8', tone: tone.reply, below: true }, { lane: 1, at: 80, label: '9', tone: tone.work, below: true }]}>
    {(px, laneY) => <Label x={px(100)} y={laneY(1) - 14} anchor="end" size={13}>8 = max(3, 7) + 1</Label>}
  </Lanes>;
}

function VectorMerge() {
  const row = (y, name, values, marks = [], colour = tone.work) => <g key={name}>
    <Label x={150} y={y + 20} anchor="end" size={13} weight={650}>{name}</Label>
    {values.map((value, index) => <Cell key={index} x={166 + index * 62} y={y} w={50} h={30} mono size={15} tone={colour} strong={marks.includes(index)}>{value}</Cell>)}
  </g>;
  return <>
    {['A', 'B', 'C'].map((name, index) => <Note key={name} x={191 + index * 62} y={16}>{name}</Note>)}
    {row(26, 'message from A', [2, 0, 0], [0], tone.request)}
    {row(66, 'B before', [0, 1, 0], [1])}
    {[0, 1, 2].map(index => <Arrow key={index} x1={191 + index * 62} y1={99} x2={191 + index * 62} y2={118} color={tone.machine} width={1.6} head={6} />)}
    {row(122, 'larger of each pair', [2, 1, 0], [], tone.limit)}
    <Arrow x1={253} y1={155} x2={253} y2={174} color={tone.machine} width={1.6} head={6} /><Label x={262} y={169} anchor="start" size={13}>+1 for B</Label>
    {row(178, 'B after', [2, 2, 0], [1], tone.reply)}
  </>;
}

function VectorCompare() {
  const pair = (x, title, left, right, names, note) => <g key={title}>
    <Head x={x + 92} anchor="middle" y={16}>{title}</Head>
    {[0, 1, 2].map(index => {
      const base = 150;
      const bx = x + 14 + index * 58;
      return <g key={index}>
        <rect x={bx} y={base - left[index] * 42 - 1} width="18" height={left[index] * 42 + 1} fill={tone.request} fillOpacity=".4" stroke={tone.request} strokeWidth="1.6" />
        <rect x={bx + 22} y={base - right[index] * 42 - 1} width="18" height={right[index] * 42 + 1} fill={tone.work} fillOpacity=".12" stroke={tone.work} strokeWidth="1.6" strokeDasharray="4 2" />
        <Note x={bx + 9} y={base - left[index] * 42 - 6} mono>{left[index]}</Note><Note x={bx + 31} y={base - right[index] * 42 - 6} mono>{right[index]}</Note>
        <Note x={bx + 20} y={base + 17}>{'ABC'[index]}</Note>
      </g>;
    })}
    <path d={`M${x + 6} 150h176`} stroke={c.axis} />
    <Label x={x + 92} y={190} size={13}>{note}</Label>
  </g>;
  return <>
    {pair(6, 'A’s send, B’s receive', [2, 0, 0], [2, 2, 0], [], 'never larger: before')}
    {pair(212, 'A’s send, C’s count', [2, 0, 0], [0, 0, 1], [], 'each larger once: neither')}
    <path d="M200 26V196" stroke={c.line} />
    <rect x="70" y="208" width="14" height="10" fill={tone.request} fillOpacity=".4" stroke={tone.request} /><Note x={90} y={218} anchor="start">A’s send</Note>
    <rect x="196" y="208" width="14" height="10" fill={tone.work} fillOpacity=".12" stroke={tone.work} strokeDasharray="4 2" /><Note x={216} y={218} anchor="start">the other event</Note>
  </>;
}

function RestartedIdentity() {
  return <Lanes lanes={[{ name: 'B', down: [[44, 58]] }]} x={34} w={352} y={70} foot={56} domain={[0, 100]}
    events={[{ lane: 0, at: 10, label: '[0,1,0]', tone: tone.work }, { lane: 0, at: 30, label: '[0,2,0]', tone: tone.work }, { lane: 0, at: 74, label: '[0,1,0]', tone: tone.fault }]}>
    {(px, laneY) => <>
      <Label x={px(51)} y={laneY(0) - 34} size={13} tone={tone.fault}>restart, count forgotten</Label>
      <path d={`M${px(74)} ${laneY(0) + 12}C${px(70)} ${laneY(0) + 42} ${px(16)} ${laneY(0) + 42} ${px(10)} ${laneY(0) + 12}`} fill="none" stroke={tone.fault} strokeWidth="1.8" strokeDasharray="4 4" />
      <Label x={px(42)} y={laneY(0) + 52} size={13} tone={tone.fault}>the same stamp for two events</Label>
    </>}
  </Lanes>;
}

export default {
  'physical-clocks': [228, DriftAndCorrection],
  'ntp-bias': [lanesHeight(2, { y: 42, gap: 78, foot: 34 }), UnequalPaths],
  'wall-and-monotonic': [224, StepBack],
  'clock-intervals': [256, Intervals],
  'happens-before': [40 + 62 * 3 + 20, CausalPath],
  'concurrent-events': [lanesHeight(3, { y: 40, gap: 64, foot: 34 }), NoPathBetween],
  'causal-delivery': [226, CausalDelivery],
  'total-order': [204, TotalOrder],
  'logical-clocks': [150, LamportReceive],
  'vector-merge': [218, VectorMerge],
  'vector-compare': [230, VectorCompare],
  'clock-identity': [134, RestartedIdentity],
};
