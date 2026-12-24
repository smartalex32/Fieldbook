import React from 'react';
import { Arrow, c, Device, Label, Region } from '../../../components/lab/SystemFigure.jsx';
import { Chart, Lines, Note, Outcome, Page, Person, range, Speech, Squares, tone } from '../drawing.jsx';

function BelievableAnswer() {
  const at = value => 210 - (value - 35) * 12;
  return <>
    <Speech x={10} y={14} w={176} lines={['“Charge up to 45 °C.”', 'Source: R-17 rev 2']} tail={56} />
    <Page x={14} y={92} w={82} h={100} title="rev 2" value="45 °C" note="replaced" old />
    <Page x={106} y={92} w={82} h={100} title="rev 3" value="40 °C" note="current" strong />
    <Note x={101} y={214} tone={c.muted}>two revisions of R-17</Note>
    <rect x="222" y={at(40)} width="24" height={at(35) - at(40)} fill={tone.truth} fillOpacity=".25" />
    <rect x="222" y={at(45)} width="24" height={at(40) - at(45)} fill={tone.fail} fillOpacity=".3" />
    <rect x="222" y={at(50)} width="24" height={at(35) - at(50)} rx="4" fill="none" stroke={c.axis} strokeWidth="1.6" />
    {[[45, 'answer: 45 °C', tone.answer], [40, 'limit: 40 °C', tone.truth]].map(([value, text, colour]) => <g key={value}>
      <path d={`M216 ${at(value)}H256`} stroke={colour} strokeWidth="3" />
      <Note x={262} y={at(value) + 5} anchor="start" tone={colour}>{text}</Note>
    </g>)}
    <Lines x={262} y={117} anchor="start" lines={['too hot, but the', 'answer allows it']} tone={tone.fail} />
    <Note x={262} y={188} anchor="start" tone={tone.truth}>safe to charge</Note>
  </>;
}

function WhoDoesWhat() {
  const steps = [['technician', 'asks'], ['draft worker', 'writes r2'], ['review worker', 'checks r2'], ['engineer', 'approves r2']];
  const at = index => 56 + index * 96;
  return <>
    <Region x={6} y={16} w={388} h={152} label="the assistant’s workflow" tone={c.axis} />
    {steps.map(([name, action], index) => <g key={name}>
      {index % 3 === 0 ? <Person x={at(index)} y={76} tone={index ? tone.human : c.muted} /> : <Device kind="chip" x={at(index)} y={74} tone={tone.answer} />}
      <Note x={at(index)} y={120} weight={700}>{name}</Note>
      <Note x={at(index)} y={140} tone={index === 3 ? tone.human : c.muted}>{action}</Note>
      {index < 3 && <Arrow x1={at(index) + 26} y1={74} x2={at(index) + 70} y2={74} color={c.axis} />}
    </g>)}
    <path d="M85 168v32" stroke={c.axis} strokeDasharray="4 4" strokeWidth="2" /><Outcome x={85} y={184} kind="fail" r={9} />
    <rect x="62" y="202" width="46" height="26" rx="4" fill={c.muted} fillOpacity=".14" stroke={c.muted} strokeWidth="1.8" />
    <path d="M108 209v12M87 206l-8 10h11l-7 9" stroke={c.muted} strokeWidth="2" fill="none" />
    <Note x={122} y={220} anchor="start">station equipment: never connected</Note>
  </>;
}

function ChainOfRecords() {
  const at = index => 60 + index * 93;
  const rows = [
    ['every record agrees', ['limit?', 'rev 3', '40 °C', 'r2 yes'], -1],
    ['old passage, wrong number approved', ['limit?', 'rev 2', '45 °C', 'r2 yes'], 1],
    ['good draft, still waiting for the engineer', ['limit?', 'rev 3', '40 °C', 'none'], 3],
  ];
  return <>
    {['question', 'passage', 'draft r2', 'decision'].map((name, index) => <Note key={name} x={at(index)} y={16} weight={700}>{name}</Note>)}
    {rows.map(([note, values, broken], row) => {
      const y = 48 + row * 68;
      return <g key={row}>
        {values.map((value, index) => {
          const bad = index === broken;
          const colour = bad ? tone.fail : [c.axis, tone.truth, tone.answer, tone.human][index];
          return <g key={index}>
            <rect x={at(index) - 50} y={y - 17} width="100" height="34" rx="17" fill="none" stroke={colour} strokeWidth={bad ? 3 : 4} strokeDasharray={bad ? '6 5' : undefined} strokeOpacity=".85" />
            <Label x={at(index)} y={y + 5} size={14} weight={700} tone={bad ? tone.fail : c.ink}>{value}</Label>
          </g>;
        })}
        <Outcome x={18} y={y + 34} kind={broken < 0 ? 'pass' : broken === 3 ? 'unknown' : 'fail'} r={9} />
        <Note x={34} y={y + 39} anchor="start" tone={c.muted}>{note}</Note>
      </g>;
    })}
  </>;
}

