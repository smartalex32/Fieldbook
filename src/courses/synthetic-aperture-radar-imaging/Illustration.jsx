import React, { lazy, Suspense, useId } from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { color } from '../../components/lab/PlotKit.jsx';
import './labs/labs.css';

const CaseBrowse = lazy(() => import('./CaseBrowse.jsx'));

function Diagram({ title, caption, children }) {
  return <StaticFigure title={title} caption={caption} viewBox="0 0 560 205">
    <g className="sar-figure-labels">{children}</g>
  </StaticFigure>;
}

function Arrow({ x1, y1, x2, y2, tone = color.teal, dash }) {
  const id = useId();
  return <g>
    <defs><marker id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto">
      <path d="M0 0L10 5L0 10Z" fill={tone} stroke="none" />
    </marker></defs>
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={tone} strokeWidth="2.5" strokeDasharray={dash} markerEnd={`url(#${id})`} />
  </g>;
}

function SideLooking() {
  return <Diagram title="Two directions in a side-looking radar image"
    caption="The platform travels along azimuth. Slant range runs from radar to ground, with ground range measured from nadir across the local reference surface. Schematic geometry uses light speed in vacuum. Terrain changes the local normal.">
    <path d="M35 121L299 121L522 181L241 181Z" fill="var(--surface-muted)" stroke={color.muted} strokeDasharray="5 4" />
    <Arrow x1={60} y1={52} x2={258} y2={52} />
    <text x="69" y="34">Azimuth · platform track</text>
    <line x1="175" y1="52" x2="175" y2="121" stroke={color.muted} strokeDasharray="5 4" />
    <Arrow x1={175} y1={52} x2={337} y2={149} tone={color.lime} />
    <Arrow x1={175} y1={121} x2={337} y2={149} />
    <line x1="337" y1="149" x2="337" y2="77" stroke={color.muted} strokeDasharray="5 4" />
    <circle cx="175" cy="52" r="5" fill={color.teal} stroke="none" />
    <text x="204" y="87">Slant range</text><text x="215" y="161">Ground range</text>
    <text x="110" y="115">Nadir</text><text x="347" y="93">Ground normal</text>
    <text x="348" y="146">Incidence at ground</text>
  </Diagram>;
}

function Phasors({ speckle = false }) {
  return <Diagram title={speckle ? 'Small echoes add into one cell' : 'Equal brightness, opposite phase'}
    caption={speckle
      ? 'Head-to-tail arrows show complex echoes within a cell. The final arrow from the start to the end is the measured amplitude and phase. Changing small path differences can change that sum.'
      : 'The solid and dashed arrows each have amplitude one. Both have intensity one. Their phase differs by half a turn, so they cancel in a coherent sum.'}>
    <path d="M90 103H475M280 28V176" fill="none" stroke={color.muted} strokeDasharray="3 4" />
    <text x="478" y="107">Real</text><text x="292" y="34">Imaginary</text>
    {speckle ? <>
      <Arrow x1={280} y1={103} x2={327} y2={150} />
      <Arrow x1={327} y1={150} x2={350} y2={76} tone={color.blue} />
      <Arrow x1={350} y1={76} x2={397} y2={88} tone={color.amber} />
      <Arrow x1={280} y1={103} x2={397} y2={88} tone={color.lime} dash="5 3" />
      <text x="320" y="66">Net echo</text>
    </> : <>
      <Arrow x1={280} y1={103} x2={408} y2={68} />
      <Arrow x1={280} y1={103} x2={152} y2={138} tone={color.blue} dash="5 3" />
      <text x="410" y="65">Echo 1</text><text x="85" y="155">Echo 2</text>
    </>}
  </Diagram>;
}

