import React from 'react';
import { Arrow, Block, c, Curve, Dots, FigurePlot, Guide, Line, Mark, samples, show } from '../../../components/lab/ModelParts.jsx';
import { exactTemperature, referenceAlpha, seededUniform, sineMode } from '../labs/heat-model.js';
import { applyOperator, learnedGains, operatorTime } from '../labs/operator-model.js';
import { keepFrequencies, motionRun, signal } from '../labs/study-models.js';
import { dash, Part, path, tone } from './parts.jsx';

const mixed = (amounts, time = 0) => x => exactTemperature(x, time, referenceAlpha, amounts);
const Mini = ({ x, y, w = 90, h = 40, of, color = tone.exact, stroke, width = 2.6 }) => <g><Line d={`M${x} ${y}h${w}`} width={1.2} /><path d={path(samples(of, 0, 1, 50).map(([a, b]) => [x + a * w, y - b * h]))} fill="none" stroke={color} strokeWidth={width} strokeDasharray={stroke} /></g>;

function RateAndStep() {
  const step = 0.25;
  const rows = motionRun(0, step, 'midpoint').slice(0, 7);
  return <FigurePlot x={52} y={34} w={324} h={170} xDomain={[0, 1.6]} yDomain={[-0.65, 0.65]} xTicks={[0, 0.5, 1, 1.5]} yTicks={[[-0.5, '−0.5'], [0, '0'], [0.5, '0.5']]} xLabel="Time (s)" yLabel="Displacement (m)">{(px, py) => <><Curve points={samples(t => 0.5 * Math.cos(2 * t), 0, 1.6)} px={px} py={py} tone={tone.exact} width={2} />{rows.slice(0, -1).map((row, k) => <Arrow key={k} x1={px(row.time)} y1={py(row.q)} x2={px(rows[k + 1].time) - 3} y2={py(rows[k + 1].q)} color={tone.learned} width={2.6} />)}<Dots points={rows.map(({ time, q }) => [px(time), py(q)])} color={tone.learned} r={4.5} /><Mark x={px(0.55)} y={py(0.42)} anchor="start">each arrow: learned rate × 0.25 s</Mark></>}</FigurePlot>;
}

function ShapeToShape() {
  const starts = [[[1, 0], 'centred pulse'], [[0.7, 0.55], 'pulse on the left']];
  return <>{starts.map(([amounts, name], k) => { const y = 92 + k * 108; return <g key={name}><Mark x={14} y={y - 62} anchor="start">{name}</Mark><Mini x={24} y={y} w={130} h={44} of={mixed(amounts)} color={tone.start} stroke={dash.start} /><Arrow x1={168} y1={y - 20} x2={232} y2={y - 20} color={c.axis} width={2.4} /><Mark x={200} y={y - 30}>0.25 s</Mark><Mini x={246} y={y} w={130} h={44} of={mixed(amounts, operatorTime)} /></g>; })}<Mark x={90} y={222} color={tone.start}>start</Mark><Mark x={312} y={222} color={tone.exact}>later</Mark></>;
}

function SwingingMount() {
  const moments = [[0.5, 0, '0 s'], [0, -1, '0.79 s'], [-0.5, 0, '1.57 s']];
  const x = q => 236 + q * 150;
  return <>{moments.map(([q, v, time], k) => { const y = 56 + k * 62; const spring = x(q) - 16; return <g key={time}><rect x="60" y={y - 24} width="10" height="44" fill={c.muted} fillOpacity=".65" /><path d={`M70 ${y}` + Array.from({ length: 12 }, (_, n) => `L${(70 + (spring - 70) * (n + 0.5) / 12).toFixed(1)} ${y + (n % 2 ? 8 : -8)}`).join('') + `L${spring} ${y}`} fill="none" stroke={tone.frame} strokeWidth="1.8" /><Block x={x(q) - 16} y={y - 16} w={32} h={32} color={tone.exact} />{v ? <Arrow x1={x(q) - 20} y1={y + 24} x2={x(q) - 92} y2={y + 24} color={tone.learned} width={3.4} /> : null}<Mark x={50} y={y + 5} anchor="end">{time}</Mark><Mark x={390} y={y + 5} anchor="end">{v ? 'v = −1 m/s' : 'v = 0'}</Mark></g>; })}<Guide d={`M${x(0)} 30V208`} /><Mark x={x(0)} y={226}>rest position</Mark></>;
}

