import React from 'react';
import {
  Arrow, Box, c, Cross, Device, Fields, Label, layerTone, Region, Tag, Wire,
} from '../../../components/lab/SystemFigure.jsx';

const { application: app, transport: inner, internet, link } = layerTone;

function StationPath() {
  return <>
    <Region x={6} y={22} w={226} h={118} label="Field network" tone={link} />
    <Region x={262} y={22} w={132} h={118} label="Office network" tone={inner} />
    <Wire d="M40 74H354" tone={c.axis} width={3} />
    <Device kind="sensor" x={40} y={74} label="Sensor" sub="endpoint" tone={app} />
    <Device kind="switch" x={138} y={74} label="Switch" sub="same network" tone={link} />
    <Device kind="router" x={247} y={74} label="Router" sub="joins both" tone={c.violet} />
    <Device kind="server" x={350} y={74} label="Collector" sub="endpoint" tone={app} />
    <Arrow x1={40} y1={164} x2={350} y2={164} color={app} />
    <Label x={196} y={184} tone={app}>River reading · 1.42 m</Label>
  </>;
}

function SharedLink() {
  const slots = [['R', app], ['V', link], ['V', link], ['R', app], ['V', link], ['V', link]];
  return <>
    <Device kind="sensor" x={34} y={48} label="River" tone={app} size={13} />
    <Device kind="laptop" x={34} y={130} label="Video" tone={link} size={13} labelY={30} />
    <Wire d="M56 48H104V80M56 130H78V91H82" tone={c.axis} />
    <Device kind="switch" x={104} y={91} tone={c.violet} label="Queue" size={13} labelY={28} />
    <rect x="134" y="78" width="258" height="26" rx="4" fill={c.surfaceMuted} stroke={c.axis} />
    {slots.map(([name, tone], index) => <g key={index}>
      <rect x={138 + index * 42} y="82" width="38" height="18" rx="2" fill={tone} fillOpacity=".25" stroke={tone} strokeWidth="1.5" />
      <Label x={157 + index * 42} y={96} size={13} halo="none">{name}</Label>
    </g>)}
    <Label x={263} y={64}>One link, one packet at a time</Label>
    <Arrow x1={138} y1={126} x2={388} y2={126} color={c.muted} width={1.6} />
    <Label x={263} y={146} size={13} tone={c.muted}>order of transmission</Label>
  </>;
}

function Layering() {
  const row = (y, x, items) => <Fields x={x} y={y} w={394 - x} h={32} items={items} />;
  const reading = { label: 'Reading 1.42 m', size: 130, tone: app, strong: true };
  const tcp = { label: 'Ports', size: 52, tone: inner };
  const ip = { label: 'IP addr', size: 60, tone: c.violet };
  return <>
    <Tag y={14} tone={app}>APPLICATION</Tag>
    {row(22, 238, [reading])}
    <Tag y={76} tone={inner}>TRANSPORT adds ports</Tag>
    {row(84, 176, [tcp, reading])}
    <Tag y={138} tone={c.violet}>INTERNET adds end addresses</Tag>
    {row(146, 104, [ip, tcp, reading])}
    <Tag y={200} tone={link}>LINK adds next-hop addresses and a check</Tag>
    {row(208, 6, [{ label: 'MAC addr', size: 76, tone: link }, ip, tcp, reading, { label: 'Check', size: 50, tone: link }])}
    <Label x={200} y={262} size={13} tone={c.muted}>The reading is unchanged inside every wrapper</Label>
  </>;
}

