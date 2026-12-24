import React, { useState } from 'react';
import { Area, Arrow, c, ChipToggle, ControlGroup, Curve, Drawing, FigurePlot, Guide, inUnit, Key, Lab, Legend, Line, Mark, Metrics, PlotStage, samples, show, Slider, StagePair, tone, Tripod } from './LabParts.jsx';
import { detection, detectReturns, forestWaveform, maxDetectableRange, receivedPower } from './ranging-models.js';
import { normaliseIntensity } from './scanning-models.js';

const noise = 2;
const bell = (x, centre) => Math.exp(-0.5 * ((x - centre) / noise) ** 2);
const power = nW => nW >= 100 ? show(nW, 0, 'nW') : nW >= 0.1 ? show(nW, 1, 'nW') : 'under 0.1 nW';
const percent = share => share > 0.9995 ? 'over 99.9%' : share < 0.0005 ? 'under 0.1%' : show(100 * share, 1, '%');

export function SignalLab({ initialRange = 500, initialThreshold = 3 }) {
  const [range, setRange] = useState(initialRange);
  const [reflectance, setReflectance] = useState(30);
  const [haze, setHaze] = useState(0.2);
  const [factor, setFactor] = useState(initialThreshold);
  const setup = { peakPowerW: 30, reflectance: reflectance / 100, apertureDiameterM: 0.08, extinctionPerKm: haze };
  const at = rangeM => 1e9 * receivedPower({ ...setup, rangeM });
  const echo = at(range);
  const result = detection({ signalW: echo * 1e-9, darkNoiseW: noise * 1e-9, backgroundNoiseW: 0, thresholdFactor: factor });
  const line = noise * factor;
  const limit = maxDetectableRange(setup, line * 1e-9);
  const edge = 32;
  const far = echo > edge - 5;
  return <Lab caption="The curve shows how the echo fades with distance. Each labelled step up its scale is a thousand times stronger. The bells show what the receiver reads, with and without an echo. Anything to the right of the threshold counts as an echo.">
    <StagePair>
      <PlotStage formula="Echo against distance" status={`reaches the threshold out to ${show(limit, 0, 'm')}`}><Drawing height={246} maxWidth={440} label={`The echo from ${range} metres is ${show(echo, 1)} nanowatts and the threshold is ${line} nanowatts.`}>{width => <FigurePlot x={56} y={34} w={width - 78} h={156} xDomain={[0, 3000]} yDomain={[-4, 4]} xTicks={[[0, '0'], [1000, '1'], [2000, '2'], [3000, '3']]} yTicks={[[-3, '0.001'], [0, '1'], [3, '1000']]} xLabel="Distance (km)" yLabel="Echo power (nW)">{(px, py) => <><Curve points={samples(r => Math.log10(at(r)), 100, 3000)} px={px} py={py} tone={tone.echo} /><Guide d={`M${px(0)} ${py(Math.log10(line))}H${px(3000)}`} color={tone.limit} width={2.2} dash="7 4" /><circle cx={px(range)} cy={py(Math.log10(echo))} r="7" fill={tone.echo} stroke="var(--plot)" strokeWidth="1.5" /></>}</FigurePlot>}</Drawing><Key><Legend items={[['echo', tone.echo], ['threshold', tone.limit]]} /></Key></PlotStage>
      <PlotStage formula="Noise or echo?" status={`${percent(result.probability)} of echoes counted`}><Drawing height={246} maxWidth={440} label={`Noise spreads by ${noise} nanowatts around zero. The echo is centred on ${show(echo, 1)} nanowatts.`}>{width => <FigurePlot x={20} y={34} w={width - 40} h={156} xDomain={[-8, edge]} yDomain={[0, 1.15]} xTicks={[0, 10, 20, 30]} xLabel="Reading (nW)">{(px, py) => <>
        <Area points={samples(x => bell(x, 0), Math.min(line, edge), edge, 60)} px={px} py={py} tone={tone.fault} opacity={0.5} /><Curve points={samples(x => bell(x, 0), -8, edge, 160)} px={px} py={py} tone={tone.fault} dash="6 4" />
        {far ? <><Arrow x1={px(edge) - 34} y1={py(0.55)} x2={px(edge)} y2={py(0.55)} color={tone.echo} width={3} /><Mark x={px(edge)} y={py(0.7)} anchor="end" color={tone.echo}>{`echo at ${show(echo, 0, 'nW')}`}</Mark></> : <><Area points={samples(x => bell(x, echo), line, edge, 80)} px={px} py={py} tone={tone.echo} opacity={0.35} /><Curve points={samples(x => bell(x, echo), -8, edge, 160)} px={px} py={py} tone={tone.echo} /></>}
        <path d={`M${px(line)} ${py(0)}V${py(1.15)}`} stroke={tone.limit} strokeWidth="2.6" /></>}</FigurePlot>}</Drawing><Key><Legend items={[['noise only', tone.fault], ['noise and echo', tone.echo], ['threshold', tone.limit]]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="On the way"><Slider name="Distance" min={100} max={3000} step={50} value={range} onChange={setRange} format={inUnit('m')} /><Slider name="Light the surface reflects" min={5} max={90} step={5} value={reflectance} onChange={setReflectance} format={inUnit('%')} /><Slider name="Haze" min={0} max={1} step={0.1} value={haze} onChange={setHaze} format={inUnit('per km', 1)} /></ControlGroup>
    <ControlGroup title="Receiver"><Slider name="Threshold, in noise spreads" min={1} max={8} step={0.5} value={factor} onChange={setFactor} format={inUnit('×', 1)} /></ControlGroup>
    <Metrics items={[['Echo power', power(echo)], ['Threshold', show(line, 0, 'nW')], ['Chance of counting the echo', percent(result.probability)], ['Chance that noise alone counts', result.falseAlarm < 1e-6 ? 'under 1 in a million' : `1 in ${Math.round(1 / result.falseAlarm).toLocaleString('en-GB')}`]]} />
  </Lab>;
}

export function ReturnsLab() {
  const [width, setWidth] = useState(4);
  const [shrub, setShrub] = useState(4);
  const [threshold, setThreshold] = useState(0.2);
  const [rest, setRest] = useState(4);
  const wave = forestWaveform({ pulseWidthNs: width, understoreyHeightM: shrub, startNs: 24, spanNs: 200 });
  const found = detectReturns(wave.samples, threshold, rest);
  const near = list => list.some(({ timeNs }) => Math.abs(timeNs - wave.surfaces[1].timeNs) < 1.5);
  const fate = shrub === 0 ? 'lies on the ground' : near(found) ? 'found'
    : !near(detectReturns(wave.samples, 0, 0)) ? 'merged with the ground'
      : near(detectReturns(wave.samples, threshold, 0)) ? 'lost while the receiver rests' : 'below the threshold';
  const height = ns => 22 - (ns - 24) / wave.nsPerMetre;
  return <Lab caption="Time runs down the page, so each bump sits level with the layer that caused it. A bump becomes a return when it crosses the threshold and the receiver is ready. The grey bands show when the receiver rests after a return.">
    <PlotStage formula="One flash through a tree" status={`${found.length} ${found.length === 1 ? 'return' : 'returns'} from 1 flash`}><Drawing height={330} maxWidth={620} label={`${found.length} returns recorded. The undergrowth is ${fate}.`}>{total => {
      const y = ns => 14 + ns * 1.5; const at = metres => y(24 + (22 - metres) * wave.nsPerMetre); const tree = total * 0.21; const x0 = total * 0.45; const x = a => x0 + a * (total - x0 - 62) / 1.15;
      return <><path d={`M${tree} 6L${tree - 26} ${at(0)}H${tree + 26}Z`} fill={tone.sent} fillOpacity=".16" /><path d={`M${tree} ${at(0)}V${at(12)}`} stroke={tone.frame} strokeWidth="6" /><ellipse cx={tree} cy={at(16.5)} rx={total * 0.13} ry={at(11) - at(16.5)} fill={tone.plants} fillOpacity=".28" stroke={tone.plants} strokeWidth="1.8" />
        <ellipse cx={tree + 14} cy={at(shrub) + 5} rx={total * 0.09} ry="7" fill={tone.plants} fillOpacity=".5" stroke={tone.plants} strokeWidth="1.8" /><path d={`M8 ${at(0)}H${x0 - 10}`} stroke={tone.ground} strokeWidth="4" />
        {found.map(({ timeNs }) => { const end = Math.min(200, timeNs + rest); return <rect key={timeNs} x={x0} y={y(timeNs)} width={total - x0 - 8} height={y(end) - y(timeNs)} fill={c.muted} fillOpacity=".18" />; })}
        <path d={`M${x0} ${y(0)}V${y(200)}`} stroke={c.axis} strokeWidth="1.6" /><path d={'M' + wave.samples.filter((_, k) => k % 4 === 0).map(([t, a]) => `${x(a).toFixed(1)} ${y(t).toFixed(1)}`).join('L')} fill="none" stroke={tone.echo} strokeWidth="2.6" /><Guide d={`M${x(threshold)} ${y(0)}V${y(200)}`} color={tone.limit} width={2} />
        {found.map(({ timeNs, amplitude }, k) => <g key={timeNs}><circle cx={x(amplitude)} cy={y(timeNs)} r="5.5" fill={tone.echo} stroke="var(--plot)" strokeWidth="1.5" /><Mark x={x(amplitude) + 11} y={y(timeNs) + 5} anchor="start">{`${k + 1} of ${found.length}`}</Mark></g>)}</>; }}</Drawing><Key><Legend items={[['echo strength', tone.echo], ['threshold', tone.limit], ['receiver resting', c.muted, 'band']]} /></Key></PlotStage>
    <ControlGroup title="Flash and tree"><Slider name="Length of the flash" min={1} max={15} value={width} onChange={setWidth} format={inUnit('ns')} /><Slider name="Height of the undergrowth" min={0} max={8} step={0.2} value={shrub} onChange={setShrub} format={inUnit('m', 1)} /></ControlGroup>
    <ControlGroup title="Receiver"><Slider name="Threshold" min={0.05} max={0.9} step={0.05} value={threshold} onChange={setThreshold} format={inUnit('', 2)} /><Slider name="Rest after a return" min={0} max={60} step={2} value={rest} onChange={setRest} format={inUnit('ns')} /></ControlGroup>
    <Metrics items={[['Undergrowth', fate], ['Heights in the point cloud', found.length ? found.map(({ timeNs }) => show(height(timeNs), 1)).join(', ') + ' m' : 'none']]} />
  </Lab>;
}

const stones = [['panel', 320, false], ['dry stone', 210, false], ['wet stone', 210, true]];
export function IntensityLab() {
  const [range, setRange] = useState(200);
  const [angle, setAngle] = useState(0);
  const [forRange, setForRange] = useState(false);
  const [forAngle, setForAngle] = useState(false);
  const cos = Math.cos(angle * Math.PI / 180);
  const rows = stones.map(([name, near, wet]) => {
    const recorded = near * (100 / range) ** 2 * cos * (wet ? 0.4 : 1);
    return { name, near, recorded, shown: normaliseIntensity(recorded, forRange ? range : 100, 100, forAngle ? angle : 0) };
  });
  const top = 900;
  const changed = forRange || forAngle;
  return <Lab caption="Solid bars come from a first pass, 100 m away and square to the surface. Dashed bars come from a second pass over the same three surfaces. The first two surfaces have not changed. The third is wet in the second pass, so no correction for distance or angle should make its bars equal.">
    <StagePair>
      <PlotStage formula="Second pass" status={`${show(100 * (100 / range) ** 2 * cos, 0, '%')} of the first echo`}><Drawing height={250} maxWidth={440} label={`The second pass is ${range} metres away and meets the surface ${angle} degrees from square.`}>{width => { const x = 34 + (width - 84) * range / 300; const turn = angle * Math.PI / 180; const beam = 88; return <>
        <Tripod x={22} y={130} /><Line d={`M8 130H${width - 8}`} /><path d={`M30 ${beam}L${x} ${beam - 0.075 * (x - 30)}V${beam + 0.075 * (x - 30)}Z`} fill={tone.sent} fillOpacity=".2" stroke={tone.sent} strokeWidth="1.6" />
        <path d={`M${x - 34 * Math.sin(turn)} ${beam - 34 * Math.cos(turn)}L${x + 34 * Math.sin(turn)} ${beam + 34 * Math.cos(turn)}`} stroke={tone.frame} strokeWidth="7" /><Arrow x1={x} y1={beam} x2={x - 46 * Math.cos(turn)} y2={beam + 46 * Math.sin(turn)} color={c.ink} />
        <Mark x={14} y={24} anchor="start">seen from the side</Mark><Guide d={`M${34 + (width - 84) / 3} 142V160M${x} 142V184`} /><Mark x={34 + (width - 84) / 3} y={176} color={c.muted}>first pass</Mark><Mark x={Math.max(46, Math.min(x, width - 46))} y={202}>{show(range, 0, 'm')}</Mark><Mark x={width / 2} y={232} color={c.muted}>arrow: square to the surface</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="Echo strength" status={changed ? 'second pass, corrected' : 'second pass, as recorded'}><Drawing height={250} maxWidth={440} label={rows.map(row => `${row.name}: ${row.near} and ${show(row.shown, 0)} counts.`).join(' ')}>{width => <FigurePlot x={48} y={34} w={width - 64} h={172} xDomain={[0, 3]} yDomain={[0, top]} yTicks={[0, 300, 600, 900]} yLabel="Counts">{(px, py) => rows.map((row, k) => { const w = (px(1) - px(0)) * 0.34; const mid = px(k + 0.5); return <g key={row.name}><rect x={mid - w} y={py(row.near)} width={w} height={py(0) - py(row.near)} fill={tone.echo} fillOpacity=".5" stroke={tone.echo} strokeWidth="1.8" /><rect x={mid} y={py(row.shown)} width={w} height={py(0) - py(row.shown)} fill={tone.echo} fillOpacity=".12" stroke={tone.echo} strokeWidth="1.8" strokeDasharray="5 3" /><Mark x={mid} y={py(0) + 22}>{row.name}</Mark></g>; })}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Second pass"><Slider name="Distance" min={60} max={300} step={10} value={range} onChange={setRange} format={inUnit('m')} /><Slider name="Angle away from square" min={0} max={70} step={5} value={angle} onChange={setAngle} format={inUnit('°')} /></ControlGroup>
    <ControlGroup title="Corrections"><ChipToggle label="Correct for distance" checked={forRange} onChange={setForRange} /><ChipToggle label="Correct for angle" checked={forAngle} onChange={setForAngle} /></ControlGroup>
    <Metrics items={rows.map(row => [`Second pass, ${row.name}`, `${show(row.shown, 0)} of ${row.near}`])} />
  </Lab>;
}
