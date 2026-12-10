import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { Mark, primary, secondary, muted, warning, noise } from './labs/LabParts.jsx';

function Line({ d, stroke = muted, dash, width = 2 }) {
  return <path d={d} fill="none" stroke={stroke} strokeWidth={width} strokeDasharray={dash} strokeLinejoin="round" />;
}

function Label({ x, y, children, anchor = 'start', size = 16 }) {
  return <text x={x} y={y} textAnchor={anchor} fontSize={size}>{children}</text>;
}

function Arrow({ x1, y1, x2, y2, tone = muted, dash }) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const wing = offset => [x2 - 9 * Math.cos(angle + offset), y2 - 9 * Math.sin(angle + offset)];
  const [a, b] = wing(0.5);
  const [c, d] = wing(-0.5);
  return <Line d={`M${x1} ${y1}L${x2} ${y2}M${a} ${b}L${x2} ${y2}L${c} ${d}`} stroke={tone} dash={dash} />;
}

function Tree({ x, y, height }) {
  return <>
    <Line d={`M${x} ${y}v${-height}`} />
    <path d={`M${x - 30} ${y - height / 3}L${x} ${y - height - 12}L${x + 30} ${y - height / 3}Z`}
      fill="var(--chart-violet)" fillOpacity="0.17" stroke="var(--chart-violet)" />
  </>;
}

function System() {
  return <>
    <Line d="M28 170H120L171 165L215 176L262 151L342 148L418 161L532 148" />
    <path d="M185 43H310l27 12-27 10H195l-32-8Z" fill="var(--surface-muted)" stroke={muted} />
    <Tree x={284} y={150} height={65} /><Tree x={357} y={153} height={44} />
    <Arrow x1={230} y1={64} x2={209} y2={174} tone={primary} />
    <Arrow x1={207} y1={175} x2={224} y2={81} tone={secondary} dash="6 4" />
    <Arrow x1={260} y1={65} x2={292} y2={103} tone={primary} />
    <Arrow x1={292} y1={105} x2={269} y2={77} tone={secondary} dash="6 4" />
    <Label x={184} y={27}>Aircraft position and attitude</Label>
    <Label x={28} y={99}>Laser and scanner</Label><Line d="M175 94l41-28" />
    <Label x={315} y={94}>Canopy return</Label>
    <Label x={94} y={198}>Ground return through a gap</Label>
  </>;
}

function Timing() {
  return <>
    <Arrow x1={40} y1={160} x2={535} y2={160} />
    <Line d="M48 145H98l7-65 8 65h125" stroke={primary} />
    <Line d="M245 145h103c15 0 19-43 29-43s14 43 29 43h105" stroke={secondary} />
    <Line d="M106 62V38H378v47M106 159v17M378 159v17" dash="4 3" />
    <Label x={242} y={29} anchor="middle">Round trip Δt = 4.00 μs</Label>
    <Label x={62} y={106}>Emit</Label><Label x={392} y={108}>Receive</Label>
    <Label x={106} y={199} anchor="middle">0 μs</Label><Label x={378} y={199} anchor="middle">4 μs</Label>
    <Label x={535} y={181} anchor="end">Time</Label>
  </>;
}

function Beam() {
  return <>
    <Mark x={76} y={107} size={6} tone={primary} shape="square" />
    <path d="M80 107L286 74V141Z" fill={primary} fillOpacity="0.12" stroke={primary} />
    <Line d="M286 42V170M468 49l55 74" />
    <Arrow x1={280} y1={109} x2={208} y2={58} tone={secondary} />
    <Arrow x1={280} y1={109} x2={196} y2={109} tone={secondary} dash="5 4" />
    <Arrow x1={280} y1={109} x2={225} y2={159} tone={secondary} />
    <Arrow x1={403} y1={134} x2={492} y2={84} tone={primary} />
    <Arrow x1={492} y1={84} x2={507} y2={17} tone={secondary} />
    <Label x={26} y={137}>Emitter</Label><Label x={161} y={88}>Divergence</Label>
    <Label x={283} y={192} anchor="middle">Diffuse reflection</Label><Label x={478} y={158} anchor="middle">Mirror direction</Label>
    <Label x={298} y={120}>Footprint</Label>
  </>;
}

