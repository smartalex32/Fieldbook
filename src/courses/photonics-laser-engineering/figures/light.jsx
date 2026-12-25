import React from 'react';
import { fringePower, photonEnergy, polarizedLight } from '../labs/models.js';
import { AngleArc, Arrow, Bar, c, Curve, Detector, Dot, Dots, FieldArrow, FigurePlot, Glass, Guide, Label, Line, Mark, Mirror, Note, Photon, Ray, samples, Screen, show, Span, spread, Strip, tone, Unit, Wave } from './parts.jsx';

const fringe = t => (1 + Math.cos(2 * Math.PI * 5 * (t - 0.5))) / 2;

function PatternAndClicks() {
  const [where, height, keep] = [spread(420, 1), spread(420, 4), spread(420, 9)];
  const hits = where.flatMap((t, k) => keep[k] < fringe(t) ? [[20 + 360 * t, 98 + 52 * height[k]]] : []).slice(0, 160);
  return <><Mark x={20} y={22} anchor="start">bright light: a smooth pattern of stripes</Mark><Strip x={20} y={32} w={360} h={32} value={fringe} cells={120} />
    <Mark x={20} y={88} anchor="start">faint light: 160 separate clicks</Mark><rect x="20" y="96" width="360" height="58" fill="none" stroke={c.axis} strokeWidth="1.4" /><Dots points={hits} r={1.9} />
    <Note x={200} y={176}>the clicks gather where the stripes are bright</Note></>;
}

function TwoPathInstrument() {
  return <><Unit x={40} y={92} w={60}>source</Unit><Ray points={[[72, 92], [122, 92]]} /><Ray points={[[122, 92], [122, 34], [236, 34], [236, 92]]} color={tone.light} /><Ray points={[[122, 92], [236, 92]]} color={tone.second} dash="7 4" />
    <Line d="M112 102L132 82M226 82L246 102" color={tone.glass} width={5} /><Mirror x={122} y={34} h={34} turn={-135} /><Mirror x={236} y={34} h={34} turn={-45} />
    <Mark x={179} y={24}>path 1</Mark><Mark x={179} y={112} color={tone.second}>path 2, dashed</Mark><Mark x={122} y={128}>split</Mark><Mark x={236} y={128}>join</Mark>
    <Ray points={[[236, 92], [282, 92]]} color={tone.total} /><Detector x={284} y={92} h={36} /><Mark x={288} y={128}>detector</Mark><Line d="M309 92C330 92 326 66 346 66" color={tone.reading} /><Screen x={362} y={90} w={46} /><Mark x={362} y={106}>data</Mark></>;
}

function TwoRipples() {
  const side = (x, name, phase, sum) => <g key={name}><Mark x={x + 85} y={20}>{name}</Mark><Guide d={`M${x} 54H${x + 170}M${x} 100H${x + 170}M${x} 168H${x + 170}`} dash="2 5" width={1.2} />
    <Wave x1={x} x2={x + 170} y={54} a={14} cycles={2} /><Wave x1={x} x2={x + 170} y={100} a={14} cycles={2} phase={phase} color={tone.second} dash="7 4" />
    <Wave x1={x} x2={x + 170} y={168} a={phase ? 0 : 28} cycles={2} color={tone.total} width={3} /><Mark x={x + 85} y={216} color={tone.total}>{sum}</Mark></g>;
  return <>{side(14, 'crest meets crest', 0, 'sum: twice as tall')}{side(216, 'crest meets trough', Math.PI, 'sum: flat')}<Line d="M200 32V200" color={c.grid} width={1.4} /></>;
}

function PhaseAngle() {
  const [cx, cy, r] = [70, 88, 50];
  const angle = 60;
  const height = Math.sin(Math.PI / 3);
  return <><circle cx={cx} cy={cy} r={r} fill="none" stroke={c.axis} strokeWidth="1.4" /><Line d={`M${cx - r - 6} ${cy}h${2 * r + 12}`} width={1.4} /><FieldArrow x={cx} y={cy} length={r} degrees={angle} /><AngleArc cx={cx} cy={cy} r={20} startDeg={-angle} endDeg={0} color={tone.limit} /><Label x={cx + 34} y={cy - 8} size={13} tone={tone.limit}>60°</Label>
    <Guide d={`M${cx + 26} ${cy - r * height}H${160 + 210 / 6}`} /><FigurePlot x={160} y={cy - r} w={210} h={2 * r} xDomain={[0, 360]} yDomain={[-1, 1]} xTicks={[[0, '0°'], [90, '90°'], [180, '180°'], [270, '270°'], [356, '360°']]} xLabel="Phase: how far through the cycle">{(px, py) => <><Line d={`M${px(0)} ${py(0)}H${px(360)}`} width={1.4} /><Curve points={samples(a => Math.sin(a * Math.PI / 180), 0, 360)} px={px} py={py} tone={tone.light} /><Dot x={px(angle)} y={py(height)} color={tone.limit} /></>}</FigurePlot>
    <Mark x={cx} y={164}>arrow</Mark><Mark x={265} y={24}>wave height</Mark></>;
}

