import React, { useState } from 'react';
import { Arrow, svgColors as c } from '../../../components/lab/FigureKit.jsx';
import { Lab, Mark, Plane, Segment, Select, Slider, polygonPoints } from './GeometryLab.jsx';
import { minus } from '../figures/parts.jsx';
import { saddleCorners, saddleValues } from './constructions.js';
import { cellContour, meshInspection, sampleCircle, terrainMesh } from './surfaces.js';

const tileVertices = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [1.5, 0.5, 0.5]];
const tileFaces = {
  consistent: [[0, 1, 2], [0, 2, 3]],
  reversed: [[0, 1, 2], [0, 3, 2]],
  third: [[0, 1, 2], [0, 2, 3], [0, 4, 2]],
};


function EdgeDirections({ faces, x, y }) {
  // The shared edge joins 0 and 2. Separate the arrows so a reversal is visible.
  return faces.map((face, index) => {
    const fromZero = face[(face.indexOf(0) + 1) % 3] === 2;
    const [start, end] = fromZero ? [.2, .8] : [.8, .2];
    const shift = [5, -5, 13][index];
    return <Arrow key={index} x1={x(start) + shift} y1={y(start) + shift}
      x2={x(end) + shift} y2={y(end) + shift} color={[c.primary, c.secondary, c.accent][index]} width={2.5} head={9} />;
  });
}

