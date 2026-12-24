import React from 'react';
import {
  Arrow, Battery, Blade, Box, Breaker, Busbar, c, Cross, Curve, Earthline, FigurePlot, House, Label, Machine, Mark, Note, Phasor, phases, Pole, Pylon, Region, samples, SolarPanel, Span, Tag, Tick, tone, TransformerSymbol, Wire, Workshop,
} from './parts.jsx';

const wavePath = (x, y, w, h, cycles, from = 0) => 'M' + Array.from({ length: 81 }, (_, k) => `${(x + w * k / 80).toFixed(1)} ${(y - h * Math.sin(from + 2 * Math.PI * cycles * k / 80)).toFixed(1)}`).join('L');

function TwoControls() {
  const row = (y, title, line1, line2, other, own) => <g>
    <Tag y={y - 34}>{title}</Tag><rect x="14" y={y - 22} width="62" height="44" rx="6" fill={tone.active} fillOpacity=".15" stroke={tone.active} strokeWidth="2" /><Mark x={45} y={y + 5}>inverter</Mark>
    {other && <path d={wavePath(100, y, 150, 16, 2)} fill="none" stroke={tone.voltage} strokeWidth="3" />}{own && <path d={wavePath(100, y, 150, 16, 2)} fill="none" stroke={tone.active} strokeWidth="3" />}
    {other && <path d={wavePath(100, y, 150, 9, 2)} fill="none" stroke={tone.current} strokeWidth="2.6" strokeDasharray="6 3" />}
    <Mark x={264} y={y - 4} anchor="start">{line1}</Mark><Note x={264} y={y + 13} anchor="start">{line2}</Note>
  </g>;
  return <>
    {row(56, 'GRID-FOLLOWING', 'needs a wave', 'to push current into', true, false)}{row(156, 'GRID-FORMING', 'makes the wave', 'for others to follow', false, true)}
    <Note x={175} y={92}>solid: grid voltage, dashed: its current</Note><Note x={175} y={192}>its own voltage</Note>
  </>;
}

function CapabilityCircle() {
  const [cx, cy, k] = [54, 170, 2.3];
  return <>
    <path d={`M${cx} ${cy - 60 * k}A${60 * k} ${60 * k} 0 0 1 ${cx + 60 * k} ${cy}L${cx} ${cy}Z`} fill={tone.active} fillOpacity=".1" stroke={tone.limit} strokeWidth="3" />
    <Wire d={`M${cx} 22V${cy}H234`} tone={tone.world} width={1.6} /><Mark x={cx + 6} y={20} anchor="start">reactive (kvar)</Mark><Mark x={240} y={cy + 5} anchor="start">active (kW)</Mark>
    {[[36, 48, tone.voltage], [48, 36, tone.current]].map(([p, q, color]) => <g key={p}><Wire d={`M${cx + p * k} ${cy}V${cy - q * k}H${cx}`} tone={color} dash="4 3" width={1.8} /><circle cx={cx + p * k} cy={cy - q * k} r="5.5" fill={color} /><Mark x={cx + p * k} y={cy + 20}>{p}</Mark><Mark x={cx - 8} y={cy - q * k + 5} anchor="end">{q}</Mark></g>)}
    <Mark x={222} y={62} anchor="start" color={tone.limit}>edge: 60 kVA</Mark><Mark x={222} y={92} anchor="start">At 36 kW, 48 kvar</Mark><Mark x={222} y={109} anchor="start">is still free.</Mark><Mark x={222} y={134} anchor="start">At 48 kW, 36 kvar.</Mark>
  </>;
}

function StandardScopes() {
  return <>
    <Earthline y={112} /><Pylon x={50} y={112} h={88} /><Pylon x={136} y={112} h={88} /><Span x1={74} y1={44} x2={112} y2={44} sag={5} /><TransformerSymbol x={200} y={76} r={14} /><Span x1={160} y1={44} x2={184} y2={72} sag={2} /><Span x1={216} y1={72} x2={253} y2={66} sag={3} />
    <Pole x={264} y={112} h={52} /><Pole x={328} y={112} h={52} /><Span x1={275} y1={66} x2={317} y2={66} sag={4} /><House x={296} y={112} w={26} /><House x={366} y={112} w={30} /><Span x1={339} y1={66} x2={362} y2={84} sag={2} />
    <rect x="10" y="126" width="168" height="72" rx="6" fill={tone.voltage} fillOpacity=".12" stroke={tone.voltage} strokeWidth="1.6" /><rect x="222" y="126" width="168" height="72" rx="6" fill={tone.active} fillOpacity=".14" stroke={tone.active} strokeWidth="1.6" />
    <Mark x={94} y={146}>inverter plant</Mark><Mark x={94} y={163}>connected here:</Mark><Mark x={94} y={186}>start with IEEE 2800</Mark><Mark x={306} y={146}>local unit</Mark><Mark x={306} y={163}>connected here:</Mark><Mark x={306} y={186}>start with IEEE 1547</Mark>
    <Mark x={94} y={16}>transmission</Mark><Mark x={306} y={36}>distribution</Mark>
  </>;
}

