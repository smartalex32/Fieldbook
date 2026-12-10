import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { color } from '../../components/lab/PlotKit.jsx';
import { lineArrayPattern } from './labs/models.js';

const rose = 'var(--chart-rose, var(--chart-warning))';

function Label({ x, y, children, anchor = 'start' }) {
  return <text x={x} y={y} fill="var(--text)" fontSize="13" textAnchor={anchor}
    paintOrder="stroke" stroke="var(--chart-halo, var(--plot))" strokeWidth="2.5" strokeLinejoin="round">{children}</text>;
}

function Path({ d, tone = color.muted, dash, width = 2 }) {
  return <path d={d} stroke={tone} strokeWidth={width} strokeDasharray={dash} fill="none" />;
}

function Dot({ x, y, tone = color.lime }) {
  return <circle cx={x} cy={y} r="4" fill={tone} />;
}

function Bay() {
  return <>
    <path d="M0 0H100L136 37 90 67 63 136 0 156Z" fill="var(--surface-raised, var(--surface))" stroke={color.muted} />
    <Path d="M64 136Q128 92 264 134M74 151Q133 109 268 151" tone={color.blue} dash="5 4" />
    <Label x={22} y={27}>Kestrel Bay</Label>
    <Label x={13} y={65}>River</Label>
    <Label x={22} y={122}>Harbour</Label>
    <Label x={115} y={164}>Approach channel</Label>
    <Path d="M185 54h58M198 54v-8h25v8M188 54l8 10h36l7-10" tone={color.lime} />
    <Label x={214} y={36} anchor="middle">Workboat</Label>
    <Path d="M228 72Q251 84 266 107M239 70Q274 86 285 110" tone={color.lime} dash="5 4" />
    <Dot x={296} y={112} tone={color.teal} />
    <Label x={306} y={113}>Hydrophone</Label>
    <Label x={306} y={131}>mooring</Label>
  </>;
}

function Wave() {
  const trace = (y, shift = 0) => Array.from({ length: 111 }, (_, i) =>
    (i === 0 ? 'M' : 'L') + (66 + i * 2.8) + ' ' + (y - 18 * Math.cos((i - shift) * Math.PI / 22))).join(' ');
  return <>
    <Label x={14} y={25}>Water particles</Label>
    {[66, 75, 84, 104, 137, 174, 189, 198, 207, 226, 259, 296, 311, 320, 329, 345, 376].map(x => <Dot key={x} x={x} y={47} />)}
    <Label x={192} y={26} anchor="middle">Compression</Label>
    <Label x={255} y={26}>Rarefaction</Label>
    <Label x={14} y={90}>Pressure</Label>
    <Path d="M66 93H374" dash="3 4" width={1} />
    <Path d={trace(93)} tone={color.lime} />
    <Label x={14} y={143}>Velocity</Label>
    <Path d="M66 144H374" dash="3 4" width={1} />
    <Path d={trace(144)} tone={color.teal} />
    <Label x={375} y={173} anchor="end">Travel →</Label>
  </>;
}

function Phase() {
  return <>
    <Path d="M27 61H365" tone={color.lime} />
    <Label x={26} y={37}>Wave direction →</Label>
    <Dot x={120} y={61} />
    <Dot x={270} y={61} tone={color.teal} />
    <Label x={120} y={83} anchor="middle">Hydrophone 1</Label>
    <Label x={270} y={83} anchor="middle">Hydrophone 2</Label>
    <Path d="M120 97v6H270v-6" />
    <Label x={195} y={121} anchor="middle">Separation λ/4</Label>
    <Label x={120} y={153} anchor="middle">Peak arrives</Label>
    <Label x={270} y={153} anchor="middle">Peak arrives ¼ cycle later</Label>
  </>;
}

function Decibels() {
  return <>
    <Label x={205} y={32} anchor="middle">Same recorded pressure · 40 µPa RMS</Label>
    <Path d="M205 41v24m0 0H103v26m102-26h102v26" />
    <Label x={103} y={111} anchor="middle">Water reference</Label>
    <Label x={103} y={132} anchor="middle">20 log₁₀(40 / 1)</Label>
    <Label x={103} y={152} anchor="middle">32.04 dB re 1 µPa</Label>
    <Label x={307} y={111} anchor="middle">Air reference</Label>
    <Label x={307} y={132} anchor="middle">20 log₁₀(40 / 20)</Label>
    <Label x={307} y={152} anchor="middle">6.02 dB re 20 µPa</Label>
  </>;
}

