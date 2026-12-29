import React from 'react';
import { controlLimits, usualWeeks } from '../labs/drift-model.js';
import { buildLedger } from '../labs/evidence-model.js';
import { Arrow, c, Cell, Commits, Cross, Dots, FigurePlot, Guide, Mark, Note, Page, Person, Rule, Sentence, Status, Tick, tone, work } from './parts.jsx';

const { rows } = buildLedger('all', true);
const mark = { Supported: 'yes', Unresolved: 'open', Contradicted: 'no' };

function VagueToCheckable() {
  return <><Sentence y={28} size={14} parts={['“', ['Tarn', tone.fault], ' ', ['reviews', tone.fault], ' ', ['its changes', tone.fault], '.”']} /><Note x={12} y={50} anchor="start">Who? When? Which changes?</Note><Rule y={68} /><Sentence y={94} parts={['“Each of ', ['releases 41 to 48', tone.proof], ' has an']} /><Sentence y={116} parts={[['independent decision before release', tone.proof]]} /><Sentence y={138} parts={['and ', ['a passing check we can still open', tone.proof], ',']} /><Sentence y={160} parts={['both on ', ['the released revision', tone.proof], '.”']} /></>;
}

function RecordsAgree() {
  const card = (x, y, title, value, ok) => <Page key={value + title + y} x={x} y={y} w={112} h={46} color={ok ? tone.proof : tone.limit} title={title} lines={[value]} />;
  return <><Mark x={12} y={22} anchor="start" weight={700}>release 41</Mark>{card(12, 32, 'index', 'r41', true)}{card(144, 32, 'review', 'r41', true)}{card(276, 32, 'check run', 'r41', true)}<path d="M124 56H144M256 56H276" stroke={tone.proof} strokeWidth="3" /><Mark x={12} y={112} anchor="start" weight={700}>release 42</Mark>{card(12, 122, 'index', 'r42', true)}{card(144, 122, 'review', 'r42', true)}{card(276, 122, 'check run', 'r41', false)}<path d="M124 146H144" stroke={tone.proof} strokeWidth="3" /><path d="M256 146H276" stroke={tone.limit} strokeWidth="2.4" strokeDasharray="4 3" /></>;
}

function ThreeAnswers() {
  return <>{[['yes', 'supported', 'The records are there and agree.', tone.proof], ['open', 'unresolved', 'A record is missing or does not fit.', tone.limit], ['no', 'contradicted', 'A record says the rule was broken.', tone.fault]].map(([is, name, text, color], index) => <g key={name}><Status x={28} y={34 + index * 56} is={is} r={15} /><Mark x={58} y={30 + index * 56} anchor="start" weight={700} color={color}>{name}</Mark><Mark x={58} y={49 + index * 56} anchor="start">{text}</Mark></g>)}</>;
}

function TheEasyFour() {
  return <>{rows.map((row, index) => { const x = 34 + index * 47; const easy = [41, 43, 46, 48].includes(row.id); return <g key={row.id}><rect x={x - 19} y={easy ? 26 : 52} width="38" height="44" rx="4" fill={easy ? tone.work : c.axis} fillOpacity={easy ? 0.18 : 0.08} stroke={easy ? tone.work : c.axis} strokeWidth="2" /><Mark x={x} y={(easy ? 26 : 52) + 27} mono halo="none">{row.id}</Mark><Status x={x} y={128} is={mark[row.finding.status]} /></g>; })}<Mark x={12} y={16} anchor="start" color={tone.work}>raised: easy to find</Mark><Note x={12} y={164} anchor="start">Easy four: all supported. Others: three open, one broken.</Note></>;
}

function BeforeTheRelease() {
  const row = (y, name, at, right, is) => <g><Mark x={12} y={y + 5} anchor="start">{name}</Mark><path d={`M110 ${y}H360`} stroke={c.grid} strokeWidth="1.8" /><circle cx={at} cy={y} r="7" fill={right ? tone.proof : tone.limit} /><Status x={380} y={y} is={is} r={9} /></g>;
  return <><Guide d="M280 20V146" color={tone.work} width={2.4} /><Mark x={280} y={14} color={tone.work}>release</Mark>{row(42, 'decision', 170, true, 'yes')}{row(76, 'check', 222, true, 'yes')}{row(120, 'decision', 330, false, 'open')}<Rule y={98} /><Note x={12} y={164} anchor="start">A late decision cannot support the claim.</Note><Note x={12} y={183} anchor="start">Look for an earlier one.</Note></>;
}

