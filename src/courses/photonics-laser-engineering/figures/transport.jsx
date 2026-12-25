import React from 'react';
import { fibreLink, fibreMode, FIBRE_FAMILIES, fibreVNumber, FIRST_HIGHER_MODE_CUTOFF, modulatorPower, normalNoise, spreadPulse } from '../labs/models.js';
import { Amplifier, Area, Arrow, bump, c, Curve, Detector, Dot, FigurePlot, Glass, Guide, Label, Line, linePath, Mark, Note, Picture, Ray, samples, Screen, Span, Strip, tone, Unit, Wave } from './parts.jsx';

const pulsePath = (x, y, h, w, half = 1.6) => `M${x - half * w} ${y}` + samples(t => bump(t, 0, 1), -half, half, 40).map(([t, v]) => `L${(x + t * w).toFixed(1)} ${(y - h * v).toFixed(1)}`).join('');
/** Pulse of full width `w` at half height `h`, standing on `y`. */
const Pulse = ({ x, y, h, w, color = tone.light, dash, fill = 0.18, half }) => <path d={pulsePath(x, y, h, w, half)} fill={color} fillOpacity={fill} stroke={color} strokeWidth="2.4" strokeDasharray={dash} strokeLinejoin="round" />;

function LinkParts() {
  return <><Unit x={46} y={110} w={76}>instrument</Unit><Line d="M84 110H98" color={tone.reading} /><Unit x={128} y={110} w={58}>send</Unit><Line d="M158 110H178C196 110 196 82 210 82S228 98 228 110S216 138 206 138S190 124 194 110S210 90 224 98S244 110 250 110H268" color={tone.glass} width={5} /><Line d="M158 110H178C196 110 196 82 210 82S228 98 228 110S216 138 206 138S190 124 194 110S210 90 224 98S244 110 250 110H268" color={tone.light} width={1.8} /><Mark x={213} y={162}>fibre</Mark><Unit x={300} y={110} w={64}>receive</Unit><Line d="M332 110H350" color={tone.reading} /><Screen x={372} y={134} w={40} />
    <Pulse x={128} y={64} h={40} w={14} /><Pulse x={300} y={64} h={18} w={30} color={tone.second} /><Mark x={128} y={82}>sharp</Mark><Mark x={300} y={82} color={tone.second}>dim and wide</Mark></>;
}

function PulseChanges() {
  return <><FigurePlot x={24} y={52} w={352} h={104} xDomain={[-2, 6]} yDomain={[0, 1.05]} xTicks={[]} yTicks={[]} xLabel="">{(px, py) => <><Area points={samples(t => bump(t, 0, 1), -2, 2)} px={px} py={py} tone={tone.light} /><Curve points={samples(t => bump(t, 0, 1), -2, 2)} px={px} py={py} tone={tone.light} /><Area points={samples(t => 0.7 * spreadPulse(t - 4, 1, 1.4), 1, 6)} px={px} py={py} tone={tone.second} /><Curve points={samples(t => 0.7 * spreadPulse(t - 4, 1, 1.4), 1, 6)} px={px} py={py} tone={tone.second} dash="7 4" /><Span x1={px(0)} x2={px(4)} y1={36} y2={36} /><Mark x={px(2)} y={26}>later</Mark><Span x1={px(4) + 30} x2={px(4) + 30} y1={py(1)} y2={py(0.44)} color={tone.fault} /><Mark x={px(4) + 40} y={py(0.72)} anchor="start" color={tone.fault}>dimmer</Mark><Span x1={px(4 - 0.86)} x2={px(4 + 0.86)} y1={py(0.2)} y2={py(0.2)} color={tone.limit} /><Mark x={px(5)} y={py(0.27)} anchor="start" color={tone.limit}>wider</Mark><Mark x={px(0.62)} y={py(0.7)} anchor="start">sent</Mark></>}</FigurePlot><Mark x={200} y={178}>time</Mark></>;
}

