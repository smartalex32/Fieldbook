import { Demand } from '../figures/Planning.jsx';
import { CaseLab } from './CaseLab.jsx';
import { activityLoad } from './cases.js';
import React, { useId, useMemo, useState } from 'react';
import { Axes, Legend, Metrics, Slider, fixed } from '../../../components/lab/PlotKit.jsx';
import { ChipToggle, PlotStage } from '../../../components/lab/LabBench.jsx';
import {
  contactPlan,
  energyTimeline,
  recorderTimeline,
  requestsConflict,
  schedulePolicies,
  scheduleRequests,
  scheduleStations,
  stations,
} from './models.js';
import {
  axis,
  clockTime,
  Controls,
  danger,
  grid,
  ink,
  Ledger,
  muted,
  niceTicks,
  OpsLab,
  pathThrough,
  plotFill,
  Scope,
  secondary,
  SectionPlot,
  Select,
  signal,
  T,
  textWidth,
  wave,
} from './LabParts.jsx';

const stationOptions = Object.values(stations).map(({ id, name }) => [id, name]);
const min = value => value + ' min';
const gbit = value => value + ' Gbit';
const percent = value => fixed(value * 100, 2) + '%';
const priorityTone = { 1: signal, 2: ink, 3: muted };

function scheduleLayout(width) {
  const narrow = width < 440;
  const left = narrow ? 8 : 92;
  const right = width - 12;
  const header = narrow ? 18 : 4;
  const row = 25;
  const lane = header + 3 * row + 10;
  return { narrow, left, right, header, row, lane, top: 8, height: 8 + 3 * lane + 26 };
}

// Every bar, guard and label for one request lives in its own group: the bar is the group's first rectangle.
function SchedulePlot({ served, turnaround }) {
  const hatch = useId();
  return (
    <SectionPlot
      height={width => scheduleLayout(width).height}
      label="Station schedule, with booked requests on top and unserved requests below each station lane."
    >
      {width => {
        const { narrow, left, right, header, row, lane, top, height } = scheduleLayout(width);
        const scale = (right - left) / 60;
        const x = minute => left + scale * minute;
        const axisY = height - 24;
        return (
          <>
            <defs>
              <pattern id={hatch} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <path d="M0 0V6" stroke={signal} strokeWidth="2.2" />
              </pattern>
            </defs>
            {[0, 15, 30, 45, 60].map(tick => (
              <g key={tick}>
                <line x1={x(tick)} x2={x(tick)} y1={top} y2={axisY} stroke={grid} />
                <T
                  x={x(tick)}
                  y={axisY + 16}
                  anchor={tick === 0 && narrow ? 'start' : tick === 60 ? 'end' : 'middle'}
                >
                  {tick} min
                </T>
              </g>
            ))}
            {stationOptions.map(([id, name], index) => {
              const y = top + lane * index + header;
              // The fixture has at most two overlapping requests per station.
              let firstUnservedRowEnds = 0;
              return (
                <g key={id}>
                  <path d={`M${left} ${y - 2}H${right}V${y + row - 2}H${left}Z`} fill={wave} fillOpacity=".05" />
                  {narrow ? (
                    <T x={left} y={y - 6} tone={ink} weight={650}>
                      {name}
                    </T>
                  ) : (
                    <T x={left - 10} y={y + 15} anchor="end" tone={ink} weight={650}>
                      {name}
                    </T>
                  )}
                  {!narrow && (
                    <T x={left - 10} y={y + row + 15} anchor="end" size={10}>
                      unserved
                    </T>
                  )}
                  <line x1={x(0)} x2={x(60)} y1={y + 3 * row + 4} y2={y + 3 * row + 4} stroke={axis} />
                  {scheduleRequests
                    .filter(request => request.station === name)
                    .sort((a, b) => a.start - b.start)
                    .map(request => {
                      const booked = served.has(request.id);
                      const fitsFirstUnservedRow = request.start >= firstUnservedRowEnds;
                      const rowY = booked ? y : y + (fitsFirstUnservedRow ? row : 2 * row);
                      if (!booked && fitsFirstUnservedRow) firstUnservedRowEnds = request.end;
                      const barWidth = scale * (request.end - request.start);
                      const showPriority = barWidth >= textWidth(request.id) + textWidth('P1') + 14;
                      return (
                        <g key={request.id}>
                          {booked ? (
                            <rect
                              x={x(request.start)}
                              y={rowY}
                              width={barWidth}
                              height="20"
                              rx="3"
                              fill={wave}
                              fillOpacity=".24"
                              stroke={wave}
                              strokeWidth="1.4"
                            />
                          ) : (
                            <rect
                              x={x(request.start)}
                              y={rowY}
                              width={barWidth}
                              height="20"
                              rx="3"
                              fill="none"
                              stroke={danger}
                              strokeWidth="1.4"
                              strokeDasharray="4 3"
                            />
                          )}
                          {booked && turnaround > 0 && request.end < 60 && (
                            <rect
                              x={x(request.end)}
                              y={rowY}
                              width={scale * Math.min(turnaround, 60 - request.end)}
                              height="20"
                              fill={`url(#${hatch})`}
                            />
                          )}
                          <text
                            x={x(request.start) + 4}
                            y={rowY + 14}
                            style={{ fill: booked ? ink : danger, fontWeight: 650 }}
                          >
                            {request.id}
                          </text>
                          {showPriority && (
                            <T
                              x={x(request.end) - 4}
                              y={rowY + 14}
                              anchor="end"
                              tone={priorityTone[request.priority]}
                              weight={request.priority === 1 ? 700 : 500}
                            >
                              {'P' + request.priority}
                            </T>
                          )}
                        </g>
                      );
                    })}
                </g>
              );
            })}
            <path d={`M${left} ${axisY}H${right}`} stroke={axis} fill="none" />
          </>
        );
      }}
    </SectionPlot>
  );
}

