import React, { useState } from 'react';
import { tidalStream } from './plant-models.js';
import { Arrow, c, ControlGroup, count, Curve, Drawing, FigurePlot, Ground, Lab, Legend, Mark, Metrics, percent, PlotStage, samples, Slider, StagePair, tone, usePlayhead, Playback, Water } from './LabParts.jsx';

/** Blade angle. The blades stay where they stopped while the current is too slow. */
function bladeAngle(site, day) {
  if (site.powerAt(day) > 0) return day * 1500 % 360;
  // Whole steps of 0.002 days, so every moment of one pause finds the same stopping point.
  let step = Math.floor(day * 500);
  while (step > 0 && site.powerAt(step / 500) === 0) step -= 1;
  return Math.max(0, step) * 3 % 360;
}

function Rotor({ site, day, diameterM }) {
  const speed = site.speedAt(day); const power = site.powerAt(day); const r = diameterM * 3.4;
  return <Drawing height={250} maxWidth={440} label={`The current is ${count(Math.abs(speed), 1)} metres per second and the rotor makes ${count(power)} kilowatts.`}>
    {width => { const x = width / 2; const length = Math.abs(speed) * 20; const way = Math.sign(speed); const angle = bladeAngle(site, day); return <>
      <Water x={6} y={26} w={width - 12} h={180} opacity={0.18} /><Ground y={206} x1={6} x2={width - 6} depth={8} /><path d={`M${x} 206V118`} stroke={tone.world} strokeWidth="7" />
      {[0, 120, 240].map(a => <path key={a} transform={`rotate(${a + angle} ${x} 118)`} d={`M${x - 4} 118L${x} ${118 - r}L${x + 5} 118Z`} fill={power > 0 ? tone.electric : tone.world} />)}<circle cx={x} cy="118" r="5" fill={c.ink} />
      {length > 3 && [70, 118, 166].map(y => [0.17, 0.83].map(at => <Arrow key={y + '-' + at} x1={width * at - way * length / 2} y1={y} x2={width * at + way * length / 2} y2={y} color={tone.flow} width={3} />))}<Mark x={x} y={236}>{power > 0 ? `${count(power)} kW` : 'too slow to turn'}</Mark><Mark x={14} y={18} anchor="start">{`${count(Math.abs(speed), 1)} m/s ${way >= 0 ? 'in' : 'out'}`}</Mark>
    </>; }}
  </Drawing>;
}

function Fortnight({ site, day, ratedKw, meanKw }) {
  return <Drawing height={250} maxWidth={440} label={`Power through fifteen days. The mean is ${count(meanKw)} kilowatts.`}>
    {width => <FigurePlot x={48} y={34} w={width - 66} h={160} xDomain={[0, 14.77]} yDomain={[0, 400]} xTicks={[0, 5, 10]} yTicks={[0, 200, 400]} xLabel="Days" yLabel="Power (kW)">{(px, py) => <>
      <Curve points={samples(site.powerAt, 0, 14.77, 1000)} px={px} py={py} tone={tone.electric} width={1.3} /><path d={`M${px(0)} ${py(ratedKw)}H${px(14.77)}`} stroke={tone.world} strokeWidth="1.8" strokeDasharray="4 4" /><path d={`M${px(0)} ${py(meanKw)}H${px(14.77)}`} stroke={tone.lost} strokeWidth="2.6" strokeDasharray="8 4" /><path d={`M${px(day)} ${py(0)}V${py(400)}`} stroke={c.ink} strokeWidth="1.8" /><circle cx={px(day)} cy={py(site.powerAt(day))} r="5.5" fill={tone.electric} />
    </>}</FigurePlot>}
  </Drawing>;
}

export default function TideLab() {
  const [springMps, setSpring] = useState(2.4);
  const [diameterM, setDiameter] = useState(14);
  const [ratedKw, setRated] = useState(250);
  const time = usePlayhead({ duration: 14.77, rate: 0.12, step: 1 / 24, initial: 0.02 });
  const site = tidalStream({ springMps, diameterM, ratedKw });
  return <Lab caption="The current flows in, stops, turns and flows out again about four times a day. A week after the strongest tides it reaches only half the speed. Energy still arrives at times that anyone can look up years ahead.">
    <StagePair>
      <PlotStage formula="under water"><Rotor {...{ site, diameterM }} day={time.time} /></PlotStage>
      <PlotStage formula="from strong to weak tides and back"><Fortnight {...{ site, ratedKw }} day={time.time} meanKw={site.meanKw} /></PlotStage>
    </StagePair>
    <Playback clock={time} stepLabel="Step 1 hour" readout={`day ${count(time.time, 1)}`} />
    <Legend items={[['Current', tone.flow], ['Power', tone.electric], ['Mean power', tone.lost], ['Rating', tone.world]]} />
    <ControlGroup title="Site and rotor">
      <Slider name="Strongest current" value={springMps} min={1.5} max={3.5} step={0.1} format={value => `${count(value, 1)} m/s`} onChange={setSpring} />
      <Slider name="Rotor diameter" value={diameterM} min={8} max={20} format={value => `${value} m`} onChange={setDiameter} />
      <Slider name="Generator rating" value={ratedKw} min={50} max={400} step={25} format={value => `${value} kW`} onChange={setRated} />
    </ControlGroup>
    <Metrics items={[['Mean power', `${count(site.meanKw)} kW`], ['Capacity factor', percent(site.meanKw / ratedKw, 1)], ['Time with no output', percent(site.stillShare)]]} />
  </Lab>;
}
