import React from 'react';
import { compressImage, imageSize, makeImage, zigzag } from '../labs/image-model.js';
import { codeGreyBlock, filterRows, imageBlock } from '../labs/codec-models.js';
import { subsample } from '../labs/colour-model.js';
import { haarForward, haarInverse } from '../labs/representations.js';
import { motionEstimate } from '../labs/signal-model.js';
import { Arrow, c, CellMark, Cells, Cross, Curve, FigurePlot, inEights, Label, Mark, Note, num, Picture, Pixels, rowsOf, scanPath, signed, Tick, tone } from './parts.jsx';

const [edge, detail, gradient, post] = ['Edge across blocks', 'Fine detail', 'Smooth gradient', 'Faint point source'].map(makeImage);

/** 32 by 32 pixels from a rule for the level at column x and row y. */
const levels = level => Array.from({ length: 1024 }, (_, k) => Math.round(level(k % 32, Math.floor(k / 32))));
const texture = levels((x, y) => 85 + 2 * x + y + 1.6 * ((7 * x + 13 * y) % 11 - 5));

/** A painted wall with a trolley whose left side is in column `at`. */
const workshop = at => Array.from({ length: 12 }, (_, r) => Array.from({ length: 20 }, (_, k) => {
  const [x, y] = [k - at, r];
  if (x >= 0 && x < 6 && y >= 5 && y < 8) return 215;
  if ((x === 1 || x === 4) && y === 8) return 25;
  return r > 8 ? 70 : 140 + 2 * (k % 3);
}));
const frames = [3, 5].map(workshop);
const moved = frames[1].map((row, r) => row.map((v, k) => v - frames[0][r][k]));

function BesideAndBetween() {
  const changed = moved.flat().filter(Boolean).length;
  return <><Mark x={96} y={20}>one frame</Mark><Mark x={304} y={20}>the next</Mark><Picture x={16} y={28} cell={8} rows={frames[0]} /><Picture x={224} y={28} cell={8} rows={frames[1]} />
    <CellMark x={16} y={28} cell={8} row={2} col={12} cols={5} tone={tone.decoded} /><path d="M140 52L124 140" stroke={tone.decoded} strokeWidth="1.8" /><Pixels x={16} y={142} cell={34} rows={[frames[0][2].slice(12, 17)]} numbers /><Mark x={101} y={196} color={tone.decoded}>neighbours look alike</Mark>
    <g>{moved.map((row, r) => row.map((v, k) => v ? <rect key={r + '-' + k} x={224 + 8 * k} y={134 + 4 * r} width="8" height="4" fill={tone.error} fillOpacity=".7" /> : null))}<rect x="224" y="134" width="160" height="48" fill="none" stroke={c.axis} strokeWidth="1.4" /></g><Mark x={304} y={200} color={tone.error}>{`${changed} of 240 pixels change`}</Mark></>;
}

/** Chain of frames, where every picture but the independent ones needs the one before. */
function Chain({ y, every, target, count = 9 }) {
  const start = Math.floor(target / every) * every;
  return <g>{Array.from({ length: count }, (_, k) => { const own = k % every === 0; const used = k >= start && k <= target; return <g key={k}>{!own && <path d={`M${20 + 42 * k + 1} ${y + 16}h-10`} stroke={used ? tone.decoded : c.axis} strokeWidth="2.4" />}<rect x={20 + 42 * k} y={y} width="32" height="32" rx="4" fill={used ? tone.decoded : c.plot} fillOpacity={used ? 0.3 : 1} stroke={own ? tone.exact : used ? tone.decoded : c.axis} strokeWidth={own ? 3.4 : 1.6} /><Label x={36 + 42 * k} y={y + 21} size={14} mono halo="none">{k + 1}</Label></g>; })}<path d={`M${36 + 42 * target} ${y - 8}l-6 -9h12z`} fill={tone.limit} /></g>;
}
function SeekCost() {
  return <><Mark x={20} y={20} anchor="start">open the recording at frame 7</Mark><Chain y={48} every={9} target={6} /><Mark x={200} y={102}>one independent picture: decode 7 frames</Mark><Chain y={142} every={3} target={6} /><Mark x={200} y={196}>one in every three: decode 1 frame</Mark><rect x="54" y="212" width="16" height="16" rx="3" fill="none" stroke={tone.exact} strokeWidth="3.4" /><Mark x={78} y={225} anchor="start">decodes alone, but takes more bits</Mark></>;
}

