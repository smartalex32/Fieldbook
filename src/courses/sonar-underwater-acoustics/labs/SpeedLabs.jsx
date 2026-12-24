import React, { useMemo, useState } from 'react';
import { Bed, Boat, c, ControlGroup, Curve, Drawing, FigurePlot, Guide, inUnit, Key, Lab, Legend, Mark, Metrics, PlotStage, Select, show, signed, Slider, Span, StagePair, tone } from './LabParts.jsx';
import { profileSummary, rayFan, rayPresets } from './models.js';

// Fixed speed axes that hold every slider setting, so a change in the water shows as a change in the curve.
const castSpeeds = [1450, 1550];
const raySpeeds = { constant: [1490, 1510], mixed: [1480, 1540], summer: [1450, 1540], duct: [1480, 1540], channel: [1490, 1550] };

const depth = 40;
const stretch = 8;
export function CastLab() {
  const [surfaceTemperature, setSurfaceTemperature] = useState(16);
  const [bottomTemperature, setBottomTemperature] = useState(9);
  const [thermoclineDepth, setThermoclineDepth] = useState(15);
  const [surfaceSalinity, setSurfaceSalinity] = useState(31);
  const { rows, mean, minimum, twoWayTime, nominalDepth, nominalError } = profileSummary({ surfaceTemperature, bottomTemperature, thermoclineDepth, surfaceSalinity, waterDepth: depth });
  const panels = [['T', 'Warmth', '°C', [0, 28], [0, 14, 28], tone.water], ['S', 'Salinity', '', [24, 41], [25, 40], tone.water], ['c', 'Speed', 'm/s', castSpeeds, castSpeeds, tone.derived]];
  return <Lab caption="All panels share one depth scale. The dashed line in the speed panel is the average that gives the correct travel time. The picture of the boat shows what happens if you use 1500 m/s instead. Its depth error is drawn eight times too large.">
    <StagePair>
      <PlotStage formula="What the instrument recorded"><Drawing height={248} maxWidth={440} label={`Temperature falls from ${surfaceTemperature} to ${bottomTemperature} degrees. Sound speed averages ${show(mean, 1)} metres per second.`}>{width => { const w = (width - 34 - 24) / 3; return panels.map(([key, name, unit, domain, ticks, color], k) =>
        <FigurePlot key={key} x={34 + k * (w + 10)} y={44} w={w - 4} h={162} xDomain={domain} yDomain={[depth, 0]} yTicks={k ? [[0, ''], [20, ''], [40, '']] : [0, 20, 40]}>{(px, py) => <>
          {key === 'c' && <Guide d={`M${px(mean)} ${py(0)}V${py(depth)}`} color={tone.derived} />}
          <Curve points={rows.map(row => [row[key], row.z])} px={px} py={py} tone={color} />
          <Mark x={px((domain[0] + domain[1]) / 2)} y={18}>{name}</Mark><Mark x={px((domain[0] + domain[1]) / 2)} y={35}>{unit}</Mark>
          {ticks.map((tick, i) => <Mark key={tick} x={px(tick)} y={226} anchor={i === 0 ? 'start' : i === ticks.length - 1 ? 'end' : 'middle'} color={c.muted}>{tick}</Mark>)}
          {k === 0 && <Mark x={6} y={35} anchor="start">m</Mark>}</>}</FigurePlot>); }}</Drawing></PlotStage>
      <PlotStage formula="Depth from one echo time" status={show(twoWayTime * 1000, 2, 'ms')}><Drawing height={248} maxWidth={440} label={`The bed is at 40 metres. With 1500 metres per second the same echo gives ${show(nominalDepth, 2)} metres.`}>{width => { const y = d => 44 + d * 3.7; const wrong = y(depth + nominalError * stretch); const x = width * 0.3; const at = x + 26; return <>
        <rect x="8" y={y(0)} width={width - 16} height={y(depth) - y(0)} fill={tone.water} fillOpacity=".12" />
        <Bed points={[[8, y(depth)], [width - 8, y(depth)]]} base={y(depth) + 50} /><Boat x={x} y={y(0)} />
        <Span x1={x} y1={y(0) + 14} x2={x} y2={y(depth) - 3} color={tone.echo} />
        <path d={`M8 ${wrong}H${width - 8}`} stroke={tone.fault} strokeWidth="2.6" strokeDasharray="8 5" />
        <Mark x={at} y={y(12)} anchor="start">real bed: 40.00 m</Mark><Mark x={at} y={y(12) + 20} anchor="start" color={tone.fault}>{`at 1500 m/s: ${show(nominalDepth, 2)} m`}</Mark><Mark x={at} y={y(12) + 40} anchor="start" color={tone.derived}>{`right speed: ${show(mean, 1)}`}</Mark></>; }}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Warmth"><Slider name="Surface temperature" min={4} max={26} value={surfaceTemperature} onChange={setSurfaceTemperature} format={inUnit('°C')} />
      <Slider name="Bottom temperature" min={2} max={24} value={bottomTemperature} onChange={setBottomTemperature} format={inUnit('°C')} />
      {surfaceTemperature !== bottomTemperature && <Slider name="Depth of the thermocline" min={3} max={28} value={thermoclineDepth} onChange={setThermoclineDepth} format={inUnit('m')} />}</ControlGroup>
    <ControlGroup title="Salt"><Slider name="Surface salinity" min={25} max={40} value={surfaceSalinity} onChange={setSurfaceSalinity} /></ControlGroup>
    <Metrics items={[['Average speed for the timing', show(mean, 2, 'm/s')], ['Slowest water', `${show(minimum.c, 1, 'm/s')} at ${minimum.z} m`], ['Depth error with 1500 m/s', signed(nominalError, 2, 'm')]]} />
  </Lab>;
}

