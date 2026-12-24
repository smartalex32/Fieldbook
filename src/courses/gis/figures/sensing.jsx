import React from 'react';
import { signatures, spectralIndex } from '../labs/spectral-model.js';
import { Arrow, c, Cells, Curve, Dots, FigurePlot, Label, Land, Mark, Note, Plane, samples, Satellite, Span, Sun, tone, Tree } from './parts.jsx';

const wave = (x1, y1, x2, y2, n = 6, a = 5) => { const len = Math.hypot(x2 - x1, y2 - y1); const [ux, uy] = [(x2 - x1) / len, (y2 - y1) / len]; return 'M' + Array.from({ length: n * 12 + 1 }, (_, k) => { const t = k / (n * 12); const s = a * Math.sin(2 * Math.PI * n * t); return `${(x1 + t * len * ux - s * uy).toFixed(1)} ${(y1 + t * len * uy + s * ux).toFixed(1)}`; }).join('L'); };

function ReflectAndEmit() {
  return <><Sun x={34} y={34} /><Satellite x={166} y={34} /><path d="M12 142H190" stroke={tone.land} strokeWidth="3" /><Tree x={104} y={142} h={38} /><Arrow x1={46} y1={48} x2={92} y2={108} color={tone.limit} /><Arrow x1={112} y1={104} x2={156} y2={52} color={tone.signal} /><Mark x={100} y={164}>sunlight bounces off</Mark>
    <Satellite x={300} y={34} /><path d="M212 142H388" stroke={tone.land} strokeWidth="3" /><rect x="262" y="118" width="76" height="24" rx="3" fill={tone.fault} fillOpacity=".3" stroke={tone.fault} strokeWidth="1.8" /><path d={wave(300, 114, 300, 58, 5, 6)} fill="none" stroke={tone.signal} strokeWidth="2.4" /><Mark x={300} y={135}>warm</Mark><Mark x={300} y={164}>warmth sent out by itself</Mark></>;
}

function PassiveActive() {
  return <><Mark x={100} y={18}>passive</Mark><Mark x={300} y={18}>active</Mark><Sun x={30} y={48} /><Satellite x={164} y={48} color={tone.object} /><Arrow x1={42} y1={62} x2={88} y2={142} color={tone.limit} /><Arrow x1={104} y1={142} x2={154} y2={64} color={tone.signal} /><path d="M12 148H190M212 148H388" stroke={tone.land} strokeWidth="3" /><Note x={100} y={170}>needs the Sun</Note>
    <Satellite x={300} y={48} color={tone.object} /><Arrow x1={290} y1={62} x2={290} y2={142} color={tone.object} /><Arrow x1={312} y1={142} x2={312} y2={62} color={tone.signal} /><Mark x={280} y={106} anchor="end" color={tone.object}>pulse out</Mark><Mark x={322} y={106} anchor="start" color={tone.signal}>echo back</Mark><Note x={300} y={170}>works at night too</Note></>;
}

function BandsAsGrids() {
  const bands = [['blue', tone.object, 1], ['red', tone.fault, 0.6], ['infrared', tone.derived, 0.4]];
  return <>{bands.map(([name, color, k], i) => <g key={name}><path d={wave(16, 42 + 48 * i, 126, 42 + 48 * i, 10 * k, 9)} fill="none" stroke={color} strokeWidth="2.2" /><Arrow x1={136} y1={42 + 48 * i} x2={196} y2={42 + 48 * i} color={tone.frame} width={1.8} /><g transform={`translate(${200 + 22 * i} ${22 + 38 * i})`}><Cells x={0} y={0} cols={5} rows={3} size={18} h={17} fill={(col, row) => [color, 0.15 + 0.6 * Math.abs(Math.sin(col * 1.1 + row * 0.8 + i))]} /></g><Mark x={298 + 22 * i} y={52 + 38 * i} anchor="start">{name}</Mark></g>)}<Note x={72} y={166}>spacing of the wave</Note><Note x={296} y={166}>one grid for each band</Note></>;
}

