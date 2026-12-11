import React, { useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Lab, ModelPlot, format, secondary } from './LabParts.jsx';
import { cubeScaling } from './models.js';

const subdivisions = [1, 2, 3, 4, 5, 6];
const axes = {
  label: 'Geometric surface area increases linearly with the number of subdivisions per edge',
  xLabel: 'Subdivisions per edge', yLabel: 'Exposed area gain (×)',
  xDomain: [1, 6], yDomain: [0, 6], xTicks: subdivisions, compactXTicks: [1, 3, 6], yTicks: [0, 2, 4, 6],
};
const scientific = value => value.toExponential(3);

export default function SurfaceScaling() {
  const [edge, setEdge] = useState(100);
  const [divisions, setDivisions] = useState(1);
  const result = cubeScaling(edge, divisions);
  const series = [{ label: 'Exact smooth-cube geometry, solid', tone: secondary, dash: 'none',
    values: [[1, 1], [6, 6]] }];
  return <Lab
    controls={<>
      <Slider name="Original cube edge" value={edge} onChange={setEdge} min={10} max={10000} step={10} format={format('nm')} />
      <Slider name="Subdivisions per edge" value={divisions} onChange={setDivisions} min={1} max={6} />
    </>}
    scope="Exact geometry for smooth cubes at conserved solid volume. The teaching model exposes every face and assumes the pieces are completely separated."
    metrics={[
      ['Separated pieces', result.pieces], ['Piece edge', format('nm', 2)(result.edge)],
      ['Area per volume', scientific(result.ratio) + ' m⁻¹'], ['Area gain', divisions + '×'],
    ]}
    headers={['Subdivisions', 'Pieces', 'Edge (nm)', 'Total area (nm²)', 'Total volume (nm³)', 'Area per volume (m⁻¹)']}
    rows={subdivisions.map(count => {
      const state = cubeScaling(edge, count);
      return [count, state.pieces, state.edge.toFixed(3), scientific(state.totalArea), scientific(state.volume), scientific(state.ratio)];
    })}
  >
    <ModelPlot axes={axes} series={series} active={[{ label: 'Selected area gain ' + divisions + ' times', x: divisions, y: divisions }]} />
  </Lab>;
}