function ImprovementLoop() {
  const spot = [[104, 44, 'plan', 'set the rules', tone.need], [296, 44, 'do', 'try it out', tone.work], [296, 146, 'check', 'time and rework', tone.proof], [104, 146, 'act', 'decide', tone.change]];
  return <><Arrow x1={172} y1={44} x2={228} y2={44} width={2.6} /><Arrow x1={296} y1={74} x2={296} y2={114} width={2.6} /><Arrow x1={228} y1={146} x2={172} y2={146} width={2.6} /><Arrow x1={104} y1={114} x2={104} y2={74} width={2.6} dashed="6 4" />{spot.map(([x, y, name, text, color]) => <g key={name}><Cell x={x - 64} y={y - 27} w={128} h={54} color={color} strong /><Mark x={x} y={y - 5} weight={750} color={color} halo="none">{name}</Mark><Mark x={x} y={y + 15} halo="none">{text}</Mark></g>)}<Note x={200} y={99}>next round</Note><Note x={104} y={194}>keep, change or stop</Note></>;
}

function OrdinaryWeeks() {
  const { centre, lower, upper } = controlLimits(usualWeeks);
  const values = [...usualWeeks, 22, 20, 31];
  return <FigurePlot x={42} y={26} w={336} h={158} xDomain={[0, 16]} yDomain={[8, 36]} xTicks={[[1, '1'], [6, '6'], [12, '12']]} yTicks={[[10, '10'], [20, '20'], [30, '30']]} xLabel="week" yLabel="hours of waiting">{(px, py) => <>
    <rect x={px(0)} y={py(upper)} width={px(16) - px(0)} height={py(lower) - py(upper)} fill={tone.proof} fillOpacity=".1" />{[upper, lower].map(limit => <Guide key={limit} d={`M${px(0)} ${py(limit)}H${px(16)}`} color={tone.limit} width={2.2} />)}<path d={`M${px(0)} ${py(centre)}H${px(16)}`} stroke={tone.proof} strokeWidth="1.8" /><path d={`M${values.map((value, index) => `${px(index + 1)} ${py(value)}`).join('L')}`} fill="none" stroke={tone.work} strokeWidth="2" /><Dots points={values.map((value, index) => [px(index + 1), py(value)])} color={tone.work} r={4.5} /><circle cx={px(15)} cy={py(31)} r="10" fill="none" stroke={tone.fault} strokeWidth="2.6" /><Mark x={px(14.2)} y={py(32.2)} anchor="end" color={tone.fault}>look into this one</Mark><Mark x={px(0.3)} y={py(upper) + 16} anchor="start" color={tone.limit}>usual range</Mark>
  </>}</FigurePlot>;
}

function OneReviewerQueue() {
  const line = (y, reviewers, waiting) => <g>{Array.from({ length: waiting }, (_, index) => <rect key={index} x={18 + index * 34} y={y - 13} width="26" height="26" rx="3" fill={work.elevated} fillOpacity=".24" stroke={work.elevated} strokeWidth="1.8" />)}<Arrow x1={18 + waiting * 34 + 4} y1={y} x2={222} y2={y} />{Array.from({ length: reviewers }, (_, index) => <Person key={index} x={250 + index * 46} y={y} s={0.85} color={tone.proof} />)}</g>;
  return <><Mark x={12} y={22} anchor="start" weight={700}>one qualified reviewer</Mark>{line(56, 1, 5)}<Mark x={286} y={61} anchor="start">five are waiting</Mark><Rule y={92} /><Mark x={12} y={116} anchor="start" weight={700}>with a backup</Mark>{line(150, 2, 2)}<Mark x={328} y={155} anchor="start">two</Mark></>;
}

