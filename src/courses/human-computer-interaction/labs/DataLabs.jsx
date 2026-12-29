import React, { useRef, useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Select } from '../../../components/lab/SystemPlot.jsx';
import { c, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { tone } from '../parts.jsx';
import { Actions, Bench, Result } from './bench.jsx';
import { colourRamps, exceedance, forecastDeviation, forecastDots, forecastMean, freshness, greyOf, guessPairs, ratioError, reversals, sortByAge, stationFilters, stationRows, windField } from './models.js';

export function DensityLab() {
  const [variant, setVariant] = useState('all');
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('none');
  const table = useRef(null);
  const all = variant === 'all';
  const matching = stationRows.filter(stationFilters[filter].test);
  const rows = sort === 'none' ? matching : sortByAge(matching, sort);
  const columns = all ? 6 : 4;
  return <Bench caption="Times are for 09:04 UTC. A reading is stale when it is more than 120 s old.">
    <PlotStage formula={columns + ' columns'} status={rows.length ? `${rows.length} of ${stationRows.length} stations` : 'No match'} tone={rows.length ? 'primary' : 'signal'}>
      <div className="ux-table ux-table-pinned" ref={table} tabIndex={0} role="region" aria-label="Station table">
        <table>
          <caption>OpenSky stations at 09:04 UTC</caption>
          <thead><tr><th scope="col">Station</th>
            <th scope="col" className="ux-number" aria-sort={sort}><button type="button" className="ux-sort" onClick={() => setSort(sort === 'descending' ? 'ascending' : 'descending')}>Age (s) <span aria-hidden="true">{sort === 'none' ? '↕' : sort === 'ascending' ? '↑' : '↓'}</span></button></th>
            <th scope="col">Status</th>
            {all ? <><th scope="col" className="ux-number">Wind (m/s)</th><th scope="col" className="ux-number">Air (°C)</th><th scope="col">Channel</th></> : <th scope="col">Details</th>}
          </tr></thead>
          <tbody>{rows.map(row => { const status = freshness(row.age); return <tr key={row.id} data-status={status}>
            <th scope="row">{row.id}</th><td className="ux-number">{row.age ?? 'no time'}</td>
            <td>{status === 'Stale' ? '▲ ' : status === 'Unknown' ? '□ ' : '● '}{status}</td>
            {all ? <><td className="ux-number">{row.wind?.toFixed(1) ?? 'no data'}</td><td className="ux-number">{row.temp?.toFixed(1) ?? 'no data'}</td><td>{row.channel}</td></>
              : <td><details><summary>More about {row.id}</summary><p>{row.wind === null ? 'No wind reading' : `Wind ${row.wind} m/s, air ${row.temp.toFixed(1)} °C`}, channel {row.channel}</p></details></td>}
          </tr>; })}
          {rows.length === 0 && <tr><td colSpan={columns}><div className="ux-table-empty">No reading is above 20 m/s. South 01 has no wind reading. <button type="button" className="button" onClick={() => { setFilter('all'); table.current.focus(); }}>Clear the filter</button></div></td></tr>}</tbody>
        </table>
      </div>
    </PlotStage>
    <ControlGroup title="Table">
      <Segmented label="Columns" value={variant} onChange={setVariant} options={[['all', 'All columns'], ['triage', 'Triage columns']]} />
      <Select name="Filter" value={filter} onChange={setFilter} options={Object.entries(stationFilters).map(([id, { label }]) => [id, label])} />
    </ControlGroup>
    <Result items={[['Shown', `${rows.length} of ${stationRows.length}`], ['Cells to scan', rows.length * columns]]}>
      {rows.length === 0 ? 'The message says why the table is empty and offers a way back.'
        : all ? 'The table includes every column. Scroll sideways if needed. Only three columns help you decide which station needs attention.' : 'Station, age and status are enough to choose. The rest waits behind “More about”.'}
    </Result>
  </Bench>;
}

const encodings = [['position', 'Position'], ['area', 'Area'], ['shade', 'Shade']];

function PairDrawing({ encoding, pair, revealed }) {
  return <Drawing height={196} maxWidth={520} label={`Two wind speeds, A and B, shown by ${encoding}.` + (revealed ? ` A is ${pair[0]} and B is ${pair[1]} metres per second.` : '')}>
    {width => <>
      {encoding === 'position' && [0, 5, 10, 15, 20].map(value => <path key={value} d={`M20 ${150 - value * 6.4}H${width - 20}`} stroke={value ? c.grid : c.axis} strokeWidth="1.4" />)}
      {pair.map((value, index) => { const x = width * (index ? 0.7 : 0.3); return <g key={index}>
        {encoding === 'position' ? <circle cx={x} cy={150 - value * 6.4} r="8" fill={tone.data} />
          : encoding === 'area' ? <circle cx={x} cy="82" r={Math.sqrt(value) * 13} fill={tone.data} fillOpacity=".5" stroke={tone.data} strokeWidth="2" />
            : <rect x={x - 46} y="40" width="92" height="84" rx="6" fill={tone.data} fillOpacity={value / 21} stroke={tone.data} strokeWidth="2" />}
        <Label x={x} y={178} size={15} weight={700}>{index ? 'B' : 'A'}{revealed && ` = ${value} m/s`}</Label>
      </g>; })}
    </>}
  </Drawing>;
}

const times = value => value.toFixed(1) + ' ×';
const meanError = errors => errors.length ? `${(errors.reduce((sum, error) => sum + error, 0) / errors.length).toFixed(0)}% (${errors.length})` : 'none yet';

export function EncodingLab() {
  const [encoding, setEncoding] = useState('position');
  const [index, setIndex] = useState(0);
  const [guess, setGuess] = useState(1);
  const [revealed, setRevealed] = useState(false);
  const [errors, setErrors] = useState({ position: [], area: [], shade: [] });
  const pair = guessPairs[index];
  const error = ratioError(guess, pair);
  function next(change = () => {}) {
    change();
    setIndex((index + 1) % guessPairs.length);
    setGuess(1);
    setRevealed(false);
  }
  return <Bench caption="In the position view the lowest line is 0 m/s. In the area view a circle with twice the area stands for twice the speed. In the shade view a stronger colour means more wind.">
    <PlotStage formula={`you say B = ${guess.toFixed(1)} × A`} status={revealed ? `Off by ${error.toFixed(0)}%` : 'Your turn'} tone={!revealed ? 'primary' : error <= 10 ? 'success' : 'signal'}>
      <PairDrawing encoding={encoding} pair={pair} revealed={revealed} />
    </PlotStage>
    <ControlGroup title="Your estimate">
      <Slider name="B compared with A" min={0.2} max={5} step={0.1} value={guess} format={times} onChange={value => { if (!revealed) setGuess(value); }} />
      <Segmented label="Shown by" value={encoding} onChange={value => next(() => setEncoding(value))} options={encodings} />
    </ControlGroup>
    <Actions>
      <button type="button" className="button button-primary" aria-disabled={revealed} onClick={() => {
        if (revealed) return;
        setRevealed(true);
        setErrors({ ...errors, [encoding]: [...errors[encoding], error] });
      }}>Check</button>
      <button type="button" className="button" onClick={() => next()}>Next pair</button>
    </Actions>
    <Result items={encodings.map(([id, name]) => ['Average error, ' + name.toLowerCase(), meanError(errors[id])])}>
      {revealed ? `B is ${(pair[1] / pair[0]).toFixed(2)} times as fast. You said ${guess.toFixed(1)}.`
        : { position: 'Compare the two heights above the lowest line.', area: 'Compare the areas, not the widths.', shade: 'Compare how strong the two colours are.' }[encoding]}
    </Result>
  </Bench>;
}

const step = value => Math.min(9, Math.floor(value / 2));

function FieldDrawing({ colours, ownCue, scale }) {
  return <Drawing height={width => Math.min(46, (width - 16) / 12) * 8 + 76} maxWidth={568} label={`Wind map in ${scale} colours. Three cells have no reading${ownCue ? ' and are striped' : ' and are painted like 0 metres per second'}.`}>
    {width => {
      const size = Math.min(46, (width - 16) / 12);
      const left = (width - size * 12) / 2;
      const bar = 14 + size * 8;
      return <>
        {windField.map((row, r) => row.map((value, col) => { const x = left + col * size; const y = 6 + r * size; const missing = value === null; return <g key={r + '-' + col}>
          <rect x={x} y={y} width={size + 0.4} height={size + 0.4} fill={missing && ownCue ? c.plot : colours[missing ? 0 : step(value)]} />
          {missing && ownCue && <path d={`M${x + 2} ${y + size - 2}L${x + size - 2} ${y + 2}M${x + 2} ${y + size / 2}L${x + size / 2} ${y + 2}M${x + size / 2} ${y + size - 2}L${x + size - 2} ${y + size / 2}`} stroke={c.ink} strokeWidth="1.6" />}
        </g>; }))}
        {colours.map((colour, index) => <rect key={index} x={left + index * size * 0.8} y={bar + 6} width={size * 0.8 + 0.4} height="18" fill={colour} />)}
        <Label x={left} y={bar + 44} anchor="start" size={13} mono weight={500}>0</Label><Label x={left + size * 4} y={bar + 44} size={13} mono weight={500}>10</Label><Label x={left + size * 8} y={bar + 44} anchor="end" size={13} mono weight={500}>20 m/s</Label>
        <rect x={left + size * 8.6} y={bar + 6} width="26" height="18" fill={ownCue ? c.plot : colours[0]} stroke={c.ink} />{ownCue && <path d={`M${left + size * 8.6 + 3} ${bar + 22}l14 -14M${left + size * 8.6 + 12} ${bar + 22}l11 -11`} stroke={c.ink} strokeWidth="1.6" />}
        <Label x={left + size * 12} y={bar + 44} anchor="end" size={13} weight={500}>no reading</Label>
      </>;
    }}
  </Drawing>;
}

export function ColourLab() {
  const [scale, setScale] = useState('rainbow');
  const [grey, setGrey] = useState(false);
  const [ownCue, setOwnCue] = useState(false);
  const base = colourRamps[scale];
  const colours = grey ? base.map(greyOf) : base;
  const turns = reversals(base);
  const calm = windField.flat().filter(value => value !== null && step(value) === 0).length;
  return <Bench caption="Each colour covers 2 m/s. The three cells without a reading lie together.">
    <PlotStage formula={scale === 'rainbow' ? 'rainbow scale' : 'viridis scale'} status={turns ? `Lightness turns ${turns} times` : 'Lighter means more'} tone={turns ? 'signal' : 'success'}>
      <FieldDrawing colours={colours} ownCue={ownCue} scale={(grey ? 'grey ' : '') + scale} />
    </PlotStage>
    <ControlGroup title="Map colours">
      <Segmented label="Scale" value={scale} onChange={setScale} options={[['rainbow', 'Rainbow'], ['sequential', 'Viridis']]} />
      <ChipToggle label="Grey only" checked={grey} onChange={setGrey} />
      <ChipToggle label="Own cue for no reading" checked={ownCue} onChange={setOwnCue} />
    </ControlGroup>
    <Result items={[['Changes between lighter and darker', turns], ['Cells painted like calm air', calm + (ownCue ? 0 : 3)], ['Cells that really are calm', calm]]}>
      {grey ? turns ? 'In grey, two different winds can share one shade. The order is gone.' : 'In grey the order is still there: lighter means more wind.'
        : turns ? 'The bright bands look like edges, although the wind changes smoothly.' : 'The colours change as smoothly as the wind.'}
      {ownCue ? ' The three cells without a reading now stand out.' : ' Cells without a reading still look like calm air.'}
    </Result>
  </Bench>;
}

const halfWidth = 1.645 * forecastDeviation;

function ForecastDrawing({ mode, threshold }) {
  const above = forecastDots.filter(value => value > threshold).length;
  return <Drawing height={198} maxWidth={640} label={mode === 'interval' ? `Forecast interval from 7.1 to 16.9 metres per second and a limit at ${threshold}.` : `${above} of 20 dots lie above the limit of ${threshold} metres per second.`}>
    {width => {
      const x = value => 18 + value * (width - 36) / 24;
      const near = x(threshold) > width - 90;
      return <>
        <path d={`M${x(0)} 146H${x(24)}`} stroke={c.axis} strokeWidth="1.6" />
        {[0, 6, 12, 18, 24].map(value => <g key={value}><path d={`M${x(value)} 146v6`} stroke={c.axis} /><Label x={x(value)} y={168} size={13} mono weight={500}>{value}</Label></g>)}
        <Label x={width / 2} y={186} size={13} weight={500}>next wind reading (m/s)</Label>
        <rect x={x(threshold)} y="30" width={x(24) - x(threshold)} height="116" fill={tone.stop} fillOpacity=".08" />
        {mode === 'interval' ? <><rect x={x(forecastMean - halfWidth)} y="78" width={x(halfWidth * 2) - x(0)} height="26" rx="4" fill={tone.data} fillOpacity=".25" stroke={tone.data} strokeWidth="2" /><circle cx={x(12)} cy="91" r="7" fill={tone.data} /></>
          : forecastDots.map((value, index) => <circle key={index} cx={x(value)} cy={[70, 92, 114][index % 3]} r="7.5" fill={value > threshold ? tone.stop : tone.data} />)}
        <path d={`M${x(threshold)} 28V146`} stroke={tone.limit} strokeWidth="2.6" strokeDasharray="6 4" />{mode === 'interval' && <><Label x={x(forecastMean - halfWidth)} y={124} anchor="start" size={13} mono>7.1</Label><Label x={x(forecastMean + halfWidth)} y={124} anchor="end" size={13} mono>16.9</Label></>}<Label x={x(threshold) + (near ? 4 : 0)} y={20} anchor={near ? 'end' : 'middle'} size={13} tone={tone.limit}>limit {threshold}</Label>
      </>;
    }}
  </Drawing>;
}

export function UncertaintyLab() {
  const [mode, setMode] = useState('interval');
  const [threshold, setThreshold] = useState(15);
  const above = forecastDots.filter(value => value > threshold).length;
  const chance = (100 * exceedance(threshold)).toFixed(1) + '%';
  const dots = mode === 'dots';
  return <Bench caption="Both views show the same forecast. Dots beyond the limit are red. Their height only keeps them apart.">
    <PlotStage formula="centre 12 m/s, spread 3 m/s" status={dots ? `${above} of 20 above` : 'Chance hidden'} tone={dots ? 'success' : 'primary'}>
      <ForecastDrawing mode={mode} threshold={threshold} />
    </PlotStage>
    <ControlGroup title="View and limit">
      <Segmented label="Show the forecast as" value={mode} onChange={setMode} options={[['interval', '90% interval'], ['dots', '20 dots']]} />
      <Slider name="Limit" min={6} max={18} step={0.5} value={threshold} format={value => value + ' m/s'} onChange={setThreshold} />
    </ControlGroup>
    <Result items={dots ? [['Counted from the dots', `${above} of 20, ${above * 5}%`], ['Calculated chance', chance]] : [['Inside the interval', '90%'], ['Limit inside it?', Math.abs(threshold - forecastMean) <= halfWidth ? 'yes' : 'no']]}>
      {dots ? 'Each dot is 5%, so you can count the chance. The count can be a few percent off, because the limit may cut a slice.' : 'The interval tells you whether the limit is plausible. It does not tell you how likely a crossing is.'}
    </Result>
  </Bench>;
}
