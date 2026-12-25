import React from 'react';
import { cfarScene, echoCell, ratioDb } from '../labs/applications/system-models.js';
import { AngleArc, Arrow, Bar, Block, Buoy, c, Card, Cross, Curve, Dish, Dots, FigurePlot, Fronts, Guide, Label, Line, Mark, Note, radians, samples, ShipTop, Tick, tone, Water } from './parts-b.jsx';

const Panel = ({ x, y, w, h, color = tone.frame, dash }) => <rect x={x} y={y} width={w} height={h} rx="6" fill={color} fillOpacity=".1" stroke={color} strokeWidth="1.8" strokeDasharray={dash} />;

function UnitsMixUp() {
  return <>
    <Panel x={14} y={62} w={116} h={64} /><Mark x={72} y={88}>receiver</Mark><Note x={72} y={108}>20 µs to the echo</Note>
    <Arrow x1={134} y1={94} x2={196} y2={94} color={tone.echo} width={2.6} /><Label x={165} y={82} size={17} mono>20</Label><Note x={165} y={118}>no unit</Note>
    <Line d="M200 94H216V48H232M216 94V142H232" color={tone.echo} />
    <Panel x={234} y={18} w={152} h={60} color={tone.echo} /><Note x={310} y={42}>read as microseconds</Note><Mark x={310} y={64}>3 km away</Mark>
    <Panel x={234} y={112} w={152} h={60} color={tone.fault} /><Note x={310} y={136}>read as seconds</Note><Mark x={310} y={158} color={tone.fault}>3 million km away</Mark>
  </>;
}

function TwoLimits() {
  return <FigurePlot x={58} y={34} w={318} h={156} xDomain={[0, 6]} yDomain={[0, 100]} xTicks={[0, 2, 4, 6]} yTicks={[0, 50, 100]} xLabel="Age of the report (s)" yLabel="Position error (m)">{(px, py) => <>
    <rect x={px(0)} y={py(50)} width={px(2) - px(0)} height={py(0) - py(50)} fill={tone.truth} fillOpacity=".16" stroke={tone.truth} strokeWidth="2" strokeDasharray="6 4" /><Mark x={px(1)} y={py(8)} color={tone.truth}>meets both</Mark>
    <Dots points={[[px(1), py(30)]]} r={6} /><Dots points={[[px(4.6), py(15)]]} r={6} open color={tone.fault} /><Dots points={[[px(0.8), py(82)]]} r={6} open color={tone.fault} />
    <Mark x={px(4.6)} y={py(24)}>exact, but too old</Mark><Mark x={px(0.8) + 13} y={py(82) + 5} anchor="start">fresh, but too far off</Mark></>}</FigurePlot>;
}

function SharedAir() {
  return <>
    <Water x={10} y={164} w={380} h={22} /><Dish x={196} y={164} s={1.15} /><Buoy x={52} y={162} s={1.2} />
    <Arrow x1={78} y1={138} x2={170} y2={126} color={tone.echo} width={2.8} /><Mark x={104} y={112} color={tone.echo}>wanted echo</Mark>
    <path d="M344 164V84M332 164L344 110L356 164" fill="none" stroke={tone.frame} strokeWidth="2.2" /><Fronts x={344} y={84} deg={180} color={tone.fault} count={3} from={14} step={11} /><Arrow x1={296} y1={92} x2={222} y2={118} color={tone.fault} width={2.8} dash="6 4" />
    <Mark x={300} y={44} color={tone.fault}>neighbour’s signal</Mark><Note x={196} y={206}>one antenna receives both</Note>
  </>;
}

