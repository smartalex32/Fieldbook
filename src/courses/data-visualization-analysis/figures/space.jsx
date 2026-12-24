import React from 'react';
import { Arrow, c, Label } from '../../../components/lab/SystemFigure.jsx';
import { colourPosition } from '../labs/models.js';
import { alongDirection, cedarField, cellTemperature, contourLine, correlation, firstComponent, lakeField, mapStretch, pointsAlong, surfaceTemperature, surfaceView, windTemperature } from '../labs/space-models.js';
import { CellText, Chart, ClearCellText, ColourBar, directionColour, Line, Lines, Mark, MissingCell, Note, scaleColour, terrainTone, tone, Verdict } from '../parts.jsx';
import { observations } from '../study/cedar-basin.js';

const steps = (from, to, count) => Array.from({ length: count + 1 }, (_, index) => from + (to - from) * index / count);
const centres = [0, 100, 200];
const signedText = value => (value > 0 ? '+' : value < 0 ? '−' : '') + Math.abs(value);

function BetweenMeasurements() {
  const known = [[0, 18], [2, 22], [4, 20]];
  const smooth = steps(0, 4, 40).map(x => [x, 18 + 3.5 * x - 0.75 * x * x]);
  const dip = smooth.map(([x, value]) => [x, value + (x > 2 ? -7 * Math.sin(Math.PI * (x - 2) / 2) : 0)]);
  return <Chart x={44} y={32} w={336} h={128} xDomain={[-0.1, 4.1]} yDomain={[13, 24]} yTicks={[15, 20]} xTicks={[0, 1, 2, 3, 4]} xTitle="distance along the valley (km)" yTitle="temperature (°C)">
    {(px, py) => <><Line points={smooth} px={px} py={py} tone={tone.model} /><Line points={dip.filter(([x]) => x >= 2)} px={px} py={py} tone={tone.stop} dash="7 5" />{known.map(([x, value]) => <Mark key={x} x={px(x)} y={py(value)} r={7} />)}
      <Note x={px(3)} y={py(22.6)} tone={tone.model}>smooth guess</Note><Note x={px(2.15)} y={py(14.2)} anchor="end" tone={tone.stop}>a cold hollow would fit too</Note></>}
  </Chart>;
}

function NumberOrArrow() {
  const cell = 46;
  const grid = (x, draw) => centres.flatMap((_, column) => centres.map((__, row) => draw(x + column * cell, 32 + row * cell, column, 2 - row)));
  return <>
    <Label x={91} y={18} weight={700}>temperature: a number</Label><Label x={305} y={18} weight={700}>wind: an arrow</Label>
    {grid(22, (x, y, column, row) => { const value = 18 + 2 * column + row; return <g key={column + '/' + row}><rect x={x} y={y} width={cell} height={cell} fill={scaleColour((value - 17) / 10)} stroke={c.plot} /><CellText position={(value - 17) / 10} x={x + 23} y={y + 28}>{value}</CellText></g>; })}
    {grid(236, (x, y, column, row) => <g key={column + '/' + row}><rect x={x} y={y} width={cell} height={cell} fill="none" stroke={c.grid} /><Arrow x1={x + 14 - row * 2} y1={y + 32} x2={x + 26 + column * 4 - row * 2} y2={y + 24 - row * 6} color={c.ink} /></g>)}
    <Note x={91} y={188} tone={c.muted}>°C in each cell</Note><Note x={305} y={188} tone={c.muted}>longer means faster</Note>
  </>;
}

