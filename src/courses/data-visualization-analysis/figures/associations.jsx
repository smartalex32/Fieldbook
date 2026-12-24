import React from 'react';
import { Arrow, c, Cross, Label } from '../../../components/lab/SystemFigure.jsx';
import { fitLine, shadeContrast, windGroups } from '../labs/models.js';
import { Chart, Line, Lines, Mark, Note, terrainTone, tone, Verdict } from '../parts.jsx';
import { observations } from '../study/cedar-basin.js';

const observed = shadeContrast(0.2);
const fitted = (points, [from, to]) => {
  const { slope, intercept } = fitLine(points);
  return [[from, intercept + slope * from], [to, intercept + slope * to]];
};

function MixOfPlaces() {
  const row = (y, name, shape, ridge, meanC) => <g>
    <Mark x={18} y={y} shape={shape} r={7} tone={c.ink} /><Label x={34} y={y + 5} anchor="start" weight={700}>{name}</Label>
    {Array.from({ length: 10 }, (_, index) => <rect key={index} x={100 + index * 20} y={y - 9} width="18" height="18" rx="2" fill={index < 10 - ridge ? tone.valley : tone.ridge} fillOpacity=".6" />)}
    <Arrow x1={304} y1={y} x2={326} y2={y} color={c.axis} /><Label x={362} y={y + 5} weight={700}>{meanC} °C</Label>
  </g>;
  return <>
    <Note x={362} y={20} tone={c.muted}>mean</Note>
    {row(48, 'Open', 'ring', 2, observed.pooled.open.toFixed(0))}{row(98, 'Shaded', 'diamond', 8, observed.pooled.shade.toFixed(0))}
    <rect x="100" y="126" width="14" height="14" rx="2" fill={tone.valley} fillOpacity=".6" /><Note x={120} y={138} anchor="start">cool valley</Note>
    <rect x="214" y="126" width="14" height="14" rx="2" fill={tone.ridge} fillOpacity=".6" /><Note x={234} y={138} anchor="start">hot ridge</Note>
  </>;
}

function LikeWithLike() {
  return <Chart x={78} y={22} w={300} h={116} xDomain={[12, 30]} yDomain={[0, 3]} yTicks={[[2, 'Valley'], [1, 'Ridge']]} xTicks={[15, 20, 25, 30]} xTitle="mean temperature (°C)">
    {(px, py) => ['valley', 'ridge'].map((terrain, index) => {
      const { open, shade } = observed[terrain];
      const y = py(2 - index);
      return <g key={terrain}><Arrow x1={px(open) - 9} y1={y} x2={px(shade) + 11} y2={y} color={tone[terrain]} /><Mark x={px(open)} y={y} r={7} shape="ring" tone={tone[terrain]} /><Mark x={px(shade)} y={y} r={7} shape="diamond" tone={tone[terrain]} />
        <Note x={px(shade) + 4} y={y - 14} anchor="end">shaded</Note><Note x={px(open) - 6} y={y - 14} anchor="start">open</Note><Note x={px((open + shade) / 2)} y={y + 24} weight={700}>−2 K</Note></g>;
    })}
  </Chart>;
}

function LineAndResiduals() {
  const rows = observations.filter(row => row.quality === 'valid');
  const { slope, intercept } = fitLine(rows.map(row => [row.windMs, row.temperatureC]));
  const shift = row => ['V1', 'V2', 'R1', 'R2'].indexOf(row.station) * 5 - 7.5;
  return <Chart x={44} y={32} w={340} h={156} xDomain={[0.5, 5.5]} yDomain={[16, 27]} yTicks={[16, 20, 24]} xTicks={[1, 2, 3, 4, 5]} xTitle="wind speed (m/s)" yTitle="temperature (°C)">
    {(px, py) => <>
      {rows.map(row => <path key={row.id} d={`M${px(row.windMs) + shift(row)} ${py(row.temperatureC)}V${py(intercept + slope * (row.windMs + shift(row) / 68))}`} stroke={tone.reference} strokeWidth="1.6" />)}
      <Line points={[[0.6, intercept + 0.6 * slope], [5.4, intercept + 5.4 * slope]]} px={px} py={py} tone={tone.model} width={2.8} />
      {rows.map(row => <Mark key={row.id} x={px(row.windMs) + shift(row)} y={py(row.temperatureC)} r={4.4} />)}
      <Note x={px(0.7)} y={py(24.6)} anchor="start" tone={tone.model}>slope: +{slope.toFixed(1)} K per m/s</Note><Note x={px(4.4)} y={py(18.6)} tone={tone.reference}>residual</Note>
      <path d={`M${px(4) + 2} ${py(19.2)}L${px(4) - 1} ${py(20.8)}`} stroke={tone.reference} strokeWidth="1.2" strokeDasharray="2 3" />
    </>}
  </Chart>;
}