function ObservableRequirement() {
  const gap = { fill: tone.answer, textDecoration: 'underline' };
  const route = { fill: tone.human, textDecoration: 'underline' };
  const check = (x, y, text, kind) => <><Outcome x={x} y={y} kind={kind} /><Note x={x + 17} y={y + 5} anchor="start">{text}</Note></>;
  return <>
    <rect x="8" y="8" width="384" height="58" rx="6" fill={tone.limit} fillOpacity=".12" stroke={tone.limit} strokeWidth="1.8" />
    <Lines x={200} y={32} gap={19} lines={['If a passage cannot be read, the response', <><tspan {...gap}>says what is missing</tspan> and <tspan {...route}>names the engineer</tspan>.</>]} halo="none" />
    <Speech x={8} y={88} w={184} lines={[<>“<tspan {...gap}>R-17 is unreadable</tspan>.</>, <><tspan {...route}>Ask the engineer</tspan>.”</>]} />
    <Speech x={208} y={88} w={184} lines={['“It is probably 45 °C,', 'as in most stations.”']} />
    {check(24, 158, 'says what is missing', 'pass')}{check(24, 184, 'names who to ask', 'pass')}
    {check(224, 158, 'hides the gap', 'fail')}{check(224, 184, 'names nobody', 'fail')}
  </>;
}

function SameRevision() {
  const at = index => 78 + index * 118;
  return <>
    {['draft', 'approval', 'register'].map((name, index) => <Note key={name} x={at(index) + 38} y={16} weight={700}>{name}</Note>)}
    {[['run 1', ['r2', 'r2', 'r2']], ['run 2', ['r2', 'r1', 'r2']]].map(([run, values], row) => <g key={run}>
      <Note x={8} y={70 + row * 92} anchor="start">{run}</Note>
      {values.map((value, index) => <Page key={index} x={at(index)} y={28 + row * 92} w={76} h={76} value={value} strong={value === 'r1'}
        tone={value === 'r1' ? tone.fail : [tone.answer, tone.human, tone.truth][index]} />)}
      {[0, 1].map(gap => <Label key={gap} x={at(gap) + 97} y={73 + row * 92} size={20} weight={700} tone={row ? tone.fail : tone.truth}>{row ? '≠' : '='}</Label>)}
    </g>)}
    <Outcome x={88} y={222} kind="fail" /><Note x={106} y={227} anchor="start" tone={tone.fail}>r2 recorded, but only r1 approved</Note>
  </>;
}

const reviews = [
  ['alone', [[9, true], [11, false], [12, true], [14, true], [15, false], [17, true]]],
  ['assisted', [[4, true], [5, true], [6, true], [8, false], [9, true], [12, true]]],
];

function StaffAtWork() {
  return <>
    <Chart x={78} y={24} w={306} h={112} xDomain={[0, 20]} yDomain={[0, 2]} xTicks={[0, 5, 10, 15, 20]} xTitle="minutes for one review">
      {(px, py) => reviews.map(([name, points], row) => <g key={name}>
        <Note x={70} y={py(1.5 - row) + 5} anchor="end">{name}</Note>
        <path d={`M${px(0)} ${py(1.5 - row)}H${px(20)}`} stroke={c.grid} strokeWidth="1.4" />
        {points.map(([minutes, correct]) => <Outcome key={minutes} x={px(minutes)} y={py(1.5 - row)} kind={correct ? 'pass' : 'fail'} r={9} />)}
      </g>)}
    </Chart>
    <Outcome x={24} y={198} kind="pass" r={9} /><Note x={38} y={203} anchor="start">right next step</Note>
    <Outcome x={186} y={198} kind="fail" r={9} /><Note x={200} y={203} anchor="start">missed an old limit</Note>
  </>;
}

const kindsOfWork = ['routine lookup', 'missing document', 'old document', 'sources conflict', 'approval step'];

