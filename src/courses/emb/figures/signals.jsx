import React from 'react';
import { Arrow, Box, c, Cross, Device, Label, Tag, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Axis, Bar, levels, Limit, plot, Signal, tone } from './parts.jsx';

const samples = (from, to, count, f) => Array.from({ length: count + 1 }, (_, index) => {
  const value = from + (to - from) * index / count;
  return [value, f(value)];
});

function PullUp() {
  const panel = (x, title, resistor, closed, reads, color) => <g transform={`translate(${x} 0)`}>
    <Label x={62} y={16} weight={700} size={13.5}>{title}</Label>
    <Label x={50} y={42} size={13} tone={c.muted}>3.3 V</Label>
    {resistor ? <>
      <Wire d="M50 48V56M50 92V112" tone={closed ? tone.signal : c.axis} />
      <rect x="42" y="56" width="16" height="36" rx="2" fill={closed ? tone.signal : c.plot} fillOpacity={closed ? 0.25 : 1} stroke={closed ? tone.signal : c.axis} strokeWidth="2" />
      <Label x={66} y={79} anchor="start" size={13} tone={c.muted}>10 kΩ</Label>
    </> : <Label x={50} y={80} size={13} tone={tone.fault}>nothing</Label>}
    <Wire d="M50 112H92" tone={c.axis} />
    <rect x="92" y="98" width="26" height="28" rx="3" fill={color} fillOpacity=".2" stroke={color} strokeWidth="2" />
    <Label x={105} y={117} mono halo="none">{reads}</Label>
    <Wire d={closed ? 'M50 112V166' : 'M50 112V128M50 152V166M50 152L66 132'} tone={closed ? tone.signal : c.axis} width={closed ? 2.6 : 2} />
    <path d="M38 166H62M43 171H57M47 176H53" stroke={c.axis} strokeWidth="2" />
    {closed && <Arrow x1={34} y1={62} x2={34} y2={150} color={tone.signal} />}
    {closed && <Label x={58} y={146} anchor="start" size={13} tone={tone.signal}>0.33 mA</Label>}
  </g>;
  return <>
    {panel(0, 'Released', true, false, '1', tone.store)}
    {panel(134, 'Pressed', true, true, '0', tone.store)}
    {panel(270, 'No pull-up', false, false, '?', tone.fault)}
    <path d="M134 8V206M268 8V206" stroke={c.line} />
    <Label x={66} y={200} size={13}>pin at 3.3 V</Label><Label x={200} y={200} size={13}>pin at 0 V</Label>
    <Label x={334} y={200} size={13} tone={tone.fault}>pin drifts</Label>
  </>;
}

function SwitchBounce() {
  const x = ms => 24 + ms * 42;
  const edges = [[0, 1], [1.4, 0], [1.7, 1], [1.9, 0], [2.3, 1], [3.1, 0], [3.25, 1], [3.4, 0]];
  const reads = ['1', '1', '0', '1', '0', '0', '0', '0', '0'];
  return <>
    <Label x={x(2.4)} y={16} size={13} tone={tone.wait}>contact bounces</Label>
    <Signal edges={edges} end={8.6} x={x} high={32} low={76} />
    <Label x={x(5.8)} y={62} size={13} tone={tone.signal}>pressed and steady</Label>
    <Label x={24} y={104} anchor="start" size={13} tone={c.muted}>one reading every 1 ms</Label>
    {reads.map((value, ms) => <g key={ms}>
      <Label x={x(ms)} y={132} mono tone={ms >= 4 ? tone.cpu : c.muted} weight={ms >= 4 ? 750 : 500}>{value}</Label>
    </g>)}
    <path d={`M${x(3.8)} 140v7H${x(8.2)}v-7`} fill="none" stroke={tone.cpu} strokeWidth="1.8" />
    <Label x={x(6)} y={166} size={13} tone={tone.cpu}>five equal: accept 0</Label>
    <Axis x={x} y={180} ticks={[0, 2, 4, 6, 8]} to={8.6} unit="time (ms)" />
  </>;
}

function AdcSteps() {
  const x = volts => 46 + volts * 96;
  const y = code => 214 - code * 26;
  return <>
    <Label x={46} y={16} anchor="start" size={13} tone={c.muted}>code</Label>
    {[0, 1, 2, 3, 4, 5, 6, 7].map(code => <g key={code}>
      <line x1={x(0)} x2={x(3.6)} y1={y(code)} y2={y(code)} stroke={c.grid} />
      <Label x={34} y={y(code) + 5} anchor="end" size={13} mono weight={500} tone={c.muted}>{code}</Label>
    </g>)}
    <path d={`M${x(0)} ${y(0)}` + [1, 2, 3, 4, 5, 6, 7].map(code => `H${x(code * 0.5)}V${y(code)}`).join('')} fill="none" stroke={tone.hardware} strokeWidth="2.6" />
    {[[0.4, 0], [1.8, 3], [3.5, 7]].map(([volts, code]) => <g key={code}>
      <line x1={x(volts)} x2={x(volts)} y1={y(0)} y2={y(code)} stroke={tone.signal} strokeWidth="2" strokeDasharray="4 3" />
      <circle cx={x(volts)} cy={y(code)} r="5.5" fill={tone.signal} stroke={c.plot} strokeWidth="2" />
    </g>)}
    <Label x={x(0.4) + 6} y={y(0) - 34} size={13} tone={tone.signal}>0.4 V → 0</Label>
    <Label x={x(1.8) + 10} y={y(3) + 22} anchor="start" size={13} tone={tone.signal}>1.8 V → 3</Label>
    <Label x={x(3.5) - 14} y={y(7) - 8} anchor="end" size={13} tone={tone.signal}>3.5 V → 7</Label>
    <Axis x={x} y={222} ticks={[0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5]} to={3.6} unit="input (V)" />
  </>;
}