function PowerBudget() {
  const base = 178; const unit = 8;
  const pair = (x, extra, title) => { const under = 1 + extra; return <g><Mark x={x} y={20}>{title}</Mark><Bar x={x - 42} base={base} w={46} h={15 * unit} color={tone.echo} text="15" /><rect x={x + 19} y={base - unit} width="46" height={unit} fill={tone.clutter} fillOpacity=".7" />{extra > 0 && <rect x={x + 19} y={base - under * unit} width="46" height={extra * unit} fill={tone.fault} fillOpacity=".45" stroke={tone.fault} strokeWidth="1.6" />}<Mark x={x + 42} y={base - under * unit - 7} mono>{under}</Mark><Mark x={x} y={226}>{`${ratioDb(15 / under).toFixed(1)} dB`}</Mark></g>; };
  return <>{pair(104, 0, 'quiet band')}{pair(296, 4, 'with a neighbour')}<Line d={`M24 ${base}H184M216 ${base}H376`} width={1.6} />
    {[62, 254].map(x => <Note key={x} x={x} y={198}>echo</Note>)}<Note x={146} y={198}>noise</Note><Note x={338} y={198}>all else</Note></>;
}

const step = values => values.flatMap((value, k) => [[k - 0.5, value], [k + 0.5, value]]);
function RaisedThreshold() {
  const quiet = cfarScene({ interference: 0, placement: 'beside' }); const busy = cfarScene({ interference: 8, placement: 'beside' });
  return <FigurePlot x={48} y={36} w={332} h={170} xDomain={[8, 32]} yDomain={[0, 36]} xTicks={[10, 15, 20, 25, 30]} yTicks={[0, 12, 24, 36]} xLabel="Range cell" yLabel="Power">{(px, py) => <>
    {busy.power.map((value, k) => k >= 9 && k <= 31 && <rect key={k} x={px(k - 0.38)} y={py(value)} width={px(0.76) - px(0)} height={py(0) - py(value)} fill={k === echoCell ? tone.echo : value > 2 ? tone.fault : tone.clutter} fillOpacity=".55" />)}
    <Curve points={step(quiet.threshold).filter(([x]) => x >= 8.5 && x <= 31.5)} px={px} py={py} tone={tone.truth} dash="6 4" width={2} /><Curve points={step(busy.threshold).filter(([x]) => x >= 8.5 && x <= 31.5)} px={px} py={py} tone={tone.sent} width={2.6} />
    <Mark x={px(20.4)} y={py(30.5)}>new threshold</Mark><Mark x={px(18)} y={py(18)}>rain</Mark><Mark x={px(23.5)} y={py(11.5)} color={tone.fault}>burst</Mark></>}</FigurePlot>;
}

function ValidTime() {
  const x = s => 24 + s * 352 / 600;
  return <>
    <Mark x={24} y={24} anchor="start">Harbour watch of 600 s</Mark><rect x={x(0)} y={38} width={x(380) - x(0)} height="40" fill={tone.echo} fillOpacity=".35" stroke={tone.echo} strokeWidth="1.8" /><rect x={x(410)} y={38} width={x(600) - x(410)} height="40" fill={tone.echo} fillOpacity=".35" stroke={tone.echo} strokeWidth="1.8" /><rect x={x(380)} y={38} width={x(410) - x(380)} height="40" fill="none" stroke={tone.fault} strokeWidth="2.2" strokeDasharray="4 3" />
    <Mark x={x(190)} y={63}>valid</Mark><Mark x={x(505)} y={63}>valid</Mark><Guide d={`M${x(395)} 78V96`} color={tone.fault} /><Mark x={x(395)} y={112} color={tone.fault}>30 s spoiled</Mark>
    <Mark x={200} y={144}>570 s of 600 s = 95% available</Mark>
  </>;
}

function HonestDisplay() {
  const at = k => [28 + k * 32, 126 - k * 9];
  const view = (dx, title, honest) => <g transform={`translate(${dx} 0)`}><Mark x={96} y={20}>{title}</Mark><Panel x={8} y={32} w={176} h={130} color={honest ? tone.truth : tone.fault} />
    <Dots points={[0, 1, 2].map(at)} />{[3, 4].map(k => honest ? <Dots key={k} points={[at(k)]} open /> : <Dots key={k} points={[at(k)]} />)}<Line d={`M${at(0)}L${at(2)}`} color={tone.echo} />{honest ? <><Guide d={`M${at(2)}L${at(4)}`} color={tone.echo} width={2} /><circle cx={at(4)[0]} cy={at(4)[1]} r="18" fill="none" stroke={tone.echo} strokeWidth="1.8" strokeDasharray="4 4" /></> : <Line d={`M${at(2)}L${at(4)}`} color={tone.echo} />}
    <Note x={96} y={182}>{honest ? 'last seen 4 s ago' : 'looks live, but is not'}</Note></g>;
  return <>{view(4, 'Says what it knows', true)}{view(204, 'Fills the gap silently', false)}</>;
}