function GuideInForce() {
  const x = id => 44 + (id - 47) * 62;
  return <><rect x="14" y="14" width={x(49.5) - 14} height="34" fill={c.axis} fillOpacity=".14" stroke={c.axis} strokeWidth="1.8" /><Mark x={x(48.2)} y={36} halo="none">guide v3</Mark><rect x={x(49.5)} y="14" width={386 - x(49.5)} height="34" fill={tone.change} fillOpacity=".2" stroke={tone.change} strokeWidth="1.8" /><Mark x={x(51)} y={36} halo="none">guide v4</Mark><Guide d={`M${x(49.5)} 48V104`} color={tone.change} width={2.4} />{[47, 48, 49, 50, 51, 52].map(id => <g key={id}><path d={`M${x(id)} 50V72`} stroke={id < 49.5 ? c.axis : tone.change} strokeWidth="1.8" /><circle cx={x(id)} cy="78" r="8" fill={id < 49.5 ? c.axis : tone.change} /><Mark x={x(id)} y={104} mono>{id}</Mark></g>)}<Mark x={200} y={132}>Judge release 48 by the guide it used.</Mark></>;
}

function HonestHeadline() {
  const order = ['Supported', 'Unresolved', 'Contradicted'];
  const sorted = rows.toSorted((a, b) => order.indexOf(a.finding.status) - order.indexOf(b.finding.status));
  return <><Mark x={12} y={28} anchor="start" halo="none"><tspan textDecoration="line-through">“Tarn passed.”</tspan></Mark><Status x={128} y={23} is="no" r={9} />{sorted.map((row, index) => <Status key={row.id} x={28 + index * 44} y={70} is={mark[row.finding.status]} r={15} />)}<path d="M14 94V102H174V94M190 94V102H306V94M322 94V102H350V94" fill="none" stroke={c.muted} strokeWidth="1.8" /><Mark x={94} y={122} color={tone.proof}>four supported</Mark><Mark x={248} y={122} color={tone.limit}>three open</Mark><Mark x={344} y={122} color={tone.fault}>one broken</Mark></>;
}

function WhoByWhen() {
  const x = week => 128 + week * 60;
  const row = (y, who, what, to, proof, color) => <g><Mark x={12} y={y - 2} anchor="start">{who}</Mark><Note x={12} y={y + 16} anchor="start">{what}</Note><rect x={x(0)} y={y - 12} width={x(to) - x(0)} height="24" rx="3" fill={color} fillOpacity=".22" stroke={color} strokeWidth="1.8" /><Tick x={x(to) - 16} y={y} color={color} /><Mark x={x(0)} y={y + 30} anchor="start" color={color}>{proof}</Mark></g>;
  return <>{[0, 2, 4].map(week => <g key={week}><path d={`M${x(week)} 22V164`} stroke={c.grid} strokeWidth="1.4" /><Note x={x(week)} y={16}>{week ? `week ${week}` : 'now'}</Note></g>)}{row(48, 'Ana', 'old files', 2, 'opens five files again', tone.work)}{row(122, 'Ravi', 'backup trial', 4, 'ten cases in each group', tone.change)}</>;
}

function HowFarItReaches() {
  return <><circle cx="200" cy="88" r="80" fill={c.axis} fillOpacity=".08" stroke={c.axis} strokeWidth="1.8" strokeDasharray="5 4" /><circle cx="200" cy="112" r="50" fill={tone.work} fillOpacity=".12" stroke={tone.work} strokeWidth="2" strokeDasharray="5 4" /><circle cx="200" cy="130" r="24" fill={tone.proof} fillOpacity=".4" stroke={tone.proof} strokeWidth="2.4" /><Mark x={200} y={135} halo="none">41–48</Mark><path d="M224 130H296M250 100H296M262 38H296" stroke={c.muted} strokeWidth="1.6" /><Mark x={300} y={135} anchor="start" color={tone.proof}>checked</Mark><Mark x={300} y={105} anchor="start" color={tone.work}>later releases</Mark><Mark x={300} y={43} anchor="start">all of Tarn</Mark></>;
}

export default {
  'start-with-an-evidence-claim': [172, VagueToCheckable],
  'records-agree': [178, RecordsAgree],
  'before-the-release': [194, BeforeTheRelease],
  'evaluate-an-evidence-sample': [174, ThreeAnswers],
  'the-easy-four': [174, TheEasyFour],
  'ordinary-weeks': [234, OrdinaryWeeks],
  'one-reviewer-queue': [182, OneReviewerQueue],
  'run-an-improvement-cycle': [204, ImprovementLoop],
  'guide-in-force': [142, GuideInForce],
  'write-a-bounded-finding': [132, HonestHeadline],
  'who-by-when': [168, WhoByWhen],
  'how-far-it-reaches': [178, HowFarItReaches],
};
