import React, { useMemo, useState } from 'react';
import { BANDS, powerToDb } from './models/common.js';
import { areaConventions, mirrorShare, scatteringPowers, smoothBoundary } from './models/scattering.js';
import { multilookDensity, speckleScene, theoreticalContrast } from './models/speckle.js';
import {
  Arrow, c, ChipToggle, ControlGroup, Curve, Dot, Drawing, EchoPicture, EchoScale, FigurePlot, Guide, inDisplay, Key, Lab, Land, Legend,
  Line, Mark, Metrics, PlotStage, radians, samples, Segmented, show, showIn, Slider, StagePair, tone, View,
} from './LabParts.jsx';

const waves = { x: ['X-band', 31], c: ['C-band', BANDS.c.wavelength * 1000], l: ['L-band', 240] };
const waveTones = { x: [tone.total, '2 4'], c: [tone.sent, undefined], l: [tone.second, '7 4'] };

export function RoughnessLab() {
  const [band, setBand] = useState('c');
  const [height, setHeight] = useState(5);
  const [incidence, setIncidence] = useState(39);
  const wavelength = waves[band][1];
  const limit = smoothBoundary(wavelength, incidence);
  const mirror = mirrorShare({ height, wavelength, incidenceDeg: incidence });
  const rough = height > limit;
  const state = `${rough ? 'rough' : 'smooth'} for ${waves[band][0]}`;
  return <Lab caption="Ground with random bumps and no change in moisture. The share is a standard estimate for gentle bumps with random heights. It does not say how much of the scattered wave returns to the radar, because that also depends on the spacing and direction of the bumps.">
    <StagePair>
      <PlotStage formula="The surface, drawn to scale" status={state} statusLive><Drawing height={272} maxWidth={440} label={`Bumps of ${height} millimetres and a ${show(wavelength / 10, 1)} centimetre wave at ${incidence} degrees. ${show(100 * mirror, 0)} percent stays in the mirror direction. The surface is ${state}.`}>{width => {
        const y = 196; const mid = width / 2; const a = radians(incidence); const s = Math.min(1.3, (width - 32) / waves.l[1]);
        // The factor 1.115 makes the root-mean-square height equal to the setting.
        const surface = x => y - 1.115 * s * height * (Math.cos((x - mid) / 9) + 0.6 * Math.cos((x - mid) / 5.1) + 0.5 * Math.cos((x - mid) / 14 + 0.5)); const bumps = samples(surface, 6, width - 6, 160); const foot = [mid, surface(mid) - 2]; const reach = Math.min((foot[1] - 44) / Math.cos(a), (mid - 14) / Math.sin(a)); const out = 112 * mirror;
        return <><Land points={bumps} base={268} /><View x1={foot[0] - reach * Math.sin(a)} y1={foot[1] - reach * Math.cos(a)} x2={foot[0]} y2={foot[1]} at={0.5} />{out > 6 && <Arrow x1={foot[0]} y1={foot[1]} x2={foot[0] + out * Math.sin(a)} y2={foot[1] - out * Math.cos(a)} color={tone.frame} width={4} head={11} />}{mirror < 0.97 && [-70, -45, -20, 5, 30, 60].map(at => { const r = 12 + 62 * (1 - mirror); return <Arrow key={at} x1={foot[0]} y1={foot[1]} x2={foot[0] + r * Math.sin(radians(at))} y2={foot[1] - r * Math.cos(radians(at))} color={tone.echo} width={1 + 1.6 * (1 - mirror)} head={8} />; })}<Mark x={16} y={20} anchor="start">{`one wavelength: ${show(wavelength / 10, 1, 'cm')}`}</Mark><Line d={`M16 32h${wavelength * s}`} color={tone.sent} width={4} /></>;
      }}</Drawing><Key><Legend items={[['incoming wave', tone.sent], ['mirror direction', tone.frame], ['scattered', tone.echo]]} /></Key></PlotStage>
      <PlotStage formula="Share left in the mirror direction" status={`${show(100 * mirror, 0, '%')}`}><Drawing height={272} maxWidth={440} label={`Share kept in the mirror direction against height variation for three bands. At ${height} millimetres in ${waves[band][0]} it is ${show(100 * mirror, 0)} percent. The smooth limit is ${show(limit, 2)} millimetres.`}>{width => <FigurePlot x={44} y={38} w={width - 62} h={184} xDomain={[0, 20]} yDomain={[0, 1]} xTicks={[0, 5, 10, 15, 20]} yTicks={[[0, '0%'], [0.5, '50%'], [1, '100%']]} xLabel="Height variation (mm)" yLabel="Share">{(px, py) => <><Guide d={`M${px(limit)} ${py(0)}V${py(1)}`} color={tone.limit} width={2.4} />{Object.entries(waves).map(([key, [, length]]) => <Curve key={key} points={samples(h => mirrorShare({ height: h, wavelength: length, incidenceDeg: incidence }), 0, 20)} px={px} py={py} tone={waveTones[key][0]} dash={waveTones[key][1]} width={key === band ? 3.4 : 1.8} />)}<Dot x={px(height)} y={py(mirror)} color={waveTones[band][0]} r={6} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['X', waveTones.x[0], 'dotted'], ['C', waveTones.c[0]], ['L', waveTones.l[0], 'dashed'], ['smooth limit', tone.limit, 'dashed']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Radar"><Segmented label="Band" value={band} options={Object.entries(waves).map(([key, [name]]) => [key, name])} onChange={setBand} /><Slider name="Incidence" min={20} max={60} value={incidence} onChange={setIncidence} format={showIn('°')} /></ControlGroup>
    <ControlGroup title="Ground"><Slider name="Height variation" min={0} max={20} step={0.5} value={height} onChange={setHeight} format={showIn('mm', 1)} /></ControlGroup>
    <Metrics items={[['Smooth up to', show(limit, 2, 'mm')], ['Height variation, set', show(height, 1, 'mm')], ['Left in mirror direction', show(100 * mirror, 0, '%')]]} />
  </Lab>;
}

const sorts = [['surface', 'surface', tone.echo, undefined], ['doubleBounce', 'double bounce', tone.second, '6 3'], ['volume', 'volume', tone.total, '2 3']];

function Stacks({ width, columns, height = 212 }) {
  const [top, base] = [36, height]; const s = (base - top) / 1.6; const gap = (width - 44) / columns.length;
  return <>{[0, 0.5, 1, 1.5].map(v => <g key={v}><path d={`M40 ${base - v * s}H${width - 8}`} stroke={c.grid} strokeWidth="1.2" /><Mark x={34} y={base - v * s + 5} anchor="end" mono>{v}</Mark></g>)}<Mark x={8} y={18} anchor="start">Relative power</Mark>
    {columns.map(([name, parts, digits = 2], k) => { const x = 44 + gap * (k + 0.5); let at = base; const total = parts.reduce((sum, v) => sum + v, 0); return <g key={name}>{parts.map((v, n) => { const h = v * s; at -= h; return h > 0.3 && <rect key={n} x={x - 20} y={at} width="40" height={h} fill={sorts[n][2]} fillOpacity=".4" stroke={sorts[n][2]} strokeWidth="1.8" strokeDasharray={sorts[n][3]} />; })}<Mark x={x} y={at - 7} mono>{show(total, digits)}</Mark><Mark x={x} y={base + 20}>{name}</Mark></g>; })}<path d={`M40 ${base}H${width - 8}`} stroke={c.axis} strokeWidth="1.6" /></>;
}

export function PolarimetryLab() {
  const [weights, setWeights] = useState({ surface: 40, doubleBounce: 40, volume: 20 });
  const [band, setBand] = useState('c');
  const set = key => value => setWeights(old => ({ ...old, [key]: value }));
  const one = key => scatteringPowers({ surface: 0, doubleBounce: 0, volume: 0, [key]: weights[key] / 100, band });
  const each = sorts.map(([key]) => one(key));
  const all = scatteringPowers({ surface: weights.surface / 100, doubleBounce: weights.doubleBounce / 100, volume: weights.volume / 100, band });
  const top = Math.max(weights.surface, weights.doubleBounce, weights.volume);
  const leaders = sorts.filter(([key]) => weights[key] === top).map(([, name]) => name);
  const state = top === 0 ? 'nothing returns' : leaders.length === 3 ? 'an equal mix of all three' : `mostly ${leaders.join(' and ')}`;
  return <Lab caption="A teaching mixture of three ideal mechanisms whose powers add. A longer wave is given a stronger corner return and a weaker volume return here. The third Pauli power counts HV and VH together, so before rounding it is twice the HV power. Real pixels cannot be split this neatly from power alone.">
    <StagePair>
      <PlotStage formula="Power in each channel" status={state} statusLive><Drawing height={246} maxWidth={440} label={`HH ${show(all.hh, 2)}, HV ${show(all.hv, 3)} and VV ${show(all.vv, 2)}, each split by mechanism.`}>{width => <Stacks width={width} columns={[['HH', each.map(p => p.hh)], ['HV', each.map(p => p.hv), 3], ['VV', each.map(p => p.vv)]]} />}</Drawing><Key><Legend items={sorts.map(([, name, color, dash]) => [name, color, dash ? (dash === '2 3' ? 'dotted' : 'dashed') : undefined])} /></Key></PlotStage>
      <PlotStage formula="Power in each Pauli combination" status={`total ${show(all.pauli.reduce((a, b) => a + b, 0), 2)}`}><Drawing height={246} maxWidth={440} label={`Pauli powers: sum ${show(all.pauli[0], 2)}, difference ${show(all.pauli[1], 2)}, cross ${show(all.pauli[2], 3)}.`}>{width => <Stacks width={width} columns={[['HH + VV', each.map(p => p.pauli[0])], ['HH − VV', each.map(p => p.pauli[1])], ['√2 HV', each.map(p => p.pauli[2]), 3]]} />}</Drawing><Key><Legend items={sorts.map(([, name, color, dash]) => [name, color, dash ? (dash === '2 3' ? 'dotted' : 'dashed') : undefined])} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Mixture on the ground">{sorts.map(([key, name]) => <Slider key={key} name={{ surface: 'Surface', 'double bounce': 'Double bounce', volume: 'Volume' }[name]} min={0} max={100} step={5} value={weights[key]} onChange={set(key)} format={showIn('%')} />)}</ControlGroup>
    <ControlGroup title="Radar"><Segmented label="Band" value={band} options={[['c', 'C-band'], ['l', 'L-band']]} onChange={setBand} /></ControlGroup>
    <Metrics items={[['HV ÷ VV', all.ratio === null ? 'No VV power' : show(all.ratio, 2)], ['HV ÷ VV in decibels', all.ratio ? show(10 * Math.log10(all.ratio), 1, 'dB') : 'Not defined'], ['Strongest Pauli power', show(Math.max(...all.pauli), 2)]]} />
  </Lab>;
}

export function AreasLab() {
  const [incidence, setIncidence] = useState(39);
  const [sigmaDb, setSigma] = useState(-15);
  const { betaDb, gammaDb } = areaConventions({ sigmaDb, incidenceDeg: incidence });
  const a = radians(incidence);
  const rows = [['β⁰', betaDb, tone.total, Math.sin(a), 'dotted'], ['σ⁰', sigmaDb, tone.echo, 1, undefined], ['γ⁰', gammaDb, tone.second, Math.cos(a), 'dashed']];
  return <Lab caption="Level ground and the same echo in every row. The areas are compared with the ground patch, which counts as 1. On hills one angle is not enough, and terrain heights are needed.">
    <StagePair>
      <PlotStage formula="The same patch, measured three ways" status={`incidence ${incidence}°`} statusLive><Drawing height={270} maxWidth={440} label={`Side view at ${incidence} degrees. Compared with the ground patch, the area along the view is ${show(Math.sin(a), 2)} and the area across the view is ${show(Math.cos(a), 2)}.`}>{width => {
        const y = 216; const L = Math.min(150, width * 0.4); const [x1, x2] = [width * 0.42, width * 0.42 + L]; const d = [Math.sin(a), Math.cos(a)]; const w = [d[1], -d[0]]; const reach = x => Math.min(190 / d[1], (x - 8) / d[0]);
        return <><Land points={[[6, y], [width - 6, y]]} base={y + 18} />{[x1, x2].map((x, k) => <View key={k} x1={x - reach(x) * d[0]} y1={y - reach(x) * d[1]} x2={x} y2={y} at={0.35} width={2} />)}<Line d={`M${x1} ${y}H${x2}`} color={tone.echo} width={6} /><Line d={`M${x1} ${y}l${L * d[1] * w[0]} ${L * d[1] * w[1]}`} color={tone.second} width={5} dash="8 5" /><Line d={`M${x2} ${y}l${-L * d[0] * d[0]} ${-L * d[0] * d[1]}`} color={tone.total} width={5} dash="2 7" /><Mark x={(x1 + x2) / 2} y={y + 40}>patch on the ground</Mark></>;
      }}</Drawing><Key><Legend items={[['β⁰, along the view', tone.total, 'dotted'], ['σ⁰, on the ground', tone.echo], ['γ⁰, across the view', tone.second, 'dashed']]} /></Key></PlotStage>
      <PlotStage formula="Echo divided by each area" status={`σ⁰ ${show(sigmaDb, 1, 'dB')}`}><Drawing height={270} maxWidth={440} label={rows.map(([name, db]) => `${name} is ${show(db, 1)} decibels`).join(', ')}>{width => { const x = db => 44 + (db + 30) / 40 * (width - 64); return <>{[-30, -20, -10, 0, 10].map(v => <g key={v}><path d={`M${x(v)} 30V190`} stroke={c.grid} strokeWidth="1.2" /><Mark x={x(v)} y={212} mono>{show(v, 0)}</Mark></g>)}<Mark x={width / 2} y={238}>decibels (dB)</Mark>{rows.map(([name, db, color, area], k) => <g key={name}><Mark x={14} y={65 + k * 52} anchor="start">{name}</Mark><Guide d={`M${x(-30)} ${60 + k * 52}H${x(10)}`} /><Dot x={x(db)} y={60 + k * 52} color={color} r={7} /><Mark x={x(db)} y={86 + k * 52} color={color} mono>{show(db, 1)}</Mark></g>)}</>; }}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="View"><Slider name="Incidence" min={15} max={65} value={incidence} onChange={setIncidence} format={showIn('°')} /></ControlGroup>
    <ControlGroup title="Ground"><Slider name="σ⁰ of the ground" min={-25} max={0} step={0.5} value={sigmaDb} onChange={setSigma} format={showIn('dB', 1)} /></ControlGroup>
    <Metrics items={rows.map(([, db, , area], k) => [`${['Beta nought', 'Sigma nought', 'Gamma nought'][k]}, area ${show(area, 2)}`, show(db, 2, 'dB')])} />
  </Lab>;
}

export function SpeckleLab({ initialLooks = 1, initialView = 'spread' }) {
  const [looks, setLooks] = useState(initialLooks);
  const [filter, setFilter] = useState(false);
  const [view, setView] = useState(initialView);
  const { width: cols, height: lines, values, byClass } = useMemo(() => speckleScene({ looks, filter: filter ? 'boxcar' : 'none' }), [looks, filter]);
  const field = byClass[1];
  const picture = useMemo(() => Array.from({ length: lines }, (_, r) => values.slice(r * cols, (r + 1) * cols).map(v => inDisplay(powerToDb(v, -60), -32, 6))), [cols, lines, values]);
  const bars = useMemo(() => {
    const inside = values.filter((_, k) => { const [col, row] = [k % cols, Math.floor(k / cols)]; return col >= 21 && col <= 38 && row >= 1 && row <= lines - 2; }).map(v => v / 0.1);
    const count = Array(16).fill(0); inside.forEach(v => { if (v < 4) count[Math.floor(v * 4)]++; });
    return count.map(n => 100 * n / inside.length);
  }, [cols, lines, values]);
  const middle = values.slice(20 * cols, 21 * cols).map((v, k) => [k, Math.max(-40, powerToDb(v, -40))]);
  return <Lab caption="A made-up scene. Its true levels are −20 dB for water, −10 dB for the field and 0 dB for the town. Looks are independent samples of the same cells. The 3 × 3 average mixes neighbouring cells as well.">
    <StagePair>
      <PlotStage formula="Water, field and town" status={`field contrast ${show(field.cv, 2)}`} statusLive><Drawing height={w => Math.round((w - 16) / 60 * 40) + 76} maxWidth={440} label={`Speckled scene with ${looks} ${looks === 1 ? 'look' : 'looks'}${filter ? ' and a 3 by 3 average' : ''}. The spread of the field divided by its mean is ${show(field.cv, 2)}.`}>{width => { const cell = (width - 16) / 60; return <><EchoPicture x={8} y={24} cell={cell} rows={picture} />{['water', 'field', 'town'].map((name, k) => <Mark key={name} x={8 + cell * (10 + 20 * k)} y={17}>{name}</Mark>)}{view === 'edges' && <path d={`M2 ${24 + 20.5 * cell}h6M${width - 8} ${24 + 20.5 * cell}h6`} stroke={tone.total} strokeWidth="4" />}<EchoScale x={8} y={36 + 40 * cell} w={width - 16} low="−32 dB" high="+6 dB" /></>; }}</Drawing></PlotStage>
      {view === 'spread' ? <PlotStage formula="Cells inside the field" status={`about ${show(field.enl, 1)} effective looks`}><Drawing height={300} maxWidth={440} label={`Histogram of field cells. Their contrast is ${show(field.cv, 2)} and the ideal for ${looks} looks is ${show(theoreticalContrast(looks), 2)}.`}>{width => <FigurePlot x={48} y={38} w={width - 66} h={212} xDomain={[0, 4]} yDomain={[0, 60]} xTicks={[0, 1, 2, 3, 4]} yTicks={[[0, '0%'], [20, '20%'], [40, '40%'], [60, '60%']]} xLabel="Power ÷ true mean" yLabel="Share of cells">{(px, py) => <>{bars.map((v, k) => v > 0 && <rect key={k} x={px(k / 4) + 1} y={py(v)} width={px(0.25) - px(0) - 2} height={py(0) - py(v)} fill={tone.echo} fillOpacity=".4" stroke={tone.echo} strokeWidth="1.4" />)}<Curve points={samples(x => 25 * multilookDensity(x, looks), 0, 4, 160)} px={px} py={py} tone={tone.limit} dash="7 4" width={2.8} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['cells in the scene', tone.echo, 'band'], ['ideal, no filter', tone.limit, 'dashed']]} /></Key></PlotStage>
        : <PlotStage formula="The marked row, from water to town" status={filter ? 'edges are blended' : 'edges are sharp'} statusLive><Drawing height={300} maxWidth={440} label={`Power along the middle row. The true levels are minus 20, minus 10 and 0 decibels. ${filter ? 'The average blends the cells next to each edge.' : 'No average is used.'}`}>{width => <FigurePlot x={48} y={38} w={width - 66} h={212} xDomain={[0, 59]} yDomain={[-40, 10]} xTicks={[0, 20, 40]} yTicks={[[-40, '−40'], [-20, '−20'], [-10, '−10'], 0]} xLabel="Column in the scene" yLabel="Power (dB)">{(px, py) => <><path d={`M${px(0)} ${py(-20)}H${px(19.5)}V${py(-10)}H${px(39.5)}V${py(0)}H${px(59)}`} fill="none" stroke={tone.limit} strokeWidth="2.4" strokeDasharray="7 4" /><Curve points={middle} px={px} py={py} tone={tone.echo} width={2.2} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['the row', tone.echo], ['true levels', tone.limit, 'dashed']]} /></Key></PlotStage>}
    </StagePair>
    <ControlGroup title="Averaging"><Slider name="Independent looks" min={1} max={16} value={looks} onChange={setLooks} format={v => String(v)} /><ChipToggle label="3 × 3 average" checked={filter} onChange={setFilter} /></ControlGroup>
    <ControlGroup title="Second picture"><Segmented label="Show" value={view} options={[['spread', 'Cells in the field'], ['edges', 'Row across the edges']]} onChange={setView} /></ControlGroup>
    <Metrics items={[['Field contrast', show(field.cv, 3)], ['Ideal contrast, looks only', show(theoreticalContrast(looks), 3)], ['Effective looks', show(field.enl, 1)], ['Mean field power', show(field.mean, 3)]]} />
  </Lab>;
}