function MicrogridBoundary() {
  return <>
    <Region x={128} y={32} w={262} h={146} label="microgrid" tone={tone.active} /><Pylon x={34} y={120} h={74} /><Wire d="M56 72H92M118 72H168" tone={c.ink} width={2.6} /><Blade x1={92} x2={118} y={72} open />
    <Busbar x={168} y1={54} y2={150} /><Wire d="M168 72H214M168 132H214M168 102H324" tone={c.ink} width={2.4} /><SolarPanel x={238} y={70} length={46} tilt={22} /><Battery x={232} y={136} w={34} h={34} level={0.7} /><Workshop x={350} y={114} w={52} />
    <Mark x={104} y={42}>switch</Mark><Mark x={104} y={102}>PCC</Mark><Mark x={34} y={142}>utility</Mark><Mark x={272} y={57} anchor="start">solar 36 kW</Mark><Mark x={258} y={140} anchor="start">battery 44 kW</Mark><Mark x={354} y={79}>load 80</Mark>
    <Note x={200} y={200}>PCC: the one place where Cedar meets the grid</Note>
  </>;
}

function PowerNotEnergy() {
  const tank = (x, title, level, pipe, ok, note1, note2) => <g>
    <Mark x={x} y={20}>{title}</Mark><rect x={x - 50} y="32" width="100" height="76" rx="5" fill={c.plot} stroke={tone.world} strokeWidth="2.4" /><rect x={x - 47} y={105 - 70 * level} width="94" height={70 * level} rx="3" fill={tone.active} fillOpacity=".35" />
    <rect x={x + 50} y={94 - pipe / 2} width="38" height={pipe} fill={tone.active} fillOpacity=".6" stroke={tone.active} strokeWidth="1.4" /><Note x={x} y={132}>{note1}</Note><Note x={x} y={149}>{note2}</Note>{ok ? <Tick x={x + 66} y={60} /> : <Cross x={x + 66} y={60} />}
  </g>;
  return <>{tank(84, 'much energy, thin pipe', 0.9, 5, false, 'lasts all day, but cannot', 'carry 44 kW now')}{tank(284, 'little energy, wide pipe', 0.25, 22, false, 'carries 44 kW now,', 'but not for long')}<Note x={200} y={178}>an island needs both, checked separately</Note></>;
}

function BackToGrid() {
  const steps = [['island runs', 'own reference'], ['compare', 'voltage, speed, angle'], ['close switch', 'only when they match'], ['hand over', 'grid sets the pace']];
  return <>{steps.map(([title, note], k) => <g key={k}><circle cx="28" cy={28 + k * 42} r="13" fill={k === 1 ? tone.limit : tone.active} fillOpacity=".25" stroke={k === 1 ? tone.limit : tone.active} strokeWidth="2" /><Label x={28} y={33 + k * 42}>{k + 1}</Label>{k < 3 && <Arrow x1={28} y1={43 + k * 42} x2={28} y2={57 + k * 42} color={tone.world} />}<Mark x={52} y={26 + k * 42} anchor="start">{title}</Mark><Note x={52} y={43 + k * 42} anchor="start">{note}</Note></g>)}
    <circle cx="310" cy="88" r="52" fill="none" stroke={tone.world} strokeWidth="1.4" /><Phasor cx={310} cy={88} r={50} deg={90} color={tone.voltage} width={3.6} label="grid" gap={14} /><Phasor cx={310} cy={88} r={46} deg={48} color={tone.active} width={3.2} dash="6 3" /><Mark x={356} y={52} anchor="start">island</Mark><path d="M344 62A44 44 0 0 0 322 46" fill="none" stroke={tone.limit} strokeWidth="2.6" /><Note x={310} y={164}>wait until the gap closes</Note>
  </>;
}

