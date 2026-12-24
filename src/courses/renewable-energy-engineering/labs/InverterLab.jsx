import React, { useState } from 'react';
import { arrayDay } from './plant-models.js';
import { Box, c, clock, ControlGroup, count, Curve, dayTicks, Drawing, FigurePlot, FlowBand, Lab, Legend, Mark, Metrics, Note, percent, PlotStage, samples, Segmented, Slider, StagePair, SolarPanel, tone } from './LabParts.jsx';

const size = kw => Math.max(2, kw * 5);

function Chain({ day, inputs, hour }) {
  const dc = day.dcAt(hour);
  const ac = day.acAt(hour);
  const cut = dc * 0.96 - ac;
  return <Drawing height={250} maxWidth={440} label={`At ${clock(hour)} the panels could give ${count(dc, 1)} kilowatts and the meter receives ${count(ac, 1)}.`}>
    {width => { const mid = width / 2; const y = 132; return <>
      {Array.from({ length: 4 }, (_, k) => <SolarPanel key={k} x={38} y={64 + k * 40} length={46} tilt={24} />)}<Note x={38} y={30}>{`${inputs.panelKw} kW`}</Note>
      {dc > 0.02 && <FlowBand x1={68} y1={y} x2={mid - 36} y2={y} size={size(dc)} tone={tone.sun} />}<Mark x={(mid + 32) / 2 - 2} y={y - size(dc) / 2 - 12}>{`${count(dc, 1)} DC`}</Mark>
      <Box x={mid - 34} y={y - 34} w={76} h={68} lines={['inverter', `max ${inputs.inverterKw}`]} tone={cut > 0.01 ? tone.lost : tone.world} strong={cut > 0.01} size={13} />
      {ac > 0.02 && <FlowBand x1={mid + 46} y1={y} x2={width - 10} y2={y} size={size(ac)} tone={tone.electric} />}<Mark x={(mid + 36 + width) / 2} y={y - size(ac) / 2 - 12}>{`${count(ac, 1)} AC`}</Mark>
      <Mark x={mid + 4} y={228} color={cut > 0.01 ? tone.lost : c.ink}>{cut > 0.01 ? `${count(cut, 1)} kW cannot pass` : dc > 0.02 ? 'everything fits' : 'no sun'}</Mark>
    </>; }}
  </Drawing>;
}

function Day({ day, inputs, hour }) {
  const wanted = h => day.dcAt(h) * 0.96;
  return <Drawing height={250} maxWidth={440} label={`Over the day ${count(day.deliveredKwh, 1)} kilowatt-hours are delivered and ${count(day.clippedKwh, 1)} are cut off.`}>
    {width => <FigurePlot x={42} y={34} w={width - 60} h={160} xDomain={[0, 24]} yDomain={[0, 12]} xTicks={dayTicks} yTicks={[0, 4, 8, 12]} xLabel="Hour of the day" yLabel="AC power (kW)">{(px, py) => <>
      <path d={'M' + samples(wanted, 6, 18, 90).map(([a, b]) => `${px(a)} ${py(b)}`).join('L') + 'Z'} fill={tone.lost} fillOpacity=".32" /><path d={'M' + samples(day.acAt, 6, 18, 120).map(([a, b]) => `${px(a)} ${py(b)}`).join('L') + 'Z'} fill={c.plot} /><path d={'M' + samples(day.acAt, 6, 18, 120).map(([a, b]) => `${px(a)} ${py(b)}`).join('L') + 'Z'} fill={tone.electric} fillOpacity=".34" />
      <Curve points={samples(day.acAt, 0, 24, 240)} px={px} py={py} tone={tone.electric} width={3} /><path d={`M${px(0)} ${py(inputs.inverterKw)}H${px(24)}`} stroke={tone.lost} strokeWidth="2" strokeDasharray="6 4" /><path d={`M${px(hour)} ${py(0)}V${py(12)}`} stroke={c.ink} strokeWidth="1.5" strokeDasharray="4 3" /><circle cx={px(hour)} cy={py(day.acAt(hour))} r="6" fill={tone.electric} />
    </>}</FigurePlot>}
  </Drawing>;
}

export default function InverterLab() {
  const [panelKw, setPanel] = useState(8);
  const [inverterKw, setInverter] = useState(5);
  const [sky, setSky] = useState(1);
  const [hour, setHour] = useState(12);
  const inputs = { panelKw, inverterKw, sky };
  const day = arrayDay(inputs);
  return <Lab caption="The panels feed the inverter, and the inverter feeds the meter. When the panels offer more than the inverter can pass, the top of the day is cut off. The dashed line in the chart is the inverter’s rating.">
    <StagePair>
      <PlotStage formula={clock(hour)}><Chain {...{ day, inputs, hour }} /></PlotStage>
      <PlotStage formula="the whole day"><Day {...{ day, inputs, hour }} /></PlotStage>
    </StagePair>
    <Legend items={[['From the panels', tone.sun], ['Delivered', tone.electric], ['Cut off', tone.lost]]} />
    <ControlGroup title="Plant and sky">
      <Slider name="Time of day" value={hour} min={5} max={19} step={0.5} format={clock} onChange={setHour} />
      <Slider name="Panel rating" value={panelKw} min={2} max={12} format={value => `${value} kW DC`} onChange={setPanel} />
      <Slider name="Inverter rating" value={inverterKw} min={2} max={12} format={value => `${value} kW AC`} onChange={setInverter} />
      <Segmented label="Sky" value={sky} onChange={setSky} options={[[1, 'Clear'], [0.6, 'Hazy'], [0.25, 'Overcast']]} />
    </ControlGroup>
    <Metrics items={[['Delivered in the day', `${count(day.deliveredKwh, 1)} kWh`], ['Cut off', `${count(day.clippedKwh, 1)} kWh`], ['Share cut off', percent(day.clippedKwh / day.possibleKwh, 1)]]} />
  </Lab>;
}
