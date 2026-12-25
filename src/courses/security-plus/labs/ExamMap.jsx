import React from 'react';
import { Bench, Cross, Drawing, Legend, Note, PlotStage, Tick, tone, c } from '../../../components/lab/SecurityBench.jsx';
import { examDomains } from '../content/exam.js';

const shortTitles = ['General concepts', 'Threats and attacks', 'Architecture', 'Operations', 'Program oversight'];

const looks = {
  open: { colour: tone.idle, fill: 0.05 },
  answered: { colour: tone.sealed, fill: 0.4 },
  right: { colour: tone.good, fill: 0.4 },
  wrong: { colour: tone.bad, fill: 0.4 },
};

function Square({ x, y, size, state, current, children }) {
  const { colour, fill } = looks[state];
  return <g>
    <rect x={x} y={y} width={size - 3} height="22" rx="2" fill={colour} fillOpacity={fill} stroke={current ? tone.limit : colour} strokeWidth={current ? 3 : 1.6} />
    {state === 'right' && <Tick x={x + (size - 3) / 2} y={y + 11} size={4} />}
    {state === 'wrong' && <Cross x={x + (size - 3) / 2} y={y + 11} size={4} />}
    {children}
  </g>;
}

/** Fifty squares in the order of the form. The domain of a question stays hidden until the end. */
export function ProgressMap({ form, answers, position }) {
  const answered = Object.keys(answers).length;
  return (
    <Bench><PlotStage formula={`question ${position + 1} of ${form.length}`} status={`${form.length - answered} open`}>
      <Drawing height={142} maxWidth={480} label={`Answered: ${answered} of ${form.length}. Question ${position + 1} is open in front of you.`}>
        {width => form.map((question, index) => (
          <Square key={question.id} x={10 + index % 10 * (width - 18) / 10} y={8 + Math.floor(index / 10) * 26} size={(width - 18) / 10}
            state={Object.hasOwn(answers, question.id) ? 'answered' : 'open'} current={index === position} />
        ))}
      </Drawing>
    </PlotStage></Bench>
  );
}

/** One row for each domain. Without answers it shows only how many questions each domain has. */
export function DomainMap({ form, answers }) {
  const rows = examDomains.map(domain => ({ ...domain, questions: form.filter(question => question.objective.startsWith(domain.number + '.')) }));
  const state = question => !answers || !Object.hasOwn(answers, question.id) ? 'open' : answers[question.id] === question.correct ? 'right' : 'wrong';
  const right = form.filter(question => state(question) === 'right').length;
  const summary = rows.map(({ title, questions }) => answers
    ? `${title}: ${questions.filter(question => state(question) === 'right').length} of ${questions.length} right`
    : `${title}: ${questions.length} questions`);
  return (
    <Bench><PlotStage formula="one square, one question" status={answers ? `${right} of ${form.length} right` : `${form.length} questions`}>
      {answers && <Legend items={[['Right', tone.good, 'band'], ['Wrong', tone.bad, 'band'], ['Not answered', tone.idle, 'band']]} />}
      <Drawing height={244} maxWidth={480} label={summary.join('. ') + '.'}>
        {width => rows.map(({ number, questions }, row) => (
          <g key={number}>
            <Note x={8} y={17 + row * 48} anchor="start" tone={c.ink}>{shortTitles[row]}</Note>
            {questions.map((question, index) => <Square key={question.id} x={9 + index * (width - 16) / 14} y={24 + row * 48} size={(width - 16) / 14} state={state(question)} />)}
          </g>
        ))}
      </Drawing>
    </PlotStage></Bench>
  );
}
