import React, { useState } from 'react';
import { ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Arrow, c, Drawing } from '../../../components/lab/SystemFigure.jsx';
import { Chart, Line, Mark, Note, tone } from '../parts.jsx';
import { Bench, Result, signed } from './bench.jsx';
import { observedOpenRidgeShare, observedShadeRidgeShare, shadeContrast } from './models.js';

function MixDrawing({ groups, openShare, shadeShare }) {
  const { pooled, valley, ridge } = groups;
  return <Drawing height={300} maxWidth={620} label={`Open: ${openShare} percent ridge, mean ${pooled.open.toFixed(1)} degrees. Shaded: ${shadeShare} percent ridge, mean ${pooled.shade.toFixed(1)} degrees.`}>
    {width => <Chart x={42} w={width - 62} h={206} xDomain={[-6, 106]} yDomain={[14, 30]} yTicks={[16, 20, 24, 28]} xTicks={[[0, '0%'], [50, '50%'], [100, '100%']]} xTitle="share of ridge readings in the group" yTitle="mean temperature (°C)">
      {(px, py, box) => <>
        <Line points={[[0, valley.open], [100, ridge.open]]} px={px} py={py} tone={tone.data} width={2} /><Line points={[[0, valley.shade], [100, ridge.shade]]} px={px} py={py} tone={tone.data} width={2} dash="6 5" />
        {[[openShare, pooled.open, 'ring'], [shadeShare, pooled.shade, 'diamond']].map(([share, value, shape]) => <g key={shape}><path d={`M${box.left} ${py(value)}H${px(share)}V${box.bottom}`} fill="none" stroke={tone.limit} strokeWidth="1.5" strokeDasharray="3 4" /><Mark x={px(share)} y={py(value)} shape={shape} r={8} tone={tone.limit} /></g>)}
        <Arrow x1={box.left + 14} y1={py(pooled.open)} x2={box.left + 14} y2={py(pooled.shade)} color={tone.stop} width={3} />
        <Note x={px(30)} y={py(26.4)} tone={tone.data}>line: open</Note><Note x={px(70)} y={py(15.6)} tone={tone.data}>dashed: shaded</Note>
      </>}
    </Chart>}
  </Drawing>;
}

export default function ConfoundingLab() {
  const [openShare, setOpenShare] = useState(100 * observedOpenRidgeShare);
  const [shadeShare, setShadeShare] = useState(100 * observedShadeRidgeShare);
  const groups = shadeContrast(openShare / 100, shadeShare / 100);
  const { open, shade, delta } = groups.pooled;
  const same = openShare === shadeShare;
  return <Bench>
    <PlotStage formula="same stations, different mix" status={'Shaded − open: ' + signed(delta) + ' K'} tone={same ? 'success' : delta > 0 ? 'danger' : 'signal'}>
      <MixDrawing groups={groups} openShare={openShare} shadeShare={shadeShare} />
    </PlotStage>
    <ControlGroup title="Mix of places">
      <Slider name="Ridge share, open group" min={0} max={100} step={5} value={openShare} format={value => value + '%'} onChange={setOpenShare} />
      <Slider name="Ridge share, shaded group" min={0} max={100} step={5} value={shadeShare} format={value => value + '%'} onChange={setShadeShare} />
    </ControlGroup>
    <Result items={[['Overall mean, open', open.toFixed(1) + ' °C'], ['Overall mean, shaded', shade.toFixed(1) + ' °C'], ['Valley, shaded − open', signed(groups.valley.delta) + ' K'], ['Ridge, shaded − open', signed(groups.ridge.delta) + ' K']]}>
      {same ? 'Both groups have the same mix of places. The overall difference now equals the difference inside each terrain.'
        : delta > 0 ? 'Overall, shade looks warmer. Inside both terrains it is 2 K cooler. The shaded group simply contains more of the hot ridge.'
          : delta === 0 ? 'The mix hides the difference completely. Inside both terrains shade is still 2 K cooler.'
            : delta < -2 ? 'Shade looks even cooler than it is, because the open group contains more of the hot ridge.'
              : 'Shade looks cooler, but by less than 2 K, because the shaded group contains more of the hot ridge.'}
    </Result>
  </Bench>;
}
