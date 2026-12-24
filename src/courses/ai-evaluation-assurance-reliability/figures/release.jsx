import React from 'react';
import { Arrow, c, Cross } from '../../../components/lab/SystemFigure.jsx';
import { Chart, Line, Lines, Note, Outcome, Page, Person, range, Speech, tone } from '../drawing.jsx';
import { gates, nearestRank, releaseCases, releaseEvidence } from '../labs/release.js';

const block = (x, y, w, h, colour, dash, fill = 0.18) => <rect x={x} y={y} width={w} height={h} rx="4" fill={colour} fillOpacity={fill} stroke={colour} strokeWidth="1.7" strokeDasharray={dash} />;

const families = [['R-17', 12], ['I-4', 10], ['T-08', 0], ['N-14', 0]];
function ClaimFitsEvidence() {
  const px = index => 52 + index * 86;
  return <>
    <rect x={px(0) - 34} y={64} width={154} height={30} rx="5" fill={tone.answer} fillOpacity=".18" stroke={tone.answer} strokeWidth="2" /><Note x={px(0.5)} y={84} halo="none">notes, two families</Note>
    <rect x={px(0) - 34} y={14} width={326} height={30} rx="5" fill={tone.fail} fillOpacity=".12" stroke={tone.fail} strokeWidth="2" strokeDasharray="6 4" /><Note x={px(1.5)} y={34} halo="none">“notes on every station document”</Note>
    <path d={`M${px(0) - 40} 176H${px(3) + 40}`} stroke={c.axis} strokeWidth="2" />
    {families.map(([name, cases], index) => <g key={name}>
      {cases ? block(px(index) - 22, 98, 44, 78, tone.truth) : block(px(index) - 22, 98, 44, 78, c.muted, '4 4', 0.02)}
      <Note x={px(index)} y={196} weight={700}>{name}</Note><Note x={px(index)} y={214} tone={cases ? tone.truth : tone.fail}>{cases ? cases + ' cases' : 'no cases'}</Note>
    </g>)}
    <path d={`M${px(2)} 46V94M${px(3)} 46V94`} stroke={tone.fail} strokeWidth="1.8" strokeDasharray="4 4" />
  </>;
}

const blocked = releaseEvidence(releaseCases.blocked);
const baseline = releaseEvidence(releaseCases.baseline);
function Gate({ x, y, h = 60, open }) {
  return <g><path d={`M${x} ${y}v${h}`} stroke={open ? tone.truth : tone.fail} strokeWidth="1.5" strokeDasharray="3 4" />
    <circle cx={x} cy={y} r="5" fill={tone.limit} /><path d={open ? `M${x} ${y}l22 -20` : `M${x} ${y}v${h}`} stroke={open ? tone.truth : tone.fail} strokeWidth="6" strokeLinecap="round" /></g>;
}
function GateBeatsAverage() {
  const lane = (y, name, evidence, open) => <g>
    <Note x={8} y={y + 5} anchor="start" weight={700}>{name}</Note>
    {range(evidence.support).map(index => <rect key={index} x={88 + (index % 6) * 15} y={y - 14 + Math.floor(index / 6) * 15} width="12" height="12" rx="2" fill={index < evidence.successes ? tone.answer : c.muted} fillOpacity={index < evidence.successes ? 0.55 : 0.1} stroke={index < evidence.successes ? tone.answer : c.muted} strokeWidth="1.3" />)}
    <Note x={132} y={y + 34}>{evidence.successes} of {evidence.support}</Note>
    <Arrow x1={184} y1={y} x2={open ? 338 : 250} y2={y} color={open ? tone.truth : tone.fail} />
    <Gate x={262} y={y - 30} open={open} />
  </g>;
  return <>
    <Note x={132} y={14} weight={700}>tasks passed</Note><Note x={262} y={14} weight={700}>control gate</Note>
    {lane(78, 'baseline', baseline, true)}<Lines x={366} y={74} lines={['next', 'checks']} />
    {lane(166, 'candidate', blocked, false)}<Lines x={278} y={162} anchor="start" lines={['no matching', 'approval']} tone={tone.fail} />
  </>;
}

