import React, { useId } from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { color } from '../../components/lab/PlotKit.jsx';

const primary = color.lime;
const secondary = color.teal;
const muted = 'var(--muted)';

function Arrow({ x1, x2, y1, y2, tone = primary }) {
  const id = useId();
  return <g stroke={tone} strokeWidth="2.5">
    <defs><marker id={id} markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto">
      <path d="M0 0L5 2.5L0 5Z" stroke="none" fill={tone} />
    </marker></defs>
    <line x1={x1} x2={x2} y1={y1} y2={y2} markerEnd={'url(#' + id + ')'} />
  </g>;
}

function WaveViews() {
  return <StaticFigure title="A period in time and a wavelength in space"
    viewBox="0 0 420 255" caption="The top trace records the electric field at one place over time. The bottom trace records the same field component at one instant across distance. The gap between matching peaks has different units on the two axes.">
    {[{ top: 45, label: 'Period', axis: 'Time' }, { top: 163, label: 'Wavelength', axis: 'Distance' }].map(({ top, label, axis }) => <g key={axis} transform={`translate(0 ${top})`}>
      <path d="M28 30H372" stroke={muted} fill="none" />
      <path d="M30 30Q50 2 70 2T110 30T150 58T190 30T230 2T270 30T310 58T350 30" fill="none" stroke={primary} strokeWidth="3" />
      <path d="M70 -4V-15H230V-4" fill="none" stroke={secondary} strokeWidth="2" />
      <g fill="var(--text)" fontSize="16" textAnchor="middle">
        <text x="150" y="-21">{label}</text><text x="364" y="59">{axis}</text>
      </g>
    </g>)}
  </StaticFigure>;
}

function Fields() {
  return <StaticFigure title="Electric field around charge and magnetic field around current"
    viewBox="0 0 460 205" caption="In this cross-section the positive charge’s electric field points outwards. Current out of the page produces an anticlockwise magnetic field around the wire.">
    <g fontSize="16" textAnchor="middle" fill="var(--text)">
      <text x="118" y="28">Positive charge</text><text x="343" y="28">Current out of page</text>
      <text x="118" y="185" fill={primary}>Electric field E</text><text x="343" y="185" fill={secondary}>Magnetic flux density B</text>
      <text x="118" y="106" fontSize="25">+</text>
    </g>
    <circle cx="343" cy="99" r="9" fill="none" stroke={muted} strokeWidth="2" />
    <circle cx="343" cy="99" r="3" fill={muted} />
    {[0, 60, 120, 180, 240, 300].map(angle => <g key={angle} transform={'rotate(' + angle + ' 118 99)'}>
      <Arrow x1={138} x2={175} y1={99} y2={99} />
    </g>)}
    <g fill="none" stroke={secondary} strokeWidth="2.5">
      <circle cx="343" cy="99" r="47" />
      <path d="M348 47L340 52L348 57 M338 141L346 146L338 151 M385 104L390 96L395 104 M291 94L296 102L301 94" />
    </g>
  </StaticFigure>;
}

function OrientedLoop() {
  return <StaticFigure title="An oriented loop with crossing and tangential magnetic fields"
    viewBox="0 0 460 174" caption="Look from the positive-normal side. Curl your right hand anticlockwise along the loop and your thumb points toward you. In the left panel B points toward you and crosses the loop. In the right panel B lies in the plane and contributes zero flux.">
    {[112, 348].map(x => <g key={x} transform={'translate(' + x + ' 84)'}>
      <circle r="47" fill="none" stroke={muted} strokeWidth="2" />
      <path d="M 10 -54 L -1 -47 L 10 -40" fill="none" stroke={muted} strokeWidth="2.5" />
    </g>)}
    <circle cx="112" cy="84" r="11" fill="none" stroke={primary} strokeWidth="2" />
    <circle cx="112" cy="84" r="3.5" fill={primary} />
    <Arrow x1={352} x2={382} y1={84} y2={84} />
    <g fill="var(--text)" fontSize="17" textAnchor="middle">
      <text x="112" y="22">Crossing field B</text>
      <text x="348" y="22">Tangential field B</text>
      <text x="112" y="155">Positive flux</text>
      <text x="348" y="155">Zero flux</text>
    </g>
  </StaticFigure>;
}

function Wave() {
  return <StaticFigure title="Fields and propagation form a right-handed triad"
    viewBox="0 0 450 215" caption="At the illustrated point the electric field is along +x and the magnetic field along +y. Their cross product points toward +z, along the energy flow. The axes are drawn in perspective.">
    <Arrow x1={138} x2={138} y1={139} y2={45} />
    <Arrow x1={138} x2={77} y1={139} y2={181} tone={secondary} />
    <Arrow x1={138} x2={362} y1={139} y2={139} tone={muted} />
    <g fill="var(--text)" fontSize="17">
      <text x="147" y="53">E (+x)</text><text x="27" y="178">H (+y)</text>
      <text x="237" y="124">Travel (+z)</text>
    </g>
  </StaticFigure>;
}

