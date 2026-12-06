import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

function Label({ x, y, children, small = false, align = 'middle' }) {
  return (
    <text x={x} y={y} textAnchor={align} fontSize={small ? 13 : 15}
      fill={small ? 'var(--muted)' : 'var(--text)'} fontWeight={small ? 500 : 650}>
      {children}
    </text>
  );
}

function Box({ x, y, w, h = 40, lines, emphasis = false }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="6" fill="var(--panel)"
        stroke={emphasis ? 'var(--accent)' : 'var(--line-strong)'} strokeWidth={emphasis ? 2 : 1} />
      {lines.map((line, index) => (
        <Label key={line} x={x + w / 2} y={y + h / 2 + 5 + (index - (lines.length - 1) / 2) * 17} small={index > 0}>
          {line}
        </Label>
      ))}
    </g>
  );
}

function Arrow({ points, dashed = false }) {
  const [x, y] = points.at(-1);
  const [px, py] = points.at(-2);
  const angle = Math.atan2(y - py, x - px) * 180 / Math.PI;

  return (
    <g stroke="var(--accent)" strokeWidth="1.6" fill="none">
      <polyline points={points.map(point => point.join(',')).join(' ')} strokeDasharray={dashed ? '5 4' : undefined} />
      <path d="M -7 -4 L 0 0 L -7 4" transform={`translate(${x} ${y}) rotate(${angle})`} />
    </g>
  );
}

function Context() {
  return (
    <>
      <Box x={20} y={24} w={143} lines={['Stream and weather']} />
      <Box x={222} y={24} w={160} lines={['Operations service']} />
      <Box x={20} y={137} w={143} h={54} lines={['Station ST-01', 'system of interest']} emphasis />
      <Box x={222} y={137} w={160} h={54} lines={['Operator', 'uses service reports']} />
      <Arrow points={[[91, 65], [91, 136]]} />
      <Label x={102} y={100} align="start" small>level, rainfall</Label>
      <Arrow points={[[164, 151], [185, 151], [185, 38], [221, 38]]} />
      <Arrow points={[[221, 51], [203, 51], [203, 174], [164, 174]]} dashed />
      <Arrow points={[[302, 65], [302, 136]]} />
      <Label x={217} y={94} align="start" small>IF-02</Label>
      <Label x={216} y={112} align="start" small>via network</Label>
      <Label x={200} y={218} small>Solid telemetry out · dashed durable receipt back</Label>
    </>
  );
}

function Trace() {
  return (
    <>
      <Box x={16} y={18} w={176} lines={['N-01 · Operator need']} />
      <Box x={16} y={91} w={176} lines={['R-17 · Within 35 s']} emphasis />
      <Box x={219} y={91} w={165} lines={['D-17 · Station design']} />
      <Box x={16} y={164} w={176} lines={['VC-17 · Timing case']} />
      <Box x={219} y={164} w={165} lines={['P-03 · 30 s period']} />
      <Box x={16} y={237} w={176} lines={['RUN-17A · Result']} />
      <Arrow points={[[104, 59], [104, 90]]} />
      <Arrow points={[[193, 111], [218, 111]]} />
      <Arrow points={[[104, 132], [104, 163]]} />
      <Arrow points={[[301, 132], [301, 163]]} />
      <Arrow points={[[104, 205], [104, 236]]} />
      <Label x={115} y={79} align="start" small>quantifies</Label>
      <Label x={115} y={151} align="start" small>checked by</Label>
      <Label x={115} y={225} align="start" small>recorded in</Label>
      <Label x={311} y={151} align="start" small>sets</Label>
      <Label x={205} y={83} small>design claim</Label>
    </>
  );
}

function ControllerIdentity() {
  return (
    <>
      <Box x={32} y={14} w={336} h={49} lines={['Kind · Controller', 'reusable equipment definition']} />
      <Box x={32} y={84} w={336} h={49} lines={['Role · ST-01.controller', 'part responsible for sampling']} />
      <Arrow points={[[200, 64], [200, 83]]} />
      <Box x={10} y={158} w={182} h={50} lines={['Cabinet layout', 'CTRL-01 · sampler']} emphasis />
      <Box x={208} y={158} w={182} h={50} lines={['Maintenance list', 'CTRL-01 · installed unit']} emphasis />
      <Arrow points={[[200, 134], [200, 146], [101, 146], [101, 157]]} />
      <Arrow points={[[200, 134], [200, 146], [299, 146], [299, 157]]} />
    </>
  );
}

