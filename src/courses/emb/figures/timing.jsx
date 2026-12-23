import React from 'react';
import { Arrow, Box, c, Cross, Device, Label, Tag, Tracks, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Axis, Bar, Limit, plot, Signal, tone } from './parts.jsx';

function DifferentialPair() {
  const x = t => 92 + t * 29;
  const spike = [[0, 0], [2.7, 0], [2.9, 1], [3.1, 0], [10, 0]];
  const noisy = (base, sign) => {
    const bits = [[0, 0], [2, 1], [4, 0], [6, 1], [9, 0]];
    const level = t => bits.findLast(([from]) => from <= t)[1];
    const times = [0, 2, 2, 2.7, 2.9, 3.1, 4, 4, 6, 6, 9, 9, 10];
    return times.map((t, index) => {
      const bit = level(times[index + 1] === t ? t - 0.01 : t);
      const noise = spike.find(([at]) => at === t)?.[1] ?? 0;
      return [x(t), base - sign * bit * 13 - noise * 15];
    });
  };
  return <>
    {[[70, 'Pump'], [200, 'River'], [330, 'Valve']].map(([px, name]) => <g key={name}>
      <Bar x={px - 34} y={8} w={68} h={28} color={tone.cpu} label={name} />
      <Wire d={`M${px - 8} 36V62M${px + 8} 36V80`} tone={c.axis} />
      <circle cx={px - 8} cy="62" r="3.5" fill={tone.signal} /><circle cx={px + 8} cy="80" r="3.5" fill={tone.store} />
    </g>)}
    <path d="M28 62H372" stroke={tone.signal} strokeWidth="2.6" /><path d="M28 80H372" stroke={tone.store} strokeWidth="2.6" />
    {[28, 372].map(px => <rect key={px} x={px - 6} y="62" width="12" height="18" fill={c.plot} stroke={c.ink} strokeWidth="2" />)}
    <Label x={28} y={100} size={13} tone={c.muted} anchor="middle">end</Label><Label x={372} y={100} size={13} tone={c.muted}>end</Label>
    <Label x={8} y={138} anchor="start" size={13} tone={tone.signal}>CANH</Label>
    <path d={plot(noisy(142, 1))} fill="none" stroke={tone.signal} strokeWidth="2.2" />
    <Label x={8} y={168} anchor="start" size={13} tone={tone.store}>CANL</Label>
    <path d={plot(noisy(158, -1))} fill="none" stroke={tone.store} strokeWidth="2.2" />
    <Label x={x(2.9)} y={106} size={13} tone={tone.fault}>noise hits both</Label>
    <Label x={8} y={212} anchor="start" size={13}>Difference</Label>
    <Signal edges={[[0, 0], [2, 1], [4, 0], [6, 1], [9, 0]]} end={10} x={x} high={190} low={214} color={c.ink} />
    <Label x={x(3)} y={232} size={13}>0</Label><Label x={x(5)} y={232} size={13}>1</Label><Label x={x(7.5)} y={232} size={13}>0</Label>
  </>;
}

function Arbitration() {
  const x = bit => 82 + bit * 28;
  const ids = [[0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0], [0, 0, 1, 0, 1]];
  const row = (y, bits, color, name) => <g>
    <Label x={8} y={y + 18} anchor="start" size={13} tone={color}>{name}</Label>
    <Signal edges={bits.map((bit, index) => [index, bit])} end={bits.length} x={x} high={y} low={y + 26} color={color} />
    {bits.map((bit, index) => <Label key={index} x={x(index + 0.5)} y={y + 45} size={13} mono tone={color}>{bit}</Label>)}
  </g>;
  return <>
    <rect x={x(4)} y="24" width="28" height="196" fill={tone.wait} fillOpacity=".16" stroke={tone.wait} strokeWidth="1.8" />
    <Label x={x(4.5)} y={18} size={13} tone={tone.wait}>first difference: bit 6</Label>
    {row(32, ids[0], tone.signal, '0x120')}
    {row(96, ids[1], tone.cpu, '0x160')}
    <Cross x={x(5) + 14} y={109} />
    <Label x={x(5) + 28} y={114} anchor="start" size={13} tone={tone.fault}>sent 1, heard 0: stops</Label>
    {row(160, ids[0], c.ink, 'Bus')}
  </>;
}

