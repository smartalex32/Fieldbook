import React, { useState } from 'react';
import { depthFrom, detour, edgeWidth, fringe, fringeProfile, groundCell, groundSpeed, groundTime, inShadow, river, seaEcho, seaShift, shadowEnd, sightChange, slantCell, slopeScale, spotOnAsteroid } from './earth-models.js';
import { amount, Arrow, c, ChipToggle, ControlGroup, Curve, Dial, Dots, Drawing, FigurePlot, Guide, inside, inUnit, imageGrey, Key, Lab, Land, Legend, Line, Mark, Metrics, noEcho, PlotStage, radians, samples, Satellite, Segmented, show, signed, Slider, StagePair, tone } from './kit.jsx';

export function HillLab() {
  const [angle, setAngle] = useState(35);
  const [slope, setSlope] = useState(20);
  const [bandwidth, setBandwidth] = useState(100);
  const near = slopeScale(slope, angle);
  const far = 2 - near;
  const hidden = inShadow(slope, angle);
  const reach = shadowEnd(slope, angle);
  const state = Math.abs(near) < 0.015 ? 'slope vanishes' : near < 0 ? 'layover' : near < 0.97 ? 'near slope too short' : 'nearly flat';
  return <Lab caption="The hill has equal slopes on both sides. The dashed lines join places at the same distance from the radar, which is far away to the upper left. Every place on one dashed line lands at the same point of the image. Where the far slope is in shadow, a solid line marks the last wave that passes the top. In the image, dark means no echo and light a strong one.">
    <StagePair>
      <PlotStage formula="The hill from the side" status={`view ${angle}° from vertical`}><Drawing height={284} maxWidth={440} label={`A hill with slopes of ${amount(slope, 'degree')}, seen at ${angle} degrees from the vertical.`}>{width => { const half = (width - 60) / 4.4; const mid = width / 2; const base = 230; const k = Math.min(1, 140 / (half * Math.tan(radians(slope)))); const w = half * k; const h = w * Math.tan(radians(slope)); const [a, t, b] = [[mid - w, base], [mid, base - h], [mid + w, base]]; const dir = [Math.sin(radians(angle)), Math.cos(radians(angle))]; const wave = ([x, y]) => `M${x - 210 * dir[1]} ${y + 210 * dir[0]}L${x + 210 * dir[1]} ${y - 210 * dir[0]}`; return <>
        <clipPath id="radar-hill"><rect x="1" y="1" width={width - 2} height="232" /></clipPath><Land points={[[4, base], a, t, b, [width - 4, base]]} base={252} />{hidden && <><path d={`M${t}L${b}H${mid + w * reach}Z`} fill={noEcho} stroke={tone.frame} strokeWidth="1.6" strokeLinejoin="round" /><Guide d={`M${t[0] - 70 * dir[0]} ${t[1] - 70 * dir[1]}L${mid + w * reach} ${base}`} color={tone.sent} width={2} dash="0" /></>}
        <g clipPath="url(#radar-hill)">{[[a, tone.truth], [t, tone.echo], [b, tone.fault]].map(([p, color], n) => <Guide key={n} d={wave(p)} color={color} width={1.8} />)}</g><Arrow x1={26} y1={26} x2={26 + 62 * dir[0]} y2={26 + 62 * dir[1]} color={tone.sent} width={3} /><Mark x={44} y={20} anchor="start">radar view</Mark>
        <Dots points={[a]} color={tone.truth} r={6} /><Dots points={[t]} color={tone.echo} r={6} /><Dots points={[b]} color={tone.fault} r={6} /><Mark x={mid} y={270}>ground</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="The hill in the image" status={state} tone={near < 0.015 ? 'danger' : 'primary'}><Drawing height={284} maxWidth={440} label={`The near slope ${near < -0.015 ? 'is turned over and ' : ''}takes ${show(Math.abs(near) * 100, 0)} percent of its flat length in the image. ${near < -0.015 ? 'The top appears before the near foot.' : ''} ${hidden ? 'The far slope and the ground behind it are in shadow.' : ''}`}>{width => { const low = Math.min(0, near); const high = hidden ? 1 + reach : 2; const half = (width - 60) / 4.3; const l = width / 2 - (high + low) / 2 * half; const x = v => l + v * half; const shade = (from, to) => [Math.min(from, to), Math.abs(to - from)]; const [n0, nw] = shade(x(0), x(near)); const place = (v, y, color, text, side = 'middle') => <g key={text}><Guide d={`M${x(v)} 88V${side === 'middle' ? y - 14 : y}`} color={color} /><circle cx={x(v)} cy={88} r="6" fill={color} /><Mark x={side === 'middle' ? inside(x(v), width, text.length) : x(v) + (side === 'start' ? 7 : -7)} y={y} anchor={side}>{text}</Mark></g>; return <>
        <Mark x={14} y={24} anchor="start">nearer</Mark><Mark x={width - 14} y={24} anchor="end">farther</Mark><rect x="10" y="38" width={width - 20} height="40" fill={imageGrey(0.5)} /><rect x={x(near)} y="38" width={x(high) - x(near)} height="40" fill={hidden ? noEcho : imageGrey(0.5 / far)} /><rect x={n0} y="38" width={Math.max(3, nw)} height="40" fill={imageGrey(Math.min(1, 0.36 + 0.14 / Math.max(0.2, Math.abs(near))))} /><rect x="10" y="38" width={width - 20} height="40" fill="none" stroke={tone.frame} strokeWidth="1.6" />
        {place(near, 118, tone.echo, 'top', near < 0 ? 'end' : 'start')}{place(0, 142, tone.truth, 'near foot')}{place(2, 166, tone.fault, hidden ? 'far foot, hidden' : 'far foot')}
        <Mark x={14} y={200} anchor="start">near slope (line: flat ground)</Mark><rect x={14} y={210} width={width - 28} height="18" fill="none" stroke={tone.frame} /><rect x={14} y={210} width={(width - 28) * Math.abs(near) / 2.5} height="18" fill={near < 0 ? tone.fault : tone.echo} fillOpacity=".55" /><Line d={`M${14 + (width - 28) / 2.5} 205V233`} color={c.ink} width={2.4} /><Mark x={14} y={252} anchor="start">{near < -0.015 ? `turned over: ${show(-near * 100, 0, '%')}` : show(near * 100, 0, '%')}</Mark>{hidden && <Mark x={14} y={274} anchor="start" color={tone.fault}>no wave behind the top</Mark>}</>; }}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="View"><Slider name="Angle from vertical" min={20} max={60} value={angle} onChange={setAngle} format={inUnit('°')} /><Slider name="Bandwidth" min={50} max={300} step={10} value={bandwidth} onChange={setBandwidth} format={inUnit('MHz')} /></ControlGroup>
    <ControlGroup title="Land"><Slider name="Slope of the hill" min={0} max={50} value={slope} onChange={setSlope} format={inUnit('°')} /></ControlGroup>
    <Metrics items={[['Resolution along the view', show(slantCell(bandwidth), 1, 'm')], ['On flat ground', show(groundCell(bandwidth, angle), 1, 'm')], ['Far slope', hidden ? 'in shadow' : show(far * 100, 0, '%') + ' of flat']]} />
  </Lab>;
}

export function AltimeterLab() {
  const [waves, setWaves] = useState(2);
  const [level, setLevel] = useState(0);
  const middle = -seaShift(level);
  const rise = 2.56 * edgeWidth(waves);
  return <Lab caption="Time zero is the moment when the middle of the edge arrives from a sea at its usual level. Wave height means significant wave height, roughly what a sailor would report. The echo is averaged over many pulses. Corrections for the air and the orbit are taken as already made. Heights in “Pulse and sea” are drawn larger than widths, and the change of sea level is drawn larger than the waves.">
    <StagePair>
      <PlotStage formula="Pulse and sea" status={`waves ${show(waves, 1, 'm')}`}><Drawing height={268} maxWidth={440} label={`Sea with waves of ${show(waves, 1)} metres at a level of ${signed(level, 2)} metres.`}>{width => { const up = level * 22; const y = 168 - up; const sea = x => y - waves * 4.2 * Math.sin((x - width / 2) * 0.13); return <>
        <Satellite x={width / 2} y={26} s={0.8} /><path d={`M${width / 2} 40L${width / 2 - 78} ${y}M${width / 2} 40L${width / 2 + 78} ${y}`} stroke={tone.sent} strokeWidth="1.4" strokeDasharray="4 4" />{[0, 1, 2].map(n => { const r = 122 - n * 9; const s = 30 - n; return <path key={n} d={`M${width / 2 - r * Math.sin(radians(s))} ${46 - up + r * Math.cos(radians(s))}A${r} ${r} 0 0 0 ${width / 2 + r * Math.sin(radians(s))} ${46 - up + r * Math.cos(radians(s))}`} fill="none" stroke={tone.sent} strokeWidth="2.2" />; })}
        <Land points={samples(sea, 4, width - 4, 160).map(p => p.map(v => Number(v.toFixed(1))))} base={250} color={tone.truth} fill={0.2} /><Guide d={`M4 168H${width - 4}`} color={c.ink} width={1.6} /><Mark x={10} y={262} anchor="start">dashed: usual sea level</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="Leading edge of the echo" status={`middle at ${signed(middle, 1, 'ns')}`}><Drawing height={268} maxWidth={440} label={`The middle of the edge is at ${show(middle, 1)} nanoseconds and the rise takes ${show(rise, 1)} nanoseconds.`}>{width => <FigurePlot x={48} y={34} w={width - 70} h={180} xDomain={[-30, 40]} yDomain={[0, 1.05]} xTicks={[[-20, '−20'], [0, '0'], [20, '20'], [40, '40']]} yTicks={[[0, '0'], [0.5, 'half'], [1, 'full']]} xLabel="Time (ns)" yLabel="Echo">{(px, py) => <>
        <Curve points={samples(t => seaEcho(t, 2, 0), -30, 40, 160)} px={px} py={py} tone={tone.truth} dash="6 4" width={2} /><Curve points={samples(t => seaEcho(t, waves, level), -30, 40, 160)} px={px} py={py} tone={tone.echo} width={2.8} /><Guide d={`M${px(middle)} ${py(1.05)}V${py(0)}`} /><Dots points={[[px(middle), py(0.5)]]} r={6} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['echo now', tone.echo], ['usual level, 2 m waves', tone.truth, 'dashed']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Sea"><Slider name="Wave height" min={0} max={10} step={0.5} value={waves} onChange={setWaves} format={inUnit('m', 1)} /><Slider name="Sea level" min={-1} max={1} step={0.1} value={level} onChange={v => setLevel(Math.round(v * 10) / 10)} format={v => signed(v, 1, 'm')} /></ControlGroup>
    <Metrics items={[['Middle of the edge', signed(middle, 1, 'ns')], ['Rise from 10% to 90%', show(rise, 1, 'ns')], ['Sea level read', signed(level, 1, 'm')]]} />
  </Lab>;
}

const sketch = { from: -1, to: 1 };
export function PipeLab() {
  const [depth, setDepth] = useState(0.5);
  const [permittivity, setPermittivity] = useState(4);
  const [at, setAt] = useState(0);
  const time = groundTime(depth, at, permittivity);
  return <Lab caption="The antenna moves along the line and records one trace at each place. “In the ground” shows the pipe. “On the radargram” shows what the radar draws, with time running downwards. Losses and the echo of the surface are left out.">
    <StagePair>
      <PlotStage formula="In the ground" status={`path ${show(Math.hypot(depth, at), 2, 'm')} each way`}><Drawing height={272} maxWidth={440} label={`Pipe ${show(depth, 2)} metres deep. The antenna is ${show(at, 1)} metres to the side.`}>{width => { const scale = Math.min(118, width / 2 - 34); const x = m => width / 2 + m * scale; const y = m => 58 + m * scale; return <>
        <Land points={[[4, 58], [width - 4, 58]]} base={248} color={tone.frame} fill={0.16} /><rect x={x(at) - 13} y="44" width="26" height="13" fill={c.ink} /><Mark x={inside(x(at), width, 7)} y={34}>antenna</Mark><Line d={`M${x(at)} 58L${x(0)} ${y(depth)}`} color={tone.sent} width={2.6} /><circle cx={x(0)} cy={y(depth)} r="8" fill={c.plot} stroke={tone.echo} strokeWidth="3.500" /><Mark x={x(0) + 16} y={y(depth) + 16} anchor="start">pipe</Mark>{[-1, 0, 1].map(m => <Mark key={m} x={inside(x(m), width, 3)} y={266}>{m ? show(m, 0, 'm') : '0'}</Mark>)}</>; }}</Drawing></PlotStage>
      <PlotStage formula="On the radargram" status={`echo at ${show(time, 1, 'ns')}`}><Drawing height={272} maxWidth={440} label={`The echo arrives after ${show(time, 1)} nanoseconds. The pipe draws an arc.`}>{width => <FigurePlot x={48} y={34} w={width - 70} h={184} xDomain={[sketch.from, sketch.to]} yDomain={[50, 0]} xTicks={[[-1, '−1'], [0, '0'], [1, '1']]} yTicks={[0, 10, 20, 30, 40, 50]} xLabel="Position (m)" yLabel="Time (ns)">{(px, py) => <>
        <Curve points={samples(m => groundTime(depth, m, permittivity), -1, 1, 100)} px={px} py={py} tone={tone.echo} width={3} /><Guide d={`M${px(at)} ${py(0)}V${py(time)}`} color={tone.sent} width={2} /><Dots points={[[px(at), py(time)]]} r={6.5} /></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Ground"><Slider name="Relative permittivity" min={1} max={16} value={permittivity} onChange={setPermittivity} /><Slider name="Depth of the pipe" min={0.1} max={1.5} step={0.1} value={depth} onChange={v => setDepth(Math.round(v * 10) / 10)} format={inUnit('m', 1)} /></ControlGroup>
    <ControlGroup title="Survey"><Slider name="Antenna position" min={-1} max={1} step={0.1} value={at} onChange={v => setAt(Math.round(v * 10) / 10)} format={v => signed(v, 1, 'm')} /></ControlGroup>
    <Metrics items={[['Speed in the ground', show(groundSpeed(permittivity), 3, 'm/ns')], ['Time right above', show(groundTime(depth, 0, permittivity), 1, 'ns')], ['Time here', show(time, 1, 'ns')]]} />
  </Lab>;
}

const bar = { depth: 0.3, permittivity: 9 };
export function CalibrateLab() {
  const [assumed, setAssumed] = useState(4);
  const top = groundTime(bar.depth, 0, bar.permittivity);
  const depth = depthFrom(top, assumed);
  const drawn = place => groundTime(depth, place, assumed);
  const misfit = Math.abs(drawn(0.5) - groundTime(bar.depth, 0.5, bar.permittivity));
  const right = misfit < 0.15;
  return <Lab caption="The dots are measured echoes of a steel bar that lies 0.30 m deep. The software turns the time at the top of the arc into a depth, using the assumed permittivity. Then it draws the arc that a bar at that depth would give. Only the right value fits the sides as well as the top.">
    <StagePair>
      <PlotStage formula="Measured echoes and drawn arc" status={right ? 'arcs match' : 'sides do not fit'} tone={right ? 'primary' : 'danger'}><Drawing height={258} maxWidth={440} label={`With an assumed permittivity of ${assumed} the drawn arc ${right ? 'fits' : 'does not fit'} the measured echoes.`}>{width => <FigurePlot x={48} y={34} w={width - 70} h={170} xDomain={[-0.6, 0.6]} yDomain={[24, 0]} xTicks={[[-0.5, '−0.5'], [0, '0'], [0.5, '0.5']]} yTicks={[0, 6, 12, 18, 24]} xLabel="Position (m)" yLabel="Time (ns)">{(px, py) => <>
        <Curve points={samples(drawn, -0.6, 0.6, 80).filter(([, v]) => v <= 24)} px={px} py={py} tone={tone.truth} dash="7 4" width={2.6} /><Dots points={Array.from({ length: 13 }, (_, k) => (k - 6) / 10).map(m => [px(m), py(groundTime(bar.depth, m, bar.permittivity))])} r={4.5} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['measured', tone.echo, 'dot'], ['drawn by the software', tone.truth, 'dashed']]} /></Key></PlotStage>
      <PlotStage formula="Where the software puts the bar" status={`${show(depth, 2, 'm')} deep`} tone={right ? 'primary' : 'danger'}><Drawing height={258} maxWidth={440} label={`The software places the bar at ${show(depth, 2)} metres. It lies at 0.30 metres.`}>{width => { const y = m => 40 + m * 210; const mid = width / 2; return <>
        <Land points={[[52, 40], [width - 10, 40]]} base={248} color={tone.frame} fill={0.18} /><Mark x={52} y={28} anchor="start">concrete surface</Mark>{[0, 0.3, 0.6, 0.9].map(m => <Mark key={m} x={44} y={y(m) + 5} anchor="end">{m ? show(m, 1) : '0 m'}</Mark>)}<Guide d={`M52 ${y(bar.depth)}H${width - 10}`} color={tone.echo} /><circle cx={mid - 34} cy={y(bar.depth)} r="9" fill={tone.echo} /><Mark x={mid - 34} y={y(bar.depth) - 16}>real</Mark><circle cx={mid + 42} cy={y(depth)} r="9" fill={c.plot} stroke={tone.truth} strokeWidth="3" strokeDasharray="4 3" /><Mark x={mid + 42} y={y(depth) + (depth > 0.6 ? -16 : 30)} color={tone.truth}>drawn</Mark></>; }}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Software"><Slider name="Assumed permittivity" min={1} max={16} value={assumed} onChange={setAssumed} /></ControlGroup>
    <Metrics items={[['Time at the top of the arc', show(top, 1, 'ns')], ['Assumed speed', show(groundSpeed(assumed), 3, 'm/ns')], ['Depth reported', show(depth, 2, 'm')]]} />
  </Lab>;
}

export function ProductLab() {
  const [phase, setPhase] = useState(90);
  const [size, setSize] = useState(1);
  const [product, setProduct] = useState('complex');
  const complex = product === 'complex';
  const pass = (x, title, length, deg) => <g><Mark x={x} y={22}>{title}</Mark>{complex ? <Dial x={x} y={92} r={50} deg={deg} length={length} /> : <circle cx={x} cy={92} r={Math.max(3, 50 * length)} fill="none" stroke={tone.echo} strokeWidth="2.4" strokeDasharray="5 5" />}<rect x={x - 26} y={166} width="52" height="38" fill={imageGrey(length ** 2)} stroke={tone.frame} strokeWidth="1.6" /><Mark x={x} y={222}>{show(length ** 2, 2)}</Mark></g>;
  return <Lab caption="One pixel, seen in two passes of the satellite. The length of an arrow is the amplitude and its angle is the phase. The square shows the brightness, which is the amplitude squared: dark for a weak echo, light for a strong one. A dashed circle stands for an arrow whose direction is no longer known.">
    <PlotStage formula={complex ? 'Complex product (SLC)' : 'Detected product (GRD)'} status={complex ? `phase difference ${show(phase, 0, '°')}` : 'phase not kept'} tone={complex ? 'primary' : 'danger'}><Drawing height={264} maxWidth={560} label={complex ? `Two arrows. The second is turned by ${phase} degrees and has ${show(size, 1)} times the length.` : `Two brightness values, 1 and ${show(size ** 2, 2)}. Their phase is not known.`}>{width => <>{pass(width * 0.27, 'first pass', 1, 0)}{pass(width * 0.73, 'second pass', size, phase)}<Mark x={width / 2} y={250}>numbers: brightness</Mark></>}</Drawing></PlotStage>
    <ControlGroup title="Second pass"><Slider name="Phase" min={0} max={350} step={10} value={phase} onChange={setPhase} format={inUnit('°')} /><Slider name="Amplitude" min={0.2} max={1} step={0.1} value={size} onChange={v => setSize(Math.round(v * 10) / 10)} format={v => show(v, 1)} /></ControlGroup>
    <ControlGroup title="Product"><Segmented label="What was kept" value={product} options={[['complex', 'Complex'], ['detected', 'Detected']]} onChange={setProduct} /></ControlGroup>
    <Metrics items={[['Brightness, first and second', `1.00 and ${show(size ** 2, 2)}`], ['Phase difference', complex ? show(phase, 0, '°') : 'unknown'], ['Movement by phase', complex ? 'can be worked out' : 'impossible']]} />
  </Lab>;
}

export function FringeLab() {
  const [sunk, setSunk] = useState(30);
  const [gap, setGap] = useState(false);
  const profile = fringeProfile({ sunk, gap });
  const real = sightChange(1, sunk);
  const found = profile.at(-1).joined;
  const wrong = Math.round((found - real) / fringe);
  const jumps = profile.filter((p, k) => k && p.phase !== null && profile[k - 1].phase !== null && Math.abs(p.phase - profile[k - 1].phase) > 180).length;
  const pieces = key => profile.reduce((list, p, k) => { const before = profile[k - 1]; if (p[key] === null) { if (before && before[key] !== null) list.push([]); return list; } if (key === 'phase' && before && before.phase !== null && Math.abs(p.phase - before.phase) > 180) list.push([]); list.at(-1).push([p.place, p[key]]); return list; }, [[]]).filter(list => list.length > 1);
  const water = (px, y, h) => gap && <rect x={px(river[0])} y={y} width={px(river[1]) - px(river[0])} height={h} fill={tone.truth} fillOpacity=".2" />;
  return <Lab caption="The left bank stays where it is, and the right side sinks. The radar looks at 35° from the vertical with a wavelength of 56 mm, so one fringe is 28 mm along the line of sight. Joining starts on the left and always takes the smallest step to the next pixel. Over the river there is no usable phase.">
    <StagePair>
      <PlotStage formula="Phase as measured" status={jumps ? `${jumps} ${jumps === 1 ? 'jump' : 'jumps'}` : 'no jump'}><Drawing height={258} maxWidth={440} label={`Folded phase from left to right, with ${amount(jumps, 'jump')}.`}>{width => <FigurePlot x={58} y={34} w={width - 80} h={170} xDomain={[0, 1]} yDomain={[-190, 190]} xTicks={[]} yTicks={[[-180, '−180°'], [0, '0°'], [180, '180°']]} xLabel="Place, left to right" yLabel="Phase">{(px, py) => <>{water(px, py(190), py(-190) - py(190))}{pieces('phase').map((piece, k) => <Curve key={k} points={piece} px={px} py={py} tone={tone.echo} width={2.8} />)}{gap && <Mark x={px(0.5)} y={py(150)}>river</Mark>}</>}</FigurePlot>}</Drawing></PlotStage>
      <PlotStage formula="Movement worked out" status={wrong ? 'wrong by one fringe' : 'correct'} tone={wrong ? 'danger' : 'primary'}><Drawing height={258} maxWidth={440} label={`Joined result ${show(found, 0)} millimetres on the right. The real change is ${show(real, 0)}.`}>{width => <FigurePlot x={48} y={34} w={width - 70} h={170} xDomain={[0, 1]} yDomain={[90, -5]} xTicks={[]} yTicks={[0, 28, 56, 84]} xLabel="Place, left to right" yLabel="Away from radar (mm)">{(px, py) => <>{water(px, py(-5), py(90) - py(-5))}<Curve points={profile.map(p => [p.place, p.real])} px={px} py={py} tone={tone.truth} dash="7 4" width={2.4} />{pieces('joined').map((piece, k) => <Curve key={k} points={piece} px={px} py={py} tone={wrong && k ? tone.fault : tone.echo} width={3} />)}</>}</FigurePlot>}</Drawing><Key><Legend items={[['real', tone.truth, 'dashed'], ['joined', tone.echo], ...wrong ? [['joined wrongly', tone.fault]] : []]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Ground"><Slider name="Sinking on the right" min={0} max={100} step={5} value={sunk} onChange={setSunk} format={inUnit('mm')} /><ChipToggle label="River in the middle" checked={gap} onChange={setGap} /></ControlGroup>
    <Metrics items={[['Real change along the view', show(real, 0, 'mm')], ['Worked out', show(found, 0, 'mm')], ['Difference', `${show(Math.abs(found - real), 0, 'mm')}`]]} />
  </Lab>;
}

export function DetourLab() {
  const [along, setAlong] = useState(4);
  const [aside, setAside] = useState(4);
  const now = detour([along, aside]);
  const half = now.sum / 2; const low = Math.sqrt(Math.max(0, half ** 2 - 16));
  return <Lab caption="Seen from above. The transmitter and the receiver are 8 km apart, and the object is on level ground with them. Every point of the ellipse gives the same detour. “Arrival at the receiver” shows when the two copies of the broadcast arrive.">
    <StagePair>
      <PlotStage formula="Map" status={`detour ${show(now.extra, 1, 'km')}`}><Drawing height={290} maxWidth={440} label={`The object is ${show(along, 2)} kilometres along and ${show(aside, 2)} kilometres to the side. The detour is ${show(now.extra, 1)} kilometres.`}>{width => { const k = Math.min((width - 24) / 19.5, 15); const x = v => width / 2 + (v - 4) * k; const y = v => 140 - v * k; return <>
        {now.extra > 0.02 && <ellipse cx={x(4)} cy={y(0)} rx={half * k} ry={low * k} fill={tone.echo} fillOpacity=".08" stroke={tone.echo} strokeWidth="2" strokeDasharray="6 4" />}<Guide d={`M${x(0)} ${y(0)}H${x(8)}`} color={tone.truth} width={2.4} dash="0" /><Line d={`M${x(0)} ${y(0)}L${x(along)} ${y(aside)}`} color={tone.sent} width={2.4} /><Line d={`M${x(along)} ${y(aside)}L${x(8)} ${y(0)}`} color={tone.echo} width={2.4} />
        {[[0, tone.sent], [8, tone.echo]].map(([at, color]) => <path key={at} d={`M${x(at)} ${y(0) - 9}l9 16h-18z`} fill={color} />)}<circle cx={x(along)} cy={y(aside)} r="7" fill={c.ink} stroke={c.plot} strokeWidth="2" /></>; }}</Drawing><Key><Legend items={[['transmitter', tone.sent, 'triangle'], ['receiver', tone.echo, 'triangle'], ['object', c.ink, 'dot'], ['same detour', tone.echo, 'dashed'], ['8 km between them', tone.truth]]} /></Key></PlotStage>
      <PlotStage formula="Arrival at the receiver" status={`${show(now.microseconds, 1, 'µs')} later`}><Drawing height={290} maxWidth={440} label={`The reflected copy arrives ${show(now.microseconds, 1)} microseconds after the direct one.`}>{width => { const x = us => 18 + (us + 3) * (width - 36) / 48; return <>
        <Line d={`M${x(-3)} 170H${x(45)}`} width={1.6} /><Line d={`M${x(0)} 170V50`} color={tone.truth} width={7} /><Mark x={x(0) - 4} y={36} anchor="start" color={tone.truth}>direct</Mark><Line d={`M${x(now.microseconds)} 170V110`} color={tone.echo} width={7} /><Mark x={inside(Math.max(x(now.microseconds), x(0) + 48), width, 9)} y={96}>reflected</Mark>{[0, 10, 20, 30, 40].map(us => <Mark key={us} x={x(us)} y={192}>{us}</Mark>)}<Mark x={width / 2} y={214}>Extra time (µs)</Mark><Mark x={18} y={256} anchor="start">{`${show(now.first, 1)} + ${show(now.second, 1)} − 8 ≈ ${show(now.extra, 1, 'km')}`}</Mark></>; }}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Object"><Slider name="Distance from the line" min={0} max={8} step={0.25} value={aside} onChange={setAside} format={inUnit('km', 2)} /><Slider name="Place along the line" min={-1} max={9} step={0.25} value={along} onChange={setAlong} format={inUnit('km', 2)} /></ControlGroup>
    <Metrics items={[['Detour', show(now.extra, 2, 'km')], ['Extra time', show(now.microseconds, 1, 'µs')], ['Distance from the receiver', show(now.second, 1, 'km')]]} />
  </Lab>;
}

export function AsteroidLab() {
  const [turn, setTurn] = useState(30);
  const [view, setView] = useState(0);
  const spots = [[30, tone.echo, 'north'], [-30, tone.fault, 'south']].map(([latitude, color, name]) => ({ ...spotOnAsteroid({ latitude, longitude: turn, view }), color, name }));
  const cell = spot => [Math.round(spot.speed / 5), Math.round(spot.depth / 100)];
  const shown = spots.filter(s => s.visible);
  const same = shown.length === 2 && cell(spots[0]).every((v, k) => v === cell(spots[1])[k]);
  const circle = lat => Array.from({ length: 73 }, (_, k) => spotOnAsteroid({ latitude: lat, longitude: k * 5, view }));
  return <Lab caption="The asteroid has a radius of 1 km and turns once in 4 hours. “As the eye would see it” shows what a very good telescope beside the radar would see. The radar knows only the distance and the speed of each spot. One cell of its image is 100 m by 5 cm/s. A spot on the far side sends nothing back.">
    <StagePair>
      <PlotStage formula="As the eye would see it" status={view ? `view from ${Math.abs(view)}° ${view < 0 ? 'south' : 'north'}` : 'view of the equator'}><Drawing height={280} maxWidth={440} label={`The asteroid turned by ${turn} degrees, seen from ${view} degrees latitude. ${amount(shown.length, 'spot is', 'spots are')} on the near side.`}>{width => { const R = Math.min(108, width / 2 - 24); const p = s => [width / 2 + s.x * R, 138 - s.y * R]; return <>
        <circle cx={width / 2} cy={138} r={R} fill={tone.frame} fillOpacity=".18" stroke={tone.frame} strokeWidth="2" />{[-30, 0, 30].map(lat => { const pieces = circle(lat).reduce((list, s) => { if (s.visible) list.at(-1).push(p(s)); else if (list.at(-1).length) list.push([]); return list; }, [[]]).filter(l => l.length > 1); return pieces.map((l, k) => <Line key={lat + ',' + k} d={'M' + l.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L')} color={lat ? c.grid : tone.frame} width={1.6} />); })}
        {shown.map(s => <circle key={s.name} cx={p(s)[0]} cy={p(s)[1]} r="8" fill={s.name === 'north' ? s.color : c.plot} stroke={s.color} strokeWidth="3" />)}<Mark x={width / 2} y={270}>{shown.length ? 'line: equator' : 'both spots on the far side'}</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="As the radar records it" status={!shown.length ? 'no echo' : same ? 'one spot' : shown.length === 2 ? 'two spots' : 'one visible'} tone={same ? 'danger' : 'primary'}><Drawing height={280} maxWidth={440} label={shown.map(s => `The ${s.name}ern spot is ${show(s.depth, 0)} metres behind the nearest point and closes at ${show(s.speed, 1)} centimetres per second.`).join(' ') || 'No echo from either spot.'}>{width => <FigurePlot x={58} y={34} w={width - 78} h={192} xDomain={[-47.5, 47.5]} yDomain={[1050, -50]} xTicks={[[-40, '−40'], [-20, '−20'], [0, '0'], [20, '20'], [40, '40']]} yTicks={[[0, '0'], [500, '500'], [1000, '1,000']]} xLabel="Closing speed (cm/s)" yLabel="Distance (m)">{(px, py) => <>
        <Curve points={samples(v => 1000 * (1 - Math.sqrt(Math.max(0, 1 - (v / (43.633 * Math.cos(radians(view)))) ** 2))), -43.63 * Math.cos(radians(view)), 43.63 * Math.cos(radians(view)), 120)} px={px} py={py} tone={tone.clutter} dash="4 4" width={1.8} />
        {shown.map(s => { const [i, j] = cell(s); return <rect key={s.name} x={px(i * 5 - 2.5)} y={py(j * 100 - 50)} width={px(5) - px(0)} height={py(100) - py(0)} fill={s.color} fillOpacity={same ? 0.35 : 0.7} stroke={s.color} strokeWidth="2" strokeDasharray={s.name === 'south' ? '4 3' : undefined} />; })}</>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Asteroid"><Slider name="Turned by" min={-90} max={90} step={5} value={turn} onChange={setTurn} format={v => signed(v, 0, '°')} /></ControlGroup>
    <ControlGroup title="View"><Slider name="Your latitude" min={-60} max={60} step={5} value={view} onChange={setView} format={v => v ? `${Math.abs(v)}° ${v < 0 ? 'S' : 'N'}` : '0°'} /></ControlGroup>
    <Metrics items={spots.map(s => [`${s.name === 'north' ? 'Northern' : 'Southern'} spot`, s.visible ? `${show(s.depth, 0, 'm')}, ${show(s.speed, 1, 'cm/s')}` : 'on the far side'])} />
  </Lab>;
}
