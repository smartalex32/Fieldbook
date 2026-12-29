import React from 'react';
import { Arrow, Box, c, Cell, Cross, Curve, Device, FigurePlot, Head, Label, Note, Rule, Slots, Tick, tone } from '../parts.jsx';

function SpendTheBudget() {
  const px = value => 20 + value * 1.44;
  const parts = [[0, 30, tone.work, '30'], [30, 130, tone.request, 'try 1: 100'], [130, 150, tone.limit, '20'], [150, 250, tone.request, 'try 2: 100']];
  return <>
    <Head x={20} y={16}>A 250 ms deadline, spent in order</Head>
    {parts.map(([from, to, colour, label]) => <Cell key={from} x={px(from)} y={52} w={px(to) - px(from)} h={36} tone={colour} strong>{label}</Cell>)}
    <Label x={px(15)} y={44} size={13}>gateway</Label><Label x={px(140)} y={44} size={13}>pause</Label>
    <path d={`M${px(250)} 38V176`} stroke={tone.fault} strokeWidth="2.4" strokeDasharray="6 4" /><Label x={388} y={32} anchor="end" size={13} tone={tone.fault}>deadline</Label>
    {[[0, 250], [30, 220], [150, 100]].map(([at, left], index) => { const y = 116 + index * 26; return <g key={at}><path d={`M${px(at)} ${y - 6}v12M${px(at)} ${y}H${px(250)}`} stroke={tone.machine} strokeWidth="1.6" /><Label x={px(at) + 8} y={y - 6} anchor="start" size={13} mono>{left} left</Label></g>; })}
    {[0, 50, 100, 150, 200, 250].map(tick => <Note key={tick} x={px(tick)} y={194} mono>{tick}</Note>)}<Note x={px(125)} y={214}>milliseconds since the reader pressed the button</Note>
  </>;
}

function RetryTree() {
  const x = (row, index) => 84 + (index + 0.5) * 304 / 3 ** row;
  return <>
    {[['reader', 1], ['gateway', 3], ['holds', 9], ['database', 27]].map(([name, count], row) => <g key={name}>
      <Label x={8} y={34 + row * 62} anchor="start" size={13} weight={700}>{name}</Label><Note x={8} y={51 + row * 62} anchor="start">{count === 1 ? '1 call' : count + ' calls'}</Note>
      {row > 0 && Array.from({ length: count }, (_, index) => <line key={index} x1={x(row - 1, Math.floor(index / 3))} y1={34 + (row - 1) * 62} x2={x(row, index)} y2={34 + row * 62} stroke={tone.request} strokeWidth={row === 3 ? 1.2 : 1.8} />)}
    </g>)}
    {[1, 3, 9, 27].map((count, row) => Array.from({ length: count }, (_, index) => <circle key={row + '-' + index} cx={x(row, index)} cy={34 + row * 62} r={row === 3 ? 4.4 : 7} fill={row === 3 ? tone.fault : tone.request} stroke={c.plot} strokeWidth="1.4" />))}
  </>;
}

const attempts = { together: [0, 100, 300], spread: [[0, 60, 190], [0, 95, 330], [0, 30, 260], [0, 80, 245], [0, 45, 300], [0, 15, 225]] };
function SpreadTheRetries() {
  const px = value => 70 + value * 0.88;
  const panel = (y, title, times) => <g key={title}>
    <Head y={y}>{title}</Head>
    {times.map((row, client) => <g key={client}><path d={`M${px(0)} ${y + 18 + client * 16}H${px(350)}`} stroke={c.grid} strokeWidth="1.4" />{row.map(at => <circle key={at} cx={px(at)} cy={y + 18 + client * 16} r="4.6" fill={at === 0 ? tone.machine : tone.request} stroke={c.plot} />)}</g>)}
    <Note x={60} y={y + 62} anchor="end">6 kiosks</Note>
  </g>;
  return <>
    {[0, 100, 200, 300].map(tick => <path key={tick} d={`M${px(tick)} 26V268`} stroke={c.grid} strokeWidth="1.2" />)}
    {panel(16, 'Longer pauses, all the same', Array(6).fill(attempts.together))}{panel(150, 'Longer pauses, plus jitter', attempts.spread)}
    {[0, 100, 200, 300].map(tick => <Note key={tick} x={px(tick)} y={286} mono>{tick}</Note>)}<Note x={px(150)} y={306}>milliseconds after the outage</Note>
  </>;
}

