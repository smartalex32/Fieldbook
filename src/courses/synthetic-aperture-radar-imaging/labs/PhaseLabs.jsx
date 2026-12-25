import React, { useMemo, useState } from 'react';
import { BANDS } from './models/common.js';
import { fitMotion, lineOfSight, motionSeries } from './models/deformation.js';
import { coherenceWindows, phaseNoise, phaseScene, stackedLine, stackVerdict, windowArrows } from './models/phase.js';
import {
  Arrow, c, ChipToggle, ControlGroup, Curve, Dot, Drawing, FigurePlot, Guide, Key, Lab, Land, Legend, Line, Mark, Metrics, PhasePicture,
  PhaseScale, PlotStage, radians, Segmented, show, showIn, Slider, StagePair, tone, View,
} from './LabParts.jsx';

const cBand = BANDS.c.wavelength;
const signed = (value, digits, unit) => (value > 0.5 * 10 ** -digits ? '+' : '') + show(value, digits, unit);

/** Breaks a line wherever the wrapped value jumps. */
const pieces = points => points.reduce((all, p) => { if (Math.abs(p[1] - all.at(-1).at(-1)?.[1]) > Math.PI) all.push([]); all.at(-1).push(p); return all; }, [[]]);

export function InterferogramLab({ initialMotion = -4, initialBaseline = 0, initialHeightError = 0 }) {
  const [band, setBand] = useState('c');
  const [motion, setMotion] = useState(initialMotion);
  const [baseline, setBaseline] = useState(initialBaseline);
  const [heightError, setHeightError] = useState(initialHeightError);
  const [reference, setReference] = useState('edge');
  const { wavelength } = BANDS[band];
  const scene = phaseScene({ wavelength, displacement: motion / 100, baseline, heightError, reference });
  const { width: cols, height: lines, values, row, referenceCol, transect, ambiguity } = scene;
  const peak = Math.max(...values.map(p => Math.abs(p.phase)));
  const turns = peak / (2 * Math.PI);
  const size = [1, 3, 7].find(n => n * Math.PI >= peak + 0.05) ?? 9;
  const state = peak < 0.05 ? 'no phase difference' : turns <= 0.5 ? 'less than half a turn' : `up to ${show(turns, 1)} turns`;
  return <Lab caption="A made-up bowl of motion and a separate bump of height error, seen from 800 km at 35° incidence. Motion towards the radar gives negative phase with the earlier image first. Weather, noise and lost coherence are left out.">
    <StagePair>
      <PlotStage formula="Wrapped phase map, 10 km across" status={state} statusLive><Drawing height={w => Math.round((w - 16) * 0.75) + 60} maxWidth={440} label={`Phase map with ${state}. The reference is at the ${reference === 'edge' ? 'edge' : 'centre'}.`}>{width => { const cell = (width - 16) / cols; const [x, y] = [8 + (referenceCol + 0.5) * cell, 8 + (row + 0.5) * cell]; return <><PhasePicture x={8} y={8} cell={cell} rows={Array.from({ length: lines }, (_, r) => values.slice(r * cols, (r + 1) * cols).map(p => p.phase))} /><path d={`M8 ${y}H${width - 8}`} stroke={c.ink} strokeWidth="1.6" strokeDasharray="5 5" /><circle cx={Math.max(16, x)} cy={y} r="7" fill={c.plot} stroke={tone.limit} strokeWidth="3.4" /><PhaseScale x={8} y={20 + lines * cell} w={width - 16} labels={['−π', '0', '+π rad']} /></>; }}</Drawing><Key><Legend items={[['reference', tone.limit, 'open'], ['line plotted next', c.ink, 'dashed']]} /></Key></PlotStage>
      <PlotStage formula="Along the line across the map" status={`axis to ±${size}π`}><Drawing height={300} maxWidth={440} label={`True phase and stored phase along the line. The largest phase from the reference is ${show(peak, 2)} radians.`}>{width => <FigurePlot x={48} y={38} w={width - 66} h={212} xDomain={[-5, 5]} yDomain={[-size * Math.PI, size * Math.PI]} xTicks={[[-5, '−5'], 0, 5]} yTicks={[[-size * Math.PI, `−${size === 1 ? '' : size}π`], [0, '0'], [size * Math.PI, `${size === 1 ? '' : size}π`]]} xLabel="Distance along the line (km)" yLabel="Phase from the reference (rad)">{(px, py) => <><Curve points={transect.map(p => [p.x, p.phase])} px={px} py={py} tone={tone.total} dash="7 4" />{pieces(transect.map(p => [p.x, p.wrapped])).map((part, k) => part.length > 1 ? <Curve key={k} points={part} px={px} py={py} tone={tone.echo} width={3} /> : <Dot key={k} x={px(part[0][0])} y={py(part[0][1])} r={2.4} color={tone.echo} />)}<Dot x={px(transect[referenceCol].x)} y={py(0)} color={tone.limit} open /></>}</FigurePlot>}</Drawing><Key><Legend items={[['true phase', tone.total, 'dashed'], ['stored phase', tone.echo], ['reference', tone.limit, 'open']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Ground"><Slider name="Motion at the centre" min={-6} max={6} step={0.5} value={motion} onChange={setMotion} format={v => signed(v, 1, 'cm')} /><Slider name="Peak height error" min={-40} max={40} value={heightError} onChange={setHeightError} format={v => signed(v, 0, 'm')} /></ControlGroup>
    <ControlGroup title="Radar"><Segmented label="Band" value={band} options={[['c', 'C-band'], ['l', 'L-band']]} onChange={setBand} /><Slider name="Perpendicular baseline" min={-300} max={300} step={10} value={baseline} onChange={setBaseline} format={v => signed(v, 0, 'm')} /></ControlGroup>
    <ControlGroup title="Zero"><Segmented label="Reference" value={reference} options={[['edge', 'Edge'], ['centre', 'Centre']]} onChange={setReference} /></ControlGroup>
    <Metrics items={[['Motion for one turn', show(wavelength * 50, 2, 'cm')], ['Height for one turn', ambiguity === null ? 'Height has no effect' : show(ambiguity, 1, 'm')], ['Largest phase', show(peak, 2, 'rad')], ['Phase at the reference', show(transect[referenceCol].phase, 1, 'rad')]]} />
  </Lab>;
}

export function CoherenceLab() {
  const [coherence, setCoherence] = useState(0.8);
  const [looks, setLooks] = useState(16);
  const [index, setIndex] = useState(1);
  const { estimates, mean, scatter } = useMemo(() => coherenceWindows({ coherence, looks }), [coherence, looks]);
  const arrows = windowArrows({ coherence, looks, index: index - 1 });
  const here = estimates[index - 1];
  const steady = coherence >= 0.3 && looks >= 4;
  return <Lab caption="Repeated windows of made-up random pairs with a known true coherence. The true phase difference points to the side marked by the dashed line. Real windows can also hold a slope in phase, which lowers the estimate.">
    <StagePair>
      <PlotStage formula={`Window ${index}: its pairs, added`} status={`estimate ${show(here.coherence, 2)}`} statusLive><Drawing height={300} maxWidth={440} label={`${looks} pairs added head to tail reach ${show(here.coherence, 2)} of the circle radius, at ${show(here.error, 2)} radians from the true phase.`}>{width => { const r = Math.min(126, width / 2 - 14); const [x, y] = [width / 2, 144]; let at = [x, y]; return <><circle cx={x} cy={y} r={r} fill={c.plot} stroke={c.axis} strokeWidth="1.8" /><circle cx={x} cy={y} r={r * coherence} fill="none" stroke={tone.limit} strokeWidth="2" strokeDasharray="6 4" /><Guide d={`M${x} ${y}H${x + r}`} color={tone.limit} width={2} />{arrows.map(([length, turn], k) => { const next = [at[0] + r * length * Math.cos(turn), at[1] - r * length * Math.sin(turn)]; const leg = <Arrow key={k} x1={at[0]} y1={at[1]} x2={next[0]} y2={next[1]} color={tone.echo} width={2} head={6} />; at = next; return leg; })}<Arrow x1={x} y1={y} x2={at[0]} y2={at[1]} color={tone.total} width={3.8} head={11} /><Mark x={x} y={292}>edge of the circle: coherence 1</Mark></>; }}</Drawing><Key><Legend items={[['one pair', tone.echo], ['their sum', tone.total], ['true coherence', tone.limit, 'dashed']]} /></Key></PlotStage>
      <PlotStage formula="All 64 windows" status={`average ${show(mean, 2)}, truth ${show(coherence, 2)}`} statusLive><Drawing height={300} maxWidth={440} label={`Estimated coherence against phase error for 64 windows. The average estimate is ${show(mean, 2)} and the phase scatter is ${show(scatter, 2)} radians.`}>{width => <FigurePlot x={44} y={38} w={width - 62} h={212} xDomain={[-3.4, 3.4]} yDomain={[0, 1.05]} xTicks={[[-Math.PI, '−π'], [0, '0'], [Math.PI, 'π']]} yTicks={[0, 0.5, 1]} xLabel="Phase error (rad)" yLabel="Estimated coherence">{(px, py) => <><Guide d={`M${px(-3.4)} ${py(coherence)}H${px(3.4)}M${px(0)} ${py(0)}V${py(1.05)}`} color={tone.limit} width={2} />{estimates.map((e, k) => <Dot key={k} x={px(e.error)} y={py(e.coherence)} r={3.4} color={tone.echo} open />)}<Dot x={px(here.error)} y={py(here.coherence)} r={6.5} color={tone.total} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['one window', tone.echo, 'open'], ['window shown', tone.total, 'dot'], ['truth', tone.limit, 'dashed']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Ground"><Slider name="True coherence" min={0} max={1} step={0.05} value={coherence} onChange={setCoherence} format={v => show(v, 2)} /></ControlGroup>
    <ControlGroup title="Window"><Slider name="Independent pairs" min={1} max={32} value={looks} onChange={setLooks} format={v => String(v)} /><Slider name="Window shown" min={1} max={64} value={index} onChange={setIndex} format={v => String(v)} /></ControlGroup>
    <Metrics items={[['Average estimate', show(mean, 3)], ['Estimate minus truth', signed(mean - coherence, 3)], ['Phase scatter, measured', show(scatter, 2, 'rad')], ['Phase scatter, formula', steady ? show(phaseNoise(coherence, looks), 2, 'rad') : 'Not reliable here']]} />
  </Lab>;
}

const headings = [['347', 'Ascending'], ['193', 'Descending'], ['0', 'Due north']];

function ProjectionView() {
  const [east, setEast] = useState(0);
  const [north, setNorth] = useState(0);
  const [up, setUp] = useState(-10);
  const [incidence, setIncidence] = useState(39);
  const [heading, setHeading] = useState('347');
  const { contributions, displacement } = lineOfSight({ east, north, up, incidence, heading: Number(heading) });
  const psi = radians(Number(heading));
  const across = east * Math.cos(psi) - north * Math.sin(psi);
  const way = Math.abs(displacement) < 0.05 ? 'no motion along the view' : `${show(Math.abs(displacement), 1, 'mm')} ${displacement > 0 ? 'towards' : 'away from'} the radar`;
  return <><StagePair>
    <PlotStage formula="From above, then from the side" status={way} statusLive><Drawing height={352} maxWidth={440} label={`Motion of ${east} east, ${north} north and ${up} up in millimetres. The radar sees ${way}.`}>{width => {
      const [x, y] = [width / 2, 82]; const go = [Math.sin(psi), -Math.cos(psi)]; const look = [-go[1], go[0]]; const m = 2.4; const flat = Math.hypot(east, north) > 0.1;
      const g = [width / 2, 268]; const a = radians(incidence); const view = [(look[0] < 0 ? 1 : -1) * Math.sin(a), -Math.cos(a)]; const reach = Math.min(112 / Math.cos(a), (g[0] - 26) / Math.sin(a)); const side = look[0] < 0 ? -1 : 1; const tip = [g[0] + side * across * m, g[1] - up * m]; const los = [g[0] + view[0] * displacement * m, g[1] + view[1] * displacement * m]; const moved = Math.hypot(across, up) > 0.1;
      return <><Arrow x1={22} y1={56} x2={22} y2={26} color={c.ink} /><Mark x={22} y={18}>N</Mark><Line d={`M${x - 66 * go[0]} ${y - 66 * go[1]}L${x + 66 * go[0]} ${y + 66 * go[1]}`} color={tone.frame} dash="5 4" /><Arrow x1={x + 54 * go[0]} y1={y + 54 * go[1]} x2={x + 68 * go[0]} y2={y + 68 * go[1]} color={tone.frame} width={2.4} /><Arrow x1={x} y1={y} x2={x + 92 * look[0]} y2={y + 92 * look[1]} color={tone.sent} width={2.4} />{flat ? <Arrow x1={x} y1={y} x2={x + east * m} y2={y - north * m} color={tone.second} width={4} head={10} /> : <Dot x={x} y={y} color={tone.second} />}
        <Line d={`M8 164H${width - 8}`} color={c.grid} width={1.4} /><Land points={[[8, g[1]], [width - 8, g[1]]]} base={g[1] + 8} width={1.6} fill={0.1} /><View x1={g[0] + view[0] * reach} y1={g[1] + view[1] * reach} x2={g[0]} y2={g[1]} at={0.45} /><Guide d={`M${g.join(' ')}l${-view[0] * 62} ${-view[1] * 62}`} color={tone.sent} />{moved && <><Arrow x1={g[0]} y1={g[1]} x2={tip[0]} y2={tip[1]} color={tone.second} width={4} head={10} /><Guide d={`M${tip.join(' ')}L${los.join(' ')}`} /></>}{Math.abs(displacement) > 1 ? <Arrow x1={g[0]} y1={g[1]} x2={los[0]} y2={los[1]} color={tone.total} width={Math.min(4, 1.6 + Math.abs(displacement) / 3)} head={Math.min(10, Math.abs(displacement) * m * 0.8)} /> : <Dot x={g[0]} y={g[1]} color={tone.total} />}<Mark x={g[0] + view[0] * reach + 52 * side} y={Math.min(g[1] + view[1] * reach + 25, 200)} anchor={side > 0 ? 'start' : 'end'}>from the radar</Mark><Mark x={10} y={g[1] + 28} anchor="start">west</Mark><Mark x={width - 10} y={g[1] + 28} anchor="end">east</Mark></>;
    }}</Drawing><Key><Legend items={[['flight path', tone.frame, 'dashed'], ['radar view', tone.sent], ['ground motion', tone.second], ['part along the view', tone.total]]} /></Key></PlotStage>
    <PlotStage formula="What each part adds" status={`sum ${signed(displacement, 1, 'mm')}`}><Drawing height={352} maxWidth={440} label={`East adds ${show(contributions[0], 1)}, north ${show(contributions[1], 1)} and up ${show(contributions[2], 1)} millimetres. The sum is ${show(displacement, 1)}.`}>{width => { const X = v => width / 2 + v / 40 * (width / 2 - 22); const rows = [['east', contributions[0]], ['north', contributions[1]], ['up', contributions[2]], ['sum', displacement]]; return <>{[-40, -20, 0, 20, 40].map(v => <g key={v}><path d={`M${X(v)} 24V290`} stroke={v ? c.grid : c.axis} strokeWidth="1.4" /><Mark x={X(v)} y={310} mono>{show(v, 0)}</Mark></g>)}{rows.map(([name, v], k) => { const color = k === 3 ? tone.total : tone.second; return <g key={name}><Mark x={12} y={44 + k * 66} anchor="start">{name}</Mark><rect x={Math.min(X(0), X(v))} y={52 + k * 66} width={Math.abs(X(v) - X(0))} height="22" fill={color} fillOpacity=".45" stroke={color} strokeWidth="1.8" /><Mark x={X(0) + (v < 0 ? 8 : -8)} y={68 + k * 66} anchor={v < 0 ? 'start' : 'end'} mono>{show(v, 1)}</Mark></g>; })}<Mark x={12} y={336} anchor="start">away</Mark><Mark x={width / 2} y={336}>mm</Mark><Mark x={width - 12} y={336} anchor="end">towards</Mark></>; }}</Drawing></PlotStage>
  </StagePair>
    <ControlGroup title="Ground motion"><Slider name="East motion" min={-20} max={20} value={east} onChange={setEast} format={v => signed(v, 0, 'mm')} /><Slider name="North motion" min={-20} max={20} value={north} onChange={setNorth} format={v => signed(v, 0, 'mm')} /><Slider name="Upward motion" min={-20} max={20} value={up} onChange={setUp} format={v => signed(v, 0, 'mm')} /></ControlGroup>
    <ControlGroup title="Pass"><Segmented label="Heading" value={heading} options={headings} onChange={setHeading} /><Slider name="Incidence" min={20} max={60} value={incidence} onChange={setIncidence} format={showIn('°')} /></ControlGroup>
    <Metrics items={[['Line-of-sight motion', signed(displacement, 2, 'mm')], ['Share of up motion seen', show(Math.cos(radians(incidence)), 2)], ['If it were all vertical', signed(displacement / Math.cos(radians(incidence)), 1, 'mm')]]} /></>;
}

function SeriesView() {
  const [velocity, setVelocity] = useState(-8);
  const [season, setSeason] = useState(6);
  const [noise, setNoise] = useState(2);
  const [annual, setAnnual] = useState(false);
  const [cycleError, setCycleError] = useState(false);
  const data = motionSeries({ velocity, season, noise, cycleError, wavelength: cBand });
  const fit = fitMotion(data, annual);
  const at = [0, 0.5, 1, 1.5, 2];
  const misses = annual ? 'line and yearly cycle' : 'line only';
  return <><StagePair>
    <PlotStage formula="An image every 12 days" status={`fitted rate ${signed(fit.velocity, 1, 'mm a year')}`} statusLive><Drawing height={300} maxWidth={440} label={`The true rate is ${velocity} and the fitted rate is ${show(fit.velocity, 1)} millimetres a year with a ${misses}.`}>{width => <FigurePlot x={48} y={38} w={width - 66} h={212} xDomain={[0, 2]} yDomain={[-80, 80]} xTicks={at} yTicks={[[-80, '−80'], [-40, '−40'], 0, 40, 80]} xLabel="Years" yLabel="Motion towards the radar (mm)">{(px, py) => <><Curve points={data.map(p => [p.time, p.truth])} px={px} py={py} tone={tone.limit} dash="7 4" />{data.map(p => <Dot key={p.time} x={px(p.time)} y={py(p.observed)} r={2.8} color={tone.echo} open />)}<Curve points={data.map((p, k) => [p.time, fit.fitted[k]])} px={px} py={py} tone={tone.total} width={3} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['measured', tone.echo, 'open'], ['fitted', tone.total], ['true motion', tone.limit, 'dashed']]} /></Key></PlotStage>
    <PlotStage formula="What the fit leaves over" status={`typical size ${show(fit.rms, 1, 'mm')}`}><Drawing height={300} maxWidth={440} label={`Residuals of the ${misses} fit, with a typical size of ${show(fit.rms, 1)} millimetres.`}>{width => <FigurePlot x={48} y={38} w={width - 66} h={212} xDomain={[0, 2]} yDomain={[-30, 30]} xTicks={at} yTicks={[[-30, '−30'], [-15, '−15'], 0, 15, 30]} xLabel="Years" yLabel="Measured minus fitted (mm)">{(px, py) => <><Guide d={`M${px(0)} ${py(0)}H${px(2)}`} color={tone.total} width={2} />{data.map((p, k) => { const v = p.observed - fit.fitted[k]; return <g key={p.time}><path d={`M${px(p.time)} ${py(0)}V${py(v)}`} stroke={tone.fault} strokeWidth="1.6" /><Dot x={px(p.time)} y={py(v)} r={2.8} color={tone.fault} /></g>; })}</>}</FigurePlot>}</Drawing></PlotStage>
  </StagePair>
    <ControlGroup title="Ground"><Slider name="True rate" min={-12} max={12} value={velocity} onChange={setVelocity} format={v => signed(v, 0, 'mm/yr')} /><Slider name="Yearly swing" min={0} max={10} value={season} onChange={setSeason} format={showIn('mm')} /></ControlGroup>
    <ControlGroup title="Measurement"><Slider name="Noise" min={0} max={4} step={0.5} value={noise} onChange={setNoise} format={showIn('mm', 1)} /><ChipToggle label="Add one lost turn" checked={cycleError} onChange={setCycleError} /></ControlGroup>
    <ControlGroup title="Fit"><ChipToggle label="Fit a yearly cycle" checked={annual} onChange={setAnnual} /></ControlGroup>
    <Metrics items={[['Fitted rate', signed(fit.velocity, 2, 'mm/yr')], ['True rate, set', signed(velocity, 0, 'mm/yr')], ['Fitted yearly swing', fit.annualAmplitude === null ? 'Not fitted' : show(fit.annualAmplitude, 1, 'mm')], ['Typical residual', show(fit.rms, 2, 'mm')]]} /></>;
}

export function DeformationLab() {
  return <Lab caption="A radar that looks to the right of its path, over level ground. Motion is relative to still ground and drawn far larger than life."><ProjectionView /></Lab>;
}

export function SeriesLab() {
  return <Lab caption="Made-up motion with a steady rate and a yearly swing. Noise is independent from date to date, which real weather is not. A lost turn is 27.7 mm at C-band."><SeriesView /></Lab>;
}

const mmPerRadian = cBand * 1000 / (4 * Math.PI);

export function AtmosphereLab() {
  const [pairs, setPairs] = useState(1);
  const [motion, setMotion] = useState(-12);
  const [weather, setWeather] = useState(1.5);
  const [ramp, setRamp] = useState(0);
  const setup = { motionMm: motion, weather, ramp, wavelength: cBand };
  const { line, singleError, stackedError } = stackedLine({ ...setup, pairs });
  const curve = Array.from({ length: 20 }, (_, k) => [k + 1, stackedLine({ ...setup, pairs: k + 1 }).stackedError * mmPerRadian]);
  const error = stackedError * mmPerRadian;
  const state = stackVerdict({ ...setup, pairs });
  return <Lab caption="Made-up C-band phase along a 10 km line, already unwrapped. Sinking moves the ground away from the radar, so it appears here as a rise in phase. Every pair holds the same motion and the same orbit ramp, with different random weather. Real weather can repeat with the seasons, so averaging may help less than this.">
    <StagePair>
      <PlotStage formula="Phase along a 10 km line" status={state} statusLive><Drawing height={300} maxWidth={440} label={`Average of ${pairs} pairs. Its typical error is ${show(error, 1)} millimetres: ${state}.`}>{width => <FigurePlot x={48} y={38} w={width - 66} h={212} xDomain={[-5, 5]} yDomain={[-10, 10]} xTicks={[[-5, '−5'], 0, 5]} yTicks={[[-10, '−10'], [-5, '−5'], 0, 5, 10]} xLabel="Distance (km)" yLabel="Phase (rad)">{(px, py) => <>{pairs > 1 && <Curve points={line.map(p => [p.x, p.single])} px={px} py={py} tone={tone.echo} dash="2 4" width={1.8} />}<Curve points={line.map(p => [p.x, p.truth])} px={px} py={py} tone={tone.limit} dash="7 4" width={2.6} /><Curve points={line.map(p => [p.x, p.stacked])} px={px} py={py} tone={pairs > 1 ? tone.total : tone.echo} width={3} /></>}</FigurePlot>}</Drawing><Key><Legend items={pairs > 1 ? [['average', tone.total], ['first pair', tone.echo, 'dotted'], ['motion alone', tone.limit, 'dashed']] : [['one pair', tone.echo], ['motion alone', tone.limit, 'dashed']]} /></Key></PlotStage>
      <PlotStage formula="Typical error as pairs are added" status={show(error, 1, 'mm')}><Drawing height={300} maxWidth={440} label={`Typical error against number of pairs. With ${pairs} it is ${show(error, 1)} millimetres.`}>{width => <FigurePlot x={44} y={38} w={width - 62} h={212} xDomain={[1, 20]} yDomain={[0, 14]} xTicks={[1, 5, 10, 15, 20]} yTicks={[0, 5, 10]} xLabel="Pairs averaged" yLabel="Typical error (mm)">{(px, py) => <><Curve points={curve} px={px} py={py} tone={tone.fault} /><Dot x={px(pairs)} y={py(error)} color={tone.total} r={6} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['error of the average', tone.fault], ['this setting', tone.total, 'dot']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Averaging"><Slider name="Pairs averaged" min={1} max={20} value={pairs} onChange={setPairs} format={v => String(v)} /></ControlGroup>
    <ControlGroup title="Ground"><Slider name="Motion at the centre" min={-20} max={0} value={motion} onChange={setMotion} format={v => signed(v, 0, 'mm')} /></ControlGroup>
    <ControlGroup title="Errors"><Slider name="Weather" min={0} max={2} step={0.1} value={weather} onChange={setWeather} format={showIn('rad', 1)} /><Slider name="Orbit ramp" min={0} max={3} step={0.5} value={ramp} onChange={setRamp} format={showIn('rad', 1)} /></ControlGroup>
    <Metrics items={[['Error, first pair', show(singleError * mmPerRadian, 1, 'mm')], ['Error, average', show(error, 1, 'mm')], ['Largest motion', show(Math.abs(motion), 0, 'mm')]]} />
  </Lab>;
}