function DecibelRuler() {
  const x = dbm => 380 + dbm * 11.6;
  return <><Mark x={14} y={22} anchor="start">power level (dBm)</Mark><Line d={`M${x(-30)} 62H${x(0)}`} width={2.4} />{[[0, '1'], [-10, '0.1'], [-20, '0.01'], [-30, '0.001']].map(([dbm, mw]) => <g key={dbm}><Line d={`M${x(dbm)} 54v16`} /><Label x={x(dbm)} y={46} size={13} mono>{String(dbm).replace('-', '−')}</Label><Label x={x(dbm) + (dbm === -30 ? 6 : dbm === 0 ? -2 : 0)} y={90} size={13} mono>{mw}</Label></g>)}<Mark x={14} y={112} anchor="start">the same level in milliwatts</Mark>
    <Guide d={`M${x(-4)} 62V146M${x(-12)} 62V146`} color={tone.fault} /><Dot x={x(-4)} y={62} color={tone.light} /><Dot x={x(-12)} y={62} color={tone.second} /><Arrow x1={x(-4)} y1={146} x2={x(-12)} y2={146} color={tone.fault} width={2.6} /><Mark x={x(-8)} y={138} color={tone.fault}>lose 8 dB</Mark><Mark x={x(-4) + 6} y={166} anchor="middle">−4: 0.40 mW</Mark><Mark x={x(-12) - 8} y={166} color={tone.second}>−12: 0.063 mW</Mark></>;
}

function DelayAndWidth() {
  const row = (y, at, width, name, color, h = 32) => <g key={name}><Line d={`M20 ${y}H380`} width={1.4} /><Pulse x={at} y={y} h={h} w={width} color={color} /><Mark x={380} y={y - 12} anchor="end" color={color}>{name}</Mark></g>;
  return <>{row(56, 70, 26, 'as sent', tone.light)}{row(116, 170, 26, 'later, same width', tone.second)}{row(176, 170, 58, 'later and wider', tone.fault, 32 * 26 / 58)}<Guide d="M70 60V186M170 120V186" /><Span x1={70} x2={170} y1={192} y2={192} /><Mark x={120} y={212}>group delay</Mark></>;
}

function TwoLimits() {
  const side = (x, h, w, name, result) => <g key={name}><Mark x={x + 86} y={20}>{name}</Mark><Line d={`M${x} 128H${x + 172}`} width={1.6} /><Guide d={`M${x} 84H${x + 172}`} color={tone.limit} width={2} dash="7 4" />{w > 40 ? <path d={`M${x} 128` + samples(t => 42 * (bump(t, 62, w) + bump(t, 110, w)), 0, 172, 60).map(([t, v]) => `L${x + t} ${(128 - v * h / 42).toFixed(1)}`).join('') + 'V128'} fill={tone.light} fillOpacity=".18" stroke={tone.light} strokeWidth="2.4" /> : [46, 126].map(t => <Pulse key={t} x={x + t} y={128} h={h} w={w} />)}<Mark x={x + 86} y={152} color={tone.fault}>{result}</Mark></g>;
  return <>{side(16, 74, 52, 'enough power', 'pulses run together')}{side(212, 26, 20, 'enough separation', 'too weak to read')}<Mark x={298} y={74} color={tone.limit}>power needed</Mark></>;
}

const v1550 = fibreVNumber(4.1, 1550);
const single = fibreMode(v1550, FIBRE_FAMILIES[0]);
function GuidedField() {
  const [y, core] = [92, 34];
  return <><rect x="12" y="20" width="232" height="144" fill={tone.glass} fillOpacity=".08" stroke={tone.glass} strokeWidth="1.4" /><rect x="12" y={y - core} width="232" height={2 * core} fill={tone.glass} fillOpacity=".28" stroke={tone.glass} strokeWidth="1.8" /><Ray points={[[12, y], [58, y - core], [150, y + core], [242, y - core]]} /><Mark x={20} y={38} anchor="start">cladding, lower index</Mark><Mark x={20} y={y + core - 8} anchor="start">core</Mark>
    <Line d={`M270 20V164`} width={1.4} /><Guide d={`M244 ${y - core}H384M244 ${y + core}H384`} dash="3 5" /><path d={'M' + samples(r => single.field(Math.abs(r)) ** 2, -72 / core, 72 / core, 90).map(([r, v]) => `${(270 + 96 * v).toFixed(1)} ${(y + r * core).toFixed(1)}`).join('L')} fill={tone.light} fillOpacity=".18" stroke={tone.light} strokeWidth="2.6" /><Mark x={390} y={34} anchor="end">tail in the cladding</Mark><Guide d="M330 40L284 52" width={1.4} /><Mark x={128} y={186}>ray picture</Mark><Mark x={326} y={186}>brightness across</Mark></>;
}

