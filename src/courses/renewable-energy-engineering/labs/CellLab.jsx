import React, { useState } from 'react';
import { Arrow, Box, c, count, ControlGroup, Curve, Drawing, FigurePlot, Lab, Label, Legend, Mark, Metrics, Playback, PlotStage, Segmented, Slider, StagePair, tone, usePlayhead, Wire } from './LabParts.jsx';

const capacityAh = 100;

function Paths({ mode, share, time }) {
  const discharge = mode === 'discharge';
  return <Drawing height={256} maxWidth={440} label={`${discharge ? 'Discharging' : 'Charging'}. Electrons take the outside wire ${discharge ? 'from negative to positive' : 'from positive to negative'}, and ions cross inside in the same direction.`}>
    {width => {
      const [left, right] = [42, width - 42]; const [top, cellTop, cellEnd] = [44, 112, 204]; const plate = 44; const rise = cellTop - top; const path = 2 * rise + right - left;
      const onWire = s => (s < rise ? [left, cellTop - s] : s < rise + right - left ? [left + s - rise, top] : [right, top + s - rise - (right - left)]);
      const flow = k => { const at = ((k / 9 + time * 0.09) % 1); return discharge ? at : 1 - at; };
      const inside = [left + plate / 2 + 8, right - plate / 2 - 8];
      const stored = discharge ? 1 - share : share;
      return <>
        <Wire d={`M${left} ${cellTop}V${top}H${right}V${cellTop}`} tone={tone.electric} width={2.4} />
        <rect x={left - plate / 2} y={cellTop} width={right - left + plate} height={cellEnd - cellTop} rx="5" fill={tone.flow} fillOpacity=".08" stroke={tone.world} strokeWidth="2" /><rect x={left - plate / 2} y={cellTop} width={plate} height={cellEnd - cellTop} fill={c.axis} fillOpacity=".35" /><rect x={right - plate / 2} y={cellTop} width={plate} height={cellEnd - cellTop} fill={tone.stored} fillOpacity=".3" /><Wire d={`M${width / 2} ${cellTop}V${cellEnd}`} tone={c.ink} dash="4 4" width={2} />
        {Array.from({ length: 12 }, (_, k) => { const inLeft = k < Math.round(12 * stored); const slot = inLeft ? k : k - Math.round(12 * stored); return <circle key={'s' + k} cx={(inLeft ? left : right) - 13 + (slot % 3) * 13} cy={cellTop + 16 + Math.floor(slot / 3) * 20} r="4.6" fill={tone.heat} />; })}
        {Array.from({ length: 3 }, (_, k) => { const at = ((k / 3 + time * 0.12) % 1); const x = inside[0] + (inside[1] - inside[0]) * (discharge ? at : 1 - at); return <circle key={'i' + k} cx={x} cy={cellTop + 24 + k * 23} r="6" fill={tone.heat} />; })}
        {Array.from({ length: 9 }, (_, k) => { const [x, y] = onWire(flow(k) * path); return <circle key={k} cx={x} cy={y} r="4.6" fill={tone.electric} />; })}
        <Box x={width / 2 - 38} y={top - 17} w={76} h={34} lines={[discharge ? 'load' : 'charger']} tone={c.ink} size={13} /><Arrow x1={discharge ? left + 24 : right - 24} y1={78} x2={discharge ? right - 24 : left + 24} y2={78} color={tone.electric} width={2} /><Mark x={width / 2} y={98} color={tone.electric}>electrons</Mark>
        <Mark x={left} y={224}>negative</Mark><Mark x={right} y={224}>positive</Mark><Mark x={width / 2} y={244} color={tone.heat}>lithium ions</Mark><Label x={left} y={cellEnd - 6} size={16}>−</Label><Label x={right} y={cellEnd - 6} size={16}>+</Label>
      </>;
    }}
  </Drawing>;
}

function Charge({ mode, hours, currentA, end }) {
  const at = hour => { const moved = Math.min(1, currentA * hour / capacityAh); return 100 * (mode === 'discharge' ? 1 - moved : moved); };
  return <Drawing height={256} maxWidth={440} label={`Charge left in the cell after ${count(hours, 1)} hours: ${count(at(hours))} amp-hours.`}>
    {width => <FigurePlot x={46} y={34} w={width - 64} h={166} xDomain={[0, 10]} yDomain={[0, 100]} xTicks={[0, 5, 10]} yTicks={[0, 50, 100]} xLabel="Time (h)" yLabel="Charge held (Ah)">{(px, py) => <><Curve points={[[0, at(0)], [end, at(end)], [10, at(10)]]} px={px} py={py} tone={tone.stored} width={3} /><path d={`M${px(hours)} ${py(0)}V${py(100)}`} stroke={c.ink} strokeWidth="1.5" strokeDasharray="4 3" /><circle cx={px(hours)} cy={py(at(hours))} r="6" fill={tone.stored} /></>}</FigurePlot>}
  </Drawing>;
}

export default function CellLab() {
  const [mode, setMode] = useState('discharge');
  const [currentA, setCurrent] = useState(20);
  const end = capacityAh / currentA;
  const time = usePlayhead({ duration: end, rate: 0.5, step: 0.25, initial: end * 0.3 });
  const share = Math.min(1, currentA * time.time / capacityAh);
  const held = capacityAh * (mode === 'discharge' ? 1 - share : share);
  return <Lab caption="Electrons cannot pass the separator, shown as the dashed line, so they take the wire. Ions cannot take the wire, so they cross inside. For each electron that goes round, one lithium ion crosses. The dots only show the direction. A real cell holds far more of both.">
    <StagePair>
      <PlotStage formula={mode === 'discharge' ? 'discharging' : 'charging'}><Paths mode={mode} share={share} time={time.time * currentA / 5} /></PlotStage>
      <PlotStage formula="charge in the cell"><Charge {...{ mode, currentA, end }} hours={time.time} /></PlotStage>
    </StagePair>
    <Playback clock={time} stepLabel="Step 15 minutes" readout={`${count(time.time, 1)} h`} />
    <Legend items={[['Electrons', tone.electric], ['Lithium ions', tone.heat], ['Charge held', tone.stored]]} />
    <ControlGroup title="Cell of 100 Ah">
      <Segmented label="Direction" value={mode} onChange={setMode} options={[['discharge', 'Discharge'], ['charge', 'Charge']]} />
      <Slider name="Current" value={currentA} min={10} max={50} step={5} format={value => `${value} A`} onChange={setCurrent} />
    </ControlGroup>
    <Metrics items={[['Charge still held', `${count(held)} Ah`], ['Time for a full run', `${count(end, 1)} h`], ['Power at 3.2 V', `${count(currentA * 3.2)} W`]]} />
  </Lab>;
}
