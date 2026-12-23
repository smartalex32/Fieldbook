import React from 'react';
import { Arrow, Box, c, Cross, Device, Label, Region, Tag, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Axis, Bar, Limit, plot, Signal, tone } from './parts.jsx';

function SafeValve() {
  const panel = (x, title, on) => <g transform={`translate(${x} 0)`}>
    <Label x={92} y={16} weight={700}>{title}</Label>
    <Bar x={6} y={34} w={54} h={34} color={tone.cpu} label="chip" dash={on ? undefined : '4 3'} />
    <Wire d="M60 51H104" tone={on ? tone.signal : c.axis} dash={on ? undefined : '4 4'} />
    <Wire d="M82 51V62M82 86V94" tone={c.axis} /><rect x="76" y="62" width="12" height="24" fill={c.plot} stroke={on ? c.axis : tone.hardware} strokeWidth="2" />
    <path d="M72 94H92M76 99H88" stroke={c.axis} strokeWidth="2" />
    <Label x={68} y={80} anchor="end" size={13} tone={on ? c.muted : tone.hardware}>holds 0</Label>
    <Bar x={104} y={34} w={62} h={34} color={on ? tone.signal : c.axis} label={on ? 'driver on' : 'off'} dash={on ? undefined : '4 3'} size={on ? 13 : 13} />
    <Wire d="M135 68V104" tone={on ? tone.signal : c.axis} dash={on ? undefined : '4 4'} />
    <rect x="124" y={on ? 104 : 129} width="22" height="26" rx="2" fill={on ? tone.signal : tone.hardware} fillOpacity=".4" stroke={on ? tone.signal : tone.hardware} strokeWidth="2" />
    <path d={on ? 'M112 104l6 3-8 4 8 4-8 4 8 4' : 'M112 104l6 5-8 6 8 6-8 6 8 6'} fill="none" stroke={c.axis} strokeWidth="2" />
    <path d="M6 132H122M148 132H178M6 154H178" stroke={c.ink} strokeWidth="2.4" />
    <Arrow x1={12} y1={143} x2={on ? 172 : 112} y2={143} color={tone.store} width={2.8} />
    <Label x={92} y={176} size={13} tone={on ? c.muted : tone.hardware}>{on ? 'current lifts the gate' : 'the spring shuts the gate'}</Label>
  </g>;
  return <>{panel(8, 'Normal, open', true)}{panel(208, 'Chip in reset', false)}<path d="M200 8V182" stroke={c.line} /></>;
}

function FaultTree() {
  const causes = [[66, 'Command', 'stuck on', 'time limit'], [200, 'Driver', 'failed on', 'second switch'], [334, 'Valve', 'jammed open', 'sensor + alarm']];
  return <>
    <Bar x={88} y={8} w={224} h={34} color={tone.fault} label="Water flows when it should not" strong />
    <Wire d="M200 42V56M66 92V76H334V92M200 70V92" tone={c.axis} />
    <circle cx="200" cy="66" r="14" fill={c.plot} stroke={c.axis} strokeWidth="2" /><Label x={200} y={71} size={13} halo="none">or</Label>
    {causes.map(([x, a, b, guard]) => <g key={a}>
      <Box x={x - 58} y={92} w={116} h={46} lines={[a, b]} tone={tone.fault} size={13.5} />
      <Arrow x1={x} y1={164} x2={x} y2={142} color={tone.hardware} />
      <Bar x={x - 58} y={166} w={116} h={30} color={tone.hardware} label={guard} />
    </g>)}
    <Label x={200} y={218} size={13} tone={tone.hardware}>each cause has its own protection</Label>
  </>;
}