export function ScheduleLab({ initialPolicy, initialTurnaround }) {
  const [policy, setPolicy] = useState(initialPolicy);
  const [turnaroundMin, setTurnaround] = useState(initialTurnaround);
  const result = scheduleStations({ policy, turnaroundMin });
  const served = new Set(result.served);
  const acceptedRequests = scheduleRequests.filter(request => served.has(request.id));
  const ratio = result.served.length / scheduleRequests.length;
  return (
    <OpsLab>
      <PlotStage
        formula={`Turnaround ${turnaroundMin} min`}
        status={`Booked ${result.served.length}/${scheduleRequests.length} · P1 ${result.priorityOneServed}/${result.priorityOneTotal}`}
        tone={ratio >= 0.7 ? 'success' : ratio >= 0.5 ? 'signal' : 'danger'}
        captionLeft={schedulePolicies[policy]}
        captionRight="P1 highest priority · P3 lowest"
      >
        <SchedulePlot served={served} turnaround={turnaroundMin} />
      </PlotStage>
      <Legend
        items={[
          ['Decision booked (solid, upper row)', wave, 'band'],
          ['Unserved (dashed, lower rows)', danger, 'dashed'],
          ['Station turnaround (hatched)', signal, 'band'],
        ]}
      />
      <Controls>
        <Select
          name="Scheduling policy"
          options={Object.entries(schedulePolicies)}
          value={policy}
          onChange={setPolicy}
        />
        <Slider
          name="Turnaround per station (min)"
          min={0}
          max={15}
          value={turnaroundMin}
          format={min}
          onChange={setTurnaround}
        />
      </Controls>
      <Metrics
        items={[
          [
            'Decision requests booked',
            result.served.length + ' of ' + scheduleRequests.length,
            ratio >= 0.7 ? 'success' : ratio >= 0.5 ? 'signal' : 'danger',
          ],
          ['Model booked volume', gbit(result.volumeGbit), 'primary'],
          ['Model weighted value', result.weightedValue + ' weighted units'],
          [
            'Decision highest-priority requests served',
            result.priorityOneServed + ' of ' + result.priorityOneTotal,
            result.priorityOneServed === result.priorityOneTotal ? 'success' : 'signal',
          ],
        ]}
      />
      <Scope>
        Given ten synthetic requests · Model fixed windows and requested volumes · Decision allocation policy and
        turnaround.
      </Scope>
      <p className="lab-caption">
        Modelled station and spacecraft conflicts both apply. The exhaustive policy maximises the declared score
        over ten requests. Volumes are assumptions held fixed across policies.
      </p>
      <Ledger
        label="Inspect requests and conflicts"
        columns={[
          'Request',
          'Spacecraft',
          'Station',
          'Start (min)',
          'End (min)',
          'Priority',
          'Volume (Gbit)',
          'Decision',
          'Conflicts with booked',
        ]}
        rows={scheduleRequests.map(request => [
          request.id,
          request.mission,
          request.station,
          request.start,
          request.end,
          request.priority,
          request.volumeGbit,
          served.has(request.id) ? 'Booked' : 'Unserved',
          acceptedRequests
            .filter(accepted => accepted !== request && requestsConflict(request, accepted, turnaroundMin))
            .map(accepted => accepted.id)
            .join(', ') || '—',
        ])}
      />
    </OpsLab>
  );
}

