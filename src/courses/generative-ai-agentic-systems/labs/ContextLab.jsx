import React, { useState } from 'react';
import { ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { contextBudget } from './models.js';

const window = 4096;
const fixed = 384;
const excerpt = 512;
const tokens = value => value.toLocaleString('en') + ' tokens';

function Shelf({ history, reserve, evidence, overage }) {
  return <Drawing height={136} maxWidth={700} label={overage ? `The request is ${overage} tokens over the window.` : `${evidence} tokens are free for evidence.`}>
    {width => {
      const scale = (width - 8) / 6016;
      const edge = 4 + window * scale;
      const shelf = 4 + (fixed + history) * scale;
      const parts = [[4, fixed, tone.app], [4 + fixed * scale, history, tone.ask], [shelf + evidence * scale, reserve, tone.model]];
      return <>
        <Label x={4 + window * scale / 2} y={16} size={13} weight={700}>4,096-token window</Label>
        {parts.map(([x, count, colour]) => count > 0 && <rect key={colour} x={x} y="32" width={count * scale} height="50" fill={colour} fillOpacity=".32" stroke={colour} strokeWidth="1.6" />)}
        <rect x={shelf} y="32" width={evidence * scale} height="50" fill={tone.evidence} fillOpacity=".08" />
        {Array.from({ length: Math.floor(evidence / excerpt) }, (_, index) => <g key={index}>
          <rect x={shelf + index * excerpt * scale + 1} y="34" width={excerpt * scale - 2} height="46" rx="2" fill={tone.evidence} fillOpacity=".3" stroke={tone.evidence} strokeWidth="1.6" />
          <Label x={shelf + (index + 0.5) * excerpt * scale} y={62} size={13} halo="none">{index + 1}</Label>
        </g>)}
        {overage > 0 && <rect x={edge} y="28" width={overage * scale} height="58" fill={tone.stop} fillOpacity=".3" stroke={tone.stop} strokeWidth="2" strokeDasharray="4 3" />}
        <rect x="4" y="27" width={window * scale} height="60" rx="4" fill="none" stroke={c.ink} strokeWidth="2.6" />
        <Label x={overage ? width - 4 : 4} y={114} anchor={overage ? 'end' : 'start'} size={13} tone={overage ? tone.stop : tone.evidence}>
          {overage ? tokens(overage) + ' stick out' : tokens(evidence) + ' free for excerpts'}</Label>
      </>;
    }}
  </Drawing>;
}

export default function ContextLab() {
  const [history, setHistory] = useState(512);
  const [reserve, setReserve] = useState(768);
  const { evidence, overage } = contextBudget(window, fixed, history, reserve);
  const whole = Math.floor(evidence / excerpt);
  return <Bench>
    <PlotStage formula="everything shares one shelf" status={overage ? 'Too long to send' : whole ? 'Room for evidence' : 'No whole excerpt fits'} tone={overage ? 'danger' : whole ? 'success' : 'signal'}>
      <Shelf history={history} reserve={reserve} evidence={evidence} overage={overage} />
    </PlotStage>
    <Legend items={[['Rules and question', tone.app, 'band'], ['History', tone.ask, 'band'], ['Kept for the answer', tone.model, 'band'], ['Excerpts of 512', tone.evidence, 'band']]} />
    <ControlGroup title="Share out the window">
      <Slider name="Selected history (tokens)" min={0} max={4096} step={128} value={history} onChange={setHistory} />
      <Slider name="Reserved output (tokens)" min={128} max={1536} step={128} value={reserve} onChange={setReserve} />
    </ControlGroup>
    <Result items={[['Evidence capacity', tokens(evidence)], ['Whole excerpts that fit', whole], ['Overage before evidence', tokens(overage)]]}>
      {overage ? 'The request is too long before a single excerpt is added. Shorten the history or the answer.'
        : whole ? `There is room for ${whole} whole ${whole === 1 ? 'excerpt' : 'excerpts'} of the manual.` : 'The request fits, but the answer would have no manual excerpt to rely on.'}
    </Result>
    <p className="lab-caption">The rules and the question take a fixed 384 tokens. Each excerpt is 512 tokens long.</p>
  </Bench>;
}
