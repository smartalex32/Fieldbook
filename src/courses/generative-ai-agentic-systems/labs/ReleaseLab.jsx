import React, { useState } from 'react';
import { ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Cross, Drawing, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { candidates, costLimit, liveSystem, releaseCases, releaseGates } from './models.js';

const names = { success: 'Tasks passed', leaks: 'Forbidden reads', cost: 'Cost per task', latency: 'Time for 95% of tasks' };
const top = { success: releaseCases, leaks: 4, cost: 0.008, latency: 5 };
const text = { success: value => value + ' of 40', leaks: String, cost: value => value.toFixed(4) + ' USD', latency: value => value.toFixed(1) + ' s' };

const agreed = { success: 36, latency: 3.5 };

function Meters({ candidate, limits, failed }) {
  return <Drawing height={264} maxWidth={620} label={Object.keys(names).map(key => `${names[key]}: ${text[key](candidate[key])}, limit ${text[key](limits[key])}`).join('. ')}>
    {width => {
      const right = width - 34;
      const px = (key, value) => 8 + value / top[key] * (right - 8);
      return Object.keys(names).map((key, index) => {
        const y = 28 + index * 64;
        const bad = failed.includes(key);
        const colour = bad ? tone.stop : tone.evidence;
        const old = px(key, liveSystem[key]);
        return <g key={key}>
          <Label x={8} y={y - 10} anchor="start" size={13} weight={700}>{names[key]}</Label>
          <Label x={width - 4} y={y - 10} anchor="end" size={13} mono tone={bad ? tone.stop : c.ink}>{text[key](candidate[key])}</Label>
          <rect x="8" y={y} width={right - 8} height="24" fill={c.axis} fillOpacity=".06" stroke={c.axis} />
          {candidate[key] > 0 && <rect x="8" y={y} width={px(key, candidate[key]) - 8} height="24" fill={colour} fillOpacity=".35" stroke={colour} strokeWidth="1.8" />}
          <line x1={px(key, limits[key])} x2={px(key, limits[key])} y1={y - 5} y2={y + 29} stroke={tone.limit} strokeWidth="3" />
          {key in agreed && limits[key] !== agreed[key] && <line x1={px(key, agreed[key])} x2={px(key, agreed[key])} y1={y - 5} y2={y + 29} stroke={tone.limit} strokeWidth="2.4" strokeDasharray="4 3" />}
          <path d={`M${old} ${y + 24}l-6 10h12Z`} fill={tone.state} />
          {bad ? <Cross x={width - 14} y={y + 12} /> : <Tick x={width - 14} y={y + 12} />}
        </g>;
      });
    }}
  </Drawing>;
}

export default function ReleaseLab() {
  const [candidateId, setCandidateId] = useState('fast');
  const [minSuccess, setMinSuccess] = useState(agreed.success);
  const [maxLatency, setMaxLatency] = useState(agreed.latency);
  const candidate = candidates[candidateId];
  const { gates, failed } = releaseGates(candidateId, minSuccess, maxLatency);
  const loosened = !failed.length && releaseGates(candidateId, agreed.success, agreed.latency).failed.length > 0;
  const release = !failed.length && !loosened;
  return <Bench>
    <PlotStage formula="every gate has to pass" status={release ? 'May be released' : loosened ? 'Limit was moved' : 'Hold'} tone={release ? 'success' : loosened ? 'signal' : 'danger'}>
      <Meters candidate={candidate} limits={{ success: minSuccess, leaks: 0, cost: costLimit, latency: maxLatency }} failed={failed} />
    </PlotStage>
    <Legend items={[['Limit', tone.limit], ['Limit agreed before the test', tone.limit, 'dashed'], ['System in use now', tone.state, 'marker'], ['Within the limit', tone.evidence, 'band'], ['Outside it', tone.stop, 'band']]} />
    <ControlGroup title="Candidate">
      <Segmented label="Candidate" value={candidateId} onChange={setCandidateId} options={[['fast', 'Fast'], ['cheap', 'Cheap'], ['steady', 'Steady']]} />
    </ControlGroup>
    <ControlGroup title="Limits, set before the test">
      <Slider name="Tasks that must pass" min={30} max={40} value={minSuccess} format={value => value + ' of 40'} onChange={setMinSuccess} />
      <Slider name="Time allowed for 95% of tasks" min={1.5} max={4.5} step={0.5} value={maxLatency} format={value => value.toFixed(1) + ' s'} onChange={setMaxLatency} />
    </ControlGroup>
    <Result items={[['Gates passed', gates.length - failed.length + ' of 4'], ['Failed', failed.map(key => names[key]).join(', ') || 'none'], ['Decision', release ? 'Release' : 'Keep the current system']]}>
      {failed.includes('leaks') ? 'The forbidden read holds the release, whatever the other limits are.'
        : failed.length ? 'Loosening a limit after seeing the result would only hide the problem. Improve the candidate or keep the current system.'
          : loosened ? 'It passes only because the limit was loosened after the result was known. That is not a reason to release it.'
            : 'All four gates pass. Keep the old set ready in case the live system behaves differently.'}
    </Result>
    <p className="lab-caption">Each system ran on the same 40 invented cases. The cost limit is 0.006 USD, and no forbidden read is allowed. Zero in 40 cases does not prove that it can never happen.</p>
  </Bench>;
}
