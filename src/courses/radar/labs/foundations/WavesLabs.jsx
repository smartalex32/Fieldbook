import React, { useState } from 'react';
import { beamAtStorm, beamShadows, beamScaleDeg, farFieldM, horizonKm, polarizationShare, rayHeight, twoPaths, wavelengthCm } from './waves-models.js';
import { AngleArc, Arrow, Buoy, c, ControlGroup, Curve, Dish, Drawing, FigurePlot, Guide, inUnit, Key, Lab, Legend, Line, linePath, Mark, Metrics, PlotStage, RainCloud, samples, Select, Sent, show, Slider, Span, StagePair, tone, wavePath } from './parts.jsx';

export function BandsLab() {
  const [ghz, setGhz] = useState(3);
  const [diameter, setDiameter] = useState(2);
  const wave = wavelengthCm(ghz); const beam = beamScaleDeg(ghz, diameter);
  const spreadM = 2 * 10000 * Math.tan(beam * Math.PI / 360);
  // Measure from crest to crest, or between matching zeros when only one wavelength fits.
  const from = wave * 1.25 <= 30 ? wave / 4 : 0;
  return <Lab caption="“The wave in space” always shows 30 cm. “Beam from the dish” shows the beam at its true angle. The angle is wavelength divided by diameter, which is a rough size for the beam. A real antenna is usually a little wider.">
    <StagePair>
      <PlotStage formula="The wave in space" status={`${show(wave, 1)} cm`}><Drawing height={210} maxWidth={440} label={`At ${show(ghz, 1)} gigahertz one wavelength is ${show(wave, 1)} centimetres. The picture spans 30 centimetres.`}>{width => { const x = cm => 20 + cm * (width - 40) / 30; return <><path d={wavePath(x(0), x(30), 82, 34, x(wave) - x(0))} fill="none" stroke={tone.sent} strokeWidth="2.6" /><Span x1={x(from)} x2={x(from + wave)} y1={32} y2={32} /><Mark x={Math.max(48, Math.min(width - 48, x(from + wave / 2)))} y={22}>wavelength</Mark><Guide d={`M${x(0)} 140H${x(30)}`} dash="" color={tone.frame} />{[0, 10, 20, 30].map(v => <g key={v}><Line d={`M${x(v)} 136v8`} width={1.6} /><Mark x={x(v)} y={162} mono color={c.muted}>{v}</Mark></g>)}<Mark x={width / 2} y={186}>Distance along the wave (cm)</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="Beam from the dish" status={`about ${show(beam, 1)}°`}><Drawing height={210} maxWidth={440} label={`A dish ${show(diameter, 2)} metres wide makes a beam about ${show(beam, 2)} degrees wide, which is ${show(spreadM, 0)} metres across at 10 kilometres.`}>{width => { const o = [40, 96]; const L = width - 74; const h = L * Math.tan(beam * Math.PI / 360); return <><path d={`M${o[0] + 8} ${o[1]}L${o[0] + L} ${o[1] - h}V${o[1] + h}Z`} fill={tone.sent} fillOpacity=".2" stroke={tone.sent} strokeWidth="1.8" /><g transform={`translate(${o[0]} ${o[1]})`}><Line d={`M4 ${-11 * diameter}Q-10 0 4 ${11 * diameter}`} color={c.ink} width={4} /></g><Guide d={`M${o[0] + L} ${o[1] - h}V166M${o[0]} 142V166`} /><Span x1={o[0]} x2={o[0] + L} y1={160} y2={160} /><Mark x={o[0] + L / 2} y={180}>10 km</Mark><Mark x={width - 8} y={o[1] - h - 12} anchor="end">{`${show(spreadM, 0)} m across`}</Mark></>; }}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Radar"><Slider name="Carrier frequency" min={1} max={12} step={0.5} value={ghz} onChange={setGhz} format={inUnit('GHz', 1)} /><Slider name="Dish diameter" min={1} max={4} step={0.25} value={diameter} onChange={setDiameter} format={inUnit('m', 2)} /></ControlGroup>
    <Metrics items={[['Wavelength', show(wave, 1, 'cm')], ['Wavelengths across the dish', show(diameter * 100 / wave, 0)], ['Rough beam width', show(beam, 2, '°')]]} />
  </Lab>;
}

export function PolarizationLab() {
  const [angle, setAngle] = useState(60);
  const share = polarizationShare(angle); const part = Math.cos(angle * Math.PI / 180);
  return <Lab caption="You are looking along the direction the wave travels. The antennas are ideal and far apart. A real antenna also picks up a little of the opposite direction, so a real minimum is never perfectly zero.">
    <StagePair>
      <PlotStage formula="Facing the arriving wave" status={`turned ${angle}°`}><Drawing height={240} maxWidth={440} label={`Receiving rod turned ${angle} degrees from the arriving electric field. ${show(part, 2)} of the field lies along the rod.`}>{width => { const o = [width / 2, 124]; const a = angle * Math.PI / 180; const u = [Math.sin(a), -Math.cos(a)]; return <>
        <Line d={`M${o[0] - 92 * u[0]} ${o[1] - 92 * u[1]}L${o[0] + 92 * u[0]} ${o[1] + 92 * u[1]}`} width={10} color={tone.frame} /><Arrow x1={o[0]} y1={o[1]} x2={o[0]} y2={o[1] - 90} color={tone.sent} width={3} />{part > 0.02 && <Arrow x1={o[0]} y1={o[1]} x2={o[0] + 90 * part * u[0]} y2={o[1] + 90 * part * u[1]} color={tone.echo} width={3.6} />}
        {angle > 4 && <Guide d={`M${o[0]} ${o[1] - 90}L${o[0] + 90 * part * u[0]} ${o[1] + 90 * part * u[1]}`} />}{angle > 14 && <AngleArc cx={o[0]} cy={o[1]} r={30} startDeg={-90} endDeg={angle - 90} color={c.ink} />}<Mark x={o[0] - 10} y={o[1] - 78} anchor="end">arriving field</Mark><Mark x={o[0] - 12} y={228} anchor="end">receiving rod</Mark></>; }}</Drawing><Key><Legend items={[['field', tone.sent], ['part along the rod', tone.echo], ['rod', tone.frame]]} /></Key></PlotStage>
      <PlotStage formula="Power received" status={show(100 * share, 0, '%')}><Drawing height={240} maxWidth={440} label={`At ${angle} degrees the receiver gets ${show(100 * share, 0)} per cent of the power.`}>{width => <FigurePlot x={48} y={34} w={width - 66} h={152} xDomain={[0, 90]} yDomain={[0, 100]} xTicks={[0, 30, 60, 90]} yTicks={[0, 25, 50, 75, 100]} yLabel="Power received (%)" xLabel="Angle between field and rod (°)">{(px, py) => <><Curve points={samples(v => 100 * polarizationShare(v), 0, 90)} px={px} py={py} tone={tone.echo} /><Guide d={`M${px(angle)} ${py(0)}V${py(100 * share)}H${px(0)}`} /><circle cx={px(angle)} cy={py(100 * share)} r="6" fill={tone.echo} stroke={c.plot} strokeWidth="2" /></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Slider name="Turn the receiving rod" min={0} max={90} step={5} value={angle} onChange={setAngle} format={inUnit('°')} />
    <Metrics items={[['Field along the rod', show(part, 2)], ['Power received', show(share, 2)], ['Power lost', show(100 - 100 * share, 0, '%')]]} />
  </Lab>;
}

export function TwoPathLab() {
  const [extraCm, setExtraCm] = useState(5);
  const [amplitude, setAmplitude] = useState(0.5);
  const m = twoPaths({ amplitude, extraCm });
  return <Lab caption="The wavelength is 10 cm. The slider sets the whole difference between the two paths, and it includes any change of phase at the water. Real reflections also depend on waves and tide. This is the power that reaches the marker, one way.">
    <StagePair>
      <PlotStage formula="The two fields at the marker" status={m.power > 1.02 ? 'they help' : m.power < 0.98 ? 'they oppose' : 'no net change'} tone={m.power < 0.98 ? 'danger' : 'primary'}><Drawing height={286} maxWidth={440} label={`The reflected wave is ${show(m.phase, 0)} degrees behind. Together the fields reach a height of ${show(Math.sqrt(m.power), 2)}.`}>{width => { const px = v => 14 + v * (width - 28) / 720; const row = (y, fn, color, dash, w) => <><Guide d={`M14 ${y}H${width - 14}`} dash="" color={c.grid} /><path d={'M' + samples(fn, 0, 720, 180).map(([v, h]) => `${px(v).toFixed(1)} ${(y - 28 * h).toFixed(1)}`).join('L')} fill="none" stroke={color} strokeWidth={w} strokeDasharray={dash} /></>; return <>
        {row(50, v => m.field(v)[0], tone.sent, undefined, 2.4)}<Mark x={14} y={14} anchor="start">direct</Mark>{row(124, v => m.field(v)[1], tone.sent, '3 3', 2.4)}<Mark x={14} y={92} anchor="start">by way of the water</Mark>{row(228, v => m.field(v)[0] + m.field(v)[1], tone.echo, undefined, 3)}<Mark x={14} y={163} anchor="start">both together</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="Power against the direct path alone" status={`${show(m.power, 2)} times`} tone={m.power < 0.98 ? 'danger' : 'primary'}><Drawing height={286} maxWidth={440} label={`With ${show(extraCm, 1)} centimetres of extra path the power is ${show(m.power, 2)} times the direct power.`}>{width => <FigurePlot x={40} y={34} w={width - 58} h={198} xDomain={[0, 20]} yDomain={[0, 4]} xTicks={[0, 5, 10, 15, 20]} yTicks={[0, 1, 2, 3, 4]} yLabel="Power (direct = 1)" xLabel="Extra path length (cm)">{(px, py) => <><Guide d={`M${px(0)} ${py(1)}H${px(20)}`} color={tone.truth} dash="6 4" /><Curve points={samples(v => twoPaths({ amplitude, extraCm: v }).power, 0, 20, 160)} px={px} py={py} tone={tone.echo} /><circle cx={px(extraCm)} cy={py(m.power)} r="6" fill={tone.echo} stroke={c.plot} strokeWidth="2" /></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Reflected path"><Slider name="Extra path length" min={0} max={20} step={0.5} value={extraCm} onChange={setExtraCm} format={inUnit('cm', 1)} /><Slider name="Strength of the reflected field" min={0} max={1} step={0.1} value={amplitude} onChange={setAmplitude} format={value => show(value, 1)} /></ControlGroup>
    <Metrics items={[['Phase behind the direct wave', show(m.phase, 0, '°')], ['Least possible power', show(m.least, 2)], ['Most possible power', show(m.most, 2)]]} />
  </Lab>;
}

const air = { weak: [1, 'Little bending'], usual: [4 / 3, 'Ordinary air'], strong: [2.5, 'Strong bending'] };
export function PropagationLab() {
  const [elevation, setElevation] = useState(0.5);
  const [bending, setBending] = useState('usual');
  const [mast, setMast] = useState(30);
  const [ridge, setRidge] = useState(0);
  const [storm, setStorm] = useState(150);
  const k = air[bending][0]; const antenna = mast / 1000; const beam = beamAtStorm({ elevation, k, antenna, ridge, storm });
  const sees = beam.lowest < 3 && beam.open > 0;
  return <Lab caption="Heights are measured from sea level and are stretched to make them visible. The Earth curves away, so even a straight ray climbs in this picture. The beam is 1° wide. Rays that point below the horizon hit the sea and are also counted as blocked. The ridge stands 30 km away. The storm has rain from the ground up to 3 km.">
    <PlotStage formula="Side view" status={beam.open === 0 ? 'beam blocked' : sees ? 'beam meets the rain' : 'beam passes over the rain'} tone={sees ? 'success' : 'danger'}><Drawing height={290} label={`Beam at ${show(elevation, 1)} degrees. At the storm, ${storm} kilometres away, ${beam.open === 0 ? 'the beam is completely blocked, so nothing is seen.' : `the lowest visible height is ${show(beam.lowest, 1)} kilometres. ${show(100 * (1 - beam.open), 0)} per cent of the beam is blocked.`}`}>{width => <FigurePlot x={42} y={32} w={width - 60} h={206} xDomain={[0, 220]} yDomain={[0, 14]} xTicks={width < 400 ? [0, 100, 200] : [0, 50, 100, 150, 200]} yTicks={[0, 3, 6, 9, 12]} yLabel="Height (km)" xLabel="Distance along the ground (km)">{(px, py) => { const edge = (a, end = 220) => samples(r => Math.max(0, rayHeight(r, a, k, antenna)), 0, end, 110); const shape = (a, b, end) => linePath(edge(b, end), px, py) + 'L' + linePath(edge(a, end).reverse(), px, py).slice(1) + 'Z'; const blocked = beamShadows(beam, horizonKm(antenna, k)).map(part => shape(...part)).join(''); return <>
      {blocked && <path d={blocked} fill={tone.fault} fillOpacity=".12" stroke={tone.fault} strokeWidth="1.2" strokeDasharray="4 4" />}{beam.open > 0 && <><path d={shape(beam.from, beam.high)} fill={tone.sent} fillOpacity=".18" stroke={tone.sent} strokeWidth="1.6" /></>}
      <rect x={px(storm - 8)} y={py(3)} width={px(16) - px(0)} height={py(0) - py(3)} fill={tone.echo} fillOpacity={sees ? 0.45 : 0.06} stroke={tone.echo} strokeWidth="2" strokeDasharray={sees ? undefined : '4 3'} />
      {ridge > 0 && <><path d={`M${px(24)} ${py(0)}L${px(30)} ${py(ridge)}L${px(36)} ${py(0)}Z`} fill={tone.ground} fillOpacity=".5" stroke={c.ink} strokeWidth="1.8" /><Mark x={px(30)} y={py(ridge) - 8}>ridge</Mark></>}</>; }}</FigurePlot>}</Drawing></PlotStage>
    <Legend items={[['beam', tone.sent, 'band'], ['blocked part', tone.fault, 'band'], ['rain up to 3 km', tone.echo, 'band']]} />
    <ControlGroup title="Beam"><Slider name="Beam elevation" min={0} max={2} step={0.1} value={elevation} onChange={setElevation} format={inUnit('°', 1)} /><Select name="Bending by the air" value={bending} onChange={setBending} options={Object.entries(air).map(([id, [, name]]) => [id, name])} /></ControlGroup>
    <ControlGroup title="Site and storm"><Slider name="Ridge height" min={0} max={1.5} step={0.1} value={ridge} onChange={setRidge} format={inUnit('km', 1)} /><Slider name="Distance to the storm" min={50} max={200} step={10} value={storm} onChange={setStorm} format={inUnit('km')} /><Slider name="Antenna height" min={10} max={500} step={10} value={mast} onChange={setMast} format={inUnit('m')} /></ControlGroup>
    <Metrics items={[['Lowest height seen at the storm', beam.open ? show(beam.lowest, 1, 'km') : 'nothing seen', sees ? 'success' : 'danger'], ['Beam centre at the storm', show(beam.centre, 1, 'km')], ['Beam blocked', show(100 * (1 - beam.open), 0, '%')], ['Horizon at sea level', show(horizonKm(antenna, k), 0, 'km')]]} />
  </Lab>;
}
