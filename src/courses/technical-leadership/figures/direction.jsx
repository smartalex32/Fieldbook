import React from 'react';
import { Archive, Arrow, Bar, Bubble, Build, c, Colleague, Cross, Dashboard, Days, FigurePlot, Guide, Label, Lock, Mark, Readings, Recorder, Scribble, Sheet, Strip, Text, Tick, tone, Unknown, Watch } from './parts.jsx';
import { debtItems, debtItemIds, debtWindows, protectedHours } from '../content/case.js';
import { compareDebt } from '../labs/debt-model.js';

function OneNameForOneRun() {
  return <>{[['“the last run”', 34, 24], ['“final test”', 66, 78], ['“Sol’s good one”', 20, 132]].map(([text, x, y]) => <g key={text}><Bubble x={x} y={y} w={122} lines={[text]} tone={tone.gap} from="" dash="4 3" /><path d={`M${x + 126} ${y + 15}C214 ${y + 15} 214 93 244 93`} fill="none" stroke={tone.frame} strokeWidth="2" /></g>)}<Sheet x={250} y={48} w={132} h={90} title="E-21" tone={tone.lead}><Mark x={260} y={90} anchor="start">Adapter 2.2</Mark><Mark x={260} y={108} anchor="start">Import 1.5</Mark><Mark x={260} y={126} anchor="start">View 2.0</Mark></Sheet></>;
}

function PayEachTime() {
  const x = n => 44 + n * 34;
  return <FigurePlot x={48} y={36} w={250} h={140} xDomain={[0, 9]} yDomain={[0, 19]} xTicks={[0, 3, 6, 9]} yTicks={[0, 5, 10, 15]} xLabel="Branches that join" yLabel="Hours spent so far">{(px, py) => <><path d={'M' + Array.from({ length: 9 }, (_, k) => `${px(k)} ${py(k * 2)}H${px(k + 1)}V${py((k + 1) * 2)}`).join('L')} fill="none" stroke={tone.bad} strokeWidth="2.6" /><path d={`M${px(0)} ${py(10)}H${px(9)}`} stroke={tone.good} strokeWidth="2.6" strokeDasharray="7 4" /><circle cx={px(5)} cy={py(10)} r="5.5" fill={c.plot} stroke={tone.gap} strokeWidth="2.4" /><Text x={px(9) + 8} y={py(18) + 6} anchor="start" lines={['two files,', '2 h each time']} tone={tone.bad} /><Text x={px(9) + 8} y={py(10) - 2} anchor="start" lines={['one file,', '10 h once']} tone={tone.good} /></>}</FigurePlot>;
}

function ThreeSidesOfOneBox() {
  return <><path d="M160 74l40-20 40 20v48l-40 20-40-20Z" fill={tone.record} fillOpacity=".1" stroke={tone.record} strokeWidth="2.2" /><path d="M160 74l40 20 40-20M200 94v48" fill="none" stroke={tone.record} strokeWidth="2.2" /><Mark x={200} y={164}>the adapter</Mark><Colleague x={52} y={70} tone={tone.archive} name="Ivo" /><Text x={62} y={128} lines={['is history', 'correct?']} /><Colleague x={348} y={70} tone={tone.ops} name="Nadia" /><Text x={340} y={128} lines={['can we go', 'back?']} /><Colleague x={200} y={26} tone={tone.good} s={0.9} /><Mark x={222} y={24} anchor="start">Sol: must I edit it again?</Mark><Arrow x1={82} y1={74} x2={148} y2={90} color={tone.archive} /><Arrow x1={318} y1={74} x2={252} y2={90} color={tone.ops} /></>;
}

