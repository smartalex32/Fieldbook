import React from 'react';
import {
  Arrow, Box, c, Capacitor, Coil, Curve, Earth, Earthline, FigurePlot, Label, Machine, Mark, Note, Phasor, phases, Pylon, Resistor, samples, Span, Tag, tone, TransformerTank, Wire, Workshop,
} from './parts.jsx';

function RotatingField() {
  const [cx, cy] = [118, 104];
  const at = (deg, r) => [cx + r * Math.cos(deg * Math.PI / 180), cy - r * Math.sin(deg * Math.PI / 180)];
  return <>
    <circle cx={cx} cy={cy} r="86" fill={tone.world} fillOpacity=".12" stroke={tone.world} strokeWidth="2" /><circle cx={cx} cy={cy} r="56" fill={c.plot} stroke={tone.world} strokeWidth="1.6" />
    {[90, 210, 330].map((deg, k) => [deg, deg + 180].map((d, side) => { const [x, y] = at(d, 71); return <g key={d}><circle cx={x} cy={y} r="11" fill={c.plot} stroke={phases[k].color} strokeWidth="2.4" /><Label x={x} y={y + 5} size={13} tone={phases[k].color}>{phases[k].name}</Label></g>; }))}
    <g transform={`rotate(-40 ${cx} ${cy})`}><rect x={cx - 40} y={cy - 12} width="80" height="24" rx="6" fill={tone.voltage} fillOpacity=".2" stroke={tone.voltage} strokeWidth="2" /></g>
    <Mark x={at(40, 29)[0]} y={at(40, 29)[1] + 5}>N</Mark><Mark x={at(220, 29)[0]} y={at(220, 29)[1] + 5}>S</Mark>
    <path d="M150 62A53 53 0 0 0 112 51" fill="none" stroke={tone.current} strokeWidth="2.6" /><path d="M120 45l-9 6 9 7" fill="none" stroke={tone.current} strokeWidth="2.6" />
    <Mark x={222} y={42} anchor="start">stator: fixed coils,</Mark><Mark x={222} y={59} anchor="start">one pair per phase</Mark>
    <Mark x={222} y={94} anchor="start" color={tone.voltage}>rotor: turns inside</Mark>
    <Note x={222} y={128} anchor="start">the coils peak one after</Note><Note x={222} y={145} anchor="start">another, so the field</Note><Note x={222} y={162} anchor="start">sweeps round</Note>
  </>;
}

function Synchronous() {
  return <>
    <Wire d="M52 70H128M204 70H322M52 88V140H322V70" tone={c.ink} width={2.4} /><Machine x={52} y={70} r={20} /><Coil x1={128} x2={204} y={70} />
    <circle cx="322" cy="70" r="5" fill={c.ink} /><circle cx="322" cy="140" r="5" fill={c.ink} />
    <Arrow x1={222} y1={56} x2={284} y2={56} color={tone.current} width={3} /><Mark x={252} y={46} color={tone.current}>current I out</Mark>
    <Mark x={52} y={38} color={tone.voltage}>internal E</Mark><Mark x={166} y={96}>reactance Xₛ</Mark><Arrow x1={344} y1={134} x2={344} y2={76} color={tone.voltage} doubleEnded /><Mark x={352} y={103} anchor="start" color={tone.voltage}>V at</Mark><Mark x={352} y={120} anchor="start" color={tone.voltage}>the bus</Mark>
    <Note x={200} y={166}>field current sets how large E is</Note><Note x={200} y={184}>shaft torque pushes E ahead of V</Note>
  </>;
}

function SlipRace() {
  const dial = (cx, rpm, name, color, end) => <g><circle cx={cx} cy="84" r="50" fill={color} fillOpacity=".1" stroke={color} strokeWidth="2" /><Phasor cx={cx} cy={84} r={42} deg={end} color={color} width={4} /><circle cx={cx} cy="84" r="5" fill={color} /><Mark x={cx} y={154}>{name}</Mark><Mark x={cx} y={172} color={color}>{rpm}</Mark></g>;
  return <>
    {dial(60, '1,800 rev/min', 'magnetic field', tone.voltage, 90)}{dial(180, '1,746 rev/min', 'rotor', tone.current, 68.4)}
    <path d="M180 34A50 50 0 0 1 198.4 37.5" fill="none" stroke={tone.fault} strokeWidth="5" />
    <Mark x={248} y={62} anchor="start">each time the field</Mark><Mark x={248} y={79} anchor="start">turns once, the rotor</Mark><Mark x={248} y={96} anchor="start">falls 3% behind</Mark>
    <Note x={248} y={126} anchor="start">drawn twice as large</Note><Note x={120} y={20}>after one turn of the field</Note>
  </>;
}

