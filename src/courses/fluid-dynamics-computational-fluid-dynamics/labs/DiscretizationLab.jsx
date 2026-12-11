import React, { useMemo, useState } from 'react';
import { Axes, Metrics } from '../../../components/lab/PlotKit.jsx';
import { ExactValues, LabSelect, PlotLine, SeriesKey, samples } from './LabParts.jsx';
import { diffusionProfile, exactVelocity, methods } from './discrete-models.js';

const grids = [4, 8, 16, 32];
const positions = samples(0, 1, 65);
const reference = positions.map(position => [position, exactVelocity(position)]);
const tones = { difference: 'model', volume: 'secondary', element: 'alternate' };

export default function DiscretizationLab() {
  const [intervals, setIntervals] = useState(4);
  const profiles = useMemo(() => Object.entries(methods).map(([id, label]) =>
    ({ id, label, ...diffusionProfile(id, intervals) })), [intervals]);
  return <div className="extra-lab cfd-lab">
    <LabSelect name="Intervals or cells" value={intervals} onChange={value => setIntervals(Number(value))}
      choices={grids.map(value => [value, value + ' across the gap'])} />
    <p className="lab-caption">Manufactured reference: a 1 m gap, stationary walls, kinematic viscosity 0.01 m²/s and a sine velocity with 1 m/s amplitude. The applied acceleration makes that exact solution possible. The three 1D discretizations solve only the steady diffusion balance.</p>
    <p className="lab-caption">Root mean square (RMS) profile error measures the typical size of the speed difference across the gap.</p>
    <Metrics items={profiles.map(({ label, rmsError }) => [label + ' RMS profile error', rmsError.toFixed(6) + ' m/s'])} />
    <Axes label="Exact sine velocity and three discrete profiles" xLabel="Across gap (m)" yLabel="Velocity (m/s)"
      xDomain={[0, 1]} yDomain={[0, 1.15]} xTicks={[0, 0.25, 0.5, 0.75, 1]} compactXTicks={[0, 0.5, 1]}
      yTicks={[0, 0.5, 1]} responsive>
      {(x, y) => <>
        <PlotLine name="Exact sine" points={reference} x={x} y={y} />
        {profiles.map(({ id, label, points }) => <PlotLine key={id} name={label} points={points} x={x} y={y} tone={tones[id]} />)}
      </>}
    </Axes>
    <SeriesKey entries={ [['Exact manufactured profile', 'reference'], ...profiles.map(({ label, id }) => [label, tones[id]])] } />
    <ExactValues label="Profile samples after linear reconstruction" columns={['Position (m)', 'Exact speed (m/s)', ...profiles.map(({ label }) => label + ' (m/s)')]}
      rows={[0, 0.125, 0.25, 0.5, 0.75, 1].map(position => [position.toFixed(3), exactVelocity(position).toFixed(6),
        ...profiles.map(({ velocity }) => velocity(position).toFixed(6))])} />
  </div>;
}
