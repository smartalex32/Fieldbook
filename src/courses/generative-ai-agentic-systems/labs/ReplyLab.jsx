import React, { useState } from 'react';
import { ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { c, Cross, Drawing, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Select } from '../../../components/lab/SystemPlot.jsx';
import { Lines, Page, tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { checkReply, modelReplies, replyChecks } from './models.js';

const options = [
  ['revision', 'Cites a revision nobody supplied'], ['supported', 'Supported answer'], ['number', 'Wrong number, right source'], ['type', 'Source is not a list'],
  ['cut', 'Cut off halfway'], ['refused', 'Refusal'], ['insufficient', 'Says evidence is missing'],
];
const fault = { revision: 'CAL-17@9', number: '45 days', type: '"sourceIds":"CAL-17@2"', cut: 'Inspect ev' };
const reasons = {
  supported: 'The number in the answer is in the record, and the record was supplied.',
  revision: 'The form is perfect, but revision 9 was not among the supplied records.',
  number: 'The record says 30 days. A correct source ID does not make 45 right.',
  type: 'sourceIds has to be a list, but the reply contains plain text.',
  cut: 'The reply stops in the middle of a word, so nothing in it can be trusted.',
  refused: 'The model declined. That is an answer of its own kind, not a broken one.',
  insufficient: 'No claim is made, so there is no source to check.',
};

/** Monospaced lines of the reply, with the faulty characters picked out. */
function replyLines(text, perLine, mark) {
  const from = mark ? text.indexOf(mark) : -1;
  const to = from + (mark?.length ?? 0);
  const starts = [0];
  for (const { index, 0: piece } of text.matchAll(/[^ ,]+[ ,]?|[ ,]/g)) {
    if (index + piece.length - starts.at(-1) > perLine) starts.push(index);
  }
  return starts.map((start, line) => {
    const end = starts[line + 1] ?? text.length;
    const cuts = [start, Math.min(end, Math.max(start, from)), Math.min(end, Math.max(start, to)), end];
    return from < 0 ? [[text.slice(start, end), false]]
      : [[text.slice(cuts[0], cuts[1]), false], [text.slice(cuts[1], cuts[2]), true], [text.slice(cuts[2], cuts[3]), false]].filter(([part]) => part);
  });
}

function ReplyDrawing({ replyId, result }) {
  const text = modelReplies[replyId].text || 'I cannot help with that.';
  const skipped = result.fields?.status === 'insufficient';
  return <Drawing height={326} maxWidth={560} label={`Reply: ${text} ${result.outcome}.`}>
    {width => {
      const perLine = Math.floor((width - 28) / 8);
      return <>
        <Page x={4} y={4} w={width - 8} h={112} tone={tone.model} title="Reply from the model" dash={replyId === 'cut' ? '5 3' : undefined}>
          {replyLines(text, perLine, fault[replyId]).map((parts, line) => <text key={line} x="14" y={44 + line * 18} fontSize="13" fontFamily="var(--mono)" fontWeight="500" xmlSpace="preserve">
            {parts.map(([part, wrong], index) => <tspan key={index} fill={wrong ? tone.stop : c.ink} fontWeight={wrong ? 750 : 500}>{part}</tspan>)}
          </text>)}
        </Page>
        <line x1="24" x2="24" y1="118" y2={result.refused ? 140 : result.failedAt === null ? 306 : 140 + result.failedAt * 36} stroke={tone.model} strokeWidth="3" />
        {replyChecks.map((name, index) => {
          const y = 140 + index * 36;
          const failed = index === result.failedAt;
          const reached = result.refused ? index === 0 : result.failedAt === null || index <= result.failedAt;
          const notNeeded = skipped && index > 2;
          const colour = failed ? tone.stop : reached && !notNeeded ? tone.evidence : c.axis;
          return <g key={name}>
            <circle cx="24" cy={y} r="12" fill={c.plot} stroke={colour} strokeWidth="2" strokeDasharray={reached && !notNeeded ? undefined : '3 3'} />
            {failed ? <Cross x={24} y={y} size={5} /> : reached && !notNeeded && <Tick x={24} y={y} size={5} />}
            <Label x={46} y={y + 5} anchor="start" size={13} weight={failed ? 750 : 600} tone={reached ? c.ink : c.muted}>{name}</Label>
            {(!reached || notNeeded) && <Label x={width - 6} y={y + 5} anchor="end" size={13} weight={500} tone={c.muted}>{notNeeded ? 'no need' : 'skipped'}</Label>}
          </g>;
        })}
        <Lines x={46} y={318} anchor="start" lines={['→ ' + result.outcome]} weight={750} tone={result.refused ? tone.limit : result.failedAt === null ? tone.evidence : tone.stop} />
      </>;
    }}
  </Drawing>;
}

export default function ReplyLab() {
  const [replyId, setReplyId] = useState('revision');
  const [retries, setRetries] = useState('1');
  const result = checkReply(replyId, Number(retries));
  const badFormat = replyId === 'cut' || replyId === 'type';
  const passed = result.failedAt === null && !result.refused;
  return <Bench>
    <PlotStage formula="form first, then meaning" status={result.refused ? 'Refused' : passed ? 'Passed' : 'Stopped at check ' + (result.failedAt + 1)} tone={result.refused ? 'signal' : passed ? 'success' : 'danger'}>
      <ReplyDrawing replyId={replyId} result={result} />
    </PlotStage>
    <ControlGroup title="What the model sent">
      <Select name="Reply" value={replyId} options={options} onChange={setReplyId} />
      {badFormat && <Segmented label="Retries left" value={retries} onChange={setRetries} options={[['1', 'One'], ['0', 'None']]} />}
    </ControlGroup>
    <Result items={[['Right form', result.fields && result.failedAt !== 2 ? 'Yes' : 'No'], ['Safe to show', passed ? 'Yes' : 'No'], ['Next action', result.outcome]]}>{reasons[replyId]}</Result>
    <p className="lab-caption">Only record CAL-17 in revision 2 matters here. The last check compares just the number of days. A real check also has to compare the place, the conditions and the meaning.</p>
  </Bench>;
}
