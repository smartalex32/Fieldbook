import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

const ink = 'var(--text)';
const edge = 'var(--line-strong)';
const primary = 'var(--accent)';
const secondary = 'var(--green)';

export default function Illustration({ lesson }) {
  switch (lesson.id) {
    case 'intended-use':
      return (
        <StaticFigure title="Boundary of the depot intake study"
          caption="The model follows trucks from intake arrival to service. Public-road delays and downstream processing are outside the declared study."
          viewBox="0 0 380 170">
          <rect x="97" y="23" width="187" height="124" rx="10" fill="none" stroke={primary}
            strokeWidth="1.5" strokeDasharray="5 3" />
          <text x="190" y="49" textAnchor="middle" fill={ink} fontSize="15">Intake model</text>
          <path d="M65 92H114m-7-5 7 5-7 5M173 92h33m-7-5 7 5-7 5M268 92h44m-7-5 7 5-7 5"
            fill="none" stroke={edge} strokeWidth="2" />
          <rect x="116" y="72" width="56" height="40" rx="4" fill="var(--surface-muted)" stroke={edge} />
          <rect x="208" y="72" width="60" height="40" rx="4" fill="var(--surface-muted)" stroke={edge} />
          <g fill={ink} textAnchor="middle" fontSize="13">
            <text x="40" y="86">Public<tspan x="40" dy="17">road</tspan></text>
            <text x="144" y="97">Queue</text>
            <text x="238" y="97">Bays</text>
            <text x="343" y="86">Next<tspan x="343" dy="17">process</tspan></text>
          </g>
          <path d="M118 118v7h89v-7" stroke={secondary} strokeWidth="1.5" fill="none" />
          <text x="162" y="139" textAnchor="middle" fill={ink} fontSize="12">Wait interval</text>
        </StaticFigure>
      );
    case 'conceptual-models':
      return (
        <StaticFigure title="Inputs, state and output in an intake model"
          caption="The arrival and service schedule enters from outside. Rules update the ordered queue and bay availability. Arrival and start timestamps supply the wait measure."
          viewBox="0 0 360 240">
          <g fill="var(--surface-muted)" stroke={edge} strokeWidth="1.5">
            <rect x="20" y="21" width="140" height="47" rx="6" />
            <rect x="200" y="21" width="140" height="47" rx="6" />
            <rect x="83" y="99" width="194" height="61" rx="6" stroke={primary} />
            <rect x="107" y="188" width="146" height="38" rx="6" stroke={secondary} />
          </g>
          <path d="M90 68v14h45v15m-4-5 4 5 4-5M270 68v14h-45v15m-4-5 4 5 4-5M180 160v26m-4-5 4 5 4-5"
            stroke={edge} strokeWidth="1.5" fill="none" />
          <g fill={ink} textAnchor="middle" fontSize="13">
            <text x="90" y="40">External inputs<tspan x="90" dy="18">Arrival, duration</tspan></text>
            <text x="270" y="40">Parameters<tspan x="270" dy="18">Staffed bays</tspan></text>
            <text x="180" y="119" fontWeight="600">State updated by rules</text>
            <text x="180" y="140">Queue order, bay release</text>
            <text x="180" y="211">Output: longest wait</text>
          </g>
        </StaticFigure>
      );
    case 'continuous-time':
      return (
        <StaticFigure title="A volume balance for a buffer tank"
          caption="Inflow raises stored volume and outflow lowers it. During drawdown, inflow is shut off and the outflow depends on the current volume."
          viewBox="0 0 365 165">
          <path d="M119 48v86h126V48z" fill="var(--surface-muted)" stroke={edge} strokeWidth="2" />
          <path d="M121 87h122v45H121z" fill={secondary} opacity="0.24" />
          <path d="M119 87h126" stroke={secondary} strokeWidth="2" />
          <path d="M28 68h88m-8-6 8 6-8 6M247 119h88m-8-6 8 6-8 6"
            stroke={primary} strokeWidth="2" fill="none" />
          <g fill={ink} textAnchor="middle" fontSize="13">
            <text x="71" y="54">Inflow</text>
            <text x="182" y="109">Stored volume</text>
            <text x="292" y="105">Outflow</text>
            <text x="182" y="31">Tank boundary</text>
          </g>
        </StaticFigure>
      );
    default:
      return null;
  }
}
