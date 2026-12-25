import React, { useState } from 'react';
import { Area, Arrow, c, ChipToggle, ControlGroup, Curve, Dipole, Dot, Drawing, FigurePlot, Fronts, Ground, Guide, Key, Lab, Legend, Mark, Metrics, PlayCycle, Playback, PlotStage, samples, Segmented, show, showIn, Slider, Span, StagePair, tone, useCycle, usePlayhead } from './LabParts.jsx';
import { boundaryPower, coilFlux, coilVoltage, detour, fieldTip, fresnelRadius, planeWave, rayShift, receivedShare, refractedAngle } from './models.js';

const rad = degrees => degrees * Math.PI / 180;

const coil = { fallMs: 2 };
export function CoilLab() {
  const [peak, setPeak] = useState(2);
  const [riseMs, setRiseMs] = useState(1);
  const [turns, setTurns] = useState(10);
  const clock = usePlayhead({ duration: 6, rate: 1.2, step: 0.5, initial: 0.5 });
  const setup = { ...coil, peak, riseMs, turns };
  const [flux, volts] = [coilFlux(clock.time, setup), coilVoltage(clock.time, setup)];
  const state = volts < 0 ? 'the flux is rising' : volts > 0 ? 'the flux is falling' : 'the flux is steady';
  const edges = [0, riseMs, riseMs + 1, riseMs + 3, 6];

  return <Lab caption="Each dot is magnetic field pointing towards you through the coil, and a larger dot means more flux. A voltage appears only while the flux changes. Its size follows the steepness of the flux line, not the height of the line.">
    <StagePair>
      <PlotStage formula="Looking into the coil" status={state}><Drawing height={286} maxWidth={440} label={`A coil with ${show(flux, 2)} microwebers through each turn. The voltage is ${show(volts, 1)} millivolts because ${state}.`}>{width => { const [x, y, r] = [width / 2, 122, 82]; return <>
        <circle cx={x} cy={y} r={r} fill={tone.current} fillOpacity=".08" />
        {[-2, -1, 0, 1, 2].flatMap(i => [-2, -1, 0, 1, 2].map(j => i * i + j * j < 6 && <g key={`${i} ${j}`}><circle cx={x + 30 * i} cy={y + 30 * j} r={11 * Math.sqrt(flux / 2)} fill={tone.current} fillOpacity=".3" stroke={tone.current} strokeWidth="1.4" /><circle cx={x + 30 * i} cy={y + 30 * j} r="1.8" fill={tone.current} /></g>))}
        {[0, 5, 10].map(k => <circle key={k} cx={x} cy={y} r={r + k} fill="none" stroke={tone.frame} strokeWidth="2.6" />)}
        {volts !== 0 && [200, 20].map(a => { const way = volts < 0 ? 1 : -1; const at = d => [x + (r + 22) * Math.cos(rad(d)), y + (r + 22) * Math.sin(rad(d))]; const points = Array.from({ length: 13 }, (_, k) => at(a + way * (k * 4 - 24))); const [[x1, y1], [x2, y2]] = [points[11], points[12]]; return <g key={a}><path d={'M' + points.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')} fill="none" stroke={tone.total} strokeWidth="3" /><Arrow x1={x1} y1={y1} x2={x2} y2={y2} color={tone.total} width={3} head={10} /></g>; })}
        <Mark x={x} y={250} color={tone.total}>{volts === 0 ? 'no push around the coil' : `${show(Math.abs(volts), 1, 'mV')} pushes ${volts < 0 ? 'clockwise' : 'anticlockwise'}`}</Mark><Mark x={x} y={272} color={c.muted}>positive means anticlockwise</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="Over time" status={`${show(clock.time, 1, 'ms')}`}><Drawing height={286} maxWidth={440} label={`Flux rises to ${show(peak, 1)} microwebers in ${show(riseMs, 1)} milliseconds, holds, then falls. The voltage steps are ${show(-turns * peak / riseMs, 1)}, 0 and ${show(turns * peak / coil.fallMs, 1)} millivolts.`}>{width => { const frame = { x: 46, w: width - 62, xDomain: [0, 6] }; return <>
        <FigurePlot {...frame} y={32} h={74} yDomain={[0, 2.2]} yTicks={[0, 1, 2]} yLabel="Flux per turn (µWb)">{(px, py) => <><Curve points={edges.map(t => [t, coilFlux(t, setup)])} px={px} py={py} tone={tone.current} width={2.8} /><Guide d={`M${px(clock.time)} ${py(0)}V${py(2.2)}`} color={c.ink} /><Dot x={px(clock.time)} y={py(flux)} color={tone.current} /></>}</FigurePlot>
        <FigurePlot {...frame} y={144} h={92} yDomain={[-45, 45]} yTicks={[-40, 0, 40]} xTicks={[0, 2, 4, 6]} xLabel="Time (ms)" yLabel="Coil voltage (mV)">{(px, py) => <><path d={edges.slice(0, 4).map((t, k) => { const v = coilVoltage(t + 1e-6, setup); return `${k ? 'V' : `M${px(0)} `}${py(v).toFixed(1)}H${px(edges[k + 1]).toFixed(1)}`; }).join('')} fill="none" stroke={tone.total} strokeWidth="2.8" /><Guide d={`M${px(clock.time)} ${py(-45)}V${py(45)}`} color={c.ink} /><Dot x={px(clock.time)} y={py(volts)} /></>}</FigurePlot></>; }}</Drawing></PlotStage>
    </StagePair>
    <Playback clock={clock} stepLabel="Step 0.5 ms" readout={`time ${show(clock.time, 1, 'ms')}`} />
    <ControlGroup title="Flux through each turn"><Slider name="Highest flux" min={1} max={2} step={0.25} value={peak} onChange={setPeak} format={showIn('µWb', 2)} /><Slider name="Rise time" min={0.5} max={3} step={0.5} value={riseMs} onChange={setRiseMs} format={showIn('ms', 1)} /></ControlGroup>
    <ControlGroup title="Coil"><Slider name="Turns" min={5} max={10} value={turns} onChange={setTurns} /></ControlGroup>
    <Metrics items={[['While the flux rises', show(-turns * peak / riseMs, 1, 'mV')], ['While it holds', '0.0 mV'], ['While it falls in 2 ms', show(turns * peak / coil.fallMs, 1, 'mV')]]} />
  </Lab>;
}

const waves = [['linear', 'Linear'], ['circular', 'Circular']];
export function AntennaTurnLab() {
  const [wave, setWave] = useState('linear');
  const [turn, setTurn] = useState(0);
  const clock = useCycle({ step: 30 });
  const [ex, ey] = fieldTip(wave, clock.time);
  const [ux, uy] = [Math.cos(rad(turn)), Math.sin(rad(turn))];
  const along = ex * ux + ey * uy;
  const share = receivedShare(wave, turn);
  const none = share < 1e-9;

  return <Lab caption="The wave travels towards you. The field arrow has a part that lies along the antenna, like a shadow on the rod. Only that part drives the receiver, and the power follows its square averaged over a cycle.">
    <StagePair>
      <PlotStage formula="Across the path" status={`antenna at ${turn}°`}><Drawing height={278} maxWidth={440} label={`A ${wave} wave and an antenna turned ${turn} degrees. The part of the field along the antenna is ${show(along, 2)} of the peak.`}>{width => { const [x, y, r] = [width / 2, 134, 96]; const at = (a, b) => [x + r * a, y - r * b]; const [tip, foot] = [at(ex, ey), at(along * ux, along * uy)]; return <>
        {wave === 'circular' ? <circle cx={x} cy={y} r={r} fill="none" stroke={tone.sent} strokeWidth="1.8" strokeDasharray="5 5" /> : <Guide d={`M${x - r} ${y}H${x + r}`} color={tone.sent} dash="5 5" />}
        <path d={`M${x - 1.18 * r * ux} ${y + 1.18 * r * uy}L${x + 1.18 * r * ux} ${y - 1.18 * r * uy}`} stroke={tone.frame} strokeWidth="11" strokeOpacity=".45" strokeLinecap="round" /><circle cx={x} cy={y} r="5" fill={c.plot} stroke={c.ink} strokeWidth="2" />
        <Guide d={`M${tip.join(' ')}L${foot.join(' ')}`} color={c.muted} />
        {Math.abs(along) > 0.06 && <Arrow x1={x} y1={y} x2={foot[0]} y2={foot[1]} color={tone.back} width={8} head={18} />}
        {Math.hypot(ex, ey) > 0.06 && <Arrow x1={x} y1={y} x2={tip[0]} y2={tip[1]} color={tone.sent} width={3} head={9} />}</>; }}</Drawing><Key><Legend items={[['field arrow', tone.sent], ['part along the antenna', tone.back], ['antenna rod', tone.frame, 'band']]} /></Key></PlotStage>
      <PlotStage formula="Power taken in" status={`${show(100 * share, 0, '%')} of the best`}><Drawing height={278} maxWidth={440} label={`Power against antenna angle. At ${turn} degrees the antenna takes ${show(100 * share, 0)} percent.`}>{width => <FigurePlot x={50} y={36} w={width - 72} h={186} xDomain={[0, 90]} yDomain={[0, 105]} xTicks={[[0, '0°'], [30, '30°'], [60, '60°'], [90, '90°']]} yTicks={[0, 25, 50, 75, 100]} xLabel="Antenna angle" yLabel="Share of the best (%)">{(px, py) => <>
        {waves.map(([kind]) => <Curve key={kind} points={samples(a => 100 * receivedShare(kind, a), 0, 90)} px={px} py={py} tone={kind === wave ? tone.back : c.muted} width={kind === wave ? 3 : 1.6} dash={kind === 'circular' ? '7 4' : undefined} />)}
        <Guide d={`M${px(turn)} ${py(0)}V${py(100 * share)}`} /><Dot x={px(turn)} y={py(100 * share)} r={6.5} color={tone.back} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['linear wave', wave === 'linear' ? tone.back : c.muted], ['circular wave', wave === 'circular' ? tone.back : c.muted, 'dashed']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Receive antenna"><Slider name="Antenna angle" min={0} max={90} step={5} value={turn} onChange={setTurn} format={showIn('°')} /></ControlGroup>
    <ControlGroup title="Arriving wave"><Segmented label="Polarisation" value={wave} options={waves} onChange={setWave} /><Slider name="Moment in the cycle" min={0} max={360} value={Math.floor(clock.time)} onChange={clock.seek} format={showIn('°')} /><PlayCycle clock={clock} /></ControlGroup>
    <Metrics items={[['Power taken in', show(100 * share, 1, '%')], ['Below the best', none ? 'nothing received' : show(-10 * Math.log10(share), 1, 'dB')]]} />
  </Lab>;
}

/** Ray with short crest lines across it. The line grows with the share of power it carries. */
function Beam({ from, to, gap, share, color, dash }) {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  const size = Math.hypot(dx, dy);
  const [ux, uy] = [dx / size, dy / size];
  const crests = Array.from({ length: Math.max(0, Math.floor((size - 18) / gap)) }, (_, k) => (k + 0.6) * gap).filter(d => d < size - 16);
  return <g opacity={share < 0.004 ? 0 : 1}><path d={crests.map(d => `M${(from[0] + ux * d - uy * 11).toFixed(1)} ${(from[1] + uy * d + ux * 11).toFixed(1)}l${(uy * 22).toFixed(1)} ${(-ux * 22).toFixed(1)}`).join('') || 'M0 0h0'} stroke={color} strokeWidth="1.6" /><Arrow x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} color={color} width={1.2 + 4.5 * Math.sqrt(share)} head={12} dashed={dash} /></g>;
}

const directions = [['in', 'From air into material'], ['out', 'From material into air']];
export function BoundaryLab() {
  const [direction, setDirection] = useState('in');
  const [index, setIndex] = useState(2);
  const [angle, setAngle] = useState(30);
  const [n1, n2] = direction === 'in' ? [1, index] : [index, 1];
  const { inside, te, tm } = boundaryPower(n1, n2, angle);
  const steepest = refractedAngle(n2, n1, 90);
  const quiet = Math.atan(n2 / n1) * 180 / Math.PI;
  const percent = value => show(100 * value, 1, '%');
  const air = <Mark x={12} y={direction === 'in' ? 22 : 254} anchor="start">air</Mark>;

  return <Lab caption="Crest lines cross each ray. They stand closer together in the material because the wave is slower there. The rays are drawn for TE polarisation, and a wider ray carries more power. Inside the material, a wave that arrives too far from the normal cannot leave, so everything returns.">
    <StagePair>
      <PlotStage formula="At the boundary" status={inside === null ? 'nothing passes on' : `leaves at ${show(inside, 1, '°')}`}><Drawing height={266} maxWidth={440} label={`A wave arrives ${angle} degrees from the normal. ${inside === null ? 'It is totally reflected.' : `It continues ${show(inside, 1)} degrees from the normal.`}`}>{width => { const [x, y, size] = [width / 2, 133, 116]; const toward = (degrees, way) => [x + size * Math.sin(rad(degrees)), y + way * size * Math.cos(rad(degrees))]; const [start, back] = [toward(-angle, -1), toward(angle, -1)]; const shift = rayShift(size, angle); return <>
        <rect x="0" y={direction === 'in' ? y : 0} width={width} height={133} fill={tone.current} fillOpacity=".13" /><path d={`M0 ${y}H${width}`} stroke={tone.frame} strokeWidth="2.4" /><Guide d={`M${x} 10V256`} />
        {air}<Mark x={12} y={direction === 'in' ? 254 : 22} anchor="start">{`index ${index.toFixed(1)}`}</Mark><Mark x={x - 6} y={254} anchor="end" color={c.muted}>normal</Mark>
        <Beam from={[start[0] - shift, start[1]]} to={[x - shift, y]} gap={26 / n1} share={1} color={tone.sent} /><Beam from={[x + shift, y]} to={[back[0] + shift, back[1]]} gap={26 / n1} share={te} color={tone.back} dash="8 4" />{inside !== null && <Beam from={[x, y]} to={toward(inside, 1)} gap={26 / n2} share={1 - te} color={tone.total} />}</>; }}</Drawing><Key><Legend items={[['arriving', tone.sent], ['returning', tone.back, 'dashed'], ['passing on', tone.total]]} /></Key></PlotStage>
      <PlotStage formula="Share of power that returns" status={`TE ${show(100 * te, 0, '%')}, TM ${show(100 * tm, 0, '%')}`}><Drawing height={266} maxWidth={440} label={`Returned power against arrival angle for both polarisations. At ${angle} degrees TE returns ${show(100 * te, 1)} percent and TM ${show(100 * tm, 1)} percent.`}>{width => <FigurePlot x={50} y={36} w={width - 72} h={174} xDomain={[0, 90]} yDomain={[0, 105]} xTicks={[[0, '0°'], [30, '30°'], [60, '60°'], [90, '90°']]} yTicks={[0, 50, 100]} xLabel="Arrival angle from the normal" yLabel="Returned (%)">{(px, py) => <>
        {steepest !== null && direction === 'out' && <g><rect x={px(steepest)} y={py(105)} width={px(90) - px(steepest)} height={py(0) - py(105)} fill={tone.limit} fillOpacity=".12" /></g>}
        <Curve points={samples(a => 100 * boundaryPower(n1, n2, a).te, 0, 90, 180)} px={px} py={py} tone={tone.back} width={2.8} /><Curve points={samples(a => 100 * boundaryPower(n1, n2, a).tm, 0, 90, 180)} px={px} py={py} tone={tone.current} width={2.8} dash="7 4" />
        <Guide d={`M${px(angle)} ${py(0)}V${py(105)}`} color={c.ink} /><Dot x={px(angle)} y={py(100 * te)} r={6} color={tone.back} /><Dot x={px(angle)} y={py(100 * tm)} r={6} color={tone.current} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['TE: field out of the picture', tone.back], ['TM: field in the picture', tone.current, 'dashed'], ...(direction === 'out' ? [['everything returns', tone.limit, 'band']] : [])]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Wave"><Slider name="Arrival angle" min={0} max={85} value={angle} onChange={setAngle} format={showIn('°')} /><Segmented label="Direction" value={direction} options={directions} onChange={setDirection} /></ControlGroup>
    <ControlGroup title="Material"><Slider name="Refractive index" min={1.2} max={3} step={0.1} value={index} onChange={setIndex} format={value => value.toFixed(1)} /></ControlGroup>
    <Metrics items={[['Returned, TE', percent(te)], ['Returned, TM', percent(tm)], ['TM returns nothing at', show(quiet, 1, '°')], ['Everything returns beyond', direction === 'out' ? show(steepest, 1, '°') : 'never']]} />
  </Lab>;
}

const span = 1000;
export function ClearanceLab() {
  const [roof, setRoof] = useState(500);
  const [gap, setGap] = useState(5);
  const [frequency, setFrequency] = useState(2.4);
  const { wavelength } = planeWave(frequency * 1e9, 1);
  const zone = along => fresnelRadius(wavelength, along, span - along);
  const radius = zone(roof);
  const extra = detour(gap, roof, span - roof) / wavelength;
  const state = gap <= 0 ? 'blocks the direct path' : gap < radius ? 'enters the zone' : 'stays outside the zone';

  return <Lab caption="Around the direct path lies the first Fresnel zone. A wave that goes by way of its edge travels half a wavelength farther than the direct wave. An obstacle inside the zone can disturb the link even when you can see over it.">
    <StagePair>
      <PlotStage formula="From the side" status={`roof ${state}`}><Drawing height={264} maxWidth={440} label={`A roof ${roof} metres along a 1,000 metre path and ${show(gap, 1)} metres below it. The zone radius there is ${show(radius, 2)} metres.`}>{width => { const [x, y] = [m => 26 + m * (width - 52) / span, m => 94 - m * 6.4]; const edge = way => samples(m => way * zone(m), 0, span, 80).map(([m, h]) => `${x(m).toFixed(1)} ${y(h).toFixed(1)}`); return <>
        <Ground y={226} x1={0} x2={width} depth={10} /><path d={`M${x(0)} ${y(0)}V226M${x(span)} ${y(0)}V226`} stroke={tone.frame} strokeWidth="3" />
        <path d={`M${edge(1).join('L')}L${edge(-1).reverse().join('L')}Z`} fill={tone.sent} fillOpacity=".16" stroke={tone.sent} strokeWidth="1.6" strokeDasharray="5 4" /><path d={`M${x(0)} ${y(0)}H${x(span)}`} stroke={tone.sent} strokeWidth="2.6" />
        <rect x={x(roof) - 11} y={y(-gap)} width="22" height={226 - y(-gap)} fill={tone.frame} fillOpacity=".45" stroke={tone.frame} strokeWidth="2" /><path d={`M${x(0)} ${y(0)}L${x(roof)} ${y(-gap)}L${x(span)} ${y(0)}`} fill="none" stroke={tone.back} strokeWidth="2" strokeDasharray="7 4" />
        <Dipole x={x(0)} y={y(0)} h={24} /><Dipole x={x(span)} y={y(0)} h={24} /><Guide d={`M${x(roof)} ${y(radius)}V${y(0)}`} color={tone.limit} width={2.4} dash="none" /><Mark x={Math.min(width - 92, Math.max(92, x(roof)))} y={y(radius) - 8} color={tone.limit}>{`radius ${show(radius, 2, 'm')}`}</Mark><Mark x={width / 2} y={256}>1,000 m</Mark></>; }}</Drawing><Key><Legend items={[['direct path', tone.sent], ['by way of the roof', tone.back, 'dashed'], ['first Fresnel zone', tone.sent, 'band']]} /></Key></PlotStage>
      <PlotStage formula="Going by the roof" status={`${show(extra, 2)} wavelengths`}><Drawing height={264} maxWidth={440} label={`Extra distance against the space below the path. It reaches half a wavelength at ${show(radius, 2)} metres.`}>{width => <FigurePlot x={50} y={36} w={width - 72} h={172} xDomain={[-4, 12]} yDomain={[0, 1.55]} xTicks={[-4, 0, 4, 8, 12]} yTicks={[0, 0.5, 1, 1.5]} xLabel="Space below the path (m)" yLabel="Extra distance (wavelengths)">{(px, py) => <>
        <rect x={px(Math.max(-4, -radius))} y={py(1.55)} width={px(Math.min(12, radius)) - px(Math.max(-4, -radius))} height={py(0) - py(1.55)} fill={tone.sent} fillOpacity=".12" /><Curve points={samples(m => detour(m, roof, span - roof) / wavelength, -4, 12, 200).filter(([, v]) => v <= 1.55)} px={px} py={py} tone={tone.back} width={2.8} /><Guide d={`M${px(-4)} ${py(0.5)}H${px(12)}`} color={tone.limit} width={2} /><Dot x={px(gap)} y={py(Math.min(1.5, extra))} r={6.5} color={tone.back} open={extra > 1.5} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['extra distance', tone.back], ['half a wavelength', tone.limit, 'dashed'], ['inside the zone', tone.sent, 'band'], ...(extra > 1.5 ? [['above the chart', tone.back, 'open']] : [])]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Roof"><Slider name="Distance from the transmitter" min={100} max={900} step={50} value={roof} onChange={setRoof} format={showIn('m')} /><Slider name="Space below the direct path" min={-4} max={12} step={0.5} value={gap} onChange={setGap} format={showIn('m', 1)} /></ControlGroup>
    <ControlGroup title="Link"><Slider name="Frequency" min={0.6} max={6} step={0.1} value={frequency} onChange={setFrequency} format={showIn('GHz', 1)} /></ControlGroup>
    <Metrics items={[['Zone radius at the roof', show(radius, 2, 'm')], ['Space as a share of the radius', show(100 * gap / radius, 0, '%')], ['Verdict', state]]} />
  </Lab>;
}
