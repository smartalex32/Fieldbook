import React from 'react';
import { Arrow, Box, Breaker, Busbar, c, Coil, Cross, Curve, Earth, FigurePlot, FlowBand, Label, Machine, Mark, Note, Tag, tone, Wire, Workshop } from './parts.jsx';

const Bolt = ({ x, y, s = 1 }) => <path transform={`translate(${x} ${y}) scale(${s})`} d="M4 -16L-8 3H0L-4 16L9 -4H1Z" fill={tone.fault} stroke={c.plot} strokeWidth="1.5" />;

function Thevenin() {
  return <>
    <Mark x={80} y={24}>the whole network</Mark><path d="M30 60a24 24 0 0 1 38-16a30 30 0 0 1 54 6a22 22 0 0 1-2 44H40a18 18 0 0 1-10-34Z" fill={tone.world} fillOpacity=".15" stroke={tone.world} strokeWidth="1.8" /><Machine x={62} y={72} r={12} /><Machine x={100} y={72} r={12} />
    <Wire d="M142 72H166" /><Bolt x={176} y={72} /><Note x={176} y={108}>fault</Note>
    <Mark x={308} y={24}>seen from the fault</Mark><Wire d="M236 66V52H268M336 52H366V74M236 100V122H366V104" tone={c.ink} width={2.4} /><Machine x={236} y={84} r={17} /><Coil x1={268} x2={336} y={52} /><Bolt x={366} y={90} />
    <Mark x={302} y={76}>0.20 p.u.</Mark><Mark x={262} y={100} anchor="start" color={tone.voltage}>1 p.u.</Mark><Label x={208} y={77}>≈</Label>
    <Mark x={302} y={146} color={tone.fault}>1 ÷ 0.20 = 5 times base current</Mark>
  </>;
}

function SequenceSeries() {
  const box = (y, name, x, source) => <g><rect x="86" y={y} width="150" height="38" rx="5" fill={c.plot} stroke={tone.voltage} strokeWidth="1.6" />{source && <Machine x={108} y={y + 19} r={12} />}<Coil x1={136} x2={184} y={y + 22} /><Mark x={210} y={y + 24} mono>{x}</Mark><Mark x={78} y={y + 24} anchor="end">{name}</Mark></g>;
  return <>
    {box(20, 'positive', '0.20', true)}{box(70, 'negative', '0.20')}{box(120, 'zero', '0.40')}
    <Wire d="M236 30H262V20M236 48H262V80H236M236 98H262V130H236M236 148H262V158M262 20H284V158H262" tone={c.ink} width={2.4} /><Arrow x1={284} y1={66} x2={284} y2={112} color={tone.fault} width={3} />
    <Mark x={298} y={58} anchor="start">one current</Mark><Mark x={298} y={75} anchor="start">through all:</Mark><Mark x={298} y={98} anchor="start" mono>1 ÷ 0.80</Mark><Mark x={298} y={115} anchor="start" mono>= 1.25</Mark>
    <Mark x={200} y={184} color={tone.fault}>phase a gets three times that: 3.75 p.u.</Mark>
  </>;
}

function RelayTrip() {
  return <>
    <Busbar x={30} y1={36} y2={84} /><Wire d="M30 60H376" tone={c.ink} width={2.6} /><circle cx="86" cy="60" r="11" fill="none" stroke={tone.current} strokeWidth="2.8" /><Breaker x={150} y={60} size={20} /><Bolt x={318} y={60} /><Arrow x1={184} y1={46} x2={294} y2={46} color={tone.fault} width={4} />
    <Box x={56} y={112} w={112} h={38} lines={['relay']} tone={tone.voltage} strong /><Wire d="M86 72V110" tone={tone.current} width={2.2} dash="4 3" /><Arrow x1={150} y1={110} x2={150} y2={74} color={tone.voltage} width={2.6} />
    <Mark x={86} y={36}>sensor</Mark><Mark x={150} y={36}>breaker</Mark><Mark x={318} y={36} color={tone.fault}>fault</Mark>
    <Mark x={78} y={95} anchor="end">1 measure</Mark><Mark x={160} y={95} anchor="start">3 trip signal</Mark><Mark x={180} y={136} anchor="start">2 decide: too much current</Mark><Note x={200} y={174}>4 the breaker opens and the arc goes out</Note>
  </>;
}