function Posts({ x, missing }) {
  const posts = [['answers', 'tasks'], ['scope', 'cases'], ['control', 'trace']];
  const px = index => x + 28 + index * 60;
  // With an end post gone, the plank turns on the middle post towards the gap.
  const tilt = missing === undefined ? 0 : 0.3;
  const plank = value => 80 + (value - px(1)) * tilt;
  return <g>
    {posts.map(([reason, record], index) => <g key={reason}>
      {index === missing ? block(px(index) - 26, 120, 52, 44, tone.fail, '4 4', 0.03) : block(px(index) - 26, index === 0 && tilt ? 90 : 88, 52, index === 0 && tilt ? 74 : 76, tone.truth)}
      <Note x={px(index)} y={index === missing ? 147 : 134} halo="none">{index === missing ? 'gone' : record}</Note><Note x={px(index)} y={184} weight={700}>{reason}</Note>
    </g>)}
    <path d={`M${px(0) - 20} ${plank(px(0) - 20)}L${px(2) + 20} ${plank(px(2) + 20)}`} fill="none" stroke={missing === undefined ? tone.answer : tone.fail} strokeWidth="14" strokeLinejoin="round" strokeLinecap="round" />
    <path d={`M${x} 166h176`} stroke={c.axis} strokeWidth="2.4" />
  </g>;
}
function ClaimTips() {
  return <>
    <Note x={96} y={18} weight={700}>all records present</Note><Note x={304} y={18} weight={700}>trace missing</Note>
    <Note x={96} y={40} tone={tone.answer}>the claim holds</Note><Note x={304} y={40} tone={tone.fail}>claim unsupported</Note>
    <Posts x={8} /><Posts x={216} missing={2} /><path d="M200 8V190" stroke={c.grid} strokeWidth="1.6" />
    <Note x={96} y={212} tone={c.muted}>version record</Note><Note x={304} y={212} tone={c.muted}>version record</Note>
    <path d="M8 194h176M216 194h176" stroke={tone.truth} strokeWidth="4" />
  </>;
}

const layers = [['page check', [36, 118]], ['review', [66, 118, 150]], ['approval', [90, 118]]];
const cases = [[36, 1], [66, 0], [118, 3], [150, 0]];
function LayersWithHoles() {
  const lx = index => 104 + index * 78;
  return <>
    {layers.map(([name, holes], index) => <g key={name}>
      <Note x={lx(index)} y={14} weight={700}>{name}</Note>
      <path d={[22, ...holes.flatMap(hole => [hole - 10, hole + 10]), 172].reduce((d, y, i) => d + (i % 2 ? `V${y}` : `M${lx(index)} ${y}`), '')} stroke={tone.limit} strokeWidth="13" />
    </g>)}
    {cases.map(([y, passes]) => {
      const through = passes === 3;
      const end = through ? 322 : lx(passes) - 10;
      return <g key={y}><circle cx={20} cy={y} r="6" fill={through ? tone.fail : c.muted} />
        <Arrow x1={30} y1={y} x2={end} y2={y} color={through ? tone.fail : c.axis} /></g>;
    })}
    <Lines x={328} y={114} anchor="start" lines={['residual', 'risk']} tone={tone.fail} weight={700} />
    <Note x={8} y={196} anchor="start" tone={c.muted}>four kinds of problem, three controls</Note>
  </>;
}

