import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { Arrow, HaloLabel, svgColors } from '../../components/lab/FigureKit.jsx';
import { Capacitor, Inductor, Joint, Resistor, Switch } from './labs/circuit.jsx';

const accent = svgColors.primary;
const secondary = svgColors.secondary;

function Label({ x, y, children }) {
  return <HaloLabel x={x} y={y} size={22} weight={600} strokeWidth={5}>{children}</HaloLabel>;
}

function Source({ x, y }) {
  return <g transform={`translate(${x} ${y})`}>
    <circle r="19" />
    <path d="M-6 -6h12m-6-6v12m-6 8h12" />
  </g>;
}

function arrow(x, y, endX, endY, stroke = accent) {
  return <Arrow x1={x} y1={y} x2={endX} y2={endY} color={stroke} width={3} head={13} />;
}

function BatteryAndLamp() {
  return <>
    <path d="M127 88V44H425V78 M425 126V153H127V103" />
    <path d="M103 88H151 M114 103H140" strokeWidth="4" />
    <circle cx="425" cy="102" r="34" stroke="none" fill={svgColors.warning} fillOpacity=".17" />
    <circle cx="425" cy="102" r="24" stroke={svgColors.warning} />
    {arrow(308, 153, 234, 153)}
    <path d="M409 86L441 118 M441 86L409 118" />
    {arrow(234, 44, 308, 44)}
    <Label x={271} y={30}>Current</Label>
    <Label x={68} y={102}>Battery</Label><Label x={153} y={81}>+</Label><Label x={153} y={115}>−</Label>
    <Label x={503} y={109}>Lamp</Label>
    <Label x={274} y={180}>Return wire</Label>
  </>;
}

function Plates() {
  return <>
    <rect x="100" y="40" width="330" height="105" stroke="none" fill={accent} fillOpacity=".09" />
    <path d="M100 40V150M430 40V150" strokeWidth="5" />
    {[63, 95, 127].map(y => <g key={y}>
      {arrow(127, y, 403, y)}
      <Label x={82} y={y + 6}>+</Label><Label x={447} y={y + 6}>−</Label>
    </g>)}
    <Label x={100} y={26}>High potential</Label><Label x={430} y={26}>Low potential</Label>
    <path d="M221 70v49M290 111h60" stroke={secondary} strokeWidth="5" />
    <Label x={189} y={154}>Field crosses</Label><Label x={364} y={182}>Field runs along</Label>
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
    <Label x={177} y={23}>Upper leg</Label><Label x={310} y={25}>Output</Label>
    <Label x={218} y={100}>Lower leg</Label><Label x={503} y={100}>Load</Label>
    <Label x={175} y={172}>0 V return</Label>
    {arrow(344, 58, 417, 58, secondary)}
  </>;
}

function Loops({ mesh = false }) {
  return <>
    <rect x="93" y="43" width="183" height="101" fill={accent} fillOpacity=".08" stroke="none" />
    <rect x="280" y="43" width="182" height="101" fill={secondary} fillOpacity=".08" stroke="none" />
    <path d="M92 85V41H150M206 41H278V75M278 111V145H92V123M278 41H464V75M464 111V145H278" />
    {mesh ? <rect x="150" y="32" width="56" height="18" /> : <path d="M150 41H206" />}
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
      <Label x={366} y={72}>Branches</Label>
    </>}
  </>;
}

function Equivalents() {
  return <>
    <path d="M273 8V181" stroke={svgColors.axis} strokeDasharray="6 6" />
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
    <rect x="135" y="49" width="24" height="80" fill={accent} fillOpacity=".18" stroke="none" />
    {[54, 89, 123].map(y => <Arrow key={y} x1={137} y1={y} x2={157} y2={y} head={7} color={accent} />)}
    {[385, 413, 441].map(x => <ellipse key={x} cx={x} cy={87} rx={20} ry={34} stroke={secondary} strokeDasharray="4 4" opacity=".55" />)}
    <path d="M50 89H135M159 89H242M135 49V129M159 49V129" stroke={accent} />
    <path d="M314 89H352a14 14 0 0 1 28 0a14 14 0 0 1 28 0a14 14 0 0 1 28 0a14 14 0 0 1 28 0H514" stroke={secondary} />
    <Label x={147} y={31}>Capacitor voltage</Label><Label x={415} y={31}>Inductor current</Label>
    <Label x={111} y={78}>+</Label><Label x={182} y={78}>−</Label>
    {arrow(335, 129, 482, 129, secondary)}
    <Label x={148} y={157}>Electric field energy</Label><Label x={413} y={166}>Magnetic field energy</Label>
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
      }).join(' ')} stroke={[accent, secondary, svgColors.warning][index]} strokeWidth="3.5" />
      <path d={`M${x[index]} 100h120`} stroke={svgColors.axis} strokeDasharray="4 4" />
      <Joint x={x[index]} y={100 - 31 * Math.cos(phase * Math.PI / 180)} r={5} />
      <Label x={x[index] + 60} y={52}>{phase}° lag</Label>
      <Label x={x[index] + 60} y={170}>Phase {'ABC'[index]}</Label>
    </g>)}
  </>;
}

