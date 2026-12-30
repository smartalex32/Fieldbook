import { mit2001, mit311 } from './sources.js';

export const beamDiagramBridge = {
  id: 'slopes-and-areas-in-beam-diagrams',
  title: 'Read slopes and areas in a beam diagram',
  summary: 'Use the height, slope and area of a plot to follow a load into shear and bending.',
  minutes: 5,
  intro: true,
  prerequisites: ['equilibrium-and-free-bodies', 'beams-and-columns-introduction'],
  relevance: 'Review [Accumulation and balance](#course/applied-engineering-mathematics/accumulation-and-balance) for signed areas and [Rates and derivatives](#course/applied-engineering-mathematics/rates-and-derivatives) for slopes.',
  markdown: true,
  intuition: 'What does the area under a load drawing mean?',
  concepts: [
    { title: 'Height, slope and units', text: 'A graph of shear along a beam plots force at each cut. A horizontal segment means the force is constant. A sloping segment means shear is changing along the span. Its slope measures change in force per metre, so it has the same units as a distributed load.' },
    { title: 'A signed area records a change', text: 'Count rectangles below zero as negative. Multiply shear in kilonewtons by a distance in metres. The product has the units of bending moment. A positive area under the shear graph increases the moment and a negative area decreases it. If the shear slopes in a straight line, use the area of a trapezoid.' },
    { title: 'A jump marks a concentrated load', text: 'At a point force the internal shear just before the load differs from the shear just after it. Draw both values at that position. A jump has zero width, so the bending moment stays continuous through the point force.' },
  ],
  questions: [],
  sources: [mit2001, mit311],
};

export const finiteElementBridge = {
  id: 'from-springs-to-a-mesh',
  title: 'From springs to a mesh',
  summary: 'Connect neighbouring elements with a shared displacement and a force balance.',
  minutes: 5,
  intro: true,
  prerequisites: ['hookes-law-and-elastic-constants', 'analysis-and-validation-introduction'],
  relevance: 'Use [Direct linear solvers](#course/numerical-methods/direct-linear-solvers) to refresh how systems of linear equations are represented and solved.',
  markdown: true,
  intuition: 'Do two springs share one stretch?',
  concepts: [
    { title: 'Two segments share a joint', text: 'Imagine two springs attached end to end. Each joint needs its own force balance. The connection moves by one amount, whichever spring you look at. Each spring stretches by the difference between its end positions. The left spring pulls one way at the connection and the right spring pulls the other.' },
    { title: 'Write one balance per free position', text: 'At each free joint, sum the forces from its neighbouring springs and the applied load. Express each spring force using its stiffness and the difference of its end displacements. Suppose the spring on the right pulls the middle joint with 8 kN. The spring on the left must pull back with 8 kN. If each takes 80 kN to stretch 1 mm, each stretches by 8 ÷ 80 = 0.1 mm. These force balances give simultaneous equations for the positions.' },
    { title: 'Pin down the known positions', text: 'A fixed end has a known displacement of zero. A free end with a known applied force still has an unknown displacement. Enter the known positions before solving the equations. Otherwise the whole chain could slide without stretching any spring.' },
  ],
  questions: [],
  sources: [mit311],
};
