import React from 'react';
import { c, Cross, Tick } from '../../../components/lab/SystemFigure.jsx';
import { arrivals } from '../labs/streams.js';
import { transportTrace } from '../labs/models.js';
import { Bar, Bundle, Dot, Eye, Floor, Head, Lantern, Line, Ray, Scale, Screen, Span, Text, tone, Worker } from '../parts.jsx';

/** Two time lines: the copy that decides above, the other copy below. */
function Lanes({ at, from, to, ticks, top = 40, bottom = 130, names = ['decides', 'your screen'], label = 'ticks', format }) {
  return <g><Text x={8} y={top - 12} anchor="start" tone={tone.world}>{names[0]}</Text><Line from={[at(from), top]} to={[at(to), top]} tone={tone.world} /><Line from={[at(from), bottom]} to={[at(to), bottom]} tone={tone.view} /><Text x={8} y={bottom - 12} anchor="start" tone={tone.view}>{names[1]}</Text><Scale at={at} from={from} to={to} y={bottom + 34} ticks={ticks} label={label} format={format} /></g>;
}

function TwoCopies() {
  const x = value => 84 + value * 42;
  return <>
    <Lanes at={x} from={0} to={7} ticks={[0, 1, 2, 3, 4, 5, 6, 7]} top={44} bottom={118} />
    <Ray from={[x(1), 118]} to={[x(3), 46]} /><Ray from={[x(3), 44]} to={[x(5), 116]} /><Dot x={x(1)} y={118} tone={tone.view} /><Dot x={x(3)} y={44} /><Dot x={x(5)} y={118} tone={tone.good} />
    <Text x={x(1) + 4} y={141} anchor="start">you say “stop”</Text><Text x={x(3) + 8} y={32} anchor="start">it stops at tick 3</Text><Text x={x(5) + 10} y={106} anchor="start">you hear it</Text>
    <rect x={x(3)} y={114} width={x(5) - x(3)} height="8" fill={tone.bad} fillOpacity=".45" />
    <Text x={8} y={214} anchor="start" tone={tone.bad}>Red: the two copies show different places.</Text>
  </>;
}

function WaitOrGuess() {
  const x = value => 84 + value * 1.2;
  const row = (y, name, from, colour, extra) => <g><Head y={y - 12}>{name}</Head><Line from={[x(0), y + 12]} to={[x(240), y + 12]} tone={c.grid} /><Bar x={x(from)} y={y} w={x(240) - x(from)} h={24} tone={colour} strong /><Dot x={x(0)} y={y + 12} tone={tone.ask} /><Text x={x(180)} y={y + 17}>worker moves</Text>{extra}</g>;
  return <>
    {row(34, 'Wait for the answer', 120, tone.world, <Text x={x(60)} y={49} tone={tone.bad}>nothing happens</Text>)}{row(94, 'Guess at once', 0, tone.view, <Line from={[x(120), 88]} to={[x(120), 124]} tone={tone.good} width={3} />)}
    <Text x={x(120) + 6} y={136} anchor="start" tone={tone.good}>checked here</Text><Text x={76} y={51} anchor="end" tone={tone.ask}>press</Text><Text x={76} y={111} anchor="end" tone={tone.ask}>press</Text>
    <Scale at={x} from={0} to={240} y={150} ticks={[0, 120, 240]} format={value => value + ' ms'} label="there and back takes 120 ms here" />
  </>;
}

