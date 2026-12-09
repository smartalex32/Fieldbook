import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { dipoleFieldAtElevation, halfPowerLobe, polarCut } from './labs/pattern-models.js';

const ink = 'var(--text)';
const muted = 'var(--muted)';
const axis = 'var(--chart-axis)';
const primary = 'var(--chart-primary)';
const secondary = 'var(--chart-secondary)';
const warning = 'var(--chart-warning)';
const blue = 'var(--chart-blue)';
const surface = 'var(--surface)';

// Labels use the text token with a halo so they stay legible where they cross lines in both themes.
function Label({ x, y, children, anchor = 'middle', size = 14, tone = ink, weight }) {
  return <text x={x} y={y} textAnchor={anchor} fontSize={size} fill={tone} fontWeight={weight}
    paintOrder="stroke" stroke="var(--chart-halo)" strokeWidth="3" strokeLinejoin="round">{children}</text>;
}

function Arrow({ from, to, tone = axis, dash, width = 2 }) {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const head = [[-9, -4.5], [0, 0], [-9, 4.5]].map(([dx, dy]) => [x2 + dx * Math.cos(angle) - dy * Math.sin(angle), y2 + dx * Math.sin(angle) + dy * Math.cos(angle)]);
  return <g>
    <path d={`M${x1} ${y1}L${x2} ${y2}`} stroke={tone} strokeWidth={width} strokeDasharray={dash} fill="none" />
    <path d={`M${head[0][0]} ${head[0][1]}L${head[1][0]} ${head[1][1]}L${head[2][0]} ${head[2][1]}`} stroke={tone} strokeWidth={width} fill="none" />
  </g>;
}

const curve = (points) => points.map(([x, y], i) => (i === 0 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1)).join(' ');
const sinc = (x) => (Math.abs(x) < 1e-9 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x));
const sincPoints = Array.from({ length: 241 }, (_, i) => {
  const u = -3 + 6 * i / 240;
  return [340 + u * 52, 160 - Math.abs(sinc(u)) * 110];
});
const halfWaveField = angle => dipoleFieldAtElevation(angle, 0.5);
const dipolePoint = (degrees, radius) => {
  const angle = degrees * Math.PI / 180;
  return [430 + radius * Math.cos(angle), 100 - radius * Math.sin(angle)];
};
const dipolePattern = polarCut(halfWaveField).map(([angle, field]) => dipolePoint(angle, 74 * field));
const { lowerDeg, upperDeg } = halfPowerLobe(halfWaveField);
const halfPowerArc = Array.from({ length: 31 }, (_, i) => dipolePoint(lowerDeg + (upperDeg - lowerDeg) * i / 30, 40));
const arrayAngle = 0.55;
const projectedPath = 90 * Math.sin(arrayAngle);
const wavefrontPoint = [110 + projectedPath * Math.sin(arrayAngle), 156 - projectedPath * Math.cos(arrayAngle)];
const parabola = Array.from({ length: 61 }, (_, i) => {
  const y = -85 + 170 * i / 60;
  return [150 + (y * y) / (4 * 62), 105 + y];
});

