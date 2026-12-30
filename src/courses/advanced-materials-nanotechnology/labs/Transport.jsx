import React, { useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import {
  Arrow,
  DualStage,
  Lab,
  ModelPlot,
  PlotStage,
  Schematic,
  Text,
  blue,
  format,
  primary,
  tone,
} from './LabParts.jsx';
import { stripTransport } from './models.js';

const hot = 'var(--chart-rose)';
const cold = 'var(--chart-blue)';
const contactTone = 'var(--chart-warning)';
const stripTone = 'var(--chart-secondary)';
const percent = (value) => Math.round(value * 100) + '%';

/** Strip between two contacts, its series thermal resistances and the temperature drop along it. */
function StripPath({ length, result }) {
  const stripPx = length * 11.8;
  const left = 180 - stripPx / 2;
  const right = 180 + stripPx / 2;
  const pad = 14;
  const contactShare = result.thermalContact / result.thermalTotal;
  const stripShare = result.thermalStrip / result.thermalTotal;
  const electricalContacts = (2 * result.electricalContact) / result.electricalTotal;
  const barLeft = 24;
  const start = stripTransport(length, 1);
  const ratios = [result.thermalTotal / start.thermalTotal, result.electricalTotal / start.electricalTotal];
  const baseline = 60;
  const segments = [
    ['c1', 'contact', contactShare, contactTone],
    ['s', 'strip', stripShare, stripTone],
    ['c2', 'contact', contactShare, contactTone],
  ];

  const tHot = 204;
  const tCold = 250;
  const tAt = (share) => tHot + (tCold - tHot) * share;
  const profile = [
    [left - pad - 40, tHot],
    [left, tHot],
    [left, tAt(contactShare)],
    [right, tAt(contactShare + stripShare)],
    [right, tCold],
    [right + pad + 40, tCold],
  ];
  return (
    <Schematic
      width={360}
      height={300}
      label={`Strip ${length} millimetres long between two equal contacts. Contacts take ${percent(2 * contactShare)} of the thermal resistance and ${percent(electricalContacts)} of the electrical resistance.`}
    >
      <Text x={16} y={22} anchor="start" size={13} weight={600} fill={tone.muted}>
        same heat flow through each element
      </Text>
      <rect
        x={left - pad - 40}
        y={44}
        width={40}
        height={40}
        rx={3}
        fill={hot}
        fillOpacity={0.28}
        stroke={hot}
        strokeWidth={1.6}
      />
      <rect
        x={right + pad}
        y={44}
        width={40}
        height={40}
        rx={3}
        fill={cold}
        fillOpacity={0.28}
        stroke={cold}
        strokeWidth={1.6}
      />
      <Text x={left - pad - 20} y={69} size={13} weight={700} fill={hot}>
        hot
      </Text>
      <Text x={right + pad + 20} y={69} size={13} weight={700} fill={cold}>
        cold
      </Text>
      <rect x={left - pad} y={48} width={pad} height={32} fill={contactTone} fillOpacity={0.55} stroke={contactTone} />
      <rect x={right} y={48} width={pad} height={32} fill={contactTone} fillOpacity={0.55} stroke={contactTone} />
      <rect
        x={left}
        y={54}
        width={stripPx}
        height={20}
        fill={stripTone}
        fillOpacity={0.3}
        stroke={stripTone}
        strokeWidth={1.6}
      />
      <Arrow x1={left + 3} y1={64} x2={right - 3} head={6} y2={64} color={tone.ink} width={1.8} />
      <Text x={180} y={39} size={12.5} mono weight={600} fill={tone.ink}>
        heat and current
      </Text>
      <Text x={180} y={102} size={13}>
        {'Strip length ' + length + ' mm'}
      </Text>
      {[
        ['Thermal', segments],
        [
          'Electrical',
          [
            ['c1', 'contact', electricalContacts / 2, contactTone],
            ['s', 'strip', 1 - electricalContacts, stripTone],
            ['c2', 'contact', electricalContacts / 2, contactTone],
          ],
        ],
      ].map(([name, parts], index) => {
        let cursor = barLeft;
        return (
          <g key={name} transform={'translate(0 ' + index * 39 + ')'}>
            <Text x={barLeft} y={120} anchor="start" size={12.5}>
              {name + ' resistance · contacts ' + percent(1 - parts[1][2])}
            </Text>
            <line
              x1={barLeft + baseline}
              x2={barLeft + baseline}
              y1={123}
              y2={143}
              stroke={tone.ink}
              strokeWidth={2}
              strokeDasharray="3 2"
            />
            <Text x={barLeft + baseline * Math.max(1, ratios[index]) + 6} y={138} anchor="start" size={13}>
              {'×' + ratios[index].toFixed(2)}
            </Text>
            {parts.map(([key, , share, fill]) => {
              const x = cursor;
              const w = share * baseline * ratios[index];
              cursor += w;
              return (
                <rect
                  key={key}
                  x={x}
                  y={126}
                  width={w}
                  height={14}
                  fill={fill}
                  fillOpacity={key === 's' ? 0.45 : 0.8}
                />
              );
            })}
          </g>
        );
      })}

      <path
        d={profile.map(([x, y], index) => (index ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)).join('')}
        fill="none"
        stroke={primary}
        strokeWidth={2.6}
        strokeLinejoin="round"
      />
      {[left, right].map((x) => (
        <line
          key={x}
          x1={x}
          x2={x}
          y1={tHot - 6}
          y2={tCold + 6}
          stroke={contactTone}
          strokeDasharray="3 3"
          strokeWidth={1.2}
        />
      ))}
      <Text x={left - pad - 40} y={tHot - 8} anchor="start" size={12.5} weight={600} fill={hot}>
        Hot
      </Text>
      <Text x={right + pad + 40} y={tCold + 20} anchor="end" size={12.5} weight={600} fill={cold}>
        Cold
      </Text>
      <Text x={180} y={290} size={12.5} weight={500} fill={tone.muted}>
        {contactShare ? 'Steps at contacts, slope along strip' : 'No temperature drop at the contacts'}
      </Text>
    </Schematic>
  );
}

export default function Transport() {
  const [length, setLength] = useState(10);
  const [contacts, setContacts] = useState(1);
  const result = stripTransport(length, contacts);
  const e = format('mΩ', 1);
  const t = format('K/W', 0);
  const axes = {
    label: 'Synthetic thermal strip resistance and total resistance including contacts',
    xLabel: 'Length (mm)',
    yLabel: 'Resistance (K/W)',
    xDomain: [2, 20],
    yDomain: [0, 1500],
    xTicks: [2, 5, 10, 15, 20],
    compactXTicks: [2, 5, 10, 15, 20],
    yTicks: [0, 500, 1000, 1500],
  };
  const series = [
    {
      label: 'Strip, dotted',
      tone: blue,
      dash: '2 3',
      values: [2, 20].map((value) => [value, stripTransport(value, contacts).thermalStrip]),
    },
    {
      label: 'With contacts, dashed',
      tone: primary,
      values: [2, 20].map((value) => [value, stripTransport(value, contacts).thermalTotal]),
    },
  ];
  const contactShare = (2 * result.thermalContact) / result.thermalTotal;
  return (
    <Lab
      controls={
        <>
          <Slider name="Strip length" value={length} onChange={setLength} min={2} max={20} format={format('mm')} />
          <Slider
            name="Contact multiplier"
            value={contacts}
            onChange={setContacts}
            min={0}
            max={5}
            step={0.5}
            format={(v) => v.toFixed(1) + '×'}
          />
        </>
      }
      scope="The centre of each bar is the strip. The two ends are contacts. Each dashed tick marks that total at contact multiplier 1 for the same length. Compare the factors beside the bars. The example uses 2 mm² of cross-section with constant resistivity and conductivity. Both contacts are equal. In a series path the same heat flow crosses every element, so each element takes a share of the temperature drop equal to its share of the resistance. The steady series model omits heat loss through the sides and temperature-dependent values."
      metrics={[
        ['Electrical total', e(result.electricalTotal * 1000)],
        ['Thermal total', t(result.thermalTotal)],
        ['Thermal conductance', format('mW/K', 3)(1000 * result.thermalConductance)],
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
        <PlotStage
          formula="Resistance in series"
          status={
            Math.abs(contactShare - 0.5) < 1e-9
              ? 'Equal thermal shares'
              : contactShare > 0.5
                ? 'Thermal · contacts dominate'
                : 'Thermal · strip dominates'
          }
          tone={contactShare >= 0.5 ? 'signal' : 'primary'}
          captionLeft="Strip and contacts"
        >
          <StripPath length={length} result={result} />
        </PlotStage>
        <PlotStage
          formula="Resistance against length"
          status={'Contacts ' + percent(contactShare) + ' of thermal total'}
        >
          <ModelPlot
            axes={axes}
            series={series}
            height={262}
            active={[
              {
                label: 'Selected thermal total ' + t(result.thermalTotal),
                x: length,
                y: result.thermalTotal,
                legend: 'Selected length',
              },
            ]}
          />
        </PlotStage>
      </DualStage>
    </Lab>
  );
}