function WatchdogWindow() {
  const x = ms => 20 + ms * 2.75;
  return <>
    <Bar x={x(0)} y={34} w={x(70) - x(0)} h={46} color={tone.fault} label="too early: reset" dash="5 3" />
    <Bar x={x(70)} y={34} w={x(120) - x(70)} h={46} color={tone.hardware} label="" />
    <Limit x={x(120)} top={30} bottom={92} label="too late: reset" />
    <Label x={x(74)} y={24} anchor="end" size={13} tone={c.muted}>last refresh at 0</Label>
    <rect x={x(78)} y="42" width={x(102) - x(78)} height="30" rx="3" fill={tone.cpu} fillOpacity=".35" stroke={tone.cpu} strokeWidth="2" />
    <Label x={x(90)} y={62} size={13} halo="none">refresh</Label>
    <Axis x={x} y={92} ticks={[0, 70, 90, 120]} to={132} unit="time since the last refresh (ms)" />
    <Bar x={34} y={150} w={126} h={30} color={tone.signal} label="new sample?" />
    <Tick x={176} y={164} tone={c.ink} />
    <Bar x={196} y={150} w={126} h={30} color={tone.signal} label="valve checked?" />
    <Tick x={338} y={164} tone={c.ink} />
    <Label x={200} y={204} size={13} tone={tone.cpu}>Only two yes answers allow the refresh.</Label>
  </>;
}

function Brownout() {
  const x = t => 74 + t * 31.5;
  const y = v => 92 - (v - 2) * 44;
  const volts = [[0, 3.3], [2, 3.3], [2.8, 2.3], [3.8, 2.2], [4.8, 3.3], [10, 3.3]];
  return <>
    <Label x={8} y={y(3.3) + 5} anchor="start" size={13}>Supply</Label>
    <line x1={x(0)} x2={x(10)} y1={y(2.7)} y2={y(2.7)} stroke={tone.wait} strokeWidth="2" strokeDasharray="5 4" />
    <Label x={x(10)} y={y(2.7) + 18} anchor="end" size={13} tone={tone.wait}>lowest safe voltage</Label>
    <path d={plot(volts.map(([t, v]) => [x(t), y(v)]))} fill="none" stroke={tone.signal} strokeWidth="2.8" />
    <path d={`M${x(2.48)} 24V176M${x(4.25)} 24V176`} stroke={c.grid} strokeWidth="1.6" />
    <Label x={8} y={128} anchor="start" size={13}>Chip</Label>
    <Bar x={x(0)} y={108} w={x(2.48) - x(0)} h={30} color={tone.cpu} label="runs" />
    <Bar x={x(2.48)} y={108} w={x(4.25) - x(2.48)} h={30} color={tone.fault} label="reset" />
    <Bar x={x(4.25)} y={108} w={x(7) - x(4.25)} h={30} color={tone.wait} label="checks" />
    <Bar x={x(7)} y={108} w={x(10) - x(7)} h={30} color={tone.cpu} label="runs" />
    <Label x={8} y={168} anchor="start" size={13}>Output</Label>
    <Bar x={x(0)} y={148} w={x(2.48) - x(0)} h={30} color={tone.signal} label="on" />
    <Bar x={x(2.48)} y={148} w={x(7) - x(2.48)} h={30} color={tone.hardware} label="held safe" />
    <Bar x={x(7)} y={148} w={x(10) - x(7)} h={30} color={tone.hardware} label="off until asked" />
    <Label x={x(5)} y={200} size={13} tone={c.muted}>time</Label>
  </>;
}

function SleepDepths() {
  const states = [['Run', 1, 1, 1, 70], ['Sleep', 0, 1, 1, 44], ['Stop', 0, 0, 1, 18], ['Standby', 0, 0, 0, 7]];
  return <>
    {states.map(([name, ...rest], index) => {
      const x = 66 + index * 84;
      const current = rest[3];
      return <g key={name}>
        <Label x={x + 38} y={16} weight={700} size={13.5}>{name}</Label>
        {['CPU', 'clocks', 'SRAM'].map((part, row) => <Bar key={part} x={x} y={26 + row * 32} w={76} h={28}
          color={rest[row] ? [tone.cpu, tone.hardware, tone.store][row] : c.axis} label={rest[row] ? part : 'off'} dash={rest[row] ? undefined : '4 3'} />)}
        <rect x={x + 18} y={204 - current} width="40" height={current} fill={tone.signal} fillOpacity=".45" stroke={tone.signal} strokeWidth="1.6" />
      </g>;
    })}
    <Label x={8} y={62} anchor="start" size={13} tone={c.muted}>What</Label><Label x={8} y={78} anchor="start" size={13} tone={c.muted}>stays on</Label>
    <Label x={8} y={176} anchor="start" size={13} tone={tone.signal}>Current</Label>
    <path d="M66 204H394" stroke={c.axis} strokeWidth="1.5" />
    <Arrow x1={72} y1={220} x2={390} y2={220} color={tone.wait} width={2.4} />
    <Label x={230} y={240} size={13} tone={tone.wait}>longer to wake up</Label>
  </>;
}

