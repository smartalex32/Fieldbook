import React, { useState } from 'react';
import { PolePlane } from '../figures/spectra.jsx';
import { poleSequence } from './models.js';
import { c, ControlGroup, Drawing, FigurePlot, Lab, Legend, Mark, Metrics, num, PlotStage, roundAxis, Segmented, Slider, StagePair, Stems, tone } from './LabParts.jsx';

export default function PoleLab() {
  const [pole, setPole] = useState(0.5);
  const [side, setSide] = useState('causal');
  const backwards = side === 'left';
  const { points, stable, total } = poleSequence(pole, 8, backwards);
  const [top, ticks] = roundAxis(Math.max(...points.map(([, value]) => Math.abs(value))));
  const sign = backwards ? -1 : 1;
  return <Lab caption="The shaded part of the plane is the region where the sum settles. The response is stable when that region contains the solid circle of radius 1. The chart shows the first eight values of the response, and its scale follows the largest one.">
    <StagePair>
      <PlotStage formula="H(z) = 1 / (1 − a z⁻¹)" status={stable ? 'stable' : 'not stable'} tone={stable ? 'success' : 'danger'}><Drawing height={270} maxWidth={440} label={`Pole at ${pole}. The region is ${backwards ? 'inside' : 'outside'} its circle and ${stable ? 'contains' : 'does not contain'} the unit circle.`}>
        {width => { const reach = Math.min(124, width / 2 - 8); return <><PolePlane x={width / 2} y={135} unit={reach / 2.1} pole={pole} reach={reach} backwards={backwards} /></>; }}
      </Drawing></PlotStage>
      <PlotStage formula={backwards ? 'runs into earlier indices' : 'runs forwards from index 0'}><Drawing height={270} maxWidth={440} label={`Response values ${points.slice(0, 4).map(([, value]) => num(value, 3)).join(', ')}.`}>
        {width => <FigurePlot x={48} y={34} w={width - 62} h={184} xDomain={[-8.6, 7.6]} yDomain={backwards ? [-top, 0] : [0, top]} xTicks={[-8, -4, 0, 4]} yTicks={ticks.map(tick => tick * sign)} yLabel="Response" xLabel="Index n">{(px, py) => <><path d={`M${px(0)} ${py(0)}V${py(sign * top)}`} stroke={c.muted} strokeWidth="1.4" strokeDasharray="3 4" /><Stems points={points} px={px} py={py} tone={stable ? tone.weights : tone.unwanted} r={5} width={2.8} /><Mark x={px(backwards ? 3.8 : -4.4)} y={py(sign * top / 2)} color={c.muted}>zero here</Mark></>}</FigurePlot>}
      </Drawing></PlotStage>
    </StagePair>
    <Legend items={[['Region where the sum settles', tone.reference, 'band'], ['Circle of radius 1', c.ink], ['Circle through the pole', tone.weights, 'dashed']]} />
    <ControlGroup title="Pole and direction">
      <Slider name="Pole a" value={pole} min={0.4} max={1.8} step={0.1} format={value => value.toFixed(1)} onChange={setPole} />
      <Segmented label="Response" value={side} options={[['causal', 'causal'], ['left', 'left-sided']]} onChange={setSide} />
    </ControlGroup>
    <Metrics items={[['Region of convergence', `|z| ${backwards ? '<' : '>'} ${pole.toFixed(1)}`], ['Each value is the last times', num(backwards ? 1 / pole : pole)], ['Sum of all the sizes', stable ? num(total) : 'no finite sum']]} />
  </Lab>;
}
