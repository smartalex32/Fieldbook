import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import diagrams from './figures/diagrams.js';
import plots from './figures/plots.js';
import { Arrow, Label, axis, grid, primary, secondary, scenes } from './figures/geometry.jsx';

const lineColors = [primary, secondary, 'var(--chart-blue)'];

function Diagram({ rows }) {
  return rows.map(({ label, nodes }, index) => {
    const y = 68 + index * 99;
    const pitch = 490 / nodes.length;
    const width = pitch - 19;
    return (
      <g key={label}>
        <Label x={39} y={y - 27} anchor="start">{label}</Label>
        {nodes.map((node, column) => {
          const x = 39 + column * pitch;
          const words = node.split(' ');
          const lines = words.reduce((lines, word) => {
            const last = lines.at(-1);
            if (last && last.length + word.length <= 16) lines[lines.length - 1] = last + ' ' + word;
            else lines.push(word);
            return lines;
          }, []);
          const color = index === 0 ? primary : secondary;
          return (
            <g key={node}>
              <rect x={x} y={y - 14} width={width} height="47" rx="5" fill="var(--surface-muted)" stroke={color} />
              {lines.map((line, lineIndex) => (
                <Label key={line} x={x + width / 2} y={y + 14 + 14 * (lineIndex - (lines.length - 1) / 2)} size={13}>{line}</Label>
              ))}
              {column + 1 < nodes.length && <Arrow x={x + width + 2} y={y + 9} endX={x + pitch - 2} endY={y + 9} color={color} />}
            </g>
          );
        })}
      </g>
    );
  });
}

function Plot({ figure }) {
  const { xRange = [0, 1], yRange = [0, 1], tickDigits, series } = figure;
  const x = value => 68 + 458 * (value - xRange[0]) / (xRange[1] - xRange[0]);
  const y = value => 160 - 137 * (value - yRange[0]) / (yRange[1] - yRange[0]);
  return (
    <>
      {[0, 0.25, 0.5, 0.75, 1].map(fraction => {
        const xValue = xRange[0] + fraction * (xRange[1] - xRange[0]);
        const yValue = yRange[0] + fraction * (yRange[1] - yRange[0]);
        return (
          <g key={fraction}>
            <path d={'M' + x(xValue) + ' 23V160M68 ' + y(yValue) + 'H526'} fill="none" stroke={grid} />
            {tickDigits !== undefined && fraction % 0.5 === 0 && (
              <>
                <Label x={x(xValue)} y={177} size={12}>{xValue.toFixed(tickDigits)}</Label>
                <Label x={59} y={y(yValue) + 4} size={12} anchor="end">{yValue.toFixed(tickDigits)}</Label>
              </>
            )}
          </g>
        );
      })}
      <path d="M68 23V160H526" fill="none" stroke={axis} />
      {series.map(([label, points], index) => (
        <g key={label}>
          <polyline points={points.map(([a, b]) => x(a) + ',' + y(b)).join(' ')}
                    fill="none" stroke={lineColors[index]} strokeWidth="2.4"
                    strokeDasharray={index === 1 ? '6 4' : undefined} />
          <line x1={68 + index * 153} x2={85 + index * 153} y1="220" y2="220" stroke={lineColors[index]}
                strokeWidth="2.4" strokeDasharray={index === 1 ? '6 4' : undefined} />
          <Label x={90 + index * 153} y={225} anchor="start" size={12}>{label}</Label>
        </g>
      ))}
      <Label x={297} y={199}>{figure.x}</Label>
      <g transform="translate(19 97) rotate(-90)"><Label x={0} y={0}>{figure.y}</Label></g>
    </>
  );
}

export default function Illustration({ lesson }) {
  const plot = plots[lesson.id];
  const diagram = diagrams[lesson.id];
  const scene = scenes[lesson.id];
  const figure = plot ?? scene ?? diagram;
  if (!figure) return null;
  const drawing = plot ? <Plot figure={plot} /> : scene ? <scene.Draw /> : <Diagram rows={diagram.rows} />;
  return (
    <StaticFigure title={figure.title} caption={figure.caption}
                  viewBox={figure.viewBox ?? (plot ? '0 0 560 244' : '0 0 560 210')}>
      {drawing}
    </StaticFigure>
  );
}
