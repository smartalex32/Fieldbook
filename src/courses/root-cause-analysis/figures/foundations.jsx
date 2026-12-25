import React from 'react';
import { Arrow, Bottle, c, Cell, Clock, Cross, Dots, Guide, Lines, Link, Mark, Note, Page, Passage, Person, Report, Rule, Sentence, Shelf, Span, station, Status, tone } from './parts.jsx';

function SourceAndReport() {
  return <><Bottle x={60} y={24} name="A" value="23" /><Bottle x={130} y={24} name="B" value="31" /><Note x={95} y={114}>what the stations sent</Note><Arrow x1={170} y1={56} x2={252} y2={56} width={2.6} /><Status x={211} y={32} is="open" /><Report x={272} y={16} /><Note x={318} y={114}>what was published</Note></>;
}

function SomewhereInBetween() {
  return <><Passage y={62} bad={4} /><Mark x={32} y={24} color={tone.proof}>B is 31</Mark><Mark x={368} y={24} color={tone.fault}>B is 23</Mark><path d="M66 118V128H334V118" fill="none" stroke={tone.limit} strokeWidth="2.2" /><Mark x={200} y={148} color={tone.limit}>it changed somewhere in here</Mark></>;
}

function ExpectedAndObserved() {
  const x = value => 30 + value * 9.4;
  return <><path d={`M${x(0)} 74H${x(36)}`} stroke={c.axis} strokeWidth="2" />{[0, 10, 20, 30].map(at => <g key={at}><path d={`M${x(at)} 70V78`} stroke={c.axis} strokeWidth="1.8" /><Note x={x(at)} y={96} mono>{at}</Note></g>)}
    <circle cx={x(31)} cy="74" r="8" fill={tone.proof} /><circle cx={x(23)} cy="74" r="7" fill={c.plot} stroke={tone.fault} strokeWidth="3" /><Mark x={x(31)} y={56} color={tone.proof}>source 31</Mark><Mark x={x(23)} y={56} color={tone.fault} anchor="end">report 23</Mark><Span x1={x(23)} y1={24} x2={x(31)} y2={24} /><Mark x={x(27)} y={16}>8 apart</Mark><Note x={200} y={122}>station B, 09:00 report, micrograms per litre</Note></>;
}

function CheckedAndUnknown() {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  return <>{days.map((day, column) => <Mark key={day} x={106 + column * 62} y={22}>{day}</Mark>)}{['A', 'B'].map((name, row) => <g key={name}><Mark x={12} y={58 + row * 48} anchor="start" color={station[name]} weight={700}>{'station ' + name}</Mark>{days.map((day, column) => { const checked = column === 4; const wrong = checked && name === 'B'; const color = wrong ? tone.fault : checked ? tone.proof : c.axis; return <g key={day}><rect x={82 + column * 62} y={36 + row * 48} width="48" height="36" rx="4" fill={color} fillOpacity={checked ? 0.18 : 0.04} stroke={color} strokeWidth="1.8" strokeDasharray={checked ? undefined : '4 3'} />{checked ? <Status x={106 + column * 62} y={54 + row * 48} is={wrong ? 'no' : 'yes'} /> : <Note x={106 + column * 62} y={59 + row * 48}>?</Note>}</g>; })}</g>)}<Mark x={82} y={150} anchor="start">Checked: two rows. One is wrong.</Mark><Note x={82} y={169} anchor="start">Eight rows have not been looked at.</Note></>;
}

function LabelOrStatement() {
  return <><Mark x={12} y={24} anchor="start" weight={700}>a label</Mark><Sentence x={12} y={50} parts={['“The ', ['data pipeline', tone.fault], ' has a ', ['defect', tone.fault], '.”']} /><Note x={12} y={72} anchor="start">Which part? What would show it?</Note><Rule y={90} /><Mark x={12} y={114} anchor="start" weight={700}>two things you can look up</Mark><Sentence x={12} y={140} parts={['“The source record for B says ', ['31', tone.proof], '.']} /><Sentence x={12} y={163} parts={['The published row for B says ', ['23', tone.fault], '.”']} /></>;
}

function WarnOrPause() {
  return <><Report x={20} y={30} /><path d="M118 70H188" stroke={c.axis} strokeWidth="2.4" /><rect x="190" y="38" width="12" height="64" rx="2" fill={tone.limit} fillOpacity=".5" stroke={tone.limit} strokeWidth="2" /><Mark x={196} y={26} color={tone.limit}>on hold</Mark><path d="M204 70H290" stroke={c.axis} strokeWidth="2" strokeDasharray="4 5" /><Person x={330} y={68} /><Mark x={330} y={104}>decides about</Mark><Mark x={330} y={121}>the water</Mark><Note x={196} y={122}>until B is explained</Note></>;
}

