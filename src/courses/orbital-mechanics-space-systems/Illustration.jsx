import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

const primary = 'var(--chart-primary, var(--accent))';
const secondary = 'var(--chart-secondary, var(--green))';
const muted = 'var(--muted)';
const text = 'var(--text)';

function Arrow({ from, to, stroke = primary }) {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
  return <g stroke={stroke} strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
    <line x1={x1} y1={y1} x2={x2} y2={y2} />
    <path d="M-9 -4 L0 0 L-9 4" transform={'translate(' + x2 + ' ' + y2 + ') rotate(' + angle + ')'} />
  </g>;
}

function Gravity() {
  return <StaticFigure title="Free fall in an inertial frame"
    caption="View along the fixed inertial +z axis towards Earth. The solid curved arrow shows Earth’s surface rotating inside the fixed x–y axes. Position is measured from the centre, velocity is tangent, and acceleration points inward. Vector lengths use separate scales.">
    <circle cx="230" cy="111" r="45" fill="var(--surface-muted)" stroke={secondary} strokeWidth="2" />
    <circle cx="230" cy="111" r="72" fill="none" stroke={muted} strokeDasharray="4 5" />
    <path d="M230 111H375M230 111V18" stroke={muted} strokeWidth="1" />
    <Arrow from={[230, 120]} to={[302, 120]} stroke={muted} />
    <Arrow from={[300, 111]} to={[257, 111]} stroke={secondary} />
    <path d="M205 100a28 28 0 0 1 52 0m0-8v8l-8-4" stroke={secondary} strokeWidth="2" fill="none"
      transform="translate(460 0) scale(-1 1)" />
    <Arrow from={[302, 111]} to={[302, 44]} />
    <circle cx="302" cy="111" r="5" fill={text} />
    <circle cx="230" cy="111" r="3" fill={secondary} />
    <g fill={text} fontSize="17">
      <text x="193" y="146">Earth</text>
      <text x="212" y="21">+y</text>
      <text x="380" y="116">+x</text>
      <text x="315" y="151">Inward acceleration</text>
      <text x="315" y="52">Velocity</text>
      <text x="319" y="117">Spacecraft</text>
      <text x="314" y="134">Position from centre</text>
    </g>
  </StaticFigure>;
}

function Anomalies() {
  return <StaticFigure title="True anomaly and eccentric anomaly"
    caption="The spacecraft and the auxiliary point share an x coordinate. True anomaly is measured from the focus and eccentric anomaly from the centre of the auxiliary circle."
    viewBox="0 0 560 250">
    <circle cx="202" cy="126" r="106" fill="none" stroke={muted} strokeWidth="2" strokeDasharray="5 4" />
    <ellipse cx="202" cy="126" rx="106" ry="69" fill="none" stroke={primary} strokeWidth="2.5" />
    <path d="M96 126H308 M231 24V84" stroke={muted} strokeDasharray="4 4" fill="none" />
    <line x1="202" y1="126" x2="231" y2="24" stroke={secondary} strokeWidth="2" />
    <line x1="282.5" y1="126" x2="231" y2="60" stroke={primary} strokeWidth="2" />
    <path d="M224 126 A22 22 0 0 0 208 105" fill="none" stroke={secondary} strokeWidth="2" />
    <path d="M299 126 A16.5 16.5 0 0 0 272.4 113" fill="none" stroke={primary} strokeWidth="2" />
    <circle cx="231" cy="24" r="4" fill={secondary} />
    <circle cx="231" cy="60" r="4" fill={primary} />
    <circle cx="282.5" cy="126" r="4" fill={primary} />
    <g fill={text} fontSize="16">
      <text x="251" y="28">Auxiliary point</text>
      <text x="252" y="58">Spacecraft</text>
      <text x="215" y="100">E</text>
      <text x="288" y="108">ν</text>
      <text x="276" y="151">Focus</text>
      <text x="181" y="151">Centre</text>
    </g>
  </StaticFigure>;
}

function Frames() {
  return <StaticFigure title="Inertial and Earth-fixed coordinates"
    caption="Viewed along the north pole, fixed axes rotate east relative to inertial axes. Components of the same vector are obtained with the opposite signed rotation."
    viewBox="0 0 560 230">
    <circle cx="190" cy="128" r="64" fill="var(--surface-muted)" stroke={muted} strokeWidth="1.5" />
    <Arrow from={[190, 128]} to={[315, 128]} />
    <Arrow from={[190, 128]} to={[190, 22]} />
    <Arrow from={[190, 128]} to={[295, 66]} stroke={secondary} />
    <Arrow from={[190, 128]} to={[130, 26]} stroke={secondary} />
    <path d="M250 128 A60 60 0 0 0 242 98" fill="none" stroke={muted} strokeWidth="2" />
    <g fill={text} fontSize="17">
      <text x="328" y="133">Inertial x</text>
      <text x="202" y="32">Inertial y</text>
      <text x="309" y="69">Fixed x</text>
      <text x="66" y="28">Fixed y</text>
      <text x="255" y="116">θ</text>
      <text x="181" y="155">Earth</text>
    </g>
  </StaticFigure>;
}

