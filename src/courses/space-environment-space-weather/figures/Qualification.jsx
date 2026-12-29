import React from 'react';
import { c, Dot, Hatch, Line, Mark, Slab, Span } from './parts.jsx';
import { Beam } from './Materials.jsx';
import { annualDose, doseMargin, transmissionTest } from '../labs/models.js';

function Phases() {
  return (
    <>
      <Mark x={27} y={28} anchor="start">
        Insertion
      </Mark>
      <Line d="M30 38V118" color={c.ink} />
      <Slab x={30} y={63} w={126} h={49} />
      <Hatch x={156} y={63} w={210} h={49} color={c.secondary} />
      <Mark x={93} y={91}>
        Science
      </Mark>
      <Mark x={262} y={49}>
        Disposal allowance
      </Mark>
      {[0, 3, 8].map(y => (
        <Mark key={y} x={30 + 42 * y} y={141}>
          {y}
        </Mark>
      ))}
      <Mark x={195} y={173}>
        Years from launch
      </Mark>
    </>
  );
}

function Proof() {
  return (
    <>
      <Mark x={200} y={27}>
        Silicon dose (krad(Si))
      </Mark>
      <Line d="M29 105H371" />
      <Dot x={157} y={105} />
      <Mark x={139} y={80}>
        2.56 estimate
      </Mark>
      <Line d="M285 58V121" dash="4 3" color={c.secondary} width={2.5} />
      <Mark x={294} y={47}>
        5.12 required
      </Mark>
      <Dot x={68} y={163} hollow color={c.ink} />
      <Mark x={88} y={168} anchor="start">
        Test result still needed
      </Mark>
    </>
  );
}

function Heights() {
  return (
    <>
      <Mark x={200} y={25}>
        Height above Earth (km)
      </Mark>
      <Line d="M33 104H155M188 104H370M156 112l9 -17m6 17 9 -17" />
      {[
        [33, 0],
        [96, 450],
        [131, 700],
        [263, '20,200'],
        [350, '35,786'],
      ].map(([x, v], i) => (
        <g key={x}>
          {i === 0 ? <Line d="M33 97v14" color={c.ink} width={2.5} /> : <Dot x={x} y={104} r={4} />}
          <Mark x={x} y={i % 2 ? 83 : 136}>
            {v}
          </Mark>
        </g>
      ))}
      <Mark x={96} y={174}>
        Low orbits
      </Mark>
      <Mark x={284} y={174}>
        Distant orbits
      </Mark>
    </>
  );
}

function Trade() {
  return (
    <>
      {[
        [34.7, 1, 'Gas density'],
        [1, 3.19, 'Annual dose'],
      ].map(([a, b, label], i) => (
        <g key={label} transform={'translate(0 ' + i * 108 + ')'}>
          <Mark x={29} y={25} anchor="start">
            {label} · relative to lower value
          </Mark>
          {[a, b].map((v, j) => (
            <g key={j}>
              <Mark x={34} y={59 + j * 31}>
                {j ? 'B' : 'A'}
              </Mark>
              <Slab
                x={58}
                y={46 + 31 * j}
                w={(v * 245) / Math.max(a, b)}
                h={14}
                color={j ? c.secondary : c.primary}
              />
              <Mark x={320} y={59 + j * 31} anchor="start">
                {v}×
              </Mark>
            </g>
          ))}
        </g>
      ))}
    </>
  );
}

function PhaseDose() {
  const dose = annualDose('leo-polar', 2.5).total;
  return (
    <>
      <Mark x={192} y={26}>
        Accumulated dose (krad(Si))
      </Mark>
      {[1, 2, 3].map(i => (
        <g key={i}>
          <Slab x={30 + (i - 1) * 112} y={66} w={112} h={45} opacity={0.11 * i} />
          <Mark x={86 + (i - 1) * 112} y={94}>
            Year {i}
          </Mark>
          <Mark x={30 + i * 112} y={141}>
            {Number((i * dose).toPrecision(3))}
          </Mark>
        </g>
      ))}
      <Mark x={30} y={141}>
        0
      </Mark>
    </>
  );
}

function Factor() {
  return (
    <>
      <Mark x={196} y={22}>
        Requirement (krad(Si))
      </Mark>
      <Slab x={36} y={65} w={164} h={47} />
      <Hatch x={200} y={65} w={164} h={47} color={c.secondary} />
      <Mark x={118} y={51}>
        Model
      </Mark>
      <Mark x={282} y={51}>
        Allowance
      </Mark>
      <Mark x={36} y={140}>
        0
      </Mark>
      <Mark x={200} y={140}>
        2.56
      </Mark>
      <Mark x={364} y={140}>
        5.12
      </Mark>
      <Span x={36} end={364} y={188}>
        Factor of two applied once
      </Span>
    </>
  );
}

