import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { rmsError } from './heat-model.js';
import { applyOperator, learnedGains } from './operator-model.js';
import { curve, decimal, ExactTable, kelvin, PhysicalPlot } from './LabParts.jsx';

export default function OperatorLab() {
  const [first, setFirst] = useState(0.7);
  const [second, setSecond] = useState(0.1);
  const [third, setThird] = useState(0);
  const { x, input, reference, numerical, fitted } = applyOperator(first, second, third);

  return <div className="extra-lab sciml-lab">
    <div className="lab-controls">
      <Slider name="First mode amplitude" value={first} min={0} max={1} step={0.1} onChange={setFirst} format={value => decimal(value, 1) + ' K'} />
      <Slider name="Second mode amplitude" value={second} min={-0.6} max={0.6} step={0.1} onChange={setSecond} format={value => decimal(value, 1) + ' K'} />
      <Slider name="Unseen third mode amplitude" value={third} min={0} max={1} step={0.1} onChange={setThird} format={value => decimal(value, 1) + ' K'} />
    </div>
    <p className="sciml-state" role="status">{third ? 'Mode three is outside the fitted span.' : 'Starting profile is in the fitted two-mode span.'}</p>
    <Metrics items={[
      ['Fitted mode 1 gain', decimal(learnedGains[0])],
      ['Fitted mode 2 gain', decimal(learnedGains[1])],
      ['Finite difference field root mean square error', kelvin(rmsError(numerical, reference))],
      ['Fitted operator field root mean square error', kelvin(rmsError(fitted, reference))],
    ]} />
    <div className="sciml-charts">
      <PhysicalPlot title="Input temperature profile" series={[curve('Assigned initial profile', 'input', x, input)]}
        caption="Change the shape while diffusivity and elapsed time stay fixed. The input and output plots each have their own vertical scale. Compare the axis values or the table to see how much temperatures decrease." />
      <PhysicalPlot title="Output temperature profiles at 0.25 s" series={[
        curve('Exact heat equation', 'exact', x, reference),
        curve('Finite difference', 'numerical', x, numerical),
        curve('Fitted two-mode map', 'learned', x, fitted),
      ]} caption="The numerical and exact methods use the full starting profile. The fitted map uses only its first two modes." />
    </div>
    <ExactTable caption="Input and output fields, rounded to six decimal places"
      columns={['Position (m)', 'Input (K)', 'Exact (K)', 'Numerical (K)', 'Fitted (K)']}
      rows={x.map((position, i) => [decimal(position, 3), kelvin(input[i]), kelvin(reference[i]), kelvin(numerical[i]), kelvin(fitted[i])])} />
    <p className="lab-caption">Fixed synthetic comparison at 0.10 m²/s with eight training starts from seed 42. The trained gains apply only to the first two sine shapes for this strip and time. Field errors use the same 21 positions and exact reference. The finite difference baseline uses 20 intervals.</p>
  </div>;
}
