import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { AngleArc, Arrow, HaloLabel, svgColors as c } from '../../components/lab/FigureKit.jsx';

// Tones: model estimates, observed returns, operator decisions, faults and protection.
const model = c.primary;
const observed = c.secondary;
const decision = c.warning;
const fault = c.danger;
const neutral = c.axis;
const W = 450;

function Label({ x, y, children, anchor = 'middle', tone = c.ink, size = 14.2, weight = 600, mono = false, halo }) {
  return <HaloLabel x={x} y={y} anchor={anchor} fill={tone} size={size} weight={weight} mono={mono} halo={halo}>{children}</HaloLabel>;
}

/** Small mono row heading such as "DECISION · Approve an acquisition". */
function Tag({ x = 12, y, tone, children, anchor = 'start' }) {
  return <Label x={x} y={y} anchor={anchor} tone={tone} size={14.2} weight={650} mono>{children}</Label>;
}

function Node({ x, y, w, h = 46, lines, tone = model, dash, strong = false }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="6" fill={tone} fillOpacity={strong ? 0.2 : 0.11} stroke={tone}
      strokeWidth={strong ? 2.2 : 1.6} strokeDasharray={dash} />
    {lines.map((line, index) => <HaloLabel key={index} x={x + w / 2} y={y + h / 2 + 5 + (index - (lines.length - 1) / 2) * 17}
      fill={c.ink} size={14.2} weight={index === 0 ? 650 : 550} strokeWidth={0}>{line}</HaloLabel>)}
  </g>;
}

function Path({ d, tone = model, dash, width = 2 }) {
  return <path d={d} fill="none" stroke={tone} strokeWidth={width} strokeDasharray={dash} strokeLinejoin="round" strokeLinecap="round" />;
}

function Spacecraft({ x, y, tone = c.ink }) {
  return <g>
    <line x1={x - 26} x2={x + 26} y1={y} y2={y} stroke={tone} strokeWidth="1.5" />
    <rect x={x - 26} y={y - 6} width="14" height="12" fill={model} fillOpacity=".35" stroke={model} strokeWidth="1.2" />
    <rect x={x + 12} y={y - 6} width="14" height="12" fill={model} fillOpacity=".35" stroke={model} strokeWidth="1.2" />
    <rect x={x - 8} y={y - 9} width="16" height="18" rx="2" fill={c.surfaceMuted} stroke={tone} strokeWidth="1.5" />
  </g>;
}

function Dish({ x, y, tone = c.ink }) {
  return <g fill="none" stroke={tone} strokeWidth="1.6" strokeLinejoin="round">
    <path d={`M${x - 16} ${y - 14}Q${x} ${y + 8} ${x + 16} ${y - 14}`} fill={c.surfaceMuted} />
    <line x1={x} y1={y - 3} x2={x} y2={y + 10} />
    <path d={`M${x - 8} ${y + 14}h16l-4 -4h-8Z`} />
  </g>;
}

function Mission() {
  return <>
    <Tag y={22} tone={decision}>DECISION · Approve an acquisition</Tag>
    <Node x={12} y={34} w={128} lines={['Agency request']} tone={decision} />
    <Node x={161} y={34} w={128} lines={['Operations plan']} tone={decision} />
    <Node x={310} y={34} w={128} lines={['Larkspur']} tone={decision} strong />
    <Arrow x1={141} y1={57} x2={160} y2={57} color={decision} />
    <Arrow x1={290} y1={57} x2={309} y2={57} color={decision} />
    <Label x={225} y={101} tone={model} size={14.2} mono>MODEL · track and timing</Label>
    <Arrow x1={374} y1={82} x2={374} y2={146} color={observed} width={2.2} />
    <Label x={366} y={121} anchor="end" tone={observed}>image the flood</Label>
    <Node x={310} y={150} w={128} lines={['Larkspur image']} tone={observed} />
    <Node x={161} y={150} w={128} lines={['Ground station']} tone={observed} />
    <Node x={12} y={150} w={128} lines={['Flood product']} tone={observed} strong />
    <Arrow x1={309} y1={173} x2={290} y2={173} color={observed} />
    <Arrow x1={160} y1={173} x2={141} y2={173} color={observed} />
    <Tag y={220} tone={observed}>OBSERVED · Return and process the data</Tag>
  </>;
}

