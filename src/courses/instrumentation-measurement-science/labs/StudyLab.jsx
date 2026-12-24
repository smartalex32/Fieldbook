import React, { useState } from 'react';
import { operatorStudy, studyOrders } from './models.js';
import { c, ControlGroup, Curve, Dots, Drawing, FigurePlot, inUnit, Lab, Label, Legend, Mark, Metrics, PlotStage, Segmented, show, Slider, StagePair, tone } from './LabParts.jsx';

function Day({ readings, drift }) {
  return <Drawing height={250} maxWidth={460} label={`Eight readings in the order ${readings.map(r => r.operator).join(', ')}.`}>{width => <FigurePlot x={48} y={36} w={width - 66} h={150} xDomain={[-0.5, 7.5]} yDomain={[19.9, 21.1]} xTicks={[]} yTicks={[[20, '20.0'], [20.5, '20.5'], [21, '21.0']]} yLabel="Reading (°C)">{(px, py) => <>
    <Curve points={[[0, 20], [7, 20 + drift]]} px={px} py={py} tone={tone.limit} dash="6 4" />
    <Dots points={readings.filter(r => r.operator === 'A').map(r => [px(r.index), py(r.value)])} r={6} /><Dots points={readings.filter(r => r.operator === 'B').map(r => [px(r.index), py(r.value)])} r={6} open />
    {readings.map(r => <Label key={r.index} x={px(r.index)} y={208} size={14}>{r.operator}</Label>)}<Mark x={px(1.5)} y={232}>morning</Mark><Mark x={px(5.5)} y={232}>afternoon</Mark></>}</FigurePlot>}</Drawing>;
}

function Answer({ study, trueGap }) {
  return <Drawing height={250} maxWidth={420} label={`The study estimates ${show(study.estimate, 2)} degrees. The true gap is ${show(trueGap, 2)}.`}>{width => { const x = v => 70 + v * (width - 100) / 0.9; const bar = (y, name, value, color) => <g><Mark x={16} y={y - 24} anchor="start">{name}</Mark><rect x={x(0)} y={y - 12} width={Math.max(0, x(value) - x(0))} height="24" rx="3" fill={color} fillOpacity=".4" stroke={color} strokeWidth="1.8" /><path d={`M${x(0)} ${y - 16}v32`} stroke={c.axis} strokeWidth="1.8" /><Mark x={x(0) - 8} y={y + 5} anchor="end">{show(value, 2)}</Mark></g>; const wrong = study.estimate - trueGap;
    return <>{bar(64, 'true gap between B and A', trueGap, tone.truth)}{bar(130, 'gap found by the study', study.estimate, tone.reading)}{bar(196, 'part caused by the warm-up', wrong, tone.fault)}<Mark x={width / 2} y={236}>all in °C</Mark></>; }}</Drawing>;
}

export default function StudyLab() {
  const [order, setOrder] = useState('separate');
  const [trueGap, setTrueGap] = useState(0.2);
  const [drift, setDrift] = useState(0.4);
  const study = operatorStudy({ order, trueGap, drift });
  const wrong = Math.abs(study.estimate - trueGap) > 0.005;
  return <Lab caption="Two operators read the same 20 °C reference. Any warm-up of the equipment is steady through the day and adds to every reading. The readings have no random scatter here, so that you can see the effect of the order alone.">
    <StagePair>
      <PlotStage formula={`order ${studyOrders[order]}`}><Day readings={study.readings} drift={drift} /></PlotStage>
      <PlotStage formula="what the study says" status={wrong ? 'mixed up' : 'separated'} tone={wrong ? 'warning' : 'primary'}><Answer study={study} trueGap={trueGap} /></PlotStage>
    </StagePair>
    <Legend items={[['Operator A', tone.reading, 'dot'], ['Operator B, open circle', tone.reading, 'dotted'], ['Warm-up', tone.limit, 'dashed']]} />
    <ControlGroup title="Plan and hidden effects">
      <Segmented label="Order of the readings" value={order} onChange={setOrder} options={[['separate', 'A, then B'], ['mixed', 'Mixed']]} />
      <Slider name="True gap" value={trueGap} min={0} max={0.4} step={0.05} format={inUnit('°C', 2)} onChange={setTrueGap} />
      <Slider name="Warm-up during the day" value={drift} min={0} max={0.6} step={0.05} format={inUnit('°C', 2)} onChange={setDrift} />
    </ControlGroup>
    <Metrics items={[['Mean of A', show(study.meanA, 2, '°C')], ['Mean of B', show(study.meanB, 2, '°C')], ['Estimated gap', show(study.estimate, 2, '°C')]]} />
  </Lab>;
}