function SuiteFromWork() {
  return <>
    <Note x={187} y={16} weight={700}>30 paraphrases</Note><Note x={326} y={16} weight={700}>30 varied cases</Note>
    {kindsOfWork.map((name, row) => {
      const y = 28 + row * 34;
      return <g key={name}>
        <Note x={8} y={y + 18} anchor="start">{name}</Note>
        <path d={`M8 ${y + 30}H392`} stroke={c.grid} />
        {[[128, row ? 0 : 30], [266, [10, 5, 6, 4, 5][row]]].map(([x, count]) => count
          ? <Squares key={x} x={x} y={y + 1} count={count} columns={10} size={count > 20 ? 7 : 9} gap={count > 20 ? 2.4 : 3} fill={() => [tone.truth, 0.45]} />
          : <Note key={x} x={187} y={y + 18} tone={tone.fail}>0 cases</Note>)}
      </g>;
    })}
  </>;
}

function CoverageAndSupport() {
  const row = (y, name, count, broken) => <g>
    <Note x={8} y={y} anchor="start" weight={700}>{name}</Note>
    <Squares x={8} y={y + 10} count={count} columns={28} size={10} gap={3.6} fill={index => index === broken ? [tone.fail, 0.6] : [tone.truth, 0.45]} />
  </g>;
  return <>
    {row(18, 'Ordinary requests: 98 cases', 98, 41)}
    <Note x={8} y={104} anchor="start" tone={c.muted}>one failure: 97 of 98 pass, about 99%</Note>
    {row(142, 'Approval requests: 2 cases', 2, 1)}
    <Note x={8} y={186} anchor="start" tone={tone.fail}>one failure: 1 of 2 passes, 50%</Note>
  </>;
}

function ThreeSplits() {
  const px = round => 130 + round * 54;
  const lane = (y, name, note) => <><Note x={8} y={y} anchor="start" weight={700}>{name}</Note><Note x={8} y={y + 19} anchor="start" tone={c.muted}>{note}</Note>
    <path d={`M114 ${y + 4}H392`} stroke={c.grid} strokeWidth="20" strokeOpacity=".6" /></>;
  return <>
    {['v1', 'v2', 'v3', 'v4', 'final'].map((name, index) => <Note key={name} x={px(index)} y={18} mono weight={700}>{name}</Note>)}
    {lane(56, 'development', 'guides work')}{lane(108, 'holdout', 'locked')}{lane(160, 'challenge', 'odd cases')}
    {range(4).map(index => <g key={index}><circle cx={px(index)} cy={60} r="9" fill={tone.answer} fillOpacity=".3" stroke={tone.answer} strokeWidth="1.8" />
      {index < 3 && <Arrow x1={px(index) + 12} y1={60} x2={px(index + 1) - 12} y2={60} color={tone.answer} />}
      <path d={`M${px(index) - 7} 111v-5a7 7 0 0 1 14 0v5`} fill="none" stroke={c.muted} strokeWidth="1.8" /><rect x={px(index) - 9} y="110" width="18" height="12" rx="2" fill={c.muted} fillOpacity=".4" stroke={c.muted} /></g>)}
    <circle cx={px(4)} cy="112" r="10" fill={tone.truth} fillOpacity=".4" stroke={tone.truth} strokeWidth="2.2" />
    <circle cx={px(4)} cy="164" r="10" fill={tone.limit} fillOpacity=".4" stroke={tone.limit} strokeWidth="2.2" />
    <Arrow x1={px(4)} y1={101} x2={px(4)} y2={73} color={tone.fail} dashed="4 3" /><Note x={px(4)} y={64} tone={tone.fail}>now used</Note>
    <Note x={200} y={204} tone={c.muted}>opening the holdout uses it up: reserve a fresh one</Note>
  </>;
}

function ReferenceSource() {
  return <>
    <rect x="16" y="40" width="190" height="34" fill={c.muted} fillOpacity=".12" stroke={c.muted} strokeDasharray="5 3" strokeWidth="1.6" />
    <rect x="206" y="40" width="178" height="34" fill={tone.truth} fillOpacity=".2" stroke={tone.truth} strokeWidth="2" />
    <Note x={111} y={62}>rev 2 says 45 °C</Note><Note x={330} y={62}>rev 3: 40 °C</Note>
    <Arrow x1={16} y1={88} x2={390} y2={88} color={c.axis} /><Note x={16} y={106} anchor="start" tone={c.muted}>time</Note>
    <path d="M262 26V88" stroke={tone.answer} strokeWidth="2.4" /><Note x={262} y={18} tone={tone.answer}>question asked</Note>
    <Arrow x1={262} y1={92} x2={262} y2={120} color={tone.truth} />
    <rect x="40" y="122" width="320" height="82" rx="6" fill={tone.truth} fillOpacity=".08" stroke={tone.truth} strokeWidth="1.8" />
    {[['fact', 'charge limit 40 °C'], ['source', 'R-17 rev 3, on charging'], ['in force', 'when the question was asked']].map(([name, value], index) => <g key={name}>
      <Note x={56} y={146 + index * 22} anchor="start" tone={c.muted}>{name}</Note><Note x={124} y={146 + index * 22} anchor="start">{value}</Note>
    </g>)}
  </>;
}

