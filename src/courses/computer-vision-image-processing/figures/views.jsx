import React from 'react';
import { cleanSampleChance, matchFixture, ratioAccepts, stereoDepth, translationConsensus } from '../labs/geometry-models.js';
import { grid } from '../labs/image-models.js';
import { shiftScores, warpPoint } from '../labs/scene-models.js';
import { Arrow, c, Camera, CameraTop, CellMark, Cross, Curve, FigurePlot, GridLines, Label, Mark, Note, num, Picture, samples, Tick, tone } from './parts.jsx';

const pin = (x, y, color = tone.signal, r = 6) => <circle cx={x} cy={y} r={r} fill={color} stroke={c.plot} strokeWidth="1.6" />;

function MovingCamera() {
  const marker = [120, 46];
  const view = (cx, x, name) => { const offset = (marker[0] - cx) / (150 - marker[1]) * 90; return <g><rect x={x} y="24" width="140" height="70" fill={c.plot} stroke={tone.world} strokeWidth="2" /><path d={`M${x + 70} 24v70`} stroke={c.grid} strokeWidth="1.6" strokeDasharray="4 4" />{pin(x + 70 + offset, 60, tone.signal, 8)}<Mark x={x + 70} y={114}>{name}</Mark></g>; };
  return <><g transform="translate(-22 0)">{pin(...marker, tone.signal, 8)}<Mark x={136} y={40} anchor="start">marker</Mark>{[90, 160].map((x, k) => <g key={x}><path d={`M${x} 150L${marker[0]} ${marker[1] + 9}`} stroke={tone.weights} strokeWidth="2" strokeDasharray={k ? '5 4' : undefined} /><CameraTop x={x} y={150} color={k ? tone.result : c.ink} /></g>)}<Arrow x1={104} y1={162} x2={146} y2={162} color={c.muted} /><Mark x={125} y={186}>camera moves right</Mark></g><g transform="translate(236 0)">{view(90, 0, 'before')}</g><g transform="translate(236 104)">{view(160, 0, 'after: marker is left')}</g></>;
}

const tiles = (from, cols) => grid(cols, 10, (col, row) => { const k = col + from; if (k === 20 && row > 2 && row < 7) return 245; if (k > 17) return row < 5 ? 60 : 105; return k % 4 === 0 || row % 5 === 0 ? 70 : 175; });
function CornerOrRepeat() {
  const [cell, y] = [7, 34];
  const a = tiles(0, 24); const b = tiles(2, 24);
  return <><Mark x={92} y={22}>first image</Mark><Picture x={8} y={y} cell={cell} rows={a} /><Mark x={308} y={22}>second image</Mark><Picture x={224} y={y} cell={cell} rows={b} />
    <CellMark x={8} y={y} cell={cell} row={2} col={19} rows={6} cols={3} tone={tone.reference} /><CellMark x={224} y={y} cell={cell} row={2} col={17} rows={6} cols={3} tone={tone.reference} /><CellMark x={8} y={y} cell={cell} row={4} col={7} rows={3} cols={3} tone={tone.unwanted} />{[1, 5, 9].map(k => <g key={k}><CellMark x={224} y={y} cell={cell} row={4} col={k} rows={3} cols={3} tone={tone.unwanted} dash="4 2" /><path d={`M${8 + 8.5 * cell} ${y + 7 * cell}C120 142 ${190 + k * cell} 142 ${224 + (k + 1.5) * cell} ${y + 7 * cell}`} fill="none" stroke={tone.unwanted} strokeWidth="1.8" strokeDasharray="4 3" /></g>)}
    <Mark x={200} y={156} color={tone.unwanted}>a tile joint fits three places</Mark><Mark x={200} y={176} color={tone.reference}>the single post fits one</Mark></>;
}

function DivideByDepth() {
  const [cx, cy, z] = [40, 150, 78];
  const plane = cx + 78;
  const row = (depth, color, dash) => { const x = cx + z * depth; return <g><path d={`M${cx} ${cy}L${x} ${cy - 100}`} stroke={tone.weights} strokeWidth="2.2" strokeDasharray={dash} /><path d={`M${x} ${cy}V${cy - 100}`} stroke={tone.signal} strokeWidth="2.4" />{pin(x, cy - 100, tone.signal, 7)}{pin(plane, cy - 100 / depth, color, 5.5)}<Mark x={x} y={cy + 20}>{depth} m</Mark></g>; };
  return <><path d={`M${cx} ${cy}H392`} stroke={tone.world} strokeWidth="1.6" /><path d={`M${plane} ${cy + 6}V34`} stroke={tone.result} strokeWidth="2.6" />{row(4, tone.result, '6 4')}{row(2, tone.result)}<circle cx={cx} cy={cy} r="5" fill={c.ink} /><Mark x={cx} y={cy + 20}>camera</Mark><Mark x={plane} y={24} color={tone.result}>image</Mark><Mark x={plane - 8} y={cy - 57} anchor="end" color={tone.result}>40 px</Mark><Mark x={plane + 9} y={cy - 9} anchor="start" color={tone.result}>20 px</Mark><Mark x={286} y={36}>both points are 0.2 m to the side</Mark></>;
}

