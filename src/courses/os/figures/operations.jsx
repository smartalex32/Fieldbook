import React from 'react';
import { Arrow, Box, c, Cross, Device, Fields, Label, Region, Tag, Tick, Tracks, Wire } from '../../../components/lab/SystemFigure.jsx';
import { tone } from '../tones.js';

function Mark({ ok, x, y, r = 12 }) {
  const fill = ok ? tone.good : tone.bad;
  return <g><circle cx={x} cy={y} r={r} fill={c.plot} stroke={fill} strokeWidth="1.8" />{ok ? <Tick x={x} y={y} size={5} /> : <Cross x={x} y={y} size={4.5} />}</g>;
}

function Bar({ x, y, w, h = 26, fill, amount = 0.2, dash, label }) {
  return <g><rect x={x} y={y} width={w} height={h} rx="2" fill={fill} fillOpacity={amount} stroke={fill} strokeWidth="1.5" strokeDasharray={dash} />
    {label && <Label x={x + w / 2} y={y + h / 2 + 5} size={13} halo="none">{label}</Label>}</g>;
}

function PathPermissions() {
  return <>
    <Label x={36} y={60} size={13}>decoder</Label>
    <Arrow x1={8} y1={84} x2={86} y2={84} color={tone.program} width={3} /><Arrow x1={134} y1={84} x2={196} y2={84} color={tone.program} width={3} />
    <Wire d="M252 84H306" tone={tone.idle} dash="4 4" />
    {[['/data', '0755', 'anyone may pass', 90, true], ['spool/', '0700', 'owner only', 206, false]].map(([name, mode, note, x, ok]) => <g key={name}>
      <rect x={x} y="40" width="40" height="88" rx="3" fill={ok ? tone.good : tone.bad} fillOpacity=".14" stroke={ok ? tone.good : tone.bad} strokeWidth="2.2" />
      <Mark ok={ok} x={x + 20} y={84} /><Label x={x + 20} y={28} mono>{name}</Label><Label x={x + 20} y={148} size={13} mono>{mode}</Label>
      <Label x={x + 20} y={166} size={13} tone={ok ? c.muted : tone.bad}>{note}</Label></g>)}
    <Box x={310} y={58} w={82} h={52} lines={['samples', '0640']} size={13} tone={tone.idle} dash="5 3" />
    <Label x={392} y={28} anchor="end" size={13} tone={c.muted}>never reached</Label><Label x={392} y={148} anchor="end" size={13} tone={c.muted}>group may read</Label>
  </>;
}

function AclMask() {
  const columns = [['read', 170], ['write', 250], ['execute', 330]];
  return <>
    {columns.map(([name, x]) => <Label key={name} x={x} y={18} size={13} tone={c.muted}>{name}</Label>)}
    <Label x={118} y={49} anchor="end" size={13}>entry: decoders</Label><Label x={118} y={113} anchor="end" size={13} tone={tone.wait}>mask</Label><Label x={118} y={181} anchor="end" size={13}>real access</Label>
    {[['r', 170, true, true], ['w', 250, true, false], ['–', 330, false, false]].map(([letter, x, asked, passes]) => <g key={x}>
      <Bar x={x - 26} y={30} w={52} h={30} fill={asked ? tone.program : tone.idle} amount={asked ? 0.3 : 0.03} dash={asked ? undefined : '3 3'} label={letter} />
      {asked && <Arrow x1={x} y1={62} x2={x} y2={passes ? 160 : 92} color={passes ? tone.good : tone.bad} width={2.6} />}
      <Bar x={x - 26} y={164} w={52} h={30} fill={passes ? tone.good : tone.idle} amount={passes ? 0.3 : 0.03} dash={passes ? undefined : '3 3'} label={passes ? 'r' : '–'} />
    </g>)}
    <path d="M130 96H156V122H130ZM184 96H372V122H184Z" fill={tone.wait} fillOpacity=".35" stroke={tone.wait} strokeWidth="1.8" />
    <Label x={278} y={114} size={13} halo="none">only read may pass</Label>
  </>;
}