function Leverage() {
  const near = [[1, 21], [1.4, 20.4], [1.8, 20.8], [2.2, 20.1], [2.6, 20.3]];
  const panel = (x, points, title) => <Chart x={x} y={34} w={138} h={120} xDomain={[0, 9]} yDomain={[18, 26]} yTicks={[18, 22, 26]} xTicks={[1, 4, 8]} xTitle="wind (m/s)" yTitle={title}>
    {(px, py) => <><Line points={fitted(points, x < 100 ? [0.5, 3.2] : [0.5, 8.6])} px={px} py={py} tone={tone.model} width={2.8} />{points.map(([wind, value], index) => <Mark key={index} x={px(wind)} y={py(value)} tone={wind > 5 ? tone.stop : tone.data} r={wind > 5 ? 7 : 5} />)}</>}
  </Chart>;
  return <>{panel(40, near, 'five readings (°C)')}{panel(246, [...near, [8, 24.5]], 'one more (°C)')}</>;
}

function TrendReversal() {
  return <Chart x={44} y={32} w={340} h={156} xDomain={[0.5, 7]} yDomain={[15, 28]} yTicks={[16, 20, 24, 28]} xTicks={[1, 3, 5, 7]} xTitle="wind speed (m/s)" yTitle="temperature (°C)">
    {(px, py) => <>
      <Line points={fitted([...windGroups.Valley, ...windGroups.Ridge], [0.8, 6.7])} px={px} py={py} tone={tone.stop} width={2.6} dash="7 5" />
      {Object.entries(windGroups).map(([terrain, points]) => <g key={terrain}><Line points={fitted(points, [points[0][0] - 0.2, points[5][0] + 0.2])} px={px} py={py} tone={terrainTone[terrain]} width={2.8} />{points.map(([wind, value]) => <Mark key={wind} x={px(wind)} y={py(value)} tone={terrainTone[terrain]} />)}</g>)}
      <Note x={px(2.2)} y={py(15.6)} tone={tone.valley}>valley: falls</Note><Note x={px(5.9)} y={py(27)} tone={tone.ridge}>ridge: falls</Note><Note x={px(1.1)} y={py(23)} anchor="start" tone={tone.stop}>all together: rises</Note>
    </>}
  </Chart>;
}

function TerrainBehindBoth() {
  const box = (x, y, name, note, colour) => <g><rect x={x - 62} y={y - 22} width="124" height="44" rx="7" fill={colour} fillOpacity=".12" stroke={colour} strokeWidth="1.8" /><Label x={x} y={y - 2} weight={700}>{name}</Label><Note x={x} y={y + 14} tone={c.muted}>{note}</Note></g>;
  return <>
    <Arrow x1={158} y1={52} x2={104} y2={114} color={tone.ridge} width={2.6} /><Arrow x1={242} y1={52} x2={296} y2={114} color={tone.ridge} width={2.6} />
    <Lines x={118} y={72} anchor="end" lines={['shade was built', 'on hot ridges']} /><Lines x={282} y={72} anchor="start" lines={['ridges are', 'warmer']} />
    <Arrow x1={142} y1={138} x2={258} y2={138} color={c.axis} dashed="6 5" /><Note x={200} y={128}>does it cool?</Note>
    {box(200, 30, 'Terrain', 'the confounder', tone.ridge)}{box(76, 138, 'Shade', 'yes or no', c.axis)}{box(324, 138, 'Temperature', 'what you measure', c.axis)}
  </>;
}