function RecorderGauge({ result, capacity }) {
  return (
    <SectionPlot
      height={58}
      label={`Recorder fill gauge: peak ${fixed(result.peakGbit, 1)} of ${capacity} Gbit, final fill ${fixed(result.endGbit, 1)} Gbit`}
    >
      {width => {
        const left = 12;
        const right = width - 12;
        const x = value => left + (right - left) * Math.min(1, value / capacity);
        const full = result.peakGbit >= capacity - 1e-6;
        const tone = result.lostGbit > 0 ? danger : full ? signal : wave;
        const peakText = `Peak ${fixed(result.peakGbit, 0)} / ${capacity} Gbit (${fixed((100 * result.peakGbit) / capacity, 0)}%)`;
        return (
          <>
            <T x={left} y={16} tone={ink} weight={650}>
              {peakText}
            </T>
            {width > 330 && (
              <T x={right} y={16} anchor="end">
                final {fixed(result.endGbit, 0)} Gbit
              </T>
            )}
            <rect x={left} y={26} width={right - left} height={14} rx="4" fill={grid} />
            <rect
              x={left}
              y={26}
              width={Math.max(0, x(result.peakGbit) - left)}
              height={14}
              rx="4"
              fill={tone}
              fillOpacity=".3"
            />
            <rect
              x={left}
              y={26}
              width={Math.max(0, x(result.endGbit) - left)}
              height={14}
              rx="4"
              fill={wave}
              fillOpacity=".85"
            />
            <line x1={x(result.peakGbit)} x2={x(result.peakGbit)} y1={22} y2={44} stroke={tone} strokeWidth="2" />
            <rect x={left} y={26} width={right - left} height={14} rx="4" fill="none" stroke={axis} />
            <T x={left} y={54} size={10}>
              0
            </T>
            <T x={right} y={54} anchor="end" size={10} tone={signal}>
              capacity
            </T>
          </>
        );
      }}
    </SectionPlot>
  );
}

