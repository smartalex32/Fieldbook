import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { Ledger, Select } from '../../../components/lab/SystemPlot.jsx';
import { records } from '../examples/corpus.js';
import { Cell, tone } from '../parts.jsx';
import { Bench, percent, Result } from './bench.jsx';
import { queries, retrieve } from './models.js';

const titles = { dense: 'By meaning', fusion: 'Combined', lexical: 'By exact code' };
const top = 40;
const step = 50;

function ListDrawing({ query, method, cutoff, rerank }) {
  const lists = { dense: retrieve(query, 'dense', 3, false).hits, lexical: retrieve(query, 'lexical', 3, false).hits };
  const final = retrieve(query, method, 3, rerank).hits;
  const { relevant } = queries[query];
  const used = method === 'fusion' ? ['dense', 'lexical'] : [method];
  return <Drawing height={222} maxWidth={620} label={`Final order: ${final.map(({ record }) => record.id).join(', ')}. The cutoff keeps ${Math.min(cutoff, final.length)}.`}>
    {width => {
      const w = Math.min(120, (width - 44) / 3);
      const x = { dense: 2, final: (width - w) / 2, lexical: width - w - 2 };
      const colour = id => relevant.includes(id) ? tone.evidence : c.axis;
      return <>
        {[['dense', width < 330 ? 'Meaning' : titles.dense], ['lexical', width < 330 ? 'Code' : titles.lexical], ['final', 'Your list']].map(([key, name]) => <Label key={key} x={x[key] + w / 2} y={18} size={13} weight={700}
          tone={key === 'final' || used.includes(key) ? c.ink : c.muted}>{name}</Label>)}
        {used.flatMap(key => lists[key].map(({ record }, index) => {
          const to = final.findIndex(hit => hit.record.id === record.id);
          const from = key === 'dense' ? x.dense + w : x.lexical;
          return <line key={key + record.id} x1={from} y1={top + index * step + 18} x2={key === 'dense' ? x.final : x.final + w} y2={top + to * step + 18} stroke={colour(record.id)} strokeWidth="2.2" />;
        }))}
        {Object.entries(lists).flatMap(([key, hits]) => hits.map(({ record, score }, index) => <g key={key + record.id}>
          <Cell x={x[key]} y={top + index * step} w={w} h={36} tone={colour(record.id)} dash={used.includes(key) ? undefined : '4 3'}>{record.id + (key === 'dense' ? ' · ' + score.toFixed(1) : '')}</Cell>
        </g>))}
        {final.map(({ record }, index) => <Cell key={record.id} x={x.final} y={top + index * step} w={w} h={36} tone={colour(record.id)} strong={index < cutoff} dash={index < cutoff ? undefined : '4 3'}>
          {index + 1 + ' · ' + record.id}</Cell>)}
        <line x1={x.final - 8} x2={x.final + w + 8} y1={top + cutoff * step - 7} y2={top + cutoff * step - 7} stroke={tone.limit} strokeWidth="2.6" strokeDasharray="6 4" />
        <Label x={width / 2} y={212} size={13} tone={tone.limit}>{cutoff >= final.length ? `all ${final.length} are sent on` : cutoff === 1 ? 'only the first is sent on' : `only the first ${cutoff} are sent on`}</Label>
      </>;
    }}
  </Drawing>;
}

export default function RetrievalLab() {
  const [query, setQuery] = useState('exact');
  const [method, setMethod] = useState('dense');
  const [cutoff, setCutoff] = useState(1);
  const [rerank, setRerank] = useState(false);
  const { hits, recall, reciprocalRank } = retrieve(query, method, cutoff, rerank);
  const { relevant } = queries[query];
  const found = hits.filter(({ record }) => relevant.includes(record.id)).length;
  return <Bench>
    <PlotStage formula="teal records answer the question" status={`${found} of ${relevant.length} found`} tone={found === relevant.length ? 'success' : found ? 'signal' : 'danger'}>
      <ListDrawing query={query} method={method} cutoff={cutoff} rerank={rerank} />
    </PlotStage>
    <ControlGroup title="Question and method">
      <Select name="Query" value={query} onChange={setQuery} options={[['exact', 'CAL-17 interval'], ['overview', 'Calibration overview (CAL-21)']]} />
      <Segmented label="Ranking method" value={method} onChange={setMethod} options={Object.entries(titles)} />
    </ControlGroup>
    <ControlGroup title="After the search">
      <Slider name="Cutoff (chunks)" min={1} max={3} value={cutoff} onChange={setCutoff} />
      {method !== 'lexical' && <ChipToggle label="Rerank by identifier match" checked={rerank} onChange={setRerank} />}
    </ControlGroup>
    <Result items={[['Recall at cutoff', percent(recall)], ['Hit at cutoff', found ? 1 : 0], ['Reciprocal rank', reciprocalRank.toFixed(3)]]}>
      {!found ? 'Nothing above the line answers the question.'
        : found === relevant.length ? 'Every relevant record is above the line.' : 'One relevant record is above the line and one is still missing.'}
    </Result>
    <Ledger label="What the records say" columns={['Record', 'Source', 'Text']} rows={records.map(({ id, sourceId, text }) => [id, sourceId, text])} />
    <p className="lab-caption">D1 is the North Bench manual, D2 a general overview and D3 an inspection log. Each has a vector of two numbers. The reranker here only moves records with the exact code to the top.</p>
  </Bench>;
}
