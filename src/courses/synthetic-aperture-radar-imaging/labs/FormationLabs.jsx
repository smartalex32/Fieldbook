import React, { useMemo, useState } from 'react';
import {
  binStrength, burstOn, dopplerShift, foldedDoppler, halfPowerWidth, minimumPrf, MODE_BLOCKS, modeTiming, pointResponse, realApertureFootprint, RECORD_PULSES,
  recordBin, recordResponse, stripmapAzimuthResolution, unambiguousRangeWindow,
} from './models/aperture.js';
import { BANDS, EARTH_RADIUS, toDegrees, toRadians } from './models/common.js';
import { curvedGeometry, groundRangeResolution, horizonLookDeg, roundTripDelay, slantRangeResolution } from './models/geometry.js';
import {
  AngleArc, Arrow, c, Chain, ChipToggle, ControlGroup, Curve, Dot, Drawing, EchoPicture, FigurePlot, Guide, Key, Lab, Land, Legend, Line, Mark,
  Metrics, PlotStage, samples, Satellite, Segmented, show, showIn, Slider, Span, StagePair, tone, View,
} from './LabParts.jsx';

const wavelength = BANDS.c.wavelength;
const sinc = x => Math.abs(x) < 1e-9 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x);

function RayView({ altitude, look }) {
  const g = curvedGeometry({ altitude: altitude * 1000, lookDeg: look });
  const horizon = horizonLookDeg(altitude * 1000);
  const R = EARTH_RADIUS / 1000;
  const flat = altitude / Math.cos(toRadians(look));
  const status = g ? `incidence ${show(g.incidenceDeg, 1)}°` : 'the ray misses Earth';
  const curve = key => a => (key === 'flat' ? altitude / Math.cos(toRadians(a)) : curvedGeometry({ altitude: altitude * 1000, lookDeg: a }).slantRange / 1000);
  return <StagePair>
    <PlotStage formula="Side view, true to scale" status={status} statusLive><Drawing height={292} maxWidth={480} label={`A radar ${altitude} kilometres up looks ${look} degrees from straight down. ${g ? `The ray meets the ground at an incidence of ${show(g.incidenceDeg, 1)} degrees.` : 'The ray passes above the horizon.'}`}>{width => {
      const s = (width - 76) / 3050; const [x0, y0] = [46, 48 + 850 * s]; const at = (a, h = 0) => [x0 + (R + h) * Math.sin(a) * s, y0 + (R - (R + h) * Math.cos(a)) * s];
      const sat = at(0, altitude); const angle = toRadians(look); const arc = g ? toRadians(g.incidenceDeg - look) : 0; const hit = at(arc); const reach = Math.min((width - 10 - x0) / Math.max(0.01, Math.sin(angle)), (280 - sat[1]) / Math.cos(angle)); const end = g ? hit : [sat[0] + reach * Math.sin(angle), sat[1] + reach * Math.cos(angle)];
      const up = at(arc, 520); const flatX = x0 + altitude * Math.tan(angle) * s;
      return <>
        <Land points={samples(a => a, -0.09, 0.47, 60).map(([a]) => at(a)).filter(([x]) => x > 6 && x < width - 6)} base={286} /><Guide d={`M${x0 - 34} ${y0}H${width - 8}`} color={tone.limit} /><Guide d={`M${sat.join(' ')}L${x0} ${y0}`} />
        <View x1={sat[0]} y1={sat[1]} x2={end[0]} y2={end[1]} at={0.5} />{flatX < width - 10 && look > 0 && <Dot x={flatX} y={y0} color={tone.limit} open />}{g && <><Guide d={`M${hit.join(' ')}L${up.join(' ')}`} color={c.ink} /><Dot x={hit[0]} y={hit[1]} color={tone.echo} r={6} /></>}
        {look >= 4 && <AngleArc cx={sat[0]} cy={sat[1]} r={30} startDeg={90 - look} endDeg={90} color={tone.limit} width={2.4} />}{g && look >= 4 && <AngleArc cx={hit[0]} cy={hit[1]} r={30} startDeg={toDegrees(Math.atan2(sat[1] - hit[1], sat[0] - hit[0]))} endDeg={toDegrees(Math.atan2(up[1] - hit[1], up[0] - hit[0]))} color={tone.total} width={2.4} />}
        <Satellite x={sat[0]} y={sat[1]} s={0.8} /><Mark x={sat[0] + 30} y={sat[1] - 8} anchor="start">radar</Mark><Mark x={x0} y={y0 + 20}>nadir</Mark></>;
    }}</Drawing><Key><Legend items={[['ray', tone.sent], ['look angle', tone.limit], ...(g ? [['incidence', tone.total], ['echo', tone.echo, 'dot']] : []), ['flat ground', tone.limit, 'dashed']]} /></Key></PlotStage>
    <PlotStage formula="Distance along the ray" status={g ? `${show(g.slantRange / 1000, 0, 'km')} on a round Earth` : 'no echo'}><Drawing height={292} maxWidth={440} label={`Slant range against look angle. ${g ? `At ${look} degrees it is ${show(g.slantRange / 1000, 0)} kilometres on a round Earth and ${show(flat, 0)} on flat ground.` : 'There is no echo at this angle.'}`}>{width => <FigurePlot x={52} y={38} w={width - 70} h={204} xDomain={[0, 70]} yDomain={[0, 3500]} xTicks={[0, 20, 40, 60].map(v => [v, v + '°'])} yTicks={[0, 1000, 2000, 3000]} xLabel="Look angle" yLabel="Slant range (km)">{(px, py) => <>
      <Curve points={samples(curve('flat'), 0, 70)} px={px} py={py} tone={tone.limit} dash="7 4" /><Curve points={samples(curve('round'), 0, horizon - 1e-6, 120)} px={px} py={py} tone={tone.echo} width={3} /><Guide d={`M${px(horizon)} ${py(0)}V${py(3500)}`} color={tone.fault} width={2} /><Mark x={px(horizon) - 6} y={py(3180)} anchor="end" color={tone.fault}>horizon</Mark><Guide d={`M${px(look)} ${py(0)}V${py(g ? g.slantRange / 1000 : flat)}`} />{g && <Dot x={px(look)} y={py(g.slantRange / 1000)} color={tone.echo} r={6} />}<Dot x={px(look)} y={py(flat)} color={tone.limit} open /></>}</FigurePlot>}</Drawing><Key><Legend items={[['round Earth', tone.echo], ['flat ground', tone.limit, 'dashed']]} /></Key></PlotStage>
  </StagePair>;
}