function ListenerHandoff() {
  const port = (y, text, ok) => <g><rect x="296" y={y} width="96" height="34" rx="17" fill={ok ? tone.good : tone.bad} fillOpacity=".12" stroke={ok ? tone.good : tone.bad} strokeWidth="2" /><Label x={344} y={y + 22} size={13} mono halo="none">{text}</Label></g>;
  return <>
    <Tag y={16}>ASK FOR A LOW PORT</Tag><Box x={8} y={26} w={96} h={34} lines={['gateway']} tone={tone.program} /><Arrow x1={108} y1={43} x2={258} y2={43} color={tone.program} /><Cross x={274} y={43} />{port(26, 'port 443', false)}
    <Label x={184} y={34} size={13} tone={tone.bad}>needs a capability</Label>
    <Tag y={90}>USE A HIGH PORT</Tag><Box x={8} y={100} w={96} h={34} lines={['gateway']} tone={tone.program} /><Arrow x1={108} y1={117} x2={292} y2={117} color={tone.good} width={2.6} />{port(100, 'port 8443', true)}
    <Label x={196} y={108} size={13}>no special right</Label>
    <Tag y={164}>RECEIVE AN OPEN SOCKET</Tag><Box x={8} y={174} w={96} h={34} lines={['supervisor']} size={13} tone={tone.kernel} strong /><Arrow x1={108} y1={191} x2={292} y2={191} color={tone.kernel} width={2.6} />{port(174, 'port 443', true)}
    <Label x={200} y={183} size={13}>1 opens it first</Label>
    <Arrow x1={56} y1={210} x2={56} y2={236} color={tone.kernel} width={2.6} /><Label x={68} y={228} anchor="start" size={13}>2 passes the ready socket as FD 3</Label>
    <Box x={8} y={240} w={96} h={34} lines={['gateway']} tone={tone.program} /><Wire d="M108 257H344V216" tone={tone.good} width={2.6} /><Arrow x1={344} y1={224} x2={344} y2={211} color={tone.good} />
    <Label x={220} y={274} size={13}>3 accepts connections</Label>
  </>;
}

function PidViews() {
  const process = (x, name, host, inner) => <g>
    <circle cx={x} cy="118" r="25" fill={tone.program} fillOpacity=".25" stroke={tone.program} strokeWidth="2.2" /><Label x={x} y={123} size={13} halo="none">{name}</Label>
    <Label x={x} y={58} size={14} mono>{host}</Label><Arrow x1={x} y1={64} x2={x} y2={90} color={tone.hardware} />
    {inner && <><Arrow x1={x} y1={172} x2={x} y2={146} color={tone.kernel} /><Label x={x} y={189} size={14} mono tone={tone.kernel}>{inner}</Label></>}
  </g>;
  return <>
    <Region x={4} y={14} w={392} h={198} label="Host’s numbers" tone={tone.hardware} dash={null} />
    <Region x={150} y={80} w={234} h={120} tone={tone.kernel} />
    {process(72, 'init', '1')}{process(212, 'main', '530', '1')}{process(322, 'worker', '531', '2')}
    <Label x={140} y={189} anchor="end" size={13} tone={tone.kernel}>inside, seen as</Label>
  </>;
}

