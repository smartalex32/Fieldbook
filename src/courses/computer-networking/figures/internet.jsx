import React from 'react';
import {
  Arrow, Box, c, Cross, Device, Fields, Label, layerTone, Ladder, ladderHeight, Region, Tag, Tick, Wire,
} from '../../../components/lab/SystemFigure.jsx';

const { application: app, transport: inner, internet, link } = layerTone;

function PrefixRuler() {
  const px = value => 10 + value * 380 / 256;
  return <>
    <Label x={200} y={18} mono size={13}>192.0.2.0/24 · 256 addresses</Label>
    <rect x="10" y="28" width="380" height="24" fill={c.axis} fillOpacity=".12" stroke={c.axis} />
    {[0, 64, 128, 192].map(start => <g key={start}>
      <rect x={px(start)} y="62" width={95} height="36" fill={start === 64 ? link : c.axis} fillOpacity={start === 64 ? 0.25 : 0.06}
        stroke={start === 64 ? link : c.axis} strokeWidth={start === 64 ? 2.2 : 1.2} />
      <Label x={px(start) + 47.5} y={85} mono size={13} halo="none">.{start}/26</Label>
    </g>)}
    {[0, 64, 128, 192, 256].map(value => <Label key={value} x={px(value)} y={118} size={13} mono weight={500} tone={c.muted}
      anchor={value === 0 ? 'start' : value === 256 ? 'end' : 'middle'}>{value === 256 ? '255' : value}</Label>)}
    <path d={`M${px(77)} 24V104`} stroke={app} strokeWidth="2.4" />
    <circle cx={px(77)} cy="40" r="5" fill={app} />
    <Label x={px(77) + 10} y={45} anchor="start" size={13} mono tone={app}>.77</Label>
    <Label x={200} y={144} size={13} tone={c.muted}>Two more fixed bits cut the /24 into four equal /26 blocks</Label>
  </>;
}

function InteriorAddresses() {
  return <>
    <Label x={200} y={16} mono size={13}>192.0.2.64/26 used as one ordinary subnet</Label>
    <Fields x={6} y={30} w={388} h={40} mono items={[
      { label: '.64', size: 58, tone: c.warning, strong: true }, { label: '.65', size: 52, tone: inner }, { label: '.66', size: 52, tone: inner },
      { label: '· · ·', size: 116, tone: inner }, { label: '.126', size: 52, tone: inner }, { label: '.127', size: 58, tone: c.warning, strong: true },
    ]} />
    <Label x={35} y={90} size={13} tone={c.warning}>subnet</Label>
    <Label x={35} y={106} size={13} tone={c.warning}>name</Label>
    <Label x={362} y={90} size={13} tone={c.warning}>everyone</Label>
    <Label x={362} y={106} size={13} tone={c.warning}>on it</Label>
    <Wire d="M68 78v8H318v-8" tone={inner} width={1.6} />
    <Label x={193} y={106} tone={inner}>62 for devices</Label>
    <Label x={200} y={132} mono size={13} tone={c.muted}>64 − 2 = 62</Label>
  </>;
}

function LongestMatch() {
  return <>
    <Region x={8} y={14} w={384} h={176} label="0.0.0.0/0 · default" dash={null} tone={c.axis} />
    <Region x={34} y={46} w={332} h={132} label="192.0.2.0/24 · field aggregate" dash={null} tone={c.violet} fill={0.07} />
    <Region x={64} y={80} w={210} h={84} label="192.0.2.64/26 · field link" dash={null} tone={link} fill={0.16} />
    <circle cx="150" cy="122" r="6" fill={app} />
    <Label x={162} y={127} anchor="start" mono tone={app}>192.0.2.77</Label>
    <Label x={168} y={152} size={13} tone={link} weight={700}>26 bits match: wins</Label>
    <Label x={318} y={118} size={13} tone={c.violet}>24 bits</Label>
    <Label x={318} y={134} size={13} tone={c.violet}>match</Label>
  </>;
}