function Lifecycle() {
  const formulation = [['Pre-A', 'Concept studies'], ['A', 'Concept and tech.'], ['B', 'Preliminary design']];
  const implementation = [['C', 'Final design'], ['D', 'Build and test'], ['E', 'Operate'], ['F', 'Close out']];
  const phaseBox = (x, y, w, [phase, word], highlight) => <g key={phase}>
    <rect x={x} y={y} width={w} height={54} rx="6" fill={highlight ? decision : model} fillOpacity={highlight ? 0.2 : 0.1}
      stroke={highlight ? decision : model} strokeWidth={highlight ? 2.2 : 1.5} />
    <HaloLabel x={x + w / 2} y={y + 22} size={15} weight={700} mono fill={highlight ? c.ink : model} strokeWidth={0}>{phase}</HaloLabel>
    <HaloLabel x={x + w / 2} y={y + 42} size={14.2} weight={550} strokeWidth={0}>{word}</HaloLabel>
  </g>;
  return <>
    <Tag y={20} tone={model}>FORMULATION</Tag>
    {formulation.map((item, index) => phaseBox(12 + index * 144, 30, 138, item, false))}
    <Path d="M369 84V104H58V122" tone={model} />
    <path d="M58 128l-5 -8h10Z" fill={model} />
    <Tag x={438} y={122} anchor="end" tone={model}>IMPLEMENTATION</Tag>
    {implementation.map((item, index) => phaseBox(12 + index * 109.5, 130, 103.5, item, item[0] === 'E'))}
    <Path d="M14 194v6H223v-6" tone={c.muted} width={1.4} />
    <Label x={118} y={218}>Build and rehearse ops</Label>
    <Path d="M233 194v6H333v-6" tone={decision} width={1.6} />
    <Label x={283} y={218} tone={decision}>Commission,</Label>
    <Label x={283} y={235} tone={decision}>then operate</Label>
  </>;
}

function GroundSegment() {
  return <>
    <Tag y={20} tone={decision}>DECISION · Send an approved request</Tag>
    <Tag y={40} tone={observed}>OBSERVED · Receive the spacecraft data</Tag>
    <Spacecraft x={375} y={32} />
    <Node x={12} y={84} w={118} lines={['Mission', 'operations']} tone={decision} />
    <Node x={12} y={186} w={118} lines={['Payload and', 'data system']} tone={observed} />
    <Node x={164} y={135} w={112} lines={['Ground', 'network']} tone={neutral} />
    <Node x={312} y={135} w={126} lines={['Ground', 'station']} tone={neutral} />
    <Dish x={420} y={118} />
    <Path d="M130 107H146V150H158" tone={decision} />
    <path d="M164 150l-8 -4.5v9Z" fill={decision} />
    <Arrow x1={276} y1={150} x2={311} y2={150} color={decision} />
    <Arrow x1={362} y1={134} x2={362} y2={46} color={decision} />
    <Arrow x1={386} y1={46} x2={386} y2={134} color={observed} />
    <Label x={354} y={98} anchor="end" tone={decision}>commands</Label>
    <Label x={394} y={98} anchor="start" tone={observed}>data</Label>
    <Arrow x1={311} y1={166} x2={277} y2={166} color={observed} />
    <Path d="M164 166H146V209H136" tone={observed} />
    <path d="M130 209l8 -4.5v9Z" fill={observed} />
  </>;
}

