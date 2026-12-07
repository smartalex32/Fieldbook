import React, { useId } from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import SpecialistFigure, { hasSpecialistFigure } from './illustrations/specialist.jsx';
import { lessonDiagrams } from './illustrations/lesson-diagrams.js';
import { lessonTraces } from './illustrations/lesson-traces.js';

const ink = 'var(--text)';
const quiet = 'var(--muted)';
const guide = 'var(--line)';
const orange = 'var(--accent)';
const teal = 'var(--green)';

function Label({ x, y, children, color = quiet, anchor = 'middle', size = 18 }) {
  return <text x={x} y={y} fill={color} textAnchor={anchor} fontSize={size}>{children}</text>;
}

function Trace({ d, color = orange, faint = false, width = 3 }) {
  return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round"
               strokeLinejoin="round" strokeDasharray={faint ? '6 7' : undefined} />;
}

function Point({ x, y, color = orange, radius = 5 }) {
  return <circle cx={x} cy={y} r={radius} fill={color} />;
}

function Arrow({ x1, y1, x2, y2, color = orange }) {
  const id = useId();
  return <>
    <defs>
      <marker id={id} markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"
              viewBox="0 0 6 6">
        <path d="M0 0 6 3 0 6Z" fill={color} />
      </marker>
    </defs>
    <path d={`M${x1} ${y1}L${x2} ${y2}`} fill="none" stroke={color} strokeWidth="3"
          markerEnd={`url(#${id})`} />
  </>;
}

function RadarSymbol({ x, y }) {
  return <g transform={`translate(${x} ${y})`}>
    <Trace d="M-20-15 Q-10 12 20 15 M-16 3L10-15 M0 12V33 M-17 33H17" color={ink} />
    <Point x={10} y={-15} color={ink} radius={4} />
  </g>;
}

function Echo({ example = 'reflector' } = {}) {
  const cloud = example === 'cloud';
  const showDistance = example === 'distance';
  return <>
    <Trace d="M52 152H508" color={guide} width={2} />
    <RadarSymbol x={87} y={119} />
    {cloud ? <>
      <path d="M450 128H491C508 128 512 107 497 102C495 87 479 85 470 98C453 91 437 103 442 117Q444 125 450 128Z"
            fill={guide} stroke={ink} strokeWidth="2" />
      <Trace d="M455 136L452 143 M472 136L469 143 M489 136L486 143" color={teal} width={2} />
    </> : <path d="M437 143L448 108 478 92 500 105 508 143Z" fill={guide} stroke={ink} strokeWidth="2" />}
    <Label x={87} y={176} color={ink}>Radar</Label>
    <Label x={473} y={176} color={ink}>{cloud ? 'Rain cloud' : 'Reflector'}</Label>
    <Arrow x1={125} y1={74} x2={444} y2={74} />
    <Arrow x1={435} y1={124} x2={124} y2={124} color={teal} />
    <Label x={280} y={60} color={orange}>{showDistance ? '300 m out' : 'Radio wave travels out'}</Label>
    <Label x={280} y={110} color={teal}>{showDistance ? '300 m back' : 'Echo travels back'}</Label>
  </>;
}

function Chart({ horizontal, vertical, children }) {
  return <>
    <Trace d="M72 36V149H514" color={quiet} width={1.6} />
    <Trace d="M72 112H514 M72 74H514 M182 36V149 M292 36V149 M402 36V149"
           color={guide} width={1.1} />
    <Label x={72} y={25} anchor="start">{vertical}</Label>
    <Label x={514} y={177} anchor="end">{horizontal}</Label>
    {children}
  </>;
}

function TraceChart({ horizontal, vertical, traces, points = [], labels = [] }) {
  return <Chart horizontal={horizontal} vertical={vertical}>
    {traces.map(({ d, ...style }) => <Trace key={d} d={d} {...style} />)}
    {points.map(([x, y, color]) => <Point key={`${x}-${y}`} x={x} y={y} color={color} />)}
    {labels.map(([x, y, label, color]) => <Label key={label} x={x} y={y} color={color}>{label}</Label>)}
  </Chart>;
}

