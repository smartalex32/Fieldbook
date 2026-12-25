import React from 'react';
import { Activity, Arrow, c, Colleague, Cross, DayAxis, Guide, Label, Mark, Strip, Text, Tick, tone, toneOf } from './parts.jsx';
import { birchSchedule } from '../labs/schedule-model.js';

const { rows } = birchSchedule();
const byId = Object.fromEntries(rows.map(row => [row.id, row]));

function TheLaterArrival() {
  const x = d => 20 + d * 29;
  return <><path d={`M${x(0)} 62H${x(8)}`} stroke={tone.firmware} strokeWidth="4" /><circle cx={x(8)} cy="62" r="9" fill={tone.firmware} /><path d={`M${x(0)} 112H${x(7)}`} stroke={tone.fixture} strokeWidth="4" /><circle cx={x(7)} cy="112" r="9" fill={tone.fixture} /><path d={`M${x(7) + 12} 112H${x(8)}`} stroke={tone.good} strokeWidth="3" strokeDasharray="4 4" /><Mark x={x(0)} y={48} anchor="start">verified firmware</Mark><Mark x={x(0)} y={98} anchor="start">qualified fixture</Mark><Mark x={x(7) - 14} y={136}>waits a day</Mark><Strip x={x(8)} y={70} w={x(11) - x(8)} h={34} tone={tone.trial} text="the trial" /><DayAxis x={x} y={150} days={[0, 2, 4, 6, 8, 10, 12]} /></>;
}

function OneBenchTwoJobs() {
  return <><Colleague x={200} y={56} tone={tone.start} name="bench specialist" /><Strip x={20} y={44} w={96} h={34} tone={tone.firmware} text="firmware" /><Strip x={284} y={44} w={96} h={34} tone={tone.fixture} text="fixture" /><Arrow x1={122} y1={60} x2={172} y2={60} color={tone.firmware} /><Arrow x1={278} y1={60} x2={228} y2={60} color={tone.fixture} /><Mark x={68} y={34}>4 h today</Mark><Mark x={332} y={34}>4 h today</Mark><rect x="100" y="122" width="100" height="26" fill={tone.firmware} fillOpacity=".35" stroke={tone.firmware} strokeWidth="1.8" /><rect x="200" y="122" width="100" height="26" fill={tone.late} fillOpacity=".25" stroke={tone.late} strokeWidth="1.8" strokeDasharray="5 3" /><path d="M200 112V160" stroke={tone.limit} strokeWidth="3" /><Mark x={150} y={178}>4 h are free</Mark><Mark x={250} y={178} color={tone.late}>no hours left</Mark></>;
}

const spots = { A: [40, 90], B: [120, 46], C: [120, 134], D: [208, 46], E: [208, 134], F: [290, 90], G: [364, 90] };
function Network() {
  const link = (a, b) => { const [x1, y1] = spots[a]; const [x2, y2] = spots[b]; const [dx, dy] = [x2 - x1, y2 - y1]; const n = Math.hypot(dx, dy); return <Arrow key={a + b} x1={x1 + dx / n * 27} y1={y1 + dy / n * 27} x2={x2 - dx / n * 28} y2={y2 - dy / n * 28} color={c.muted} width={2.2} head={8} />; };
  return <>{rows.flatMap(row => row.after.map(from => link(from, row.id)))}{rows.map(({ id, days }) => { const [x, y] = spots[id]; return <g key={id}><circle cx={x} cy={y} r="25" fill={toneOf[id]} fillOpacity=".15" stroke={toneOf[id]} strokeWidth="2.2" /><Label x={x} y={y - 1} size={16}>{id}</Label><Label x={x} y={y + 15} size={13} mono weight={500}>{days + 'd'}</Label></g>; })}<Mark x={120} y={14}>build</Mark><Mark x={208} y={14}>check</Mark><Mark x={36} y={132}>agree</Mark><Mark x={290} y={132}>trial</Mark><Mark x={362} y={132}>sign</Mark><Mark x={164} y={182} color={c.muted}>an arrow means “needs this first”</Mark></>;
}

