import React, { useMemo, useState } from 'react';
import { color, Metrics } from '../../../components/lab/PlotKit.jsx';
import { DataTable, Lab, Plot, Range, Select } from './LabParts.jsx';
import { BANDS, fixed } from './models/common.js';
import { halfPowerWidth, minimumPrf, pointResponse, processedAzimuthResolution, realApertureFootprint, stripmapAzimuthResolution, unambiguousRangeWindow } from './models/aperture.js';

const wavelength = BANDS.c.wavelength;
const range = 850_000;
const speed = 7_510;

export default function Aperture({ initialFraction = 1, initialError = 0 }) {
  const [fraction, setFraction] = useState(initialFraction * 100);
  const [error, setError] = useState(initialError);
  const [antennaLength, setAntennaLength] = useState(12.3);
  const [view, setView] = useState('compare');
  const footprint = realApertureFootprint({ wavelength, range, antennaLength });
  const usedLength = footprint * fraction / 100;
  const overview = view === 'footprint';
  const extent = overview ? Math.ceil(footprint / 2000) * 1000 : 50;
  const response = useMemo(() => pointResponse({
    wavelength, range, antennaLength, phaseErrorDeg: error, apertureFraction: fraction / 100, halfWidth: 50,
  }), [antennaLength, error, fraction]);
  const magnitude = useMemo(() => pointResponse({
    wavelength, range, antennaLength, halfWidth: extent, mode: 'incoherent',
  }), [antennaLength, extent]);
  const width = halfPowerWidth(response);
  const peak = Math.max(...response.map(([, coefficient]) => coefficient));
  const prf = minimumPrf(speed, antennaLength);
  const metrics = [
    ['Processed path', fixed(usedLength, 0) + ' m'],
    ['Ideal processed resolution', fixed(processedAzimuthResolution({ wavelength, range, syntheticLength: usedLength }), 2) + ' m'],
    ['Ideal full stripmap resolution', fixed(stripmapAzimuthResolution(antennaLength), 2) + ' m'],
    ['Magnitude-only half-power width', fixed(0.8859 * footprint / 1000, 3) + ' km'],
    ['Focused half-power width', width === null ? 'Outside plot' : fixed(width, 2) + ' m'],
    ['Focused peak vs error-free sum', fixed(peak, 3)],
    ['Minimum pulse rate', fixed(prf, 0) + ' Hz'],
    ['Slant range window at that rate', fixed(unambiguousRangeWindow(prf) / 1000, 1) + ' km'],
  ];
  return <Lab frame="Along-track coordinates · flat reference surface · c = 299,792,458 m/s"
    assumptions="One stationary point at 850 km closest slant range, 5.55 cm wavelength and 7.51 km/s platform speed. The magnitude-only curve represents the antenna response without focusing. The coherent model corrects predicted phase with no range migration, and varies residual quadratic phase. A rectangular aperture has a narrower half-power width than the nominal resolution scale. This model also tapers the coherent aperture by the antenna beam.">
    <div className="sar-controls">
      <Select name="Response view" value={view} onChange={setView} options={[
        ['compare', 'Focused and magnitude-only (detail)'], ['footprint', 'Magnitude-only footprint'],
      ]} />
      <Range name="Antenna length along track" min={4} max={18} step={0.1} digits={1} unit="m" value={antennaLength} onChange={setAntennaLength} />
      {!overview && <>
        <Range name="Processed path fraction" min={20} max={100} step={5} unit="%" value={fraction} onChange={setFraction} />
        <Range name="Quadratic phase error at edge" min={0} max={180} step={10} unit="°" value={error} onChange={setError} />
      </>}
    </div>
    <Plot label={overview ? 'Unfocused antenna response' : 'Focused point and magnitude-only responses'}
      xLabel={overview ? 'Azimuth offset (km)' : 'Azimuth offset (m)'} yLabel="Relative amplitude"
      xDomain={overview ? [-extent / 1000, extent / 1000] : [-extent, extent]}
      xTicks={overview ? [-extent / 1000, 0, extent / 1000] : [-50, -25, 0, 25, 50]}
      yDomain={[0, 1.04]} yTicks={[0, 0.5, 1]}
      series={[
        { data: magnitude.map(([x, value]) => [overview ? x / 1000 : x, value]), tone: color.muted, dash: '6 4' },
        ...(!overview ? [{ data: response, tone: color.teal }] : []),
      ]} />
    <p className="sar-legend">{overview ? 'Dashed · magnitude-only response' : 'Solid · coherent focus. Dashed · magnitude only.'}</p>
    <Metrics items={metrics} />
    <DataTable name="response samples" headers={[overview ? 'Offset (km)' : 'Offset (m)', ...(overview ? [] : ['Coherent amplitude']), 'Magnitude only']}
      rows={magnitude.filter((_, i) => i % 10 === 0).map(([x, value], i) => [
        fixed(overview ? x / 1000 : x, 2), ...(overview ? [] : [fixed(response[i * 10][1], 4)]), fixed(value, 4),
      ])} />
  </Lab>;
}
