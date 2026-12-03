import React from 'react';
import StaticFigure from '../../../components/StaticFigure.jsx';

const primary = 'var(--accent)';
const secondary = 'var(--green)';
const muted = 'var(--muted)';
const line = 'var(--line-strong)';
const ink = 'var(--text)';

function Text({ x, y, color = muted, size = 18, anchor = 'middle', children }) {
  return <text x={x} y={y} fill={color} fontSize={size} textAnchor={anchor}>{children}</text>;
}

function Path({ d, color = primary, dashed }) {
  return <path d={d} fill="none" stroke={color} strokeWidth="2.5"
    strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dashed ? '6 6' : undefined} />;
}

function Sequence({ steps, linked = true }) {
  return steps.map(([title, detail], index) => {
    const x = 17 + index * 181;
    return (
      <g key={title}>
        <rect x={x} y="47" width="163" height="96" rx="9" fill="none" stroke={index === 1 ? primary : line} strokeWidth="1.5" />
        <Text x={x + 81} y={83} color={ink}>{title}</Text>
        <Text x={x + 81} y={112} size={16}>{detail}</Text>
        {linked && index < steps.length - 1 && <Text x={x + 172} y={101} color={secondary}>→</Text>}
      </g>
    );
  });
}

function Paths({ paths, labels, points = [] }) {
  return (
    <>
      {paths.map(([d, color, dashed]) => <Path key={d} d={d} color={color} dashed={dashed} />)}
      {points.map(([x, y, color = primary]) => <circle key={x + '-' + y} cx={x} cy={y} r="5.5" fill={color} />)}
      {labels.map(([x, y, text, color]) => <Text key={text} x={x} y={y} color={color}>{text}</Text>)}
    </>
  );
}

