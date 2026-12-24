import React, { useMemo, useState } from 'react';
import { Arrow, c, ChipToggle, Cloud, ControlGroup, Curve, Drawing, evenScale, FigurePlot, Guide, inUnit, Key, Lab, Legend, Line, Mark, Metrics, PlaneBack, PlotStage, Point, samples, Select, show, signed, Slider, Span, StagePair, tone } from './LabParts.jsx';
import { boresightRollError, errorBudget, footprint, placeReturn, platformPresets, pulsesInWindow, scanDensity } from './scanning-models.js';

const patterns = [['zigzag', 'Mirror swinging to and fro'], ['parallel', 'Spinning polygon'], ['elliptical', 'Tilted spinning mirror (Palmer)']];
const platforms = { airborne: 'Aircraft over Wren Hollow', drone: 'Drone', vehicle: 'Road vehicle, scanning a wall' };
const heights = { airborne: [400, 2400, 100], drone: [30, 150, 10], vehicle: [10, 30, 5] };
const speeds = { airborne: [40, 90, 5], drone: [2, 20, 1], vehicle: [5, 30, 1] };
// The close-ups keep one size for each carrier, so that wider gaps always look wider.
const tiles = { airborne: 5, drone: 1, vehicle: 0.5 };
const roofM = 2.5;

/** The scan over the ground. Each carrier has one scale for every height and angle, so that a wider strip looks wider. The two carriers do not share a scale. */
function GroundView({ width, height, reach, most }) {
  const size = Math.min(124, (width / 2 - 20) / Math.tan(50 * Math.PI / 180)) / most;
  const [mid, base, depth, side] = [width / 2, 172, size * height, size * reach];
  const [edge, edgeName] = [mid + side - 4, Math.max(mid + 52, Math.min(mid + side, width - 28))];
  return <><path d={`M${mid} ${base - depth}L${mid - side} ${base}H${mid + side}Z`} fill={tone.sent} fillOpacity=".14" stroke={tone.sent} strokeWidth="1.8" /><PlaneBack x={mid} y={base - depth - 10} s={0.9} />
    <path d={`M10 ${base}H${width - 10}`} stroke={tone.ground} strokeWidth="4" /><Guide d={`M${mid} ${base - depth}V${base}`} /><Mark x={mid + 42} y={base - depth - 6} anchor="start">{`${height} m up`}</Mark><Span x1={mid - side} y1={194} x2={mid + side} y2={194} />
    <path d={`M${mid} ${base + 4}V206M${edge} ${base + 4}L${edgeName} 206`} stroke={c.ink} strokeWidth="1.4" />{[mid, edge].map(x => <rect key={x} x={x - 4} y={base - 4} width="8" height="8" fill={c.plot} stroke={c.ink} strokeWidth="1.8" />)}<Mark x={mid} y={220}>middle</Mark><Mark x={edgeName} y={220}>edge</Mark></>;
}

/** The scan of a wall, seen along the road. The fan stops where it meets the road. */
function WallView({ width, distance, up, down }) {
  const size = 3.9;
  const [car, base] = [36, 188];
  const [eye, foot] = [base - size * roofM, car + size * distance];
  const slope = up / distance;
  const low = down < roofM - 1e-9 ? `L${foot} ${eye + size * down}` : `L${foot} ${base}L${car + size * roofM / slope} ${base}`;
  return <><path d={`M${car} ${eye}L${foot} ${eye - size * up}${low}Z`} fill={tone.sent} fillOpacity=".14" stroke={tone.sent} strokeWidth="1.8" /><path d={`M10 ${base}H${width - 10}`} stroke={tone.ground} strokeWidth="4" /><path d={`M${foot + 3} ${base}V26`} stroke={tone.frame} strokeWidth="6" />
    <rect x={car - 7} y={eye + 2} width="14" height={base - eye - 5} rx="2" fill={tone.frame} fillOpacity=".5" stroke={tone.frame} strokeWidth="1.8" /><circle cx={car} cy={eye} r="3" fill={tone.sent} />
    {[eye, eye - size * up + 4].map(y => <rect key={y} x={foot - 4} y={y - 4} width="8" height="8" fill={c.plot} stroke={c.ink} strokeWidth="1.8" />)}<Span x1={foot + 18} y1={eye - size * up} x2={foot + 18} y2={eye + size * down} /><Mark x={foot + 28} y={eye - size * (up - down) / 2 + 5} anchor="start">{show(up + down, 1, 'm')}</Mark>
    <Span x1={car} y1={204} x2={foot} y2={204} /><Mark x={(car + foot) / 2} y={223}>{`${distance} m away`}</Mark></>;
}

