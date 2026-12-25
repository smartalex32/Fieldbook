import React from 'react';
import { Archive, Arrow, Bubble, Build, c, Colleague, Cross, Dashboard, Days, Guide, Label, Lock, Mark, Readings, Recorder, Scribble, Sheet, Strip, Text, Tick, tone, Unknown, Watch } from './parts.jsx';

function OneReadingTwoReaders() {
  return <><Sheet x={130} y={18} w={140} h={74} title="reading G018" tone={tone.record}><Mark x={140} y={58} anchor="start">09:13</Mark><Mark x={140} y={78} anchor="start">49% humidity</Mark></Sheet><Arrow x1={160} y1={98} x2={104} y2={128} /><Arrow x1={240} y1={98} x2={296} y2={128} /><Archive x={74} y={150} /><Dashboard x={326} y={148} /><Text x={74} y={194} lines={['“How damp was it', 'last March?”']} /><Text x={326} y={194} lines={['“Is it sending', 'again?”']} /></>;
}

function SameNumberOtherMeaning() {
  const side = (x, color, big, words, good) => <g><rect x={x} y="60" width="150" height="82" rx="6" fill={color} fillOpacity=".08" stroke={color} strokeWidth="2" /><Label x={x + 75} y={98} size={22} mono>{big}</Label><Mark x={x + 75} y={126}>{words}</Mark></g>;
  return <><Mark x={200} y={24}>the recorder sends</Mark><Label x={200} y={48} size={20} mono>0.49</Label>{side(20, tone.good, '49%', 'reads a share of one', true)}{side(230, tone.bad, '0.49%', 'reads a percentage', false)}<Tick x={95} y={166} size={9} /><Cross x={305} y={166} size={9} /><Arrow x1={176} y1={48} x2={126} y2={58} color={tone.good} head={7} /><Arrow x1={224} y1={48} x2={274} y2={58} color={tone.bad} head={7} /></>;
}

function PlugAndAdapter() {
  const socket = (x, y, square) => <g fill={tone.archive} fillOpacity=".14" stroke={tone.archive} strokeWidth="2"><rect x={x} y={y - 26} width="60" height="52" rx="5" />{square ? <path d={`M${x + 14} ${y - 12}h9v9h-9ZM${x + 14} ${y + 4}h9v9h-9Z`} fillOpacity=".6" /> : null}</g>;
  return <><Mark x={14} y={22} anchor="start">The new plug does not fit</Mark><g fill={tone.good} fillOpacity=".2" stroke={tone.good} strokeWidth="2"><rect x="60" y="36" width="60" height="50" rx="5" /><circle cx="132" cy="50" r="6" /><circle cx="132" cy="72" r="6" /></g><path d="M120 50h6M120 72h6" stroke={tone.good} strokeWidth="2" /><Cross x={196} y={61} size={10} />{socket(260, 61, true)}<path d="M14 106H386" stroke={c.grid} strokeWidth="2" /><Mark x={14} y={130} anchor="start">An adapter lets both sides stay as they are</Mark><g fill={tone.good} fillOpacity=".2" stroke={tone.good} strokeWidth="2"><rect x="60" y="146" width="60" height="50" rx="5" /></g><g fill={tone.lead} fillOpacity=".2" stroke={tone.lead} strokeWidth="2"><rect x="146" y="146" width="80" height="50" rx="5" /></g><path d="M120 160h26M120 182h26M226 160h34M226 182h34" stroke={tone.record} strokeWidth="4" />{socket(260, 171, true)}<Mark x={90} y={216}>recorder</Mark><Mark x={186} y={216}>adapter</Mark><Mark x={290} y={216}>old archive</Mark></>;
}

function SameCountWrongSet() {
  const row = (y, title, ids, color) => <g><Mark x={14} y={y + 5} anchor="start">{title}</Mark>{ids.map(([id, bad], k) => <g key={k}><rect x={106 + k * 56} y={y - 15} width="50" height="30" rx="3" fill={bad ? tone.bad : color} fillOpacity={bad ? 0.25 : 0.15} stroke={bad ? tone.bad : color} strokeWidth="1.8" /><Label x={131 + k * 56} y={y + 5} size={14} mono>{id}</Label></g>)}</g>;
  return <>{row(36, 'expected', [['N15'], ['N16'], ['N17'], ['N18'], ['N19']], tone.record)}{row(92, 'received', [['N15'], ['N16'], ['N17'], ['N17', true], ['N19']], tone.good)}<Mark x={299} y={68} color={tone.bad}>N18 never came</Mark><Label x={110} y={146} anchor="start" size={16} mono>5 = 5</Label><Mark x={176} y={146} anchor="start">the count is happy</Mark><Cross x={328} y={141} size={7} /><Mark x={14} y={146} anchor="start">but</Mark></>;
}

