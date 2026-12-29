import React, { useState } from 'react';
import { circles, rayDefaults, rayTree, traceScene } from './rays.js';
import { curvePoint, heading, linePoint, measurePath } from './paths.js';
import { computePass } from './sampling.js';
import { chooseDetail, ridge, tileMetres } from './terrain.js';
import { Dot, Eye, Lamp, Line, Ray, Text, tone } from '../parts.jsx';
import { Bench, c, ChipToggle, ControlGroup, Curve, degrees, Drawing, FigurePlot, Legend, metres, path, Playback, PlotStage, samples, Segmented, Select, Slider, usePlayhead } from './bench.jsx';

const allBoxes = node => [node.box, ...(node.children?.flatMap(allBoxes) ?? [])];
const outline = allBoxes(rayTree);
const within = (value, low, high) => Math.max(low, Math.min(high, value));
function primaryHit({ points }) {
  const hit = points.find(part => part.kind === 'hit');
  return hit ? `Circle ${hit.id} at ${Math.hypot(hit.to[0] - hit.from[0], hit.to[1] - hit.from[1]).toFixed(2)} m` : 'No hit';
}
export function RayLab({ initialBounds = false }) {
  const [scene, setScene] = useState(rayDefaults);
  const [showBounds, setShowBounds] = useState(initialBounds);
  const [target, setTarget] = useState('camera');
  const tested = [];
  const plain = traceScene(scene);
  const quick = traceScene(scene, rayTree, tested);
  const saving = plain.primitives ? 100 * (1 - quick.primitives / plain.primitives) : 0;
  const move = (role, axis, value) => setScene(previous => ({ ...previous, [role]: previous[role].map((position, i) => i === axis ? value : position) }));
  const hits = quick.points.filter(({ kind }) => kind === 'hit');
  const shadows = quick.points.filter(({ kind }) => kind === 'shadow');
  const blocked = shadows.filter(({ id }) => id).length;
  const none = plain.points.length === 0;
  return <Bench caption="A flat slice with sixteen round mirrors, a camera and one point light. Circles that no ray had to be compared with stay pale. The boxes come from a hierarchy that is built with a cost based on perimeters. Test counts are not running times."
    items={[['Brute-force primary hit', primaryHit(plain)], ['Hierarchy primary hit', primaryHit(quick)], ['Brute-force circle tests', plain.primitives], ['Hierarchy circle tests', quick.primitives], ['Hierarchy box tests', quick.boxes], ['Fewer circle tests', saving.toFixed(0) + '%']]}
    result={none ? 'The camera and the aim point are at the same place. Move one of them to give the ray a direction.'
      : hits.length === 0 ? 'The first ray misses every circle, so no other ray starts.'
        : `The path meets ${hits.map(({ id }) => 'circle ' + id).join(', then ')}. ${shadows.length === 0 ? 'The light sits on the surface.' : blocked === 0 ? 'The light reaches every one of these points.' : blocked === shadows.length ? 'The light is blocked at every one of them.' : `The light is blocked at ${blocked} of ${shadows.length} points.`}`}>
    <PlotStage formula="Rays in a room of round mirrors" status={`${quick.primitives} of ${plain.primitives} circle tests`} tone="success">
      <Drawing height={width => (width - 8) * 14.8 / 25 + 8} label={`Ray paths through sixteen circles, with camera, aim and light. ${hits.length} surface hits.`}>
        {(width, height) => {
          const scale = (width - 8) / 25;
          const at = ([a, b]) => [4 + (a + 8.5) * scale, height / 2 - b * scale];
          const drag = event => {
            const box = event.currentTarget.ownerSVGElement.getBoundingClientRect();
            const point = [((event.clientX - box.left) * width / box.width - 4) / scale - 8.5, (height / 2 - (event.clientY - box.top) * height / box.height) / scale];
            setScene(previous => ({ ...previous, [target]: [within(Math.round(point[0] * 4) / 4, -8, 16), within(Math.round(point[1] * 4) / 4, -7, 7)] }));
          };
          return <>
            <defs><clipPath id="gfx-rays"><rect x="0" y="0" width={width} height={height} /></clipPath></defs>
            <g className="gfx-drag" clipPath="url(#gfx-rays)" onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); drag(event); }}
              onPointerMove={event => { if (event.currentTarget.hasPointerCapture(event.pointerId)) drag(event); }}>
              <rect x="0" y="0" width={width} height={height} fill={c.plot} />
              {showBounds && outline.map(({ min, max }, k) => <rect key={k} x={at(min)[0]} y={at(max)[1]} width={(max[0] - min[0]) * scale} height={(max[1] - min[1]) * scale} fill="none" stroke={tone.rest} strokeWidth="1.2" strokeDasharray="4 4" />)}
              {circles.map(({ center, radius, id }) => <circle key={id} cx={at(center)[0]} cy={at(center)[1]} r={radius * scale} fill={tested.includes(id) ? tone.shape : tone.rest} fillOpacity={tested.includes(id) ? 0.35 : 0.08} stroke={tested.includes(id) ? tone.shape : tone.rest} strokeWidth="1.8" />)}
              {quick.points.map(({ kind, id, from, to }, k) => { const [a, b] = [at(from), at(to)]; return Math.hypot(a[0] - b[0], a[1] - b[1]) < 1 ? null : kind === 'shadow' ? <Line key={k} from={a} to={b} tone={id ? tone.bad : tone.light} dash="5 4" /> : kind === 'miss' ? <Line key={k} from={a} to={b} tone={tone.view} width={2.4} /> : <Ray key={k} from={a} to={b} tone={tone.view} width={2.6} />; })}
              {hits.map(({ to }, k) => <Dot key={k} x={at(to)[0]} y={at(to)[1]} r={4} tone={tone.good} />)}
              <path d={`M${at(scene.aim)[0]} ${at(scene.aim)[1] - 7}v14m-7 -7h14`} stroke={c.ink} strokeWidth="2" />
              <Lamp x={at(scene.light)[0]} y={at(scene.light)[1]} r={5} />
              <g transform={`translate(${at(scene.camera).join(' ')})`}><Eye x={0} y={0} deg={Math.atan2(scene.aim[1] - scene.camera[1], scene.aim[0] - scene.camera[0]) * 180 / Math.PI} /></g>
            </g></>;
        }}
      </Drawing>
    </PlotStage>
    <Legend items={[['Path from the camera', tone.view], ['Light arrives', tone.light, 'dashed'], ['Light blocked', tone.bad, 'dashed'], ['Compared with a ray', tone.shape, 'band'], ['Aim point: cross', c.ink]]} />
    <ControlGroup title="Move by dragging in the drawing">
      <Segmented label="Dragging moves" value={target} onChange={setTarget} options={[['camera', 'Camera'], ['light', 'Light'], ['aim', 'Aim point']]} />
      <Slider name="Maximum surface hits" value={scene.bounces} min={1} max={4} onChange={bounces => setScene(previous => ({ ...previous, bounces }))} />
      <ChipToggle label="Show BVH boxes" checked={showBounds} onChange={setShowBounds} />
    </ControlGroup>
    <ControlGroup title="Exact positions">
      {[['camera', 'Camera'], ['light', 'Light'], ['aim', 'Aim']].flatMap(([role, title]) => [0, 1].map(axis => <Slider key={role + axis} name={`${title} ${'XY'[axis]} (m)`} value={scene[role][axis]} min={axis ? -7 : -8} max={axis ? 7 : 16} step={0.25} format={metres(2)} onChange={value => move(role, axis, value)} />))}
    </ControlGroup>
  </Bench>;
}

