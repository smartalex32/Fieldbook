import React, { useState } from 'react';
import { fuseEstimates, normalDensity } from './evidence.js';
import {
  c, ChipToggle, ControlGroup, Curve, Drawing, FigurePlot, inUnit, Lab, Label, Legend, Metrics, PlotStage, RoverTop, samples, Slider, tone,
} from './LabParts.jsx';

const wheels = 1;
const gate = 3;

function Estimates({ wheelSpread, landmark, landmarkSpread, fused }) {
  const rows = [[wheels, wheelSpread, tone.body, 2.6], [landmark, landmarkSpread, tone.sensed, 2.6, '6 4'], [fused.mean, fused.spread, tone.shoulder, 3.6]];
  const top = Math.max(...rows.map(([mean, spread]) => normalDensity(mean, mean, spread))) * 1.08;
  return <Drawing height={316} maxWidth={620} label={`Wheels say 1.00 m, the landmark says ${inUnit('m')(landmark)} and the fused estimate is ${inUnit('m')(fused.mean)}.`}>
    {width => <FigurePlot x={16} y={14} w={width - 32} h={176} xDomain={[0, 2.4]} yDomain={[0, top]} xTicks={[0, 0.5, 1, 1.5, 2]}>
      {(px, py) => <>
        {rows.map(([mean, spread, color, lineWidth, dash], index) => <g key={index}>
          <Curve points={samples(x => normalDensity(x, mean, spread), 0, 2.4, 240)} px={px} py={py} tone={color} width={lineWidth} dash={dash} />
        </g>)}
        <line x1="8" x2={width - 8} y1="272" y2="272" stroke={tone.world} strokeWidth="2" />
        <RoverTop x={px(fused.mean)} y={250} scale={0.62} />
        {rows.map(([mean, spread, color], index) => <g key={index}>
          <line x1={px(Math.max(0, mean - spread))} x2={px(Math.min(2.4, mean + spread))} y1={284 + index * 11} y2={284 + index * 11} stroke={color} strokeWidth="5" strokeLinecap="round" />
          <circle cx={px(mean)} cy={284 + index * 11} r="4.4" fill={c.plot} stroke={color} strokeWidth="2" />
        </g>)}
        <Label x={px(1.2)} y={226} size={13}>Distance along the route (m)</Label>
      </>}
    </FigurePlot>}
  </Drawing>;
}

export default function FusionLab() {
  const [wheelSpread, setWheelSpread] = useState(0.3);
  const [landmark, setLandmark] = useState(1.3);
  const [landmarkSpread, setLandmarkSpread] = useState(0.1);
  const [twice, setTwice] = useState(false);
  const once = fuseEstimates([wheels, wheelSpread], [landmark, landmarkSpread]);
  const fused = twice ? fuseEstimates([once.mean, once.spread], [landmark, landmarkSpread]) : once;
  const share = 1 - (fused.spread / wheelSpread) ** 2;
  const odd = once.surprise > gate;
  return <Lab caption="Each bell shape is one estimate of how far the rover has travelled. Narrow means precise. The bars under the road show one standard deviation either side. Move the landmark far away and the calculation still returns a confident answer, so check the disagreement first.">
    <PlotStage formula="two estimates and their combination" status={odd ? 'surprising: check first' : 'consistent'} tone={odd ? 'danger' : 'success'}>
      <Estimates wheelSpread={wheelSpread} landmark={landmark} landmarkSpread={landmarkSpread} fused={fused} />
    </PlotStage>
    <Legend items={[['Wheels', tone.body], ['Landmark', tone.sensed, 'dashed'], ['Combined', tone.shoulder]]} />
    <ControlGroup title="Estimates">
      <Slider name="Wheel uncertainty" value={wheelSpread} min={0.1} max={0.5} step={0.05} onChange={setWheelSpread} format={inUnit('m')} />
      <Slider name="Landmark estimate" value={landmark} min={0.4} max={2} step={0.05} onChange={setLandmark} format={inUnit('m')} />
      <Slider name="Landmark uncertainty" value={landmarkSpread} min={0.05} max={0.5} step={0.05} onChange={setLandmarkSpread} format={inUnit('m')} />
    </ControlGroup>
    <ChipToggle label="Wrongly count the landmark twice" checked={twice} onChange={setTwice} />
    <Metrics items={[
      ['Combined estimate', inUnit('m', 3)(fused.mean)], ['Combined uncertainty', inUnit('m', 3)(fused.spread)],
      ['Weight on the landmark', `${(share * 100).toFixed(0)}%`], ['Disagreement', `${once.surprise.toFixed(2)} standard deviations`],
    ]} />
  </Lab>;
}
