import React, { useState } from 'react';
import { areaEstimate } from './accuracy-model.js';
import { c, ControlGroup, Drawing, FigurePlot, Lab, Legend, Mark, Metrics, PlotStage, show, Slider, StagePair, tone } from './LabParts.jsx';

const total = 1000;
const percent = value => value + '%';

export default function AccuracyLab() {
  const [mapped, setMapped] = useState(100);
  const [confirmed, setConfirmed] = useState(80);
  const [missed, setMissed] = useState(5);
  const result = areaEstimate({ mapped, total, confirmed: confirmed / 100, missed: missed / 100 });
  return <Lab caption="Each upright strip is one part of the map, and its width is its area. The filled part is the share that the independent check found to be cleared, so filled area on the page stands for cleared area on the ground.">
    <StagePair>
      <PlotStage formula="Checked share × area"><Drawing height={270} maxWidth={480} label={`${show(result.found, 0)} square kilometres were found and ${show(result.overlooked, 0)} were missed.`}>{width => <FigurePlot x={50} y={34} w={width - 66} h={180} xDomain={[0, total]} yDomain={[0, 1]} xTicks={[0, 500, 1000]} yTicks={[[0, '0%'], [0.5, '50%'], [1, '100%']]} xLabel="Map area (km²)" yLabel="Share cleared in the check">{(px, py) => <>
        <rect x={px(0)} y={py(1)} width={px(mapped) - px(0)} height={py(0) - py(1)} fill={tone.fault} fillOpacity=".12" /><rect x={px(mapped)} y={py(1)} width={px(total) - px(mapped)} height={py(0) - py(1)} fill={tone.land} fillOpacity=".12" />
        <rect x={px(0)} y={py(confirmed / 100)} width={px(mapped) - px(0)} height={py(0) - py(confirmed / 100)} fill={tone.fault} fillOpacity=".65" /><rect x={px(mapped)} y={py(missed / 100)} width={px(total) - px(mapped)} height={py(0) - py(missed / 100)} fill={tone.derived} fillOpacity=".65" /><path d={`M${px(mapped)} ${py(1)}V${py(0)}`} stroke={c.ink} strokeWidth="2" />
        <Mark x={px((mapped + total) / 2)} y={py(0.72)} color={tone.land}>mapped stable</Mark></>}</FigurePlot>}</Drawing></PlotStage>
      <PlotStage formula="Map against best estimate"><Drawing height={270} maxWidth={480} label={`The map says ${mapped} square kilometres. The estimate is ${show(result.area, 0)}.`}>{width => { const top = 540; return <FigurePlot x={50} y={34} w={width - 66} h={180} xDomain={[0, 2]} yDomain={[0, top]} xTicks={[[0.5, 'map'], [1.5, 'estimate']]} yTicks={[0, 200, 400]} yLabel="Cleared area (km²)">{(px, py) => { const bar = (x, from, to, color, opacity) => <rect x={px(x - 0.28)} y={py(to)} width={px(0.56) - px(0)} height={Math.max(0, py(from) - py(to))} fill={color} fillOpacity={opacity} stroke={color} strokeWidth="1.4" />; return <>
        {bar(0.5, 0, result.found, tone.fault, 0.6)}{bar(0.5, result.found, mapped, tone.fault, 0.12)}{bar(1.5, 0, result.found, tone.fault, 0.6)}{bar(1.5, result.found, result.area, tone.derived, 0.6)}<Mark x={px(0.5)} y={py(mapped) - 8}>{show(mapped, 0)}</Mark><Mark x={px(1.5)} y={py(result.area) - 8}>{show(result.area, 0)}</Mark></>; }}</FigurePlot>; }}</Drawing></PlotStage>
    </StagePair>
    <Legend items={[['Found by the map', tone.fault], ['Missed by the map', tone.derived], ['Mapped by mistake, pale', tone.fault, 'band']]} />
    <ControlGroup title="Map and check">
      <Slider name="Mapped as cleared" value={mapped} min={20} max={400} step={20} format={value => value + ' km²'} onChange={setMapped} />
      <Slider name="Mapped clearing confirmed" value={confirmed} min={0} max={100} step={5} format={percent} onChange={setConfirmed} />
      <Slider name="Mapped stable but really cleared" value={missed} min={0} max={20} step={1} format={percent} onChange={setMissed} />
    </ControlGroup>
    <Metrics items={[['Estimated cleared area', show(result.area, 0, 'km²')], ['Found by the map', show(result.found, 0, 'km²')], ['Missed by the map', show(result.overlooked, 0, 'km²')], ['User’s accuracy', show(100 * result.users, 0, '%')], ['Producer’s accuracy', result.producers === null ? 'Undefined' : show(100 * result.producers, 0, '%')]]} />
  </Lab>;
}
