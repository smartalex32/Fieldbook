import React from 'react';
import { Arrow, c, Label, Region } from '../../../components/lab/SystemFigure.jsx';
import { Chart, Lines, Note, Outcome, range, Request, Speech, tone } from '../drawing.jsx';
import { classification, squaredGaps } from '../labs/metrics.js';

const all = classification('all', 0.7);

/** Marks in reading order. The first `reviews` of them need review. */
function Requests({ x, y, count, reviews = count, columns = 10, pitch = 14, missed = () => false }) {
  return range(count).map(index => <Request key={index} x={x + (index % columns) * pitch} y={y + Math.floor(index / columns) * pitch}
    review={index < reviews} missed={missed(index)} />);
}

function MarkKey({ y }) {
  return <><Request x={18} y={y - 5} review r={6} /><Note x={32} y={y} anchor="start">needs review</Note>
    <Request x={150} y={y - 5} r={6} /><Note x={164} y={y} anchor="start">self-service is enough</Note></>;
}

function TwoLabels() {
  return <>
    <Region x={8} y={16} w={182} h={92} label="sent to review" tone={tone.answer} />
    <Region x={210} y={16} w={182} h={92} label="left to self-service" tone={tone.answer} />
    {[[40, true], [80, true], [120, true], [160, false]].map(([x, review], index) => <Request key={index} x={x} y={62} review={review} r={9} />)}
    {[[242, true], [282, false], [322, false], [362, false]].map(([x, review], index) => <Request key={index} x={x} y={62} review={review} r={9} />)}
    <Note x={141} y={94} tone={tone.fail}>not needed</Note><Note x={242} y={94} tone={tone.fail}>missed</Note>
    <MarkKey y={136} />
    <Note x={8} y={162} anchor="start" tone={c.muted}>shape: reference label. tray: predicted label</Note>
  </>;
}

function TwoDenominators() {
  const question = (y, title, count, reviews, good, note) => <g>
    <Note x={8} y={y} anchor="start" weight={700}>{title}</Note>
    <rect x="8" y={y + 10} width={count * 38 + 10} height="38" rx="6" fill={tone.limit} fillOpacity=".12" stroke={tone.limit} strokeWidth="1.8" />
    {range(count).map(index => <g key={index}><Request x={32 + index * 38} y={y + 29} review={index < reviews} r={9} missed={index >= good} /></g>)}
    <Label x={count * 38 + 34} y={y + 34} anchor="start" size={16} weight={700}>{`${good} of ${count}`}</Label>
    <Note x={8} y={y + 66} anchor="start" tone={c.muted}>{note}</Note>
  </g>;
  return <>
    {question(18, 'How many needed cases did we find?', 5, 5, 3, 'counted group: every request that needs review')}
    {question(112, 'How many alerts were useful?', 4, 3, 3, 'counted group: every request that was sent')}
  </>;
}

function CategoryOrSentence() {
  return <>
    <Note x={8} y={16} anchor="start" weight={700}>A category: compare two labels</Note>
    <Speech x={8} y={26} w={128} lines={['needs review']} /><Label x={152} y={47} size={18} weight={700} tone={tone.truth}>=</Label>
    <Speech x={168} y={26} w={128} lines={['needs review']} tone={tone.truth} /><Outcome x={318} y={42} kind="pass" />
    <Note x={8} y={92} anchor="start" weight={700}>A sentence: check each part</Note>
    <Speech x={8} y={102} w={384} lines={['“The limit is 40 °C, and readings are averaged.”']} />
    <path d="M42 129h118" stroke={tone.truth} strokeWidth="3" /><path d="M200 129h150" stroke={tone.limit} strokeWidth="3" strokeDasharray="5 4" />
    <Arrow x1={101} y1={136} x2={101} y2={156} color={tone.truth} /><Arrow x1={275} y1={136} x2={275} y2={156} color={tone.limit} />
    <Outcome x={42} y={170} kind="pass" /><Note x={58} y={175} anchor="start">in the source</Note>
    <Outcome x={216} y={170} kind="unknown" /><Note x={232} y={175} anchor="start">no source says so</Note>
  </>;
}