function VNumber() {
  const v = nm => fibreVNumber(4.1, nm);
  return <FigurePlot x={40} y={34} w={340} h={138} xDomain={[800, 1700]} yDomain={[0, 4]} xTicks={[850, 1310, 1550]} yTicks={[0, 1, 2, 3, 4]} xLabel="Wavelength in vacuum (nm)" yLabel="V-number">{(px, py) => <><rect x={px(800)} y={py(4)} width={px(1700) - px(800)} height={py(FIRST_HIGHER_MODE_CUTOFF) - py(4)} fill={tone.limit} fillOpacity=".12" /><Curve points={samples(v, 800, 1700)} px={px} py={py} tone={tone.light} /><Guide d={`M${px(800)} ${py(FIRST_HIGHER_MODE_CUTOFF)}H${px(1700)}`} color={tone.limit} width={2} dash="7 4" />{[850, 1550].map(nm => <Dot key={nm} x={px(nm)} y={py(v(nm))} color={tone.light} />)}<Mark x={px(880)} y={py(3.68)} anchor="start">850 nm: 3.64</Mark><Mark x={px(1540)} y={py(1.5)}>1550 nm: 1.99</Mark><Mark x={px(1690)} y={py(2.75)} anchor="end" color={tone.limit}>more shapes above 2.405</Mark></>}</FigurePlot>;
}

const v850 = fibreVNumber(4.1, 850);
const shapes = FIBRE_FAMILIES.slice(0, 2).map(family => { const mode = fibreMode(v850, family); return Array.from({ length: 45 }, (_, r) => Array.from({ length: 45 }, (_, k) => { const [dx, dy] = [(k - 22) / 12, (r - 22) / 12]; const at = Math.hypot(dx, dy); return (mode.field(at) * (family.order ? dx / (at || 1) : 1)) ** 2; })); });
function ModeShapes() {
  return <>{[[24, 'fundamental'], [224, 'first higher shape']].map(([x, name], k) => <g key={name}><Picture x={x} y={30} cell={3.4} rows={shapes[k]} max={1} /><circle cx={x + 76.5} cy={106.500} r={12 * 3.4} fill="none" stroke={tone.glass} strokeWidth="2" strokeDasharray="5 4" /><Mark x={x + 76} y={20}>{name}</Mark></g>)}<Note x={200} y={206}>dashed circle: edge of the core</Note></>;
}

function LossAlongFibre() {
  return <FigurePlot x={48} y={34} w={330} h={132} xDomain={[0, 23]} yDomain={[-14, -2]} xTicks={[0, 5, 10, 15, 20]} yTicks={[-12, -9, -4]} xLabel="Distance along the fibre (km)" yLabel="Power (dBm)">{(px, py) => <><Curve points={[[0, -4], [20, -9]]} px={px} py={py} tone={tone.light} /><Curve points={[[20, -9], [20, -12], [23, -12]]} px={px} py={py} tone={tone.fault} dash="6 4" /><Dot x={px(0)} y={py(-4)} color={tone.light} /><Dot x={px(20)} y={py(-9)} color={tone.light} /><Mark x={px(9)} y={py(-5.200)} anchor="start">0.25 dB lost in each km</Mark><Mark x={px(19.4)} y={py(-11.3)} anchor="end" color={tone.fault}>joints and coupling: 3 dB</Mark></>}</FigurePlot>;
}

function ColoursDriftApart() {
  const row = (y, shift, name) => { const x = ps => 180 + ps; return <g><Mark x={16} y={y - 60} anchor="start">{name}</Mark><Line d={`M20 ${y}H384`} width={1.4} /><Pulse x={x(-shift / 2)} y={y} h={40} w={44} color={tone.light} /><Pulse x={x(shift / 2)} y={y} h={40} w={44} color={tone.second} dash="6 4" /></g>; };
  return <>{row(84, 3, 'sent: both edges of the colour range together')}{row(182, 136, 'after 20 km: 136 ps between them')}<Span x1={112} x2={248} y1={198} y2={198} color={tone.limit} /><Mark x={112} y={218}>shorter wave first</Mark><Mark x={296} y={218} color={tone.second}>longer by 0.40 nm</Mark></>;
}