export function MeshLab({ initialMode = 'incidence' }) {
  const [mode, setMode] = useState(initialMode);
  const [winding, setWinding] = useState('consistent');
  const [subdivisions, setSubdivisions] = useState(1);
  const [diagonal, setDiagonal] = useState('rising');
  const generating = mode === 'terrain';
  const terrain = terrainMesh(subdivisions, diagonal);
  const vertices = generating ? terrain.vertices : winding === 'third' ? tileVertices : tileVertices.slice(0, 4);
  const faces = generating ? terrain.faces : tileFaces[winding];
  const { incidence, normals, projectedArea, surfaceArea } = meshInspection(vertices, faces);
  const edgeState = incidence.nonManifold ? 'Three incident faces' : incidence.reversed ? 'Same direction' : 'Opposite directions';
  return <Lab formula={generating ? 'z = xy / (2 m)' : 'Shared edge AC'}
    status={generating ? faces.length + ' triangles' : edgeState}
    tone={incidence.nonManifold || incidence.reversed ? 'signal' : 'primary'}
    finding={generating
      ? 'At (1, 1) m the mesh gives ' + terrain.midpointHeight.toFixed(3) + ' m. ' +
        (subdivisions % 2 ? 'The diagonal sets this estimate. Compare it with the true height of 0.5 m.' : 'The centre is a sampled vertex. Both diagonals give the true height.')
      : incidence.nonManifold ? 'Three faces use edge AC. A single pair of twins cannot represent all three.'
        : incidence.reversed ? 'Both faces travel from C to A. The second normal now points down.'
          : 'The two arrows travel in opposite directions along the same edge. Both face normals point up.'}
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
          ['Surface area', surfaceArea.toFixed(3) + ' m²'],
          ['Tile centre height', terrain.midpointHeight.toFixed(3) + ' m']]
        : [['Face normal z signs', normals.map(normal => normal ? String(Math.sign(normal[2])) : 'Unavailable').join(', ')]]),
    ]}
    note={generating
      ? 'The ring marks the centre. Each shared vertex has one grid identifier. Both diagonal patterns tile the same 2 m × 2 m footprint, while the interpolation of z = xy / (2 m) can differ. Incidence counts use IDs; coordinates, normals and projected area are floating-point constructions.'
      : 'Plan view of two base triangles. A dashed face runs clockwise. A third triangular flap can attach to the same diagonal, creating an edge with three incident faces. Edge topology uses vertex IDs; face normals use coordinate arithmetic.'}
  >
    <Plane label={(generating ? 'Generated terrain' : 'Face incidence') + ' with ' + faces.length + ' faces, '
      + incidence.nonManifold + ' non-manifold edges'} domain={generating ? [-0.35, 2.35] : [-0.35, 1.85]}
      ticks={generating ? [0, 0.5, 1, 1.5, 2] : [0, 0.5, 1, 1.5]}>
      {(x, y) => <g>
        {faces.map((face, i) => <polygon key={i} points={polygonPoints(face.map(id => vertices[id]), x, y)}
          fill={i % 2 ? c.secondary : c.primary} fillOpacity={i % 2 ? .15 : .07}
          stroke={normals[i]?.[2] < 0 ? c.accent : i % 2 ? c.secondary : c.primary}
          strokeWidth="2" strokeDasharray={normals[i]?.[2] < 0 ? '5 3' : undefined} />)}
        {generating ? <Mark x={x} y={y} point={[1, 1]} square tone={c.accent} />
          : <EdgeDirections x={x} y={y} faces={faces} />}
        {vertices.map((point, i) => <Mark key={i} point={point} x={x} y={y}
          below={generating && point[1] === 0} label={generating ? subdivisions === 1 ? point[2] + " m" : undefined : "ABCDE"[i]} tone={c.muted} />)}
        {generating && <circle cx={x(1)} cy={y(1)} r={8} fill="none" stroke={c.accent} strokeWidth="2"/>}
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
  const cornerLabels = saddleValues.map(minus);
  const pairing = { saddle: 'Four branches meet', 'pair-01': 'Bottom joins right', 'pair-03': 'Bottom joins left' };
  // These preset values and quarter steps are exact in binary64. The model decides connectivity.
  const difference = (saddleValues[0] - level) * (saddleValues[2] - level)
    - (saddleValues[1] - level) * (saddleValues[3] - level);
  return <Lab formula={circle ? 'r = 1.5 m + level' : 'ac − bd = ' + minus(difference)}
    status={circle ? result.segments.length + ' segments' : pairing[result.topology]}
    finding={circle
      ? 'At this level the true radius is ' + result.expectedRadius.toFixed(2) + ' m. The straight segments join estimated edge crossings. Change the spacing to compare their fit.'
      : result.saddle ? 'The opposite-corner products match. Four branches meet at the marked tie, away from the cell centre.'
        : result.topology === 'pair-01' ? 'The positive difference connects bottom to right and top to left.'
          : 'The negative difference connects bottom to left and top to right.'}
    legend={circle ? [['Analytic circle', c.muted, 'dashed'], ['Sampled contour', c.secondary, 'solid']]
      : [['Edge crossing', c.accent, 'dot'], ['Contour', c.secondary, 'solid']]}
    controls={<>
      <Select name="Field example" value={field} onChange={setField}
        options={ [['circle', 'Circle distance'], ['saddle', 'Single saddle cell']] } />
      <Slider name={circle ? 'Level (m)' : 'Level (field units)'} value={levelStep} min={-2} max={2}
        onChange={setLevelStep} format={value => minus((value / 4).toFixed(2))} />
      {circle && <Slider name="Samples per side" value={resolution} min={3} max={25} step={2} onChange={setResolution} />}
    </>}
    items={circle
      ? [['Analytic level radius', result.expectedRadius.toFixed(2) + ' m'],
        ['Grid spacing', result.spacing.toFixed(3) + ' m'], ['Extracted segments', result.segments.length]]
      : [['Bilinear topology', pairing[result.topology]],
        ['Segments', result.segments.length],
        ['Saddle tie position', result.saddle ? result.saddle.map(value => value.toFixed(3)).join(', ') + ' m' : 'No tie']]}
    note={circle
      ? 'The dashed circle is analytic. Solid pieces separate samples below the level from samples at or above it. A feature hidden entirely between samples can disappear. The plot omits isolated points and merges identical flat segments from neighbouring cells.'
      : 'Labels show samples. The letters a, b, c and d are the samples minus the level, starting at bottom left and moving counterclockwise. Pairing uses the exact sign of ac − bd for these numbers. Crossing positions are approximate. This rule handles one square, not all possible cube cases.'}
  >
    <Plane label={circle ? 'Circle level set with ' + result.segments.length + ' sampled segments' : 'Single bilinear field cell at level ' + minus(level)}
      domain={circle ? [-3.3, 3.3] : [-0.25, 1.25]} ticks={circle ? [-3, -2, -1, 0, 1, 2, 3] : [0, 0.25, 0.5, 0.75, 1]}>
      {(x, y) => <g>
        {circle ? <>
          {result.points.map((point, i) => <circle key={i} cx={x(point[0])} cy={y(point[1])} r="1.1" fill={c.muted} opacity=".48" />)}
          <circle cx={x(0)} cy={y(0)} r={x(result.expectedRadius) - x(0)} fill={c.primary} fillOpacity=".07"
            stroke={c.muted} strokeWidth="4" strokeDasharray="4 3" />
          <Arrow x1={x(0)} x2={x(result.expectedRadius)} y1={y(0)} y2={y(0)} color={c.primary} head={8} />
        </> : <>
          <polygon points={polygonPoints(saddleCorners, x, y)} fill="none" stroke={c.muted} />
          {saddleCorners.map((point, i) => <Mark key={i} point={point} x={x} y={y} label={cornerLabels[i]} below={i < 2} dx={point[0] ? 10 : -10} square />)}
        </>}
        {result.segments.map((points, i) => <Segment key={i} points={points} x={x} y={y} tone={c.secondary} />)}
        {!circle && result.segments.flat().filter(([px, py]) => px === 0 || px === 1 || py === 0 || py === 1)
          .map((point, i) => <Mark key={i} x={x} y={y} point={point} tone={c.accent} />)}
        {!circle && result.saddle && <Mark point={result.saddle} x={x} y={y} label="Tie" dx={21} below tone={c.accent} />}
      </g>}
    </Plane>
  </Lab>;
}
