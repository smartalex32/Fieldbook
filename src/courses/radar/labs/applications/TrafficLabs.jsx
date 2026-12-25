import React, { useState } from 'react';
import { aircraftAt, anglePower, averagePower, beatKhz, burstCentre, burstWind, channelPhases, chestAt, chestPhases, chestTimes, closestApproach, hiddenHeight, horizonKm, phaseJumps, powerDensity, rangeCell, roundTripPhase, seenAngles, slotLimit, slotPhase, stepCovered, tank, tankEcho, trafficTrack, wrapInto } from './traffic-models.js';
import { amount, Arrow, c, ChipToggle, ControlGroup, Curve, Dots, Drawing, FigurePlot, Guide, inside, inUnit, Key, Lab, Land, Legend, Line, Mark, Metrics, PlaneTop, PlotStage, radians, samples, show, ShipTop, signed, Slider, StagePair, tone } from './kit.jsx';

const path = points => 'M' + points.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L');

export function SourcesLab() {
  const [now, setNow] = useState(24);
  const [stop, setStop] = useState(12);
  const [primary, setPrimary] = useState(false);
  const track = trafficTrack({ now, stop, primary });
  const named = now - Math.min(now, stop);
  return <Lab caption="The aircraft flies east at 120 m/s and turns left from 10 s on. Its radio sends a message every second until it stops. Primary radar gives an echo every 5 s, with a larger error. The track takes the newest report and carries on straight from there. It assumes that the direction at that moment was known.">
    <StagePair>
      <PlotStage formula="Seen from above" status={`${show(track.error, 0, 'm')} apart`} tone={track.error > 150 ? 'danger' : 'primary'}><Drawing height={280} maxWidth={440} label={`At ${amount(now, 'second')} the track is ${show(track.error, 0)} metres from the aircraft. The newest report is ${amount(track.age, 'second')} old.`}>{width => { const k = Math.min(0.1, (width - 44) / 3700); const p = ({ x, y }) => [20 + x * k, 236 - y * k]; const [ax, ay] = p(track.real); const [tx, ty] = p(track.at); return <>
        <Guide d={path(samples(t => t, 0, now, 60).map(([t]) => p(aircraftAt(t))))} /><Guide d={`M${p(track.newest)}L${tx} ${ty}`} color={tone.truth} width={2.4} dash="7 4" />
        {track.messages.map(m => <circle key={m.t} cx={p(m)[0]} cy={p(m)[1]} r="2.8" fill={tone.truth} />)}{track.echoes.map(e => <rect key={e.t} x={p(e)[0] - 4.5} y={p(e)[1] - 4.5} width="9" height="9" fill={tone.echo} stroke={c.plot} />)}
        <PlaneTop x={ax} y={ay} s={0.65} heading={90 - track.real.heading * 180 / Math.PI} color={c.ink} /><rect x={tx - 9} y={ty - 9} width="18" height="18" fill="none" stroke={track.error > 150 ? tone.fault : tone.truth} strokeWidth="2.6" transform={`rotate(45 ${tx} ${ty})`} />
        <Line d={`M20 262H${20 + 1000 * k}M20 257V267M${20 + 1000 * k} 257V267`} color={c.ink} width={1.6} /><Mark x={28 + 1000 * k} y={267} anchor="start">1 km</Mark></>; }}</Drawing><Key><Legend items={[['message', tone.truth, 'dot'], ...primary ? [['radar echo', tone.echo, 'square']] : [], ['track now', track.error > 150 ? tone.fault : tone.truth, 'diamond']]} /></Key></PlotStage>
      <PlotStage formula="Distance between track and aircraft" status={`newest report ${track.age} s old`}><Drawing height={280} maxWidth={440} label={`The error of the track over 30 seconds. It is ${show(track.error, 0)} metres now.`}>{width => <FigurePlot x={58} y={34} w={width - 80} h={192} xDomain={[0, 30]} yDomain={[0, 1300]} xTicks={[0, 10, 20, 30]} yTicks={[[0, '0'], [500, '500'], [1000, '1,000']]} xLabel="Time (s)" yLabel="Error (m)">{(px, py) => <>
        <Curve points={Array.from({ length: 31 }, (_, t) => [t, trafficTrack({ now: t, stop, primary }).error])} px={px} py={py} tone={tone.echo} width={2.6} /><Guide d={`M${px(stop)} ${py(1300)}V${py(0)}`} color={tone.fault} width={2} /><Mark x={px(stop) + (stop > 18 ? -6 : 6)} y={py(1200)} anchor={stop > 18 ? 'end' : 'start'} color={tone.fault}>messages stop</Mark><Dots points={[[px(now), py(track.error)]]} r={6.5} /></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Scene"><Slider name="Time" min={0} max={30} value={now} onChange={setNow} format={inUnit('s')} /><Slider name="Messages stop at" min={0} max={30} value={stop} onChange={setStop} format={inUnit('s')} /></ControlGroup>
    <ControlGroup title="Sources"><ChipToggle label="Use primary radar" checked={primary} onChange={setPrimary} /></ControlGroup>
    <Metrics items={[['Newest position from', track.newest.kind === 'echo' ? 'radar echo' : 'message'], ['Error of the track', show(track.error, 0, 'm')], ['Identity', named ? `${named} s old` : 'just reported']]} />
  </Lab>;
}

export function HorizonLab() {
  const [antenna, setAntenna] = useState(15);
  const [target, setTarget] = useState(10);
  const [distance, setDistance] = useState(25);
  const hidden = Math.min(target, hiddenHeight(antenna, distance));
  const seen = target - hidden;
  const whole = hiddenHeight(antenna, distance);
  const visible = seen <= 0 ? 'nothing visible' : hidden < 0.05 ? 'all of it visible' : seen < 0.05 ? 'less than 0.1 m visible' : `top ${show(seen, 1, 'm')} visible`;
  const horizon = horizonKm(antenna, target);
  return <Lab caption="The picture “Along the sea” uses the bent path of radio waves in normal air. Heights are drawn more than a hundred times larger than distances. The line of sight just touches the sea and then rises above it. Waves and other kinds of air are left out.">
    <StagePair>
      <PlotStage formula="Along the sea" status={visible} tone={seen <= 0 ? 'danger' : 'primary'}><Drawing height={262} maxWidth={440} label={`At ${distance} kilometres the sea hides ${show(hidden, 1)} of ${amount(target, 'metre')}.`}>{width => {
        const x = km => 24 + km * (width - 44) / 50; const touch = horizonKm(antenna); const drop = km => (km / 4.12) ** 2; const px = 0.98; const y = (km, h) => 86 - (h - drop(km)) * px; const at = x(distance); const end = Math.min(50, Math.max(distance + 6, touch + 6)); const slope = km => drop(touch) - 2 * touch / 4.12 ** 2 * (km - touch) - 2 * drop(touch); const lineY = km => 86 - slope(km) * px;
        const w = 9; const top = y(distance, target); const cut = y(distance, hidden); const base = y(distance, 0);
        return <><Land points={samples(km => y(km, 0), 0, 50, 60).map(([km, v]) => [x(km), v])} base={250} color={tone.truth} fill={0.16} /><Line d={`M${x(0)} ${lineY(0)}L${x(end)} ${lineY(end)}`} color={tone.sent} width={2} dash="7 4" /><Line d={`M${x(0)} ${y(0, 0)}V${y(0, antenna)}`} color={c.ink} width={4} /><circle cx={x(0)} cy={y(0, antenna)} r="4.500" fill={c.ink} />
          {hidden > 0 && <rect x={at - w} y={cut} width={2 * w} height={Math.max(1.5, base - cut)} fill={tone.fault} fillOpacity=".4" stroke={tone.fault} strokeWidth="1.6" />}{seen > 0 && <rect x={at - w} y={top} width={2 * w} height={Math.max(1.5, cut - top)} fill={tone.echo} stroke={tone.echo} strokeWidth="1.6" />}
          <Mark x={x(0)} y={24} anchor="start">antenna</Mark><Mark x={inside(at, width, 8)} y={seen > 0 ? Math.max(44, top - 12) : base + 20}>{`${distance} km`}</Mark></>; }}</Drawing><Key><Legend items={[...seen > 0 ? [['visible', tone.echo, 'square']] : [], ...hidden > 0 ? [['hidden', tone.fault, 'square']] : [], ['line of sight', tone.sent, 'dashed']]} /></Key></PlotStage>
      <PlotStage formula="What the sea hides" status={whole > 32 ? `hidden up to ${show(whole, 0, 'm')} here` : `gone beyond ${show(horizon, 1, 'km')}`}><Drawing height={262} maxWidth={440} label={`Hidden height against distance. At ${distance} kilometres the sea hides everything below ${show(whole, 1)} metres. A target of ${amount(target, 'metre')} is lost beyond ${show(horizon, 1)} kilometres.`}>{width => <FigurePlot x={48} y={34} w={width - 70} h={174} xDomain={[0, 50]} yDomain={[0, 32]} xTicks={[0, 10, 20, 30, 40, 50]} yTicks={[0, 10, 20, 30]} xLabel="Distance (km)" yLabel="Hidden height (m)">{(px, py) => <>
        <Curve points={samples(km => hiddenHeight(antenna, km), 0, 50, 200).filter(([, h]) => h <= 32)} px={px} py={py} tone={tone.fault} width={2.8} /><Guide d={`M${px(0)} ${py(target)}H${px(50)}`} color={tone.echo} width={2.4} /><Guide d={`M${px(distance)} ${py(32)}V${py(0)}`} />{whole <= 32 && <circle cx={px(distance)} cy={py(whole)} r="6" fill={tone.fault} />}</>}</FigurePlot>}</Drawing><Key><Legend items={[['hidden by the sea', tone.fault], ['height of the target', tone.echo, 'dashed']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Own ship"><Slider name="Antenna height" min={3} max={40} value={antenna} onChange={setAntenna} format={inUnit('m')} /></ControlGroup>
    <ControlGroup title="Target"><Slider name="Target height" min={1} max={30} value={target} onChange={setTarget} format={inUnit('m')} /><Slider name="Distance" min={5} max={45} value={distance} onChange={setDistance} format={inUnit('km')} /></ControlGroup>
    <Metrics items={[['Radar horizon', show(horizon, 1, 'km')], ['Hidden', show(hidden, 1, 'm')], ['Visible', show(seen, 1, 'm')]]} />
  </Lab>;
}

const tankScan = (level, sweep) => samples(range => tankEcho(range, level, sweep), 0, 10, 1000);
const peakCount = points => points.filter(([, v], k) => v > 0.05 && v > (points[k - 1]?.[1] ?? 0) && v >= (points[k + 1]?.[1] ?? 0)).length;
export function TankLab() {
  const [level, setLevel] = useState(5);
  const [sweep, setSweep] = useState(2);
  const range = tank.height - level;
  const scan = tankScan(level, sweep);
  const peaks = peakCount(scan);
  const covered = stepCovered(level);
  const kilohertz = metres => show(beatKhz(metres, sweep), sweep < 1 ? 1 : 0);
  return <Lab caption="The sensor sweeps through the bandwidth in one millisecond, over and over. The ladder has a step 4 m below the sensor that reflects half as strongly as the surface. When the liquid covers the step, what is left of its echo is too weak and is left out. A wider sweep makes every echo narrower and raises every beat frequency, so the scale of the chart changes with it.">
    <StagePair>
      <PlotStage formula="The tank" status={`${show(range, 2)} m to the surface`}><Drawing height={272} maxWidth={440} label={`Tank 10 metres high, filled to ${show(level, 2)} metres. The surface is ${show(range, 2)} metres below the sensor.`}>{width => { const y = m => 30 + m * 21; const l = width / 2 - 74; const w = 148; return <>
        <rect x={l} y={y(range)} width={w} height={y(10) - y(range)} fill={tone.truth} fillOpacity=".28" /><Line d={`M${l} ${y(range)}H${l + w}`} color={tone.truth} width={2.6} /><path d={`M${l} ${y(0)}V${y(10)}H${l + w}V${y(0)}`} fill="none" stroke={tone.frame} strokeWidth="3" /><path d={`M${width / 2} ${y(0)}L${width / 2 - 18} ${y(range)}H${width / 2 + 18}Z`} fill={tone.sent} fillOpacity=".25" /><rect x={width / 2 - 13} y={y(0) - 10} width="26" height="12" fill={c.ink} />
        <Line d={`M${l + w - 22} ${y(0.4)}V${y(10)}M${l + w - 10} ${y(0.4)}V${y(10)}`} width={1.6} /><Line d={`M${l + w - 24} ${y(4)}h16`} color={tone.clutter} width={5} /><Mark x={l + w + 8} y={y(4) + 5} anchor="start">step</Mark><Mark x={l - 8} y={y(range) + 5} anchor="end">surface</Mark><Mark x={width / 2} y={262}>{`level ${show(level, 2, 'm')}`}</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="Echoes by beat frequency" status={covered ? 'step is under the liquid' : peaks === 2 ? 'two peaks' : 'one peak'} tone={covered || peaks === 2 ? 'primary' : 'danger'}><Drawing height={272} maxWidth={440} label={`The surface gives a beat of ${kilohertz(range)} kilohertz. ${covered ? 'The step is under the liquid and gives no echo.' : `The step gives ${kilohertz(tank.step)}.`} ${peaks === 1 ? 'One peak is' : `${peaks} peaks are`} visible.`}>{width => <FigurePlot x={30} y={34} w={width - 56} h={184} xDomain={[0, 10]} yDomain={[0, 2.1]} xTicks={[0, 2.5, 5, 7.5, 10].map(m => [m, kilohertz(m)])} yTicks={[]} xLabel="Beat frequency (kHz)" yLabel="Echo">{(px, py) => <>
        <Curve points={scan} px={px} py={py} tone={tone.echo} width={2.6} /><Guide d={`M${px(range)} ${py(1.87)}V${py(0)}`} color={tone.truth} width={2} /><Mark x={inside(px(range), width, 7)} y={py(1.92)} color={tone.truth}>surface</Mark>{!covered && <><Guide d={`M${px(tank.step)} ${py(1.58)}V${py(0)}`} width={2} /><Mark x={px(tank.step)} y={py(1.63)}>step</Mark></>}</>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Tank"><Slider name="Level" min={1} max={9} step={0.25} value={level} onChange={setLevel} format={inUnit('m', 2)} /></ControlGroup>
    <ControlGroup title="Sensor"><Slider name="Bandwidth" min={0.2} max={4} step={0.1} value={sweep} onChange={v => setSweep(Math.round(v * 10) / 10)} format={inUnit('GHz', 1)} /></ControlGroup>
    <Metrics items={[['Beat of the surface', `${kilohertz(range)} kHz`], ['Beat of the step', covered ? 'no echo' : `${kilohertz(tank.step)} kHz`], ['Range resolution', show(rangeCell(sweep) * 100, 1, 'cm')]]} />
  </Lab>;
}

const [peakWatts, dishGain, share] = [1e6, 2500, 0.01];
export function PowerLab() {
  const [pulse, setPulse] = useState(1);
  const [prf, setPrf] = useState(1000);
  const [distance, setDistance] = useState(100);
  const [turns, setTurns] = useState(false);
  const average = averagePower(peakWatts, pulse, prf);
  const density = powerDensity(average, dishGain, distance) * (turns ? share : 1);
  const top = Math.log10(density);
  const text = value => show(value, value < 1 ? 3 : 1);
  return <Lab caption="A model for learning, not a safety check. The peak power is always 1 MW and the antenna concentrates it 2,500 times. When the antenna turns, the beam is on any one place for 1% of the time. The formula holds only far from the antenna. No legal limit is shown, because limits depend on the frequency and the country. The pulses are drawn 60 times wider than they are, but never wider than nine tenths of the time between them. In “Average power per square metre” each step of the scale is a hundred times the one before.">
    <StagePair>
      <PlotStage formula="What is sent in 4 ms" status={`sends ${show(pulse * prf / 1e4, 2, '%')} of the time`}><Drawing height={254} maxWidth={440} label={`Pulses of ${amount(pulse, 'microsecond')}, ${show(prf, 0)} a second. The average power is ${show(average / 1000, 1)} kilowatts.`}>{width => { const x = ms => 58 + ms * (width - 76) / 4; const count = Math.ceil(4 * prf / 1000); return <>
        <Mark x={50} y={51} anchor="end">1 MW</Mark>{Array.from({ length: count }, (_, k) => <rect key={k} x={x(k * 1000 / prf)} y="46" width={Math.min(x(4) - x(k * 1000 / prf), Math.min(pulse * 0.06, 900 / prf) * (width - 76) / 4)} height="84" fill={tone.sent} />)}<Line d={`M58 38V130H${x(4)}`} width={1.6} />{[0, 1, 2, 3, 4].map(ms => <Mark key={ms} x={x(ms)} y={150}>{ms}</Mark>)}<Mark x={x(2)} y={170}>Time (ms)</Mark>
        <Mark x={14} y={204} anchor="start">average power</Mark><rect x={14} y={214} width={(width - 28) * average / 20000} height="22" fill={tone.echo} fillOpacity=".5" stroke={tone.echo} strokeWidth="1.8" /><rect x={14} y={214} width={width - 28} height="22" fill="none" stroke={tone.frame} /><Mark x={width - 14} y={204} anchor="end">{show(average / 1000, 1, 'kW')}</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="Average power per square metre" status={`${text(density)} W/m²`}><Drawing height={254} maxWidth={440} label={`At ${distance} metres the average power density is ${text(density)} watts per square metre.`}>{width => <FigurePlot x={64} y={34} w={width - 86} h={166} xDomain={[50, 500]} yDomain={[-4, 4]} xTicks={[100, 200, 300, 400, 500]} yTicks={[[-4, '0.0001'], [-2, '0.01'], [0, '1'], [2, '100'], [4, '10,000']]} xLabel="Distance (m)" yLabel="W/m²">{(px, py) => <>
        {[[false, tone.truth, '7 4'], [true, tone.echo]].map(([turning, color, dash]) => <Curve key={color} points={samples(m => Math.log10(powerDensity(average, dishGain, m) * (turning ? share : 1)), 50, 500, 120)} px={px} py={py} tone={color} dash={dash} width={2.6} />)}<Guide d={`M${px(distance)} ${py(top)}V${py(-4)}`} /><Dots points={[[px(distance), py(top)]]} color={turns ? tone.echo : tone.truth} r={6.5} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['beam held still', tone.truth, 'dashed'], ['antenna turning', tone.echo]]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Transmitter"><Slider name="Pulse length" min={0.5} max={10} step={0.5} value={pulse} onChange={setPulse} format={inUnit('µs', 1)} /><Slider name="Pulse rate" min={200} max={2000} step={100} value={prf} onChange={setPrf} format={v => `${v.toLocaleString('en-GB')} Hz`} /></ControlGroup>
    <ControlGroup title="Place"><Slider name="Distance" min={50} max={500} step={10} value={distance} onChange={setDistance} format={inUnit('m')} /><ChipToggle label="Antenna turns" checked={turns} onChange={setTurns} /></ControlGroup>
    <Metrics items={[['Peak power', '1 MW'], ['Average power', show(average / 1000, 1, 'kW')], ['Average on the spot', text(density) + ' W/m²']]} />
  </Lab>;
}

export function DownburstLab() {
  const [age, setAge] = useState(1);
  const [strength, setStrength] = useState(7);
  const [then, now] = [burstCentre(0), burstCentre(age)];
  return <Lab caption="The storm moves along the approach path at 8 m/s, away from the radar at 0 km. Its outflow keeps the same strength. The radar shows the wind of its last scan until the next one. Wind that blows towards the radar is positive. The shape of the outflow is simplified.">
    <PlotStage formula="Along the approach path" status={`map is ${show((now - then) * 1000, 0, 'm')} behind`} tone={now - then > 1 ? 'danger' : 'primary'}><Drawing height={312} label={`The downdraft was at ${show(then, 1)} kilometres in the scan and is at ${show(now, 1)} now. The wind changes by ${2 * strength} metres per second.`}>{width => { const [l, w] = [54, width - 76]; const x = km => l + km * w / 7; return <>
      {[-0.12, 0.12].map(d => <Arrow key={d} x1={x(now + d)} y1={30} x2={x(now + d)} y2={62} color={tone.truth} width={3} />)}<Arrow x1={x(now) - 14} y1={76} x2={Math.max(8, x(now) - 14 - strength * 4)} y2={76} color={tone.echo} width={3.6} /><Arrow x1={x(now) + 14} y1={76} x2={Math.min(width - 6, x(now) + 14 + strength * 4)} y2={76} color={tone.echo} width={3.6} /><Mark x={x(now)} y={18}>falling air, now</Mark><Line d={`M${l} 86H${l + w}`} width={1.6} />
      <FigurePlot x={l} y={122} w={w} h={136} xDomain={[0, 7]} yDomain={[-22, 22]} xTicks={[0, 1, 2, 3, 4, 5, 6, 7]} yTicks={[[-20, '−20'], [0, '0'], [20, '20']]} xLabel="Distance from the radar (km)" yLabel="Closing wind (m/s)">{(px, py) => <>
        <Line d={`M${px(0)} ${py(0)}H${px(7)}`} width={1.2} color={c.grid} /><Curve points={samples(km => -burstWind(km, then, strength), 0, 7, 140)} px={px} py={py} tone={tone.fault} dash="7 4" width={2.4} /><Curve points={samples(km => -burstWind(km, now, strength), 0, 7, 140)} px={px} py={py} tone={tone.echo} width={2.8} /></>}</FigurePlot></>; }}</Drawing><Key><Legend items={[['wind now', tone.echo], ['last scan', tone.fault, 'dashed']]} /></Key></PlotStage>
    <ControlGroup title="Radar"><Slider name="Age of the scan" min={0} max={5} step={0.5} value={age} onChange={setAge} format={inUnit('min', 1)} /></ControlGroup>
    <ControlGroup title="Storm"><Slider name="Strength of the outflow" min={1} max={20} value={strength} onChange={setStrength} format={inUnit('m/s')} /></ControlGroup>
    <Metrics items={[['Movement since the scan', show((now - then) * 1000, 0, 'm')], ['Change of wind to cross', show(2 * strength, 0, 'm/s')], ['Between the two peaks', '2 km']]} />
  </Lab>;
}

export function ApproachLab() {
  const [offset, setOffset] = useState(1);
  const [speed, setSpeed] = useState(6);
  const [error, setError] = useState(0);
  const turn = radians(error);
  const real = closestApproach([3, offset], [-speed, 0]);
  const shown = closestApproach([3, offset], [-speed * Math.cos(turn), -speed * Math.sin(turn)]);
  const at = hours => Math.hypot(3 - speed * hours, offset);
  const nm = value => show(value, 2, 'NM');
  return <Lab caption="Everything is drawn as seen from the own ship, which stays in one place. Distances ahead are drawn at a larger scale than sideways distances. Both ships keep their course and speed. The direction error turns the motion that the display has worked out. A lesson about geometry, not a guide for steering.">
    <StagePair>
      <PlotStage formula="Relative motion" status={`display predicts ${nm(shown.distance)}`} tone={Math.abs(shown.distance - real.distance) > 0.15 ? 'danger' : 'primary'}><Drawing height={270} maxWidth={440} label={`The other ship passes at ${nm(real.distance)}. The display predicts ${nm(shown.distance)}.`}>{width => { const k = Math.min(94, (width - 40) / 4.2); const x = v => 20 + (v + 0.9) * k; const y = v => 132 - v * Math.min(k, 40); const end = 3.8 / Math.cos(turn); return <>
        <Guide d={`M${x(3)} ${y(offset)}H${x(-0.8)}`} color={tone.echo} dash="7 4" width={2.4} />{error !== 0 && <Guide d={`M${x(3)} ${y(offset)}L${x(3 - end * Math.cos(turn))} ${y(offset - end * Math.sin(turn))}`} color={tone.fault} width={2.4} />}
        {real.distance > 0.02 && <Line d={`M${x(0)} ${y(0)}V${y(offset)}`} color={tone.echo} width={3.4} />}<ShipTop x={x(0)} y={y(0)} s={0.8} heading={90} /><ShipTop x={x(3)} y={y(offset)} s={0.8} heading={-90} color={tone.echo} /><Mark x={x(0)} y={262}>own ship</Mark><Guide d={`M${x(0)} ${y(0) + 16}V244`} /><Mark x={width - 8} y={262} anchor="end">other ship, now</Mark><Guide d={`M${x(3)} ${y(offset) + 14}V244`} color={tone.clutter} /></>; }}</Drawing><Key><Legend items={[['real path', tone.echo, 'dashed'], ...error ? [['path on the display', tone.fault, 'dashed']] : []]} /></Key></PlotStage>
      <PlotStage formula="Distance over time" status={`nearest in ${show(real.time * 60, 0, 'min')}`}><Drawing height={270} maxWidth={440} label={`The distance falls to ${nm(real.distance)} after ${show(real.time * 60, 0)} minutes.`}>{width => <FigurePlot x={44} y={34} w={width - 66} h={184} xDomain={[0, 90]} yDomain={[0, 6]} xTicks={[0, 30, 60, 90]} yTicks={[0, 2, 4, 6]} xLabel="Time from now (min)" yLabel="Distance (NM)">{(px, py) => <>
        <Curve points={samples(min => at(min / 60), 0, 90, 180).filter(([, v]) => v <= 6)} px={px} py={py} tone={tone.echo} width={2.8} />{real.time * 60 <= 90 && <><Guide d={`M${px(real.time * 60)} ${py(0)}V${py(real.distance)}`} /><Dots points={[[px(real.time * 60), py(real.distance)]]} r={6.5} /></>}</>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Other ship"><Slider name="Sideways distance" min={-2} max={2} step={0.25} value={offset} onChange={setOffset} format={v => show(v, 2, 'NM')} /><Slider name="Closing speed" min={2} max={20} value={speed} onChange={setSpeed} format={inUnit('kt')} /></ControlGroup>
    <ControlGroup title="Display"><Slider name="Direction error" min={-10} max={10} value={error} onChange={setError} format={v => signed(v, 0, '°')} /></ControlGroup>
    <Metrics items={[['Real closest distance', nm(real.distance)], ['Predicted', nm(shown.distance)], ['Time to it', show(real.time * 60, 0, 'min')]]} />
  </Lab>;
}

export function TurnsLab() {
  const [velocity, setVelocity] = useState(5);
  const [slot, setSlot] = useState(50);
  const [corrected, setCorrected] = useState(false);
  const phases = channelPhases({ velocity, slot, corrected });
  const angles = seenAngles(phases);
  const angle = angles[0];
  const named = angles.map(value => angles.length > 1 ? signed(value, 1, '°') : show(value, 1, '°')).join(' or ');
  const limit = slotLimit(slot);
  const shown = phases.map(v => wrapInto(v, 180));
  const step = Math.abs(Math.abs(shown[7]) - 180) < 0.01 ? '±180°' : show(shown[7], 0, '°');
  return <Lab caption="Two transmitters take turns at 78 GHz and four antennas receive. Together they make eight virtual antennas, half a wavelength apart. The real car is always straight ahead, at 0°. The correction uses the speed that the radar itself measured. Above the clear limit that speed is wrong, and the correction can then make the angle worse. At some higher speeds the two errors cancel by chance.">
    <StagePair>
      <PlotStage formula="Phase on each virtual antenna" status={`step ${step}`}><Drawing height={262} maxWidth={440} label={`The second group of four antennas is ${step} ahead of the first.`}>{width => <FigurePlot x={58} y={34} w={width - 78} h={176} xDomain={[0.5, 8.5]} yDomain={[-190, 190]} xTicks={[1, 2, 3, 4, 5, 6, 7, 8]} yTicks={[[-180, '−180°'], [0, '0°'], [180, '180°']]} xLabel="Virtual antenna" yLabel="Phase">{(px, py) => <>
        <Guide d={`M${px(0.5)} ${py(0)}H${px(8.5)}`} color={tone.truth} width={2} />{shown.map((v, k) => k < 4 ? <circle key={k} cx={px(k + 1)} cy={py(v)} r="6" fill={tone.sent} /> : <rect key={k} x={px(k + 1) - 5.5} y={py(v) - 5.5} width="11" height="11" fill={tone.fault} />)}</>}</FigurePlot>}</Drawing><Key><Legend items={[['transmitter 1', tone.sent, 'dot'], ['transmitter 2', tone.fault, 'square'], ['should be', tone.truth, 'dashed']]} /></Key></PlotStage>
      <PlotStage formula="Where the radar sees the car" status={`at ${named}`} tone={Math.abs(angle) > 1 ? 'danger' : 'primary'}><Drawing height={262} maxWidth={440} label={`${angles.length > 1 ? 'Two directions are equally strong:' : 'The strongest direction is'} ${named}. The car is at 0°.`}>{width => <FigurePlot x={48} y={34} w={width - 68} h={176} xDomain={[-60, 60]} yDomain={[0, 1.05]} xTicks={[[-60, '−60°'], [-30, '−30°'], [0, '0°'], [30, '30°'], [60, '60°']]} yTicks={[[0, '0'], [1, '1']]} xLabel="Direction" yLabel="Echo">{(px, py) => <>
        <Curve points={samples(a => anglePower(phases, a), -60, 60, 300)} px={px} py={py} tone={tone.echo} width={2.8} /><Guide d={`M${px(0)} ${py(1.05)}V${py(0)}`} color={tone.truth} width={2.4} /><Dots points={angles.map(a => [px(a), py(anglePower(phases, a))])} r={6} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['echo by direction', tone.echo], ['real direction', tone.truth, 'dashed']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Car"><Slider name="Closing speed" min={0} max={30} value={velocity} onChange={setVelocity} format={inUnit('m/s')} /></ControlGroup>
    <ControlGroup title="Radar"><Slider name="Time between slots" min={10} max={80} step={5} value={slot} onChange={setSlot} format={inUnit('µs')} /><ChipToggle label="Correct for motion" checked={corrected} onChange={setCorrected} /></ControlGroup>
    <Metrics items={[['Phase between slots', show(slotPhase(velocity, slot), 0, '°')], ['Clear speed limit', `±${show(limit, 1, 'm/s')}`], ['Speed measured', show(wrapInto(velocity, limit), 1, 'm/s')]]} />
  </Lab>;
}

const seconds = chestTimes;
export function ChestLab() {
  const [movement, setMovement] = useState(0.75);
  const [wavelength, setWavelength] = useState(5);
  const [joined, setJoined] = useState(false);
  const swing = roundTripPhase(movement, wavelength);
  const phase = chestPhases(movement, wavelength);
  const jumps = phaseJumps(phase);
  let turns = 0;
  const whole = phase.map((v, k) => { if (k && v - phase[k - 1] > 180) turns -= 360; if (k && v - phase[k - 1] < -180) turns += 360; return (v + turns) * wavelength / 720; });
  const pieces = phase.reduce((list, v, k) => { if (k && Math.abs(v - phase[k - 1]) > 180) list.push([]); list.at(-1).push([seconds[k], v]); return list; }, [[]]);
  return <Lab caption="A person breathes once every 4 seconds and is otherwise still. The sensor measures 20 times a second. It can only report a phase between −180° and +180°. Joining works when the phase moves by less than half a turn between two measurements. Noise is left out. Not a medical measurement.">
    <StagePair>
      <PlotStage formula="Chest movement" status={joined ? 'recovered' : 'real'}><Drawing height={250} maxWidth={440} label={`The chest moves by ${show(movement, 2)} millimetres.`}>{width => <FigurePlot x={48} y={34} w={width - 70} h={162} xDomain={[0, 12]} yDomain={[-0.3, 5.3]} xTicks={[0, 4, 8, 12]} yTicks={[0, 2, 4]} xLabel="Time (s)" yLabel="Movement (mm)">{(px, py) => <>
        <Curve points={seconds.map(t => [t, chestAt(t, movement)])} px={px} py={py} tone={tone.truth} width={joined ? 5 : 2.6} />{joined && <Curve points={whole.map((v, k) => [seconds[k], v])} px={px} py={py} tone={tone.echo} dash="6 5" width={2.6} />}</>}</FigurePlot>}</Drawing><Key><Legend items={[['real', tone.truth], ...joined ? [['from the phase', tone.echo, 'dashed']] : []]} /></Key></PlotStage>
      <PlotStage formula="Phase reported" status={jumps ? `${jumps} jumps` : 'no jumps'} tone={jumps ? 'danger' : 'primary'}><Drawing height={250} maxWidth={440} label={`The phase swings by ${show(swing, 0)} degrees, with ${amount(jumps, 'jump')} in 12 seconds.`}>{width => <FigurePlot x={58} y={34} w={width - 80} h={162} xDomain={[0, 12]} yDomain={[-190, 190]} xTicks={[0, 4, 8, 12]} yTicks={[[-180, '−180°'], [0, '0°'], [180, '180°']]} xLabel="Time (s)" yLabel="Phase">{(px, py) => pieces.map((piece, k) => piece.length > 1 ? <Curve key={k} points={piece} px={px} py={py} tone={tone.echo} width={2.8} /> : <Dots key={k} points={piece.map(([t, v]) => [px(t), py(v)])} r={2} />)}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Person"><Slider name="Movement" min={0.25} max={5} step={0.25} value={movement} onChange={setMovement} format={inUnit('mm', 2)} /></ControlGroup>
    <ControlGroup title="Sensor"><Slider name="Wavelength" min={4} max={12} value={wavelength} onChange={setWavelength} format={inUnit('mm')} /><ChipToggle label="Join the jumps" checked={joined} onChange={setJoined} /></ControlGroup>
    <Metrics items={[['Phase swing', show(swing, 0, '°')], ['One whole turn', show(wavelength / 2, 1, 'mm')], ['Jumps in 12 s', String(jumps)]]} />
  </Lab>;
}