function Polarisation() {
  return <StaticFigure title="Linear and circular polarisation"
    viewBox="0 0 460 175" caption="The traces show the electric-field tip at one fixed position. The straight trace has equal in-phase components. The circle has equal components a quarter-cycle apart.">
    <g stroke={muted} fill="none"><path d="M35 85H201 M118 20V148 M260 85H426 M343 20V148" /></g>
    <path d="M79 124L157 46" stroke={primary} strokeWidth="3" />
    <circle cx="343" cy="85" r="42" fill="none" stroke={secondary} strokeWidth="3" />
    <g fill="var(--text)" fontSize="16" textAnchor="middle">
      <text x="118" y="165">Linear</text><text x="343" y="165">Circular</text>
      <text x="132" y="34">Eᵧ</text><text x="192" y="77">Eₓ</text>
      <text x="357" y="34">Eᵧ</text><text x="418" y="77">Eₓ</text>
    </g>
  </StaticFigure>;
}

function Boundary() {
  return <StaticFigure title="Ray geometry at a stationary boundary"
    viewBox="0 0 460 213" caption="Rays show direction rather than strength. The reflection stays in medium 1. The transmitted ray bends toward the normal as phase speed decreases.">
    <path d="M230 22V191" stroke={muted} strokeWidth="2" />
    <path d="M50 105H422" stroke={muted} strokeDasharray="6 4" />
    <Arrow x1={116} y1={30} x2={230} y2={105} />
    <Arrow x1={230} y1={105} x2={116} y2={180} tone={secondary} />
    <Arrow x1={230} y1={105} x2={375} y2={150} />
    <g fill="var(--text)" fontSize="16">
      <text x="30" y="29">Incident</text><text x="25" y="192">Reflected</text><text x="340" y="175">Transmitted</text>
      <text x="128" y="206">Medium 1</text><text x="265" y="206">Medium 2</text><text x="372" y="96">Normal</text>
    </g>
  </StaticFigure>;
}

function Fresnel() {
  return <StaticFigure title="An obstacle can enter the first Fresnel zone"
    viewBox="0 0 460 190" caption="The roof remains below the dashed centre ray but enters the zone. The roof is centred on the marked cross-section. Compare the ray-to-roof clearance with the exaggerated zone radius at that section.">
    <ellipse cx="230" cy="84" rx="180" ry="41" fill="none" stroke={primary} strokeWidth="2.5" />
    <path d="M50 84H410" stroke={muted} strokeDasharray="5 4" />
    <rect x="198" y="105" width="64" height="52" fill="var(--plot)" stroke={secondary} strokeWidth="2.5" />
    <path d="M230 84V125 M225 84H235 M225 125H235" stroke={primary} strokeWidth="2.5" />
    <path d="M225 105H235" stroke={secondary} strokeWidth="2.5" />
    <g fill="var(--text)" fontSize="16" textAnchor="middle">
      <text x="230" y="28">First Fresnel zone</text><text x="212" y="124">r₁</text><text x="275" y="102">Clearance</text>
      <text x="50" y="110">Transmit</text><text x="410" y="110">Receive</text><text x="230" y="177">Roof</text>
    </g>
  </StaticFigure>;
}

function Coax() {
  return <StaticFigure title="Transverse fields in a coaxial cable"
    viewBox="0 0 460 220" caption="Viewed end-on, a forward wave has radial electric field and circulating magnetic field. Their cross product points out of the page for the illustrated directions.">
    <circle cx="140" cy="109" r="85" fill="none" stroke={muted} strokeWidth="6" />
    <circle cx="140" cy="109" r="18" fill="none" stroke={muted} strokeWidth="4" />
    <circle cx="140" cy="109" r="58" fill="none" stroke={secondary} strokeWidth="2" strokeDasharray="4 4" />
    <path d="M146 46L138 51L146 56" stroke={secondary} strokeWidth="2.5" fill="none" />
    {[0, 90, 180, 270].map(angle => <g key={angle} transform={'rotate(' + angle + ' 140 109)'}>
      <Arrow x1={163} x2={185} y1={109} y2={109} />
    </g>)}
    <g fill="var(--text)" fontSize="17">
      <text x="247" y="65">Outer conductor</text><text x="247" y="105">Inner conductor</text>
      <text x="247" y="145" fill={primary}>Electric field E</text><text x="247" y="182" fill={secondary}>Magnetic field H</text>
    </g>
    <path d="M203 56L238 59 M157 108L238 101" stroke={muted} strokeDasharray="4 4" />
  </StaticFigure>;
}

