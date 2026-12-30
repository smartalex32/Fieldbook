import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import {
  axis,
  danger,
  grid,
  ink,
  muted,
  SectionPlot,
  signal,
  success,
  SystemLab,
  T,
  Takeaway,
  wave,
} from '../../../components/lab/SystemPlot.jsx';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { cycleAvailability, fastBurn, observedShare, serviceLevel } from './models.js';

const percent = (fraction) => `${(100 * fraction).toFixed(2)}%`;
const hours = (value) => `${value} h`;
const requests = (value) => `${value} ${value === 1 ? 'request' : 'requests'}`;

function Cycle({ up, down, availability }) {
  const total = up + down;
  return (
    <SectionPlot
      height={239}
      label={
        total
          ? `Operating for ${up} hours, restoring for ${down} of ${total} hours. Available ${percent(availability)}. Lower strip enlarges restoration to a 48 hour scale.`
          : 'No operating or restoration time. Availability is undefined.'
      }
    >
      {(width) => {
        const left = 16,
          span = width - 32;
        const failure = left + (span * up) / 248,
          finish = left + (span * total) / 248;
        const zoomEnd = left + (span * down) / 48;
        const mid = (left + finish) / 2;
        return (
          <>
            <T x={Math.max(63, mid)} size={11} y={20} anchor="middle" tone={ink} weight={650}>
              Mean cycle · {hours(total)}
            </T>
            {total > 0 && <path d={`M${left} 39v-9H${finish}v9`} stroke={axis} fill="none" strokeWidth={1.6} />}
            <rect x={left} y={47} width={span} height={27} fill={grid} fillOpacity=".35" />
            <rect x={left} y={47} width={failure - left} height={27} fill={success} fillOpacity=".7" />
            <rect x={failure} y={47} width={finish - failure} height={27} fill={danger} />
            {down > 0 && (
              <path
                d={`M${failure} 76L${left} 130M${finish} 76L${zoomEnd} 130`}
                stroke={danger}
                strokeDasharray="4 3"
                strokeWidth={1.5}
              />
            )}
            <rect x={left} y={132} width={span} height={24} fill={grid} fillOpacity=".35" />
            <rect x={left} y={132} width={zoomEnd - left} height={24} fill={danger} fillOpacity=".8" />
            {[0, 12, 24, 36, 48].map((t) => (
              <T key={t} x={left + (span * t) / 48} y={175} anchor="middle" size={11}>
                {t} h
              </T>
            ))}
            <T x={left} y={199} tone={danger} weight={650}>
              Restoring · {hours(down)} (enlarged)
            </T>
            <T x={left} y={222} tone={success} weight={650}>
              Operating · {hours(up)} (top strip)
            </T>
          </>
        );
      }}
    </SectionPlot>
  );
} // Keep a common scale across rows and reserve a separate line for each numeric readout.
function Comparison({ rows, limit, limitLabel, format, label, max, burn = false }) {
  return (
    <SectionPlot height={206} label={label}>
      {(width) => {
        const x = (value) => 14 + ((width - 28) * Math.min(max, value)) / max;
        return (
          <>
            {rows.map(({ name, value, tone }, index) => {
              const top = 34 + 76 * index;
              return (
                <g key={name}>
                  <T x={14} y={top - 10} tone={ink} size={12} weight={600}>
                    {name}
                  </T>
                  <T x={width - 14} y={top - 10} anchor="end" tone={tone} size={12} weight={700}>
                    {format(value)}
                    {burn && (value > limit ? ' · above' : ' · below')}
                  </T>
                  <rect
                    x={14}
                    y={top}
                    width={width - 28}
                    height={26}
                    rx={3}
                    fill={grid}
                    fillOpacity=".26"
                    stroke={axis}
                  />
                  <rect
                    x={14}
                    y={top + 2}
                    width={x(Math.min(limit, value)) - 14}
                    height={22}
                    rx={2}
                    fill={tone}
                    fillOpacity=".78"
                  />
                  {value > limit && (
                    <rect
                      x={x(limit)}
                      y={top + 2}
                      width={x(value) - x(limit)}
                      height={22}
                      fill={danger}
                      fillOpacity=".34"
                      stroke={danger}
                      strokeWidth={2}
                      strokeDasharray="4 2"
                    />
                  )}
                  {value > max && (
                    <path d={`M${width - 34} ${top + 27}l7 -28m1 28l7 -28`} stroke={ink} strokeWidth={3} />
                  )}
                  <path d={`M${x(limit)} ${top - 4}v34`} stroke={signal} strokeWidth={3} />
                </g>
              );
            })}
            <path d={`M${x(limit)} 145v9H14`} stroke={signal} strokeDasharray="4 3" fill="none" />
            <T x={14} y={178} tone={signal} weight={650}>
              {limitLabel} · {format(limit)}
            </T>
            <T x={14} y={198} tone={muted} size={11}>
              {burn ? '0–30× · double slash above 30×' : `Excess dashed · max ${format(max)}`}
            </T>
          </>
        );
      }}
    </SectionPlot>
  );
}