function ApertureDiagram() {
  return <Diagram title="One ground point, several positions along the track"
    caption="The platform samples one stationary ground point while it is in the broadside beam. The distance to it is smallest at the middle of the aperture. Range and phase history use light speed in vacuum. Straight track and level ground are assumed.">
    <Arrow x1={60} y1={42} x2={497} y2={42} />
    <text x="55" y="27">Real antenna at successive azimuth positions</text>
    {[100, 185, 270, 355, 440].map((x, i) => <g key={x}>
      <circle cx={x} cy="42" r="5" fill={color.teal} stroke="none" />
      <path d={`M${x} 47L270 129`} stroke={color.muted} strokeDasharray={i === 2 ? undefined : '5 4'} />
    </g>)}
    <circle cx="270" cy="129" r="6" fill={color.teal} stroke="none" />
    <text x="285" y="132">Stationary ground point</text>
    <path d="M100 146Q270 205 440 146" fill="none" stroke={color.lime} strokeWidth="3" />
    <text x="195" y="192">Range history</text>
  </Diagram>;
}

function Modes() {
  return <Diagram title="Beam time and coverage in three modes"
    caption="Stripmap uses a continuous strip. Spotlight keeps one small region in view from multiple platform positions. A burst mode visits multiple neighbouring sub-swaths and spends less time at each one. Track runs left to right.">
    <text x="34" y="39">Stripmap</text><text x="209" y="39">Spotlight</text><text x="389" y="39">Wide swath</text>
    <path d="M27 66H527" stroke={color.muted} strokeDasharray="5 4" />
    <rect x="34" y="113" width="135" height="26" fill="none" stroke={color.teal} strokeWidth="2" />
    <rect x="241" y="116" width="54" height="38" fill="none" stroke={color.teal} strokeWidth="2" />
    <path d="M217 68L267 115L313 68M267 68V115" fill="none" stroke={color.lime} strokeWidth="2" />
    {[0, 1, 2].map(i => <rect key={i} x={386 + 17 * i} y={103 + 23 * i} width="103" height="19"
      fill="none" stroke={color.blue} strokeWidth="2" strokeDasharray="5 3" />)}
  </Diagram>;
}

function Scattering() {
  return <Diagram title="Three ways a wave can travel back or away"
    caption="Smooth water reflects away in this side-looking geometry. Two perpendicular surfaces can send energy back after two reflections. Randomly oriented canopy elements scatter in many directions. These ideal sketches use a local level reference.">
    <text x="26" y="40">Smooth surface</text><text x="210" y="40">Double bounce</text><text x="400" y="40">Volume</text>
    <path d="M17 146H177M204 146H349V79M388 146H542" fill="none" stroke={color.muted} strokeWidth="3" />
    <path d="M34 79L90 145L148 83M218 81L295 145L349 99L275 43M407 84L467 128" fill="none" stroke={color.lime} strokeWidth="2.5" />
    <Arrow x1={90} y1={145} x2={148} y2={83} />
    <Arrow x1={348} y1={99} x2={275} y2={43} />
    <Arrow x1={467} y1={128} x2={429} y2={98} dash="4 3" />
    <Arrow x1={467} y1={128} x2={510} y2={90} dash="4 3" />
  </Diagram>;
}

function Areas() {
  return <Diagram title="Three area references for calibrated brightness"
    caption="In a cross-track plane, beta nought uses the image slant plane, sigma nought a ground patch, and gamma nought the ground area projected perpendicular to the look direction. The angle-only conversion assumes level ground.">
    <Arrow x1={76} y1={45} x2={287} y2={150} tone={color.lime} />
    <path d="M165 89L286 149" stroke={color.blue} strokeWidth="6" strokeDasharray="6 4" />
    <path d="M287 150H413" stroke={color.teal} strokeWidth="6" />
    <path d="M311 103L287 150" stroke={color.muted} strokeWidth="4" strokeDasharray="7 3" />
    <text x="145" y="127">β⁰ · slant</text><text x="315" y="178">σ⁰ · ground</text><text x="305" y="92">γ⁰ · normal to look</text>
  </Diagram>;
}

