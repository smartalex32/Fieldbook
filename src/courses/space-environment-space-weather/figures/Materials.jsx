import React from 'react';
import { Arrow, c, Dot, Hatch, Line, Mark, Slab, Span } from './parts.jsx';
import { Bars, Graph } from './plots.jsx';
import { massPercent } from '../labs/models.js';

export function Beam({ width = 400, final = 87, film = true }) {
  return (
    <>
      {[90, final].map((v, i) => (
        <g key={i} transform={'translate(0 ' + (i * 100 + 60) + ')'}>
          <Mark x={width / 2} y={-32}>
            {i ? 'After' : 'Before'}
          </Mark>
          <Arrow x1={18} y1={0} x2={width * 0.42} y2={0} color={c.accent} head={13} width={6} />
          <Mark x={width * 0.22} y={-13}>
            100
          </Mark>
          <ellipse
            cx={width * 0.48}
            rx={13}
            ry={29}
            stroke={c.primary}
            strokeWidth="2"
            fill={c.primary}
            fillOpacity=".2"
          />
          {film && i === 1 && (
            <path d={'M' + width * 0.48 + ' -29q-28 29 0 58'} stroke={c.warning} strokeWidth="6" fill="none" />
          )}
          <Arrow
            x1={width * 0.55}
            y1={0}
            x2={width * (0.55 + (0.42 * v) / 100)}
            y2={0}
            head={13}
            width={6}
            color={c.primary}
          />
          <Mark x={width * 0.76} y={-13}>
            {v}
          </Mark>
        </g>
      ))}
    </>
  );
}

function Change() {
  return (
    <>
      {[0, 1].map(i => (
        <g key={i} transform={'translate(' + (23 + 195 * i) + ' 0)'}>
          <Mark x={79} y={26}>
            {i ? 'Erosion' : 'Film'}
          </Mark>
          <Slab x={0} y={100 + i * 27} w={157} h={71 - i * 27} />
          {i ? <Hatch x={0} y={100} w={157} h={27} /> : <Slab x={0} y={73} w={157} h={27} color={c.secondary} />}
          <Mark x={79} y={58}>
            {i ? '−1 µm' : '+1 µm'}
          </Mark>
        </g>
      ))}
      <Line d="M10 100H390" dash="6 4" color={c.ink} />
      <Mark x={200} y={198}>
        Dashed line · original surface
      </Mark>
    </>
  );
}

function Current() {
  return (
    <>
      <Slab x={17} y={142} w={366} h={49} />
      {[0, 1, 2, 3, 4].map(i => (
        <g key={i} transform={'translate(' + (46 + 72 * i) + ' 0)'}>
          <Dot x={0} y={i < 3 ? 50 : 118} r={11} hollow />
          <Mark x={0} y={i < 3 ? 55 : 123}>
            −
          </Mark>
          <Arrow
            x1={0}
            y1={i < 3 ? 65 : 104}
            x2={0}
            y2={i < 3 ? 138 : 41}
            head={12}
            color={i < 3 ? c.primary : c.accent}
          />
        </g>
      ))}
      <Mark x={115} y={23}>
        Arriving
      </Mark>
      <Mark x={300} y={23}>
        Leaving
      </Mark>
      <Mark x={200} y={173}>
        One extra electron
      </Mark>
    </>
  );
}

function Buried() {
  return (
    <>
      <Slab x={24} y={61} w={352} h={94} color={c.secondary} />
      <Mark x={300} y={90}>
        Insulator
      </Mark>
      <Slab x={24} y={155} w={352} h={39} color={c.axis} />
      <Mark x={285} y={181}>
        Conductor
      </Mark>
      {[55, 105, 155].map(x => (
        <g key={x}>
          <Arrow x1={x} y1={16} x2={x} y2={94} color={c.primary} head={12} />
          <Dot x={x} y={111} hollow r={10} />
          <Mark x={x} y={116}>
            −
          </Mark>
          <Mark x={x} y={174}>
            +
          </Mark>
        </g>
      ))}
      <Arrow x1={237} y1={153} x2={237} y2={106} color={c.accent} head={12} />
      <Mark x={295} y={135}>
        Field
      </Mark>
    </>
  );
}

function Collector() {
  return (
    <>
      <Slab x={28} y={158} w={137} h={34} />
      <Mark x={96} y={181}>
        2 g sample
      </Mark>
      <Slab x={234} y={38} w={139} h={17} color={c.secondary} />
      <Mark x={303} y={24}>
        Cold plate
      </Mark>
      {[
        [22, 52],
        [87, 20],
        [170, 53],
        [277, 58],
      ].map(([x, y], i) => (
        <Arrow
          key={x}
          x1={48 + i * 28}
          y1={156}
          x2={x}
          y2={y}
          color={i === 3 ? c.secondary : c.primary}
          head={12}
        />
      ))}
      <Mark x={311} y={104}>
        3 mg caught
      </Mark>
      <Mark x={264} y={179}>
        12 mg lost
      </Mark>
    </>
  );
}

