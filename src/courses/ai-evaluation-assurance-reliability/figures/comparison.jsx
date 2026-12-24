import React from 'react';
import { Arrow, c, Cross } from '../../../components/lab/SystemFigure.jsx';
import { Chart, Interval, Line, Lines, Note, Outcome, Page, PairLines, range, Speech, tone, TossBars } from '../drawing.jsx';
import { baselineRepeats, cleanChance, headCounts, highestRate, pairedResults, pairedTasks, repeatedResults, repeatedSamples, repeatedTasks, runsNeeded, wilson95 } from '../labs/experiments.js';

const mark = value => value ? 'pass' : 'fail';
const card = (x, y, w, h, text, colour = c.muted) => <g>
  <rect x={x} y={y} width={w} height={h} rx="5" fill={colour} fillOpacity=".12" stroke={colour} strokeWidth="1.6" />
  {text && <Note x={x + w / 2} y={y + h / 2 + 5} halo="none">{text}</Note>}
</g>;

const tenResults = [1, 1, 0, 1, 1, 0, 1, 1, 0, 1];
function RunsOrTasks() {
  return <>
    <Note x={88} y={16} weight={700}>one task, ten runs</Note>{card(58, 28, 60, 34, 'task 1')}
    {tenResults.map((pass, index) => {
      const x = 16 + (index % 5) * 36, y = 108 + Math.floor(index / 5) * 34;
      return <g key={index}>{index < 5 && <path d={`M88 62L${x} 94`} stroke={c.axis} strokeWidth="1.5" />}<Outcome x={x} y={y} kind={mark(pass)} /></g>;
    })}
    <path d="M200 8V196" stroke={c.grid} strokeWidth="1.6" />
    <Note x={306} y={16} weight={700}>ten tasks, one run each</Note>
    {tenResults.map((pass, index) => {
      const x = 218 + (index % 5) * 36, y = 28 + Math.floor(index / 5) * 66;
      return <g key={index}>{card(x, y, 30, 24, String(index + 1))}<Outcome x={x + 15} y={y + 42} kind={mark(pass)} /></g>;
    })}
    <Note x={88} y={186} tone={c.muted}>how steady is it?</Note><Note x={306} y={186} tone={c.muted}>how broad is it?</Note>
  </>;
}

function PairSlopes() {
  const { bothPass, improved, regressed, bothFail, baseline, candidate, support } = pairedResults(pairedTasks);
  return <>
    <Note x={104} y={16} weight={700}>old version A.1</Note><Note x={266} y={16} weight={700}>new version B.1</Note>
    <PairLines x1={104} x2={266} y={26} gap={13} tasks={pairedTasks} />
    <Lines x={8} y={70} anchor="start" lines={['passes', `${baseline} of ${support}`]} /><Lines x={8} y={184} anchor="start" lines={['fails', `${support - baseline} of ${support}`]} />
    <Lines x={290} y={70} anchor="start" lines={['passes', `${candidate} of ${support}`]} /><Lines x={290} y={184} anchor="start" lines={['fails', `${support - candidate} of ${support}`]} />
    <Note x={8} y={264} anchor="start" tone={tone.truth}>{improved} improve</Note><Note x={112} y={264} anchor="start" tone={tone.fail}>{regressed} get worse</Note><Note x={222} y={264} anchor="start" tone={c.muted}>{bothPass + bothFail} stay the same</Note>
  </>;
}

const samples = repeatedSamples();
function ChanceVariation() {
  return <Chart x={14} y={26} w={372} h={124} xDomain={[2.5, 12.5]} yDomain={[0, 8]} xTicks={range(10).map(index => index + 3)} xTitle="tasks passed in a sample of 12">
    {(px, py, box) => <>
      <path d={`M${px(9)} ${box.top - 4}V${box.bottom}`} stroke={tone.truth} strokeWidth="1.8" strokeDasharray="5 4" /><Note x={px(9)} y={14} tone={tone.truth}>true rate: 9 of 12</Note>
      {samples.map((passes, index) => <circle key={index} cx={px(passes)} cy={box.bottom - 9 - samples.slice(0, index).filter(other => other === passes).length * 15.5} r="6.4" fill={tone.answer} fillOpacity=".55" stroke={tone.answer} strokeWidth="1.4" />)}
      <Note x={px(Math.min(...samples)) + 12} y={box.bottom - 24} anchor="end" tone={c.muted}>unlucky</Note>
    </>}
  </Chart>;
}