function LayerMaps() {
  const osi = [
    ['7', 'Application'], ['6', 'Presentation'], ['5', 'Session'], ['4', 'Transport'], ['3', 'Network'], ['2', 'Data link'], ['1', 'Physical'],
  ];
  const right = [['Application', 0, 3, app], ['Transport', 3, 1, inner], ['Internet', 4, 1, c.violet], ['Link', 5, 2, link]];
  const y = index => 28 + index * 32;
  return <>
    <Tag x={12} y={16}>OSI · 7 LAYERS</Tag>
    <Tag x={238} y={16}>INTERNET · 4 LAYERS</Tag>
    {right.map(([name, from, count, tone]) => <g key={name}>
      <path d={`M162 ${y(from)}H238V${y(from + count) - 4}H162Z`} fill={tone} fillOpacity=".1" />
      <Box x={238} y={y(from)} w={150} h={count * 32 - 4} lines={[name]} tone={tone} strong />
    </g>)}
    {osi.map(([number, name], index) => {
      const tone = right.find(([, from, count]) => index >= from && index < from + count)[3];
      return <g key={number}>
        <Box x={12} y={y(index)} w={150} h={28} tone={tone} lines={[`${number} ${name}`]} size={13} />
      </g>;
    })}
  </>;
}

function WhoOpensWhat() {
  const layers = [['Reading', app], ['Ports', inner], ['IP', c.violet], ['MAC', link]];
  const devices = [['sensor', 'Sensor', 4, 50], ['switch', 'Switch', 1, 150], ['router', 'Router', 2, 250], ['server', 'Collector', 4, 350]];
  const top = 20;
  return <>
    {devices.map(([kind, name, depth, x]) => <g key={name}>
      {layers.map(([label, tone], index) => {
        const read = layers.length - index <= depth;
        return <g key={label} opacity={read ? 1 : 0.62}>
          <Box x={x - 38} y={top + index * 30} w={76} h={26} tone={tone} strong={read} dash={read ? undefined : '3 3'} lines={[label]} size={13} />
        </g>;
      })}
      <Device kind={kind} x={x} y={172} label={name} tone={c.axis} />
    </g>)}
    <Wire d="M72 172H124M176 172H228M272 172H324" width={3} />
    <Label x={200} y={232} size={13} tone={c.muted}>Solid = opened and used here · dashed = carried unopened</Label>
  </>;
}

function EthernetFrame() {
  return <>
    <Fields x={6} y={36} w={388} h={46} size={13} items={[
      { label: 'To', above: '6 B', size: 62, tone: link, strong: true },
      { label: 'From', above: '6 B', size: 62, tone: link, strong: true },
      { label: 'Type', above: '2 B', size: 48, tone: c.axis },
      { label: 'Payload: the IP packet', above: '46 to 1500 B', size: 162, tone: internet },
      { label: 'FCS', above: '4 B', size: 54, tone: c.warning },
    ]} />
    <Wire d="M6 92v8H122v-8" tone={link} width={1.6} />
    <Label x={68} y={120} size={13} tone={link}>MAC addresses</Label>
    <Label x={156} y={104} size={13} tone={c.muted}>what is</Label>
    <Label x={156} y={120} size={13} tone={c.muted}>inside</Label>
    <Label x={367} y={104} size={13} tone={c.warning}>damage</Label>
    <Label x={367} y={120} size={13} tone={c.warning}>check</Label>
    <Label x={200} y={150} mono size={13} tone={c.muted}>02:00:00:00:00:65 = 6 bytes = 48 bits</Label>
  </>;
}

function SwitchPanel({ x, title, from, to, table }) {
  const [wanted] = to;
  const hosts = [['S', 24, 50], ['G', 102, 50], ['D', 63, 146]];
  const centre = [63, 98];
  const point = name => hosts.find(host => host[0] === name).slice(1);
  const edge = ([hx, hy], reverse) => {
    const dx = centre[0] - hx; const dy = centre[1] - hy; const len = Math.hypot(dx, dy);
    const near = [hx + dx * 17 / len, hy + dy * 17 / len];
    const far = [hx + dx * (len - 16) / len, hy + dy * (len - 16) / len];
    return reverse ? [far, near] : [near, far];
  };
  return <g transform={`translate(${x} 0)`}>
    <Label x={63} y={16} weight={700}>{title}</Label>
    {hosts.map(([name, hx, hy]) => {
      const active = name === from || to.includes(name);
      const [a, b] = edge([hx, hy], to.includes(name));
      return active
        ? <Arrow key={name} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} color={name === from ? app : name === wanted ? inner : c.warning}
          width={2.6} dashed={name === from || name === wanted ? undefined : '4 3'} />
        : <line key={name} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={c.axis} strokeDasharray="3 4" />;
    })}
    <Device kind="switch" x={centre[0]} y={centre[1]} tone={c.violet} scale={0.75} />
    {hosts.map(([name]) => {
      const [hx, hy] = point(name);
      return <g key={name}>
        <circle cx={hx} cy={hy} r="14" fill={c.plot} stroke={name === from ? app : name === wanted ? inner : to.includes(name) ? c.warning : c.axis} strokeWidth="2" />
        <Label x={hx} y={hy + 5} halo="none">{name}</Label>
      </g>;
    })}
    {[['1', 32, 84], ['2', 94, 84], ['3', 77, 127]].map(([port, px, py]) => <Label key={port} x={px} y={py} size={13} mono tone={c.muted}>{port}</Label>)}
    <rect x="6" y="172" width="114" height="60" rx="5" fill={c.surfaceMuted} stroke={c.line} />
    <Label x={63} y={190} size={13} weight={650}>Table after</Label>
    <Label x={63} y={207} size={13} mono tone={c.muted}>{table[0]}</Label>
    <Label x={63} y={224} size={13} mono tone={c.muted}>{table[1]}</Label>
  </g>;
}