function SamplingWindow() {
  const x = t => 20 + t * 74;
  const y = v => 150 - v * 104;
  return <>
    <rect x={x(0)} y="30" width={x(2.4) - x(0)} height="120" fill={tone.hardware} fillOpacity=".1" />
    <Label x={x(1.2)} y={22} size={13} tone={tone.hardware}>connected to the input</Label>
    <line x1={x(0)} x2={x(5)} y1={y(1)} y2={y(1)} stroke={tone.signal} strokeWidth="2" strokeDasharray="6 4" />
    <Label x={x(5)} y={y(1) - 8} anchor="end" size={13} tone={tone.signal}>true input voltage</Label>
    <path d={plot([...samples(0, 2.4, 30, t => 1 - Math.exp(-t / 0.4)), [5, 1 - Math.exp(-6)]].map(([t, v]) => [x(t), y(v)]))} fill="none" stroke={tone.store} strokeWidth="2.6" />
    <path d={plot([...samples(0, 2.4, 30, t => 1 - Math.exp(-t / 2)), [5, 1 - Math.exp(-1.2)]].map(([t, v]) => [x(t), y(v)]))} fill="none" stroke={tone.fault} strokeWidth="2.6" />
    <Label x={x(2.5)} y={y(1) + 22} anchor="start" size={13} tone={tone.store}>low resistance: caught up</Label>
    <Label x={x(2.5)} y={y(0.7) + 22} anchor="start" size={13} tone={tone.fault}>high resistance: too low</Label>
    <line x1={x(0)} x2={x(5)} y1="150" y2="150" stroke={c.axis} strokeWidth="1.5" />
    <line x1={x(2.4)} x2={x(2.4)} y1="30" y2="156" stroke={tone.hardware} strokeWidth="2" />
    <Label x={x(2.4)} y={172} size={13} tone={tone.hardware}>window closes: this voltage is converted</Label>
  </>;
}

function AliasTones() {
  const x = ms => 24 + ms * 3.55;
  const y = v => 78 - v * 48;
  const wave = hz => plot(samples(0, 100, 160, ms => Math.cos(2 * Math.PI * hz * ms / 1000)).map(([ms, v]) => [x(ms), y(v)]));
  return <>
    <line x1={x(0)} x2={x(100)} y1={y(0)} y2={y(0)} stroke={c.grid} />
    <path d={wave(40)} fill="none" stroke={tone.signal} strokeWidth="2" />
    <path d={wave(10)} fill="none" stroke={tone.fault} strokeWidth="2.4" strokeDasharray="6 4" />
    {[0, 20, 40, 60, 80, 100].map(ms => <circle key={ms} cx={x(ms)} cy={y(Math.cos(2 * Math.PI * 10 * ms / 1000))} r="6" fill={c.ink} stroke={c.plot} strokeWidth="2" />)}
    <Axis x={x} y={136} ticks={[0, 20, 40, 60, 80, 100]} unit="time (ms)" />
    <path d="M24 194H50" stroke={tone.signal} strokeWidth="2.4" /><Label x={56} y={199} anchor="start" size={13}>real 40 Hz</Label>
    <path d="M142 194H168" stroke={tone.fault} strokeWidth="2.4" strokeDasharray="6 4" /><Label x={174} y={199} anchor="start" size={13}>seen as 10 Hz</Label>
    <circle cx="288" cy="194" r="5" fill={c.ink} /><Label x={299} y={199} anchor="start" size={13}>samples</Label>
  </>;
}