function ResolutionView({ altitude, look, bandwidth, gap }) {
  const { incidenceDeg } = curvedGeometry({ altitude: altitude * 1000, lookDeg: look });
  const slant = slantRangeResolution(bandwidth * 1e6);
  const ground = groundRangeResolution(bandwidth * 1e6, incidenceDeg);
  const power = x => sinc((x - gap / 2) / ground) ** 2 + sinc((x + gap / 2) / ground) ** 2;
  const curve = samples(power, -80, 80, 320);
  const top = Math.max(...curve.map(([, v]) => v));
  const split = power(0) < 0.98 * top;
  return <StagePair>
    <PlotStage formula="A closer look at the ground" status={`${show(slant, 1, 'm')} along the ray covers ${show(ground, 1, 'm')}`} statusLive><Drawing height={270} maxWidth={440} label={`Pulses arrive at an incidence of ${show(incidenceDeg, 1)} degrees. A slant step of ${show(slant, 1)} metres covers ${show(ground, 1)} metres of level ground.`}>{width => {
      const s = (width - 110) / 60; const [x0, y0] = [78, 196]; const a = toRadians(incidenceDeg); const d = [Math.sin(a), Math.cos(a)]; const w = [d[1], -d[0]]; const q = [x0 + ground * s, y0]; const foot = [q[0] - slant * s * d[0], q[1] - slant * s * d[1]]; const back = Math.min(170, 64 / d[0]);
      return <><Land points={[[6, y0], [width - 6, y0]]} base={y0 + 16} /><View x1={x0 - back * d[0]} y1={y0 - back * d[1]} x2={x0} y2={y0} at={0.4} width={2} /><View x1={q[0] - back * d[0]} y1={y0 - back * d[1]} x2={q[0]} y2={y0} at={0.4} width={2} /><Guide d={`M${x0} ${y0}L${foot[0] + 14 * w[0]} ${foot[1] + 14 * w[1]}`} /><Line d={`M${foot.join(' ')}L${q.join(' ')}`} color={tone.total} width={6} /><Line d={`M${x0} ${y0}H${q[0]}`} color={tone.echo} width={6} /><Mark x={12} y={22} anchor="start">{`incidence ${show(incidenceDeg, 1)}°`}</Mark><Guide d={`M${x0} ${y0 + 34}h${10 * s}`} dash="0" color={c.ink} width={3} /><Mark x={x0 + 10 * s + 10} y={y0 + 39} anchor="start">10 m</Mark></>;
    }}</Drawing><Key><Legend items={[['pulses', tone.sent], ['slant step', tone.total], ['ground covered', tone.echo]]} /></Key></PlotStage>
    <PlotStage formula="Two bright posts in the image" status={split ? (ground < 10 ? 'two peaks, but 10 m samples can miss them' : 'two peaks') : 'one merged peak'} statusLive><Drawing height={270} maxWidth={440} label={`Two posts ${gap} metres apart give ${split ? 'two peaks' : 'one merged peak'} when the ground resolution is ${show(ground, 1)} metres.`}>{width => <FigurePlot x={44} y={38} w={width - 62} h={180} xDomain={[-80, 80]} yDomain={[0, 2]} xTicks={[[-80, '−80'], [-40, '−40'], 0, 40, 80]} yTicks={[0, 1, 2]} xLabel="Distance on the ground (m)" yLabel="Recorded power">{(px, py) => <><Curve points={curve} px={px} py={py} tone={tone.echo} width={2.8} />{Array.from({ length: 17 }, (_, k) => -80 + 10 * k).map(x => <Dot key={x} x={px(x)} y={py(power(x))} r={3.4} color={tone.total} />)}{[-gap / 2, gap / 2].map(x => <path key={x} d={`M${px(x)} ${py(2) + 12}l-6 -10h12z`} fill={tone.limit} />)}</>}</FigurePlot>}</Drawing><Key><Legend items={[['image', tone.echo], ['stored every 10 m', tone.total, 'dot'], ['posts', tone.limit, 'dot']]} /></Key></PlotStage>
  </StagePair>;
}

