import React from 'react';
import { Arrow, c, Label } from '../../../components/lab/SystemFigure.jsx';
import { Curve, FigurePlot, samples } from '../../../components/lab/FigurePlot.jsx';
import { Button, Cell, Heading, Lines, Screen, StateMark, tone } from '../parts.jsx';
import { colourRamps, forecastDots, lightness } from '../labs/models.js';

const fleet = [['North 07', '180 s', 'Stale'], ['East 04', '120 s', 'Current'], ['West 02', '40 s', 'Current'], ['South 01', 'no time', 'Unknown']];

function OverviewAndDetail() {
  return <>
    <Screen x={8} y={10} w={196} h={174} title="All stations">
      {fleet.map(([name, age, state], index) => <g key={name}>
        {index === 0 && <rect x="14" y="42" width="184" height="30" rx="4" fill={tone.person} fillOpacity=".14" stroke={tone.person} strokeWidth="1.6" />}
        <StateMark x={28} y={57 + index * 34} state={state} /><Label x={42} y={62 + index * 34} anchor="start" size={13} halo="none">{name}</Label><Label x={192} y={62 + index * 34} anchor="end" size={13} mono weight={500} halo="none">{age}</Label>
      </g>)}
    </Screen>
    <Arrow x1={206} y1={57} x2={236} y2={57} color={tone.person} />
    <Screen x={240} y={10} w={152} h={174} title="North 07">
      {[['Wind', '12 m/s'], ['Air', '14.2 °C'], ['Channel', 'N7-A'], ['Seen', '09:01']].map(([name, value], index) => <g key={name}>
        <Label x={252} y={62 + index * 34} anchor="start" size={13} weight={500} halo="none">{name}</Label><Label x={382} y={62 + index * 34} anchor="end" size={13} halo="none">{value}</Label></g>)}
    </Screen>
    <Label x={106} y={208} size={13} weight={500}>which one needs me?</Label><Label x={316} y={208} size={13} weight={500}>what is going on?</Label>
  </>;
}

function DigitsAligned() {
  const winds = ['8.5', '12.0', '0.0', null];
  return <>
    <Heading y={20}>Centred, with gaps</Heading><Heading x={212} y={20}>Digits line up, gaps named</Heading>
    <rect x="8" y="32" width="176" height="150" rx="6" fill={c.surface} stroke={c.axis} /><rect x="212" y="32" width="180" height="150" rx="6" fill={c.surface} stroke={c.axis} />
    <Label x={148} y={54} size={13} weight={700} halo="none">Wind</Label><Label x={380} y={54} anchor="end" size={13} weight={700} halo="none">Wind (m/s)</Label>
    {['West 02', 'North 07', 'East 04', 'South 01'].map((name, index) => <g key={name}>
      <Label x={18} y={82 + index * 28} anchor="start" size={13} weight={500} halo="none">{name}</Label><Label x={222} y={82 + index * 28} anchor="start" size={13} weight={500} halo="none">{name}</Label>
      {winds[index] === '0.0' ? null : winds[index] ? <Label x={148} y={82 + index * 28} size={13} mono halo="none">{winds[index].replace('.0', '')}</Label> : null}
      {winds[index] ? <Label x={380} y={82 + index * 28} anchor="end" size={13} mono halo="none">{winds[index]}</Label> : <Label x={380} y={82 + index * 28} anchor="end" size={13} tone={tone.stop} halo="none">no data</Label>}
    </g>)}
    <rect x="122" y="122" width="52" height="54" rx="6" fill="none" stroke={tone.stop} strokeWidth="1.8" strokeDasharray="4 3" />
    <Label x={96} y={204} size={13} tone={tone.stop}>calm, or no reading?</Label><Label x={302} y={204} size={13} tone={tone.good}>0.0 is a reading</Label>
  </>;
}

