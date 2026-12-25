import React from 'react';
import { inputReflection, reflection, standingVoltage } from '../labs/models.js';
import { patches, sliceEdge } from './geometry.js';
import { AngleArc, Area, Arrow, Bar, Box, c, Cross, Curve, Dipole, Dot, FigurePlot, Fronts, Guide, Label, Line, Mark, Note, PolarCurve, Resistor, samples, show, SmithGrid, Span, tone, Trace, Wave } from './parts.jsx';

const rad = Math.PI / 180;
const turn = 2 * Math.PI;

/** Short bump used for a voltage change on a line. */
const bump = (at, width = 0.09) => t => Math.exp(-(((t - at) / width) ** 2));

/* Guided signals */

function InsideCoax() {
  return <><g stroke={tone.frame} strokeWidth="2"><path d="M24 58H232V142H24Z" fill={c.muted} fillOpacity=".25" /><ellipse cx="232" cy="100" rx="13" ry="42" fill={c.plot} /><path d="M232 68H316V132H232" fill={tone.sent} fillOpacity=".1" /><ellipse cx="316" cy="100" rx="10" ry="32" fill={c.plot} /><ellipse cx="316" cy="100" rx="10" ry="32" fill={tone.sent} fillOpacity=".1" /><path d="M316 91H384V109H316Z" fill={c.muted} fillOpacity=".5" /></g>
    <Mark x={118} y={48}>outer shield</Mark><Mark x={272} y={56}>insulation</Mark><Mark x={357} y={80}>inner wire</Mark><Arrow x1={270} y1={91} x2={270} y2={70} color={tone.sent} width={2.4} /><Arrow x1={270} y1={109} x2={270} y2={130} color={tone.sent} width={2.4} /><ellipse cx="296" cy="100" rx="8" ry="24" fill="none" stroke={tone.current} strokeWidth="2.2" /><Mark x={216} y={166} color={tone.sent}>electric field</Mark><Mark x={332} y={166} color={tone.current}>magnetic field</Mark><Arrow x1={60} y1={100} x2={156} y2={100} color={c.ink} width={2.6} /><Mark x={108} y={90}>energy travels</Mark></>;
}

function StepOnCable() {
  return <>{[[0.2, 'after 2 ns'], [0.5, 'after 5 ns'], [0.9, 'after 9 ns']].map(([front, when], k) => { const y = 58 + 52 * k; const x = 96 + 280 * front; return <g key={when}><Mark x={12} y={y - 5} anchor="start">{when}</Mark><path d={`M96 ${y - 26}H${x}V${y}H96Z`} fill={tone.sent} fillOpacity=".2" /><path d={`M96 ${y - 26}H${x}V${y}H376`} fill="none" stroke={tone.sent} strokeWidth="2.6" strokeLinejoin="round" /><path d={`M96 ${y + 5}H376`} stroke={tone.frame} strokeWidth="3" />{k < 2 && <Arrow x1={x + 6} y1={y - 14} x2={x + 36} y2={y - 14} color={tone.sent} width={2} />}</g>; })}
    <Mark x={150} y={22}>1.0 V and 20 mA behind the front</Mark><Note x={236} y={188}>1.0 V ÷ 20 mA = 50 Ω, whatever waits at the far end</Note></>;
}

function LoadAnswers() {
  return <>{[[24, 'load fits the line: nothing returns', '50 Ω'], [116, 'load does not fit: part returns', '100 Ω']].map(([y, name, ohms], k) => <g key={name}><Mark x={186} y={y}>{name}</Mark><Line x1={20} x2={344} y={y + 40} gap={40} /><Resistor x={344} y1={y + 20} y2={y + 60} /><Mark x={354} y={y + 45} anchor="start">{ohms}</Mark>
    <Trace value={bump(0.5)} x1={20} x2={210} y={y + 54} a={26} color={tone.sent} /><Arrow x1={138} y1={y + 38} x2={176} y2={y + 38} color={tone.sent} />{k === 1 && <><Trace value={t => bump(0.5, 0.1155)(t) / 3} x1={196} x2={344} y={y + 54} a={26} color={tone.back} /><Arrow x1={250} y1={y + 38} x2={216} y2={y + 38} color={tone.back} /><Mark x={115} y={y + 79} color={tone.sent}>first</Mark><Mark x={270} y={y + 79} color={tone.back}>later</Mark></>}</g>)}</>;
}

