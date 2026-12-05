import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

const ink = 'var(--text)';
const wire = 'var(--muted)';
const accent = 'var(--accent)';
const green = 'var(--green)';

function Label({ x, y, children, fill = ink }) {
  return <text x={x} y={y} fill={fill} fontSize="17" fontFamily="var(--sans)" textAnchor="middle">{children}</text>;
}

function Box({ x, y, width = 108, lines, stroke = wire }) {
  return <g>
    <rect x={x - width / 2} y={y - 26} width={width} height="52" rx="6" fill="var(--plot)" stroke={stroke} strokeWidth="2" />
    {lines.map((line, index) => <Label key={line} x={x} y={y + 6 + 18 * (index - (lines.length - 1) / 2)}>{line}</Label>)}
  </g>;
}

function Wires({ children, stroke = wire, dash }) {
  return <g fill="none" stroke={stroke} strokeWidth="2.2" strokeDasharray={dash} strokeLinecap="round" strokeLinejoin="round">{children}</g>;
}

function Bus({ x, y }) {
  return <path d={`M` + x + ' ' + (y - 22) + 'v44'} stroke={accent} strokeWidth="5" />;
}

function Ground({ x, y }) {
  return <path d={`M` + (x - 12) + ' ' + y + 'h24m-20 5h16m-12 5h8'} />;
}

