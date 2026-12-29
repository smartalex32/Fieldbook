import React from 'react';
import { Bar, Dot, Graph, Label, Line, Ruler, Span, c } from './parts.jsx';
import { energyTimeline, recorderTimeline, scheduleRequests, scheduleStations } from '../labs/models.js';
import { activityLoad } from '../labs/cases.js';

function Booking({ second = 6 }) {
  const x = t => 32 + 19 * t;
  return (
    <>
      <Label x={32} y={28} anchor="start">
        Larkspur · 10:00–10:08
      </Label>
      <Bar x={32} y={40} w={152} />
      <Label x={374} y={129} anchor="end">
        Wren · 10:{second === 6 ? '06–10:14' : '10–10:18'}
      </Label>
      <Bar x={x(second)} y={86} w={152} color={c.secondary} />
      {second === 6 ? (
        <Bar x={x(6)} y={40} w={38} h={63} hatch color={c.accent} />
      ) : (
        <>
          <Bar x={x(8)} y={40} w={95} dash="4 4" color={c.accent} />
          <Line d={`M${x(13)} 59V103`} color={c.accent} dash="3 3" />
        </>
      )}
      <Ruler x={x} y={151} values={[0, 3, 6, 9, 12, 15, 18]} label="Minutes past 10:00" />
    </>
  );
}

function Conflicts() {
  const x = t => 22 + 5 * t;
  return (
    <>
      {['Highmoor', 'Calder', 'Southreach'].map((station, i) => (
        <g key={station} transform={`translate(0 ${i * 103})`}>
          <Label x={22} y={20} anchor="start">
            {station}
          </Label>
          <Line d="M201 15h20" color={c.primary} width={5} />
          <Label x={229} y={20} anchor="start">
            Larkspur
          </Label>
          <Line d="M307 15h20" color={c.secondary} width={5} />
          <Label x={335} y={20} anchor="start">
            Wren
          </Label>
          {scheduleRequests
            .filter(r => r.station === station)
            .map(r => {
              const y = r.mission === 'Wren' ? 71 : 38;
              return (
                <g key={r.id}>
                  <Bar
                    x={x(r.start)}
                    y={y}
                    w={5 * (r.end - r.start)}
                    h={25}
                    color={y === 38 ? c.primary : c.secondary}
                  />
                  <Label x={(x(r.start) + x(r.end)) / 2} y={y + 17} size={14}>
                    {r.id}
                  </Label>
                  <Bar x={x(r.end)} y={y + 6} w={25} h={12} color={c.muted} dash="4 3" opacity={0.05} />
                </g>
              );
            })}
        </g>
      ))}
      <Bar x={x(25)} y={201} w={20} h={73} color={c.accent} hatch />
      <Ruler x={x} y={320} values={[0, 15, 30, 45, 60]} label="Minutes from start" />
    </>
  );
}

function Best() {
  return ['priority', 'optimal'].map((policy, i) => {
    const r = scheduleStations({ policy });
    return (
      <g key={policy} transform={`translate(0 ${i * 101})`}>
        <Label x={16} y={23} anchor="start">
          {i ? 'Best score' : 'Priority first'} · {r.volumeGbit} Gbit · {r.weightedValue} units
        </Label>
        {scheduleRequests.map(({ id }, k) => (
          <g key={id}>
            <Dot
              x={31 + k * 37}
              y={51}
              r={8}
              open={!r.served.includes(id)}
              color={r.served.includes(id) ? c.primary : c.axis}
            />
            <Label x={31 + k * 37} y={85} size={14}>
              {id}
            </Label>
          </g>
        ))}
      </g>
    );
  });
}

function Storage({ peak = false }) {
  const x = v => 24 + v * 1.375;
  return (
    <>
      {peak ? (
        [undefined, ['highmoor']].map((stationIds, i) => {
          const { peakGbit, endGbit } = recorderTimeline({ stationIds });
          return (
            <g key={i} transform={`translate(0 ${i * 70})`}>
              <Label x={24} y={25} anchor="start">
                {i ? 'Highmoor' : 'All three'} · peak {peakGbit}, end {endGbit} Gbit
              </Label>
              <Bar x={24} y={39} w={x(peakGbit) - 24} opacity={0.08} />
              <Bar x={24} y={39} w={x(endGbit) - 24} opacity={0.9} />
            </g>
          );
        })
      ) : (
        <>
          <Label x={24} y={26} anchor="start">
            Waiting · 40 Gbit
          </Label>
          <Line d="M51 33V42" />
          <Bar x={24} y={42} w={352} h={38} color={c.axis} opacity={0.07} />
          <Bar x={24} y={42} w={55} h={38} />
          <Bar x={79} y={42} w={49.5} h={38} opacity={0.8} />
          <Line d="M104 82V95H141" />
          <Label x={149} y={101} anchor="start">
            Image · 36 Gbit
          </Label>
        </>
      )}
      <Ruler y={146} x={x} values={[0, 64, 128, 192, 256]} label="Stored data (Gbit)" />
    </>
  );
}

