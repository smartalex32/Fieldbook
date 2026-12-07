import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

function Arrow({ start, end, stroke = 'var(--accent)' }) {
  const [x1, y1] = start;
  const [x2, y2] = end;
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const tip = offset => [
    x2 - 7 * Math.cos(angle + offset),
    y2 - 7 * Math.sin(angle + offset),
  ].join(' ');
  return <path d={`M` + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2
    + 'M' + tip(-0.5) + 'L' + x2 + ' ' + y2 + 'L' + tip(0.5)}
    fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />;
}

function Box({ x, y, width, label, detail }) {
  return <g>
    <rect x={x} y={y} width={width} height="46" rx="6" fill="var(--surface-muted)" stroke="var(--line-strong)" />
    <text x={x + width / 2} y={y + 18} textAnchor="middle">{label}</text>
    <text x={x + width / 2} y={y + 35} textAnchor="middle" fill="var(--muted)" fontSize="11">{detail}</text>
  </g>;
}

const figures = {
  'what-sensor-fusion-estimates': {
    title: 'Two readings describe one cart',
    caption: 'The camera reading tells us about position. The wheel reading tells us about speed. The state estimate brings that evidence together.',
    drawing: <>
      <Box x={9} y={23} width={123} label="Camera" detail="Position reading" />
      <Box x={9} y={104} width={123} label="Wheel sensor" detail="Speed reading" />
      <Arrow start={[135, 46]} end={[222, 77]} />
      <Arrow start={[135, 127]} end={[222, 97]} stroke="var(--green)" />
      <Box x={226} y={65} width={141} label="Cart estimate" detail="Position and velocity" />
    </>,
  },
  'state-and-measurements': {
    title: 'One cart state, two readings',
    caption: 'At a shared epoch, the camera and wheel report different components of the same rail state. Their observation models predict how each reading depends on the state.',
    drawing: <>
      <Box x={12} y={52} width={113} label="Rail state" detail="position, velocity" />
      <Arrow start={[125, 66]} end={[242, 36]} />
      <Arrow start={[125, 85]} end={[242, 116]} stroke="var(--green)" />
      <Box x={242} y={13} width={122} label="Camera" detail="position (m)" />
      <Box x={242} y={93} width={122} label="Wheel sensor" detail="velocity (m/s)" />
    </>,
  },
  'frames-and-transforms': {
    title: 'The same marker in the map and camera frames',
    caption: 'Map axes are east and north. The camera’s forward axis points north and its left axis points west. The marker at camera (2, 1) m has map coordinates (3, 4) m.',
    drawing: <>
      <Arrow start={[48, 136]} end={[327, 136]} />
      <Arrow start={[48, 136]} end={[48, 20]} />
      <text x="315" y="155">East</text>
      <text x="14" y="20">North</text>
      <text x="51" y="155">(0, 0) m</text>
      <path d="M48 136L144 88M120 40V136M48 40H120" fill="none" stroke="var(--muted)" strokeDasharray="4 4" />
      <Arrow start={[144, 88]} end={[144, 18]} stroke="var(--green)" />
      <Arrow start={[144, 88]} end={[76, 88]} stroke="var(--green)" />
      <text x="171" y="21">Forward</text>
      <text x="75" y="81">Left</text>
      <circle cx="144" cy="88" r="3.5" fill="var(--green)" />
      <text x="154" y="94">Camera (4, 2) m</text>
      <circle cx="120" cy="40" r="4" fill="var(--text)" />
      <text x="62" y="29">Marker (3, 4) m</text>
    </>,
  },
  'recursive-estimation': {
    title: 'Predict, correct, repeat',
    caption: 'Prediction advances the estimate to a new epoch. Correction conditions on observations acquired at that epoch.',
    drawing: <>
      <Box x={6} y={74} width={100} label="Posterior" detail="previous epoch" />
      <Arrow start={[106, 97]} end={[136, 97]} />
      <Box x={136} y={74} width={100} label="Prediction" detail="new epoch" />
      <Arrow start={[236, 97]} end={[266, 97]} />
      <Box x={266} y={74} width={100} label="Correction" detail="new posterior" />
      <text x="316" y="29" textAnchor="middle">Observation</text>
      <Arrow start={[316, 38]} end={[316, 71]} stroke="var(--green)" />
    </>,
  },
  'measurement-timing': {
    title: 'The same events on two time lines',
    caption: 'The wheel reading arrives first. The camera measurement describes an earlier state. Use acquisition times to order the measurement updates.',
    drawing: <>
      <text x="14" y="24">Acquisition time (s)</text>
      <Arrow start={[20, 54]} end={[357, 54]} />
      <text x="14" y="99">Arrival time (s)</text>
      <Arrow start={[20, 130]} end={[357, 130]} />
      <path d="M73 54L285 130M179 54L205 130" fill="none" stroke="var(--muted)" strokeDasharray="4 4" />
      <g fill="var(--accent)">
        <circle cx="73" cy="54" r="4" />
        <circle cx="285" cy="130" r="4" />
      </g>
      <g fill="var(--green)">
        <circle cx="179" cy="54" r="4" />
        <circle cx="205" cy="130" r="4" />
      </g>
      <text x="73" y="44" textAnchor="middle" fontSize="11">Camera 5.0</text>
      <text x="179" y="44" textAnchor="middle" fontSize="11">Wheel 5.2</text>
      <text x="205" y="149" textAnchor="middle" fontSize="11">Wheel 5.25</text>
      <text x="285" y="149" textAnchor="middle" fontSize="11">Camera 5.4</text>
    </>,
  },
  'fusion-architectures': {
    title: 'Two places to put the estimator',
    caption: 'A central estimator receives measurements. A track-level centre receives local estimates with state contracts, covariance and history. Those local estimates can share previous evidence.',
    drawing: <>
      <text x="12" y="24">Measurement-level fusion</text>
      <Box x={12} y={34} width={115} label="Sensors" detail="measurements" />
      <Arrow start={[127, 57]} end={[222, 57]} />
      <Box x={222} y={34} width={142} label="Central estimator" detail="joint update" />
      <text x="12" y="105">Track-level fusion</text>
      <Box x={12} y={114} width={115} label="Local estimators" detail="estimates and P" />
      <Arrow start={[127, 137]} end={[222, 137]} stroke="var(--green)" />
      <Box x={222} y={114} width={142} label="Fusion centre" detail="align and combine" />
    </>,
  },
  'measurement-association': {
    title: 'A shared candidate needs a joint assignment',
    caption: 'The cells give squared distances from each cart prediction to each observation. Gate at 9. Both carts prefer the 2 m observation, and A cannot use the 5 m observation. The two-match assignment uses A at 2 m and B at 5 m, with total cost 8.',
    drawing: <>
      <text x="150" y="25" textAnchor="middle">Observation at 2 m</text>
      <text x="278" y="25" textAnchor="middle">Observation at 5 m</text>
      <text x="12" y="67">Cart A</text>
      <text x="12" y="129">Cart B</text>
      <Box x={91} y={40} width={118} label="4" detail="Assigned" />
      <Box x={219} y={40} width={118} label="25" detail="Outside gate" />
      <Box x={91} y={102} width={118} label="1" detail="Competing choice" />
      <Box x={219} y={102} width={118} label="4" detail="Assigned" />
    </>,
  },
};

export default function Illustration({ lesson }) {
  const lessonId = lesson.id === 'why-a-filter-predicts-and-corrects' ? 'recursive-estimation' : lesson.id;
  const figure = figures[lessonId];
  if (!figure) return null;
  const { title, caption, drawing } = figure;
  return <StaticFigure title={title} caption={caption} viewBox="0 0 376 172">
    <g fill="var(--text)" fontFamily="inherit" fontSize="14">{drawing}</g>
  </StaticFigure>;
}