function Returns() {
  return <>
    <Tree x={120} y={185} height={111} />
    <Line d="M26 186l82 0 43-11 91 6" />
    <Arrow x1={150} y1={25} x2={112} y2={179} tone={primary} />
    {[61, 116, 178].map((y, i) => <g key={y}>
      <Mark x={150 - (y - 25) * 38 / 154} y={y} tone={secondary} shape={i === 2 ? 'triangle' : 'circle'} />
      <Label x={160} y={y + 5}>{['1 Canopy', '2 Branch', '3 Ground'][i]}</Label>
    </g>)}
    <Arrow x1={270} y1={183} x2={539} y2={183} />
    <Line d="M273 166h14c18 0 16-73 36-73s21 73 34 73c11 0 12-47 27-47s18 47 30 47c16 0 22-105 42-105s21 105 48 105h21" stroke={secondary} />
    <Line d="M271 141H529" stroke={warning} dash="4 5" />
    <Label x={275} y={40}>Received power</Label><Label x={528} y={205} anchor="end">Later →</Label>
    <Label x={323} y={84} anchor="middle">1</Label><Label x={384} y={109} anchor="middle">2</Label><Label x={456} y={52} anchor="middle">3</Label>
  </>;
}

function Intensity() {
  return <>
    <Mark x={64} y={110} tone={primary} shape="square" size={7} />
    <path d="M77 110L240 94V126Z" fill={primary} fillOpacity="0.18" stroke={primary} />
    <path d="M77 110L451 72V148Z" fill={primary} fillOpacity="0.07" stroke={primary} strokeDasharray="5 4" />
    <Line d="M240 79v63M451 56v110" width={4} />
    <Arrow x1={234} y1={111} x2={116} y2={111} tone={secondary} />
    <Arrow x1={448} y1={121} x2={269} y2={121} tone={secondary} dash="5 4" />
    <Label x={240} y={56} anchor="middle">100 m</Label><Label x={451} y={39} anchor="middle">200 m</Label>
    <Label x={240} y={173} anchor="middle">320 counts</Label><Label x={451} y={190} anchor="middle">80 counts</Label>
  </>;
}

function Scans() {
  const panels = ['Oscillating', 'Polygon', 'Palmer', 'Flash'];
  return <>
    {panels.map((name, i) => <g key={name} transform={`translate(${20 + i * 137} 28)`}>
      <Label x={52} y={0} anchor="middle">{name}</Label>
      <rect x="1" y="18" width="102" height="125" rx="4" fill="var(--surface-muted)" stroke={muted} />
      {i === 0 && <Line d="M12 28L95 47L12 67L95 87L12 107L95 129" stroke={primary} />}
      {i === 1 && [32, 54, 76, 98, 120].map(y => <Arrow key={y} x1={12} y1={y} x2={95} y2={y} tone={primary} />)}
      {i === 2 && [53, 75, 97, 117].map(y => <ellipse key={y} cx="52" cy={y} rx="43" ry="20" fill="none" stroke={primary} strokeWidth="2" />)}
      {i === 3 && Array.from({ length: 30 }, (_, k) => <Mark key={k} x={14 + k % 5 * 19} y={32 + Math.floor(k / 5) * 19}
        tone={primary} shape="square" size={2} />)}
    </g>)}
    <Arrow x1={28} y1={190} x2={155} y2={190} tone={secondary} />
    <Label x={169} y={196}>Patterns span the ground strip</Label>
  </>;
}

function Frames() {
  return <>
    {[['Scanner', 'Range × look'], ['Aircraft body', 'Lever arm in body'], ['Local map', 'Reference position']].map(([name, body], i) => {
      const x = 18 + i * 185;
      return <g key={name}>
        <rect x={x} y="44" width="151" height="129" rx="5" fill="var(--surface-muted)" stroke={muted} />
        <Label x={x + 75} y={67} anchor="middle">{name}</Label>
        <Arrow x1={x + 38} y1={120} x2={x + 95} y2={120} tone={secondary} />
        <Arrow x1={x + 38} y1={120} x2={x + 58} y2={82} tone={secondary} />
        <Arrow x1={x + 38} y1={120} x2={x + 92} y2={138} tone={primary} />
        <Label x={x + 75} y={161} anchor="middle" size={13}>{body}</Label>
        {i < 2 && <Arrow x1={x + 153} y1={110} x2={x + 181} y2={110} />}
      </g>;
    })}
    <Label x={189} y={27} anchor="middle">Boresight</Label>
    <Label x={373} y={27} anchor="middle">Timed attitude</Label>
    <Label x={280} y={202} anchor="middle">Rotate into each destination frame before adding its offset</Label>
  </>;
}