export function LossLine({ width = 400, final = 87 }) {
  const { loss, pass } = transmissionTest(final);
  const x = n => 26 + ((width - 52) * n) / 20;
  return (
    <>
      <Mark x={width / 2} y={23}>
        Loss (percentage points)
      </Mark>
      <Slab x={26} y={76} w={x(5) - 26} h={37} color={c.secondary} />
      <Line d={'M26 95H' + x(20)} />
      <Dot x={x(loss)} y={95} color={pass ? c.primary : c.danger} r={6} />
      <Mark x={x(5)} y={59} fill={c.secondary}>
        Limit 5
      </Mark>
      {[0, 5, 10, 15, 20].map(v => (
        <Mark key={v} x={x(v)} y={141}>
          {v}
        </Mark>
      ))}
    </>
  );
}

function Life() {
  return (
    <>
      <Mark x={200} y={25}>
        Years to 150 km
      </Mark>
      <Slab x={127} y={45} w={145} h={106} color={c.secondary} />
      <Line d="M40 95H288M314 95H379M289 103l9 -16m4 16 9 -16" />
      <Dot x={84} y={95} />
      <Mark x={79} y={71}>
        A · 1.52
      </Mark>
      <Dot x={352} y={95} color={c.accent} />
      <Mark x={346} y={71}>
        B · 66.7
      </Mark>
      <Mark x={40} y={175}>
        0
      </Mark>
      <Mark x={127} y={175}>
        3
      </Mark>
      <Mark x={272} y={175}>
        8
      </Mark>
      <Mark x={200} y={123}>
        Time allowed
      </Mark>
    </>
  );
}

function Pair() {
  const values = ['leo-low', 'leo-polar'].map(regime => doseMargin({ regime, shieldMm: 2.5, years: 3 }).required);
  return (
    <>
      <Mark x={18} y={23} anchor="start">
        Required dose (krad(Si))
      </Mark>
      <Mark x={345} y={23}>
        Rating 30
      </Mark>
      <Line d="M349 38V159" dash="6 5" color={c.warning} width={2.5} />
      {values.map((v, i) => (
        <g key={v} transform={'translate(0 ' + (60 + 62 * i) + ')'}>
          <Mark x={22} y={14}>
            {i ? 'B' : 'A'}
          </Mark>
          <Line d="M49 9H349" color={c.grid} />
          <Slab x={49} y={0} w={10 * v} h={18} />
          <Mark x={65 + 10 * v} y={14} anchor="start">
            {v.toFixed(2)}
          </Mark>
        </g>
      ))}
    </>
  );
}

function Evidence() {
  return (
    <>
      <Mark x={101} y={29}>
        Science
      </Mark>
      <Mark x={270} y={29}>
        Disposal
      </Mark>
      <Line d="M166 44V170M366 44V170" dash="4 5" />
      {[0, 1].map(i => (
        <g key={i} transform={'translate(0 ' + (79 + 68 * i) + ')'}>
          <Mark x={22} y={5}>
            {i ? 'B' : 'A'}
          </Mark>
          <Line d={'M46 0H' + (i ? 166 : 107)} color={c.primary} width={5} />
          <Line d={'M' + (i ? 166 : 107) + ' 0H' + (i ? 366 : 166)} color={c.warning} dash="6 5" width={4} />
          <Mark x={i ? 267 : 112} y={-14}>
            {i ? 'Deorbit action' : 'Hold orbit'}
          </Mark>
        </g>
      ))}
      <Mark x={46} y={192}>
        0
      </Mark>
      <Mark x={166} y={192}>
        3 y
      </Mark>
      <Mark x={366} y={192}>
        8 y
      </Mark>
    </>
  );
}

export default {
  'phase-strip': [186, Phases],
  'proof-line': [189, Proof],
  'regime-orbits': [190, Heights],
  'trade-axes': [217, Trade],
  'phase-dose': [161, PhaseDose],
  'spec-mark': [201, Factor],
  'beam-test': [206, () => <Beam film={false} />],
  'pass-line': [166, LossLine],
  'life-gates': [194, Life],
  'dose-pair': [178, Pair],
  'decision-gap': [211, Evidence],
};
