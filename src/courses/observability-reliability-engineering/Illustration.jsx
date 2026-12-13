import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { Arrow, HaloLabel, svgColors as c } from '../../components/lab/FigureKit.jsx';

function Label({ x, y, children, fill = c.ink, anchor = 'middle' }) {
  return <HaloLabel x={x} y={y} size={15} weight={600} fill={fill} anchor={anchor}>{children}</HaloLabel>;
}

function Journey() {
  const stages = [[48, 'Browser'], [145, 'Edge'], [244, 'Reading API'], [352, 'Sources']];
  return <>
    {stages.map(([x, name], i) => <g key={name}>
      <Label x={x} y={25}>{name}</Label>
      <path d={`M${x} 36V209`} stroke={c.axis} strokeDasharray="4 4" />
      {i > 0 && <rect x={x - 6} y={39 + 23 * i} width="12" height={160 - 46 * i} rx="3"
        stroke={c.secondary} strokeWidth="2" fill={c.secondary} fillOpacity=".24" />}
      {i < stages.length - 1 && <>
        <Arrow x1={x + 7} x2={stages[i + 1][0] - 7} y1={62 + 23 * i} y2={62 + 23 * i} color={c.primary} />
        <Arrow x2={x + 7} x1={stages[i + 1][0] - 7} y1={176 - 23 * i} y2={176 - 23 * i} color={c.secondary} dashed="6 3" />
      </>}
    </g>)}
    <Label x={95} y={52} fill={c.primary}>Request</Label>
    <Label x={95} y={199} fill={c.secondary}>Reading</Label>
    <Arrow x1={22} y1={61} x2={22} y2={176} doubleEnded color={c.accent} />
    <Label x={200} y={233} fill={c.accent}>Browser measures the full round trip</Label>
  </>;
}

function Collection() {
  return <>
    <rect x="124" y="12" width="180" height="195" rx="10" fill={c.primary} fillOpacity=".06" stroke={c.axis} strokeDasharray="5 4" />
    <Label x={214} y={35}>Collector</Label>
    {['Metrics', 'Logs', 'Traces'].map((name, i) => <g key={name} transform={`translate(0 ${64 + 54 * i})`}>
      <Label x={44} y={-15}>{name}</Label>
      {i === 0 && <path d="M12 11l14-7 12 4 13-14 10 12 16-7" fill="none" stroke={c.primary} strokeWidth="3" />}
      {i === 1 && [44, 65, 53].map((w, j) => <path key={w} d={`M12 ${j * 7 - 6}h${w}`} stroke={c.secondary} strokeWidth="3" />)}
      {i === 2 && [0, 1, 2].map(j => <rect key={j} x={12 + 11 * j} y={j * 8 - 6} width={64 - 16 * j} height="5" fill={c.violet} />)}
      <Arrow x1={84} x2={136} y1={0} y2={0} color={c.muted} />
      <path d="M138 0h24" stroke={c.primary} strokeWidth="2" />
    </g>)}
    <rect x="162" y="46" width="102" height="57" rx="6" stroke={c.primary} fill={c.surface} strokeWidth="2" />
    <Label x={213} y={69}>Receive</Label><Label x={213} y={91}>+ process</Label>
    <path d="M162 64v108" stroke={c.primary} strokeWidth="2" />
    <Arrow x1={213} x2={213} y1={104} y2={135} />
    {[0, 1, 2, 3, 4].map(i => <rect key={i} x={179 + i * 20} y={138} width="16" height="26" rx="2"
      fill={c.warning} fillOpacity={i < 2 ? 0 : 0.35} stroke={c.warning} strokeWidth="1.8" strokeDasharray={i < 2 ? '3 2' : undefined} />)}
    <Label x={230} y={189} fill={c.warning}>Export queue</Label>
    <Arrow x1={278} x2={325} y1={151} y2={151} color={c.secondary} />
    <path d="M328 124v52a30 9 0 0 0 60 0v-52" fill={c.secondary} fillOpacity=".16" stroke={c.secondary} strokeWidth="2" />
    <ellipse cx="358" cy="124" rx="30" ry="9" fill={c.plot} stroke={c.secondary} strokeWidth="2" />
    <Label x={358} y={103}>Storage</Label>
    <Label x={200} y={234}>A slow export fills the empty slots.</Label>
  </>;
}

function Recovery() {
  return <>
    <path d="M40 95H360" stroke={c.axis} strokeWidth="2" />
    {Array.from({ length: 21 }, (_, i) => <path key={i} d={`M${40 + i * 16} 95v${i % 4 ? 5 : 10}`} stroke={c.axis} />)}
    {[[40, '12:00', 'Copy'], [168, '12:08', 'Outage'], [360, '12:20', 'Verified']].map(([x, time, label]) => <g key={time}>
      <Label x={x} y={30}>{label}</Label><Label x={x} y={55} fill={c.muted}>{time}</Label>
      <line x1={x} x2={x} y1={65} y2={199} stroke={c.muted} strokeDasharray="4 3" />
      <circle cx={x} cy={95} r={5} fill={c.ink} />
    </g>)}
    <rect x={40} y={113} width={128} height={32} fill={c.warning} fillOpacity=".12" stroke={c.warning} strokeWidth={2} strokeDasharray="6 3" />
    <Label x={104} y={134} fill={c.warning}>8 min</Label>
    <Label x={182} y={134} anchor="start">Data age</Label>
    <rect x={168} y={159} width={192} height={32} fill={c.primary} fillOpacity=".12" stroke={c.primary} strokeWidth={2} />
    <Label x={264} y={181} fill={c.primary}>12 min</Label>
    <Label x={154} y={181} anchor="end">Interruption</Label>
    <Arrow x1={40} x2={360} y1={217} y2={217} color={c.muted} />
    <Label x={200} y={240}>Time advances in minutes</Label>
  </>;
}

const figures = {
  'observe-a-service': ['A rendered reading crosses four boundaries',
    'Follow the solid request arrows down and the dashed replies back. Each bar shows how long a service handles the request, including time waiting for a dependency. A browser check can also verify appearance and freshness.', Journey],
  'collect-and-sample': ['Follow one signal through collection',
    'Measurements, log records and trace spans reach a collector. It processes them and holds batches for export. If storage stops accepting data, the queue can fill and new evidence may be lost.', Collection],
  'recovery-and-backups': ['Restore time and data loss are distinct intervals',
    'The newest recoverable copy is eight minutes older than the disruption. The service is unavailable for twelve minutes until the restored system passes verification.', Recovery],
};

export default function Illustration({ lesson }) {
  const [title, caption, Diagram] = figures[lesson.id];
  return <StaticFigure fitPhone title={title} caption={caption} viewBox="0 0 400 254"><Diagram /></StaticFigure>;
}
