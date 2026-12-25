import React from 'react';
import { Arrow, Bubble, c, Clock, Colleague, Cross, Days, Door, Guide, Label, Link, Lock, Mark, Scribble, Sheet, Strip, Text, Tick, tone, Unknown } from './parts.jsx';

/** Column of weekly hours. Each block is [name, hours, colour, dash, name above it], from the bottom up. */
function Hours({ x, base, w = 74, u = 5, blocks }) {
  let at = 0;
  return blocks.map(([name, h, color, dash, above]) => { const y = base - (at + h) * u; at += h; return <g key={name}><rect x={x} y={y} width={w} height={h * u} fill={color} fillOpacity={dash ? 0.05 : 0.28} stroke={color} strokeWidth="1.6" strokeDasharray={dash} />{h * u >= 17 && <Mark x={x + w / 2} y={above ? y - 6 : y + h * u / 2 + 5}>{name + ' ' + h}</Mark>}</g>; });
}

function MoreThanFits() {
  return <><Hours x={64} base={184} w={128} blocks={[['release', 12, tone.owner], ['support', 6, tone.record], ['helping starter', 4, tone.team], ['dashboard', 6, tone.manager, undefined, true]]} /><Mark x={128} y={204}>planned work</Mark><Hours x={232} base={184} w={104} blocks={[['available', 24, tone.manager]]} /><Mark x={284} y={204}>hours available</Mark><path d="M60 64H350" stroke={tone.manager} strokeWidth="2.4" strokeDasharray="7 4" /><Mark x={284} y={52} color={tone.short}>4 hours over</Mark><path d="M40 184H360" stroke={c.axis} strokeWidth="2" /><Mark x={14} y={22} anchor="start">Hours in one week</Mark></>;
}

function QuietRoom() {
  return <><path d="M60 142H340" stroke={tone.frame} strokeWidth="6" />{[[90, ['did not', 'notice']], [200, ['no time', 'to check']], [310, ['last time it', 'went badly']]].map(([x, lines]) => <g key={x}><Colleague x={x} y={118} tone={tone.team} /><Bubble x={x - 48} y={24} w={96} lines={lines} tone={tone.open} from="" dash="4 4" /><circle cx={x - 4} cy="82" r="4" fill="none" stroke={tone.open} strokeWidth="1.6" /><circle cx={x} cy="92" r="2.6" fill="none" stroke={tone.open} strokeWidth="1.6" /></g>)}<Mark x={200} y={170}>from outside, all three look the same</Mark></>;
}

function ChoppedDay() {
  const piece = (372 - 8 * 12) / 9; const cuts = Array.from({ length: 8 }, (_, k) => 14 + piece * (k + 1) + 12 * k);
  return <><Mark x={14} y={24} anchor="start">Two long pieces</Mark><Strip x={14} y={34} w={176} h={32} tone={tone.team} text="work" /><Strip x={210} y={34} w={176} h={32} tone={tone.team} text="work" /><Mark x={14} y={98} anchor="start">The same day with interruptions</Mark>{[14, ...cuts.map(x => x + 12)].map((x, k, all) => { const end = k < cuts.length ? cuts[k] + 0 : 386; return <rect key={x} x={x} y="108" width={Math.max(2, end - x)} height="32" fill={tone.team} fillOpacity=".3" stroke={tone.team} strokeWidth="1.4" />; })}{cuts.map(x => <rect key={x} x={x} y="104" width="12" height="40" fill={tone.short} fillOpacity=".6" />)}<Mark x={200} y={166} color={tone.short}>eight questions from other teams</Mark></>;
}

function TwoReplies() {
  const row = (y, reply, color, end) => <g><Bubble x={14} y={y} w={122} lines={['“The status', 'looks old.”']} tone={tone.team} from="" /><Arrow x1={142} y1={y + 24} x2={162} y2={y + 24} color={color} /><Bubble x={168} y={y} w={124} lines={reply} tone={color} from="" /><Arrow x1={298} y1={y + 24} x2={318} y2={y + 24} color={color} />{end}</g>;
  return <>{row(22, ['“Bring proof', 'next time.”'], tone.short, <><path d="M330 30l28 28m0-28l-28 28" stroke={tone.short} strokeWidth="3" /><Mark x={346} y={82}>nobody checks</Mark></>)}<path d="M14 98H386" stroke={c.grid} strokeWidth="2" />{row(116, ['“Thanks. Which', 'run was it?”'], tone.manager, <><Colleague x={350} y={138} tone={tone.lead} /><Mark x={346} y={176}>Inez compares</Mark></>)}</>;
}

