import React, { useState } from 'react';
import { Door } from '../figures/applications.jsx';
import { Profile } from '../figures/fields.jsx';
import { Lab, Slider } from './GeometryLab.jsx';
import { doorway, quadratic } from './constructions.js';

export function DoorLab() {
  const [margin, setMargin] = useState(10);
  const { kind, inset, spare } = doorway(margin);
  const finding =
    spare > 0
      ? 'A centred route leaves ' + (spare / 2).toFixed(3) + ' m extra on each side.'
      : spare === 0
        ? 'The reserved circle touches both walls. The strict rule rejects this single position.'
        : 'The reserved circle overlaps the walls. The disk and both allowances cannot fit.';
  return (
    <Lab
      formula="1.40 m opening"
      status={kind}
      finding={finding}
      controls={
        <Slider
          name="Margin per side (m)"
          value={margin}
          min={0}
          max={20}
          format={(v) => (v / 100).toFixed(2)}
          onChange={setMargin}
        />
      }
      items={[
        ['Inset per side', inset.toFixed(2) + ' m'],
        ['Signed width', spare.toFixed(2) + ' m'],
      ]}
      note="A disk of radius 0.55 m slides between parallel walls. The dashed circle includes the margin. Touching that limit is forbidden."
    >
      <svg viewBox="0 0 400 307" role="img" aria-label={finding}>
        <Door margin={margin} />
      </svg>
    </Lab>
  );
}

const position = (p) => '(' + p.map((v) => Number(v.toFixed(4))).join(', ') + ') m';
export function BlendLab() {
  const [t, setT] = useState(0.5);
  const { left, right, point } = quadratic(t);
  const finding =
    t === 0 || t === 1
      ? 'The curve meets the ' + (t ? 'last' : 'first') + ' control at ' + position(point) + '.'
      : 'Move ' + Math.round(t * 100) + '% along the line between the two blends to reach ' + position(point) + '.';
  return (
    <Lab
      formula="Quadratic curve"
      status={Math.round(t * 100) + '% of the step'}
      finding={finding}
      controls={<Slider name="Fraction t" value={t} min={0} max={1} step={0.05} onChange={setT} />}
      items={[
        ['First blend', position(left)],
        ['Second blend', position(right)],
        ['Curve point', position(point)],
      ]}
      note="One polynomial span. Each grid square is 1 m wide. The dashed line joins the controls. The solid straight line joins the two blends. The dot on the curve marks the final blend."
    >
      <svg viewBox="0 0 400 277" role="img" aria-label={finding}>
        <Profile t={t} lab />
      </svg>
    </Lab>
  );
}
