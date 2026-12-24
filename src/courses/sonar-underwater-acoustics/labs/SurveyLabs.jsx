import React, { useState } from 'react';
import { Arrow, Bed, Break, c, ControlGroup, Curve, Drawing, FigurePlot, Guide, inUnit, Key, Lab, Label, Legend, Mark, Metrics, PlotStage, samples, Select, show, signed, Slider, Span, StagePair, tone } from './LabParts.jsx';
import { adcpProfile, maximumTvu, reduceSounding, tvuBudget } from './models.js';

const rad = Math.PI / 180;

export function CurrentLab() {
  const [surfaceSpeed, setSurfaceSpeed] = useState(0.8);
  const [nearBedSpeed, setNearBedSpeed] = useState(0);
  const [directionDeg, setDirectionDeg] = useState(60);
  const [beamAngleDeg, setBeamAngleDeg] = useState(20);
  const [shear, setShear] = useState(0);
  const [depth, setDepth] = useState(10);
  const { cells } = adcpProfile({ surfaceSpeed, nearBedSpeed, directionDeg, beamAngleDeg, shear });
  const row = cells.find(cell => cell.depth === depth);
  const most = 2;
  // The fastest water anywhere in the picture. The direction and the depth cell do not change it, so the arrows keep one scale while those move.
  const fastest = Math.max(surfaceSpeed, nearBedSpeed) + Math.max(Math.abs(shear), 0.04) * 18 * Math.tan(beamAngleDeg * rad);
  const pairs = [[1, row.beams[0], row.east + shear * depth * Math.tan(beamAngleDeg * rad)], [-1, row.beams[1], row.east - shear * depth * Math.tan(beamAngleDeg * rad)]];
  const agree = Math.abs(row.errorVelocity) < 5e-4;
  return <Lab caption="The section looks north, so east is on the right. Each beam feels only the part of the current that points along it. The compass shows only the direction in which the water goes. On a narrow screen the beams look steeper than they are. The north and south beams are not drawn, but their readings are used.">
    <StagePair>
      <PlotStage formula="East and west beams" status={agree ? 'beam pairs agree' : 'beam pairs disagree'} tone={agree ? 'primary' : 'danger'}><Drawing height={280} maxWidth={440} label={`At ${depth} metres the east beam reads ${show(row.beams[0], 2)} and the west beam ${show(row.beams[1], 2)} metres per second away from the head.`}>{width => { const y = d => 34 + d * 10; const s = Math.min(10, (width / 2 - 62) / 14); const x = d => width / 2 + d * s; const at = side => x(side * depth * Math.tan(beamAngleDeg * rad)); const end = side => x(side * 20 * Math.tan(beamAngleDeg * rad)); const lean = side => { const [dx, dy] = [end(side) - width / 2, 200]; const n = Math.hypot(dx, dy); return [dx / n, dy / n]; }; const free = width / 2 - 12 - 18 * Math.tan(beamAngleDeg * rad) * s; const k = [110, 80, 60, 45, 30].find(size => size * fastest <= free) ?? 18; return <>
        <rect x="8" y={y(0)} width={width - 16} height="200" fill={tone.water} fillOpacity=".12" /><Bed points={[[8, y(20)], [width - 8, y(20)]]} base={y(20) + 12} />
        <rect x="8" y={y(depth) - 8} width={width - 16} height="16" fill={tone.limit} fillOpacity=".22" />
        {[-1, 1].map(side => <path key={side} d={`M${width / 2} ${y(0)}L${end(side)} ${y(20)}`} stroke={tone.sent} strokeWidth="2" strokeOpacity=".7" />)}
        <rect x={width / 2 - 18} y={y(0) - 8} width="36" height="14" rx="4" fill="var(--plot)" stroke={c.ink} strokeWidth="2" />
        {pairs.map(([side, along, east]) => { const [dx, dy] = lean(side); const [px, py] = [at(side), y(depth)]; return <g key={side}>{Math.abs(east) > 0.02 && <Arrow x1={px} y1={py + 4 * side} x2={px + k * east} y2={py + 4 * side} color={tone.water} width={2.6} />}{Math.abs(along) > 0.01 && <Arrow x1={px} y1={py} x2={px + k * along * dx} y2={py + k * along * dy} color={tone.echo} width={3} />}</g>; })}
        <path d={`M${width / 2 - k / 4} ${y(20) + 28}h${k / 2}`} stroke={c.ink} strokeWidth="3" /><Mark x={width / 2 + k / 4 + 8} y={y(20) + 33} anchor="start">0.5 m/s</Mark><Mark x={width / 2} y={16}>{`${depth} m below the head`}</Mark><Mark x={width - 12} y={54} anchor="end" color={tone.echo}>{`east ${signed(row.beams[0], 2)}`}</Mark><Mark x={12} y={54} anchor="start" color={tone.echo}>{`west ${signed(row.beams[1], 2)}`}</Mark></>; }}</Drawing><Key><Legend items={[['current', tone.water], ['part along the beam', tone.echo], ['beam', tone.sent]]} /></Key></PlotStage>
      <PlotStage formula="Current worked out" status={`${show(row.speedEstimate, 2, 'm/s')}${row.speedEstimate > 0.005 ? ` towards ${show(row.directionEstimate, 0, '°')}` : ''}`}><Drawing height={280} maxWidth={440} label={`East ${show(row.eastEstimate, 3)} and north ${show(row.northEstimate, 3)} metres per second at ${depth} metres.`}>{width => { const w = width - 170; const [cx, cy, r] = [width - 56, 112, 42]; const [vx, vy] = [row.eastEstimate, row.northEstimate]; const reach = 0.85 * r / Math.max(row.speedEstimate, 1e-9); return <>
        <FigurePlot x={44} y={32} w={w} h={194} xDomain={[-most, most]} yDomain={[20, 0]} xTicks={[-most, 0, most]} yTicks={[0, 10, 20]} xLabel="Speed (m/s)" yLabel="Depth (m)">{(px, py) => <>
          <rect x={px(-most)} y={py(depth) - 5} width={w} height="10" fill={tone.limit} fillOpacity=".22" /><Guide d={`M${px(0)} ${py(20)}V${py(0)}`} />
          <Curve points={cells.map(cell => [cell.eastEstimate, cell.depth])} px={px} py={py} tone={tone.derived} /><Curve points={cells.map(cell => [cell.northEstimate, cell.depth])} px={px} py={py} tone={c.ink} dash="6 4" /></>}</FigurePlot>
        <circle cx={cx} cy={cy} r={r} fill={tone.water} fillOpacity=".1" stroke={tone.frame} strokeWidth="1.6" /><path d={`M${cx - r} ${cy}h${2 * r}M${cx} ${cy - r}v${2 * r}`} stroke={c.grid} strokeWidth="1.2" /><Mark x={cx} y={cy - r - 7}>N</Mark>
        {row.speedEstimate > 0.02 && <Arrow x1={cx} y1={cy} x2={cx + vx * reach} y2={cy - vy * reach} color={tone.derived} width={3} />}</>; }}</Drawing><Key><Legend items={[['east', tone.derived], ['north, dashed', c.ink]]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Current"><Slider name="Speed at the surface" min={0} max={2} step={0.05} value={surfaceSpeed} onChange={setSurfaceSpeed} format={inUnit('m/s', 2)} />
      <Slider name="Speed near the bed" min={0} max={2} step={0.05} value={nearBedSpeed} onChange={setNearBedSpeed} format={inUnit('m/s', 2)} />
      <Slider name="Direction, clockwise from north" min={0} max={360} step={5} value={directionDeg} onChange={setDirectionDeg} format={value => value + '°'} />
      <Slider name="Change of the current from west to east" min={-0.08} max={0.08} step={0.01} value={shear} onChange={setShear} format={value => signed(value, 2, 'm/s per m')} /></ControlGroup>
    <ControlGroup title="Instrument"><Slider name="Tilt of the beams" min={10} max={35} value={beamAngleDeg} onChange={setBeamAngleDeg} format={value => value + '°'} />
      <Slider name="Depth cell" min={2} max={18} value={depth} onChange={setDepth} format={inUnit('m')} /></ControlGroup>
    <Metrics items={[['East', signed(row.eastEstimate, 3, 'm/s')], ['North', signed(row.northEstimate, 3, 'm/s')], ['Error velocity', signed(row.errorVelocity, 3, 'm/s')], ['Pitch shift, east and west beam', `${signed(row.doppler[0], 0)} and ${signed(row.doppler[1], 0, 'Hz')}`]]} />
  </Lab>;
}

const bedDepth = 19.7;
const forgettable = { nothing: 'Apply every correction', draft: 'Forget the draft', squat: 'Forget the squat', heave: 'Forget the heave', tide: 'Forget the water level' };
export function DatumLab() {
  const [skipped, setSkipped] = useState('nothing');
  const [waterLevel, setWaterLevel] = useState(0.85);
  const [draft, setDraft] = useState(1);
  const [squat, setSquat] = useState(0.15);
  const [heave, setHeave] = useState(0.1);
  // The echo the instrument would record over a bed that never moves.
  const echo = bedDepth + waterLevel - draft - squat + heave;
  const use = (key, value) => skipped === key ? 0 : value;
  const charted = reduceSounding({ measuredBelowTransducer: echo, staticDraft: use('draft', draft), settlementSquat: use('squat', squat), heaveUp: use('heave', heave), waterLevelAboveDatum: use('tide', waterLevel) });
  const error = charted - bedDepth;
  const right = Math.abs(error) < 0.005;
  const terms = [['echo', echo, tone.echo], ['draft', draft, c.ink, 'draft'], ['squat', squat, c.ink, 'squat'], ['heave', -heave, c.ink, 'heave'], ['water level', -waterLevel, tone.water, 'tide']];
  return <Lab caption="The upper water is drawn to scale and the zigzag leaves out the middle. The real bed is solid, and the bed on the chart is dashed. They part as soon as you leave out a correction that is not zero.">
    <StagePair>
      <PlotStage formula="At the moment of the ping" status={right ? 'chart depth is right' : `${show(Math.abs(error), 2, 'm')} too ${error > 0 ? 'deep' : 'shallow'}`} tone={right ? 'primary' : 'danger'}><Drawing height={320} maxWidth={440} label={`The head is ${show(draft + squat - heave, 2)} metres under water. The chart depth comes out as ${show(charted, 2)} metres.`}>{width => { const datum = 128; const m = 22; const y = above => datum - above * m; const surface = y(waterLevel); const head = y(waterLevel - draft - squat + heave); const bed = 246; const x = width * 0.32; const wrong = bed + error * m; return <>
        <rect x="8" y={surface} width={width - 16} height={bed - surface} fill={tone.water} fillOpacity=".13" /><path d={`M8 ${surface}H${width - 8}`} stroke={tone.water} strokeWidth="2.2" /><Bed points={[[8, bed], [width - 8, bed]]} base={316} />
        <path d={`M${x - 34} ${head - draft * m - 14}H${x + 36}L${x + 26} ${head - 5}H${x - 26}Z`} fill="var(--plot)" stroke={c.ink} strokeWidth="1.8" strokeLinejoin="round" /><path d={`M${x - 16} ${head - draft * m - 14}v-14h20v14`} fill="none" stroke={c.ink} strokeWidth="1.8" /><rect x={x - 5} y={head - 5} width="10" height="6" fill={c.ink} />
        <Guide d={`M8 ${datum}H${width - 8}`} color={tone.limit} width={2} /><Mark x={width - 12} y={datum + 16} anchor="end" color={tone.limit}>chart datum</Mark>
        {waterLevel > 0.4 && <Span x1={width * 0.6} y1={surface} x2={width * 0.6} y2={datum} color={tone.water} width={1.8} />}
        <Break x1={8} x2={width - 8} y={208} /><Span x1={x} y1={head + 4} x2={x} y2={bed - 3} color={tone.echo} /><Mark x={x + 10} y={232} anchor="start" color={tone.echo}>{`echo ${show(echo, 2, 'm')}`}</Mark>
        <path d={`M8 ${wrong}H${width - 8}`} stroke={right ? tone.derived : tone.fault} strokeWidth="3" strokeDasharray="8 5" /></>; }}</Drawing><Key><Legend items={[['real bed', tone.frame], ['bed on the chart, dashed', right ? tone.derived : tone.fault]]} /></Key></PlotStage>
      <PlotStage formula="The sum on the chart"><Drawing height={320} maxWidth={440} label={terms.map(([name, value]) => `${name} ${signed(value, 2)}`).join(', ') + `, chart depth ${show(charted, 2)} metres`}>{width => <>
        {terms.map(([name, value, color, key], k) => { const out = key === skipped; const y = 34 + 38 * k; const bar = k ? Math.abs(value) * 26 : 0; return <g key={name}><Mark x={16} y={y} anchor="start" color={out ? tone.fault : color}>{out ? `${name}: left out` : name}</Mark><Label x={width - 16} y={y} anchor="end" size={15} mono tone={out ? c.muted : undefined}>{k ? signed(value, 2) : show(value, 2)}</Label>{bar > 0.5 && !out && <rect x={width - 90 - bar} y={y - 13} width={bar} height="16" fill={color} fillOpacity=".4" stroke={color} strokeWidth="1.4" />}{out && <path d={`M${width - 66} ${y - 5}h52`} stroke={tone.fault} strokeWidth="2" />}</g>; })}
        <path d={`M16 212H${width - 16}`} stroke={c.ink} strokeWidth="1.8" /><Mark x={16} y={238} anchor="start" color={right ? tone.derived : tone.fault}>on the chart</Mark><Label x={width - 16} y={238} anchor="end" size={17} mono tone={right ? tone.derived : tone.fault}>{show(charted, 2, 'm')}</Label>
        <Mark x={16} y={270} anchor="start">really there</Mark><Label x={width - 16} y={270} anchor="end" size={17} mono>{show(bedDepth, 2, 'm')}</Label></>}</Drawing></PlotStage>
    </StagePair>
    <Select name="Calculation" value={skipped} onChange={setSkipped} options={Object.entries(forgettable)} />
    <ControlGroup title="Sea"><Slider name="Water level above datum" min={0} max={3} step={0.05} value={waterLevel} onChange={setWaterLevel} format={inUnit('m', 2)} />
      <Slider name="Heave, upwards" min={-0.5} max={0.5} step={0.05} value={heave} onChange={setHeave} format={value => signed(value, 2, 'm')} /></ControlGroup>
    <ControlGroup title="Boat"><Slider name="Draft" min={0.5} max={2} step={0.05} value={draft} onChange={setDraft} format={inUnit('m', 2)} />
      <Slider name="Squat" min={0} max={0.5} step={0.05} value={squat} onChange={setSquat} format={inUnit('m', 2)} /></ControlGroup>
    <Metrics items={[['Measured echo', show(echo, 2, 'm')], ['Depth on the chart', show(charted, 2, 'm')], ['Error on the chart', signed(error, 2, 'm')]]} />
  </Lab>;
}

export function UncertaintyLab() {
  const [depth, setDepth] = useState(20);
  const [soundSpeedSigma, setSoundSpeedSigma] = useState(1);
  const [heaveSigma, setHeaveSigma] = useState(0.05);
  const [waterLevelSigma, setWaterLevelSigma] = useState(0.05);
  const [draftSigma, setDraftSigma] = useState(0.02);
  const [detectionSigmaPercent, setDetectionSigmaPercent] = useState(0.2);
  const { components, sigma, tvu95, orders } = tvuBudget({ depth, soundSpeedSigma, heaveSigma, waterLevelSigma, draftSigma, detectionSigmaPercent });
  const [special, order1a] = ['special', 'order1a'].map(key => orders.find(order => order.key === key));
  const verdict = special.pass ? 'within both limits' : order1a.pass ? 'Order 1a only' : 'over both limits';
  const total = Math.max(sigma ** 2, 1e-12);
  // A fixed scale, so more doubt always moves the dot up. A dot above it is pinned to the edge with its value.
  const top = 1.5;
  const off = tvu95 > top;
  const names = ['sound speed', 'heave', 'water level', 'draft', 'picking the bed'];
  return <Lab caption="The bars on the first picture are squared before they are compared, because independent errors add as squares. In the chart, a dot below a line is within that limit at its depth. A dot too high for the chart stays at the top edge, with its real value at the foot of its line.">
    <StagePair>
      <PlotStage formula="Who causes the doubt" status={`together ${show(sigma, 3, 'm')}`}><Drawing height={268} maxWidth={440} label={components.map(([name, value]) => `${name} ${show(value, 3)} metres`).join(', ')}>{width => components.map(([name, value], k) => { const share = value ** 2 / total; const y = 26 + 48 * k; return <g key={name}><Mark x={16} y={y} anchor="start">{names[k]}</Mark><Mark x={width - 16} y={y} anchor="end" color={c.muted}>{show(value, 3, 'm')}</Mark><rect x="16" y={y + 8} width={width - 78} height="14" rx="3" fill={c.muted} fillOpacity=".12" /><rect x="16" y={y + 8} width={Math.max(1, (width - 78) * share)} height="14" rx="3" fill={tone.derived} fillOpacity=".55" /><Mark x={width - 16} y={y + 21} anchor="end" color={tone.derived}>{show(100 * share, 0, '%')}</Mark></g>; })}</Drawing></PlotStage>
      <PlotStage formula="Against the limits" status={verdict} tone={order1a.pass ? 'primary' : 'danger'}><Drawing height={268} maxWidth={440} label={`The 95 percent uncertainty is ${show(tvu95, 3)} metres. The limits are ${show(special.allowed, 3)} and ${show(order1a.allowed, 3)} metres.`}>{width => <FigurePlot x={52} y={32} w={width - 74} h={182} xDomain={[0, 100]} yDomain={[0, top]} xTicks={[0, 50, 100]} yTicks={[[0, '0'], [0.5, '0.5'], [1, '1.0'], [top, '1.5']]} xLabel="Depth (m)" yLabel="Uncertainty, 95% (m)">{(px, py) => <>
        <Curve points={samples(d => maximumTvu('order1a', d), 0, 100).filter(([, v]) => v <= top)} px={px} py={py} tone={tone.limit} /><Curve points={samples(d => maximumTvu('special', d), 0, 100)} px={px} py={py} tone={tone.limit} dash="7 5" />
        <Guide d={`M${px(depth)} ${py(0)}V${py(Math.min(top, tvu95))}`} color={tone.derived} />{off && <Mark x={px(depth) + (depth > 50 ? -8 : 8)} y={py(0) - 9} anchor={depth > 50 ? 'end' : 'start'} color={tone.fault}>{`${show(tvu95, 2)} m`}</Mark>}<circle cx={px(depth)} cy={py(Math.min(top, tvu95))} r="7" fill={special.pass || order1a.pass ? tone.derived : tone.fault} stroke="var(--plot)" strokeWidth="1.5" /></>}</FigurePlot>}</Drawing><Key><Legend items={[['Order 1a', tone.limit], ['Special Order, dashed', tone.limit], ['this survey', order1a.pass ? tone.derived : tone.fault]]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Depends on depth"><Slider name="Depth on the chart" min={5} max={100} value={depth} onChange={setDepth} format={inUnit('m')} />
      <Slider name="Doubt in sound speed" min={0} max={20} step={0.5} value={soundSpeedSigma} onChange={setSoundSpeedSigma} format={inUnit('m/s', 1)} />
      <Slider name="Doubt in picking the bed" min={0} max={2} step={0.05} value={detectionSigmaPercent} onChange={setDetectionSigmaPercent} format={value => show(value, 2, '% of depth')} /></ControlGroup>
    <ControlGroup title="The same at every depth"><Slider name="Doubt in heave" min={0} max={0.5} step={0.01} value={heaveSigma} onChange={setHeaveSigma} format={inUnit('m', 2)} />
      <Slider name="Doubt in water level" min={0} max={0.5} step={0.01} value={waterLevelSigma} onChange={setWaterLevelSigma} format={inUnit('m', 2)} />
      <Slider name="Doubt in draft" min={0} max={0.25} step={0.01} value={draftSigma} onChange={setDraftSigma} format={inUnit('m', 2)} /></ControlGroup>
    <Metrics items={[['Combined, one standard deviation', show(sigma, 3, 'm')], ['For 95 of 100 soundings', show(tvu95, 3, 'm')], ['Special Order allows', show(special.allowed, 3, 'm')], ['Order 1a allows', show(order1a.allowed, 3, 'm')]]} />
  </Lab>;
}
