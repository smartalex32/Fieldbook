import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

const accent = 'var(--accent)';
const secondary = 'var(--green)';

function Label({ x, y, children }) {
  return <text x={x} y={y} fill="currentColor" stroke="none" fontSize="17" textAnchor="middle">{children}</text>;
}

function Source({ x, y }) {
  return <g transform={`translate(${x} ${y})`}>
    <circle r="19" />
    <path d="M-6 -6h12m-6-6v12m-6 8h12" />
  </g>;
}

function arrow(x, y, endX, endY, stroke = accent) {
  const heading = Math.atan2(endY - y, endX - x) * 180 / Math.PI;
  return <>
    <path d={`M${x} ${y}L${endX} ${endY}`} stroke={stroke} />
    <path d="M-10 -4L0 0L-10 4Z" fill={stroke} stroke="none"
      transform={`translate(${endX} ${endY}) rotate(${heading})`} />
  </>;
}

function BatteryAndLamp() {
  return <>
    <path d="M127 88V44H425V78 M425 126V153H127V103" />
    <path d="M103 88H151 M114 103H140" strokeWidth="4" />
    <circle cx="425" cy="102" r="24" />
    <path d="M409 86L441 118 M441 86L409 118" />
    {arrow(234, 44, 308, 44)}
    <Label x={271} y={30}>Current</Label>
    <Label x={68} y={102}>Battery</Label><Label x={153} y={81}>+</Label><Label x={153} y={115}>−</Label>
    <Label x={484} y={109}>Lamp</Label>
    <Label x={274} y={180}>Return wire</Label>
  </>;
}

function Plates() {
  return <>
    <path d="M100 40V150M430 40V150" strokeWidth="5" />
    {[63, 95, 127].map(y => <g key={y}>
      {arrow(127, y, 403, y)}
      <Label x={82} y={y + 6}>+</Label><Label x={447} y={y + 6}>−</Label>
    </g>)}
    <Label x={100} y={26}>High potential</Label><Label x={430} y={26}>Low potential</Label>
    <path d="M221 70v49M290 111h60" stroke={secondary} strokeWidth="5" />
    <Label x={221} y={159}>Field crosses</Label><Label x={320} y={183}>Field runs along</Label>
    <path d="M221 121v16M320 115v45" stroke={secondary} strokeDasharray="4 4" />
  </>;
}

function Divider() {
  return <>
    <path d="M76 81V42H158M228 42H292V76M292 112V145H76V119M292 42H453V76M453 112V145H292" />
    <rect x="158" y="32" width="70" height="20" />
    <rect x="283" y="76" width="18" height="36" />
    <rect x="444" y="76" width="18" height="36" stroke={secondary} />
    <Source x={76} y={100} />
    <circle cx="292" cy="42" r="4" fill={accent} />
    <Label x={192} y={24}>Upper leg</Label><Label x={292} y={27}>Output</Label>
    <Label x={245} y={100}>Lower leg</Label><Label x={495} y={100}>Load</Label>
    <Label x={175} y={172}>0 V return</Label>
    {arrow(344, 58, 417, 58, secondary)}
  </>;
}

function Loops({ mesh = false }) {
  return <>
    <path d="M92 85V41H150M206 41H278V75M278 111V145H92V123M278 41H464V75M464 111V145H278" />
    <rect x="150" y="32" width="56" height="18" />
    <rect x="269" y="75" width="18" height="36" />
    <rect x="455" y="75" width="18" height="36" />
    <Source x={92} y={104} />
    <circle cx="278" cy="41" r="4" fill={accent} />
    <Label x={278} y={25}>Node X</Label><Label x={277} y={171}>0 V</Label>
    {mesh ? <>
      <path d="M164 105a21 21 0 1 1 37 0m0-10v10h-10" stroke={accent} />
      <path d="M351 105a21 21 0 1 1 37 0m0-10v10h-10" stroke={secondary} />
      <Label x={182} y={128}>I₁ clockwise</Label><Label x={371} y={128}>I₂ clockwise</Label>
    </> : <>
      {arrow(216, 61, 257, 61)}
      {arrow(302, 80, 302, 119)}
      {arrow(437, 80, 437, 119)}
      <Label x={364} y={72}>Branch currents</Label>
    </>}
  </>;
}

