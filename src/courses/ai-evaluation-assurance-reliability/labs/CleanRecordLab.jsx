import React, { useState } from 'react';
import { ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing } from '../../../components/lab/SystemFigure.jsx';
import { Line, Note, range, tone } from '../drawing.jsx';
import { Bench, Result } from './bench.jsx';
import { cleanChance, firstFailures, runsNeeded } from './experiments.js';

const most = 300;
const rates = [10, 20, 50, 100].map(oneIn => [oneIn, '1 in ' + oneIn]);

const share = value => value < 0.001 ? 'below 0.1%' : (value * 100).toFixed(value < 0.1 ? 1 : 0) + '%';

/** The curve and the strips share one axis of test runs. A strip ends where its team sees the first failure. */
function Teams({ oneIn, runs, first, needed }) {
  return <Drawing height={356} maxWidth={680} label={`After ${runs} runs ${first.filter(run => run > runs).length} of 20 simulated teams have seen no failure. The calculated chance is ${share(cleanChance(1 / oneIn, runs))}.`}>
    {width => {
      const px = value => 40 + value / most * (width - 54);
      const py = value => 136 - value * 104;
      return <>
        <Note x={4} y={16} anchor="start">chance of a clean record</Note>
        {[[0, '0'], [0.5, '50'], [1, '100%']].map(([value, text]) => <g key={value}><path d={`M${px(0)} ${py(value)}H${px(most)}`} stroke={value ? c.grid : c.axis} strokeWidth="1.3" /><Note x={36} y={py(value) + 5} anchor="end" mono weight={500} tone={c.muted}>{text}</Note></g>)}
        <Line px={px} py={py} points={range(101).map(index => [index * 3, cleanChance(1 / oneIn, index * 3)])} />
        <path d={`M${px(needed)} ${py(0) - 22}V${py(0)}`} stroke={tone.limit} strokeWidth="2.4" />
        <Note x={4} y={162} anchor="start">20 teams, one strip each</Note>
        {first.map((run, team) => {
          const y = 172 + team * 7;
          const clean = run > runs;
          return <g key={team}>
            <path d={`M${px(0)} ${y}H${px(most)}`} stroke={c.grid} strokeWidth="1.2" />
            <path d={`M${px(0)} ${y}H${px(Math.min(run, runs))}`} stroke={clean ? tone.truth : c.muted} strokeWidth="4.4" />
            {!clean && <circle cx={px(run)} cy={y} r="3.4" fill={tone.fail} />}
          </g>;
        })}
        <path d={`M${px(runs)} 26V314`} stroke={c.ink} strokeWidth="1.8" /><circle cx={px(runs)} cy={py(cleanChance(1 / oneIn, runs))} r="5.5" fill={tone.answer} stroke={c.plot} strokeWidth="1.5" />
        <Note x={px(needed) + (needed > 200 ? -7 : 7)} y={py(0) - 14} anchor={needed > 200 ? 'end' : 'start'}>5% at {needed}</Note>
        {[0, 100, 200, 300].map(value => <Note key={value} x={value === most ? width - 4 : px(value)} y={332} anchor={value === most ? 'end' : 'middle'} mono weight={500} tone={c.muted}>{value}</Note>)}
        <Note x={px(most / 2)} y={349} tone={c.muted}>test runs</Note>
      </>;
    }}
  </Drawing>;
}

export default function CleanRecordLab() {
  const [oneIn, setOneIn] = useState(50);
  const [runs, setRuns] = useState(20);
  const first = firstFailures(1 / oneIn);
  const clean = first.filter(run => run > runs).length;
  const needed = runsNeeded(1 / oneIn);
  const chance = cleanChance(1 / oneIn, runs);
  return <Bench>
    <PlotStage formula={`fails once in ${oneIn} runs on average`} status={`${clean} of 20 teams see nothing`} tone={clean ? 'signal' : 'success'}>
      <Teams oneIn={oneIn} runs={runs} first={first} needed={needed} />
    </PlotStage>
    <Legend items={[['Clean so far', tone.truth], ['First failure', tone.fail, 'marker'], ['Chance of a clean record', tone.answer]]} />
    <ControlGroup title="Set the flaw and the test">
      <Segmented label="True failure rate" value={oneIn} onChange={setOneIn} options={rates} />
      <Slider name="Test runs" value={runs} min={10} max={most} step={10} onChange={setRuns} />
    </ControlGroup>
    <Result items={[['Chance of a clean record', share(chance)], ['Simulated clean records', clean + '/20'], ['Runs needed for 5% or less', needed]]}>
      {`The flaw is there in every one of the 20 tests. After ${runs} runs ${clean === 0 ? 'every team has seen it' : clean === 1 ? 'one team has still not seen it' : clean + ' teams have still not seen it'}. ${
        runs >= needed ? 'A clean record of this length would be strong evidence that the rate is lower.' : 'A clean record of this length is still too easy to get by luck.'}`}
    </Result>
  </Bench>;
}
