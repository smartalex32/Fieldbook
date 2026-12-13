import React, { useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import {
  Arrow, Dimension, DualStage, Lab, ModelPlot, PlotStage, Schematic, Text, blue, format, primary, tone,
} from './LabParts.jsx';
import { stripTransport } from './models.js';

const hot = 'var(--chart-rose)';
const cold = 'var(--chart-blue)';
const contactTone = 'var(--chart-warning)';
const stripTone = 'var(--chart-secondary)';
const percent = value => Math.round(value * 100) + '%';

/** Strip between two contacts, its series thermal resistances and the temperature drop along it. */
function StripPath({ length, result }) {
  const stripPx = 80 + (length - 2) / 18 * 156;
  const left = 180 - stripPx / 2;
  const right = 180 + stripPx / 2;
  const pad = 14;
  const contactShare = result.thermalContact / result.thermalTotal;
  const stripShare = result.thermalStrip / result.thermalTotal;
  const electricalContacts = 2 * result.electricalContact / result.electricalTotal;
  const barLeft = 24;
  const barWidth = 312;
  const segments = [
    ['c1', 'contact', contactShare, contactTone],
    ['s', 'strip', stripShare, stripTone],
    ['c2', 'contact', contactShare, contactTone],
  ];
  let cursor = barLeft;
  const tHot = 204;
  const tCold = 250;
  const tAt = share => tHot + (tCold - tHot) * share;
  const profile = [
    [left - pad - 40, tHot], [left, tHot], [left, tAt(contactShare)],
    [right, tAt(contactShare + stripShare)], [right, tCold], [right + pad + 40, tCold],
  ];
  return <Schematic width={360} height={300}
    label={`Strip ${length} millimetres long between two equal contacts. Contacts take ${percent(2 * contactShare)} of the thermal resistance and ${percent(electricalContacts)} of the electrical resistance.`}>
    <Text x={16} y={22} anchor="start" size={13} weight={600} fill={tone.muted}>same heat flow through each element</Text>
    <rect x={left - pad - 40} y={44} width={40} height={40} rx={3} fill={hot} fillOpacity={0.28} stroke={hot} strokeWidth={1.6} />
    <rect x={right + pad} y={44} width={40} height={40} rx={3} fill={cold} fillOpacity={0.28} stroke={cold} strokeWidth={1.6} />
    <Text x={left - pad - 20} y={69} size={13} weight={700} fill={hot}>hot</Text>
    <Text x={right + pad + 20} y={69} size={13} weight={700} fill={cold}>cold</Text>
    <rect x={left - pad} y={48} width={pad} height={32} fill={contactTone} fillOpacity={0.55} stroke={contactTone} />
    <rect x={right} y={48} width={pad} height={32} fill={contactTone} fillOpacity={0.55} stroke={contactTone} />
    <rect x={left} y={54} width={stripPx} height={20} fill={stripTone} fillOpacity={0.3} stroke={stripTone} strokeWidth={1.6} />
    <Arrow x1={left + 8} y1={64} x2={right - 8} y2={64} color={tone.ink} width={1.8} />
    <Text x={180} y={44} size={12.5} mono weight={600} fill={tone.ink}>heat Q · current I</Text>
    <Dimension x1={left} y1={88} x2={right} y2={88} offset={10} label={'L = ' + length + ' mm'} size={12.5} />

    <Text x={barLeft} y={122} anchor="start" size={12.5} weight={600} fill={tone.muted}>thermal resistance, to scale</Text>
    {segments.map(([key, name, share, fill]) => {
      const x = cursor;
      const w = Math.max(1.5, share * barWidth);
      cursor += w;
      return <g key={key}>
        <rect x={x} y={130} width={w} height={22} fill={fill} fillOpacity={key === 's' ? 0.35 : 0.6} stroke={fill} strokeWidth={1.2} />
        {w > 54 && <Text x={x + w / 2} y={146} size={12.5} mono weight={650} halo={tone.plot}>{percent(share)}</Text>}
      </g>;
    })}
    <Text x={barLeft} y={172} anchor="start" size={12.5} weight={500} fill={tone.muted}>
      {'electrical: contacts carry ' + percent(electricalContacts) + ' of the total'}
    </Text>

    <path d={profile.map(([x, y], index) => (index ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)).join('')}
      fill="none" stroke={primary} strokeWidth={2.6} strokeLinejoin="round" />
    {[left, right].map(x => <line key={x} x1={x} x2={x} y1={tHot - 6} y2={tCold + 6} stroke={contactTone} strokeDasharray="3 3" strokeWidth={1.2} />)}
    <Text x={left - pad - 40} y={tHot - 8} anchor="start" size={12.5} weight={600} fill={hot}>T hot</Text>
    <Text x={right + pad + 40} y={tCold + 20} anchor="end" size={12.5} weight={600} fill={cold}>T cold</Text>
    <Text x={180} y={290} size={12.5} weight={500} fill={tone.muted}>steps at contacts, steady slope along the strip</Text>
  </Schematic>;
}

export default function Transport() {
  const [length, setLength] = useState(10);
  const [contacts, setContacts] = useState(1);
  const result = stripTransport(length, contacts);
  const e = format('mΩ', 1);
  const t = format('K/W', 0);
  const axes = {
    label: 'Synthetic thermal strip resistance and total resistance including contacts',
    xLabel: 'Length (mm)', yLabel: 'Resistance (K/W)',
    xDomain: [2, 20], yDomain: [0, 1500], xTicks: [2, 5, 10, 15, 20], compactXTicks: [2, 5, 10, 15, 20],
    yTicks: [0, 500, 1000, 1500],
  };
  const series = [
    { label: 'Model strip, dotted', tone: blue, dash: '2 3',
      values: [2, 20].map(value => [value, stripTransport(value, contacts).thermalStrip]) },
    { label: 'Model with contacts, dashed', tone: primary,
      values: [2, 20].map(value => [value, stripTransport(value, contacts).thermalTotal]) },
  ];
  const contactShare = 2 * result.thermalContact / result.thermalTotal;
  return <Lab
    controls={<>
      <Slider name="Strip length" value={length} onChange={setLength} min={2} max={20} format={format('mm')} />
      <Slider name="Contact multiplier" value={contacts} onChange={setContacts} min={0} max={5} step={0.5} format={v => v.toFixed(1) + '×'} />
    </>}
    scope="Synthetic strip, 2 mm² cross-section with constant resistivity and conductivity. Both contacts are equal. In a series path the same heat flow crosses every element, so each element takes a share of the temperature drop equal to its share of the resistance. The steady series model omits heat loss through the sides and temperature-dependent values."
    metrics={[
      ['Model electrical total', e(result.electricalTotal * 1000)], ['Model thermal total', t(result.thermalTotal)],
      ['Model thermal conductance', format('mW/K', 3)(1000 * result.thermalConductance)],
    ]}
    headers={['Path element', 'Electrical resistance (mΩ)', 'Thermal resistance (K/W)']}
    rows={[
      ['First contact', (result.electricalContact * 1000).toFixed(1), result.thermalContact],
      ['Strip', (result.electricalStrip * 1000).toFixed(1), result.thermalStrip.toFixed(0)],
      ['Second contact', (result.electricalContact * 1000).toFixed(1), result.thermalContact],
      ['Total', (result.electricalTotal * 1000).toFixed(1), result.thermalTotal.toFixed(0)],
    ]}
  >
    <DualStage>
      <PlotStage formula="R = R_c + L/(kA) + R_c" status={contactShare >= 0.5 ? 'Contacts dominate' : 'Strip dominates'}
        tone={contactShare >= 0.5 ? 'signal' : 'primary'} captionLeft="Strip and contacts, schematic">
        <StripPath length={length} result={result} />
      </PlotStage>
      <PlotStage formula="R_th vs L" status={'Contacts ' + percent(contactShare) + ' of R_th'}>
        <ModelPlot axes={axes} series={series} height={262}
          active={[{ label: 'Selected thermal total ' + t(result.thermalTotal), x: length, y: result.thermalTotal, legend: 'Selected length' }]} />
      </PlotStage>
    </DualStage>
  </Lab>;
}