function RecorderPlot({ rows, passes, skipped, capacity, max }) {
  const hatch = useId();
  const onset = rows.find(row => row.lostGbit > 0);
  return (
    <Axes
      fitContainer
      height={292}
      yUnit="Data (Gbit)"
      label="Model recorder fill as a filled area, cumulative overflow, station windows and the capacity limit, with the missed pass and overflow onset marked"
      xLabel="Elapsed time (h)"
      yLabel="Data (Gbit)"
      xDomain={[0, 24]}
      yDomain={[0, max]}
      xTicks={[0, 3, 6, 9, 12, 15, 18, 21, 24]}
      compactXTicks={[0, 6, 12, 18, 24]}
      yTicks={niceTicks(0, max, 4)}
    >
      {(x, y, top, bottom, left, right) => {
        const hours = row => row.t / 3600;
        const stored = pathThrough(rows, x, y, hours, row => row.fillGbit);
        const onsetX = onset && x(onset.t / 3600);
        return (
          <>
            {passes.map(pass =>
              pass === skipped ? null : (
                <rect
                  key={pass.station + pass.start}
                  x={x(pass.start / 3600)}
                  y={top}
                  width={Math.max(1.5, x(pass.end / 3600) - x(pass.start / 3600))}
                  height={bottom - top}
                  fill={secondary}
                  fillOpacity=".2"
                />
              ),
            )}
            <path d={stored + `L${x(24)} ${y(0)}L${x(0)} ${y(0)}Z`} fill={wave} fillOpacity=".18" />
            <line
              x1={left}
              x2={right}
              y1={y(capacity)}
              y2={y(capacity)}
              stroke={signal}
              strokeWidth="1.8"
              strokeDasharray="7 4"
            />
            <path d={stored} fill="none" stroke={wave} strokeWidth="2.4" strokeLinejoin="round" />
            {onset && (
              <>
                <pattern id={hatch} width={9} height={9} patternUnits="userSpaceOnUse">
                  <path d="M0 9L9 0" stroke={danger} strokeWidth={1.4} opacity=".55" />
                </pattern>
                <path
                  d={pathThrough(rows, x, y, hours, row => row.lostGbit) + `L${x(24)} ${y(0)}L${x(0)} ${y(0)}Z`}
                  fill={`url(#${hatch})`}
                />
              </>
            )}
            <polyline
              points={rows.map(row => x(hours(row)) + ',' + y(Math.min(max, row.lostGbit))).join(' ')}
              fill="none"
              stroke={danger}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            {skipped && (
              <g>
                <rect
                  x={x(skipped.start / 3600)}
                  y={top}
                  width={Math.max(2, x(skipped.end / 3600) - x(skipped.start / 3600))}
                  height={bottom - top}
                  fill={danger}
                  fillOpacity=".1"
                  stroke={danger}
                  strokeWidth="1.5"
                />
              </g>
            )}
            {onset && (
              <g>
                <line
                  x1={onsetX}
                  x2={onsetX}
                  y1={y(capacity) - 2}
                  y2={bottom}
                  stroke={danger}
                  strokeWidth="1.4"
                  strokeDasharray="3 3"
                />
                <circle cx={onsetX} cy={y(capacity)} r="4.5" fill={danger} stroke={plotFill} strokeWidth="2" />
              </g>
            )}
          </>
        );
      }}
    </Axes>
  );
}

