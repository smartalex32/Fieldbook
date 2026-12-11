import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

const reference = 'var(--chart-blue)';
const model = 'var(--chart-primary)';
const boundary = 'var(--chart-warning)';
const frame = 'var(--chart-axis)';

function Label({ x, y, children }) {
  return <text x={x} y={y} textAnchor="middle" fill="var(--text)" stroke="var(--chart-halo)"
    paintOrder="stroke" strokeWidth="3" strokeLinejoin="round" fontSize="18">{children}</text>;
}

function Box({ x, y, width = 92, children }) {
  return <>
    <rect x={x} y={y} width={width} height="38" rx="6" fill="var(--plot)" stroke={frame} strokeWidth="2" />
    <Label x={x + width / 2} y={y + 25}>{children}</Label>
  </>;
}

const figures = {
  'wave-phase-bridge': {
    title: 'Two field contributions',
    caption: 'Each arrow has the same length. In step, the second starts at the first tip and continues in the same direction. With opposite phases, the dashed return arrow starts at the first tip and ends at the original starting point.',
    draw: () => <>
      <path d="M28 78H252M302 78H532" stroke={frame} strokeDasharray="4 5" />
      <path d="M54 67H135l-10-6m10 6-10 6M135 67H216l-10-6m10 6-10 6M340 67H421l-10-6m10 6-10 6"
        fill="none" stroke={reference} strokeWidth="3" />
      <path d="M421 67H340l10-6m-10 6 10 6" fill="none" stroke={model} strokeWidth="3" strokeDasharray="6 4" />
      <Label x={140} y={35}>In step</Label>
      <Label x={415} y={35}>Half cycle apart</Label>
      <circle cx="216" cy="78" r="4" fill={model} />
      <circle cx="340" cy="78" r="4" fill={model} />
      <Label x={140} y={133}>Sum doubles</Label>
      <Label x={415} y={133}>Sum is zero</Label>
    </>,
  },
  'polarization-of-light': {
    title: 'A filter selects one field direction',
    caption: 'The blue field arrow is projected onto the horizontal analyser axis. The dashed vertical line connects its tip to the transmitted component. The power fraction is the square of the projected field fraction.',
    draw: () => <>
      <path d="M90 120H485" stroke={frame} strokeWidth="2" />
      <path d="M120 120L292 39l-13 1m13-1-8 12" fill="none" stroke={reference} strokeWidth="3" />
      <path d="M292 39V120" stroke={frame} strokeWidth="2" strokeDasharray="5 5" />
      <path d="M120 120H292l-12-6m12 6-12 6" stroke={model} strokeWidth="3" fill="none" />
      <Label x={147} y={47}>Input field</Label>
      <Label x={411} y={106}>Analyser axis</Label>
      <Label x={204} y={151}>Projection</Label>
    </>,
  },
  'bench-overview': {
    title: 'A passive bench shapes an incoming beam',
    caption: 'The stop sets the admitted aperture, the lens bends the ray bundle and the detector samples the focused spot. The dashed ray paths are a geometry model. The spot’s finite width requires a wave model.',
    draw: () => <>
      <path d="M44 78H514" stroke={frame} strokeDasharray="3 5" />
      <path d="M40 52H283L479 78M40 104H283L479 78" stroke={model} fill="none" strokeWidth="3" strokeDasharray="7 4" />
      <path d="M142 24V42m0 72v18m337-97v88" stroke={frame} strokeWidth="5" />
      <path d="M283 25Q255 78 283 131Q311 78 283 25Z" fill="var(--plot)" fillOpacity=".75" stroke={reference} strokeWidth="2" />
      <Label x={142} y={156}>Stop</Label>
      <Label x={283} y={156}>Lens</Label>
      <Label x={479} y={156}>Detector</Label>
    </>,
  },
  'source-overview': {
    title: 'Optical gain, feedback and output',
    caption: 'The two bars represent mirrors. The dashed path shows repeated trips through the gain region. A fraction leaves at each trip. A resonant mode builds only when round-trip gain exceeds the loss for a small field.',
    draw: () => <>
      <path d="M89 56v68m320-68v68" stroke={frame} strokeWidth="7" />
      <path d="M100 78H393l-11-5m11 5-11 5M396 104H106l11-5m-11 5 11 5" fill="none" stroke={model} strokeWidth="3" strokeDasharray="7 4" />
      <rect x="192" y="66" width="118" height="50" rx="6" fill={reference} fillOpacity=".16" stroke={reference} strokeWidth="2" />
      <path d="M413 90H520l-12-5m12 5-12 5" stroke={reference} strokeWidth="3" fill="none" />
      <Label x={252} y={47}>Gain region</Label>
      <Label x={476} y={74}>Output</Label>
      <Label x={248} y={151}>Round trip</Label>
    </>,
  },
  'transport-overview': {
    title: 'A signal along a fibre link',
    caption: 'The solid guide connects a transmitter to a receiver. Compare the sharp launch pulse at the left with the wider, lower dashed pulse at the right. The traces show model shapes rather than recorded measurements.',
    draw: () => <>
      <path d="M36 69h32v-36h25v36h35" fill="none" stroke={model} strokeWidth="3" />
      <path d="M374 69c24 0 40-20 62-20s41 20 88 20" fill="none" stroke={model} strokeWidth="3" strokeDasharray="7 4" />
      <path d="M114 112H447m-15-6 15 6-15 6" fill="none" stroke={reference} strokeWidth="3" />
      <Box x={21} y={93}>Transmit</Box>
      <Box x={447} y={93}>Receive</Box>
      <Label x={280} y={151}>Fibre path</Label>
    </>,
  },
  'metrology-overview': {
    title: 'A Michelson compares two return paths',
    caption: 'Light from the source splits towards the fixed mirror and the moving mirror. Both beams return to the splitter and reach the detector. The dashed arm gains twice the mirror displacement in physical path.',
    draw: () => <>
      <path d="M115 92H275V30" stroke={reference} strokeWidth="3" fill="none" />
      <path d="M275 92H457" stroke={model} strokeWidth="3" strokeDasharray="7 4" />
      <path d="M275 92V131" stroke={reference} strokeWidth="3" />
      <path d="M250 30H300m157 43v38" stroke={frame} strokeWidth="5" />
      <path d="M261 106l28-28" stroke={reference} strokeWidth="5" />
      <Box x={23} y={73}>Source</Box>
      <Box x={221} y={131} width={108}>Detector</Box>
      <Label x={370} y={37}>Fixed mirror</Label>
      <Label x={454} y={137}>Moving mirror</Label>
      <Label x={198} y={121}>Splitter</Label>
    </>,
  },
  'photonic-integrated-circuits': {
    title: 'The guided path and its ring filter',
    caption: 'The solid bus guide carries light past the ring. The ring is a closed return path. The dashed marker at the gap indicates optical coupling between the two guides. Temperature and packaging can shift the filter response.',
    draw: () => <>
      <rect x="25" y="19" width="510" height="148" rx="8" fill="none" stroke={frame} strokeWidth="2" />
      <circle cx="280" cy="72" r="29" fill="none" stroke={reference} strokeWidth="4" />
      <path d="M54 120H502" stroke={reference} strokeWidth="5" />
      <path d="M254 109H306" stroke={boundary} strokeWidth="3" strokeDasharray="8 3 2 3" />
      <Label x={280} y={79}>Ring</Label>
      <Label x={402} y={103}>Bus guide</Label>
      <Label x={280} y={150}>Coupling region</Label>
      <Label x={88} y={100}>Fibre in</Label>
      <Label x={474} y={148}>Fibre out</Label>
    </>,
  },
};

export default function Illustration({ lesson }) {
  const figure = figures[lesson.id];
  if (!figure) return null;
  return <StaticFigure title={figure.title} caption={figure.caption}>{figure.draw()}</StaticFigure>;
}
