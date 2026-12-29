import React from 'react';
import { Arrow, Craft, Dish, Dot, Events, Graph, Label, Line, Span, c } from './parts.jsx';
import { temperature } from '../labs/cases.js';

function Replies() {
  return (
    <>
      <Craft x={65} y={38} />
      <Dish x={65} y={202} tilt={0} />
      <Line d="M115 38H383M115 202H383" dash="4 4" />
      {['C42', 'Accepted', 'File stored'].map((name, i) => (
        <g key={name}>
          <Arrow
            x1={145 + i * 96}
            x2={145 + i * 96}
            y1={i ? 46 : 194}
            y2={i ? 194 : 46}
            head={13}
            color={i ? c.secondary : c.primary}
          />
          <Label x={145 + i * 96} y={i ? 26 : 231}>
            {name}
          </Label>
        </g>
      ))}
    </>
  );
}

function Ladder() {
  return (
    <>
      <Label x={24} y={25} anchor="start">
        C42 · command reports
      </Label>
      <Line d="M41 59V191" />
      {['Accepted', 'Started', 'Progress', 'Completed'].map((word, i) => (
        <g key={word}>
          <Dot x={41} y={59 + 44 * i} r={8} open={i !== 0} />
          <Label x={66} y={64 + 44 * i} anchor="start">
            {word}
          </Label>
          <Label x={375} y={64 + 44 * i} anchor="end">
            {['12:11', 'Due 13:40', 'If requested', 'To check'][i]}
          </Label>
        </g>
      ))}
      <Line d="M24 220H376" dash="4 5" />
      <Label x={24} y={247} anchor="start">
        Evidence of the effect
      </Label>
      <Dot x={41} y={280} r={8} open color={c.accent} />
      <Label x={66} y={285} anchor="start">
        File in recorder
      </Label>
    </>
  );
}

function Slots() {
  return (
    <>
      <Line d="M42 112H357" dash="4 6" />
      {[0, 1].map(i => (
        <g key={i}>
          <Dot x={103 + i * 194} y={112} r={11} open={!!i} color={i ? c.accent : c.secondary} />
          <Label x={103 + i * 194} y={55}>
            {['Sample 1', 'Sample 2'][i]}
          </Label>
          <Label x={103 + i * 194} y={161} color={i ? c.accent : c.secondary}>
            {['14.62 °C', 'Invalid'][i]}
          </Label>
        </g>
      ))}
    </>
  );
}

export function Calibration({ width = 400, count = 2731, valid = true }) {
  return (
    <Graph
      width={width}
      x={[0, 1000, 2000, 3000, 4000]}
      xMax={4095}
      y={[-50, -25, 0, 25, 50]}
      top="Temperature (°C)"
      bottom="Raw count"
    >
      {(x, y) => (
        <>
          <Line d={`M51 ${y(-40)}L${x(4095)} ${y(temperature(4095))}`} color={c.primary} width={3} />
          <Line d={`M${x(count)} 171V${valid ? y(temperature(count)) : 46}`} color={c.accent} dash="4 4" />
          {valid ? (
            <Dot x={x(count)} y={y(temperature(count))} r={6} color={c.accent} />
          ) : (
            <Dot x={x(count)} y={171} open color={c.accent} />
          )}
        </>
      )}
    </Graph>
  );
}

function Echo() {
  return (
    <>
      <Dish x={51} y={109} tilt={83} />
      <Craft x={342} y={104} rotate={-90} />
      <Arrow x1={105} y1={82} x2={304} y2={82} head={13} />
      <Arrow x1={304} y1={125} x2={105} y2={125} color={c.secondary} head={13} />
      <Label x={200} y={63}>
        Out · 4 ms
      </Label>
      <Label x={200} y={157}>
        Back · 4 ms
      </Label>
      <Span x={51} end={342} y={217}>
        1,200 km
      </Span>
    </>
  );
}

function Ranges() {
  return (
    <>
      {[140, 260].map((cx, i) => (
        <g key={i}>
          <circle
            cx={cx}
            cy={132}
            r={100}
            fill="none"
            stroke={i ? c.secondary : c.primary}
            strokeWidth={2.6}
            strokeDasharray={i ? '6 4' : undefined}
          />
          <Dot x={cx} y={132} color={c.ink} r={4} />
          <Label x={cx + (i ? 38 : -38)} y={138}>
            {i ? 'B' : 'A'}
          </Label>
        </g>
      ))}
      {[52, 212].map(y => (
        <Dot key={y} x={200} y={y} color={c.accent} r={7} />
      ))}
      <Label x={200} y={266}>
        Range from A and B · 1,200 km each
      </Label>
    </>
  );
}

function Issue() {
  return (
    <>
      <Label x={28} y={27} anchor="start">
        Sent · 12:10
      </Label>
      <Label x={372} y={27} anchor="end">
        Image due · 13:40
      </Label>
      <Line d="M28 48H372" />
      <Dot x={28} y={48} r={3} />
      <Dot x={372} y={48} open />
      <Line d="M32 53V77" color={c.secondary} />
      <Dot x={32} y={77} r={4} color={c.secondary} />
      <Label x={47} y={82} anchor="start">
        Accepted · 12:11
      </Label>
      <Span x={32} end={372} y={139}>
        89 min
      </Span>
    </>
  );
}

export default {
  'health-age': [
    142,
    () => (
      <Events
        items={[
          ['Measured', '10:00'],
          ['Received', '10:02'],
        ]}
      />
    ),
  ],
  'loop-evidence': [251, Replies],
  'issue-clock': [163, Issue],
  'receipt-ladder': [310, Ladder],
  'count-curve': [241, Calibration],
  'quality-gap': [190, Slots],
  'echo-clock': [240, Echo],
  'range-shell': [285, Ranges],
};