function PathsDriftApart() {
  const [y, core] = [62, 28];
  return <><rect x="12" y={y - core - 14} width="286" height={2 * core + 28} fill={tone.glass} fillOpacity=".08" stroke={tone.glass} strokeWidth="1.4" /><rect x="12" y={y - core} width="286" height={2 * core} fill={tone.glass} fillOpacity=".25" stroke={tone.glass} strokeWidth="1.6" /><Ray points={[[12, y], [298, y]]} /><Ray points={[[12, y], [48, y - core], [120, y + core], [192, y - core], [264, y + core], [298, y]]} color={tone.second} dash="6 4" /><Mark x={156} y={124}>two shapes travel at different speeds</Mark>
    <Line d="M20 184H384" width={1.4} /><Pulse x={210} y={184} h={34} w={22} /><Pulse x={280} y={184} h={34} w={22} color={tone.second} dash="6 4" /><Mark x={16} y={172} anchor="start">at the far end</Mark><Mark x={210} y={204}>first</Mark><Mark x={280} y={204} color={tone.second}>then</Mark><Mark x={382} y={204} anchor="end">time</Mark></>;
}

const bits = [1, 0, 1, 1, 0, 1];
const levelPath = (x, w, base, high, low) => 'M' + bits.map((bit, k) => `${x + k * w} ${base - (bit ? high : low)}H${x + (k + 1) * w}`).join('V').replace(/V(\S+) (\S+)H/g, 'V$2H');
function TwoLevels() {
  const row = (y, low, name, ratio, color) => <g><Mark x={16} y={y - 78} anchor="start">{name}</Mark><Line d={`M48 ${y}H384`} width={1.6} /><path d={levelPath(48, 54, y, 60, 6 * low)} fill="none" stroke={color} strokeWidth="2.8" strokeLinejoin="round" /><Label x={42} y={y - 56} size={13} mono anchor="end">10</Label><Label x={42} y={y - 6 * low + (low === 1 ? 2 : 5)} size={13} mono anchor="end">{low}</Label><Mark x={384} y={y - 78} anchor="end" color={color}>{ratio}</Mark></g>;
  return <>{row(100, 1, 'low level 1 µW', 'swing 9 µW', tone.light)}{row(206, 5, 'low level 5 µW', 'swing 5 µW', tone.second)}{bits.map((bit, k) => <Label key={k} x={75 + 54 * k} y={226} size={13} mono>{bit}</Label>)}</>;
}

function DirectAndExternal() {
  const wave = (x, y, chirp) => { const w = 96; return <path d={'M' + samples(t => { const envelope = bump(t, 0.5, 0.52); return envelope * Math.sin(2 * Math.PI * (9 * t + chirp * 4 * (t - 0.5) ** 2)); }, 0, 1, 260).map(([t, v]) => `${(x + w * t).toFixed(1)} ${(y - 22 * v).toFixed(1)}`).join('L')} fill="none" stroke={tone.light} strokeWidth="1.8" strokeLinejoin="round" />; };
  return <><Mark x={14} y={20} anchor="start">switch the laser itself</Mark><path d="M14 74H36V44H62V74H84" fill="none" stroke={tone.reading} strokeWidth="2.6" /><Arrow x1={88} y1={62} x2={112} y2={62} color={tone.reading} /><Unit x={146} y={62} w={64}>laser</Unit><Arrow x1={180} y1={62} x2={256} y2={62} color={tone.light} />{wave(276, 62, 1)}<Mark x={324} y={102}>the colour drifts</Mark>
    <Line d="M14 118H386" color={c.grid} width={1.4} /><Mark x={14} y={140} anchor="start">switch the light afterwards</Mark><Unit x={52} y={178} w={64}>laser</Unit><Wave x1={88} x2={150} y={178} a={12} cycles={6} width={1.8} /><Glass x={158} y={158} w={56} h={40} /><path d="M160 232H174V214H198V232H212" fill="none" stroke={tone.reading} strokeWidth="2.6" /><Arrow x1={186} y1={212} x2={186} y2={200} color={tone.reading} /><Arrow x1={220} y1={178} x2={256} y2={178} color={tone.light} />{wave(276, 178, 0)}<Mark x={324} y={218}>the colour stays steady</Mark><Mark x={150} y={228} anchor="end">data</Mark></>;
}