function Structure() {
  return (
    <>
      <rect x="12" y="16" width="376" height="207" rx="8" fill="none" stroke="var(--line-strong)" strokeDasharray="5 4" />
      <Label x={25} y={40} align="start">ST-01</Label>
      <Box x={26} y={53} w={131} lines={['Level sensor']} />
      <Box x={26} y={112} w={131} lines={['Rain gauge']} />
      <Box x={202} y={67} w={173} h={70} lines={['Controller', 'P-03 and local store']} emphasis />
      <Box x={26} y={172} w={131} lines={['Power unit']} />
      <Box x={202} y={172} w={173} lines={['Modem']} />
      <Arrow points={[[158, 73], [201, 83]]} />
      <Arrow points={[[158, 132], [201, 119]]} />
      <Arrow points={[[158, 192], [186, 192], [186, 102], [201, 102]]} dashed />
      <Arrow points={[[284, 138], [284, 171]]} />
      <Arrow points={[[294, 171], [294, 138]]} dashed />
      <Arrow points={[[284, 213], [284, 244]]} />
      <Arrow points={[[294, 244], [294, 213]]} dashed />
      <Box x={202} y={245} w={173} lines={['Operations service']} />
      <Label x={304} y={235} align="start" small>IF-02</Label>
      <Label x={19} y={246} align="start" small>Power connection</Label>
      <Label x={19} y={262} align="start" small>shown to controller</Label>
    </>
  );
}

function Activity() {
  return (
    <>
      <Box x={25} y={18} w={164} lines={['Acquire level']} />
      <Box x={25} y={80} w={164} lines={['Qualify crossing']} />
      <Box x={25} y={142} w={164} lines={['Retain report']} />
      <Box x={25} y={204} w={164} lines={['Send report']} />
      <Box x={25} y={266} w={164} lines={['Check receipt']} emphasis />
      <Box x={233} y={80} w={153} lines={['End this routine']} />
      <Box x={233} y={203} w={153} lines={['Wait for retry']} />
      <Box x={233} y={266} w={153} lines={['Clear record']} />
      {[58, 120, 182, 244].map(y => <Arrow key={y} points={[[107, y + 1], [107, y + 21]]} />)}
      <Arrow points={[[190, 100], [232, 100]]} />
      <Arrow points={[[190, 286], [232, 286]]} />
      <Arrow points={[[172, 266], [172, 254], [310, 254], [310, 244]]} />
      <Arrow points={[[232, 223], [190, 223]]} dashed />
      <Label x={236} y={72} align="start" small>no crossing</Label>
      <Label x={117} y={135} align="start" small>crossing</Label>
      <Label x={210} y={277} small>match</Label>
      <Label x={257} y={250} small>timeout</Label>
    </>
  );
}

function State() {
  return (
    <>
      <Box x={15} y={83} w={104} lines={['Idle', 'no record']} />
      <Box x={229} y={83} w={151} lines={['Awaiting receipt']} emphasis />
      <Box x={229} y={205} w={151} h={52} lines={['Offline', 'retain M-1']} />
      <Arrow points={[[119, 94], [228, 94]]} />
      <Arrow points={[[228, 112], [120, 112]]} />
      <Arrow points={[[266, 124], [266, 204]]} />
      <Arrow points={[[344, 204], [344, 124]]} dashed />
      <Label x={173} y={76} small>store and send</Label>
      <Label x={173} y={136} small>matching receipt</Label>
      <Label x={256} y={164} align="end" small>link lost</Label>
      <Label x={353} y={164} align="start" small>restore</Label>
      <Label x={353} y={183} align="start" small>resend</Label>
    </>
  );
}

function Sequence() {
  return (
    <>
      <Box x={11} y={19} w={111} lines={['Controller']} />
      <Box x={145} y={19} w={110} lines={['Modem']} />
      <Box x={278} y={19} w={111} lines={['Service']} />
      {[66, 200, 333].map(x => <line key={x} x1={x} x2={x} y1="60" y2="253" stroke="var(--line-strong)" strokeDasharray="4 4" />)}
      <Arrow points={[[66, 93], [200, 93]]} />
      <Label x={131} y={84} small>send M-1</Label>
      <Arrow points={[[200, 124], [333, 124]]} />
      <Label x={267} y={115} small>IF-02</Label>
      <Box x={245} y={140} w={139} h={34} lines={['Store durably']} emphasis />
      <Arrow points={[[333, 203], [200, 203]]} dashed />
      <Label x={268} y={195} small>IF-02 receipt</Label>
      <Arrow points={[[200, 234], [66, 234]]} dashed />
      <Label x={133} y={224} small>confirm M-1</Label>
      <Label x={67} y={272} small>Clear M-1</Label>
    </>
  );
}