function ThreeWaysIn() {
  return <>{[[72, 'in the meeting'], [200, 'in writing, later'], [328, 'one-on-one']].map(([x, name], k) => <g key={name}>{k === 0 && <><path d={`M${x - 44} 88h88`} stroke={tone.frame} strokeWidth="5" /><Colleague x={x - 26} y={66} s={0.8} tone={tone.team} /><Colleague x={x} y={66} s={0.8} tone={tone.team} /><Colleague x={x + 26} y={66} s={0.8} tone={tone.team} /></>}{k === 1 && <><Sheet x={x - 34} y={36} w={68} h={56} tone={tone.team}><Scribble x={x - 24} y={56} w={46} /></Sheet></>}{k === 2 && <><Colleague x={x - 20} y={70} tone={tone.team} /><Colleague x={x + 20} y={70} tone={tone.manager} /></>}<Mark x={x} y={114}>{name}</Mark><path d={`M${x} 122V136C${x} 150 ${200 + (x - 200) * 0.1} 146 ${200 + (x - 200) * 0.1} 162`} fill="none" stroke={tone.team} strokeWidth="2.4" /></g>)}<Sheet x={126} y={164} w={148} h={36} tone={tone.lead}><Mark x={200} y={187}>one list, one owner</Mark></Sheet></>;
}

function SplitTheReport() {
  return <><Colleague x={44} y={92} tone={tone.team} /><Bubble x={76} y={30} w={148} lines={['“The signal is old.”']} tone={tone.lead} from="" /><Bubble x={76} y={112} w={148} lines={['“Speaking up may cost', 'me future shifts.”']} tone={tone.short} from="" /><Arrow x1={230} y1={46} x2={290} y2={46} color={tone.lead} width={2.6} /><Arrow x1={230} y1={136} x2={290} y2={136} color={tone.record} width={2.6} /><Colleague x={322} y={46} tone={tone.lead} /><Mark x={344} y={50} anchor="start">Inez</Mark><Door x={318} y={168} w={36} h={58} color={tone.record} /><Mark x={344} y={136} anchor="start">Rowan</Mark><Mark x={260} y={86} color={c.muted}>engineering check</Mark><Mark x={256} y={190} color={c.muted}>restricted route</Mark></>;
}

function MoveOneBlock() {
  const base = 196; const u = 5; const keep = [['release', 12, tone.owner], ['support', 6, tone.record], ['Devon + Niko', 4, tone.team]];
  return <><Mark x={14} y={22} anchor="start">Hours in one week</Mark><Hours x={28} base={base} w={108} u={u} blocks={[...keep, ['dashboard', 6, tone.manager, undefined, true]]} /><Hours x={146} base={base} w={108} u={u} blocks={keep} /><Hours x={264} base={base} w={108} u={u} blocks={[...keep, ['recovery', 4, tone.open, undefined, true]]} /><path d={`M20 ${base - 24 * u}H380`} stroke={tone.manager} strokeWidth="2.6" strokeDasharray="7 4" /><Mark x={200} y={base - 24 * u - 9} color={tone.manager}>24 available</Mark>{[[82, '28', 'as planned'], [200, '22', 'polish moved'], [318, '26', 'incident comes']].map(([x, n, name]) => <g key={n}><Label x={x} y={base + 20} size={15} mono>{n}</Label><Mark x={x} y={base + 39}>{name}</Mark></g>)}<path d={`M20 ${base}H380`} stroke={c.axis} strokeWidth="2" /></>;
}

function WhoCanMoveIt() {
  return <>{[['dashboard polish', 6, tone.manager, 'Mira can move it', true], ['release', 12, tone.owner, 'only Ari can shrink it', false], ['support', 6, tone.record, 'stays', false], ['Devon + Niko', 4, tone.team, 'protected', false]].map(([name, h, color, who, can], k) => { const y = 24 + k * 40; return <g key={name}><rect x="14" y={y} width={h * 15} height="28" fill={color} fillOpacity=".28" stroke={color} strokeWidth="1.8" strokeDasharray={can ? '6 3' : undefined} /><Label x={h * 15 + 20} y={y + 19} anchor="start" size={14} mono>{h + ' h'}</Label><Mark x={384} y={y + 11} anchor="end">{name}</Mark><Mark x={384} y={y + 27} anchor="end" color={color}>{who}</Mark></g>; })}</>;
}