function StationChain() {
  const vertexX = 95;
  const rim = (x) => 70 + 200 * ((x - 30) / 130) * (1 - (x - 30) / 130);
  const feed = [vertexX, 62];
  return <>
    <Tag y={18} tone={observed}>OBSERVED · signal</Tag>
    <path d="M30 70Q95 170 160 70" fill={c.surfaceMuted} stroke={c.ink} strokeWidth="2" />
    {[50, 140].map(x => <g key={x}>
      <Arrow x1={x} y1={26} x2={x} y2={rim(x) - 2} color={observed} width={1.6} head={6} />
      <line x1={x} y1={rim(x)} x2={feed[0]} y2={feed[1] + 4} stroke={observed} strokeWidth="1.2" strokeDasharray="3 3" />
    </g>)}
    <line x1="36" y1="80" x2={feed[0] - 4} y2={feed[1] + 6} stroke={c.muted} strokeWidth="1.2" />
    <line x1="154" y1="80" x2={feed[0] + 4} y2={feed[1] + 6} stroke={c.muted} strokeWidth="1.2" />
    <path d={`M${feed[0] - 6} ${feed[1] + 8}h12l-6 -12Z`} fill={observed} stroke={c.ink} strokeWidth="1" />
    <Label x={feed[0] - 10} y={feed[1] - 2} anchor="end" size={14.2}>Feed</Label>
    <line x1={vertexX} y1={120} x2={vertexX} y2={192} stroke={c.ink} strokeWidth="2.4" />
    <path d={`M${vertexX - 18} 204h36l-8 -12h-20Z`} fill={c.surfaceMuted} stroke={c.ink} strokeWidth="1.5" />
    <Path d={`M${feed[0] + 6} ${feed[1]}C150 40 190 38 230 39`} tone={observed} />
    <path d="M236 39l-8 -4.5v9Z" fill={observed} />
    <Node x={236} y={22} w={204} h={34} lines={['Low-noise amplifier']} tone={observed} />
    <Node x={236} y={70} w={204} h={34} lines={['Down-converter']} tone={observed} />
    <Node x={236} y={118} w={204} h={34} lines={['Demodulator → data']} tone={observed} strong />
    <Arrow x1={338} y1={57} x2={338} y2={69} color={observed} head={6} />
    <Arrow x1={338} y1={105} x2={338} y2={117} color={observed} head={6} />
    <Arrow x1={424} y1={153} x2={424} y2={196} color={observed} />
    <Label x={416} y={190} anchor="end" tone={observed}>to network</Label>
    <Path d="M236 140H206V222H184" tone={model} dash="5 4" />
    <path d="M176 222l8 -4.5v9Z" fill={model} />
    <Label x={214} y={182} anchor="start" tone={model}>tracking error</Label>
    <Node x={20} y={210} w={156} h={40} lines={['Antenna drive']} tone={model} />
    <line x1={vertexX} y1={204} x2={vertexX} y2={210} stroke={model} strokeWidth="2" />
    <Node x={236} y={222} w={204} h={34} lines={['Orbit prediction']} tone={model} dash="6 4" />
    <Path d="M236 240H184" tone={model} />
    <path d="M176 240l8 -4.5v9Z" fill={model} />
    <Label x={98} y={268} tone={model} size={14.2} mono>closed pointing loop</Label>
  </>;
}

