import React, { useMemo, useState } from 'react';
import { projectionDefaults, projectionScene } from './projection.js';
import { average, createCamera, cross, dot, hutCorners, hutFaces, rasterise, shade, subtract, toCss, unit } from './scene.js';
import { Dot, Eye, Line, Ray, Render, Shape, tone } from '../parts.jsx';
import { Bench, c, ChipToggle, ControlGroup, degrees, Drawing, FigurePlot, Legend, metres, PlotStage, Segmented, Select, Slider, StagePair } from './bench.jsx';

const names = ['Front', 'Right wall', 'Back', 'Left wall', 'Right roof', 'Left roof'];
const listed = hutFaces.flatMap(({ name, paint, triangles }) => triangles.map(indices => ({ name, paint, indices })));
const paints = { wall: [0.62, 0.45, 0.28], roof: [0.56, 0.13, 0.08] };

/** Hut with the triangles of some faces listed backwards. Normals follow the order of the corners. */
export function hutMesh({ reversed = [], smooth = false }) {
  const triangles = listed.map(({ name, paint, indices }) => {
    const order = reversed.includes(name) ? [indices[0], indices[2], indices[1]] : indices;
    const points = order.map(index => hutCorners[index]);
    const area = cross(subtract(points[1], points[0]), subtract(points[2], points[0]));
    return { name, paint, order, points, area, normal: unit(area) };
  });
  const sums = hutCorners.map((_, index) => triangles.filter(({ order }) => order.includes(index)).reduce((sum, { area }) => sum.map((value, axis) => value + area[axis]), [0, 0, 0]));
  return smooth ? triangles.map(triangle => ({ ...triangle, corners: triangle.order.map(index => Math.hypot(...sums[index]) < 1e-9 ? null : unit(sums[index])) })) : triangles;
}

export function MeshLab() {
  const [turn, setTurn] = useState(35);
  const [face, setFace] = useState('none');
  const [cull, setCull] = useState(true);
  const [smooth, setSmooth] = useState(false);
  const angle = turn * Math.PI / 180;
  const camera = useMemo(() => createCamera({ eye: [6.6 * Math.sin(angle), 2.6, 6.6 * Math.cos(angle)], target: [0, 0.9, 0], fov: 30, aspect: 4 / 3 }), [angle]);
  const mesh = useMemo(() => hutMesh({ reversed: face === 'none' ? [] : [face], smooth }), [face, smooth]);
  const facing = mesh.filter(({ normal, points }) => dot(normal, subtract(camera.eye, points[0])) > 0);
  const drawn = cull ? facing : mesh;
  const rows = useMemo(() => {
    const [width, height] = [72, 54];
    const hits = rasterise({ width, height, camera, triangles: drawn });
    return Array.from({ length: height }, (_, r) => Array.from({ length: width }, (_, k) => {
      const hit = hits[r * width + k];
      if (!hit) return null;
      const { triangle } = hit;
      const known = triangle.corners?.every(Boolean);
      const normal = known ? unit([0, 1, 2].map(axis => dot(hit.weights, triangle.corners.map(corner => corner[axis])))) : triangle.normal;
      return shade({ ...hit, triangle: { ...triangle, normal } }, { shadows: false, paint: () => paints[triangle.paint] }).map(value => Math.round(value * 40) / 40);
    }));
  }, [camera, drawn]);
  // Faces that would be seen if every triangle were listed properly.
  const real = listed.filter(({ indices, name }) => { const points = indices.map(index => hutCorners[index]); const normal = unit(cross(subtract(points[1], points[0]), subtract(points[2], points[0]))); return dot(normal, subtract(camera.eye, points[0])) > 0 && name === face; }).length;
  const missing = cull && real > 0;
  return <Bench caption="The hut has 10 corners and 14 triangles. The small arrows show the direction that follows from the corner order. The light comes from the upper left and stays in place while the camera walks around."
    items={[['Triangles drawn', `${drawn.length} of 14`], ['Triangles facing the camera', facing.length], ['Stored corners', smooth ? '10' : '26 (shared inside each flat face)']]}
    result={face === 'none' ? cull ? 'Every triangle is listed anticlockwise, so culling removes only the far sides. The picture does not change.' : 'All 14 triangles are drawn. The near ones cover the far ones.'
      : missing ? `The ${face} is listed backwards. Culling takes it for a far side and leaves a hole.`
        : cull ? `The ${face} is listed backwards. From here you should not see it, yet culling now keeps it.` : real > 0 ? `The ${face} is listed backwards. It is drawn, but its arrow points inwards and its light is wrong.` : `The ${face} is listed backwards, so its arrow points inwards. From here the face itself is hidden.`}>
    <PlotStage formula="Hut from its triangles" status={missing ? 'hole' : `${drawn.length} triangles`} tone={missing ? 'danger' : 'success'}>
      <Drawing height={width => Math.min(520, width - 16) * 0.75 + 16} maxWidth={560} label={`Hut seen from ${turn} degrees. ${drawn.length} of 14 triangles are drawn.${missing ? ` The ${face} is missing.` : ''}`}>
        {width => {
          const w = Math.min(520, width - 16);
          const left = (width - w) / 2;
          const at = point => { const [x, y] = camera.toPixel(point, w, w * 0.75); return [left + x, 8 + y]; };
          return <>
            <Render x={left} y={8} cell={w / 72} rows={rows} css={colour => colour ? toCss(colour) : c.plot} />
            {drawn.map(({ points }, k) => <Shape key={k} points={points.map(at)} opacity={0} width={facing.includes(drawn[k]) ? 1.6 : 0.8} dash={facing.includes(drawn[k]) ? undefined : '3 3'} />)}
            {hutFaces.map(({ name }) => { const parts = mesh.filter(triangle => triangle.name === name); if (!parts.some(part => drawn.includes(part))) return null; const points = parts.flatMap(part => part.points); const middle = average(points); const tip = middle.map((value, axis) => value + 0.55 * parts[0].normal[axis]); return <Ray key={name} from={at(middle)} to={at(tip)} tone={name === face ? tone.bad : tone.normal} width={2.6} />; })}
          </>;
        }}
      </Drawing>
    </PlotStage>
    <Legend items={[['Triangle edge', tone.shape], ['Direction from the corner order', tone.normal], ['Listed backwards', tone.bad]]} />
    <ControlGroup title="Mesh and camera">
      <Slider name="Walk around the hut" min={0} max={355} step={5} value={turn} format={degrees} onChange={setTurn} />
      <Select name="Listed backwards" value={face} onChange={setFace} options={[['none', 'Nothing'], ...hutFaces.map(({ name }, k) => [name, names[k]])]} />
      <ChipToggle label="Skip triangles that face away" checked={cull} onChange={setCull} />
      <ChipToggle label="Average the light over shared corners" checked={smooth} onChange={setSmooth} />
    </ControlGroup>
  </Bench>;
}

