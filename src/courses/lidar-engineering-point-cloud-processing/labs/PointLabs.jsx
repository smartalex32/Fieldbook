import React, { useState } from 'react';
import { nearestIndices, radiusOutliers, ransacTrials, scoreFlags, statisticalOutliers, voxelDownsample, wallSection } from './cloud-models.js';
import { Arrow, c, ControlGroup, Dots, Drawing, evenScale, FigurePlot, Guide, inUnit, Key, Lab, Legend, Metrics, PlotStage, Point, Select, show, Slider, StagePair, tone } from './LabParts.jsx';
import { bankHeight, bankPoints, bankTilt, lineTries, mixedSection, neighbourhood, within } from './shape-models.js';

const wall = wallSection();
const spots = [['face', 'On the wall face', p => !p.outlier && p.x > 6 && p.x < 6.2 && p.z > 1.5], ['ground', 'On the ground', p => p.x > 2.95], ['end', 'At the end of the ledge', p => !p.outlier && p.x > 11.95], ['stray', 'Alone in the air', p => p.outlier && p.x > 9 && p.x < 9.5]]
  .map(([id, name, test]) => [id, name, wall.findIndex(test)]);

export function FiltersLab({ initialMethod = 'distance' }) {
  const [method, setMethod] = useState(initialMethod);
  const [spot, setSpot] = useState('face');
  const [k, setK] = useState(8);
  const [multiplier, setMultiplier] = useState(1);
  const [radius, setRadius] = useState(0.5);
  const [needed, setNeeded] = useState(4);
  const [cell, setCell] = useState(0.5);
  const index = spots.find(([id]) => id === spot)[2];
  const chosen = wall[index];
  const boxes = method === 'boxes';
  const kept = voxelDownsample(wall, cell);
  const distance = statisticalOutliers(wall, k, multiplier);
  const count = radiusOutliers(wall, radius, needed);
  const { flagged } = method === 'radius' ? count : distance;
  const score = scoreFlags(wall, flagged);
  const near = nearestIndices(wall.map(p => [p.x, p.z]), index, k, 2);
  const values = method === 'radius' ? count.counts : distance.meanDistances;
  const limit = method === 'radius' ? needed - 0.5 : distance.threshold;
  const top = method === 'radius' ? Math.max(...values, needed) * 1.08 : Math.max(...values, limit) * 1.08;
  const tick = method === 'radius' ? Math.max(1, Math.ceil(top / 4)) : 0.5;
  const failed = method === 'radius' ? 'below' : 'above';
  return <Lab caption={boxes ? 'Each box that holds any points keeps one point, the average of those inside. The outlined area is drawn larger in the second picture. Where a box covers two surfaces, its average can land where nothing was measured.' : `Crosses mark points that the filter would remove. The chart shows the number the filter looks at for each point, from west to east. Points ${failed} the dashed line are flagged. The ringed point is the one you chose.`}>
    <StagePair>
      <PlotStage formula="Section through the wall" status={boxes ? `${wall.length} points become ${kept.length}` : `${flagged.filter(Boolean).length} of ${wall.length} points flagged`}><Drawing height={244} maxWidth={440} label={boxes ? `${kept.length} averages on a grid of ${show(cell, 1)} metre boxes.` : `${score.caught} of 14 strays and ${score.wrong} real points are flagged.`}>{width => { const [x, y, size] = evenScale({ x: 12, y: 22, w: width - 24, h: 204 }, [-0.2, 12.2], [-1, 5]); return <>
        {boxes ? <><path d={[...Array.from({ length: Math.floor(12.2 / cell) + 1 }, (_, i) => `M${x(i * cell).toFixed(1)} ${y(-1)}V${y(5)}`), ...Array.from({ length: Math.floor(6 / cell) + 1 }, (_, i) => `M${x(-0.2)} ${y(Math.ceil(-1 / cell) * cell + i * cell).toFixed(1)}H${x(12.2)}`)].filter((d, i) => i <= Math.floor(12.2 / cell) || Math.ceil(-1 / cell) * cell + (i - Math.floor(12.2 / cell) - 1) * cell <= 5).join('')} stroke={c.grid} strokeWidth="1" /><Dots points={kept.map(p => [x(p.x), y(p.z)])} r={3} /><rect x={x(5)} y={y(3.2)} width={3 * size} height={3.4 * size} fill="none" stroke={c.ink} strokeWidth="2" /></>
          : <>{method === 'radius' ? <circle cx={x(chosen.x)} cy={y(chosen.z)} r={radius * size} fill={tone.limit} fillOpacity=".25" stroke={tone.limit} strokeWidth="2" /> : near.map(j => <path key={j} d={`M${x(chosen.x)} ${y(chosen.z)}L${x(wall[j].x)} ${y(wall[j].z)}`} stroke={tone.limit} strokeWidth="1.8" />)}
            {wall.map((p, i) => flagged[i] ? <Point key={i} x={x(p.x)} y={y(p.z)} r={4} kind="cross" color={tone.fault} /> : <circle key={i} cx={x(p.x)} cy={y(p.z)} r="2.4" fill={tone.echo} />)}<circle cx={x(chosen.x)} cy={y(chosen.z)} r="7" fill="none" stroke={c.ink} strokeWidth="2.2" /></>}</>; }}</Drawing></PlotStage>
      {boxes ? <PlotStage formula="Foot of the wall" status={`boxes ${show(cell, 1, 'm')} wide`}><Drawing height={244} maxWidth={440} label={`Close-up of the wall with boxes of ${show(cell, 1)} metres.`}>{width => { const [x, y] = evenScale({ x: 12, y: 14, w: width - 24, h: 216 }, [4.98, 8.02], [-0.22, 3.22]); const lines = (from, to) => Array.from({ length: Math.floor(to / cell) - Math.ceil(from / cell) + 1 }, (_, i) => (Math.ceil(from / cell) + i) * cell); const inside = p => p.x > 5 && p.x < 8 && p.z > -0.2 && p.z < 3.2; return <>
        <path d={lines(5, 8).map(v => `M${x(v)} ${y(-0.2)}V${y(3.2)}`).join('') + lines(-0.2, 3.2).map(v => `M${x(5)} ${y(v)}H${x(8)}`).join('')} stroke={c.axis} strokeWidth="1" /><rect x={x(5)} y={y(3.2)} width={x(8) - x(5)} height={y(-0.2) - y(3.2)} fill="none" stroke={c.ink} strokeWidth="2" />
        <Dots points={wall.filter(inside).map(p => [x(p.x), y(p.z)])} r={1.6} color={c.muted} /><Dots points={kept.filter(inside).map(p => [x(p.x), y(p.z)])} r={5} /></>; }}</Drawing><Key><Legend items={[['measured', c.muted], ['average of a box', tone.echo]]} /></Key></PlotStage>
        : <PlotStage formula={method === 'radius' ? 'Neighbours in the circle' : 'Average distance to neighbours'} status={method === 'radius' ? `this point has ${count.counts[index]}` : `this point: ${show(distance.meanDistances[index], 2, 'm')}`}><Drawing height={244} maxWidth={440} label={`One dot for each point. Those ${failed} ${show(limit, 2)} are flagged.`}>{width => <FigurePlot x={48} y={34} w={width - 62} h={154} xDomain={[-0.2, 12.2]} yDomain={[0, top]} xTicks={[0, 4, 8, 12]} yTicks={Array.from({ length: Math.floor(top / tick) + 1 }, (_, i) => i * tick)} xLabel="Position of the point (m)" yLabel={method === 'radius' ? 'Neighbours' : 'Distance (m)'}>{(px, py) => <>
          {wall.map((p, i) => <circle key={i} cx={px(p.x)} cy={py(values[i])} r="2.8" fill={flagged[i] ? tone.fault : tone.echo} />)}<Guide d={`M${px(-0.2)} ${py(limit)}H${px(12.2)}`} color={tone.limit} width={2.4} dash="7 4" /><circle cx={px(chosen.x)} cy={py(values[index])} r="7" fill="none" stroke={c.ink} strokeWidth="2.2" /></>}</FigurePlot>}</Drawing></PlotStage>}
    </StagePair>
    <ControlGroup title="Filter"><Select name="Method" value={method} onChange={setMethod} options={[['distance', 'Average distance to neighbours'], ['radius', 'Neighbours inside a circle'], ['boxes', 'One point for each box']]} />{!boxes && <Select name="Point to inspect" value={spot} onChange={setSpot} options={spots.map(([id, name]) => [id, name])} />}</ControlGroup>
    <ControlGroup title="Settings">{method === 'distance' && <><Slider name="Neighbours to measure" min={2} max={20} value={k} onChange={setK} /><Slider name="Allowed spreads above average" min={0} max={4} step={0.5} value={multiplier} onChange={setMultiplier} format={inUnit('', 1)} /></>}{method === 'radius' && <><Slider name="Radius of the circle" min={0.1} max={1.5} step={0.1} value={radius} onChange={setRadius} format={inUnit('m', 1)} /><Slider name="Neighbours needed" min={1} max={12} value={needed} onChange={setNeeded} /></>}{boxes && <Slider name="Width of a box" min={0.1} max={2} step={0.1} value={cell} onChange={setCell} format={inUnit('m', 1)} />}</ControlGroup>
    <Metrics items={boxes ? [['Points before', String(wall.length)], ['Points after', String(kept.length)]] : [['Strays caught', `${score.caught} of 14`], ['Real points lost', String(score.wrong)], ['Points left', String(score.kept)]]} />
  </Lab>;
}

