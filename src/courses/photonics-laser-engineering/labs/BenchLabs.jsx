import React, { useState } from 'react';
import { airyAngleMrad, airyBrightness, BENCH_WAVELENGTH_NM, gaussianBeam, surfaceRay, thinLens } from './models.js';
import { AngleArc, Arrow, c, ControlGroup, Curve, Dot, Drawing, FigurePlot, Glass, Guide, Key, Lab, Legend, Lens, Line, Mark, Metrics, PlotStage, Ray, samples, Segmented, show, showIn, Slider, Span, StagePair, Strip, tone } from './LabParts.jsx';

const radians = degrees => degrees * Math.PI / 180;
const media = { in: { from: 'air', to: 'glass', n1: 1, n2: 1.5 }, out: { from: 'glass', to: 'air', n1: 1.5, n2: 1 } };

export function SurfaceLab() {
  const [way, setWay] = useState('in');
  const [angle, setAngle] = useState(30);
  const { from, to, n1, n2 } = media[way];
  const { transmittedDeg, reflected, criticalDeg } = surfaceRay(n1, n2, angle);
  const total = transmittedDeg === null;

  return <Lab caption="The width of each ray shows its share of the power, with a thin line where the share is very small. Angles are measured from the dashed normal. The reflected share is an average for unpolarized light at one bare surface between two lossless materials.">
    <StagePair>
      <PlotStage formula={`From ${from} into ${to}`} status={total ? 'no ray gets out' : `leaves at ${show(transmittedDeg, 1, '°')}`} statusLive><Drawing height={270} maxWidth={440} label={`A ray in ${from} meets ${to} at ${show(angle, 1)} degrees. ${total ? 'All of the power is reflected.' : `It continues at ${show(transmittedDeg, 1)} degrees and ${show(100 * reflected, 1)} percent of the power is reflected.`}`}>{width => { const [x, y, r] = [width / 2, 134, Math.min(112, width / 2 - 14)]; const at = (deg, right, down) => [x + right * r * Math.sin(radians(deg)), y + down * r * Math.cos(radians(deg))]; const thick = share => Math.max(1, 9 * share); return <>
        <Glass x={6} y={way === 'in' ? y : 4} w={width - 12} h={way === 'in' ? 132 : y - 4} /><Guide d={`M${x} 14V256`} /><Mark x={14} y={24} anchor="start">{from}</Mark><Mark x={14} y={256} anchor="start">{to}</Mark>
        {total && <rect x={x} y={y} width={width / 2 - 8} height="9" fill={tone.light} fillOpacity=".4" />}
        <Line d={`M${at(angle, -1, -1).join(' ')}L${x} ${y}`} color={tone.light} width={9} /><Line d={`M${x} ${y}L${at(angle, 1, -1).join(' ')}`} color={tone.second} width={thick(reflected)} dash={reflected > 0.1 ? '12 12' : '6 4'} />{!total && <Line d={`M${x} ${y}L${at(transmittedDeg, 1, 1).join(' ')}`} color={tone.light} width={thick(1 - reflected)} />}
        {angle > 4 && <AngleArc cx={x} cy={y} r={46} startDeg={-90 - angle} endDeg={-90} color={tone.limit} />}{!total && transmittedDeg > 4 && <AngleArc cx={x} cy={y} r={46} startDeg={90 - transmittedDeg} endDeg={90} color={tone.limit} />}
        <Mark x={width - 14} y={24} anchor="end" color={tone.limit}>{`in: ${show(angle, 1, '°')}`}</Mark><Mark x={width - 14} y={256} anchor="end" color={tone.limit}>{total ? 'edge field only' : `out: ${show(transmittedDeg, 1, '°')}`}</Mark></>; }}</Drawing><Key><Legend items={[['arriving and passing on', tone.light], ['reflected', tone.second, 'dashed']]} /></Key></PlotStage>
      <PlotStage formula="Share reflected at each angle" status={`${show(100 * reflected, 1, '%')} reflected`}><Drawing height={270} maxWidth={440} label={`Reflected share against angle, from ${from} into ${to}. ${criticalDeg ? 'It reaches 100 percent at 41.8 degrees and stays there.' : 'It stays low until the ray skims the surface.'}`}>{width => <FigurePlot x={46} y={36} w={width - 64} h={176} xDomain={[0, 90]} yDomain={[0, 100]} xTicks={[0, 30, 60, 90]} yTicks={[0, 25, 50, 75, 100]} xLabel="Angle from the normal (degrees)" yLabel="Reflected (%)">{(px, py) => <>{criticalDeg && <Guide d={`M${px(criticalDeg)} ${py(0)}V${py(100)}`} color={tone.limit} dash="8 4" width={2.2} />}<Curve points={samples(deg => 100 * surfaceRay(n1, n2, deg).reflected, 0, criticalDeg ?? 89.9, 180).concat(criticalDeg ? [[90, 100]] : [])} px={px} py={py} tone={tone.second} width={3} /><Dot x={px(angle)} y={py(100 * reflected)} r={6} color={tone.second} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['reflected share', tone.second], ...(criticalDeg ? [['critical angle', tone.limit, 'dashed']] : [])]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Ray"><Segmented label="Direction" value={way} options={[['in', 'Air into glass'], ['out', 'Glass into air']]} onChange={setWay} /><Slider name="Angle from the normal" min={0} max={89} step={0.2} value={angle} onChange={setAngle} format={showIn('°', 1)} /></ControlGroup>
    <Metrics items={[['Angle after the surface', total ? 'No ray' : show(transmittedDeg, 1, '°')], ['Power reflected', show(100 * reflected, 1, '%')], ['Critical angle', criticalDeg ? show(criticalDeg, 1, '°') : 'None in this direction']]} />
  </Lab>;
}

export function ApertureLab() {
  const [diameter, setDiameter] = useState(2);
  const [wavelength, setWavelength] = useState(550);
  const ring = airyAngleMrad(wavelength, diameter) + 1e-9; // Rounds 0.3355 up, as the lesson does.
  const brightness = mrad => airyBrightness(1.22 * mrad / ring);
  const far = (diameter * 1e-3) ** 2 / (wavelength * 1e-9);

  return <Lab caption="An evenly lit round opening in the ideal far-field model. The first drawing makes every angle 200 times larger so that you can see it. Each curve is compared with its own centre, so it shows the shape and not the total light.">
    <StagePair>
      <PlotStage formula="From the opening outwards" status={`first dark ring at ${show(ring, 3, 'mrad')}`} statusLive><Drawing height={270} maxWidth={440} label={`Light spreads from an opening ${show(diameter, 1)} millimetres wide. The first dark ring is ${show(ring, 3)} milliradians from the centre.`}>{width => { const [stop, screen, y] = [70, width - 26, 130]; const half = 8 * diameter; const reach = half + (screen - stop) * ring * 0.2; const edge = Math.min(118, reach); return <>
        {[16, 30, 44, 58].map(x => <Line key={x} d={`M${x} ${y - 60}V${y + 60}`} color={tone.light} width={1.8} />)}<path d={`M${stop} ${y - half}L${screen} ${y - edge}V${y + edge}L${stop} ${y + half}Z`} fill={tone.light} fillOpacity=".18" /><Line d={`M${stop} ${y - half}L${screen} ${y - edge}M${stop} ${y + half}L${screen} ${y + edge}`} color={tone.light} width={2.2} dash="7 4" /><Line d={`M${stop} ${y - 90}V${y - half}M${stop} ${y + half}V${y + 90}`} width={7} /><Line d={`M${screen} ${y - 120}V${y + 120}`} width={2.4} /><Mark x={stop} y={y + 112}>opening</Mark><Mark x={screen - 6} y={y + 134} anchor="end">far screen</Mark></>; }}</Drawing><Key><Legend items={[['to the first dark ring', tone.light, 'dashed']]} /></Key></PlotStage>
      <PlotStage formula="Brightness on the far screen" status={`centre ${show(2 * ring, 2, 'mrad')} wide`}><Drawing height={270} maxWidth={440} label={`Brightness against angle. The central disk ends at ${show(ring, 3)} milliradians on each side.`}>{width => { const w = width - 58; return <><Strip x={42} y={10} w={w} h={26} value={t => Math.sqrt(brightness(-2 + 4 * t))} cells={120} /><FigurePlot x={42} y={66} w={w} h={146} xDomain={[-2, 2]} yDomain={[0, 1]} xTicks={[[-2, '−2'], [-1, '−1'], 0, 1, 2]} yTicks={[0, 0.5, 1]} xLabel="Angle (mrad)" yLabel="Compared with the centre">{(px, py) => <><Guide d={`M${px(-ring)} ${py(0)}V${py(0.7)}M${px(ring)} ${py(0)}V${py(0.7)}`} color={tone.limit} dash="6 4" width={2.2} /><Curve points={samples(brightness, -2, 2, 320)} px={px} py={py} tone={tone.total} width={2.8} /></>}</FigurePlot></>; }}</Drawing><Key><Legend items={[['brightness', tone.total], ['first dark ring', tone.limit, 'dashed'], ['strip: rings brightened', c.axis, 'band']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Light and opening"><Slider name="Opening diameter" min={0.5} max={4} step={0.1} value={diameter} onChange={setDiameter} format={showIn('mm', 1)} /><Slider name="Wavelength" min={450} max={700} step={10} value={wavelength} onChange={setWavelength} format={showIn('nm')} /></ControlGroup>
    <Metrics items={[['Angle to the first dark ring', show(ring, 3, 'mrad')], ['Ring radius 10 m away', show(10 * ring, 2, 'mm')], ['Far field is well beyond', show(far, 1, 'm')]]} />
  </Lab>;
}

const farthest = 3;

export function GaussianLab() {
  const [wavelength, setWavelength] = useState(BENCH_WAVELENGTH_NM);
  const [waist, setWaist] = useState(0.5);
  const [distance, setDistance] = useState(0);
  const at = z => gaussianBeam(wavelength, waist, z);
  const { rayleighM, radiusMm, divergenceMrad, curvatureM } = at(distance);
  const profile = (r, w) => (waist / w) ** 2 * Math.exp(-2 * (r / w) ** 2);
  const edge = samples(z => at(z).radiusMm, 0, farthest, 90);

  return <Lab caption="An ideal round beam in free space with no edges in its way. The vertical scale of the first drawing is stretched several hundred times. As the beam widens, its centre grows dimmer, because the same power covers a larger area.">
    <StagePair>
      <PlotStage formula="Along the beam" status={`radius ${show(radiusMm, 2, 'mm')} at ${show(distance, 2, 'm')}`}><Drawing height={270} maxWidth={440} label={`Beam radius against distance. It is ${show(waist, 2)} millimetres at the waist and ${show(radiusMm, 3)} at ${show(distance, 2)} metres.`}>{width => <FigurePlot x={42} y={34} w={width - 58} h={184} xDomain={[0, farthest]} yDomain={[-3.5, 3.5]} xTicks={[0, 1, 2, 3]} yTicks={[[-3, '−3'], [-2, '−2'], [-1, '−1'], 0, 1, 2, 3]} xLabel="Distance from the waist (m)" yLabel="Distance off axis (mm)">{(px, py) => <><path d={'M' + [...edge, ...edge.map(([z, r]) => [z, -r]).reverse()].map(([z, r]) => `${px(z).toFixed(1)} ${py(r).toFixed(1)}`).join('L') + 'Z'} fill={tone.light} fillOpacity=".2" />{[1, -1].map(side => <Curve key={side} points={edge.map(([z, r]) => [z, side * r])} px={px} py={py} tone={tone.light} width={2.8} />)}<Curve points={[[0, 0], [farthest, farthest * divergenceMrad]]} px={px} py={py} tone={tone.second} dash="3 4" width={2} />{rayleighM <= farthest && <Guide d={`M${px(rayleighM)} ${py(-3.5)}V${py(3.5)}`} color={tone.limit} dash="8 4" width={2.2} />}<Span x1={px(distance)} x2={px(distance)} y1={py(radiusMm)} y2={py(-radiusMm)} color={tone.total} width={2.6} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['your plane', tone.total], ...(rayleighM <= farthest ? [['Rayleigh length', tone.limit, 'dashed']] : []), ['far-field slope', tone.second, 'dotted']]} /></Key></PlotStage>
      <PlotStage formula="Across the beam at your plane" status={`centre at ${show(100 * (waist / radiusMm) ** 2, 0, '%')} of the waist`}><Drawing height={270} maxWidth={440} label={`Brightness across the beam. The radius of ${show(radiusMm, 3)} millimetres is where the brightness is 13.5 percent of the centre.`}>{width => <FigurePlot x={42} y={34} w={width - 58} h={184} xDomain={[-3.5, 3.5]} yDomain={[0, 1]} xTicks={[[-3, '−3'], [-2, '−2'], [-1, '−1'], 0, 1, 2, 3]} yTicks={[0, 0.5, 1]} xLabel="Distance off axis (mm)" yLabel="Compared with the waist">{(px, py) => <><Curve points={samples(r => profile(r, waist), -3.5, 3.5, 220)} px={px} py={py} tone={tone.second} width={2} dash="5 4" /><Curve points={samples(r => profile(r, radiusMm), -3.5, 3.5, 220)} px={px} py={py} tone={tone.light} width={3} />{[-1, 1].map(side => <Dot key={side} x={px(side * radiusMm)} y={py(profile(radiusMm, radiusMm))} />)}</>}</FigurePlot>}</Drawing><Key><Legend items={[['at your plane', tone.light], ['at the waist', tone.second, 'dashed'], ['radius', tone.total, 'dot']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Beam"><Slider name="Vacuum wavelength" min={450} max={850} step={0.1} value={wavelength} onChange={setWavelength} format={showIn('nm', 1)} /><Slider name="Waist radius" min={0.25} max={0.8} step={0.01} value={waist} onChange={setWaist} format={showIn('mm', 2)} /></ControlGroup>
    <ControlGroup title="Where you look"><Slider name="Distance from waist" min={0} max={farthest} step={0.01} value={distance} onChange={setDistance} format={showIn('m', 2)} /></ControlGroup>
    <Metrics items={[['Rayleigh length', show(rayleighM, 3, 'm')], ['Radius at your plane', show(radiusMm, 3, 'mm')], ['Diameter at your plane', show(2 * radiusMm, 3, 'mm')], ['Divergence half-angle', show(divergenceMrad, 3, 'mrad')], ['Wavefront', curvatureM === null ? 'Flat at the waist' : `Curved, radius ${show(curvatureM, 2, 'm')}`]]} />
  </Lab>;
}

export function LensLab() {
  const [object, setObject] = useState(100);
  const [focal, setFocal] = useState(50);
  const { imageMm, magnification } = thinLens(focal, object);
  const real = imageMm !== null && imageMm > 0;
  const kind = imageMm === null ? 'no image: the light leaves parallel' : real ? `sharp ${show(imageMm, 0, 'mm')} behind` : 'image on the object’s side';

  return <Lab caption="A thin converging lens drawn at one scale in both directions. Light from the tip of the object goes to every part of the lens, and two rays are enough to find the image. A screen shows the image only where the rays really meet.">
    <StagePair>
      <PlotStage formula="Two rays from the tip" status={kind} statusLive><Drawing height={270} maxWidth={440} label={`The object is ${object} millimetres in front of a lens of focal length ${focal} millimetres. ${imageMm === null ? 'The rays leave parallel and form no image.' : real ? `The rays meet ${show(imageMm, 0)} millimetres behind the lens.` : `The rays spread. Traced back, they meet ${show(-imageMm, 0)} millimetres in front of the lens.`}`}>{width => { const s = (width - 12) / 500; const [x0, y, h] = [width / 2, 120, 24]; const px = mm => x0 + mm * s; const py = mm => y - mm * s * 1; const right = 250; const slope = -h / focal; const centre = -h / object; const line = (a, b, props) => <Line key={props.k} d={`M${px(a[0]).toFixed(1)} ${py(a[1]).toFixed(1)}L${px(b[0]).toFixed(1)} ${py(b[1]).toFixed(1)}`} {...props} />; const top = magnification === null ? 0 : magnification * h; const shown = imageMm !== null && Math.abs(imageMm) <= 248 && Math.abs(top * s) < 112; return <>
        <clipPath id="lens-lab-frame"><rect x="4" y="4" width={width - 8} height="226" /></clipPath><Line d={`M6 ${y}H${width - 6}`} color={c.grid} width={1.6} /><Lens x={x0} y={y} h={150} />
        <g clipPath="url(#lens-lab-frame)">{line([-object, h], [0, h], { k: 1, color: tone.light, width: 2.6 })}{line([0, h], [right, h + slope * right], { k: 2, color: tone.light, width: 2.6 })}{line([-object, h], [right, centre * right], { k: 3, color: tone.second, width: 2.6, dash: '8 4' })}{imageMm !== null && !real && <>{line([0, h], [imageMm, top], { k: 4, color: tone.light, width: 1.6, dash: '2 5' })}{line([-object, h], [imageMm, top], { k: 5, color: tone.second, width: 1.6, dash: '2 5' })}</>}</g>
        {[-focal, focal].map(mm => <Dot key={mm} x={px(mm)} y={y} r={5} color={tone.limit} />)}<Arrow x1={px(-object)} y1={y} x2={px(-object)} y2={py(h)} color={c.ink} width={4} head={9} />{shown && <Arrow x1={px(imageMm)} y1={y} x2={px(imageMm)} y2={py(top)} color={tone.total} width={4} head={9} dashed={real ? undefined : '4 3'} />}
        <Mark x={width / 2} y={256} color={shown ? c.muted : tone.total}>{shown ? `${show(500, 0, 'mm')} across` : imageMm === null ? 'no image forms' : `image off the page, at ${show(imageMm, 0, 'mm')}`}</Mark></>; }}</Drawing><Key><Legend items={[['object', c.ink], ['image', tone.total], ['focus', tone.limit, 'dot']]} /></Key></PlotStage>
      <PlotStage formula="Image distance for each object distance" status={imageMm === null ? 'no image' : `${show(Math.abs(magnification), 2)} times the size`}><Drawing height={270} maxWidth={440} label={`Image distance against object distance. The curve breaks at the focal length of ${focal} millimetres. ${imageMm === null ? '' : `The image distance is ${show(imageMm, 0)} millimetres.`}`}>{width => <FigurePlot x={50} y={34} w={width - 66} h={184} xDomain={[0, 250]} yDomain={[-300, 300]} xTicks={[0, 100, 200]} yTicks={[[-300, '−300'], [-150, '−150'], 0, 150, 300]} xLabel="Object distance (mm)" yLabel="Image distance (mm)">{(px, py) => { const low = 300 * focal / (300 + focal); const high = 300 * focal / (300 - focal); return <><Guide d={`M${px(focal)} ${py(-300)}V${py(300)}`} color={tone.limit} dash="8 4" width={2.2} /><Curve points={samples(s => 1 / (1 / focal - 1 / Math.max(0.01, s)), 0, low, 60)} px={px} py={py} tone={tone.total} dash="6 4" width={3} /><Curve points={samples(s => 1 / (1 / focal - 1 / s), high, 250, 90)} px={px} py={py} tone={tone.total} width={3} />{imageMm !== null && Math.abs(imageMm) <= 300 && <Dot x={px(object)} y={py(imageMm)} r={6} />}</>; }}</FigurePlot>}</Drawing><Key><Legend items={[['rays really meet', tone.total], ['traced backwards', tone.total, 'dashed'], ['focal length', tone.limit, 'dashed']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Lens and object"><Slider name="Object distance" min={20} max={240} step={5} value={object} onChange={setObject} format={showIn('mm')} /><Slider name="Focal length" min={30} max={70} step={5} value={focal} onChange={setFocal} format={showIn('mm')} /></ControlGroup>
    <Metrics items={[['Image distance', imageMm === null ? 'None' : show(imageMm, 1, 'mm')], ['Image size', imageMm === null ? 'None' : `${show(Math.abs(magnification), 2)} times, ${magnification < 0 ? 'upside down' : 'upright'}`], ['Can a screen show it?', real ? 'Yes' : 'No']]} />
  </Lab>;
}
