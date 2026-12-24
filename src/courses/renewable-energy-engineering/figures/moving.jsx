import React from 'react';
import { windPower } from '../labs/models.js';
import {
  Arrow, c, Curve, Dimension, FigurePlot, FlowBand, Ground, Mark, Note, Pole, samples, tone, Water, Wheel, WindTurbine, Wire,
} from './parts.jsx';

const electrical = speed => windPower(speed).electricalKw;

function WindWithHeight() {
  const speed = h => 6 * (h / 20) ** 0.2;
  return <>
    <Ground y={186} /><WindTurbine x={286} y={186} h={118} r={56} turn={18} /><Pole x={150} y={186} h={118} /><circle cx="140" cy="68" r="4" fill={tone.flow} /><circle cx="160" cy="68" r="4" fill={tone.flow} />
    {[10, 40, 70, 100].map(h => <g key={h}><Arrow x1={14} y1={186 - h * 1.18} x2={14 + speed(h) * 11} y2={186 - h * 1.18} color={tone.flow} width={2.6} /></g>)}<path d={'M' + samples(h => 14 + speed(h) * 11, 1, 125, 40).map(([h, x]) => `${x.toFixed(1)} ${(186 - h * 1.18).toFixed(1)}`).join('L')} fill="none" stroke={tone.flow} strokeWidth="1.6" strokeDasharray="4 3" />
    <Mark x={60} y={24}>wind speed</Mark><Mark x={150} y={46}>sensor</Mark><Wire d="M166 68H276" tone={c.muted} dash="3 4" width={1.4} /><Note x={222} y={60}>same height</Note><Mark x={344} y={176}>hub: 100 m</Mark><Note x={86} y={206}>slower near the ground</Note>
  </>;
}

function TwoHours() {
  return <FigurePlot x={52} y={30} w={318} h={140} xDomain={[0, 15]} yDomain={[0, 900]} xTicks={[0, 3, 6, 9, 12, 15]} yTicks={[0, 400, 800]} xLabel="Wind speed (m/s)" yLabel="Electrical power (kW)">{(px, py) => <>
    <Curve points={samples(electrical, 0, 15, 150)} px={px} py={py} tone={tone.electric} width={3} /><Wire d={`M${px(6)} ${py(88.9)}L${px(12)} ${py(800)}`} tone={tone.lost} width={2} dash="6 4" />
    {[[6, 88.9], [12, 800]].map(([v, p]) => <circle key={v} cx={px(v)} cy={py(p)} r="5.5" fill={tone.electric} />)}<circle cx={px(9)} cy={py(444.4)} r="5.5" fill={tone.lost} /><circle cx={px(9)} cy={py(330.2)} r="5.5" fill={c.plot} stroke={tone.electric} strokeWidth="2.6" />
    <Mark x={px(9) - 10} y={py(455)} anchor="end" color={tone.lost}>mean of two hours: 444</Mark><Mark x={px(9) + 10} y={py(300) + 8} anchor="start">curve at 9: 330</Mark>
  </>}</FigurePlot>;
}

const weibull = v => 1 - Math.exp(-((v / 8.46) ** 3));

function WindShares() {
  return <FigurePlot x={50} y={30} w={320} h={134} xDomain={[0, 18]} yDomain={[0, 1]} xTicks={[0, 6, 9, 18]} yTicks={[[0, '0'], [0.3, '0.3'], [0.7, '0.7'], [1, '1']]} xLabel="Wind speed (m/s)" yLabel="Share of hours at or below">{(px, py) => <>
    <rect x={px(6)} y={py(1)} width={px(9) - px(6)} height={py(0) - py(1)} fill={tone.flow} fillOpacity=".14" /><Curve points={samples(weibull, 0, 18, 90)} px={px} py={py} tone={tone.flow} width={3} />
    {[[6, 0.3], [9, 0.7]].map(([v, f]) => <circle key={v} cx={px(v)} cy={py(f)} r="5.5" fill={tone.flow} />)}<Dimension x1={px(9) + 16} x2={px(9) + 16} y1={py(0.7)} y2={py(0.3)} /><Mark x={px(9) + 28} y={py(0.5) + 5} anchor="start">40% of the hours</Mark><Note x={px(9) + 28} y={py(0.5) + 22} anchor="start">lie between 6 and 9</Note>
  </>}</FigurePlot>;
}