function TestWindow() {
  const x = m => 34 + m * 20;
  return <><rect x={x(0)} y="34" width={x(15) - x(0)} height="104" fill={tone.good} fillOpacity=".07" stroke={tone.good} strokeWidth="2" strokeDasharray="6 4" /><Mark x={x(7.5)} y={26}>what this test covered</Mark><Strip x={x(0)} y={52} w={x(12) - x(0)} h={30} tone={tone.good} text="sending 200 readings: 12 min" /><Mark x={x(0) + 8} y={106} anchor="start">one gallery, these three builds</Mark><Mark x={x(0) + 8} y={126} anchor="start">network just back</Mark><path d={`M${x(15)} 40V146`} stroke={tone.gap} strokeWidth="2.8" /><Mark x={x(15) + 6} y={58} anchor="start" color={tone.gap}>limit</Mark><path d={`M${x(0)} 146H${x(17)}`} stroke={c.axis} strokeWidth="2" />{[0, 5, 10, 15].map(m => <Label key={m} x={x(m)} y={168} size={13} mono weight={500} tone={c.muted}>{m}</Label>)}<Mark x={x(7.5)} y={188} color={c.muted}>minutes after the network returns</Mark></>;
}

function TwoRuns() {
  const row = (y, id, minutes, archive, back) => <g><Mark x={14} y={y} anchor="start">{id}</Mark><Strip x={14} y={y + 10} w={minutes * 9} h={22} tone={tone.good} text={minutes + ' min'} /><path d={`M149 ${y + 4}v34`} stroke={tone.gap} strokeWidth="2.4" /><rect x="176" y={y + 10} width="116" height="22" fill={tone.archive} fillOpacity=".08" stroke={tone.archive} strokeWidth="1.6" /><rect x="176" y={y + 10} width={116 * archive / 200} height="22" fill={tone.archive} fillOpacity=".35" />{archive < 200 && <rect x={176 + 116 * archive / 200} y={y + 10} width={116 * (1 - archive / 200)} height="22" fill={tone.bad} fillOpacity=".6" />}<Mark x={234} y={y + 26}>{archive + ' of 200'}</Mark>{back ? <Tick x={346} y={y + 21} size={9} /> : <Unknown x={346} y={y + 21} />}</g>;
  return <><Mark x={82} y={22} color={c.muted}>time to send</Mark><Mark x={234} y={22} color={c.muted}>in the archive</Mark><Mark x={346} y={22} color={c.muted}>way back</Mark>{row(50, 'E-17, adapter', 12, 200, true)}{row(120, 'E-18, direct', 9, 182, false)}<Mark x={149} y={184} color={tone.gap}>15 min limit</Mark></>;
}

function TargetFirst() {
  const target = (x, y) => <g fill="none" stroke={tone.lead} strokeWidth="2.2">{[34, 22, 10].map(r => <circle key={r} cx={x} cy={y} r={r} />)}</g>;
  const arrow = (x, y) => <path d={`M${x + 58} ${y - 30}L${x} ${y}m2 -9l-2 9 9 1`} fill="none" stroke={tone.good} strokeWidth="3" />;
  return <><Mark x={100} y={22}>Target first</Mark>{target(100, 84)}{arrow(110, 80)}<Mark x={100} y={146}>a real test</Mark><path d="M200 12V166" stroke={c.grid} strokeWidth="2" /><Mark x={300} y={22}>Target drawn afterwards</Mark><g strokeDasharray="5 4">{target(318, 96)}</g>{arrow(318, 96)}<Mark x={300} y={146}>every shot is perfect</Mark><Mark x={200} y={186} color={c.muted}>agree the limits before you see the result</Mark></>;
}

function ThreeChecksThreeResults() {
  const row = (y, name, seen, result, icon, next, who, color) => <g><Mark x={14} y={y} anchor="start">{name}</Mark><Mark x={14} y={y + 18} anchor="start" color={c.muted}>{seen}</Mark>{icon}<Arrow x1={208} y1={y + 6} x2={236} y2={y + 6} head={7} color={c.muted} /><Mark x={244} y={y} anchor="start">{next}</Mark><Mark x={244} y={y + 18} anchor="start" color={color}>{who}</Mark></g>;
  return <><Mark x={14} y={22} anchor="start" color={c.muted}>E-18, the direct build</Mark>{row(54, 'sent in time?', '9 min of 15', true, <Tick x={180} y={58} size={9} />, 'nothing to do', '', c.muted)}<path d="M14 88H386" stroke={c.grid} strokeWidth="1.6" />{row(112, 'archive complete?', '182 of 200', false, <Cross x={180} y={116} size={8} />, 'change it, test again', 'Sol', tone.good)}<path d="M14 146H386" stroke={c.grid} strokeWidth="1.6" />{row(170, 'way back?', 'no record', null, <Unknown x={180} y={174} />, 'practise it once', 'Nadia', tone.ops)}</>;
}

