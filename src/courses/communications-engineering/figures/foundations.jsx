import React from 'react';
import { evenLevels, rateBounds, spreadingLossDb } from '../labs/budget-models.js';
import { Area, Arrow, Bar, Box, c, Cross, Curve, Dot, FigurePlot, Fronts, Guide, Mark, Mast, Note, samples, show, Span, Tick, tone, Trace, Wave } from './parts.jsx';

const Cell = ({ x, y, w = 28, h = 28, color = c.axis, fill = 0.12, children }) => <g><rect x={x} y={y} width={w} height={h} rx="3" fill={color} fillOpacity={fill} stroke={color} strokeWidth="1.6" /><Mark x={x + w / 2} y={y + h / 2 + 5} mono>{children}</Mark></g>;
const Strip = ({ x, y, w, h = 32, color, children }) => <g><rect x={x} y={y} width={w} height={h} rx="3" fill={color} fillOpacity=".22" stroke={color} strokeWidth="1.8" /><Mark x={x + w / 2} y={y + h / 2 + 5}>{children}</Mark></g>;
const River = ({ x, y, w }) => <path d={`M${x} ${y}` + `q${w / 16} -5 ${w / 8} 0t${w / 8} 0`.repeat(4)} fill="none" stroke={tone.current} strokeWidth="2.4" />;
// Repeatable jitter for drawings that need a noisy look.
const rough = t => 0.5 * Math.sin(41 * t + 1) + 0.35 * Math.sin(67 * t) + 0.3 * Math.sin(97 * t + 2);

/* Link and power budget */

function Journey() {
  return <>
    <River x={10} y={150} w={92} /><path d="M56 78V172" stroke={tone.frame} strokeWidth="7" /><path d="M52 98h8M52 114h8M52 130h8" stroke={c.plot} strokeWidth="2" /><Mast x={56} y={48} base={78} h={24} />
    <Fronts x={56} y={48} radii={[34, 60, 86, 112, 138]} from={-22} to={22} />
    <Mast x={318} y={48} base={96} h={24} /><Box x={286} y={96} w={96} h={56} lines={['gateway', 'decides']} tone={tone.back} />
    <Mark x={56} y={196}>river gauge</Mark><Mark x={190} y={118}>radio path</Mark><Mark x={190} y={138} color={c.muted}>weakens and</Mark><Mark x={190} y={155} color={c.muted}>disturbs the wave</Mark><Mark x={334} y={176} mono>01111011</Mark><Mark x={334} y={196}>123 cm</Mark>
  </>;
}

function ReadingAsBits() {
  const bits = '01111011';
  return <>
    <Mark x={200} y={24}>The gauge reads 123 cm</Mark>
    {[...bits].map((bit, k) => <g key={k}><Cell x={36 + 42 * k} y={44} w={34} h={34} color={bit === '1' ? tone.sent : c.axis} fill={bit === '1' ? 0.25 : 0.06}>{bit}</Cell><Mark x={53 + 42 * k} y={100} color={c.muted} mono>{2 ** (7 - k)}</Mark></g>)}
    <Mark x={200} y={134} mono>64 + 32 + 16 + 8 + 2 + 1 = 123</Mark><Mark x={200} y={158} color={c.muted}>Both ends agree on the order and the unit.</Mark>
  </>;
}

function ReceiverDecides() {
  const bits = [1, 0, 1, 1, 0];
  const level = t => (bits[Math.min(4, Math.floor(5 * t))] ? 1 : -1) + 0.62 * rough(t * 1.3 + 0.2);
  return <>
    <Guide d="M30 90H380" color={tone.limit} width={2.2} /><Trace value={level} x1={30} x2={380} y={90} a={34} count={260} color={tone.back} width={2} />
    {bits.map((bit, k) => <g key={k}><Guide d={`M${30 + 70 * k} 26V154`} color={c.grid} /><Dot x={65 + 70 * k} y={90 - 34 * level((k + 0.5) / 5)} color={tone.total} /><Cell x={48 + 70 * k} y={166} w={34} h={30} color={tone.total}>{bit}</Cell></g>)}
    <Mark x={30} y={18} anchor="start">Received trace</Mark><Mark x={30} y={222} anchor="start" color={c.muted}>Above the dashed line is 1, below it is 0.</Mark>
  </>;
}

