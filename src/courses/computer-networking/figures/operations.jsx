import React from 'react';
import {
  Arrow, Box, c, Cross, Device, Fields, Label, layerTone, Ladder, ladderHeight, Region, Tag, Tick, Tracks, Wire,
} from '../../../components/lab/SystemFigure.jsx';

const { application: app, transport: inner, link } = layerTone;

function VlanSwitch() {
  return <>
    <Region x={6} y={16} w={186} h={86} label="Field VLAN" tone={link} />
    <Region x={208} y={16} w={186} h={86} label="Operations VLAN" tone={inner} />
    <Device kind="sensor" x={52} y={56} tone={link} label="Sensors" size={13} />
    <Device kind="laptop" x={348} y={56} tone={inner} label="Clients" size={13} />
    <rect x="96" y="112" width="208" height="38" rx="5" fill={c.surfaceMuted} stroke={c.violet} strokeWidth="1.8" />
    <path d="M200 112V150" stroke={c.violet} strokeWidth="2.4" strokeDasharray="4 3" />
    {[112, 142, 172].map(x => <rect key={x} x={x} y="124" width="14" height="14" fill={link} fillOpacity=".6" />)}
    {[214, 244, 274].map(x => <rect key={x} x={x} y="124" width="14" height="14" fill={inner} fillOpacity=".6" />)}
    <Label x={82} y={136} anchor="end" size={13} tone={c.violet}>one switch</Label>
    <Wire d="M74 56H119V124" tone={link} /><Wire d="M326 56H281V124" tone={inner} />
    <Wire d="M179 138V186H182" tone={link} /><Wire d="M221 138V186H218" tone={inner} />
    <Device kind="firewall" x={200} y={188} tone={c.warning} label="Routed firewall" size={13} />
    <Label x={238} y={193} anchor="start" size={13} tone={c.warning}>the only crossing</Label>
  </>;
}

function StatefulFirewall() {
  return <>
    <Label x={60} y={18} weight={700}>Field</Label><Label x={340} y={18} weight={700}>Services</Label>
    <rect x="160" y="26" width="80" height="154" rx="6" fill={c.warning} fillOpacity=".08" stroke={c.warning} strokeWidth="1.8" />
    <Label x={200} y={18} weight={700} tone={c.warning}>Firewall</Label>
    <Label x={8} y={48} anchor="start" size={13}>1 · sensor asks</Label>
    <Arrow x1={8} y1={58} x2={392} y2={58} color={app} width={2.6} /><Tick x={200} y={58} />
    <Label x={392} y={48} anchor="end" size={13} mono>collector :8443</Label>
    <Label x={392} y={98} anchor="end" size={13}>2 · its reply</Label>
    <Arrow x1={392} y1={108} x2={8} y2={108} color={inner} width={2.6} /><Tick x={200} y={108} />
    <Label x={8} y={98} anchor="start" size={13} tone={c.muted}>row found</Label>
    <Label x={392} y={148} anchor="end" size={13}>3 · an unasked call</Label>
    <Wire d="M392 158H212" tone={c.danger} width={2.6} /><Cross x={200} y={158} />
    <Label x={8} y={163} anchor="start" size={13} tone={c.muted}>no rule, no row</Label>
    <Tag y={204} tone={c.warning}>REMEMBERED WHILE THE REQUEST IS OPEN</Tag>
    <Fields x={8} y={212} w={384} h={32} mono items={[
      { label: 'sensor :51432', size: 1, tone: app }, { label: 'collector :8443', size: 1, tone: inner },
    ]} />
  </>;
}

