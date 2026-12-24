import { c } from '../../../components/lab/SystemFigure.jsx';

export * from '../../../components/lab/GridFigure.jsx';
export * from '../../../components/lab/SceneFigure.jsx';
export { Arrow, Box, c, Cross, Label, Region, Tag, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
export { Curve, FigurePlot, linePath, samples } from '../../../components/lab/FigurePlot.jsx';
export { Dimension } from '../../../components/lab/FigureKit.jsx';

/* One meaning per colour in every figure and lab of this course. A label or dash repeats it. */
export const tone = {
  sun: c.warning, heat: c.accent, electric: c.secondary, flow: c.primary, stored: c.violet, lost: c.danger, world: c.axis,
};
