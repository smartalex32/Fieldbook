import React from 'react';
import { Arrow, Block, c, Cross, Curve, Dots, FigurePlot, Guide, Line, Mark, Note, samples, Span, Tick } from '../../../components/lab/ModelParts.jsx';
import { calibrationRun, convergenceStudy, cooling, fittedRate, generator, holdoutRun, numericalBudget, pairedComparison, screenWeek, weeklyChecks } from '../labs/models.js';
import { Interval, Person, Rig, Sheet, tone } from './parts.jsx';

function SameTotal() {
  const bar = (y, walls) => { const total = 1.53; const x = 90; return <g><Block x={x} y={y} w={walls * 180} h={30} color={c.muted} /><Block x={x + walls * 180} y={y} w={(total - walls) * 180} h={30} color={tone.low} dash="5 3" /><Mark x={x + walls * 90} y={y + 20}>{`walls ${walls.toFixed(2)}`}</Mark><Mark x={x + (walls + total) * 90} y={y + 20}>{`vent ${(total - walls).toFixed(2)}`}</Mark></g>; };
  return <><Mark x={82} y={56} anchor="end">split 1</Mark>{bar(36, 0.45)}<Mark x={82} y={106} anchor="end">split 2</Mark>{bar(86, 1.03)}<Guide d={`M${90 + 1.53 * 180} 26V126`} color={tone.bench} width={2} /><Mark x={90 + 1.53 * 180} y={20} anchor="end" color={tone.bench}>both cool 10 K to 4 K</Mark><Note x={226} y={146}>Cooling rate, thousandths per second (total 1.53)</Note></>;
}

const ends = [3.4, 4, 3.7, 4.3, 3.6, 3.9, 3.5, 4.1];
function SplitWholeRuns() {
  const run = (x, y, end, held) => <g key={x + '-' + y}><Curve points={samples(time => cooling(time, { rate: -Math.log(end / 10) / 600 }), 0, 600, 14)} px={time => x + time * 0.07} py={value => y - value * 4.6} tone={held ? tone.bench : tone.model} dash={held ? '5 3' : undefined} /><Line d={`M${x} ${y + 2}h44`} width={1.4} /></g>;
  return <><rect x="12" y="30" width="224" height="140" rx="8" fill={tone.model} fillOpacity=".06" stroke={tone.model} strokeWidth="1.6" /><rect x="252" y="30" width="136" height="140" rx="8" fill={tone.bench} fillOpacity=".06" stroke={tone.bench} strokeWidth="1.6" strokeDasharray="6 4" /><Mark x={124} y={22} color={tone.model}>fit the cooling rate</Mark><Mark x={320} y={22} color={tone.bench}>kept closed</Mark>
    {ends.slice(0, 5).map((end, k) => run(28 + 70 * (k % 3), 92 + 64 * Math.floor(k / 3), end, false))}{ends.slice(5).map((end, k) => run(266 + 62 * (k % 2), 92 + 64 * Math.floor(k / 2), end, true))}
    <Arrow x1={124} y1={174} x2={180} y2={196} color={tone.model} /><Arrow x1={320} y1={174} x2={250} y2={196} color={tone.bench} /><Mark x={214} y={214}>compare once, with the rate frozen</Mark></>;
}

function FitThenForecast() {
  const curve = (run, rate) => samples(time => cooling(time, { start: run.start, rate }), 0, 600);
  return <FigurePlot x={44} y={34} w={300} h={170} xDomain={[0, 600]} yDomain={[0, 12.6]} xTicks={[0, 300, 600]} yTicks={[0, 4, 8, 12]} xLabel="Time since heater shutoff (s)" yLabel="Excess (K)">{(px, py) => <>
    <Curve points={curve(calibrationRun, fittedRate)} px={px} py={py} tone={tone.model} /><Curve points={curve(holdoutRun, fittedRate)} px={px} py={py} tone={tone.model} dash="7 4" /><Dots points={[[px(600), py(4)]]} color={tone.bench} r={5} /><Dots points={[[px(600), py(5.3)]]} open color={tone.bench} r={5} />
    <Mark x={px(600) + 12} y={py(4) + 14} anchor="start">4.0</Mark><Mark x={px(600) + 12} y={py(5.3)} anchor="start">5.3</Mark><Mark x={px(250)} y={py(9.6)} anchor="start" color={tone.model}>dashed: forecast</Mark><Mark x={px(250)} y={py(8.3)} anchor="start" color={tone.model}>ends at 4.8</Mark><Mark x={px(70)} y={py(2.6)} anchor="start" color={tone.model}>solid: fitted run</Mark></>}</FigurePlot>;
}