function ToneFolding() {
  const x = hz => 96 + hz * 5.8;
  const row = (y, filtered) => <g>
    <line x1={x(0)} x2={x(50)} y1={y} y2={y} stroke={c.axis} strokeWidth="1.5" />
    <line x1={x(25)} x2={x(25)} y1={y - 62} y2={y} stroke={tone.wait} strokeWidth="2" strokeDasharray="5 4" />
    {filtered && <path d={`M${x(0)} ${y - 52}H${x(14)}L${x(24)} ${y}H${x(0)}Z`} fill={tone.hardware} fillOpacity=".15" stroke={tone.hardware} strokeWidth="1.6" />}
    <path d={`M${x(40)} ${y}V${y - 36}`} stroke={filtered ? c.axis : tone.signal} strokeWidth="5" strokeDasharray={filtered ? '3 3' : undefined} />
    <Label x={x(40)} y={y - 44} size={13} tone={filtered ? c.muted : tone.signal}>40 Hz</Label>
    {filtered ? <Cross x={x(40)} y={y - 16} /> : <>
      <path d={`M${x(10)} ${y}V${y - 36}`} stroke={tone.fault} strokeWidth="5" strokeDasharray="5 3" />
      <Label x={x(10)} y={y - 44} size={13} tone={tone.fault}>false 10 Hz</Label>
      <Arrow x1={x(39)} y1={y - 22} x2={x(11.4)} y2={y - 22} color={tone.fault} dashed="4 3" />
    </>}
  </g>;
  return <>
    <Label x={x(25)} y={16} size={13} tone={tone.wait}>half of 50 Hz</Label>
    {row(84, false)}
    <Label x={8} y={60} anchor="start" size={13}>No filter</Label>
    {row(172, true)}
    <Label x={8} y={142} anchor="start" size={13}>Filter</Label><Label x={8} y={158} anchor="start" size={13}>first</Label>
    <Label x={x(8.5)} y={152} size={13} tone={tone.hardware}>passes</Label>
    <Axis x={x} y={172} ticks={[0, 10, 25, 40, 50]} unit="frequency (Hz)" />
  </>;
}

function DacSteps() {
  const x = t => 24 + t * 44;
  const y = v => 74 - v * 46;
  const held = Array.from({ length: 8 }, (_, index) => Math.round(Math.sin(2 * Math.PI * index / 8) * 4) / 4);
  return <>
    <path d={`M${x(0)} ${y(held[0])}` + held.map((v, index) => `V${y(v)}H${x(index + 1)}`).join('')} fill="none" stroke={tone.hardware} strokeWidth="2.4" />
    <path d={plot(samples(0.5, 8, 80, t => Math.sin(2 * Math.PI * (t - 0.5) / 8)).map(([t, v]) => [x(t), y(v)]))} fill="none" stroke={tone.signal} strokeWidth="2.6" strokeDasharray="6 3" />
    {held.map((v, index) => <circle key={index} cx={x(index)} cy={y(v)} r="4" fill={tone.store} />)}
    <line x1={x(0)} x2={x(8)} y1="132" y2="132" stroke={c.axis} />
    <Label x={x(4)} y={150} size={13} tone={c.muted}>time</Label>
    <circle cx="30" cy="172" r="4" fill={tone.store} /><Label x={40} y={177} anchor="start" size={13}>new code</Label>
    <path d="M122 172H146" stroke={tone.hardware} strokeWidth="2.4" /><Label x={152} y={177} anchor="start" size={13}>held output</Label>
    <path d="M258 172H282" stroke={tone.signal} strokeWidth="2.4" strokeDasharray="6 3" /><Label x={288} y={177} anchor="start" size={13}>after a filter</Label>
  </>;
}

function TimerChain() {
  const wave = (x, y, count, pitch, color) => <path d={`M${x} ${y}` + Array.from({ length: count }, () => `v-14h${pitch / 2}v14h${pitch / 2}`).join('')} fill="none" stroke={color} strokeWidth="2" />;
  return <>
    {wave(8, 104, 8, 7, tone.hardware)}
    <Label x={36} y={124} size={13} tone={tone.hardware}>clock</Label>
    <Arrow x1={68} y1={97} x2={84} y2={97} color={tone.hardware} />
    <Box x={86} y={76} w={82} h={42} lines={['Prescaler', '÷ 4']} tone={tone.hardware} size={13} />
    {wave(178, 104, 2, 22, tone.hardware)}
    <Arrow x1={224} y1={97} x2={238} y2={97} color={tone.hardware} />
    <Box x={240} y={70} w={152} h={54} lines={['Counter', '0 1 2 3 4, 0 1 2 …']} tone={tone.hardware} strong size={13} />
    <Arrow x1={276} y1={68} x2={276} y2={48} color={tone.hardware} />
    <Box x={208} y={8} w={128} h={38} lines={['Compare', 'count below 2?']} tone={tone.hardware} size={13} />
    <Arrow x1={208} y1={27} x2={150} y2={27} color={tone.cpu} />
    <path d="M60 36v-16h16v16h26v-16h16v16h26" fill="none" stroke={tone.cpu} strokeWidth="2.4" />
    <Label x={8} y={33} anchor="start" size={13} tone={tone.cpu}>pin out</Label>
    <Arrow x1={276} y1={126} x2={276} y2={150} color={tone.hardware} />
    <Box x={208} y={152} w={128} h={38} lines={['Capture', 'saves the count']} tone={tone.store} size={13} />
    <Label x={8} y={176} anchor="start" size={13} tone={tone.signal}>pin in</Label>
    <path d="M60 180h30v-16h46" fill="none" stroke={tone.signal} strokeWidth="2.4" />
    <Arrow x1={140} y1={171} x2={206} y2={171} color={tone.signal} />
  </>;
}

