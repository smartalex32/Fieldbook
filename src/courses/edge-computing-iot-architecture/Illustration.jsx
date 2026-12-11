import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

const ink = 'var(--text)';
const soft = 'var(--muted)';
const measured = 'var(--chart-secondary)';
const estimate = 'var(--chart-blue)';
const decision = 'var(--chart-warning)';

function Label({ x, y, children, size = 14, muted = false }) {
  return <text x={x} y={y} textAnchor="middle" fill={muted ? soft : ink} fontSize={size}
    stroke="var(--chart-halo)" strokeWidth="3" paintOrder="stroke">{children}</text>;
}

function Box({ x, y, w, title, lines, tone = soft, dashed = false }) {
  return <g>
    <rect x={x} y={y} width={w} height={34 + lines.length * 19} rx={5}
      fill="var(--surface)" stroke={tone} strokeWidth="2" strokeDasharray={dashed ? '6 4' : undefined} />
    <Label x={x + w / 2} y={y + 23} size={15}>{title}</Label>
    {lines.map((line, i) => <Label key={line} x={x + w / 2} y={y + 43 + i * 19} size={13} muted>{line}</Label>)}
  </g>;
}

function Arrow({ x1, y1, x2, y2, tone = soft, dashed = false }) {
  const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
  return <g stroke={tone} strokeWidth="2" fill="none">
    <line x1={x1} y1={y1} x2={x2} y2={y2} strokeDasharray={dashed ? '5 4' : undefined} />
    <path d="M-8,-4 L0,0 L-8,4" transform={`translate(${x2} ${y2}) rotate(${angle})`} />
  </g>;
}

function Steps({ rows, y = 42 }) {
  return rows.map(([title, lines, tone, dashed], index) => (
    <g key={title}>
      {index > 0 && <Arrow x1={index * 186 - 14} x2={index * 186 + 13} y1={y + 39} y2={y + 39} dashed={dashed} />}
      <Box x={index * 186 + 14} y={y} w={158} title={title} lines={lines} tone={tone} dashed={dashed} />
    </g>
  ));
}

function Basin() {
  return <>
    <Steps rows={[
      ['Field nodes', ['48 in four clusters', '32 KiB RAM each', 'Local sampler rule'], measured],
      ['Ridge gateways', ['4 solar Linux sites', '2 smoke cameras', 'Spool and inference'], estimate],
      ['Regional cloud', ['Regional archive', 'Forecast and training', 'Fleet policy'], decision, true],
    ]} />
    <Label x={108} y={151}>Field radio · 3 s per hop</Label>
    <Label x={424} y={151}>Intermittent cellular backhaul</Label>
    <path d="M102,130V137H272V130 M286,130V137H465V130" fill="none" stroke={soft} />
    <Label x={280} y={179} size={13} muted>Local sampler path crosses neither link</Label>
  </>;
}

