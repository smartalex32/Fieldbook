import React, { useMemo, useState } from 'react';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { applyTransform, lasClasses, projectDirection, projectPoints, sceneGeometry, wrenGround, wrenScene, yawTransform } from './cloud-models.js';
import { errorBudget } from './scanning-models.js';
import { Choice, Controls, DataTable, Lab, Mark, Range, metres, muted, primary, secondary } from './LabParts.jsx';

const scene = wrenScene();
const centre = [20, 20, 9];
const sx = u => 170 + 3.35 * u;
const sy = v => 130 - 3.35 * v;
const coordinates = point => [point.x, point.y, point.z];
const makePoint = ([x, y, z]) => ({ x, y, z });
const modes = {
  class: 'LAS class and shape', elevation: 'Elevation and symbol size', returns: 'Return order and shape',
  uncertainty: 'Illustrative vertical uncertainty', normals: 'Neighbourhood normals', mesh: 'Terrain triangle preview',
};
const classKey = [
  '▲ GND · class 2', '● VEG · classes 3–5', '■ BLD · class 6', '× NOISE · classes 7 / 18', '◆ WATER · class 9',
];
const modelMesh = Array.from({ length: 8 }, (_, i) =>
  Array.from({ length: 8 }, (_, j) => [i * 5, j * 5]),
).flat().flatMap(([x, y]) => [
  [[x, y], [x + 5, y], [x, y + 5]],
  [[x + 5, y], [x + 5, y + 5], [x, y + 5]],
]).map(triangle => triangle.map(([x, y]) => ({ x, y, z: wrenGround(x, y) })));

function verticalScatter(point) {
  const scanAngleDeg = (point.x - 20) * 1.5;
  return errorBudget({
    heightM: 1000, scanAngleDeg, sigmaRangeM: 0.02, sigmaAngleMrad: 0.2, sigmaGnssZM: 0.03,
  }).vertical;
}

