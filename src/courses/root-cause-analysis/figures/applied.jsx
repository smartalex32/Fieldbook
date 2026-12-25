import React from 'react';
import { Arrow, Bottle, c, Cell, Cross, Gate, Guide, Lines, Link, Mark, Note, Page, Passage, Person, Report, Route, Rule, Shelf, SideGate, station, Status, tone } from './parts.jsx';

function ThreeRoutesToOneValue() {
  const row = (y, name, detail, bad) => <g>{[96, 176, 256].map((x, index) => <g key={x}>{index > 0 && <path d={`M${x - 62} ${y}H${x - 16}`} stroke={c.axis} strokeWidth="2" />}<circle cx={x} cy={y} r="11" fill={index === bad ? tone.fault : c.plot} fillOpacity={index === bad ? 0.3 : 1} stroke={index === bad ? tone.fault : c.axis} strokeWidth="2.2" />{index === bad && <Cross x={x} y={y} size={5} />}</g>)}<Mark x={12} y={y + 5} anchor="start">{name}</Mark><path d={`M270 ${y}L330 88`} stroke={c.axis} strokeWidth="1.6" /><Note x={96} y={y + 29} anchor="start">{detail}</Note></g>;
  return <><Note x={96} y={18}>source</Note><Note x={176} y={18}>parsing</Note><Note x={256} y={18}>lookup</Note>{row(42, '1', 'no record for B at all', 0)}{row(98, '2', 'record says 31, parsed as 23', 1)}{row(154, '3', 'parsed as 31, swapped on lookup', 2)}<circle cx="352" cy="90" r="22" fill={tone.fault} fillOpacity=".18" stroke={tone.fault} strokeWidth="2.4" /><Mark x={352} y={95} mono halo="none">23</Mark></>;
}

function WhoSeesWhat() {
  return <><Passage y={112} /><path d="M12 82V74H138V82M178 82V74H306V82M346 82V74H390V82" fill="none" stroke={tone.need} strokeWidth="2" />{[[75, 'source owner'], [242, 'operator'], [368, 'author']].map(([x, name]) => <g key={name}><Person x={x} y={38} s={0.8} /><Mark x={x} y={66}>{name}</Mark></g>)}</>;
}

function WhyChainWithProof() {
  const steps = [['The report shows 23 for B.', 'yes', 'report file'], ['The lookup gave back A’s value.', 'yes', 'trace'], ['A and B use the same label.', 'yes', 'key in the trace'], ['Release 4 left the station out.', 'yes', 'release list']];
  return steps.map(([text, is, proof], index) => <g key={text}><Mark x={42} y={26 + index * 48} anchor="start">{text}</Mark><Note x={390} y={26 + index * 48} anchor="end">{proof}</Note><Status x={20} y={21 + index * 48} is={is} r={9} />{index < 3 && <><Arrow x1={20} y1={34 + index * 48} x2={20} y2={56 + index * 48} width={1.8} /><Mark x={42} y={49 + index * 48} anchor="start" color={tone.change}>why?</Mark></>}</g>);
}

function WhyBranches() {
  return <><Cell x={120} y={10} w={160} h={36} color={tone.fault} strong>wrong row published</Cell><path d="M200 46V66M92 84V66H308V84" fill="none" stroke={c.ink} strokeWidth="2" /><Mark x={206} y={62} anchor="start" color={tone.change}>why?</Mark><Cell x={16} y={84} w={152} h={36} color={tone.limit}>two rows, one label</Cell><Cell x={232} y={84} w={152} h={36} color={tone.limit}>nobody noticed</Cell><Arrow x1={92} y1={122} x2={92} y2={146} /><Arrow x1={308} y1={122} x2={308} y2={146} /><Mark x={92} y={164}>the label is only a date</Mark><Mark x={308} y={164}>the check counts rows</Mark></>;
}

