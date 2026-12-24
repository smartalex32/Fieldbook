import React from 'react';
import {
  Arrow, Box, c, Curve, FigurePlot, FlowBand, Ground, Label, Mark, Note, PanelFace, SolarPanel, Sun, Tag, Tank, tone, Wire,
} from './parts.jsx';

const rad = degrees => degrees * Math.PI / 180;

function ThreeSunlights() {
  return <>
    <Sun x={52} y={34} r={14} /><Ground y={172} /><SolarPanel x={222} y={128} length={104} tilt={32} ground={172} />
    {[0, 1, 2].map(k => <Arrow key={k} x1={78 + k * 14} y1={44 - k * 4} x2={186 + k * 28} y2={134 - k * 19} color={tone.sun} width={2.6} />)}<Mark x={100} y={104}>1 beam</Mark>
    <path transform="translate(0 6)" d="M250 38a14 14 0 0 1 4 -27a19 19 0 0 1 36 -1a14 14 0 0 1 8 28Z" fill={c.axis} fillOpacity=".22" stroke={c.axis} strokeWidth="1.6" />{[[262, 48, 246, 84], [286, 50, 262, 88], [318, 40, 276, 78]].map((a, k) => <Arrow key={k} x1={a[0]} y1={a[1]} x2={a[2]} y2={a[3]} color={tone.flow} width={2} dashed="5 3" />)}<Mark x={318} y={66} anchor="start">2 sky light</Mark>
    <Wire d="M352 104L312 170" tone={tone.sun} width={2} dash="5 3" /><Arrow x1={312} y1={170} x2={256} y2={122} color={tone.heat} width={2} dashed="2 4" /><Mark x={334} y={192}>3 reflected</Mark><Note x={150} y={194}>A tilted panel collects all three.</Note>
  </>;
}

function BeamSpread() {
  // Rays fall at 45 degrees. The flat panel is 66 long and the facing panel 46.7 long, so both catch the same beam.
  return <>
    <Mark x={100} y={16}>lying flat</Mark><Mark x={300} y={16}>facing the Sun</Mark>
    <polygon points="40,64 73,31 139,97 73,97" fill={tone.sun} fillOpacity=".22" /><Arrow x1={46} y1={50} x2={90} y2={94} color={tone.sun} /><Arrow x1={66} y1={36} x2={122} y2={92} color={tone.sun} /><SolarPanel x={106} y={102} length={66} tilt={0} /><Ground y={128} x1={20} x2={180} />
    <g transform="translate(200 0)"><polygon points="40,64 73,31 123.5,81.5 90.5,114.5" fill={tone.sun} fillOpacity=".22" /><Arrow x1={46} y1={50} x2={92} y2={96} color={tone.sun} /><Arrow x1={66} y1={36} x2={112} y2={82} color={tone.sun} /><SolarPanel x={109} y={100} length={46.7} tilt={45} /><Ground y={128} x1={20} x2={180} /></g>
    <Mark x={100} y={150}>566 W on each m²</Mark><Mark x={300} y={150}>800 W on each m²</Mark><Note x={200} y={174}>Lying flat needs 1.4 times the area.</Note>
  </>;
}

function NoonHeights() {
  const [x, y, r] = [150, 158, 128];
  return <>
    <Ground y={y} /><path d={`M${x - 20} ${y - Math.sqrt(r * r - 400)}A${r} ${r} 0 0 1 ${x + r} ${y}`} fill="none" stroke={tone.world} strokeDasharray="4 4" strokeWidth="1.6" />
    {[[68.4, 'June: 68.4°', 14, 8], [45, 'equinox: 45°', 16, 4], [21.6, 'December: 21.6°', 18, 5]].map(([deg, text, gap, dy]) => { const [sx, sy] = [x + r * Math.cos(rad(deg)), y - r * Math.sin(rad(deg))]; return <g key={deg}><Wire d={`M${x} ${y}L${sx} ${sy}`} tone={tone.sun} width={2} /><circle cx={sx} cy={sy} r="8" fill={tone.sun} /><Mark x={sx + gap} y={sy + dy} anchor="start">{text}</Mark></g>; })}
    <circle cx={x} cy={y - 14} r="5" fill={c.ink} /><Wire d={`M${x} ${y - 9}V${y - 1}`} tone={c.ink} width={4} /><Note x={x - 12} y={y + 22}>you, at 45° north</Note><Mark x={356} y={y + 22}>south</Mark><Mark x={30} y={y + 22}>north</Mark>
  </>;
}