function PaletteKinds() {
  const row = (y, title, note, children) => <g><Label x={12} y={y + 8} anchor="start" weight={700}>{title}</Label><Note x={12} y={y + 25} anchor="start" weight={500} tone={c.muted}>{note}</Note>{children}</g>;
  return <>
    {row(18, 'Sequential', 'more or less', <>{[18, 20, 22, 24, 26].map((value, index) => <g key={value}><rect x={160 + index * 44} y={10} width="44" height="26" fill={scaleColour(index / 4)} stroke={c.plot} /><Note x={182 + index * 44} y={53} mono weight={500} tone={c.muted}>{value}</Note></g>)}</>)}
    {row(82, 'Diverging', 'below or above zero', <>{[-4, -2, 0, 2, 4].map((value, index) => <g key={value}><rect x={160 + index * 44} y={74} width="44" height="26" fill={scaleColour(index / 4, 'diverging')} stroke={value ? c.plot : c.axis} /><Note x={182 + index * 44} y={117} mono weight={500} tone={c.muted}>{signedText(value)}</Note></g>)}</>)}
    {row(146, 'Qualitative', 'names, no order', <>{[[tone.valley, 'Valley'], [tone.ridge, 'Ridge'], [tone.data, 'Lake']].map(([colour, name], index) => <g key={name}><rect x={160 + index * 74} y={138} width="68" height="26" rx="3" fill={colour} fillOpacity=".55" /><Note x={194 + index * 74} y={181}>{name}</Note></g>)}</>)}
    {row(236, 'Cyclic', 'the end meets the start', <>{steps(0, 23, 23).map(index => {
      const point = turn => `${(270 + 34 * Math.sin(turn * Math.PI / 12)).toFixed(1)} ${(246 - 34 * Math.cos(turn * Math.PI / 12)).toFixed(1)}`;
      return <path key={index} d={`M270 246L${point(index)}L${point(index + 1.05)}Z`} fill={directionColour(index / 24)} />;
    })}<circle cx="270" cy="246" r="17" fill={c.plot} />{[['N', 270, 206], ['E', 316, 251], ['S', 270, 295], ['W', 224, 251]].map(([name, x, y]) => <Note key={name} x={x} y={y}>{name}</Note>)}</>)}
  </>;
}

function RainbowEdges() {
  const strip = (y, palette, title, bad) => <g><Verdict y={y - 10} bad={bad}>{title}</Verdict>{steps(0, 199, 199).map(index => <rect key={index} x={20 + index * 1.8} y={y} width="2.2" height="34" shapeRendering="crispEdges" fill={scaleColour(index / 199, palette)} />)}</g>;
  return <>{strip(30, 'rainbow', 'Rainbow: stripes and false borders', true)}{strip(98, 'sequential', 'One colour: a smooth rise')}
    {[18, 20, 22, 24, 26].map((value, index) => <Note key={value} x={24 + index * 88} y={150} mono weight={500} tone={c.muted}>{value}</Note>)}<Note x={200} y={168} tone={c.muted}>temperature (°C), rising evenly</Note></>;
}

function EndsAndGaps() {
  const cells = [-6, -4, -2, 0, 2, 4, 6, null];
  return <>{cells.map((value, index) => {
    const x = 14 + index * 47;
    return value === null ? <g key="gap"><MissingCell x={x} y={34} w={44} h={44} /><Lines x={x + 20} y={96} lines={['no', 'data']} tone={tone.stop} /></g> : <g key={value}>
      <rect x={x} y="34" width="44" height="44" fill={scaleColour(colourPosition(value, 4, 'diverging').position, 'diverging')} stroke={value === 0 ? c.axis : c.plot} />
      {Math.abs(value) > 4 && <path d={`M${x + 44} 34h-15l15 15Z`} fill={c.ink} stroke={c.plot} />}
      <Note x={x + 22} y={96} mono>{signedText(value)}</Note></g>;
  })}
    <Note x={36} y={22}>beyond</Note><Note x={318} y={22}>beyond</Note><Note x={177} y={114}>zero</Note>
    <ColourBar x={61} y={132} w={232} palette="diverging" ticks={[[0, '−4 K'], [0.5, '0 K'], [1, '+4 K']]} /></>;
}

function SharedScale() {
  const errors = { A: [0.5, 1, 1.5, 2], B: [1, 2, 3, 4] };
  const grid = (x, y, name, limit) => <g key={x + '/' + y}>{errors[name].map((value, index) => <g key={index}><rect x={x + (index % 2) * 44} y={y + (index > 1 ? 34 : 0)} width="43" height="33" fill={scaleColour(value / limit)} /><CellText position={value / limit} x={x + 22 + (index % 2) * 44} y={y + (index > 1 ? 55 : 21)}>{value}</CellText></g>)}</g>;
  return <>
    <Verdict x={12} y={18} bad>Each its own scale</Verdict><Verdict x={214} y={18}>One shared scale</Verdict>
    {['A', 'B'].map((name, index) => <g key={name}><Note x={56 + index * 98} y={44}>model {name}</Note><Note x={258 + index * 90} y={44}>model {name}</Note>
      {grid(12 + index * 98, 52, name, index ? 4 : 2)}{grid(214 + index * 90, 52, name, 4)}
      <ColourBar x={20 + index * 98} y={134} w={62} palette="sequential" ticks={[[0, '0'], [1, index ? '4 K' : '2 K']]} /></g>)}
    <ColourBar x={222} y={134} w={148} palette="sequential" ticks={[[0, '0'], [0.5, '2 K'], [1, '4 K']]} />
  </>;
}

