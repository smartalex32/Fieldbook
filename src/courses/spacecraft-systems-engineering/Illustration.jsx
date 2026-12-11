import React, { useId, useState } from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import './illustration.css';

const ink = 'var(--text)';
const blue = 'var(--chart-blue)';
const teal = 'var(--chart-secondary)';
const green = 'var(--chart-primary)';
const amber = 'var(--chart-warning)';
const violet = 'var(--chart-violet)';
const axis = 'var(--chart-axis)';
const paper = 'var(--plot)';
const paths = [
  ['all', 'All paths'], ['power', 'Electrical power'], ['data', 'Digital data'],
  ['physical', 'Mechanical and thermal'],
];

function Label({ x, y, children, anchor = 'middle', small = false }) {
  return <text x={x} y={y} fill={ink} fontSize={small ? 14 : 17} textAnchor={anchor}>{children}</text>;
}

function Node({ x, y, width, height = 40, children, tone = axis, dash }) {
  return <g>
    <rect x={x} y={y} width={width} height={height} rx="4" fill={paper} stroke={tone} strokeWidth="2" strokeDasharray={dash} />
    <Label x={x + width / 2} y={y + height / 2 + 5} small>{children}</Label>
  </g>;
}

function Arrow({ x1, y1, x2, y2, tone = axis, dash, weight = 2 }) {
  const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
  return <g stroke={tone} strokeWidth={weight} fill="none">
    <line x1={x1} y1={y1} x2={x2} y2={y2} strokeDasharray={dash} />
    <path d="M-8 -4L0 0 -8 4" transform={'translate(' + x2 + ' ' + y2 + ') rotate(' + angle + ')'} />
  </g>;
}

function Matrix({ columns, rows, rowLabels, x = 15, y = 18, rowHeight = 31 }) {
  return <g>
    {[columns.map(column => column.label), ...rows].map((cells, rowIndex) => {
      let left = x;
      return <g key={rowLabels[rowIndex] ?? 'head'}>
        {cells.map((cell, columnIndex) => {
          const { width } = columns[columnIndex];
          const start = left;
          left += width;
          return <g key={columns[columnIndex].label}>
            <rect x={start} y={y + rowIndex * rowHeight} width={width} height={rowHeight}
              fill={rowIndex === 0 || columnIndex === 0 ? 'var(--surface)' : paper} stroke={axis} />
            <Label x={start + width / 2} y={y + rowIndex * rowHeight + rowHeight / 2 + 5} small>{cell}</Label>
          </g>;
        })}
      </g>;
    })}
  </g>;
}

