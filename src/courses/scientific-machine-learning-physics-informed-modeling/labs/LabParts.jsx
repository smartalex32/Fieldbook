import React from 'react';
import { FigurePlot } from '../../../components/lab/LabParts.jsx';
import { Curve, Dots } from '../../../components/lab/ModelParts.jsx';
import { revealFocusedTable } from '../../../components/lab/reveal-focused-table.js';
import { scrollHorizontally } from '../../../components/scroll-horizontal.js';
import { dash, tone } from '../figures/parts.jsx';
import './labs.css';

export const decimal = (value, digits = 6) => (Math.abs(value) < 0.5 * 10 ** -digits ? 0 : value).toFixed(digits).replace('-', '−');
export const kelvin = value => decimal(value, 4) + ' K';
export const places = [[0, '0'], [0.25, ''], [0.5, '0.5'], [0.75, ''], [1, '1']];

/** Temperature profiles along the strip. Each series is [kind, values] with kind exact, solver, learned or start. */
export function Profiles({ width, height = 170, x, series, dots = [], yDomain, yTicks, yLabel = 'Excess (K)' }) {
  return <FigurePlot x={52} y={34} w={width - 68} h={height} xDomain={[0, 1]} yDomain={yDomain} xTicks={places} yTicks={yTicks} xLabel="Position (m)" yLabel={yLabel}>{(px, py) => <>
    {series.map(([kind, values], k) => <Curve key={kind + k} points={x.map((place, i) => [place, values[i]])} px={px} py={py} tone={tone[kind]} dash={dash[kind]} width={kind === 'exact' ? 3 : 2.4} />)}
    <Dots points={dots.map(([place, value]) => [px(place), py(value)])} color={tone.reading} r={5} /></>}</FigurePlot>;
}

/** Exact numbers behind a drawing, closed until asked for. */
export function ExactTable({ caption, columns, rows }) {
  return <details className="sciml-values">
    <summary>Inspect exact values</summary>
    <div className="sciml-scroll" role="region" aria-label={caption} tabIndex={0} onKeyDown={scrollHorizontally} onFocus={revealFocusedTable}>
      <table>
        <caption>{caption}</caption>
        <thead><tr>{columns.map(column => <th scope="col" key={column}>{column}</th>)}</tr></thead>
        <tbody>{rows.map(([place, ...values]) => <tr key={place}><th scope="row">{place}</th>{values.map((value, i) => <td key={columns[i + 1]}>{value}</td>)}</tr>)}</tbody>
      </table>
    </div>
  </details>;
}