function Mediators() {
  const small = (x, y, tone) => <circle cx={x} cy={y} r="8" fill={tone} fillOpacity=".25" stroke={tone} strokeWidth="1.8" />;
  return <>
    <Tag y={16} tone={link}>FORWARD PROXY · stands in for clients</Tag>
    {[34, 62].map(y => <g key={y}>{small(20, y, link)}<Arrow x1={32} y1={y} x2={126} y2={48} color={link} width={1.8} /></g>)}
    <Box x={130} y={30} w={92} h={36} lines={['Proxy']} tone={link} strong /><Arrow x1={226} y1={48} x2={352} y2={48} color={link} />{small(364, 48, c.axis)}
    <Tag y={100} tone={inner}>REVERSE PROXY · stands in for servers</Tag>
    {small(20, 132, c.axis)}<Arrow x1={32} y1={132} x2={186} y2={132} color={inner} />
    <Box x={190} y={114} w={92} h={36} lines={['Proxy']} tone={inner} strong />
    {[118, 146].map(y => <g key={y}><Arrow x1={286} y1={132} x2={352} y2={y} color={inner} width={1.8} />{small(364, y, inner)}</g>)}
    <Tag y={184} tone={c.violet}>LOAD BALANCER · spreads the work</Tag>
    <Arrow x1={8} y1={222} x2={126} y2={222} color={c.violet} width={3.4} /><Label x={60} y={212} size={13}>120 / s</Label>
    <Box x={130} y={204} w={92} h={36} lines={['Balancer']} tone={c.violet} strong />
    {[202, 222, 242].map((y, i) => <g key={y}>
      {i < 2 ? <Arrow x1={226} y1={222} x2={300} y2={y} color={c.violet} width={1.8} /> : <line x1="226" y1="222" x2="296" y2={y} stroke={c.danger} strokeDasharray="4 4" strokeWidth="1.8" />}
      {i < 2 ? small(312, y, c.violet) : <Cross x={312} y={y} />}
      <Label x={328} y={y + 5} anchor="start" size={13} tone={i < 2 ? c.ink : c.danger}>{i < 2 ? '60 / s' : 'removed'}</Label>
    </g>)}
  </>;
}

function ContainerPath() {
  return <>
    <Region x={6} y={16} w={388} h={236} label="Receiving host 198.51.100.40" />
    <Region x={22} y={92} w={356} h={146} label="Bridge network 172.18.0.0/16" tone={link} />
    <Region x={38} y={126} w={150} h={98} label="Dashboard" tone={inner} dash={null} />
    <Region x={212} y={126} w={150} h={98} label="Collector" tone={app} dash={null} />
    <rect x="228" y="38" width="126" height="28" rx="14" fill={c.plot} stroke={app} strokeWidth="2" />
    <Label x={291} y={57} mono size={13} halo="none">host :8443</Label>
    <Label x={216} y={57} anchor="end" size={13} tone={c.muted}>published port</Label>
    <Arrow x1={291} y1={68} x2={291} y2={144} color={app} width={2.6} />
    <Label x={287} y={166} mono size={13}>172.18.0.5:8443</Label>
    <Label x={113} y={156} size={13}>uses the name</Label>
    <Label x={113} y={174} size={13} mono>collector:8443</Label>
    <Arrow x1={164} y1={188} x2={240} y2={184} color={inner} width={2.4} />
    <Label x={113} y={208} size={13} mono tone={c.muted}>127.0.0.1 ↺</Label>
    <Label x={287} y={208} size={13} mono tone={c.muted}>127.0.0.1 ↺</Label>
    <Label x={200} y={272} size={13} tone={c.muted}>↺ loopback always returns to the same box</Label>
  </>;
}

function StableName() {
  return <>
    <Device kind="laptop" x={36} y={86} label="Client" tone={app} size={13} />
    <Box x={116} y={60} w={116} h={52} lines={['Service name', 'collector']} tone={link} strong />
    <Arrow x1={60} y1={86} x2={112} y2={86} color={app} />
    {[['172.18.0.5', 34, 'stopped'], ['172.18.0.9', 86, 'ready'], ['172.18.0.12', 138, 'ready']].map(([address, y, state]) => {
      const ready = state === 'ready';
      return <g key={address}>
        {ready ? <Arrow x1={236} y1={86} x2={276} y2={y} color={inner} /> : <line x1="236" y1="80" x2="276" y2={y} stroke={c.axis} strokeDasharray="4 4" strokeWidth="1.6" />}
        <Box x={280} y={y - 20} w={114} h={40} lines={[address, state]} size={13} tone={ready ? inner : c.axis} dash={ready ? undefined : '4 3'} />
      </g>;
    })}
    <Label x={174} y={140} size={13} tone={link}>stays the same</Label>
    <Label x={394} y={178} anchor="end" size={13} tone={c.muted}>instances come and go</Label>
  </>;
}

