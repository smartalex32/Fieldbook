import React from 'react';
import { c } from '../../../components/lab/SystemFigure.jsx';
import { Curve, FigurePlot, samples } from '../../../components/lab/FigurePlot.jsx';
import { Turn } from '../../../components/lab/MotionFigure.jsx';
import { storedDepth } from '../labs/depth.js';
import { createCamera, dot, hutCorners, hutTriangles, renderPicture, shade, toCss } from '../labs/scene.js';
import { Dot, Eye, Head, Line, Ray, Render, Shape, Text, tone } from '../parts.jsx';

function IndexedTile() {
  const at = ([x, y]) => [40 + x * 56, 176 - y * 48];
  const points = [[0, 0], [2, 0], [0, 3], [2, 3]].map(at);
  const names = ['0', '1', '2', '3'];
  return <>
    <Shape points={[points[0], points[1], points[2]]} /><Shape points={[points[1], points[3], points[2]]} tone={tone.view} />
    {points.map(([x, y], index) => <g key={index}><Dot x={x} y={y} r={11} open /><Text x={x} y={y + 5} halo="none">{names[index]}</Text></g>)}
    <Head x={210} y={26}>Four corners</Head>
    {['0: (0, 0, 0)', '1: (2, 0, 0)', '2: (0, 3, 0)', '3: (2, 3, 0)'].map((text, index) => <Text key={text} x={210} y={46 + index * 18} anchor="start">{text}</Text>)}
    <Head x={210} y={136}>Two triangles</Head><Text x={210} y={157} anchor="start" tone={tone.shape}>0, 1, 2</Text><Text x={210} y={176} anchor="start" tone={tone.view}>1, 3, 2</Text>
    <Text x={270} y={167} anchor="start" tone={c.muted}>1 and 2 are shared</Text>
  </>;
}

const view = createCamera({ fov: 25, target: [0, 0.95, 0], aspect: 1 });
const inFrame = (point, x, y, size) => { const [px, py] = view.toPixel(point, size, size); return [x + px, y + py]; };
const facing = triangle => dot(triangle.normal, view.eye.map((value, axis) => value - triangle.points[0][axis])) > 0;
function HutMesh() {
  return <>
    {hutCorners.map((point, index) => { const [x, y] = inFrame(point, 2, 20, 124); return <Dot key={index} x={x} y={y} r={4} />; })}
    {hutTriangles.map((triangle, index) => <Shape key={index} points={triangle.points.map(p => inFrame(p, 138, 20, 124))} opacity={0} width={1.4} />)}
    {hutTriangles.filter(facing).map((triangle, index) => <polygon key={index} points={triangle.points.map(p => inFrame(p, 272, 20, 124).map(v => v.toFixed(1)).join(',')).join(' ')} fill={toCss(shade({ triangle, point: triangle.points[0] }, { shadows: false }))} stroke={toCss(shade({ triangle, point: triangle.points[0] }, { shadows: false }))} strokeWidth=".8" />)}
    <Text x={64} y={170}>10 corners</Text><Text x={200} y={170}>14 triangles</Text><Text x={336} y={170}>filled surfaces</Text>
  </>;
}

function HardEdge() {
  const corner = [1, 1, 1];
  const camera = createCamera({ eye: [5, 4.2, 6.5], target: [0.6, 0.85, 0.5], fov: 17, aspect: 1 });
  const at = p => { const [x, y] = camera.toPixel(p, 200, 200); return [x, y + 2]; };
  const faces = [[[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]]];
  const normals = [[0, 0, 1], [1, 0, 0], [0, 1, 0]];
  return <>
    {faces.map((face, index) => <Shape key={index} points={face.map(at)} opacity={[0.12, 0.3, 0.05][index]} />)}
    {normals.map((n, index) => <Ray key={index} from={at(corner)} to={at(corner.map((value, axis) => value + 0.75 * n[axis]))} tone={tone.normal} width={2.6} />)}
    <Dot x={at(corner)[0]} y={at(corner)[1]} r={5.5} />
    <Head x={214} y={58}>One place, three corners</Head>
    {['(1, 1, 1), faces up', '(1, 1, 1), faces right', '(1, 1, 1), faces front'].map((text, index) => <Text key={text} x={214} y={82 + index * 20} anchor="start">{text}</Text>)}
  </>;
}

