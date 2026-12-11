import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Choice, Table, percent, rate } from './Parts.jsx';
import { baselineRepeats, pairedResults, pairedTasks, repeatedResults, repeatedTasks } from './experiments.js';

const views = [['pairs', 'Matched releases'], ['repeats', 'Repeated attempts']];
const slices = [['all', 'All pairs'], ['Routine', 'Routine'], ['Changed', 'Changed conditions'], ['tied', 'Tied outcomes'], ['empty', 'No paired cases']];
const interval = value => value ? value.map(percent).join(' to ') : 'Undefined';

function PairPanel({ slice, setSlice }) {
  const selectedByOutcome = slice === 'tied';
  const rows = pairedTasks.filter(([, kind, baseline, candidate]) =>
    slice === 'all' || slice === kind || (selectedByOutcome && baseline === candidate));
  const result = pairedResults(rows);
  return <>
    <Choice label="Paired task slice" options={slices} value={slice} onChange={setSlice} />
    <Metrics items={[
      ['Paired support', result.support + ' tasks'],
      ['Baseline pass rate', rate(result.support ? result.baseline / result.support : null, result.baseline, result.support)],
      ['Candidate pass rate', rate(result.support ? result.candidate / result.support : null, result.candidate, result.support)],
      ['Paired change', result.change === null ? 'Undefined' : (result.change * 100).toFixed(2) + ' percentage points'],
      ...(selectedByOutcome ? [] : [
        ['Baseline Wilson 95%', interval(result.baselineInterval)],
        ['Candidate Wilson 95%', interval(result.interval)],
      ]),
      ['Exact two-sided p', result.p === null ? 'Undefined' : String(result.p)],
    ]} />
    {result.support === 0 ? <p role="status">No paired cases in this slice. A rate or paired test needs task observations.</p>
      : <>
        <Table title="Paired outcomes" columns={['Baseline', 'Candidate pass', 'Candidate fail']}
          rows={[
            ['Pass', result.bothPass + ' both pass', result.regressed + ' regressions'],
            ['Fail', result.improved + ' improvements', result.bothFail + ' both fail'],
          ]} />
        <Table title="Matched task records" columns={['Task', 'Slice', 'Baseline', 'Candidate']}
          rows={rows.map(([id, kind, baseline, candidate]) => [id, kind, baseline ? 'Pass' : 'Fail', candidate ? 'Pass' : 'Fail'])} />
        {selectedByOutcome && <p>These four pairs were selected because both versions had the same observed outcome. Their displayed rates describe those four rows. The selection illustrates the p-value convention.</p>}
        {!result.improved && !result.regressed && <p role="status">No discordant pairs. The displayed p-value of 1 carries no directional information.</p>}
      </>}
    {!selectedByOutcome && <p className="evaluation-interpretation">These authored rows illustrate calculations for independently sampled tasks. Each Wilson interval is for one version’s rate. The exact paired test uses the directions of discordant pairs under its stated null. Changed conditions include format, missing records, older revisions and draft routing.</p>}
  </>;
}

function RepeatPanel({ attempts, setAttempts }) {
  const baseline = repeatedResults(baselineRepeats, attempts);
  const candidate = repeatedResults(repeatedTasks, attempts);
  return <>
    <Slider name="Attempts per task" value={attempts} min={1} max={3} onChange={setAttempts} />
    <Metrics items={[
      ['Baseline attempt success', rate(baseline.attemptRate, baseline.successes, baseline.total)],
      ['Candidate attempt success', rate(candidate.attemptRate, candidate.successes, candidate.total)],
      ['Baseline all-run success', rate(baseline.stableRate, baseline.stable, baseline.tasks)],
      ['Candidate all-run success', rate(candidate.stableRate, candidate.stable, candidate.tasks)],
    ]} />
    <Table title="Repeated task records" columns={['Task', 'Baseline attempts', 'Candidate attempts']}
      rows={candidate.rows.map((row, index) => [
        row.id,
        baseline.rows[index].attempts.map(pass => pass ? 'Pass' : 'Fail').join(' · '),
        row.attempts.map(pass => pass ? 'Pass' : 'Fail').join(' · '),
      ])} />
    <p className="evaluation-interpretation">These fixed arrays compare attempt indices in their saved order. The repeated outcomes stay grouped by task, and each version receives the same attempt budget.</p>
  </>;
}

export default function ExperimentLab({ initialMode = 'pairs', pairedComparison = true }) {
  const [view, setView] = useState(!pairedComparison || initialMode === 'repeats' ? 'repeats' : 'pairs');
  const [slice, setSlice] = useState('all');
  const [attempts, setAttempts] = useState(3);
  return <div className="evaluation-lab">
    {pairedComparison && <Choice label="Experiment view" options={views} value={view} onChange={setView} />}
    {view === 'pairs' ? <PairPanel slice={slice} setSlice={setSlice} /> : <RepeatPanel attempts={attempts} setAttempts={setAttempts} />}
  </div>;
}
