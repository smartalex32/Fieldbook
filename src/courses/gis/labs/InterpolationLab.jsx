import React, { useState } from 'react';
import { area, estimateRain, rainGauges } from './interpolation-model.js';
import { ControlGroup, Drawing, FigurePlot, Gauge, inUnit, Lab, Label, Mark, Metrics, PlotStage, Select, show, Slider, StagePair, tone } from './LabParts.jsx';

const [cols, rows] = [20, 16];
const cells = Array.from({ length: cols * rows }, (_, k) => [(k % cols + 0.5) * area.width / cols, (Math.floor(k / cols) + 0.5) * area.height / rows]);
const average = rainGauges.reduce((sum, gauge) => sum + gauge.rain, 0) / rainGauges.length;
const shade = rain => 0.06 + 0.7 * (rain - 9) / 21;

export default function InterpolationLab() {
  const [east, setEast] = useState(5);
  const [north, setNorth] = useState(5);
  const [power, setPower] = useState(2);
  const [held, setHeld] = useState('');
  const gauge = rainGauges.find(({ id }) => id === held);
  const [x, y] = gauge ? [gauge.x, gauge.y] : [east, area.height - north];
  const { rain, shares } = estimateRain(x, y, power, held);
  const misses = rainGauges.map(g => Math.abs(estimateRain(g.x, g.y, power, g.id).rain - g.rain));
  return <Lab caption="A stronger colour means a higher estimate. The diamond is the point you ask about, and a thicker line means that a gauge has more say there. When you leave a gauge out, the map is drawn without it, so you can compare the estimate with its real reading.">
    <StagePair>
      <PlotStage formula="Estimated rain" status={show(rain, 1, 'mm')}><Drawing height={width => 60 + (width - 30) * 0.8} maxWidth={440} label={`Map of estimated rain. The estimate at the diamond is ${show(rain, 1)} millimetres.`}>{width => { const s = (width - 30) / area.width; const at = (a, b) => [15 + a * s, 14 + b * s]; const [u, v] = at(x, y); const cell = s * area.width / cols; return <>
        {cells.map(([a, b]) => { const [p, q] = at(a, b); return <rect key={a + ':' + b} x={p - cell / 2} y={q - cell / 2} width={cell + 0.4} height={cell + 0.4} fill={tone.derived} fillOpacity={shade(estimateRain(a, b, power, held).rain)} />; })}
        <rect x="15" y="14" width={width - 30} height={(width - 30) * 0.8} fill="none" stroke={tone.frame} strokeWidth="1.8" />
        {shares.map(({ id, share, ...g }) => { const [p, q] = at(g.x, g.y); return share > 0.005 && <path key={id} d={`M${p} ${q}L${u} ${v}`} stroke={tone.object} strokeWidth={1 + 9 * share} strokeOpacity=".75" />; })}
        {rainGauges.map(g => { const [p, q] = at(g.x, g.y); const out = g.id === held; return <g key={g.id}><Gauge x={p} y={q} r={6} open={out} color={out ? tone.fault : tone.object} /><Mark x={Math.max(26, Math.min(width - 26, p))} y={g.y < 3 ? q - 11 : q + 21} color={out ? tone.fault : undefined}>{`${g.id} ${g.rain}`}</Mark></g>; })}
        <path d={`M${u} ${v - 9}l9 9l-9 9l-9 -9z`} fill={tone.derived} stroke="var(--plot)" strokeWidth="2" /><Mark x={width / 2} y={36 + (width - 30) * 0.8}>10 km across, readings in mm</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="How much each gauge counts"><Drawing height={250} maxWidth={440} label={shares.map(({ id, share }) => `${id} ${show(100 * share, 0)} percent`).join(', ')}>{width => <FigurePlot x={48} y={34} w={width - 62} h={160} xDomain={[0.4, 6.6]} yDomain={[0, 1.12]} xTicks={rainGauges.map(({ id }, i) => [i + 1, id])} yTicks={[[0, '0%'], [0.5, '50%'], [1, '100%']]} xLabel="Gauge" yLabel="Share of the estimate">{(px, py) => rainGauges.map(({ id }, i) => { const share = shares.find(item => item.id === id)?.share; return share === undefined
        ? <Mark key={id} x={px(i + 1)} y={py(0) - 8} color={tone.fault}>out</Mark>
        : <g key={id}><rect x={px(i + 0.7)} y={py(share)} width={px(0.6) - px(0)} height={Math.max(1.5, py(0) - py(share))} fill={tone.object} fillOpacity=".5" stroke={tone.object} strokeWidth="1.6" /><Label x={px(i + 1)} y={py(share) - 7} size={13} mono>{show(100 * share, 0)}</Label></g>; })}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Weighting rule"><Slider name="Power p" value={power} min={0.5} max={6} step={0.5} format={value => value.toFixed(1)} onChange={setPower} /></ControlGroup>
    <Select name="Estimate at" value={held} onChange={setHeld} options={[['', 'A free point'], ...rainGauges.map(({ id }) => [id, `Gauge ${id}, left out`])]} />
    {!gauge && <ControlGroup title="Free point">
      <Slider name="Kilometres east" value={east} min={0} max={10} step={0.5} format={inUnit('km', 1)} onChange={setEast} />
      <Slider name="Kilometres north" value={north} min={0} max={8} step={0.5} format={inUnit('km', 1)} onChange={setNorth} />
    </ControlGroup>}
    <Metrics items={[['Estimate', show(rain, 1, 'mm')], ['Plain average of all six', show(average, 1, 'mm')], ...(gauge ? [['Reading left out', show(gauge.rain, 1, 'mm')], ['Estimate minus reading', show(rain - gauge.rain, 1, 'mm')]] : []), ['Typical miss, each gauge left out in turn', show(misses.reduce((a, b) => a + b, 0) / misses.length, 1, 'mm')]]} />
  </Lab>;
}
