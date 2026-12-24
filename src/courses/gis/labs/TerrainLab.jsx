import React, { useCallback, useMemo, useState } from 'react';
import { Arrow, c, Cells, CellSliders, Colorbar, ControlGroup, Curve, Drawing, FigurePlot, interpolatePalette, Key, Lab, Label, Legend, MapProbe, Mark, Metrics, Note, PlotStage, Select, show, Slider, StagePair, tone } from './LabParts.jsx';
import { cellMetres, dem, flowPath, minimumClearance, profileToEast, size, steepestNeighbour, terrainAt, viewshed } from './terrain-model.js';

const modes = ['Elevation', 'Slope', 'Aspect', 'Hillshade', 'Viewshed'];
const gradient = [[39, 31, 77], [50, 110, 145], [92, 169, 154], [247, 221, 115]];
const grey = [[25, 25, 25], [240, 240, 240]];
const directions = [[35, 102, 150], [130, 198, 220], [245, 221, 132], [125, 59, 96], [35, 102, 150]];
const visibleColour = [245, 206, 90];
const hiddenColour = [42, 81, 120];
const scales = {
  Elevation: [gradient, ['170 m', '500 m']], Slope: [gradient, ['0°', '25°']],
  Aspect: [directions, ['North 0°', 'E', 'S', 'W', '360°']], Hillshade: [grey, ['0 dark', '1 bright']],
};
const captions = {
  Elevation: 'The white line on the map follows water downhill from your cell. The nine heights show how it picks the first step: the neighbour with the largest drop for each metre of travel.',
  Slope: 'The wedge has the real angle of the ground at your cell, and its high side is to the left when the ground falls to the east. It comes from the nine heights beside it.',
  Aspect: 'The arrow points straight downhill at your cell. The compass colours on the map show the same direction for every cell.',
  Hillshade: 'The drawing shows the angle between the arrow out of the ground and the arrow toward the sun. A smaller angle gives a brighter cell.',
  Viewshed: 'The section runs along the white line, from your observer to the east edge of the map. The target is the ground at that edge. The section is as wide as the whole map.',
};
const traits = Array.from(dem, (_, i) => terrainAt(dem, size, size, i % size, Math.floor(i / size), cellMetres));

function colourAt(mode, visibility, x, y) {
  const i = y * size + x; const point = traits[i];
  if (visibility) return visibility[i] ? visibleColour : (x + y) % 4 === 0 ? [80, 114, 147] : hiddenColour;
  if (mode === 'Elevation') return interpolatePalette(gradient, (dem[i] - 170) / 330);
  if (!point || (mode === 'Aspect' && point.aspect === null)) return [110, 110, 110];
  if (mode === 'Slope') return interpolatePalette(gradient, point.slope / 25);
  if (mode === 'Aspect') return interpolatePalette(directions, point.aspect / 360);
  return interpolatePalette(grey, point.shade);
}