function EmptyKinds() {
  const pane = (x, y, title, lines, colour, action) => <g>
    <rect x={x} y={y} width="184" height="92" rx="6" fill={c.surface} stroke={colour} strokeWidth="1.8" />
    <Label x={x + 12} y={y + 24} anchor="start" size={13} weight={700} tone={colour} halo="none">{title}</Label>
    <Label x={x + 12} y={y + 44} anchor="start" size={13} weight={500} halo="none">{lines}</Label>
    {action && <Button x={x + 12} y={y + 54} w={action.length * 8 + 18} h={28}>{action}</Button>}
  </g>;
  return <>
    {pane(8, 10, 'No match', 'filter: wind above 30', tone.screen, 'Clear filter')}
    {pane(208, 10, 'Still loading', 'asking 4 stations', tone.limit)}
    {pane(8, 114, 'Not connected', 'last list from 09:01', tone.stop, 'Try again')}
    {pane(208, 114, 'Nothing set up yet', 'no station exists', tone.rest, 'Add a station')}
    <path d="M220 74H380" stroke={c.grid} strokeWidth="6" strokeLinecap="round" /><path d="M220 74H300" stroke={tone.limit} strokeWidth="6" strokeLinecap="round" />
  </>;
}

function RowsInPage() {
  return <>
    <Label x={86} y={20} size={13} weight={700}>1,000 stations</Label><Label x={292} y={20} size={13} weight={700}>what the page contains</Label>
    <rect x="46" y="30" width="80" height="196" rx="4" fill="none" stroke={c.axis} strokeDasharray="4 3" />
    {Array.from({ length: 26 }, (_, index) => { const inside = index >= 11 && index <= 14; return <path key={index} d={`M54 ${39 + index * 7.2}H118`} stroke={inside ? tone.screen : c.axis} strokeWidth={inside ? 4 : 2} strokeOpacity={inside ? 1 : 0.45} />; })}
    <path d="M128 114L200 58M128 142L200 190" stroke={tone.screen} strokeDasharray="4 3" />
    <Screen x={202} y={40} w={182} h={150} title="Rows 421 to 424">{['Lake 21', 'Lake 22', 'Lake 23', 'Lake 24'].map((name, index) => <Cell key={name} x={214} y={70 + index * 29} w={158} h={25}>{name}</Cell>)}</Screen>
    <Label x={294} y={214} size={13} tone={tone.stop}>find “North 07”: 0 results</Label>
    <Arrow x1={22} y1={62} x2={48} y2={62} color={tone.stop} /><Label x={86} y={246} size={13} weight={500}>North 07 is row 38</Label>
  </>;
}

function MarkAndChannels() {
  const readings = [[0, 11], [1, 11.6], [2, 12.8], [3, 14.2], [4, 14.8]];
  return <FigurePlot x={58} y={34} w={310} h={150} xDomain={[0, 4]} yDomain={[10, 16]} xTicks={[[0, '08:58'], [2, '09:00'], [4, '09:02']]} yTicks={[10, 12, 14, 16]} yLabel="air temperature (°C)" xLabel="time (UTC)">
    {(px, py) => <>
      <path d={`M${px(0)} ${py(14.2)}H${px(3)}V${py(10)}`} fill="none" stroke={tone.person} strokeWidth="2" strokeDasharray="5 4" />
      {readings.map(([x, y]) => <circle key={x} cx={px(x)} cy={py(y)} r={x === 3 ? 8 : 5.5} fill={tone.data} />)}
      <Label x={px(1.3)} y={py(14.2) - 8} size={13} tone={tone.person}>height: 14.2 °C</Label>
      <Label x={px(3) - 8} y={py(11.1)} anchor="end" size={13} tone={tone.person}>across: 09:01</Label>
      <Label x={px(3) - 4} y={py(15.3)} anchor="end" size={13} tone={tone.data}>mark: one reading</Label>
    </>}
  </FigurePlot>;
}

