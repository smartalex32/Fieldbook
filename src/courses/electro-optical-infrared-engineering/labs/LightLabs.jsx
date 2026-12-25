import React, { useState } from 'react';
import { blackbodyBand, coneHalfAngle, coneIrradiance, peakWavelengthM, planckRadiance, surfaceLight, totalRadiance } from './models.js';
import { AngleArc, Area, Arrow, c, Camera, ChipToggle, ControlGroup, Curve, Dot, Drawing, FigurePlot, Flow, Guide, Key, Lab, Legend, Line, Mark, Metrics, PlotStage, samples, Segmented, show, showIn, Slab, Slider, Span, StagePair, Sun, tone } from './LabParts.jsx';

const um = 1e-6;
const logTicks = values => values.map(value => [Math.log10(value), String(value)]);
const bands = [['0.55', 'Green, 0.55 µm'], ['0.86', 'Near infrared, 0.86 µm'], ['1.6', 'Short-wave, 1.6 µm'], ['4', '4 µm'], ['11', 'Thermal, 11 µm']];
const radianceText = value => value >= 0.01 ? show(value, value < 1 ? 3 : 1) : value > 0 ? 'below 0.01' : 'none';
const radianceUnits = value => value > 0 ? `${radianceText(value)} W/(m²·sr·µm)` : 'none';