function CgroupTree() {
  return <>
    <Box x={140} y={8} w={120} h={36} lines={['whole host']} size={13} tone={tone.hardware} />
    <Wire d="M200 44V58M96 72V58H316V72" />
    <Box x={26} y={72} w={140} h={36} lines={['gateway service']} size={13} tone={tone.kernel} strong /><Box x={246} y={72} w={140} h={36} lines={['archive service']} size={13} tone={tone.kernel} />
    <Label x={316} y={128} size={13} tone={c.muted}>has its own limits</Label>
    <Wire d="M44 108V188M44 148H64" tone={tone.kernel} />
    <Label x={64} y={136} anchor="start" size={13}>CPU per 100 ms</Label><Bar x={64} y={142} w={96} h={22} fill={tone.program} amount={0.45} /><Bar x={160} y={142} w={96} h={22} fill={tone.idle} amount={0.03} dash="3 3" />
    <Label x={266} y={158} anchor="start" size={13} mono>cpu.max 50%</Label>
    <Wire d="M44 188V208H64" tone={tone.kernel} />
    <Label x={64} y={188} anchor="start" size={13}>memory: 210 MiB used</Label>
    <Bar x={64} y={196} w={256} h={24} fill={tone.idle} amount={0.03} /><Bar x={64} y={196} w={210} h={24} fill={tone.program} amount={0.45} />
    <path d="M256 191V226" stroke={tone.wait} strokeWidth="3" /><path d="M320 191V226" stroke={tone.bad} strokeWidth="3" />
    <Label x={250} y={243} size={13} mono tone={tone.wait}>high 192</Label><Label x={334} y={243} size={13} mono tone={tone.bad}>max 256</Label>
  </>;
}

function MemoryCeiling() {
  return <>
    <Label x={8} y={18} anchor="start">Host: 8 GiB</Label><Label x={392} y={18} anchor="end" size={13} tone={tone.good}>5 GiB to spare</Label>
    <Bar x={8} y={28} w={384} h={34} fill={tone.good} amount={0.08} /><Bar x={8} y={28} w={144} h={34} fill={tone.program} amount={0.35} label="3 GiB in use" />
    <path d="M125 62L8 96M137 62L392 96" stroke={tone.idle} strokeDasharray="4 4" /><rect x="125" y="28" width="12" height="34" fill={tone.program} />
    <Label x={8} y={114} anchor="start">One service, enlarged</Label>
    <Bar x={8} y={124} w={366} h={34} fill={tone.program} amount={0.45} label="256 MiB used" />
    <path d="M377 118V164" stroke={tone.bad} strokeWidth="4" /><Label x={392} y={114} anchor="end" size={13} mono tone={tone.bad}>memory.max 256 MiB</Label>
    <Cross x={362} y={141} />
    <Label x={200} y={184} size={13} tone={tone.bad}>no room in here, so a process is killed</Label>
  </>;
}

function OrderOrRequirement() {
  const row = (y, title, archive, gateway, note) => <g>
    <Label x={8} y={y} anchor="start" size={13} mono>{title}</Label><Label x={392} y={y} anchor="end" size={13} tone={c.muted}>{note}</Label>
    <Label x={72} y={y + 27} anchor="end" size={13}>archive</Label><Label x={72} y={y + 53} anchor="end" size={13}>gateway</Label>
    <path d={`M80 ${y + 8}V${y + 60}`} stroke={tone.idle} />
    {archive === null ? <Label x={92} y={y + 27} anchor="start" size={13} tone={tone.bad}>not started</Label> : <Bar x={80 + archive} y={y + 12} w={312 - archive} h={21} fill={tone.kernel} amount={0.3} />}
    <Bar x={80 + gateway} y={y + 38} w={312 - gateway} h={21} fill={tone.program} amount={0.4} />
  </g>;
  return <>{row(18, 'After=archive', null, 6, 'order only')}{row(104, 'Wants=archive', 6, 6, 'both, together')}{row(190, 'Wants= and After=', 6, 90, 'both, in order')}</>;
}

function RestartLimit() {
  return <>
    <Tracks x={14} y={34} w={376} domain={[0, 20]} ticks={[0, 4, 6, 10, 12, 16, 18]} unit="seconds" rowHeight={38} tracks={[{
      label: '', spans: [0, 6, 12].map((from, index) => ({ from, to: from + 4, label: `start ${index + 1}`, tone: tone.program })),
      marks: [4, 10, 16].map(at => ({ at, tone: tone.bad })),
    }]} />
    {[4, 10, 16].map(at => <Cross key={at} x={14 + at * 18.8} y={22} size={5} />)}
    <Label x={66} y={26} size={13} tone={tone.bad}>fails</Label>
    <Cross x={14 + 18 * 18.8} y={54} size={8} />
    <Label x={390} y={142} anchor="end" size={13} tone={tone.bad}>a fourth start is refused: 3 already in 60 s</Label>
  </>;
}

