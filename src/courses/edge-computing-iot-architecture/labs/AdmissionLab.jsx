import React from 'react';
import { ControlGroup, LabInstrument, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Legend, Metrics } from '../../../components/lab/PlotKit.jsx';
import { Arrow, c, Cross, Device, Drawing, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Note, tone } from '../figures/parts.jsx';
import { useSettings } from './controls.jsx';
import { admission, visitors } from './fleet-model.js';

const checks = [
  { question: 'Do I know the signer?', evidence: ({ signer }) => `signed by ${signer}` },
  { question: 'Does it hold the key?', evidence: ({ key }) => key ? 'signed my random number' : 'cannot sign my number' },
  { question: 'Is it still allowed in?', evidence: ({ blocked }) => blocked ? 'on the blocked list' : 'not on the blocked list' },
  { question: 'May it report this?', evidence: (_, cluster) => `asks: cluster ${cluster}, allowed: 3` },
];

function GateDrawing({ result, cluster }) {
  const { device, stop } = result;
  const bottom = 62 + checks.length * 56;
  return <Drawing height={bottom + 68} maxWidth={520} label={`${device.name} ${stop === null ? 'passes all four checks and its report is stored.' : `is stopped at the check: ${checks[stop].question}`}`}>
    {width => {
      const line = 44;
      const end = stop === null ? bottom + 6 : 62 + stop * 56 + 6;
      return <>
        <Device kind="gateway" x={line} y={26} tone={device.blocked ? tone.idle : tone.compute} /><Note x={76} y={23} anchor="start" weight={700}>{device.name}</Note><Note x={76} y={41} anchor="start" weight={500} tone={c.muted}>{`wants to report for cluster ${cluster}`}</Note>
        {checks.map(({ question, evidence }, index) => {
          const y = 62 + index * 56;
          const reached = stop === null || index <= stop;
          const failed = index === stop;
          const color = !reached ? tone.idle : failed ? tone.fault : tone.decision;
          return <g key={question}>
            <rect x="14" y={y + 12} width={width - 28} height="42" rx="5" fill={color} fillOpacity={reached ? 0.14 : 0.04} stroke={color} strokeWidth={failed ? 2.6 : 1.5} strokeDasharray={reached ? undefined : '4 3'} />
            <Note x={76} y={y + 29} anchor="start" halo="none">{question}</Note><Note x={76} y={y + 46} anchor="start" weight={500} halo="none" tone={failed ? tone.fault : c.muted}>{reached ? evidence(device, cluster) : 'not asked any more'}</Note>
            {reached && !failed && <Tick x={width - 32} y={y + 26} />}
          </g>;
        })}
        <Arrow x1={line} y1={52} x2={line} y2={end} color={stop === null ? tone.decision : tone.fault} width={4} head={12} />
        {stop !== null && <Cross x={line} y={62 + stop * 56 + 33} size={8} />}
        <Device kind="database" x={line} y={bottom + 34} tone={stop === null ? tone.decision : tone.idle} /><Note x={76} y={bottom + 39} anchor="start" tone={stop === null ? tone.decision : tone.fault}>{stop === null ? 'report is stored' : 'nothing is stored'}</Note>
      </>;
    }}
  </Drawing>;
}

const reason = [
  'The certificate looks complete, but nobody the centre trusts has signed it.',
  'The copy has the right certificate. Without the private key, it cannot prove that it is G3.',
  'The old gateway still has a valid key. It is out because the operator has blocked it.',
  'The device is really G3. It simply has no permission for cluster 4.',
];

export default function AdmissionLab(options) {
  const [{ visitor, cluster }, set] = useSettings({ visitor: 'copy', cluster: 3 }, options);
  const result = admission({ visitor, cluster });
  return (
    <LabInstrument className="system-lab edge-lab">
      <PlotStage formula="four questions at the regional centre" status={result.admitted ? 'Stored' : 'Refused'} tone={result.admitted ? 'success' : 'danger'}>
        <GateDrawing result={result} cluster={cluster} />
      </PlotStage>
      <Legend items={[['Passed', tone.decision, 'band'], ['Stopped here', tone.fault, 'band'], ['Not reached', tone.idle, 'dashed']]} />
      <ControlGroup title="Who connects">
        <Segmented label="Device" value={visitor} onChange={value => set('visitor', value)} options={Object.entries(visitors).map(([id, { name }]) => [id, name])} />
        <Segmented label="Reports for" value={cluster} onChange={value => set('cluster', value)} options={[[3, 'Cluster 3'], [4, 'Cluster 4']]} />
      </ControlGroup>
      <div aria-live="polite">
        <p className="edge-event">{result.admitted ? 'G3 has proved who it is and may speak for cluster 3.' : reason[result.stop]}</p>
        <Metrics items={[['Identity', result.stop === null || result.stop === 3 ? 'proved' : result.stop === 2 ? 'proved, but blocked' : 'not proved'], ['Permission', result.admitted ? 'granted' : result.stop === 3 ? 'missing' : 'not checked']]} />
      </div>
      <p className="lab-caption">The first three questions are about identity. The last one is about permission. The first “no” ends the attempt.</p>
    </LabInstrument>
  );
}