function LasRecord() {
  const fields = [['X count', '123456'], ['Scale', '0.01 m'], ['Offset', '500,000 m'], ['Class', '5 · high veg'], ['Return', '2 of 3']];
  return <>
    {fields.map(([name, value], index) => <g key={name}>
      <rect x={22 + index * 105} y="41" width="102" height="71" fill="var(--surface-muted)" stroke={muted} />
      <Label x={73 + index * 105} y={65} anchor="middle">{name}</Label>
      <Label x={73 + index * 105} y={94} anchor="middle" size={14}>{value}</Label>
    </g>)}
    <Line d="M22 122v9h312v-9" stroke={secondary} />
    <Arrow x1={178} y1={132} x2={178} y2={160} tone={secondary} />
    <Label x={280} y={192} anchor="middle">123456 × 0.01 m + 500,000 m = 501,234.56 m</Label>
  </>;
}

function IndexDiagram() {
  const points = [[100, 139], [119, 119], [152, 122], [156, 90], [184, 133], [210, 59], [231, 158], [281, 94], [315, 155], [329, 54]];
  return <>
    <rect x="66" y="23" width="330" height="158" fill="var(--surface-muted)" stroke={muted} />
    <Line d="M230 23v158M66 104h330M148 104v77M66 144h164M314 23v81M230 63h166" dash="4 3" />
    <circle cx="155" cy="119" r="51" fill={primary} fillOpacity="0.15" stroke={primary} strokeWidth="2" />
    {points.map(([x, y]) => <Mark key={x} x={x} y={y} tone={secondary} shape={Math.hypot(x - 155, y - 119) < 51 ? 'square' : 'circle'} open />)}
    <Label x={412} y={69}>Radius</Label><Label x={412} y={92}>query</Label>
    <Label x={412} y={156}>Skip cell</Label><Arrow x1={404} y1={150} x2={356} y2={141} />
  </>;
}

function Registration() {
  return <>
    <Line d="M80 56V162H466" stroke={secondary} />
    <Line d="M103 48l12 97 357-14" stroke={primary} dash="6 4" />
    {[129, 169, 209, 249, 289, 329, 369, 409, 449].map((x, i) => <g key={x}>
      <Mark x={x} y={162} tone={secondary} open />
      <Mark x={x + 10} y={144 - i * 1.55} tone={primary} shape="diamond" />
      <Line d={`M${x} 162l10 ${-18 - i * 1.55}`} dash="3 3" />
    </g>)}
    <Mark x={80} y={162} size={6} shape="square" tone={secondary} />
    <Label x={35} y={35}>Fixed wall corner</Label><Label x={335} y={100}>Moving scan</Label>
    <Label x={240} y={197}>Dashed links show candidate pairs</Label>
  </>;
}

function Products() {
  return <>
    <Line d="M25 170L120 160L176 155L220 142L251 153L344 153L391 164L424 165L526 152" stroke={secondary} dash="6 4" />
    <Line d="M25 170L115 118L151 59L176 95L220 142L260 96H340L391 164L424 165L463 89L526 152" stroke={primary} />
    {[[65, 166], [130, 159], [185, 152], [226, 144], [281, 153], [366, 158], [490, 156]].map(([x, y]) =>
      <Mark key={x} x={x} y={y} size={4} shape="triangle" tone={secondary} />)}
    {[[114, 118], [151, 59], [176, 95], [463, 89]].map(([x, y]) =>
      <Mark key={x} x={x} y={y} size={4} tone="var(--chart-violet)" />)}
    {[270, 295, 320, 340].map(x => <Mark key={x} x={x} y={96} size={4} shape="square" tone="var(--chart-blue)" />)}
    <Mark x={356} y={47} size={5} shape="cross" tone={noise} />
    <Mark x={411} y={164} size={5} shape="diamond" tone="var(--chart-cyan)" />
    <Line d="M208 67h14m-7 0v87m-7 0h14" />
    <Label x={228} y={75}>Canopy height</Label>
    <Label x={24} y={28}>Upper surface · solid</Label><Label x={25} y={204}>Bare terrain · dashed</Label>
    <Label x={528} y={35} anchor="end" size={14}>× Noise</Label><Label x={528} y={201} anchor="end" size={14}>◆ Water</Label>
  </>;
}

function Tiles() {
  const bands = [[188, 32, 189], [137, 88, 286], [89, 144, 382]];
  return <>
    {bands.map(([x, y, width], row) => <g key={row}>
      <rect x={x} y={y} width={width} height="39" fill="var(--surface-muted)" stroke={muted} />
      {Array.from({ length: 2 ** row - 1 }, (_, i) => <line key={i} x1={x + (i + 1) * width / 2 ** row}
        x2={x + (i + 1) * width / 2 ** row} y1={y} y2={y + 39} stroke={muted} />)}
      <Label x={x - 12} y={y + 26} anchor="end">Level {row}</Label>
    </g>)}
    <Line d="M238 73l-42 14m131-14l47 14M209 129l-35 14m129-14l47 14" dash="4 3" />
    <rect x="281" y="145" width="95" height="37" fill={secondary} fillOpacity="0.2" stroke={secondary} strokeWidth="2" />
    <Label x={329} y={171} anchor="middle" size={13}>Read this tile</Label>
  </>;
}

