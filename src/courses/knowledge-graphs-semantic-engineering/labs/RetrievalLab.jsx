import React, { useState } from 'react';
import { ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Cross, Drawing, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Cell, Disc, Head, Note, tone } from '../parts.jsx';
import { Bench, plural, Result } from './bench.jsx';
import { documents, question as ask, relevantPassages, retrievalDefaults, retrievalState, sharedWords } from './retrieval-model.js';

const says = { A: 'at least 0.40', B: 'measured 0.43', C: 'old limit, 0.38', D: 'on the loop' };
const score = { lexical: doc => plural(doc.lexical, 'word'), embedding: doc => `cos ${doc.cosine.toFixed(2)}`, graph: (doc, place) => place === 0 ? 'start' : doc.id === 'B' ? 'linked' : `cos ${doc.cosine.toFixed(2)}` };

/** All four passages in the order of the method. The last one is whichever the longest list leaves out. */
function ranking(method) {
  const { results } = retrievalState({ method, k: 3 });
  const last = documents.find(doc => !results.some(({ id }) => id === doc.id));
  return [...results, { ...last, cosine: -1, relevant: relevantPassages.includes(last.id) }];
}

function RankDrawing({ method, k, metrics, order }) {
  return <Drawing height={342} maxWidth={520} label={`${plural(metrics.returned, 'passage')} returned: ${order.slice(0, k).map(({ id }) => id).join(', ')}. ${metrics.hits} of 2 needed passages found.`}>
    {width => <>
      {order.map((doc, index) => {
        const y = 4 + index * 48 + (index >= k ? 34 : 0);
        const inside = index < k;
        return <g key={doc.id}>
          <Cell x={4} y={y} w={width - 8} h={42} tone={doc.relevant ? tone.test : tone.kind} strong={inside && doc.relevant} dash={inside ? undefined : '4 4'} />
          <Disc x={24} y={y + 21} tone={doc.relevant ? tone.test : tone.kind}>{doc.id}</Disc>
          <Label x={44} y={y + 18} anchor="start" size={13} weight={700} halo="none">{doc.name}</Label><Note x={44} y={y + 34} anchor="start" tone={inside && doc.relevant ? c.ink : c.muted} halo="none">{method === 'lexical' ? sharedWords(doc.passage).join(', ') || 'no word in common' : says[doc.id]}</Note>
          <Label x={width - 34} y={y + 18} anchor="end" size={13} mono halo="none">{score[method](doc, index)}</Label>
          {doc.relevant ? <Tick x={width - 18} y={y + 21} size={5} /> : <Cross x={width - 18} y={y + 21} size={5} tone={c.muted} />}
        </g>;
      })}
      <path d={`M4 ${10 + k * 48}H${width - 4}`} stroke={c.ink} strokeWidth="2.4" /><Label x={width / 2} y={k * 48 + 27} size={13}>cut after {k}</Label>
      {[['Precision', metrics.returned], ['Recall', metrics.relevant]].map(([name, total], index) => {
        const x = 6 + index * width / 2;
        return <g key={name}><Head x={x} y={262}>{name}</Head>{Array.from({ length: total }, (_, place) => <rect key={place} x={x + place * 34} y={272} width="28" height="28" rx="3" fill={tone.test} fillOpacity={place < metrics.hits ? 0.6 : 0} stroke={place < metrics.hits ? tone.test : c.axis} strokeWidth="1.8" strokeDasharray={place < metrics.hits ? undefined : '4 3'} />)}
          <Label x={x} y={322} anchor="start" size={13}>{metrics.hits} of {total} {index ? 'needed' : 'returned'}</Label></g>;
      })}
    </>}
  </Drawing>;
}

function explain({ method, metrics, found, draft }) {
  const ranks = metrics.hits === 2 ? 'Both needed passages are in the list.'
    : metrics.hits === 0 ? 'The list holds no needed passage.' : `The list holds ${found.has('A') ? 'the limit' : 'the measured result'} but not ${found.has('A') ? 'the measured result' : 'the limit'}.`;
  const why = method === 'lexical' ? ' The old requirement shares three words with the question, the current one two.' : method === 'graph' && metrics.hits === 2 ? ' The link from the requirement led to the report.' : '';
  const claim = draft === '0.43' ? found.has('B') ? ' The draft quotes the report correctly.' : ' The draft is right, but this list cannot show it.' : found.has('B') ? ' The draft still gives the wrong flow, because the report says 0.43.' : '';
  return ranks + why + claim;
}

export default function RetrievalLab() {
  const [method, setMethod] = useState(retrievalDefaults.method);
  const [k, setK] = useState(retrievalDefaults.k);
  const [question, setQuestion] = useState(retrievalDefaults.question);
  const [draft, setDraft] = useState('0.46');
  const { results, metrics, answerable } = retrievalState({ method, k, question });
  const found = new Set(results.map(({ id }) => id));
  const audit = [['A', 'R-17 requires at least 0.40 L/s [A].', true], ['B', `The measured flow was ${draft} L/s [B].`, draft === '0.43']];
  return <Bench>
    <PlotStage formula={ask(answerable ? 'R-17' : 'R-99')} status={answerable ? `${metrics.hits} of 2 found` : 'no record of R-99'} tone={metrics.hits === 2 ? 'success' : answerable ? 'primary' : 'danger'}>
      {answerable ? <RankDrawing method={method} k={k} metrics={metrics} order={ranking(method)} />
        : <Drawing height={130} maxWidth={520} label="R-99 is not in the collection. No passage is returned.">{width => <><Cell x={4} y={10} w={width - 8} h={48} tone={tone.stop} dash="5 4">R-99 is not in the collection</Cell>
          <Label x={width / 2} y={88} size={13}>The honest answer:</Label><Label x={width / 2} y={110} size={13} weight={700}>“I have no record of R-99.”</Label></>}</Drawing>}
    </PlotStage>
    {answerable && <ul className="kg-claims" aria-label="Claims in the draft">{audit.map(([id, text, supported]) => {
      const verdict = !found.has(id) ? 'cannot be checked here' : supported ? 'supported' : 'not supported';
      return <li key={id} data-state={!found.has(id) ? 'open' : supported ? 'good' : 'bad'}><span>{text}</span><strong>{verdict}</strong></li>;
    })}</ul>}
    <ControlGroup title="Search and draft">
      <Segmented label="Question" value={question} onChange={setQuestion} options={[['current', 'About R-17'], ['unrecorded', 'About R-99']]} />
      {answerable && <Segmented label="Retrieval method" value={method} onChange={setMethod} options={[['lexical', 'By words'], ['embedding', 'By meaning'], ['graph', 'With links']]} />}
      {answerable && <Slider name="Passages returned" value={k} onChange={setK} min={1} max={3} />}
      {answerable && <Segmented label="Flow in the draft" value={draft} onChange={setDraft} options={[['0.46', '0.46 L/s'], ['0.43', '0.43 L/s']]} />}
    </ControlGroup>
    <Result items={[
      ['Precision', metrics.precision === null ? 'undefined' : metrics.precision.toFixed(2)], ['Recall', metrics.recall === null ? 'undefined' : metrics.recall.toFixed(2)],
      ['Reciprocal rank', metrics.reciprocalRank === null ? 'undefined' : metrics.reciprocalRank.toFixed(2)],
    ]}>{answerable ? explain({ method, metrics, found, draft }) : 'No passage was judged useful for R-99, because there is none. The scores have nothing to divide by, and the assistant should not guess.'}</Result>
  </Bench>;
}
