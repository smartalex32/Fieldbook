import React from 'react';
import { Arrow, Box, Busbar, c, Cross, Curve, FigurePlot, Label, Machine, Mark, Note, Phasor, samples, Tag, Tick, tone, Wire, Workshop } from './parts.jsx';
import { governedStep } from '../labs/steady-state.js';

function ForecastBand() {
  const centre = h => 52 + 22 * Math.sin((h - 9) * Math.PI / 12) + 6 * Math.sin(h * Math.PI / 6);
  const spread = h => 3 + h * 0.45;
  const pts = samples(centre, 0, 24, 48);
  return <FigurePlot x={48} y={36} w={334} h={124} xDomain={[0, 24]} yDomain={[0, 100]} xTicks={[0, 6, 12, 18, 24]} yTicks={[0, 50, 100]} yLabel="Net load (MW)" xLabel="Hours ahead">{(px, py) => <>
    <path d={'M' + pts.map(([h, v]) => `${px(h)} ${py(v + spread(h))}`).join('L') + 'L' + [...pts].reverse().map(([h, v]) => `${px(h)} ${py(v - spread(h))}`).join('L') + 'Z'} fill={tone.voltage} fillOpacity=".18" />
    <Curve points={pts} px={px} py={py} tone={tone.voltage} width={3} />
    {[2, 5, 8, 11, 14, 17, 20, 23].map((h, k) => <circle key={h} cx={px(h)} cy={py(centre(h) + spread(h) * [0.4, -0.6, 0.5, 0.8, -0.5, 1.4, 0.3, -0.7][k])} r="4" fill={tone.current} />)}
    <Mark x={px(6)} y={py(72)} color={tone.voltage}>forecast and its range</Mark><Mark x={px(3)} y={py(10)} anchor="start" color={tone.current}>dots: what really happened</Mark>
  </>}</FigurePlot>;
}

function StackDispatch() {
  return <FigurePlot x={48} y={36} w={334} h={124} xDomain={[0, 110]} yDomain={[0, 40]} xTicks={[0, 50, 80, 110]} yTicks={[0, 20, 35]} yLabel="Cost per MWh" xLabel="Output (MW)">{(px, py) => <>
    <rect x={px(0)} y={py(20)} width={px(50) - px(0)} height={py(0) - py(20)} fill={tone.active} fillOpacity=".4" stroke={tone.active} strokeWidth="1.8" /><rect x={px(50)} y={py(35)} width={px(110) - px(50)} height={py(0) - py(35)} fill={tone.current} fillOpacity=".08" stroke={tone.current} strokeWidth="1.8" strokeDasharray="5 3" /><rect x={px(50)} y={py(35)} width={px(80) - px(50)} height={py(0) - py(35)} fill={tone.current} fillOpacity=".4" />
    <Wire d={`M${px(80)} ${py(40)}V${py(0)}`} tone={tone.voltage} width={3} /><Mark x={px(78)} y={py(38)} anchor="end" color={tone.voltage}>demand 80 MW</Mark>
    <Mark x={px(25)} y={py(9)}>A: all 50</Mark><Mark x={px(65)} y={py(16)}>B: 30</Mark><Mark x={px(95)} y={py(16)}>30 left</Mark>
  </>}</FigurePlot>;
}

function RampLimit() {
  return <FigurePlot x={48} y={36} w={334} h={124} xDomain={[0, 40]} yDomain={[0, 40]} xTicks={[0, 10, 20, 30, 40]} yTicks={[0, 10, 30]} yLabel="Extra output from B (MW)" xLabel="Minutes after the call">{(px, py) => <>
    <rect x={px(0)} y={py(40)} width={px(10) - px(0)} height={py(0) - py(40)} fill={tone.voltage} fillOpacity=".12" />
    <Curve points={[[0, 30], [40, 30]]} px={px} py={py} tone={tone.limit} dash="6 4" width={2.2} /><Curve points={[[0, 0], [30, 30], [40, 30]]} px={px} py={py} tone={tone.current} width={3.2} />
    <circle cx={px(10)} cy={py(10)} r="5" fill={tone.current} /><Mark x={px(11.5)} y={py(6)} anchor="start">10 MW in time</Mark><Mark x={px(2)} y={py(33)} anchor="start" color={tone.limit}>room above the schedule: 30 MW</Mark><Note x={px(24)} y={py(16)} anchor="start">1 MW each minute</Note>
  </>}</FigurePlot>;
}

