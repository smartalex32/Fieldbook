import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Arrow, c, Cross, Drawing, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Cell, Node, Note, Page, tone } from '../parts.jsx';
import { Bench, plural, Result } from './bench.jsx';
import QueryText from './QueryText.jsx';
import { reviewPair } from './integration-models.js';
import { candidateScore } from './revision-model.js';
import { candidateProjection, projectedQueries } from './revision-queries.js';

function PairDrawing({ station, model, threshold, inventory, review }) {
  return <Drawing height={372} maxWidth={520} label={`Score ${review.score.toFixed(2)}, line at ${threshold.toFixed(2)}. Result: ${review.outcome}. ${plural(review.rows.length, 'pump name')}.`}>
    {width => {
      const card = (width - 44) / 2;
      const centre = [2 + card / 2, width - 2 - card / 2];
      const rows = [['North pump', 'North pump', true], ['North station', station ? 'North station' : 'South station', station], ['model NP-40', model ? 'model NP-40' : 'model NP-60', model]];
      const at = value => 6 + value * (width - 12);
      let used = 0;
      const pumps = review.rows.length === 1 ? [width / 2] : centre;
      const known = review.candidates.map(({ assetKey }) => assetKey);
      return <>
        {['ROW-1', 'ROW-2'].map((id, side) => <Page key={id} x={centre[side] - card / 2} y={4} w={card} h={122} tone={tone.need} title={id} lines={[...rows.map(row => row[side]), `key ${known[side] ?? 'missing'}`]} gap={22} />)}
        {rows.map(([, , same], index) => same ? <Tick key={index} x={width / 2} y={38 + index * 22} size={5} /> : <Cross key={index} x={width / 2} y={38 + index * 22} size={5} />)}
        {inventory === 'missing' ? <Label x={width / 2} y={109} size={14}>?</Label> : inventory === 'same' ? <Tick x={width / 2} y={104} size={5} /> : <Cross x={width / 2} y={104} size={5} />}
        <Label x={6} y={150} anchor="start" size={13} weight={700}>Score {review.score.toFixed(2)}</Label><Note x={width - 6} y={150} anchor="end">line {threshold.toFixed(2)}</Note>
        <rect x={6} y={160} width={width - 12} height="28" fill="none" stroke={c.axis} strokeDasharray="4 4" />
        {[['name', true], ['station', station], ['model', model]].map(([name, on]) => {
          if (!on) return null;
          const share = candidateScore({ [name]: true });
          const x = at(used);
          used += share;
          return <Cell key={name} x={x} y={160} w={share * (width - 12)} h={28} tone={tone.thing}>{name}</Cell>;
        })}
        <Cell x={at(0.9)} y={160} w={0.1 * (width - 12)} h={28} tone={c.axis} dash="4 3" />
        <Note x={width - 6} y={207} anchor="end">serial not recorded: 0.10 missing</Note>
        <path d={`M${at(threshold)} 154V194`} stroke={c.ink} strokeWidth="3" />
        {pumps.map((x, index) => {
          const nodes = review.rows[index];
          return <g key={nodes.asset}>
            {nodes.sourceIds.map(id => { const side = id === 'ROW-1' ? 0 : 1; return <g key={id}><Arrow x1={centre[side]} y1={284} x2={x + (pumps.length === 1 ? (side ? 14 : -14) : 0)} y2={324} color={review.confirmed ? tone.test : tone.derived} width={2.4} dashed={review.confirmed ? undefined : '5 4'} /></g>; })}
            <Node kind="pump" x={x} y={342} label={nodes.asset} strong={review.confirmed} />
          </g>;
        })}
        {['ROW-1', 'ROW-2'].map((id, side) => <Node key={id} kind="source" x={centre[side]} y={266} label={id} />)}
        <Label x={width / 2} y={236} size={13} weight={700} tone={review.outcome === 'conflict' ? tone.stop : c.ink}>{{
          'one pump': 'confirmed: one pump', conflict: 'merge blocked: to review', 'may be confirmed': 'same key: may be confirmed', 'to review': 'no serial: send to a reviewer', unresolved: 'below the line: leave unresolved',
        }[review.outcome]}</Label>
      </>;
    }}
  </Drawing>;
}

function explain({ review, inventory, station, model, threshold }) {
  const differs = !station || !model;
  if (review.confirmed) return `Both records now lead to one pump, and both are kept.${differs ? ' The key decides. The cue that differs needs checking.' : ''}`;
  if (inventory === 'conflicting') return `The inventory gives them different keys, and that blocks a merge. A score of ${review.score.toFixed(2)} cannot change it. A reviewer checks the conflict.`;
  if (inventory === 'same') return 'The inventory gives both records one key. That allows a merge, but somebody still has to confirm it.';
  if (review.score >= threshold) return 'The score reaches the line, but the rule also needs a serial or a verified key. Both are missing, so a person decides.';
  return threshold > 0.9 ? 'Without a serial the score can reach 0.90 at most, so no pair passes this line. The records stay apart.'
    : 'The score stays below the line. The records stay apart and unresolved.';
}

export default function MatchLab() {
  const [station, setStation] = useState(true);
  const [model, setModel] = useState(true);
  const [threshold, setThreshold] = useState(0.8);
  const [inventory, setInventory] = useState('missing');
  const [decision, setDecision] = useState('separate');
  const review = reviewPair({ station, model, threshold, inventory, confirm: decision === 'confirm' });
  const state = { station, model, threshold, inventory, review };
  return <Bench>
    <PlotStage formula="do these records describe one pump?" status={review.outcome === 'conflict' ? 'merge blocked' : review.outcome} tone={review.outcome === 'conflict' ? 'danger' : review.confirmed ? 'success' : 'primary'}>
      <PairDrawing {...state} />
    </PlotStage>
    <ControlGroup title="Evidence and rule">
      <ChipToggle label="Same station" checked={station} onChange={setStation} />
      <ChipToggle label="Same model" checked={model} onChange={setModel} />
      <Slider name="Lowest score accepted" min={0.3} max={1} step={0.1} value={threshold} format={value => value.toFixed(2)} onChange={value => setThreshold(Math.round(value * 10) / 10)} />
      <Segmented label="Inventory evidence" value={inventory} onChange={value => { setInventory(value); setDecision('separate'); }} options={[['missing', 'Missing'], ['same', 'Same key'], ['conflicting', 'Different keys']]} />
      {review.canConfirm && <Segmented label="Identity decision" value={decision} onChange={setDecision} options={[['separate', 'Keep separate'], ['confirm', 'Confirm same pump']]} />}
    </ControlGroup>
    <Result items={[['Source records kept', 2], ['Pumps in the graph', review.rows.length], ['Score', review.score.toFixed(2)]]}>{explain(state)}</Result>
    <QueryText query={projectedQueries.candidates} project={language => candidateProjection(review.candidates, language)}
      note="This query lists the two candidates as they were submitted. It returns the same two rows after a merge is confirmed." />
  </Bench>;
}