function InsideOrAfter() {
  const loop = (y, title, inside) => <g><Mark x={14} y={y} anchor="start">{title}</Mark><Part x={30} y={y + 22} w={62} color={tone.exact}>state</Part><Part x={150} y={y + 22} w={86} color={inside ? tone.learned : tone.solver}>{inside ? 'rate + fit' : 'rate'}</Part><Arrow x1={94} y1={y + 34} x2={146} y2={y + 34} color={c.axis} /><path d={`M193 ${y + 62}V${y + 84}H61V${y + 68}`} fill="none" stroke={tone.solver} strokeWidth="2.2" /><Arrow x1={61} y1={y + 74} x2={61} y2={y + 63} color={tone.solver} /><Mark x={127} y={y + 79}>one step</Mark></g>;
  return <>{loop(20, 'Fit inside the loop: it acts at every step', true)}<Mark x={260} y={60} anchor="start">Its effect goes</Mark><Mark x={260} y={78} anchor="start">back into the state</Mark>{loop(140, 'Fit after the loop: it only touches the answer', false)}<path d="M61 160V152H300V160" fill="none" stroke={c.axis} strokeWidth="2" /><Arrow x1={300} y1={152} x2={300} y2={164} color={c.axis} /><Part x={262} y={166} w={106} color={tone.learned}>+ correction</Part><Arrow x1={315} y1={206} x2={315} y2={226} color={tone.learned} /><Mark x={315} y={242}>output</Mark></>;
}

function LatePeaks() {
  const slow = motionRun(-0.1, 0.01, 'midpoint');
  return <FigurePlot x={52} y={34} w={324} h={160} xDomain={[0, 6]} yDomain={[-0.68, 0.68]} xTicks={[0, 1, 2, 3, 4, 5, 6]} yTicks={[[-0.5, '−0.5'], [0, '0'], [0.5, '0.5']]} xLabel="Time (s)" yLabel="Displacement (m)">{(px, py) => <><Curve points={samples(t => 0.5 * Math.cos(2 * t), 0, 6, 120)} px={px} py={py} tone={tone.exact} width={3} /><Curve points={slow.filter((_, k) => k % 5 === 0).map(({ time, q }) => [time, q])} px={px} py={py} tone={tone.learned} dash={dash.learned} width={2.8} />{[[Math.PI, Math.PI / Math.sqrt(0.9)]].map(([a, b]) => <Line key={a} d={`M${px(a)} ${py(0.5)}V${py(0.6)}H${px(b)}V${py(0.5)}`} color={tone.fault} width={2.2} />)}<Mark x={px(3.5)} y={py(0.58)} anchor="start" color={tone.fault}>0.17 s late</Mark></>}</FigurePlot>;
}

const random = seededUniform(42);
const training = Array.from({ length: 8 }, () => [2 * random() - 1, 2 * random() - 1]);
function TrainingPairs() {
  return <>{training.map((amounts, k) => { const [x, y] = [18 + (k % 4) * 94, 62 + Math.floor(k / 4) * 104]; return <g key={k}><rect x={x - 6} y={y - 36} width="86" height="74" rx="6" fill="none" stroke={c.grid} strokeWidth="1.4" /><Mini x={x} y={y} w={74} h={19} of={mixed(amounts)} color={tone.start} stroke={dash.start} width={2} /><Mini x={x} y={y} w={74} h={19} of={mixed(amounts, operatorTime)} width={2.8} /><Mark x={x + 37} y={y + 54}>{`pair ${k + 1}`}</Mark></g>; })}<Line d="M96 246h34" color={tone.start} dash={dash.start} /><Mark x={138} y={251} anchor="start">start</Mark><Line d="M206 246h34" color={tone.exact} width={3} /><Mark x={248} y={251} anchor="start">0.25 s later</Mark></>;
}

