import React, { useState } from 'react';
import { wrenGround } from './cloud-models.js';
import { c, ControlGroup, Curve, Dots, Drawing, evenScale, FigurePlot, Guide, inUnit, Key, Lab, Legend, Metrics, PlotStage, Point, samples, Select, show, Slider, StagePair, tone } from './LabParts.jsx';
import { gorgeHeight, gorgePoints, longestSide, meshHeight, triangulate } from './shape-models.js';
import { filterTerrain, terrainTransect } from './surface-models.js';

const section = terrainTransect(20);
const cross = tone.fault;

export function TerrainLab({ initialSurface = 'ground' }) {
  const [surface, setSurface] = useState(initialSurface);
  const [windowM, setWindowM] = useState(5);
  const [limit, setLimit] = useState(0.3);
  const [slope, setSlope] = useState(0.1);
  const [cell, setCell] = useState(1);
  const result = filterTerrain({ points: section, windowM, slope, thresholdM: limit, cellM: cell });
  const canopy = surface === 'canopy';
  const blank = result.cells.length - result.validCells;
  const lost = result.classified.filter(p => p.cls === 2 && !p.ground);
  const wrong = result.classified.filter(p => p.cls !== 2 && p.ground);
  const top = 16;
  return <Lab caption={canopy ? 'Each step is one grid square. Its height is the highest point in it, less the average of the ground points in it. A cross marks a square with no ground points. Nothing is known about the height there, so it stays blank. The step near 36 m is the shed, not a tree.' : 'The filter starts with the lowest point in every half metre and removes narrow bumps. Points that stand too far above the result are thrown out. Crosses mark real ground that was lost.'}>
    <StagePair>
      <PlotStage formula="All points in the strip" status={`${result.groundCount} of ${section.length} kept as ground`}><Drawing height={252} maxWidth={440} label={`The filter keeps ${result.groundCount} of ${section.length} points as ground.`}>{width => <FigurePlot x={42} y={34} w={width - 56} h={164} xDomain={[0, 40]} yDomain={[-2, top]} xTicks={[0, 10, 20, 30, 40]} yTicks={[0, 5, 10, 15]} xLabel="East (m)" yLabel="Height (m)">{(px, py) => result.classified.map((p, i) => p.ground ? <Point key={i} x={px(p.x)} y={py(p.z)} r={2.6} kind="triangle" color={tone.ground} /> : <circle key={i} cx={px(p.x)} cy={py(p.z)} r="2.6" fill={tone.plants} />)}</FigurePlot>}</Drawing><Key><Legend items={[['kept as ground', tone.ground], ['thrown out', tone.plants]]} /></Key></PlotStage>
      {canopy ? <PlotStage formula="Height above the ground" status={blank ? `${blank} of ${result.cells.length} squares blank` : 'no blank squares'}><Drawing height={252} maxWidth={440} label={`Height above ground in ${result.cells.length} squares, ${blank} of them blank.`}>{width => <FigurePlot x={42} y={34} w={width - 56} h={164} xDomain={[0, 40]} yDomain={[0, top]} xTicks={[0, 10, 20, 30, 40]} yTicks={[0, 5, 10, 15]} xLabel="East (m)" yLabel="Height (m)">{(px, py) => result.cells.map((square, k) => square.chm === null ? <Point key={k} x={px(square.x)} y={py(0.8)} r={Math.min(5, px(cell) - px(0)) / 1.4} kind="cross" color={cross} /> : <rect key={k} x={px(k * cell)} y={py(Math.max(0, square.chm))} width={px(Math.min(40, (k + 1) * cell)) - px(k * cell)} height={py(0) - py(Math.max(0, square.chm))} fill={tone.plants} fillOpacity=".3" stroke={tone.plants} strokeWidth="1.2" />)}</FigurePlot>}</Drawing><Key><Legend items={[['height above ground', tone.plants], ['blank', cross]]} /></Key></PlotStage>
        : <PlotStage formula="The ground, zoomed in" status={result.rmse === null ? 'no ground found' : `typically ${show(100 * result.rmse, 0, 'cm')} off`}><Drawing height={252} maxWidth={440} label={`${lost.length} ground points were lost and ${wrong.length} other points were kept.`}>{width => <FigurePlot x={42} y={34} w={width - 56} h={164} xDomain={[0, 40]} yDomain={[-1.6, 3.4]} xTicks={[0, 10, 20, 30, 40]} yTicks={[-1, 0, 1, 2, 3]} xLabel="East (m)" yLabel="Height (m)">{(px, py) => <><Guide d={'M' + samples(x => wrenGround(x, 20), 0, 40, 160).map(([x, z]) => `${px(x).toFixed(1)} ${py(z).toFixed(1)}`).join('L')} color={tone.ground} width={2} dash="5 4" />
          {result.cells.map((square, k) => square.dtm === null || square.dtm > 3.4 ? null : <path key={k} d={`M${px(k * cell)} ${py(square.dtm)}H${px(Math.min(40, (k + 1) * cell))}`} stroke={tone.echo} strokeWidth="3.4" />)}
          {lost.map(p => <Point key={p.x} x={px(p.x)} y={py(p.z)} r={3} kind="cross" color={cross} />)}{result.cells.filter(square => square.dtm > 3.4).map(square => <Point key={square.x} x={px(square.x)} y={py(3.2)} r={3.6} kind="triangle" color={tone.echo} />)}{wrong.filter(p => p.z < 3.4).map(p => <circle key={p.x} cx={px(p.x)} cy={py(p.z)} r="4" fill={tone.plants} />)}</>}</FigurePlot>}</Drawing><Key><Legend items={[['true ground', tone.ground], ['terrain grid', tone.echo], ['ground lost', cross], ['plant kept', tone.plants], ...(result.cells.some(square => square.dtm > 3.4) ? [['triangle: grid is higher still', tone.echo]] : [])]} /></Key></PlotStage>}
    </StagePair>
    <ControlGroup title="Ground filter"><Slider name="Widest bump to remove" min={1} max={12} value={windowM} onChange={setWindowM} format={inUnit('m')} /><Slider name="Height allowed" min={0.05} max={1.5} step={0.05} value={limit} onChange={setLimit} format={inUnit('m', 2)} /><Slider name="Slope allowed" min={0} max={0.5} step={0.05} value={slope} onChange={setSlope} format={inUnit('m per m', 2)} /></ControlGroup>
    <ControlGroup title="Grid"><Select name="Second picture" value={surface} onChange={setSurface} options={[['ground', 'Terrain'], ['canopy', 'Height above the ground']]} /><Slider name="Size of a grid square" min={0.5} max={5} step={0.5} value={cell} onChange={setCell} format={inUnit('m', 1)} /></ControlGroup>
    <Metrics items={[['Ground points lost', String(lost.length)], ['Other points kept', String(wrong.length)], ['Squares with a ground height', `${result.validCells} of ${result.cells.length}`]]} />
  </Lab>;
}