function SwitchLearning() {
  return <>
    <SwitchPanel x={0} title="1 · S sends to G" from="S" to={['G', 'D']} table={['S on port 1', 'G unknown']} />
    <SwitchPanel x={137} title="2 · G replies" from="G" to={['S']} table={['S on port 1', 'G on port 2']} />
    <SwitchPanel x={274} title="3 · S again" from="S" to={['G']} table={['S on port 1', 'G on port 2']} />
    <path d="M133 26V228M270 26V228" stroke={c.line} />
  </>;
}

function SwitchLoop() {
  const triangle = (x, blocked) => {
    const nodes = [[x + 90, 52], [x + 30, 138], [x + 150, 138]];
    return <g>
      <Wire d={`M${nodes[1][0]} ${nodes[1][1]}L${nodes[0][0]} ${nodes[0][1]}L${nodes[2][0]} ${nodes[2][1]}`} tone={blocked ? inner : c.danger} width={3} />
      <Wire d={`M${nodes[1][0]} ${nodes[1][1]}H${nodes[2][0]}`} tone={blocked ? c.axis : c.danger} width={3} dash={blocked ? '4 5' : undefined} />
      {!blocked && <path d={`M${x + 78} 96a18 18 0 1 1 5 18`} fill="none" stroke={c.danger} strokeWidth="2.4" />}
      {!blocked && <path d={`M${x + 88} 108l-7 6 8 4`} fill="none" stroke={c.danger} strokeWidth="2.4" />}
      {blocked && <Cross x={x + 90} y={138} />}
      {nodes.map(([nx, ny], index) => <Device key={index} kind="switch" x={nx} y={ny} tone={c.violet} scale={0.85} />)}
    </g>;
  };
  return <>
    <Label x={98} y={18} weight={700}>Every link forwarding</Label>
    <Label x={302} y={18} weight={700}>One link held back</Label>
    {triangle(8, false)}
    {triangle(212, true)}
    <path d="M200 8V188" stroke={c.line} />
    <Label x={98} y={176} size={13} tone={c.danger}>Copies circle forever</Label>
    <Label x={302} y={176} size={13} tone={inner}>Every switch still connected</Label>
  </>;
}

