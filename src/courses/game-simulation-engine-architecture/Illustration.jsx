import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

const accent = 'var(--chart-primary)';
const secondary = 'var(--chart-secondary)';
const muted = 'var(--muted)';

const figures = {
  'why-a-world-needs-a-clock': {
    title: 'One tick and multiple views',
    caption: 'A command waits for a tick to produce a new state and outcomes. Both the map and the counter read committed data. Drawing can happen at a different rate.',
    boxes: [[15, 47, 96, 42, 'Visit order'], [148, 47, 94, 42, 'World tick'], [284, 14, 100, 42, 'Draw map'],
      [284, 82, 100, 42, 'Show stock']],
    lines: [['M111 68H148m-8-4 8 4-8 4', accent], ['M242 68H261V35H284m-8-4 8 4-8 4', secondary],
      ['M261 68V103H284m-8-4 8 4-8 4', secondary]],
  },
  'archetypes-and-queries': {
    title: 'Common IDs, different layouts',
    caption: 'The component-signature table contains rows with both Position and Velocity. The sparse layout stores packed IDs for each component and joins by identity. Adding Cargo can change the table even when the entity ID persists.',
    boxes: [[18, 32, 68, 31, 'ID'], [86, 32, 90, 31, 'Position'], [176, 32, 90, 31, 'Velocity'],
      [18, 63, 68, 27, '42'], [86, 63, 90, 27, '(3, 2)'], [176, 63, 90, 27, '(1, 0)'],
      [18, 90, 68, 27, '66'], [86, 90, 90, 27, '(4, 2)'], [176, 90, 90, 27, '(0, 1)'],
      [286, 32, 92, 38, 'ID → slot'], [286, 79, 92, 38, 'Dense data']],
    labels: [[18, 22, 'Matching table'], [287, 22, 'Sparse store']],
    lines: [['M332 70V79', secondary]],
  },
  'collision-pipeline': {
    title: 'A sweep reaches between samples',
    caption: 'A point at 0 m and 3 m misses the slab at both endpoint samples. Its proposed segment enters the slab at 2 m. The sweep finds the first contact within the step.',
    boxes: [[246, 23, 55, 80, 'Slab']],
    lines: [['M28 74H362m-8-4 8 4-8 4', muted], ['M32 61H246', accent, '5 4'], ['M246 56V89', accent]],
    points: [[32, 61, accent], [360, 61, secondary]],
    labels: [[22, 119, '0 m start'], [223, 119, '2 m hit'], [317, 119, '3 m end']],
  },
  'world-views': {
    title: 'From local coordinates to pixels',
    caption: 'The model maps a local point to the world. The view and projection express it relative to a camera. The viewport maps the result into a pixel window.',
    boxes: [[13, 49, 81, 44, 'Local'], [111, 49, 81, 44, 'World'], [209, 49, 81, 44, 'Camera'],
      [307, 49, 80, 44, 'Pixels']],
    lines: [['M94 71H111m-7-4 7 4-7 4M192 71H209m-7-4 7 4-7 4M290 71H307m-7-4 7 4-7 4', accent]],
    labels: [[87, 38, 'Model'], [191, 38, 'View'], [238, 115, 'Projection + viewport']],
  },
  'passes-and-visibility': {
    title: 'Passes connect through resource reads',
    caption: 'The ground pass writes depth and colour. Effects read depth and combine with scene colour. The interface uses the composited colour, and does not need the depth buffer.',
    boxes: [[15, 15, 103, 38, 'Ground pass'], [151, 15, 101, 38, 'Depth'], [151, 80, 101, 38, 'Scene colour'],
      [283, 15, 103, 38, 'Effects'], [283, 80, 103, 38, 'Interface']],
    lines: [['M118 34H151m-8-4 8 4-8 4M252 34H283m-8-4 8 4-8 4', secondary],
      ['M67 53V99H151m-8-4 8 4-8 4M252 99H266V43H283m-8-4 8 4-8 4M334 53V80m-4-8 4 8 4-8', accent]],
  },
  'hex-routes': {
    title: 'Six moves from one axial tile',
    caption: 'Each line leads to a one-step neighbour. The two axes are oblique. The third implied coordinate is minus the sum of the displayed coordinates.',
    lines: [['M199 67L253 67M199 67L226 20.235M199 67L172 20.235M199 67L145 67M199 67L172 113.765M199 67L226 113.765', muted]],
    points: [[199, 67, accent], [253, 67, secondary], [226, 20.235, secondary], [172, 20.235, secondary],
      [145, 67, secondary], [172, 113.765, secondary], [226, 113.765, secondary]],
    labels: [[263, 71, '(1, 0)'], [236, 21, '(1, −1)'], [116, 21, '(0, −1)'],
      [83, 71, '(−1, 0)'], [106, 123, '(−1, 1)'], [236, 123, '(0, 1)'], [181, 87, '(0, 0)']],
  },
  'prediction-and-rollback': {
    title: 'Restore the state before the changed tick',
    caption: 'At tick 8, a stop assigned to tick 3 is known. Restore the state after tick 2, then replay ticks 3–8. Compare with authority and emit the confirmed effect once.',
    lines: [['M67 28H353', muted], ['M352 54H67m8-4-8 4 8 4', accent, '5 4'], ['M67 98H353m-8-4 8 4-8 4', secondary]],
    points: [[67, 28, accent], [114, 28, muted], [353, 28, accent], [67, 98, accent], [353, 98, secondary]],
    labels: [[34, 17, 'Tick 2'], [99, 17, 'Tick 3'], [326, 17, 'Tick 8'], [139, 48, 'Rewind to checkpoint'],
      [120, 120, 'Re-run the ticks with stop']],
  },
};

export default function Illustration({ lesson }) {
  const figure = figures[lesson.id];
  if (!figure) return null;
  return <StaticFigure title={figure.title} caption={figure.caption} viewBox="0 0 400 136">
    {figure.boxes?.map(([x, y, width, height]) => <rect key={x + '-' + y}
      x={x} y={y} width={width} height={height} rx="3" fill="var(--surface)" stroke={muted} />)}
    {figure.lines.map(([d, stroke, dash]) =>
      <path key={d} d={d} stroke={stroke} strokeDasharray={dash} strokeWidth="2" fill="none" />)}
    {figure.points?.map(([x, y, fill]) => <circle key={x + '-' + y} cx={x} cy={y} r="4.5" fill={fill} />)}
    <g fill="var(--text)" fontFamily="inherit" fontSize="13">
      {figure.boxes?.map(([x, y, width, height, label]) => <text key={x + '-' + y}
        x={x + width / 2} y={y + height / 2 + 4} textAnchor="middle">{label}</text>)}
      {figure.labels?.map(([x, y, label]) => <text key={label} x={x} y={y}>{label}</text>)}
    </g>
  </StaticFigure>;
}