export default function CloudLab({ initialMode = 'class' }) {
  const [azimuth, setAzimuth] = useState(30);
  const [elevation, setElevation] = useState(35);
  const [slice, setSlice] = useState(20);
  const [onlySlice, setOnlySlice] = useState('all');
  const [mode, setMode] = useState(initialMode);
  const [budget, setBudget] = useState(200);
  const [yaw, setYaw] = useState(0);
  const [k, setK] = useState(8);
  const shift = yaw === 0 ? [0, 0, 0] : [2, 0, 1];
  const matrix = yawTransform(yaw, ...shift);
  const transform = point => ({ ...point, ...makePoint(applyTransform(matrix, coordinates(point))) });
  const cloud = scene.map(transform);
  const view = points => projectPoints(points, azimuth, elevation, centre);
  const points = view(cloud.map((point, i) => ({ ...point, id: i }))
    .filter(point => onlySlice === 'all' || Math.abs(point.y - slice) <= 3)
    .filter((_, i, eligible) => eligible.length <= budget
      || Math.floor(i * budget / eligible.length) !== Math.floor((i + 1) * budget / eligible.length)));
  const geometry = useMemo(() => mode === 'normals' ? sceneGeometry(scene, k) : null, [mode, k]);
  const plane = view([
    { x: 0, y: slice, z: 0, corner: 0 }, { x: 40, y: slice, z: 0, corner: 1 },
    { x: 40, y: slice, z: 25, corner: 2 }, { x: 0, y: slice, z: 25, corner: 3 },
  ]).sort((a, b) => a.corner - b.corner);
  const mesh = mode === 'mesh'
    ? modelMesh.filter(tri => onlySlice === 'all' || tri.some(point => Math.abs(transform(point).y - slice) <= 3))
      .map(verts => {
        const projected = view(verts.map(transform));
        return { projected, depth: projected.reduce((sum, vertex) => sum + vertex.depth, 0) / 3 };
      }).sort((a, b) => a.depth - b.depth)
    : [];
  const projectedPath = projected => projected.map(point => sx(point.u) + ',' + sy(point.v)).join(' ');
  const sample = cloud[0];
  const key = mode === 'returns' ? '● First of several · ■ intermediate · ◆ last of several · ▲ only return'
    : mode === 'elevation' ? 'Larger open circles indicate greater elevation.'
    : mode === 'uncertainty' ? 'Larger open diamonds indicate greater estimated vertical scatter.'
    : classKey.join('   ');
  return <Lab frame="Wren Hollow local east, north, up · benchmark height zero · orthographic projection"
    note="Fixed synthetic returns within a 40 m × 40 m patch. View rotation changes the camera. Transform yaw rotates the cloud about the site origin and adds a +2 m east, +1 m up shift when nonzero. The ±3 m slice uses map northing. Mesh mode samples known terrain on a 5 m grid to illustrate triangle faces. Uncertainty mode assigns illustrative look angles across the patch.">
    <Controls>
      <Choice label="Point encoding" value={mode} set={setMode} options={modes} />
      <Choice label="Slice visibility" value={onlySlice} set={setOnlySlice} options={{ all: 'Full cloud with slice guide', slice: 'Only points in slice' }} />
      <Range label="View azimuth" value={azimuth} set={setAzimuth} min={0} max={360} step={15} unit="°" />
      <Range label="View elevation" value={elevation} set={setElevation} min={5} max={85} step={5} unit="°" />
      <Range label="Slice northing" value={slice} set={setSlice} min={0} max={40} step={2} unit="m" />
      <Range label="Visible point budget" value={budget} set={setBudget} min={20} max={200} step={10} unit="points" />
      <Range label="Transform yaw" value={yaw} set={setYaw} min={-30} max={30} step={5} unit="°" />
      {mode === 'normals' && <Range label="Normal neighbourhood size" value={k} set={setK} min={3} max={20} unit="points" />}
    </Controls>
    <figure className="lab-figure extra-plot square-plot">
      <svg viewBox="0 0 340 280" role="img" aria-label="Rotatable local east north up cloud with slice plane, scale bar and axis triad">
        {mesh.map(({ projected }, i) => <polygon key={i} points={projectedPath(projected)}
          fill={secondary} fillOpacity="0.12" stroke={muted} strokeWidth="0.7" />)}
        <polygon points={projectedPath(plane)} fill={secondary} fillOpacity="0.1"
          stroke={secondary} strokeDasharray="5 4" />
        {points.map(point => {
          const cls = lasClasses[point.cls];
          const scatter = verticalScatter(scene[point.id]);
          const shape = mode === 'returns' ? point.of === 1 ? 'triangle' : point.ret === point.of ? 'diamond' : point.ret === 1 ? 'circle' : 'square'
            : mode === 'elevation' ? 'circle' : mode === 'uncertainty' ? 'diamond' : cls.shape;
          const tone = mode === 'returns' ? point.ret === 1 && point.of > 1 ? primary : secondary
            : mode === 'elevation' || mode === 'uncertainty' ? primary : cls.tone;
          const size = mode === 'elevation' ? Math.max(2, Math.min(7, 2 + point.z / 5))
            : mode === 'uncertainty' ? 2 + 40 * scatter : 3;
          const normal = geometry?.[point.id];
          const vector = normal?.normalReliable && projectDirection(
            applyTransform(yawTransform(yaw, 0, 0, 0), normal.normal), azimuth, elevation);
          return <g key={point.id} opacity={onlySlice === 'all' && Math.abs(point.y - slice) > 3 ? 0.7 : 1}>
            <Mark x={sx(point.u)} y={sy(point.v)} tone={tone} shape={shape} size={size}
              open={mode === 'elevation' || mode === 'uncertainty'} />
            {vector && <line x1={sx(point.u)} y1={sy(point.v)} x2={sx(point.u) + 12 * vector[0]} y2={sy(point.v) - 12 * vector[1]}
              stroke="var(--text)" strokeWidth="1.2" />}
          </g>;
        })}
        {[['E', [1, 0, 0]], ['N', [0, 1, 0]], ['U', [0, 0, 1]]].map(([label, vector]) => {
          const [u, v] = projectDirection(vector, azimuth, elevation);
          return <g key={label}>
            <line x1="37" y1="238" x2={37 + 22 * u} y2={238 - 22 * v} stroke="var(--text)" />
            <text className="lidar-label" x={37 + 29 * u} y={238 - 29 * v}>{label}</text>
          </g>;
        })}
        <path d="M270 249v8m0-4h33.5m0-4v8" fill="none" stroke="var(--text)" />
        <text className="lidar-label" x="287" y="270" textAnchor="middle">10 m</text>
      </svg>
    </figure>
    <p className="lab-caption">{key}</p>
    <Metrics items={[
      ['Visible points', points.length], ['Northing slice', slice + ' ± 3 m'],
      ['First record E, N, U', coordinates(sample).map(value => value.toFixed(2)).join(', ') + ' m'],
      ...(mode === 'normals' ? [['Visible fitted normals', points.filter(point => geometry[point.id].normalReliable).length]] : []),
      ...(mode === 'mesh' ? [['Terrain triangles', mesh.length]] : []),
      ...(mode === 'uncertainty' && points.length ? [['Largest visible vertical scatter', metres(Math.max(...points.map(point => verticalScatter(scene[point.id]))))]] : []),
    ]} />
    <DataTable title="Inspect visible point records" headers={['ID', 'East (m)', 'North (m)', 'Up (m)', 'LAS class', 'Return', ...(geometry ? ['Normal E, N, U'] : mode === 'uncertainty' ? ['Vertical scatter (m)'] : [])]}
      rows={points.length ? points.map(point => [
        point.id + 1, ...coordinates(point).map(value => value.toFixed(2)), point.cls + ' ' + lasClasses[point.cls].name,
        point.ret + ' of ' + point.of,
        ...(geometry ? [geometry[point.id].normalReliable
          ? applyTransform(yawTransform(yaw, 0, 0, 0), geometry[point.id].normal).map(value => value.toFixed(2)).join(', ')
          : 'Weak plane'] : mode === 'uncertainty' ? [verticalScatter(scene[point.id]).toFixed(3)] : []),
      ]) : [['No points in slice', '—', '—', '—', '—', '—', ...(geometry || mode === 'uncertainty' ? ['—'] : [])]]} />
  </Lab>;
}