function MoreThanColour() {
  const first = [[0, 19], [1, 21], [2, 24], [3, 23], [4, 21]];
  const second = [[0, 22], [1, 22], [2, 21], [3, 20], [4, 19]];
  const panel = (x, y, clear) => <Chart x={x} y={y} w={130} h={104} xDomain={[0, 4]} yDomain={[18, 25]} yTicks={[18, 21, 24]} xTicks={[0, 2, 4]} xTitle="hour">
    {(px, py) => <><Line points={first} px={px} py={py} tone={c.muted} width={3} /><Line points={second} px={px} py={py} tone={c.muted} width={3} dash={clear ? '7 5' : undefined} />
      {clear && <>{first.map(([hour, value]) => <Mark key={hour} x={px(hour)} y={py(value)} tone={c.ink} />)}<Note x={px(4) + 6} y={py(21) + 1} anchor="start">Ridge</Note><Note x={px(4) + 6} y={py(19) + 5} anchor="start">Valley</Note></>}</>}
  </Chart>;
  return <><Verdict x={8} y={18} bad>Only colour differed</Verdict><Verdict x={196} y={18}>Dashes, dots and names</Verdict><Note x={8} y={38} anchor="start" tone={c.muted}>printed in grey (°C)</Note><Note x={200} y={38} anchor="start" tone={c.muted}>printed in grey (°C)</Note>{panel(38, 54, false)}{panel(224, 54, true)}</>;
}

// `obstacles` are the screen points that the numbers have to avoid. Without them no numbers are drawn.
function Raster({ px, py, cell, field, obstacles }) {
  return field.east.flatMap(x => field.north.map(y => x === field.gap[0] && y === field.gap[1] ? <MissingCell key="missing" x={px(x) - cell / 2} y={py(y) - cell / 2} w={cell} h={cell} />
    : <g key={x + '/' + y}><rect x={px(x) - cell / 2} y={py(y) - cell / 2} width={cell} height={cell} fill={scaleColour((cellTemperature(field, x, y) - 17.5) / 9)} stroke={c.plot} />{obstacles && <ClearCellText x={px(x)} y={py(y)} cell={cell} obstacles={obstacles} position={(cellTemperature(field, x, y) - 17.5) / 9}>{cellTemperature(field, x, y)}</ClearCellText>}</g>));
}

const fieldFrame = { xDomain: [-50, 250], yDomain: [-50, 250], xTicks: centres, yTicks: centres, xTitle: 'metres east', yTitle: 'metres north' };

function ContourAndArrows() {
  const contour = contourLine(22.5, cedarField).supported;
  const arrows = centres.flatMap(x => centres.filter(y => x !== 200 || y !== 200).map(y => [x, y]));
  const ends = ([x, y], px, py) => [[px(x) - 11, py(y) + 8], [px(x) + 11, py(y) - 21]];
  return <><Chart x={48} y={30} w={210} h={210} {...fieldFrame}>
    {(px, py) => <><Raster px={px} py={py} cell={70} field={cedarField} obstacles={pointsAlong([contour.map(([x, y]) => [px(x), y === null ? null : py(y)]), ...arrows.map(at => ends(at, px, py))])} /><Line points={contour} px={px} py={py} tone={tone.limit} width={3.6} />
      {arrows.map(at => { const [[x1, y1], [x2, y2]] = ends(at, px, py); return <Arrow key={at.join()} x1={x1} y1={y1} x2={x2} y2={y2} color={c.ink} width={2.2} />; })}</>}
  </Chart>
    <path d="M276 60H304" stroke={tone.limit} strokeWidth="3.6" /><Lines x={312} y={58} anchor="start" lines={['contour:', '22.5 °C']} />
    <Arrow x1={278} y1={122} x2={300} y2={93} color={c.ink} width={2.2} /><Lines x={312} y={106} anchor="start" lines={['wind:', '5 m/s']} />
    <MissingCell x={278} y={146} w={24} h={24} /><Lines x={312} y={156} anchor="start" lines={['no value', 'here']} /></>;
}