function LightLedger() {
  return <><Sun x={40} y={32} /><Arrow x1={58} y1={44} x2={158} y2={118} color={tone.limit} width={6} /><Mark x={70} y={104} color={tone.limit}>100 arrive</Mark><rect x="128" y="124" width="92" height="22" fill={tone.land} fillOpacity=".3" stroke={tone.land} strokeWidth="2" />{[-60, -30, 0, 30, 60].map(a => <Arrow key={a} x1={174 + 8 * Math.sin(a / 57.3)} y1={122} x2={174 + 62 * Math.sin(a / 57.3)} y2={122 - 56 * Math.cos(a / 57.3) - 4} color={tone.signal} width={1.8} />)}<Satellite x={282} y={34} /><path d="M184 114L262 44" stroke={tone.signal} strokeWidth="2.6" strokeDasharray="6 4" /><Mark x={246} y={104} anchor="start" color={tone.signal}>30 leave, all ways</Mark><Mark x={312} y={64} anchor="start">sees a little</Mark><Note x={200} y={170}>reflectance = 30 ÷ 100 = 0.30, with no unit</Note></>;
}

function SignalPaths() {
  return <><rect x="8" y="56" width="384" height="50" fill={tone.object} fillOpacity=".13" /><Mark x={267} y={86}>air</Mark><path d="M8 150H392" stroke={tone.land} strokeWidth="3" /><Sun x={24} y={28} r={11} /><Satellite x={104} y={28} s={0.8} /><Arrow x1={32} y1={42} x2={60} y2={146} color={tone.limit} /><Arrow x1={68} y1={146} x2={98} y2={42} color={tone.signal} /><Mark x={64} y={172}>reflected</Mark>
    <Satellite x={206} y={28} s={0.8} /><Arrow x1={206} y1={146} x2={206} y2={42} color={tone.signal} /><Mark x={206} y={172}>emitted</Mark><Satellite x={336} y={28} s={0.8} /><Arrow x1={328} y1={42} x2={328} y2={146} color={tone.object} /><Arrow x1={344} y1={146} x2={344} y2={42} color={tone.signal} /><Mark x={336} y={172}>sent and returned</Mark></>;
}

function CloudAndWindow() {
  return <>{[[70, 'visible'], [200, 'water-vapour band'], [330, 'radar']].map(([x, t]) => <g key={x}><Mark x={x} y={20}>{t}</Mark><Satellite x={x} y={42} s={0.8} /></g>)}<path d="M8 158H392" stroke={tone.land} strokeWidth="3" /><path d="M36 104a13 13 0 0 1 4 -25a19 19 0 0 1 36 -5a15 15 0 0 1 22 30Z" fill={tone.frame} fillOpacity=".4" stroke={tone.frame} strokeWidth="2" /><path d="M296 104a13 13 0 0 1 4 -25a19 19 0 0 1 36 -5a15 15 0 0 1 22 30Z" fill={tone.frame} fillOpacity=".25" stroke={tone.frame} strokeWidth="2" />
    <Arrow x1={70} y1={154} x2={70} y2={110} color={tone.signal} /><path d="M200 154V120" stroke={tone.signal} strokeWidth="3.4" /><path d="M200 120V88" stroke={tone.signal} strokeWidth="1.8" strokeDasharray="3 5" /><path d="M166 58H234V104H166Z" fill={tone.object} fillOpacity=".14" /><Arrow x1={330} y1={154} x2={330} y2={58} color={tone.signal} /><Mark x={70} y={178}>stopped by cloud</Mark><Mark x={200} y={178}>soaked up by air</Mark><Mark x={330} y={178}>gets through</Mark></>;
}

function LayoverShadow() {
  const away = (x, y) => Math.round(Math.hypot(x - 70, y - 22));
  return <><Plane x={70} y={22} s={0.8} /><Land points={[[12, 146], [150, 146], [186, 92], [230, 146], [390, 146]]} base={160} /><path d="M76 30L186 92M74 32L150 146" stroke={tone.object} strokeWidth="2" strokeDasharray="6 4" /><path d="M186 92L275 146H230Z" fill={tone.fault} fillOpacity=".35" /><circle cx="186" cy="92" r="5" fill={tone.signal} /><circle cx="150" cy="146" r="5" fill={c.ink} /><Mark x={198} y={84} anchor="start" color={tone.signal}>top is {away(186, 92)} m away: first back</Mark><Mark x={96} y={117} anchor="end">foot is</Mark><Mark x={96} y={134} anchor="end">{away(150, 146)} m away</Mark><Mark x={286} y={134} anchor="start" color={tone.fault}>no echo from here</Mark><Note x={200} y={182}>sorted by distance, the hilltop lands before its own foot</Note></>;
}