function CoaxFields() {
  const [x, y] = [112, 104];
  return <><circle cx={x} cy={y} r="84" fill={tone.sent} fillOpacity=".07" stroke={tone.frame} strokeWidth="8" /><circle cx={x} cy={y} r="17" fill={c.plot} stroke={tone.frame} strokeWidth="4" /><circle cx={x} cy={y} r="6" fill="none" stroke={c.ink} strokeWidth="1.6" /><circle cx={x} cy={y} r="2.4" fill={c.ink} />{[36, 58].map(r => <g key={r}><circle cx={x} cy={y} r={r} fill="none" stroke={tone.current} strokeWidth="2" strokeDasharray="6 4" />{[45, 225].map(a => <path key={a} transform={`rotate(${a} ${x} ${y})`} d={`M${x + 5} ${y - r - 5}L${x - 3} ${y - r}L${x + 5} ${y - r + 5}`} fill="none" stroke={tone.current} strokeWidth="2.4" />)}</g>)}
    {[0, 90, 180, 270].map(a => <Arrow key={a} x1={x + 21 * Math.cos(a * rad)} y1={y + 21 * Math.sin(a * rad)} x2={x + 77 * Math.cos(a * rad)} y2={y + 77 * Math.sin(a * rad)} color={tone.sent} width={2.4} />)}<Mark x={222} y={42} anchor="start">outer conductor</Mark><Guide d="M176 48L216 38" /><Mark x={222} y={76} anchor="start">inner conductor,</Mark><Note x={222} y={94} anchor="start">current towards you</Note><Guide d="M128 98L216 74" /><Mark x={222} y={134} anchor="start" color={tone.sent}>E runs outwards</Mark><Mark x={222} y={160} anchor="start" color={tone.current}>H circles the wire</Mark></>;
}

function StorageLadder() {
  return <>{[0, 1, 2].map(k => { const x = 24 + 118 * k; return <g key={k}><path d={`M${x} 70h18` + 'q6 -20 12 0'.repeat(4) + 'h52'} fill="none" stroke={tone.current} strokeWidth="2.6" /><path d={`M${x + 90} 70V100M${x + 76} 100h28M${x + 76} 109h28M${x + 90} 109V140`} stroke={tone.sent} strokeWidth="2.6" fill="none" /></g>; })}<path d="M24 140H378" stroke={tone.frame} strokeWidth="3" /><Mark x={66} y={42} color={tone.current}>L′Δx</Mark><Mark x={132} y={124} anchor="start" color={tone.sent}>C′Δx</Mark><Span x1={24} y1={160} x2={142} y2={160} /><Mark x={83} y={180}>one short length Δx</Mark><Note x={262} y={34}>coil: magnetic storage</Note><Note x={286} y={180}>gap: electric storage</Note></>;
}

function ElectricalLength() {
  return <>{[[22, '100 MHz: one full turn, 360°', 1], [104, '10 MHz: a tenth of a turn, 36°', 0.1]].map(([y, name, cycles]) => <g key={name}><Mark x={200} y={y}>{name}</Mark><Line x1={40} x2={360} y={y + 38} gap={46} /><Trace value={t => Math.cos(turn * cycles * t)} x1={40} x2={360} y={y + 38} a={18} /></g>)}<Span x1={40} y1={182} x2={360} y2={182} /><Mark x={200} y={202}>the same 2.0 m cable, 10 ns long</Mark></>;
}

