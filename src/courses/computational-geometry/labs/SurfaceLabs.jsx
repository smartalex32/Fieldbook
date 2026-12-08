import React, { useState } from 'react';
import { Lab, Mark, Plane, Segment, Select, Slider, color, polygonPoints } from './GeometryLab.jsx';
import { cellContour, meshInspection, sampleCircle, terrainMesh } from './surfaces.js';

const tileVertices = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [1.5, 0.5, 0.5]];
const tileFaces = {
  consistent: [[0, 1, 2], [0, 2, 3]],
  reversed: [[0, 1, 2], [0, 3, 2]],
  third: [[0, 1, 2], [0, 2, 3], [0, 2, 4]],
};
const saddleCorners = [[0, 0], [1, 0], [1, 1], [0, 1]];
const saddleValues = [2, -1, 3, -6];

export function MeshLab({ initialMode = 'incidence' }) {
  const [mode, setMode] = useState(initialMode);
  const [winding, setWinding] = useState('consistent');
  const [subdivisions, setSubdivisions] = useState(1);
  const [diagonal, setDiagonal] = useState('rising');
  const generating = mode === 'terrain';
  const terrain = terrainMesh(subdivisions, diagonal);
  const vertices = generating ? terrain.vertices : winding === 'third' ? tileVertices : tileVertices.slice(0, 4);
  const faces = generating ? terrain.faces : tileFaces[winding];
  const { incidence, normals, projectedArea } = meshInspection(vertices, faces);
  return <Lab
    controls={<>
      <Select name="Mesh task" value={mode} onChange={setMode}
        options={ [['incidence', 'Inspect incidence'], ['terrain', 'Generate terrain mesh']] } />
      {generating ? <>
        <Select name="Cell diagonal" value={diagonal} onChange={setDiagonal}
          options={ [['rising', 'Bottom left to top right'], ['falling', 'Bottom right to top left']] } />
        <Slider name="Grid subdivisions per side" value={subdivisions} min={1} max={4} onChange={setSubdivisions} />
      </> : <Select name="Face configuration" value={winding} onChange={setWinding}
        options={ [['consistent', 'Consistent faces'], ['reversed', 'Reversed face'], ['third', 'Third incident face']] } />}
    </>}
    items={[
      ['Shared vertex IDs', vertices.length], ['Faces', faces.length],
      ['Boundary edges', incidence.boundary], ['Shared edges, opposite directions', incidence.shared],
      ['Shared edges, same direction', incidence.reversed], ['Non-manifold edges', incidence.nonManifold],
      ...(generating
        ? [['Projected area (approx.)', projectedArea.toFixed(3) + ' m²'],
          ['First cell midpoint height (approx.)', terrain.midpointHeight.toFixed(3) + ' m']]
        : [['Face normal z signs', normals.map(normal => normal ? String(Math.sign(normal[2])) : 'Unavailable').join(', ')]]),
    ]}
    note={generating
      ? 'Each shared vertex has one grid ID. Both diagonal patterns tile the same 2 m × 2 m footprint, while the interpolation of z = xy / (2 m) can differ. Incidence counts use IDs; coordinates, normals and projected area are floating-point constructions.'
      : 'Plan view of two base triangles. A dashed face runs clockwise. A third triangular flap can attach to the same diagonal, creating an edge with three incident faces. Edge topology uses vertex IDs; face normals use coordinate arithmetic.'}
  >
    <Plane label={(generating ? 'Generated terrain' : 'Face incidence') + ' with ' + faces.length + ' faces, '
      + incidence.nonManifold + ' non-manifold edges'} domain={[-0.35, 2.35]} ticks={[0, 0.5, 1, 1.5, 2]}>
      {(x, y) => <g>
        {faces.map((face, i) => <polygon key={i} points={polygonPoints(face.map(id => vertices[id]), x, y)}
          fill={color.teal} fillOpacity=".14" stroke={normals[i]?.[2] < 0 || (!generating && i === 2) ? color.amber : color.teal}
          strokeWidth="2" strokeDasharray={normals[i]?.[2] < 0 ? '5 3' : undefined} />)}
        {vertices.map((point, i) => <Mark key={i} point={point} x={x} y={y}
          label={generating ? undefined : String(i)} tone={color.muted} />)}
      </g>}
    </Plane>
  </Lab>;
}

export function FieldLab({ initialField = 'circle' }) {
  const [field, setField] = useState(initialField);
  const [levelStep, setLevelStep] = useState(0);
  const [resolution, setResolution] = useState(9);
  const level = levelStep / 4;
  const circle = field === 'circle';
  const result = circle ? sampleCircle(resolution, level) : cellContour(saddleCorners, saddleValues, level);
  const cornerLabels = saddleValues.map(value => value.toString());
  return <Lab
    controls={<>
      <Select name="Field example" value={field} onChange={setField}
        options={ [['circle', 'Circle distance'], ['saddle', 'Single saddle cell']] } />
      <Slider name={circle ? 'Level (m)' : 'Level (field units)'} value={levelStep} min={-2} max={2}
        onChange={setLevelStep} format={value => (value / 4).toFixed(2)} />
      {circle && <Slider name="Samples per side" value={resolution} min={3} max={25} step={2} onChange={setResolution} />}
    </>}
    items={circle
      ? [['Analytic level radius', result.expectedRadius.toFixed(2) + ' m'],
        ['Grid spacing', result.spacing.toFixed(3) + ' m'], ['Extracted segments', result.segments.length]]
      : [['Bilinear topology', { saddle: 'Four branches meet', 'pair-01': 'Bottom joins right', 'pair-03': 'Bottom joins left' }[result.topology]],
        ['Segments', result.segments.length],
        ['Saddle tie position', result.saddle ? result.saddle.map(value => value.toFixed(3)).join(', ') + ' m' : 'No tie']]}
    note={circle
      ? 'The dashed circle is analytic. Solid pieces come from linear edge interpolation of samples of a radius-1.5 m circle distance field. An exact-level corner uses the nonnegative side, and point-only contours are omitted.'
      : 'Labels show sampled field values. The bilinear face comparison chooses a pairing. At the represented zero saddle tie, four branches meet at the stationary point. This 2D rule does not settle 3D interior cases.'}
  >
    <Plane label={circle ? 'Circle level set with ' + result.segments.length + ' sampled segments' : 'Single bilinear field cell at level ' + level}
      domain={circle ? [-3.3, 3.3] : [-0.25, 1.25]} ticks={circle ? [-3, -2, -1, 0, 1, 2, 3] : [0, 0.25, 0.5, 0.75, 1]}>
      {(x, y) => <g>
        {circle ? <>
          {result.points.map((point, i) => <circle key={i} cx={x(point[0])} cy={y(point[1])} r="1.1" fill={color.muted} opacity=".48" />)}
          <circle cx={x(0)} cy={y(0)} r={x(result.expectedRadius) - x(0)} fill="none"
            stroke={color.muted} strokeWidth="1.5" strokeDasharray="4 3" />
        </> : <>
          <polygon points={polygonPoints(saddleCorners, x, y)} fill="none" stroke={color.muted} />
          {saddleCorners.map((point, i) => <Mark key={i} point={point} x={x} y={y} label={cornerLabels[i]} square />)}
        </>}
        {result.segments.map((points, i) => <Segment key={i} points={points} x={x} y={y} tone={color.teal} />)}
        {!circle && result.saddle && <Mark point={result.saddle} x={x} y={y} label="Tie" tone={color.amber} />}
      </g>}
    </Plane>
  </Lab>;
}
