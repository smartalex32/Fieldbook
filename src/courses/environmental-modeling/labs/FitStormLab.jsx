import React, { useState } from 'react';
import { compareStorm, gaugeRecords } from './system-models.js';
import { c, ChipToggle, ControlGroup, count, Curve, Drawing, FigurePlot, Lab, Legend, Mark, Metrics, PlotStage, signed, Slider, StagePair, tone } from './LabParts.jsx';

function Storm({ result, hidden, name }) {
  return <Drawing height={250} maxWidth={440} label={hidden ? `${name}. The gauge record is still hidden.` : `${name}. The modelled peak differs from the gauge by ${count(result.peakError * 100)}%.`}>
    {width => <FigurePlot x={36} y={34} w={width - 54} h={160} xDomain={[0, 24]} yDomain={[0, 9]} xTicks={[0, 6, 12, 18, 24]} yTicks={[0, 4, 8]} xLabel="Hours" yLabel="Outlet flow (m³/s)">{(px, py) => <>{!hidden && result.observed.map(([h, q]) => <circle key={h} cx={px(h)} cy={py(q)} r="3.8" fill={c.ink} />)}<Curve points={result.model} px={px} py={py} tone={tone.water} width={3} />{hidden && <Mark x={px(15)} y={py(6)}>gauge hidden</Mark>}</>}</FigurePlot>}
  </Drawing>;
}

export default function FitStormLab() {
  const [perviousLossMm, setLoss] = useState(8);
  const [routingHours, setRouting] = useState(2);
  const [open, setOpen] = useState(false);
  const inputs = { perviousLossMm, routingHours };
  const fit = compareStorm('fit', inputs); const test = compareStorm('test', inputs);
  return <Lab caption="Dots are gauge readings and the line is the model. The model has two settings, how much the soil keeps and how slowly water leaves. Set them with the first storm only.">
    <StagePair>
      <PlotStage formula={`storm used for the fit, ${gaugeRecords.fit.rainMm} mm`}><Storm name="Storm used for the fit" result={fit} /></PlotStage>
      <PlotStage formula={`storm kept back, ${gaugeRecords.test.rainMm} mm`}><Storm name="Storm kept back" result={test} hidden={!open} /></PlotStage>
    </StagePair>
    <Legend items={[['Gauge', c.ink], ['Model', tone.water]]} />
    <ControlGroup title="Model settings">
      <Slider name="Soil keeps up to" value={perviousLossMm} min={0} max={30} format={value => `${value} mm`} onChange={setLoss} />
      <Slider name="Routing time" value={routingHours} min={1} max={8} step={0.5} format={value => `${count(value, 1)} h`} onChange={setRouting} />
      <ChipToggle label="Show the storm kept back" checked={open} onChange={setOpen} />
    </ControlGroup>
    <Metrics items={[['Mean error, first storm', `${count(fit.meanErrorM3s, 2)} m³/s`], ['Peak error, first storm', `${signed(fit.peakError * 100)}%`], ['Peak error, second storm', open ? `${signed(test.peakError * 100)}%` : 'hidden'], ['Second storm within 10%?', open ? Math.abs(test.peakError) <= 0.1 ? 'yes' : 'no' : 'hidden']]} />
  </Lab>;
}
