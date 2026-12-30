import React from 'react';
import { Arrow, Label, c, FigurePlot } from '../../../components/lab/LabParts.jsx';

export const { primary: blue, secondary: teal, accent: orange, axis: grey, violet, ink, danger: red } = c;
export const text = (x, y, value, tone = ink, anchor = 'middle') => (
  <Label x={x} y={y} size={16} tone={tone} anchor={anchor}>
    {value}
  </Label>
);
export const dot = (cx, cy, fill = orange, r = 5) => (
  <circle {...{ cx, cy, r, fill }} stroke={c.plot} strokeWidth={1.4} />
);
export const line = (x1, y1, x2, y2, stroke = grey, dash, width = 2) => (
  <line {...{ x1, y1, x2, y2, stroke }} strokeDasharray={dash} strokeWidth={width} />
);
export const arrow = (x1, y1, x2, y2, color = blue, dashed = false) => (
  <Arrow {...{ x1, y1, x2, y2, color }} dashed={dashed ? '6 4' : undefined} width={3} head={10} />
);
export const box = (x, y, width, height, stroke = blue, opacity = 0.18) => (
  <rect {...{ x, y, width, height, stroke }} strokeWidth={1.6} fill={stroke} fillOpacity={opacity} />
);
export const path = (points, stroke = blue, dash, fill = 'none', width = 3) => (
  <polyline
    points={points.map((p) => p.join(',')).join(' ')}
    stroke={stroke}
    strokeWidth={width}
    strokeLinejoin="round"
    strokeDasharray={dash}
    fill={fill}
    fillOpacity={0.18}
  />
);
export const group = (...items) => (
  <>
    {items.flat(Infinity).map((item, i) => (
      <React.Fragment key={i}>{item}</React.Fragment>
    ))}
  </>
);

// Tick lists include both ends so that the scale stays fixed throughout an experiment.
export function chart(xLabel, xTicks, yLabel, yTicks, draw, h = 172, top = 42) {
  return (
    <>
      {text(18, top - 20, yLabel, ink, 'start')}
      <FigurePlot
        x={62}
        y={top}
        w={308}
        h={h}
        xDomain={[xTicks[0], xTicks.at(-1)]}
        yDomain={[yTicks[0], yTicks.at(-1)]}
        {...{ xTicks, yTicks, xLabel }}
      >
        {(x, y) =>
          draw(x, y, (points, ...style) =>
            path(
              points.map(([a, b]) => [x(a), y(b)]),
              ...style,
            ),
          )
        }
      </FigurePlot>
    </>
  );
}
