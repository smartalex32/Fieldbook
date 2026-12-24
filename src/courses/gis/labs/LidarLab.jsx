import React, { useState } from 'react';
import { ControlGroup, Curve, Drawing, FigurePlot, Key, Lab, Ledger, Legend, Mark, Metrics, PlotStage, Select, show, Slider, tone } from './LabParts.jsx';
import { elevationProfile, lidarSpacing, sliceReturns, transects } from './lidar-model.js';

const metres = value => value === null ? 'Unavailable' : show(value, 1, 'm');
const probeX = 64;
const ticks = [0, 25, 50, 75, 100];
const filterWords = { All: 'all returns', First: 'first returns', Last: 'last returns', 'Ground-classified': 'ground returns' };

/** Runs of neighbouring samples that have a value. A gap ends a run. */
function runs(profile, key) {
  const list = [[]];
  for (const point of profile) if (point[key] === null) list.push([]); else list.at(-1).push([point.x, point[key]]);
  return list.filter(run => run.length > 1);
}
const span = points => points.length ? [points[0].x - 1, points.at(-1).x + 1] : null;

export default function LidarLab() {
  const [row, setRow] = useState(10);
  const [filter, setFilter] = useState('All');
  const [mode, setMode] = useState('DTM');
  const points = sliceReturns(row, filter);
  const profile = elevationProfile(row);
  const probe = profile[probeX / lidarSpacing];
  const roof = span(profile.filter(point => point.structure !== null));
  const chm = mode === 'CHM';
  const missing = probe.dtm === null;
  return <Lab caption="Both drawings show the same slice of land, seen from the south. The upright dashed line is the probe at 64 m east. The lower drawing always uses all returns, whatever the filter shows.">
    <PlotStage formula={filterWords[filter]} status={`${row * lidarSpacing} m south`}><Drawing height={270} label={`Point cloud slice with ${points.length} ${filterWords[filter]}.`}>{width => <FigurePlot x={42} y={34} w={width - 58} h={186} xDomain={[-2, 102]} yDomain={[10, 75]} xTicks={ticks} yTicks={[20, 40, 60]} xLabel="Distance east (m)" yLabel="Height (m)">{(px, py) => <>
      <path d={`M${px(probeX)} ${py(75)}V${py(10)}`} stroke={tone.frame} strokeWidth="1.8" strokeDasharray="6 4" />
      {points.map(({ x, z, classification, pulse, number }) => { const [u, v] = [px(x), py(z)]; const key = pulse + '-' + number;
        if (classification === 2) return <circle key={key} cx={u} cy={v} r="2.8" fill={tone.land} />;
        return classification === 6 ? <path key={key} d={`M${u} ${v - 4.4}l4.400 4.400l-4.400 4.400l-4.400 -4.400z`} fill={tone.frame} /> : <rect key={key} x={u - 2.6} y={v - 2.6} width="5.2" height="5.2" fill={tone.object} />; })}</>}</FigurePlot>}</Drawing>
      <Key><Legend items={[['Ground, circles', tone.land, 'dot'], ['Plants, squares', tone.object], ...(roof ? [['Building, diamonds', tone.frame]] : [])]} /></Key></PlotStage>
    <PlotStage formula={chm ? 'CHM: top minus ground, plants only' : 'DTM: the bare ground'} status={missing ? 'gap at 64 m' : undefined} tone="warning"><Drawing height={230} label={mode + ' profile for the selected transect'}>{width => <FigurePlot x={42} y={34} w={width - 58} h={146} xDomain={[-2, 102]} yDomain={chm ? [0, 25] : [10, 60]} xTicks={ticks} yTicks={chm ? [0, 10, 20] : [20, 40, 60]} xLabel="Distance east (m)" yLabel={chm ? 'Height above ground (m)' : 'Ground height (m)'}>{(px, py) => <>
      <path d={`M${px(probeX)} ${py(chm ? 25 : 60)}V${py(chm ? 0 : 10)}`} stroke={tone.frame} strokeWidth="1.8" strokeDasharray="6 4" />
      {chm && roof && <><rect x={px(roof[0])} y={py(25)} width={px(roof[1]) - px(roof[0])} height={py(0) - py(25)} fill={tone.frame} fillOpacity=".2" /><Mark x={px((roof[0] + roof[1]) / 2)} y={py(12)}>roof</Mark></>}
      {runs(profile, chm ? 'chm' : 'dtm').map(run => <Curve key={run[0][0]} points={run} px={px} py={py} tone={chm ? tone.derived : tone.land} width={2.8} />)}
      {missing && <><rect x={px(probeX - 2)} y={py(chm ? 25 : 60)} width={px(4) - px(0)} height={py(0) - py(chm ? 25 : 50)} fill={tone.fault} fillOpacity=".25" /><Mark x={px(probeX - 4)} y={py(chm ? 1.4 : 12)} anchor="end" color={tone.fault}>no ground return</Mark></>}</>}</FigurePlot>}</Drawing></PlotStage>
    <ControlGroup title="Slice"><Slider name="North–south transect" value={row} min={0} max={transects - 1} onChange={setRow} format={value => value * lidarSpacing + ' m south'} /></ControlGroup>
    <Select name="Return filter" value={filter} onChange={setFilter} options={['All', 'First', 'Last', 'Ground-classified'].map(value => [value, value])} />
    <Select name="Derived profile" value={mode} onChange={setMode} options={[['DTM', 'DTM, ground'], ['CHM', 'CHM, plant height']]} />
    <Metrics items={[
      ['Displayed points', points.length], ['Ground returns displayed', points.filter(point => point.classification === 2).length],
      ['DTM at 64 m', metres(probe.dtm)], ['DSM at 64 m', metres(probe.dsm)], ['CHM at 64 m', metres(probe.chm)], ['Structure height at 64 m', metres(probe.structure)],
    ]} />
    <Ledger label="Read transect values" columns={['East (m)', 'Top surface', 'Ground', 'Top', 'Plant height']} rows={profile.map(point => [point.x, point.surfaceClass, metres(point.dtm), metres(point.dsm), metres(point.chm)])} />
  </Lab>;
}