function CountStates() {
  const x = tick => 60 + tick * 32;
  const y = count => 112 - count * 18;
  const counts = [0, 1, 2, 3, 4, 0, 1, 2, 3, 4];
  return <>
    <Label x={8} y={66} anchor="start" size={13}>Count</Label>
    {counts.map((count, tick) => <g key={tick}>
      <rect x={x(tick)} y={y(count)} width="32" height={124 - y(count)} fill={count < 2 ? tone.cpu : tone.hardware} fillOpacity={count < 2 ? 0.25 : 0.1} stroke={count < 2 ? tone.cpu : tone.hardware} strokeWidth="1.5" />
      <Label x={x(tick) + 16} y={121} size={13} mono halo="none">{count}</Label>
    </g>)}
    <line x1={x(0)} x2={x(10)} y1={y(1.5)} y2={y(1.5)} stroke={tone.wait} strokeWidth="2" strokeDasharray="6 4" />
    <Label x={52} y={y(1.5) + 5} anchor="end" size={13} tone={tone.wait}>CCR 2</Label>
    <Label x={8} y={160} anchor="start" size={13}>Output</Label>
    <Signal edges={[[0, 1], [2, 0], [5, 1], [7, 0]]} end={10} x={x} high={140} low={168} color={tone.cpu} />
    <path d={`M${x(0) + 2} 180v7H${x(5) - 2}v-7`} fill="none" stroke={c.axis} strokeWidth="1.6" />
    <Label x={x(2.5)} y={204} size={13}>5 counts, 0 to ARR = 4</Label>
    <Label x={x(7.6)} y={204} size={13} tone={tone.cpu}>high for 2 of 5 = 40%</Label>
  </>;
}

function PreloadUpdate() {
  const x = tick => 24 + tick * 17.4;
  const change = 7.5;
  return <>
    {[0, 5, 10, 15, 20].map(tick => <line key={tick} x1={x(tick)} x2={x(tick)} y1="30" y2="176" stroke={c.grid} strokeWidth="1.5" />)}
    <Tag x={24} y={18}>AT ONCE</Tag>
    <Signal edges={[[0, 1], [4, 0], [5, 1], [change, 0], [10, 1], [11, 0], [15, 1], [16, 0]]} end={20} x={x} high={38} low={68} color={tone.cpu} />
    <rect x={x(5)} y="34" width={x(change) - x(5)} height="38" fill={tone.fault} fillOpacity=".18" stroke={tone.fault} strokeDasharray="4 3" />
    <Label x={x(6.25)} y={26} size={13} tone={tone.fault}>odd pulse</Label>
    <Arrow x1={x(change)} y1={98} x2={x(change)} y2={78} color={tone.signal} />
    <Label x={x(change) + 8} y={100} anchor="start" size={13} tone={tone.signal}>new value written: 4 becomes 1</Label>
    <Arrow x1={x(change)} y1={98} x2={x(change)} y2={134} color={tone.signal} />
    <Tag x={24} y={126}>PRELOADED</Tag>
    <Signal edges={[[0, 1], [4, 0], [5, 1], [9, 0], [10, 1], [11, 0], [15, 1], [16, 0]]} end={20} x={x} high={140} low={170} color={tone.cpu} />
    <Label x={x(10)} y={194} size={13}>takes effect here</Label>
    <path d={`M${x(10)} 180V136`} stroke={tone.hardware} strokeWidth="2.4" />
  </>;
}

function BetweenPolls() {
  const x = cycle => 78 + cycle * 3.05;
  const label = (y, text) => <Label x={8} y={y} anchor="start" size={13}>{text}</Label>;
  return <>
    {[0, 32, 64, 96].map(cycle => <g key={cycle}>
      <line x1={x(cycle)} x2={x(cycle)} y1="26" y2="170" stroke={tone.cpu} strokeWidth="1.8" strokeDasharray="3 4" />
      <Label x={x(cycle)} y={18} size={13} tone={tone.cpu}>read</Label>
    </g>)}
    {label(54, 'Pin')}
    <Signal edges={[[0, 0], [36, 1], [43, 0], [52, 1], [59, 0]]} end={100} x={x} high={36} low={60} />
    {label(92, 'Latched')}{label(108, 'flag')}
    <Signal edges={[[0, 0], [36, 1], [64, 0]]} end={100} x={x} high={80} low={104} color={tone.hardware} />
    {label(150, 'Counter')}
    {[[0, 36, '0'], [36, 52, '1'], [52, 100, '2']].map(([from, to, value]) => <Bar key={from} x={x(from)} y={130} w={x(to) - x(from)} h={30} color={tone.hardware} label={value} />)}
    <Axis x={x} y={176} ticks={[0, 32, 64, 96]} to={100} unit="clock cycles" />
  </>;
}