export function GeometryLab({ initialView = 'geometry' }) {
  const [view, setView] = useState(initialView);
  const [altitude, setAltitude] = useState(693);
  const [look, setLook] = useState(initialView === 'resolution' ? 29 : 35);
  const [bandwidth, setBandwidth] = useState(14);
  const [gap, setGap] = useState(15);
  const resolution = view === 'resolution';
  const used = resolution ? Math.min(55, Math.max(15, look)) : look;
  const g = curvedGeometry({ altitude: altitude * 1000, lookDeg: used });
  const flat = altitude / Math.cos(toRadians(used));
  return <Lab caption={resolution ? 'Level ground, an ideal pulse with no weighting, and two equal posts whose powers add. The stored samples are 10 m apart whatever the resolution.' : 'A smooth round Earth of radius 6,371 km, with light speed in vacuum. Real processors use an ellipsoid and terrain heights.'}>
    {resolution ? <ResolutionView altitude={altitude} look={used} bandwidth={bandwidth} gap={gap} /> : <RayView altitude={altitude} look={used} />}
    <ControlGroup title="View"><Segmented label="Show" value={view} options={[['geometry', 'Angles and range'], ['resolution', 'Range resolution']]} onChange={setView} /></ControlGroup>
    <ControlGroup title="Radar"><Slider name="Look angle" min={resolution ? 15 : 0} max={resolution ? 55 : 70} value={used} onChange={setLook} format={showIn('°')} />{resolution ? <Slider name="Bandwidth" min={10} max={100} value={bandwidth} onChange={setBandwidth} format={showIn('MHz')} /> : <Slider name="Altitude" min={400} max={850} value={altitude} onChange={setAltitude} format={showIn('km')} />}</ControlGroup>
    {resolution && <ControlGroup title="Ground"><Slider name="Distance between the posts" min={5} max={60} value={gap} onChange={setGap} format={showIn('m')} /></ControlGroup>}
    <Metrics items={resolution ? [['Incidence', show(g.incidenceDeg, 1) + '°'], ['Slant resolution', show(slantRangeResolution(bandwidth * 1e6), 2, 'm')], ['Ground resolution', show(groundRangeResolution(bandwidth * 1e6, g.incidenceDeg), 2, 'm')], ['Sample spacing', '10 m']]
      : [['Incidence, round Earth', g ? show(g.incidenceDeg, 2) + '°' : 'No echo'], ['Slant range, round Earth', g ? show(g.slantRange / 1000, 1, 'km') : 'No echo'], ['Slant range, flat ground', show(flat, 1, 'km')], ['Ground range, round Earth', g ? show(g.groundRange / 1000, 1, 'km') : 'No echo'], ['Round-trip delay', g ? show(roundTripDelay(g.slantRange) * 1000, 2, 'ms') : 'No echo']]} />
  </Lab>;
}