function FencePosts() {
  const x = d => 30 + d * 48;
  return <>{Array.from({ length: 7 }, (_, d) => <g key={d}><path d={`M${x(d)} 46V122`} stroke={tone.start} strokeWidth={d === 2 || d === 6 ? 7 : 4} /><Label x={x(d)} y={144} size={15} mono>{d}</Label></g>)}{[2, 3, 4, 5].map((d, k) => <g key={d}><rect x={x(d) + 6} y="62" width="36" height="42" fill={tone.firmware} fillOpacity=".3" stroke={tone.firmware} strokeWidth="1.7" /><Label x={x(d) + 24} y={89} size={16}>{k + 1}</Label></g>)}<Mark x={x(4)} y={32}>four days of work, between posts 2 and 6</Mark><Mark x={x(3)} y={168}>the numbers belong to the posts</Mark></>;
}

function LaterAndEarlier() {
  const x = d => 20 + (d - 5) * 40; const x2 = d => 220 + (d - 5) * 40;
  return <><Mark x={100} y={22}>Going forward</Mark><Strip x={x(5)} y={38} w={120} h={26} tone={tone.firmware} text="D ends at 8" /><Strip x={x(5)} y={76} w={80} h={26} tone={tone.fixture} text="E at 7" /><path d={`M${x(8)} 32V122`} stroke={tone.trial} strokeWidth="3" /><Mark x={100} y={146}>F needs both: start at 8,</Mark><Mark x={100} y={163}>the later one</Mark><path d="M200 12V170" stroke={c.grid} strokeWidth="2" /><Mark x={300} y={22}>Going back</Mark><Strip x={x2(6)} y={38} w={120} h={26} tone={tone.start} dash="5 3" text="by 6 at latest" /><Strip x={x2(7)} y={76} w={80} h={26} tone={tone.start} dash="5 3" text="by 7" /><path d={`M${x2(6)} 32V122`} stroke={tone.trial} strokeWidth="3" /><Mark x={300} y={146}>one input feeds both:</Mark><Mark x={300} y={163}>ready by 6, the earlier</Mark></>;
}

function ThreeStories() {
  const u = 27; const row = (y, n, name, color, loops) => <g><Mark x={14} y={y - 7} anchor="start">{name}</Mark><Strip x={14} y={y} w={n * u} h={26} tone={color} text={n + ' days'} />{Array.from({ length: loops }, (_, k) => <path key={k} d={`M${14 + (4 + k * 2) * u} ${y + 30}a13 9 0 1 0 14 0`} fill="none" stroke={color} strokeWidth="2.2" />)}</g>;
  return <>{row(32, 2, 'It fits first time', tone.good, 0)}{row(90, 3, 'One small adjustment, as usual', tone.fixture, 0)}{row(148, 10, 'Aligned, checked, wrong, again', tone.late, 3)}</>;
}

function BalanceOfSix() {
  const x = d => 30 + d * 31; const mean = (2 + 4 * 3 + 10) / 6;
  const load = (d, n, color) => Array.from({ length: n }, (_, k) => <rect key={k} x={x(d) - 12} y={104 - (k + 1) * 19} width="24" height="17" rx="3" fill={color} fillOpacity=".4" stroke={color} strokeWidth="1.7" />);
  return <>{load(2, 1, tone.good)}{load(3, 4, tone.fixture)}{load(10, 1, tone.late)}<path d={`M${x(0)} 106H${x(11)}`} stroke={tone.start} strokeWidth="5" /><path d={`M${x(mean)} 110l-15 26h30Z`} fill={tone.trial} fillOpacity=".4" stroke={tone.trial} strokeWidth="2" /><Label x={x(mean) + 22} y={132} anchor="start" size={16}>balances at 4 days</Label>{[2, 3, 10].map(d => <Label key={d} x={x(d)} y={126} size={14} mono>{d}</Label>)}<Mark x={x(3) + 20} y={46} anchor="start">four shares for the usual case</Mark><Mark x={x(10)} y={74}>one share</Mark><Mark x={200} y={160} color={c.muted}>days that the fixture might take</Mark></>;
}