function FrameOnAir() {
  const [x, w] = [14, 372];
  return <>
    <Mark x={x} y={22} anchor="start">One frame of 256 bits</Mark>
    <Strip x={x} y={34} w={w * 64 / 256} h={42} color={tone.limit}>64 extra</Strip><Strip x={x + w / 4} y={34} w={w * 0.75} h={42} color={tone.sent}>192 bits of payload</Strip>
    <Span x1={x} y1={98} x2={x + w} y2={98} /><Mark x={200} y={120}>256 bits at 1,000 bits each second</Mark><Mark x={200} y={142} mono>0.256 s on the air</Mark>
  </>;
}

function RoundingAReading() {
  const at = cm => 200 + (cm - 123) * 110;
  return <>
    <path d={`M20 70H380`} stroke={c.axis} strokeWidth="2" />{[122, 123, 124].map(cm => <g key={cm}><path d={`M${at(cm)} 54V86`} stroke={c.ink} strokeWidth="3" /><Mark x={at(cm)} y={108} mono>{(cm / 100).toFixed(2)}</Mark></g>)}
    <rect x={at(122.5)} y={60} width={110} height={20} fill={tone.total} fillOpacity=".22" /><Guide d={`M${at(122.5)} 46V94M${at(123.5)} 46V94`} color={tone.total} />
    <Dot x={at(123.4)} y={70} color={tone.back} r={6} /><Mark x={at(123.4) + 8} y={26} anchor="start" color={tone.back}>true level 1.234 m</Mark><Guide d={`M${at(123.4)} 32V62`} color={tone.back} />
    <Arrow x1={at(123.4) - 8} y1={132} x2={at(123) + 2} y2={132} color={tone.total} /><Mark x={200} y={158}>stored as 1.23 m, off by 0.004 m</Mark><Mark x={200} y={180} color={c.muted}>Everything in the shaded band gets one value.</Mark>
  </>;
}

function MostlySilent() {
  const px = s => 20 + 3 * s;
  return <>
    <Mark x={20} y={22} anchor="start">Two minutes of reporting</Mark><path d="M20 78H384" stroke={c.axis} strokeWidth="2" />{[0, 60, 120].map(s => <g key={s}><path d={`M${px(s)} 78V42`} stroke={tone.sent} strokeWidth="2.6" /><Mark x={px(s)} y={98} mono>{s}</Mark></g>)}<Mark x={300} y={118} color={c.muted}>seconds</Mark>
    <Guide d="M20 40L60 152M20 78L60 192" color={c.muted} /><rect x="60" y="152" width="180" height="40" fill={tone.sent} fillOpacity=".25" stroke={tone.sent} strokeWidth="2" /><Mark x={150} y={177} mono>0.256 s</Mark><Mark x={256} y={168} anchor="start">one frame,</Mark><Mark x={256} y={186} anchor="start">magnified</Mark>
    <Mark x={200} y={220}>on the air for 0.427% of the time</Mark>
  </>;
}

const peak = (centre, width, height) => f => height * Math.exp(-(((f - centre) / width) ** 2));
function ReceiverBand() {
  const signal = peak(10, 0.45, 2.6);
  const other = peak(13, 0.25, 2.6);
  return <FigurePlot x={44} y={42} w={336} h={150} xDomain={[7, 15]} yDomain={[0, 4]} xTicks={[7, 9, 11, 13, 15]} yLabel="Power at each frequency" xLabel="Frequency (kHz)">{(px, py) => <>
    <rect x={px(9)} y={py(4)} width={px(11) - px(9)} height={py(0) - py(4)} fill={tone.limit} fillOpacity=".2" stroke={tone.limit} strokeWidth="1.6" strokeDasharray="5 4" /><Area points={samples(() => 0.35, 7, 15, 2)} px={px} py={py} tone={tone.fault} opacity={0.3} />
    <Curve points={samples(f => 0.35 + signal(f), 7, 15, 160)} px={px} py={py} tone={tone.back} width={2.8} /><Curve points={samples(f => 0.35 + other(f), 12, 14, 80)} px={px} py={py} tone={tone.fault} width={2.6} dash="6 4" />
    <Mark x={px(10)} y={py(4) + 17}>receiver band</Mark><Mark x={px(13)} y={py(3.25)} color={tone.fault}>another sender</Mark><Mark x={px(14.95)} y={py(0.6)} anchor="end" color={tone.fault}>noise</Mark></>}</FigurePlot>;
}