const colours = Array.from({ length: 8 }, (_, r) => Array.from({ length: 8 }, (_, k) => k > 2 && r > 1 && r < 7 ? [205, 60, 50] : [95, 130, 150]));
const planes = subsample(colours);
const paint = ([r, g, b]) => `rgb(${r} ${g} ${b})`;
function LumaChroma() {
  const cell = 13; const grid = (x, y, size, rows, fill) => <g>{rows.map((row, r) => row.map((v, k) => <rect key={r + '-' + k} x={x + k * size} y={y + r * size} width={size + 0.2} height={size + 0.2} fill={fill(v)} shapeRendering="crispEdges" />))}<rect x={x} y={y} width={rows[0].length * size} height={rows.length * size} fill="none" stroke={c.axis} strokeWidth="1.4" /></g>;
  const tint = (base, plane) => v => paint(base(Math.max(-80, Math.min(80, v))).map(n => Math.max(0, Math.min(255, Math.round(n)))), plane);
  return <><Mark x={62} y={20}>picture</Mark>{grid(10, 30, cell, colours, paint)}<Arrow x1={120} y1={82} x2={138} y2={82} color={c.muted} /><Mark x={196} y={20}>brightness</Mark><Pixels x={146} y={30} cell={cell} rows={planes.light} />
    <Mark x={326} y={20}>colour, half as fine</Mark>{grid(264, 30, 13, planes.small[0], tint(v => [128 - 0.3 * v, 128 - 0.3 * v, 128 + 1.7 * v]))}{grid(334, 30, 13, planes.small[1], tint(v => [128 + 1.4 * v, 128 - 0.6 * v, 128 - 0.3 * v]))}<Mark x={290} y={100}>blueness</Mark><Mark x={360} y={100}>redness</Mark>
    <Mark x={196} y={152}>64 numbers</Mark><Mark x={326} y={124}>16 + 16 numbers</Mark><path d="M10 170H390" stroke={c.grid} strokeWidth="1.4" /><Mark x={20} y={206} anchor="start">put together again</Mark>{grid(170, 184, cell, planes.decoded, paint)}<path d="M206 176V296" stroke={tone.limit} strokeWidth="1.8" strokeDasharray="4 4" /><Mark x={288} y={222} anchor="start" color={tone.error}>colour leaks</Mark><Mark x={288} y={240} anchor="start" color={tone.error}>over the edge</Mark><Mark x={20} y={228} anchor="start">96 numbers</Mark><Mark x={20} y={246} anchor="start">instead of 192</Mark></>;
}

const edgeBlock = imageBlock('Edge across blocks', 8, 0);
const coded = codeGreyBlock(edgeBlock, 20);
const indexFill = v => v ? `color-mix(in srgb, ${tone.model} ${Math.min(80, 26 + 9 * Math.abs(v))}%, var(--plot))` : c.plot;
function BlockPipeline() {
  const [small, cell] = [18, 26];
  return <><Mark x={82} y={20}>1 pixels</Mark><Pixels x={10} y={28} cell={small} rows={inEights(edgeBlock)} /><Mark x={284} y={20}>2 amount of each wave</Mark><Pixels x={180} y={28} cell={cell} rows={inEights(coded.coefficients)} fill={v => `color-mix(in srgb, ${tone.model} ${Math.round(Math.min(85, 9 * Math.sqrt(Math.abs(v))))}%, var(--plot))`} /><Arrow x1={157} y1={100} x2={177} y2={100} color={c.muted} />
    <Arrow x1={284} y1={243} x2={284} y2={267} color={tone.limit} /><Mark x={296} y={260} anchor="start" color={tone.limit}>rounded</Mark><Mark x={82} y={286}>4 decoded pixels</Mark><Pixels x={10} y={294} cell={small} rows={inEights(coded.decoded)} /><Mark x={284} y={286}>3 indices to store</Mark><Pixels x={180} y={294} cell={cell} rows={inEights(coded.indices)} fill={indexFill} />{coded.indices.map((v, k) => v ? <Label key={k} x={180 + (k % 8 + 0.5) * cell} y={294 + (Math.floor(k / 8) + 0.5) * cell + 4.6} size={13} mono halo="none">{num(v)}</Label> : null)}<Arrow x1={177} y1={366} x2={157} y2={366} color={c.muted} />
    <Mark x={200} y={526}>{`${coded.kept} of 64 indices are not zero`}</Mark></>;
}