const heights = gorgePoints();
const everyTriangle = triangulate(heights).map(corners => ({ corners, longest: longestSide(heights, corners) }));
const area = ([a, b, d]) => Math.abs((heights[b][0] - heights[a][0]) * (heights[d][1] - heights[a][1]) - (heights[d][0] - heights[a][0]) * (heights[b][1] - heights[a][1])) / 2;

export function MeshLab() {
  const [longest, setLongest] = useState(20);
  const [cut, setCut] = useState(12);
  const kept = everyTriangle.filter(triangle => triangle.longest <= longest);
  const corners = kept.map(triangle => triangle.corners);
  const line = samples(x => meshHeight(heights, corners, x, cut), 0, 40, 160);
  const pieces = line.reduce((list, [x, z]) => { if (z === null) list.push([]); else list.at(-1).push([x, z]); return list; }, [[]]).filter(piece => piece.length > 1);
  const covered = line.filter(([, z]) => z !== null);
  const worst = covered.length ? Math.max(...covered.map(([x, z]) => Math.abs(z - gorgeHeight(x, cut)))) : null;
  const bridged = meshHeight(heights, corners, 20 + 0.12 * (cut - 12), cut) !== null;
  return <Lab caption="The scanner saw the fields but not the steep sides or the bed of the gorge. The mesh joins its points into triangles all the same. A limit on the longest side removes the triangles that stretch across the gap. The true ground is shown only so that you can check the result.">
    <StagePair>
      <PlotStage formula="Map of the triangles" status={`${kept.length} of ${everyTriangle.length} triangles kept`}><Drawing height={270} maxWidth={440} label={`${kept.length} triangles join ${heights.length} measured points. The gorge is ${bridged ? 'bridged' : 'left open'}.`}>{width => { const [x, y] = evenScale({ x: 12, y: 14, w: width - 24, h: 240 }, [0, 40], [0, 24]); return <>
        <rect x={x(0)} y={y(24)} width={x(40) - x(0)} height={y(0) - y(24)} fill={tone.ground} fillOpacity=".06" stroke={c.grid} strokeWidth="1.2" />{kept.map(({ corners: t }, k) => <path key={k} d={'M' + t.map(i => `${x(heights[i][0]).toFixed(1)} ${y(heights[i][1]).toFixed(1)}`).join('L') + 'Z'} fill={tone.echo} fillOpacity=".16" stroke={tone.echo} strokeWidth="1" />)}<Dots points={heights.map(p => [x(p[0]), y(p[1])])} r={2.4} color={tone.ground} /><Guide d={`M${x(0)} ${y(cut)}H${x(40)}`} color={tone.limit} width={2.6} dash="8 4" /></>; }}</Drawing><Key><Legend items={[['measured point', tone.ground], ['triangle', tone.echo, 'band'], ['section', tone.limit]]} /></Key></PlotStage>
      <PlotStage formula="Section along the dashed line" status={bridged ? 'the mesh crosses the gorge' : 'the gorge stays open'} tone={bridged ? 'warning' : 'primary'}><Drawing height={270} maxWidth={440} label={worst === null ? 'No triangles along the section.' : `The mesh is at most ${show(worst, 1)} metres from the true ground.`}>{width => <FigurePlot x={42} y={34} w={width - 56} h={178} xDomain={[0, 40]} yDomain={[0, 16]} xTicks={[0, 10, 20, 30, 40]} yTicks={[0, 5, 10, 15]} xLabel="East (m)" yLabel="Height (m)">{(px, py) => <><Curve points={samples(x => gorgeHeight(x, cut), 0, 40)} px={px} py={py} tone={tone.ground} dash="6 4" />{pieces.map((piece, k) => <Curve key={k} points={piece} px={px} py={py} tone={tone.echo} width={3.4} />)}</>}</FigurePlot>}</Drawing><Key><Legend items={[['true ground, dashed', tone.ground], ['mesh', tone.echo]]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Mesh"><Slider name="Longest side allowed" min={3} max={40} value={longest} onChange={setLongest} format={inUnit('m')} /><Slider name="Section, distance north" min={2} max={22} value={cut} onChange={setCut} format={inUnit('m')} /></ControlGroup>
    <Metrics items={[['Area covered', show(100 * corners.reduce((sum, t) => sum + area(t), 0) / 960, 0, '%')], ['Worst error along the section', worst === null ? 'no mesh here' : show(worst, 1, 'm')]]} />
  </Lab>;
}
