import React, { useState } from 'react';
import { ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Legend } from '../../../components/lab/PlotKit.jsx';
import { Arrow, c, Drawing } from '../../../components/lab/SystemFigure.jsx';
import { Select } from '../../../components/lab/SystemPlot.jsx';
import { Note, Outcome, range, Speech, tone } from '../drawing.jsx';
import { answers, referenceText, requiredParts, scoreAnswer } from './answers.js';
import { Bench, rate, Result } from './bench.jsx';

const options = Object.entries(answers).map(([id, { label }]) => [id, label]);
const partName = { limit: 'limit', review: 'referral', probe: 'probe' };
const kind = { supported: 'pass', contradicted: 'fail', unverified: 'unknown' };

/** Claims on the left, required parts on the right. Below, each score counts its own set of boxes. */
function ClaimsToParts({ claims, score }) {
  const row = index => 32 + index * 42;
  return <Drawing height={318} maxWidth={560} label={`Exact match: ${score.exact ? 'yes' : 'no'}. ${score.supported} of ${score.made} claims supported. ${score.covered} of ${score.required} required parts covered.`}>
    {width => {
      const said = Math.min(200, width * 0.58);
      const part = Math.min(130, width * 0.26);
      const left = width - part - 6;
      const meter = (y, name, count, total, colour) => {
        const start = Math.min(width * 0.52, 200);
        const w = (width - start - 6) / total;
        return <g>
          <Note x={6} y={y + 15} anchor="start" weight={700}>{name}</Note>
          {range(total).map(index => <rect key={index} x={start + index * w} y={y} width={w - 4} height="22" rx="3" fill={index < count ? colour : 'none'} fillOpacity=".45" stroke={index < count ? colour : tone.fail} strokeWidth="1.6" strokeDasharray={index < count ? undefined : '4 3'} />)}
        </g>;
      };
      return <>
        <Note x={6} y={18} anchor="start" weight={700}>claims made</Note><Note x={left + part / 2} y={18} weight={700}>needed</Note>
        {claims.map(({ part: target, short, status }, index) => <g key={short}>
          <Outcome x={15} y={row(index) + 15} kind={kind[status]} r={8.5} /><Speech x={28} y={row(index)} w={said - 22} lines={[short]} />
          {status === 'supported' && <Arrow x1={said + 9} y1={row(index) + 15} x2={left - 4} y2={row(requiredParts.indexOf(target)) + 15} color={tone.truth} />}
        </g>)}
        {requiredParts.map((name, index) => {
          const done = claims.some(claim => claim.part === name && claim.status === 'supported');
          return <g key={name}><rect x={left} y={row(index)} width={part} height="31" rx="5" fill={done ? tone.truth : 'none'} fillOpacity=".18" stroke={done ? tone.truth : tone.fail} strokeWidth="1.8" strokeDasharray={done ? undefined : '5 4'} />
            <Note x={left + part / 2} y={row(index) + 20} halo="none">{partName[name]}</Note></g>;
        })}
        <path d={`M6 206H${width - 6}`} stroke={c.grid} strokeWidth="1.5" />
        {meter(220, 'exact match', score.exact ? 1 : 0, 1, tone.answer)}
        {meter(254, 'claim support', score.supported, score.made, tone.truth)}
        {meter(288, 'facet coverage', score.covered, score.required, tone.truth)}
      </>;
    }}
  </Drawing>;
}

const lessons = {
  exact: 'The text equals the reference, so all three scores are full. This is the only answer that exact match accepts.',
  paraphrase: 'Every fact is there in other words. Exact match gives zero, and both of the other scores stay full.',
  wrongNumber: 'One number changed. The answer looks almost the same, yet one claim is contradicted and the limit is not covered.',
  incomplete: 'The one claim made is supported, so claim support is full. Two required parts are missing, and facet coverage shows it.',
  extra: 'All required parts are covered, so facet coverage is full. One added claim has no evidence, and claim support shows it.',
};

export default function AnswerLab() {
  const [selected, setSelected] = useState('exact');
  const answer = answers[selected];
  const score = scoreAnswer(answer);
  return <Bench>
    <ControlGroup title="Choose an answer to score"><Select name="Saved answer" options={options} value={selected} onChange={setSelected} /></ControlGroup>
    <section className="evaluation-step" aria-label="Reference and answer">
      <p><strong>Reference</strong> · {referenceText}</p>
      <p><strong>Answer</strong> · {answer.text}</p>
    </section>
    <PlotStage formula="one answer, three scores" status={`exact match: ${score.exact ? 'yes' : 'no'}`} tone={score.exact ? 'success' : 'signal'}>
      <ClaimsToParts claims={answer.claims} score={score} />
    </PlotStage>
    <Legend items={[['Supported or covered', tone.truth, 'band'], ['Not supported or not covered', tone.fail, 'dashed'], ['No evidence (question mark)', c.muted, 'dashed']]} />
    <Result items={[
      ['Exact match', score.exact ? 'Yes' : 'No'],
      ['Claim support', rate(score.support, score.supported, score.made)],
      ['Facet coverage', rate(score.coverage, score.covered, score.required)],
    ]}>{lessons[selected]}</Result>
  </Bench>;
}