function WhatIsInThePacket() {
  return <><path d="M110 40h180l14 14v122H96V54Z" fill={tone.lead} fillOpacity=".05" stroke={tone.lead} strokeWidth="2.4" /><Mark x={200} y={28}>one packet for one release</Mark><Build x={152} y={74} w={84} name="3 builds" /><g><Archive x={246} y={78} /><Tick x={280} y={78} size={7} /></g><g><Watch x={146} y={138} r={14} share={0.8} /><Mark x={166} y={142} anchor="start">15 min</Mark></g><g><Dashboard x={246} y={132} /><Tick x={284} y={132} size={7} /></g><Guide d="M92 74H70" tone={tone.good} /><Mark x={64} y={70} anchor="end">Sol</Mark><Mark x={64} y={87} anchor="end">prepares</Mark><Guide d="M308 78H328" tone={tone.archive} /><Mark x={334} y={74} anchor="start">Ivo</Mark><Mark x={334} y={91} anchor="start">checks</Mark><path d="M286 160H124" stroke={tone.ops} strokeWidth="2.4" /><path d="M130 154l-12 6 12 6Z" fill={tone.ops} /><Guide d="M308 160H328" tone={tone.ops} /><Mark x={334} y={150} anchor="start">Nadia</Mark><Mark x={334} y={167} anchor="start">confirms</Mark></>;
}

function RuleAndTool() {
  return <><rect x="110" y="24" width="180" height="46" rx="6" fill={tone.lead} fillOpacity=".14" stroke={tone.lead} strokeWidth="2.4" /><Mark x={200} y={43}>every reading arrives once</Mark><Mark x={200} y={60} color={tone.lead}>always</Mark><path d="M150 72V104M250 72V104" stroke={tone.good} strokeWidth="2.4" /><g fill={tone.good} fillOpacity=".12" stroke={tone.good} strokeWidth="1.8"><rect x="84" y="106" width="110" height="42" rx="5" strokeDasharray="5 3" /><rect x="206" y="106" width="110" height="42" rx="5" strokeDasharray="5 3" /></g><Mark x={139} y={132}>Sol’s script</Mark><Mark x={261} y={132}>a spreadsheet</Mark><Mark x={200} y={172}>either tool will do, if it can show the same thing</Mark></>;
}

function WhyExceptions() {
  return <><Mark x={14} y={24} anchor="start">Reasons people asked for an exception</Mark>{[['store was offline', 5, tone.bad], ['reviewer had no access', 1, tone.record], ['file too large', 1, tone.record]].map(([name, n, color], k) => <g key={name}><Mark x={14} y={58 + k * 34} anchor="start">{name}</Mark>{Array.from({ length: n }, (_, j) => <rect key={j} x={178 + j * 26} y={44 + k * 34} width="21" height="21" rx="3" fill={color} fillOpacity=".3" stroke={color} strokeWidth="1.6" />)}</g>)}<Arrow x1={316} y1={55} x2={340} y2={55} color={tone.lead} /><Mark x={364} y={59} color={tone.lead}>fix it</Mark><Mark x={200} y={160} color={c.muted}>five of one kind is a fault in the rule or the store</Mark></>;
}

function ShortcutCosts() {
  const row = (y, title, first, each) => <g><Mark x={14} y={y - 10} anchor="start">{title}</Mark>{first && <rect x="14" y={y} width="108" height="30" fill={tone.good} fillOpacity=".3" stroke={tone.good} strokeWidth="1.8" />}{Array.from({ length: 5 }, (_, k) => <g key={k}><rect x={140 + k * 48} y={y} width="24" height="30" fill={tone.record} fillOpacity=".1" stroke={tone.record} strokeWidth="1.6" />{each && <rect x={164 + k * 48} y={y} width="18" height="30" fill={tone.bad} fillOpacity=".45" stroke={tone.bad} strokeWidth="1.6" />}</g>)}</g>;
  return <>{row(44, 'Leave the shortcut in place', false, true)}{row(112, 'Pay it off once', true, false)}<Mark x={68} y={162}>one repair</Mark><Mark x={262} y={162}>every rehearsal after it</Mark><Mark x={384} y={28} anchor="end" color={tone.bad}>extra each time</Mark></>;
}