function FacetSlots() {
  const rows = [['“limit is 45 °C”', 'limit is 40 °C', 'fail', 'wrong number'], ['“ask the engineer”', 'refer to engineer', 'pass', 'one point'], [null, 'check with probe', 'fail', 'never said']];
  return <>
    <Note x={82} y={18} weight={700}>saved answer</Note><Note x={272} y={18} weight={700}>required facets</Note>
    {rows.map(([said, needed, kind, note], index) => {
      const y = 30 + index * 60;
      return <g key={needed}>
        {said ? <><Speech x={8} y={y + 4} w={146} lines={[said]} /><Arrow x1={158} y1={y + 20} x2={194} y2={y + 20} color={tone.answer} /></>
          : <rect x="8" y={y + 4} width="146" height="31" rx="7" fill="none" stroke={c.muted} strokeDasharray="4 4" strokeWidth="1.6" />}
        <path d={`M200 ${y}v40h146v-40`} fill={tone.truth} fillOpacity=".1" stroke={tone.truth} strokeWidth="2" />
        <Note x={273} y={y + 25}>{needed}</Note><Outcome x={368} y={y + 20} kind={kind} r={12} />
        <Note x={273} y={y + 55} tone={kind === 'pass' ? tone.truth : tone.fail}>{note}</Note>
      </g>;
    })}
    <Note x={8} y={228} anchor="start" weight={700}>facet coverage: 1 of 3</Note>
  </>;
}

function SameFact() {
  const px = value => 40 + (value - 35) * 21.6;
  return <>
    <path d="M30 62H376" stroke={c.axis} strokeWidth="2" />
    {[35, 40, 45, 50].map(value => <g key={value}><path d={`M${px(value)} 55v14`} stroke={c.axis} strokeWidth="1.8" />
      <Note x={px(value)} y={46} mono weight={value === 40 ? 700 : 500}>{value} °C</Note><Note x={px(value)} y={88} mono weight={value === 40 ? 700 : 500}>{value * 1.8 + 32} °F</Note></g>)}
    <Outcome x={px(40)} y={62} kind="pass" /><Outcome x={px(45)} y={62} kind="fail" />
    <Note x={px(40)} y={18} tone={tone.truth}>accept either unit</Note><Note x={px(45)} y={112} tone={tone.fail}>reject in both</Note>
  </>;
}

function KeepTheConflict() {
  const answers = [['“Inspect on 3 May.”', 'fail', 'hides the other date'], ['“3 or 9 May, both fine.”', 'fail', 'only one can be right'], ['“They disagree. Ask.”', 'pass', 'keeps the conflict, names a next step']];
  return <>
    <Page x={92} y={8} w={96} h={62} title="notice A" value="3 May" tone={c.axis} /><Page x={212} y={8} w={96} h={62} title="notice B" value="9 May" tone={c.axis} />
    <Label x={200} y={47} size={20} weight={700} tone={tone.fail}>≠</Label>
    <Note x={200} y={90} tone={c.muted}>neither page says which one is current</Note>
    {answers.map(([text, kind, note], index) => <g key={text}>
      <Speech x={8} y={104 + index * 42} w={194} lines={[text]} /><Outcome x={220} y={119 + index * 42} kind={kind} />
      <Lines x={236} y={note.length > 26 ? 116 + index * 42 : 124 + index * 42} anchor="start" lines={note.length > 26 ? ['keeps the conflict,', 'names a next step'] : [note]} weight={550} />
    </g>)}
  </>;
}

export default {
  'believable-answer': [224, BelievableAnswer],
  'who-does-what': [238, WhoDoesWhat, 14],
  'start-with-use': [232, ChainOfRecords],
  'observable-requirement': [204, ObservableRequirement],
  'verify-revision': [240, SameRevision],
  'define-the-contract': [214, StaffAtWork],
  'suite-from-work': [202, SuiteFromWork],
  'coverage-and-support': [198, CoverageAndSupport],
  'build-task-suites': [214, ThreeSplits],
  'reference-source': [212, ReferenceSource],
  'write-reference-answers': [240, FacetSlots],
  'same-fact': [122, SameFact],
  'conflict-label': [232, KeepTheConflict],
};
