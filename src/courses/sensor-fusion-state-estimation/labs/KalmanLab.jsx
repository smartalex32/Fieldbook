import React, { useState } from 'react';
import { correctAxis } from './trajectory.js';
import { Arrow, Bell, c, ControlGroup, Drawing, Ellipse, inUnit, Lab, Label, Legend, Metrics, PlotStage, Slider, StagePair, tone } from './LabParts.jsx';

const [expected, speed, speedVariance] = [9, 2, 0.25];

function Bells({ variance, reading, noise, result }) {
  return <Drawing height={260} maxWidth={440} label={`Prediction at 9 metres, reading at ${reading} metres and corrected estimate at ${result.mean[0].toFixed(2)} metres.`}>
    {width => {
      const s = (width - 40) / 15;
      const at = metre => 20 + (metre - 2.5) * s;
      return <>
        <clipPath id="kalman-bells"><rect x="4" y="0" width={width - 8} height="260" /></clipPath>
        <g clipPath="url(#kalman-bells)">
          <Bell mean={expected} variance={variance} px={at} base={196} scale={190} color={tone.before} dash="7 4" /><Bell mean={reading} variance={noise} px={at} base={196} scale={190} color={tone.reading} dash="2 4" />
          <Bell mean={result.mean[0]} variance={result.covariance[0]} px={at} base={196} scale={190} color={tone.after} width={3.2} />
        </g>
        <path d={`M8 196H${width - 8}`} stroke={tone.world} strokeWidth="2.4" />
        {[4, 6, 8, 10, 12, 14, 16].map(v => <Label key={v} x={at(v)} y={216} size={13} weight={500} tone={c.muted} mono>{String(v)}</Label>)}
        {reading !== expected && <Arrow x1={at(expected)} y1={22} x2={at(reading)} y2={22} color={tone.reading} width={2.2} dashed="5 3" />}
        {Math.abs(result.mean[0] - expected) > 0.05 && <Arrow x1={at(expected)} y1={36} x2={at(result.mean[0])} y2={36} color={tone.after} width={3.4} />}
        <path d={`M${at(expected)} 14V44`} stroke={tone.before} strokeWidth="3" /><Label x={width / 2} y={240} size={13}>Position (m)</Label>
      </>;
    }}
  </Drawing>;
}

function JointView({ variance, link, reading, result }) {
  return <Drawing height={260} maxWidth={440} label={`Velocity is corrected from 2.00 to ${result.mean[1].toFixed(2)} metres per second.`}>
    {width => {
      const [sx, sy] = [(width - 40) / 15, 46];
      const at = metre => 20 + (metre - 2.5) * sx;
      const up = value => 124 - (value - speed) * sy;
      const scaled = ([p, q, r]) => [p * sx * sx, q * sx * sy, r * sy * sy];
      return <>
        <path d={`M8 124H${width - 8}`} stroke={c.grid} strokeWidth="1.6" /><path d={`M${at(reading)} 40V196`} stroke={tone.reading} strokeWidth="2.6" strokeDasharray="2 4" />
        <Ellipse cx={at(expected)} cy={up(speed)} covariance={scaled([variance, link, speedVariance])} scale={1} level={1} color={tone.before} dash="7 4" />
        <Ellipse cx={at(result.mean[0])} cy={up(result.mean[1])} covariance={scaled(result.covariance)} scale={1} level={1} color={tone.after} width={3} />
        <circle cx={at(expected)} cy={up(speed)} r="4.5" fill={tone.before} /><circle cx={at(result.mean[0])} cy={up(result.mean[1])} r="5.5" fill={tone.after} />
        <Label x={10} y={22} anchor="start" size={13}>Velocity (m/s)</Label>{[1, 2, 3].map(v => <Label key={v} x={10} y={up(v) + 5} anchor="start" size={13} weight={500} tone={c.muted} mono>{String(v)}</Label>)}
        {[4, 8, 12, 16].map(v => <Label key={v} x={at(v)} y={216} size={13} weight={500} tone={c.muted} mono>{String(v)}</Label>)}<Label x={width / 2} y={240} size={13}>Position (m)</Label>
      </>;
    }}
  </Drawing>;
}

export default function KalmanLab() {
  const [reading, setReading] = useState(12);
  const [spread, setSpread] = useState(2);
  const [variance, setVariance] = useState(2);
  const [link, setLink] = useState(0.5);
  const result = correctAxis({ mean: [expected, speed], covariance: [variance, link, speedVariance] }, 0, reading, spread ** 2);
  const gain = variance / (variance + spread ** 2);
  return <Lab caption="The dashed arrow is the innovation and the solid arrow is the part of it that the filter uses. The second drawing shows why velocity can change too. If the predicted ellipse leans, moving along it to the reading also moves up or down.">
    <StagePair>
      <PlotStage formula="predict, read, correct"><Bells {...{ variance, reading, result }} noise={spread ** 2} /></PlotStage>
      <PlotStage formula="position and velocity together"><JointView {...{ variance, link, reading, result }} /></PlotStage>
    </StagePair>
    <Legend items={[['Prediction', tone.before, 'dashed'], ['Position reading', tone.reading, 'dashed'], ['Corrected estimate', tone.after]]} />
    <ControlGroup title="Prediction and reading">
      <Slider name="Position reading" value={reading} min={5} max={14} step={0.5} onChange={setReading} format={inUnit('m', 1)} />
      <Slider name="Reading spread" value={spread} min={0.5} max={4} step={0.5} onChange={setSpread} format={inUnit('m', 1)} />
      <Slider name="Predicted variance" value={variance} min={1} max={6} step={0.5} onChange={setVariance} format={inUnit('m²', 1)} />
      <Slider name="Link to velocity" value={link} min={0} max={0.5} step={0.1} onChange={setLink} format={inUnit('m²/s', 1)} />
    </ControlGroup>
    <Metrics items={[['Innovation', inUnit('m')(reading - expected)], ['Position gain', gain.toFixed(2)], ['Corrected position', inUnit('m')(result.mean[0])], ['Position variance', inUnit('m²')(result.covariance[0])], ['Velocity correction', inUnit('m/s')(result.mean[1] - speed)]]} />
  </Lab>;
}
