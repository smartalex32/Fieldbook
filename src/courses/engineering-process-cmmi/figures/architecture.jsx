import React from 'react';
import { Arrow, c, Cell, Commits, Cross, Diamond, Dots, Guide, Lines, Link, Mark, Note, Page, Person, Reading, Route, Rule, Status, Tick, tone } from './parts.jsx';

function FourDesks() {
  return <><Reading x={12} y={12} value="2.5 MPa" ok={false} /><Reading x={304} y={12} value="2.50 MPa" ok w={90} /><Arrow x1={104} y1={40} x2={296} y2={40} width={2.4} /><Mark x={200} y={30}>one change</Mark>{[['technician', 'sees it'], ['developer', 'changes it'], ['reviewer', 'judges it'], ['operator', 'publishes it']].map(([who, what], index) => { const x = 52 + index * 99; return <g key={who}><Person x={x} y={102} s={0.85} />{index > 0 && <Arrow x1={x - 72} y1={102} x2={x - 24} y2={102} color={tone.work} />}<Mark x={x} y={138} weight={700}>{who}</Mark><Note x={x} y={156}>{what}</Note></g>; })}</>;
}

function TrailBack() {
  const back = (from, to) => <Route points={[[from, 78], [from, 100], [to, 100], [to, 80]]} color={c.muted} dash="5 4" />;
  return <><Page x={12} y={12} w={108} h={64} color={tone.need} title="request 7" lines={['shows 2.5,', 'wants 2.50']} /><Page x={146} y={12} w={108} h={64} color={tone.proof} title="review" lines={['for request 7', 'r21 accepted']} /><Page x={280} y={12} w={108} h={64} color={tone.work} title="release" lines={['r21 is live']} /><Link x1={120} y1={44} x2={146} y2={44} /><Link x1={254} y1={44} x2={280} y2={44} />{back(334, 214)}{back(186, 66)}<Mark x={200} y={124}>a year later: why did this change?</Mark></>;
}

function TwoPlacesInLife() {
  const stages = [['need', 60], ['develop', 108], ['use', 148], ['retire', 60]];
  let at = 12;
  return <>{stages.map(([name, w]) => { const x = at; at += w; return <g key={name}><path d={`M${x} 24H${x + w - 12}L${x + w - 2} 42L${x + w - 12} 60H${x}L${x + 8} 42Z`} fill={tone.frame} fillOpacity=".12" stroke={tone.frame} strokeWidth="1.8" /><Mark x={x + w / 2} y={47} halo="none">{name}</Mark></g>; })}{[126, 254].map(x => <g key={x}><path d={`M${x - 22} 66V84H${x + 22}V66`} fill="none" stroke={tone.work} strokeWidth="2.2" /><Mark x={x} y={105} color={tone.work}>change review</Mark></g>)}<Path d="M250 113C236 138 150 138 134 115" /><Mark x={222} y={154} color={tone.fault}>a check in use fails: go back</Mark></>;
}
function Path({ d }) { return <><path d={d} fill="none" stroke={tone.fault} strokeWidth="2" strokeDasharray="5 4" /><path d="M130 126L131 115L140 121" fill="none" stroke={tone.fault} strokeWidth="2" /></>; }

function Handoff() {
  return <><Page x={6} y={44} w={76} h={62} color={tone.need} title="ready" lines={['with an', 'example']} /><Arrow x1={84} y1={76} x2={104} y2={76} width={2.4} /><Page x={108} y={44} w={86} h={62} title="develop" lines={['makes r21']} /><Arrow x1={196} y1={76} x2={212} y2={76} width={2.4} /><Diamond x={256} y={76} w={82} h={62}>review</Diamond><Arrow x1={299} y1={76} x2={316} y2={76} color={tone.proof} width={2.4} /><Mark x={302} y={39} color={tone.proof}>yes</Mark><Page x={320} y={44} w={74} h={62} color={tone.work} title="release" lines={['r21,', 'checked']} /><Route points={[[256, 109], [256, 136], [151, 136], [151, 110]]} color={tone.fault} width={2.4} /><Mark x={266} y={134} anchor="start" color={tone.fault}>no: revise it</Mark><Note x={8} y={20} anchor="start">no example?</Note><Note x={8} y={36} anchor="start">do not start</Note></>;
}

