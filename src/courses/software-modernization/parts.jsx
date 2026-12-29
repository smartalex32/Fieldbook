import React from 'react';
import { Arrow as PlainArrow, c } from '../../components/lab/SystemFigure.jsx';

export * from '../../components/lab/FigureParts.jsx';

/*
 * One meaning per colour in every figure and lab of this course.
 * old: the earlier system, its data and its traffic. next: the new version, its data and its traffic.
 * good: agreed results, matches and saved work. stop: differences, failures and lost work.
 * limit: deadlines, thresholds and waiting. person: people and their requests. rest: unknown, unused or secondary.
 */
export const tone = {
  old: c.violet, next: c.primary, good: c.secondary, stop: c.danger, limit: c.warning, person: c.accent, rest: c.muted,
};

/** Arrow without a meaning of its own unless a colour is given. */
export const Arrow = props => <PlainArrow color={c.axis} {...props} />;