function CheckThenUse() {
  return <>
    <path d="M20 84H384" stroke={tone.idle} strokeWidth="2" /><Label x={384} y={104} anchor="end" size={13} tone={c.muted}>time</Label>
    {[['1 script checks', 'readable: yes', 70, tone.good], ['2 someone else', 'deletes the file', 200, tone.wait], ['3 script reads', 'it fails', 326, tone.bad]].map(([name, note, x, fill]) => <g key={name}>
      <circle cx={x} cy="84" r="8" fill={fill} stroke={c.plot} strokeWidth="2" /><Label x={x} y={40}>{name}</Label><Label x={x} y={60} size={13} tone={fill}>{note}</Label></g>)}
    <Arrow x1={326} y1={96} x2={326} y2={126} color={tone.bad} width={2.6} /><Box x={214} y={130} w={178} h={34} lines={['exit status: not zero']} size={13} tone={tone.bad} strong />
    <Label x={204} y={152} anchor="end" size={13}>report step 3, not step 1</Label>
  </>;
}

function ThreeQuestions() {
  return <>
    {[0, 1, 2, 3].map(index => <circle key={index} cx={34 + index * 34} cy="78" r="13" fill={tone.wait} fillOpacity=".3" stroke={tone.wait} strokeWidth="1.8" />)}
    <Arrow x1={154} y1={78} x2={184} y2={78} color={tone.idle} width={2.4} />
    <rect x="188" y="40" width="102" height="76" rx="6" fill={tone.hardware} fillOpacity=".08" stroke={tone.hardware} strokeWidth="2.2" /><Label x={239} y={32} size={13} tone={tone.hardware}>one resource</Label>
    <rect x="198" y="52" width="82" height="20" fill="none" stroke={tone.hardware} /><rect x="198" y="52" width="66" height="20" fill={tone.hardware} fillOpacity=".45" />
    <circle cx="239" cy="94" r="13" fill={tone.program} fillOpacity=".45" stroke={tone.program} strokeWidth="1.8" />
    <Arrow x1={294} y1={62} x2={350} y2={50} color={tone.good} width={2.4} /><Tick x={366} y={50} />
    <Arrow x1={294} y1={94} x2={350} y2={106} color={tone.bad} width={2.4} /><Cross x={366} y={107} />
    <Label x={84} y={148} tone={tone.wait}>Saturation</Label><Label x={84} y={167} size={13} weight={500}>how much waits?</Label>
    <Label x={232} y={148} tone={tone.hardware}>Utilisation</Label><Label x={232} y={167} size={13} weight={500}>how busy?</Label>
    <Label x={346} y={148} tone={tone.bad}>Errors</Label><Label x={346} y={167} size={13} weight={500}>what failed?</Label>
  </>;
}

function CounterChange() {
  const y = value => 150 - (value - 5300) * 2;
  return <>
    <Region x={222} y={28} w={86} h={136} tone={tone.wait} /><Label x={265} y={20} size={13} tone={tone.wait}>slow period</Label>
    <path d="M56 28V164H392" fill="none" stroke={tone.idle} strokeWidth="1.8" />
    {[5310, 5352].map(value => <g key={value}><path d={`M56 ${y(value)}H392`} stroke={c.grid} strokeWidth="1.4" /><Label x={50} y={y(value) + 5} anchor="end" size={13} mono>{value.toLocaleString('en-GB')}</Label></g>)}
    <path d={`M56 ${y(5309)}H130V${y(5310)}H222L308 ${y(5352)}H392`} fill="none" stroke={tone.bad} strokeWidth="3" />
    <Arrow x1={330} y1={y(5310)} x2={330} y2={y(5352)} color={c.ink} doubleEnded /><Label x={340} y={94} anchor="start">+42</Label>
    <Label x={132} y={116} size={13} tone={c.muted}>+1 while healthy</Label>
    <Label x={224} y={184} size={13} tone={c.muted}>time · dropped packets since start-up</Label>
  </>;
}