function TransferCeiling() {
  return <>
    <Busbar x={106} y1={50} y2={120} /><Busbar x={294} y1={50} y2={120} /><Wire d="M56 84H106M294 66H338M294 104H336" tone={c.ink} width={2.4} />
    <Machine x={38} y={84} letter="A" tone={tone.active} r={19} /><Machine x={356} y={62} letter="B" tone={tone.current} r={19} /><Workshop x={362} y={124} w={50} />
    <Wire d="M110 84H290" tone={tone.limit} width={9} /><Arrow x1={150} y1={66} x2={252} y2={66} color={tone.active} width={3.4} /><Mark x={200} y={54}>50 MW</Mark><Mark x={200} y={112} color={tone.limit}>line is full: limit 50</Mark>
    <Mark x={44} y={124}>50 MW</Mark><Note x={52} y={141}>at 20 per MWh</Note><Mark x={356} y={32}>30 MW at 35</Mark><Mark x={350} y={144}>needs 80 MW</Mark>
    <Note x={200} y={174}>A could make more, but the line cannot bring it</Note>
  </>;
}

function FeasibleSegment() {
  return <FigurePlot x={56} y={36} w={210} h={140} xDomain={[0, 90]} yDomain={[0, 90]} xTicks={[0, 50, 80]} yTicks={[0, 30, 80]} yLabel="Output of B (MW)" xLabel="Output of A (MW)">{(px, py) => <>
    <rect x={px(0)} y={py(90)} width={px(50) - px(0)} height={py(0) - py(90)} fill={tone.active} fillOpacity=".1" /><Wire d={`M${px(50)} ${py(90)}V${py(0)}`} tone={tone.limit} width={2.6} />
    <Curve points={[[50, 30], [80, 0]]} px={px} py={py} tone={tone.world} width={2} dash="5 4" /><Curve points={[[0, 80], [50, 30]]} px={px} py={py} tone={tone.voltage} width={4} />
    <circle cx={px(50)} cy={py(30)} r="7" fill={tone.current} /><Mark x={290} y={70} anchor="start" color={tone.voltage}>thick: serves</Mark><Mark x={290} y={87} anchor="start" color={tone.voltage}>80 MW and fits</Mark>
    <Mark x={290} y={116} anchor="start">dot: cheapest</Mark><Mark x={290} y={133} anchor="start">allowed point</Mark><Mark x={px(52)} y={py(80)} anchor="start" color={tone.limit}>line limit</Mark>
  </>}</FigurePlot>;
}

function PriceOfLimit() {
  return <FigurePlot x={62} y={36} w={320} h={124} xDomain={[0, 100]} yDomain={[1400, 2900]} xTicks={[0, 25, 50, 80, 100]} yTicks={[[1600, '1,600'], [2050, '2,050'], [2800, '2,800']]} yLabel="Cost each hour" xLabel="Line limit (MW)">{(px, py) => <>
    <Curve points={[[0, 2800], [80, 1600], [100, 1600]]} px={px} py={py} tone={tone.current} width={3.2} /><circle cx={px(50)} cy={py(2050)} r="6" fill={tone.current} />
    <Mark x={px(54)} y={py(2130)} anchor="start">one more MW saves 15</Mark><Note x={px(99)} y={py(1700)} anchor="end">no value</Note>
  </>}</FigurePlot>;
}

function SpinningStore() {
  return <>
    <circle cx="200" cy="84" r="46" fill={tone.world} fillOpacity=".15" stroke={tone.world} strokeWidth="3" /><circle cx="200" cy="84" r="8" fill={c.ink} />{[0, 60, 120].map(a => <path key={a} d="M200 42V126" transform={`rotate(${a} 200 84)`} stroke={tone.world} strokeWidth="3" />)}
    <path d="M160 44A56 56 0 0 1 236 42" fill="none" stroke={tone.voltage} strokeWidth="3" /><path d="M228 36l9 6-8 8" fill="none" stroke={tone.voltage} strokeWidth="3" />
    <Arrow x1={40} y1={84} x2={146} y2={84} color={tone.active} width={6} head={12} /><Arrow x1={254} y1={84} x2={372} y2={84} color={tone.fault} width={9} head={14} />
    <Mark x={84} y={64}>turbines give</Mark><Mark x={84} y={112} mono>100 MW</Mark><Mark x={316} y={64}>loads take</Mark><Mark x={316} y={112} mono>110 MW</Mark>
    <Mark x={200} y={154}>the missing 10 MW comes from the spin,</Mark><Mark x={200} y={172}>so every machine slows down</Mark>
  </>;
}

