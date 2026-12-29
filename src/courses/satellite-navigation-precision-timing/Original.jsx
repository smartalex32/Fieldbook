import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import './illustration.css';

// Every label sits at least 8 units inside the 300-wide view box so enlarged text never clips.

function Arrow({ from, to, tone = 'primary', dashed = false, both = false }) {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const head = (x, y, a) => [a - .45, a + .45].map(direction =>
    (x - 8 * Math.cos(direction)) + ',' + (y - 8 * Math.sin(direction)));
  const [h1, h2] = head(x2, y2, angle);
  const [t1, t2] = head(x1, y1, angle + Math.PI);
  return <g className={'station-diagram-arrow tone-' + tone}>
    <line x1={x1} y1={y1} x2={x2} y2={y2} strokeDasharray={dashed ? '5 3' : undefined} />
    <polygon points={h1 + ' ' + x2 + ',' + y2 + ' ' + h2} />
    {both && <polygon points={t1 + ' ' + x1 + ',' + y1 + ' ' + t2} />}
  </g>;
}

function Box({ x, y, width, height = 30, tone, small = false, children }) {
  return <g>
    <rect x={x} y={y} width={width} height={height} rx="5" className="station-diagram-box" />
    {tone && <rect x={x} y={y + 5} width="3" height={height - 10} rx="1.5" className={'station-diagram-stripe tone-' + tone} />}
    <text x={x + width / 2} y={y + height / 2 + 4.5} textAnchor="middle" className={small ? 'in-box small' : 'in-box'}>{children}</text>
  </g>;
}

function Satellite({ x, y, tone = 'violet', rotate = -25 }) {
  return <g transform={`translate(${x} ${y}) rotate(${rotate})`} className={'station-diagram-sat tone-' + tone}>
    <rect x="-15" y="-3.5" width="9" height="7" className="panel" />
    <rect x="6" y="-3.5" width="9" height="7" className="panel" />
    <rect x="-5" y="-5" width="10" height="10" className="body" />
  </g>;
}

function Antenna({ x, y }) {
  return <g className="station-diagram-antenna">
    <path d={`M${x - 7} ${y}L${x} ${y - 12}L${x + 7} ${y}`} />
    <ellipse cx={x} cy={y - 13} rx="7.5" ry="3" />
  </g>;
}

function Ground({ y, from = 10, to = 290 }) {
  const hatches = [];
  for (let x = from + 4; x < to; x += 9) hatches.push(`M${x} ${y + 1}l-5 6`);
  return <g>
    <path d={`M${from} ${y}H${to}`} className="station-diagram-ground" />
    <path d={hatches.join('')} className="station-diagram-hatch" />
  </g>;
}

