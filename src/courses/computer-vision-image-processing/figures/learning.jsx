import React from 'react';
import { applyKernel, grid } from '../labs/image-models.js';
import { predictionBoxes, rankDetections, referenceBoxes } from '../labs/evaluation-model.js';
import { mapImage, netFilters, replayCase, runFrames, softmax } from '../labs/scene-models.js';
import { Arrow, basin, basinTruth, c, CellMark, Cells, Cross, Curve, Dimension, FigurePlot, GridLines, Label, Mark, Note, num, Picture, Pixels, Tick, tone } from './parts.jsx';

const water = basin.slice(5).map(row => row.slice(0, 20));
const waterTruth = basinTruth.slice(5).map(row => row.slice(0, 20));
const Frame = ({ x, y, w, h, color, dash, width = 2.6 }) => <rect x={x} y={y} width={w} height={h} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} />;
/** Small scene: a dish of water with one or two floating mats, drawn as image data. */
const mats = (cols, rows, list, extra) => grid(cols, rows, (col, row) => extra?.(col, row) ?? (list.some(([u, v, a, b]) => ((col - u) / a) ** 2 + ((row - v) / b) ** 2 < 1) ? 145 : 58 + 6 * ((col + 2 * row) % 3)));

function LabelBoxMask() {
  const x = k => 8 + 132 * k;
  return <>{['label', 'box', 'mask'].map((name, k) => <g key={name}><Mark x={x(k) + 60} y={20}>{name}</Mark><Picture x={x(k)} y={30} cell={6} rows={water} /></g>)}<Mark x={x(0) + 60} y={118} color={tone.result}>“vegetation”</Mark><Frame x={x(1) + 6 * 3} y={31} w={6 * 11} h={6 * 7.6} color={tone.result} /><Frame x={x(1) + 6 * 14.3} y={30 + 6 * 5} w={6 * 5.2} h={6 * 4.2} color={tone.result} /><Cells x={x(2)} y={30} cell={6} mask={waterTruth} />
    <Mark x={x(1) + 60} y={118} color={tone.result}>two places</Mark><Mark x={x(2) + 60} y={118} color={tone.result}>{waterTruth.flat().filter(Boolean).length} pixels</Mark><Note x={x(0) + 60} y={140}>Is it there?</Note><Note x={x(1) + 60} y={140}>Roughly where?</Note><Note x={x(2) + 60} y={140}>How much?</Note></>;
}

function ShortcutMarker() {
  const post = (col, row) => (col >= 13 && col <= 14 && row >= 1 && row <= 6 ? 245 : null);
  const scene = (list, marked) => mats(16, 11, list, marked ? post : undefined);
  const cases = [[14, 32, [[6, 6, 4, 2.6]], true, 'plants'], [142, 32, [], false, 'none'], [270, 32, [[7, 5, 3.4, 3]], true, 'plants']];
  return <><Mark x={200} y={20}>training pictures: every plant picture has the post</Mark>{cases.map(([x, y, list, marked, label]) => <g key={x}><Picture x={x} y={y} cell={7} rows={scene(list, marked)} /><Mark x={x + 56} y={y + 96}>{label}</Mark></g>)}<path d="M14 146H386" stroke={tone.world} strokeDasharray="4 4" />
    <Picture x={14} y={162} cell={7} rows={scene([[6, 6, 4, 2.6]], false)} /><Picture x={214} y={162} cell={7} rows={scene([], true)} />{[[134, 'says none'], [334, 'says']].map(([x, text], k) => <g key={x}><Mark x={x} y={192} anchor="start" color={tone.unwanted}>{text}</Mark>{k > 0 && <Mark x={x} y={209} anchor="start" color={tone.unwanted}>plants</Mark>}<Cross x={x + 14} y={k ? 226 : 214} size={7} /></g>)}<Mark x={200} y={262}>at a new site the model has learned the post</Mark></>;
}

const patch8 = grid(8, 8, (col, row) => (col < 4 ? 50 : 190) - (row > 5 ? 20 : 0));
function SlidingFilter() {
  const response = applyKernel(patch8, netFilters.upright).slice(1, 7).map(row => row.slice(1, 7).map(v => Math.max(0, v)));
  return <><Picture x={14} y={34} cell={19} rows={patch8} /><CellMark x={14} y={34} cell={19} row={1} col={2} rows={3} cols={3} tone={tone.weights} />{netFilters.upright.map((row, r) => row.map((w, k) => <g key={r + '-' + k}><rect x={186 + 24 * k} y={70 + 24 * r} width="23" height="23" fill={tone.weights} fillOpacity=".16" stroke={tone.weights} /><Label x={197.5 + 24 * k} y={86.5 + 24 * r} size={13} mono halo="none">{num(w)}</Label></g>))}
    {mapImage(response, v => v / 450).map((row, r) => row.map((v, k) => <rect key={r + '-' + k} x={278 + 18 * k} y={52 + 18 * r} width="17" height="17" fill={v > 0.02 ? tone.result : c.plot} fillOpacity={v > 0.02 ? 0.2 + 0.7 * Math.min(1, v) : 1} stroke={c.axis} strokeWidth=".8" />))}<CellMark x={278} y={52} cell={18} row={1} col={2} tone={tone.weights} /><Mark x={90} y={22}>8 × 8 pixels</Mark><Mark x={222} y={58} color={tone.weights}>9 weights</Mark><Mark x={332} y={40} color={tone.result}>6 × 6 responses</Mark><Mark x={200} y={210}>the same nine weights are used at every place</Mark></>;
}