function WaysToShare() {
  const names = ['by frequency', 'by time', 'by place'];
  return <>{names.map((name, k) => <g key={name}><Mark x={68 + k * 132} y={20}>{name}</Mark><Panel x={10 + k * 132} y={32} w={116} h={98} /></g>)}
    <Line d="M22 112H114" width={1.6} /><rect x={28} y={56} width="32" height="56" fill={tone.sent} fillOpacity=".55" /><rect x={76} y={56} width="32" height="56" fill={tone.truth} fillOpacity=".5" /><Note x={68} y={150}>frequency</Note>
    <Line d="M154 112H246" width={1.6} />{[156, 186, 216].map(x => <g key={x}><rect x={x} y={56} width="13" height="56" fill={tone.sent} fillOpacity=".55" /><rect x={x + 15} y={76} width="13" height="36" fill={tone.truth} fillOpacity=".5" /></g>)}<Note x={200} y={150}>time</Note>
    <circle cx={304} cy={82} r="21" fill={tone.sent} fillOpacity=".4" stroke={tone.sent} strokeWidth="1.8" /><circle cx={359} cy={82} r="21" fill={tone.truth} fillOpacity=".35" stroke={tone.truth} strokeWidth="1.8" /><Note x={332} y={150}>map</Note>
    <rect x={92} y={168} width="14" height="14" fill={tone.sent} fillOpacity=".55" /><Mark x={112} y={180} anchor="start">radar</Mark><rect x={206} y={168} width="14" height="14" fill={tone.truth} fillOpacity=".5" /><Mark x={226} y={180} anchor="start">other service</Mark></>;
}

function DwellCount() {
  const lost = [2, 3, 6];
  return <><Mark x={24} y={24} anchor="start">Eight looks planned in one scan</Mark>{Array.from({ length: 8 }, (_, k) => { const bad = lost.includes(k); return <g key={k}><rect x={24 + k * 44} y={36} width="38" height="40" rx="4" fill={bad ? c.plot : tone.echo} fillOpacity={bad ? 1 : 0.35} stroke={bad ? tone.fault : tone.echo} strokeWidth="2" strokeDasharray={bad ? '4 3' : undefined} />{bad ? <Cross x={43 + k * 44} y={56} /> : <Tick x={43 + k * 44} y={56} />}</g>; })}
    <Mark x={24} y={114} anchor="start">valid looks</Mark><rect x={120} y={100} width="150" height="20" fill={tone.echo} fillOpacity=".5" stroke={tone.echo} strokeWidth="1.8" /><Mark x={278} y={115} anchor="start">5</Mark><Mark x={24} y={148} anchor="start">needed</Mark><rect x={120} y={134} width="180" height="20" fill="none" stroke={tone.truth} strokeWidth="2.2" strokeDasharray="6 4" /><Mark x={308} y={149} anchor="start">6</Mark></>;
}

function TwoWaysIn() {
  const bell = (x, w, h) => 'M' + samples(t => 158 - h * Math.exp(-(((t - x) / w) ** 2)), x - 2.4 * w, x + 2.4 * w, 40).map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join('L');
  return <>
    <rect x={62} y={40} width="116" height="118" fill={tone.truth} fillOpacity=".12" stroke={tone.truth} strokeWidth="1.8" strokeDasharray="6 4" /><Mark x={120} y={30} color={tone.truth}>band the radar uses</Mark>
    <path d={bell(104, 13, 52)} fill={tone.echo} fillOpacity=".3" stroke={tone.echo} strokeWidth="2.4" /><path d={bell(148, 9, 34)} fill={tone.fault} fillOpacity=".25" stroke={tone.fault} strokeWidth="2.4" strokeDasharray="5 3" /><path d={bell(302, 13, 108)} fill={tone.fault} fillOpacity=".25" stroke={tone.fault} strokeWidth="2.4" />
    <Guide d="M20 74H384" color={c.ink} width={2} /><Mark x={192} y={66} anchor="start">amplifier limit</Mark><Line d="M20 158H384" width={1.6} />
    <Mark x={98} y={98}>echo</Mark><Mark x={302} y={30} color={tone.fault}>strong neighbour</Mark><Note x={120} y={180}>adds to the noise</Note><Note x={302} y={180}>overloads the input</Note><Mark x={204} y={202}>Frequency</Mark></>;
}