function Transfer() {
  return <StaticFigure title="Two tangential burns on a Hohmann transfer"
    caption="The outward transfer begins at the near apsis and ends at the far apsis. Both burns add velocity in the direction of motion. Geometry is exaggerated."
    viewBox="0 0 560 245">
    <circle cx="275" cy="123" r="104" fill="none" stroke={secondary} strokeWidth="2" />
    <circle cx="275" cy="123" r="57" fill="none" stroke={muted} strokeWidth="2" strokeDasharray="5 4" />
    <path d="M218 123A80.5 77 0 0 1 379 123" fill="none" stroke={primary} strokeWidth="3" />
    <circle cx="275" cy="123" r="7" fill={secondary} />
    <circle cx="218" cy="123" r="5" fill={primary} />
    <circle cx="379" cy="123" r="5" fill={primary} />
    <Arrow from={[218, 123]} to={[218, 82]} />
    <Arrow from={[379, 123]} to={[379, 164]} />
    <g fill={text} fontSize="17">
      <text x="116" y="112">Departure</text>
      <text x="389" y="130">Arrival</text>
      <text x="249" y="145">Earth</text>
      <text x="245" y="34">Transfer coast</text>
    </g>
  </StaticFigure>;
}

function Spacecraft() {
  return <StaticFigure title="Observation, storage and delivery"
    caption="The payload generates data. Onboard avionics buffer it until the link can carry it to a ground station. Shared bus services keep each step within limits.">
    <g stroke={muted} fill="var(--surface-muted)" strokeWidth="1.5">
      <rect x="22" y="32" width="105" height="45" rx="5" />
      <rect x="160" y="32" width="110" height="45" rx="5" />
      <rect x="303" y="32" width="103" height="45" rx="5" />
      <rect x="438" y="32" width="103" height="45" rx="5" />
      <rect x="22" y="112" width="384" height="44" rx="5" />
    </g>
    <Arrow from={[128, 55]} to={[158, 55]} />
    <Arrow from={[271, 55]} to={[301, 55]} />
    <Arrow from={[407, 55]} to={[436, 55]} />
    <Arrow from={[73, 112]} to={[73, 79]} stroke={secondary} />
    <Arrow from={[213, 112]} to={[213, 79]} stroke={secondary} />
    <Arrow from={[354, 112]} to={[354, 79]} stroke={secondary} />
    <g fill={text} fontSize="17" textAnchor="middle">
      <text x="74" y="61">Payload</text>
      <text x="215" y="61">Avionics</text>
      <text x="354" y="61">Radio</text>
      <text x="489" y="61">Ground</text>
      <text x="214" y="139">Power, pointing and thermal services</text>
    </g>
  </StaticFigure>;
}

function Determination() {
  return <StaticFigure title="Observed range and predicted range"
    caption="An observed range constrains the spacecraft to a sphere around the station. The arc is one cross-section of that sphere. A propagated trial orbit gives one trial position and range. The residual is observed minus predicted.">
    <path d="M250 24A180 180 0 0 1 286 132" fill="none" stroke={secondary} strokeWidth="3" strokeDasharray="6 4" />
    <Arrow from={[106, 132]} to={[319, 77]} />
    <circle cx="319" cy="77" r="4" fill={primary} />
    <rect x="100" y="127" width="12" height="10" fill={text} />
    <g fill={text} fontSize="17">
      <text x="76" y="158">Station</text>
      <text x="264" y="31">Equal-range locus</text>
      <text x="333" y="82">Trial position</text>
      <text x="140" y="144">Predicted range</text>
    </g>
  </StaticFigure>;
}

function FallingAroundEarth() {
  return <StaticFigure title="Sideways motion in free fall"
    caption="The two paths start at the same point with the same velocity. In the absence of gravity the object would coast straight ahead. With gravity its direction bends continuously towards Earth. The sketch shows part of a circular orbit."
    viewBox="0 0 380 197">
    <circle cx="90" cy="135" r="43" fill="var(--surface-muted)" stroke={secondary} strokeWidth="2" />
    <path d="M90 52H278" stroke={muted} strokeWidth="2" strokeDasharray="6 5" />
    <path d="M90 52A83 83 0 0 1 169 160" fill="none" stroke={primary} strokeWidth="3" />
    <circle cx="90" cy="52" r="5" fill={text} />
    <Arrow from={[90, 63]} to={[90, 88]} stroke={secondary} />
    <g fill={text} fontSize="15">
      <text x="32" y="41">Satellite</text><text x="146" y="43">Without gravity</text>
      <text x="110" y="94">Gravity</text><text x="72" y="140">Earth</text>
      <text x="185" y="155">With gravity</text>
    </g>
  </StaticFigure>;
}

const figures = {
  'why-a-satellite-stays-up': FallingAroundEarth,
  'gravity-and-state': Gravity,
  'orbital-time-of-flight': Anomalies,
  'reference-frames': Frames,
  'impulsive-manoeuvres': Transfer,
  'spacecraft-subsystems': Spacecraft,
  'orbit-determination': Determination,
};

export default function Illustration({ lesson }) {
  const Figure = figures[lesson.id];
  return Figure ? <Figure /> : null;
}