function HoursThatFit() {
  const u = 14.5; const { totalHours } = debtWindows.pilot; let at = 0;
  return <><Mark x={14} y={22} anchor="start">Hours in one window</Mark><Strip x={14} y={32} w={protectedHours * u} h={34} tone={tone.ops} text="protected 8" /><Strip x={14 + protectedHours * u} y={32} w={(totalHours - protectedHours) * u} h={34} tone={tone.lead} dash="6 3" text="16 left to spend" /><Guide d={`M${14 + protectedHours * u} 66V176`} tone={tone.lead} /><Guide d={`M${14 + totalHours * u} 66V176`} tone={tone.lead} />{debtItemIds.map((id, k) => { const { cost } = debtItems[id]; const y = 82 + k * 32; return <g key={id}><Strip x={14 + protectedHours * u} y={y} w={cost * u} h={24} tone={tone.good} text={`${{ adapter: 'mappings', fixture: 'fixture', lookup: 'links' }[id]} ${cost}`} /></g>; })}<Mark x={14} y={118} anchor="start">pick any</Mark><Mark x={14} y={135} anchor="start">that fit</Mark></>;
}

const plans = [[], ['adapter'], ['fixture'], ['lookup'], ['adapter', 'fixture'], ['adapter', 'lookup'], ['fixture', 'lookup'], ['adapter', 'fixture', 'lookup']].map(ids => ({ ids, ...compareDebt('pilot', ids) }));
function EveryPlan() {
  return <FigurePlot x={48} y={36} w={326} h={160} xDomain={[0, 26]} yDomain={[0, 11.5]} xTicks={[0, 6, 10, 16, 24]} yTicks={[0, 5, 10]} xLabel="Hours the plan costs" yLabel="Hours it saves in the pilot month">{(px, py) => <><rect x={px(16)} y={py(11.5)} width={px(26) - px(16)} height={py(0) - py(11.5)} fill={tone.bad} fillOpacity=".08" /><path d={`M${px(16)} ${py(11.5)}V${py(0)}`} stroke={tone.lead} strokeWidth="2.6" strokeDasharray="7 4" />{plans.map(({ ids, cost, avoided }) => { const best = ids.length === 2 && avoided === 8; const over = cost > 16; return <circle key={ids.join()} cx={px(cost)} cy={py(avoided)} r={best ? 8 : 5.5} fill={over ? 'none' : best ? tone.good : tone.record} fillOpacity={best ? 0.8 : 0.5} stroke={over ? tone.bad : best ? tone.good : tone.record} strokeWidth="2" />; })}<Mark x={px(14) - 12} y={py(8) - 8} anchor="end">fixture and links</Mark><Mark x={px(21)} y={py(1)} color={tone.bad}>does not fit</Mark></>}</FigurePlot>;
}

function ThreeKindsOfSentence() {
  const row = (y, text, kind, what, color, icon) => <g><Bubble x={14} y={y} w={150} lines={text} tone={color} from="" />{<Arrow x1={170} y1={y + 24} x2={196} y2={y + 24} color={color} />}{icon(y + 24)}<Mark x={250} y={y + 19} anchor="start">{kind}</Mark><Mark x={250} y={y + 37} anchor="start" color={c.muted}>{what}</Mark></g>;
  return <>{row(14, ['“The archive', 'is fine.”'], 'a claim', 'look at the record', tone.archive, y => <g fill="none" stroke={tone.archive} strokeWidth="2.4"><circle cx="218" cy={y - 3} r="10" /><path d={`M225 ${y + 4}l8 9`} strokeWidth="4" /></g>)}{row(78, ['“We need a', 'simpler path.”'], 'a need', 'ask what makes it hard', tone.good, y => <Label x={222} y={y + 8} size={22} tone={tone.good}>?</Label>)}{row(142, ['“Release it', 'on Tuesday.”'], 'a decision', 'ask who may decide', tone.ops, y => <Colleague x={222} y={y} s={0.8} tone={tone.ops} />)}</>;
}