function SpentHoldout() {
  const stack = (x, name, color, dash, lines) => <g>{[2, 1, 0].map(k => <Sheet key={k} x={x + 5 * k} y={40 - 5 * k + 10} w={62} h={66} color={color} dash={dash} />)}<Mark x={x + 34} y={24} color={color}>{name}</Mark>{lines.map((line, k) => <Mark key={line} x={x + 34} y={138 + 17 * k}>{line}</Mark>)}</g>;
  return <>{stack(30, 'opened runs', tone.model, undefined, ['showed a miss,', 'now help the fix'])}{stack(166, 'changed model', tone.exact, undefined, ['new rate or', 'new mechanism'])}{stack(302, 'fresh runs', tone.bench, '5 3', ['still closed,', 'test the fix'])}<Arrow x1={110} y1={82} x2={156} y2={82} color={c.ink} /><Arrow x1={294} y1={82} x2={246} y2={82} color={c.ink} /></>;
}

const next = generator(5);
const noise = Array.from({ length: 12 }, () => 0.36 * next() - 0.18);
function PooledBias() {
  const y = value => 92 - value * 90;
  const dots = (x, shift, from) => noise.slice(from, from + 6).map((value, k) => [x + 15 * k, y(shift + value)]);
  return <><Line d={`M52 ${y(0)}H388`} width={1.5} />{[0.5, 0, -0.5].map(value => <Mark key={value} x={44} y={y(value) + 5} anchor="end" mono>{value.toFixed(1).replace('-', '−')}</Mark>)}
    <Dots points={dots(68, 0.4, 0)} color={tone.bench} /><Dots points={dots(180, -0.4, 6)} color={tone.bench} /><Dots points={[...dots(292, 0.4, 0), ...dots(292, -0.4, 6)].map(([x, at], k) => [x + (k > 5 ? 7 : 0), at])} color={tone.bench} r={3.4} /><Guide d={`M160 24V160M272 24V160`} />
    <Mark x={106} y={22}>vent 0.2</Mark><Mark x={218} y={22}>vent 0.8</Mark><Mark x={332} y={22}>pooled</Mark><Mark x={106} y={166}>too warm</Mark><Mark x={218} y={166}>too cool</Mark><Mark x={332} y={166}>mean near 0</Mark><Note x={214} y={188}>Residual: prediction minus observation (K)</Note></>;
}

const paired = pairedComparison(0.2, 1);
function TenResiduals() {
  const x = value => 200 + (value - 0.2) * 330;
  const seen = {};
  return <><Line d={`M30 118H384`} width={1.6} />{paired.differences.map((value, k) => { const key = value.toFixed(2); const level = seen[key] = (seen[key] ?? 0) + 1; return <g key={k}><circle cx={x(value)} cy={128 - 22 * level} r="9.5" fill={c.plot} stroke={tone.bench} strokeWidth="2" /><Mark x={x(value)} y={132.5 - 22 * level}>{k + 1}</Mark></g>; })}
    {[-0.2, 0, 0.2, 0.4, 0.6].map(value => <Mark key={value} x={x(value)} y={138} color={c.muted} mono>{value.toFixed(1).replace('-', '−')}</Mark>)}<Guide d={`M${x(0.2)} 40V74M${x(0.2)} 144V156`} color={tone.exact} width={2.2} /><Mark x={x(0.2)} y={34} color={tone.exact}>mean +0.20 K</Mark><Span x1={x(0.2) + 2} y1={62} x2={x(0.6)} y2={62} /><Mark x={x(0.4) + 8} y={54}>+0.40</Mark><Span x1={x(0.2) - 2} y1={62} x2={x(-0.2)} y2={62} /><Mark x={x(0) - 8} y={54}>−0.40</Mark><Note x={200} y={172}>Residual (K), one circle per run</Note></>;
}

