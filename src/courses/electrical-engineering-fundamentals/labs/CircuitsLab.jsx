import React, { useState } from 'react';
import { StagePair, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Slider, fixed } from '../../../components/lab/PlotKit.jsx';
import { Arrow } from '../../../components/lab/FigureKit.jsx';
import { Bench, Label, Playback, Schematic, Trace, tone, usePlayhead } from '../../../components/lab/Apparatus.jsx';
import { Flow, Joint, Resistor, Source, Switch, Wire } from './circuit.jsx';
import { divider, ohmicLoad } from './models.js';

const ohms = value => value + ' Ω';
const volts = value => value.toFixed(2) + ' V';
const milliamps = value => (value * 1000).toFixed(3) + ' mA';

/** Dots drift at a pace proportional to current; the absolute pace is a display choice. */
const pxPerSecondPerMilliamp = 5;

/* ───────────────────────── Voltage, current and resistance ───────────────────────── */

function OhmScene({ voltage, resistance, current, power, offset }) {
  const loop = [[70, 64], [330, 64], [330, 196], [70, 196], [70, 64]];
  const heat = Math.min(1, power / 0.25);
  return <Schematic height={252}
    label={`A ${fixed(voltage, 1)} volt source drives ${fixed(current * 1000, 3)} milliamps through a ${resistance} ohm resistor, which turns ${fixed(power * 1000, 2)} milliwatts into heat.`}>
    <Label x={12} y={24} anchor="start" size={15}>Circuit</Label>
    <rect x={312} y={96} width={36} height={68} rx="8" fill={tone.rose} fillOpacity={0.05 + 0.35 * heat} />
    <Wire points={[[70, 100], [70, 64], [330, 64], [330, 100]]} />
    <Wire points={[[330, 160], [330, 196], [70, 196], [70, 160]]} />
    <Source from={[70, 160]} to={[70, 100]} />
    <Resistor from={[330, 100]} to={[330, 160]} />
    {current > 0 && <Flow points={loop} offset={offset} color={tone.blue} />}
    <Label x={103} y={136} anchor="start" size={15} mono>{fixed(voltage, 1) + ' V'}</Label>
    <Label x={292} y={126} anchor="end" size={15} mono>{resistance + ' Ω'}</Label>
    <Label x={292} y={146} anchor="end" size={14} weight={500} fill={tone.rose} mono>{fixed(power * 1000, 1) + ' mW'}</Label>
    {current > 0 && <Arrow x1={170} y1={44} x2={230} y2={44} color={tone.blue} width={2.4} head={9} />}
    <Label x={200} y={36} size={15} fill={tone.blue} mono>{'I ' + fixed(current * 1000, 2) + ' mA'}</Label>
    <Label x={200} y={232} size={13.5} weight={500} fill={tone.muted}>dots move at a pace set by the current</Label>
  </Schematic>;
}

