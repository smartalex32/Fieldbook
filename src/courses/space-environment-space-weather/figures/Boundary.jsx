import React from 'react';
import { Arrow, c, Dot, EarthGlyph, Line, Mark, Span, Sun } from './parts.jsx';
import { Bars } from './plots.jsx';
import { Meridian, orbitPath } from './Plasma.jsx';
import {
  crossingAngle,
  dynamicPressure,
  shueMagnetopause,
  dawnDuskField,
  noseDistances,
  GEOSTATIONARY_RE,
} from '../labs/models.js';

function Flow({ tail = false }) {
  return (
    <>
      <Sun x={19} y={110} r={15} />
      <Line d="M360 56C92 56 92 164 360 164" color={c.primary} width={3} />
      <EarthGlyph cx={265} cy={110} r={12} label="" />
      {tail ? (
        <>
          {[1, -1].map(s => (
            <g key={s} transform={'translate(0 110) scale(1 ' + s + ')'}>
              <Line d="M46 7C115 7 98 85 258 85H375" color={c.secondary} width={2.5} />
              <Arrow head={13} x1={345} y1={85} x2={380} y2={85} color={c.secondary} />
              <Arrow head={13} x1={121} y1={45} x2={144} y2={60} color={c.secondary} />
            </g>
          ))}
          <Mark x={193} y={115}>
            Nose
          </Mark>
          <Mark x={334} y={115}>
            Tail
          </Mark>
        </>
      ) : (
        <>
          <Line d="M219 12C59 23 59 197 219 208" dash="5 4" color={c.secondary} width={2.5} />
          <Arrow head={13} x1={41} y1={110} x2={89} y2={110} color={c.accent} />
          <Mark x={62} y={40}>
            Shock
          </Mark>
          <Mark x={155} y={68}>
            Sheath
          </Mark>
          <Dot x={159} y={110} />
          <Mark x={188} y={101}>
            Nose
          </Mark>
          <Mark x={299} y={92}>
            Earth
          </Mark>
          <Line d="M159 119V181M265 125V181" dash="3 5" />
          <Span x={159} end={265} y={190}>
            ≈ 63,710 km
          </Span>
        </>
      )}
    </>
  );
}

function Axes() {
  return (
    <>
      <EarthGlyph cx={197} cy={128} r={82} label="" />
      {[0, 9.2].map(a => (
        <g key={a} transform={'translate(197 128) rotate(' + a + ')'}>
          <Line d="M0 -111V111M-125 0H125" color={a ? c.accent : c.ink} width={2.4} dash={a ? undefined : '6 4'} />
        </g>
      ))}
      <Mark x={175} y={28} anchor="end">
        Spin axis
      </Mark>
      <Mark x={231} y={27} anchor="start" fill={c.accent}>
        Magnetic axis
      </Mark>
      <Mark x={67} y={148}>
        Geographic
      </Mark>
      <Mark x={67} y={173}>
        equator
      </Mark>
      <Mark x={336} y={171} fill={c.accent}>
        Magnetic
      </Mark>
      <Mark x={336} y={196} fill={c.accent}>
        equator
      </Mark>
    </>
  );
}

function polarPath(cx, cy, scale, radius, limit) {
  return orbitPath(t => {
    const angle = (2 * t - 1) * limit;
    const r = scale * radius(angle);
    return [cx - r * Math.cos(angle), cy + r * Math.sin(angle)];
  });
}

function Balance() {
  const x = v => 330 - v * 21;
  const [a, b] = [400, 800].map(speed => noseDistances(5, speed)[0]);
  return (
    <>
      <EarthGlyph cx={330} cy={111} r={21} label="" />
      {[a, b].map((nose, i) => {
        // Keep the pressure-balance nose and use the empirical flaring away from it.
        const shape = shueMagnetopause(0, dynamicPressure(5, i ? 800 : 400) * 1e9);
        return (
          <Line
            key={i}
            d={polarPath(330, 111, 21, theta => (nose * shape.radiusAt(theta)) / shape.r0, 0.32)}
            color={i ? c.secondary : c.primary}
            dash={i ? '5 4' : undefined}
            width={3}
          />
        );
      })}
      <Arrow head={11} x1={23} y1={111} x2={x(a) - 4} y2={111} color={c.accent} />
      <Arrow head={11} x1={257} y1={111} x2={x(a) + 4} y2={111} color={c.primary} />
      <Mark x={67} y={94}>
        Wind
      </Mark>
      <Mark x={245} y={94}>
        Field
      </Mark>
      <Mark x={115} y={25}>
        Initial
      </Mark>
      <Mark x={227} y={25} fill={c.secondary}>
        4 × pressure
      </Mark>
      <Mark x={200} y={211}>
        {a.toFixed(2)} → {b.toFixed(2)} Earth radii
      </Mark>
    </>
  );
}