function MeanInterval() {
  const x = value => 66 + value * 480;
  return <><Line d={`M20 130H388`} width={1.6} />{[0, 0.2, 0.4, 0.6].map(value => <Mark key={value} x={x(value)} y={150} color={c.muted} mono>{value.toFixed(1)}</Mark>)}<Interval x1={x(0.2 - 0.0816)} x2={x(0.2 + 0.0816)} y={54} mid={x(0.2)} color={c.muted} /><Interval x1={x(paired.lower)} x2={x(paired.upper)} y={100} mid={x(0.2)} />
    <Mark x={x(0.3) + 6} y={59} anchor="start">one standard error: 0.082 K</Mark><Mark x={x(paired.upper) + 30} y={96} anchor="start" color={tone.bench}>× 2.262</Mark><Mark x={x(paired.upper) + 30} y={113} anchor="start" color={tone.bench}>= 0.185 K</Mark><Mark x={x(0.2)} y={30}>mean 0.20 K</Mark><Mark x={x(paired.lower)} y={86} mono>0.015</Mark><Mark x={x(paired.upper)} y={86} mono>0.385</Mark><Note x={200} y={172}>Mean residual (K)</Note></>;
}

function FourVerdicts() {
  const x = value => 170 + value * 130;
  const rows = [[0.1, 0.3, 'within'], [-0.169, 0.569, 'inconclusive'], [-0.62, 0.62, 'inconclusive'], [0.56, 0.9, 'outside']];
  const color = { within: tone.bench, inconclusive: tone.gap, outside: tone.limit };
  return <><rect x={x(-0.5)} y="30" width={130} height="138" fill={tone.bench} fillOpacity=".1" /><Guide d={`M${x(-0.5)} 30V168M${x(0.5)} 30V168`} color={tone.limit} width={2} dash="6 4" /><Mark x={x(0)} y={22}>allowed</Mark>{rows.map(([low, high, verdict], k) => <g key={k}><Interval x1={x(low)} x2={x(high)} y={50 + 32 * k} mid={x((low + high) / 2)} color={color[verdict]} /><Mark x={300} y={55 + 32 * k} anchor="start" color={color[verdict]}>{verdict}</Mark></g>)}
    {[-0.5, 0, 0.5].map(value => <Mark key={value} x={x(value)} y={186} color={c.muted} mono>{value.toFixed(1).replace('-', '−')}</Mark>)}<Note x={170} y={206}>95% interval for the mean residual (K)</Note></>;
}

function AnatomyOfARule() {
  return <FigurePlot x={44} y={34} w={250} h={160} xDomain={[0, 660]} yDomain={[0, 10.4]} xTicks={[0, 300, 600]} yTicks={[0, 5, 10]} xLabel="Time since heater shutoff (s)" yLabel="Excess, centre probe (K)">{(px, py) => <>
    <Curve points={samples(time => cooling(time), 0, 660)} px={px} py={py} tone={tone.model} /><rect x={px(600) - 6} y={py(4.18)} width="12" height={py(3.18) - py(4.18)} fill={tone.limit} fillOpacity=".25" stroke={tone.limit} strokeWidth="1.8" /><Guide d={`M${px(600) + 8} ${py(3.68)}H304`} color={tone.limit} />
    <Mark x={308} y={py(5.9)} anchor="start" color={tone.limit}>at 600 s,</Mark><Mark x={308} y={py(4.7)} anchor="start" color={tone.limit}>mean within</Mark><Mark x={308} y={py(3.5)} anchor="start" color={tone.limit}>±0.50 K</Mark><Mark x={px(200)} y={py(8.6)} anchor="start">starts of 8–12 K,</Mark><Mark x={px(200)} y={py(7.4)} anchor="start">heater off, rig G1</Mark></>}</FigurePlot>;
}