function PickPixel() {
  const s = 14; const world = ([a, b]) => [286 + (a - 10) * s, 92 - (b - 8) * s];
  return <>
    <Head y={18} tone={tone.view}>Screen, in pixels</Head><Screen x={10} y={30} w={160} h={118}><path d="M80 4V114M4 59H156" stroke={c.grid} strokeWidth="1.6" /><Dot x={80} y={59} r={3} tone={c.axis} /><Dot x={100} y={69} r={6} tone={tone.view} /><Text x={74} y={50} anchor="end">(320, 180)</Text><Text x={104} y={92}>(360, 200)</Text></Screen>
    <Head x={206} y={18} tone={tone.world}>World, in metres</Head><path d={[7, 8, 9, 10, 11, 12, 13].map(v => `M${world([v, 5])[0]} ${world([v, 5])[1]}V${world([v, 11.5])[1]}`).join('') + [5, 6, 7, 8, 9, 10, 11].map(v => `M${world([6, v])[0]} ${world([6, v])[1]}H${world([14, v])[0]}`).join('')} stroke={c.grid} strokeWidth="1.4" /><Dot x={world([10, 8])[0]} y={world([10, 8])[1]} r={3} tone={c.axis} /><Dot x={world([12, 7])[0]} y={world([12, 7])[1]} r={6} />
    <Text x={world([10, 8])[0] - 8} y={world([10, 8])[1] - 8} anchor="end">(10, 8)</Text><Text x={world([12, 7])[0] + 6} y={world([12, 7])[1] + 20} tone={tone.world}>(12, 7)</Text><Ray from={[174, 98]} to={[222, 98]} tone={tone.ask} />
    <Text x={8} y={176} anchor="start">40 pixels right ÷ 20 = 2 m. 20 pixels down ÷ 20 = 1 m down.</Text>
  </>;
}

function DeadZone() {
  const stick = (x, [dx, dy], name, colour) => <g><circle cx={x} cy={72} r="46" fill={tone.rest} fillOpacity=".07" stroke={c.axis} strokeWidth="2" /><circle cx={x} cy={72} r="13" fill={tone.bad} fillOpacity=".15" stroke={tone.bad} strokeDasharray="4 3" strokeWidth="1.8" />{Math.hypot(dx, dy) > 13 && <Ray from={[x, 72]} to={[x + dx, 72 + dy]} tone={tone.good} width={3} />}<Dot x={x + dx} y={72 + dy} r={6} tone={colour} /><Text x={x} y={138} tone={colour}>{name}</Text></g>;
  return <>{stick(70, [5, -4], 'at rest: ignored', tone.rest)}{stick(210, [30, -20], 'pushed: counts', tone.good)}<Text x={280} y={62} anchor="start" tone={tone.bad}>dashed: dead zone</Text><Text x={280} y={86} anchor="start">A stick never</Text><Text x={280} y={103} anchor="start">rests exactly in</Text><Text x={280} y={120} anchor="start">the middle.</Text></>;
}

function GestureOwner() {
  const hand = (x, y) => <circle cx={x} cy={y} r="9" fill={tone.ask} fillOpacity=".35" stroke={tone.ask} strokeWidth="2" />;
  const view = (x, inMenu) => <Screen x={x} y={14} w={168} h={120}><rect x="8" y="8" width="54" height="104" rx="4" fill={tone.view} fillOpacity=".14" stroke={tone.view} strokeWidth="1.6" />{[24, 44, 64, 84].map(y => <path key={y} d={`M16 ${y}h36`} stroke={tone.view} strokeWidth="3" strokeOpacity=".5" />)}<Worker x={128} ground={70} scale={0.9} /></Screen>;
  return <>
    {view(10)}{view(214)}{hand(44, 104)}<Ray from={[54, 100]} to={[130, 62]} /><Text x={94} y={156} tone={tone.view}>starts on the menu:</Text><Text x={94} y={173}>menu scrolls, map stays still</Text>
    {hand(300, 110)}<Ray from={[310, 104]} to={[356, 56]} /><Text x={298} y={156} tone={tone.world}>starts on the map:</Text><Text x={298} y={173}>map moves</Text>
  </>;
}

function RayPick() {
  return <>
    <Eye x={38} y={44} deg={-14} /><path d="M86 22V104" stroke={tone.view} strokeWidth="3" /><Floor x1={30} y={138} /><Line from={[44, 45]} to={[318, 113]} tone={tone.ask} width={2.6} /><Ray from={[318, 113]} to={[380, 128]} tone={c.grid} />
    <Lantern x={196} y={86} scale={1.5} /><Line from={[196, 98]} to={[196, 138]} tone={c.axis} /><Worker x={306} ground={138} scale={1.1} /><Dot x={184} y={80} tone={tone.rest} open /><Dot x={297} y={108} tone={tone.good} />
    <Text x={196} y={56}>1st: only decoration</Text><Text x={324} y={72} tone={tone.good}>2nd: a worker</Text><Text x={86} y={160} tone={tone.view}>tapped pixel</Text><Text x={306} y={160} tone={tone.good}>chosen</Text>
  </>;
}