function ExceptionEntry() {
  return <>
    <Arrow x1={96} y1={16} x2={96} y2={44} color={tone.signal} width={2.6} />
    <Label x={104} y={26} anchor="start" size={13} tone={tone.signal}>request</Label>
    <Bar x={8} y={48} w={88} h={34} color={tone.cpu} label="main work" />
    {Array.from({ length: 12 }, (_, index) => <Bar key={index} x={96 + index * 13} y={48} w={13} h={34} color={tone.wait} />)}
    <Bar x={252} y={48} w={140} h={34} color={tone.signal} label="handler runs" />
    <Label x={174} y={102} size={13} tone={tone.wait}>12 cycles = 0.25 µs</Label>
    <Arrow x1={130} y1={110} x2={98} y2={130} color={tone.wait} />
    <Arrow x1={218} y1={110} x2={262} y2={130} color={tone.wait} />
    <Box x={14} y={132} w={168} h={48} lines={['Stack', 'saves the old registers']} tone={tone.store} size={13.5} />
    <Box x={204} y={132} w={184} h={48} lines={['Vector table', 'gives the handler address']} tone={tone.store} size={13.5} />
  </>;
}

function LatencyParts() {
  const x = cycle => 14 + cycle * 2.55;
  return <>
    <Arrow x1={x(0)} y1={22} x2={x(0)} y2={46} color={tone.signal} width={2.6} />
    <Label x={x(0) - 6} y={16} anchor="start" size={13} tone={tone.signal}>request</Label>
    <Arrow x1={x(144)} y1={22} x2={x(144)} y2={46} color={tone.signal} width={2.6} />
    <Label x={x(144) + 6} y={16} anchor="end" size={13} tone={tone.signal}>sample saved</Label>
    <Bar x={x(0)} y={50} w={x(96) - x(0)} h={36} color={tone.wait} label="interrupts blocked: 96" />
    <Bar x={x(96)} y={50} w={x(108) - x(96)} h={36} color={tone.wait} label="12" strong />
    <Bar x={x(108)} y={50} w={x(144) - x(108)} h={36} color={tone.cpu} label="handler: 36" />
    <Label x={x(102)} y={104} size={13} tone={tone.wait}>entry</Label>
    <path d={`M${x(0)} 114v7H${x(144)}v-7`} fill="none" stroke={c.axis} strokeWidth="1.6" />
    <Label x={x(72)} y={142}>144 cycles ÷ 48 MHz = 3 µs</Label>
  </>;
}

function DmaPath() {
  return <>
    <Device kind="chip" x={200} y={34} tone={tone.cpu} />
    <Label x={226} y={32} anchor="start" size={13.5} weight={700}>CPU</Label>
    <Label x={226} y={48} anchor="start" size={13} tone={c.muted}>free for other work</Label>
    <Wire d="M200 56V72H227V89" tone={tone.cpu} dash="5 4" width={1.8} />
    <Label x={192} y={76} anchor="end" size={13} tone={tone.cpu}>sets it up once</Label>
    <Box x={8} y={92} w={70} h={44} lines={['Timer']} tone={tone.hardware} size={13.5} />
    <Arrow x1={78} y1={114} x2={98} y2={114} color={tone.signal} />
    <Box x={100} y={92} w={70} h={44} lines={['ADC']} tone={tone.hardware} size={13.5} />
    <Arrow x1={170} y1={114} x2={190} y2={114} color={tone.signal} />
    <Box x={192} y={92} w={70} h={44} lines={['DMA']} tone={tone.hardware} strong size={13.5} />
    <Arrow x1={262} y1={114} x2={284} y2={114} color={tone.signal} />
    {[0, 1, 2, 3, 4, 5].map(index => <rect key={index} x={288 + index * 17} y="98" width="17" height="32" fill={index < 4 ? tone.signal : c.plot} fillOpacity={index < 4 ? 0.3 : 1} stroke={tone.store} strokeWidth="1.5" />)}
    <Label x={339} y={150} size={13}>SRAM buffer</Label>
    <Label x={43} y={156} size={13} tone={c.muted}>sets the pace</Label>
    <Label x={135} y={156} size={13} tone={c.muted}>measures</Label>
    <Label x={227} y={156} size={13} tone={c.muted}>copies</Label>
  </>;
}

function HalfHandover() {
  const x = ms => 56 + ms * 40.5;
  const half = 2.56;
  return <>
    {[1, 2, 3].map(index => <g key={index}>
      <line x1={x(half * index)} x2={x(half * index)} y1="26" y2="136" stroke={tone.wait} strokeWidth="2" strokeDasharray="5 4" />
      <Label x={x(half * index)} y={18} size={13} tone={tone.wait}>swap</Label>
    </g>)}
    <Label x={8} y={52} anchor="start" size={13}>DMA</Label>
    {['fills A', 'fills B', 'fills A'].map((label, index) => <Bar key={index} x={x(half * index)} y={32} w={half * 40.5} h={32} color={tone.hardware} label={label} />)}
    <Label x={8} y={104} anchor="start" size={13}>CPU</Label>
    <Label x={x(half / 2)} y={105} size={13} tone={c.muted}>no data yet</Label>
    {['reads A', 'reads B'].map((label, index) => <Bar key={label} x={x(half * (index + 1))} y={84} w={2.1 * 40.5} h={32} color={tone.cpu} label={label} />)}
    <path d={`M${x(half + 2.1)} 122v6H${x(half * 2)}v-6`} fill="none" stroke={tone.cpu} strokeWidth="1.6" />
    <Label x={x(half + 2.1) - 4} y={134} anchor="end" size={13} tone={tone.cpu}>0.46 spare</Label>
    <Axis x={x} y={146} ticks={[0, 2.56, 5.12, 7.68]} unit="time (ms)" />
  </>;
}