function StoredAndShown() {
  const row = (y, name, stored, shown, ok, text) => <g><Mark x={12} y={y + 5} anchor="start">{name}</Mark><Mark x={146} y={y + 5} mono color={stored === '2.496' ? c.ink : tone.fault}>{stored}</Mark><Mark x={226} y={y + 5} mono color={shown === '2.50' ? c.ink : tone.fault}>{shown}</Mark><Status x={270} y={y} is={ok ? 'yes' : 'no'} r={9} /><Mark x={288} y={y + 5} anchor="start" color={ok ? tone.proof : tone.fault}>{text}</Mark></g>;
  return <><Note x={146} y={20}>stored</Note><Note x={226} y={20}>shown</Note>{row(46, 'today', '2.496', '2.5', false, 'fix needed')}<Rule y={66} />{row(88, 'first try', '2.500', '2.50', false, 'back to work')}{row(120, 'second try', '2.496', '2.50', true, 'release it')}{row(152, 'live report', '2.496', '2.5', false, 'open follow-up')}</>;
}

function OwnerAndCases() {
  return <><Person x={56} y={46} /><Mark x={56} y={84} weight={700}>process owner</Mark><Mark x={137} y={38}>looks after</Mark><Arrow x1={90} y1={48} x2={184} y2={48} /><Page x={188} y={18} w={108} h={60} color={tone.change} strong title="shared guide" lines={['version 3']} /><path d="M242 80V96M62 114V96H338V114M200 96V114" fill="none" stroke={c.ink} strokeWidth="2" />{[62, 200, 338].map((x, index) => <g key={x}><Cell x={x - 46} y={116} w={92} h={34} color={tone.work}>{`change ${index + 12}`}</Cell><Note x={x} y={170}>{['typo', 'rounding', 'new unit'][index]}</Note></g>)}<Mark x={304} y={44} anchor="start">every change</Mark><Mark x={304} y={62} anchor="start">follows it</Mark></>;
}

function WhoDecides() {
  return <>{[['developer', 'makes r21'], ['reviewer', 'says yes or no'], ['operator', 'releases r21']].map(([who, what], index) => { const x = 66 + index * 134; return <g key={who}><Person x={x} y={36} color={index === 1 ? tone.proof : tone.need} /><Mark x={x} y={76} weight={700}>{who}</Mark><Note x={x} y={94}>{what}</Note>{index > 0 && <Arrow x1={x - 100} y1={36} x2={x - 34} y2={36} color={tone.work} />}</g>; })}<path d="M66 104V114H200V104" fill="none" stroke={tone.fault} strokeWidth="2.2" /><Mark x={133} y={134} color={tone.fault}>never the same person</Mark></>;
}

function FindTheApprover() {
  return <><Person x={32} y={70} /><Mark x={32} y={108}>new here</Mark><Arrow x1={60} y1={56} x2={120} y2={36} color={tone.proof} width={2.4} /><Page x={124} y={10} w={110} h={48} color={tone.proof} title="guide v3" lines={['reviewer: Kim']} /><Status x={256} y={34} is="yes" /><Mark x={274} y={39} anchor="start">found in a minute</Mark><Arrow x1={60} y1={84} x2={120} y2={106} color={tone.fault} width={2.4} dashed="5 4" /><Page x={124} y={82} w={110} h={48} color={tone.fault} dash="5 4" title="old chat" lines={['“ask Sam?”']} /><Status x={256} y={106} is="no" /><Mark x={274} y={111} anchor="start">Sam has left</Mark></>;
}