const smooth = codeGreyBlock(imageBlock('Smooth gradient', 8, 8), 6);
function ZigzagScan() {
  const cell = 28;
  return <><Pixels x={8} y={34} cell={cell} rows={inEights(smooth.indices)} fill={indexFill} /><path d={scanPath(zigzag, 8, 34, cell)} fill="none" stroke={c.muted} strokeOpacity=".75" strokeWidth="1.6" /><CellMark x={8} y={34} cell={cell} row={0} col={0} tone={tone.decoded} />{smooth.indices.map((v, k) => v ? <Label key={k} x={8 + (k % 8 + 0.5) * cell} y={34 + (Math.floor(k / 8) + 0.5) * cell + 5} size={13} mono>{num(v)}</Label> : null)}<Mark x={8} y={22} anchor="start" color={tone.decoded}>start: the mean</Mark>
    <Mark x={318} y={50}>read along the line</Mark>{smooth.scan.slice(0, smooth.last + 1).map((v, k) => <Cells key={k} x={250 + 34 * (k % 4)} y={62 + 32 * Math.floor(k / 4)} w={34} values={[num(v)]} color={v ? tone.model : c.muted} />)}<Cells x={250} y={62 + 32 * Math.ceil((smooth.last + 1) / 4)} w={134} values={[`then ${63 - smooth.last} zeros`]} color={tone.exact} /><Note x={318} y={222}>one short code ends</Note><Note x={318} y={239}>the block</Note></>;
}

const [blocky, ringing] = [compressImage(makeImage('Gentle slope'), 64).pixels.map(v => 2 * (v - 45)), compressImage(edge, 48).pixels];
function BlockAndRing() {
  const cell = 5.4;
  return <><Mark x={102} y={20}>blocking</Mark><Picture x={16} y={30} cell={cell} rows={rowsOf(blocky)} /><Mark x={298} y={20}>ringing</Mark><Picture x={212} y={30} cell={cell} rows={rowsOf(ringing)} />{[1, 2, 3].map(k => <g key={k}><path d={`M${16 + 8 * cell * k} 207v9`} stroke={tone.error} strokeWidth="2.6" /><path d={`M193 ${30 + 8 * cell * k}h9`} stroke={tone.error} strokeWidth="2.6" /></g>)}<path d={`M${212 + 11 * cell} 25L${212 + 19 * cell} 208`} stroke={tone.limit} strokeWidth="2" strokeDasharray="5 4" />
    <Mark x={102} y={234} color={tone.error}>jumps every 8 pixels</Mark><Mark x={298} y={234} color={tone.error}>ripples beside the edge</Mark><Note x={102} y={254}>smooth wall</Note><Note x={298} y={254}>sharp object</Note></>;
}

const rowAt = (pixels, r) => pixels.slice(r * imageSize, (r + 1) * imageSize);
function LostDetail() {
  const flat = compressImage(texture, 64).pixels; const cell = 2.9;
  const bands = Array.from({ length: 32 }, (_, k) => 90 + 2 * k); const few = bands.map(v => Math.round(v / 16) * 16);
  return <><Mark x={14} y={22} anchor="start">fine texture</Mark><Picture x={14} y={30} cell={cell} rows={rowsOf(texture)} /><Picture x={118} y={30} cell={cell} rows={rowsOf(flat)} /><FigurePlot x={256} y={36} w={130} h={78} xDomain={[0, 31]} yDomain={[70, 190]} xTicks={[0, 31]} yTicks={[]}>{(px, py) => <><Curve points={rowAt(texture, 16).map((v, k) => [k, v])} px={px} py={py} tone={tone.original} width={1.8} /><Curve points={rowAt(flat, 16).map((v, k) => [k, v])} px={px} py={py} tone={tone.decoded} width={2.2} /></>}</FigurePlot>
    <Mark x={14} y={164} anchor="start">gentle slope</Mark><Picture x={14} y={172} cell={6.12} rows={Array(6).fill(bands)} /><Picture x={14} y={216} cell={6.12} rows={Array(6).fill(few)} /><FigurePlot x={256} y={172} w={130} h={78} xDomain={[0, 31]} yDomain={[85, 160]} xTicks={[0, 31]} yTicks={[]}>{(px, py) => <><Curve points={bands.map((v, k) => [k, v])} px={px} py={py} tone={tone.original} width={1.8} /><Curve points={few.flatMap((v, k) => [[Math.max(0, k - 0.5), v], [Math.min(31, k + 0.5), v]])} px={px} py={py} tone={tone.decoded} width={2.2} /></>}</FigurePlot>
    <path d="M60 296h24" stroke={tone.original} strokeWidth="2.4" /><Mark x={92} y={300.5} anchor="start">original row</Mark><path d="M210 296h24" stroke={tone.decoded} strokeWidth="2.4" /><Mark x={242} y={300.5} anchor="start">decoded row</Mark></>;
}