function Snell() {
  return <>
    <Path d="M39 25V156H386M39 87H386" />
    <Label x={7} y={20}>Depth (m ↓)</Label>
    <Label x={310} y={172}>Range (m →)</Label>
    <Label x={273} y={62}>Layer 1 · 1500 m/s</Label>
    <Label x={273} y={108}>Layer 2 · 1530 m/s</Label>
    <Path d="M62 42L135 87L219.02 135" tone={color.lime} />
    <Path d="M68 87H228M135 49V145" dash="3 4" width={1} />
    <Path d="M108 87Q109 79 113 74M161 87Q162 94 158 99" tone={color.amber} width={1.5} />
    <Label x={89} y={78}>θ₁</Label><Label x={170} y={104}>θ₂</Label>
    <Path d="M269 119l110 26m-110-17 110 26" dash="2 4" />
    <Label x={272} y={153}>Possible shadow</Label>
  </>;
}

function SoundChannel() {
  return <>
    <Path d="M52 37V154H175M209 37V154H389" />
    <Path d="M52 67H389M52 101H389" dash="2 5" width={1} />
    <Path d="M158 39L155 61Q113 88 75 108L69 153" tone={color.blue} dash="6 4" />
    <Path d="M67 40L97 77 134 111 166 153" dash="2 4" />
    <Path d="M329 39L329 59Q306 78 265 101Q253 122 300 153" tone={color.lime} />
    <Dot x={265} y={101} />
    <Label x={48} y={25}>Temperature / pressure →</Label>
    <Label x={250} y={25}>Sound speed (m/s →)</Label>
    <Label x={8} y={57}>0 m</Label>
    <Label x={7} y={153}>4000 m</Label>
    <Label x={339} y={59}>Mixed layer</Label>
    <Label x={300} y={83}>Thermocline</Label>
    <Label x={277} y={112}>Speed minimum</Label>
    <Label x={310} y={146}>Deep layer</Label>
    <Label x={51} y={173}>Depth increases down in both panels</Label>
  </>;
}

function Spreading() {
  return <>
    <Path d="M44 92H376" dash="3 4" />
    <Dot x={44} y={92} />
    {[60, 120, 180].map(radius => <Path key={radius} d={'M' + (44 + radius * 0.87) + ' 24Q' + (44 + radius * 1.13) + ' 92 ' + (44 + radius * 0.87) + ' 154'} tone={color.lime} />)}
    <Label x={16} y={115}>Source</Label>
    <Label x={114} y={84} anchor="middle">r</Label>
    <Label x={175} y={84} anchor="middle">2r</Label>
    <Label x={278} y={55}>Same emitted power</Label>
    <Label x={278} y={82}>Four times the area</Label>
    <Label x={278} y={110}>One-quarter intensity</Label>
    <Label x={278} y={139}>6 dB spreading loss</Label>
  </>;
}

function Noise() {
  return <>
    <Path d="M33 147H385" />
    <Path d="M39 48H198" tone={color.blue} />
    <Path d="M109 79H340" tone={color.lime} dash="7 4" />
    <Path d="M165 111H376" tone={color.teal} dash="2 4" />
    <Label x={40} y={39}>Machinery and propellers</Label>
    <Label x={110} y={70}>Wind and waves</Label>
    <Label x={167} y={102}>Rain and biological sounds</Label>
    <Label x={32} y={167}>Lower frequency</Label><Label x={384} y={167} anchor="end">Higher frequency →</Label>
  </>;
}

function Beam() {
  const pattern = Array.from({ length: 101 }, (_, i) => {
    const angleDeg = i - 50;
    const db = lineArrayPattern({ length: 0.06, wavelength: 0.015, angleDeg });
    return (i === 0 ? 'M' : 'L') + (112 + 1.45 * angleDeg) + ' ' + (32 + 91 * (1 - db));
  }).join(' ');
  return <>
    <Path d="M38 30v94H185M112 31v93" dash="3 4" width={1} />
    <Path d={pattern} tone={color.lime} />
    <Path d="M64 123v17m96-17v17" width={1} />
    <Label x={112} y={22} anchor="middle">Main lobe</Label>
    <Label x={41} y={157}>Side lobes ↗</Label>
    <Label x={269} y={32} anchor="middle">Array above flat bed</Label>
    <Path d="M241 47h59m-30 0-42 82m42-82 41 82" tone={color.lime} />
    <Path d="M221 130H378" />
    <Path d="M270 48V129" dash="4 3" />
    <Label x={277} y={94}>Depth z</Label>
    <Path d="M228 141v8H311v-8" tone={color.teal} />
    <Label x={270} y={169} anchor="middle">Beam footprint</Label>
  </>;
}