function Flow({ stages, deadline = false }) {
  const step = 480 / stages.length;
  return <>
    {stages.map(([name, detail], index) => {
      const x = 40 + step * index;
      return <g key={name}>
        <rect x={x} y="53" width={step - 19} height="75" rx="8" fill="none"
              stroke={index === 0 ? orange : guide} strokeWidth="2" />
        <Label x={x + (step - 19) / 2} y={83} color={ink}>{name}</Label>
        <Label x={x + (step - 19) / 2} y={107} size={16}>{detail}</Label>
        {index + 1 < stages.length && <Arrow x1={x + step - 17} y1={90} x2={x + step - 4} y2={90} color={quiet} />}
      </g>;
    })}
    {deadline && <>
      <Arrow x1={43} y1={155} x2={494} y2={155} color={teal} />
      <Label x={269} y={178} color={teal}>Time from capture to result</Label>
    </>}
  </>;
}

function Doppler() {
  return <>
    <RadarSymbol x={85} y={101} />
    <path d="M384 133H463L482 113H366Z M395 112L406 90H439L450 112" fill="none" stroke={ink} strokeWidth="2.5" />
    <Trace d="M125 119H361" color={guide} faint />
    <Arrow x1={347} y1={85} x2={173} y2={85} />
    <Arrow x1={426} y1={73} x2={426} y2={37} color={teal} />
    <Label x={258} y={67} color={orange}>Toward the radar</Label>
    <Label x={426} y={24} color={teal}>Across the beam</Label>
    <Label x={85} y={166} color={ink}>Radar</Label>
    <Label x={424} y={166} color={ink}>Boat</Label>
  </>;
}

function ArrayPattern() {
  const elements = [65, 103, 141, 179];
  return <>
    {elements.map((x, index) => <g key={x}>
      <Point x={x} y={138 - index * 14} color={ink} />
      <Trace d={`M${x} ${136 - index * 14}L${x + 131} ${48 - index * 4}`} color={guide} />
    </g>)}
    <Trace d="M180 141L340 26 M203 155L363 40 M226 169L386 54" color={teal} width={2} />
    <Arrow x1={381} y1={110} x2={478} y2={58} />
    <Label x={128} y={167} color={ink}>Array elements</Label>
    <Label x={411} y={133} color={orange}>Beam direction</Label>
  </>;
}

function Propagation() {
  return <>
    <Trace d="M30 153Q280 94 531 153" color={quiet} width={2} />
    <RadarSymbol x={68} y={110} />
    <Arrow x1={105} y1={116} x2={497} y2={59} />
    <Trace d="M105 116L485 122" color={teal} faint width={2} />
    <Trace d="M480 64V142" color={guide} faint width={2} />
    <Label x={368} y={65} color={orange}>Beam center</Label>
    <Label x={279} y={153}>Curved surface</Label>
    <Label x={490} y={103} anchor="start">Height</Label>
  </>;
}

function Weather() {
  return <>
    <circle cx="161" cy="93" r="68" fill="none" stroke={guide} strokeWidth="2" />
    <circle cx="161" cy="93" r="44" fill="none" stroke={guide} strokeWidth="2" />
    <circle cx="161" cy="93" r="22" fill="none" stroke={guide} strokeWidth="2" />
    <path d="M161 93 193 33A68 68 0 0 1 225 72Z" fill={orange} fillOpacity=".2" stroke={orange} strokeWidth="2" />
    <Point x={161} y={93} color={ink} />
    <Point x={200} y={65} color={teal} radius={9} />
    <Trace d="M204 65H292" color={teal} width={2} />
    <Label x={312} y={70} anchor="start" color={teal}>Weather echo</Label>
    <Label x={312} y={108} anchor="start">Distance from center</Label>
    <Label x={312} y={136} anchor="start">Angle around center</Label>
  </>;
}

