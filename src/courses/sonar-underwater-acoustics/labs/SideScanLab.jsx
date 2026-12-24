import React, { useCallback, useState } from 'react';
import { Bed, c, ControlGroup, Drawing, Guide, interpolatePalette, inUnit, Key, Lab, Legend, Mark, Metrics, PlotStage, Raster, show, Slider, Span, StagePair, tone, Towfish } from './LabParts.jsx';
import { seededRandom } from './models.js';
import { returnStrength, sideScan } from './side-scan-model.js';

const palette = [[10, 14, 20], [92, 62, 28], [196, 142, 66], [255, 226, 150]];
const [columns, rowCount] = [140, 60];
const next = seededRandom(5);
const speckle = Array.from({ length: columns * rowCount }, next);
const [reach, deepest] = [70, 80];

export function ShadowLab() {
  const [altitude, setAltitude] = useState(12);
  const [range, setRange] = useState(18);
  const [height, setHeight] = useState(3);
  const { shadowEnd, shadowLength, firstEcho, topSlant, baseSlant, endSlant } = sideScan({ altitude, range, height });
  const draw = useCallback((col, row) => interpolatePalette(palette, returnStrength({ altitude, range, height, slant: (col + 0.5) * deepest / columns, present: row > 21 && row < 39, speckle: speckle[row * columns + col] })), [altitude, range, height]);
  const cut = shadowEnd > reach;
  const strip = { display: 'flex', justifyContent: 'space-between', gap: 8, padding: '6px 10px', fontSize: 14, fontWeight: 600 };
  return <Lab caption="The section shows the towfish from behind. The ray over the top of the wreck decides where the shadow ends. In the image each row is one ping and time runs across, so the first part stays empty until the sound reaches the bed or the wreck.">
    <StagePair>
      <PlotStage formula="Section through the water"><Drawing height={width => 96 + 30 * (width - 40) / reach} maxWidth={440} label={`Towfish ${altitude} metres up, wreck ${range} metres away and ${show(height, 1)} metres tall. The shadow is ${show(shadowLength, 1)} metres long.`}>{width => { const s = (width - 40) / reach; const bed = 26 + 30 * s; const x = metres => 26 + metres * s; const y = up => bed - up * s; const end = Math.min(reach, shadowEnd); const left = altitude * (1 - end / shadowEnd); return <>
        <rect x="8" y="10" width={width - 16} height={bed - 10} fill={tone.water} fillOpacity=".12" /><Bed points={[[8, bed], [width - 8, bed]]} base={bed + 12} />
        <path d={`M${x(range)} ${bed}V${y(height)}L${x(end)} ${y(left)}V${bed}Z`} fill={tone.fault} fillOpacity=".28" /><path d={`M${x(0)} ${y(altitude)}L${x(end)} ${y(left)}`} stroke={tone.sent} strokeWidth="2.2" /><path d={`M${x(range)} ${bed}V${y(height)}`} stroke={c.ink} strokeWidth="6" />
        <Guide d={`M${x(0)} ${y(altitude)}V${bed}`} /><Towfish x={x(0)} y={y(altitude)} s={0.9} />
        <Span x1={x(0)} y1={bed + 28} x2={x(range)} y2={bed + 28} /><Mark x={16} y={bed + 52} anchor="start">{`${range} m away`}</Mark>{x(end) - x(range) > 14 && <Span x1={x(range)} y1={bed + 28} x2={x(end)} y2={bed + 28} color={tone.fault} />}<Mark x={width - 14} y={bed + 52} anchor="end" color={tone.fault}>{`shadow ${show(shadowLength, 1, 'm')}`}</Mark></>; }}</Drawing><Key><Legend items={[['ray over the top', tone.sent], ['hidden from the sonar', tone.fault, 'band']]} /></Key></PlotStage>
      <PlotStage formula="Side-scan image" status={cut ? 'shadow runs off the section' : undefined}>
        <div style={strip}><span>slanted distance</span><span>80 m</span></div>
        <Raster width={columns} height={rowCount} label={`Image with an empty strip up to ${show(firstEcho, 1)} metres, a strong return near ${show(topSlant, 1)} metres and a shadow after it up to ${show(endSlant, 1)} metres.`} draw={draw} />
        <Drawing height={28} maxWidth={440} label={`First echo at ${show(firstEcho, 1)} metres, wreck at ${show(topSlant, 1)} metres and end of the shadow at ${show(endSlant, 1)} metres.`}>{width => { const x = metres => Math.min(width - 2, metres * width / deepest); return <>
          <path d={`M1 14H${x(firstEcho)}`} stroke={c.muted} strokeWidth="6" /><path d={`M${x(topSlant)} 14H${x(baseSlant)}`} stroke={c.ink} strokeWidth="6" /><path d={`M${x(baseSlant)} 14H${x(endSlant)}`} stroke={tone.fault} strokeWidth="6" /></>; }}</Drawing>
        <Key><Legend items={[['water', c.muted], ['wreck', c.ink], ['shadow', tone.fault]]} /></Key>
      </PlotStage>
    </StagePair>
    <ControlGroup title="Towfish"><Slider name="Height above the bed" min={6} max={30} value={altitude} onChange={setAltitude} format={inUnit('m')} /></ControlGroup>
    <ControlGroup title="Wreck"><Slider name="Distance along the bed" min={5} max={35} value={range} onChange={setRange} format={inUnit('m')} /><Slider name="Height of the wreck" min={0.5} max={5} step={0.5} value={height} onChange={setHeight} format={inUnit('m', 1)} /></ControlGroup>
    <Metrics items={[['Shadow on the bed', show(shadowLength, 1, 'm')], ['Shadow in the image', show(endSlant - baseSlant, 1, 'm')], ['Height worked out from the shadow', show(altitude * shadowLength / shadowEnd, 1, 'm')]]} />
  </Lab>;
}