function GainPerShape() {
  const gains = [1, 2, 3].map(k => Math.exp(-0.025 * (k * Math.PI) ** 2));
  return <>{gains.map((gain, k) => { const x = 16 + k * 128; return <g key={k}><Mark x={x + 55} y={20}>{`shape ${k + 1}`}</Mark><Mini x={x} y={82} w={110} h={42} of={at => sineMode(at, k + 1)} color={tone.start} stroke={dash.start} width={2.2} /><Mini x={x} y={82} w={110} h={42} of={at => gain * sineMode(at, k + 1)} width={3} /><Mark x={x + 55} y={148} mono>{`× ${show(gain, 2)}`}</Mark></g>; })}<Mark x={200} y={176}>More wiggles, faster loss in the same 0.25 s</Mark></>;
}

function LostShape() {
  const amounts = [0.7, 0.1, 0.8];
  const { x, reference, fitted } = applyOperator(...amounts);
  return <>{amounts.map((amount, k) => { const top = 24 + k * 54; const kept = k < 2; return <g key={k}><Mini x={14} y={top + 28} w={84} h={24} of={at => amount * sineMode(at, k + 1)} color={tone.start} stroke={dash.start} width={2.2} />{kept ? <><Arrow x1={104} y1={top + 24} x2={136} y2={top + 24} color={tone.learned} /><Mark x={142} y={top + 29} anchor="start" mono>{`× ${show(learnedGains[k], 2)}`}</Mark></> : <><Line d={`M104 ${top + 24}h20M124 ${top + 15}l14 18M138 ${top + 15}l-14 18`} color={tone.fault} width={2.6} /><Mark x={146} y={top + 29} anchor="start" color={tone.fault}>dropped</Mark></>}</g>; })}<FigurePlot x={234} y={34} w={146} h={138} xDomain={[0, 1]} yDomain={[0, 0.72]} xTicks={[[0, '0'], [1, '1 m']]} yTicks={[[0, '0'], [0.5, '0.5']]} yLabel="Later (K)">{(px, py) => <><Curve points={x.map((at, k) => [at, reference[k]])} px={px} py={py} tone={tone.exact} width={3} /><Curve points={x.map((at, k) => [at, fitted[k]])} px={px} py={py} tone={tone.learned} dash={dash.learned} width={2.8} /></>}</FigurePlot><Mark x={284} y={216} color={tone.exact}>exact</Mark><Mark x={344} y={216} color={tone.learned}>fitted</Mark></>;
}

function BranchAndTrunk() {
  const of = mixed([0.7, 0.4]);
  const sensors = [0.1, 0.3, 0.5, 0.7, 0.9];
  return <><Mark x={14} y={20} anchor="start">Start, read at five fixed places</Mark><Mini x={14} y={92} w={116} h={56} of={of} color={tone.start} stroke={dash.start} width={2} /><Dots points={sensors.map(at => [14 + at * 116, 92 - 56 * of(at)])} color={tone.reading} r={5} /><Arrow x1={136} y1={70} x2={166} y2={70} color={c.axis} /><Part x={170} y={51} w={74}>branch</Part><Arrow x1={246} y1={70} x2={274} y2={70} color={tone.learned} /><Mark x={300} y={75} mono>2, 1 K</Mark>
    <Mark x={14} y={130} anchor="start">Place and time you ask about</Mark><Line d="M14 166H130" color={tone.frame} width={6} /><path d="M96 160l-7-14h14z" fill={tone.exact} /><Mark x={72} y={192}>0.7 m, 0.25 s</Mark><Arrow x1={136} y1={166} x2={166} y2={166} color={c.axis} /><Part x={170} y={147} w={74}>trunk</Part><Arrow x1={246} y1={166} x2={274} y2={166} color={tone.learned} /><Mark x={310} y={171} mono>0.4, 0.1</Mark>
    <Line d="M300 84V152" color={tone.learned} width={2} /><Mark x={312} y={112} anchor="start" mono>2×0.4</Mark><Mark x={312} y={130} anchor="start" mono>+1×0.1</Mark><Mark x={200} y={222} color={tone.learned}>temperature there: 0.9 K</Mark></>;
}

