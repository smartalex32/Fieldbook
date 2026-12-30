import React from 'react';
import { grey, teal, blue } from './parts.jsx';

// Same section in the SEM chamber, escape diagram and X-ray volume.
export default function SignalDepths({ x, y, view }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M-8 0 Q-9 10 -22 24 C-50 54 -31 80 0 80 S50 54 22 24 Q9 10 8 0Z"
        stroke={grey}
        strokeWidth="2"
        strokeDasharray="4 3"
        fill="none"
      />
      <path
        d="M-8 0 Q-9 10 -22 24 H22 Q9 10 8 0Z"
        fill={blue}
        fillOpacity={view === 'backscatter' ? 0.7 : 0.32}
      />
      <path d="M-8 0 L-10 5H10L8 0Z" fill={teal} stroke={teal} strokeWidth={view === 'secondary' ? 3 : 1} />
    </g>
  );
}