function ChargeProfile() {
  const bar = charge => charge * 22;
  return <>
    <path d="M44 26V122H392" fill="none" stroke={c.axis} strokeWidth="1.6" />
    <rect x="50" y="34" width="88" height="88" fill={tone.signal} fillOpacity=".3" stroke={tone.signal} strokeWidth="2" />
    <rect x="138" y="104" width="44" height="18" fill={tone.cpu} fillOpacity=".35" stroke={tone.cpu} strokeWidth="2" />
    <path d="M182 120H212M232 120H390" stroke={tone.wait} strokeWidth="3.4" />
    <path d="M214 112l8 16M224 112l8 16" stroke={c.ink} strokeWidth="2" />
    <Label x={36} y={39} anchor="end" size={13} mono tone={c.muted}>60</Label><Label x={36} y={109} anchor="end" size={13} mono tone={c.muted}>12</Label>
    <Label x={6} y={16} anchor="start" size={13} tone={c.muted}>mA</Label>
    <Label x={94} y={74} size={13} halo="none">radio</Label><Label x={144} y={96} anchor="start" size={13}>measure</Label><Label x={312} y={108} size={13}>sleep, 0.010 mA</Label>
    {[[90, '0.20 s'], [162, '0.10 s'], [312, '59.70 s']].map(([x, text]) => <Label key={text} x={x} y={140} size={13} mono tone={c.muted}>{text}</Label>)}
    <Tag x={8} y={172}>CHARGE EACH MINUTE = CURRENT × TIME</Tag>
    {[['radio', 12, '12', tone.signal], ['measure', 1.2, '1.2', tone.cpu], ['sleep', 0.597, '0.597', tone.wait]].map(([name, charge, text, color], index) => <g key={name}>
      <Label x={62} y={196 + index * 24} anchor="end" size={13}>{name}</Label>
      <rect x="70" y={184 + index * 24} width={bar(charge)} height="16" fill={color} fillOpacity=".4" stroke={color} strokeWidth="1.6" />
      <Label x={70 + bar(charge) + 6} y={197 + index * 24} anchor="start" size={13} mono>{text}</Label>
    </g>)}
    <Label x={390} y={245} anchor="end" size={13} tone={c.muted}>in mA·s, 13.797 in total</Label>
  </>;
}

function WinterBalance() {
  const months = [5, 9, 16, 22, 27, 30, 29, 24, 17, 10, 5, 4];
  const x = index => 42 + index * 29;
  const y = value => 140 - value * 3.7;
  return <>
    <Label x={6} y={16} anchor="start" size={13} tone={c.muted}>mAh a day from the panel</Label>
    {[0, 10, 20, 30].map(value => <g key={value}><line x1="42" x2="390" y1={y(value)} y2={y(value)} stroke={c.grid} /><Label x={34} y={y(value) + 5} anchor="end" size={13} mono weight={500} tone={c.muted}>{value}</Label></g>)}
    {months.map((value, index) => {
      const color = value < 5.5 ? tone.fault : tone.hardware;
      return <g key={index}>
        <rect x={x(index) + 4} y={y(value)} width="21" height={y(0) - y(value)} fill={color} fillOpacity=".35" stroke={color} strokeWidth="1.6" />
        <Label x={x(index) + 14.5} y={158} size={13} mono tone={value < 5.5 ? tone.fault : c.muted}>{'JFMAMJJASOND'[index]}</Label>
      </g>;
    })}
    <line x1="42" x2="390" y1={y(5.5)} y2={y(5.5)} stroke={tone.signal} strokeWidth="2.6" strokeDasharray="6 4" />
    <path d="M60 184H86" stroke={tone.signal} strokeWidth="2.6" strokeDasharray="6 4" />
    <Label x={92} y={189} anchor="start" size={13} tone={tone.signal}>the node uses 5.5</Label>
    <Label x={390} y={189} anchor="end" size={13} tone={tone.fault}>battery drains here</Label>
  </>;
}