function StaleCache() {
  const panel = (x, title, cache, memory, action, up) => <g transform={`translate(${x} 0)`}>
    <Label x={92} y={16} weight={700}>{title}</Label>
    <Label x={12} y={49} anchor="start" size={13} tone={tone.cpu}>CPU</Label>
    <Bar x={48} y={28} w={126} h={34} color={tone.cpu} label={'cache: ' + cache} dash={up ? '4 3' : undefined} strong={!up} />
    <Bar x={48} y={114} w={126} h={34} color={tone.store} label={'SRAM: ' + memory} dash={up ? undefined : '4 3'} strong={up} />
    <Label x={12} y={136} anchor="start" size={13} tone={tone.hardware}>DMA</Label>
    {up && <Cross x={166} y={34} size={5} />}
    <Arrow x1={92} y1={up ? 112 : 64} x2={92} y2={up ? 64 : 112} color={tone.signal} width={2.8} />
    <Label x={102} y={93} anchor="start" size={13} tone={tone.signal}>{action}</Label>
  </g>;
  return <>
    {panel(6, 'Sending', 'new', 'old', 'clean', false)}
    {panel(210, 'Receiving', 'old', 'new', 'read again', true)}
    <path d="M200 8V182" stroke={c.line} />
    <Label x={98} y={174} size={13} tone={c.muted}>clean before the DMA reads</Label>
    <Label x={302} y={174} size={13} tone={c.muted}>invalidate, then read</Label>
  </>;
}

function UartByte() {
  const x = bit => 34 + bit * 30;
  const bits = [0, 0, 1, 1, 0, 1, 0, 0, 1, 1];
  const edges = [[0, 1], ...bits.map((bit, index) => [index + 1, bit])];
  return <>
    <rect x={x(2)} y="28" width={x(10) - x(2)} height="72" fill={tone.signal} fillOpacity=".07" />
    <Label x={x(0.5)} y={18} size={13} tone={c.muted}>rest</Label>
    <Label x={x(6)} y={18} size={13} tone={tone.signal}>8 data bits, lowest first</Label>
    <Signal edges={edges} end={11.6} x={x} high={40} low={84} />
    {bits.map((bit, index) => <g key={index}>
      <circle cx={x(index + 1.5)} cy={bit ? 40 : 84} r="4.5" fill={tone.cpu} stroke={c.plot} strokeWidth="1.5" />
      <Label x={x(index + 1.5)} y={118} mono size={13.5} tone={index > 0 && index < 9 ? c.ink : c.muted}>{bit}</Label>
    </g>)}
    <Label x={x(1.5)} y={136} size={13} tone={c.muted}>start</Label>
    <Label x={x(10.5)} y={136} size={13} tone={c.muted}>stop</Label>
    <Label x={x(6)} y={142} size={13}>turn round: 1001 0110 = 0x96</Label>
    <circle cx={x(2.3)} cy="164" r="4.5" fill={tone.cpu} /><Label x={x(2.3) + 11} y={169} anchor="start" size={13} tone={tone.cpu}>the receiver reads near the middle</Label>
  </>;
}

function SpiModes() {
  const panel = (x, y, cpol, cpha) => {
    const px = half => x + 8 + half * 17;
    const edges = [[0, cpol], ...Array.from({ length: 8 }, (_, index) => [index + 1, index % 2 ? cpol : 1 - cpol])];
    const high = y + 34;
    const low = y + 58;
    return <g key={'' + cpol + cpha}>
      <Label x={x + 88} y={y + 18} size={13} weight={700}>{`CPOL ${cpol} · CPHA ${cpha}`}</Label>
      <Signal edges={edges} end={9.4} x={px} high={high} low={low} color={c.axis} width={2.2} />
      {[0, 1, 2, 3].map(index => {
        const at = px(1 + index * 2 + cpha);
        const rising = cpol === cpha;
        return <Arrow key={index} x1={at} y1={rising ? low : high} x2={at} y2={rising ? high - 1 : low + 1} color={tone.cpu} width={3} head={9} />;
      })}
      <Label x={x + 88} y={y + 78} size={13} tone={tone.cpu}>{`${cpha ? 'second' : 'first'} edge, ${cpol === cpha ? 'rising' : 'falling'}`}</Label>
    </g>;
  };
  return <>
    {panel(12, 0, 0, 0)}{panel(212, 0, 0, 1)}{panel(12, 94, 1, 0)}{panel(212, 94, 1, 1)}
    <path d="M200 8V180M12 90H388" stroke={c.line} />
  </>;
}