function ReceptiveField() {
  const layer = (count, y, lit, color) => { const s = 34; const x0 = 200 - (count * s) / 2; return Array.from({ length: count }, (_, k) => { const on = k >= lit[0] && k <= lit[1]; return <rect key={k} x={x0 + k * s + 2} y={y} width={s - 4} height="26" rx="3" fill={color} fillOpacity={on ? 0.45 : 0.06} stroke={color} strokeWidth={on ? 2.2 : 1.2} />; }); };
  return <><path d="M183 60L149 96H251L217 60ZM149 122L115 158H285L251 122Z" fill={tone.weights} fillOpacity=".12" stroke={tone.weights} strokeWidth="1.6" />{layer(5, 34, [2, 2], tone.result)}{layer(7, 96, [2, 4], tone.result)}{layer(9, 158, [2, 6], tone.signal)}<Mark x={200} y={24} color={tone.result}>one value in layer 2</Mark><Mark x={200} y={204} color={tone.signal}>depends on five pixels in a row</Mark></>;
}

function LogitsToShares() {
  const names = ['open water', 'plants', 'debris'];
  const logits = [0.5, 2.5, -0.7];
  const shares = softmax(logits);
  return <><Mark x={176} y={20}>score</Mark><Mark x={318} y={20}>softmax</Mark><path d="M170 30V152" stroke={tone.world} strokeWidth="1.6" />{names.map((name, k) => { const y = 38 + 40 * k; const w = 22 * logits[k]; return <g key={name}><Mark x={96} y={y + 18} anchor="end">{name}</Mark><rect x={Math.min(170, 170 + w)} y={y} width={Math.abs(w)} height="26" fill={tone.weights} fillOpacity=".4" stroke={tone.weights} /><Mark x={w < 0 ? 146 : 178 + w} y={y + 18} anchor={w < 0 ? 'end' : 'start'}>{num(logits[k])}</Mark><rect x="272" y={y} width={84 * shares[k]} height="26" fill={tone.result} fillOpacity=".45" stroke={tone.result} /><Mark x={280 + 84 * shares[k]} y={y + 18} anchor="start">{num(shares[k])}</Mark></g>; })}<Mark x={318} y={172} color={tone.result}>adds up to 1</Mark></>;
}

function TensorShape() {
  const colors = ['#d6453d', '#3f9c4b', '#3b6fd4'];
  const image = x => <g>{colors.map((color, k) => <g key={color}><rect x={x + 16 * k} y={66 - 16 * k} width="92" height="92" fill={c.plot} /><rect x={x + 16 * k} y={66 - 16 * k} width="92" height="92" fill={color} fillOpacity=".22" stroke={color} strokeWidth="2" /></g>).reverse()}<path d={Array.from({ length: 7 }, (_, k) => `M${x + 11.5 * (k + 1)} 66v92M${x} ${66 + 11.5 * (k + 1)}h92`).join('')} stroke={colors[0]} strokeOpacity=".5" /></g>;
  return <>{image(50)}{image(228)}<Dimension x1={50} y1={166} x2={142} y2={166} offset={0} label="" color={c.ink} /><Mark x={96} y={186}>width</Mark><Mark x={42} y={116} anchor="end">height</Mark><Mark x={104} y={22}>3 channels</Mark><Mark x={286} y={22}>3 channels</Mark><Mark x={200} y={212}>[batch 2, channels 3, height 8, width 8]</Mark></>;
}

const [bx, by, bs] = [16, 32, 17];
const scale = (x, y, s, [l, t, r, b]) => ({ x: x + l * s, y: y + t * s, w: (r - l) * s, h: (b - t) * s });
function ScoredBoxes() {
  const panel = (x, keep, name) => <g><Mark x={x + 85} y={20}>{name}</Mark><Picture x={x} y={by} cell={bs / 2} rows={mats(20, 16, [[3.6, 3.6, 3.9, 3.9], [15.6, 3.6, 3.9, 3.9]])} />{predictionBoxes.filter((_, k) => keep.includes(k)).map(({ box, score }) => { const f = scale(x, by, bs, box); const k = predictionBoxes.findIndex(p => p.score === score); const inset = k === 1 ? 5 : 0; return <g key={score}><Frame x={f.x + inset} y={f.y + inset} w={f.w - inset} h={f.h - 2 * inset} color={k === 1 ? tone.unwanted : tone.result} dash={k === 1 ? '5 3' : undefined} /><Mark x={k === 1 ? f.x + f.w - 3 : f.x + (k === 0 ? 9 : 4)} y={k === 1 ? f.y + f.h - 10 : f.y + (k === 0 ? 20 : 16)} anchor={k === 1 ? 'end' : 'start'} color={k === 1 ? tone.unwanted : tone.result}>{score.toFixed(2)}</Mark></g>; })}</g>;
  return <>{panel(bx, [0, 1, 2, 3], 'four reported boxes')}{panel(214, [0, 2, 3], 'overlapping copy removed')}<Mark x={200} y={192}>the 0.45 box overlaps nothing, so it stays</Mark></>;
}

function BoxOverlap() {
  const [x, y, s] = [26, 26, 34];
  return <><GridLines x={x} y={y} cell={s} cols={6} rows={4} /><rect x={x} y={y} width={2 * s} height={4 * s} fill={tone.signal} fillOpacity=".25" /><rect x={x + 4 * s} y={y} width={2 * s} height={4 * s} fill={tone.reference} fillOpacity=".25" /><rect x={x + 2 * s} y={y} width={2 * s} height={4 * s} fill={tone.result} fillOpacity=".5" /><Frame x={x} y={y} w={4 * s} h={4 * s} color={tone.signal} width={3} /><Frame x={x + 2 * s} y={y} w={4 * s} h={4 * s} color={tone.reference} width={3} dash="8 4" /><Label x={x + s} y={y + 2 * s + 5}>8</Label><Label x={x + 3 * s} y={y + 2 * s + 5}>8</Label><Label x={x + 5 * s} y={y + 2 * s + 5}>8</Label><Mark x={254} y={66} anchor="start" color={tone.result}>shared: 8</Mark><Mark x={254} y={92} anchor="start">covered: 24</Mark><path d="M254 104h110" stroke={tone.world} /><Mark x={254} y={128} anchor="start">IoU = 8/24 = 1/3</Mark><Mark x={x + 3 * s} y={184}>areas in square pixels</Mark></>;
}