function Overlay() {
  return <>
    <Label x={200} y={16} weight={650}>What the containers see</Label>
    <Device kind="chip" x={30} y={50} tone={inner} scale={0.8} /><Device kind="chip" x={370} y={50} tone={inner} scale={0.8} />
    <Arrow x1={52} y1={50} x2={348} y2={50} color={inner} width={2.6} />
    <Fields x={136} y={36} w={128} h={28} items={[{ label: 'inner 1450 B', size: 1, tone: inner, strong: true }]} />
    <Label x={200} y={102} weight={650}>What the real network carries</Label>
    <Device kind="server" x={30} y={138} tone={link} label="Host A" size={13} /><Device kind="server" x={370} y={138} tone={link} label="Host B" size={13} />
    <Arrow x1={50} y1={138} x2={350} y2={138} color={link} width={2.6} />
    <Fields x={96} y={122} w={208} h={32} items={[
      { label: 'outer 50', size: 72, tone: c.warning, strong: true }, { label: 'inner 1450 B', size: 136, tone: inner, strong: true },
    ]} />
    <Label x={200} y={178} size={13} mono tone={c.muted}>50 + 1450 = 1500 B limit</Label>
  </>;
}

function ServiceClasses() {
  return <>
    <Label x={52} y={18} size={13} weight={650}>Arriving mix</Label>
    {[['A', app], ['B', link], ['B', link], ['A', app], ['B', link]].map(([name, tone], i) => <g key={i}>
      <rect x="32" y={28 + i * 25} width="40" height="20" rx="3" fill={tone} fillOpacity=".25" stroke={tone} strokeWidth="1.5" />
      <Label x={52} y={43 + i * 25} size={13} halo="none">{name}</Label></g>)}
    <Arrow x1={78} y1={88} x2={118} y2={88} color={c.muted} />
    <Box x={122} y={66} w={86} h={44} lines={['Read the', 'DSCP mark']} size={13} tone={c.violet} />
    <Arrow x1={212} y1={78} x2={250} y2={54} color={app} /><Arrow x1={212} y1={98} x2={250} y2={122} color={link} />
    <Region x={254} y={28} w={138} h={52} label="Alerts" tone={app} dash={null} />
    <Region x={254} y={98} w={138} h={52} label="Bulk" tone={link} dash={null} />
    {[0, 1].map(i => <rect key={i} x={346 - i * 24} y="46" width="20" height="20" rx="3" fill={app} fillOpacity=".4" />)}
    {[0, 1, 2].map(i => <rect key={i} x={346 - i * 24} y="116" width="20" height="20" rx="3" fill={link} fillOpacity=".4" />)}
  </>;
}

function Schedulers() {
  const row = (y, title, slots, note, tone) => <g>
    <Label x={8} y={y} anchor="start">{title}</Label>
    {[...slots].map((name, i) => <g key={i}>
      <rect x={8 + i * 38} y={y + 8} width="36" height="26" rx="3" fill={name === 'A' ? app : link} fillOpacity=".25" stroke={name === 'A' ? app : link} strokeWidth="1.5" />
      <Label x={26 + i * 38} y={y + 26} size={13} halo="none">{name}</Label></g>)}
    <Label x={8} y={y + 52} anchor="start" size={13} tone={tone}>{note}</Label>
  </g>;
  return <>
    {row(18, 'Strict priority, alerts always waiting', 'AAAAAAAAAA', 'Bulk gets nothing while alerts keep coming', c.danger)}
    {row(98, 'Weighted, 3 turns to 1', 'AAABAAABAA', 'Bulk keeps moving, alerts still go first most of the time', inner)}
  </>;
}

function ShapeOrPolice() {
  const bars = (x, heights, tone, clip) => heights.map((h, i) => <g key={i}>
    <rect x={x + i * 17} y={120 - Math.min(h, clip ?? h)} width="14" height={Math.min(h, clip ?? h)} fill={tone} fillOpacity=".45" stroke={tone} />
    {clip && h > clip && <rect x={x + i * 17} y={120 - h} width="14" height={h - clip} fill="none" stroke={c.danger} strokeDasharray="3 2" />}
  </g>);
  return <>
    {[['Arrives in a burst', 12, c.axis], ['Shaped: delayed', 146, inner], ['Policed: cut', 280, c.danger]].map(([name, x, tone]) => <g key={name}>
      <Label x={x + 52} y={16} size={13} tone={tone === c.axis ? c.ink : tone}>{name}</Label>
      <path d={`M${x - 4} 120H${x + 106}`} stroke={c.axis} strokeWidth="1.6" />
      <path d={`M${x - 4} 90H${x + 106}`} stroke={c.warning} strokeWidth="1.8" strokeDasharray="5 3" />
    </g>)}
    {bars(12, [76, 76, 28, 0, 0, 0], link)}
    {bars(146, [30, 30, 30, 30, 30, 30], inner)}
    {bars(280, [76, 76, 28, 0, 0, 0], link, 30)}
    <Label x={64} y={140} size={13} tone={c.warning}>agreed rate</Label>
    <Label x={198} y={140} size={13} tone={c.muted}>all sent, later</Label>
    <Label x={332} y={140} size={13} tone={c.muted}>excess dropped</Label>
  </>;
}