function RequirementWithTest() {
  return <><Panel x={14} y={14} w={372} h={40} color={tone.fault} dash="6 4" /><Mark x={200} y={39}>“Detect small boats at long range”</Mark><Arrow x1={200} y1={58} x2={200} y2={82} color={tone.frame} />
    <Card x={14} y={90} w={372} color={tone.truth} row={22} rows={[['What', 'echo area of 1 m²'], ['Where', 'out to 8 km, all directions'], ['When', 'waves up to 1.25 m'], ['Pass mark', 'at least 90% found, lower 95% limit'], ['False alarms', 'at most 1 in a million cells'], ['Delay', 'shown within 2 s'], ['Shown by', 'sea trial with a marked boat']]} /></>;
}

function FourthRoot() {
  return <FigurePlot x={52} y={34} w={326} h={158} xDomain={[0, 12]} yDomain={[1, 2.2]} xTicks={[0, 3, 6, 9, 12]} yTicks={[[1, '1×'], [1.5, '1.5×'], [2, '2×']]} xLabel="Improvement (dB)" yLabel="Greatest range">{(px, py) => <>
    <Curve points={samples(d => 10 ** (d / 40), 0, 12)} px={px} py={py} tone={tone.truth} width={2.8} />{[3, 12].map(d => <Guide key={d} d={`M${px(d)} ${py(1)}V${py(10 ** (d / 40))}H${px(0)}`} />)}<Dots points={[3, 12].map(d => [px(d), py(10 ** (d / 40))])} r={5} color={tone.truth} />
    <Mark x={px(3) + 10} y={py(1.19) + 16} anchor="start">power × 2: range + 19%</Mark><Mark x={px(12)} y={py(2.08)} anchor="end">power × 16: range × 2</Mark></>}</FigurePlot>;
}

function ScreenFirst() {
  const designs = [['A', 92, 61, false], ['B', 78, 44, true], ['C', 70, 38, true]];
  return <><Mark x={90} y={22}>mass</Mark><Mark x={300} y={22}>score</Mark>{designs.map(([name, score, mass, fits], k) => { const y = 38 + k * 44; return <g key={name}><Mark x={16} y={y + 19}>{name}</Mark><rect x={32} y={y} width={mass * 2} height="28" fill={fits ? tone.echo : tone.fault} fillOpacity=".35" stroke={fits ? tone.echo : tone.fault} strokeWidth="1.8" /><Mark x={32 + mass} y={y + 19}>{`${mass} kg`}</Mark>
    <rect x={222} y={y} width={score * 1.5} height="28" fill={tone.frame} fillOpacity={fits ? 0.3 : 0.08} stroke={tone.frame} strokeWidth="1.6" strokeDasharray={fits ? undefined : '4 4'} /><Mark x={222 + score * 0.75} y={y + 19}>{score}</Mark>{fits ? null : <Cross x={204} y={y + 14} />}</g>; })}
    <Guide d="M132 30V172" color={tone.truth} width={2.4} /><Mark x={132} y={190} color={tone.truth}>mast limit 50 kg</Mark><Note x={300} y={190}>A is out, so B wins</Note></>;
}

