import React, { useState } from 'react';
import { detailAt, laneChange, quantisation } from './delivery-models.js';
import { Area, bump, c, ControlGroup, Curve, Dots, Drawing, FigurePlot, Guide, inUnit, Key, Lab, Legend, Mark, Metrics, PlotStage, samples, Select, show, Slider, Span, StagePair, tone, Water } from './LabParts.jsx';
import { bathymetricDelay, bathymetricDepth, waterLoss } from './scanning-models.js';

export function TilesLab({ initialMode = 'scale' }) {
  const [mode, setMode] = useState(initialMode);
  const Mode = mode === 'scale' ? Steps : Levels;
  return <Mode choice={<ControlGroup title="Question"><Select name="What to explore" value={mode} onChange={setMode} options={[['scale', 'Storing heights in steps'], ['detail', 'Detail on the screen']]} /></ControlGroup>} />;
}

const bank = x => 0.1 + bump(x, 5, 4, 0.7);
const stepNames = ['1 m', '10 cm', '1 cm', '1 mm', '0.1 mm', '0.01 mm', '0.001 mm'];
const large = value => value >= 1e9 ? show(value / 1e9, 1, 'billion') : value >= 1e6 ? show(value / 1e6, 1, 'million') : Math.round(value).toLocaleString('en-GB');
function Steps({ choice }) {
  const [digits, setDigits] = useState(1);
  const [extent, setExtent] = useState(20);
  const size = 10 ** -digits;
  const stored = quantisation(size, extent * 1000);
  const points = samples(bank, 0, 10, 40).map(([x, z]) => [x, Math.round(z / size) * size]);
  return <Lab caption="The file stores whole numbers of steps. Small steps keep the shape of the bank but use up the counting range sooner. The second chart climbs by a factor of a thousand from one line to the next.">
    <StagePair>
      <PlotStage formula="A low bank, as stored" status={`at most ${show(stored.maxError * 1000, digits > 3 ? digits - 2 : digits > 2 ? 1 : 0, 'mm')} off`}><Drawing height={236} maxWidth={440} label={`Bank heights rounded to steps of ${stepNames[digits]}.`}>{width => <FigurePlot x={48} y={34} w={width - 62} h={148} xDomain={[0, 10]} yDomain={[0, 1.1]} xTicks={[0, 5, 10]} yTicks={[0, 0.5, 1]} xLabel="Position (m)" yLabel="Height (m)">{(px, py) => <><Curve points={samples(bank, 0, 10)} px={px} py={py} tone={tone.ground} /><Dots points={points.map(([x, z]) => [px(x), py(z)])} r={3.4} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['true bank', tone.ground], ['stored height', tone.echo]]} /></Key></PlotStage>
      <PlotStage formula="Counts needed" status={stored.fits ? 'fits in the file' : 'too many counts'} tone={stored.fits ? 'primary' : 'danger'}><Drawing height={236} maxWidth={440} label={`${large(stored.count)} steps are needed and 2.1 billion are available.`}>{width => <FigurePlot x={24} y={34} w={width - 48} h={148} xDomain={[0, 1]} yDomain={[0, 13]}>{(px, py) => <>{[[3, 'a thousand'], [6, 'a million'], [9, 'a billion'], [12, 'a million million']].map(([power, name]) => <g key={power}><path d={`M${px(0)} ${py(power)}H${px(1)}`} stroke={c.grid} strokeWidth="1.2" /><Mark x={px(1)} y={py(power) - 5} anchor="end" color={c.muted}>{name}</Mark></g>)}
        <rect x={px(0.12)} y={py(Math.log10(stored.count))} width={px(0.36) - px(0.12)} height={py(0) - py(Math.log10(stored.count))} fill={stored.fits ? tone.echo : tone.fault} fillOpacity=".4" stroke={stored.fits ? tone.echo : tone.fault} strokeWidth="2" /><path d={`M${px(0)} ${py(Math.log10(2 ** 31 - 1))}H${px(0.5)}`} stroke={tone.limit} strokeWidth="3" strokeDasharray="7 4" /></>}</FigurePlot>}</Drawing><Key><Legend items={[['counts needed', tone.echo], ['limit of 2.1 billion', tone.limit]]} /></Key></PlotStage>
    </StagePair>
    {choice}
    <ControlGroup title="File"><Slider name="Size of one step" min={0} max={6} value={digits} onChange={setDigits} format={value => stepNames[value]} /><Slider name="Width of the survey" min={1} max={1000} value={extent} onChange={setExtent} format={inUnit('km')} /></ControlGroup>
    <Metrics items={[['Steps across the survey', large(stored.count)], ['Widest survey for this step', stored.span >= 1e6 ? `${large(Math.round(stored.span / 1000))} km` : show(stored.span / 1000, 1, 'km')]]} />
  </Lab>;
}

