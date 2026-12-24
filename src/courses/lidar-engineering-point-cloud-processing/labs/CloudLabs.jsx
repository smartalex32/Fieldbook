import React, { useState } from 'react';
import { applyTransform, lasClasses, multiply4, projectPoints, wrenGround, wrenScene, yawTransform } from './cloud-models.js';
import { c, Cloud, ControlGroup, Diamonds, Drawing, evenScale, FigurePlot, inUnit, Key, Lab, Legend, linePath, Mark, Metrics, PlotStage, samples, Select, show, Slider, StagePair, tone } from './LabParts.jsx';

const scene = wrenScene(3, 29);
const groups = [
  ['ground', [2], tone.ground], ['plants', [3, 4, 5], tone.plants], ['building', [6], tone.frame], ['water', [9], tone.water], ['noise', [7, 18], tone.fault],
];
const echoes = [['first of several', p => p.of > 1 && p.ret === 1, tone.plants], ['in between', p => p.ret > 1 && p.ret < p.of, tone.limit], ['last of several', p => p.of > 1 && p.ret === p.of, tone.ground], ['only one', p => p.of === 1, tone.echo]];
const levels = [-3, 1, 4, 8, 12, 16, 20, 60];
const looks = {
  class: groups.map(([name, codes, color]) => [name, p => codes.includes(p.cls), color]),
  echo: echoes,
  height: levels.slice(0, -1).map((low, k) => [`${low} m`, p => p.z >= low && p.z < levels[k + 1], `color-mix(in srgb, ${tone.echo} ${22 + 13 * k}%, var(--plot))`]),
};
const edges = (() => {
  const line = (at) => samples(at, 0, 40, 20).map(([, p]) => p);
  return [0, 10, 20, 30, 40].flatMap(v => [line(t => ({ x: t, y: v, z: wrenGround(t, v) })), line(t => ({ x: v, y: t, z: wrenGround(v, t) }))]);
})();