function Equivalents() {
  return <>
    <path d="M45 84V47H104M159 47H221M45 122V144H221M332 78V47H514M332 116V144H514M413 47V79M413 115V144" />
    <Source x={45} y={103} />
    <circle cx="332" cy="97" r="19" />
    <path d="M332 107V87m-6 6 6-6 6 6" />
    <rect x="104" y="38" width="55" height="18" />
    <rect x="404" y="79" width="18" height="36" />
    {[221, 514].flatMap(x => [47, 144].map(y => <circle key={x + '-' + y} cx={x} cy={y} r="4" fill={accent} />))}
    <Label x={135} y={27}>Thévenin port</Label><Label x={425} y={27}>Norton port</Label>
    <Label x={132} y={82}>Rₜₕ</Label><Label x={443} y={102}>Rₜₕ</Label>
    <Label x={92} y={107}>Vₜₕ</Label><Label x={373} y={102}>Iₙ</Label>
    <Label x={221} y={168}>Return</Label><Label x={514} y={168}>Return</Label>
  </>;
}

function Storage() {
  return <>
    <path d="M50 89H135M159 89H242M135 49V129M159 49V129" stroke={accent} />
    <path d="M314 89H352a14 14 0 0 1 28 0a14 14 0 0 1 28 0a14 14 0 0 1 28 0a14 14 0 0 1 28 0H514" stroke={secondary} />
    <Label x={147} y={31}>Capacitor voltage</Label><Label x={415} y={31}>Inductor current</Label>
    <Label x={111} y={78}>+</Label><Label x={182} y={78}>−</Label>
    {arrow(335, 129, 482, 129, secondary)}
    <Label x={148} y={157}>Electric field energy</Label><Label x={413} y={157}>Magnetic field energy</Label>
  </>;
}

function ThreePhase() {
  const x = [45, 218, 391];
  return <>
    <path d="M48 145H518" strokeDasharray="5 5" />
    {[0, 120, 240].map((phase, index) => <g key={phase}>
      <path d={Array.from({ length: 121 }, (_, i) => {
        const y = 100 - 31 * Math.cos(2 * Math.PI * i / 120 - phase * Math.PI / 180);
        return (i === 0 ? 'M' : 'L') + (x[index] + i) + ' ' + y;
      }).join(' ')} stroke={[accent, secondary, 'var(--warm)'][index]} />
      <Label x={x[index] + 60} y={52}>{phase}° lag</Label>
      <Label x={x[index] + 60} y={170}>Phase {'ABC'[index]}</Label>
    </g>)}
  </>;
}

function Transformer() {
  return <>
    <path d="M74 48H226a12 12 0 0 1 0 24a12 12 0 0 1 0 24a12 12 0 0 1 0 24a12 12 0 0 1 0 24H74
      M487 48H333a16 16 0 0 0 0 32a16 16 0 0 0 0 32a16 16 0 0 0 0 32H487" />
    <path d="M269 40V151M288 40V151" stroke={accent} />
    <circle cx="212" cy="55" r="4" fill={accent} /><circle cx="348" cy="55" r="4" fill={accent} />
    <Label x={124} y={29}>Primary Nₚ</Label><Label x={436} y={29}>Secondary Nₛ</Label>
    <Label x={279} y={174}>Flux through the shared core</Label>
    <Label x={72} y={77}>+</Label><Label x={72} y={132}>−</Label>
    <Label x={488} y={77}>+</Label><Label x={488} y={132}>−</Label>
  </>;
}

function Devices() {
  return <>
    <path d="M48 86H117M159 86H232M159 63v46" />
    <path d="M117 65v42l42-21Z" stroke={accent} />
    <Label x={139} y={35}>Junction diode</Label>
    <Label x={70} y={128}>Anode</Label><Label x={199} y={128}>Cathode</Label>
    <path d="M379 34V66H399V119H379V153M312 93H360M360 73V113" stroke={secondary} />
    <Label x={465} y={40}>Drain</Label><Label x={465} y={155}>Source</Label>
    <Label x={319} y={119}>Gate</Label>
    {arrow(419, 65, 419, 120, secondary)}
    {arrow(76, 153, 202, 153)}
    <Label x={142} y={177}>Forward current</Label>
  </>;
}

function Amplifier() {
  return <>
    <path d="M247 51v98l141-49Z" stroke={accent} />
    <path d="M80 78H247M250 123H210V162H250M315 162H433V100H388M433 100H514M210 162H171M109 162H72" />
    <rect x="250" y="153" width="65" height="18" />
    <rect x="109" y="153" width="62" height="18" />
    <circle cx="210" cy="162" r="4" fill={accent} /><circle cx="433" cy="100" r="4" fill={accent} />
    <Label x={80} y={63}>Input</Label><Label x={511} y={85}>Output</Label>
    <Label x={271} y={86}>+</Label><Label x={271} y={125}>−</Label>
    <Label x={283} y={147}>Rᶠ</Label><Label x={140} y={146}>Rᵢ</Label><Label x={71} y={146}>0 V</Label>
  </>;
}

