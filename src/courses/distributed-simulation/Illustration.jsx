import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { color } from '../../components/lab/PlotKit.jsx';

function ObjectModelFigure() {
  return (
    <StaticFigure title="One object, separate attribute owners"
      caption="The tram model owns TrackPosition and the cab controller owns DoorOpen for tram-07. The recorder subscribes to both updates through the runtime infrastructure (RTI). Arrows show the local exchange direction."
      viewBox="0 0 420 216">
      <g fill="none" strokeWidth="2">
        <rect x="16" y="13" width="178" height="58" rx="6" stroke={color.lime} />
        <rect x="226" y="13" width="178" height="58" rx="6" stroke={color.teal} />
        <path d="M105 72v27m-5-5 5 5 5-5" stroke={color.lime} />
        <path d="M315 72v27m-5-5 5 5 5-5" stroke={color.teal} />
        <rect x="16" y="103" width="388" height="42" rx="6" stroke="var(--chart-axis)" />
        <path d="M210 146v25m-5-5 5 5 5-5" stroke="var(--chart-axis)" />
        <rect x="127" y="175" width="166" height="32" rx="6" stroke="var(--chart-axis)" />
      </g>
      <g fill="var(--text)" fontSize="16" textAnchor="middle">
        <text x="105" y="37">Tram model</text><text x="105" y="58">TrackPosition</text>
        <text x="315" y="37">Cab controller</text><text x="315" y="58">DoorOpen</text>
        <text x="210" y="129">RTI routes tram-07 updates</text>
        <text x="210" y="196">Recorder</text>
      </g>
    </StaticFigure>
  );
}

function TankFigure() {
  return (
    <StaticFigure title="Two tank models and one exchange"
      caption="Each tank publishes a depth at the exchange time. The coupler evaluates one flow. Positive q is assigned to A’s outflow and B’s inflow for the entire interval."
      viewBox="0 0 420 172">
      <g fill="none" strokeWidth="2">
        <path d="M16 33v101h115V33 M289 33v101h115V33" stroke="var(--chart-axis)" />
        <path d="M17 61h113v72H17Z" fill={color.lime} fillOpacity=".14" stroke={color.lime} />
        <path d="M290 110h113v23H290Z" fill={color.teal} fillOpacity=".14" stroke={color.teal} />
        <path d="M131 126h158m-12-6 10 6-10 6" stroke="var(--chart-axis)" />
      </g>
      <g fill="var(--text)" fontSize="16" textAnchor="middle">
        <text x="74" y="23">Tank A</text><text x="347" y="23">Tank B</text>
        <text x="74" y="83">3 m initially</text><text x="347" y="98">1 m initially</text>
        <text x="210" y="113">Positive flow</text>
        <text x="210" y="157">Shared depth datum</text>
      </g>
    </StaticFigure>
  );
}

const figures = {
  'hla-object-models': ObjectModelFigure,
  'synthetic-co-simulation': TankFigure,
};

export default function Illustration({ lesson }) {
  const Figure = figures[lesson.id];
  return Figure ? <Figure /> : null;
}