const measured = [[0, 10], [12, 9.96], [20, 9.86], [25, 9.55], [28, 9], [30, 8.35], [31, 8.03], [34, 7], [36, 5.7], [38, 3.5], [40, 0]];

// Smooth path through every point.
const smooth = points => points.slice(1).reduce((d, end, k) => {
  const [before, from, after] = [points[Math.max(0, k - 1)], points[k], points[Math.min(points.length - 1, k + 2)]];
  const part = (a, b, at, sign) => a.map((value, axis) => (at[axis] + sign * (b[axis] - value) / 6).toFixed(1)).join(' ');
  return `${d}C${part(before, end, from, 1)} ${part(from, after, end, -1)} ${end.map(value => value.toFixed(1)).join(' ')}`;
}, `M${points[0].join(' ')}`);

function PowerRectangle() {
  return <FigurePlot x={46} y={30} w={250} h={150} xDomain={[0, 42]} yDomain={[0, 11]} xTicks={[0, 28, 34, 40]} yTicks={[0, [7, '7'], [9, '9']]} xLabel="Voltage (V)" yLabel="Current (A)">{(px, py) => <>
    <rect x={px(0)} y={py(9)} width={px(28) - px(0)} height={py(0) - py(9)} fill={tone.electric} fillOpacity=".24" stroke={tone.electric} strokeWidth="1.8" /><rect x={px(0)} y={py(7)} width={px(34) - px(0)} height={py(0) - py(7)} fill="none" stroke={tone.lost} strokeWidth="2" strokeDasharray="6 4" />
    <path d={smooth(measured.map(([v, i]) => [px(v), py(i)]))} fill="none" stroke={tone.flow} strokeWidth="3.2" /><circle cx={px(28)} cy={py(9)} r="5.5" fill={tone.electric} /><circle cx={px(34)} cy={py(7)} r="5.5" fill={tone.lost} />
    <Mark x={px(14)} y={py(4)} color={tone.electric}>28 × 9 = 252 W</Mark><Mark x={px(34) + 12} y={py(7) - 4} anchor="start" color={tone.lost}>34 × 7</Mark><Mark x={px(34) + 12} y={py(7) + 13} anchor="start" color={tone.lost}>= 238 W</Mark><Note x={px(40) + 10} y={py(0.6)} anchor="start">open circuit</Note>
  </>}</FigurePlot>;
}

function Junction() {
  return <>
    <Sun x={36} y={30} r={12} /><Arrow x1={60} y1={42} x2={128} y2={96} color={tone.sun} width={3} /><Mark x={86} y={92}>light</Mark>
    <rect x="70" y="106" width="210" height="34" fill={tone.flow} fillOpacity=".25" stroke={tone.flow} strokeWidth="1.8" /><rect x="70" y="140" width="210" height="50" fill={tone.heat} fillOpacity=".18" stroke={tone.heat} strokeWidth="1.8" /><Mark x={78} y={128} anchor="start">n side</Mark><Mark x={78} y={178} anchor="start">p side</Mark><Note x={292} y={145} anchor="start">junction</Note>
    <circle cx="172" cy="120" r="8" fill={tone.electric} /><path d="M168 120h8" stroke={c.plot} strokeWidth="2" /><circle cx="172" cy="166" r="8" fill={c.plot} stroke={tone.lost} strokeWidth="2.4" /><path d="M168 166h8M172 162v8" stroke={tone.lost} strokeWidth="2" /><Mark x={188} y={125} anchor="start">electron</Mark><Mark x={188} y={171} anchor="start">hole</Mark>
    <Wire d="M240 106V60H316M348 60H380V204H176V190" tone={tone.electric} width={2.8} /><circle cx="332" cy="60" r="16" fill={tone.sun} fillOpacity=".25" stroke={c.ink} strokeWidth="2" /><path d="M322 50l20 20M342 50l-20 20" stroke={c.ink} strokeWidth="1.8" /><Arrow x1={262} y1={60} x2={294} y2={60} color={tone.electric} width={2.8} /><Mark x={268} y={46}>electrons</Mark><Mark x={332} y={36}>lamp</Mark>
  </>;
}