const diagrams = {
  'environmental-station': {
    title: 'One broadcast supports a position and a time estimate',
    caption: 'Ground monitors check orbit and clock estimates and the control segment uploads updates. Satellites broadcast signals to the user receiver. The receiver uses its observations to report the antenna’s position and clock offset.',
    height: 180,
    art: <g>
      <Box x={16} y={24} width={114} tone="secondary">Ground control</Box>
      <Box x={176} y={24} width={108} tone="violet">Satellites</Box>
      <Box x={82} y={89} width={136} tone="primary">Station receiver</Box>
      <Box x={34} y={136} width={96} tone="success">Position</Box>
      <Box x={170} y={136} width={96} tone="success">Time</Box>
      <Arrow from={[131, 39]} to={[175, 39]} tone="secondary" />
      <text x="153" y="18" textAnchor="middle" className="mono muted">upload</text>
      <Arrow from={[222, 55]} to={[186, 88]} tone="violet" dashed />
      <text x="213" y="78" className="mono muted">broadcast</text>
      <Arrow from={[118, 120]} to={[90, 135]} tone="success" />
      <Arrow from={[182, 120]} to={[210, 135]} tone="success" />
    </g>,
  },
  'satellites-and-visibility': {
    title: 'A ridge cuts off the low eastern path',
    caption: 'Seen from the side, the receiver is at the left. The ridge intersects the shallower eastward line of sight, while the higher direction clears it. The elevation angle θ is measured from the local horizon. The dashed mask line grazes the ridge top, and the cut-off depends on bearing.',
    height: 166,
    art: <g>
      <path d="M110 127L169 83L208 116L245 127Z" className="station-diagram-terrain" />
      <Ground y={127} from={12} to={288} />
      <path d="M30 127L286 46" className="station-diagram-mask" />
      <text x="288" y="36" textAnchor="end" className="mono muted">mask</text>
      <path d="M30 127L140 27" className="station-diagram-ray tone-success" />
      <path d="M30 127L151 96" className="station-diagram-ray tone-primary" />
      <path d="M151 96L262 68" className="station-diagram-ray tone-danger blocked" />
      <path d="M146 91l10 10M156 91l-10 10" className="station-diagram-cross" />
      <path d="M62 127A32 32 0 0 0 53.7 105.5" className="station-diagram-angle" />
      <text x="66" y="108" className="mono angle-label">θ</text>
      <Satellite x={140} y={27} tone="success" />
      <Satellite x={262} y={68} tone="danger" />
      <circle cx="30" cy="127" r="5" className="station-diagram-point" />
      <text x="156" y="26">Clears ridge</text>
      <text x="262" y="92" textAnchor="middle" className="danger-label">Blocked</text>
      <text x="30" y="152" textAnchor="middle">Site</text>
      <text x="280" y="152" textAnchor="end">East →</text>
    </g>,
  },
  'pseudorange-and-clock': {
    title: 'A receiver compares a send time with an arrival time',
    caption: 'The physical trip goes from the satellite to the receiver once. Both time labels refer to a system clock. A positive receiver offset makes arrival appear later. A positive satellite offset makes transmission appear later, which reduces the apparent elapsed time. In a full code measurement, geometric range, net clock contribution, propagation delays and other observation errors all contribute.',
    height: 262,
    art: <g>
      <Box x={12} y={20} width={96} tone="violet">Satellite</Box>
      <Box x={192} y={20} width={96} tone="primary">Receiver</Box>
      <path d="M110 35q5 -7 10 0t10 0t10 0t10 0t10 0t10 0t10 0" className="station-diagram-wave" />
      <Arrow from={[180, 35]} to={[191, 35]} tone="primary" />
      <text x="150" y="66" textAnchor="middle" className="mono muted">one-way trip τ</text>
      <path d="M60 52V95M240 52V95" className="station-diagram-model" />
      <Box x={10} y={96} width={100} tone="violet">Send clock</Box>
      <Box x={190} y={96} width={100} tone="primary">Arrival clock</Box>
      <text x="150" y="150" textAnchor="middle" className="mono">arrival − send label</text>
      <text x="150" y="176" textAnchor="middle">Apparent range combines</text>
      <Box x={15} y={190} width={130} height={24} tone="secondary">Geometric range</Box>
      <Box x={155} y={190} width={130} height={24} tone="warning">Clock term</Box>
      <Box x={15} y={222} width={130} height={24} tone="cyan">Propagation terms</Box>
      <Box x={155} y={222} width={130} height={24} tone="danger">Other errors</Box>
    </g>,
  },
  'fix-overview': {
    title: 'Distance narrows the search around a satellite',
    caption: 'The circles depict slices through two three-dimensional shells. Their two crossing points in the slice show why several independent distances are needed. With receiver clock uncertainty the apparent shell radii move together by plus or minus c times the clock offset, shown by the dashed shells, so a fit also needs enough independent information to estimate that clock.',
    height: 188,
    art: <g>
      {[108, 181].map(cx => <g key={cx}>
        <circle cx={cx} cy="88" r="69" className="station-diagram-shell" />
        <circle cx={cx} cy="88" r="53" className="station-diagram-shell" />
      </g>)}
      <circle cx="108" cy="88" r="61" className="station-diagram-line" />
      <circle cx="181" cy="88" r="61" className="station-diagram-model" />
      <Arrow from={[207.5, 42.1]} to={[215.5, 28.2]} tone="warning" both />
      <text x="224" y="26" className="mono warning-label">±c·δt_r</text>
      <path d="M108 88L144.5 39.1L181 88" className="station-diagram-line thin" />
      <Satellite x={108} y={88} tone="secondary" rotate={0} />
      <Satellite x={181} y={88} tone="primary" rotate={0} />
      <circle cx="144.5" cy="39.1" r="5" className="station-diagram-point" />
      <circle cx="144.5" cy="136.9" r="5" className="station-diagram-point" />
      <text x="102" y="112" textAnchor="end">Sat. A</text>
      <text x="188" y="112">Sat. B</text>
      <text x="150" y="174" textAnchor="middle" className="muted">Cross-section of two shells</text>
    </g>,
  },
  'range-rows': {
    title: 'Movement along the sight line changes the range',
    caption: 'The receiver moves east. Part of that step points toward the satellite. The dotted drop meets the line of sight at a right angle and finds the projection of the step. A positive projection shortens the path, giving the negative position term minus u-hat dot delta-x in the range row.',
    height: 164,
    art: <g>
      <path d="M42 123L138.3 77.3" className="station-diagram-projection" />
      <Arrow from={[42, 123]} to={[240, 29]} tone="primary" />
      <Arrow from={[42, 123]} to={[160, 123]} tone="secondary" />
      <path d="M160 123L138.3 77.3" className="station-diagram-drop" />
      <path d="M144.6 74.3L147.6 80.6L141.3 83.6" className="station-diagram-square" />
      <Satellite x={258} y={22} tone="violet" />
      <circle cx="42" cy="123" r="4" className="station-diagram-point" />
      <text x="232" y="19" textAnchor="end" className="mono">û to satellite</text>
      <text x="172" y="96">Projection</text>
      <text x="84" y="84" textAnchor="end" className="mono warning-label">−û·Δx</text>
      <text x="100" y="146" textAnchor="middle">Step east Δx</text>
    </g>,
  },
  'rtk-and-ppp': {
    title: 'Correction origin changes with the method',
    caption: 'Standalone code uses satellite broadcasts and its own observations. Differential code uses a nearby base’s code comparison. Satellite-based augmentation (SBAS) uses a regional monitoring network to broadcast corrections and integrity information. Real-time kinematic positioning (RTK) uses continuous carrier observations from a base or network and a live data connection. Precise point positioning (PPP) combines a user’s own records with compatible network-derived orbit and clock products.',
    height: 214,
    art: <g>
      {[[44, 26], [128, 18]].map(([sx, sy]) => [[64, 156], [196, 156]].map(([rx, ry]) =>
        <line key={sx + '-' + rx} x1={sx} y1={sy} x2={rx} y2={ry} className="station-diagram-sightline" />))}
      <path d="M64 150Q130 112 196 150" className="station-diagram-link tone-secondary" />
      <text x="124" y="124" textAnchor="middle" className="mono secondary-label">RTK</text>
      <path d="M240 30L202 150" className="station-diagram-link tone-violet" />
      <text x="219" y="70" textAnchor="end" className="mono violet-label">SBAS</text>
      <rect x="232" y="104" width="60" height="36" rx="5" className="station-diagram-box" />
      <text x="262" y="119" textAnchor="middle" className="in-box small">Precise</text>
      <text x="262" y="133" textAnchor="middle" className="in-box small">products</text>
      <Arrow from={[240, 141]} to={[206, 158]} tone="cyan" dashed />
      <text x="262" y="158" textAnchor="middle" className="mono cyan-label">PPP</text>
      <Ground y={176} from={12} to={288} />
      <Antenna x={64} y={176} />
      <Antenna x={196} y={176} />
      <Satellite x={44} y={26} tone="primary" />
      <Satellite x={128} y={18} tone="primary" />
      <Satellite x={240} y={24} tone="violet" rotate={0} />
      <text x="34" y="48" textAnchor="end" className="mono muted">GNSS</text>
      <text x="64" y="198" textAnchor="middle">Base</text>
      <text x="196" y="198" textAnchor="middle">Rover</text>
    </g>,
  },
  'synchronize-stations': {
    title: 'Compare the clocks through a shared reference',
    caption: 'At the same epoch, A and B each receive one satellite. Each site compares the signal with its own clock. Subtracting their comparisons cancels the shared satellite clock term. Different path and equipment delays, d_A and d_B, remain after subtraction and need a correction or an uncertainty allowance.',
    height: 216,
    art: <g>
      <path d="M10 150Q150 118 290 150" className="station-diagram-earth" />
      <line x1="150" y1="30" x2="60" y2="128" className="station-diagram-ray tone-secondary" />
      <line x1="150" y1="30" x2="240" y2="128" className="station-diagram-ray tone-primary" />
      <Satellite x={150} y={28} tone="violet" rotate={0} />
      <text x="168" y="24">One satellite</text>
      <text x="96" y="80" textAnchor="end" className="mono secondary-label">d_A</text>
      <text x="204" y="80" className="mono primary-label">d_B</text>
      <Antenna x={60} y={141} />
      <Antenna x={240} y={141} />
      <text x="60" y="164" textAnchor="middle">Station A</text>
      <text x="240" y="164" textAnchor="middle">Station B</text>
      <text x="150" y="188" textAnchor="middle" className="mono">(A − sat + d_A) − (B − sat + d_B)</text>
      <text x="150" y="206" textAnchor="middle" className="mono muted">= A − B + (d_A − d_B)</text>
    </g>,
  },
  'passive-resilience': {
    title: 'Verify evidence before restoring the service',
    caption: 'A reported anomaly leads to comparison with an independent reference. While the discrepancy is unresolved, use an approved fallback if its quality meets the task limit, or withhold the report. Resume normal service only after the recovery checks pass.',
    height: 166,
    art: <g>
      <Box x={10} y={21} width={128} tone="danger">Flag discrepancy</Box>
      <Box x={162} y={21} width={128} tone="primary">Check reference</Box>
      <Box x={8} y={112} width={140} tone="warning" small>Fallback or withhold</Box>
      <Box x={152} y={112} width={140} tone="success" small>Restore on evidence</Box>
      <Arrow from={[139, 36]} to={[161, 36]} tone="primary" />
      <Arrow from={[210, 52]} to={[104, 111]} tone="warning" dashed />
      <Arrow from={[226, 52]} to={[226, 111]} tone="success" />
      <text x="128" y="72" textAnchor="end" className="mono warning-label">unresolved</text>
      <text x="232" y="88" className="mono success-label">verified</text>
    </g>,
  },
};

export default function Illustration({ lesson }) {
  const figure = diagrams[lesson.id];
  if (!figure) return null;
  return <StaticFigure title={figure.title} caption={figure.caption} viewBox={'0 0 300 ' + figure.height}>
    <g className="station-diagram">{figure.art}</g>
  </StaticFigure>;
}