function SameInputThreeRuns() {
  const attempts = repeatedTasks[1].attempts;
  return <>
    {card(4, 78, 108, 40, 'one question', tone.answer)}
    <rect x={138} y={14} width={118} height={168} rx="10" fill={c.muted} fillOpacity=".07" stroke={c.axis} strokeWidth="1.5" strokeDasharray="5 3" />
    <Lines x={197} y={34} lines={['pinned: pages,', 'rubric, settings']} tone={c.muted} />
    {attempts.map((pass, index) => {
      const y = 78 + index * 38;
      return <g key={index}><Arrow x1={113} y1={98} x2={137} y2={y} color={tone.answer} />{card(152, y - 14, 90, 28, `run ${index + 1}`)}<Arrow x1={258} y1={y} x2={294} y2={y} color={pass ? tone.truth : tone.fail} /><Outcome x={310} y={y} kind={mark(pass)} /><Note x={328} y={y + 5} anchor="start">{pass ? 'passes' : 'fails'}</Note></g>;
    })}
  </>;
}

function RunGrid({ x, y, tasks, size = 30 }) {
  const result = repeatedResults(tasks, 3);
  return result.rows.map((row, index) => {
    const full = row.passes === row.attempts.length;
    return <g key={row.id}>
      {full && <rect x={x - 14} y={y - 13 + index * size} width={28 + 2 * size} height={26} rx="13" fill={tone.truth} fillOpacity=".12" stroke={tone.truth} strokeWidth="2" />}
      {row.attempts.map((pass, run) => <Outcome key={run} x={x + run * size} y={y + index * size} kind={mark(pass)} r={9} />)}
    </g>;
  });
}
const shortTasks = ['limit', 'probe', 'new format', 'lost annex'];
function TwoShapesOfHalf() {
  const [old, next] = [baselineRepeats, repeatedTasks].map(tasks => repeatedResults(tasks, 3));
  const once = result => result.rows.filter(row => row.passes > 0).length;
  const row = (y, title, pick) => <g><Note x={8} y={y} anchor="start">{title}</Note><Note x={164} y={y} weight={700}>{pick(old)}</Note><Note x={316} y={y} weight={700}>{pick(next)}</Note></g>;
  return <>
    <Note x={164} y={16} weight={700}>baseline</Note><Note x={316} y={16} weight={700}>candidate</Note>
    {shortTasks.map((task, index) => <Note key={task} x={8} y={47 + index * 30} anchor="start">{task}</Note>)}
    <RunGrid x={134} y={42} tasks={baselineRepeats} /><RunGrid x={286} y={42} tasks={repeatedTasks} />
    <path d="M8 158H392" stroke={c.grid} strokeWidth="1.5" />
    {row(180, 'runs passed', result => `${result.successes} of ${result.total}`)}{row(204, 'every run', result => `${result.stable} of ${result.tasks}`)}{row(228, 'at least one', result => `${once(result)} of ${result.tasks}`)}
  </>;
}

const picked = [1, 0, 1, 3];
function ResampleRows() {
  const py = index => 52 + index * 34;
  return <>
    <Note x={104} y={18} weight={700}>four tasks</Note><Note x={320} y={18} weight={700}>one new sample</Note>
    {repeatedTasks.map((task, index) => <g key={task.id}>
      <rect x={87} y={py(index) - 14} width={82} height={28} rx="14" fill={c.muted} fillOpacity=".08" stroke={c.axis} strokeWidth="1.4" />
      <Note x={4} y={py(index) + 5} anchor="start">{shortTasks[index]}</Note>{task.attempts.map((pass, run) => <Outcome key={run} x={101 + run * 27} y={py(index)} kind={mark(pass)} r={8.5} />)}
    </g>)}
    {picked.map((source, index) => <g key={index}>
      <Arrow x1={172} y1={py(source)} x2={272} y2={py(index)} color={c.axis} />
      <rect x={276} y={py(index) - 14} width={86} height={28} rx="14" fill={tone.answer} fillOpacity=".08" stroke={tone.answer} strokeWidth="1.6" />
      {repeatedTasks[source].attempts.map((pass, run) => <Outcome key={run} x={292 + run * 27} y={py(index)} kind={mark(pass)} r={8.5} />)}
    </g>)}
    <Note x={320} y={194} tone={c.muted}>new rate: {picked.reduce((sum, source) => sum + repeatedTasks[source].attempts.reduce((a, b) => a + b, 0), 0)} of 12</Note><Note x={104} y={194} tone={c.muted}>measured: 6 of 12</Note>
  </>;
}