function FourOutcomes() {
  const cells = [[104, 44, all.tp, true, 'true positive', 'pass'], [252, 44, all.fp, false, 'false positive', 'fail'], [104, 162, all.fn, true, 'false negative', 'fail'], [252, 162, all.tn, false, 'true negative', 'pass']];
  return <>
    <Note x={174} y={16} weight={700}>needs review</Note><Note x={322} y={16} weight={700}>self-service</Note><Note x={248} y={34} tone={c.muted}>reference label</Note>
    <Lines x={8} y={88} anchor="start" lines={['sent to', 'review']} weight={700} /><Lines x={8} y={206} anchor="start" lines={['left to self-', 'service']} weight={700} />
    {cells.map(([x, y, count, review, name, kind]) => <g key={name}>
      <rect x={x} y={y} width="140" height="110" rx="6" fill={kind === 'pass' ? tone.truth : tone.fail} fillOpacity=".08" stroke={kind === 'pass' ? tone.truth : tone.fail} strokeWidth="1.6" />
      <Note x={x + 8} y={y + 17} anchor="start" halo="none">{name}</Note><Note x={x + 132} y={y + 17} anchor="end" weight={700} halo="none">{count}</Note>
      <Requests x={x + 9} y={y + 32} count={count} reviews={review ? count : 0} pitch={13.4} />
    </g>)}
  </>;
}

function FourFractions() {
  const rows = [
    ['precision', [[all.tp, tone.truth], [all.fp, tone.fail]], 'of the alerts, the share needed'],
    ['recall', [[all.tp, tone.truth], [all.fn, tone.fail]], 'of the needed cases, the share caught'],
    ['F1', [[2 * all.tp, tone.truth], [all.fp + all.fn, tone.fail]], 'catches count twice, against errors'],
    ['accuracy', [[all.tp + all.tn, tone.truth], [all.fp + all.fn, tone.fail]], 'of all cases, the share decided right'],
  ];
  return rows.map(([name, parts, note], row) => {
    const total = parts[0][0] + parts[1][0];
    const y = 24 + row * 54;
    return <g key={name}>
      <Note x={8} y={y + 5} anchor="start" weight={700}>{name}</Note>
      {parts.map(([count, colour], index) => <rect key={index} x={78 + (index ? parts[0][0] * 2.3 : 0)} y={y - 11} width={count * 2.3} height="22" fill={colour} fillOpacity={index ? 0.5 : 0.35} stroke={colour} strokeWidth="1.3" />)}
      <Note x={84} y={y + 5} anchor="start" halo="none" mono>{parts[0][0]}</Note>
      <Note x={86 + total * 2.3} y={y + 5} anchor="start" mono weight={700}>{`${parts[0][0]}/${total}`}</Note>
      <Note x={78} y={y + 28} anchor="start" tone={c.muted}>{note}</Note>
    </g>;
  });
}

function AverageHidesGroup() {
  const rows = [['all tasks', 'all'], ['routine', 'routine'], ['changed', 'changed']].map(([name, slice]) => [name, classification(slice, 0.7)]);
  return <Chart x={78} y={30} w={250} h={138} xDomain={[0, 1]} yDomain={[0, 3]} xTicks={[[0, '0%'], [0.5, '50%'], [1, '100%']]} xTitle="recall: share of needed cases that were caught">
    {(px, py) => rows.map(([name, { recall, tp, fn }], index) => {
      const y = py(2.5 - index);
      const colour = index === 2 ? tone.fail : index ? tone.truth : tone.plain;
      return <g key={name}>
        <Note x={70} y={y + 5} anchor="end" weight={700}>{name}</Note>
        <rect x={px(0)} y={y - 13} width={px(recall) - px(0)} height="26" fill={colour} fillOpacity=".3" stroke={colour} strokeWidth="1.6" />
        <Note x={px(0) + 8} y={y + 5} anchor="start" halo="none">{(recall * 100).toFixed(0)}%</Note>
        <Note x={336} y={y + 5} anchor="start" mono>{`${tp}/${tp + fn}`}</Note>
      </g>;
    })}
  </Chart>;
}