function OneToOne() {
  const { points } = rankDetections(predictionBoxes, referenceBoxes, 0.5);
  return <><Mark x={96} y={20}>predictions by score</Mark><Mark x={322} y={20} color={tone.reference}>reference objects</Mark>{points.map((point, k) => { const y = 34 + 42 * k; const hit = point.match !== null; const target = k === 1 ? 0 : point.match; return <g key={point.score}><rect x="46" y={y} width="100" height="30" rx="4" fill={hit ? tone.result : tone.unwanted} fillOpacity=".18" stroke={hit ? tone.result : tone.unwanted} strokeWidth="2" /><Label x={96} y={y + 20} mono halo="none">{point.score.toFixed(2)}</Label>{hit ? <Tick x={26} y={y + 15} size={7} /> : <Cross x={26} y={y + 15} size={6} />}{target !== null && <path d={`M150 ${y + 15}L292 ${target ? 134 : 66}`} stroke={hit ? tone.result : tone.unwanted} strokeWidth="2.4" strokeDasharray={hit ? undefined : '5 4'} />}</g>; })}{[66, 134].map((y, k) => <g key={y}><rect x="296" y={y - 19} width="52" height="38" fill={tone.reference} fillOpacity=".25" stroke={tone.reference} strokeWidth="2.4" /><Label x={322} y={y + 5} halo="none">{k ? 'B' : 'A'}</Label></g>)}<Mark x={226} y={104} color={tone.unwanted}>A is taken</Mark></>;
}

const pair = grid(20, 12, (col, row) => { const a = ((col - 6.2) / 4.4) ** 2 + ((row - 5.5) / 4) ** 2 < 1; const b = ((col - 13.6) / 3.9) ** 2 + ((row - 6) / 3.4) ** 2 < 1; return a && col < 10 ? 1 : b ? 2 : a ? 1 : 0; });
function SemanticInstance() {
  const cell = 8.6;
  return <>{[[14, 'semantic: one class'], [214, 'instance: one mask each']].map(([x, name], k) => <g key={x}><Mark x={x + 86} y={20}>{name}</Mark><Picture x={x} y={30} cell={cell} rows={mapImage(pair, (v, r, col) => v ? 140 : 58 + 5 * ((col + 2 * r) % 3))} />{k ? <><Cells x={x} y={30} cell={cell} mask={mapImage(pair, v => v === 1)} /><Cells x={x} y={30} cell={cell} mask={mapImage(pair, v => v === 2)} color={tone.reference} /></> : <Cells x={x} y={30} cell={cell} mask={pair} />}<Mark x={x + 86} y={156}>{k ? 'two patches' : 'one region of plants'}</Mark></g>)}</>;
}

function ScorePlanes() {
  const planes = [[[3, 1, 0], [1, 2, 1]], [[1, 4, 2], [0, 3, 3]]];
  const best = planes[0].map((row, r) => row.map((v, k) => Number(planes[1][r][k] > v)));
  const cell = 34;
  const plane = (x, rows, color, name) => <g><Mark x={x + 51} y={22} color={color}>{name}</Mark>{rows.map((row, r) => row.map((v, k) => <g key={r + '-' + k}><rect x={x + k * cell} y={36 + r * cell} width={cell - 1} height={cell - 1} fill={color} fillOpacity={0.05 + 0.13 * v} stroke={color} /><Label x={x + (k + 0.5) * cell} y={41 + (r + 0.5) * cell} mono halo="none">{v}</Label></g>))}</g>;
  return <>{plane(10, planes[0], tone.signal, 'water score')}{plane(144, planes[1], tone.result, 'plant score')}<Arrow x1={252} y1={70} x2={278} y2={70} color={c.muted} />{best.map((row, r) => row.map((v, k) => <g key={r + '-' + k}><rect x={284 + k * cell} y={36 + r * cell} width={cell - 1} height={cell - 1} fill={v ? tone.result : tone.signal} fillOpacity=".4" stroke={v ? tone.result : tone.signal} strokeWidth="2" /><Label x={284 + (k + 0.5) * cell} y={41 + (r + 0.5) * cell} mono halo="none">{v}</Label></g>))}<Mark x={335} y={22}>higher one wins</Mark><Mark x={200} y={128}>class 0 is water, class 1 is plants</Mark></>;
}

function RareClass() {
  const rare = grid(10, 10, (col, row) => Number(col >= 6 && col <= 7 && row >= 3 && row <= 4));
  return <>{[[24, 'reference', true], [216, 'prediction: all water', false]].map(([x, name, show]) => <g key={x}><Mark x={x + 80} y={20}>{name}</Mark><GridLines x={x} y={30} cell={16} cols={10} rows={10} />{show ? <Cells x={x} y={30} cell={16} mask={rare} color={tone.reference} /> : <Cells x={x} y={30} cell={16} mask={rare} color={tone.unwanted} outline />}</g>)}<Mark x={104} y={212} color={tone.reference}>4 debris pixels of 100</Mark><Mark x={296} y={212}>96% of pixels right</Mark><Mark x={296} y={230} color={tone.unwanted}>none of the debris found</Mark></>;
}

function FlipBox() {
  const picture = mats(20, 11, [[5, 5.5, 1.6, 3.4]], (col, row) => (row < 2 ? 185 : col > 14 && col < 17 && row < 6 ? 235 : undefined));
  const s = 1.6;
  return <>{[[18, picture, [20, 35], 'before', 'columns 20 to 35'], [222, picture.map(row => [...row].reverse()), [65, 80], 'after the flip', 'columns 65 to 80']].map(([x, rows, [a, b], name, note]) => <g key={x}><Mark x={x + 80} y={20}>{name}</Mark><Picture x={x} y={30} cell={8} rows={rows} /><Frame x={x + a * s} y={53} w={(b - a) * s} h={50} color={tone.result} width={3} /><Mark x={x + (a + b) / 2 * s} y={140} color={tone.result}>{note.split(' ').slice(1).join(' ')}</Mark></g>)}<Frame x={222 + 20 * s} y={53} w={15 * s} h={50} color={tone.unwanted} dash="4 3" width={2} /><Mark x={222 + 27.5 * s} y={158} color={tone.unwanted}>old label misses</Mark></>;
}