function ReturnsByLoad() {
  return <>{[[72, 'open end', '+1', 1], [200, 'matched', '0', 0], [328, 'short', '−1', -1]].map(([x, name, gamma, size]) => <g key={name}><Mark x={x} y={20}>{name}</Mark><path d={`M${x - 52} 58H${x + 40}M${x - 52} 132H${x + 40}`} stroke={tone.frame} strokeWidth="3" />{name === 'short' && <path d={`M${x + 40} 58V132`} stroke={c.ink} strokeWidth="3" />}{name === 'matched' && <Resistor x={x + 40} y1={58} y2={132} />}{name === 'open end' && [58, 132].map(y => <circle key={y} cx={x + 43} cy={y} r="3.500" fill={c.plot} stroke={c.ink} strokeWidth="2" />)}
    <Trace value={bump(0.5, 0.2)} x1={x - 50} x2={x + 16} y={94} a={24} color={tone.sent} /><Arrow x1={x + 6} y1={78} x2={x + 28} y2={78} color={tone.sent} head={6} />{size !== 0 && <><Trace value={t => size * bump(0.5, 0.2)(t)} x1={x - 50} x2={x + 16} y={size > 0 ? 126 : 104} a={20} color={tone.back} dash="5 3" /><Arrow x1={x + 32} y1={112} x2={x + 10} y2={112} color={tone.back} head={6} /></>}<Mark x={x} y={158} color={tone.back}>{`Γ = ${gamma}`}</Mark></g>)}<Note x={200} y={182}>solid: going in first, dashed: coming back later</Note></>;
}

function PlanesAandB() {
  return <><Line x1={30} x2={350} y={74} gap={62} /><Resistor x={350} y1={43} y2={105} /><Mark x={388} y={122} anchor="end">100 Ω</Mark>{[[100, 'plane B'], [350, 'plane A']].map(([x, name]) => <g key={name}><Guide d={`M${x} 28V126`} color={tone.limit} width={2} /><Mark x={x} y={20}>{name}</Mark></g>)}<Arrow x1={112} y1={62} x2={336} y2={62} color={tone.sent} width={2.6} /><Arrow x1={336} y1={88} x2={112} y2={88} color={tone.back} width={2.2} dashed="7 4" /><Mark x={222} y={56} color={tone.sent}>incident 1 V</Mark><Mark x={222} y={102} color={tone.back}>reflected 1/3 V</Mark><Span x1={100} y1={134} x2={350} y2={134} /><Mark x={225} y={152}>a quarter wavelength</Mark>
    {[[100, -1, '0.67 V'], [330, 1, '1.33 V']].map(([x, sign, sum]) => <g key={sum}><Arrow x1={x - 40} y1={180} x2={x + 20} y2={180} color={tone.sent} width={3} /><Arrow x1={x + 20} y1={188} x2={x + 20 + 20 * sign} y2={188} color={tone.back} width={3} head={6} /><Arrow x1={x - 40} y1={200} x2={x + 20 + 20 * sign} y2={200} color={tone.total} width={3.4} /><Mark x={x} y={220} color={tone.total}>{sum}</Mark></g>)}</>;
}

function StandingEnvelope() {
  const gamma = reflection(100, 0); const at = d => standingVoltage(gamma, d);
  const now = (d, phase) => Math.cos(phase + turn * d) + Math.cos(phase - turn * d) / 3;
  return <FigurePlot x={48} y={34} w={330} h={128} xDomain={[1, 0]} yDomain={[-1.5, 1.5]} xTicks={[1, 0.75, 0.5, 0.25, 0]} yTicks={[-1, 0, 1]} xLabel="Distance from the load (wavelengths)" yLabel="Voltage (V)">{(px, py) => <>
    {[0, 40, 80, 120, 160].map(p => <path key={p} d={'M' + samples(d => now(d, p * rad), 0, 1, 80).map(([d, v]) => `${px(d).toFixed(1)} ${py(v).toFixed(1)}`).join('L')} fill="none" stroke={tone.total} strokeOpacity=".45" strokeWidth="1.4" />)}
    <Curve points={samples(at, 0, 1, 120)} px={px} py={py} tone={tone.total} width={3} /><Curve points={samples(d => -at(d), 0, 1, 120)} px={px} py={py} tone={tone.total} width={1.8} dash="6 4" /><Dot x={px(0.5)} y={py(4 / 3)} /><Dot x={px(0.25)} y={py(2 / 3)} open /><Mark x={px(0.5)} y={py(4 / 3) - 11}>1.33 V</Mark><Mark x={px(0.25)} y={py(2 / 3) - 11}>0.67 V</Mark></>}</FigurePlot>;
}