const fine = convergenceStudy(8).runs[2].error;
function ThreeFindings() {
  const row = (y, id, verdict, color, children) => <g><Mark x={12} y={y} anchor="start" mono>{id}</Mark><Mark x={388} y={y} anchor="end" color={color}>{verdict}</Mark>{children}</g>;
  const x = value => 40 + (value + 0.5) * 300;
  return <>{row(20, 'C-NUM-01', 'met', tone.bench, <><Block x={40} y={32} w={fine * 3000} h={20} color={tone.model} /><Guide d={`M${40 + numericalBudget * 3000} 26V58`} color={tone.limit} width={2.2} dash="6 4" /><Line d="M40 26V58" width={1.6} /><Mark x={48} y={47} anchor="start">error 0.058 K</Mark><Mark x={40 + numericalBudget * 3000 - 6} y={47} anchor="end" color={tone.limit}>limit 0.10 K</Mark></>)}
    {row(88, 'C-AGR-02', 'inconclusive', tone.gap, <><rect x={x(-0.5)} y="98" width="300" height="34" fill={tone.bench} fillOpacity=".1" /><Guide d={`M${x(-0.5)} 98v34M${x(0.5)} 98v34`} color={tone.limit} width={2.2} dash="6 4" /><Interval x1={x(-0.169)} x2={x(0.569)} y={115} mid={x(0.2)} color={tone.gap} /><Mark x={x(-0.48)} y={120} anchor="start">±0.50 K</Mark></>)}
    {row(162, 'C-COV-03', 'gap', tone.gap, <>{[0, 1, 2].map(k => <rect key={k} x={40 + 48 * k} y="174" width="38" height="26" rx="4" fill="none" stroke={tone.gap} strokeWidth="1.8" strokeDasharray="5 4" />)}<Mark x={186} y={192} anchor="start">no runs at the new condition</Mark></>)}</>;
}

function CoveredPart() {
  const x = value => 40 + (value - 7) * 54;
  const covered = [8, 8.3, 8.7, 9, 9.2, 9.6, 9.9, 10.1, 10.4];
  return <><Line d={`M${x(7)} 112H${x(13)}`} width={1.6} /><Block x={x(8)} y={62} w={x(10.5) - x(8)} h={50} color={tone.bench} rx={0} open /><Block x={x(10.5)} y={62} w={x(12) - x(10.5)} h={50} color={tone.gap} dash="6 4" rx={0} open /><Dots points={covered.map((value, k) => [x(value), 98 - 12 * (k % 3)])} color={tone.bench} />
    <Mark x={x(9.25)} y={50} color={tone.bench}>use it here</Mark><Mark x={x(11.25)} y={50} color={tone.gap}>more trials</Mark><Mark x={x(11.25)} y={92}>no runs</Mark><Guide d={`M${x(8)} 26V60M${x(12)} 26V60`} /><Mark x={x(10)} y={22}>requested range</Mark>{[8, 9, 10, 11, 12].map(value => <Mark key={value} x={x(value)} y={132} color={c.muted} mono>{value}</Mark>)}<Note x={200} y={152}>Starting excess (K). Each dot is a held-out bench run.</Note></>;
}

const [sixteen, thirtyTwo] = [convergenceStudy(4).runs[2].excess, convergenceStudy(8).runs[2].excess];
function SameName() {
  const x = value => 60 + (value - 3.54) * 2800;
  return <><Mark x={200} y={20}>Both reports say “the current model”</Mark><Line d="M20 92H384" width={1.6} /><Dots points={[[x(sixteen), 92]]} open color={tone.model} r={6} /><Dots points={[[x(thirtyTwo), 92]]} color={tone.model} r={6} /><Span x1={x(sixteen) + 4} y1={62} x2={x(thirtyTwo) - 4} y2={62} color={tone.limit} /><Mark x={(x(sixteen) + x(thirtyTwo)) / 2} y={52} color={tone.limit}>0.06 K apart</Mark>
    {[[sixteen, 'March', 16], [thirtyTwo, 'June', 32]].map(([value, month, steps]) => <g key={month}><Mark x={x(value)} y={120} mono>{value.toFixed(4)}</Mark><Mark x={x(value)} y={138}>{`${steps} steps,`}</Mark><Mark x={x(value)} y={155}>{month}</Mark></g>)}<Note x={200} y={180}>Excess at 600 s (K)</Note></>;
}