function RestartEmptiesShelf() {
  return <><Mark x={70} y={20} weight={700}>before</Mark><Shelf x={22} y={30} slots={[['17 Jan', 'A', 23]]} /><Arrow x1={126} y1={50} x2={258} y2={50} width={2.6} /><Mark x={192} y={40}>restart</Mark><Mark x={318} y={20} weight={700}>after</Mark><Shelf x={270} y={30} slots={[['17 Jan', null]]} /><Mark x={318} y={92} color={tone.fault}>the clue is gone</Mark><Arrow x1={70} y1={76} x2={70} y2={106} color={tone.proof} /><Page x={22} y={110} w={150} h={50} color={tone.proof} title="copy kept" lines={['17 Jan holds 23 (A)']} /><Mark x={184} y={140} anchor="start" color={tone.proof}>copy first, then restart</Mark></>;
}

function BoundaryMoves() {
  const x = run => 100 + run * 40;
  const row = (y, time, from, to, note) => <g><Mark x={12} y={y + 5} anchor="start">{time}</Mark>{Array.from({ length: 7 }, (_, run) => <circle key={run} cx={x(run)} cy={y} r="8" fill={run >= from && run <= to ? tone.fault : c.plot} fillOpacity={run >= from && run <= to ? 0.7 : 1} stroke={run >= from && run <= to ? tone.fault : c.axis} strokeWidth="1.8" />)}<Note x={100} y={y + 29} anchor="start">{note}</Note></g>;
  return <><Note x={12} y={20} anchor="start">run</Note>{Array.from({ length: 7 }, (_, run) => <Note key={run} x={x(run)} y={20} mono>{run + 1}</Note>)}{row(42, '09:20', 3, 3, 'one report is known to be wrong')}{row(98, '10:05', 0, 6, 'all are in doubt until checked')}{row(154, '11:40', 3, 5, 'runs 1 to 3 and 7 agree with their source')}</>;
}

function TwoRecordsOneReport() {
  const x = second => 44 + second * 30;
  return <><path d={`M${x(0)} 86H${x(10)}`} stroke={c.axis} strokeWidth="2" />{[0, 5, 10].map(at => <Note key={at} x={x(at)} y={106} mono>{`09:00:${String(at).padStart(2, '0')}`}</Note>)}<circle cx={x(3)} cy="86" r="7" fill={tone.work} /><circle cx={x(8)} cy="86" r="7" fill={tone.proof} /><Mark x={x(3)} y={36} color={tone.work}>writer: “sent”</Mark><Mark x={x(8)} y={36} color={tone.proof}>reader: “received”</Mark><Guide d={`M${x(3)} 44V76M${x(8)} 44V76`} /><Mark x={200} y={134}>Both are true. They describe different moments.</Mark></>;
}

function SharpButWrong() {
  return <><Mark x={100} y={20} weight={700}>fine marks</Mark><rect x="24" y="32" width="152" height="40" rx="5" fill={c.plot} stroke={tone.fault} strokeWidth="2.2" /><Mark x={100} y={58} mono>12:00:07.213</Mark><Mark x={100} y={94} color={tone.fault}>four seconds fast</Mark><path d="M200 10V104" stroke={c.line} /><Mark x={300} y={20} weight={700}>coarse marks</Mark><rect x="224" y="32" width="152" height="40" rx="5" fill={c.plot} stroke={tone.proof} strokeWidth="2.2" /><Mark x={300} y={58} mono>12:00:03</Mark><Mark x={300} y={94} color={tone.proof}>right to one second</Mark><Note x={200} y={126} color={c.ink}>true time 12:00:03</Note></>;
}

function RecordWithItsHistory() {
  const tag = (x, y, x1, y1, title, text, color) => <g><path d={`M${x1} ${y1}L${x + 66} ${y + (y > 90 ? 0 : 42)}`} stroke={color} strokeWidth="1.8" /><Cell x={x} y={y} w={132} h={42} color={color} /><Note x={x + 10} y={y + 17} anchor="start">{title}</Note><Mark x={x + 10} y={y + 34} anchor="start">{text}</Mark></g>;
  return <><Page x={130} y={74} w={140} h={52} strong title="record W27" lines={['cache hit, 17 Jan']} />{tag(12, 10, 160, 76, 'made by', 'worker, version 4', tone.work)}{tag(256, 10, 240, 76, 'collected', 'Fri 10:12, by Ana', tone.work)}{tag(12, 148, 160, 126, 'cut from the log by', 'date = 17 Jan', tone.limit)}{tag(256, 148, 240, 126, 'full copy', 'archive 0117-W', tone.proof)}</>;
}