function Budget() {
  return <>
    <Label x={20} y={25}>Passive · listen once across the path</Label>
    <Path d="M23 68H379" tone={color.lime} />
    <Label x={26} y={53}>Source</Label><Label x={137} y={53}>− path loss</Label><Label x={308} y={53}>Received</Label>
    <Label x={26} y={89}>dB re 1 µPa·m</Label><Label x={298} y={89}>dB re 1 µPa</Label>
    <Label x={20} y={114}>Active · follow the outward and return legs</Label>
    <Path d="M23 151H379" tone={color.teal} dash="6 3" />
    <Label x={26} y={140}>Source</Label><Label x={101} y={140}>− loss</Label><Label x={165} y={140}>+ echo strength</Label>
    <Label x={268} y={140}>− loss</Label><Label x={329} y={140}>Received</Label>
    <Label x={26} y={172}>dB re 1 µPa·m</Label><Label x={298} y={172}>dB re 1 µPa</Label>
  </>;
}

function Multipath() {
  return <>
    <Path d="M26 32H387M26 142H387" />
    <Label x={26} y={20}>Surface</Label><Label x={26} y={161}>Seabed</Label>
    <Path d="M72 76L337 96" tone={color.lime} />
    <Path d="M72 76L179.96 32L337 96" tone={color.blue} dash="6 4" />
    <Path d="M72 76L228.16 142L337 96" tone={color.teal} dash="2 4" />
    <Dot x={72} y={76} /><Dot x={337} y={96} tone={color.teal} />
    <Label x={34} y={66}>Source</Label><Label x={313} y={117}>Receiver</Label>
    <Label x={205} y={53}>Surface bounce</Label><Label x={150} y={85}>Direct</Label><Label x={157} y={134}>Bottom bounce</Label>
  </>;
}

function Multibeam() {
  return <>
    <Path d="M28 35H384M28 144H384" />
    <Path d="M162 35h79l-13 14h-51Z" tone={color.blue} />
    {[40, 106, 161, 203, 245, 300, 366].map(x => <Path key={x} d={'M203 52L' + x + ' 144'} tone={color.lime} width={1.5} />)}
    <Path d="M203 52Q287 79 342 144" tone={rose} dash="6 4" />
    <Path d="M190 151h26m115 0h47" tone={color.teal} width={4} />
    <Label x={29} y={21}>Surface</Label><Label x={216} y={88}>Nadir</Label><Label x={308} y={75}>Outer beam</Label>
    <Label x={215} y={173}>Footprint width</Label><Label x={28} y={164}>Depth ↓</Label>
  </>;
}

function SideScan() {
  return <>
    <Path d="M26 130H384" />
    <Dot x={90} y={38} /><Label x={105} y={39}>Towfish</Label>
    <Path d="M90 39V130" dash="4 3" />
    <Path d="M90 38L212 111" tone={color.lime} />
    <Path d="M212 111L243.75 130" tone={color.lime} dash="4 3" />
    <Path d="M205 130l7-19 12 19Z" tone={color.teal} />
    <Path d="M212 144v7H243.75v-7" tone={color.amber} />
    <Label x={228} y={169} anchor="middle">Shadow Lₛ</Label><Label x={39} y={89}>Altitude</Label>
    <Label x={141} y={77}>Slant ray</Label>
    <Label x={252} y={121}>Shadow end</Label>
  </>;
}

function Janus() {
  return <>
    <Path d="M163 30h84m-42 0v118" dash="4 4" />
    <Path d="M205 35L131 147M205 35l74 112" tone={color.lime} />
    <Path d="M205 35L164 147M205 35l41 112" tone={color.blue} dash="4 3" />
    <Path d="M102 107H307M102 123H307" dash="2 4" />
    <Label x={205} y={21} anchor="middle">Fixed profiler</Label>
    <Label x={18} y={120}>Depth cell</Label><Label x={200} y={169} anchor="middle">West ← map east–west cut → East</Label>
    <Label x={310} y={96}>Second pair</Label><Label x={310} y={115}>(projected)</Label>
  </>;
}

function Positioning() {
  return <>
    <Label x={91} y={29} anchor="middle">Long baseline · ranges</Label>
    <Label x={310} y={29} anchor="middle">Ultra-short baseline</Label>
    <Path d="M27 64L101 100 48 146M101 100L177 135" tone={color.lime} />
    {[[27,64], [48,146], [177,135]].map(([x,y]) => <Dot key={x} x={x} y={y} tone={color.blue} />)}
    <Dot x={101} y={100} /><Label x={109} y={95}>Fix</Label>
    <Path d="M249 60h87l-14 11h-58Z" tone={color.blue} />
    <Path d="M291 73L340 149" tone={color.lime} />
    <Path d="M291 73v67" dash="4 4" />
    <Dot x={340} y={149} />
    <Label x={346} y={113}>Range</Label><Label x={307} y={158} anchor="end">Angle + range</Label>
  </>;
}

