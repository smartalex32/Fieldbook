import React, { useMemo, useRef, useState } from 'react';
import { c, ControlGroup, Drawing, FigurePlot, Lab, Legend, Metrics, Playback, PlotStage, Segmented, Select, Slider, usePlayhead } from '../../../components/lab/LabParts.jsx';
import { Curve, Dots, Guide, inUnit, Key, Line, Mark, scientific, show } from '../../../components/lab/ModelParts.jsx';
import { Slot, tone } from '../figures/parts.jsx';
import { byteOffset, heatRun, loopOffsets, multiplyRow, sparseFormats, stencilMatrix, sumTenths } from './models.js';
import './hpc-labs.css';

const kelvin = inUnit('K', 1);
const [coldPlot, hotPlot] = [262, 306];
export function HeatLab() {
  const [ratioStep, setRatio] = useState(5);
  const ratio = ratioStep / 40;
  const rows = heatRun(ratio, 24);
  const clock = usePlayhead({ duration: 24, rate: 5, step: 1, initial: 8 });
  const step = Math.floor(clock.time + 1e-9);
  const now = rows[step];
  const [low, high] = [Math.min(...now), Math.max(...now)];
  const broken = low < 279.999 || high > 288.001;
  const everBroken = rows.some(row => Math.min(...row) < 279.999);
  const outside = low < coldPlot || high > hotPlot;
  const clip = value => Math.max(coldPlot, Math.min(hotPlot, value));
  return <Lab caption="Each cell moves towards the average of its two neighbours. With a small step ratio the patch spreads and fades. Above one half, a cell moves past the average, and the next step throws it back further. Diffusion can never make a place colder than its surroundings, so a value below 280 K is a sign of a broken step.">
    <PlotStage formula={`Temperature after ${step} steps`} status={broken ? outside ? 'impossible values, some off the chart' : 'impossible values' : `warmest ${kelvin(high)}`} tone={broken ? 'danger' : 'primary'}><Drawing height={262} maxWidth={620} label={`After ${step} steps the coldest cell is ${kelvin(low)} and the warmest is ${kelvin(high)}.`}>{width => <FigurePlot x={48} y={34} w={width - 62} h={172} xDomain={[-0.7, 20.7]} yDomain={[coldPlot, hotPlot]} xTicks={[0, 5, 10, 15, 20]} yTicks={[270, 280, 290, 300]} xLabel="Cell" yLabel="Temperature (K), axis from 262">{(px, py) => <>
      <Curve points={rows[0].map((value, k) => [k, value])} px={px} py={py} tone={tone.truth} dash="3 4" width={1.8} />{now.map((value, k) => { const top = clip(value); return <rect key={k} x={px(k - 0.4)} y={Math.min(py(top), py(280))} width={px(0.8) - px(0)} height={Math.max(1.5, Math.abs(py(top) - py(280)))} fill={value < 279.999 ? tone.fault : tone.read} fillOpacity=".4" stroke={value < 279.999 ? tone.fault : tone.read} strokeWidth="1.6" strokeDasharray={value < 279.999 ? '3 2' : undefined} />; })}<Line d={`M${px(-0.7)} ${py(280)}H${px(20.7)}`} width={1.6} /></>}</FigurePlot>}</Drawing></PlotStage>
    <Playback clock={clock} stepLabel="One step" readout={`step ${step}`} />
    <Key><Legend items={[['temperature now', tone.read, 'square'], ['below 280 K, dashed', tone.fault, 'square'], ['at the start, dashed', tone.truth, 'dashed']]} /></Key>
    <ControlGroup title="Time step"><Slider name="Step ratio r" min={2} max={30} value={ratioStep} onChange={setRatio} format={value => (value / 40).toFixed(3)} /></ControlGroup>
    <Metrics items={[['Weight on the cell itself, 1 − 2r', show(1 - 2 * ratio, 2)], ['Coldest cell now', Math.abs(low) < 1e4 ? kelvin(low) : `${scientific(low)} K`], ['Within 24 steps', everBroken ? 'goes below 280 K' : 'stays between 280 and 288 K']]} />
  </Lab>;
}

