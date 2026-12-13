import React, { useState } from 'react';
import { Legend, Metrics, Slider, fixed } from '../../../components/lab/PlotKit.jsx';
import { ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { estimateMonthlyCost } from './models.js';
import {
  chartFrame, SystemLab, ink, muted, plotFill, SectionPlot, secondary, signal, T, Takeaway, violet, wave,
} from '../../../components/lab/SystemPlot.jsx';

const quantity = (value, unit) => fixed(value, Number.isInteger(value) ? 0 : 2) + ' ' + unit;
const credit = value => fixed(value, 2) + ' cr';
const slotRate = 0.40;
const transferRate = 0.08;
const maxTransfer = 20000;

const partTones = { fixed: muted, baseline: wave, burst: signal, transfer: secondary };
const optionTones = { owned: muted, cloud: wave, hybrid: violet };
const optionNames = { owned: 'Expanded owned', cloud: 'Public cloud', hybrid: 'Hybrid' };

function breakdown(result) {
  return {
    owned: [['fixed', 'Owned sites and hardware', result.owned]],
    cloud: [['fixed', 'Fixed cloud services', 240], ['baseline', 'Baseline slots', slotRate * result.baselineSlotHours],
      ['burst', 'Burst slots', slotRate * result.cloudBurstSlotHours], ['transfer', 'Transfer', result.transfer]],
    hybrid: [['fixed', 'Local sites + fixed cloud', 1800 + 100], ['burst', 'Burst slots', slotRate * result.hybridBurstSlotHours],
      ['transfer', 'Transfer', result.transfer]],
  };
}

function niceMax(value) {
  const power = 10 ** Math.floor(Math.log10(value));
  return [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map(step => step * power).find(step => step >= value);
}

function CostBars({ result }) {
  const parts = breakdown(result);
  const max = niceMax(Math.max(result.owned, result.cloud, result.hybrid) * 1.05);
  const cheapest = ['owned', 'cloud', 'hybrid'].reduce((best, key) => result[key] < result[best] ? key : best, 'owned');
  return <SectionPlot height={196}
    label={'Monthly totals by component: ' + Object.keys(parts).map(key => `${optionNames[key]} ${credit(result[key])}`).join(', ') + '.'}>
    {width => {
      const narrow = width < 440;
      const left = narrow ? 8 : 112;
      const right = width - 70;
      const x = value => left + value * (right - left) / max;
      const rowY = index => (narrow ? 26 : 14) + index * (narrow ? 58 : 50);
      const tickValues = [0, max / 2, max];
      return <>
        {tickValues.map(value => <g key={value}>
          <line x1={x(value)} x2={x(value)} y1={6} y2={176} stroke="var(--lab-grid, var(--chart-grid))" />
          <T x={x(value)} y={190} anchor={value === 0 ? 'start' : value === max ? 'end' : 'middle'} size={11}>{fixed(value, 0)} cr</T>
        </g>)}
        {Object.entries(parts).map(([key, items], index) => {
          const y = rowY(index);
          let start = 0;
          return <g key={key}>
            {narrow
              ? <T x={left} y={y - 6} tone={ink} weight={650}>{optionNames[key]}</T>
              : <T x={left - 8} y={y + 18} anchor="end" tone={ink} weight={650}>{optionNames[key]}</T>}
            {items.map(([part, name, value]) => {
              const x0 = x(start);
              start += value;
              const w = x(start) - x0;
              return <g key={part}>
                <rect x={x0} y={y} width={Math.max(0, w)} height="26" fill={partTones[part]} fillOpacity={part === 'fixed' ? 0.35 : 0.5}
                  stroke={partTones[part]} strokeWidth="1.2" />
                {w > textWidth(fixed(value, 0)) + 8 && <T x={x0 + w / 2} y={y + 17} anchor="middle" tone={ink} size={11} weight={600}>{fixed(value, 0)}</T>}
                <title>{`${name}: ${credit(value)}`}</title>
              </g>;
            })}
            <T x={x(result[key]) + 6} y={y + 18} tone={key === cheapest ? ink : muted} weight={key === cheapest ? 700 : 550}>{fixed(result[key], 0)}{key === cheapest ? ' ✓' : ''}</T>
          </g>;
        })}
      </>;
    }}
  </SectionPlot>;
}

const textWidth = (text, size = 11) => String(text).length * size * 0.6;

function TransferSensitivity({ burstHours, transferGB, result }) {
  const atZero = estimateMonthlyCost(burstHours, 0);
  const atMax = estimateMonthlyCost(burstHours, maxTransfer);
  const max = niceMax(Math.max(atMax.cloud, atMax.hybrid, atMax.owned) * 1.04);
  const crossing = key => (atZero.owned - atZero[key]) / transferRate;
  const yStep = max / 4;
  return <SectionPlot height={250}
    label={`Monthly total against billable transfer at ${burstHours} h of burst. Cloud and hybrid rise by ${transferRate} cr per GB; owned stays at ${atZero.owned} cr. Current transfer ${transferGB} GB.`}>
    {width => {
      const { frame, sx, sy, box } = chartFrame({
        width, height: 250, left: 50,
        x: { domain: [0, maxTransfer], ticks: [0, 5000, 10000, 15000, 20000].map(value => [value, value === 0 ? '0' : value / 1000 + 'k']), title: 'Transfer (GB/month)' },
        y: { domain: [0, max], ticks: [0, 1, 2, 3, 4].map(index => [index * yStep, fixed(index * yStep, 0)]), title: 'Monthly total (cr)' },
      });
      const lineFor = key => `M${sx(0)} ${sy(atZero[key])}L${sx(maxTransfer)} ${sy(atMax[key])}`;
      const px = sx(transferGB);
      return <>
        {frame}
        {['owned', 'cloud', 'hybrid'].map(key => <path key={key} d={lineFor(key)} stroke={optionTones[key]} strokeWidth={key === 'owned' ? 2 : 2.6}
          strokeDasharray={key === 'owned' ? '7 4' : key === 'hybrid' ? '9 3 2 3' : undefined} fill="none" />)}
        {['cloud', 'hybrid'].map(key => {
          const gb = crossing(key);
          if (gb < 0 || gb > maxTransfer) return null;
          return <g key={key}>
            <circle cx={sx(gb)} cy={sy(atZero.owned)} r="4.5" fill={plotFill} stroke={optionTones[key]} strokeWidth="2" />
            <T x={sx(gb)} y={sy(atZero.owned) - 9} anchor={sx(gb) > box.right - 40 ? 'end' : 'middle'} tone={optionTones[key]} weight={650} size={11}>{fixed(gb / 1000, 1)}k</T>
          </g>;
        })}
        <line x1={px} x2={px} y1={box.top} y2={box.bottom} stroke={ink} strokeOpacity=".5" strokeDasharray="2 3" />
        {['owned', 'cloud', 'hybrid'].map(key => <circle key={key} cx={px} cy={sy(result[key])} r="4" fill={optionTones[key]} stroke={plotFill} strokeWidth="1.8" />)}
        <T x={box.right - 4} y={sy(atMax.cloud) + (atMax.cloud >= atMax.hybrid ? -7 : 16)} anchor="end" tone={wave} weight={650}>cloud</T>
        <T x={box.right - 4} y={sy(atMax.hybrid) + (atMax.hybrid > atMax.cloud ? -7 : 16)} anchor="end" tone={violet} weight={650}>hybrid</T>
        <T x={box.left + 4} y={sy(atZero.owned) - 7} tone={muted} weight={650}>owned</T>
      </>;
    }}
  </SectionPlot>;
}

export function CostLab() {
  const [burstHours, setBurstHours] = useState(60);
  const [transferGB, setTransferGB] = useState(2000);
  const result = estimateMonthlyCost(burstHours, transferGB);
  const cheapest = ['owned', 'cloud', 'hybrid'].reduce((best, key) => result[key] < result[best] ? key : best, 'owned');
  return <SystemLab>
    <PlotStage formula="slot-h × 0.40 cr + GB × 0.08 cr + fixed charges"
      status={`Lowest · ${optionNames[cheapest]} ${fixed(result[cheapest], 0)} cr`} tone="primary"
      captionLeft="720 h window · matched service scope" captionRight="Fictional credits">
      <div className="lab-dual-stage">
        <CostBars result={result} />
        <TransferSensitivity burstHours={burstHours} transferGB={transferGB} result={result} />
      </div>
    </PlotStage>
    <Legend items={[['Fixed charges', muted, 'band'], ['Baseline slots', wave, 'band'], ['Burst slots', signal, 'band'], ['Transfer', secondary, 'band'],
      ['Owned (flat)', muted, 'dashed'], ['Cloud', wave], ['Hybrid', violet, 'dashdot']]} />
    <ControlGroup title="Monthly cost assumptions">
      <Slider name="Extra eight-slot burst (h)" value={burstHours} min={0} max={720} step={10} onChange={setBurstHours} format={v => quantity(v, 'h')} />
      <Slider name="Billable cloud or hybrid transfer (GB)" value={transferGB} min={0} max={20000} step={100} onChange={setTransferGB} format={v => quantity(v, 'GB')} />
    </ControlGroup>
    <div aria-live="polite"><Metrics items={[
      ['Expanded owned', credit(result.owned), cheapest === 'owned' ? 'success' : undefined],
      ['Public cloud', credit(result.cloud), cheapest === 'cloud' ? 'success' : undefined],
      ['Hybrid', credit(result.hybrid), cheapest === 'hybrid' ? 'success' : undefined],
      ['Billable transfer charge', credit(result.transfer)],
    ]} /></div>
    <Takeaway>Transfer adds the same charge to cloud and hybrid, so it only changes how they compare with owned capacity. Burst hours change the gap between cloud and hybrid.</Takeaway>
    <p className="lab-caption">The baseline uses {result.baselineSlotHours} slot-h in a 720 h window. Cloud-only rents {result.cloudBurstSlotHours} slot-h for the burst. Hybrid rents {result.hybridBurstSlotHours} slot-h and serves the other half with spare local slots. Both rented options use the same billed transfer assumption. Credits are fictional.</p>
  </SystemLab>;
}
