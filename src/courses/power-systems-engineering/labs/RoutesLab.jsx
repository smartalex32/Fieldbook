import React, { useState } from 'react';
import { parallelRoutes } from './studies.js';
import { Busbar, c, ChipToggle, ControlGroup, Cross, Curve, Drawing, FigurePlot, FlowBand, Lab, Legend, Machine, Mark, Metrics, PlotStage, Slider, StagePair, tone, Wire, Workshop } from './LabParts.jsx';

const limit = 60;

function Network({ demandMw, localMw, result, out }) {
  return <Drawing height={256} maxWidth={440} label={result.flowsMw.map((mw, k) => `Route ${k + 1} carries ${mw.toFixed(0)} megawatts`).join('. ') + '.'}>
    {width => {
      const [b1, b2] = [46, width - 72];
      const used = Math.min(localMw, demandMw);
      return <>
        <Wire d={`M20 78H${b1}M${b2} 60H${width - 55}M${b2} 158H${width - 34}`} tone={c.ink} width={2.4} /><Machine x={20} y={78} r={15} /><Busbar x={b1} y1={28} y2={132} /><Busbar x={b2} y1={28} y2={176} />
        <Workshop x={width - 30} y={74} w={50} /><Mark x={width - 34} y={96}>{`${demandMw}`}</Mark><Machine x={width - 32} y={158} r={16} tone={tone.active} /><Mark x={width - 34} y={194}>{`${used}`}</Mark>
        {[52, 106].map((y, k) => {
          const mw = result.flowsMw[k];
          const gone = out && k === 1;
          return <g key={y}>{gone ? <><Wire d={`M${b1} ${y}H${b2}`} dash="6 5" /><Cross x={(b1 + b2) / 2} y={y} size={9} /></>
            : mw > 0.5 ? <FlowBand x1={b1 + 6} x2={b2 - 6} y1={y} y2={y} size={mw * 0.3} tone={mw > limit ? tone.fault : tone.active} /> : <Wire d={`M${b1} ${y}H${b2}`} tone={c.ink} />}
          {!gone && <Mark x={(b1 + b2) / 2 - 6} y={mw > 0.5 ? y + 5 : y - 8}>{`${mw.toFixed(1)} MW`}</Mark>}</g>;
        })}
        <Mark x={b2 - 14} y={163} anchor="end">local unit</Mark><Mark x={width / 2} y={222}>{`${demandMw} needed, ${used} made locally`}</Mark><Mark x={width / 2} y={242}>{`${result.transferMw} MW must come in`}</Mark>
      </>;
    }}
  </Drawing>;
}

function Loading({ demandMw, localMw, result, out }) {
  const line = share => [[0, 0], [localMw, 0], [120, (120 - localMw) * share]];
  return <Drawing height={256} maxWidth={440} label="Power on route 1 against demand, with both routes and with one route.">
    {width => <FigurePlot x={48} y={34} w={width - 66} h={164} xDomain={[0, 120]} yDomain={[0, 120]} xTicks={[0, 40, 80, 120]} yTicks={[0, 60, 120]} xLabel="Demand (MW)" yLabel="Power on route 1 (MW)">{(px, py) => <>
      <rect x={px(0)} y={py(120)} width={px(120) - px(0)} height={py(limit) - py(120)} fill={tone.fault} fillOpacity=".08" /><path d={`M${px(0)} ${py(limit)}H${px(120)}`} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="7 4" />
      <Curve points={line(0.5)} px={px} py={py} tone={tone.active} width={out ? 2 : 3.4} dash={out ? '3 4' : undefined} /><Curve points={line(1)} px={px} py={py} tone={tone.current} width={out ? 3.4 : 2} dash={out ? undefined : '3 4'} />
      <circle cx={px(demandMw)} cy={py(result.flowsMw[0])} r="6.5" fill={result.flowsMw[0] > limit ? tone.fault : c.ink} />
    </>}</FigurePlot>}
  </Drawing>;
}

export default function RoutesLab() {
  const [demandMw, setDemand] = useState(80);
  const [localMw, setLocal] = useState(0);
  const [out, setOut] = useState(false);
  const result = parallelRoutes({ demandMw, localMw, outOfService: out ? 1 : null });
  const worst = Math.max(...parallelRoutes({ demandMw, localMw, outOfService: 1 }).flowsMw);
  return <Lab caption={`The two routes are alike, so they share the power equally. Each may carry ${limit} MW. When one is out, the other must carry everything.`}>
    <StagePair>
      <PlotStage formula="two routes to the station"><Network {...{ demandMw, localMw, result, out }} /></PlotStage>
      <PlotStage formula="route 1 against its limit"><Loading {...{ demandMw, localMw, result, out }} /></PlotStage>
    </StagePair>
    <Legend items={[['Both routes in use', tone.active], ['One route left', tone.current], [`Limit, ${limit} MW`, tone.limit]]} />
    <ControlGroup title="Event and response">
      <ChipToggle label="Route 2 out of service" checked={out} onChange={setOut} />
      <Slider name="Demand" value={demandMw} min={0} max={120} step={5} format={value => `${value} MW`} onChange={setDemand} />
      <Slider name="Local supply" value={localMw} min={0} max={40} step={5} format={value => `${value} MW`} onChange={setLocal} />
    </ControlGroup>
    <Metrics items={[['Route 1 now', `${result.flowsMw[0].toFixed(1)} MW`], ['Within its limit now', result.flowsMw[0] <= limit ? 'Yes' : `No, ${(result.flowsMw[0] - limit).toFixed(1)} MW over`], ['Would survive losing a route', worst <= limit ? 'Yes' : 'No']]} />
  </Lab>;
}