function WorldToCamera() {
  const s = 180;
  const frame = (x, name, camera, point) => <g><CameraTop x={x + camera * s} y={150} color={tone.result} />{pin(x + point * s, 60, tone.signal, 7)}<Mark x={x + 60} y={20}>{name}</Mark></g>;
  return <><path d="M24 172H176M224 172H376" stroke={tone.world} strokeWidth="1.6" />{frame(40, 'measured from the site', 0.3, 0.5)}{frame(240, 'measured from the camera', 0, 0.2)}{[[40, [[0, '0'], [0.3, '0.3'], [0.5, '0.5 m']]], [240, [[0, '0'], [0.2, '0.2 m']]]].map(([x, ticks]) => ticks.map(([v, t]) => <g key={x + t}><path d={`M${x + v * s} 168v8`} stroke={tone.world} strokeWidth="1.8" /><Mark x={x + v * s + (t.includes('m') ? 6 : 0)} y={192}>{t}</Mark></g>))}
    <path d="M130 67V168M276 67V168" stroke={tone.signal} strokeWidth="1.6" strokeDasharray="4 3" /><Mark x={200} y={216}>every position has the camera’s own 0.3 m taken away</Mark></>;
}

function OneRay() {
  return <><Camera x={52} y={136} turn={-14} /><path d="M52 136L384 53" stroke={tone.weights} strokeWidth="2.4" /><path d="M96 80V176" stroke={tone.result} strokeWidth="2.6" />{pin(96, 125, tone.result, 5.5)}{[[170, 'near'], [256, ''], [342, 'far']].map(([x]) => <g key={x}>{pin(x, 136 - (x - 52) * 0.25, tone.signal, 8)}</g>)}<Mark x={96} y={196} color={tone.result}>one pixel</Mark><Mark x={254} y={52}>any of these fits</Mark><path d="M296 168V56" stroke={tone.reference} strokeWidth="3" strokeDasharray="7 4" /><Mark x={296} y={188} color={tone.reference}>a known wall picks one</Mark><circle cx="296" cy="75" r="8" fill="none" stroke={tone.reference} strokeWidth="2.6" /></>;
}

export const bend = (x, y, k) => { const f = 1 + k * (x * x + y * y); return [x * f, y * f]; };
function LensBend() {
  return <>{[[-0.12, 'negative: pulled in'], [0, 'straight'], [0.12, 'positive: pushed out']].map(([k, name], i) => { const cx = 68 + 132 * i; const at = (x, y) => bend(x, y, k).map((v, j) => (j ? 82 : cx) + 44 * v); const lines = Array.from({ length: 5 }, (_, j) => -1 + j / 2).flatMap(v => [samples(t => t, -1, 1, 20).map(([t]) => at(t, v)), samples(t => t, -1, 1, 20).map(([t]) => at(v, t))]); return <g key={k}>{lines.map((line, j) => <path key={j} d={'M' + line.map(p => p.map(q => q.toFixed(1)).join(' ')).join('L')} fill="none" stroke={k ? tone.signal : tone.reference} strokeWidth="2" />)}<circle cx={cx} cy="82" r="3.6" fill={tone.result} /><Mark x={cx} y={162}>{name.split(': ')[0]}</Mark>{name.includes(':') && <Note x={cx} y={180}>{name.split(': ')[1]}</Note>}</g>; })}</>;
}

function Board({ x, y, w, h, turn = 0 }) {
  return <g transform={`rotate(${turn} ${x + w / 2} ${y + h / 2})`}>{Array.from({ length: 12 }, (_, k) => { const [col, row] = [k % 4, Math.floor(k / 4)]; return <rect key={k} x={x + col * w / 4} y={y + row * h / 3} width={w / 4} height={h / 3} fill={(col + row) % 2 ? '#f2f2f2' : '#26292d'} />; })}<rect x={x} y={y} width={w} height={h} fill="none" stroke={tone.signal} strokeWidth="1.8" /></g>;
}
function BoardCoverage() {
  const corners = (x, length) => [[0, 0, -1, -1], [168, 0, 1, -1], [0, 112, -1, 1], [168, 112, 1, 1]].map(([dx, dy, sx, sy]) => <Arrow key={dx + '-' + dy} x1={x + dx - sx * 26} y1={34 + dy - sy * 20} x2={x + dx - sx * (26 - length)} y2={34 + dy - sy * (20 - length * 0.7)} color={tone.unwanted} width={2.6} head={7} />);
  return <>{[14, 218].map(x => <rect key={x} x={x} y="34" width="168" height="112" fill={c.plot} stroke={tone.world} strokeWidth="2" />)}<Board x={74} y={70} w={52} h={40} turn={-8} /><Board x={82} y={76} w={40} h={30} turn={10} />{corners(14, 20)}
    <Board x={223} y={40} w={44} h={33} turn={-6} /><Board x={334} y={41} w={44} h={33} turn={8} /><Board x={224} y={106} w={44} h={33} turn={9} /><Board x={332} y={106} w={46} h={33} turn={-7} /><Board x={278} y={74} w={48} h={34} /><Mark x={98} y={22}>boards near the middle</Mark><Mark x={302} y={22}>boards out to the corners</Mark><Mark x={98} y={168} color={tone.unwanted}>corners left to guess</Mark><Mark x={302} y={168} color={tone.reference}>corners measured</Mark></>;
}