function Imaging() {
  const positions = [130, 230, 330, 430];
  return <>
    <Arrow x1={91} y1={56} x2={479} y2={56} color={quiet} />
    <Label x={280} y={35}>Path of moving sensor</Label>
    {positions.map(x => <g key={x}>
      <Trace d={`M${x} 56L280 140`} color={teal} width={2} faint />
      <Point x={x} y={56} color={ink} />
    </g>)}
    <Point x={280} y={140} radius={8} />
    <Label x={280} y={172} color={orange}>Same patch of ground</Label>
  </>;
}

function IQ() {
  return <>
    <Arrow x1={130} y1={146} x2={442} y2={146} color={quiet} />
    <Arrow x1={222} y1={166} x2={222} y2={27} color={quiet} />
    <Trace d="M346 55V146 M222 55H346" color={teal} faint width={2} />
    <Arrow x1={222} y1={146} x2={343} y2={57} />
    <Point x={346} y={55} />
    <Label x={456} y={152} anchor="start">I</Label>
    <Label x={207} y={35}>Q</Label>
    <Label x={367} y={49} anchor="start" color={orange}>Signal sample</Label>
  </>;
}

function Scopes() {
  return <>
    <circle cx="161" cy="94" r="63" fill="none" stroke={guide} strokeWidth="2" />
    <circle cx="161" cy="94" r="36" fill="none" stroke={guide} strokeWidth="2" />
    <Trace d="M161 31V157 M98 94H224" color={guide} width={1.5} />
    <Trace d="M161 94L205 63" color={teal} faint width={2} />
    <Point x={200} y={67} />
    <Trace d="M307 46V142H492 M309 138H373L380 70 386 138H487" color={quiet} width={2} />
    <Point x={380} y={70} />
    <Label x={161} y={179} color={ink}>Map view</Label>
    <Label x={400} y={179} color={ink}>Echo versus range</Label>
  </>;
}

function Cfar() {
  const cells = [27, 32, 22, 31, 37, 89, 37, 29, 24, 34, 26];
  return <>
    {cells.map((height, index) => <rect key={index} x={65 + index * 40} y={136 - height}
      width="28" height={height} rx="3" fill={index === 5 ? orange : index === 4 || index === 6 ? guide : teal} />)}
    <Trace d="M55 136H517" color={quiet} width={1.5} />
    <Label x={279} y={34} color={orange}>Cell under test</Label>
    <Label x={139} y={163} color={teal} size={17}>Training cells</Label>
    <Label x={419} y={163} color={teal} size={17}>Training cells</Label>
    <Label x={279} y={171} size={16}>Guard cells beside it</Label>
  </>;
}

function Matching() {
  return <>
    <Trace d="M56 48H461V141H56" color={quiet} width={2} />
    <Trace d="M461 78H484V117H461" color={ink} width={2.5} />
    <Arrow x1={96} y1={78} x2={428} y2={78} />
    <Arrow x1={415} y1={118} x2={96} y2={118} color={teal} />
    <Label x={255} y={68} color={orange}>Incident wave</Label>
    <Label x={255} y={109} color={teal}>Reflected wave</Label>
    <Label x={467} y={172}>Load</Label>
  </>;
}

function Geometry() {
  return <>
    <RadarSymbol x={94} y={114} />
    <RadarSymbol x={470} y={114} />
    <Point x={290} y={45} color={ink} radius={8} />
    <Arrow x1={126} y1={104} x2={275} y2={53} />
    <Arrow x1={306} y1={52} x2={438} y2={103} color={teal} />
    <Trace d="M125 148H440" color={quiet} faint width={2} />
    <Label x={290} y={24} color={ink}>Reflector</Label>
    <Label x={94} y={177}>Transmitter</Label>
    <Label x={470} y={177}>Receiver</Label>
    <Label x={282} y={136}>Direct path</Label>
  </>;
}

