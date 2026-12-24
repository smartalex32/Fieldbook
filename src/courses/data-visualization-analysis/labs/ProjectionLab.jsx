import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing } from '../../../components/lab/SystemFigure.jsx';
import { Chart, Line, Mark, Note, tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { alongDirection, firstComponent, windTemperature } from './space-models.js';

const unitText = {
  ms: { reach: 6, ticks: [-4, 0, 4], wind: 'wind, distance from its mean (m/s)', temperature: 'temperature, from its mean (K)' },
  kmh: { reach: 10, ticks: [-8, 0, 8], wind: 'wind, distance from its mean (km/h)', temperature: 'temperature, from its mean (K)' },
  spreads: { reach: 2.8, ticks: [-2, 0, 2], wind: 'wind, in standard deviations', temperature: 'temperature, in standard deviations' },
};

function CloudDrawing({ points, units, angleDeg, bestDeg, positions }) {
  const { reach, ticks, wind, temperature } = unitText[units];
  const ray = degrees => [Math.cos(degrees * Math.PI / 180), Math.sin(degrees * Math.PI / 180)];
  const [ux, uy] = ray(angleDeg);
  return <Drawing height={width => Math.min(width - 50, 300) + 150} maxWidth={460} label={`Wind and temperature of 21 readings, projected on a line at ${angleDeg} degrees.`}>
    {width => {
      const side = Math.min(width - 58, 300);
      const x = (width - side) / 2 + 16;
      return <>
        <Chart x={x} y={30} w={side} h={side} xDomain={[-reach, reach]} yDomain={[-reach, reach]} xTicks={ticks} yTicks={ticks} xTitle={wind} yTitle={temperature}>
          {(px, py) => <>
            {bestDeg !== null && <Line points={[-1, 1].map(end => ray(bestDeg).map(value => value * end * reach))} px={px} py={py} tone={tone.limit} width={6} opacity={0.45} />}
            {points.map(([wx, ty], index) => <path key={index} d={`M${px(wx)} ${py(ty)}L${px(positions[index] * ux)} ${py(positions[index] * uy)}`} stroke={c.muted} strokeWidth="1" strokeDasharray="3 3" />)}
            <Line points={[[-ux * reach, -uy * reach], [ux * reach, uy * reach]]} px={px} py={py} tone={tone.model} width={2.4} />
            {points.map(([wx, ty], index) => <Mark key={index} x={px(wx)} y={py(ty)} r={4.5} />)}
          </>}
        </Chart>
        <Note x={x + side / 2} y={side + 96} tone={tone.model}>only the positions along the line</Note>
        <path d={`M${x} ${side + 118}H${x + side}`} stroke={tone.model} strokeWidth="2.4" />
        {positions.map((position, index) => <path key={index} d={`M${x + side / 2 + position * side / (2 * reach)} ${side + 108}v20`} stroke={tone.data} strokeWidth="3" strokeOpacity=".7" />)}
      </>;
    }}
  </Drawing>;
}

export default function ProjectionLab() {
  const [units, setUnits] = useState('ms');
  const [angleDeg, setAngleDeg] = useState(0);
  const [showBest, setShowBest] = useState(false);
  const points = windTemperature(units);
  const bestDeg = firstComponent(points);
  const { positions, share } = alongDirection(points, angleDeg);
  const best = alongDirection(points, bestDeg).share;
  const kept = Math.round(100 * share);
  const close = Math.abs(((angleDeg - bestDeg + 270) % 180) - 90) <= 5;
  return <Bench>
    <PlotStage formula="21 readings, two variables, one line" status={kept + '% of the spread kept'} tone={close ? 'success' : share < 0.3 ? 'danger' : 'primary'}>
      <CloudDrawing points={points} units={units} angleDeg={angleDeg} bestDeg={showBest ? bestDeg : null} positions={positions} />
    </PlotStage>
    <Legend items={[['One reading', tone.data, 'marker'], ['Your line', tone.model], ...(showBest ? [['First component', tone.limit]] : [])]} />
    <ControlGroup title="Squash two numbers into one">
      <Slider name="Direction of the line" min={0} max={175} step={5} value={angleDeg} format={value => value + '°'} onChange={setAngleDeg} />
      <Segmented label="Units" value={units} onChange={setUnits} options={[['ms', 'Wind in m/s'], ['kmh', 'Wind in km/h'], ['spreads', 'Both rescaled']]} />
      <ChipToggle label="Show the first component" checked={showBest} onChange={setShowBest} />
    </ControlGroup>
    <Result items={[['Spread kept', kept + '%'], ['Spread lost', 100 - kept + '%'], ['Best possible', Math.round(100 * best) + '%'], ...(showBest ? [['Angle of the first component', Math.round(bestDeg) + '°']] : [])]}>
      {close ? 'This line runs along the longest direction of the cloud. No other direction keeps noticeably more.' : share < 0.3 ? 'Seen along this line, different readings land on nearly the same spot. They only look alike.' : 'This line keeps part of the spread. Turn it along the longest direction of the cloud to keep more.'}
      {' '}{units === 'ms' ? 'In these units temperature varies more than wind and pulls the best line upwards.' : units === 'kmh' ? 'The winds are the same as before, but their numbers are 3.6 times larger. Now wind decides the direction.' : 'After rescaling, both variables have the same spread and an equal say.'}
    </Result>
  </Bench>;
}