function ForgotToCondition() {
  return <><Person x={40} y={42} /><Mark x={72} y={34} anchor="start">“The reviewer missed it.”</Mark><Note x={72} y={53} anchor="start">Blames a person and stops there.</Note><Rule y={74} /><Mark x={12} y={98} anchor="start" weight={700}>What could the reviewer see?</Mark><Page x={12} y={110} w={150} h={52} color={tone.limit} title="preview" lines={['2 rows received']} /><Status x={178} y={136} is="yes" /><Mark x={204} y={132} anchor="start">Nothing on the screen</Mark><Mark x={204} y={150} anchor="start">showed a mismatch.</Mark></>;
}

function Fishbone() {
  const rib = (x, top, name, idea) => <g><path d={`M${x} ${top ? 44 : 156}L${x + 44} 100`} stroke={tone.work} strokeWidth="2.4" /><Mark x={x - 4} y={top ? 20 : 176} weight={700}>{name}</Mark><Note x={x - 4} y={top ? 37 : 193}>{idea}</Note></g>;
  return <><path d="M24 100H300" stroke={tone.work} strokeWidth="4" /><path d="M298 78L388 78V122L298 122L280 100Z" fill={tone.fault} fillOpacity=".16" stroke={tone.fault} strokeWidth="2.2" /><Mark x={338} y={96} halo="none">B shows 23</Mark><Mark x={338} y={114} halo="none">not 31</Mark>{rib(64, true, 'source', 'sample missing?')}{rib(196, true, 'reading it', 'parser changed?')}{rib(64, false, 'shelf', 'shared label?')}{rib(196, false, 'publishing', 'value replaced?')}</>;
}

function CrowdedBranch() {
  return <><Mark x={12} y={22} anchor="start" weight={700}>ideas written down</Mark>{[['shelf', 6], ['publishing', 1]].map(([name, count], row) => <g key={name}><Mark x={12} y={50 + row * 30} anchor="start">{name}</Mark>{Array.from({ length: count }, (_, index) => <circle key={index} cx={110 + index * 26} cy={45 + row * 30} r="8" fill={tone.limit} fillOpacity=".3" stroke={tone.limit} strokeWidth="2" />)}</g>)}<Rule y={96} /><Mark x={12} y={120} anchor="start" weight={700}>evidence found</Mark><Mark x={12} y={148} anchor="start">shelf</Mark><Status x={110} y={143} is="yes" r={9} /><Note x={130} y={148} anchor="start">one trace of a wrong lookup</Note><Mark x={12} y={176} anchor="start">publishing</Mark><Status x={110} y={171} is="no" r={9} /><Note x={130} y={176} anchor="start">file matches what the worker sent</Note></>;
}

function IdeaToTest() {
  return <><Cell x={12} y={24} w={108} h={56} color={tone.limit} /><Mark x={66} y={48} halo="none">the parser</Mark><Mark x={66} y={66} halo="none">spoils B</Mark><Note x={66} y={16}>idea</Note><Arrow x1={124} y1={52} x2={148} y2={52} /><Cell x={152} y={24} w={108} h={56} color={tone.change} /><Mark x={206} y={48} halo="none">it alone</Mark><Mark x={206} y={66} halo="none">gives 23</Mark><Note x={206} y={16}>prediction</Note><Arrow x1={264} y1={52} x2={288} y2={52} /><Cell x={292} y={24} w={96} h={56} color={tone.proof} strong /><Mark x={340} y={48} halo="none">run it, and</Mark><Mark x={340} y={66} halo="none">read B</Mark><Note x={340} y={16}>check</Note><Mark x={200} y={112}>An idea with no prediction cannot be checked.</Mark></>;
}

function CausesWithEvidence() {
  return <><Cell x={12} y={78} w={92} h={40} color={tone.change} strong>release 4</Cell><Arrow x1={106} y1={88} x2={158} y2={48} color={tone.proof} width={2.6} /><Arrow x1={106} y1={108} x2={158} y2={148} color={tone.proof} width={2.6} /><Cell x={162} y={24} w={104} h={40}>new parser</Cell><Cell x={162} y={132} w={104} h={40}>new label</Cell><Arrow x1={268} y1={52} x2={300} y2={82} color={tone.limit} dashed="5 5" width={2.6} /><Arrow x1={268} y1={144} x2={300} y2={114} color={tone.limit} dashed="5 5" width={2.6} /><Cell x={304} y={78} w={84} h={40} color={tone.fault} strong>B is 23</Cell><path d="M12 200H44" stroke={tone.proof} strokeWidth="2.8" /><Mark x={52} y={205} anchor="start">seen in the release list</Mark><path d="M218 200H250" stroke={tone.limit} strokeWidth="2.8" strokeDasharray="5 5" /><Mark x={258} y={205} anchor="start">only suggested</Mark></>;
}