function OutstandingRequests() {
  const row = (y, title, count, partial, wait, fill) => <g>
    <Label x={8} y={y} anchor="start">{title}</Label><Label x={392} y={y} anchor="end" size={13}>{wait}</Label>
    <Label x={8} y={y + 32} anchor="start" size={13}>400 / s</Label><Arrow x1={62} y1={y + 27} x2={82} y2={y + 27} color={tone.program} width={2.6} />
    {Array.from({ length: 16 }, (_, index) => <rect key={index} x={90 + index * 14.4} y={y + 14} width="12" height="26" rx="2" fill={fill}
      fillOpacity={index < count ? 0.45 : index === count && partial ? 0.14 : 0} stroke={index < count + Number(partial) ? fill : tone.idle} strokeDasharray={index < count + Number(partial) ? undefined : '3 2'} />)}
    <Arrow x1={324} y1={y + 27} x2={340} y2={y + 27} color={tone.idle} width={2.4} /><Device kind="database" x={364} y={y + 27} tone={tone.hardware} scale={0.8} />
  </g>;
  return <>{row(18, 'Healthy', 0, true, '2 ms each · 0.8 in progress', tone.good)}{row(92, 'Incident B', 15, true, '38 ms each · 15.2 in progress', tone.wait)}
    <Label x={200} y={164} size={13} tone={c.muted}>same arrivals, longer stay, so more are inside at once</Label></>;
}

function IdleHostSuspects() {
  const causes = [['CPU quota', 'used up'], ['Waiting', 'for a lock'], ['Next stage', 'is full']];
  const counters = [['throttled', 'time'], ['time spent', 'on locks'], ['data in the', 'socket queue']];
  const left = column => 104 + column * 98;
  return <>
    <Label x={8} y={18} anchor="start" size={13}>In all three, the host’s CPUs are only 15% busy.</Label>
    {causes.map(([a, b], column) => <g key={a}><Label x={left(column) + 45} y={42} size={13}>{a}</Label><Label x={left(column) + 45} y={58} size={13}>{b}</Label></g>)}
    {counters.map(([a, b], row) => {
      const y = 68 + row * 58;
      return <g key={a}>
        <Label x={94} y={y + 22} anchor="end" size={13} tone={tone.kernel}>{a}</Label><Label x={94} y={y + 38} anchor="end" size={13} tone={tone.kernel}>{b}</Label>
        {causes.map((_, column) => {
          const rises = column === row;
          const x = left(column);
          return <g key={column}>
            <rect x={x} y={y} width="90" height="50" rx="3" fill={rises ? tone.wait : tone.idle} fillOpacity={rises ? 0.14 : 0.03} stroke={rises ? tone.wait : tone.idle} strokeWidth={rises ? 1.8 : 1} />
            <path d={rises ? `M${x + 8} ${y + 42}H${x + 28}L${x + 82} ${y + 9}` : `M${x + 8} ${y + 42}H${x + 82}`} fill="none" stroke={rises ? tone.wait : tone.idle} strokeWidth={rises ? 3 : 2} />
          </g>;
        })}
      </g>;
    })}
    <Label x={247} y={251} size={13} tone={c.muted}>each box: one counter over the incident</Label>
  </>;
}

function OneSlowRequest() {
  const px = ms => 12 + ms * 2.03;
  return <>
    <Label x={12} y={18} anchor="start">The slow request, drawn to scale</Label>
    <Bar x={px(0)} y={58} w={px(2.1) - px(0)} h={40} fill={tone.kernel} amount={0.5} /><Bar x={px(3)} y={58} w={px(183) - px(3)} h={40} fill={tone.wait} amount={0.16} dash="4 3" label="futex: asleep, waiting for a lock · 180 ms" />
    <path d={`M${px(184)} 56V100`} stroke={tone.kernel} strokeWidth="2.6" />
    <Label x={12} y={46} anchor="start" size={13} mono>read 2.1 ms</Label><Label x={390} y={46} anchor="end" size={13} mono>write 0.12 ms</Label>
    {[0, 50, 100, 150].map(ms => <Label key={ms} x={px(ms)} y={118} anchor={ms ? 'middle' : 'start'} size={13} mono weight={500} tone={c.muted}>{ms}</Label>)}
    <Label x={390} y={118} anchor="end" size={13} tone={c.muted}>ms</Label>
  </>;
}

