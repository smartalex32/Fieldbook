import React, { useId, useMemo, useState } from 'react';
import { Axes, Legend, Metrics, Slider, fixed } from '../../../components/lab/PlotKit.jsx';
import {
  contactPlan, energyTimeline, recorderTimeline, requestsConflict, schedulePolicies,
  scheduleRequests, scheduleStations, stations,
} from './models.js';
import { alert, alternate, clockTime, Ledger, limit, nominal, Scope, SectionPlot, Select, trace } from './LabParts.jsx';

const stationOptions = Object.values(stations).map(({ id, name }) => [id, name]);
const min = value => value + ' min';
const gbit = value => value + ' Gbit';
const percent = value => fixed(value * 100, 1) + '%';
const scheduleX = minute => 120 + 6.8 * minute;

function SchedulePlot({ served, turnaround }) {
  const hatch = useId();
  const ticks = [0, 15, 30, 45, 60];
  return <SectionPlot height={271} label="Station schedule, with booked requests on top and unserved requests below each station lane.">
    <defs>
      <pattern id={hatch} width="5" height="5" patternUnits="userSpaceOnUse">
        <path d="M0 5L5 0" stroke={limit} />
      </pattern>
    </defs>
    {ticks.map(tick => <g key={tick}>
      <line x1={scheduleX(tick)} x2={scheduleX(tick)} y1="12" y2="241" stroke="var(--chart-axis)" />
      <text x={scheduleX(tick)} y="261" textAnchor="middle">{tick} m</text>
    </g>)}
    {stationOptions.map(([id, name], index) => {
      const y = 17 + 76 * index;
      // The fixture has at most two overlapping requests per station.
      let firstUnservedRowEnds = 0;
      return <g key={id}>
        <text x="12" y={y + 17}>{name}</text>
        <line x1={scheduleX(0)} x2={scheduleX(60)} y1={y + 71} y2={y + 71} stroke="var(--chart-axis)" />
        {scheduleRequests.filter(request => request.station === name).sort((a, b) => a.start - b.start).map(request => {
          const booked = served.has(request.id);
          const fitsFirstUnservedRow = request.start >= firstUnservedRowEnds;
          const row = booked ? y : y + (fitsFirstUnservedRow ? 23 : 46);
          if (!booked && fitsFirstUnservedRow) firstUnservedRowEnds = request.end;
          return <g key={request.id}>
            <rect x={scheduleX(request.start)} y={row} width={6.8 * (request.end - request.start)} height="20"
              fill={booked ? alternate : 'none'} fillOpacity=".18" stroke={booked ? alternate : alert}
              strokeDasharray={booked ? undefined : '4 3'} />
            {booked && turnaround > 0 && request.end < 60 && <rect x={scheduleX(request.end)} y={row}
              width={6.8 * Math.min(turnaround, 60 - request.end)} height="20" fill={`url(#${hatch})`} />}
            <text x={scheduleX(request.start) + 4} y={row + 16}>{request.id}</text>
          </g>;
        })}
      </g>;
    })}
  </SectionPlot>;
}

