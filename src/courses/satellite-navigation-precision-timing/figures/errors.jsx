import React from 'react';
import { Arrow, c, Craft, Dot, Label, Line, Ruler, Span, Station, Sticks } from './parts.jsx';
import { FitSky } from './position.jsx';
import { correctionBudget, positionEstimate, RESIDUAL_WARNING_M } from '../labs/models.js';

const budget = correctionBudget(6, true);
const spread = budget.rangeStdM;
const clean = positionEstimate(90, 'redundant', 0);
const conflict = positionEstimate(90, 'redundant', 8);

function Clouds({ model = false }) {
  const x = (v) => 157 + v * 45;
  return (
    <>
      <Line from={[x(0), 28]} to={[x(0), 165]} dash="5 4" />
      {[3, 0].map((mean, i) => {
        const y = 49 + 73 * i;
        return (
          <g key={mean}>
            <Label x={12} y={y + 5} anchor="start">
              {model ? (i ? 'Model' : 'Mean') : i ? 'Set B' : 'Set A'}
            </Label>
            {model ? (
              i ? (
                <Span x1={x(-1)} x2={x(1)} y={y} color={c.secondary} />
              ) : (
                <Arrow x1={x(0)} x2={x(3)} y1={y} y2={y} width={3} head={12} />
              )
            ) : (
              [-1, 0, 1].map((d) => (
                <Dot key={d} at={[x(mean + d), y]} r={d === 0 ? 8 : 5} color={i ? c.secondary : c.primary} />
              ))
            )}
            <Label x={x(mean)+(i?8:0)} anchor={i?"start":"middle"} y={y - 18}>
              {model && i ? '±1 m' : mean + ' m'}
            </Label>
          </g>
        );
      })}
      <Ruler x={x} ticks={[-1, 0, 1, 2, 3, 4]} y={163} label="East error (m)" />
    </>
  );
}

function Air() {
  return (
    <>
      <path d="M0 94Q200 39 400 94" stroke={c.violet} strokeWidth="37" strokeOpacity=".19" fill="none" />
      <path d="M0 184Q200 126 400 184" stroke={c.secondary} strokeWidth="30" strokeOpacity=".22" fill="none" />
      <Craft at={[49, 25]} />
      <Arrow x1={61} y1={34} x2={276} y2={216} width={3} head={11} />
      <Station x={285} y={225} />
      <Label x={267} y={77}>
        Ionosphere · +5 m
      </Label>
      <Label x={99} y={171}>
        Lower air · +2 m
      </Label>
      <Label x={121} y={228}>
        Code delay
      </Label>
    </>
  );
}

function Reflection() {
  return (
    <>
      <Craft at={[57, 42]} />
      <Station x={194} y={185} />
      <Arrow x1={67} y1={52} x2={185} y2={175} head={11} width={3} />
      <path d="M344 34V204H31" stroke={c.axis} strokeWidth="4" fill="none" />
      <Line from={[79, 49]} to={[344, 136]} dash="7 4" color={c.accent} width={3} />
      <Arrow x1={344} y1={136} x2={208} y2={181} color={c.accent} dashed="7 4" head={12} width={3} />
      <Label x={98} y={151}>
        Direct
      </Label>
      <Label x={269} y={81}>
        Reflection
      </Label>
      <Label x={365} y={25}>
        Wall
      </Label>
      <Label x={192} y={233}>
        Local effect · +2 m
      </Label>
    </>
  );
}

function Squares() {
  return [...budget.independentSpreadM, spread].map((v, i) => {
    const side = v * 8,
      x = [24, 78, 146, 274][i];
    return (
      <g key={v}>
        <rect
          x={x}
          y={159 - side}
          width={side}
          height={side}
          stroke={i === 3 ? c.secondary : c.primary}
          strokeWidth="2"
          fill={i === 3 ? c.secondary : c.primary}
          fillOpacity=".2"
          strokeDasharray={i === 3 ? '6 3' : undefined}
        />
        <Label x={x + side / 2} y={145 - side}>
          {v * v} m²
        </Label>
        <Label x={x + side / 2} y={185}>
          {v} m
        </Label>
      </g>
    );
  });
}

