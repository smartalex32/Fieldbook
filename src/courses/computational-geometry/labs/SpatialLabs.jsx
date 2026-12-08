import React, { useState } from 'react';
import { Lab, Mark, Plane, Segment, Select, Slider, color, polygonPoints } from './GeometryLab.jsx';
import { quadrilateralDelaunay, voronoiCells } from './planar.js';
import { buildPointTree, collisionFixture, queryPointTree } from './spatial.js';

const names = ['A', 'B', 'C', 'D'];
const diagonalName = diagonal => diagonal.map(id => names[id]).join('–');

export function ProximityLab({ initialView = 'both' }) {
  const [view, setView] = useState(initialView);
  const [height, setHeight] = useState(1);
  const sites = [[-2, -2], [2, -2], [2, 2], [-2, height]];
  const cells = voronoiCells(sites, -4, 4);
  const result = quadrilateralDelaunay(sites);
  return <Lab
    controls={<>
      <Select name="Diagram layers" value={view} onChange={setView}
        options={ [['cells', 'Voronoi cells'], ['triangles', 'Delaunay edges'], ['both', 'Both']] } />
      <Slider name="Site D y (m)" value={height} min={0} max={3} onChange={setHeight} />
    </>}
    items={[
      ['Chosen diagonal', diagonalName(result.diagonal)],
      ['Exact admissible diagonals', result.choices.map(diagonalName).join(', ')],
      ['Triangles in chosen mesh', result.faces.length],
      ['Cell clipping window', '−4 to 4 m'],
    ]}
    note="Four distinct convex integer sites. Voronoi edges are rounded, clipped constructions. The Delaunay diagonal uses exact in-circle signs. At a tie it selects the diagonal beginning at the lexicographically smallest hull site."
  >
    <Plane label={'Spatial diagram. One chosen diagonal ' + diagonalName(result.diagonal)}
      domain={[-4, 4]} ticks={[-4, -2, 0, 2, 4]}>
      {(x, y) => <g>
        {view !== 'triangles' && cells.map((cell, id) => <polygon key={id} points={polygonPoints(cell, x, y)}
          fill={color.teal} fillOpacity={id % 2 ? '.15' : '.06'} stroke={color.teal} strokeWidth="1" />)}
        {view !== 'cells' && <>
          <polygon points={polygonPoints(result.hull.map(id => sites[id]), x, y)} fill="none"
            stroke={color.lime} strokeWidth="2" />
          <Segment points={result.diagonal.map(id => sites[id])} x={x} y={y} width={3} dashed />
        </>}
        {sites.map((site, i) => <Mark key={i} point={site} x={x} y={y} label={names[i]} square={i === 3} />)}
      </g>}
    </Plane>
  </Lab>;
}

const sensorPoints = [[-2, 0], [2, 0], [-3, 2], [3, 3], [0, -3], [-4, -4], [4, -3], [1, 4]];
const tree = buildPointTree(sensorPoints);

