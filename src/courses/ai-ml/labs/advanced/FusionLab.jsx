import React, { useState } from 'react';
import { ControlGroup, PlotStage, Segmented } from '../../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label, Wire } from '../../../../components/lab/SystemFigure.jsx';
import { tone } from '../../drawing.jsx';
import { fixed, MlLab, percent } from '../parts.jsx';
import { fuseRetrieval } from './generative-models.js';

const ordered = (results, key) => [...results].sort((a, b) => a[key] - b[key] || a.id.localeCompare(b.id));
const place = value => Number.isInteger(value) ? String(value) : value.toFixed(1);

export default function FusionLab() {
  const [preset, setPreset] = useState('Exact code');
  const [weight, setWeight] = useState(0.5);
  const { query, results } = fuseRetrieval(preset, weight);
  const columns = [['by meaning', ordered(results, 'denseRank'), 'denseRank'], ['blend', results, 'rank'], ['by words', ordered(results, 'lexicalRank'), 'lexicalRank']];
  const target = results.find(({ id }) => id === 'D1');
  const level = results.filter(({ rank }) => rank === target.rank).length;
  const standing = level === results.length ? 'level with all the other documents. This search found nothing to tell them apart.'
    : target.rank === 1 ? 'first in the blend.'
      : results[0].rank === target.rank ? `tied for the top of the blend with ${level - 1} other ${level === 2 ? 'document' : 'documents'}.`
        : `${level > 1 ? 'tied at' : 'at'} place ${place(target.rank)} in the blend, behind ${results[0].id} (${results[0].title.toLowerCase()}).`;
  return <MlLab
    message={<>Question: “{query}”. The document that answers it, D1, is {standing}</>}
    metrics={[
      ['D1 by meaning', 'place ' + place(target.denseRank)],
      ['D1 by words', 'place ' + place(target.lexicalRank)],
      ['D1 in the blend', 'place ' + place(target.rank)],
      ['1 ÷ place in the blend', fixed(1 / target.rank, 2)],
    ]}
    caption="Eight invented documents with hand-set meaning vectors. Documents with equal scores share the average place. The blend uses 1 ÷ (2 + place), because a constant of 60 would hide the differences in a list this short.">
    <PlotStage formula="three orders of the same documents" status={target.rank === 1 ? 'D1 found first' : 'D1 not first'} tone={target.rank === 1 ? 'success' : 'signal'}>
      <Drawing height={292} maxWidth={620} label={`Order by meaning, blended order and order by words. D1 is at place ${place(target.denseRank)}, ${place(target.rank)} and ${place(target.lexicalRank)}.`}>
        {width => {
          const w = Math.min(120, width * 0.25);
          const x = index => 8 + index * (width - 16 - w) / 2;
          const y = index => 32 + index * 31;
          return <>
            {columns.slice(1).map(([, list], index) => list.map(({ id }, row) => {
              const before = columns[index][1].findIndex(item => item.id === id);
              const share = index === 0 ? weight : 1 - weight;
              return share > 0 && <Wire key={index + id} d={`M${x(index) + w} ${y(before) + 13}L${x(index + 1)} ${y(row) + 13}`} tone={id === 'D1' ? tone.check : c.axis} width={id === 'D1' ? 1 + 5 * share : 0.5 + 1.5 * share} />;
            }))}
            {columns.map(([name, list, key], column) => <g key={name}>
              <Label x={x(column) + w / 2} y={18} size={13}>{name}</Label>
              {list.map((item, row) => {
                const chosen = item.id === 'D1';
                return <g key={item.id}>
                  <rect x={x(column)} y={y(row)} width={w} height="26" rx="4" fill={c.plot} />
                  <rect x={x(column)} y={y(row)} width={w} height="26" rx="4" fill={chosen ? tone.check : tone.data} fillOpacity={chosen ? 0.35 : 0.07} stroke={chosen ? tone.check : tone.data} strokeWidth={chosen ? 2.2 : 1.2} />
                  <Label x={x(column) + 8} y={y(row) + 18} anchor="start" size={13} mono halo="none">{item.id}</Label>
                  <Label x={x(column) + w - 7} y={y(row) + 18} anchor="end" size={13} mono halo="none" tone={c.muted}>{place(item[key])}</Label>
                </g>;
              })}
            </g>)}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <Legend items={[['D1, the right document', tone.check, 'band'], ['Other documents', tone.data, 'band']]} />
    <ControlGroup title="Search">
      <Segmented label="Kind of question" value={preset} onChange={setPreset} options={[['Conceptual', 'In other words'], ['Exact code', 'With a code'], ['Mixed', 'Both']]} />
      <Slider name="Weight on meaning" value={weight} min={0} max={1} step={0.1} format={value => percent(value)} onChange={setWeight} />
    </ControlGroup>
  </MlLab>;
}