function OneDriverTwoEffects() {
  return <><Cell x={12} y={66} w={112} h={42} color={tone.change} strong>flood exercise</Cell><Arrow x1={126} y1={78} x2={170} y2={44} /><Arrow x1={126} y1={96} x2={170} y2={130} /><Cell x={174} y={22} w={104} h={38} color={tone.limit}>more reports</Cell><Cell x={174} y={114} w={104} h={38} color={tone.limit}>more logging</Cell><Arrow x1={280} y1={46} x2={307} y2={72} color={tone.proof} width={2.6} /><Arrow x1={280} y1={128} x2={307} y2={102} color={tone.limit} dashed="5 5" /><Cell x={312} y={68} w={78} h={38} color={tone.fault} strong>slower</Cell><Status x={326} y={130} is="open" r={9} /></>;
}

function LoopLaidOut() {
  const queue = [18, 34, 58];
  return <><path d="M30 130H376" stroke={c.axis} strokeWidth="2" />{queue.map((height, index) => { const x = 66 + index * 134; return <g key={index}><rect x={x - 22} y={130 - height} width="44" height={height} fill={tone.limit} fillOpacity=".34" stroke={tone.limit} strokeWidth="2" /><Mark x={x} y={122 - height}>queue</Mark><Note x={x} y={149}>{['09:00', '09:05', '09:10'][index]}</Note>{index < 2 && <><Arrow x1={x + 28} y1={118} x2={x + 104} y2={118} color={tone.fault} /><Mark x={x + 67} y={108} color={tone.fault}>retries</Mark></>}</g>; })}</>;
}

function StandbyCarriesOn() {
  const system = (x, title, primary, standby) => { const out = primary || standby; const worker = (y, name, on) => <g><Cell x={x + 8} y={y} w={84} h={34} color={on ? tone.work : tone.fault} dash={on ? undefined : '4 3'}>{name}</Cell>{!on && <Cross x={x + 100} y={y + 17} size={5} />}</g>; return <g><Mark x={x + 90} y={18} weight={700}>{title}</Mark>{worker(30, 'primary', primary)}{worker(84, 'standby', standby)}<path d={`M${x + (standby ? 95 : 112)} ${standby ? 101 : 47}L${x + 140} 74`} stroke={out ? tone.proof : c.axis} strokeWidth="2.4" strokeDasharray={out ? undefined : '4 4'} /><Page x={x + 142} y={50} w={42} h={48} color={out ? tone.proof : tone.fault} dash={out ? undefined : '4 3'} /><Status x={x + 163} y={78} is={out ? 'yes' : 'no'} r={9} /></g>; };
  return <>{system(4, 'one is blocked', false, true)}<path d="M200 10V130" stroke={c.line} />{system(208, 'both are out', false, false)}</>;
}

function SettingReachesBoth() {
  return <><Cell x={128} y={12} w={144} h={36} color={tone.fault} strong>bad setting</Cell><Arrow x1={170} y1={50} x2={110} y2={86} color={tone.fault} /><Arrow x1={230} y1={50} x2={290} y2={86} color={tone.fault} /><Cell x={56} y={90} w={104} h={36} color={tone.fault} dash="4 3">primary</Cell><Cell x={240} y={90} w={104} h={36} color={tone.fault} dash="4 3">standby</Cell><Mark x={200} y={152}>Neither can start. The spare is no help.</Mark></>;
}