function SplitBySite() {
  const colors = [tone.signal, tone.result, tone.reference];
  const card = (x, y, site, color) => <g key={x + '-' + y}><rect x={x} y={y} width="24" height="19" rx="2" fill={colors[site]} fillOpacity=".35" stroke={colors[site]} strokeWidth="1.8" /><Label x={x + 12} y={y + 14.5} size={13} mono halo="none">{'ABC'[site]}</Label>{color}</g>;
  const box = (x, y, w, name) => <g><rect x={x} y={y} width={w} height="60" rx="5" fill="none" stroke={tone.world} strokeWidth="1.8" /><Mark x={x + w / 2} y={y - 7}>{name}</Mark></g>;
  const shuffled = [[0, 1, 2, 0, 1, 2, 0, 1], [2, 0, 1, 2]];
  const grouped = [[0, 0, 0, 0, 1, 1, 1, 1], [2, 2, 2, 2]];
  return <>{[[shuffled, 30, tone.unwanted, 'shuffled frames: every site is on both sides'], [grouped, 146, tone.reference, 'whole sites: site C is new to the model']].map(([[train, test], y, color, note]) => <g key={y}>{box(24, y, 236, 'training')}{box(290, y, 90, 'test')}{train.map((site, k) => card(34 + 28 * k, y + 20, site))}{test.map((site, k) => card(306 + 32 * (k % 2), y + 8 + 25 * Math.floor(k / 2), site))}<Mark x={200} y={y + 78} color={color}>{note}</Mark></g>)}</>;
}

function FrozenOrTuned() {
  const row = (y, tuned, name) => <g><Mark x={14} y={y - 10} anchor="start">{name}</Mark>{[80, 70, 60, 50].map((h, k) => { const free = k >= tuned; const color = free ? tone.result : c.axis; return <g key={k}><rect x={20 + 66 * k} y={y + 40 - h / 2} width="42" height={h} rx="4" fill={color} fillOpacity={free ? 0.35 : 0.14} stroke={color} strokeWidth="2.2" />{k < 3 && <path d={`M${64 + 66 * k} ${y + 40}h20`} stroke={c.muted} strokeWidth="1.8" />}{!free && <path d={`M${35 + 66 * k} ${y + 38}v-5a6 6 0 0 1 12 0v5M${32 + 66 * k} ${y + 38}h18v13h-18z`} fill={c.plot} stroke={c.ink} strokeWidth="1.8" />}</g>; })}<path d={`M262 ${y + 40}h30`} stroke={c.muted} strokeWidth="1.8" /><circle cx="308" cy={y + 28} r="8" fill={tone.result} fillOpacity=".45" stroke={tone.result} strokeWidth="2" /><circle cx="308" cy={y + 54} r="8" fill={tone.result} fillOpacity=".45" stroke={tone.result} strokeWidth="2" /><Mark x={326} y={y + 45} anchor="start">new head</Mark></g>;
  return <>{row(34, 4, 'baseline: learn only the new head')}{row(152, 2, 'fine-tuning: also adjust the later layers')}<Mark x={200} y={256}>padlock: weights kept as they were</Mark></>;
}

function PatchTokens() {
  const [x, y, s] = [14, 30, 10];
  const square = basin.slice(0, 16).map(row => row.slice(4, 20));
  return <><Picture x={x} y={y} cell={s} rows={square} /><path d={[1, 2, 3].map(k => `M${x + 40 * k} ${y}v160M${x} ${y + 40 * k}h160`).join('')} stroke={tone.weights} strokeWidth="2.4" />{Array.from({ length: 16 }, (_, k) => [k % 4, Math.floor(k / 4)]).map(([i, j]) => { const tile = square.slice(4 * j, 4 * j + 4).map(row => row.slice(4 * i, 4 * i + 4)); const k = 4 * j + i; const [tx, ty] = [214 + 46 * (k % 4), 32 + 41 * Math.floor(k / 4)]; return <g key={k}><Picture x={tx} y={ty} cell={5.6} rows={tile} /><Mark x={tx + 11} y={ty + 37} color={tone.weights}>{k + 1}</Mark></g>; })}<Arrow x1={180} y1={110} x2={206} y2={110} color={c.muted} /><Mark x={94} y={20}>picture cut into patches</Mark><Mark x={300} y={20}>patches with positions</Mark></>;
}

function AttentionPairs() {
  const board = (x, count, size, name, pairs) => <g><GridLines x={x} y={44} cell={size / count} cols={count} rows={count} color={tone.weights} />{count < 5 && Array.from({ length: count }, (_, k) => <g key={k}><Mark x={x + (k + 0.5) * size / count} y={38} color={c.muted}>{k + 1}</Mark><Mark x={x - 8} y={49 + (k + 0.5) * size / count} anchor="end" color={c.muted}>{k + 1}</Mark></g>)}<Mark x={x + size / 2} y={18}>{name}</Mark><Mark x={x + size / 2} y={44 + size + 20} color={tone.weights}>{pairs}</Mark></g>;
  return <>{board(34, 4, 140, '4 patches', '16 comparisons')}{board(226, 16, 140, '16 patches', '256 comparisons')}<Mark x={200} y={228}>four times the patches, sixteen times the work</Mark></>;
}