export function OhmLab() {
  const [voltage, setVoltage] = useState(5);
  const [resistance, setResistance] = useState(1000);
  const { current, power } = ohmicLoad(voltage, resistance);
  const playhead = usePlayhead({ duration: 220, rate: pxPerSecondPerMilliamp * current * 1000, step: 11, loop: true, disabled: current === 0 });
  const line = r => [[0, 0], [5, ohmicLoad(5, r).current * 1000]];
  return <Bench
    controls={<>
      <Slider name="Source voltage" value={voltage} min={0} max={5} step={0.1} format={volts} onChange={setVoltage} />
      <Slider name="Resistance" value={resistance} min={100} max={2000} step={100} format={ohms} onChange={setResistance} />
    </>}
    metrics={[['Current', milliamps(current)], ['Power', (power * 1000).toFixed(2) + ' mW']]}
    takeaway="For a fixed resistor, current rises in a straight line with voltage. At fixed voltage, doubling resistance halves the current and the heating power."
    notes="Ideal voltage source and linear resistor at a fixed temperature. The dot marks the selected voltage on the current–voltage line. Reference lines show 500 Ω and 2,000 Ω.">
    <StagePair>
      <PlotStage formula="I = V / R" status={current > 0 ? `${fixed(current * 1000, 2)} mA` : 'NO CURRENT'} tone={current > 0 ? 'primary' : 'signal'}>
        <OhmScene voltage={voltage} resistance={resistance} current={current} power={power} offset={playhead.time} />
        <Playback playhead={playhead} readout={current > 0 ? 'Current flow · paced by I' : 'No current to show'} />
      </PlotStage>
      <PlotStage formula="P = V I" status={`${fixed(power * 1000, 1)} mW`}
        captionLeft={`Slope 1/R = ${fixed(1000 / resistance, 2)} mA/V`} captionRight="Dot: selected voltage">
        <Trace label="Resistor current versus voltage with the selected operating point and reference resistances"
          xLabel="Voltage (V)" yLabel="Current (mA)" xRange={[0, 5]} yRange={[0, 52]}
          xTicks={[0, 1, 2, 3, 4, 5]} yTicks={[0, 10, 20, 30, 40, 50]}
          lines={[
            { name: `Selected ${resistance} Ω`, data: line(resistance), tone: tone.blue, width: 3 },
            { name: '500 Ω', data: line(500), tone: tone.muted, pattern: 'dashed', width: 1.6 },
            { name: '2,000 Ω', data: line(2000), tone: tone.muted, pattern: 'dotted', width: 1.8 },
          ]}
          cursor={voltage}
          markers={[{ at: [voltage, current * 1000], tone: tone.amber }]} />
      </PlotStage>
    </StagePair>
  </Bench>;
}

/* ───────────────────────── Loaded voltage divider ───────────────────────── */

const upper = 10_000;
const logTicks = [5, 10, 20, 50, 100, 200, 500, 1000];
const compactLogTicks = [5, 20, 100];

function DividerScene({ voltage, lower, load, connected, result, offset }) {
  const top = 62;
  const bottom = 206;
  const node = [214, top];
  const pace = amps => amps * 1000 * 60;
  return <Schematic height={262}
    label={`Divider with a ${fixed(voltage, 1)} volt source, a 10 kilohm upper leg and a ${lower} kilohm lower leg. The load of ${load} kilohms is ${connected ? 'connected' : 'open'}. Output ${volts(result.outputVoltage)}. Supply current ${milliamps(result.sourceCurrent)}, lower-leg current ${milliamps(result.lowerCurrent)} and load current ${milliamps(result.loadCurrent)}.`}>
    <Label x={12} y={24} anchor="start" size={15}>Divider circuit</Label>
    <Wire points={[[46, 104], [46, top], [86, top]]} />
    <Wire points={[[150, top], [340, top], [340, 80]]} />
    <Wire points={[[214, top], [214, 104]]} />
    <Wire points={[[214, 164], [214, bottom]]} />
    <Wire points={[[340, 118], [340, 132]]} />
    <Wire points={[[340, 192], [340, bottom], [46, bottom], [46, 164]]} />
    <Source from={[46, 164]} to={[46, 104]} />
    <Resistor from={[86, top]} to={[150, top]} />
    <Resistor from={[214, 104]} to={[214, 164]} />
    <Switch from={[340, 80]} to={[340, 118]} closed={connected} color={connected ? tone.ink : tone.muted} />
    <Resistor from={[340, 132]} to={[340, 192]} color={connected ? tone.teal : tone.muted} />
    <Joint x={node[0]} y={node[1]} color={tone.amber} r={5} />
    <Joint x={214} y={bottom} />
    <Joint x={340} y={bottom} />
    {result.sourceCurrent > 0 && <Flow points={[[46, 104], [46, top], [214, top]]} offset={offset * pace(result.sourceCurrent)} color={tone.blue} />}
    {result.lowerCurrent > 0 && <Flow points={[[214, top], [214, bottom]]} offset={offset * pace(result.lowerCurrent)} color={tone.blue} />}
    {result.loadCurrent > 0 && <Flow points={[[214, top], [340, top], [340, bottom], [214, bottom]]} offset={offset * pace(result.loadCurrent)} color={tone.teal} />}
    {result.sourceCurrent > 0 && <Flow points={[[214, bottom], [46, bottom], [46, 164]]} offset={offset * pace(result.sourceCurrent)} color={tone.blue} />}
    <Label x={118} y={44} size={14.5} mono>10 kΩ</Label>
    <Label x={22} y={140} anchor="middle" size={14} mono>{fixed(voltage, 1)}</Label>
    <Label x={22} y={156} anchor="middle" size={13} weight={500} fill={tone.muted}>V</Label>
    <Label x={226} y={138} anchor="start" size={14.5} mono>{lower + ' kΩ'}</Label>
    <Label x={318} y={166} anchor="end" size={14.5} mono fill={connected ? tone.teal : tone.muted}>{load + ' kΩ'}</Label>
    <Label x={352} y={104} anchor="start" size={13.5} weight={500} fill={tone.muted}>{connected ? 'closed' : 'open'}</Label>
    <Label x={214} y={44} size={15} fill={tone.amber} mono>{volts(result.outputVoltage)}</Label>
    <Label x={226} y={196} anchor="start" size={13.5} fill={tone.blue} mono>{milliamps(result.lowerCurrent)}</Label>
    <Label x={130} y={226} size={13.5} fill={tone.blue} mono>{milliamps(result.sourceCurrent) + ' supply'}</Label>
    {connected && <Label x={340} y={226} size={13.5} fill={tone.teal} mono>{milliamps(result.loadCurrent)}</Label>}
    <Label x={200} y={252} size={13.5} weight={500} fill={tone.muted}>0 V return · dots paced by each branch current</Label>
  </Schematic>;
}

