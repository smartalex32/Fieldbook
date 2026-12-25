import React, { useState } from 'react';
import { beamHeight, beamWidthKm, clearRangeKm, currentErrors, dbz, echoFade, melting, nyquist, rainAloft, rainFrom, soundSpeed, soundTemperature, stormCells, stormCore, tiltedReading, windClosing, windFromTilted, wrapSpeed } from './weather-models.js';
import { amount, Arrow, c, ChipToggle, ControlGroup, Curve, Dish, Dots, Drawing, FigurePlot, Guide, inside, inUnit, Key, Lab, Legend, Line, Mark, Metrics, Plane, PlotStage, radians, samples, Segmented, show, signed, Slider, spread, StagePair, tone } from './kit.jsx';

const cloudDrops = spread(190, 4).map((v, k) => [v, spread(190, 9)[k]]);
export function FillLab() {
  const [range, setRange] = useState(20);
  const [shower, setShower] = useState(5);
  const now = echoFade(range, shower);
  const beam = beamWidthKm(range);
  return <Lab caption="One radar with a beam 1° wide looks at an aircraft and at a shower at the same distance. The aircraft is drawn below the beam so that both can be seen. Heights are drawn much larger than distances. Both echoes are compared with what they were at 20 km, so both curves start at 0 dB there. Loss in the air is left out.">
    <StagePair>
      <PlotStage formula="Beam and shower" status={shower > beam ? 'rain fills the beam' : 'beam wider than the rain'}><Drawing height={260} maxWidth={440} label={`At ${range} kilometres the beam is ${show(beam, 2)} kilometres wide and the shower is ${amount(shower, 'kilometre')} wide.`}>{width => {
        const x = km => 28 + km * (width - 60) / 150; const half = km => beamWidthKm(km) * 14; const tall = shower * 14; const at = x(range); const mid = 106;
        return <><path d={`M${x(0)} ${mid}L${x(158)} ${mid - half(158)}V${mid + half(158)}Z`} fill={tone.sent} fillOpacity=".14" stroke={tone.sent} strokeWidth="1.4" />
          {cloudDrops.map(([u, v], k) => { const y = mid - tall + v * 2 * tall; const inBeam = Math.abs(y - mid) < half(range); return <circle key={k} cx={at - 13 + u * 26} cy={y} r={inBeam ? 2.6 : 1.7} fill={inBeam ? tone.echo : tone.clutter} fillOpacity={inBeam ? 1 : 0.6} />; })}
          <Guide d={`M${at} ${mid + tall + 4}V198`} color={tone.truth} /><Plane x={at} y={208} s={0.6} color={tone.truth} /><Mark x={at + (at < width / 2 ? 24 : -24)} y={213} anchor={at < width / 2 ? 'start' : 'end'}>aircraft</Mark><Dish x={18} y={mid + 24} s={0.65} />
          <Mark x={inside(at, width, 8)} y={18}>{`${range} km`}</Mark><Line d={`M${x(0)} 236H${x(150)}`} width={1.4} />{[0, 50, 100, 150].map(km => <Mark key={km} x={inside(x(km), width, 5)} y={254}>{km ? `${km} km` : '0'}</Mark>)}</>; }}</Drawing><Key><Legend items={[['drops in the beam', tone.echo, 'dot'], ['other drops', tone.clutter, 'dot']]} /></Key></PlotStage>
      <PlotStage formula="Echo compared with 20 km" status={`rain ${signed(now.rain, 0, 'dB')}`}><Drawing height={260} maxWidth={440} label={`Aircraft echo ${show(now.aircraft, 1)} decibels, rain echo ${show(now.rain, 1)} decibels.`}>{width => <FigurePlot x={54} y={32} w={width - 76} h={174} xDomain={[20, 150]} yDomain={[-40, 2]} xTicks={[20, 50, 100, 150]} yTicks={[-40, -20, 0]} xLabel="Distance (km)" yLabel="Echo (dB)">{(px, py) => <>
        <Curve points={samples(km => echoFade(km, shower).aircraft, 20, 150)} px={px} py={py} tone={tone.truth} dash="7 4" width={2.4} /><Curve points={samples(km => echoFade(km, shower).rain, 20, 150)} px={px} py={py} tone={tone.echo} width={2.8} />
        <Guide d={`M${px(range)} ${py(2)}V${py(-40)}`} /><Dots points={[[px(range), py(now.aircraft)]]} color={tone.truth} r={5.5} /><Dots points={[[px(range), py(now.rain)]]} r={5.5} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['aircraft', tone.truth, 'dashed'], ['rain', tone.echo]]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Scene"><Slider name="Distance" min={20} max={150} step={5} value={range} onChange={setRange} format={inUnit('km')} /><Slider name="Width of the shower" min={1} max={5} value={shower} onChange={setShower} format={inUnit('km')} /></ControlGroup>
    <Metrics items={[['Beam width', show(beam, 2, 'km')], ['Aircraft echo', signed(now.aircraft, 1, 'dB')], ['Rain echo', signed(now.rain, 1, 'dB')]]} />
  </Lab>;
}

const compass = [[0, 'N'], [90, 'E'], [180, 'S'], [270, 'W'], [360, 'N']];
const looks = [20, 40, 60, 80, 100, 120, 140].flatMap(km => Array.from({ length: 24 }, (_, k) => [km, k * 15]));
export function StormLab() {
  const [view, setView] = useState('velocity');
  const [wind, setWind] = useState(20);
  const [prf, setPrf] = useState(1000);
  const limit = nyquist(prf);
  const clear = clearRangeKm(prf);
  const read = bearing => { const real = windClosing(wind, 270, bearing); const shown = Math.abs(real) <= limit ? real : wrapSpeed(real, limit); return { real, shown, wrong: Math.abs(real) > limit }; };
  const folded = wind > limit;
  const cells = stormCells(clear);
  const strongest = Math.max(...cells.map(cell => cell.dbz));
  const core = cells.some(cell => cell.km === stormCore.km);
  const spoken = view === 'echo' ? core ? `Echo map with the strongest shower, ${show(strongest, 0)} dBZ, ${stormCore.km} kilometres to the north-west.` : `Echo map. The strongest shower is ${stormCore.km} kilometres away and out of the clear range. The strongest echo shown is ${show(strongest, 0)} dBZ.`
    : !wind ? 'Speed map. The air is still and every speed is zero.' : `Speed map. Drops close in the west and go away in the east.${folded ? ` Around due west and due east the speeds are shown wrongly: due west reads ${signed(read(270).shown, 1)} instead of ${signed(wind, 1)} metres per second.` : ''}`;
  return <Lab caption="The radar stands in the middle of steady rain with a few showers. The wind is the same everywhere and blows from the west. A positive speed means that the drops get closer. The wavelength is 10.7 cm. A dashed circle marks the greatest clear range when it lies inside the map, which reaches 150 km. Echoes from beyond the clear range would arrive late and be drawn too close, so they are left out.">
    <StagePair>
      <PlotStage formula="Map" status={view === 'velocity' ? folded ? 'some speeds are wrong' : 'all speeds are right' : core ? `strongest: ${show(strongest, 0)} dBZ` : 'strongest shower out of range'}><Drawing height={296} maxWidth={440} label={spoken}>{width => {
        const mid = [width / 2, 148]; const edge = Math.min(116, width / 2 - 24); const k = edge / 150; const p = (km, b) => [mid[0] + km * k * Math.sin(radians(b)), mid[1] - km * k * Math.cos(radians(b))];
        return <><circle cx={mid[0]} cy={mid[1]} r={edge} fill={c.plot} stroke={c.grid} strokeWidth="1.4" />{clear <= 150 && <circle cx={mid[0]} cy={mid[1]} r={clear * k} fill="none" stroke={tone.sent} strokeWidth="2" strokeDasharray="6 4" />}
          {view === 'echo' && cells.map(({ km, bearing, from, to, dbz: z }) => { const arc = (r, turn) => `A${r * k} ${r * k} 0 0 ${turn} `; return <path key={km + ',' + bearing} d={`M${p(from, bearing - 3.75)}L${p(to, bearing - 3.75)}${arc(to, 1)}${p(to, bearing + 3.75)}L${p(from, bearing + 3.75)}${arc(from, 0)}${p(from, bearing - 3.75)}Z`} fill={tone.echo} fillOpacity={0.12 + 0.88 * ((z - 22) / 33) ** 1.3} />; })}
          {view === 'velocity' && looks.filter(([km]) => km <= clear).map(([km, b]) => { const [x, y] = p(km, b); const { shown, wrong } = read(b);
            if (Math.abs(shown) < 0.05) return <circle key={km + ',' + b} cx={x} cy={y} r="1.6" fill={tone.clutter} />; const r = 1.4 + Math.abs(shown) / 8; const color = wrong ? tone.fault : shown > 0 ? tone.echo : tone.truth; return <circle key={km + ',' + b} cx={x} cy={y} r={r} fill={shown > 0 ? color : c.plot} stroke={color} strokeWidth="1.8" />; })}
          <circle cx={mid[0]} cy={mid[1]} r="4" fill={c.ink} /><Mark x={mid[0]} y={20}>N</Mark><Mark x={mid[0]} y={288}>S</Mark><Mark x={mid[0] - edge - 12} y={153}>W</Mark><Mark x={mid[0] + edge + 12} y={153}>E</Mark></>; }}</Drawing><Key><Legend items={view === 'echo' ? [['fuller colour: stronger echo', tone.echo, 'band']] : [...wind ? [['closing', tone.echo, 'dot'], ['going away', tone.truth, 'open']] : [], ['no motion along the view', tone.clutter, 'dot'], ...folded ? [['red: wrong speed, filled or open as above', tone.fault, 'dot']] : []]} /></Key></PlotStage>
      <PlotStage formula="Speed all around" status={`limit ±${show(limit, 1, 'm/s')}`}><Drawing height={296} maxWidth={440} label={`Closing speed against direction. The real curve reaches ${amount(wind, 'metre')} per second in the west, and the radar can show up to ${show(limit, 1)}.`}>{width => <FigurePlot x={54} y={34} w={width - 76} h={208} xDomain={[0, 360]} yDomain={[-55, 55]} xTicks={compass} yTicks={[[-50, '−50'], [-25, '−25'], [0, '0'], [25, '25'], [50, '50']]} xLabel="Direction of view" yLabel="Closing speed (m/s)">{(px, py) => <>
        <Guide d={`M${px(0)} ${py(limit)}H${px(360)}M${px(0)} ${py(-limit)}H${px(360)}`} color={tone.sent} width={2} /><Curve points={samples(b => read(b).real, 0, 360, 120)} px={px} py={py} tone={tone.truth} width={2} dash="6 4" />
        {Array.from({ length: 73 }, (_, i) => i * 5).map(b => { const { shown, wrong } = read(b); return <circle key={b} cx={px(b)} cy={py(shown)} r="2.8" fill={wrong ? tone.fault : tone.echo} />; })}</>}</FigurePlot>}</Drawing><Key><Legend items={[['real', tone.truth, 'dashed'], ['shown', tone.echo, 'dot'], ...folded ? [['shown wrong', tone.fault, 'dot']] : [], ['limit', tone.sent, 'dashed']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Weather"><Slider name="Wind speed" min={0} max={50} step={5} value={wind} onChange={setWind} format={inUnit('m/s')} /></ControlGroup>
    <ControlGroup title="Radar"><Slider name="Pulse rate" min={500} max={2000} step={100} value={prf} onChange={setPrf} format={v => `${v.toLocaleString('en-GB')} Hz`} /><Segmented label="Show on the map" value={view} options={[['velocity', 'Velocity'], ['echo', 'Reflectivity']]} onChange={setView} /></ControlGroup>
    <Metrics items={[['Greatest clear speed', show(limit, 1, 'm/s')], ['Greatest clear range', show(clear, 0, 'km')], ['Shown due west', signed(read(270).shown, 1, 'm/s')]]} />
  </Lab>;
}

export function ProfilerLab() {
  const [wind, setWind] = useState(7);
  const [rising, setRising] = useState(0.2);
  const [upright, setUpright] = useState(true);
  const reading = tiltedReading(wind, rising);
  const estimate = windFromTilted(reading, upright ? rising : 0);
  const scale = [-15, 25];
  return <Lab caption="One beam is tilted 15° from upright and another points straight up. Each beam measures only the motion along itself, positive away from the radar. Both sample the same steady air. The arrow for the reading is drawn twice as long, and the arrow for vertical motion ten times as long, as a wind arrow of the same speed.">
    <StagePair>
      <PlotStage formula="Two beams" status={`tilted reading ${show(reading, 1, 'm/s')}`}><Drawing height={264} maxWidth={440} label={`Wind of ${amount(wind, 'metre')} per second and vertical motion of ${show(rising, 1)}. The tilted beam reads ${show(reading, 1)}.`}>{width => {
        const at = [width / 2 - 20, 226]; const p = (deg, r) => [at[0] + r * Math.sin(radians(deg)), at[1] - r * Math.cos(radians(deg))]; const hit = p(15, 120); const len = reading * 8.4; const tip = [hit[0] + len * Math.sin(radians(15)), hit[1] - len * Math.cos(radians(15))];
        const beam = (deg, on) => <path d={`M${at}L${p(deg - 2.6, 196)}L${p(deg + 2.6, 196)}Z`} fill={on ? tone.sent : tone.clutter} fillOpacity={on ? 0.3 : 0.12} stroke={on ? tone.sent : tone.clutter} strokeWidth="1.4" strokeDasharray={on ? undefined : '4 4'} />;
        return <><Line d={`M8 228H${width - 8}`} width={1.6} /><rect x={at[0] - 18} y="218" width="36" height="10" fill={tone.frame} />{beam(0, upright)}{beam(15, true)}
          {wind > 0 && <Arrow x1={16} y1={40} x2={16 + wind * 4.2} y2={40} color={tone.truth} width={3.4} />}<Mark x={16} y={24} anchor="start">wind</Mark>
          {Math.abs(rising) > 0.04 && <Arrow x1={at[0] - 54} y1={148 + rising * 21} x2={at[0] - 54} y2={148 - rising * 21} color={tone.truth} width={3.4} />}<Mark x={at[0] - 62} y={153} anchor="end">{rising < -0.04 ? 'sinking' : rising > 0.04 ? 'rising' : 'level'}</Mark>
          {Math.abs(len) > 5 && <Arrow x1={hit[0]} y1={hit[1]} x2={tip[0]} y2={tip[1]} color={tone.echo} width={4.6} head={10} />}<Mark x={hit[0] + 26} y={hit[1] + 6} anchor="start">reading</Mark><Mark x={at[0]} y={250}>radar</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="Wind worked out" status={`error ${signed(estimate - wind, 1, 'm/s')}`} tone={Math.abs(estimate - wind) > 0.5 ? 'danger' : 'primary'}><Drawing height={264} maxWidth={440} label={`The estimate is ${show(estimate, 1)} metres per second and the wind is ${wind}.`}>{width => <FigurePlot x={54} y={34} w={width - 76} h={176} xDomain={[-2, 2]} yDomain={scale} xTicks={[[-2, '−2'], [-1, '−1'], [0, '0'], [1, '1'], [2, '2']]} yTicks={[[-10, '−10'], [0, '0'], [10, '10'], [20, '20']]} xLabel="Vertical motion (m/s)" yLabel="Wind (m/s)">{(px, py) => <>
        <Curve points={samples(w => windFromTilted(tiltedReading(wind, w), 0), -2, 2, 160).filter(([, v]) => v >= scale[0] && v <= scale[1])} px={px} py={py} tone={tone.fault} dash="3 4" width={2.4} /><Curve points={[[-2, wind], [2, wind]]} px={px} py={py} tone={tone.truth} width={2.4} dash="8 4" /><Dots points={[[px(rising), py(estimate)]]} r={6.5} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['real wind', tone.truth, 'dashed'], ['tilted beam alone', tone.fault, 'dotted'], ['estimate', tone.echo, 'dot']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Air"><Slider name="Wind" min={0} max={15} value={wind} onChange={setWind} format={inUnit('m/s')} /><Slider name="Vertical motion" min={-2} max={2} step={0.1} value={rising} onChange={v => setRising(Math.round(v * 10) / 10)} format={v => signed(v, 1, 'm/s')} /></ControlGroup>
    <ControlGroup title="Processing"><ChipToggle label="Use the vertical beam" checked={upright} onChange={setUpright} /></ControlGroup>
    <Metrics items={[['Tilted reading', show(reading, 1, 'm/s')], ['Estimated wind', show(estimate, 1, 'm/s')], ['Real wind', show(wind, 1, 'm/s')]]} />
  </Lab>;
}

const rules = { typical: [200, 1.6], tropical: [250, 1.2] };
export function RainLab() {
  const [range, setRange] = useState(60);
  const [rule, setRule] = useState('typical');
  const aloft = rainAloft(10, range);
  const rate = km => rainFrom(rainAloft(10, km).z, ...rules[rule]);
  const estimate = rate(range);
  return <Lab caption="The same rain, 10 mm/h, falls on every town. The lowest beam has a tilt of 0.5° and climbs as the ground curves away. Snow melts between 2.6 and 3.2 km. This model makes the echo 8 dB stronger there and 8 dB weaker above. Real changes differ from storm to storm. The scale for the rain is stretched: each step is ten times the one before.">
    <StagePair>
      <PlotStage formula="What the beam meets" status={aloft.layer}><Drawing height={264} maxWidth={440} label={`At ${range} kilometres the beam is ${show(aloft.height, 1)} kilometres up, in ${aloft.layer}.`}>{width => {
        const x = km => 40 + km * (width - 58) / 220; const y = h => 214 - h * 36; const [l, r] = [x(0), x(220)];
        return <><rect x={l} y={y(5.2)} width={r - l} height={y(melting.to) - y(5.2)} fill={tone.truth} fillOpacity=".08" /><rect x={l} y={y(melting.to)} width={r - l} height={y(melting.from) - y(melting.to)} fill={tone.fault} fillOpacity=".2" /><rect x={l} y={y(melting.from)} width={r - l} height={y(0) - y(melting.from)} fill={tone.echo} fillOpacity=".12" />
          <Mark x={l + 6} y={y(4.4)} anchor="start">snow</Mark><Mark x={l + 6} y={y(2.9) + 5} anchor="start">melting</Mark><Mark x={l + 6} y={y(1.6) + 5} anchor="start">rain</Mark>
          <Line d={'M' + samples(km => beamHeight(km, 0.5), 0, 220, 60).map(([km, h]) => `${x(km).toFixed(1)} ${y(h).toFixed(1)}`).join('L')} color={tone.sent} width={3} /><Guide d={`M${x(range)} ${y(0)}V${y(aloft.height)}`} color={c.ink} /><Dots points={[[x(range), y(aloft.height)]]} r={6.5} />
          <Line d={`M${l} ${y(0)}H${r}`} /><path d={`M${x(range) - 7} ${y(0)}v-8l7 -6l7 6v8Z`} fill={tone.frame} />{[0, 2, 4].map(h => <Mark key={h} x={l - 7} y={y(h) + 5} anchor="end">{h}</Mark>)}<Mark x={6} y={18} anchor="start">Height (km)</Mark>{[0, 100, 200].map(km => <Mark key={km} x={x(km)} y={234}>{km}</Mark>)}<Mark x={(l + r) / 2} y={256}>Distance (km)</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="Rain worked out for the ground" status={`${show(estimate, 1, 'mm/h')}`} tone={estimate > 15 || estimate < 7 ? 'danger' : 'primary'}><Drawing height={264} maxWidth={440} label={`Estimated ${show(estimate, 1)} millimetres an hour, while 10 fall.`}>{width => <FigurePlot x={54} y={34} w={width - 76} h={176} xDomain={[0, 220]} yDomain={[0, 2]} xTicks={[0, 100, 200]} yTicks={[[0, '1'], [1, '10'], [2, '100']]} xLabel="Distance (km)" yLabel="Rain (mm/h)">{(px, py) => <>
        <Curve points={[[0, 1], [220, 1]]} px={px} py={py} tone={tone.truth} width={2.4} dash="8 4" /><Curve points={samples(km => Math.log10(rate(km)), 1, 220, 440)} px={px} py={py} tone={tone.echo} width={2.8} /><Dots points={[[px(range), py(Math.log10(estimate))]]} r={6.5} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['real rain', tone.truth, 'dashed'], ['radar estimate', tone.echo]]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Town"><Slider name="Distance to the town" min={10} max={220} step={10} value={range} onChange={setRange} format={inUnit('km')} /></ControlGroup>
    <ControlGroup title="Processing"><Segmented label="Rain rule" value={rule} options={[['typical', 'Typical rain'], ['tropical', 'Tropical rain']]} onChange={setRule} /></ControlGroup>
    <Metrics items={[['Height of the beam', show(aloft.height, 1, 'km')], ['Echo', show(dbz(aloft.z), 0, 'dBZ')], ['Estimate against real', '×' + show(estimate / 10, 1)]]} />
  </Lab>;
}

export function CurrentLab() {
  const [angle, setAngle] = useState(35);
  const each = 5;
  const { along, across } = currentErrors(angle, each);
  const worst = Math.max(along, across);
  return <Lab caption="Two stations look at the same patch of sea. Each one measures only the current along its own view, with a typical error of 5 cm/s. The ellipse shows the typical error of the combined current in every direction, so a long ellipse means poor knowledge along its length.">
    <StagePair>
      <PlotStage formula="Seen from above" status={Math.abs(angle - 90) < 5 ? 'a circle' : across > along ? 'poor from side to side' : 'poor up and down'}><Drawing height={308} maxWidth={440} label={`Views ${angle} degrees apart. The error is ${show(across, 1)} from side to side and ${show(along, 1)} up and down, in centimetres per second.`}>{width => {
        const r = Math.min(124, width / 2 - 22); const at = [width / 2, 152]; const half = radians(angle / 2); const posts = [-1, 1].map(side => [at[0] + side * r * Math.sin(half), at[1] + r * Math.cos(half)]);
        return <><rect width={width} height="308" fill={tone.truth} fillOpacity=".07" />{posts.map(([x, y], k) => <g key={k}><path d={`M${at}L${x} ${y}`} stroke={tone.sent} strokeWidth="2.2" strokeDasharray="6 4" /><path d={`M${x} ${y - 9}l9 16h-18Z`} fill={tone.sent} stroke={c.plot} strokeWidth="1.2" /></g>)}
          <ellipse cx={at[0]} cy={at[1]} rx={across * 1.6} ry={along * 1.6} fill={tone.echo} fillOpacity=".28" stroke={tone.echo} strokeWidth="2.4" /><circle cx={at[0]} cy={at[1]} r="2.5" fill={c.ink} /><Line d="M14 22H30M14 18V26M30 18V26" color={c.ink} width={1.6} /><Mark x={38} y={27} anchor="start">10 cm/s</Mark></>; }}</Drawing><Key><Legend items={[['station', tone.sent, 'triangle'], ['its view', tone.sent, 'dashed'], ['error', tone.echo, 'band']]} /></Key></PlotStage>
      <PlotStage formula="Error in the worst direction" status={show(worst, 1, 'cm/s')} tone={worst > 15 ? 'danger' : 'primary'}><Drawing height={308} maxWidth={440} label={`The worst error is ${show(worst, 1)} centimetres per second at ${angle} degrees. It is smallest at 90 degrees.`}>{width => <FigurePlot x={54} y={34} w={width - 76} h={220} xDomain={[0, 180]} yDomain={[0, 85]} xTicks={[[0, '0°'], [90, '90°'], [180, '180°']]} yTicks={[0, 20, 40, 60, 80]} xLabel="Angle between the views" yLabel="Error (cm/s)">{(px, py) => <>
        <Curve points={samples(a => Math.max(...Object.values(currentErrors(a, each))), 5, 175, 240)} px={px} py={py} tone={tone.echo} width={2.8} /><Guide d={`M${px(0)} ${py(each)}H${px(180)}`} color={tone.truth} width={2.2} /><Dots points={[[px(angle), py(worst)]]} r={6.5} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['combined', tone.echo], ['one station', tone.truth, 'dashed']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Stations"><Slider name="Angle between the views" min={5} max={175} step={5} value={angle} onChange={setAngle} format={inUnit('°')} /></ControlGroup>
    <Metrics items={[['Error side to side', show(across, 1, 'cm/s')], ['Error up and down', show(along, 1, 'cm/s')]]} />
  </Lab>;
}

export function SoundLab() {
  const [air, setAir] = useState(10);
  const [lift, setLift] = useState(1);
  const [corrected, setCorrected] = useState(false);
  const own = soundSpeed(air);
  const seen = own + lift;
  const reported = soundTemperature(seen - (corrected ? lift : 0));
  const error = reported - air;
  return <Lab caption="A loudspeaker sends sound straight up and the radar measures how fast it rises. The radar turns that speed into a temperature. Rising air carries the sound along and sinking air holds it back. The wind arrow is drawn about 70 times longer than the sound arrow for the same speed. The temperature scale moves with the air temperature, so that the real value stays in the middle.">
    <StagePair>
      <PlotStage formula="Sound on its way up" status={`radar sees ${show(seen, 1, 'm/s')}`}><Drawing height={264} maxWidth={440} label={`Sound moves at ${show(own, 1)} metres per second through the air. The air itself moves at ${show(lift, 1)}. The radar sees ${show(seen, 1)}.`}>{width => { const x = width * 0.36; const v = width * 0.74; return <>
        <Line d={`M8 224H${width - 8}`} width={1.6} />{Array.from({ length: 7 }, (_, k) => <path key={k} d={`M${x - 46} ${200 - k * 25}Q${x} ${184 - k * 25} ${x + 46} ${200 - k * 25}`} fill="none" stroke={tone.truth} strokeWidth="3" strokeOpacity={0.9 - k * 0.09} />)}<path d={`M${x - 9} 224v-8h18v8l9 -20h-36Z`} fill={tone.frame} /><Mark x={x} y={246}>loudspeaker</Mark>
        <Arrow x1={x} y1={196} x2={x} y2={76} color={tone.echo} width={3.4} /><Mark x={x} y={20}>sound</Mark>{Math.abs(lift) > 0.04 && <Arrow x1={v} y1={126} x2={v} y2={126 - lift * 26} color={tone.fault} width={5} head={11} />}<Mark x={v} y={20}>air</Mark><Mark x={v} y={246}>{lift > 0.04 ? 'rising' : lift < -0.04 ? 'sinking' : 'still'}</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="Temperature reported" status={`error ${signed(error, 1, '°C')}`} tone={Math.abs(error) > 0.5 ? 'danger' : 'primary'}><Drawing height={264} maxWidth={440} label={`The radar reports ${show(reported, 1)} degrees Celsius and the air is at ${air}.`}>{width => <FigurePlot x={54} y={34} w={width - 76} h={176} xDomain={[-3.4, 3.4]} yDomain={[air - 8, air + 8]} xTicks={[[-3, '−3'], [0, '0'], [3, '3']]} yTicks={[-5, 0, 5].map(d => [air + d, show(air + d, 0)])} xLabel="Vertical wind (m/s)" yLabel="Temperature (°C)">{(px, py) => <>
        <Curve points={[[-3, air], [3, air]]} px={px} py={py} tone={tone.truth} width={2.4} dash="8 4" /><Curve points={samples(w => soundTemperature(own + w), -3, 3, 40)} px={px} py={py} tone={tone.fault} width={2.4} dash="3 4" /><Dots points={[[px(lift), py(reported)]]} r={6.5} /></>}</FigurePlot>}</Drawing><Key><Legend items={[['real', tone.truth, 'dashed'], ['wind left in', tone.fault, 'dotted'], ['reported', tone.echo, 'dot']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Air"><Slider name="Air temperature" min={-20} max={30} step={5} value={air} onChange={setAir} format={inUnit('°C')} /><Slider name="Vertical wind" min={-3} max={3} step={0.5} value={lift} onChange={setLift} format={v => signed(v, 1, 'm/s')} /></ControlGroup>
    <ControlGroup title="Processing"><ChipToggle label="Take the wind away" checked={corrected} onChange={setCorrected} /></ControlGroup>
    <Metrics items={[['Speed seen', show(seen, 1, 'm/s')], ['Reported', show(reported, 1, '°C')], ['Error', signed(error, 1, '°C')]]} />
  </Lab>;
}
