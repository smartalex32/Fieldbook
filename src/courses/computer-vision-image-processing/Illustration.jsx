import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

function Label({ x, y, children }) {
  return <text x={x} y={y} textAnchor="middle" fill="var(--text)" fontSize="16" fontWeight="550">{children}</text>;
}

const primary = 'var(--accent)';
const secondary = 'var(--green)';
const faint = 'var(--line-strong)';
const line = { fill: 'none', strokeWidth: 2.5, strokeLinecap: 'round', strokeLinejoin: 'round' };

function Formation() {
  return <>
    <path d="M25 121Q48 70 73 121Z" fill="none" stroke={primary} strokeWidth="3" />
    <ellipse cx="175" cy="101" rx="13" ry="42" fill="none" stroke={secondary} strokeWidth="3" />
    <path d="M254 64V138M266 64V138M254 64H266M254 82H266M254 100H266M254 118H266M254 138H266"
      {...line} stroke={secondary} />
    <path d="M46 93L175 75L254 117M46 93L175 126L254 117M279 103H327L318 95M327 103L318 111"
      {...line} stroke={primary} />
    <rect x="339" y="73" width="91" height="56" rx="5" fill="none" stroke={faint} strokeWidth="2" />
    <Label x={48} y={157}>Scene</Label>
    <Label x={175} y={157}>Lens</Label>
    <Label x={260} y={157}>Sensor</Label>
    <Label x={385} y={98}>Read and</Label>
    <Label x={385} y={118}>quantise</Label>
  </>;
}

function Sampling() {
  const xs = [35, 95, 155, 215, 275, 335, 395];
  const curve = Array.from({ length: 181 }, (_, i) => {
    const x = 35 + 2 * i;
    return [x, 77 - 28 * Math.cos(2 * Math.PI * i / 60)].join(',');
  }).join(' ');
  return <>
    <path d="M30 104H415" {...line} stroke={faint} />
    <polyline points={curve} {...line} stroke={primary} />
    {xs.map((x, i) => <g key={x}>
      <line x1={x} x2={x} y1="104" y2={i % 2 ? 105 : 49} stroke={secondary} strokeDasharray="4 3" />
      <circle cx={x} cy={i % 2 ? 105 : 49} r="5" fill={secondary} />
    </g>)}
    <path d="M95 120V129H155V120" {...line} stroke={secondary} />
    <Label x={125} y={150}>Pitch p</Label>
    <Label x={325} y={150}>Sensor position →</Label>
  </>;
}

function Frequency() {
  return <>
    <rect x="49" y="38" width="133" height="103" rx="4" fill="none" stroke={faint} strokeWidth="2" />
    {[63, 91, 119, 147, 175].map(x =>
      <line key={x} x1={x} x2={x} y1="44" y2="135" stroke={primary} strokeWidth="9" />)}
    <path d="M235 88H269L260 80M269 88L260 96" {...line} stroke={secondary} />
    <path d="M310 89H423M367 36V141" {...line} stroke={faint} />
    <path d="M367 40L362 47M367 40L372 47M419 89L412 84M419 89L412 94" {...line} stroke={faint} />
    <circle cx="336" cy="89" r="6" fill={primary} />
    <circle cx="398" cy="89" r="6" fill={primary} />
    <Label x={115} y={167}>Vertical stripes</Label>
    <Label x={310} y={43}>Vertical f</Label>
    <Label x={363} y={167}>Horizontal f</Label>
  </>;
}

function Projection() {
  return <>
    <path d="M64 106H416M64 106V45" {...line} stroke={faint} strokeDasharray="5 4" />
    <path d="M322 42L64 106M166 54V146" {...line} stroke={primary} />
    <circle cx="64" cy="106" r="5" fill={secondary} />
    <circle cx="166" cy="81" r="5" fill={secondary} />
    <circle cx="322" cy="42" r="6" fill={primary} />
    <Label x={84} y={151}>Camera centre</Label>
    <Label x={200} y={70}>Pixel</Label>
    <Label x={321} y={29}>Scene point</Label>
    <Label x={342} y={129}>Depth Z →</Label>
  </>;
}

function Epipolar() {
  return <>
    <path d="M117 141L216 44L333 141Z" {...line} stroke={primary} />
    <path d="M111 143H335" {...line} stroke={secondary} strokeDasharray="5 4" />
    <path d="M163 99H292" {...line} stroke={secondary} />
    <circle cx="163" cy="99" r="5" fill={secondary} />
    <circle cx="282" cy="99" r="5" fill={secondary} />
    <circle cx="216" cy="44" r="6" fill={primary} />
    <Label x={75} y={163}>Left camera</Label>
    <Label x={374} y={163}>Right camera</Label>
    <Label x={216} y={28}>Scene point</Label>
    <Label x={229} y={88}>Same row</Label>
    <Label x={213} y={158}>Baseline</Label>
  </>;
}

function Segmentation() {
  return <>
    <rect x="33" y="41" width="166" height="99" rx="6" fill="none" stroke={faint} strokeWidth="2" />
    <rect x="251" y="41" width="166" height="99" rx="6" fill="none" stroke={faint} strokeWidth="2" />
    <path d="M57 105V64H107V78H174V116H107V105Z" fill={primary} opacity="0.9" />
    <path d="M275 105V64H325V105Z" fill={primary} opacity="0.9" />
    <path d="M325 78H392V116H325Z" fill={secondary} opacity="0.9" />
    <path d="M325 78V105" stroke="var(--plot)" strokeWidth="2" strokeDasharray="4 3" />
    <Label x={116} y={163}>One semantic class</Label>
    <Label x={334} y={163}>Two object identities</Label>
  </>;
}

const figures = {
  'digital-image-formation': ['From scene to digital samples', 'The lens directs light to the sensor. Each photosite is read and rounded to a code before the image is stored.', Formation],
  'sampling-and-quantization': ['Sampling an intensity profile', 'The dots show sample locations. Pixel pitch p is the distance between neighbouring samples. This critical case shows two samples per cycle. At that rate the observed contrast depends on phase.', Sampling],
  'spatial-frequency': ['Vertical stripes vary horizontally', 'A sinusoidal stripe pattern yields a positive and a negative horizontal frequency. The vertical frequency is zero.', Frequency],
  'camera-projection': ['Projection by similar triangles', 'In this side view, a ray meets the virtual image plane before the scene point. Its pixel offset decreases as depth grows at fixed lateral offset.', Projection],
  'epipolar-stereo': ['The common row after rectification', 'Two camera centres and a scene point define the plane. Rectification aligns the corresponding image rows, and the column difference is disparity.', Epipolar],
  'learned-segmentation': ['Class labels and instance identities', 'Touching pieces can merge into a single semantic region. Instance masks assign a separate identity to each piece.', Segmentation],
};

export default function Illustration({ lesson }) {
  const figure = figures[lesson.id];
  if (!figure) return null;
  const [title, caption, Drawing] = figure;
  return <StaticFigure title={title} caption={caption} viewBox="0 0 450 180"><Drawing /></StaticFigure>;
}