function ReturnLossScale() {
  const x = db => 60 + 9.2 * db;
  return <><path d={`M${x(0)} 74H${x(33)}`} stroke={tone.frame} strokeWidth="2" />{[[0, '100%'], [3, '50%'], [10, '10%'], [30, '0.1%']].map(([db, share], k) => <g key={db}><path d={`M${x(db)} 66v16`} stroke={tone.frame} strokeWidth="2" /><Label x={x(db)} y={104} size={14} mono>{db}</Label><Label x={x(db) + (k === 0 ? -10 : k === 1 ? 10 : 0)} y={54} size={13} mono tone={tone.back}>{share}</Label></g>)}<Mark x={200} y={26}>share of the power that returns</Mark><Mark x={200} y={128}>return loss (dB)</Mark><Arrow x1={130} y1={152} x2={270} y2={152} color={tone.total} /><Note x={200} y={172}>better match</Note></>;
}

function MatchAtPlane() {
  return <><Line x1={20} x2={150} y={78} gap={48} /><Box x={150} y={38} w={110} h={80} lines={['matching', 'network']} tone={tone.total} /><Line x1={260} x2={330} y={78} gap={48} /><Resistor x={330} y1={54} y2={102} /><Mark x={342} y={82} anchor="start">100 Ω</Mark><Guide d="M150 22V136" color={tone.limit} width={2.2} /><Mark x={150} y={16} color={tone.limit}>reference plane</Mark><Arrow x1={104} y1={152} x2={144} y2={152} color={c.ink} /><Mark x={156} y={157} anchor="start">looking in: 50 Ω</Mark><Mark x={80} y={46}>50 Ω line</Mark><Arrow x1={40} y1={78} x2={132} y2={78} color={tone.sent} width={2.8} /><Note x={200} y={182}>nothing returns on the 50 Ω line</Note></>;
}

function QuarterWaveSection() {
  return <><Mark x={74} y={20}>50 Ω line</Mark><Mark x={214} y={20}>70.7 Ω section</Mark><Mark x={346} y={20}>100 Ω</Mark><Line x1={14} x2={134} y={54} gap={44} /><Line x1={134} x2={294} y={54} gap={28} fill={0.28} /><Resistor x={318} y1={32} y2={76} /><path d="M294 40V32H318M294 68V76H318" fill="none" stroke={tone.frame} strokeWidth="2.4" /><Arrow x1={30} y1={54} x2={126} y2={54} color={tone.sent} width={3} /><Span x1={134} y1={92} x2={294} y2={92} /><Mark x={214} y={110}>a quarter wavelength</Mark>
    <Wave x1={24} x2={134} y={138} a={12} cycles={2} color={tone.back} /><Mark x={148} y={143} anchor="start">returns from the first joint</Mark><Wave x1={24} x2={134} y={172} a={12} cycles={2} phase={Math.PI} color={tone.back} dash="6 4" /><Mark x={148} y={170} anchor="start">returns from the load, having</Mark><Mark x={148} y={187} anchor="start">travelled half a wavelength more</Mark><path d="M24 206H134" stroke={tone.total} strokeWidth="3" /><Mark x={148} y={211} anchor="start" color={tone.total}>together: nothing returns</Mark></>;
}