function TwiceAtOnce() {
  const x = h => 70 + (h - 9) * 38;
  return <><Mark x={14} y={24} anchor="start">Devon’s Wednesday</Mark><Mark x={14} y={60} anchor="start">incident</Mark><Strip x={x(11)} y={42} w={x(14) - x(11)} h={28} tone={tone.open} /><Mark x={14} y={98} anchor="start">practice</Mark><Strip x={x(13)} y={80} w={x(15) - x(13)} h={28} tone={tone.team} /><rect x={x(13)} y="34" width={x(14) - x(13)} height="86" fill={tone.short} fillOpacity=".2" stroke={tone.short} strokeWidth="1.8" strokeDasharray="4 3" /><Mark x={x(13.5)} y={28} color={tone.short}>needed twice</Mark><Days y={126} x1={x(9)} x2={x(17)} stops={[[x(9), '9'], [x(11), '11'], [x(13), '13'], [x(15), '15'], [x(17), '17']]} /><Mark x={200} y={172}>the week’s total still says there is time</Mark></>;
}

function ThreadBetweenShifts() {
  const row = (y, title, seen) => <g><Mark x={14} y={y - 12} anchor="start">{title}</Mark><Strip x={14} y={y} w={176} h={36} tone={tone.team} dash="6 3" /><Strip x={206} y={y} w={180} h={36} tone={tone.lead} dash="6 3" />{[40, 82, 130].map((x, k) => <g key={x}><circle cx={x} cy={y + 18} r="9" fill={tone.open} fillOpacity=".3" stroke={tone.open} strokeWidth="1.8" /><Mark x={x} y={y + 23}>?</Mark></g>)}<path d={`M150 ${y + 18}H${seen ? 224 : 196}`} stroke={seen ? tone.team : tone.short} strokeWidth="2.4" strokeDasharray={seen ? undefined : '4 4'} />{seen ? <>{[240, 270, 300].map(x => <Tick key={x} x={x} y={y + 18} size={7} />)}<Mark x={352} y={y + 23}>decides</Mark></> : <Mark x={300} y={y + 23}>decides in a call</Mark>}</g>;
  return <>{row(42, 'Now: the questions stop at the shift change', false)}{row(122, 'Tried for a week: read them first, answer in place', true)}<Mark x={102} y={182} color={c.muted}>late shift</Mark><Mark x={296} y={182} color={c.muted}>next shift</Mark></>;
}

function LoopOfBlame() {
  return <><Colleague x={52} y={94} tone={tone.team} name="late shift" /><Colleague x={348} y={94} tone={tone.lead} name="next shift" /><path d="M76 70C120 30 280 30 326 66" fill="none" stroke={tone.open} strokeWidth="2.6" /><path d="M332 60l2 13-12-6Z" fill={tone.open} /><Mark x={200} y={34}>leaves questions in writing</Mark><path d="M318 140C270 164 130 164 84 142" fill="none" stroke={tone.short} strokeWidth="2.6" /><path d="M72 134l13 2-7 10Z" fill={tone.short} /><Mark x={200} y={176}>decides without answering them</Mark><Bubble x={90} y={74} w={104} lines={['“They ignore', 'us.”']} tone={tone.short} from="left" at={0.6} dash="4 3" /><Bubble x={206} y={74} w={104} lines={['“They never', 'speak up.”']} tone={tone.short} from="right" at={0.6} dash="4 3" /></>;
}

function CountTheLost() {
  const row = (y, name, kept) => <g><Mark x={14} y={y + 5} anchor="start">{name}</Mark>{[0, 1, 2, 3, 4].map(k => <g key={k}><circle cx={150 + k * 34} cy={y} r="11" fill={k < kept ? tone.team : tone.short} fillOpacity={k < kept ? 0.3 : 0.05} stroke={k < kept ? tone.team : tone.short} strokeWidth="1.8" strokeDasharray={k < kept ? undefined : '3 3'} />{k < kept && <Tick x={150 + k * 34} y={y} size={6} />}</g>)}<Label x={384} y={y + 5} anchor="end" size={14} mono>{kept + ' of 5'}</Label></g>;
  return <><Mark x={14} y={24} anchor="start">Questions that got an answer</Mark>{row(54, 'before', 2)}{row(92, 'Tuesday', 4)}{row(130, 'Thursday', 5)}</>;
}