/** Nine heights around the chosen cell, and what the chosen layer makes of them. */
function Window({ mode, col, row, point, flow }) {
  const words = !point ? 'This cell is on the edge of the map, so some neighbours are missing.' : `Heights around the cell. Slope ${show(point.slope, 1, '°')}, downhill toward ${show(point.aspect ?? 0, 0, '°')}.`;
  return <Drawing height={230} maxWidth={330} label={words}>{width => {
    const cell = Math.min(56, (width - 106) / 3); const left = 8; const top = 34; const px = width - 48; const py = top + 1.5 * cell;
    const at = (dx, dy) => dem[(row + dy) * size + col + dx];
    const angle = point && point.aspect !== null ? point.aspect * Math.PI / 180 : null;
    const uphill = angle !== null && Math.sin(angle) > 0 ? -1 : 1;
    const incidence = point ? Math.acos(Math.min(1, point.shade)) : 0;
    return <>
      <Mark x={left + 1.5 * cell} y={22}>heights (m), north at top</Mark>
      <Cells x={left} y={top} cols={3} rows={3} size={cell} fill={(a, b) => col + a - 1 < 0 || col + a - 1 >= size || row + b - 1 < 0 || row + b - 1 >= size ? null : [tone.land, a === 1 && b === 1 ? 0.4 : 0.12]} text={(a, b) => col + a - 1 < 0 || col + a - 1 >= size || row + b - 1 < 0 || row + b - 1 >= size ? '×' : show(at(a - 1, b - 1), 1)} />
      {!point && <><Mark x={px} y={py - 6}>edge:</Mark><Mark x={px} y={py + 11}>no result</Mark></>}
      {point && mode === 'Elevation' && flow && <><path d={`M${left + (1 + flow.dx) * cell} ${top + (1 + flow.dy) * cell}h${cell}v${cell}h${-cell}Z`} fill="none" stroke={tone.object} strokeWidth="3.4" /><Arrow x1={px - 26 * flow.dx} y1={py - 26 * flow.dy} x2={px + 26 * flow.dx} y2={py + 26 * flow.dy} color={tone.object} width={3} /><Mark x={px} y={py + 54} color={tone.object}>water goes</Mark><Mark x={px} y={py + 71} color={tone.object}>this way</Mark></>}
      {point && mode === 'Elevation' && !flow && <><Mark x={px} y={py - 6}>a hollow:</Mark><Mark x={px} y={py + 11}>water stays</Mark></>}
      {point && mode === 'Slope' && <><path d={`M${px - 40 * uphill} ${py + 20}h${80 * uphill}v${-80 * Math.tan(point.slope * Math.PI / 180)}Z`} fill={tone.land} fillOpacity=".25" stroke={tone.land} strokeWidth="2.6" strokeLinejoin="round" /><Label x={px} y={py + 44} size={15} mono>{show(point.slope, 1, '°')}</Label></>}
      {point && mode === 'Aspect' && angle !== null && <><circle cx={px} cy={py} r="32" fill="none" stroke={tone.frame} strokeWidth="1.6" /><Mark x={px} y={py - 40}>N</Mark><Arrow x1={px} y1={py} x2={px + 29 * Math.sin(angle)} y2={py - 29 * Math.cos(angle)} color={tone.object} width={3} /><Label x={px} y={py + 56} size={15} mono>{show(point.aspect, 0, '°')}</Label></>}
      {point && mode === 'Hillshade' && <><path d={`M${px - 38} ${py + 24}H${px + 38}`} stroke={tone.land} strokeWidth="3" /><Arrow x1={px} y1={py + 24} x2={px} y2={py - 32} color={tone.object} width={2.4} /><Arrow x1={px} y1={py + 24} x2={px - 54 * Math.sin(incidence)} y2={py + 24 - 54 * Math.cos(incidence)} color={tone.limit} width={2.4} /><Mark x={px + 6} y={py - 38} color={tone.object}>out</Mark><Mark x={px - 26} y={py + 42} color={tone.limit}>sun</Mark><rect x={px - 20} y={py + 54} width="40" height="18" fill={`rgb(${interpolatePalette(grey, point.shade).map(Math.round).join(',')})`} stroke={tone.frame} /></>}
      <Note x={left + 1.5 * cell} y={top + 3 * cell + 20}>30 m from cell to cell</Note>
    </>;
  }}</Drawing>;
}

// One frame for every observer: the whole map from west to east, and every height plus the tallest mast.
const mapWidth = (size - 1) * cellMetres / 1000;
const [low, high] = [100, 600];
function Section({ profile, clearance, blocked }) {
  const distance = profile.at(-1).distance / 1000;
  const west = mapWidth - distance;
  if (!distance) return <Drawing height={230} maxWidth={520} label="The observer stands on the east edge.">{width => <><Mark x={width / 2} y={104}>The observer is on the east edge.</Mark><Mark x={width / 2} y={124}>Move west to see a section.</Mark></>}</Drawing>;
  return <Drawing height={230} maxWidth={520} label={`Section to the east edge. The target is ${blocked ? 'hidden' : 'visible'}${clearance ? ` and the smallest clearance is ${show(clearance.value, 1)} metres` : ''}.`}>{width => <FigurePlot x={46} y={34} w={width - 62} h={150} xDomain={[0, mapWidth]} yDomain={[low, high]} xTicks={[0, 1, 2, 3]} yTicks={[100, 200, 300, 400, 500, 600]} xLabel="km from the west edge" yLabel="Height (m)">{(across, py) => { const px = value => across(west + value);
    const land = profile.map(point => [px(point.distance / 1000), py(point.terrain)]); const start = profile[0]; const end = profile.at(-1);
    const worst = clearance && profile.find(point => point.distance === clearance.distance);
    return <><path d={`M${land.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')}V${py(low)}H${px(0)}Z`} fill={tone.land} fillOpacity=".2" /><Curve points={profile.map(p => [p.distance / 1000, p.terrain])} px={px} py={py} tone={tone.land} width={2.8} />
      <path d={`M${px(0)} ${py(start.terrain)}V${py(start.sight)}`} stroke={c.ink} strokeWidth="3.4" /><path d={`M${px(0)} ${py(start.sight)}L${px(distance)} ${py(end.sight)}`} stroke={tone.signal} strokeWidth="2.4" strokeDasharray="7 4" /><circle cx={px(0)} cy={py(start.sight)} r="4.5" fill={tone.signal} /><circle cx={px(distance)} cy={py(end.sight)} r="5" fill={tone.object} />
      {worst && blocked && <><path d={`M${px(worst.distance / 1000)} ${py(worst.terrain)}V${py(worst.sight)}`} stroke={tone.fault} strokeWidth="3.4" /><circle cx={px(worst.distance / 1000)} cy={py(worst.terrain)} r="5" fill={tone.fault} /></>}</>;
  }}</FigurePlot>}</Drawing>;
}

