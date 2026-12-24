import React from 'react';
import { Arrow, Axes2, Box, c, Cross, Curve, FigurePlot, Ground, Label, RoverSide, RoverTop, Route, samples, Tag, Target, tone, Turn, Wire } from './parts.jsx';

const rise = time => 9 * (3 * (time / 10) ** 2 - 2 * (time / 10) ** 3);

function LiftCar({ x, y, ghost = false }) {
  return <g opacity={ghost ? 0.4 : 1}>
    <rect x={x - 17} y={y - 30} width="34" height="30" rx="3" fill={c.plot} />
    <rect x={x - 17} y={y - 30} width="34" height="30" rx="3" fill={tone.body} fillOpacity=".22" stroke={tone.body} strokeWidth="2" />
    <line x1={x} x2={x} y1={y - 30} y2={y} stroke={tone.body} strokeWidth="1.4" />
  </g>;
}

function LiftProfile() {
  return <>
    <rect x="26" y="8" width="54" height="192" fill="none" stroke={tone.world} strokeWidth="2" />
    <Label x={53} y={222} size={13}>lift shaft</Label>
    <FigurePlot x={160} y={38} w={216} h={162} xDomain={[0, 10]} yDomain={[0, 9]} xTicks={[0, 4, 10]} yTicks={[0, 3, 6, 9]} yLabel="Requested height (m)" xLabel="Time since the button press (s)">{(px, py) => <>
      {[[rise(4), px(4)], [9, 376]].map(([height, end]) => <path key={end} d={`M80 ${py(height)}H138M160 ${py(height)}H${end}`} stroke={tone.wanted} strokeWidth="1.6" strokeDasharray="5 4" />)}
      <Curve points={samples(rise, 0, 10)} px={px} py={py} tone={tone.wanted} width={3} />
      <circle cx={px(4)} cy={py(rise(4))} r="5" fill={tone.wanted} />
      <Label x={px(4) + 12} y={py(rise(4)) + 16} anchor="start" size={13} tone={tone.wanted}>reference at 4 s</Label>
      <Label x={px(8.2)} y={py(5.6)} size={13}>slows down</Label>
      <LiftCar x={53} y={py(rise(4))} />
      <LiftCar x={53} y={py(9) + 1} ghost />
    </>}</FigurePlot>
  </>;
}

function LiftReading() {
  return <>
    <circle cx="86" cy="42" r="26" fill={tone.sensed} fillOpacity=".14" stroke={tone.sensed} strokeWidth="2.4" />
    {Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return <line key={i} x1={86 + 19 * Math.cos(a)} y1={42 + 19 * Math.sin(a)} x2={86 + 25 * Math.cos(a)} y2={42 + 25 * Math.sin(a)} stroke={tone.sensed} strokeWidth="2" />; })}
    <Turn cx={86} cy={42} r={12} from={150} to={-60} color={tone.sensed} />
    <Wire d="M60 42V126M112 42V206" tone={c.ink} width={1.8} />
    <rect x="103" y="196" width="18" height="22" rx="2" fill={c.ink} fillOpacity=".55" />
    <LiftCar x={60} y={156} />
    <rect x="30" y="148" width="60" height="16" fill={tone.sensed} fillOpacity=".28" />
    <line x1="30" x2="150" y1="156" y2="156" stroke={tone.sensed} strokeWidth="2" strokeDasharray="5 3" />
    <Box x={166} y={18} w={220} h={48} lines={['Reading', '12 turns of the wheel']} tone={tone.sensed} />
    <Arrow x1={276} y1={68} x2={276} y2={90} />
    <Box x={166} y={92} w={220} h={48} lines={['Model of the lift', 'each turn lifts it 0.5 m']} tone={tone.second} />
    <Arrow x1={276} y1={142} x2={276} y2={164} />
    <Box x={166} y={166} w={220} h={48} lines={['Estimate', '6.0 m, give or take 0.1 m']} tone={tone.sensed} strong />
  </>;
}