const figures = {
  'from-current-to-wave': {
    title: 'A moving charge launches an expanding wave',
    caption: 'An alternating current in a short wire makes the nearby field change. The change spreads outward as a wave. The wave carries power, and its amplitude falls as one over the distance r.',
    content: <>
      <path d="M96 46V154" stroke={primary} strokeWidth="6" strokeLinecap="round" />
      <Arrow from={[96, 128]} to={[96, 76]} tone={warning} width={2.5} />
      <Label x={70} y={108} anchor="end">I(t)</Label>
      <Label x={96} y={36}>Short current element, length l</Label>
      {[60, 110, 160].map((r, i) => <path key={r} d={`M${96 + r * Math.cos(1.25)} ${100 - r * Math.sin(1.25)}A${r} ${r} 0 0 1 ${96 + r * Math.cos(1.25)} ${100 + r * Math.sin(1.25)}`}
        fill="none" stroke={secondary} strokeWidth="2" strokeDasharray={i === 1 ? '6 4' : undefined} />)}
      <Arrow from={[260, 100]} to={[420, 100]} tone={blue} />
      <Label x={340} y={92}>Direction of travel</Label>
      <Label x={340} y={126}>E, H and travel are mutually perpendicular</Label>
      <Label x={470} y={90} size={13}>|E| ∝ 1/r</Label>
      <Label x={470} y={112} size={13}>Power ∝ 1/r²</Label>
    </>,
  },
  'field-regions-and-far-field': {
    title: 'Three regions around an antenna',
    caption: 'Close to an aperture of largest dimension D the fields store energy and have a curved phase front. Beyond the radiating near field, from about 2D²/λ outward, the fronts are nearly flat and the pattern no longer changes with distance. This needs D much larger than λ.',
    content: <>
      <rect x="40" y="62" width="10" height="76" fill={primary} />
      <Label x={45} y={52} size={13}>Aperture D</Label>
      <rect x="56" y="150" width="120" height="14" fill={warning} opacity="0.55" />
      <rect x="176" y="150" width="190" height="14" fill={secondary} opacity="0.55" />
      <rect x="366" y="150" width="154" height="14" fill={blue} opacity="0.55" />
      <Label x={116} y={186} size={13}>Reactive near field</Label>
      <Label x={271} y={186} size={13}>Radiating near field (Fresnel)</Label>
      <Label x={443} y={186} size={13}>Far field (Fraunhofer)</Label>
      <Label x={176} y={142} size={12}>0.62√(D³/λ)</Label>
      <Label x={366} y={142} size={12}>2D²/λ</Label>
      {[110, 230].map((x, i) => <path key={x} d={`M${x} ${100 - 44}Q${x + 22 - i * 12} 100 ${x} ${100 + 44}`} fill="none" stroke={ink} strokeWidth="1.6" />)}
      {[440, 490].map(x => <path key={x} d={`M${x} 56V144`} fill="none" stroke={ink} strokeWidth="1.6" />)}
      <Label x={170} y={34} size={13}>Curved fronts</Label>
      <Label x={465} y={34} size={13}>Flat fronts, fixed pattern</Label>
    </>,
  },
  'scattering-parameters': {
    title: 'Waves at the two ports of a network',
    caption: 'a1 and a2 are waves travelling into the network at ports 1 and 2. b1 and b2 are waves leaving it. S11 and S22 are reflections. S21 and S12 are transmissions. Each parameter is measured with the other port ended in its reference impedance.',
    content: <>
      <rect x="210" y="46" width="140" height="108" rx="8" fill={surface} stroke={primary} strokeWidth="2.5" />
      <Label x={280} y={96} size={16}>Two-port</Label>
      <Label x={280} y={120} size={13}>S11 S12 S21 S22</Label>
      <Arrow from={[70, 76]} to={[208, 76]} tone={primary} />
      <Arrow from={[208, 124]} to={[70, 124]} tone={secondary} dash="6 4" />
      <Arrow from={[490, 124]} to={[352, 124]} tone={primary} />
      <Arrow from={[352, 76]} to={[490, 76]} tone={secondary} dash="6 4" />
      <Label x={64} y={70} anchor="end">a1 in</Label><Label x={64} y={142} anchor="end">b1 out</Label>
      <Label x={496} y={70} anchor="start">b2 out</Label><Label x={496} y={142} anchor="start">a2 in</Label>
      <Label x={280} y={28} size={13}>S21 = b2 / a1 with a2 = 0 · S11 = b1 / a1 with a2 = 0</Label>
      <Label x={280} y={182} size={13}>S12 = b1 / a2 with a1 = 0 · S22 = b2 / a2 with a1 = 0</Label>
    </>,
  },
  'dipoles-and-monopoles': {
    title: 'Current on a half-wave dipole and its pattern',
    caption: 'The current is largest at the feed and falls to zero at the tips, close to a half cosine. The pattern is a figure-eight with a half-power beamwidth of about 78° and nulls along the wire. A quarter-wave monopole over a large ground plane has the same upper half-pattern.',
    content: <>
      <path d="M110 30V170" stroke={ink} strokeWidth="5" />
      <circle cx="110" cy="100" r="5" fill={warning} />
      <path d={curve(Array.from({ length: 41 }, (_, i) => { const z = -1 + i / 20; return [110 + 42 * Math.cos(Math.PI * z / 2), 100 + z * 68]; }))}
        fill="none" stroke={primary} strokeWidth="2.5" />
      <Label x={110} y={20} size={13}>λ/2</Label>
      <Label x={176} y={96} anchor="start" size={13}>I(z) = I₀ cos(kz)</Label>
      <Label x={110} y={188} size={12}>Zero current at both tips</Label>
      <path d={curve(dipolePattern)} fill="none" stroke={secondary} strokeWidth="2.5" />
      <path d={curve(halfPowerArc)} fill="none" stroke={warning} strokeWidth="1.5" strokeDasharray="3 2" />
      <Label x={447} y={150} size={12}>HPBW 78°</Label>
      <path d="M430 30V170M356 100H504" stroke={axis} strokeDasharray="2 3" fill="none" />
      <Label x={500} y={92} size={12} anchor="end">Broadside 0°</Label>
      <Label x={440} y={22} size={12} anchor="start">Null on the axis</Label>
      <Label x={430} y={188} size={13}>E-plane field magnitude · D₀ = 2.15 dBi</Label>
    </>,
  },
  'patch-antennas': {
    title: 'A rectangular patch over a ground plane',
    caption: 'The patch is about half a guided wavelength long, so the field under it has opposite signs at the two ends. Fringing field at the two radiating edges adds in the direction normal to the board. An inset feed moves the connection to where the resistance is 50 Ω.',
    content: <>
      <rect x="40" y="40" width="190" height="130" fill="none" stroke={axis} strokeDasharray="4 3" />
      <rect x="76" y="64" width="118" height="82" fill={primary} opacity="0.5" stroke={ink} strokeWidth="2" />
      <path d="M40 105H98" stroke={warning} strokeWidth="5" />
      <Label x={135} y={108} size={13}>Patch</Label>
      <Label x={135} y={58} size={12}>Length L ≈ λg/2</Label>
      <Label x={228} y={108} size={12} anchor="start">Width W</Label>
      <Label x={60} y={92} size={11} anchor="end">Feed</Label>
      <rect x="300" y="132" width="230" height="10" fill={ink} />
      <rect x="300" y="108" width="230" height="24" fill={secondary} opacity="0.28" />
      <rect x="338" y="100" width="154" height="8" fill={primary} stroke={ink} />
      {[338, 492].map(x => <g key={x}>{[-10, 0, 10].map(off => <path key={off} d={`M${x + (x < 400 ? -2 : 2)} 104Q${x + (x < 400 ? -22 : 22) + off / 2} ${96 - Math.abs(off)} ${x + (x < 400 ? -2 : 2) + (x < 400 ? -34 : 34) * (1 - Math.abs(off) / 14)} 124`} fill="none" stroke={blue} strokeWidth="1.6" />)}</g>)}
      <Label x={415} y={96} size={12}>Patch</Label>
      <Label x={415} y={124} size={12}>Substrate, height h</Label>
      <Label x={415} y={158} size={12}>Ground plane</Label>
      <Label x={415} y={186} size={12}>Fringing fields at the two radiating edges</Label>
    </>,
  },
  'from-one-element-to-many': {
    title: 'Path difference between neighbouring elements',
    caption: 'For a distant observer above and to the right, the next element to the right has a path shorter by d sin θ. The shorter path supplies a phase advance kd sin θ with the exp(jωt) convention. Add the feed phase step β to get ψ = kd sin θ + β.',
    content: <>
      <path d="M60 156H500" stroke={axis} strokeWidth="2" />
      {[0, 1, 2, 3].map(n => <g key={n}><circle cx={110 + n * 90} cy="156" r="7" fill={primary} stroke={ink} />
        <Label x={110 + n * 90} y={178} size={12}>n = {n}</Label></g>)}
      {[0, 1, 2, 3].map(n => <Arrow key={n} from={[110 + n * 90, 156]}
        to={[110 + n * 90 + 116 * Math.sin(arrayAngle), 156 - 116 * Math.cos(arrayAngle)]} tone={secondary} width={1.5} />)}
      <path d="M200 156V94" stroke={axis} strokeDasharray="2 3" />
      <path d={`M200 156L${wavefrontPoint.join(' ')}`} stroke={axis} strokeDasharray="4 3" />
      <path d="M110 156H200" stroke={warning} strokeWidth="3" />
      <path d={`M110 156L${wavefrontPoint.join(' ')}`} stroke={warning} strokeWidth="3" />
      <Label x={155} y={173} size={12}>d</Label>
      <Label x={92} y={125} size={12}>d sin θ</Label>
      <path d="M200 105A51 51 0 0 1 226.7 112.5" fill="none" stroke={ink} strokeWidth="1.5" />
      <Label x={213} y={100} size={13}>θ</Label>
      <Label x={300} y={30} size={13}>Broadside is perpendicular to the array line</Label>
    </>,
  },
  'aperture-patterns-and-beamwidth': {
    title: 'A uniform aperture and its far-field pattern',
    caption: 'The far field is the Fourier transform of the field across the aperture. A uniform aperture of width D gives a sinc-shaped field magnitude with first nulls at sin θ = ±λ/D and a first sidelobe 13.3 dB below the peak. A wider aperture gives a narrower beam.',
    content: <>
      <rect x="62" y="64" width="12" height="72" fill={primary} />
      <path d="M90 64H150V136H90" fill="none" stroke={secondary} strokeWidth="2.5" strokeDasharray="6 4" />
      <Label x={68} y={50} size={13}>Aperture, width D</Label>
      <Label x={120} y={160} size={12}>Uniform field</Label>
      <Arrow from={[170, 100]} to={[216, 100]} tone={axis} />
      <path d="M216 160H488" stroke={axis} />
      <path d={curve(sincPoints.filter(([x]) => x >= 216 && x <= 488))} fill="none" stroke={primary} strokeWidth="2.5" />
      <Label x={340} y={44} size={13}>Main beam</Label>
      <Label x={433} y={112} size={12}>First sidelobe</Label>
      <Label x={433} y={127} size={12}>−13.3 dB</Label>
      <Label x={288} y={176} size={12}>sin θ = −λ/D</Label>
      <Label x={392} y={176} size={12}>sin θ = +λ/D</Label>
    </>,
  },
  'reflector-antennas': {
    title: 'A parabolic reflector collimates a feed at its focus',
    caption: 'Rays leaving the feed at the focus reach the aperture plane with equal path length after reflection, so the aperture field has a flat phase. The feed illuminates the dish, and the energy that misses it is spillover.',
    content: <>
      <path d={curve(parabola)} fill="none" stroke={primary} strokeWidth="4" />
      <circle cx="212" cy="105" r="6" fill={warning} stroke={ink} />
      <Label x={212} y={128} size={12}>Feed at the focus F</Label>
      {[-60, -30, 30, 60].map(y => {
        const px = 150 + (y * y) / (4 * 62);
        return <g key={y}>
          <path d={`M212 105L${px} ${105 + y}`} stroke={secondary} strokeWidth="1.4" strokeDasharray="5 3" />
          <Arrow from={[px, 105 + y]} to={[470, 105 + y]} tone={secondary} width={1.4} />
        </g>;
      })}
      <path d="M440 20V190" stroke={axis} strokeDasharray="2 3" />
      <Label x={440} y={14} size={12}>Aperture plane, diameter D</Label>
      <path d="M150 105H212" stroke={ink} strokeWidth="1.5" />
      <Label x={181} y={92} size={12}>f</Label>
      <Label x={300} y={200} size={12}>The focal ratio f/D sets how deeply the dish curves</Label>
    </>,
  },
  'rectangular-waveguide-modes': {
    title: 'TE₁₀ fields in a rectangular waveguide',
    caption: 'In the cross-section (left) the electric field points across the narrow dimension b and is largest at the centre of the wide dimension a. It must be zero at the side walls. In the top view (right) magnetic field loops lie in the plane of the wide wall, and the pattern repeats every guide wavelength.',
    content: <>
      <rect x="50" y="46" width="170" height="86" fill="none" stroke={ink} strokeWidth="3" />
      {Array.from({ length: 9 }, (_, i) => {
        const frac = (i + 1) / 10;
        const half = 38 * Math.sin(Math.PI * frac);
        const x = 50 + 170 * frac;
        return <Arrow key={i} from={[x, 89 + half]} to={[x, 89 - half]} tone={primary} width={2} />;
      })}
      <Label x={135} y={30} size={13}>Cross-section: a × b</Label>
      <Label x={135} y={154} size={12}>E_y ∝ sin(πx/a), zero at x = 0 and x = a</Label>
      <path d="M50 160H220" stroke={axis} />
      <Label x={135} y={176} size={12}>Propagation requires a &gt; λ/2</Label>
      <rect x="280" y="46" width="250" height="86" fill="none" stroke={ink} strokeWidth="3" />
      {[330, 440].map((x, index) => <g key={x}>
        <ellipse cx={x} cy="89" rx="42" ry="22" fill="none" stroke={secondary} strokeWidth="2" strokeDasharray="6 4" />
        <Arrow from={[x + (index ? 9 : -9), 67]} to={[x, 67]} tone={secondary} width={1.5} />
      </g>)}
      <Label x={405} y={30} size={13}>Top view: H loops, one per half guide wavelength</Label>
      <Label x={405} y={154} size={12}>Loops alternate in sense along z</Label>
      <Arrow from={[300, 176]} to={[520, 176]} tone={blue} />
      <Label x={410} y={170} size={12}>Direction z</Label>
    </>,
  },
  'couplers-and-power-dividers': {
    title: 'A Wilkinson power divider',
    caption: 'Two quarter-wave arms of impedance √2·Z₀ split the input equally. The resistor of 2Z₀ between the outputs carries no current when the outputs are equal, but it absorbs the difference when they are not. This gives matched ports and isolation between the outputs at the design frequency.',
    content: <>
      <path d="M40 100H120" stroke={ink} strokeWidth="3" />
      <path d="M120 100V64H330M120 100V136H330" fill="none" stroke={primary} strokeWidth="5" />
      <path d="M330 64H470M330 136H470" stroke={ink} strokeWidth="3" />
      <rect x="318" y="84" width="24" height="32" fill={surface} stroke={warning} strokeWidth="2.5" />
      <path d="M330 64V84M330 116V136" stroke={warning} strokeWidth="2.5" />
      <Label x={230} y={52} size={12}>λ/4, 70.7 Ω</Label>
      <Label x={230} y={160} size={12}>λ/4, 70.7 Ω</Label>
      <Label x={360} y={104} size={12} anchor="start">R = 100 Ω</Label>
      <Label x={50} y={92} size={12}>Port 1</Label>
      <Label x={466} y={54} size={12}>Port 2</Label>
      <Label x={466} y={152} size={12}>Port 3</Label>
      <Label x={280} y={190} size={12}>S21 = S31 = −j/√2 (−3.01 dB), S11 = S22 = S33 = 0, S23 = 0</Label>
    </>,
  },
  'calibration-and-error-correction': {
    title: 'The three error terms of a one-port measurement',
    caption: 'The analyser does not see Γ directly. Part of the source wave leaks straight to the receiver (directivity e00). The path to and from the device scales the reading (tracking e10·e01). The device reflection is re-reflected at the test port (source match e11). Calibration solves for these three terms.',
    content: <>
      {[['a0', 70, 50], ['b0', 70, 150], ['a1', 330, 50], ['b1', 330, 150]].map(([name, x, y]) => <g key={name}>
        <circle cx={x} cy={y} r="14" fill={surface} stroke={primary} strokeWidth="2" />
        <Label x={x} y={y + 5} size={13}>{name}</Label></g>)}
      <Arrow from={[84, 50]} to={[314, 50]} tone={primary} />
      <Label x={200} y={38} size={12}>e10 (to the device)</Label>
      <Arrow from={[316, 150]} to={[86, 150]} tone={primary} />
      <Label x={200} y={168} size={12}>e01 (back to the receiver)</Label>
      <Arrow from={[70, 66]} to={[70, 132]} tone={warning} />
      <Label x={60} y={104} size={12} anchor="end">e00 directivity</Label>
      <Arrow from={[342, 134]} to={[342, 66]} tone={secondary} dash="6 4" />
      <Label x={352} y={104} size={12} anchor="start">e11 source match</Label>
      <Arrow from={[318, 66]} to={[318, 134]} tone={blue} />
      <Label x={306} y={104} size={12} anchor="end">Γ device</Label>
      <Label x={470} y={104} size={12}>measured Γm = b0 / a0</Label>
    </>,
  },
  'meshes-grids-and-resolution': {
    title: 'The Yee grid: staggered electric and magnetic samples',
    caption: 'In a one-dimensional finite-difference time-domain grid, electric samples sit at whole cells and magnetic samples sit half a cell away. Each update uses the neighbouring samples of the other field, one half step apart in time. The cell size Δx must be a small fraction of the wavelength.',
    content: <>
      <path d="M40 90H520" stroke={axis} strokeWidth="2" />
      {Array.from({ length: 8 }, (_, i) => <g key={i}>
        <circle cx={70 + i * 62} cy="90" r="8" fill={primary} stroke={ink} />
        <rect x={70 + i * 62 + 23} y="82" width="16" height="16" fill={secondary} stroke={ink} />
      </g>)}
      <Label x={101} y={64} size={12}>E sample</Label>
      <Label x={164} y={126} size={12}>H sample</Label>
      <path d="M70 140H132" stroke={warning} strokeWidth="2.5" />
      <Label x={101} y={160} size={12}>Δx</Label>
      <Label x={330} y={160} size={12}>Δx ≤ λ/10 at the highest frequency, λ/20 or finer for accuracy</Label>
      <Label x={330} y={184} size={12}>Stability needs c·Δt ≤ Δx in one dimension (Courant number S ≤ 1)</Label>
    </>,
  },
  'receive-noise-and-feed-loss': {
    title: 'Noise referred to the antenna terminals',
    caption: 'Sky and ground noise enter through the antenna. Loss in the line attenuates the sky noise and adds its own thermal noise, and the amplifier adds more. G/T divides antenna gain by the total noise temperature at one reference plane.',
    content: <>
      {[['Antenna', 'G, T_ant', 40], ['Line', 'loss L', 200], ['Low-noise amplifier', 'T_LNA', 360]].map(([name, note, x]) => <g key={name}>
        <rect x={x} y="60" width="130" height="60" rx="8" fill={surface} stroke={primary} strokeWidth="2.5" />
        <Label x={x + 65} y={86} size={13}>{name}</Label><Label x={x + 65} y={106} size={12}>{note}</Label></g>)}
      <Arrow from={[172, 90]} to={[198, 90]} />
      <Arrow from={[332, 90]} to={[358, 90]} />
      <Arrow from={[492, 90]} to={[530, 90]} />
      <path d="M40 150H170" stroke={warning} strokeWidth="2.5" />
      <path d="M40 142V158M170 142V158" stroke={warning} strokeWidth="2.5" />
      <Label x={105} y={178} size={12}>Reference plane: antenna terminals</Label>
      <Label x={330} y={156} size={13}>T_sys = T_ant + (L − 1)T₀ + LT_LNA</Label>
    </>,
  },
};

export default function Illustration({ lesson }) {
  const figure = figures[lesson.id];
  if (!figure) return null;
  return <StaticFigure title={figure.title} caption={figure.caption} viewBox={figure.viewBox ?? '0 0 560 200'}>
    {figure.content}
  </StaticFigure>;
}
