import React, { useState } from 'react';
import { ControlGroup, PlotStage, StagePair } from '../../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label, Wire } from '../../../../components/lab/SystemFigure.jsx';
import { Chart, Curve, tone } from '../../drawing.jsx';
import { fixed, MlLab, percent } from '../parts.jsx';
import { principalProjection } from './classical-models.js';

const everyAngle = Array.from({ length: 61 }, (_, index) => [index * 3, principalProjection(index * 3).variance]);

export default function ProjectionLab() {
  const [angle, setAngle] = useState(75);
  const { points, projected, scores, direction, variance, reconstructionMse, ratio } = principalProjection(angle);
  return <MlLab
    message={ratio > 0.79995 ? 'This is the first principal component. No other single line keeps more of the spread.'
      : ratio < 0.20005 ? 'This is the worst direction. The readings bunch together and most of their differences are lost.'
        : `This line keeps ${percent(ratio)} of the spread. Turn it until the red sticks are as short as possible.`}
    metrics={[
      ['Variance kept', fixed(variance)],
      ['Average squared stick', fixed(reconstructionMse)],
      ['Kept + lost', fixed(variance + reconstructionMse)],
      ['Share kept', percent(ratio, 1)],
    ]}
    caption="Fifty invented readings from two sensors, with each sensor’s average removed. The total variance is 5 at every angle, so keeping more always means losing less.">
    <StagePair>
      <PlotStage formula="drop every reading onto the line" status={`${angle}°`}>
        <Drawing height={width => Math.min(width, 420) - 46 + 76} maxWidth={420} label={`Fifty readings projected onto a line at ${angle} degrees. ${percent(ratio)} of the variance is kept.`}>
          {(width, height) => <Chart box={[34, 32, width - 12, height - 44]} xDomain={[-5.2, 5.2]} yDomain={[-5.2, 5.2]} xTicks={[-4, -2, 0, 2, 4]} yTicks={[-4, -2, 0, 2, 4]} xLabel="sensor 1, minus its average" yLabel="sensor 2, minus its average">
            {(x, y) => <>
              <Curve points={[direction.map(value => value * -8), direction.map(value => value * 8)]} x={x} y={y} width={2.6} />
              {points.map(([a, b], index) => <Wire key={index} d={`M${x(a)} ${y(b)}L${x(projected[index][0])} ${y(projected[index][1])}`} tone={tone.error} width={1.8} />)}
              {points.map(([a, b], index) => <circle key={index} cx={x(a)} cy={y(b)} r="4.4" fill={tone.data} stroke={c.plot} />)}
              {projected.map(([a, b], index) => <circle key={index} cx={x(a)} cy={y(b)} r="3.4" fill={tone.model} stroke={c.plot} strokeWidth=".7" />)}
            </>}
          </Chart>}
        </Drawing>
      </PlotStage>
      <PlotStage formula="what one number keeps">
        <Drawing height={344} maxWidth={420} label={`The fifty scores spread along one line, and variance kept at every angle. The highest point is at 30 degrees.`}>
          {width => {
            const px = value => width / 2 + value * (width - 40) / 10.4;
            return <>
              <Label x={10} y={20} anchor="start" size={13} tone={c.muted}>the scores, laid on their own line</Label>
              <Wire d={`M14 52H${width - 14}`} />
              {scores.map((score, index) => <circle key={index} cx={px(score)} cy="52" r="5" fill={tone.model} fillOpacity=".5" stroke={tone.model} />)}
              <Label x={10} y={92} anchor="start" size={13} tone={c.muted}>total variance, 5</Label>
              <rect x="14" y="102" width={(width - 28) * ratio} height="24" fill={tone.model} fillOpacity=".45" stroke={tone.model} />
              <rect x={14 + (width - 28) * ratio} y="102" width={(width - 28) * (1 - ratio)} height="24" fill={tone.error} fillOpacity=".3" stroke={tone.error} />
              <Label x={20} y={119} anchor="start" size={13} mono halo="none">{fixed(variance)}</Label>
              <Label x={width - 20} y={119} anchor="end" size={13} mono halo="none">{fixed(reconstructionMse)}</Label>
              <Chart box={[34, 172, width - 14, 300]} xDomain={[0, 180]} yDomain={[0, 4.6]} xTicks={[0, 60, 120, 180]} yTicks={[0, 2, 4]} xLabel="angle (degrees)" yLabel="variance kept">
                {(x, y) => <>
                  <Curve points={everyAngle} x={x} y={y} />
                  <circle cx={x(angle)} cy={y(variance)} r="6.5" fill={tone.model} stroke={c.plot} strokeWidth="2" />
                </>}
              </Chart>
            </>;
          }}
        </Drawing>
      </PlotStage>
    </StagePair>
    <Legend items={[['Reading', tone.data, 'marker'], ['Its position on the line', tone.model, 'marker'], ['What is lost', tone.error]]} />
    <ControlGroup title="Turn the line">
      <Slider name="Projection angle" value={angle} min={0} max={180} format={value => value + '°'} onChange={setAngle} />
    </ControlGroup>
  </MlLab>;
}