function Transformer() {
  return <>
    <path d="M74 48H226a8 8 0 0 1 0 16a8 8 0 0 1 0 16a8 8 0 0 1 0 16a8 8 0 0 1 0 16a8 8 0 0 1 0 16a8 8 0 0 1 0 16H74
      M487 48H333a24 24 0 0 0 0 48a24 24 0 0 0 0 48H487" />
    <rect x="269" y="40" width="19" height="111" fill={accent} fillOpacity=".15" stroke={accent} />
    {arrow(279, 129, 279, 64)}
    <circle cx="212" cy="55" r="4" fill={accent} /><circle cx="348" cy="55" r="4" fill={accent} />
    <Label x={124} y={29}>Primary Nₚ</Label><Label x={436} y={29}>Secondary Nₛ</Label>
    <Label x={279} y={181}>Flux through the shared core</Label>
    <Label x={72} y={77}>+</Label><Label x={72} y={132}>−</Label>
    <Label x={488} y={77}>+</Label><Label x={488} y={132}>−</Label>
  </>;
}

function Devices() {
  return <>
    <path d="M48 86H117M159 86H232M159 63v46" />
    <path d="M117 65v42l42-21Z" stroke={accent} fill={accent} fillOpacity=".15" />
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
    <path d="M247 51v98l141-49Z" stroke={accent} fill={accent} fillOpacity=".12" />
    {arrow(422, 177, 341, 177, secondary)}
    <path d="M80 78H247M250 123H210V162H250M315 162H433V100H388M433 100H514M210 162H171M109 162H72" />
    <rect x="250" y="153" width="65" height="18" />
    <rect x="109" y="153" width="62" height="18" />
    <circle cx="210" cy="162" r="4" fill={accent} /><circle cx="433" cy="100" r="4" fill={accent} />
    <Label x={80} y={63}>Input</Label><Label x={511} y={85}>Output</Label>
    <Label x={271} y={86}>+</Label><Label x={271} y={125}>−</Label>
    <Label x={329} y={142}>Rᶠ</Label><Label x={140} y={146}>Rᵢ</Label><Label x={71} y={146}>0 V</Label>
  </>;
}

function Trigger() {
  return <>
    <path d="M200 48H264A44 44 0 0 1 264 136H200Z" fill={accent} fillOpacity=".12" stroke={accent} />
    <path d="M152 70H200M152 114H200M308 92H376" />
    <Label x={254} y={100}>AND</Label>
    <Label x={79} y={32}>Armed</Label>
    <Label x={97} y={166}>Sample ready</Label>
    <Label x={450} y={55}>Trigger</Label>
    <path d="M17 78H40V53H125V78H152M17 124H78V99H144V124H152" stroke={accent} strokeWidth="3.5" />
    <rect x="435" y="64" width="47" height="59" fill={secondary} fillOpacity=".15" stroke="none" />
    <path d="M376 105H435V80H482V105H534" stroke={secondary} strokeWidth="4" />
    <Label x={453} y={149}>Both high</Label>
  </>;
}