export function RayLab({ initialPreset = 'summer' }) {
  const [preset, setPreset] = useState(initialPreset);
  const [sourceDepth, setSourceDepth] = useState(rayPresets[initialPreset].sourceDepth);
  const [surfaceTemperature, setSurfaceTemperature] = useState(16);
  const [spreadDeg, setSpreadDeg] = useState(5);
  const { settings, source, speeds, minimum, sourceSpeed, traced, shadow, shadowFraction } = useMemo(
    () => rayFan({ preset, sourceDepth, spreadDeg, surfaceTemperature }), [preset, sourceDepth, spreadDeg, surfaceTemperature]);
  const far = settings.range >= 8000 ? 1000 : 1;
  const bottom = settings.depth;
  const domain = raySpeeds[preset];
  const depths = [0, bottom / 2, bottom];
  const ends = traced.filter(({ events }) => !events.hitBottom).length;
  return <Lab caption="Both pictures share the depth scale. Rays bend towards slower water. A line turns dashed after its first bounce off the bed. No ray of this fan reaches a shaded block before a bounce. The check uses 61 rays within the angles you choose, so a ray between them or a steeper one could still get there.">
    <StagePair>
      <PlotStage formula="Sound speed"><Drawing height={268} maxWidth={440} label={`Sound speed against depth. The slowest water is at ${show(minimum[0], 0)} metres.`}>{width => <FigurePlot x={52} y={30} w={width - 74} h={184} xDomain={domain} yDomain={[bottom, 0]} xTicks={domain} yTicks={depths} xLabel="Speed (m/s)" yLabel="Depth (m)">{(px, py) => <>
        <path d={`M${px(domain[0])} ${py(source)}H${px(domain[1])}`} stroke={tone.sent} strokeWidth="1.6" strokeDasharray="4 4" />
        <Curve points={speeds.map(([z, speed]) => [speed, z])} px={px} py={py} tone={tone.water} />
        <circle cx={px(sourceSpeed)} cy={py(source)} r="5.5" fill={tone.sent} /></>}</FigurePlot>}</Drawing></PlotStage>
      <PlotStage formula="Where the rays go"><Drawing height={268} maxWidth={440} label={`Seven rays from ${source} metres. ${ends} of them have not touched the bed.`}>{width => <FigurePlot x={52} y={30} w={width - 74} h={184} xDomain={[0, settings.range / far]} yDomain={[bottom, 0]} xTicks={[0, settings.range / far / 2, settings.range / far]} yTicks={depths} xLabel={far === 1 ? 'Distance (m)' : 'Distance (km)'} yLabel="Depth (m)">{(px, py) => <>
        {shadow.map(([r, z, w, h]) => <rect key={r + ',' + z} x={px(r / far)} y={py(z)} width={px(w / far) - px(0)} height={py(h) - py(0)} fill={tone.fault} fillOpacity=".2" />)}
        {traced.map(({ angle, refracted, reflected }) => <g key={angle}><Curve points={refracted.map(([x, z]) => [x / far, z])} px={px} py={py} tone={tone.sent} width={2} />{reflected.length > 1 && <Curve points={reflected.map(([x, z]) => [x / far, z])} px={px} py={py} tone={tone.echo} width={1.3} dash="5 5" />}</g>)}
        <circle cx={px(0)} cy={py(source)} r="5.5" fill={tone.sent} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['direct ray', tone.sent], ['after a bounce, dashed', tone.echo], ['missed by this fan', tone.fault, 'band']]} /></Key></PlotStage>
    </StagePair>
    <Select name="Water" value={preset} options={Object.entries(rayPresets).map(([key, { label }]) => [key, label])} onChange={next => { setPreset(next); setSourceDepth(rayPresets[next].sourceDepth); }} />
    <ControlGroup title="Source"><Slider name="Source depth" min={1} max={bottom - 1} value={sourceDepth} onChange={setSourceDepth} format={inUnit('m')} />
      <Slider name="Steepest ray, up and down" min={5} max={25} step={5} value={spreadDeg} onChange={setSpreadDeg} format={value => `±${value}°`} /></ControlGroup>
    {preset !== 'constant' && preset !== 'channel' && <ControlGroup title="Water at the surface"><Slider name="Surface temperature" min={9} max={26} value={surfaceTemperature} onChange={setSurfaceTemperature} format={inUnit('°C')} /></ControlGroup>}
    <Metrics items={[['Speed at the source', show(sourceSpeed, 1, 'm/s')], ['Slowest water', `${show(minimum[1], 1, 'm/s')} at ${show(minimum[0], 0, 'm')}`], ['Rays that miss the bed', `${ends} of ${traced.length}`], ['Far half missed by this fan', show(100 * shadowFraction, 0, '%')]]} />
  </Lab>;
}