function GridSupport() {
  const cell = 52;
  const base = (x, title, note, children) => <g><Label x={x + 52} y={18} weight={700}>{title}</Label>{children}<Lines x={x + 52} y={152} lines={note} tone={c.muted} /></g>;
  const lattice = x => <g>{[0, 1, 2].map(index => <path key={index} d={`M${x + index * cell} 30v104M${x} ${30 + index * cell}h104`} stroke={c.axis} />)}</g>;
  return <>
    {base(14, 'Cell means', ['one value covers', 'the whole square'], <>{[[0, 0, 19], [1, 0, 21], [0, 1, 18], [1, 1, 20]].map(([column, row, value]) => <g key={value}><rect x={14 + column * cell} y={30 + row * cell} width={cell} height={cell} fill={scaleColour((value - 17) / 7)} stroke={c.plot} /><CellText position={(value - 17) / 7} x={40 + column * cell} y={61 + row * cell}>{value}</CellText></g>)}</>)}
    {base(148, 'Grid nodes', ['values sit on', 'the corners'], <>{lattice(148)}{steps(0, 2, 2).flatMap(column => steps(0, 2, 2).map(row => <Mark key={column + '/' + row} x={148 + column * cell} y={30 + row * cell} r={6} shape="square" tone={tone.model} />))}</>)}
    {base(282, 'A station', ['one point,', 'off the grid'], <>{lattice(282)}<Mark x={353} y={52} r={7} /><Note x={353} y={76} mono>22</Note></>)}
  </>;
}

function WindParts() {
  const scale = 26;
  const [x, y] = [58, 158];
  return <>
    <path d={steps(0, 4, 4).map(index => `M${x} ${y - index * scale}h${3 * scale}`).join('') + steps(0, 3, 3).map(index => `M${x + index * scale} ${y}v${-4 * scale}`).join('')} stroke={c.grid} strokeWidth="1.2" />
    <Arrow x1={x} y1={y} x2={x + 3 * scale} y2={y} color={tone.model} width={3} /><Arrow x1={x + 3 * scale} y1={y} x2={x + 3 * scale} y2={y - 4 * scale} color={tone.model} width={3} /><Arrow x1={x} y1={y} x2={x + 3 * scale} y2={y - 4 * scale} color={c.ink} width={3.6} />
    <Note x={x + 39} y={y + 20} tone={tone.model}>3 m/s east</Note><Note x={x + 3 * scale + 12} y={y - 48} anchor="start" tone={tone.model}>4 m/s north</Note><Label x={x + 24} y={y - 66} anchor="end" weight={700}>5 m/s</Label>
    <Label x={312} y={52} weight={700}>key arrow: 2 m/s</Label><Arrow x1={282} y1={72} x2={282 + 2 * scale} y2={72} color={c.ink} width={3.6} />
    <Label x={312} y={112} weight={700}>wind arrow: 5 m/s</Label><Arrow x1={246} y1={132} x2={246 + 5 * scale} y2={132} color={c.ink} width={3.6} /><Note x={312} y={156} tone={c.muted}>2.5 times as long</Note>
  </>;
}

function StreamlineOrPath() {
  const panel = (x, title, north, balloon, note) => <g><Label x={x + 85} y={18} weight={700}>{title}</Label><rect x={x} y="28" width="170" height="120" fill="none" stroke={c.grid} />
    {[56, 84, 146].flatMap(column => [54, 90].map(y => north ? <Arrow key={column + '/' + y} x1={x + column} y1={y + 11} x2={x + column} y2={y - 11} color={c.axis} width={2} /> : <Arrow key={column + '/' + y} x1={x + column - 11} y1={y} x2={x + column + 11} y2={y} color={c.axis} width={2} />))}
    {balloon}<Mark x={x + 26} y={122} shape="ring" tone={tone.limit} r={6} />{note}</g>;
  return <>
    {panel(18, '12:00: wind blows east', false, <><path d="M44 122H128" stroke={tone.limit} strokeWidth="3.4" /><Mark x={128} y={122} tone={tone.limit} r={7} /></>, <Lines x={103} y={168} lines={['The balloon leaves the ring', 'and drifts east.']} tone={tone.limit} />)}
    {panel(212, '13:00: wind blows north', true, <><path d="M238 146V32" stroke={tone.model} strokeWidth="3.4" /><path d="M238 122H322" stroke={tone.limit} strokeWidth="3.4" strokeDasharray="6 5" /><path d="M322 122V40" stroke={tone.limit} strokeWidth="3.4" /><Mark x={322} y={40} tone={tone.limit} r={7} /></>,
      <><Note x={297} y={168} tone={tone.limit}>balloon’s path: it bends</Note><Note x={297} y={184} tone={tone.model}>streamline now: straight</Note></>)}
  </>;
}

