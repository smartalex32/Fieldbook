import React, { useMemo, useState } from 'react';
import { classifySlope, localIncidence, reliefShift, ridgeImage, slopeBrightnessDb, slopeCompression } from './models/distortion.js';
import { BANK_CELLS, bankComparison } from './models/scattering.js';
import {
  Arrow, c, ControlGroup, Dot, Drawing, EchoPicture, Guide, imageGrey, inDisplay, Key, Lab, Land, Legend, Line, Mark, Metrics,
  PlotStage, radians, show, showIn, Slider, Span, StagePair, tone, View,
} from './LabParts.jsx';

const [from, to] = [-3, 3.4];

export function DistortionLab() {
  const [incidence, setIncidence] = useState(35);
  const [front, setFront] = useState(20);
  const [back, setBack] = useState(45);
  const { places, strip } = useMemo(() => ridgeImage({ incidenceDeg: incidence, frontSlopeDeg: front, backSlopeDeg: back, from, to }), [incidence, front, back]);
  const facing = { incidenceDeg: incidence, slopeDeg: front };
  const kind = classifySlope(facing);
  const status = { Foreshortening: 'squeezed, still in order', 'Zero span': 'collapsed to one place', Layover: 'summit before foot' }[kind];
  const ratio = slopeCompression(facing);
  const shadow = places.filter(p => p.shadow).length * (to - from) / 1280;
  const shown = places.filter((_, k) => k % 32 === 0);
  const [frontRun, backRun] = [front, back].map(a => 1 / Math.tan(radians(a)));
  const lineOf = p => p.shadow ? null : p.layover ? tone.total : tone.echo;
  return <Lab caption="One ridge, 1 km high, drawn to scale with parallel rays from the first side. The image places each echo as if the ground were flat. Its brightness here counts only how much lit ground shares a cell.">
    <StagePair>
      <PlotStage formula="The ridge from the side" status={status} statusLive><Drawing height={286} maxWidth={480} label={`Ridge with a facing slope of ${front} degrees and a back slope of ${back} degrees, seen at ${incidence} degrees. The facing slope is ${status}. ${show(shadow, 1)} kilometres of ground are in shadow.`}>{width => {
        const s = (width - 16) / (to - from); const X = x => 8 + (x - from) * s; const y = 214; const a = radians(incidence); const top = [X(0), y - s]; const reach = p => Math.min((p[1] - 34) / Math.cos(a), (p[0] - 6) / Math.sin(a)); const far = places.filter(p => p.shadow); const end = Math.max(0, Math.tan(a)); const front2 = p => `M${p[0] + Math.cos(a) * Math.min(120, (width - 8 - p[0]) / Math.cos(a), (p[1] - 30) / Math.sin(a))} ${p[1] - Math.sin(a) * Math.min(120, (width - 8 - p[0]) / Math.cos(a), (p[1] - 30) / Math.sin(a))}L${p[0]} ${p[1]}`; const foot = [X(-frontRun), y];
        const outline = [[X(from), y], foot, top, [X(backRun), y], [X(to), y]];
        return <><Mark x={8} y={18} anchor="start">radar this way</Mark><Arrow x1={150} y1={13} x2={122} y2={13} color={tone.sent} />{far.length > 1 && <path d={`M${top.join(' ')}L${X(far.at(-1).x)} ${y - far.at(-1).z * s}${far.at(-1).x > backRun && backRun < end ? `L${X(backRun)} ${y}` : ''}Z`} fill={tone.fault} fillOpacity=".25" stroke={tone.fault} strokeWidth="1.6" strokeDasharray="4 3" />}<Land points={outline} base={y + 14} />
          <View x1={top[0] - reach(top) * Math.sin(a)} y1={top[1] - reach(top) * Math.cos(a)} x2={top[0]} y2={top[1]} at={0.5} width={2} /><View x1={foot[0] - reach(foot) * Math.sin(a)} y1={foot[1] - reach(foot) * Math.cos(a)} x2={foot[0]} y2={foot[1]} at={0.5} width={2} /><Guide d={front2(foot)} color={tone.limit} width={2} /><Dot x={foot[0]} y={foot[1]} color={tone.limit} /><Dot x={top[0]} y={top[1]} color={tone.total} /><Line d={`M8 ${y + 34}h${s}`} width={3} color={c.ink} /><Mark x={16 + s} y={y + 39} anchor="start">1 km</Mark></>;
      }}</Drawing><Key><Legend items={[['rays', tone.sent], ['foot', tone.limit, 'dot'], ['summit', tone.total, 'dot'], ['same distance as the foot', tone.limit, 'dashed'], ...(shadow > 0.02 ? [['shadow', tone.fault, 'dashed']] : [])]} /></Key></PlotStage>
      <PlotStage formula="Where each place lands in the image" status={{ Layover: 'lines cross', 'Zero span': 'lines meet at one place' }[kind] ?? 'lines keep their order'} statusLive><Drawing height={286} maxWidth={480} label={`Lines join places on the ground with their places in the image. ${kind === 'Layover' ? 'The lines from the facing slope cross.' : 'The lines keep their order.'}`}>{width => {
        const s = (width - 16) / (to - from); const X = x => 8 + (x - from) * s; const [y1, y2] = [42, 176]; const cell = (width - 16) / strip.length;
        return <><Mark x={8} y={20} anchor="start">on the map</Mark><Line d={`M8 ${y1}H${width - 8}`} width={2.4} /><Line d={`M${X(-frontRun)} ${y1}H${X(0)}`} color={tone.total} width={6} />{shown.map(p => lineOf(p) ? p.image >= from && <path key={p.x} d={`M${X(p.x)} ${y1}L${X(p.image)} ${y2}`} stroke={lineOf(p)} strokeWidth="1.5" strokeDasharray={p.layover ? '5 3' : undefined} /> : <path key={p.x} d={`M${X(p.x) - 4} ${y1 - 4}l8 8m0 -8l-8 8`} stroke={tone.fault} strokeWidth="2" />)}<EchoPicture x={8} y={y2} cell={cell} rows={Array.from({ length: Math.max(3, Math.round(34 / cell)) }, () => strip.map(v => v * 0.3))} /><Mark x={8} y={y2 + Math.max(3, Math.round(34 / cell)) * cell + 20} anchor="start">in the radar image</Mark><Dot x={X(-frontRun)} y={y2 - 5} color={tone.limit} r={5} /><Dot x={X(-1 / Math.tan(radians(incidence)))} y={y2 - 5} color={tone.total} r={5} /></>;
      }}</Drawing><Key><Legend items={[['one place', tone.echo], ...(kind === 'Layover' ? [['shares a cell', tone.total, 'dashed']] : []), ['foot', tone.limit, 'dot'], ['summit', tone.total, 'dot'], ['facing slope', tone.total], ...(shadow > 0.02 ? [['in shadow, marked with a cross', tone.fault]] : [])]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Radar"><Slider name="Incidence" min={20} max={65} value={incidence} onChange={setIncidence} format={showIn('°')} /></ControlGroup>
    <ControlGroup title="Ridge"><Slider name="Facing slope" min={20} max={70} value={front} onChange={setFront} format={showIn('°')} /><Slider name="Back slope" min={20} max={80} value={back} onChange={setBack} format={showIn('°')} /></ControlGroup>
    <Metrics items={[['Facing slope length, level is 1', show(ratio, 2)], ['Incidence on facing slope', show(localIncidence(facing), 0) + '°'], ['Incidence on back slope', show(incidence + back, 0) + '°'], ['Ground in shadow', show(shadow, 1, 'km')]]} />
  </Lab>;
}

export function TerrainLab() {
  const [height, setHeight] = useState(400);
  const [slope, setSlope] = useState(20);
  const [incidence, setIncidence] = useState(39);
  const shift = reliefShift(height, incidence);
  const db = slopeBrightnessDb({ incidenceDeg: incidence, slopeDeg: slope });
  const face = slope === 0 ? 'level' : slope > 0 ? 'faces the radar' : 'faces away';
  const grey = value => imageGrey(inDisplay(value, -14, 14));
  return <Lab caption="Parallel rays and one patch of even material on a hillside. The slope tilts only towards or away from the radar. Brightness allows only for the ground area in each range sample. Layover and shadow are kept out by the limits of the sliders.">
    <StagePair>
      <PlotStage formula="From the side" status={`${show(shift, 0, 'm')} too near the radar`} statusLive><Drawing height={280} maxWidth={440} label={`A patch ${height} metres up is placed ${show(shift, 0)} metres too near the radar when flat ground is assumed.`}>{width => {
        const s = (width - 90) / 2300; const y = 226; const p = [width - 74, y - height * s]; const a = radians(incidence); const w = [p[0] - shift * s, y]; const reach = Math.min((p[1] - 10) / Math.cos(a), 170); const t = radians(slope); const half = 42;
        return <><Line d={`M6 ${y}H${width - 6}`} width={2.4} />{height > 20 && <><path d={`M${p[0] - half * Math.cos(t)} ${p[1] + half * Math.sin(t)}L${p[0] + half * Math.cos(t)} ${p[1] - half * Math.sin(t)}V${y}H${p[0] - half * Math.cos(t)}Z`} fill={tone.frame} fillOpacity=".15" /><Span x1={width - 16} y1={y} x2={width - 16} y2={p[1]} /></>}<View x1={p[0] - reach * Math.sin(a)} y1={p[1] - reach * Math.cos(a)} x2={p[0]} y2={p[1]} at={0.5} /><Line d={`M${p[0] - half * Math.cos(t)} ${p[1] + half * Math.sin(t)}L${p[0] + half * Math.cos(t)} ${p[1] - half * Math.sin(t)}`} color={tone.echo} width={6} /><Guide d={`M${p.join(' ')}L${w.join(' ')}`} color={tone.limit} width={2.2} /><Dot x={w[0]} y={w[1]} color={tone.fault} r={6} open />{shift * s > 24 && <Span x1={w[0]} y1={y + 18} x2={p[0]} y2={y + 18} color={tone.fault} />}<Mark x={Math.min(p[0], (w[0] + p[0]) / 2)} y={y + 40} color={tone.fault}>{show(shift, 0, 'm')}</Mark></>;
      }}</Drawing><Key><Legend items={[['ray', tone.sent], ['hillside patch', tone.echo], ['same distance', tone.limit, 'dashed'], ['placed as if flat', tone.fault, 'open']]} /></Key></PlotStage>
      <PlotStage formula="On the map" status={`patch ${face}, ${show(db, 1, 'dB')}`} statusLive><Drawing height={280} maxWidth={440} label={`Before correction the patch is ${show(shift, 0)} metres out of place and ${show(db, 1)} decibels from the brightness of level ground. After correction it is in place and matches.`}>{width => {
        const s = (width - 90) / 2300; const x = width - 74; const row = (y, at, value, name) => <g><Mark x={8} y={y - 32} anchor="start">{name}</Mark><rect x={8} y={y - 24} width={width - 16} height="48" fill={grey(0)} stroke={c.axis} strokeWidth="1.4" /><rect x={Math.max(10, x - at * s - 22)} y={y - 21} width="44" height="42" fill={grey(value)} stroke={value > 0 && at === 0 ? c.axis : tone.limit} strokeWidth="2" strokeDasharray="4 3" /></g>;
        return <>{row(70, shift, db, 'no correction')}{row(160, 0, 0, 'corrected for place and slope')}<Guide d={`M${x} 40V200`} color={tone.echo} width={2} /><Mark x={x} y={218} color={tone.echo}>true place</Mark><Arrow x1={52} y1={244} x2={16} y2={244} color={tone.sent} /><Mark x={60} y={249} anchor="start">towards the radar</Mark></>;
      }}</Drawing><Key><Legend items={[['the patch', tone.limit, 'dashed'], ['true place', tone.echo, 'dashed']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Ground"><Slider name="Height above flat ground" min={0} max={1000} step={20} value={height} onChange={setHeight} format={showIn('m')} /><Slider name="Slope towards the radar" min={-25} max={25} value={slope} onChange={setSlope} format={showIn('°')} /></ControlGroup>
    <ControlGroup title="Radar"><Slider name="Incidence" min={32} max={60} value={incidence} onChange={setIncidence} format={showIn('°')} /></ControlGroup>
    <Metrics items={[['Position error, no correction', show(shift, 0, 'm')], ['Brightness error, no correction', show(db, 1, 'dB')], ['Incidence on the slope', show(incidence - slope, 0) + '°']]} />
  </Lab>;
}

const db = value => 10 * Math.log10(value);

export function RegistrationLab() {
  const [shift, setShift] = useState(1);
  const [changeDb, setChange] = useState(0);
  const { before, after, change } = bankComparison({ shift, changeDb });
  const inside = change.slice(16, 22);
  const field = inside.reduce((sum, v) => sum + v, 0) / inside.length;
  const aligned = bankComparison({ shift: 0, changeDb }).change;
  const moved = Math.max(...change.map((v, k) => Math.abs(v - aligned[k])));
  const state = shift === 0 ? (changeDb === 0 ? 'no difference' : 'the whole field differs') : changeDb === 0 ? 'only the edges differ' : 'the edges and the field differ';
  return <Lab caption="Made-up powers for one row of 20 m cells across water, a bright bank and a field, without speckle. Only the field can really change. A shift by part of a cell blends neighbouring powers.">
    <StagePair>
      <PlotStage formula="The same bank on two dates" status={shift === 0 ? 'aligned' : `shifted by ${show(shift, 2)} cells`} statusLive><Drawing height={230} maxWidth={440} label={`Two rows of cells. The second image is shifted by ${show(shift, 2)} cells and the field has changed by ${show(changeDb, 1)} decibels.`}>{width => { const cell = (width - 16) / BANK_CELLS; const grey = v => inDisplay(db(v), -24, 2); const row = (y, list, name) => <g><Mark x={8} y={y - 8} anchor="start">{name}</Mark><EchoPicture x={8} y={y} cell={cell} rows={Array.from({ length: 4 }, () => list.map(grey))} /></g>; return <>{row(48, before, 'first image')}{row(150, after, 'second image')}<Guide d={`M${8 + 9 * cell} 44V${154 + 4 * cell}M${8 + 12 * cell} 44V${154 + 4 * cell}`} color={tone.limit} width={2} /><Mark x={8 + 4.5 * cell} y={20}>water</Mark><Mark x={8 + 10.5 * cell} y={20}>bank</Mark><Mark x={8 + 18 * cell} y={20}>field</Mark></>; }}</Drawing><Key><Legend items={[['true edges of the bank', tone.limit, 'dashed']]} /></Key></PlotStage>
      <PlotStage formula="Second image compared with the first" status={state} statusLive><Drawing height={230} maxWidth={440} label={`Change in each cell in decibels: ${state}. The largest change from the shift is ${show(moved, 1)} decibels and the field changes by ${show(field, 1)}.`}>{width => { const [x, w] = [44, width - 52]; const y = v => 106 - v * 4; const cell = w / BANK_CELLS; return <><Mark x={6} y={14} anchor="start">Change (dB)</Mark>{[-20, -10, 0, 10, 20].map(v => <g key={v}><path d={`M${x} ${y(v)}h${w}`} stroke={v ? c.grid : c.axis} strokeWidth="1.4" /><Mark x={x - 8} y={y(v) + 5} anchor="end" mono>{show(v, 0)}</Mark></g>)}{change.map((v, k) => Math.abs(v) > 0.05 && <rect key={k} x={x + k * cell + 0.8} y={Math.min(y(0), y(v))} width={cell - 1.6} height={Math.abs(v) * 4} fill={v > 0 ? tone.echo : tone.fault} fillOpacity=".5" stroke={v > 0 ? tone.echo : tone.fault} strokeWidth="1.4" />)}<Mark x={x + w / 2} y={214}>cells across the bank</Mark></>; }}</Drawing><Key><Legend items={[['brighter', tone.echo, 'band'], ['darker', tone.fault, 'band']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Position"><Slider name="Shift of the second image" min={-2} max={2} step={0.25} value={shift} onChange={setShift} format={showIn('cells', 2)} /></ControlGroup>
    <ControlGroup title="Ground"><Slider name="Real change of the field" min={-6} max={6} step={0.5} value={changeDb} onChange={setChange} format={showIn('dB', 1)} /></ControlGroup>
    <Metrics items={[['Shift on the ground', show(shift * 20, 0, 'm')], ['Largest change from the shift', show(moved, 1, 'dB')], ['Mean change inside the field', show(field, 1, 'dB')]]} />
  </Lab>;
}
