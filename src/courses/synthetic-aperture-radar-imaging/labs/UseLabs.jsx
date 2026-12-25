import React, { useMemo, useState } from 'react';
import { cropReturn, FLOOD_HEIGHT, FLOOD_WIDTH, floodScene, iceCell, textureMatch } from './models/scattering.js';
import {
  Arrow, c, CellMark, ChipToggle, ControlGroup, Curve, Dot, Drawing, EchoPicture, FigurePlot, Guide, inDisplay, Key, Lab, Land, Legend, Mark,
  Metrics, PlotStage, samples, show, showIn, Slider, StagePair, tone, Tree, View,
} from './LabParts.jsx';

const total = FLOOD_WIDTH * FLOOD_HEIGHT;
const rowsOf = (values, f) => Array.from({ length: FLOOD_HEIGHT }, (_, r) => values.slice(r * FLOOD_WIDTH, (r + 1) * FLOOD_WIDTH).map(f));
/** One path for all the cells that pass a test. */
const cellsOf = (values, test, x, y, s) => values.filter(test).map(v => `M${(x + v.x * s).toFixed(2)} ${(y + v.y * s).toFixed(2)}h${s.toFixed(2)}v${s.toFixed(2)}h-${s.toFixed(2)}z`).join('');
const frame = (x, y, s) => <rect x={x} y={y} width={FLOOD_WIDTH * s} height={FLOOD_HEIGHT * s} fill="none" stroke={c.axis} strokeWidth="1.4" />;
const grey = db => inDisplay(db, -30, 2);

function Optical({ values, x, y, s }) {
  const colours = new Map();
  // A slight overlap keeps thin seams from showing between cells.
  const side = (s + 0.3).toFixed(2);
  values.forEach(v => { const key = `rgb(${v.optical.join(' ')})`; colours.set(key, (colours.get(key) ?? '') + `M${(x + v.x * s).toFixed(2)} ${(y + v.y * s).toFixed(2)}h${side}v${side}h-${side}z`); });
  return <>{[...colours].map(([key, d]) => <path key={key} d={d} fill={key} shapeRendering="crispEdges" />)}{frame(x, y, s)}</>;
}