function LoggedBeforeDone() {
  const x = [70, 200, 330];
  return <><path d="M30 70H376" stroke={c.axis} strokeWidth="2" />{[['ready to write', tone.proof], ['writing fails', tone.fault], ['nothing saved', tone.fault]].map(([name, color], index) => <g key={name}><circle cx={x[index]} cy="70" r="7" fill={index ? c.plot : color} stroke={color} strokeWidth="2.4" /><Mark x={x[index]} y={98} color={color}>{name}</Mark></g>)}<Page x={26} y={8} w={88} h={34} color={tone.proof} title="log: ready" /><Guide d="M70 44V62" /><Note x={200} y={36}>not logged</Note><Note x={330} y={36}>not logged</Note><Mark x={200} y={128}>The log entry was true when it was made.</Mark></>;
}

function SilenceNeedsCover() {
  const x = minute => 90 + minute * 29;
  const row = (y, name, off, verdict, color) => <g><Mark x={12} y={y + 5} anchor="start">{name}</Mark><path d={`M${x(0)} ${y}H${x(10)}`} stroke={c.axis} strokeWidth="2" />{[0.6, 1.8, 2.9].map(at => <path key={at} d={`M${x(at)} ${y - 9}V${y + 9}`} stroke={tone.work} strokeWidth="3" />)}{off && <rect x={x(3.6)} y={y - 14} width={x(8.4) - x(3.6)} height="28" fill={tone.limit} fillOpacity=".22" stroke={tone.limit} strokeDasharray="4 3" />}<path d={`M${x(9.2)} ${y - 9}V${y + 9}`} stroke={tone.work} strokeWidth="3" /><Mark x={x(6)} y={y + (off ? 5 : -9)} color={off ? tone.limit : c.muted}>{off ? 'logging off' : 'no entries'}</Mark><Mark x={x(0)} y={y + 36} anchor="start" color={color}>{verdict}</Mark></g>;
  return <>{row(34, 'log on', false, 'silence counts, if this event is logged and kept', tone.proof)}{row(104, 'log off', true, 'silence says nothing at all', tone.fault)}</>;
}

const seconds = second => 28 + (second - 4) * 17;
const closer = second => 72 + (second - 8) * 12;
function Interval({ y, at, bound, name, color, x = seconds }) {
  return <g><path d={`M${x(at - bound)} ${y}H${x(at + bound)}`} stroke={color} strokeWidth="9" strokeOpacity=".34" /><path d={`M${x(at - bound)} ${y - 8}V${y + 8}M${x(at + bound)} ${y - 8}V${y + 8}`} stroke={color} strokeWidth="2.4" /><circle cx={x(at)} cy={y} r="5" fill={color} />{name && <Mark x={x(at)} y={y - 13} color={color}>{name}</Mark>}</g>;
}

function ReadingWithMargin() {
  return <><Clock x={36} y={36} r={20} color={tone.work} /><Mark x={68} y={32} anchor="start">reads 12 s</Mark><Note x={68} y={50} anchor="start">wrong by 4 s at most</Note><path d={`M${seconds(4)} 116H${seconds(25)}`} stroke={c.axis} strokeWidth="1.8" />{[4, 8, 12, 16, 20, 24].map(at => <Note key={at} x={seconds(at)} y={135} mono>{at}</Note>)}<Interval y={96} at={12} bound={4} name="any time from 8 s to 16 s" color={tone.work} /></>;
}

function OverlapTouchApart() {
  return <>{[[4, 'either order', tone.limit], [2, 'ingress first, or tied', tone.limit], [1, 'ingress was first', tone.proof]].map(([bound, text, color], index) => { const y = 30 + index * 66; return <g key={bound}><Interval y={y} at={12} bound={bound} x={closer} color={tone.need} /><Interval y={y + 22} at={16} bound={bound} x={closer} color={c.ink} /><Mark x={236} y={y + 5} anchor="start" mono>{'±' + bound + ' s'}</Mark><Mark x={236} y={y + 27} anchor="start" color={color}>{text}</Mark><Mark x={8} y={y + 5} color={tone.need} anchor="start">ingress</Mark><Mark x={8} y={y + 27} anchor="start">worker</Mark></g>; })}<path d={`M${closer(7)} 200H${closer(21)}`} stroke={c.axis} strokeWidth="1.8" />{[8, 12, 16, 20].map(at => <Note key={at} x={closer(at)} y={218} mono>{at}</Note>)}</>;
}

