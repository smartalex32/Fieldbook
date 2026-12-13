import React, { useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { PlotStage, StagePair } from '../../../components/lab/LabBench.jsx';
import { Bench, Label, Schematic, tone } from '../../../components/lab/Apparatus.jsx';
import { alertOutcomes } from './models.js';

const count = new Intl.NumberFormat('en', { maximumFractionDigits: 1 }).format;
const percent = value => value + '%';

function Split({ fraction, y }) {
  const width = 310 * fraction;
  return <g transform={'translate(15 ' + y + ')'}>
    <rect width="310" height="22" rx="2" stroke={tone.teal} fill={tone.teal} fillOpacity=".22" />
    <rect width={width} height="22" fill={tone.blue} />
    {fraction > 0 && fraction < 1 && <path d={'M' + width + ' 0v22'} stroke={tone.ink} strokeWidth="2" />}
  </g>;
}

function CountRow({ y, label, left, right, emphasis }) {
  return <g>
    <Label x={15} y={y} anchor="start" size={16}>{label}</Label>
    <Label x={206} y={y} anchor="end" size={17} fill={emphasis ? tone.blue : tone.ink}>{left}</Label>
    <Label x={325} y={y} anchor="end" size={17} fill={emphasis ? tone.teal : tone.ink}>{right}</Label>
  </g>;
}

export default function AlertLab() {
  const [prevalence, setPrevalence] = useState(2);
  const { faulty, healthy, trueAlerts, falseAlerts, alerts, posterior } = alertOutcomes(prevalence / 100, 0.9, 0.05);
  const share = percent((posterior * 100).toFixed(1));
  const missed = count(faulty - trueAlerts);
  const quiet = count(healthy - falseAlerts);
  return <Bench controls={<Slider name="Fault prevalence (%)" value={prevalence} min={0} max={100}
    format={percent} onChange={setPrevalence} />}
    metrics={[
      ['True alerts per 10,000', count(trueAlerts)], ['False alerts per 10,000', count(falseAlerts)],
      ['Fault probability given alert', share],
    ]}
    takeaway={prevalence === 0 ? 'With no faults, every alert is false.' :
      prevalence === 100 ? 'With no healthy checks, every alert is genuine. One fault in ten still goes undetected.' :
      'Only ' + count(alerts) + ' checks trigger alerts. Of those, ' + count(trueAlerts) +
      ' come from faults and ' + count(falseAlerts) + ' from healthy checks.'}
    notes="These are expected counts. The alert rates stay fixed at 90% for faults and 5% for healthy checks. The first bar divides all checks by health. The second uses only alerts.">
    <StagePair>
      <PlotStage formula="10,000 checks" status={percent(prevalence) + ' faulty'}>
        <Schematic width={340} height={223} label={count(faulty) + ' faults, ' + missed + ' missed. ' +
          count(healthy) + ' healthy checks, ' + quiet + ' quiet.'}>
          <Label x={15} y={26} anchor="start" size={16} fill={tone.blue}>Faulty</Label>
          <Label x={325} y={26} anchor="end" size={16} fill={tone.teal}>Healthy</Label>
          <Split fraction={prevalence / 100} y={37} />
          <CountRow y={92} label="State" left="Faulty" right="Healthy" emphasis />
          <path d="M15 102H325 M15 177H325" stroke={tone.axis} />
          <CountRow y={129} label="Alert" left={count(trueAlerts)} right={count(falseAlerts)} emphasis />
          <CountRow y={162} label="No alert" left={missed} right={quiet} />
          <CountRow y={204} label="Total" left={count(faulty)} right={count(healthy)} />
        </Schematic>
      </PlotStage>
      <PlotStage formula="Among alerts" status={count(alerts) + ' alerts'}>
        <Schematic width={340} height={223} label={share + ' of expected alerts indicate a fault'}>
          <Label x={15} y={26} anchor="start" size={16} fill={tone.blue}>True alerts</Label>
          <Label x={325} y={26} anchor="end" size={16} fill={tone.teal}>False alerts</Label>
          <Split fraction={posterior} y={37} />
          <Label x={170} y={104} size={18}>{count(trueAlerts)} ÷ {count(alerts)}</Label>
          <Label x={170} y={157} size={38} fill={tone.blue}>{share}</Label>
          <Label x={170} y={194} size={16}>of alerts indicate a fault</Label>
        </Schematic>
      </PlotStage>
    </StagePair>
  </Bench>;
}
