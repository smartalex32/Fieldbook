import React, { useState } from 'react';
import { ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Arrow, c, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { Note, tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { offsetCase, offsetScores } from './search-models.js';

function OffsetDrawing({ relation, scores }) {
  return <Drawing height={278} maxWidth={520} label={`The model points at (${scores.prediction.join(', ')}). Test17 is ${scores.recorded.toFixed(2)} away, Test22 is ${scores.other.toFixed(2)} away.`}>
    {width => {
      const scale = Math.min(52, (width - 44) / 5.2);
      const left = (width - scale * 5) / 2 + 8;
      const at = ([x, y]) => [left + x * scale, 24 + (4 - y) * scale];
      const base = 24 + 4 * scale;
      const aim = at(scores.prediction);
      const start = at(offsetCase.start);
      const ends = [['Test17', offsetCase.recorded, scores.recorded, tone.test], ['Test22', offsetCase.other, scores.other, c.axis]];
      return <>
        {[0, 1, 2, 3, 4, 5].map(x => <g key={'x' + x}><path d={`M${left + x * scale} 24V${base}`} stroke={x ? c.line : c.axis} /><Note x={left + x * scale} y={base + 18}>{x}</Note></g>)}
        {[0, 1, 2, 3, 4].map(y => <g key={'y' + y}><path d={`M${left} ${24 + y * scale}H${left + 5 * scale}`} stroke={y < 4 ? c.line : c.axis} />{y < 4 && <Note x={left - 8} y={29 + y * scale} anchor="end">{4 - y}</Note>}</g>)}
        {ends.map(([name, end, , colour]) => { const [x, y] = at(end); return <line key={name} x1={aim[0]} y1={aim[1]} x2={x} y2={y} stroke={colour} strokeWidth="2.4" strokeDasharray="5 4" />; })}
        {Math.hypot(...relation) > 0 && <Arrow x1={start[0]} y1={start[1]} x2={aim[0]} y2={aim[1]} color={tone.derived} width={3.2} />}
        <circle cx={start[0]} cy={start[1]} r="8" fill={tone.thing} /><Label x={start[0]} y={base + 36} size={13}>Pump17</Label>
        {ends.map(([name, end, , colour]) => { const [x, y] = at(end); return <g key={name}><circle cx={x} cy={y} r="8" fill={colour} /><Label x={x} y={y + 24} size={13}>{name}</Label></g>; })}
        <circle cx={aim[0]} cy={aim[1]} r="5" fill={c.plot} stroke={tone.derived} strokeWidth="3" />
      </>;
    }}
  </Drawing>;
}

function explain({ recorded, other, shortfall }) {
  if (recorded === 0) return 'The step lands exactly on Test17, the recorded run. Test22 is still not proved wrong. It only scores worse.';
  if (Math.abs(recorded - other) < 1e-9) return 'Both runs are equally far away, so the score cannot choose.';
  if (recorded > other) return 'The model points closer to Test22. It would propose the wrong run.';
  return shortfall > 0 ? 'Test17 is closer, but by less than the margin of 1. Training would go on.' : 'Test17 is closer by at least 1. This pair gives the training nothing more to correct.';
}

const format = value => value.toFixed(1);

export default function OffsetLab() {
  const [across, setAcross] = useState(2);
  const [up, setUp] = useState(0);
  const scores = offsetScores([across, up]);
  const wrong = scores.recorded > scores.other;
  return <Bench>
    <PlotStage formula="Pump17 + hasTest = ?" status={wrong ? 'closer to Test22' : scores.recorded === scores.other ? 'a tie' : 'closer to Test17'} tone={wrong ? 'danger' : scores.shortfall ? 'primary' : 'success'}>
      <OffsetDrawing relation={[across, up]} scores={scores} />
    </PlotStage>
    <ControlGroup title="The step for hasTest">
      <Slider name="Step across" min={-1} max={3} step={0.5} value={across} format={format} onChange={setAcross} />
      <Slider name="Step up" min={0} max={4} step={0.5} value={up} format={format} onChange={setUp} />
    </ControlGroup>
    <Result items={[['Distance to Test17', scores.recorded.toFixed(2)], ['Distance to Test22', scores.other.toFixed(2)], ['Short of the margin by', scores.shortfall.toFixed(2)]]}>{explain(scores)}</Result>
  </Bench>;
}
