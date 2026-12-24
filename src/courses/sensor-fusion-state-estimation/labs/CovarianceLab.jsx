import React, { useState } from 'react';
import { covarianceEllipse, rotateCovariance } from './covariance.js';
import { normalSampler } from './noise.js';
import { angleText, Arrow, c, ChipToggle, ControlGroup, Dots, Drawing, Ellipse, inUnit, Lab, Label, Legend, Metrics, PlotStage, RoverTop, Slider, StagePair, tone } from './LabParts.jsx';

const next = normalSampler(37);
const draws = Array.from({ length: 60 }, () => [next(), next()]);
const area = inUnit('m²');

function MapEllipse({ angle, spreads, covariance, showDiagonal, showDots }) {
  const turn = angle * Math.PI / 180;
  const errors = draws.map(([a, b]) => [a * spreads[0], b * spreads[1]]).map(([f, l]) => [f * Math.cos(turn) - l * Math.sin(turn), f * Math.sin(turn) + l * Math.cos(turn)]);
  return <Drawing height={300} maxWidth={440} label={'95% position ellipses for a ' + angle + ' degree sensor rotation'}>
    {width => {
      const [cx, cy] = [width / 2, 150];
      const s = Math.min(width - 24, 284) / 21;
      return <>
        <Arrow x1={cx - 10 * s} y1={cy} x2={cx + 10.4 * s} y2={cy} width={1.4} /><Arrow x1={cx} y1={cy + 10 * s} x2={cx} y2={cy - 10.4 * s} width={1.4} />
        {[-5, 5].map(v => <g key={v}><path d={`M${cx + v * s} ${cy - 4}V${cy + 4}M${cx - 4} ${cy - v * s}H${cx + 4}`} stroke={tone.world} strokeWidth="2" /></g>)}
        {showDots && <Dots points={errors.map(([e, n]) => [cx + e * s, cy - n * s])} color={c.muted} r={2.4} />}
        <Ellipse cx={cx} cy={cy} covariance={covariance} scale={s} color={tone.reading} width={3} />
        {showDiagonal && <Ellipse cx={cx} cy={cy} covariance={[covariance[0], 0, covariance[2]]} scale={s} color={tone.fault} dash="5 4" width={2.4} fill={0} />}
        <RoverTop x={cx} y={cy} heading={angle} scale={0.7} />
        <Label x={cx + 10 * s} y={cy + 20} anchor="end" size={13} tone={c.muted}>east</Label><Label x={cx + 9} y={18} anchor="start" size={13} tone={c.muted}>north</Label>
        <Label x={cx + 5 * s} y={cy + 20} size={13} tone={c.muted} mono>5</Label>
      </>;
    }}
  </Drawing>;
}

function Matrix({ covariance: [xx, xy, yy] }) {
  return <Drawing height={300} maxWidth={440} label="The map covariance as a two by two table">
    {width => {
      const size = Math.min(92, (width - 90) / 2);
      const x0 = (width - 2 * size) / 2 + 22;
      const cell = (col, row, value, color) => <g key={col + '' + row}><rect x={x0 + col * size} y={62 + row * size} width={size - 5} height={size - 5} rx="6" fill={color} fillOpacity=".14" stroke={color} strokeWidth="2" /><Label x={x0 + (col + 0.5) * size - 2.5} y={62 + (row + 0.5) * size + 3} size={15} mono>{inUnit('')(value).trim()}</Label></g>;
      return <>
        <Label x={x0 + size / 2} y={48} size={13}>east</Label><Label x={x0 + size * 1.5} y={48} size={13}>north</Label>
        <Label x={x0 - 8} y={62 + size / 2} anchor="end" size={13}>east</Label><Label x={x0 - 8} y={62 + size * 1.5} anchor="end" size={13}>north</Label>
        {cell(0, 0, xx, tone.reading)}{cell(1, 0, xy, tone.after)}{cell(0, 1, xy, tone.after)}{cell(1, 1, yy, tone.reading)}
        <Label x={width / 2} y={62 + size * 2 + 22} size={13} tone={tone.after}>{Math.abs(xy) < 0.005 ? 'zero: the ellipse is not tilted' : xy > 0 ? 'positive: leans to the northeast' : 'negative: leans to the northwest'}</Label>
      </>;
    }}
  </Drawing>;
}

export default function CovarianceLab() {
  const [angle, setAngle] = useState(30);
  const [forward, setForward] = useState(2);
  const [left, setLeft] = useState(1);
  const [showDiagonal, setShowDiagonal] = useState(false);
  const [showDots, setShowDots] = useState(true);
  const covariance = rotateCovariance([forward ** 2, 0, left ** 2], angle * Math.PI / 180);
  const { major, minor } = covarianceEllipse([0, 0], covariance);
  return <Lab caption="The ellipse turns with the camera, and its size never changes. What changes is how the same uncertainty is split between east, north and their covariance. Dropping the covariance gives the dashed ellipse, which has the right width and height but no tilt.">
    <StagePair>
      <PlotStage formula="where the errors fall on the map"><MapEllipse {...{ angle, covariance, showDiagonal, showDots }} spreads={[forward, left]} /></PlotStage>
      <PlotStage formula="covariance table, in m²"><Matrix covariance={covariance} /></PlotStage>
    </StagePair>
    <Legend items={[['95% ellipse', tone.reading], ...(showDiagonal ? [['Covariance dropped', tone.fault, 'dashed']] : []), ...(showDots ? [['Example errors', c.muted]] : [])]} />
    <ControlGroup title="Camera">
      <Slider name="Sensor heading" value={angle} min={0} max={180} step={5} onChange={setAngle} format={angleText} />
      <Slider name="Forward spread" value={forward} min={0.5} max={4} step={0.5} onChange={setForward} format={inUnit('m', 1)} />
      <Slider name="Left spread" value={left} min={0.5} max={4} step={0.5} onChange={setLeft} format={inUnit('m', 1)} />
    </ControlGroup>
    <ChipToggle label="Drop the covariance" checked={showDiagonal} onChange={setShowDiagonal} />
    <ChipToggle label="Show example errors" checked={showDots} onChange={setShowDots} />
    <Metrics items={[['East variance', area(covariance[0])], ['North variance', area(covariance[2])], ['East–north covariance', area(covariance[1])], ['Half-length of the ellipse', inUnit('m')(major)], ['Half-width of the ellipse', inUnit('m')(minor)]]} />
  </Lab>;
}