function AddThenSquare() {
  const cases = [[70, '0° apart', 0, '2'], [204, '90° apart', 90, '1.41'], [330, '180° apart', 180, '0']];
  return <>{cases.map(([x, name, phase, length]) => {
    const start = phase === 0 ? x - 42 : x - 24;
    const total = Math.sqrt(2 + 2 * Math.cos(phase * Math.PI / 180));
    const back = phase === 180 ? 9 : 0;
    return <g key={name}><Mark x={x} y={20}>{name}</Mark><FieldArrow x={start} y={86} length={42} degrees={0} /><FieldArrow x={start + 42} y={86 + back} length={42} degrees={phase} color={tone.second} dash="6 3" />
      {total > 0.01 && <FieldArrow x={start} y={phase ? 86 : 98} length={42 * total} degrees={phase / 2} color={tone.total} width={3.4} />}
      <Mark x={x} y={122} color={tone.total}>{'length ' + length}</Mark><Line d={`M${x - 40} 220H${x + 40}`} width={1.6} /><Bar x={x} base={220} w={46} h={18 * total * total} color={tone.total} text={String(Math.round(total * total))} /></g>;
  })}<Mark x={200} y={242}>intensity: the length squared</Mark></>;
}

function TwoWavelengths() {
  const x = nm => 20 + nm * 0.2;
  const row = (y, nm, color, dash, text) => <g key={nm}><Mark x={20} y={y - 46} anchor="start" color={color}>{text}</Mark><Guide d={`M20 ${y}H380`} dash="2 5" width={1.2} /><Wave x1={20} x2={380} y={y} a={18} cycles={1800 / nm} color={color} dash={dash} /><Span x1={x(nm / 4)} x2={x(nm * 1.25)} y1={y - 28} y2={y - 28} color={tone.limit} /></g>;
  return <>{row(66, 450, tone.light, undefined, 'violet-blue: 450 nm from crest to crest')}{row(162, 900, tone.second, '8 4', 'near infrared: 900 nm from crest to crest')}<Note x={200} y={204}>both rows show the same 1,800 nm of space</Note></>;
}

function PhotonEnergy() {
  const energy = nm => photonEnergy(nm) * 1e19;
  return <FigurePlot x={48} y={34} w={330} h={136} xDomain={[400, 1000]} yDomain={[0, 6]} xTicks={[400, 600, 800, [990, '1000']]} yTicks={[0, 2, 4, 6]} xLabel="Wavelength in vacuum (nm)" yLabel="Energy of one photon (10⁻¹⁹ J)">{(px, py) => <><Curve points={samples(energy, 400, 1000)} px={px} py={py} tone={tone.light} />{[[450, '450 nm: 4.41'], [632.8, '632.8 nm: 3.14'], [900, '900 nm: 2.21']].map(([nm, text], k) => <g key={nm}><Dot x={px(nm)} y={py(energy(nm))} color={tone.light} /><Mark x={px(nm) + (k === 2 ? 26 : 9)} y={py(energy(nm)) - 10} anchor={k === 2 ? 'end' : 'start'}>{text}</Mark></g>)}</>}</FigurePlot>;
}

function EqualPower() {
  const row = (y, count, color, text) => { const w = 352 / count; return <g><Mark x={24} y={y - 10} anchor="start" color={color}>{text}</Mark>{Array.from({ length: count }, (_, k) => <g key={k}><rect x={24 + k * w + 1.5} y={y} width={w - 3} height="34" rx="4" fill={color} fillOpacity=".2" stroke={color} strokeWidth="1.8" /><Photon x={24 + (k + 0.5) * w - 13} y={y + 17} length={26} color={color} cycles={count === 4 ? 3 : 1.5} a={5} /></g>)}</g>; };
  return <>{row(34, 4, tone.light, '450 nm: 4 larger packets')}{row(106, 8, tone.second, '900 nm: 8 packets of half the energy')}<Span x1={24} x2={376} y1={156} y2={156} /><Note x={200} y={178}>the same energy arrives in the same time</Note></>;
}