export function Loss({ width = 400, mg = 3 }) {
  const x = v => 23 + ((width - 46) * v) / 1.1;
  return (
    <>
      {[
        [12, 1, 'Lost'],
        [mg, 0.1, 'Collected'],
      ].map(([value, limit, name], i) => (
        <g key={name} transform={'translate(0 ' + (47 + i * 94) + ')'}>
          <Mark x={23} y={-17} anchor="start">
            {name}
          </Mark>
          <Mark x={width - 23} y={-17} anchor="end">
            {massPercent(value).toFixed(2)}%
          </Mark>
          <Line d={'M23 9H' + (width - 23)} color={c.grid} />
          {value > 0 && <Slab x={23} y={0} w={x(massPercent(value)) - 23} h={18} opacity={0.4} />}
          <Line d={'M' + x(limit) + ' -8v34'} dash="4 2" color={c.warning} width={3} />
          <Mark x={i ? 23 : width - 23} y={46} anchor={i ? 'start' : 'end'}>
            Limit {limit}%
          </Mark>
        </g>
      ))}
    </>
  );
}

function Oxygen() {
  return (
    <>
      <Slab x={307} y={27} w={22} h={153} />
      {[50, 102, 154].map(y => (
        <g key={y}>
          {[47, 105, 163].map(x => (
            <Dot key={x} x={x} y={y} r={5} />
          ))}
          <Arrow x1={185} y1={y} x2={300} y2={y} color={c.primary} head={12} />
        </g>
      ))}
      <Mark x={159} y={23}>
        Oxygen at 7600 m/s
      </Mark>
      <Mark x={301} y={207}>
        Forward face
      </Mark>
    </>
  );
}

function Edge() {
  return (
    <>
      <Hatch x={55} y={39} w={192} h={105} />
      <Slab x={55} y={144} w={192} h={54} />
      <Line d="M55 39H247" dash="5 4" />
      <Arrow x1={269} y1={39} x2={269} y2={144} color={c.ink} doubleEnded />
      <Mark x={330} y={97}>
        131.41 µm
      </Mark>
      <Mark x={150} y={177}>
        Polymer left
      </Mark>
      <Mark x={150} y={25}>
        Original edge
      </Mark>
    </>
  );
}

function Joint({ clamped = false }) {
  return (
    <>
      {[0, 1].map(i => (
        <Slab
          key={i}
          x={55}
          y={63 + i * 45}
          w={clamped || i ? 256 : 311}
          h={45}
          color={i ? c.secondary : c.primary}
        />
      ))}
      {!clamped && <Hatch x={34} y={40} w={20} h={132} color={c.ink} />}
      {clamped ? (
        <>
          <Slab x={55} y={52} w={311} h={56} opacity={0} dash="5 5" color={c.axis} />
          <Mark x={207} y={31}>
            Free length
          </Mark>
          <Line d="M55 108H311" color={c.ink} width={4} />
          <Arrow x1={64} y1={85} x2={142} y2={85} head={12} />
          <Arrow x1={300} y1={85} x2={222} y2={85} head={12} />
          <Mark x={182} y={91}>
            3 MPa
          </Mark>
          <Mark x={184} y={140}>
            Stiffer layer
          </Mark>
        </>
      ) : (
        <>
          <Span x={311} end={366} y={53}>
            0.1 mm
          </Span>
          <Span x={55} end={311} y={192}>
            100 mm
          </Span>
        </>
      )}
    </>
  );
}

export default {
  'film-optic': [205, Beam],
  'surface-change': [212, Change],
  'surface-arrows': [205, Current],
  'buried-field': [208, Buried],
  'collector-view': [209, Collector],
  'loss-bars': [204, Loss],
  'oxygen-face': [222, Oxygen],
  'eroded-edge': [212, Edge],
  'uv-change': [
    176,
    () => (
      <Bars
        units="Absorbed power (W) from 100 W"
        rows={[
          ['Before', 20],
          ['After', 30, 30, c.accent],
        ]}
        max={100}
      />
    ),
  ],
  'joint-slip': [204, Joint],
  'joint-stress': [209, () => <Joint clamped />],
  'cycle-dwell': [
    224,
    () => (
      <Graph
        x={[0, 2, 3, 6, 9, 12, 14]}
        y={[0, 25, 50]}
        top="Temperature rise (K)"
        bottom="Time (min)"
        line={[
          [0, 0],
          [2, 50],
          [12, 50],
          [14, 0],
        ]}
      >
        {(x, y) => (
          <Line d={'M' + x(3) + ' ' + y(50) + 'L' + x(5) + ' ' + y(0)} color={c.accent} dash="6 4" width={3} />
        )}
      </Graph>
    ),
  ],
};