function NextHop() {
  return <>
    <Tag y={14} tone={internet}>1 · CHOOSE A ROUTE</Tag>
    <Box x={8} y={24} w={164} h={44} lines={['To 198.51.100.40', 'not on my link']} tone={internet} />
    <Arrow x1={176} y1={46} x2={222} y2={46} color={c.muted} />
    <Box x={226} y={24} w={166} h={44} lines={['Next hop: router', '192.0.2.65']} tone={internet} strong />
    <Tag y={98} tone={link}>2 · FIND ITS LOCAL ADDRESS</Tag>
    <Box x={8} y={108} w={164} h={44} lines={['Who has', '192.0.2.65?']} tone={link} />
    <Arrow x1={176} y1={130} x2={222} y2={130} color={c.muted} />
    <Box x={226} y={108} w={166} h={44} lines={['MAC ends', '…00:65']} tone={link} strong />
    <Tag y={182}>3 · SEND</Tag>
    <Fields x={8} y={208} w={384} h={42} items={[
      { label: 'MAC …00:65', above: 'to the router', size: 120, tone: link, strong: true },
      { label: 'IP 198.51.100.40', above: 'to the collector', size: 160, tone: internet, strong: true },
      { label: 'Reading', size: 84, tone: app },
    ]} />
  </>;
}

const arpActors = [{ x: 62, label: 'Sensor' }, { x: 220, label: 'Router' }, { x: 338, label: 'Display' }];
function ArpExchange() {
  return <>
    {arpActors.map(({ x, label }) => <g key={label}>
      <line x1={x} x2={x} y1={28} y2={214} stroke={c.axis} strokeWidth="2" />
      <Label x={x} y={17} weight={700}>{label}</Label>
    </g>)}
    <Arrow x1={62} y1={66} x2={220} y2={76} color={c.violet} />
    <Arrow x1={62} y1={66} x2={338} y2={84} color={c.violet} dashed="5 4" />
    <Label x={152} y={52} size={13}>Who has 192.0.2.65?</Label>
    <Label x={338} y={106} size={13} tone={c.muted}>not me</Label>
    <Arrow x1={220} y1={122} x2={62} y2={132} color={inner} />
    <Label x={141} y={114} size={13}>I do: …00:65</Label>
    <Box x={8} y={142} w={108} h={28} lines={['Remember it']} size={13} tone={inner} />
    <Arrow x1={62} y1={190} x2={220} y2={200} color={app} width={2.6} />
    <Label x={146} y={183} size={13} tone={app}>Packet</Label>
  </>;
}

function Planes() {
  return <>
    <Region x={6} y={16} w={388} h={88} label="Control plane · works out the routes" tone={c.violet} />
    <Box x={24} y={42} w={104} h={44} lines={['Neighbour', 'routers']} tone={c.violet} />
    <Arrow x1={132} y1={64} x2={170} y2={64} color={c.violet} doubleEnded dashed="4 3" />
    <Box x={174} y={42} w={204} h={44} lines={['Routing protocol', 'OSPF inside, BGP between']} tone={c.violet} />
    <Arrow x1={276} y1={88} x2={276} y2={142} color={c.violet} />
    <Label x={288} y={123} anchor="start" size={13} tone={c.violet}>installs routes</Label>
    <Region x={6} y={132} w={388} h={88} label="Data plane · uses them" tone={link} />
    <Arrow x1={18} y1={180} x2={170} y2={180} color={app} width={2.6} />
    <Label x={86} y={170} size={13}>packet in</Label>
    <Box x={174} y={158} w={136} h={44} lines={['Forwarding table', 'look up, send']} size={13} tone={link} strong />
    <Arrow x1={314} y1={180} x2={386} y2={180} color={app} width={2.6} />
    <Label x={348} y={170} size={13}>out</Label>
    <Label x={90} y={202} size={13} tone={c.muted}>every packet</Label>
  </>;
}