function ChannelChanges() {
  const bits = t => (Math.sin(2 * Math.PI * 2 * t) >= 0 ? 1 : -1);
  const slow = t => { const s = (2 * t) % 1; const half = s < 0.5 ? s : s - 0.5; const sign = s < 0.5 ? 1 : -1; return sign * (1 - 1.9 * Math.exp(-half * 9)); };
  const rows = [['sent', bits, tone.sent, 1], ['weaker', bits, tone.back, 0.4], ['smeared', slow, tone.back, 1], ['noisy', t => bits(t) + 0.55 * rough(t * 1.7), tone.back, 1], ['disturbed', t => bits(t) + 0.55 * Math.sin(2 * Math.PI * 13 * t), tone.back, 1]];
  return <>{rows.map(([name, value, color, size], k) => <g key={name}><Guide d={`M112 ${34 + 52 * k}H384`} color={c.grid} /><Trace value={value} x1={112} x2={384} y={34 + 52 * k} a={16 * size} count={280} color={color} width={2.2} /><Mark x={12} y={39 + 52 * k} anchor="start">{name}</Mark></g>)}</>;
}

function TwoRatios() {
  const [x, u] = [108, 17];
  const Row = ({ y, name, value, color, dash }) => <g><rect x={x} y={y} width={u * value} height="24" fill={color} fillOpacity=".32" stroke={color} strokeWidth="1.8" strokeDasharray={dash} /><Mark x={12} y={y + 17} anchor="start">{name}</Mark><Mark x={x + u * value + 8} y={y + 17} anchor="start" mono>{value + ' nW'}</Mark></g>;
  return <>
    <Row y={16} name="signal" value={8} color={tone.back} /><Row y={52} name="noise" value={2} color={tone.fault} /><Row y={88} name="interference" value={6} color={tone.limit} dash="5 3" />
    <Mark x={12} y={148} anchor="start">Against noise alone</Mark><Mark x={388} y={148} anchor="end" mono>8 ÷ 2 = 4</Mark><Mark x={12} y={176} anchor="start">Against noise and interference</Mark><Mark x={388} y={176} anchor="end" mono>8 ÷ 8 = 1</Mark><Guide d="M12 158H388" color={c.grid} />
  </>;
}

function RatioLadder() {
  return <>
    <Mark x={14} y={24} anchor="start">Multiply the power</Mark><Mark x={386} y={24} anchor="end">Add decibels</Mark>
    {[['× 1', '0 dB'], ['× 10', '10 dB'], ['× 100', '20 dB'], ['× 1,000', '30 dB']].map(([times, db], k) => <g key={db}><Cell x={30} y={44 + 48 * k} w={104} h={30} color={tone.sent}>{times}</Cell><Guide d={`M140 ${59 + 48 * k}H260`} color={c.axis} /><Cell x={266} y={44 + 48 * k} w={104} h={30} color={tone.total}>{db}</Cell>{k < 3 && <><Arrow x1={82} y1={75 + 48 * k} x2={82} y2={91 + 48 * k} color={tone.sent} head={7} /><Mark x={94} y={88 + 48 * k} anchor="start" color={c.muted}>× 10</Mark><Arrow x1={318} y1={75 + 48 * k} x2={318} y2={91 + 48 * k} color={tone.total} head={7} /><Mark x={330} y={88 + 48 * k} anchor="start" color={c.muted}>+ 10</Mark></>}</g>)}
  </>;
}