function OtherMatches() {
  return <><Mark x={100} y={20}>a part in series</Mark><path d="M16 62H64M104 62H160V72M160 118V128H16" stroke={tone.frame} strokeWidth="3" fill="none" /><path d="M64 62H78M78 48V76M88 48V76M88 62H104" stroke={tone.total} strokeWidth="3" fill="none" /><Resistor x={160} y1={72} y2={118} /><Mark x={84} y={96} color={tone.total}>−j30 Ω</Mark><Mark x={148} y={116} anchor="end">50 + j30 Ω</Mark><Note x={100} y={154}>cancels the reactance</Note>
    <Mark x={300} y={20}>a stub on the side</Mark><rect x="214" y="49" width="158" height="26" fill={tone.frame} fillOpacity=".12" /><path d="M214 49H372M214 75H271M295 75H372" stroke={tone.frame} strokeWidth="3" /><Resistor x={372} y1={49} y2={75} /><path d="M270 75V126M296 75V126M270 126H296" stroke={tone.total} strokeWidth="3" fill="none" /><Mark x={306} y={104} anchor="start" color={tone.total}>its length sets</Mark><Mark x={306} y={121} anchor="start" color={tone.total}>its reactance</Mark><Note x={300} y={154}>a short branch of line</Note></>;
}

const chart = { x: 112, y: 112, r: 92 };
const spot = ([re, im], { x, y, r } = chart) => [x + r * re, y - r * im];

function SmithLandmarks() {
  return <><SmithGrid {...chart} labels={[]} />{[[[-1, 0], 'short: no impedance', 60], [[0, 0], 'match: 50 Ω', 92], [[1, 0], 'open: no limit', 124]].map(([g, name, y]) => { const [x, py] = spot(g); return <g key={name}><Dot x={x} y={py} color={g[0] === 0 ? tone.total : tone.back} /><Dot x={234} y={y - 5} color={g[0] === 0 ? tone.total : tone.back} r={4} /><Mark x={246} y={y} anchor="start">{name}</Mark></g>; })}
    <Mark x={112} y={64}>+ reactance</Mark><Mark x={112} y={168}>− reactance</Mark><Note x={234} y={166} anchor="start">left: short</Note><Note x={234} y={183} anchor="start">centre: match</Note><Note x={234} y={200} anchor="start">right: open</Note></>;
}

function ReadAPoint() {
  const p = spot(reflection(50, 25)); const { x, y, r } = chart; const v = 0.5; const end = [x + r * (v * v - 1) / (v * v + 1), y - r * 2 * v / (v * v + 1)];
  return <><SmithGrid {...chart} labels={[]} /><circle cx={x + r / 2} cy={y} r={r / 2} fill="none" stroke={tone.sent} strokeWidth="2.8" /><path d={`M${end[0].toFixed(1)} ${end[1].toFixed(1)}A${r / v} ${r / v} 0 0 0 ${x + r} ${y}`} fill="none" stroke={tone.current} strokeWidth="2.8" strokeDasharray="7 4" /><Dot x={p[0]} y={p[1]} r={6} />
    <Mark x={222} y={48} anchor="start" color={tone.sent}>on circle 1:</Mark><Note x={222} y={66} anchor="start">resistance 1 × 50 = 50 Ω</Note><Mark x={222} y={100} anchor="start" color={tone.current}>on arc 0.5:</Mark><Note x={222} y={118} anchor="start">reactance 0.5 × 50 = 25 Ω</Note><Mark x={222} y={156} anchor="start" color={tone.total}>so Z = 50 + j25 Ω</Mark></>;
}

function RotateToSource() {
  const load = reflection(100, 0); const { x, y, r } = chart; const at = k => spot(inputReflection(load, k)); const R = r / 3;
  return <><SmithGrid {...chart} labels={[]} /><path d={`M${x + R} ${y}A${R} ${R} 0 0 1 ${x - R} ${y}`} fill="none" stroke={tone.total} strokeWidth="3" /><Dot x={at(0)[0]} y={at(0)[1]} color={tone.back} r={6} /><Dot x={at(0.125)[0]} y={at(0.125)[1]} r={6} /><Dot x={at(0.25)[0]} y={at(0.25)[1]} r={6} open />
    {[['at the load', '100 Ω', 46, tone.back, false], ['1/8 wavelength back', '40 − j30 Ω', 96, tone.total, false], ['1/4 wavelength back', '25 Ω', 146, tone.total, true]].map(([name, z, ty, color, open]) => <g key={name}><Dot x={228} y={ty - 5} color={color} open={open} /><Mark x={242} y={ty} anchor="start">{name}</Mark><Mark x={242} y={ty + 18} anchor="start" color={color} mono>{z}</Mark></g>)}<Note x={222} y={198} anchor="start">clockwise, same radius</Note></>;
}