function SharedScale() {
  const small = compressImage(post, 4).errors.map(Math.abs); const large = compressImage(post, 36).errors.map(Math.abs); const cell = 3.4; const w = 32 * cell;
  const top = Math.max(...small); const topLarge = Math.max(...large);
  const tile = (x, y, values, max) => <Picture x={x} y={y} cell={cell} rows={rowsOf(values)} max={max} />;
  return <><Mark x={150} y={20}>fine steps</Mark><Mark x={282} y={20}>coarse steps</Mark><Mark x={12} y={78} anchor="start">each on its</Mark><Mark x={12} y={96} anchor="start">own scale</Mark>{tile(96, 30, small, top)}{tile(228, 30, large, topLarge)}<Mark x={12} y={202} anchor="start">one shared</Mark><Mark x={12} y={220} anchor="start">scale</Mark>{tile(96, 154, small, topLarge)}{tile(228, 154, large, topLarge)}<Cross x={360} y={84} size={8} /><Tick x={360} y={208} size={9} /><Mark x={96 + w / 2} y={284}>{`largest error ${top}`}</Mark><Mark x={228 + w / 2} y={284}>{`largest error ${topLarge}`}</Mark></>;
}

const slope = [[60, 66, 72, 78, 84, 90, 96, 102], [63, 69, 75, 81, 87, 93, 99, 105]];
function RowFilter() {
  const filtered = filterRows(slope, 'left')[0]; const plain = rowsOf(gradient); const after = filterRows(plain, 'left');
  return <><Mark x={12} y={22} anchor="start">one row</Mark><Pixels x={12} y={30} cell={46} rows={[slope[0]]} numbers />{Array.from({ length: 7 }, (_, k) => <path key={k} d={`M${35 + 46 * k} 80q23 16 40 3`} fill="none" stroke={tone.model} strokeWidth="1.8" />)}<Cells x={12} y={100} w={46} values={filtered.map((v, k) => k ? signed(v) : num(v))} color={(v, k) => k ? tone.model : tone.original} /><Mark x={196} y={148}>each pixel minus the one on its left</Mark>
    <Picture x={52} y={168} cell={3.6} rows={plain} /><Arrow x1={176} y1={226} x2={216} y2={226} color={c.muted} /><Picture x={226} y={168} cell={3.6} rows={after.map(row => row.map(v => v * 12))} /><Mark x={110} y={302}>{`${new Set(gradient).size} brightnesses`}</Mark><Mark x={284} y={302}>mostly one value</Mark></>;
}

const haar2 = (rows, transform) => { const wide = rows.map(row => transform(row)); const tall = wide[0].map((_, k) => transform(wide.map(row => row[k]))); return rows.map((_, r) => tall.map(col => col[r])); };
const pyramid = haar2(rowsOf(post).map(row => row.map(v => Math.min(255, 8 * (v - 34)))), haarForward);
function Progressive() {
  return <>{[4, 8, 16, 32].map((size, k) => { const rows = haar2(pyramid.map((row, r) => row.map((v, col) => r < size && col < size ? v : 0)), haarInverse); return <g key={size}><Picture x={8 + 98 * k} y={34} cell={2.8} rows={rows} /><Mark x={53 + 98 * k} y={24}>{k === 3 ? 'all of it' : `first ${size * size}`}</Mark></g>; })}<path d="M12 142H384" stroke={tone.model} strokeWidth="3" /><path d="M392 142l-10 -6v12z" fill={tone.model} /><Mark x={200} y={166}>more numbers arrive and the same picture gets sharper</Mark></>;
}

function EqualTest() {
  const near = compressImage(detail, 2); const wrong = near.errors.filter(Boolean).length;
  return <><Mark x={82} y={20}>stored slide</Mark><Picture x={18} y={30} cell={4} rows={rowsOf(detail)} /><Mark x={240} y={20}>decoded</Mark><Picture x={176} y={30} cell={4} rows={rowsOf(near.pixels)} /><Mark x={200} y={184}>They look the same. Subtract every pixel:</Mark><g>{near.errors.map((v, k) => v ? <rect key={k} x={18 + 9 * (k % 32)} y={196 + 3 * Math.floor(k / 32)} width="8" height="3" fill={tone.error} /> : null)}<rect x="18" y="196" width="288" height="96" fill="none" stroke={c.axis} strokeWidth="1.4" /></g><Mark x={350} y={234} color={tone.error}>{`${wrong} of`}</Mark><Mark x={350} y={252} color={tone.error}>1,024 differ</Mark><Mark x={350} y={80} color={tone.exact}>equal?</Mark><Cross x={350} y={104} size={9} /></>;
}