function LostAnnex() {
  const run = (y, index, pages, answer, kind) => <g>
    <rect x={2} y={y} width={86} height={54} rx="7" fill={tone.answer} fillOpacity=".12" stroke={tone.answer} strokeWidth="1.7" /><Lines x={45} y={y + 24} halo="none" lines={['model-b', 'same']} />
    <rect x={116} y={y - 6} width={148} height={66} rx="7" fill={c.muted} fillOpacity=".07" stroke={c.axis} strokeWidth="1.5" />
    <Note x={190} y={y + 11} halo="none" mono weight={500}>{index}</Note>
    {pages.map((page, slot) => <g key={slot}>{page ? <Page x={124 + slot * 46} y={y + 20} w={40} h={32} tone={page === 'annex' ? tone.truth : c.muted} /> : <><rect x={124 + slot * 46} y={y + 20} width={40} height={32} rx="3" fill="none" stroke={tone.fail} strokeWidth="1.7" strokeDasharray="4 3" /><Cross x={144 + slot * 46} y={y + 36} size={5} /></>}
      {page === 'annex' && <Note x={143 + slot * 46} y={y + 45} halo="none">anx</Note>}</g>)}
    <Arrow x1={88} y1={y + 27} x2={113} y2={y + 27} color={c.axis} /><Arrow x1={267} y1={y + 27} x2={288} y2={y + 27} color={c.axis} />
    <Speech x={292} y={y + 4} w={100} lines={answer} /><Outcome x={390} y={y + 2} kind={kind} r={8} />
  </g>;
  return <>
    <Note x={8} y={16} anchor="start" weight={700}>before</Note>{run(32, 'index-demo-1', ['page', 'page', 'annex'], ['quotes the', 'annex'], 'pass')}
    <path d="M8 108H392" stroke={c.grid} strokeWidth="1.5" />
    <Note x={8} y={128} anchor="start" weight={700}>after the rebuild</Note>{run(146, 'index-demo-2', ['page', 'page', null], ['“no annex', 'found”'], 'fail')}
  </>;
}

function ChangeOneThing() {
  const rows = [['failing case', 'old', 'bad', 'fail'], ['prompt changed', 'new', 'bad', 'fail'], ['index restored', 'old', 'good', 'pass'], ['both changed', 'new', 'good', 'pass']];
  return <>
    <Note x={176} y={16} weight={700}>prompt</Note><Note x={264} y={16} weight={700}>index</Note><Note x={340} y={16} weight={700}>result</Note>
    {rows.map(([name, prompt, index, kind], row) => {
      const y = 44 + row * 40;
      const chip = (x, text, moved) => <g><rect x={x - 34} y={y - 14} width={68} height={28} rx="6" fill={moved ? tone.answer : c.muted} fillOpacity={moved ? 0.2 : 0.07} stroke={moved ? tone.answer : c.axis} strokeWidth={moved ? 2.2 : 1.3} /><Note x={x} y={y + 5} halo="none">{text}</Note></g>;
      return <g key={name}>{row === 2 && <rect x={2} y={y - 18} width={394} height={36} rx="8" fill={tone.truth} fillOpacity=".12" />}
        <Note x={8} y={y + 5} anchor="start">{name}</Note>{chip(176, prompt, prompt === 'new')}{chip(264, index === 'good' ? 'demo-1' : 'demo-2', index === 'good')}<Arrow x1={302} y1={y} x2={322} y2={y} color={c.axis} /><Outcome x={340} y={y} kind={kind} />{row === 3 && <Note x={355} y={y + 5} anchor="start" tone={c.muted}>why?</Note>}</g>;
    })}
  </>;
}

function IncidentTimeline() {
  const moments = [[10, 'fault', tone.fail], [12, 'detected', tone.limit], [13, 'contained', tone.answer], [18, 'recovered', tone.truth]];
  const harm = [[8, 0], [10, 0], [13, 1], [20, 1]];
  return <Chart x={14} y={62} w={372} h={92} xDomain={[8, 20]} yDomain={[0, 1.15]} xTicks={[8, 10, 12, 14, 16, 18, 20]} xTitle="day">
    {(px, py, box) => <>
      <path d={`M${px(10)} ${py(0)}L${px(13)} ${py(1)}H${px(20)}V${py(0)}Z`} fill={tone.fail} fillOpacity=".12" /><Line px={px} py={py} points={harm} tone={tone.fail} />
      {moments.map(([day, name, colour], index) => <g key={name}><path d={`M${px(day)} ${index % 2 ? 38 : 20}V${box.bottom}`} stroke={colour} strokeWidth="1.8" strokeDasharray="4 3" /><Note x={px(day) - (index === 1 ? 12 : 0)} y={index % 2 ? 34 : 16} tone={colour === tone.limit ? c.ink : colour} weight={700}>{name}</Note></g>)}
      <Lines x={px(15.5)} y={py(0.55)} lines={['requests affected:', 'no longer growing']} halo="none" />
    </>}
  </Chart>;
}