function SameSpeeds() {
  const speeds = [['A', 12], ['B', 11], ['C', 8], ['D', 10]];
  const x = index => 128 + index * 72;
  return <>
    {speeds.map(([name], index) => <Label key={name} x={x(index)} y={20} size={13} weight={700}>{name}</Label>)}
    <Label x={8} y={64} anchor="start" size={13} weight={700}>position</Label><path d="M96 100H392M96 34H392" stroke={c.grid} strokeWidth="1.4" />
    {speeds.map(([name, speed], index) => <circle key={name} cx={x(index)} cy={100 - speed * 5} r="6" fill={tone.data} />)}
    <Label x={8} y={142} anchor="start" size={13} weight={700}>area</Label>
    {speeds.map(([name, speed], index) => <circle key={name} cx={x(index)} cy="138" r={Math.sqrt(speed) * 6} fill={tone.data} fillOpacity=".55" stroke={tone.data} />)}
    <Label x={8} y={198} anchor="start" size={13} weight={700}>shade</Label>
    {speeds.map(([name, speed], index) => <rect key={name} x={x(index) - 24} y="176" width="48" height="36" rx="4" fill={tone.data} fillOpacity={speed / 14} stroke={tone.data} strokeOpacity=".6" />)}
  </>;
}

const wind = [[0, 9], [1, 9.6], [2, 9.2], [6, 13.4], [7, 13], [8, 13.6]];

function GapTrend() {
  const panel = (x, joined) => <FigurePlot x={x} y={54} w={134} h={104} xDomain={[0, 8]} yDomain={[6, 16]} xTicks={[[0, '09:00'], [8, '09:08']]} yTicks={[[6, joined ? '6' : ''], [11, joined ? '11' : ''], [16, joined ? '16' : '']]}>
    {(px, py) => <>
      {joined ? <><Curve points={wind} px={px} py={py} tone={tone.data} /><Curve points={wind.slice(2, 4)} px={px} py={py} tone={tone.stop} width={3} /></>
        : <><rect x={px(2)} y={py(16)} width={px(6) - px(2)} height="104" fill={tone.limit} fillOpacity=".16" /><Curve points={wind.slice(0, 3)} px={px} py={py} tone={tone.data} /><Curve points={wind.slice(3)} px={px} py={py} tone={tone.data} />
          <Lines x={px(4)} y={py(12)} lines={['no', 'data']} tone={tone.limit} /></>}
      {wind.map(([t, v]) => <circle key={t} cx={px(t)} cy={py(v)} r="4" fill={tone.data} />)}
    </>}
  </FigurePlot>;
  return <>
    <Heading x={36} y={20} tone={tone.stop}>Line across the gap</Heading><Heading x={234} y={20} tone={tone.good}>Gap left open</Heading>
    <Label x={6} y={40} anchor="start" size={13} weight={500}>wind (m/s)</Label>
    {panel(38, true)}{panel(236, false)}
    <Label x={105} y={204} size={13} weight={500}>a steady rise?</Label><Label x={303} y={204} size={13} weight={500}>nobody knows</Label>
  </>;
}

const trends = [['North 07', t => 11 + Math.sin(t * 1.2)], ['East 04', t => 9 + 0.5 * Math.sin(t)], ['West 02', t => 8 + 5 / (1 + Math.exp(-3 * (t - 5)))]];

function SmallMultiples() {
  return <>
    {trends.map(([name, fn], row) => { const y = 26 + row * 58; const py = value => y + 44 - (value - 5) * 44 / 10; const px = t => 92 + t * 34; return <g key={name}>
      <Label x={8} y={y + 26} anchor="start" size={13} weight={700}>{name}</Label><path d={`M92 ${y}H364M92 ${y + 44}H364`} stroke={c.grid} strokeWidth="1.2" />
      <Curve points={samples(fn, 0, 8, 60)} px={px} py={py} tone={tone.data} /><Label x={388} y={y + 9} anchor="end" size={13} mono weight={500} tone={c.muted}>15</Label><Label x={388} y={y + 44} anchor="end" size={13} mono weight={500} tone={c.muted}>5</Label>
    </g>; })}
    <path d="M262 16V206" stroke={tone.person} strokeWidth="2" strokeDasharray="5 4" /><Label x={262} y={222} size={13} tone={tone.person}>09:05</Label><Label x={92} y={222} size={13} mono weight={500} tone={c.muted}>09:00</Label><Label x={92} y={16} anchor="start" size={13} weight={500}>wind (m/s)</Label>
  </>;
}

