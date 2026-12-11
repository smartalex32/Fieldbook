import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

const ink = 'var(--text)';
const axis = 'var(--chart-axis)';
const evidence = 'var(--chart-blue)';
const model = 'var(--chart-primary)';
const limit = 'var(--chart-warning)';

function Label({ x, y, children, size = 17, weight = 500 }) {
  return <text x={x} y={y} fill={ink} textAnchor="middle" fontFamily="var(--mono)" fontSize={size} fontWeight={weight}
    paintOrder="stroke" stroke="var(--chart-halo)" strokeWidth="3" strokeLinejoin="round">{children}</text>;
}

function Arrow({ x, y, end, dashed = false }) {
  return <path d={'M' + x + ' ' + y + 'H' + end + 'm-8 -5l8 5l-8 5'} fill="none"
    stroke={dashed ? model : axis} strokeWidth="2.2" strokeDasharray={dashed ? '6 4' : undefined} />;
}

function Flow({ stages, y = 68 }) {
  const step = 520 / stages.length;
  const width = step - 23;
  return stages.map(([title, note, estimated], index) => {
    const x = 20 + index * step;
    return <g key={title}>
      <rect x={x} y={y} width={width} height="66" rx="8" fill="var(--surface)"
        stroke={estimated ? model : evidence} strokeWidth="2.2" strokeDasharray={estimated ? '6 4' : undefined} />
      <Label x={x + width / 2} y={y + 28} size={16} weight={650}>{title}</Label>
      <Label x={x + width / 2} y={y + 50} size={14}>{note}</Label>
      {index < stages.length - 1 && <Arrow x={x + width + 3} y={y + 33} end={x + step - 3} dashed={estimated} />}
    </g>;
  });
}

function MeasurementChain() {
  return <Flow stages={[
    ['Water', 'quantity'],
    ['Probe', 'response'],
    ['Circuit', 'condition'],
    ['Logger', 'digitise'],
    ['Report', 'estimate', true],
  ]} />;
}

function ScatterComparison() {
  return <>
    <line x1="208" y1="35" x2="208" y2="144" stroke={axis} strokeWidth="2" strokeDasharray="2 3" />
    <Label x={208} y={24}>Reference 20.00 °C</Label>
    <Label x={62} y={68}>A</Label>
    <Label x={62} y={116}>B</Label>
    <path d="M107 63H498M107 111H498M107 147H498" stroke={axis} fill="none" />
    {[406, 416, 426].map(x => <circle key={x} cx={x} cy="63" r="4" fill={evidence} />)}
    {[104, 208, 312].map(x => <rect key={x} x={x - 4} y="107" width="8" height="8" fill={evidence} />)}
    <Label x={104} y={176} size={15}>19.80</Label>
    <Label x={208} y={176} size={15}>20.00</Label>
    <Label x={312} y={176} size={15}>20.20</Label>
    <Label x={416} y={176} size={15}>20.40</Label>
  </>;
}

function Traceability() {
  const stages = [
    ['Stated reference', 130],
    ['Reference thermometer', 190],
    ['Working probe', 250],
    ['Stream result', 310],
  ];
  return <>
    {stages.map(([label, width], index) => <g key={label}>
      <rect x={218 - width / 2} y={13 + 46 * index} width={width} height="36" rx="5"
        fill="var(--surface)" stroke={index === 3 ? model : evidence} strokeWidth="2"
        strokeDasharray={index === 3 ? '6 4' : undefined} />
      <Label x={218} y={36 + 46 * index} size={14}>{label}</Label>
      {index < 3 && <path d={'M218 ' + (49 + 46 * index) + 'v10'} stroke={axis} strokeWidth="2" />}
    </g>)}
    <path d="M379 40h17v101h-17" fill="none" stroke={axis} strokeWidth="2" strokeDasharray="2 3" />
    <Label x={457} y={83} size={14}>Documented</Label>
    <Label x={457} y={103} size={14}>comparisons</Label>
  </>;
}

function CrossedStudy() {
  return <>
    <Label x={242} y={36}>Probe 1</Label>
    <Label x={400} y={36}>Probe 2</Label>
    {['Operator A', 'Operator B'].map((operator, row) => <g key={operator}>
      <Label x={94} y={82 + row * 56}>{operator}</Label>
      {[242, 400].map(x => <g key={x}>
        <rect x={x - 64} y={57 + row * 56} width="128" height="39" rx="5" stroke={axis} fill="var(--surface)" />
        {[x - 9, x + 9].map(point => <circle key={point} cx={point} cy={76 + row * 56} r="4" fill={evidence} />)}
      </g>)}
    </g>)}
    <Label x={320} y={176} size={15}>Two independent repeats in each cell</Label>
  </>;
}

function Conditioning() {
  return <Flow stages={[
    ['Probe', 'small signal'],
    ['Amplifier', 'gain', true],
    ['Low-pass', 'filter', true],
    ['Converter', 'samples'],
  ]} />;
}