const counts = Array.from({ length: 11 }, (_, k) => 2 ** (k + 10));
const methods = { naive: 'One after another', pairwise: 'In pairs', kahan: 'With a correction' };
export function SumLab() {
  const [countIndex, setCount] = useState(7);
  const [method, setMethod] = useState('naive');
  const [threads, setThreads] = useState(1);
  const all = useMemo(() => counts.map(count => sumTenths(count, method, threads)), [method, threads]);
  const now = all[countIndex];
  const position = error => Math.max(-5, Math.log10(Math.max(1e-9, Math.abs(error))));
  const naive = method === 'naive';
  return <Lab caption="Every total here is worked out in binary32, the way the machine does it. As the total grows, each new 0.1 is rounded more roughly. Adding in pairs keeps the two parts similar in size. The correction method carries the lost part along to the next addition.">
    <PlotStage formula="Size of the error" status={now.error === 0 ? 'no error' : `out by ${Math.abs(now.error) < 0.01 ? scientific(Math.abs(now.error)) : show(Math.abs(now.error), 2)}`} tone={Math.abs(now.error) > 1 ? 'warning' : 'primary'}><Drawing height={262} maxWidth={620} label={`Adding ${counts[countIndex].toLocaleString('en-GB')} terms gives ${show(now.total, 3)}, and the exact answer is ${show(now.exact, 3)}.`}>{width => <FigurePlot x={58} y={34} w={width - 76} h={172} xDomain={[9.6, 20.4]} yDomain={[-5.4, 3.6]} xTicks={(width < 420 ? [10, 14, 19] : [10, 13, 16, 19]).map(power => [power, (2 ** power).toLocaleString('en-GB')])} yTicks={[[-5, '0'], [-3, '0.001'], [0, '1'], [3, '1000']]} xLabel="Numbers added" yLabel="Error (10 times more each step)">{(px, py) => <>
      <Guide d={`M${px(9.6)} ${py(-4.6)}H${px(20.4)}`} color={c.muted} /><Curve points={all.map(({ error }, k) => [k + 10, error === 0 ? -5 : Math.max(-4.4, position(error))])} px={px} py={py} tone={tone.fault} /><Dots points={all.map(({ error }, k) => [px(k + 10), py(error === 0 ? -5 : Math.max(-4.4, position(error)))])} color={tone.fault} r={3.5} /><Dots points={[[px(countIndex + 10), py(now.error === 0 ? -5 : Math.max(-4.4, position(now.error)))]]} open color={c.ink} r={8} /></>}</FigurePlot>}</Drawing></PlotStage>
    <ControlGroup title="How to add"><Slider name="How many copies of 0.1" min={0} max={10} value={countIndex} onChange={setCount} format={index => counts[index].toLocaleString('en-GB')} /><Segmented label="Order" value={method} onChange={setMethod} options={Object.entries(methods)} />{naive && <Slider name="Threads sharing the work" min={1} max={8} value={threads} onChange={setThreads} />}</ControlGroup>
    <Metrics items={[['Computed total', show(now.total, 3)], ['Exact total', show(now.exact, 3)], ['Error', now.error === 0 ? '0' : Math.abs(now.error) < 0.01 ? scientific(now.error) : show(now.error, 3)]]} />
  </Lab>;
}

