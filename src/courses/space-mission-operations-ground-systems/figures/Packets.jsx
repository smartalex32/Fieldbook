import React from 'react';
import { Arrow, Bar, Dot, Events, Label, Line, Span, c } from './parts.jsx';
import { decodePrimaryHeader } from '../labs/models.js';

function Envelope({ split = false }) {
  if (split)
    return (
      <>
        <Span x={29} end={371} y={52}>
          38 packet bytes
        </Span>
        <Bar x={29} y={70} w={180} h={27} />
        <Bar x={209} y={70} w={162} h={27} color={c.secondary} />
        {[20, 18].map((bytes, i) => {
          const x = i ? 291 : 109;
          return (
            <g key={i}>
              <Arrow x1={x} x2={x} y1={107} y2={145} head={12} color={i ? c.secondary : c.primary} />
              <Bar x={x - 84} y={154} w={168} h={48} color={c.axis} opacity={0.05} />
              <Bar x={x - 74} y={166} w={22} h={24} color={c.accent} hatch />
              <Bar x={x - 48} y={166} w={bytes * 6} h={24} color={i ? c.secondary : c.primary} />
              <Label x={x} y={232}>
                Frame {i + 1} carries {bytes}
              </Label>
            </g>
          );
        })}
      </>
    );
  return (
    <>
      <Label x={20} y={24} anchor="start">
        Frame
      </Label>
      <Bar x={20} y={37} w={360} h={134} color={c.axis} opacity={0.07} />
      <Bar x={32} y={89} w={32} h={38} color={c.accent} hatch />
      <Line d="M48 131v8h35" />
      <Label x={92} y={148} anchor="start">
        Frame header
      </Label>
      <Bar x={80} y={89} w={45} h={38} color={c.accent} />
      <Bar x={125} y={89} w={240} h={38} />
      <Label x={103} y={65}>
        Packet header · 6
      </Label>
      <Line d="M103 71V86" />
      <Label x={257} y={65}>
        Data · 32
      </Label>
      <Span x={80} end={365} y={219}>
        Packet · 38 bytes
      </Span>
    </>
  );
}

function Bits({ word, x, y, split, step }) {
  return word.split('').map((b, i) => (
    <g key={i}>
      <Bar x={x + i * step} y={y} w={step - 1} h={32} color={i < split ? c.axis : c.primary} />
      <Label x={x + (i + 0.5) * step} y={y + 21} mono>
        {b}
      </Label>
    </g>
  ));
}

function Pair() {
  return (
    <>
      <Label x={120} y={28}>
        1
      </Label>
      <Label x={280} y={28}>
        F
      </Label>
      <Bits x={40} y={47} step={40} word="00011111" split={4} />
      <Label x={120} y={114}>
        1 × 16
      </Label>
      <Label x={280} y={114}>
        15 × 1
      </Label>
      <Span x={40} end={360} y={171}>
        31
      </Span>
    </>
  );
}

function Words() {
  const h = decodePrimaryHeader('0864 C02A 001F');
  return ['0864', 'C02A', '001F'].map((word, i) => (
    <g key={word} transform={`translate(0 ${i * 87})`}>
      <Label x={24} y={25} anchor="start" mono>
        {word}
      </Label>
      <Label x={376} y={25} anchor="end">
        {
          [
            'Application · ' + h.apid,
            'Count · ' + h.sequenceCount,
            'Data bytes · ' + (h.dataFieldOctets - 1) + ' + 1',
          ][i]
        }
      </Label>
      <Bits word={parseInt(word, 16).toString(2).padStart(16, '0')} split={[5, 2, 0][i]} x={24} y={39} step={22} />
    </g>
  ));
}

function Wrap() {
  return (
    <>
      <Line d="M60 178A140 140 0 0 1 340 178" width={3} />
      <Arrow x1={152} y1={46.5} x2={174} y2={40.5} head={13} />
      {[16382, 16383, 0, 1, 2].map((v, i) => {
        const a = (Math.PI * i) / 4;
        return (
          <g key={v}>
            <Dot
              x={200 - 140 * Math.cos(a)}
              y={178 - 140 * Math.sin(a)}
              open={v === 1}
              color={v === 1 ? c.accent : c.primary}
              r={7}
            />
            <Label x={[60, 66, 200, 334, 340][i]} y={[212, 60, 21, 60, 212][i]}>
              {v}
            </Label>
          </g>
        );
      })}
      <Label x={200} y={137}>
        14-bit counter
      </Label>
      <Label x={200} y={233} color={c.accent}>
        Missing · 1
      </Label>
    </>
  );
}

function Frames({ gap = false }) {
  return (
    <>
      {['Master', 'Health', 'Image'].map((s, i) => (
        <Label key={s} x={15} y={52 + i * 69} anchor="start">
          {s}
        </Label>
      ))}
      {(gap ? [80, 81, 82, 83, 84] : [80, 81, 82, 83]).map((n, i) => {
        const x = gap ? 105 + 64 * i : 123 + 74 * i;
        const health = i === 0 || i === 3;
        const color = health ? c.primary : c.secondary;
        return (
          <g key={n}>
            <Label x={x} y={52}>
              {gap && n === 82 ? '?' : n}
            </Label>
            {gap && n === 82 ? (
              <Bar x={x - 25} y={66} w={50} h={139} hatch color={c.accent} />
            ) : (
              <>
                <Line d={`M${x} 66V${health ? 97 : 166}`} dash="4 4" color={color} />
                <Bar x={x - 25} y={health ? 99 : 168} w={50} h={32} color={color} />
                {!health && gap && (
                  <Label x={x} y={190}>
                    {n === 81 ? 40 : 42}
                  </Label>
                )}
                {health && gap && (
                  <Label x={x} y={121}>
                    {i ? 13 : 12}
                  </Label>
                )}
              </>
            )}
          </g>
        );
      })}
      <Arrow x1={103} y1={228} x2={371} y2={228} head={12} />
      <Label x={200} y={257}>
        Transmission order
      </Label>
    </>
  );
}

function File() {
  return (
    <>
      {[107, 293].map((x, i) => (
        <g key={i}>
          <Label x={x} y={35}>
            Part {i + 1} · 12 Gbit
          </Label>
          <Bar x={x - 80} y={52} w={160} h={34} color={i ? c.secondary : c.primary} />
          <Arrow x1={x} y1={96} x2={x + (i ? -13 : 13)} y2={139} head={12} />
          <Bar x={40 + i * 160} y={150} w={160} h={34} color={i ? c.secondary : c.primary} />
        </g>
      ))}
      <Label x={200} y={216}>
        Reassembled file · 24 Gbit
      </Label>
    </>
  );
}

export default {
  'layer-cut': [240, Envelope],
  'split-frame': [251, () => <Envelope split />],
  'hex-pair': [196, Pair],
  'packet-words': [266, Words],
  'wrap-ring': [255, Wrap],
  'frame-weave': [275, Frames],
  'counter-gap': [275, () => <Frames gap />],
  'file-parts': [236, File],
  'receipt-boundary': [
    142,
    () => (
      <Events
        items={[
          ['Frame', 'Received'],
          ['File', 'Checked'],
          ['Archive', 'Stored'],
          ['Customer', 'Unknown', 'open'],
        ]}
      />
    ),
  ],
};