function Topologies() {
  const examples = [
    ['Star', [[25, 64], [136, 64], [80, 130]], [[80, 88, 25, 64], [80, 88, 136, 64], [80, 88, 80, 130]], [[80, 88]]],
    ['Mesh', [[25, 64], [136, 64], [80, 117], [136, 130]], [[25, 64, 80, 117], [25, 64, 136, 64], [80, 117, 136, 64], [80, 117, 136, 130], [136, 64, 136, 130]], []],
    ['Star of stars', [[20, 129], [54, 131], [103, 131], [140, 129]], [[35, 97, 20, 129], [35, 97, 54, 131], [120, 97, 103, 131], [120, 97, 140, 129], [80, 56, 35, 97], [80, 56, 120, 97]], [[35, 97], [120, 97], [80, 56]]],
  ];
  return <>
    {examples.map(([title, nodes, links, hubs], index) => <g key={title} transform={`translate(${index * 186 + 14} 0)`}>
      <rect x={0} y={12} width={158} height={144} rx={5} fill="var(--surface)" stroke={soft} />
      <Label x={79} y={38}>{title}</Label>
      {links.map(([x1, y1, x2, y2]) => <line key={`${x1}-${y1}-${x2}-${y2}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={soft} strokeWidth={2} />)}
      {nodes.map(([x, y]) => <circle key={x + '-' + y} cx={x} cy={y} r={6} fill={measured} />)}
      {hubs.map(([x, y]) => <rect key={x + '-' + y} x={x - 6} y={y - 6} width={12} height={12} fill={estimate} />)}
    </g>)}
    <Label x={280} y={180}>Circles are nodes · Squares are aggregation points</Label>
  </>;
}

function MemoryLadder() {
  const ticks = [1e3, 1e4, 1e5, 1e6, 1e7, 1e8, 1e9, 1e10, 1e11];
  const x = bytes => 46 + (Math.log10(bytes) - 3) * 58;
  return <>
    <Label x={280} y={29}>Data memory on a logarithmic scale</Label>
    <line x1={x(ticks[0])} x2={x(ticks.at(-1))} y1={112} y2={112} stroke={soft} />
    {ticks.map(bytes => <line key={bytes} x1={x(bytes)} x2={x(bytes)} y1={108} y2={119} stroke={soft} />)}
    {[0, 3, 6].map((index, i) => <Label key={index} x={x(ticks[index])} y={142}>{['1 kB', '1 MB', '1 GB'][i]}</Label>)}
    <path d={`M${x(1e3)},98 H${x(1e4)}`} fill="none" stroke={soft} strokeWidth={3} strokeDasharray="5 3" />
    <Label x={x(3500)} y={81} size={13}>Class 0</Label>
    <circle cx={x(32 * 1024)} cy={112} r={6} fill={measured} />
    <Label x={x(32 * 1024)} y={168}>Node · 32 KiB</Label>
    <rect x={x(4e9) - 6} y={106} width={12} height={12} fill={measured} />
    <Label x={x(4e9) - 25} y={85}>Gateway · 4 GB</Label>
    <path d={`M${x(64e9)},112 v-50`} fill="none" stroke={estimate} strokeDasharray="5 3" />
    <Label x={456} y={53} size={13}>Example server · 64 GB</Label>
  </>;
}

function Quantization() {
  const levels = [['FP32', '14 MB', 14], ['FP16', '7 MB', 7], ['INT8', '3.5 MB', 3.5]];
  return <>
    <Label x={280} y={27}>Weight storage · 3.5 million parameters</Label>
    {levels.map(([label, bytes, magnitude], index) => {
      const y = 45 + index * 30;
      return <g key={label}>
        <Label x={50} y={y + 13}>{label}</Label>
        <rect x={94} y={y} width={magnitude * 25} height={17} fill={estimate} fillOpacity=".25" stroke={estimate} />
        <Label x={94 + magnitude * 25 + 43} y={y + 13}>{bytes}</Label>
      </g>;
    })}
    <Label x={280} y={152}>Real value = scale × (integer − zero point)</Label>
    <Label x={280} y={175} size={13} muted>Measure inference quality on representative field data</Label>
  </>;
}

function Partition() {
  return <>
    <Box x={14} y={14} w={202} title="Gateway · +10 min" lines={['Observation', 'Measured +12 mm']} tone={measured} />
    <Box x={14} y={102} w={202} title="Cloud · +65 min" lines={['Model estimate', 'Estimated +9 mm']} tone={estimate} dashed />
    <Arrow x1={216} y1={50} x2={348} y2={82} tone={measured} />
    <Arrow x1={216} y1={138} x2={348} y2={108} tone={estimate} dashed />
    <Box x={348} y={59} w={198} title="After reconnect" lines={['Decision', 'Retain both, select +12 mm']} tone={decision} />
    <Label x={310} y={177} size={13} muted>Both edits arrive at merge</Label>
  </>;
}

function Firmware() {
  return <>
    <Box x={14} y={47} w={155} title="Verify package" lines={['Signature and digest', 'Hardware and version']} tone={measured} />
    <Arrow x1={169} y1={88} x2={200} y2={88} />
    <Box x={200} y={47} w={155} title="Write B, then trial" lines={['A remains approved', 'Local health checks']} tone={estimate} />
    <Arrow x1={355} y1={88} x2={391} y2={49} tone={measured} />
    <Arrow x1={355} y1={88} x2={391} y2={128} tone={decision} dashed />
    <Box x={391} y={14} w={155} title="Pass · approve B" lines={['Record the result']} tone={measured} />
    <Box x={391} y={107} w={155} title="Fail · return to A" lines={['Hold cohort expansion']} tone={decision} dashed />
    <Label x={280} y={180} size={13} muted>Package rejected → keep the approved slot</Label>
  </>;
}

function Provisioning() {
  return <>
    <Label x={280} y={30}>1 · Request voucher through registrar</Label>
    <Box x={14} y={48} w={150} title="Joining gateway" lines={['Factory identity', 'Validates voucher']} tone={measured} />
    <Box x={205} y={48} w={150} title="Basin registrar" lines={['Checks inventory', 'Enrols gateway']} tone={decision} />
    <Box x={396} y={48} w={150} title="Manufacturer" lines={['Signs voucher', 'Binds basin domain']} tone={estimate} />
    <Arrow x1={164} y1={77} x2={205} y2={77} />
    <Arrow x1={355} y1={77} x2={396} y2={77} />
    <Arrow x1={396} y1={106} x2={355} y2={106} tone={estimate} />
    <Arrow x1={205} y1={106} x2={164} y2={106} tone={estimate} />
    <Label x={280} y={153}>2 · Return signed voucher to gateway</Label>
    <Label x={280} y={175} size={13} muted>3 · Enrol after voucher validation</Label>
  </>;
}

function FleetState() {
  return <>
    <Box x={14} y={14} w={190} title="Desired · operator" lines={['Version 18 requested', 'Sample every 10 s']} tone={decision} />
    <Box x={14} y={103} w={190} title="Reported · device" lines={['Version 17 applied', 'Samples every 60 s']} tone={measured} />
    <Arrow x1={204} y1={50} x2={356} y2={80} tone={decision} />
    <Arrow x1={204} y1={139} x2={356} y2={109} tone={measured} />
    <Label x={280} y={99}>Compare</Label>
    <Box x={356} y={59} w={190} title="Pending delta" lines={['Version 18 pending', 'Keep 17 visible']} tone={estimate} />
  </>;
}

function FeedbackLoop() {
  return <>
    <Steps y={22} rows={[
      ['Regional control', ['Approve model v8', 'and rule R3'], decision],
      ['Ridge gateway', ['Run local inference', 'Record score 0.87'], estimate],
      ['Regional review', ['Label selected cases', 'Keep original score'], measured],
    ]} />
    <Label x={186} y={117} size={13}>Package →</Label>
    <Label x={372} y={117} size={13}>Allowed data →</Label>
    <path d="M465 96 V143 H93" fill="none" stroke={measured} strokeWidth="2" />
    <Arrow x1={93} y1={143} x2={93} y2={96} tone={measured} />
    <Label x={280} y={169}>Reviewed cases inform training and approval</Label>
  </>;
}

const figures = {
  'edge-orientation': {
    title: 'Alder Basin’s three computing tiers',
    caption: 'The field nodes measure and start their own samplers. Ridge gateways process camera images and store observations. The cloud runs the regional archive, forecast and training. When the cellular link fails, the local sampler remains independent.',
    Drawing: Basin,
  },
  'cloud-fog-edge-models': {
    title: 'The tier boundary depends on where the work runs',
    caption: 'In the NIST terminology, a small device may host a mist node, the intermediate gateway is a fog node, and the cloud pools resources regionally. Moving work upstream can add link delay and dependencies.',
    rows: [['Device layer', ['Many small nodes', 'Mist can run here'], measured], ['Fog layer', ['Fewer, larger sites', 'Gateway aggregates'], estimate], ['Cloud layer', ['Regional capacity', 'Remote from field'], decision, true]],
  },
  'sensor-actuator-networks': {
    title: 'Three ways to connect field devices',
    caption: 'In a star, all nodes send to one hub. A mesh can relay through neighbouring nodes. In a star of stars, local hubs share a further aggregation point.',
    Drawing: Topologies,
  },
  'devices-and-gateways': {
    title: 'Data memory spans orders of magnitude across tiers',
    caption: 'Class 0 devices have much less than 10 KiB of data memory. The basin node has 32 KiB of RAM and the gateway has 4 GB. A teaching example server has 64 GB. Equal distances represent equal ratios.',
    Drawing: MemoryLadder,
  },
  'observations-estimates-decisions': {
    title: 'Link an action to the evidence that produced it',
    caption: 'In this synthetic case, observation N07-42 records 612 mm at 14:02. The model uses it to estimate stage 680 mm. The rule issues a watch. Retain the links as well as the values.',
    rows: [['Observation', ['N07-42 · 612 mm', '14:02 · checked'], measured], ['Model estimate', ['680 mm forecast', 'Uses N07-42 · v3'], estimate, true], ['Decision', ['Issue a watch', 'Estimate · rule R2'], decision]],
  },
  quantization: {
    title: 'Bit width changes weight storage directly',
    caption: 'For 3.5 million weights, ideal packed storage is 14 MB in FP32, 7 MB in FP16 and 3.5 MB in INT8. Activations and runtime memory are separate budgets. Validate accuracy on field data.',
    Drawing: Quantization,
  },
  'store-and-forward': {
    title: 'Where the data wait and how they leave',
    caption: 'In normal service the gateway stores then forwards. During disconnect it retains alerts and readings ahead of images. After reconnect it drains urgent data first and archives retained records under stable identifiers. The gateway can release its local copy after the archive confirms the commit.',
    rows: [['Connected', ['Commit locally', 'Forward and confirm'], measured], ['Disconnected', ['Sampler continues', 'Queue three classes', 'Evict images first'], decision, true], ['Reconnected', ['Urgent records first', 'Confirm archive'], estimate]],
  },
  'conflict-resolution': {
    title: 'Two edits to N07 during one partition',
    caption: 'The gateway records a +12 mm staff gauge observation at minute 10. The cloud estimates +9 mm at minute 65 without seeing that measurement. At reconnect the merge can retain both. The policy selects the validated field value.',
    Drawing: Partition,
  },
  'secure-provisioning': {
    title: 'How a new gateway learns which domain to trust',
    caption: 'The pledge starts with its factory identity. The registrar checks ownership and obtains a signed voucher from the manufacturer authority. The pledge validates the returned voucher before trusting the registrar and enrolling.',
    Drawing: Provisioning,
  },
  'firmware-updates': {
    title: 'Verify, try and confirm an A/B firmware update',
    caption: 'Verify the signature, digest, hardware and version before trying slot B. Slot A remains approved during the trial. A healthy trial confirms B. A failed trial can return to A and hold rollout to the rest of the fleet.',
    Drawing: Firmware,
  },
  'fleet-management': {
    title: 'Distinguish requested, observed and pending state',
    caption: 'The operator requests version 18 at a 10 s interval. N07 reports version 17 at 60 s. The difference is pending, so the fleet reports the old applied interval until version 18 is confirmed.',
    Drawing: FleetState,
  },
  'hybrid-edge-cloud': {
    title: 'The field feedback loop crosses a policy boundary',
    caption: 'The region sends an approved model and rule to the gateway. The gateway runs them locally and returns permitted data with source identifiers. Reviewers label selected images in both score bands. Those cases feed regional evaluation and training for the next approval.',
    Drawing: FeedbackLoop,
  },
};

export default function Illustration({ lesson }) {
  if (!Object.hasOwn(figures, lesson?.id)) return null;
  const { title, caption, Drawing, rows } = figures[lesson.id];
  return <StaticFigure title={title} caption={caption}>
    {Drawing ? <Drawing /> : <Steps rows={rows} />}
  </StaticFigure>;
}