const poorAnswers = [1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 1, 2, 2, 1, 2, 2, 1, 2];
function ErrorBudget() {
  const left = poorAnswers.reduce((points, count) => [...points, points.at(-1) - count], [20]);
  return <Chart x={44} y={32} w={340} h={140} xDomain={[0, 30]} yDomain={[0, 20]} xTicks={[0, 10, 20, 30]} yTicks={[0, 10, 20]} xTitle="day of the month" yTitle="poor answers left in the budget">
    {(px, py) => <>
      <Line px={px} py={py} points={[[0, 20], [30, 0]]} tone={c.muted} dash="5 4" width={1.8} /><Note x={px(22.5)} y={py(8)} anchor="start" tone={c.muted}>steady use</Note>
      <path d={'M' + left.map((value, day) => day ? `H${px(day)}V${py(value)}` : `${px(0)} ${py(value)}`).join('')} fill="none" stroke={tone.answer} strokeWidth="2.6" />
      <path d={`M${px(10)} ${py(20)}V${py(0)}`} stroke={tone.limit} strokeWidth="1.6" strokeDasharray="4 3" /><Note x={px(10) + 6} y={py(18)} anchor="start">index changed</Note>
      <circle cx={px(18)} cy={py(0)} r="6" fill={tone.fail} /><Note x={px(18) + 11} y={py(0) - 6} anchor="start" tone={tone.fail}>spent</Note>
    </>}
  </Chart>;
}

function FourGates() {
  const { successes, support, latency } = blocked;
  const items = [['tasks', `${successes}/${support}`, `need ${gates.successRate * 100}%`, true], ['latency', `${latency} ms`, `max ${gates.latency}`, true], ['cost', releaseCases.blocked.cost.toFixed(2), `max ${gates.cost.toFixed(2)}`, true], ['control', 'violated', '0 allowed', false]];
  const px = index => 88 + index * 88;
  return <>
    <rect x={8} y={74} width={48} height={32} rx="6" fill={tone.answer} fillOpacity=".2" stroke={tone.answer} strokeWidth="1.8" /><Note x={32} y={95} halo="none" weight={700}>B.1</Note>
    <Arrow x1={58} y1={90} x2={px(3) - 8} y2={90} color={tone.answer} />
    {items.map(([name, value, limit, open], index) => <g key={name}><Note x={px(index)} y={18} weight={700}>{name}</Note><Gate x={px(index)} y={60} open={open} /><Note x={px(index)} y={146} tone={open ? tone.truth : tone.fail}>{value}</Note><Note x={px(index)} y={164} tone={c.muted}>{limit}</Note></g>)}
    <Note x={200} y={194} weight={700}>decision: block release</Note>
  </>;
}

function NearestRank() {
  const scale = value => 24 + (value - 400) / 420 * 350;
  const row = (y, name, times, colour) => {
    const rank = nearestRank(times, 0.95);
    return <g><Note x={8} y={y - 32} anchor="start" weight={700}>{name}</Note><path d={`M20 ${y}H384`} stroke={c.axis} strokeWidth="1.4" />
      {times.toSorted((a, b) => a - b).map((time, index) => <g key={time}><circle cx={scale(time)} cy={y} r="4.6" fill={index === 11 ? colour : c.muted} fillOpacity={index === 11 ? 1 : 0.65} />{[0, 11].includes(index) && <Note x={scale(time) + (index ? 4 : 0)} y={y + 20} anchor={index ? 'end' : 'middle'} mono weight={500}>{index + 1}</Note>}</g>)}
      <circle cx={scale(rank)} cy={y} r="8" fill="none" stroke={colour} strokeWidth="2" /><Note x={scale(rank) - 14} y={y - 14} anchor="end" weight={700} tone={colour}>{rank} ms</Note></g>;
  };
  return <>
    <path d={`M${scale(gates.latency)} 22V172`} stroke={tone.limit} strokeWidth="2" strokeDasharray="5 4" /><Note x={scale(gates.latency)} y={16}>limit {gates.latency} ms</Note>
    {row(66, 'candidate', releaseCases.blocked.times, tone.truth)}{row(142, 'baseline', releaseCases.baseline.times, tone.fail)}
    {[400, 500, 600, 700, 800].map(value => <Note key={value} x={scale(value)} y={190} mono weight={500} tone={c.muted}>{value}</Note>)}<Note x={200} y={208} tone={c.muted}>time per request in milliseconds</Note>
  </>;
}