const [rowCount, colCount] = [3, 4];
export function AddressLab() {
  const [order, setOrder] = useState('row');
  const [inner, setInner] = useState('col');
  const visits = loopOffsets(rowCount, colCount, order, inner);
  const clock = usePlayhead({ duration: 11, rate: 1.6, step: 1, initial: 5 });
  const step = Math.floor(clock.time + 1e-9);
  const seen = visits.slice(0, step + 1);
  const now = visits[step];
  const jump = Math.abs(visits[1].offset - visits[0].offset);
  return <Lab caption="The table and the strip hold the same twelve numbers. The strip is how they lie in memory. When the inner loop follows the storage order, each step lands on the next box. When it goes across the order, it leaps along the strip and comes back.">
    <PlotStage formula="The table" status={`element (${now.row}, ${now.col})`}><Drawing height={150} maxWidth={620} label={`Row ${now.row}, column ${now.col} is at byte ${now.offset}.`}>{width => { const w = Math.min(64, (width - 90) / 4); const x0 = width / 2 - 2 * w + 10; return <>{Array.from({ length: 12 }, (_, k) => { const [row, col] = [Math.floor(k / 4), k % 4]; const at = seen.findIndex(visit => visit.row === row && visit.col === col); return <Slot key={k} x={x0 + col * w} y={36 + row * 34} w={w - 4} h={31} color={at === step ? tone.made : at >= 0 ? tone.read : tone.frame} fill={at === step ? 0.5 : at >= 0 ? 0.22 : 0.04}>{byteOffset(row, col, rowCount, colCount, order)}</Slot>; })}{[0, 1, 2, 3].map(col => <Mark key={col} x={x0 + col * w + w / 2 - 2} y={26} color={c.muted}>{width > 330 ? `col ${col}` : col}</Mark>)}{[0, 1, 2].map(row => <Mark key={row} x={x0 - 8} y={57 + row * 34} anchor="end" color={c.muted}>{`row ${row}`}</Mark>)}</>; }}</Drawing></PlotStage>
    <PlotStage formula="The same numbers in memory" status={`jump of ${jump} bytes`} tone={jump === 8 ? 'primary' : 'warning'}><Drawing height={132} maxWidth={620} label={`The inner loop moves ${jump} bytes at a time.`}>{width => { const w = (width - 24) / 12; const x = offset => 12 + (offset / 8 + 0.5) * w; return <>{Array.from({ length: 12 }, (_, k) => { const at = seen.findIndex(visit => visit.offset === 8 * k); return <Slot key={k} x={12 + k * w} y={62} w={w - 2} h={28} color={at === step ? tone.made : at >= 0 ? tone.read : tone.frame} fill={at === step ? 0.5 : at >= 0 ? 0.22 : 0.04} />; })}{seen.slice(1).map((visit, k) => k >= step - 3 && <path key={k} d={`M${x(seen[k].offset)} 60Q${(x(seen[k].offset) + x(visit.offset)) / 2} ${60 - 14 - Math.abs(visit.offset - seen[k].offset) * 0.45} ${x(visit.offset)} 58`} fill="none" stroke={k === step - 1 ? tone.made : tone.read} strokeWidth={k === step - 1 ? 2.6 : 1.4} />)}{[0, 32, 64].map(offset => <Mark key={offset} x={x(offset)} y={108} color={c.muted} mono>{offset}</Mark>)}<Mark x={width / 2} y={126} color={c.muted}>Bytes from the start</Mark></>; }}</Drawing></PlotStage>
    <Playback clock={clock} stepLabel="Next element" readout={`visit ${step + 1} of 12`} />
    <Key><Legend items={[['being read', tone.made, 'square'], ['already read', tone.read, 'square']]} /></Key>
    <ControlGroup title="Storage and loop"><Segmented label="Stored" value={order} onChange={setOrder} options={[['row', 'Row by row'], ['column', 'Column by column']]} /><Segmented label="Inner loop moves along" value={inner} onChange={setInner} options={[['col', 'A row'], ['row', 'A column']]} /></ControlGroup>
    <Metrics items={[['Byte offset of this element', `${now.offset} B`], ['Jump in the inner loop', `${jump} B`], ['Strides (row, column)', order === 'row' ? '(32, 8) B' : '(8, 24) B']]} />
  </Lab>;
}