export function ScheduleLab({ initialPolicy, initialTurnaround }) {
  const [policy, setPolicy] = useState(initialPolicy);
  const [turnaroundMin, setTurnaround] = useState(initialTurnaround);
  const result = scheduleStations({ policy, turnaroundMin });
  const served = new Set(result.served);
  const acceptedRequests = scheduleRequests.filter(request => served.has(request.id));
  return <div className="extra-lab">
    <Scope>Given ten synthetic requests · Model fixed windows and requested volumes · Decision allocation policy and turnaround.</Scope>
    <div className="ops-controls">
      <Select name="Scheduling policy" options={Object.entries(schedulePolicies)} value={policy} onChange={setPolicy} />
      <Slider name="Turnaround per station (min)" min={0} max={15} value={turnaroundMin} format={min} onChange={setTurnaround} />
    </div>
    <SchedulePlot served={served} turnaround={turnaroundMin} />
    <Legend items={[[ 'Decision booked (solid, upper)', alternate], ['Unserved (dashed, lower)', alert], ['Turnaround (hatched)', limit]]} />
    <Metrics items={[
      ['Decision requests booked', result.served.length + ' of ' + scheduleRequests.length],
      ['Model booked volume', gbit(result.volumeGbit)],
      ['Model weighted value', result.weightedValue + ' weighted units'],
      ['Decision highest-priority requests served', result.priorityOneServed + ' of ' + result.priorityOneTotal],
    ]} />
    <p className="lab-caption">Modelled station and spacecraft conflicts both apply. The exhaustive policy maximises the declared score over ten requests. Volumes are assumptions held fixed across policies.</p>
    <Ledger label="Inspect requests and conflicts" columns={['Request', 'Spacecraft', 'Station', 'Start (min)', 'End (min)', 'Priority', 'Volume (Gbit)', 'Decision', 'Conflicts with booked']}
      rows={scheduleRequests.map(request => [
        request.id, request.mission, request.station, request.start, request.end, request.priority, request.volumeGbit,
        served.has(request.id) ? 'Booked' : 'Unserved',
        acceptedRequests.filter(accepted => accepted !== request && requestsConflict(request, accepted, turnaroundMin)).map(accepted => accepted.id).join(', ') || '—',
      ])} />
  </div>;
}

function RecorderPlot({ rows, passes, skipped, capacity, max }) {
  return <Axes responsive label="Model recorder fill, cumulative overflow, and station windows with a capacity limit"
    xLabel="Elapsed time (h)" yLabel="Data (Gbit)" xDomain={[0, 24]} yDomain={[0, max]} xTicks={[0, 3, 6, 9, 12, 15, 18, 21, 24]}
    compactXTicks={[0, 6, 12, 18, 24]} yTicks={[0, max / 2, max]}>
    {(x, y, top, bottom) => <>
      {passes.map(pass => <rect key={pass.station + pass.start} x={x(pass.start / 3600)} y={top}
        width={x(pass.end / 3600) - x(pass.start / 3600)} height={bottom - top}
        fill={pass === skipped ? 'none' : alternate} fillOpacity=".14"
        stroke={pass === skipped ? alert : alternate} strokeOpacity=".65" strokeDasharray="2 3" />)}
      <line x1={x(0)} x2={x(24)} y1={y(capacity)} y2={y(capacity)} stroke={limit} strokeDasharray="8 3 2 3" vectorEffect="non-scaling-stroke" />
      <polyline points={trace(rows, x, y, row => row.t / 3600, row => row.fillGbit)} fill="none"
        stroke={nominal} strokeWidth="2.1" strokeDasharray="6 4" vectorEffect="non-scaling-stroke" />
      <polyline points={trace(rows, x, y, row => row.t / 3600, row => row.lostGbit)} fill="none"
        stroke={alert} strokeWidth="2.1" strokeDasharray="2 3" vectorEffect="non-scaling-stroke" />
    </>}
  </Axes>;
}