function MoveBlock() {
  const frame = (x, rows) => <Picture x={x} y={32} cell={9} rows={rows} />;
  return <><Mark x={98} y={22}>decoded frame before</Mark>{frame(8, frames[0])}<Mark x={302} y={22}>frame to send</Mark>{frame(212, frames[1])}<CellMark x={8} y={32} cell={9} row={4} col={2} rows={5} cols={8} tone={tone.model} /><CellMark x={212} y={32} cell={9} row={4} col={4} rows={5} cols={8} tone={tone.decoded} /><rect x={212 + 18} y={32 + 36} width="72" height="45" fill="none" stroke={tone.model} strokeWidth="1.8" strokeDasharray="4 3" /><Arrow x1={302} y1={156} x2={284} y2={156} color={tone.model} width={3} /><Mark x={310} y={161} anchor="start" color={tone.model}>vector: 2 left</Mark>
    <Mark x={98} y={161} color={tone.model}>copy from here</Mark><path d="M8 176H392" stroke={c.grid} strokeWidth="1.4" /><Mark x={16} y={204} anchor="start">sent for this block:</Mark><Cells x={148} y={186} w={116} values={['2 pixels left']} color={tone.model} /><Mark x={268} y={204} anchor="start">+ what is still wrong</Mark></>;
}

const search = motionEstimate(2, 0, false).scores;
function SearchScores() {
  return <FigurePlot x={52} y={34} w={326} h={150} xDomain={[-4.6, 4.6]} yDomain={[0, 280]} xTicks={[-4, -2, 0, 2, 4]} yTicks={[0, 100, 200]} xLabel="Shift tried (pixels)" yLabel="Sum of differences">{(px, py) => <>{search.map(({ shift, score }) => <rect key={shift} x={px(shift) - 12} y={py(Math.max(score, 4))} width="24" height={py(0) - py(Math.max(score, 4))} fill={score ? tone.model : tone.exact} fillOpacity=".5" stroke={score ? tone.model : tone.exact} strokeWidth="1.8" />)}<Mark x={px(2)} y={py(196)} color={tone.exact}>0: use it</Mark><Arrow x1={px(2)} y1={py(184)} x2={px(2)} y2={py(14)} color={tone.exact} /></>}</FigurePlot>;
}

function MismatchSpreads() {
  const row = (y, name, start, colour) => <><Mark x={14} y={y} anchor="start">{name}</Mark>{Array.from({ length: 7 }, (_, k) => { const off = k >= start ? k % 5 : 0; const own = k === 0 || k === 5; return <g key={k}>{!own && <Arrow x1={14 + 54 * k - 14} y1={y + 30} x2={14 + 54 * k} y2={y + 30} color={c.muted} head={5} />}<rect x={14 + 54 * k} y={y + 12} width="38" height="36" rx="4" fill={off ? tone.error : tone.exact} fillOpacity={off ? 0.14 + 0.13 * off : 0.16} stroke={own ? tone.exact : off ? tone.error : colour} strokeWidth={own ? 3.4 : 1.8} /><Label x={33 + 54 * k} y={y + 35} size={14} mono halo="none">{off ? `±${off}` : '0'}</Label></g>; })}</>;
  return <>{row(24, 'both ends predict from the decoded frame', 9, tone.exact)}{row(104, 'encoder predicts from the original instead', 1, tone.error)}<rect x="14" y="172" width="18" height="16" rx="3" fill="none" stroke={tone.exact} strokeWidth="3.4" /><Mark x={42} y={185} anchor="start">independent picture: the difference ends there</Mark></>;
}

export default {
  'why-pictures-compress': [212, BesideAndBetween], 'seek-cost': [238, SeekCost],
  'luma-and-chroma': [304, LumaChroma], 'jpeg-transform-pipeline': [538, BlockPipeline], 'zigzag-scan': [270, ZigzagScan],
  'recognising-artefacts': [266, BlockAndRing], 'lost-detail': [312, LostDetail], 'shared-scale': [296, SharedScale],
  'image-format-design': [314, RowFilter], progressive: [178, Progressive], 'equal-test': [302, EqualTest],
  'predictive-video': [220, MoveBlock], 'search-scores': [234, SearchScores], 'mismatch-spreads': [198, MismatchSpreads],
};