function Visibility() {
  const sx = 225;
  const sy = 175;
  const maskDeg = 15;
  const point = t => [
    (1 - t) ** 2 * 40 + 2 * t * (1 - t) * 225 + t ** 2 * 410,
    (1 - t) ** 2 * 150 + 2 * t * (1 - t) * -40 + t ** 2 * 150,
  ];
  const elevation = ([x, y]) => Math.atan2(sy - y, Math.abs(x - sx)) * 180 / Math.PI;
  const samples = Array.from({ length: 61 }, (_, k) => point(k / 60));
  const visible = samples.filter(p => elevation(p) >= maskDeg);
  const [craftX, craftY] = point(0.64);
  const elevationDeg = Math.atan2(sy - craftY, craftX - sx) * 180 / Math.PI;
  const tan = Math.tan(maskDeg * Math.PI / 180);
  return <>
    <path d={`M${sx} ${sy}L440 ${sy - 215 * tan}V8H10V${sy - 215 * tan}Z`} fill={observed} fillOpacity=".07" />
    <path d="M0 196Q225 154 450 196V240H0Z" fill={c.surfaceMuted} stroke={observed} strokeWidth="1.6" />
    <line x1="40" x2="410" y1={sy} y2={sy} stroke={neutral} strokeWidth="1.4" strokeDasharray="3 4" />
    <line x1={sx} y1={sy} x2="440" y2={sy - 215 * tan} stroke={decision} strokeWidth="2" strokeDasharray="8 4" />
    <line x1={sx} y1={sy} x2="10" y2={sy - 215 * tan} stroke={decision} strokeWidth="2" strokeDasharray="8 4" />
    <polyline points={samples.map(p => p.join(',')).join(' ')} fill="none" stroke={model} strokeWidth="1.4" strokeOpacity=".45" strokeDasharray="4 4" />
    <polyline points={visible.map(p => p.join(',')).join(' ')} fill="none" stroke={model} strokeWidth="3" />
    <line x1={sx} y1={sy} x2={craftX} y2={craftY} stroke={model} strokeWidth="1.6" />
    <AngleArc cx={sx} cy={sy} r={52} startDeg={-elevationDeg} endDeg={0} color={observed} width={2} />
    <Label x={sx + 38} y={sy - 48} anchor="start" tone={observed}>elevation {Math.round(elevationDeg)}°</Label>
    <Spacecraft x={craftX} y={craftY} />
    <Label x={craftX + 30} y={craftY - 12} anchor="start" tone={model}>model position</Label>
    <Label x={430} y={sy - 215 * tan - 8} anchor="end" tone={decision}>mask {maskDeg}°</Label>
    <Label x={50} y={sy - 8} anchor="start" tone={c.muted}>local horizontal</Label>
    <Label x={150} y={36} tone={model} size={14.2} mono>in view above the mask</Label>
    <Dish x={sx} y={sy - 4} />
    <Label x={sx} y={sy + 34} halo={c.surfaceMuted}>Ground station</Label>
  </>;
}

function Planning() {
  return <>
    <Tag y={20} tone={model}>MODEL · Forecast and check</Tag>
    <Node x={12} y={30} w={128} lines={['Requests']} tone={model} dash="6 4" />
    <Node x={161} y={30} w={128} lines={['Contact', 'forecast']} tone={model} dash="6 4" />
    <Node x={310} y={30} w={128} lines={['Resource', 'checks']} tone={model} dash="6 4" />
    <Arrow x1={141} y1={53} x2={160} y2={53} color={model} />
    <Arrow x1={290} y1={53} x2={309} y2={53} color={model} />
    <Path d="M374 77V97H76V112" tone={decision} />
    <path d="M76 118l-4.5 -8h9Z" fill={decision} />
    <Node x={12} y={118} w={128} lines={['Allocation']} tone={decision} />
    <Node x={161} y={118} w={128} lines={['Approved', 'timeline']} tone={decision} strong />
    <Node x={310} y={118} w={128} lines={['Execution', 'review']} tone={observed} />
    <Arrow x1={141} y1={141} x2={160} y2={141} color={decision} />
    <Arrow x1={290} y1={141} x2={309} y2={141} color={decision} />
    <Label x={374} y={184} tone={observed} size={14.2} mono>logs and telemetry</Label>
    <Tag y={208} tone={decision}>DECISION · Assign, approve and verify</Tag>
  </>;
}

function Ttc() {
  const lanes = [
    [66, 'Telecommand (uplink)', decision, 'left'],
    [112, 'Telemetry (downlink)', observed, 'right'],
    [158, 'Tracking: range, Doppler', model, 'both'],
  ];
  return <>
    <Spacecraft x={52} y={112} />
    <Label x={52} y={146}>Larkspur</Label>
    {lanes.map(([y, text, tone, direction]) => <g key={y}>
      <Arrow x1={direction === 'left' ? 336 : 96} y1={y} x2={direction === 'left' ? 96 : 336} y2={y} color={tone} width={2.2} doubleEnded={direction === 'both'} />
      <Label x={216} y={y - 9} tone={tone}>{text}</Label>
    </g>)}
    <Node x={342} y={20} w={98} h={40} lines={['Approval']} tone={decision} />
    <Arrow x1={391} y1={61} x2={391} y2={84} color={decision} />
    <Node x={342} y={88} w={98} h={48} lines={['Ground', 'station']} tone={neutral} strong />
    <Arrow x1={391} y1={137} x2={391} y2={176} color={observed} />
    <Node x={342} y={180} w={98} h={48} lines={['Ground', 'assessment']} tone={observed} />
    <Label x={12} y={222} anchor="start" tone={c.muted} size={14.2} mono>each return checks an estimate</Label>
  </>;
}