function TwoPeaks() {
  // Two bypass groups. One gets full light, the other 45%.
  const points = Array.from({ length: 81 }, (_, k) => { const v = k / 2; const one = v < 20 ? 10 * (1 - (v / 20.5) ** 9) : 0; const both = 4.5 * (1 - (v / 40) ** 12); return [v, v * Math.max(one, both)]; });
  const best = Math.max(...points.map(p => p[1])); const at = points.find(p => p[1] === best)[0]; const second = points.filter(p => p[0] > 24).reduce((a, b) => b[1] > a[1] ? b : a);
  return <FigurePlot x={50} y={30} w={320} h={134} xDomain={[0, 40]} yDomain={[0, 200]} xTicks={[0, 10, 20, 30, 40]} yTicks={[0, 100, 200]} xLabel="Voltage (V)" yLabel="Power (W)">{(px, py) => <>
    <Curve points={points} px={px} py={py} tone={tone.electric} width={3} /><circle cx={px(at)} cy={py(best)} r="6" fill={tone.electric} /><circle cx={px(second[0])} cy={py(second[1])} r="6" fill={tone.lost} />
    <Mark x={px(at) - 10} y={py(best) - 6} anchor="end">best point</Mark><Mark x={px(second[0])} y={py(second[1]) - 14} color={tone.lost}>a tracker can stop here</Mark>
  </>}</FigurePlot>;
}

const module = (x, y, k, dim) => <g key={k}><PanelFace x={x} y={y} w={46} h={34} cols={3} rows={2} shaded={dim ? [0, 1, 2, 3, 4, 5] : []} /></g>;

function SeriesParallel() {
  return <>
    {[36, 104].map((y, row) => <g key={y}><Wire d={`M40 ${y + 17}H300`} tone={tone.electric} width={2.6} />{[62, 142, 222].map((x, k) => module(x, y, k))}<Mark x={165} y={y - 8}>{row === 0 ? '32 V + 32 V + 32 V = 96 V' : 'the same again: 96 V'}</Mark><Arrow x1={276} y1={y + 17} x2={302} y2={y + 17} color={tone.electric} width={2.6} /><Mark x={288} y={y + 5}>8 A</Mark></g>)}
    <Wire d="M40 53V121M304 53V121M304 87H330" tone={tone.electric} width={2.6} /><Arrow x1={318} y1={87} x2={336} y2={87} color={tone.electric} width={2.6} /><Mark x={364} y={74}>8 + 8</Mark><Mark x={364} y={91}>= 16 A</Mark><Note x={200} y={166}>96 V × 16 A = 1,536 W</Note>
  </>;
}

function ShadedString() {
  return <>
    <Wire d="M22 72H378" tone={tone.electric} width={2.8} />{[60, 176, 292].map((x, k) => module(x, 55, k, k === 1))}<path d="M158 72V28H240V72" fill="none" stroke={tone.electric} strokeWidth="3" /><path d="M190 18l18 10l-18 10Z" fill={tone.electric} /><path d="M209 17v22" stroke={tone.electric} strokeWidth="3" />
    <Mark x={254} y={26} anchor="start">bypass diode</Mark><Arrow x1={24} y1={72} x2={52} y2={72} color={tone.electric} width={3} /><Mark x={83} y={110}>+32 V</Mark><Mark x={199} y={110} color={tone.lost}>shaded: about −1 V</Mark><Mark x={315} y={110}>+32 V</Mark><Note x={200} y={136}>The strong current goes round the shaded module.</Note>
  </>;
}