export function RecorderLab({
  initialImaging,
  initialRate,
  initialNetwork,
  initialCapacity,
  initialFill,
  initialMissed,
}) {
  const [imagingMinPerOrbit, setImaging] = useState(initialImaging);
  const [rate, setRate] = useState(initialRate);
  const [network, setNetwork] = useState(initialNetwork);
  const [capacityGbit, setCapacity] = useState(initialCapacity);
  const [initialGbit, setInitial] = useState(initialFill);
  const [missed, setMissed] = useState(initialMissed);
  const { passes } = useMemo(
    () => contactPlan({ stationIds: network === 'all' ? Object.keys(stations) : [network] }),
    [network],
  );
  const longest = passes.reduce((best, pass) => (best.durationS >= pass.durationS ? best : pass));
  const skipped = missed ? longest : null;
  const actualStart = Math.min(initialGbit, capacityGbit);
  const result = useMemo(
    () =>
      recorderTimeline({
        imagingMinPerOrbit,
        downlinkRateBps: rate * 1e6,
        capacityGbit,
        initialGbit: actualStart,
        passes: passes.filter(pass => pass !== skipped),
      }),
    [imagingMinPerOrbit, rate, capacityGbit, actualStart, passes, skipped],
  );
  const rows = [
    { t: 0, fillGbit: actualStart, lostGbit: 0 },
    ...result.rows,
    { t: 86400, fillGbit: result.endGbit, lostGbit: result.lostGbit },
  ];
  const max = niceTicks(0, 100 * Math.ceil(Math.max(capacityGbit * 1.1, result.lostGbit) / 100), 4).at(-1);
  const overflow = result.lostGbit > 0;
  return (
    <OpsLab>
      <PlotStage
        formula="Storage over 24 hours"
        status={
          overflow
            ? `Overflow · ${fixed(result.lostGbit, 1)} Gbit lost`
            : `Within capacity · peak ${fixed((100 * result.peakGbit) / capacityGbit, 0)}%`
        }
        tone={overflow ? 'danger' : result.peakGbit > 0.9 * capacityGbit ? 'signal' : 'success'}
        captionLeft={
          missed
            ? `Missed ${stations[longest.station].name} at ${clockTime(longest.start)}`
            : 'No missed contact injected'
        }
        captionRight={`${passes.length - (skipped ? 1 : 0)} usable windows`}
      >
        <div className="ops-stage-stack">
          <RecorderGauge result={result} capacity={capacityGbit} />
          <RecorderPlot
            rows={result.profile}
            passes={passes}
            skipped={skipped}
            capacity={capacityGbit}
            max={max}
          />
        </div>
      </PlotStage>
      <Legend
        items={[
          ['Model stored (filled)', wave, 'band'],
          ['Cumulative loss (hatched when present)', danger],
          [`Capacity · ${capacityGbit} Gbit`, signal, 'dashed'],
          ['Contact window', secondary, 'band'],
          ...(missed ? [['Missed pass', danger, 'band']] : []),
        ]}
      />
      <Controls>
        <Slider
          name="Imaging per orbit (min)"
          min={0}
          max={20}
          value={imagingMinPerOrbit}
          format={min}
          onChange={setImaging}
        />
        <Slider
          name="Downlink rate (Mbit/s)"
          min={0}
          max={150}
          step={5}
          value={rate}
          format={value => value + ' Mbit/s'}
          onChange={setRate}
        />
        <Select
          name="Downlink stations"
          options={[['all', 'All three stations'], ...stationOptions]}
          value={network}
          onChange={setNetwork}
        />
        <Slider
          name="Recorder capacity (Gbit)"
          min={64}
          max={384}
          step={16}
          value={capacityGbit}
          format={gbit}
          onChange={setCapacity}
        />
        <Slider
          name="Requested starting fill (Gbit)"
          min={0}
          max={120}
          step={5}
          value={initialGbit}
          format={gbit}
          onChange={setInitial}
        />
        <ChipToggle label="Miss the longest contact" checked={missed} onChange={setMissed} />
      </Controls>
      <Metrics
        items={[
          [
            'Model peak fill',
            gbit(fixed(result.peakGbit, 1)),
            result.peakGbit > 0.9 * capacityGbit ? 'signal' : 'primary',
          ],
          ['Model data downlinked', gbit(fixed(result.downlinkedGbit, 1)), 'success'],
          ['Model data lost', gbit(fixed(result.lostGbit, 1)), overflow ? 'danger' : undefined],
          ['Model final fill', gbit(fixed(result.endGbit, 1))],
          ['Decision capacity status', overflow ? 'Overflow' : 'Within capacity', overflow ? 'danger' : 'success'],
        ]}
      />
      {overflow && (
        <p className="lab-caption">
          First loss at the end of the step at {clockTime(result.profile.find(row => row.lostGbit > 0).t)}.
        </p>
      )}
      <Scope>
        Given recording rate and recorder size · Model 10 s replay at a stable 5° contact mask · Decision imaging
        duration and contact availability.
      </Scope>
      <p className="lab-caption">
        Starts with {gbit(actualStart)} after applying capacity to the requested starting fill. The vertical scale
        expands with capacity or accumulated loss. The model generates {gbit(fixed(result.generatedGbit, 1))}.{' '}
        {missed
          ? 'Missed model contact: ' + stations[longest.station].name + ' at ' + clockTime(longest.start) + '.'
          : 'No missed contact injected.'}{' '}
        Downlink assumes one active link at the selected rate, even in overlapping windows.
      </p>
      <Ledger
        label="Inspect recorder replay"
        columns={['Elapsed time', 'Stored (Gbit)', 'Lost cumulatively (Gbit)']}
        rows={rows.map(row => [clockTime(row.t), fixed(row.fillGbit, 2), fixed(row.lostGbit, 2)])}
      />
    </OpsLab>
  );
}

