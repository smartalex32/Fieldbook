import React, { useState } from 'react';
import { contributions, coverage, echoMargin, gratingAngles, halfPowerWidth, rowLevel, steeringStep, surface } from './antenna-models.js';
import { Arrow, c, ControlGroup, Curve, Drawing, FigurePlot, Guide, inUnit, Key, Lab, Legend, Line, linePath, Mark, Metrics, Plane, PlotStage, samples, Select, show, signed, Slider, Span, StagePair, tone } from './parts.jsx';

function Tips({ list, x, y, k, width = 2.4 }) {
  let p = [x, y];
  return <>{list.map(([a, b], i) => { const q = [p[0] + a * k, p[1] - b * k]; const el = <path key={i} d={`M${p.map(v => v.toFixed(1)).join(' ')}L${q.map(v => v.toFixed(1)).join(' ')}`} stroke={i % 2 ? tone.echo : tone.frame} strokeWidth={width} strokeLinecap="round" />; p = q; return el; })}<Arrow x1={x} y1={y} x2={p[0]} y2={p[1]} color={c.ink} width={2.6} /></>;
}
const angleTicks = [[-90, '−90'], [-45, '−45'], 0, 45, 90];
export function ArrayLab({ steering = false }) {
  const [count, setCount] = useState(16);
  const [spacing, setSpacing] = useState(0.5);
  const [steer, setSteer] = useState(steering ? 30 : 0);
  const [taper, setTaper] = useState('even');
  const [look, setLook] = useState(steering ? 30 : 0);
  const row = { count, spacing, steer, taper }; const level = rowLevel(row, look); const list = contributions(row, look); const lobes = gratingAngles(row); const width = halfPowerWidth(row);
  return <Lab caption="Each stroke in “Waves added” is the wave from one element, turned by its phase. They are joined end to end, and the arrow is their sum. The model is one straight row of ideal elements that each see equally well in every direction. Levels are one-way. An echo passes through the pattern twice.">
    <StagePair>
      <PlotStage formula={`Waves added toward ${show(look, 0, '°')}`} status={level > -1 ? 'nearly in step' : level > -10 ? 'partly in step' : 'mostly cancelled'}><Drawing height={270} maxWidth={440} label={`${count} elements. Toward ${look} degrees their waves add to ${show(100 * 10 ** (level / 20), 0)} per cent of the largest possible sum.`}>{w => { const gap = Math.min(16, (w - 50) / count); const x0 = w / 2 - gap * (count - 1) / 2; const a = look * Math.PI / 180; const size = Math.min(w - 40, 220); const pts = list.reduce((all, [x, y]) => [...all, [all.at(-1)[0] + x, all.at(-1)[1] + y]], [[0, 0]]); const mid = v => (Math.min(...pts.map(p => p[v])) + Math.max(...pts.map(p => p[v]))) / 2; return <>
        {Array.from({ length: count }, (_, k) => <rect key={k} x={x0 + gap * k - 3} y={228} width="6" height="14" fill={c.plot} stroke={c.ink} strokeWidth="1.6" />)}<Mark x={w / 2} y={262}>{`row of ${count} elements`}</Mark><Arrow x1={w / 2} y1={220} x2={w / 2 + 52 * Math.sin(a)} y2={220 - 52 * Math.cos(a)} color={tone.sent} width={2.4} />
        <Tips list={list} x={w / 2 - mid(0) * size} y={80 + mid(1) * size} k={size} /></>; }}</Drawing></PlotStage>
      <PlotStage formula="Response in every direction" status={lobes.length ? 'extra main beam' : 'one main beam'} tone={lobes.length ? 'danger' : 'success'}><Drawing height={270} maxWidth={440} label={`Pattern in decibels from minus 90 to 90 degrees. Main beam at ${steer} degrees${width ? `, ${show(width, 1)} degrees wide` : ''}. ${lobes.length ? `Extra beams at ${lobes.map(v => show(v, 1)).join(' and ')} degrees.` : ''}`}>{w => <FigurePlot x={48} y={32} w={w - 64} h={186} xDomain={[-90, 90]} yDomain={[-50, 3]} xTicks={angleTicks} yTicks={[[-40, '−40'], [-30, '−30'], [-20, '−20'], [-10, '−10'], 0]} yLabel="Response (dB)" xLabel="Direction from straight ahead (°)">{(px, py) => <>
        <Curve points={samples(v => rowLevel(row, v), -90, 90, 540)} px={px} py={py} tone={tone.sent} width={2} />{lobes.map(v => <circle key={v} cx={px(v)} cy={py(3) + 6} r="5.5" fill={tone.fault} stroke={c.plot} strokeWidth="1.8" />)}<Guide d={`M${px(look)} ${py(-50)}V${py(level)}`} color={c.ink} /><circle cx={px(look)} cy={py(level)} r="5.5" fill={tone.echo} stroke={c.plot} strokeWidth="1.8" /></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Legend items={[['response of the row', tone.sent], ['direction you test', tone.echo, 'marker'], ...(lobes.length ? [['extra main beam', tone.fault, 'marker']] : [])]} />
    <ControlGroup title="Antenna"><Slider name="Number of elements" min={4} max={32} step={2} value={count} onChange={setCount} format={value => String(value)} /><Select name="Strength across the row" value={taper} onChange={setTaper} options={[['even', 'Even'], ['edge', 'Weaker at the ends']]} />{steering && <Slider name="Element spacing" min={0.4} max={1} step={0.05} value={spacing} onChange={setSpacing} format={inUnit('λ', 2)} />}</ControlGroup>
    <ControlGroup title="Directions">{steering && <Slider name="Steer the beam to" min={-60} max={60} step={5} value={steer} onChange={setSteer} format={inUnit('°')} />}<Slider name="Direction you test" min={-90} max={90} value={look} onChange={setLook} format={inUnit('°')} /></ControlGroup>
    <Metrics items={[['Main beam width at half power', width ? show(width, 1, '°') : 'reaches the edge'], ['Row length', show(count * spacing, 1, 'λ')], ['Level in the tested direction', level <= -50 ? 'below −50 dB' : show(level, 1, 'dB')], ...(steering ? [['Phase step per element', signed(steeringStep(spacing, steer), 0, '°')]] : [])]} />
  </Lab>;
}

const beams = { pencil: 'Pencil beam', fan: 'Fan beam', shaped: 'Shaped beam' };
export function CoverageLab() {
  const [kind, setKind] = useState('pencil');
  const [tilt, setTilt] = useState(4);
  const [height, setHeight] = useState(8);
  const [ground, setGround] = useState(40);
  const reach = coverage(kind, tilt); const margin = echoMargin(kind, tilt, height, ground); const seen = margin >= 0;
  const cover = samples(g => echoMargin(kind, tilt, height, g), 2, 200, 396).filter(([, m]) => m >= 0).length * 0.5;
  return <Lab caption="Each antenna sends out the same total power. The outline shows where one kind of civil airliner would be detected. The upper picture stops at a height of 20 km. The Earth is flat in this model and the wave has no other losses. A shaped beam sends less power upward, where aircraft at a given height are closer.">
    <PlotStage formula={beams[kind]} status={seen ? 'aircraft detected' : 'aircraft missed'} tone={seen ? 'success' : 'danger'}><Drawing height={250} label={`Side view of the coverage of a ${beams[kind].toLowerCase()}. An aircraft at ${height} kilometres height and ${ground} kilometres distance is ${seen ? 'detected' : 'missed'}.`}>{w => <FigurePlot x={42} y={30} w={w - 60} h={168} xDomain={[0, 200]} yDomain={[0, 20]} xTicks={[0, 50, 100, 150, 200]} yTicks={[0, 5, 10, 15, 20]} yLabel="Height (km)" xLabel="Distance along the ground (km)">{(px, py) => <><clipPath id={'cover-' + kind}><rect x={px(0)} y={py(20)} width={px(200) - px(0)} height={py(0) - py(20)} /></clipPath><path clipPath={`url(#cover-${kind})`} d={`M${px(0)} ${py(0)}L` + samples(reach, 0, 80, 320).map(([a, r]) => `${px(r * Math.cos(a * Math.PI / 180)).toFixed(1)} ${py(r * Math.sin(a * Math.PI / 180)).toFixed(1)}`).join('L') + 'Z'} fill={tone.sent} fillOpacity=".2" stroke={tone.sent} strokeWidth="2" /><Guide d={`M${px(0)} ${py(height)}H${px(200)}`} color={c.ink} /><g transform={`translate(${px(ground)} ${py(height)})`}><Plane x={0} y={0} s={0.62} color={seen ? tone.echo : tone.fault} /></g></>}</FigurePlot>}</Drawing></PlotStage>
    <PlotStage formula={`Echo from ${height} km height`} status={seen ? `${show(margin, 0, 'dB')} to spare` : margin <= -30 ? 'far too weak' : `${show(-margin, 0, 'dB')} too weak`} tone={seen ? 'success' : 'danger'}><Drawing height={210} label={`Echo strength above the detection limit against distance. At ${ground} kilometres it is ${show(margin, 0)} decibels.`}>{w => <FigurePlot x={48} y={30} w={w - 66} h={126} xDomain={[0, 200]} yDomain={[-30, 60]} xTicks={[0, 50, 100, 150, 200]} yTicks={[[-20, '−20'], 0, 20, 40, 60]} yLabel="Above the limit (dB)" xLabel="Distance along the ground (km)">{(px, py) => <><Guide d={`M${px(0)} ${py(0)}H${px(200)}`} color={tone.limit} dash="6 4" width={2} /><Curve points={samples(g => Math.min(60, echoMargin(kind, tilt, height, g)), 1, 200, 398)} px={px} py={py} tone={tone.echo} /><circle cx={px(ground)} cy={py(Math.min(60, margin))} r="6" fill={seen ? tone.echo : c.plot} stroke={seen ? tone.echo : tone.fault} strokeWidth="2.6" /></>}</FigurePlot>}</Drawing></PlotStage>
    <ControlGroup title="Antenna"><Select name="Beam shape" value={kind} onChange={setKind} options={Object.entries(beams)} /><Slider name="Beam elevation" min={1} max={12} value={tilt} onChange={setTilt} format={inUnit('°')} /></ControlGroup>
    <ControlGroup title="Aircraft"><Slider name="Height" min={2} max={12} value={height} onChange={setHeight} format={inUnit('km')} /><Slider name="Distance along the ground" min={5} max={195} step={5} value={ground} onChange={setGround} format={inUnit('km')} /></ControlGroup>
    <Metrics items={[['Length of path detected at this height', show(cover, 0, 'km')], ['Aircraft elevation angle', show(Math.atan2(height, ground) * 180 / Math.PI, 1, '°')]]} />
  </Lab>;
}

export function SurfaceLab() {
  const [wave, setWave] = useState(30);
  const [error, setError] = useState(1);
  const s = surface(error, wave);
  return <Lab caption="The dish has 24 test points with random bumps. An error in height counts twice, on the way to the surface and away from it. The loss follows Ruze’s formula for many small random errors. It does not describe a dish that is bent as a whole.">
    <StagePair>
      <PlotStage formula="Surface and wave" status={`${show(error, 1)} mm of roughness`}><Drawing height={250} maxWidth={440} label={`Surface with ${show(error, 2)} millimetres of roughness beside a wave of ${wave} millimetres. The phases spread by ${show(s.spreadDeg, 0)} degrees.`}>{w => { const x = k => 20 + k * (w - 40) / 23; const size = Math.min(w - 40, 230); let p = [(w - size) / 2, 196]; return <><Guide d={`M14 66H${w - 14}`} color={tone.truth} dash="6 4" /><path d={'M' + s.heights.map((h, k) => `${x(k)} ${66 - h * 9}`).join('L')} fill="none" stroke={c.ink} strokeWidth="3" /><Mark x={14} y={18} anchor="start">surface, heights ×20</Mark><Mark x={14} y={128} anchor="start">the 24 waves joined end to end</Mark>
        {s.phases.map((phase, k) => { const q = [p[0] + size / 24 * Math.cos(phase), p[1] - size / 24 * Math.sin(phase)]; const el = <path key={k} d={`M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}`} stroke={k % 2 ? tone.echo : tone.frame} strokeWidth="3.4" />; p = q; return el; })}<Guide d={`M${(w - size) / 2} 236h${size}`} color={tone.truth} dash="6 4" /></>; }}</Drawing><Key><Legend items={[['perfect surface', tone.truth, 'dashed'], ['wave from each part', tone.echo]]} /></Key></PlotStage>
      <PlotStage formula="Loss of gain" status={show(s.lossDb, 2, 'dB')} tone={s.lossDb < -3 ? 'danger' : 'primary'}><Drawing height={250} maxWidth={440} label={`With ${show(error, 2)} millimetres of roughness the gain changes by ${show(s.lossDb, 2)} decibels at ${wave} millimetres wavelength.`}>{w => <FigurePlot x={48} y={32} w={w - 64} h={166} xDomain={[10, 100]} yDomain={[-30, 0]} xTicks={[10, 40, 70, 100]} yTicks={[[-30, '−30'], [-20, '−20'], [-10, '−10'], 0]} yLabel="Change of gain (dB)" xLabel="Wavelength (mm)">{(px, py) => <><Curve points={samples(v => surface(error, v).lossDb, 10, 100, 180)} px={px} py={py} tone={tone.echo} /><circle cx={px(wave)} cy={py(s.lossDb)} r="6" fill={tone.echo} stroke={c.plot} strokeWidth="2" /></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Dish and wave"><Slider name="Wavelength" min={10} max={100} step={5} value={wave} onChange={setWave} format={inUnit('mm')} /><Slider name="Surface error (RMS)" min={0} max={2} step={0.1} value={error} onChange={setError} format={inUnit('mm', 1)} /></ControlGroup>
    <Metrics items={[['Change of gain', show(s.lossDb, 2, 'dB')], ['Gain that is left', show(100 * s.kept, 0, '%')], ['Spread of the phases', show(s.spreadDeg, 0, '°')]]} />
  </Lab>;
}