function SharedSpace() {
  const [ox, oy] = [60, 176];
  const at = (deg, r = 128) => [ox + r * Math.cos(deg * Math.PI / 180), oy - r * Math.sin(deg * Math.PI / 180)];
  const arrow = (deg, color, dash) => { const [x, y] = at(deg); return <g><path d={`M${ox} ${oy}L${x} ${y}`} stroke={color} strokeWidth="2.8" strokeDasharray={dash} /><circle cx={x} cy={y} r="6" fill={color} /></g>; };
  return <><path d={`M${at(64, 60).join(' ')}A60 60 0 0 1 ${at(55, 60).join(' ')}`} fill="none" stroke={tone.limit} strokeWidth="4" />{arrow(64, tone.signal)}{arrow(55, tone.result, '7 4')}{arrow(28, tone.result, '7 4')}{arrow(4, tone.result, '7 4')}<Picture x={18} y={16} cell={4} rows={water} /><Mark x={at(55)[0] + 14} y={at(55)[1] + 2} anchor="start" color={tone.result}>“floating plants”</Mark><Mark x={at(28)[0] + 14} y={at(28)[1] + 5} anchor="start" color={tone.result}>“an empty basin”</Mark><Mark x={at(4)[0] + 14} y={at(4)[1] + 5} anchor="start" color={tone.result}>“a parked car”</Mark><Mark x={200} y={206}>small angle: the picture and the words match</Mark></>;
}

function PromptRanking() {
  const sets = [[['floating vegetation', 0.31], ['algae film', 0.27], ['open water', 0.22]], [['plants on the surface', 0.26], ['algae film', 0.27], ['open water', 0.22]]];
  return <>{sets.map((rows, s) => { const top = Math.max(...rows.map(r => r[1])); return <g key={s}><Mark x={14} y={22 + 118 * s} anchor="start">{s ? 'same picture, first label reworded' : 'first set of labels'}</Mark>{rows.map(([name, v], k) => { const y = 34 + 118 * s + 26 * k; const won = v === top; return <g key={name}><Mark x={164} y={y + 14} anchor="end">{name}</Mark><rect x="172" y={y} width={v * 500} height="18" fill={won ? tone.result : c.axis} fillOpacity=".4" stroke={won ? tone.result : c.axis} strokeWidth="1.8" /><Mark x={180 + v * 500} y={y + 14} anchor="start">{v.toFixed(2)}</Mark></g>; })}</g>; })}</>;
}

function OutputAndClaim() {
  const s = 8.4;
  const guess = mapImage(waterTruth, (on, r, col) => Number(on ? col > 2 : r === 3 && col > 2 && col < 7));
  return <><Mark x={94} y={20}>does the mask fit?</Mark><Picture x={10} y={30} cell={s} rows={water} /><Cells x={10} y={30} cell={s} mask={guess} opacity={0.5} /><Cells x={10} y={30} cell={s} mask={waterTruth} color={tone.reference} outline />
    <Mark x={306} y={20}>how large is a pixel?</Mark><rect x="222" y="30" width="168" height={11 * s} fill={c.plot} stroke={tone.world} strokeWidth="1.8" />{[[250, 100], [362, 100]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="8" fill="none" stroke={tone.reference} strokeWidth="2.6" /><path d={`M${x - 12} ${y}h24M${x} ${y - 12}v24`} stroke={tone.reference} strokeWidth="1.8" /></g>)}<path d="M250 72H362M250 66v12M362 66v12" stroke={tone.limit} strokeWidth="2.4" /><Mark x={306} y={62} color={tone.limit}>6.0 m measured</Mark><Mark x={94} y={148} color={tone.reference}>checked with hand labels</Mark><Mark x={306} y={148} color={tone.reference}>checked with a survey</Mark><Mark x={200} y={174}>an area in square metres needs both</Mark></>;
}

function LateOrBlocked() {
  const px = t => 40 + t * 0.62;
  const jobs = [[0, 90, 'ok'], [100, 190, 'ok'], [200, null, 'blocked'], [300, 520, 'late'], [400, 490, 'ok']];
  return <><path d="M40 132H388" stroke={tone.world} strokeWidth="1.8" />{jobs.map(([start, end, state], k) => { const y = 30 + (k % 2) * 44; const color = state === 'ok' ? tone.result : state === 'late' ? tone.limit : tone.unwanted; return <g key={start}><path d={`M${px(start)} ${y + 24}V132`} stroke={c.grid} strokeWidth="1.6" /><rect x={px(start)} y={y} width={(end ? end - start : 60) * 0.62} height="24" rx="3" fill={color} fillOpacity=".3" stroke={color} strokeWidth="2" strokeDasharray={end ? undefined : '4 3'} />{!end && <Cross x={px(start) + 18} y={y + 12} size={6} />}</g>; })}{[0, 100, 200, 300, 400, 500].map(t => <g key={t}><path d={`M${px(t)} 132v7`} stroke={tone.world} strokeWidth="1.8" /><Label x={px(t)} y={154} size={13} mono tone={c.muted}>{t}</Label></g>)}<Mark x={px(200)} y={22} color={tone.unwanted}>blocked view</Mark><Mark x={px(545)} y={92} color={tone.limit}>late</Mark><Mark x={214} y={176}>Time (ms)</Mark></>;
}

const ranked = [[0.96, 1], [0.91, 1], [0.84, 0], [0.78, 1], [0.66, 1], [0.58, 0], [0.47, 1], [0.35, 0], [0.22, 0]];
function CutoffLine() {
  const cut = 0.6;
  const chosen = ranked.filter(([s]) => s >= cut);
  const right = chosen.filter(([, ok]) => ok).length;
  const real = ranked.filter(([, ok]) => ok).length + 1;
  const px = s => 28 + 350 * (s - 0.1) / 0.9;
  return <><rect x={px(cut)} y="34" width={px(1) - px(cut)} height="58" fill={tone.limit} fillOpacity=".14" /><path d={`M${px(0.1)} 74H${px(1)}`} stroke={tone.world} strokeWidth="1.8" /><path d={`M${px(cut)} 30V96`} stroke={tone.limit} strokeWidth="3" strokeDasharray="6 4" />{ranked.map(([s, ok]) => ok ? <circle key={s} cx={px(s)} cy="60" r="8" fill={tone.result} /> : <g key={s}><Cross x={px(s)} y={60} size={7} /></g>)}{[0.2, 0.4, 0.6, 0.8, 1].map(s => <Label key={s} x={px(s)} y={112} size={13} mono tone={c.muted}>{s}</Label>)}<Mark x={px(0.8)} y={24} color={tone.limit}>reported</Mark><Mark x={px(0.34)} y={24}>left out</Mark><Mark x={203} y={134}>Confidence score</Mark>
    <Mark x={28} y={166} anchor="start">{`precision: ${right} of ${chosen.length} reported are real = ${num(right / chosen.length)}`}</Mark><Mark x={28} y={188} anchor="start">{`recall: ${right} of ${real} real objects reported = ${num(right / real)}`}</Mark><Note x={28} y={210} anchor="start">One real object was never scored at all.</Note></>;
}