function DbmScale() {
  const y = dbm => 30 - dbm * 1.7;
  return <>
    <path d={`M170 ${y(0)}V${y(-120)}`} stroke={c.axis} strokeWidth="2.4" />
    {[[0, '1 milliwatt', '0 dBm'], [-30, '1 microwatt', '−30 dBm'], [-60, '1 nanowatt', '−60 dBm'], [-90, '1 picowatt', '−90 dBm'], [-120, '1 femtowatt', '−120 dBm']].map(([dbm, watts, text]) => <g key={dbm}><path d={`M162 ${y(dbm)}H178`} stroke={c.ink} strokeWidth="2.4" /><Mark x={152} y={y(dbm) + 5} anchor="end">{watts}</Mark><Mark x={188} y={y(dbm) + 5} anchor="start" mono>{text}</Mark></g>)}
    <Mark x={284} y={y(-15) + 5} anchor="start" color={c.muted}>1,000 times</Mark><Mark x={284} y={y(-15) + 22} anchor="start" color={c.muted}>less power</Mark><Arrow x1={274} y1={y(-4)} x2={274} y2={y(-26)} color={c.muted} head={7} />
  </>;
}

function AddTwoNoises() {
  const [base, u] = [150, 11];
  return <>
    <path d={`M20 ${base}H380`} stroke={c.axis} strokeWidth="2" /><Bar x={70} base={base} w={52} h={2 * u} color={tone.fault} text="2 pW" /><Bar x={190} base={base} w={52} h={8 * u} color={tone.fault} text="8 pW" /><Bar x={320} base={base} w={52} h={10 * u} color={tone.total} text="10 pW" /><Mark x={130} y={120}>and</Mark><Mark x={255} y={120}>give</Mark>
    <Mark x={70} y={172} mono>−87 dBm</Mark><Mark x={190} y={172} mono>−81 dBm</Mark><Mark x={320} y={172} mono>−80 dBm</Mark><Mark x={200} y={202} color={c.muted}>Add the picowatts. Do not add the dBm.</Mark>
  </>;
}

function PowerLedger() {
  const y = dbm => 34 + (-dbm) * 2.3;
  const Step = ({ x, from, to, color, text }) => <g><rect x={x - 21} y={y(from)} width="42" height={y(to) - y(from)} fill={color} fillOpacity=".28" stroke={color} strokeWidth="1.8" /><Mark x={x} y={(y(from) + y(to)) / 2 + 5} mono>{text}</Mark></g>;
  return <>
    <Mark x={14} y={20} anchor="start">0 dBm sent</Mark><Guide d={`M14 ${y(0)}H150`} color={tone.sent} width={2.4} /><Step x={60} from={0} to={-91.68} color={tone.limit} text="−91.7" /><Step x={130} from={-91.68} to={-111.68} color={tone.fault} text="−20" /><Mark x={60} y={y(-91.68) + 20}>distance</Mark><Mark x={160} y={y(-101) + 4} anchor="start">other loss</Mark>
    <Guide d={`M109 ${y(-111.68)}H388`} color={tone.back} dash="none" width={2.6} /><Mark x={388} y={y(-111.68) - 8} anchor="end" color={tone.back}>arrives at −111.7 dBm</Mark>
    <Guide d={`M190 ${y(-121.01)}H388`} color={tone.limit} width={2.4} /><Mark x={388} y={y(-121.01) + 17} anchor="end">needed: −121.0 dBm</Mark><Span x1={206} y1={y(-111.68) + 1} x2={206} y2={y(-121.01) - 1} color={tone.total} head={5} width={1.8} /><Mark x={216} y={y(-116.35) + 5} anchor="start" color={tone.total}>margin 9.3 dB</Mark>
    <Guide d={`M186 ${y(-127.01)}H216`} color={tone.fault} width={2} />{[[-133.01, -127.01, 'noise figure: + 6 dB', 7], [-127.01, -121.01, 'required SNR: + 6 dB', 1]].map(([from, to, text, drop]) => <g key={text}><Arrow x1={196} y1={y(from) - 1} x2={196} y2={y(to) + 1} color={tone.fault} head={5} width={1.8} /><Mark x={180} y={(y(from) + y(to)) / 2 + drop} anchor="end">{text}</Mark></g>)}
    <Guide d={`M190 ${y(-133.01)}H388`} color={tone.fault} width={2.4} /><Mark x={388} y={y(-133.01) + 17} anchor="end" color={tone.fault}>thermal noise: −133.0 dBm</Mark>
  </>;
}