function FlameGraph() {
  const px = samples => 8 + samples * 0.384;
  const frame = (from, count, y, label, strong) => <Bar x={px(from) + 1} y={y} w={count * 0.384 - 2} h={34} fill={tone.program} amount={strong ? 0.45 : 0.14} label={label} />;
  return <>
    {frame(0, 1000, 118, 'gateway main loop · 1,000')}{frame(0, 610, 80, 'decode · 610', true)}{frame(610, 390, 80, 'publish · 390')}{frame(0, 430, 42, 'parse · 430', true)}
    <Arrow x1={384} y1={72} x2={384} y2={30} color={tone.idle} /><Label x={376} y={44} anchor="end" size={13} tone={c.muted}>called by the one below</Label>
    <Arrow x1={8} y1={168} x2={392} y2={168} color={tone.idle} doubleEnded /><Label x={200} y={186} size={13}>width = number of samples, not time order</Label>
  </>;
}

function EventsToBuckets() {
  return <>
    <Region x={6} y={14} w={388} h={150} label="Inside the kernel" tone={tone.kernel} dash={null} />
    {[36, 58, 80, 102, 124].map((y, index) => <circle key={y} cx={26 + (index % 2) * 18} cy={y + 8} r="6" fill={tone.hardware} fillOpacity=".6" />)}
    <Arrow x1={64} y1={88} x2={92} y2={88} color={tone.hardware} width={2.4} /><Box x={96} y={62} w={102} h={52} lines={['small program', 'checked first']} size={13} tone={tone.program} strong />
    <Arrow x1={202} y1={88} x2={226} y2={88} color={tone.program} width={2.4} />
    {[[18, '<1'], [62, '<2'], [34, '<4'], [12, '<8'], [6, '<16']].map(([h, name], index) => <g key={name}>
      <rect x={234 + index * 30} y={126 - h} width="24" height={h} fill={tone.kernel} fillOpacity=".4" stroke={tone.kernel} /><Label x={246 + index * 30} y={143} size={13} mono weight={500}>{name}</Label></g>)}
    <Label x={308} y={48} size={13}>counts by delay (ms)</Label><Label x={46} y={158} size={13} tone={c.muted}>events</Label>
    <Arrow x1={308} y1={166} x2={308} y2={194} color={tone.kernel} width={2.6} /><Label x={298} y={188} anchor="end" size={13}>only five numbers are copied out</Label>
  </>;
}

function KernelSharing() {
  const stack = (x, title, layers) => <g><Label x={x + 92} y={18}>{title}</Label>{layers.map(([names, y, fill, strong]) => names.map((name, index) => {
    const w = (184 - (names.length - 1) * 8) / names.length;
    return <Box key={y + '-' + index} x={x + index * (w + 8)} y={y} w={w} h={36} lines={[name]} size={13} tone={fill} strong={strong} />;
  }))}</g>;
  return <>
    {stack(8, 'Virtual machines', [[['app', 'app'], 30, tone.program], [['kernel', 'kernel'], 72, tone.kernel, true], [['hypervisor'], 114, tone.kernel], [['hardware'], 156, tone.hardware]])}
    {stack(208, 'Containers', [[['app', 'app'], 30, tone.program], [['own view', 'own view'], 72, tone.kernel], [['one shared kernel'], 114, tone.kernel, true], [['hardware'], 156, tone.hardware]])}
    <Label x={100} y={214} size={13} tone={c.muted}>a kernel for each</Label><Label x={300} y={214} size={13} tone={c.muted}>a kernel for all</Label>
  </>;
}