function Sampling() {
  const wave = 'M0 96C25 12 70 180 100 96';
  const samples = Array.from({ length: 8 }, (_, i) => 96 - Math.round(3 * Math.sin(i * Math.PI / 4)) * 9);
  return <>
    {['Filtered', 'Sampled', 'Held', 'Smoothed'].map((title, i) => <g key={title} transform={`translate(${16 + i * 140} 0)`}>
      <Label x={50} y={38}>{title}</Label>
      <path d="M0 96H100" stroke={svgColors.axis} strokeDasharray="4 5" />
      {(i === 0 || i === 3) && <path d={wave} stroke={i ? secondary : accent} strokeWidth="4" />}
      {i === 1 && samples.map((v, j) => <g key={j}>
        <path d={`M${j * 12.5} 96V${v}`} stroke={accent} />
        <Joint x={j * 12.5} y={v} color={accent} r={4} />
      </g>)}
      {i === 2 && <path d={'M0 96' + samples.map(v => 'V' + v + 'h12.5').join('')} stroke={secondary} strokeWidth="3" />}
      {i < 3 && arrow(104, 96, 132, 96)}
    </g>)}
    <Label x={140} y={170}>Analogue to digital</Label>
    <Label x={421} y={170}>Digital to analogue</Label>
  </>;
}

function Buck() {
  return <>
    <Source x={46} y={103} />
    <path d="M46 84V56H88M46 122V157H500M350 56H500" />
    <Switch from={[88, 56]} to={[190, 56]} closed={false} color={accent} body={58} />
    <Inductor from={[190, 56]} to={[350, 56]} radius={12} color={secondary} />
    <path d="M190 56V88M190 88H174H206M190 88L174 116H206ZM190 116V157" stroke={accent} />
    <Capacitor from={[373, 56]} to={[373, 157]} plate={46} color={secondary} />
    <Resistor from={[500, 56]} to={[500, 157]} body={65} />
    {[[190, 56], [190, 157], [373, 56], [373, 157]].map(([x,y]) => <Joint key={x + ',' + y} x={x} y={y} />)}
    {arrow(151, 133, 151, 78)}
    <Label x={46} y={34}>DC</Label><Label x={137} y={24}>Switch</Label>
    <Label x={268} y={23}>Inductor</Label><Label x={459} y={35}>Output</Label>
    <Label x={176} y={184}>Catch diode</Label><Label x={373} y={184}>Capacitor</Label>
    <Label x={446} y={111}>Load</Label>
  </>;
}

function ReturnPaths() {
  return <>
    <rect x="74" y="30" width="184" fill={accent} fillOpacity=".1" height="46" rx="5" />
    <rect x="310" y="30" width="184" fill={secondary} fillOpacity=".1" height="46" rx="5" />
    <path d="M166 76V114H283M402 76V114H283V128M283 147V161H260m46 0H283m-16 8h32m-24 8h16" />
    <rect x="273" y="128" width="20" height="19" stroke={accent} />
    {arrow(346, 97, 300, 97, secondary)}
    <Label x={166} y={59}>Sensor return</Label><Label x={402} y={59}>Switching load</Label>
    <Label x={426} y={148}>Shared impedance</Label><Label x={172} y={169}>Reference</Label>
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
  transformers: ['Coupled windings', 'Six primary loops and two secondary loops show the example’s 3:1 turns ratio. Dots identify corresponding winding polarity. Changing flux couples the windings across the core without a conductive path between them.', Transformer],
  'diodes-transistors': ['Two ways to control conduction', 'Forward diode current enters the anode. In the simplified transistor sketch, the gate field controls the drain-to-source channel.', Devices],
  'op-amps-filters': ['Negative feedback in a non-inverting amplifier', 'The resistor divider feeds a fraction of output voltage back to the inverting input. The signal enters the non-inverting input.', Amplifier],
  'digital-logic': ['A trigger derived from two inputs', 'The AND gate issues a high trigger only when the system is armed and the sample is ready.', Trigger],
  'adc-dac': ['Acquisition and reconstruction', 'Filter the analogue input before sampling. A digital-to-analogue converter holds its output level for a reconstruction filter.', Sampling],
  'power-conversion': ['Energy flow through a buck stage', 'The switched input and inductor transfer energy. The output capacitor helps support load current between switching intervals.', Buck],
  'measurement-emc-safety': ['How a switching return can shift a reading', 'Both circuits share the impedance between their return junction and the reference. Switching current changes the return node voltage sensed by the measurement.', ReturnPaths],
};

export default function Illustration({ lesson }) {
  const figure = figures[lesson.id];
  if (!figure) return null;
  const [title, caption, Drawing] = figure;
  return <StaticFigure fitPhone title={title} caption={caption} viewBox="0 -5 560 202">
    <g stroke={svgColors.ink} fill="none" strokeWidth="2.5" strokeLinejoin="round">
      <Drawing />
    </g>
  </StaticFigure>;
}