function GateTree() {
  return <><Cell x={110} y={8} w={180} h={34} color={tone.fault} strong>no report by 09:00</Cell><path d="M200 42V58M200 90V102M112 118V102H300V118" fill="none" stroke={c.ink} strokeWidth="2" /><Gate x={200} y={76} kind="or" color={tone.limit} /><Note x={226} y={80} anchor="start">either is enough</Note><Gate x={112} y={136} color={tone.work} /><Note x={138} y={140} anchor="start">both needed</Note><path d="M105 150V164H64V178M119 150V164H168V178" fill="none" stroke={c.ink} strokeWidth="2" /><Cell x={12} y={178} w={104} h={44} color={tone.limit} /><Mark x={64} y={196} halo="none">Q: queue</Mark><Mark x={64} y={213} halo="none">blocked</Mark><Cell x={124} y={178} w={104} h={44} color={tone.limit} /><Mark x={176} y={196} halo="none">R: standby</Mark><Mark x={176} y={213} halo="none">not ready</Mark><Cell x={248} y={118} w={104} h={44} color={tone.limit} /><Mark x={300} y={136} halo="none">C: setting</Mark><Mark x={300} y={153} halo="none">not valid</Mark></>;
}

function BeforeNine() {
  const x = minute => 70 + minute * 5.2;
  const row = (y, sent, blocked, note, color) => <g><rect x={x(blocked)} y={y - 12} width={x(60) - x(blocked)} height="24" fill={tone.fault} fillOpacity=".2" stroke={tone.fault} strokeDasharray="4 3" /><Mark x={(x(45) + x(60)) / 2} y={y + 5} halo="none" color={tone.fault}>blocked</Mark>{sent && <><circle cx={x(sent)} cy={y} r="7" fill={tone.proof} /><Mark x={x(sent) - 12} y={y + 5} anchor="end">sent</Mark></>}<path d={`M${x(0)} ${y + 14}H${x(60)}`} stroke={c.axis} strokeWidth="1.8" /><Mark x={x(0)} y={y + 33} anchor="start" color={color}>{note}</Mark></g>;
  return <><Guide d={`M${x(45)} 24V132`} color={tone.limit} width={2.4} /><Mark x={x(45)} y={16} color={tone.limit}>09:00</Mark>{row(48, 25, 34, 'blocked after sending: not our event', tone.proof)}{row(116, null, 18, 'blocked before sending: this one counts', tone.fault)}</>;
}

function GateIgnoresOrder() {
  const half = (x, title, q, r) => <g><Mark x={x + 90} y={20} weight={700}>{title}</Mark><Cell x={x} y={36} w={92} h={32} color={tone.limit} strong>{`Q at ${q}`}</Cell><Cell x={x} y={84} w={92} h={32} color={tone.limit} strong>{`R at ${r}`}</Cell>
    <path d={`M${x + 92} 52H${x + 106}V69H${x + 116}M${x + 92} 100H${x + 106}V83H${x + 116}M${x + 148} 76H${x + 158}`} fill="none" stroke={c.ink} strokeWidth="2" /><SideGate x={x + 132} y={76} /><Status x={x + 170} y={76} is="yes" /><Mark x={x + 170} y={106}>true</Mark></g>;
  return <>{half(8, 'Q came first', '08:10', '08:20')}<path d="M200 10V120" stroke={c.line} />{half(212, 'R came first', '08:20', '08:10')}<Note x={200} y={144}>Same answer. Only the times tell them apart.</Note></>;
}

function SmallestSets() {
  const row = (y, set, verdict, is) => <g>{['Q', 'R', 'C'].map((name, index) => { const on = set.includes(name); return <g key={name}><circle cx={34 + index * 42} cy={y} r="14" fill={on ? tone.limit : c.plot} fillOpacity={on ? 0.4 : 1} stroke={on ? tone.limit : c.axis} strokeWidth="2" strokeDasharray={on ? undefined : '3 3'} />{on && <Mark x={34 + index * 42} y={y + 5} halo="none">{name}</Mark>}</g>; })}<Status x={164} y={y} is={is} /><Mark x={186} y={y + 5} anchor="start">{verdict}</Mark></g>;
  return <>{row(24, ['Q'], 'not enough, the standby works', 'no')}{row(66, ['Q', 'R'], 'enough and minimal', 'yes')}{row(108, ['C'], 'enough and minimal', 'yes')}{row(150, ['Q', 'C'], 'enough, not minimal: drop Q', 'yes')}</>;
}