function OppositeWinds() {
  const unit = 26;
  const [start, end] = [24, 160];
  return <>
    <Label x={14} y={18} anchor="start" weight={700}>Average the arrows</Label><Label x={222} y={18} anchor="start" weight={700}>Average the lengths</Label>
    <path d={`M${start} 46V98`} stroke={c.axis} strokeWidth="1.6" strokeDasharray="4 4" />
    <Arrow x1={start} y1={52} x2={end} y2={52} color={c.ink} width={3.4} /><Arrow x1={end} y1={92} x2={start} y2={92} color={c.ink} width={3.4} />
    <Note x={92} y={43}>hour 1: 4 m/s east</Note><Note x={92} y={83}>hour 2: 4 m/s west</Note>
    <path d={`M${end} 46V98`} stroke={c.axis} strokeWidth="1.6" strokeDasharray="4 4" />
    <Lines x={14} y={136} anchor="start" lines={['Back where it started:', 'mean wind vector 0 m/s']} tone={tone.limit} />
    {[52, 92].map((y, index) => <g key={y}><rect x="222" y={y - 9} width={4 * unit} height="18" fill={tone.data} fillOpacity=".32" stroke={tone.data} strokeWidth="1.6" /><Note x={222 + 4 * unit + 8} y={y + 5} anchor="start">4 m/s</Note><Note x={222} y={y - 15} anchor="start">hour {index + 1}</Note></g>)}
    <Lines x={222} y={136} anchor="start" lines={['It blew all the time:', 'mean speed 4 m/s']} tone={tone.data} />
  </>;
}

function StretchedAxes() {
  const panel = (x, w, title, bad) => <><Chart x={x} y={50} w={w} h={110} xDomain={[0, 100]} yDomain={[0, 100]} xTicks={[0, 100]} yTicks={[0, 100]} xTitle="metres east">
    {(px, py) => <>{[25, 50, 75].map(at => <path key={at} d={`M${px(at)} ${py(0)}V${py(100)}M${px(0)} ${py(at)}H${px(100)}`} stroke={c.grid} />)}<Arrow x1={px(10)} y1={py(10)} x2={px(85)} y2={py(85)} color={bad ? tone.stop : c.ink} width={3.4} /></>}
  </Chart><Verdict x={x - 34} y={18} bad={bad}>{title}</Verdict><Note x={x - 34} y={38} anchor="start" tone={c.muted}>metres north</Note></>;
  return <>{panel(42, 110, 'Equal scales')}{panel(212, 176, 'Stretched sideways', true)}</>;
}

function ContourGap() {
  const { supported, guess } = contourLine(20.5, lakeField);
  const panel = (x, title, across) => <><Verdict x={x - 34} y={18} bad={across}>{title}</Verdict><Note x={x - 34} y={38} anchor="start" tone={c.muted}>metres north</Note>
    <Chart x={x} y={48} w={152} h={114} xDomain={[-50, 350]} yDomain={[-50, 250]} xTicks={lakeField.east} yTicks={lakeField.north} xTitle="metres east">
      {(px, py) => <><Raster px={px} py={py} cell={38} field={lakeField} /><Line points={supported} px={px} py={py} tone={tone.limit} width={3.4} />{across && <Line points={guess} px={px} py={py} tone={tone.limit} width={3.4} />}<Note x={px(60)} y={py(150)} tone={tone.limit}>20.5 °C</Note></>}
    </Chart></>;
  return <>{panel(42, 'Breaks at the lake', false)}{panel(244, 'Drawn right across', true)}
    <ColourBar x={110} y={216} w={180} palette="sequential" ticks={[18, 22, 26].map(value => [(value - 17.5) / 9, `${value} °C`])} /></>;
}

function MapStretch() {
  const size = 26;
  const panel = (x, projection, title, note) => <g><Label x={x + 88} y={18} weight={700}>{title}</Label>
    {[60, 0].map((latitude, index) => {
      const [wide, high] = mapStretch(latitude, projection);
      const y = index ? 150 : 76;
      return <g key={latitude}><path d={`M${x + 40} ${y}H${x + 176}`} stroke={c.grid} strokeWidth="1.4" /><Note x={x + 34} y={y + 5} anchor="end" mono tone={c.muted}>{latitude}°</Note>
        <rect x={x + 104 - wide * size / 2} y={y - high * size / 2} width={wide * size} height={high * size} fill={tone.data} fillOpacity=".4" stroke={tone.data} strokeWidth="1.8" /></g>;
    })}<Lines x={x + 100} y={190} lines={note} tone={c.muted} /></g>;
  return <>{panel(6, 'mercator', 'Keeps shapes', ['looks 4 times larger', 'at 60° north'])}{panel(212, 'equal-area', 'Keeps areas', ['same area,', 'squashed shape'])}</>;
}

const regions = [{ name: 'North', stations: 10, alarms: 20 }, { name: 'East', stations: 40, alarms: 40 }, { name: 'South', stations: 5, alarms: 15 }];