function CanWait() {
  const x = ms => 14 + ms * 236;
  return <>
    <Arrow x1={x(0)} y1={24} x2={x(0)} y2={46} color={tone.signal} width={2.6} />
    <Label x={x(0) - 6} y={18} anchor="start" size={13} tone={tone.signal}>report ready</Label>
    <Bar x={x(0)} y={48} w={x(0.3) - x(0)} h={40} color={tone.wait} label="0.30" />
    <Bar x={x(0.3)} y={48} w={x(0.55) - x(0.3)} h={40} color={tone.wait} label="0.25" strong />
    <Bar x={x(0.55)} y={48} w={x(0.83) - x(0.55)} h={40} color={tone.signal} label="0.28" />
    <Bar x={x(0.83)} y={48} w={x(1.5) - x(0.83)} h={40} color={c.axis} label="0.67 left" dash="4 3" />
    <Limit x={x(1.5)} top={26} bottom={98} label="limit" />
    {[[0.15, 'frame', 'on the bus'], [0.425, 'more', 'urgent'], [0.69, 'our', 'report'], [1.165, 'sampling, computing', 'and moving the part']].map(([ms, a, b]) => <g key={a}>
      <Label x={x(ms)} y={108} size={13} tone={c.muted}>{a}</Label><Label x={x(ms)} y={124} size={13} tone={c.muted}>{b}</Label>
    </g>)}
    <Axis x={x} y={138} ticks={[0, 0.5, 1, 1.5]} unit="time (ms)" />
  </>;
}

function ControlLoop() {
  return <>
    <path d="M62 60H338V170H62Z" fill="none" stroke={c.axis} strokeWidth="2" />
    <Arrow x1={104} y1={60} x2={134} y2={60} color={tone.signal} width={3} />
    <Arrow x1={242} y1={60} x2={272} y2={60} color={tone.signal} width={3} />
    <Arrow x1={338} y1={92} x2={338} y2={140} color={tone.signal} width={3} />
    <Arrow x1={272} y1={170} x2={242} y2={170} color={tone.signal} width={3} />
    <Arrow x1={62} y1={140} x2={62} y2={90} color={tone.signal} width={3} />
    <Box x={8} y={34} w={96} h={54} lines={['Sensor', 'measures']} tone={tone.signal} />
    <Box x={136} y={34} w={106} h={54} lines={['Controller', 'decides']} tone={tone.cpu} />
    <Box x={274} y={34} w={118} h={54} lines={['CAN bus', 'may have to wait']} tone={tone.wait} />
    <Box x={274} y={142} w={118} h={54} lines={['Valve', 'takes time to turn']} tone={tone.hardware} />
    <Box x={8} y={142} w={232} h={54} lines={['Pressure in the pipe', 'changes, and is measured again']} tone={tone.signal} />
    <Label x={330} y={112} anchor="end" size={13} tone={c.muted}>Value too old, or not believable?</Label>
    <Label x={330} y={129} anchor="end" size={13} tone={c.muted}>Go to the safe position.</Label>
    <Label x={200} y={18}>Every step uses up part of the time limit</Label>
  </>;
}

function BlockedLoop() {
  const x = ms => 14 + ms * 1.34;
  return <>
    <Limit x={x(250)} top={26} bottom={170} label="valve limit" />
    <Tag y={24}>WAITS FOR THE LOG</Tag>
    <Bar x={x(0)} y={34} w={24} h={34} color={tone.cpu} label="V" />
    <Bar x={x(0) + 24} y={34} w={346} h={34} color={tone.fault} label="log does not answer: the loop is stuck here" dash="5 3" />
    <Label x={x(0)} y={88} anchor="start" size={13} tone={tone.fault}>The valve is never checked again.</Label>
    <Tag y={118}>TAKES SHORT TURNS</Tag>
    {Array.from({ length: 7 }, (_, index) => <g key={index}>
      <Bar x={x(0) + index * 46} y={128} w={24} h={34} color={tone.cpu} label="V" strong={index === 6} />
      <Bar x={x(0) + index * 46 + 24} y={128} w={22} h={34} color={tone.store} label="L" />
    </g>)}
    <Label x={x(0) + 288} y={182} size={13} tone={tone.cpu}>closes the valve</Label>
    <Label x={14} y={182} anchor="start" size={13} tone={c.muted}>V checks the valve, L tries the log</Label>
  </>;
}

