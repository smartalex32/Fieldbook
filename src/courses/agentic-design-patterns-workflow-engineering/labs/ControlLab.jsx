import React, { useState } from 'react';
import { ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Arrow, c, Cross, Drawing, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Select } from '../../../components/lab/SystemPlot.jsx';
import { Cell, Disc, Lines, tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { controlRuns, controlTasks } from './models.js';

const maxRuns = 3;
const verdicts = { right: tone.proof, held: tone.limit, wrong: tone.stop };

/** Breaks a step at the space nearest its middle, so that it fits a narrow column. */
function twoLines(text) {
  const words = text.split(' ');
  return words.length < 2 ? words : [words.slice(0, -1).join(' '), words.at(-1)];
}

function RunsDrawing({ task, decider, runs }) {
  const { input } = controlTasks[task];
  const colour = decider === 'rule' ? tone.code : tone.first;
  const label = runs.map(({ steps, answer, verdict }, index) => `Run ${index + 1}: ${steps.join(', then ')}, answer ${answer}, ${verdict}`).join('. ');
  return <Drawing height={318} maxWidth={560} label={`Task: ${input}. ${label}.`}>
    {width => {
      const w = (width - 8 - 2 * 8) / maxRuns;
      const middle = width / 2;
      return <>
        <Cell x={middle - 90} y={4} w={180} h={32} tone={tone.code} strong>{input}</Cell>
        {Array.from({ length: maxRuns }, (_, index) => {
          const run = runs[index];
          const left = 4 + index * (w + 8);
          const x = left + w / 2;
          if (!run) return <g key={index}><Label x={x} y={76} size={13} tone={c.muted}>run {index + 1}</Label><rect x={left} y="86" width={w} height="196" rx="4" fill="none" stroke={c.axis} strokeDasharray="4 4" /></g>;
          const end = verdicts[run.verdict];
          return <g key={index}>
            <Arrow x1={middle + (index - 1) * 40} y1={40} x2={x} y2={60} color={c.axis} head={6} />
            <Label x={x} y={76} size={13} weight={700}>run {index + 1}</Label>
            {run.steps.map((step, position) => {
              const y = 86 + position * 58;
              const lines = twoLines(step);
              return <g key={position}>
                <Cell x={left} y={y} w={w} h={42} tone={colour} />
                <Lines x={x} y={y + (lines.length > 1 ? 18 : 26)} lines={lines} halo="none" />
                <Arrow x1={x} y1={y + 44} x2={x} y2={position === run.steps.length - 1 ? 200 : y + 56} color={colour} head={6} />
              </g>;
            })}
            <Cell x={left} y={204} w={w} h={38} tone={end} strong>{run.answer}</Cell>
            <Disc x={x} y={262} tone={end}>{run.verdict === 'right' ? <Tick x={x} y={262} size={5} /> : run.verdict === 'wrong' ? <Cross x={x} y={262} size={5} />
              : <path d={`M${x - 4} 257v10M${x + 4} 257v10`} stroke={end} strokeWidth="2.4" />}</Disc>
            <Label x={x} y={292} size={13} tone={end}>{run.verdict}</Label>
          </g>;
        })}
      </>;
    }}
  </Drawing>;
}

const ruleNotes = {
  column: 'Counting columns needs no judgement. The rule returns the file every time.',
  units: 'A metre always has 1,000 millimetres. The rule gives the same correct result every time.',
  station: 'The name is not in the list, so the rule holds the file for a person. Running it again would find nothing new.',
  meaning: 'The rule was written when each value covered one hour. Now each value is the total since midnight, so the rule repeats its mistake every time.',
};

const agentNotes = {
  column: ['The agent returns the file, as the rule would.', 'The agent returns the file both times. Its second run read more than it needed.', 'In run 3 the agent fills the missing column with zeros. The rule would never do that.'],
  units: ['The agent gets the right length. So would the rule, without a model.', 'Both runs are right. So would the rule be, without a model.', 'In run 3 the decimal point slips. A fixed ratio leaves nothing to decide, so the variation only adds risk.'],
  station: ['The station notes give the old name. The agent can suggest it to a maintainer.', 'Two ways lead to the same suggestion. The second run tried another document first.', 'Run 3 never opens the station notes and leaves the question to a person. The other two found what the rule could not.'],
  meaning: ['The release notes explain the new meaning, so the agent does not add the values up.', 'Both runs find the new meaning, by different ways.', 'Two runs find the new meaning. Run 3 trusts an old manual, so the answer still needs a test on a known file.'],
};

export default function ControlLab() {
  const [task, setTask] = useState('column');
  const [decider, setDecider] = useState('rule');
  const [count, setCount] = useState(maxRuns);
  const { runs, right, held, wrong, same } = controlRuns({ task, decider, count });
  return <Bench>
    <PlotStage formula="same input in every run" status={count === 1 ? 'One run so far' : !same ? 'Runs differ' : decider === 'rule' ? 'Same every time' : 'Same so far'} tone={right === count ? 'success' : wrong === count ? 'danger' : 'signal'}>
      <RunsDrawing task={task} decider={decider} runs={runs} />
    </PlotStage>
    <ControlGroup title="Task and control">
      <Select name="Task" value={task} onChange={setTask} options={Object.entries(controlTasks).map(([id, { name }]) => [id, name])} />
      <Slider name="Runs" min={1} max={maxRuns} value={count} onChange={setCount} />
      <Segmented label="Who decides" value={decider} onChange={setDecider} options={[['rule', 'Fixed rule'], ['agent', 'Bounded agent']]} />
    </ControlGroup>
    <Result items={[['Right', right], ['Held for a person', held], ['Wrong', wrong]]}>{decider === 'rule' ? ruleNotes[task] : agentNotes[task][count - 1]}</Result>
    <p className="lab-caption">The agent’s runs are fixed examples, written for this lab. They show how runs can differ. They do not show how often a real model is right.</p>
  </Bench>;
}