function BreakerHistory() {
  const calls = [[0, 1], [1, 1], [2, 0], [3, 0], [4, 0], [5, 2], [6, 2], [7, 2], [8, 2], [9, 1], [10, 1], [11, 1]];
  const px = index => 84 + index * 27;
  return <>
    <Label x={64} y={45} anchor="end" size={13} weight={700}>breaker</Label>
    {[[0, 5, 'closed', tone.reply], [5, 9, 'open', tone.fault], [9, 10, '', tone.limit], [10, 12, 'closed', tone.reply]].map(([from, to, name, colour]) => <Cell key={from} x={px(from) - 13} y={26} w={(to - from) * 27} h={28} tone={colour} strong>{name}</Cell>)}
    <Label x={px(9)} y={18} size={13} tone={tone.limit}>half-open</Label>
    <Label x={64} y={88} anchor="end" size={13} weight={700}>calls</Label>
    {calls.map(([index, result]) => <g key={index}>{result === 2 ? <><path d={`M${px(index)} 72V84`} stroke={tone.fault} strokeWidth="2" /><path d={`M${px(index) - 8} 86h16`} stroke={tone.fault} strokeWidth="3" /></> : <><Arrow x1={px(index)} y1={72} x2={px(index)} y2={132} color={tone.request} width={2} />{result ? <Tick x={px(index)} y={148} size={6} /> : <Cross x={px(index)} y={148} size={5.5} />}</>}</g>)}
    <Label x={64} y={152} anchor="end" size={13} weight={700}>service</Label>
    <Label x={px(6.5)} y={110} size={13} tone={tone.fault}>not sent on</Label>
    <Label x={px(3)} y={176} size={13} tone={tone.fault}>3 failures</Label><Label x={px(9)} y={176} size={13} tone={tone.limit}>1 test call</Label>
  </>;
}

function QueueFillsAndDrains() {
  return <FigurePlot x={52} y={34} w={332} h={150} xDomain={[0, 7]} yDomain={[0, 75]} xTicks={[0, 1, 2, 3, 4, 5, 6, 7]} yTicks={[0, 20, 40, 60]} xLabel="time (s)" yLabel="requests waiting">
    {(px, py) => <>
      <line x1={px(0)} x2={px(7)} y1={py(60)} y2={py(60)} stroke={tone.fault} strokeWidth="2" strokeDasharray="6 4" /><Label x={px(6.9)} y={py(60) - 8} anchor="end" size={13} tone={tone.fault}>full at 60</Label>
      <Curve px={px} py={py} tone={tone.limit} width={3} points={[[0, 0], [3, 60], [6, 0], [7, 0]]} />
      <Notes x={px(2.05)} y={py(20)} lines={['120 in, 100 out', '20 more each second']} /><Label x={px(4.9)} y={py(36)} anchor="start" size={13}>80 in, 100 out</Label>
    </>}
  </FigurePlot>;
}
const Notes = ({ x, y, lines }) => lines.map((line, index) => <Label key={line} x={x} y={y + index * 17} anchor="start" size={13}>{line}</Label>);

function SlowOrShed() {
  const queue = (y, count) => <Slots x={164} y={y} w={22} h={28} items={Array.from({ length: 5 }, (_, index) => ({ label: '', tone: index < count ? tone.limit : tone.machine, dash: index < count ? undefined : '3 3', strong: index < count }))} />;
  return <>
    <Head y={16}>Backpressure: the sender waits</Head>
    <Device kind="gateway" x={40} y={64} tone={tone.request} label="Gateway" size={13} /><Slots x={8} y={114} w={18} h={18} gap={3} items={Array(4).fill({ label: '', tone: tone.request })} /><Note x={98} y={128} anchor="start">held back here</Note>
    <Arrow x1={68} y1={52} x2={158} y2={52} color={tone.request} width={2.2} />{queue(46, 3)}<Arrow x1={280} y1={60} x2={330} y2={60} color={tone.work} width={2.2} /><Device kind="server" x={356} y={60} tone={tone.work} label="Worker" size={13} />
    <Arrow x1={158} y1={70} x2={68} y2={70} color={tone.reply} width={2.2} /><Label x={122} y={92} size={13} tone={tone.reply}>“send 2 more”</Label>
    <Rule y={148} />
    <Head y={172}>Load shedding: the extra work is refused</Head>
    <Device kind="gateway" x={40} y={220} tone={tone.request} label="Gateway" size={13} /><Arrow x1={68} y1={214} x2={158} y2={214} color={tone.request} width={2.2} />{queue(202, 5)}<Arrow x1={280} y1={216} x2={330} y2={216} color={tone.work} width={2.2} /><Device kind="server" x={356} y={216} tone={tone.work} label="Worker" size={13} />
    <Arrow x1={134} y1={222} x2={134} y2={252} color={tone.fault} width={2.2} /><Cross x={134} y={264} /><Label x={148} y={269} anchor="start" size={13} tone={tone.fault}>“full, try again in 5 s”</Label>
  </>;
}