function PassesAndCloud() {
  return <>{[['day 1', 0], ['day 6', 1], ['day 11', 1], ['day 16', 0]].map(([t, cloud], k) => { const x = 56 + 96 * k; return <g key={t}><Mark x={x} y={20}>{t}</Mark><rect x={x - 36} y="32" width="72" height="72" fill={tone.land} fillOpacity=".25" stroke={tone.frame} strokeWidth="1.4" /><path d={`M${x - 36} 84Q${x - 6} 60 ${x + 36} 72`} fill="none" stroke={tone.object} strokeWidth="3" />{cloud === 1 && <path d={`M${x - 25} 92a13 13 0 0 1 2 -25a17 17 0 0 1 32 -6a15 15 0 0 1 17 31Z`} fill={c.plot} stroke={tone.frame} strokeWidth="1.8" />}<Mark x={x} y={124} color={cloud ? tone.fault : tone.land}>{cloud ? 'cloud' : 'usable'}</Mark></g>; })}<Note x={200} y={152}>a pass every 5 days, but 15 days between usable images</Note></>;
}

function BandResponse() {
  const response = x => Math.exp(-(((x - 665) / 17) ** 4)); const light = x => 0.45 + 0.35 * Math.tanh((x - 690) / 18) + 0.03 * Math.sin(x / 5);
  return <FigurePlot x={40} y={34} w={340} h={112} xDomain={[600, 760]} yDomain={[0, 1.1]} xTicks={[[620, '620'], [665, '665'], [710, '710'], [750, '750']]} yTicks={[0, [0.5, '0.5'], 1]} xLabel="Wavelength (nm)" yLabel="Strength">{(px, py) => <><path d={'M' + samples(x => response(x) * light(x), 600, 760, 100).map(([x, y]) => `${px(x)} ${py(y)}`).join('L') + `L${px(760)} ${py(0)}L${px(600)} ${py(0)}Z`} fill={tone.derived} fillOpacity=".35" /><Curve points={samples(light, 600, 760, 100)} px={px} py={py} tone={tone.signal} /><Curve points={samples(response, 600, 760, 100)} px={px} py={py} tone={tone.object} dash="6 4" /><Mark x={px(692)} y={py(0.97)} anchor="start" color={tone.object}>sensor listens here</Mark><Mark x={px(720)} y={py(0.62)} anchor="start" color={tone.signal}>light</Mark><Mark x={px(615)} y={py(0.33)} anchor="start" color={tone.derived}>area gives</Mark><Mark x={px(692)} y={py(0.1)} anchor="start" color={tone.derived}>one number</Mark></>}</FigurePlot>;
}

function FourResolutions() {
  const steps = n => 'M' + Array.from({ length: n }, (_, k) => `${0 + 76 * k / n} ${44 - 38 * k / (n - 1)}H${76 * (k + 1) / n}`).join('V').replace(/V(\S+) (\S+)H/g, 'V$2H');
  return <>{[[54, 'spatial', 'how fine'], [152, 'spectral', 'how narrow'], [250, 'temporal', 'how often'], [348, 'radiometric', 'how small']].map(([x, t, n]) => <g key={x}><Mark x={x} y={20}>{t}</Mark><Note x={x} y={158}>{n}</Note></g>)}
    <Cells x={20} y={32} cols={2} rows={1} size={34} h={44} fill={col => [tone.land, 0.2 + 0.3 * col]} /><Cells x={20} y={92} cols={8} rows={5} size={8.5} h={9} fill={(col, row) => [tone.land, col > row ? 0.5 : 0.15]} />
    <rect x="124" y="36" width="56" height="40" fill={tone.derived} fillOpacity=".35" stroke={tone.derived} /><path d="M114 76H190M114 136H190" stroke={tone.frame} strokeWidth="1.6" />{[118, 132, 146, 160, 174].map(x => <rect key={x} x={x} y="96" width="9" height="40" fill={tone.derived} fillOpacity=".35" stroke={tone.derived} />)}
    <path d="M212 62H288M212 122H288" stroke={tone.frame} strokeWidth="1.8" /><Dots points={[[216, 62], [284, 62]]} color={tone.object} /><Dots points={[216, 233, 250, 267, 284].map(x => [x, 122])} color={tone.object} />
    <path transform="translate(310 32)" d={steps(3)} fill="none" stroke={tone.signal} strokeWidth="2.4" /><path transform="translate(310 92)" d={steps(12)} fill="none" stroke={tone.signal} strokeWidth="2.4" /><Note x={200} y={180}>coarse above, fine below</Note></>;
}

