import React from 'react';
import { Arrow, c, Cell, Checklist, Commits, Cross, Diamond, Dots, Guide, Lines, Link, Mark, Note, Page, Person, Route, Rule, Status, Tick, tone, work } from './parts.jsx';

function TwoChanges() {
  return <><Mark x={12} y={22} anchor="start" weight={700} color={work.routine}>a spelling mistake</Mark><Mark x={12} y={50} anchor="start" halo="none"><tspan textDecoration="line-through">Recieved</tspan></Mark><Mark x={80} y={50} anchor="start">Received</Mark><Note x={12} y={72} anchor="start">Anyone can see it. It is easy to put right.</Note><Rule y={90} /><Mark x={12} y={114} anchor="start" weight={700} color={work.elevated}>a new way to round</Mark><Mark x={12} y={142} anchor="start" mono>2.345 MPa</Mark><Arrow x1={96} y1={137} x2={128} y2={137} /><Mark x={136} y={142} anchor="start" mono>2.34</Mark><Note x={178} y={142} anchor="start">or</Note><Mark x={200} y={142} anchor="start" mono>2.35</Mark><Note x={12} y={164} anchor="start">Both look right. Every report may change.</Note></>;
}

function SameCoreTwoLists() {
  return <><Checklist x={12} y={14} w={176} title="routine" color={work.routine} rows={[['independent review'], ['automated check']]} /><Checklist x={212} y={14} w={176} title="elevated" color={work.elevated} rows={[['independent review'], ['automated check'], ['expert reviewer'], ['reference case']]} /><path d="M190 46H195V88H190M210 46H205V88H210M195 67H205M200 67V134H164" fill="none" stroke={tone.proof} strokeWidth="2.2" /><Mark x={156} y={139} anchor="end" color={tone.proof}>never left out</Mark></>;
}

function LibraryShelf() {
  const book = (x, w, h, name, note, color) => <g><rect x={x} y={104 - h} width={w} height={h} rx="3" fill={color} fillOpacity=".2" stroke={color} strokeWidth="2" /><Mark x={x + w / 2} y={104 - h / 2 + 5} halo="none">{name}</Mark><Note x={x + w / 2} y={134}>{note}</Note></g>;
  return <>{book(16, 76, 80, 'policy', 'must do', tone.need)}{book(104, 88, 72, 'procedure', 'who does what', tone.work)}{book(204, 86, 62, 'guide v3', 'which list', tone.change)}{book(302, 82, 50, 'checklists', 'tick off', tone.proof)}<path d="M8 106H392" stroke={c.axis} strokeWidth="4" /></>;
}

function ChooseTheVariant() {
  return <><Page x={8} y={48} w={78} h={48} color={tone.need} title="change" lines={['what is it?']} /><Arrow x1={90} y1={72} x2={112} y2={72} /><Diamond x={176} y={72} w={124} h={84}><tspan x="176" dy="-6">a number</tspan><tspan x="176" dy="17">or a unit?</tspan></Diamond><Arrow x1={226} y1={50} x2={266} y2={32} /><Arrow x1={226} y1={94} x2={266} y2={114} /><Mark x={240} y={30} anchor="end">no</Mark><Mark x={240} y={126} anchor="end">yes</Mark><Cell x={270} y={14} w={118} h={36} color={work.routine} strong>routine list</Cell><Cell x={270} y={96} w={118} h={36} color={work.elevated} strong>elevated list</Cell><Route points={[[378, 54], [378, 92]]} color={tone.fault} width={2.4} /><Mark x={370} y={78} anchor="end" color={tone.fault}>it grew</Mark><Note x={200} y={158}>Ask again whenever the change gets bigger.</Note></>;
}

const clock = time => { const [h, m] = time.split(':').map(Number); return 34 + (h * 60 + m - 13.5 * 60) * 1.7; };
function ExceptionInTime() {
  return <><path d="M20 78H384" stroke={c.axis} strokeWidth="2" />{[['13:50', 'channel', 'approved', tone.change], ['14:30', 'review', 'signed', tone.proof], ['15:10', 'check', 'passed', tone.proof], ['16:00', 'r43', 'released', tone.work]].map(([time, first, second, color]) => <g key={time}><circle cx={clock(time)} cy="78" r="8" fill={color} /><Mark x={clock(time)} y={40} color={color}>{first}</Mark><Mark x={clock(time)} y={57} color={color}>{second}</Mark><Note x={clock(time)} y={104} mono>{time}</Note></g>)}<path d={`M${clock('13:50')} 118V126H${clock('16:00')}V118`} fill="none" stroke={tone.change} strokeWidth="2.2" /><Mark x={200} y={146} color={tone.change}>exception E-43 is good for this one release</Mark></>;
}