function ValveStates() {
  const state = (x, y, name, sub) => <g>
    <ellipse cx={x} cy={y} rx="62" ry="28" fill={tone.cpu} fillOpacity=".14" stroke={tone.cpu} strokeWidth="2" />
    <Label x={x} y={y} halo="none">{name}</Label><Label x={x} y={y + 16} size={13} weight={500} halo="none">{sub}</Label>
  </g>;
  return <>
    {state(72, 50, 'Idle', 'output off')}
    {state(328, 50, 'Open', 'output on')}
    {state(200, 158, 'AwaitingClose', 'output off')}
    <Arrow x1={136} y1={50} x2={264} y2={50} color={tone.signal} width={2.4} />
    <Label x={200} y={42} size={13} tone={tone.signal}>test requested</Label>
    <Arrow x1={306} y1={78} x2={248} y2={136} color={tone.wait} width={2.4} />
    <Label x={290} y={114} anchor="start" size={13} tone={tone.wait}>time is up</Label>
    <Arrow x1={152} y1={136} x2={94} y2={80} color={tone.signal} width={2.4} />
    <Label x={110} y={114} anchor="end" size={13} tone={tone.signal}>sensor says</Label>
    <Label x={110} y={130} anchor="end" size={13} tone={tone.signal}>closed</Label>
  </>;
}

function RingBuffer() {
  const names = ['', '', '17', '18', '19', '20', '', ''];
  const centre = [200, 112];
  const at = (index, r) => { const a = (index * 45 - 90 + 22.5) * Math.PI / 180; return [centre[0] + r * Math.cos(a), centre[1] + r * Math.sin(a)]; };
  return <>
    <circle cx={centre[0]} cy={centre[1]} r="62" fill="none" stroke={c.grid} strokeWidth="26" />
    {names.map((name, index) => {
      const [x, y] = at(index, 62);
      return <g key={index}>
        <circle cx={x} cy={y} r="19" fill={c.plot} />
        <circle cx={x} cy={y} r="19" fill={tone.store} fillOpacity={name ? 0.3 : 0} stroke={name ? tone.store : c.axis} strokeWidth="1.8" strokeDasharray={name ? undefined : '4 3'} />
        {name && <Label x={x} y={y + 5} mono size={13} halo="none">{name}</Label>}
      </g>;
    })}
    <path d="M192 96a14 14 0 1 1-8 22" fill="none" stroke={c.muted} strokeWidth="1.8" /><path d="M184 118l-2 9 9-3" fill="none" stroke={c.muted} strokeWidth="1.8" />
    <Arrow x1={322} y1={at(2, 0)[1] + 57} x2={274} y2={at(2, 62)[1] + 11} color={tone.cpu} width={2.6} />
    <Label x={326} y={170} anchor="start" size={13} tone={tone.cpu}>read next</Label>
    <Label x={326} y={186} anchor="start" size={13} tone={c.muted}>main loop</Label>
    <Arrow x1={84} y1={76} x2={120} y2={86} color={tone.signal} width={2.6} />
    <Label x={8} y={64} anchor="start" size={13} tone={tone.signal}>write next</Label>
    <Label x={8} y={80} anchor="start" size={13} tone={c.muted}>interrupt</Label>
    <Label x={200} y={214} size={13}>four samples waiting, four places free</Label>
  </>;
}