function OpenDrain() {
  const x = t => 226 + t * 32;
  const y = v => 136 - v * 96;
  return <>
    <Label x={92} y={16} weight={700}>One shared wire</Label>
    <Label x={92} y={36} size={13} tone={c.muted}>supply</Label>
    <Wire d="M92 40V46M92 76V88" /><rect x="84" y="46" width="16" height="30" rx="2" fill={c.plot} stroke={c.axis} strokeWidth="2" />
    <Label x={108} y={66} anchor="start" size={13} tone={c.muted}>pull-up</Label>
    <Wire d="M14 88H176" tone={tone.signal} width={3} />
    {[[44, true, 'pulls low'], [136, false, 'lets go']].map(([px, closed, text]) => <g key={text}>
      <Wire d={closed ? `M${px} 88V138` : `M${px} 88V102M${px} 124V138M${px} 124L${px + 14} 106`} tone={closed ? tone.signal : c.axis} width={closed ? 2.8 : 2} />
      <path d={`M${px - 11} 138H${px + 11}M${px - 6} 143H${px + 6}M${px - 2} 148H${px + 2}`} stroke={c.axis} strokeWidth="2" />
      <Label x={px} y={168} size={13} tone={closed ? tone.signal : c.muted}>{text}</Label>
    </g>)}
    <path d="M200 8V176" stroke={c.line} />
    <Label x={302} y={16} weight={700}>How fast it rises</Label>
    <rect x={x(0)} y={y(0.7)} width={x(5) - x(0)} height={y(0.3) - y(0.7)} fill={tone.wait} fillOpacity=".12" />
    <path d={plot(samples(0, 5, 40, t => 1 - Math.exp(-t / 0.5)).map(([t, v]) => [x(t), y(v)]))} fill="none" stroke={tone.signal} strokeWidth="2.6" />
    <path d={plot(samples(0, 5, 40, t => 1 - Math.exp(-t / 2)).map(([t, v]) => [x(t), y(v)]))} fill="none" stroke={tone.fault} strokeWidth="2.6" />
    <Label x={x(1.6)} y={y(1) - 6} anchor="start" size={13} tone={tone.signal}>short cable</Label>
    <Label x={x(2.4)} y={y(0.42)} anchor="start" size={13} tone={tone.fault}>long cable</Label>
    <line x1={x(0)} x2={x(5)} y1={y(0)} y2={y(0)} stroke={c.axis} strokeWidth="1.5" />
    <Label x={x(2.5)} y={154} size={13} tone={c.muted}>time</Label>
    <Label x={x(2.5)} y={172} size={13} tone={tone.wait}>band: 30% to 70%</Label>
  </>;
}

function I2cWrite() {
  const x = slot => 44 + slot * 29.5;
  const bits = [1, 0, 0, 1, 0, 0, 0, 0, 0];
  const scl = [[0, 1], ...bits.concat(0).flatMap((_, index) => [[index + 1, 0], [index + 1.5, 1]])];
  const sda = [[0, 1], [0.6, 0], ...bits.map((bit, index) => [index + 1.2, bit]), [10.2, 0], [11, 1]];
  const color = index => index === 8 ? tone.hardware : tone.signal;
  return <>
    <Label x={8} y={52} anchor="start" size={13}>SCL</Label>
    <path d={levels(scl, 11.8, x, 34, 58)} fill="none" stroke={c.axis} strokeWidth="2.2" />
    <Label x={8} y={98} anchor="start" size={13}>SDA</Label>
    <Signal edges={sda} end={11.8} x={x} high={80} low={104} />
    <path d={`M${x(9.2)} 104H${x(10.2)}`} stroke={tone.hardware} strokeWidth="5" />
    {bits.map((bit, index) => <g key={index}>
      <circle cx={x(index + 1.75)} cy={bit ? 80 : 104} r="4" fill={tone.cpu} />
      <Label x={x(index + 1.75)} y={128} mono size={13.5} tone={color(index)}>{bit}</Label>
    </g>)}
    <path d={`M${x(1.4)} 136v7H${x(8.1)}v-7`} fill="none" stroke={tone.signal} strokeWidth="1.6" />
    <Label x={x(4.7)} y={160} size={13} tone={tone.signal}>address 0x48</Label>
    <Label x={x(8.6)} y={176} size={13} tone={tone.signal}>write</Label><path d={`M${x(8.75)} 134V162`} stroke={tone.signal} />
    <Label x={x(9.75)} y={150} size={13} tone={tone.hardware}>ACK</Label>
    <rect x={x(0.2)} y="26" width={x(1) - x(0.2)} height="86" fill={tone.signal} fillOpacity=".12" />
    <rect x={x(10.55)} y="26" width={x(11.4) - x(10.55)} height="86" fill={tone.signal} fillOpacity=".12" />
    <Label x={x(0.6)} y={18} size={13} tone={tone.signal}>START</Label><Label x={x(11)} y={18} size={13} tone={tone.signal}>STOP</Label>
  </>;
}