function ReplayTrack() {
  const x = tick => 74 + tick * 48;
  const run = (y, name) => <g><Text x={62} y={y + 5} anchor="end">{name}</Text><Line from={[x(0), y]} to={[x(6), y]} tone={tone.world} />{[0, 1, 2, 3, 4, 5, 6].map(tick => <Dot key={tick} x={x(tick)} y={y} r={tick === 0 ? 8 : 5} />)}</g>;
  return <>
    {run(46, 'first run')}{run(150, 'replay')}{[[1, 'to 25'], [4, 'to 23']].map(([tick, name]) => <g key={tick}><Ray from={[x(tick), 98]} to={[x(tick), 56]} /><Ray from={[x(tick), 98]} to={[x(tick), 140]} /><rect x={x(tick) - 27} y={86} width="54" height="24" rx="12" fill={c.plot} stroke={tone.ask} strokeWidth="1.8" /><Text x={x(tick)} y={102.5}>{name}</Text></g>)}
    <Text x={x(0) - 8} y={22} anchor="start" tone={tone.world}>seed 7</Text><Text x={x(6)} y={102} tone={tone.good}>same end</Text><Line from={[x(6), 58]} to={[x(6), 84]} tone={tone.good} /><Line from={[x(6), 112]} to={[x(6), 138]} tone={tone.good} />
    <Text x={8} y={186} anchor="start">Kept: the start and each order with its tick. Not the way.</Text>
  </>;
}

function LostOrder() {
  const row = (y, name, kept) => <g><Head y={y - 48}>{name}</Head><Line from={[90, y]} to={[330, y]} tone={c.axis} />{[23, 24, 25].map((tile, k) => <g key={tile}><path d={`M${110 + k * 100} ${y - 5}v10`} stroke={c.axis} strokeWidth="2" /><Text x={110 + k * 100} y={y + 20} tone={c.muted}>{tile}</Text></g>)}<Worker x={210} ground={y} faint /><Worker x={kept ? 310 : 110} ground={y} tone={kept ? tone.good : tone.bad} /><Ray from={kept ? [228, y - 20] : [192, y - 20]} to={kept ? [292, y - 20] : [128, y - 20]} tone={kept ? tone.good : tone.bad} /></g>;
  return <>{row(68, 'The save kept the order', true)}{row(170, 'The save forgot it', false)}<Text x={8} y={216} anchor="start">Both pictures look the same until the next tick.</Text></>;
}

function SafeSwap() {
  const file = (x, y, name, colour, part = 1, dash) => <g><path d={`M${x} ${y}h34l12 12v44h-46Z`} fill={c.plot} stroke={colour} strokeWidth="2" strokeLinejoin="round" strokeDasharray={dash} />{Array.from({ length: Math.round(4 * part) }, (_, k) => <path key={k} d={`M${x + 8} ${y + 20 + k * 9}h28`} stroke={colour} strokeWidth="2.4" />)}<Text x={x + 23} y={y + 74}>{name}</Text></g>;
  return <>
    <Head y={18}>1. Write beside it</Head>{file(16, 30, 'good', tone.good)}{file(78, 30, 'new', tone.ask, 0.5, '4 3')}<Head x={150} y={18}>2. Check it</Head>{file(156, 30, 'good', tone.good)}{file(216, 30, 'new', tone.ask)}<Tick x={239} y={122} /><Head x={286} y={18}>3. Swap names</Head>{file(304, 30, 'good', tone.ask)}
    <Text x={8} y={152} anchor="start">Power fails in step 1 or 2: the old good file is still there.</Text>
  </>;
}

