import React, { useState } from 'react';
import { Axes, Slider } from '../../../components/lab/PlotKit.jsx';
import { ExactValues, PlotLine, SeriesKey, samples } from './LabParts.jsx';
import { traceHeights } from './flow-models.js';

const traces = [['Streamline', 'reference'], ['Pathline', 'model'], ['Streakline', 'secondary']];

export default function FlowTracesLab() {
  const [time, setTime] = useState(2);
  const [acceleration, setAcceleration] = useState(0.5);
  const positions = samples(0, time, 41);
  return <div className="extra-lab cfd-lab">
    <div className="lab-controls">
      <Slider name="Observation time (s)" min={0.5} max={3} step={0.25} value={time} onChange={setTime}
        format={value => value.toFixed(2) + ' s'} />
      <Slider name="Vertical acceleration (m/s²)" min={0} max={0.75} step={0.05} value={acceleration}
        onChange={setAcceleration} format={value => value.toFixed(2) + ' m/s²'} />
    </div>
    <p className="lab-caption">Analytical teaching field. Horizontal speed is 1 m/s everywhere. Vertical speed increases uniformly in time. These are prescribed curves with no wall or dye diffusion.</p>
    <Axes label="Streamline, pathline and streakline in the prescribed velocity field" xLabel="Downstream (m)" yLabel="Height (m)"
      xDomain={[0, 3]} yDomain={[0, 7]} xTicks={[0, 1, 2, 3]} compactXTicks={[0, 1, 2, 3]} yTicks={[0, 2, 4, 6]} responsive>
      {(x, y) => traces.map(([name, tone], i) => <PlotLine key={name} name={name} tone={tone} x={x} y={y}
        points={positions.map(distance => [distance, traceHeights(time, acceleration, distance)[i]])} />)}
    </Axes>
    <SeriesKey entries={traces} />
    <ExactValues label="Heights along the three exact traces" columns={['Downstream (m)', ...traces.map(([name]) => name + ' (m)')]}
      rows={[0, time / 2, time].map(distance => [distance.toFixed(3), ...traceHeights(time, acceleration, distance).map(value => value.toFixed(4))])} />
  </div>;
}