function ReferencePlane() {
  const y = 118; const levels = [[92, '−90'], [188, '−93'], [300, '−73']];
  return <><Dish x={36} y={y + 36} s={1} /><Line d={`M46 ${y}H140M172 ${y}H236M292 ${y}H330`} color={tone.echo} /><rect x={140} y={y - 16} width="34" height="32" rx="16" fill={c.plot} stroke={tone.frame} strokeWidth="2" /><path d={`M236 ${y - 24}V${y + 24}L286 ${y}Z`} fill={c.plot} stroke={tone.frame} strokeWidth="2" /><rect x={330} y={y - 20} width="58" height="40" rx="5" fill={c.plot} stroke={tone.frame} strokeWidth="2" /><Mark x={359} y={y + 5}>digitiser</Mark>
    <Note x={157} y={y + 38}>cable</Note><Note x={157} y={y + 54}>−3 dB</Note><Note x={256} y={y + 42}>amplifier</Note><Note x={256} y={y + 58}>+20 dB</Note>
    {levels.map(([x, value], k) => <g key={x}><Guide d={`M${x} ${y - 6}V56`} color={k ? c.muted : tone.truth} width={k ? 1.6 : 2.4} /><Mark x={x} y={46}>{`${value} dBm`}</Mark></g>)}<Mark x={92} y={24} color={tone.truth}>reference plane</Mark></>;
}

function TestLadder() {
  const steps = [['parts', 'a noisy amplifier'], ['bench', 'a wrong delay'], ['heat and cold', 'drift with temperature'], ['outdoors', 'echoes from hills and sea']];
  return <>{steps.map(([name, finds], k) => { const y = 172 - k * 40; const x = 12 + k * 22; return <g key={name}><rect x={x} y={y} width="112" height="34" rx="4" fill={tone.truth} fillOpacity={0.12 + 0.1 * k} stroke={tone.truth} strokeWidth="1.8" /><Mark x={x + 56} y={y + 22}>{name}</Mark><Guide d={`M${x + 114} ${y + 17}H214`} /><Mark x={220} y={y + 22} anchor="start">{finds}</Mark></g>; })}<Mark x={12} y={28} anchor="start">where tested</Mark><Mark x={220} y={28} anchor="start">what it can reveal</Mark></>;
}

function SwappedPart() {
  return <><Card x={12} y={34} w={176} title="Old amplifier" rows={[['gain', '20 dB'], ['noise figure', '2 dB'], ['delay', '10 ns']]} /><Card x={212} y={34} w={176} title="New amplifier" rows={[['gain', '20 dB'], ['noise figure', '3 dB', tone.fault], ['delay', '30 ns', tone.fault]]} />
    <Arrow x1={300} y1={110} x2={300} y2={138} color={tone.fault} /><Card x={62} y={144} w={326} color={tone.truth} rows={[['weak-echo test', 'repeat: more noise'], ['range calibration', 'repeat: 3 m shift'], ['configuration record', 'update']]} /></>;
}

function FourRecords() {
  return <><Card x={8} y={36} w={118} title="Samples" color={tone.echo} rows={[['value', 'I, Q'], ['starts at', '10.0 s']]} /><Card x={141} y={36} w={118} title="Detection" color={tone.echo} rows={[['range', '3.1 km'], ['seen at', '10.1 s']]} /><Card x={274} y={36} w={118} title="Track" color={tone.echo} rows={[['valid at', '10.5 s'], ['last seen', '10.1 s']]} />
    <Arrow x1={127} y1={62} x2={140} y2={62} color={tone.frame} head={6} /><Arrow x1={260} y1={62} x2={273} y2={62} color={tone.frame} head={6} /><Line d="M8 118H392" color={tone.truth} dash="7 5" /><Mark x={200} y={138} color={tone.truth}>the processing cannot see below this line</Mark><Card x={133} y={170} w={134} title="Truth" color={tone.truth} rows={[['range', '3.08 km'], ['from', 'survey']]} /></>;
}

function FillingBuffer() {
  return <FigurePlot x={58} y={34} w={318} h={150} xDomain={[0, 10]} yDomain={[0, 2]} xTicks={[0, 2, 4, 6, 8, 10]} yTicks={[0, 0.8, 1.6]} xLabel="Time (s)" yLabel="Data waiting (GB)">{(px, py) => <>
    <Guide d={`M${px(0)} ${py(1.6)}H${px(10)}`} color={tone.fault} width={2.2} /><Curve points={[[0, 0], [8, 1.6]]} px={px} py={py} tone={tone.echo} width={3} /><Dots points={[[px(8), py(1.6)]]} r={6} color={tone.fault} /><Mark x={px(0.4)} y={py(1.72)} anchor="start" color={tone.fault}>buffer full</Mark><Mark x={px(9)} y={py(1.32)} color={tone.fault}>data lost</Mark>
    <Mark x={px(5.2)} y={py(0.42)} anchor="start">800 MB/s in</Mark><Mark x={px(5.2)} y={py(0.2)} anchor="start">600 MB/s out</Mark></>}</FigurePlot>;
}