function ExactMatch() {
  const rows = [['␣R-17 rev 3␣', 'R-17 rev 3', 'pass', 'spaces trimmed'], ['R-17 rev 2', 'R-17 rev 3', 'fail', 'another revision'], ['5 °C', '−5 °C', 'fail', 'lost minus sign'], ['forty degrees', '40 °C', 'fail', 'right fact, fails']];
  return <>
    <Note x={68} y={16} weight={700}>output</Note><Note x={194} y={16} weight={700}>reference</Note>
    {rows.map(([output, reference, kind, note], index) => {
      const y = 28 + index * 38;
      return <g key={output}>
        <rect x="4" y={y} width="128" height="28" rx="5" fill={tone.answer} fillOpacity=".1" stroke={tone.answer} strokeWidth="1.5" /><Note x={68} y={y + 19} mono halo="none">{output}</Note>
        <rect x="142" y={y} width="104" height="28" rx="5" fill={tone.truth} fillOpacity=".1" stroke={tone.truth} strokeWidth="1.5" /><Note x={194} y={y + 19} mono halo="none">{reference}</Note>
        <Outcome x={262} y={y + 14} kind={kind} r={9} /><Note x={276} y={y + 19} anchor="start">{note}</Note>
      </g>;
    })}
  </>;
}

const words = ['maximum', 'charge', 'temperature', 'is', '40', 'degrees'];

function OneTokenChanged() {
  const widths = [78, 56, 94, 26, 36, 64];
  const row = (y, tokens, changed) => {
    let cursor = 8;
    return tokens.map((token, index) => {
      const x = cursor;
      cursor += widths[index] + 6;
      const colour = changed(index) ? tone.fail : tone.plain;
      return <g key={index}><rect x={x} y={y} width={widths[index]} height="28" rx="5" fill={colour} fillOpacity={changed(index) ? 0.3 : 0.1} stroke={colour} strokeWidth={changed(index) ? 2.4 : 1.4} />
        <Note x={x + widths[index] / 2} y={y + 19} halo="none" weight={changed(index) ? 700 : 600}>{token}</Note></g>;
    });
  };
  return <>
    <Note x={16} y={18} anchor="start" weight={700}>Reference</Note>{row(28, words, () => false)}
    <Note x={16} y={84} anchor="start" weight={700}>Answer A: one token changed</Note>{row(94, words.with(4, '45'), index => index === 4)}
    <Outcome x={26} y={140} kind="fail" /><Note x={42} y={145} anchor="start" tone={tone.fail}>almost the same words, wrong limit</Note>
    <Note x={16} y={182} anchor="start" weight={700}>Answer B: most tokens changed</Note>
    <Speech x={16} y={192} w={368} lines={['“Charging may proceed at or below forty degrees.”']} />
    <Outcome x={26} y={242} kind="pass" /><Note x={42} y={247} anchor="start" tone={tone.truth}>other words, same limit</Note>
  </>;
}

function ClaimsAndFacets() {
  const claims = [['limit is 40 °C', 'pass'], ['ask the engineer', 'pass'], ['log it in blue ink', 'unknown'], ['only at night', 'fail']];
  const facets = ['current limit', 'referral', 'probe check'];
  return <>
    <Note x={8} y={16} anchor="start" weight={700}>what the answer says</Note><Note x={320} y={16} weight={700}>what it needs</Note>
    {claims.map(([text, kind], index) => <g key={text}><Outcome x={18} y={46 + index * 42} kind={kind} /><Speech x={34} y={30 + index * 42} w={142} lines={[text]} /></g>)}
    {facets.map((text, index) => <g key={text}><rect x="258" y={44 + index * 50} width="124" height="32" rx="5" fill={tone.truth} fillOpacity={index < 2 ? 0.2 : 0} stroke={index < 2 ? tone.truth : tone.fail} strokeWidth="1.8" strokeDasharray={index < 2 ? undefined : '5 4'} /><Note x={320} y={65 + index * 50}>{text}</Note></g>)}
    <Arrow x1={180} y1={46} x2={254} y2={60} color={tone.truth} /><Arrow x1={180} y1={88} x2={254} y2={110} color={tone.truth} />
    <Note x={8} y={214} anchor="start" weight={700}>supported: 2 of 4 claims</Note><Note x={392} y={214} anchor="end" weight={700}>covered: 2 of 3 facets</Note>
  </>;
}