function Bindings() {
  return (
    <>
      <Box x={113} y={18} w={174} lines={['P-03 · Sample period']} emphasis />
      <Box x={14} y={106} w={178} h={58} lines={['TIME-17', 'period + 5 s']} />
      <Box x={208} y={106} w={178} h={58} lines={['POWER-01', '0.80 W + 6 J / period']} />
      <Box x={14} y={204} w={178} lines={['R-17 · At most 35 s']} />
      <Box x={208} y={204} w={178} lines={['At most 1.15 W']} />
      <Arrow points={[[200, 59], [200, 82], [103, 82], [103, 105]]} />
      <Arrow points={[[200, 59], [200, 82], [297, 82], [297, 105]]} />
      <Arrow points={[[103, 165], [103, 203]]} dashed />
      <Arrow points={[[297, 165], [297, 203]]} dashed />
      <Label x={113} y={189} align="start" small>check</Label>
      <Label x={307} y={189} align="start" small>check</Label>
    </>
  );
}

function Thread() {
  return (
    <>
      <Box x={33} y={17} w={150} lines={['R-17 · Approval']} />
      <Box x={33} y={87} w={150} lines={['P-03 · Design']} />
      <Box x={33} y={157} w={150} lines={['Firmware build']} />
      <Box x={33} y={227} w={150} lines={['Installed ST-01']} emphasis />
      <Box x={217} y={157} w={169} lines={['RUN-17A · Evidence']} />
      <Box x={217} y={227} w={169} lines={['Operational state']} />
      {[58, 128, 198].map(y => <Arrow key={y} points={[[108, y], [108, y + 28]]} />)}
      <Arrow points={[[184, 177], [216, 177]]} />
      <Arrow points={[[184, 247], [216, 247]]} dashed />
      <Label x={200} y={292} small>Solid lifecycle references · dashed state updates</Label>
    </>
  );
}

const diagrams = {
  'system-context': [Context, 238, 'Station context', 'Telemetry leaves ST-01 for the operations service, which acknowledges durable storage and provides reports to the operator. The stream and weather supply physical observations.'],
  'requirements-and-traceability': [Trace, 294, 'Reporting trace chain', 'N-01 leads to R-17. The design claims satisfaction and sets P-03. VC-17 checks R-17 and RUN-17A records an earlier result. Arrows follow the review path. Formal SysML v1 satisfy and verify dependencies point to the requirement.'],
  'sysml-versions': [ControllerIdentity, 220, 'Controller kind, role and instance', 'One Controller kind types the controller role in ST-01. The cabinet layout and maintenance list both reference the installed instance CTRL-01.'],
  'structure-and-interfaces': [Structure, 299, 'Station structure', 'Both sensors feed the controller, which stores records and uses the modem to communicate with the operations service. The dashed station boundary leaves the service outside.'],
  'functions-and-activities': [Activity, 322, 'Process a water-level sample', 'Acquire and qualify the observation. End the current routine if no crossing qualifies. Otherwise retain, send and check the receipt. On timeout, wait and retry. After a match, clear the record.'],
  'state-machines': [State, 274, 'Delivery states and transitions', 'Sending moves Idle to Awaiting receipt. A matching receipt returns to Idle. Link loss preserves the record in Offline. Restore resends the same ID and returns to Awaiting receipt.'],
  'sequence-and-viewpoints': [Sequence, 286, 'Nominal sequence for M-1', 'The controller sends via the modem. The service persists M-1 before sending a receipt back. The controller clears M-1 only after confirmation.'],
  'constraints-and-budgets': [Bindings, 261, 'Nominal budget bindings', 'Arrows show where TIME-17 and POWER-01 use the P-03 period. A formal binding asserts equality. Each output is compared with its applicable limit. Values shown are from baseline A.'],
  'digital-thread-and-twins': [Thread, 307, 'Connect design, build and operation', 'Lifecycle references identify approved needs, design values, builds and results. An operational representation can also receive time-stamped updates from the identified station.'],
};

export default function Illustration({ lesson }) {
  const [Diagram, height, title, caption] = diagrams[lesson.id];
  return (
    <StaticFigure title={title} caption={'Teaching sketch. ' + caption} viewBox={`0 0 400 ${height}`}>
      <Diagram />
    </StaticFigure>
  );
}