export function AvailabilityLab() {
  const [up, setUp] = useState(99);
  const [down, setDown] = useState(1);
  const availability = cycleAvailability(up, down);
  return (
    <SystemLab>
      <PlotStage
        formula="available time ÷ cycle time"
        status={availability === null ? 'No cycle' : percent(availability) + ' available'}
        captionLeft="One representative cycle"
        captionRight="Top scale · 0 to 248 h"
      >
        <Cycle up={up} down={down} availability={availability} />
      </PlotStage>
      <ControlGroup title="Mean durations">
        <Slider name="Mean operating time" value={up} min={0} max={200} format={hours} onChange={setUp} />
        <Slider name="Mean restoration time" value={down} min={0} max={48} format={hours} onChange={setDown} />
      </ControlGroup>
      <Metrics
        items={[
          ['Time available', availability === null ? 'Undefined' : percent(availability)],
          ['Mean cycle length', hours(up + down)],
        ]}
      />
      <Takeaway>
        {availability === null
          ? 'With no elapsed time, the fraction has no denominator.'
          : `Over a cycle of ${hours(up + down)}, restoration accounts for ${percent(down / (up + down))} of elapsed time.`}
      </Takeaway>
      <p className="lab-caption">
        Each cycle has an operating interval followed by a restoration interval. This limiting fraction assumes
        representative mean durations and total cycle time above zero. It describes time available under the model,
        without specifying how failure times vary.
      </p>
    </SystemLab>
  );
}