function Mountain() {
  return <Diagram title="A ridge can reverse range order and cast a shadow"
    caption="Relative slant range follows projection along the incoming ray at light speed in this local section. The steep facing slope rises toward the sensor. The crest intercepts illumination that would otherwise reach the far slope.">
    <path d="M42 164H178L251 59L354 164H502" fill="none" stroke={color.teal} strokeWidth="3" />
    <path d="M41 28L178 164M114 42L251 59M251 59L452 164" fill="none" stroke={color.muted} strokeDasharray="5 4" strokeWidth="2" />
    <path d="M251 59L354 164H452Z" fill="var(--surface-muted)" stroke={color.muted} strokeDasharray="4 4" />
    <text x="105" y="117">Foot</text><text x="253" y="49">Crest</text>
    <text x="352" y="147">Shadow</text>
  </Diagram>;
}

function TwoLooks({ motion = false }) {
  return <Diagram title={motion ? 'A side-looking sensor measures one motion component' : 'Two radar paths to the same ground'}
    caption={motion
      ? 'Displacements are relative to a stable reference. Downward motion has a component away from the sensor, so the radar path gets longer. An east–west shift can also change the path.'
      : 'The two passes have slightly different viewing geometry. The perpendicular baseline is the component of their separation across the first line of sight. The figure is exaggerated to show the geometry.'}>
    <path d="M51 161H513" stroke={color.muted} strokeWidth="2" />
    <Arrow x1={320} y1={160} x2={131} y2={47} tone={color.lime} />
    <text x="133" y="37">{motion ? 'Radar' : 'First pass'}</text><text x="315" y="150">Ground point</text>
    {motion ? <>
      <Arrow x1={320} y1={161} x2={320} y2={198} />
      <Arrow x1={320} y1={161} x2={365} y2={187} tone={color.blue} dash="4 3" />
      <text x="233" y="192">Down</text><text x="375" y="192">Away component</text>
    </> : <>
      <Arrow x1={320} y1={160} x2={204} y2={29} tone={color.teal} dash="6 4" />
      <text x="211" y="43">Second pass</text>
      <path d="M131 47L204 29" fill="none" stroke={color.blue} strokeDasharray="2 4" />
    </>}
  </Diagram>;
}

function ProductChain() {
  return <Diagram title="One acquisition can produce two Level-1 products"
    caption="Single Look Complex retains complex amplitude and phase. Ground Range Detected detects amplitude after averaging power and projecting to ground range. Use the annotations and separate terrain correction for map analysis.">
    <text x="33" y="106">Raw echoes</text><text x="217" y="60">Focused complex pixels</text><text x="216" y="156">Detected ground range</text>
    <Arrow x1={131} y1={96} x2={205} y2={57} />
    <Arrow x1={314} y1={77} x2={314} y2={132} tone={color.blue} dash="5 4" />
    <text x="413" y="60">SLC</text><text x="413" y="156">GRD</text>
  </Diagram>;
}

const figures = {
  'why-image-with-radar': SideLooking,
  'complex-pixels-amplitude-phase': Phasors,
  'why-a-real-antenna-blurs': ApertureDiagram,
  'choosing-an-imaging-mode': Modes,
  'what-controls-backscatter': Scattering,
  'sigma-beta-gamma-and-decibels': Areas,
  'why-sar-images-sparkle': () => <Phasors speckle />,
  'when-mountains-lean': Mountain,
  'two-looks-at-the-same-ground': TwoLooks,
  'from-phase-to-motion': () => <TwoLooks motion />,
  'slc-grd-products-and-metadata': ProductChain,
  'flood-mapping-with-sentinel-1': () => <Suspense fallback={null}><CaseBrowse /></Suspense>,
};

export default function Illustration({ lesson }) {
  const Figure = figures[lesson.id];
  return Figure ? <Figure /> : null;
}