function MachZehnder() {
  const [y, x] = [66, 14];
  return <><Line d={`M${x} ${y}H52C70 ${y} 70 ${y - 30} 88 ${y - 30}H168C186 ${y - 30} 186 ${y} 204 ${y}H240M52 ${y}C70 ${y} 70 ${y + 30} 88 ${y + 30}H168C186 ${y + 30} 186 ${y} 204 ${y}`} color={tone.glass} width={7} /><rect x="96" y={y - 44} width="64" height="28" rx="3" fill={tone.reading} fillOpacity=".25" stroke={tone.reading} strokeWidth="1.8" /><Mark x={128} y={16} color={tone.reading}>voltage</Mark><Arrow x1={x} y1={y} x2={46} y2={y} color={tone.light} width={2.6} /><Arrow x1={212} y1={y} x2={250} y2={y} color={tone.total} width={2.6} /><Mark x={128} y={y + 56}>reference arm</Mark><Mark x={262} y={y - 6} anchor="start" color={tone.total}>output</Mark>
    <FigurePlot x={48} y={162} w={326} h={82} xDomain={[0, 2]} yDomain={[0, 1]} xTicks={[[0, '0'], [0.5, '¼'], [1, '½'], [1.5, '¾'], [2, '1']]} yTicks={[0, 1]} xLabel="Extra phase in one arm (cycles)">{(px, py) => <><Curve points={samples(modulatorPower, 0, 2)} px={px} py={py} tone={tone.total} /><Dot x={px(0)} y={py(1)} color={tone.total} /><Dot x={px(1)} y={py(0)} color={tone.total} open /><Mark x={px(0.05)} y={py(0.42)} anchor="start">1: bright</Mark><Mark x={px(1)} y={py(0.45)}>0: dark</Mark></>}</FigurePlot></>;
}

const link = fibreLink(20, 0.4);
function PowerLedger() {
  const steps = [['sent', -4, tone.light], ['after fibre', -9, tone.light], ['arrives', link.receivedDbm, tone.second]];
  return <FigurePlot x={48} y={34} w={330} h={164} xDomain={[0, 4]} yDomain={[-20, 0]} xTicks={[]} yTicks={[-20, -15, -10, -5, 0]} yLabel="Power (dBm)">{(px, py) => <>{steps.map(([name, dbm, color], k) => <g key={name}><Line d={`M${px(k * 0.85 + 0.12)} ${py(dbm)}H${px(k * 0.85 + 0.75)}`} color={color} width={4} /><Mark x={px(k * 0.85 + (k === 2 ? 0.95 : 0.435))} y={py(dbm) + (k === 2 ? 5 : -9)}>{String(dbm).replace('-', '−')}</Mark><Mark x={px(k * 0.85 + 0.435)} y={220}>{name}</Mark></g>)}<Arrow x1={px(0.85)} y1={py(-4)} x2={px(0.85)} y2={py(-9)} color={tone.fault} /><Mark x={px(0.92)} y={py(-5.500)} anchor="start" color={tone.fault}>5 dB</Mark><Arrow x1={px(1.7)} y1={py(-9)} x2={px(1.7)} y2={py(-12)} color={tone.fault} /><Mark x={px(1.77)} y={py(-9.600)} anchor="start" color={tone.fault}>3 dB</Mark>
    <Guide d={`M${px(0)} ${py(-15)}H${px(4)}`} color={tone.limit} width={2} dash="3 4" /><Guide d={`M${px(0)} ${py(-18)}H${px(4)}`} color={tone.limit} width={2.4} dash="8 4" /><Mark x={px(0.05)} y={py(-16.9)} anchor="start" color={tone.limit}>set aside: 3 dB</Mark><Mark x={px(0.05)} y={py(-19.400)} anchor="start" color={tone.limit}>receiver needs −18</Mark><Span x1={px(2.9)} x2={px(2.9)} y1={py(-12)} y2={py(-15)} color={tone.total} /><Mark x={px(2.98)} y={py(-13.9)} anchor="start" color={tone.total}>3 dB spare</Mark></>}</FigurePlot>;
}

