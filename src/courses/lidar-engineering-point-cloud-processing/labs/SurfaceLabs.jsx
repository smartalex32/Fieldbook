import React, { useMemo, useState } from 'react';
import { Axes, Metrics } from '../../../components/lab/PlotKit.jsx';
import { lasClasses, radiusOutliers, scoreFlags, statisticalOutliers, voxelDownsample, wallSection } from './cloud-models.js';
import { filterTerrain, terrainTransect } from './surface-models.js';
import { Choice, Controls, DataTable, Lab, Mark, Range, Trace, metres, muted, noise, primary, secondary } from './LabParts.jsx';

const wall = wallSection();
const transects = [16, 18, 20, 22, 24].map(y => ({ y, points: terrainTransect(y, 21 + y) }));

export function FiltersLab({ initialMethod = 'statistical' }) {
  const [method, setMethod] = useState(initialMethod);
  const [k, setK] = useState(8);
  const [multiplier, setMultiplier] = useState(1.5);
  const [radius, setRadius] = useState(0.4);
  const [minimum, setMinimum] = useState(3);
  const [cell, setCell] = useState(0.2);
  const statistical = method === 'statistical';
  const voxel = method === 'voxel';
  const result = useMemo(() => {
    if (statistical) return statisticalOutliers(wall, k, multiplier);
    if (voxel) return { points: voxelDownsample(wall, cell) };
    return radiusOutliers(wall, radius, minimum);
  }, [statistical, voxel, k, multiplier, radius, minimum, cell]);
  const counts = voxel ? null : scoreFlags(wall, result.flagged);
  return <Lab frame="Retaining wall section · distance along profile and height above its benchmark"
    note="A bounded 2D profile with labelled noise. Counts exclude the point itself. Statistical thresholds use sample standard deviation. Voxel mode uses square cells and averages all input points within each cell.">
    <Controls>
      <Choice label="Point filter" value={method} set={setMethod} options={{ statistical: 'Statistical outlier filter', radius: 'Radius neighbour filter', voxel: 'Voxel centroids' }} />
      {statistical && <>
        <Range label="Nearest neighbours" value={k} set={setK} min={2} max={24} unit="points" />
        <Range label="Statistical multiplier" value={multiplier} set={setMultiplier} min={0} max={4} step={0.25} unit="σ" />
      </>}
      {method === 'radius' && <>
        <Range label="Neighbour radius" value={radius} set={setRadius} min={0.05} max={1.5} step={0.05} unit="m" />
        <Range label="Minimum other points" value={minimum} set={setMinimum} min={1} max={15} unit="points" />
      </>}
      {voxel && <Range label="Voxel width" value={cell} set={setCell} min={0.05} max={1.5} step={0.05} unit="m" />}
    </Controls>
    <Axes responsive label={voxel ? 'Original samples as small dots and voxel centroids as squares' : 'Wall profile with retained circles and rejected crosses'}
      xLabel="Section distance (m)" yLabel="Height (m)" xDomain={[0, 12]} yDomain={[-1, 5]}
      xTicks={[0, 3, 6, 9, 12]} yTicks={[-1, 0, 2, 4, 5]}>
      {(x, y) => <>
        {wall.map((point, i) => <Mark key={i} x={x(point.x)} y={y(point.z)} size={voxel ? 1.3 : 2.2}
          tone={voxel ? muted : result.flagged[i] ? noise : secondary} shape={result.flagged?.[i] ? 'cross' : 'circle'} />)}
        {result.points?.map((point, i) => <Mark key={i} x={x(point.x)} y={y(point.z)} tone={primary} shape="square" open />)}
      </>}
    </Axes>
    <Metrics items={voxel ? [['Input points', wall.length], ['Centroids kept', result.points.length],
      ['Points represented by fewer records', wall.length - result.points.length]] : [
      ['Kept', counts.kept], ['Noise correctly flagged', counts.caught], ['Noise missed', counts.missed], ['Surface points wrongly flagged', counts.wrong],
      ...(statistical ? [['Mean distance cutoff', metres(result.threshold)]] : []),
    ]} />
    <DataTable title={voxel ? 'Inspect occupied cells' : 'Inspect neighbour and classification audit'}
      headers={voxel ? ['Centroid x (m)', 'Centroid z (m)', 'Samples'] : ['x (m)', 'z (m)', 'Truth', statistical ? 'Mean distance (m)' : 'Neighbours', 'Decision']}
      rows={voxel ? result.points.map(point => [point.x.toFixed(3), point.z.toFixed(3), point.n])
        : wall.map((point, i) => [point.x.toFixed(3), point.z.toFixed(3), point.outlier ? 'Noise' : 'Surface',
          statistical ? result.meanDistances[i].toFixed(3) : result.counts[i], result.flagged[i] ? 'Flagged' : 'Kept'])} />
  </Lab>;
}

function segments(cells, field) {
  const runs = [];
  let run = [];
  for (const cell of cells) {
    if (cell[field] === null) {
      if (run.length) runs.push(run);
      run = [];
    } else run.push([cell.x, cell[field]]);
  }
  if (run.length) runs.push(run);
  return runs;
}

