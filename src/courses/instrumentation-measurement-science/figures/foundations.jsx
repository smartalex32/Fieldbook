import React from 'react';
import { Arrow, Bath, c, Cross, Curve, Dimension, Dots, FigurePlot, Interval, Label, Mark, Meter, Note, NumberLine, Person, Probe, Resistor, samples, ShadeTree, Stream, Sun, Tick, tone, Water, Wire } from './parts.jsx';

function TwoStations() {
  return <>
    <Sun x={70} y={34} /><path d="M352 92H400V198H352Z" fill={c.axis} fillOpacity=".35" stroke={c.axis} strokeWidth="1.4" /><rect x="250" y="100" width="102" height="84" fill={c.ink} fillOpacity=".12" /><ShadeTree x={366} y={92} h={56} /><Stream y={100} h={84} x2={352} />
    <Probe x={96} y={122} cable={62} color={tone.reading} h={30} /><Probe x={300} y={164} cable={62} color={tone.reading} />
    <Meter x={148} y={38} w={84} value="21.4 °C" name="station 1" /><Meter x={246} y={38} w={84} value="20.1 °C" name="station 2" />
    <Wire d="M96 62V57H106M300 62V57H288" tone={c.ink} /><Mark x={112} y={128} anchor="start">near the sunny surface</Mark><Mark x={286} y={168} anchor="end">deeper, in the shade</Mark>
  </>;
}

function FollowTheReading() {
  return <>
    <Water x={6} y={58} w={92} h={86} /><Probe x={52} y={112} cable={34} /><Wire d="M52 34H126V84" tone={c.ink} />
    <Resistor x1={108} x2={188} y={84} tone={tone.reading} /><Mark x={140} y={64} anchor="start">resistance</Mark><Mark x={148} y={112}>107.8 ohms</Mark>
    <Arrow x1={192} y1={84} x2={216} y2={84} color={c.axis} /><Meter x={262} y={65} w={86} value="1.60 V" name="logger" />
    <Arrow x1={308} y1={84} x2={332} y2={84} color={c.axis} />
    <path d="M338 44H392V130H338Z" fill={c.plot} stroke={tone.truth} strokeWidth="2" /><Label x={365} y={82} size={14} tone={tone.truth}>20.0</Label><Mark x={365} y={101}>°C</Mark><Mark x={365} y={32}>report</Mark>
    <Mark x={52} y={164}>water</Mark><Mark x={148} y={164}>response</Mark><Mark x={262} y={164}>indication</Mark><Mark x={365} y={164}>result</Mark>
  </>;
}

function NumberWithItsStory() {
  return <>
    <Stream y={52} h={104} x2={238} /><path d="M150 30V160" stroke={c.axis} strokeWidth="5" /><Mark x={150} y={22}>marked point</Mark>
    <Probe x={128} y={112} cable={40} /><Dimension x1={96} y1={56} x2={96} y2={106} offset={14} /><Mark x={74} y={85} anchor="end">0.30 m</Mark>
    <circle cx="296" cy="66" r="30" fill={c.plot} stroke={c.axis} strokeWidth="2.4" /><path d="M296 66L296 36A30 30 0 0 1 322 51Z" fill={tone.reading} fillOpacity=".35" /><path d="M296 66V42M296 66L317 54" stroke={c.ink} strokeWidth="2.4" /><Mark x={334} y={62} anchor="start">12:00</Mark><Mark x={334} y={79} anchor="start">to 12:10</Mark>
    <Interval x1={266} x2={372} y={130} color={tone.spread} /><Mark x={319} y={160}>20.06 ± 0.75 °C</Mark>
  </>;
}

const drifting = t => 20 + 0.35 * Math.sin(t * 0.7) + 0.02 * t;