export function FootprintLab({ initialPlatform = 'airborne' }) {
  const [platform, setPlatform] = useState(initialPlatform);
  const [setup, setSetup] = useState(platformPresets[initialPlatform]);
  const [pattern, setPattern] = useState('zigzag');
  const change = key => value => setSetup(current => ({ ...current, [key]: value }));
  const choose = id => { setPlatform(id); setSetup(platformPresets[id]); };
  const wall = platform === 'vehicle';
  const scan = { ...setup, prfHz: setup.prfKHz * 1000, pattern, mountM: wall ? roofM : undefined };
  const pass = scanDensity(scan);
  const size = tiles[platform];
  const half = setup.fullAngleDeg / 2;
  const reach = setup.heightM * Math.tan(half * Math.PI / 180);
  const middle = footprint(setup.heightM, setup.divergenceMrad, 0);
  const edge = footprint(setup.heightM, setup.divergenceMrad, half);
  const windows = useMemo(() => [-size / 2, reach - size].map(left => pulsesInWindow({ ...scan, left, size })), [setup, pattern, platform]);
  const surface = wall ? 'wall' : 'ground';
  const small = value => value < 1 ? show(100 * value, 1, 'cm') : show(value, 2, 'm');
  const tile = size < 1 ? `${Math.round(100 * size)} cm` : `${size} m`;
  return <Lab caption={`The squares are two small pieces of the ${surface}, both ${tile} wide. ${wall ? 'One is level with the scanner and one is at the top of the strip' : 'One is in the middle of the strip and one is at its edge'}. Each dot is a pulse, drawn as large as the patch of light that it makes. ${wall ? 'In the close-ups the wall lies on its side. Its height runs from left to right and the vehicle moves up the page.' : `The flight moves up the page. The drone and the aircraft are drawn at different scales, so compare the widths in metres. The ${platform === 'drone' ? 'drone' : 'aircraft'} is drawn far too large.`}`}>
    <StagePair>
      <PlotStage formula={wall ? 'Along the road' : 'From behind'} status={`strip ${show(pass.width, pass.width < 100 ? 1 : 0, 'm')} ${wall ? 'tall' : 'wide'}`}><Drawing height={232} maxWidth={440} label={`From ${setup.heightM} metres, a scan of ${setup.fullAngleDeg} degrees covers ${show(pass.width, 1)} metres.`}>{width => wall ? <WallView width={width} distance={setup.heightM} up={reach} down={pass.width - reach} /> : <GroundView width={width} height={setup.heightM} reach={reach} most={heights[platform][1]} />}</Drawing></PlotStage>
      <PlotStage formula="Two close-ups" status={`${show(pass.density, pass.density < 20 ? 1 : 0)} pulses per m²`}><Drawing height={232} maxWidth={440} label={`${windows[0].length} pulses land in the first square and ${windows[1].length} in the second.`}>{width => { const box = Math.min(170, (width - 36) / 2); return (wall ? ['scanner level', 'top edge'] : ['middle', 'edge']).map((name, k) => { const x = width / 2 + (k ? 6 : -box - 6); const lit = Math.max(3, (k ? edge.major : middle.major) / size * box); return <g key={name}><rect x={x} y="34" width={box} height={box} fill={wall ? tone.frame : tone.ground} fillOpacity=".12" stroke={wall ? tone.frame : tone.ground} strokeWidth="1.6" /><clipPath id={`patch-${k}`}><rect x={x} y="34" width={box} height={box} /></clipPath><g clipPath={`url(#patch-${k})`} opacity=".7"><Cloud points={windows[k].map(([px, py]) => [x + px / size * box, 34 + box - py / size * box])} color={tone.echo} size={lit} /></g><Mark x={x + box / 2} y={24}>{name}</Mark><Mark x={x + box / 2} y={box + 56} color={c.muted}>{tile}</Mark></g>; }); }}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Scanner"><Select name="Carried by" value={platform} onChange={choose} options={Object.entries(platforms)} /><Select name="Mirror" value={pattern} onChange={setPattern} options={patterns} /></ControlGroup>
    <ControlGroup title={wall ? 'Drive' : 'Flight'}><Slider name={wall ? 'Distance to the wall' : 'Height above ground'} min={heights[platform][0]} max={heights[platform][1]} step={heights[platform][2]} value={setup.heightM} onChange={change('heightM')} format={inUnit('m')} /><Slider name="Speed" min={speeds[platform][0]} max={speeds[platform][1]} step={speeds[platform][2]} value={setup.speedMs} onChange={change('speedMs')} format={inUnit('m/s')} /><Slider name="Full scan angle" min={20} max={100} step={5} value={setup.fullAngleDeg} onChange={change('fullAngleDeg')} format={inUnit('°')} /></ControlGroup>
    <Metrics items={[['Average gap between lines', small(pass.alongSpacing)], ['Widest gap at the edge', pass.edgeAlongGap === null ? 'lines cross here' : small(pass.edgeAlongGap)], ['Patch of light, middle', small(middle.major)], ['Patch of light, edge', small(edge.major)]]} />
  </Lab>;
}