function FourierLayer() {
  const { parts } = keepFrequencies(32, 3);
  const factor = [1, 0.4, 1, 1.6];
  const mixedSignal = x => parts.reduce((sum, { cosine, sine }, k) => k > 3 ? sum : sum + factor[k] * (cosine * Math.cos(2 * Math.PI * k * x) + sine * Math.sin(2 * Math.PI * k * x)), 0);
  const bars = (x, sizes, color) => <g><Line d={`M${x} 92h96`} width={1.4} />{sizes.map((size, k) => size > 0.01 && <Block key={k} x={x + 3 + k * 9} y={92 - size * 58} w={8} h={size * 58} color={k > 3 ? c.muted : color} open={k > 3} dash={k > 3 ? '3 2' : undefined} rx={0} />)}</g>;
  const wave = (x, y, of, color, stroke) => <g><path d={path(samples(of, 0, 1, 90).map(([a, b]) => [x + a * 110, y - b * 26]))} fill="none" stroke={color} strokeWidth="2.4" strokeDasharray={stroke} /></g>;
  return <><Mark x={14} y={20} anchor="start">1 Input on the grid</Mark>{wave(24, 66, signal, tone.exact)}<Arrow x1={150} y1={66} x2={196} y2={66} color={c.axis} width={2.4} /><Mark x={214} y={20} anchor="start">2 Its frequencies</Mark>{bars(230, parts.map(({ size }) => size), tone.exact)}<Mark x={236} y={112}>0</Mark><Mark x={264} y={112}>3</Mark><Mark x={316} y={112}>9</Mark>
    <Arrow x1={278} y1={122} x2={278} y2={150} color={tone.learned} width={2.4} /><Mark x={290} y={142} anchor="start" color={tone.learned}>× weights</Mark><g transform="translate(0 112)">{bars(230, parts.map(({ size }, k) => k > 3 ? 0 : size * factor[k]), tone.learned)}</g><Mark x={214} y={228} anchor="start">3 Mixed, 0 to 3 kept</Mark><Arrow x1={196} y1={180} x2={150} y2={180} color={c.axis} width={2.4} />{wave(24, 180, mixedSignal, tone.learned, dash.learned)}<Mark x={14} y={228} anchor="start">4 Back on the grid</Mark></>;
}

function FalseSlowWave() {
  const fast = x => Math.sin(18 * Math.PI * x);
  const slow = x => -Math.sin(14 * Math.PI * x);
  return <FigurePlot x={36} y={34} w={340} h={130} xDomain={[0, 1]} yDomain={[-1.25, 1.25]} xTicks={[0, 0.5, 1]} yTicks={[-1, 0, 1]} xLabel="Position along the loop">{(px, py) => <><Curve points={samples(fast, 0, 1, 240)} px={px} py={py} tone={tone.exact} width={2} /><Curve points={samples(slow, 0, 1, 240)} px={px} py={py} tone={tone.fault} dash="6 4" width={2.6} /><Dots points={Array.from({ length: 16 }, (_, k) => [px(k / 16), py(fast(k / 16))])} color={tone.reading} r={5} /></>}</FigurePlot>;
}
function FalseSlowWaveKey() {
  return <><FalseSlowWave /><Line d="M36 226h30" color={tone.exact} /><Mark x={74} y={231} anchor="start">9 cycles</Mark><Line d="M150 226h30" color={tone.fault} dash="6 4" width={2.6} /><Mark x={188} y={231} anchor="start">7 cycles</Mark><Dots points={[[272, 226]]} color={tone.reading} r={5} /><Mark x={284} y={231} anchor="start">16 samples</Mark></>;
}