function NumberCanBeChecked() {
  return <>
    <Speech x={8} y={12} w={140} lines={['“I am very sure.”']} /><Note x={164} y={33} anchor="start" tone={tone.fail}>nothing here to test</Note>
    <Speech x={8} y={66} w={140} lines={['“0.8 likely right”']} /><Note x={164} y={87} anchor="start" tone={tone.truth}>expect about 4 right in 5</Note>
    {[1, 1, 0, 1, 1].map((correct, index) => <g key={index}><rect x={58 + index * 60} y="118" width="48" height="52" rx="5" fill={tone.answer} fillOpacity=".08" stroke={tone.answer} strokeWidth="1.4" />
      <Note x={82 + index * 60} y={136} mono>0.8</Note><Outcome x={82 + index * 60} y={155} kind={correct ? 'pass' : 'fail'} r={9} /></g>)}
    <Note x={208} y={192} tone={c.muted}>five answers, scored later: 4 of 5 were right</Note>
  </>;
}

function ReadReliability() {
  return <Chart x={52} y={32} w={250} h={170} xDomain={[0, 1]} yDomain={[0, 1]} xTicks={[0, 0.5, 1]} yTicks={[0, 0.5, 1]} xTitle="mean confidence in the bin" yTitle="share that was right">
    {(px, py) => <>
      <path d={`M${px(0)} ${py(0)}L${px(1)} ${py(1)}L${px(1)} ${py(0)}Z`} fill={tone.fail} fillOpacity=".09" />
      <path d={`M${px(0)} ${py(0)}L${px(1)} ${py(1)}`} stroke={tone.truth} strokeWidth="2.4" strokeDasharray="6 4" />
      <path d={`M${px(0.9)} ${py(0.9)}V${py(0.6)}`} stroke={tone.fail} strokeWidth="3" />
      <path d={`M${px(0.3)} ${py(0.3)}V${py(0.6)}`} stroke={tone.limit} strokeWidth="3" />
      {[[0.9, 0.6], [0.3, 0.6], [0.6, 0.6]].map(([x, y]) => <circle key={x} cx={px(x)} cy={py(y)} r="7" fill={tone.answer} stroke={c.plot} strokeWidth="1.4" />)}
      <Lines x={px(0.9)} y={py(0.6) + 24} lines={['claims 0.9,', 'gets 0.6']} tone={tone.fail} />
      <Lines x={px(0.3)} y={py(0.6) - 30} lines={['claims 0.3,', 'gets 0.6']} tone={tone.limit} />
      <Lines x={px(0.6) + 14} y={py(0.6) + 4} anchor="start" lines={['match']} tone={tone.truth} />
      <Lines x={308} y={48} anchor="start" lines={['the line', 'where both', 'are equal']} tone={tone.truth} />
    </>}
  </Chart>;
}

function BrierSquares() {
  const unit = 62;
  return <>{squaredGaps().map(({ confidence, gaps, total }, row) => {
    const base = 74 + row * 106;
    return <g key={confidence}>
      <Note x={8} y={base - 52} anchor="start" weight={700}>{`score ${confidence}`}</Note>
      {gaps.map(({ gap, correct }, index) => <g key={index}>
        <rect x={62 + index * 54} y={base - gap * unit} width={gap * unit} height={gap * unit} fill={tone.fail} fillOpacity=".3" stroke={tone.fail} strokeWidth="1.4" />
        <Outcome x={62 + index * 54 + 13} y={base + 15} kind={correct ? 'pass' : 'fail'} r={9} />
      </g>)}
      <Note x={336} y={base - 12} anchor="start">area</Note><Note x={336} y={base + 6} anchor="start" mono weight={700}>{total.toFixed(1)}</Note>
    </g>;
  })}
  <Note x={8} y={226} anchor="start" tone={c.muted}>side of a square: gap between score and outcome</Note></>;
}

export default {
  'two-labels': [172, TwoLabels],
  'read-a-score': [190, TwoDenominators],
  'category-or-sentence': [192, CategoryOrSentence],
  'score-classification': [282, FourOutcomes],
  'four-fractions': [222, FourFractions, 14],
  'average-hides-group': [212, AverageHidesGroup],
  'exact-match': [184, ExactMatch, 14],
  'score-generated-answers': [262, OneTokenChanged, 14],
  'claims-and-facets': [226, ClaimsAndFacets],
  'number-can-be-checked': [202, NumberCanBeChecked],
  'calibrate-confidence': [246, ReadReliability],
  'brier-squares': [236, BrierSquares],
};