function LiftLoop() {
  return <>
    <Box x={8} y={18} w={104} h={50} lines={['Guidance', 'where to go']} tone={tone.wanted} />
    <Box x={150} y={18} w={104} h={50} lines={['Control', 'what to do']} tone={tone.wanted} strong />
    <Box x={292} y={18} w={100} h={50} lines={['Motor', 'the actuator']} tone={tone.body} />
    <Box x={150} y={148} w={104} h={50} lines={['Navigation', 'where it is']} tone={tone.sensed} />
    <Arrow x1={114} y1={43} x2={148} y2={43} color={tone.wanted} />
    <Arrow x1={256} y1={43} x2={290} y2={43} color={tone.wanted} />
    <Label x={131} y={88} size={13} tone={tone.wanted}>reference</Label>
    <Label x={272} y={88} size={13} tone={tone.wanted}>command</Label>
    <Arrow x1={342} y1={70} x2={342} y2={140} color={tone.body} width={2.6} />
    <LiftCar x={342} y={186} />
    <Label x={342} y={206} size={13} tone={tone.body}>the lift moves</Label>
    <Arrow x1={316} y1={173} x2={258} y2={173} color={tone.sensed} />
    <Label x={287} y={162} size={13} tone={tone.sensed}>reading</Label>
    <Arrow x1={202} y1={146} x2={202} y2={72} color={tone.sensed} />
    <Label x={194} y={124} anchor="end" size={13} tone={tone.sensed}>estimate</Label>
  </>;
}

function Roles() {
  return <>
    <Box x={8} y={14} w={104} h={52} lines={['Guidance', 'be at 4.0 m now']} tone={tone.wanted} />
    <Box x={148} y={14} w={104} h={52} lines={['Control', '0.3 m to go']} tone={tone.wanted} strong />
    <Box x={288} y={14} w={104} h={52} lines={['Wheel motors', 'turn force']} tone={tone.body} />
    <Arrow x1={114} y1={40} x2={146} y2={40} color={tone.wanted} />
    <Arrow x1={254} y1={40} x2={286} y2={40} color={tone.wanted} />
    <Label x={130} y={86} size={13} tone={tone.wanted}>reference</Label>
    <Label x={270} y={86} size={13} tone={tone.wanted}>command</Label>
    <Arrow x1={350} y1={68} x2={350} y2={146} color={tone.body} width={2.6} />
    <Ground x1={246} x2={394} y={210} />
    <RoverSide x={334} ground={210} mast={false} />
    <Label x={334} y={236} size={13} tone={tone.body}>plant: the cart</Label>
    <Box x={122} y={160} w={104} h={52} lines={['Navigation', 'it is at 3.7 m']} tone={tone.sensed} />
    <Arrow x1={296} y1={186} x2={230} y2={186} color={tone.sensed} />
    <Label x={262} y={174} size={13} tone={tone.sensed}>readings</Label>
    <Arrow x1={184} y1={158} x2={184} y2={70} color={tone.sensed} />
    <Label x={176} y={126} anchor="end" size={13} tone={tone.sensed}>estimate</Label>
  </>;
}