function LostReceipt() {
  return <>
    <Ladder actors={[{ x: 70, label: 'Station' }, { x: 270, label: 'Collector' }]} step={56} messages={[
      { from: 0, to: 1, label: 'store NB-358', tone: app },
      { from: 1, to: 0, label: 'receipt', tone: inner, lost: true },
      { from: 0, to: 1, label: 'retry NB-358', tone: app },
      { from: 1, to: 0, label: 'same receipt', tone: inner },
    ]} />
    <Device kind="database" x={350} y={92} tone={inner} scale={0.85} />
    <Label x={350} y={122} size={13} tone={inner}>1 row</Label>
    <Arrow x1={274} y1={74} x2={332} y2={88} color={inner} width={1.8} />
    <Label x={282} y={194} anchor="start" size={13}>seen before:</Label>
    <Label x={282} y={210} anchor="start" size={13}>still 1 row</Label>
    <path d="M58 60V156" stroke={c.warning} strokeWidth="3" />
    <Label x={52} y={112} anchor="end" size={13} tone={c.warning}>wait</Label>
  </>;
}

function RequestVersusPublish() {
  return <>
    <Tag y={16} tone={link}>REQUEST–REPLY</Tag>
    <Device kind="sensor" x={40} y={54} tone={app} scale={0.85} /><Device kind="server" x={350} y={54} tone={link} scale={0.85} />
    <Arrow x1={62} y1={48} x2={328} y2={48} color={app} /><Arrow x1={328} y1={62} x2={62} y2={62} color={link} />
    <Label x={196} y={40} size={13}>question</Label><Label x={196} y={80} size={13}>answer, or a timeout</Label>
    <path d="M8 96H392" stroke={c.line} />
    <Tag y={118} tone={inner}>PUBLISH–SUBSCRIBE</Tag>
    <Device kind="sensor" x={40} y={162} tone={app} scale={0.85} />
    <Arrow x1={62} y1={162} x2={144} y2={162} color={app} />
    <Box x={148} y={140} w={104} h={44} lines={['Broker', 'topic: levels']} size={13.5} tone={inner} strong />
    {[136, 162, 188].map((y, i) => <g key={y}>
      <Arrow x1={256} y1={162} x2={330} y2={y} color={inner} width={1.8} />
      <circle cx="342" cy={y} r="8" fill={inner} fillOpacity=".25" stroke={inner} strokeWidth="1.8" />
      <Label x={356} y={y + 5} anchor="start" size={13}>{['alert', 'map', 'log'][i]}</Label></g>)}
    <Label x={100} y={206} size={13} tone={c.muted}>sender never meets the readers</Label>
  </>;
}

function DeadlineBudget() {
  return <>
    <Tracks x={12} y={34} w={376} domain={[0, 3]} ticks={[0, 1, 2, 3]} unit="seconds" rowHeight={36} gap={8} tracks={[{
      label: '', spans: [
        { from: 0, to: 1, label: 'attempt 1', tone: c.danger }, { from: 1, to: 1.4, label: 'pause', tone: c.axis, dash: '4 3' },
        { from: 1.4, to: 2.4, label: 'attempt 2', tone: c.danger }, { from: 2.4, to: 3, label: '0.6 left', tone: inner },
      ],
    }]} />
    <Label x={12} y={20} anchor="start" size={13}>Whole deadline: 3 s</Label>
    <path d="M388 24V80" stroke={c.warning} strokeWidth="3" />
    <Label x={380} y={20} anchor="end" size={13} tone={c.warning}>stop here</Label>
  </>;
}