function CauseOrStep() {
  const box = (x, y, w, name, colour = c.axis) => <g><rect x={x - w / 2} y={y - 15} width={w} height="30" rx="6" fill={colour} fillOpacity=".12" stroke={colour} strokeWidth="1.8" /><Label x={x} y={y + 5} weight={700}>{name}</Label></g>;
  return <>
    <Verdict>Adjust for terrain</Verdict><Verdict x={212} bad>Do not adjust for this</Verdict>
    <Arrow x1={82} y1={71} x2={52} y2={125} color={tone.ridge} width={2.6} /><Arrow x1={112} y1={71} x2={142} y2={125} color={tone.ridge} width={2.6} />
    {box(97, 54, 76, 'Terrain', tone.ridge)}{box(44, 144, 66, 'Shade')}{box(150, 144, 78, 'Air')}<Arrow x1={79} y1={144} x2={108} y2={144} color={c.ink} width={2.6} />
    <Arrow x1={302} y1={65} x2={302} y2={81} color={c.ink} width={2.6} /><Arrow x1={302} y1={117} x2={302} y2={127} color={tone.stop} width={2.6} />
    {box(302, 48, 78, 'Shade')}{box(302, 100, 78, 'Ground', tone.stop)}{box(302, 146, 78, 'Air')}<Cross x={362} y={100} size={7} />
    <Lines x={97} y={184} lines={['Terrain changes both, so', 'compare within one terrain.']} /><Lines x={302} y={184} lines={['Shade cools the air this way.', 'Hold the ground fixed and', 'that cooling disappears.']} tone={tone.stop} />
  </>;
}

function NoOverlap() {
  const shaded = [[1, 19], [1.4, 18.6], [1.9, 18.7], [2.4, 18.1], [2.8, 18]];
  const open = [[4.2, 21.5], [4.7, 21.2], [5.2, 21.3], [5.8, 20.5], [6.3, 20.4]];
  return <Chart x={44} y={32} w={340} h={140} xDomain={[0.5, 7]} yDomain={[15, 25]} yTicks={[16, 20, 24]} xTicks={[1, 3, 5, 7]} xTitle="wind speed (m/s)" yTitle="temperature (°C)">
    {(px, py, box) => <>
      <rect x={px(3)} y={box.top} width={px(4) - px(3)} height={box.bottom - box.top} fill={tone.stop} fillOpacity=".08" />
      <Line points={fitted(shaded, [2.8, 6.8])} px={px} py={py} tone={tone.stop} width={2} dash="5 5" /><Line points={fitted(open, [0.7, 4.2])} px={px} py={py} tone={tone.stop} width={2} dash="5 5" />
      <Line points={fitted(shaded, [0.9, 2.9])} px={px} py={py} tone={tone.model} width={2.8} /><Line points={fitted(open, [4.1, 6.4])} px={px} py={py} tone={tone.model} width={2.8} />
      {shaded.map(([wind, value]) => <Mark key={wind} x={px(wind)} y={py(value)} shape="diamond" r={4.6} />)}{open.map(([wind, value]) => <Mark key={wind} x={px(wind)} y={py(value)} shape="ring" />)}
      <Note x={px(1.6)} y={py(16.4)}>shaded</Note><Note x={px(5.6)} y={py(22.6)}>open</Note><Lines x={px(3.5)} y={py(24.4)} lines={['nobody', 'here']} tone={tone.stop} />
    </>}
  </Chart>;
}

export default {
  'mix-of-places': [152, MixOfPlaces], 'like-with-like': [180, LikeWithLike],
  'regression-and-confounding': [230, LineAndResiduals], leverage: [196, Leverage], 'trend-reversal': [230, TrendReversal], 'terrain-behind-both': [172, TerrainBehindBoth], 'cause-or-step': [226, CauseOrStep], 'no-overlap': [214, NoOverlap],
};