const Cell = ({ x, y, mass, text = `${show(mass, 1)} g`, color = tone.learned }) => <g><rect x={x} y={y} width="104" height="72" fill={c.plot} stroke={tone.frame} strokeWidth="1.8" /><rect x={x} y={y + 72 - Math.max(0, mass) * 7.5} width="104" height={Math.max(0, mass) * 7.5} fill={color} fillOpacity=".34" /><Mark x={x + 52} y={y + 42} mono>{text}</Mark></g>;
function LostDye() {
  return <><Mark x={14} y={42} anchor="start">Before</Mark><Cell x={78} y={12} mass={6} /><Cell x={182} y={12} mass={2} /><Mark x={302} y={53} anchor="start">total 8.0 g</Mark><Arrow x1={150} y1={96} x2={218} y2={96} color={tone.learned} width={3} /><Mark x={138} y={101} anchor="end">−1.0 g</Mark><Mark x={230} y={101} anchor="start">+0.8 g</Mark><Mark x={14} y={146} anchor="start">After</Mark><Cell x={78} y={116} mass={5} /><Cell x={182} y={116} mass={2.8} /><Mark x={302} y={148} anchor="start" color={tone.fault}>total 7.8 g</Mark><Mark x={302} y={168} anchor="start" color={tone.fault}>0.2 g lost</Mark></>;
}

function OneNumberTwice() {
  return <><Cell x={40} y={30} mass={6} text="6 − 1 = 5 g" /><Cell x={256} y={30} mass={2} text="2 + 1 = 3 g" /><Line d="M200 22V110" color={tone.start} width={4} /><Mark x={200} y={16} color={tone.start}>one face</Mark><Arrow x1={150} y1={66} x2={250} y2={66} color={tone.learned} width={4} /><Mark x={176} y={56} color={tone.learned}>1 g</Mark><Mark x={92} y={126}>taken from here</Mark><Mark x={308} y={126}>given to here</Mark><Mark x={200} y={156}>The model predicts one number: 2 g/s × 0.5 s = 1 g</Mark></>;
}

function TotalIsNotEnough() {
  const cases = [['right', [5, 3], tone.learned], ['wrong rate', [2, 6], tone.fault], ['impossible', [-1, 9], tone.fault]];
  const base = 134;
  return <>{cases.map(([name, masses, color], k) => { const x = 24 + k * 128; return <g key={name}><Mark x={x + 52} y={20} color={color === tone.fault ? tone.fault : c.ink}>{name}</Mark>{masses.map((mass, cell) => <g key={cell}><Block x={x + 8 + cell * 50} y={mass < 0 ? base : base - mass * 9.5} w={38} h={Math.abs(mass) * 9.5} color={color} rx={0} /><Mark x={x + 27 + cell * 50} y={mass < 0 ? base + 26 : base - mass * 9.5 - 7} mono>{show(mass, 0)}</Mark></g>)}<Line d={`M${x} ${base}h104`} width={1.5} /><Mark x={x + 52} y={184}>total 8 g</Mark></g>; })}</>;
}

export default {
  'rate-and-step': [252, RateAndStep],
  'operator-brief': [234, ShapeToShape],
  'neural-dynamics': [238, SwingingMount],
  'inside-or-after': [252, InsideOrAfter],
  'late-peaks': [242, LatePeaks],
  'heat-operator': [262, TrainingPairs],
  'gain-per-shape': [188, GainPerShape],
  'lost-shape': [226, LostShape],
  'branch-and-trunk': [234, BranchAndTrunk],
  'operator-architectures': [240, FourierLayer],
  'false-slow-wave': [242, FalseSlowWaveKey],
  'conserve-transport': [200, LostDye],
  'one-number-twice': [168, OneNumberTwice],
  'total-is-not-enough': [196, TotalIsNotEnough],
};