function AddressAnatomy() {
  const bits = [0, 1, 0, 0, 1, 1, 0, 1];
  const values = [128, 64, 32, 16, 8, 4, 2, 1];
  return <>
    <Tag y={14}>IPv4 · 4 octets of 8 bits</Tag>
    <Fields x={6} y={22} w={388} h={34} mono items={[
      { label: '192', size: 1, tone: link }, { label: '0', size: 1, tone: link }, { label: '2', size: 1, tone: link }, { label: '77', size: 1, tone: app, strong: true },
    ]} />
    <path d="M297 56L38 92H362L394 56Z" fill={app} fillOpacity=".07" />
    {bits.map((bit, index) => <g key={index}>
      <Label x={58 + index * 40.5} y={106} size={13} mono tone={c.muted} weight={500}>{values[index]}</Label>
      <rect x={38 + index * 40.5} y="112" width="40.5" height="30" fill={index < 2 ? link : app} fillOpacity={bit ? 0.3 : 0.06}
        stroke={index < 2 ? link : app} strokeWidth="1.5" />
      <Label x={58 + index * 40.5} y={132} mono halo="none" weight={bit ? 750 : 500}>{bit}</Label>
    </g>)}
    <Label x={78} y={162} size={13} tone={link}>network = 64</Label>
    <Label x={240} y={162} size={13} tone={app}>inside it = 8 + 4 + 1 = 13</Label>
    <Label x={200} y={184} mono size={13}>64 + 13 = 77</Label>
    <Tag y={216}>IPv6 · 8 groups of 16 bits</Tag>
    <Fields x={6} y={224} w={388} h={30} mono items={['2001', '0db8', '0', '0', '0', '0', '0', '0077'].map((label, index) => ({
      label, size: 1, tone: index > 1 && index < 7 ? c.axis : inner, dash: index > 1 && index < 7 ? '3 3' : undefined,
    }))} />
    <Wire d="M103 260v7H345v-7" tone={c.axis} width={1.5} />
    <Label x={224} y={284} size={13} tone={c.muted}>one run of zeros becomes ::</Label>
    <Label x={200} y={306} mono tone={inner}>2001:db8::77</Label>
  </>;
}

function AddressScope() {
  return <>
    <Region x={6} y={16} w={388} h={188} label="Routable: other networks can reach it" tone={inner} fill={0.05} dash={null} />
    <Region x={26} y={48} w={262} h={142} label="Link-local: this link only" tone={link} fill={0.07} dash={null} />
    <Region x={46} y={82} w={136} h={92} label="Loopback" tone={app} fill={0.1} dash={null} />
    <Device kind="laptop" x={114} y={118} tone={app} label="This host" size={13} labelY={29} />
    <Label x={114} y={166} size={13} mono tone={app}>::1</Label>
    <Device kind="router" x={234} y={112} tone={link} label="Neighbour" size={13} labelY={31} />
    <Label x={234} y={166} size={13} mono tone={link}>fe80::65</Label>
    <Device kind="server" x={342} y={112} tone={inner} label="Collector" size={13} labelY={31} />
    <Label x={342} y={164} size={13} mono tone={inner}>2001:db8:</Label>
    <Label x={342} y={181} size={13} mono tone={inner}>12:2::40</Label>
  </>;
}

function HopBudget() {
  const xs = [38, 146, 254, 362];
  const budget = [3, 2, 1, 0];
  return <>
    <Wire d="M38 60H254" tone={link} width={3} />
    <Wire d="M254 60H362" tone={c.danger} width={2} dash="4 5" />
    <Device kind="sensor" x={38} y={60} label="Sender" tone={app} />
    {[1, 2, 3].map(index => <Device key={index} kind="router" x={xs[index]} y={60} label={'Router ' + index} tone={index === 3 ? c.danger : link} />)}
    {[0, 1, 2].map(index => <g key={index}>
      <rect x={xs[index] + 39} y="24" width="30" height="24" rx="4" fill={c.plot} stroke={app} strokeWidth="1.8" />
      <Label x={xs[index] + 54} y={41} mono halo="none">{budget[index]}</Label>
    </g>)}
    <Cross x={385} y={40} />
    <Label x={196} y={124} size={13} tone={c.muted}>Each router takes one from the hop budget.</Label>
    <Label x={196} y={142} size={13} tone={c.danger}>1 − 1 = 0, so Router 3 discards the packet.</Label>
  </>;
}

export default {
  'network-paths': [198, StationPath],
  'shared-link': [170, SharedLink],
  layering: [272, Layering],
  'layer-maps': [260, LayerMaps],
  'who-opens-what': [244, WhoOpensWhat],
  'ethernet-frame': [162, EthernetFrame],
  'ethernet-switching': [240, SwitchLearning],
  'switch-loop': [196, SwitchLoop],
  'address-anatomy': [316, AddressAnatomy],
  'address-scope': [212, AddressScope],
  'hop-budget': [152, HopBudget],
};