function TwoDoors() {
  return <><Mark x={96} y={24}>“Two links are missing.”</Mark><Colleague x={62} y={88} tone={tone.manager} /><Door x={126} y={118} color={tone.manager} open /><Mark x={96} y={144}>an ordinary talk,</Mark><Mark x={96} y={161}>this week</Mark><path d="M200 12V170" stroke={c.grid} strokeWidth="2" /><Mark x={300} y={24}>“Speaking up may cost me.”</Mark><Colleague x={266} y={88} tone={tone.record} /><Door x={330} y={118} color={tone.record} /><Lock x={330} y={42 + 12} color={tone.record} /><Mark x={300} y={144}>Rowan’s route, few</Mark><Mark x={300} y={161}>people, own rules</Mark></>;
}

function ReachOfAManager() {
  return <><Colleague x={42} y={92} tone={tone.manager} name="Mira" />{[[34, 'agree what is expected'], [72, 'remove an obstacle'], [110, 'look at the work again']].map(([y, text]) => <g key={y}><Strip x={84} y={y} w={176} h={28} tone={tone.manager} text={text} /></g>)}<path d="M273 20V158" stroke={tone.record} strokeWidth="5" /><Mark x={273} y={176}>needs someone else</Mark><Text x={336} y={62} lines={['a formal rating', 'a warning', 'an exit']} gap={30} tone={tone.short} /></>;
}

function ThreeSpeeds() {
  const x = d => 30 + d * 58;
  return <><Days y={136} stops={[[x(0), 'now'], [x(1), 'day 1'], [x(3), 'day 3'], [x(5), 'day 5']]} />{[['danger to anyone: act at once', 0.32, tone.short, 26], ['a reported threat: send it on today', 1, tone.record, 62], ['a missing link: next one-on-one', 5, tone.manager, 98]].map(([name, d, color, y]) => <g key={name}><rect x={x(0)} y={y} width={x(d) - x(0)} height="22" fill={color} fillOpacity=".3" stroke={color} strokeWidth="1.7" /><Mark x={d === 5 ? x(2.5) : x(d) + 8} y={y + 16} anchor={d === 5 ? 'middle' : 'start'}>{name}</Mark></g>)}</>;
}

function WholeSample() {
  return <><Mark x={14} y={24} anchor="start">Six handoffs in the period</Mark>{[true, true, false, true, false, true].map((ok, k) => <Sheet key={k} x={16 + k * 63} y={44} w={52} h={64} tone={ok ? tone.team : tone.open} dash={ok ? undefined : '5 3'}><Link x={42 + k * 63} y={84} missing={!ok} color={tone.team} /></Sheet>)}<path d="M136 38h64v78h-64ZM262 38h64v78h-64Z" fill="none" stroke={tone.short} strokeWidth="2.6" /><Mark x={231} y={138} color={tone.short}>all that the report mentions</Mark><Mark x={200} y={164}>four of six were accepted</Mark></>;
}

function WhatIsKnown() {
  const row = (y, name, icon, text, claim) => <g><Sheet x={14} y={y} w={76} h={56} title={name} tone={tone.record}><Link x={52} y={y + 38} missing /></Sheet><Arrow x1={96} y1={y + 28} x2={122} y2={y + 28} />{icon}<Mark x={168} y={y + 24} anchor="start">{text}</Mark><Mark x={168} y={y + 42} anchor="start" color={c.muted}>{claim}</Mark></g>;
  return <>{row(18, 'A, day 3', <Lock x={144} y={56} />, 'the workspace was locked', 'not known if it was checked')}{row(96, 'B, day 5', <Unknown x={144} y={124} />, 'nobody knows why yet', 'say so, and keep looking')}</>;
}