function IntervalCoverage() {
  const rows = samples.map(passes => ({ passes, interval: wilson95(passes, 12) }));
  const misses = rows.filter(({ interval: [low, high] }) => low > 0.75 || high < 0.75).length;
  return <Chart x={14} y={28} w={356} h={214} xDomain={[0, 1]} yDomain={[0, 1]} xTicks={[0, 0.25, 0.5, 0.75, 1].map(value => [value, value * 100 + '%'])} xTitle={`pass rate. ${rows.length - misses} of ${rows.length} ranges contain the true rate`}>
    {(px, py, box) => <>
      <path d={`M${px(0.75)} ${box.top - 6}V${box.bottom}`} stroke={tone.truth} strokeWidth="2" strokeDasharray="5 4" /><Note x={px(0.75)} y={14} tone={tone.truth}>true rate</Note>
      {rows.map(({ passes, interval: [low, high] }, index) => {
        const y = box.top + 7 + index * 10.4;
        const missed = low > 0.75 || high < 0.75;
        return <g key={index}><path d={`M${px(low)} ${y}H${px(high)}`} stroke={missed ? tone.fail : tone.limit} strokeWidth={missed ? 3.4 : 2.2} /><circle cx={px(passes / 12)} cy={y} r="3.2" fill={tone.answer} />{missed && <Note x={px(low) - 6} y={y + 5} anchor="end" tone={tone.fail}>missed</Note>}</g>;
      })}
    </>}
  </Chart>;
}

function WilsonSteps() {
  const [low, high] = wilson95(9, 12);
  const centre = (low + high) / 2;
  const px = value => 20 + (value - 0.4) / 0.6 * 360;
  return <>
    <path d={`M20 156H380`} stroke={c.axis} strokeWidth="1.5" />{[0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1].map(value => <g key={value}><path d={`M${px(value)} 152v8`} stroke={c.axis} strokeWidth="1.4" /><Note x={px(value)} y={177} mono weight={500} tone={c.muted}>{value.toFixed(1)}</Note></g>)}
    <circle cx={px(0.75)} cy={42} r="6" fill={tone.answer} /><Note x={px(0.75) + 14} y={47} anchor="start" tone={tone.answer}>measured 0.75</Note>
    <Arrow x1={px(0.75)} y1={52} x2={px(centre)} y2={78} color={c.axis} />
    <circle cx={px(centre)} cy={86} r="5" fill={tone.limit} /><Note x={px(centre) + 14} y={91} anchor="start">centre {centre.toFixed(3)}</Note>
    <Interval from={px(low)} to={px(high)} at={px(centre)} mark={tone.limit} y={128} />
    <Note x={(px(low) + px(centre)) / 2} y={118}>−{(high - centre).toFixed(3)}</Note><Note x={(px(high) + px(centre)) / 2} y={118}>+{(high - centre).toFixed(3)}</Note>
    <Note x={px(low) - 8} y={133} anchor="end">{low.toFixed(3)}</Note><Note x={px(high) + 8} y={133} anchor="start">{high.toFixed(3)}</Note>
    <Note x={200} y={196} tone={c.muted}>pass rate</Note><path d={`M${px(0.5)} 20v132`} stroke={c.grid} strokeWidth="1.5" strokeDasharray="4 4" /><Note x={px(0.5)} y={14} tone={c.muted}>one half</Note>
  </>;
}

function IntervalShrinks() {
  return <Chart x={100} y={14} w={274} h={126} xDomain={[0.4, 1]} yDomain={[0, 1]} xTicks={[0.4, 0.6, 0.8, 1].map(value => [value, Math.round(value * 100) + '%'])} xTitle="pass rate with its Wilson 95% range">
    {(px, py, box) => <>
      {[[9, 12], [36, 48], [144, 192]].map(([passes, total], index) => {
        const [low, high] = wilson95(passes, total);
        const y = box.top + 26 + index * 40;
        return <g key={total}><Note x={92} y={y + 5} anchor="end" mono>{passes}/{total}</Note><Interval from={px(low)} to={px(high)} at={px(passes / total)} y={y} /><Note x={px((low + high) / 2)} y={y - 11}>{((high - low) * 100).toFixed(0)} points wide</Note></g>;
      })}
    </>}
  </Chart>;
}