function CountsOrRates() {
  const shapes = ['M0 0H92V52L58 66H0Z', 'M96 0H150V120L62 112V70L96 56Z', 'M0 70H58V116L0 120Z'];
  const at = [[44, 34], [118, 66], [29, 98]];
  const panel = (x, title, value, top, unit) => <g><Label x={x + 75} y={18} weight={700}>{title}</Label><g transform={`translate(${x} 30)`}>{regions.map((region, index) => <g key={region.name}><path d={shapes[index]} fill={scaleColour(value(region) / top)} stroke={c.axis} strokeWidth="1.4" /><CellText position={value(region) / top} mono={false} x={at[index][0]} y={at[index][1]}>{region.name}</CellText><CellText position={value(region) / top} x={at[index][0]} y={at[index][1] + 16}>{value(region)}</CellText></g>)}</g><Note x={x + 75} y={172} tone={c.muted}>{unit}</Note></g>;
  return <>{panel(18, 'Count', region => region.alarms, 45, 'alarms')}{panel(228, 'Rate', region => region.alarms / region.stations, 3.4, 'alarms per station')}</>;
}

function SurfaceTiles({ x, y, scale, turnDeg, heightScale }) {
  const { tiles, pocket, hidden } = surfaceView(turnDeg, heightScale);
  const at = ([across, up]) => `${(x + across * scale).toFixed(1)} ${(y - up * scale).toFixed(1)}`;
  return <g>{tiles.map(tile => <path key={tile.x + '/' + tile.y} d={'M' + tile.corners.map(at).join('L') + 'Z'} fill={scaleColour(Math.max(0, (tile.valueC - 17) / 10))} stroke={c.axis} strokeWidth=".6" />)}{!hidden && <Mark x={x + pocket[0] * scale} y={y - pocket[1] * scale} tone={tone.stop} r={6} />}</g>;
}

function HiddenBehind() {
  const cell = 9.6;
  return <><Verdict x={8} y={18} bad>One 3D view</Verdict><SurfaceTiles x={126} y={122} scale={13} turnDeg={60} heightScale={2} /><Note x={126} y={194} tone={tone.stop}>the cold spot is behind the hill</Note>
    <Verdict x={258} y={18}>From above</Verdict>{steps(0, 11, 11).flatMap(x => steps(0, 11, 11).map(y => <rect key={x + '/' + y} x={268 + x * cell} y={46 + (11 - y) * cell} width={cell + 0.4} height={cell + 0.4} fill={scaleColour(Math.max(0, (surfaceTemperature(x + 0.5, y + 0.5) - 17) / 10))} />))}
    <Mark x={268 + 9 * cell} y={46 + 4 * cell} r={6} tone={tone.stop} /><Note x={326} y={194} tone={tone.stop}>cold spot</Note></>;
}

function VolumeSlice() {
  const plate = y => <path d={`M30 ${y}L150 ${y}L196 ${y - 34}L76 ${y - 34}Z`} fill={tone.limit} fillOpacity=".35" stroke={tone.limit} strokeWidth="2" />;
  const layer = (y, name, base) => <g><Note x={308} y={y - 8}>{name}</Note>{[0, 1, 2, 3].map(index => <g key={index}><rect x={228 + index * 40} y={y} width="40" height="36" fill={scaleColour((base + index - 17) / 8)} stroke={c.plot} /><CellText position={(base + index - 17) / 8} x={248 + index * 40} y={y + 23}>{base + index}</CellText></g>)}</g>;
  return <>
    <path d="M30 172V52L76 18H196V138L150 172ZM30 52H150V172M150 52L196 18" fill="none" stroke={c.axis} strokeWidth="1.6" />
    {plate(158)}{plate(92)}
    <Arrow x1={200} y1={72} x2={222} y2={58} color={tone.limit} /><Arrow x1={200} y1={136} x2={222} y2={144} color={tone.limit} />
    {layer(38, '10 m above ground', 18)}{layer(126, '2 m above ground', 21)}
    <Note x={308} y={190} tone={c.muted}>°C, one colour scale</Note>
  </>;
}

const byStation = observations.filter(row => row.quality === 'valid');