function OneServiceTwoBranches() {
  return <><Cell x={42} y={14} w={110} h={36}>primary</Cell><Cell x={248} y={14} w={110} h={36}>standby</Cell><Cell x={135} y={104} w={130} h={40} color={tone.fault} strong>C: shared store</Cell><Arrow x1={168} y1={102} x2={112} y2={54} color={tone.fault} width={2.6} /><Arrow x1={232} y1={102} x2={288} y2={54} color={tone.fault} width={2.6} /><Mark x={200} y={84}>one outage</Mark><Cell x={12} y={104} w={92} h={40} color={tone.limit}>A: own fault</Cell><Cell x={296} y={104} w={92} h={40} color={tone.limit}>B: own fault</Cell><Arrow x1={58} y1={102} x2={78} y2={54} /><Arrow x1={342} y1={102} x2={322} y2={54} /></>;
}

function OneStepOrTwo() {
  const wall = (y, name) => <g><rect x="186" y={y - 15} width="10" height="30" rx="2" fill={tone.work} fillOpacity=".4" stroke={tone.work} strokeWidth="1.8" /><Mark x={204} y={y - 7} anchor="start">{name}</Mark></g>;
  const failure = y => <><circle cx="352" cy={y} r="14" fill={tone.fault} fillOpacity=".2" stroke={tone.fault} strokeWidth="2" /><Mark x={352} y={y + 32}>failure</Mark></>;
  return <><Mark x={12} y={22} anchor="start" weight={700}>needs A and B</Mark>{[['A', 50, 'primary'], ['B', 96, 'standby']].map(([name, y, text]) => <g key={name}><Cell x={30} y={y - 14} w={32} h={28} color={tone.limit} strong>{name}</Cell><path d={`M62 ${y}H280V${y < 73 ? 66 : 80}H292`} fill="none" stroke={tone.limit} strokeWidth="2.4" />{wall(y, text)}</g>)}<SideGate x={308} y={73} color={tone.fault} /><path d="M325 73H337" stroke={tone.fault} strokeWidth="2.4" />{failure(73)}
    <Rule y={122} /><Mark x={12} y={146} anchor="start" weight={700}>needs only C</Mark><Cell x={30} y={172} w={32} h={28} color={tone.fault} strong>C</Cell>{wall(163, 'primary')}{wall(209, 'standby')}<Arrow x1={64} y1={186} x2={334} y2={186} color={tone.fault} width={3} />{failure(186)}</>;
}

function RouteThroughWeakPoints() {
  return <><Arrow x1={20} y1={76} x2={364} y2={76} color={tone.fault} width={3} />{[[70, 'trigger', 'new release', tone.change], [186, 'condition', 'label has no station', tone.limit], [314, 'barrier', 'counts rows only', tone.work]].map(([x, role, text, color], index) => <g key={role}>{index === 2 ? <><rect x={x - 8} y="34" width="16" height="30" fill={color} fillOpacity=".4" stroke={color} strokeWidth="2" /><rect x={x - 8} y="88" width="16" height="30" fill={color} fillOpacity=".4" stroke={color} strokeWidth="2" /></> : <><circle cx={x} cy="76" r="15" fill={c.plot} /><circle cx={x} cy="76" r="15" fill={color} fillOpacity=".24" stroke={color} strokeWidth="2.2" /></>}<Mark x={x} y={24} weight={700} color={color}>{role}</Mark><Mark x={x} y={138}>{text}</Mark></g>)}<Person x={382} y={76} s={0.7} /></>;
}

function WhatEachCheckSees() {
  return <><Report x={16} y={36} /><Arrow x1={114} y1={58} x2={168} y2={42} /><Arrow x1={114} y1={92} x2={168} y2={112} /><Cell x={172} y={16} w={130} h={42} color={tone.limit}>2 rows, need 2</Cell><Status x={322} y={37} is="yes" /><Note x={336} y={42} anchor="start">passes</Note><Cell x={172} y={92} w={130} h={42} color={tone.proof}>23 against 31</Cell><Status x={322} y={113} is="no" /><Note x={336} y={118} anchor="start">stops it</Note><Note x={237} y={76}>counting</Note><Note x={237} y={152}>comparing with the source</Note></>;
}