function EvidenceBoundary() {
  return <>
    <Region x={6} y={20} w={216} h={128} label="The sensor can see" tone={inner} />
    <Region x={230} y={20} w={164} h={128} label="Only logs show" tone={c.warning} />
    <Device kind="sensor" x={44} y={76} label="Sensor" tone={app} size={13} />
    <Device kind="gateway" x={196} y={76} label="Proxy" tone={c.violet} size={13} />
    <Device kind="server" x={356} y={76} label="Collector" tone={c.axis} size={13} />
    <Arrow x1={68} y1={68} x2={170} y2={68} color={app} />
    <Arrow x1={170} y1={86} x2={68} y2={86} color={c.danger} />
    <Label x={120} y={58} size={13}>NB-358</Label>
    <Label x={120} y={106} size={13} mono tone={c.danger}>503</Label>
    <line x1="222" x2="330" y1="76" y2="76" stroke={c.axis} strokeWidth="2" strokeDasharray="4 5" />
    <Label x={276} y={82} size={18} weight={750} tone={c.warning}>?</Label>
    <Label x={8} y={172} anchor="start" size={13} tone={inner}>Proven: name, route, connection,</Label>
    <Label x={8} y={189} anchor="start" size={13} tone={inner}>identity, and an HTTP answer</Label>
    <Label x={8} y={214} anchor="start" size={13} tone={c.warning}>Ask next: did the proxy reach the collector?</Label>
    <Label x={8} y={231} anchor="start" size={13} tone={c.warning}>Did the collector store NB-358?</Label>
  </>;
}

function Traceroute() {
  const xs = [30, 138, 246, 362];
  return <>
    <Wire d="M30 40H362" width={2.4} />
    <Device kind="laptop" x={30} y={40} tone={app} label="You" size={13} labelY={28} />
    <Device kind="router" x={138} y={40} tone={link} label="Hop 1" size={13} /><Device kind="router" x={246} y={40} tone={link} label="Hop 2" size={13} />
    <Device kind="server" x={362} y={40} tone={inner} label="Target" size={13} />
    {[1, 2, 3].map(budget => {
      const y = 100 + (budget - 1) * 36;
      const silent = budget === 2;
      return <g key={budget}>
        <Label x={8} y={y + 5} anchor="start" size={13} mono>{budget}</Label>
        <Arrow x1={30} y1={y - 4} x2={xs[budget]} y2={y - 4} color={app} />
        {silent ? <><line x1="232" x2="190" y1={y + 8} y2={y + 8} stroke={c.warning} strokeWidth="2" strokeDasharray="4 4" /><Label x={176} y={y + 13} size={13} tone={c.warning}>no reply</Label></>
          : <Arrow x1={xs[budget]} y1={y + 8} x2={30} y2={y + 8} color={inner} dashed="5 4" />}
      </g>;
    })}
    <Label x={200} y={206} size={13} tone={c.muted}>Hop 2 stays silent, yet the target answers: hop 2 is forwarding</Label>
  </>;
}

function MtuBlackHole() {
  return <>
    <Label x={56} y={16} size={13} tone={c.muted}>inner packet</Label><Label x={222} y={16} size={13} tone={c.muted}>tunnel fits 1450 B</Label>
    {[[60, 1200, true], [140, 1470, false]].map(([y, bytes, ok]) => <g key={bytes}>
      <rect x="8" y={y - (ok ? 14 : 24)} width="92" height={ok ? 28 : 48} rx="3" fill={ok ? inner : c.danger} fillOpacity=".2" stroke={ok ? inner : c.danger} strokeWidth="1.8" />
      <Label x={54} y={y + 5} mono size={13} halo="none">{bytes} B</Label>
      <rect x="168" y={y - 34} width="108" height="14" fill={c.axis} fillOpacity=".5" /><rect x="168" y={y + 20} width="108" height="14" fill={c.axis} fillOpacity=".5" />
      <Arrow x1={104} y1={y} x2={ok ? 340 : 162} y2={y} color={ok ? inner : c.danger} width={2.6} />
      {ok ? <Tick x={360} y={y} /> : <Cross x={184} y={y} />}
    </g>)}
    <Label x={296} y={136} anchor="start" size={13} tone={c.danger}>dropped, and</Label>
    <Label x={296} y={152} anchor="start" size={13} tone={c.danger}>no one told you</Label>
    <Label x={200} y={200} size={13} tone={c.muted}>Small requests work, large ones hang</Label>
  </>;
}

