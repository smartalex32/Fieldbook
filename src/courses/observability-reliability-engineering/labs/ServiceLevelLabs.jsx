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
  if (!total) return <Takeaway>Set at least one duration above zero to draw a cycle.</Takeaway>;
  return (
    <SectionPlot
      height={180}
      label={`Mean cycle of ${total} hours. Operating for ${up} hours, restoring for ${down} hours. Available ${percent(availability)}.`}
    >
      {(width) => {
        const left = 16;
        const right = width - left;
        const x = (h) => left + ((right - left) * h) / 248;
        const failure = x(up);
        const finish = x(total);
        return (
          <>
            <T x={left} y={22} tone={success} weight={700}>
              Operating · {hours(up)}
            </T>
            <T x={right} y={48} anchor="end" tone={danger} weight={700}>
              Restoring · {hours(down)}
            </T>
            <rect x={left} y={60} width={failure - left} height={65} fill={success} fillOpacity=".12" />
            <rect x={failure} y={60} width={finish - failure} height={65} fill={danger} fillOpacity=".13" />
            {up > 0 && <path d={`M${left} 72 H${failure}`} fill="none" stroke={success} strokeWidth={4} />}
            {down > 0 && (
              <path d={`M${failure} 114 H${finish}`} stroke={danger} strokeDasharray="6 3" strokeWidth={4} />
            )}
            {up > 0 && down > 0 && (
              <line x1={failure} x2={failure} y1={72} y2={114} stroke={axis} strokeWidth={2} />
            )}
            <path d={`M${left} 129 v8 H${finish} v-8`} fill="none" stroke={axis} strokeWidth={1.5} />
            <path d={`M${x(100)} 54V142`} stroke={ink} strokeDasharray="4 3" />
            <T x={width / 2} y={161} anchor="middle" tone={ink}>
              Mean cycle · {hours(total)}
            </T>
          </>
        );
      }}
    </SectionPlot>
  );
}

// Keep a common scale across rows and reserve a separate line for each numeric readout.
function Comparison({ rows, limit, limitLabel, format, label, max }) {
  return (
    <SectionPlot height={206} label={label}>
      {(width) => {
        const x = (value) => 14 + ((width - 28) * value) / max;
        return (
          <>
            {rows.map(({ name, value, tone }, index) => {
              const top = 34 + 76 * index;
              return (
                <g key={name}>
                  <T x={14} y={top - 10} tone={ink} weight={600}>
                    {name}
                  </T>
                  <T x={width - 14} y={top - 10} anchor="end" tone={tone} weight={700}>
                    {format(value)}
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
                  <path d={`M${x(limit)} ${top - 4}v34`} stroke={signal} strokeWidth={3} />
                </g>
              );
            })}
            <path d={`M${x(limit)} 145v9H14`} stroke={signal} strokeDasharray="4 3" fill="none" />
            <T x={14} y={178} tone={signal} weight={650}>
              {limitLabel} · {format(limit)}
            </T>
            <T x={14} y={198} tone={muted} size={11}>
              Excess dashed · max {format(max)}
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
        captionRight="0 to 248 h · dotted line at 100 h"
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
          <Takeaway>No eligible requests. Restore traffic to measure the good share.</Takeaway>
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
        tone={page ? 'danger' : 'success'}
        captionLeft="Two overlapping windows"
        captionRight="99.9% objective"
      >
        <Comparison
          max={100}
          limit={threshold}
          limitLabel="Page above"
          format={ratio}
          label={`Recent five minutes: ${ratio(short)}. Full hour: ${ratio(long)}. Both must exceed ${ratio(threshold)}. Page ${page ? 'firing' : 'clear'}.`}
          rows={[
            { name: 'Recent 5 min', value: short, tone: wave },
            { name: 'Full hour', value: long, tone: wave },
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