function DeliveryScopes() {
  const panel = (x, title, hit, note, tone) => <g transform={`translate(${x} 0)`}>
    <Label x={64} y={16} weight={700} tone={tone}>{title}</Label>
    <Device kind="server" x={64} y={48} tone={tone} scale={0.8} />
    {['A', 'B', 'C'].map((name, index) => {
      const active = hit.includes(name);
      const px = 22 + index * 42;
      return <g key={name}>
        {active ? <Arrow x1={64 + (px - 64) * 0.3} y1={74} x2={px} y2={116} color={tone} width={2.4} />
          : <line x1={64 + (px - 64) * 0.3} y1={74} x2={px} y2={114} stroke={c.axis} strokeDasharray="3 4" />}
        <circle cx={px} cy={132} r="14" fill={active ? tone : c.plot} fillOpacity={active ? 0.25 : 1} stroke={active ? tone : c.axis} strokeWidth={active ? 2.2 : 1.4} />
        <Label x={px} y={137} halo="none" tone={active ? c.ink : c.muted}>{name}</Label>
      </g>;
    })}
    <Label x={64} y={170} size={13} tone={c.muted}>{note}</Label>
  </g>;
  return <>
    {panel(0, 'Unicast', ['C'], 'one address', link)}
    {panel(136, 'Broadcast', ['A', 'B', 'C'], 'everyone local', c.warning)}
    {panel(272, 'Multicast', ['A', 'C'], 'joined the group', inner)}
    <path d="M132 8V174M268 8V174" stroke={c.line} />
  </>;
}

function MulticastCopies() {
  const row = (y, copies, tone, title) => <g>
    <Tag y={y - 44} tone={tone}>{title}</Tag>
    <Device kind="server" x={32} y={y} tone={tone} scale={0.85} />
    <Device kind="router" x={250} y={y} tone={c.violet} scale={0.85} />
    {Array.from({ length: copies }, (_, index) => {
      const offset = copies === 1 ? 0 : (index - 1.5) * 9;
      return <g key={index}>
        <line x1="50" x2="232" y1={y + offset} y2={y + offset} stroke={tone} strokeWidth="2.4" />
        <rect x={112 + (copies === 1 ? 12 : index * 14)} y={y + offset - 4} width="22" height="8" fill={tone} />
      </g>;
    })}
    {[-27, -9, 9, 27].map((offset, index) => <g key={index}>
      <path d={`M267 ${y + offset / 4}L350 ${y + offset}`} stroke={tone} strokeWidth="2" />
      <circle cx="357" cy={y + offset} r="6.5" fill={c.plot} stroke={tone} strokeWidth="2" />
    </g>)}
  </g>;
  return <>
    {row(62, 4, link, 'UNICAST · 4 × 300 B = 1200 B')}
    {row(166, 1, inner, 'MULTICAST · 300 B')}
    <Label x={141} y={214} size={13} tone={c.muted}>shared link</Label>
    <Label x={338} y={214} size={13} tone={c.muted}>4 receivers</Label>
  </>;
}

const dhcp = [
  { from: 0, to: 1, label: 'Discover: any server?', dash: '5 4', tone: app },
  { from: 1, to: 0, label: 'Offer: try 192.0.2.77', tone: inner },
  { from: 0, to: 1, label: 'Request: that one, please', dash: '5 4', tone: app },
  { from: 1, to: 0, label: 'Acknowledge: yours for now', tone: inner },
];
function DhcpLease() {
  return <>
    <Ladder actors={[{ x: 60, label: 'New device' }, { x: 330, label: 'DHCP server' }]} messages={dhcp} step={56} />
    <Label x={74} y={138} anchor="start" size={13} tone={c.warning}>only provisional</Label>
    <Label x={74} y={250} anchor="start" size={13} tone={inner}>now usable</Label>
  </>;
}

