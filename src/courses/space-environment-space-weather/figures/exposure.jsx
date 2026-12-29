import React from 'react';
import { FigurePlot } from '../../../components/lab/FigurePlot.jsx';
import { c, Line, Mark } from './parts.jsx';

export function FluxPlot({ exposure, width = 400, fixed = false }) {
  const { strongRate, weakRate, strongSeconds, end, strong, weak } = exposure;
  return <FigurePlot x={53} y={36} w={width - 75} h={140} xDomain={[0, fixed ? end : 210]} yDomain={[0, 220]}
    xTicks={fixed ? [0, 30, 60, 90] : [0, 30, 90, 150, 210]} yTicks={[0, 50, 100, 150, 200]}
    yLabel="Flux (particles per cm² per s)" xLabel="Time (s)">
    {(px, py) => <>
      {[[0, strongSeconds, strongRate, strong, c.primary], [strongSeconds, end, weakRate, weak, c.secondary]].map(([a, b, rate, count, color]) =>
        b > a && <g key={a}>
          <rect x={px(a)} y={py(rate)} width={px(b) - px(a)} height={py(0) - py(rate)} fill={color} fillOpacity=".22" />
          <Line d={`M${px(a)} ${py(rate)}H${px(b)}V${py(0)}`} color={color} width={2.8} />
          {fixed && <Mark x={px((a + b) / 2)} y={py(rate / 2) + 5}>{count.toLocaleString('en-GB')}</Mark>}
        </g>)}
      {!fixed && <circle cx={px(end)} cy={py(weak ? weakRate : strongRate)} r="5" fill={weak ? c.secondary : c.primary} />}
    </>}
  </FigurePlot>;
}