function DelayAndAge() {
  const x = ms => 26 + ms * 5.7; const parts = [[0, 32, 'collect', tone.sent, ''], [32, 10, 'work', tone.echo, '10'], [42, 7, 'wait', tone.clutter, '7'], [49, 11, 'draw', tone.echo, '11']];
  return <>{parts.map(([from, length, name, color, value]) => <g key={name}><Block x={x(from)} y={52} w={length * 5.7} h={36} color={color} text={value} /><Note x={x(from + length / 2)} y={42}>{name}</Note></g>)}<Mark x={x(8)} y={75}>32</Mark><Mark x={26} y={20} anchor="start">Milliseconds for one update</Mark>
    <Guide d={`M${x(16)} 52V152M${x(0)} 88V120M${x(60)} 88V152`} /><Line d={`M${x(0)} 112H${x(60)}M${x(0)} 107V117M${x(60)} 107V117`} color={c.ink} width={1.8} /><Mark x={x(38)} y={106}>delay 60 ms</Mark><Line d={`M${x(16)} 146H${x(60)}M${x(16)} 141V151M${x(60)} 141V151`} color={tone.truth} width={2.2} /><Mark x={x(38)} y={140} color={tone.truth}>age 44 ms</Mark><Mark x={x(16)} y={172}>time stamp</Mark><Mark x={x(57)} y={172}>on screen</Mark></>;
}

function KnownAnswer() {
  return <><Panel x={12} y={70} w={104} h={54} /><Note x={64} y={92}>known input</Note><Mark x={64} y={112}>20 µs</Mark><Arrow x1={118} y1={88} x2={158} y2={52} color={tone.sent} /><Arrow x1={118} y1={106} x2={158} y2={142} color={tone.sent} />
    {[[22, 'right code', '3.00 km', true], [116, 'forgets to halve', '6.00 km', false]].map(([y, name, value, good]) => <g key={name}><Panel x={162} y={y} w={122} h={54} color={good ? tone.echo : tone.fault} /><Note x={223} y={y + 22}>{name}</Note><Mark x={223} y={y + 42}>{value}</Mark>{good ? <Tick x={302} y={y + 27} size={9} /> : <Cross x={302} y={y + 27} size={8} />}</g>)}
    <Line d="M322 40V152" color={tone.truth} dash="6 4" /><Note x={358} y={86}>must be</Note><Mark x={358} y={106} color={tone.truth}>3.00 km</Mark></>;
}

function TrackStyles() {
  const rows = [['raw plot', <path key="a" d="M54 30l7 7l-7 7l-7 -7Z" fill="none" stroke={tone.echo} strokeWidth="2" />, 'one detection'],
    ['new track', <g key="b"><circle cx="54" cy="73" r="8" fill="none" stroke={tone.echo} strokeWidth="2" strokeDasharray="3 3" /></g>, 'not yet confirmed'],
    ['confirmed track', <g key="c"><circle cx="54" cy="109" r="8" fill={tone.echo} /><Arrow x1={62} y1={109} x2={92} y2={100} color={tone.echo} /></g>, 'seen on the last scan'],
    ['predicted track', <g key="d"><circle cx="54" cy="145" r="8" fill={c.plot} stroke={tone.echo} strokeWidth="2.2" /><circle cx="54" cy="145" r="15" fill="none" stroke={tone.echo} strokeWidth="1.6" strokeDasharray="4 3" /><Arrow x1={70} y1={143} x2={96} y2={135} color={tone.echo} dash="4 3" /></g>, 'last seen 6 s ago'],
    ['old data', <Cross key="e" x={54} y={181} />, 'do not use']];
  return rows.map(([name, mark, note], k) => <g key={name}>{mark}<Mark x={112} y={42 + k * 36} anchor="start">{name}</Mark><Note x={236} y={42 + k * 36} anchor="start">{note}</Note></g>);
}