export function GeoreferenceLab() {
  const [scan, setScan] = useState(20);
  const [roll, setRoll] = useState(6);
  const [useRoll, setUseRoll] = useState(false);
  const [lag, setLag] = useState(0);
  const height = 120;
  const { range, truth, placed, error } = placeReturn({ heightM: height, scanAngleDeg: scan, rollDeg: roll, useRoll, lagMs: lag });
  const miss = Math.hypot(...error);
  const reach = useRoll ? 4 : 25; // A missing roll moves the point by many metres, a late clock by 3 m at most.
  return <Lab caption="The aircraft is 120 m up and flies at 60 m/s. The triangle is where the light really landed. The ring is where the software puts the point, from the range, the scan angle, the roll and the clock. The two meet only when all of them are right.">
    <StagePair>
      <PlotStage formula="From behind the aircraft" status={`range ${show(range, 1, 'm')}`}><Drawing height={246} maxWidth={440} label={`The beam lands ${show(truth[0], 1)} metres to the side. The software puts it at ${show(placed[0], 1)} metres and ${show(placed[2], 1)} metres high.`}>{width => { const [x, y] = evenScale({ x: 14, y: 40, w: width - 28, h: 150 }, [-105, 105], [-24, 120]); return <>
        <Line d={`M8 ${y(0)}H${width - 8}`} color={tone.ground} width={3} /><Guide d={`M${x(0)} ${y(height)}V${y(0)}`} /><path d={`M${x(0)} ${y(height)}L${x(truth[0])} ${y(0)}`} stroke={tone.sent} strokeWidth="2.8" /><path d={`M${x(0)} ${y(height)}L${x(placed[0])} ${y(placed[2])}`} stroke={tone.fault} strokeWidth="2" strokeDasharray="6 4" />
        <PlaneBack x={x(0)} y={y(height) - 8} roll={-roll} /><Point x={x(truth[0])} y={y(0)} r={7} kind="triangle" color={tone.ground} /><circle cx={x(placed[0])} cy={y(placed[2])} r="7" fill="none" stroke={tone.fault} strokeWidth="2.6" /></>; }}</Drawing><Key><Legend items={[['the beam', tone.sent], ['true spot', tone.ground], ['placed point', tone.fault]]} /></Key></PlotStage>
      <PlotStage formula="The spot from above" status={miss < 0.005 ? 'in the right place' : `${show(miss, 2, 'm')} from the true spot`} tone={miss < 0.005 ? 'primary' : 'warning'}><Drawing height={246} maxWidth={440} label={`From above, the point is ${show(error[0], 2)} metres to the side and ${show(error[1], 2)} metres along the track.`}>{width => { const side = 176; const x0 = (width - side) / 2; const at = ([a, b]) => [x0 + side / 2 + a / reach * side / 2, 28 + side / 2 - b / reach * side / 2]; const [px, py] = at(error); const [tx, ty] = at([0, 0]); return <>
        <rect x={x0} y="28" width={side} height={side} fill={tone.ground} fillOpacity=".1" stroke={tone.ground} strokeWidth="1.6" /><Guide d={`M${tx} 28V${28 + side}M${x0} ${ty}H${x0 + side}`} dash="2 5" width={1.2} />{Math.hypot(px - tx, py - ty) > 18 && <Arrow x1={tx} y1={ty} x2={px} y2={py} color={tone.fault} />}<Point x={tx} y={ty} r={7} kind="triangle" color={tone.ground} /><circle cx={px} cy={py} r="8" fill="none" stroke={tone.fault} strokeWidth="2.6" />
        <Mark x={width / 2} y={18}>flying up the page</Mark><Mark x={width / 2} y={232} color={c.muted}>{`square is ${show(2 * reach, 0, 'm')} wide`}</Mark></>; }}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="What happened"><Slider name="Scan angle" min={-30} max={30} step={2} value={scan} onChange={setScan} format={inUnit('°')} /><Slider name="Roll of the aircraft" min={-10} max={10} value={roll} onChange={setRoll} format={inUnit('°')} /></ControlGroup>
    <ControlGroup title="What the software uses"><ChipToggle label="Use the measured roll" checked={useRoll} onChange={setUseRoll} /><Slider name="Clock late by" min={-50} max={50} step={5} value={lag} onChange={setLag} format={inUnit('ms')} /></ControlGroup>
    <Metrics items={[['Off to the side', signed(error[0], 2, 'm')], ['Off along the track', signed(error[1], 2, 'm')], ['Off in height', signed(error[2], 2, 'm')]]} />
  </Lab>;
}

