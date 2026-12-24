import React, { useState } from 'react';
import { Cells, ControlGroup, Drawing, Lab, Label, Metrics, PlotStage, Select, show, Slider, StagePair, tone } from './LabParts.jsx';
import { alerts, zoneGrid, zoneMeans } from './zoning-model.js';

const hot = 3;
const sizes = [1, 2, 3, 4, 6];
const overall = alerts.reduce((sum, value) => sum + value, 0) / alerts.length;

export default function ZoningLab() {
  const [size, setSize] = useState(3);
  const [shift, setShift] = useState(0);
  const zones = zoneMeans(size, shift);
  const highest = Math.max(...zones.map(zone => zone.mean));
  const flagged = zones.filter(zone => zone.mean >= hot);
  const outline = (zone, at, cell) => `M${at(zone.col)} ${at(zone.row)}h${zone.width * cell}v${zone.height * cell}h${-zone.width * cell}Z`;
  const picture = body => <Drawing height={width => Math.min(380, width) - 8} maxWidth={380} label={`Zones of ${size} by ${size} cells, moved by ${shift}. ${flagged.length} count as hot spots.`}>{width => { const cell = (width - 20) / zoneGrid; return body(cell, k => 10 + k * cell); }}</Drawing>;
  return <Lab caption={`The alert counts never change. Only the violet zone boundaries move. A zone counts as a hot spot when its mean is ${hot} alerts or more in each cell, and it gets a heavy red outline. Zones at the edge of the map are cut off and hold fewer cells.`}>
    <StagePair>
      <PlotStage formula="Alerts in each cell">{picture((cell, at) => <><Cells x={10} y={10} cols={zoneGrid} rows={zoneGrid} size={cell} fill={(col, row) => alerts[row * zoneGrid + col] ? [tone.fault, 0.07 * alerts[row * zoneGrid + col]] : null} text={(col, row) => alerts[row * zoneGrid + col] || undefined} />{zones.map(zone => <path key={zone.col + ':' + zone.row} d={outline(zone, at, cell)} fill="none" stroke={tone.derived} strokeWidth="2.6" />)}</>)}</PlotStage>
      <PlotStage formula="Mean of each zone" status={flagged.length ? `${flagged.length} hot ${flagged.length === 1 ? 'zone' : 'zones'}` : 'no hot zones'} tone={flagged.length ? 'warning' : 'primary'}>{picture((cell, at) => <>{zones.map(zone => <path key={zone.col + ':' + zone.row} d={outline(zone, at, cell)} fill={tone.fault} fillOpacity={0.07 * zone.mean} stroke={tone.derived} strokeWidth="1.8" />)}{flagged.map(zone => <path key={'f' + zone.col + ':' + zone.row} d={outline(zone, at, cell)} fill="none" stroke={tone.fault} strokeWidth="4" />)}
        {zones.map(zone => { const [x, y] = [at(zone.col + zone.width / 2), at(zone.row + zone.height / 2)]; const single = zone.width * zone.height === 1; const upright = zone.width === 1 && !single && cell < 26;
          // The mean of a single cell is its own whole number. A narrow strip has its number turned on its side.
          return <g key={'t' + zone.col + ':' + zone.row} transform={upright ? `rotate(-90 ${x} ${y})` : undefined}><Label x={x} y={y + 4.5} size={13} mono strokeWidth={0}>{show(zone.mean, single ? 0 : 1)}</Label></g>; })}</>)}</PlotStage>
    </StagePair>
    <Select name="Zone size" value={size} onChange={value => { setSize(Number(value)); setShift(old => Math.min(old, Number(value) - 1)); }} options={sizes.map(value => [value, `${value} by ${value} ${value === 1 ? 'cell' : 'cells'}`])} />
    {size > 1 && <ControlGroup title="Boundaries"><Slider name="Move boundaries" value={shift} min={0} max={size - 1} format={value => `${value} ${value === 1 ? 'cell' : 'cells'}`} onChange={setShift} /></ControlGroup>}
    <Metrics items={[['Highest zone mean', show(highest, 2)], ['Hot spots', flagged.length], ['Zones', zones.length], ['Mean of all cells', show(overall, 2)]]} />
  </Lab>;
}
