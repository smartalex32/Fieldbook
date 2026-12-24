import React, { useId, useState } from 'react';
import { ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import {
  axis, danger, grid, ink, Ledger, muted, secondary, SectionPlot, SystemLab, T, Takeaway,
} from '../../../components/lab/SystemPlot.jsx';
import { reviewRounds } from './models.js';

const maxRounds = 5;
// Display rounding only. Nonzero chances never round to 0% or 100%.
// Whole percentages drop the decimal unless keepDecimal is set.
const pct = (value, keepDecimal = false) => {
  const text = (value * 100).toFixed(1);
  if (value > 0 && Number(text) === 0) return '<0.1%';
  if (value < 1 && Number(text) === 100) return '>99.9%';
  return (!keepDecimal && text.endsWith('.0') ? text.slice(0, -2) : text) + '%';
};

function rowLines(row) {
  if (row.reach <= 0) return ['No runs reach this round'];
  return [`Reaches ${pct(row.reach)} · passes ${pct(row.pass)}`,
    `${row.last ? 'stops at cap without a pass' : 'revises'} ${pct(row.fail)}`];
}

const rowText = row => rowLines(row).join(' · ');

function RoundsDrawing({ result, cap }) {
  const ids = useId().replace(/:/g, '');
  const reviseHatch = ids + 'revise';
  const stopHatch = ids + 'stop';
  const summary = result.rows.map(row => `Round ${row.round}: ${rowText(row)}`).join('; ');
  return <SectionPlot height={width => 46 + maxRounds * (width >= 480 ? 60 : 74)}
    label={`Share of runs reaching each review round on a common 0 to 100% scale with a cap of ${cap} round${cap === 1 ? '' : 's'}. ${summary}. Rounds after the cap do not run.`}>
    {width => {
      const left = 12;
      const right = width - 16;
      const wide = width >= 440;
      // Narrow plots split each row's text over two lines and space the rows further apart.
      const oneLine = width >= 480;
      const sx = value => left + value * (right - left);
      const rowY = index => 50 + index * (oneLine ? 60 : 74);
      const barH = 18;
      const capY = rowY(cap) - 13;
      return <>
        <defs>
          <pattern id={reviseHatch} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="6" stroke={muted} strokeWidth="1.6" strokeOpacity="0.7" />
          </pattern>
          <pattern id={stopHatch} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
            <line x1="0" y1="0" x2="0" y2="5" stroke={danger} strokeWidth="1.8" />
          </pattern>
        </defs>
        {[0, 0.25, 0.5, 0.75, 1].map(value => <g key={value}>
          <line x1={sx(value)} x2={sx(value)} y1={28} y2={rowY(maxRounds - 1) + 30} stroke={grid} />
          {(wide || value !== 0.25 && value !== 0.75) &&
            <T x={sx(value)} y={20} anchor={value === 0 ? 'start' : value === 1 ? 'end' : 'middle'}>{pct(value)}</T>}
        </g>)}

        {Array.from({ length: maxRounds }, (_, index) => {
          const row = result.rows[index];
          const round = index + 1;
          const y = rowY(index);
          if (!row) {
            return <g key={round}>
              <T x={left} y={y} size={12} weight={700} tone={muted}>{`Round ${round}`}</T>
              <T x={left + 72} y={y} size={11}>{`Not run · cap is ${cap}`}</T>
              <line x1={left} x2={right} y1={y + 6 + barH / 2} y2={y + 6 + barH / 2} stroke={muted} strokeDasharray="2 5" />
            </g>;
          }
          const reachX = sx(row.reach);
          const passX = sx(row.pass);
          return <g key={round}>
            <T x={left} y={y} size={12} weight={700} tone={ink}>{`Round ${round}`}</T>
            {row.reach > 0
              ? <>
                {row.pass > 0 && <rect x={left} y={y + 6} width={passX - left} height={barH} fill={secondary} fillOpacity="0.85" />}
                {row.fail > 0 && <rect x={passX} y={y + 6} width={reachX - passX} height={barH}
                  fill={`url(#${row.last ? stopHatch : reviseHatch})`} stroke={row.last ? danger : muted} strokeWidth="1.2" />}
                <rect x={left} y={y + 6} width={reachX - left} height={barH} fill="none" stroke={ink} strokeWidth="1.4" />
              </>
              : <line x1={left} x2={left} y1={y + 3} y2={y + 6 + barH + 3} stroke={muted} strokeWidth="2" />}
            {(oneLine ? [rowText(row)] : rowLines(row)).map((line, lineIndex) =>
              <T key={lineIndex} x={left} y={y + 6 + barH + 15 + lineIndex * 14} size={11} tone={row.last && row.fail > 0 ? danger : muted}
                weight={row.last && row.fail > 0 ? 650 : undefined}>{line}</T>)}
          </g>;
        })}

        {/* The first unrun row already says "Not run · cap is N", so the line needs no label. */}
        {cap < maxRounds && <line x1={left} x2={right} y1={capY} y2={capY} stroke={danger} strokeWidth="1.6" strokeDasharray="7 4" />}
        <line x1={left} x2={left} y1={28} y2={rowY(maxRounds - 1) + 30} stroke={axis} />
      </>;
    }}
  </SectionPlot>;
}

function statusText(result, passPercent, cap) {
  if (passPercent === 0) return `No round passes, so every run uses all ${cap} round${cap === 1 ? '' : 's'} and stops at the cap without a pass.`;
  if (passPercent === 100) return 'Every run passes in round 1, so later rounds are never needed.';
  if (cap === 1) return `With one round only the first attempt counts: ${pct(result.success)} pass and ${pct(result.stoppedAtCap)} stop without a pass.`;
  return `Each round reaches fewer runs: ${result.rows.map(row => pct(row.reach)).join(', ')}. ${pct(result.stoppedAtCap)} fail all ${cap} rounds and stop at the cap without a pass.`;
}

export default function ReviewLoopLab() {
  const [passPercent, setPassPercent] = useState(60);
  const [rounds, setRounds] = useState(3);
  const result = reviewRounds({ passProbability: passPercent / 100, rounds });

  return <SystemLab>
    <PlotStage formula="Only failed runs revise and reach the next round" status={`${pct(result.success, true)} pass within ${rounds} round${rounds === 1 ? '' : 's'}`}
      tone={result.stoppedAtCap > 0 ? 'primary' : 'success'} captionLeft={`p = ${pct(passPercent / 100)} per round · independent`} captionRight="Synthetic pass chance">
      <RoundsDrawing result={result} cap={rounds} />
    </PlotStage>
    <Legend items={[['Passes in this round', secondary], ['Fails and revises', muted, 'band'], ['Fails the last round · stops at cap', danger, 'band']]} />
    <ControlGroup title="Review loop">
      <Slider name="Assumed pass chance per round (%)" min={0} max={100} step={5} value={passPercent} onChange={setPassPercent} />
      <Slider name="Maximum review rounds" min={1} max={maxRounds} value={rounds} onChange={setRounds} />
    </ControlGroup>
    <p role="status" className="system-status">{statusText(result, passPercent, rounds)}</p>
    <Metrics items={[['Modelled success', pct(result.success, true)], ['Average rounds', result.expectedRounds.toFixed(2)],
      ['Stop at cap without a pass', pct(result.stoppedAtCap, true)]]} />
    <Takeaway>Each extra round helps only the runs that are still failing, so its gain shrinks. The cap decides how many failing runs stop without a pass.</Takeaway>
    <Ledger label="Runs by review round" columns={['Round', 'Reach', 'Pass', 'Fail', 'After a fail']}
      rows={result.rows.map(row => [row.round, pct(row.reach), pct(row.pass), pct(row.fail), row.last ? 'Stop at cap' : 'Revise'])} />
    <p className="lab-caption">This model assumes the same pass chance each round and independent outcomes. Real retries can share mistakes, and then extra rounds add little. The numbers show what the assumption implies and do not estimate a model’s real reliability.</p>
  </SystemLab>;
}
