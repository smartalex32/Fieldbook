import React, { useState } from 'react';
import { Axes, Colorbar, Metrics, Raster, color, interpolatePalette } from '../../../components/lab/PlotKit.jsx';
import { bands, composites, indices, samplePixel, sceneSize, spectralIndex } from './spectral-model.js';
import { GridControls, GridProbe } from './GridProbe.jsx';

const indexPalette = [[41, 69, 140], [125, 184, 225], [218, 223, 214], [225, 160, 69], [102, 49, 12]];

export default function SpectralLab({ initialView = 'Composite' }) {
  const [composite, setComposite] = useState('True colour');
  const [index, setIndex] = useState('NDVI');
  const [view, setView] = useState(initialView);
  const [col, setCol] = useState(45);
  const [row, setRow] = useState(20);
  const { cover, reflectance } = samplePixel(col, row);

  function draw(x, y) {
    const sample = samplePixel(x, y).reflectance;
    if (view === 'Index') return interpolatePalette(indexPalette, (spectralIndex(sample, index) + 1) / 2);
    return composites[composite].map(band => 255 * Math.sqrt(sample[band]));
  }

  return <div className="extra-lab">
    <div className="lab-controls">
      <label className="lab-control">Map view
        <select value={view} onChange={event => setView(event.target.value)}>
          <option>Composite</option><option>Index</option>
        </select>
      </label>
      <label className="lab-control">RGB composite
        <select value={composite} onChange={event => setComposite(event.target.value)}>
          {Object.keys(composites).map(value => <option key={value}>{value}</option>)}
        </select>
      </label>
      <label className="lab-control">Spectral index
        <select value={index} onChange={event => setIndex(event.target.value)}>
          {Object.keys(indices).map(value => <option key={value}>{value}</option>)}
        </select>
      </label>
    </div>
    <GridControls size={sceneSize} col={col} row={row} onCol={setCol} onRow={setRow} />
    <GridProbe size={sceneSize} col={col} row={row} name="Probe a pixel with the pointer or use the row and column sliders"
      onSelect={(x, y) => { setCol(x); setRow(y); }}>
      <Raster width={sceneSize} height={sceneSize} label={view === 'Index' ? index + ' raster' : composite + ' composite'} draw={draw} />
    </GridProbe>
    {view === 'Index'
      ? <Colorbar palette={indexPalette} labels={['−1', '0', '+1']} />
      : <p>RGB channels are {composites[composite].map(i => bands[i]).join(', ')}. Display channels use a square-root stretch.</p>}
    <Metrics items={[
      ['Synthetic cover', cover],
      [index, spectralIndex(reflectance, index).toFixed(3)],
      ...reflectance.map((value, i) => [bands[i] + ' reflectance', value.toFixed(3)]),
    ]} />
    <Axes label="Synthetic surface reflectance at the selected pixel, sampled in six named bands"
      xLabel="Band number (see key below)" yLabel="Reflectance (unitless)" xTicks={[1, 2, 3, 4, 5, 6]}
      yTicks={[0, .2, .4, .6]} xDomain={[1, 6]} yDomain={[0, .6]}>
      {(x, y) => <>
        <polyline fill="none" stroke={color.teal} strokeWidth="2"
          points={reflectance.map((value, i) => [x(i + 1), y(value)].join(',')).join(' ')} />
        {reflectance.map((value, i) => <circle key={bands[i]} cx={x(i + 1)} cy={y(value)} r="4" fill={color.teal} />)}
      </>}
    </Axes>
    <p>{bands.map((name, i) => (i + 1) + ' ' + name).join(' · ')}</p>
  </div>;
}