function TheLaterOfTwo() {
  const runs = [[7, 9], [9, 7], [8, 8], [8, 8]]; const x = d => 90 + (d - 6) * 62;
  return <>{runs.map(([a, b], k) => { const y = 44 + k * 32; return <g key={k}><Mark x={14} y={y + 5} anchor="start">{'run ' + (k + 1)}</Mark><path d={`M${x(6)} ${y}H${x(9.4)}`} stroke={c.grid} strokeWidth="2" /><circle cx={x(a)} cy={y - (a === b ? 5 : 0)} r="7" fill={tone.firmware} /><rect x={x(b) - 6} y={y - 6 + (a === b ? 5 : 0)} width="12" height="12" fill={tone.fixture} /><Label x={350} y={y + 5} size={15} mono>{Math.max(a, b)}</Label></g>; })}<Mark x={350} y={22}>trial starts</Mark><Mark x={x(7.5)} y={22}>day each one arrives</Mark><path d="M14 162H386" stroke={c.grid} strokeWidth="2" /><Mark x={14} y={184} anchor="start">average</Mark><circle cx={x(8) - 30} cy="180" r="7" fill={tone.firmware} /><Label x={x(8) - 10} y={185} size={15} mono>8</Label><rect x={x(8) + 14} y="174" width="12" height="12" fill={tone.fixture} /><Label x={x(8) + 38} y={185} size={15} mono>8</Label><Label x={350} y={185} size={16} mono tone={tone.late}>8.5</Label></>;
}

function GoingInACircle() {
  const loop = (cx, bad) => <g><circle cx={cx - 40} cy="70" r="24" fill={tone.firmware} fillOpacity=".15" stroke={tone.firmware} strokeWidth="2" /><circle cx={cx + 40} cy="70" r="24" fill={tone.fixture} fillOpacity=".15" stroke={tone.fixture} strokeWidth="2" /></g>;
  return <><Mark x={96} y={22}>Nobody can start</Mark>{loop(96)}<Text x={56} y={75} lines={['A']} size={16} /><Text x={136} y={75} lines={['B']} size={16} /><path d="M66 44C84 26 108 26 124 42M126 96C108 114 84 114 68 98" fill="none" stroke={tone.late} strokeWidth="2.6" /><path d="M128 48l-11-4 8-8ZM64 92l11 4-8 8Z" fill={tone.late} /><Mark x={96} y={136}>each waits for the other</Mark><path d="M200 12V170" stroke={c.grid} strokeWidth="2" /><Mark x={302} y={22}>Split one handoff in two</Mark>{[['A, draft', 44, tone.firmware], ['B', 86, tone.fixture], ['A, final', 128, tone.firmware]].map(([name, y, color], k) => <g key={name}><rect x="252" y={y - 8} width="100" height="28" rx="4" fill={color} fillOpacity=".15" stroke={color} strokeWidth="2" /><Mark x={302} y={y + 11}>{name}</Mark>{k < 2 && <Arrow x1={302} y1={y + 21} x2={302} y2={y + 33} color={tone.good} head={7} />}</g>)}</>;
}

function ForwardPass() {
  const x = d => 34 + d * 28.5; const y = k => 22 + k * 25;
  const at = Object.fromEntries(rows.map((row, k) => [row.id, y(k)]));
  return <>{rows.flatMap(row => row.after.filter(from => byId[from].earlyFinish === row.earlyStart).map(from => <path key={from + row.id} d={`M${x(byId[from].earlyFinish)} ${at[from] + 20}V${at[row.id]}`} stroke={c.muted} strokeWidth="1.8" />))}<Strip x={x(7)} y={at.E} w={x(8) - x(7)} h={20} tone={tone.good} dash="4 3" />{rows.map(row => <g key={row.id}><Activity id={row.id} x={x} y={at[row.id]} from={row.earlyStart} to={row.earlyFinish} h={20} /><Label x={x(row.earlyFinish) + (row.id === 'E' ? 10 : 6)} y={at[row.id] + 15} anchor="start" size={13} mono weight={500}>{row.earlyFinish}</Label></g>)}<DayAxis x={x} y={206} days={[0, 2, 4, 6, 8, 10, 12]} /></>;
}