/** Merge consecutive replay intervals that share a flag into [start, end] minute spans. */
function intervals(rows, flag) {
  const spans = [];
  let previous = 0;
  for (const row of rows) {
    if (row[flag]) {
      const last = spans.at(-1);
      if (last && Math.abs(last[1] - previous) < 1e-6) last[1] = row.t;
      else spans.push([previous, row.t]);
    }
    previous = row.t;
  }
  return spans;
}

function MinimumCharge({ betaDeg, imagingMin, arrayW, orbits }) {
  const cases = [20, 45].map(phase => ({
    phase,
    minimum: 100 * energyTimeline({ betaDeg, imagingMin, imagingPhase: phase / 100, arrayW, orbits }).minSoc,
  }));
  const low = Math.max(0, 5 * Math.floor((Math.min(...cases.map(item => item.minimum)) - 1) / 5));
  const high = Math.min(100, Math.max(low + 10, 5 * Math.ceil(Math.max(...cases.map(item => item.minimum)) / 5)));
  return (
    <SectionPlot
      height={150}
      label={cases
        .map(({ phase, minimum }) => `Start at ${phase}% gives ${minimum.toFixed(2)}% minimum charge`)
        .join('. ')}
    >
      {width => (
        <>
          {cases.map(({ phase, minimum }, i) => {
            const y = 45 + 53 * i;
            const x = 20 + ((width - 40) * (minimum - low)) / (high - low);
            return (
              <g key={phase}>
                <T x={20} y={y - 16} tone={ink} weight={600}>
                  Start at {phase}% · low {minimum.toFixed(2)}%
                </T>
                <line x1={20} x2={width - 20} y1={y} y2={y} stroke={axis} />
                <circle cx={x} cy={y} r={6} fill={wave} />
              </g>
            );
          })}
          <T x={20} y={130}>
            {low}%
          </T>
          <T x={width / 2} y={130} anchor="middle">
            Minimum charge
          </T>
          <T x={width - 20} y={130} anchor="end">
            {high}%
          </T>
        </>
      )}
    </SectionPlot>
  );
}