function Levels({ choice }) {
  const [level, setLevel] = useState(3);
  const [distance, setDistance] = useState(400);
  const view = { heightPx: 800, fieldDeg: 60, distanceM: distance };
  const { spacing, pixels } = detailAt({ ...view, level });
  const enough = Array.from({ length: 9 }, (_, k) => k).find(k => detailAt({ ...view, level: k }).pixels <= 2);
  const metres = value => value < 1 ? show(100 * value, value < 0.1 ? 1 : 0, 'cm') : show(value, 0, 'm');
  return <Lab caption="The first picture is a piece of the ground, 4 m wide. The second enlarges a piece of the screen, 24 pixels wide, to show where neighbouring points land on it. The viewer in this example asks for a finer level when they land more than 2 pixels apart.">
    <StagePair>
      <PlotStage formula="On the ground" status={`points ${metres(spacing)} apart`}><Drawing height={236} maxWidth={440} label={`Level ${level} has points every ${metres(spacing)}.`}>{width => { const side = 176; const x0 = (width - side) / 2; const n = Math.round(4 / spacing); const drawn = Math.min(n, 64); return <><rect x={x0} y="16" width={side} height={side} fill={tone.ground} fillOpacity=".1" stroke={tone.ground} strokeWidth="1.8" />{drawn < n ? <rect x={x0} y="16" width={side} height={side} fill={tone.echo} fillOpacity=".8" /> : <path d={Array.from({ length: (n + 1) ** 2 }, (_, k) => `M${(x0 + side * (k % (n + 1)) / n).toFixed(1)} ${(16 + side * Math.floor(k / (n + 1)) / n).toFixed(1)}h.01`).join('')} stroke={tone.echo} strokeWidth={Math.max(1.6, Math.min(8, side / n * 0.55))} strokeLinecap="round" />}<Mark x={width / 2} y={216} color={c.muted}>4 m</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="On the screen, enlarged" status={`${show(pixels, pixels < 10 ? 2 : 0)} pixels apart`} tone={pixels > 2 ? 'warning' : 'primary'}><Drawing height={236} maxWidth={440} label={`Neighbouring points land ${show(pixels, 2)} pixels apart.`}>{width => { const size = Math.min(10, (width - 24) / 24); const [w, h] = [24 * size, 16 * size]; const x0 = (width - w) / 2; const spots = new Set(); for (let a = 0; a < 24; a += Math.max(pixels, 0.5)) for (let b = 0; b < 16; b += Math.max(pixels, 0.5)) spots.add(`${Math.floor(a)},${Math.floor(b)}`); return <>
        {[...spots].map(key => { const [a, b] = key.split(',').map(Number); return <rect key={key} x={x0 + a * size} y={16 + b * size} width={size} height={size} fill={tone.echo} />; })}<path d={Array.from({ length: 25 }, (_, k) => `M${x0 + k * size} 16v${h}`).join('') + Array.from({ length: 17 }, (_, k) => `M${x0} ${16 + k * size}h${w}`).join('')} stroke={c.axis} strokeOpacity=".5" strokeWidth=".8" /><Mark x={width / 2} y={16 + h + 24} color={c.muted}>24 pixels</Mark></>; }}</Drawing></PlotStage>
    </StagePair>
    {choice}
    <ControlGroup title="Viewer"><Slider name="Level of detail" min={0} max={8} value={level} onChange={setLevel} /><Slider name="Distance from the ground" min={20} max={1000} step={20} value={distance} onChange={setDistance} format={inUnit('m')} /></ControlGroup>
    <Metrics items={[['Gap between points', metres(spacing)], ['Gap on the screen', show(pixels, pixels < 10 ? 2 : 0, 'pixels')], ['Coarsest level that is good enough', enough === undefined ? 'finer than level 8' : `level ${enough}`]]} />
  </Lab>;
}

export function WaterLab() {
  const [depth, setDepth] = useState(5);
  const [angle, setAngle] = useState(20);
  const [loss, setLoss] = useState(0.15);
  const delay = bathymetricDelay({ depthM: depth, incidenceDeg: angle });
  const shot = bathymetricDepth({ inWaterDelayNs: delay, incidenceDeg: angle });
  const left = waterLoss(shot.slantPath, loss);
  const strength = 0.45 * left;
  const floor = 0.02;
  const glow = t => t < 0 ? 0 : 0.16 * Math.min(1, loss / 0.3) * Math.exp(-2 * loss * t * 0.1127);
  const peak = Math.PI / 180;
  const trace = t => floor / 2 + 0.85 * Math.exp(-(((t) / 5) ** 2)) + Math.max(0, 1 - Math.exp(-Math.max(0, t) / 5)) * glow(t) * (t < delay ? 1 : Math.exp(-(t - delay) / 3)) + strength * Math.exp(-(((t - delay) / 5) ** 2));
  const weak = strength <= floor;
  const merged = trace(delay) < 1.05 * trace(delay - 6);
  const seen = !weak && !merged;
  const why = weak ? 'too weak to find' : 'hidden by the light before it';
  return <Lab caption="Light slows down in water and bends towards straight down. The dashed line is where the software would put the bed if it forgot both. The trace shows the two echoes. Murky water weakens the second one until it cannot be told from noise. In very shallow water the two run together.">
    <StagePair>
      <PlotStage formula="Through the water" status={`${show(angle, 0, '°')} in air, ${show(shot.waterAngleDeg, 1, '°')} in water`}><Drawing height={270} maxWidth={440} label={`Light enters at ${angle} degrees and continues at ${show(shot.waterAngleDeg, 1)} degrees to a bed ${depth} metres down.`}>{width => { const k = 9.6; const [sx, sy] = [width * 0.42, 56]; const y = d => sy + k * d; const run = d => k * d * Math.tan(shot.waterAngleDeg * peak); const naive = shot.naiveDepth; const wrongX = sx + k * naive * Math.tan(angle * peak); return <>
        <Water x={8} y={sy} w={width - 16} h={k * depth} tone={tone.water} opacity={0.1 + 0.3 * loss} /><rect x="8" y={y(depth)} width={width - 16} height={264 - y(depth)} fill={tone.ground} fillOpacity=".14" /><path d={`M8 ${y(depth)}H${width - 8}`} stroke={tone.ground} strokeWidth="4" /><Guide d={`M${sx} 12V${y(depth)}`} /><path d={`M${sx - 46 * Math.tan(angle * peak)} 10L${sx} ${sy}`} stroke={tone.sent} strokeWidth="3" /><path d={`M${sx} ${sy}L${sx + run(depth)} ${y(depth)}`} stroke={tone.sent} strokeWidth="3" strokeOpacity={seen ? 1 : 0.5} />
        <path d={`M${sx} ${sy}L${wrongX} ${y(naive)}`} stroke={tone.fault} strokeWidth="2" strokeDasharray="6 4" /><circle cx={sx + run(depth)} cy={y(depth)} r="6" fill={tone.ground} stroke="var(--plot)" strokeWidth="1.5" /><circle cx={wrongX} cy={y(naive)} r="6" fill="none" stroke={tone.fault} strokeWidth="2.4" />
        <Span x1={26} y1={sy + 1} x2={26} y2={y(depth) - 2} />{depth > 2 && <Mark x={34} y={(sy + y(depth)) / 2 + 5} anchor="start">{show(depth, 0, 'm')}</Mark>}</>; }}</Drawing><Key><Legend items={[['the beam', tone.sent], ['true bed', tone.ground], ['uncorrected', tone.fault]]} /></Key></PlotStage>
      <PlotStage formula="Echo as time passes" status={seen ? 'bed echo found' : `bed echo ${why}`} tone={seen ? 'primary' : 'warning'}><Drawing height={270} maxWidth={440} label={`The bed echo comes ${show(delay, 0)} nanoseconds after the surface echo${seen ? '' : `, and is ${why}`}.`}>{width => <FigurePlot x={22} y={34} w={width - 44} h={178} xDomain={[-15, 170]} yDomain={[0, 1.05]} xTicks={[0, 50, 100, 150]} xLabel="Time after the surface echo (ns)" yLabel="Echo strength">{(px, py) => <><Area points={samples(trace, -15, 170, 220)} px={px} py={py} tone={tone.echo} /><Curve points={samples(trace, -15, 170, 370)} px={px} py={py} tone={tone.echo} /><Guide d={`M${px(delay)} ${py(0)}V${py(1.05)}`} color={tone.ground} width={2} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['echo', tone.echo], ['when the bed answers', tone.ground]]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Water"><Slider name="Depth of the water" min={1} max={14} value={depth} onChange={setDepth} format={inUnit('m')} /><Slider name="Light lost in each metre" min={0.05} max={1} step={0.05} value={loss} onChange={setLoss} format={value => show(100 * (1 - Math.exp(-value)), 0, '%')} /></ControlGroup>
    <ControlGroup title="Beam"><Slider name="Angle from straight down" min={0} max={30} value={angle} onChange={setAngle} format={inUnit('°')} /></ControlGroup>
    <Metrics items={[['Delay between the echoes', show(delay, 1, 'ns')], ['Depth with both corrections', seen ? show(shot.depth, 2, 'm') : 'not known'], ['Depth with neither', seen ? show(shot.naiveDepth, 2, 'm') : 'not known']]} />
  </Lab>;
}

const factors = [['1', 'About 68% (1 spread)'], ['1.96', '95% (1.96 spreads)'], ['3', '99.7% (3 spreads)']];
export function ChangeLab() {
  const [before, setBefore] = useState(5);
  const [after, setAfter] = useState(8);
  const [factor, setFactor] = useState('1.96');
  const [depth, setDepth] = useState(30);
  const lane = laneChange({ sigma1M: before / 100, sigma2M: after / 100, factor: Number(factor), depthM: depth / 100 });
  const real = lane.cells.filter(cell => cell.truth < 0).length;
  const found = lane.detected - lane.falseFlags;
  const reach = Math.max(...lane.cells.map(cell => Math.abs(cell.observed)), lane.threshold) > 0.8 ? 1.6 : 0.8;
  const counts = [['real, found', found, tone.ground], ['real, missed', real - found, c.muted], ['false alarm', lane.falseFlags, tone.fault]];
  return <Lab caption="A flood washed soil from the middle of a farm lane. Each bar is the later height minus the earlier one in one square metre. Bars that stay inside the shaded band could come from survey error alone. The line is the true change, which a real survey would not know.">
    <StagePair>
      <PlotStage formula="Change along the lane" status={`counts beyond ${show(100 * lane.threshold, 1, 'cm')}`}><Drawing height={264} maxWidth={440} label={`${lane.detected} of 40 squares change by more than ${show(100 * lane.threshold, 1)} centimetres.`}>{width => <FigurePlot x={52} y={34} w={width - 66} h={176} xDomain={[0, 40]} yDomain={[-reach, reach]} xTicks={[0, 10, 20, 30, 40]} yTicks={[-reach, -reach / 2, 0, reach / 2, reach].map(value => [value, show(100 * value, 0)])} xLabel="Position along the lane (m)" yLabel="Change (cm)">{(px, py) => <>
        <rect x={px(0)} y={py(lane.threshold)} width={px(40) - px(0)} height={py(-lane.threshold) - py(lane.threshold)} fill={tone.limit} fillOpacity=".2" />{lane.cells.map(cell => <rect key={cell.x} x={px(cell.x - 0.4)} y={py(Math.max(0, cell.observed))} width={px(0.8) - px(0)} height={Math.max(0.5, Math.abs(py(cell.observed) - py(0)))} fill={!cell.detected ? c.muted : cell.truth < 0 ? tone.ground : tone.fault} fillOpacity={cell.detected ? 0.85 : 0.5} />)}
        <path d={`M${px(0)} ${py(0)}H${px(40)}`} stroke={c.ink} strokeWidth="1.4" /><path d={'M' + lane.cells.map(cell => `${px(cell.x).toFixed(1)} ${py(cell.truth).toFixed(1)}`).join('L')} fill="none" stroke={tone.echo} strokeWidth="2.6" /></>}</FigurePlot>}</Drawing><Key><Legend items={[['true change', tone.echo], ['could be error', tone.limit, 'band']]} /></Key></PlotStage>
      <PlotStage formula="What the rule decided" status={`${lane.detected} of 40 squares flagged`}><Drawing height={264} maxWidth={440} label={counts.map(([name, value]) => `${name}: ${value}`).join(', ')}>{width => <FigurePlot x={38} y={34} w={width - 52} h={188} xDomain={[0, 3]} yDomain={[0, 20]} yTicks={[0, 5, 10, 15, 20]} yLabel="Squares">{(px, py) => counts.map(([name, value, color], k) => <g key={name}><rect x={px(k + 0.2)} y={py(value)} width={px(0.6) - px(0)} height={py(0) - py(value)} fill={color} fillOpacity=".45" stroke={color} strokeWidth="1.8" /><Mark x={px(k + 0.5)} y={py(value) - 7}>{String(value)}</Mark><Mark x={px(k + 0.5)} y={py(0) + 22}>{name.split(', ').at(-1)}</Mark></g>)}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Surveys"><Slider name="Scatter of the earlier survey" min={1} max={20} value={before} onChange={setBefore} format={inUnit('cm')} /><Slider name="Scatter of the later survey" min={1} max={20} value={after} onChange={setAfter} format={inUnit('cm')} /></ControlGroup>
    <ControlGroup title="Change and rule"><Slider name="Deepest wash-out" min={0} max={60} step={5} value={depth} onChange={setDepth} format={inUnit('cm')} /><Select name="How sure to be" value={factor} onChange={setFactor} options={factors} /></ControlGroup>
    <Metrics items={[['Threshold', show(100 * lane.threshold, 1, 'cm')], ['Real changes found', real ? `${found} of ${real}` : 'nothing changed'], ['False alarms', `${lane.falseFlags} of ${40 - real}`], ['Volume from flagged squares', show(lane.volume, 2, 'm³')]]} />
  </Lab>;
}