export function SourcesLab() {
  const [band, setBand] = useState('0.86');
  const [temperature, setTemperature] = useState(300);
  const [reflectance, setReflectance] = useState(0.3);
  const [sunlit, setSunlit] = useState(true);
  const at = micrometres => { const { reflected, emitted } = surfaceLight({ wavelengthM: micrometres * um, temperatureK: temperature, reflectance, sunlit }); return { reflected: reflected * um, emitted: emitted * um }; };
  const { reflected, emitted } = at(Number(band));
  const total = reflected + emitted;
  const share = reflected / total;
  const state = total < 0.01 ? 'almost no light' : share > 0.9 ? 'mostly reflected sunlight' : share < 0.1 ? 'mostly its own light' : 'a mixture of both';
  const floor = 0.01;
  const curve = key => { const all = samples(x => Math.log10(Math.max(1e-9, at(10 ** x)[key])), Math.log10(0.4), Math.log10(14), 140); return all.filter(([, y]) => y >= Math.log10(floor) && y <= 3); };
  const [reflectedCurve, emittedCurve] = [curve('reflected'), curve('emitted')];

  return <Lab caption="Spectral radiance is how bright the surface is at one wavelength. The next lesson explains its units. The arrows in the first drawing show the share of each kind of light, so they do not show how bright the band is.">
    <StagePair>
      <PlotStage formula="Light reaching the camera in this band" status={state} statusLive><Drawing height={264} maxWidth={440} label={`At ${band} micrometres the light in watts per square metre per steradian per micrometre is: reflected ${radianceText(reflected)}, emitted ${radianceText(emitted)}. This is ${state}.`}>{width => { const [x, y] = [70, 136]; const end = width - 58; return <>
        <Slab x={x} y={y} h={150} w={26} color={tone.light} />{sunlit ? <><Sun x={width * 0.52} y={26} /><Line d={`M${width * 0.52 - 16} 42L${x + 6} ${y - 44}`} color={tone.second} dash="6 4" width={2.4} /></> : <Mark x={width * 0.52} y={30} color={c.muted}>sunlight off</Mark>}
        {total >= floor && <><Flow x1={x + 4} y1={y - 26} x2={end} y2={y - 8} size={26 * share} color={tone.second} /><Flow x1={x + 4} y1={y + 30} x2={end} y2={y + 10} size={26 * (1 - share)} color={tone.light} /></>}<Camera x={end + 4} y={y} />
        <Mark x={(x + end) / 2 + 8} y={y - 46} color={tone.second}>{`reflected ${total < floor ? '–' : show(100 * share, 0, '%')}`}</Mark><Mark x={(x + end) / 2 + 8} y={y + 64} color={tone.light}>{`emitted ${total < floor ? '–' : show(100 * (1 - share), 0, '%')}`}</Mark><Mark x={14} y={236} anchor="start">{`surface at ${show(temperature, 0, 'K')}`}</Mark></>; }}</Drawing><Key><Legend items={[...(sunlit ? [['reflected sunlight', tone.second]] : []), ['the surface’s own light', tone.light]]} /></Key></PlotStage>
      <PlotStage formula="The same surface at every wavelength" status={`${band} µm chosen`}><Drawing height={264} maxWidth={440} label={`Reflected and emitted light against wavelength. Each step on both scales multiplies the value. The chosen band is at ${band} micrometres.`}>{width => <FigurePlot x={48} y={36} w={width - 66} h={176} xDomain={[Math.log10(0.4), Math.log10(14)]} yDomain={[-2, 3]} xTicks={logTicks([0.5, 1, 2, 5, 10])} yTicks={[[-2, '0.01'], [0, '1'], [2, '100']]} xLabel="Wavelength (µm)" yLabel="W/(m²·sr·µm)">{(px, py) => { const at = px(Math.log10(Number(band))); return <><rect x={at - 5} y={py(3)} width={10} height={py(-2) - py(3)} fill={tone.limit} fillOpacity=".35" />{reflectedCurve.length > 1 && <Curve points={reflectedCurve} px={px} py={py} tone={tone.second} dash="7 4" />}{emittedCurve.length > 1 && <Curve points={emittedCurve} px={px} py={py} tone={tone.light} />}{reflected >= floor && <Dot x={at} y={py(Math.log10(reflected))} color={tone.second} open />}{emitted >= floor && <Dot x={at} y={py(Math.log10(emitted))} color={tone.light} />}</>; }}</FigurePlot>}</Drawing><Key><Legend items={[...(sunlit ? [['reflected', tone.second, 'dashed']] : []), ['emitted', tone.light], ['chosen band', tone.limit, 'band']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Camera"><Segmented label="Band" value={band} options={bands.map(([value]) => [value, `${value} µm`])} onChange={setBand} /></ControlGroup>
    <ControlGroup title="Surface"><Slider name="Surface temperature" min={260} max={600} step={10} value={temperature} onChange={setTemperature} format={showIn('K')} /><Slider name="Share of light reflected" min={0} max={1} step={0.05} value={reflectance} onChange={setReflectance} format={value => show(value, 2)} /><ChipToggle label="Sunlight" checked={sunlit} onChange={setSunlit} /></ControlGroup>
    <Metrics items={[['Reflected radiance', radianceUnits(reflected)], ['Emitted radiance', radianceUnits(emitted)], ['Share emitted (emissivity)', show(1 - reflectance, 2)], ['Main source', state]]} />
  </Lab>;
}

const coneRadiance = 4;
const receiverM2 = 5e-6;

export function ConeLab() {
  const [solidAngle, setSolidAngle] = useState(0.02);
  const [tilt, setTilt] = useState(0);
  const irradiance = coneIrradiance(coneRadiance, solidAngle, tilt);
  const factor = Math.cos(tilt * Math.PI / 180);

  return <Lab caption="The angles of the cone and the receiver are drawn true. The pale beam is wider than the receiver, and only the strongly coloured part lands on it.">
    <StagePair>
      <PlotStage formula="A cone of light meets a receiver" status={`catches ${show(100 * factor, 0, '%')} of its full area`} statusLive><Drawing height={270} maxWidth={440} label={`A cone of ${show(solidAngle, 3)} steradians reaches a receiver tilted by ${tilt} degrees. Seen from the light it covers ${show(100 * factor, 0)} percent of its full area.`}>{width => { const [x, y, half] = [width - 78, 132, 50]; const beam = 60; const spread = Math.tan(coneHalfAngle(solidAngle)); const [sx, sy] = [half * Math.sin(tilt * Math.PI / 180), half * factor]; const start = 14; const tall = (x - start) * spread; return <>
        <path d={`M${start} ${y - tall - beam}L${x} ${y - beam}h54V${y - sy}H${x + sx}L${x - sx} ${y + sy}H${x + 54}V${y + beam}H${x}L${start} ${y + tall + beam}Z`} fill={tone.light} fillOpacity=".12" />{sy > 1 && <path d={`M${start} ${y - tall - sy}L${x} ${y - sy}H${x + sx}L${x - sx} ${y + sy}L${start} ${y + tall + sy}Z`} fill={tone.light} fillOpacity=".28" />}<Line d={`M${start} ${y - tall}L${x} ${y}L${start} ${y + tall}`} color={tone.light} />{[-1, 0, 1].map(k => <Arrow key={k} x1={start + 12} y1={y + k * (tall * 0.6 + sy * 0.6)} x2={start + 58} y2={y + k * (tall * 0.6 * (1 - 58 / (x - start)) + sy * 0.6)} color={tone.light} width={2.2} head={8} />)}
        <Line d={`M${x + sx} ${y - sy}L${x - sx} ${y + sy}`} color={tone.reading} width={6} /><Guide d={`M${x} ${y}L${x - 84 * factor} ${y - 84 * Math.sin(tilt * Math.PI / 180)}`} />{tilt > 0 && <AngleArc cx={x} cy={y} r={46} startDeg={180} endDeg={180 + tilt} color={tone.limit} />}<Span x1={width - 12} x2={width - 12} y1={y - Math.max(sy, 1)} y2={y + Math.max(sy, 1)} color={tone.total} /><Mark x={14} y={22} anchor="start">radiance 4.0 W/(m²·sr)</Mark><Mark x={14} y={256} anchor="start" color={tone.reading}>receiver, side view</Mark><Mark x={width - 10} y={256} anchor="end" color={tone.limit}>{`θ = ${tilt}°`}</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="Irradiance on the receiver" status={show(irradiance, 3, 'W/m²')}><Drawing height={270} maxWidth={440} label={`Irradiance against tilt for this cone. At ${tilt} degrees it is ${show(irradiance, 3)} watts per square metre.`}>{width => <FigurePlot x={46} y={36} w={width - 64} h={180} xDomain={[0, 90]} yDomain={[0, 0.2]} xTicks={[0, 30, 60, 90]} yTicks={[[0, '0'], [0.05, '0.05'], [0.1, '0.10'], [0.15, '0.15'], [0.2, '0.20']]} xLabel="Tilt θ (degrees)" yLabel="Irradiance (W/m²)">{(px, py) => <><Curve points={samples(angle => coneIrradiance(coneRadiance, 0.02, angle), 0, 90, 60)} px={px} py={py} tone={c.muted} dash="2 4" /><Curve points={samples(angle => coneIrradiance(coneRadiance, solidAngle, angle), 0, 90, 60)} px={px} py={py} tone={tone.total} /><Guide d={`M${px(tilt)} ${py(0)}V${py(irradiance)}`} color={tone.total} /><Dot x={px(tilt)} y={py(irradiance)} color={tone.total} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['this cone', tone.total], ['0.020 sr, to compare', c.muted, 'dotted']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Geometry"><Slider name="Solid angle of the cone" min={0.005} max={0.05} step={0.005} value={solidAngle} onChange={setSolidAngle} format={showIn('sr', 3)} /><Slider name="Tilt of the receiver" min={0} max={90} step={5} value={tilt} onChange={setTilt} format={value => `${value}°`} /></ControlGroup>
    <Metrics items={[['Tilt factor, cos θ', show(factor, 2)], ['Irradiance', show(irradiance, 3, 'W/m²')], ['Power collected', show(irradiance * receiverM2 * 1e6, 2, 'µW')]]} />
  </Lab>;
}

const perUm = (micrometres, kelvin) => um * planckRadiance(micrometres * um, kelvin);
const scales = [12, 24, 60, 120, 240];

export function SpectrumLab() {
  const [temperature, setTemperature] = useState(300);
  const [lower, setLower] = useState(8);
  const [upper, setUpper] = useState(14);
  const peak = peakWavelengthM(temperature) / um;
  const top = perUm(peak, temperature);
  const scale = scales.find(value => value >= top * 1.05);
  const total = totalRadiance(temperature);
  const inside = blackbodyBand(lower * um, upper * um, temperature);
  const below = blackbodyBand(0.5 * um, lower * um, temperature);
  const parts = [['shorter', below, tone.second, '5 3'], ['in band', inside, tone.reading], ['longer', Math.max(0, total - below - inside), tone.frame, '2 3']];
  const where = peak < lower ? 'peak is at shorter waves' : peak > upper ? 'peak is at longer waves' : 'peak is inside the band';

  return <Lab caption="An ideal blackbody seen through a filter that passes everything between its two edges and nothing else. The vertical scale changes with temperature so that the curve fits. The dotted 300 K curve is there to compare.">
    <StagePair>
      <PlotStage formula="Spectrum and chosen band" status={where} statusLive><Drawing height={290} maxWidth={440} label={`Blackbody spectrum at ${temperature} kelvin with its peak at ${show(peak, 2)} micrometres. The band from ${lower} to ${upper} micrometres is shaded. The vertical scale runs to ${scale}.`}>{width => <FigurePlot x={42} y={36} w={width - 58} h={200} xDomain={[1, 20]} yDomain={[0, scale]} xTicks={[1, 5, 10, 15, 20]} yTicks={[0, scale / 4, scale / 2, 3 * scale / 4, scale]} xLabel="Wavelength in vacuum (µm)" yLabel="W/(m²·sr·µm)">{(px, py) => { const curve = samples(value => perUm(value, temperature), 1, 20, 160); const slice = samples(value => perUm(value, temperature), lower, upper, 60); return <><Area points={slice} px={px} py={py} tone={tone.reading} opacity={0.34} /><Guide d={`M${px(lower)} ${py(0)}V${py(scale)}M${px(upper)} ${py(0)}V${py(scale)}`} color={tone.reading} />{temperature !== 300 && <Curve points={samples(value => perUm(value, 300), 1, 20, 100)} px={px} py={py} tone={c.muted} dash="2 4" />}<Curve points={curve} px={px} py={py} tone={tone.light} /><Guide d={`M${px(peak)} ${py(0)}V${py(top)}`} color={tone.limit} width={2} /><Dot x={px(peak)} y={py(top)} color={tone.limit} /></>; }}</FigurePlot>}</Drawing><Key><Legend items={[['spectrum', tone.light], ['band', tone.reading, 'band'], ['peak', tone.limit, 'dot'], ...(temperature === 300 ? [] : [['300 K', c.muted, 'dotted']])]} /></Key></PlotStage>
      <PlotStage formula="Where the light falls" status={`${show(100 * inside / total, 0, '%')} is in the band`}><Drawing height={290} maxWidth={440} label={parts.map(([name, value]) => `${name}: ${show(100 * value / total, 0)} percent`).join('. ')}>{width => <FigurePlot x={42} y={36} w={width - 58} h={200} xDomain={[0, 3]} yDomain={[0, 1]} xTicks={parts.map(([name], k) => [k + 0.5, name])} yTicks={[[0, '0'], [0.5, '50'], [1, '100']]} xLabel="Compared with the band" yLabel="Share of all the light (%)">{(px, py) => parts.map(([name, value, color, dash], k) => <g key={name}><rect x={px(k + 0.18)} y={py(value / total)} width={px(0.64) - px(0)} height={py(0) - py(value / total)} fill={color} fillOpacity=".4" stroke={color} strokeWidth="1.8" strokeDasharray={dash} /><Mark x={px(k + 0.5)} y={py(value / total) - (value / total > 0.94 ? -18 : 8)} mono>{show(100 * value / total, 0)}</Mark></g>)}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Source"><Slider name="Source temperature" min={250} max={550} step={5} value={temperature} onChange={setTemperature} format={showIn('K')} /></ControlGroup>
    <ControlGroup title="Band"><Slider name="Lower band edge" min={2} max={Math.min(17, upper - 0.5)} step={0.5} value={lower} onChange={setLower} format={showIn('µm', 1)} /><Slider name="Upper band edge" min={lower + 0.5} max={20} step={0.5} value={upper} onChange={setUpper} format={showIn('µm', 1)} /></ControlGroup>
    <Metrics items={[['Wavelength peak', show(peak, 2, 'µm')], ['Band radiance', show(inside, 2, 'W/(m²·sr)')], ['Radiance over all wavelengths', show(total, 1, 'W/(m²·sr)')]]} />
  </Lab>;
}