export function RecorderLab({ initialImaging, initialRate, initialNetwork, initialCapacity, initialFill, initialMissed }) {
  const [imagingMinPerOrbit, setImaging] = useState(initialImaging);
  const [rate, setRate] = useState(initialRate);
  const [network, setNetwork] = useState(initialNetwork);
  const [capacityGbit, setCapacity] = useState(initialCapacity);
  const [initialGbit, setInitial] = useState(initialFill);
  const [missed, setMissed] = useState(initialMissed);
  const { passes } = useMemo(() => contactPlan({ stationIds: network === 'all' ? Object.keys(stations) : [network] }), [network]);
  const longest = passes.reduce((best, pass) => best.durationS >= pass.durationS ? best : pass);
  const skipped = missed ? longest : null;
  const actualStart = Math.min(initialGbit, capacityGbit);
  const result = recorderTimeline({ imagingMinPerOrbit, downlinkRateBps: rate * 1e6, capacityGbit,
    initialGbit: actualStart, passes: passes.filter(pass => pass !== skipped) });
  const rows = [
    { t: 0, fillGbit: actualStart, lostGbit: 0 },
    ...result.rows,
    { t: 86400, fillGbit: result.endGbit, lostGbit: result.lostGbit },
  ];
  const max = 100 * Math.ceil(Math.max(capacityGbit, result.lostGbit) / 100);
  return <div className="extra-lab">
    <Scope>Given recording rate and recorder size · Model 10 s replay at a stable 5° contact mask · Decision imaging duration and contact availability.</Scope>
    <div className="ops-controls">
      <Slider name="Imaging per orbit (min)" min={0} max={20} value={imagingMinPerOrbit} format={min} onChange={setImaging} />
      <Slider name="Downlink rate (Mbit/s)" min={0} max={150} step={5} value={rate} format={value => value + ' Mbit/s'} onChange={setRate} />
      <Select name="Downlink stations" options={[[ 'all', 'All three stations'], ...stationOptions]} value={network} onChange={setNetwork} />
      <Slider name="Recorder capacity (Gbit)" min={64} max={384} step={16} value={capacityGbit} format={gbit} onChange={setCapacity} />
      <Slider name="Requested starting fill (Gbit)" min={0} max={120} step={5} value={initialGbit} format={gbit} onChange={setInitial} />
      <label className="lab-toggle"><input type="checkbox" checked={missed} onChange={event => setMissed(event.target.checked)} /> Miss the longest contact</label>
    </div>
    <RecorderPlot rows={rows} passes={passes} skipped={skipped} capacity={capacityGbit} max={max} />
    <Legend items={[[ 'Model stored (dash)', nominal], ['Model overflow (dots)', alert], ['Capacity (dash-dot)', limit], ['Contact window (band)', alternate]]} />
    <Metrics items={[
      ['Model peak fill', gbit(fixed(result.peakGbit, 1))],
      ['Model data downlinked', gbit(fixed(result.downlinkedGbit, 1))],
      ['Model data lost', gbit(fixed(result.lostGbit, 1))],
      ['Model final fill', gbit(fixed(result.endGbit, 1))],
      ['Decision capacity status', result.lostGbit > 0 ? 'Overflow' : 'Within capacity'],
    ]} />
    <p className="lab-caption">Starts with {gbit(actualStart)} after applying capacity to the requested starting fill. The model generates {gbit(fixed(result.generatedGbit, 1))}. {missed
      ? 'Missed model contact: ' + stations[longest.station].name + ' at ' + clockTime(longest.start) + '.'
      : 'No missed contact injected.'} Downlink assumes one active link at the selected rate, even in overlapping windows.</p>
    <Ledger label="Inspect recorder replay" columns={['Elapsed time', 'Stored (Gbit)', 'Lost cumulatively (Gbit)']}
      rows={rows.map(row => [clockTime(row.t), fixed(row.fillGbit, 2), fixed(row.lostGbit, 2)])} />
  </div>;
}

