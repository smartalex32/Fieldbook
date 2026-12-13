import React, { useId, useState } from 'react';
import { Legend, Metrics, Slider, fixed } from '../../../components/lab/PlotKit.jsx';
import { ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { estimateRecovery, recoveryObjectives } from './models.js';
import {
  axis, cardFill, danger, SystemLab, ink, muted, plotFill, SectionPlot, secondary, Select, signal, success, T, Takeaway, textWidth, wave,
} from '../../../components/lab/SystemPlot.jsx';

const quantity = (value, unit) => fixed(value, Number.isInteger(value) ? 0 : 2) + ' ' + unit;
const poolRate = 60;
const offeredLoad = 90;
const fixedMinutes = 45;
const copyLagMinutes = 5;
const restoreGB = 120;

/** Site-loss timeline: data age to the left of the disruption, restoration to the right. */
function RecoveryTimeline({ interval, linkRate, result }) {
  const hatch = useId();
  const transfer = result.restoreMinutes === null ? null : result.restoreMinutes - fixedMinutes;
  const leftEdge = -Math.max(70, result.dataAgeMinutes + 10);
  const rightEdge = Math.max(110, Math.min(240, (result.restoreMinutes ?? 240)) + 12);
  return <SectionPlot height={222}
    label={`Recovery timeline. The last recoverable copy is ${result.dataAgeMinutes} min before the disruption against a ${recoveryObjectives.pointMinutes} min data objective. ${result.restoreMinutes === null ? 'With no restore link the service is not restored.' : `Service returns ${fixed(result.restoreMinutes, 1)} min after the disruption against a ${recoveryObjectives.timeMinutes} min time objective.`}`}>
    {width => {
      const left = 10;
      const right = width - 10;
      const x = minute => left + (minute - leftEdge) * (right - left) / (rightEdge - leftEdge);
      const axisY = 176;
      const step = (rightEdge - leftEdge) * 36 / (right - left);
      const tickStep = step > 30 ? 60 : step > 15 ? 30 : 15;
      const tickValues = [];
      for (let t = Math.ceil(leftEdge / tickStep) * tickStep; t <= rightEdge; t += tickStep) tickValues.push(t);
      const zero = x(0);
      const backups = [];
      for (let t = -copyLagMinutes; t > leftEdge; t -= interval) backups.push(t);
      const rpoTone = result.meetsPoint ? success : danger;
      const rtoTone = result.meetsTime ? success : danger;
      const transferEnd = transfer === null ? rightEdge : Math.min(rightEdge, result.restoreMinutes);
      const transferText = transfer === null ? 'no restore link' : `copy ${restoreGB} GB · ${fixed(transfer, 1)} min`;
      const transferLabel = x(fixedMinutes) + 4 + textWidth(transferText, 11) > right
        ? { x: right, anchor: 'end' } : { x: x(fixedMinutes) + 4, anchor: 'start' };
      const rtoX = x(recoveryObjectives.timeMinutes);
      const rtoLabel = rtoX + 4 + textWidth('RTO 90', 12) > right ? { x: rtoX - 4, anchor: 'end' } : { x: rtoX + 4, anchor: 'start' };
      return <>
        <defs>
          <pattern id={hatch} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <path d="M0 0V6" stroke={danger} strokeWidth="2" />
          </pattern>
        </defs>
        {tickValues.map(t => <g key={t}>
          <line x1={x(t)} x2={x(t)} y1={axisY - 4} y2={axisY + 4} stroke={axis} />
          <T x={x(t)} y={axisY + 18} anchor="middle" size={11}>{t > 0 ? '+' + t : t}</T>
        </g>)}
        <line x1={left} x2={right} y1={axisY} y2={axisY} stroke={axis} strokeWidth="1.4" />
        <T x={right} y={axisY + 36} anchor="end" size={11} tone={ink} weight={600}>minutes from the disruption</T>

        {/* Worst case: the newest copy is still in its 5 min lag, so the one before it is the restore point. */}
        {backups.map((t, index) => <rect key={t} x={x(t) - 4} y={axisY - 30} width="8" height="18" rx="1.5"
          fill={secondary} fillOpacity={index === 0 ? 0 : 0.3} stroke={secondary} strokeWidth="1.3" strokeDasharray={index === 0 ? '2 2' : undefined} />)}
        <T x={left} y={axisY - 38} size={11} tone={secondary} weight={600}>{width < 420 ? 'copies' : `copies every ${interval} min`}</T>

        {/* Data lost: writes since the last recoverable copy. */}
        <rect x={x(-result.dataAgeMinutes)} y={axisY - 70} width={zero - x(-result.dataAgeMinutes)} height="22" fill={`url(#${hatch})`} fillOpacity=".55" stroke={danger} strokeWidth="1.2" />
        <T x={(x(-result.dataAgeMinutes) + zero) / 2} y={axisY - 78} anchor="middle" tone={danger} weight={650}>lost {result.dataAgeMinutes} min</T>
        <line x1={x(-recoveryObjectives.pointMinutes)} x2={x(-recoveryObjectives.pointMinutes)} y1={axisY - 100} y2={axisY} stroke={rpoTone} strokeWidth="2" strokeDasharray="5 3" />
        <T x={Math.max(52, x(-recoveryObjectives.pointMinutes) - 4)} y={axisY - 104} anchor="end" tone={rpoTone} weight={650}>RPO {recoveryObjectives.pointMinutes}</T>

        {/* Restoration critical path. */}
        <rect x={zero} y={axisY - 70} width={x(Math.min(fixedMinutes, rightEdge)) - zero} height="22" rx="2" fill={muted} fillOpacity=".22" stroke={muted} />
        <T x={(zero + x(fixedMinutes)) / 2} y={axisY - 55} anchor="middle" tone={ink} size={11} weight={600}>{width < 420 ? '45 min' : width < 640 ? 'fixed steps 45 min' : 'detect · set up · validate 45 min'}</T>
        <rect x={x(fixedMinutes)} y={axisY - 70} width={Math.max(2, x(transferEnd) - x(fixedMinutes))} height="22" rx="2"
          fill={transfer === null ? `url(#${hatch})` : wave} fillOpacity={transfer === null ? 0.5 : 0.3} stroke={transfer === null ? danger : wave} />
        <T {...transferLabel} y={axisY - 34} tone={transfer === null ? danger : wave} size={11} weight={650}>{transferText}</T>
        {result.restoreMinutes !== null && result.restoreMinutes > rightEdge && <T x={right} y={axisY - 78} anchor="end" tone={rtoTone} weight={650}>restored at +{fixed(result.restoreMinutes, 0)} →</T>}
        {result.restoreMinutes !== null && result.restoreMinutes <= rightEdge && <g>
          <circle cx={x(result.restoreMinutes)} cy={axisY - 59} r="5" fill={rtoTone} stroke={plotFill} strokeWidth="2" />
        </g>}
        <line x1={x(recoveryObjectives.timeMinutes)} x2={x(recoveryObjectives.timeMinutes)} y1={axisY - 100} y2={axisY} stroke={rtoTone} strokeWidth="2" strokeDasharray="5 3" />
        <T {...rtoLabel} y={axisY - 104} tone={rtoTone} weight={650}>RTO {recoveryObjectives.timeMinutes}</T>

        <line x1={zero} x2={zero} y1={18} y2={axisY + 6} stroke={danger} strokeWidth="2.6" />
        <path d={`M${zero - 7} 12l7 9 7-9`} fill={danger} />
        <T x={zero} y={14} anchor="middle" tone={danger} weight={700}>site lost</T>
        <T x={zero - 8} y={32} anchor="end" size={11}>{zero < 84 ? '← age' : '← data age'}</T>
        <T x={zero + 8} y={32} size={11}>restore time →</T>
      </>;
    }}
  </SectionPlot>;
}

function SiteDrawing({ linkRate }) {
  return <SectionPlot height={96} label={`Primary site lost. Backups are copied to the recovery site and restored over a ${quantity(linkRate, 'Gbit/s')} sustained link.`}>
    {width => {
      const boxW = Math.min(150, width * 0.32);
      const rightX = width - boxW - 6;
      const linkW = linkRate === 0 ? 0 : 2 + linkRate * 4;
      const racks = boxW >= 120 ? [0, 1, 2] : [0];
      return <>
        <rect x={6} y={14} width={boxW} height={64} rx="6" fill={danger} fillOpacity=".08" stroke={danger} strokeWidth="1.6" strokeDasharray="5 3" />
        {racks.map(rack => <rect key={rack} x={18 + rack * 18} y={30} width="12" height="36" rx="1.5" fill={cardFill} stroke={muted} />)}
        <path d={`M${boxW - 34} 30l26 32m0-32-26 32`} stroke={danger} strokeWidth="3" strokeLinecap="round" />
        <T x={6 + boxW / 2} y={14} anchor="middle" tone={danger} weight={650}>Primary site</T>
        <rect x={rightX} y={14} width={boxW} height={64} rx="6" fill={wave} fillOpacity=".08" stroke={wave} strokeWidth="1.6" />
        {racks.map(rack => <rect key={rack} x={rightX + 12 + rack * 18} y={30} width="12" height="36" rx="1.5" fill={cardFill} stroke={wave} />)}
        <path d={`M${rightX + boxW - 44} 34h28v28h-28Z`} fill={secondary} fillOpacity=".25" stroke={secondary} />
        <T x={rightX + boxW - 30} y={52} anchor="middle" size={10} tone={ink} weight={650}>GB</T>
        <T x={rightX + boxW / 2} y={14} anchor="middle" tone={wave} weight={650}>Recovery site</T>
        <line x1={6 + boxW + 8} x2={rightX - 8} y1={46} y2={46} stroke={linkRate === 0 ? danger : wave}
          strokeWidth={Math.max(1.5, linkW)} strokeDasharray={linkRate === 0 ? '4 4' : undefined} strokeOpacity={linkRate === 0 ? 1 : 0.55} />
        <T x={(6 + boxW + rightX) / 2} y={38 - linkW / 2} anchor="middle" tone={linkRate === 0 ? danger : ink} weight={650} size={11.5}>
          {linkRate === 0 ? 'no link' : quantity(linkRate, 'Gbit/s')}
        </T>
        <T x={(6 + boxW + rightX) / 2} y={68 + linkW / 2} anchor="middle" size={11}>{width < 400 ? '' : 'protected copy → restore'}</T>
      </>;
    }}
  </SectionPlot>;
}

function PoolCapacity({ scenario, pools, result }) {
  const hatch = useId();
  return <SectionPlot height={190}
    label={`${pools} pools of ${poolRate} requests/s. ${scenario === 'pool-loss' ? 'One pool is lost. ' : ''}Surviving capacity ${result.survivingCapacity} requests/s against ${offeredLoad} requests/s offered.`}>
    {width => {
      const left = 12;
      const right = width - 12;
      const max = 4 * poolRate;
      const x = value => left + value * (right - left) / max;
      const barY = 60;
      return <>
        <defs>
          <pattern id={hatch} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <path d="M0 0V6" stroke={danger} strokeWidth="2" />
          </pattern>
        </defs>
        <T x={left} y={20} tone={ink} weight={650}>Serving pools (each {poolRate} requests/s)</T>
        {Array.from({ length: pools }, (_, index) => {
          const lost = scenario === 'pool-loss' && index === pools - 1;
          return <g key={index}>
            <rect x={x(index * poolRate) + 1} y={barY} width={x(poolRate) - x(0) - 2} height="56" rx="4"
              fill={lost ? `url(#${hatch})` : wave} fillOpacity={lost ? 0.5 : 0.22} stroke={lost ? danger : wave} strokeWidth="1.6" strokeDasharray={lost ? '5 3' : undefined} />
            <T x={x(index * poolRate + poolRate / 2)} y={barY + 33} anchor="middle" tone={lost ? danger : ink} weight={650}>{lost ? 'lost' : `pool ${index + 1}`}</T>
          </g>;
        })}
        <line x1={x(offeredLoad)} x2={x(offeredLoad)} y1={barY - 22} y2={barY + 72} stroke={signal} strokeWidth="2.4" strokeDasharray="6 3" />
        <T x={x(offeredLoad) + 5} y={barY - 10} tone={signal} weight={650}>offered {offeredLoad}</T>
        {result.shortfall > 0 && <g>
          <rect x={x(result.survivingCapacity)} y={barY + 62} width={x(offeredLoad) - x(result.survivingCapacity)} height="8" fill={danger} />
          <T x={x(result.survivingCapacity) + (x(offeredLoad) - x(result.survivingCapacity)) / 2} y={barY + 88} anchor="middle" tone={danger} weight={650}>short {result.shortfall}</T>
        </g>}
        <line x1={left} x2={right} y1={barY + 100} y2={barY + 100} stroke={axis} />
        {[0, 60, 120, 180, 240].map(value => <g key={value}>
          <line x1={x(value)} x2={x(value)} y1={barY + 96} y2={barY + 104} stroke={axis} />
          <T x={x(value)} y={barY + 118} anchor={value === 0 ? 'start' : value === 240 ? 'end' : 'middle'} size={11}>{value}</T>
        </g>)}
      </>;
    }}
  </SectionPlot>;
}

export function RecoveryLab() {
  const [scenario, setScenario] = useState('site-loss');
  const [pools, setPools] = useState(2);
  const [interval, setInterval] = useState(20);
  const [linkRate, setLinkRate] = useState(1.2);
  const result = estimateRecovery(scenario, pools, interval, linkRate);
  const siteLoss = scenario === 'site-loss';
  const both = siteLoss && result.meetsTime && result.meetsPoint;
  return <SystemLab>
    {siteLoss
      ? <PlotStage formula="restore = 45 min + 8 × 120 GB ÷ link · data age = interval + 5 min"
        status={both ? 'Meets RTO and RPO' : `${result.meetsTime ? 'Meets' : 'Misses'} RTO · ${result.meetsPoint ? 'meets' : 'misses'} RPO`}
        tone={both ? 'success' : 'danger'} captionLeft="Synthetic fixture · decimal GB" captionRight="Recovery copy lags 5 min">
        <SiteDrawing linkRate={linkRate} />
        <RecoveryTimeline interval={interval} linkRate={linkRate} result={result} />
      </PlotStage>
      : <PlotStage formula="surviving capacity = surviving pools × 60 requests/s"
        status={result.shortfall > 0 ? `Short ${result.shortfall} requests/s` : 'Load carried'}
        tone={result.shortfall > 0 ? 'danger' : 'success'} captionLeft={scenario === 'pool-loss' ? 'One pool lost' : 'All pools serving'} captionRight="requests/s">
        <PoolCapacity scenario={scenario} pools={pools} result={result} />
      </PlotStage>}
    {siteLoss && <Legend items={[['Protected copies', secondary, 'band'], ['Writes lost', danger, 'band'], ['Data transfer', wave, 'band'], ['Objective (green meets, red misses)', success, 'dashed']]} />}
    <ControlGroup title="Failure and recovery inputs">
      <Select name="Failure scenario" value={scenario} onChange={setScenario}
        options={[['normal', 'Normal operation'], ['pool-loss', 'One pool lost'], ['site-loss', 'Primary site lost']]} />
      {siteLoss ? <>
        <Slider name="Backup interval (min)" value={interval} min={5} max={60} step={5} onChange={setInterval} format={v => quantity(v, 'min')} />
        <Slider name="Sustained restore link (Gbit/s)" value={linkRate} min={0} max={2} step={0.1} onChange={setLinkRate} format={v => quantity(v, 'Gbit/s')} />
      </> : <Slider name="Deployed pools" value={pools} min={1} max={4} onChange={setPools} />}
    </ControlGroup>
    <div aria-live="polite"><Metrics items={siteLoss ? [
      ['Estimated restore time', result.restoreMinutes === null ? 'Unavailable · no restore link' : quantity(result.restoreMinutes, 'min')],
      [`Time objective · ${recoveryObjectives.timeMinutes} min`, result.meetsTime ? 'Meets' : result.restoreMinutes === null ? 'Unavailable' : 'Misses', result.meetsTime ? 'success' : 'danger'],
      ['Worst-case data age', quantity(result.dataAgeMinutes, 'min')],
      [`Data objective · ${recoveryObjectives.pointMinutes} min`, result.meetsPoint ? 'Meets' : 'Misses', result.meetsPoint ? 'success' : 'danger'],
    ] : [
      ['Offered load', '90 requests/s'],
      ['Surviving capacity', quantity(result.survivingCapacity, 'requests/s'), 'primary'],
      ['Capacity shortfall', quantity(result.shortfall, 'requests/s'), result.shortfall > 0 ? 'danger' : 'success'],
    ]} /></div>
    <Takeaway>{siteLoss
      ? 'Two separate clocks: the backup interval sets how much data you lose, and the restore path sets how long users wait. Fixing one does not fix the other.'
      : 'Spare capacity must survive the failure you plan for. Two pools carry the load until one is lost; then the survivor alone is too small.'}</Takeaway>
    <p className="lab-caption">Each pool can supply 60 requests/s. Site recovery assumes 120 GB to restore, 45 min for detection, setup and validation, and 5 min until a copy can be recovered.</p>
  </SystemLab>;
}
