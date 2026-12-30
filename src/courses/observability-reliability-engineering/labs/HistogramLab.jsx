import React, { useState } from 'react';
import { Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { ChipToggle, ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { histogram } from './models.js';
import {
  chartFrame,
  danger,
  ink,
  muted,
  SystemLab,
  plotFill,
  SectionPlot,
  secondary,
  signal,
  T,
  Takeaway,
  violet,
  wave,
} from '../../../components/lab/SystemPlot.jsx';

const msTicks = [0, 100, 200, 300, 400, 500].map((value) => [value, String(value)]);
const contractMs = 250;

/** Raw observations as two spikes on a true latency axis, sliced by the bucket bounds. */
function RawPanel({ slow, result }) {
  const { bins, mean } = result;
  return (
    <SectionPlot
      height={260}
      label={`Raw latencies: ${100 - slow} observations at 90 ms and ${slow} at 350 ms. Bucket bounds at ${bins.map((bin) => bin.upper).join(', ')} ms. Mean ${result.mean.toFixed(1)} ms, raw p95 ${result.p95} ms.`}
    >
      {(width) => {
        const { frame, sx, sy, box } = chartFrame({
          width,
          height: 260,
          left: 40,
          top: 65,
          x: { domain: [0, 500], ticks: msTicks, title: 'Latency (ms)' },
          y: { domain: [0, 100], ticks: [0, 50, 100].map((value) => [value, String(value)]), title: '' },
        });
        return (
          <>
            {frame}
            {bins.map((bin, index) => (
              <g key={bin.upper}>
                <rect
                  x={sx(bin.lower)}
                  y={box.top}
                  width={sx(bin.upper) - sx(bin.lower)}
                  height={box.bottom - box.top}
                  fill={bin === result.p95Bin ? signal : index % 2 ? violet : secondary}
                  fillOpacity=".07"
                />
                <line
                  x1={sx(bin.upper)}
                  x2={sx(bin.upper)}
                  y1={box.top - 16}
                  y2={box.bottom}
                  stroke={violet}
                  strokeWidth="1.6"
                  strokeDasharray="5 3"
                />
                <T
                  x={(sx(bin.lower) + sx(bin.upper)) / 2}
                  y={box.top - 6}
                  anchor="middle"
                  tone={violet}
                  size={11}
                  weight={650}
                >
                  {bin.count}
                </T>
              </g>
            ))}
            <T x={box.left} y={box.top - 24} tone={violet} size={11} weight={650}>
              Bucket counts
            </T>
            <line
              x1={sx(contractMs)}
              x2={sx(contractMs)}
              y1={box.top}
              y2={box.bottom}
              stroke={danger}
              strokeWidth="2"
            />
            <T x={box.right} y={box.top - 24} anchor="end" tone={danger} size={11} weight={650}>
              Limit 250 ms
            </T>
            {[
              [90, 100 - slow],
              [350, slow],
            ].map(
              ([value, count]) =>
                count > 0 && (
                  <g key={value}>
                    <line
                      x1={sx(value)}
                      x2={sx(value)}
                      y1={sy(0)}
                      y2={sy(count)}
                      stroke={wave}
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                    <circle cx={sx(value)} cy={sy(count)} r="4.5" fill={wave} stroke={plotFill} strokeWidth="2" />
                    <T x={sx(value)} y={17} anchor="middle" size={11} tone={ink} weight={650}>
                      {count} × {value} ms
                    </T>
                  </g>
                ),
            )}
            <path d={`M${sx(mean)} ${box.bottom + 2}l-5 8h10Z`} fill={secondary} />
            <polyline
              points={[
                [0, 0],
                [90, 0],
                [90, 100 - slow],
                [350, 100 - slow],
                [350, 100],
                [500, 100],
              ]
                .map(([t, n]) => `${sx(t)},${sy(n)}`)
                .join(' ')}
              fill="none"
              stroke={secondary}
              strokeWidth="1.6"
            />
          </>
        );
      }}
    </SectionPlot>
  );
}

/** What a classic histogram keeps: only the cumulative counts at each upper bound. */
function CumulativePanel({ result, coarse, onTime }) {
  const { bins, p95Bin } = result;
  let running = 0;
  const points = [
    [0, 0],
    ...bins.map((bin) => {
      running += bin.count;
      return [bin.upper, running];
    }),
  ];
  return (
    <SectionPlot
      height={260}
      label={`Cumulative count at or below each bound: ${points
        .slice(1)
        .map(([bound, count]) => `${count} at ${bound} ms`)
        .join(
          ', ',
        )}. Rank 95 falls in (${p95Bin.lower}, ${p95Bin.upper}] ms.${coarse ? ' The count at 250 ms is not stored.' : ''} On-time share from counts: ${onTime}.`}
    >
      {(width) => {
        const { frame, sx, sy, box } = chartFrame({
          width,
          height: 260,
          left: 40,
          top: 36,
          x: {
            domain: [0, 500],
            ticks: [0, 100, 250, 500].map((value) => [value, String(value)]),
            title: 'Upper bound "le" (ms)',
          },
          y: {
            domain: [0, 100],
            ticks: [0, 25, 50, 75, 100].map((value) => [value, String(value)]),
            title: 'Count ≤ bound',
          },
        });

        return (
          <>
            {frame}
            <rect
              x={sx(p95Bin.lower)}
              y={box.top}
              width={sx(p95Bin.upper) - sx(p95Bin.lower)}
              height={box.bottom - box.top}
              fill={signal}
              fillOpacity=".14"
            />

            <line
              x1={box.left}
              x2={box.right}
              y1={sy(95)}
              y2={sy(95)}
              stroke={signal}
              strokeWidth="1.6"
              strokeDasharray="5 3"
            />
            <T x={box.right} y={18} anchor="end" tone={signal} size={11} weight={650}>
              Dash · rank 95
            </T>

            {points.slice(1).map(([bound, count]) => (
              <g key={bound}>
                <circle cx={sx(bound)} cy={sy(count)} r="5" fill={violet} stroke={plotFill} strokeWidth="2" />
                <T
                  x={sx(bound) + (bound === 500 ? -12 : 7)}
                  y={sy(count) + (count >= 98 ? 30 : count > 80 ? 18 : -9)}
                  anchor={bound === 500 ? 'end' : 'start'}
                  tone={violet}
                  size={11}
                  weight={650}
                >
                  {count}
                </T>
              </g>
            ))}
            <line
              x1={sx(contractMs)}
              x2={sx(contractMs)}
              y1={box.top}
              y2={box.bottom}
              stroke={danger}
              strokeWidth="2"
            />
            {coarse && (
              <T x={box.right - 3} anchor="end" y={sy(40)} tone={danger} size={11} weight={700}>
                {onTime}
              </T>
            )}
          </>
        );
      }}
    </SectionPlot>
  );
}

export default function HistogramLab() {
  const [slow, setSlow] = useState(6);
  const [coarse, setCoarse] = useState(false);
  const result = histogram(slow, coarse);
  const { bins, p95, p95Bin, mean, deadlineShare, deadlineBounds } = result;
  const onTime = deadlineShare === null ? deadlineBounds.join('–') + '%' : `${Math.round(deadlineShare * 100)}%`;

  return (
    <SystemLab>
      <PlotStage
        formula="p95 = value at rank ⌈0.95 × 100⌉ = rank 95"
        status={`p95 ${p95} ms · bucket (${p95Bin.lower}, ${p95Bin.upper}]`}
        tone={p95 > contractMs ? 'danger' : 'success'}
        captionLeft={coarse ? 'Coarse bounds: 100, 500 ms' : 'Bounds: 100, 250, 500 ms'}
        captionRight="100 observations"
      >
        <div className="lab-dual-stage">
          <RawPanel slow={slow} result={result} />
          <CumulativePanel result={result} coarse={coarse} onTime={onTime} />
        </div>
      </PlotStage>
      <Legend
        items={[
          ['Raw observations', wave],
          ['Bucket bound', violet, 'dashed'],
          ['Stored count', violet, 'dot'],
          ['Rank 95 and its bucket', signal, 'band'],
          ['250 ms contract', danger],
          ['Running total of raw values', secondary],
          ['Mean', secondary, 'triangle'],
        ]}
      />
      <ControlGroup title="Observations and buckets">
        <Slider
          name="Slow observations"
          value={slow}
          min={0}
          max={100}
          format={(value) => `${value} of 100`}
          onChange={setSlow}
        />
        <ChipToggle label="Use coarse bucket bounds" checked={coarse} onChange={setCoarse} />
      </ControlGroup>
      <Metrics
        items={[
          ...bins.map(({ lower, upper, count }, index) => [`Bucket ${index + 1}, (${lower}, ${upper}] ms`, count]),
          ['Raw p95', `${p95} ms`, p95 > contractMs ? 'danger' : 'success'],
          ['Mean', `${mean.toFixed(1)} ms`],
          ['p95 bucket', `(${p95Bin.lower}, ${p95Bin.upper}] ms`, 'signal'],
          ['At or below 250 ms from counts', onTime, deadlineShare === null ? 'danger' : undefined],
        ]}
      />
      <Takeaway>
        Counts locate the percentile within a bucket. A boundary at 250 ms gives the exact on-time share. Without
        it, the share is still exact if the bucket crossing 250 ms is empty. A good response must also be correct.
      </Takeaway>
      <p className="lab-caption">
        Every observation is either 90 ms or 350 ms. The steps count all requests up to each wait. Spikes show the
        raw values, and the numbers above the first plot are counts for separate intervals. Subtract adjacent
        cumulative counts in the second plot to get them. The raw percentile uses the value at rank 95. A storage
        system retaining only the counts loses the within-bucket positions.
      </p>
    </SystemLab>
  );
}