export function DividerLab({ initialLoad = 10, initiallyConnected = false, showPort = false }) {
  const [voltage, setVoltage] = useState(5);
  const [lowerResistance, setLowerResistance] = useState(10);
  const [loadResistance, setLoadResistance] = useState(initialLoad);
  const [connected, setConnected] = useState(initiallyConnected);
  const result = divider(voltage, upper, lowerResistance * 1000, connected ? loadResistance * 1000 : null);
  const playhead = usePlayhead({ duration: 600, rate: 1, step: 0.5, loop: true, disabled: voltage === 0 });
  const outputKilohms = result.outputResistance / 1000;
  const preview = divider(voltage, upper, lowerResistance * 1000, loadResistance * 1000);
  const loaded = kilohms => divider(voltage, upper, lowerResistance * 1000, kilohms * 1000).outputVoltage;
  const curve = Array.from({ length: 161 }, (_, index) => {
    const exponent = Math.log10(5) + (3 - Math.log10(5)) * index / 160;
    return [exponent, loaded(10 ** exponent)];
  });
  const drop = result.openVoltage > 0 ? 1 - result.outputVoltage / result.openVoltage : 0;
  const yTop = 5;
  return <Bench
    controls={<>
      <Slider name="Source voltage" value={voltage} min={0} max={5} step={0.1} format={volts} onChange={setVoltage} />
      <Slider name="Lower leg" value={lowerResistance} min={5} max={20} step={1} format={value => value + ' kΩ'} onChange={setLowerResistance} />
      <Slider name="Load resistance" value={loadResistance} min={5} max={1000} step={5} format={value => value + ' kΩ'} onChange={setLoadResistance} />
      <label className="lab-toggle"><input type="checkbox" checked={connected} onChange={event => setConnected(event.target.checked)} /> Connect load</label>
    </>}
    metrics={[
      ['Output voltage', volts(result.outputVoltage), connected && drop > 0.1 ? 'signal' : undefined],
      ['Output to 1 mV', result.outputVoltage.toFixed(3) + ' V'],
      ['Supply current', milliamps(result.sourceCurrent)],
      ['Lower-leg current', milliamps(result.lowerCurrent)],
      ['Load current', milliamps(result.loadCurrent)],
      ['Open-circuit output', volts(result.openVoltage)],
    ]}
    takeaway={voltage === 0 ? 'Both branches are at zero volts. No current flows.' :
      connected ? 'The load draws current through the upper resistor. A load equal to the output resistance halves the open voltage.' :
        'The open switch leaves the lower leg alone. The ring predicts ' + preview.outputVoltage.toFixed(3) + ' V if the load is connected.'}
    notes={showPort ? 'On the port line, each extra milliamp lowers the output by ' + outputKilohms.toFixed(3) + ' V. The two lower currents add to the supply current.'
      : 'The two lower currents add to the supply current. Equal widths on the load axis represent equal ratios of resistance.'}>
    <StagePair>
      <PlotStage formula="I_supply = I_lower + I_load" status={connected ? `LOADED · ${fixed(100 * drop, 1)}% SAG` : 'OPEN CIRCUIT'}
        tone={connected && drop > 0.1 ? 'signal' : connected ? 'primary' : 'success'}>
        <DividerScene voltage={voltage} lower={lowerResistance} load={loadResistance} connected={connected} result={result} offset={playhead.time} />
        <Playback playhead={playhead} readout="Dots paced by branch current" />
      </PlotStage>
      {showPort ? <PlotStage formula="Terminal voltage = open voltage − current × output resistance"
        status={connected ? 'LOAD CONNECTED' : 'OPEN PORT'}>
        <Trace label="Terminal voltage versus current delivered to the load"
          xLabel="Load current (mA)" yLabel="Terminal voltage (V)" xRange={[0,.5]} yRange={[0,3.5]}
          xTicks={[0,.1,.2,.3,.4,.5]} yTicks={[0,1,2,3]}
          lines={[{ name:'Port line', data:[[0,result.openVoltage],[voltage/10,0]], tone:tone.teal }]}
          markers={[{ name:'Present output', at:[result.loadCurrent*1000,result.outputVoltage], tone:tone.ink }]}
          overlay={(x,y)=>!connected && <circle cx={x(preview.loadCurrent*1000)} cy={y(preview.outputVoltage)}
            r="6" fill="none" stroke={tone.amber} strokeWidth="2.5" />} />
      </PlotStage> : <PlotStage formula="V_out = V_oc · R_L / (R_L + R_th)" status={`R_th ${fixed(outputKilohms, 2)} kΩ`}
        captionLeft={`Open circuit ${volts(result.openVoltage)}`} captionRight={connected ? 'Dot: connected load' : 'Ring: load if connected'}>
        <Trace label="Divider output voltage against load resistance on a logarithmic axis, with the open-circuit voltage and the output resistance marked"
          xLabel="Load resistance (kΩ, log scale)" yLabel="Output voltage (V)" xRange={[Math.log10(5), 3]} yRange={[0, yTop]}
          xTicks={[]} yTicks={[0, 1, 2, 3, 4, 5]}
          lines={[{ name: 'Loaded output', data: curve, tone: tone.teal }]}
          limits={[
            { name: 'Open-circuit output', value: result.openVoltage, tone: tone.amber },
            ...(outputKilohms >= 5 ? [{ name: 'Load equals output resistance', value: Math.log10(outputKilohms), vertical: true, tone: tone.muted, pattern: 'dotted' }] : []),
          ]}
          cursor={Math.log10(loadResistance)}
          overlay={(x, y, { top, bottom }) => <g>
            {logTicks.map(tick => {
              const compact = x(3) - x(Math.log10(5)) < 345;
              const show = !compact || compactLogTicks.includes(tick) || tick === 1000;
              return <g key={tick}>
                <line className="gridline" x1={x(Math.log10(tick))} x2={x(Math.log10(tick))} y1={top} y2={bottom} />
                {show && <text x={x(Math.log10(tick))} y={bottom + 18} textAnchor={tick === 1000 ? 'end' : tick === 5 ? 'start' : 'middle'}>{tick}</text>}
              </g>;
            })}
            {!connected && <circle cx={x(Math.log10(loadResistance))} cy={y(loaded(loadResistance))} r="5.5" fill="none" stroke={tone.teal} strokeWidth="2.2" />}
          </g>}
          markers={connected ? [{ at: [Math.log10(loadResistance), result.outputVoltage], tone: tone.teal }] : []} />
      </PlotStage>}
    </StagePair>
  </Bench>;
}