function ThreeKindsOfLink() {
  const cell = (cx, title, a, b, link, tip, lines) => <g><Mark x={cx} y={22}>{title}</Mark><Strip x={cx - 56 + a[0]} y={38} w={a[1]} h={24} tone={tone.firmware} /><Strip x={cx - 56 + b[0]} y={82} w={b[1]} h={24} tone={tone.fixture} /><path d={`M${cx - 56 + link[0]} 50H${cx - 56 + link[1]}V94H${cx - 56 + link[2] - tip * 7}`} fill="none" stroke={tone.start} strokeWidth="2.6" /><path d={`M${cx - 56 + link[2]} 94l${-tip * 9} -5v10Z`} fill={tone.start} /><Text x={cx} y={130} lines={lines} /></g>;
  return <>{cell(68, 'finish to start', [0, 48], [66, 46], [48, 56, 66], 1, ['bake, then', 'put on icing'])}{cell(200, 'start to start', [0, 92], [18, 90], [0, -10, 18], 1, ['paint soon after', 'sanding begins'])}{cell(332, 'finish to finish', [0, 78], [26, 74], [78, 112, 100], -1, ['the check ends', 'after the work'])}</>;
}

function PathThatDecides() {
  const x = d => 34 + d * 28.5; const lane = { A: 66, B: 36, D: 36, C: 96, E: 96, F: 66, G: 66 };
  return <>{rows.map(row => <g key={row.id}><Activity id={row.id} x={x} y={lane[row.id]} from={row.earlyStart} to={row.earlyFinish} h={26} />{row.totalFloat === 0 && <path d={`M${x(row.earlyStart) + 1} ${lane[row.id] + 30}H${x(row.earlyFinish) - 1}`} stroke={tone.start} strokeWidth="5" />}</g>)}<rect x={x(7)} y="96" width={x(8) - x(7)} height="26" fill={tone.good} fillOpacity=".12" stroke={tone.good} strokeWidth="2" strokeDasharray="4 3" /><Mark x={x(7.5)} y={140} color={tone.good}>1 day spare</Mark><Mark x={x(5)} y={24}>no spare day anywhere on this row</Mark><DayAxis x={x} y={160} days={[0, 2, 4, 6, 8, 10, 12]} /></>;
}

function WalkingBack() {
  const x = d => 90 + (d - 2) * 45;
  const row = (y, name, kind, dash) => <g><Mark x={14} y={y + 17} anchor="start">{name}</Mark>{['C', 'E'].map(id => { const r = byId[id]; return <Activity key={id} id={id} x={x} y={y} from={r[kind + 'Start']} to={r[kind + 'Finish']} dash={dash} />; })}</g>;
  return <>{row(28, 'as early as', 'early')}<Mark x={14} y={62} anchor="start">possible</Mark>{row(92, 'as late as', 'late', '5 3')}<Mark x={14} y={126} anchor="start">allowed</Mark><path d={`M${x(8)} 18V142`} stroke={tone.trial} strokeWidth="3" /><Mark x={x(8) + 8} y={24} anchor="start">trial</Mark><path d={`M${x(2)} 72H${x(3)}`} stroke={tone.good} strokeWidth="5" /><Mark x={x(3) + 8} y={77} anchor="start" color={tone.good}>one day between the two starts</Mark><DayAxis x={x} y={142} days={[2, 3, 4, 5, 6, 7, 8]} title="Day" /></>;
}

function SharedSlack() {
  const x = d => 26 + (d - 2) * 42;
  const row = (y, title, c1, e1, late) => <g><Mark x={14} y={y - 8} anchor="start">{title}</Mark><Activity id="C" x={x} y={y} from={2} to={c1} /><Activity id="E" x={x} y={y} from={c1} to={e1} />{e1 < 8 && <rect x={x(e1)} y={y} width={x(8) - x(e1)} height="26" fill={tone.good} fillOpacity=".12" stroke={tone.good} strokeWidth="2" strokeDasharray="4 3" />}{late && <path d={`M${x(8)} ${y + 32}H${x(e1)}`} stroke={tone.late} strokeWidth="6" />}</g>;
  return <><path d={`M${x(8)} 26V192`} stroke={tone.limit} strokeWidth="3" />{row(34, 'As planned: one spare day', 5, 7)}{row(94, 'C uses it, and E has none left', 6, 8)}{row(154, 'C needs one more: the trial moves', 7, 9, true)}<Mark x={x(8) + 6} y={22} anchor="start">trial, day 8</Mark></>;
}