function Frames() {
  return <>
    <Tag y={22} tone={c.muted}>LINK UNIT · telemetry transfer frame</Tag>
    <Node x={12} y={32} w={110} h={46} lines={['Frame header']} tone={neutral} />
    <Node x={122} y={32} w={220} h={46} lines={['Frame data field']} tone={model} strong />
    <Node x={342} y={32} w={96} h={46} lines={['Error check', 'if used']} tone={neutral} dash="5 4" />
    <Path d="M124 80L40 136M340 80L436 136" tone={model} dash="5 4" width={1.6} />
    <Label x={232} y={112}>Example: one packet fills the data field</Label>
    <Node x={40} y={138} w={130} h={46} lines={['6-octet', 'primary header']} tone={observed} strong />
    <Node x={170} y={138} w={104} h={46} lines={['Secondary', 'header?']} tone={observed} dash="5 4" />
    <Node x={274} y={138} w={162} h={46} lines={['Packet data']} tone={observed} />
    <Tag y={210} tone={c.muted}>APPLICATION UNIT · space packet</Tag>
  </>;
}

function VirtualChannels() {
  const health = c.secondary;
  const playback = c.violet;
  const stream = [['80', 'H 12', health], ['81', 'P 77', playback], ['82', 'P 78', playback], ['83', 'H 13', health]];
  const frame = (x, y, lines, tone, w = 48) => <g key={x + '-' + y}>
    <rect x={x} y={y} width={w} height={46} rx="4" fill={tone} fillOpacity=".16" stroke={tone} strokeWidth="1.6" />
    {lines.map((line, index) => <HaloLabel key={index} x={x + w / 2} y={y + 20 + index * 17} size={13.6} weight={index ? 550 : 700}
      mono strokeWidth={0}>{line}</HaloLabel>)}
  </g>;
  return <>
    <Label x={12} y={30} anchor="start" tone={health}>Health channel</Label>
    {frame(60, 40, ['H', '13'], health, 44)}
    {frame(110, 40, ['H', '12'], health, 44)}
    <Label x={12} y={118} anchor="start" tone={playback}>Playback channel</Label>
    {frame(60, 128, ['P', '78'], playback, 44)}
    {frame(110, 128, ['P', '77'], playback, 44)}
    <Arrow x1={156} y1={63} x2={176} y2={92} color={health} />
    <Arrow x1={156} y1={151} x2={176} y2={122} color={playback} />
    <path d="M178 66L212 84V130L178 148Z" fill={c.surfaceMuted} stroke={c.ink} strokeWidth="1.6" />
    <Label x={196} y={176}>Multiplexer</Label>
    <Arrow x1={213} y1={107} x2={230} y2={107} color={c.ink} />
    {stream.map(([count, channel, tone], index) => frame(234 + index * 52, 84, ['MC ' + count, channel], tone))}
    <Path d="M258 82C258 46 414 46 414 82" tone={health} dash="5 4" width={1.6} />
    <Label x={336} y={46} tone={health}>health count 12 → 13</Label>
    <Label x={336} y={150} tone={c.ink}>master count +1 every frame</Label>
    <Label x={336} y={170} tone={c.muted} size={14.2}>transmitted order →</Label>
    <Tag y={206} tone={observed}>OBSERVED · received master channel</Tag>
  </>;
}

