import React, { useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Lab, ModelPlot, blue, format, primary } from './LabParts.jsx';
import { stripTransport } from './models.js';

export default function Transport() {
  const [length, setLength] = useState(10);
  const [contacts, setContacts] = useState(1);
  const result = stripTransport(length, contacts);
  const e = format('mΩ', 1);
  const t = format('K/W', 0);
  const axes = {
    label: 'Synthetic thermal strip resistance and total resistance including contacts',
    xLabel: 'Length (mm)', yLabel: 'Resistance (K/W)',
    xDomain: [2, 20], yDomain: [0, 1500], xTicks: [2, 5, 10, 15, 20], compactXTicks: [2, 10, 20],
    yTicks: [0, 500, 1000, 1500],
  };
  const series = [
    { label: 'Model strip, dotted', tone: blue, dash: '2 3',
      values: [2, 20].map(value => [value, stripTransport(value, contacts).thermalStrip]) },
    { label: 'Model with contacts, dashed', tone: primary,
      values: [2, 20].map(value => [value, stripTransport(value, contacts).thermalTotal]) },
  ];
  return <Lab
    controls={<>
      <Slider name="Strip length" value={length} onChange={setLength} min={2} max={20} format={format('mm')} />
      <Slider name="Contact multiplier" value={contacts} onChange={setContacts} min={0} max={5} step={0.5} format={v => v.toFixed(1) + '×'} />
    </>}
    scope="Synthetic strip, 2 mm² cross-section with constant resistivity and conductivity. Both contacts are equal. The steady series model omits heat loss through the sides and temperature-dependent values."
    metrics={[
      ['Model electrical total', e(result.electricalTotal * 1000)], ['Model thermal total', t(result.thermalTotal)],
      ['Model thermal conductance', format('mW/K', 3)(1000 * result.thermalConductance)],
    ]}
    headers={['Path element', 'Electrical resistance (mΩ)', 'Thermal resistance (K/W)']}
    rows={[
      ['First contact', (result.electricalContact * 1000).toFixed(1), result.thermalContact],
      ['Strip', (result.electricalStrip * 1000).toFixed(1), result.thermalStrip.toFixed(0)],
      ['Second contact', (result.electricalContact * 1000).toFixed(1), result.thermalContact],
      ['Total', (result.electricalTotal * 1000).toFixed(1), result.thermalTotal.toFixed(0)],
    ]}
  >
    <ModelPlot axes={axes} series={series}
      active={[{ label: 'Selected thermal total ' + t(result.thermalTotal), x: length, y: result.thermalTotal }]} />
  </Lab>;
}