function HalSeam() {
  return <>
    <Label x={66} y={18} size={13} tone={c.muted}>inputs</Label><Label x={344} y={18} size={13} tone={c.muted}>answer</Label>
    <Bar x={8} y={30} w={116} h={28} color={tone.signal} label="time: 245 ms" />
    <Bar x={8} y={64} w={116} h={28} color={tone.signal} label="fault: no" />
    <Arrow x1={126} y1={61} x2={148} y2={61} color={tone.signal} />
    <Box x={150} y={34} w={116} h={54} lines={['Step function', 'decides only']} tone={tone.cpu} strong size={13.5} />
    <Arrow x1={266} y1={61} x2={290} y2={61} color={tone.cpu} />
    <Bar x={292} y={46} w={100} h={30} color={tone.cpu} label="close valve" />
    <path d="M8 112H392" stroke={c.ink} strokeWidth="2" strokeDasharray="7 5" />
    <Label x={200} y={132} size={13}>HAL: the only part that touches hardware</Label>
    <Device kind="chip" x={104} y={166} tone={tone.hardware} label="Real pins and clock" size={13} />
    <Device kind="laptop" x={296} y={166} tone={tone.store} label="Pretend pins and clock" size={13} />
    <Label x={104} y={218} size={13} tone={c.muted}>on the board</Label><Label x={296} y={218} size={13} tone={c.muted}>in a desktop test</Label>
  </>;
}

function DeadlineValue() {
  const panel = (x, title, path, note, color) => <g transform={`translate(${x} 0)`}>
    <Label x={60} y={16} weight={700}>{title}</Label>
    <path d="M10 30V122H116" fill="none" stroke={c.axis} strokeWidth="1.6" />
    <line x1="62" x2="62" y1="30" y2="150" stroke={tone.fault} strokeWidth="2" strokeDasharray="5 4" />
    <path d={path} fill="none" stroke={tone.cpu} strokeWidth="3" />
    <Label x={60} y={168} size={13} tone={color}>{note[0]}</Label><Label x={60} y={184} size={13} tone={color}>{note[1]}</Label>
  </g>;
  return <>
    {panel(8, 'Hard', 'M10 44H62V146H112', ['late breaks', 'the guarantee'], tone.fault)}
    {panel(140, 'Firm', 'M10 44H62V122H112', ['late result', 'is thrown away'], c.muted)}
    {panel(272, 'Soft', 'M10 44H62C80 46 92 86 112 108', ['late is still', 'worth something'], c.muted)}
    <Label x={200} y={208} size={13} tone={c.muted}>height: value of the result · across: finishing time</Label>
  </>;
}

function JobTimes() {
  const x = ms => 24 + (ms - 19) * 29.5;
  return <>
    <Arrow x1={x(20)} y1={84} x2={x(20)} y2={52} color={tone.signal} width={2.6} />
    <Arrow x1={x(30)} y1={84} x2={x(30)} y2={52} color={tone.signal} width={2.6} />
    <Label x={x(20) - 6} y={44} anchor="start" size={13} tone={tone.signal}>released</Label>
    <Label x={x(30)} y={44} size={13} tone={tone.signal}>next one</Label>
    <Limit x={x(27)} top={52} bottom={92} label="deadline" />
    <Bar x={x(20)} y={60} w={x(22) - x(20)} h={26} color={tone.wait} dash="4 3" label="waits" />
    <Bar x={x(22)} y={60} w={x(25) - x(22)} h={26} color={tone.cpu} label="runs" />
    <Axis x={x} y={92} ticks={[20, 22, 25, 27, 30]} from={19} to={31} />
    <path d={`M${x(20)} 126v7H${x(27)}v-7`} fill="none" stroke={tone.fault} strokeWidth="1.6" />
    <Label x={x(23.5)} y={151} size={13} tone={tone.fault}>relative deadline 7 ms</Label>
    <path d={`M${x(20)} 164v7H${x(30)}v-7`} fill="none" stroke={tone.signal} strokeWidth="1.6" />
    <Label x={x(25)} y={189} size={13} tone={tone.signal}>period 10 ms</Label>
  </>;
}

function TaskStates() {
  return <>
    <Box x={8} y={34} w={108} h={50} lines={['Ready', 'waits its turn']} tone={tone.wait} />
    <Box x={284} y={34} w={108} h={50} lines={['Running', 'has the CPU']} tone={tone.cpu} strong />
    <Box x={132} y={138} w={136} h={50} lines={['Blocked', 'waits for an event']} tone={tone.store} />
    <Arrow x1={118} y1={48} x2={282} y2={48} color={tone.cpu} width={2.4} />
    <Label x={200} y={40} size={13}>most urgent: starts</Label>
    <Arrow x1={282} y1={72} x2={118} y2={72} color={tone.wait} width={2.4} />
    <Label x={200} y={90} size={13}>preempted</Label>
    <Arrow x1={338} y1={86} x2={270} y2={156} color={tone.store} width={2.4} />
    <Label x={318} y={124} anchor="start" size={13}>asks to</Label><Label x={318} y={140} anchor="start" size={13}>wait</Label>
    <Arrow x1={130} y1={156} x2={62} y2={86} color={tone.signal} width={2.4} />
    <Label x={82} y={124} anchor="end" size={13}>event</Label><Label x={82} y={140} anchor="end" size={13}>arrives</Label>
  </>;
}