function PairPanels() {
  const variables = [['temperatureC', 'temp. (°C)', [16, 27]], ['windMs', 'wind (m/s)', [0.4, 5.6]], ['hour', 'hour', [0.4, 6.6]]];
  const size = 104;
  return <>{variables.flatMap(([yKey, name, yRange], row) => variables.map(([xKey, , xRange], column) => {
    const [x, y] = [34 + column * (size + 10), 8 + row * (size + 6) * 0.72];
    const h = size * 0.72;
    if (row === column) return <g key={name}><rect x={x} y={y} width={size} height={h} fill={c.ink} fillOpacity=".05" /><Label x={x + size / 2} y={y + h / 2 + 5} weight={700}>{name}</Label></g>;
    return <g key={row + '/' + column}><rect x={x} y={y} width={size} height={h} fill="none" stroke={c.axis} />{byStation.map(point => <circle key={point.id} cx={x + size * (point[xKey] - xRange[0]) / (xRange[1] - xRange[0])} cy={y + h - h * (point[yKey] - yRange[0]) / (yRange[1] - yRange[0])} r="3.2" fill={terrainTone[point.terrain]} />)}</g>;
  }))}<Mark x={120} y={258} tone={tone.valley} /><Note x={132} y={263} anchor="start">valley</Note><Mark x={214} y={258} tone={tone.ridge} /><Note x={226} y={263} anchor="start">ridge</Note></>;
}

function SameCorrelation() {
  const bowl = steps(-3, 3, 12).map(x => [x, x * x - 4]);
  const loose = [[-3, 1], [-2.6, -2.4], [-2, 2.8], [-1.6, -0.6], [-1, -3], [-0.4, 1.6], [0, 3.4], [0.4, -1.8], [1, 0.4], [1.6, 2.6], [2, -2.8], [2.6, -0.4], [3, 1.2]];
  const panel = (x, points, title) => <Chart x={x} y={52} w={146} h={108} xDomain={[-3.6, 3.6]} yDomain={[-5, 6]} xTitle="variable 1" yTitle="variable 2">
    {(px, py) => <><Note x={x - 36} y={18} anchor="start" weight={700}>{title}</Note>{points.map(([a, b]) => <Mark key={a} x={px(a)} y={py(b)} />)}<Note x={px(0)} y={py(-5) + 38} weight={700} mono>r = {Math.abs(correlation(points)).toFixed(1)}</Note></>}
  </Chart>;
  return <>{panel(42, loose, 'no pattern')}{panel(246, bowl, 'a clear curve')}</>;
}

const paths = [['V1', 21, 3, 1], ['V2', 20, 4, 2], ['R1', 24, 2, 5], ['R2', 22, 3, 6]];

function AxisOrder() {
  const axes = { temp: ['temp.', '(°C)', 1, [19, 25]], wind: ['wind', '(m/s)', 2, [1, 5]], age: ['age', '(months)', 3, [0, 7]] };
  const panel = (left, order, note) => <g>{order.map((key, index) => { const [name, unit, , [low, high]] = axes[key]; const x = left + index * 70; return <g key={key}><path d={`M${x} 58V168`} stroke={c.axis} strokeWidth="1.8" /><Note x={x} y={16}>{name}</Note><Note x={x} y={32} weight={500} tone={c.muted}>{unit}</Note><Note x={x} y={51} mono weight={500} tone={c.muted}>{high}</Note><Note x={x} y={186} mono weight={500} tone={c.muted}>{low}</Note></g>; })}
    {paths.map((row, index) => <path key={row[0]} d={'M' + order.map((key, at) => { const [, , column, [low, high]] = axes[key]; return `${left + at * 70} ${168 - 110 * (row[column] - low) / (high - low)}`; }).join('L')} fill="none" stroke={index < 2 ? tone.valley : tone.ridge} strokeWidth="2.4" strokeDasharray={index % 2 ? '6 4' : undefined} />)}<Note x={left + 70} y={208} tone={c.muted}>{note}</Note></g>;
  return <>{panel(26, ['temp', 'wind', 'age'], 'many crossings')}{panel(230, ['temp', 'age', 'wind'], 'fewer, same data')}</>;
}

function Shadow() {
  const points = windTemperature('spreads');
  const angle = firstComponent(points);
  const { positions, share } = alongDirection(points, angle);
  const [ux, uy] = [Math.cos(angle * Math.PI / 180), Math.sin(angle * Math.PI / 180)];
  return <><Chart x={48} y={30} w={210} h={210} xDomain={[-2.6, 2.6]} yDomain={[-2.6, 2.6]} xTicks={[-2, 0, 2]} yTicks={[-2, 0, 2]} xTitle="wind (standard deviations)" yTitle="temperature (standard deviations)">
    {(px, py) => <>{points.map(([x, y], index) => <path key={index} d={`M${px(x)} ${py(y)}L${px(positions[index] * ux)} ${py(positions[index] * uy)}`} stroke={c.muted} strokeDasharray="3 3" />)}<Line points={[[-2.5 * ux, -2.5 * uy], [2.5 * ux, 2.5 * uy]]} px={px} py={py} tone={tone.model} width={3} />{points.map(([x, y], index) => <Mark key={index} x={px(x)} y={py(y)} />)}</>}
  </Chart><Lines x={270} y={60} anchor="start" lines={['The line keeps', `${Math.round(share * 100)}% of the spread.`]} tone={tone.model} /><Lines x={270} y={116} anchor="start" lines={['The dotted', 'distances are lost:', `${100 - Math.round(share * 100)}%.`]} tone={c.muted} /></>;
}