function PrecisionSteps() {
  const outcomes = [1, 0, 1];
  let hits = 0;
  const at = outcomes.map((ok, k) => [(hits += ok) / 2, hits / (k + 1), ok]);
  return <FigurePlot x={48} y={34} w={330} h={160} xDomain={[0, 1.08]} yDomain={[0, 1.12]} xTicks={[[0, '0'], [0.5, '1/2'], [1, '2/2']]} yTicks={[[0, '0'], [0.5, '1/2'], [2 / 3, '2/3'], [1, '1']]} xLabel="Recall" yLabel="Precision">{(px, py) => <><rect x={px(0)} y={py(1)} width={px(0.5) - px(0)} height={py(0) - py(1)} fill={tone.result} fillOpacity=".25" stroke={tone.result} /><rect x={px(0.5)} y={py(2 / 3)} width={px(0.5) - px(0)} height={py(0) - py(2 / 3)} fill={tone.result} fillOpacity=".25" stroke={tone.result} /><Curve points={at.map(([r, p]) => [r, p])} px={px} py={py} tone={tone.signal} width={2.4} />{at.map(([r, p, ok], k) => <g key={k}><circle cx={px(r)} cy={py(p)} r="7" fill={ok ? tone.result : c.plot} stroke={ok ? tone.result : tone.unwanted} strokeWidth="3" /><Mark x={px(r) + 13} y={py(p) + (k === 2 ? -12 : k ? 20 : 5)} anchor={k === 2 ? 'middle' : 'start'}>{['1st', '2nd', '3rd'][k]}</Mark></g>)}<Mark x={px(0.25)} y={py(0.3)}>1</Mark><Mark x={px(0.75)} y={py(0.3)}>2/3</Mark></>}</FigurePlot>;
}

function ScoreByCondition() {
  const rows = [['all frames', 87, 100], ['daylight', 76, 80], ['shade', 11, 20]];
  return <>{rows.map(([name, hit, total], k) => { const y = 34 + 48 * k; const share = hit / total; const color = k === 2 ? tone.unwanted : k ? tone.result : tone.signal; return <g key={name}><Mark x={92} y={y + 20} anchor="end">{name}</Mark><rect x="100" y={y} width="220" height="30" fill="none" stroke={tone.world} strokeDasharray="3 3" /><rect x="100" y={y} width={220 * share} height="30" fill={color} fillOpacity=".4" stroke={color} strokeWidth="2" /><Mark x={328} y={y + 13} anchor="start">{Math.round(100 * share)}%</Mark><Note x={328} y={y + 30} anchor="start">{hit} of {total}</Note></g>; })}<path d="M298 26V178" stroke={tone.limit} strokeWidth="2.4" strokeDasharray="6 4" /><Mark x={298} y={18} color={tone.limit}>90% wanted</Mark><Mark x={200} y={200}>share of real objects found (invented counts)</Mark></>;
}

function GaugeCoupon() {
  return <><path d="M20 118H380" stroke={tone.world} strokeWidth="6" strokeLinecap="round" />{[60, 160, 340].map(x => <rect key={x} x={x - 32} y="84" width="64" height="30" rx="3" fill={tone.signal} fillOpacity=".25" stroke={tone.signal} strokeWidth="2" />)}<rect x="218" y="84" width="64" height="30" rx="3" fill={tone.reference} fillOpacity=".3" stroke={tone.reference} strokeWidth="2.6" /><path d="M240 92l14 14" stroke={c.ink} strokeWidth="3" /><path d="M148 91l6 6" stroke={c.ink} strokeWidth="3" /><rect x="226" y="20" width="48" height="24" rx="3" fill={c.plot} stroke={c.ink} strokeWidth="2.2" /><path d="M240 44h20l4 8h-28z" fill={c.plot} stroke={c.ink} strokeWidth="2" /><path d="M236 54L216 82M264 54L284 82" stroke={tone.weights} strokeWidth="1.8" strokeDasharray="4 3" /><path d="M196 44l14 12-14 12M304 44l-14 12 14 12" fill="none" stroke={tone.limit} strokeWidth="2.4" /><Mark x={186} y={60} anchor="end" color={tone.limit}>fixed lamps</Mark><Mark x={266} y={142} color={tone.reference}>coupon with a 0.50 mm scratch</Mark><Mark x={64} y={142}>ordinary parts</Mark><Mark x={200} y={166}>the known scratch checks the camera on every shift</Mark></>;
}

function SplitByPatient() {
  const colors = [tone.signal, tone.result, tone.reference, tone.weights];
  return <>{[0, 1, 2, 3].map(p => { const test = p === 3; const x = 18 + 88 * p + (test ? 26 : 0); return <g key={p}><circle cx={x + 34} cy="46" r="9" fill={colors[p]} fillOpacity=".35" stroke={colors[p]} strokeWidth="2.2" /><path d={`M${x + 16} 78a18 18 0 0 1 36 0`} fill={colors[p]} fillOpacity=".35" stroke={colors[p]} strokeWidth="2.2" />{[0, 1, 2].map(k => <rect key={k} x={x + 4 + 21 * k} y="90" width="18" height="24" rx="2" fill={colors[p]} fillOpacity=".25" stroke={colors[p]} strokeWidth="1.8" />)}</g>; })}<path d="M292 22V126" stroke={tone.world} strokeWidth="2.2" strokeDasharray="6 5" /><Mark x={148} y={20}>used to develop</Mark><Mark x={344} y={20}>held out</Mark><Mark x={200} y={142}>all images of one patient stay together</Mark></>;
}