const figures = {
  'waveguide-modes-and-rf-devices': {
    title: 'The rectangular cross-section sets which field patterns fit',
    caption: 'The dominant TE₁₀ mode has one half-wave variation across the broad wall and no variation across the short wall. TE₂₀ has two lobes with opposite electric field directions. The additional variation raises its cutoff frequency.',
    draw: () => <>
      {[{ x: 36, mode: 'TE₁₀', arrows: ['↑', '⇧', '↑'] }, { x: 304, mode: 'TE₂₀', arrows: ['↑', '↑', '↓', '↓'] }].map(({ x, mode, arrows }) =>
        <g key={mode}>
          <rect x={x} y="45" width="220" height="84" fill="none" stroke={line} strokeWidth="2" />
          {arrows.map((arrow, index) => (
            <Text key={index} x={x + 220 * (index + 1) / (arrows.length + 1)} y={101} size={38}
              color={arrow === '↓' ? secondary : primary}>{arrow}</Text>
          ))}
          <Text x={x + 110} y={164} color={ink}>{mode}</Text>
        </g>
      )}
    </>,
  },
  'reflector-shaping-and-radomes': {
    title: 'Equal path lengths yield an aligned aperture phase',
    caption: 'Three rays leave the feed, strike different parts of the reflector, and reach the illustrated aperture plane with equal optical path in the ideal geometry. A radome farther in the path can shift their relative phases and tilt the wavefront.',
    draw: () => <Paths paths={[
      ['M250 32Q74 94 250 156', line],
      ['M173 94L188.5 60H452 M173 94H162H452 M173 94L188.5 128H452', primary],
      ['M408 30V154', secondary, true],
      ['M454 36Q497 95 454 150', muted],
    ]} points={[[173, 94, secondary]]} labels={[[151, 178, 'Reflector'], [213, 89, 'Feed'], [394, 178, 'Phase plane'], [497, 164, 'Radome']]} />,
  },
  'low-power-radar-metrology-lab': {
    title: 'Calibrate delay and level before introducing reflector uncertainty',
    caption: 'An electrical reference checks timing and amplitude through known connectors. A reflector at an independently measured distance then checks the full measurement. Comparing both results separates internal delay from propagation and alignment.',
    draw: () => <Sequence steps={[[ 'Reference plane', 'Known connector' ], [ 'Electrical check', 'Delay and level' ], [ 'Reflector check', 'Range and speed' ]]} />,
  },
  'moving-platform-clutter': {
    title: 'The same stationary ground has different projections',
    caption: 'For these horizontal looks, stationary terrain ahead appears to approach the aircraft, terrain directly across has zero radial speed, and terrain behind appears to recede. The clutter band couples viewing angle to Doppler even when the Earth surface is fixed.',
    draw: () => <Paths paths={[
      ['M58 54H503', line, true], ['M273 54H409', secondary], ['M397 46L409 54 397 62', secondary],
      ['M273 54L114 136 M273 54V136 M273 54L435 136', primary],
    ]} points={[[273, 54, secondary], [114, 136], [273, 136], [435, 136]]}
    labels={[[369, 33, 'Flight direction', secondary], [114, 169, 'Receding'], [273, 169, 'Zero radial'], [435, 169, 'Closing']]} />,
  },
  'spectrum-coordination-and-scheduling': {
    title: 'A shared-spectrum schedule can leave holes in the observation',
    caption: 'Each box is one possible observation. The shaded boxes are unusable in this example. Count the remaining dwells and check where they occur before judging whether the complete product still meets its requirements.',
    draw: () => <>
      <Text x={280} y={42} color={ink}>One planned observation cycle</Text>
      {[true, false, true, true, false, false, true, true].map((available, index) => (
        <g key={index}>
          <rect x={35 + index * 62} y="67" width="50" height="44" rx="4" fill={available ? secondary : line}
            fillOpacity={available ? 0.2 : 0.45} stroke={available ? secondary : muted} />
          <Text x={60 + index * 62} y={96} color={ink}>{available ? '✓' : '×'}</Text>
        </g>
      ))}
      <Text x={280} y={152}>5 valid dwells out of 8 planned</Text>
    </>,
  },
  'weather-radar-hydrology': {
    title: 'A tilt can sample different precipitation at different distances',
    caption: 'The lowest ray starts near the ground and can rise into a melting layer farther from the radar. Higher tilts add vertical context. Bright-band correction, beam quality, and gauge comparisons belong between the scan and the final accumulation.',
    draw: () => <Paths paths={[
      ['M56 151H519', line],
      ['M72 136Q231 130 518 78 M72 136Q264 93 518 33', primary],
      ['M72 105H518 M72 81H518', secondary, true],
    ]} points={[[72, 136], [502, 82, secondary]]}
    labels={[[84, 177, 'Radar'], [322, 73, 'Melting layer', secondary], [445, 148, 'Surface below beam']]} />,
  },
  'hf-ocean-current-radar': {
    title: 'Two coastal radials constrain a current vector',
    caption: 'Stations A and B each observe a projection of water motion along a ray. When the rays cross at a useful angle, combining the radial measurements constrains both horizontal components.',
    draw: () => <Paths paths={[
      ['M39 134Q151 163 280 142T522 137', line],
      ['M129 135L285 63M438 135L285 63', primary, true],
      ['M285 63L354 30M341 29L354 30 346 42', secondary],
    ]} points={[[129, 135], [438, 135], [285, 63, secondary]]}
    labels={[[130, 174, 'Station A'], [438, 174, 'Station B'], [414, 32, 'Current vector', secondary], [285, 93, 'Common cell']]} />,
  },
  'atmospheric-research-radars': {
    title: 'A vertical profile and tilted beams observe different projections',
    caption: 'A wind profiler combines tilted looks to infer horizontal wind. A zenith cloud radar follows particles directly overhead. RASS supplies a separate acoustic disturbance whose measured speed supports a temperature retrieval.',
    draw: () => <Paths paths={[
      ['M46 150H516', line], ['M240 145L121 53 M240 145V32 M240 145L358 53', primary],
      ['M221 108H264 M212 81H275 M199 54H289', secondary, true],
      ['M354 115Q370 102 386 115T418 115T450 115', secondary],
    ]} points={[[240, 145]]}
    labels={[[99, 39, 'Tilted look'], [243, 20, 'Zenith'], [411, 143, 'RASS sound', secondary], [244, 177, 'Profiler site']]} />,
  },
  'planetary-delay-doppler-radar': {
    title: 'A single echo cell can combine several surface points',
    caption: 'Each cell groups observations by delay and Doppler. Two points that share a path length and projected velocity can overlap in this grid. Additional rotational views provide constraints for a shape model.',
    draw: () => <Paths paths={[
      ['M67 36V154H511', muted], ['M67 75H510 M67 115H510 M177 36V154 M287 36V154 M397 36V154', line],
      ['M261 92H313 M287 66V118', primary, true],
    ]} points={[[287, 92], [289, 94, secondary]]}
    labels={[[116, 26, 'Echo delay'], [440, 176, 'Doppler frequency'], [392, 83, 'Shared cell', primary]]} />,
  },
  'airport-weather-and-surface-radar': {
    title: 'Three airport instruments observe three different phenomena',
    caption: 'Terminal weather radar measures precipitation and radial motion near the airport. Surface surveillance fuses evidence about moving vehicles and aircraft. Avian radar supports a separate wildlife monitoring program.',
    draw: () => <Sequence linked={false} steps={[[ 'TDWR', 'Low-level winds' ], [ 'ASDE-X', 'Surface tracks' ], [ 'Avian radar', 'Bird movement' ]]} />,
  },
  'marine-arpa-relative-motion': {
    title: 'CPA is the minimum separation along a predicted relative path',
    caption: 'Own ship is at the origin of this relative view. Project the other vessel along its current estimated velocity. The nearest point on that future path gives closest approach and the travel time to it gives TCPA.',
    draw: () => <Paths paths={[
      ['M68 62H469', primary], ['M78 53L68 62 78 71', primary],
      ['M257 62V141', secondary, true], ['M257 75H270V62', line],
    ]} points={[[257, 141, secondary], [431, 62], [257, 62, secondary]]}
    labels={[[430, 41, 'Other ship now'], [258, 174, 'Own ship'], [302, 111, 'CPA', secondary], [137, 44, 'Relative path']]} />,
  },
  'automotive-mimo-and-perception': {
    title: 'Sequential transmitters sample a moving reflector at two times',
    caption: 'In time-division MIMO, TX 2 observes the reflector later than TX 1. The receive phase in the second slot includes the motion accumulated between slots. Correct for it before comparing virtual antenna phases for angle.',
    draw: () => <Paths paths={[
      ['M58 146H498', line], ['M92 124L237 53V124 M290 124L435 53V124', primary],
      ['M93 136H289', secondary], ['M103 129L93 136 103 143 M279 129L289 136 279 143', secondary],
    ]} labels={[[166, 45, 'TX 1 sweep'], [368, 45, 'TX 2 sweep'], [191, 175, 'Time between slots', secondary], [468, 175, 'Time']]} />,
  },
  'mmwave-presence-and-privacy': {
    title: 'Small displacement rotates the returned phase',
    caption: 'The two arrows show the same range cell at different instants. Motion along the line of sight changes phase even if the plot does not move to another range bin. An occupancy product can discard the raw trace after deriving its authorized output.',
    draw: () => <Paths paths={[
      ['M45 95H281 M157 29V162', line],
      ['M157 95L255 95 M245 89L255 95 245 101', primary],
      ['M157 95L208 40 M195 45L208 40 204 54', secondary],
      ['M210 95Q212 74 186 64', secondary, true],
    ]} points={[[157, 95]]}
    labels={[[389, 65, 'Same range bin'], [389, 96, 'Different phase', secondary], [389, 128, 'Small motion'], [278, 116, 'I'], [141, 30, 'Q']]} />,
  },
  'spaceborne-sar-polarimetry-products': {
    title: 'SAR products branch according to whether phase is needed',
    caption: 'Focusing produces a complex image. Retained phase supports interferometry or calibrated polarimetric comparisons. Detection preserves intensity, which can be projected and radiometrically normalized for other mapping tasks.',
    draw: () => <>
      <Sequence steps={[[ 'Raw samples', 'Position and time' ], [ 'Complex SLC', 'Amplitude + phase' ], [ 'Detected image', 'Amplitude only' ]]} />
      <Text x={280} y={168} color={secondary}>Keep phase for InSAR</Text>
      <Text x={463} y={168} color={secondary}>Normalize for RTC</Text>
    </>,
  },
  'insar-phase-and-deformation': {
    title: 'One full phase wrap corresponds to half a wavelength of displacement',
    caption: 'The plotted phase repeats as displacement grows. The continuous ramp represents one possible unwrapped history. Recovering that history requires an appropriate reference and sufficient agreement between nearby observations.',
    draw: () => <Paths paths={[
      ['M69 31V152H517', muted], ['M73 115H517 M73 77H517', line],
      ['M74 127L471 34', secondary], ['M74 127L198 98 M198 133L340 100 M340 135L483 102', primary],
    ]} labels={[[108, 22, 'Phase'], [454, 171, 'Displacement'], [306, 44, 'Continuous', secondary], [276, 143, 'Wrapped', primary]]} />,
  },
  'gpr-infrastructure-survey': {
    title: 'The survey grid fixes the position of reflection anomalies',
    caption: 'Parallel survey lines cover the deck. Crossing lines can verify the orientation of a reflector and tie the radargram to a surveyed location. Ground truth calibration ties the vertical scale to measured depths.',
    draw: () => <Paths paths={[
      ['M56 38H508V151H56Z', muted],
      ['M67 62H497 M67 88H497 M67 114H497 M67 140H497', primary],
      ['M161 40V149 M337 40V149', secondary, true],
      ['M248 52L299 141', line],
    ]} points={[[268, 88]]} labels={[[149, 23, 'Cross-line', secondary], [403, 23, 'Survey lines', primary], [273, 177, 'Deck coordinates']]} />,
  },
  'civilian-passive-bistatic-radar': {
    title: 'Subtract the reference baseline from the reflected path',
    caption: 'The direct signal travels from transmitter to receiver along the baseline. The reflected signal takes a longer two-leg route. Positions along the dashed ellipse share the same sum of distances to the stations.',
    draw: () => <Paths paths={[
      ['M124 106A157 73 0 1 0 438 106A157 73 0 1 0 124 106', line, true],
      ['M142 106H420', secondary], ['M142 106L281 33 420 106', primary],
    ]} points={[[142, 106, secondary], [420, 106, secondary], [281, 33]]}
    labels={[[142, 144, 'Broadcast'], [420, 144, 'Receiver'], [281, 21, 'Reflector'], [281, 128, 'Direct path', secondary]]} />,
  },
  'civil-radar-instrument-case-studies': {
    title: 'Three civil systems advanced different measurement capabilities',
    caption: 'Union City linked Doppler data to field evidence, Seasat paired three types of ocean radar measurement, and TDWR applied timely low-level wind observations to terminal safety. Compare the measurement requirement before comparing instruments.',
    draw: () => <Sequence steps={[[ 'Union City', 'Velocity evidence' ], [ 'Seasat', 'Ocean observables' ], [ 'TDWR', 'Terminal wind shear' ]]} />,
  },
};

export default function SpecialistFigure({ lessonId }) {
  const figure = figures[lessonId];
  if (!figure) return null;
  const { title, caption, draw: Diagram } = figure;
  return <StaticFigure title={title} caption={caption}><Diagram /></StaticFigure>;
}

export const hasSpecialistFigure = lessonId => Object.hasOwn(figures, lessonId);
