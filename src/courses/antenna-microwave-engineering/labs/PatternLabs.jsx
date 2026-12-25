import React, { useMemo, useState } from 'react';
import { Arrow, ArrowSum, c, ControlGroup, Curve, Dot, Drawing, FigurePlot, Guide, Key, Lab, Legend, Mark, Metrics, PlayCycle, PlotStage, PolarCurve, samples, Segmented, Select, show, showIn, Slider, StagePair, tone, useCycle } from './LabParts.jsx';
import { edgePhaseDeg, finiteDistanceField, smallAntennaLimit, shortDipoleResistance } from './field-models.js';
import { analysePatternCut, arrayFieldAt, dipoleFieldAtElevation, directivityFromElevation, FLOOR_DB, gratingLobes, halfPowerSectors, normalisedDb, relativePower, secondBeamStatus, tapers } from './pattern-models.js';
import { ellipse, fieldAt, polarisationLossFactor, receivers, receiverTrace, toDb, trace, waveJones } from './polarisation-models.js';

const radians = degrees => degrees * Math.PI / 180;
const inDb = ratio => 10 * Math.log10(ratio);
const angle = (value, digits = 1) => show(value, digits, '°');
/** Elevation in radians of a direction given clockwise from up, folded onto one side of the wire. */
const elevation = fromUp => Math.asin(Math.max(-1, Math.min(1, Math.cos(radians(fromUp)))));
const scales = [['db', 'Decibels'], ['power', 'Power']];

/** Relative power in one direction, written so that a true zero reads as a null. */
const levelText = power => power < 1e-9 ? 'null' : inDb(power) < -60 ? 'below −60 dB' : show(inDb(power), 1, 'dB');

/** Pattern against angle, with the half-power sectors shaded and the chosen direction marked. */
function CutChart({ width, scale, fieldAt, strongest, sectors, look, height = 176, bottom = FLOOR_DB, children }) {
  const power = scale === 'power';
  const floor = power ? 0 : bottom;
  const level = degrees => power ? relativePower(fieldAt(radians(degrees)), strongest) : normalisedDb(fieldAt(radians(degrees)), strongest, bottom);
  return <FigurePlot x={46} y={34} w={width - 66} h={height} xDomain={[-90, 90]} yDomain={[floor, power ? 1 : 0]} xTicks={[-90, -45, 0, 45, 90]} yTicks={power ? [0, 0.5, 1] : [-40, -30, -20, -10, 0].filter(tick => tick >= bottom)} xLabel="Angle from broadside (°)" yLabel={power ? 'Relative power' : 'Relative level (dB)'}>{(px, py) => <>
    {sectors.map(([from, to]) => <rect key={from} x={px(from)} y={py(power ? 1 : 0)} width={px(to) - px(from)} height={height} fill={tone.limit} fillOpacity=".16" />)}
    {children?.(px, py, level)}
    <Curve points={samples(level, -90, 90, 360)} px={px} py={py} tone={tone.sent} width={2.6} />
    <Guide d={`M${px(look)} ${py(floor)}V${py(power ? 1 : 0)}`} color={c.ink} /><Dot x={px(look)} y={py(level(look))} r={6} />
  </>}</FigurePlot>;
}