function ReplayTolerance() {
  const x = value => 200 + value * 700000;
  return <><Mark x={200} y={20}>Stored result, 32 steps: 3.6206 K</Mark><rect x={130} y="34" width="140" height="50" fill={tone.bench} fillOpacity=".14" /><Guide d="M130 34V84M270 34V84" color={tone.limit} width={2} dash="6 4" /><Line d="M20 84H384" width={1.6} /><Guide d="M200 34V84" color={tone.model} width={2} /><Dots points={[[x(0.00004), 60]]} color={tone.model} r={5} /><Tick x={x(0.00004) + 20} y={60} />
    <Mark x={130} y={102} mono>−0.0001</Mark><Mark x={270} y={102} mono>+0.0001</Mark><Mark x={300} y={62} anchor="start">replay passes</Mark><Arrow x1={98} y1={60} x2={30} y2={60} color={tone.limit} /><Mark x={20} y={48} anchor="start" color={tone.limit}>16 steps:</Mark><Mark x={20} y={126} anchor="start" color={tone.limit}>−0.0598 K, far off this scale</Mark></>;
}

function WhoDecides() {
  return <><Line d="M12 122H388" /><Person x={62} y={121} name="analyst" color={tone.model} /><Person x={196} y={121} name="reviewer" color={tone.exact} /><Person x={330} y={121} name="bench supervisor" color={tone.bench} /><Sheet x={100} y={62} w={34} h={42} color={tone.model} /><Arrow x1={138} y1={84} x2={174} y2={84} color={c.muted} /><Sheet x={234} y={62} w={34} h={42} color={tone.exact} /><Arrow x1={272} y1={84} x2={308} y2={84} color={c.muted} /><Mark x={62} y={62}>tests</Mark><Mark x={196} y={62}>judges</Mark><Mark x={330} y={62}>decides</Mark><Mark x={118} y={48}>results</Mark><Mark x={256} y={48}>advice</Mark><Mark x={62} y={164}>what was</Mark><Mark x={62} y={181}>measured</Mark><Mark x={196} y={164}>is it enough</Mark><Mark x={196} y={181}>for this use?</Mark><Mark x={330} y={164}>may we use it,</Mark><Mark x={330} y={181}>and how?</Mark></>;
}

function ScopedApproval() {
  return <><Sheet x={14} y={16} w={186} h={176}><Mark x={28} y={42} anchor="start">Approved</Mark><Mark x={28} y={66} anchor="start">release G1.4, rig G1</Mark><Mark x={28} y={88} anchor="start">starts of 8–12 K</Mark><Mark x={28} y={110} anchor="start">rank two fan settings</Mark><Mark x={28} y={132} anchor="start">confirm on the rig</Mark><path d="M30 172q10 -24 18 0t16 -4 18 0 14 -7" fill="none" stroke={c.ink} strokeWidth="2" /><Mark x={106} y={174} anchor="start">supervisor</Mark></Sheet>
    <Rig x={256} y={92} w={82} h={54} high opening={0.5} heater={false} /><Tick x={374} y={64} /><Mark x={300} y={26}>bench trial</Mark><path d="M250 190V148L298 128L346 148V190Z" fill={c.plot} stroke={tone.frame} strokeWidth="2.6" strokeLinejoin="round" /><Cross x={374} y={166} /><Mark x={298} y={120} color={tone.limit}>automatic control</Mark><Line d="M236 191H388" /></>;
}

const calm = weeklyChecks(0, 2, 14).weeks.slice(0, 10).map(({ residual }) => residual);
function SpikeOrShift() {
  const plot = (x, values, title, verdict) => { const y = value => 96 - value * 46; return <g><Mark x={x + 80} y={20}>{title}</Mark><rect x={x} y={y(0.5)} width="160" height="46" fill={tone.bench} fillOpacity=".1" /><Guide d={`M${x} ${y(0.5)}h160M${x} ${y(-0.5)}h160`} color={tone.limit} width={1.8} dash="6 4" /><Dots points={values.map((value, k) => [x + 10 + 15.5 * k, y(value)])} color={tone.bench} /><Mark x={x + 80} y={148}>{verdict}</Mark></g>; };
  return <>{plot(28, calm.map((value, k) => k === 6 ? 1.3 : value), 'one odd week', 'check the logger')}{plot(222, calm.map((value, k) => k > 4 ? value * 0.6 + 0.9 : value), 'every week since', 'the rig has changed')}<Note x={200} y={172}>Weekly residuals. Dashed lines: ±0.50 K.</Note></>;
}