function TwoBearings() {
  const at = [126, 148]; const p = (deg, r) => [at[0] + r * Math.sin(radians(deg)), at[1] - r * Math.cos(radians(deg))];
  return <><Guide d={`M${at}L${p(0, 118)}`} color={tone.truth} width={2} /><Mark x={at[0]} y={20} color={tone.truth}>north</Mark><Guide d={`M${at}L${p(30, 112)}`} color={tone.frame} width={2} /><Mark x={p(30, 112)[0] + 8} y={p(30, 112)[1] + 2} anchor="start">ship’s heading</Mark><Line d={`M${at}L${p(80, 208)}`} color={tone.echo} /><Dots points={[p(80, 212)]} r={6} /><ShipTop x={at[0]} y={at[1]} heading={30} />
    <AngleArc cx={at[0]} cy={at[1]} r={78} startDeg={-90} endDeg={-10} color={tone.truth} width={2.2} /><AngleArc cx={at[0]} cy={at[1]} r={48} startDeg={-60} endDeg={-10} color={tone.sent} width={2.2} /><Mark x={p(58, 100)[0] + 2} y={p(58, 100)[1]} color={tone.truth} anchor="start">080° from north</Mark><Mark x={at[0] + 56} y={at[1] + 14} color={tone.sent} anchor="start">050° from the heading</Mark></>;
}

function CommandStates() {
  const x = k => 22 + k * 45; const labels = ['7', '7', '7', '?', '8', '8', '8', '8'];
  return <><Mark x={22} y={24} anchor="start">Sample blocks, by setting in force</Mark>{labels.map((name, k) => <Block key={k} x={x(k)} y={36} w={39} h={36} color={name === '7' ? tone.clutter : name === '8' ? tone.echo : tone.fault} dash={name === '?' ? '4 3' : undefined} text={name} />)}
    {[[1.1, 'requested', 152], [2.1, 'acknowledged', 126], [4.1, 'seen in the data', 100]].map(([at, name, y], k) => <g key={name}><Guide d={`M${x(at)} 76V${y - 4}`} color={k === 2 ? tone.echo : c.muted} /><circle cx={x(at)} cy={y - 4} r="4.500" fill={k === 2 ? tone.echo : c.plot} stroke={k === 2 ? tone.echo : c.muted} strokeWidth="2" /><Mark x={x(at) + 10} y={y} anchor="start">{name}</Mark></g>)}<Note x={x(3) + 20} y={180}>block “?” spans the switch: use it for neither</Note></>;
}

export default {
  'system-units-mix-up': [188, UnitsMixUp],
  'system-two-limits': [240, TwoLimits],
  'system-shared-air': [216, SharedAir],
  'coexist-power-budget': [238, PowerBudget],
  'coexist-raised-threshold': [256, RaisedThreshold],
  'coexist-valid-time': [158, ValidTime],
  'coexist-honest-display': [194, HonestDisplay],
  'spectrum-ways-to-share': [194, WaysToShare],
  'spectrum-dwell-count': [168, DwellCount],
  'spectrum-two-ways-in': [214, TwoWaysIn],
  'requirement-with-a-test': [268, RequirementWithTest],
  'requirement-fourth-root': [242, FourthRoot],
  'requirement-screen-first': [204, ScreenFirst],
  'interface-reference-plane': [188, ReferencePlane],
  'interface-test-ladder': [218, TestLadder],
  'interface-swapped-part': [228, SwappedPart],
  'software-four-records': [232, FourRecords],
  'software-filling-buffer': [234, FillingBuffer],
  'software-delay-and-age': [184, DelayAndAge],
  'testing-known-answer': [186, KnownAnswer],
  'testing-track-styles': [202, TrackStyles],
  'testing-two-bearings': [186, TwoBearings],
  'testing-command-states': [192, CommandStates],
};