const figures = {
  'mission-architecture-introduction': {
    title: 'Larkspur Concept at a glance',
    caption: 'The synthetic mission places a radiometer in a circular near-polar orbit at 550 km. Its teaching inputs include a 95 kg allocation and 20 Mbit/s while imaging. A bus provides services and downlinks data during supplied ground contacts.',
    box: '0 0 560 240',
    draw: () => <>
      <ellipse cx="111" cy="111" rx="90" ry="73" fill="none" stroke={teal} strokeWidth="2" transform="rotate(-28 111 111)" />
      <circle cx="111" cy="111" r="58" fill="var(--surface)" stroke={blue} strokeWidth="2" />
      <Label x={111} y={115}>Earth</Label>
      <rect x="172" y="56" width="15" height="15" fill={violet} />
      <Arrow x1={171} y1={72} x2={145} y2={98} tone={violet} />
      <Label x={115} y={211}>Circular orbit · 550 km</Label>
      <Node x={233} y={31} width={310} tone={violet}>Radiometer · water colour and temperature</Node>
      <Node x={233} y={94} width={310} tone={teal}>Spacecraft bus · 95 kg total allocation</Node>
      <Node x={233} y={158} width={310} tone={blue}>Ground · supplied contact windows</Node>
      <Arrow x1={389} y1={72} x2={389} y2={93} tone={teal} />
      <Arrow x1={389} y1={135} x2={389} y2={157} tone={blue} dash="5 3" />
    </>,
  },
  'payload-and-bus': {
    title: 'Payload and bus resource paths',
    caption: 'Solid lines carry electrical power. Dashed lines carry digital commands and data. Dotted lines carry load or heat through physical interfaces. The pointing and propulsion systems have their own services and command links.',
    box: '0 0 560 235',
    draw: selected => {
      const power = selected === 'power' ? 4 : 2;
      const data = selected === 'data' ? 4 : 2;
      const physical = selected === 'physical' ? 4 : 2;
      return <>
        <Node x={175} y={12} width={210} height={38} tone={violet}>Scientific radiometer</Node>
        <rect x="14" y="79" width="532" height="130" rx="5" fill="none" stroke={axis} />
        <Label x={30} y={100} anchor="start" small>Bus subsystems</Label>
        <Arrow x1={100} y1={113} x2={201} y2={51} tone={green} weight={power} />
        <Arrow x1={335} y1={51} x2={405} y2={113} tone={blue} dash="6 4" weight={data} />
        <Arrow x1={252} y1={113} x2={249} y2={51} tone={teal} dash="2 4" weight={physical} />
        <Arrow x1={296} y1={51} x2={229} y2={162} tone={teal} dash="2 4" weight={physical} />
        <Arrow x1={461} y1={151} x2={461} y2={162} tone={blue} dash="6 4" weight={data} />
        <Node x={27} y={114} width={144} height={36} tone={green}>Electrical power</Node>
        <Node x={185} y={114} width={146} height={36} tone={teal}>Structure</Node>
        <Node x={350} y={114} width={180} height={36} tone={blue}>Command and data</Node>
        <Node x={27} y={163} width={105} height={31} tone={axis}>Attitude</Node>
        <Node x={142} y={163} width={105} height={31} tone={teal}>Thermal</Node>
        <Node x={257} y={163} width={110} height={31} tone={axis}>Propulsion</Node>
        <Node x={377} y={163} width={153} height={31} tone={blue}>Communications</Node>
        <Label x={279} y={228} small>Solid · Power     Dashed · Data     Dotted · Heat and load</Label>
      </>;
    },
  },
  'functional-architecture-and-modes': {
    title: 'Representative transitions between Larkspur Concept modes',
    caption: 'After separation, detumble and acquire the Sun before scheduling science or downlink. A fault can call for safe mode from any active mode. Return to standby after health and pointing are confirmed.',
    box: '0 0 560 235',
    draw: () => <>
      <Arrow x1={105} y1={41} x2={146} y2={41} />
      <Arrow x1={321} y1={41} x2={381} y2={41} />
      <Arrow x1={393} y1={60} x2={306} y2={113} tone={blue} />
      <Arrow x1={451} y1={60} x2={451} y2={109} tone={blue} />
      <Arrow x1={270} y1={145} x2={270} y2={193} tone={amber} dash="5 3" />
      <Arrow x1={397} y1={144} x2={327} y2={193} tone={amber} dash="5 3" />
      <path d="M351 211H545V42H506" fill="none" stroke={teal} strokeDasharray="4 3" strokeWidth="2" />
      <Arrow x1={518} y1={42} x2={507} y2={42} tone={teal} />
      <Label x={355} y={187} small>fault</Label>
      <Label x={429} y={230} small>recover through standby</Label>
      <Node x={14} y={21} width={91}>Launch</Node>
      <Node x={147} y={21} width={173}>Detumble / acquire Sun</Node>
      <Node x={382} y={21} width={124} tone={teal}>Standby</Node>
      <Node x={201} y={105} width={125} tone={blue}>Imaging</Node>
      <Node x={382} y={105} width={124} tone={blue}>Downlink</Node>
      <Node x={220} y={191} width={132} tone={amber}>Safe mode</Node>
    </>,
  },
  'resource-budgets-introduction': {
    title: 'A mass estimate and reserved headroom',
    caption: 'The 73.3 kg basic estimate plus 10.055 kg of modelled growth is 83.355 kg. The 95 kg allocation leaves 11.645 kg of reserve, above the 9.5 kg policy. The solid, dashed and dash-dot marks identify three different uses of mass.',
    draw: () => <>
      <Label x={50} y={36} anchor="start">95 kg allocation</Label>
      <rect x="50" y="58" width="460" height="43" fill="none" stroke={axis} />
      <rect x="50" y="58" width="355" height="43" fill={blue} fillOpacity="0.23" stroke={blue} />
      <rect x="405" y="58" width="49" height="43" fill={green} fillOpacity="0.19" stroke={green} strokeDasharray="5 3" />
      <line x1="464" x2="464" y1="42" y2="114" stroke={amber} strokeWidth="2" strokeDasharray="8 3 2 3" />
      <Label x={206} y={84}>73.3 kg basic estimate</Label>
      <Label x={429} y={125} small>Growth</Label>
      <Label x={481} y={150} small>Reserve</Label>
      <Label x={280} y={181} small>Dash-dot threshold · required 9.5 kg reserve</Label>
    </>,
  },
  'launch-loads': {
    title: 'Different forms of launch loading',
    caption: 'Illustrative time traces show a slow push, repeated acceleration, fluctuating sound pressure and a rapid separation shock. These sketches compare shapes. The launch provider supplies actual levels, durations and spectra.',
    draw: () => <>
      {[
        ['Quasi-static', 'M25 132Q72 122 128 85', teal],
        ['Vibration', 'M162 108q6 -40 12 0t12 0t12 0t12 0t12 0t12 0t12 0t12 0', blue],
        ['Acoustics', 'M300 108l8 -12 10 28 6 -41 8 50 10 -36 6 10 8 5 8 -38 9 51 10 -24 9 3', violet],
        ['Shock', 'M435 108h28l5 -51 6 84 7 -60 8 47 7 -27 6 13 11 -6h19', amber],
      ].map(([name, wave, tone], index) => <g key={name}>
        <Label x={78 + index * 137} y={33} small>{name}</Label>
        <path d={'M' + (23 + index * 137) + ' 58V149H' + (132 + index * 137)} fill="none" stroke={axis} />
        <path d={wave} fill="none" stroke={tone} strokeWidth="2.2" />
      </g>)}
      <Label x={278} y={177} small>Time → · each panel has its own scale</Label>
    </>,
  },
  'electrical-power-introduction': {
    title: 'Power routes in sunlight and eclipse',
    caption: 'Solid arrows show power through the converter and to the loads. The battery charges from daylight surplus and supplies the bus in eclipse. Branch protection lets essential loads continue after an instrument short.',
    box: '0 0 560 226',
    draw: () => <>
      <Arrow x1={154} y1={48} x2={196} y2={48} tone={green} />
      <Arrow x1={347} y1={48} x2={395} y2={48} tone={green} />
      <Arrow x1={255} y1={70} x2={255} y2={128} tone={green} />
      <Arrow x1={290} y1={128} x2={290} y2={70} tone={blue} dash="6 4" />
      <Arrow x1={468} y1={69} x2={468} y2={128} tone={teal} />
      <Node x={15} y={28} width={139} tone={green}>Solar array</Node>
      <Node x={196} y={28} width={151} tone={teal}>Regulate and switch</Node>
      <Node x={396} y={28} width={147} tone={teal}>Bus and protection</Node>
      <Node x={196} y={130} width={151} tone={blue}>Battery</Node>
      <Node x={396} y={130} width={147} tone={teal}>Spacecraft loads</Node>
      <Label x={199} y={104} small>Charge</Label>
      <Label x={354} y={104} small>Eclipse supply</Label>
      <Label x={280} y={208} small>Input duration × load → energy budget → reserve decision</Label>
    </>,
  },
  'sunlight-and-eclipse': {
    title: 'Circular orbit through an ideal cylindrical shadow',
    caption: 'In the zero-beta plane, the orbit passes through the centre of the shadow cross-section. The shaded area is the modelled umbra and the dashed arc marks eclipse. A larger absolute beta angle shortens the arc until the orbit misses it.',
    box: '0 0 560 220',
    draw: () => <>
      <rect x="204" y="49" width="314" height="112" fill={blue} fillOpacity="0.14" stroke={blue} strokeDasharray="4 3" />
      <circle cx="204" cy="105" r="56" fill="var(--surface)" stroke={blue} strokeWidth="2" />
      <circle cx="204" cy="105" r="71" fill="none" stroke={teal} strokeWidth="2.2" />
      <path d="M248 49A71 71 0 0 1 248 161" stroke={amber} strokeWidth="4" strokeDasharray="6 3" fill="none" />
      <Arrow x1={15} y1={80} x2={130} y2={80} tone={green} />
      <Arrow x1={15} y1={131} x2={130} y2={131} tone={green} />
      <Label x={71} y={112} small>Sunlight</Label>
      <Label x={204} y={111}>Earth</Label>
      <Label x={407} y={103}>Cylindrical shadow</Label>
      <Label x={407} y={133} small>Dashed arc · time in eclipse</Label>
      <Label x={281} y={201} small>Orbit plane for β = 0° · dimensions exaggerated</Label>
    </>,
  },
  'thermal-control-introduction': {
    title: 'Five heat paths in a radiative balance',
    caption: 'Direct Sun, reflected sunlight, Earth infrared and electrical dissipation heat the spacecraft. Radiation leaves the radiator. Conduction can move heat inside the spacecraft. Outside, vacuum provides no useful convective cooling.',
    box: '0 0 560 235',
    draw: () => <>
      <Arrow x1={107} y1={43} x2={219} y2={97} tone={green} />
      <Arrow x1={93} y1={161} x2={220} y2={121} tone={green} dash="6 4" />
      <Arrow x1={138} y1={204} x2={243} y2={144} tone={blue} dash="2 3" />
      <Arrow x1={280} y1={46} x2={280} y2={82} tone={violet} />
      <Arrow x1={347} y1={114} x2={482} y2={114} tone={teal} />
      <Node x={220} y={82} width={127} height={62} tone={amber}>Thermal node</Node>
      <Label x={87} y={30}>Direct Sun</Label>
      <Label x={77} y={178} small>Earth albedo</Label>
      <Label x={82} y={222} small>Earth infrared</Label>
      <Label x={281} y={32} small>Internal dissipation</Label>
      <Label x={450} y={92} small>Radiator emission</Label>
      <Label x={420} y={175} small>Vacuum · no convection</Label>
    </>,
  },
  'attitude-control-introduction': {
    title: 'A feedback loop for pointing',
    caption: 'The computer compares estimated attitude with a requested direction. Its command makes the actuator change the body’s motion. New sensor measurements close the loop. An external torque can change the motion between measurements.',
    box: '0 0 560 211',
    draw: () => <>
      <Arrow x1={116} y1={57} x2={149} y2={57} />
      <Arrow x1={257} y1={57} x2={290} y2={57} tone={green} />
      <Arrow x1={402} y1={57} x2={431} y2={57} tone={teal} />
      <Arrow x1={484} y1={79} x2={484} y2={134} tone={blue} dash="6 4" />
      <Arrow x1={430} y1={154} x2={263} y2={154} tone={blue} dash="6 4" />
      <Arrow x1={199} y1={133} x2={199} y2={80} tone={blue} dash="6 4" />
      <Node x={12} y={37} width={104}>Aim request</Node>
      <Node x={150} y={37} width={107} tone={green}>Controller</Node>
      <Node x={291} y={37} width={111} tone={teal}>Actuator</Node>
      <Node x={432} y={37} width={114} tone={teal}>Body motion</Node>
      <Node x={134} y={134} width={129} tone={blue}>Estimate attitude</Node>
      <Node x={432} y={134} width={114} tone={blue}>Sensors</Node>
      <Label x={282} y={193} small>Dashed path · observation feeds the next estimate</Label>
    </>,
  },
  'attitude-sensors': {
    title: 'Pointing sensors by measurement and availability',
    caption: 'Direction sensors can anchor an attitude estimate when reference objects or fields are usable. A gyro tracks rate through a gap and accumulates bias if left uncorrected.',
    box: '0 0 560 213',
    draw: () => <Matrix columns={[
      { label: 'Sensor', width: 116 }, { label: 'Measures', width: 166 }, { label: 'Availability and limits', width: 247 },
    ]} rowLabels={['star', 'sun', 'earth', 'gyro', 'magnetic']} rows={[
      ['Star tracker', 'Pattern of stars', 'Needs a clear, glare-free field'],
      ['Sun sensor', 'Direction to Sun', 'Needs sunlight'],
      ['Earth sensor', 'Direction to Earth', 'Needs a suitable view of Earth'],
      ['Gyroscope', 'Angular rate', 'Short gaps, bias accumulates'],
      ['Magnetometer', 'Local field vector', 'Needs a field model and clean reading'],
    ]} />,
  },
  'flight-computers-and-buses': {
    title: 'An avionics layout with separate traffic paths',
    caption: 'The example separates a protected low-rate control path from high-rate science storage. A common time reference and message definitions connect both paths. The radio can then play back stored science without relying on continuous contact.',
    box: '0 0 560 210',
    draw: () => <>
      <Arrow x1={154} y1={44} x2={207} y2={44} tone={blue} dash="6 4" />
      <Arrow x1={353} y1={44} x2={401} y2={44} tone={blue} dash="6 4" />
      <Arrow x1={154} y1={143} x2={207} y2={143} tone={teal} />
      <Arrow x1={353} y1={143} x2={401} y2={143} tone={teal} />
      <Arrow x1={279} y1={66} x2={279} y2={121} tone={violet} dash="2 3" />
      <Node x={17} y={23} width={137}>Health and attitude</Node>
      <Node x={208} y={23} width={145} tone={blue}>Flight computer</Node>
      <Node x={402} y={23} width={139}>Essential devices</Node>
      <Node x={17} y={122} width={137} tone={teal}>Radiometer</Node>
      <Node x={208} y={122} width={145} tone={teal}>Onboard storage</Node>
      <Node x={402} y={122} width={139} tone={teal}>Science radio</Node>
      <Label x={333} y={98} small>Time reference</Label>
      <Label x={277} y={192} small>Dashed · control traffic     Solid · science data</Label>
    </>,
  },
  'telemetry-telecommand-and-storage': {
    title: 'Consultative Committee for Space Data Systems Space Packet',
    caption: 'The primary header is six bytes. Its three 16-bit words contain identification and flags, sequence control, and packet data length. The packet data field can carry a mission-defined secondary header followed by user data.',
    box: '0 0 560 226',
    draw: () => <>
      <Node x={17} y={25} width={220} height={45} tone={blue}>Primary header · 6 bytes</Node>
      <Node x={239} y={25} width={304} height={45} tone={teal}>Packet data field · variable length</Node>
      <path d="M17 74v22h526v-9M237 74l306 22" fill="none" stroke={axis} strokeDasharray="4 3" />
      <Node x={17} y={105} width={173} height={40} tone={blue}>Identification · 16 bits</Node>
      <Node x={193} y={105} width={173} height={40} tone={blue}>Sequence · 16 bits</Node>
      <Node x={370} y={105} width={173} height={40} tone={blue}>Data length · 16 bits</Node>
      <Label x={103} y={166} small>Version, type, flag, ID</Label>
      <Label x={279} y={166} small>Flags and count</Label>
      <Label x={456} y={166} small>Data octets minus one</Label>
      <Label x={280} y={210} small>Header expands below · top blocks are schematic</Label>
    </>,
  },
  'propulsion-technology-comparison': {
    title: 'Civilian propulsion system comparisons',
    caption: 'These are qualitative system tendencies. Confirm usable thrust duration, installed mass, available bus power and the mission’s integration constraints for each candidate.',
    box: '0 0 560 169',
    draw: () => <Matrix columns={[
      { label: 'Class', width: 122 }, { label: 'Propellant use', width: 173 }, { label: 'System trade', width: 234 },
    ]} rowLabels={['cold', 'mono', 'electric']} rows={[
      ['Cold gas', 'Lower specific impulse', 'Simple, generally modest impulse'],
      ['Monopropellant', 'Intermediate tendency', 'Shorter pushes, handling burden'],
      ['Electric', 'Higher specific impulse', 'Low thrust, substantial bus power'],
    ]} />,
  },
  'assembly-integration-and-verification': {
    title: 'Preserve the evidence across integration',
    caption: 'Check hardware and interfaces before first power. Record a functional baseline, perform appropriate exposure, then repeat operating and alignment checks. Compare each result with its requirement and configuration.',
    box: '0 0 560 206',
    draw: () => <>
      <Arrow x1={165} y1={48} x2={211} y2={48} />
      <Arrow x1={351} y1={48} x2={398} y2={48} />
      <Arrow x1={469} y1={68} x2={469} y2={117} tone={blue} />
      <Arrow x1={398} y1={139} x2={352} y2={139} tone={blue} />
      <Arrow x1={211} y1={139} x2={166} y2={139} tone={teal} />
      <Node x={24} y={28} width={141}>Inspect assemblies</Node>
      <Node x={211} y={28} width={140}>Integrate interfaces</Node>
      <Node x={398} y={28} width={142} tone={blue}>Record baseline</Node>
      <Node x={398} y={118} width={142} tone={blue}>Expose to test</Node>
      <Node x={211} y={118} width={141} tone={blue}>Repeat checks</Node>
      <Node x={24} y={118} width={142} tone={teal}>Close evidence</Node>
      <Label x={279} y={193} small>Track test article, conditions and result for every step</Label>
    </>,
  },
  'reliability-and-redundancy': {
    title: 'Two radio paths and one shared power dependency',
    caption: 'Success requires the common power path and at least one radio. Under the illustrative independent assumptions, two 90% radios have 99% group reliability. A 95% shared supply lowers the complete path to 94.05%.',
    box: '0 0 560 199',
    draw: () => <>
      <path d="M27 95H61M206 95h39V46h35M245 95v47h35M406 46h50v49h82M406 142h50V95" stroke={teal} strokeWidth="2.2" fill="none" />
      <circle cx="245" cy="95" r="4" fill={teal} />
      <circle cx="456" cy="95" r="4" fill={teal} />
      <Node x={61} y={75} width={145} tone={amber}>Shared supply · 95%</Node>
      <Node x={280} y={26} width={126} tone={blue}>Radio A · 90%</Node>
      <Node x={280} y={122} width={126} tone={blue}>Radio B · 90%</Node>
      <Label x={281} y={188} small>Modelled path survival · 94.05%</Label>
    </>,
  },
  'cubesat-standards-and-architecture': {
    title: 'CubeSat form-factor projections at a common scale',
    caption: 'The outlines show width and length, with depth listed below. Dimensions are the example form factors from the Cal Poly specification. The approved dispenser and launch interface determine allowable size, mass and clearances.',
    box: '0 0 560 246',
    draw: () => <>
      {[
        ['1U', 43, 100, 100, 113.5], ['3U', 141, 100, 100, 340.5],
        ['6U', 246, 100, 226.3, 366], ['12U', 411, 226.3, 226.3, 366],
      ].map(([name, x, width, depth, length]) => <g key={name}>
        <rect x={x} y={174 - length * 0.4} width={width * 0.4} height={length * 0.4}
          fill={blue} fillOpacity="0.14" stroke={blue} strokeWidth="2" />
        <Label x={x + width * 0.2} y={194}>{name}</Label>
        <Label x={x + width * 0.2} y={220} small>{'Depth ' + depth + ' mm'}</Label>
      </g>)}
      <line x1="29" x2="524" y1="174" y2="174" stroke={axis} />
    </>,
  },
  'tracing-subsystem-coupling': {
    title: 'N² matrix for the imaging trade',
    caption: 'Read from the row source or requester to the receiving column. Imaging calls for power, sends heat into the instrument and produces data. Radiator changes can create heater demand, which sends the trade back to power.',
    box: '0 0 560 193',
    draw: () => <Matrix columns={[
      { label: 'From ↓ / to →', width: 113 }, { label: 'Imaging', width: 104 }, { label: 'Power', width: 104 },
      { label: 'Thermal', width: 104 }, { label: 'Data', width: 104 },
    ]} rowLabels={['imaging', 'power', 'thermal', 'data']} rows={[
      ['Imaging', '—', 'Load request', 'Waste heat', 'Science bits'],
      ['Power', 'Mode limit', '—', 'Loss heat', 'Radio supply'],
      ['Thermal', 'Temperature', 'Heater load', '—', ''],
      ['Data', 'Storage limit', 'Radio duty', '', '—'],
    ]} />,
  },
};

function Figure({ entry, selection }) {
  return <div className="spacecraft-figure">
    <StaticFigure title={entry.title} caption={entry.caption} viewBox={entry.box}>
      {entry.draw(selection)}
    </StaticFigure>
  </div>;
}

export default function Illustration({ lesson }) {
  const [path, setPath] = useState('all');
  const pathGroup = useId();
  const entry = figures[lesson.id];
  if (!entry) return null;
  return <>
    {lesson.id === 'payload-and-bus' && <fieldset className="spacecraft-figure-control">
      <legend>Emphasise a bus interface</legend>
      {paths.map(([key, label]) => <label key={key}>
        <input type="radio" name={pathGroup} value={key} checked={path === key} onChange={() => setPath(key)} />
        {label}
      </label>)}
    </fieldset>}
    <Figure entry={entry} selection={path} />
  </>;
}
