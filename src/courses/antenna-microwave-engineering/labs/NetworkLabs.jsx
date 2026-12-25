import React, { useMemo, useState } from 'react';
import { C, abs, add, arg, div, mul, polar, sub } from './complex.js';
import { Arrow, Box, c, ClippedCurve, ControlGroup, Curve, Dot, Drawing, FigurePlot, Guide, Key, Lab, Label, Legend, Line, Mark, Metrics, PlotStage, samples, Segmented, Select, show, showIn, Slider, SmithGrid, StagePair, tone } from './LabParts.jsx';
import { runsInside, smithLabelSpots } from './drawing-helpers.js';
import { blockedMatchCircles, fractionalBandwidth, gammaOf, lSection, lSectionGamma, matchTrajectory, rotateToward, singleStub, stubGamma, vswrOf } from './matching-models.js';
import { butterworthPrototype, CHEBYSHEV_RIPPLE_DB, chebyshevPrototype, evaluateNetwork, normalisedDelay } from './network-models.js';

const degrees = z => arg(z) * 180 / Math.PI;
const angleText = z => abs(z) < 1e-9 ? 'nothing returns' : show(degrees(z), 1, '°');
const lossDb = size => size < 1e-9 ? 'nothing returns' : show(-20 * Math.log10(size), 2, 'dB');
const inDb = (size, floor = -40) => Math.max(floor, 20 * Math.log10(Math.max(size, 1e-9)));
const level = size => inDb(size, -180);
const complex = ([r, x]) => `${show(r, 1)} ${x < -0.05 ? '−' : '+'} j${show(Math.abs(x), 1)} Ω`;
const trail = (points, at) => 'M' + points.map(point => at(point).map(v => v.toFixed(1)).join(' ')).join('L');

/** Size of one lumped element at the design frequency. A positive series reactance or a negative shunt susceptance is an inductor. */
function partOf(value, series, ghz) {
  const w = 2 * Math.PI * ghz * 1e9;
  if (Math.abs(value) < 1e-9) return { kind: 'none', text: 'not needed' };
  const coil = series ? value > 0 : value < 0;
  const size = coil ? (series ? value / w : -1 / (w * value)) * 1e9 : (series ? -1 / (w * value) : value / w) * 1e12;
  return { kind: coil ? 'coil' : 'plates', text: `${coil ? 'L' : 'C'} = ${show(size, 2, coil ? 'nH' : 'pF')}` };
}

/** Coil or capacitor centred on (x, y), drawn across the line when `down` is set. */
function Part({ x, y, kind, down = false }) {
  const d = kind === 'coil' ? 'M-20 0h4' + 'a4 4 0 0 1 8 0'.repeat(4) + 'h4' : kind === 'plates' ? 'M-20 0h16M4 0h16M-4 -9v18M4 -9v18' : down ? 'M-20 0h12M8 0h12' : 'M-20 0h40';
  return <path transform={`translate(${x} ${y})${down ? ' rotate(90)' : ''}`} d={d} fill="none" stroke={kind === 'none' ? c.axis : c.ink} strokeWidth="2.4" />;
}

const topologies = [['shunt-first', 'Shunt part at the load'], ['series-first', 'Series part at the load'], ['stub', 'Line and open stub']];

function designMatch({ resistance, reactance, topology, branch, f0 }) {
  const load = C(resistance, reactance);
  const start = gammaOf(load);
  if (topology === 'stub') {
    const all = singleStub({ resistance, reactance });
    const pick = all[branch] ?? all[0];
    const walk = samples(k => k, 0, 1, 40).map(([k]) => rotateToward(start, 2 * Math.PI * pick.distance * k));
    const node = walk.at(-1);
    const seen = div(sub(C(1), node), add(C(1), node));
    const second = samples(k => k, 0, 1, 40).map(([k]) => { const y = add(seen, C(0, -pick.susceptance * k)); return div(sub(C(1), y), add(C(1), y)); });
    return { start, first: walk, second, node, q: null, gammaAt: ratio => stubGamma({ resistance, reactance, ...pick, ratio }), stub: pick, parts: [`line ${show(pick.distance, 4, 'λ')}`, `stub ${show(pick.stubLength, 4, 'λ')}`] };
  }
  const design = lSection({ resistance, reactance, topology, branch: branch ? 'high-pass' : 'low-pass' });
  if (!design.feasible) return { start, blocked: blockedMatchCircles({ resistance, reactance, topology }) };
  const series = partOf(design.seriesX, true, f0);
  const shunt = partOf(design.shuntB, false, f0);
  const shuntFirst = topology === 'shunt-first';
  return { start, ...matchTrajectory({ resistance, reactance, topology, ...design }), q: design.q, series, shunt, shuntFirst, gammaAt: ratio => lSectionGamma({ resistance, reactance, topology, ...design, ratio }), parts: shuntFirst ? [`shunt ${shunt.text}`, `series ${series.text}`] : [`series ${series.text}`, `shunt ${shunt.text}`] };
}