function TwoRepairsTwoPlaces() {
  return <><Passage y={56} />{[[284, '1', 'add the station to the label', 284], [368, '2', 'compare with the samples', 368]].map(([x, number]) => <g key={number}><circle cx={x} cy="56" r="23" fill="none" stroke={tone.proof} strokeWidth="2.6" strokeDasharray="6 4" /></g>)}<Status x={24} y={128} is="1" color={tone.proof} /><Mark x={44} y={133} anchor="start">Put the station in the label. The mix-up cannot start.</Mark><Status x={24} y={156} is="2" color={tone.proof} /><Mark x={44} y={161} anchor="start">Compare with the samples. Any mix-up is caught.</Mark></>;
}

function PredictionsPartWays() {
  const branch = (y, name, then, color) => <g><Mark x={12} y={y + 5} anchor="start" color={color}>{name}</Mark><circle cx="150" cy={y} r="14" fill={tone.fault} fillOpacity=".2" stroke={tone.fault} strokeWidth="2" /><Mark x={150} y={y + 5} mono halo="none">23</Mark><path d={`M166 ${y}H300`} stroke={color} strokeWidth="2.6" /><circle cx="318" cy={y} r="16" fill={color} fillOpacity=".2" stroke={color} strokeWidth="2.4" /><Mark x={318} y={y + 5} mono halo="none">{then}</Mark></g>;
  return <><Mark x={150} y={20}>today</Mark><Mark x={318} y={20}>new parser only</Mark><Guide d="M234 12V150" color={tone.change} width={2.2} />{branch(56, 'parser is to blame', '23', tone.limit)}{branch(114, 'shelf is to blame', '31', tone.work)}<Mark x={150} y={148}>they agree</Mark><Mark x={318} y={148} color={tone.proof}>they differ</Mark></>;
}

function ThreeWaysToUpdate() {
  return <>{[['as predicted', 'the idea stays in', 'yes', tone.proof], ['not as predicted', 'this idea is out', 'no', tone.fault], ['nothing recorded', 'you have learnt nothing', 'open', tone.limit]].map(([result, meaning, is, color], index) => <g key={result}><Status x={24} y={28 + index * 44} is={is} r={12} /><Mark x={48} y={33 + index * 44} anchor="start">{result}</Mark><Arrow x1={172} y1={28 + index * 44} x2={206} y2={28 + index * 44} color={color} /><Mark x={214} y={33 + index * 44} anchor="start" color={color}>{meaning}</Mark></g>)}</>;
}

function PredictionMeetsResult() {
  return <><Bottle x={40} y={22} name="A" value="23" /><Bottle x={88} y={22} name="B" value="31" /><Arrow x1={114} y1={54} x2={142} y2={54} /><Cell x={146} y={34} w={102} h={40} color={tone.change} strong>new parser</Cell><Arrow x1={252} y1={54} x2={280} y2={54} /><Mark x={12} y={112} anchor="start" color={c.muted}>nothing else is changed</Mark><Note x={296} y={26} anchor="start">predicted B</Note><Mark x={296} y={46} anchor="start" mono color={tone.limit}>23</Mark><Note x={296} y={78} anchor="start">seen B</Note><Mark x={296} y={98} anchor="start" mono color={tone.proof}>31</Mark><Status x={350} y={93} is="no" /><Mark x={200} y={140}>This parser on its own does not cause the fault.</Mark></>;
}

function FailFirst() {
  const row = (y, name, first, second, verdict, color) => <g><Mark x={12} y={y + 5} anchor="start">{name}</Mark><Status x={148} y={y} is={first} r={12} /><Arrow x1={166} y1={y} x2={208} y2={y} /><Status x={226} y={y} is={second} r={12} /><Mark x={250} y={y + 5} anchor="start" color={color}>{verdict}</Mark></g>;
  return <><Note x={148} y={18}>faulty build</Note><Note x={232} y={18}>repaired</Note>{row(48, 'good test', 'no', 'yes', 'the repair helped', tone.proof)}{row(96, 'blind test', 'yes', 'yes', 'it never saw the fault', tone.fault)}</>;
}