function StockAdds() {
  const x = value => 14 + value * 6; const row = (y, name, parts, total) => <g><Head y={y - 8}>{name}</Head>{parts.reduce((list, [count, colour, label]) => { const from = list.length ? list.at(-1).to : 0; return [...list, { from, to: from + count, colour, label }]; }, []).map(({ from, to, colour, label }) => <Bar key={from} x={x(from)} y={y} w={x(to) - x(from)} h={26} tone={colour} strong={label === 'stored'}>{to - from > 4 ? `${to - from} ${label}` : undefined}</Bar>)}<Text x={x(total) + 8} y={y + 18} anchor="start" tone={total === 57 ? tone.good : tone.bad}>{total}</Text></g>;
  return <>{row(32, 'A save that fits', [[39, tone.good, 'on patches'], [18, tone.stock, 'stored']], 57)}{row(96, 'A save that was damaged', [[39, tone.good, 'on patches'], [19, tone.stock, 'stored']], 58)}<Line from={[x(57), 20]} to={[x(57), 134]} tone={c.ink} dash="5 4" /><Text x={x(57)} y={152}>57 at the start</Text><Text x={8} y={176} anchor="start">One bundle too many, so the reader refuses the file.</Text></>;
}

const sent = arrivals({ count: 7, every: 100, delay: 80, jitter: 90 });
function Bracket() {
  const x = tick => 60 + tick * 38;
  const row = (y, buffer, colour, name) => { const target = 8 - buffer; const trace = transportTrace(8, 2, buffer); return <g><Head y={y - 30}>{name}</Head><Line from={[x(0), y]} to={[x(8), y]} tone={c.axis} />{[0, 2, 4, 6].map(tick => <Dot key={tick} x={x(tick)} y={y} r={7} tone={tone.world} open={![trace.before, trace.after].includes(tick)} />)}<Line from={[x(target), y - 15]} to={[x(target), y + 15]} tone={colour} width={4} /><Text x={x(target)} y={y - 20} tone={colour}>draws {target}</Text></g>; };
  return <>
    {row(56, 3, tone.good, 'Three ticks behind')}{row(136, 1, tone.bad, 'One tick behind')}<Text x={x(8)} y={40}>now: 8</Text>
    {[0, 2, 4, 6, 8].map(tick => <Text key={tick} x={x(tick)} y={176} tone={c.muted}>{tick}</Text>)}<Text x={8} y={204} anchor="start">Circles: reports that arrived. Filled: used for the picture.</Text>
  </>;
}

function Jitter() {
  const x = value => 20 + value * 0.44;
  return <>
    <Text x={8} y={20} anchor="start" tone={tone.world}>sent every 100 ms</Text><Line from={[x(0), 36]} to={[x(810), 36]} tone={tone.world} /><Line from={[x(0), 116]} to={[x(810), 116]} tone={tone.view} />
    {sent.map(({ sent: from, arrives }) => <g key={from}><Ray from={[x(from), 36]} to={[x(arrives), 112]} /><Dot x={x(from)} y={36} r={4.5} /><Dot x={x(arrives)} y={116} r={4.5} tone={tone.view} /></g>)}
    <Text x={8} y={140} anchor="start" tone={tone.view}>arrive after {Math.round(Math.min(...sent.slice(1).map((item, k) => item.arrives - sent[k].arrives)))} to {Math.round(Math.max(...sent.slice(1).map((item, k) => item.arrives - sent[k].arrives)))} ms, never evenly</Text>
  </>;
}

function LateReport() {
  const slot = (x, tick, state) => <g><rect x={x} y={104} width="54" height="34" rx="4" fill={state === 'new' ? tone.good : tone.world} fillOpacity={state === 'gap' ? 0.03 : 0.2} stroke={state === 'gap' ? c.axis : state === 'new' ? tone.good : tone.world} strokeWidth="2" strokeDasharray={state === 'gap' ? '4 3' : undefined} /><Text x={x + 27} y={126}>{tick}</Text></g>;
  return <>
    <Head y={18}>Arriving, first to last</Head>{[[4, tone.world], [8, tone.world], [6, tone.good], [6, tone.bad], [0, tone.bad]].map(([tick, colour], k) => <g key={k}><circle cx={36 + k * 78} cy={46} r="16" fill={colour} fillOpacity=".18" stroke={colour} strokeWidth="2" /><Text x={36 + k * 78} y={51}>{tick}</Text></g>)}
    <Ray from={[192, 64]} to={[192, 100]} tone={tone.good} /><Text x={270} y={82}>have it</Text><Text x={348} y={82}>too old</Text><Cross x={270} y={96} size={4} /><Cross x={348} y={96} size={4} />
    {slot(108, 4, 'old')}{slot(166, 6, 'new')}{slot(224, 8, 'old')}<Text x={98} y={126} anchor="end">Kept, by tick</Text><Text x={8} y={166} anchor="start">Report 6 comes after 8 but still fills its own place.</Text>
  </>;
}