function HalfWaveLate() {
  const wave = 52;
  return <><Mark x={14} y={22} anchor="start">reference path: 4 waves long</Mark><Wave x1={90} x2={90 + 4 * wave} y={52} a={15} cycles={4} phase={Math.PI / 2} /><Dot x={90} y={52} color={tone.light} />
    <Mark x={14} y={98} anchor="start" color={tone.second}>longer path: 4½ waves, dashed</Mark><Wave x1={90 - wave / 2} x2={90 + 4 * wave} y={128} a={15} cycles={4.5} phase={Math.PI / 2} color={tone.second} dash="7 4" /><Dot x={90 - wave / 2} y={128} color={tone.second} />
    <Guide d={`M298 26V152`} color={tone.limit} /><Mark x={308} y={36} anchor="start">crest</Mark><Mark x={308} y={150} anchor="start" color={tone.second}>trough</Mark><Line d="M298 52H318L336 84M298 128H318L336 96" color={c.axis} width={1.6} /><Detector x={350} y={90} h={38} /><Line d="M336 90H346" color={tone.total} width={3} /><Mark x={364} y={134} color={tone.total}>dark</Mark>
    <Note x={176} y={174}>both waves leave the left end at a crest</Note></>;
}

function GlassAddsPath() {
  return <><Mark x={20} y={22} anchor="start">2 µm of air: 4 waves</Mark><Wave x1={20} x2={380} y={52} a={14} cycles={4} /><Mark x={20} y={98} anchor="start">2 µm of glass, index 1.5: 6 waves</Mark><Glass x={20} y={106} w={360} h={48} /><Wave x1={20} x2={380} y={130} a={14} cycles={6} /><Span x1={20} x2={380} y1={170} y2={170} /><Note x={200} y={192}>the same length, for light of 500 nm in vacuum</Note></>;
}

function Visibility() {
  const chart = { x: 40, w: 340 };
  return <><FigurePlot x={chart.x} y={30} w={chart.w} h={112} xDomain={[0, 2]} yDomain={[0, 1]} xTicks={[[0, '0'], [0.5, '½'], [1, '1'], [1.5, '1½'], [2, '2']]} yTicks={[0, 0.2, 0.8, 1]} yLabel="Share of the power" xLabel="Extra path (wavelengths)">{(px, py) => <><Curve points={samples(p => fringePower(p, 1), 0, 2)} px={px} py={py} tone={tone.light} /><Curve points={samples(p => fringePower(p, 0.6), 0, 2)} px={px} py={py} tone={tone.second} dash="7 4" /></>}</FigurePlot>
    <Mark x={40} y={204} anchor="start">coherence 1: visibility 1.00, solid</Mark><Strip x={40} y={212} w={340} h={22} value={t => fringePower(2 * t, 1)} cells={100} /><Mark x={40} y={256} anchor="start" color={tone.second}>coherence 0.6: visibility 0.60, dashed</Mark><Strip x={40} y={264} w={340} h={22} value={t => fringePower(2 * t, 0.6)} cells={100} /></>;
}

const loop = (x, y, r, across, upright, delay) => 'M' + samples(t => t, 0, 1, 60).map(([t]) => `${(x + r * across * Math.cos(2 * Math.PI * t)).toFixed(1)} ${(y - r * upright * Math.cos(2 * Math.PI * (t - delay))).toFixed(1)}`).join('L');
function FieldDirections() {
  const shapes = [[70, 'linear', 0.87, 0.5, 0], [200, 'circular', 1, 1, 0.25], [330, 'elliptical', 1, 0.55, 0.25]];
  return <>{shapes.map(([x, name, across, upright, delay]) => { const at = 0.1; const [dx, dy] = [across * Math.cos(2 * Math.PI * at), upright * Math.cos(2 * Math.PI * (at - delay))]; return <g key={name}><Line d={`M${x - 50} 72H${x + 50}M${x} 22V122`} color={c.grid} width={1.4} /><Line d={loop(x, 72, 42, across, upright, delay)} color={tone.light} width={2.2} dash="4 4" /><Arrow x1={x} y1={72} x2={x + 42 * dx} y2={72 - 42 * dy} color={tone.light} width={3} head={9} /><Mark x={x} y={146}>{name}</Mark></g>; })}<Note x={200} y={172}>the tip of the field follows this track in every cycle</Note></>;
}