function HandoffTools() {
  return <>
    <Tag y={18}>QUEUE · passes values</Tag>
    <Bar x={8} y={28} w={58} h={32} color={tone.signal} label="ISR" />
    <Arrow x1={68} y1={44} x2={94} y2={44} color={tone.signal} />
    {['', '19', '18', '17'].map((value, index) => value ? <Bar key={index} x={98 + index * 44} y={28} w={42} h={32} color={tone.store} label={value} />
      : <rect key={index} x="98" y="28" width="42" height="32" fill="none" stroke={c.axis} strokeDasharray="4 3" />)}
    <Arrow x1={276} y1={44} x2={304} y2={44} color={tone.store} />
    <Bar x={306} y={28} w={86} h={32} color={tone.cpu} label="gets 17" />
    <Tag y={92}>SEMAPHORE · passes a count</Tag>
    <Bar x={8} y={102} w={82} h={32} color={tone.hardware} label="block full" />
    <Arrow x1={92} y1={118} x2={150} y2={118} color={tone.hardware} />
    <Label x={122} y={110} size={13} tone={tone.hardware}>+1</Label>
    <Bar x={154} y={102} w={64} h={32} color={tone.store} label="2" />
    <Arrow x1={220} y1={118} x2={304} y2={118} color={tone.cpu} />
    <Label x={262} y={110} size={13} tone={tone.cpu}>−1</Label>
    <Bar x={306} y={102} w={86} h={32} color={tone.cpu} label="uses one" />
    <Tag y={166}>MUTEX · one owner at a time</Tag>
    <Bar x={8} y={176} w={82} h={32} color={tone.store} label="Logger" />
    <Arrow x1={92} y1={192} x2={150} y2={192} color={tone.store} />
    <Label x={122} y={184} size={13} tone={tone.store}>holds</Label>
    <Bar x={154} y={176} w={64} h={32} color={tone.hardware} label="bus" />
    <Arrow x1={304} y1={192} x2={222} y2={192} color={tone.wait} dashed="4 4" />
    <Label x={262} y={184} size={13} tone={tone.wait}>waits</Label>
    <Bar x={306} y={176} w={86} h={32} color={tone.signal} label="Sampler" />
  </>;
}

function ProcessorShare() {
  const cells = (x, y, total, busy, color, name) => <g>
    <Label x={x} y={y - 8} anchor="start" size={13}>{name}</Label>
    {Array.from({ length: total }, (_, index) => <rect key={index} x={x + index * 24} y={y} width="24" height="28" fill={index < busy ? color : c.plot} fillOpacity={index < busy ? 0.3 : 1} stroke={index < busy ? color : c.axis} strokeWidth="1.4" />)}
  </g>;
  const w = share => share * 384;
  return <>
    {cells(8, 28, 5, 2, tone.signal, 'A: 2 of every 5 ms')}
    {cells(216, 28, 7, 4, tone.cpu, 'B: 4 of every 7 ms')}
    <Arrow x1={68} y1={62} x2={84} y2={88} color={tone.signal} /><Arrow x1={296} y1={62} x2={272} y2={88} color={tone.cpu} />
    <Bar x={8} y={92} w={w(0.4)} h={38} color={tone.signal} label="40%" />
    <Bar x={8 + w(0.4)} y={92} w={w(4 / 7)} h={38} color={tone.cpu} label="57.1%" />
    <rect x={8 + w(0.9714)} y="92" width={w(0.0286)} height="38" fill="none" stroke={c.axis} strokeDasharray="3 3" />
    <Label x={8} y={152} anchor="start" size={13} tone={c.muted}>all of the processor’s time</Label>
    <Label x={392} y={152} anchor="end" size={13} tone={c.muted}>2.9% free</Label>
    <Label x={200} y={176}>U = 0.40 + 0.571 = 0.971</Label>
  </>;
}