function StalePosition() {
  return <><path d="M20 120H384" stroke={tone.world} strokeWidth="2.2" />{[[92, true], [232, false]].map(([x, old]) => <g key={x}><rect x={x - 24} y="88" width="48" height="22" rx="5" fill={old ? c.plot : tone.signal} fillOpacity={old ? 1 : 0.35} stroke={old ? tone.unwanted : tone.signal} strokeWidth="2.4" strokeDasharray={old ? '5 4' : undefined} /><circle cx={x - 13} cy="113" r="7" fill={c.plot} stroke={old ? tone.unwanted : tone.signal} strokeWidth="2.2" /><circle cx={x + 13} cy="113" r="7" fill={c.plot} stroke={old ? tone.unwanted : tone.signal} strokeWidth="2.2" /></g>)}<path d="M330 120V74h28v46z" fill={tone.limit} fillOpacity=".35" stroke={tone.limit} strokeWidth="2.4" /><path d="M92 76V60H232V76" fill="none" stroke={tone.unwanted} strokeWidth="2.2" /><Mark x={162} y={50} color={tone.unwanted}>0.5 s old: 1 m behind</Mark><Mark x={92} y={146} color={tone.unwanted}>reported</Mark><Mark x={232} y={146} color={tone.signal}>robot now</Mark><Mark x={344} y={146} color={tone.limit}>obstacle</Mark><Mark x={200} y={170}>at 2 m/s, half a second is one metre</Mark></>;
}

function StageBudget() {
  const stages = [[8, 'read'], [12, 'prepare'], [25, 'model'], [10, 'send']];
  const s = 6.2; let from = 0;
  return <>{stages.map(([ms, name], k) => { const x = 22 + from * s; from += ms; return <g key={name}><rect x={x} y="50" width={ms * s} height="44" fill={k === 2 ? tone.weights : tone.signal} fillOpacity={k % 2 ? 0.2 : 0.36} stroke={k === 2 ? tone.weights : tone.signal} strokeWidth="2" /><Label x={x + ms * s / (k === 3 ? 4 : 2)} y={77} mono halo="none">{ms}</Label><Mark x={x + ms * s / (k === 3 ? 4 : 2)} y={112}>{name}</Mark></g>; })}<path d={`M${22 + 50 * s} 32V98`} stroke={tone.limit} strokeWidth="3" strokeDasharray="6 4" /><rect x={22 + 50 * s} y="50" width={5 * s} height="44" fill={tone.unwanted} fillOpacity=".5" /><Mark x={22 + 50 * s} y={24} color={tone.limit}>next frame at 50 ms</Mark><Mark x={22 + 55 * s} y={148} color={tone.unwanted} anchor="end">55 ms: 5 ms too long</Mark><Mark x={22} y={148} anchor="start">milliseconds per stage</Mark></>;
}

function SmallTargetLost() {
  const full = grid(32, 32, (col, row) => { const a = ((col - 9) / 6) ** 2 + ((row - 20) / 5) ** 2 < 1; const b = col >= 23 && col <= 24 && row >= 9 && row <= 10; return a || b ? 215 : 60; });
  const shrink = by => grid(32 / by, 32 / by, (col, row) => { let sum = 0; for (let i = 0; i < by; i++) for (let j = 0; j < by; j++) sum += full[row * by + j][col * by + i]; return Math.round(sum / by ** 2); });
  return <>{[1, 4, 8].map((by, k) => { const x = 10 + 132 * k; return <g key={by}><Mark x={x + 58} y={20}>{`${32 / by} × ${32 / by} pixels`}</Mark><Picture x={x} y={30} cell={3.6 * by} rows={shrink(by)} /><circle cx={x + 24 * 3.6} cy={30 + 10 * 3.6} r={k === 2 ? 19 : 12} fill="none" stroke={k === 2 ? tone.unwanted : tone.reference} strokeWidth="2.4" strokeDasharray={k === 2 ? '4 3' : undefined} /></g>; })}<Mark x={200} y={168}>the large patch survives and the small one fades away</Mark></>;
}

function FrameAge() {
  const [fifo, fresh] = [false, true].map(mode => runFrames({ period: 50, service: 55, count: 60, fresh: mode }));
  return <FigurePlot x={48} y={34} w={332} h={150} xDomain={[1, 60]} yDomain={[0, 380]} xTicks={[1, 20, 40, 60]} yTicks={[0, 100, 200, 300]} xLabel="Frame number" yLabel="Age when delivered (ms)">{(px, py) => <><Curve points={fifo.done.map(f => [f.id + 1, f.age])} px={px} py={py} tone={tone.unwanted} width={2.8} />{fresh.done.map(f => <circle key={f.id} cx={px(f.id + 1)} cy={py(f.age)} r="4.6" fill={tone.result} />)}{fresh.dropped.map(f => <g key={f.id}><Cross x={px(f.id + 1)} y={py(18)} size={4} tone={c.muted} /></g>)}<Mark x={px(36)} y={py(270)} anchor="end" color={tone.unwanted}>keep every frame</Mark><Mark x={px(59)} y={py(122)} anchor="end" color={tone.result}>newest first, some dropped</Mark></>}</FigurePlot>;
}

const normal = replayCase('normal');
function AlignAndInspect() {
  const cell = 14;
  const roi = (x, dash) => <CellMark x={x} y={34} cell={cell} row={1} col={1} rows={6} cols={6} tone={tone.reference} dash={dash} />;
  const codes = rows => mapImage(rows, v => Math.min(255, v * 1.7));
  return <><Mark x={64} y={22}>moving frame</Mark><Picture x={8} y={34} cell={cell} rows={codes(normal.moving)} /><Arrow x1={126} y1={90} x2={138} y2={90} color={c.muted} head={6} /><Mark x={200} y={22}>shifted left by 1</Mark><Picture x={144} y={34} cell={cell} rows={codes(normal.aligned)} />{normal.valid.map((row, r) => row.map((ok, k) => ok ? null : <rect key={r + '-' + k} x={144 + k * cell} y={34 + r * cell} width={cell} height={cell} fill={tone.unwanted} fillOpacity=".6" />))}{roi(144)}<Mark x={336} y={22}>estimate</Mark><GridLines x={294} y={48} cell={cell} cols={6} rows={6} /><Cells x={294} y={48} cell={cell} mask={normal.prediction} /><Mark x={200} y={166} color={tone.unwanted}>red: no data</Mark><Mark x={200} y={186} color={tone.reference}>region of interest: 6 × 6</Mark><Mark x={336} y={152} color={tone.result}>8 pixels</Mark><Mark x={336} y={170} color={tone.result}>2.00 m²</Mark><Mark x={64} y={166}>black: filler</Mark></>;
}