function SilAndHil() {
  return <>
    <Region x={6} y={24} w={388} h={94} label="Software-in-the-loop: one desktop computer" tone={c.axis} />
    <Region x={6} y={148} w={388} h={102} label="Hardware-in-the-loop: a test bench" tone={c.axis} />
    <Box x={20} y={50} w={104} h={48} lines={['Sensor, clock', 'simulated']} tone={tone.store} dash="5 3" size={13} />
    <Box x={148} y={50} w={104} h={48} lines={['Firmware', 'real logic']} tone={tone.cpu} strong size={13.5} />
    <Box x={276} y={50} w={104} h={48} lines={['Result', 'right answer?']} tone={tone.signal} size={13.5} />
    <Arrow x1={124} y1={74} x2={146} y2={74} color={c.axis} /><Arrow x1={252} y1={74} x2={274} y2={74} color={c.axis} />
    <Box x={20} y={176} w={104} h={58} lines={['Signal source', 'real voltage']} tone={tone.signal} size={13} />
    <Device kind="chip" x={200} y={198} tone={tone.cpu} label="real board" size={13} />
    <Box x={276} y={176} w={104} h={58} lines={['Analyser', 'fast enough?']} tone={tone.signal} size={13.5} />
    <Arrow x1={124} y1={198} x2={176} y2={198} color={tone.signal} width={2.6} /><Arrow x1={224} y1={198} x2={274} y2={198} color={tone.signal} width={2.6} />
  </>;
}

function MarkerTrace() {
  const x = us => 74 + us * 3.4;
  return <>
    <Limit x={x(70)} top={26} bottom={150} label="limit 70 µs" />
    <Label x={8} y={52} anchor="start" size={13}>Ready</Label>
    <Signal edges={[[-3, 0], [0, 1]]} end={92} x={x} high={36} low={60} />
    <Label x={8} y={94} anchor="start" size={13}>Handler</Label>
    <Signal edges={[[-3, 0], [41.2, 1], [45.8, 0]]} end={92} x={x} high={78} low={102} color={tone.cpu} />
    <Label x={8} y={136} anchor="start" size={13}>Saved</Label>
    <Signal edges={[[-3, 0], [83, 1]]} end={92} x={x} high={120} low={144} color={tone.store} />
    <Arrow x1={x(1)} y1={90} x2={x(40)} y2={90} color={tone.wait} /><Label x={x(20)} y={84} size={13} tone={tone.wait}>41.2 waiting</Label>
    <Label x={x(47)} y={94} anchor="start" size={13} tone={tone.cpu}>4.6</Label>
    <Arrow x1={x(46.8)} y1={132} x2={x(82)} y2={132} color={tone.wait} /><Label x={x(57)} y={126} size={13} tone={tone.wait}>37.2</Label>
    <Axis x={x} y={154} ticks={[0, 41.2, 70, 83]} to={92} unit="time (µs)" format={value => Math.round(value)} />
  </>;
}

