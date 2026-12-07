import React, { useId } from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { color } from '../../components/lab/PlotKit.jsx';

const primary = color.lime;
const secondary = color.teal;
const structure = color.muted;

function sinusoid(from, to, middle, amplitude, period, phase = 0) {
  return Array.from({ length: 81 }, (_, index) => {
    const dx = (to - from) * index / 80;
    const y = middle - amplitude * Math.sin(2 * Math.PI * dx / period + phase);
    return `${index ? 'L' : 'M'}${from + dx} ${y}`;
  }).join(' ');
}

const diagrams = {
  'measure-and-model': {
    title: 'Two ways to estimate the same river depth',
    caption: 'Use water pressure relative to the surrounding air at the submerged probe. Compare the inferred depth with a staff gauge surveyed to the same vertical datum.',
    paths: [
      ['M25 95H338', primary], ['M25 137H235L338 78H380', structure],
      ['M105 123H197L223 134', secondary], ['M298 74V123m0-36h12m-12 9h12m-12 9h12', secondary],
      ['M114 96V122', primary, true], ['M345 79V31h28v48m-30-48h32', structure],
    ],
    labels: [[39, 85, 'Water surface'], [133, 114, 'Pressure probe'], [247, 67, 'Staff gauge'], [323, 20, 'Station mast']],
  },
  'vectors-and-kinematics': {
    title: 'A velocity and its signed components',
    caption: 'The velocity angle is measured anticlockwise from positive horizontal. Each projection inherits the orientation and units of its axis.',
    paths: [
      ['M55 120H343', structure, true], ['M55 120V19', structure, true],
      ['M55 120L247 44', primary, true], ['M55 120H247V44H55', secondary, false, '5 4'],
      ['M108 120A53 53 0 0 0 104 101', secondary],
    ],
    labels: [[347, 125, '+x'], [36, 20, '+y'], [258, 45, 'Velocity'], [121, 112, 'θ'], [137, 143, 'Horizontal component'], [64, 42, 'Vertical component']],
  },
  'forces-and-friction': {
    title: 'External forces on a level-deck crate',
    caption: 'The crate is the system. Vertical forces balance on the level deck. The friction force is drawn opposing the trial pull. Arrow lengths here show direction only.',
    paths: [
      ['M36 111H365M163 110V63H237V110Z', structure],
      ['M200 63V22', primary, true], ['M200 111V143', primary, true],
      ['M237 85H324', secondary, true], ['M163 85H76', secondary, true],
    ],
    labels: [[211, 28, 'Normal'], [210, 147, 'Weight'], [309, 73, 'Pull'], [63, 73, 'Friction'], [181, 92, 'Crate']],
  },
  'impulse-and-collisions': {
    title: 'Two snapshots of the equal-mass elastic limit',
    caption: 'Before contact the left cart travels to the right. In the ideal equal-mass elastic limit, the incoming cart stops and the right cart carries its original momentum and kinetic energy.',
    paths: [
      ['M45 65H367M45 134H367M100 65V36H151V65M211 65V36H262V65M100 134V105H151V134M211 134V105H262V134', structure],
      ['M154 50H193', primary, true], ['M268 119H307', secondary, true],
    ],
    labels: [[46, 26, 'Before contact'], [46, 95, 'After contact'], [273, 55, 'At rest'], [92, 152, 'At rest']],
  },
  'rigid-body-rotation': {
    title: 'The lever arm is perpendicular to the force',
    caption: 'The force acts down through the tip and turns the bracket clockwise about the pin. Measure the horizontal distance to its line of action to obtain the moment arm.',
    paths: [
      ['M72 89L304 46', structure], ['M304 46V108', primary, true],
      ['M72 110V130m232-20v20M72 122H304', secondary],
      ['M304 103V117', structure, false, '4 3'],
    ],
    points: [[72, 89]],
    labels: [[45, 74, 'Pivot'], [311, 74, 'Force'], [114, 145, 'Perpendicular moment arm']],
  },
  'pressure-and-buoyancy': {
    title: 'Depth is measured from the free surface',
    caption: 'The surface pressure is transmitted through the water. The lower probe measures additional pressure from the column above it. A floating body displaces enough water to balance its weight.',
    paths: [
      ['M47 30V135H352V30', structure], ['M47 65H352', primary],
      ['M124 48H200V84H124Z', structure], ['M162 77V19', secondary, true],
      ['M267 65V117', primary, true], ['M275 117H319', secondary],
    ],
    points: [[319, 117]],
    labels: [[50, 55, 'Air pressure'], [173, 24, 'Buoyancy'], [278, 94, 'Depth'], [279, 137, 'Probe']],
  },
  'continuity-and-bernoulli': {
    title: 'Compare area, speed, pressure and elevation at each section',
    caption: 'The downstream section of this contraction is smaller. At the same flow its average speed is higher. Use each centreline elevation and the pressure reference in the energy balance.',
    paths: [
      ['M31 52H143L239 66H369M31 119H143L239 96H369', structure],
      ['M95 46V124M303 61V104', secondary, false, '5 4'],
      ['M52 85H79', primary, true], ['M308 81H361', primary, true],
    ],
    labels: [[63, 34, 'Section 1'], [270, 45, 'Section 2'], [53, 145, 'Larger area'], [261, 127, 'Smaller area']],
  },
  'viscous-flow-and-loads': {
    title: 'The boundary layer thickens downstream',
    caption: 'Velocity is zero at the stationary wall. The dotted curve outlines the growing region where flow remains noticeably slower than the outer stream. Arrow lengths show the local speed qualitatively.',
    paths: [
      ['M38 121H365', structure], ['M38 120C110 108 181 82 351 57', secondary, false, '6 4'],
      ['M116 109h10', primary, true], ['M116 91h38', primary, true], ['M116 70h46', primary, true],
      ['M255 109h7', primary, true], ['M255 91h20', primary, true], ['M255 70h40', primary, true], ['M255 49h46', primary, true],
    ],
    labels: [[245, 31, 'Outer flow'], [50, 145, 'Solid wall'], [204, 145, 'No slip at the wall']],
  },
  'first-law-and-processes': {
    title: 'Two expansion paths start at the same pressure and volume',
    caption: 'A reversible adiabatic expansion falls to a lower pressure than an isothermal expansion to the same volume. Boundary work is the area under the selected curve.',
    paths: [
      ['M53 131H365M53 131V18', structure, true],
      ['M92 38C118 59 186 79 319 87', primary],
      ['M92 38C116 73 185 100 319 109', secondary, false, '6 4'],
      ['M92 38V130M319 109V130', structure, false, '4 4'],
    ],
    labels: [[59, 18, 'Pressure'], [284, 152, 'Volume'], [219, 74, 'Isothermal'], [170, 120, 'Adiabatic']],
  },
  'heat-paths-and-resistance': {
    title: 'Wall layers in series and a bypass in parallel',
    caption: 'The main path carries one heat rate through both resistances. The parallel bypass sees the same temperature difference as the total of the main path.',
    paths: [
      ['M40 85H88l8-12 12 24 12-24 12 24 8-12H198l8-12 12 24 12-24 12 24 8-12H360', primary],
      ['M60 85V42H163l8-12 12 24 12-24 12 24 8-12H342V85', secondary],
    ],
    points: [[60, 85], [342, 85]],
    labels: [[151, 18, 'Fastener bypass'], [69, 120, 'Wall resistance'], [205, 120, 'Surface resistance'], [28, 144, 'Warm face'], [277, 144, 'Cool ambient']],
  },
  'heat-exchangers': {
    title: 'Counterflow pairs opposite inlets and outlets',
    caption: 'A wall separates the streams. Hot-side enthalpy lost equals cold-side enthalpy gained at steady state in the insulated, single-phase model.',
    paths: [
      ['M43 46H360M43 78H360M43 111H360', structure],
      ['M59 61H340', primary, true], ['M340 95H59', secondary, true],
      ['M174 69V88', structure, true], ['M221 69V88', structure, true],
    ],
    labels: [[43, 32, 'Hot inlet'], [290, 32, 'Hot outlet'], [43, 135, 'Cold outlet'], [287, 135, 'Cold inlet']],
  },
  'waves-and-phase': {
    title: 'Two snapshots of a wave moving to the right',
    caption: 'The later snapshot shifts the same pattern to the right. The fixed gauge sees a change in phase as crests and troughs pass.',
    paths: [
      ['M35 55H373M35 116H373M133 24V137', structure, false, '4 4'],
      [sinusoid(36, 371, 55, 16, 110), primary],
      [sinusoid(36, 371, 116, 16, 110, -Math.PI / 2), secondary],
      ['M278 24H339', primary, true],
    ],
    labels: [[55, 28, 'Earlier'], [55, 91, 'Later'], [95, 151, 'Fixed gauge'], [244, 17, 'Travel direction']],
  },
  'interference-and-modes': {
    title: 'First two pressure modes in an ideal open–open duct',
    caption: 'Pressure fluctuations vanish at both ends. The second mode also has a midpoint node. The curves show one instant in the oscillation.',
    paths: [
      ['M52 52H350M52 118H350M52 20V137M350 20V137', structure, false, '5 4'],
      [sinusoid(52, 350, 52, 25, 596), primary],
      [sinusoid(52, 350, 118, 23, 298), secondary],
    ],
    points: [[52, 52], [350, 52], [52, 118], [201, 118], [350, 118]],
    labels: [[65, 22, 'First mode'], [65, 85, 'Second mode'], [169, 149, 'Midpoint node']],
  },
  'fields-light-and-optics': {
    title: 'A ray bends toward the normal entering higher-index glass',
    caption: 'Both angles are measured from the dashed surface normal. Inside glass the ray makes a smaller angle with the normal.',
    paths: [
      ['M43 76H362', structure], ['M199 23V149', structure, false, '5 4'],
      ['M147 24L199 76', primary, true], ['M199 76L232 140', secondary, true],
    ],
    labels: [[61, 29, 'Air'], [61, 127, 'Glass'], [208, 20, 'Normal'], [258, 132, 'Refracted ray']],
  },
  'balance-and-closure': {
    title: 'A control volume can store energy while heat crosses its boundary',
    caption: 'The dashed boundary encloses the tank contents. Inflow and outflow carry mass and energy. A separate heat flow crosses the top surface.',
    paths: [
      ['M112 52H292V123H112Z', structure, false, '6 4'],
      ['M37 88H143', primary, true], ['M261 88H362', secondary, true], ['M203 69V25', secondary, true],
    ],
    labels: [[40, 76, 'Inflow'], [300, 76, 'Outflow'], [217, 28, 'Heat to air'], [150, 107, 'Storage in tank'], [114, 145, 'Control-volume boundary']],
  },
};

export default function Illustration({ lesson }) {
  const marker = useId();
  const diagram = diagrams[lesson.id];
  if (!diagram) return null;
  return <StaticFigure title={diagram.title} caption={diagram.caption} viewBox="0 0 400 160">
    <defs>
      {[primary, secondary, structure].map((tone, index) => <marker key={tone} id={marker + index}
        markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto">
        <path d="M0 0L5 2.5L0 5Z" fill={tone} />
      </marker>)}
    </defs>
    {diagram.paths.map(([d, tone, arrow, dash]) => <path key={d} d={d} fill="none" stroke={tone} strokeWidth="2.3"
      strokeDasharray={dash} markerEnd={arrow ? `url(#${marker}${[primary, secondary, structure].indexOf(tone)})` : undefined} />)}
    {diagram.points?.map(([x, y]) => <circle key={`${x},${y}`} cx={x} cy={y} r="3.8" fill={secondary} />)}
    {diagram.labels.map(([x, y, label]) => <text key={label + x} x={x} y={y} fill="var(--text)" fontSize="13.5">{label}</text>)}
  </StaticFigure>;
}