function EveningCalm() {
  const wind = [2, 2, 1, 1, 1, 1, 2, 2];
  return <FigurePlot x={44} y={30} w={326} h={106} xDomain={[0, 24]} yDomain={[0, 3]} xTicks={[0, 6, 12, 18, 24]} yTicks={[0, 1, 2]} xLabel="Hour of the day" yLabel="Wind output (kW)">{(px, py) => <>
    {wind.map((kw, k) => <rect key={k} x={px(3 * k)} y={py(kw)} width={px(3) - px(0)} height={py(0) - py(kw)} fill={k > 5 ? tone.lost : tone.electric} fillOpacity={k > 5 ? 0.12 : 0.32} stroke={k > 5 ? tone.lost : tone.electric} strokeWidth="1.8" strokeDasharray={k > 5 ? '5 4' : undefined} />)}
    <Mark x={px(9)} y={py(2.25)}>24 kWh still arrives</Mark><Mark x={px(21)} y={py(2.25)} color={tone.lost}>12 kWh missing</Mark>
  </>}</FigurePlot>;
}

function AirTube() {
  return <>
    <path d="M40 40H250M40 144H250" stroke={tone.flow} strokeWidth="1.8" /><path d="M40 40H250A18 52 0 0 1 250 144H40A18 52 0 0 1 40 40Z" fill={tone.flow} fillOpacity=".14" /><ellipse cx="40" cy="92" rx="18" ry="52" fill={tone.flow} fillOpacity=".14" stroke={tone.flow} strokeWidth="1.8" strokeDasharray="4 3" />
    <ellipse cx="250" cy="92" rx="18" ry="52" fill={c.plot} fillOpacity=".7" stroke={c.ink} strokeWidth="2.2" /><path d="M250 92V41M250 92L264 126M250 92L236 126" stroke={c.ink} strokeWidth="4" strokeLinecap="round" /><circle cx="250" cy="92" r="5" fill={c.ink} />
    {[68, 92, 116].map(y => <Arrow key={y} x1={74} y1={y} x2={150} y2={y} color={tone.flow} width={2.8} />)}<Mark x={150} y={26}>air that arrives in one second</Mark><Dimension x1={286} x2={286} y1={40} y2={144} /><Mark x={298} y={90} anchor="start">rotor 50 m</Mark>
    <Note x={200} y={176}>Twice the speed brings twice the air, and each kilogram</Note><Note x={200} y={193}>carries four times the energy: 2 × 4 = 8 times the power.</Note>
  </>;
}

function BladeForces() {
  const [x, y] = [150, 128];
  return <>
    <g transform={`rotate(-14 ${x} ${y})`}><path d={`M${x - 52} ${y}C${x - 50} ${y - 24} ${x} ${y - 22} ${x + 62} ${y + 4}C${x + 10} ${y + 8} ${x - 44} ${y + 14} ${x - 52} ${y}Z`} fill={tone.world} fillOpacity=".3" stroke={c.ink} strokeWidth="2" /></g>
    <Arrow x1={26} y1={172} x2={92} y2={146} color={tone.flow} width={3.4} /><Mark x={24} y={194} anchor="start">air that the blade meets</Mark><Arrow x1={x - 14} y1={y - 12} x2={x - 40} y2={y - 86} color={tone.electric} width={3.6} /><Mark x={x - 46} y={y - 94}>lift</Mark><Arrow x1={x - 14} y1={y - 12} x2={x + 16} y2={y - 24} color={tone.lost} width={3} /><Mark x={x + 22} y={y - 24} anchor="start">drag</Mark>
    <Arrow x1={x - 72} y1={y - 12} x2={x - 126} y2={y - 12} color={c.ink} width={2.4} /><Mark x={56} y={y - 24}>blade moves</Mark><Note x={250} y={60} anchor="start">Lift leans forward,</Note><Note x={250} y={77} anchor="start">so part of it pulls</Note><Note x={250} y={94} anchor="start">the blade round.</Note><Note x={250} y={126} anchor="start">Drag holds it back.</Note>
  </>;
}

