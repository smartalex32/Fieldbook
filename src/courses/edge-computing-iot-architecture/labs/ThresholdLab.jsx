import React from 'react';
import { ControlGroup, LabInstrument, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing } from '../../../components/lab/SystemFigure.jsx';
import { Axis, Note, tone } from '../figures/parts.jsx';
import { useSettings } from './controls.jsx';
import { imageScores, thresholdCounts } from './models.js';

const base = 138;

function ScoreDrawing({ tenths, counts }) {
  return <Drawing height={350} label={`Threshold ${(tenths / 10).toFixed(1)}. ${counts.found} of 40 smoke images raise an alert, ${counts.missed} are missed and ${counts.falseAlerts} alerts are false.`}>
    {width => {
      const bin = (width - 28) / 10;
      const x = score => 14 + score * bin * 10;
      const at = x(tenths / 10);
      return <>
        <rect x={at} y="26" width={Math.max(0, width - 14 - at)} height="220" fill={tone.decision} fillOpacity=".12" />
        <Note x={14} y={44} anchor="start" tone={tone.observation}>images with smoke</Note>
        {imageScores.smoke.flatMap((count, index) => Array.from({ length: count }, (_, dot) => {
          const found = index >= tenths;
          return <circle key={index + '-' + dot} cx={x(index / 10) + bin / 2 + (dot % 2 ? 1 : -1) * (count > 1 ? 5 : 0)} cy={base - 6 - Math.floor(dot / 2) * 10} r="4"
            fill={found ? tone.observation : c.plot} stroke={found ? tone.observation : tone.fault} strokeWidth="2" />;
        }))}
        <path d={`M14 ${base}H${width - 14}`} stroke={c.axis} strokeWidth="1.8" />
        {imageScores.clear.map((count, index) => count > 0 && <g key={index}>
          <rect x={x(index / 10) + 2} y={base + 2} width={bin - 4} height={Math.sqrt(count) * 3.2} fill={index >= tenths ? tone.fault : tone.idle} fillOpacity={index >= tenths ? 0.4 : 0.3} stroke={index >= tenths ? tone.fault : tone.idle} />
          <Note x={x(index / 10) + bin / 2} y={base + Math.sqrt(count) * 3.2 + 17} weight={550}>{count}</Note>
        </g>)}
        <Note x={width - 14} y={236} anchor="end" tone={c.muted}>images without smoke</Note>
        <path d={`M${at} 22V250`} stroke={tone.decision} strokeWidth="3" />
        <Note x={Math.min(width - 48, Math.max(48, at))} y={15} tone={tone.decision}>{tenths === 10 ? 'no alerts' : 'alert from here'}</Note>
        <Axis x={x} y={250} ticks={[0, 0.2, 0.4, 0.6, 0.8, 1]} unit="score from the model" />
        {[[`recall ${counts.recall.toFixed(2)}`, counts.found, 40, tone.observation, 312], [counts.precision === null ? 'precision: no alerts' : `precision ${counts.precision.toFixed(2)}`, counts.found, counts.alerts, tone.decision, 336]].map(([name, part, whole, color, y]) => <g key={name}>
          <rect x="14" y={y - 11} width={width * 0.36} height="14" fill={c.plot} stroke={color} strokeWidth="1.5" />
          {whole > 0 && <rect x="14" y={y - 11} width={width * 0.36 * part / whole} height="14" fill={color} fillOpacity=".5" />}
          <Note x={24 + width * 0.36} y={y} anchor="start">{name}</Note>
        </g>)}
      </>;
    }}
  </Drawing>;
}

export default function ThresholdLab(options) {
  const [{ tenths }, set] = useSettings({ tenths: 5 }, options);
  const counts = thresholdCounts(tenths);
  return (
    <LabInstrument className="system-lab edge-lab">
      <PlotStage formula="1,000 images sorted by score" status={`${counts.alerts.toLocaleString('en')} alerts`}>
        <ScoreDrawing tenths={tenths} counts={counts} />
      </PlotStage>
      <Legend items={[['Smoke found', tone.observation, 'dot'], ['Smoke missed, or a false alert', tone.fault, 'dot'], ['Scores that raise an alert', tone.decision, 'band']]} />
      <ControlGroup title="Rule">
        <Slider name="Alert threshold" value={tenths} min={0} max={10} format={value => (value / 10).toFixed(2)} onChange={value => set('tenths', value)} />
      </ControlGroup>
      <div aria-live="polite">
        <p className="edge-event">{counts.alerts ? `${counts.missed ? `${counts.missed} of 40 smoke images are missed` : 'No smoke image is missed'}. ${counts.falseAlerts.toLocaleString('en')} of ${counts.alerts.toLocaleString('en')} alerts are false.` : 'No image reaches the threshold, so all 40 smoke images are missed.'}</p>
        <Metrics items={[['Recall: smoke found', `${counts.found} of 40`], ['Precision: alerts that are right', counts.precision === null ? 'No alerts' : `${counts.found} of ${counts.alerts.toLocaleString('en')}`]]} />
      </div>
      <p className="lab-caption">Each dot is one smoke image. The numbers under the lower bars count the images without smoke. These bars are compressed, so that both 520 and 2 can be seen.</p>
    </LabInstrument>
  );
}