function DnsLookup() {
  return <>
    <Device kind="sensor" x={36} y={96} label="Sensor" tone={app} size={13} />
    <Device kind="server" x={168} y={96} label="Resolver" sub="keeps a copy" tone={link} size={13} />
    {[['Root', '“ask .example”', 34], ['.example', '“ask its server”', 104], ['Zone server', '198.51.100.40', 174]].map(([name, note, y], index) => <g key={name}>
      <Arrow x1={190} y1={96 + (index - 1) * 8} x2={266} y2={y} color={index === 2 ? inner : c.violet} doubleEnded width={1.8} />
      <Box x={270} y={y - 22} w={124} h={44} lines={[name, note]} size={13} tone={index === 2 ? inner : c.violet} strong={index === 2} />
      <Label x={226} y={[50, 90, 154][index]} mono size={13}>{index + 2}</Label>
    </g>)}
    <Arrow x1={58} y1={86} x2={146} y2={86} color={app} />
    <Arrow x1={146} y1={106} x2={58} y2={106} color={inner} />
    <Label x={102} y={76} mono size={13}>1</Label>
    <Label x={102} y={126} mono size={13}>5</Label>
    <Label x={16} y={190} anchor="start" size={13} tone={c.muted}>A cached answer skips 2 to 4</Label>
  </>;
}

function Slaac() {
  return <>
    <Device kind="router" x={52} y={50} label="Router" tone={link} />
    <Device kind="sensor" x={52} y={150} label="Sensor" tone={app} />
    <Arrow x1={52} y1={92} x2={52} y2={124} color={link} />
    <Label x={104} y={34} anchor="start" weight={650}>Router Advertisement says</Label>
    <Label x={104} y={54} anchor="start" size={13} tone={link}>“I am a default router”</Label>
    <Label x={104} y={72} anchor="start" size={13} tone={link}>“Use prefix 2001:db8:12:1::/64”</Label>
    <Label x={104} y={114} anchor="start" size={13} tone={c.muted}>The sensor builds its own address</Label>
    <Fields x={104} y={124} w={288} h={36} mono items={[
      { label: '2001:db8:12:1', size: 1, tone: link, strong: true, note: '64 bits from the router' },
      { label: '::77', size: 1, tone: app, strong: true, note: '64 bits, its own' },
    ]} />
  </>;
}

function NatRewrite() {
  const flow = (y, left, right, tone, reverse) => <g>
    <Label x={72} y={y - 8} mono size={13}>{left}</Label>
    <Label x={318} y={y - 8} mono size={13}>{right}</Label>
    {reverse ? <><Arrow x1={394} y1={y} x2={246} y2={y} color={tone} /><Arrow x1={154} y1={y} x2={6} y2={y} color={tone} /></>
      : <><Arrow x1={6} y1={y} x2={154} y2={y} color={tone} /><Arrow x1={246} y1={y} x2={394} y2={y} color={tone} /></>}
  </g>;
  return <>
    <Tag x={6} y={16}>FIELD SIDE</Tag>
    <Tag x={394} y={16} anchor="end">PUBLIC SIDE</Tag>
    <rect x="158" y="24" width="84" height="150" rx="6" fill={c.violet} fillOpacity=".08" stroke={c.violet} strokeWidth="1.8" />
    <Device kind="router" x={200} y={52} tone={c.violet} label="Gateway" size={13} labelY={32} />
    <Label x={46} y={44} anchor="start" size={13} tone={app}>out: from</Label>
    {flow(76, '192.0.2.77:51432', '203.0.113.9:62001', app, false)}
    <Label x={46} y={114} anchor="start" size={13} tone={inner}>reply: to</Label>
    {flow(146, '192.0.2.77:51432', '203.0.113.9:62001', inner, true)}
    <Tag y={204} tone={c.violet}>REMEMBERED MAPPING</Tag>
    <Fields x={6} y={214} w={388} h={32} mono items={[
      { label: 'inside .77:51432', size: 1, tone: app }, { label: 'outside .9:62001', size: 1, tone: inner },
    ]} />
  </>;
}

function NatNoMapping() {
  return <>
    <Device kind="cloud" x={352} y={52} label="Outside" tone={c.axis} size={13} />
    <Device kind="router" x={196} y={52} label="New gateway" tone={c.violet} size={13} />
    <Device kind="sensor" x={42} y={52} label="Sensor .77" tone={app} size={13} />
    <Arrow x1={328} y1={52} x2={222} y2={52} color={link} />
    <Label x={276} y={42} size={13} mono>to :62001</Label>
    <line x1="64" x2="172" y1="52" y2="52" stroke={c.axis} strokeWidth="2" strokeDasharray="4 5" />
    <Cross x={150} y={52} />
    <Box x={106} y={106} w={182} h={46} lines={['Mapping table', 'empty after failover']} tone={c.danger} dash="5 3" />
    <Label x={196} y={176} size={13} tone={c.muted}>Same public address, but nobody knows who :62001 was</Label>
  </>;
}