function Screen() {
  const y = (v) => 192 - v * 68;
  return (
    <>
      <Label x={28} y={25} anchor="start">
        Residual magnitude (m)
      </Label>
      <Line from={[34, 192]} to={[370, 192]} />
      {conflict.observations.map(({ id, residualM }, i) => (
        <g key={id}>
          <Line from={[54 + i * 54, 192]} to={[54 + i * 54, y(Math.abs(residualM))]} width={6} color={c.primary} />
          <Dot at={[54 + i * 54, y(Math.abs(residualM))]} r={7} />
          <Label x={54 + i * 54} y={219}>
            {id}
          </Label>
        </g>
      ))}
      <Line from={[34, y(RESIDUAL_WARNING_M)]} to={[300, y(RESIDUAL_WARNING_M)]} color={c.accent} dash="6 4" width={3} />
      <Label x={338} y={61}>
        2
      </Label>
      <Label x={338} y={95}>
        1.50
      </Label>
      <Label x={338} y={181}>
        0
      </Label>
    </>
  );
}

export default {
  'offset-cloud': [
    235,
    Clouds,
    'Two equally tight clusters',
    'Both sets span 2 m. The larger dots mark the means. Only set B centres on the surveyed mark at zero.',
  ],
  'evidence-gap': [
    235,
    () => <Clouds model />,
    'Compare the mean with the model',
    'The measured mean is 3 m from zero, three times the predicted spread of 1 m. The model alone cannot explain the shift.',
  ],
  'clock-orbit': [
    204,
    () => (
      <Sticks
        rows={[
          ['Clock', -3],
          ['Orbit', 2, c.secondary],
          ['Net', -1, c.accent],
        ]}
        ticks={[-3, -2, -1, 0, 1, 2]}
        unit="Range effect (m)"
      />
    ),
    'Two effects with opposite signs',
    'A fast satellite clock takes away 3 m. The projected orbit error adds 2 m, leaving a 1 m shortfall.',
  ],
  'air-layers': [
    259,
    Air,
    'Two delays on the same ray',
    'The air adds 7 m to the apparent code range. Starting at −1 m gives a shared error of +6 m. Layer thicknesses are exaggerated.',
  ],
  'wall-bounce': [
    252,
    Reflection,
    'Two paths to one antenna',
    'The reflected copy mixes with the direct signal. Here that adds 2 m of bias, taking the reading from +6 to +8 m. The satellite is drawn far too close. In reality both incoming rays are almost parallel.',
  ],
  'variance-squares': [
    207,
    Squares,
    'Combine areas before taking a length',
    'The three areas add to 169 m². The dashed square has the same area and a side of 13 m.',
  ],
  'weight-ratio': [
    169,
    () => (
      <Sticks
        rows={[
          ['3 m spread', 16],
          ['12 m spread', 1, c.secondary],
        ]}
        ticks={[0, 4, 8, 12, 16]}
        unit="Relative weight"
        signed={false}
      />
    ),
    'A fourfold change in scatter',
    'The weights are proportional to 1/9 and 1/144. The tighter reading counts sixteen times as much.',
  ],
  'spread-transfer': [
    169,
    () => (
      <Sticks
        rows={[
          ['Range', spread],
          ['Position', spread * clean.pdop, c.secondary],
        ]}
        digits={2}
        ticks={[0, 10, 20, 30, 40]}
        unit="Predicted spread (m)"
        signed={false}
      />
    ),
    'From range to position',
    'Multiplying 13 m by 2.5166 gives about 32.72 m of modelled position spread. A field error still needs a measurement.',
  ],
  'extra-row': [
    260,
    () => (
      <>
        <g transform="translate(-49 10) scale(.76)">
          <FitSky compact />
        </g>
        <g transform="translate(151 10) scale(.76)">
          <FitSky minimum compact />
        </g>
        <Label x={106} y={238}>
          Five · one spare
        </Label>
        <Label x={298} y={238}>
          Four · none
        </Label>
      </>
    ),
    'One fewer check without west',
    'The four unknowns need four independent readings. Removing W uses up the only spare observation.',
  ],
  'warning-line': [
    237,
    Screen,
    'One bad reading can trigger four warnings',
    'Four residuals have magnitude 2 m, above the 1.50 m screen. The pattern alone cannot identify the faulty reading.',
  ],
  'hidden-clock': [
    204,
    () => (
      <Sticks
        rows={[
          ['Each range', 3],
          ['Clock fit', 3, c.secondary],
          ['Residual', 0, c.accent],
        ]}
        ticks={[0, 1, 2, 3]}
        unit="Change (m)"
      />
    ),
    'The clock absorbs a common shift',
    'Every range gains 3 m. Adding about 10.01 ns to the fitted clock explains the whole shift and leaves zero residual.',
  ],
};