function Timing() {
  return <>
    <Label x={79} y={66} size={15}>Pressure</Label>
    <Label x={79} y={122} size={15}>Temperature</Label>
    <path d="M153 60H508M153 116H508" stroke={axis} fill="none" />
    {[185, 305, 425].map(x => <circle key={x} cx={x} cy="60" r="5" fill={evidence} />)}
    {[215, 335, 455].map(x => <rect key={x} x={x - 5} y="111" width="10" height="10" fill={evidence} />)}
    <path d="M305 78v15m30-15v15m-30-7h30" stroke={axis} fill="none" />
    <Label x={374} y={91} size={14}>25 ms</Label>
    <Arrow x={154} y={158} end={508} />
    <Label x={332} y={180} size={14}>Acquisition time</Label>
  </>;
}

function DistributionComparison() {
  return <>
    <path d="M60 141H500M280 30V141" stroke={axis} fill="none" strokeDasharray="2 3" />
    <path d="M60 141C175 141 192 77 280 77S385 141 500 141" stroke={evidence} strokeWidth="2.5" strokeDasharray="2 5" fill="none" />
    <path d="M60 141C216 141 240 32 280 32S344 141 500 141" stroke={model} strokeWidth="2.5" strokeDasharray="9 5" fill="none" />
    <Label x={115} y={66} size={15}>Readings</Label>
    <Label x={386} y={40} size={15}>Group means</Label>
    <Label x={280} y={175} size={15}>Same model centre</Label>
  </>;
}

function OpticalPath() {
  return <Flow stages={[
    ['Light source', 'fixed wavelength'],
    ['Detector plane', 'fixed geometry'],
    ['Photodiode', 'light and dark'],
    ['Power', 'inferred', true],
  ]} />;
}

function DecisionIntervals() {
  const intervals = [
    { label: 'Below', from: 181, to: 300, y: 52 },
    { label: 'Unresolved', from: 265, to: 388, y: 92 },
    { label: 'Above', from: 366, to: 489, y: 132 },
  ];
  return <>
    <line x1="333" x2="333" y1="28" y2="151" stroke={limit} strokeWidth="2" strokeDasharray="8 3 2 3" />
    <Label x={333} y={19} size={15}>21.00 °C limit</Label>
    {intervals.map(({ label, from, to, y }) => <g key={label}>
      <Label x={90} y={y + 5} size={15}>{label}</Label>
      <path d={'M' + from + ' ' + y + 'H' + to} stroke={model} strokeWidth="3" strokeDasharray="6 4" fill="none" />
      <path d={'M' + from + ' ' + (y - 7) + 'v14M' + to + ' ' + (y - 7) + 'v14'} stroke={model} strokeWidth="2" />
      <circle cx={(from + to) / 2} cy={y} r="4" fill={model} />
    </g>)}
    <Arrow x={155} y={160} end={510} />
    <Label x={333} y={181} size={14}>Temperature (°C)</Label>
  </>;
}

const figures = {
  'from-question-to-reading': ['From water to a result', 'The probe responds to the water. The circuit prepares the signal and the logger records it. The dashed report box represents the estimate built from those records.', MeasurementChain],
  'compare-readings': ['Spread and shift in two teaching sets', 'Circles show the three closely spaced readings from A above 20.00 °C. Squares show the more widely spaced readings from B around the same reference.', ScatterComparison],
  'trace-the-reference': ['A documented chain', 'This example follows a stream result through the working probe and reference thermometer to a stated reference. Each comparison carries uncertainty. A missing link breaks this route.', Traceability],
  'design-a-measurement-study': ['Cross operators and probes', 'Each dot is a planned independent repeat at the same reference. Both operators use both probes within the session. Repeat the design across sessions to look for day effects.', CrossedStudy],
  'condition-a-signal': ['Where gain and filtering enter', 'The amplifier and low-pass filter change the signal before conversion. Leave enough voltage headroom and check the filter response where important events occur.', Conditioning],
  'design-data-acquisition': ['A shared scan can contain different sample times', 'Pressure circles precede the matching temperature squares by 25 ms in this synthetic schedule. The spacing between scans is schematic.', Timing],
  'read-measurement-distributions': ['One centre, two spreads', 'Modelled group means are more concentrated than individual readings under the stated independent-reading model. The curves are schematic.', DistributionComparison],
  'compare-field-and-bench-evidence': ['From incident light to reported power', 'Define the detector plane, capture light and dark current, and convert their difference using matched responsivity. The dashed box is the inferred optical power.', OpticalPath],
  'validate-and-report': ['Apply a stated upper-end rule', 'The dashed intervals represent three modelled results. The first interval ends below the selected limit, the second spans it, and the third lies above. The project uses the first pattern to report “below”.', DecisionIntervals],
};

export default function Illustration({ lesson }) {
  const figure = figures[lesson.id];
  if (!figure) return null;
  const [title, caption, Drawing] = figure;
  return <StaticFigure title={title} caption={caption} viewBox="0 0 560 194"><Drawing /></StaticFigure>;
}
