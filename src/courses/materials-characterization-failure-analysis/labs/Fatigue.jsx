import {runouts} from '../figures/mechanical.jsx';
import React, { useState } from 'react';
import { Arrow, DualStage, Lab, PlotStage, Schematic, Select, Text, number, primary, secondary, tone } from './LabParts.jsx';
import { cycleExtremes, fatigueSummary } from './models.js';

// The stress ratio fixes both extrema. The waveform between them is illustrative.
function LoadingCycle({ amplitude }) {
  const { high, mean, low } = cycleExtremes(amplitude);
  const y = stress => 210 - stress * 0.38;
  const points = Array.from({ length: 121 }, (_, index) =>
    [94 + 2 * index, y(mean - amplitude * Math.cos(Math.PI * index / 30))].join(','));
  return <Schematic height={258} label={`Illustrative tension cycles at 10 Hz, alternating between ${number(low, 1)} and ${number(high, 1)} MPa.`}>
    <Text x={20} y={24} anchor="start">Stress (MPa)</Text>
    <Text x={334} y={24} anchor="end" fill={tone.muted}>10 Hz · R = 0.1</Text>
    <path d="M94 42V210H334" fill="none" stroke={tone.axis} strokeWidth="1.5" />
    {[high, mean, low].map((value, index) => <g key={value}>
      <path d={`M94 ${y(value)}H334`} stroke={index === 1 ? secondary : tone.axis} strokeWidth="1.5" strokeDasharray={index === 1 ? '6 4' : '2 4'} />
      <Text x={86} y={y(value) + 4} anchor="end" fill={index === 1 ? secondary : tone.muted}>
        {['max', 'mean', 'min'][index]} {number(value, 1)}
      </Text>
    </g>)}
    <polyline points={points.join(' ')} fill="none" stroke={primary} strokeWidth="3" />
    <Arrow x1={214} x2={214} y1={y(high)} y2={y(mean)} doubleEnded color={tone.ink} width={1.5} />
    <Text x={214} y={y(mean + amplitude / 2) + 4} mono>{amplitude}</Text>
    {[0, 100, 200].map(time => <Text key={time} x={94 + 1.2 * time} y={228} mono>{time}</Text>)}
    <Text x={214} y={250}>Time (ms)</Text>
  </Schematic>;
}

export default function Fatigue({ amplitude = 120 }) {
  const [load, setLoad] = useState(amplitude === 180 ? '180' : '120');
  const { rows, failures, median, omitted } = fatigueSummary(Number(load));
  return <Lab controls={<Select label="Stress amplitude" value={load} change={setLoad}
    choices={[[ '120', '120 MPa' ], [ '180', '180 MPa' ]]} />}
    metrics={[
      ['Specimens / recorded failures', rows.length + ' / ' + failures],
      ['Maximum stress', number(cycleExtremes(Number(load)).high) + ' MPa'],
      ['Omitted invalid records', omitted],
      ['Sample median of failure lives', median == null ? 'Unresolved' : median.toLocaleString('en-US') + ' cycles'],
    ]}
    status={median == null ? 'Runouts bound the life but leave the median unresolved in this group.' : undefined}
    headers={['Specimen', 'Amplitude (MPa)', 'Cycles', 'Outcome', 'Stress ratio']}
    rows={rows.map(record => [record.id, load, record.cycles.toLocaleString('en-US'),
      record.status === 'runout' ? 'Runout · survived through stop' : 'Recorded failure', '0.1'])}
    interpretation={'These synthetic groups use a stress ratio of 0.1 in dry air at 23 °C and 10 Hz. The alloy is stronger than A-T1. Every peak stays below its assumed tensile strength of 600 MPa. A solid dot marks failure. An open circle and arrow mark survival through the stop. ' +
      (median==null ? 'Two specimens survived one million cycles, so the middle life exceeds one million but its value is unknown.' :
        'All three broke, so the middle life is 300,000 cycles.') + ' Three tests cannot show that a stress is safe forever.'}>
    <DualStage>
      <PlotStage formula="Amplitude = (max − min) ÷ 2" status={load + ' MPa'}
        captionLeft="Two illustrative cycles. The load stays tensile even at its minimum.">
        <LoadingCycle amplitude={Number(load)} />
      </PlotStage>
      <PlotStage formula="Cycles to failure or stop" status={rows.length - failures + ' runouts'} tone={median == null ? 'signal' : 'primary'}>
        <Schematic width={400} height={242} label={`Fatigue at ${load} MPa. Each tenfold step takes the same width. ${rows.map(r=>r.id+' '+r.status+' at '+r.cycles).join(', ')}`}>
          {runouts(Number(load))}
        </Schematic>
        <p className="lab-caption">Each tenfold step has equal width. Separate rows keep equal stopping counts visible.</p>
      </PlotStage>
    </DualStage>
  </Lab>;
}