function Zones() {
  return <>
    <Wire d="M36 92H120M120 52H372M120 132H372" tone={c.ink} width={2.4} /><Busbar x={120} y1={40} y2={144} /><Machine x={24} y={92} r={16} />
    <rect x="58" y="22" width="334" height="136" rx="10" fill="none" stroke={tone.limit} strokeWidth="2" strokeDasharray="7 5" /><rect x="140" y="32" width="244" height="42" rx="8" fill={tone.active} fillOpacity=".12" stroke={tone.active} strokeWidth="1.8" />
    <Breaker x={78} y={92} size={18} tone={tone.limit} /><Breaker x={156} y={52} size={18} /><Breaker x={156} y={132} size={18} /><Bolt x={262} y={52} s={0.9} /><Workshop x={346} y={132} w={50} />
    <Mark x={324} y={69}>primary zone</Mark><Mark x={222} y={108} color={tone.limit}>backup: only if the first fails</Mark><Note x={256} y={150}>healthy feeder stays on</Note><Note x={200} y={180}>dashed: everything the backup would switch off</Note>
  </>;
}

const route = (y, mw, limit, over) => <g><FlowBand x1={76} y1={y} x2={318} y2={y} size={mw * 0.42} tone={over ? tone.fault : tone.active} /><Mark x={192} y={y + 5}>{`${mw} of ${limit} MW`}</Mark></g>;
const ends = (y1, y2) => <><Busbar x={68} y1={y1} y2={y2} /><Busbar x={326} y1={y1} y2={y2} /><Machine x={30} y={(y1 + y2) / 2} r={16} /><Wire d={`M46 ${(y1 + y2) / 2}H68M326 ${(y1 + y2) / 2}H342`} tone={c.ink} width={2.4} /><Workshop x={366} y={(y1 + y2) / 2 + 10} w={42} /></>;

function TwoRoutes() {
  return <>
    <Tag y={18}>BEFORE</Tag>{ends(28, 86)}{route(42, 40, 60)}{route(74, 40, 60)}
    <Tag y={116}>ONE ROUTE LOST</Tag>{ends(126, 194)}{route(146, 80, 60, true)}<Wire d="M76 182H318" tone={tone.world} dash="5 5" /><Cross x={192} y={182} size={8} />
    <Note x={200} y={216}>the full 80 MW moves to the route that is left</Note>
  </>;
}

function Corrected() {
  return <>
    {ends(40, 108)}{route(60, 55, 60)}<Wire d="M76 96H318" tone={tone.world} dash="5 5" /><Cross x={192} y={96} size={8} />
    <Machine x={366} y={134} r={16} tone={tone.active} /><Wire d="M326 104V134H350" tone={tone.active} width={2.4} /><Mark x={314} y={139} anchor="end">local unit adds 25 MW</Mark><Mark x={366} y={46}>80 MW</Mark>
    <Mark x={200} y={174} mono>80 − 25 = 55, below 60</Mark>
  </>;
}

function TimeToAct() {
  return <FigurePlot x={52} y={36} w={330} h={124} xDomain={[0, 30]} yDomain={[0, 100]} xTicks={[0, 10, 20, 30]} yTicks={[0, 60, 85]} yLabel="Flow on the route that is left (MW)" xLabel="Minutes after the loss">{(px, py) => <>
    <rect x={px(0)} y={py(85)} width={px(15) - px(0)} height={py(60) - py(85)} fill={tone.limit} fillOpacity=".2" /><Curve points={[[0, 85], [15, 85], [15, 60], [30, 60]]} px={px} py={py} tone={tone.limit} width={2.6} dash="7 4" />
    <Curve points={[[0, 80], [3, 80], [13, 55], [30, 55]]} px={px} py={py} tone={tone.active} width={3.2} />
    <Mark x={px(15.6)} y={py(82)} anchor="start" color={tone.limit}>85 MW allowed</Mark><Mark x={px(15.6)} y={py(82) + 17} anchor="start" color={tone.limit}>for 15 minutes</Mark><Mark x={px(8)} y={py(38)}>local unit ramps up</Mark><Mark x={px(24)} y={py(38)}>safe again</Mark>
  </>}</FigurePlot>;
}

export default {
  'thevenin-fault': [158, Thevenin], 'sequence-series': [194, SequenceSeries], 'short-circuit-protection': [184, RelayTrip], 'protection-zones': [190, Zones],
  'two-routes': [226, TwoRoutes], 'corrected-route': [184, Corrected], 'time-to-act': [206, TimeToAct],
};
