import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import './illustration.css';

function Arrow({ from, to }) {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const arrowhead = [angle - .5, angle + .5].map(direction =>
    (x2 - 8 * Math.cos(direction)) + ',' + (y2 - 8 * Math.sin(direction)));
  return <g className="station-diagram-arrow">
    <line x1={x1} y1={y1} x2={x2} y2={y2} />
    <polyline points={arrowhead[0] + ' ' + x2 + ',' + y2 + ' ' + arrowhead[1]} />
  </g>;
}

function Box({ x, y, width, height = 30, children }) {
  return <g>
    <rect x={x} y={y} width={width} height={height} rx="4" className="station-diagram-box" />
    <text x={x + width / 2} y={y + height / 2 + 4.5} textAnchor="middle">{children}</text>
  </g>;
}

const diagrams = {
  'environmental-station': {
    title: 'One broadcast supports a position and a time estimate',
    caption: 'Ground monitors check orbit and clock estimates and the control segment uploads updates. Satellites broadcast signals to the user receiver. The receiver uses its observations to report the antenna’s position and clock offset.',
    height: 172,
    art: <g>
      <Box x={16} y={18} width={114}>Ground control</Box>
      <Box x={176} y={18} width={105}>Satellites</Box>
      <Box x={82} y={83} width={133}>Station receiver</Box>
      <Box x={38} y={128} width={90}>Position</Box>
      <Box x={171} y={128} width={90}>Time</Box>
      <Arrow from={[130, 33]} to={[176, 33]} />
      <Arrow from={[220, 48]} to={[181, 82]} />
      <Arrow from={[117, 113]} to={[86, 128]} />
      <Arrow from={[183, 113]} to={[214, 128]} />
    </g>,
  },
  'satellites-and-visibility': {
    title: 'A ridge cuts off the low eastern path',
    caption: 'Seen from the side, the receiver is at the left. The ridge intersects the shallower eastward line of sight, while the higher direction clears it. The angle is measured from the local horizon, and the cut-off depends on bearing.',
    height: 160,
    art: <g>
      <path d="M15 127H287" className="station-diagram-line" />
      <path d="M110 127L169 83L208 116L245 127Z" className="station-diagram-box" />
      <path d="M30 127L140 27" className="station-diagram-line" />
      <path d="M30 127L262 68" className="station-diagram-model" />
      <circle cx="30" cy="127" r="5" className="station-diagram-point" />
      <circle cx="140" cy="27" r="5" className="station-diagram-point" />
      <circle cx="262" cy="68" r="5" className="station-diagram-point" />
      <text x="151" y="26">Clears ridge</text>
      <text x="272" y="56" textAnchor="end">Blocked</text>
      <text x="30" y="148" textAnchor="middle">Site</text>
      <text x="283" y="148" textAnchor="end">East</text>
    </g>,
  },
  'pseudorange-and-clock': {
    title: 'A receiver compares a send time with an arrival time',
    caption: 'The physical trip goes from the satellite to the receiver once. Both time labels refer to a system clock. A positive receiver offset makes arrival appear later. A positive satellite offset makes transmission appear later, which reduces the apparent elapsed time. In a full code measurement, geometric range, net clock contribution, propagation delays and other observation errors all contribute.',
    height: 259,
    art: <g>
      <Box x={12} y={20} width={94}>Satellite</Box>
      <Box x={194} y={20} width={94}>Receiver</Box>
      <Arrow from={[106, 35]} to={[194, 35]} />
      <text x="150" y="67" textAnchor="middle">One-way trip</text>
      <path d="M60 52V96M241 52V96" className="station-diagram-model" />
      <Box x={10} y={96} width={100}>Send clock</Box>
      <Box x={190} y={96} width={101}>Arrival clock</Box>
      <text x="150" y="150" textAnchor="middle">Arrival label − send label</text>
      <text x="150" y="176" textAnchor="middle">Apparent range combines</text>
      <Box x={15} y={190} width={130} height={23}>Geometric range</Box>
      <Box x={155} y={190} width={130} height={23}>Clock term</Box>
      <Box x={15} y={222} width={130} height={23}>Propagation terms</Box>
      <Box x={155} y={222} width={130} height={23}>Other errors</Box>
    </g>,
  },
  'fix-overview': {
    title: 'Distance narrows the search around a satellite',
    caption: 'The circles depict slices through two three-dimensional shells. Their two crossing points in the slice show why several independent distances are needed. With receiver clock uncertainty the apparent shell radii move together, so a fit also needs enough independent information to estimate that clock.',
    height: 173,
    art: <g>
      <circle cx="108" cy="84" r="61" className="station-diagram-line" />
      <circle cx="181" cy="84" r="61" className="station-diagram-model" />
      <circle cx="108" cy="84" r="4" className="station-diagram-point" />
      <circle cx="181" cy="84" r="4" className="station-diagram-point" />
      <path d="M108 84L145 35L181 84" className="station-diagram-line" />
      <circle cx="145" cy="35" r="5" className="station-diagram-point" />
      <circle cx="145" cy="133" r="5" className="station-diagram-point" />
      <text x="102" y="107" textAnchor="end">Sat. A</text>
      <text x="188" y="107">Sat. B</text>
      <text x="145" y="162" textAnchor="middle">Cross-section of two shells</text>
    </g>,
  },
  'range-rows': {
    title: 'Movement along the sight line changes the range',
    caption: 'The receiver moves east. Part of that step points toward the satellite. The dotted drop finds the projection of the step on the line of sight. A positive projection shortens the path, giving a negative position term in the range row.',
    height: 161,
    art: <g>
      <Arrow from={[42, 123]} to={[240, 29]} />
      <Arrow from={[42, 123]} to={[160, 123]} />
      <path d="M160 123L138 77" className="station-diagram-model" />
      <circle cx="138" cy="77" r="4" className="station-diagram-point" />
      <text x="187" y="27">Satellite</text>
      <text x="170" y="93">Projection</text>
      <text x="82" y="148">Step east</text>
    </g>,
  },
  'rtk-and-ppp': {
    title: 'Correction origin changes with the method',
    caption: 'Standalone code uses satellite broadcasts and its own observations. Differential code uses a nearby base’s code comparison. Satellite-based augmentation uses a regional monitoring network to broadcast corrections and integrity information. Real-time kinematic positioning uses continuous carrier observations from a base or network and a live data connection. Precise point positioning combines a user’s own records with compatible network-derived orbit and clock products.',
    height: 187,
    art: <g>
      {[['Standalone', 'Satellite broadcast'], ['Differential code', 'Nearby base'], ['Augmentation', 'Regional network'],
        ['Relative RTK', 'Base phase data'], ['Precise point', 'Orbit and clock']].map(([method, origin], index) => {
        const y = 10 + index * 34;
        return <g key={method}>
          <Box x={13} y={y} width={118}>{method}</Box>
          <Box x={152} y={y} width={136}>{origin}</Box>
          <Arrow from={[152, y + 15]} to={[131, y + 15]} />
        </g>;
      })}
    </g>,
  },
  'synchronize-stations': {
    title: 'Compare the clocks through a shared reference',
    caption: 'At the same epoch, A and B each receive one satellite. Each site compares the signal with its own clock. Subtracting their comparisons cancels the shared satellite clock term. Different path and equipment delays remain after subtraction and need a correction or an uncertainty allowance.',
    height: 174,
    art: <g>
      <Box x={96} y={17} width={108}>Same satellite</Box>
      <Box x={20} y={79} width={110}>Station A</Box>
      <Box x={170} y={79} width={110}>Station B</Box>
      <Box x={75} y={132} width={149}>Compare A and B</Box>
      <Arrow from={[126, 47]} to={[82, 79]} />
      <Arrow from={[174, 47]} to={[217, 79]} />
      <Arrow from={[76, 109]} to={[118, 132]} />
      <Arrow from={[222, 109]} to={[183, 132]} />
    </g>,
  },
  'passive-resilience': {
    title: 'Verify evidence before restoring the service',
    caption: 'A reported anomaly leads to comparison with an independent reference. While the discrepancy is unresolved, use an approved fallback if its quality meets the task limit, or withhold the report. Resume normal service only after the recovery checks pass.',
    height: 164,
    art: <g>
      <Box x={12} y={21} width={127}>Flag discrepancy</Box>
      <Box x={162} y={21} width={126}>Check reference</Box>
      <Box x={10} y={110} width={134}>Fallback or withhold</Box>
      <Box x={156} y={110} width={134}>Restore on evidence</Box>
      <Arrow from={[140, 36]} to={[161, 36]} />
      <Arrow from={[221, 52]} to={[104, 109]} />
      <Arrow from={[226, 52]} to={[226, 109]} />
      <text x="50" y="75">Unresolved</text>
      <text x="232" y="92">Verified</text>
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