function Water() {
  return <>
    <path d="M18 92H542V194H18Z" fill="var(--chart-cyan)" fillOpacity="0.12" />
    <Line d="M18 92H542M21 193l128-10 96 14 132-16 165 11" />
    <Line d="M278 17V192" dash="4 4" />
    <Arrow x1={213} y1={18} x2={278} y2={92} tone={primary} />
    <Arrow x1={278} y1={92} x2={315} y2={187} tone={primary} />
    <Arrow x1={312} y1={184} x2={279} y2={101} tone={secondary} dash="5 4" />
    <Mark x={278} y={92} tone={secondary} shape="diamond" size={5} />
    <Mark x={315} y={187} tone={secondary} shape="triangle" size={5} />
    <Label x={36} y={76}>Air · speed c</Label><Label x={37} y={123}>Water · speed c/n</Label>
    <Label x={312} y={84}>Surface echo</Label><Label x={337} y={177}>Bottom echo</Label>
    <Label x={289} y={28}>Surface normal</Label>
    <Line d="M485 93h12m-6 0v95m-6 0h12" />
    <Label x={500} y={147}>Depth</Label>
  </>;
}

const figures = {
  'what-lidar-measures': ['An airborne measurement chain', 'The scanner supplies a look direction, the pulse supplies range, and navigation provides the aircraft pose. Solid arrows leave the scanner. Dashed arrows show where enough reflected light reaches the receiver.', System],
  'pulsed-time-of-flight': ['A pulse and its echo', 'Time is measured at the instrument. The echo at 4.00 μs represents a one-way range of 599.585 m using vacuum light speed.', Timing],
  'light-on-the-way': ['Beam footprint and reflection direction', 'The spreading beam lights a widening patch. The diffuse target scatters light over several directions and the tilted mirror mainly sends it away from the receiver.', Beam],
  'from-echo-to-returns': ['Three layers in one pulse', 'The dashed horizontal line is the detection threshold. The three peaks are ordered by arrival time. Closer layers or broader peaks can merge, and a ground echo can be absent.', Returns],
  'intensity-and-radiometric-calibration': ['One diffuse target at two ranges', 'At the same incidence and gain and with negligible extinction, doubling range quarters the received power for a target filling the footprint. The dashed cone is the alternative shot.', Intensity],
  'mechanical-and-solid-state-scanners': ['Four ways to sample the ground', 'Ground-plan view in local cross-track and along-track axes. The paths and detector layout illustrate scan organisation. Spacing and dwell depend on the instrument and platform.', Scans],
  'direct-georeferencing': ['From scanner axes to the local map', 'The local map uses east, north and up with benchmark height zero. The lever arm is added in body axes and the trajectory position in map axes. Angle error grows with distance.', Frames],
  'point-records-and-las': ['A decoded LAS record', 'The header’s scale and offset decode the stored position in map metres. Classification and return order are independent attributes.', LasRecord],
  'density-spacing-and-indexing': ['Search a spatial hierarchy', 'Local plan view of a radius query. The search compares nearby cells and can skip cells completely outside the circle. Squares mark neighbours inside.', IndexDiagram],
  'aligning-overlapping-scans': ['Correspondences around a fixed corner', 'Local plan view in metres. Both clouds see the same corner and wall. The corner constrains slide along the straight wall.', Registration],
  'from-points-to-surfaces': ['Upper surfaces and bare ground', 'Height follows local benchmark up. Triangles mark ground, circles vegetation, squares building, a diamond water and a cross noise. Canopy height is the upper-surface minus bare-earth height where the upper surface is vegetation.', Products],
  'handling-billions-of-points': ['Progressively finer spatial tiles', 'One projected slice through a tile hierarchy. A view can begin with broad content and then request only smaller tiles covering the region of interest.', Tiles],
  'coasts-and-bathymetry': ['A refracted shot through water', 'Depth is measured down from the local water surface. The green beam bends towards the normal and slows in water. The bottom’s travel-time measurement requires both corrections.', Water],
};

export default function Illustration({ lesson }) {
  const figure = figures[lesson.id];
  if (!figure) return null;
  const [title, caption, Graphic] = figure;
  return <StaticFigure title={title} caption={caption} viewBox="0 0 560 220">
    <g className="lidar-static"><Graphic /></g>
  </StaticFigure>;
}