function LayeredChecks() {
  const gates = [['system', 'calls', 132], ['file', 'mode', 212], ['admin’s', 'policy', 292]];
  return <>
    {gates.map(([a, b, x]) => <g key={x}><Label x={x} y={18} size={13}>{a}</Label><Label x={x} y={34} size={13}>{b}</Label><rect x={x - 9} y="44" width="18" height="152" rx="3" fill={tone.kernel} fillOpacity=".14" stroke={tone.kernel} strokeWidth="1.8" /></g>)}
    {[['save a reading', 72, 3], ['mount a disk', 122, 0], ['edit passwords', 172, 1]].map(([name, y, stop]) => <g key={name}>
      <Label x={8} y={y - 7} anchor="start" size={13}>{name}</Label>
      <Arrow x1={8} y1={y + 6} x2={stop === 3 ? 362 : gates[stop][2] - 12} y2={y + 6} color={stop === 3 ? tone.good : tone.bad} width={2.6} />
      <Mark ok={stop === 3} x={stop === 3 ? 380 : gates[stop][2]} y={y + 6} />
    </g>)}
  </>;
}

function FailureReach() {
  const paths = [['input file', 'read only', 'can be read', tone.wait, true], ['its spool', 'its own folder', 'can be spoiled', tone.bad, true], ['field records', 'file permissions', 'out of reach', tone.good, false], ['network', 'no network given', 'out of reach', tone.good, false]];
  return <>
    <Box x={6} y={74} w={82} h={82} lines={['hostile', 'decoder']} size={13} tone={tone.bad} strong />
    {paths.map(([target, wall, result, fill, open], index) => {
      const y = 34 + index * 54;
      return <g key={target}>
        <Label x={176} y={y - 12} size={13} tone={tone.kernel}>{wall}</Label>
        <Wire d={`M88 ${92 + index * 15}L112 ${y + 8}H${open ? 268 : 166}`} tone={open ? fill : tone.idle} width={2.4} dash={open ? undefined : '4 4'} />
        {open ? <Arrow x1={250} y1={y + 8} x2={284} y2={y + 8} color={fill} width={2.4} /> : null}
        <rect x="170" y={y - 6} width="12" height="28" fill={tone.kernel} fillOpacity={open ? 0.1 : 0.55} stroke={tone.kernel} strokeWidth="1.6" strokeDasharray={open ? '3 3' : undefined} />
        {!open && <Cross x={158} y={y + 8} />}
        <Box x={288} y={y - 14} w={106} h={44} lines={[target, result]} size={13} tone={fill} />
      </g>;
    })}
  </>;
}

function FitTheTarget() {
  return <>
    <Label x={98} y={18}>What you bring</Label><Label x={302} y={18}>What the target has</Label>
    {[['built for arm64', 'arm64 processor', true], ['Python 3.12 wheel', 'Python 3.12', true], ['needs glibc 2.38', 'glibc 2.35', false]].map(([needs, has, ok], row) => {
      const y = 32 + row * 54;
      const fill = ok ? tone.good : tone.bad;
      const gap = ok ? 0 : 14;
      return <g key={needs}>
        <path d={`M${10 - gap / 2} ${y}H${190 - gap / 2}V${y + 12}h16v16h-16V${y + 40}H${10 - gap / 2}Z`} fill={tone.program} fillOpacity=".16" stroke={ok ? tone.program : fill} strokeWidth="1.8" />
        <path d={`M${192 + gap} ${y}H${386 + gap / 2}V${y + 40}H${192 + gap}V${y + (ok ? 30 : 24)}h${ok ? 16 : 10}v${ok ? -20 : -8}h${ok ? -16 : -10}Z`} fill={tone.hardware} fillOpacity=".14" stroke={ok ? tone.hardware : fill} strokeWidth="1.8" />
        <Label x={98} y={y + 25} size={13} halo="none">{needs}</Label><Label x={300} y={y + 25} size={13} halo="none">{has}</Label>
      </g>;
    })}
    <Label x={200} y={204} size={13} tone={tone.bad}>glibc, the system’s C library, is too old here</Label>
  </>;
}

