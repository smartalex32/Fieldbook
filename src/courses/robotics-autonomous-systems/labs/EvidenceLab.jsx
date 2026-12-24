import React, { useState } from 'react';
import { gateBelief, rayOccupancy } from './evidence.js';
import {
  Arrow, c, ControlGroup, Curve, Drawing, FigurePlot, Lab, Label, Legend, Metrics, PlotStage, RoverTop, Segmented, Select, Slider, StagePair, tone,
} from './LabParts.jsx';

const cellCount = 8;
const percent = probability => `${(100 * probability).toFixed(1)}%`;

/** One boardwalk with two gates that look alike. The rover is drawn solid where it probably is. */
function Boardwalk({ belief, count, gate }) {
  return <Drawing height={256} maxWidth={440} label={`Gate A ${percent(belief[0])}, gate B ${percent(belief[1])}.`}>
    {width => <>
      <rect x="6" y="150" width={width - 12} height="66" fill={tone.world} fillOpacity=".12" stroke={tone.world} strokeWidth="1.6" />
      {Array.from({ length: Math.floor((width - 12) / 16) }, (_, index) => <line key={index} x1={14 + index * 16} x2={14 + index * 16} y1="150" y2="216" stroke={c.grid} strokeWidth="1.4" />)}
      {[0.27, 0.73].map((share, index) => {
        const x = width * share;
        const height = belief[index] * 92;
        return <g key={share}>
          <rect x={x - 46} y="146" width="10" height="74" rx="2" fill={tone.world} /><rect x={x + 36} y="146" width="10" height="74" rx="2" fill={tone.world} />
          <g opacity={0.25 + 0.75 * belief[index]}><RoverTop x={x - 4} y={183} scale={0.95} /></g>
          <rect x={x - 22} y={132 - height} width="44" height={height} fill={tone.shoulder} fillOpacity=".35" stroke={tone.shoulder} strokeWidth="2" />
          <line x1={x - 34} x2={x + 34} y1="132" y2="132" stroke={tone.world} strokeWidth="1.6" />
          <Label x={x} y={124 - height} size={13} mono>{percent(belief[index])}</Label>
          <Label x={x} y={244} size={13}>{'gate ' + 'AB'[index]}</Label>
          {index === gate && Array.from({ length: count }, (_, cue) => <circle key={cue} cx={x + 31 + (cue % 3) * 9} cy={122 - Math.floor(cue / 3) * 11} r="3.6" fill={tone.sensed} />)}
        </g>;
      })}
    </>}
  </Drawing>;
}

function BeliefHistory({ reliability, count }) {
  const points = Array.from({ length: 7 }, (_, cues) => [cues, gateBelief(reliability, cues)[0]]);
  return <Drawing height={256} maxWidth={440} label={`After ${count} cues the favoured gate has probability ${percent(points[count][1])}.`}>
    {width => <FigurePlot x={48} y={34} w={width - 64} h={164} xDomain={[0, 6]} yDomain={[0, 1]} xTicks={[0, 2, 4, 6]} yTicks={[[0, '0%'], [0.5, '50%'], [1, '100%']]}
      yLabel="Belief in the favoured gate" xLabel="Cues seen">
      {(px, py) => <>
        <Curve points={points} px={px} py={py} tone={tone.shoulder} />
        {points.map(([cues, value]) => <circle key={cues} cx={px(cues)} cy={py(value)} r={cues === count ? 7 : 3.6} fill={cues === count ? tone.shoulder : c.plot} stroke={tone.shoulder} strokeWidth="2" />)}
      </>}
    </FigurePlot>}
  </Drawing>;
}

