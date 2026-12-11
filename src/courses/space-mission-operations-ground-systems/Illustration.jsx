import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

const primary = 'var(--chart-primary)';
const returned = 'var(--chart-secondary)';
const structure = 'var(--chart-blue)';
const decision = 'var(--chart-warning)';
const fault = 'var(--chart-rose)';

function Label({ x, y, children, muted = false, align = 'middle' }) {
  return <text x={x} y={y} textAnchor={align} fill={muted ? 'var(--muted)' : 'var(--text)'}
    fontFamily="var(--mono)" fontSize="14" stroke="var(--chart-halo)" strokeWidth="3" paintOrder="stroke" strokeLinejoin="round">
    {children}
  </text>;
}

function Box({ x, y, w = 116, h = 50, labels, tone = structure, dash }) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx="4" fill={tone} fillOpacity=".12" stroke={tone} strokeWidth="1.6" strokeDasharray={dash} />
    {labels.map((line, index) =>
      <Label key={line} x={x + w / 2} y={y + h / 2 + 5 + (index - (labels.length - 1) / 2) * 21}>{line}</Label>)}
  </g>;
}

function Arrow({ x1, y1, x2, y2, tone = structure, dash }) {
  const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
  return <g stroke={tone} fill="none" strokeWidth="2">
    <line x1={x1} x2={x2} y1={y1} y2={y2} strokeDasharray={dash} />
    <path d="m-7 -4 7 4-7 4" transform={`translate(${x2} ${y2}) rotate(${angle})`} />
  </g>;
}

function Flow({ rows, w = 142 }) {
  return rows.map(({ label, blocks, tone = structure, dash }, row) => {
    const left = 18;
    const y = 55 + row * 100;
    const step = (524 - w) / (blocks.length - 1);
    return <g key={label}>
      <Label x={left} y={y - 15} align="start">{label}</Label>
      {blocks.map((labels, index) => {
        const x = left + index * step;
        return <g key={index}>
          <Box x={x} y={y} w={w} labels={labels} tone={tone} dash={dash} />
          {index > 0 && <Arrow x1={x - step + w + 3} x2={x - 4} y1={y + 25} y2={y + 25} tone={tone} dash={dash} />}
        </g>;
      })}
    </g>;
  });
}

function Lifecycle() {
  const phases = [
    ['Pre-A', 'Study'], ['A', 'Concept'], ['B', 'Prelim.'], ['C', 'Design'], ['D', 'Test'], ['E', 'Operate'], ['F', 'Close'],
  ];
  return <>
    <Label x={18} y={31} align="start">NASA project phases</Label>
    {phases.map(([phase, word], index) =>
      <Box key={phase} x={18 + index * 75} y={48} w={71} h={58} labels={[phase, word]}
        tone={phase === 'E' ? decision : structure} dash={phase === 'E' ? '8 3 2 3' : undefined} />)}
    <line x1="91" x2="388" y1="136" y2="136" stroke={primary} strokeWidth="2" strokeDasharray="6 4" />
    <Label x={239} y={163}>Design ground systems and rehearse</Label>
    <line x1="394" x2="466" y1="136" y2="136" stroke={decision} strokeWidth="2" strokeDasharray="8 3 2 3" />
    <Label x={431} y={197}>Commission, then operate</Label>
  </>;
}

function Visibility() {
  return <>
    <path d="M18 215Q280 89 542 215Z" fill={structure} fillOpacity=".16" stroke={structure} strokeWidth="2" />
    <circle cx="280" cy="152" r="5" fill={structure} />
    <Label x={280} y={194}>Ground station</Label>
    <line x1="280" x2="531" y1="152" y2="152" stroke="var(--chart-axis)" strokeDasharray="2 3" />
    <Label x={467} y={174}>Local horizontal</Label>
    <line x1="280" x2="518" y1="152" y2="103" stroke={decision} strokeWidth="2" strokeDasharray="8 3 2 3" />
    <Label x={459} y={96}>Mask line</Label>
    <line x1="280" x2="383" y1="152" y2="36" stroke={primary} strokeWidth="2" strokeDasharray="6 4" />
    <circle cx="383" cy="36" r="6" fill={primary} />
    <Label x={370} y={33} align="end">Model position</Label>
    <path d="M323 152 A43 43 0 0 0 308 120" fill="none" stroke={returned} strokeWidth="2" />
    <Label x={322} y={100} align="end">Elevation</Label>
  </>;
}

function Frames() {
  return <>
    <Label x={18} y={24} align="start">Link unit · telemetry transfer frame</Label>
    <Box x={18} y={38} w={139} labels={['Frame header']} />
    <Box x={157} y={38} w={263} labels={['Frame data field']} tone={primary} dash="6 4" />
    <Box x={420} y={38} w={122} labels={['Error check', 'if used']} />
    <path d="M173 88L46 141M408 88l114 53" fill="none" stroke={primary} strokeWidth="1.6" strokeDasharray="6 4" />
    <Label x={280} y={116}>Example: a packet fits in the data field</Label>
    <Box x={45} y={141} w={185} h={46} labels={['6-octet', 'packet header']} tone={returned} />
    <Box x={230} y={141} w={291} h={46} labels={['Optional time header + data']} tone={returned} />
    <Label x={280} y={209}>Application unit · space packet</Label>
  </>;
}