function BetzTube() {
  return <>
    <path d="M10 72C120 72 130 62 196 52C264 42 280 26 390 26V170C280 170 264 154 196 144C130 134 120 124 10 124Z" fill={tone.flow} fillOpacity=".16" stroke={tone.flow} strokeWidth="1.8" /><path d="M196 46V150" stroke={c.ink} strokeWidth="5" strokeLinecap="round" /><circle cx="196" cy="98" r="6" fill={c.ink} />
    <Arrow x1={24} y1={98} x2={114} y2={98} color={tone.flow} width={3.4} /><Arrow x1={136} y1={98} x2={184} y2={98} color={tone.flow} width={3.4} /><Arrow x1={296} y1={98} x2={326} y2={98} color={tone.flow} width={3.4} />
    <Mark x={62} y={88}>12 m/s</Mark><Mark x={158} y={88}>8</Mark><Mark x={312} y={88}>4 m/s</Mark><Mark x={196} y={34}>rotor</Mark><Note x={62} y={194}>arrives fast</Note><Note x={196} y={194}>two thirds here</Note><Note x={326} y={194}>leaves slowly</Note>
  </>;
}

function ControlRegions() {
  return <FigurePlot x={52} y={34} w={326} h={130} xDomain={[0, 30]} yDomain={[0, 1000]} xTicks={[0, 3, 12, 25]} yTicks={[0, 400, 800]} xLabel="Wind speed (m/s)" yLabel="Electrical power (kW)">{(px, py) => <>
    {[[3, 12, tone.electric], [12, 25, tone.sun]].map(([a, b, color]) => <rect key={a} x={px(a)} y={py(1000)} width={px(b) - px(a)} height={py(0) - py(1000)} fill={color} fillOpacity=".12" />)}
    <Curve points={[...samples(electrical, 0, 24.99, 160), [25, 0], [30, 0]]} px={px} py={py} tone={tone.electric} width={3} /><Mark x={px(5.7)} y={py(560)}>catch all</Mark><Mark x={px(5.7)} y={py(560) + 17}>it can</Mark><Mark x={px(18.5)} y={py(460)}>let the extra</Mark><Mark x={px(18.5)} y={py(460) + 17}>wind spill past</Mark><Mark x={px(27.5)} y={py(460) + 8}>stop</Mark>
  </>}</FigurePlot>;
}

function WakeBehind() {
  return <>
    <Ground y={170} /><path d="M112 32L374 8V160L112 128Z" fill={tone.lost} fillOpacity=".12" /><WindTurbine x={106} y={170} h={90} r={48} turn={10} /><WindTurbine x={300} y={170} h={90} r={48} turn={42} />
    {[50, 82, 114].map(y => <Arrow key={y} x1={8} y1={y} x2={66} y2={y} color={tone.flow} width={3} />)}{[50, 82, 114].map(y => <Arrow key={y} x1={186} y1={y} x2={222} y2={y} color={tone.flow} width={3} dashed="5 3" />)}<Mark x={36} y={34}>10 m/s</Mark><Mark x={204} y={34}>9 m/s</Mark><Mark x={200} y={146} color={tone.lost}>wake</Mark><Note x={200} y={194}>The second turbine meets slower, rougher air.</Note>
  </>;
}