const trialStarts = [9, 10.5, 11, 9.5, 14, 10, 8.5, 14, 11.5];
function OutOfRangeStarts() {
  const y = value => 164 - (value - 6) * 13.5;
  return <><rect x="60" y={y(12)} width="320" height={y(8) - y(12)} fill={tone.bench} fillOpacity=".1" /><Guide d={`M60 ${y(12)}H380M60 ${y(8)}H380`} color={tone.limit} width={2} dash="6 4" /><Line d="M60 30V168H380" width={1.6} />{[8, 10, 12, 14].map(value => <Mark key={value} x={52} y={y(value) + 5} anchor="end" color={c.muted} mono>{value}</Mark>)}
    {trialStarts.map((value, k) => value > 12 ? <Cross key={k} x={82 + 34 * k} y={y(value)} /> : <Dots key={k} points={[[82 + 34 * k, y(value)]]} color={tone.bench} />)}<Mark x={64} y={18} anchor="start">Starting excess (K)</Mark><Mark x={269} y={y(14) - 14} color={tone.limit}>use a rig trial</Mark><Note x={220} y={188}>Trials in order</Note></>;
}

function EvidenceLoop() {
  const x = week => 26 + week * 13.4;
  const y = value => 74 - value * 40;
  const { weeks } = weeklyChecks(0.8, 2);
  return <>{weeks.slice(0, 16).map(({ week, residual, miss }) => miss ? <Cross key={week} x={x(week)} y={y(residual)} size={4.5} /> : <Dots key={week} points={[[x(week), y(residual)]]} color={tone.bench} r={3.6} />)}<Guide d={`M20 ${y(0.5)}H384M20 ${y(-0.5)}H384`} color={tone.limit} width={1.8} dash="6 4" />
    <Line d={`M${x(screenWeek) - 7} 22V150`} color={c.ink} /><Mark x={x(screenWeek) - 12} y={18} anchor="end">new vent screen</Mark>{[19, 20, 21, 22, 23, 24, 25].map((week, k) => <Dots key={week} points={[[x(week), y([0.1, -0.2, 0.15, 0.05, -0.1, 0.2, -0.05][k])]]} open color={tone.bench} r={3.6} />)}
    <Block x={x(0)} y={116} w={x(screenWeek) - 8 - x(0)} h={26} color={tone.model} /><Mark x={x(6.2)} y={134}>decision 1</Mark><Block x={x(screenWeek) - 6} y={116} w={x(25.5) - x(screenWeek) + 6} h={26} color={tone.gap} dash="5 4" open /><Mark x={x(19.2)} y={134}>paused, rig trials</Mark><Mark x={x(6.2)} y={162}>kept on file</Mark><Mark x={x(19.2)} y={162}>then decision 2</Mark><Note x={200} y={186}>Open dots: fresh runs of the revised model</Note></>;
}

export default {
  'same-total': [156, SameTotal],
  'calibration-and-holdout': [224, SplitWholeRuns],
  'fit-then-forecast': [254, FitThenForecast],
  'spent-holdout': [166, SpentHoldout],
  'pooled-bias': [198, PooledBias],
  'ten-residuals': [182, TenResiduals],
  'mean-interval': [182, MeanInterval],
  'four-verdicts': [216, FourVerdicts],
  'anatomy-of-a-rule': [244, AnatomyOfARule],
  'acceptance-and-traceability': [210, ThreeFindings],
  'covered-part': [162, CoveredPart],
  'same-name': [190, SameName],
  'replay-tolerance': [136, ReplayTolerance],
  'who-decides': [192, WhoDecides],
  'scoped-approval': [200, ScopedApproval],
  'spike-or-shift': [182, SpikeOrShift],
  'out-of-range-starts': [198, OutOfRangeStarts],
  'continuous-validation': [196, EvidenceLoop],
};