function Modes({ recovery = false }) {
  return <>
    <Box x={26} y={42} w={130} labels={['Standby']} />
    <Box x={214} y={42} w={130} labels={['Imaging']} />
    <Box x={402} y={42} w={130} labels={['Downlink']} />
    <Arrow x1={160} y1={67} x2={209} y2={67} />
    <Arrow x1={348} y1={67} x2={397} y2={67} />
    <Label x={280} y={24}>Planned transitions</Label>
    <Arrow x1={467} y1={96} x2={350} y2={155} tone={fault} dash="6 4" />
    <Arrow x1={280} y1={96} x2={280} y2={150} tone={fault} dash="6 4" />
    <Label x={421} y={131}>Onboard protection</Label>
    <Box x={207} y={156} w={146} h={55} labels={recovery ? ['Safe hold', 'Science off'] : ['Safe mode']} tone={fault} dash="6 4" />
    <Arrow x1={202} y1={184} x2={77} y2={98} tone={decision} dash="8 3 2 3" />
    <Label x={30} y={184} align="start">Approved return</Label>
  </>;
}

function Limits() {
  return <>
    <rect x="54" y="21" width="477" height="29" fill={fault} fillOpacity=".16" />
    <line x1="54" x2="531" y1="50" y2="50" stroke={fault} strokeWidth="2" strokeDasharray="8 3 2 3" />
    <line x1="54" x2="531" y1="96" y2="96" stroke={decision} strokeWidth="2" strokeDasharray="6 4" />
    <path d="M54 22V167H531" fill="none" stroke="var(--chart-axis)" strokeWidth="1.5" />
    <polyline points="66,132 124,118 182,84 240,125" fill="none" stroke={returned} strokeWidth="2.4" />
    <polyline points="354,89 412,81 470,69" fill="none" stroke={returned} strokeWidth="2.4" />
    {[[66,132], [124,118], [182,84], [240,125], [354,89], [412,81], [470,69]].map(([x, y]) =>
      <circle key={x} cx={x} cy={y} r="4.6" fill={returned} />)}
    <rect x="464" y="63" width="12" height="12" fill="none" stroke={decision} strokeWidth="2" />
    <Label x={526} y={44} align="end">Action limit</Label>
    <Label x={526} y={113} align="end">Caution limit</Label>
    <Label x={181} y={72}>Single high sample</Label>
    <Label x={291} y={155}>Gap</Label>
    <Label x={420} y={58}>Third high</Label>
    <Label x={288} y={196}>Sample order →</Label>
  </>;
}