export function Noses({ width = 400, values = noseDistances(), max = 12 }) {
  return (
    <Bars
      width={width}
      units="Nose distance (Earth radii)"
      max={max}
      rows={values.map((v, i) => [
        ['Balance', 'ECSS', 'Shue'][i],
        v,
        v.toFixed(2),
        [c.violet, c.muted, c.primary][i],
      ])}
    />
  );
}

function Crossing() {
  const shape = shueMagnetopause(-20, dynamicPressure(30, 800) * 1e9);
  const angle = crossingAngle(shape);
  const arc = t => polarPath(208, 148, 15, () => GEOSTATIONARY_RE, t);
  return (
    <>
      <Line d={arc(Math.PI)} color={c.secondary} width={3} />
      <Line d={arc(angle)} color={c.accent} width={5} />
      <Line d={polarPath(208, 148, 15, shape.radiusAt, 1.36)} color={c.primary} width={3} />
      {[-1, 1].map(s => (
        <Dot
          key={s}
          x={208 - 15 * GEOSTATIONARY_RE * Math.cos(angle)}
          y={148 + s * 15 * GEOSTATIONARY_RE * Math.sin(angle)}
          hollow
        />
      ))}
      <EarthGlyph cx={208} cy={148} r={15} label="" />
      <Mark x={57} y={153} fill={c.accent}>
        Outside
      </Mark>
      <Mark x={230} y={108} fill={c.secondary}>
        Inside
      </Mark>
      <Mark x={167} y={19} anchor="end" fill={c.primary}>
        Boundary
      </Mark>
      <Line d="M270 226L301 257" color={c.secondary} />
      <Mark x={390} y={278} anchor="end" fill={c.secondary}>
        Orbit · 6.62 Earth radii
      </Mark>
    </>
  );
}

function Connect() {
  return (
    <>
      <Mark x={98} y={23}>
        Before
      </Mark>
      <Sun x={21} y={119} r={14} />
      <EarthGlyph cx={178} cy={119} r={12} label="" />
      <Mark x={58} y={222} fill={c.primary}>
        Wind
      </Mark>
      <Mark x={58} y={242} fill={c.primary}>
        (south)
      </Mark>
      <Mark x={143} y={222} fill={c.accent}>
        Earth
      </Mark>
      <Mark x={143} y={242} fill={c.accent}>
        (north)
      </Mark>
      <Mark x={300} y={23}>
        After
      </Mark>
      <Line d="M58 43Q112 119 58 195" color={c.primary} width={3} />
      <Line d="M138 195Q84 119 138 43" color={c.accent} width={3} />
      <Arrow head={13} x1={85} y1={109} x2={85} y2={130} color={c.primary} />
      <Arrow head={13} x1={111} y1={130} x2={111} y2={109} color={c.accent} />
      {[1, -1].map(s => (
        <g key={s} transform={'translate(300 119) scale(' + s + ' ' + s + ')'}>
          <Line d="M-49 -76Q0 46 49 -76" color={c.secondary} width={3} />
          <Arrow head={13} x1={-11} y1={-16} x2={11} y2={-16} color={c.secondary} />
          <Dot x={-49} y={-76} color={s > 0 ? c.primary : c.accent} />
          <Dot x={49} y={-76} color={s > 0 ? c.accent : c.primary} />
        </g>
      ))}
    </>
  );
}

export function Coupling({ width = 400, fields = [10, -10] }) {
  return (
    <Bars
      width={width}
      max={12}
      units="Driving field (mV/m)"
      rows={fields.map(b => [String(b).replace('-', '−') + ' nT', Number(dawnDuskField(600, b).toFixed(1))])}
    />
  );
}

export default {
  'nose-section': [220, Flow],
  'flow-tail': [220, () => <Flow tail />],
  'axes-earth': [250, Axes],
  'shell-radius': [
    248,
    () => (
      <>
        <Meridian current={45} showRadii />
        <Mark x={53} y={27}>
          L = 4
        </Mark>
      </>
    ),
  ],
  'nose-balance': [225, Balance],
  'nose-three': [237, Noses],
  'geo-cross': [298, Crossing],
  'join-lines': [257, Connect],
  'south-field': [170, Coupling],
};