function TurnsRatio() {
  const coil = (x, n, color) => Array.from({ length: n }, (_, k) => <path key={k} d={`M${x - 20} ${64 + k * 80 / n}q20 ${80 / n * 0.9} 40 0`} fill="none" stroke={color} strokeWidth="3.4" />);
  return <>
    <path d="M104 36H296V160H104ZM140 66V130H260V66Z" fillRule="evenodd" fill={tone.world} fillOpacity=".3" stroke={tone.world} strokeWidth="1.8" />
    {coil(122, 10, tone.voltage)}{coil(278, 2, tone.active)}
    <Wire d="M102 64H60M102 136H60" tone={tone.voltage} width={2.6} /><Wire d="M298 64H340M298 104H340" tone={tone.active} width={2.6} />
    <Mark x={200} y={94}>shared iron core</Mark><Note x={200} y={112}>carries the field</Note>
    <Mark x={48} y={92}>10 kV</Mark><Mark x={48} y={110} color={tone.current}>57.7 A</Mark><Mark x={354} y={89}>400 V</Mark><Mark x={354} y={132} color={tone.current}>1,443 A</Mark>
    <Note x={122} y={182}>25 times the turns</Note><Note x={278} y={182}>thick wire, few turns</Note>
  </>;
}

function TransformerEquivalent() {
  return <>
    <Wire d="M22 54H66M118 54H128M196 54H262M22 150H262M92 54V74M66 54H118M92 128V150" tone={c.ink} width={2.2} />
    <Resistor x1={128} x2={162} y={54} tone={tone.fault} /><Coil x1={162} x2={202} y={54} turns={3} />
    <rect x="66" y="74" width="52" height="54" rx="5" fill={c.plot} stroke={tone.reactive} strokeWidth="2.2" />
    <Wire d="M262 54V66M262 138V150M302 66V54H380M302 138V150H380" tone={c.ink} width={2.2} />
    {[0, 1, 2, 3].map(k => <g key={k}><path d={`M262 ${66 + k * 18}a9 9 0 0 1 0 18M302 ${66 + k * 18}a9 9 0 0 0 0 18`} fill="none" stroke={tone.voltage} strokeWidth="2.4" /></g>)}
    <Wire d="M279 62V142M285 62V142" tone={tone.world} width={2.4} />
    <Mark x={92} y={97}>core</Mark><Mark x={92} y={114}>branch</Mark><Mark x={142} y={36} color={tone.fault} anchor="middle">heat</Mark><Mark x={196} y={36}>leakage</Mark><Mark x={282} y={36} color={tone.voltage}>ideal ratio</Mark>
    <Note x={92} y={174}>on even at no load</Note><Note x={204} y={96}>grows with</Note><Note x={204} y={113}>load current</Note><Mark x={30} y={106}>in</Mark><Mark x={372} y={106}>out</Mark>
  </>;
}

function TapChanger() {
  const y = k => 46 + k * 22;
  return <>
    {[0, 1, 2, 3, 4].map(k => <g key={k}><path d={`M96 ${y(k) - 11}a11 11 0 0 1 0 22`} fill="none" stroke={tone.voltage} strokeWidth="3" /><path d={`M96 ${y(k)}H138`} stroke={tone.world} strokeWidth="1.8" /><circle cx="142" cy={y(k)} r="4.5" fill={k === 1 ? tone.current : c.plot} stroke={k === 1 ? tone.current : tone.world} strokeWidth="2" /></g>)}
    <Wire d={`M146 ${y(1)}L184 ${y(2)}H214`} tone={tone.current} width={3.4} /><Mark x={64} y={y(2) + 5}>winding</Mark><Mark x={142} y={166}>tap points</Mark><Note x={186} y={68} anchor="middle">contact</Note>
    <FigurePlot x={268} y={42} w={118} h={86} xDomain={[0, 10]} yDomain={[0.94, 1.04]} xTicks={[]} yTicks={[[0.96, '0.96'], [1, '1.00']]} yLabel="Voltage (p.u.)" xLabel="Time">{(px, py) => <>
      <rect x={px(0)} y={py(1.012)} width={px(10) - px(0)} height={py(0.988) - py(1.012)} fill={tone.active} fillOpacity=".22" />
      <path d={`M${px(0)} ${py(1)}H${px(2)}V${py(0.965)}H${px(5)}V${py(0.98)}H${px(7)}V${py(0.995)}H${px(10)}`} fill="none" stroke={tone.voltage} strokeWidth="3" />
    </>}</FigurePlot>
    <Note x={200} y={188}>it waits, then moves one step at a time into the band</Note>
  </>;
}