function OneLabelOrTwo() {
  return <><Mark x={96} y={20} weight={700}>label: date</Mark><Shelf x={48} y={32} slots={[['17 Jan', 'A', 23]]} /><Arrow x1={20} y1={100} x2={60} y2={78} color={station.A} /><Arrow x1={132} y1={78} x2={166} y2={100} color={station.B} /><Mark x={16} y={118} color={station.A} anchor="start">A puts</Mark><Mark x={178} y={118} color={station.B} anchor="end">B takes 23</Mark><Status x={96} y={104} is="no" /><path d="M200 10V136" stroke={c.line} /><Mark x={300} y={20} weight={700}>label: date and station</Mark><Shelf x={246} y={32} w={108} slots={[['17 Jan, A', 'A', 23], ['17 Jan, B', 'B', 31]]} /><Status x={374} y={74} is="yes" /></>;
}

function WhereItFirstDiffers() {
  const at = [32, 116, 200, 284, 368];
  return <><Passage y={46} bad={3} names={['samples', 'record', 'worker', 'shelf', 'report']} />{['31', '31', '31', '23', '23'].map((value, index) => <Mark key={index} x={at[index]} y={108} mono color={index > 2 ? tone.fault : tone.proof}>{value}</Mark>)}<Guide d="M242 18V120" color={tone.fault} width={2.4} /><Mark x={242} y={140} color={tone.fault}>first place where B is wrong</Mark></>;
}

function OrderDecides() {
  const run = (x, first, second, value) => <g><Mark x={x + 90} y={20} weight={700}>{`${first} goes first`}</Mark><Bottle x={x + 34} y={30} name={first} value={first === 'A' ? 23 : 31} /><Shelf x={x + 68} y={40} w={100} slots={[['17 Jan', first, value]]} /><Report x={x + 46} y={112} a={value} b={value} /></g>;
  return <>{run(4, 'A', 'B', 23)}<path d="M200 10V196" stroke={c.line} />{run(208, 'B', 'A', 31)}</>;
}

export default {
  'make-room-for-alternatives': [194, ThreeRoutesToOneValue],
  'who-sees-what': [158, WhoSeesWhat],
  'use-five-whys': [184, WhyChainWithProof],
  'why-branches': [176, WhyBranches],
  'forgot-to-condition': [174, ForgotToCondition],
  'build-a-fishbone': [204, Fishbone],
  'crowded-branch': [188, CrowdedBranch],
  'idea-to-test': [124, IdeaToTest],
  'draw-a-causal-graph': [216, CausesWithEvidence],
  'one-driver-two-effects': [164, OneDriverTwoEffects],
  'loop-laid-out': [160, LoopLaidOut],
  'when-conditions-combine': [140, StandbyCarriesOn],
  'setting-reaches-both': [164, SettingReachesBoth],
  'build-a-fault-tree': [234, GateTree],
  'before-nine': [160, BeforeNine],
  'gate-ignores-order': [154, GateIgnoresOrder],
  'find-minimal-sets': [176, SmallestSets],
  'one-service-two-branches': [156, OneServiceTwoBranches],
  'one-step-or-two': [226, OneStepOrTwo],
  'identify-failed-barriers': [150, RouteThroughWeakPoints],
  'what-each-check-sees': [162, WhatEachCheckSees],
  'two-repairs-two-places': [174, TwoRepairsTwoPlaces],
  'what-could-change-your-mind': [160, PredictionsPartWays],
  'three-ways-to-update': [140, ThreeWaysToUpdate],
  'design-a-discriminator': [152, PredictionMeetsResult],
  'fail-first': [120, FailFirst],
  'one-label-or-two': [142, OneLabelOrTwo],
  'isolate-a-software-change': [152, WhereItFirstDiffers],
  'order-decides': [202, OrderDecides],
};
