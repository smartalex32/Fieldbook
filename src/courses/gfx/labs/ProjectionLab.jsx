import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { Choice } from './controls.jsx';
import { projectionDefaults, projectionScene } from './projection.js';

const format = values => values ? values.map(value => (Math.abs(value) < 0.0005 ? 0 : value).toFixed(3)).join(', ') : 'Undefined';

export default function ProjectionLab({ initialProjection = 'perspective' }) {
  const [state, setState] = useState(() => ({ ...projectionDefaults, projection: initialProjection }));
  const [matrix, setMatrix] = useState('PVM');
  const update = name => value => setState(previous => ({ ...previous, [name]: value }));
  const scene = projectionScene(state);
  const [nearLeft, nearRight, farLeft, farRight] = scene.frustum;
  const slider = (id, name, min, max, step = 1) =>
    <Slider key={id} name={name} min={min} max={max} step={step} value={state[id]} onChange={update(id)} />;

  return <div className="extra-lab">
    <div className="gfx-pair">
      <Axes label="World plan view showing the model and camera frustum" xLabel="World X (m)" yLabel="World Z (m)"
        square xDomain={[-20, 20]} yDomain={[-21, 6]} xTicks={[-20, 0, 20]} yTicks={[-20, -10, 0]}>
        {(x, y) => <>
          <polygon points={[nearLeft, nearRight, farRight, farLeft].map(p => x(p[0]) + ',' + y(p[2])).join(' ')}
            fill="none" stroke={color.teal} strokeWidth="2" strokeDasharray="6 4" />
          {scene.worldEdges.map(([a, b], i) => <line key={i} x1={x(a[0])} y1={y(a[2])}
            x2={x(b[0])} y2={y(b[2])} stroke={color.lime} strokeWidth="2" />)}
          <circle cx={x(scene.eye[0])} cy={y(scene.eye[2])} r="4" fill={color.teal} />
        </>}
      </Axes>
      <Axes label="Camera view in normalised device coordinates with clipped wireframe" xLabel="NDC X" yLabel="NDC Y"
        square xDomain={[-1, 1]} yDomain={[-1, 1]} xTicks={[-1, 0, 1]} yTicks={[-1, 0, 1]}>
        {(x, y) => scene.ndcEdges.map(([a, b], i) => <line key={i} x1={x(a[0])} y1={y(a[1])}
          x2={x(b[0])} y2={y(b[1])} stroke={color.lime} strokeWidth="2" />)}
      </Axes>
    </div>
    <Legend items={[[ 'Cube edges (solid)', color.lime ], [ 'Camera and view volume (dashed)', color.teal ]]} />
    <Metrics items={[
      ['World XYZ (m)', format(scene.world[0].slice(0, 3))],
      ['View XYZ (m)', format(scene.view[0].slice(0, 3))],
      ['Clip XYZW', format(scene.clip[0])],
      ['NDC XYZ before clipping', format(scene.firstNdc)],
      ['Cube vertices inside', scene.insideCount + ' / 8'],
      ['Cube edges visible', scene.ndcEdges.length + ' / 12'],
    ]} />
    <div className="gfx-controls">
      <fieldset><legend>Model</legend>
        {slider('x', 'Model X (m)', -4, 4, 0.25)}
        {slider('y', 'Model Y (m)', -3, 3, 0.25)}
        {slider('z', 'Model Z (m)', -12, -1, 0.25)}
        {slider('rotation', 'Model yaw (°)', -180, 180, 5)}
        {slider('scale', 'Uniform scale (×)', 0.25, 2, 0.25)}
      </fieldset>
      <fieldset><legend>Camera</legend>
        {slider('cameraX', 'Camera X (m)', -4, 4, 0.25)}
        {slider('cameraY', 'Camera Y (m)', -4, 4, 0.25)}
        {slider('cameraZ', 'Camera Z (m)', -3, 4, 0.25)}
        {slider('targetX', 'Target X (m)', -4, 4, 0.25)}
        {slider('targetY', 'Target Y (m)', -4, 4, 0.25)}
      </fieldset>
      <fieldset><legend>Projection</legend>
        <Choice label="Projection type" value={state.projection} onChange={update('projection')}
          options={[[ 'perspective', 'Perspective' ], [ 'orthographic', 'Orthographic' ]]} />
        <Choice label="Clip convention" value={state.api} onChange={update('api')}
          options={[[ 'webgpu', 'WebGPU (0 to 1)' ], [ 'webgl', 'WebGL2 (−1 to 1)' ]]} />
        {slider('fov', state.projection === 'perspective' ? 'Vertical field of view (°)' : 'Matched field of view at 5 m (°)', 25, 100)}
        {slider('near', 'Near plane (m)', 0.25, 10, 0.25)}
        {slider('far', 'Far plane (m)', 12, 60)}
      </fieldset>
    </div>
    <Choice label="Matrix readout" value={matrix} onChange={setMatrix}
      options={[[ 'PVM', 'Combined P × V × M' ], [ 'M', 'Model M' ], [ 'V', 'View V' ], [ 'P', 'Projection P' ]]} />
    <div className="gfx-matrix" role="table" aria-label={matrix + ' matrix'}>
      {scene.matrices[matrix].map((row, i) => <div key={i} role="row" style={{ display: 'contents' }}>
        {row.map((value, j) => <span key={j} role="cell">{format([value])}</span>)}
      </div>)}
    </div>
    <p className="lab-caption">Right-handed Y-up world, square viewport and target Z fixed at −8 m. The plan diagram shows at most the first 14 m of the view volume. The camera panel clips all edges against the full near and far planes and shows no hidden-surface removal. Readouts trace local corner (−1, −1, −1) m.</p>
  </div>;
}
