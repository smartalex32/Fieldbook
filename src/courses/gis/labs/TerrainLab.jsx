import React, { useMemo, useState } from 'react';
import { Axes, Colorbar, Legend, Metrics, Raster, Slider, color, interpolatePalette } from '../../../components/lab/PlotKit.jsx';
import { GridControls, GridProbe } from './GridProbe.jsx';
import { cellMetres, dem, profileToEast, size, terrainAt, viewshed } from './terrain-model.js';

const modes = ['Elevation', 'Slope', 'Aspect', 'Hillshade', 'Viewshed'];
const gradient = [[39, 31, 77], [50, 110, 145], [92, 169, 154], [247, 221, 115]];
const grey = [[25, 25, 25], [240, 240, 240]];
const directions = [[35, 102, 150], [130, 198, 220], [245, 221, 132], [125, 59, 96], [35, 102, 150]];
const visibleColour = [245, 206, 90];
const hiddenColour = [42, 81, 120];

export default function TerrainLab({ initialMode = 'Elevation' }) {
  const [mode, setMode] = useState(initialMode);
  const [col, setCol] = useState(44);
  const [row, setRow] = useState(54);
  const [height, setHeight] = useState(12);
  const traits = useMemo(() => Array.from(dem, (_, i) => terrainAt(dem, size, size, i % size, Math.floor(i / size), cellMetres)), []);
  const visibility = useMemo(() => mode === 'Viewshed' ? viewshed(dem, size, size, col, row, height, cellMetres) : null,
    [mode, col, row, height]);
  const profile = profileToEast(dem, size, col, row, height, cellMetres);
  const clearance = profile.slice(1, -1).reduce((lowest, point) => {
    const value = point.sight - point.terrain;
    return !lowest || value < lowest.value ? { distance: point.distance, value } : lowest;
  }, null);
  const selected = traits[row * size + col];
  const profileDistance = profile.at(-1).distance;
  const profileCeiling = Math.ceil(Math.max(...profile.flatMap(point => [point.sight, point.terrain])) / 100) * 100;

  function draw(x, y) {
    const i = y * size + x;
    const point = traits[i];
    if (mode === 'Viewshed') {
      return visibility[i] ? visibleColour : (x + y) % 4 === 0 ? [80, 114, 147] : hiddenColour;
    }
    if (mode === 'Elevation') return interpolatePalette(gradient, (dem[i] - 170) / 330);
    if (!point || (mode === 'Aspect' && point.aspect === null)) return [110, 110, 110];
    if (mode === 'Slope') return interpolatePalette(gradient, point.slope / 33);
    if (mode === 'Aspect') return interpolatePalette(directions, point.aspect / 360);
    return interpolatePalette(grey, point.shade);
  }

  const scales = {
    Elevation: [gradient, ['170 m', '500 m']],
    Slope: [gradient, ['0°', '33°']],
    Aspect: [directions, ['N', 'E', 'S', 'W', 'N']],
    Hillshade: [grey, ['0 light', '1 light']],
  };

  return <div className="extra-lab">
    <div className="lab-controls">
      <label className="lab-control">Map layer
        <select value={mode} onChange={event => setMode(event.target.value)}>
          {modes.map(value => <option key={value}>{value}</option>)}
        </select>
      </label>
      <Slider name="Observer height" value={height} min={2} max={50} onChange={setHeight} format={value => value + ' m'} />
    </div>
    <GridControls size={size} col={col} row={row} onCol={setCol} onRow={setRow} />
    <GridProbe size={size} col={col} row={row} name="Place observer with the pointer or use the row and column sliders"
      onSelect={(x, y) => { setCol(x); setRow(y); }}>
      <Raster width={size} height={size} label={mode + ' map of the Cascade Basin, north at top'} draw={draw} />
    </GridProbe>
    {visibility
      ? <Legend items={[[ 'Visible (solid)', 'rgb(245,206,90)'], ['Occluded (stippled)', 'rgb(42,81,120)']]} />
      : <Colorbar palette={scales[mode][0]} labels={scales[mode][1]} />}
    <Metrics items={[
      ['Observer ground', dem[row * size + col].toFixed(1) + ' m'],
      ['Slope', selected ? selected.slope.toFixed(1) + '°' : 'No neighbours'],
      ['Aspect', selected?.aspect != null ? selected.aspect.toFixed(1) + '° clockwise from N' : 'Undefined'],
      ...(visibility ? [
        ['Visible cells', visibility.reduce((sum, value) => sum + value, 0) + ' of ' + dem.length],
        ['East edge', visibility[row * size + size - 1] ? 'Visible' : 'Occluded'],
      ] : []),
    ]} />
    <Axes label="Terrain profile from observer to east edge. The dashed sightline is occluded where terrain crosses above it."
      xLabel="Distance east (m)" yLabel="Tangent-relative elevation (m)" xTicks={profileDistance ? [0, profileDistance] : [0]}
      yTicks={[0, profileCeiling / 2, profileCeiling]} xDomain={[0, profileDistance || cellMetres]} yDomain={[0, profileCeiling]}>
      {(x, y) => <>
        <polyline fill="none" stroke={color.teal} strokeWidth="3"
          points={profile.map(point => [x(point.distance), y(point.terrain)].join(',')).join(' ')} />
        <polyline fill="none" stroke={color.amber} strokeWidth="2" strokeDasharray="6 4"
          points={profile.map(point => [x(point.distance), y(point.sight)].join(',')).join(' ')} />
        <circle cx={x(0)} cy={y(profile[0].sight)} r="4" fill={color.amber} />
      </>}
    </Axes>
    <p>Solid line shows terrain. Dashed line shows the sightline to the ground cell at the east edge of the observer’s row.</p>
    <p>{clearance
      ? 'Minimum signed clearance is ' + clearance.value.toFixed(1) + ' m at ' + clearance.distance + ' m east. A negative value places terrain above the sightline.'
      : 'There are no interior terrain samples between the observer and the east edge.'}</p>
  </div>;
}
