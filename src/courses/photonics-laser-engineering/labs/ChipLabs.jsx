import React, { useState } from 'react';
import { BENCH_WAVELENGTH_NM, fringePower, harmonicBuildup, harmonicPower, mirrorFringes, PHASE_CHAIN_BASE, PHASE_CHAIN_SCALE, ringSpacingGHz, ringStored, ringThrough } from './models.js';
import { Arrow, c, ControlGroup, Curve, Detector, Dot, Drawing, FigurePlot, Guide, Key, Lab, Legend, Line, Mark, Metrics, Mirror, PlotStage, Ray, samples, Segmented, show, showIn, Slider, Span, StagePair, tone, Unit } from './LabParts.jsx';

const furthest = BENCH_WAVELENGTH_NM;
const mirrorTicks = [[-600, '−600'], [-300, '−300'], 0, 300, 600];

export function MirrorLab() {
  const [displacement, setDisplacement] = useState(0);
  const { cycles, phaseRad, cosine, sine } = mirrorFringes(displacement);
  const bright = fringePower(cycles, 1);
  const grey = Math.round(255 * bright);
  const moved = displacement > 0.05 ? 'away from the splitter' : displacement < -0.05 ? 'towards the splitter' : 'at the start';

  return <Lab caption="An ideal Michelson interferometer in vacuum with 632.8 nm light and a fixed reference arm. The motion of the mirror is drawn many thousands of times larger than life. There is no noise, drift or lost fringe in this model.">
    <StagePair>
      <PlotStage formula="Bench and phase dial" status={`${show(cycles, 3)} fringes`} statusLive><Drawing height={290} maxWidth={440} label={`The mirror is ${moved}, by ${show(Math.abs(displacement), 1)} nanometres. The phase arrow has turned ${show(cycles, 3)} times. The detector sees ${show(100 * bright, 0)} percent of full brightness.`}>{width => { const [sx, sy] = [90, 92]; const home = width - 62; const at = home + displacement * 0.045; const [dx, dy, r] = [width - 58, 208, 42]; const tip = [dx + r * Math.cos(phaseRad), dy - r * Math.sin(phaseRad)]; return <>
        <Unit x={36} y={sy} w={56} h={32}>laser</Unit><Ray points={[[66, sy], [sx, sy]]} /><Ray points={[[sx - 4, sy], [sx - 4, 26]]} /><Ray points={[[sx + 4, 26], [sx + 4, sy]]} /><Mirror x={sx} y={22} h={40} turn={-90} /><Line d={`M${sx - 14} ${sy + 14}L${sx + 14} ${sy - 14}`} color={tone.glass} width={5} />
        <Ray points={[[sx, sy - 5], [at - 4, sy - 5]]} color={tone.second} dash="7 4" /><Ray points={[[at - 4, sy + 5], [sx, sy + 5]]} color={tone.second} dash="7 4" /><Guide d={`M${home} ${sy - 36}V${sy + 36}`} /><Mirror x={at} y={sy} h={44} /><Mark x={width - 8} y={sy - 44} anchor="end">moving mirror</Mark>
        <Ray points={[[sx, sy], [sx, 176]]} color={tone.total} /><rect x={sx - 32} y={180} width="64" height="34" fill={`rgb(${grey} ${grey} ${grey})`} stroke={tone.reading} strokeWidth="3" /><Mark x={sx} y={236}>detector sees</Mark><Mark x={sx} y={256}>{`${show(100 * bright, 0, '%')}`}</Mark>
        <circle cx={dx} cy={dy} r={r} fill="none" stroke={c.axis} strokeWidth="1.6" /><Line d={`M${dx - r - 8} ${dy}H${dx + r + 8}M${dx} ${dy - r - 6}V${dy + r + 6}`} color={c.grid} width={1.4} /><Arrow x1={dx} y1={dy} x2={tip[0]} y2={tip[1]} color={tone.light} width={3.2} head={10} /><Mark x={dx} y={dy + r + 24}>phase</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="Two readings, a quarter cycle apart" status={`cosine ${show(cosine, 2)}, sine ${show(sine, 2)}`}><Drawing height={290} maxWidth={440} label={`Cosine and sine readings against mirror motion. At ${show(displacement, 1)} nanometres the cosine is ${show(cosine, 3)} and the sine is ${show(sine, 3)}. Both repeat every 316.4 nanometres.`}>{width => <FigurePlot x={42} y={36} w={width - 62} h={200} xDomain={[-furthest, furthest]} yDomain={[-1, 1]} xTicks={mirrorTicks} yTicks={[[-1, '−1'], 0, 1]} xLabel="Mirror motion (nm)" yLabel="Reading">{(px, py) => <><Curve points={samples(x => mirrorFringes(x).cosine, -furthest, furthest, 220)} px={px} py={py} tone={tone.light} width={2.6} /><Curve points={samples(x => mirrorFringes(x).sine, -furthest, furthest, 220)} px={px} py={py} tone={tone.reading} dash="6 4" width={2.6} /><Guide d={`M${px(displacement)} ${py(-1)}V${py(1)}`} color={tone.total} /><Dot x={px(displacement)} y={py(cosine)} r={6} color={tone.light} /><Dot x={px(displacement)} y={py(sine)} r={6} color={tone.reading} open /></>}</FigurePlot>}</Drawing><Key><Legend items={[['cosine', tone.light], ['sine', tone.reading, 'dashed']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Stage"><Slider name="Mirror displacement" min={-632.8} max={632.8} step={0.1} value={displacement} onChange={setDisplacement} format={showIn('nm', 1)} /></ControlGroup>
    <Metrics items={[['Motion for one fringe', show(BENCH_WAVELENGTH_NM / 2, 1, 'nm')], ['Extra optical path', show(2 * displacement, 1, 'nm')], ['Signed fringe count', show(cycles, 3)], ['Cosine reading', show(cosine, 3)], ['Sine reading', show(sine, 3)]]} />
  </Lab>;
}

const scanGHz = 1600;
const loopKept = 0.95;
const mostStored = ringStored(loopKept, loopKept);

export function RingLab() {
  const [loop, setLoop] = useState(100);
  const [index, setIndex] = useState(4);
  const [coupled, setCoupled] = useState(10);
  const spacing = ringSpacingGHz(loop, index);
  const through = Math.sqrt(1 - coupled / 100);
  const floor = ringThrough(0, through, loopKept);
  const stored = ringStored(through, loopKept);
  const dips = Array.from({ length: 2 * Math.floor(scanGHz / spacing) + 1 }, (_, k) => (k - Math.floor(scanGHz / spacing)) * spacing);
  const near = [-0.06, -0.03, -0.015, -0.008, -0.004, 0, 0.004, 0.008, 0.015, 0.03, 0.06].map(k => k * spacing);
  const points = [...samples(x => x, -scanGHz, scanGHz, 260).map(([x]) => x), ...dips.flatMap(at => near.map(d => at + d))].filter(x => Math.abs(x) <= scanGHz).sort((a, b) => a - b);

  return <Lab caption="An ideal ring beside one straight guide. The light keeps 95% of its field on each trip round the loop, which means losing about 10% of its power. The dip is deepest when the coupler passes that same 10%, and the ring then holds the most light. The group index is taken as constant over this narrow range of frequencies.">
    <StagePair>
      <PlotStage formula="The ring and the straight guide" status={`${show(loop, 0, 'µm')} round the loop`}><Drawing height={270} maxWidth={440} label={`A ring with a loop of ${loop} micrometres beside a straight guide. ${coupled} percent of the power crosses at the coupling point. On resonance the ring holds ${show(stored, 1)} times the power that arrives.`}>{width => { const r = 8 + loop * 0.21; const [x, y] = [width / 2, 210]; const cy = y - 12 - r; return <>
        <Line d={`M12 ${y}H${width - 12}`} color={tone.glass} width={8} /><circle cx={x} cy={cy} r={r} fill="none" stroke={tone.glass} strokeWidth="8" /><Arrow x1={20} y1={y} x2={84} y2={y} color={tone.light} width={2.6} /><Arrow x1={width - 84} y1={y} x2={width - 18} y2={y} color={tone.light} width={2.6} /><g opacity={0.1 + 0.9 * stored / mostStored}><path d={`M${x + r * 0.5} ${cy + r * 0.866}A${r} ${r} 0 1 0 ${x - r * 0.5} ${cy + r * 0.866}`} fill="none" stroke={tone.light} strokeWidth="2.6" /></g><Mark x={12} y={y + 26} anchor="start">light in</Mark><Mark x={width - 12} y={y + 26} anchor="end">detector</Mark><Mark x={x} y={cy + 5}>ring</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="Share left in the straight guide" status={`dips ${show(spacing, 0, 'GHz')} apart`} statusLive><Drawing height={270} maxWidth={440} label={`Share of the power left against frequency. Dips are ${show(spacing, 0)} gigahertz apart and fall to ${show(floor, 2)}.`}>{width => <FigurePlot x={42} y={36} w={width - 62} h={176} xDomain={[-scanGHz, scanGHz]} yDomain={[0, 1]} xTicks={[[-1500, '−1500'], [-750, '−750'], 0, 750, 1500].filter(tick => width > 300 || Math.abs(Array.isArray(tick) ? tick[0] : tick) !== 1500)} yTicks={[0, 0.5, 1]} xLabel="Distance from one dip (GHz)" yLabel="Share left">{(px, py) => <><Curve points={points.map(x => [x, ringThrough(x / spacing, through, loopKept)])} px={px} py={py} tone={tone.light} width={2.4} /><Span x1={px(0)} x2={px(spacing)} y1={py(0.5)} y2={py(0.5)} color={tone.limit} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['share left', tone.light], ['spacing', tone.limit]]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Ring"><Slider name="Loop length" min={100} max={400} step={10} value={loop} onChange={setLoop} format={showIn('µm')} /><Slider name="Group index" min={2} max={4.5} step={0.1} value={index} onChange={setIndex} format={value => show(value, 1)} /><Slider name="Power crossing at the coupler" min={2} max={50} step={2} value={coupled} onChange={setCoupled} format={showIn('%')} /></ControlGroup>
    <Metrics items={[['Resonance spacing', show(spacing, 1, 'GHz')], ['Share left at a dip', show(floor, 3)], ['Power in the ring at a dip', `${show(stored, 1)} × the input`], ['Time for one trip', show(1000 / spacing, 2, 'ps')]]} />
  </Lab>;
}

export function PhaseMatchingLab() {
  const [slip, setSlip] = useState(0);
  const [slices, setSlices] = useState('8');
  const { points } = harmonicBuildup(Number(slices), slip);
  const power = harmonicPower(1, slip);
  const [ex, ey] = points.at(-1);

  return <Lab caption="Each arrow is the new light made in one slice of the crystal. Its direction is its phase compared with the first slice. The original light is assumed to lose almost nothing. More slices give a smoother chain, and the smooth limit gives the power in the second plot.">
    <StagePair>
      <PlotStage formula="Add the light from every slice" status={power > 0.995 ? 'all in step' : power < 0.005 ? 'they cancel' : 'partly in step'} statusLive><Drawing height={270} maxWidth={440} label={`${slices} arrows, each turned a little more than the last, with a total slip of ${show(slip, 2)} cycles. Their sum is ${show(Math.hypot(ex, ey), 2)} of the matched length.`}>{width => { const scale = Math.min(PHASE_CHAIN_SCALE, (width - 40) / 1.22); const [x, y] = [20 + 0.22 * scale, PHASE_CHAIN_BASE]; const at = ([u, v]) => [x + scale * u, y - scale * v]; const [tx, ty] = at([ex, ey]); return <>
        <Guide d={`M${x} ${y + 22}H${x + scale}`} color={tone.limit} dash="8 4" width={2.2} /><Mark x={x + scale} y={y + 46} anchor="end" color={tone.limit}>length if all in step</Mark>
        {points.slice(1).map((point, k) => { const [x1, y1] = at(points[k]); const [x2, y2] = at(point); return <Arrow key={k} x1={x1} y1={y1} x2={x2} y2={y2} color={tone.light} width={2.8} head={Number(slices) > 8 ? 6 : 8} />; })}{Math.hypot(ex, ey) > 0.03 ? <Arrow x1={x} y1={y + (slip ? 0 : 10)} x2={tx} y2={ty + (slip ? 0 : 10)} color={tone.total} width={4} head={11} /> : <Dot x={x} y={y} r={6} />}</>; }}</Drawing><Key><Legend items={[['one slice', tone.light], ['total', tone.total]]} /></Key></PlotStage>
      <PlotStage formula="New light along the crystal" status={`${show(100 * power, 0, '%')} of the matched power`}><Drawing height={270} maxWidth={440} label={`Power of the new light along the crystal. At the end it is ${show(100 * power, 0)} percent of what a matched crystal gives.`}>{width => <FigurePlot x={42} y={36} w={width - 62} h={176} xDomain={[0, 1]} yDomain={[0, 1]} xTicks={[[0, 'start'], 0.5, [0.97, 'end']]} yTicks={[0, 0.5, 1]} xLabel="Position in the crystal" yLabel="Power of the new light">{(px, py) => <><Curve points={samples(z => z * z, 0, 1, 60)} px={px} py={py} tone={tone.limit} dash="8 4" /><Curve points={samples(z => harmonicPower(z, slip), 0, 1, 120)} px={px} py={py} tone={tone.total} width={3} /><Dot x={px(1)} y={py(power)} r={6} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['this crystal', tone.total], ['perfectly matched', tone.limit, 'dashed']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Crystal"><Slider name="Slip along the crystal" min={0} max={2} step={0.05} value={slip} onChange={setSlip} format={showIn('cycles', 2)} /><Segmented label="Slices drawn" value={slices} options={[['8', '8'], ['24', '24']]} onChange={setSlices} /></ControlGroup>
    <Metrics items={[['Power compared with a matched crystal', show(power, 3)], ['Distance before the light starts to fall', slip > 0.5 ? `${show(100 / (2 * slip), 0, '%')} of the crystal` : 'It never falls here']]} />
  </Lab>;
}
