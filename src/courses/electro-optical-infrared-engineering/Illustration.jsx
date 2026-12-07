import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

const accent = 'var(--chart-primary, var(--accent))';
const secondary = 'var(--chart-secondary, var(--green))';

const flows = {
  'seeing-and-measuring-light': {
    title: 'Light to picture',
    caption: 'The instrument selects and collects light, records electrical readings as numbers and gives those numbers a visible appearance.',
    labels: ['Scene', 'Filter and lens', 'Detector', 'Display'],
    notes: ['Reflects or emits light', 'Selects and directs light', 'Produces a reading', 'Shows the picture'],
  },
  'light-and-bands': {
    title: 'Scene to image',
    caption: 'A passive camera selects a band, forms an image, converts optical input into numbers and maps those numbers to a display.',
    labels: ['Scene light', 'Filter and lens', 'Detector', 'Calibrated image'],
    notes: ['Reflection or emission', 'Passband and image', 'Sampled readings', 'Units and colour'],
  },
  'focal-plane-arrays': {
    title: 'Photon-array readout',
    caption: 'One pixel converts part of the incident photon stream to charge, integrates it over time and digitises the resulting voltage.',
    labels: ['Incident photons', 'Pixel detector', 'Readout', 'Digital number'],
    notes: ['Band and irradiance', 'Collected charge', 'Voltage after gain', 'Quantised sample'],
  },
  'calibrated-imagery': {
    title: 'From raw frame to evidence',
    caption: 'Retain calibrated values and associated masks before applying display settings. Document each transformation so the image can be regenerated.',
    labels: ['Raw frame', 'Pixel correction', 'Radiance and mask', 'Display mapping'],
    notes: ['Counts and settings', 'Reference gain and offset', 'Quantitative record', 'Palette and scale'],
  },
};

function Flow({ title, caption, labels, notes }) {
  return <StaticFigure title={title} caption={caption} viewBox="0 0 360 203">
    {labels.map((label, index) => {
      const y = 13 + index * 47;
      const stroke = index < 2 ? accent : secondary;
      return <g key={label}>
        <rect x="13" y={y} width="154" height="36" rx="5" fill="var(--surface)" stroke={stroke} />
        <text x="90" y={y + 23} fill="var(--text)" textAnchor="middle" fontSize="14">{label}</text>
        <text x="181" y={y + 23} fill="var(--muted)" fontSize="13">{notes[index]}</text>
        {index < labels.length - 1 && <path d={'M90 ' + (y + 37) + 'v8m-3-3 3 3 3-3'} fill="none" stroke={stroke} strokeWidth="1.5" />}
      </g>;
    })}
  </StaticFigure>;
}

function ReceivingCone() {
  return <StaticFigure title="Radiance enters through a cone"
    caption="Radiance describes each direction through the cone. Integrating across the cone, with the projected receiving area for each direction, gives irradiance at the surface."
    viewBox="0 0 360 178">
    <path d="M32 34 247 94 32 151Z" fill={accent} opacity=".15" />
    <path d="M32 34 247 94 32 151" fill="none" stroke={accent} strokeWidth="2" />
    <path d="M118 92 247 94m-8-4 8 4-8 4" fill="none" stroke={accent} strokeWidth="2" />
    <ellipse cx="32" cy="92.5" rx="12" ry="58.5" fill="none" stroke={accent} strokeWidth="2" />
    <line x1="276" x2="218" y1="31" y2="157" stroke={secondary} strokeWidth="5" />
    <line x1="247" x2="165" y1="94" y2="57" stroke="var(--muted)" strokeDasharray="4 3" />
    <path d="M206 75 A45 45 0 0 0 202 93" fill="none" stroke="var(--muted)" />
    <text x="50" y="29" fill="var(--text)" fontSize="14">Cone solid angle</text>
    <text x="67" y="117" fill="var(--text)" fontSize="14">Radiance</text>
    <text x="187" y="73" fill="var(--text)" fontSize="14">θ</text>
    <text x="273" y="105" fill="var(--text)" fontSize="14">Receiving</text>
    <text x="273" y="123" fill="var(--text)" fontSize="14">surface</text>
  </StaticFigure>;
}

function FocusedPoints() {
  return <StaticFigure title="A lens forms an image from scene points"
    caption="Two bundles of rays from different scene points meet at separate image points. The dashed line marks the image plane."
    viewBox="0 0 360 180">
    <path d="M179 27q-39 60 0 120 39-60 0-120Z" fill={accent} fillOpacity=".15" stroke={accent} strokeWidth="2" />
    <path d="M290 36v113" stroke="var(--muted)" strokeWidth="2" strokeDasharray="4 4" />
    <path d="M54 55l125-12 111 79M54 55l125 62 111 5" fill="none" stroke={accent} strokeWidth="2" />
    <path d="M54 106l125 17 111-63M54 106l125-50 111 4" fill="none" stroke={secondary} strokeWidth="2" strokeDasharray="5 3" />
    <g fill={accent}><circle cx="54" cy="55" r="4" /><circle cx="290" cy="122" r="4" /></g>
    <g fill={secondary}><circle cx="54" cy="106" r="4" /><circle cx="290" cy="60" r="4" /></g>
    <g fill="var(--text)" textAnchor="middle" fontSize="14">
      <text x="54" y="169">Scene points</text><text x="179" y="169">Lens</text><text x="290" y="169">Image plane</text>
    </g>
  </StaticFigure>;
}

export default function Illustration({ lesson }) {
  if (lesson.id === 'radiometric-quantities') return <ReceivingCone />;
  if (lesson.id === 'what-a-lens-does') return <FocusedPoints />;
  const lessonId = lesson.id === 'from-light-to-pixel-readings' ? 'focal-plane-arrays' : lesson.id;
  const flow = flows[lessonId];
  return flow ? <Flow {...flow} /> : null;
}