function WindingOrder() {
  const base = [[30, 120], [160, 120], [70, 30]];
  return <>{[[0, ['A', 'B', 'C'], tone.good], [204, ['A', 'C', 'B'], tone.bad]].map(([dx, names, colour], index) => { const points = base.map(([x, y]) => [x + dx, y]); const [mx, my] = [87 + dx, 88]; return <g key={dx}>
    <Shape points={points} tone={colour} />{points.map(([x, y], k) => <Text key={k} x={x + [-10, 11, 0][k]} y={y + [14, 14, -9][k]}>{names[k]}</Text>)}
    <Turn cx={mx} cy={my} r={21} from={index ? 200 : -60} to={index ? -60 : 200} color={colour} />
    <circle cx={mx} cy={my} r="7" fill={c.plot} stroke={tone.normal} strokeWidth="2" />{index ? <path d={`M${mx - 4} ${my - 4}l8 8m0 -8l-8 8`} stroke={tone.normal} strokeWidth="2" /> : <circle cx={mx} cy={my} r="2.6" fill={tone.normal} />}
    <Text x={mx + 8} y={158}>{index ? 'clockwise: faces away' : 'anticlockwise: faces you'}</Text></g>; })}</>;
}

function StretchedNormal() {
  const panels = [['before', [1, 1], [1, -1], '1 − 1 = 0', tone.good], ['stretched along', [2, 1], [2, -1], '4 − 1 = 3', tone.bad], ['corrected', [2, 1], [0.5, -1], '1 − 1 = 0', tone.good]];
  return <>{panels.map(([name, edge, normal, sum, colour], index) => { const [x, y] = [[36, 156, 284][index], 74]; return <g key={name}>
    <Line from={[x - edge[0] * 10, y + edge[1] * 10]} to={[x + edge[0] * 34, y - edge[1] * 34]} tone={tone.shape} width={3.4} /><Ray from={[x, y]} to={[x + normal[0] * 34, y - normal[1] * 34]} tone={index === 1 ? tone.bad : tone.normal} width={2.6} />
    <Head x={x - 22} y={16}>{name}</Head><Text x={x - 22} y={140} anchor="start" tone={colour}>{sum}</Text><Text x={x - 22} y={158} anchor="start" tone={colour}>{index === 1 ? 'not square' : 'square'}</Text></g>; })}</>;
}

function ThreeFrames() {
  const panels = [['Local', '(1, 1, 0)', null, [0, 0], [1, 0]], ['World', '(3, 1, −5)', [1, 0], [2, -5], [3, -5]], ['Camera', '(2, 1, −5)', [0, 0], [1, -5], [2, -5]]];
  return <>{panels.map(([name, values, eye, base, point], index) => { const at = ([x, z]) => [22 + index * 132 + (x + 0.6) * 24, 150 + z * 20 - (index === 0 ? 50 : 0)]; return <g key={name}>
    <Head x={12 + index * 132} y={18}>{name}</Head>
    <path d={`M${at([-0.6, 0])[0]} ${at([0, 0])[1]}H${at([3.7, 0])[0]}M${at([0, 0])[0]} ${at([0, 1])[1] - 8}V${at([0, index ? -5.8 : -2])[1]}`} stroke={c.axis} strokeWidth="1.4" />
    {eye && <Eye x={at(eye)[0]} y={at(eye)[1]} deg={90} />}
    <rect x={at(base)[0] - 24} y={at(base)[1] - 20} width="48" height="40" fill={tone.shape} fillOpacity=".14" stroke={tone.shape} strokeWidth="2" /><Dot x={at(point)[0]} y={at(point)[1]} r={5.5} tone={tone.normal} />
    <Text x={12 + index * 132} y={190} anchor="start" tone={tone.normal}>{values}</Text></g>; })}</>;
}

function OrderMatters() {
  const flag = [[0, 0], [0, 1.6], [1, 1.2], [0, 0.8]];
  const turn = ([x, y]) => [-y, x];
  const move = ([x, y]) => [x + 3, y];
  const draw = (points, at, colour, dash) => <Shape points={points.map(at)} tone={colour} dash={dash} opacity={dash ? 0.04 : 0.25} />;
  return <>{[['Turn, then move', p => move(turn(p)), turn, 50], ['Move, then turn', p => turn(move(p)), move, 256]].map(([name, full, half, x0]) => { const at = ([x, y]) => [x0 + x * 27, 134 - y * 27]; return <g key={name}>
    <Head x={x0 - 40} y={18}>{name}</Head><path d={`M${x0 - 44} 134H${x0 + 124}M${x0} 144V28`} stroke={c.axis} strokeWidth="1.4" />
    {draw(flag, at, tone.rest, '4 3')}{draw(flag.map(half), at, tone.shape, '4 3')}{draw(flag.map(full), at, tone.shape)}</g>; })}
    <Text x={8} y={166} anchor="start" tone={c.muted}>grey: start, dashed blue: after the first step, filled: result</Text></>;
}