function DeltaBase() {
  const row = (y, name, lost) => <g><Head y={y - 26}>{name}</Head>{[['all: 57', 0, true], ['−1', 1], ['−2', 2], ['+0', 3], ['all: 54', 4, true]].map(([text, k, full]) => { const gone = lost && k === 1; const useless = lost && (k === 2 || k === 3); return <g key={k} opacity={useless ? 0.45 : 1}><rect x={14 + k * 76} y={y - 14} width={62} height="28" rx="4" fill={full ? tone.world : tone.ask} fillOpacity=".17" stroke={gone ? tone.bad : full ? tone.world : tone.ask} strokeWidth="1.8" strokeDasharray={gone ? '4 3' : undefined} /><Text x={45 + k * 76} y={y + 5}>{text}</Text>{gone && <Cross x={45 + k * 76} y={y} size={9} />}</g>; })}</g>;
  return <>{row(48, 'Every change arrives', false)}{row(118, 'One change is lost', true)}<Text x={121} y={156} anchor="start" tone={tone.bad}>stock unknown</Text><Text x={349} y={156} tone={tone.good}>known again</Text></>;
}

const trace = transportTrace(8, 5, 3);
function Rollback() {
  const x = tick => 74 + tick * 36; const y = position => 134 - position * 12.5;
  const guess = Array.from({ length: 9 }, (_, tick) => [x(tick), y(tick)]); const real = Array.from({ length: 9 }, (_, tick) => [x(tick), y(Math.min(2, tick))]); const line = points => 'M' + points.map(p => p.join(' ')).join('L');
  return <>
    <path d={`M${x(0)} 24V${y(0)}H${x(8.5)}`} fill="none" stroke={c.axis} strokeWidth="1.6" />{[0, 2, 4, 6, 8].map(v => <g key={v}><Text x={x(0) - 8} y={y(v) + 5} anchor="end" tone={c.muted}>{v}</Text><Text x={x(v)} y={154} tone={c.muted}>{v}</Text></g>)}<Text x={8} y={18} anchor="start">Tile</Text><Text x={x(4)} y={172}>Tick</Text>
    <path d={line(guess)} fill="none" stroke={tone.view} strokeWidth="2.6" strokeDasharray="6 4" /><path d={line(real)} fill="none" stroke={tone.good} strokeWidth="3" />{real.slice(3).map(([a, b]) => <Dot key={a} x={a} y={b} r={4.5} tone={tone.good} />)}<Dot x={x(2)} y={y(2)} r={7} />
    <path d={`M${x(8)} ${y(8) + 8}V${y(2) - 10}`} stroke={tone.bad} strokeWidth="2.4" /><Ray from={[x(8), y(4)]} to={[x(8), y(2) - 7]} tone={tone.bad} /><Text x={x(6.6)} y={y(7.6)} anchor="end" tone={tone.view}>guess: walks on</Text><Text x={x(7.7)} y={y(3.3)} anchor="end" tone={tone.bad}>back by {trace.correctionDistance} tiles</Text><Text x={x(2) + 6} y={y(0.55)} anchor="start" tone={tone.good}>ticks 3 to 8 again, with the stop</Text>
  </>;
}

function PressToSee() {
  const x = value => 106 + value * 1.6; const row = (y, name, seen, colour) => <g><Text x={102} y={y + 17} anchor="end">{name}</Text><Bar x={x(0)} y={y} w={x(seen) - x(0)} h={24} tone={colour} strong>{seen > 40 ? seen + ' ms' : undefined}</Bar>{seen <= 40 && <Text x={x(seen) + 8} y={y + 17} anchor="start" tone={colour}>{seen} ms</Text>}</g>;
  return <><Head y={18}>From key press to first movement</Head>{row(32, 'guess first', 16, tone.good)}{row(68, 'ask first', 136, tone.bad)}<Scale at={x} from={0} to={160} y={108} ticks={[0, 40, 80, 120, 160]} format={value => value + ' ms'} /><Text x={8} y={156} anchor="start">Example: next picture in 16 ms, answer in 120 ms.</Text></>;
}