const diagrams = {
  range: {
    title: 'Farther reflectors produce weaker echoes',
    caption: 'For the same point reflector in the ideal monostatic radar equation, doubling distance reduces received power to one-sixteenth, a drop of about 12 dB. The bars show relative power on a linear scale. This example omits blockage, attenuation, and distributed-scene effects.',
    draw: () => <Chart horizontal="Range" vertical="Relative echo power">
      <rect x="166" y="58" width="66" height="91" rx="4" fill={orange} />
      <rect x="352" y="143.3125" width="66" height="5.6875" rx="2" fill={teal} />
      <Label x={199} y={52} color={orange}>1</Label>
      <Label x={385} y={135} color={teal}>1/16</Label>
      <Label x={199} y={177}>R</Label>
      <Label x={385} y={177}>2R</Label>
    </Chart>,
  },
  doppler: {
    title: 'The beam sees motion along its own line',
    caption: 'Doppler depends on the part of the boat’s velocity toward or away from the radar. Motion straight across the beam contributes no Doppler. Project the motion arrow onto the line joining sensor and boat. The sign changes when the boat goes from closing to receding under a fixed convention.',
    draw: Doppler,
  },
  array: {
    title: 'Several elements form one beam',
    caption: 'Each array element contributes a wave. Relative phase determines which direction those waves reinforce each other. Compare the center of the brightest lobe with the smaller lobes away from the center. Steering, element spacing and taper can change the shape as well as the pointing.',
    draw: ArrayPattern,
  },
  propagation: {
    title: 'Beam height and surface curvature',
    caption: 'The beam can sit progressively higher above a curved surface. Refraction changes the path and therefore the height sampled at a distance. The ground line and beam center are different curves. A beam occupies a volume around its center, so some parts of a target may be sampled even when the center is above it.',
    draw: Propagation,
  },
  detection: {
    title: 'A threshold turns measurements into decisions',
    caption: 'Measurements above the threshold are reported as detections. Raising the threshold typically rejects more background fluctuations and more weak echoes. The same threshold can give different false-alarm rates as the background distribution changes. Compare peak heights and background before interpreting the crossing as an object.',
    draw: () => <TraceChart horizontal="Measurement index" vertical="Signal strength"
      traces={[{ d: 'M78 125L110 109 139 129 171 114 199 119 230 103 250 44 273 115 302 124 337 100 364 108 395 127 423 118 453 123 484 105 507 121', color: teal },
        { d: 'M74 77H513', faint: true }]}
      labels={[[424, 67, 'Threshold', orange]]} />,
  },
  tracking: {
    title: 'A track estimates a path from scattered measurements',
    caption: 'The dots are individual observations of a drifting buoy. A tracking filter estimates a path, and the dashed segment extends that estimate forward. The solid estimate uses measurement updates, while prediction between or after observations depends on the motion model. An estimate should become less certain when updates stop.',
    draw: () => <TraceChart horizontal="Time" vertical="Along-channel position"
      traces={[{ d: 'M87 133C153 121 207 96 272 83S366 71 409 65', color: teal },
        { d: 'M410 65L503 51', color: teal, faint: true }]}
      points={[[98, 126], [146, 131], [189, 94], [226, 103], [269, 69], [322, 89], [367, 59], [410, 68]]} />,
  },
  weather: {
    title: 'A weather sweep builds a map from many rays',
    caption: 'Each ray points in a known direction, and echo delay places the return in a distance band. Together they give the echo a position on the map. An angular ray is an observation direction and the distance bands are calibrated delay. At a longer distance the same angular increment covers a wider physical interval.',
    draw: Weather,
  },
  imaging: {
    title: 'A moving radar views the same ground from many positions',
    caption: 'Synthetic aperture radar combines phase measurements from multiple sensor positions to focus an image of the ground. Contrast the full flight path with one echo frame. The position and phase at each sample must line up for the selected ground point to add coherently.',
    draw: Imaging,
  },
  iq: {
    title: 'Two coordinates describe one signal sample',
    caption: 'A sample has an in-phase coordinate I and a quadrature coordinate Q. The pair describes its magnitude and phase. The horizontal and vertical axes are measured components of the same signal. A point approaching the origin has weak magnitude, so its measured phase can vary sharply.',
    draw: IQ,
  },
  scopes: {
    title: 'A map and a range trace show different views of one echo',
    caption: 'The map uses direction and distance to place the echo. The range trace uses distance and shows the echo as a peak. In the map, equal distances form rings around the radar. On the range trace they occupy the same horizontal coordinate and need a separate angular measurement to be distinguished.',
    draw: Scopes,
  },
  fmcw: {
    title: 'A delayed sweep produces a beat frequency',
    caption: 'For a stationary reflector, the echo is a delayed version of the outgoing sweep. During their overlap, the frequency difference is proportional to the delay. The chirp slope converts the visible vertical frequency difference to time delay. Motion adds another frequency term, so the same separation can have more than one cause.',
    draw: () => <TraceChart horizontal="Time" vertical="Frequency"
      traces={[{ d: 'M103 135L385 43' }, { d: 'M180 135L462 43', color: teal },
        { d: 'M277 78V103', color: quiet, width: 2 }]}
      labels={[[323, 86, 'Beat', quiet], [179, 83, 'Transmit', orange], [415, 102, 'Echo', teal]]} />,
  },
  cfar: {
    title: 'Nearby cells estimate the local background',
    caption: 'A cell-averaging detector uses the teal training cells to estimate background power. It skips the gray guard cells to reduce contamination by echoes spilling into adjacent cells. The test cell sits at the center. A strong neighbor inside the training window can raise the estimate and hide a weak return in the test cell.',
    draw: Cfar,
  },
  matching: {
    title: 'A mismatch sends part of the wave back along the line',
    caption: 'At a matched load, the reflected voltage is ideally zero. A different load can create a reflected wave that combines with the one traveling toward the load. Incident and reflected voltages add as signed fields. The standing wave describes their relative phase along the line, while reflected power describes a ratio at the chosen reference plane.',
    draw: Matching,
  },
  'range-doppler': {
    title: 'A range–Doppler map displays two measurements',
    caption: 'Delay places each echo along the range axis. Phase change between observations places it along the radial-velocity axis. The zero-velocity line can contain real stationary reflectors or moving reflectors whose motion is transverse to the look. A single cell cannot distinguish those physical cases.',
    draw: () => <TraceChart horizontal="Range" vertical="Radial velocity"
      traces={[{ d: 'M73 94H515', color: quiet, faint: true, width: 1.5 }]}
      points={[[177, 94, quiet], [240, 94, quiet], [362, 58], [439, 119, teal]]}
      labels={[[161, 76, 'Stationary', quiet], [383, 45, 'Moving', orange]]} />,
  },
  pipeline: {
    title: 'Each processing stage adds to the result’s age',
    caption: 'The result published at the end still describes the scene at capture time. Queueing, processing, and display can all add delay. Start timing at the reported acquisition timestamp rather than at the start of processing. The age at delivery includes everything that happened in between.',
    draw: () => <Flow stages={[[ 'Capture', 'Samples' ], [ 'Process', 'Estimates' ], [ 'Publish', 'Result' ]]} deadline />,
  },
  evidence: {
    title: 'More trials can narrow an upper bound',
    caption: 'With zero events observed, more independent trials let you rule out higher event rates at the same confidence level. The bound expresses the uncertainty that remains after the trials. The same count of zero measured events supports a different conclusion in a small and a large experiment. Correlated repeats provide less evidence than truly independent trials.',
    draw: () => <TraceChart horizontal="Number of trials" vertical="Upper rate bound"
      traces={[{ d: 'M86 43C103 90 148 114 224 132S411 144 503 146' }]} />,
  },
  geometry: {
    title: 'Two sensors define a two-leg path',
    caption: 'In bistatic geometry, the signal travels from the transmitter to the reflector and then to the receiver. Echo delay can be compared with the direct path between sensors. With the stations held fixed, all points of equal total path length fall on an ellipse in this plane. The straight baseline is the reference used when reporting excess delay.',
    draw: Geometry,
  },
  ambiguity: {
    title: 'A delay–Doppler diagram shows how two shifts interact',
    caption: 'The bright ridge represents combinations of delay and Doppler that correlate strongly with the reference waveform. A tilted ridge illustrates why one shift can affect the estimate of the other. The ridge is conceptual and its tilt depends on the waveform and sign convention. Reading across it shows why a change in Doppler can move the peak in delay.',
    draw: () => <Chart horizontal="Delay shift" vertical="Doppler shift">
      <g transform="rotate(-20 292 95)">
        <ellipse cx="292" cy="95" rx="147" ry="23" fill={orange} fillOpacity=".12" stroke={orange} strokeWidth="1.5" />
        <ellipse cx="292" cy="95" rx="94" ry="15" fill={orange} fillOpacity=".22" stroke={orange} strokeWidth="1.5" />
        <ellipse cx="292" cy="95" rx="44" ry="8" fill={orange} />
      </g>
    </Chart>,
  },
  gpr: {
    title: 'One buried point can produce an arc in a radargram',
    caption: 'The shortest echo time occurs directly above the buried reflector. Measurements from either side follow longer paths through the ground and return later. A wider arc can result from wave speed and survey geometry, so its width is not a direct image of object size. The coordinate under the apex gives the closest along-line position.',
    draw: () => <TraceChart horizontal="Position along survey line" vertical="Echo time increases down"
      traces={[{ d: 'M82 136C169 91 242 55 293 55S416 91 502 136' }]}
      points={[[293, 55]]} labels={[[292, 83, 'Closest pass', orange]]} />,
  },
  'micro-doppler': {
    title: 'Rotating parts can move toward and away from the sensor',
    caption: 'The surface of a rotating object has changing radial velocity. The excursions above and below the baseline show motion relative to the object’s center. Read vertical excursions as line-of-sight motion, not whole-object speed. The displayed variations repeat with rotation and are easier to interpret with a known observation angle.',
    draw: () => <TraceChart horizontal="Time" vertical="Relative Doppler"
      traces={[{ d: 'M73 94H513', color: quiet, faint: true, width: 1.5 },
        { d: 'M80 94C115 36 151 36 187 94S259 152 295 94 367 36 403 94 475 152 511 94' }]} />,
  },
};

