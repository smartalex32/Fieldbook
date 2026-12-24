import React, { useState } from 'react';
import { ControlGroup, PlaybackBar, PlotStage, StagePair, usePlayhead } from '../../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../../components/lab/PlotKit.jsx';
import { c, Cross, Drawing, Label, Tick } from '../../../../components/lab/SystemFigure.jsx';
import { Cells, Chart, Curve, tone } from '../../drawing.jsx';
import { drawAttempts, passAtK, plugInPass } from '../evaluation-model.js';
import { MlLab, percent, roughPercent } from '../parts.jsx';

const draws = 40;

export default function AttemptsLab() {
  const [candidates, setCandidates] = useState(8);
  const [successes, setSuccesses] = useState(2);
  const [budget, setBudget] = useState(2);
  const play = usePlayhead({ duration: draws - 1, rate: 3, step: 1, initial: 5 });
  const at = Math.floor(play.time);
  const picked = drawAttempts(candidates, budget, at);
  const outcomes = Array.from({ length: at + 1 }, (_, index) => drawAttempts(candidates, budget, index).some(answer => answer < successes));
  const estimate = passAtK(candidates, successes, budget);
  const won = outcomes.filter(Boolean).length;

  function resizeBatch(size) {
    setCandidates(size);
    setSuccesses(Math.min(successes, size));
    setBudget(Math.min(budget, size));
  }

  return <MlLab quiet={play.playing}
    message={successes === 0 ? 'No answer passed, so more attempts cannot help here.'
      : estimate === 1 ? budget === 1 ? 'Every answer passes, so one attempt is enough.' : `Any ${budget} of these answers must include one that passes.`
        : `This draw ${outcomes[at] ? 'includes an answer that passes' : 'has no answer that passes'}. Over all possible draws, ${roughPercent(estimate)} include one.`}
    metrics={[
      ['One attempt passes', percent(successes / candidates, 2)],
      ['pass@k, unbiased estimate', percent(estimate, 2)],
      ['Shortcut 1 − (1 − c/n)ᵏ', percent(plugInPass(candidates, successes, budget), 2)],
      ['Draws with a pass so far', `${won} of ${at + 1}`],
    ]}
    caption="One task with a clear test. The estimate assumes that every answer was generated independently with the same settings. A real evaluation averages the result over many held-out tasks.">
    <StagePair>
      <PlotStage formula={`draw ${budget} of ${candidates} answers`} status={`Draw ${at + 1}`} tone={outcomes[at] ? 'success' : 'danger'}>
        <Drawing height={270} maxWidth={440} label={`${successes} of ${candidates} answers pass. Draw ${at + 1} takes ${budget} answers and ${outcomes[at] ? 'finds' : 'does not find'} one that passes.`}>
          {width => {
            const step = (width - 20) / 7;
            return <>
              {Array.from({ length: candidates }, (_, index) => {
                const [x, y] = [10 + (index % 7 + 0.5) * step, 26 + Math.floor(index / 7) * 44];
                const passes = index < successes;
                return <g key={index}>
                  {picked.includes(index) && <circle cx={x} cy={y} r="18.5" fill="none" stroke={tone.model} strokeWidth="3.4" />}
                  <circle cx={x} cy={y} r="13" fill={passes ? tone.check : c.axis} fillOpacity={passes ? 0.35 : 0.08} stroke={passes ? tone.check : c.axis} strokeWidth="1.8" />
                  {passes ? <Tick x={x} y={y} /> : <Cross x={x} y={y} size={4} tone={c.axis} />}
                </g>;
              })}
              <Label x={10} y={168} anchor="start" size={13}>results of the draws so far</Label>
              <Cells x={10} y={180} count={draws} columns={10} size={(width - 20) / 10 - 3 > 16 ? 16 : (width - 20) / 10 - 3} gap={3} toneAt={index => index > at ? [c.grid, false] : outcomes[index] ? [tone.check] : [tone.error, false]} />
            </>;
          }}
        </Drawing>
      </PlotStage>
      <PlotStage formula="more attempts, more chances" status={`k = ${budget}`}>
        <Drawing height={270} maxWidth={440} label={`Chance of at least one pass for each number of attempts. At ${budget} it is ${percent(estimate)}.`}>
          {width => <Chart box={[48, 32, width - 14, 216]} xDomain={[0.5, candidates + 0.5]} yDomain={[0, 1.04]} xTicks={[...new Set([1, Math.ceil(candidates / 2), candidates])]} yTicks={[[0, '0%'], [0.5, '50%'], [1, '100%']]} xLabel="attempts allowed, k" yLabel="chance of at least one pass">
            {(x, y) => {
              const attempts = Array.from({ length: candidates }, (_, index) => index + 1);
              return <>
                <Curve points={attempts.map(k => [k, plugInPass(candidates, successes, k)])} x={x} y={y} stroke={tone.limit} dash="6 4" />
                <Curve points={attempts.map(k => [k, passAtK(candidates, successes, k)])} x={x} y={y} stroke={tone.check} width={2.8} />
                {attempts.map(k => <circle key={k} cx={x(k)} cy={y(passAtK(candidates, successes, k))} r={k === budget ? 7.5 : 3.4} fill={tone.check} stroke={c.plot} strokeWidth="1.6" />)}
              </>;
            }}
          </Chart>}
        </Drawing>
      </PlotStage>
    </StagePair>
    <Legend items={[['Passes the test', tone.check, 'marker'], ['In this draw', tone.model], ['Draw without a pass', tone.error, 'band'], ['Shortcut estimate', tone.limit, 'dashed']]} />
    <PlaybackBar playing={play.playing} onTogglePlay={play.toggle} onStep={play.step} onReset={play.reset} stepLabel="Next draw" />
    <ControlGroup title="Task">
      <Slider name="Answers generated, n" value={candidates} min={2} max={21} onChange={resizeBatch} />
      <Slider name="Answers that passed, c" value={successes} min={0} max={candidates} onChange={setSuccesses} />
      <Slider name="Attempt budget k" value={budget} min={1} max={candidates} onChange={setBudget} />
    </ControlGroup>
  </MlLab>;
}