function BayError() {
  const row = (y, scale, from, reference, estimate, text) => {
    const at = value => 200 + (value - from) * scale;
    return <g>
      <Ground x1={12} x2={388} y={y} />
      <RoverSide x={at(estimate)} ground={y} scale={0.8} mast={false} color={tone.sensed} />
      <Wire d={`M${at(reference)} ${y - 62}V${y + 6}`} tone={tone.wanted} width={2.6} />
      <Wire d={`M${at(estimate)} ${y - 46}V${y - 28}`} tone={tone.sensed} width={2.2} />
      <Arrow x1={at(estimate)} y1={y - 40} x2={at(reference)} y2={y - 40} color={tone.fault} width={2.6} />
      <Label x={at(reference) + (reference > estimate ? 9 : -9)} y={y - 52} anchor={reference > estimate ? 'start' : 'end'} size={13} tone={tone.wanted}>{`reference ${reference.toFixed(1)} m`}</Label>
      <Label x={at(estimate) + (reference > estimate ? -46 : 46)} y={y - 14} anchor={reference > estimate ? 'end' : 'start'} size={13} tone={tone.sensed}>{`estimate ${estimate.toFixed(1)} m`}</Label>
      <Label x={200} y={y + 28} size={13} mono>{text}</Label>
    </g>;
  };
  return <>
    <Tag y={18}>SHORT OF THE REFERENCE</Tag>
    {row(94, 270, 3.85, 4, 3.7, '4.0 − 3.7 = +0.3 m: go forward')}
    <Tag y={148}>PAST THE REFERENCE</Tag>
    {row(224, 270, 6.1, 6, 6.2, '6.0 − 6.2 = −0.2 m: go back')}
  </>;
}

function StalePose() {
  return <>
    <path d="M20 170H232A60 60 0 0 0 292 110V16" fill="none" stroke={tone.world} strokeWidth="44" strokeOpacity=".13" />
    <RoverTop x={150} y={170} heading={0} ghost color={tone.sensed} />
    <Arrow x1={182} y1={170} x2={254} y2={170} color={tone.sensed} dashed="5 4" width={2.6} />
    <Label x={118} y={208} size={13} tone={tone.sensed}>pose stamped 7.5 s</Label>
    <Label x={118} y={226} size={13} tone={tone.sensed}>“facing along the aisle”</Label>
    <RoverTop x={292} y={92} heading={90} />
    <Arrow x1={292} y1={60} x2={292} y2={14} color={tone.body} width={2.8} />
    <Label x={260} y={76} anchor="end" size={13} tone={tone.body}>the cart at 9.0 s</Label>
    <Label x={260} y={94} anchor="end" size={13} tone={tone.body}>has already turned</Label>
    <Arrow x1={294} y1={106} x2={386} y2={106} color={tone.fault} dashed="5 4" width={2.4} />
    <Label x={326} y={128} anchor="start" size={13} tone={tone.fault}>“forward”</Label>
    <Label x={326} y={146} anchor="start" size={13} tone={tone.fault}>by the</Label>
    <Label x={326} y={164} anchor="start" size={13} tone={tone.fault}>old pose</Label>
  </>;
}

function PoseParts() {
  return <>
    <Arrow x1={44} y1={196} x2={344} y2={196} color={tone.second} dashed="4 3" width={1.8} />
    <Arrow x1={44} y1={196} x2={44} y2={24} color={tone.second} dashed="4 3" width={1.8} />
    <Label x={370} y={201} size={13} tone={tone.second}>x</Label>
    <Label x={44} y={16} size={13} tone={tone.second}>y</Label>
    <Label x={60} y={218} size={13} tone={tone.second}>world corner</Label>
    <line x1="44" y1="196" x2="222" y2="106" stroke={tone.sensed} strokeWidth="2.6" />
    <Label x={140} y={176} anchor="start" size={13} tone={tone.sensed}>position: how far away</Label>
    <line x1="222" y1="106" x2="372" y2="106" stroke={tone.world} strokeWidth="1.6" strokeDasharray="5 4" />
    <RoverTop x={222} y={106} heading={35} scale={1.35} />
    <Arrow x1={222} y1={106} x2={324} y2={34.6} color={tone.body} width={2.4} />
    <Turn cx={222} cy={106} r={76} from={0} to={35} color={tone.wanted} />
    <Label x={308} y={92} anchor="start" size={13} tone={tone.wanted}>heading θ:</Label>
    <Label x={308} y={128} anchor="start" size={13} tone={tone.wanted}>which way</Label>
    <Label x={326} y={28} anchor="start" size={13} tone={tone.body}>forward</Label>
  </>;
}