function ScopeAndAnalyser() {
  const x = t => 104 + t * 35;
  const ring = Array.from({ length: 121 }, (_, index) => {
    const t = index / 15;
    return [t, t < 1.5 ? 0 : 1 - Math.exp(-(t - 1.5) * 1.5) * Math.cos((t - 1.5) * 5)];
  });
  const y = v => 82 - v * 40;
  return <>
    <Label x={8} y={52} anchor="start" size={13} weight={700}>Oscilloscope</Label><Label x={8} y={70} anchor="start" size={13} tone={c.muted}>the voltage</Label>
    <line x1={x(0)} x2={x(8)} y1={y(0.7)} y2={y(0.7)} stroke={tone.wait} strokeWidth="1.8" strokeDasharray="5 4" />
    <Label x={x(8)} y={y(0.7) + 18} anchor="end" size={13} tone={tone.wait}>switching level</Label>
    <path d={plot(ring.map(([t, v]) => [x(t), y(v)]))} fill="none" stroke={tone.signal} strokeWidth="2.4" />
    <Label x={x(3.1)} y={16} anchor="start" size={13} tone={tone.signal}>overshoot and ringing</Label>
    <Label x={8} y={124} anchor="start" size={13} weight={700}>Logic analyser</Label><Label x={8} y={142} anchor="start" size={13} tone={c.muted}>only 0 or 1</Label>
    <Signal edges={[[0, 0], [2, 1]]} end={8} x={x} high={114} low={142} color={tone.cpu} />
    {[0, 1, 2, 3, 4, 5, 6, 7, 8].map(t => <circle key={t} cx={x(t)} cy={t < 2 ? 142 : 114} r="3.6" fill={tone.cpu} />)}
    <Label x={x(4)} y={166} size={13} tone={c.muted}>dots: the moments it looks</Label>
  </>;
}

function GatewayAway() {
  return <>
    <Region x={6} y={24} w={236} h={136} label="MCU keeps working" tone={tone.cpu} />
    <Region x={286} y={24} w={108} h={136} label="Gateway" tone={tone.store} />
    <Device kind="sensor" x={36} y={72} label="reading" size={13} tone={tone.signal} />
    <Arrow x1={60} y1={76} x2={84} y2={76} color={tone.signal} />
    <Label x={160} y={52} size={13}>local queue</Label>
    {[0, 1, 2, 3, 4, 5].map(index => <Bar key={index} x={88 + index * 24} y={62} w={24} h={30} color={index < 4 ? tone.store : c.axis} dash={index < 4 ? undefined : '3 3'} label={index < 4 ? 61 - index : undefined} size={13} />)}
    <Device kind="server" x={340} y={72} label="restarting" size={13} tone={c.axis} />
    <Wire d="M234 77H312" tone={tone.fault} dash="5 5" /><Cross x={264} y={77} />
    <Label x={124} y={126} size={13} tone={tone.cpu}>watchdog and safe outputs</Label><Label x={124} y={143} size={13} tone={tone.cpu}>stay on this side</Label>
    <Label x={340} y={126} size={13} tone={c.muted}>archive</Label><Label x={340} y={143} size={13} tone={c.muted}>network</Label>
    <Label x={200} y={186} size={13}>Delete a record only after “stored in the archive”.</Label>
  </>;
}

function Backlog() {
  const x = s => 50 + s * 0.385;
  const y = records => 140 - records * 0.18;
  return <>
    <Label x={8} y={16} anchor="start" size={13} tone={c.muted}>records waiting</Label>
    {[0, 200, 400, 600].map(value => <g key={value}><line x1={x(0)} x2={x(880)} y1={y(value)} y2={y(value)} stroke={c.grid} /><Label x={42} y={y(value) + 5} anchor="end" size={13} mono weight={500} tone={c.muted}>{value}</Label></g>)}
    <path d={`M${x(0)} ${y(0)}L${x(600)} ${y(600)}L${x(800)} ${y(0)}H${x(880)}`} fill={tone.store} fillOpacity=".15" stroke={tone.store} strokeWidth="2.8" />
    <Label x={x(150)} y={y(420)} size={13} tone={tone.wait}>gateway away:</Label><Label x={x(150)} y={y(420) + 17} size={13} tone={tone.wait}>+1 a second</Label>
    <Label x={x(620)} y={y(600) + 4} anchor="start" size={13} tone={tone.hardware}>back again:</Label><Label x={x(645)} y={y(600) + 21} anchor="start" size={13} tone={tone.hardware}>−3 a second</Label>
    <Axis x={x} y={140} ticks={[0, 300, 600, 800]} to={880} unit="time since the gateway stopped (s)" />
  </>;
}