export function NormalsLab() {
  const [at, setAt] = useState(6);
  const [radius, setRadius] = useState(0.3);
  const [noise, setNoise] = useState(5);
  const points = bankPoints(noise / 100);
  const fits = points.map(point => neighbourhood(within(points, point, radius)));
  const index = Math.round(at * 10);
  const fit = fits[index];
  const error = fit.tiltDeg - bankTilt(at);
  const typical = Math.sqrt(fits.reduce((sum, f, i) => sum + (f.tiltDeg - bankTilt(i / 10)) ** 2, 0) / fits.length);
  const corner = Math.min(Math.abs(at - 4.5), Math.abs(at - 7.5)) <= radius;
  return <Lab caption="The arrow is the direction of least spread among the points in the circle. That is the best guess of which way the surface faces. The chart repeats the guess at every point. A small circle follows any noise in the heights. A wide one blurs the edges of the bank.">
    <StagePair>
      <PlotStage formula="One neighbourhood" status={`${within(points, points[index], radius).length} points in the circle`}><Drawing height={252} maxWidth={440} label={`At ${show(at, 1)} metres the fitted surface tilts by ${show(fit.tiltDeg, 0)} degrees.`}>{width => { const [x, y, size] = evenScale({ x: 14, y: 30, w: width - 28, h: 190 }, [at - 2.3, at + 2.3], [bankHeight(at) - 2.1, bankHeight(at) + 2.1]); const id = 'normal-view'; const [cx, cy] = [x(fit.centre[0]), y(fit.centre[1])]; return <>
        <clipPath id={id}><rect x="6" y="10" width={width - 12} height="230" /></clipPath><g clipPath={`url(#${id})`}><path d={`M${x(-3)} ${y(0)}H${x(4.5)}L${x(7.5)} ${y(2)}H${x(15)}`} fill="none" stroke={tone.ground} strokeWidth="1.6" /><circle cx={x(points[index][0])} cy={y(points[index][1])} r={radius * size} fill={tone.limit} fillOpacity=".18" stroke={tone.limit} strokeWidth="2" /><Dots points={points.map(p => [x(p[0]), y(p[1])])} r={3} /></g>
        <ellipse cx={cx} cy={cy} rx={Math.max(3, 2 * Math.sqrt(fit.most) * size)} ry={Math.max(1.5, 2 * Math.sqrt(fit.least) * size)} transform={`rotate(${-fit.tiltDeg} ${cx} ${cy})`} fill={tone.echo} fillOpacity=".2" stroke={tone.echo} strokeWidth="2" /><Arrow x1={cx} y1={cy} x2={cx + 62 * fit.normal[0]} y2={cy - 62 * fit.normal[1]} color={tone.sent} width={3.4} /></>; }}</Drawing><Key><Legend items={[['true ground', tone.ground], ['spread', tone.echo], ['normal', tone.sent]]} /></Key></PlotStage>
      <PlotStage formula="Tilt at every point" status={`typically ${show(typical, 1, '°')} off`}><Drawing height={252} maxWidth={440} label={`Fitted tilt along the bank, typically ${show(typical, 1)} degrees from the truth.`}>{width => <FigurePlot x={52} y={34} w={width - 68} h={162} xDomain={[0, 12]} yDomain={[-90, 90]} xTicks={[0, 4, 8, 12]} yTicks={[[-90, '−90°'], [0, '0°'], [90, '90°']]} xLabel="Position (m)" yLabel="Tilt of the surface">{(px, py) => <><Dots points={fits.map((f, i) => [px(i / 10), py(f.tiltDeg)])} r={2.2} /><path d={`M${px(0)} ${py(0)}H${px(4.5)}V${py(bankTilt(6))}H${px(7.5)}V${py(0)}H${px(12)}`} fill="none" stroke={tone.ground} strokeWidth="2.4" /><circle cx={px(at)} cy={py(fit.tiltDeg)} r="7" fill="none" stroke={tone.sent} strokeWidth="2.6" /></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Neighbourhood"><Slider name="Position along the section" min={0.5} max={11.5} step={0.1} value={at} onChange={setAt} format={inUnit('m', 1)} /><Slider name="Radius of the circle" min={0.2} max={2} step={0.1} value={radius} onChange={setRadius} format={inUnit('m', 1)} /></ControlGroup>
    <ControlGroup title="Measurement"><Slider name="Height noise" min={0} max={10} value={noise} onChange={setNoise} format={inUnit('cm')} /></ControlGroup>
    <Metrics items={[['Fitted tilt here', show(fit.tiltDeg, 0, '°')], ['True tilt here', corner ? 'an edge is in the circle' : show(bankTilt(at), 0, '°')], ['Least spread compared with most', show(100 * fit.least / fit.most, 1, '%')], ...(corner ? [] : [['Error', show(Math.abs(error), 0, '°')]])]} />
  </Lab>;
}

const mixed = mixedSection();
export function PatchesLab() {
  const [tries, setTries] = useState(1);
  const [tolerance, setTolerance] = useState(0.1);
  const all = lineTries(mixed, tolerance, 40);
  const now = all[tries - 1];
  const best = all[now.best];
  const wrong = best.near.filter((near, i) => near && !mixed[i].on).length;
  const share = 40 / mixed.length;
  return <Lab caption="Each try joins two points picked by chance and counts the points inside the band around the line. The strongest line so far is kept. The program does not know which points are ground. It only finds the line that most points agree with.">
    <StagePair>
      <PlotStage formula={`Try ${tries}`} status={`${now.support} points agree`}><Drawing height={256} maxWidth={440} label={`Try ${tries} has ${now.support} points inside its band. The best try so far is number ${now.best + 1} with ${best.support}.`}>{width => { const [x, y, size] = evenScale({ x: 10, y: 14, w: width - 20, h: 200 }, [0, 12.2], [0, 5]); const ends = (t, off) => { const [dx, dz] = t.direction; const n = [-dz, dx]; return [-20, 20].map(s => [x(t.from[0] + s * dx + off * n[0]), y(t.from[1] + s * dz + off * n[1])]); }; return <>
        <clipPath id="line-view"><rect x={x(0)} y={y(5)} width={12.2 * size} height={5 * size} /></clipPath><rect x={x(0)} y={y(5)} width={12.2 * size} height={5 * size} fill="none" stroke={c.axis} strokeWidth="1.2" /><g clipPath="url(#line-view)"><path d={'M' + [...ends(now, tolerance), ...ends(now, -tolerance).reverse()].map(p => p.map(v => v.toFixed(1)).join(' ')).join('L') + 'Z'} fill={tone.sent} fillOpacity=".2" /><path d={'M' + ends(now, 0).map(p => p.join(' ')).join('L')} stroke={tone.sent} strokeWidth="2.4" />{now.best !== tries - 1 && <path d={'M' + ends(best, 0).map(p => p.join(' ')).join('L')} stroke={tone.ground} strokeWidth="3" strokeDasharray="8 5" />}</g>
        {mixed.map((p, i) => <circle key={i} cx={x(p.x)} cy={y(p.z)} r="3.4" fill={now.near[i] ? tone.echo : c.plot} stroke={now.near[i] ? tone.echo : c.muted} strokeWidth="1.8" />)}{now.sample.map(i => <circle key={i} cx={x(mixed[i].x)} cy={y(mixed[i].z)} r="8" fill="none" stroke={c.ink} strokeWidth="2.4" />)}</>; }}</Drawing><Key><Legend items={[['this try', tone.sent], ['best so far', tone.ground], ['agrees', tone.echo]]} /></Key></PlotStage>
      <PlotStage formula="Points that agreed" status={`best is try ${now.best + 1}`}><Drawing height={256} maxWidth={440} label={`Support of tries 1 to ${tries}. The best has ${best.support} of ${mixed.length} points.`}>{width => <FigurePlot x={44} y={34} w={width - 58} h={164} xDomain={[0, 41]} yDomain={[0, 60]} xTicks={[1, 20, 40]} yTicks={[0, 20, 40, 60]} xLabel="Try" yLabel="Points in the band">{(px, py) => <>{all.slice(0, tries).map((t, i) => <rect key={i} x={px(i + 0.6)} y={py(t.support)} width={px(0.8) - px(0)} height={py(0) - py(t.support)} fill={i === now.best ? tone.ground : tone.sent} fillOpacity={i === tries - 1 || i === now.best ? 0.75 : 0.3} />)}</>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Search"><Slider name="Tries so far" min={1} max={40} value={tries} onChange={setTries} /><Slider name="Close enough" min={0.02} max={0.5} step={0.02} value={tolerance} onChange={setTolerance} format={inUnit('m', 2)} /></ControlGroup>
    <Metrics items={[['Best line so far', `${best.support} of ${mixed.length} points`], ['Of those, not ground', String(wrong)], ['Tries for a 99% chance of two ground points', String(ransacTrials(0.99, share, 2))]]} />
  </Lab>;
}