function LockstepWait() {
  const x = value => 100 + value * 1.32; const own = [0, 50, 100, 150]; const other = [30, 84, 172, 190]; const starts = own.reduce((list, at, k) => [...list, Math.max(at, other[k], k ? list[k - 1] + 50 : 0)], []);
  return <>
    {[['your orders', own, tone.view, 30], ['theirs arrive', other, tone.ask, 66]].map(([name, times, colour, y]) => <g key={name}><Text x={86} y={y + 5} anchor="end">{name}</Text><Line from={[x(0), y]} to={[x(212), y]} tone={c.grid} />{times.map((at, k) => <g key={at}><circle cx={x(at)} cy={y} r="9.5" fill={c.plot} stroke={colour} strokeWidth="2" /><Text x={x(at)} y={y + 4.7}>{k + 1}</Text></g>)}</g>)}
    <Text x={86} y={113} anchor="end">tick runs</Text>{starts.slice(0, 3).map((at, k) => <Bar key={k} x={x(at)} y={96} w={x(38) - x(0)} h={26} strong>{k + 1}</Bar>)}<rect x={x(starts[1] + 38)} y="98" width={x(starts[2]) - x(starts[1] + 38)} height="22" fill={tone.bad} fillOpacity=".18" /><Text x={(x(starts[1] + 38) + x(starts[2])) / 2} y={138} tone={tone.bad}>waits</Text>
    <Scale at={x} from={0} to={212} y={154} ticks={[0, 100, 200]} format={value => value + ' ms'} />
  </>;
}

function EffectOnce() {
  const speaker = (x, y, on) => <g opacity={on ? 1 : 0.4}><path d={`M${x - 14} ${y - 5}h8l10 -8v26l-10 -8h-8Z`} fill={tone.view} fillOpacity=".3" stroke={tone.view} strokeWidth="2" strokeLinejoin="round" />{on ? <path d={`M${x + 10} ${y - 5}q6 5 0 10M${x + 16} ${y - 9}q10 9 0 18`} fill="none" stroke={tone.view} strokeWidth="2" strokeLinecap="round" /> : <Cross x={x + 14} y={y} size={5} />}</g>;
  return <>
    {[['from the replay', 44, true], ['from the other side', 104, false]].map(([name, y, on]) => <g key={y}><rect x="12" y={y - 16} width="78" height="30" rx="15" fill={tone.ask} fillOpacity=".16" stroke={tone.ask} strokeWidth="1.8" /><Text x={51} y={y + 4}>stop:3</Text><Text x={12} y={y + 32} anchor="start" tone={c.muted}>{name}</Text><Ray from={[94, y]} to={[164, y]} />{speaker(336, y, on)}<Ray from={[258, y]} to={[312, y]} tone={on ? tone.good : c.grid} /></g>)}
    <path d="M170 16H252V132H170Z" fill={c.plot} stroke={c.axis} strokeWidth="2" /><Text x={211} y={36}>played</Text><Text x={211} y={68}>stop:3</Text><path d="M182 76h58" stroke={c.axis} /><Text x={211} y={109} tone={tone.bad}>in list</Text>
    <Text x={8} y={166} anchor="start">The name of the event stays the same, so it plays once.</Text>
  </>;
}

export default {
  'two-copies-of-a-world': [222, TwoCopies],
  'wait-or-guess': [198, WaitOrGuess],
  'input-and-picking': [186, PickPixel],
  'dead-zone': [150, DeadZone],
  'gesture-owner': [182, GestureOwner],
  'ray-pick': [170, RayPick],
  'snapshots-and-saves': [196, ReplayTrack],
  'lost-order': [226, LostOrder],
  'safe-swap': [162, SafeSwap],
  'stock-adds': [186, StockAdds],
  'replicas-and-latency': [214, Bracket],
  jitter: [150, Jitter],
  'late-report': [176, LateReport],
  'delta-base': [166, DeltaBase],
  'prediction-and-rollback': [182, Rollback],
  'press-to-see': [166, PressToSee],
  'lockstep-wait': [184, LockstepWait],
  'effect-once': [176, EffectOnce],
};
