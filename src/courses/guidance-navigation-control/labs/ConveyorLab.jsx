import React, { useState } from 'react';
import { conveyorSteady } from './plants.js';
import { Arrow, Box, ChipToggle, ControlGroup, Conveyor, Drawing, inUnit, Lab, Label, Metrics, PlotStage, Route, Slider, StagePair, Sum, tone } from './LabParts.jsx';

const wanted = 1;
const share = 0.8; // part of the load change that feedforward cancels
const text = value => inUnit('')(value).trim();

function Loop({ gain, load, output, left }) {
  const error = wanted - output;
  return <Drawing height={250} maxWidth={460} label={`Error ${text(error)}, after the controller ${text(gain * error)}, belt speed ${text(output)} metres per second.`}>
    {width => {
      const [first, last] = [34, width - 62];
      const boxX = width / 2 - 52;
      return <>
        <Label x={8} y={20} anchor="start" size={13} tone={tone.wanted}>{`wanted ${text(wanted)}`}</Label>
        <Arrow x1={first} y1={28} x2={first} y2={80} color={tone.wanted} />
        <Sum x={first} y={96} />
        <Label x={first - 16} y={124} size={15} tone={tone.sensed}>−</Label>
        <Arrow x1={first + 14} y1={96} x2={boxX - 3} y2={96} color={tone.fault} />
        <Label x={first + 10} y={60} anchor="start" size={13} tone={tone.fault}>{`error ${text(error)}`}</Label>
        <Box x={boxX} y={74} w={90} h={44} lines={['× ' + gain.toFixed(1)]} tone={tone.body} strong />
        <Arrow x1={boxX + 92} y1={96} x2={last - 15} y2={96} color={tone.body} />
        <Label x={boxX + 45} y={138} size={13}>{`gives ${text(gain * error)}`}</Label>
        <Arrow x1={last} y1={28} x2={last} y2={80} color={tone.fault} />
        <Label x={width - 8} y={20} anchor="end" size={13} tone={tone.fault}>{`load change ${text(load * left)}`}</Label>
        <Sum x={last} y={96} />
        <Arrow x1={last + 14} y1={96} x2={width - 8} y2={96} color={tone.body} />
        <Route points={[[last + 30, 96], [last + 30, 176], [first, 176], [first, 112]]} color={tone.sensed} />
        <Label x={width / 2} y={196} size={13} tone={tone.sensed}>{`measured speed ${text(output)}`}</Label>
        <Label x={width / 2} y={232} size={13} tone={tone.world}>all in m/s, after settling</Label>
      </>;
    }}
  </Drawing>;
}

function Belt({ result, load }) {
  return <Drawing height={250} maxWidth={460} label={`Belt speed ${text(result.output)} metres per second, with ${text(wanted)} wanted.`}>
    {width => {
      const s = (width - 60) / 1.4;
      const at = value => 24 + Math.max(0, value) * s;
      return <>
        <Conveyor x={16} y={66} w={width - 32} load={load < -0.01 ? 2 : 1} />
        <Arrow x1={24} y1={26} x2={Math.max(34, at(result.output))} y2={26} color={tone.body} width={4} />
        <Label x={24} y={124} anchor="start" size={13}>How the settled speed is made up</Label>
        <rect x={at(0)} y="136" width={at(result.fromReference) - at(0)} height="26" fill={tone.wanted} fillOpacity=".5" />
        <Label x={24} y={180} anchor="start" size={13} tone={tone.wanted}>{`from the reference ${text(result.fromReference)}`}</Label>
        <rect x={Math.min(at(result.fromReference), at(result.output))} y="136" width={Math.max(1.5, Math.abs(at(result.output) - at(result.fromReference)))} height="26" fill={tone.fault} fillOpacity=".7" />
        <Label x={24} y={200} anchor="start" size={13} tone={tone.fault}>{`from the load change ${text(result.fromDisturbance)}`}</Label>
        <path d={`M${at(wanted)} 14V108M${at(wanted)} 130V168`} stroke={tone.wanted} strokeWidth="2" strokeDasharray="5 4" />
        <Label x={at(wanted)} y={232} size={13} tone={tone.wanted} anchor="end">dashed: 1.00 wanted</Label>
      </>;
    }}
  </Drawing>;
}

export default function ConveyorLab() {
  const [gain, setGain] = useState(4);
  const [load, setLoad] = useState(-0.2);
  const [ahead, setAhead] = useState(false);
  const left = ahead ? 1 - share : 1;
  const result = conveyorSteady({ gain, reference: wanted, disturbance: load, known: ahead ? share : 0 });
  return <Lab caption="Raise the gain and the belt gets closer to the wanted speed, but never quite reaches it. Feedforward deals with the load before the loop sees it. Here its model is not perfect, so it cancels 80% and feedback handles the rest.">
    <StagePair>
      <PlotStage formula="numbers around the loop"><Loop {...{ gain, load, left }} output={result.output} /></PlotStage>
      <PlotStage formula="speed of the belt"><Belt {...{ result, load }} /></PlotStage>
    </StagePair>
    <ControlGroup title="Conveyor">
      <Slider name="Steady loop gain" value={gain} min={0.5} max={12} step={0.5} onChange={setGain} format={value => value.toFixed(1)} />
      <Slider name="Load change" value={load} min={-0.4} max={0.3} step={0.05} onChange={setLoad} format={inUnit('m/s')} />
    </ControlGroup>
    <ChipToggle label="Act on the known load (feedforward)" checked={ahead} onChange={setAhead} />
    <Metrics items={[['Settled belt speed', inUnit('m/s', 3)(result.output)], ['Error left', inUnit('m/s', 3)(wanted - result.output)], ['Share of a disturbance left by feedback', `${(result.sensitivity * 100).toFixed(0)}%`]]} />
  </Lab>;
}