function MergeRequest() {
  return <><Note x={12} y={38} anchor="start">release</Note><Note x={12} y={118} anchor="start">branch</Note><path d="M76 34H384" stroke={tone.work} strokeWidth="3" /><path d="M104 34C124 34 122 114 146 114H238" fill="none" stroke={tone.change} strokeWidth="3" /><path d="M238 114C274 114 288 80 288 72" fill="none" stroke={tone.change} strokeWidth="3" strokeDasharray="5 4" />{[[84, 34, tone.work], [160, 114, tone.change], [200, 114, tone.change], [238, 114, tone.change], [346, 34, tone.work]].map(([x, y, color]) => <circle key={x} cx={x} cy={y} r="7" fill={color} />)}<rect x="244" y="48" width="88" height="24" rx="4" fill={c.plot} stroke={tone.proof} strokeWidth="2.2" /><Mark x={288} y={65} halo="none" color={tone.proof}>review</Mark><path d="M288 47V35" stroke={tone.proof} strokeWidth="3" /><Mark x={200} y={144}>three saved edits</Mark><Mark x={346} y={20}>merged</Mark></>;
}

function OneByteDifferent() {
  const row = (y, name, bytes, digest, odd) => <g><Mark x={12} y={y + 5} anchor="start">{name}</Mark>{bytes.map((byte, index) => <g key={index}><rect x={96 + index * 25} y={y - 13} width="22" height="26" fill={odd === index ? tone.fault : tone.work} fillOpacity=".2" stroke={odd === index ? tone.fault : tone.work} strokeWidth="1.6" /><Mark x={107 + index * 25} y={y + 5} mono halo="none">{byte}</Mark></g>)}<Arrow x1={226} y1={y} x2={258} y2={y} /><Mark x={268} y={y + 5} anchor="start" mono color={odd === undefined ? tone.proof : tone.fault}>{digest}</Mark></g>;
  return <><Note x={158} y={20}>bytes of the package</Note><Note x={310} y={20}>digest</Note>{row(48, 'approved', ['4', '1', '7', '0', '9'], '9f3c…a2')}{row(96, 'delivered', ['4', '1', '7', '1', '9'], '27b0…5e', 3)}<Mark x={200} y={136}>One byte differs, so the fingerprints differ.</Mark></>;
}

function JoinedOnARevision() {
  return <><Commits x={70} y={74} gap={130} names={['r42', 'r43', 'r44']} strong={['r43']} /><Page x={24} y={2} w={92} h={44} color={c.axis} dash="4 3" title="old check" lines={['r42']} /><path d="M70 47V62" stroke={c.axis} strokeWidth="2" strokeDasharray="4 3" /><Page x={146} y={2} w={108} h={44} color={tone.proof} title="review" lines={['r43 accepted']} /><path d="M200 47V62" stroke={tone.proof} strokeWidth="2.4" /><Page x={62} y={128} w={104} h={44} color={tone.proof} title="check" lines={['r43 passed']} /><path d="M166 142L190 110" stroke={tone.proof} strokeWidth="2.4" /><Page x={234} y={128} w={132} h={44} color={tone.work} strong title="release" lines={['r43 + digest']} /><path d="M234 142L210 110" stroke={tone.work} strokeWidth="2.4" /><Note x={330} y={44}>newer edit</Note></>;
}