function Blocks({ labels }) {
  const step = 510 / labels.length;
  return labels.map((lines, index) => {
    const x = 30 + index * step;
    return <g key={lines[0]}>
      <rect x={x} y="61" width={step - 22} height="66" rx="5" stroke={index % 2 ? secondary : accent} />
      {lines.map((label, row) => <Label key={label} x={x + (step - 22) / 2} y={91 + row * 21}>{label}</Label>)}
      {index < labels.length - 1 && arrow(x + step - 21, 94, x + step - 3, 94)}
    </g>;
  });
}

function ReturnPaths() {
  return <>
    <rect x="100" y="30" width="132" height="46" rx="5" />
    <rect x="336" y="30" width="132" height="46" rx="5" />
    <path d="M166 76V114H283M402 76V114H283V128M283 147V161H260m46 0H283m-16 8h32m-24 8h16" />
    <rect x="273" y="128" width="20" height="19" stroke={accent} />
    {arrow(346, 97, 300, 97, secondary)}
    <Label x={166} y={59}>Sensor return</Label><Label x={402} y={59}>Switching load</Label>
    <Label x={386} y={148}>Shared impedance</Label><Label x={172} y={169}>Reference</Label>
  </>;
}

const figures = {
  'what-is-a-circuit': ['A closed path through a lamp', 'The long battery mark is the positive terminal. The arrow gives the conventional current direction through the lamp and back to the battery on the return wire.', BatteryAndLamp],
  'charge-field-voltage': ['Electric field between plates', 'The field points from higher to lower potential. It crosses the vertical patch along its normal and runs tangentially along the horizontal patch.', Plates],
  'series-parallel': ['A loaded resistor divider', 'The lower leg and the connected load share both nodes, giving two current paths to the reference.', Divider],
  kirchhoff: ['A junction and two loops', 'Current entering node X splits between the two vertical resistors. A voltage traversal through the source and either branch returns to its starting potential.', Loops],
  'nodal-mesh': ['Mesh currents and shared branch', 'Both interior arrows run clockwise. On the middle resistor their directions oppose, so the downward current is the left value minus the right.', props => <Loops {...props} mesh />],
  'source-equivalents': ['Two models of the same port', 'The open-circuit voltage and the slope of terminal voltage versus delivered current are the same for both models.', Equivalents],
  'capacitors-inductors': ['Two energy-storage states', 'Capacitor voltage and inductor current carry across a switching event with finite excitation.', Storage],
  'ac-power': ['Three phases separated by a third of a cycle', 'Each panel spans one cycle with the same time origin and shows a different phase offset.', ThreePhase],
  transformers: ['Coupled windings', 'Dots identify corresponding winding polarity. Changing flux couples the windings across the core without a conductive path between them.', Transformer],
  'diodes-transistors': ['Two ways to control conduction', 'Forward diode current enters the anode. In the simplified transistor sketch, the gate field controls the drain-to-source channel.', Devices],
  'op-amps-filters': ['Negative feedback in a non-inverting amplifier', 'The resistor divider feeds a fraction of output voltage back to the inverting input. The signal enters the non-inverting input.', Amplifier],
  'digital-logic': ['A trigger derived from two inputs', 'The AND gate issues a high trigger only when the system is armed and the sample is ready.', props => <Blocks {...props} labels={[[ 'Armed', 'Sample ready' ], [ 'AND gate' ], [ 'Trigger' ]]} />],
  'adc-dac': ['Acquisition and reconstruction', 'Filter the analogue input before sampling. A digital-to-analogue converter holds its output level for a reconstruction filter.', props => <Blocks {...props} labels={[[ 'Input', 'filter' ], [ 'ADC', 'codes' ], [ 'DAC', 'hold' ], [ 'Output', 'filter' ]]} />],
  'power-conversion': ['Energy flow through a buck stage', 'The switched input and inductor transfer energy. The output capacitor helps support load current between switching intervals.', props => <Blocks {...props} labels={[[ 'Direct', 'supply' ], [ 'Switch', 'and catch path' ], [ 'Inductor' ], [ 'Capacitor', 'and load' ]]} />],
  'measurement-emc-safety': ['How a switching return can shift a reading', 'Both circuits share the impedance between their return junction and the reference. Switching current changes the return node voltage sensed by the measurement.', ReturnPaths],
};

export default function Illustration({ lesson }) {
  const figure = figures[lesson.id];
  if (!figure) return null;
  const [title, caption, Drawing] = figure;
  return <StaticFigure title={title} caption={caption} viewBox="0 0 560 190">
    <g stroke="currentColor" fill="none" strokeWidth="2.5" strokeLinejoin="round">
      <Drawing />
    </g>
  </StaticFigure>;
}
