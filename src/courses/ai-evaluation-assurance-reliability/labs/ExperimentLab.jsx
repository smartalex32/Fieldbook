import React, { useState } from 'react';
import { ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing } from '../../../components/lab/SystemFigure.jsx';
import { Ledger, Select } from '../../../components/lab/SystemPlot.jsx';
import { Interval, Note, Outcome, pairHeight, PairLines, tone, TossBars } from '../drawing.jsx';
import { Bench, percent, rate, Result } from './bench.jsx';
import { baselineRepeats, headCounts, pairedResults, pairedTasks, repeatedResults, repeatedTasks } from './experiments.js';

const views = [['pairs', 'Matched releases'], ['repeats', 'Repeated attempts']];
const slices = [['all', 'All pairs'], ['Routine', 'Routine'], ['Changed', 'Changed conditions'], ['tied', 'Tied outcomes'], ['empty', 'No paired cases']];
const interval = value => value ? value.map(percent).join(' to ') : 'Undefined';
const verdict = pass => pass ? 'Pass' : 'Fail';

/** Task lines, then the measured rate of each version with its range. */
function Pairs({ rows, result, ranges }) {
  const gap = 13;
  const base = 34 + pairHeight(rows, gap);
  return <Drawing height={base + (ranges ? 104 : 14)} maxWidth={620} label={`${result.improved} improvements, ${result.regressed} regressions and ${result.bothPass + result.bothFail} ties among ${result.support} paired tasks.`}>
    {width => {
      const x1 = width * 0.28, x2 = width * 0.72;
      const px = value => 14 + value * (width - 28);
      return <>
        <Note x={x1} y={17} weight={700}>baseline</Note><Note x={x2} y={17} weight={700}>candidate</Note>
        <PairLines x1={x1} x2={x2} y={26} gap={gap} tasks={rows} />
        <Note x={8} y={44} anchor="start">pass</Note><Note x={8} y={base - 14} anchor="start">fail</Note><Note x={width - 8} y={44} anchor="end">pass</Note><Note x={width - 8} y={base - 14} anchor="end">fail</Note>
        {ranges && <>
          {[[result.baselineInterval, result.baseline, c.muted, 'baseline'], [result.interval, result.candidate, tone.answer, 'candidate']].map(([[low, high], passes, colour, name], index) => <g key={name}>
            <Interval from={px(low)} to={px(high)} at={px(passes / result.support)} y={base + 24 + index * 34} mark={colour} /><Note x={px((low + high) / 2)} y={base + 14 + index * 34}>{name} range</Note>
          </g>)}
          {[[0, 'start'], [0.5, 'middle'], [1, 'end']].map(([value, anchor]) => <Note key={value} x={px(value)} y={base + 86} anchor={anchor} mono weight={500} tone={c.muted}>{value * 100}%</Note>)}
        </>}
      </>;
    }}
  </Drawing>;
}

function Tosses({ result }) {
  const total = result.improved + result.regressed;
  const ways = headCounts(total);
  return <Drawing height={198} maxWidth={620} label={`A fair coin tossed ${total} times gives a split at least as lopsided as ${result.improved} to ${result.regressed} with probability ${result.p}.`}>
    {width => <><TossBars x={6} y={30} w={width - 12} h={118} ways={ways} split={result.improved} /><Note x={width / 2} y={188} tone={c.muted}>improvements among {total} changed tasks</Note></>}
  </Drawing>;
}

function pairSentence(slice, result) {
  const { support, improved, regressed, p } = result;
  if (support === 0) return 'No paired cases in this slice. A rate or paired test needs task observations.';
  if (improved + regressed === 0) return 'These four pairs were selected because both versions had the same result. No discordant pairs remain, so the p-value of 1 says nothing about direction.';
  return `The candidate gains ${improved} and loses ${regressed} of ${support} tasks. If each changed task were a fair coin toss, a split at least this lopsided would turn up ${Math.round(p * 100)}% of the time.`;
}

function PairPanel({ slice, setSlice }) {
  const tied = slice === 'tied';
  const rows = pairedTasks.filter(([, kind, baseline, candidate]) => slice === 'all' || slice === kind || (tied && baseline === candidate));
  const result = pairedResults(rows);
  const changed = result.improved + result.regressed;
  return <>
    <ControlGroup title="Choose the pairs"><Select name="Paired task slice" options={slices} value={slice} onChange={setSlice} /></ControlGroup>
    {result.support > 0 && <PlotStage formula="one line per task" status={`${result.improved} better, ${result.regressed} worse`} tone="primary"><Pairs rows={rows} result={result} ranges={!tied} /></PlotStage>}
    {changed > 0 && <PlotStage formula={`${changed} fair tosses, ${2 ** changed} equally likely results`} status={`${Math.round(result.p * 2 ** changed)}/${2 ** changed} at least as lopsided`} tone="signal"><Tosses result={result} /></PlotStage>}
    {result.support > 0 && <Legend items={[['Improvement', tone.truth], ['Regression', tone.fail, 'dashed'], ['Tie', c.muted], ...(tied ? [] : [['Wilson 95% range', tone.limit]])]} />}
    <Result items={[
      ['Paired support', result.support + ' tasks'],
      ['Baseline pass rate', rate(result.support ? result.baseline / result.support : null, result.baseline, result.support)],
      ['Candidate pass rate', rate(result.support ? result.candidate / result.support : null, result.candidate, result.support)],
      ['Paired change', result.change === null ? 'Undefined' : (result.change * 100).toFixed(2) + ' percentage points'],
      ...(tied ? [] : [['Baseline Wilson 95%', interval(result.baselineInterval)], ['Candidate Wilson 95%', interval(result.interval)]]),
      ['Exact two-sided p', result.p === null ? 'Undefined' : String(result.p)],
    ]}>{pairSentence(slice, result)}</Result>
    {result.support > 0 && <Ledger label="Matched task records" columns={['Task', 'Slice', 'Baseline', 'Candidate']} rows={rows.map(([id, kind, baseline, candidate]) => [id, kind, verdict(baseline), verdict(candidate)])} />}
  </>;
}