const figures = {
  'what-mission-operations-do': ['One flood request through the mission',
    'The request is planned and sent during a contact. The observed image returns through a station and becomes a flood product. The track and timing used to plan the operation are estimates.',
    <Flow rows={[
      { label: 'DECISION · Approve an acquisition', blocks: [['Agency request'], ['Operations plan'], ['Larkspur']], tone: decision, dash: '8 3 2 3' },
      { label: 'OBSERVED · Return and process the data', blocks: [['Larkspur image'], ['Ground station'], ['Flood product']], tone: returned },
    ]} />],
  'mission-lifecycle': ['From concept studies to close-out',
    'Phase E covers operations and sustainment. Preparation begins in the earlier phases, when designers can still change the spacecraft and ground systems.',
    <Lifecycle />],
  'ground-segment-orientation': ['Four ground systems support a contact',
    'The mission operations system checks and sends commands through the terrestrial network and ground station. The return path brings data to the payload operations and data system for processing.',
    <Flow rows={[
      { label: 'DECISION · Send an approved request', blocks: [['Mission', 'operations'], ['Ground', 'network'], ['Ground', 'station']], tone: decision, dash: '8 3 2 3' },
      { label: 'OBSERVED · Receive the spacecraft data', blocks: [['Ground', 'station'], ['Ground', 'network'], ['Payload and', 'data system']], tone: returned },
    ]} />],
  'ground-stations-and-networks': ['A radio signal through a ground station',
    'A pointing prediction guides the antenna. The feed collects the signal, the low-noise amplifier strengthens it and a receiver extracts data for the station network.',
    <Flow w={120} rows={[
      { label: 'OBSERVED · Incoming radio signal', blocks: [['Antenna'], ['Feed'], ['Amplifier'], ['Receiver']], tone: returned },
      { label: 'MODEL · Pointing and timing', blocks: [['Orbit', 'estimate'], ['Pointing', 'plan'], ['Antenna', 'drive']], tone: primary, dash: '6 4' },
    ]} />],
  'contact-orientation': ['Elevation is measured from local horizontal',
    'The station sees the model spacecraft above the selected elevation mask. The mask is a planning choice for this station. Acquisition still needs observed radio evidence.',
    <Visibility />],
  'planning-orientation': ['From candidate requests to an approved plan',
    'Candidate opportunities come from a forecast. Check shared resources and conflicts before approving a timeline. Later telemetry and station logs show what happened.',
    <Flow rows={[
      { label: 'MODEL · Forecast and check', blocks: [['Requests'], ['Contact', 'forecast'], ['Resource', 'checks']], tone: primary, dash: '6 4' },
      { label: 'DECISION · Assign, approve and verify', blocks: [['Allocation'], ['Approved', 'timeline'], ['Execution', 'review']], tone: decision, dash: '8 3 2 3' },
    ]} />],
  'ttc-orientation': ['The contact closes the control loop',
    'An authorised operation goes from ground to spacecraft. Telemetry and tracking return as separate observations. The ground team uses each to check its state or motion estimate.',
    <Flow rows={[
      { label: 'DECISION · Send a telecommand', blocks: [['Approval'], ['Radio uplink'], ['Spacecraft']], tone: decision, dash: '8 3 2 3' },
      { label: 'OBSERVED · Receive reports and tracking', blocks: [['Spacecraft'], ['Ground', 'station'], ['Ground', 'assessment']], tone: returned },
    ]} />],
  'ccsds-orientation': ['A space packet inside a link frame',
    'This frame’s data field carries one example packet. A real frame can hold several packets or a fraction of one. Packet and frame headers support different layers. The frame error check and packet secondary header are optional features of the chosen format.',
    <Frames />],
  'transfer-frames-and-virtual-channels': ['The master stream interleaves virtual channels',
    'Master counts advance across all four received frames. The health and playback counts advance only within their respective channels.',
    <Flow w={120} rows={[
      { label: 'OBSERVED · Master frame counts', blocks: [['80'], ['81'], ['82'], ['83']], tone: returned },
      { label: 'OBSERVED · Channel and its frame count', blocks: [['Health 12'], ['Playback 77'], ['Playback 78'], ['Health 13']], tone: structure },
    ]} />],
  'time-orientation': ['Keep three clock readings distinct',
    'Correlate onboard counts to a continuous reference time before producing the civil time label. Preserve the original reading and the fitting interval for later review.',
    <Flow rows={[
      { label: 'OBSERVED · Record the clocks and reference', blocks: [['Onboard count'], ['Ground arrival'], ['Atomic time']], tone: returned },
      { label: 'MODEL · Estimate event time', blocks: [['Remove delay'], ['Fit offset', 'and drift'], ['Civil time', 'label']], tone: primary, dash: '6 4' },
    ]} />],
  'data-processing-levels': ['Follow the measurement into the product',
    'Reconstruct raw observations, attach time and calibration information, and express readings in sensor units. Derive water extent at the sample locations, aggregate it onto a grid and use results in a broader analysis.',
    <Flow rows={[
      { label: 'OBSERVED · Reconstruct and calibrate', blocks: [['L0 · raw'], ['L1A · attach', 'support data'], ['L1B · sensor', 'units']], tone: returned },
      { label: 'MODEL · Derive and map', blocks: [['L2 · water', 'extent'], ['L3 · daily', 'grid'], ['L4 · analysis']], tone: primary, dash: '6 4' },
    ]} />],
  'operational-modes': ['Larkspur mode transitions',
    'Standby, imaging and downlink are planned states. Reported mode and current conditions determine the applicable limits. Onboard protection can enter safe mode directly from science or downlink.',
    <Modes />],
  'limit-checking': ['A limit crossing needs context',
    'Filled circles are synthetic observations. The missing sample is a gap. The caution rule here triggers on the third consecutive high sample, marked by a square. An action limit applies separately.',
    <Limits />],
  'fault-management-and-safe-mode': ['Autonomous protection and authorised recovery',
    'Dashed paths show protective transitions from operation to safe hold. The return path is a ground decision requiring fresh resource evidence and authorised approval.',
    <Modes recovery />],
  'ground-software-architecture': ['Ground tools share versioned evidence',
    'Contact planning consumes an orbit estimate. Monitoring translates observed telemetry using the approved database. The archive preserves observations, commands and the versions needed to reconstruct their interpretation.',
    <Flow rows={[
      { label: 'MODEL → DECISION · Prepare a contact', blocks: [['Flight', 'dynamics'], ['Contact', 'planning'], ['Approved', 'timeline']], tone: primary, dash: '6 4' },
      { label: 'OBSERVED · Preserve what the system did', blocks: [['Station data'], ['Monitoring', 'and control'], ['Archive']], tone: returned },
    ]} />],
};

export default function Illustration({ lesson }) {
  const [title, caption, diagram] = figures[lesson.id] ?? [];
  if (!diagram) return null;
  return <StaticFigure title={title} caption={caption} viewBox="0 0 560 218">{diagram}</StaticFigure>;
}