function DelaySources() {
  const x = us => 14 + us * 0.6;
  const row = (y, title, parts) => {
    let from = 0;
    return <g>
      <Label x={14} y={y - 8} anchor="start" size={13}>{title}</Label>
      {parts.map(([length, color, label]) => {
        const start = from;
        from += length;
        return <Bar key={start} x={x(start)} y={y} w={length * 0.6} h={30} color={color} strong={color === tone.cpu} label={label} />;
      })}
      <Label x={x(from) + 8} y={y + 20} anchor="start" size={13} mono tone={c.muted}>{from}</Label>
    </g>;
  };
  return <>
    {row(26, 'MCU, slowest case found', [[15, tone.wait], [20, tone.cpu]])}
    {row(82, 'Linux, an ordinary moment', [[40, tone.wait], [20, tone.cpu]])}
    {row(138, 'Linux, a bad moment', [[90, tone.wait, 'drivers'], [150, tone.wait, 'programs'], [280, tone.wait, 'fetching memory'], [20, tone.cpu]])}
    <path d={`M${x(530)} 136V120H${x(500)}`} fill="none" stroke={tone.cpu} strokeWidth="1.6" /><Label x={x(494)} y={124} anchor="end" size={13} tone={tone.cpu}>your code</Label>
    <Axis x={x} y={180} ticks={[0, 200, 400, 600]} unit="time since the event (µs), example values" />
  </>;
}

function PreemptRt() {
  const x = t => 14 + t * 37;
  const row = (y, title, busy, label, tail) => <g>
    <Label x={392} y={y - 10} anchor="end" size={13} weight={700}>{title}</Label>
    <Bar x={x(0)} y={y} w={x(1) - x(0)} h={34} color={c.axis} label="…" />
    <Bar x={x(1)} y={y} w={x(busy) - x(1)} h={34} color={tone.wait} label={label} />
    <Bar x={x(busy)} y={y} w={74} h={34} color={tone.signal} label="urgent" strong />
    {tail && <Bar x={x(busy) + 74} y={y} w={x(10) - x(busy) - 74} h={34} color={tone.wait} label="kernel work resumes" dash="5 3" />}
    <path d={`M${x(2)} ${y + 42}v6H${x(busy)}v-6`} fill="none" stroke={tone.fault} strokeWidth="1.8" />
    <Label x={busy > 4 ? x(2 + (busy - 2) / 2) : x(busy) + 8} y={busy > 4 ? y + 66 : y + 54} anchor={busy > 4 ? 'middle' : 'start'} size={13} tone={tone.fault}>{busy > 4 ? 'urgent program waits' : 'short wait'}</Label>
  </g>;
  return <>
    <path d={`M${x(2)} 22V190`} stroke={tone.signal} strokeWidth="2" strokeDasharray="5 4" />
    <Label x={x(2)} y={14} size={13} tone={tone.signal}>urgent event</Label>
    {row(48, 'Standard kernel', 8, 'kernel work that cannot be stopped', false)}
    {row(144, 'PREEMPT_RT kernel', 3, 'finish', true)}
  </>;
}

export default {
  'safe-valve': [186, SafeValve],
  'fault-tree': [226, FaultTree],
  'emb-watchdogs-fault-safety': [212, WatchdogWindow],
  brownout: [206, Brownout],
  'sleep-depths': [248, SleepDepths],
  'emb-power-low-power-modes': [252, ChargeProfile],
  'winter-balance': [198, WinterBalance],
  'emb-hil-sil-debugging': [256, SilAndHil],
  'marker-trace': [196, MarkerTrace],
  'scope-and-analyser': [174, ScopeAndAnalyser],
  'emb-embedded-linux': [196, GatewayAway],
  backlog: [184, Backlog],
  'delay-sources': [230, DelaySources],
  'preempt-rt': [204, PreemptRt],
};