function LoseOneZone() {
  const px = value => 92 + value * 1.55;
  const zones = (y, count) => Array.from({ length: 3 }, (_, index) => <Cell key={index} x={px(index * 60)} y={y} w={px(60) - px(0)} h={34} tone={index < count ? tone.work : tone.fault} dash={index < count ? undefined : '4 3'}>{index < count ? String(index + 1) : 'down'}</Cell>);
  return <>
    <Label x={82} y={54} anchor="end" size={13}>all zones</Label>{zones(32, 3)}<Label x={82} y={112} anchor="end" size={13}>one down</Label>{zones(90, 2)}
    <path d={`M${px(100)} 22V148`} stroke={tone.request} strokeWidth="2.6" /><Label x={px(100)} y={16} size={13} tone={tone.request}>100 requests/s to serve</Label>
    <path d={`M${px(100)} 138H${px(120)}M${px(120)} 130v16`} stroke={tone.reply} strokeWidth="3" /><Label x={px(120) + 8} y={143} anchor="start" size={13} tone={tone.reply}>20 spare</Label>
    <path d={`M${px(0)} 156H${px(180)}`} stroke={c.axis} strokeWidth="1.4" />{[0, 60, 120, 180].map(tick => <Note key={tick} x={px(tick)} y={174} mono>{tick}</Note>)}<Note x={px(90)} y={194}>requests per second</Note>
  </>;
}

function InFlight() {
  const px = value => 20 + value * 1.8;
  const gap = 1000 / 150;
  const bars = Array.from({ length: 19 }, (_, index) => index * gap);
  const cut = 100;
  return <>
    <Note x={20} y={18} anchor="start">one bar per request, from arrival to answer</Note>
    {bars.map((from, index) => { const inside = from <= cut && from + 80 > cut; return <rect key={index} x={px(from)} y={30 + index * 10} width={px(80) - px(0)} height="7" fill={inside ? tone.work : tone.machine} fillOpacity={inside ? 0.65 : 0.25} />; })}
    <path d={`M${px(cut)} 26V226`} stroke={tone.request} strokeWidth="2.6" /><Label x={px(cut) + 8} y={42} anchor="start" size={13} tone={tone.request}>12 inside at this moment</Label>
    <path d={`M20 228H384`} stroke={c.axis} strokeWidth="1.4" />{[0, 50, 100, 150, 200].map(tick => <Note key={tick} x={px(tick)} y={246} mono>{tick}</Note>)}<Note x={200} y={266}>milliseconds</Note>
    <Label x={20} y={212} anchor="start" size={13}>each stays 80 ms</Label>
  </>;
}

function KeepTheCore() {
  return <>
    <rect x="12" y="24" width="150" height="196" rx="10" fill={c.plot} stroke={tone.machine} strokeWidth="2.4" />
    <Label x={87} y={46} size={13} weight={700}>Kiosk</Label>
    <Cell x={26} y={58} w={122} h={36} tone={tone.reply}>search results</Cell><Cell x={26} y={106} w={122} h={36} tone={tone.reply} strong>hold a copy</Cell><Cell x={26} y={154} w={122} h={36} tone={tone.machine} dash="4 3">you may like…</Cell>
    <Device kind="database" x={336} y={56} tone={tone.limit} /><Arrow x1={310} y1={64} x2={168} y2={74} color={tone.limit} width={2.2} /><Label x={240} y={56} size={13}>copy, 40 s old</Label>
    <Device kind="database" x={336} y={122} tone={tone.stored} /><Arrow x1={168} y1={124} x2={310} y2={124} color={tone.request} width={2.2} /><Label x={240} y={114} size={13}>always the owner</Label>
    <Device kind="server" x={336} y={188} tone={tone.fault} /><path d="M168 176H310" stroke={tone.fault} strokeWidth="2" strokeDasharray="5 4" /><Cross x={240} y={176} /><Label x={240} y={202} size={13} tone={tone.fault}>switched off</Label>
    <Note x={392} y={94} anchor="end">catalogue</Note><Note x={392} y={160} anchor="end">holds</Note><Note x={392} y={226} anchor="end">suggestions</Note>
  </>;
}