function Projection() {
  const [x, y] = [40, 150];
  const [tx, ty] = [x + 120 * Math.cos(Math.PI / 3), y - 120 * Math.sin(Math.PI / 3)];
  return <><Line d={`M20 ${y}H200`} color={tone.limit} dash="8 4" /><Mark x={204} y={y + 24} anchor="end" color={tone.limit}>analyser axis</Mark><FieldArrow x={x} y={y} length={120} degrees={60} /><Guide d={`M${tx} ${ty}V${y}`} /><FieldArrow x={x} y={y} length={60} degrees={0} color={tone.total} width={3.6} /><AngleArc cx={x} cy={y} r={26} startDeg={-60} endDeg={0} color={tone.limit} /><Label x={x + 26} y={y - 12} size={13} tone={tone.limit} anchor="start">60°</Label><Mark x={tx + 10} y={ty + 8} anchor="start">field in: 1</Mark><Mark x={x} y={y + 24} color={tone.total} anchor="start">part kept: ½</Mark>
    <Line d={`M236 ${y}H388`} width={1.6} /><Bar x={276} base={y} w={52} h={100} color={tone.light} text="2.0 µW" /><Bar x={348} base={y} w={52} h={100 * polarizedLight(0, 0, 60).passed} color={tone.total} text="0.50 µW" /><Mark x={276} y={y + 24}>in</Mark><Mark x={348} y={y + 24}>out: ¼</Mark></>;
}

function WavePlate() {
  const view = (x, delay, name) => <g><Line d={`M${x - 46} 70H${x + 46}M${x} 24V116`} color={c.grid} width={1.4} /><Line d={loop(x, 70, 36, 1, 1, delay)} color={tone.light} width={2.6} dash={delay ? '4 4' : undefined} />{delay ? <Arrow x1={x} y1={70} x2={x + 36 * Math.cos(0.8)} y2={70 - 36 * Math.sin(0.8)} color={tone.light} width={3} head={9} /> : <FieldArrow x={x} y={70} length={51} degrees={45} both />}<Mark x={x} y={16}>{name}</Mark></g>;
  const parts = (x, lag) => <><Guide d={`M${x} 160H${x + 120}`} dash="2 5" width={1.2} /><Wave x1={x} x2={x + 120} y={160} a={17} cycles={1.5} phase={Math.PI / 2} color={tone.second} /><Wave x1={x} x2={x + 120} y={160} a={17} cycles={1.5} phase={Math.PI / 2 - 2 * Math.PI * lag} color={tone.total} dash="6 4" /></>;
  return <>{view(74, 0, 'linear, at 45°')}<Glass x={186} y={24} w={28} h={92} /><Mark x={200} y={134}>plate</Mark><Arrow x1={134} y1={70} x2={178} y2={70} color={tone.light} /><Arrow x1={222} y1={70} x2={266} y2={70} color={tone.light} />{view(326, 0.25, 'circular')}{parts(14, 0)}{parts(266, 0.25)}<Mark x={74} y={200}>in step</Mark><Mark x={326} y={200}>a quarter cycle apart</Mark><Note x={200} y={224}>solid: the sideways part. dashed: the upright part</Note></>;
}

export default {
  'light-as-evidence': [186, PatternAndClicks],
  'two-path-instrument': [140, TwoPathInstrument],
  'two-ripples': [226, TwoRipples],
  'phase-angle': [186, PhaseAngle],
  'wave-phase-bridge': [252, AddThenSquare],
  'waves-and-photons': [214, TwoWavelengths],
  'photon-energy': [214, PhotonEnergy],
  'equal-power-arrivals': [188, EqualPower],
  'coherence-and-interference': [184, HalfWaveLate],
  'glass-adds-path': [202, GlassAddsPath],
  'fringe-visibility': [294, Visibility],
  'field-directions': [182, FieldDirections],
  'polarization-of-light': [184, Projection],
  'wave-plate': [234, WavePlate],
};