function ReflectionPlanes() {
  return <StaticFigure title="Reflection phase at two cable reference planes"
    viewBox="0 0 460 155" caption="Plane A is at the termination and plane B is one quarter guided wavelength toward the source. Both waves cross each plane. Their relative phase at B differs from that at A by the two-way phase lag along the marked length.">
    <path d="M42 67H414 M42 87H414 M414 62V92" stroke={muted} strokeWidth="2" fill="none" />
    <path d="M205 42V111 M414 42V111" stroke={muted} strokeDasharray="4 3" />
    <Arrow x1={215} x2={400} y1={58} y2={58} />
    <Arrow x1={400} x2={215} y1={98} y2={98} tone={secondary} />
    <g fill="var(--text)" fontSize="16" textAnchor="middle">
      <text x="205" y="32">Plane B</text><text x="414" y="32">Plane A</text>
      <text x="309" y="53">Incident</text><text x="309" y="119">Reflected</text>
      <text x="309" y="144">¼ guided wavelength</text>
    </g>
  </StaticFigure>;
}

function Pattern() {
  const points = Array.from({ length: 181 }, (_, index) => {
    const angle = index * Math.PI / 90;
    const radius = 101 * Math.sin(angle) ** 2;
    return [190 + radius * Math.sin(angle), 116 - radius * Math.cos(angle)].join(',');
  }).join(' ');
  return <StaticFigure title="Short dipole power pattern cut"
    viewBox="0 0 460 245" caption="A vertical cut through an ideal small electric dipole. Radius is normalised power, with the unit ring at the broadside peak. The two axial nulls coincide with the origin.">
    <g fill="none" stroke={muted}><circle cx="190" cy="116" r="101" /><circle cx="190" cy="116" r="50.5" />
      <path d="M190 15V217 M89 116H291" /></g>
    <polyline points={points} fill="none" stroke={primary} strokeWidth="3" />
    <path d="M190 103V129" stroke={secondary} strokeWidth="5" />
    <g fill="var(--text)" fontSize="16" textAnchor="middle">
      <text x="217" y="29">0°</text><text x="218" y="218">180°</text><text x="314" y="121">90°</text>
      <text x="371" y="151">Broadside peak</text><text x="76" y="213" fill={secondary}>Dipole axis</text>
    </g>
  </StaticFigure>;
}

function Paths() {
  return <StaticFigure title="Direct and reflected paths meet at the receiver"
    viewBox="0 0 460 200" caption="The floor-reflected path is longer. Its extra delay and the interface phase change determine how the two copies add at the receiver.">
    <Arrow x1={65} y1={58} x2={399} y2={58} />
    <Arrow x1={65} y1={58} x2={232} y2={146} tone={secondary} />
    <Arrow x1={232} y1={146} x2={399} y2={58} tone={secondary} />
    <path d="M37 146H426" stroke={muted} strokeWidth="2" />
    <g fill="var(--text)" fontSize="16" textAnchor="middle">
      <text x="65" y="37">Transmit</text><text x="399" y="37">Receive</text><text x="232" y="48">Direct</text>
      <text x="232" y="114">Reflected</text><text x="232" y="175">Floor</text>
    </g>
  </StaticFigure>;
}

function Receiver() {
  return <StaticFigure title="A simplified receiver signal path"
    viewBox="0 0 460 161" caption="A filter and low-noise amplifier condition the input. The local oscillator drives a mixer. Filtering before sampling keeps out-of-band content from aliasing.">
    {['RF filter', 'Amplifier', 'Mixer', 'IF filter', 'Sampler'].map((label, index) => {
      const left = 12 + 90 * index;
      return <g key={label}>
        <rect x={left} y="52" width="72" height="44" rx="4" fill="var(--plot)" stroke={muted} />
        <text x={left + 36} y="79" textAnchor="middle" fill="var(--text)" fontSize="14">{label}</text>
        {index < 4 && <Arrow x1={left + 72} x2={left + 87} y1={74} y2={74} />}
      </g>;
    })}
    <Arrow x1={228} x2={228} y1={125} y2={99} tone={secondary} />
    <text x="228" y="145" textAnchor="middle" fill="var(--text)" fontSize="16">Local oscillator</text>
  </StaticFigure>;
}

const figures = {
  'what-is-a-radio-wave': WaveViews,
  'electric-and-magnetic-fields': Fields,
  'maxwell-laws': OrientedLoop,
  'waves-and-phase': Wave,
  polarisation: Polarisation,
  'reflection-and-refraction': Boundary,
  diffraction: Fresnel,
  'transmission-lines': Coax,
  'standing-waves': ReflectionPlanes,
  'antenna-radiation': Pattern,
  'propagation-paths': Paths,
  'receivers-and-noise': Receiver,
};

export default function Illustration({ lesson }) {
  const Figure = figures[lesson.id];
  return Figure ? <Figure /> : null;
}