export function OpticalLab({ view = 'flood' }) {
  const [threshold, setThreshold] = useState(-17);
  const [wind, setWind] = useState(0);
  const [trees, setTrees] = useState(35);
  const [cloud, setCloud] = useState(45);
  const [night, setNight] = useState(false);
  const sensors = view === 'sensors';
  const scene = useMemo(() => floodScene({ threshold, wind: wind / 100, vegetation: trees / 100, cloud, night }), [threshold, wind, trees, cloud, night]);
  const { values, hits, misses, extras } = scene;
  const found = hits + misses ? 100 * hits / (hits + misses) : 0;
  const joint = 100 * scene.jointlyObserved / total;
  const size = w => Math.min((w - 16) / FLOOD_WIDTH, 4.4);
  const height = w => Math.round(2 * FLOOD_HEIGHT * size(w)) + 72;
  const pattern = sensors
    ? [['both', v => v.opticalValid && !v.shadow, tone.echo, 0.35], ['radar only', v => !v.opticalValid && !v.shadow, tone.second, 0.35], ['optical only', v => v.opticalValid && v.shadow, tone.limit, 0.6], ['neither', v => !v.opticalValid && v.shadow, tone.fault, 0.7]]
    : [['found', v => v.detected && v.flooded, tone.echo, 0.6], ['missed', v => v.flooded && !v.detected && !v.shadow, tone.fault, 0.55], ['false flood', v => v.detected && !v.flooded, tone.limit, 0.75]];
  const calledFlooded = [['radar rule calls it flooded', v => v.detected, c.ink, 0.6], ['only optical finds it', v => v.opticalDetected && !v.detected, tone.total, 0.6]];
  return <Lab caption="A made-up valley, not Sentinel-1 data. Open water lies at one side, then marsh and fields, then woodland, then a bank with buildings. The rule asks for a dark cell after the flood that is at least 5 dB darker than before, and skips permanent water and radar shadow. One field was harvested between the two dates. Its smooth, dry soil turned dark, so the rule can mistake it for flood.">
    <StagePair>
      <PlotStage formula={sensors ? 'After the flood: radar, then optical' : 'Radar before the flood, then after'} status={sensors ? (night ? 'night: optical sees nothing' : `cloud hides ${show(100 - 100 * scene.visible / total, 0, '%')}`) : `rule: below ${show(threshold, 0, 'dB')}`} statusLive><Drawing height={height} maxWidth={440} label={sensors ? 'Radar picture and optical picture of the same flooded valley.' : 'Radar pictures of the valley before and after the flood. Flooded ground is darker in the second.'}>{width => { const s = size(width); const x = (width - FLOOD_WIDTH * s) / 2; const [y1, y2] = [28, 60 + FLOOD_HEIGHT * s]; return <><Mark x={x} y={20} anchor="start">{sensors ? 'radar' : 'before'}</Mark><EchoPicture x={x} y={y1} cell={s} rows={rowsOf(values, v => v.shadow ? 0 : grey(sensors ? v.afterDb : v.beforeDb))} /><Mark x={x} y={y2 - 8} anchor="start">{sensors ? 'optical' : 'after'}</Mark>{sensors ? <Optical values={values} x={x} y={y2} s={s} /> : <EchoPicture x={x} y={y2} cell={s} rows={rowsOf(values, v => v.shadow ? 0 : grey(v.afterDb))} />}</>; }}</Drawing></PlotStage>
      <PlotStage formula={sensors ? 'Who can see each cell' : 'The rule compared with the true flood'} status={sensors ? `both see ${show(joint, 0, '%')}` : `${show(found, 0, '%')} of the flood found`} statusLive><Drawing height={w => sensors ? height(w) : Math.round(FLOOD_HEIGHT * size(w)) + 116} maxWidth={440} label={sensors ? `Both sensors see ${show(joint, 0)} percent of the cells. The map shows where cloud, darkness or radar shadow gets in the way.` : `${hits} flooded cells found, ${misses} missed and ${extras} dry cells wrongly called flooded.`}>{width => {
        const s = size(width); const x = (width - FLOOD_WIDTH * s) / 2; const map = (y, list, name) => <g><Mark x={x} y={y - 8} anchor="start">{name}</Mark>{list.map(([key, test, color, opacity]) => [key, cellsOf(values, test, x, y, s), color, opacity]).filter(([, d]) => d).map(([key, d, color, opacity]) => <path key={key} d={d} fill={color} fillOpacity={opacity} />)}{frame(x, y, s)}</g>;
        if (sensors) return <>{map(28, pattern, 'what can be seen')}{map(60 + FLOOD_HEIGHT * s, [...calledFlooded], 'cells called flooded')}</>;
        const bar = width - 16; const y = 62 + FLOOD_HEIGHT * s; const all = hits + misses + extras || 1; const parts = [[hits, tone.echo, 0.6], [misses, tone.fault, 0.55], [extras, tone.limit, 0.75]]; let at = 8;
        return <>{map(28, pattern, 'true flood and mistakes')}<Mark x={8} y={y - 8} anchor="start">{`${hits} found, ${misses} missed, ${extras} false`}</Mark>{parts.map(([count, color, opacity], k) => { const w = bar * count / all; const box = <rect key={k} x={at} y={y} width={w} height="22" fill={color} fillOpacity={opacity} stroke={color} strokeWidth="1.4" />; at += w; return box; })}</>;
      }}</Drawing><Key><Legend items={(sensors ? [...pattern.map(([name, , color]) => [name, color, 'band']), ...calledFlooded.map(([name, , color]) => [name, color, 'band'])] : pattern.map(([name, , color]) => [name, color, 'band']))} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Rule"><Slider name="Darkness limit" min={-26} max={-10} value={threshold} onChange={setThreshold} format={showIn('dB')} /></ControlGroup>
    <ControlGroup title="Scene"><Slider name="Wind on the water" min={0} max={100} step={5} value={wind} onChange={setWind} format={showIn('%')} /><Slider name="Bright flooded trees" min={0} max={100} step={5} value={trees} onChange={setTrees} format={showIn('%')} /></ControlGroup>
    {sensors && <ControlGroup title="Sky"><Slider name="Cloud cover" min={0} max={100} step={5} value={cloud} onChange={setCloud} format={showIn('%')} /><ChipToggle label="Night" checked={night} onChange={setNight} /></ControlGroup>}
    <Metrics items={[['Flooded cells found', `${hits} of ${hits + misses}`], ['Dry cells called flooded', String(extras)], ...(sensors ? [['Flood cells seen by optical', String(scene.optDetections)], ['Cells both sensors see', show(joint, 0, '%')]] : [['Cells missed', String(misses)]])]} />
  </Lab>;
}

const harvest = 160;

