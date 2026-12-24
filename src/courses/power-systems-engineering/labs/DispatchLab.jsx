import React, { useState } from 'react';
import { dispatch } from './studies.js';
import { Busbar, c, ControlGroup, Curve, Drawing, FigurePlot, FlowBand, Lab, Legend, Machine, Mark, Metrics, Note, PlotStage, samples, Slider, StagePair, tone, Wire, Workshop } from './LabParts.jsx';

const units = { reserve: { unitA: { maxMw: 50, cost: 20 }, unitB: { maxMw: 60, cost: 35 } }, limit: { unitA: { maxMw: 100, cost: 20 }, unitB: { maxMw: 100, cost: 35 } } };
const [first, second] = [tone.active, tone.current];

function Stack({ result, demandMw }) {
  return <Drawing height={256} maxWidth={440} label={`Unit A supplies ${result.aMw} megawatts and unit B supplies ${result.bMw}.`}>
    {width => <FigurePlot x={40} y={34} w={width - 58} h={164} xDomain={[0, 110]} yDomain={[0, 42]} xTicks={[0, 50, 110]} yTicks={[0, 20, 35]} xLabel="Output, cheapest first (MW)" yLabel="Cost per MWh">{(px, py) => {
      const block = (from, size, max, cost, color, name) => <g><rect x={px(from)} y={py(cost)} width={px(from + max) - px(from)} height={py(0) - py(cost)} fill={color} fillOpacity=".1" stroke={color} strokeWidth="1.6" strokeDasharray="4 4" /><rect x={px(from)} y={py(cost)} width={px(from + size) - px(from)} height={py(0) - py(cost)} fill={color} fillOpacity=".5" /><Mark x={px(from + (size >= 22 ? size / 2 : (size + max) / 2))} y={py(cost / 2) + 5}>{`${name}: ${size}`}</Mark></g>;
      return <>{block(0, result.aMw, 50, 20, first, 'A')}{block(50, result.bMw, 60, 35, second, 'B')}<path d={`M${px(demandMw)} ${py(42)}V${py(0)}`} stroke={tone.voltage} strokeWidth="3.4" /><Mark x={demandMw > 62 ? px(demandMw) - 8 : px(demandMw) + 8} y={py(38)} anchor={demandMw > 62 ? 'end' : 'start'} color={tone.voltage}>demand</Mark></>;
    }}</FigurePlot>}
  </Drawing>;
}

function Ramp({ demandMw, ramp, jump }) {
  const reach = minutes => dispatch({ demandMw, ...units.reserve, rampMwPerMinute: ramp, minutes }).reachableMw;
  return <Drawing height={256} maxWidth={440} label={`Ten minutes after a call the two units can add ${reach(10).toFixed(0)} megawatts. The jump needs ${jump}.`}>
    {width => <FigurePlot x={44} y={34} w={width - 62} h={164} xDomain={[0, 30]} yDomain={[0, 90]} xTicks={[0, 10, 20, 30]} yTicks={[0, 30, 60, 90]} xLabel="Minutes after the call" yLabel="Extra output (MW)">{(px, py) => <>
      <rect x={px(0)} y={py(90)} width={px(10) - px(0)} height={py(0) - py(90)} fill={tone.voltage} fillOpacity=".08" />
      <path d={`M${px(0)} ${py(jump)}H${px(30)}`} stroke={tone.fault} strokeWidth="2.6" strokeDasharray="7 4" />
      <Curve points={samples(reach, 0, 30, 120)} px={px} py={py} tone={second} width={3.4} /><circle cx={px(10)} cy={py(reach(10))} r="6.5" fill={reach(10) >= jump ? tone.active : tone.fault} />
    </>}</FigurePlot>}
  </Drawing>;
}

function Network({ result, demandMw, lineLimitMw }) {
  return <Drawing height={256} maxWidth={440} label={`The line carries ${result.aMw} of the ${lineLimitMw} megawatts it can carry.`}>
    {width => {
      const [b1, b2] = [70, width - 82];
      const full = result.aMw >= lineLimitMw;
      return <>
        <Wire d={`M38 100H${b1}M${b2} 62H${width - 38}M${b2} 140H${width - 61}`} tone={c.ink} width={2.4} /><Machine x={28} y={100} r={18} letter="A" tone={first} /><Machine x={width - 34} y={62} r={18} letter="B" tone={second} /><Workshop x={width - 34} y={152} w={54} /><Busbar x={b1} y1={42} y2={160} /><Busbar x={b2} y1={42} y2={160} />
        <rect x={b1 + 5} y={100 - lineLimitMw * 0.3} width={b2 - b1 - 10} height={Math.max(2, lineLimitMw * 0.6)} fill={full ? tone.limit : c.axis} fillOpacity=".16" stroke={full ? tone.limit : c.axis} strokeWidth="1.6" strokeDasharray="4 4" />
        {result.aMw > 0 && <FlowBand x1={b1 + 6} x2={b2 - 6} y1={100} y2={100} size={result.aMw * 0.5} tone={first} />}
        <Mark x={(b1 + b2) / 2 - 6} y={result.aMw > 0 ? 105 : 90}>{`${result.aMw} MW`}</Mark><Mark x={28} y={142}>{`${result.aMw}`}</Mark><Mark x={width - 34} y={32}>{`${result.bMw}`}</Mark><Mark x={width - 34} y={174}>{`${demandMw}`}</Mark>
        <Mark x={width / 2} y={204} color={full ? tone.limit : c.ink}>{full ? `line full at ${lineLimitMw} MW` : 'line has room'}</Mark><Note x={width / 2} y={226}>{full && result.bMw > 0 ? 'B must make the rest' : 'A supplies everything'}</Note>
      </>;
    }}
  </Drawing>;
}

