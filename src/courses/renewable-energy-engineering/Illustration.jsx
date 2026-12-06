import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

const accent = 'var(--chart-primary, var(--accent))';
const warm = 'var(--chart-warning, var(--warm))';
const muted = 'var(--muted)';
const ink = 'var(--text)';

function StationProfile() {
  return <StaticFigure title="The station load varies in three-hour blocks"
    caption="The mean load rises from 2 kW at midnight to 4 kW at 09:00 and 15:00. Area under the step profile gives 69 kWh. Peak interval mean gives 4 kW."
    viewBox="0 0 420 180">
    <path d="M48 30V136H388" fill="none" stroke={muted} />
    <path d="M48 136V88H133V64H176V40H218V64H261V40H303V64H346V88H388V136Z" fill={accent} fillOpacity="0.16" />
    <path d="M48 88H133V64H176V40H218V64H261V40H303V64H346V88H388" fill="none" stroke={accent} strokeWidth="3" />
    <g fill={ink} fontSize="15">
      <text x="17" y="22">kW</text><text x="30" y="45">4</text><text x="30" y="93">2</text>
      <text x="48" y="157">00:00</text><text x="198" y="157">12:00</text><text x="347" y="157">24:00</text>
    </g>
  </StaticFigure>;
}

function ConversionPath({ title, caption, stages, losses }) {
  return <StaticFigure title={title} caption={caption} viewBox="0 0 420 180">
    {stages.map(([name, value], index) => {
      const left = 12 + index * 140;
      const center = left + 58;
      return <g key={name}>
        {index < stages.length - 1 && <path d={`M${left + 116} 66h22m-8-5 8 5-8 5`} fill="none" stroke={accent} strokeWidth="2" />}
        <rect x={left} y="34" width="116" height="66" rx="5" fill="none" stroke={muted} />
        <text x={center} y="59" textAnchor="middle" fill={ink} fontSize="15">{name}</text>
        <text x={center} y="83" textAnchor="middle" fill={accent} fontSize="18">{value}</text>
        {losses[index] && <>
          <path d={`M${center} 101v25m-5-7 5 7 5-7`} fill="none" stroke={warm} strokeWidth="2" />
          <text x={center} y="147" textAnchor="middle" fill={ink} fontSize="14">{losses[index]}</text>
        </>}
      </g>;
    })}
  </StaticFigure>;
}

function Reservoir() {
  return <StaticFigure title="Water level and turbine flow determine output"
    caption="The intake sends flow through a penstock to a turbine at lower elevation. Gross head is the difference in water levels. Net head is reduced by waterway losses."
    viewBox="0 0 420 180">
    <path d="M20 41H164V72H20ZM273 119H399V150H273Z" fill={accent} fillOpacity="0.23" stroke={accent} />
    <path d="M143 66 263 135H310" fill="none" stroke={muted} strokeWidth="7" />
    <path d="m199 88 16 20-23-4" fill="none" stroke={ink} strokeWidth="2" />
    <circle cx="274" cy="133" r="17" fill="var(--plot)" stroke={warm} strokeWidth="2" />
    <path d="M230 41V119m-5-70 5-8 5 8m-10 62 5 8 5-8" fill="none" stroke={warm} strokeWidth="2" />
    <g fill={ink} fontSize="15">
      <text x="20" y="31">Upper water level</text><text x="240" y="72">Gross head</text>
      <text x="165" y="128">Flow</text><text x="250" y="167">Turbine</text>
      <text x="300" y="108">Tailwater</text>
    </g>
  </StaticFigure>;
}

function Battery() {
  return <StaticFigure title="Electron and ion pathways during discharge"
    caption="Electrons leave the negative electrode through the load and enter the positive electrode. Inside the depicted lithium-ion cell, lithium ions travel from the negative electrode towards the positive electrode through the electrolyte and separator."
    viewBox="0 0 420 180">
    <path d="M78 102V47H342V102m-15-9 15 9 15-9" stroke={accent} strokeWidth="3" fill="none" />
    <rect x="173" y="33" width="74" height="30" rx="4" fill="var(--plot)" stroke={accent} />
    <rect x="57" y="104" width="306" height="50" rx="4" fill="none" stroke={muted} />
    <path d="M210 104V154" stroke={muted} strokeDasharray="3 4" />
    <path d="M102 130H317m-11-7 11 7-11 7" stroke={warm} strokeWidth="3" fill="none" />
    <g fill={ink} fontSize="15" textAnchor="middle">
      <text x="210" y="54">Load</text><text x="123" y="32">Electrons</text>
      <text x="78" y="173">Negative</text><text x="210" y="119">Lithium ions</text><text x="342" y="173">Positive</text>
    </g>
  </StaticFigure>;
}

export default function Illustration({ lesson }) {
  switch (lesson.id) {
    case 'energy-power':
      return <StationProfile />;
    case 'conversion-limits':
      return <ConversionPath title="Heat, shaft work and electrical output"
        caption="A 100 kW heat stream yields 35 kW of shaft work. The generator delivers 31.5 kW and rejects 3.5 kW. The engine rejects the other 65 kW."
        stages={[['Heat in', '100 kW'], ['Shaft work', '35 kW'], ['Electricity', '31.5 kW']]}
        losses={['65 kW rejected', '3.5 kW rejected']} />;
    case 'solar-systems':
      return <ConversionPath title="DC input, inverter conversion and AC limit"
        caption="The array has 1,536 W available DC at its maximum power point. The unconstrained AC estimate is about 1,475 W. The 1,400 W cap leaves about 75 W of AC potential uncaptured. The estimate does not prescribe the inverter’s DC operating point under clipping."
        stages={[['Available DC', '1536 W'], ['AC potential', '≈1475 W'], ['Delivered AC', '1400 W']]}
        losses={[null, '≈75 W foregone']} />;
    case 'hydropower':
      return <Reservoir />;
    case 'battery-chemistry':
      return <Battery />;
    default:
      return null;
  }
}