function SamplingSpeeds() {
  const row = (y, name, note, step, color) => <g><Mark x={12} y={y - 4} anchor="start">{name}</Mark><Note x={12} y={y + 13} anchor="start">{note}</Note><Wire d={`M150 ${y}H388`} tone={tone.world} width={1.4} />{Array.from({ length: Math.floor(238 / step) + 1 }, (_, k) => <circle key={k} cx={150 + k * step} cy={y} r={step < 8 ? 2.2 : 5} fill={color} />)}</g>;
  return <>
    {row(34, 'PMU', 'many a second', 5, tone.current)}{row(84, 'SCADA', 'every few seconds', 34, tone.voltage)}{row(134, 'smart meter', 'often 15 minutes', 238, tone.active)}
    <Note x={200} y={176}>a dot is one report. Not to one time scale.</Note>
  </>;
}

function MeterFit() {
  const row = (y, name, miss, spread, score, k) => <g><Mark x={12} y={y - 26} anchor="start">{name}</Mark><Wire d={`M40 ${y}H250`} tone={tone.world} width={1.4} /><rect x={70 - 0} y={y - 9} width={spread * k} height="18" fill={tone.voltage} fillOpacity=".22" /><Wire d={`M70 ${y - 14}V${y + 14}`} tone={tone.voltage} width={3} /><circle cx={70 + miss * k} cy={y} r="6" fill={tone.current} /><Mark x={270} y={y - 2} anchor="start">{`miss ${miss}, spread ${spread}`}</Mark><Mark x={270} y={y + 17} anchor="start">{score}</Mark></g>;
  return <>{row(52, 'rough meter (kW)', 4, 8, '(4 ÷ 8)² = 0.25', 18)}{row(122, 'fine meter (kW)', 2, 1, '(2 ÷ 1)² = 4', 18)}<Note x={200} y={166}>bar: expected. dot: reading. The fine meter is the surprise.</Note></>;
}

function CommandLoop() {
  return <>
    <Box x={20} y={24} w={140} h={44} lines={['control room']} tone={tone.voltage} strong /><Box x={240} y={24} w={140} h={44} lines={['switch motor']} tone={tone.active} strong />
    <Arrow x1={162} y1={38} x2={238} y2={38} color={tone.voltage} width={2.8} /><Mark x={200} y={26}>1 open</Mark><Arrow x1={238} y1={58} x2={162} y2={58} color={tone.world} width={2.2} dashed="5 3" /><Mark x={200} y={80}>2 received</Mark>
    <Wire d="M310 70V112" tone={tone.active} width={2.4} /><Wire d="M200 128H290M330 128H384" tone={c.ink} width={2.6} /><Blade x1={290} x2={330} y={128} open /><Mark x={352} y={104}>3 moves</Mark>
    <Arrow x1={286} y1={146} x2={96} y2={146} color={tone.active} width={2.8} /><Arrow x1={90} y1={146} x2={90} y2={72} color={tone.active} width={2.8} /><Mark x={150} y={170}>4 position: open, 12:00:05</Mark>
    <Note x={100} y={100} anchor="start">only this one is proof</Note>
  </>;
}

function StaleReading() {
  const at = s => 60 + s * 16;
  return <>
    <Wire d={`M36 92H384`} tone={tone.world} width={2} />{[[0, '11:59:50'], [10, '12:00:00'], [15, '12:00:05']].map(([s, t], k) => <g key={s}><Wire d={`M${at(s)} 86V98`} tone={tone.world} width={2} /><Mark x={at(s) + (k === 2 ? 14 : k === 1 ? -6 : 0)} y={k === 2 ? 132 : 116} mono color={c.muted}>{t}</Mark></g>)}
    <rect x="36" y="58" width={at(15) - 36} height="14" fill={tone.active} fillOpacity=".35" /><rect x={at(15)} y="58" width={384 - at(15)} height="14" fill={tone.fault} fillOpacity=".25" /><Mark x={164} y={48}>switch closed</Mark><Mark x={344} y={48}>open</Mark>
    <circle cx={at(0)} cy="92" r="7" fill={tone.current} /><Mark x={at(0)} y={22}>flow: 40 kW</Mark><Wire d={`M${at(0)} 28V82`} tone={tone.current} dash="3 3" width={1.8} />
    <Note x={200} y={162}>the reading is true, but about an earlier moment</Note>
  </>;
}