export function ObjectiveLab() {
  const [bad, setBad] = useState(35);
  const [ppm, setPpm] = useState(999_000);
  const [hasTraffic, setHasTraffic] = useState(true);
  const eligible = hasTraffic ? 50_000 : 0;
  const { goodShare, allowed, remaining } = serviceLevel(eligible, hasTraffic ? bad : 0, ppm);
  return (
    <SystemLab>
      <PlotStage
        formula="budget = eligible × (1 − objective)"
        status={
          !hasTraffic
            ? 'No eligible requests'
            : remaining < 0
              ? 'Over budget'
              : remaining === 0
                ? 'Budget used'
                : 'Within budget'
        }
        tone={!hasTraffic || remaining === 0 ? 'signal' : remaining < 0 ? 'danger' : 'success'}
        captionLeft="Error budget"
        captionRight="Requests"
      >
        {hasTraffic ? (
          <Comparison
            max={250}
            limit={allowed}
            limitLabel="Allowance"
            format={String}
            label={`Error budget: ${bad} bad requests, ${allowed} allowed, ${remaining} remaining.`}
            rows={[
              { name: 'Allowed failures', value: allowed, tone: wave },
              { name: 'Actual failures', value: bad, tone: remaining < 0 ? danger : success },
            ]}
          />
        ) : (
          <Takeaway>
            No requests to compare with the {percent(ppm / 1_000_000)} objective. Restore traffic to measure the
            good share.
          </Takeaway>
        )}
      </PlotStage>
      <ControlGroup title="Service objective">
        {hasTraffic && (
          <Slider name="Bad requests" value={bad} min={0} max={200} format={requests} onChange={setBad} />
        )}
        <Slider
          name="Good-event objective"
          value={ppm}
          min={995_000}
          max={999_900}
          step={100}
          format={(value) => percent(value / 1_000_000)}
          onChange={setPpm}
        />
        <ChipToggle label="Window has eligible traffic" checked={hasTraffic} onChange={setHasTraffic} />
      </ControlGroup>
      <Metrics
        items={[
          ['Eligible requests', eligible.toLocaleString('en')],
          ['Good share', observedShare(goodShare)],
          ['Allowed bad requests', allowed],
          ['Remaining budget', remaining],
        ]}
      />
      <Takeaway>
        {!hasTraffic
          ? 'An empty window gives no evidence of success or failure.'
          : remaining < 0
            ? `The service missed its objective by ${requests(-remaining)}.`
            : remaining === 0
              ? 'The service meets the objective exactly. No allowance remains.'
              : `${remaining} more ${remaining === 1 ? 'failure' : 'failures'} would use up this window’s allowance.`}
      </Takeaway>
      <p className="lab-caption">
        The measured window contains 50,000 eligible attempts when traffic is enabled. All eligible outcomes are
        known. Clearing the traffic control forces zero observations and makes the indicator undefined.
      </p>
    </SystemLab>
  );
}

export function BurnLab() {
  const [shortBad, setShortBad] = useState(20);
  const [earlierBad, setEarlierBad] = useState(160);
  const { short, long, threshold, page } = fastBurn(shortBad, earlierBad);
  const ratio = (value) => `${value.toFixed(2)}×`;
  return (
    <SystemLab>
      <PlotStage
        formula="burn = bad share ÷ 0.1%"
        status={page ? 'Both above · page' : 'No page'}
        tone={page ? 'danger' : short > threshold || long > threshold ? 'signal' : 'success'}
        captionLeft="Two overlapping windows"
        captionRight="99.9% objective"
      >
        <Comparison
          max={30}
          burn
          limit={threshold}
          limitLabel="Page above"
          format={ratio}
          label={`Recent five minutes: ${ratio(short)}. Full hour: ${ratio(long)}. Both must exceed ${ratio(threshold)}. Page ${page ? 'firing' : 'clear'}.`}
          rows={[
            { name: 'Recent 5 min', value: short, tone: short > threshold ? danger : wave },
            { name: 'Full hour', value: long, tone: long > threshold ? danger : wave },
          ]}
        />
      </PlotStage>
      <ControlGroup title="Failed requests by period">
        <Slider
          name="Bad requests in recent 5 min"
          value={shortBad}
          min={0}
          max={100}
          format={requests}
          onChange={setShortBad}
        />
        <Slider
          name="Bad requests in preceding 55 min"
          value={earlierBad}
          min={0}
          max={500}
          format={requests}
          onChange={setEarlierBad}
        />
      </ControlGroup>
      <Metrics
        items={[
          ['Short burn', ratio(short)],
          ['Long burn', ratio(long)],
          ['Fast threshold', ratio(threshold)],
          ['Fast page', page ? 'Firing' : 'Clear'],
        ]}
      />
      <Takeaway>
        {page
          ? 'Both windows show rapid budget loss. The rule pages the responder.'
          : short > threshold
            ? 'The recent spike has not raised the full hour above the threshold.'
            : long > threshold
              ? 'The hourly rate is still high, but the recent five minutes clear the page.'
              : 'Neither window exceeds the threshold.'}
      </Takeaway>
      <p className="lab-caption">
        The recent 5 min has 1,000 eligible requests and the preceding 55 min has 11,000. Their union forms the 1 h
        window. Both burn rates must strictly exceed the threshold at a fixed 99.9% objective. The lab models the
        fast rule for traffic with complete measurement.
      </p>
    </SystemLab>
  );
}