function CropAndResize() {
  const s = 0.25;
  const frame = (x, y, w, h, u, v, name, lines) => <g><rect x={x} y={y} width={w * s} height={h * s} fill={c.plot} stroke={tone.signal} strokeWidth="2.4" /><path d={`M${x + u * s - 7} ${y + v * s}h14M${x + u * s} ${y + v * s - 7}v14`} stroke={tone.result} strokeWidth="2.6" /><Mark x={x} y={y - 9} anchor="start">{name}</Mark>{lines.map((line, k) => <Mark key={line} x={x} y={y + h * s + 20 + 18 * k} anchor="start" color={k ? tone.result : c.ink}>{line}</Mark>)}</g>;
  return <>{frame(8, 34, 640, 480, 320, 240, '640 × 480', ['focal 400', 'centre (320, 240)'])}{frame(192, 34, 320, 240, 160, 120, 'half size', ['focal 200', '(160, 120)'])}{frame(290, 34, 420, 400, 220, 180, 'cropped', ['focal 400', '(220, 180)'])}</>;
}

const maps = {
  shift: [[1, 0, 0.3], [0, 1, -0.2], [0, 0, 1]],
  affine: [[0.95, 0.45, -0.1], [-0.15, 0.85, 0.1], [0, 0, 1]],
  homography: [[0.95, 0.1, 0], [0.05, 1, 0], [0.32, 0.05, 1]],
};
function WarpFamilies() {
  const lines = h => [-1, -0.5, 0, 0.5, 1].flatMap(v => [[[v, -1], [v, 1]], [[-1, v], [1, v]]]).map(line => line.map(p => h ? warpPoint(h, p) : p));
  return <>{[['shift', 'translation', 'shape kept'], ['affine', 'affine', 'parallels kept'], ['homography', 'homography', 'lines stay straight']].map(([key, name, note], k) => { const cx = 66 + 132 * k; const draw = (h, color, width, dash) => lines(h).map((line, j) => <path key={j} d={'M' + line.map(([x, y]) => `${(cx + 38 * x).toFixed(1)} ${(90 + 38 * y).toFixed(1)}`).join('L')} stroke={color} strokeWidth={width} strokeDasharray={dash} />); return <g key={key}>{draw(null, c.axis, 1.2, '3 3')}{draw(maps[key], tone.result, 2)}<Mark x={cx} y={20}>{name}</Mark><Note x={cx} y={168}>{note}</Note></g>; })}</>;
}

function DivideByScale() {
  const [x0, y0] = [44, 186];
  const [sx, sy] = [17.5, 48];
  const at = (q, w) => [x0 + q * sx, y0 - w * sy];
  return <><path d={`M${x0} 20V${y0}H386`} fill="none" stroke={tone.world} strokeWidth="1.8" />{[[12, 4, tone.signal], [18, 6, tone.result]].map(([q, u, color]) => <g key={q}><path d={`M${x0} ${y0}L${at(q, 3).join(' ')}`} stroke={color} strokeWidth="2.2" />{pin(...at(q, 3), color, 6.5)}{pin(...at(u, 1), color, 6.5)}<path d={`M${at(u, 1).join(' ')}V${y0}`} stroke={color} strokeDasharray="3 3" strokeWidth="1.6" /><Mark x={at(u, 0)[0]} y={y0 + 19} color={color}>{u}</Mark><Mark x={at(q, 3)[0]} y={at(q, 3)[1] - 12} color={color}>{q}</Mark></g>)}
    {[1, 3].map(w => <g key={w}><path d={`M${x0} ${at(0, w)[1]}H386`} stroke={w === 1 ? tone.limit : c.grid} strokeWidth="1.8" strokeDasharray="6 4" /><Mark x={x0 - 10} y={at(0, w)[1] + 5} anchor="end">{w}</Mark></g>)}<Mark x={386} y={at(0, 1)[1] - 8} anchor="end" color={tone.limit}>pixels live where the scale is 1</Mark><Mark x={x0 - 34} y={14} anchor="start">scale</Mark></>;
}