function EightTosses() {
  const ways = headCounts(8);
  const { improved, p } = pairedResults(pairedTasks);
  return <>
    <TossBars x={8} y={28} w={384} h={140} ways={ways} split={improved} />
    <Note x={200} y={204} tone={c.muted}>heads in eight tosses</Note>
    <Note x={66} y={88} tone={c.ink}>1 + 8 + 28 = 37</Note><Note x={336} y={88} tone={c.ink}>28 + 8 + 1 = 37</Note>
    <Note x={394} y={64} anchor="end" tone={tone.answer}>seen: 6 against 2</Note>
    <Note x={200} y={230} weight={700}>p = 74/256 = {p.toFixed(2)}</Note>
  </>;
}

function SamePDifferentSize() {
  const row = (y, total, before, extra) => {
    const { p } = pairedResults(pairedTasks);
    const rate = value => 96 + value / total * 236;
    return <g>
      <Note x={8} y={y} anchor="start" weight={700}>{total.toLocaleString('en-GB')} tasks</Note><Note x={392} y={y} anchor="end">6 better, 2 worse, p = {p.toFixed(2)}</Note>
      {[['old', before], ['new', before + 4]].map(([name, passes], index) => <g key={name}><Note x={84} y={y + 27 + index * 26} anchor="end">{name}</Note>
        <rect x={96} y={y + 13 + index * 26} width={236} height={19} rx="3" fill={c.muted} fillOpacity=".08" stroke={c.axis} strokeWidth="1.2" />
        <rect x={96} y={y + 13 + index * 26} width={rate(passes) - 96} height={19} rx="3" fill={index ? tone.answer : c.muted} fillOpacity=".4" stroke={index ? tone.answer : c.muted} strokeWidth="1.4" />
        <Note x={340} y={y + 27 + index * 26} anchor="start" mono weight={500}>{(passes / total * 100).toFixed(1)}%</Note></g>)}
      <Note x={96} y={y + 84} anchor="start" tone={extra ? tone.answer : c.muted}>change: {(400 / total).toFixed(total > 100 ? 2 : 0)} percentage points</Note>
    </g>;
  };
  return <>{row(18, 12, 5, true)}<path d="M8 118H392" stroke={c.grid} strokeWidth="1.5" />{row(142, 1200, 500, false)}</>;
}

function PairedOrSeparate() {
  const group = (x, y, passes, colour) => range(20).map(index => <rect key={index} x={x + (index % 5) * 15} y={y + Math.floor(index / 5) * 15} width="12" height="12" rx="2.5" fill={index < passes ? colour : c.muted} fillOpacity={index < passes ? 0.55 : 0.1} stroke={index < passes ? colour : c.muted} strokeWidth="1.3" />);
  return <>
    <Note x={92} y={16} weight={700}>the same 12 tasks</Note><Note x={302} y={16} weight={700}>two sets of 20 tasks</Note>
    <PairLines x1={36} x2={148} y={24} gap={10} tasks={pairedTasks} /><Note x={36} y={216}>old</Note><Note x={148} y={216}>new</Note>
    <path d="M200 8V222" stroke={c.grid} strokeWidth="1.6" />
    {group(220, 74, 16, c.secondary)}{group(312, 74, 18, c.secondary)}
    <Note x={256} y={62}>old</Note><Note x={348} y={62}>new</Note><Note x={256} y={158} mono>16/20</Note><Note x={348} y={158} mono>18/20</Note>
    <Cross x={303} y={103} size={5} tone={c.muted} /><Note x={303} y={196} tone={c.muted}>no task in common</Note>
  </>;
}