const seconds = 8;
export function PathLab() {
  const [route, setRoute] = useState('curve');
  const [drive, setDrive] = useState('steps');
  const [end, setEnd] = useState(10);
  const [turn, setTurn] = useState('plain');
  const [third, setThird] = useState(4);
  const clock = usePlayhead({ duration: seconds, rate: 1, step: 0.5, initial: 2 });
  const points = [[0, 0.4], [2, 3], [third, 3.4], [9, 0.6]];
  const make = route === 'curve' ? curvePoint : linePoint;
  const measured = measurePath(points, make);
  const place = time => { const share = within(time / seconds, 0, 1); return drive === 'steps' ? make(points, share) : measured.pointAt(share); };
  // Measured by distance the speed is the same everywhere. A difference across a corner of the straight route would read too low.
  const speed = time => { if (drive === 'distance') return measured.length / seconds; const [a, b] = [place(Math.max(0, time - 0.04)), place(Math.min(seconds, time + 0.04))]; return Math.hypot(b[0] - a[0], b[1] - a[1]) / (Math.min(seconds, time + 0.04) - Math.max(0, time - 0.04)); };
  const speeds = samples(speed, 0, seconds, 160);
  const fastest = Math.max(...speeds.map(([, value]) => value));
  const slowest = Math.min(...speeds.map(([, value]) => value));
  const now = heading(350, end, clock.time / seconds, turn === 'short');
  const degreesTurned = turn === 'short' ? Math.abs(((end - 350) % 360 + 540) % 360 - 180) : 350 - end;
  const top = Math.max(4, Math.ceil(fastest));
  return <Bench live={clock.playing ? 'off' : 'polite'} caption="The curve is a uniform Catmull–Rom spline through the four waypoints. The heading starts at 350° and turns evenly during the whole flight, independently of the position. Distances are in metres."
    items={[['Length of the route', metres(2)(measured.length)], ['Speed, lowest to highest', `${slowest.toFixed(1)} to ${fastest.toFixed(1)} m/s`], ['Camera turns by', degrees(degreesTurned)]]}
    result={`${drive === 'steps' ? 'Each section takes the same time, so the camera rushes through long sections and crawls through short ones.' : 'Equal times now cover equal distances, so the speed is steady.'} ${turn === 'plain' && degreesTurned > 180 ? 'The heading runs the long way round.' : 'The heading takes the shorter turn.'}`}>
    <PlotStage formula="Flight from above" status={`${clock.time.toFixed(1)} s`}>
      <Drawing height={width => Math.min(300, width * 0.55) + 20} label={`Camera after ${clock.time.toFixed(1)} seconds at ${place(clock.time).map(value => value.toFixed(1)).join(', ')} metres, heading ${now.toFixed(0)} degrees.`}>
        {(width, height) => {
          const scale = Math.min((width - 60) / 9.4, (height - 50) / 4);
          const at = ([a, b]) => [(width - 9 * scale) / 2 + a * scale, height - 22 - b * scale];
          const here = at(place(clock.time));
          return <><path d={path(samples(u => u, 0, 1, 200).map(([u]) => at(make(points, u))))} fill="none" stroke={tone.shape} strokeWidth="2.4" />
            {Array.from({ length: seconds * 2 + 1 }, (_, k) => at(place(k / 2))).map(([x, y], k) => <Dot key={k} x={x} y={y} r={3.4} tone={k / 2 <= clock.time ? tone.good : tone.rest} />)}
            {points.map((p, k) => <rect key={k} x={at(p)[0] - 6} y={at(p)[1] - 6} width="12" height="12" fill="none" stroke={tone.view} strokeWidth="2.2" />)}
            <Ray from={here} to={[here[0] + 34 * Math.sin(now * Math.PI / 180), here[1] - 34 * Math.cos(now * Math.PI / 180)]} tone={turn === 'plain' && degreesTurned > 180 ? tone.bad : tone.light} width={3} /><Dot x={here[0]} y={here[1]} r={7} tone={tone.view} /></>;
        }}
      </Drawing>
      <Playback clock={clock} stepLabel="Half a second" readout={`heading ${now.toFixed(0)}°`} />
    </PlotStage>
    <PlotStage formula="Speed during the flight" status={`${speed(clock.time).toFixed(1)} m/s`} tone={fastest > 1.5 * slowest ? 'danger' : 'success'}>
      <Drawing height={206} label={`Speed between ${slowest.toFixed(1)} and ${fastest.toFixed(1)} metres per second.`}>
        {width => <FigurePlot x={44} y={30} w={width - 60} h={122} xDomain={[0, seconds]} yDomain={[0, top]} xTicks={[0, 2, 4, 6, 8]} yTicks={[0, top / 2, top]} xLabel="Time (s)" yLabel="Speed (m/s)">{(px, py) => <><path d={`M${px(clock.time)} ${py(0)}V${py(top)}`} stroke={tone.view} strokeWidth="2" /><Curve points={speeds} px={px} py={py} tone={tone.good} width={3} /></>}</FigurePlot>}
      </Drawing>
    </PlotStage>
    <Legend items={[['Route', tone.shape], ['Every half second', tone.good, 'dot'], ['Camera and waypoints', tone.view, 'dot'], ['Heading', turn === 'plain' && degreesTurned > 180 ? tone.bad : tone.light]]} />
    <ControlGroup title="Position">
      <Segmented label="Route" value={route} onChange={setRoute} options={[['line', 'Straight parts'], ['curve', 'Smooth curve']]} />
      <Segmented label="Time follows" value={drive} onChange={setDrive} options={[['steps', 'Waypoints'], ['distance', 'Distance']]} />
      <Slider name="Third waypoint across" min={3.5} max={8} step={0.5} value={third} format={metres(1)} onChange={setThird} />
    </ControlGroup>
    <ControlGroup title="Heading, from 350°">
      <Slider name="Final heading" min={0} max={160} step={10} value={end} format={degrees} onChange={setEnd} />
      <Segmented label="Way round" value={turn} onChange={setTurn} options={[['plain', 'Plain numbers'], ['short', 'Shortest turn']]} />
    </ControlGroup>
  </Bench>;
}

