import React, { useState } from 'react';
import { bayPosterior } from './fusion.js';
import { c, ControlGroup, Drawing, Lab, Label, Legend, Metrics, PlotStage, Segmented, Slider, StagePair, tone } from './LabParts.jsx';

const percent = value => `${Math.round(value * 100)}%`;

function Mosaic({ priorB, likelihood, says }) {
  return <Drawing height={270} maxWidth={440} label={`All visits split by bay. The filled part shows how often the reader says ${says} at each bay.`}>
    {width => {
      const [x0, w, y0, h] = [16, width - 32, 44, 168];
      const split = x0 + w * (1 - priorB);
      const part = (x, span, share, color, name) => span > 0.5 && <g>
        <rect x={x} y={y0} width={span} height={h} fill={color} fillOpacity=".1" stroke={color} strokeWidth="2" />
        <rect x={x} y={y0 + h * (1 - share)} width={span} height={h * share} fill={color} fillOpacity=".6" />
        <Label x={Math.max(x0 + 24, Math.min(x0 + w - 24, x + span / 2))} y={32} size={13} tone={color}>{name}</Label>
      </g>;
      return <>
        {part(x0, split - x0, likelihood[0], tone.before, 'bay A')}{part(split, x0 + w - split, likelihood[1], tone.truth, 'bay B')}
        <Label x={width / 2} y={234} size={13}>width: how often it parks there</Label><Label x={width / 2} y={254} size={13}>{`filled: the reader says ${says}`}</Label>
      </>;
    }}
  </Drawing>;
}

function Share({ products, posterior, says }) {
  return <Drawing height={270} maxWidth={440} label={posterior ? `After the reader says ${says}, bay A has probability ${percent(posterior[0])} and bay B ${percent(posterior[1])}.` : 'The reader never gives this label.'}>
    {width => {
      const [x0, w] = [16, width - 32];
      if (!posterior) return <Label x={width / 2} y={130} size={14}>this label cannot occur</Label>;
      const cut = x0 + w * posterior[0];
      return <>
        <Label x={16} y={36} anchor="start" size={13}>filled areas only</Label>
        {[[tone.before, products[0], 'A'], [tone.truth, products[1], 'B']].map(([color, value, name], k) => <g key={name}>
          <rect x="44" y={50 + k * 34} width={Math.max(1, value * (width - 120))} height="22" fill={color} fillOpacity=".6" stroke={color} strokeWidth="1.8" /><Label x={26} y={66 + k * 34} size={13} tone={color}>{name}</Label>
          <Label x={50 + value * (width - 120)} y={66 + k * 34} anchor="start" size={13} mono>{value.toFixed(3)}</Label>
        </g>)}
        <Label x={16} y={152} anchor="start" size={13}>stretched to fill 100%</Label>
        <rect x={x0} y="164" width={cut - x0} height="46" fill={tone.before} fillOpacity=".6" stroke={tone.before} strokeWidth="2" /><rect x={cut} y="164" width={x0 + w - cut} height="46" fill={tone.truth} fillOpacity=".6" stroke={tone.truth} strokeWidth="2" />
        <Label x={16} y={234} anchor="start" size={14} tone={tone.before}>{`A ${percent(posterior[0])}`}</Label><Label x={width - 16} y={234} anchor="end" size={14} tone={tone.truth}>{`B ${percent(posterior[1])}`}</Label>
        <path d={`M${width / 2} 160V214`} stroke={c.ink} strokeWidth="1.6" strokeDasharray="4 3" /><Label x={width / 2} y={254} size={13} tone={c.muted}>dashed: 50%</Label>
      </>;
    }}
  </Drawing>;
}

const choose = ([a, b]) => Math.abs(a - b) < 1e-9 ? 'Tie' : a > b ? 'Bay A' : 'Bay B';

export default function BaysLab() {
  const [priorB, setPriorB] = useState(0.1);
  const [rightAtB, setRightAtB] = useState(0.8);
  const [wrongAtA, setWrongAtA] = useState(0.1);
  const [says, setSays] = useState('B');
  const { likelihood, products, posterior } = bayPosterior({ priorB, rightAtB, wrongAtA, says });
  return <Lab caption="Each filled area is a prior multiplied by a likelihood. When bay A is much wider, even a small error rate there can produce as many B labels as the few real visits to B. Dividing by the total filled area turns the two areas into probabilities.">
    <StagePair>
      <PlotStage formula="prior × likelihood"><Mosaic {...{ priorB, likelihood, says }} /></PlotStage>
      <PlotStage formula="posterior"><Share {...{ products, posterior, says }} /></PlotStage>
    </StagePair>
    <Segmented label="The reader says" value={says} onChange={setSays} options={[['B', 'Bay B'], ['A', 'Bay A']]} />
    <Legend items={[['Bay A', tone.before], ['Bay B', tone.truth]]} />
    <ControlGroup title="Cart and reader">
      <Slider name="Visits to bay B" value={priorB} min={0} max={0.9} step={0.05} onChange={setPriorB} format={percent} />
      <Slider name="Says B when at B" value={rightAtB} min={0.05} max={1} step={0.05} onChange={setRightAtB} format={percent} />
      <Slider name="Says B when at A" value={wrongAtA} min={0} max={0.95} step={0.05} onChange={setWrongAtA} format={percent} />
    </ControlGroup>
    <Metrics items={[['Posterior of B', posterior ? posterior[1].toFixed(3) : 'Not defined'], ['Best fit to the reading', choose(likelihood)], ['Most probable bay', posterior ? choose(posterior) : 'Not defined']]} />
  </Lab>;
}