function TwoDesigns() {
  const design = (x, title, fallback) => <g transform={`translate(${x} 0)`}>
    <Label x={92} y={16} weight={700}>{title}</Label>
    <Box x={6} y={28} w={80} h={30} lines={['Alerts']} size={13} tone={app} /><Box x={98} y={28} w={80} h={30} lines={['Archive']} size={13} tone={link} />
    <Wire d="M138 58V82H92V118" tone={c.danger} dash="4 4" width={2.4} />
    {!fallback && <Wire d="M46 58V82H92" tone={c.danger} dash="4 4" width={2.4} />}
    <Cross x={92} y={102} size={8} /><Label x={108} y={107} anchor="start" size={13} tone={c.danger}>uplink cut</Label>
    {fallback && <><Wire d="M30 58V160H70" tone={inner} width={2.8} /><Label x={38} y={136} anchor="start" size={13} tone={inner}>radio</Label></>}
    <Device kind="server" x={92} y={148} tone={c.axis} scale={0.85} /><Label x={92} y={182} size={13}>Collector</Label>
    <Label x={92} y={206} size={13} tone={fallback ? inner : c.danger}>{fallback ? 'Alerts continue,' : 'Both services stop'}</Label>
    {fallback && <Label x={92} y={222} size={13} tone={link}>archive waits for replay</Label>}
  </g>;
  return <>{design(4, 'A · one uplink', false)}{design(208, 'B · alert fallback', true)}<path d="M200 8V222" stroke={c.line} /></>;
}

function SurvivorPercentile() {
  const row = (y, title, good, lost, p95, tone) => <g>
    <Label x={8} y={y} anchor="start" size={13.5}>{title}</Label>
    {Array.from({ length: 20 }, (_, i) => <rect key={i} x={8 + i * 19.4} y={y + 8} width="15" height="22" rx="2"
      fill={i < good ? link : 'none'} fillOpacity=".35" stroke={i < good ? link : c.danger} strokeDasharray={i < good ? undefined : '3 2'} strokeWidth="1.4" />)}
    <Label x={8} y={y + 48} anchor="start" size={13} tone={tone}>{p95}</Label>
    <Label x={392} y={y + 48} anchor="end" size={13} tone={c.danger}>{lost}</Label>
  </g>;
  return <>
    {row(18, 'Before', 20, '1% missing (too few to draw)', 'p95 120 ms', c.muted)}
    {row(100, 'After', 14, '30% missing', 'p95 80 ms', c.muted)}
    <Label x={200} y={176} size={13}>The slow ones vanished, so the survivors look faster</Label>
  </>;
}

function FailoverBudget() {
  return <Tracks x={92} y={32} w={294} domain={[0, 2]} limit={{ at: 2, label: 'must be back by 2 s' }} ticks={[0, 0.5, 1, 1.5, 2]} unit="seconds after the uplink fails" tracks={[
    { label: 'Notice', spans: [{ from: 0, to: 1, label: '1.0', tone: c.danger }] },
    { label: 'Switch', spans: [{ from: 1, to: 1.3, label: '0.3', tone: c.warning }] },
    { label: 'Reconnect', spans: [{ from: 1.3, to: 1.6, label: '0.3', tone: link }] },
    { label: 'Margin', spans: [{ from: 1.6, to: 2, label: '0.4', tone: inner, dash: '4 3' }] },
  ]} />;
}

export default {
  'segments-and-policy': [232, VlanSwitch],
  'policy-matrix': [252, StatefulFirewall],
  'proxies-and-balancers': [258, Mediators],
  'virtual-networks': [282, ContainerPath],
  'stable-service-name': [188, StableName],
  'overlay-packet': [188, Overlay],
  'traffic-classes': [160, ServiceClasses],
  schedulers: [160, Schedulers],
  'shape-or-police': [150, ShapeOrPolice],
  'distributed-delivery': [ladderHeight(4, { step: 56 }), LostReceipt],
  'request-or-publish': [214, RequestVersusPublish],
  'deadline-budget': [120, DeadlineBudget],
  'evidence-stages': [240, EvidenceBoundary],
  'traceroute-probes': [216, Traceroute],
  'packet-too-big': [210, MtuBlackHole],
  'network-design-review': [230, TwoDesigns],
  'survivor-percentile': [186, SurvivorPercentile],
  'failover-budget': [240, FailoverBudget],
};