function Cost({ demandMw, lineLimitMw, result }) {
  const cost = limit => dispatch({ demandMw, ...units.limit, lineLimitMw: limit }).costPerHour;
  return <Drawing height={256} maxWidth={440} label="Cost each hour against the line limit.">
    {width => <FigurePlot x={56} y={34} w={width - 74} h={164} xDomain={[0, 100]} yDomain={[0, 3600]} xTicks={[0, 50, 100]} yTicks={[[0, '0'], [1500, '1,500'], [3000, '3,000']]} xLabel="Line limit (MW)" yLabel="Cost each hour">{(px, py) => <>
      <Curve points={[[0, cost(0)], [demandMw, cost(demandMw)], [100, cost(100)]]} px={px} py={py} tone={tone.voltage} width={3.4} />
      <path d={`M${px(lineLimitMw)} ${py(0)}V${py(result.costPerHour)}`} stroke={c.axis} strokeWidth="1.6" strokeDasharray="4 4" /><circle cx={px(lineLimitMw)} cy={py(result.costPerHour)} r="6.5" fill={tone.voltage} />
      <Mark x={px(100)} y={py(3240)} anchor="end">{lineLimitMw < demandMw ? '1 MW more saves 15' : '1 MW more saves 0'}</Mark>
    </>}</FigurePlot>}
  </Drawing>;
}

export default function DispatchLab({ view = 'reserve' }) {
  const [demandMw, setDemand] = useState(80);
  const [lineLimitMw, setLimit] = useState(50);
  const [ramp, setRamp] = useState(1);
  const [jump, setJump] = useState(15);
  const reserve = view === 'reserve';
  const result = dispatch({ demandMw, ...units[view], ...(reserve ? { rampMwPerMinute: ramp } : { lineLimitMw }) });
  const gap = Math.max(0, jump - result.reachableMw);
  const money = value => `${value.toLocaleString('en-GB')} per hour`;
  return <Lab caption={reserve ? 'A costs 20 for each MWh and B costs 35, so A is filled first. The filled part is in use and the outlined part is headroom. Headroom helps only as fast as a unit can raise its output.' : 'A costs 20 for each MWh and B costs 35. A is far away and must use the line. The dashed outline shows how much the line may carry. Each extra megawatt from A replaces one from B.'}>
    <StagePair>
      {reserve ? <><PlotStage formula="the schedule"><Stack result={result} demandMw={demandMw} /></PlotStage><PlotStage formula="how fast more can come"><Ramp {...{ demandMw, ramp, jump }} /></PlotStage></>
        : <><PlotStage formula="two units and one line"><Network {...{ result, demandMw, lineLimitMw }} /></PlotStage><PlotStage formula="cost against the limit"><Cost {...{ result, demandMw, lineLimitMw }} /></PlotStage></>}
    </StagePair>
    {reserve && <Legend items={[['Unit A', first], ['Unit B, and the extra output', second], ['Jump in demand', tone.fault]]} />}
    <ControlGroup title={reserve ? 'Forecast and surprise' : 'Demand and line'}>
      <Slider name="Demand" value={demandMw} min={reserve ? 20 : 10} max={100} step={5} format={value => `${value} MW`} onChange={setDemand} />
      {reserve ? <><Slider name="Ramp of each unit" value={ramp} min={0.5} max={5} step={0.5} format={value => `${value} MW/min`} onChange={setRamp} /><Slider name="Jump in demand" value={jump} min={0} max={30} format={value => `${value} MW`} onChange={setJump} /></>
        : <Slider name="Line limit" value={lineLimitMw} min={0} max={100} step={5} format={value => `${value} MW`} onChange={setLimit} />}
    </ControlGroup>
    <Metrics items={reserve ? [['Cost', money(result.costPerHour)], ['Headroom', `${result.headroomMw} MW`], ['Ready in 10 minutes', `${result.reachableMw} MW`], ['Still short then', `${gap} MW`]] : [['From A', `${result.aMw} MW`], ['From B', `${result.bMw} MW`], ['Cost', money(result.costPerHour)]]} />
  </Lab>;
}