function KeepItLongEnough() {
  const x = day => 88 + day * 3;
  return <>{[0, 30, 60, 90].map(day => <g key={day}><path d={`M${x(day)} 18V112`} stroke={c.grid} strokeWidth="1.4" /><Note x={x(day)} y={130}>{'day ' + day}</Note></g>)}<Mark x={12} y={39} anchor="start">in the tool</Mark><rect x={x(0)} y="24" width={x(30) - x(0)} height="22" fill={tone.limit} fillOpacity=".3" stroke={tone.limit} strokeWidth="1.8" /><Mark x={x(30) + 8} y={40} anchor="start" color={tone.fault}>deleted</Mark><Mark x={12} y={83} anchor="start">Tarn’s copy</Mark><rect x={x(0)} y="68" width={x(90) - x(0)} height="22" fill={tone.proof} fillOpacity=".3" stroke={tone.proof} strokeWidth="1.8" /><Guide d={`M${x(70)} 18V112`} color={tone.need} width={2.2} /><Mark x={x(70)} y={14} color={tone.need}>review</Mark><Mark x={200} y={156}>On day 70 only the copy can still be read.</Mark></>;
}

function ProductAndProcess() {
  return <><Mark x={12} y={24} anchor="start" weight={700}>Is the report right?</Mark><Mark x={12} y={52} anchor="start" mono>2.50 MPa</Mark><Mark x={96} y={52} anchor="start">expected</Mark><Mark x={172} y={52} anchor="start" mono>2.50 MPa</Mark><Mark x={256} y={52} anchor="start">shown</Mark><Status x={322} y={47} is="yes" /><Rule y={72} /><Mark x={12} y={98} anchor="start" weight={700}>Was the work done as agreed?</Mark>{[['request', 'yes'], ['review', 'open'], ['check', 'yes'], ['release', 'yes']].map(([name, is], index) => { const x = 46 + index * 100; return <g key={name}>{index > 0 && <path d={`M${x - 84} 128H${x - 16}`} stroke={c.axis} strokeWidth="2" />}<Status x={x} y={128} is={is} r={12} /><Mark x={x} y={160}>{name}</Mark></g>; })}</>;
}

function OwnWayToReport() {
  return <><Person x={60} y={118} /><Mark x={60} y={154}>evaluator</Mark><Person x={200} y={118} color={tone.fault} /><Mark x={200} y={154}>case owner</Mark><Person x={200} y={34} color={tone.work} /><Mark x={226} y={38} anchor="start">laboratory lead</Mark><Arrow x1={84} y1={102} x2={172} y2={48} color={tone.proof} width={2.6} /><Mark x={100} y={66} anchor="end" color={tone.proof}>reports to</Mark><path d="M86 120H168" stroke={tone.fault} strokeWidth="2.4" strokeDasharray="5 4" /><Cross x={127} y={120} size={7} /><Mark x={236} y={112} anchor="start" color={tone.fault}>cannot stop</Mark><Mark x={236} y={129} anchor="start" color={tone.fault}>or edit the finding</Mark></>;
}

function MendAndPrevent() {
  return <><Mark x={12} y={24} anchor="start" weight={700}>put this one right</Mark><Page x={12} y={34} w={92} h={44} color={tone.fault} dash="5 4" title="r44" lines={['file gone']} /><Arrow x1={108} y1={56} x2={140} y2={56} /><Page x={144} y={34} w={92} h={44} color={tone.proof} title="r44" lines={['copy found']} /><Rule y={94} /><Mark x={12} y={118} anchor="start" weight={700}>stop it from happening again</Mark><Page x={12} y={130} w={92} h={44} color={tone.change} title="template" lines={['keep a copy']} /><Arrow x1={108} y1={152} x2={132} y2={152} />{Array.from({ length: 5 }, (_, index) => <g key={index}><rect x={140 + index * 50} y="134" width="42" height="36" rx="4" fill={tone.proof} fillOpacity=".12" stroke={tone.proof} strokeWidth="1.8" /><Tick x={160 + index * 50} y={152} /></g>)}<Note x={262} y={190}>the next five releases, opened again later</Note></>;
}

export default {
  'fit-the-process-to-the-work': [174, TwoChanges],
  'same-core-two-lists': [154, SameCoreTwoLists],
  'library-shelf': [144, LibraryShelf],
  'tailor-a-project-process': [168, ChooseTheVariant],
  'exception-in-time': [156, ExceptionInTime],
  'merge-request': [154, MergeRequest],
  'one-byte-different': [146, OneByteDifferent],
  'trace-a-release-baseline': [178, JoinedOnARevision],
  'keep-it-long-enough': [166, KeepItLongEnough],
  'check-process-quality': [170, ProductAndProcess],
  'own-way-to-report': [164, OwnWayToReport],
  'mend-and-prevent': [200, MendAndPrevent],
};