function MeasurandAddress() {
  return <>
    <Stream y={50} h={112} x2={150} /><path d="M100 28V166" stroke={c.axis} strokeWidth="5" /><Probe x={82} y={114} cable={38} /><Dimension x1={62} y1={54} x2={62} y2={108} offset={12} /><Mark x={44} y={86} anchor="end">0.30</Mark><Mark x={44} y={103} anchor="end">m</Mark><Mark x={76} y={18}>one place</Mark>
    <FigurePlot x={206} y={44} w={176} h={92} xDomain={[-5, 15]} yDomain={[19, 21]} xTicks={[[0, '12:00'], [10, '12:10']]} yTicks={[19, 20, 21]} xLabel="one time window" yLabel="°C">{(px, py) => <>
      <rect x={px(0)} y={py(21)} width={px(10) - px(0)} height={py(19) - py(21)} fill={tone.reading} fillOpacity=".16" />
      <Curve points={samples(drifting, -5, 15)} px={px} py={py} tone={tone.reading} />
      <path d={`M${px(0)} ${py(20.13)}H${px(10)}`} stroke={tone.model} strokeWidth="2.6" strokeDasharray="6 4" /></>}</FigurePlot>
    <Mark x={294} y={62} color={tone.model}>mean</Mark>
  </>;
}

function Tube({ x, value, low, top, bottom, zero, unit, marks }) {
  const y = v => bottom - (v - low) * (bottom - top) / 6;
  return <g><rect x={x - 9} y={top - 8} width="18" height={bottom - top + 20} rx="9" fill={c.plot} stroke={c.axis} strokeWidth="2" /><rect x={x - 5} y={y(value)} width="10" height={bottom + 8 - y(value)} rx="4" fill={tone.reading} fillOpacity=".6" />
    {marks.map(v => <g key={v}><path d={`M${x + 11} ${y(v)}h8`} stroke={c.axis} strokeWidth="2" /><Label x={x + 24} y={y(v) + 5} anchor="start" size={13} mono>{(v + zero).toFixed(zero ? 2 : 0)}</Label></g>)}<Mark x={x + 10} y={top - 18}>{unit}</Mark></g>;
}

function TwoScales() {
  return <>
    <Tube x={60} value={22} low={18} top={44} bottom={158} zero={0} unit="°C" marks={[20, 22]} /><Tube x={300} value={22} low={18} top={44} bottom={158} zero={273.15} unit="K" marks={[20, 22]} />
    <Wire d="M112 120H286M112 82H286" tone={c.axis} dash="4 4" width={1.6} /><Dimension x1={200} y1={82} x2={200} y2={120} offset={0} color={tone.truth} /><Mark x={210} y={106} anchor="start" color={tone.truth}>2 K</Mark><Mark x={190} y={106} anchor="end" color={tone.truth}>2 °C</Mark><Mark x={200} y={148}>add 273.15 to</Mark><Mark x={200} y={165}>change scale</Mark>
  </>;
}

function MillivoltRuler() {
  return <>
    <NumberLine y={74} x1={24} x2={376} domain={[0, 2]} ticks={[[0, '0 V'], [0.5, '0.5 V'], [1, '1 V'], [1.5, '1.5 V'], [2, '2 V']]} />
    <rect x="24" y="44" width={1.1 * 176} height="18" fill={tone.reading} fillOpacity=".4" stroke={tone.reading} strokeWidth="1.6" /><Mark x={24} y={30} anchor="start">1.10 V, the same as 1,100 mV</Mark>
    <path d="M200 100L64 138M217.6 100L336 138" stroke={c.axis} strokeWidth="1.4" strokeDasharray="4 4" /><path d={'M64 146H336' + Array.from({ length: 11 }, (_, k) => `M${64 + k * 27.2} 139v14`).join('')} stroke={c.axis} strokeWidth="1.8" /><Mark x={64} y={174}>1,000 mV</Mark><Mark x={336} y={174}>1,100 mV</Mark><Mark x={200} y={174}>10 mV a step</Mark>
  </>;
}

function CentreSpreadStep() {
  const px = v => 60 + (v - 19.7) * 320 / 0.9;
  return <>
    <path d={`M${px(20)} 30V134`} stroke={tone.truth} strokeWidth="2.2" strokeDasharray="6 4" /><Mark x={px(20)} y={20} color={tone.truth}>reference 20.00</Mark>
    <Mark x={14} y={65} anchor="start">A</Mark><Mark x={14} y={111} anchor="start">B</Mark><Dots points={[20.38, 20.4, 20.42].map(v => [px(v), 60])} /><Dots points={[19.8, 20, 20.2].map(v => [px(v), 106])} open />
    <Mark x={px(20.4)} y={42}>close together, too high</Mark><Mark x={px(20.26)} y={111} anchor="start">centred, wider spread</Mark><NumberLine y={142} x1={50} x2={386} domain={[19.67, 20.617]} ticks={[[19.8, '19.8'], [20, '20.0'], [20.2, '20.2'], [20.4, '20.4'], [20.6, '20.6']]} /><Note x={218} y={184}>Temperature shown (°C)</Note>
  </>;
}