const names = ['blue', 'green', 'red', 'NIR', 'SWIR1', 'SWIR2'];
function ThreeSignatures() {
  return <FigurePlot x={42} y={34} w={338} h={130} xDomain={[0.8, 6.2]} yDomain={[0, 0.55]} xTicks={names.map((n, k) => [k + 1, n])} yTicks={[0, [0.2, '0.2'], [0.4, '0.4']]} yLabel="Reflectance">{(px, py) => <>{[['Healthy vegetation', tone.land, undefined], ['Open water', tone.object, '3 4'], ['Burn scar', tone.fault, '8 4']].map(([k, color, dash]) => <g key={k}><Curve points={signatures[k].map((v, i) => [i + 1, v])} px={px} py={py} tone={color} dash={dash} /><Dots points={signatures[k].map((v, i) => [px(i + 1), py(v)])} r={3.4} color={color} /></g>)}<Mark x={px(3.75)} y={py(0.46)} anchor="end" color={tone.land}>plants</Mark><Mark x={px(5.7)} y={py(0.42)} anchor="end" color={tone.fault}>burnt</Mark><Mark x={px(5)} y={py(0.045)} color={tone.object}>water</Mark></>}</FigurePlot>;
}

function FinerGridSameDetail() {
  const mixed = col => [tone.object, [0.08, 0.5, 0.08][col]];
  return <>{[[66, 'ground'], [200, '20 m pixels'], [334, 'cut to 10 m']].map(([x, t]) => <Mark key={x} x={x} y={20}>{t}</Mark>)}<rect x="12" y="32" width="108" height="108" fill={tone.land} fillOpacity=".18" stroke={tone.frame} strokeWidth="1.4" /><rect x="52" y="32" width="21.600" height="108" fill={tone.object} fillOpacity=".75" /><Span x1={50} y1={152} x2={76} y2={152} color={c.ink} width={1.6} /><Mark x={63} y={172}>12 m stream</Mark>
    <Cells x={146} y={32} cols={3} rows={3} size={36} fill={mixed} /><Cells x={280} y={32} cols={6} rows={6} size={18} fill={col => mixed(Math.floor(col / 2))} /><Note x={200} y={160}>stream and bank</Note><Note x={200} y={177}>mixed in a pixel</Note><Note x={334} y={160}>more cells,</Note><Note x={334} y={177}>same picture</Note></>;
}

function StoredToReflectance() {
  const u = dn => 50 + dn * 300 / 30000; const v = r => 50 + (r + 0.2) * 300 / 0.825;
  return <><Mark x={12} y={22} anchor="start">stored number</Mark><path d="M50 58H350M50 128H350" stroke={tone.frame} strokeWidth="2" />{[0, 10000, 20000, 30000].map(d => <g key={d}><path d={`M${u(d)} 53v10`} stroke={tone.frame} strokeWidth="1.6" /><Label x={u(d)} y={46} size={13} mono weight={500} tone={c.muted}>{d === 0 ? '0' : d / 1000 + 'k'}</Label></g>)}{[-0.2, 0, 0.2, 0.4, 0.6].map(r => <g key={r}><path d={`M${v(r)} 123v10`} stroke={tone.frame} strokeWidth="1.6" /><Label x={v(r)} y={150} size={13} mono weight={500} tone={c.muted}>{String(r).replace('-', '−')}</Label></g>)}
    {[[10000, tone.fault, 'red', -12, 'end'], [24000, tone.derived, 'NIR', 12, 'start']].map(([d, color, t, dx, a]) => { const r = d * 0.0000275 - 0.2; return <g key={d}><circle cx={u(d)} cy="58" r="5.500" fill={color} /><Arrow x1={u(d)} y1={66} x2={v(r)} y2={120} color={color} /><circle cx={v(r)} cy="128" r="5.500" fill={color} /><Mark x={u(d) + dx} y={86} anchor={a} color={color}>{t}</Mark><Mark x={v(r) + dx} y={116} anchor={a} color={color}>{r.toFixed(3)}</Mark></g>; })}<Mark x={12} y={172} anchor="start">reflectance</Mark><Note x={390} y={172} anchor="end">stored 0 is not zero reflectance</Note></>;
}