function RecordsInAChain() {
  return <><Sheet x={16} y={44} w={92} h={76} title="A-04" tone={tone.lead}><Mark x={26} y={86} anchor="start">adapter</Mark><Mark x={26} y={104} anchor="start">E-17</Mark></Sheet><Arrow x1={114} y1={82} x2={200} y2={82} color={tone.gap} dashed="6 4" /><Mark x={157} y={70} color={tone.gap}>new importer</Mark><Sheet x={208} y={44} w={92} h={76} title="A-05" tone={tone.lead}><Mark x={218} y={86} anchor="start">adapter 2.2</Mark><Mark x={218} y={104} anchor="start">E-21</Mark></Sheet><path d="M208 132C180 154 90 154 62 126" fill="none" stroke={tone.lead} strokeWidth="2.2" /><path d="M58 134l3-12 9 8Z" fill={tone.lead} /><Mark x={136} y={172}>points back to the one it replaces</Mark><Colleague x={346} y={74} tone={tone.ops} /><Text x={346} y={112} lines={['going live is', 'still Nadia’s']} /></>;
}

function BothSidesNamed() {
  return <><Mark x={14} y={22} anchor="start">“We need the importer version.”</Mark><Colleague x={50} y={66} tone={c.muted} dash="4 3" /><Sheet x={176} y={44} w={46} h={44} tone={tone.gap} dash="5 3"><Label x={199} y={75} size={18} tone={tone.gap}>?</Label></Sheet><Colleague x={340} y={66} tone={tone.good} /><Mark x={102} y={72}>who?</Mark><Mark x={266} y={72}>by when?</Mark><path d="M14 106H386" stroke={c.grid} strokeWidth="2" /><Mark x={14} y={130} anchor="start">“Ivo tells Sol by Tuesday, and Sol says it arrived.”</Mark><Colleague x={50} y={174} tone={tone.archive} name="Ivo" /><Arrow x1={76} y1={172} x2={146} y2={172} color={tone.archive} /><Build x={196} y={172} name="Import 1.4" color={tone.archive} /><Arrow x1={246} y1={172} x2={312} y2={172} color={tone.archive} /><Colleague x={340} y={174} tone={tone.good} name="Sol" /><Tick x={372} y={164} size={7} /><Mark x={196} y={208}>Tuesday</Mark></>;
}

function OnePieceDiffers() {
  const row = (y, title, imp, ok) => <g><Mark x={14} y={y - 24} anchor="start">{title}</Mark><Build x={66} y={y} w={98} name="Adapter 2.1" color={tone.good} /><Build x={176} y={y} w={98} name={imp} color={ok ? tone.archive : tone.bad} dash={ok ? undefined : '5 3'} /><Build x={280} y={y} w={86} name="View 2.0" color={tone.ops} />{ok ? <Tick x={352} y={y} size={9} /> : <Cross x={352} y={y} size={8} />}</g>;
  return <>{row(56, 'What was tested on the bench', 'Import 1.4', true)}{row(130, 'What will run on the booked day', 'Import 1.5', false)}<Mark x={200} y={176}>one new piece, and the old test no longer covers it</Mark></>;
}

function WriteOrMeet() {
  return <><Mark x={100} y={22}>Everyone agrees on the facts</Mark><Sheet x={54} y={38} w={92} h={70} tone={tone.record}>{[60, 78, 96].map((y, k) => <g key={y}><Tick x={70} y={y - 2} size={5} /><path d={`M82 ${y - 2}h${[48, 40, 50][k]}`} stroke={tone.frame} strokeWidth="3" /></g>)}</Sheet><Mark x={100} y={134}>a shared note is enough</Mark><path d="M200 12V148" stroke={c.grid} strokeWidth="2" /><Mark x={302} y={22}>“Received” means two things</Mark><path d="M250 104h104" stroke={tone.frame} strokeWidth="5" />{[[264, tone.archive], [302, tone.good], [340, tone.ops]].map(([x, color]) => <Colleague key={x} x={x} y={80} s={0.9} tone={color} />)}<Mark x={302} y={134}>talk, all at once</Mark></>;
}

export default {
  'what-changes-at-a-boundary': [222, OneReadingTwoReaders], 'same-number-other-meaning': [186, SameNumberOtherMeaning], 'plug-and-adapter': [226, PlugAndAdapter],
  'read-the-interface-evidence': [164, SameCountWrongSet], 'test-window': [198, TestWindow], 'two-runs': [196, TwoRuns],
  'lead-the-design-review': [202, ThreeChecksThreeResults], 'target-first': [196, TargetFirst], 'records-in-a-chain': [182, RecordsInAChain],
  'coordinate-the-pilot': [220, BothSidesNamed], 'one-piece-differs': [188, OnePieceDiffers], 'write-or-meet': [152, WriteOrMeet],
};
