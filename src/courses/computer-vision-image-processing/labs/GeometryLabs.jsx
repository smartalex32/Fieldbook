import React, { useState } from 'react';
import { cameraRanges, flowFixture, matchFixture, projectPoint, ratioAccepts, solveFlow, stereoDepth, translationConsensus } from './geometry-models.js';
import { basinTruth } from '../figures/parts.jsx';
import { centredWarp, crossingRange, warpImage, warpPoint } from './scene-models.js';
import {
  Arrow, basin, c, CameraTop, ChipToggle, ControlGroup, Curve, degrees, Drawing, FigurePlot, fitCells, Lab, Legend, Mark, Metrics, MissingCells, num, percent, Picture, pixels, PlotStage, reading, samples, Segmented, Slider, StagePair, tone,
} from './LabParts.jsx';

const metres = value => `${num(value)} m`;
const side = 0.4;
const down = 0.2;

export function CameraLab({ initialDepth = 2, initialDistortion = 0 }) {
  const [depth, setDepth] = useState(initialDepth);
  const [focal, setFocal] = useState(400);
  const [distortion, setDistortion] = useState(initialDistortion);
  const ideal = projectPoint([side, down, depth], { fx: focal });
  const seen = projectPoint([side, down, depth], { fx: focal, k1: distortion });
  const inFrame = seen && seen.u <= 640 && seen.v <= 480;
  const bent = (x, y) => projectPoint([x / focal, y / focal, 1], { fx: focal, k1: distortion });
  const grid = [-320, -160, 0, 160, 320].map(x => samples(t => t, -240, 240, 24).map(([y]) => bent(x, y))).concat([-240, -120, 0, 120, 240].map(y => samples(t => t, -320, 320, 24).map(([x]) => bent(x, y))));
  return <Lab caption="The first drawing looks down on the camera. The post stands 0.4 m to the right of the axis and 0.2 m below it, whatever its depth. The second drawing is the picture. Its grid shows what the lens does to straight lines.">
    <StagePair>
      <PlotStage formula="seen from above" status={ideal ? undefined : 'not in front of the camera'} tone="danger"><Drawing height={290} maxWidth={440} label={ideal ? `A post ${depth} metres ahead and 0.4 metres to the side.` : 'The post is at the camera and has no picture.'}>{width => { const [x, y] = [width / 2 - 40, 262]; const px = v => x + v * 140; const py = z => y - z * 36; return <>{[0, 2, 4, 6].map(z => <g key={z}><path d={`M30 ${py(z)}H${width - 10}`} stroke={c.grid} strokeWidth="1.2" /><Mark x={24} y={py(z) + 5} anchor="end" color={c.muted}>{z}</Mark></g>)}<Mark x={8} y={18} anchor="start" color={c.muted}>depth (m)</Mark><path d={`M${x} ${y}V${py(6) - 8}`} stroke={c.axis} strokeWidth="1.6" strokeDasharray="5 5" />{ideal && <><path d={`M${x} ${y}L${px(side)} ${py(depth)}`} stroke={tone.weights} strokeWidth="2.6" /><path d={`M${x} ${py(depth)}H${px(side)}`} stroke={tone.signal} strokeWidth="1.8" strokeDasharray="4 3" /></>}<CameraTop x={x} y={y} /><circle cx={px(side)} cy={py(depth)} r="7" fill={ideal ? tone.signal : tone.unwanted} /><Mark x={px(side) + 13} y={py(depth) + 5} anchor="start">post</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="the picture, 640 × 480" status={seen && !inFrame ? 'outside the picture' : undefined} tone="danger"><Drawing height={width => Math.min(400, width - 20) * 0.75 + 40} maxWidth={440} label={seen ? `The post lands at ${num(seen.u, 1)}, ${num(seen.v, 1)} pixels.` : 'No pixel, because the depth is not positive.'}>{width => { const s = Math.min(400, width - 20) / 640; const [x, y] = [(width - 640 * s) / 2, 12]; const at = p => [x + s * p.u, y + s * p.v]; return <><rect x={x} y={y} width={640 * s} height={480 * s} fill={c.plot} stroke={tone.signal} strokeWidth="2.2" /><clipPath id="cv-frame"><rect x={x} y={y} width={640 * s} height={480 * s} /></clipPath><g clipPath="url(#cv-frame)">{grid.map((line, k) => <path key={k} d={'M' + line.map(p => at(p).map(v => v.toFixed(1)).join(' ')).join('L')} fill="none" stroke={c.muted} strokeOpacity=".7" strokeWidth="1.3" />)}</g><path d={`M${x + 320 * s - 7} ${y + 240 * s}h14M${x + 320 * s} ${y + 240 * s - 7}v14`} stroke={c.ink} strokeWidth="2.4" />{ideal && ideal.u <= 640 && <circle cx={at(ideal)[0]} cy={at(ideal)[1]} r="9" fill="none" stroke={tone.reference} strokeWidth="2.4" strokeDasharray="4 3" />}{inFrame && <circle cx={at(seen)[0]} cy={at(seen)[1]} r="5.5" fill={tone.result} />}{seen && !inFrame && <Arrow x1={x + 640 * s - 34} y1={y + 480 * s - 24} x2={x + 640 * s - 6} y2={y + 480 * s - 8} color={tone.unwanted} width={3} />}</>; }}</Drawing></PlotStage>
    </StagePair>
    <Legend items={[['Ideal pixel', tone.reference, 'dashed'], ['Pixel with distortion', tone.result, 'marker'], ['Principal point', c.ink], ['Viewing ray', tone.weights]]} />
    <ControlGroup title="Post and camera"><Slider name="Camera depth" value={depth} min={0} max={6} step={0.5} format={metres} onChange={setDepth} /><Slider name="Focal scale" value={focal} min={cameraRanges.focal[0]} max={cameraRanges.focal[1]} step={25} format={pixels} onChange={setFocal} /><Slider name="Radial coefficient k₁" value={distortion} min={cameraRanges.k1[0]} max={cameraRanges.k1[1]} step={0.05} format={value => num(value)} onChange={setDistortion} /></ControlGroup>
    <Metrics items={[['Ideal horizontal offset', reading(ideal && ideal.u - 320, value => pixels(num(value)), 'no pixel')], ['Offset with distortion', reading(seen && seen.u - 320, value => pixels(num(value)), 'no pixel')], ['Shift caused by the lens', reading(seen && seen.u - ideal.u, value => pixels(num(value)), 'no pixel')], ['Pixel (u, v)', seen ? `${num(seen.u, 1)}, ${num(seen.v, 1)}` : 'no pixel']]} />
  </Lab>;
}

const [cols, rows] = [basin[0].length, basin.length];
export function WarpLab() {
  const [shift, setShift] = useState(3);
  const [turn, setTurn] = useState(8);
  const [tilt, setTilt] = useState(0);
  const [nearest, setNearest] = useState(false);
  const [show, setShow] = useState('picture');
  const h = centredWarp({ cols, rows, shift: [shift, 0], degrees: turn, tilt });
  const source = show === 'picture' ? basin : basinTruth.map(row => row.map(value => 255 * value));
  const { output, valid } = warpImage(source, h, nearest);
  const covered = valid.flat().filter(Boolean).length / (cols * rows);
  const between = output.flat().filter((value, k) => valid.flat()[k] && value > 1 && value < 254).length;
  const corners = [[-0.5, -0.5], [cols - 0.5, -0.5], [cols - 0.5, rows - 0.5], [-0.5, rows - 0.5]].map(point => warpPoint(h, point));
  const kind = tilt ? 'homography' : turn ? 'turn and shift' : shift ? 'translation' : 'no change';
  return <Lab caption="Every output pixel looks back through the transform to a place in the source picture. Hatched pixels looked outside it, so they hold no data. The outline shows where the border of the source has gone.">
    <StagePair>
      <PlotStage formula="source"><Drawing height={width => rows * fitCells(width, cols + 4, 14).cell + 50} maxWidth={440} label={`The source ${show}.`}>{width => { const { cell, left } = fitCells(width, cols + 4, 14); return <Picture x={left + 2 * cell} y={24} cell={cell} rows={source} />; }}</Drawing></PlotStage>
      <PlotStage formula={`output: ${kind}`} status={covered < 1 ? `${percent(covered)} valid` : undefined} tone={covered < 0.8 ? 'danger' : 'primary'}><Drawing height={width => rows * fitCells(width, cols + 4, 14).cell + 50} maxWidth={440} label={`Output after a shift of ${shift} pixels, a turn of ${turn} degrees and a tilt of ${tilt}. ${percent(covered)} is valid.`}>{width => { const { cell, left } = fitCells(width, cols + 4, 14); const x = left + 2 * cell; return <><rect x={x} y={24} width={cols * cell} height={rows * cell} fill={c.plot} /><Picture x={x} y={24} cell={cell} rows={output} /><g>{valid.map((row, r) => row.map((ok, k) => ok ? null : <rect key={r + '-' + k} x={x + k * cell} y={24 + r * cell} width={cell + 0.3} height={cell + 0.3} fill={c.plot} />))}</g><MissingCells x={x} y={24} cell={cell} valid={valid} color={tone.unwanted} /><clipPath id="cv-warp"><rect x="0" y="0" width={width} height={rows * cell + 50} /></clipPath><g clipPath="url(#cv-warp)"><path d={'M' + corners.map(([u, v]) => `${x + (u + 0.5) * cell} ${24 + (v + 0.5) * cell}`).join('L') + 'Z'} fill="none" stroke={tone.result} strokeWidth="2.4" /></g></>; }}</Drawing></PlotStage>
    </StagePair>
    <Legend items={[['Border of the source', tone.result], ['No data', tone.unwanted, 'dashed']]} />
    <ControlGroup title="Transform">
      <Slider name="Shift across" value={shift} min={-8} max={8} format={pixels} onChange={setShift} /><Slider name="Turn" value={turn} min={-30} max={30} step={2} format={degrees} onChange={setTurn} /><Slider name="Tilt" value={tilt} min={0} max={0.03} step={0.005} format={value => num(value, 3)} onChange={setTilt} />
      <Segmented label="Source" value={show} options={[['picture', 'picture'], ['mask', 'mask']]} onChange={setShow} /><Segmented label="Between source pixels" value={nearest} options={[[false, 'blend four'], [true, 'take the nearest']]} onChange={setNearest} />
    </ControlGroup>
    <Metrics items={[['Valid output pixels', percent(covered)], ...(show === 'mask' ? [['Pixels that are neither 0 nor 1', String(between)]] : []), ['Centre of the source lands at', `${num((cols - 1) / 2 + shift, 1)}, ${num((rows - 1) / 2, 1)}`]]} />
  </Lab>;
}

const shiftOf = ({ from, to }) => [to[0] - from[0], to[1] - from[1]];
export function MatchingLab({ initialRatio = 0.75, initialTolerance = 0.5 }) {
  const [ratio, setRatio] = useState(initialRatio);
  const [tolerance, setTolerance] = useState(initialTolerance);
  const { candidates, inliers, translation } = translationConsensus(matchFixture, ratio, tolerance);
  const colour = match => inliers.includes(match) ? tone.reference : candidates.includes(match) ? tone.unwanted : c.muted;
  return <Lab caption="Each line joins a point to its nearest match. The ratio cutoff decides which lines take part. Every line that takes part suggests one shift, drawn as a dot in the second plot. The dashed ring has the chosen tolerance as its radius and sits where it holds the most dots.">
    <StagePair>
      <PlotStage formula="matches between two pictures"><Drawing height={290} maxWidth={440} label={`${candidates.length} of 8 matches pass the ratio test and ${inliers.length} agree on one shift.`}>{width => { const w = (width - 28) / 2; const s = (w - 20) / 7; const at = (x, [u, v]) => [x + 10 + s * u, 40 + 40 * v]; return <>{[8, width - w - 8].map((x, k) => <g key={x}><rect x={x} y="26" width={w} height="228" fill={c.plot} stroke={c.axis} strokeWidth="1.8" /><Mark x={x + w / 2} y={18}>{k ? 'second' : 'first'}</Mark></g>)}{matchFixture.map((match, k) => { const [a, b] = [at(8, match.from), at(width - w - 8, match.to)]; const used = ratioAccepts(match.distances, ratio); return <g key={k}><path d={`M${a.join(' ')}L${b.join(' ')}`} stroke={colour(match)} strokeWidth={used ? 2.4 : 1.4} strokeDasharray={inliers.includes(match) ? undefined : used ? '6 4' : '2 4'} /><circle cx={a[0]} cy={a[1]} r="4.6" fill={colour(match)} /><circle cx={b[0]} cy={b[1]} r="4.6" fill={colour(match)} /></g>; })}</>; }}</Drawing></PlotStage>
      <PlotStage formula="shift suggested by each match" status={translation ? `${inliers.length} agree` : 'nothing to compare'} tone={translation ? 'success' : 'danger'}><Drawing height={290} maxWidth={440} label={translation ? `Largest group at shift ${num(translation[0])}, ${num(translation[1])}.` : 'No matches pass.'}>{width => <FigurePlot x={44} y={34} w={width - 60} h={204} xDomain={[-2, 6]} yDomain={[2, -4]} xTicks={[-2, 0, 2, 4, 6]} yTicks={[-4, -2, 0, 2]} yLabel="Shift down (px)" xLabel="Shift across (px)">{(px, py) => <><clipPath id="cv-shift"><rect x={px(-2)} y={py(-4)} width={px(6) - px(-2)} height={py(2) - py(-4)} /></clipPath>{translation && <ellipse clipPath="url(#cv-shift)" cx={px(translation[0])} cy={py(translation[1])} rx={px(tolerance) - px(0)} ry={py(tolerance) - py(0)} fill={tone.reference} fillOpacity=".14" stroke={tone.reference} strokeWidth="2.2" strokeDasharray="6 4" />}{candidates.map((match, k) => { const [x, y] = shiftOf(match); return <circle key={k} cx={px(x)} cy={py(y)} r="5.6" fill={colour(match)} />; })}</>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Legend items={[['Agrees with the group', tone.reference], ['Passes the ratio, disagrees', tone.unwanted, 'dashed'], ['Fails the ratio', c.muted, 'dotted']]} />
    <ControlGroup title="Two tests"><Slider name="Descriptor ratio cutoff" value={ratio} min={0.1} max={1} step={0.05} format={value => value.toFixed(2)} onChange={setRatio} /><Slider name="Geometric residual tolerance" value={tolerance} min={0} max={7} step={0.1} format={value => pixels(num(value, 1))} onChange={setTolerance} /></ControlGroup>
    <Metrics items={[['Pass the ratio test', `${candidates.length} of 8`], ['Agree on one shift', String(inliers.length)], ['Winning shift', translation ? `(${num(translation[0])}, ${num(translation[1])}) px` : 'none']]} />
  </Lab>;
}

/** Arrow and label at the top of a depth plot, for a band that goes on beyond it. */
function BeyondTop({ x, right, far }) {
  return <><Mark x={right} y={16} anchor="end" color={tone.result}>{far === null ? 'continues without limit' : `continues to ${metres(far)}`}</Mark><Arrow x1={x} y1={50} x2={x} y2={23} color={tone.result} width={3} /></>;
}

export function StereoLab() {
  const [disparity, setDisparity] = useState(10);
  const [baseline, setBaseline] = useState(0.1);
  const result = stereoDepth(400, baseline, disparity);
  const top = 24;
  const shown = result && result.depth <= top;
  const farText = result?.far === null ? 'no limit' : result && metres(result.far);
  return <Lab caption="The first drawing looks down on both cameras. Its width is stretched so that the two rays can be told apart. The shaded band holds every depth that fits when the disparity is wrong by up to one pixel. The curve shows the depth that belongs to each disparity.">
    <StagePair>
      <PlotStage formula="two cameras from above" status={result ? shown ? undefined : `beyond ${top} m` : 'no depth in front'} tone="danger"><Drawing height={300} maxWidth={440} label={result ? `Depth ${num(result.depth)} metres, between ${num(result.near)} metres and ${farText}.` : 'No positive disparity, so no depth.'}>{width => { const py = z => 262 - Math.min(z, top) * 9.4; const mid = width / 2; const half = 170 * baseline + 14; const z = result ? result.depth : top; const end = Math.min(z, top); const meet = x => x + (mid - x) * end / z; return <>{[0, 8, 16, 24].map(v => <g key={v}><path d={`M34 ${py(v)}H${width - 8}`} stroke={c.grid} strokeWidth="1.2" /><Mark x={28} y={py(v) + 5} anchor="end" color={c.muted}>{v}</Mark></g>)}<Mark x={8} y={18} anchor="start" color={c.muted}>depth (m)</Mark>{result && result.near < top && <rect x="34" y={py(result.far ?? top)} width={width - 42} height={Math.max(2, py(result.near) - py(result.far ?? top))} fill={tone.result} fillOpacity=".24" />}{result && (result.far ?? Infinity) > top && <BeyondTop x={width - 24} right={width - 8} far={result.far} />}{result && [mid - half, mid + half].map(x => <path key={x} d={`M${x} 262L${meet(x)} ${py(end)}`} stroke={tone.weights} strokeWidth="2.2" />)}{!result && [mid - half, mid + half].map((x, k) => <path key={x} d={`M${x} 262L${x + (disparity < 0 ? (k ? 24 : -24) : 0)} ${py(top)}`} stroke={tone.unwanted} strokeWidth="2.2" strokeDasharray="6 4" />)}{shown && <circle cx={mid} cy={py(z)} r="7" fill={tone.signal} />}<CameraTop x={mid - half} y={262} /><CameraTop x={mid + half} y={262} /><Mark x={mid} y={288}>{`${num(baseline)} m apart`}</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="depth for each disparity"><Drawing height={300} maxWidth={440} label={`Depth is ${num(400 * baseline)} divided by the disparity.`}>{width => <FigurePlot x={40} y={34} w={width - 56} h={214} xDomain={[0, 30]} yDomain={[0, 60]} xTicks={[0, 10, 20, 30]} yTicks={[0, 20, 40, 60]} yLabel="Depth (m)" xLabel="Disparity (px)">{(px, py) => <>{result && <rect x={px(Math.max(0, disparity - 1))} width={px(Math.min(30, disparity + 1)) - px(Math.max(0, disparity - 1))} y={py(60)} height={py(0) - py(60)} fill={tone.limit} fillOpacity=".18" />}<Curve points={samples(d => 400 * baseline / d, 400 * baseline / 60, 30, 160)} px={px} py={py} tone={tone.signal} width={2.8} />{result && result.depth <= 60 && <circle cx={px(disparity)} cy={py(result.depth)} r="6" fill={tone.result} />}</>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Legend items={[['Viewing rays', tone.weights], ['Depths that fit', tone.result, 'band'], ['One pixel either way', tone.limit, 'band']]} />
    <ControlGroup title="Match and cameras"><Slider name="Signed left-minus-right disparity" value={disparity} min={-2} max={30} format={pixels} onChange={setDisparity} /><Slider name="Camera baseline" value={baseline} min={0.05} max={0.3} step={0.01} format={metres} onChange={setBaseline} /></ControlGroup>
    <Metrics items={[['Depth', result ? metres(result.depth) : 'no finite depth'], ['Nearest that fits', result ? metres(result.near) : 'none'], ['Farthest that fits', result ? farText : 'none']]} />
  </Lab>;
}

export function FlowLab() {
  const [du, setDu] = useState(2);
  const [dv, setDv] = useState(-1);
  const [texture, setTexture] = useState(true);
  const constraints = flowFixture(du, dv, texture);
  const estimate = solveFlow(constraints);
  const lines = texture ? constraints : constraints.slice(0, 1);
  return <Lab caption="The round window shows a small part of the scene. The dashed shape is the first frame and the solid one is the next. Each line in the plot holds every motion that one brightness gradient allows. The motion is known only where lines of different directions cross.">
    <StagePair>
      <PlotStage formula="through a small window"><Drawing height={290} maxWidth={440} label={`${texture ? 'A corner' : 'A straight edge'} moves ${num(du)} across and ${num(dv)} down.`}>{width => { const [cx, cy, r, s] = [width / 2, 138, 112, 17]; const shape = (dx, dy) => texture ? `M${cx - 20 + dx * s} ${cy + 260}V${cy + 14 + dy * s}H${cx + 320}V${cy + 320}Z` : `M${cx - 20 + dx * s} ${cy + 260}V${cy - 260}H${cx + 320}V${cy + 320}Z`; return <><clipPath id="cv-hole"><circle cx={cx} cy={cy} r={r} /></clipPath><circle cx={cx} cy={cy} r={r} fill={c.plot} /><g clipPath="url(#cv-hole)"><path d={shape(du, dv)} fill={tone.signal} fillOpacity=".35" stroke={tone.signal} strokeWidth="2.6" /><path d={shape(0, 0)} fill="none" stroke={c.muted} strokeWidth="2.4" strokeDasharray="7 5" /></g><circle cx={cx} cy={cy} r={r} fill="none" stroke={c.ink} strokeWidth="3" /><Mark x={cx} y={276}>{texture ? 'corner' : 'upright edge'}</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="motions that fit" status={estimate ? 'one motion fits' : 'up and down is unknown'} tone={estimate ? 'success' : 'danger'}><Drawing height={290} maxWidth={440} label={estimate ? `The lines cross at ${num(estimate.du)}, ${num(estimate.dv)}.` : 'All lines are the same, so many motions fit.'}>{width => <FigurePlot x={44} y={34} w={width - 60} h={204} xDomain={[-4, 4]} yDomain={[4, -4]} xTicks={[-4, -2, 0, 2, 4]} yTicks={[-4, -2, 0, 2, 4]} xLabel="Across (px)" yLabel="Down (px)">{(px, py) => <><clipPath id="cv-motions"><rect x={px(-4)} y={py(-4)} width={px(4) - px(-4)} height={py(4) - py(-4)} /></clipPath><g clipPath="url(#cv-motions)">{lines.map(([ix, iy, it], k) => { const at = t => iy ? [t, (-it - ix * t) / iy] : [-it / ix, t]; const [p, q] = [at(-9), at(9)]; return <path key={k} d={`M${px(p[0])} ${py(p[1])}L${px(q[0])} ${py(q[1])}`} stroke={[tone.signal, tone.weights, tone.reference][k]} strokeWidth="2.8" />; })}</g><circle cx={px(du)} cy={py(dv)} r="9" fill="none" stroke={c.ink} strokeWidth="2.4" />{estimate && <circle cx={px(estimate.du)} cy={py(estimate.dv)} r="5" fill={tone.result} />}</>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Legend items={[['Side-to-side gradient', tone.signal], ...(texture ? [['Up-and-down gradient', tone.weights], ['Diagonal gradient', tone.reference], ['Estimate', tone.result, 'marker']] : []), ['True motion', c.ink]]} />
    <ControlGroup title="True motion and texture"><Slider name="True horizontal displacement" value={du} min={-3} max={3} step={0.25} format={value => pixels(num(value))} onChange={setDu} /><Slider name="True vertical displacement" value={dv} min={-3} max={3} step={0.25} format={value => pixels(num(value))} onChange={setDv} /><ChipToggle label="Second gradient direction" checked={texture} onChange={setTexture} /></ControlGroup>
    <Metrics items={[['Estimated across', pixels(num(estimate ? estimate.du : du))], ['Estimated down', estimate ? pixels(num(estimate.dv)) : 'cannot be found'], ['Independent directions', texture ? '2' : '1']]} />
  </Lab>;
}

export function RayCrossingLab() {
  const [baseline, setBaseline] = useState(2);
  const [depth, setDepth] = useState(10);
  const [error, setError] = useState(0.5);
  const { near, far, angle } = crossingRange(baseline, depth, error * Math.PI / 180);
  const top = 24;
  const spread = far === null ? null : far - near;
  const open = far === null || far > top;
  return <Lab caption="Two camera positions look at the same point from above. Each viewing direction may be wrong by the angle you choose, so the point can lie anywhere in the shaded band. Positions that are far apart make the rays cross at a wider angle and shorten that range. The drawing is stretched sideways so that the rays can be told apart.">
    <PlotStage formula="two camera positions from above" status={spread === null ? 'no upper limit' : `${num(spread)} m of uncertainty`} tone={spread === null || spread > depth / 4 ? 'danger' : 'success'}><Drawing height={360} maxWidth={620} label={`The rays cross ${num(depth)} metres away at an angle of ${num(angle * 180 / Math.PI, 1)} degrees. Depths from ${num(near)} metres to ${far === null ? 'no limit' : num(far) + ' metres'} fit.`}>{width => { const s = Math.min(12.6, (width - 60) / 14); const mid = width / 2 + 10; const py = z => 326 - Math.min(z, top) * 12; const ends = [mid - baseline * s / 2 * 1.6, mid + baseline * s / 2 * 1.6]; const farZ = Math.min(far ?? top, top); const at = (x, z) => x + (mid - x) * z / depth; return <>{[0, 6, 12, 18, 24].map(z => <g key={z}><path d={`M36 ${py(z)}H${width - 8}`} stroke={c.grid} strokeWidth="1.2" /><Mark x={30} y={py(z) + 5} anchor="end" color={c.muted}>{z}</Mark></g>)}<Mark x={8} y={14} anchor="start" color={c.muted}>depth (m)</Mark><path d={`M${mid - 46} ${py(farZ)}V${py(Math.min(near, top)) + 1}H${mid + 46}V${py(farZ)}${open ? '' : 'Z'}`} fill={tone.result} fillOpacity=".25" stroke={tone.result} strokeWidth="1.4" />{open && <BeyondTop x={mid + 30} right={width - 8} far={far} />}{ends.map(x => <path key={x} d={`M${x} 326L${at(x, depth)} ${py(depth)}`} stroke={tone.weights} strokeWidth="2.6" />)}<circle cx={mid} cy={py(depth)} r="7" fill={tone.signal} />{ends.map((x, k) => <CameraTop key={k} x={x} y={326} turn={(k ? -1 : 1) * Math.min(30, angle * 90 / Math.PI)} />)}</>; }}</Drawing></PlotStage>
    <Legend items={[['Viewing rays', tone.weights], ['True point', tone.signal, 'marker'], ['Depths that fit', tone.result, 'band']]} />
    <ControlGroup title="Survey plan"><Slider name="Distance between positions" value={baseline} min={0.5} max={8} step={0.5} format={metres} onChange={setBaseline} /><Slider name="Distance to the point" value={depth} min={4} max={20} format={metres} onChange={setDepth} /><Slider name="Error in each direction" value={error} min={0.1} max={2} step={0.1} format={degrees} onChange={setError} /></ControlGroup>
    <Metrics items={[['Angle between the rays', degrees(num(angle * 180 / Math.PI, 1))], ['Nearest depth that fits', metres(near)], ['Farthest depth that fits', far === null ? 'no limit' : metres(far)]]} />
  </Lab>;
}
