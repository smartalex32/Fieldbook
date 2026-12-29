import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { Arrow, HaloLabel, svgColors } from '../../components/lab/FigureKit.jsx';

const primary = svgColors.primary;
const secondary = svgColors.secondary;
const structure = svgColors.muted;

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
    fills: [['M25 95H308L235 137H25Z', primary], ['M345 31h28v48h-28Z', structure]],
    paths: [
      ['M25 95H338', primary], ['M25 137H235L338 78H380', structure],
      ['M105 123H197L223 134', secondary], ['M298 74V123m0-36h12m-12 9h12m-12 9h12', secondary],
      [[114, 96, 114, 122], primary], ['M345 79V31h28v48m-30-48h32', structure],
    ],
    labels: [[39, 85, 'Water surface'], [133, 114, 'Pressure probe'], [247, 67, 'Staff gauge'], [290, 20, 'Station mast']],
  },
  'vectors-and-kinematics': {
    title: 'A velocity and its signed components',
    caption: 'The velocity angle is measured anticlockwise from positive horizontal. Each projection inherits the orientation and units of its axis.',
    fills: [['M55 120L247 44V120Z', secondary]],
    paths: [
      [[55, 120, 343, 120], structure], [[55, 120, 55, 19], structure],
      [[55, 120, 247, 44], primary], ['M55 120H247V44H55', secondary, '5 4'],
      ['M108 120A53 53 0 0 0 104 101', secondary],
    ],
    labels: [[347, 125, '+x'], [36, 20, '+y'], [258, 45, 'Velocity'], [121, 112, 'θ'], [137, 143, 'Horizontal component'], [64, 42, 'Vertical component']],
  },
  'forces-and-friction': {
    title: 'External forces on a level-deck crate',
    caption: 'Weight acts through the centre of the crate. The deck pushes up at the base and friction there opposes the pull. The vertical forces balance. Arrow lengths here show direction only.',
    fills: [['M163 110V63H237V110Z', primary], ['M36 112H365V122H36Z', structure]],
    paths: [
      ['M36 111H365M163 110V63H237V110Z', structure],
      [[218, 110, 218, 22], primary], [[200, 86.5, 200, 143], primary],
      [[237, 85, 324, 85], secondary], [[163, 110, 76, 110], secondary],
    ],
    labels: [[228, 28, 'Normal'], [210, 147, 'Weight'], [309, 73, 'Pull'], [63, 100, 'Friction'], [168, 55, 'Crate']],
  },
  'impulse-and-collisions': {
    title: 'Two snapshots of the equal-mass elastic limit',
    caption: 'Before contact the left cart travels to the right. In the ideal equal-mass elastic limit, the incoming cart stops and the right cart carries its original momentum and kinetic energy.',
    fills: [['M100 65V36H151V65ZM100 134V105H151V134Z', primary], ['M211 65V36H262V65ZM211 134V105H262V134Z', secondary]],
    paths: [
      ['M45 65H367M45 134H367M100 65V36H151V65M211 65V36H262V65M100 134V105H151V134M211 134V105H262V134', structure],
      [[154, 50, 193, 50], primary], [[268, 119, 307, 119], secondary],
    ],
    points: [[110, 65], [141, 65], [221, 65], [252, 65], [110, 134], [141, 134], [221, 134], [252, 134]],
    labels: [[46, 26, 'Before contact'], [46, 95, 'After contact'], [273, 55, 'At rest'], [92, 152, 'At rest']],
  },
  'rigid-body-rotation': {
    title: 'The lever arm is perpendicular to the force',
    caption: 'The force acts down through the tip and turns the bracket clockwise about the pin. Measure the horizontal distance to its line of action to obtain the moment arm.',
    fills: [['M70 83L304 40L306 52L74 95Z', primary]],
    paths: [
      ['M72 89L304 46', structure], [[304, 46, 304, 108], primary],
      ['M72 110V130m232-20v20M72 122H304', secondary],
      ['M304 103V117', structure, '4 3'],
    ],
    points: [[72, 89]],
    labels: [[45, 74, 'Pivot'], [311, 74, 'Force'], [115, 147, 'Moment arm']],
  },
  'pressure-and-buoyancy': {
    title: 'Depth is measured from the free surface',
    caption: 'The surface pressure is transmitted through the water. The lower probe measures additional pressure from the column above it. A floating body displaces enough water to balance its weight.',
    fills: [['M47 65H352V135H47Z', primary], ['M124 48H200V84H124Z', secondary]],
    paths: [
      ['M47 30V135H352V30', structure], ['M47 65H352', primary],
      ['M124 48H200V84H124Z', structure], [[162, 77, 162, 19], secondary],
      [[267, 65, 267, 117], primary], ['M275 117H319', secondary],
    ],
    points: [[319, 117]],
    labels: [[49, 42, 'Air'], [173, 24, 'Buoyancy'], [278, 94, 'Depth'], [285, 153, 'Probe']],
  },
  'continuity-and-bernoulli': {
    title: 'Compare area, speed, pressure and elevation at each section',
    caption: 'The downstream section of this contraction is smaller. At the same flow its average speed is higher. Use each centreline elevation and the pressure reference in the energy balance.',
    fills: [['M31 52H143L239 66H369V96H239L143 119H31Z', primary]],
    paths: [
      ['M31 52H143L239 66H369M31 119H143L239 96H369', structure],
      ['M95 46V124M303 61V104', secondary, '5 4'],
      [[52, 85, 79, 85], primary], [[308, 81, 361, 81], primary],
    ],
    labels: [[63, 34, 'Section 1'], [270, 45, 'Section 2'], [48, 146, 'Larger area'], [261, 127, 'Smaller area']],
  },
  'viscous-flow-and-loads': {
    title: 'The boundary layer thickens downstream',
    caption: 'Velocity is zero at the stationary wall. The dotted curve outlines the growing region where flow remains noticeably slower than the outer stream. Arrow lengths show the local speed qualitatively.',
    fills: [['M38 120C110 108 181 82 351 57V121H38Z', secondary]],
    paths: [
      ['M38 121H365', structure], ['M38 120C110 108 181 82 351 57', secondary, '6 4'],
      [[116, 109, 126, 109], primary], [[116, 91, 154, 91], primary], [[116, 70, 162, 70], primary],
      [[255, 109, 262, 109], primary], [[255, 91, 275, 91], primary], [[255, 70, 295, 70], primary], [[255, 49, 301, 49], primary],
    ],
    labels: [[245, 31, 'Outer flow'], [50, 145, 'Solid wall'], [204, 145, 'No slip at the wall']],
  },
  'first-law-and-processes': {
    title: 'Two expansion paths start at the same pressure and volume',
    caption: 'A reversible adiabatic expansion falls to a lower pressure than an isothermal expansion to the same volume. Boundary work is the area under the selected curve.',
    fills: [['M92 131V38C116 73 185 100 319 109V131Z', secondary]],
    paths: [
      [[53, 131, 365, 131], structure], [[53, 131, 53, 18], structure],
      ['M92 38C118 59 186 79 319 87', primary],
      ['M92 38C116 73 185 100 319 109', secondary, '6 4'],
      ['M92 38V130M319 109V130', structure, '4 4'],
    ],
    labels: [[59, 18, 'Pressure'], [284, 152, 'Volume'], [235, 61, 'Isothermal'], [170, 122, 'Adiabatic']],
  },
  'heat-paths-and-resistance': {
    title: 'Wall layers in series and a bypass in parallel',
    caption: 'The main path carries one heat rate through both resistances. The parallel bypass sees the same temperature difference as the total of the main path.',
    fills: [['M40 65H150V102H40Z', svgColors.warning], ['M150 65H360V102H150Z', primary]],
    paths: [
      ['M40 85H88l8-12 12 24 12-24 12 24 8-12H198l8-12 12 24 12-24 12 24 8-12H360', primary],
      ['M60 85V42H163l8-12 12 24 12-24 12 24 8-12H342V85', secondary],
    ],
    points: [[60, 85], [342, 85]],
    labels: [[137, 18, 'Fastener bypass'], [64, 120, 'Wall'], [179, 120, 'Surface resistance'], [28, 144, 'Warm face'], [277, 144, 'Cool ambient']],
  },
  'heat-exchangers': {
    title: 'Counterflow pairs opposite inlets and outlets',
    caption: 'A wall separates the streams. Hot-side enthalpy lost equals cold-side enthalpy gained at steady state in the insulated, single-phase model.',
    fills: [['M43 46H360V78H43Z', svgColors.accent], ['M43 78H360V111H43Z', primary]],
    paths: [
      ['M43 46H360M43 78H360M43 111H360', structure],
      [[59, 61, 340, 61], svgColors.accent], [[340, 95, 59, 95], primary],
      [[174, 69, 174, 88], structure], [[221, 69, 221, 88], structure],
    ],
    labels: [[43, 32, 'Hot inlet'], [290, 32, 'Hot outlet'], [43, 135, 'Cold outlet'], [287, 135, 'Cold inlet']],
  },
  'waves-and-phase': {
    title: 'Two snapshots of a wave moving to the right',
    caption: 'The later snapshot shifts the same pattern to the right. The fixed gauge sees a change in phase as crests and troughs pass.',
    paths: [
      ['M35 55H373M35 116H373M133 24V137', structure, '4 4'],
      [sinusoid(36, 371, 55, 16, 110), primary],
      [sinusoid(36, 371, 116, 16, 110, -Math.PI / 2), secondary],
      [[307, 22, 363, 22], primary],
    ],
    points: [[133, 55 - 16 * Math.sin(2 * Math.PI * 97 / 110)], [133, 116 - 16 * Math.sin(2 * Math.PI * 97 / 110 - Math.PI / 2)]],
    labels: [[55, 28, 'Earlier'], [55, 91, 'Later'], [84, 153, 'Fixed gauge'], [176, 27, 'Travel direction']],
  },
  'interference-and-modes': {
    title: 'First two pressure modes in an ideal open–open duct',
    caption: 'Pressure fluctuations vanish at both ends. The second mode also has a midpoint node. The curves show one instant in the oscillation.',
    fills: [['M52 27H350V77H52ZM52 93H350V142H52Z', primary]],
    paths: [
      ['M52 52H350M52 118H350M52 20V137M350 20V137', structure, '5 4'],
      [sinusoid(52, 350, 52, 25, 596), primary],
      [sinusoid(52, 350, 118, 23, 298), secondary],
    ],
    points: [[52, 52], [350, 52], [52, 118], [201, 118], [350, 118]],
    labels: [[65, 22, 'First mode'], [65, 85, 'Second mode'], [169, 149, 'Midpoint node']],
  },
  'fields-light-and-optics': {
    title: 'A ray bends toward the normal entering higher-index glass',
    caption: 'Both angles are measured from the dashed surface normal. Inside glass the ray makes a smaller angle with the normal.',
    fills: [['M43 76H362V149H43Z', secondary]],
    paths: [
      ['M43 76H362', structure], ['M199 23V149', structure, '5 4'],
      [[147, 24, 199, 76], primary], [[199, 76, 232, 140], secondary],
    ],
    labels: [[61, 29, 'Air'], [61, 127, 'Glass'], [208, 20, 'Normal'], [258, 132, 'Refracted ray']],
  },
  'balance-and-closure': {
    title: 'A control volume can store energy while heat crosses its boundary',
    caption: 'The dashed boundary encloses the tank contents. Inflow and outflow carry mass and energy. A separate heat flow crosses the top surface.',
    fills: [['M112 72H292V123H112Z', primary]],
    paths: [
      ['M112 52H292V123H112Z', structure, '6 4'],
      [[37, 88, 143, 88], primary], [[261, 88, 362, 88], secondary], [[203, 69, 203, 25], secondary],
    ],
    labels: [[40, 76, 'Inflow'], [300, 76, 'Outflow'], [217, 28, 'Heat to air'], [143, 109, 'Storage in tank'], [114, 145, 'Control-volume boundary']],
  },
};


export default function Illustration({ lesson }) {
  const diagram = diagrams[lesson.id];
  if (!diagram) return null;
  return <StaticFigure fitPhone title={diagram.title} caption={diagram.caption} viewBox="0 0 400 164">
    {diagram.fills?.map(([d, fill]) => <path key={d} d={d} fill={fill} fillOpacity="0.15" />)}
    {diagram.paths.map(([path, tone, dash]) => {
      if (Array.isArray(path)) {
        const [x1, y1, x2, y2] = path;
        return <Arrow key={path.join(',')} x1={x1} y1={y1} x2={x2} y2={y2} color={tone} width={2.4} head={9} />;
      }
      return <path key={path} d={path} fill="none" stroke={tone} strokeWidth={dash ? 1.6 : 2.2}
        strokeLinejoin="round" strokeLinecap="round" strokeDasharray={dash} />;
    })}
    {diagram.points?.map(([x, y]) => <circle key={x + ',' + y} cx={x} cy={y} r="4.5"
      stroke={svgColors.plot} strokeWidth="1.4" fill={secondary} />)}
    {diagram.labels.map(([x, y, label]) => <HaloLabel key={label + x} x={x} y={y} anchor="start" size={16}>{label}</HaloLabel>)}
  </StaticFigure>;
}
