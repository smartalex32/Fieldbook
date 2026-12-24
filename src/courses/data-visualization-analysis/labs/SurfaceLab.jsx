import React, { useState } from 'react';
import { ControlGroup, PlotStage, StagePair } from '../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing } from '../../../components/lab/SystemFigure.jsx';
import { Chart, Line, Mark, scaleColour, tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { coldPocket, projectSurface, surfaceSize, surfaceTemperature, surfaceView } from './space-models.js';

const cells = Array.from({ length: surfaceSize }, (_, index) => index);
const along = Array.from({ length: surfaceSize * 4 + 1 }, (_, index) => index / 4);
const tileScale = width => Math.min(23, (width - 12) / 17.2);
const shade = valueC => scaleColour(Math.min(1, Math.max(0, (valueC - 17) / 10)));

function SurfaceDrawing({ view, turnDeg, heightScale, row }) {
  return <Drawing height={width => 10.4 * tileScale(width) + 16} maxWidth={520} label={`Temperature surface turned by ${turnDeg} degrees. The cold pocket is ${view.hidden ? 'hidden' : 'visible'}.`}>
    {width => {
      const scale = tileScale(width);
      const middle = 5.6 * scale + 8;
      const at = ([across, up]) => `${(width / 2 + across * scale).toFixed(1)} ${(middle - up * scale).toFixed(1)}`;
      return <>
        {view.tiles.map(({ x, y, corners, valueC }) => <path key={x + '/' + y} d={'M' + corners.map(at).join('L') + 'Z'} fill={shade(valueC)} stroke={c.axis} strokeWidth="0.6" />)}
        <path d={'M' + along.map(x => at(projectSurface(x, row, turnDeg, heightScale))).join('L')} fill="none" stroke={tone.limit} strokeWidth="2" strokeDasharray="5 3" />
        {!view.hidden && <Mark x={width / 2 + view.pocket[0] * scale} y={middle - view.pocket[1] * scale} r={6} tone={tone.stop} />}
      </>;
    }}
  </Drawing>;
}

function MapDrawing({ row }) {
  return <Drawing height={262} maxWidth={330} label="The same temperatures from straight above. The cold pocket is always visible.">
    {width => {
      const side = Math.min(190, width - 62);
      return <Chart x={(width - side) / 2 + 16} y={28} w={side} h={side} xDomain={[0, 12]} yDomain={[0, 12]} xTicks={[0, 6, 12]} yTicks={[0, 6, 12]} xTitle="cells east" yTitle="cells north">
        {(px, py) => <>{cells.flatMap(x => cells.map(y => <rect key={x + '/' + y} x={px(x)} y={py(y + 1)} width={side / 12 + 0.4} height={side / 12 + 0.4} fill={shade(surfaceTemperature(x + 0.5, y + 0.5))} />))}
          <path d={`M${px(0)} ${py(row)}H${px(12)}`} stroke={tone.limit} strokeWidth="2.6" strokeDasharray="6 4" /><Mark x={px(coldPocket[0])} y={py(coldPocket[1])} r={6} tone={tone.stop} /></>}
      </Chart>;
    }}
  </Drawing>;
}

function SliceDrawing({ row }) {
  return <Drawing height={262} maxWidth={420} label={`Temperature along the line ${row} cells north.`}>
    {width => <Chart x={44} y={28} w={width - 62} h={190} xDomain={[0, 12]} yDomain={[17, 27]} xTicks={[0, 6, 12]} yTicks={[18, 20, 22, 24, 26]} xTitle="cells east" yTitle="temperature (°C)">
      {(px, py) => <><Line points={along.map(x => [x, surfaceTemperature(x, row)])} px={px} py={py} tone={tone.limit} width={3} />{row === coldPocket[1] && <Mark x={px(coldPocket[0])} y={py(surfaceTemperature(...coldPocket))} r={6} tone={tone.stop} />}</>}
    </Chart>}
  </Drawing>;
}

export default function SurfaceLab() {
  const [turnDeg, setTurnDeg] = useState(60);
  const [heightScale, setHeightScale] = useState(2);
  const [row, setRow] = useState(4);
  const view = surfaceView(turnDeg, heightScale);
  const profile = along.map(x => surfaceTemperature(x, row));
  const range = [Math.min(...profile), Math.max(...profile)].map(value => value.toFixed(1));
  return <Bench>
    <PlotStage formula="temperature drawn as height" status={view.hidden ? 'cold pocket hidden' : 'cold pocket visible'} tone={view.hidden ? 'danger' : 'primary'}>
      <SurfaceDrawing view={view} turnDeg={turnDeg} heightScale={heightScale} row={row} />
    </PlotStage>
    <StagePair>
      <PlotStage formula="seen from above"><MapDrawing row={row} /></PlotStage>
      <PlotStage formula="slice along the dashed line"><SliceDrawing row={row} /></PlotStage>
    </StagePair>
    <Legend items={[['Coldest spot', tone.stop, 'marker'], ['Slice', tone.limit, 'dashed'], ['Stronger blue: warmer', tone.data]]} />
    <ControlGroup title="View">
      <Slider name="Turn" min={0} max={340} step={20} value={turnDeg} format={value => value + '°'} onChange={setTurnDeg} />
      <Slider name="Height stretch" min={1} max={2.5} step={0.5} value={heightScale} format={value => '×' + value} onChange={setHeightScale} />
      <Slider name="Slice position" min={1} max={11} value={row} format={value => value + ' cells north'} onChange={setRow} />
    </ControlGroup>
    <Result items={[['Coldest spot', surfaceTemperature(...coldPocket).toFixed(1) + ' °C'], ['Lowest on the slice', range[0] + ' °C'], ['Highest on the slice', range[1] + ' °C']]}>
      {view.hidden ? 'From here the warm hill hides the cold spot. Nobody looking at this picture alone would know it exists. ' : 'From here both the hill and the cold spot can be seen. '}
      {heightScale > 1 ? `The slopes look steep because heights are stretched ${heightScale} times. The map and the slice have not changed.` : 'Without extra stretching the hill looks gentle. The map and the slice show the same numbers as before.'}
    </Result>
  </Bench>;
}