function SupportThenDecide() {
  return <><path d="M20 82H244" stroke={c.axis} strokeWidth="2" />{[[52, 'clear', 'expectation'], [148, 'fix the', 'obstacle'], [244, 'look at', 'new work']].map(([x, a, b], k) => <g key={x}><circle cx={x} cy="82" r="14" fill={tone.manager} fillOpacity=".25" stroke={tone.manager} strokeWidth="2" /><Label x={x} y={87} size={13}>{k + 1}</Label><Text x={x} y={44} lines={[a, b]} /></g>)}<path d="M262 82C300 82 296 52 330 52M262 82C300 82 296 124 330 124" fill="none" stroke={tone.frame} strokeWidth="2.6" /><Tick x={344} y={52} size={8} /><Mark x={352} y={32}>works</Mark><Colleague x={352} y={124} s={0.8} tone={tone.record} /><Mark x={348} y={160}>still a concern:</Mark><Mark x={348} y={176}>ask Rowan</Mark></>;
}

function TalkAsItPlaysOut() {
  return <><Colleague x={28} y={44} tone={tone.manager} s={0.9} /><Bubble x={54} y={14} w={236} lines={['“Review paused while we looked', 'for the link. Where should we look?”']} tone={tone.manager} from="left" at={0.7} /><Colleague x={372} y={102} tone={tone.team} s={0.9} /><Bubble x={128} y={76} w={218} lines={['“It is in the approved folder.', 'The template has no place for it.”']} tone={tone.team} from="right" at={0.7} /><Colleague x={28} y={166} tone={tone.manager} s={0.9} /><Bubble x={54} y={138} w={264} lines={['“Thank you. I will ask Inez to', 'confirm it, then update my note.”']} tone={tone.manager} from="left" at={0.7} /><Colleague x={372} y={228} tone={tone.team} s={0.9} /><Bubble x={128} y={200} w={218} lines={['“I will add a line for it. Can we', 'look on Friday?”']} tone={tone.team} from="right" at={0.7} /></>;
}

function BeforeYouOpenTheDoor() {
  return <><Colleague x={40} y={86} tone={tone.manager} name="Mira" /><path d="M66 82H118" stroke={tone.manager} strokeWidth="2.6" /><path d="M150 50l32 32-32 32-32-32Z" fill={c.surface} stroke={tone.open} strokeWidth="2.2" /><Label x={150} y={88} size={17} tone={tone.open}>?</Label><Text x={150} y={138} lines={['is anyone in danger,', 'or accused?']} /><path d="M182 82H216C236 82 230 40 254 40M182 82H216C236 82 230 126 254 126" fill="none" stroke={tone.frame} strokeWidth="2.6" /><Mark x={214} y={48}>no</Mark><Mark x={214} y={120}>yes</Mark><Colleague x={282} y={40} tone={tone.manager} s={0.85} /><Colleague x={312} y={40} tone={tone.team} s={0.85} /><Mark x={332} y={44} anchor="start">talk</Mark><Text x={262} y={106} anchor="start" lines={['danger: the', 'urgent route, now']} tone={tone.short} /><path d="M262 136H380" stroke={c.grid} strokeWidth="2" /><Mark x={262} y={156} anchor="start">accused: Rowan</Mark></>;
}

function TwoNotesTwoReaders() {
  return <><Sheet x={16} y={26} w={168} h={78} title="Team plan" tone={tone.manager}><Mark x={26} y={68} anchor="start">Friday: try new page</Mark><Mark x={26} y={88} anchor="start">Mira: fix template</Mark></Sheet>{[46, 82, 118, 154].map(x => <Colleague key={x} x={x} y={132} s={0.75} tone={tone.team} />)}<Mark x={100} y={166}>the whole team reads it</Mark><Sheet x={222} y={26} w={162} h={78} title="Report" tone={tone.record}>{[62, 78].map((y, k) => <rect key={y} x="232" y={y - 6} width={[134, 100][k]} height="11" fill={tone.record} fillOpacity=".8" />)}</Sheet><Lock x={364} y={98} color={tone.record} /><Colleague x={302} y={132} s={0.75} tone={tone.record} /><Text x={302} y={166} lines={['only those the', 'process allows']} /></>;
}