function DisplaySteps() {
  const curve = t => 20 + t * 0.05;
  const stairs = Array.from({ length: 11 }, (_, k) => k);
  return <FigurePlot x={58} y={34} w={318} h={112} xDomain={[0, 20]} yDomain={[19.9, 21.1]} xTicks={[0, 5, 10, 15, 20]} yTicks={[[20, '20.0'], [20.5, '20.5'], [21, '21.0']]} xLabel="Time (min)" yLabel="Temperature (°C)">{(px, py) => <>
    <Curve points={[[0, curve(0)], [20, curve(20)]]} px={px} py={py} tone={tone.truth} dash="6 4" />
    <Curve points={stairs.flatMap(k => { const v = 20 + Math.round(k * 0.1 / 0.5) * 0.5; return [[k * 2, v], [Math.min(20, k * 2 + 2), v]]; })} px={px} py={py} tone={tone.reading} width={3} />
    <Mark x={px(0.4)} y={py(20.62)} anchor="start" color={tone.reading}>display steps by 0.5 °C</Mark><Mark x={px(19.6)} y={py(20.18)} anchor="end" color={tone.truth}>water warms steadily</Mark></>}</FigurePlot>;
}

function ShiftAndScatter() {
  const values = [0.31, 0.52, 0.36, 0.45, 0.28, 0.48, 0.4, 0.34, 0.46];
  const px = v => 60 + (v + 0.1) * 290 / 0.75;
  return <>
    <path d={`M${px(0)} 30V150`} stroke={tone.truth} strokeWidth="2.4" strokeDasharray="6 4" /><Mark x={px(0)} y={20} color={tone.truth}>reference</Mark><path d={`M${px(0.4)} 36V150`} stroke={tone.reading} strokeWidth="2" /><Mark x={px(0.4)} y={26} color={tone.reading}>mean of the readings</Mark>
    <Dots points={values.map((v, k) => [px(v), 54 + k * 8])} /><Arrow x1={px(0)} y1={140} x2={px(0.4)} y2={140} color={tone.fault} width={3} /><Mark x={px(0.2)} y={128} color={tone.fault}>steady shift</Mark><Mark x={px(0.2)} y={162}>+0.40 °C</Mark>
    <Arrow x1={px(0.28)} y1={178} x2={px(0.52)} y2={178} color={tone.spread} width={2.4} doubleEnded /><Mark x={px(0.4)} y={198} color={tone.spread}>random scatter</Mark>
  </>;
}

function RepeatAndReproduce() {
  const lab = (x, person, values, open) => <g><path d={`M${x} 60L${x + 46} 40L${x + 92} 60V128H${x}Z`} fill={c.axis} fillOpacity=".12" stroke={c.axis} strokeWidth="2" /><Person x={x + 24} ground={128} scale={0.85} /><rect x={x + 50} y="98" width="32" height="30" fill={c.primary} fillOpacity=".25" stroke={c.axis} strokeWidth="2" /><Probe x={x + 66} y={120} h={26} cable={84} /><Mark x={x + 46} y={32}>{person}</Mark><Dots points={values.map(v => [x + v, 158])} open={open} /></g>;
  return <>{lab(18, 'laboratory 1', [40, 46, 52])}{lab(146, 'laboratory 1 again', [40, 46, 53])}{lab(290, 'laboratory 2', [56, 63, 69], true)}
    <Wire d="M26 176H242" tone={tone.reading} width={2.4} /><Mark x={134} y={196}>same conditions: repeatability</Mark><Wire d="M298 176H386" tone={tone.spread} width={2.4} /><Mark x={342} y={196}>changed</Mark></>;
}

function BathComparison() {
  return <>
    <Bath x={96} y={74} w={208} h={92} /><Probe x={166} y={136} cable={58} color={tone.truth} /><Probe x={234} y={136} cable={58} /><Meter x={118} y={20} w={100} value="20.00 °C" color={tone.truth} /><Meter x={282} y={20} w={92} value="1.60 V" />
    <Wire d="M166 58V44M234 58V44" tone={c.ink} /><Mark x={88} y={118} anchor="end" color={tone.truth}>reference</Mark><Mark x={312} y={118} anchor="start" color={tone.reading}>probe P17</Mark><Note x={200} y={186}>one stirred bath, so both feel the same temperature</Note>
  </>;
}