function ClipAtInverter() {
  const row = (y, name, watts, text, color, dash) => <g><Mark x={102} y={y + 19} anchor="end">{name}</Mark><rect x="110" y={y} width={watts * 0.17} height="28" rx="3" fill={color} fillOpacity=".34" stroke={color} strokeWidth="1.8" strokeDasharray={dash} /><Mark x={110 + watts * 0.085} y={y + 19}>{text}</Mark></g>;
  return <>
    {row(20, 'panels, DC', 1536, '1,536 W', tone.sun)}{row(66, 'after 96%', 1475, 'could be 1,475 W', tone.electric, '5 4')}{row(112, 'AC meter', 1400, '1,400 W', tone.electric)}
    <Wire d={`M${110 + 1400 * 0.17} 58V150`} tone={tone.lost} width={2.6} /><Mark x={110 + 1400 * 0.17} y={170} color={tone.lost}>rating: 1,400 W</Mark><rect x={110 + 1400 * 0.17} y="66" width={75 * 0.17} height="28" fill={tone.lost} fillOpacity=".5" /><Mark x={366} y={85} anchor="start">75</Mark>
  </>;
}

function HeatRoutes() {
  return <>
    <Mark x={98} y={18}>flat collector</Mark><Mark x={302} y={18}>curved mirror</Mark><Sun x={26} y={46} r={10} />{[52, 74, 96].map((x, k) => <Arrow key={x} x1={x} y1={38 - k} x2={x + 26} y2={98 - k * 11} color={tone.sun} width={2} />)}
    <g transform="rotate(-24 98 112)"><rect x="46" y="104" width="104" height="14" rx="3" fill={tone.heat} fillOpacity=".3" stroke={tone.heat} strokeWidth="2" /></g><Ground y={152} x1={20} x2={186} /><Wire d="M98 116V152" width={3} /><Note x={98} y={174}>warm water, for</Note><Note x={98} y={191}>taps and rooms</Note>
    <path d="M234 84Q302 176 370 84" fill="none" stroke={tone.world} strokeWidth="5" /><circle cx="302" cy="92" r="8" fill={tone.heat} />{[[254, 108], [280, 125], [324, 125], [350, 108]].map(([x, y]) => <g key={x}><Wire d={`M${x} 34V${y}`} tone={tone.sun} width={2} /><Arrow x1={x} y1={y} x2={302 + (x < 302 ? -9 : 9)} y2={94} color={tone.sun} width={2} /></g>)}<Wire d="M302 131V152" width={3} /><Ground y={152} x1={214} x2={390} /><Note x={302} y={174}>much hotter, for steam:</Note><Note x={302} y={191}>needs a clear beam</Note>
  </>;
}

function TemperatureLadder() {
  const x = degrees => 26 + degrees * 0.58;
  const rows = [['flat plate', 20, 80], ['evacuated tubes', 50, 200], ['trough mirrors', 60, 400], ['tower and mirrors', 250, 565]];
  return <>{rows.map(([name, from, to], k) => <g key={name}><rect x={x(from)} y={26 + k * 38} width={x(to) - x(from)} height="16" rx="8" fill={tone.heat} fillOpacity={0.25 + k * 0.1} stroke={tone.heat} strokeWidth="1.6" /><Mark x={k < 3 ? x(from) : x(to)} y={20 + k * 38} anchor={k < 3 ? 'start' : 'end'}>{name}</Mark></g>)}
    <Wire d={`M${x(0)} 172H${x(600)}`} width={1.6} />{[0, 100, 200, 400, 600].map(t => <g key={t}><Wire d={`M${x(t)} 172v6`} width={1.6} /><Label x={x(t)} y={193} size={13} weight={500} tone={c.muted} mono>{t}</Label></g>)}<Mark x={200} y={213}>Usual delivery temperature (°C)</Mark></>;
}