function TimeChain() {
  return <>
    <Tag y={22} tone={observed}>OBSERVED · Record the clocks and reference</Tag>
    <Node x={12} y={34} w={128} lines={['Ground arrival']} tone={observed} />
    <Node x={161} y={34} w={128} lines={['Onboard count']} tone={observed} />
    <Node x={310} y={34} w={128} lines={['Atomic time']} tone={observed} />
    <Arrow x1={76} y1={81} x2={76} y2={136} color={observed} />
    <Arrow x1={225} y1={81} x2={225} y2={136} color={observed} />
    <Arrow x1={350} y1={81} x2={286} y2={136} color={observed} />
    <Node x={12} y={140} w={128} lines={['Remove delay']} tone={model} dash="6 4" />
    <Node x={161} y={140} w={128} lines={['Fit offset', 'and drift']} tone={model} dash="6 4" strong />
    <Node x={310} y={140} w={128} lines={['Civil time', 'label']} tone={model} dash="6 4" />
    <Arrow x1={141} y1={163} x2={160} y2={163} color={model} />
    <Arrow x1={290} y1={163} x2={309} y2={163} color={model} />
    <Tag y={212} tone={model}>MODEL · Estimate event time</Tag>
  </>;
}

function Levels() {
  const steps = [
    ['L0', ['raw', 'packets'], observed], ['L1A', ['time and', 'support'], observed], ['L1B', ['sensor', 'units'], observed],
    ['L2', ['water', 'extent'], model], ['L3', ['daily', 'grid'], model], ['L4', ['broader', 'analysis'], model],
  ];
  return <>
    <Tag y={20} tone={observed}>OBSERVED · Reconstruct and calibrate</Tag>
    <Tag y={40} tone={model}>MODEL · Derive and map</Tag>
    {steps.map(([level, words, tone], index) => {
      const x = 12 + index * 72;
      const top = 126 - index * 20;
      return <g key={level}>
        <rect x={x} y={top} width={70} height={200 - top} rx="4" fill={tone} fillOpacity={0.1 + index * 0.025} stroke={tone} strokeWidth="1.5" />
        <HaloLabel x={x + 35} y={top + 20} size={14.2} weight={700} mono fill={tone} strokeWidth={0}>{level}</HaloLabel>
        {words.map((word, row) => <HaloLabel key={word} x={x + 35} y={top + 40 + row * 17} size={14.2} weight={550} strokeWidth={0}>{word}</HaloLabel>)}
      </g>;
    })}
    <line x1="12" x2="444" y1="200" y2="200" stroke={c.axis} strokeWidth="1.5" />
    <Label x={228} y={222} tone={c.muted} size={14.2}>each level adds processing →</Label>
  </>;
}

function Modes({ recovery = false }) {
  return <>
    <Path d="M378 38V22H72V34" tone={model} width={1.6} />
    <path d="M72 40l-4.5 -8h9Z" fill={model} />
    <Label x={225} y={15} tone={model}>planned return to standby</Label>
    <Node x={12} y={40} w={120} h={44} lines={['Standby']} tone={model} />
    <Node x={165} y={40} w={120} h={44} lines={['Imaging']} tone={model} />
    <Node x={318} y={40} w={120} h={44} lines={['Downlink']} tone={model} />
    <Arrow x1={133} y1={62} x2={164} y2={62} color={model} />
    <Arrow x1={286} y1={62} x2={317} y2={62} color={model} />
    <Arrow x1={225} y1={85} x2={225} y2={158} color={fault} dashed="6 4" />
    <Arrow x1={378} y1={85} x2={322} y2={162} color={fault} dashed="6 4" />
    <Label x={372} y={132} anchor="start" tone={fault}>onboard</Label>
    <Label x={372} y={149} anchor="start" tone={fault}>protection</Label>
    <Node x={130} y={162} w={190} h={52} lines={recovery ? ['Safe hold', 'science off'] : ['Safe mode']} tone={fault} dash="6 4" strong />
    <Arrow x1={129} y1={188} x2={74} y2={88} color={decision} dashed="8 3 2 3" width={2.2} />
    <Label x={12} y={214} anchor="start" tone={decision}>approved</Label>
    <Label x={12} y={231} anchor="start" tone={decision}>return</Label>
  </>;
}