function RotateVelocity() {
  return <>
    <line x1="200" x2="200" y1="8" y2="214" stroke={c.grid} strokeWidth="2" />
    <Tag y={18} tone={tone.body}>IN THE CART’S AXES</Tag>
    <Axes2 x={62} y={126} length={36} color={tone.body} axes={['', 'y']} />
    <RoverTop x={62} y={126} scale={1.15} />
    <Arrow x1={62} y1={126} x2={150} y2={126} color={tone.body} width={3.6} />
    <Label x={164} y={131} size={13} tone={tone.body}>x</Label>
    <Label x={118} y={112} size={13}>0.8 m/s</Label>
    <Label x={98} y={180} size={13}>forward 0.8, sideways 0</Label>
    <Label x={98} y={200} size={13} mono>[0.8, 0]</Label>
    <Tag x={210} y={18} tone={tone.second}>ON THE MAP</Tag>
    <Axes2 x={230} y={154} length={36} color={tone.second} axes={['', '']} />
    <Label x={274} y={148} anchor="start" size={13} tone={tone.second}>x east</Label>
    <Label x={222} y={108} anchor="start" size={13} tone={tone.second}>y north</Label>
    <RoverTop x={352} y={124} heading={90} scale={1.15} />
    <Arrow x1={352} y1={124} x2={352} y2={36} color={tone.body} width={3.6} />
    <Label x={341} y={62} anchor="end" size={13}>0.8 m/s</Label>
    <Label x={300} y={180} size={13}>east 0, north 0.8</Label>
    <Label x={300} y={200} size={13} mono>[0, 0.8]</Label>
  </>;
}

function NoSideways() {
  return <>
    <line x1="152" x2="152" y1="8" y2="204" stroke={c.grid} strokeWidth="2" />
    <Tag y={18}>RIGHT NOW</Tag>
    <RoverTop x={52} y={128} scale={1.3} />
    <Arrow x1={92} y1={128} x2={132} y2={128} color={tone.body} width={3} />
    <Label x={112} y={150} size={13} tone={tone.body}>rolls</Label>
    <Arrow x1={52} y1={98} x2={52} y2={52} color={tone.fault} width={2.6} dashed="5 4" />
    <Cross x={52} y={72} size={9} />
    <Label x={70} y={62} anchor="start" size={13} tone={tone.fault}>cannot</Label>
    <Label x={70} y={79} anchor="start" size={13} tone={tone.fault}>slide</Label>
    <Tag x={164} y={18}>A FEW SECONDS LATER</Tag>
    <path d="M186 164C262 164 266 62 346 62" fill="none" stroke={tone.body} strokeWidth="2.6" strokeDasharray="6 4" />
    <RoverTop x={188} y={164} ghost />
    <RoverTop x={265} y={114} heading={52} ghost />
    <RoverTop x={352} y={62} />
    <Arrow x1={352} y1={164} x2={352} y2={86} color={tone.sensed} width={2} doubleEnded />
    <line x1="222" x2="372" y1="164" y2="164" stroke={tone.world} strokeDasharray="4 4" />
    <Label x={344} y={152} anchor="end" size={13} tone={tone.sensed}>moved across</Label>
    <Label x={276} y={190} size={13}>turn, roll, turn back</Label>
  </>;
}

function ForceBalance() {
  const row = (y, speed, push, drag, net, result) => <g>
    <Tag y={y - 72}>{speed}</Tag>
    <Ground x1={12} x2={388} y={y} />
    <RoverSide x={196} ground={y} mast={false} scale={1.1} />
    <Arrow x1={236} y1={y - 28} x2={236 + push * 11} y2={y - 28} color={tone.wanted} width={3.4} />
    <Label x={236 + push * 5.5} y={y - 40} size={13} tone={tone.wanted}>{`push ${push} N`}</Label>
    <Arrow x1={156} y1={y - 28} x2={156 - drag * 11} y2={y - 28} color={tone.fault} width={3.4} />
    <Label x={Math.min(132, 156 - drag * 5.5)} y={y - 40} size={13} tone={tone.fault}>{`drag ${drag} N`}</Label>
    <Label x={200} y={y + 28} size={13}>{`${net}: ${result}`}</Label>
  </g>;
  return <>{row(92, 'ROLLING AT 0.5 m/s', 8, 2, '6 N left over', 'speeds up at 0.6 m/s²')}{row(222, 'ROLLING AT 2 m/s', 8, 8, 'nothing left over', 'speed stays at 2 m/s')}</>;
}

