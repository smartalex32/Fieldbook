import React from 'react';
import { c, Dot, Line, Mark } from '../figures/parts.jsx';
import { chart } from './views.jsx';
import { annualDose } from './models.js';
import { Drawing } from './Experiment.jsx';

const sources = [
  ['electron', 'Electrons', chart.cyan],
  ['proton', 'Protons', chart.violet],
  ['secondaryXRay', 'X-rays', chart.accent],
  ['floor', 'Other', c.axis],
];
const regimes = [
  ['leo-low', 'A · 450 km'],
  ['leo-polar', 'B · 700 km'],
  ['meo', 'Medium orbit'],
  ['geo', 'Geostationary'],
  ['interplanetary', 'Interplanetary'],
];

export function DoseBreakdown({ regime, shieldMm, years, comparison }) {
  if (comparison)
    return (
      <Drawing height={290} maxWidth={500} label="Mission dose for five orbits on a logarithmic scale">
        {width => {
          const x = v => 24 + ((width - 48) * (Math.log10(v) + 2)) / 7;
          return (
            <>
              <Mark x={width / 2} y={20}>
                Dose (krad(Si)) · log scale
              </Mark>
              {regimes.map(([id, name], i) => {
                const dose = years * annualDose(id, shieldMm).total;
                const color = id === regime ? c.primary : c.secondary;
                return (
                  <g key={id} transform={'translate(0 ' + (52 + 46 * i) + ')'}>
                    <Mark x={24} y={0} anchor="start">
                      {name}
                    </Mark>
                    <Mark x={width - 24} y={0} anchor="end" fill={color}>
                      {Number(dose.toPrecision(3)).toLocaleString('en-GB', { maximumSignificantDigits: 3 })}
                    </Mark>
                    <Line d={'M24 14H' + (width - 24)} color={c.grid} />
                    <Line d={'M24 14H' + x(dose)} color={color} width={3} />
                    <Dot x={x(dose)} y={14} color={color} hollow={id !== regime} />
                  </g>
                );
              })}
              {[0.01, 1, 100, 10000].map(v => (
                <Mark key={v} x={x(v)} y={278} size={13}>
                  {v}
                </Mark>
              ))}
            </>
          );
        }}
      </Drawing>
    );

  const dose = annualDose(regime, shieldMm);
  return (
    <Drawing height={206} maxWidth={500} label={'Share of dose at ' + shieldMm + ' mm of shielding'}>
      {width => (
        <>
          <Mark x={width / 2} y={22}>
            Dose mix at {shieldMm} mm
          </Mark>
          {sources.map(([key, name, color], i) => {
            const previous = sources.slice(0, i).reduce((sum, [k]) => sum + dose[k], 0);
            const fraction = dose[key] / dose.total;
            const y = 93 + i * 30;
            return (
              <g key={key}>
                <rect
                  x={20 + ((width - 40) * previous) / dose.total}
                  y={42}
                  width={(width - 40) * fraction}
                  height={23}
                  fill={color}
                />
                <Dot x={24} y={y - 5} color={color} hollow={!fraction} />
                <Mark x={39} y={y} anchor="start">
                  {name}
                </Mark>
                <Mark x={width - 20} y={y} anchor="end">
                  {fraction > 0 && fraction < 0.001 ? 'under 0.1' : Number((100 * fraction).toFixed(1))}%
                </Mark>
              </g>
            );
          })}
        </>
      )}
    </Drawing>
  );
}