function Activities() {
  const x = t => 32 + 24 * t;
  const y = w => 210 - w * 0.39;
  return (
    <>
      <Label x={32} y={27} anchor="start">
        Together · 390 W
      </Label>
      {[
        [0, 180, 'Base · 180 W', c.muted],
        [180, 120, 'Image · 120 W', c.primary],
        [300, 90, 'Radio · 90 W', c.secondary],
      ].map(([low, power, label, color]) => (
        <g key={label}>
          <Bar x={32} w={x(low ? 6 : 14) - 32} y={y(low + power)} h={0.39 * power} color={color} />
          <Label x={low ? 104 : 200} y={y(low + power / 2) + 5}>
            {label}
          </Label>
        </g>
      ))}
      <Ruler x={x} y={210} values={[0, 2, 4, 6, 8, 10, 12, 14]} label="Minutes after 13:40" />
    </>
  );
}

function CompareStarts() {
  const x = t => 32 + 22 * t;
  const y = w => 234 - 0.42 * w;
  return (
    <>
      {[0, 6].map((offset, i) => {
        const { watts, peak } = activityLoad(offset);
        const color = i ? c.secondary : c.primary;
        return (
          <g key={offset}>
            <Line d={`M26 ${20 + 30 * i}h39`} color={color} dash={i ? '6 4' : undefined} width={3} />
            <Label x={77} y={25 + 30 * i} anchor="start">
              Radio at 13:4{offset} · peak {peak} W
            </Label>
            <Line
              d={watts.map((w, j) => (j ? 'V' + y(w) : 'M32 ' + y(w)) + 'H' + x(j + 1)).join('')}
              color={color}
              width={3}
              dash={i ? '6 4' : undefined}
            />
          </g>
        );
      })}
      <Line d={`M32 ${y(360)}H384`} color={c.accent} dash="3 5" />
      <Label x={303} y={74}>
        360 W limit
      </Label>
      <Ruler x={x} y={234} values={[0, 4, 8, 12, 16]} label="Minutes after 13:40" />
    </>
  );
}

export function Demand({ offset = 0, width = 400 }) {
  const loads = activityLoad(offset);
  return (
    <Graph
      width={width}
      top="Total load (W)"
      bottom="Minutes after 13:40"
      x={[0, 4, 8, 12, 16]}
      y={[0, 100, 200, 300, 400]}
    >
      {(x, y) => (
        <>
          <Line d={`M51 ${y(360)}H${width - 34}`} dash="5 4" color={c.accent} />
          {loads.overlap > 0 && (
            <Bar x={x(offset)} y={y(390)} w={x(6) - x(offset)} h={y(360) - y(390)} color={c.accent} hatch />
          )}
          <Line
            d={loads.watts.map((w, i) => (i ? 'V' + y(w) : 'M51 ' + y(w)) + 'H' + x(i + 1)).join('')}
            color={c.primary}
            width={3}
          />
        </>
      )}
    </Graph>
  );
}

function Battery() {
  return (
    <>
      <rect x={28} y={60} width={336} height={69} rx={9} stroke={c.ink} fill="none" strokeWidth={3} />
      <Bar x={364} y={80} w={9} h={29} color={c.ink} />
      <Bar x={35} y={67} w={290} h={55} color={c.secondary} />
      <Bar x={325} y={67} w={32} h={55} color={c.accent} hatch />
      <Label x={180} y={100}>
        Equipment · 100.02 Wh
      </Label>
      <Label x={365} y={27} anchor="end" color={c.accent}>
        Loss · 11.11 Wh
      </Label>
      <Line d="M341 35V60" color={c.accent} />
      <Span x={28} end={364} y={185}>
        Drawn · 111.13 Wh
      </Span>
    </>
  );
}

function ImagePhase() {
  const { periodMin, eclipseMin } = energyTimeline();
  const x = v => 24 + 3.52 * v;
  return (
    <>
      <Label x={200} y={26}>
        Shadow · 33.34 min
      </Label>
      <Bar
        x={x(50 - (50 * eclipseMin) / periodMin)}
        y={42}
        w={(352 * eclipseMin) / periodMin}
        h={104}
        color={c.muted}
      />
      {[20, 45].map((v, i) => (
        <g key={v}>
          <Bar x={x(v)} y={59 + i * 51} w={(352 * 6) / periodMin} color={c.primary} opacity={0.75} />
          <Label x={i ? 275 : 27} y={73 + i * 51} anchor="start">
            At {v}%
          </Label>
        </g>
      ))}
      <Ruler y={166} x={x} values={[0, 25, 50, 75, 100]} label="Lap completed (%)" />
    </>
  );
}

function Floor() {
  const result = energyTimeline({ orbits: 1 });
  return (
    <Graph
      top="Battery energy (Wh)"
      bottom="Minutes into lap"
      x={[0, 25, 50, 75, 100]}
      y={[400, 450, 500, 550, 600]}
    >
      {(x, y) => (
        <>
          <Line d={`M51 ${y(420)}H366`} color={c.accent} dash="5 4" />
          <Line
            d={'M51 46' + result.rows.map(r => 'L' + x(r.t) + ' ' + y(600 * r.soc)).join('')}
            color={c.primary}
            width={3}
          />
          <Label x={99} y={y(420) - 12} color={c.accent}>
            420 Wh
          </Label>
        </>
      )}
    </Graph>
  );
}

export default {
  'shared-antenna': [220, Booking],
  'plan-gap': [220, () => <Booking second={10} />],
  'conflict-lanes': [390, Conflicts],
  'best-subset': [210, Best],
  'recorder-step': [214, Storage],
  'recorder-peaks': [214, () => <Storage peak />],
  'activity-bars': [280, Activities],
  'power-cap': [308, CompareStarts],
  'shadow-energy': [210, Battery],
  'image-phase': [237, ImagePhase],
  'charge-floor': [240, Floor],
};