function EnergyPlot({ result, orbits }) {
  const end = orbits * result.periodMin / 60;
  const rows = [{ t: 0, soc: 1 }, ...result.rows];
  const eclipseHours = result.eclipseMin / 60;
  const ticks = [0, Number((end / 2).toFixed(1)), Number(end.toFixed(1))];
  return <Axes responsive label="Battery state of charge through each model eclipse with the 70 percent decision floor"
    xLabel="Elapsed time (h)" yLabel="Charge (%)" xDomain={[0, Math.max(end, ticks.at(-1))]} yDomain={[0, 100]}
    xTicks={ticks} compactXTicks={ticks} yTicks={[0, 50, 70, 100]}>
    {(x, y, top, bottom) => <>
      {eclipseHours > 0 && Array.from({ length: orbits }, (_, index) => {
        const middle = (index + 0.5) * result.periodMin / 60;
        return <rect key={middle} x={x(middle - eclipseHours / 2)} y={top}
          width={x(eclipseHours) - x(0)} height={bottom - top}
          fill={alternate} fillOpacity=".14" stroke={alternate} strokeDasharray="2 3" />;
      })}
      <polyline points={trace(rows, x, y, row => row.t / 60, row => row.soc * 100)}
        fill="none" stroke={nominal} strokeWidth="2.1" strokeDasharray="6 4" vectorEffect="non-scaling-stroke" />
      <line x1={x(0)} x2={x(end)} y1={y(70)} y2={y(70)} stroke={limit} strokeDasharray="8 3 2 3" vectorEffect="non-scaling-stroke" />
    </>}
  </Axes>;
}

export function EnergyLab({ initialBeta, initialImaging, initialPhase, initialArray, initialOrbits }) {
  const [betaDeg, setBeta] = useState(initialBeta);
  const [imagingMin, setImaging] = useState(initialImaging);
  const [phase, setPhase] = useState(initialPhase);
  const [arrayW, setArray] = useState(initialArray);
  const [orbits, setOrbits] = useState(initialOrbits);
  const result = energyTimeline({ betaDeg, imagingMin, imagingPhase: phase / 100, arrayW, orbits });
  return <div className="extra-lab">
    <Scope>Given load, battery capacity and array power · Model cylindrical shadow and constant loads between events · Decision 70% charge floor.</Scope>
    <div className="ops-controls">
      <Slider name="Beta angle (°)" min={0} max={90} value={betaDeg} format={value => value + '°'} onChange={setBeta} />
      <Slider name="Imaging per orbit (min)" min={0} max={40} value={imagingMin} format={min} onChange={setImaging} />
      <Slider name="Imaging starts (% of orbit)" min={0} max={95} value={phase} format={value => value + '%'} onChange={setPhase} />
      <Slider name="Array output in sunlight (W)" min={180} max={600} step={10} value={arrayW} format={value => value + ' W'} onChange={setArray} />
      <Slider name="Orbits replayed" min={1} max={6} value={orbits} onChange={setOrbits} />
    </div>
    <EnergyPlot result={result} orbits={orbits} />
    <Legend items={[[ 'Model charge (dash)', nominal], ['Model eclipse (dotted band)', alternate], ['Decision charge floor (dash-dot)', limit]]} />
    <Metrics items={[
      ['Model eclipse each orbit', result.eclipseMin === 0 ? 'Full sun · 0 min' : min(fixed(result.eclipseMin, 2))],
      ['Model minimum charge', percent(result.minSoc)],
      ['Model ending charge', percent(result.endSoc)],
      ['Model unmet demand', fixed(result.unservedWh, 1) + ' Wh'],
      ['Decision floor check', result.depleted ? 'Depleted · revise plan' : result.belowFloor ? 'Below 70% floor' : 'At or above 70% floor'],
    ]} />
    <p className="lab-caption">The profile starts with a full battery, uses 90% efficiency on charge and discharge, and carries recurring activities through orbit boundaries. Charge stops at zero. Unmet load accumulates separately. The model omits battery ageing and thermal effects.</p>
    <Ledger label="Inspect energy replay intervals" columns={['Interval ends', 'Lighting', 'Activity', 'Load (W)', 'Energy relative to capacity']}
      rows={result.rows.map(row => [
        clockTime(row.t * 60), row.sunlit ? 'Sunlight' : 'Eclipse',
        [row.imaging ? 'Imaging' : '', row.downlink ? 'Downlink' : ''].filter(Boolean).join(' and ') || 'Base',
        row.loadW, percent(row.soc),
      ])} />
  </div>;
}