function TraceabilityChain() {
  const link = (x, name, note, half, color) => <g><Interval x1={x - half} x2={x + half} y={104} color={color} /><circle cx={x} cy="52" r="17" fill={c.plot} stroke={color} strokeWidth="2.4" /><Mark x={x} y={22}>{name}</Mark><Mark x={x} y={142}>{note}</Mark></g>;
  return <>
    {[[69, 125], [161, 222], [258, 324]].map(([a, b]) => <g key={a}><Arrow x1={a} y1={46} x2={b} y2={46} color={tone.truth} width={2.4} /><Arrow x1={b} y1={60} x2={a} y2={60} color={c.axis} width={1.6} dashed="4 4" /></g>)}
    {link(50, 'reference', 'smallest', 8, tone.truth)}{link(142, 'R02', 'larger', 15, tone.truth)}{link(240, 'P17', 'larger', 24, tone.reading)}{link(342, 'stream result', 'largest', 36, tone.reading)}
    <path d="M42 52l6 7l11 -14" fill="none" stroke={tone.truth} strokeWidth="2.6" /><Probe x={142} y={64} h={24} color={tone.truth} /><Probe x={240} y={64} h={24} /><Label x={342} y={57} size={13}>°C</Label><Note x={200} y={176}>solid: values passed on</Note><Note x={200} y={193}>dashed: the way you check back</Note>
  </>;
}

function WrongProbe() {
  return <>
    <Water x={8} y={70} w={96} h={84} /><Probe x={56} y={126} cable={44} color={tone.fault} /><Mark x={56} y={172}>P18 fitted</Mark><Wire d="M56 44H142" tone={c.ink} />
    <rect x="142" y="26" width="116" height="112" rx="8" fill={c.surfaceMuted} stroke={c.axis} strokeWidth="2.2" /><Mark x={200} y={46}>logger</Mark><path d="M160 124L238 66" stroke={tone.model} strokeWidth="3" /><path d="M160 60V124H240" fill="none" stroke={c.axis} strokeWidth="1.8" /><Mark x={204} y={154}>P17’s line, version 3</Mark>
    <Wire d="M258 82H296M320 82H346" tone={c.axis} dash="5 4" /><Cross x={308} y={82} size={8} /><Mark x={308} y={62} color={tone.fault}>no link</Mark><Mark x={368} y={87}>? °C</Mark>
  </>;
}

function LoadingAndHeating() {
  return <>
    <circle cx="36" cy="96" r="18" fill={c.plot} stroke={tone.truth} strokeWidth="2.4" /><Mark x={36} y={101}>2.00</Mark><Mark x={58} y={101} anchor="start" color={tone.truth}>source</Mark><Wire d="M36 78V50H50" tone={c.ink} /><Resistor x1={50} x2={108} y={50} /><Mark x={78} y={30}>10 kΩ</Mark><Wire d="M108 50H150V74M150 118V146H36V114" tone={c.ink} />
    <circle cx="150" cy="96" r="22" fill={c.plot} stroke={tone.reading} strokeWidth="2.4" /><Mark x={150} y={101}>1.82</Mark><Mark x={128} y={134} anchor="end" color={tone.reading}>meter</Mark><Arrow x1={112} y1={64} x2={140} y2={64} color={tone.fault} /><Mark x={94} y={172}>the meter draws current</Mark>
    <Water x={222} y={56} w={168} h={90} />{[26, 18].map(r => <circle key={r} cx="306" cy="108" r={r} fill={tone.model} fillOpacity=".22" />)}<Probe x={306} y={118} cable={34} /><Mark x={306} y={26}>measuring current</Mark><Mark x={306} y={172}>the probe warms itself</Mark>
  </>;
}