const format = values => values ? values.map(value => (Math.abs(value) < 0.0005 ? 0 : value).toFixed(3)).join(', ') : 'Undefined';
export function ProjectionLab({ initialProjection = 'perspective' }) {
  const [state, setState] = useState(() => ({ ...projectionDefaults, projection: initialProjection }));
  const [matrix, setMatrix] = useState('PVM');
  const update = name => value => setState(previous => ({ ...previous, [name]: value }));
  const scene = projectionScene(state);
  const [nearLeft, nearRight, farLeft, farRight] = scene.frustum;
  const orthographic = state.projection === 'orthographic';
  const slider = (id, name, min, max, step = 0.25, show = metres(2)) => <Slider key={id} name={name} min={min} max={max} step={step} value={state[id]} format={show} onChange={update(id)} />;
  const [cx, cy, , cw] = scene.clip[0];
  const seen = cw > 0 && Math.abs(cx) <= cw && Math.abs(cy) <= cw;
  const wide = Math.max(...scene.ndcEdges.flat().map(([x]) => x)) - Math.min(...scene.ndcEdges.flat().map(([x]) => x));
  return <Bench caption="Right-handed world with Y up, a square picture, and a camera that keeps looking at its target at Z = −8 m. If you move only the camera, it also turns. The plan shows at most the first 14 m of the view volume. The picture shows edges only, so near parts do not hide far ones. The marked corner is (−1, −1, −1) m in the cube’s own frame."
    items={[['World XYZ (m)', format(scene.world[0].slice(0, 3))], ['View XYZ (m)', format(scene.view[0].slice(0, 3))], ['Clip XYZW', format(scene.clip[0])], ['NDC XYZ before clipping', format(scene.firstNdc)], ['Cube vertices inside', scene.insideCount + ' / 8'], ['Cube edges visible', scene.ndcEdges.length + ' / 12']]}
    result={scene.ndcEdges.length === 0 ? 'No part of the cube is inside the view volume, so the picture is empty.' : scene.insideCount < 8 ? `The view volume cuts the cube. ${scene.insideCount ? `Only ${scene.insideCount} of its 8 corners ${scene.insideCount === 1 ? 'is' : 'are'}` : 'None of its 8 corners is'} inside, and the edges end at the boundary.` : `The whole cube is inside and takes up ${Math.round(50 * wide)}% of the picture’s width.`}>
    <StagePair>
      <PlotStage formula="World from above" status={orthographic ? 'box volume' : 'pyramid volume'}>
        <Drawing height={width => Math.min(360, width) * 1.02} maxWidth={360} label="World plan view showing the cube, the camera and its view volume">
          {(width, height) => <><defs><clipPath id="gfx-plan"><rect x="50" y="30" width={width - 62} height={height - 78} /></clipPath></defs>
            <FigurePlot x={50} y={30} w={width - 62} h={height - 78} xDomain={[-10, 10]} yDomain={[16, -4]} xTicks={[-10, 0, 10]} yTicks={[[0, '0'], [8, '−8'], [16, '−16']]} xLabel="World X (m)" yLabel="World Z (m)">{(px, py) => { const at = p => [px(p[0]), py(-p[2])]; const [ex, ey] = at(scene.eye); const direction = [nearLeft, nearRight].map(at); const mid = [(direction[0][0] + direction[1][0]) / 2, (direction[0][1] + direction[1][1]) / 2]; return <g clipPath="url(#gfx-plan)">
              <Shape points={[nearLeft, nearRight, farRight, farLeft].map(at)} tone={tone.view} opacity={0.1} /><Line from={at(nearLeft)} to={at(nearRight)} tone={tone.view} width={4} />
              {scene.worldEdges.map(([a, b], k) => <Line key={k} from={at(a)} to={at(b)} tone={tone.shape} width={2.4} />)}<Dot x={at(scene.world[0])[0]} y={at(scene.world[0])[1]} r={5} tone={tone.good} />
              <Eye x={ex} y={ey} deg={Math.atan2(ey - mid[1], mid[0] - ex) * 180 / Math.PI} /></g>; }}</FigurePlot></>}
        </Drawing>
      </PlotStage>
      <PlotStage formula="Camera picture" status={`${scene.ndcEdges.length} of 12 edges`} tone={scene.ndcEdges.length ? 'success' : 'danger'}>
        <Drawing height={width => Math.min(360, width) * 1.02} maxWidth={360} label="Camera picture from −1 to 1 with the visible cube edges">
          {(width, height) => <FigurePlot x={50} y={30} w={width - 62} h={height - 78} xDomain={[-1, 1]} yDomain={[-1, 1]} xTicks={[-1, 0, 1]} yTicks={[-1, 0, 1]} xLabel="Across the picture" yLabel="Up the picture">{(px, py) => <>
            {scene.ndcEdges.map(([a, b], k) => <Line key={k} from={[px(a[0]), py(a[1])]} to={[px(b[0]), py(b[1])]} tone={tone.shape} width={2.4} />)}
            {seen && <Dot x={px(cx / cw)} y={py(cy / cw)} r={5} tone={tone.good} />}</>}</FigurePlot>}
        </Drawing>
      </PlotStage>
    </StagePair>
    <Legend items={[['Cube', tone.shape], ['Followed corner', tone.good, 'dot'], ['Camera and view volume', tone.view, 'band'], ['Near plane', tone.view]]} />
    <ControlGroup title="Model: place the cube">
      {slider('x', 'Model X (m)', -4, 4)}{slider('y', 'Model Y (m)', -3, 3)}{slider('z', 'Model Z (m)', -12, -1)}{slider('rotation', 'Model yaw (°)', -180, 180, 5, degrees)}{slider('scale', 'Uniform scale (×)', 0.25, 2, 0.25, value => value.toFixed(2) + ' ×')}
    </ControlGroup>
    <ControlGroup title="View: place the camera">
      {slider('cameraX', 'Camera X (m)', -4, 4)}{slider('cameraY', 'Camera Y (m)', -4, 4)}{slider('cameraZ', 'Camera Z (m)', -3, 4)}{slider('targetX', 'Target X (m)', -4, 4)}{slider('targetY', 'Target Y (m)', -4, 4)}
    </ControlGroup>
    <ControlGroup title="Projection: make the picture">
      <Segmented label="Projection type" value={state.projection} onChange={update('projection')} options={[['perspective', 'Perspective'], ['orthographic', 'Orthographic']]} />
      <Select name="Clip convention" value={state.api} onChange={update('api')} options={[['webgpu', 'WebGPU (0 to 1)'], ['webgl', 'WebGL2 (−1 to 1)']]} />
      {slider('fov', orthographic ? 'Matched field of view at 5 m (°)' : 'Vertical field of view (°)', 25, 100, 1, degrees)}{slider('near', 'Near plane (m)', 0.25, 10)}{slider('far', 'Far plane (m)', 12, 60, 1, metres(0))}
    </ControlGroup>
    <ControlGroup title="Numbers in the matrix">
      <Select name="Matrix readout" value={matrix} onChange={setMatrix} options={[['PVM', 'Combined P × V × M'], ['M', 'Model M'], ['V', 'View V'], ['P', 'Projection P']]} />
      <div className="gfx-matrix" role="table" aria-label={matrix + ' matrix'}>
        {scene.matrices[matrix].map((row, i) => <div key={i} role="row" style={{ display: 'contents' }}>{row.map((value, j) => <span key={j} role="cell">{format([value])}</span>)}</div>)}
      </div>
    </ControlGroup>
  </Bench>;
}