export function QueryLab() {
  const [mode, setMode] = useState('nearest');
  const [px, setX] = useState(0);
  const [py, setY] = useState(0);
  const [halfWidth, setHalfWidth] = useState(2);
  const point = [px, py];
  const result = queryPointTree(tree, point, halfWidth);
  const nearest = mode === 'nearest';
  const matches = nearest ? result.nearest : result.hits;
  const visited = nearest ? result.nearestVisited : result.rangeVisited;
  return <Lab
    controls={<>
      <Select name="Query type" value={mode} onChange={setMode}
        options={ [['nearest', 'Nearest'], ['range', 'Closed range']] } />
      <Slider name="Query x (m)" value={px} min={-4} max={4} onChange={setX} />
      <Slider name="Query y (m)" value={py} min={-4} max={4} onChange={setY} />
      <Slider name="Range half-width (m)" value={halfWidth} min={0} max={3} onChange={setHalfWidth} />
    </>}
    items={[
      ['Matching sensors', matches.map(id => 'S' + (id + 1)).join(', ') || 'None'],
      ['Tested nodes', visited.length + ' / ' + sensorPoints.length],
      ['Nearest squared distance', result.squaredDistance + ' m²'],
    ]}
    note="This integer point k-d tree keeps all nearest ties and includes the boundary of its square range. A square marker denotes the query; rings identify the returned sensors."
  >
    <Plane label={(nearest ? 'Nearest query' : 'Closed range query') + ' returns ' + matches.length + ' sensors'}
      domain={[-7, 7]} ticks={[-6, -3, 0, 3, 6]}>
      {(x, y) => <g>
        {!nearest && <rect x={x(px - halfWidth)} y={y(py + halfWidth)} width={x(px + halfWidth) - x(px - halfWidth)}
          height={y(py - halfWidth) - y(py + halfWidth)} fill={color.teal} fillOpacity=".15" stroke={color.teal} strokeWidth="2" />}
        {nearest && matches.map(id => <Segment key={id} points={[point, sensorPoints[id]]} x={x} y={y} tone={color.teal} dashed />)}
        {sensorPoints.map((sensor, id) => <g key={id}>
          <Mark point={sensor} x={x} y={y} label={'S' + (id + 1)} tone={color.muted} />
          {matches.includes(id) && <circle cx={x(sensor[0])} cy={y(sensor[1])}
            r="8" fill="none" stroke={color.lime} strokeWidth="2" />}
        </g>)}
        <Mark point={point} x={x} y={y} label={sensorPoints.some(([sx, sy]) => sx === px && sy === py) ? undefined : 'Q'}
          tone={color.teal} square />
      </g>}
    </Plane>
  </Lab>;
}

function Envelope({ points, x, y }) {
  const xs = points.map(point => point[0]);
  const ys = points.map(point => point[1]);
  const left = x(Math.min(...xs));
  const top = y(Math.max(...ys));
  return <rect x={left} y={top} width={x(Math.max(...xs)) - left} height={y(Math.min(...ys)) - top}
    fill="none" stroke={color.muted} strokeDasharray="4 3" />;
}

export function CollisionLab() {
  const [mode, setMode] = useState('aligned');
  const [offset, setOffset] = useState(14);
  const result = collisionFixture(mode, offset);
  return <Lab
    controls={<>
      <Select name="Box preset" value={mode}
        onChange={value => { setMode(value); setOffset(value === 'rotated' ? 10 : 14); }}
        options={ [['aligned', 'Aligned boxes'], ['rotated', 'Rotated boxes']] } />
      <Slider name="Centre offset (m)" value={offset} min={0} max={35} format={value => (value / 10).toFixed(1)}
        onChange={setOffset} />
    </>}
    items={[
      ['AABB candidate', result.candidate ? 'Yes' : 'No'],
      ['Exact narrow phase', result.kind],
      ['Largest projected gap', result.gapMetres.toFixed(2) + ' m'],
      ['Gap axis', result.axis],
    ]}
    note="Dashed rectangles are axis-aligned bounding boxes (AABBs). The separating-axis test (SAT) uses integer centimetres and shared box axes in each preset. A positive gap proves separation; zero with no positive gap is contact. The offset is along x or, for rotated boxes, along their short axis."
  >
    <Plane label={'Box comparison. Broad-phase candidate: ' + (result.candidate ? 'yes' : 'no') + '. Narrow phase: ' + result.kind}
      domain={[-5, 5]} ticks={[-4, -2, 0, 2, 4]}>
      {(x, y) => <g>
        <Envelope points={result.first} x={x} y={y} />
        <Envelope points={result.second} x={x} y={y} />
        <polygon points={polygonPoints(result.first, x, y)} fill={color.lime} fillOpacity=".16"
          stroke={color.lime} strokeWidth="2" />
        <polygon points={polygonPoints(result.second, x, y)} fill={color.teal} fillOpacity=".16"
          stroke={color.teal} strokeWidth="2" strokeDasharray="7 2" />
      </g>}
    </Plane>
  </Lab>;
}