function ShadowCases() {
  const cases = [['normal light', 60, 60], ['shadow', 25, 25], ['old reference', 25, 60]];
  const py = v => 176 - v * 1.15;
  return <>{cases.map(([name, background, reference], k) => { const x = 60 + 116 * k; const plant = background + 50; const ok = plant - reference > 30; return <g key={name}><rect x={x} y={py(background)} width="36" height={background * 1.15} fill={tone.signal} fillOpacity=".25" stroke={tone.signal} strokeWidth="1.8" /><rect x={x + 42} y={py(plant)} width="36" height={plant * 1.15} fill={tone.signal} fillOpacity=".55" stroke={tone.signal} strokeWidth="1.8" /><Mark x={x + 60} y={168}>{plant}</Mark><path d={`M${x - 8} ${py(reference)}H${x + 92}`} stroke={tone.reference} strokeWidth="2.8" /><path d={`M${x - 8} ${py(reference + 30)}H${x + 92}`} stroke={tone.result} strokeWidth="2.4" strokeDasharray="4 3" /><Mark x={x + 39} y={196}>{name}</Mark>{ok ? <Tick x={x + 39} y={216} size={8} /> : <Cross x={x + 39} y={216} size={7} />}</g>; })}<path d={`M30 ${py(90)}H392`} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="8 4" /><Mark x={26} y={py(90) + 5} anchor="end" color={tone.limit}>90</Mark><path d="M30 176H392" stroke={tone.world} strokeWidth="1.6" />
    {[[20, tone.limit, '8 4', 'fixed cutoff at 90'], [208, tone.reference, undefined, 'clear reference'], [208, tone.result, '4 3', 'reference plus 30'], [20, tone.signal, undefined, 'water, then plants']].map(([x, color, dash, text], k) => <g key={text}><path d={`M${x} ${k < 2 ? 246 : 268}h26`} stroke={color} strokeWidth="2.8" strokeDasharray={dash} /><Mark x={x + 34} y={k < 2 ? 251 : 273} anchor="start">{text}</Mark></g>)}</>;
}

const names = { normal: 'normal', shadow: 'shadow', stale_reference: 'old reference', glare: 'glare', occlusion: 'blocked view', cropped: 'cropped' };
function PublishOrWithhold() {
  return <>{Object.keys(names).map((key, k) => { const result = replayCase(key); const [x, y] = [18 + 130 * (k % 3), 30 + 140 * Math.floor(k / 3)]; const cell = 15; const wrong = result.publish && Math.abs(result.area - 2) > 0.25; return <g key={key}><Mark x={x + 45} y={y - 9}>{names[key]}</Mark><GridLines x={x} y={y} cell={cell} cols={6} rows={6} />{result.usable.map((row, r) => row.map((ok, i) => ok ? null : <rect key={r + '-' + i} x={x + i * cell} y={y + r * cell} width={cell} height={cell} fill={c.axis} fillOpacity=".5" />))}<Cells x={x} y={y} cell={cell} mask={mapImage(result.prediction, (on, r, i) => on && result.truth[r][i])} /><Cells x={x} y={y} cell={cell} mask={mapImage(result.prediction, (on, r, i) => on && !result.truth[r][i])} color={tone.unwanted} /><Mark x={x + 45} y={y + 109} color={wrong ? tone.unwanted : result.publish ? tone.result : c.ink}>{result.publish ? `${result.area.toFixed(2)} m²` : 'withheld'}</Mark></g>; })}</>;
}

export default {
  'learning-from-images-introduction': [150, LabelBoxMask],
  'shortcut-marker': [274, ShortcutMarker],
  'cnn-classification': [222, SlidingFilter],
  'receptive-field': [216, ReceptiveField],
  'logits-to-probabilities': [182, LogitsToShares],
  'tensor-shape': [224, TensorShape],
  'object-detection': [204, ScoredBoxes],
  'box-overlap': [194, BoxOverlap],
  'one-to-one-matching': [208, OneToOne],
  'learned-segmentation': [168, SemanticInstance],
  'score-planes': [140, ScorePlanes],
  'rare-class-accuracy': [240, RareClass],
  'training-data-and-transfer': [170, FlipBox],
  'split-by-site': [234, SplitBySite],
  'frozen-or-tuned': [266, FrozenOrTuned],
  'vision-transformers-and-language': [202, PatchTokens],
  'attention-pairs': [240, AttentionPairs],
  'shared-space': [218, SharedSpace],
  'prompt-ranking': [234, PromptRanking],
  'vision-assurance-introduction': [184, OutputAndClaim],
  'late-or-blocked': [186, LateOrBlocked],
  'metrics-and-domain-shift': [220, CutoffLine],
  'precision-recall-steps': [242, PrecisionSteps],
  'score-by-condition': [210, ScoreByCondition],
  'vision-in-practice': [178, GaugeCoupon],
  'split-by-patient': [152, SplitByPatient],
  'stale-position': [180, StalePosition],
  'edge-performance': [160, StageBudget],
  'small-target-lost': [180, SmallTargetLost],
  'frame-age': [232, FrameAge],
  'monitoring-capstone': [202, AlignAndInspect],
  'shadow-cases': [284, ShadowCases],
  'publish-or-withhold': [286, PublishOrWithhold],
};