const range = 850_000;
const speed = 7_510;
const places = 21;

export function ApertureLab({ initialView = 'focus', initialPlace = 0 }) {
  const [view, setView] = useState(initialView);
  const [length, setLength] = useState(12.3);
  const [percent, setPercent] = useState(100);
  const [place, setPlace] = useState(initialPlace);
  const [prf, setPrf] = useState(1300);
  const footprint = realApertureFootprint({ wavelength, range, antennaLength: length });
  const used = footprint * percent / 100;
  const response = useMemo(() => pointResponse({ wavelength, range, antennaLength: length, apertureFraction: percent / 100, halfWidth: 40, imageSamples: 161 }), [length, percent]);
  const magnitude = useMemo(() => pointResponse({ wavelength, range, antennaLength: length, halfWidth: 40, imageSamples: 41, mode: 'incoherent' }), [length]);
  const here = response[Math.round((place + 40) * 2)][1];
  const need = minimumPrf(speed, length);
  const enough = prf >= need;
  const parts = Array.from({ length: places }, (_, k) => { const u = used * (k / (places - 1) - 0.5); return [Math.abs(sinc(u / footprint)), 720 / wavelength * (Math.hypot(range, u - place) - Math.hypot(range, u))]; });
  const total = parts.reduce((sum, [size]) => sum + size, 0);
  const limited = here > 0.95 ? 'the arrows line up' : here < 0.2 ? 'the arrows almost cancel' : 'the arrows curl';
  const end = footprint / 2 / speed;
  const window = unambiguousRangeWindow(prf) / 1000;

  const focus = <StagePair>
    <PlotStage formula="Echoes from along the path, added" status={limited} statusLive><Drawing height={300} maxWidth={440} label={`The phase expected for a place ${place} metres from the point is removed from 21 echoes. Then ${limited}. The sum is ${show(here, 2)} of the largest possible.`}>{width => {
      const span = (width - 60) * percent / 100; const scaled = parts.map(([size, angle]) => [size / total * span, angle]); const flatStart = (width - span) / 2; let [x, y] = [0, 0]; const seen = scaled.map(([size, angle]) => { x += size * Math.cos(toRadians(angle)); y += size * Math.sin(toRadians(angle)); return [x, y]; }); const xs = [0, ...seen.map(p => p[0])]; const ys = [0, ...seen.map(p => p[1])]; const mid = [(Math.max(...xs) + Math.min(...xs)) / 2, (Math.max(...ys) + Math.min(...ys)) / 2];
      const px = u => width / 2 + u / footprint * (width - 60);
      return <><Mark x={width / 2} y={18}>path in the beam</Mark><Line d={`M${px(-footprint / 2)} 34H${px(footprint / 2)}`} color={tone.frame} dash="4 4" /><Line d={`M${px(-used / 2)} 34H${px(used / 2)}`} color={tone.sent} width={5} />{parts.map((_, k) => <Dot key={k} x={px(used * (k / (places - 1) - 0.5))} y={34} r={2.6} color={tone.sent} />)}<path d={`M${px(-used / 2)} 40L${width / 2} 74L${px(used / 2)} 40`} fill="none" stroke={tone.frame} strokeWidth="1.4" strokeDasharray="3 4" /><Dot x={width / 2} y={76} color={tone.echo} /><Chain x={width / 2 - mid[0]} y={182 + mid[1]} parts={scaled} /><Guide d={`M${flatStart} 284H${flatStart + span}`} color={tone.limit} width={2.4} dash="0" /><Mark x={width / 2} y={276} color={tone.limit}>if all of them lined up</Mark></>;
    }}</Drawing><Key><Legend items={[['path used', tone.sent], ['one echo', tone.echo], ['their sum', tone.total]]} /></Key></PlotStage>
    <PlotStage formula="Image of one small bright point" status={`${show(halfPowerWidth(response), 1, 'm')} wide`}><Drawing height={300} maxWidth={440} label={`Response along the track. The focused peak is ${show(halfPowerWidth(response), 1)} metres wide. At the tested place it is ${show(here, 2)}.`}>{width => <FigurePlot x={44} y={38} w={width - 62} h={212} xDomain={[-40, 40]} yDomain={[0, 1.05]} xTicks={[[-40, '−40'], [-20, '−20'], 0, 20, 40]} yTicks={[0, 0.5, 1]} xLabel="Place tested along the track (m)" yLabel="Size of the sum">{(px, py) => <><Curve points={magnitude} px={px} py={py} tone={tone.limit} dash="7 4" /><Curve points={response} px={px} py={py} tone={tone.echo} width={2.8} /><Guide d={`M${px(place)} ${py(0)}V${py(here)}`} color={tone.total} width={2.2} /><Dot x={px(place)} y={py(here)} color={tone.total} r={6} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['arrows added', tone.echo], ['strengths only', tone.limit, 'dashed'], ['place tested', tone.total, 'dot']]} /></Key></PlotStage>
  </StagePair>;

  const timing = <StagePair>
    <PlotStage formula="Doppler shift as recorded" status={enough ? 'every shift is true' : 'the ends fold over'} statusLive><Drawing height={300} maxWidth={440} label={`The shift changes by ${show(need, 0)} hertz while the point is in the beam. At ${prf} pulses a second ${enough ? 'all of it is recorded correctly' : 'part of it folds to false values'}.`}>{width => {
      const pieces = [[]]; samples(t => foldedDoppler(dopplerShift({ wavelength, range, speed, time: t }), prf), -end, end, 480).forEach((p, k, all) => { if (k && Math.abs(p[1] - all[k - 1][1]) > prf / 2) pieces.push([]); pieces.at(-1).push(p); }); const middle = (pieces.length - 1) / 2;
      return <FigurePlot x={58} y={38} w={width - 76} h={212} xDomain={[-0.8, 0.8]} yDomain={[-2000, 2000]} xTicks={[[-0.5, '−0.5'], 0, 0.5]} yTicks={[[-2000, '−2,000'], [-1000, '−1,000'], 0, [1000, '1,000'], [2000, '2,000']]} xLabel="Time from the closest point (s)" yLabel="Shift (Hz)">{(px, py) => <><Guide d={`M${px(-0.8)} ${py(prf / 2)}H${px(0.8)}M${px(-0.8)} ${py(-prf / 2)}H${px(0.8)}`} color={tone.limit} width={2} />{!enough && <Curve points={samples(t => dopplerShift({ wavelength, range, speed, time: t }), -end, end, 40)} px={px} py={py} tone={tone.frame} dash="2 5" width={1.8} />}{pieces.map((p, k) => p.length > 1 && <Curve key={k} points={p} px={px} py={py} tone={k === middle ? tone.echo : tone.fault} dash={k === middle ? undefined : '6 4'} width={3} />)}</>}</FigurePlot>;
    }}</Drawing><Key><Legend items={[['true shift', tone.echo], ...(enough ? [] : [['false shift', tone.fault, 'dashed']]), ['half the pulse rate', tone.limit, 'dashed']]} /></Key></PlotStage>
    <PlotStage formula="Range that fits between two pulses" status={show(window, 1, 'km')}><Drawing height={300} maxWidth={440} label={`At ${prf} pulses a second the window is ${show(window, 1)} kilometres of slant range.`}>{width => { const x = km => 24 + km / 200 * (width - 48); const y = 128; const count = Math.floor(200 / window) + 1; return <><Mark x={24} y={24} anchor="start">pulses, one after another</Mark>{Array.from({ length: count }, (_, k) => <g key={k}><rect x={x(k * window) + 6} y={y - 28} width={Math.max(0, Math.min(x(200), x((k + 1) * window)) - x(k * window) - 6)} height="28" fill={k ? c.muted : tone.echo} fillOpacity={k ? 0.16 : 0.4} /><rect x={x(k * window) - 3} y={y - 74} width="7" height="74" fill={tone.sent} /></g>)}<Line d={`M${x(0)} ${y}H${x(200)}`} width={2} />{[0, 50, 100, 150, 200].map(v => <g key={v}><Line d={`M${x(v)} ${y}v6`} width={1.6} /><Mark x={x(v)} y={y + 24} mono>{v}</Mark></g>)}<Mark x={width / 2} y={y + 48}>slant range the echoes cover (km)</Mark><Span x1={x(0)} y1={y + 76} x2={x(window)} y2={y + 76} color={tone.total} /><Mark x={x(0)} y={y + 102} anchor="start" color={tone.total}>{`window: ${show(window, 1, 'km')}`}</Mark><Mark x={x(0)} y={y + 128} anchor="start">later echoes arrive together</Mark><Mark x={x(0)} y={y + 148} anchor="start">with those of the next pulse</Mark></>; }}</Drawing><Key><Legend items={[['pulse', tone.sent], ['time to listen', tone.echo, 'band']]} /></Key></PlotStage>
  </StagePair>;

  return <Lab caption={view === 'focus' ? 'One still point 850 km away, seen at 5.55 cm wavelength. The antenna beam makes echoes near the ends of the path weaker. The path itself is not drawn to scale. Half-power width is slightly smaller than the simple resolution formula for the same path.' : 'A radar moving at 7,510 m/s, 850 km from the point. The window leaves out the time taken by the pulse itself and by the echo from straight below.'}>
    {view === 'focus' ? focus : timing}
    <ControlGroup title="View"><Segmented label="Show" value={view} options={[['focus', 'Focusing'], ['timing', 'Pulse rate']]} onChange={setView} /></ControlGroup>
    <ControlGroup title="Radar"><Slider name="Antenna length" min={4} max={18} step={0.1} value={length} onChange={setLength} format={showIn('m', 1)} />{view === 'focus' ? <Slider name="Path used" min={20} max={100} step={5} value={percent} onChange={setPercent} format={showIn('%')} /> : <Slider name="Pulse rate" min={800} max={4000} step={20} value={prf} onChange={setPrf} format={showIn('Hz')} />}</ControlGroup>
    {view === 'focus' && <ControlGroup title="Image"><Slider name="Place tested" min={-20} max={20} step={0.5} value={place} onChange={setPlace} format={showIn('m', 1)} /></ControlGroup>}
    <Metrics items={view === 'focus' ? [['Beam on the ground', show(footprint / 1000, 2, 'km')], ['Path used, length', show(used / 1000, 2, 'km')], ['Focused width', show(halfPowerWidth(response), 2, 'm')], ['Best resolution, whole path', show(stripmapAzimuthResolution(length), 2, 'm')], ['Sum at tested place', show(here, 2)]]
      : [['Lowest safe pulse rate', show(need, 0, 'Hz')], ['Range window', show(window, 1, 'km')], ['Best resolution, whole path', show(stripmapAzimuthResolution(length), 2, 'm')]]} />
  </Lab>;
}