const introductoryDiagrams = {
  'phase-as-a-place-in-a-cycle': {
    title: 'A quarter turn changes the two readings',
    caption: 'Both arrows have the same length. On the left the tip lies to the right of the centre. A quarter turn later, the tip lies above the centre. Sideways and vertical readings together retain both the length and the turn.',
    draw: () => <>
      {[[153, false], [406, true]].map(([x, turned]) => <g key={x}>
        <circle cx={x} cy="84" r="54" stroke={guide} strokeWidth="2" fill="none" />
        <Trace d={`M${x - 63} 84h126M${x} 21v126`} color={quiet} width={1.5} />
        <Arrow x1={x} y1={84} x2={turned ? x : x + 54} y2={turned ? 30 : 84} color={turned ? teal : orange} />
        <Label x={x} y={174}>{turned ? 'Quarter turn' : 'Starting phase'}</Label>
      </g>)}
    </>,
  },
  'two-time-scales-in-an-echo-record': {
    title: 'A row is one pulse and a column is one delay',
    caption: 'Read across the highlighted row to follow samples after a single transmission. Read down the outlined column to revisit the same delay after successive transmissions. Each square holds one sample.',
    draw: () => <>
      <Label x={324} y={24}>Later after each pulse →</Label>
      {[0, 1, 2].map(row => <g key={row}>
        <Label x={136} y={61 + row * 43} anchor="end">Pulse {row + 1}</Label>
        {[0, 1, 2, 3, 4].map(col => <rect key={col} x={162 + col * 66} y={38 + row * 43}
          width="59" height="33" rx="3" fill={row === 1 ? orange : guide} fillOpacity={row === 1 ? '.45' : '.65'}
          stroke={col === 2 ? teal : guide} strokeWidth={col === 2 ? 3 : 1} />)}
      </g>)}
      <Label x={323} y={182} color={teal}>Same delay</Label>
    </>,
  },
  'what-is-radar': {
    title: 'A rain cloud sends back a small part of the radio wave',
    caption: 'The radar supplies the outgoing signal. Raindrops scatter some of the radio wave in different directions, and the receiver records the small part returning to the antenna. The two colored arrows distinguish the strong outgoing transmission from the much weaker measured return. Their lengths are schematic rather than a power scale.',
    draw: () => <Echo example="cloud" />,
  },
  'how-an-echo-measures-distance': {
    title: 'A 300 m range means 600 m of travel',
    caption: 'The echo timer covers 300 m on the way out and 300 m on the way back. Range is half of that total distance. Follow both arrows before applying the factor of two. A timing measurement of this example describes 600 m of travel, and the estimated slant range is 300 m.',
    draw: () => <Echo example="distance" />,
  },
};