/* Antennas */

function CableToSpace() {
  return <><path d="M16 82H150C190 82 196 60 196 24M16 106H150C190 106 196 128 196 164" fill="none" stroke={tone.frame} strokeWidth="4" /><Arrow x1={40} y1={72} x2={96} y2={72} color={tone.current} width={2.2} /><Arrow x1={96} y1={118} x2={40} y2={118} color={tone.current} width={2.2} /><Arrow x1={208} y1={76} x2={208} y2={40} color={tone.current} width={2.4} /><Arrow x1={208} y1={148} x2={208} y2={112} color={tone.current} width={2.4} /><Fronts x={196} y={94} radii={[62, 92, 122, 152, 182]} from={-20} to={20} /><Mark x={84} y={60}>guided wave</Mark><Mark x={84} y={142} color={tone.current}>opposite currents</Mark><Mark x={292} y={20} color={tone.current}>currents point the same way</Mark><Mark x={300} y={188} color={tone.sent}>wave leaves</Mark></>;
}

const dipole = angle => Math.sin(angle * rad) ** 2;

function StrengthByDirection() {
  const [x, y, r] = [122, 108, 84];
  return <><circle cx={x} cy={y} r={r} fill="none" stroke={c.muted} strokeWidth="1.6" strokeDasharray="4 4" /><Dipole x={x} y={y} h={36} />{[20, 45, 90].map((a, k) => { const [px, py] = [x + r * Math.sin(a * rad), y - r * Math.cos(a * rad)]; return <g key={a}><Dot x={px} y={py} color={tone.back} /><Label x={px + 13} y={py + 5 - (k === 0 ? 8 : 0)} size={14} anchor="start">{'ABC'[k]}</Label></g>; })}
    {[20, 45, 90].map((a, k) => <Bar key={a} x={268 + 48 * k} base={150} w={32} h={90 * dipole(a)} color={tone.back} text={show(100 * dipole(a), 0, '%')} />)}{['A', 'B', 'C'].map((n, k) => <Mark key={n} x={268 + 48 * k} y={168}>{n}</Mark>)}<path d="M244 150H392" stroke={tone.frame} strokeWidth="1.8" /><Mark x={316} y={24}>received power</Mark><Mark x={122} y={212}>three probes, one distance</Mark></>;
}

function NearAndFar() {
  return <><rect x="10" y="30" width="110" height="124" rx="8" fill={tone.current} fillOpacity=".12" /><Dipole x={38} y={92} h={64} />{[[62, 26], [82, 34]].map(([x, h]) => <Span key={x} x1={x} y1={92 - h} x2={x} y2={92 + h} color={tone.current} width={2.2} />)}<Fronts x={38} y={92} radii={[104, 134, 164]} from={-32} to={32} />{[262, 292, 322, 352].map(x => <path key={x} d={`M${x} ${92 - 46}Q${x + 5} 92 ${x} ${92 + 46}`} fill="none" stroke={tone.sent} strokeWidth="2.2" />)}<Mark x={66} y={20} color={tone.current}>near</Mark><Mark x={312} y={20} color={tone.sent}>far</Mark><Note x={66} y={174}>energy sloshes</Note><Note x={66} y={191}>back and forth</Note><Note x={300} y={174}>crests are almost flat and</Note><Note x={300} y={191}>the pattern keeps its shape</Note></>;
}