function UpdatedRuns() {
  const row = (y, id, minutes, back) => <g><Mark x={14} y={y} anchor="start">{id}</Mark><rect x="14" y={y + 10} width={minutes * 14} height="24" fill={minutes > 15 ? tone.bad : tone.good} fillOpacity=".3" stroke={minutes > 15 ? tone.bad : tone.good} strokeWidth="1.8" /><Mark x={14 + minutes * 7} y={y + 27}>{minutes + ' min'}</Mark>{back ? <Tick x={336} y={y + 22} size={9} /> : <Unknown x={336} y={y + 22} />}</g>;
  return <><Mark x={336} y={22} color={c.muted}>way back</Mark>{row(38, 'E-19, adapter', 16, true)}{row(106, 'E-20, direct', 9, false)}<path d="M224 30V150" stroke={tone.gap} strokeWidth="2.8" strokeDasharray="7 4" /><Mark x={224} y={168} color={tone.gap}>15 min limit</Mark><Mark x={200} y={192}>neither one is ready, for different reasons</Mark></>;
}

function OfferBothWays() {
  return <><Colleague x={42} y={86} tone={tone.lead} name="Mara" /><Colleague x={358} y={86} tone={tone.archive} name="Ivo" /><Arrow x1={72} y1={62} x2={328} y2={62} color={tone.lead} width={2.8} /><Mark x={200} y={34}>Sol prepares the 200 readings</Mark><Mark x={200} y={51}>and one test slot</Mark><Arrow x1={328} y1={102} x2={72} y2={102} color={tone.archive} width={2.8} /><Mark x={200} y={124}>one hour to check the fields,</Mark><Mark x={200} y={141}>and a yes or no on the format</Mark><Mark x={200} y={86} color={tone.gap}>before Tuesday</Mark></>;
}

function CarryTheObjection() {
  return <><Colleague x={42} y={56} tone={tone.archive} /><Colleague x={42} y={134} tone={tone.ops} /><path d="M66 58C110 58 110 92 140 92M66 134C110 134 110 100 140 100" fill="none" stroke={tone.frame} strokeWidth="2.4" /><Sheet x={146} y={36} w={132} h={122} title="For Ruth" tone={tone.lead}><Mark x={156} y={78} anchor="start">move the date,</Mark><Mark x={156} y={98} anchor="start">or do less</Mark><rect x="152" y="108" width="118" height="42" fill={tone.gap} fillOpacity=".16" stroke={tone.gap} strokeWidth="1.6" /><Mark x={158} y={125} anchor="start">Nadia objects:</Mark><Mark x={158} y={143} anchor="start">no way back yet</Mark></Sheet><Arrow x1={284} y1={96} x2={318} y2={96} color={tone.lead} /><Colleague x={350} y={92} tone={tone.record} name="Ruth" /><Mark x={350} y={42}>decides the</Mark><Mark x={350} y={58}>date or scope</Mark></>;
}

export default {
  'when-a-pilot-becomes-a-precedent': [176, OneNameForOneRun], 'pay-each-time': [220, PayEachTime], 'three-sides-of-one-box': [176, ThreeSidesOfOneBox],
  'set-an-engineering-standard': [190, WhatIsInThePacket], 'rule-and-tool': [184, RuleAndTool], 'why-exceptions': [172, WhyExceptions],
  'prioritise-technical-debt': [174, ShortcutCosts], 'hours-that-fit': [184, HoursThatFit], 'every-plan': [240, EveryPlan],
  'work-through-disagreement': [204, ThreeKindsOfSentence], 'updated-runs': [202, UpdatedRuns], 'offer-both-ways': [154, OfferBothWays], 'carry-the-objection': [170, CarryTheObjection],
};