function Limits() {
  const points = [[70, 150], [118, 136], [166, 88], [214, 140], null, [310, 96], [358, 90], [406, 80]];
  const shown = points.filter(Boolean);
  return <>
    <rect x="46" y="20" width="394" height="30" fill={fault} fillOpacity=".12" />
    <line x1="46" x2="440" y1="50" y2="50" stroke={fault} strokeWidth="2" strokeDasharray="8 4" />
    <line x1="46" x2="440" y1="104" y2="104" stroke={decision} strokeWidth="2" strokeDasharray="8 4" />
    <path d="M46 20V196H440" fill="none" stroke={c.axis} strokeWidth="1.5" />
    <Label x={52} y={42} anchor="start" tone={fault}>Action limit</Label>
    <Label x={52} y={96} anchor="start" tone={decision}>Caution limit</Label>
    <polyline points={points.slice(0, 4).map(p => p.join(',')).join(' ')} fill="none" stroke={observed} strokeWidth="2.4" />
    <polyline points={points.slice(5).map(p => p.join(',')).join(' ')} fill="none" stroke={observed} strokeWidth="2.4" />
    <line x1="262" x2="262" y1="112" y2="182" stroke={c.muted} strokeWidth="1.4" strokeDasharray="3 4" />
    <Label x={262} y={176} anchor="middle" tone={c.muted} halo={c.plot}>Gap</Label>
    {shown.map(([x, y]) => <circle key={x} cx={x} cy={y} r="4.8" fill={observed} />)}
    <rect x="399" y="73" width="14" height="14" fill="none" stroke={decision} strokeWidth="2.2" />
    <Label x={166} y={74}>Single high sample</Label>
    <line x1="406" x2="406" y1="90" y2="122" stroke={decision} strokeWidth="1.2" />
    <Label x={432} y={138} anchor="end" tone={decision}>Third high</Label>
    <Label x={432} y={155} anchor="end" tone={decision}>→ caution</Label>
    <Label x={243} y={220}>Sample order →</Label>
    <HaloLabel x={24} y={108} fill={c.muted} size={14.2} transform="rotate(-90 24 108)">Reading</HaloLabel>
  </>;
}

function Software() {
  return <>
    <Tag y={20} tone={model}>MODEL → DECISION · Prepare a contact</Tag>
    <Node x={12} y={30} w={128} lines={['Flight', 'dynamics']} tone={model} />
    <Node x={161} y={30} w={128} lines={['Contact', 'planning']} tone={model} />
    <Node x={310} y={30} w={128} lines={['Approved', 'timeline']} tone={decision} strong />
    <Arrow x1={141} y1={53} x2={160} y2={53} color={model} />
    <Arrow x1={290} y1={53} x2={309} y2={53} color={decision} />
    <path d="M181 102v38c0 8 88 8 88 0v-38" fill={c.surfaceMuted} stroke={c.ink} strokeWidth="1.6" />
    <ellipse cx="225" cy="102" rx="44" ry="8" fill={c.surfaceMuted} stroke={c.ink} strokeWidth="1.6" />
    <Label x={225} y={126} size={14.2} halo={c.surfaceMuted}>Versioned</Label>
    <Label x={225} y={144} size={14.2} halo={c.surfaceMuted}>database</Label>
    <Arrow x1={225} y1={150} x2={225} y2={168} color={c.ink} />
    <Arrow x1={270} y1={130} x2={342} y2={168} color={c.ink} dashed="4 3" />
    <Node x={12} y={172} w={128} lines={['Station data']} tone={observed} />
    <Node x={161} y={172} w={128} lines={['Monitoring', 'and control']} tone={observed} />
    <Node x={310} y={172} w={128} lines={['Archive']} tone={observed} strong />
    <Arrow x1={141} y1={195} x2={160} y2={195} color={observed} />
    <Arrow x1={290} y1={195} x2={309} y2={195} color={observed} />
    <Tag y={240} tone={observed}>OBSERVED · Preserve what the system did</Tag>
  </>;
}

