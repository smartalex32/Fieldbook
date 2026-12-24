import React, { useState } from 'react';
import { fitCost, sharedFit } from './fusion.js';
import { Bell, c, ControlGroup, Curve, Drawing, FigurePlot, inUnit, Lab, Label, Legend, Metrics, PlotStage, samples, Slider, StagePair, tone } from './LabParts.jsx';

const metres = inUnit('m');

function Readers({ readings, spreads, fit, common }) {
  return <Drawing height={260} maxWidth={440} label={`Two readings at ${readings.join(' and ')} metres, with a weighted fit at ${fit.estimate.toFixed(2)} metres.`}>
    {width => {
      const s = (width - 52) / 14;
      const at = metre => 26 + (metre - 5) * s;
      const scale = 118;
      return <>
        <clipPath id="fit-readers"><rect x="4" y="0" width={width - 8} height="260" /></clipPath>
        <g clipPath="url(#fit-readers)">
          {readings.map((reading, k) => <Bell key={k} mean={reading} variance={spreads[k] ** 2 + common ** 2} px={at} base={118} scale={scale} color={tone.reading} dash={k ? '2 4' : '7 4'} width={2.2} />)}
          <Bell mean={fit.estimate} variance={fit.variance} px={at} base={210} scale={scale * 0.8} color={tone.after} width={3} />
          {common > 0 && <Bell mean={fit.assumed.estimate} variance={fit.assumed.variance} px={at} base={210} scale={scale * 0.8} color={tone.fault} dash="5 4" width={2.2} />}
        </g>
        <path d={`M12 118H${width - 12}M12 210H${width - 12}`} stroke={tone.world} strokeWidth="2" />
        {[6, 10, 14, 18].map(v => <Label key={v} x={at(v)} y={230} size={13} weight={500} tone={c.muted} mono>{String(v)}</Label>)}
        <Label x={12} y={18} anchor="start" size={13} tone={tone.reading}>two readings</Label><Label x={12} y={146} anchor="start" size={13} tone={tone.after}>weighted fit</Label>
        <Label x={width / 2} y={250} size={13}>Position (m)</Label>
      </>;
    }}
  </Drawing>;
}

function Cost({ readings, spreads, fit }) {
  const { estimate } = fit;
  const { lowest, at } = fitCost(readings, spreads, fit);
  // The axis grows with the lowest cost, so the bottom of the curve is always on the chart.
  const top = Math.max(30, Math.ceil((lowest + 20) / 10) * 10);
  const step = top > 50 ? 20 : 10;
  return <Drawing height={260} maxWidth={440} label={`Weighted cost against trial position. The lowest point is ${lowest.toFixed(1)}, at ${estimate.toFixed(2)} metres.`}>
    {width => <FigurePlot x={42} y={32} w={width - 58} h={176} xDomain={[5, 19]} yDomain={[0, top]} xTicks={[6, 10, 14, 18]} yTicks={Array.from({ length: Math.floor(top / step) + 1 }, (_, k) => k * step)} yLabel="Weighted squared misfit" xLabel="Trial position (m)">{(px, py) => <>
      <Curve points={samples(at, 5, 19, 280).filter(([, v]) => v <= top)} px={px} py={py} tone={tone.after} width={3} />
      {readings.map((reading, k) => <path key={k} d={`M${px(reading)} ${py(0)}v-14`} stroke={tone.reading} strokeWidth="4" />)}
      <circle cx={px(estimate)} cy={py(lowest)} r="6.5" fill={tone.after} />
    </>}</FigurePlot>}
  </Drawing>;
}

export default function FitLab() {
  const [second, setSecond] = useState(14);
  const [first, setFirst] = useState(1);
  const [other, setOther] = useState(2);
  const [common, setCommon] = useState(0);
  const readings = [10, second];
  const spreads = [first, other];
  const fit = sharedFit(readings, spreads, common);
  return <Lab caption="The fit moves towards the reading with the smaller spread. An error that shifts both readers equally does not change which reader is better, but no weighting can average it away. It also makes the cost curve flatter, so more positions fit almost as well. The dashed curve treats the readings as independent and claims to be more certain than it is.">
    <StagePair>
      <PlotStage formula="readings and fit" status={common > 0 ? 'errors are shared' : undefined} tone="signal"><Readers {...{ readings, spreads, fit, common }} /></PlotStage>
      <PlotStage formula="find the lowest cost"><Cost {...{ readings, spreads, fit }} /></PlotStage>
    </StagePair>
    <Legend items={[['Readings', tone.reading, 'dashed'], ['Weighted fit', tone.after], ...(common > 0 ? [['Fit that assumes independence', tone.fault, 'dashed']] : [])]} />
    <ControlGroup title="Two readers">
      <Slider name="Reader 1 spread" value={first} min={0.5} max={3} step={0.5} onChange={setFirst} format={inUnit('m', 1)} />
      <Slider name="Reader 2 spread" value={other} min={0.5} max={3} step={0.5} onChange={setOther} format={inUnit('m', 1)} />
      <Slider name="Reader 2 reading" value={second} min={6} max={16} step={1} onChange={setSecond} format={inUnit('m', 0)} />
      <Slider name="Shared error spread" value={common} min={0} max={2} step={0.5} onChange={setCommon} format={inUnit('m', 1)} />
    </ControlGroup>
    <Metrics items={[['Share of reader 1', `${Math.round(fit.weights[0] * 100)}%`], ['Fitted position', metres(fit.estimate)], ['Variance of the fit', inUnit('m²')(fit.variance)], ...(common > 0 ? [['Variance claimed if independent', inUnit('m²')(fit.assumed.variance)]] : [])]} />
  </Lab>;
}