function Head() {
  return <>
    <Water x={8} y={40} w={118} h={74} /><path d="M126 26H146L176 176H126Z" fill={tone.world} fillOpacity=".35" stroke={tone.world} strokeWidth="2" /><Wire d="M112 98L212 164H232" tone={tone.flow} width={9} /><Water x={262} y={172} w={130} h={28} /><path d="M8 114H126V176H262V200H8Z" fill={tone.world} fillOpacity=".22" />
    <rect x="224" y="126" width="56" height="50" rx="4" fill={c.plot} stroke={c.ink} strokeWidth="2" /><Wheel x={252} y={158} r={13} color={tone.electric} turn={15} /><Mark x={67} y={62}>stored water</Mark><Mark x={188} y={196}>penstock</Mark><Mark x={334} y={192}>river</Mark>
    <Wire d="M150 40H388" tone={c.muted} dash="3 4" width={1.4} /><Wire d="M284 172H388" tone={c.muted} dash="3 4" width={1.4} /><Dimension x1={376} x2={376} y1={40} y2={168} /><Mark x={354} y={86} anchor="end">usable drop 30 m</Mark><Mark x={354} y={104} anchor="end">flow 2 m³/s</Mark><Arrow x1={284} y1={138} x2={304} y2={138} color={tone.electric} width={2.6} /><Mark x={310} y={143} anchor="start" color={tone.electric}>500 kW</Mark>
  </>;
}

function PumpedCycle() {
  const side = (x, title, up) => <g transform={`translate(${x} 0)`}>
    <Mark x={94} y={18}>{title}</Mark><Water x={14} y={46} w={64} h={22} /><Wire d="M14 38V68H78V38" width={2} /><Water x={112} y={140} w={64} h={22} /><Wire d="M112 132V162H176V132" width={2} /><Wire d="M66 68L112 150" tone={tone.flow} width={7} />
    <Arrow x1={up ? 112 : 78} y1={up ? 116 : 62} x2={up ? 82 : 108} y2={up ? 62 : 116} color={tone.flow} width={2.6} /><Wheel x={92} y={122} r={13} color={tone.electric} />
  </g>;
  return <>{side(0, 'pump up', true)}{side(204, 'let it down', false)}<Mark x={39} y={128} color={tone.electric}>100 kWh in</Mark><Mark x={150} y={88}>90 kWh stored</Mark><Mark x={243} y={128} color={tone.electric}>81 kWh out</Mark><Wire d="M202 30V176" tone={c.grid} width={1.5} /><Note x={200} y={196}>In this example each direction keeps 90%.</Note></>;
}

function ReservoirClaims() {
  const layer = (y, h, color, title, note, water) => <g><rect x="16" y={y} width="150" height={h} fill={water ? tone.flow : color} fillOpacity={water ? 0.3 : 0.08} /><Wire d={`M16 ${y}H196`} tone={color} dash="5 3" width={1.6} /><Mark x={202} y={y + h / 2} anchor="start">{title}</Mark><Note x={202} y={y + h / 2 + 17} anchor="start">{note}</Note></g>;
  return <>{layer(20, 40, tone.lost, 'kept empty', 'room to catch a flood', false)}{layer(60, 62, tone.flow, 'water for the turbines', 'and other users', true)}{layer(122, 42, tone.world, 'lowest allowed level', 'fish, water supply, intake', true)}<path d="M166 10H178L196 172H166Z" fill={tone.world} fillOpacity=".5" stroke={tone.world} strokeWidth="1.8" /><Wire d="M16 10V166H176" width={2} /><FlowBand x1={150} y1={188} x2={206} y2={188} size={8} tone={tone.flow} /><Mark x={216} y={193} anchor="start">always some for the river</Mark></>;
}

export default {
  'wind-with-height': [216, WindWithHeight], 'two-hours': [218, TwoHours], 'wind-shares': [212, WindShares], 'evening-calm': [184, EveningCalm],
  'air-tube': [204, AirTube], 'blade-forces': [204, BladeForces], 'betz-tube': [204, BetzTube], 'control-regions': [212, ControlRegions], 'wake-behind': [204, WakeBehind],
  hydropower: [208, Head], 'pumped-cycle': [206, PumpedCycle], 'reservoir-claims': [204, ReservoirClaims],
};
