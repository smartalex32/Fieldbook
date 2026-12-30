import React, { useState } from 'react';
import { DualStage, Lab, PlaybackBar, Plot, PlotStage, Schematic, Select, Text, interpolate, number, primary, secondary, tone, usePlayhead } from './LabParts.jsx';
import { thermalScan } from './models.js';

const sharedAxes = { xLabel: 'Temperature (°C)', xDomain: [20, 220], xTicks: [20, 70, 120, 170, 220] };

function Oven({ temp, heat, mass }) {
  return <Schematic height={158} label={`At ${number(temp, 1)} °C, the corrected heat flow is ${number(heat)} mW and the mass is ${number(mass)} mg.`}>
    <rect x="22" y="32" width="316" height="112" rx="12" fill={primary} fillOpacity={0.03 + 0.1 * temp / 220} stroke={tone.axis} strokeWidth="1.7" />
    <Text x={180} y={21}>Oven · {number(temp, 1)} °C</Text>
    <Text x={180} y={55} fill={primary}>Corrected flow · {number(heat)} mW</Text>
    {[99, 261].map((x, i) => <g key={x}>
      <path d={`M${x - 39} 68l9 27h60l9 -27`} stroke={tone.axis} strokeWidth="2" fill={tone.card} />
      {i === 1 && <rect x={x - 30} y={94 - 1.8 * mass} width={60} height={1.8 * mass} fill={secondary} fillOpacity=".7" />}
      <Text x={x} y={116}>{i ? 'N-04 · ' + number(mass) + ' mg' : 'Reference'}</Text>
    </g>)}
    <path d={'M42 131' + 'l6 -5 6 5'.repeat(23)} stroke={primary} strokeWidth="3" fill="none" />
  </Schematic>;
}

export default function Thermal({ scan = 'first' }) {
  const [view, setView] = useState(scan === 'second' ? 'second' : 'first');
  const { rows, rate, featureEnergy, loss } = thermalScan(view === 'second');
  const clock = usePlayhead({ duration: rows.at(-1).timeS, rate: 50, initial: 160, step: 40 });
  const read = field => interpolate(rows.map(row => [row.timeS, row[field]]), clock.time);
  const temp = read('tempC');
  const flow = read('flowMw');
  const mass = read('massMg');
  const cursor = (value, color) => (x, y, top, bottom) => <g>
    <rect x={x(80)} y={top} width={x(120) - x(80)} height={bottom - top} fill={tone.violet} fillOpacity=".10" />
    <path d={`M${x(temp)} ${top}V${bottom}`} stroke={tone.ink} strokeDasharray="4 3" strokeWidth="1.6" />
    <circle cx={x(temp)} cy={y(value)} r="6" stroke={color} strokeWidth="2" fill={tone.plot} />
  </g>;
  return <Lab controls={<Select label="Heating record" value={view} change={setView}
    choices={[[ 'first', 'First heating' ], [ 'second', 'Second heating after cooling' ]]} />}
    metrics={[
      ['Average oven ramp', rate + ' °C/min'],
      ['Starting mass', number(rows[0].massMg) + ' mg'],
      ['Atmosphere', 'Unspecified'],
      ['Heat absorbed from 80 to 120 °C', number(featureEnergy) + ' J/g'],
      ['Mass loss in this scan', number(loss) + '%'],
    ]}
    headers={['Temperature (°C)', 'Elapsed (s)', 'Corrected flow (mW)', 'Mass (mg)']}
    rows={rows.map(row => [row.tempC, row.timeS, row.flowMw, row.massMg])}
    interpretation={view === 'first' ? 'In this synthetic N-04 scan the 100 °C heat feature has no resolved mass loss. A smaller heat peak near 180 °C comes with mass loss, so it may be linked to material leaving. The 24 J/g covers only the peak from 80 to 120 °C. Another measurement would be needed to identify what left.' : 'This synthetic repeat on N-04 starts with the 8.2 mg left after cooling. The heat feature is absent and the mass holds steady. The earlier loss still counts in the history of the film.'}>
    <PlotStage formula="Heating programme" status={rate + ' °C/min'}
      captionLeft="Schematic pans. The readout follows straight lines between recorded points.">
      <Oven temp={temp} heat={flow} mass={mass} />
      <div className="characterization-stage-foot">
        <PlaybackBar playing={clock.playing} onTogglePlay={clock.toggle} onReset={clock.reset} onStep={clock.step}
          stepLabel="+40 s" readout={clock.time.toFixed(1) + ' s'} />
      </div>
    </PlotStage>
    <DualStage>
      <PlotStage formula="Corrected heat flow" status="Absorption ↑">
        <Plot axes={{ ...sharedAxes, label: 'Synthetic baseline-corrected differential heat flow',
          yLabel: 'Heat flow (mW)', yDomain: [-1, 7], yTicks: [0, 2, 4, 6] }}
          series={[{ name: 'Corrected flow', values: rows.map(({ tempC, flowMw }) => [tempC, flowMw]), legend: false }]}
          caption="Positive heat flow is absorption. The 80–120 °C area is divided by starting mass.">
          {cursor(flow, primary)}
        </Plot>
      </PlotStage>
      <PlotStage formula="Mass remaining" status="Same ramp">
        <Plot axes={{ ...sharedAxes, label: 'Synthetic mass during the same temperature programme',
          yLabel: 'Mass (mg)', yDomain: [7.5, 10.5], yTicks: [8, 9, 10] }}
          series={[{ name: 'Mass', tone: secondary, values: rows.map(({ tempC, massMg }) => [tempC, massMg]), legend: false }]}
          caption="Mass readings in mg. The percentage uses the starting mass for the selected run.">
          {cursor(mass, secondary)}
        </Plot>
      </PlotStage>
    </DualStage>
  </Lab>;
}