function DiaphragmAndPhotodiode() {
  return <>
    <path d="M36 40H164V56M36 40V140H164V124" fill="none" stroke={c.axis} strokeWidth="2.6" /><path d="M36 62Q100 112 164 62" fill="none" stroke={tone.reading} strokeWidth="4" /><path d="M36 62H164" stroke={c.axis} strokeWidth="1.6" strokeDasharray="4 4" />{[70, 100, 130].map(x => <Arrow key={x} x1={x} y1={44} x2={x} y2={x === 100 ? 80 : 72} color={tone.truth} width={2.4} />)}<Mark x={100} y={28} color={tone.truth}>pressure</Mark><Mark x={100} y={122}>diaphragm bends</Mark><Mark x={100} y={164}>bending gives a voltage</Mark>
    <rect x="252" y="100" width="92" height="22" rx="3" fill={tone.reading} fillOpacity=".3" stroke={tone.reading} strokeWidth="2" />{[270, 298, 326].map(x => <Arrow key={x} x1={x - 16} y1={42} x2={x} y2={96} color={tone.truth} width={2.4} />)}<Mark x={300} y={28} color={tone.truth}>light</Mark><Wire d="M344 111H380V140H232V111H252" tone={c.ink} /><Arrow x1={330} y1={140} x2={286} y2={140} color={tone.model} width={3} head={13} /><Mark x={300} y={164}>photodiode gives a current</Mark>
  </>;
}

function EntryPoints() {
  const row = (y, name, draw) => <g><Mark x={8} y={y + 5} anchor="start">{name}</Mark>{draw}<Wire d={`M176 ${y}H222L244 92`} tone={c.axis} /></g>;
  return <>
    {row(36, 'water', <Probe x={150} y={50} h={28} />)}{row(92, 'pressure', <path d="M126 82Q150 104 174 82" fill="none" stroke={tone.reading} strokeWidth="4" />)}{row(148, 'light', <rect x="128" y="140" width="46" height="16" fill={tone.reading} fillOpacity=".35" stroke={tone.reading} strokeWidth="2" />)}
    <circle cx="244" cy="92" r="6" fill={tone.model} /><Meter x={330} y={73} w={106} value="1.600 V" name="logger" /><Arrow x1={244} y1={92} x2={276} y2={92} color={tone.model} width={2.6} /><Arrow x1={244} y1={160} x2={244} y2={102} color={tone.model} width={2.6} /><Mark x={252} y={152} anchor="start" color={tone.model}>known voltage</Mark><Mark x={252} y={169} anchor="start" color={tone.model}>enters here</Mark><Tick x={330} y={128} /><Mark x={82} y={188} color={c.muted}>the sensors stay untested</Mark>
  </>;
}

function SunnyHousing() {
  return <>
    <Sun x={300} y={28} r={11} /><Water x={8} y={66} w={384} h={92} /><rect x="8" y="66" width="176" height="92" fill={c.ink} fillOpacity=".12" /><Mark x={96} y={52}>shade</Mark>
    <Probe x={74} y={128} cable={62} /><Probe x={112} y={128} cable={62} /><Probe x={290} y={128} cable={62} /><rect x="274" y="84" width="32" height="50" rx="4" fill="none" stroke={c.axis} strokeWidth="3" /><path d="M302 44L294 78" stroke={c.warning} strokeWidth="2.4" strokeDasharray="5 4" /><Wire d="M124 98Q200 74 266 98" tone={c.axis} dash="5 4" />
    <Mark x={94} y={150}>agree to 0.1 °C</Mark><Mark x={290} y={150}>reads 0.6 °C higher</Mark><Note x={200} y={178}>Moving the same probe back restores agreement.</Note>
  </>;
}

export default {
  'two-stations': [204, TwoStations], 'from-question-to-reading': [178, FollowTheReading], 'number-with-its-story': [178, NumberWithItsStory],
  'define-the-measurand': [182, MeasurandAddress], 'two-scales': [180, TwoScales], 'millivolt-ruler': [186, MillivoltRuler],
  'compare-readings': [194, CentreSpreadStep], 'display-steps': [192, DisplaySteps], 'shift-and-scatter': [208, ShiftAndScatter], 'repeat-and-reproduce': [206, RepeatAndReproduce],
  'bath-comparison': [196, BathComparison], 'trace-the-reference': [204, TraceabilityChain], 'wrong-probe': [184, WrongProbe],
  'loading-and-heating': [182, LoadingAndHeating], 'diaphragm-and-photodiode': [174, DiaphragmAndPhotodiode], 'entry-points': [198, EntryPoints], 'sunny-housing': [188, SunnyHousing],
};