function EnergyPlot({ result, orbits }) {
  const clip = useId();
  const end = (orbits * result.periodMin) / 60;
  const rows = [{ t: 0, soc: 1 }, ...result.rows];
  const xTicks = niceTicks(0, end, 5).filter(value => value <= end + 1e-9);
  const lowest = rows.reduce((best, row) => (row.soc < best.soc ? row : best), rows[0]);
  return (
    <Axes
      fitContainer
      height={318}
      yUnit="Charge (%)"
      label="Battery state of charge through each model eclipse with the 70 percent decision floor, and a strip of eclipse, imaging and downlink intervals below"
      xLabel="Elapsed time (h)"
      yLabel="Charge (%)"
      xDomain={[0, end]}
      yDomain={[-38, 100]}
      xTicks={xTicks}
      compactXTicks={xTicks}
      yTicks={[0, 25, 50, 75, 100]}
    >
      {(x, y, top, bottom, left, right) => {
        const hours = row => row.t / 60;
        const curve = pathThrough(rows, x, y, hours, row => row.soc * 100);
        const eclipse = intervals(
          result.rows.map(row => ({ ...row, eclipse: !row.sunlit })),
          'eclipse',
        );
        const bands = [
          ['ECL', eclipse, muted],
          ['IMG', intervals(result.rows, 'imaging'), wave],
          ['DL', intervals(result.rows, 'downlink'), secondary],
        ];
        const lowX = x(hours(lowest));
        return (
          <>
            <defs>
              <clipPath id={clip}>
                <rect x={left} y={y(70)} width={right - left} height={y(0) - y(70)} />
              </clipPath>
            </defs>
            {eclipse.map(([start, stop]) => (
              <rect
                key={start}
                x={x(start / 60)}
                y={top}
                width={Math.max(1, x(stop / 60) - x(start / 60))}
                height={y(0) - top}
                fill={ink}
                fillOpacity=".08"
              />
            ))}
            <line x1={left} x2={right} y1={y(0)} y2={y(0)} stroke={axis} />
            <line
              x1={left}
              x2={right}
              y1={y(70)}
              y2={y(70)}
              stroke={signal}
              strokeWidth="1.8"
              strokeDasharray="7 4"
            />
            <path d={curve + `L${x(end)} ${y(0)}L${x(0)} ${y(0)}Z`} fill={wave} fillOpacity=".07" />
            <path d={curve} fill="none" stroke={wave} strokeWidth="2.4" strokeLinejoin="round" />
            <path
              d={curve}
              fill="none"
              stroke={danger}
              strokeWidth="2.6"
              strokeLinejoin="round"
              clipPath={`url(#${clip})`}
            />
            <circle
              cx={lowX}
              cy={y(lowest.soc * 100)}
              r="4"
              fill={lowest.soc < 0.7 ? danger : wave}
              stroke={plotFill}
              strokeWidth="2"
            />
            {bands.map(([name, spans, tone], index) => {
              const rowTop = y(-7 - index * 9.5);
              const rowHeight = y(-14 - index * 9.5) - rowTop;
              return (
                <g key={name}>
                  <rect x={left} y={rowTop} width={right - left} height={rowHeight} fill={grid} fillOpacity=".6" />
                  {spans.map(([start, stop]) => (
                    <rect
                      key={start}
                      x={x(start / 60)}
                      y={rowTop}
                      width={Math.max(1.5, x(stop / 60) - x(start / 60))}
                      height={rowHeight}
                      fill={tone}
                      fillOpacity={name === 'ECL' ? 0.45 : 0.8}
                    />
                  ))}
                  <T x={left - 6} y={rowTop + rowHeight / 2 + 3.5} anchor="end" size={9.5} tone={ink} weight={600}>
                    {name}
                  </T>
                </g>
              );
            })}
          </>
        );
      }}
    </Axes>
  );
}