function InverseMapping() {
  const cell = 30;
  const [ax, bx, y] = [22, 232, 38];
  const map = (u, v) => { const t = 14 * Math.PI / 180; return [2.4 + (u - 2.5) * Math.cos(t) - (v - 2) * Math.sin(t) - 0.6, 2 + (u - 2.5) * Math.sin(t) + (v - 2) * Math.cos(t)]; };
  const inside = ([u, v]) => u >= 0 && v >= 0 && u <= 4 && v <= 3;
  const targets = Array.from({ length: 20 }, (_, k) => [k % 5, Math.floor(k / 5)]);
  const source = map(3, 1);
  return <><GridLines x={ax} y={y} cell={cell} cols={5} rows={4} /><GridLines x={bx} y={y} cell={cell} cols={5} rows={4} />{targets.filter(([u, v]) => !inside(map(u, v))).map(([u, v]) => <g key={u + '-' + v}><rect x={bx + u * cell} y={y + v * cell} width={cell} height={cell} fill={tone.unwanted} fillOpacity=".3" /><Cross x={bx + (u + 0.5) * cell} y={y + (v + 0.5) * cell} size={5} /></g>)}<CellMark x={bx} y={y} cell={cell} row={1} col={3} tone={tone.result} />
    {(() => { const [u, v] = source; const [px, py] = [ax + (u + 0.5) * cell, y + (v + 0.5) * cell]; return <>{[[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => <circle key={i + '-' + j} cx={ax + (Math.floor(u) + i + 0.5) * cell} cy={y + (Math.floor(v) + j + 0.5) * cell} r="4.5" fill={tone.signal} />)}<path d={`M${bx + 3.5 * cell} ${y + 1.5 * cell}Q210 ${y - 14} ${px + 8} ${py - 5}`} fill="none" stroke={tone.result} strokeWidth="2.4" /><circle cx={px} cy={py} r="6" fill={tone.result} stroke={c.plot} strokeWidth="1.6" /></>; })()}
    <Mark x={ax + 75} y={24}>source image</Mark><Mark x={bx + 75} y={24}>output image</Mark><Mark x={ax + 75} y={180} color={tone.signal}>mix the four around it</Mark><Mark x={bx + 75} y={180} color={tone.unwanted}>crossed: no source</Mark></>;
}

const patchKinds = { flat: () => 120, edge: col => (col < 5 ? 60 : 190), corner: (col, row) => (col >= 5 && row >= 5 ? 190 : 60) };
function FlatEdgeCorner() {
  return <>{Object.entries(patchKinds).map(([name, fn], k) => { const x = 14 + 132 * k; const image = grid(10, 10, fn); const scores = shiftScores(image, [5, 5], 1); return <g key={name}><Mark x={x + 55} y={20}>{name}</Mark><Picture x={x} y={30} cell={11} rows={image} /><CellMark x={x} y={30} cell={11} row={4} col={4} rows={3} cols={3} tone={tone.weights} />
    {scores.map((row, r) => row.map((value, i) => <rect key={r + '-' + i} x={x + 19 + 24 * i} y={170 + 24 * r} width="23" height="23" fill={value ? tone.result : c.plot} fillOpacity={value ? 0.25 + 0.6 * value / 101400 : 1} stroke={c.axis} />))}<circle cx={x + 54.5} cy={205.5} r="3.6" fill={c.ink} /></g>; })}<Mark x={200} y={162}>change when the window moves one pixel each way</Mark><Mark x={200} y={262}>empty square: the patch still looks the same</Mark></>;
}

function NearestAndSecond() {
  const s = 9;
  const pair = (y, first, second, ok) => <g>{[[first, tone.signal, 'nearest'], [second, c.muted, 'second']].map(([v, color, name], k) => <g key={name}><Mark x={74} y={y + 15 + 27 * k} anchor="end">{name}</Mark><rect x="82" y={y + 27 * k} width={v * s} height="20" fill={color} fillOpacity=".4" stroke={color} strokeWidth="1.6" /><Mark x={90 + v * s} y={y + 15 + 27 * k} anchor="start">{v}</Mark></g>)}<path d={`M${82 + 0.75 * second * s} ${y - 6}v58`} stroke={tone.limit} strokeWidth="2.6" strokeDasharray="5 3" />{ok ? <Tick x={366} y={y + 23} size={9} /> : <Cross x={366} y={y + 23} size={8} />}</g>;
  return <>{pair(36, 12, 24, true)}{pair(124, 18, 20, false)}<Mark x={244} y={20} color={tone.limit}>0.75 × the second distance</Mark><Mark x={82} y={198} anchor="start">nearest must end before the dashed line</Mark></>;
}

const consensus = translationConsensus(matchFixture, 0.9, 0.6);
function MatchLines() {
  const at = (x, [u, v]) => [x + 14 + 20 * u, 40 + 22 * v];
  return <>{[[8, 'first image'], [224, 'second image']].map(([x, name]) => <g key={x}><rect x={x} y="28" width="168" height="136" fill={c.plot} stroke={tone.world} strokeWidth="2" /><Mark x={x + 84} y={18}>{name}</Mark></g>)}{matchFixture.map((match, k) => { const kept = ratioAccepts(match.distances, 0.9); const good = consensus.inliers.includes(match); const color = good ? tone.reference : kept ? tone.unwanted : c.muted; const [a, b] = [at(8, match.from), at(224, match.to)]; return <g key={k}><path d={`M${a.join(' ')}L${b.join(' ')}`} stroke={color} strokeWidth={kept ? 2.2 : 1.4} strokeDasharray={good ? undefined : kept ? '6 4' : '2 4'} />{pin(...a, color, 5)}{pin(...b, color, 5)}</g>; })}
    <Mark x={8} y={186} anchor="start" color={tone.reference}>solid: agree on one shift</Mark><Mark x={392} y={186} anchor="end" color={tone.unwanted}>dashed: do not</Mark><Note x={200} y={206}>dotted: rejected before this check</Note></>;
}

function Consensus() {
  const shifts = consensus.candidates.map(({ from, to }) => [to[0] - from[0], to[1] - from[1]]);
  const mean = [0, 1].map(k => shifts.reduce((sum, p) => sum + p[k], 0) / shifts.length);
  const near = p => Math.hypot(p[0] - consensus.translation[0], p[1] - consensus.translation[1]) <= 0.6;
  return <FigurePlot x={44} y={34} w={330} h={186} xDomain={[0.4, 5.9]} yDomain={[2, -3.4]} xTicks={[1, 2, 3, 4, 5]} yTicks={[-3, -1, 1]} xLabel="Shift across (pixels)" yLabel="Shift down">{(px, py) => <><circle cx={px(consensus.translation[0])} cy={py(consensus.translation[1])} r={px(0.6) - px(0)} fill={tone.reference} fillOpacity=".16" stroke={tone.reference} strokeWidth="2.4" strokeDasharray="6 4" />{shifts.map((p, k) => <circle key={k} cx={px(p[0])} cy={py(p[1])} r="6" fill={near(p) ? tone.reference : tone.unwanted} />)}<path d={`M${px(mean[0]) - 8} ${py(mean[1])}h16M${px(mean[0])} ${py(mean[1]) - 8}v16`} stroke={tone.limit} strokeWidth="3" /><Mark x={px(mean[0]) + 13} y={py(mean[1]) + 5} anchor="start" color={tone.limit}>mean of all matches</Mark><Mark x={px(2.8)} y={py(1.05)} anchor="start" color={tone.reference}>most agree here</Mark><Mark x={px(4.8)} y={py(-2.6)} anchor="end" color={tone.unwanted}>wrong pair</Mark></>}</FigurePlot>;
}

function CleanChance() {
  return <FigurePlot x={52} y={34} w={328} h={140} xDomain={[0, 100]} yDomain={[0, 1.14]} xTicks={[0, 25, 50, 72, 100]} yTicks={[[0, '0'], [0.5, '50%'], [0.99, '99%']]} xLabel="Trials" yLabel="Chance of a clean sample">{(px, py) => <>{[[0.7, tone.reference], [0.5, tone.signal], [0.3, tone.unwanted]].map(([w, color], k) => <Curve key={w} points={samples(n => cleanSampleChance(w, 4, n), 0, 100)} px={px} py={py} tone={color} width={2.8} dash={['', '8 4', '2 4'][k] || undefined} />)}<circle cx={px(72)} cy={py(cleanSampleChance(0.5, 4, 72))} r="5.5" fill={tone.signal} /><Mark x={px(12)} y={py(1.05)} anchor="start" color={tone.reference}>70% right</Mark><Mark x={px(29)} y={py(0.66)} anchor="start" color={tone.signal}>half right</Mark><Mark x={px(60)} y={py(0.22)} anchor="start" color={tone.unwanted}>30% right</Mark></>}</FigurePlot>;
}

function ClusteredInliers() {
  const [x, y] = [60, 34];
  const t = 5 * Math.PI / 180;
  const spin = ([u, v]) => [30 + (u - 30) * Math.cos(t) - (v - 28) * Math.sin(t), 28 + (u - 30) * Math.sin(t) + (v - 28) * Math.cos(t)];
  const line = (a, b, map) => { const [p, q] = [a, b].map(map ?? (v => v)); return `M${x + p[0]} ${y + p[1]}L${x + q[0]} ${y + q[1]}`; };
  const all = map => [0, 70, 140, 210, 280].map(u => line([u, 0], [u, 120], map)).join('') + [0, 40, 80, 120].map(v => line([0, v], [280, v], map)).join('');
  const far = [[280, 120], spin([280, 120])];
  return <><path d={all()} stroke={tone.reference} strokeWidth="1.8" strokeDasharray="5 4" /><path d={all(spin)} stroke={tone.result} strokeWidth="1.8" />{[[14, 14], [36, 10], [22, 34], [50, 30], [40, 46], [12, 48], [60, 14]].map(([u, v]) => <circle key={u + '-' + v} cx={x + u} cy={y + v} r="4.5" fill={tone.signal} />)}<Arrow x1={x + far[0][0]} y1={y + far[0][1]} x2={x + far[1][0]} y2={y + far[1][1]} color={tone.unwanted} width={3.4} /><Mark x={x - 8} y={22} anchor="start" color={tone.signal}>all matches sit here</Mark><Mark x={x + 262} y={198} anchor="end" color={tone.unwanted}>far corner is wrong</Mark></>;
}

function ThumbParallax() {
  const [near, far] = [[112, 96], 30];
  const eyes = [78, 146];
  const wall = eye => eye + (near[0] - eye) * (190 - far) / (190 - near[1]);
  return <><path d={`M14 ${far}H214`} stroke={tone.world} strokeWidth="3" />{[34, 74, 112, 150, 190].map(x => <path key={x} d={`M${x} ${far}v-9`} stroke={tone.world} strokeWidth="3" />)}{eyes.map((x, k) => <g key={x}><path d={`M${x} 190L${wall(x)} ${far}`} stroke={k ? tone.result : tone.weights} strokeWidth="2" strokeDasharray={k ? '6 4' : undefined} /><circle cx={x} cy="190" r="9" fill={c.plot} stroke={k ? tone.result : tone.weights} strokeWidth="2.6" /><circle cx={x} cy="187" r="3.4" fill={k ? tone.result : tone.weights} /></g>)}{pin(...near, tone.signal, 9)}<Mark x={126} y={101} anchor="start">thumb</Mark><Mark x={112} y={220}>left and right eye</Mark>
    {eyes.map((eye, k) => { const y = 34 + 92 * k; return <g key={eye}><rect x="246" y={y} width="146" height="58" fill={c.plot} stroke={k ? tone.result : tone.weights} strokeWidth="2.4" />{[34, 74, 112, 150, 190].map(x => <path key={x} d={`M${246 + (x - 14) * 0.7 + 2} ${y + 8}v22`} stroke={tone.world} strokeWidth="3" />)}<rect x={246 + (wall(eye) - 14) * 0.7 - 5} y={y + 18} width="14" height="40" rx="7" fill={tone.signal} /><Mark x={319} y={y - 8}>{k ? 'right eye sees' : 'left eye sees'}</Mark></g>; })}</>;
}

function EdgeThroughHole() {
  const hole = (cx, cy, kind, shift) => { const id = `cv-hole-${kind}-${shift}`; const [dx, dy] = shift ? [0, 14] : [0, 0]; return <g><clipPath id={id}><circle cx={cx} cy={cy} r="38" /></clipPath><circle cx={cx} cy={cy} r="38" fill={c.plot} /><g clipPath={`url(#${id})`}>{kind === 'edge' ? <rect x={cx + dx} y={cy - 80 + dy} width="80" height="200" fill={tone.signal} fillOpacity=".6" /> : <rect x={cx - 6 + dx} y={cy - 12 + dy} width="80" height="120" fill={tone.signal} fillOpacity=".6" />}</g><circle cx={cx} cy={cy} r="38" fill="none" stroke={c.ink} strokeWidth="2.6" /></g>; };
  return <>{[['edge', 60, 'straight edge'], ['corner', 262, 'corner']].map(([kind, x, name]) => <g key={kind}><Mark x={x + 40} y={20}>{name}</Mark>{hole(x, 78, kind, 0)}{hole(x + 88, 78, kind, 1)}<Arrow x1={x + 44} y1={62} x2={x + 44} y2={94} color={tone.result} width={3} /></g>)}<Mark x={104} y={142}>slid down: looks the same</Mark><Mark x={306} y={142}>slid down: it shows</Mark></>;
}

function EpipolarPlane() {
  const [a, b] = [[42, 176], [340, 176]];
  const rays = [[176, 52], [216, 14.9]].map(([x]) => [x, 176 - (x - a[0]) * 0.93]);
  const third = [150, 176 - 108 * 0.93];
  const points = [third, ...rays];
  const cut = ([x, y]) => { const t = (306 - b[0]) / (x - b[0]); return [306, b[1] + t * (y - b[1])]; };
  const traces = points.map(cut);
  return <><path d={`M${a.join(' ')}L${points.at(-1).join(' ')}L${b.join(' ')}Z`} fill={tone.weights} fillOpacity=".12" stroke="none" /><path d={`M${a.join(' ')}L${points.at(-1).join(' ')}`} stroke={tone.weights} strokeWidth="2.6" />{points.map((p, k) => <g key={k}><path d={`M${b.join(' ')}L${p.join(' ')}`} stroke={tone.result} strokeWidth="1.6" strokeDasharray="5 4" />{pin(...p, tone.signal, 6.5)}</g>)}<path d={`M${a.join(' ')}H${b[0]}`} stroke={tone.world} strokeWidth="2" /><circle cx={a[0]} cy={a[1]} r="6" fill={c.ink} /><circle cx={b[0]} cy={b[1]} r="6" fill={c.ink} />
    <path d="M70 118V180L92 168V106Z" fill={c.plot} fillOpacity=".6" stroke={c.ink} strokeWidth="1.8" />{pin(80, 176 - 38 * 0.93, tone.weights, 5)}<path d="M306 84V182" stroke={c.ink} strokeWidth="1.8" /><path d={`M306 ${traces.at(-1)[1] - 8}V${traces[0][1] + 8}`} stroke={tone.limit} strokeWidth="6" strokeOpacity=".5" />{traces.map((p, k) => <circle key={k} cx={p[0]} cy={p[1]} r="4.4" fill={tone.result} />)}<Mark x={42} y={200}>left camera</Mark><Mark x={340} y={200}>right camera</Mark><Mark x={392} y={74} anchor="end" color={tone.limit}>search only here</Mark><Mark x={128} y={24}>possible points</Mark><Mark x={190} y={168}>baseline</Mark></>;
}

function DepthFromDisparity() {
  const { near, far } = stereoDepth(400, 0.1, 10);
  return <FigurePlot x={44} y={34} w={336} h={150} xDomain={[2, 20]} yDomain={[0, 20]} xTicks={[5, 9, 11, 15, 20]} yTicks={[0, 4, 8, 20]} xLabel="Shift between the two images (pixels)" yLabel="Depth (m)">{(px, py) => <><rect x={px(9)} width={px(11) - px(9)} y={py(20)} height={py(0) - py(20)} fill={tone.limit} fillOpacity=".18" /><rect x={px(2)} width={px(9) - px(2)} y={py(far)} height={py(near) - py(far)} fill={tone.result} fillOpacity=".35" /><Curve points={samples(d => 40 / d, 2, 20)} px={px} py={py} tone={tone.signal} width={3} /><circle cx={px(10)} cy={py(4)} r="5.5" fill={tone.signal} /><circle cx={px(5)} cy={py(8)} r="5.5" fill={tone.signal} /><Mark x={px(5.5)} y={py(8.5)} anchor="start">5 pixels: 8 m</Mark><Mark x={px(11.4)} y={py(14.6)} anchor="start">10 ± 1 pixels:</Mark><Mark x={px(11.4)} y={py(12)} anchor="start" color={tone.result}>{`${num(near)} to ${num(far)} m`}</Mark></>}</FigurePlot>;
}

function MatchScore() {
  const rough = Array.from({ length: 60 }, (_, k) => 0.5 + 0.3 * Math.sin(k * 1.7) + 0.2 * Math.sin(k * k * 0.31));
  const tiled = Array.from({ length: 60 }, (_, k) => 0.5 + 0.5 * Math.sin(k * Math.PI / 3));
  const cost = row => Array.from({ length: 19 }, (_, d) => { let sum = 0; for (let i = -3; i <= 3; i++) sum += Math.abs(row[30 + i] - row[30 + i - d + 9]); return [d, sum]; });
  const plot = (y, row, color, name) => { const points = cost(row); const top = Math.max(...points.map(p => p[1])); return <FigurePlot x={24} y={y} w={356} h={78} xDomain={[0, 18]} yDomain={[-0.12, 1.05]} xTicks={y > 100 ? [0, 3, 6, 9, 12, 15, 18] : []} xLabel={y > 100 ? 'Shift tried (pixels)' : undefined}>{(px, py) => <><Curve points={points.map(([d, v]) => [d, v / top])} px={px} py={py} tone={color} width={2.4} />{points.filter(([, v]) => v / top < 0.02).map(([d]) => <circle key={d} cx={px(d)} cy={py(0)} r="6" fill={color} />)}<Mark x={24} y={y - 9} anchor="start" color={color}>{name}</Mark></>}</FigurePlot>; };
  return <>{plot(28, rough, tone.reference, 'uneven texture: one shift fits')}{plot(146, tiled, tone.unwanted, 'repeating tiles: several fit equally well')}</>;
}

function MovedProfile() {
  const at = (x, by) => 60 + 2 * (x - by);
  return <FigurePlot x={44} y={34} w={336} h={150} xDomain={[10, 26]} yDomain={[72, 116]} xTicks={[10, 14, 18, 20, 26]} yTicks={[80, 100]} xLabel="Column (pixels)" yLabel="Code">{(px, py) => <><Curve points={[[10, 80], [26, 112]]} px={px} py={py} tone={tone.signal} width={2.8} /><Curve points={[[10, 76], [26, 108]]} px={px} py={py} tone={tone.result} width={2.8} dash="7 4" /><Arrow x1={px(20)} y1={py(100)} x2={px(20)} y2={py(at(20, 2))} color={tone.unwanted} width={3} head={6} /><Arrow x1={px(18)} y1={py(96)} x2={px(20)} y2={py(96)} color={tone.reference} width={3} head={6} /><Mark x={px(20.3)} y={py(91)} anchor="start" color={tone.unwanted}>4 codes darker</Mark><Mark x={px(17.6)} y={py(103)} anchor="end" color={tone.reference}>moved 2 pixels</Mark><Mark x={px(10.6)} y={py(90)} anchor="start" color={tone.signal}>first frame</Mark><Mark x={px(14)} y={py(79)} anchor="start" color={tone.result}>next frame</Mark></>}</FigurePlot>;
}

function ConstraintLines() {
  const panel = (x, lines, name, note) => <g><Mark x={x + 80} y={20}>{name}</Mark><FigurePlot x={x} y={34} w={150} h={150} xDomain={[-3, 3]} yDomain={[3, -3]} xTicks={[-2, 0, 2]} yTicks={[-2, 0, 2]}>{(px, py) => <>{lines(px, py)}</>}</FigurePlot><Mark x={x + 75} y={222}>{note}</Mark></g>;
  return <>{panel(34, (px, py) => <><path d={`M${px(2)} ${py(-3)}V${py(3)}`} stroke={tone.signal} strokeWidth="3" /><path d={`M${px(-3)} ${py(-1)}H${px(3)}`} stroke={tone.weights} strokeWidth="3" /><circle cx={px(2)} cy={py(-1)} r="7" fill={tone.result} /></>, 'two gradient directions', 'one motion fits')}{panel(236, (px, py) => <><path d={`M${px(2)} ${py(-3)}V${py(3)}`} stroke={tone.signal} strokeWidth="3" />{[-2.2, -1, 0.2, 1.4, 2.6].map(v => <circle key={v} cx={px(2)} cy={py(v)} r="6" fill={c.plot} stroke={tone.unwanted} strokeWidth="2.6" />)}</>, 'straight edge only', 'all of these fit')}</>;
}

function SparseOrDense() {
  const inside = (u, v) => ((u - 0.5) / 0.32) ** 2 + ((v - 0.5) / 0.34) ** 2 < 1;
  const mat = <g><rect width="172" height="116" fill={c.plot} stroke={tone.world} strokeWidth="2" /><ellipse cx="86" cy="58" rx="55" ry="39" fill={tone.signal} fillOpacity=".22" stroke={tone.signal} strokeWidth="2" /></g>;
  return <><g transform="translate(14 30)">{mat}{[[40, 34], [62, 24], [118, 30], [138, 64], [104, 92], [52, 86]].map(([x, y]) => <Arrow key={x} x1={x} y1={y} x2={x + 18} y2={y - 7} color={tone.result} width={2.8} head={7} />)}</g><g transform="translate(214 30)">{mat}{Array.from({ length: 48 }, (_, k) => [k % 8, Math.floor(k / 8)]).map(([i, j]) => { const [u, v] = [(i + 0.5) / 8, (j + 0.5) / 6]; const [x, y] = [172 * u - 6, 116 * v]; return inside(u, v) ? <Arrow key={i + '-' + j} x1={x} y1={y + 2} x2={x + 14} y2={y - 3} color={tone.result} width={1.8} head={5} /> : <circle key={i + '-' + j} cx={x + 6} cy={y} r="1.8" fill={c.muted} />; })}</g><Mark x={100} y={20}>sparse: a few points</Mark><Mark x={300} y={20}>dense: every place</Mark><Mark x={200} y={168}>a mat drifts across still water</Mark></>;
}

function CamerasAndRays() {
  const cameras = [[60, 170, 24], [200, 184, 0], [340, 170, -24]];
  const points = [[120, 66], [178, 42], [236, 70], [290, 50]];
  return <>{cameras.map(([x, y, turn]) => <g key={x}>{points.map(p => <path key={p[0]} d={`M${x} ${y}L${p.join(' ')}`} stroke={tone.weights} strokeWidth="1.5" strokeOpacity=".75" />)}<CameraTop x={x} y={y} turn={turn} /></g>)}{points.map(p => <g key={p[0]}>{pin(...p, tone.signal, 7)}</g>)}<Mark x={204} y={22}>points where the rays cross</Mark><Mark x={200} y={214}>three camera positions</Mark></>;
}

function ScaleIsFree() {
  const model = (cx, cy, s, color) => <g>{[[-60, 40], [60, 40]].map(([x, y]) => <g key={x}>{[[-26, -40], [26, -40]].map(([u, v]) => <path key={u} d={`M${cx + x * s} ${cy + y * s}L${cx + u * s} ${cy + v * s}`} stroke={tone.weights} strokeWidth="1.7" />)}<CameraTop x={cx + x * s} y={cy + y * s} turn={x < 0 ? 28 : -28} size={9 * Math.max(0.8, s)} /></g>)}{[-26, 26].map(u => <g key={u}>{pin(cx + u * s, cy - 40 * s, color, 5.5)}</g>)}</g>;
  return <>{model(88, 116, 0.7, tone.signal)}{model(278, 100, 1.35, tone.signal)}<Mark x={88} y={76}>small site</Mark><Mark x={278} y={30}>large site</Mark><Mark x={200} y={190}>the pictures are the same</Mark><Mark x={200} y={212} color={tone.reference}>3.0 m on site ÷ 2.4 model units = 1.25 m per unit</Mark></>;
}

function SparseAndDense() {
  const pond = 'M52 74Q74 48 108 58T150 92Q136 118 98 110T52 74Z';
  const spots = [[20, 22], [44, 34], [70, 20], [104, 30], [140, 24], [158, 48], [24, 60], [30, 98], [54, 122], [92, 126], [128, 122], [160, 112], [156, 80]];
  return <>{[14, 214].map((x, k) => <g key={x} transform={`translate(${x} 30)`}><rect width="172" height="138" fill={k ? tone.reference : c.plot} fillOpacity={k ? 0.25 : 1} stroke={tone.world} strokeWidth="2" />{k > 0 && <><path d="M0 30Q60 8 172 34M0 60Q30 40 60 42T172 60M0 112Q40 134 90 124T172 100" fill="none" stroke={tone.reference} strokeWidth="1.8" /><path d={pond} fill={c.plot} stroke={tone.unwanted} strokeWidth="2.4" strokeDasharray="6 4" /></>}{spots.map(([a, b]) => <circle key={a + '-' + b} cx={a} cy={b} r={k ? 2.4 : 4.2} fill={tone.signal} />)}{k === 0 && <path d={pond} fill="none" stroke={tone.world} strokeWidth="1.6" strokeDasharray="3 4" />}</g>)}<Mark x={100} y={20}>matched points</Mark><Mark x={300} y={20}>filled-in surface</Mark><Mark x={300} y={188} color={tone.unwanted}>smooth water leaves a hole</Mark></>;
}

export default {
  'calibrated-views-introduction': [226, MovingCamera],
  'corner-or-repeat': [188, CornerOrRepeat],
  'camera-projection': [182, DivideByDepth],
  'world-to-camera': [228, WorldToCamera],
  'one-ray-many-points': [206, OneRay],
  'camera-calibration': [190, LensBend],
  'board-coverage': [180, BoardCoverage],
  'crop-and-resize': [198, CropAndResize],
  'warps-and-registration': [180, WarpFamilies],
  'divide-by-scale': [214, DivideByScale],
  'inverse-mapping': [192, InverseMapping],
  'feature-matching': [274, FlatEdgeCorner],
  'nearest-and-second': [210, NearestAndSecond],
  'match-lines': [216, MatchLines],
  'robust-alignment': [268, Consensus],
  'clean-sample-chance': [222, CleanChance],
  'clustered-inliers': [206, ClusteredInliers],
  'multiple-views-introduction': [230, ThumbParallax],
  'edge-through-a-hole': [154, EdgeThroughHole],
  'epipolar-stereo': [210, EpipolarPlane],
  'depth-from-disparity': [232, DepthFromDisparity],
  'match-score-along-row': [272, MatchScore],
  'optical-flow': [232, MovedProfile],
  'constraint-lines': [232, ConstraintLines],
  'sparse-or-dense': [178, SparseOrDense],
  'reconstruction-and-photogrammetry': [224, CamerasAndRays],
  'scale-is-free': [222, ScaleIsFree],
  'sparse-dense-map': [198, SparseAndDense],
};