export function CloudLab({ initialSlice = 30, initialColour = 'class' }) {
  const [azimuth, setAzimuth] = useState(-60);
  const [tilt, setTilt] = useState(30);
  const [colour, setColour] = useState(initialColour);
  const [slice, setSlice] = useState(initialSlice);
  const [view, setView] = useState('all');
  const [chosen, setChosen] = useState(50);
  const look = looks[colour];
  const centre = [20, 20, 8];
  const flat = projectPoints(scene, azimuth, tilt, centre);
  const inside = scene.filter(p => Math.abs(p.y - slice) <= 1).sort((a, b) => a.x - b.x || a.z - b.z);
  const shown = view === 'ground' ? inside.filter(p => p.cls === 2 || p.cls === 9) : inside.filter(p => p.z < 26);
  const point = shown[Math.round((shown.length - 1) * chosen / 100)];
  const [low, high] = view === 'ground' ? [-1.6, 3.4] : [-6, 27];
  return <Lab caption="The first picture is the whole patch, 40 m wide. The outlined strip is cut out and seen from the side in the second. The thin line there is the true ground, which a real survey would not know. The ringed point is the one described below.">
    <StagePair>
      <PlotStage formula="The whole patch" status={`${scene.length} points`}><Drawing height={284} maxWidth={440} label={`Point cloud of a 40 metre patch seen from ${azimuth} degrees, ${tilt} degrees above the horizon.`}>{width => { const k = Math.min(width / 60, 4.4); const at = p => [width / 2 + k * p.u, 152 - k * p.v]; const lines = list => projectPoints(list.map((p, order) => ({ ...p, order })), azimuth, tilt, centre).sort((a, b) => a.order - b.order).map(at); const box = [slice - 1, slice + 1].map(y => samples(x => ({ x, y, z: wrenGround(x, y) }), 0, 40, 20).map(([, p]) => p)); return <>
        {edges.map((line, i) => <path key={i} d={'M' + lines(line).map(q => q.map(v => v.toFixed(1)).join(' ')).join('L')} fill="none" stroke={c.grid} strokeWidth="1.4" />)}
        {look.map(([name, test, color]) => { const points = flat.filter(p => p.z < 40 && test(p)).map(at); return name === 'water' ? <Diamonds key={name} points={points} color={color} /> : <Cloud key={name} points={points} color={color} size={3.6} square={name === 'building'} />; })}
        <path d={'M' + [...lines(box[0]), ...lines(box[1]).reverse()].map(q => q.map(v => v.toFixed(1)).join(' ')).join('L') + 'Z'} fill="none" stroke={c.ink} strokeWidth="2" /></>; }}</Drawing></PlotStage>
      <PlotStage formula={`Strip at ${slice} m north`} status={view === 'ground' ? 'ground points only, zoomed in' : `${inside.length} points`}><Drawing height={284} maxWidth={440} label={`Side view of the strip ${slice} metres north with ${shown.length} points.`}>{width => <FigurePlot x={44} y={34} w={width - 58} h={196} xDomain={[0, 40]} yDomain={[low, high]} xTicks={[0, 10, 20, 30, 40]} yTicks={view === 'ground' ? [-1, 0, 1, 2, 3] : [0, 10, 20]} xLabel="East (m)" yLabel="Height (m)">{(px, py) => <>
        <path d={linePath(samples(x => wrenGround(x, slice), 0, 40, 160), px, py)} fill="none" stroke={tone.ground} strokeWidth="1.4" />
        {look.map(([name, test, color]) => { const points = shown.filter(test).map(p => [px(p.x), py(p.z)]); return name === 'water' ? <Diamonds key={name} points={points} color={color} r={5} /> : <Cloud key={name} points={points} color={color} size={6.5} square={name === 'building'} />; })}
        <circle cx={px(point.x)} cy={py(point.z)} r="9" fill="none" stroke={c.ink} strokeWidth="2.4" /></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Legend items={look.map(([name, , color]) => [colour === 'height' ? `from ${name.replace('-', '−')}` : name, color, name === 'water' ? 'diamond' : undefined])} />
    <ControlGroup title="Colours and view"><Select name="Colour shows" value={colour} onChange={setColour} options={[['class', 'Class'], ['echo', 'Echo order'], ['height', 'Height']]} /><Slider name="Walk around it" min={-180} max={180} step={10} value={azimuth} onChange={setAzimuth} format={inUnit('°')} /><Slider name="Look down by" min={5} max={90} step={5} value={tilt} onChange={setTilt} format={inUnit('°')} /></ControlGroup>
    <ControlGroup title="Strip"><Slider name="Strip, distance north" min={3} max={37} value={slice} onChange={setSlice} format={inUnit('m')} /><Select name="Side view shows" value={view} onChange={setView} options={[['all', 'All points'], ['ground', 'Ground only, zoomed in']]} /><Slider name="Point to read, west to east" min={0} max={100} value={chosen} onChange={setChosen} format={inUnit('%')} /></ControlGroup>
    <Metrics items={[['East, north, height', `${show(point.x, 1)}, ${show(point.y, 1)}, ${show(point.z, 1)} m`], ['Echo', `${point.ret} of ${point.of}`], ['Class', `${point.cls}, ${lasClasses[point.cls].name.toLowerCase()}`]]} />
  </Lab>;
}

const outline = [[2, 0], [8, 0], [8, 2], [4, 2], [4, 5], [2, 5]];
export function FramesLab() {
  const [turn, setTurn] = useState(90);
  const [east, setEast] = useState(10);
  const [north, setNorth] = useState(20);
  const [order, setOrder] = useState('turn');
  const rotation = yawTransform(turn, 0, 0, 0);
  const shift = yawTransform(0, east, north, 3);
  const results = { turn: multiply4(shift, rotation), shift: multiply4(rotation, shift) };
  const matrix = results[order];
  const place = (table, [x, y]) => applyTransform(table, [x, y, 1]);
  const between = order === 'turn' ? rotation : shift;
  const answer = place(matrix, outline[0]);
  const gap = Math.hypot(...[0, 1].map(k => place(results.turn, outline[0])[k] - place(results.shift, outline[0])[k]));
  return <Lab caption="The outline is a wall seen in the scanner’s own frame. The dashed copy is the halfway result, after the first step. The table does both steps at once. Its first three columns turn the point and its last column shifts it.">
    <StagePair>
      <PlotStage formula="Map from above" status={order === 'turn' ? 'turn, then shift' : 'shift, then turn'}><Drawing height={300} maxWidth={440} label={`The marked corner moves from 2, 0 to ${show(answer[0], 1)}, ${show(answer[1], 1)}.`}>{width => { const [x, y] = evenScale({ x: 30, y: 12, w: width - 40, h: 258 }, [-34, 34], [-34, 34]); const shape = table => 'M' + outline.map(p => { const q = table ? place(table, p) : p; return `${x(q[0]).toFixed(1)} ${y(q[1]).toFixed(1)}`; }).join('L') + 'Z'; return <>
        {[-30, -20, -10, 0, 10, 20, 30].map(v => <g key={v}><path d={`M${x(-34)} ${y(v)}H${x(34)}M${x(v)} ${y(-34)}V${y(34)}`} stroke={v ? c.grid : c.axis} strokeWidth="1.2" />{v % 20 === 0 && <><Mark x={x(v)} y={y(-34) + 18} color={c.muted}>{show(v, 0)}</Mark><Mark x={x(-34) - 5} y={y(v) + 5} anchor="end" color={c.muted}>{show(v, 0)}</Mark></>}</g>)}
        <path d={shape()} fill={tone.frame} fillOpacity=".3" stroke={tone.frame} strokeWidth="2" /><path d={shape(between)} fill="none" stroke={tone.limit} strokeWidth="2" strokeDasharray="5 4" /><path d={shape(matrix)} fill={tone.echo} fillOpacity=".25" stroke={tone.echo} strokeWidth="2.4" />
        {[[null, c.ink], [matrix, tone.echo]].map(([table, color], k) => { const q = table ? place(table, outline[0]) : outline[0]; return <circle key={k} cx={x(q[0])} cy={y(q[1])} r="5" fill={color} stroke="var(--plot)" strokeWidth="1.5" />; })}</>; }}</Drawing><Key><Legend items={[['scanner frame', tone.frame], ['halfway', tone.limit], ['map frame', tone.echo]]} /></Key></PlotStage>
      <PlotStage formula="The table that does both" status={`corner lands at (${show(answer[0], 1)}, ${show(answer[1], 1)})`}><Drawing height={300} maxWidth={440} label={`Four by four table with the shift ${show(matrix[0][3], 1)}, ${show(matrix[1][3], 1)}, ${show(matrix[2][3], 1)} in its last column.`}>{width => { const w = Math.min(58, (width - 20) / 4); const left = (width - 4 * w) / 2; return <>
        <Mark x={left + 1.5 * w} y={28} color={tone.sent}>turn</Mark><Mark x={left + 3.5 * w} y={28} color={tone.limit}>shift</Mark>{matrix.map((row, i) => row.map((value, j) => <g key={`${i}${j}`}><rect x={left + j * w + 1.5} y={38 + 34 * i} width={w - 3} height="31" fill={i === 3 ? tone.frame : j === 3 ? tone.limit : tone.sent} fillOpacity=".18" stroke={i === 3 ? tone.frame : j === 3 ? tone.limit : tone.sent} strokeWidth="1.4" /><Mark x={left + (j + 0.5) * w} y={59 + 34 * i}>{show(value, j === 3 ? 1 : 2)}</Mark></g>))}
        <Mark x={width / 2} y={204}>corner (2, 0, 1) becomes</Mark><Mark x={width / 2} y={228} color={tone.echo}>{`(${answer.map(value => show(value, 1)).join(', ')}) m`}</Mark><Mark x={width / 2} y={264} color={c.muted}>{order === 'turn' ? 'shift stays as it was set' : 'shift gets turned as well'}</Mark></>; }}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Steps"><Select name="Order" value={order} onChange={setOrder} options={[['turn', 'Turn, then shift'], ['shift', 'Shift, then turn']]} /><Slider name="Turn, anticlockwise" min={-180} max={180} step={15} value={turn} onChange={setTurn} format={inUnit('°')} /></ControlGroup>
    <ControlGroup title="Shift"><Slider name="East" min={-15} max={15} value={east} onChange={setEast} format={inUnit('m')} /><Slider name="North" min={-20} max={20} value={north} onChange={setNorth} format={inUnit('m')} /></ControlGroup>
    <Metrics items={[['Corner on the map', `(${show(answer[0], 1)}, ${show(answer[1], 1)}) m`], ['Distance between the two orders', show(gap, 1, 'm')]]} />
  </Lab>;
}
