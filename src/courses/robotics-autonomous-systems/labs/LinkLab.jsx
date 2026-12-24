import React, { useState } from 'react';
import { linkFrame, radians } from './geometry.js';
import { angleText, Arrow, c, ControlGroup, Drawing, inUnit, Lab, Label, Legend, Metrics, PlotStage, pointText, Slider, tone } from './LabParts.jsx';

const add = (point, axis, size) => point.map((value, index) => value + axis[index] * size);

function Frames({ theta, d, a, alpha }) {
  const next = linkFrame(radians(theta), d, a, radians(alpha));
  return <Drawing height={340} maxWidth={560} label={`The new frame sits at ${pointText(next.origin)}.`}>
    {(width, height) => {
      const s = Math.min(190, width / 2 / 0.98);
      const [ox, oy] = [width / 2, height * 0.62];
      const p = ([x, y, z]) => [ox + (0.85 * x + 0.5 * y) * s, oy + (0.3 * x - 0.4 * y - z) * s];
      const line = (from, to, props) => <line x1={p(from)[0]} y1={p(from)[1]} x2={p(to)[0]} y2={p(to)[1]} {...props} />;
      const arrow = (from, to, color, width, dashed) => <Arrow x1={p(from)[0]} y1={p(from)[1]} x2={p(to)[0]} y2={p(to)[1]} color={color} width={width} dashed={dashed} />;
      const lifted = [0, 0, d];
      const ring = (from, axisA, axisB, end, size) => 'M' + Array.from({ length: 25 }, (_, index) => {
        const angle = end * index / 24;
        return p(add(add(from, axisA, size * Math.cos(angle)), axisB, size * Math.sin(angle))).map(value => value.toFixed(1)).join(' ');
      }).join('L');
      return <>
        <path d={ring([0, 0, 0], [1, 0, 0], [0, 1, 0], 2 * Math.PI, 0.6)} fill={tone.world} fillOpacity=".08" stroke={tone.world} strokeWidth="1.4" strokeDasharray="4 4" />
        {arrow([0, 0, 0], [0.32, 0, 0], tone.shoulder, 2)}{arrow([0, 0, 0], [0, 0, 0.6], tone.shoulder, 2)}
        <Label x={p([0, 0, 0.6])[0] - 14} y={p([0, 0, 0.6])[1] + 4} size={13} tone={tone.shoulder}>z₀</Label>
        <Label x={p([0.32, 0, 0])[0] - 4} y={p([0.32, 0, 0])[1] + 18} size={13} tone={tone.shoulder}>x₀</Label>
        <path d={ring(lifted, [1, 0, 0], [0, 1, 0], radians(theta), 0.2)} fill="none" stroke={tone.wanted} strokeWidth="2.6" />
        {d > 0.01 && line([0, 0, 0], lifted, { stroke: tone.wanted, strokeWidth: 6, strokeLinecap: 'round' })}
        {line(lifted, next.origin, { stroke: tone.body, strokeWidth: 7, strokeLinecap: 'round' })}
        <path d={ring(next.origin, [0, 0, 1], [Math.sin(radians(theta)), -Math.cos(radians(theta)), 0], radians(alpha), 0.17)} fill="none" stroke={tone.body} strokeWidth="2.4" />
        {line(next.origin, add(next.origin, [0, 0, 1], 0.28), { stroke: tone.world, strokeWidth: 1.6, strokeDasharray: '4 3' })}
        {arrow(next.origin, add(next.origin, next.x, 0.24), tone.elbow, 2.6)}{arrow(next.origin, add(next.origin, next.z, 0.3), tone.elbow, 2.6)}
        <circle cx={p([0, 0, 0])[0]} cy={p([0, 0, 0])[1]} r="5" fill={tone.shoulder} />
        <circle cx={p(next.origin)[0]} cy={p(next.origin)[1]} r="6" fill={tone.elbow} stroke={c.plot} strokeWidth="2" />
      </>;
    }}
  </Drawing>;
}

export default function LinkLab() {
  const [theta, setTheta] = useState(60);
  const [d, setD] = useState(0.2);
  const [a, setA] = useState(0.6);
  const [alpha, setAlpha] = useState(-40);
  const next = linkFrame(radians(theta), d, a, radians(alpha));
  return <Lab caption="Start with all four values at zero and change them in order: turn θ, slide d, go across a, twist α. Each slider moves one part of the drawing. The dashed ring lies on the floor and has a radius of 0.6 m.">
    <PlotStage formula="turn θ, slide d, go across a, twist α"><Frames theta={theta} d={d} a={a} alpha={alpha} /></PlotStage>
    <Legend items={[['First frame', tone.shoulder], ['θ and d, about and along z₀', tone.wanted], ['a and α, along and about the new x', tone.body], ['New frame', tone.elbow]]} />
    <ControlGroup title="One table row">
      <Slider name="Joint angle θ" value={theta} min={-180} max={180} step={5} onChange={setTheta} format={angleText} />
      <Slider name="Offset d" value={d} min={0} max={0.4} step={0.05} onChange={setD} format={inUnit('m')} />
      <Slider name="Length a" value={a} min={0} max={0.6} step={0.05} onChange={setA} format={inUnit('m')} />
      <Slider name="Twist α" value={alpha} min={-90} max={90} step={5} onChange={setAlpha} format={angleText} />
    </ControlGroup>
    <Metrics items={[['New origin (x, y, z)', pointText(next.origin)], ['Direction of the new z axis', pointText(next.z).replace(' m', '')]]} />
  </Lab>;
}
