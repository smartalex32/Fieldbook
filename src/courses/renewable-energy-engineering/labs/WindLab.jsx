import React, { useState } from 'react';
import { turbine, windPower } from './models.js';
import { Arrow, c, ControlGroup, count, Curve, Drawing, FigurePlot, Ground, Lab, Legend, Mark, Metrics, Playback, PlotStage, samples, Slider, StagePair, tone, usePlayhead, WindTurbine } from './LabParts.jsx';

const state = speed => speed < turbine.cutInMps ? 'too calm: waiting' : speed >= turbine.cutOutMps ? 'too strong: stopped' : speed >= turbine.ratedMps ? 'full power, blades spill wind' : 'catching all it can';

function Machine({ speed, turn }) {
  const running = speed >= turbine.cutInMps && speed < turbine.cutOutMps;
  return <Drawing height={256} maxWidth={440} label={`A turbine in wind of ${speed} metres per second. It is ${state(speed)}.`}>
    {width => <>
      <Ground y={206} x1={6} x2={width - 6} /><WindTurbine x={width * 0.64} y={206} h={116} r={78} turn={running ? turn : 20} tone={running ? tone.electric : tone.world} />
      {speed > 0 && [46, 90, 134].map(y => <Arrow key={y} x1={14} y1={y} x2={14 + 12 + speed * 2.3} y2={y} color={tone.flow} width={1.6 + speed * 0.09} />)}<Mark x={14} y={26} anchor="start">{speed > 0 ? `${count(speed, 1)} m/s` : 'no wind'}</Mark><Mark x={width / 2} y={234}>{state(speed)}</Mark>
    </>}
  </Drawing>;
}

function Powers({ speed }) {
  const now = windPower(speed);
  return <Drawing height={256} maxWidth={440} label={`The wind through the rotor carries ${count(now.incidentKw)} kilowatts. The ideal limit is ${count(now.betzKw)} and the meter shows ${count(now.electricalKw)}.`}>
    {width => <FigurePlot x={58} y={34} w={width - 76} h={166} xDomain={[0, 30]} yDomain={[0, 2500]} xTicks={[0, 10, 20, 30]} yTicks={[[0, '0'], [1000, '1,000'], [2000, '2,000']]} xLabel="Wind speed (m/s)" yLabel="Power (kW)">{(px, py) => {
      const upTo = key => samples(v => windPower(v)[key], 0, 30, 300).filter(([, p]) => p <= 2500);
      return <><Curve points={upTo('incidentKw')} px={px} py={py} tone={tone.flow} width={2.6} dash="3 4" /><Curve points={upTo('betzKw')} px={px} py={py} tone={tone.stored} width={2.6} dash="8 4" /><Curve points={[...samples(v => windPower(v).electricalKw, 0, 24.99, 200), [25, 0], [30, 0]]} px={px} py={py} tone={tone.electric} width={3.4} />
        <path d={`M${px(speed)} ${py(0)}V${py(now.betzKw > 2500 ? 1300 : 2500)}`} stroke={c.ink} strokeWidth="1.5" strokeDasharray="4 3" />{[['incidentKw', tone.flow], ['betzKw', tone.stored], ['electricalKw', tone.electric]].map(([key, color]) => now[key] <= 2500 && <circle key={key} cx={px(speed)} cy={py(now[key])} r="5.5" fill={color} />)}
        {now.incidentKw > 2500 && <><Mark x={px(22)} y={py(1800)}>{now.betzKw > 2500 ? 'two curves' : 'dotted curve'}</Mark><Mark x={px(22)} y={py(1800) + 17}>off the chart</Mark></>}</>;
    }}</FigurePlot>}
  </Drawing>;
}

export default function WindLab() {
  const [speed, setSpeed] = useState(12);
  const wheel = usePlayhead({ duration: 12, step: 0.25, initial: 0, loop: true });
  const now = windPower(speed);
  return <Lab caption="The rotor is 50 m across. The dotted curve is all the energy in the air that meets the rotor. The dashed curve is the most that an ideal rotor could take. The solid curve is what this turbine delivers. The playback only turns the blades.">
    <StagePair>
      <PlotStage formula="the turbine"><Machine speed={speed} turn={20 + wheel.time * Math.min(speed, turbine.ratedMps) * 15} /></PlotStage>
      <PlotStage formula="three power curves"><Powers speed={speed} /></PlotStage>
    </StagePair>
    <Playback clock={wheel} stepLabel="Turn the blades a little" readout={state(speed)} />
    <Legend items={[['In the wind', tone.flow], ['Ideal limit', tone.stored], ['Delivered', tone.electric]]} />
    <ControlGroup title="Weather"><Slider name="Wind speed" value={speed} min={0} max={30} step={0.5} format={value => `${count(value, 1)} m/s`} onChange={setSpeed} /></ControlGroup>
    <Metrics items={[['Power in the wind', `${count(now.incidentKw)} kW`], ['Ideal extraction limit', `${count(now.betzKw)} kW`], ['Electrical power', `${count(now.electricalKw, 1)} kW`]]} />
  </Lab>;
}
