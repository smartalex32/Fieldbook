import React, { useState } from 'react';
import { modeMotion } from './plants.js';
import { c, ControlGroup, Curve, Drawing, FigurePlot, inUnit, Lab, Label, Metrics, PlotStage, samples, Slider, StagePair, tone } from './LabParts.jsx';

const seconds = 6;
const cap = 2.4;

function PoleMap({ sigma, omega, color }) {
  return <Drawing height={280} maxWidth={430} label={`Pole map. Poles at ${sigma.toFixed(1)} plus and minus ${omega.toFixed(1)} j.`}>
    {width => {
      const s = Math.min(44, (width - 40) / 5.6);
      const sy = 18;
      const [ox, oy] = [width / 2 + s * 1.2, 144];
      const poles = omega === 0 ? [0] : [omega, -omega];
      return <>
        <rect x="6" y="28" width={ox - 6} height="232" fill={tone.sensed} fillOpacity=".1" /><rect x={ox} y="28" width={width - 6 - ox} height="232" fill={tone.fault} fillOpacity=".1" />
        <Label x={8} y={19} anchor="start" size={13} tone={tone.sensed}>fades</Label><Label x={width - 8} y={19} anchor="end" size={13} tone={tone.fault}>grows</Label>
        <path d={`M6 ${oy}H${width - 6}M${ox} 28V260`} stroke={tone.world} strokeWidth="1.8" />
        {[-3, -2, -1, 1].map(v => <g key={v}><line x1={ox + v * s} x2={ox + v * s} y1={oy - 4} y2={oy + 4} stroke={tone.world} strokeWidth="1.6" /><Label x={ox + v * s} y={oy + 20} size={13} tone={c.muted} mono>{String(v).replace('-', '−')}</Label></g>)}
        {[-6, -3, 3, 6].map(v => <g key={v}><line x1={ox - 4} x2={ox + 4} y1={oy - v * sy} y2={oy - v * sy} stroke={tone.world} strokeWidth="1.6" /><Label x={width - 10} y={oy - v * sy + 5} anchor="end" size={13} tone={c.muted} mono>{`${v < 0 ? '−' : ''}${Math.abs(v)}j`}</Label></g>)}
        {poles.map(w => <g key={w}>
          {omega > 0 && <line x1={ox} x2={ox + sigma * s} y1={oy - w * sy} y2={oy - w * sy} stroke={color} strokeWidth="1.4" strokeDasharray="4 4" />}
          <path d={`M${ox + sigma * s - 8} ${oy - w * sy - 8}l16 16M${ox + sigma * s + 8} ${oy - w * sy - 8}l-16 16`} stroke={color} strokeWidth="3.6" strokeLinecap="round" />
        </g>)}
      </>;
    }}
  </Drawing>;
}

function Motion({ sigma, omega, color }) {
  const motion = t => modeMotion(sigma, omega, t);
  const stop = sigma > 0 ? Math.min(seconds, Math.log(cap) / sigma) : seconds;
  return <Drawing height={280} maxWidth={430} label="The motion this mode causes after a push, over six seconds.">
    {width => <FigurePlot x={40} y={32} w={width - 56} h={196} xDomain={[0, seconds]} yDomain={[-cap, cap]} xTicks={[0, 2, 4, 6]} yTicks={[-1, 0, 1]} yLabel="Size of the motion" xLabel="Time (s)">{(px, py) => <>
      <line x1={px(0)} x2={px(seconds)} y1={py(0)} y2={py(0)} stroke={tone.world} strokeWidth="1.6" />
      {omega > 0 && [1, -1].map(side => <Curve key={side} points={samples(t => side * Math.exp(sigma * t), 0, stop)} px={px} py={py} tone={c.muted} dash="4 5" width={1.8} />)}
      <Curve points={samples(motion, 0, stop, 260)} px={px} py={py} tone={color} width={3} />
    </>}</FigurePlot>}
  </Drawing>;
}

export default function ModeLab() {
  const [sigma, setSigma] = useState(-0.5);
  const [omega, setOmega] = useState(3);
  const color = sigma < 0 ? tone.body : sigma > 0 ? tone.fault : tone.wanted;
  const verdict = sigma < 0 ? 'fades' : sigma > 0 ? 'grows' : omega > 0 ? 'never fades' : 'stays put';
  return <Lab caption="Each cross is a pole. Slide it left and the motion dies out sooner. Move the pair away from the horizontal line and it swings faster. Cross into the right half and the same push starts something that keeps growing.">
    <StagePair>
      <PlotStage formula="where the poles are"><PoleMap {...{ sigma, omega, color }} /></PlotStage>
      <PlotStage formula="how it moves after a push" status={verdict} tone={sigma < 0 ? 'success' : sigma > 0 ? 'danger' : 'primary'}><Motion {...{ sigma, omega, color }} /></PlotStage>
    </StagePair>
    <ControlGroup title="Pole">
      <Slider name="Real part σ" value={sigma} min={-3} max={1} step={0.1} onChange={setSigma} format={inUnit('s⁻¹', 1)} />
      <Slider name="Imaginary part ω" value={omega} min={0} max={6} step={0.5} onChange={setOmega} format={inUnit('rad/s', 1)} />
    </ControlGroup>
    <Metrics items={[['Poles', omega === 0 ? inUnit('s⁻¹', 1)(sigma) : `${inUnit('', 1)(sigma).trim()} ± ${omega.toFixed(1)}j`],
      [sigma > 0 ? 'Time to grow 2.7 times' : 'Time constant of the fade', sigma === 0 ? 'none' : inUnit('s')(1 / Math.abs(sigma))],
      ['Time for one swing', omega === 0 ? 'no swing' : inUnit('s')(2 * Math.PI / omega)]]} />
  </Lab>;
}
