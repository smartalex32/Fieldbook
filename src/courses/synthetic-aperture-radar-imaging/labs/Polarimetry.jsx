import React, { useState } from 'react';
import { color, Metrics } from '../../../components/lab/PlotKit.jsx';
import { DataTable, Lab, Range, Select, Strips } from './LabParts.jsx';
import { BANDS, fixed, powerToDb } from './models/common.js';
import { scatteringPowers } from './models/scattering.js';

export default function Polarimetry() {
  const [surface, setSurface] = useState(40);
  const [doubleBounce, setDoubleBounce] = useState(40);
  const [volume, setVolume] = useState(20);
  const [band, setBand] = useState('c');
  const result = scatteringPowers({ surface: surface / 100, doubleBounce: doubleBounce / 100, volume: volume / 100, band });
  const rows = [
    ['HH · horizontal co-pol', result.hh, color.lime],
    ['HV / VH · cross-pol', result.hv, color.blue],
    ['VV · vertical co-pol', result.vv, color.teal],
    ['Pauli sum · HH + VV', result.pauli[0], color.lime],
    ['Pauli difference · HH − VV', result.pauli[1], color.amber],
    ['Pauli cross term · HV', result.pauli[2], color.blue],
  ];
  return <Lab frame="Local east, north and up · level reference patch · c = 299,792,458 m/s"
    assumptions="This is a reciprocal power mixture of independent ideal surface, corner and randomly oriented volume returns, not a classification of an observed scene. The band changes teaching weights for corner and volume response. Equal co- and cross-polarised power in the pure volume basis is an ideal limit. Actual ratios depend on structure, roughness, moisture and look direction.">
    <div className="sar-controls">
      <Select name="Radar band" value={band} onChange={setBand} options={Object.entries(BANDS).map(([key, entry]) => [key, entry.label])} />
      <Range name="Surface power weight" value={surface} min={0} max={100} unit="%" onChange={setSurface} />
      <Range name="Double-bounce power weight" value={doubleBounce} min={0} max={100} unit="%" onChange={setDoubleBounce} />
      <Range name="Volume power weight" value={volume} min={0} max={100} unit="%" onChange={setVolume} />
    </div>
    <Strips rows={rows} max={1.5} />
    <Metrics items={[
      ['Cross to co-polarised power ratio', fixed(result.ratio, 3, 'Undefined at zero co-pol power')],
      ['Pauli total power', fixed(result.pauli.reduce((sum, component) => sum + component, 0), 3)],
    ]} />
    <DataTable name="scattering powers" headers={['Channel', 'Linear power', 'Power (dB, floored)']} rows={rows.map(
      ([name, power]) => [name, fixed(power, 4), fixed(powerToDb(power, -30), 2)],
    )} />
  </Lab>;
}
