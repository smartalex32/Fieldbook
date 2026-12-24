import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Arrow, c, Cross, Drawing, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Select } from '../../../components/lab/SystemPlot.jsx';
import { Disc, Page, tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { followToolRequest, toolRequests } from './models.js';

const stages = ['form', 'permission', 'tool', 'result', 'done'];
const answers = { B: 'Fixture B', A: 'Fixture A', empty: 'No such fixture', error: 'An error' };

function PathDrawing({ request, answer, compares, run }) {
  const { fixture, revision } = toolRequests[request];
  const end = stages.indexOf(run.stage);
  const checks = [['Form', revision ? 'both fields filled' : 'no revision'], ['Permission', revision === 'A' ? 'revision A is allowed' : 'only A is allowed'], ['Tool', answers[answer]], ['Result', answer === 'empty' ? 'nothing to compare' : `asked ${fixture}, got ${answer}`]];
  return <Drawing height={330} maxWidth={420} label={`The request ends at ${run.stage}. Record: ${run.record}.`}>
    {width => {
      const x = Math.max(66, width * 0.28);
      return <>
        <Page x={x - 62} y={4} w={124} h={46} tone={tone.first} strong lines={[`fixture: ${fixture}`, `revision: ${revision || '–'}`]} gap={17} />
        {checks.map(([name, detail], index) => {
          const y = 82 + index * 54;
          const reached = index <= end;
          const stopped = index === end && run.stage !== 'done';
          const skipped = index === 3 && reached && (!compares && answer !== 'empty' || answer === 'empty');
          const colour = !reached || skipped ? tone.code : stopped ? tone.stop : tone.proof;
          return <g key={name}>
            {reached ? <Arrow x1={x} y1={index ? y - 40 : 52} x2={x} y2={y - 14} color={tone.first} width={2.6} head={7} /> : <path d={`M${x} ${y - 40}V${y - 14}`} stroke={c.muted} strokeDasharray="3 4" />}
            <Disc x={x} y={y} r={13} tone={colour} dash={reached && !skipped ? undefined : '3 3'}>{reached && !skipped && (stopped ? <Cross x={x} y={y} size={5} /> : <Tick x={x} y={y} size={5} />)}</Disc>
            <Label x={x + 24} y={y - 2} anchor="start" size={13} weight={700} tone={reached ? c.ink : c.muted}>{name}</Label>
            <Label x={x + 24} y={y + 15} anchor="start" size={13} tone={stopped || (run.wrong && index === 3) ? tone.stop : c.muted}>{!reached ? 'not reached' : index === 3 && !compares && answer !== 'empty' ? 'not compared' : detail}</Label>
          </g>;
        })}
        {run.stage === 'done' && <Arrow x1={x} y1={258} x2={x} y2={280} color={tone.first} width={2.6} head={7} />}
        <Page x={x - 62} y={284} w={Math.min(200, width - x + 58)} h={36} tone={run.stage !== 'done' || run.wrong ? tone.stop : tone.saved} strong lines={[run.wrong ? 'filed: B, content: A' : 'filed: ' + run.record[0].toLowerCase() + run.record.slice(1)]} />
      </>;
    }}
  </Drawing>;
}

function explain(run, answer) {
  if (run.wrong) return 'The tool sent fixture A, and it is filed under the name B. Every later test will use the wrong data.';
  return {
    form: 'The revision is missing. The host refuses the request before it looks at permissions or calls the tool.',
    permission: 'The form is right, but this role may read revision A only. The tool is never called, and the record says that access was denied.',
    tool: 'The call was allowed, but the tool failed. Nobody knows yet whether the fixture exists.',
    result: 'The answer is well formed, but it is not what was asked for. It is set aside, and the request for B stays open.',
    done: answer === 'empty' ? 'The search worked and found nothing. That is an answer, not a failure.' : 'All checks pass. Fixture B can be used as evidence.',
  }[run.stage];
}

export default function ToolLab() {
  const [request, setRequest] = useState('allowed');
  const [answer, setAnswer] = useState('A');
  const [compares, setCompares] = useState(true);
  const run = followToolRequest({ request, answer, compares });
  const called = !['form', 'permission'].includes(run.stage);
  return <Bench>
    <PlotStage formula="this role may read revision A" status={run.wrong ? 'Wrong data filed' : run.stage === 'done' ? 'Answer accepted' : 'Stopped'} tone={run.wrong ? 'danger' : run.stage === 'done' ? 'success' : 'signal'}>
      <PathDrawing request={request} answer={answer} compares={compares} run={run} />
    </PlotStage>
    <ControlGroup title="The call">
      <Select name="Request" value={request} onChange={setRequest} options={Object.entries(toolRequests).map(([id, { name }]) => [id, name])} />
      {called && <Select name="The tool answers with" value={answer} onChange={setAnswer} options={Object.entries(answers)} />}
      {called && ['A', 'B'].includes(answer) && <ChipToggle label="Compare the result with the request" checked={compares} onChange={setCompares} />}
    </ControlGroup>
    <Result items={[['Tool called', called ? 'Yes' : 'No'], ['Record', run.record]]}>{explain(run, answer)}</Result>
    <p className="lab-caption">The fixtures and permissions are invented.</p>
  </Bench>;
}