function StateChoice() {
  const question = (y, lines, state, picture) => <g>
    {picture}
    <Label x={112} y={y + 1} anchor="start" size={13}>{lines[0]}</Label>
    <Label x={112} y={y + 19} anchor="start" size={13}>{lines[1]}</Label>
    <Box x={262} y={y - 18} w={130} h={44} lines={state} tone={tone.sensed} />
  </g>;
  return <>
    {question(40, ['How fast will it', 'be going?'], ['speed'], <><Ground x1={8} x2={100} y={64} /><RoverSide x={42} ground={64} scale={0.72} mast={false} /><Arrow x1={72} y1={46} x2={98} y2={46} color={tone.body} width={2.8} /></>)}
    {question(112, ['Where will it', 'be?'], ['position', 'and speed'], <><Ground x1={8} x2={100} y={136} /><RoverSide x={42} ground={136} scale={0.72} mast={false} /><Arrow x1={48} y1={98} x2={86} y2={98} color={tone.body} width={2.8} /><Target x={90} y={124} r={5} /></>)}
    {question(188, ['Which way will', 'it face?'], ['angle', 'and turning rate'], <><RoverTop x={52} y={196} heading={30} /><Turn cx={52} cy={196} r={36} from={30} to={86} color={tone.body} /></>)}
  </>;
}

function SteadySpeed() {
  return <FigurePlot x={64} y={34} w={300} h={160} xDomain={[0, 3]} yDomain={[0, 12]} xTicks={[0, 1, [1.5, '1.5'], 2, 3]} yTicks={[0, 4, 6, 8, 12]} yLabel="Force (N)" xLabel="Speed (m/s)">{(px, py) => <>
    <Curve points={[[0, 0], [3, 12]]} px={px} py={py} tone={tone.fault} width={3} />
    <Curve points={[[0, 8], [3, 8]]} px={px} py={py} tone={tone.wanted} width={2.6} />
    <Curve points={[[0, 6], [3, 6]]} px={px} py={py} tone={tone.second} dash="6 4" />
    <Arrow x1={px(0.5)} y1={py(2.3)} x2={px(0.5)} y2={py(7.8)} color={tone.body} width={2.4} doubleEnded />
    <Label x={px(0.5) + 8} y={py(4.95)} anchor="start" size={13} tone={tone.body}>6 N spare</Label>
    <circle cx={px(2)} cy={py(8)} r="6" fill={tone.body} /><circle cx={px(1.5)} cy={py(6)} r="6" fill={c.plot} stroke={tone.second} strokeWidth="2.6" />
    <Label x={px(0.1)} y={py(8) - 9} anchor="start" size={13} tone={tone.wanted}>push 8 N</Label>
    <Label x={px(2.98)} y={py(6) + 18} anchor="end" size={13} tone={tone.second}>8 N less a 2 N load</Label>
    <Label x={px(2.5)} y={py(10) - 10} anchor="end" size={13} tone={tone.fault}>drag 4 × speed</Label>
  </>}</FigurePlot>;
}

export default {
  'lift-profile': [252, LiftProfile], 'lift-reading': [228, LiftReading], 'lift-loop': [214, LiftLoop],
  'gnc-roles': [244, Roles], 'bay-error': [262, BayError], 'stale-pose': [236, StalePose],
  'pose-parts': [228, PoseParts], 'rigid-body-kinematics': [214, RotateVelocity], 'no-sideways': [206, NoSideways],
  'force-balance': [256, ForceBalance], 'state-choice': [238, StateChoice], 'steady-speed': [240, SteadySpeed],
};