function SpreadingLoss() {
  return <FigurePlot x={48} y={36} w={332} h={150} xDomain={[0, 8]} yDomain={[80, 115]} xTicks={[0, 1, 2, 4, 8]} yTicks={[80, 90, 100, 110]} xLabel="Distance (km)" yLabel="Loss at 915 MHz (dB)">{(px, py) => <><Curve points={samples(spreadingLossDb, 0.27, 8, 160)} px={px} py={py} tone={tone.limit} width={2.8} />{[1, 2, 4, 8].map(km => <Dot key={km} x={px(km)} y={py(spreadingLossDb(km))} color={tone.limit} />)}<Mark x={px(1) + 10} y={py(spreadingLossDb(1)) + 16} anchor="start" mono>91.7</Mark><Mark x={px(2) + 8} y={py(spreadingLossDb(2)) + 18} anchor="start" mono>97.7</Mark><Mark x={px(4) + 4} y={py(spreadingLossDb(4)) + 22} mono>103.7</Mark><Mark x={px(8)} y={py(spreadingLossDb(8)) + 24} anchor="end" mono>109.7</Mark></>}</FigurePlot>;
}

function NoiseThroughFilter() {
  const Row = ({ y, w, name, power }) => <g><rect x={30} y={y} width="340" height="44" fill={tone.fault} fillOpacity=".1" /><rect x={200 - w / 2} y={y - 6} width={w} height="56" fill={tone.fault} fillOpacity=".34" stroke={tone.limit} strokeWidth="2.2" strokeDasharray="5 4" /><Mark x={200} y={y + 27}>{name}</Mark><Mark x={200} y={y + 70} mono>{power}</Mark></g>;
  return <><Mark x={30} y={22} anchor="start">Noise is spread over every frequency</Mark><Row y={44} w={80} name="12.5 kHz" power="0.050 fW" /><Row y={144} w={160} name="25 kHz" power="0.100 fW" /></>;
}

/* Information and limits */

function MostlyTheSame() {
  const readings = [123, 123, 123, 124, 123, 123, 123, 123, 123, 158, 123, 123];
  const y = cm => 156 - (cm - 118) * 2.4;
  return <>
    <Mark x={14} y={22} anchor="start">Twelve hourly readings (cm)</Mark><path d="M20 156H384" stroke={c.axis} strokeWidth="2" />
    {readings.map((cm, k) => <g key={k}><rect x={24 + 30 * k} y={y(cm)} width="20" height={156 - y(cm)} fill={cm > 130 ? tone.total : c.axis} fillOpacity={cm > 130 ? 0.4 : 0.25} stroke={cm > 130 ? tone.total : c.axis} strokeWidth="1.8" /></g>)}
    <Mark x={304} y={42} color={tone.total}>158</Mark><Mark x={34} y={132} mono>123</Mark><Mark x={130} y={82} color={c.muted}>expected, little news</Mark><Mark x={286} y={66} anchor="end" color={tone.total}>rare, much news</Mark><Mark x={200} y={180} color={c.muted}>Bars start at 118 cm.</Mark>
  </>;
}

function ShortAndLongNames() {
  const Row = ({ y, name, bits, times }) => <g><Mark x={14} y={y + 19} anchor="start">{name}</Mark>{[...bits].map((bit, k) => <Cell key={k} x={148 + 32 * k} y={y} w={28} h={28} color={tone.sent}>{bit}</Cell>)}<Mark x={386} y={y + 19} anchor="end" color={c.muted}>{times}</Mark></g>;
  return <><Mark x={14} y={24} anchor="start">Report</Mark><Mark x={148} y={24} anchor="start">Bits sent</Mark><Mark x={386} y={24} anchor="end">How often</Mark><Row y={40} name="no change" bits="0" times="usual" /><Row y={82} name="small change" bits="10" times="sometimes" /><Row y={124} name="big rise" bits="110" times="rare" /><Row y={166} name="big fall" bits="111" times="rare" /></>;
}