function MixMovesAverage() {
  const panel = (x, title, shares) => {
    const total = shares[0] * 0.9 + shares[1] * 0.5;
    const width = 168, y = 40, h = 130;
    return <g>
      <Note x={x + width / 2} y={16} weight={700}>{title}</Note>
      <rect x={x} y={y} width={width} height={h} fill={c.muted} fillOpacity=".06" stroke={c.axis} strokeWidth="1.3" />
      {[[0, shares[0], 0.9, tone.answer], [shares[0], shares[1], 0.5, c.muted]].map(([from, share, rate, colour]) => <g key={rate}>
        <rect x={x + from * width} y={y + h * (1 - rate)} width={share * width} height={h * rate} fill={colour} fillOpacity=".25" stroke={colour} strokeWidth="1.8" strokeDasharray={colour === c.muted ? '5 3' : undefined} />
        {share > 0.2 && <Note x={x + (from + share / 2) * width} y={y + h - 12} halo="none">{rate * 100}%</Note>}
      </g>)}
      <path d={`M${x} ${y + h * (1 - total)}h${width}`} stroke={c.ink} strokeWidth="2" strokeDasharray="6 4" /><Note x={x + 6} y={y + h * (1 - total) + 18} anchor="start" weight={700}>{Math.round(total * 100)}%</Note>
    </g>;
  };
  return <>
    {panel(8, 'half and half', [0.5, 0.5])}{panel(224, '90% unchanged', [0.9, 0.1])}
    <rect x={8} y={186} width={13} height={13} fill={tone.answer} fillOpacity=".25" stroke={tone.answer} strokeWidth="1.5" /><Note x={28} y={198} anchor="start">unchanged: 18/20</Note>
    <rect x={212} y={186} width={13} height={13} fill={c.muted} fillOpacity=".25" stroke={c.muted} strokeWidth="1.5" strokeDasharray="4 3" /><Note x={232} y={198} anchor="start">new layout: 10/20</Note>
  </>;
}

function SameOrChangedMeaning() {
  const page = (x, y, title, value, table, colour) => <g><Page x={x} y={y} w={96} h={70} title={title} tone={colour} />
    {table ? <><path d={`M${x + 10} ${y + 32}h76v26h-76zM${x + 48} ${y + 32}v26`} fill="none" stroke={c.axis} strokeWidth="1.4" /><Note x={x + 29} y={y + 50} halo="none">limit</Note><Note x={x + 67} y={y + 50} halo="none" mono>{value}</Note></> : <Note x={x + 10} y={y + 50} anchor="start" halo="none">limit {value} °C</Note>}</g>;
  return <>
    <Note x={8} y={16} anchor="start" weight={700}>new layout, same fact</Note>
    {page(8, 28, 'R-17 rev 3', '40')}<Arrow x1={110} y1={63} x2={146} y2={63} color={c.axis} />{page(150, 28, 'R-17 rev 3', '40', true)}
    <Arrow x1={250} y1={63} x2={282} y2={63} color={tone.answer} /><Speech x={286} y={48} w={104} lines={['“40 °C”']} /><Note x={338} y={98} tone={tone.truth}>must not move</Note>
    <path d="M8 114H392" stroke={c.grid} strokeWidth="1.5" />
    <Note x={8} y={136} anchor="start" weight={700}>new revision, new fact</Note>
    {page(8, 148, 'R-17 rev 3', '40', false, c.muted)}<Arrow x1={110} y1={183} x2={146} y2={183} color={c.axis} />{page(150, 148, 'R-17 rev 4', '38', false)}
    <Arrow x1={250} y1={183} x2={282} y2={183} color={tone.answer} /><Speech x={286} y={168} w={104} lines={['“38 °C”']} /><Note x={338} y={218} tone={tone.truth}>must move</Note>
  </>;
}

const history = [['saved case', [0, 1, 1, 0]], ['fresh case 1', [0, 1, 1, 1]], ['fresh case 2', [1, 1, 1, 1]], ['fresh case 3', [0, 0, 1, 1]]];
function RegressionAndFresh() {
  const px = index => 150 + index * 70;
  return <>
    {['v1', 'v2: fix', 'v3', 'v4'].map((name, index) => <Note key={name} x={px(index)} y={18} weight={700}>{name}</Note>)}
    <rect x={4} y={30} width={390} height={38} rx="8" fill={tone.limit} fillOpacity=".14" stroke={tone.limit} strokeWidth="1.6" />
    {history.map(([name, results], row) => <g key={name}>
      <Note x={14} y={54 + row * 36} anchor="start" weight={row ? 600 : 700}>{name}</Note>
      <path d={`M${px(0)} ${49 + row * 36}H${px(3)}`} stroke={c.axis} strokeWidth="1.5" />{results.map((pass, index) => <Outcome key={index} x={px(index)} y={49 + row * 36} kind={mark(pass)} />)}
    </g>)}
    <Arrow x1={384} y1={188} x2={384} y2={70} color={tone.fail} dashed="4 4" /><Note x={392} y={204} anchor="end" tone={tone.fail}>the old failure is back</Note>
  </>;
}

