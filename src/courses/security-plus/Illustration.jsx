import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { figures } from './figures.js';

const ink = 'var(--text)';
const quiet = 'var(--muted)';
const surface = 'var(--surface)';
const grid = 'var(--chart-grid)';
const axis = 'var(--chart-axis)';
const orange = 'var(--chart-primary)';
const teal = 'var(--chart-secondary)';
const blue = 'var(--chart-blue)';

function Label({ x, y, children, size = 20, fill = ink, bold = false, anchor = 'start' }) {
  const lines = Array.isArray(children) ? children : [children];

  return (
    <text x={x} y={y} fill={fill} fontSize={size} fontWeight={bold ? 700 : 500} textAnchor={anchor}>
      {lines.map((line, index) => <tspan key={line} x={x} dy={index ? size + 3 : 0}>{line}</tspan>)}
    </text>
  );
}

function Arrow({ x1, y1, x2, y2, color = teal }) {
  const heading = Math.atan2(y2 - y1, x2 - x1);
  const left = [x2 - 10 * Math.cos(heading - 0.45), y2 - 10 * Math.sin(heading - 0.45)];
  const right = [x2 - 10 * Math.cos(heading + 0.45), y2 - 10 * Math.sin(heading + 0.45)];

  return <path d={'M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + 'M' + left.join(' ') + 'L' + x2 + ' ' + y2 + 'L' + right.join(' ')}
               stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />;
}

function Node({ x, y, width, height = 70, title, detail, color = axis }) {
  return (
    <g>
      <rect x={x} y={y} width={width} height={height} rx="8" stroke={color} strokeWidth="1.5" fill={surface} />
      <Label x={x + width / 2} y={y + 29} anchor="middle" bold>{title}</Label>
      {detail && <Label x={x + width / 2} y={y + 54} anchor="middle" size={17} fill={quiet}>{detail}</Label>}
    </g>
  );
}

function Flow({ items }) {
  const positions = [[12, 16], [262, 16], [262, 128], [12, 128]];
  const width = 206;

  return (
    <>
      <Arrow x1={225} y1={51} x2={254} y2={51} />
      <Arrow x1={365} y1={94} x2={365} y2={120} />
      <Arrow x1={254} y1={163} x2={225} y2={163} />
      {items.map(([title, detail], index) => (
        <Node key={title} x={positions[index][0]} y={positions[index][1]} width={width}
              title={title} detail={detail} color={index === 0 ? orange : axis} />
      ))}
    </>
  );
}

function Sequence({ items }) {
  const lineX = 28;
  const marks = items.map((_, index) => 26 + index * 61);

  return (
    <>
      <path d={'M' + lineX + ' ' + marks[0] + 'V' + marks.at(-1)} stroke={axis} strokeWidth="2" fill="none" />
      {items.map(([title, detail], index) => (
        <g key={title}>
          <circle cx={lineX} cy={marks[index]} r="7" fill={index === 0 ? orange : teal} />
          <Label x={52} y={marks[index] + 6} bold>{title}</Label>
          <Label x={52} y={marks[index] + 32} fill={quiet}>{detail}</Label>
        </g>
      ))}
    </>
  );
}

function Comparison({ items, columns }) {
  return (
    <>
      <Label x={14} y={29} size={21} bold>{columns[0]}</Label>
      <Label x={246} y={29} size={21} bold>{columns[1]}</Label>
      <path d={'M14 42H466M231 51V' + (items.length * 48 + 44)} stroke={axis} strokeWidth="1.5" fill="none" />
      {items.map(([left, right], index) => {
        const top = 43 + index * 48;
        return (
          <g key={left}>
            <line x1="14" y1={top + 48} x2="466" y2={top + 48} stroke={grid} strokeWidth="1.5" />
            <Label x={14} y={top + 30} size={19} bold>{left}</Label>
            <Label x={246} y={top + 30} size={18} fill={quiet}>{right}</Label>
          </g>
        );
      })}
    </>
  );
}

function Weights({ items }) {
  return (
    <>
      {items.map(([domain, value], index) => {
        const y = 17 + 41 * index;
        const width = 194 * value / 30;
        return (
          <g key={domain}>
            <Label x={14} y={y + 21} size={20} bold={value === 27}>{domain}</Label>
            <rect x="219" y={y + 3} width="194" height="22" rx="3" fill={grid} />
            <rect x="219" y={y + 3} width={width} height="22" rx="3" fill={value === 27 ? orange : teal} />
            <Label x={466} y={y + 21} anchor="end" bold>{value + '%'}</Label>
          </g>
        );
      })}
    </>
  );
}

function Zones() {
  return (
    <>
      <Arrow x1={123} y1={79} x2={123} y2={115} />
      <Arrow x1={123} y1={189} x2={123} y2={225} />
      <Arrow x1={253} y1={153} x2={229} y2={153} color={blue} />
      <Node x={20} y={7} width={206} title="Public client" detail="Internet zone" />
      <Node x={20} y={117} width={206} title="Web service" detail="Application zone" color={orange} />
      <Node x={20} y={227} width={206} title="Data store" detail="Data zone" />
      <Node x={255} y={117} width={206} title="Admin gateway" detail="Management zone" color={blue} />
      <Label x={139} y={103} size={17} fill={quiet}>HTTPS</Label>
      <Label x={139} y={212} size={17} fill={quiet}>Scoped app access</Label>
    </>
  );
}

function Recovery() {
  const marks = [
    { x: 26, time: '08:00', label: ['Usable', 'backup'], anchor: 'start' },
    { x: 134, time: '09:00', label: ['Service', 'fails'], anchor: 'middle' },
    { x: 458, time: '12:00', label: ['Service', 'returns'], anchor: 'end' },
  ];

  return (
    <>
      <path d="M26 50V45H134V50M134 50V45H458V50" fill="none" stroke={axis} strokeWidth="1.8" />
      <Label x={80} y={26} anchor="middle" bold>1 h</Label>
      <Label x={296} y={26} anchor="middle" bold>3 h</Label>
      <line x1="26" y1="83" x2="134" y2="83" stroke={orange} strokeWidth="5" />
      <line x1="134" y1="83" x2="458" y2="83" stroke={teal} strokeWidth="5" />
      {marks.map(({ x, time, label, anchor }) => (
        <g key={time}>
          <line x1={x} y1="72" x2={x} y2="94" stroke={ink} strokeWidth="2.5" />
          <Label x={x} y={123} anchor={anchor} bold>{time}</Label>
          <Label x={x} y={152} anchor={anchor} fill={quiet}>{label}</Label>
        </g>
      ))}
      <line x1="26" y1="209" x2="46" y2="209" stroke={orange} strokeWidth="4" />
      <Label x={54} y={215} size={19} fill={quiet}>Data gap</Label>
      <line x1="242" y1="209" x2="262" y2="209" stroke={teal} strokeWidth="4" />
      <Label x={270} y={215} size={19} fill={quiet}>Service outage</Label>
    </>
  );
}

function Risk() {
  const ratings = [3, 2, 1];
  const impacts = [1, 2, 3];
  const names = ['Low', 'Medium', 'High'];

  return (
    <>
      <Label x={24} y={26} bold>Likelihood</Label>
      {ratings.map((rating, index) => (
        <g key={rating}>
          <Label x={24} y={81 + index * 53} fill={quiet}>{names[rating - 1]}</Label>
          {impacts.map((impact, column) => {
            const score = rating * impact;
            const tone = score >= 6 ? orange : score > 2 ? blue : teal;
            const x = 135 + column * 106;
            const y = 50 + index * 53;
            return (
              <g key={impact}>
                <rect x={x} y={y} width="97" height="45" rx="5" fill={tone} fillOpacity="0.15" stroke={tone} strokeWidth="1.5" />
                <Label x={x + 48.5} y={y + 30} anchor="middle" bold>{score}</Label>
              </g>
            );
          })}
        </g>
      ))}
      {names.map((name, index) => <Label key={name} x={183.5 + index * 106} y={238} anchor="middle" fill={quiet}>{name}</Label>)}
      <Label x={289.5} y={269} anchor="middle" bold>Impact</Label>
    </>
  );
}

export default function Illustration({ lesson }) {
  const figure = figures[lesson.id];
  if (!figure) return null;

  let graphic;
  let height;
  switch (figure.type) {
    case 'flow':
      graphic = <Flow items={figure.items} />;
      height = 214;
      break;
    case 'sequence':
      graphic = <Sequence items={figure.items} />;
      height = 70 + (figure.items.length - 1) * 61;
      break;
    case 'comparison':
      graphic = <Comparison items={figure.items} columns={figure.columns} />;
      height = 55 + figure.items.length * 48;
      break;
    case 'weights':
      graphic = <Weights items={figure.items} />;
      height = 226;
      break;
    case 'zones':
      graphic = <Zones />;
      height = 304;
      break;
    case 'recovery':
      graphic = <Recovery />;
      height = 228;
      break;
    case 'risk':
      graphic = <Risk />;
      height = 282;
      break;
    default:
      return null;
  }

  return (
    <StaticFigure title={figure.title} caption={figure.caption} viewBox={'0 0 480 ' + height}>
      {graphic}
    </StaticFigure>
  );
}