const figures = {
  'what-mission-operations-do': ['One flood request through the mission',
    'The request is planned and sent during a contact. The observed image returns through a station and becomes a flood product. The track and timing used to plan the operation are estimates.',
    232, <Mission />],
  'mission-lifecycle': ['From concept studies to close-out',
    'Phase E covers operations and sustainment. Preparation begins in the earlier phases, when designers can still change the spacecraft and ground systems.',
    244, <Lifecycle />],
  'ground-segment-orientation': ['Four ground systems support a contact',
    'The mission operations system checks and sends commands through the terrestrial network and ground station. The return path brings data to the payload operations and data system for processing.',
    240, <GroundSegment />],
  'ground-stations-and-networks': ['A radio signal through a ground station',
    'The dish reflects the signal into the feed. The low-noise amplifier strengthens it, the down-converter lowers its frequency and the demodulator recovers data for the station network. An orbit prediction points the antenna, and the tracking error closes the pointing loop.',
    274, <StationChain />],
  'contact-orientation': ['Elevation is measured from local horizontal',
    'The station sees the model spacecraft above the selected elevation mask. The mask is a planning choice for this station. Acquisition still needs observed radio evidence.',
    240, <Visibility />],
  'planning-orientation': ['From candidate requests to an approved plan',
    'Candidate opportunities come from a forecast. Check shared resources and conflicts before approving a timeline. Later telemetry and station logs show what happened.',
    218, <Planning />],
  'ttc-orientation': ['The contact closes the control loop',
    'An authorised operation goes from ground to spacecraft. Telemetry and tracking return as separate observations. The ground team uses each to check its state or motion estimate.',
    236, <Ttc />],
  'ccsds-orientation': ['A space packet inside a link frame',
    'This frame’s data field carries one example packet. A real frame can hold several packets or a fraction of one. Packet and frame headers support different layers. The frame error check and packet secondary header are optional features of the chosen format.',
    222, <Frames />],
  'transfer-frames-and-virtual-channels': ['The master stream interleaves virtual channels',
    'A multiplexer takes frames from the health and playback channels in turn. Master counts advance across all four received frames. The health and playback counts advance only within their respective channels.',
    216, <VirtualChannels />],
  'time-orientation': ['Keep three clock readings distinct',
    'Correlate onboard counts to a continuous reference time before producing the civil time label. Preserve the original reading and the fitting interval for later review.',
    222, <TimeChain />],
  'data-processing-levels': ['Follow the measurement into the product',
    'Reconstruct raw observations, attach time and calibration information, and express readings in sensor units. Derive water extent at the sample locations, aggregate it onto a grid and use results in a broader analysis.',
    232, <Levels />],
  'operational-modes': ['Larkspur mode transitions',
    'Standby, imaging and downlink are planned states. Reported mode and current conditions determine the applicable limits. Onboard protection can enter safe mode directly from science or downlink.',
    240, <Modes />],
  'limit-checking': ['A limit crossing needs context',
    'Filled circles are synthetic observations. The missing sample is a gap. The caution rule here triggers on the third consecutive high sample, marked by a square. An action limit applies separately.',
    232, <Limits />],
  'fault-management-and-safe-mode': ['Autonomous protection and authorised recovery',
    'Dashed paths show protective transitions from operation to safe hold. The return path is a ground decision requiring fresh resource evidence and authorised approval.',
    240, <Modes recovery />],
  'ground-software-architecture': ['Ground tools share versioned evidence',
    'Contact planning consumes an orbit estimate. Monitoring translates observed telemetry using the approved database. The archive preserves observations, commands and the versions needed to reconstruct their interpretation.',
    250, <Software />],
};

export default function Illustration({ lesson }) {
  const [title, caption, height, diagram] = figures[lesson.id] ?? [];
  if (!diagram) return null;
  return <StaticFigure fitPhone title={title} caption={caption} viewBox={`0 0 ${W} ${height}`}>{diagram}</StaticFigure>;
}