function SpreadingPatches() {
  const { source: [x0, y], near, far, side: s } = patches; const end = 372;
  return <><Dot x={x0} y={y} color={c.ink} /><path d={`M${x0} ${y}L${end} ${(y - sliceEdge(end)).toFixed(1)}M${x0} ${y}L${end} ${(y + sliceEdge(end)).toFixed(1)}`} stroke={tone.sent} strokeWidth="1.4" strokeDasharray="5 4" /><rect x={near - s / 2} y={y - s / 2} width={s} height={s} fill={tone.sent} fillOpacity=".5" stroke={tone.sent} strokeWidth="1.8" />{[0, 1, 2, 3].map(k => <rect key={k} x={far - s + s * (k % 2)} y={y - s + s * Math.floor(k / 2)} width={s} height={s} fill={tone.sent} fillOpacity=".14" stroke={tone.sent} strokeWidth="1.8" />)}<Mark x={near} y={70}>1 patch</Mark><Mark x={far} y={70}>4 patches</Mark>
    <Guide d={`M${x0} 114V194M${near} 120V168M${far} 132V194`} dash="3 3" width={1.2} /><Span x1={x0} y1={162} x2={near} y2={162} /><Mark x={98} y={154}>d</Mark><Span x1={x0} y1={188} x2={far} y2={188} /><Mark x={228} y={180}>2d</Mark><Note x={200} y={22}>the same power crosses four times the area,</Note><Note x={200} y={39}>so each patch gets a quarter</Note></>;
}

function DipoleCut() {
  const [x, y, r] = [140, 116, 92];
  return <><g fill="none" stroke={c.axis} strokeWidth="1.3"><circle cx={x} cy={y} r={r} /><circle cx={x} cy={y} r={r / 2} /><path d={`M${x} ${y - r}V${y + r}M${x - r} ${y}H${x + r}`} /></g><PolarCurve x={x} y={y} r={r} value={dipole} /><Dipole x={x} y={y} h={30} /><Mark x={x} y={16}>0°</Mark><Mark x={x} y={226}>180°</Mark><Mark x={x + r + 8} y={y + 5} anchor="start">90°, the peak</Mark><Dot x={x + r / 2 * Math.sin(45 * rad)} y={y - r / 2 * Math.cos(45 * rad)} /><Guide d={`M${x + 37} ${y - 36}L244 58`} /><Mark x={248} y={54} anchor="start">45°: half</Mark><Mark x={248} y={71} anchor="start">the power</Mark><Mark x={248} y={186} anchor="start">0° and 180°:</Mark><Mark x={248} y={203} anchor="start">nothing</Mark></>;
}

function FarFieldBench() {
  return <>{[[2, 64, 60, 'crests still curved', 96], [15, 278, 450, 'crests almost flat', 300]].map(([d, x, radius, name, at]) => <g key={d}><Mark x={at} y={22}>{`source ${d} m away`}</Mark>{[0, 14, 28].map(dx => <path key={dx} d={`M${x + dx - 26} 50A${radius} ${radius} 0 0 1 ${x + dx - 26} 130`} fill="none" stroke={tone.sent} strokeWidth="2.2" />)}<path d={`M${x + 34} 44V136`} stroke={c.ink} strokeWidth="6" /><Span x1={x + 46} y1={44} x2={x + 46} y2={136} width={1.8} head={6.5} /><Mark x={x + 53} y={87} anchor="start">aperture</Mark><Mark x={x + 53} y={104} anchor="start">0.40 m</Mark><Note x={at} y={166}>{name}</Note></g>)}<Note x={200} y={190}>at 10 GHz the far field starts near 10.7 m</Note></>;
}

function SamePowerTwoShapes() {
  const lobe = a => Math.max(0, Math.cos(a * rad)) ** 3; // 2(n + 1) = 8 for a cosⁿ power pattern
  return <><Mark x={92} y={20}>even in all directions</Mark><circle cx="92" cy="104" r="20" fill={tone.sent} fillOpacity=".16" stroke={tone.sent} strokeWidth="2.4" /><Dot x={92} y={104} r={3} color={c.ink} /><Mark x={278} y={20}>concentrated</Mark><circle cx="206" cy="104" r="20" fill="none" stroke={c.muted} strokeWidth="1.8" strokeDasharray="4 3" /><path d={'M' + Array.from({ length: 91 }, (_, k) => { const a = -90 + 2 * k; const p = 160 * lobe(a); return `${(206 + p * Math.cos(a * rad)).toFixed(1)} ${(104 + p * Math.sin(a * rad)).toFixed(1)}`; }).join('L')} fill={tone.sent} fillOpacity=".16" stroke={tone.sent} strokeWidth="2.4" /><Dot x={206} y={104} r={3} color={c.ink} /><Mark x={92} y={150}>directivity 1</Mark><Mark x={300} y={176}>directivity 8 at the peak</Mark><Note x={200} y={202}>both send out the same total power</Note></>;
}