function MaskingLevels() {
  const column = (x, title, note, first) => <g>
    <Label x={x + 92} y={16} weight={700} size={13.5}>{title}</Label><Label x={x + 92} y={33} size={13} tone={c.muted}>{note}</Label>
    {[0, 1, 2, 3].map(priority => {
      const y = 44 + priority * 36;
      const blocked = priority >= first;
      return <g key={priority}>
        <Bar x={x} y={y} w={74} h={26} color={tone.signal} label={'priority ' + priority} />
        {blocked ? <><Wire d={`M${x + 76} ${y + 13}H${x + 106}`} tone={tone.wait} /><Cross x={x + 98} y={y + 13} size={5} /></> : <Arrow x1={x + 76} y1={y + 13} x2={x + 140} y2={y + 13} color={tone.signal} />}
        {blocked && <rect x={x + 108} y={y - 5} width="10" height="36" fill={tone.wait} fillOpacity=".5" stroke={tone.wait} />}
      </g>;
    })}
    <Bar x={x + 142} y={44} w={42} h={134} color={tone.cpu} label="CPU" />
  </g>;
  return <>
    {column(8, 'PRIMASK', 'every core has it', 0)}{column(208, 'BASEPRI = 2', 'larger cores only', 2)}
    <path d="M200 8V182" stroke={c.line} /><Label x={200} y={202} size={13} tone={c.muted}>A smaller number is more urgent.</Label>
  </>;
}

function CounterWrap() {
  const values = [249, 250, 251, 252, 253, 254, 255, 0, 1, 2, 3, 4, 5];
  const x = index => 5 + index * 30;
  return <>
    {values.map((value, index) => {
      const end = value === 250 || value === 4;
      return <Bar key={value} x={x(index)} y={56} w={30} h={34} color={end ? tone.signal : value > 200 ? tone.store : tone.hardware} strong={end} label={value} />;
    })}
    {Array.from({ length: 10 }, (_, hop) => <g key={hop}>
      <path d={`M${x(hop + 1) + 15} 52Q${x(hop + 2)} 34 ${x(hop + 2) + 15} 52`} fill="none" stroke={tone.cpu} strokeWidth="1.8" />
      <Label x={x(hop + 2)} y={32} size={13} mono tone={tone.cpu}>{hop + 1}</Label>
    </g>)}
    <path d={`M${x(7)} 50V112`} stroke={tone.wait} strokeWidth="2.6" strokeDasharray="5 3" />
    <Label x={x(7)} y={128} size={13} tone={tone.wait}>starts again at 0</Label>
    <Label x={x(1) + 15} y={110} size={13} tone={tone.signal}>first edge</Label><Label x={x(11) + 15} y={110} size={13} tone={tone.signal}>second edge</Label>
    <Label x={200} y={158} mono size={14}>4 − 250 + 256 = 10 ticks</Label>
  </>;
}

function SharedLine() {
  const line = (y, name, buffer, value, lost) => <g>
    <Label x={8} y={y + 20} anchor="start" size={13}>{name}</Label>
    {Array.from({ length: 8 }, (_, index) => <Bar key={index} x={92 + index * 37} y={y} w={37} h={30} color={index < 6 ? tone.signal : index === 6 ? lost ? tone.fault : tone.cpu : c.axis} strong={index === 6} label={index < 6 ? buffer : index === 6 ? value : ''} />)}
  </g>;
  return <>
    <path d="M94 26v-6H312v6" fill="none" stroke={tone.signal} strokeWidth="1.6" /><Label x={203} y={14} size={13} tone={tone.signal}>DMA buffer</Label>
    <Label x={332} y={14} size={13} tone={tone.cpu}>CPU’s count</Label>
    {line(30, 'Cache', 'old', '7')}{line(76, 'SRAM', 'new', '3')}
    <Label x={240} y={124} size={13} tone={c.muted}>all of this is one 32-byte line</Label>
    <Arrow x1={240} y1={132} x2={240} y2={164} color={tone.wait} width={2.8} /><Label x={228} y={153} anchor="end" size={13} tone={tone.wait}>invalidate, then read again</Label>
    {line(170, 'Cache', 'new', '3', true)}
    <Label x={392} y={220} anchor="end" size={13} tone={tone.fault}>the 7 is lost</Label>
  </>;
}

export default {
  'masking-levels': [210, MaskingLevels],
  'counter-wrap': [168, CounterWrap],
  'shared-line': [228, SharedLine],
  'emb-gpio-adc-dac': [212, PullUp],
  'switch-bounce': [222, SwitchBounce],
  'adc-steps': [264, AdcSteps],
  'sampling-window': [182, SamplingWindow],
  'alias-tones': [208, AliasTones],
  'tone-folding': [214, ToneFolding],
  'dac-steps': [188, DacSteps],
  'emb-timers-counters-pwm': [196, TimerChain],
  'count-states': [214, CountStates],
  'preload-update': [204, PreloadUpdate],
  'emb-interrupts-polling-latency': [218, BetweenPolls],
  'exception-entry': [190, ExceptionEntry],
  'latency-parts': [154, LatencyParts],
  'emb-dma-zero-copy': [166, DmaPath],
  'half-handover': [188, HalfHandover],
  'stale-cache': [186, StaleCache],
  'emb-buses-uart-spi-i2c': [176, UartByte],
  'spi-modes': [184, SpiModes],
  'open-drain': [180, OpenDrain],
  'i2c-write': [184, I2cWrite],
};