function HoursByDay() {
  const x = d => 46 + (d - 2) * 62; const y = h => 138 - h * 11;
  return <>{[2, 3, 4, 5].map(d => <g key={d}><Strip x={x(d) + 4} y={y(4)} w={54} h={44} tone={tone.firmware} text="B 4" />{d < 5 && <Strip x={x(d) + 4} y={y(8)} w={54} h={44} tone={tone.fixture} text="C 4" />}<Label x={x(d)} y={158} size={13} mono weight={500} tone={c.muted}>{d}</Label></g>)}<Label x={x(6)} y={158} size={13} mono weight={500} tone={c.muted}>6</Label><path d={`M${x(2)} 138H${x(6)}`} stroke={c.axis} strokeWidth="2" /><path d={`M36 ${y(8)}H306M36 ${y(4)}H306`} stroke={tone.limit} strokeWidth="2.6" strokeDasharray="7 4" /><Text x={312} y={y(8) + 1} anchor="start" lines={['8 h free:', 'just fits']} /><Text x={312} y={y(4) + 1} anchor="start" lines={['4 h free:', 'three days', 'are too full']} /><Mark x={x(4)} y={178}>Day</Mark></>;
}

function TwoWaysToLevel() {
  const x = d => 26 + d * 22.8;
  const row = (y, title, c1, end) => { const e = c1 + 3; const f = Math.max(8, e + 2); return <g><Mark x={14} y={y - 8} anchor="start">{title}</Mark><Activity id="B" x={x} y={y} from={2} to={6} h={22} /><Activity id="D" x={x} y={y} from={6} to={8} h={22} /><Activity id="C" x={x} y={y + 26} from={c1} to={e} h={22} /><Activity id="E" x={x} y={y + 26} from={e} to={e + 2} h={22} /><Activity id="F" x={x} y={y + 13} from={f} to={f + 3} h={22} /><Activity id="G" x={x} y={y + 13} from={f + 3} to={end} h={22} text="" /><path d={`M${x(end)} ${y + 2}v46`} stroke={end > 12 ? tone.late : tone.good} strokeWidth="4" /></g>; };
  return <>{row(34, '8 h a day: move C by one day, still done on day 12', 3, 12)}{row(120, '4 h a day: C waits for B, done on day 15', 6, 15)}<DayAxis x={x} y={184} days={[0, 3, 6, 9, 12, 15]} /></>;
}

function ThreeWaysOut() {
  return <><Mark x={68} y={22}>add a person</Mark><Colleague x={44} y={64} tone={tone.firmware} /><Colleague x={92} y={64} tone={tone.fixture} /><Text x={68} y={112} lines={['costs more, and', 'they need to learn']} /><path d="M134 12V136M266 12V136" stroke={c.grid} strokeWidth="2" /><Mark x={200} y={22}>move a booking</Mark><Strip x={148} y={38} w={48} h={22} tone={tone.firmware} text="B" /><Strip x={200} y={66} w={48} h={22} tone={tone.fixture} text="C" /><Text x={200} y={112} lines={['uses spare days,', 'or moves the end']} /><Mark x={332} y={22}>split the task</Mark><Strip x={280} y={52} w={34} h={22} tone={tone.fixture} text="C" /><Strip x={318} y={52} w={34} h={22} tone={tone.firmware} text="B" /><Strip x={356} y={52} w={30} h={22} tone={tone.fixture} text="C" /><Text x={332} y={112} lines={['needs setting up', 'twice']} /></>;
}

export default {
  'why-dates-move': [198, TheLaterArrival], 'one-bench-two-jobs': [188, OneBenchTwoJobs],
  'read-a-network': [192, Network], 'fence-posts': [178, FencePosts], 'later-and-earlier': [174, LaterAndEarlier],
  'three-stories': [196, ThreeStories], 'three-point-estimates-and-pert': [170, BalanceOfSix], 'the-later-of-two': [196, TheLaterOfTwo],
  'going-in-a-circle': [172, GoingInACircle], 'build-a-dependency-schedule': [254, ForwardPass], 'three-kinds-of-link': [156, ThreeKindsOfLink],
  'critical-path-and-float': [208, PathThatDecides], 'walking-back': [190, WalkingBack], 'shared-slack': [200, SharedSlack],
  'level-capacity-and-reforecast': [186, HoursByDay], 'two-ways-to-level': [232, TwoWaysToLevel], 'three-ways-out': [140, ThreeWaysOut],
};