function Comparison({ rows }) {
  const top = rows.length === 2 ? 58 : 43;
  return rows.map(([name, input, output], index) => {
    const y = top + index * 49;
    return <g key={name}>
      <rect x="27" y={y - 23} width="506" height="42" rx="7" fill="none" stroke={guide} />
      <Label x={42} y={y + 4} anchor="start" color={ink} size={17}>{name}</Label>
      <Label x={271} y={y + 4} size={17}>{input}</Label>
      <Label x={515} y={y + 4} anchor="end" color={index === 0 ? orange : teal} size={17}>{output}</Label>
    </g>;
  });
}

function LessonDrawing({ drawing }) {
  if (drawing === 'scan-grid') {
    return <>
      {[2, 4].map((count, group) => {
        const size = 96 / count;
        return <g key={count} transform={`translate(${120 + group * 227} 30)`}>
          {Array.from({ length: count ** 2 }, (_, index) => <rect key={index}
            x={index % count * size} y={Math.floor(index / count) * size}
            width={size} height={size} fill="none" stroke={group ? teal : orange} strokeWidth="2" />)}
          <Label x={48} y={128}>{count ** 2} pointings</Label>
        </g>;
      })}
    </>;
  }
  if (drawing === 'coarray') {
    return <>
      <Label x={31} y={55} anchor="start">Contiguous</Label>
      <Label x={31} y={118} anchor="start">With a gap</Label>
      {Array.from({ length: 10 }, (_, index) => {
        const x = 177 + index * 35;
        return <g key={index}>
          <Trace d={`M${x} 36V136`} color={guide} width={1} />
          {index < 8 && <Point x={x} y={50} />}
          {index !== 4 && index !== 5 && <Point x={x} y={113} color={teal} />}
          <Label x={x} y={153} size={15}>{index / 2}</Label>
        </g>;
      })}
      <Label x={492} y={176} anchor="end">Position in wavelengths</Label>
    </>;
  }
  const { horizontal, vertical, points = [], ellipses = [], labels = [], paths = [] } = lessonTraces[drawing];
  return <Chart horizontal={horizontal} vertical={vertical}>
    {ellipses.map(([cx, cy, rx, ry]) => <ellipse key={cx} cx={cx} cy={cy} rx={rx} ry={ry}
      stroke={teal} strokeWidth="2.5" fill="none" />)}
    {paths.map((d, index) => <Trace key={d} d={d} color={index ? teal : orange} faint={index > 0} />)}
    {points.map(([x, y]) => <Point key={`${x}-${y}`} x={x} y={y} />)}
    {labels.map(([x, y, label]) => <Label key={label} x={x} y={y} size={15}>{label}</Label>)}
  </Chart>;
}

export default function StaticIllustration({ lesson }) {
  if (hasSpecialistFigure(lesson.id)) return <SpecialistFigure lessonId={lesson.id} />;
  const diagram = lessonDiagrams[lesson.id] ?? introductoryDiagrams[lesson.id] ?? diagrams[lesson.lab];
  if (!diagram) return null;
  const { title, caption, draw: Diagram, rows, stages, drawing } = diagram;

  return (
    <StaticFigure title={title} caption={caption}>
      {Diagram && <Diagram />}
      {rows && <Comparison rows={rows} />}
      {stages && <Flow stages={stages} />}
      {drawing && <LessonDrawing drawing={drawing} />}
    </StaticFigure>
  );
}