function WhoRunsNext() {
  const x = ms => 58 + ms * 32;
  const row = (y, name, spans, miss) => <g>
    <Label x={8} y={y + 20} anchor="start" size={14} weight={700}>{name}</Label>
    {spans.map(([from, to, task, late]) => <Bar key={from} x={x(from)} y={y} w={x(to) - x(from)} h={30} color={task === 'A' ? tone.signal : tone.cpu} label={from === 6 ? '' : task} dash={late ? '4 3' : undefined} />)}
    <line x1={x(7)} x2={x(7)} y1={y - 8} y2={y + 36} stroke={miss ? tone.fault : tone.cpu} strokeWidth="2.4" strokeDasharray="5 3" />
    {miss && <Cross x={x(7.5)} y={y + 46} size={5} />}
  </g>;
  return <>
    <Arrow x1={x(5)} y1={24} x2={x(5)} y2={44} color={c.ink} width={2.4} />
    <Label x={x(5)} y={16} size={13}>decide at 5 ms</Label>
    <Label x={x(7)} y={36} anchor="start" size={13} tone={tone.cpu}>B is due at 7</Label>
    {row(50, 'RM', [[0, 2, 'A'], [2, 5, 'B'], [5, 7, 'A'], [7, 8, 'B', true]], true)}
    <Label x={x(6.7)} y={101} anchor="end" size={13} tone={tone.fault}>A has the shorter period. B is late.</Label>
    {row(124, 'EDF', [[0, 2, 'A'], [2, 6, 'B'], [6, 8, 'A']], false)}
    <Label x={x(6.5)} y={144} size={13} halo="none">A</Label>
    <Label x={x(6.7)} y={175} anchor="end" size={13} tone={c.muted}>B is due first. Both are on time.</Label>
    <Axis x={x} y={188} ticks={[0, 2, 5, 7, 10]} unit="time (ms)" />
  </>;
}

function BoundZones() {
  const x = share => 14 + share * 3.05;
  return <>
    <Label x={x(78.3)} y={16} size={13}>our tasks: 78.3%</Label>
    <Arrow x1={x(78.3)} y1={22} x2={x(78.3)} y2={46} color={c.ink} width={2.4} />
    <Label x={14} y={40} anchor="start" size={13} weight={700}>RM, three tasks</Label>
    <Bar x={x(0)} y={50} w={x(78) - x(0)} h={34} color={tone.hardware} label="up to 78.0%: always on time" />
    <Bar x={x(78)} y={50} w={x(100) - x(78)} h={34} color={tone.wait} label="unsure" />
    <Bar x={x(100)} y={50} w={x(124) - x(100)} h={34} color={tone.fault} label="too much" />
    <Label x={14} y={112} anchor="start" size={13} weight={700}>EDF</Label>
    <Bar x={x(0)} y={122} w={x(100) - x(0)} h={34} color={tone.hardware} label="up to 100%: always on time" />
    <Bar x={x(100)} y={122} w={x(124) - x(100)} h={34} color={tone.fault} label="too much" />
    <Axis x={x} y={164} ticks={[0, 25, 50, 75, 100]} to={124} unit="processor time needed (%)" />
  </>;
}

function MeasuredAndBound() {
  const x = us => 14 + us * 1.84;
  return <>
    <Limit x={x(180)} top={46} bottom={100} label="budget 180" color={tone.cpu} />
    {[[70, 78], [71, 90], [70, 66], [72, 78]].map(([us, y], index) => <circle key={index} cx={x(us)} cy={y} r="6" fill={tone.store} fillOpacity=".75" stroke={c.plot} />)}
    <circle cx={x(160)} cy="78" r="7" fill={tone.fault} stroke={c.plot} />
    <Label x={x(66)} y={52} anchor="end" size={13} tone={tone.store}>four usual runs</Label>
    <Label x={x(155)} y={82} anchor="end" size={13} tone={tone.fault}>slow run, 160</Label>
    <line x1={x(88.6)} x2={x(88.6)} y1="34" y2="100" stroke={c.muted} strokeWidth="2" strokeDasharray="3 3" />
    <Label x={x(88.6)} y={26} size={13} tone={c.muted}>average 88.6</Label>
    <Axis x={x} y={100} ticks={[0, 50, 100, 150, 200]} unit="running time (µs)" />
    <Label x={200} y={164} size={13}>Not yet measured does not mean impossible.</Label>
  </>;
}

