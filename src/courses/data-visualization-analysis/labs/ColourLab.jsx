import React, { useId, useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing } from '../../../components/lab/SystemFigure.jsx';
import { CellText, ColourBar, MissingCell, Note, scaleColour, tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { colourPosition } from './models.js';
import { deuteranopia, errorField } from './space-models.js';

const grey = [0, 1, 2].map(() => [0.2126, 0.7152, 0.0722]);
const matrices = { deficiency: deuteranopia, grey };
const matrixValues = rows => [...rows.map(row => [...row, 0, 0].join(' ')), '0 0 0 1 0'].join(' ');
const signedText = value => (value > 0 ? '+' : value < 0 ? '−' : '') + Math.abs(value);
const values = errorField.flat().filter(value => value !== null);

function FieldDrawing({ palette, limitK, labels, seen, filterId }) {
  const sizeOnly = palette === 'sequential';
  return <Drawing height={250} maxWidth={520} label={`Forecast errors on a map. ${errorField.map(row => row.map(value => value === null ? 'no data' : signedText(value) + ' K').join(', ')).join('; ')}.`}>
    {width => {
      const size = (width - 32) / 6;
      const cell = (row, column) => ({ x: 16 + column * size, y: 12 + row * 56, w: size, h: 56 });
      return <>
        {matrices[seen] && <filter id={filterId} colorInterpolationFilters="linearRGB" x="0" y="0" width="100%" height="100%"><feColorMatrix type="matrix" values={matrixValues(matrices[seen])} /></filter>}
        <g filter={matrices[seen] ? `url(#${filterId})` : undefined}>
          {errorField.flatMap((row, index) => row.map((value, column) => {
            const { x, y, w, h } = cell(index, column);
            return value === null ? null : <rect key={index + '/' + column} x={x} y={y} width={w + 0.5} height={h + 0.5} fill={scaleColour(colourPosition(value, limitK, palette).position, palette)} />;
          }))}
          <ColourBar x={48} y={198} w={width - 96} palette={palette} ticks={[]} />
        </g>
        {errorField.flatMap((row, index) => row.map((value, column) => {
          const { x, y, w, h } = cell(index, column);
          if (value === null) return <MissingCell key="missing" x={x} y={y} w={w} h={h} />;
          return <g key={index + '/' + column}>
            {labels && <CellText position={colourPosition(value, limitK, palette).position} palette={palette} x={x + w / 2} y={y + 33}>{signedText(value)}</CellText>}
            {colourPosition(value, limitK, palette).clipped && <path d={`M${x + w} ${y}h-14l14 14Z`} fill={c.ink} stroke={c.plot} />}
          </g>;
        }))}
        {(sizeOnly ? [[0, '0 K'], [1, limitK + ' K']] : [[0, `−${limitK} K`], [0.5, '0 K'], [1, `+${limitK} K`]]).map(([position, text]) => <Note key={text} x={48 + position * (width - 96)} y={230} mono tone={c.muted}>{text}</Note>)}
      </>;
    }}
  </Drawing>;
}

const paletteText = {
  diverging: { typical: 'Blue cells were colder than the forecast and orange cells warmer. Stronger colour means a larger error.', deficiency: 'Blue and orange stay different, so the sign of the error survives.', grey: 'In grey, −4 and +4 look much alike. Without numbers the sign is lost.' },
  sequential: { typical: 'Stronger blue means a larger error. The sign is gone on purpose.', deficiency: 'One colour from weak to strong keeps its order for this reader.', grey: 'One colour from weak to strong keeps its order even in grey.' },
  rainbow: { typical: 'Equal steps in the data jump from hue to hue. The eye sees borders that are not there.', deficiency: 'Several hues now fall together, so parts of the scale cannot be told apart.', grey: 'In grey the rainbow goes darker and lighter more than once. The order is lost.' },
  redgreen: { typical: 'Green and red show the sign, but only to readers who can tell them apart.', deficiency: 'Both arms turn into similar yellow-browns. −4 and +4 look nearly the same.', grey: 'In grey, both arms look alike and the sign is lost.' },
};

export default function ColourLab() {
  const [palette, setPalette] = useState('diverging');
  const [limitK, setLimitK] = useState(6);
  const [seen, setSeen] = useState('typical');
  const [labels, setLabels] = useState(true);
  const filterId = 'seen-' + useId().replace(/\W/g, '');
  const clipped = values.filter(value => colourPosition(value, limitK, palette).clipped).length;
  return <Bench>
    <PlotStage formula="reading minus forecast in every map cell" status={clipped ? `${clipped} beyond the scale` : 'all on the scale'} tone={clipped ? 'signal' : 'primary'}>
      <FieldDrawing palette={palette} limitK={limitK} labels={labels} seen={seen} filterId={filterId} />
    </PlotStage>
    <Legend items={[['Corner mark: beyond the scale', c.ink, 'marker'], ['Hatched: no data', tone.stop, 'dashed']]} />
    <ControlGroup title="Colour scale">
      <Segmented label="Palette" value={palette} onChange={setPalette} options={[['diverging', 'Signed'], ['sequential', 'Size only'], ['rainbow', 'Rainbow'], ['redgreen', 'Red–green']]} />
      <Slider name="Scale ends at" value={limitK} min={1} max={8} format={value => value + ' K'} onChange={setLimitK} />
    </ControlGroup>
    <ControlGroup title="Reader">
      <Segmented label="Seen with" value={seen} onChange={setSeen} options={[['typical', 'Typical vision'], ['deficiency', 'No green cones'], ['grey', 'Grey print']]} />
      <ChipToggle label="Show numbers" checked={labels} onChange={setLabels} />
    </ControlGroup>
    <Result items={[['Colour scale', (palette === 'sequential' ? '0' : '−' + limitK) + ' to ' + (palette === 'sequential' ? '' : '+') + limitK + ' K'], ['Cells beyond the scale', `${clipped} of ${values.length}`], ['Cells without data', 1]]}>
      {paletteText[palette][seen]} {clipped ? `${clipped} ${clipped === 1 ? 'cell goes' : 'cells go'} beyond the scale and ${clipped === 1 ? 'gets' : 'get'} the end colour, so ${clipped === 1 ? 'its' : 'their'} size cannot be read from it.`
        : limitK > 6 ? 'The scale is wider than the data, so its strongest colours stay unused.' : 'The scale just covers the largest error.'}
    </Result>
  </Bench>;
}
