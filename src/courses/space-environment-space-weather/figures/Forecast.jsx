import React from 'react';
import { Arrow, c, Dot, EarthGlyph, Kittiwake, Line, Mark, Slab, Span, Sun } from './parts.jsx';
import { l1LeadMinutes, transitHours, warningLead } from '../labs/models.js';

function Window() {
  const x = v => 29 + 5.7 * v;
  const a = x(transitHours(1200)),
    b = x(transitHours(800));
  return (
    <>
      <Mark x={24} y={27} anchor="start">
        Arrival window
      </Mark>
      <Span x={a} end={b} y={62}>
        17.3 h
      </Span>
      <Slab x={a} y={79} w={b - a} h={36} />
      <Line d="M29 115H371" />
      {[0, 12, 24, 36, 48, 60].map(h => (
        <Mark key={h} x={x(h)} y={141}>
          {h}
        </Mark>
      ))}
      <Mark x={200} y={173}>
        Hours since departure
      </Mark>
    </>
  );
}

function Monitor() {
  return (
    <>
      <Kittiwake x={82} y={95} tilt={-90} scale={0.8} />
      <EarthGlyph cx={332} cy={95} r={42} label="Earth" />
      <Line d="M61 28V155" dash="5 4" color={c.secondary} />
      <Mark x={123} y={35}>
        L1
      </Mark>
      <Arrow x1={110} y1={95} x2={277} y2={95} head={13} />
      <Mark x={195} y={79}>
        800 km/s
      </Mark>
      <Span x={82} end={332} y={175}>
        1.5 million km
      </Span>
    </>
  );
}

function Corona() {
  return (
    <>
      {[0, 1].map(i => (
        <g key={i} transform={'translate(' + (103 + 194 * i) + ' 98)'}>
          <circle r={85} fill={c.axis} fillOpacity=".1" stroke={c.axis} />
          <circle r={28} fill={c.surface} stroke={c.ink} strokeWidth="2" />
          <circle r={9} fill="none" stroke={c.axis} strokeDasharray="3 3" />
          <Line d="M34 -30Q55 0 34 30" color={i ? c.axis : c.primary} dash={i ? '5 4' : undefined} width={3} />
          {i === 1 && <Line d="M57 -49Q91 0 57 49" color={c.primary} width={3} />}
          <Mark x={0} y={111}>
            {i ? '1 hour later' : 'First image'}
          </Mark>
        </g>
      ))}
    </>
  );
}

export function Lead({ width = 400, speed = 800, processing = 10 }) {
  const total = l1LeadMinutes(speed);
  const useful = warningLead(speed, processing);
  const x = v => 25 + ((width - 50) * v) / 90;
  return (
    <>
      <Mark x={width / 2} y={24}>
        Minutes after detection
      </Mark>
      {processing > 0 && (
        <Slab x={25} y={56} w={x(Math.min(total, processing)) - 25} h={30} color={c.accent} opacity={0.48} />
      )}
      {useful > 0 && <Slab x={x(processing)} y={56} w={x(total) - x(processing)} h={30} opacity={0.46} />}
      <Line d={'M25 86H' + (width - 25) + 'M' + x(total) + ' 42V93'} color={c.ink} />
      {[0, 30, 60, 90].map(v => (
        <Mark key={v} x={x(v)} y={111}>
          {v}
        </Mark>
      ))}
      <Mark x={width / 2} y={143} fill={c.accent}>
        Processing · {processing} min
      </Mark>
      <Mark x={width / 2} y={169} fill={c.primary}>
        Lead · {Number(useful.toFixed(2))} min
      </Mark>
    </>
  );
}

function Side() {
  return (
    <>
      <Line d="M85 46L285 46M85 46L185 219" dash="5 4" />
      <Line d="M285 46L165 46L185 219" color={c.primary} width={2.7} />
      <Line d="M145 11Q183 46 145 81" color={c.accent} width={3} />
      <Sun x={85} y={46} r={22} />
      <EarthGlyph cx={285} cy={46} r={18} label="" />
      <Mark x={342} y={52}>
        Earth
      </Mark>
      <Mark x={51} y={94}>
        Sun
      </Mark>
      <Mark x={132} y={78}>
        60°
      </Mark>
      <Dot x={185} y={219} />
      <Mark x={218} y={225}>
        L5
      </Mark>
      <Mark x={249} y={118} fill={c.accent}>
        Front
      </Mark>
      <Line d="M223 111L163 68" color={c.accent} />
    </>
  );
}

function Deadline() {
  const x = h => 40 + (h - 40) * 27;
  return (
    <>
      <Mark x={22} y={26} anchor="start">
        Hours from eruption
      </Mark>
      <Span x={x(transitHours(900))} end={x(48)} y={72}>
        1.83 h
      </Span>
      <Line d="M40 111H364" />
      <Line d={'M' + x(48) + ' 83v46'} color={c.warning} dash="5 4" width={3} />
      <Dot x={x(transitHours(900))} y={111} />
      <Mark x={197} y={151} anchor="end">
        46.17 h
      </Mark>
      <Mark x={265} y={151} anchor="start">
        48 h limit
      </Mark>
      <Mark x={40} y={151}>
        40
      </Mark>
      <Mark x={364} y={151}>
        52
      </Mark>
    </>
  );
}

function Errors() {
  return (
    <>
      <Mark x={171} y={25}>
        Observed arrival
      </Mark>
      <Line d="M171 35V170" dash="5 3" />
      <Arrow x1={171} y1={79} x2={51} y2={79} head={13} />
      <Arrow x1={171} y1={145} x2={351} y2={145} color={c.accent} head={13} />
      <Mark x={107} y={64}>
        −8 h
      </Mark>
      <Mark x={268} y={128}>
        +12 h
      </Mark>
      <Mark x={96} y={190}>
        Early
      </Mark>
      <Mark x={284} y={190}>
        Late
      </Mark>
    </>
  );
}

function Runs({ cut = false }) {
  return (
    <>
      {Array.from({ length: 200 }, (_, i) => {
        const select = cut ? i >= 170 : i >= 20 && i < 180;
        return (
          <Dot
            key={i}
            x={39 + 17 * Math.floor(i / 10)}
            y={25 + 14 * (i % 10)}
            r={3.1}
            hollow={!select}
            color={select ? (cut ? c.accent : c.primary) : c.axis}
          />
        );
      })}
      {cut ? (
        <>
          <Line d="M319.5 11V164" color={c.warning} dash="4 3" />
          <Mark x={200} y={190}>
            170 within · 30 over 8 years
          </Mark>
        </>
      ) : (
        <Span x={65} end={337} y={195}>
          Middle 160
        </Span>
      )}
    </>
  );
}

export default {
  'solar-window': [185, Window],
  'upstream-window': [187, Monitor],
  'corona-view': [224, Corona],
  'monitor-lead': [188, Lead],
  'side-view': [244, Side],
  'arrival-band': [174, Deadline],
  'signed-errors': [209, Errors],
  'sample-range': [207, Runs],
  'sample-cut': [209, () => <Runs cut />],
};