function FirstIsNotCause() {
  return <><Cell x={18} y={58} w={104} h={38} color={tone.change} strong>09:00 change</Cell><Arrow x1={124} y1={70} x2={206} y2={38} /><Arrow x1={124} y1={84} x2={206} y2={118} /><Cell x={210} y={18} w={150} h={36} color={tone.limit}>09:02 alert one</Cell><Cell x={210} y={102} w={150} h={36} color={tone.limit}>09:03 alert two</Cell><path d="M286 56V100" stroke={tone.fault} strokeWidth="2.4" strokeDasharray="5 5" /><Status x={286} y={78} is="no" /><Mark x={304} y={83} anchor="start" color={tone.fault}>no link</Mark></>;
}

function OneThingChanged() {
  const row = (y, label, left, right, changed) => <g><Note x={12} y={y + 5} anchor="start">{label}</Note><Mark x={160} y={y + 5}>{left}</Mark><Mark x={300} y={y + 5} color={changed ? tone.change : c.ink} weight={changed ? 750 : 600}>{right}</Mark>{changed && <rect x="106" y={y - 14} width="248" height="28" rx="4" fill="none" stroke={tone.change} strokeWidth="2.2" />}</g>;
  return <><Mark x={160} y={20} weight={700}>run 1</Mark><Mark x={300} y={20} weight={700}>run 2</Mark>{row(46, 'samples', '23, 31', '23, 31')}{row(74, 'order', 'A, then B', 'A, then B')}{row(102, 'settings', 'same', 'same')}{row(136, 'version', 'old', 'new', true)}<Rule y={160} />{row(182, 'report for B', '31', '23')}<Status x={196} y={182} is="yes" r={9} /><Status x={336} y={182} is="no" r={9} /></>;
}

function FiveDialsTurned() {
  const names = ['data', 'settings', 'code', 'machine', 'logging'];
  const row = (y, turned, text, color) => <g>{names.map((name, index) => { const on = turned.includes(index); const x = 46 + index * 62; return <g key={name}><circle cx={x} cy={y} r="15" fill={on ? tone.change : c.axis} fillOpacity={on ? 0.24 : 0.07} stroke={on ? tone.change : c.axis} strokeWidth="2" /><path d={`M${x} ${y}L${on ? x + 9 : x} ${on ? y - 8 : y - 12}`} stroke={on ? tone.change : c.axis} strokeWidth="2.6" /></g>; })}<Mark x={46 - 15} y={y + 36} anchor="start" color={color}>{text}</Mark></g>;
  return <>{names.map((name, index) => <Note key={name} x={46 + index * 62} y={18}>{name}</Note>)}{row(46, [0, 1, 2, 3, 4], 'Five turned at once. Which one mattered?', tone.fault)}{row(120, [2], 'One turned. A new result points to it.', tone.proof)}<Status x={362} y={46} is="open" /><Status x={362} y={120} is="yes" /></>;
}

function AloneAndTogether() {
  const run = (x, title, bottles, output, ok) => <g><Mark x={x} y={20} weight={700}>{title}</Mark>{bottles.map((name, index) => <Bottle key={name} x={x + (index - (bottles.length - 1) / 2) * 42} y={30} name={name} value={name === 'A' ? 23 : 31} />)}<Arrow x1={x} y1={106} x2={x} y2={130} /><Mark x={x} y={150} mono>{output}</Mark><Status x={x} y={172} is={ok ? 'yes' : 'no'} /></g>;
  return <>{run(66, 'A alone', ['A'], '23', true)}{run(192, 'B alone', ['B'], '31', true)}{run(326, 'both', ['A', 'B'], '23, 23', false)}<path d="M129 12V184M256 12V184" stroke={c.line} /></>;
}

export default {
  'from-symptom-to-question': [124, SourceAndReport],
  'somewhere-in-between': [160, SomewhereInBetween],
  'define-the-discrepancy': [134, ExpectedAndObserved],
  'checked-and-unknown': [180, CheckedAndUnknown],
  'label-or-statement': [176, LabelOrStatement],
  'warn-or-pause': [134, WarnOrPause],
  'contain-and-preserve': [172, RestartEmptiesShelf],
  'boundary-moves': [196, BoundaryMoves],
  'what-the-record-can-show': [146, TwoRecordsOneReport],
  'sharp-but-wrong': [142, SharpButWrong],
  'preserve-evidence': [202, RecordWithItsHistory],
  'logged-before-done': [140, LoggedBeforeDone],
  'silence-needs-cover': [152, SilenceNeedsCover],
  'bound-event-order': [146, ReadingWithMargin],
  'overlap-touch-apart': [228, OverlapTouchApart],
  'first-is-not-cause': [152, FirstIsNotCause],
  'compare-with-a-baseline': [200, OneThingChanged],
  'five-dials-turned': [168, FiveDialsTurned],
  'alone-and-together': [192, AloneAndTogether],
};