function ControlLayers() {
  const { hzAt, nadir } = governedStep({ duration: 3600 });
  const px = t => 46 + Math.log10(1 + t) / Math.log10(3601) * 338;
  const py = value => 40 + (60 - value) * 120;
  const points = Array.from({ length: 140 }, (_, k) => 3601 ** (k / 139) - 1);
  const band = (from, to, name, note, color, y, before) => <g><rect x={px(from)} y={y} width={px(to) - px(from)} height="20" rx="4" fill={color} fillOpacity=".22" stroke={color} strokeWidth="1.4" /><Mark x={(px(from) + px(to)) / 2} y={y + 15}>{name}</Mark><Note x={before ? px(from) - 8 : px(to) + 8} y={y + 15} anchor={before ? 'end' : 'start'}>{note}</Note></g>;
  return <>
    <Mark x={14} y={18} anchor="start">Frequency (Hz)</Mark>{[60, 59.6].map(v => <g key={v}><Wire d={`M46 ${py(v)}H384`} tone={c.grid} width={1.3} /><Mark x={40} y={py(v) + 5} anchor="end" mono color={c.muted}>{v}</Mark></g>)}
    <path d={'M' + points.map(t => `${px(t).toFixed(1)} ${py(hzAt(t)).toFixed(1)}`).join('L')} fill="none" stroke={tone.voltage} strokeWidth="3.2" />
    {[[1, '1 s'], [10, '10 s'], [60, '1 min'], [600, '10 min'], [3600, '1 h']].map(([t, name]) => <g key={t}><Wire d={`M${px(t)} 34V140`} tone={c.grid} width={1.2} /><Mark x={px(t)} y={158} color={c.muted}>{name}</Mark></g>)}
    <circle cx={px(nadir.seconds)} cy={py(nadir.hz)} r="5.5" fill={tone.fault} /><Mark x={px(nadir.seconds) + 10} y={py(nadir.hz) + 6} anchor="start" color={tone.fault}>{`lowest point, ${nadir.hz.toFixed(2)}`}</Mark><Mark x={px(24)} y={py(59.6) + 19}>settles at 59.6</Mark>
    {band(0, 10, 'inertia', 'slows the fall', tone.world, 170)}{band(3, 60, 'primary', 'stops the fall', tone.active, 196)}{band(60, 600, 'secondary', 'brings back 60 Hz', tone.current, 222, true)}{band(600, 3600, 'tertiary', 'refills the reserves', tone.reactive, 248, true)}
  </>;
}

function DroopLine() {
  return <FigurePlot x={58} y={36} w={324} h={124} xDomain={[0, 20]} yDomain={[59.4, 60.1]} xTicks={[0, 4, 8, 12, 16, 20]} yTicks={[[59.6, '59.6'], [60, '60.0']]} yLabel="Frequency (Hz)" xLabel="Extra power from generators (MW)">{(px, py) => <>
    <Curve points={[[0, 60], [12, 59.4]]} px={px} py={py} tone={tone.active} width={3.2} /><Wire d={`M${px(0)} ${py(59.6)}H${px(8)}V${py(59.4)}`} tone={tone.voltage} dash="5 4" width={1.8} /><circle cx={px(8)} cy={py(59.6)} r="6" fill={tone.voltage} />
    <Mark x={px(8.8)} y={py(59.65)} anchor="start">settles 0.4 Hz low</Mark><Note x={px(20)} y={py(59.55)} anchor="end">generators +8 MW,</Note><Note x={px(20)} y={py(59.55) + 17} anchor="end">loads −2 MW</Note><Mark x={px(3)} y={py(59.93)} anchor="start" color={tone.active}>20 MW more for each Hz lost</Mark>
  </>}</FigurePlot>;
}

function SyncCheck() {
  const pair = (cx, gap, title, ok, note) => <g>
    <circle cx={cx} cy="88" r="44" fill="none" stroke={tone.world} strokeWidth="1.4" /><Phasor cx={cx} cy={88} r={42} deg={90} color={tone.voltage} width={3.6} /><Phasor cx={cx} cy={88} r={42} deg={90 - gap} color={tone.current} width={3.2} dash="6 3" />
    <Mark x={cx} y={26}>{title}</Mark><Note x={cx} y={154}>{note}</Note>{ok ? <Tick x={cx} y={172} size={7} /> : <Cross x={cx} y={172} />}
  </g>;
  return <>
    {pair(68, 5, 'close together', true, 'small angle')}{pair(200, 60, 'steady gap', false, 'same frequency')}{pair(332, 115, 'drifting', false, 'angle changes')}
    <path d="M382 104A54 54 0 0 1 358 135" fill="none" stroke={tone.fault} strokeWidth="2.6" /><path d="M368 135l-11 1 5-10" fill="none" stroke={tone.fault} strokeWidth="2.6" />
    <Note x={200} y={200}>solid: grid. dashed: incoming source</Note>
  </>;
}

export default {
  'forecast-band': [206, ForecastBand], 'stack-dispatch': [206, StackDispatch], 'ramp-limit': [206, RampLimit],
  'transfer-ceiling': [184, TransferCeiling], 'feasible-segment': [220, FeasibleSegment], 'price-of-limit': [206, PriceOfLimit],
  'spinning-store': [184, SpinningStore], 'frequency-control': [276, ControlLayers], 'droop-line': [206, DroopLine], 'sync-check': [210, SyncCheck],
};