function MapTableTrend() {
  return <>
    <Screen x={8} y={10} w={120} h={150} title="Where">
      <path d="M12 118C40 92 58 132 84 104S112 82 124 90V156H12Z" fill={tone.rest} fillOpacity=".16" />
      <path d="M52 62l8 14h-16Z" fill={tone.data} /><circle cx="52" cy="71" r="17" fill="none" stroke={tone.person} strokeWidth="2.4" /><Label x={74} y={76} anchor="start" size={13} halo="none">N 07</Label>
      <circle cx="92" cy="110" r="5" fill={tone.data} /><circle cx="40" cy="134" r="5" fill={tone.data} /></Screen>
    <Screen x={138} y={10} w={118} h={150} title="How much">
      <rect x="143" y="44" width="108" height="28" rx="4" fill={tone.person} fillOpacity=".14" stroke={tone.person} strokeWidth="1.8" />
      {[['N 07', '12.0'], ['E 04', '11.0'], ['W 02', '8.5']].map(([name, value], index) => <g key={name}><Label x={150} y={63 + index * 32} anchor="start" size={13} halo="none">{name}</Label><Label x={244} y={63 + index * 32} anchor="end" size={13} mono halo="none">{value}</Label></g>)}</Screen>
    <Screen x={266} y={10} w={126} h={150} title="Since when">
      <Label x={276} y={56} anchor="start" size={13} tone={tone.person} halo="none">N 07</Label><path d="M278 140H382" stroke={c.axis} /><path d="M278 128L292 124L306 126L320 112L334 92L348 82" fill="none" stroke={tone.data} strokeWidth="2.2" /><circle cx="348" cy="82" r="5" fill={tone.data} /></Screen>
    <Label x={200} y={184} size={13} weight={500}>one selection, one time window: 08:01 to 09:01</Label>
  </>;
}

function ThreeScales() {
  const strip = (y, colours, left, middle, right, name) => <g>
    <Label x={8} y={y - 8} anchor="start" size={13} weight={700}>{name}</Label>
    {colours.map((colour, index) => <rect key={index} x={8 + index * 384 / colours.length} y={y} width={384 / colours.length + 0.5} height="26" fill={colour} />)}
    <Label x={8} y={y + 42} anchor="start" size={13} mono weight={500}>{left}</Label><Label x={200} y={y + 42} size={13} mono weight={500}>{middle}</Label><Label x={392} y={y + 42} anchor="end" size={13} mono weight={500}>{right}</Label></g>;
  return <>
    {strip(28, colourRamps.sequential, '0', '10', '20 m/s', 'From low to high: wind speed')}
    {strip(112, colourRamps.diverging, '−5', '0', '+5 °C', 'Both sides of a centre: warmer or colder than normal')}
    <Label x={8} y={188} anchor="start" size={13} weight={700}>Kinds without an order: sensor type</Label>
    {[['vane', '#0f766e'], ['cup', '#b45309'], ['sonic', '#6d28d9']].map(([name, colour], index) => <g key={name}><rect x={8 + index * 130} y="198" width="26" height="26" rx="4" fill={colour} /><Label x={42 + index * 130} y={216} anchor="start" size={13} weight={500}>{name}</Label></g>)}
  </>;
}