/** Beam from a rover at a known position, with the evidence drawn cell by cell underneath. */
function BeamCells({ cells, hit }) {
  const values = cells.map(({ probability, observed }) => observed ? percent(probability) : 'unknown');
  return <Drawing height={270} label={`Chance of occupied in cells 1 to 8: ${values.join(', ')}.`}>
    {width => {
      const left = 50;
      const size = Math.min(62, (width - left - 6) / cellCount);
      const at = index => left + index * size;
      const end = hit ? at(hit - 1) + 3 : at(cellCount);
      return <>
        <RoverTop x={22} y={62} scale={0.86} />
        {cells.map(({ probability, observed }, index) => {
          const color = !observed ? tone.world : probability > 0.5 ? tone.fault : tone.sensed;
          const height = probability * 100;
          return <g key={index}>
            <rect x={at(index)} y="40" width={size} height="44" fill={color} fillOpacity={observed ? 0.12 + Math.abs(probability - 0.5) * 0.9 : 0.06} stroke={color} strokeWidth="1.6" strokeDasharray={observed ? undefined : '3 3'} />
            <Label x={at(index) + size / 2} y={104} size={13} mono tone={c.muted}>{index + 1}</Label>
            <rect x={at(index) + 3} y={236 - height} width={size - 6} height={height} fill={color} fillOpacity={observed ? 0.35 : 0.08} stroke={color} strokeWidth="1.8" strokeDasharray={observed ? undefined : '3 3'} />
            <Label x={at(index) + size / 2} y={228 - height} size={13} mono={observed} tone={observed ? c.ink : c.muted}>{observed ? (probability * 100).toFixed(0) : '?'}</Label>
          </g>;
        })}
        {hit > 0 && <rect x={at(hit - 1) + 4} y="46" width={size - 8} height="32" rx="2" fill={tone.world} stroke={c.ink} strokeWidth="1.6" />}
        {cells[0].observed && <Arrow x1={46} y1={62} x2={end} y2={62} color={tone.sensed} width={3} />}
        <line x1={left - 6} x2={at(cellCount)} y1="186" y2="186" stroke={tone.world} strokeWidth="1.4" strokeDasharray="4 4" />
        <line x1={left - 6} x2={at(cellCount)} y1="236" y2="236" stroke={tone.world} strokeWidth="1.6" />
        <Label x={left - 10} y={190} anchor="end" size={13} mono tone={c.muted}>50</Label>
        <Label x={left - 10} y={240} anchor="end" size={13} mono tone={c.muted}>0</Label>
        <Label x={left} y={22} anchor="start" size={13}>the beam from above</Label>
        <Label x={(left + at(cellCount)) / 2} y={262} size={13}>chance occupied (%)</Label>
      </>;
    }}
  </Drawing>;
}

function OccupancyEvidence() {
  const [count, setCount] = useState(1);
  const [hit, setHit] = useState(5);
  const cells = rayOccupancy(cellCount, hit === 0 ? null : hit - 1, count);
  return <Lab caption="Every reading adds the same step of evidence to each cell the beam tells you about. A question mark means that no beam has ever said anything about the cell. That is different from evidence that happens to balance at 50%.">
    <PlotStage formula="one beam, eight cells" status={`${cells.filter(cell => cell.observed).length} of 8 cells seen`}><BeamCells cells={cells} hit={hit} /></PlotStage>
    <Legend items={[['Evidence of free', tone.sensed, 'band'], ['Evidence of occupied', tone.fault, 'band'], ['Never seen', tone.world, 'dashed']]} />
    <ControlGroup title="Readings">
      <Slider name="Observation count" value={count} min={0} max={6} onChange={setCount} />
      <Select name="Range outcome" value={String(hit)} onChange={value => setHit(Number(value))} options={[['5', 'Return in cell 5'], ['3', 'Return in cell 3'], ['0', 'No return']]} />
    </ControlGroup>
    <Metrics items={[['Cells with evidence', `${cells.filter(cell => cell.observed).length} of ${cellCount}`],
      ...[4, 7].map(index => [`Cell ${index + 1}`, cells[index].observed ? percent(cells[index].probability) : 'unknown'])]} />
  </Lab>;
}

function GateEvidence() {
  const [count, setCount] = useState(1);
  const [reliability, setReliability] = useState(80);
  const [gate, setGate] = useState(0);
  const belief = gateBelief(reliability / 100, count, gate);
  return <Lab caption="Each green dot is one independent cue. A cue with 80% reliability fits its favoured gate with likelihood 0.8 and the other with 0.2. At 50% it fits both equally and teaches the rover nothing.">
    <StagePair>
      <PlotStage formula="where is the rover?"><Boardwalk belief={belief} count={count} gate={gate} /></PlotStage>
      <PlotStage formula="belief after each cue"><BeliefHistory reliability={reliability / 100} count={count} /></PlotStage>
    </StagePair>
    <ControlGroup title="Cues">
      <Slider name="Observation count" value={count} min={0} max={6} onChange={setCount} />
      <Slider name="Cue reliability" value={reliability} min={50} max={95} step={5} onChange={setReliability} format={value => `${value}%`} />
    </ControlGroup>
    <Segmented label="Cues favour" value={gate} onChange={setGate} options={[[0, 'Gate A'], [1, 'Gate B']]} />
    <Metrics items={[['Gate A', percent(belief[0])], ['Gate B', percent(belief[1])], ['Before any cue', '50% each']]} />
  </Lab>;
}

export default function EvidenceLab({ mode }) {
  return mode === 'occupancy' ? <OccupancyEvidence /> : <GateEvidence />;
}