function FindAPod() {
  const pods = [['10.0.0.4', 'ready', tone.reply], ['10.0.0.7', 'ready', tone.reply], ['10.0.0.9', 'stopping', tone.fault]];
  return <>
    <Label x={8} y={24} anchor="start" size={13} weight={700}>Name</Label><Label x={132} y={24} anchor="start" size={13} weight={700}>Current list</Label><Label x={276} y={24} anchor="start" size={13} weight={700}>Running copies</Label>
    <Cell x={8} y={84} w={82} h={34} tone={tone.request} mono>catalogue</Cell><Cell x={8} y={154} w={82} h={34} tone={tone.machine}>Gateway</Cell><Arrow x1={49} y1={152} x2={49} y2={122} color={tone.request} width={2.2} /><Arrow x1={92} y1={101} x2={126} y2={101} color={tone.machine} width={2} />
    <rect x="130" y="40" width="100" height="122" rx="6" fill="none" stroke={tone.machine} strokeWidth="1.6" />
    {pods.map(([address, state, colour], index) => { const y = 48 + index * 52; return <g key={address}>
      {index < 2 && <><Cell x={138} y={y + 8} w={84} h={28} tone={tone.stored} mono>{address}</Cell><Arrow x1={232} y1={y + 22} x2={270} y2={y + 22} color={tone.request} width={2.2} /></>}
      <Box x={274} y={y} w={118} h={44} lines={[address, state]} tone={colour} size={13} dash={index === 2 ? '5 3' : undefined} /></g>; })}
    <path d="M49 188V212H333V206" fill="none" stroke={tone.fault} strokeWidth="2" strokeDasharray="5 4" /><Arrow x1={333} y1={212} x2={333} y2={200} color={tone.fault} width={2} />
    <Label x={190} y={230} size={13} tone={tone.fault}>an old connection still leads here</Label>
  </>;
}

function PickTheIdleOne() {
  const servers = [['A', 2], ['B', 5], ['C', 1]];
  return <>
    <Note x={8} y={18} anchor="start">example: requests each server is still working on</Note>
    {servers.map(([name, count], index) => { const y = 40 + index * 46; return <g key={name}><Label x={92} y={y + 19} anchor="end" size={13} weight={700}>{'Server ' + name}</Label>
      <Slots x={102} y={y} w={28} h={28} gap={3} items={Array.from({ length: count }, () => ({ label: '', tone: tone.work, strong: true }))} /></g>; })}
    <Arrow x1={330} y1={100} x2={266} y2={100} color={tone.fault} width={2.4} /><Label x={334} y={96} anchor="start" size={13} tone={tone.fault}>next in</Label><Label x={334} y={112} anchor="start" size={13} tone={tone.fault}>turn</Label>
    <Arrow x1={330} y1={146} x2={142} y2={146} color={tone.reply} width={2.4} /><Label x={334} y={142} anchor="start" size={13} tone={tone.reply}>least</Label><Label x={334} y={158} anchor="start" size={13} tone={tone.reply}>busy</Label>
  </>;
}

function ExpiryTogether() {
  const px = value => 72 + value * 3.9;
  const together = Array(6).fill(60);
  const spread = [50, 54, 58, 62, 66, 70];
  const panel = (y, title, ends) => <g key={title}><Head y={y}>{title}</Head>
    {ends.map((end, index) => <g key={index}><path d={`M${px(0)} ${y + 18 + index * 12}H${px(end)}`} stroke={tone.reply} strokeWidth="6" /><circle cx={px(end)} cy={y + 18 + index * 12} r="4.4" fill={tone.request} /></g>)}
    <Note x={62} y={y + 52} anchor="end">6 titles</Note></g>;
  return <>
    {panel(16, 'All kept for 60 s', together)}<Label x={px(62)} y={62} anchor="start" size={13} tone={tone.fault}>6 at once</Label>
    {panel(118, 'Kept for 50 to 70 s', spread)}<Label x={392} y={146} anchor="end" size={13} tone={tone.reply}>one by one</Label>
    <path d={`M${px(0)} 208H${px(80)}`} stroke={c.axis} strokeWidth="1.4" />{[0, 20, 40, 60, 80].map(tick => <Note key={tick} x={px(tick)} y={226} mono>{tick}</Note>)}<Note x={px(40)} y={246}>seconds since the cache was filled</Note>
  </>;
}

export default {
  'deadlines-and-retries': [224, SpendTheBudget],
  'retry-tree': [240, RetryTree],
  'backoff-jitter': [316, SpreadTheRetries],
  'breaker-history': [186, BreakerHistory],
  'backpressure-and-capacity': [234, QueueFillsAndDrains],
  'slow-or-shed': [280, SlowOrShed],
  'zone-headroom': [204, LoseOneZone],
  'in-flight': [276, InFlight],
  'discovery-and-degradation': [236, KeepTheCore],
  'find-a-pod': [240, FindAPod],
  'least-busy': [176, PickTheIdleOne],
  'expiry-together': [256, ExpiryTogether],
};