function HeatTwoWays() {
  return <>
    <Tag y={18}>DIRECT</Tag><Sun x={34} y={52} r={10} /><SolarPanel x={98} y={58} length={56} tilt={30} tone={tone.heat} /><FlowBand x1={134} y1={58} x2={296} y2={58} size={36} tone={tone.heat} /><Mark x={210} y={63}>18 kW of heat</Mark>
    <Tag y={110}>BY ELECTRICITY</Tag><Sun x={34} y={142} r={10} /><SolarPanel x={98} y={148} length={56} tilt={30} /><FlowBand x1={132} y1={148} x2={196} y2={148} size={16} tone={tone.electric} /><Mark x={162} y={132}>8 kW</Mark><Box x={198} y={126} w={50} h={44} lines={['pump']} tone={tone.world} size={13} /><FlowBand x1={223} y1={206} x2={223} y2={172} size={24} tone={tone.flow} /><Mark x={242} y={198} anchor="start">12 kW from outdoors</Mark><FlowBand x1={250} y1={148} x2={312} y2={148} size={40} tone={tone.heat} /><Mark x={277} y={153}>20</Mark>
    <Tank x={352} y={92} w={56} h={62} level={0.8} color={tone.heat} /><Tank x={352} y={182} w={56} h={62} level={0.89} color={tone.heat} /><Mark x={352} y={66}>process</Mark><Mark x={352} y={156}>process</Mark>
  </>;
}

function HeatTankDay() {
  const collect = h => Math.max(0, 30 * Math.sin(Math.PI * (h - 7) / 10));
  const wave = Array.from({ length: 61 }, (_, k) => [7 + k / 6, collect(7 + k / 6)]);
  return <FigurePlot x={46} y={30} w={328} h={126} xDomain={[0, 24]} yDomain={[0, 36]} xTicks={[0, 6, 12, 18, 24]} yTicks={[0, 15, 30]} xLabel="Hour of the day" yLabel="Heat (kW)">{(px, py) => <>
    <path d={'M' + wave.map(([h, k]) => `${px(h)} ${py(k)}`).join('L') + 'Z'} fill={tone.sun} fillOpacity=".28" stroke={tone.sun} strokeWidth="2.4" /><rect x={px(17)} y={py(24)} width={px(23) - px(17)} height={py(0) - py(24)} fill={tone.heat} fillOpacity=".3" stroke={tone.heat} strokeWidth="2.4" />
    <Mark x={px(12)} y={py(13)}>collected</Mark><Mark x={px(20)} y={py(10)}>needed</Mark><path d={`M${px(12.6)} ${py(31)}Q${px(16)} ${py(40)} ${px(19.6)} ${py(28)}`} fill="none" stroke={tone.stored} strokeWidth="2.4" strokeDasharray="5 3" /><Arrow x1={px(18.5)} y1={py(32)} x2={px(19.9)} y2={py(26.4)} color={tone.stored} /><Mark x={px(20.4)} y={py(31)} anchor="start" color={tone.stored}>tank</Mark>
  </>}</FigurePlot>;
}

export default {
  'three-sunlights': [204, ThreeSunlights], 'beam-spread': [186, BeamSpread], 'noon-heights': [190, NoonHeights],
  'power-rectangle': [228, PowerRectangle], 'cell-junction': [214, Junction], 'two-peaks': [210, TwoPeaks],
  'series-parallel': [178, SeriesParallel], 'shaded-string': [148, ShadedString], 'solar-systems': [182, ClipAtInverter], 'heat-routes': [200, HeatRoutes],
  'temperature-ladder': [222, TemperatureLadder], 'heat-two-ways': [212, HeatTwoWays], 'heat-tank-day': [204, HeatTankDay],
};
