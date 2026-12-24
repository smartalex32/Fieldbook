import React, { useCallback, useState } from 'react';
import { CellSliders, Colorbar, Drawing, FigurePlot, interpolatePalette, Key, Lab, Label, MapProbe, Metrics, PlotStage, Select, show, StagePair, tone } from './LabParts.jsx';
import { bands, composites, indices, samplePixel, sceneSize, spectralIndex } from './spectral-model.js';

const indexPalette = [[84, 48, 120], [170, 140, 200], [226, 226, 226], [110, 180, 160], [20, 95, 80]];
const bandTone = [tone.object, tone.land, tone.fault, tone.derived, tone.signal, tone.signal];
const options = values => Object.keys(values).map(value => [value, value]);

/** Reflectance of the chosen pixel. The bands in use stand out, and letters show which screen colour they feed. */
function BandBars({ reflectance, used, letters }) {
  return <Drawing height={236} maxWidth={520} label={bands.map((name, i) => `${name} ${show(reflectance[i], 3)}`).join(', ')}>{width => <FigurePlot x={42} y={34} w={width - 56} h={150} xDomain={[0.4, 6.6]} yDomain={[0, 0.6]} xTicks={bands.map((name, i) => [i + 1, width < 330 ? name.replace('SWIR', 'SW').replace('Green', 'Grn') : name])} yTicks={[0, [0.2, '0.2'], [0.4, '0.4'], [0.6, '0.6']]} yLabel="Reflectance of the chosen pixel" xLabel="Band">{(px, py) => reflectance.map((value, i) => { const on = used.indexOf(i); return <g key={i}>
    <rect x={px(i + 0.7)} y={py(value)} width={px(0.6) - px(0)} height={Math.max(1.5, py(0) - py(value))} fill={bandTone[i]} fillOpacity={on < 0 ? 0.12 : 0.55} stroke={bandTone[i]} strokeWidth={on < 0 ? 1 : 2.2} strokeOpacity={on < 0 ? 0.6 : 1} />
    {on >= 0 && <Label x={px(i + 1)} y={py(value) - 7} size={13} mono>{letters ? letters[on] : show(value, 2)}</Label>}</g>; })}</FigurePlot>}</Drawing>;
}

export default function SpectralLab({ initialView = 'Composite' }) {
  const [composite, setComposite] = useState('True colour');
  const [index, setIndex] = useState('NDVI');
  const [view, setView] = useState(initialView);
  const [col, setCol] = useState(45);
  const [row, setRow] = useState(20);
  const { cover, reflectance } = samplePixel(col, row);
  const isIndex = view === 'Index';
  const used = isIndex ? indices[index] : composites[composite];
  const value = spectralIndex(reflectance, index);
  const draw = useCallback((x, y) => {
    const sample = samplePixel(x, y).reflectance;
    if (isIndex) return interpolatePalette(indexPalette, (spectralIndex(sample, index) + 1) / 2);
    return composites[composite].map(band => 255 * Math.sqrt(sample[band]));
  }, [isIndex, index, composite]);
  return <Lab caption={isIndex
    ? 'The two strong bars are the bands in this index. The index compares their heights. The pale bars play no part in it.'
    : 'The letters over the bars show which band feeds the red (R), green (G) and blue (B) of your screen. Bands with a pale bar are not shown on this map.'}>
    <Select name="Map view" value={view} onChange={setView} options={[['Composite', 'Composite'], ['Index', 'Index']]} />
    {isIndex ? <Select name="Spectral index" value={index} onChange={setIndex} options={options(indices)} /> : <Select name="RGB composite" value={composite} onChange={setComposite} options={options(composites)} />}
    <StagePair>
      <PlotStage formula={isIndex ? index + ' map' : composite}>
        <MapProbe size={sceneSize} col={col} row={row} draw={draw} label={`${isIndex ? index + ' map' : composite + ' picture'} of the scene. The cross marks column ${col}, row ${row}.`} onSelect={(x, y) => { setCol(x); setRow(y); }} />
        {isIndex && <Key><Colorbar palette={indexPalette} labels={['−1', '0', '+1']} /></Key>}
      </PlotStage>
      <PlotStage formula={isIndex ? `(${bands[used[0]]} − ${bands[used[1]]}) ÷ (${bands[used[0]]} + ${bands[used[1]]})` : `R ${bands[used[0]]}, G ${bands[used[1]]}, B ${bands[used[2]]}`} status={cover.toLowerCase()}>
        <BandBars reflectance={reflectance} used={used} letters={isIndex ? null : 'RGB'} />
      </PlotStage>
    </StagePair>
    <CellSliders title="Choose a pixel" size={sceneSize} col={col} row={row} onCol={setCol} onRow={setRow} />
    <Metrics items={[['Synthetic cover', cover], ...(isIndex ? [[index, show(value, 3)]] : []), ...reflectance.map((r, i) => [bands[i], show(r, 3)])]} />
  </Lab>;
}