function ApparentLoading() {
  const x = mva => 24 + mva * 280;
  const [left, base, scale] = [24, 122, 184];
  const [right, top] = [left + 0.9 * scale, base - 0.436 * scale];
  return <>
    <path d={`M${left} ${base}H${right}V${top}Z`} fill={tone.current} fillOpacity=".12" /><Wire d={`M${left} ${base}H${right}`} tone={tone.active} width={4} /><Wire d={`M${right} ${base}V${top}`} tone={tone.reactive} width={4} /><Wire d={`M${left} ${base}L${right} ${top}`} tone={tone.current} width={4} /><Wire d={`M${right - 10} ${base}v-10h10`} tone={tone.world} width={1.4} />
    <Mark x={(left + right) / 2} y={base + 18}>power used 0.90 MW</Mark><Mark x={right + 10} y={(base + top) / 2 + 5} anchor="start" color={tone.reactive}>0.436 Mvar</Mark><Mark x={(left + right) / 2 - 12} y={(base + top) / 2 - 12} anchor="end" color={tone.current}>1.00 MVA</Mark>
    <TransformerTank x={344} y={base} w={48} /><Mark x={390} y={28} anchor="end">0.90 ÷ 0.90 = 1.00 MVA</Mark>
    <rect x={x(0)} y="164" width={x(1.25) - x(0)} height="26" rx="4" fill={tone.world} fillOpacity=".12" stroke={tone.world} strokeWidth="1.6" />
    <rect x={x(0)} y="164" width={x(1) - x(0)} height="26" rx="4" fill={tone.current} fillOpacity=".4" />
    <Wire d={`M${x(1.25)} 156V198`} tone={tone.limit} width={3.4} /><Mark x={x(0.5)} y={182}>load 1.00 MVA</Mark><Mark x={390} y={214} anchor="end" color={tone.limit}>rating 1.25</Mark>
    <Note x={24} y={214} anchor="start">80% of the rating, not 72%</Note>
  </>;
}

function PiLine() {
  return <>
    <Earthline y={92} /><Pylon x={60} y={92} h={80} /><Pylon x={340} y={92} h={80} /><Span x1={82} y1={28} x2={318} y2={28} sag={14} /><Span x1={82} y1={44} x2={318} y2={44} sag={14} />
    {[140, 200, 260].map(x => <Wire key={x} d={`M${x} 60V88`} tone={tone.reactive} width={1.6} dash="3 3" />)}<Note x={200} y={20}>wires and ground act as a capacitor</Note>
    <Wire d="M22 128H134M266 128H378M72 128V136M328 128V136" tone={c.ink} width={2.4} /><Resistor x1={134} x2={196} y={128} tone={tone.fault} /><Coil x1={196} x2={266} y={128} />
    <Capacitor x={72} y1={134} y2={176} tone={tone.reactive} /><Earth x={72} y={176} /><Capacitor x={328} y1={134} y2={176} tone={tone.reactive} /><Earth x={328} y={176} />
    <Mark x={165} y={152} color={tone.fault}>R: heat</Mark><Mark x={232} y={152}>X: field</Mark><Mark x={90} y={180} anchor="start" color={tone.reactive}>half here</Mark><Mark x={310} y={180} anchor="end" color={tone.reactive}>half here</Mark>
    <Mark x={22} y={118} anchor="start">sending</Mark><Mark x={378} y={118} anchor="end">receiving</Mark>
  </>;
}

function DoubleVoltage() {
  const row = (y, kv, amps, loss, heat, n) => <g>
    <Tag y={y - 30}>{kv}</Tag><Wire d={`M16 ${y}H196`} tone={tone.current} width={n} /><Mark x={106} y={y + 22}>{amps}</Mark>
    <rect x="230" y={y - 18} width={heat} height="24" fill={tone.fault} fillOpacity=".4" stroke={tone.fault} strokeWidth="1.6" /><Mark x={236 + heat} y={y} anchor="start">{loss}</Mark>
  </g>;
  return <>
    {row(58, 'AT 10 kV', '57.7 A in each wire', '3.0 kW', 104, 8)}{row(138, 'AT 20 kV', '28.9 A in each wire', '0.75 kW', 26, 4)}
    <Note x={230} y={24} anchor="start">heat in three wires</Note><Note x={200} y={184}>both deliver 1 MVA: half the current, a quarter of the heat</Note>
  </>;
}

function DropAlongLine() {
  return <FigurePlot x={62} y={36} w={316} h={104} xDomain={[0, 1]} yDomain={[9.98, 10.06]} xTicks={[[0, 'station'], [1, 'load']]} yTicks={[[10, '10.00'], [10.04, '10.04']]} yLabel="Line voltage (kV)">{(px, py) => <>
    <Curve points={[[0, 10.0444], [1, 10]]} px={px} py={py} tone={tone.voltage} width={3.4} /><Wire d={`M${px(1)} ${py(10.0444)}H${px(0)}`} tone={tone.world} dash="4 4" width={1.4} />
    <Arrow x1={px(0.9)} y1={py(10.0444)} x2={px(0.9)} y2={py(10.0046)} color={tone.fault} width={2.4} /><Mark x={px(0.87)} y={py(10.032)} anchor="end" color={tone.fault}>drop 44 V, or 0.44%</Mark>
    <Note x={px(0.03)} y={py(9.985)} anchor="start">27 V from R with P, 17 V from X with Q</Note>
  </>}</FigurePlot>;
}

export default {
  'rotating-field': [200, RotatingField], 'electric-machines': [194, Synchronous], 'slip-race': [182, SlipRace],
  'turns-ratio': [192, TurnsRatio], 'power-transformers': [184, TransformerEquivalent], 'tap-changer': [198, TapChanger], 'apparent-loading': [224, ApparentLoading],
  'transmission-lines': [194, PiLine], 'double-voltage': [194, DoubleVoltage], 'drop-along-line': [172, DropAlongLine],
};
