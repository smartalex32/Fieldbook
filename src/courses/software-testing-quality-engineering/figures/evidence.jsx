import React from 'react';
import { Curve, FigurePlot } from '../../../components/lab/FigurePlot.jsx';
import { c, Cross, Label, Ladder, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
import { holdout } from '../labs/models.js';
import { Arrow, Bubble, Cell, Heading, Lines, Note, Person, Store, tone } from '../parts.jsx';

function LostUpdate() {
  const run = (y, title, steps, last, colour) => <g><Heading y={y}>{title}</Heading><Label x={8} y={y + 33} anchor="start" size={13} weight={700}>A</Label><Label x={8} y={y + 69} anchor="start" size={13} weight={700}>B</Label><path d={`M26 ${y + 28}H330M26 ${y + 64}H330`} stroke={c.grid} strokeWidth="2" />
    {steps.map(([worker, text], index) => <Cell key={index} x={30 + index * 76} y={y + (worker === 'A' ? 13 : 49)} w={70} h={30} tone={worker === 'A' ? tone.product : tone.person} strong>{text}</Cell>)}<Label x={364} y={y + 36} size={13} weight={500}>counter</Label><Label x={364} y={y + 62} size={20} weight={750} tone={colour}>{last}</Label></g>;
  return <>{run(20, 'Both read before either writes', [['A', 'read 0'], ['B', 'read 0'], ['A', 'write 1'], ['B', 'write 1']], '1', tone.fail)}<path d="M8 116H392" stroke={c.line} />{run(140, 'B reads after A has written', [['A', 'read 0'], ['A', 'write 1'], ['B', 'read 1'], ['B', 'write 2']], '2', tone.pass)}</>;
}

function LostReply() {
  return <><Ladder top={30} step={38} actors={[{ x: 50, label: 'station' }, { x: 200, label: 'service', tone: tone.product }, { x: 350, label: 'storage', tone: tone.product }]}
    messages={[{ from: 0, to: 1, label: 'save O17', tone: tone.person }, { from: 1, to: 2, label: 'store O17', tone: tone.product }, { from: 1, to: 0, label: 'saved', lost: true }, { from: 0, to: 1, label: 'save O17 again', tone: tone.person }, { from: 1, to: 2, label: 'store O17 again', tone: tone.product }, { from: 2, to: 1, label: 'already there', tone: tone.product, dash: '5 4' }, { from: 1, to: 0, label: 'saved', tone: tone.pass }]} />
    <Store x={284} y={334} w={108} title="storage" tone={tone.product} rows={[['O17', '1200']]} /><Lines x={8} y={360} anchor="start" lines={['Two requests, one record.', 'The second reply is the first', 'that the station sees.']} weight={500} /></>;
}

function NeverAndInTime() {
  const x = second => 80 + second * 38;
  return <>
    <Heading y={20}>Must hold at every moment</Heading><path d={`M${x(0)} 52H${x(8)}`} stroke={tone.pass} strokeWidth="12" strokeOpacity=".35" /><Label x={x(4)} y={57} size={13} halo="none">no reading is counted twice</Label>
    <path d="M8 76H392" stroke={c.line} /><Heading y={100}>Must happen in time</Heading>
    <rect x={x(0)} y="112" width={x(2) - x(0)} height="28" fill={tone.fail} fillOpacity=".2" stroke={tone.fail} /><Label x={x(1)} y={131} size={13} halo="none">cut off</Label><rect x={x(2)} y="112" width={x(7) - x(2)} height="28" fill={tone.limit} fillOpacity=".13" stroke={tone.limit} strokeDasharray="5 4" /><path d={`M${x(5)} 106V146`} stroke={tone.pass} strokeWidth="4" /><Label x={x(5) - 8} y={131} anchor="end" size={13} halo="none">saves again</Label>
    <path d={`M${x(7)} 106V150`} stroke={tone.limit} strokeWidth="2.4" /><Label x={x(7)} y={168} size={13} tone={tone.limit}>limit: 5 s</Label><Label x={x(2)} y={168} size={13}>link is back</Label>
  </>;
}

function KnownAnswer() {
  return <>
    <FigurePlot x={52} y={34} w={150} h={90} xDomain={[0, 6]} yDomain={[0, 1600]} xTicks={[0, 6]} yTicks={[0, 1200]} xLabel="hours" yLabel="depth, mm">{(px, py) => <Curve points={[[0, 1200], [6, 1200]]} px={px} py={py} tone={tone.spec} width={3.4} />}</FigurePlot>
    <Arrow x1={212} y1={78} x2={236} y2={78} /><Cell x={240} y={58} w={152} h={40} tone={tone.product} strong>average depth</Cell><Arrow x1={316} y1={100} x2={316} y2={120} /><Cell x={266} y={124} w={100} h={34} tone={tone.pass}>1200 mm</Cell>
    <Lines x={8} y={192} anchor="start" weight={500} lines={['The water never moves, so the average must be', '1200 mm at any step size. No second program needed.']} />
  </>;
}

function AllowanceCurve() {
  const allowance = size => Math.max(0.5, size);
  return <FigurePlot x={52} y={34} w={330} h={150} xDomain={[0, 2.2]} yDomain={[0, 2.4]} xTicks={[0, 0.5, 1, 1.5, 2]} yTicks={[0, 1, 2]} xLabel="larger of the two depths, m" yLabel="difference, mm">
    {(px, py) => <>
      <path d={`M${px(0)} ${py(0)}L${px(0)} ${py(0.5)}L${px(0.5)} ${py(0.5)}L${px(2.2)} ${py(2.2)}V${py(0)}Z`} fill={tone.pass} fillOpacity=".16" /><Curve points={[[0, 0], [0.5, 0.5]]} px={px} py={py} tone={tone.rest} dash="4 4" /><Curve points={[0, 0.5, 2.2].map(size => [size, allowance(size)])} px={px} py={py} tone={tone.limit} width={3} />
      <Label x={px(0.05)} y={py(0.5) - 9} anchor="start" size={13} tone={tone.limit}>floor 0.5</Label><Label x={px(1.12)} y={py(1.42) - 6} anchor="end" size={13} tone={tone.limit}>0.1% of the depth</Label>
      <circle cx={px(0.0004)} cy={py(0.4)} r="6" fill={tone.product} /><circle cx={px(2.001)} cy={py(1)} r="6" fill={tone.product} /><Label x={px(1.6)} y={py(0.3)} size={13} tone={tone.pass}>close enough</Label><Label x={px(1.5)} y={py(2.15)} anchor="end" size={13} tone={tone.fail}>too far apart</Label>
    </>}
  </FigurePlot>;
}

function TwoComparisons() {
  const x = mm => 128 + mm * 116;
  const row = (y, title, difference, floor, relative) => <g><Heading y={y}>{title}</Heading>{[['difference', difference, tone.product, true], ['floor', floor, tone.limit, floor > relative], ['0.1% of depth', relative, tone.limit, relative > floor]].map(([name, size, colour, strong], index) => <g key={name}><Label x={120} y={y + 25 + index * 24} anchor="end" size={13} weight={strong ? 700 : 500}>{name}</Label><rect x={x(0)} y={y + 11 + index * 24} width={Math.max(1.5, size * 116)} height="18" fill={colour} fillOpacity={strong ? 0.4 : 0.12} stroke={colour} strokeWidth="1.5" strokeDasharray={strong ? undefined : '4 3'} /></g>)}<path d={`M${x(difference)} ${y + 8}v80`} stroke={tone.product} strokeWidth="1.6" strokeDasharray="3 3" /></g>;
  return <>{row(20, '0 m against 0.0004 m: the floor decides', 0.4, 0.5, 0.0004)}{row(130, '2.000 m against 2.001 m: the percentage decides', 1, 0.5, 2.001)}<path d={`M${x(0)} 226H${x(2.2)}`} stroke={c.axis} />{[0, 0.5, 1, 2].map(tick => <Label key={tick} x={x(tick)} y={244} size={13} mono weight={500}>{tick}</Label>)}<Label x={x(1.1)} y={263} size={13} weight={500}>millimetres</Label></>;
}

function StepSizes() {
  return <FigurePlot x={58} y={34} w={320} h={148} xDomain={[0, 2.2]} yDomain={[0, 4.6]} xTicks={[0, 0.5, 1, 2]} yTicks={[0, 1, 2, 3, 4]} xLabel="step size, s" yLabel="error, mm">
    {(px, py) => <><Curve points={Array.from({ length: 41 }, (_, index) => [index * 0.05, (index * 0.05) ** 2])} px={px} py={py} tone={tone.product} />{[2, 1, 0.5].map(step => <circle key={step} cx={px(step)} cy={py(step * step)} r="6" fill={tone.product} />)}
      <Label x={px(2) - 12} y={py(4) + 5} anchor="end" size={13}>4 mm</Label><Label x={px(1) - 8} y={py(1) - 12} anchor="end" size={13}>1 mm</Label><Label x={px(0.5) + 8} y={py(0.25) - 14} size={13}>0.25</Label><Lines x={px(1.42)} y={py(1.5)} anchor="start" lines={['half the step,', 'a quarter of', 'the error']} tone={tone.pass} /></>}
  </FigurePlot>;
}

function KeepFirstRun() {
  return <>
    <Note x={8} y={12} w={180} h={126} tone={tone.fail} title="Run 1: failed" lines={['build B8, seed 17', 'order: retry, chart', '10:02:14 no O17', '10:02:15 O17 stored']} /><Note x={212} y={12} w={180} h={126} tone={tone.pass} title="Run 2: passed" lines={['build B8, seed 17', 'order: chart, retry']} />
    <Lines x={8} y={164} anchor="start" lines={['The first log shows the record came one second late.', 'Without it, only “passed on retry” would be left.']} weight={500} />
  </>;
}

function LeftoverRecord() {
  const run = (y, first, second, rows, ok) => <g><Cell x={8} y={y} w={92} h={34} tone={tone.product}>{first}</Cell><Arrow x1={102} y1={y + 17} x2={120} y2={y + 17} head={7} /><Store x={124} y={y - 14} w={112} title="storage" tone={tone.product} rows={[rows]} /><Arrow x1={238} y1={y + 17} x2={256} y2={y + 17} head={7} /><Cell x={260} y={y} w={92} h={34} tone={ok ? tone.pass : tone.fail} strong>{second}</Cell>{ok ? <Tick x={374} y={y + 17} size={8} /> : <Cross x={374} y={y + 17} size={8} />}</g>;
  return <>
    <Heading y={20}>Retry test first</Heading>{run(50, 'retry test', 'empty list', ['O17', '1200', tone.fail], false)}<Label x={8} y={114} anchor="start" size={13} tone={tone.fail}>O17 was left behind, so the list is not empty</Label><path d="M8 128H392" stroke={c.line} />
    <Heading y={152}>Empty-list test first</Heading>{run(182, 'start', 'empty list', ['none', ''], true)}<Label x={8} y={246} anchor="start" size={13} tone={tone.pass}>nothing left behind yet, so the same test passes</Label>
  </>;
}

function ThreeSuspects() {
  return <>
    <Cell x={86} y={8} w={228} h={34} tone={tone.fail} strong>the reading is not on screen</Cell>
    {[['looked too soon', 'wait longer', 'it appears'], ['leftover data', 'clean storage', 'it passes'], ['record is lost', 'ask storage', 'no O17 there']].map(([cause, trial, sign], index) => { const x = 8 + index * 131; return <g key={cause}><Arrow x1={200 + (index - 1) * 40} y1={44} x2={x + 61} y2={72} /><Cell x={x} y={76} w={122} h={34} tone={tone.limit}>{cause}</Cell><Label x={x + 61} y={136} size={13} weight={500}>{trial}</Label><Arrow x1={x + 61} y1={142} x2={x + 61} y2={158} head={7} /><Cell x={x} y={162} w={122} h={34} tone={tone.pass}>{sign}</Cell></g>; })}
    <Label x={200} y={220} size={13} weight={500}>each cause predicts something the others do not</Label>
  </>;
}

function Quarantine() {
  return <>
    <Heading y={20}>Set aside, with a label</Heading><rect x="8" y="30" width="180" height="112" rx="8" fill={tone.limit} fillOpacity=".08" stroke={tone.limit} strokeWidth="1.8" strokeDasharray="6 4" /><Cell x={24} y={42} w={148} h={30} tone={tone.product}>order test</Cell><Lines x={24} y={94} anchor="start" gap={19} lines={['owner: Rosa', 'until: 14 March', 'other check: T-22']} weight={500} />
    <Arrow x1={192} y1={86} x2={216} y2={86} /><Heading x={220} y={20}>Then put it right</Heading>{['fails before the fix', 'passes after it', 'still passes in April'].map((text, row) => <g key={text}><Cell x={220} y={32 + row * 38} w={172} h={32} tone={row ? tone.pass : tone.fail}>{text}</Cell></g>)}
  </>;
}

function TraceChain() {
  const cards = [['Requirement', ['R-03 rev 2', 'one record', 'after a repeat'], tone.spec], ['Test', ['T-17', 'repeats O17', 'fixture F-2'], tone.person], ['Result', ['build B8', '2 records', 'failed'], tone.fail]];
  return <>
    <Label x={200} y={20} size={13} tone={tone.spec}>Is there a check for this claim?</Label><Arrow x1={60} y1={34} x2={340} y2={34} color={tone.spec} />
    {cards.map(([title, lines, colour], index) => <Note key={title} x={8 + index * 131} y={48} w={122} h={90} tone={colour} title={title} lines={lines} />)}<Arrow x1={131} y1={92} x2={138} y2={92} head={5} /><Arrow x1={262} y1={92} x2={269} y2={92} head={5} />
    <Arrow x1={340} y1={154} x2={60} y2={154} color={tone.person} /><Label x={200} y={176} size={13} tone={tone.person}>Why do we run this, and what does it show?</Label><Arrow x1={330} y1={186} x2={330} y2={204} /><Cell x={220} y={208} w={172} h={32} tone={tone.fail} strong>decision: hold B8</Cell>
  </>;
}

function ResultLabel() {
  return <>
    <Cell x={8} y={62} w={92} h={56} tone={tone.rest}>passed</Cell><Lines x={54} y={142} weight={500} lines={['of what?', 'when?']} />
    <Note x={132} y={10} w={260} h={172} tone={tone.pass} title="T-21 passed" lines={['requirement: R-02 rev 1', 'build: B7', 'place: test system, clock 3', 'expected: Stale by 2 s', 'observed: Stale at 1.4 s', 'date: 3 March, 09:12', 'left out: screen reader']} />
  </>;
}

function ChangeReach() {
  const row = (y, requirement, test, hit) => <g><Cell x={128} y={y} w={118} h={34} tone={hit ? tone.limit : tone.rest} strong={hit}>{requirement}</Cell><Arrow x1={248} y1={y + 17} x2={270} y2={y + 17} color={hit ? tone.limit : c.axis} /><Cell x={274} y={y} w={118} h={34} tone={hit ? tone.limit : tone.pass} strong={hit}>{test}</Cell></g>;
  return <>
    <Label x={187} y={18} size={13} weight={700}>claim</Label><Label x={333} y={18} size={13} weight={700}>last result</Label>
    <Cell x={8} y={66} w={92} h={44} tone={tone.product} strong /><Lines x={54} y={84} halo="none" lines={['new clock', 'rule']} /><Arrow x1={102} y1={80} x2={125} y2={48} color={tone.limit} /><Arrow x1={102} y1={94} x2={125} y2={94} color={tone.limit} />
    {row(28, 'Stale label', 'run again', true)}{row(76, 'late alarm', 'run again', true)}{row(124, 'depth range', 'still applies', false)}<Label x={200} y={182} size={13} weight={500}>follow the links from the change to the old results</Label>
  </>;
}

function StageCosts() {
  const stages = [['each change', 'rules in code', '2 min', 60, tone.pass], ['each merge', 'contracts, database', '12 min', 120, tone.spec], ['each night', 'browser flows', '1 h', 190, tone.product], ['each candidate', 'full load, recovery', '4 h', 264, tone.limit]];
  return <>{stages.map(([when, what, time, w, colour], row) => { const y = 10 + row * 48; return <g key={when}><Label x={8} y={y + 16} anchor="start" size={13} weight={700}>{when}</Label><Label x={8} y={y + 34} anchor="start" size={13} weight={500}>{what}</Label><rect x="144" y={y + 6} width={w * 0.72} height="26" rx="4" fill={colour} fillOpacity=".25" stroke={colour} strokeWidth="1.6" /><Label x={152 + w * 0.72} y={y + 24} anchor="start" size={13}>{time}</Label></g>; })}<Label x={200} y={216} size={13} weight={500}>bars show the order of the times, not their scale</Label></>;
}

function Gate() {
  return <>
    <Cell x={8} y={78} w={78} h={44} tone={tone.product} strong>build B8</Cell><Arrow x1={88} y1={100} x2={112} y2={100} />
    {[['calibration', 'passed on B8', tone.pass], ['replay', 'failed on B8', tone.fail], ['workload', 'only run on B7', tone.limit]].map(([name, result, colour], row) => <g key={name}><rect x="118" y={16 + row * 58} width="166" height="50" rx="6" fill={colour} fillOpacity=".15" stroke={colour} strokeWidth="1.8" /><Label x={128} y={37 + row * 58} anchor="start" size={13} weight={700} halo="none">{name}</Label><Label x={128} y={56 + row * 58} anchor="start" size={13} weight={500} halo="none">{result}</Label>{row ? row === 1 ? <Cross x={266} y={41 + row * 58} /> : <Label x={266} y={47 + row * 58} size={17} weight={700} halo="none">?</Label> : <Tick x={266} y={41} />}</g>)}
    <path d="M304 14V186" stroke={tone.fail} strokeWidth="7" strokeLinecap="round" /><Lines x={318} y={92} anchor="start" lines={['gate stays', 'closed']} /><Label x={200} y={212} size={13} weight={500}>one needs a repair, one needs a run</Label>
  </>;
}

function SameArtifact() {
  return <>
    <Heading y={20}>Build once</Heading><Cell x={8} y={32} w={100} h={42} tone={tone.product} strong>digest 7f3a</Cell><Arrow x1={110} y1={53} x2={142} y2={53} /><Cell x={146} y={32} w={100} h={42} tone={tone.pass}>tested</Cell><Arrow x1={248} y1={53} x2={280} y2={53} /><Cell x={284} y={32} w={108} h={42} tone={tone.product} strong>digest 7f3a</Cell><Label x={338} y={94} size={13} tone={tone.pass}>what was tested</Label>
    <path d="M8 108H392" stroke={c.line} /><Heading y={132}>Build again for release</Heading><Cell x={8} y={144} w={100} h={42} tone={tone.product} strong>digest 7f3a</Cell><Arrow x1={110} y1={165} x2={142} y2={165} /><Cell x={146} y={144} w={100} h={42} tone={tone.pass}>tested</Cell><Cross x={266} y={165} /><Cell x={284} y={144} w={108} h={42} tone={tone.fail} strong>digest c04e</Cell><Label x={338} y={206} size={13} tone={tone.fail}>never tested</Label>
  </>;
}

function Exposure() {
  const side = (x, title, defects, hours) => <g><Heading x={x} y={20}>{title}</Heading><rect x={x} y="32" width={hours * 0.17} height="54" rx="4" fill={tone.spec} fillOpacity=".12" stroke={tone.spec} strokeWidth="1.6" />{Array.from({ length: defects }, (_, index) => <Cross key={index} x={x + 17 + index * 27} y={59} size={6} />)}<Label x={x} y={106} anchor="start" size={13} weight={500}>{hours} hours of use</Label><Label x={x} y={126} anchor="start" size={13}>{defects} faults reported</Label></g>;
  return <>{side(8, 'Spring', 6, 1000)}{side(208, 'Summer', 3, 500)}<Label x={200} y={156} size={13} weight={700}>both: 6 faults in 1000 hours of use</Label></>;
}

function KnownDefects() {
  const square = (x, y, colour, dash) => <rect key={x + '-' + y} x={x} y={y} width="17" height="17" rx="2" fill={colour} fillOpacity={dash ? 0 : 0.35} stroke={colour} strokeWidth="1.6" strokeDasharray={dash} />;
  return <>
    <Lines x={8} y={18} anchor="start" lines={['found before', 'release: 24']} />{Array.from({ length: 24 }, (_, index) => square(8 + index % 8 * 21, 44 + Math.floor(index / 8) * 21, tone.pass))}
    <Lines x={200} y={18} anchor="start" lines={['found in 4', 'weeks after: 6']} />{Array.from({ length: 6 }, (_, index) => square(200 + index % 4 * 21, 44 + Math.floor(index / 4) * 21, tone.fail))}
    <Lines x={312} y={18} anchor="start" lines={['not found', 'yet: ?']} />{Array.from({ length: 9 }, (_, index) => square(312 + index % 3 * 21, 44 + Math.floor(index / 3) * 21, tone.rest, '3 3'))}
    <Wire d="M8 116V124H282V116" /><Label x={145} y={145} size={13}>24 of these 30 = 80%</Label>
  </>;
}

function PairMeasures() {
  const row = (y, name, before, after, unit, better) => <g><Label x={8} y={y} anchor="start" size={13} weight={700}>{name}</Label>{[['before', before], ['after', after]].map(([when, value], index) => <g key={when}><Label x={62} y={y + 24 + index * 26} anchor="end" size={13} weight={500}>{when}</Label><rect x="70" y={y + 10 + index * 26} width={value * 7} height="20" rx="3" fill={index ? better ? tone.pass : tone.fail : tone.rest} fillOpacity=".3" stroke={index ? better ? tone.pass : tone.fail : tone.rest} strokeWidth="1.6" /><Label x={78 + value * 7} y={y + 25 + index * 26} anchor="start" size={13}>{value} {unit}</Label></g>)}</g>;
  return <>{row(18, 'Faults that escape, in ten releases', 12, 4, '', true)}{row(106, 'Time until a change gets its answer', 9, 31, 'min', false)}<Label x={8} y={192} anchor="start" size={13} weight={500}>One number improved, one got worse. Show both.</Label></>;
}

function TrialResult() {
  const months = [2, 3, 2, 3, 1, 0, 1, 0]; const x = month => 40 + month * 43;
  return <>
    <Label x={8} y={18} anchor="start" size={13} weight={600}>double records reported in a month</Label><path d="M34 130H388" stroke={c.axis} strokeWidth="1.6" />
    {months.map((count, month) => <g key={month}>{Array.from({ length: count }, (_, index) => <rect key={index} x={x(month)} y={104 - index * 27} width="32" height="24" rx="3" fill={month < 4 ? tone.fail : tone.pass} fillOpacity=".3" stroke={month < 4 ? tone.fail : tone.pass} strokeWidth="1.6" />)}<Label x={x(month) + 16} y={149} size={13} mono weight={500}>{month + 1}</Label></g>)}
    <path d={`M${x(4) - 6} 34V136`} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="5 4" /><Lines x={x(4) + 2} y={42} anchor="start" lines={['replay test and', 'review question added']} tone={tone.limit} /><Label x={211} y={169} size={13} weight={500}>month</Label>
  </>;
}

function TwoUses() {
  const use = (x, title, art, needs) => <g><Heading x={x} y={20}>{title}</Heading>{art}<Lines x={x} y={120} anchor="start" weight={500} gap={19} lines={needs} /></g>;
  return <>
    {use(8, 'Staff exercise', <g>{[30, 66, 102].map(x => <Person key={x} x={x} y={62} />)}<Label x={124} y={64} anchor="start" size={13}>practice</Label></g>, ['a wrong forecast', 'costs an hour', 'slow changes are enough'])}
    {use(208, 'Public warning', <g><path d="M222 78V58l34 -16V90l-34 -14Z" fill={tone.fail} fillOpacity=".2" stroke={tone.fail} strokeWidth="2" /><path d="M268 52q10 14 0 28M280 44q16 22 0 44" fill="none" stroke={tone.fail} strokeWidth="2" /><Bubble x={302} y={48} w={90} tail={316}>“Leave now”</Bubble></g>, ['a wrong forecast', 'can cost lives', 'needs fast rises as well'])}
  </>;
}

function ThreeClaims() {
  const row = (y, name, who, question, art) => <g><Label x={8} y={y + 18} anchor="start" size={13} weight={700}>{name}</Label><Label x={8} y={y + 36} anchor="start" size={13} weight={500}>{who}</Label>{art}<Lines x={278} y={y + 18} anchor="start" weight={500} lines={question} /></g>;
  return <>
    {row(8, 'Verification', 'developers', ['Is the sum', 'worked out right?'], <g><Cell x={128} y={16} w={58} h={30} tone={tone.product}>model</Cell><Label x={197} y={36} size={15}>=</Label><Cell x={208} y={16} w={58} h={30} tone={tone.spec}>maths</Cell></g>)}<path d="M8 62H392" stroke={c.line} />
    {row(68, 'Validation', 'analysts', ['Does it match', 'the river?'], <g><Cell x={128} y={76} w={58} h={30} tone={tone.product}>model</Cell><Label x={197} y={96} size={15}>≈</Label><rect x="208" y="76" width="58" height="30" rx="4" fill={c.surface} stroke={tone.person} strokeWidth="1.6" /><path d="M212 94q8 -10 16 0t16 0t16 0" fill="none" stroke={tone.person} strokeWidth="2.4" /></g>)}<path d="M8 122H392" stroke={c.line} />
    {row(128, 'Accreditation', 'the authority', ['May we use it', 'for this task?'], <g><Note x={150} y={130} w={90} h={46} tone={tone.pass} title="exercise" /><Tick x={226} y={160} /></g>)}
  </>;
}

function Envelope() {
  return <FigurePlot x={52} y={34} w={336} h={150} xDomain={[0, 10]} yDomain={[-30, 30]} xTicks={[0, 3, 6, 10]} yTicks={[-20, 0, 20]} xLabel="how fast the water rises, mm per minute" yLabel="error, mm">
    {(px, py) => <><rect x={px(0)} y={py(20)} width={px(3) - px(0)} height={py(-20) - py(20)} fill={tone.pass} fillOpacity=".16" stroke={tone.pass} strokeWidth="1.6" /><path d={`M${px(0)} ${py(20)}H${px(10)}M${px(0)} ${py(-20)}H${px(10)}`} stroke={tone.limit} strokeWidth="1.8" strokeDasharray="5 4" /><path d={`M${px(0)} ${py(0)}H${px(10)}`} stroke={c.axis} />{holdout.map(([rate, error]) => <circle key={rate} cx={px(rate)} cy={py(error)} r="5" fill={tone.product} />)}
      <Label x={px(1.5)} y={py(20) - 8} size={13} tone={tone.pass}>exercise only</Label><Label x={px(6.5)} y={py(0) - 12} size={13}>no measurements</Label><Label x={px(6.5)} y={py(0) + 22} size={13} tone={tone.fail}>no approval</Label></>}
  </FigurePlot>;
}

export default {
  'concurrency-and-distribution': [230, LostUpdate], 'lost-reply': [402, LostReply], 'never-and-in-time': [180, NeverAndInTime],
  'known-answer': [218, KnownAnswer], 'numerical-software': [234, AllowanceCurve], 'two-comparisons': [272, TwoComparisons], 'step-sizes': [232, StepSizes],
  'keep-first-run': [190, KeepFirstRun], 'flakes-and-root-cause': [258, LeftoverRecord], 'three-suspects': [230, ThreeSuspects], quarantine: [152, Quarantine],
  traceability: [250, TraceChain], 'result-label': [192, ResultLabel], 'change-reach': [192, ChangeReach],
  'stage-costs': [226, StageCosts], 'ci-quality-gates': [222, Gate], 'same-artifact': [216, SameArtifact],
  'quality-improvement': [166, Exposure], 'known-defects': [154, KnownDefects], 'pair-measures': [202, PairMeasures], 'trial-result': [178, TrialResult],
  'two-uses': [168, TwoUses], 'three-claims': [186, ThreeClaims], 'model-use-decision': [234, Envelope],
};