function WhatWasKnownWhen() {
  const x = d => 70 + (d - 3) * 72;
  return <><Mark x={14} y={60} anchor="start">A</Mark><Mark x={14} y={112} anchor="start">B</Mark><Strip x={x(3)} y={40} w={x(7) - x(3)} h={30} tone={tone.open} dash="5 3" text="not known if it was checked" /><Strip x={x(5)} y={92} w={x(6) - x(5)} h={30} tone={tone.open} dash="5 3" text="unknown" /><Strip x={x(6)} y={92} w={x(7) - x(6)} h={30} tone={tone.team} text="checked" /><path d={`M${x(6)} 88V136`} stroke={tone.lead} strokeWidth="2.6" /><Mark x={x(6)} y={84} color={tone.lead}>Inez finds the record</Mark><Days y={140} x1={x(3)} x2={x(7)} stops={[[x(3), 'day 3'], [x(4), '4'], [x(5), '5'], [x(6), '6'], [x(7), '7']]} /></>;
}

function FourLevers() {
  const items = [['Devon’s hours', 'Mira', tone.manager], ['B’s record', 'Inez', tone.lead], ['release scope', 'Ari', tone.owner], ['the report', 'Rowan', tone.record]]; const y = k => 30 + k * 44;
  return <>{items.map(([item, name, color], k) => <g key={name}><path d={`M140 ${y(k)}H306`} stroke={color} strokeWidth="3" /><Sheet x={14} y={y(k) - 15} w={126} h={30} tone={color}><Mark x={26} y={y(k) + 5} anchor="start">{item}</Mark></Sheet><Colleague x={326} y={y(k)} s={0.72} tone={color} /><Mark x={346} y={y(k) + 5} anchor="start">{name}</Mark></g>)}<path d={`M306 ${y(0) + 8}L190 ${y(2) - 22}`} stroke={tone.short} strokeWidth="2.6" strokeDasharray="6 4" /><Cross x={180} y={y(2) - 17} size={7} /></>;
}

function FindTheLastTwo() {
  const base = 178; const u = 5;
  const step = (x, from, to, color, text) => <g><rect x={x} y={base - Math.max(from, to) * u + 0} width="58" height={Math.abs(to - from) * u} fill={color} fillOpacity=".3" stroke={color} strokeWidth="1.8" /><Label x={x + 29} y={base - Math.max(from, to) * u - 7} size={14} mono>{text}</Label></g>;
  return <><Mark x={14} y={16} anchor="start">Hours needed</Mark><path d={`M20 ${base}H386`} stroke={c.axis} strokeWidth="2" />{step(28, 0, 28, tone.record, '28')}{step(116, 22, 28, tone.manager, '−6')}{step(204, 22, 26, tone.open, '+4')}{step(292, 24, 26, tone.owner, '2 left')}<path d={`M20 ${base - 24 * u}H386`} stroke={tone.manager} strokeWidth="2.4" strokeDasharray="7 4" /><Mark x={384} y={base - 24 * u + 17} anchor="end" color={tone.manager}>24 available</Mark>{[[57, 'plan'], [145, 'Mira moves'], [233, 'incident'], [321, 'ask Ari']].map(([x, name]) => <Mark key={name} x={x} y={base + 19}>{name}</Mark>)}</>;
}

export default {
  'when-a-team-goes-quiet': [218, MoreThanFits], 'quiet-room': [182, QuietRoom], 'chopped-day': [178, ChoppedDay],
  'respond-to-a-raised-risk': [190, TwoReplies], 'three-ways-in': [214, ThreeWaysIn], 'split-the-report': [202, SplitTheReport],
  'rebalance-a-workload': [248, MoveOneBlock], 'who-can-move-it': [190, WhoCanMoveIt], 'twice-at-once': [184, TwiceAtOnce],
  'repair-a-team-working-agreement': [194, ThreadBetweenShifts], 'loop-of-blame': [190, LoopOfBlame], 'count-the-lost': [156, CountTheLost],
  'when-a-concern-needs-a-process': [174, TwoDoors], 'reach-of-a-manager': [186, ReachOfAManager], 'three-speeds': [168, ThreeSpeeds],
  'review-performance-evidence': [176, WholeSample], 'what-is-known': [166, WhatIsKnown], 'support-then-decide': [188, SupportThenDecide],
  'choose-a-difficult-conversation': [260, TalkAsItPlaysOut], 'before-you-open-the-door': [170, BeforeYouOpenTheDoor], 'two-notes-two-readers': [194, TwoNotesTwoReaders],
  'reconcile-a-people-decision': [172, WhatWasKnownWhen], 'four-levers': [190, FourLevers], 'find-the-last-two': [208, FindTheLastTwo],
};