function CleanRecord() {
  const rate = 1 / 50;
  const needed = runsNeeded(rate);
  return <Chart x={50} y={32} w={334} h={150} xDomain={[0, 200]} yDomain={[0, 1]} xTicks={[0, 50, 100, 150, 200]} yTicks={[[0, '0%'], [0.5, '50%'], [1, '100%']]} xTitle="independent test runs" yTitle="chance of no failure at all">
    {(px, py) => <>
      <Line px={px} py={py} tone={tone.answer} points={range(101).map(index => [index * 2, cleanChance(rate, index * 2)])} />
      <path d={`M${px(0)} ${py(0.05)}H${px(200)}`} stroke={tone.limit} strokeWidth="1.8" strokeDasharray="5 4" />
      <circle cx={px(20)} cy={py(cleanChance(rate, 20))} r="6" fill={tone.answer} /><Note x={px(20) + 13} y={py(cleanChance(rate, 20)) + 1} anchor="start">20 runs: {Math.round(cleanChance(rate, 20) * 100)}%</Note>
      <circle cx={px(needed)} cy={py(cleanChance(rate, needed))} r="6" fill={tone.limit} /><Note x={px(needed)} y={py(0.05) - 15}>{needed} runs: 5%</Note>
    </>}
  </Chart>;
}

function CleanRunLimit() {
  const px = rate => 14 + rate / 0.3 * 372;
  return <>
    {[20, 149].map((runs, index) => {
      const limit = highestRate(runs);
      const y = 28 + index * 78;
      return <g key={runs}>
        <Note x={14} y={y - 10} anchor="start" weight={700}>{runs} clean runs</Note><Note x={386} y={y - 10} anchor="end">limit: about {Math.round(limit * 100)}%</Note>
        <rect x={px(0)} y={y} width={px(0.3) - px(0)} height="34" rx="3" fill="none" stroke={c.axis} strokeWidth="1.4" />
        <rect x={px(limit)} y={y} width={px(0.3) - px(limit)} height="34" fill={tone.fail} fillOpacity=".2" stroke={tone.fail} strokeWidth="1.5" />
        <path d={`M${px(limit)} ${y - 5}v44`} stroke={tone.limit} strokeWidth="3" />
        <Note x={(px(limit) + px(0.3)) / 2} y={y + 22} halo="none">ruled out</Note>
        {index === 0 && <Note x={px(limit / 2)} y={y + 22} halo="none">still possible</Note>}
      </g>;
    })}
    {[0, 0.1, 0.2, 0.3].map(rate => <Note key={rate} x={px(rate)} y={162} anchor={rate === 0 ? 'start' : rate === 0.3 ? 'end' : 'middle'} mono weight={500} tone={c.muted}>{Math.round(rate * 100)}%</Note>)}
    <Note x={200} y={182} tone={c.muted}>true failure rate</Note>
  </>;
}

export default {
  'runs-or-tasks': [200, RunsOrTasks],
  'prepare-comparisons': [274, PairSlopes],
  'chance-variation': [196, ChanceVariation],
  'same-input-three-runs': [192, SameInputThreeRuns, 14],
  'repeat-under-controlled-conditions': [238, TwoShapesOfHalf],
  'resample-rows': [204, ResampleRows, 14],
  'interval-coverage': [286, IntervalCoverage],
  'wilson-steps': [204, WilsonSteps],
  'interval-shrinks': [184, IntervalShrinks],
  'estimate-and-compare': [240, EightTosses],
  'same-p-different-size': [236, SamePDifferentSize],
  'paired-or-separate': [226, PairedOrSeparate],
  'test-shift-and-controls': [208, MixMovesAverage],
  'same-or-changed-meaning': [230, SameOrChangedMeaning],
  'regression-and-fresh': [214, RegressionAndFresh],
  'clean-record': [224, CleanRecord],
  'clean-run-limit': [192, CleanRunLimit],
};