function WhoSolvesWhat() {
  return <>
    <Region x={10} y={28} w={170} h={134} label="upstream solver" tone={tone.voltage} /><Region x={220} y={28} w={170} h={134} label="feeder solver" tone={tone.active} />
    <Pylon x={52} y={116} h={66} /><Pylon x={128} y={116} h={66} /><Span x1={70} y1={66} x2={110} y2={66} sag={5} /><Mark x={95} y={146}>one balanced line</Mark>
    {phases.map((phase, k) => <g key={k}><Wire d={`M242 ${62 + k * 22}H${[372, 330, 290][k]}`} tone={phase.color} dash={phase.dash} width={2.6} /><Mark x={227} y={66 + k * 22} anchor="start" color={phase.color}>{phase.name}</Mark>{[[300, 372], [330], [290]][k].map(x => <circle key={x} cx={x} cy={62 + k * 22} r="5" fill={phase.color} />)}</g>)}
    <Mark x={305} y={146}>three unequal phases</Mark><Arrow x1={182} y1={136} x2={218} y2={136} color={c.ink} doubleEnded /><Note x={200} y={184}>both must describe the same meter</Note>
  </>;
}

function Exchange() {
  return <>
    <Box x={12} y={40} w={104} h={66} lines={['upstream', 'solver']} tone={tone.voltage} strong /><Box x={284} y={40} w={104} h={66} lines={['feeder', 'solver']} tone={tone.active} strong />
    <Arrow x1={120} y1={58} x2={280} y2={58} color={tone.voltage} width={3} /><Mark x={200} y={48} color={tone.voltage}>10 kV, angle 0°</Mark><Arrow x1={280} y1={90} x2={120} y2={90} color={tone.active} width={3} /><Mark x={200} y={80}>0.40 MW, 0.10 Mvar</Mark>
    <Box x={110} y={136} w={180} h={36} lines={['time coordinator']} tone={tone.world} /><Wire d="M64 108V154H108M336 108V154H292" tone={tone.world} dash="4 4" width={1.8} />
    <Mark x={200} y={24}>at one meter</Mark><Note x={200} y={194}>power into the feeder is power out of the upstream bus</Note>
  </>;
}

function HoldStep() {
  const real = t => t < 0.27 ? 0.4 : 0.8;
  return <FigurePlot x={52} y={36} w={330} h={120} xDomain={[0, 0.75]} yDomain={[0, 1]} xTicks={[0, 0.25, 0.5, 0.75].map(v => [v, v.toFixed(2)])} yTicks={[0, 0.4, 0.8]} yLabel="Feeder import (MW)" xLabel="Time (s)">{(px, py) => <>
    <rect x={px(0.27)} y={py(0.8)} width={px(0.5) - px(0.27)} height={py(0.4) - py(0.8)} fill={tone.fault} fillOpacity=".3" />
    <path d={`M${px(0)} ${py(0.4)}H${px(0.27)}V${py(0.8)}H${px(0.75)}`} fill="none" stroke={tone.active} strokeWidth="3.4" /><path d={`M${px(0)} ${py(0.4)}H${px(0.5)}V${py(0.8)}H${px(0.75)}`} fill="none" stroke={tone.voltage} strokeWidth="2.6" strokeDasharray="7 4" />
    <Mark x={px(0.385)} y={py(0.56)}>missed</Mark><Mark x={px(0.27)} y={py(0.88)} color={tone.active}>real jump</Mark><Mark x={px(0.4)} y={py(0.26)} color={tone.voltage}>value still held upstream</Mark>
  </>}</FigurePlot>;
}

export default {
  'two-controls': [204, TwoControls], 'capability-circle': [200, CapabilityCircle], 'standard-scopes': [208, StandardScopes],
  'microgrid-boundary': [210, MicrogridBoundary], 'power-not-energy': [188, PowerNotEnergy], 'back-to-grid': [186, BackToGrid],
  'sampling-speeds': [186, SamplingSpeeds], 'meter-fit': [176, MeterFit], 'smart-grid-observability': [182, CommandLoop], 'stale-reading': [172, StaleReading],
  'who-solves-what': [194, WhoSolvesWhat], 'grid-cosimulation': [204, Exchange], 'hold-step': [202, HoldStep],
};