export default function TerrainLab({ initialMode = 'Elevation' }) {
  const [mode, setMode] = useState(initialMode);
  const [col, setCol] = useState(44);
  const [row, setRow] = useState(54);
  const [height, setHeight] = useState(12);
  const viewing = mode === 'Viewshed';
  const visibility = useMemo(() => viewing ? viewshed(dem, size, size, col, row, height, cellMetres) : null, [viewing, col, row, height]);
  const draw = useCallback((x, y) => colourAt(mode, visibility, x, y), [mode, visibility]);
  const profile = profileToEast(dem, size, col, row, height, cellMetres);
  const clearance = minimumClearance(profile);
  const point = traits[row * size + col];
  const flow = steepestNeighbour(dem, size, size, col, row, cellMetres);
  const blocked = visibility ? !visibility[row * size + size - 1] : false;
  const path = mode === 'Elevation' ? flowPath(dem, size, size, col, row, cellMetres) : [];
  const line = viewing ? `M${col + 0.5} ${row + 0.5}H${size}` : 'M' + path.map(([x, y]) => `${x + 0.5} ${y + 0.5}`).join('L');
  const seen = visibility?.reduce((sum, value) => sum + value, 0);
  return <Lab caption={captions[mode]}>
    <Select name="Map layer" value={mode} onChange={setMode} options={modes.map(value => [value, value])} />
    <StagePair>
      <PlotStage formula={mode + ', north at top'}>
        <MapProbe size={size} col={col} row={row} draw={draw} label={`${mode} map of Cascade Basin with north at the top. The cross marks column ${col}, row ${row}.`} onSelect={(x, y) => { setCol(x); setRow(y); }}
          overlay={(viewing ? col < size - 1 : path.length > 1) && <><path d={line} fill="none" stroke="black" strokeWidth="2.2" /><path d={line} fill="none" stroke="white" strokeWidth="1.1" /></>} />
        <Key>{viewing ? <Legend items={[['Visible', `rgb(${visibleColour.join(',')})`], ['Hidden, striped', `rgb(${hiddenColour.join(',')})`]]} /> : <Colorbar palette={scales[mode][0]} labels={scales[mode][1]} />}</Key>
      </PlotStage>
      {viewing
        ? <PlotStage formula="Section to the east edge" status={blocked ? 'target hidden' : 'target visible'} tone={blocked ? 'warning' : 'primary'}><Section profile={profile} clearance={clearance} blocked={blocked} /><Key><Legend items={[['Ground', tone.land], ['Line of sight', tone.signal, 'dashed'], ...(blocked ? [['Ground above the line', tone.fault]] : [])]} /></Key></PlotStage>
        : <PlotStage formula="Around your cell"><Window mode={mode} col={col} row={row} point={point} flow={flow} /></PlotStage>}
    </StagePair>
    <CellSliders title={viewing ? 'Place the observer' : 'Choose a cell'} size={size} col={col} row={row} onCol={setCol} onRow={setRow} />
    {viewing && <ControlGroup title="Observer"><Slider name="Observer height" value={height} min={2} max={50} onChange={setHeight} format={value => value + ' m'} /></ControlGroup>}
    <Metrics items={viewing ? [
      ['Observer ground', show(dem[row * size + col], 1, 'm')], ['Visible cells', `${seen} of ${dem.length}`], ['East edge', blocked ? 'Hidden' : 'Visible'],
      ['Smallest clearance', clearance ? show(clearance.value, 1, 'm') : 'No ground between'],
    ] : [
      ['Height', show(dem[row * size + col], 1, 'm')], ['Slope', point ? show(point.slope, 1, '°') : 'No full window'],
      ['Aspect', point ? (point.aspect === null ? 'Undefined' : show(point.aspect, 1, '°') + ' from north') : 'No full window'], ['Hillshade', point ? show(point.shade, 2) : 'No full window'],
      ['Steepest drop', flow ? show(flow.rate, 3, 'm per m') : point ? 'None' : 'No full window'],
    ]} />
  </Lab>;
}