function StagedTransfer() {
  const wheel = (x, y, name) => <Box x={x} y={y} w={72} h={30} lines={[name]} size={13} tone={tone.program} />;
  return <>
    <Region x={6} y={16} w={178} h={156} label="Approved staging" tone={tone.hardware} dash={null} />
    {wheel(18, 34, 'gateway')}{wheel(98, 78, 'parser')}{wheel(18, 122, 'tables')}
    <Arrow x1={92} y1={56} x2={116} y2={75} color={tone.program} /><Arrow x1={116} y1={110} x2={92} y2={132} color={tone.program} />
    <Label x={104} y={52} anchor="start" size={13} tone={c.muted}>needs</Label><Label x={112} y={138} anchor="start" size={13} tone={c.muted}>needs</Label>
    <Arrow x1={188} y1={92} x2={222} y2={92} color={tone.program} width={3.6} head={10} />
    <Region x={226} y={16} w={168} h={156} label="Offline target" tone={tone.kernel} dash={null} />
    <Label x={310} y={48} size={13}>trusted list: 9f2c…</Label><Label x={310} y={68} size={13}>file received: 9f2c…</Label><Tick x={310} y={86} />
    <Arrow x1={310} y1={98} x2={310} y2={118} color={tone.good} width={2.4} /><Box x={238} y={122} w={144} h={36} lines={['your own directory']} size={13} tone={tone.good} strong />
    <Label x={200} y={194} size={13} tone={c.muted}>carry the whole chain, then check every fingerprint</Label>
  </>;
}

function UserNumberMap() {
  return <>
    <Label x={92} y={18}>Inside the container</Label><Label x={306} y={18}>On the host</Label>
    <Box x={14} y={34} w={156} h={44} lines={['0', '“administrator”']} tone={tone.program} strong /><Arrow x1={174} y1={56} x2={224} y2={56} color={tone.program} width={2.6} /><Box x={228} y={34} w={158} h={44} lines={['1000', 'your own account']} tone={tone.hardware} strong />
    <Box x={14} y={98} w={156} h={64} lines={['1 to 65536', 'other users inside']} tone={tone.program} /><Arrow x1={174} y1={130} x2={224} y2={130} color={tone.program} width={2.6} /><Box x={228} y={98} w={158} h={64} lines={['100000 to 165535', 'set aside for you']} tone={tone.hardware} />
    <Box x={228} y={182} w={158} h={36} lines={['0: the real root']} size={13} tone={tone.bad} dash="5 3" /><Wire d="M174 200H214" tone={tone.idle} dash="4 4" /><Cross x={194} y={200} /><Label x={166} y={205} anchor="end" size={13} tone={tone.bad}>nothing maps to</Label>
  </>;
}

export default {
  'path-permissions': [178, PathPermissions],
  'os-permissions-users-capabilities': [204, AclMask],
  'listener-handoff': [284, ListenerHandoff],
  'pid-views': [220, PidViews],
  'os-namespaces-cgroups': [252, CgroupTree],
  'memory-ceiling': [194, MemoryCeiling],
  'order-or-requirement': [260, OrderOrRequirement],
  'os-systemd-shell-automation': [152, RestartLimit],
  'check-then-use': [174, CheckThenUse],
  'three-questions': [178, ThreeQuestions],
  'counter-change': [194, CounterChange],
  'os-diagnostics-use-method': [174, OutstandingRequests],
  'idle-host-suspects': [258, IdleHostSuspects],
  'one-slow-request': [130, OneSlowRequest],
  'os-tracing-perf-ebpf': [196, FlameGraph],
  'events-to-buckets': [204, EventsToBuckets],
  'kernel-sharing': [224, KernelSharing],
  'os-virtualization-security': [206, LayeredChecks],
  'failure-reach': [238, FailureReach],
  'fit-the-target': [214, FitTheTarget],
  'os-restricted-nonroot-envs': [204, StagedTransfer],
  'user-number-map': [226, UserNumberMap],
};