const grain = normalNoise(90, 5);
function AmplifiedNoise() {
  const trace = (x, w, gain, extra, y = 132) => 'M' + grain.map((n, k) => { const t = k / 89; const signal = 8 * (bump(t, 0.28, 0.16) + bump(t, 0.72, 0.16)); return `${(x + w * t).toFixed(1)} ${(y - gain * (signal + 2.4 + 0.5 * n) - extra * (1 + 0.35 * grain[89 - k])).toFixed(1)}`; }).join('L');
  return <><Mark x={80} y={20}>arriving</Mark><Line d="M14 132H146" width={1.4} /><path d={trace(14, 132, 2.1, 0)} fill="none" stroke={tone.light} strokeWidth="2" /><Amplifier x={184} y={104} s={1.1} /><Mark x={184} y={152}>gain</Mark><Mark x={302} y={20}>after the amplifier</Mark><Line d="M222 132H386" width={1.4} /><path d={trace(222, 164, 6.6, 12)} fill="none" stroke={tone.light} strokeWidth="2" /><path d="M222 104H386V132H222Z" fill={tone.fault} fillOpacity=".18" /><path d="M14 127H146V132H14Z" fill={tone.fault} fillOpacity=".3" /><Mark x={304} y={152} color={tone.fault}>background lifted too</Mark></>;
}

const channels = [[1549.3, tone.light, undefined], [1550.1, tone.second, '6 3'], [1550.9, tone.total, '2 3'], [1551.7, tone.reading, '9 3 2 3']];
function ManyChannels() {
  return <>{channels.map(([nm, color, dash], k) => { const y = 24 + 28 * k; return <g key={nm}><Line d={`M14 ${y}H92L128 66`} color={color} width={3} dash={dash} /><Line d={`M274 66L308 ${y}H386`} color={color} width={3} dash={dash} /></g>; })}<path d="M128 44V88L146 74V58ZM274 44V88L256 74V58Z" fill={c.plot} stroke={tone.frame} strokeWidth="2" /><rect x="146" y="59" width="110" height="14" fill={tone.glass} fillOpacity=".3" stroke={tone.glass} strokeWidth="1.8" />{channels.map(([nm, color, dash], k) => <Line key={nm} d={`M147 ${61.500 + 3 * k}H255`} color={color} width={1.8} dash={dash} />)}<Mark x={201} y={48}>one fibre</Mark><Mark x={52} y={134}>4 senders</Mark><Mark x={346} y={134}>4 receivers</Mark>
    <FigurePlot x={48} y={154} w={300} h={56} xDomain={[1548.500, 1552.500]} yDomain={[0, 1.05]} xTicks={channels.map(([nm]) => nm)} xLabel="Wavelength (nm)">{(px, py) => channels.map(([nm, color]) => <Curve key={nm} points={samples(at => bump(at, nm, 0.22), nm - 0.45, nm + 0.45, 30)} px={px} py={py} tone={color} />)}</FigurePlot></>;
}

export default {
  'transport-overview': [172, LinkParts],
  'pulse-changes': [188, PulseChanges],
  'power-and-delay-bridge': [178, DecibelRuler],
  'delay-and-width': [222, DelayAndWidth],
  'two-limits': [164, TwoLimits],
  'guided-modes': [196, GuidedField],
  'v-number': [218, VNumber],
  'mode-shapes': [214, ModeShapes],
  'fibre-loss-and-dispersion': [212, LossAlongFibre],
  'colours-drift-apart': [228, ColoursDriftApart],
  'paths-drift-apart': [214, PathsDriftApart],
  'modulating-light': [236, TwoLevels],
  'direct-and-external': [240, DirectAndExternal],
  'mach-zehnder': [292, MachZehnder],
  'optical-links-and-amplifiers': [230, PowerLedger],
  'amplified-noise': [164, AmplifiedNoise],
  'many-channels': [256, ManyChannels],
};