function TwoWayTable() {
  const cells = [[18, 2], [4, 76]];
  return <>
    <Mark x={210} y={22}>What was received, in 100 reports</Mark><Mark x={172} y={48}>rise</Mark><Mark x={256} y={48}>steady</Mark><Mark x={340} y={48}>total</Mark>
    <rect x={126} y={58} width={260} height={48} rx="6" fill={tone.total} fillOpacity=".14" stroke={tone.total} strokeWidth="2.2" />
    {cells.map((row, k) => <g key={k}><Mark x={14} y={88 + 56 * k} anchor="start">{k ? 'steady sent' : 'rise sent'}</Mark>{row.map((n, j) => <Cell key={j} x={136 + 84 * j} y={66 + 56 * k} w={72} h={32} color={k ? c.axis : tone.total}>{n}</Cell>)}<Mark x={340} y={88 + 56 * k} mono>{row[0] + row[1]}</Mark></g>)}
    <Mark x={200} y={196}>Given that a rise was sent:</Mark><Mark x={200} y={218} mono>18 ÷ 20 = 0.9 received as a rise</Mark>
  </>;
}

function HalvingAddsOne() {
  return <>
    <Mark x={14} y={22} anchor="start">Chance</Mark><Mark x={14} y={176} anchor="start">Surprise</Mark>
    {[1, 1 / 2, 1 / 4, 1 / 8].map((p, k) => { const x = 60 + 94 * k; return <g key={p}><rect x={x - 32} y={34} width="64" height="96" fill="none" stroke={c.axis} strokeWidth="1.6" /><rect x={x - 32} y={34 + 96 * (1 - p)} width="64" height={96 * p} fill={tone.sent} fillOpacity=".35" stroke={tone.sent} strokeWidth="1.8" /><Mark x={x} y={150} mono>{['1', '1/2', '1/4', '1/8'][k]}</Mark><Mark x={x} y={200} mono>{k + (k === 1 ? ' bit' : ' bits')}</Mark>{k < 3 && <Arrow x1={x + 36} y1={82} x2={x + 58} y2={82} color={c.muted} head={7} />}</g>; })}
  </>;
}

function InformationSplit() {
  const [x, w, removed] = [20, 360, 0.456];
  return <>
    <Mark x={200} y={24}>Before: 1 bit of uncertainty</Mark><rect x={x} y={36} width={w} height="34" fill={c.axis} fillOpacity=".2" stroke={c.axis} strokeWidth="1.8" />
    <Arrow x1={200} y1={76} x2={200} y2={100} color={c.muted} /><Mark x={212} y={94} anchor="start">look at the received label</Mark>
    <rect x={x} y={110} width={w * removed} height="40" fill={tone.back} fillOpacity=".32" stroke={tone.back} strokeWidth="1.8" /><rect x={x + w * removed} y={110} width={w * (1 - removed)} height="40" fill={tone.fault} fillOpacity=".2" stroke={tone.fault} strokeWidth="1.8" strokeDasharray="5 4" />
    <Mark x={x + w * removed / 2} y={135} mono>0.456</Mark><Mark x={x + w * (1 + removed) / 2} y={135} mono>0.544</Mark><Mark x={x + w * removed / 2} y={172}>learned</Mark><Mark x={x + w * (1 + removed) / 2} y={172}>still unknown</Mark>
  </>;
}

