import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

const ink = 'var(--text)';
const quiet = 'var(--muted)';
const blue = 'var(--chart-blue)';
const amber = 'var(--chart-warning)';
const teal = 'var(--chart-secondary)';

function TimeAlignment() {
  return <StaticFigure title="A reading between two reference times"
    caption="At 12:07 a backward match looks seven minutes earlier and fails a five-minute tolerance. A retrospective nearest match uses the later reference, three minutes away.">
    <g fontFamily="var(--mono)" fontSize="17" textAnchor="middle">
      <line x1="56" x2="505" y1="95" y2="95" stroke={quiet} strokeWidth="2" />
      <rect x="155" y="78" width="350" height="34" fill={blue} opacity="0.14" />
      <circle cx="85" cy="95" r="7" fill={quiet} />
      <path d="M330 82l13 13-13 13-13-13Z" fill={blue} />
      <circle cx="435" cy="95" r="7" fill={amber} />
      <text x="85" y="70" fill={ink}>Reference</text>
      <text x="330" y="70" fill={ink}>Reading</text>
      <text x="435" y="70" fill={ink}>Reference</text>
      <text x="85" y="136" fill={ink}>12:00</text>
      <text x="330" y="136" fill={ink}>12:07</text>
      <text x="435" y="136" fill={ink}>12:10</text>
      <text x="330" y="168" fill={quiet}>Shading shows the ±5 minute window</text>
    </g>
  </StaticFigure>;
}

function TimeFrequency() {
  return <StaticFigure title="Windows spanning a change in frequency"
    caption="The signal switches from 3 Hz to 7 Hz at 1.1 s. The one-second windows centred at 1.0 and 1.5 s both span the switch. The cells indicate where energy may appear. Their brightness is illustrative."
    viewBox="0 0 560 230">
    <g fontFamily="var(--mono)" fontSize="16" textAnchor="middle" fill={ink}>
      <text x="80" y="62">7 Hz</text><text x="80" y="114">3 Hz</text>
      <path d="M112 32V138H494" fill="none" stroke={quiet} strokeWidth="2" />
      {Array.from({ length: 7 }, (_, index) => <g key={index}>
        <rect x={120 + 52 * index} y="35" width="47" height="36" fill={blue} opacity={index >= 2 ? 0.9 : 0.12} />
        <rect x={120 + 52 * index} y="87" width="47" height="36" fill={blue} opacity={index <= 3 ? 0.9 : 0.12} />
        <text x={143.5 + 52 * index} y="161">{index / 2}</text>
      </g>)}
      <rect x="222" y="30" width="102" height="100" stroke={amber} strokeWidth="2.5" fill="none" />
      <text x="300" y="193">Window centre (s)</text>
      <text x="302" y="215" fill={quiet}>Outlined windows span the switch</text>
    </g>
  </StaticFigure>;
}

function Fields() {
  return <StaticFigure title="Temperature contours over grid support, with wind arrows"
    caption="Each square represents a 100 m by 100 m cell. Temperature increases toward the north-east, so equal-temperature lines run north-west to south-east. The 23 °C contour stops at the missing cell and resumes where the field has support. Wind arrows use the same horizontal scale in both directions."
    viewBox="0 0 560 275">
    <g fontFamily="var(--mono)" fontSize="16" fill={ink}>
      <text x="44" y="31">North</text>
      <path d="M109 38V228H312" fill="none" stroke={quiet} strokeWidth="2" />
      {[0, 1, 2].flatMap(row => [0, 1, 2].map(col => <rect key={row + ':' + col}
        x={110 + col * 60} y={42 + row * 60} width="60" height="60"
        fill={row === 0 && col === 2 ? 'var(--plot)' : blue}
        fillOpacity={row === 0 && col === 2 ? 1 : 0.12 + (2 - row + col) * 0.12}
        stroke="var(--chart-axis)" strokeWidth="1" />))}
      <path d="M125 42L215 222M215 42L230 72M245 102L290 192" fill="none" stroke={ink} strokeWidth="2.5" />
      <path d="M130 189l21 -28m-10 1 10 -1 2 10M190 133l21 -28m-10 1 10 -1 2 10M250 190l21 -28m-10 1 10 -1 2 10"
        fill="none" stroke={teal} strokeWidth="3" />
      <text x="167" y="243">20 °C</text>
      <text x="299" y="195">23 °C</text>
      <text x="360" y="78">Missing cell</text>
      <text x="360" y="146">Wind direction</text>
      <text x="360" y="198">Equal-level lines</text>
      <text x="274" y="253">East</text>
    </g>
  </StaticFigure>;
}

function Projection() {
  return <StaticFigure title="Two records can merge when one dimension is omitted"
    caption="Records A and B have the same pair of horizontal position and temperature values. Their wind positions differ in the right panel. Points that appear identical in a projection can differ in an omitted variable."
    viewBox="0 0 560 235">
    <g fontFamily="var(--mono)" fontSize="17" textAnchor="middle" fill={ink}>
      <path d="M49 37V174H246M313 37V174H510" stroke={quiet} fill="none" strokeWidth="2" />
      <circle cx="147" cy="105" r="8" fill={blue} />
      <text x="147" y="87">A, B</text>
      <circle cx="372" cy="105" r="8" fill={blue} /><text x="372" y="87">A</text>
      <path d="M447 95l10 10-10 10-10-10Z" fill={amber} /><text x="447" y="87">B</text>
      <text x="148" y="205">Position (m)</text><text x="412" y="205">Wind (m/s)</text>
      <text transform="translate(25 105) rotate(-90)">Temp. (°C)</text>
      <text transform="translate(288 105) rotate(-90)">Temp. (°C)</text>
    </g>
  </StaticFigure>;
}

const figures = {
  'align-time-series': TimeAlignment,
  'time-frequency-views': TimeFrequency,
  'scalar-and-vector-fields': Fields,
  'high-dimensional-views': Projection,
};

export default function Illustration({ lesson }) {
  const Figure = figures[lesson.id];
  return Figure ? <Figure /> : null;
}