const parts = [['range', 'rangeVertical'], ['pointing', 'pointingVertical'], ['position', 'gnssVertical']];
export function UncertaintyLab({ initialRoll = 0 }) {
  const [height, setHeight] = useState(1000);
  const [angle, setAngle] = useState(20);
  const [range, setRange] = useState(2);
  const [pointing, setPointing] = useState(0.2);
  const [position, setPosition] = useState(3);
  const [roll, setRoll] = useState(initialRoll);
  const setup = { heightM: height, sigmaRangeM: range / 100, sigmaAngleMrad: pointing, sigmaGnssZM: position / 100 };
  const budget = errorBudget({ ...setup, scanAngleDeg: angle });
  const scatter = a => 100 * errorBudget({ ...setup, scanAngleDeg: a }).vertical;
  const shift = a => 100 * boresightRollError(height, a, roll);
  // Both scales are fixed, in cm. They hold every slider at its limit, 2000 m up and 30° out, so that a larger error always looks larger.
  const [top, most] = [75, 40];
  const total = 100 * budget.vertical;
  const bars = [...parts.map(([name, key]) => [name, 100 * budget.terms[key]]), ['together', total]];
  const largest = bars.slice(0, 3).reduce((a, b) => b[1] > a[1] ? b : a);
  return <Lab caption="Any fixed roll error tilts the whole strip, so one side is too high and the other too low. Random errors scatter the points around that line. The band holds about two thirds of them. The bars show where the scatter comes from at the marked angle.">
    <StagePair>
      <PlotStage formula="Height error across the strip" status={`${signed(shift(angle), 1, 'cm')} shift, ${show(total, 1, 'cm')} scatter`}><Drawing height={254} maxWidth={440} label={`At ${angle} degrees the shift is ${show(shift(angle), 1)} centimetres and the scatter is ${show(total, 1)} centimetres.`}>{width => <FigurePlot x={56} y={34} w={width - 78} h={164} xDomain={[-30, 30]} yDomain={[-top, top]} xTicks={[[-30, '−30°'], [0, '0°'], [30, '30°']]} yTicks={[-top, 0, top]} xLabel="Scan angle" yLabel="Height error (cm)">{(px, py) => <>
        <path d={`M${samples(a => shift(a) + scatter(a), -30, 30, 40).concat(samples(a => shift(a) - scatter(a), -30, 30, 40).reverse()).map(([a, z]) => `${px(a).toFixed(1)} ${py(z).toFixed(1)}`).join('L')}Z`} fill={tone.echo} fillOpacity=".18" /><path d={`M${px(-30)} ${py(0)}H${px(30)}`} stroke={tone.ground} strokeWidth="2.4" /><Curve points={samples(shift, -30, 30, 40)} px={px} py={py} tone={tone.fault} dash="7 4" />
        <path d={`M${px(angle)} ${py(shift(angle) - scatter(angle))}V${py(shift(angle) + scatter(angle))}`} stroke={tone.echo} strokeWidth="3" /><circle cx={px(angle)} cy={py(shift(angle))} r="6" fill={tone.fault} stroke="var(--plot)" strokeWidth="1.5" /></>}</FigurePlot>}</Drawing><Key><Legend items={[['true ground', tone.ground], ['shift from roll', tone.fault], ['scatter', tone.echo, 'band']]} /></Key></PlotStage>
      <PlotStage formula="Where the scatter comes from" status={largest[1] < 0.005 ? 'no scatter' : `mostly ${largest[0]}`}><Drawing height={260} maxWidth={440} label={bars.map(([name, value]) => `${name} ${show(value, 1)} centimetres`).join(', ')}>{width => <FigurePlot x={44} y={34} w={width - 60} h={178} xDomain={[0, 4]} yDomain={[0, most]} yTicks={[0, most / 2, most].map(value => [value, String(value)])} yLabel="Height scatter (cm)">{(px, py) => bars.map(([name, value], k) => <g key={name}><rect x={px(k + 0.18)} y={py(value)} width={px(0.64) - px(0)} height={py(0) - py(value)} fill={tone.echo} fillOpacity={k === 3 ? 0.55 : 0.2} stroke={tone.echo} strokeWidth="1.8" /><Mark x={px(k + 0.5)} y={py(value) - 7}>{show(value, 1)}</Mark><Mark x={px(k + 0.5)} y={py(0) + (width < 340 && k % 2 ? 36 : 20)}>{name}</Mark></g>)}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Flight"><Slider name="Height above ground" min={300} max={2000} step={100} value={height} onChange={setHeight} format={inUnit('m')} /><Slider name="Scan angle to inspect" min={-30} max={30} value={angle} onChange={setAngle} format={inUnit('°')} /><Slider name="Fixed roll error" min={-0.3} max={0.3} step={0.05} value={roll} onChange={setRoll} format={inUnit('mrad', 2)} /></ControlGroup>
    <ControlGroup title="Random errors"><Slider name="Range" min={0} max={10} step={0.5} value={range} onChange={setRange} format={inUnit('cm', 1)} /><Slider name="Pointing" min={0} max={0.3} step={0.05} value={pointing} onChange={setPointing} format={inUnit('mrad', 2)} /><Slider name="Position" min={0} max={10} step={0.5} value={position} onChange={setPosition} format={inUnit('cm', 1)} /></ControlGroup>
    <Metrics items={[['Shift at this angle', signed(shift(angle), 1, 'cm')], ['Scatter at this angle', show(total, 1, 'cm')], ['Scatter straight down', show(scatter(0), 1, 'cm')]]} />
  </Lab>;
}