const diagrams = {
  'grid-architecture': {
    title: 'Cedar’s simplified one-line',
    caption: 'The path passes from generator bus through an idealised step-up, a transmission circuit and a step-down to the feeder. The feeder branches to the load and a local resource. Voltage labels are illustrative.',
    draw: () => <>
      <Wires><path d="M65 82H497 M443 82V146H497" /></Wires>
      <circle cx="58" cy="82" r="22" fill="var(--plot)" stroke={accent} strokeWidth="2" />
      <Wires stroke={accent}><path d="M44 82q7 -13 14 0t14 0" /></Wires>
      <Bus x={113} y={82} /><Bus x={224} y={82} /><Bus x={415} y={82} />
      {[163, 183, 348, 368].map(x => <circle key={x} cx={x} cy="82" r="16" fill="var(--plot)" fillOpacity=".85" stroke={wire} strokeWidth="2" />)}
      <Box x={495} y={82} width={95} lines={['Workshop']} />
      <Box x={495} y={146} width={95} lines={['Local unit']} stroke={green} />
      <Label x={61} y={126}>Generator</Label><Label x={173} y={50}>Step-up</Label>
      <Label x={277} y={50}>Transmission</Label><Label x={355} y={124}>Step-down</Label>
      <Label x={231} y={119}>66 kV</Label><Label x={420} y={50}>10 kV feeder</Label>
    </>,
  },
  'three-phase': {
    title: 'Phase and line terminals',
    caption: 'Wye branches share a neutral point. Delta branches meet at the line terminals and have no neutral point. Each branch represents one phase load.',
    draw: () => <>
      <Wires stroke={accent}><path d="M125 48L125 98 64 147M125 98l61 49m-61-49h-77" /></Wires>
      <Wires stroke={green}><path d="M413 48l-65 99h130z" /></Wires>
      <circle cx="125" cy="98" r="5" fill={accent} />
      <Label x={125} y={34}>a</Label><Label x={55} y={166}>b</Label><Label x={193} y={166}>c</Label>
      <Label x={34} y={103}>N</Label><Label x={238} y={103}>Wye</Label>
      <Label x={413} y={34}>a</Label><Label x={340} y={166}>b</Label><Label x={488} y={166}>c</Label>
      <Label x={413} y={111}>Delta</Label>
    </>,
  },
  'per-unit': {
    title: 'One power base, two voltage zones',
    caption: 'A 25:1 nominal voltage ratio carries 10 kV and 0.4 kV base voltages at the same 1 MVA power base. Each side has its own base impedance.',
    draw: () => <>
      <Wires><path d="M145 101H415" /></Wires>
      <Box x={121} y={101} width={145} lines={['10 kV base', '100 Ω base']} stroke={accent} />
      <Box x={439} y={101} width={145} lines={['0.4 kV base', '0.16 Ω base']} stroke={green} />
      <Box x={280} y={101} lines={['25:1 ratio']} />
      <Label x={280} y={42}>1 MVA common power base</Label>
      <Label x={280} y={155}>1:1 nominal in per unit</Label>
    </>,
  },
  'electric-machines': {
    title: 'Steady synchronous generator equivalent',
    caption: 'Current leaves the internal source E through series synchronous reactance to the terminal bus V. Generator current convention makes the internal voltage equal to the terminal voltage plus the series drop.',
    draw: () => <>
      <Wires><path d="M100 82H186q10-26 22 0q12-26 24 0q12-26 24 0q12-26 24 0H453" /></Wires>
      <circle cx="100" cy="82" r="26" fill="var(--plot)" stroke={accent} strokeWidth="2" />
      <Wires stroke={accent}><path d="M82 82q9-12 18 0t18 0M317 64h55l-9-6m9 6-9 6" /></Wires>
      <Bus x={453} y={82} />
      <Label x={100} y={130}>Internal E</Label><Label x={235} y={124}>Reactance Xₛ</Label>
      <Label x={346} y={47}>Current I</Label><Label x={453} y={130}>Terminal V</Label>
    </>,
  },
  'power-transformers': {
    title: 'A transformer equivalent for steady studies',
    caption: 'A magnetising and core-loss shunt is on the input side of the simplified equivalent. The winding series impedance and ideal ratio model different terminal effects.',
    draw: () => <>
      <Wires>
        <path d="M55 68H368V89M55 144H368V124M161 68V144 M435 89V68H505M435 124V144H505" />
        <path d="M368 89q-17 6 0 12q-17 6 0 12q-17 5.5 0 11M435 89q17 6 0 12q17 6 0 12q17 5.5 0 11M395 89v35m12-35v35" />
      </Wires>
      <Bus x={58} y={68} /><Bus x={505} y={68} />
      <Box x={161} y={105} width={119} lines={['Magnetising', 'and core loss']} stroke={green} />
      <Box x={270} y={68} width={94} lines={['Series Z']} />
      <Label x={402} y={53} fill={accent}>Ideal ratio</Label>
      <Label x={67} y={33}>Input</Label><Label x={500} y={33}>Output</Label>
    </>,
  },
  'transmission-lines': {
    title: 'Nominal π equivalent, one phase',
    caption: 'The middle branch carries series impedance R + jX. Each bus has half of the total charging admittance to the reference.',
    draw: () => <>
      <Wires><path d="M61 55H499 M125 55V151 M435 55V151" /><Ground x={125} y={151} /><Ground x={435} y={151} /></Wires>
      <Bus x={62} y={55} /><Bus x={498} y={55} />
      <Box x={280} y={55} lines={['R + jX']} stroke={accent} />
      <Box x={125} y={109} lines={['jB/2']} stroke={green} />
      <Box x={435} y={109} lines={['jB/2']} stroke={green} />
      <Label x={61} y={105}>Send</Label><Label x={500} y={105}>Receive</Label>
    </>,
  },
  'network-admittance': {
    title: 'From branch to admittance stamp',
    caption: 'The same series admittance adds to both bus diagonals and subtracts from the two cross-terms. The shunt adds only to the bus 2 diagonal.',
    draw: () => <>
      <Wires><path d="M60 79H226 M202 79V145" /><Ground x={202} y={145} /><path d="M272 89h42l-9-6m9 6-9 6M351 34h-9v108h9m154-108h9v108h-9" /></Wires>
      <Bus x={62} y={79} /><Bus x={225} y={79} />
      <Label x={62} y={42}>Bus 1</Label><Label x={225} y={42}>Bus 2</Label>
      <Label x={141} y={65}>y</Label><Box x={202} y={111} width={54} lines={['yₛ']} stroke={green} />
      <Label x={377} y={69} fill={accent}>+y</Label><Label x={465} y={69}>−y</Label>
      <Label x={377} y={115}>−y</Label><Label x={465} y={115} fill={green}>+y + yₛ</Label>
    </>,
  },
  'frequency-control': {
    title: 'From energy imbalance to restored schedules',
    caption: 'These responses overlap. Inertia limits the initial rate of change, primary response contains the deviation, secondary action restores schedules, and tertiary actions redispatch or replenish capacity.',
    draw: () => <>
      <Wires><path d="M60 100H524l-10-6m10 6-10 6" /></Wires>
      <Box x={81} y={100} width={111} lines={['Inertial', 'response']} stroke={accent} />
      <Box x={213} y={100} width={111} lines={['Primary', 'response']} />
      <Box x={345} y={100} width={111} lines={['Secondary', 'restoration']} stroke={green} />
      <Box x={477} y={100} width={111} lines={['Tertiary', 'redispatch']} />
      <Label x={280} y={157}>Typical order, with overlapping actions</Label>
    </>,
  },
  'angle-stability': {
    title: 'Two equilibria on the idealised power-angle curve',
    caption: 'A constant mechanical input meets the sinusoidal electrical transfer curve twice between 0° and 180°. On the lower-angle side, a positive slope supplies a restoring tendency for small changes.',
    draw: () => <>
      <Wires><path d="M63 27V149H517" /></Wires>
      <Wires stroke={green} dash="6 4"><path d="M63 88H517" /></Wires>
      <Wires stroke={accent}>
        <polyline points={Array.from({ length: 61 }, (_, i) => (63 + 454 * i / 60) + ',' + (149 - 101 * Math.sin(Math.PI * i / 60))).join(' ')} />
      </Wires>
      <circle cx="157" cy="88" r="5" fill={accent} /><circle cx="423" cy="88" r="5" fill={accent} />
      <Label x={104} y={46}>Power</Label><Label x={467} y={78} fill={green}>Mechanical</Label>
      <Label x={290} y={40} fill={accent}>Electrical</Label>
      <Label x={70} y={174}>0°</Label><Label x={290} y={174}>90°</Label><Label x={507} y={174}>180°</Label>
    </>,
  },
  'short-circuit-protection': {
    title: 'Observed current, relay and breaker',
    caption: 'Sensors at the boundary report current to a relay. The relay issues a trip to its associated breaker. A coordination study checks the primary zone and the next available backup.',
    draw: () => <>
      <Wires><path d="M58 60H216m38 0h119m35 0h100M143 73v66h54" /></Wires>
      <Wires stroke={accent}><path d="M217 60l37-14m120 14 34-14" /><circle cx="142" cy="60" r="12" /></Wires>
      <Wires stroke={green} dash="6 4"><path d="M238 113V73m-6 8 6-8 6 8" /></Wires>
      <Bus x={59} y={60} /><Bus x={505} y={60} />
      <Box x={223} y={139} width={104} lines={['Relay']} stroke={green} />
      <Label x={137} y={32}>Sensor</Label><Label x={242} y={32}>Breaker</Label>
      <Label x={403} y={32}>Adjacent breaker</Label><Label x={265} y={100} fill={green}>Trip</Label>
    </>,
  },
  'smart-grid-observability': {
    title: 'From measurement to confirmed action',
    caption: 'Telemetry is aligned to a time and topology before estimation. A command may affect equipment. A fresh device indication closes the evidence loop.',
    draw: () => <>
      <Wires><path d="M185 59h189m-9-6 9 6-9 6M443 85v66H118V86m-6 9 6-9 6 9" /></Wires>
      <Box x={118} y={59} width={139} lines={['Grid equipment']} stroke={accent} />
      <Box x={443} y={59} width={139} lines={['Estimator and', 'supervisory control']} stroke={green} />
      <Label x={280} y={46}>Timed telemetry</Label><Label x={280} y={138}>Command</Label>
      <Label x={280} y={174}>Confirm with a fresh position indication</Label>
    </>,
  },
  'grid-cosimulation': {
    title: 'An electrical boundary shared by two solvers',
    caption: 'The upstream model sends boundary voltage. The feeder sends the complex power at that same boundary. A time coordinator schedules exchanges, while each solver advances its own electrical model.',
    draw: () => <>
      <Wires stroke={accent}><path d="M165 71h230l-10-6m10 6-10 6" /></Wires>
      <Wires stroke={green} dash="6 4"><path d="M395 106H165l10-6m-10 6 10 6" /></Wires>
      <Wires dash="2 5"><path d="M96 114v42h368v-42" /></Wires>
      <Box x={96} y={87} width={137} lines={['Upstream', 'solver']} />
      <Box x={464} y={87} width={137} lines={['Feeder', 'solver']} />
      <Label x={280} y={53} fill={accent}>Boundary voltage</Label><Label x={280} y={128} fill={green}>Boundary power</Label>
      <Box x={280} y={157} width={166} lines={['Time coordinator']} />
    </>,
  },
};

export default function Illustration({ lesson }) {
  const { title, caption, draw } = diagrams[lesson.id];
  return <StaticFigure title={title} caption={caption}>{draw()}</StaticFigure>;
}