function PowerThroughAntenna() {
  const rows = [['arrives at the feed', 100, tone.sent], ['accepted', 93.75, tone.sent], ['radiated', 70.3, tone.sent]];
  return <>{rows.map(([name, value, color], k) => { const y = 36 + 54 * k; return <g key={name}><Mark x={14} y={y - 8} anchor="start">{name}</Mark><rect x="14" y={y} width={2.9 * value} height="22" fill={color} fillOpacity=".3" stroke={color} strokeWidth="1.8" /><Mark x={22} y={y + 16} anchor="start" mono>{show(value, 1, '%')}</Mark>{k > 0 && <rect x={14 + 2.9 * value} y={y} width={2.9 * (rows[k - 1][1] - value)} height="22" fill="none" stroke={tone.fault} strokeWidth="1.8" strokeDasharray="4 3" />}</g>; })}
    <Mark x={386} y={82} anchor="end" color={tone.fault}>6.25% reflected</Mark><Mark x={386} y={136} anchor="end" color={tone.fault}>23.4% becomes heat</Mark></>;
}

function CaptureArea() {
  const side = Math.sqrt(6 * 0.125 ** 2 / (4 * Math.PI)) * 1000; // millimetres
  return <>{[40, 62, 84, 106, 128].map(y => <Arrow key={y} x1={20} y1={y} x2={118} y2={y} color={tone.sent} width={2} />)}<Mark x={72} y={24}>passing wave</Mark><rect x={168} y={84 - side / 2} width={side} height={side} fill={tone.back} fillOpacity=".2" stroke={tone.back} strokeWidth="2.4" strokeDasharray="7 4" /><Mark x={168 + side / 2} y={24} color={tone.back}>0.00746 m²</Mark><Span x1={168} y1={140} x2={168 + side} y2={140} /><Mark x={168 + side / 2} y={158}>86 mm</Mark><Mark x={276} y={76} anchor="start">the antenna takes</Mark><Mark x={276} y={93} anchor="start">what crosses this</Mark><Mark x={276} y={110} anchor="start">much of the wave</Mark><Note x={200} y={184}>for a gain of 6 at 2.4 GHz, whatever the antenna looks like</Note></>;
}

export default {
  'inside-a-coax': [178, InsideCoax],
  'step-on-a-cable': [198, StepOnCable],
  'load-answers': [204, LoadAnswers],
  'transmission-lines': [202, CoaxFields],
  'storage-along-the-line': [192, StorageLadder],
  'electrical-length': [212, ElectricalLength],
  'returns-by-load': [192, ReturnsByLoad],
  'standing-waves': [230, PlanesAandB],
  'standing-envelope': [210, StandingEnvelope],
  'return-loss-scale': [182, ReturnLossScale],
  'match-at-a-plane': [192, MatchAtPlane],
  'impedance-matching': [222, QuarterWaveSection],
  'other-ways-to-match': [164, OtherMatches],
  'smith-chart': [214, SmithLandmarks],
  'read-a-smith-point': [214, ReadAPoint],
  'rotate-to-the-source': [214, RotateToSource],
  'cable-to-space': [200, CableToSpace],
  'strength-by-direction': [222, StrengthByDirection],
  'near-and-far': [200, NearAndFar],
  'spreading-patches': [208, SpreadingPatches],
  'antenna-radiation': [234, DipoleCut],
  'far-field-bench': [200, FarFieldBench],
  'antenna-gain': [212, SamePowerTwoShapes],
  'power-through-an-antenna': [180, PowerThroughAntenna],
  'capture-area': [194, CaptureArea],
};