const budgets = [0.5, 1, 2, 4, 8, 16, 32];
export function DetailLab() {
  const [camera, setCamera] = useState(50);
  const [budget, setBudget] = useState(2);
  const [height, setHeight] = useState(1080);
  const allowed = budgets[budget];
  const tiles = chooseDetail({ camera, budget: allowed, height });
  const count = tiles.reduce((sum, tile) => sum + 2 * tile.count ** 2, 0);
  const full = 8 * 2 * 32 ** 2;
  const over = tiles.filter(({ error }) => error > allowed).length;
  const worst = Math.max(...tiles.map(({ error }) => error));
  return <Bench caption="A strip of terrain from the side. Heights are exaggerated, and the height of the camera is not to scale. Each tile is 100 m long and has six versions with 1 to 32 parts along each side. The camera flies 60 m above the ground, with a 60° field of view. A tile with n parts along each side has 2n² triangles."
    items={[['Triangles drawn', count.toLocaleString('en-GB')], ['With full detail', full.toLocaleString('en-GB')], ['Largest error on the screen', `${worst.toFixed(1)} px`]]}
    result={over ? `${over === 1 ? 'One tile needs' : over + ' tiles need'} more detail than the finest version has. ${over === 1 ? 'Its error is' : 'Their errors are'} larger than allowed.` : `Every tile stays within ${allowed} px and the picture needs ${(100 * count / full).toFixed(count / full < 0.01 ? 1 : 0)}% of the triangles.`}>
    <PlotStage formula="Terrain from the side" status={`${count.toLocaleString('en-GB')} triangles`} tone={over ? 'danger' : 'success'}>
      <Drawing height={308} label={`Parts along each side for the eight tiles: ${tiles.map(tile => tile.count).join(', ')}.`}>
        {width => {
          const x = value => 14 + value * (width - 28) / 800;
          const y = value => 100 - value * 22;
          return <>
            {tiles.map(tile => { const dots = tile.count <= 16; return <g key={tile.tile}><path d={path(tile.points.map(([a, b]) => [x(a * tileMetres), y(b)]))} fill="none" stroke={tile.error > allowed ? tone.bad : tone.shape} strokeWidth="2.6" />
              {dots && tile.points.map(([a, b]) => <circle key={a} cx={x(a * tileMetres)} cy={y(b)} r="2.6" fill={tone.shape} />)}</g>; })}
            <path d={path(samples(ridge, 0, 8, 400).map(([a, b]) => [x(a * tileMetres), y(b)]))} fill="none" stroke={tone.good} strokeWidth="1.2" />
            {Array.from({ length: 9 }, (_, k) => <path key={k} d={`M${x(k * 100)} 146V282`} stroke={c.grid} strokeWidth="1.3" />)}
            <g transform={`translate(${Math.max(20, Math.min(width - 20, x(camera)))} 24)`}><Eye x={0} y={0} deg={camera > 400 ? 180 : 0} /></g>
            <Text x={14} y={166} anchor="start">parts along each side</Text>
            {tiles.map(({ tile, count: parts, error }) => { const size = Math.log2(parts) * 16 + 6; return <g key={tile}><rect x={x(tile * 100 + 14)} y={266 - size} width={x(72) - x(0)} height={size} fill={error > allowed ? tone.bad : tone.view} fillOpacity=".35" stroke={error > allowed ? tone.bad : tone.view} strokeWidth="1.4" /><Text x={x(tile * 100 + 50)} y={284}>{parts}</Text></g>; })}
            <Text x={14} y={304} anchor="start" tone={c.muted}>0 m</Text><Text x={width - 14} y={304} anchor="end" tone={c.muted}>800 m</Text></>;
        }}
      </Drawing>
    </PlotStage>
    <Legend items={[['Terrain as drawn', tone.shape], ['Real terrain', tone.good], ['Detail chosen (each step doubles)', tone.view, 'band'], ['Error too large', tone.bad]]} />
    <ControlGroup title="View">
      <Slider name="Camera along the terrain" min={0} max={800} step={25} value={camera} format={value => value + ' m'} onChange={setCamera} />
      <Slider name="Allowed error" min={0} max={budgets.length - 1} value={budget} format={index => budgets[index] + ' px'} onChange={setBudget} />
      <Segmented label="Height of the picture" value={height} onChange={setHeight} options={[[720, '720 px'], [1080, '1080 px'], [2160, '2160 px']]} />
    </ControlGroup>
  </Bench>;
}