function ReleaseWindow() {
  return <>
    <Label x={200} y={14} size={13} tone={c.muted}>vertical marks: a job is released</Label>
    <Tracks x={34} y={34} w={352} domain={[0, 25]} ticks={[0, 5, 10, 15, 20, 25]} unit="time (ms)" rowHeight={26} gap={16} limit={{ at: 25, label: 'C is due' }} tracks={[
      { label: 'A', spans: [0, 5, 10, 15].map(from => ({ from, to: from + 2, tone: tone.signal })), marks: [0, 5, 10, 15, 20].map(at => ({ at, tone: tone.signal })) },
      { label: 'B', spans: [{ from: 2, to: 3, tone: tone.cpu }, { from: 12, to: 13, tone: tone.cpu }], marks: [0, 10, 20].map(at => ({ at, tone: tone.cpu })) },
      { label: 'C', spans: [[3, 5], [7, 10], [13, 15], [17, 18]].map(([from, to]) => ({ from, to, tone: tone.store })), marks: [{ at: 0, tone: tone.store }] },
    ]} />
    <path d="M34 204v7H287v-7" fill="none" stroke={tone.store} strokeWidth="1.8" />
    <Label x={160} y={230} size={13} tone={tone.store}>18 ms = 8 (C) + 4 × 2 (A) + 2 × 1 (B)</Label>
  </>;
}

function BlockingTerm() {
  const x = ms => 14 + ms * 14.4;
  const row = (y, parts) => {
    let from = 0;
    return parts.map(([ms, label, color]) => {
      const left = from;
      from += ms;
      return <Bar key={label} x={x(left)} y={y} w={ms * 14.4} h={34} color={color} label={label} />;
    });
  };
  return <>
    <Limit x={x(25)} top={26} bottom={150} label="due" />
    <Tag x={14} y={24}>WITH A AND B</Tag>
    {row(32, [[8, 'own 8', tone.store], [8, 'A 8', tone.signal], [2, 'B 2', tone.cpu]])}
    <Label x={x(18) + 8} y={54} anchor="start" size={13}>18 ms</Label>
    <Tag x={14} y={98}>WITH A LOCK HELD FOR 1 ms</Tag>
    {row(106, [[1, '1', tone.wait], [8, 'own 8 ', tone.store], [8, 'A 8 ', tone.signal], [2, 'B 2 ', tone.cpu]])}
    <Label x={x(19) + 8} y={128} anchor="start" size={13}>19 ms</Label>
    <Axis x={x} y={152} ticks={[0, 5, 10, 15, 20, 25]} unit="response time of C (ms)" />
  </>;
}

function InversionTraces() {
  const x = ms => 14 + ms * 39;
  const row = (y, title, spans, wait) => <g>
    <Tag x={14} y={y - 8}>{title}</Tag>
    {spans.map(([from, to, name, color]) => <Bar key={from} x={x(from)} y={y} w={x(to) - x(from)} h={32} color={color} label={name} />)}
    <Bar x={x(1)} y={y + 40} w={x(wait) - x(1)} h={24} color={tone.wait} dash="5 3" label={`sampler waits ${wait - 1} ms`} />
  </g>;
  const log = tone.store;
  return <>
    {row(28, 'WITHOUT INHERITANCE', [[0, 1, 'log', log], [1, 5, 'filter', tone.cpu], [5, 8, 'logger', log], [8, 9, 'S', tone.signal]], 8)}
    {row(126, 'WITH INHERITANCE', [[0, 1, 'log', log], [1, 4, 'logger', log], [4, 5, 'S', tone.signal], [5, 9, 'filter', tone.cpu]], 4)}
    <Axis x={x} y={202} ticks={[0, 1, 4, 5, 8, 9]} to={9.5} unit="time (ms) · S is the sampler" />
  </>;
}