function UnitsTurnIt() {
  const panel = (x, units, reach, tick, unit) => {
    const points = windTemperature(units);
    const angle = firstComponent(points) * Math.PI / 180;
    return <Chart x={x} y={34} w={146} h={146} xDomain={[-reach, reach]} yDomain={[-reach, reach]} xTicks={[-tick, 0, tick]} yTicks={[-tick, 0, tick]} xTitle={`wind (${unit})`} yTitle="temperature (K)">
      {(px, py) => <><Line points={[-1, 1].map(end => [end * reach * 0.95 * Math.cos(angle), end * reach * 0.95 * Math.sin(angle)])} px={px} py={py} tone={tone.model} width={3} />{points.map(([a, b], index) => <Mark key={index} x={px(a)} y={py(b)} r={4} />)}</>}
    </Chart>;
  };
  return <>{panel(42, 'ms', 6, 5, 'm/s')}{panel(246, 'kmh', 10, 8, 'km/h')}</>;
}

const cluster = [[-9, 3], [-3, -8], [2, 5], [8, -3], [-1, 11], [6, 10], [-10, -6]];

function ClusterLayout() {
  const groups = [['A', 'dot'], ['B', 'square'], ['C', 'diamond']];
  const panel = (x, title, centresOf) => <g><Label x={x + 6} y={18} anchor="start" weight={700}>{title}</Label><rect x={x} y="28" width="184" height="134" fill="none" stroke={c.grid} />
    <path d={`M${centresOf.map(([cx, cy]) => `${x + cx} ${cy}`).join('L')}Z`} fill="none" stroke={tone.reference} strokeWidth="1.8" strokeDasharray="5 4" />
    {groups.map(([name, shape], index) => { const [cx, cy] = centresOf[index]; return <g key={name}><circle cx={x + cx} cy={cy} r="21" fill={c.plot} />{cluster.map(([dx, dy], item) => <Mark key={item} x={x + cx + dx * 1.2} y={cy + dy * 1.1} r={4} shape={shape} />)}<Note x={x + cx} y={cy + 33} weight={700}>{name}</Note></g>; })}</g>;
  return <>
    {panel(8, 'In the data', [[30, 58], [66, 104], [156, 62]])}{panel(208, 'In the layout', [[34, 58], [92, 118], [150, 58]])}
    <Lines x={100} y={182} lines={['A is near B,', 'and far from C']} tone={c.muted} /><Lines x={300} y={182} lines={['A looks as far from B', 'as it does from C']} tone={tone.stop} />
    <Note x={200} y={218} tone={c.muted}>a sketch, not computed from data</Note>
  </>;
}

export default {
  'between-measurements': [204, BetweenMeasurements],
  'number-or-arrow': [202, NumberOrArrow],
  'colour-and-accessibility': [306, PaletteKinds],
  'rainbow-edges': [180, RainbowEdges],
  'ends-and-gaps': [170, EndsAndGaps],
  'shared-scale': [172, SharedScale],
  'more-than-colour': [204, MoreThanColour],
  'grid-support': [178, GridSupport],
  'scalar-and-vector-fields': [288, ContourAndArrows],
  'wind-parts': [190, WindParts],
  'streamline-or-path': [194, StreamlineOrPath],
  'opposite-winds': [164, OppositeWinds],
  'contour-gap': [252, ContourGap],
  'stretched-axes': [208, StretchedAxes],
  'maps-and-three-dimensions': [216, MapStretch],
  'counts-or-rates': [184, CountsOrRates],
  'hidden-behind': [206, HiddenBehind],
  'volume-slice': [202, VolumeSlice],
  'pair-panels': [274, PairPanels],
  'same-correlation': [204, SameCorrelation],
  'axis-order': [218, AxisOrder],
  'high-dimensional-views': [288, Shadow],
  'units-turn-it': [228, UnitsTurnIt],
  'cluster-layout': [228, ClusterLayout],
};
