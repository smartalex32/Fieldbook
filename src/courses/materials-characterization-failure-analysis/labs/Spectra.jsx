import React, { useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import {
  Arrow, DualStage, Lab, Plot, PlotStage, Schematic, Select, Tag, Text, number, primary, secondary, tone,
} from './LabParts.jsx';
import { filmSpectrum } from './models.js';

const probe = 'var(--chart-rose)';

/** Two specimens measured by the same method: the film on its support and the matched bare support. */
function MatchedBlank({ raman, selected, unit }) {
  const specimens = [
    [70, 'film on support', primary, selected.specimen, true],
    [286, 'bare support', secondary, selected.blank, false],
  ];
  const scale = 120;
  const specimenY = 268 - selected.specimen * scale;
  const blankY = 268 - selected.blank * scale;
  return <Schematic width={360} height={300}
    label={`Same ${raman ? 'Raman' : 'infrared'} measurement on the film and on the matched bare support at ${selected.x} inverse centimetres. Difference ${number(selected.difference)} ${unit}.`}>
    <Text x={16} y={24} anchor="start" size={13} fill={tone.muted}>{raman ? 'same laser, same collection' : 'same beam, same detector'}</Text>
    {specimens.map(([cx, name, color, value, film]) => <g key={name}>
      {raman ? <>
        <Arrow x1={cx - 12} y1={40} x2={cx - 12} y2={94} color={probe} width={2.2} />
        <Arrow x1={cx + 12} y1={94} x2={cx + 12} y2={44} color={color} width={2.2} dashed="5 3" />
      </> : <>
        <Arrow x1={cx - 44} y1={60} x2={cx - 4} y2={98} color={probe} width={2.2} />
        <Arrow x1={cx + 4} y1={98} x2={cx + 44} y2={60} color={color} width={2.2} dashed="5 3" />
      </>}
      {film && <rect x={cx - 48} y={96} width={96} height={8} fill={primary} fillOpacity="0.65" />}
      <rect x={cx - 48} y={104} width={96} height={20} fill="var(--chart-blue)" fillOpacity="0.18" stroke={tone.axis} strokeWidth="1.4" />
      <Text x={cx} y={146} size={13.5}>{name}</Text>
      <rect x={cx - 18} y={268 - value * scale} width={36} height={value * scale} fill={color} fillOpacity="0.55" stroke={color} strokeWidth="1.4" />
      <Text x={cx} y={262 - value * scale} size={12.5} mono>{number(value)}</Text>
    </g>)}
    <line x1="30" x2="330" y1="268" y2="268" stroke={tone.axis} strokeWidth="1.4" />
    <path d={`M88 ${specimenY}H180M180 ${blankY}H268`} stroke={tone.ink} strokeWidth="1.2" strokeDasharray="3 3" />
    <path d={`M173 ${specimenY}h14m-7 0V${blankY}m-7 0h14`} stroke={tone.signal} strokeWidth="2.4" />
    <Text x={180} y={specimenY - 9} size={13} fill={tone.signal}>{'Δ ' + number(selected.difference)}</Text>
    <Text x={180} y={290} size={12.5} weight={500} fill={tone.muted}>{'readings at ' + selected.x + ' cm⁻¹'}</Text>
  </Schematic>;
}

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
    interpretation="Filled points are synthetic readings. The blank is the bare support. Subtracting it estimates the film contribution if the support signal stays the same under the film and the signals add. Subtract only within the same method and scale. The difference neither identifies a compound nor estimates a mass fraction.">
    <DualStage>
      <PlotStage formula="film − blank, same method" status={'At ' + selected.x + ' cm⁻¹'} captionLeft="Specimens and readings, schematic">
        <MatchedBlank raman={isRaman} selected={selected} unit={unit} />
      </PlotStage>
      <PlotStage formula={isRaman ? 'Raman shift' : 'Infrared absorbance'} status={'Difference ' + number(selected.difference)}>
        <Plot height={256} axes={{ label: 'Synthetic ' + view + ' readings, supported film dots and bare support squares',
          xLabel: isRaman ? 'Raman shift (cm⁻¹)' : 'Infrared wavenumber (cm⁻¹)', yLabel: isRaman ? 'Relative signal' : 'Absorbance',
          xDomain: [1300, 1900], yDomain: [0, 0.8], xTicks: [1300, 1500, 1700, 1900], compactXTicks: [1300, 1500, 1700, 1900],
          yTicks: [0, 0.2, 0.4, 0.6, 0.8] }}
          series={[{ name: 'Supported film', values: rows.map(item => [item.x, item.specimen]) },
            { name: 'Bare support', tone: secondary, kind: 'reference', values: rows.map(item => [item.x, item.blank]) }]}
          caption="Dots show the supported film. Squares show the bare-support readings. The vertical rule marks the selected pair.">
          {(x, y, top, bottom) => <>
            {rows.map(item => <rect key={item.x} x={x(item.x) - 3.5} y={y(item.blank) - 3.5} width="7" height="7" fill={secondary} />)}
            <line x1={x(selected.x)} x2={x(selected.x)} y1={top} y2={bottom} stroke="var(--text)" strokeDasharray="2 4" />
            <line x1={x(selected.x) + 7} x2={x(selected.x) + 7} y1={y(selected.blank)} y2={y(selected.specimen)}
              stroke="var(--chart-warning)" strokeWidth="3" />
            <Tag x={x(selected.x) + (selected.x > 1750 ? -12 : 12)} y={(y(selected.blank) + y(selected.specimen)) / 2 + 4}
              anchor={selected.x > 1750 ? 'end' : 'start'} fill="var(--chart-warning)">difference</Tag>
          </>}
        </Plot>
      </PlotStage>
    </DualStage>
  </Lab>;
}