export function TerrainLab({ initialSurface = 'terrain' }) {
  const [windowM, setWindow] = useState(8);
  const [slope, setSlope] = useState(0.05);
  const [thresholdM, setThreshold] = useState(0.5);
  const [cellM, setCell] = useState(1);
  const [surface, setSurface] = useState(initialSurface);
  const [northing, setNorthing] = useState(20);
  const field = surface === 'terrain' ? 'dtm' : surface === 'surface' ? 'dsm' : 'chm';
  const processed = useMemo(() => transects.map(({ y, points }) => ({
    y, ...filterTerrain({ points, y, windowM, slope, thresholdM, cellM }),
  })), [windowM, slope, thresholdM, cellM]);
  const result = processed.find(entry => entry.y === northing);
  const terrainView = field === 'dtm';
  const title = terrainView ? 'Bare terrain' : field === 'dsm' ? 'Upper surface' : 'Height above terrain';
  return <Lab frame="Wren Hollow local east/north/up axes · benchmark height zero"
    note="Five synthetic 1D transects with known bare-earth truth. A progressive minimum-envelope opening approximates ground classification. Cells average accepted ground or take the maximum measured return. Grey × cells in the strip have missing support. Height above terrain can include buildings.">
    <Controls>
      <Choice label="Gridded product" value={surface} set={setSurface} options={{ terrain: 'Bare earth (DTM)', surface: 'Upper surface (DSM)', canopy: 'Height above terrain (DSM − DTM)' }} />
      <Range label="Northing of active transect" value={northing} set={setNorthing} min={16} max={24} step={2} unit="m" />
      <Range label="Maximum filter window" value={windowM} set={setWindow} min={1} max={18} unit="m" />
      <Range label="Allowed rise per distance" value={slope} set={setSlope} min={0} max={0.5} step={0.05} unit="m/m" />
      <Range label="Elevation threshold" value={thresholdM} set={setThreshold} min={0.05} max={1.5} step={0.05} unit="m" />
      <Range label="Grid cell size" value={cellM} set={setCell} min={0.5} max={4} step={0.5} unit="m" />
    </Controls>
    <Axes responsive label={title + ' profile, dotted ground truth and accepted and rejected samples'}
      xLabel="East along transect (m)" yLabel={field === 'chm' ? 'Height (m)' : 'Elevation (m)'}
      xDomain={[0, 40]} yDomain={terrainView ? [-2, 4] : [-2, 16]} xTicks={[0, 10, 20, 30, 40]}
      yTicks={terrainView ? [-2, 0, 2, 4] : [-2, 0, 4, 8, 12, 16]}>
      {(x, y) => <>
        {field !== 'chm' && <>
          <Trace values={result.cells.map(cell => [cell.x, cell.truth])} x={x} y={y} tone={muted} dash="2 4" />
          {result.classified.filter(point => !terrainView || point.z <= 4).map((point, i) => {
            const cls = lasClasses[point.cls];
            return <Mark key={i} x={x(point.x)} y={y(point.z)} tone={cls.tone} shape={cls.shape} size={2.2} open={!point.ground} />;
          })}
        </>}
        {segments(result.cells, field).map((run, i) => <g key={i}>
          <Trace values={run} x={x} y={y} tone={secondary} dash="6 3" />
          {run.map(([a, b]) => <Mark key={a} x={x(a)} y={y(b)} tone={secondary} shape="square" size={1.8} />)}
        </g>)}
      </>}
    </Axes>
    <figure className="lab-figure extra-plot">
      <svg viewBox="0 0 340 118" role="img" aria-label={title + ' gridded strip with active cross-section and crosses for nodata'}>
        {processed.map((entry, i) => <g key={entry.y}>
          <text className="lidar-label" x="6" y={19 + i * 20}>{entry.y} m</text>
          {entry.cells.map(({ x, [field]: height }) => {
            const start = Math.floor(x / cellM) * cellM;
            const width = Math.min(cellM, 40 - start) * 6.8;
            const left = 54 + start * 6.8;
            const top = 6 + i * 20;
            const strength = height === null ? 0 : Math.min(1, Math.max(0.15, terrainView ? (height + 2) / 5 : (height + 1) / 13));
            return <g key={x}>
              <rect x={left} y={top} width={width} height="18" fill={height === null ? 'var(--surface-muted)' : secondary}
                fillOpacity={height === null ? 1 : strength} stroke="var(--plot)" strokeWidth="0.5" />
              {height === null && <Mark x={left + width / 2} y={top + 9} size={Math.min(2.5, width / 2)} shape="cross" tone={muted} />}
            </g>;
          })}
          {entry.y === northing && <rect x="53" y={5 + i * 20} width="274" height="20" fill="none" stroke="var(--text)" strokeDasharray="4 3" />}
        </g>)}
      </svg>
    </figure>
    <p className="lab-caption">Stronger fills indicate greater height. The dashed outline indicates the active transect.</p>
    <Metrics items={[
      ['Ground candidates', result.groundCount], ['Ground samples rejected', result.rejectGround],
      ['Object samples admitted', result.admitObject], ['DTM RMSE against truth', result.rmse === null ? 'No supported cells' : metres(result.rmse)],
      ['Cells with terrain height', result.validCells + ' of ' + result.cells.length],
    ]} />
    <DataTable title="Inspect terrain cells and reference heights" headers={['East (m)', 'Truth (m)', 'DTM (m)', 'DSM (m)', 'Difference (m)', 'Ground samples']}
      rows={result.cells.map(cell => [cell.x.toFixed(2), ...[cell.truth, cell.dtm, cell.dsm, cell.chm].map(value => value === null ? 'Nodata' : value.toFixed(3)), cell.count])} />
  </Lab>;
}
