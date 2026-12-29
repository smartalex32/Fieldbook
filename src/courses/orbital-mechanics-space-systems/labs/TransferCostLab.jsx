import React, { useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Label, Line } from '../figures/parts.jsx';
import { TransferPath } from '../figures/transfer.jsx';
import Experiment from './Experiment.jsx';
import { transfer } from './mission-model.js';

export default function TransferCostLab() {
  const [outer, setOuter] = useState(9000);
  const model = transfer(outer);
  const { first, second, coast } = model;
  return <Experiment title="Total change" height={431} status={(first + second).toFixed(3) + ' km/s'}
    description={'Transfer from 7000 to ' + outer + ' km radius. Both bars use a scale from zero to 1.2 km/s.'}
    controls={<Slider name="Outer radius" value={outer} min={7000} max={14000} step={100} format={v => v + ' km'} onChange={setOuter} />}
    result={coast ? 'Burn 1 starts the blue coast. Burn 2 raises the far-end speed to match the outer circle. Each bar reaches full width at 1.2 km/s.' : 'The two circles coincide. There is no transfer to make.'}
    items={[['First burn', first.toFixed(3) + ' km/s'], ['Second burn', second.toFixed(3) + ' km/s'], ['Coast time', Math.round(coast) + ' s']]}>
    <TransferPath model={model} extent={14000} />
    {[first,second].map((value,i)=><g key={i}>
      <Label x={17} y={350+45*i} anchor="start">Burn {i+1}</Label>
      <Line from={[85,345+45*i]} to={[265,345+45*i]} width={10} color={c.grid} />
      <Line from={[85,345+45*i]} to={[85+150*value,345+45*i]} width={10} color={i ? c.secondary : c.primary} />
      <Label x={385} y={350+45*i} anchor="end">{value.toFixed(3)} km/s</Label>
    </g>)}
  </Experiment>;
}