function RampLightness() {
  const ramp = (y, colours, name) => {
    const px = index => 60 + (index + 0.5) * 320 / colours.length;
    const py = value => y + 106 - value * 0.68;
    return <g>
      <Label x={60} y={y - 8} anchor="start" size={13} weight={700}>{name}</Label>
      {colours.map((colour, index) => <rect key={index} x={60 + index * 320 / colours.length} y={y} width={320 / colours.length + 0.5} height="24" fill={colour} />)}
      <path d={`M60 ${py(0)}H380M60 ${py(100)}H380`} stroke={c.grid} /><Label x={52} y={py(0) + 4} anchor="end" size={13} weight={500}>dark</Label><Label x={52} y={py(100) + 5} anchor="end" size={13} weight={500}>light</Label>
      <path d={'M' + colours.map((colour, index) => `${px(index)} ${py(lightness(colour))}`).join('L')} fill="none" stroke={tone.person} strokeWidth="2.6" />
    </g>;
  };
  return <>{ramp(28, colourRamps.sequential, 'Viridis: lighter at every step')}{ramp(170, colourRamps.rainbow, 'Rainbow: up, flat, then down')}</>;
}

function HoleOrCalm() {
  const field = [[4, 5, 6, 6], [2, 0, 5, 7], [3, 2, null, 6], [4, 4, 5, 6]];
  const grid = (x, honest) => field.map((row, r) => row.map((value, col) => {
    const missing = value === null;
    const px = x + col * 42;
    const py = 34 + r * 34;
    return <g key={r + '-' + col}><rect x={px} y={py} width="42" height="34" fill={missing && honest ? c.plot : colourRamps.sequential[value ?? 0]} stroke={c.plot} />
      {missing && honest && <path d={`M${px + 2} ${py + 32}L${px + 32} ${py + 2}M${px + 14} ${py + 32}L${px + 40} ${py + 6}M${px + 2} ${py + 20}L${px + 20} ${py + 2}M${px + 28} ${py + 32}L${px + 40} ${py + 20}`} stroke={c.ink} strokeWidth="1.6" />}</g>;
  }));
  return <>
    <Heading y={20} tone={tone.stop}>Two calm places?</Heading><Heading x={222} y={20} tone={tone.good}>One calm, one unknown</Heading>
    {grid(8, false)}{grid(222, true)}
    {[8, 222].map(x => <g key={x}><circle cx={x + 63} cy="85" r="22" fill="none" stroke={tone.person} strokeWidth="2.4" /><circle cx={x + 105} cy="119" r="22" fill="none" stroke={tone.person} strokeWidth="2.4" /></g>)}
    <rect x="8" y="186" width="24" height="18" fill={colourRamps.sequential[0]} /><Label x={38} y={200} anchor="start" size={13} weight={500}>0 m/s or no reading</Label>
    <rect x="222" y="186" width="24" height="18" fill={c.plot} stroke={c.ink} /><path d="M224 202L238 188M234 202L244 192" stroke={c.ink} strokeWidth="1.6" /><Label x={252} y={200} anchor="start" size={13} weight={500}>no reading</Label>
  </>;
}

function ForecastViews() {
  const x = value => 20 + value * 15;
  return <>
    <Heading y={20}>90% interval</Heading>
    <rect x={x(7.065)} y="42" width={x(16.935) - x(7.065)} height="26" rx="4" fill={tone.data} fillOpacity=".25" stroke={tone.data} strokeWidth="2" /><circle cx={x(12)} cy="55" r="6" fill={tone.data} />
    <Label x={x(7.065) - 6} y={60} anchor="end" size={13} mono>7.1</Label><Label x={x(16.935) + 6} y={60} anchor="start" size={13} mono>16.9</Label><Label x={x(12)} y={34} size={13}>centre 12</Label>
    <Heading y={104}>20 dots, 5% each</Heading>
    {forecastDots.map((value, index) => <circle key={index} cx={x(value)} cy={index % 2 ? 142 : 124} r="6" fill={value > 15 ? tone.stop : tone.data} />)}
    <path d={`M${x(15)} 72V164`} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="6 4" /><Label x={x(15) + 8} y={90} anchor="start" size={13} tone={tone.limit}>limit 15 m/s</Label>
    <path d="M20 164H380" stroke={c.axis} strokeWidth="1.6" />{[0, 6, 12, 18, 24].map(value => <Label key={value} x={x(value)} y={184} size={13} mono weight={500}>{value}</Label>)}
    <Label x={200} y={206} size={13} weight={500}>next wind reading (m/s)</Label><Label x={386} y={130} anchor="end" size={13} tone={tone.stop}>3 of 20</Label>
  </>;
}