const vector = Array.from({ length: 6 }, (_, index) => index + 1);
const stencil = () => stencilMatrix(3, 2);
const empty = () => vector.map(() => vector.map(() => 0));
const arrowSteps = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };
const pointerName = { csr: 'row_ptr', csc: 'col_ptr' };
export function SparseLab() {
  const [matrix, setMatrix] = useState(stencil);
  const [format, setFormat] = useState('csr');
  const [row, setRow] = useState(0);
  const [completed, setCompleted] = useState(1);
  const [focusCell, setFocusCell] = useState(0);
  const editor = useRef(null);
  const { entries, csr, csc, bytes } = sparseFormats(matrix);
  const { terms, total } = multiplyRow(csr, row, vector);
  const current = terms[completed - 1];
  const inRow = entry => entry.i === row;
  const columnOrder = [...entries].sort((a, b) => a.j - b.j || a.i - b.i);
  const listed = format === 'csc' ? columnOrder : entries;
  const arrays = {
    coo: [['row_idx', entries.map(entry => entry.i)], ['col_idx', entries.map(entry => entry.j)], ['values', entries.map(entry => entry.value)]],
    csr: [['row_ptr', csr.pointers], ['col_idx', csr.indices], ['values', csr.values]],
    csc: [['col_ptr', csc.pointers], ['row_idx', csc.indices], ['values', csc.values]],
  }[format];
  const change = next => { setMatrix(next); setCompleted(0); };
  const toggle = (i, j) => change(matrix.map((values, y) => y === i ? values.map((value, x) => x === j ? value === 0 ? 1 : 0 : value) : values));
  function moveFocus(event, i, j) {
    const step = arrowSteps[event.key];
    if (!step) return;
    event.preventDefault();
    const [nextRow, nextColumn] = [i + step[0], j + step[1]];
    if (nextRow < 0 || nextRow >= 6 || nextColumn < 0 || nextColumn >= 6) return;
    editor.current.children[nextRow * 6 + nextColumn].focus();
  }
  return <Lab caption="Press a cell to switch it between zero and one. The lists show what each format stores. The outlined row is the one being multiplied, and its stored values are underlined in the lists.">
    <div className="hpc-panel">
      <div className="hpc-actions"><button className="button" type="button" onClick={() => change(stencil())}>Load five-point stencil</button><button className="button" type="button" onClick={() => change(empty())}>Clear matrix</button></div>
      <p>Matrix. Arrow keys move, Space changes a value.</p>
      <div className="hpc-matrix" ref={editor} role="group" aria-label="Editable coefficient matrix">
        {matrix.map((values, i) => values.map((value, j) => <button type="button" key={i + '-' + j}
          aria-label={'Row ' + i + ', column ' + j + ', value ' + value} aria-pressed={value !== 0}
          tabIndex={focusCell === i * 6 + j ? 0 : -1} onFocus={() => setFocusCell(i * 6 + j)}
          onKeyDown={event => moveFocus(event, i, j)} data-row={i === row || undefined} data-now={(i === row && j === current?.column) || undefined}
          onClick={() => toggle(i, j)}>{String(value).replace('-', '−')}</button>))}
      </div>
    </div>
    <ControlGroup title="Storage"><Select name="Sparse storage format" value={format} onChange={setFormat} options={[['coo', 'COO'], ['csr', 'CSR'], ['csc', 'CSC']]} /></ControlGroup>
    <dl className="hpc-index-arrays">
      {arrays.map(([name, values]) => <div key={name}><dt>{name}</dt><dd>[{values.map((value, k) => { const boxed = name === pointerName[format] ? format === 'csr' && (k === row || k === row + 1) : inRow(listed[k]); return <React.Fragment key={k}>{k > 0 && ', '}<span data-row={boxed || undefined}>{String(value).replace('-', '−')}</span></React.Fragment>; })}]</dd></div>)}
    </dl>
    <PlotStage formula={`Output ${row}: ${terms.length} stored terms`} status={current ? `Running sum ${show(current.subtotal, 0)}` : terms.length ? 'ready' : 'empty row, sum 0'}><Drawing height={148} maxWidth={620} label={current ? `Term ${completed} of ${terms.length}: value ${current.value} times x[${current.column}] = ${current.input}. Running sum ${current.subtotal}.` : `Row ${row} has ${terms.length} stored terms.`}>{width => { const w = Math.min(64, (width - 24) / 6); const x0 = (width - 6 * w) / 2; const y = 34; return <><Mark x={x0} y={22} anchor="start">Input x. Only shaded values are read.</Mark>{vector.map((value, k) => { const used = terms.findIndex(term => term.column === k); return <Slot key={k} x={x0 + k * w} y={y} w={w - 4} h={30} color={used >= 0 ? used === completed - 1 ? tone.made : tone.read : tone.frame} fill={used === completed - 1 && used >= 0 ? 0.5 : used >= 0 ? 0.25 : 0.03}>{value}</Slot>; })}{current && <><Line d={`M${x0 + current.column * w + w / 2 - 2} 66L${width / 2} 92`} color={tone.made} /><Mark x={width / 2} y={110}>{`${show(current.value, 0)} × ${current.input} = ${show(current.value * current.input, 0)}`}</Mark></>}<Mark x={width / 2} y={138}>{`Full row sum: ${show(total, 0)}`}</Mark></>; }}</Drawing></PlotStage>
    <ControlGroup title="Multiply one row"><Slider name="Product row (zero-based index)" value={row} min={0} max={5} onChange={value => { setRow(value); setCompleted(0); }} /><div className="hpc-actions"><button className="button" type="button" onClick={() => setCompleted(0)} disabled={completed === 0}>Restart row</button><button className="button" type="button" onClick={() => setCompleted(completed + 1)} disabled={completed >= terms.length}>Next term</button></div></ControlGroup>
    <Metrics items={[['Nonzero entries', `${entries.length}`], ['Dense', `${bytes.dense} B`], ['COO', `${bytes.coo} B`], ['CSR', `${bytes.csr} B`], ['CSC', `${bytes.csc} B`]]} />
  </Lab>;
}