function AverageSurprise() {
  const [base, u] = [186, 46];
  let left = 44;
  return <>
    <Mark x={14} y={20} anchor="start">Surprise (bits)</Mark>{[1, 2, 3].map(b => <g key={b}><Guide d={`M40 ${base - u * b}H384`} color={c.grid} /><Mark x={30} y={base - u * b + 5} mono>{b}</Mark></g>)}
    {[[1 / 2, 1, 'A', '1/2'], [1 / 4, 2, 'B', '1/4'], [1 / 8, 3, 'C', '1/8'], [1 / 8, 3, 'D', '1/8']].map(([p, bits, name, text]) => { const at = left; left += 340 * p; return <g key={name}><rect x={at} y={base - u * bits} width={340 * p} height={u * bits} fill={tone.total} fillOpacity=".22" stroke={tone.total} strokeWidth="1.8" /><Mark x={at + 170 * p} y={base - 12} mono>{show(p * bits, p < 0.2 ? 3 : 2)}</Mark><Mark x={at + 170 * p} y={base + 18}>{name}</Mark><Mark x={at + 170 * p} y={base + 36} color={c.muted} mono>{text}</Mark></g>; })}
    <Mark x={200} y={base + 62}>The four areas add up to 1.75 bits.</Mark>
  </>;
}

function PrefixTree() {
  const Branch = ({ x1, y1, x2, y2, bit }) => <g><path d={`M${x1} ${y1}L${x2} ${y2}`} stroke={c.axis} strokeWidth="2.2" /><Mark x={(x1 + x2) / 2 + (bit === '0' ? -9 : 9)} y={(y1 + y2) / 2} anchor={bit === '0' ? 'end' : 'start'} mono>{bit}</Mark></g>;
  return <>
    <Branch x1={130} y1={24} x2={64} y2={74} bit="0" /><Branch x1={130} y1={24} x2={196} y2={74} bit="1" /><Branch x1={196} y1={74} x2={136} y2={124} bit="0" /><Branch x1={196} y1={74} x2={256} y2={124} bit="1" /><Branch x1={256} y1={124} x2={206} y2={174} bit="0" /><Branch x1={256} y1={124} x2={306} y2={174} bit="1" />
    {[[130, 24], [196, 74], [256, 124]].map(([x, y]) => <Dot key={x} x={x} y={y} color={c.axis} />)}
    {[['A', '0', 64, 74], ['B', '10', 136, 124], ['C', '110', 206, 174], ['D', '111', 306, 174]].map(([name, code, x, y]) => <g key={name}><circle cx={x} cy={y} r="14" fill={c.plot} stroke={tone.sent} strokeWidth="2.4" /><Mark x={x} y={y + 5}>{name}</Mark><Mark x={x} y={y + 34} mono>{code}</Mark></g>)}
  </>;
}

function LevelsUnderNoise() {
  const Row = ({ x, count, noise, name }) => { const levels = evenLevels(count); const y = v => 124 - 52 * v; return <g><Mark x={x} y={22}>{name}</Mark>{levels.map(v => <g key={v}><rect x={x - 38} y={y(v) - 52 * noise} width="76" height={104 * noise} fill={tone.fault} fillOpacity=".24" /><path d={`M${x - 38} ${y(v)}H${x + 38}`} stroke={tone.sent} strokeWidth="3" /></g>)}</g>; };
  return <><Row x={70} count={2} noise={0.28} name="2 levels" /><Row x={200} count={4} noise={0.28} name="4 levels" /><Row x={330} count={8} noise={0.28} name="8 levels" /><Tick x={70} y={242} /><Tick x={200} y={242} /><Cross x={330} y={242} /><Mark x={70} y={266}>clear gaps</Mark><Mark x={200} y={266}>small gaps</Mark><Mark x={330} y={266}>bands overlap</Mark></>;
}

const sinc = x => Math.abs(x) < 1e-9 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x);
function PulsesInSlots() {
  const values = [1, -1, 1, 1];
  const [x0, step, y] = [110, 60, 96];
  return <>
    <path d={`M16 ${y}H384`} stroke={c.axis} strokeWidth="1.6" />{values.map((v, k) => <Trace key={k} value={t => v * sinc((16 + 368 * t - x0 - step * k) / step)} x1={16} x2={384} y={y} a={56} count={240} color={k === 0 ? tone.sent : k === 1 ? tone.back : k === 2 ? tone.total : tone.limit} width={2} dash={k ? ['7 4', '2 4', '9 3 2 3'][k - 1] : undefined} />)}
    {values.map((v, k) => <Dot key={k} x={x0 + step * k} y={y - 56 * v} color={c.ink} />)}<Span x1={x0} y1={178} x2={x0 + step} y2={178} /><Guide d={`M${x0} 100V186M${x0 + step} 156V186`} color={c.muted} /><Mark x={x0 + step / 2} y={204} mono>1 / 2B</Mark><Mark x={200} y={226} color={c.muted}>At each dot, every other pulse is zero.</Mark>
  </>;
}