export function FocusingLab({ initialError = 0, initialFollow = true }) {
  const [follow, setFollow] = useState(initialFollow);
  const [error, setError] = useState(initialError);
  const { pulses, collected, response } = useMemo(() => recordResponse({ follow, phaseErrorDeg: error }), [follow, error]);
  const ideal = useMemo(() => recordResponse({}).response, []);
  const peak = Math.max(...response.map(([, v]) => v));
  const size = halfPowerWidth(response);
  const shown = pulses.filter((_, k) => k % 4 === 0);
  const picture = Array.from({ length: RECORD_PULSES }, (_, r) => Array.from({ length: 9 }, (_, k) => binStrength(226 + k - recordBin(2 * r / (RECORD_PULSES - 1) - 1))));
  const state = error === 0 ? 'the phase matches' : `ends turned by ${error}°`;
  return <Lab caption="A teaching record of one still reflector over 33 pulses, with a much shorter path than a real satellite record. All pulses are equally strong. The phase error is zero in the middle and grows with the square of the distance from it.">
    <StagePair>
      <PlotStage formula="Pulses down, delay bins across" status={`${show(100 * collected, 0, '%')} of the echo collected`} statusLive><Drawing height={320} maxWidth={440} label={`The echo drifts from bin 232 to 230 and back. The processor ${follow ? 'follows it' : 'reads only bin 230'} and collects ${show(100 * collected, 0)} percent. ${follow ? 'The arrows show the phase left on nine pulses.' : 'Arrows show the phase left on five of nine pulses. Almost nothing was read from the other four.'}`}>{width => {
        const cellW = 18; const [x, y] = [40, 38]; const cellH = 6.6; const rowY = p => y + (p + 1) / 2 * (RECORD_PULSES - 1) * cellH + cellH / 2; const binX = bin => x + (bin - 226 + 0.5) * cellW; const read = p => follow ? recordBin(p) : 230; const ax = width - 46;
        return <><g transform={`translate(${x} ${y}) scale(${cellW / 6} ${cellH / 6})`}><EchoPicture x={0} y={0} cell={6} rows={picture} /></g>{[-8.5, 8.5].map(d => <path key={d} d={'M' + pulses.map(({ position }) => `${(binX(read(position)) + d).toFixed(1)} ${rowY(position).toFixed(1)}`).join('L')} fill="none" stroke={tone.limit} strokeWidth="2.6" strokeDasharray="6 3" />)}{[226, 230, 234].map(bin => <Mark key={bin} x={binX(bin)} y={y + RECORD_PULSES * cellH + 18} mono>{bin}</Mark>)}<Mark x={binX(230)} y={y + RECORD_PULSES * cellH + 40}>delay bin</Mark><Mark x={x - 8} y={y + 12} anchor="end">1</Mark><Mark x={x - 8} y={y + RECORD_PULSES * cellH} anchor="end">33</Mark><Mark x={ax} y={14}>phase left</Mark>{shown.map(({ position, strength, error: turn }) => { const cy = rowY(position); const len = 18 * strength; return <g key={position}><circle cx={ax} cy={cy} r="2" fill={tone.frame} />{strength > 0.05 && <Arrow x1={ax} y1={cy} x2={ax + len * Math.cos(turn)} y2={cy - len * Math.sin(turn)} color={tone.echo} width={2.4} head={Math.min(7, 2 + len / 3)} />}</g>; })}</>;
      }}</Drawing><Key><Legend items={[['read by the processor', tone.limit, 'dashed'], ['echo that was read', tone.echo]]} /></Key></PlotStage>
      <PlotStage formula="Image of the reflector" status={state} statusLive><Drawing height={320} maxWidth={440} label={`The focused peak reaches ${show(peak, 2)} of its best height and is ${size === null ? 'too wide to measure' : `${show(size, 2)} cells wide`}.`}>{width => <FigurePlot x={44} y={38} w={width - 62} h={226} xDomain={[-6, 6]} yDomain={[0, 1.05]} xTicks={[[-6, '−6'], [-3, '−3'], 0, 3, 6]} yTicks={[0, 0.5, 1]} xLabel="Distance, in resolution cells" yLabel="Size of the sum">{(px, py) => <><Curve points={ideal} px={px} py={py} tone={tone.limit} dash="7 4" /><Curve points={response} px={px} py={py} tone={tone.total} width={3} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['this setting', tone.total], ['no errors', tone.limit, 'dashed']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Processor"><ChipToggle label="Follow the curved delay" checked={follow} onChange={setFollow} /></ControlGroup>
    <ControlGroup title="Path error"><Slider name="Edge phase error" min={0} max={180} step={10} value={error} onChange={setError} format={showIn('°')} /></ControlGroup>
    <Metrics items={[['Echo collected', show(100 * collected, 0, '%')], ['Peak height, best is 1', show(peak, 2)], ['Peak width', size === null ? 'Not measurable' : show(size, 2, 'cells')]]} />
  </Lab>;
}

export function ModesLab() {
  const [mode, setMode] = useState('strips');
  const [strips, setStrips] = useState(1);
  const [staring, setStaring] = useState(3);
  const spot = mode === 'spotlight';
  const { share, resolution } = modeTiming({ antennaLength: 12.3, strips: spot ? 1 : strips, staring: spot ? staring : 1 });
  const full = realApertureFootprint({ wavelength, range, antennaLength: 12.3 }) / speed;
  const name = spot ? 'spotlight' : strips === 1 ? 'one steady strip' : `${strips} strips in turn`;
  return <Lab caption="An ideal 12.3 m antenna at 850 km. Shared strips each get an equal part of the time, with no time lost between them. The beam is wide enough along the track that places between two shaded blocks are still seen in a neighbouring burst, so no ground is missed. Sentinel-1 has no spotlight mode, and its published mode figures also include overlaps and processing choices.">
    <StagePair>
      <PlotStage formula={spot ? 'Ground seen from above' : 'Which strip the beam points at'} status={name} statusLive><Drawing height={270} maxWidth={440} label={spot ? 'The beam turns to keep one small area in view.' : `The beam points at ${strips} ${strips === 1 ? 'strip' : 'strips in turn, in short bursts'}. Time runs along the track.`}>{width => {
        const [x, w] = [16, width - 32]; const y = 66; const h = 32; const place = [width / 2, y + h / 2]; const n = MODE_BLOCKS; return <><Mark x={x} y={18} anchor="start">{spot ? 'flight direction' : 'time, as it flies'}</Mark><Arrow x1={x + 128} y1={14} x2={x + 168} y2={14} color={tone.frame} /><Line d={`M${x} 38H${x + w}`} width={1.6} dash="5 4" />
          {spot ? <>{[-0.36, -0.18, 0, 0.18, 0.36].map(at => <g key={at}><path d={`M${width / 2 + at * w * staring / 4} 38L${place[0] - 22} ${y}H${place[0] + 22}Z`} fill={tone.sent} fillOpacity=".12" stroke={tone.sent} strokeWidth="1.5" /><Dot x={width / 2 + at * w * staring / 4} y={38} color={tone.sent} r={4} /></g>)}<rect x={place[0] - 22} y={y} width="44" height={h} fill={tone.echo} fillOpacity=".6" stroke={tone.echo} strokeWidth="2" /></>
            : Array.from({ length: strips }, (_, k) => <g key={k}><rect x={x} y={y + k * h} width={w} height={h} fill={tone.echo} fillOpacity=".08" stroke={tone.echo} strokeWidth="1.4" />{Array.from({ length: n }, (_, b) => burstOn(b, k, strips) ? <rect key={b} x={x + b * w / n} y={y + k * h} width={w / n} height={h} fill={tone.echo} fillOpacity=".5" shapeRendering="crispEdges" /> : null)}</g>)}
          <circle cx={place[0]} cy={place[1]} r="6" fill={c.plot} stroke={tone.total} strokeWidth="3" /><Mark x={x} y={y + (spot ? 1 : strips) * h + 22} anchor="start">{spot ? 'one small area' : `swath: ${strips} ${strips === 1 ? 'strip' : 'strips'} wide`}</Mark></>;
      }}</Drawing><Key><Legend items={[spot ? ['beam', tone.sent] : ['when the beam is there', tone.echo, 'band'], ['one place', tone.total, 'open']]} /></Key></PlotStage>
      <PlotStage formula="What that place receives" status={`${show(resolution, 1, 'm')} along the track`} statusLive><Drawing height={270} maxWidth={440} label={`The place is watched for ${show(full * share, 2)} seconds, which gives an ideal resolution of ${show(resolution, 1)} metres.`}>{width => { const x = s => 24 + s / (4 * full) * (width - 48); return <><Mark x={24} y={18} anchor="start">time it is watched</Mark><rect x={24} y={28} width={width - 48} height="22" fill="none" stroke={c.grid} strokeWidth="1.4" /><rect x={x(2 * full - full * share / 2)} y={28} width={x(full * share) - 24} height="22" fill={tone.echo} fillOpacity=".5" stroke={tone.echo} strokeWidth="1.8" /><Mark x={width - 24} y={18} anchor="end">{show(full * share, 2, 's')}</Mark><FigurePlot x={44} y={92} w={width - 62} h={126} xDomain={[-60, 60]} yDomain={[0, 1]} xTicks={[[-60, '−60'], [-30, '−30'], 0, 30, 60]} yTicks={[0, 1]} xLabel="Along the track (m)" yLabel="Image of one point">{(px, py) => <Curve points={samples(v => sinc(v / resolution) ** 2, -60, 60, 360)} px={px} py={py} tone={tone.total} width={2.8} />}</FigurePlot></>; }}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Mode"><Segmented label="Beam" value={mode} options={[['strips', 'Strips in turn'], ['spotlight', 'Spotlight']]} onChange={setMode} /></ControlGroup>
    <ControlGroup title="Time">{spot ? <Slider name="Time compared with a steady beam" min={1} max={4} step={0.5} value={staring} onChange={setStaring} format={v => `${v}×`} /> : <Slider name="Number of strips" min={1} max={5} value={strips} onChange={setStrips} format={v => String(v)} />}</ControlGroup>
    <Metrics items={[['Time on the place', show(full * share, 2, 's')], ['Ideal along-track resolution', show(resolution, 1, 'm')], ['Ground covered', spot ? 'One small area' : `${strips} ${strips === 1 ? 'strip' : 'strips'}`]]} />
  </Lab>;
}