function NestedModel() {
  return <><rect x="8" y="10" width="384" height="174" rx="8" fill={tone.frame} fillOpacity=".06" stroke={tone.frame} strokeWidth="2" /><Mark x={20} y={31} anchor="start" weight={700}>domain: Development</Mark><rect x="20" y="42" width="360" height="130" rx="7" fill={tone.need} fillOpacity=".06" stroke={tone.need} strokeWidth="2" /><Mark x={32} y={62} anchor="start" color={tone.need}>Capability Area: a group of topics</Mark><rect x="32" y="72" width="220" height="90" rx="6" fill={tone.change} fillOpacity=".08" stroke={tone.change} strokeWidth="2" /><Mark x={44} y={92} anchor="start" color={tone.change}>Practice Area: one topic</Mark>{[1, 2, 3].map((level, index) => <Cell key={level} x={44 + index * 68} y={104} w={62} h={46} color={tone.work}>{`level ${level}`}</Cell>)}<rect x="262" y="72" width="108" height="90" rx="6" fill="none" stroke={tone.change} strokeWidth="1.8" strokeDasharray="5 4" /><Note x={316} y={112}>another</Note><Note x={316} y={130}>topic</Note></>;
}

function TwoScales() {
  const base = 124;
  const bar = (x, level, name, color) => <g key={name}>{[1, 2, 3].map(step => <rect key={step} x={x} y={base - step * 26} width="40" height="22" rx="2" fill={color} fillOpacity={step <= level ? 0.42 : 0.04} stroke={color} strokeWidth="1.6" strokeDasharray={step <= level ? undefined : '3 3'} />)}<Mark x={x + 20} y={base + 16} mono>{level}</Mark><Note x={x + 20} y={base + 34}>{name}</Note></g>;
  return <><Mark x={96} y={20} weight={700}>capability</Mark><Note x={96} y={37}>one level for each topic</Note>{bar(18, 3, 'topic 1', tone.change)}{bar(76, 2, 'topic 2', tone.change)}{bar(134, 1, 'topic 3', tone.change)}<path d="M200 10V160" stroke={c.line} /><Mark x={300} y={20} weight={700}>maturity</Mark><Note x={300} y={37}>one level for the whole set</Note><path d="M218 124H242V108H268V92H294V76H320V60H346V46H376V124Z" fill={tone.work} fillOpacity=".12" stroke={tone.work} strokeWidth="2" strokeLinejoin="round" />{[0, 1, 2, 3, 4, 5].map(level => <Mark key={level} x={230 + level * 26 + (level === 5 ? 3 : 0)} y={140} mono>{level}</Mark>)}<Note x={300} y={158}>each step keeps the last</Note></>;
}

function SampleAndScope() {
  const spots = Array.from({ length: 84 }, (_, index) => [24 + index % 14 * 27, 30 + Math.floor(index / 14) * 20]);
  return <>{spots.map(([x, y], index) => { const inside = index % 14 < 4 && index < 28; return <circle key={index} cx={x} cy={y} r="5.5" fill={inside ? tone.proof : c.axis} fillOpacity={inside ? 0.7 : 0.16} stroke={inside ? tone.proof : c.axis} strokeWidth="1.2" />; })}<rect x="12" y="18" width="106" height="44" rx="6" fill="none" stroke={tone.proof} strokeWidth="2.4" /><Guide d="M64.5 62V160H146" color={tone.proof} /><Mark x={150} y={165} anchor="start" color={tone.proof}>eight releases looked at by Tarn</Mark><Note x={150} y={184} anchor="start">everything else is still unknown</Note></>;
}

export default {
  'follow-a-change': [168, FourDesks],
  'trail-back': [134, TrailBack],
  'two-places-in-life': [164, TwoPlacesInLife],
  'map-the-process': [146, Handoff],
  'stored-and-shown': [170, StoredAndShown],
  'assign-process-ownership': [180, OwnerAndCases],
  'who-decides': [144, WhoDecides],
  'find-the-approver': [140, FindTheApprover],
  'nested-model': [194, NestedModel],
  'read-cmmi-claims': [168, TwoScales],
  'sample-and-scope': [194, SampleAndScope],
};
