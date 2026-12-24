import React, { useState } from 'react';
import { secondOrderStep, stepMeasures } from './plants.js';
import { Arrow, ControlGroup, Curve, Drawing, FigurePlot, inUnit, Label, Legend, Metrics, PlotStage, samples, Slider, tone } from './LabParts.jsx';

const seconds = 10;

function SecondOrderPlot({ zeta, natural, measures }) {
  const { peak, settled } = measures;
  return <Drawing height={260} maxWidth={620} label={`Step response with damping ratio ${zeta.toFixed(1)} and natural frequency ${natural.toFixed(1)} radians per second.`}>
    {width => <FigurePlot x={44} y={32} w={width - 60} h={176} xDomain={[0, seconds]} yDomain={[0, 1.8]} xTicks={[0, 2, 4, 6, 8, 10]} yTicks={[0, 1]} yLabel="Share of the final value" xLabel="Time (s)">{(px, py) => <>
      <rect x={px(0)} y={py(1.02)} width={px(seconds) - px(0)} height={py(0.98) - py(1.02)} fill={tone.sensed} fillOpacity=".4" />
      <line x1={px(0)} x2={px(seconds)} y1={py(1)} y2={py(1)} stroke={tone.wanted} strokeWidth="1.8" strokeDasharray="6 4" />
      <Curve points={samples(t => secondOrderStep(zeta, natural, t), 0, seconds, 400)} px={px} py={py} width={3} />
      {peak && peak.value > 1.05 && <>
        <Arrow x1={px(peak.time)} y1={py(1)} x2={px(peak.time)} y2={py(peak.value)} color={tone.fault} width={2.2} doubleEnded head={6} />
        <Label x={px(peak.time) + 10} y={py(1.64)} anchor="start" size={13} tone={tone.fault}>{`overshoot ${((peak.value - 1) * 100).toFixed(0)}%`}</Label>
      </>}
      {settled <= seconds && <>
        <line x1={px(settled)} x2={px(settled)} y1={py(0)} y2={py(1)} stroke={tone.sensed} strokeWidth="2" strokeDasharray="5 4" />
        <Label x={px(settled) + (settled > 5 ? -8 : 8)} y={py(0.16)} anchor={settled > 5 ? 'end' : 'start'} size={13} tone={tone.sensed}>settled</Label>
      </>}
    </>}</FigurePlot>}
  </Drawing>;
}

export default function SecondOrder() {
  const [zeta, setZeta] = useState(0.5);
  const [natural, setNatural] = useState(2);
  const measures = stepMeasures(zeta, natural);
  return <>
    <PlotStage formula="a second-order system after a step" status={zeta < 1 ? 'overshoots' : 'no overshoot'} tone={zeta < 1 ? 'signal' : 'success'}><SecondOrderPlot {...{ zeta, natural, measures }} /></PlotStage>
    <Legend items={[['Response', tone.body], ['Final value', tone.wanted, 'dashed'], ['Within 2%, and settling time', tone.sensed]]} />
    <ControlGroup title="Second-order system">
      <Slider name="Damping ratio" value={zeta} min={0.2} max={2} step={0.1} onChange={setZeta} format={value => value.toFixed(1)} />
      <Slider name="Natural frequency" value={natural} min={1} max={4} step={0.5} onChange={setNatural} format={inUnit('rad/s', 1)} />
    </ControlGroup>
    <Metrics items={[
      ['Overshoot', measures.peak ? `${((measures.peak.value - 1) * 100).toFixed(1)}%` : 'none'],
      ['Time to settle within 2%', inUnit('s', 1)(measures.settled)],
      ['Ringing frequency', measures.damped ? inUnit('rad/s')(measures.damped) : 'does not ring'],
    ]} />
  </>;
}