const start = [0, 0, 0, 9, 9, 9, 9, 0, 0, 0, 0, 0, 9, 0, 0, 0];
const orders = { forward: [0, 1, 2, 3], backward: [3, 2, 1, 0], mixed: [2, 0, 3, 1] };
export function ComputeLab() {
  const [separate, setSeparate] = useState(false);
  const [order, setOrder] = useState('forward');
  const clock = usePlayhead({ duration: 4, rate: 0.8, step: 1 });
  const done = Math.floor(clock.time + 1e-6);
  const right = computePass(start, { order: orders.forward, separate: true });
  const values = computePass(start, { order: orders[order], separate, done });
  const finished = orders[order].slice(0, done);
  const wrong = values.map((value, cell) => finished.includes(Math.floor(cell / 4)) && Math.abs(value - right[cell]) > 1e-9);
  const count = wrong.filter(Boolean).length;
  const current = done > 0 ? orders[order][done - 1] : null;
  return <Bench live={clock.playing ? 'off' : 'polite'} caption="Every run replaces its cell by the average of the cell and its two neighbours. At the ends the missing neighbour counts as the cell itself. Four runs form one group. Inside a group all runs read before any of them writes, as with a barrier. A real GPU gives no promise about the order of the groups."
    items={[['Groups finished', `${done} of 4`], ['Cells with a wrong result', count], ['Memory for the values', separate ? 'two buffers' : 'one buffer']]}
    result={done === 0 ? 'No group has run yet. Step forward to run the first group.' : separate ? 'Every group reads the old values, so the order of the groups makes no difference.' : count === 0 ? 'So far no group has read a value that another group changed.' : `${count === 1 ? 'One cell is' : count + ' cells are'} wrong. ${count === 1 ? 'It lies' : 'They lie'} at the edge of a group and used a neighbour that was already new.`}>
    <PlotStage formula="Four groups of four runs" status={count ? `${count} wrong` : 'correct so far'} tone={count ? 'danger' : 'success'}>
      <Drawing height={292} label={`Values after ${done} groups: ${values.map(value => value.toFixed(1)).join(', ')}.`}>
        {width => {
          const cell = (width - 24) / 16;
          const bars = (base, list, colours) => list.map((value, k) => <rect key={k} x={12 + k * cell + 2} y={base - value * 8} width={cell - 4} height={value * 8} fill={colours(k)} fillOpacity=".65" />);
          return <><Text x={12} y={18} anchor="start">{separate ? 'values that are read' : 'values before the pass'}</Text><path d={`M12 106H${width - 12}`} stroke={c.axis} strokeWidth="1.6" />{bars(106, start, () => tone.rest)}
            <Text x={12} y={134} anchor="start">{separate ? 'second buffer' : 'the same buffer now'}</Text>
            {[0, 1, 2, 3].map(group => <rect key={group} x={12 + group * 4 * cell + 1} y="142" width={4 * cell - 2} height="106" fill={group === current ? tone.view : 'none'} fillOpacity=".12" stroke={group === current ? tone.view : c.grid} strokeWidth={group === current ? 2.4 : 1.2} />)}
            <path d={`M12 232H${width - 12}`} stroke={c.axis} strokeWidth="1.6" />{bars(232, values.map((value, k) => finished.includes(Math.floor(k / 4)) || !separate ? value : 0), k => wrong[k] ? tone.bad : finished.includes(Math.floor(k / 4)) ? tone.good : tone.rest)}
            {right.map((value, k) => finished.includes(Math.floor(k / 4)) && <path key={k} d={`M${12 + k * cell + 1} ${232 - value * 8}h${cell - 2}`} stroke={c.ink} strokeWidth="2" />)}
            {[0, 1, 2, 3].map(group => <Text key={group} x={12 + (group * 4 + 2) * cell} y={270} tone={finished.includes(group) ? c.ink : c.muted}>{finished.includes(group) ? `ran ${['first', 'second', 'third', 'last'][finished.indexOf(group)]}` : 'waits'}</Text>)}</>;
        }}
      </Drawing>
      <Playback clock={clock} stepLabel="Run a group" readout={`${done} of 4 groups`} />
    </PlotStage>
    <Legend items={[['Not changed yet', tone.rest, 'band'], ['Correct result', tone.good, 'band'], ['Wrong result', tone.bad, 'band'], ['Value it should have', c.ink]]} />
    <ControlGroup title="The compute pass">
      <Segmented label="Results go to" value={separate} onChange={setSeparate} options={[[false, 'The same buffer'], [true, 'A second buffer']]} />
      <Select name="Order of the groups" value={order} onChange={setOrder} options={[['forward', 'First to last'], ['backward', 'Last to first'], ['mixed', 'Mixed']]} />
    </ControlGroup>
  </Bench>;
}