export function CropLab() {
  const [day, setDay] = useState(20);
  const [wetSoil, setWet] = useState(false);
  const now = cropReturn({ day, harvest, wetSoil });
  const stage = day >= harvest ? 'harvested' : now.cover === 0 ? 'bare soil' : now.cover < 0.95 ? 'growing' : 'full crop';
  const line = (key, from, to) => samples(d => cropReturn({ day: d, harvest, wetSoil })[key], from, to, 90);
  return <Lab caption="Made-up power values for one field. VV comes from the soil and VH grows with the plants. Wet soil doubles the return of bare soil. Real fields also respond to row direction, crop type and weather.">
    <StagePair>
      <PlotStage formula="The field" status={stage} statusLive><Drawing height={290} maxWidth={440} label={`Day ${day}: ${stage}. VV is ${show(now.vv, 3)} and VH is ${show(now.vh, 3)}.`}>{width => { const y = 226; const count = Math.floor((width - 40) / 34); return <><Land points={[[6, y], [width - 6, y]]} base={272} fill={wetSoil ? 0.4 : 0.14} />{wetSoil && Array.from({ length: 14 }, (_, k) => <circle key={k} cx={18 + k * (width - 36) / 13} cy={y + 14 + (k * 7) % 24} r="2.6" fill={tone.second} />)}{day >= harvest ? Array.from({ length: count }, (_, k) => <path key={k} d={`M${26 + k * 34} ${y}v-8`} stroke={tone.frame} strokeWidth="3" />) : now.cover > 0 && Array.from({ length: count }, (_, k) => <Tree key={k} x={26 + k * 34} y={y} h={8 + 62 * now.cover} />)}<View x1={14} y1={24} x2={width / 2 - 8} y2={y - 60 * now.cover - 4} at={0.4} /><Arrow x1={width / 2} y1={y - 60 * now.cover - 8} x2={width / 2 - now.vv * 420} y2={y - 60 * now.cover - 8 - now.vv * 700} color={tone.echo} width={4} head={10} />{now.vh * 700 > 4 && <Arrow x1={width / 2 + 22} y1={y - 60 * now.cover - 8} x2={width / 2 + 22 - now.vh * 420} y2={y - 60 * now.cover - 8 - now.vh * 700} color={tone.second} width={4} head={8} />}<Mark x={width - 10} y={22} anchor="end">{`day ${day}`}</Mark></>; }}</Drawing><Key><Legend items={[['pulse, V', tone.sent], ['VV echo', tone.echo], ['VH echo', tone.second]]} /></Key></PlotStage>
      <PlotStage formula="The season in two channels" status={`VH ÷ VV = ${show(now.ratio, 2)}`} statusLive><Drawing height={290} maxWidth={440} label={`VV and VH through 200 days, with harvest on day ${harvest}. The ratio on day ${day} is ${show(now.ratio, 2)}.`}>{width => <FigurePlot x={48} y={38} w={width - 66} h={200} xDomain={[0, 200]} yDomain={[0, 0.22]} xTicks={[0, 50, 100, 150, 200]} yTicks={[0, [0.1, '0.10'], [0.2, '0.20']]} xLabel="Day" yLabel="Linear power">{(px, py) => <><Guide d={`M${px(harvest)} ${py(0)}V${py(0.22)}`} color={tone.limit} width={2} />{[['vv', tone.echo, undefined], ['vh', tone.second, '7 4']].flatMap(([key, color, dash]) => [[0, harvest - 0.01], [harvest, 200]].map(([a, b]) => <Curve key={key + a} points={line(key, a, b)} px={px} py={py} tone={color} dash={dash} width={2.8} />))}<Guide d={`M${px(day)} ${py(0)}V${py(now.vv)}`} /><Dot x={px(day)} y={py(now.vv)} color={tone.echo} r={6} /><Dot x={px(day)} y={py(now.vh)} color={tone.second} r={6} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['VV', tone.echo], ['VH', tone.second, 'dashed'], ['harvest', tone.limit, 'dashed']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Season"><Slider name="Day" min={0} max={200} step={5} value={day} onChange={setDay} format={v => String(v)} /></ControlGroup>
    <ControlGroup title="Soil"><ChipToggle label="Wet soil" checked={wetSoil} onChange={setWet} /></ControlGroup>
    <Metrics items={[['VV power', show(now.vv, 3)], ['VH power', show(now.vh, 3)], ['VH ÷ VV', show(now.ratio, 2)], ['VH ÷ VV in decibels', show(10 * Math.log10(now.ratio), 1, 'dB')]]} />
  </Lab>;
}

export function TrackingLab() {
  const [moved, setMoved] = useState(3);
  const [trial, setTrial] = useState(0);
  const [changed, setChanged] = useState(0);
  const scores = Array.from({ length: 9 }, (_, k) => textureMatch({ moved, trial: k, changed: changed / 100 }));
  const best = scores.indexOf(Math.max(...scores));
  const clear = scores[best] > 0.5;
  const rival = Math.max(...scores.filter((_, k) => k !== best));
  const state = trial === best ? (clear ? 'best match' : 'highest score, but weak') : scores[trial] > 0.5 ? 'a good match' : 'no match here';
  const [rows, cols] = [9, 18];
  return <Lab caption="A made-up texture on 20 m cells that moves in one direction as a whole number of cells in 12 days. The score is the correlation of the two patches: 1 is a perfect match and values near 0 are chance.">
    <StagePair>
      <PlotStage formula="Look for the first patch in the later image" status={state} statusLive><Drawing height={w => Math.round((w - 16) / cols * rows * 2) + 78} maxWidth={440} label={`The trial patch is ${trial} cells along. Its match score is ${show(scores[trial], 2)}: ${state}.`}>{width => { const s = (width - 16) / cols; const y2 = 66 + rows * s; const picture = later => Array.from({ length: rows }, (_, row) => Array.from({ length: cols }, (_, col) => later ? iceCell({ row, col, moved, changed: changed / 100 }) : iceCell({ row, col }))); return <><Mark x={8} y={20} anchor="start">first image</Mark><EchoPicture x={8} y={28} cell={s} rows={picture(false)} /><CellMark x={8} y={28} cell={s} row={0} col={0} rows={rows} cols={rows} tone={tone.sent} width={3.6} /><Mark x={8} y={y2 - 10} anchor="start">12 days later</Mark><EchoPicture x={8} y={y2} cell={s} rows={picture(true)} /><CellMark x={8} y={y2} cell={s} row={0} col={trial} rows={rows} cols={rows} tone={tone.total} width={3.6} dash="7 4" /></>; }}</Drawing><Key><Legend items={[['patch to find', tone.sent], ['trial patch', tone.total, 'dashed']]} /></Key></PlotStage>
      <PlotStage formula="Match score for each trial" status={clear ? `best at ${best} ${best === 1 ? 'cell' : 'cells'}` : 'no clear winner'} statusLive><Drawing height={300} maxWidth={440} label={`Match scores for trials from 0 to 8 cells. The best is ${show(scores[best], 2)} at ${best} cells.`}>{width => { const [x, w] = [44, width - 56]; const y = v => 190 - v * 140; const gap = w / 9; return <><Mark x={6} y={24} anchor="start">Match score</Mark>{[0, 0.5, 1].map(v => <g key={v}><path d={`M${x} ${y(v)}h${w}`} stroke={v ? c.grid : c.axis} strokeWidth="1.4" /><Mark x={x - 8} y={y(v) + 5} anchor="end" mono>{v}</Mark></g>)}{scores.map((v, k) => <g key={k}><rect x={x + k * gap + 4} y={Math.min(y(0), y(v))} width={gap - 8} height={Math.max(0.6, Math.abs(v) * 140)} fill={k === trial ? tone.total : tone.echo} fillOpacity={k === trial ? 0.6 : 0.3} stroke={k === trial ? tone.total : tone.echo} strokeWidth="1.6" strokeDasharray={k === trial ? '5 3' : undefined} /><Mark x={x + (k + 0.5) * gap} y={258} mono>{k}</Mark></g>)}<Mark x={x + w / 2} y={284}>cells along</Mark></>; }}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Search"><Slider name="Trial offset" min={0} max={8} value={trial} onChange={setTrial} format={showIn('cells')} /></ControlGroup>
    <ControlGroup title="Ice"><Slider name="True movement" min={0} max={8} value={moved} onChange={setMoved} format={showIn('cells')} /><Slider name="Surface that changed" min={0} max={100} step={5} value={changed} onChange={setChanged} format={showIn('%')} /></ControlGroup>
    <Metrics items={[['Score at this trial', show(scores[trial], 2)], ['Best offset on the ground', clear ? show(best * 20, 0, 'm') : 'Not clear'], ['Speed from best offset', clear ? show(best * 20 / 12, 1, 'm a day') : 'Not clear'], ['Next best score', show(rival, 2)]]} />
  </Lab>;
}