function TailBeyond() {
  const bell = value => Math.exp(-(((value - 12) / 3) ** 2) / 2);
  return <FigurePlot x={20} y={18} w={360} h={140} xDomain={[2, 22]} yDomain={[0, 1.05]} xTicks={[3, 6, 9, 12, 15, 18, 21]} xLabel="next wind reading (m/s)">
    {(px, py) => <>
      <path d={'M' + samples(bell, 15, 22, 40).map(([x, y]) => `${px(x)} ${py(y)}`).join('L') + `V${py(0)}H${px(15)}Z`} fill={tone.stop} fillOpacity=".35" />
      <Curve points={samples(bell, 2, 22)} px={px} py={py} tone={tone.data} /><path d={`M${px(15)} ${py(0)}V${py(0.92)}`} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="6 4" />
      <Label x={px(12)} y={py(0.3)} size={13} tone={tone.data}>84.1% up to 15</Label><Label x={px(16.4)} y={py(0.55)} anchor="start" size={13} tone={tone.stop}>15.9% above</Label>
      <Arrow x1={px(12)} y1={py(0.6)} x2={px(15) - 2} y2={py(0.6)} color={c.ink} /><Label x={px(13.4)} y={py(0.67)} size={13}>3 m/s</Label>
    </>}
  </FigurePlot>;
}

function BandsOrPaths() {
  const size = 17;
  return <>
    {Array.from({ length: 100 }, (_, index) => {
      const column = index % 10;
      const row = Math.floor(index / 10);
      const inside = column < 9 && row < 9;
      return <rect key={index} x={20 + column * size} y={36 + row * size} width={size - 3} height={size - 3} rx="2" fill={inside ? tone.good : tone.stop} fillOpacity={inside ? 0.5 : column === 9 && row === 9 ? 0.8 : 0.35} />;
    })}
    <path d="M20 30H170" stroke={tone.good} strokeWidth="3" /><Label x={95} y={20} size={13}>1st reading in its band: 90</Label>
    <path d="M196 36V186" stroke={tone.good} strokeWidth="3" /><Lines x={206} y={62} anchor="start" lines={['2nd reading in', 'its band: 90']} />
    <Lines x={206} y={124} anchor="start" gap={19} tone={tone.good} lines={['both inside: 81', '9 × 9 squares']} /><Lines x={206} y={176} anchor="start" gap={19} tone={tone.stop} lines={['at least one outside: 19']} />
    <Label x={105} y={226} size={13} weight={500}>100 equally likely futures</Label>
  </>;
}

export default {
  'ux-data-dense-tables-workflows': [220, OverviewAndDetail],
  'digits-aligned': [214, DigitsAligned],
  'empty-kinds': [216, EmptyKinds],
  'rows-in-page': [256, RowsInPage],
  'mark-and-channels': [234, MarkAndChannels],
  'same-speeds': [222, SameSpeeds],
  'ux-scientific-viz-marks-channels': [214, GapTrend],
  'small-multiples': [232, SmallMultiples],
  'map-table-trend': [196, MapTableTrend],
  'ux-colormaps-perceptual-uniformity': [234, ThreeScales],
  'ramp-lightness': [290, RampLightness],
  'hole-or-calm': [214, HoleOrCalm],
  'ux-uncertainty-visualization': [216, ForecastViews],
  'tail-beyond-limit': [208, TailBeyond],
  'bands-or-paths': [236, BandsOrPaths],
};