function NdcToPixels() {
  const ndc = ([x, y]) => [84 + x * 62, 92 - y * 62];
  const pixel = ([x, y]) => [252 + x * 124 / 800, 30 + y * 124 / 800];
  return <>
    <Head x={22} y={18}>−1 to 1</Head><Head x={252} y={18}>800 × 800 pixels</Head>
    <rect x="22" y="30" width="124" height="124" fill={tone.shape} fillOpacity=".07" stroke={tone.shape} strokeWidth="2" /><path d="M22 92H146M84 30V154" stroke={c.axis} strokeWidth="1.2" />
    <rect x="252" y="30" width="124" height="124" fill={tone.view} fillOpacity=".07" stroke={tone.view} strokeWidth="2" />
    <Dot x={ndc([0.4, 0.2])[0]} y={ndc([0.4, 0.2])[1]} r={5.5} tone={tone.normal} /><Text x={ndc([0.4, 0.2])[0] + 2} y={ndc([0.4, 0.2])[1] - 12}>(0.4, 0.2)</Text>
    <path d={`M${pixel([560, 0])[0]} 30V${pixel([0, 320])[1]}H252`} fill="none" stroke={tone.normal} strokeWidth="1.6" strokeDasharray="4 3" /><Dot x={pixel([560, 320])[0]} y={pixel([560, 320])[1]} r={5.5} tone={tone.normal} /><Text x={pixel([560, 320])[0] - 14} y={pixel([0, 320])[1] + 22}>(560, 320)</Text>
    <Ray from={[162, 92]} to={[236, 92]} tone={c.axis} /><Text x={84} y={176} tone={c.muted}>0 in the middle</Text><Text x={314} y={176} tone={c.muted}>0 at the top left</Text>
  </>;
}

function MemoryOrder() {
  const cell = (x, y, value, strong) => <g key={x + '-' + y}><rect x={x} y={y} width="28" height="28" rx="3" fill={strong ? tone.shape : tone.rest} fillOpacity={strong ? 0.3 : 0.08} stroke={strong ? tone.shape : tone.rest} strokeWidth="1.4" /><Text x={x + 14} y={y + 19} halo="none">{value}</Text></g>;
  const strip = order => order.map((value, index) => cell(130 + index * 28, 0, value, [1, 2, 3].includes(value)));
  return <>
    <Head x={8} y={18}>On paper</Head>{Array.from({ length: 9 }, (_, index) => cell(8 + index % 3 * 28, 30 + Math.floor(index / 3) * 28, index + 1, index < 3))}
    <Head x={130} y={18}>In memory, row by row</Head><g transform="translate(0 28)">{strip([1, 2, 3, 4, 5, 6, 7, 8, 9])}</g>
    <Head x={130} y={92}>In memory, column by column</Head><g transform="translate(0 102)">{strip([1, 4, 7, 2, 5, 8, 3, 6, 9])}</g>
  </>;
}

function Foreshortening() {
  const at = ([x, y]) => [40 + x * 32, 104 - y * 34];
  const eye = at([0, 0]);
  return <>
    <Eye x={eye[0]} y={eye[1]} />
    <path d={`M${at([2, 0])[0]} 40V168`} stroke={tone.view} strokeWidth="2.4" /><Text x={at([2, 0])[0]} y={30} tone={tone.view}>picture</Text>
    {[[5, tone.shape], [10, tone.normal]].map(([distance, colour]) => <g key={distance}>
      {[1, -1].map(side => <Line key={side} from={eye} to={at([distance, side])} tone={colour} width={1.4} dash="4 3" />)}
      <Line from={at([distance, -1])} to={at([distance, 1])} tone={colour} width={5} /><Text x={at([distance, 0])[0]} y={160}>{distance} m</Text></g>)}
    <Line from={at([2, -0.4])} to={at([2, 0.4])} tone={tone.shape} width={6} /><Line from={at([2.12, -0.2])} to={at([2.12, 0.2])} tone={tone.normal} width={6} />
    <Text x={200} y={188}>Twice as far away: half as tall in the picture.</Text>
  </>;
}

