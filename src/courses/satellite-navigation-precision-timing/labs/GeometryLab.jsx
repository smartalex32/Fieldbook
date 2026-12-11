import React, { useState } from 'react';
import { positionEstimate, RESIDUAL_WARNING_M } from './models.js';
import { ExactValues, Lab, Metrics, Select, signed, Slider, unit } from './views.jsx';

const states = {
  unresolved: 'Position and clock unresolved. At equal elevations, height and clock range have the same effect across all observations.',
  'no-redundancy': 'Four independent observations. The fit has no extra observation for a residual warning.',
  warning: 'Residual warning. The peak observed-minus-fitted residual exceeds the example threshold.',
  'within-example-threshold': 'The redundant fit is within the example residual threshold.',
};

const centre = 130;
const horizon = 96;

function Sky({ observations }) {
  return <figure className="station-sky">
    <svg viewBox="0 0 260 254" role="img" aria-label="Synthetic satellite directions viewed from above, with zenith in the centre and the horizon at the rim">
      {[horizon, horizon * 2 / 3, horizon / 3].map(radius =>
        <circle key={radius} className="station-ring" cx={centre} cy={centre} r={radius} />)}
      <path className="station-ring" d="M34 130H226M130 34V226" />
      {[['N', 130, 25], ['E', 240, 135], ['S', 130, 245], ['W', 19, 135]].map(([label, x, y]) =>
        <text key={label} x={x} y={y} textAnchor="middle" className="station-axis-label">{label}</text>)}
      {observations.map(({ id, azimuthDeg, elevationDeg }) => {
        const angle = azimuthDeg * Math.PI / 180;
        const radius = horizon * (90 - elevationDeg) / 90;
        const x = centre + radius * Math.sin(angle);
        const y = centre - radius * Math.cos(angle);
        return id === 'H'
          ? <path key={id} className="station-model-point" d={`M${x} ${y - 10}l10 10-10 10-10-10Z`} />
          : <circle key={id} className="station-observation" cx={x} cy={y} r="4.5" />;
      })}
    </svg>
    <figcaption>Cardinal observations are filled circles. Satellite H is a hollow diamond. When H and north share an elevation, the outline surrounds the north circle. The table gives each direction separately.</figcaption>
  </figure>;
}

export default function GeometryLab({ mode = 'fit', elevationDeg = 90, observationSet = 'redundant', mismatchM = 0 }) {
  const valid = positionEstimate(elevationDeg, observationSet, mismatchM);
  const [elevation, setElevation] = useState(valid ? elevationDeg : 90);
  const [set, setObservationSet] = useState(valid ? observationSet : 'redundant');
  const [mismatch, setMismatch] = useState(valid ? mismatchM : 0);
  const result = positionEstimate(elevation, set, mismatch);
  const resolved = result.status !== 'unresolved';
  const integrity = mode === 'integrity';
  const showGeometry = mode !== 'fit';
  const showFit = mode !== 'geometry';
  const readout = [['Rank', result.rank + ' of 4']];
  if (resolved && showFit) {
    const [east, north, up, clock] = result.stateM;
    readout.push(['Fit · east', signed(east, 3) + ' m'], ['Fit · north', signed(north, 3) + ' m'],
      ['Fit · up', signed(up, 3) + ' m'], ['Fit · clock range', signed(clock, 3) + ' m'],
      ['Fit · receiver offset', signed(result.clockOffsetNs, 2) + ' ns']);
  }
  if (resolved && showGeometry) {
    readout.push(['Position DOP', result.pdop.toFixed(5)], ['Geometry DOP', result.gdop.toFixed(5)]);
  }
  if (resolved && integrity) {
    readout.push(['Residual degrees of freedom', String(result.residualDegrees)],
      ['Peak residual magnitude', result.peakResidualM.toFixed(3) + ' m'],
      ['Root-mean-square residual', result.rmsResidualM.toFixed(3) + ' m']);
  }
  return <Lab controls={<>
    {showGeometry && <Slider name="Satellite H elevation" value={elevation} onChange={setElevation}
      min={30} max={90} step={5} format={unit('°')} />}
    {integrity && <Select name="Observation count" value={set} onChange={setObservationSet}
      options={ [['redundant', 'Five observations'], ['minimum', 'Four observations']] } />}
    {showFit && <Slider name="North measurement mismatch" value={mismatch} onChange={setMismatch}
      min={0} max={12} format={unit('m')} />}
  </>}>
    <p role="status">{!resolved || integrity ? states[result.status] : ''}</p>
    <Metrics items={readout} />
    <Sky observations={result.observations} />
    <ExactValues title="Inspect exact satellite values"
      columns={['Satellite', 'Bearing', 'Elevation', 'East direction', 'North direction', 'Up direction', 'Observed difference (m)',
        ...(resolved && showFit ? ['Fitted difference (m)', 'Residual (m)'] : [])]}
      rows={result.observations.map(({ id, azimuthDeg, elevationDeg, direction, observedM, fittedM, residualM }) => [
        id, azimuthDeg + '°', elevationDeg + '°', ...direction.map(value => signed(value, 6)), signed(observedM, 6),
        ...(resolved && showFit ? [signed(fittedM, 6), signed(residualM, 6)] : []),
      ])} />
    {showGeometry && resolved && <ExactValues title="Inspect normalized covariance diagonal"
      columns={['State', 'Variance multiplier']} rows={['East', 'North', 'Up', 'Clock range']
        .map((name, index) => [name, result.covarianceDiagonal[index].toFixed(6)])} />}
    <p className="lab-caption">The table displays rounded values. The observations are synthetic range differences near one station and at one reception epoch. The fit uses fixed line-of-sight rows, equal independent range variance and a single clock. {integrity ? 'The ' + RESIDUAL_WARNING_M.toFixed(2) + ' m threshold is an illustrative consistency screen. A small residual does not establish accuracy or integrity.' : 'Test field accuracy against a compatible independent reference.'}</p>
  </Lab>;
}