function IndexBalance() {
  const cases = [['plants', 'Healthy vegetation', 66], ['burnt', 'Burn scar', 200], ['water', 'Open water', 334]];
  return <>{cases.map(([t, k, x]) => { const [red, nir] = [signatures[k][2], signatures[k][3]]; const n = spectralIndex(signatures[k], 'NDVI'); return <g key={t}><Mark x={x} y={20}>{t}</Mark><path d={`M${x - 48} 132H${x + 48}`} stroke={tone.frame} strokeWidth="1.8" /><rect x={x - 34} y={132 - 190 * red} width="28" height={190 * red} fill={tone.fault} fillOpacity=".45" stroke={tone.fault} strokeWidth="1.600" /><rect x={x + 6} y={132 - 190 * nir} width="28" height={190 * nir} fill={tone.derived} fillOpacity=".45" stroke={tone.derived} strokeWidth="1.600" /><Note x={x - 20} y={150}>red</Note><Note x={x + 20} y={150}>NIR</Note><Label x={x} y={174} size={15} mono>{n.toFixed(2).replace('-', '−')}</Label></g>; })}<Note x={200} y={196}>NDVI: above zero when NIR wins, below when red wins</Note></>;
}

function BeforeAfterFire() {
  const pairs = [['before', 0.48, 0.12, 106], ['after', 0.22, 0.38, 294]];
  return <>{pairs.map(([t, nir, swir, x]) => <g key={t}><Mark x={x} y={20}>{t}</Mark><path d={`M${x - 70} 122H${x + 70}`} stroke={tone.frame} strokeWidth="1.8" /><rect x={x - 48} y={122 - 180 * nir} width="36" height={180 * nir} fill={tone.derived} fillOpacity=".45" stroke={tone.derived} strokeWidth="1.8" /><rect x={x + 12} y={122 - 180 * swir} width="36" height={180 * swir} fill={tone.signal} fillOpacity=".45" stroke={tone.signal} strokeWidth="1.8" /><Note x={x - 30} y={140}>NIR</Note><Note x={x + 30} y={140}>SWIR2</Note><Label x={x} y={164} size={14} mono>{'NBR ' + ((nir - swir) / (nir + swir)).toFixed(2).replace('-', '−')}</Label></g>)}<Arrow x1={180} y1={76} x2={220} y2={76} color={tone.fault} width={3} /><Mark x={200} y={62} color={tone.fault}>fire</Mark><Label x={200} y={188} size={14} mono>dNBR = 0.60 + 0.27 = 0.87</Label></>;
}

export default {
  'reflect-and-emit': [174, ReflectAndEmit], 'gis-how-we-measure-from-a-distance': [180, PassiveActive], 'bands-as-grids': [176, BandsAsGrids],
  'light-ledger': [180, LightLedger], 'gis-remote-sensing-physics': [182, SignalPaths], 'cloud-and-window': [188, CloudAndWindow], 'layover-and-shadow': [192, LayoverShadow], 'passes-and-cloud': [162, PassesAndCloud],
  'band-response': [190, BandResponse], 'gis-spectral-signatures-resolution': [190, FourResolutions], 'three-signatures': [192, ThreeSignatures], 'finer-grid-same-detail': [186, FinerGridSameDetail],
  'gis-correction-environmental-indices': [182, StoredToReflectance], 'index-balance': [204, IndexBalance], 'before-after-fire': [198, BeforeAfterFire],
};