function InheritOrCeiling() {
  const panel = (px, title, path, asks, note) => <g transform={`translate(${px} 0)`}>
    <Label x={92} y={16} weight={700}>{title}</Label>
    {[['high', 42], ['middle', 76], ['low', 110]].map(([name, y]) => <g key={name}>
      <line x1="50" x2="180" y1={y} y2={y} stroke={c.grid} strokeWidth="1.5" />
      <Label x={44} y={y + 5} anchor="end" size={13} tone={c.muted}>{name}</Label>
    </g>)}
    <path d={path} fill="none" stroke={tone.store} strokeWidth="3" />
    <path d="M70 118V130M156 118V130" stroke={c.axis} strokeWidth="1.8" />
    <Label x={70} y={146} size={13}>takes lock</Label><Label x={156} y={146} size={13}>frees</Label>
    {asks && <><path d="M112 34V126" stroke={tone.signal} strokeWidth="2" strokeDasharray="4 3" /><Label x={112} y={164} size={13} tone={tone.signal}>sampler asks</Label></>}
    <Label x={92} y={184} size={13} tone={c.muted}>{note}</Label>
  </g>;
  return <>
    {panel(8, 'Inheritance', 'M50 110H112V42H156V110H180', true, 'raised when someone waits')}
    {panel(212, 'Immediate ceiling', 'M50 110H70V42H156V110H180', false, 'raised at once')}
    <path d="M202 8V188" stroke={c.line} />
  </>;
}

function JitterSqueeze() {
  const x = ms => 66 + ms * 14.6;
  return <>
    <Label x={8} y={48} anchor="start" size={13}>Ideal</Label>
    <Label x={8} y={106} anchor="start" size={13}>Actual</Label>
    {[56, 114].map(y => <line key={y} x1={x(0)} x2={x(22)} y1={y} y2={y} stroke={c.axis} strokeWidth="1.5" />)}
    {[0, 10, 20].map(ms => <Arrow key={ms} x1={x(ms)} y1={56} x2={x(ms)} y2={28} color={c.axis} width={2.2} />)}
    <rect x={x(3)} y="80" width={x(11) - x(3)} height="34" fill={tone.wait} fillOpacity=".18" stroke={tone.wait} strokeWidth="1.6" />
    <Label x={x(6.5)} y={102} size={13} tone={tone.wait}>8 ms window</Label>
    {[3, 10, 20].map(ms => <Arrow key={ms} x1={x(ms)} y1={114} x2={x(ms)} y2={74} color={tone.signal} width={2.8} />)}
    <Arrow x1={x(0)} y1={68} x2={x(3)} y2={68} color={tone.fault} />
    <Label x={x(3) + 8} y={72} anchor="start" size={13} tone={tone.fault}>3 ms late</Label>
    <Axis x={x} y={122} ticks={[0, 3, 10, 20]} to={22} unit="time (ms)" />
    <Label x={200} y={184} size={13}>Two releases fall inside the window instead of one.</Label>
  </>;
}

export default {
  'differential-pair': [240, DifferentialPair],
  'emb-can-bus-sensors-actuators': [224, Arbitration],
  'can-wait': [182, CanWait],
  'control-loop': [204, ControlLoop],
  'emb-bare-metal-firmware-arch': [194, BlockedLoop],
  'valve-states': [194, ValveStates],
  'ring-buffer': [222, RingBuffer],
  'hal-seam': [226, HalSeam],
  'emb-rtos-real-time-taxonomy': [216, DeadlineValue],
  'job-times': [198, JobTimes],
  'task-states': [196, TaskStates],
  'handoff-tools': [216, HandoffTools],
  'processor-share': [186, ProcessorShare],
  'emb-scheduling-rm-edf': [232, WhoRunsNext],
  'bound-zones': [208, BoundZones],
  'measured-and-bound': [174, MeasuredAndBound],
  'emb-wcet-schedulability': [238, ReleaseWindow],
  'blocking-term': [196, BlockingTerm],
  'emb-priority-inversion-jitter': [246, InversionTraces],
  'inherit-or-ceiling': [192, InheritOrCeiling],
  'jitter-squeeze': [192, JitterSqueeze],
};
