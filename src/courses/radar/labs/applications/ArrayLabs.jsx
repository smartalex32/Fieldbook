import React, { useState } from 'react';
import { arrayPower, beamWidth, channelSteps, crossResolution, dopplerHz, groundClosing, lineArray, nulledResponse, nullKeeps, arraySum, sarResponse, slantResolution, strongestSidelobe, toDb, virtualPositions } from './array-models.js';
import { amount, Arrow, c, ChipToggle, ControlGroup, Curve, Dots, Drawing, Element, FigurePlot, Guide, ImageCells, inside, inUnit, Key, Lab, Legend, Line, Mark, Metrics, PlaneTop, PlotStage, radians, samples, Segmented, show, signed, Slider, StagePair, tone } from './kit.jsx';

const eight = lineArray(8);
const degreeTicks = [[-60, '−60°'], [0, '0°'], [60, '60°']];

export function BeaconLab() {
  const [beacon, setBeacon] = useState(6);
  const [blind, setBlind] = useState(true);
  const [source, setSource] = useState('beacon');
  const steps = channelSteps(eight, source === 'beacon' ? beacon : 0, blind ? beacon : null);
  const path = steps.reduce((points, [re, im]) => [...points, [points.at(-1)[0] + re, points.at(-1)[1] + im]], [[0, 0]]);
  const end = path.at(-1);
  const size = Math.hypot(...end);
  const change = blind ? 10 * Math.log10(nullKeeps(eight, beacon)) : 0;
  const pattern = angle => toDb(blind ? nulledResponse(eight, angle, beacon) ** 2 : arrayPower(eight, angle));
  const beaconPower = blind ? 0 : arraySum(eight, beacon)[0] ** 2;
  return <Lab caption="The array looks straight ahead at a buoy. Each short arrow is what one channel adds after weighting, and the arrows are joined end to end. The thick arrow is the sum. A sum of 100% is what the plain array gives the buoy. The new weights also let in less noise, so the loss against the noise is smaller than the loss in response.">
    <StagePair>
      <PlotStage formula={`Eight channels, ${source}`} status={`sum ${show(100 * size, 0, '%')}`}><Drawing height={250} maxWidth={440} label={`Eight channel arrows for the ${source}, joined end to end. Their sum is ${show(100 * size, 0)} percent.`}>{width => { const unit = Math.min(230, width - 92); const x = v => 58 + v * unit; const y = v => 124 - v * unit; return <>
        <Guide d={`M${x(0)} 34V214M${x(1)} 34V214`} /><Mark x={x(0)} y={236}>start</Mark><Mark x={x(1)} y={236}>100%</Mark><Line d={`M${x(-0.15)} 124H${x(1.06)}`} width={1.2} />
        {path.slice(1).map(([re, im], k) => Math.hypot(re - path[k][0], im - path[k][1]) * unit > 2 && <Arrow key={k} x1={x(path[k][0])} y1={y(path[k][1])} x2={x(re)} y2={y(im)} color={source === 'beacon' ? tone.fault : tone.echo} width={2} head={6} />)}
        {size > 0.03 ? <Arrow x1={x(0)} y1={y(0) + 30} x2={x(end[0])} y2={y(end[1]) + 30} color={c.ink} width={4.5} head={10} /> : <circle cx={x(0)} cy={y(0)} r="7" fill="none" stroke={c.ink} strokeWidth="3" />}</>; }}</Drawing></PlotStage>
      <PlotStage formula="From every direction" status={blind ? `blind at ${beacon}°` : 'no blind spot'}><Drawing height={250} maxWidth={440} label={`Response of the array by direction. At the beacon, ${beacon} degrees, it is ${blind ? 'zero' : beaconPower < 1e-4 ? 'below −40 decibels' : show(toDb(beaconPower), 1) + ' decibels'}.`}>{width => <FigurePlot x={52} y={32} w={width - 72} h={166} xDomain={[-60, 60]} yDomain={[-40, 2]} xTicks={degreeTicks} yTicks={[-40, -20, 0]} xLabel="Direction" yLabel="Response (dB)">{(px, py) => <>
        <Curve points={samples(a => toDb(arrayPower(eight, a)), -60, 60, 240)} px={px} py={py} tone={tone.truth} width={2} dash="6 5" />{blind && <Curve points={samples(pattern, -60, 60, 400)} px={px} py={py} tone={tone.echo} width={2.6} />}
        <Guide d={`M${px(beacon)} ${py(2)}V${py(-40)}`} color={tone.fault} width={2.2} /><circle cx={px(0)} cy={py(pattern(0))} r="6" fill={tone.echo} stroke={c.plot} strokeWidth="1.5" /></>}</FigurePlot>}</Drawing><Key><Legend items={[['plain array', tone.truth, 'dashed'], ...blind ? [['now', tone.echo]] : [], ['beacon', tone.fault, 'dashed'], ['buoy', tone.echo, 'dot']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Scene"><Slider name="Beacon direction" min={2} max={60} value={beacon} onChange={setBeacon} format={inUnit('°')} /><Segmented label="Add up the channels for" value={source} options={[['beacon', 'Beacon'], ['buoy', 'Buoy']]} onChange={setSource} /></ControlGroup>
    <ControlGroup title="Weights"><ChipToggle label="Blind to the beacon" checked={blind} onChange={setBlind} /></ControlGroup>
    <Metrics items={[['Beacon response', blind ? 'cancelled' : beaconPower < 1e-4 ? 'below −40 dB' : show(toDb(beaconPower), 1, 'dB')], ['Buoy response', show(toDb(blind ? nulledResponse(eight, 0, beacon) ** 2 : 1), 1, 'dB')], ['Buoy echo against noise', signed(change, 1, 'dB')]]} />
  </Lab>;
}

export function MovingGroundLab() {
  const [speed, setSpeed] = useState(60);
  const [look, setLook] = useState(60);
  const [beam, setBeam] = useState(10);
  const wedge = [look - beam / 2, look + beam / 2];
  const edges = [Math.max(0, wedge[0]), Math.min(180, wedge[1])];
  const closing = groundClosing(speed, look);
  const [fast, slow] = edges.map(edge => groundClosing(speed, edge));
  return <Lab caption="The ground is still and only the aircraft moves. A positive closing speed means that the patch gets nearer. The shaded part of the chart is everything inside the beam, so its height is the band of speeds the radar receives at once. Doppler is for a 10 cm wavelength.">
    <StagePair>
      <PlotStage formula="Seen from above" status={`closing ${signed(closing, 0, 'm/s')}`}><Drawing height={272} maxWidth={440} label={`Aircraft at ${amount(speed, 'metre')} per second looking ${amount(look, 'degree')} from its heading. The ground closes at ${show(closing, 1)} metres per second.`}>{width => {
        const at = [width / 2 - 34, 136]; const reach = 76; const point = (deg, r) => [at[0] + r * Math.sin(radians(deg)), at[1] - r * Math.cos(radians(deg))]; const patch = point(look, reach); const perSpeed = 0.55; const length = perSpeed * closing;
        const [p, q] = wedge.map(edge => point(edge, reach + 12)); const tip = [patch[0] - length * Math.sin(radians(look)), patch[1] + length * Math.cos(radians(look))];
        return <><path d={`M${at}L${p}A${reach + 12} ${reach + 12} 0 0 1 ${q}Z`} fill={tone.sent} fillOpacity=".2" stroke={tone.sent} strokeWidth="1.6" /><PlaneTop x={at[0]} y={at[1]} s={1.1} />
          {speed > 0 && <Arrow x1={at[0] - 62} y1={at[1] + 26} x2={at[0] - 62} y2={at[1] + 26 - speed * perSpeed} color={c.ink} width={2.4} />}<Mark x={at[0] - 62} y={at[1] + 48}>{`${speed} m/s`}</Mark>
          <rect x={patch[0] - 6} y={patch[1] - 6} width="12" height="12" fill={tone.clutter} />{Math.abs(length) > 1 && <Arrow x1={patch[0]} y1={patch[1]} x2={tip[0]} y2={tip[1]} color={tone.echo} width={4} head={10} />}
          <Mark x={width - 10} y={262} anchor="end" color={c.muted}>square: still ground</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="Closing speed of still ground" status={`band ${show(fast - slow, 0, 'm/s')} wide`}><Drawing height={272} maxWidth={440} label={`Closing speed of still ground from ahead to behind. Inside the beam it runs from ${show(slow, 1)} to ${show(fast, 1)} metres per second.`}>{width => <FigurePlot x={58} y={34} w={width - 82} h={184} xDomain={[0, 180]} yDomain={[-100, 100]} xTicks={[[0, '0°'], [90, '90°'], [180, '180°']]} yTicks={[[-100, '−100'], [0, '0'], [100, '100']]} xLabel="Look direction" yLabel="Closing speed (m/s)">{(px, py) => <>
        <rect x={px(edges[0])} y={py(fast)} width={px(edges[1]) - px(edges[0])} height={Math.max(1, py(slow) - py(fast))} fill={tone.sent} fillOpacity=".25" /><rect x={px(0)} y={py(fast)} width="8" height={Math.max(1, py(slow) - py(fast))} fill={tone.echo} fillOpacity=".7" />
        <Curve points={samples(a => groundClosing(speed, a), 0, 180)} px={px} py={py} tone={tone.clutter} width={2.6} /><circle cx={px(look)} cy={py(closing)} r="7" fill="none" stroke={tone.echo} strokeWidth="2.4" /></>}</FigurePlot>}</Drawing><Key><Legend items={[['inside the beam', tone.sent, 'band'], ['speeds received', tone.echo, 'band'], ['middle of the beam', tone.echo, 'open']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Aircraft"><Slider name="Speed" min={0} max={100} step={5} value={speed} onChange={setSpeed} format={inUnit('m/s')} /></ControlGroup>
    <ControlGroup title="Beam"><Slider name="Look direction" min={0} max={180} step={5} value={look} onChange={setLook} format={inUnit('°')} /><Slider name="Beam width" min={2} max={60} step={2} value={beam} onChange={setBeam} format={inUnit('°')} /></ControlGroup>
    <Metrics items={[['Closing speed', signed(closing, 1, 'm/s')], ['Doppler', signed(dopplerHz(closing, 0.1), 0, 'Hz')], ['Spread in the beam', show(fast - slow, 1, 'm/s')]]} />
  </Lab>;
}

const receivers = [0, 0.5, 1, 1.5];
export function VirtualArrayLab() {
  const [separation, setSeparation] = useState(2);
  const pairs = virtualPositions([0, separation], receivers);
  const places = pairs.map(([at]) => at);
  const counts = pairs.map(([, count]) => count);
  const holes = Array.from({ length: Math.round(places.at(-1) * 2) + 1 }, (_, k) => k / 2).filter(at => !places.includes(at));
  const side = strongestSidelobe(places, counts);
  const middle = places.reduce((sum, at, k) => sum + at * counts[k], 0) / 8;
  const centred = places.map(at => at - middle);
  const spacing = separation.toFixed(1) + 'λ';
  return <Lab caption="Each dot is one transmitter and receiver pair, placed at the sum of the two positions. Two dots above each other are pairs that share a position, so they add no new viewpoint. A cross marks a half-wavelength step that no pair fills. λ is one wavelength.">
    <StagePair>
      <PlotStage formula="Where the pairs fall" status={`${places.length} different positions`}><Drawing height={262} maxWidth={440} label={`Transmitters ${amount(separation, 'wavelength')} apart give ${places.length} different positions, with ${amount(holes.length, 'gap')}.`}>{width => { const x = at => 26 + at * (width - 52) / 5.5; return <>
        <Mark x={8} y={18} anchor="start">transmitters</Mark>{[0, separation].map(at => <Element key={at} x={x(at)} y={54} color={tone.sent} />)}<Mark x={8} y={82} anchor="start">receivers</Mark>{receivers.map(at => <Element key={at} x={x(at)} y={118} color={tone.echo} />)}
        <Line d={`M8 132H${width - 8}`} width={1.2} /><Mark x={8} y={154} anchor="start">pairs</Mark><Dots points={pairs.flatMap(([at, count]) => Array.from({ length: count }, (_, k) => [x(at), 206 - k * 17]))} r={6} color={tone.truth} />
        {holes.map(at => <Line key={at} d={`M${x(at) - 6} 200l12 12m0 -12l-12 12`} color={tone.fault} width={2.4} />)}<Line d={`M${x(0)} 222H${x(5.5)}${[0, 1, 2, 3, 4, 5].map(at => `M${x(at)} 218V226`).join('')}`} width={1.4} />{[0, 1, 2, 3, 4, 5].map(at => <Mark key={at} x={x(at)} y={246}>{at ? at + 'λ' : '0'}</Mark>)}</>; }}</Drawing></PlotStage>
      <PlotStage formula="From every direction" status={`sidelobe ${show(side, 1, 'dB')}`}><Drawing height={262} maxWidth={440} label={`Response of the virtual array. The strongest sidelobe is ${show(side, 1)} decibels.`}>{width => <FigurePlot x={52} y={34} w={width - 72} h={174} xDomain={[-60, 60]} yDomain={[-30, 1]} xTicks={degreeTicks} yTicks={[-30, -20, -10, 0]} xLabel="Direction" yLabel="Response (dB)">{(px, py) => <><Guide d={`M${px(-60)} ${py(side)}H${px(60)}`} color={tone.fault} width={2} /><Curve points={samples(a => toDb(arrayPower(centred, a, 0, counts), -30), -60, 60, 280)} px={px} py={py} tone={tone.echo} width={2.6} /></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Array"><Slider name="Transmitter separation" min={0.5} max={4} step={0.5} value={separation} onChange={setSeparation} format={() => spacing} /></ControlGroup>
    <Metrics items={[['Different positions', `${places.length} of 8 pairs`], ['Length of the row', places.at(-1).toFixed(1) + 'λ'], ['Strongest sidelobe', show(side, 1, 'dB')], ['Main beam width', show(beamWidth(centred, counts), 1, '°')]]} />
  </Lab>;
}

const [range, wavelength] = [3000, 0.03];
const sinc = v => Math.abs(v) < 1e-9 ? 1 : Math.sin(Math.PI * v) / (Math.PI * v);
export function FocusLab() {
  const [aperture, setAperture] = useState(20);
  const [error, setError] = useState(0);
  const [bandwidth, setBandwidth] = useState(200);
  const setup = { aperture, range, wavelength, error: error / 1000 };
  const across = at => sarResponse({ ...setup, across: at - 1 }) ** 2 + sarResponse({ ...setup, across: at + 1 }) ** 2;
  const slant = slantResolution(bandwidth);
  const cross = crossResolution(wavelength, range, aperture);
  const columns = 32; const lines = 14;
  const strip = Array.from({ length: columns }, (_, k) => across(-6 + 12 * (k + 0.5) / columns));
  const rows = metresPerLine => Array.from({ length: lines }, (_, j) => { const gain = sinc((j + 0.5 - lines / 2) * metresPerLine / slant) ** 2; return strip.map(value => Math.sqrt(value * gain)); });
  const brightest = Math.max(...samples(across, -6, 6, 120).map(([, v]) => v));
  return <Lab caption="Two equal reflectors stand 2 m apart along the track, 3 km away. The image shows one focused scene, with the brightness of the two reflectors added. The path error moves the middle of the path nearer to the scene and the parts on either side farther away, each by the amount shown. The processor does not know about it. In the image, dark means no echo and light a strong one. The wavelength is 3 cm. Brightness is 100% for one reflector in perfect focus.">
    <StagePair>
      <PlotStage formula="The path flown" status={`${aperture} m long`}><Drawing height={270} maxWidth={440} label={`Aircraft path ${aperture} metres long with an unknown bend of ${amount(error, 'millimetre')}.`}>{width => { const mid = width / 2; const half = aperture * (width - 60) / 200; const y = at => 62 + error * 1.7 * Math.cos(1.5 * Math.PI * at); const places = Array.from({ length: 9 }, (_, k) => -1 + k / 4); return <>
        <Guide d={`M12 62H${width - 12}`} dash="5 5" /><Mark x={12} y={20} anchor="start">{error ? 'path bent out of line' : 'straight path'}</Mark>{places.map(at => <Guide key={at} d={`M${mid + at * half} ${y(at)}L${mid} 206`} color={tone.echo} width={1.2} dash="3 4" />)}
        <Line d={'M' + samples(y, -1, 1, 60).map(([at, v]) => `${mid + at * half} ${v}`).join('L')} color={error ? tone.fault : tone.sent} width={3} />{places.map(at => <circle key={at} cx={mid + at * half} cy={y(at)} r="4" fill={error ? tone.fault : tone.sent} />)}
        <circle cx={mid - 10} cy={212} r="6" fill={tone.echo} /><circle cx={mid + 10} cy={212} r="6" fill={tone.echo} /><Mark x={mid} y={240}>two reflectors, 2 m apart</Mark><Mark x={mid} y={260} color={c.muted}>not to scale</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="The focused image" status={`${error ? 'in focus: ' : 'cell '}${show(slant, 2)} × ${show(cross, 2, 'm')}`}><Drawing height={270} maxWidth={440} label={`Image of the two reflectors. ${error ? `In focus the cell would be` : 'The cell is'} ${show(slant, 2)} metres in range and ${show(cross, 2)} metres along the track. The brightest point reaches ${show(100 * brightest, 0)} percent.`}>{width => { const w = width - 40; const x = m => 20 + (m + 6) * w / 12; const base = 230; const height = v => base - 29 * v; return <>
        <Mark x={20} y={20} anchor="start">image, far side at the bottom</Mark><ImageCells x={20} y={30} w={w / columns} h={8} rows={rows(8 * 12 / w)} />
        <Mark x={20} y={164} anchor="start">brightness along the track</Mark><Guide d={`M${x(-1)} 172V${base}M${x(1)} 172V${base}`} /><Line d={'M' + samples(across, -6, 6, 120).map(([at, v]) => `${x(at).toFixed(1)} ${height(v).toFixed(1)}`).join('L')} color={tone.echo} width={2.8} />
        <Line d={`M20 ${base}H${20 + w}`} width={1.4} />{[-6, -3, 0, 3, 6].map(m => <Mark key={m} x={inside(x(m), width, 3)} y={250}>{String(m).replace('-', '−')}</Mark>)}<Mark x={width / 2} y={266} color={c.muted}>metres</Mark></>; }}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Flight"><Slider name="Path length" min={10} max={100} step={5} value={aperture} onChange={setAperture} format={inUnit('m')} /><Slider name="Path error" min={0} max={15} step={1} value={error} onChange={setError} format={inUnit('mm')} /></ControlGroup>
    <ControlGroup title="Pulse"><Slider name="Bandwidth" min={50} max={400} step={50} value={bandwidth} onChange={setBandwidth} format={inUnit('MHz')} /></ControlGroup>
    <Metrics items={[['Cell away from the radar', show(slant, 2, 'm')], ['Cell along the track, in focus', show(cross, 2, 'm')], ['Brightest point', show(100 * brightest, 0, '%')]]} />
  </Lab>;
}
