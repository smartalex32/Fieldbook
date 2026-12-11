import React, { useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Lab, Plot, Select, number, secondary } from './LabParts.jsx';
import { filmSpectrum } from './models.js';

export default function Spectra({ mode = 'raman' }) {
  const [view, setView] = useState(mode === 'infrared' ? 'infrared' : 'raman');
  const [row, setRow] = useState(null);
  const { rows, selected, index } = filmSpectrum(view, row);
  const isRaman = view === 'raman';
  const unit = isRaman ? 'signal units' : 'absorbance units';
  return <Lab controls={<>
    <Select label="Spectrum" value={view} change={value => { setView(value); setRow(null); }}
      choices={[[ 'raman', 'Raman shift' ], [ 'infrared', 'Infrared absorbance' ]]} />
    <Slider name="Recorded coordinate" value={index} min={0} max={rows.length - 1}
      format={value => rows[value].x + ' cm⁻¹'} onChange={setRow} />
  </>} metrics={[
    ['Coordinate', selected.x + ' cm⁻¹'],
    ['Supported film minus matched blank', number(selected.difference) + ' ' + unit],
  ]} headers={['Coordinate (cm⁻¹)', 'Supported film', 'Bare support', 'Difference']}
    rows={rows.map(item => [item.x, item.specimen, item.blank, item.difference])}
    interpretation="Filled points are synthetic readings. Subtract only within the same method and scale. The difference neither identifies a compound nor estimates a mass fraction.">
    <Plot axes={{ label: 'Synthetic ' + view + ' readings, supported film dots and bare support squares',
      xLabel: isRaman ? 'Raman shift (cm⁻¹)' : 'Infrared wavenumber (cm⁻¹)', yLabel: isRaman ? 'Relative signal' : 'Absorbance',
      xDomain: [1300, 1900], yDomain: [0, 0.8], xTicks: [1300, 1500, 1700, 1900], yTicks: [0, 0.2, 0.4, 0.6, 0.8] }}
      series={[{ name: 'Supported film', values: rows.map(item => [item.x, item.specimen]) },
        { name: 'Bare support', tone: secondary, kind: 'reference', values: rows.map(item => [item.x, item.blank]) }]}
      caption="Dots show the supported film. Squares show the bare-support readings. The vertical rule marks the selected pair.">
      {(x, y, top, bottom) => <>
        {rows.map(item => <rect key={item.x} x={x(item.x) - 3} y={y(item.blank) - 3} width="6" height="6" fill={secondary} />)}
        <line x1={x(selected.x)} x2={x(selected.x)} y1={top} y2={bottom} stroke="var(--text)" strokeDasharray="2 4" />
      </>}
    </Plot>
  </Lab>;
}
