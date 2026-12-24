import React, { useState } from 'react';
import { dragTangent } from './plants.js';
import { c, ControlGroup, Curve, Drawing, FigurePlot, inUnit, Lab, Label, Legend, Metrics, PlotStage, samples, Slider, tone } from './LabParts.jsx';

const coefficient = 3;

function DragCurve({ speed, change, tangent }) {
  return <Drawing height={320} maxWidth={620} label={`Drag against speed with a straight line touching the curve at ${speed.toFixed(1)} metres per second.`}>
    {width => <FigurePlot x={48} y={32} w={width - 66} h={236} xDomain={[0, 4.2]} yDomain={[-12, 54]} xTicks={[0, 1, 2, 3, 4]} yTicks={[0, 20, 40]} yLabel="Drag (N)" xLabel="Speed (m/s)">{(px, py) => {
      const end = speed + change;
      const line = v => tangent.force + tangent.slope * (v - speed);
      const real = coefficient * end * Math.abs(end);
      const reach = [Math.max(0, tangent.slope ? speed - (tangent.force + 12) / tangent.slope : 0), Math.min(4.2, tangent.slope ? speed + (54 - tangent.force) / tangent.slope : 4.2)];
      return <>
        <Curve points={samples(v => coefficient * v * v, 0, 4.2)} px={px} py={py} width={3} />
        <Curve points={reach.map(v => [v, line(v)])} px={px} py={py} tone={tone.wanted} dash="8 4" />
        {change !== 0 && <>
          <line x1={px(end)} x2={px(end)} y1={py(0)} y2={py(Math.max(real, line(end)))} stroke={tone.world} strokeWidth="1.4" strokeDasharray="3 4" />
          <line x1={px(end)} x2={px(end)} y1={py(real)} y2={py(line(end))} stroke={tone.fault} strokeWidth="6" />
          <circle cx={px(end)} cy={py(real)} r="5" fill={tone.body} /><circle cx={px(end)} cy={py(line(end))} r="5" fill={c.plot} stroke={tone.wanted} strokeWidth="2.6" />
          <Label x={px(0.1)} y={52} anchor="start" size={13} tone={tone.fault}>{`gap ${inUnit('N')(real - line(end))}`}</Label>
        </>}
        <circle cx={px(speed)} cy={py(tangent.force)} r="6" fill={c.ink} stroke={c.plot} strokeWidth="2" />
      </>;
    }}</FigurePlot>}
  </Drawing>;
}

export default function SlopeLab() {
  const [speed, setSpeed] = useState(2);
  const [change, setChange] = useState(0.5);
  const tangent = dragTangent(coefficient, speed, change);
  return <Lab caption="The dashed line touches the curve at the operating point, which has the largest dot, and has the same slope there. Close to that dot the two agree well. Farther away the curve bends off and the gap grows quickly.">
    <PlotStage formula="drag = 3v², and its straight-line model"><DragCurve {...{ speed, change, tangent }} /></PlotStage>
    <Legend items={[['Real drag', tone.body], ['Straight-line model', tone.wanted, 'dashed'], ['Gap', tone.fault]]} />
    <ControlGroup title="Operating point">
      <Slider name="Operating speed" value={speed} min={0.5} max={3} step={0.1} onChange={setSpeed} format={inUnit('m/s', 1)} />
      <Slider name="Change in speed" value={change} min={-0.5} max={1} step={0.1} onChange={setChange} format={inUnit('m/s', 1)} />
    </ControlGroup>
    <Metrics items={[['Local slope', inUnit('N·s/m', 1)(tangent.slope)], ['Predicted change in drag', inUnit('N')(tangent.predicted)], ['Real change in drag', inUnit('N')(tangent.actual)]]} />
  </Lab>;
}