const close = { eye: [2.7, 1.9, 3.9], target: [0.3, 0.8, 0], fov: 62, aspect: 4 / 3 };
function TwoCameras() {
  return <>{[[false, 'perspective', 8], [true, 'orthographic', 206]].map(([orthographic, name, x]) => <g key={name}><Render x={x} y={8} cell={3.1} rows={renderPicture({ width: 60, height: 45, camera: createCamera({ ...close, orthographic, near: 0.1 }), grid: 2 })} /><Text x={x + 93} y={168}>{name}</Text></g>)}</>;
}

function DepthCurves() {
  return <FigurePlot x={48} y={28} w={232} h={130} xDomain={[1, 9]} yDomain={[0, 1]} xTicks={[1, 3, 5, 7, 9]} yTicks={[0, 0.5, 1]} xLabel="Distance (m)" yLabel="Stored depth">{(px, py) => <>
    <Curve points={samples(d => storedDepth(d, 1, 9), 1, 9)} px={px} py={py} tone={tone.shape} width={3} /><Curve points={[[1, 0], [9, 1]]} px={px} py={py} tone={tone.view} width={3} dash="7 5" />
    <Text x={px(9) + 9} y={py(0.93)} anchor="start" tone={tone.shape}>perspective</Text><Text x={px(9) + 9} y={py(0.6)} anchor="start" tone={tone.view}>orthographic</Text><Text x={px(9) + 9} y={py(0.6) + 18} anchor="start" tone={tone.view}>(dashed)</Text>
  </>}</FigurePlot>;
}

function NearFar() {
  const at = ([z, x]) => [34 + z * 27, 86 - x * 27];
  const reach = Math.tan(16 * Math.PI / 180);
  const volume = [[2, -2 * reach], [2, 2 * reach], [9, 9 * reach], [9, -9 * reach]];
  const block = ([z, x], w, h, colour, dash) => <rect x={at([z, x])[0] - w / 2} y={at([z, x])[1] - h / 2} width={w} height={h} fill={colour} fillOpacity=".3" stroke={colour} strokeWidth="2" strokeDasharray={dash} />;
  return <>
    <Shape points={volume.map(at)} tone={tone.view} opacity={0.08} /><path d={[1, -1].map(side => `M${at([0, 0]).join(' ')}L${at([2, 2 * side * reach]).join(' ')}`).join('')} stroke={tone.view} strokeWidth="1.4" strokeDasharray="4 3" />
    <Eye x={at([0, 0])[0]} y={at([0, 0])[1]} />{block([1.2, 0.05], 16, 14, tone.bad, '4 3')}{block([5, 0.6], 40, 34, tone.good)}{block([11, 1], 40, 34, tone.bad, '4 3')}
    <Text x={at([2, 0])[0]} y={at([0, -2.7])[1] + 8} tone={tone.view}>near</Text><path d={`M${at([2, 0])[0]} ${at([0, -0.85])[1]}V${at([0, -2.3])[1]}`} stroke={tone.view} strokeWidth="1.2" /><Text x={at([9, 0])[0]} y={at([0, -9 * reach])[1] + 18} tone={tone.view}>far</Text>
    <Text x={at([1.2, 0])[0] - 22} y={42} tone={tone.bad} anchor="start">too near</Text><Text x={at([5, 0])[0]} y={at([5, 0])[1] + 16}>drawn</Text><Text x={at([11, 0])[0]} y={at([11, 1])[1] + 38} tone={tone.bad}>too far</Text>
  </>;
}

export default {
  'gfx-primitives-meshes': [196, IndexedTile],
  'hut-mesh': [184, HutMesh],
  'hard-edge': [200, HardEdge],
  'winding-order': [170, WindingOrder],
  'stretched-normal': [168, StretchedNormal],
  'gfx-coordinate-spaces-mvp': [202, ThreeFrames],
  'order-matters': [178, OrderMatters],
  'ndc-to-pixels': [188, NdcToPixels],
  'memory-order': [140, MemoryOrder],
  'gfx-cameras-projections-frustums': [200, Foreshortening],
  'two-cameras': [178, TwoCameras],
  'depth-curves': [204, DepthCurves],
  'near-far': [190, NearFar],
};