export function PatternLab({ initialLength = 0.5 }) {
  const [length, setLength] = useState(initialLength);
  const [look, setLook] = useState(30);
  const [scale, setScale] = useState('db');
  const fieldAt = alpha => dipoleFieldAtElevation(alpha, length);
  const { beam, directivity, sectors } = useMemo(() => {
    const field = alpha => dipoleFieldAtElevation(alpha, length);
    return { beam: analysePatternCut(field), directivity: directivityFromElevation(field), sectors: halfPowerSectors(field) };
  }, [length]);
  const { lowerDeg, upperDeg, strongest } = beam;
  const split = Math.abs(beam.peakAngle) > 0.05;
  const here = relativePower(fieldAt(radians(look)), strongest);
  const current = z => Math.sin(2 * Math.PI * (length / 2 - Math.abs(z)));
  const largest = length >= 0.5 ? 1 : current(0);
  const reversed = length > 1.001;
  const radius = (fromUp) => { const field = fieldAt(elevation(fromUp)); return scale === 'power' ? relativePower(field, strongest) : 1 - normalisedDb(field, strongest) / FLOOR_DB; };

  return <Lab caption="Every short piece of the wire sends its own wave. Straight out from the wire those waves travel equal distances. They arrive in step if all the current flows the same way. A reversed part cancels some of the total. Along other directions they arrive at different times and partly cancel. Along the wire itself nothing is sent.">
    <StagePair>
      <PlotStage formula="Wire and pattern" status={reversed ? 'part of the current is reversed' : 'current all one way'}><Drawing height={width => 2 * Math.min(108, (width - 122) / 2) + 66} maxWidth={440} label={`A wire ${show(length, 2)} wavelengths long, with its current drawn beside it, and its pattern in the plane of the wire. The strongest direction is ${split ? 'plus and minus ' : ''}${show(Math.abs(beam.peakAngle), 1)} degrees from broadside.`}>{(width, height) => {
        const r = Math.min(108, (width - 122) / 2); const [wx, x, y] = [44, 84 + (width - 122) / 2, height / 2 + 2]; const u = 2 * r / 1.5;
        const piece = (from, to) => `M${wx} ${(y - u * from).toFixed(1)}L${samples(current, from, to, 40).map(([z, i]) => `${(wx + 26 * i / largest).toFixed(1)} ${(y - u * z).toFixed(1)}`).join('L')}L${wx} ${(y - u * to).toFixed(1)}Z`;
        const turnAt = length / 2 - 0.5;
        const pieces = reversed ? [[-length / 2, -turnAt, 1], [-turnAt, turnAt, -1], [turnAt, length / 2, 1]] : [[-length / 2, length / 2, 1]];
        const spoke = radians(90 - look);
        return <>
          {pieces.map(([from, to, way]) => <g key={from}><path d={piece(from, to)} fill={tone.current} fillOpacity=".2" stroke={tone.current} strokeWidth="2" strokeDasharray={way < 0 ? '4 3' : undefined} />{u * (to - from) > 16 && <Arrow x1={wx + way * 11} y1={y - u * (from + to) / 2 + 7 * way} x2={wx + way * 11} y2={y - u * (from + to) / 2 - 7 * way} color={tone.current} width={2} head={6} />}</g>)}
          <path d={`M${wx} ${y - u * length / 2}V${y + u * length / 2}`} stroke={c.ink} strokeWidth="4" strokeLinecap="round" /><circle cx={wx} cy={y} r="3.5" fill={c.plot} stroke={c.ink} strokeWidth="2" />
          <circle cx={x} cy={y} r={r} fill="none" stroke={c.axis} strokeWidth="1.4" /><circle cx={x} cy={y} r={r / 2} fill="none" stroke={c.grid} strokeWidth="1.2" />
          <Guide d={`M${x - r} ${y}H${x + r}M${x} ${y - r}V${y + r}`} color={c.axis} width={1.2} />
          <PolarCurve x={x} y={y} r={r} value={radius} step={1} />
          <Guide d={`M${x} ${y}L${x + r * Math.sin(spoke)} ${y - r * Math.cos(spoke)}`} color={c.ink} /><Dot x={x + r * radius(90 - look) * Math.sin(spoke)} y={y - r * radius(90 - look) * Math.cos(spoke)} r={6} />
          <Mark x={x + r + 6} y={y + 5} anchor="start">0°</Mark><Mark x={x} y={y - r - 9}>90°</Mark><Mark x={x} y={y + r + 20}>−90°</Mark></>; }}</Drawing><Key><Legend items={[['current', tone.current], ['pattern', tone.sent], ['chosen direction', tone.total, 'dot']]} /></Key></PlotStage>
      <PlotStage formula="Same pattern, straightened out" status={`${split ? 'tilted beams' : 'beam'} ${angle(upperDeg - lowerDeg)} wide`}><Drawing height={268} maxWidth={440} label={`Level against angle. At ${show(look, 0)} degrees it is ${levelText(here)}. The half-power width is ${show(upperDeg - lowerDeg, 1)} degrees.`}>{width => <CutChart {...{ width, scale, fieldAt, strongest, sectors, look }} />}</Drawing><Key><Legend items={[['above half power', tone.limit, 'band'], ['chosen direction', tone.total, 'dot']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Wire"><Slider name="Dipole length" min={0.1} max={1.5} step={0.05} value={length} onChange={setLength} format={showIn('λ', 2)} /></ControlGroup>
    <ControlGroup title="Reading"><Slider name="Direction from broadside" min={-90} max={90} step={5} value={look} onChange={setLook} format={showIn('°')} /><Segmented label="Scale" value={scale} options={scales} onChange={setScale} /></ControlGroup>
    <Metrics items={[
      ['Directivity', show(inDb(directivity), 2, 'dBi')], ['Half-power width', angle(upperDeg - lowerDeg)],
      ['Strongest at', (split ? '±' : '') + angle(Math.abs(beam.peakAngle))], ['Level this way', levelText(here)],
    ]} />
  </Lab>;
}

export function GainLab() {
  const [length, setLength] = useState(0.5);
  const [efficiency, setEfficiency] = useState(80);
  const [reflection, setReflection] = useState(0.2);
  const { directivity, strongest } = useMemo(() => {
    const field = alpha => dipoleFieldAtElevation(alpha, length);
    return { directivity: directivityFromElevation(field), strongest: analysePatternCut(field).strongest };
  }, [length]);
  const accepted = 100 * (1 - reflection ** 2);
  const radiated = accepted * efficiency / 100;
  const shape = fromUp => directivity * relativePower(dipoleFieldAtElevation(elevation(fromUp), length), strongest);
  const most = 2.5;

  return <Lab caption="Directivity describes only the shape of the pattern, so losses do not change it. Gain counts the power turned to heat. Realised gain also counts the power that the mismatch sends back. A gain of 1, or 0 dBi, matches an ideal antenna that sends the same power in every direction.">
    <StagePair>
      <PlotStage formula="Where the power goes" status={`${show(radiated, 1, '%')} is radiated`}><Drawing height={270} maxWidth={440} label={`${show(accepted, 1)} percent of the offered power enters the antenna and ${show(radiated, 1)} percent is radiated.`}>{width => { const full = width - 24; const x = share => 12 + full * share / 100; return [
        ['Offered by the source', 100, null, 0], ['Enters the antenna', accepted, 'returned', 100 - accepted], ['Leaves as a wave', radiated, 'heat', accepted - radiated],
      ].map(([name, share, lost, gone], k) => { const y = 34 + 82 * k; return <g key={name}><Mark x={12} y={y - 8} anchor="start">{name}</Mark><Mark x={width - 12} y={y - 8} anchor="end" mono>{show(share, 1, '%')}</Mark>
        <rect x={12} y={y} width={x(share) - 12} height="26" fill={k === 2 ? tone.sent : c.ink} fillOpacity={k === 2 ? 0.45 : 0.18} stroke={k === 2 ? tone.sent : c.ink} strokeWidth="1.6" />
        {gone > 0.01 && <rect x={x(share)} y={y} width={x(share + gone) - x(share)} height="26" fill={tone.fault} fillOpacity=".14" stroke={tone.fault} strokeWidth="1.6" strokeDasharray="4 3" />}{lost && <Mark x={width - 12} y={y + 44} anchor="end" color={tone.fault}>{`${lost} ${show(gone, 1, '%')}`}</Mark>}</g>; }); }}</Drawing><Key><Legend items={[['radiated', tone.sent], ['lost at this step', tone.fault, 'dashed']]} /></Key></PlotStage>
      <PlotStage formula="Pattern as a power ratio" status={`peak ${show(directivity * radiated / 100, 2, '× isotropic')}`}><Drawing height={width => 2 * Math.min(124, width / 2 - 34) + 40} maxWidth={440} label={`Directivity peaks at ${show(directivity, 2)} and realised gain at ${show(directivity * radiated / 100, 2)} times an isotropic antenna.`}>{(width, height) => { const r = Math.min(124, width / 2 - 34); const [x, y] = [width / 2, height / 2]; return <>
        <circle cx={x} cy={y} r={r / most} fill="none" stroke={c.ink} strokeWidth="2" strokeDasharray="2 4" /><Guide d={`M${x - r} ${y}H${x + r}M${x} ${y - r}V${y + r}`} color={c.axis} width={1.2} />
        <PolarCurve x={x} y={y} r={r / most} value={shape} step={1} color={tone.total} fill={0} dash="7 4" /><PolarCurve x={x} y={y} r={r / most} value={a => shape(a) * radiated / 100} step={1} />
        <path d={`M${x} ${y - 12}V${y + 12}`} stroke={c.ink} strokeWidth="4" strokeLinecap="round" /><Mark x={x} y={y - r - 5}>along the wire</Mark></>; }}</Drawing><Key><Legend items={[['directivity', tone.total, 'dashed'], ['realised gain', tone.sent], ['isotropic', c.ink, 'dashed']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Losses"><Slider name="Radiation efficiency" min={10} max={100} step={5} value={efficiency} onChange={setEfficiency} format={showIn('%')} /><Slider name="Reflection magnitude |Γ|" min={0} max={0.9} step={0.05} value={reflection} onChange={setReflection} format={showIn('', 2)} /></ControlGroup>
    <ControlGroup title="Wire"><Slider name="Dipole length" min={0.1} max={1} step={0.05} value={length} onChange={setLength} format={showIn('λ', 2)} /></ControlGroup>
    <Metrics items={[['Peak directivity', show(inDb(directivity), 2, 'dBi')], ['Peak gain', show(inDb(directivity * efficiency / 100), 2, 'dBi')], ['Realised gain', show(inDb(directivity * radiated / 100), 2, 'dBi')]]} />
  </Lab>;
}

const besideTheBeam = {
  'stronger-copy': 'a copy is stronger than the beam', 'stronger-lobe': 'a second lobe is stronger', 'full-copy': 'full-strength copy in view',
  'strong-lobe': 'strong second lobe', 'hidden-copy': 'copy hidden by the element pattern', 'one-beam': 'one main beam',
};
const ARRAY_FLOOR = -40;
const elements = [['isotropic', 'Even in all directions'], ['dipole', 'Half-wave dipoles in line']];

export function ArrayLab({ initialScan = 0 }) {
  const [count, setCount] = useState(8);
  const [chosenSpacing, setSpacing] = useState(0.5);
  const [scan, setScan] = useState(initialScan);
  const [look, setLook] = useState(initialScan ? 0 : 10);
  const [taper, setTaper] = useState('uniform');
  const [element, setElement] = useState('isotropic');
  const [scale, setScale] = useState('db');
  const shortest = element === 'dipole' ? 0.5 : 0.25;
  const spacing = Math.max(chosenSpacing, shortest);
  const { weights, fieldAt, beam, directivity, lobes, beside } = useMemo(() => {
    const drive = tapers[taper].weights(count);
    const field = alpha => arrayFieldAt({ alpha, count, spacing, steerDeg: scan, weights: drive, element });
    const aimed = analysePatternCut(field, { steerDeg: scan });
    const copies = gratingLobes({ spacing, steerDeg: scan });
    return { weights: drive, fieldAt: field, beam: aimed, directivity: directivityFromElevation(field) * (aimed.peak / aimed.strongest) ** 2, lobes: copies, beside: secondBeamStatus({ fieldAt: field, copies, beam: aimed }) };
  }, [count, spacing, scan, taper, element]);
  const { lowerDeg, upperDeg, strongest, secondaryDb, firstNulls } = beam;
  const dipoles = element === 'dipole';
  const besides = beside.kind === 'weaker-copy' ? `copy in view, ${show(beside.copyDb, 1, 'dB')}` : besideTheBeam[beside.kind];
  const step = 360 * spacing * (Math.sin(radians(look)) - Math.sin(radians(scan)));
  const total = weights.reduce((sum, w) => sum + w, 0);
  // Phases count from the middle of the row, turned so that the sum always points right.
  const middle = weights.reduce((sum, w, n) => sum + w * Math.cos(radians((n - (count - 1) / 2) * step)), 0) / total;
  const arrows = weights.map((w, n) => ({ size: w / total, degrees: (n - (count - 1) / 2) * step + (middle < 0 ? 180 : 0), color: tone.sent }));
  const sector = lowerDeg !== null && upperDeg !== null;
  const edge = (value, digits = 2) => value === null ? 'outside the view' : angle(value, digits);
  const here = relativePower(fieldAt(radians(look)), strongest);

  return <Lab caption={`Each arrow is the wave from one element. Its length shows how strongly that element is driven. The turn from one arrow to the next combines the difference in path and the difference in feed phase. When that turn is zero or a whole circle, the arrows line up and there is a beam. Where they curl back to their start, there is a null.${element === 'dipole' ? ' The arrows leave out the pattern of each dipole, which can weaken or hide a beam.' : ''}`}>
    <StagePair>
      <PlotStage formula="In the chosen direction" status={`each arrow turns ${show(step, 0, '°')}`}><Drawing height={width => 176 + Math.min(180, (width - 34) / 1.5)} maxWidth={440} label={`${count} elements spaced ${show(spacing, 2)} wavelengths apart, seen from ${show(look, 0)} degrees. Neighbouring waves differ by ${show(step, 0)} degrees. Their sum is ${show(100 * Math.abs(middle), 0)} percent of the most possible.`}>{(width, height) => {
        const size = Math.min(180, (width - 34) / 1.5); const perWave = Math.min(56, width * 0.5 / ((count - 1) * spacing)); const gap = perWave * spacing; const y = 92; const at = n => width / 2 + gap * (n - (count - 1) / 2);
        const [dx, dy] = [Math.sin(radians(look)), Math.cos(radians(look))]; const [bx, by] = [Math.sin(radians(scan)), Math.cos(radians(scan))]; const top = 122; const start = [17 + size / 2 - 0.02 * size, height - size / 2 - 14];
        return <>{weights.map((w, n) => <g key={n}><path d={`M${at(n)} ${y}l${(46 * dx).toFixed(1)} ${(-46 * dy).toFixed(1)}`} stroke={tone.sent} strokeWidth="1.6" /><path d={`M${at(n)} ${y + 6}v${(18 * w).toFixed(1)}`} stroke={tone.current} strokeWidth={Math.min(6, gap * 0.6)} /><circle cx={at(n)} cy={y} r={Math.min(3.5, gap * 0.42)} fill={c.ink} /></g>)}
          <Arrow x1={width / 2 + 14 * bx} y1={y - 14 * by} x2={width / 2 + 76 * bx} y2={y - 76 * by} color={tone.limit} width={2.4} dashed="5 3" />
          <path d={`M${width - 12 - perWave} 22h${perWave}m0 -4v8m${-perWave} -8v8`} fill="none" stroke={c.ink} strokeWidth="1.8" /><Mark x={width - 12} y={42} anchor="end">1 λ</Mark>
          <Mark x={12} y={top + 18} anchor="start">Arrows added end to end</Mark>
          <ArrowSum x={start[0]} y={start[1]} scale={size} parts={arrows} /></>; }}</Drawing><Key><Legend items={[['one element’s wave', tone.sent], ['sum', tone.total], ['drive strength', tone.current, 'band'], ['aimed direction', tone.limit, 'dashed']]} /></Key></PlotStage>
      <PlotStage formula="Every direction" status={besides}><Drawing height={316} maxWidth={440} label={`Array pattern. The aimed beam peaks at ${show(beam.peakAngle, 2)} degrees. ${lobes.length ? `The array factor copies the beam at ${lobes.map(a => show(a, 1)).join(' and ')} degrees.` : 'The array factor makes no copy of the beam.'} Result: ${besides}.`}>{width => <CutChart {...{ width, scale, fieldAt, strongest, look }} height={222} bottom={ARRAY_FLOOR} sectors={sector ? [[lowerDeg, upperDeg]] : []}>{(px, py) => <>
        {dipoles && <Curve points={samples(a => { const field = dipoleFieldAtElevation(radians(a), 0.5); return scale === 'power' ? field ** 2 : normalisedDb(field, 1, ARRAY_FLOOR); }, -90, 90, 120)} px={px} py={py} tone={tone.back} width={2} dash="7 4" />}
        {lobes.map(a => <Guide key={a} d={`M${px(a)} ${py(scale === 'power' ? 0 : ARRAY_FLOOR)}V${py(scale === 'power' ? 1 : 0)}`} color={tone.fault} width={2} dash="2 4" />)}</>}</CutChart>}</Drawing><Key><Legend items={[['array', tone.sent], ...(dipoles ? [['one dipole', tone.back, 'dashed']] : []), ...(sector ? [['beam above half power', tone.limit, 'band']] : []), ...(lobes.length ? [[dipoles ? 'array-factor copy' : 'grating lobe', tone.fault, 'dashed']] : []), ['chosen direction', tone.total, 'dot']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Array"><Slider name="Number of elements" min={2} max={16} value={count} onChange={setCount} /><Slider name="Element spacing" min={shortest} max={1.5} step={0.05} value={spacing} onChange={setSpacing} format={showIn('λ', 2)} /><Slider name="Scan angle" min={-60} max={60} step={5} value={scan} onChange={setScan} format={showIn('°')} /></ControlGroup>
    <ControlGroup title="Elements and drive"><Segmented label="Each element" value={element} options={elements} onChange={setElement} /><Select name="Drive strength" value={taper} options={Object.entries(tapers).map(([key, { label }]) => [key, label])} onChange={setTaper} /></ControlGroup>
    <ControlGroup title="Reading"><Slider name="Chosen direction" min={-90} max={90} value={look} onChange={setLook} format={showIn('°')} /><Segmented label="Scale" value={scale} options={scales} onChange={setScale} /></ControlGroup>
    <Metrics items={[
      ['Beam peak', angle(beam.peakAngle, 2)], ['Beamwidth', sector ? angle(upperDeg - lowerDeg) : 'reaches the edge'], ['Half-power edges', `${edge(lowerDeg)} and ${edge(upperDeg)}`],
      ['First nulls', firstNulls.some(value => value !== null) ? firstNulls.map(value => value === null ? 'none' : angle(value, 2)).join(' and ') : 'none in view'],
      ['Highest other peak', !Number.isFinite(secondaryDb) ? 'none in view' : secondaryDb > 0.05 ? `${show(secondaryDb, 1, 'dB')} above the beam` : show(secondaryDb, 1, 'dB')], [dipoles ? 'Array-factor copies' : 'Grating lobes', lobes.length ? lobes.map(a => angle(a)).join(', ') : 'none in view'],
      ['Beam directivity', show(inDb(directivity), 2, 'dBi')], ['Level this way', levelText(here)],
    ]} />
  </Lab>;
}

export function DistanceLab() {
  const [size, setSize] = useState(8);
  const [fraction, setFraction] = useState(0.25);
  const farFrom = 2 * size ** 2;
  const distance = fraction * farFrom;
  const lag = s => 360 * (Math.hypot(s * size / 2, distance) - distance);
  const parts = Array.from({ length: 12 }, (_, i) => ({ size: 1 / 12, degrees: -lag((2 * i + 1) / 12 - 1), color: tone.sent }));
  const onAxis = finiteDistanceField(size, distance, 0);
  const far = degrees => { const x = Math.PI * size * Math.sin(radians(degrees)); return Math.abs(x) < 1e-6 ? 1 : Math.abs(Math.sin(x) / x); };
  const nullAt = Math.asin(1 / size) * 180 / Math.PI;
  const level = value => Math.max(-30, 20 * Math.log10(Math.max(value, 1e-9)));
  const near = degrees => finiteDistanceField(size, distance, degrees);
  const filled = level(near(nullAt) / onAxis);

  return <Lab caption="The meter stands straight ahead of an evenly lit opening. The edges are farther from it than the centre, so their waves arrive late. Moving the meter back makes the paths more equal. By the usual rule the far field begins where the edges lag by 22.5°.">
    <StagePair>
      <PlotStage formula="How late each part arrives" status={`edges lag ${show(lag(1), 1, '°')}`}><Drawing height={330} maxWidth={440} label={`The edges of an opening ${show(size, 0)} wavelengths wide lag by ${show(lag(1), 1)} degrees at ${show(distance, 0)} wavelengths. Together the parts reach ${show(100 * onAxis, 1)} percent of the most possible.`}>{width => { const scale = Math.min(210, width - 60); return <>
        <FigurePlot x={46} y={34} w={width - 66} h={96} xDomain={[-1, 1]} yDomain={[0, 120]} xTicks={[[-0.97, 'edge'], [0, 'centre'], [0.95, 'edge']]} yTicks={[0, 60, 120]} yLabel="Lag (°)">{(px, py) => <><Curve points={samples(lag, -1, 1, 80)} px={px} py={py} tone={tone.sent} width={2.8} /><Guide d={`M${px(-1)} ${py(22.5)}H${px(1)}`} color={tone.limit} width={2} /></>}</FigurePlot>
        <Mark x={12} y={182} anchor="start">Twelve parts added end to end</Mark><ArrowSum x={(width - scale) / 2} y={204} scale={scale} parts={parts} /></>; }}</Drawing><Key><Legend items={[['one part', tone.sent], ['sum', tone.total], ['22.5° limit', tone.limit, 'dashed']]} /></Key></PlotStage>
      <PlotStage formula="Pattern the meter records" status={fraction >= 1 ? 'far field' : 'too close for the rule'}><Drawing height={330} maxWidth={440} label={`Recorded pattern at ${show(fraction, 2)} times the far-field distance, with the true far pattern. At the first far null the record reads ${show(filled, 1)} decibels.`}>{width => <FigurePlot x={46} y={34} w={width - 66} h={238} xDomain={[-30, 30]} yDomain={[-30, 0]} xTicks={[-30, -15, 0, 15, 30]} yTicks={[-30, -20, -10, 0]} xLabel="Angle (°)" yLabel="Level (dB)">{(px, py) => <><Curve points={samples(a => level(far(a)), -30, 30, 240)} px={px} py={py} tone={tone.total} width={2} dash="6 4" /><Curve points={samples(a => level(near(a) / Math.max(onAxis, 1e-6)), -30, 30, 180).map(([a, v]) => [a, Math.min(0, v)])} px={px} py={py} tone={tone.back} width={2.8} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['recorded here', tone.back], ['true far pattern', tone.total, 'dashed']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Test set-up"><Slider name="Distance as a share of 2D²/λ" min={0.2} max={3} step={0.05} value={fraction} onChange={setFraction} format={showIn('×', 2)} /><Slider name="Opening width D" min={4} max={10} value={size} onChange={setSize} format={showIn('λ')} /></ControlGroup>
    <Metrics items={[['Far field starts at', show(farFrom, 0, 'λ')], ['Meter stands at', show(distance, 1, 'λ')], ['Lag from the rule', show(edgePhaseDeg(size, distance), 1, '°')], ['Gain read too low by', show(-20 * Math.log10(onAxis), 2, 'dB')], ['Reading at the far null', filled <= -30 ? 'below −30 dB' : show(filled, 1, 'dB')]]} />
  </Lab>;
}

export function SmallAntennaLab() {
  const [radius, setRadius] = useState(0.05);
  const [loss, setLoss] = useState(1);
  const { ka, q, bandwidth } = smallAntennaLimit(radius);
  const resistance = shortDipoleResistance(2 * radius, true);
  const efficiency = 100 * resistance / (resistance + loss);
  const log = value => Math.log10(value);

  return <Lab caption="The antenna here is a short dipole as long as the sphere is wide. A smaller sphere leaves less room for the wave to form, so more energy stays stored near the wire and the usable band shrinks. The radiation resistance falls too, so the wire’s own loss takes a larger share.">
    <StagePair>
      <PlotStage formula="Size against one half wavelength" status={`${show(2 * radius, 2, 'λ')} across`}><Drawing height={300} maxWidth={440} label={`A sphere ${show(2 * radius, 2)} wavelengths across. ${show(efficiency, 0)} percent of the accepted power is radiated.`}>{width => { const u = Math.min((width - 24) / 0.5, 620); const [x, y] = [width / 2, 86]; const r = radius * u; const cut = 12 + (width - 24) * efficiency / 100; return <>
        <circle cx={x} cy={y} r={r} fill={tone.sent} fillOpacity=".1" stroke={tone.sent} strokeWidth="2" strokeDasharray="5 4" /><path d={`M${x} ${y - r}V${y + r}`} stroke={c.ink} strokeWidth="4" strokeLinecap="round" />
        <path d={'M' + samples(t => t, 0, 1, 60).map(([t]) => `${(x + (t - 0.5) * 0.5 * u).toFixed(1)} ${(186 - 12 * Math.sin(Math.PI * t)).toFixed(1)}`).join('L')} fill="none" stroke={tone.sent} strokeWidth="2.6" /><Mark x={x} y={206}>half a wavelength, same scale</Mark>
        <rect x={12} y={234} width={Math.max(0, cut - 12)} height="24" fill={tone.sent} fillOpacity=".4" stroke={tone.sent} strokeWidth="1.6" />{loss > 0 && <rect x={cut} y={234} width={width - 12 - cut} height="24" fill={tone.fault} fillOpacity=".14" stroke={tone.fault} strokeWidth="1.6" strokeDasharray="4 3" />}<Mark x={12} y={226} anchor="start">Accepted power</Mark><Mark x={12} y={278} anchor="start">{`wave ${show(efficiency, 0, '%')}`}</Mark><Mark x={width - 12} y={278} anchor="end" color={tone.fault}>{`heat ${show(100 - efficiency, 0, '%')}`}</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="Widest band the size allows" status={`${show(100 * bandwidth, bandwidth < 0.01 ? 2 : 1, '%')} of the centre frequency`}><Drawing height={300} maxWidth={440} label={`Greatest matched bandwidth against sphere radius, on a logarithmic scale. At ${show(radius, 3)} wavelengths it is ${show(100 * bandwidth, 2)} percent.`}>{width => <FigurePlot x={54} y={34} w={width - 74} h={208} xDomain={[0.02, 0.12]} yDomain={[-1, 1.5]} xTicks={[0.02, 0.07, 0.12]} yTicks={[[-1, '0.1'], [0, '1'], [1, '10']]} xLabel="Sphere radius (λ)" yLabel="Bandwidth (%)">{(px, py) => <><Curve points={samples(a => log(100 * smallAntennaLimit(a).bandwidth), 0.02, 0.12, 80)} px={px} py={py} tone={tone.total} width={2.8} /><Dot x={px(radius)} y={py(log(100 * bandwidth))} r={6.5} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['limit for one mode, VSWR 2, no loss', tone.total]]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Antenna"><Slider name="Sphere radius" min={0.02} max={0.12} step={0.001} value={radius} onChange={setRadius} format={showIn('λ', 3)} /><Slider name="Loss resistance" min={0} max={5} step={0.25} value={loss} onChange={setLoss} format={showIn('Ω', 2)} /></ControlGroup>
    <Metrics items={[['Electrical size ka', show(ka, 3)], ['Lowest Q', show(q, 1)], ['Radiation resistance', show(resistance, 2, 'Ω')], ['Radiation efficiency', show(efficiency, 0, '%')]]} />
  </Lab>;
}

const receiverOptions = Object.entries(receivers).map(([key, { label }]) => [key, label]);

export function PolarisationLab() {
  const [ratio, setRatio] = useState(1);
  const [delta, setDelta] = useState(-90);
  const [receiver, setReceiver] = useState('rhcp');
  const clock = useCycle({ step: 30, initial: 60 });
  const wave = ellipse(ratio, delta);
  const taken = polarisationLossFactor(waveJones(ratio, delta), receivers[receiver].jones);
  const turning = wave.kind === 'Linear' ? 'the tip moves on a line' : `the tip turns ${wave.sense.startsWith('Right') ? 'clockwise' : 'anticlockwise'}`;
  const [ex, ey] = fieldAt(ratio, delta, clock.time);
  const part = index => samples(phase => fieldAt(ratio, delta, phase)[index], 0, 360, 120);

  return <Lab caption="A wave can carry two fields at right angles. If they rise and fall together, the total moves along a line. If one runs a quarter cycle behind the other, the total turns. A receiver takes in only the part of the wave that matches its own shape and direction of turning.">
    <StagePair>
      <PlotStage formula="Looking along the travel" status={turning}><Drawing height={width => Math.min(width, 300)} maxWidth={440} label={`${wave.kind} wave: ${turning}. The receiver, ${receivers[receiver].label.toLowerCase()}, takes in ${show(100 * taken, 1)} percent of the power.`}>{(width, height) => { const [x, y] = [width / 2, height / 2]; const r = height / 2 - 34; const at = ([a, b]) => [x + r * a, y + r * b]; const line = points => 'M' + points.map(p => at(p).map(v => v.toFixed(1)).join(' ')).join('L'); return <>
        <Guide d={`M${x - r - 14} ${y}H${x + r + 14}M${x} ${y - r - 14}V${y + r + 14}`} color={c.axis} width={1.4} /><path d={line(receiverTrace(receiver))} fill="none" stroke={tone.back} strokeWidth="9" strokeOpacity=".4" /><path d={line(trace(ratio, delta))} fill="none" stroke={tone.sent} strokeWidth="3" />
        <Arrow x1={x} y1={y} x2={at([ex, ey])[0]} y2={at([ex, ey])[1]} color={tone.total} width={3.4} head={10} /><circle cx={x} cy={y} r="3" fill={c.ink} /><Mark x={x + r + 18} y={y - 8} anchor="end">x</Mark><Mark x={x + 10} y={y + r + 26} anchor="start">y</Mark></>; }}</Drawing><Key><Legend items={[['path of the wave’s field', tone.sent], ['field now', tone.total], ['what the receiver matches', tone.back, 'band']]} /></Key></PlotStage>
      <PlotStage formula="The two fields in time" status={taken < 0.0005 ? 'nothing is taken in' : `${show(100 * taken, 1, '%')} is taken in`}><Drawing height={300} maxWidth={440} label={`Fields along x and y through one cycle. The y field has ${show(ratio, 1)} times the size of the x field and a phase of ${show(delta, 0)} degrees.`}>{width => <>
        <FigurePlot x={46} y={34} w={width - 66} h={146} xDomain={[0, 360]} yDomain={[-1.1, 1.1]} xTicks={[0, 90, 180, 270, 360]} yTicks={[-1, 0, 1]} xLabel="Wave phase (°)" yLabel="Field">{(px, py) => <><Curve points={part(0)} px={px} py={py} tone={tone.sent} width={2.8} /><Curve points={part(1)} px={px} py={py} tone={tone.current} width={2.6} dash="7 4" /><Guide d={`M${px(clock.time)} ${py(-1.1)}V${py(1.1)}`} color={c.ink} /><Dot x={px(clock.time)} y={py(ex)} color={tone.sent} /><Dot x={px(clock.time)} y={py(ey)} color={tone.current} open /></>}</FigurePlot>
        <Mark x={12} y={246} anchor="start">Power taken in</Mark><rect x={12} y={256} width={width - 24} height="20" fill="none" stroke={c.axis} strokeWidth="1.6" /><rect x={12} y={256} width={(width - 24) * taken} height="20" fill={tone.back} fillOpacity=".5" /></>}</Drawing><Key><Legend items={[['field along x', tone.sent], ['field along y', tone.current, 'dashed']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Wave"><Slider name="Amplitude ratio Ey/Ex" min={0} max={2} step={0.1} value={ratio} onChange={setRatio} format={showIn('', 1)} /><Slider name="Phase difference δ" min={-180} max={180} step={15} value={delta} onChange={setDelta} format={showIn('°')} /></ControlGroup>
    <ControlGroup title="Receiver and moment"><Select name="Receiving antenna" value={receiver} options={receiverOptions} onChange={setReceiver} /><Slider name="Moment in the cycle" min={0} max={360} value={Math.floor(clock.time)} onChange={clock.seek} format={showIn('°')} /><PlayCycle clock={clock} noun="wave" /></ControlGroup>
    <Metrics items={[['Kind of wave', wave.kind], ['Sense', wave.kind === 'Linear' ? 'no turning' : wave.sense.startsWith('Right') ? 'right-handed' : 'left-handed'], ['Axial ratio', Number.isFinite(wave.axialRatioDb) ? show(wave.axialRatioDb, 2, 'dB') : 'no limit, a line'], ['Tilt of the long axis', wave.tiltDeg === null ? 'none for a circle' : angle(wave.tiltDeg)], ['Loss factor', show(taken, 3)], ['Polarisation loss', taken < 1e-6 ? 'nothing received' : show(-toDb(taken), 2, 'dB')]]} />
  </Lab>;
}