function NatVersusPolicy() {
  const lanes = [
    ['Sensor to collector', 'mapped', 'rule allows', 2],
    ['Sensor to dashboard', 'mapped', 'no rule', 1],
    ['Outside to :62001', 'no mapping', 'rule allows', 0],
  ];
  return <>
    <rect x="146" y="28" width="84" height="172" rx="6" fill={internet} fillOpacity=".08" stroke={internet} strokeWidth="1.8" />
    <rect x="262" y="28" width="84" height="172" rx="6" fill={c.warning} fillOpacity=".08" stroke={c.warning} strokeWidth="1.8" />
    <Label x={188} y={18} size={13} weight={700} tone={internet}>Translation</Label>
    <Label x={304} y={18} size={13} weight={700} tone={c.warning}>Firewall</Label>
    {lanes.map(([name, mapping, rule, passed], index) => {
      const y = 72 + index * 54;
      const stop = [188, 304, 390][passed];
      return <g key={name}>
        <Label x={8} y={y - 12} anchor="start" size={13}>{name}</Label>
        <Label x={188} y={y - 12} size={13} tone={passed === 0 ? c.danger : c.muted}>{mapping}</Label>
        <Label x={304} y={y - 12} size={13} tone={passed === 1 ? c.danger : c.muted}>{rule}</Label>
        {passed === 2 ? <Arrow x1={8} y1={y + 4} x2={390} y2={y + 4} color={inner} width={2.8} />
          : <><Wire d={`M8 ${y + 4}H${stop - 10}`} tone={app} width={2.8} /><Cross x={stop} y={y + 4} /></>}
        {passed > 0 && <Tick x={passed === 2 ? 304 : 188} y={y + 4} />}
        {passed === 2 && <Tick x={188} y={y + 4} />}
      </g>;
    })}
    <Label x={200} y={222} size={13} tone={c.muted}>Traffic has to pass both</Label>
  </>;
}

function NeighbourDiscovery() {
  return <>
    <Ladder actors={[{ x: 66, label: 'Sensor' }, { x: 334, label: 'Router fe80::65' }]} step={56} bottomPad={0} messages={[
      { from: 0, to: 1, label: 'Who has fe80::65?', dash: '5 4', tone: app },
      { from: 1, to: 0, label: 'I do, at MAC …00:65', tone: inner },
    ]} />
    <Label x={326} y={82} anchor="end" size={13} tone={c.muted}>asked in a small group</Label>
    <Tag y={186}>THEN SEND</Tag>
    <Fields x={8} y={212} w={384} h={42} items={[
      { label: 'MAC …00:65', above: 'to the router', size: 104, tone: link, strong: true },
      { label: '2001:db8:12:2::40', above: 'to the collector', size: 176, tone: internet, strong: true },
      { label: 'Reading', size: 84, tone: app },
    ]} />
  </>;
}

export default {
  'prefix-ruler': [154, PrefixRuler],
  'interior-addresses': [142, InteriorAddresses],
  'longest-match': [198, LongestMatch],
  'routing-and-neighbours': [260, NextHop],
  'arp-exchange': [222, ArpExchange],
  'routing-planes': [228, Planes],
  'delivery-scope': [180, DeliveryScopes],
  'multicast-copies': [224, MulticastCopies],
  'dhcp-lease': [ladderHeight(4, { step: 56 }), DhcpLease],
  'dns-lookup': [204, DnsLookup],
  'ipv6-autoconfiguration': [196, Slaac],
  'nat-and-endpoints': [254, NatRewrite],
  'nat-lost-mapping': [186, NatNoMapping],
  'neighbour-discovery': [264, NeighbourDiscovery],
  'nat-versus-policy': [232, NatVersusPolicy],
};