function Datum() {
  return <>
    <Path d="M29 32H387M29 84H387M29 145H387" />
    <Path d="M48 53h79" tone={color.blue} />
    <Path d="M80 56v88" tone={color.teal} dash="4 3" />
    <Path d="M149 34v18m-5-18h10m-10 18h10M221 34v49m-5-49h10m-10 49h10M269 85v59m-5-59h10m-10 59h10" tone={color.amber} />
    <Label x={28} y={23}>Water surface</Label><Label x={28} y={76}>Chart datum</Label><Label x={28} y={163}>Seabed</Label>
    <Label x={155} y={50}>Draft</Label><Label x={231} y={62}>Water level</Label><Label x={280} y={119}>Reduced depth</Label>
    <Label x={92} y={119}>Measured depth</Label>
  </>;
}

const figures = {
  'sound-waves-in-water-introduction': ['Kestrel Bay listening mooring', 'A workboat in the approach channel sends sound through the water to a fixed hydrophone. The diagram is schematic.', Bay],
  'pressure-and-particle-motion': ['Pressure and particle velocity in a travelling wave', 'Particles bunch at a compression and spread at a rarefaction. The pressure and longitudinal particle velocity of this single right-going plane wave are in phase.', Wave],
  'frequency-wavelength-and-phase': ['Two hydrophones along the wave path', 'A separation of one quarter of a wavelength gives a time delay of one quarter period and a phase lag of 90°.', Phase],
  'underwater-decibels': ['One pressure and two reference values', 'Using a different reference changes the reported level by 26.02 dB. The physical pressure in this illustration stays at 40 µPa root-mean-square.', Decibels],
  'refraction-through-layers': ['Refraction at a horizontal layer', 'The angle measured from horizontal shrinks as the ray enters faster water. A limited launch fan can leave regions outside the modelled direct paths.', Snell],
  'ducts-channels-and-shadow-zones': ['Temperature, pressure and a deep sound channel', 'Cooling with depth tends to lower sound speed until the pressure effect dominates. The speed minimum near 1000 m is illustrative. The dashed curve shows the temperature trend and the dotted curve shows pressure.', SoundChannel],
  'spreading-and-absorption': ['Energy spreading over larger wavefronts', 'With spherical spreading, doubling distance gives four times the area and one-quarter the intensity, corresponding to about 6 dB of loss before absorption.', Spreading],
  'scattering-reverberation-and-noise': ['Sources can overlap in frequency', 'The bands are qualitative. Local wind, vessels and biological activity change which band is quiet enough for a measurement.', Noise],
  'beams-and-arrays': ['Main and side lobes with a flat seabed footprint', 'A uniform aperture concentrates the response into a main lobe. The half-power beam spreads across a wider footprint as range increases.', Beam],
  'passive-and-active-sonar-equations': ['One-way listening and two-way echo budgets', 'Compare the received pressure level with the in-band effective noise plus the required margin. For an active echo also consider reverberation. When one background dominates, use the larger level as an approximation.', Budget],
  'correlation-doppler-and-multipath': ['Direct, surface and bottom paths', 'In water of uniform speed, the reflected paths have more distance to cover and arrive later. Relative strength and timing depend on the geometry and boundaries.', Multipath],
  'multibeam-swath-geometry': ['Multibeam fan across the channel', 'At the same beamwidth the outer beam intersects a wider seabed patch. Its curved path can differ from the straight-ray estimate. Draft, heave and water level then move the reconstructed depth to chart datum.', Multibeam],
  'side-scan-imaging-and-backscatter': ['Side-scan shadow on a flat bed', 'Extend the ray through the top of the object to the end of the shadow. Use ground distances and towfish altitude to estimate protrusion above the bed.', SideScan],
  'adcp-current-profiling': ['Opposing beam pairs sample separate water', 'The second pair is projected into the picture. The inversion assumes both pairs sample the same current at a depth cell. Depth increases downward from the head.', Janus],
  'acoustic-positioning': ['Beacon ranges and compact-array geometry', 'Several surveyed beacon ranges constrain a long-baseline fix. A compact array combines range with bearing and elevation. The panels use plan and vertical views respectively.', Positioning],
  'reducing-soundings-to-a-datum': ['From transducer depth to chart depth', 'The arrows mark draft from surface to head, water level above chart datum and depth below chart datum. Apply time-dependent heave and squat to the draft before reducing a sounding.', Datum],
};

export default function Illustration({ lesson }) {
  const figure = figures[lesson.id];
  if (!figure) return null;
  const [title, caption, Drawing] = figure;
  return <StaticFigure title={title} caption={caption} viewBox="0 0 410 180"><Drawing /></StaticFigure>;
}