function RunSheet({ baseline, candidate }) {
  return <Drawing height={(width) => width < 460 ? 238 : 172} maxWidth={620} label={`Baseline passes ${baseline.stable} of 4 tasks on every run. Candidate passes ${candidate.stable} of 4.`}>
    {width => {
      const compact = width < 460;
      const left = compact ? 0 : 172;
      const half = (width - left) / 2;
      const pitch = compact ? 52 : 34;
      return <>
        {[['baseline', baseline], ['candidate', candidate]].map(([name, result], side) => <Note key={name} x={left + half * (side + 0.5)} y={18} weight={700}>{name}</Note>)}
        {candidate.rows.map((row, index) => {
          const y = (compact ? 62 : 48) + index * pitch;
          return <g key={row.id}>
            <Note x={compact ? width / 2 : 6} y={compact ? y - 19 : y + 5} anchor={compact ? 'middle' : 'start'} tone={compact ? c.muted : c.ink}>{row.id}</Note>
            {[baseline.rows[index], row].map((version, side) => {
              const middle = left + half * (side + 0.5);
              const steady = version.passes === version.attempts.length;
              return <g key={side}>
                {steady && <rect x={middle - 46} y={y - 13} width="92" height="26" rx="13" fill={tone.truth} fillOpacity=".12" stroke={tone.truth} strokeWidth="2" />}
                {[0, 1, 2].map(run => run < version.attempts.length
                  ? <Outcome key={run} x={middle + (run - 1) * 28} y={y} kind={version.attempts[run] ? 'pass' : 'fail'} r={9} />
                  : <circle key={run} cx={middle + (run - 1) * 28} cy={y} r="8.5" fill="none" stroke={c.axis} strokeWidth="1.3" strokeDasharray="3 3" />)}
              </g>;
            })}
          </g>;
        })}
      </>;
    }}
  </Drawing>;
}

function RepeatPanel({ attempts, setAttempts }) {
  const baseline = repeatedResults(baselineRepeats, attempts);
  const candidate = repeatedResults(repeatedTasks, attempts);
  const same = baseline.successes === candidate.successes;
  return <>
    <PlotStage formula={`4 tasks × ${attempts} ${attempts === 1 ? 'run' : 'runs'}`} status={`steady tasks: ${baseline.stable} and ${candidate.stable}`} tone="success"><RunSheet baseline={baseline} candidate={candidate} /></PlotStage>
    <Legend items={[['Passed every run shown (frame)', tone.truth], ['Run not counted', c.muted, 'dashed']]} />
    <ControlGroup title="Set the number of runs"><Slider name="Attempts per task" value={attempts} min={1} max={3} onChange={setAttempts} /></ControlGroup>
    <Result items={[
      ['Baseline attempt success', rate(baseline.attemptRate, baseline.successes, baseline.total)],
      ['Candidate attempt success', rate(candidate.attemptRate, candidate.successes, candidate.total)],
      ['Baseline all-run success', rate(baseline.stableRate, baseline.stable, baseline.tasks)],
      ['Candidate all-run success', rate(candidate.stableRate, candidate.stable, candidate.tasks)],
    ]}>{attempts === 1 ? 'With one run per task the two versions look the same. Nothing here can show that the candidate is unsteady.'
      : `${same ? `Both versions pass ${baseline.successes} of ${baseline.total} runs` : `The baseline passes ${baseline.successes} runs and the candidate ${candidate.successes}`}. The baseline is steady on ${baseline.stable} tasks and the candidate on ${candidate.stable}.`}</Result>
    <Ledger label="Repeated task records" columns={['Task', 'Baseline attempts', 'Candidate attempts']}
      rows={candidate.rows.map((row, index) => [row.id, baseline.rows[index].attempts.map(verdict).join(' · '), row.attempts.map(verdict).join(' · ')])} />
  </>;
}

export default function ExperimentLab({ initialMode = 'pairs', pairedComparison = true }) {
  const [view, setView] = useState(!pairedComparison || initialMode === 'repeats' ? 'repeats' : 'pairs');
  const [slice, setSlice] = useState('all');
  const [attempts, setAttempts] = useState(3);
  return <Bench>
    {pairedComparison && <Segmented label="Experiment view" options={views} value={view} onChange={setView} />}
    {view === 'pairs' ? <PairPanel slice={slice} setSlice={setSlice} /> : <RepeatPanel attempts={attempts} setAttempts={setAttempts} />}
  </Bench>;
}