export function MatchingLab() {
  const [resistance, setResistance] = useState(100);
  const [reactance, setReactance] = useState(0);
  const [topology, setTopology] = useState('shunt-first');
  const [branch, setBranch] = useState('0');
  const [f0, setF0] = useState(2.5);
  const match = useMemo(() => designMatch({ resistance, reactance, topology, branch: Number(branch), f0 }), [resistance, reactance, topology, branch, f0]);
  const { blocked, start, parts } = match;
  const band = blocked ? null : fractionalBandwidth(match.gammaAt);
  const stub = topology === 'stub';
  const load = complex([resistance, reactance]);
  const stopped = topology === 'series-first' ? 'A part in series keeps' : 'A part across the line keeps';
  const bandText = band ? `${band.clipped ? 'over ' : ''}${show(100 * band.width, 0, '%')}` : 'no network';
  const against = samples(ratio => level(abs(blocked ? start : match.gammaAt(ratio))), 0.5, 1.5, 200);
  const silent = !runsInside(against, -40, 0).runs.length;

  return <Lab caption="The filled dot is the load and the centre of the chart is a perfect 50 Ω match. The first part moves the point along one curve to a halfway place, and the second part carries it to the centre. The match is exact only at the design frequency, because every part changes with frequency.">
    <StagePair>
      <PlotStage formula="Two moves to the centre" status={blocked ? 'this network cannot match the load' : 'matched at f₀'} statusLive><Drawing height={width => Math.min(width, 340) + 20} maxWidth={440} label={blocked ? `Smith chart with the load at ${load}. The first part can only move it round the solid circle, which never meets the dashed circle where one more part could finish.` : `Smith chart. The load at ${load} moves to the centre in two steps: ${parts.join(', then ')}.`}>{(width, height) => { const [x, y] = [width / 2, height / 2]; const r = Math.min(width, 340) / 2 - 16; const at = ([a, b]) => [x + r * a, y - r * b]; const [p, n] = [at(start), at(match.node ?? start)]; const ring = ({ centre, radius }) => samples(a => a, 0, 2 * Math.PI, 90).map(([a]) => at([centre + radius * Math.cos(a), radius * Math.sin(a)]));
        const marks = [[p, 7], [[x, y], 9]].concat(blocked ? [] : [[n, 7]]).map(([[cx, cy], size]) => samples(a => a, 0, 2 * Math.PI, 24).map(([a]) => [cx + size * Math.cos(a), cy + size * Math.sin(a)]));
        const spots = smithLabelSpots({ x, y, r, labels: [0.2, 0.5, 1, 2, 5], paths: [...marks, ...(blocked ? [ring(blocked.reach), ring(blocked.finish)] : [match.first.map(at), match.second.map(at)])] }); return <>
        <SmithGrid x={x} y={y} r={r} labels={[]} />{blocked && <><circle cx={x + r * blocked.reach.centre} cy={y} r={r * blocked.reach.radius} fill="none" stroke={tone.sent} strokeWidth="3.2" /><circle cx={x + r * blocked.finish.centre} cy={y} r={r * blocked.finish.radius} fill="none" stroke={tone.back} strokeWidth="3.2" strokeDasharray="8 4" /></>}{!blocked && <><path d={trail(match.first, at)} fill="none" stroke={tone.sent} strokeWidth="3.6" /><path d={trail(match.second, at)} fill="none" stroke={tone.back} strokeWidth="3.6" strokeDasharray="8 4" /><Dot x={n[0]} y={n[1]} r={6} open color={tone.back} /></>}
        <Dot x={p[0]} y={p[1]} r={6} color={tone.sent} /><circle cx={x} cy={y} r="8" fill="none" stroke={tone.limit} strokeWidth="2.6" />{spots.map(spot => <Label key={spot.value} x={spot.x} y={spot.y} size={13} weight={500} tone={c.muted} mono anchor="start">{String(spot.value)}</Label>)}</>; }}</Drawing><Key><Legend items={[['load', tone.sent, 'dot'], ...(blocked ? [['the first part keeps the load here', tone.sent], ['one more part can finish from here', tone.back, 'dashed']] : [['first part', tone.sent], ['second part', tone.back, 'dashed']]), ['match', tone.limit, 'open']]} /></Key></PlotStage>
      <PlotStage formula="Circuit and its bandwidth" status={blocked ? 'choose the other order' : `usable band ${bandText}`}><Drawing height={360} maxWidth={440} label={blocked ? 'No circuit of this kind matches the load.' : `Circuit: ${parts.join(' and ')}. The usable band below −10 decibels is ${bandText} of the design frequency.`}>{width => { const [left, right] = [16, width - 74]; const y = 50; const near = left + (right - left) * 0.76; const far = left + (right - left) * 0.3; return <>
        {!blocked && !stub && (() => { const [across, along] = match.shuntFirst ? [near, far] : [far, near]; return <><path d={`M${left} ${y}H${along - 20}M${along + 20} ${y}H${right}M${left} ${y + 66}H${right}M${across} ${y}v13M${across} ${y + 53}v13`} stroke={c.ink} strokeWidth="2.4" /><Part x={along} y={y} kind={match.series.kind} /><Part x={across} y={y + 33} kind={match.shunt.kind} down />
          <Mark x={along} y={y - 18}>{match.series.text}</Mark><Mark x={across + (match.shuntFirst ? -14 : 14)} y={y + 38} anchor={match.shuntFirst ? 'end' : 'start'}>{match.shunt.text}</Mark></>; })()}
        {!blocked && stub && (() => { const at = right - 3 - 200 * match.stub.distance; const tall = 200 * match.stub.stubLength; const before = at > 120; const under = !before && right - at > 60; const labelY = y + (before ? Math.min(98, Math.max(30, tall)) : under ? Math.min(98, tall + 20) : 98); return <><path d={`M${left} ${y}H${at}`} stroke={c.ink} strokeWidth="5" /><path d={`M${at} ${y}H${right}`} stroke={tone.sent} strokeWidth="5" />{tall > 0 && <path d={`M${at} ${y}v${tall.toFixed(1)}`} stroke={tone.back} strokeWidth="5" />}<Mark x={left} y={y - 20} anchor="start">50 Ω line</Mark><Mark x={right} y={y - 20} anchor="end" color={tone.sent}>{parts[0]}</Mark><Mark x={at + (under ? 0 : before ? -10 : 10)} y={labelY} anchor={under ? 'middle' : before ? 'end' : 'start'} color={tone.back}>{parts[1]}</Mark><Mark x={width - 8} y={y - 38} anchor="end" color={c.muted}>drawn to scale</Mark></>; })()}
        {blocked ? [stopped, 'the load on the solid circle.', 'Only from the dashed circle can', 'one more part finish.', 'The two circles never meet.'].map((line, k) => <Mark key={line} x={14} y={34 + 21 * k} anchor="start">{line}</Mark>)
          : <Box x={right} y={y - 14} w={66} h={94} lines={['load', `${resistance} Ω`, `${reactance < 0 ? '−' : '+'}j${Math.abs(reactance)} Ω`]} tone={tone.sent} size={13} />}
        <FigurePlot x={46} y={180} w={width - 66} h={122} xDomain={[0.5, 1.5]} yDomain={[-40, 0]} xTicks={[0.5, [1, 'f₀'], 1.5]} yTicks={[-40, -20, 0]} xLabel="Frequency / design frequency" yLabel="|S₁₁| (dB)">{(px, py) => <>{band && <rect x={px(band.low)} y={py(0)} width={px(band.high) - px(band.low)} height={py(-40) - py(0)} fill={tone.limit} fillOpacity=".18" />}<Guide d={`M${px(0.5)} ${py(-10)}H${px(1.5)}`} color={tone.limit} width={2} />{silent ? <Mark x={px(1)} y={py(-33)}>nothing returns</Mark> : <ClippedCurve points={against} low={-40} high={0} px={px} py={py} tone={tone.back} width={2.8} />}</>}</FigurePlot></>; }}</Drawing><Key><Legend items={[[blocked ? 'load without a match' : 'reflection', tone.back], ['−10 dB limit', tone.limit, 'dashed']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Load"><Slider name="Load resistance" min={10} max={200} step={5} value={resistance} onChange={setResistance} format={showIn('Ω')} /><Slider name="Load reactance" min={-100} max={100} step={5} value={reactance} onChange={setReactance} format={showIn('Ω')} /></ControlGroup>
    <ControlGroup title="Matching network"><Select name="Network" value={topology} options={topologies} onChange={setTopology} /><Segmented label="Solution" value={branch} options={[['0', 'First'], ['1', 'Second']]} onChange={setBranch} />{!stub && <Slider name="Design frequency f₀" min={1} max={6} step={0.5} value={f0} onChange={setF0} format={showIn('GHz', 1)} />}</ControlGroup>
    <Metrics items={[['Next to the load', blocked ? 'cannot match' : parts[0]], ['Second part', blocked ? 'cannot match' : parts[1]], ['Band below −10 dB', bandText], ...(stub ? [] : [['Transformation Q', blocked ? 'none' : show(match.q, 2)]]), ['VSWR without a match', show(vswrOf(abs(start)), 2)]]} />
  </Lab>;
}

const twoPorts = [['pad', 'Resistive pad'], ['quarter', 'Quarter-wave section']];

export function SParameterLab() {
  const [network, setNetwork] = useState('pad');
  const [attenuation, setAttenuation] = useState(6);
  const [load, setLoad] = useState(100);
  const [marker, setMarker] = useState(1);
  const pad = network === 'pad';
  const at = ratio => evaluateNetwork({ network, ratio, parameter: pad ? attenuation : load });
  const { s11, s21 } = at(marker);
  const [back, through] = [abs(s11) ** 2, abs(s21) ** 2];
  const heat = Math.max(0, 1 - back - through);
  const silent = abs(at(0.5).s11) < 1e-9;
  const offChart = !silent && level(abs(s11)) < -40;

  return <Lab caption="Send a wave of 1 W into port 1. S₁₁ describes the wave that comes back out of port 1, and S₂₁ the wave that leaves port 2. Square their sizes to get powers. If the two powers add up to less than 1 W, the box turned the rest into heat.">
    <StagePair>
      <PlotStage formula="Where 1 W goes" status={heat > 0.0005 ? `${show(100 * heat, 1, '%')} becomes heat` : 'nothing is lost'}><Drawing height={300} maxWidth={440} label={`Of 1 watt into port 1, ${show(back, 3)} watts return, ${show(through, 3)} watts pass and ${show(heat, 3)} watts become heat.`}>{width => { const [a, b] = [width * 0.34, width * 0.66]; const bar = (share) => (width - 24) * share; return <>
        <Box x={a} y={34} w={b - a} h={84} lines={pad ? ['pad', `${attenuation} dB`] : ['section', show(Math.sqrt(50 * load), 1, 'Ω')]} tone={c.ink} size={13} /><Arrow x1={10} y1={58} x2={a - 6} y2={58} color={tone.sent} width={3} />{back > 1e-9 && <Arrow x1={a - 6} y1={98} x2={10} y2={98} color={tone.back} width={3} dashed="6 3" />}{through > 0.0005 && <Arrow x1={b + 6} y1={78} x2={width - 10} y2={78} color={tone.sent} width={3} />}
        <Mark x={10} y={46} anchor="start">1 W in</Mark><Mark x={10} y={122} anchor="start" color={tone.back}>{back > 1e-9 ? 'S₁₁' : 'S₁₁ = 0'}</Mark><Mark x={width - 10} y={66} anchor="end">S₂₁</Mark><Mark x={12} y={156} anchor="start">Power, out of 1 W</Mark>
        {[['returns', back, tone.back], ['passes', through, tone.sent], ['heat', heat, tone.fault]].map(([name, share, color], k) => <g key={name}><rect x={12} y={186 + 40 * k} width={Math.max(0, bar(share))} height="14" fill={color} fillOpacity=".45" stroke={color} strokeWidth="1.6" /><Mark x={12} y={180 + 40 * k} anchor="start">{name}</Mark><Mark x={width - 12} y={180 + 40 * k} anchor="end" mono>{show(share, 3, 'W')}</Mark></g>)}</>; }}</Drawing></PlotStage>
      <PlotStage formula="Across frequency" status={`marker at ${show(marker, 2)} f₀${offChart ? ', S₁₁ below the chart' : ''}`}><Drawing height={300} maxWidth={440} label={`Sizes of S11 and S21 against frequency. At ${show(marker, 2)} of the design frequency S11 is ${abs(s11) < 1e-9 ? 'zero' : show(inDb(abs(s11), -80), 1) + ' decibels'} and S21 is ${show(inDb(abs(s21)), 2)} decibels.`}>{width => <FigurePlot x={46} y={34} w={width - 66} h={208} xDomain={[0.2, 2]} yDomain={[-40, 0]} xTicks={[0.5, 1, 1.5, 2]} yTicks={[-40, -30, -20, -10, 0]} xLabel="Frequency / f₀" yLabel="Size (dB)">{(px, py) => <><Curve points={samples(r => inDb(abs(at(r).s21)), 0.2, 2, 200)} px={px} py={py} tone={tone.sent} width={2.8} />{!silent && <ClippedCurve points={samples(r => level(abs(at(r).s11)), 0.2, 2, 200)} low={-40} high={0} px={px} py={py} tone={tone.back} width={2.6} dash="7 4" />}<Guide d={`M${px(marker)} ${py(silent ? -32 : -40)}V${py(0)}`} color={c.ink} />{silent && <Mark x={px(1.1)} y={py(-36) + 4} color={tone.back}>S₁₁: nothing returns</Mark>}{offChart && <Arrow x1={px(marker)} y1={py(-40) - 22} x2={px(marker)} y2={py(-40) - 1} color={tone.back} width={2.6} />}<Dot x={px(marker)} y={py(inDb(abs(s21)))} color={tone.sent} />{!silent && !offChart && <Dot x={px(marker)} y={py(level(abs(s11)))} color={tone.back} open />}</>}</FigurePlot>}</Drawing><Key><Legend items={[['S₂₁, passes', tone.sent], ...(silent ? [] : [['S₁₁, returns', tone.back, 'dashed']])]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Two-port box"><Segmented label="Network" value={network} options={twoPorts} onChange={setNetwork} />{pad ? <Slider name="Pad attenuation" min={0} max={20} value={attenuation} onChange={setAttenuation} format={showIn('dB')} /> : <Slider name="Load on port 2" min={25} max={200} step={5} value={load} onChange={setLoad} format={showIn('Ω')} />}</ControlGroup>
    <ControlGroup title="Reading"><Slider name="Marker frequency" min={0.2} max={2} step={0.05} value={marker} onChange={setMarker} format={showIn('f₀', 2)} /></ControlGroup>
    <Metrics items={[['Return loss', lossDb(abs(s11))], ['Insertion loss', show(Math.max(0, -20 * Math.log10(abs(s21))), 2, 'dB')], ['Sum of the two powers', show(back + through, 4)], ['Angle of S₂₁', angleText(s21)]]} />
  </Lab>;
}

export function PlaneShiftLab() {
  const [load, setLoad] = useState(100);
  const [marker, setMarker] = useState(0.5);
  const [shift, setShift] = useState(0);
  const settings = { network: 'quarter', ratio: marker, parameter: load };
  const before = evaluateNetwork(settings);
  const after = evaluateNetwork({ ...settings, referenceShiftTheta: 2 * Math.PI * shift });
  const extra = 360 * shift * marker;

  return <Lab caption="Moving the measuring plane away from the box adds a piece of matched line. The wave that passes through crosses the new piece once, so its arrow turns once by the line’s phase. The returning wave crosses it twice, so its arrow turns twice as far. Neither arrow changes length.">
    <StagePair>
      <PlotStage formula="Where port 1 is measured" status={shift ? `plane moved ${show(shift, 3, 'λ')}` : 'plane at the box'}><Drawing height={300} maxWidth={440} label={`Port 1 is measured ${show(shift, 3)} design wavelengths before the box. The added line delays a wave by ${show(extra, 1)} degrees each way.`}>{width => { const box = width * 0.7; const at = box - (box - 34) * shift / 0.5; return <>
        <Line x1={14} x2={box} y={92} gap={30} /><Box x={box} y={62} w={width - box - 14} h={60} lines={['section', show(Math.sqrt(50 * load), 0, 'Ω')]} tone={c.ink} size={13} /><Guide d={`M${box - 2} 52V132`} color={c.muted} width={2} /><Guide d={`M${at} 44V140`} color={tone.limit} width={2.8} /><Mark x={14} y={26} anchor="start" color={tone.limit}>measuring plane</Mark>
        {shift > 0.05 && <><Arrow x1={at} y1={164} x2={box} y2={164} color={tone.sent} width={2.8} /><Arrow x1={box} y1={208} x2={at} y2={208} color={tone.back} width={2.8} dashed="6 3" /></>}<Mark x={14} y={190} anchor="start">{`going in: ${show(extra, 1, '°')} later`}</Mark><Mark x={14} y={234} anchor="start" color={tone.back}>{`coming back: ${show(extra, 1, '°')} more`}</Mark><Mark x={14} y={272} anchor="start" color={c.muted}>50 Ω line added at port 1</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="S₁₁ and S₂₁ as arrows" status={abs(before.s11) < 1e-9 ? 'S₁₁ is zero, so only S₂₁ turns' : `S₁₁ turns ${show(2 * extra, 0, '°')}`}><Drawing height={width => Math.min(width, 300)} maxWidth={440} label={`S11 has size ${show(abs(after.s11), 3)} and angle ${angleText(after.s11)}. S21 has size ${show(abs(after.s21), 3)} and angle ${angleText(after.s21)}.`}>{(width, height) => { const [x, y] = [width / 2, height / 2]; const r = height / 2 - 24; const tip = ([a, b]) => [x + r * a, y - r * b]; const ray = (z, color, faint) => { const [tx, ty] = tip(z); return abs(z) * r > 4 && (faint ? <Guide d={`M${x} ${y}L${tx.toFixed(1)} ${ty.toFixed(1)}`} color={color} width={2} dash="2 4" /> : <Arrow x1={x} y1={y} x2={tx} y2={ty} color={color} width={3.4} head={10} />); }; const sweep = (key, turns, color) => <path d={trail(samples(k => k, 0, 1, 60).map(([k]) => mul(before[key], polar(1, -k * turns * extra * Math.PI / 180))), tip)} fill="none" stroke={color} strokeWidth="1.8" strokeDasharray="4 3" />; return <>
        <circle cx={x} cy={y} r={r} fill="none" stroke={c.axis} strokeWidth="1.6" /><Guide d={`M${x - r} ${y}H${x + r}M${x} ${y - r}V${y + r}`} color={c.grid} width={1.4} /><Mark x={x} y={y - r - 8}>size 1</Mark>{shift > 0 && <>{sweep('s21', 1, tone.sent)}{sweep('s11', 2, tone.back)}{ray(before.s21, tone.sent, true)}{ray(before.s11, tone.back, true)}</>}{ray(after.s21, tone.sent)}{ray(after.s11, tone.back)}</>; }}</Drawing><Key><Legend items={[['S₂₁', tone.sent], ['S₁₁', tone.back], ['before the move', c.muted, 'dashed']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Measuring plane"><Slider name="Distance from the box" min={0} max={0.5} step={0.025} value={shift} onChange={setShift} format={showIn('λ at f₀', 3)} /></ControlGroup>
    <ControlGroup title="Quarter-wave section"><Slider name="Frequency" min={0.2} max={2} step={0.05} value={marker} onChange={setMarker} format={showIn('f₀', 2)} /><Slider name="Load on port 2" min={25} max={200} step={5} value={load} onChange={setLoad} format={showIn('Ω')} /></ControlGroup>
    <Metrics items={[['Angle of S₁₁', angleText(after.s11)], ['Angle of S₂₁', angleText(after.s21)], ['S₁₁ before the move', angleText(before.s11)], ['Return loss', lossDb(abs(after.s11))]]} />
  </Lab>;
}

const filters = [['butterworth', 'Butterworth, flat'], ['chebyshev', 'Chebyshev, 0.5 dB ripple']];

export function FilterLab() {
  const [network, setNetwork] = useState('butterworth');
  const [order, setOrder] = useState('3');
  const [marker, setMarker] = useState(1);
  const parameter = Number(order);
  const at = ratio => evaluateNetwork({ network, ratio, parameter });
  const { s11, s21 } = at(marker);
  const values = network === 'butterworth' ? butterworthPrototype(parameter) : chebyshevPrototype(parameter, CHEBYSHEV_RIPPLE_DB);
  const passed = 100 * abs(s21) ** 2;
  const edgeLoss = -20 * Math.log10(abs(at(1).s21));

  return <Lab caption="At low frequency the coils hardly resist and the capacitors hardly conduct, so the signal passes. Above the edge the coils block it and the capacitors return it to the source. More parts make the change steeper. These parts have no loss, so whatever does not pass goes back.">
    <StagePair>
      <PlotStage formula="Ladder of parts" status={`${passed < 0.01 ? 'under 0.01%' : show(passed, passed < 1 ? 2 : 0, '%')} of the power passes`}><Drawing height={300} maxWidth={440} label={`Ladder of ${order} parts, starting with a capacitor across the line. At ${show(marker, 2)} of the edge frequency ${show(passed, 2)} percent of the power passes and the rest returns.`}>{width => { const [left, right] = [14, width - 14]; const step = (right - left) / (parameter + 1); const y = 48; const small = Math.min(1, step / 46); return <>
        <path d={`M${left} ${y}H${right}M${left} ${y + 78}H${right}`} stroke={c.ink} strokeWidth="2.2" />{values.map((g, k) => { const x = left + step * (k + 1); return k % 2 ? <g key={k}><path d={`M${x - 20 * small} ${y}h${40 * small}`} stroke={c.plot} strokeWidth="6" /><g transform={`translate(${x} ${y}) scale(${small} 1)`}><Part x={0} y={0} kind="coil" /></g></g> : <g key={k}><path d={`M${x} ${y}V${y + 19}M${x} ${y + 59}V${y + 78}`} stroke={c.ink} strokeWidth="2.2" /><Part x={x} y={y + 39} kind="plates" down /></g>; })}
        {[['passes', passed / 100, tone.sent], ['returns', 1 - passed / 100, tone.back]].map(([name, share, color], k) => <g key={name}><rect x={12} y={186 + 52 * k} width={Math.max(0, (width - 24) * share)} height="20" fill={color} fillOpacity=".45" stroke={color} strokeWidth="1.6" /><Mark x={12} y={180 + 52 * k} anchor="start">{name}</Mark><Mark x={width - 12} y={180 + 52 * k} anchor="end" mono>{show(100 * share, 1, '%')}</Mark></g>)}<Mark x={left} y={22} anchor="start">in</Mark><Mark x={right} y={22} anchor="end">out</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="Across frequency" status={`marker at ${show(marker, 2)} f₀`}><Drawing height={300} maxWidth={440} label={`Transmission and reflection of the filter against frequency. The marker reads ${show(inDb(abs(s21), -80), 2)} decibels of transmission.`}>{width => <FigurePlot x={46} y={34} w={width - 66} h={208} xDomain={[0.2, 2]} yDomain={[-80, 0]} xTicks={[0.5, [1, 'f₀'], 1.5, 2]} yTicks={[-80, -60, -40, -20, 0]} xLabel="Frequency / edge frequency" yLabel="Size (dB)">{(px, py) => <><rect x={px(0.2)} y={py(0)} width={px(1) - px(0.2)} height={py(-80) - py(0)} fill={tone.limit} fillOpacity=".14" /><ClippedCurve points={samples(r => level(abs(at(r).s21)), 0.2, 2, 240)} low={-80} high={0} px={px} py={py} tone={tone.sent} width={2.8} /><ClippedCurve points={samples(r => level(abs(at(r).s11)), 0.2, 2, 360)} low={-80} high={0} px={px} py={py} tone={tone.back} width={2.2} dash="7 4" /><Guide d={`M${px(marker)} ${py(-80)}V${py(0)}`} color={c.ink} /><Dot x={px(marker)} y={py(level(abs(s21)))} color={tone.sent} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['passes', tone.sent], ['returns', tone.back, 'dashed'], ['pass band', tone.limit, 'band']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Filter"><Segmented label="Design" value={network} options={filters} onChange={setNetwork} /><Segmented label="Number of parts" value={order} options={['3', '5', '7'].map(n => [n, n])} onChange={setOrder} /></ControlGroup>
    <ControlGroup title="Reading"><Slider name="Marker frequency" min={0.2} max={2} step={0.05} value={marker} onChange={setMarker} format={showIn('f₀', 2)} /></ControlGroup>
    <Metrics items={[['Loss at the marker', show(Math.max(0, -20 * Math.log10(abs(s21))), 2, 'dB')], ['Loss at f₀', show(edgeLoss, 2, 'dB')], ['Loss at 2 f₀', show(-20 * Math.log10(abs(at(2).s21)), 1, 'dB')], ['Return loss', lossDb(abs(s11))], ['Delay, in periods of f₀', show(normalisedDelay({ network, ratio: marker, parameter }), 2)]]} />
  </Lab>;
}