export function EnergyLab({ initialBeta, initialImaging, initialPhase, initialArray, initialOrbits }) {
  const [betaDeg, setBeta] = useState(initialBeta);
  const [imagingMin, setImaging] = useState(initialImaging);
  const [phase, setPhase] = useState(initialPhase);
  const [arrayW, setArray] = useState(initialArray);
  const [orbits, setOrbits] = useState(initialOrbits);
  const result = energyTimeline({ betaDeg, imagingMin, imagingPhase: phase / 100, arrayW, orbits });
  const status = result.depleted
    ? 'Depleted · revise plan'
    : result.belowFloor
      ? 'Below 70% floor'
      : 'At or above 70% floor';
  const tone = result.depleted ? 'danger' : result.belowFloor ? 'signal' : 'success';
  return (
    <OpsLab>
      <PlotStage
        formula="Charge through eclipse"
        status={`${status} · min ${percent(result.minSoc)}`}
        tone={tone}
        captionLeft={
          result.eclipseMin === 0
            ? 'Full sun at this beta angle'
            : `Eclipse ${fixed(result.eclipseMin, 1)} of ${fixed(result.periodMin, 1)} min`
        }
        captionRight="Strip: ECL eclipse · IMG imaging · DL downlink"
      >
        <div className="ops-stage-stack">
          <EnergyPlot result={result} orbits={orbits} />
          <MinimumCharge betaDeg={betaDeg} imagingMin={imagingMin} arrayW={arrayW} orbits={orbits} />
        </div>
      </PlotStage>
      <Legend
        items={[
          ['Model charge', wave],
          ['Below floor', danger],
          ['Decision 70% floor', signal, 'dashed'],
          ['Eclipse', muted, 'band'],
          ['Imaging', wave, 'band'],
          ['Downlink', secondary, 'band'],
        ]}
      />
      <Controls>
        <Slider
          name="Beta angle (°)"
          min={0}
          max={90}
          value={betaDeg}
          format={value => value + '°'}
          onChange={setBeta}
        />
        <Slider
          name="Imaging per orbit (min)"
          min={0}
          max={40}
          value={imagingMin}
          format={min}
          onChange={setImaging}
        />
        <Slider
          name="Imaging starts (% of orbit)"
          min={0}
          max={95}
          value={phase}
          format={value => value + '%'}
          onChange={setPhase}
        />
        <Slider
          name="Array output in sunlight (W)"
          min={180}
          max={600}
          step={10}
          value={arrayW}
          format={value => value + ' W'}
          onChange={setArray}
        />
        <Slider name="Orbits replayed" min={1} max={6} value={orbits} onChange={setOrbits} />
      </Controls>
      <Metrics
        items={[
          [
            'Model eclipse each orbit',
            result.eclipseMin === 0 ? 'Full sun · 0 min' : min(fixed(result.eclipseMin, 2)),
          ],
          ['Model minimum charge', percent(result.minSoc), result.minSoc < 0.7 ? 'danger' : 'primary'],
          ['Model ending charge', percent(result.endSoc)],
          [
            'Model unmet demand',
            fixed(result.unservedWh, 1) + ' Wh',
            result.unservedWh > 0 ? 'danger' : undefined,
          ],
          ['Decision floor check', status, tone],
        ]}
      />
      <Scope>
        Given load, battery capacity and array power · Model cylindrical shadow and constant loads between events ·
        Decision 70% charge floor.
      </Scope>
      <p className="lab-caption">
        The curve uses your chosen start. The lower scales enlarge the two fixed starts for comparison and adjust
        to their minima. The profile starts with a full battery, uses 90% efficiency on charge and discharge, and
        carries recurring activities through orbit boundaries. Charge stops at zero. Unmet load accumulates
        separately. The model omits battery ageing and thermal effects.
      </p>
      <Ledger
        label="Inspect energy replay intervals"
        columns={['Interval ends', 'Lighting', 'Activity', 'Load (W)', 'Energy relative to capacity']}
        rows={result.rows.map(row => [
          clockTime(row.t * 60),
          row.sunlit ? 'Sunlight' : 'Eclipse',
          [row.imaging ? 'Imaging' : '', row.downlink ? 'Downlink' : ''].filter(Boolean).join(' and ') || 'Base',
          row.loadW,
          percent(row.soc),
        ])}
      />
    </OpsLab>
  );
}

export function LoadLab({ initialOffset }) {
  const [offset, set] = useState(initialOffset);
  const { overlap, peak } = activityLoad(offset);
  return (
    <CaseLab
      title="Above 360 W"
      reading={overlap + ' min'}
      label={`Combined demand reaches ${peak} watts`}
      height={238}
      controls={<Slider name="Radio start (min)" min={0} max={8} value={offset} onChange={set} format={min} />}
      note={`Model peak ${peak} W. The dashed line marks this plan’s limit. Both jobs last six minutes. Moving a transmission also needs a station booking.`}
    >
      {width => <Demand width={width} offset={offset} />}
    </CaseLab>
  );
}
