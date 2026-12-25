import React from 'react';
import { Arrow as PlainArrow, c, Label } from '../../components/lab/SystemFigure.jsx';
import { Lines, Paper } from '../../components/lab/FigureParts.jsx';

export * from '../../components/lab/FigureParts.jsx';

/*
 * One meaning per colour in every figure and lab of this course.
 * spec: requirements and expected results. product: the software under test and what it returned.
 * pass: checks that passed and results that agree. fail: failures, faults and lost records.
 * limit: deadlines, thresholds and waiting. person: people and what they decide. rest: missing, unused or secondary.
 */
export const tone = {
  spec: c.primary, product: c.violet, pass: c.secondary, fail: c.danger, limit: c.warning, person: c.accent, rest: c.muted,
};

/** Arrow without a meaning of its own unless a colour is given. */
export const Arrow = props => <PlainArrow color={c.axis} {...props} />;

/** Sheet with a bold first line and short lines below it. */
export function Note({ x, y, w, h, title, lines = [], tone: colour = tone.spec, mono = false }) {
  return <Paper x={x} y={y} w={w} h={h} tone={colour}>
    <Label x={x + 10} y={y + 20} anchor="start" size={13} weight={700} halo="none">{title}</Label>
    <Lines x={x + 10} y={y + 39} anchor="start" gap={18} weight={500} mono={mono} halo="none" lines={lines} />
  </Paper>;
}