function RateBounds() {
  return <FigurePlot x={48} y={36} w={332} h={156} xDomain={[0, 25]} yDomain={[0, 100]} xTicks={[0, 5, 12.5, 20, 25]} yTicks={[0, 25, 50, 75, 100]} xLabel="Bandwidth (kHz)" yLabel="Rate (kbit/s)">{(px, py) => <><Curve points={samples(b => rateBounds({ bandwidthKHz: b, snrDb: 6, levels: 4 }).nyquistKbps, 0, 25, 2)} px={px} py={py} tone={tone.sent} width={2.8} dash="7 4" /><Curve points={samples(b => rateBounds({ bandwidthKHz: b, snrDb: 6, levels: 4 }).capacityKbps, 0, 25, 2)} px={px} py={py} tone={tone.limit} width={3} /><Dot x={px(12.5)} y={py(50)} color={tone.sent} open /><Dot x={px(12.5)} y={py(28.96)} color={tone.limit} /><Mark x={px(12)} y={py(50) - 12} anchor="end" mono>50</Mark><Mark x={px(13)} y={py(28.96) + 20} anchor="start" mono>29.0</Mark><Mark x={px(24.5)} y={py(66)} anchor="end">noise limit</Mark><Mark x={px(17.3)} y={py(84)} anchor="end">4 levels, no noise</Mark></>}</FigurePlot>;
}

function EnergyShared() {
  const Row = ({ y, count, name }) => <g><Mark x={20} y={y - 10} anchor="start">{name}</Mark>{Array.from({ length: count }, (_, k) => <rect key={k} x={20 + 360 / count * k} y={y} width={360 / count} height="42" fill={tone.back} fillOpacity=".28" stroke={tone.back} strokeWidth="2" />)}</g>;
  return <><Row y={42} count={4} name="4 bits in this time" /><Row y={128} count={12} name="12 bits in the same time" /><Mark x={65} y={68}>1 share</Mark><Mark x={200} y={196}>Each bit now gets one third of the energy.</Mark></>;
}

export default {
  'from-gauge-to-gateway': [212, Journey],
  'reading-as-bits': [172, ReadingAsBits],
  'receiver-decides': [234, ReceiverDecides],
  'link-chain': [156, FrameOnAir],
  'rounding-a-reading': [194, RoundingAReading],
  'mostly-silent': [234, MostlySilent],
  'noise-and-bandwidth': [246, ReceiverBand],
  'channel-changes': [270, ChannelChanges],
  'two-ratios': [192, TwoRatios],
  'decibel-ledger': [230, RatioLadder],
  'dbm-scale': [250, DbmScale],
  'add-two-noises': [216, AddTwoNoises],
  'thermal-noise-and-budget': [372, PowerLedger],
  'spreading-loss': [240, SpreadingLoss],
  'noise-through-filter': [226, NoiseThroughFilter],
  'uncertainty-before-encoding': [194, MostlyTheSame],
  'short-and-long-names': [210, ShortAndLongNames],
  'probability-and-bits': [232, TwoWayTable],
  'halving-adds-one': [216, HalvingAddsOne],
  'entropy-and-information': [188, InformationSplit],
  'average-surprise': [262, AverageSurprise],
  'prefix-tree': [222, PrefixTree],
  'bandwidth-and-capacity': [246, RateBounds],
  'pulses-in-slots': [240, PulsesInSlots],
  'levels-under-noise': [280, LevelsUnderNoise],
  'energy-shared': [212, EnergyShared],
};