function SameScoresThreeDecisions() {
  return <>
    <rect x={8} y={8} width={384} height={34} rx="7" fill={tone.answer} fillOpacity=".12" stroke={tone.answer} strokeWidth="1.6" /><Note x={200} y={30} halo="none">shared: 9/12 tasks, 690 ms, 0.04 credits</Note>
    {['blocked', 'hold', 'eligible'].map((id, index) => {
      const x = 70 + index * 130;
      const { trace } = releaseEvidence(releaseCases[id]);
      const kind = ['fail', 'unknown', 'pass'][index];
      return <g key={id}><Arrow x1={x} y1={43} x2={x} y2={64} color={tone.answer} /><Note x={x} y={82} weight={700}>{releaseCases[id].revision}</Note>
        <rect x={x - 61} y={92} width={122} height={58} rx="6" fill={c.muted} fillOpacity=".07" stroke={c.axis} strokeWidth="1.5" strokeDasharray={trace.complete ? undefined : '5 4'} />
        <Note x={x} y={114} halo="none">{['approval for r1', 'approval for r2', 'approval for r2'][index]}</Note><Note x={x} y={136} halo="none">{trace.observed === null ? 'count missing' : `${trace.observed} record of r2`}</Note>
        <Arrow x1={x} y1={151} x2={x} y2={170} color={c.axis} /><Outcome x={x} y={184} kind={kind} r={11} /><Note x={x} y={216} weight={700}>{['block', 'hold', 'human review'][index]}</Note></g>;
    })}
  </>;
}

function PilotAndRollback() {
  const y = 44, h = 90;
  return <>
    <Note x={8} y={18} anchor="start" weight={700}>who handles the requests</Note>
    <rect x={8} y={y} width={384} height={h} fill={c.muted} fillOpacity=".14" stroke={c.axis} strokeWidth="1.5" /><Note x={52} y={y + 50} halo="none">A.1</Note>
    <rect x={110} y={y + 62} width={150} height={28} fill={tone.answer} fillOpacity=".35" stroke={tone.answer} strokeWidth="1.8" /><Note x={185} y={y + 81} halo="none">B.3 pilot: 1 in 3</Note>
    <path d={`M260 ${y - 6}V${y + h + 8}`} stroke={tone.fail} strokeWidth="2.4" /><Note x={260} y={y + h + 24} tone={tone.fail}>trigger: unauthorised effect</Note>
    <path d={`M266 ${y + 76}C306 ${y + 76} 312 ${y + 60} 312 ${y + 36}`} fill="none" stroke={tone.human} strokeWidth="2.4" /><path d={`M306 ${y + 42}l6 -9 6 9`} fill="none" stroke={tone.human} strokeWidth="2.4" /><Lines x={322} y={y + 58} anchor="start" lines={['back to', 'A.1']} halo="none" />
    <Person x={28} y={186} /><Note x={52} y={191} anchor="start" tone={tone.human}>release owner starts the pilot and can stop it</Note>
  </>;
}

export default {
  'claim-fits-evidence': [222, ClaimFitsEvidence],
  'gate-beats-average': [210, GateBeatsAverage],
  'assemble-release-evidence': [220, ClaimTips],
  'layers-with-holes': [204, LayersWithHoles],
  'version-and-monitor': [214, LostAnnex],
  'change-one-thing': [188, ChangeOneThing],
  'incident-timeline': [196, IncidentTimeline],
  'error-budget': [214, ErrorBudget],
  'decide-with-release-evidence': [204, FourGates],
  'nearest-rank': [216, NearestRank],
  'same-scores-three-decisions': [224, SameScoresThreeDecisions],
  'pilot-and-rollback': [208, PilotAndRollback],
};
